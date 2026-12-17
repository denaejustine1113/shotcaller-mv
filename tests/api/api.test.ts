// Server tests for the Pro licence function, with Stripe mocked (no network, no keys).
// Run: npm run test:api
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';

Object.assign(process.env, {
  STRIPE_SECRET_KEY: 'sk_test_x', STRIPE_PRICE_MONTHLY: 'price_m', STRIPE_PRICE_ANNUAL: 'price_a',
  STRIPE_WEBHOOK_SECRET: 'whsec_x', STRIPE_CHECKOUT: '1', LICENSE_SIGNING_SECRET: 'sigsecret', LICENSE_MAX_ACTIVATIONS: '2',
});

import api from '../../api/index';
import { keyObject, makeKey, verifyWebhook } from '../../server/licence';

type Obj = Record<string, any>;
const db: Record<string, Obj> = {};
const calls: string[] = [];
const reset = () => {
  for (const k of Object.keys(db)) delete db[k];
  calls.length = 0;
  Object.assign(db, {
    'prices/price_m': { id: 'price_m', type: 'recurring' },
    'prices/price_a': { id: 'price_a', type: 'recurring' },
    'prices/price_once': { id: 'price_once', type: 'one_time' },
    'checkout/sessions/cs_pi': { id: 'cs_pi', mode: 'payment', payment_status: 'paid', payment_intent: 'pi_ABCdef12345678', metadata: { product: 'shotcaller_pro' }, customer_details: { email: 'a@b.c' } },
    'checkout/sessions/cs_unpaid': { id: 'cs_unpaid', mode: 'payment', payment_status: 'unpaid', payment_intent: 'pi_X', metadata: { product: 'shotcaller_pro' } },
    'checkout/sessions/cs_sub': { id: 'cs_sub', mode: 'subscription', payment_status: 'paid', subscription: 'sub_ABCdef123456', metadata: { product: 'shotcaller_pro' } },
    'payment_intents/pi_ABCdef12345678': { id: 'pi_ABCdef12345678', status: 'succeeded', metadata: {}, latest_charge: { refunded: false, disputed: false } },
    'subscriptions/sub_ABCdef123456': { id: 'sub_ABCdef123456', status: 'active', metadata: {} },
    'charges/ch_sub': { id: 'ch_sub', refunded: true, payment_intent: 'pi_subpay' },
    'invoice_payments': { data: [{ invoice: 'in_1' }] },
    'invoices/in_1': { id: 'in_1', parent: { subscription_details: { subscription: 'sub_ABCdef123456' } } },
  });
};

globalThis.fetch = (async (url: string, opt: RequestInit) => {
  const u = new URL(url);
  const path = u.pathname.replace('/v1/', '');
  const method = opt.method || 'GET';
  calls.push(`${method} ${path} ${opt.body || u.search}`);
  assert.equal((opt.headers as Record<string, string>)['Stripe-Version'], '2026-04-22.dahlia');
  const reply = (o: unknown, status = 200) => new Response(JSON.stringify(o), { status });
  if (method === 'POST' && path === 'checkout/sessions') return reply({ id: 'cs_new', url: 'https://checkout.stripe.com/c/pay/cs_new' });
  const o = db[path];
  if (!o) return reply({ error: { message: 'No such object' } }, 404);
  if (method === 'DELETE') { o.status = 'canceled'; return reply(o); }
  if (method === 'POST') for (const [k, v] of new URLSearchParams(String(opt.body))) { const m = /^metadata\[(.+)\]$/.exec(k); if (m) o.metadata[m[1]] = v; }
  return reply(o);
}) as typeof fetch;

const H = 'https://shotcallermv.com';
const call = (method: string, path: string, body?: BodyInit, headers: Record<string, string> = {}) => api.fetch(new Request(H + path, { method, body, headers }));
const post = async (path: string, o: unknown) => (await call('POST', path, JSON.stringify(o), { 'content-type': 'application/json' })).json() as Promise<Obj>;
const keyFor = async (sid: string) => ((await (await call('GET', '/api/license?session_id=' + sid)).json()) as Obj).key as string;
const signed = (body: string, secret = 'whsec_x', t = Math.floor(Date.now() / 1000)) =>
  `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;

test('keys: signed, verified, forgeries refused', () => {
  const k = makeKey('pi_ABCdef12345678', 's1');
  assert.match(k, /^SCM-pi_ABCdef12345678-[0-9A-F]{16}$/);
  assert.equal(keyObject(k, 's1'), 'pi_ABCdef12345678');
  assert.equal(keyObject(k, 's2'), '', 'another secret');
  assert.equal(keyObject(k.replace('pi_ABC', 'pi_ABD'), 's1'), '', 'changed id');
  assert.equal(keyObject('SCM-cus_123456789-0123456789ABCDEF', 's1'), '', 'wrong object type');
  assert.equal(keyObject(k, ''), '', 'no secret configured');
});

test('webhook signature: valid, wrong secret, stale, missing', () => {
  const now = 1_800_000_000;
  const h = signed('{"a":1}', 'whsec_x', now);
  assert.ok(verifyWebhook('{"a":1}', h, 'whsec_x', now));
  assert.ok(!verifyWebhook('{"a":2}', h, 'whsec_x', now), 'body changed');
  assert.ok(!verifyWebhook('{"a":1}', h, 'whsec_y', now), 'wrong secret');
  assert.ok(!verifyWebhook('{"a":1}', h, 'whsec_x', now + 1000), 'too old');
  assert.ok(!verifyWebhook('{"a":1}', '', 'whsec_x', now));
});

test('config: Get Pro only when STRIPE_CHECKOUT=1', async () => {
  assert.deepEqual(await (await call('GET', '/api/config')).json(), { checkout: true });
  process.env.STRIPE_CHECKOUT = '';
  assert.deepEqual(await (await call('GET', '/api/config')).json(), { checkout: false });
  reset();
  assert.equal((await call('POST', '/api/checkout', new URLSearchParams({ plan: 'monthly' }), { 'content-type': 'application/x-www-form-urlencoded' })).status, 503, 'checkout off');
  process.env.STRIPE_CHECKOUT = '1';
});

test('checkout: POST only, plan picks the price, Managed Payments on', async () => {
  reset();
  assert.equal((await call('GET', '/api/checkout?plan=monthly')).status, 404, 'GET does not create sessions');
  const form = new URLSearchParams({ plan: 'monthly' });
  const r = await call('POST', '/api/checkout', form, { 'content-type': 'application/x-www-form-urlencoded' });
  assert.equal(r.status, 303);
  assert.match(r.headers.get('location') || '', /^https:\/\/checkout\.stripe\.com\//);
  const body = new URLSearchParams(calls.find((c) => c.startsWith('POST checkout/sessions'))!.split(' ')[2]);
  assert.equal(body.get('managed_payments[enabled]'), 'true');
  assert.equal(body.get('line_items[0][price]'), 'price_m');
  assert.equal(body.get('mode'), 'subscription');
  assert.equal(body.get('success_url'), H + '/?checkout={CHECKOUT_SESSION_ID}');
});

test('licence: issue after payment only, activate up to the limit, deactivate', async () => {
  reset();
  assert.equal((await call('GET', '/api/license?session_id=cs_unpaid')).status, 409);
  const key = await keyFor('cs_pi');
  assert.equal(db['payment_intents/pi_ABCdef12345678'].metadata.scm_key, key);
  assert.equal((await post('/api/license/activate', { key, instance: 'b1' })).valid, true);
  assert.equal((await post('/api/license/activate', { key, instance: 'b1' })).valid, true, 'same browser again');
  assert.equal((await post('/api/license/activate', { key, instance: 'b2' })).valid, true);
  const third = await post('/api/license/activate', { key, instance: 'b3' });
  assert.equal(third.valid, false);
  assert.match(third.error, /2 browsers/);
  await post('/api/license/deactivate', { key, instance: 'b2' });
  assert.equal((await post('/api/license/validate', { key, instance: 'b2' })).valid, false);
  assert.equal((await post('/api/license/activate', { key, instance: 'b3' })).valid, true);
});

test('licence: forged key refused without calling Stripe; refund and manual revoke turn Pro off', async () => {
  reset();
  const key = await keyFor('cs_pi');
  await post('/api/license/activate', { key, instance: 'b1' });
  const n = calls.length;
  assert.equal((await post('/api/license/validate', { key: key.slice(0, -1) + (key.endsWith('A') ? 'B' : 'A'), instance: 'b1' })).valid, false);
  assert.equal(calls.length, n);
  db['payment_intents/pi_ABCdef12345678'].latest_charge.refunded = true;
  assert.match((await post('/api/license/validate', { key, instance: 'b1' })).error, /refunded/);
  db['payment_intents/pi_ABCdef12345678'].latest_charge.refunded = false;
  db['payment_intents/pi_ABCdef12345678'].metadata.scm_key = '';
  assert.match((await post('/api/license/validate', { key, instance: 'b1' })).error, /revoked/);
});

test('licence: a subscription key works while active and stops when cancelled', async () => {
  reset();
  const key = await keyFor('cs_sub');
  assert.match(key, /^SCM-sub_/);
  assert.equal((await post('/api/license/activate', { key, instance: 's1' })).valid, true);
  db['subscriptions/sub_ABCdef123456'].status = 'canceled';
  assert.match((await post('/api/license/validate', { key, instance: 's1' })).error, /ended/);
});

test('webhook: issues the key from a fresh read of the session, not the payload', async () => {
  reset();
  // the payload claims "paid"; Stripe says unpaid → no key
  const fake = JSON.stringify({ type: 'checkout.session.completed', data: { object: { ...db['checkout/sessions/cs_unpaid'], payment_status: 'paid' } } });
  assert.equal((await call('POST', '/api/stripe-webhook', fake, { 'stripe-signature': signed(fake) })).status, 200);
  assert.ok(calls.some((c) => c.startsWith('GET checkout/sessions/cs_unpaid')));
  assert.ok(!calls.some((c) => c.startsWith('POST payment_intents/pi_X')));
  const ev = JSON.stringify({ type: 'checkout.session.completed', data: { object: { id: 'cs_pi' } } });
  assert.equal((await call('POST', '/api/stripe-webhook', ev, { 'stripe-signature': signed(ev) })).status, 200);
  assert.match(db['payment_intents/pi_ABCdef12345678'].metadata.scm_key, /^SCM-pi_/);
  assert.equal((await call('POST', '/api/stripe-webhook', ev, { 'stripe-signature': signed(ev, 'whsec_wrong') })).status, 400);
});

test('webhook: a full refund cancels the ShotCaller MV subscription', async () => {
  reset();
  const key = await keyFor('cs_sub');
  await post('/api/license/activate', { key, instance: 's1' });
  const ev = JSON.stringify({ type: 'charge.refunded', data: { object: { id: 'ch_sub' } } });
  assert.equal((await call('POST', '/api/stripe-webhook', ev, { 'stripe-signature': signed(ev) })).status, 200);
  assert.ok(calls.some((c) => c.startsWith('DELETE subscriptions/sub_ABCdef123456')));
  assert.equal((await post('/api/license/validate', { key, instance: 's1' })).valid, false);
});

test('webhook: a partial refund, or a subscription that is not ours, is left alone', async () => {
  reset();
  db['charges/ch_sub'].refunded = false;
  const ev = JSON.stringify({ type: 'charge.refunded', data: { object: { id: 'ch_sub' } } });
  await call('POST', '/api/stripe-webhook', ev, { 'stripe-signature': signed(ev) });
  db['charges/ch_sub'].refunded = true; // full refund, but the subscription has no scm_key
  await call('POST', '/api/stripe-webhook', ev, { 'stripe-signature': signed(ev) });
  assert.ok(!calls.some((c) => c.startsWith('DELETE')));
});
