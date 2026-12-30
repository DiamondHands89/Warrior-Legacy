import { parse, type Node as Line, type Opt } from '../game/story';
import { COMPANIONS } from '../data/people';
import { NPCS } from '../story/npcs';
import { SCENES } from '../story/scenes';
import type { MapNode } from './chart';
import type { Input } from './sim';
import { FIRST } from '../story/spine';
import { by, data, nodes } from './view';
import { plain, quietFlag } from '../story/words';

/** The script, looked at from every side: where a memory is used again, how to get to a scene, and what has changed since last time. */
export const S = parse(SCENES); export const at = data.at;
export const optOf = (n: MapNode): Opt | null => { const o = n.opt ? S[n.opt[0]]?.[n.opt[1]] : null; return o && o.k === 'opt' ? o : null; };
export const out = (id: string) => data.edges.filter(e => e.a === id), into = (id: string) => data.edges.filter(e => e.b === id && e.k !== 'back');

export interface Use { box?: string; who: string; text: string }
const uses: Record<string, (Use & { v: string | null })[]> = {};
const scan = (q: string | undefined, u: Use) => { for (const m of (q ?? '').matchAll(/!?flag\.(\w+)(?:=(\w+))?/g)) (uses[m[1]] ??= []).push({ ...u, v: m[2] ?? null }); };
for (const id in S) S[id].forEach((l: Line, i) => { if (!('q' in l) || !l.q) return; if (l.k === 'say') scan(l.q, { box: at[id], who: l.who, text: plain(l.t) }); else if (l.k === 'opt') scan(l.q, { box: `${id}#${i}`, who: '', text: `Opens a choice: ${plain(l.t)}` }); else if (l.k === 'if') scan(l.q, { box: at[l.to] ?? at[id], who: '', text: 'Sends the story this way' }); else if (l.k === 'cmd') scan(l.q, { box: at[id], who: '', text: 'Changes what happens here' }); });
for (const n of NPCS) { for (const [q, sc] of n.scenes ?? []) scan(q, { box: at[sc], who: n.id, text: 'Decides whether this comes up' }); for (const [q, t] of n.lines ?? []) scan(q, { who: n.id, text: plain(t) }); if (n.when) scan(n.when, { who: n.id, text: 'Decides whether they are there to talk to' }); }
for (const c of COMPANIONS) c.steps.forEach((s, i) => { if (s.flag) scan('flag.' + s.flag, { box: `grow:${c.id}:${i}`, who: c.id, text: `Needed for “${s.n}”` }); });
for (const v of ['paid', 'fought']) (uses.levy ??= []).push({ v, who: '', text: 'Every shop gives you ten percent off' });
/** Everywhere the story looks back at this. `flag` is a name, or name=value. */
export function usesOf(flag: string): Use[] { const [k, v] = flag.split('='); const seen = new Set<string>(); return (uses[k] ?? []).filter(u => (u.v === null || v === undefined || u.v === v) && !seen.has((u.box ?? '') + u.text) && !!seen.add((u.box ?? '') + u.text)); }
/** Things the game remembers that nothing has used yet. */
export function looseEnds(): { flag: string; box: string }[] { const o: { flag: string; box: string }[] = [], seen = new Set<string>(); const add = (c: string, box: string) => { const [w, k, ...v] = c.split(/\s+/); if (w !== 'flag' || quietFlag(k)) return; const f = v.length ? `${k}=${v.join(' ')}` : k; if (seen.has(f)) return; seen.add(f); if (!usesOf(f).length) o.push({ flag: f, box }); }; for (const id in S) S[id].forEach((l, i) => { if (l.k === 'cmd') add(l.c, at[id]); else if (l.k === 'opt') l.fx.forEach(f => add(f, `${id}#${i}`)); }); return o; }

const unpack = (end: number) => { const o: Input[] = []; for (let i = end; i; i = data.routes.up[i]) o.push(data.routes.words[data.routes.step[i]]); return o.reverse(); };
const routeTo = (key: string) => (key in data.routes.ends ? unpack(data.routes.ends[key]) : null);
/** The things to do, from the very start, to stand at the beginning of a box. Null when nothing leads there yet. */
export function route(n: MapNode, depth = 0): Input[] | null {
  if (n.opt) return routeTo(`${n.opt[0]}#${n.opt[1]}`); if (n.id.startsWith('meet:')) return n.ref ? routeTo(FIRST[n.ref]) : null; if (n.id.startsWith('join:')) return n.ref ? routeTo(`camp_${n.ref}`)?.slice(0, -1) ?? null : null; if (n.k === 'grow' || depth > 6) return null;
  if (n.k === 'fight') { const w = out(n.id).find(e => e.l === 'Win'), r = w && by[w.b] ? route(by[w.b], depth + 1) : null; if (!r) return null; for (let i = r.length - 1; i >= 0; i--) if (r[i].k === 'end') return r.slice(0, i); return r; }
  for (const id of n.sc) { const r = routeTo(id); if (r) return r; } for (const e of into(n.id)) { const r = by[e.a] ? route(by[e.a], depth + 1) : null; if (r) return r; } return null;
}
/** Which boxes can still lead to the goal, following the lines backwards. */
export function leading(goal: string) { const ok = new Set([goal]), todo = [goal]; while (todo.length) for (const e of into(todo.pop()!)) if (!ok.has(e.a)) { ok.add(e.a); todo.push(e.a); } return (id: string) => ok.has(at[id] ?? id); }
/** The lines walked between two boxes that were visited one after the other, through any fights or places in between. */
export function between(a: string, b: string): string[] { const q: { id: string; way: string[] }[] = [{ id: a, way: [] }], seen = new Set([a]); while (q.length) { const c = q.shift()!; if (c.way.length > 3) continue; for (const e of out(c.id)) { const way = [...c.way, e.a + '>' + e.b]; if (e.b === b) return way; const n = by[e.b]; if (n && ['place', 'fight', 'check'].includes(n.k) && !seen.has(e.b)) { seen.add(e.b); q.push({ id: e.b, way }); } } } return []; }

/** Every way a companion can come along, found from the script. */
export const joins = (id: string) => nodes.filter(n => n.tags.some(t => t.endsWith(' joins')) && !n.id.startsWith('beat') && [...(optOf(n)?.fx ?? []), ...n.sc.flatMap(s => S[s].flatMap(l => (l.k === 'cmd' ? [l.c] : [])))].includes('recruit ' + id));
export const scriptOf = (n: MapNode) => (n.t + ' ' + n.sc.map(id => S[id].map(l => (l.k === 'say' ? l.t : '')).join(' ')).join(' ')).toLowerCase();
/** A short fingerprint of what a box says and does, so that the page can point out what is new. */
export function print(n: MapNode) { const t = JSON.stringify([n.t, n.sub, optOf(n), n.sc.map(id => S[id])]); let h = 5381; for (let i = 0; i < t.length; i++) h = (Math.imul(h, 33) ^ t.charCodeAt(i)) >>> 0; return h.toString(36); }
