import { LADDER } from '../data/raids';
import { clamp, has } from '../engine/util';

/** People who raid together. Every device keeps its own copy, and copies are laid over each other whenever two members meet. */
export interface Clan { id: string; name: string; /** Which of `SIGNS`, and which of `DYES`. */ sign: number; dye: number; /** Heroes who have raided for it. */ folk: string[]; /** Best time in seconds and how often, for each raid level, balanced (`3=`) or not (`3~`). */ best: Record<string, number>; times: Record<string, number> }
const KEY = 'warrior-legacy-clan', FOLK = 40;
/** What a clan paints on things: a bell, a flame, a knot, a tower, a wave, a tooth, a needle and an eye. */
export const SIGNS: [string, string][] = [
  ['Bell', 'M16 5a2 2 0 0 1 2 2c4 1 6 4 6 9 0 4 1 6 3 7H5c2-1 3-3 3-7 0-5 2-8 6-9a2 2 0 0 1 2-2zM13 25h6a3 3 0 0 1-6 0z'], ['Flame', 'M17 3c1 5 8 8 8 15a9 9 0 0 1-18 0c0-4 2-6 4-8 0 3 1 4 2 4 2 0 1-7 4-11zm-1 16c-2 2-3 3-3 5a3 3 0 0 0 6 0c0-2-1-3-3-5z'], ['Knot', 'M10 6h12l4 4v12l-4 4H10l-4-4V10zm2 4-2 2v8l2 2h8l2-2v-8l-2-2zm4 1 5 5-5 5-5-5z'], ['Tower', 'M8 5h4v3h2V5h4v3h2V5h4v7l-2 2v13h-4v-5a2 2 0 0 0-4 0v5h-4V14l-2-2z'],
  ['Wave', 'M3 20c4 0 5-12 13-12 6 0 9 4 9 8 0 3-2 5-5 5s-4-2-4-4 2-3 3-2c0-3-6-3-6 3 0 5 6 6 14 4v4H3z'], ['Tooth', 'M9 5c3 0 4 2 7 2s4-2 7-2c4 0 4 6 2 11-1 4-2 11-4 11-3 0-2-8-5-8s-2 8-5 8c-2 0-3-7-4-11C5 11 5 5 9 5z'], ['Needle', 'M26 4c2 2 1 5-1 7L8 27l-3 1 1-3L22 7c1-2 2-3 4-3zm-1 2-2 2 1 1 2-2zM5 6c5 0 8 2 8 6l-2 2c0-4-2-6-6-6z'], ['Eye', 'M2 16c4-6 9-9 14-9s10 3 14 9c-4 6-9 9-14 9S6 22 2 16zm14-6a6 6 0 1 0 0 12 6 6 0 0 0 0-12zm0 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6z']
];
export const DYES = ['#d8412f', '#f0c860', '#6fc9b8', '#b08cff', '#e8e0d0', '#7fb0ff'];
export const crest = (c: Pick<Clan, 'sign' | 'dye'>, px = 44) => `<svg class="crest" width="${px}" height="${px}" viewBox="0 0 32 32" aria-hidden="true"><path fill-rule="evenodd" fill="${DYES[c.dye]}" d="${SIGNS[c.sign][1]}"/></svg>`;

/** A name as people write names: letters, figures and a little punctuation. */
const word = (v: unknown, n: number) => (typeof v === 'string' ? v.replace(/[^\p{L}\p{N} '’.\-]/gu, '').replace(/\s+/g, ' ').trim().slice(0, n).trim() : '');
export const clanName = (v: string) => word(v, 24);
const key = (n: number, even: boolean) => n + (even ? '=' : '~'), KEYS = LADDER.flatMap(q => [key(q.n, true), key(q.n, false)]);
const table = (o: any, a: number, b: number) => Object.fromEntries(KEYS.flatMap(k => { const v = o && typeof o === 'object' && has(o, k) ? Number(o[k]) : NaN; return v >= a && v <= b ? [[k, Math.round(v)]] : []; }));
/** A clan from storage or from somebody else, with everything left out that makes no sense. */
export function readClan(o: any): Clan | null {
  if (!o || typeof o !== 'object' || typeof o.id !== 'string' || !/^[a-z0-9]{8,20}$/.test(o.id)) return null; const name = word(o.name, 24); if (!name) return null; const pick = (v: unknown, n: number) => clamp(Math.round(Number(v)) || 0, 0, n - 1);
  return { id: o.id, name, sign: pick(o.sign, SIGNS.length), dye: pick(o.dye, DYES.length), folk: [...new Set<string>((Array.isArray(o.folk) ? o.folk.slice(0, 200) : []).map((n: unknown) => word(n, 20)).filter(Boolean))].slice(0, FOLK), best: table(o.best, 5, 35999), times: table(o.times, 1, 99999) };
}
export function openClan(): Clan | null { try { return readClan(JSON.parse(localStorage.getItem(KEY) ?? 'null')); } catch { return null; } }
export function keepClan(c: Clan | null) { try { if (c) localStorage.setItem(KEY, JSON.stringify(c)); else localStorage.removeItem(KEY); } catch { /* a device that keeps nothing has no clans either */ } }
export const newClan = (name: string, sign: number, dye: number): Clan | null => readClan({ id: Array.from(crypto.getRandomValues(new Uint8Array(12)), b => (b % 36).toString(36)).join(''), name, sign, dye });
/** Two copies of the same clan, laid over each other: everybody in either, the better time, the larger count. */
export function mergeClan(a: Clan, b: Clan): Clan {
  if (a.id !== b.id) return a; const best = { ...a.best }, times = { ...a.times }; for (const k in b.best) best[k] = Math.min(best[k] ?? Infinity, b.best[k]); for (const k in b.times) times[k] = Math.max(times[k] ?? 0, b.times[k]); return { ...a, folk: [...new Set([...a.folk, ...b.folk])].slice(0, FOLK), best, times };
}
/** One more raid cleared. Says whether nobody in the clan has been faster. */
export function mark(c: Clan, n: number, even: boolean, secs: number, who: string[]) {
  const k = key(n, even), s = Math.max(5, Math.round(secs)), first = !(c.best[k] <= s); if (first) c.best[k] = s; c.times[k] = (c.times[k] ?? 0) + 1; c.folk = [...new Set([...c.folk, ...who.map(w => word(w, 20)).filter(Boolean)])].slice(0, FOLK); return first;
}
export const best = (c: Clan | null, n: number, even: boolean) => c?.best[key(n, even)] ?? 0;
export const often = (c: Clan | null, n: number, even: boolean) => c?.times[key(n, even)] ?? 0;
