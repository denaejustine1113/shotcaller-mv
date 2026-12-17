// Licence keys and Stripe helpers for the /api function (see HANDOFF.md → Payments). No database: Stripe is the record.
//
// A key names the Stripe object that paid for it (a PaymentIntent for a one-time price, a Subscription for a
// recurring one) plus an HMAC signature, e.g. SCM-pi_3QxYz…-9F2C…. The signature proves we issued it, so forged
// keys are refused without calling Stripe. The paying object is then checked live: a refunded or disputed
// payment, or a cancelled subscription, turns Pro off. Issued keys and activated browsers are kept in that
// object's metadata (scm_key, scm_act), so they are visible and editable in the Stripe Dashboard.
import { createHmac, timingSafeEqual } from 'node:crypto';

export const STRIPE_VERSION = '2026-04-22.dahlia';
export const PRODUCT_TAG = 'shotcaller_pro';

const env = (k: string): string => (process.env[k] || '').trim();
export const cfg = () => ({
  secret: env('STRIPE_SECRET_KEY'),
  prices: { monthly: env('STRIPE_PRICE_MONTHLY'), annual: env('STRIPE_PRICE_ANNUAL') } as Record<string, string>,
  webhookSecret: env('STRIPE_WEBHOOK_SECRET'),
  signing: env('LICENSE_SIGNING_SECRET'),
  maxActs: Math.max(1, Number(env('LICENSE_MAX_ACTIVATIONS')) || 3),
});

// ── keys ──
function sig(id: string, secret: string): string {
  return createHmac('sha256', secret).update('scm1:' + id).digest('hex').slice(0, 16).toUpperCase();
}

export function makeKey(id: string, secret: string): string {
  return `SCM-${id}-${sig(id, secret)}`;
}

/** The Stripe object id inside a key, or '' when the key is malformed or the signature is wrong. */
export function keyObject(raw: string, secret: string): string {
  const m = /^SCM-((?:pi|sub)_[A-Za-z0-9]{8,64})-([0-9A-F]{16})$/.exec(raw.trim());
  if (!m || !secret) return '';
  const want = Buffer.from(sig(m[1], secret)), got = Buffer.from(m[2]);
  return want.length === got.length && timingSafeEqual(want, got) ? m[1] : '';
}

// ── activations (metadata scm_act: comma-separated browser ids) ──
export const cleanInstance = (s: unknown): string => String(s || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 24);
export const actsOf = (meta: Record<string, string> | undefined): string[] =>
  (meta?.scm_act || '').split(',').filter(Boolean);

// ── webhook signature (Stripe-Signature: t=…,v1=…) ──
export function verifyWebhook(body: string, header: string, secret: string, nowSec = Math.floor(Date.now() / 1000), tolerance = 300): boolean {
  if (!secret || !header) return false;
  let t = '';
  const v1: string[] = [];
  for (const part of header.split(',')) {
    const [k, v] = part.split('=', 2);
    if (k === 't') t = v; else if (k === 'v1' && v) v1.push(v);
  }
  if (!t || !v1.length || Math.abs(nowSec - Number(t)) > tolerance) return false;
  const want = Buffer.from(createHmac('sha256', secret).update(`${t}.${body}`).digest('hex'));
  return v1.some((s) => { const got = Buffer.from(s); return got.length === want.length && timingSafeEqual(got, want); });
}

// ── Stripe REST (no SDK: a handful of calls, form-encoded) ──
export type Params = Record<string, string | number | boolean | undefined>;
export type StripeObj = Record<string, unknown> & { id: string; metadata?: Record<string, string> };

export async function stripe(method: 'GET' | 'POST' | 'DELETE', path: string, params: Params = {}): Promise<StripeObj> {
  const q = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined) q.append(k, String(v));
  const url = 'https://api.stripe.com/v1/' + path + (method !== 'POST' && [...q].length ? '?' + q : '');
  const r = await fetch(url, {
    method,
    headers: {
      Authorization: 'Bearer ' + cfg().secret,
      'Stripe-Version': STRIPE_VERSION,
      ...(method === 'POST' ? { 'Content-Type': 'application/x-www-form-urlencoded' } : {}),
    },
    body: method === 'POST' ? q.toString() : undefined,
  });
  const j = (await r.json()) as StripeObj & { error?: { message?: string } };
  if (!r.ok) throw new Error(j.error?.message || 'Stripe error ' + r.status);
  return j;
}

/** Is the paying object still good for Pro? Returns '' when yes, else the reason. */
export function payingProblem(obj: StripeObj): string {
  if (obj.id.startsWith('sub_')) {
    const st = String(obj.status);
    return ['active', 'trialing', 'past_due'].includes(st) ? '' : 'The subscription has ended.';
  }
  if (obj.status !== 'succeeded') return 'The payment didn’t go through.';
  const ch = obj.latest_charge as { refunded?: boolean; disputed?: boolean } | string | null | undefined;
  if (ch && typeof ch === 'object') {
    if (ch.refunded) return 'This purchase was refunded.';
    if (ch.disputed) return 'This purchase is disputed.';
  }
  return '';
}
