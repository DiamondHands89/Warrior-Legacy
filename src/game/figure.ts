import type { Look } from './rig';
import { clamp, hashStr, rng } from '../core/util';

/**
 * What a person can be made of: physique, facial structure, hair and beard.
 * Character creation, the people of the world and the mesh builder all read these tables, so anything added here shows up everywhere.
 */
export interface Opt { id: string; n: string }

/* ---------- Physique ---------- */
/** `mus` is how much muscle shows, `soft` the weight over it, `curve` how far the figure goes in at the waist, `bulk` the size of the frame and `tall` the height. */
export interface Body { mus: number; soft: number; curve: number; bulk: number; tall: number }
export const BODIES: (Opt & Body)[] = [
  { id: 'slender', n: 'Slender', mus: 0.25, soft: 0, curve: 0.4, bulk: 0.88, tall: 1 },
  { id: 'lean', n: 'Lean', mus: 0.6, soft: 0, curve: 0.5, bulk: 0.95, tall: 1 },
  { id: 'athletic', n: 'Athletic', mus: 0.9, soft: 0, curve: 0.6, bulk: 1.04, tall: 1 },
  { id: 'muscular', n: 'Muscular', mus: 1.15, soft: 0, curve: 0.75, bulk: 1.14, tall: 1.02 },
  { id: 'mighty', n: 'Mighty', mus: 1.4, soft: 0.05, curve: 0.8, bulk: 1.28, tall: 1.05 },
  { id: 'stocky', n: 'Stocky', mus: 0.8, soft: 0.4, curve: 0.3, bulk: 1.18, tall: 0.94 },
  { id: 'full', n: 'Full', mus: 0.35, soft: 0.45, curve: 1, bulk: 1.05, tall: 1 },
  { id: 'heavy', n: 'Heavy', mus: 0.45, soft: 1, curve: 0.35, bulk: 1.2, tall: 1 }
];
export const BODY = Object.fromEntries(BODIES.map(b => [b.id, b])) as Record<string, Opt & Body>;
/** How far each part of a physique can be pushed by hand. */
export const RANGE: Record<keyof Body, [number, number]> = { mus: [0, 1.5], soft: [0, 1], curve: [0, 1], bulk: [0.84, 1.34], tall: [0.9, 1.1] };

/* ---------- Faces ---------- */
/** `jaw` widens the jaw, `cheek` the cheekbones and `tem` the temples; `chin` is its length in metres and `sq` how square it is. */
export interface Skull { jaw: number; cheek: number; tem: number; chin: number; sq: number }
export const FACES: (Opt & Skull)[] = [
  { id: 'oval', n: 'Oval', jaw: 0, cheek: 0, tem: 0, chin: 0.002, sq: 0 },
  { id: 'round', n: 'Round', jaw: 0.13, cheek: 0.07, tem: 0.01, chin: -0.006, sq: 0.2 },
  { id: 'square', n: 'Square', jaw: 0.24, cheek: 0.01, tem: 0.015, chin: 0, sq: 1 },
  { id: 'heart', n: 'Heart', jaw: -0.16, cheek: 0.05, tem: 0.04, chin: 0.004, sq: -0.4 },
  { id: 'long', n: 'Long', jaw: 0.01, cheek: -0.035, tem: -0.02, chin: 0.013, sq: 0.35 },
  { id: 'diamond', n: 'Angular', jaw: -0.05, cheek: 0.09, tem: -0.035, chin: 0.005, sq: 0.1 }
];
/** `h` is how far it stands out, `w` its half-width in radians, `tip` the height of the tip and `br` the strength of the bridge. */
export interface Nose { h: number; w: number; tip: number; br: number }
export const NOSES: (Opt & Nose)[] = [
  { id: 'straight', n: 'Straight', h: 0.0158, w: 0.2, tip: 0.062, br: 1 }, { id: 'button', n: 'Button', h: 0.0125, w: 0.21, tip: 0.0655, br: 0.55 }, { id: 'broad', n: 'Broad', h: 0.0148, w: 0.33, tip: 0.061, br: 0.8 },
  { id: 'arched', n: 'Arched', h: 0.0195, w: 0.2, tip: 0.058, br: 1.4 }, { id: 'low', n: 'Low bridge', h: 0.0118, w: 0.27, tip: 0.061, br: 0.35 }, { id: 'sharp', n: 'Sharp', h: 0.0185, w: 0.19, tip: 0.0625, br: 1.1 }
];
/** Width, height, tilt of the outer corner in pixels, roundness of the lid, iris size, and how heavy the fold above it is. */
export interface Eyes { w: number; h: number; tilt: number; rd: number; iris: number; fold: number }
export const EYES: (Opt & Eyes)[] = [
  { id: 'almond', n: 'Almond', w: 1, h: 1, tilt: 1, rd: 2.3, iris: 1, fold: 1 }, { id: 'round', n: 'Round', w: 0.97, h: 1.17, tilt: -1, rd: 2.7, iris: 1.08, fold: 1 }, { id: 'narrow', n: 'Narrow', w: 1.08, h: 0.68, tilt: 4, rd: 2.1, iris: 0.92, fold: 0 },
  { id: 'hooded', n: 'Hooded', w: 1.03, h: 0.8, tilt: -1, rd: 3, iris: 0.98, fold: 2 }, { id: 'sharp', n: 'Upturned', w: 1.05, h: 0.9, tilt: 10, rd: 1.9, iris: 0.95, fold: 1 }, { id: 'gentle', n: 'Downturned', w: 1, h: 0.96, tilt: -9, rd: 2.4, iris: 1.05, fold: 1 }
];
export const LIPS: (Opt & { k: number })[] = [{ id: 'thin', n: 'Thin', k: 0 }, { id: 'even', n: 'Even', k: 0.5 }, { id: 'full', n: 'Full', k: 1 }];
/** Thickness, arch, and how far the inner end drops. */
export const BROWS: (Opt & { th: number; arch: number; drop: number })[] = [{ id: 'soft', n: 'Soft', th: 0.8, arch: 1, drop: 0 }, { id: 'straight', n: 'Straight', th: 1.05, arch: 0.15, drop: 0 }, { id: 'arched', n: 'Arched', th: 0.85, arch: 2, drop: -1 }, { id: 'thick', n: 'Heavy', th: 1.6, arch: 0.7, drop: 1 }, { id: 'stern', n: 'Stern', th: 1.2, arch: 0.6, drop: 6 }];
export const MARKS: Opt[] = [{ id: 'none', n: 'None' }, { id: 'freckles', n: 'Freckles' }, { id: 'mole', n: 'Beauty mark' }, { id: 'scar', n: 'Cheek scar' }, { id: 'eyescar', n: 'Scar over the eye' }, { id: 'lipscar', n: 'Split lip' }, { id: 'vitiligo', n: 'Vitiligo' }, { id: 'paint', n: 'War paint' }, { id: 'lines', n: 'Years' }];

/* ---------- Hair ---------- */
export const TEXTURES: Opt[] = [{ id: 'straight', n: 'Straight' }, { id: 'wavy', n: 'Wavy' }, { id: 'curly', n: 'Curly' }, { id: 'coily', n: 'Coily' }];
export type HairKind = 'loose' | 'tied' | 'short' | 'afro' | 'locs' | 'braids';
export const HAIR_KINDS: (Opt & { id: HairKind })[] = [{ id: 'loose', n: 'Loose' }, { id: 'short', n: 'Short' }, { id: 'tied', n: 'Tied up' }, { id: 'afro', n: 'Afro' }, { id: 'locs', n: 'Locs' }, { id: 'braids', n: 'Braids' }];
/** `tex` marks the styles that change with the texture of the hair; the others come with their own. */
export const STYLES: (Opt & { k: HairKind; tex?: boolean })[] = [
  { id: 'long', n: 'Long', k: 'loose', tex: true }, { id: 'waist', n: 'To the waist', k: 'loose', tex: true }, { id: 'shoulder', n: 'Shoulder', k: 'loose', tex: true }, { id: 'side', n: 'Over one shoulder', k: 'loose', tex: true }, { id: 'half', n: 'Half up', k: 'loose', tex: true }, { id: 'bob', n: 'Bob', k: 'loose', tex: true }, { id: 'curtain', n: 'Curtains', k: 'loose', tex: true }, { id: 'wolf', n: 'Wolf cut', k: 'loose', tex: true }, { id: 'mane', n: 'Mane', k: 'loose', tex: true }, { id: 'hime', n: 'Blunt cut', k: 'loose' },
  { id: 'short', n: 'Short', k: 'short', tex: true }, { id: 'messy', n: 'Messy', k: 'short', tex: true }, { id: 'spiky', n: 'Spiky', k: 'short' }, { id: 'under', n: 'Undercut', k: 'short', tex: true }, { id: 'swept', n: 'Swept back', k: 'short', tex: true }, { id: 'crop', n: 'Buzz cut', k: 'short' }, { id: 'waves', n: 'Waves and fade', k: 'short' }, { id: 'mohawk', n: 'Crest', k: 'short' }, { id: 'thin', n: 'Balding', k: 'short' }, { id: 'bald', n: 'Bald', k: 'short' },
  { id: 'tail', n: 'High tail', k: 'tied', tex: true }, { id: 'lowtail', n: 'Low tail', k: 'tied', tex: true }, { id: 'twin', n: 'Two tails', k: 'tied', tex: true }, { id: 'bun', n: 'Bun', k: 'tied', tex: true }, { id: 'topknot', n: 'Topknot', k: 'tied' }, { id: 'buns', n: 'Two buns', k: 'tied' },
  { id: 'coils', n: 'Short coils', k: 'afro' }, { id: 'afro', n: 'Afro', k: 'afro' }, { id: 'bigafro', n: 'Big afro', k: 'afro' }, { id: 'puff', n: 'High puff', k: 'afro' }, { id: 'puffs', n: 'Two puffs', k: 'afro' }, { id: 'hightop', n: 'High top', k: 'afro' }, { id: 'frohawk', n: 'Frohawk', k: 'afro' }, { id: 'twists', n: 'Twists', k: 'afro' }, { id: 'bantu', n: 'Bantu knots', k: 'afro' },
  { id: 'locs', n: 'Shoulder locs', k: 'locs' }, { id: 'longlocs', n: 'Long locs', k: 'locs' }, { id: 'shortlocs', n: 'Short locs', k: 'locs' }, { id: 'lochalf', n: 'Half-up locs', k: 'locs' }, { id: 'loctail', n: 'Loc tail', k: 'locs' }, { id: 'locbun', n: 'Loc bun', k: 'locs' }, { id: 'freeform', n: 'Freeform locs', k: 'locs' }, { id: 'locfade', n: 'Locs and fade', k: 'locs' },
  { id: 'braid', n: 'One braid', k: 'braids' }, { id: 'twobraids', n: 'Two braids', k: 'braids' }, { id: 'crown', n: 'Crown braid', k: 'braids' }, { id: 'box', n: 'Box braids', k: 'braids' }, { id: 'boxbun', n: 'Box braid bun', k: 'braids' }, { id: 'rows', n: 'Cornrows', k: 'braids' }, { id: 'rowtail', n: 'Cornrows to a tail', k: 'braids' }, { id: 'raider', n: 'Raider’s braids', k: 'braids' }
];
export const STYLE = Object.fromEntries(STYLES.map(s => [s.id, s])) as Record<string, (typeof STYLES)[number]>;
export const BEARDS: Opt[] = [{ id: 'none', n: 'None' }, { id: 'stubble', n: 'Stubble' }, { id: 'moustache', n: 'Moustache' }, { id: 'handlebar', n: 'Handlebar' }, { id: 'goatee', n: 'Goatee' }, { id: 'circle', n: 'Circle beard' }, { id: 'chops', n: 'Sideburns' }, { id: 'boxed', n: 'Short beard' }, { id: 'full', n: 'Full beard' }, { id: 'long', n: 'Long beard' }, { id: 'plaited', n: 'Braided beard' }];

/* ---------- Colours ---------- */
export const SKINS = [0xf7dcc8, 0xf0cdb0, 0xe8b894, 0xd8a47c, 0xc99a76, 0xb9825a, 0xa8714a, 0x8f5c3c, 0x7a4a30, 0x633a26, 0x4c2c1e, 0x3a2219];
export const HAIRS = [0x15110f, 0x2a2220, 0x4a3022, 0x6a4326, 0x8f5a2c, 0xb0723a, 0xd8b070, 0xf0dca8, 0xa8321e, 0xd0582a, 0x8a8884, 0xe8e4ea, 0x3c5a9a, 0x5a3a8a, 0x2f7a6a, 0xc85a86];
export const IRISES = [0x4a2c1a, 0x7a4a22, 0xb8782a, 0x4a9a5a, 0x3a7ac8, 0x6a8a9a, 0x3aa0a0, 0x7a4ab0, 0xc03a3a, 0xe0b040];

/** The numbers behind a look, with sensible values for anybody who does not name them. */
export function physique(L: Look) { const kid = (L.scale ?? 1) < 0.8, fem = !!L.fem, b = L.bulk ?? 1; return { kid, fem, b, m: kid ? 0 : L.mus ?? (L.hollow ? 0.45 : fem ? 0.45 : 0.72) + (b - 1) * 1.2, s: L.soft ?? 0, c: L.curve ?? 0.5 }; }
const pick = <T extends Opt>(list: T[], id: string | undefined, r: () => number): T => list.find(o => o.id === id) ?? list[Math.floor(r() * list.length)];
/** A whole face. Whatever a look leaves out is chosen from its other features, so the same person always has the same face. */
export function features(L: Look) {
  const kid = (L.scale ?? 1) < 0.8, r = rng(hashStr(JSON.stringify([L.skin, L.hair, L.hairStyle, L.fem, L.eye])));
  const F = pick(FACES, L.face ?? (kid ? 'round' : undefined), r), N = pick(NOSES, L.nose ?? (kid ? 'button' : undefined), r), E = pick(EYES, L.eyes ?? (kid ? 'round' : undefined), r), P = pick(LIPS, L.lips, r), W = pick(BROWS, L.brows ?? (kid ? 'soft' : undefined), r), fem = !!L.fem || kid, s = L.soft ?? 0;
  return { skull: { jaw: (fem ? -0.06 : 0.14) + F.jaw * (fem ? 0.75 : 1) + s * 0.1, cheek: F.cheek + s * 0.05, tem: F.tem, chin: F.chin - (kid ? 0.003 : 0), sq: F.sq * (fem ? 0.5 : 1) + (fem ? 0 : 0.25) } as Skull, nose: N as Nose, eyes: E as Eyes, lips: P.k, brows: W };
}
/** The same outfit on somebody else: a few versions of each kind of stranger, so that a patrol is not five copies of one person. */
export function stranger(L: Look, seed: number): Look {
  if ((L.kind ?? 'human') !== 'human' || L.rock !== undefined || L.hollow || L.float || L.mantle !== undefined) return L;
  const v = ((seed % 5) + 5) % 5; if (!v) return L; const r = rng(hashStr(JSON.stringify([L.cloth, L.cloth2, L.helm, v]))), of = <T,>(a: T[]) => a[Math.floor(r() * a.length)], fem = L.helm === 'great' ? L.fem : r() < 0.45, B = of(BODIES.filter(b => (fem ? b.id !== 'mighty' : b.id !== 'full'))), big = L.bulk ?? 1;
  return { ...L, fem, mus: B.mus, soft: B.soft, curve: B.curve, bulk: clamp(big * (0.5 + B.bulk * 0.5), 0.86, 1.4), scale: (L.scale ?? 1) * (fem ? 0.98 : 1) * (0.5 + B.tall * 0.5), skin: of(SKINS), hair: of(HAIRS.slice(0, 11)), hairStyle: of(STYLES.filter(s => (fem ? s.id !== 'bald' && s.id !== 'thin' : true) && s.id !== 'waist' && s.id !== 'bigafro')).id, tex: of(TEXTURES).id, beard: fem || r() < 0.45 ? undefined : of(BEARDS.slice(1)).id };
}
