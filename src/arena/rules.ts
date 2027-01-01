import { ARM } from '../data/arms';
import { AWAKE_LV, CLASS, CLASSES, STATS, type ModKey, type Stat, MODNAME } from '../data/classes';
import { ITEM, WORN, type Gear, type Slot } from '../data/items';
import { COMP, VOICES } from '../data/people';
import { HIRED } from './hired';
import { MAX_RANK, SKILL, SKILLS } from '../data/skills';
import { MAX_LV, derive, foeHp, mitigate, newState, type GameState, type Hero } from '../game/state';
import { BEARDS, BODIES, BROWS, EYES, FACES, HAIRS, LIPS, MARKS, NOSES, RANGE, SKINS, STYLES, TEXTURES, IRISES, moldOf } from '../engine/figure';
import { PASSIVE, PASSIVE_LV } from '../data/passives';
import { awakeOf } from '../data/roads';
import { passives } from '../game/feats';
import { FOCUS, PARTY_MAX, type Mate } from '../game/company';
import { clamp, has, hashStr } from '../engine/util';

/** One against one, one party against another, or a clan against something large. */
export type Mode = 'duel' | 'band' | 'raid';
export const MODES: { id: Mode; n: string; d: string }[] = [
  { id: 'duel', n: 'Duel', d: 'You against one other hero. No companions, no excuses.' },
  { id: 'band', n: 'Team battle', d: 'You and the companions you pick, against another hero and theirs.' },
  { id: 'raid', n: 'Clan raid', d: 'Up to four heroes against a boss or a dungeon that is too much for one.' }
];

/* ---------- What somebody brings ---------- */
/** Everything another machine needs to know about a hero and the companions they brought. Nothing about the story leaves the legacy it came from. */
export interface Card { v: 1; hero: Hero; lv: number; alloc: Record<Stat, number>; awake: string[]; skills: Record<string, number>; /** The passives that are switched on. */ know: string[]; load: (string | null)[]; equip: Partial<Record<Slot, Gear>>; voices: Record<string, number>; mantle: boolean; helm: boolean; cos: { mantle: string; outfit: string; aura: string }; comps: string[]; mates: Record<string, Mate>; bonds: Record<string, number>; items: Record<string, number>; /** What they chose for balanced fights: eight skills and two awakenings. */ even?: { load: (string | null)[]; awake: string[] } }
const copy = <T,>(o: T): T => JSON.parse(JSON.stringify(o));

export function cardOf(s: GameState, comps: string[] = [], even?: Card['even']): Card {
  return copy({ v: 1 as const, hero: s.hero, lv: s.lv, alloc: s.alloc, awake: s.awake, skills: s.skills, know: passives(s), load: s.load, equip: s.equip, voices: s.flags.mantle ? s.voices : {}, mantle: !!s.flags.mantle, helm: !!s.flags.showHelm, cos: { mantle: s.cos.mantle, outfit: s.cos.outfit, aura: s.cos.aura }, comps, mates: Object.fromEntries(comps.filter(c => s.mates[c]).map(c => [c, s.mates[c]])), bonds: Object.fromEntries(comps.map(c => [c, s.bonds[c] ?? 0])), items: { draught: s.items.draught ?? 0, kidraught: s.items.kidraught ?? 0, firepot: s.items.firepot ?? 0 }, even });
}

/* A card that comes from somewhere else is only a claim. Whatever is not on our own lists, or not a number in range, is left out. */
const num = (v: unknown, a: number, b: number, d = a) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d), int = (v: unknown, a: number, b: number, d = a) => Math.round(num(v, a, b, d));
const one = (v: unknown, l: { id: string }[]) => (l.some(q => q.id === v) ? (v as string) : undefined), obj = (v: unknown): any => (v && typeof v === 'object' ? v : {}), list = (v: unknown, n: number): unknown[] => (Array.isArray(v) ? v.slice(0, n) : []);
/** A name somebody typed: no control characters, no more than sixteen letters. */
export const tidy = (v: unknown, d = 'Nobody', n = 16) => (typeof v === 'string' ? v.replace(/[\u0000-\u001f\u007f-\u009f\u200b-\u200f\u2028-\u202e\u2066-\u2069<>]/g, '').trim().slice(0, n) : '') || d;
const color = (v: unknown, d: number) => int(v, 0, 0xffffff, d);
function readHero(o: any): Hero | null {
  if (!has(CLASS, o?.cls)) return null; const h: Hero = { name: tidy(o.name), cls: o.cls, skin: color(o.skin, SKINS[4]), hair: color(o.hair, HAIRS[2]), hairStyle: one(o.hairStyle, STYLES) ?? 'short', fem: !!o.fem, build: int(o.build, 0, 2, 1), eye: color(o.eye, IRISES[0]) };
  h.body = one(o.body, BODIES); h.face = one(o.face, FACES); h.nose = one(o.nose, NOSES); h.eyes = one(o.eyes, EYES); h.lips = one(o.lips, LIPS); h.brows = one(o.brows, BROWS); h.marks = one(o.marks, MARKS); h.tex = one(o.tex, TEXTURES); h.beard = one(o.beard, BEARDS); const mold = moldOf(o.mold); if (mold) h.mold = mold;
  for (const k of ['mus', 'soft', 'curve', 'bust', 'hips', 'bulk', 'tall'] as const) if (typeof o[k] === 'number') h[k] = num(o[k], RANGE[k][0], RANGE[k][1]); if (typeof o.hlen === 'number') h.hlen = num(o.hlen, 0, 1); return h;
}
const SLOTS: Slot[] = ['weapon', 'head', 'chest', 'hands', 'legs', 'charm'], WT = ['sword', 'greatsword', 'daggers', 'spear', 'staff', 'bow', 'gauntlets', 'hammer', 'scythe'], EL = ['physical', 'fire', 'frost', 'storm', 'stone', 'wind', 'shadow', 'radiant', 'venom'];
function readGear(o: any, slot: Slot): Gear | undefined {
  if (!o || typeof o !== 'object') return; const g: Gear = { uid: 0, slot, name: tidy(o.name, 'Gear', 48), ilv: int(o.ilv, 1, MAX_LV + 60), rar: int(o.rar, 0, 5), up: int(o.up, 0, 20), mods: {} }; if (slot === 'weapon') { if (!WT.includes(o.wt)) return; g.wt = o.wt; } if (EL.includes(o.el)) g.el = o.el; if (has(ARM, o.set)) g.set = o.set;
  for (const [k, v] of Object.entries(obj(o.mods)).slice(0, 14)) if (has(MODNAME, k)) g.mods[k as ModKey] = num(v, -1, 2, 0); return g;
}
/** Known skills only, each once. */
const readLoad = (v: unknown, ok: (id: string) => boolean) => { const seen = new Set<string>(), out = list(v, 8).map(id => { if (!has(SKILL, id) || seen.has(id) || !ok(id)) return null; seen.add(id); return id; }); while (out.length < 8) out.push(null); return out; };
const readAwake = (cls: string, v: unknown, n: number) => { const out: string[] = []; for (const [i, id] of list(v, n).entries()) { if (!awakeOf(cls, i, id)) break; out.push(id as string); } return out; };
export function readCard(o: any): Card | null {
  try {
    const hero = readHero(o?.hero); if (!hero) return null; const lv = int(o.lv, 1, MAX_LV), skills: Record<string, number> = {}; for (const [k, v] of Object.entries(obj(o.skills)).slice(0, 90)) if (has(SKILL, k)) skills[k] = int(v, 1, MAX_RANK); const equip: Card['equip'] = {}; for (const k of SLOTS) { const g = readGear(o.equip?.[k], k); if (g) equip[k] = g; }
    const comps = [...new Set(list(o.comps, PARTY_MAX).filter(c => has(COMP, c)))] as string[], mates: Record<string, Mate> = {}, bonds: Record<string, number> = {}; for (const c of comps) { bonds[c] = num(o.bonds?.[c], -100, 100, 0); const m = obj(o.mates?.[c]), p = obj(m.pts); mates[c] = { lv: int(m.lv, 1, MAX_LV, lv), xp: 0, focus: has(FOCUS, m.focus) ? m.focus : 'strike', pts: { strike: int(p.strike, 0, MAX_LV), guard: int(p.guard, 0, MAX_LV), craft: int(p.craft, 0, MAX_LV) }, steps: int(m.steps, 0, COMP[c].steps.length), fights: 0, since: 0, log: [] }; }
    const cos = (k: string, kind: string, d: string) => (typeof o.cos?.[k] === 'string' && Object.hasOwn(WORN, o.cos[k]) && WORN[o.cos[k]].kind === kind ? o.cos[k] : d), alloc = Object.fromEntries(STATS.map(q => [q.id, int(o.alloc?.[q.id], 0, 3 * MAX_LV + 60)])) as Record<Stat, number>; if (Object.values(alloc).reduce((a, b) => a + b, 0) > 3 * lv + 60) for (const k in alloc) alloc[k as Stat] = 0;
    return { v: 1, hero, lv, alloc, awake: readAwake(hero.cls, o.awake, AWAKE_LV.filter(q => q <= lv).length), skills, know: lv < PASSIVE_LV ? [] : ([...new Set(list(o.know, 60).filter(k => has(PASSIVE, k)))] as string[]), load: readLoad(o.load, id => has(skills, id)), equip, voices: Object.fromEntries(VOICES.map(q => [q.id, num(o.voices?.[q.id], 0, 100, 0)])), mantle: !!o.mantle, helm: !!o.helm, cos: { mantle: cos('mantle', 'mantle', 'm_red'), outfit: cos('outfit', 'outfit', 'o_class'), aura: cos('aura', 'aura', 'a_none') }, comps, mates, bonds, items: Object.fromEntries(['draught', 'kidraught', 'firepot'].map(k => [k, int(o.items?.[k], 0, 99, 0)])), even: o.even ? { load: readLoad(o.even.load, id => EVEN_POOL.includes(id)), awake: readAwake(hero.cls, o.even.awake, 2) } : undefined };
  } catch { return null; }
}

/* ---------- Balanced fights ---------- */
export const EVEN_LV = 100;
/** Skills anybody may bring to a balanced fight, whether they have found them yet or not. */
export const EVEN_POOL = SKILLS.filter(k => k.lv <= EVEN_LV && k.src !== 'relic' && k.src !== 'prem').map(k => k.id);
/** What each path takes along when nothing else was chosen. */
export const EVEN_LOAD: Record<string, string[]> = {
  vanguard: ['cleave', 'shieldbash', 'smite', 'mend', 'fissure', 'lightspears', 'fang', 'stonewall'], duelist: ['lunge', 'galestep', 'viper', 'spit', 'flashstep', 'hundred', 'windblades', 'tailwind'],
  fist: ['stormfist', 'gust', 'flamewave', 'phoenix', 'fang', 'lightning', 'quake', 'tailwind'], strider: ['volley', 'pierce', 'windblades', 'icelance', 'spit', 'arrowrain', 'frostnova', 'tailwind'],
  caller: ['ember', 'icelance', 'spark', 'frostnova', 'icespikes', 'ballstorm', 'miasma', 'mend'], reaver: ['reap', 'hexbolt', 'shadowstep', 'grasp', 'whirl', 'bloodpact', 'shatter', 'fang']
};
/** Three points for every level, the way each path would spend them. */
const SPEND: Record<string, Partial<Record<Stat, number>>> = { vanguard: { mig: 0.38, vig: 0.36, res: 0.26 }, duelist: { fin: 0.5, vig: 0.36, res: 0.14 }, fist: { mig: 0.42, arc: 0.18, vig: 0.3, spi: 0.1 }, strider: { fin: 0.52, vig: 0.34, res: 0.14 }, caller: { arc: 0.52, vig: 0.32, spi: 0.16 }, reaver: { mig: 0.36, arc: 0.28, vig: 0.36 } };
/** Health and strength of each path in balanced fights, from many matches between computers. */
export const EVEN_CLS: Record<string, { hp: number; atk: number }> = { vanguard: { hp: 0.81, atk: 0.81 }, duelist: { hp: 0.9, atk: 0.9 }, fist: { hp: 0.93, atk: 0.93 }, strider: { hp: 1.36, atk: 1.36 }, caller: { hp: 1.27, atk: 1.27 }, reaver: { hp: 0.92, atk: 0.92 } };
const plain = (slot: Slot, lv: number, wt?: Gear['wt']): Gear => ({ uid: 0, slot, name: 'Arena gear', ilv: lv, rar: 2, mods: {}, up: 0, wt });
/** A hero of this path with nothing special about them. */
export function standard(cls: string, lv: number, wt = CLASS[cls].weapon, hero?: Hero): GameState {
  const s = newState(hero ?? ({ name: 'Nobody', cls, skin: SKINS[4], hair: HAIRS[2], hairStyle: 'short', fem: false, build: 1 } as Hero), 0, 1); s.lv = lv; const n = 3 * lv; for (const q of STATS) s.alloc[q.id] = Math.round(n * (SPEND[cls][q.id] ?? 0));
  s.equip = Object.fromEntries(SLOTS.map(k => [k, plain(k, lv, k === 'weapon' ? wt : undefined)])); s.awake = AWAKE_LV.filter(q => q <= lv).slice(0, 2).map((_, i) => CLASS[cls].tree[i][0].id); s.flags.mantle = true; s.items = { draught: 2, kidraught: 1 }; s.skills = {}; s.load = EVEN_LOAD[cls].slice(); for (const id of s.load) if (id) s.skills[id] = 5; return s;
}
/** The eight skills and two awakenings a card brings to a balanced fight. */
export function evenOf(c: Card) {
  const cls = c.hero.cls, own = (c.even?.load ?? c.load.map(id => (id && EVEN_POOL.includes(id) ? id : null))).slice(0, 8), load: (string | null)[] = own.slice(), more = EVEN_LOAD[cls].filter(id => !load.includes(id)); for (let i = 0; i < 8; i++) load[i] ??= more.shift() ?? null;
  const aw = c.even?.awake ?? c.awake; return { load, awake: [0, 1].map(i => (awakeOf(cls, i, aw[i]) ? aw[i] : CLASS[cls].tree[i][0].id)) };
}

/** Turns a card into a hero ready to fight. The original is never touched. */
export function enlist(c: Card, even: boolean, at = EVEN_LV): GameState {
  if (even) {
    const e = evenOf(c), s = standard(c.hero.cls, at, c.equip.weapon?.wt ?? CLASS[c.hero.cls].weapon, copy(c.hero)); s.load = e.load; s.skills = Object.fromEntries(e.load.filter(Boolean).map(id => [id as string, 5])); s.awake = e.awake.slice(0, AWAKE_LV.filter(q => q <= at).length); s.cos = { ...s.cos, ...c.cos }; s.party = c.comps.slice(); s.roster = c.comps.slice();
    for (const id of c.comps) { const role = COMP[id].role, focus = role === 'tank' ? 'guard' : role === 'healer' ? 'craft' : 'strike', pts = { strike: 0, guard: 0, craft: 0 }; pts[focus] = at; s.mates[id] = { lv: at, xp: 0, focus, pts, steps: 3, fights: 0, since: 0, log: [] }; s.bonds[id] = 50; } return s;
  }
  const s = newState(copy(c.hero), 0, 1); s.lv = c.lv; s.alloc = copy(c.alloc); s.awake = c.awake.slice(); s.skills = copy(c.skills); s.know = c.know.slice(); s.load = c.load.slice(); s.equip = copy(c.equip); for (const v of VOICES) s.voices[v.id] = c.voices[v.id] ?? 0; s.flags.mantle = c.mantle; s.cos = { ...s.cos, ...c.cos }; s.party = c.comps.slice(); s.roster = c.comps.slice(); s.mates = copy(c.mates); s.bonds = copy(c.bonds);
  s.items = { draught: Math.min(3, c.items.draught ?? 0), kidraught: Math.min(2, c.items.kidraught ?? 0), firepot: Math.min(2, c.items.firepot ?? 0) }; return s;
}
/** What the hero looks like is their own business in either kind of fight. */
export function dressed(c: Card): GameState { const s = newState(copy(c.hero), 0, 1); s.equip = copy(c.equip); s.flags.mantle = true; s.flags.showHelm = c.helm; s.cos = { ...s.cos, ...c.cos }; s.mates = copy(c.mates); s.party = c.comps.slice(); return s; }

/* ---------- How hard heroes hit each other ---------- */
/** What decides how long a fight lasts. `bite`: health a plain light blow should cost a hero of the same level. A companion's blow counts for `comp` of a hero's, and their health for `hp` of what they bring to the story; `company.ts` already makes six of them count for less than six. */
export const TUNE = { bite: 0.018, comp: 0.62, hp: 0.5 }; const paces = new Map<number, number>();
/** Heroes are made to fell things with far more health than they have themselves. Between heroes only this much of a blow counts. */
export function pace(lv: number) {
  lv = Math.round(clamp(lv, 1, MAX_LV)); let k = paces.get(lv); if (k !== undefined) return k * TUNE.bite; let sum = 0;
  for (const c of CLASSES) { const d = derive(standard(c.id, lv), []), far = c.weapon === 'bow' || c.weapon === 'staff', m = d.mult(far ? 'ranged' : 'melee', c.weapon === 'staff' ? c.el : 'physical'); sum += d.hp / mitigate(m, d.def, lv); }
  k = sum / CLASSES.length; paces.set(lv, k); return k * TUNE.bite;
}
const grits = new Map<number, number>();
/** How hard heroes of this level hit what is not a hero, compared with level 100. Raids are made larger by as much. */
export function grit(lv: number): number {
  lv = Math.round(clamp(lv, 1, MAX_LV)); let k = grits.get(lv); if (k !== undefined) return k; k = 0; for (const c of CLASSES) { const far = c.weapon === 'bow' || c.weapon === 'staff'; k += derive(standard(c.id, lv), []).mult(far ? 'ranged' : 'melee', c.weapon === 'staff' ? c.el : 'physical') / foeHp(lv, 1, 1); }
  k = lv === 100 ? k : k / (grit(100) * RAW.k); if (lv === 100) { RAW.k = k; k = 1; } grits.set(lv, k); return k;
}
const RAW = { k: 1 };
/** The level that lies between several others. */
export const middle = (l: number[]) => Math.exp(l.reduce((a, b) => a + Math.log(Math.max(1, b)), 0) / Math.max(1, l.length));

/* ---------- Fighters for whoever has no legacy yet, and for the computer ---------- */
const H = (name: string, cls: string, fem: boolean, o: Partial<Hero>): Hero => ({ name, cls, fem, skin: SKINS[4], hair: HAIRS[2], hairStyle: 'short', build: 1, eye: IRISES[1], ...o });
/** Six heroes nobody has written a story for. They exist only in the arena. */
export const READY: Hero[] = [
  H('Osk', 'vanguard', false, { skin: SKINS[7], hair: HAIRS[0], hairStyle: 'locfade', tex: 'coily', beard: 'boxed', body: 'mighty', face: 'square', nose: 'broad', brows: 'thick', lips: 'full' }), H('Vesna', 'duelist', true, { skin: SKINS[1], hair: HAIRS[8], hairStyle: 'twobraids', tex: 'wavy', body: 'lean', face: 'heart', eyes: 'sharp', brows: 'arched', marks: 'freckles' }),
  H('Imani', 'fist', true, { skin: SKINS[9], hair: HAIRS[0], hairStyle: 'bigafro', tex: 'coily', body: 'muscular', face: 'round', lips: 'full', eye: IRISES[9] }), H('Teodor', 'strider', false, { skin: SKINS[3], hair: HAIRS[3], hairStyle: 'half', tex: 'wavy', beard: 'stubble', body: 'athletic', face: 'long', eye: IRISES[3] }),
  H('Noor', 'caller', true, { skin: SKINS[5], hair: HAIRS[1], hairStyle: 'waist', tex: 'straight', body: 'full', face: 'oval', eyes: 'gentle', eye: IRISES[2] }), H('Rue', 'reaver', false, { skin: SKINS[0], hair: HAIRS[11], hairStyle: 'wolf', tex: 'straight', body: 'slender', face: 'diamond', eyes: 'narrow', eye: IRISES[7], marks: 'eyescar' })
];
/** A card for one of them at any level, with the first companions that fit. */
export function readyCard(h: Hero, lv: number, comps: string[] = []): Card {
  const s = standard(h.cls, lv, undefined, copy(h)); s.awake = AWAKE_LV.filter(q => q <= lv).map((_, i) => CLASS[h.cls].tree[i][hashStr(h.name + i) % 2].id); const fit = SKILLS.filter(k => k.lv <= lv && k.src !== 'relic' && k.src !== 'prem'), load = EVEN_LOAD[h.cls].filter(id => SKILL[id].lv <= lv); for (const k of fit.slice().sort((a, b) => b.lv - a.lv)) if (load.length < 8 && !load.includes(k.id) && k.el === CLASS[h.cls].el) load.push(k.id); s.load = Array.from({ length: 8 }, (_, i) => load[i] ?? null); s.skills = Object.fromEntries(load.map(id => [id, clamp(Math.floor(Math.sqrt(lv / 2)), 1, MAX_RANK)]));
  for (const id of comps) { const c = COMP[id], role = c.role, focus = role === 'tank' ? 'guard' : role === 'healer' ? 'craft' : 'strike', pts = { strike: 0, guard: 0, craft: 0 }; pts[focus] = lv; s.mates[id] = { lv: Math.max(1, lv - 2), xp: 0, focus, pts, steps: c.steps.filter(q => q.lv <= lv).length, fights: 0, since: 0, log: [] }; s.bonds[id] = clamp(10 + lv / 4, 10, 70); } s.items = { draught: 2, kidraught: 1, firepot: 1 }; const k = cardOf(s, comps); k.mantle = lv >= 12; k.helm = false; return k;
}
/** Hired blades for a side that has not picked any companions: somebody to stand in front, somebody to heal, then the rest. */
export function fill(n: number, r: () => number = Math.random, not: string[] = []) { const out: string[] = [], left = HIRED.map(c => c.id).filter(c => !not.includes(c)), take = (q: string[]) => { const c = q[Math.floor(r() * q.length)]; out.push(c); left.splice(left.indexOf(c), 1); }; for (const role of ['tank', 'healer', 'striker', 'ranged']) { const q = left.filter(c => COMP[c].role === role); if (out.length < n && q.length) take(q); } while (out.length < n && left.length) take(left); return out; }
export const known = (id: string) => !!ITEM[id];
