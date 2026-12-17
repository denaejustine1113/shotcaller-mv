// The one server function (Vercel, Node runtime). vercel.json rewrites /api/* here. Audio never comes here:
// only checkout, licence keys and Stripe's webhook. Env vars: see HANDOFF.md → Payments.
//
//   POST /api/checkout  plan=monthly|annual (form) → 303 to a Stripe Checkout page (Managed Payments: Stripe is merchant of record).
//        POST only, so link crawlers don't create Checkout Sessions.
//   GET  /api/license?session_id=cs_…  → the key for a finished checkout (the app calls this on the success return)
//   POST /api/license/activate         { key, instance } → { valid, error? }
//   POST /api/license/validate         { key, instance } → { valid, error? }
//   POST /api/license/deactivate       { key, instance } → { ok }
//   POST /api/stripe-webhook           Stripe events → issues the key on payment; a full refund cancels the subscription
//   GET  /api/config                   { checkout } → the app greys out Get Pro until STRIPE_CHECKOUT=1 (runtime, no rebuild)
import {
  PRODUCT_TAG, actsOf, cfg, cleanInstance, keyObject, makeKey, payingProblem, stripe, verifyWebhook,
  type StripeObj,
} from '../server/licence';

/** Get Pro is live only when STRIPE_CHECKOUT=1 and the Stripe settings are present. */
const checkoutOn = () => (process.env.STRIPE_CHECKOUT || '').trim() === '1' && !!cfg().secret && !!cfg().prices.monthly && !!cfg().prices.annual;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' } });

const priceModes = new Map<string, 'payment' | 'subscription'>();
/** A recurring price means a subscription checkout; a one-time price means a single payment. */
async function modeFor(price: string): Promise<'payment' | 'subscription'> {
  const known = priceModes.get(price);
  if (known) return known;
  const p = await stripe('GET', 'prices/' + encodeURIComponent(price));
  const mode = p.type === 'recurring' ? 'subscription' : 'payment';
  priceModes.set(price, mode);
  return mode;
}

async function checkout(req: Request): Promise<Response> {
  const c = cfg();
  const url = new URL(req.url);
  let asked = url.searchParams.get('plan') || '';
  try { asked = String((await req.formData()).get('plan') || asked); } catch { /* no form body */ }
  const plan = asked === 'monthly' ? 'monthly' : 'annual';
  const price = c.prices[plan];
  if (!checkoutOn() || !price) return json({ error: 'Checkout isn’t set up yet.' }, 503);
  const mode = await modeFor(price);
  const s = await stripe('POST', 'checkout/sessions', {
    mode,
    'managed_payments[enabled]': true,
    'line_items[0][price]': price,
    'line_items[0][quantity]': 1,
    'metadata[product]': PRODUCT_TAG,
    'metadata[plan]': plan,
    success_url: url.origin + '/?checkout={CHECKOUT_SESSION_ID}',
    cancel_url: url.origin + '/pricing',
  });
  return Response.redirect(String(s.url), 303);
}

/** The object a finished checkout paid with, and the key for it — stored on that object (idempotent). */
async function issue(session: StripeObj): Promise<string> {
  const c = cfg();
  const meta = session.metadata || {};
  if (meta.product !== PRODUCT_TAG) throw new Error('Not a ShotCaller MV Pro checkout.');
  if (session.payment_status !== 'paid' && session.payment_status !== 'no_payment_required') throw new Error('The payment hasn’t completed yet.');
  const ref = session.mode === 'subscription' ? session.subscription : session.payment_intent;
  const id = typeof ref === 'string' ? ref : (ref as StripeObj | null)?.id;
  if (!id) throw new Error('No payment found for this checkout.');
  const key = makeKey(id, c.signing);
  const path = (id.startsWith('sub_') ? 'subscriptions/' : 'payment_intents/') + id;
  const obj = await stripe('GET', path);
  if (obj.metadata?.scm_key !== key) {
    const email = (session.customer_details as { email?: string } | null)?.email || '';
    await stripe('POST', path, { 'metadata[scm_key]': key, 'metadata[scm_email]': email.slice(0, 200) || undefined });
  }
  return key;
}

async function keyForSession(url: URL): Promise<Response> {
  const sid = url.searchParams.get('session_id') || '';
  if (!/^cs_[A-Za-z0-9_]+$/.test(sid)) return json({ error: 'Missing checkout id.' }, 400);
  try {
    return json({ key: await issue(await stripe('GET', 'checkout/sessions/' + sid)) });
  } catch (e) {
    return json({ error: (e as Error).message }, 409);
  }
}

/** Look up a key: the paying object (with its charge), or an error message for the customer. */
async function lookup(rawKey: string): Promise<{ obj: StripeObj; path: string; key: string } | { error: string }> {
  const c = cfg();
  const key = String(rawKey || '').trim();
  const id = keyObject(key, c.signing);
  if (!id) return { error: 'That key wasn’t accepted.' };
  const path = (id.startsWith('sub_') ? 'subscriptions/' : 'payment_intents/') + id;
  let obj: StripeObj;
  try {
    obj = await stripe('GET', path, id.startsWith('pi_') ? { 'expand[]': 'latest_charge' } : {});
  } catch {
    return { error: 'That key wasn’t accepted.' };
  }
  if (obj.metadata?.scm_key !== key) return { error: 'This key has been revoked.' };
  const why = payingProblem(obj);
  return why ? { error: why } : { obj, path, key };
}

async function licence(action: string, req: Request): Promise<Response> {
  if (!cfg().secret || !cfg().signing) return json({ valid: false, error: 'The licence server isn’t set up yet.' }, 503);
  let body: { key?: string; instance?: string };
  try { body = (await req.json()) as typeof body; } catch { return json({ error: 'Bad request.' }, 400); }
  const inst = cleanInstance(body.instance);
  if (!inst) return json({ valid: false, error: 'Bad request.' }, 400);
  const found = await lookup(body.key || '');

  if (action === 'deactivate') {
    if ('obj' in found) {
      const acts = actsOf(found.obj.metadata);
      if (acts.includes(inst)) await stripe('POST', found.path, { 'metadata[scm_act]': acts.filter((a) => a !== inst).join(',') });
    }
    return json({ ok: true });
  }
  if ('error' in found) return json({ valid: false, error: found.error });
  const acts = actsOf(found.obj.metadata);
  if (action === 'validate') {
    return json(acts.includes(inst) ? { valid: true } : { valid: false, error: 'This browser was removed from the key.' });
  }
  // activate
  if (!acts.includes(inst)) {
    const max = cfg().maxActs;
    if (acts.length >= max) {
      return json({ valid: false, error: `This key is already active on ${max} browsers. Press Remove key on one of them first.` });
    }
    await stripe('POST', found.path, { 'metadata[scm_act]': [...acts, inst].join(',') });
  }
  return json({ valid: true });
}

/** A fully refunded subscription payment: cancel that subscription now, so its key stops working. */
async function cancelRefunded(charge: StripeObj): Promise<void> {
  if (!charge.refunded || typeof charge.payment_intent !== 'string') return;
  const pays = await stripe('GET', 'invoice_payments', {
    'payment[type]': 'payment_intent', 'payment[payment_intent]': charge.payment_intent, limit: 1,
  });
  const inv = (pays.data as { invoice?: string | { id: string } }[] | undefined)?.[0]?.invoice;
  const invId = typeof inv === 'string' ? inv : inv?.id;
  if (!invId) return; // a one-time payment: the licence check already sees the refund
  const invoice = await stripe('GET', 'invoices/' + invId);
  const sub = (invoice.parent as { subscription_details?: { subscription?: string | { id: string } } } | null)?.subscription_details?.subscription;
  const subId = typeof sub === 'string' ? sub : sub?.id;
  if (!subId) return;
  const s = await stripe('GET', 'subscriptions/' + subId);
  if (!s.metadata?.scm_key || s.status === 'canceled') return; // not a ShotCaller MV Pro subscription, or already ended
  await stripe('DELETE', 'subscriptions/' + subId);
}

async function webhook(req: Request): Promise<Response> {
  const body = await req.text();
  if (!verifyWebhook(body, req.headers.get('stripe-signature') || '', cfg().webhookSecret)) return json({ error: 'Bad signature.' }, 400);
  const ev = JSON.parse(body) as { type: string; data: { object: StripeObj } };
  try {
    if (ev.type === 'checkout.session.completed' || ev.type === 'checkout.session.async_payment_succeeded') {
      // read the session fresh from Stripe rather than trusting the event payload
      const s = await stripe('GET', 'checkout/sessions/' + encodeURIComponent(ev.data.object.id));
      if (s.metadata?.product === PRODUCT_TAG && s.payment_status !== 'unpaid') await issue(s);
    } else if (ev.type === 'charge.refunded') {
      await cancelRefunded(await stripe('GET', 'charges/' + encodeURIComponent(ev.data.object.id)));
    }
  } catch (e) {
    return json({ error: (e as Error).message }, 500); // 500 → Stripe retries
  }
  return json({ received: true });
}

export default {
  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname.replace(/\/+$/, '');
    try {
      if (req.method === 'GET' && path === '/api/config') return json({ checkout: checkoutOn() });
      if (req.method === 'POST' && path === '/api/checkout') return await checkout(req);
      if (req.method === 'GET' && path === '/api/license') return await keyForSession(url);
      const m = /^\/api\/license\/(activate|validate|deactivate)$/.exec(path);
      if (req.method === 'POST' && m) return await licence(m[1], req);
      if (req.method === 'POST' && path === '/api/stripe-webhook') return await webhook(req);
      return json({ error: 'Not found.' }, 404);
    } catch (e) {
      console.error(e);
      return json({ error: 'Something went wrong — please try again.' }, 500);
    }
  },
};
