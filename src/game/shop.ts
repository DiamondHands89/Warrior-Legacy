import { ARM } from '../data/arms';
import { grant } from './feats';
import { ITEM, WORN, armsFor } from '../data/items';
import { GOOD, TILL, type Good } from '../data/shop';
import type { WeaponType } from '../engine/rig';
import { keepPace, loadGame, saveGame, type GameState } from './state';

/**
 * The book of everything bought on this device. What a purchase contains is handed over here, and only once.
 * Nothing in here can charge anybody: paying happens on the payment provider's own page, and the till says whether it did.
 */
export interface Order { id: string; good: string; at: number; cents: number; /** The legacy it was bought for. */ slot: number; state: 'waiting' | 'paid' | 'void'; /** Its supplies have been handed over, or belong to somebody else already. */ given?: boolean; /** Bought with pretend money. */ test?: boolean; session?: string; /** When the till was last asked. */ seen?: number }
interface Book { who: string; /** Whether buying with pretend money is allowed, as long as there is no till. */ practice: boolean; orders: Order[] }
const KEY = 'warrior-legacy-shop', LETTERS = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', CODE = /^WL(-[2-9A-HJ-NP-Z]{4}){4}$/;
const letters = (n: number) => [...crypto.getRandomValues(new Uint8Array(n))].map(b => LETTERS[b % 32]).join('');
let mem: string | null = null;
/** Closed by hand, for as long as the page is open. It is not written down, so nobody can be left with a closed shop. */ let closed = false;
const open = (): Book => { let o: any = {}; try { o = JSON.parse(localStorage.getItem(KEY) ?? mem ?? '{}') ?? {}; } catch { /* a damaged book starts again; the till still knows every order */ } return { who: typeof o.who === 'string' && /^[\w-]{8,40}$/.test(o.who) ? o.who : letters(16), practice: !closed, orders: Array.isArray(o.orders) ? o.orders.filter((q: any) => q && CODE.test(q.id) && Object.hasOwn(GOOD, q.good || '')) : [] }; };
const keep = ({ practice: _, ...b }: Book) => { mem = JSON.stringify(b); try { localStorage.setItem(KEY, mem); } catch { /* storage is off: the page remembers until it is closed */ } };
const change = <T,>(f: (b: Book) => T): T => { const b = open(), r = f(b); keep(b); return r; };

const till = () => String((window as any).__till ?? TILL).replace(/\/$/, '');
/** `shut`: nothing can be bought. `practice`: everything can, with pretend money, which is how it is until there is a till. `open`: for real. Practice ends for good the day there is a till. */
export const shopMode = (): 'shut' | 'practice' | 'open' => (till() ? 'open' : open().practice ? 'practice' : 'shut');
export const practise = (on: boolean) => { closed = !on; change(() => {}); };
/** Everything bought with pretend money is as if it had never been bought, so that it can be bought again. */
export const startOver = () => change(b => { b.orders = b.orders.filter(o => !o.test); });
/** Set once the till has answered: whether it takes real money, or is being tried out with the provider's test cards. */
export let live: boolean | null = null;
const counts = (o: Order) => o.state === 'paid' && (!o.test || shopMode() === 'practice');
export const orders = () => open().orders.filter(o => !o.test || shopMode() === 'practice').sort((a, b) => b.at - a.at);
/** Everything lasting that belongs to this device: outfits, sets, auras and the Seal. */
export const lasting = () => new Set(open().orders.filter(counts).flatMap(o => GOOD[o.good].own ?? []));
export const hasAll = (g: Good) => { const L = lasting(); return !!g.own?.length && !g.items && !g.gilt && g.own.every(id => L.has(id)); };

/** Anything a legacy uses that it has no right to any more, or has a new right to. */
export function fit(s: GameState) {
  const L = lasting(), unsure = open().orders.some(o => o.state === 'waiting' && o.given), off = (id: string) => !!WORN[id]?.cash && !L.has(id) && !unsure; s.seal = L.has('seal') || (s.seal && unsure);
  if (off(s.cos.outfit)) s.cos.outfit = 'o_class'; if (off(s.cos.aura)) s.cos.aura = 'a_none'; if (!unsure) { const mine = (q?: { set?: string }) => !q?.set || L.has(q.set); s.bag = s.bag.filter(mine); for (const k of Object.keys(s.equip) as (keyof typeof s.equip)[]) if (!mine(s.equip[k])) delete s.equip[k]; } grant(s, L, unsure); keepPace(s);
}
/** Hands everything that is paid for, and meant for this legacy, to it. Written into the legacy first, so that a crash in between can neither lose a crate nor double one. */
export function collect(s: GameState): Good[] {
  const out: Good[] = []; change(b => {
    for (const o of b.orders) { if (!counts(o) || o.given) continue; if (o.slot !== s.slot && loadGame(o.slot)) continue; if (s.got.includes(o.id)) { o.given = true; continue; } const g = GOOD[o.good]; for (const [id, n] of g.items ?? []) s.items[id] = (s.items[id] ?? 0) + n; s.gilt += g.gilt ?? 0; if (!o.test) s.got.push(o.id); o.given = true; o.slot = s.slot; out.push(g); }
  }); fit(s); if (out.length) saveGame(s); return out;
}
/** The pieces of a bought set for this hero. Anything of it that is still around stays where it is, so a set exists once in each legacy. */
export function fetchArms(s: GameState, id: string, wt: WeaponType): number { if (!lasting().has(id) || !ARM[id]) return 0; const have = [...s.bag, ...Object.values(s.equip)].filter(q => q?.set === id), need = armsFor(id, s.lv, wt).filter(q => !have.some(h => h!.slot === q.slot)), w = have.find(h => h!.slot === 'weapon'); /* A weapon can be exchanged for one of another kind, and keeps the work that was put into it. */ if (w && w.wt !== wt) w.wt = wt; s.bag.push(...need); return need.length; }
export const setHere = (s: GameState, id: string) => [...s.bag, ...Object.values(s.equip)].filter(q => q?.set === id).length;

async function ask(path: string, body?: unknown): Promise<any> {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 15000); try { const r = await fetch(till() + path, { method: body ? 'POST' : 'GET', signal: stop.signal, ...(body ? { headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) }), o = await r.json(); if (!r.ok) throw Error(typeof o?.error === 'string' ? o.error : ''); return o; }
  catch (e) { const m = (e as Error).message; throw Error(m && !/fetch|abort|JSON|network|load failed/i.test(m) ? m : 'The till cannot be reached. Nothing was charged. Try again when you are online.'); } finally { clearTimeout(t); }
}
/** Is the till really there, and does it charge what the page says? */
export async function greet(): Promise<'live' | 'test' | 'shut'> { const o = await ask('/'); live = o.open ? !!o.live : null; if (o.open) for (const g of Object.values(GOOD)) if (typeof o.prices?.[g.id] === 'number') g.cents = o.prices[g.id]; return !o.open ? 'shut' : o.live ? 'live' : 'test'; }

/** Practice: the order is paid at once. Otherwise it is written down first, and the answer is the address to pay at. */
export async function buy(g: Good, s: GameState): Promise<string | null> {
  const mode = shopMode(); if (mode === 'shut') throw Error('The shop is not open yet.'); const o: Order = { id: 'WL-' + [1, 2, 3, 4].map(() => letters(4)).join('-'), good: g.id, at: Date.now(), cents: g.cents, slot: s.slot, state: mode === 'practice' ? 'paid' : 'waiting', ...(mode === 'practice' ? { test: true } : {}) };
  if (mode === 'practice') { change(b => { b.orders.push(o); }); return null; }
  const r = await ask('/checkout', { good: g.id, order: o.id, back: location.origin + location.pathname }); if (!/^https:\/\/[^/]+\//.test(r.url ?? '')) throw Error('The payment page could not be opened. Nothing was charged.'); o.session = r.session; change(b => { b.orders.push(o); }); return r.url;
}
/** Asks what became of every open order, and now and then whether a paid one was refunded. Answers with the orders that turned out to be paid. */
export async function check(all = false): Promise<Order[]> {
  if (shopMode() !== 'open') return []; const who = change(b => b.who), now = Date.now(), paid: Order[] = []; let bad: Error | null = null;
  for (const o of open().orders.filter(q => !q.test && (q.state === 'waiting' || (q.state === 'paid' && (all || now - (q.seen ?? 0) > 864e5))))) {
    try { const r = await ask('/order', { order: o.id, session: o.session, who }); change(b => { const q = b.orders.find(x => x.id === o.id); if (!q) return; q.seen = now; if (Object.hasOwn(GOOD, r.good ?? '')) { if (!q.cents) q.cents = GOOD[r.good].cents; q.good = r.good; } if (r.state === 'paid') { if (q.state === 'waiting') paid.push(q); q.state = 'paid'; if (!r.fresh) q.given = true; } else if (r.state === 'void') q.state = 'void'; else if (r.state === 'unknown' && q.state === 'waiting' && now - q.at > 2 * 864e5) q.state = 'void'; }); } catch (e) { bad = e as Error; }
  } change(b => { b.orders = b.orders.filter(o => o.state !== 'void' || o.seen! > now - 30 * 864e5); }); if (bad && !paid.length) throw bad; return paid;
}
/** Brings back a purchase made on another device, by the number of its order. */
export async function restore(text: string, s: GameState): Promise<Good> {
  const id = text.trim().toUpperCase().replace(/[^0-9A-Z]+/g, '-'); if (!CODE.test(id)) throw Error('An order looks like WL-7K3M-9Q2P-XXXX-XXXX. Check that all of it is there.'); const b = open(), had = b.orders.find(o => o.id === id); if (had?.state === 'paid' && counts(had)) return GOOD[had.good]; if (shopMode() !== 'open') throw Error(had?.test ? 'That was a practice purchase.' : 'The shop is not open yet, so there is nobody to ask.');
  const r = await ask('/order', { order: id, session: had?.session, who: change(q => q.who) }); if (r.state !== 'paid' || !Object.hasOwn(GOOD, r.good ?? '')) throw Error(r.state === 'void' ? 'That order was refunded or never paid.' : 'No payment was found for that order. A new one can take a few minutes to turn up.');
  change(q => { q.orders = q.orders.filter(o => o.id !== id); q.orders.push({ id, good: r.good, at: had?.at ?? Date.now(), cents: GOOD[r.good].cents, slot: s.slot, state: 'paid', session: had?.session, given: !r.fresh, seen: Date.now() }); }); return GOOD[r.good];
}
/** A legacy that came from another device brings the numbers of its orders along. They count once the till has confirmed them. */
export const adopt = (s: GameState) => change(b => { for (const id of s.got) if (CODE.test(id) && !b.orders.some(o => o.id === id)) b.orders.push({ id, good: 'g_100', at: Date.now(), cents: 0, slot: s.slot, state: 'waiting', given: true }); });
/** The address after a visit to the payment page says which order it was about. */
export function homecoming(q: string): { id: string; order?: Order; paid: boolean } | null { const p = new URLSearchParams(q), id = p.get('paid') ?? p.get('left') ?? ''; return CODE.test(id) ? { id, order: open().orders.find(o => o.id === id), paid: p.has('paid') } : null; }
export const itemsOf = (g: Good) => (g.items ?? []).map(([id, n]) => `${n} × ${ITEM[id].name}`);
