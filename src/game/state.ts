import { AWAKE_LV, CLASS, STATS, awakeCost, type Awaken, type ModKey, type Mods, type Stat } from '../data/classes';
import { RARITY, gearTier, makeGear, uniqueGear, type Gear, type Slot } from '../data/items';
import { MAX_RANK, SKILL } from '../data/skills';
import { TITLES, VOICES, VOICE } from '../data/people';
import { mateMods, type Mate } from './company';
import { foeXp, lesson, xpNeed } from './pace';
import { clamp } from '../core/util';
import { PASSIVE } from '../data/passives';
import { passives } from './feats';
import type { Mold } from './figure';

export const MAX_LV = 999;
export const SAVE_V = 1;
export interface Hero {
  name: string; cls: string; skin: number; hair: number; hairStyle: string; fem: boolean; /** Kept for saves from before `body`: 0 lean, 1 solid, 2 heavy. */ build: number; eye?: number;
  /** A physique from `BODIES`, then whatever was set by hand on top of it. */
  body?: string; mus?: number; soft?: number; curve?: number; bust?: number; hips?: number; bulk?: number; tall?: number;
  face?: string; nose?: string; eyes?: string; lips?: string; brows?: string; /** Single parts of the face moved by hand, on top of those shapes. */ mold?: Mold; marks?: string; tex?: string; hlen?: number; beard?: string;
}
export interface QuestSt { s: number; n: number; done?: boolean }
/** One choice, as it was when you made it: the scene, who had just said what, what you picked, what else was open, and what came of it. */
export interface Memory { s: string; w: string; l: string; t: string; c: number; o: number[]; lv: number; at: number; n: string[] }
export interface GameState {
  v: number; slot: number; hero: Hero; diff: number; lv: number; xp: number; sp: number; kp: number; alloc: Record<Stat, number>; awake: string[];
  skills: Record<string, number>; load: (string | null)[]; page: number; equip: Partial<Record<Slot, Gear>>; bag: Gear[]; items: Record<string, number>; quick: string; gold: number; gilt: number;
  axes: [number, number, number, number]; voices: Record<string, number>; flags: Record<string, any>; quests: Record<string, QuestSt>; track: string;
  party: string[]; roster: string[]; bonds: Record<string, number>; romance: string; mates: Record<string, Mate>; found: string[]; opened: string[]; kills: Record<string, number>; slain: number; deaths: number;
  x: number; z: number; time: number; hp: number; play: number; boost: number; boostMul: number; /** Seconds in which companions learn twice as fast. */ drill: number; /** The Scholar's Seal: a quarter more experience, for good. */ seal: boolean; /** Purchases already handed over to this legacy, by order, and the orders whose lasting things it may use. */ got: string[]; cos: { mantle: string; outfit: string; aura: string; own: string[] }; feats: string[]; /** Passives learned, and premium skills earned. */ know: string[]; /** Bought passives and skills this legacy may use: kept in step with the shop. */ lent: string[]; /** Passives that were switched off. */ idle: string[]; /** Everything that is counted for achievements; what happened on Legend is counted again under `L:`. */ tally: Record<string, number>; codex: string[]; bounty?: { id: string; n: number; need: number; lv: number }; tut: Record<string, boolean>;
  /** Every choice so far, every option ever tried (replays included), and when each chapter ended: level, seconds played. */
  past: Memory[]; seen: Record<string, number[]>; ended: Record<string, [number, number]>;
}
export function newState(hero: Hero, slot: number, diff: number): GameState {
  const c = CLASS[hero.cls], skills: Record<string, number> = {}; c.skills.forEach(s => (skills[s] = 1));
  return { v: SAVE_V, slot, hero, diff, lv: 1, xp: 0, sp: 3, kp: 1, alloc: { mig: 0, vig: 0, fin: 0, arc: 0, spi: 0, res: 0 }, awake: [], skills, load: [...c.skills, null, null, null, null, null], page: 0,
    equip: { weapon: { ...makeGear(1, 0, 'weapon', c.weapon, () => 0.5) }, chest: makeGear(1, 0, 'chest', undefined, () => 0.5) }, bag: [], items: { draught: 3, kidraught: 1 }, quick: 'draught', gold: 25, gilt: 20,
    axes: [0, 0, 0, 0], voices: Object.fromEntries(VOICES.map(v => [v.id, 0])), flags: {}, quests: {}, track: '', party: [], roster: [], bonds: {}, romance: '', mates: {}, found: [], opened: [], kills: {}, slain: 0, deaths: 0,
    x: 3, z: 711, time: 0.33, hp: 1, play: 0, boost: 0, boostMul: 1, drill: 0, seal: false, got: [], cos: { mantle: 'm_red', outfit: 'o_class', aura: 'a_none', own: ['m_red', 'o_class', 'a_none'] }, feats: [], know: [], lent: [], idle: [], tally: {}, codex: [], tut: {}, past: [], seen: {}, ended: {} };
}

/* ---------- Progression ---------- */
export { foeXp, lesson, xpNeed };
export const foeGold = (lv: number, mul: number) => Math.round((5 + lv * 1.15) * mul);

export interface Derived { stat: Record<Stat, number>; hp: number; ki: number; stam: number; atk: number; def: number; crit: number; critd: number; mod: (k: ModKey) => number; wType: string; mult: (type: 'melee' | 'ranged' | 'support', el: string) => number }
export let extraMods: () => Mods[] = () => [];
export const setExtraMods = (f: () => Mods[]) => { extraMods = f; };
export function awakenings(s: GameState): Awaken[] { const t = CLASS[s.hero.cls].tree; return s.awake.map((id, i) => t[i].find(a => a.id === id)!).filter(Boolean); }
export const resonance = (s: GameState) => { if (!s.flags.mantle && !s.flags.bare) return null; let b = VOICES[0], v = 0; for (const q of VOICES) if (s.voices[q.id] > v) { v = s.voices[q.id]; b = q; } return v > 0 ? { voice: b, k: clamp(v / 40, 0.15, 1.5) } : null; };
export function derive(s: GameState, extra: Mods[] = extraMods()): Derived {
  const c = CLASS[s.hero.cls], acc: Mods = {}; const add = (m: Mods, k = 1) => { for (const q in m) acc[q as ModKey] = (acc[q as ModKey] ?? 0) + m[q as ModKey]! * k; };
  for (const a of awakenings(s)) add(a.mods); for (const id of passives(s)) if (PASSIVE[id].mods) add(PASSIVE[id].mods!); const r = resonance(s); if (r) add(r.voice.mods, r.k); for (const m of mateMods(s)) add(m); let armor = 0, watk = 10;
  for (const k in s.equip) { const g = s.equip[k as Slot]; if (!g) continue; add(g.mods); if (g.slot === 'weapon') watk = gearAtk(g); else armor += gearDef(g); }
  for (const m of extra) add(m);
  const mod = (k: ModKey) => acc[k] ?? 0, stat = {} as Record<Stat, number>; for (const { id } of STATS) stat[id] = (c.base[id] + c.grow[id] * (s.lv - 1) + s.alloc[id]) * (1 + mod(id));
  const wt = s.equip.weapon?.wt ?? 'none', prof = c.prof.includes(wt as any) ? 1.12 : 1;
  const hp = Math.round((130 + stat.vig * 11 + s.lv * 3) * (1 + mod('hp'))), atk = watk * prof;
  return { stat, hp, ki: Math.round((70 + Math.sqrt(stat.spi) * 9) * (1 + mod('ki'))), stam: Math.round((90 + Math.sqrt(stat.vig) * 5) * (1 + mod('stam'))), atk, def: (armor + stat.res * 2.2) * (1 + mod('def')), crit: clamp(0.05 + Math.sqrt(stat.fin) * 0.006 + mod('crit'), 0, 0.75), critd: 1.6 + mod('critd'), mod, wType: wt,
    mult: (type, el) => { const main = el !== 'physical' ? (type === 'melee' ? Math.max(stat.arc, stat.mig * 0.55 + stat.arc * 0.55) : stat.arc) : type === 'melee' ? Math.max(stat.mig, stat.fin * 0.95) : Math.max(stat.fin, stat.mig * 0.6); return (atk + main * 1.7) * (1 + mod('dmg')) * (1 + mod(type)) * (1 + mod(el as ModKey)); } };
}
export const gearAtk = (g: Gear) => Math.round((10 + g.ilv * 2.7) * RARITY[g.rar].m * (1 + g.up * 0.06));
export const gearDef = (g: Gear) => Math.round((2 + g.ilv * 0.62) * RARITY[g.rar].m * (1 + g.up * 0.06) * ({ head: 0.8, chest: 1.5, hands: 0.7, legs: 0.9, charm: 0.4, weapon: 0 } as Record<Slot, number>)[g.slot]);
export const mitigate = (raw: number, def: number, atkLv: number) => raw * (1 - Math.min(0.78, def / (def + 60 + atkLv * 9)));

/** Enemy stats at a level; bosses and elites multiply through their definition. */
export const foeHp = (lv: number, m: number, diff: number) => Math.round((95 + lv * 41) * m * [0.75, 1, 1.35][diff]);
export const foeAtk = (lv: number, m: number, diff: number) => (27 + lv * 5) * m * [0.65, 1, 1.4][diff];

/** Adds a spell of faster learning to whatever is left of the last one. The stronger of the two sets the pace, and the time is stretched or shortened so that nothing is lost. */
export function hasten(s: GameState, secs: number, mul: number) { const had = s.boost > 0 ? s.boost * s.boostMul : 0, top = Math.max(mul, s.boost > 0 ? s.boostMul : 0); s.boost = Math.round((had + secs * mul) / top); s.boostMul = top; }
/** Bought gear is always as strong as its owner's level. */
export function keepPace(s: GameState) { for (const g of [...s.bag, ...Object.values(s.equip)]) if (g?.set) g.ilv = Math.max(g.ilv, s.lv); }
export function gainXp(s: GameState, n: number) {
  if (s.lv >= MAX_LV) return 0; n *= 1 + (s.boost > 0 ? s.boostMul : 0) + (s.seal ? 0.25 : 0); s.xp += Math.round(n); let up = 0;
  while (s.lv < MAX_LV && s.xp >= xpNeed(s.lv)) { s.xp -= xpNeed(s.lv); s.lv++; s.sp += 3; s.kp++; up++; } if (up) keepPace(s); if (s.lv >= MAX_LV) s.xp = 0; return up;
}
export const canAwaken = (s: GameState) => { const t = s.awake.length; return t < 5 && s.lv >= AWAKE_LV[t]; };
export function awaken(s: GameState, id: string) { const t = s.awake.length; if (!canAwaken(s) || s.gold < awakeCost(t) || !CLASS[s.hero.cls].tree[t].some(a => a.id === id)) return false; s.gold -= awakeCost(t); s.awake.push(id); return true; }

export const learnCost = (id: string) => { const l = SKILL[id].lv; return l < 20 ? 1 : l < 66 ? 2 : l < 120 ? 4 : l < 200 ? 7 : 12; };
export function canLearn(s: GameState, id: string) { const k = SKILL[id]; return !s.skills[id] && k.src === 'path' && s.lv >= k.lv && s.kp >= learnCost(id); }
export function learn(s: GameState, id: string, free = false) { if (s.skills[id]) return false; if (!free) { if (!canLearn(s, id)) return false; s.kp -= learnCost(id); } s.skills[id] = 1; const e = s.load.indexOf(null); if (e >= 0) s.load[e] = id; return true; }
export const rankCost = (r: number) => Math.ceil(r * 0.8); export const rankLv = (r: number) => r * r * 2;
export function rankUp(s: GameState, id: string) { const r = s.skills[id]; if (!r || r >= MAX_RANK || s.kp < rankCost(r) || s.lv < rankLv(r)) return false; s.kp -= rankCost(r); s.skills[id]++; return true; }

/* ---------- Who you are becoming ---------- */
export function titleOf(s: GameState) {
  const a = s.axes, len = Math.hypot(...a); if (!s.flags.mantle && !s.flags.bare) return { n: 'Nobody', d: 'So far.' }; if (len < 9) return { n: 'Unwritten', d: 'The Choir is still making up its mind about you.' };
  let best = TITLES[0], bs = -9; for (const t of TITLES) { const l = Math.hypot(...t.v); const d = (a[0] * t.v[0] + a[1] * t.v[1] + a[2] * t.v[2] + a[3] * t.v[3]) / (l * len); if (d > bs) { bs = d; best = t; } } return best;
}
export function shift(s: GameState, ax: number, n: number) { s.axes[ax] = clamp(s.axes[ax] + n, -100, 100); const v: [number, number, number, number] = [0, 0, 0, 0]; v[ax] = n; if (s.flags.mantle) for (const q of VOICES) { const d = q.v[ax] * n; if (d > 0) s.voices[q.id] = clamp(s.voices[q.id] + d * 0.35, 0, 100); } }
export { VOICE };

/* ---------- Saves ---------- */
const KEY = 'warrior-legacy-save-'; const mem: Record<string, string> = {};
const get = (k: string) => { try { return localStorage.getItem(k) ?? mem[k] ?? null; } catch { return mem[k] ?? null; } };
const put = (k: string, v: string) => { mem[k] = v; try { localStorage.setItem(k, v); return true; } catch { return false; } };
export const saveGame = (s: GameState) => put(KEY + s.slot, JSON.stringify(s));
function migrate(s: any): GameState | null { if (!s || !s.hero || !CLASS[s.hero.cls]) return null; const d = newState(s.hero, s.slot ?? 0, s.diff ?? 1); for (const k in d) if (s[k] === undefined) s[k] = (d as any)[k]; for (const v of VOICES) s.voices[v.id] ??= 0; for (const id in s.skills) if (!SKILL[id]) delete s.skills[id]; if (s.flags.clueCloak) { s.flags.clueKnot = true; delete s.flags.clueCloak; } s.load = s.load.map((i: string) => (i && SKILL[i] ? i : null)); s.v = SAVE_V; return s; }
export const loadGame = (slot: number) => { try { return migrate(JSON.parse(get(KEY + slot) ?? 'null')); } catch { return null; } };
const drop = (k: string) => { delete mem[k]; try { localStorage.removeItem(k); } catch { /* storage unavailable */ } };
export const wipeGame = (slot: number) => { drop(KEY + slot); drop(PAST + slot); };
/** How things stood when each chapter began. Kept beside the save, so that saving stays quick and codes stay short. */
const PAST = 'warrior-legacy-past-';
export const savePast = (slot: number, o: unknown) => put(PAST + slot, JSON.stringify(o));
export const loadPast = (slot: number): any => { try { return JSON.parse(get(PAST + slot) ?? '{}') ?? {}; } catch { return {}; } };
export const exportCode = (s: GameState) => btoa(unescape(encodeURIComponent(JSON.stringify(s))));
export function importCode(c: string, slot: number) { try { const s = migrate(JSON.parse(decodeURIComponent(escape(atob(c.trim()))))); if (!s) return null; s.slot = slot; drop(PAST + slot); saveGame(s); return s; } catch { return null; } }
export interface Settings { quality: number; sfx: number; music: number; talk: number; loud: boolean; sens: number; invert: boolean; shake: boolean; lefty: boolean; text: number; btn: number; /** How solid the backing of messages is: 0 none, 1 faint, 2 solid. */ msg: number; tips: boolean; /** Shows how many pictures a second arrive. */ fps: boolean;
  /** Keys and gamepad buttons that were changed: see core/binds.ts. */ keys: Partial<Record<string, string[]>>; pad: Partial<Record<string, number>>;
  /** Touch: a layout by name, or `own`, which began as `ownFrom`. See core/layouts.ts. */ layout: string; ownFrom: string; own: { tall?: unknown; wide?: unknown };
  /** The stick stays in one place. */ fixed: boolean; /** Always at a run. */ runs: boolean; /** Block goes on and off with a tap. */ guard: boolean; /** A tap on the open half of the screen attacks. */ taps: boolean }
export const settings: Settings = Object.assign({ quality: -1, sfx: 0.8, music: 0.55, talk: 0.6, loud: true, sens: 1, invert: false, shake: true, lefty: false, text: 1, btn: 1, msg: 1, tips: true, fps: false, keys: {}, pad: {}, layout: 'standard', ownFrom: 'standard', own: {}, fixed: false, runs: false, guard: false, taps: false }, (() => { try { return JSON.parse(get('warrior-legacy-settings') ?? '{}'); } catch { return {}; } })());
export const saveSettings = () => put('warrior-legacy-settings', JSON.stringify(settings));
export { gearTier, uniqueGear };
