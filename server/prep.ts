// Hosted Auto prep for Pro (host/cloud.py on Modal). Songs never pass through here: this counts them and
// signs a ticket the browser takes to the prep server. No database: the songs of the month are kept on the
// paying Stripe object, metadata scm_prep = "2026-12:1a2b3c4d,…" (first 8 characters of each file's SHA-256),
// so Denae can see or clear them in the Stripe Dashboard. The same file never counts twice in a month.
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

const TICKET_SECONDS = 6 * 3600;
const MAX_SONGS = 50; // what fits in one Stripe metadata value (500 characters)

const env = (k: string): string => (process.env[k] || '').trim();
export const prepCfg = () => {
  const n = Number(env('PREP_SONGS_PER_MONTH') || 20);
  return {
    url: env('PREP_CLOUD_URL').replace(/\/+$/, ''),
    secret: env('PREP_TICKET_SECRET'),
    songs: Math.min(MAX_SONGS, Math.max(0, Math.floor(Number.isFinite(n) ? n : 20))),
  };
};
/** Hosted prep shows in the app only once its address and secret are set. */
export const prepOn = (): boolean => { const c = prepCfg(); return /^https:\/\//.test(c.url) && c.secret.length >= 32 && c.songs > 0; };

/** Months turn over at midnight UTC on the 1st. */
export const month = (now = new Date()): string => now.toISOString().slice(0, 7);
export const resets = (now = new Date()): string => new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 1)).toISOString().slice(0, 10);

export function songsUsed(meta: Record<string, string> | undefined, now = new Date()): string[] {
  const [m, list] = (meta?.scm_prep || '').split(':');
  return m === month(now) ? (list || '').split(',').filter(Boolean) : [];
}
export const packSongs = (list: string[], now = new Date()): string => month(now) + ':' + list.join(',');

/** A customer's folder name on the prep server: not reversible to the Stripe id. */
export const customerId = (stripeId: string): string => createHash('sha256').update('scm-prep:' + stripeId).digest('hex').slice(0, 24);

const mac = (kind: string, body: string): string => createHmac('sha256', prepCfg().secret).update(`${kind}.${body}`).digest('hex');

export function ticket(stripeId: string, sha: string): string {
  const body = Buffer.from(JSON.stringify({ l: customerId(stripeId), s: sha, i: Date.now(), e: Math.floor(Date.now() / 1000) + TICKET_SECONDS })).toString('base64url');
  return body + '.' + mac('prep', body);
}

/** The song a failed run gives back (signed by the prep server), or ''. */
export function refundedSong(raw: string, stripeId: string): string {
  const [body, sig] = String(raw || '').split('.', 2);
  if (!body || !sig) return '';
  const want = Buffer.from(mac('refund', body)), got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return '';
  const t = JSON.parse(Buffer.from(body, 'base64url').toString()) as { l: string; s: string; e: number };
  return t.l === customerId(stripeId) && t.e > Date.now() / 1000 ? t.s : '';
}
