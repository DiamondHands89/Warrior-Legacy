// The till: a very small service that stands between the game and Stripe.
// The game is a plain web page, so it cannot be trusted with a secret key or to say by itself that something was paid. This can.
// It keeps no data of its own. Stripe is the record of every order.
//
//   GET  /          is the shop open, for real or for practice, and at what prices
//   POST /checkout  { good, order, back }      starts a payment, and answers with the address of Stripe's own page
//   POST /order     { order, session?, who }   what became of an order: open, paid, void or unknown
//
// Settings (see README.md in this folder):
//   STRIPE_KEY  secret  a restricted key of your Stripe account. Until it is set the shop stays shut.
//   SITES       text    addresses the game is played at, separated by commas. Nobody else can use this till.
//   MANAGED     text    "on" to let Stripe be the seller and take care of sales tax. TAX_CODE goes with it if Stripe asks for one.
import GOODS from './goods.js';

const API = 'https://api.stripe.com/v1/', VERSION = '2026-12-16.endive', ORDER = /^WL(-[2-9A-HJ-NP-Z]{4}){4}$/, SESSION = /^cs_(test|live)_\w{10,250}$/, WHO = /^[\w-]{8,40}$/;
class Refused extends Error { constructor(status, message) { super(message); this.status = status; } }

async function stripe(env, path, body) {
  const r = await (env.fetch ?? fetch)(API + path, { method: body ? 'POST' : 'GET', headers: { authorization: 'Bearer ' + env.STRIPE_KEY, 'stripe-version': VERSION, ...(body ? { 'content-type': 'application/x-www-form-urlencoded' } : {}) }, body: body ? new URLSearchParams(body).toString() : undefined });
  const o = await r.json().catch(() => ({})); if (r.ok) return o; if (r.status === 404) return null;
  console.error('stripe', r.status, o.error?.type, o.error?.code, o.error?.param); // never the key, and nothing about the buyer
  throw new Refused(502, 'The payment service did not answer as expected.');
}
const sites = env => String(env.SITES ?? '').split(',').map(s => s.trim()).filter(Boolean).map(s => new URL(s));
/** Only back to the game itself, or this till could be used to send people anywhere. */
function home(env, back) { let u; try { u = new URL(back); } catch { throw new Refused(400, 'No way back.'); } if (!sites(env).some(s => s.origin === u.origin && u.pathname.startsWith(s.pathname))) throw new Refused(403, 'This till does not belong to that page.'); return u.origin + u.pathname; }

async function checkout(env, { good, order, back }) {
  const g = Object.hasOwn(GOODS, String(good)) ? GOODS[good] : null; if (!g) throw new Refused(400, 'There is no such thing in the shop.'); if (!ORDER.test(order)) throw new Refused(400, 'That is not an order.');
  const to = home(env, back), managed = env.MANAGED === 'on', s = await stripe(env, 'checkout/sessions', {
    mode: 'payment', success_url: `${to}?paid=${order}`, cancel_url: `${to}?left=${order}`, expires_at: String(Math.floor(Date.now() / 1000) + 3600), client_reference_id: order,
    'line_items[0][quantity]': '1', 'line_items[0][price_data][currency]': 'usd', 'line_items[0][price_data][unit_amount]': String(g[1]), 'line_items[0][price_data][product_data][name]': g[0], ...(env.TAX_CODE ? { 'line_items[0][price_data][product_data][tax_code]': env.TAX_CODE } : {}),
    'metadata[order]': order, 'metadata[good]': good, 'payment_intent_data[metadata][order]': order, 'payment_intent_data[metadata][good]': good, 'payment_intent_data[description]': `Warrior Legacy, order ${order}`,
    ...(managed ? { 'managed_payments[enabled]': 'true' } : { 'custom_text[submit][message]': `Your order is ${order}. It is handed over in the game straight after payment.` }),
  }); if (!s?.url) throw new Refused(502, 'The payment page could not be opened.'); return { url: s.url, session: s.id };
}

async function look(env, { order, session, who }) {
  if (!ORDER.test(order)) throw new Refused(400, 'That is not an order.'); if (!WHO.test(who)) throw new Refused(400, 'Who is asking?'); let p = null, good;
  if (session) { if (!SESSION.test(session)) throw new Refused(400, 'That is not a payment.'); const s = await stripe(env, `checkout/sessions/${session}?expand[]=payment_intent.latest_charge`); if (!s || s.metadata?.order !== order) return { state: 'unknown' }; if (s.payment_status !== 'paid') return { state: s.status === 'expired' ? 'void' : 'open' }; p = s.payment_intent; good = s.metadata.good; }
  else { const l = await stripe(env, `payment_intents/search?query=${encodeURIComponent(`metadata['order']:'${order}'`)}&expand[]=data.latest_charge`); p = l?.data?.find(q => q.metadata?.order === order && q.status === 'succeeded'); if (!p) return { state: 'unknown' }; good = p.metadata.good; }
  const c = p?.latest_charge; if (c?.refunded || c?.disputed) return { state: 'void', good };
  // Supplies are handed over once, to whoever asks first. Outfits and the like can be fetched again anywhere.
  const had = p?.metadata?.claimed; if (p?.id && !had) await stripe(env, `payment_intents/${p.id}`, { 'metadata[claimed]': who }); return { state: 'paid', good, fresh: !had || had === who };
}

export default {
  async fetch(req, env) {
    const from = req.headers.get('origin'), ok = from && sites(env).some(s => s.origin === from), head = { 'content-type': 'application/json', 'cache-control': 'no-store', vary: 'origin', ...(ok ? { 'access-control-allow-origin': from, 'access-control-allow-headers': 'content-type', 'access-control-allow-methods': 'GET, POST' } : {}) }, say = (o, status = 200) => new Response(JSON.stringify(o), { status, headers: head });
    if (req.method === 'OPTIONS') return new Response(null, { status: ok ? 204 : 403, headers: head }); const path = new URL(req.url).pathname, open = !!env.STRIPE_KEY;
    try {
      if (req.method === 'GET' && path === '/') return say({ open, live: open && /^(sk|rk)_live_/.test(env.STRIPE_KEY), prices: Object.fromEntries(Object.entries(GOODS).map(([k, g]) => [k, g[1]])) });
      if (req.method !== 'POST' || (path !== '/checkout' && path !== '/order')) throw new Refused(404, 'Nothing here.'); if (!ok) throw new Refused(403, 'This till does not belong to that page.'); if (!open) throw new Refused(503, 'The shop is not open yet.');
      const text = await req.text(); let o; if (text.length > 2000) throw new Refused(413, 'Too much.'); try { o = JSON.parse(text); } catch { o = null; } if (!o || typeof o !== 'object') throw new Refused(400, 'That could not be read.'); return say(await (path === '/checkout' ? checkout(env, o) : look(env, o)));
    } catch (e) { if (!(e instanceof Refused)) console.error(e?.message); return say({ error: e instanceof Refused ? e.message : 'Something went wrong at the till.' }, e instanceof Refused ? e.status : 500); }
  },
};
