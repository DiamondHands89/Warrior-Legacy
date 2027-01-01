import { newState, type GameState } from '../game/state';
import type { Node } from '../game/story';
import { ROAD, walked } from '../game/lands';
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
export const ARCS = GROUPS.filter(g => (g.view === 'main' || g.view === 'side') && (QUEST[g.id] || g.quests));
export const TALKS = GROUPS.filter(g => g.view === 'people' || g.view === 'choir');
export const ARC: Record<string, Group> = Object.fromEntries(ARCS.map(g => [g.id, g]));
const MAIN = ARCS.filter(g => g.view === 'main').map(g => g.id), OWN: Record<string, string> = Object.fromEntries(ARCS.flatMap(g => (g.quests ?? [g.id]).map(q => [q, g.id])));
/** A chapter that is nothing but other chapters. Each of those can be lived again, and this one cannot. */
export const WHOLE = ['roads'];
export const questsOf = (arc: string) => ARC[arc]?.quests ?? [arc];
/** The chapter a quest belongs to. */
export const arcOfQuest = (q: string) => OWN[q] ?? '';
export const isBegun = (s: GameState, arc: string) => questsOf(arc).some(q => s.quests[q]);
export const isDone = (s: GameState, arc: string) => questsOf(arc).some(q => s.quests[q]?.done);
/** The main story in the order it was lived: the three roads can be walked in any. */
const line = (s: GameState) => { const three = Object.values(ROAD), went = walked(s).map(l => ROAD[l]).filter(q => s.quests[q]), all = [...went, ...three.filter(q => !went.includes(q))]; return MAIN.map(a => (three.includes(a) ? all[three.indexOf(a)] : a)); };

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
const SELF = ['hero', 'diff', 'lv', 'xp', 'sp', 'kp', 'alloc', 'awake', 'skills', 'know', 'lent', 'idle', 'tally', 'load', 'page', 'equip', 'bag', 'items', 'quick', 'gold', 'gilt', 'boost', 'boostMul', 'drill', 'seal', 'got', 'cos', 'feats', 'codex', 'tut', 'found', 'kills', 'slain', 'deaths', 'play'] as const;
const copy = <T>(o: T): T => JSON.parse(JSON.stringify(o));
/** The hero as they are today, put back into an earlier point of the story. */
export function asNow(m: Moment, now: GameState): Moment {
  const st = copy(m.st), n = copy(now); for (const k of SELF) (st as any)[k] = n[k]; for (const id of st.roster) if (n.mates[id]) st.mates[id] = n.mates[id]; st.hp = 1; return { ...m, st };
}
/** Lighter to keep: the parts of a save that a replay has no use for are left out. */
export const slim = (s: GameState): GameState => ({ ...copy({ ...s, past: [], seen: {}, ended: {}, codex: [], kills: {} }), bag: copy(s.bag.slice(0, 40)) });

const OPEN: Record<string, { at: [number, number]; time?: number; npc?: string }> = { scrap: { at: [3, 711], time: 0.33 }, levy: { at: [1, 690], time: 0.68, npc: 'corvane_npc' }, night: { at: [0, 692], time: 0.93 }, road: { at: [60, 390], time: 0.45 } };
/** Side chapters that close when a part of the main story begins, so that they can only be put back before it. */
const UNTIL: Record<string, string> = { three: 'roads' };
/** The same for somebody who came back to you. How exactly you had parted is no longer known, so it is told the plainest way. */
function parted(now: GameState, arc: string): Moment {
  const st = slim(now), id = arc.slice(6), war = !!st.quests['war' + id], q = (war ? 'war' : 'back') + id, sc = (war ? 'war_' : 'back_') + id; for (const k of questsOf(arc)) delete st.quests[k]; st.quests[q] = { s: 0, n: 0 }; st.flags[id] = war ? 'rival' : 'spared'; if (war) st.flags[`auto_${q}0`] = true;
  st.roster = st.roster.filter(k => k !== id); st.party = st.party.filter(k => k !== id); if (st.romance === id) st.romance = ''; st.track = q; st.hp = 1; return { st, sc, npc: NPCS.find(n => n.scenes?.some(k => k[1] === sc))?.id, made: true };
}
/** Works out how a finished chapter began when nobody kept the moment: saves from before Memories, and ones loaded from a code. */
export function rebuild(now: GameState, arc: string, S: Scenes): Moment {
  if (ARC[arc].quests) return parted(now, arc);
  const sc = ARC[arc].roots[0], main = line(now), at = main.indexOf(UNTIL[arc] ?? arc), gone = [...new Set([arc, ...(at < 0 ? [] : main.slice(at))])], o = OPEN[arc], npc = o ? o.npc : NPCS.find(n => n.scenes?.some(q => q[1] === sc))?.id;
  let st = slim(now); const met = new Set<string>();
  if (arc === 'scrap') { const b = newState(copy(now.hero), now.slot, now.diff); st = { ...b, ...Object.fromEntries(SELF.map(k => [k, copy(now[k])])) } as GameState; st.flags.intro = true; }
  else {
    const drop = (a: string) => { for (const [w, k] of commands(a, S)) { if (w === 'flag') delete st.flags[k]; else if (w === 'recruit') met.add(k); } for (const g of QUEST[a]?.stages ?? []) for (const c of [...(g.then ?? []), ...(g.on ?? [])]) if (c.startsWith('flag ')) delete st.flags[c.split(' ')[1]]; };
    for (const a of gone) { drop(a); delete st.quests[a]; for (const k in st.flags) if (new RegExp(`^auto_${a}\\d+$`).test(k)) delete st.flags[k]; }
    // Nobody who joins from here on has been met yet, unless an earlier chapter had already brought them along.
    const here = (id: string) => main.slice(0, Math.max(0, at)).some(a => { const c = commands(a, S); return c.some(q => q[0] === 'recruit' && q[1] === id) && c.some(q => q[0] === 'flag' && q[1] === id && q[2] === String(now.flags[id])); });
    for (const id of met) { if (here(id)) { st.flags[id] = now.flags[id]; continue; } drop(id); for (const k of ['met_', 'love_', 'kept_', 'doubt_', '']) delete st.flags[k + id]; delete st.bonds[id]; delete st.mates[id]; if (st.romance === id) st.romance = ''; st.roster = st.roster.filter(q => q !== id); st.party = st.party.filter(q => q !== id); }
    if (at > 0) {
      st.quests[arc] = { s: 0, n: 0 }; const w = walked(now), i = Object.values(ROAD).includes(arc) ? w.findIndex(l => ROAD[l] === arc) : -1;
      // The roads you had walked by then decide how strong this one is.
      if (i >= 0) st.quests.roads = { s: 1, n: i }; if (at <= main.indexOf('roads')) delete st.flags.order; else if (at < main.indexOf('parley')) { const k = w.slice(0, Math.max(0, i)); if (k.length) st.flags.order = k.join(); else delete st.flags.order; } else if (arc === 'parley') st.quests.roads = { s: 2, n: 0 };
      // It was on your arm all the way to the Fen, whatever became of it afterwards.
      if (arc === 'bare') { st.flags.bare = true; delete st.flags.mantle; } else if (arc !== 'thorne') { st.flags.mantle = true; delete st.flags.bare; }
    }
  }
  st.track = st.quests[arc] ? arc : ''; st.hp = 1; if (o) { [st.x, st.z] = o.at; if (o.time !== undefined) st.time = o.time; } return { st, sc, npc, made: true };
}
