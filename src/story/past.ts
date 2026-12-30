import { newState, type GameState } from '../game/state';
import type { Node } from '../game/story';
import { NPCS } from './npcs';
import { QUEST } from './quests';
import { GROUPS, type Group } from './spine';
import { cap, flagText, quietFlag, short, type Effect } from './words';

/**
 * What the Memories page knows about the story: which chapter a scene belongs to, what a choice led to in plain words,
 * and how things stood when a chapter began. No drawing and no 3D here.
 */
type Scenes = Record<string, Node[]>;
/** Chapters that can be finished, and so lived again. The others are people and voices you can only look back on. */
export const ARCS = GROUPS.filter(g => (g.view === 'main' || g.view === 'side') && QUEST[g.id]);
export const TALKS = GROUPS.filter(g => g.view === 'people' || g.view === 'choir');
export const ARC: Record<string, Group> = Object.fromEntries(ARCS.map(g => [g.id, g]));
const MAIN = ARCS.filter(g => g.view === 'main').map(g => g.id);
export const isDone = (s: GameState, arc: string) => !!s.quests[arc]?.done;

/** Talks that can come at any time, and so say nothing about when their chapter began. */
export const ASIDE = ['tip_awaken'];
let index: Record<string, string> | null = null;
/** The chapter, companion or voice a scene belongs to. */
export function arcOf(id: string, S: Scenes): string {
  if (!index) {
    index = {}; const home = Object.fromEntries(GROUPS.flatMap(g => g.roots.map(r => [r, g.id])));
    for (const g of GROUPS) { const todo = [...g.roots]; while (todo.length) { const q = todo.pop()!; if (index[q] || !S[q] || (home[q] && home[q] !== g.id)) continue; index[q] = g.id; for (const n of S[q]) if ('to' in n) todo.push(n.to); } }
  }
  return index[id] ?? '';
}
const commands = (arc: string, S: Scenes) => Object.keys(S).filter(id => arcOf(id, S) === arc).flatMap(id => S[id].flatMap(n => (n.k === 'cmd' ? [n.c] : n.k === 'opt' ? n.fx : []))).map(c => c.split(/\s+/));

/** What a choice led to, without giving away the numbers behind it. */
export function tell(e: Effect[]): string[] {
  const out: string[] = [], felt: Record<string, string[]> = {};
  for (const x of e) { if (['axis', 'lv', 'start', 'finish', 'unflag'].includes(x.k)) continue; const n = x.n ?? 0; if (x.k === 'bond') (felt[n >= 5 ? 'glad' : n > 0 ? 'liked that' : n > -5 ? 'didn’t like that' : 'took that badly'] ??= []).push(short(x.id!)); else out.push(x.t); }
  const all = (n: string[]) => (n.length < 2 ? n[0] : `${n.slice(0, -1).join(', ')} and ${n[n.length - 1]}`); for (const k in felt) out.push(k === 'glad' ? `${all(felt[k])} ${felt[k].length > 1 ? 'were' : 'was'} really glad of that` : `${all(felt[k])} ${k}`);
  return out.slice(0, 9);
}
/** For chapters from before choices were written down: what the story still remembers of them. */
export function traces(s: GameState, arc: string, S: Scenes): string[] {
  const out = new Set<string>(); for (const [w, k, ...v] of commands(arc, S)) { if (w !== 'flag' || quietFlag(k) || s.flags[k] === undefined || String(s.flags[k]) !== (v.length ? v.join(' ') : 'true')) continue; const t = flagText(k, s.flags[k]); if (t) out.add(cap(t)); } return [...out];
}

/** The moment a chapter began: how things stood, the scene it opens with, and who with. */
export interface Moment { st: GameState; sc: string; npc?: string; /** Built afterwards, so nobody knows how strong you were. */ made?: boolean }
/** Everything about the hero that has nothing to do with the story. */
const SELF = ['hero', 'diff', 'lv', 'xp', 'sp', 'kp', 'alloc', 'awake', 'skills', 'load', 'page', 'equip', 'bag', 'items', 'quick', 'gold', 'gilt', 'boost', 'boostMul', 'cos', 'feats', 'codex', 'tut', 'found', 'kills', 'slain', 'deaths', 'play'] as const;
const copy = <T>(o: T): T => JSON.parse(JSON.stringify(o));
/** The hero as they are today, put back into an earlier point of the story. */
export function asNow(m: Moment, now: GameState): Moment {
  const st = copy(m.st), n = copy(now); for (const k of SELF) (st as any)[k] = n[k]; for (const id of st.roster) if (n.mates[id]) st.mates[id] = n.mates[id]; st.hp = 1; return { ...m, st };
}
/** Lighter to keep: the parts of a save that a replay has no use for are left out. */
export const slim = (s: GameState): GameState => ({ ...copy({ ...s, past: [], seen: {}, ended: {}, codex: [], kills: {} }), bag: copy(s.bag.slice(0, 40)) });

const OPEN: Record<string, { at: [number, number]; time?: number; npc?: string }> = { scrap: { at: [3, 711], time: 0.33 }, levy: { at: [1, 690], time: 0.68, npc: 'corvane_npc' }, night: { at: [0, 692], time: 0.93 }, road: { at: [60, 390], time: 0.45 } };
/** Works out how a finished chapter began when nobody kept the moment: saves from before Memories, and ones loaded from a code. */
export function rebuild(now: GameState, arc: string, S: Scenes): Moment {
  const sc = ARC[arc].roots[0], at = MAIN.indexOf(arc), gone = at < 0 ? [arc] : [...MAIN.slice(at), 'roads'], o = OPEN[arc], npc = o ? o.npc : NPCS.find(n => n.scenes?.some(q => q[1] === sc))?.id;
  let st = slim(now); const met = new Set<string>();
  if (arc === 'scrap') { const b = newState(copy(now.hero), now.slot, now.diff); st = { ...b, ...Object.fromEntries(SELF.map(k => [k, copy(now[k])])) } as GameState; st.flags.intro = true; }
  else {
    const drop = (a: string) => { for (const [w, k] of commands(a, S)) { if (w === 'flag') delete st.flags[k]; else if (w === 'recruit') met.add(k); } for (const g of QUEST[a]?.stages ?? []) for (const c of [...(g.then ?? []), ...(g.on ?? [])]) if (c.startsWith('flag ')) delete st.flags[c.split(' ')[1]]; };
    for (const a of gone) { drop(a); delete st.quests[a]; for (const k in st.flags) if (new RegExp(`^auto_${a}\\d+$`).test(k)) delete st.flags[k]; }
    // Nobody who joins from here on has been met yet, unless an earlier chapter had already brought them along.
    const here = (id: string) => MAIN.slice(0, Math.max(0, at)).some(a => { const c = commands(a, S); return c.some(q => q[0] === 'recruit' && q[1] === id) && c.some(q => q[0] === 'flag' && q[1] === id && q[2] === String(now.flags[id])); });
    for (const id of met) { if (here(id)) { st.flags[id] = now.flags[id]; continue; } drop(id); for (const k of ['met_', 'love_', 'kept_', 'doubt_', '']) delete st.flags[k + id]; delete st.bonds[id]; delete st.mates[id]; if (st.romance === id) st.romance = ''; st.roster = st.roster.filter(q => q !== id); st.party = st.party.filter(q => q !== id); }
    if (at > 0) st.quests[arc] = { s: 0, n: 0 };
  }
  st.track = st.quests[arc] ? arc : ''; st.hp = 1; if (o) { [st.x, st.z] = o.at; if (o.time !== undefined) st.time = o.time; } return { st, sc, npc, made: true };
}
