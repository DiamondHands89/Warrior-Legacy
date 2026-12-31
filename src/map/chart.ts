import { parse, type Node as Line, type Opt } from '../game/story';
import { COMP, COMPANIONS, VOICE, VOICES } from '../data/people';
import { POI } from '../data/world';
import { QUEST } from '../story/quests';
import { SCENES } from '../story/scenes';
import { AS, FIRST, ALSO, FIGHTS, GROUPS, NEXT, PLACES, SHARED, TITLES, type Group } from '../story/spine';
import { ACTS, type Idea } from './plan';
import { cap, compOf, plain, short, when, whoName } from '../story/words';

/** scene: something plays. choice: one thing you can pick, with whatever it leads to straight away. check: the story looks back at what you did. */
export type Kind = 'scene' | 'choice' | 'fight' | 'place' | 'check' | 'meet' | 'grow' | 'plan' | 'ask' | 'idea';
export interface MapNode { id: string; g: string; k: Kind; t: string; /** Every scene that plays in this box, in order. */ sc: string[]; /** The choice this box stands for. */ opt?: [string, number]; sub?: string; q?: string; ref?: string; /** Short marks under the text: who joins, who leaves, what is locked. */ tags: string[]; /** Companions with a part in it. */ who: string[]; x: number; y: number; w: number; h: number }
export interface MapEdge { a: string; b: string; l?: string; k: '' | 'if' | 'win' | 'back' | 'thread' | 'plan'; d?: string; lx?: number; ly?: number }
export interface Chart { S: Record<string, Line[]>; nodes: MapNode[]; edges: MapEdge[]; groups: Group[]; /** Which box a scene plays in. */ at: Record<string, string>; loose: string[] }

export function buildChart(): Chart {
  const S = parse(SCENES), nodes: MapNode[] = [], edges: MapEdge[] = [], at: Record<string, string> = {}, loose: string[] = [], by: Record<string, MapNode> = {}, home = Object.fromEntries(GROUPS.flatMap(g => g.roots.map(r => [r, g.id]))), roots = new Set(GROUPS.flatMap(g => g.roots)), par: Record<string, number> = {};
  for (const id in S) for (const n of S[id]) if ('to' in n && S[n.to]) par[n.to] = (par[n.to] ?? 0) + 1;
  const add = (n: Omit<MapNode, 'x' | 'y' | 'w' | 'h' | 'tags' | 'who'>) => { if (by[n.id]) return by[n.id]; const m: MapNode = { ...n, tags: [], who: [], x: 0, y: 0, w: 0, h: 0 }; nodes.push(m); by[n.id] = m; return m; };
  const link = (a: string, b: string, l?: string, k: MapEdge['k'] = '') => { if (a === b) return; const e = edges.find(e => e.a === a && e.b === b); if (!e) edges.push({ a, b, l, k }); else if (l && e.l && !e.l.includes(l)) e.l += ', or ' + l; };
  /** A scene that only follows on from one place is told in the same box as that place. */
  const own = (id: string) => S[id] && !roots.has(id) && (par[id] === 1 || SHARED.includes(id));
  const silent = (id: string) => S[id].every(n => n.k !== 'say' && n.k !== 'opt'), fightOf = (c: string, id = '') => { const [w, a] = c.split(' '); if (AS[id] && w === 'boss') return AS[id]; return w === 'war' ? 'war_' + a : w === 'wave' && !/^(turn|foe)help$/.test(a) ? a : w === 'boss' ? a : w === 'turn' ? 'turn_' + a : w === 'foe' ? 'foe_' + a : ''; };
  const text = (id: string) => TITLES[id] ?? (() => { const s = S[id].find(n => n.k === 'say'); loose.push(id); return s && s.k === 'say' ? plain(s.t).split(/(?<=[.?!])\s/)[0].slice(0, 60) : id; })();

  for (const g of GROUPS) {
    const todo = [...g.roots], done = new Set<string>();
    /** Reads one scene into a box, and links the box to whatever comes after. */
    const read = (id: string, box: MapNode) => {
      if (done.has(box.id + id)) return; done.add(box.id + id); if (!box.sc.includes(id)) box.sc.push(id); at[id] ??= box.id; let fight = '', done1 = false;
      for (const n of S[id]) {
        if (n.k === 'cmd') fight ||= fightOf(n.c, id);
        else if (n.k === 'if') go(n.to, box, when(n.q));
        else if (n.k === 'go') { if (fight) meet(fight, box); else if (n.to === 'end') after(id, box); else go(n.to, box); done1 = true; break; }
        else if (n.k === 'opt') { choice(id, S[id].indexOf(n), n, box); done1 = true; }
      }
      if (!done1) { if (fight) meet(fight, box); else after(id, box); }
    };
    const go = (to: string, box: MapNode, l?: string) => {
      if (l || box.k === 'check') { const b = visit(to); if (b) link(box.id, b, l ?? 'Otherwise', 'if'); return; }
      if (own(to)) { read(to, box); return; } const b = visit(to); if (b) link(box.id, b);
    };
    /** Finds or makes the box for a scene. A scene with nothing to show is passed straight through. */
    const visit = (id: string): string | null => {
      if (at[id] && by[at[id]] && (!SHARED.includes(id))) return at[id]; if (!S[id]) return null; if (home[id] && home[id] !== g.id) return id;
      if (silent(id)) {
        if (S[id].some(n => n.k === 'if')) { const b = add({ id, g: g.id, k: 'check', t: text(id), sc: [] }); at[id] = id; read(id, b); return id; }
        const f = S[id].map(n => (n.k === 'cmd' ? fightOf(n.c, id) : '')).find(Boolean); if (f) { const b = foe(f); by[b].sc.push(id); at[id] = b; return b; }
        const last = S[id].find(n => n.k === 'go') as any, to = last && last.to !== 'end' ? last.to : null; if (to) { const b = visit(to)!; at[id] = b; return b; } const nx = NEXT[id]?.[0]; if (nx) { const b = target(nx.to)!; at[id] = b; return b; } return null;
      }
      const b = add({ id, g: g.id, k: 'scene', t: text(id), sc: [] }); at[id] = id; read(id, b); return id;
    };
    const choice = (id: string, i: number, o: Opt, box: MapNode) => {
      const c = add({ id: `${id}#${i}`, g: g.id, k: 'choice', t: plain(o.t), sc: [], opt: [id, i], q: o.q || undefined }); link(box.id, c.id); const f = o.fx.map(c => fightOf(c)).find(Boolean); if (f) { meet(f, c); return; }
      if (o.to === 'end') { after(`${id}#${i}`, c, id); return; } if (own(o.to) && (!silent(o.to) || SHARED.includes(o.to))) { read(o.to, c); return; } go(o.to, c);
    };
    const target = (to: string): string | null => { if (PLACES[to]) { const p = PLACES[to]; if (!by[to]) { add({ id: to, g: g.id, k: 'place', t: p.t, sc: [], sub: p.sub }); for (const n of p.next) { const b = target(n.to); if (b) link(to, b, n.l, n.l ? 'if' : ''); } } return to; } if (to.startsWith('fight:')) return foe(to.slice(6)); if (to.startsWith('plan:')) return to; return visit(to); };
    /** What happens once the talking stops: the next thing in the chapter, if there is one. */
    const after = (id: string, box: MapNode, scene?: string) => { for (const n of NEXT[id] ?? (scene ? NEXT[scene + '#'] : undefined) ?? []) { const b = target(n.to); if (b) link(box.id, b, n.l, n.l ? 'if' : ''); } };
    const foe = (tag: string): string => { const id = 'fight:' + tag, f = FIGHTS[tag]; if (!by[id]) { add({ id, g: g.id, k: 'fight', t: f?.t ?? tag, sc: [], sub: f?.sub }); if (f?.win) { const b = target(f.win); if (b) link(id, b, 'Win', 'win'); } if (f?.lose) { const b = target(f.lose); if (b) link(id, b, tag.startsWith('turn_') ? 'Lose, or run' : 'Lose', tag.startsWith('turn_') ? 'win' : 'back'); } } return id; };
    const meet = (tag: string, box: MapNode) => link(box.id, foe(tag));
    const C = COMPANIONS.find(c => c.id === g.id);
    if (C) {
      const f = add({ id: 'meet:' + C.id, g: g.id, k: 'meet', t: `Where you find ${short(C.id)}`, sc: [], sub: g.sub, ref: C.id }), j = add({ id: 'join:' + C.id, g: g.id, k: 'meet', t: `Every way ${short(C.id)} can join`, sc: [], sub: `From level ${C.joins}`, ref: C.id }); link(f.id, j.id);
      todo.forEach(r => visit(r)); link(j.id, 'camp_' + C.id, 'Talk any time'); link(j.id, 'doubt_' + C.id, 'Trust falls to −20', 'if'); link('doubt_' + C.id, 'break_' + C.id, 'Trust falls to −40', 'if'); let prev = j.id;
      C.steps.forEach((q, i) => { const s = add({ id: `grow:${C.id}:${i}`, g: g.id, k: 'grow', t: q.n, sc: [], sub: `Level ${q.lv}, trust ${q.trust}${q.flag ? ', and a talk' : ''}`, ref: C.id }); link(prev, s.id, i ? undefined : 'Fight side by side'); prev = s.id; });
    } else todo.forEach(r => visit(r));
  }
  // Fights that a chapter leads into without a command in a scene are linked from the spine, so make sure none was left alone.
  for (const id in S) if (!at[id]) { const g = GROUPS[GROUPS.length - 1]; at[id] = add({ id, g: g.id, k: 'scene', t: text(id), sc: [id] }).id; loose.push('unplaced: ' + id); }
  for (const n of nodes) {
    const fx = commands(S, n), who = new Set<string>(), said = new Set<string>(); for (const id of n.sc) for (const l of S[id]) if (l.k === 'say') { const c = compOf(l.who); if (c) who.add(c); else if (l.who !== 'narr' && l.who !== 'you') said.add(VOICE[l.who] ? 'the Choir' : whoName(l.who)); if (c) said.add(whoName(c)); }
    for (const c of fx) { const [w, a, b] = c.split(/\s+/); if (COMP[a]) who.add(a); if (w === 'recruit') n.tags.push(`${short(a)} joins`); else if (w === 'leave') n.tags.push(`${short(a)} leaves`); else if (w === 'turn') n.tags.push(`${short(a)} turns on you`); else if (w === 'romance') n.tags.push('Romance'); else if (w === 'flag' && b === 'dead') n.tags.push(`${short(a)} dies`); }
    if (n.q) n.tags.push('Has a condition'); n.tags = [...new Set(n.tags)].slice(0, 2); const g = GROUPS.find(q => q.id === n.g)!; if (g.view === 'people') who.add(g.id); if (n.id.startsWith('fight:') && COMP[n.id.replace(/^fight:(turn_|foe_|war_)?/, '')]) who.add(n.id.replace(/^fight:(turn_|foe_|war_)?/, '')); for (const c in FIRST) if (n.sc.includes(FIRST[c])) who.add(c); n.who = [...who];
    if (n.k === 'scene') { const a = [...said].map(w => w.replace(/^A /, 'a ')); n.sub = a.length ? cap(a.length > 2 ? `${a.slice(0, 2).join(', ')} and more` : a.join(' and ')) : 'Narration'; }
  }
  for (const [a, b, l] of ALSO) link(a, b, l, 'if');
  for (const a of ACTS) for (const n of a.nodes) { add({ id: n.id, g: a.id, k: n.k, t: n.t, sc: [], sub: n.sub, ref: n.ask }); for (const b of n.to ?? []) edges.push({ a: n.id, b, k: 'plan' }); }
  return { S, nodes, edges: edges.map(e => ({ ...e, b: by[e.b] ? e.b : at[e.b] ?? e.b })).filter(e => by[e.a] && by[e.b]), groups: [...GROUPS, ...ACTS.map(a => ({ id: a.id, view: a.view, t: a.t, sub: a.sub, roots: [] }) as Group)], at, loose };
}
/** Everything a box does, in order: the choice itself, then the commands in its scenes. */
export function commands(S: Record<string, Line[]>, n: Pick<MapNode, 'sc' | 'opt'>): string[] { const o = n.opt ? S[n.opt[0]][n.opt[1]] : null; return [...(o && o.k === 'opt' ? o.fx : []), ...n.sc.flatMap(id => S[id].flatMap(l => (l.k === 'cmd' ? [l.c] : [])))]; }
export { POI, QUEST, VOICES, whoName }; export type { Idea };
