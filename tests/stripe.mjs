// A stand-in for Stripe that remembers what it was asked. It knows only the handful of calls the till makes, and refuses anything else.
export function stripe() {
  const S = { sessions: {}, intents: {}, calls: [], down: false, lag: false }, reply = (o, status = 200) => new Response(JSON.stringify(o), { status }); let n = 0;
  const nest = (q, o = {}) => { for (const [k, v] of q) { const p = k.replace(/\]/g, '').split('['); let t = o; for (const x of p.slice(0, -1)) t = t[x] ??= {}; t[p.at(-1)] = v; } return o; };
  S.pay = id => { const s = S.sessions[id], i = 'pi_' + ++n; S.intents[i] = { id: i, status: 'succeeded', metadata: { ...s.ask.payment_intent_data.metadata }, latest_charge: { refunded: false, disputed: false } }; s.payment_status = 'paid'; s.status = 'complete'; s.payment_intent = i; return S.intents[i]; };
  S.fetch = async (u, o = {}) => {
    const url = new URL(u), at = url.pathname.replace('/v1/', ''), body = nest(new URLSearchParams(o.body ?? '')); S.calls.push({ at, method: o.method, body, head: o.headers }); if (S.down) return reply({ error: { type: 'api_error' } }, 500); if (url.origin !== 'https://api.stripe.com' || o.headers.authorization !== 'Bearer rk_test_pretend') return reply({ error: { type: 'auth' } }, 401); let m;
    if (at === 'checkout/sessions' && o.method === 'POST') { const id = `cs_test_${String(++n).padStart(24, 'a')}`; S.sessions[id] = { id, url: `https://pay.test/${id}`, status: 'open', payment_status: 'unpaid', metadata: { ...body.metadata }, payment_intent: null, ask: body }; return reply(S.sessions[id]); }
    if ((m = /^checkout\/sessions\/(\w+)$/.exec(at))) { const s = S.sessions[m[1]]; return s ? reply({ ...s, payment_intent: s.payment_intent && S.intents[s.payment_intent] }) : reply({ error: {} }, 404); }
    if (at === 'payment_intents/search') { const q = /^metadata\['order'\]:'([\w-]+)'$/.exec(url.searchParams.get('query')); if (!q) return reply({ error: { type: 'query' } }, 400); return reply({ data: S.lag ? [] : Object.values(S.intents).filter(i => i.metadata.order === q[1]) }); }
    if ((m = /^payment_intents\/(\w+)$/.exec(at)) && o.method === 'POST') { const i = S.intents[m[1]]; Object.assign(i.metadata, body.metadata); return reply(i); } return reply({ error: { type: 'unknown', at } }, 400);
  }; return S;
}
