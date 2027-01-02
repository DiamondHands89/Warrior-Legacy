import type { Look } from './rig';
import { BEARDS, BROWS, EYES, FACES, HAIRS, IRISES, LIPS, MOLDS, NOSES, SKINS, STYLE, STYLES, TEXTURES, person, type Mold, type Person } from './figure';
import { clamp, type Rng } from './util';

/**
 * Families and the years: children who look like their parents, and people who grow up and grow old.
 * This came from Echo Life, where a whole family tree is lived through one generation after another.
 * Nothing here needs three.js, so a game can keep its people as plain data and only draw them when it wants.
 */

/** What shows only with time: the age grey starts, and how likely the hair is to go (0 to 1). */
export interface Genes { greyAt: number; hairLoss: number }
/** Somebody with a family: a `Person` from the character creator, with the genes they carry. */
export type Kin = Person & { genes?: Genes };

const of = <T,>(a: readonly T[], r: Rng) => a[Math.floor(r() * a.length) % a.length];
/** About −1 to 1, gathered near 0. */
const bell = (r: Rng) => r() + r() + r() - 1.5;
const rgb = (c: number) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];
/** Between two colours. */
export const blend = (a: number, b: number, t: number) => { const A = rgb(a), B = rgb(b), [x, y, z] = A.map((v, i) => Math.round(v + (B[i] - v) * t)); return (x << 16) | (y << 8) | z; };
const light = (c: number) => { const [r, g, b] = rgb(c); return 0.299 * r + 0.587 * g + 0.114 * b; };
/** The darker of two, most of the time, as it goes with eyes and hair. */
const darker = (a: number, b: number, r: Rng, k = 0.65) => { const [d, l] = light(a) <= light(b) ? [a, b] : [b, a]; return r() < k ? d : l; };
const either = <T,>(a: T, b: T, r: Rng) => (r() < 0.5 ? a : b);

/** A style that suits the hair and the figure. Nobody is born bald or balding. */
export function suits(tex: string, fem: boolean, r: Rng) {
  const L = STYLES.filter(s => s.id !== 'bald' && s.id !== 'thin' && (fem ? !['crop'].includes(s.id) : !['twin', 'buns', 'puffs', 'waist'].includes(s.id)) && (tex === 'coily' ? s.k !== 'loose' || s.id === 'bob' : (s.k !== 'afro' && s.k !== 'locs') || r() < 0.1));
  return of(L, r).id;
}

/** Somebody nobody is related to, with the genes to go with them. */
export function founder(r: Rng, fem = r() < 0.5): Kin {
  const skin = of(SKINS, r), deep = SKINS.indexOf(skin) > 6, tex = r() < 0.45 ? (deep ? 'coily' : 'straight') : of(TEXTURES, r).id, mold: Mold = {};
  for (const k of MOLDS) if (r() < 0.5) mold[k] = Math.round(clamp(bell(r) * 0.6, -1, 1) * 100) / 100;
  return {
    skin, hair: of(HAIRS.slice(0, deep ? 5 : 10), r), eye: of(IRISES.slice(0, 7), r), fem, build: 1, tex, hairStyle: suits(tex, fem, r), hlen: Math.round((0.3 + r() * 0.4) * 100) / 100,
    body: of(fem ? ['slender', 'lean', 'athletic', 'full', 'stocky'] : ['slender', 'lean', 'athletic', 'muscular', 'stocky', 'heavy'], r), tall: Math.round(clamp(1 + bell(r) * 0.05, 0.9, 1.1) * 100) / 100,
    face: of(FACES, r).id, nose: of(NOSES, r).id, eyes: of(EYES, r).id, lips: of(LIPS, r).id, brows: of(BROWS, r).id, marks: r() < 0.12 ? of(['freckles', 'mole'], r) : 'none',
    beard: !fem && r() < 0.45 ? of(BEARDS.slice(1, 9), r).id : undefined, mold, genes: { greyAt: Math.round(clamp(48 + bell(r) * 14, 28, 70)), hairLoss: Math.round(r() * 100) / 100 }
  };
}

/**
 * A child of two people: skin between theirs, the darker eyes and hair more often than not, each feature from one side or the other,
 * and the small differences of a face halfway between them. With one parent, the other is imagined.
 */
export function inherit(a: Kin, b: Kin | null, r: Rng, fem = r() < 0.5): Kin {
  const B = b ?? founder(r), kid = founder(r, fem), mold: Mold = {};
  kid.skin = blend(a.skin, B.skin, 0.3 + r() * 0.4);
  kid.hair = r() < 0.12 ? blend(a.hair, B.hair, 0.5) : darker(a.hair, B.hair, r, 0.6);
  kid.eye = r() < 0.04 ? of(IRISES.slice(0, 7), r) : darker(a.eye ?? IRISES[1], B.eye ?? IRISES[1], r);
  kid.tex = a.tex === B.tex || r() < 0.7 ? either(a.tex ?? 'straight', B.tex ?? 'straight', r) : 'wavy';
  kid.hairStyle = suits(kid.tex, fem, r);
  for (const k of ['face', 'nose', 'eyes', 'lips', 'brows'] as const) if (r() < 0.9) kid[k] = either(a[k], B[k], r);
  for (const k of MOLDS) { const v = ((a.mold?.[k] ?? 0) + (B.mold?.[k] ?? 0)) / 2 + bell(r) * 0.38; if (Math.abs(v) > 0.04) mold[k] = Math.round(clamp(v, -1, 1) * 100) / 100; }
  kid.mold = mold; kid.tall = Math.round(clamp(((a.tall ?? 1) + (B.tall ?? 1)) / 2 + bell(r) * 0.04, 0.9, 1.1) * 100) / 100;
  const mark = [a.marks, B.marks].find(m => m === 'freckles' || m === 'vitiligo'); kid.marks = mark && r() < 0.5 ? mark : r() < 0.06 ? of(['freckles', 'mole'], r) : 'none';
  const ga = a.genes ?? founder(r).genes!, gb = B.genes ?? founder(r).genes!;
  kid.genes = { greyAt: Math.round(clamp((ga.greyAt + gb.greyAt) / 2 + bell(r) * 8, 28, 70)), hairLoss: Math.round(clamp(either(ga.hairLoss, gb.hairLoss, r) * 0.7 + r() * 0.3, 0, 1) * 100) / 100 };
  return kid;
}

/** Brothers and sisters: the same two parents, drawn again. */
export const siblings = (a: Kin, b: Kin | null, n: number, r: Rng) => Array.from({ length: n }, () => inherit(a, b, r));

/** Styles that a small child would not wear yet. */
const GROWN = new Set(['waist', 'mane', 'bigafro', 'longlocs', 'locfade', 'waves', 'under', 'mohawk', 'frohawk', 'raider']);
/**
 * Somebody at an age, as a `Look`: small and round-faced as a child, grey from the age in their genes, thinning if they carry it,
 * softer in middle age and less muscled in old age, with the lines of the years at the end. The same person always ages the same way.
 */
export function aged(p: Kin, age: number): Look {
  const g = p.genes ?? { greyAt: 50, hairLoss: 0.3 }, st = STYLE[p.hairStyle], h: Kin = { ...p };
  if (age >= g.greyAt) h.hair = blend(p.hair, 0xc8c4bc, clamp((age - g.greyAt) / 22, 0, 0.92));
  if (age < 2) { h.hairStyle = 'short'; h.hlen = 0.05; } else if (age < 6 && GROWN.has(p.hairStyle)) h.hairStyle = p.fem ? 'bob' : p.tex === 'coily' ? 'coils' : 'short';
  const loss = !p.fem && age >= 30 && p.hairStyle !== 'bald' ? clamp((g.hairLoss - 0.55) * 2.2 + (age - 30) / 60) : 0;
  if ((loss > 0.55 && st?.k === 'short') || loss > 0.85) h.hairStyle = 'thin';
  if (age >= 62 && (!p.marks || p.marks === 'none')) h.marks = 'lines';
  h.beard = p.beard && p.beard !== 'none' ? (age >= 17 ? p.beard : age >= 15 ? 'stubble' : undefined) : undefined;
  const L = person(h);
  if (age < 13) L.scale = Math.round((0.5 + age * 0.022) * 100) / 100; else if (age < 18) L.scale = Math.round((0.82 + (age - 13) * 0.034) * (p.tall ?? 1) * 100) / 100;
  if (age > 40) { L.soft = clamp((L.soft ?? 0) + (Math.min(age, 70) - 40) * 0.008); L.mus = Math.max(0.2, (L.mus ?? 0.6) - Math.max(0, age - 60) * 0.02); }
  return L;
}
