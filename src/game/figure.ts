import type { Look } from './rig';
import type { Hero } from './state';
import { clamp, hashStr, rng } from '../core/util';

/**
 * What a person can be made of: physique, facial structure, hair and beard.
 * Character creation, the people of the world and the mesh builder all read these tables, so anything added here shows up everywhere.
 */
export interface Opt { id: string; n: string }

/* ---------- Physique ---------- */
/** `mus` is how much muscle shows, `soft` the weight over it, `curve` how far the figure goes in at the waist, `bulk` the size of the frame and `tall` the height. Two more belong to feminine figures alone: `bust` is how full the chest is, and `hips` the hips, the seat and the thighs. */
export interface Body { mus: number; soft: number; curve: number; bust: number; hips: number; bulk: number; tall: number }
export const BODIES: (Opt & Body)[] = [
  { id: 'slender', n: 'Slender', mus: 0.25, soft: 0, curve: 0.4, bust: 0.32, hips: 0.34, bulk: 0.88, tall: 1 },
  { id: 'lean', n: 'Lean', mus: 0.6, soft: 0, curve: 0.5, bust: 0.42, hips: 0.42, bulk: 0.95, tall: 1 },
  { id: 'athletic', n: 'Athletic', mus: 0.9, soft: 0, curve: 0.6, bust: 0.5, hips: 0.5, bulk: 1.04, tall: 1 },
  { id: 'muscular', n: 'Muscular', mus: 1.15, soft: 0, curve: 0.75, bust: 0.5, hips: 0.55, bulk: 1.14, tall: 1.02 },
  { id: 'mighty', n: 'Mighty', mus: 1.4, soft: 0.05, curve: 0.8, bust: 0.48, hips: 0.56, bulk: 1.28, tall: 1.05 },
  { id: 'stocky', n: 'Stocky', mus: 0.8, soft: 0.4, curve: 0.3, bust: 0.5, hips: 0.5, bulk: 1.18, tall: 0.94 },
  { id: 'full', n: 'Full', mus: 0.35, soft: 0.45, curve: 1, bust: 0.78, hips: 0.8, bulk: 1.05, tall: 1 },
  { id: 'heavy', n: 'Heavy', mus: 0.45, soft: 1, curve: 0.35, bust: 0.66, hips: 0.66, bulk: 1.2, tall: 1 }
];
export const BODY = Object.fromEntries(BODIES.map(b => [b.id, b])) as Record<string, Opt & Body>;
/** How far each part of a physique can be pushed by hand. */
export const RANGE: Record<keyof Body, [number, number]> = { mus: [0, 1.5], soft: [0, 1], curve: [0, 1], bust: [0, 1], hips: [0, 1], bulk: [0.84, 1.34], tall: [0.9, 1.1] };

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
/** What the hair slider changes on each style: its name, then how short and how long it gets, where 1 is the style as it was drawn. A bald head has none. */
const SPAN: Record<HairKind, [string, number, number]> = { loose: ['Length', 0.5, 1.6], short: ['Length', 0.5, 2.1], tied: ['Length', 0.4, 1.6], afro: ['Size', 0.7, 1.4], locs: ['Length', 0.5, 1.75], braids: ['Length', 0.45, 1.4] }, OWN: Record<string, [string, number, number] | null> = {
  waist: ['Length', 0.5, 1.22], mane: ['Length', 0.6, 1.45], bob: ['Length', 0.6, 2], crop: ['Length', 0.4, 2.6], waves: ['Length', 0.5, 1.8], mohawk: ['Height', 0.5, 1.6], thin: ['Length', 0.5, 2.4], bald: null, bun: ['Size', 0.65, 1.5], topknot: ['Size', 0.65, 1.7], buns: ['Size', 0.65, 1.55],
  coils: ['Size', 0.6, 2], puff: ['Size', 0.6, 1.5], puffs: ['Size', 0.6, 1.45], hightop: ['Height', 0.4, 2], frohawk: ['Size', 0.65, 1.5], twists: ['Length', 0.55, 2.2], bantu: ['Size', 0.7, 1.35], longlocs: ['Length', 0.5, 1.4], shortlocs: ['Length', 0.55, 2], locbun: ['Size', 0.7, 1.45], locfade: ['Length', 0.55, 1.9],
  crown: ['Size', 0.7, 1.4], boxbun: ['Size', 0.7, 1.45], rows: ['Length', 0.3, 3], twobraids: ['Length', 0.45, 1.3]
};
export const hairSpan = (id: string) => (id in OWN ? OWN[id] : SPAN[STYLE[id]?.k ?? 'short']);
/** How much longer or bigger than drawn somebody wears a style. The slider runs from 0 to 1 and rests in the middle. */
export const hairLength = (id: string, v = 0.5) => { const q = hairSpan(id); return !q ? 1 : v < 0.5 ? q[1] + (1 - q[1]) * v * 2 : 1 + (q[2] - 1) * (v * 2 - 1); };
export const STYLE = Object.fromEntries(STYLES.map(s => [s.id, s])) as Record<string, (typeof STYLES)[number]>;
export const BEARDS: Opt[] = [{ id: 'none', n: 'None' }, { id: 'stubble', n: 'Stubble' }, { id: 'moustache', n: 'Moustache' }, { id: 'handlebar', n: 'Handlebar' }, { id: 'goatee', n: 'Goatee' }, { id: 'circle', n: 'Circle beard' }, { id: 'chops', n: 'Sideburns' }, { id: 'boxed', n: 'Short beard' }, { id: 'full', n: 'Full beard' }, { id: 'long', n: 'Long beard' }, { id: 'plaited', n: 'Braided beard' }];

/* ---------- Colours ---------- */
export const SKINS = [0xf7dcc8, 0xf0cdb0, 0xe8b894, 0xd8a47c, 0xc99a76, 0xb9825a, 0xa8714a, 0x8f5c3c, 0x7a4a30, 0x633a26, 0x4c2c1e, 0x3a2219];
export const HAIRS = [0x15110f, 0x2a2220, 0x4a3022, 0x6a4326, 0x8f5a2c, 0xb0723a, 0xd8b070, 0xf0dca8, 0xa8321e, 0xd0582a, 0x8a8884, 0xe8e4ea, 0x3c5a9a, 0x5a3a8a, 0x2f7a6a, 0xc85a86];
export const IRISES = [0x4a2c1a, 0x7a4a22, 0xb8782a, 0x4a9a5a, 0x3a7ac8, 0x6a8a9a, 0x3aa0a0, 0x7a4ab0, 0xc03a3a, 0xe0b040];

/** The numbers behind a look, with sensible values for anybody who does not name them. */
/** Children have no physique of their own: they are built straight up and down, whatever the look says. */
/** Looks and saves from before the chest and the hips had numbers of their own only say how far the waist goes in. The rest follows from that. */
const full = (curve = 0.5) => 0.15 + Math.min(1.1, curve) * 0.5;
export function physique(L: Look) { const kid = (L.scale ?? 1) < 0.8, fem = !!L.fem, b = L.bulk ?? 1; return { kid, fem, b, m: kid ? 0 : L.mus ?? (L.hollow ? 0.45 : fem ? 0.45 : 0.72) + (b - 1) * 1.2, s: L.soft ?? 0, c: kid ? 0.5 : L.curve ?? 0.5, u: kid || !fem ? 0 : L.bust ?? full(L.curve), h: kid || !fem ? 0 : L.hips ?? full(L.curve) }; }
const pick = <T extends Opt>(list: T[], id: string | undefined, r: () => number): T => list.find(o => o.id === id) ?? list[Math.floor(r() * list.length)];
/** Which face it is. Whatever a look leaves out is chosen from its other features, so the same person always has the same face. */
function parts(L: Look) {
  const kid = (L.scale ?? 1) < 0.8, r = rng(hashStr(JSON.stringify([L.skin, L.hair, L.hairStyle, L.fem, L.eye])));
  return { face: pick(FACES, L.face ?? (kid ? 'round' : undefined), r), nose: pick(NOSES, L.nose ?? (kid ? 'button' : undefined), r), eyes: pick(EYES, L.eyes ?? (kid ? 'round' : undefined), r), lips: pick(LIPS, L.lips, r), brows: pick(BROWS, L.brows ?? (kid ? 'soft' : undefined), r) };
}
export const traits = (L: Look) => Object.fromEntries(Object.entries(parts(L)).map(([k, v]) => [k, v.id])) as Record<'face' | 'nose' | 'eyes' | 'lips' | 'brows', string>;
/** The same face as numbers, for the mesh builder and the painter. */
export function features(L: Look) {
  const P = parts(L), F = P.face, kid = (L.scale ?? 1) < 0.8, fem = !!L.fem || kid, s = L.soft ?? 0;
  return { skull: { jaw: (fem ? -0.075 : 0.19) + F.jaw * (fem ? 0.75 : 1) + s * 0.1, cheek: F.cheek + s * 0.05, tem: F.tem, chin: F.chin - (kid ? 0.003 : 0), sq: F.sq * (fem ? 0.5 : 1) + (fem ? 0 : 0.25) } as Skull, nose: P.nose as Nose, eyes: P.eyes as Eyes, lips: P.lips.k, brows: P.brows };
}
/** A hero without their clothes on the list: skin, build, face and hair. Older saves only knew three builds. */
export function person(h: Hero): Look {
  const B = BODY[h.body ?? ['lean', 'athletic', 'muscular'][h.build] ?? 'athletic'] ?? BODY.athletic;
  return { skin: h.skin, hair: h.hair, hairStyle: h.hairStyle, hlen: h.hlen, eye: h.eye, fem: h.fem, mus: h.mus ?? B.mus, soft: h.soft ?? B.soft, curve: h.curve ?? B.curve, bust: h.bust ?? (h.curve === undefined ? B.bust : full(h.curve)), hips: h.hips ?? (h.curve === undefined ? B.hips : full(h.curve)), bulk: h.bulk ?? B.bulk, scale: h.tall ?? B.tall, face: h.face, nose: h.nose, eyes: h.eyes, lips: h.lips, brows: h.brows, marks: h.marks, tex: h.tex, beard: h.beard };
}
/** How far down the arm each path wears its sleeves: 0 none, 1 to the elbow, 2 to the wrist. */
export const SLEEVE: Record<string, number> = { vanguard: 1, duelist: 2, fist: 0, strider: 0, caller: 2, reaver: 0 };
/** A look with a physique from the list. Anything the look names itself wins. */
export const built = (id: string, L: Look): Look => { const { mus, soft, curve, bust, hips, bulk, tall } = BODY[id]; return { mus, soft, curve, bust, hips, bulk, ...L, scale: (L.scale ?? 1) * tall }; };
/** Somebody nobody has written down: any build, face, hair and age. */
export function anybody(r: () => number, o: { kid?: number; elder?: number } = {}): Look {
  const of = <T,>(a: T[]) => a[Math.floor(r() * a.length)], fem = r() < 0.5, kid = r() < (o.kid ?? 0), old = !kid && r() < (o.elder ?? 0.15), B = of(BODIES.filter(b => b.id !== (fem ? 'mighty' : 'full') || r() < 0.4)), skin = of(SKINS), deep = SKINS.indexOf(skin) > 6;
  // Every texture turns up everywhere, but coils are likelier with deep skin and straight hair with pale, as they are among people.
  const tex = r() < 0.45 ? (deep ? 'coily' : 'straight') : of(TEXTURES).id, style = of(STYLES.filter(s => (tex === 'coily' ? s.k !== 'loose' || s.id === 'long' || s.id === 'bob' : s.k !== 'afro' && s.k !== 'locs' || r() < 0.12) && (fem || kid ? !['bald', 'thin', 'crop'].includes(s.id) : !['twin', 'buns', 'puffs', 'waist'].includes(s.id)))).id;
  return { ...(kid ? { scale: 0.62 + r() * 0.12 } : built(B.id, { scale: (fem ? 0.97 : 1) * (0.96 + r() * 0.08) })), fem, skin, hair: old ? of([0x8a8884, 0xc8c4bc, 0xe8e4ea]) : of(HAIRS.slice(0, deep ? 5 : 10)), hairStyle: style, tex, eye: of(IRISES.slice(0, 7)), face: kid ? 'round' : of(FACES).id, nose: kid ? 'button' : of(NOSES).id, eyes: kid ? 'round' : of(EYES).id, lips: of(LIPS).id, brows: kid ? 'soft' : of(BROWS).id, marks: old ? 'lines' : r() < 0.25 ? of(MARKS.slice(1, 7)).id : 'none', beard: fem || kid || r() < 0.4 ? undefined : of(BEARDS.slice(1)).id };
}
/** What people wear, by kind of village. */
const WEAR: Record<string, { c: number[]; c2: number[]; sleeve: number[]; robe: number; armor: number; cape: number }> = {
  farm: { c: [0x7d6a48, 0x5a7a8a, 0x8a5a3a, 0x6a7a4a, 0x9a8a5a], c2: [0x4a3a28, 0xc9b898, 0x6a5238], sleeve: [0, 1, 1, 2], robe: 0.15, armor: 0, cape: 0 }, town: { c: [0x8a2f34, 0x3a4a5a, 0x6a4a7a, 0xb08a3a, 0x4a6a5a, 0x8a9ab0], c2: [0xd8d0c0, 0x3a342c, 0xc9b070], sleeve: [0, 1, 2, 2], robe: 0.25, armor: 0.35, cape: 0.1 },
  fen: { c: [0x4a5a3a, 0x6a7a4a, 0x4a6a6a, 0x7a6a4a], c2: [0x3a3a2a, 0x8a9a6a], sleeve: [0, 0, 1], robe: 0.2, armor: 0, cape: 0.1 }, kiln: { c: [0xa84a28, 0xc87a3a, 0x7a3a28, 0x5a3a34], c2: [0x2f2422, 0x4a342a], sleeve: [0, 0, 0, 1], robe: 0.1, armor: 0.3, cape: 0 },
  iron: { c: [0x3c5270, 0x2f3e5a, 0x5a6470, 0x4a4a6a], c2: [0xb0a890, 0x2c2f38, 0xd0c8b0], sleeve: [1, 2], robe: 0.25, armor: 0.5, cape: 0.2 }, frost: { c: [0x4a7090, 0x5a6a78, 0x8a5a6a, 0x6a7a90], c2: [0xe8f0f4, 0x3a3a40, 0xe0d8d0], sleeve: [2], robe: 0.35, armor: 0.2, cape: 0.5 },
  storm: { c: [0x6a4a8a, 0xc8a040, 0x4a4a6a, 0x3a6a7a], c2: [0xd8c8a0, 0x2a2a38, 0x4a3a6a], sleeve: [0, 1, 2], robe: 0.4, armor: 0.1, cape: 0.1 }
};
/** A passer-by, dressed the way they dress there. */
export function villager(style: string, r: () => number): Look { const W = WEAR[style] ?? WEAR.farm, L = anybody(r, { kid: 0.12, elder: 0.2 }), of = <T,>(a: T[]) => a[Math.floor(r() * a.length)], kid = (L.scale ?? 1) < 0.8, robe = !kid && r() < W.robe; return { ...L, cloth: of(W.c), cloth2: of(W.c2), sleeve: of(W.sleeve), robe, armor: !kid && !robe && r() < W.armor ? 1 : 0, cape: !kid && r() < W.cape ? of(W.c) : undefined }; }
/** The same outfit on somebody else: a few versions of each kind of stranger, so that a patrol is not five copies of one person. */
export function stranger(L: Look, seed: number): Look {
  if ((L.kind ?? 'human') !== 'human' || L.rock !== undefined || L.hollow || L.float || L.mantle !== undefined) return L;
  const v = ((seed % 5) + 5) % 5; if (!v) return L; const r = rng(hashStr(JSON.stringify([L.cloth, L.cloth2, L.helm, v]))), of = <T,>(a: T[]) => a[Math.floor(r() * a.length)], fem = L.helm === 'great' ? L.fem : r() < 0.45, B = of(BODIES.filter(b => (fem ? b.id !== 'mighty' : b.id !== 'full'))), big = L.bulk ?? 1;
  return { ...L, fem, mus: B.mus, soft: B.soft, curve: B.curve, bust: B.bust, hips: B.hips, bulk: clamp(big * (0.5 + B.bulk * 0.5), 0.86, 1.4), scale: (L.scale ?? 1) * (fem ? 0.98 : 1) * (0.5 + B.tall * 0.5), skin: of(SKINS), hair: of(HAIRS.slice(0, 11)), hairStyle: of(STYLES.filter(s => (fem ? s.id !== 'bald' && s.id !== 'thin' : true) && s.id !== 'waist' && s.id !== 'bigafro')).id, tex: of(TEXTURES).id, beard: fem || r() < 0.45 ? undefined : of(BEARDS.slice(1)).id };
}
