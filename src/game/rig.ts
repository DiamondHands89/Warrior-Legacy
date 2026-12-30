import * as THREE from 'three';
import type { V3 } from '../world/geo';
import { arrowGeo, bindOf, buildBeast, buildHuman, buildWisp, faceFrame, faceOf, humanBuild, markPatch, weaponGeo, type Build } from './body';
import { Mark } from './mark';
import { sewColours } from './body';
import { sewn } from './cloth';
import { LINE, toonMat } from './toon';
import { clamp, damp, lerp, hashStr } from '../core/util';

/* ---------- Appearance ---------- */
export interface Look {
  kind?: 'human' | 'beast' | 'wisp' | 'drake';
  skin?: number; hair?: number; hairStyle?: string; cloth?: number; cloth2?: number; metal?: number; armor?: number; helm?: string;
  cape?: number; mantle?: number; glow?: number; horns?: number; hollow?: boolean; robe?: boolean; float?: boolean; rock?: number; scale?: number; bulk?: number; fem?: boolean;
  fur?: number; fur2?: number; tusk?: boolean; /** Sleeveless, for people who fight with their hands. */ bare?: boolean; spikes?: number; wings?: number; mane?: number; /** Which beard, by name; `true` is a full one. */ beard?: boolean | string; crown?: number; eye?: number; scar?: boolean;
  /* Physique and face; the names are in figure.ts. Whatever is missing is chosen from the other features. */
  /** How much muscle shows, the weight over it, and how far the waist goes in. */ mus?: number; soft?: number; curve?: number;
  face?: string; nose?: string; eyes?: string; lips?: string; brows?: string; marks?: string; /** Colour of war paint. */ paint?: number; /** Texture of the hair: straight, wavy, curly or coily. */ tex?: string;
  /** 0 bare arms, 1 rolled to the elbow, 2 long sleeves. */ sleeve?: number;
}
export type BoneDef = [string, number, V3];
const HUM: BoneDef[] = [
  ['h', -1, [0, 0.95, 0]], ['s', 0, [0, 0.12, 0]], ['c', 1, [0, 0.2, 0]], ['n', 2, [0, 0.33, 0]],
  ['aL', 2, [0.25, 0.21, 0]], ['fL', 4, [0, -0.29, 0]], ['wL', 5, [0, -0.27, 0]], ['aR', 2, [-0.25, 0.21, 0]], ['fR', 7, [0, -0.29, 0]], ['wR', 8, [0, -0.27, 0]],
  ['tL', 0, [0.115, -0.04, 0]], ['kL', 10, [0, -0.43, 0]], ['oL', 11, [0, -0.42, 0]], ['tR', 0, [-0.115, -0.04, 0]], ['kR', 13, [0, -0.43, 0]], ['oR', 14, [0, -0.42, 0]],
  ['p1', 2, [0, 0.24, -0.15]], ['p2', 16, [0, -0.42, 0]], ['p3', 17, [0, -0.4, 0]],
  // Loose things that lag behind the body: back hair, then the front and back of a coat
  ['j1', 3, [0, 0.15, -0.11]], ['j2', 19, [0, -0.24, -0.02]], ['kF', 0, [0, 0.05, 0.06]], ['kB', 0, [0, 0.05, -0.06]],
];
const BEAST: BoneDef[] = [
  ['h', -1, [0, 0.78, -0.35]], ['c', 0, [0, 0.03, 0.62]], ['nk', 1, [0, 0.12, 0.3]], ['n', 2, [0, 0.2, 0.26]], ['j', 3, [0, -0.06, 0.05]],
  ['tL', 1, [0.17, -0.05, 0.05]], ['kL', 5, [0, -0.36, 0]], ['tR', 1, [-0.17, -0.05, 0.05]], ['kR', 7, [0, -0.36, 0]],
  ['bL', 0, [0.16, -0.05, -0.1]], ['eL', 9, [0, -0.36, 0]], ['bR', 0, [-0.16, -0.05, -0.1]], ['eR', 11, [0, -0.36, 0]],
  ['t1', 0, [0, 0.05, -0.28]], ['t2', 13, [0, 0, -0.4]], ['gL', 1, [0.15, 0.2, -0.05]], ['gL2', 15, [0.9, 0, 0]], ['gR', 1, [-0.15, 0.2, -0.05]], ['gR2', 17, [-0.9, 0, 0]],
];
const WISP: BoneDef[] = [['h', -1, [0, 1.25, 0]], ['r1', 0, [0, 0, 0]], ['r2', 0, [0, 0, 0]]];

const BB = bindOf(BEAST), WB = bindOf(WISP);
const ix = (d: BoneDef[]) => Object.fromEntries(d.map((b, i) => [b[0], i])) as Record<string, number>;
const HI = ix(HUM), BI = ix(BEAST), WI = ix(WISP);

/* ---------- Weapons ---------- */
export type WeaponType = 'sword' | 'greatsword' | 'daggers' | 'spear' | 'staff' | 'bow' | 'gauntlets' | 'hammer' | 'scythe';
export interface WeaponLook { type: WeaponType; tier?: number; tint?: number; glow?: number; shield?: number; /** A gauntlet that stops at the wrist. */ short?: boolean }
export const WLEN: Record<WeaponType, number> = { sword: 0.98, greatsword: 1.52, daggers: 0.55, spear: 1.6, staff: 1.2, bow: 0.3, gauntlets: 0.15, hammer: 1.15, scythe: 1.25 };

/* ---------- Animation ---------- */
type Pose = Record<string, any>;
type Clip = [number, Pose][];
const GUARD: Record<string, Pose> = {
  none: { aR: [0.05, 0, -0.12], fR: [-0.2, 0, 0], aL: [0.05, 0, 0.12], fL: [-0.2, 0, 0] },
  sword: { h: [0, -0.25, 0], aR: [-0.35, -0.2, -0.15], fR: [-0.85, 0, 0], wR: [0.6, 0, 0], aL: [-0.55, -0.3, 0.2], fL: [-1.15, 0, 0], tR: [0.16, 0, -0.08], tL: [-0.2, 0, 0.08], kR: [0.22, 0, 0], kL: [0.2, 0, 0] },
  greatsword: { h: [0, -0.4, 0], c: [0.08, 0, 0], aR: [-0.5, 0.15, 0], fR: [-0.75, 0, 0], wR: [0.35, 0, 0], aL: [-0.8, -0.65, 0], fL: [-0.9, 0, 0], tR: [0.2, 0, -0.12], tL: [-0.28, 0, 0.1], kR: [0.3, 0, 0], kL: [0.3, 0, 0] },
  daggers: { c: [0.22, 0, 0], h: [0, -0.2, 0], hp: [0, -0.06, 0], aR: [-0.5, -0.25, -0.25], fR: [-1.3, 0, 0], wR: [0.7, 0, 0], aL: [-0.6, 0.25, 0.25], fL: [-1.3, 0, 0], wL: [0.7, 0, 0], tR: [0.05, 0, -0.14], tL: [-0.5, 0, 0.1], kR: [0.45, 0, 0], kL: [0.55, 0, 0] },
  spear: { h: [0, -0.5, 0], aR: [0.1, -0.15, -0.15], fR: [-0.9, 0, 0], wR: [0.75, 0, 0], aL: [-0.95, -0.35, 0], fL: [-0.4, 0, 0], tR: [0.2, 0, -0.1], tL: [-0.3, 0, 0.1], kR: [0.3, 0, 0], kL: [0.25, 0, 0] },
  staff: { aR: [-0.35, -0.2, -0.2], fR: [-1.05, 0, 0], wR: [0, 0, 0], aL: [-0.15, 0, 0.2], fL: [-0.75, 0, 0] },
  bow: { h: [0, -0.3, 0], aL: [-0.4, 0, 0.2], fL: [-0.4, 0, 0], wL: [-0.2, 0, 0], aR: [0, -0.1, -0.15], fR: [-0.6, 0, 0] },
  gauntlets: { h: [0, -0.45, 0], c: [0.12, 0, 0], hp: [0, -0.05, 0], aR: [-0.35, 0.1, -0.12], fR: [-1.95, 0, 0], aL: [-0.8, -0.1, 0.1], fL: [-1.5, 0, 0], tR: [0.2, 0, -0.12], tL: [-0.4, 0, 0.1], kR: [0.4, 0, 0], kL: [0.45, 0, 0] },
};
GUARD.hammer = GUARD.greatsword; GUARD.scythe = { ...GUARD.greatsword, wR: [0.1, 0, 0] };
export const CLIPS: Record<string, Clip> = {
  slashR: [[0.3, { h: [0, -0.5, 0], s: [0, -0.2, 0], c: [-0.06, -0.75, 0], aR: [-1.45, -1.2, 0], fR: [-0.75, 0, 0], wR: [0.7, 0, 0], aL: [-0.75, 0.35, 0.3], fL: [-0.9, 0, 0], tL: [-0.45, 0, 0.12], kL: [0.75, 0, 0], tR: [0.2, 0, -0.18], kR: [0.8, 0, 0] }], [0.52, { h: [0.06, 0.45, 0], s: [0.05, 0.22, 0], c: [0.16, 0.72, 0], aR: [-1.3, 0.85, 0], fR: [-0.1, 0, 0], wR: [1.4, 0, 0], aL: [0.65, 0, 0.7], fL: [-0.6, 0, 0], tL: [-1.0, 0, 0.05], kL: [1.0, 0, 0], tR: [0.62, 0, -0.1], kR: [0.25, 0, 0], hp: [0, 0, 0.13] }], [0.72, { h: [0.04, 0.4, 0], s: [0.04, 0.2, 0], c: [0.14, 0.78, 0], aR: [-1.05, 0.95, 0], fR: [-0.3, 0, 0], wR: [1.3, 0, 0], hp: [0, 0, 0.1] }]],
  slashL: [[0.28, { h: [0, 0.5, 0], s: [0, 0.2, 0], c: [-0.04, 0.8, 0], aR: [-1.35, 0.95, 0], fR: [-1.25, 0, 0], wR: [0.8, 0, 0], aL: [0.35, 0, 0.45], fL: [-0.7, 0, 0], tR: [-0.45, 0, -0.22], kR: [0.75, 0, 0], tL: [0.2, 0, 0.18], kL: [0.8, 0, 0] }], [0.5, { h: [0.06, -0.42, 0], s: [0.05, -0.2, 0], c: [0.12, -0.72, 0], aR: [-1.4, -1.25, 0], fR: [-0.06, 0, 0], wR: [1.4, 0, 0], aL: [-0.55, 0.3, 0.35], fL: [-1, 0, 0], tR: [-1.0, 0, -0.3], kR: [1.0, 0, 0], tL: [0.6, 0, 0.22], kL: [0.25, 0, 0], hp: [0, 0, 0.13] }], [0.72, { h: [0.04, -0.36, 0], s: [0.04, -0.18, 0], c: [0.1, -0.78, 0], aR: [-1.25, -1.32, 0], fR: [-0.3, 0, 0], wR: [1.2, 0, 0], hp: [0, 0, 0.1] }]],
  over: [[0.34, { h: [-0.12, -0.2, 0], s: [-0.18, 0, 0], c: [-0.32, -0.15, 0], aR: [-2.8, 0.15, 0], fR: [-0.8, 0, 0], wR: [0.2, 0, 0], aL: [-2.6, -0.25, 0], fL: [-0.9, 0, 0], tL: [-0.75, 0, 0.05], kL: [1.05, 0, 0], tR: [0.3, 0, -0.12], kR: [0.35, 0, 0] }], [0.54, { h: [0.18, 0.12, 0], s: [0.25, 0, 0], c: [0.5, 0.1, 0], aR: [-1.0, 0.15, 0], fR: [-0.12, 0, 0], wR: [0.72, 0, 0], aL: [-0.85, -0.45, 0], fL: [-0.35, 0, 0], tL: [-1.25, 0, 0.05], kL: [1.3, 0, 0], tR: [0.5, 0, -0.08], kR: [0.45, 0, 0], hp: [0, 0, 0.18] }], [0.76, { h: [0.16, 0.1, 0], s: [0.22, 0, 0], c: [0.45, 0.1, 0], aR: [-0.95, 0.15, 0], fR: [-0.2, 0, 0], wR: [0.75, 0, 0], aL: [-0.75, -0.45, 0], fL: [-0.4, 0, 0], hp: [0, 0, 0.16] }]],
  thrust: [[0.32, { h: [-0.05, -0.6, 0], s: [0, -0.15, 0], c: [0, -0.5, 0], aR: [0.65, -0.3, 0], fR: [-1.85, 0, 0], wR: [1.2, 0, 0], aL: [-1.15, 0.45, 0], fL: [-0.3, 0, 0], tR: [0.05, 0, -0.15], kR: [1.0, 0, 0], tL: [-0.7, 0, 0.1], kL: [0.55, 0, 0] }], [0.48, { h: [0.12, 0.3, 0], s: [0.08, 0.12, 0], c: [0.15, 0.4, 0], aR: [-1.6, -0.6, 0], fR: [-0.03, 0, 0], wR: [1.5, 0, 0], aL: [0.75, 0, 0.45], fL: [-0.3, 0, 0], tL: [-1.3, 0, 0.03], kL: [1.25, 0, 0], tR: [0.7, 0, -0.05], kR: [0.12, 0, 0], hp: [0, 0, 0.24] }], [0.7, { h: [0.1, 0.3, 0], s: [0.08, 0.1, 0], c: [0.15, 0.38, 0], aR: [-1.5, -0.6, 0], fR: [-0.1, 0, 0], wR: [1.5, 0, 0], hp: [0, 0, 0.2] }]],
  spin: [[0.2, { h: [0.05, -0.6, 0], c: [0.05, -0.7, 0], aR: [-1.4, -1.35, 0], fR: [-0.3, 0, 0], wR: [1.2, 0, 0], sp: 0, tL: [-0.5, 0, 0.15], kL: [0.95, 0, 0], tR: [0.1, 0, -0.2], kR: [0.95, 0, 0] }], [0.8, { h: [0.08, 0, 0], c: [0.12, 0, 0], aR: [-1.45, -1.4, 0], fR: [-0.05, 0, 0], wR: [1.4, 0, 0], aL: [-1.3, 1.3, 0], sp: 6.283, tL: [-0.7, 0, 0.25], tR: [0.45, 0, -0.25], kL: [0.95, 0, 0], kR: [0.6, 0, 0] }], [0.9, { c: [0.15, 0.4, 0], aR: [-1.2, 0.3, 0], fR: [-0.3, 0, 0], wR: [1.2, 0, 0], sp: 6.283 }]],
  upper: [[0.3, { h: [0.12, -0.35, 0], s: [0.15, 0, 0], c: [0.35, -0.5, 0], aR: [0.45, -0.4, 0], fR: [-0.4, 0, 0], wR: [1.1, 0, 0], aL: [-0.7, 0, 0.3], fL: [-1.2, 0, 0], tL: [-1.05, 0, 0.12], kL: [1.45, 0, 0], tR: [-0.15, 0, -0.15], kR: [1.35, 0, 0] }], [0.5, { h: [-0.1, 0.25, 0], s: [-0.12, 0, 0], c: [-0.28, 0.4, 0], hp: [0, 0.16, 0.05], aR: [-2.75, 0.2, 0], fR: [-0.15, 0, 0], wR: [1.1, 0, 0], aL: [0.55, 0, 0.6], tL: [-0.55, 0, 0], kL: [1.1, 0, 0], tR: [0.25, 0, 0], kR: [0.05, 0, 0], oR: [0.6, 0, 0] }], [0.75, { c: [-0.2, 0.4, 0], aR: [-2.6, 0.2, 0], fR: [-0.3, 0, 0], wR: [1, 0, 0], tL: [-0.2, 0, 0], kL: [0.4, 0, 0], hp: [0, 0, 0] }]],
  punchR: [[0.28, { h: [0, -0.5, 0], s: [0, -0.15, 0], c: [0.05, -0.5, 0], aR: [0.6, -0.2, 0], fR: [-2.05, 0, 0], aL: [-0.95, 0, 0.1], fL: [-1.5, 0, 0], tL: [-0.55, 0, 0.12], kL: [0.8, 0, 0], tR: [0.15, 0, -0.15], kR: [0.8, 0, 0] }], [0.46, { h: [0.08, 0.5, 0], s: [0.06, 0.18, 0], c: [0.14, 0.6, 0], aR: [-1.55, -0.8, 0], fR: [-0.02, 0, 0], aL: [0.3, 0, 0.3], fL: [-2, 0, 0], tL: [-1.05, 0, 0.05], kL: [1.05, 0, 0], tR: [0.62, 0, -0.08], kR: [0.2, 0, 0], hp: [0, 0, 0.2] }], [0.7, { h: [0, 0.4, 0], c: [0.1, 0.5, 0], aR: [-1.3, -0.6, 0], fR: [-0.6, 0, 0] }]],
  punchL: [[0.26, { h: [0, 0.45, 0], s: [0, 0.15, 0], c: [0.05, 0.45, 0], aL: [0.6, 0.2, 0], fL: [-2.05, 0, 0], aR: [-0.95, 0, -0.1], fR: [-1.5, 0, 0], tR: [-0.55, 0, -0.12], kR: [0.8, 0, 0], tL: [0.15, 0, 0.15], kL: [0.8, 0, 0] }], [0.44, { h: [0.08, -0.5, 0], s: [0.06, -0.18, 0], c: [0.14, -0.6, 0], aL: [-1.55, 0.8, 0], fL: [-0.02, 0, 0], aR: [0.3, 0, -0.3], fR: [-2, 0, 0], tR: [-1.05, 0, -0.05], kR: [1.05, 0, 0], tL: [0.62, 0, 0.08], kL: [0.2, 0, 0], hp: [0, 0, 0.2] }], [0.7, { c: [0.1, -0.5, 0], aL: [-1.3, 0.6, 0], fL: [-0.6, 0, 0] }]],
  kick: [[0.28, { h: [0, -0.7, 0], c: [-0.1, 0, 0], tR: [-0.9, 0, 0], kR: [1.7, 0, 0], aR: [-0.3, 0, -0.5], fR: [-1.4, 0, 0], aL: [-0.8, 0, 0.4], fL: [-1.4, 0, 0] }], [0.46, { h: [-0.35, 0.5, 0], c: [-0.2, 0, 0], tR: [-1.65, 0, 0], kR: [0.05, 0, 0], tL: [0.25, 0, 0], kL: [0.15, 0, 0], aR: [0.5, 0, -0.6], aL: [-0.5, 0, 0.6] }], [0.7, { h: [-0.2, 0.2, 0], tR: [-1.1, 0, 0], kR: [1, 0, 0] }]],
  shoot: [[0.18, { h: [0, -1.0, 0], c: [0, -0.32, 0], n: [0, 1.15, 0], aL: [-1.5, 1.3, 0], fL: [0, 0, 0], wL: [1.57, 0, 0], aR: [-1.4, 0.6, 0], fR: [-0.8, 0, 0], tL: [-0.18, 0, 0.3], kL: [0.3, 0, 0], tR: [0.05, 0, -0.34], kR: [0.35, 0, 0] }], [0.46, { h: [0, -1.0, 0], c: [0, -0.32, 0], n: [0, 1.15, 0], s: [-0.05, -0.05, 0], aL: [-1.54, 1.3, 0], fL: [0, 0, 0], wL: [1.57, 0, 0], aR: [-1.5, -0.6, 0], fR: [-2.3, 0, 0], tL: [-0.18, 0, 0.3], kL: [0.3, 0, 0], tR: [0.05, 0, -0.34], kR: [0.35, 0, 0] }], [0.56, { h: [0, -1.0, 0], c: [0, -0.32, 0], n: [0, 1.15, 0], s: [-0.08, -0.08, 0], aL: [-1.5, 1.35, 0], fL: [-0.05, 0, 0], wL: [1.57, 0, 0], aR: [-1.35, -1.3, 0], fR: [-1.0, 0, 0] }], [0.8, { h: [0, -0.9, 0], n: [0, 1, 0], aL: [-1.3, 1.2, 0], wL: [1.2, 0, 0], aR: [-0.8, -0.8, 0], fR: [-1.2, 0, 0] }]],
  castF: [[0.35, { h: [0, 0.45, 0], s: [0, 0.15, 0], c: [-0.12, 0.45, 0], aR: [-1.2, -0.5, 0], fR: [-1.6, 0, 0], wR: [-0.2, 0, 0], aL: [0.6, 0.2, 0.15], fL: [-2, 0, 0], tR: [-0.4, 0, -0.1], kR: [0.75, 0, 0], tL: [0.15, 0, 0.15], kL: [0.75, 0, 0] }], [0.52, { h: [0.08, -0.4, 0], s: [0.05, -0.15, 0], c: [0.15, -0.4, 0], aL: [-1.6, 0.6, 0], fL: [0, 0, 0], wL: [-1.2, 0, 0], aR: [0.2, -0.4, -0.35], fR: [-0.8, 0, 0], tL: [-0.95, 0, 0.05], kL: [0.95, 0, 0], tR: [0.55, 0, -0.08], kR: [0.2, 0, 0], hp: [0, 0, 0.12] }], [0.78, { h: [0.05, -0.32, 0], c: [0.1, -0.38, 0], aL: [-1.5, 0.6, 0], fL: [-0.1, 0, 0], wL: [-1.2, 0, 0], hp: [0, 0, 0.08] }]],
  castUp: [[0.35, { c: [0.25, 0, 0], aR: [-0.6, 0.4, 0], fR: [-1.7, 0, 0], aL: [-0.6, -0.4, 0], fL: [-1.7, 0, 0], hp: [0, -0.12, 0], kL: [0.4, 0, 0], kR: [0.4, 0, 0], tL: [-0.25, 0, 0], tR: [-0.2, 0, 0] }], [0.55, { c: [-0.3, 0, 0], n: [-0.4, 0, 0], aR: [-2.7, -0.4, -0.3], fR: [-0.2, 0, 0], aL: [-2.7, 0.4, 0.3], fL: [-0.2, 0, 0], hp: [0, 0.06, 0] }], [0.82, { c: [-0.25, 0, 0], n: [-0.3, 0, 0], aR: [-2.6, -0.4, -0.3], fR: [-0.25, 0, 0], aL: [-2.6, 0.4, 0.3], fL: [-0.25, 0, 0] }]],
  castG: [[0.38, { c: [-0.35, 0, 0], aR: [-2.8, 0, 0], fR: [-0.4, 0, 0], aL: [-2.8, 0, 0], fL: [-0.4, 0, 0], hp: [0, 0.1, 0] }], [0.55, { c: [0.75, 0, 0], s: [0.3, 0, 0], aR: [-0.9, -0.2, 0], fR: [-0.1, 0, 0], wR: [0.6, 0, 0], aL: [-0.9, 0.2, 0], fL: [-0.1, 0, 0], hp: [0, -0.4, 0], tL: [-1.5, 0, 0], kL: [1.7, 0, 0], tR: [-0.3, 0, 0], kR: [1.5, 0, 0] }], [0.8, { c: [0.7, 0, 0], s: [0.3, 0, 0], aR: [-0.9, -0.2, 0], fR: [-0.1, 0, 0], aL: [-0.9, 0.2, 0], hp: [0, -0.4, 0], tL: [-1.5, 0, 0], kL: [1.7, 0, 0], tR: [-0.3, 0, 0], kR: [1.5, 0, 0] }]],
  chan: [[0.12, { c: [0.1, 0, 0], aR: [-1.45, 0.25, 0], fR: [-0.25, 0, 0], wR: [-0.4, 0, 0], aL: [-1.45, -0.25, 0], fL: [-0.25, 0, 0], wL: [-1, 0, 0], tL: [-0.5, 0, 0], kL: [0.5, 0, 0], tR: [0.4, 0, 0], hp: [0, -0.08, 0] }], [0.92, { c: [0.15, 0, 0], aR: [-1.5, 0.25, 0], fR: [-0.2, 0, 0], wR: [-0.4, 0, 0], aL: [-1.5, -0.25, 0], fL: [-0.2, 0, 0], wL: [-1, 0, 0], tL: [-0.55, 0, 0], kL: [0.5, 0, 0], tR: [0.45, 0, 0], hp: [0, -0.1, 0] }]],
  power: [[0.3, { c: [0.35, 0, 0], n: [0.3, 0, 0], aR: [-0.3, 0, -0.35], fR: [-1.9, 0, 0], aL: [-0.3, 0, 0.35], fL: [-1.9, 0, 0], hp: [0, -0.18, 0], tL: [-0.4, 0, 0.2], kL: [0.7, 0, 0], tR: [-0.3, 0, -0.2], kR: [0.7, 0, 0] }], [0.5, { c: [-0.3, 0, 0], n: [-0.45, 0, 0], aR: [0.35, 0, -0.7], fR: [-0.7, 0, 0], aL: [0.35, 0, 0.7], fL: [-0.7, 0, 0], tL: [-0.1, 0, 0.3], tR: [0.1, 0, -0.3] }], [0.85, { c: [-0.28, 0, 0], n: [-0.4, 0, 0], aR: [0.35, 0, -0.7], fR: [-0.7, 0, 0], aL: [0.35, 0, 0.7], fL: [-0.7, 0, 0], tL: [-0.1, 0, 0.3], tR: [0.1, 0, -0.3] }]],
  roll: [[0.0, { fl: 0, hp: [0, 0, 0] }], [0.25, { fl: 1.6, hp: [0, -0.42, 0], c: [0.9, 0, 0], s: [0.5, 0, 0], n: [0.5, 0, 0], aR: [-1.5, 0.4, 0], fR: [-1.7, 0, 0], aL: [-1.5, -0.4, 0], fL: [-1.7, 0, 0], tL: [-1.9, 0, 0], kL: [2.1, 0, 0], tR: [-1.9, 0, 0], kR: [2.1, 0, 0] }], [0.62, { fl: 5, hp: [0, -0.42, 0], c: [0.9, 0, 0], s: [0.5, 0, 0], n: [0.5, 0, 0], aR: [-1.5, 0.4, 0], fR: [-1.7, 0, 0], aL: [-1.5, -0.4, 0], fL: [-1.7, 0, 0], tL: [-1.9, 0, 0], kL: [2.1, 0, 0], tR: [-1.9, 0, 0], kR: [2.1, 0, 0] }], [0.85, { fl: 6.283, hp: [0, -0.15, 0], c: [0.3, 0, 0], tL: [-0.7, 0, 0], kL: [0.9, 0, 0], tR: [0.1, 0, 0], kR: [0.6, 0, 0] }], [1, { fl: 6.283 }]],
  dash: [[0.1, { c: [0.6, 0, 0], s: [0.2, 0, 0], n: [-0.5, 0, 0], aR: [0.9, 0, -0.3], fR: [-0.3, 0, 0], aL: [0.9, 0, 0.3], fL: [-0.3, 0, 0], tL: [-1.1, 0, 0], kL: [1.2, 0, 0], tR: [0.7, 0, 0], kR: [0.4, 0, 0], hp: [0, -0.15, 0] }], [0.9, { c: [0.6, 0, 0], s: [0.2, 0, 0], n: [-0.5, 0, 0], aR: [0.9, 0, -0.3], aL: [0.9, 0, 0.3], tL: [-1.1, 0, 0], kL: [1.2, 0, 0], tR: [0.7, 0, 0], kR: [0.4, 0, 0], hp: [0, -0.15, 0] }]],
  hit: [[0.25, { c: [-0.35, 0.3, 0], n: [-0.3, 0, 0], h: [-0.1, 0, 0], aR: [0.3, 0, -0.5], fR: [-0.8, 0, 0], aL: [0.2, 0, 0.5], fL: [-0.8, 0, 0], tR: [0.35, 0, 0], kR: [0.4, 0, 0] }], [0.7, { c: [-0.1, 0.1, 0] }]],
  stagger: [[0.12, { c: [0.5, 0, 0], n: [0.4, 0, 0], aR: [-0.2, 0, -0.2], fR: [-0.4, 0, 0], aL: [-0.2, 0, 0.2], fL: [-0.4, 0, 0], hp: [0, -0.42, 0], tL: [-1.3, 0, 0.1], kL: [1.5, 0, 0], tR: [0.1, 0, 0], kR: [1.5, 0, 0] }], [0.8, { c: [0.55, 0.1, 0], n: [0.45, 0, 0], aR: [-0.3, 0, -0.2], aL: [-0.3, 0, 0.2], hp: [0, -0.44, 0], tL: [-1.3, 0, 0.1], kL: [1.5, 0, 0], tR: [0.1, 0, 0], kR: [1.5, 0, 0] }]],
  death: [[0.25, { c: [-0.4, 0.2, 0], n: [-0.5, 0, 0], aR: [-0.6, 0, -0.8], aL: [-0.6, 0, 0.8], hp: [0, -0.3, 0], tL: [-0.8, 0, 0], kL: [1.3, 0, 0], tR: [-0.6, 0, 0], kR: [1.3, 0, 0] }], [0.7, { h: [-1.5, 0.1, 0], c: [0, 0.2, 0], n: [-0.2, 0.4, 0], aR: [-0.2, 0, -1.1], aL: [-0.4, 0, 0.9], hp: [0, -0.82, 0], tL: [-0.3, 0, 0.2], kL: [0.5, 0, 0], tR: [-0.1, 0, -0.1], kR: [0.2, 0, 0] }], [1, { h: [-1.5, 0.1, 0], c: [0, 0.2, 0], n: [-0.2, 0.4, 0], aR: [-0.2, 0, -1.1], aL: [-0.4, 0, 0.9], hp: [0, -0.84, 0], tL: [-0.3, 0, 0.2], kL: [0.5, 0, 0], tR: [-0.1, 0, -0.1], kR: [0.2, 0, 0] }]],
  parry: [[0.25, { h: [0, -0.3, 0], c: [0, -0.4, 0], aR: [-1.4, 0.7, 0], fR: [-1.3, 0, 0], wR: [0.2, 0, 0.9], aL: [-1.3, -0.5, 0], fL: [-1.4, 0, 0] }], [0.55, { h: [0, 0.3, 0], c: [-0.1, 0.4, 0], aR: [-1.6, -0.9, 0], fR: [-0.4, 0, 0], aL: [-1.6, 0.8, 0], fL: [-0.5, 0, 0] }]],
  drink: [[0.3, { aL: [-1.7, -0.3, 0], fL: [-2, 0, 0], n: [-0.35, 0, 0], c: [-0.1, 0, 0] }], [0.75, { aL: [-1.8, -0.3, 0], fL: [-2.1, 0, 0], n: [-0.45, 0, 0], c: [-0.15, 0, 0] }]],
  gather: [[0.25, { c: [0.7, 0, 0], s: [0.3, 0, 0], hp: [0, -0.42, 0], tL: [-1.4, 0, 0], kL: [1.6, 0, 0], tR: [0, 0, 0], kR: [1.5, 0, 0], aR: [-1.1, 0.2, 0], fR: [-0.3, 0, 0] }], [0.85, { c: [0.75, 0.1, 0], s: [0.3, 0, 0], hp: [0, -0.42, 0], tL: [-1.4, 0, 0], kL: [1.6, 0, 0], kR: [1.5, 0, 0], aR: [-1.2, -0.1, 0], fR: [-0.4, 0, 0] }]],
};
/** Weapons that are carried over the shoulder between fights. */
const HEAVY = new Set<string>(['greatsword', 'hammer', 'scythe']);
export const HOLD: Record<string, Pose> = {
  block: { h: [0, -0.35, 0], c: [0.12, 0, 0], hp: [0, -0.1, 0], aR: [-1.25, 0.75, 0], fR: [-1.45, 0, 0], wR: [0.3, 0, 1.1], aL: [-1.35, -0.45, 0], fL: [-1.35, 0, 0], tL: [-0.55, 0, 0.1], kL: [0.65, 0, 0], tR: [0.25, 0, -0.1], kR: [0.45, 0, 0] },
  down: { c: [0.6, 0, 0], n: [0.6, 0, 0], hp: [0, -0.46, 0], aR: [-0.4, 0, -0.2], fR: [-0.4, 0, 0], aL: [-1, -0.4, 0], fL: [-1.3, 0, 0], tL: [-1.35, 0, 0.1], kL: [1.5, 0, 0], tR: [0.05, 0, 0], kR: [1.6, 0, 0] },
  sit: { hp: [0, -0.55, 0], c: [0.15, 0, 0], tL: [-1.5, 0.3, 0], kL: [1.5, 0, 0], tR: [-1.5, -0.3, 0], kR: [1.4, 0, 0], aR: [-0.6, 0.2, 0], fR: [-0.8, 0, 0], aL: [-0.6, -0.2, 0], fL: [-0.8, 0, 0] },
  talk: { aR: [-0.5, 0, -0.2], fR: [-1.2, 0, 0], aL: [0.05, 0, 0.12], fL: [-0.3, 0, 0] },
  cross: { c: [-0.05, 0, 0], aR: [-0.42, 0.95, 0], fR: [-1.55, 0, 0], aL: [-0.58, -0.95, 0], fL: [-1.5, 0, 0] },
  /** Sat down against a wall, a long time ago, with one hand flat on the stone beside them. */
  slump: { h: [-0.12, 0, 0], hp: [0, -0.72, 0], c: [0.24, 0.05, 0.05], s: [0.12, 0, 0.03], n: [0.5, 0.28, 0.1], tL: [-2.18, -0.1, 0.12], kL: [2.02, 0, 0], tR: [-2.25, 0.1, -0.2], kR: [2.17, 0, 0], oL: [0.24, 0, 0], oR: [0.18, 0, 0], aL: [-0.42, 0, 0.98], fL: [-0.3, 0, 0], wL: [-0.35, 0, 0.55], aR: [-0.55, 0.15, -0.16], fR: [-0.55, 0, 0] },
  work: { c: [0.35, 0, 0], aR: [-1, 0, 0], fR: [-0.8, 0, 0], aL: [-0.9, 0, 0], fL: [-0.9, 0, 0] },
};
const BCLIPS: Record<string, Clip> = {
  bite: [[0.35, { c: [-0.15, 0, 0], nk: [-0.5, 0, 0], n: [0.2, 0, 0], j: [0.5, 0, 0], hp: [0, -0.1, -0.15], tL: [-0.3, 0, 0], tR: [-0.3, 0, 0], bL: [-0.5, 0, 0], bR: [-0.5, 0, 0], eL: [0.6, 0, 0], eR: [0.6, 0, 0] }], [0.5, { c: [0.1, 0, 0], nk: [0.5, 0, 0], n: [-0.3, 0, 0], j: [0.05, 0, 0], hp: [0, 0.05, 0.35], tL: [-0.8, 0, 0], tR: [-0.7, 0, 0], bL: [0.7, 0, 0], bR: [0.7, 0, 0] }], [0.75, { nk: [0.3, 0.2, 0], hp: [0, 0, 0.2] }]],
  pounce: [[0.4, { hp: [0, -0.24, -0.2], c: [0.1, 0, 0], nk: [-0.3, 0, 0], j: [0.3, 0, 0], tL: [-0.7, 0, 0], kL: [0.9, 0, 0], tR: [-0.7, 0, 0], kR: [0.9, 0, 0], bL: [-0.9, 0, 0], bR: [-0.9, 0, 0], eL: [1.2, 0, 0], eR: [1.2, 0, 0] }], [0.58, { h: [-0.35, 0, 0], hp: [0, 0.4, 0.3], j: [0.7, 0, 0], tL: [-1.4, 0, 0], tR: [-1.4, 0, 0], bL: [1, 0, 0], bR: [1, 0, 0] }], [0.78, { h: [0.15, 0, 0], hp: [0, -0.1, 0.1], nk: [0.4, 0, 0], tL: [-0.4, 0, 0], tR: [-0.4, 0, 0] }]],
  swipe: [[0.38, { h: [-0.5, 0, 0], c: [-0.2, -0.3, 0], hp: [0, 0.12, 0], tR: [-1.5, 0, -0.6], tL: [-0.3, 0, 0], j: [0.4, 0, 0] }], [0.54, { h: [0.05, 0, 0], c: [0.1, 0.4, 0], tR: [-0.6, 0, 0.7], hp: [0, -0.05, 0.2], j: [0.5, 0, 0] }], [0.75, { c: [0.1, 0.2, 0] }]],
  slam: [[0.45, { h: [-0.85, 0, 0], hp: [0, 0.25, 0], tL: [-1, 0, 0], tR: [-1, 0, 0], j: [0.6, 0, 0], gL: [0, 0, 0.7], gR: [0, 0, -0.7] }], [0.58, { h: [0.15, 0, 0], hp: [0, -0.18, 0.1], tL: [-0.4, 0, 0], tR: [-0.4, 0, 0], kL: [0.5, 0, 0], kR: [0.5, 0, 0], gL: [0, 0, -0.4], gR: [0, 0, 0.4] }], [0.8, { hp: [0, -0.1, 0] }]],
  roar: [[0.3, { nk: [0.3, 0, 0], hp: [0, -0.1, 0] }], [0.5, { h: [-0.15, 0, 0], nk: [-0.7, 0, 0], n: [-0.3, 0, 0], j: [0.85, 0, 0], gL: [0, 0.2, 0.8], gR: [0, -0.2, -0.8] }], [0.85, { h: [-0.15, 0, 0], nk: [-0.65, 0.1, 0], n: [-0.3, 0, 0], j: [0.8, 0, 0], gL: [0, 0.2, 0.6], gR: [0, -0.2, -0.6] }]],
  breath: [[0.3, { nk: [-0.6, 0, 0], c: [-0.2, 0, 0], j: [0.2, 0, 0] }], [0.45, { nk: [0.25, 0, 0], c: [0.1, 0, 0], j: [0.9, 0, 0], hp: [0, -0.1, 0.1] }], [0.9, { nk: [0.25, 0.1, 0], c: [0.1, 0, 0], j: [0.9, 0, 0], hp: [0, -0.1, 0.1] }]],
  hit: [[0.3, { c: [-0.15, 0.3, 0], nk: [-0.4, 0.4, 0], hp: [0, -0.05, -0.1] }]],
  stagger: [[0.15, { h: [0, 0, 0.15], hp: [0, -0.32, 0], nk: [0.6, 0, 0], n: [0.3, 0, 0], tL: [-0.9, 0, 0], kL: [1.5, 0, 0], tR: [-0.9, 0, 0], kR: [1.5, 0, 0], bL: [-0.9, 0, 0], eL: [1.3, 0, 0], bR: [-0.9, 0, 0], eR: [1.3, 0, 0] }], [0.85, { h: [0, 0, 0.15], hp: [0, -0.32, 0], nk: [0.65, 0, 0], tL: [-0.9, 0, 0], kL: [1.5, 0, 0], tR: [-0.9, 0, 0], kR: [1.5, 0, 0], bL: [-0.9, 0, 0], eL: [1.3, 0, 0], bR: [-0.9, 0, 0], eR: [1.3, 0, 0] }]],
  death: [[0.6, { h: [0, 0, 1.5], hp: [0, -0.56, 0], nk: [0.3, 0.3, 0], tL: [-0.3, 0, 0], tR: [-0.6, 0, 0], bL: [0.3, 0, 0], bR: [0.5, 0, 0] }], [1, { h: [0, 0, 1.5], hp: [0, -0.58, 0], nk: [0.3, 0.3, 0], tL: [-0.3, 0, 0], tR: [-0.6, 0, 0], bL: [0.3, 0, 0], bR: [0.5, 0, 0] }]],
};
/** Map human clip names onto beasts so skills can be shared between body types. */
const BMAP: Record<string, string> = { slashR: 'swipe', slashL: 'swipe', over: 'slam', thrust: 'bite', spin: 'swipe', upper: 'pounce', castF: 'breath', castUp: 'roar', castG: 'slam', chan: 'breath', power: 'roar', dash: 'pounce', punchR: 'swipe', punchL: 'bite', kick: 'pounce', shoot: 'breath', parry: 'hit' };

/** Bodies are cached by appearance; a respawning foe costs nothing to rebuild. */
const GC = new Map<string, THREE.BufferGeometry>();
/** Where the second hand goes on a two-handed weapon, and the clips that let go of it. */
const GRIP2: Partial<Record<WeaponType, number>> = { greatsword: -0.17, hammer: -0.2, spear: 0.42, scythe: 0.4 };
const LETGO = new Set(['shoot', 'castF', 'castUp', 'castG', 'chan', 'power', 'roll', 'dash', 'hit', 'stagger', 'death', 'drink', 'gather', 'kick', 'punchR', 'punchL', 'parry']);
const HURT = new Set(['hit', 'stagger', 'death']), CALM = new Set(['drink', 'gather', 'roll', 'dash']);

/* Leg cycles, eighths of a stride from foot-strike: thigh, knee, ankle */
const RUN = [[-0.66, 0.34, -0.15], [-0.44, 0.66, 0], [0.06, 0.46, 0.05], [0.6, 0.2, 0.5], [0.82, 0.55, 0.85], [0.36, 1.7, 0.7], [-0.52, 2.0, 0.3], [-1.18, 1.2, 0]];
const WALK = [[-0.42, 0.06, -0.26], [-0.3, 0.26, 0.02], [0, 0.13, 0], [0.26, 0.08, 0.06], [0.44, 0.32, 0.48], [0.22, 0.95, 0.5], [-0.24, 0.98, 0.1], [-0.46, 0.46, -0.1]];
const cyc = (K: number[][], p: number, j: number) => { const x = (((p % 1) + 1) % 1) * 8, i = Math.floor(x), f = x - i, a = K[(i + 7) % 8][j], b = K[i][j], c = K[(i + 1) % 8][j], d = K[(i + 2) % 8][j]; return b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a))); };
interface Spring { a: number; v: number }
const spring = (s: Spring, want: number, k: number, c: number, dt: number) => { const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { s.v += ((want - s.a) * k - s.v * c) * h; s.a += s.v * h; } return s.a; };

export class Rig {
  /** Camera position, so far-off figures can drop their ink lines. */
  static eye = new THREE.Vector3(0, 1e6, 0); static ink = 36; static detail = 1; /** Size of the tailoring sheets. */ static sew = 1024; private leg: [number, number] = [0.43, 0.42]; /** What the free hand is up to while nothing is happening. */ private ges = ''; private gesT = 3 + Math.random() * 6; private hip = 0; private squash: Spring = { a: 0, v: 0 }; private air = false; private struck = false; /** Beyond this many metres a figure wears a lighter body and casts no shadow. */ static near = 16; /** Within this many metres, and always for the hero, a figure wears its finest body. */ static close = 5; hero = false; private lod = 2;
  group = new THREE.Group(); mesh: THREE.SkinnedMesh; bones: THREE.Bone[] = []; mat: THREE.ShaderMaterial; u: any; private line: THREE.SkinnedMesh; private inks: THREE.Object3D[] = []; /** The Mantle, engraved in the right forearm. */ mark?: Mark; private face?: THREE.Mesh; private fr = new THREE.Vector4();
  I: Record<string, number>; private cur: Float32Array; private tgt: Float32Array; private rest: V3[]; human: boolean;
  private unit = 1; weapon?: THREE.Mesh; off?: THREE.Mesh; wt: WeaponType | 'none' = 'none'; scale: number; height: number;
  phase = Math.random() * 6; clip = ''; ct = 0; hold = ''; /** 0 to 1 through a wind-up; the held pose keeps coiling until the blow. */ wind = 0; private pitch = new THREE.Group(); private S: Record<string, Spring> = {}; seed = Math.random() * 10; private blinkT = 1 + Math.random() * 3; private yaw = 0; private turn = 0; private psp = 0; private acc = 0; private ik = 0; private draw = 0; private body: (level: number) => boolean; /** Bodies built since the last picture. Only one is finished off per picture, so that a crowd walking up does not make the game stutter. */ static built = 0; private string?: THREE.Line; private nock?: THREE.Mesh; private pl = 0; private rate = 12; private blinkSeed = Math.random() * 6;
  constructor(public look: Look) {
    const k = look.kind ?? 'human', B: Build | null = k === 'human' ? humanBuild(look, HUM) : null, defs = B ? B.defs : k === 'wisp' ? WISP : BEAST; this.I = k === 'human' ? HI : k === 'wisp' ? WI : BI; this.human = k === 'human';
    const make = (d: number, now = true) => { const key = JSON.stringify(look) + d; let geo = GC.get(key)!; if (!geo) { if (!now && Rig.built) return null; Rig.built++; geo = B ? buildHuman(look, B, d) : k === 'wisp' ? buildWisp(look, WB) : buildBeast(look, BI, BB, d); geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), k === 'human' ? 2.3 : 2.9); GC.set(key, geo); } return geo; }, geo = make(0.4)!; this.body = l => { const g = make(l === 2 ? 0.4 : l === 1 ? Math.min(0.7, Rig.detail) : Rig.detail, this.hero); if (g) this.mesh.geometry = this.line.geometry = g; return !!g; }; const bind = B ? B.W : k === 'wisp' ? WB : BB;
    if (B) this.leg = B.leg; this.mat = toonMat(undefined, B && look.rock === undefined ? { map: sewn(look, Rig.sew), ...sewColours(look), mus: Math.min(1, B.cut * 1.1) } : undefined); this.u = this.mat.userData.u; this.mesh = new THREE.SkinnedMesh(geo, this.mat); this.mesh.castShadow = true; this.mesh.receiveShadow = false;
    defs.forEach(([n, p, o]) => { const b = new THREE.Bone(); b.name = n; b.position.set(...o); b.rotation.order = 'YXZ'; if (p >= 0) this.bones[p].add(b); this.bones.push(b); });
    this.mesh.add(this.bones[0]); this.mesh.updateMatrixWorld(true); const sk = new THREE.Skeleton(this.bones, bind.map(w => new THREE.Matrix4().makeTranslation(-w[0], -w[1], -w[2]))); this.mesh.bind(sk);
    this.line = new THREE.SkinnedMesh(geo, LINE); this.line.bind(sk, this.mesh.bindMatrix); this.mesh.add(this.line); this.inks.push(this.line); for (const m of [this.mesh, this.line]) m.boundingSphere = geo.boundingSphere!.clone();
    const F = faceOf(look); if (F && B) { this.face = new THREE.Mesh(F.geo, toonMat({ map: F.map, fr: this.fr, u: this.u })); this.face.scale.setScalar(B.hs); this.bones[this.I.n].add(this.face); faceFrame(this.fr, 0); }
    if (B && look.mantle !== undefined) { const P = markPatch(B, 0.092); this.mark = new Mark(P.geo, look.mantle, P.at); this.bones[this.I.fR].add(this.mark.mesh); }
    this.rest = defs.map(d => d[2]); this.cur = new Float32Array(defs.length * 3 + 5); this.tgt = new Float32Array(defs.length * 3 + 5);
    this.scale = look.scale ?? 1; this.height = (k === 'human' ? 1.85 : k === 'wisp' ? 1.7 : 1.35) * this.scale;
    this.pitch.add(this.mesh); this.unit = this.scale * (B && B.leg[0] > 0.43 ? 0.972 : 1); this.pitch.scale.setScalar(this.unit); this.group.add(this.pitch);
  }
  setWeapon(w: WeaponLook | null) {
    for (const m of [this.weapon, this.off]) if (m) { m.removeFromParent(); this.inks = this.inks.filter(q => q.parent !== m); } this.weapon = this.off = undefined; this.string = this.nock = undefined; this.wt = w?.type ?? 'none'; if (!w || !this.human) return;
    const mk = (off: boolean, bone: string) => { const g = weaponGeo(this.mark && bone === 'wR' && w.type === 'gauntlets' ? { ...w, short: true } : w, off), m = new THREE.Mesh(g, WMAT), l = new THREE.Mesh(g, WLINE); m.add(l); this.inks.push(l); m.position.set(0, w.type === 'gauntlets' ? 0 : -0.06, 0); m.castShadow = true; this.bones[this.I[bone]].add(m); return m; };
    if (w.type === 'bow') { this.off = mk(true, 'wL'); this.string = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0.72, -0.2, 0, 0, -0.2, 0, -0.72, -0.2], 3)), STRING); this.string.frustumCulled = false; this.nock = new THREE.Mesh(arrowGeo(w.glow), WMAT); this.nock.add(new THREE.Mesh(this.nock.geometry, WLINE)); this.nock.visible = false; this.off.add(this.string, this.nock); } else { this.weapon = mk(false, 'wR'); if (w.type === 'daggers' || w.type === 'gauntlets') this.off = mk(false, 'wL'); if (w.type === 'sword' && w.shield !== undefined) { this.off = mk(true, 'wL'); this.off.position.y = 0.1; } }
  }
  /** World positions of blade base and tip, for trails. */
  tip(a: THREE.Vector3, b: THREE.Vector3) { const m = this.weapon ?? null; if (!m) { this.bones[this.I.wR ?? 0].getWorldPosition(b); a.copy(b); a.y += 0.12; return; } const L = this.wt === 'none' ? 0.3 : WLEN[this.wt as WeaponType]; m.localToWorld(a.set(0, 0, L * 0.35)); m.localToWorld(b.set(0, 0, L)); }
  /** How brightly the Mantle burns, from 0 at rest to 1, and in what colour. */
  surge(k: number, c?: number) { this.mark?.blaze(k, c); }
  /** Where the Mantle is, for sparks and light. */
  markPos(v: THREE.Vector3) { return this.mark ? this.mark.flare.getWorldPosition(v) : this.handPos(v); }
  handPos(v: THREE.Vector3) { return this.bones[this.I.wL ?? this.I.n ?? 0].getWorldPosition(v); }
  play(name: string) { this.clip = name; this.ct = 0; this.wind = 0; }

  private set(p: Pose, w = 1) {
    const T = this.tgt, n = this.bones.length * 3;
    for (const k in p) { const v = p[k];
      if (k === 'hp') { T[n] = lerp(T[n], v[0], w); T[n + 1] = lerp(T[n + 1], v[1], w); T[n + 2] = lerp(T[n + 2], v[2], w); }
      else if (k === 'sp') T[n + 3] = lerp(T[n + 3], v, Math.min(1, w)); else if (k === 'fl') T[n + 4] = lerp(T[n + 4], v, Math.min(1, w));
      else { const i = this.I[k]; if (i === undefined) continue; const q = i * 3; T[q] = lerp(T[q], v[0], w); T[q + 1] = lerp(T[q + 1], v[1], w); T[q + 2] = lerp(T[q + 2], v[2], w); } }
  }
  /** Coil, snap, overshoot, settle. The first key is the wind-up and the second is the blow. */
  private sample(c: Clip, t: number, blow: boolean) {
    let i = 0; while (i < c.length && c[i][0] < t) i++;
    if (i === 0) { const f = c[0][0] > 0 ? clamp(t / c[0][0]) : 1; this.set(c[0][1], blow ? (1 - (1 - f) ** 3) * (1 + 0.14 * this.wind) : f ** 0.6); return; }
    if (i >= c.length) { const l = c[c.length - 1], f = clamp((t - l[0]) / (1 - l[0] || 1)); this.set(l[1], l[0] >= 1 ? 1 : 1 - f * f * (3 - 2 * f)); if (l[1].sp) this.tgt[this.bones.length * 3 + 3] = l[1].sp; return; }
    const a = c[i - 1], b = c[i], f = clamp((t - a[0]) / (b[0] - a[0])); let e = f * f * (3 - 2 * f); if (blow && i === 1) e = f * f * (1.25 - 0.25 * f); else if (blow && i === 2) { this.set(a[1], 1 + 0.09 * Math.sin(Math.min(1, f * 1.6) * Math.PI)); this.set(b[1], e); return; } this.set(a[1]); this.set(b[1], e);
  }
  /** Advance animation. `sp` planar speed, `ground` false while airborne, `combat` picks guard stance, `ct` normalised clip time. */
  update(dt: number, o: { sp: number; ground: boolean; combat: boolean; vy: number; strafe?: number; back?: boolean }) {
    const T = this.tgt, n = this.bones.length * 3, t = (this.seed += dt), I = this.I, gp = this.group.position; T.fill(0);
    const far = gp.distanceToSquared(Rig.eye), ink = far < Rig.ink * Rig.ink * Math.max(1, this.scale * this.scale); const gone = this.u.uDis.value; if (this.mark) { this.mark.update(dt, gone); this.mark.mesh.visible = gone < 0.98 && far < 1600 * Math.max(1, this.scale); } for (const l of this.inks) l.visible = ink && gone <= 0; const big = Math.max(1, this.scale * this.scale), lw = this.hero ? 0 : far > (Rig.near * (this.lod === 2 ? 1 : 1.15)) ** 2 * big ? 2 : far > (Rig.close * (this.lod ? 1 : 1.25)) ** 2 * big ? 1 : 0; if (lw !== this.lod && this.body(lw)) this.lod = lw; this.mesh.castShadow = far < (Rig.near * 1.6) ** 2 * Math.max(1, this.scale * this.scale); if (this.weapon) this.weapon.visible = gone < 0.5; if (this.off) this.off.visible = gone < 0.5;
    let dy = this.group.rotation.y - this.yaw; this.yaw += dy; dy -= Math.round(dy / 6.2832) * 6.2832; this.turn += (clamp(dy / Math.max(dt, 0.001), -7, 7) - this.turn) * damp(9, dt); this.acc += (clamp((o.sp - this.psp) / Math.max(dt, 0.001), -22, 22) - this.acc) * damp(9, dt); this.psp = o.sp;
    let rate = o.sp > 0.25 ? 24 : 11;
    if (this.human) this.humanBase(o, t, dt); else if (this.look.kind === 'wisp') { T[n + 1] = Math.sin(t * 2) * 0.12; T[I.r1 * 3 + 1] = t * 1.8; T[I.r2 * 3] = t * 2.3; } else this.beastBase(o, t, dt);
    const cl = this.human ? CLIPS[this.clip] : BCLIPS[BMAP[this.clip] ?? this.clip], act = !!(this.clip && cl);
    if (act) { const blow = !HURT.has(this.clip) && !CALM.has(this.clip); this.sample(cl, this.ct, blow); rate = this.clip === 'death' ? 12 : !blow ? 26 : this.ct < cl[0][0] ? 20 : this.ct < (cl[1]?.[0] ?? 1) + 0.12 ? 55 : 18; }
    else if (this.hold && HOLD[this.hold] && this.human) { this.set(HOLD[this.hold]); rate = this.hold === 'block' ? 34 : 10; if (this.hold === 'talk') { const w = Math.sin(t * 2.1) * 0.2; T[I.aR * 3] += w; T[I.fR * 3] += w * 1.5; T[I.n * 3 + 1] += Math.sin(t * 1.1) * 0.15; T[I.n * 3] += Math.sin(t * 2.6) * 0.05; } if (this.hold === 'work') T[I.aR * 3] += Math.sin(t * 5) * 0.4; }
    if (this.human && (act ? !HURT.has(this.clip) && !CALM.has(this.clip) : o.combat || this.hold === 'block') && !(act && this.clip === 'shoot')) { const q = I.n * 3; T[q + 1] -= 0.8 * (T[I.h * 3 + 1] + T[I.s * 3 + 1] + T[I.c * 3 + 1]); T[q] -= 0.6 * Math.max(0, T[I.h * 3] + T[I.s * 3] + T[I.c * 3]) * (act ? 1 : 0.5); }
    this.rate += (rate - this.rate) * (rate > this.rate ? 1 : damp(10, dt)); const k = damp(this.rate, dt), C = this.cur, wisp = this.look.kind === 'wisp';
    for (let i = 0; i < n + 3; i++) C[i] += (T[i] - C[i]) * (wisp ? 1 : k);
    C[n + 3] = T[n + 3]; C[n + 4] = T[n + 4];
    if (this.human) { const want = o.ground && !this.look.float && (act ? !CALM.has(this.clip) && this.clip !== 'death' : this.hold ? this.hold !== 'sit' && this.hold !== 'slump' : o.sp < 1) ? 1 : 0; this.pl += (want - this.pl) * damp(18, dt); if (this.pl > 0.01) this.plant(n, act || !!this.hold); this.loose(o, t, dt); }
    for (let i = 0; i < this.bones.length; i++) { const b = this.bones[i], q = i * 3; b.rotation.set(C[q], C[q + 1], C[q + 2]); }
    const b0 = this.bones[0], r = this.rest[0]; b0.position.set(r[0] + C[n], r[1] + C[n + 1], r[2] + C[n + 2]);
    this.mesh.rotation.y = C[n + 3]; const fl = C[n + 4]; this.mesh.rotation.x = fl; const hy = 0.62, tk = clamp(-C[n + 1] / 0.4), hz = 0.2 * tk, cf = Math.cos(fl), sf = Math.sin(fl); this.mesh.position.set(0, hy - hy * cf + hz * sf - 0.1 * tk, hz - hy * sf - hz * cf); if (!fl) this.mesh.position.set(0, 0, 0);
    if (this.look.float) this.mesh.position.y += 0.25 + Math.sin(t * 1.8) * 0.08;
    const g2 = GRIP2[this.wt as WeaponType]; if (g2 !== undefined && this.weapon) { const want = act ? !LETGO.has(this.clip) : this.hold === 'block' || (!this.hold && o.combat && o.ground); this.ik += ((want ? 1 : 0) - this.ik) * damp(16, dt); if (this.ik > 0.02) this.secondHand(g2); } if (this.string) this.drawBow(); if (this.human) this.idleHand(o, act, dt);
    // A little give in the body: it sinks on landing and stretches into a blow
    const hot = act && !HURT.has(this.clip) && !CALM.has(this.clip) && this.ct > (cl[0][0] || 0) && this.ct < (cl[1]?.[0] ?? 1); if (o.ground && this.air) this.squash.v -= 1.5; if (hot && !this.struck) this.squash.v += 1.0; this.air = !o.ground; this.struck = hot; const sq = spring(this.squash, 0, 420, 22, dt) + 1; this.pitch.scale.set(this.unit * (2 - sq), this.unit * sq, this.unit * (2 - sq));
    if (this.face) { this.blinkT -= dt; if (this.blinkT < -0.11) this.blinkT = 1.6 + Math.random() * 3.6; const hurt = act && HURT.has(this.clip) || this.hold === 'down'; faceFrame(this.fr, hurt ? 3 : (act && !CALM.has(this.clip)) || this.hold === 'block' ? 2 : this.blinkT < 0 ? 1 : 0); this.face.visible = far < 60 * 60; }
  }
  /** Settle the hips so that both feet stand on the ground, whatever the legs are doing. */
  private plant(n: number, strong: boolean) {
    const C = this.cur, I = this.I, w = this.pl, [A, B] = this.leg, z = (q: number) => Math.cos(C[q + 2] + C[2]), H = C[0], len = (t: number, k: number) => { const a = H + C[t] + C[k]; return Math.max((A * Math.cos(H + C[t]) + B * Math.cos(a)) * z(t) + 0.14 * Math.sin(Math.max(0, a - 0.5)), A * Math.cos(H + C[t]) * z(t) - 0.01); }, tl = I.tL * 3, kl = I.kL * 3, tr = I.tR * 3, kr = I.kR * 3, a = len(tl, kl), b = len(tr, kr), lo = Math.min(a, b), hi = Math.max(a, b), use = hi - lo < 0.2 ? lo : hi;
    for (const [t, k, o, l] of [[tl, kl, I.oL * 3, a], [tr, kr, I.oR * 3, b]]) { if (l > use + 0.004) { const c = (use / Math.max(0.5, z(t)) - A * Math.cos(H + C[t])) / B; if (c < 1 && c > -0.2) C[k] = lerp(C[k], Math.max(0, Math.acos(c) - H - C[t]), w); } if (l > use - 0.2) C[o] = lerp(C[o], clamp(-(H + C[t] + C[k]), -0.5, 0.8), w); }
    const up = strong ? Math.max(0, C[n + 1]) : 0; C[n + 1] = lerp(C[n + 1], use - A - B + up, w);
  }
  /** Cape, hair and coat trail behind the motion of the body. */
  private loose(o: any, t: number, dt: number) {
    const C = this.cur, I = this.I, S = this.S, sp = o.sp, air = o.ground ? 0 : clamp(-o.vy * 0.07, -0.5, 0.9), gust = Math.sin(t * 2.6 + this.phase * 0.3) * (0.035 + sp * 0.007), sw = clamp(-this.turn * 0.1, -0.6, 0.6), sg = (n: string, w: number, k: number, c: number) => spring((S[n] ??= { a: 0, v: 0 }), w, k, c, dt), lean = Math.max(-0.45, C[I.h * 3] + C[I.s * 3] + C[I.c * 3]);
    const cape = sg('cx', clamp(0.09 + sp * 0.1 + air, -0.1, 1.5) + gust, 62, 8.5), cz = sg('cz', sw * 1.2, 50, 7), cape2 = sg('cx2', cape * 0.35, 34, 6); const p = I.p1 * 3; C[p] = cape * 0.72 - lean * 0.75; C[p + 2] = cz * 0.6; C[p + 3] = cape2 + Math.sin(t * 3.4) * 0.05; C[p + 5] = cz * 0.4; C[p + 6] = cape2 * 0.8 + Math.sin(t * 3.4 - 1) * 0.08 + gust; C[p + 8] = cz * 0.3;
    const hx = sg('hx', clamp(sp * 0.1 + air * 1.2, -0.4, 1.25) + gust, 85, 9), hz = sg('hz', sw * 1.3, 70, 7), hx2 = sg('hx2', hx * 0.45, 45, 6), q = I.j1 * 3; C[q] = Math.max(-0.1, hx * 0.7 - (lean + C[I.n * 3]) * 0.8); C[q + 2] = hz * 0.6; C[q + 3] = hx2; C[q + 5] = hz * 0.6;
    const tl = C[I.tL * 3], tr = C[I.tR * 3], kf = I.kF * 3, kb = I.kB * 3, robe = this.look.robe ? 0.62 : 0.8; C[kf] = Math.min(0, Math.min(tl, tr) * robe) + sg('kf', gust * 0.7, 60, 8); C[kb] = Math.max(0, Math.max(tl, tr) * robe) + Math.max(-0.05, sg('kb', clamp(sp * 0.055 + air * 0.8, 0, 0.75) + gust, 60, 7)); C[kf + 2] = C[kb + 2] = sg('kz', sw * 0.5, 60, 7);
  }
  /** Bring the left hand onto a two-handed grip. Everything happens in chest space. */
  private secondHand(d: number) {
    const B = this.bones, I = this.I; q1.copy(B[I.aR].quaternion); v1.copy(B[I.fR].position).applyQuaternion(q1).add(B[I.aR].position); q1.multiply(B[I.fR].quaternion); v1.add(v2.copy(B[I.wR].position).applyQuaternion(q1)); q1.multiply(B[I.wR].quaternion); v1.add(v2.set(0, -0.06, d).applyQuaternion(q1));
    v4.set(0.75, -0.75, -0.25); this.reach('L', v1, v3.set(0, 0, 1).applyQuaternion(q1), v4, this.ik);
  }
  /** Two-bone reach: fist on `at`, knuckles along `dir`, elbow toward `hint`. */
  private reach(side: 'L' | 'R', at: THREE.Vector3, dir: THREE.Vector3, hint: THREE.Vector3, w: number) {
    const B = this.bones, I = this.I, a = B[I['a' + side]], f = B[I['f' + side]], h = B[I['w' + side]], L1 = 0.29, L2 = 0.33; v2.copy(at).sub(a.position); const len = v2.length(), D = clamp(len, 0.12, L1 + L2 - 0.004); v2.multiplyScalar(1 / (len || 1)); const ca = clamp((L1 * L1 + D * D - L2 * L2) / (2 * L1 * D), -1, 1), sa = Math.sqrt(1 - ca * ca);
    hint.addScaledVector(v2, -hint.dot(v2)).normalize(); const elbow = v5.copy(v2).multiplyScalar(ca * L1).addScaledVector(hint, sa * L1), fore = v6.copy(v2).multiplyScalar(D).sub(elbow).normalize(); elbow.normalize();
    q2.setFromUnitVectors(DOWN, elbow); q3.setFromUnitVectors(v7.copy(DOWN).applyQuaternion(q2), fore).multiply(q2); // shoulder, then forearm, both in chest space
    const y = v2.copy(fore).negate(); y.addScaledVector(dir, -y.dot(dir)); if (y.lengthSq() < 0.02) y.set(0, 1, 0).addScaledVector(dir, -dir.y); y.normalize(); m4.makeBasis(v7.crossVectors(y, dir), y, dir); q4.setFromRotationMatrix(m4); // hand: knuckles along the shaft, wrist in line with the forearm
    q4.premultiply(q1.copy(q3).invert()); q3.premultiply(q1.copy(q2).invert()); a.quaternion.slerp(q2, w); f.quaternion.slerp(q3, w); h.quaternion.slerp(q4, w);
  }
  /** Draw hand on the string, string bent to the hand, arrow nocked until the release. */
  private drawBow() {
    const s = this.string; if (!s) return; const on = this.clip === 'shoot' && this.ct < 0.5, B = this.bones, I = this.I, pull = on ? clamp(this.ct / 0.3) * (1 + 0.06 * this.wind) * 0.34 : 0, p = s.geometry.attributes.position as THREE.BufferAttribute; this.nock!.visible = on; if (p.getZ(1) !== -0.2 - pull) { p.setXYZ(1, 0, 0, -0.2 - pull); p.needsUpdate = true; } this.nock!.position.z = -0.2 - pull; this.draw += ((on ? 1 : 0) - this.draw) * (on ? 0.4 : 1); if (this.draw < 0.02) return;
    q1.copy(B[I.aL].quaternion); v1.copy(B[I.fL].position).applyQuaternion(q1).add(B[I.aL].position); q1.multiply(B[I.fL].quaternion); v1.add(v2.copy(B[I.wL].position).applyQuaternion(q1)); q1.multiply(B[I.wL].quaternion); v1.add(v2.set(0, 0, -0.17 - pull).applyQuaternion(q1)); v4.set(-0.6, 0.25, -0.75); this.reach('R', v1, v3.set(0, 1, 0).applyQuaternion(q1), v4, this.draw);
  }
  /** A hand set on the hip, or rubbing the back of a neck, whichever way the body is leaning. */
  private idleHand(o: any, act: boolean, dt: number) { const on = !act && !this.hold && !o.combat && o.ground && o.sp < 0.4 && (this.ges === 'hip' || this.ges === 'nape') && !this.look.robe; this.hip += ((on ? 1 : 0) - this.hip) * damp(6, dt); if (this.hip < 0.02) return; const nape = this.ges === 'nape'; if (nape) { v1.set(0.045, 0.27, -0.11); v4.set(0.9, 0.35, -0.1); v3.set(-1, 0, 0); } else { v1.set(this.look.fem ? 0.155 : 0.16, -0.215, 0.0); v4.set(0.9, 0.05, -0.55); v3.set(0, -0.4, 1); } this.reach('L', v1, v3, v4, this.hip); }
  private humanBase(o: any, t: number, dt: number) {
    const G = o.combat ? GUARD[this.wt] ?? GUARD.none : GUARD.none, br = Math.sin(t * 1.9), sp = o.sp, T = this.tgt, I = this.I, n = this.bones.length * 3, wt = this.wt, armed = wt !== 'none' && wt !== 'gauntlets', add = (b: string, x: number, y = 0, z = 0) => { const q = I[b] * 3; T[q] += x; T[q + 1] += y; T[q + 2] += z; };
    this.set(G); if (!o.combat && armed) { T[I.aR * 3] = -0.1; T[I.fR * 3] = -0.45; T[I.wR * 3] = wt === 'staff' || wt === 'spear' ? -0.75 : 1.0; if (HEAVY.has(wt) && sp < 4.6 && !this.hold) { const q = I.aR * 3; T[q] = -0.5; T[q + 1] = -0.12; T[q + 2] = -0.34; T[I.fR * 3] = -2.3; T[I.wR * 3] = wt === 'scythe' ? -0.12 : 0.02; } if (wt === 'bow') { T[I.fL * 3] = -0.4; T[I.wL * 3] = 0.2; } }
    // Breathing, and weight moving from foot to foot
    const still = 1 - clamp(sp / 0.8); add('c', br * 0.022); add('aR', 0, 0, -br * 0.018 - 0.03); add('aL', 0, 0, br * 0.018 + 0.03); if (!this.hold) { add('oL', 0, 0.2 * still); add('oR', 0, -0.2 * still); }
    if (o.combat) { const fists = wt === 'gauntlets', b = Math.sin(t * (fists ? 6.4 : 3.1)) * still * (fists ? 1.9 : 1); if (fists) { add('aL', b * 0.05, 0, 0); add('aR', -b * 0.05, 0, 0); add('c', 0, Math.sin(t * 3.2) * 0.07 * still); } T[n + 1] += -0.03 * still + b * 0.012; add('tL', -0.04 * still - b * 0.02); add('tR', -0.04 * still - b * 0.02); add('kL', 0.08 * still + b * 0.035); add('kR', 0.08 * still + b * 0.035); }
    else if (!this.hold) { const s = Math.sin(t * 0.45 + this.blinkSeed), w = Math.sign(s) * Math.min(1, Math.abs(s) * 2.2) * still; T[n] += w * 0.028; add('h', 0, 0, w * 0.045); add('s', 0, 0, -w * 0.05); add('c', 0, w * 0.05, -w * 0.015); add('tL', 0, 0, -w * 0.045 + 0.03); add('tR', 0, 0, -w * 0.045 - 0.03); if (w > 0) { add('tR', -0.12 * w); add('kR', 0.24 * w); } else { add('tL', 0.12 * w); add('kL', -0.24 * w); } add('n', Math.sin(t * 0.31) * 0.05 * still + 0.05, Math.sin(t * 0.37 + this.blinkSeed) * 0.22 * still); /* chest up, shoulders back, feet apart */ add('c', -0.085, 0, 0); add('s', 0.02); add('aL', 0.1 * still, 0, 0.05); if (!HEAVY.has(wt)) add('aR', 0.08 * still, 0, -0.05); if (!this.look.fem) { add('tL', 0, 0, 0.035 * still); add('tR', 0, 0, -0.035 * still); }
      this.gesT -= dt; if (this.gesT < 0) { const free = !this.off || wt === 'daggers'; this.ges = this.ges ? '' : ['hip', 'roll', 'look', 'hip', 'nape'][Math.floor(Math.random() * 5)]; if (!free && (this.ges === 'hip' || this.ges === 'nape')) this.ges = 'look'; this.gesT = this.ges === 'hip' ? 6 + Math.random() * 7 : this.ges ? 2.2 : 3 + Math.random() * 8; }
      if (still > 0.5) { if (this.ges === 'roll') { const x = Math.sin(clamp((2.2 - this.gesT) / 2.2) * Math.PI); add('n', x * 0.12, 0, Math.sin((2.2 - this.gesT) * 2.9) * 0.3 * x); add('aL', 0.2 * x, 0, 0.12 * x); add('aR', 0.2 * x, 0, -0.12 * x); add('c', -0.08 * x); } else if (this.ges === 'look') { const x = Math.sin((2.2 - this.gesT) * 2.86); add('n', -0.05, x * 0.6); add('c', 0, x * 0.14); } } }
    if (!o.ground) { const up = o.vy > 0, a = clamp(Math.abs(o.vy) / 8); this.set(up ? { tL: [-1.35, 0, 0.05], kL: [1.75, 0, 0], tR: [0.35, 0, -0.05], kR: [0.75, 0, 0], oR: [0.6, 0, 0], oL: [0.4, 0, 0], aL: [-0.9, 0, 0.8], fL: [-0.7, 0, 0], aR: [0.5, 0, -0.6], c: [0.12, 0.15, 0], n: [-0.2, 0, 0] } : { tL: [-0.75, 0, 0.1], kL: [0.95, 0, 0], tR: [-0.15, 0, -0.1], kR: [0.6, 0, 0], oL: [0.35, 0, 0], oR: [0.45, 0, 0], aL: [-0.35, 0, 0.75 + a * 0.5], fL: [-0.5, 0, 0], aR: [-0.2, 0, -0.75 - a * 0.4], c: [0.22, 0, 0], n: [0.1, 0, 0] }); return; }
    if (sp > 0.25 && !this.look.float) {
      const run = clamp((sp - 2.2) / 3), spr = clamp((sp - 7.4) / 2), w = clamp(sp / 1.2), dir = o.back ? -1 : 1, st = o.strafe ?? 0, fw = 1 - Math.abs(st) * 0.6; this.phase += dir * dt * sp * lerp(3.4, lerp(2.0, 1.72, spr), run) / this.scale; const p = this.phase / 6.2832, S = Math.sin(this.phase), amp = lerp(1, 1.12, spr) * (this.look.rock !== undefined ? 0.7 : 1), J = [0, 0, 0];
      const leg = (ph: number, sd: number, a: string, b: string, c: string) => { for (let j = 0; j < 3; j++) J[j] = lerp(cyc(WALK, ph, j), cyc(RUN, ph, j), run) * (j ? 1 : amp); this.set({ [a]: [J[0] * fw, 0, -J[0] * st * 0.55 + sd * 0.02], [b]: [J[1] * lerp(1, 0.8, Math.abs(st)), 0, 0], [c]: [J[2], 0, 0] }, w); };
      leg(p, 1, 'tL', 'kL', 'oL'); leg(p + 0.5, -1, 'tR', 'kR', 'oR');
      const bob = Math.cos((p - 0.14) * 12.566); T[n + 1] += (lerp(-0.018, -0.055, run) - bob * lerp(0.02, 0.055, run)) * w; add('h', run * 0.1 + spr * 0.1, S * lerp(0.1, 0.2, run) * w * dir, clamp(-this.turn * 0.075, -0.32, 0.32) * run + Math.cos(this.phase) * 0.035 * w); add('s', run * 0.1 + spr * 0.1, -S * lerp(0.08, 0.2, run) * w * dir); add('c', run * 0.1 + spr * 0.12 + clamp(this.acc * 0.012, -0.22, 0.16), -S * lerp(0.1, 0.2, run) * w * dir); add('n', -run * 0.2 - spr * 0.24, S * lerp(0.06, 0.16, run) * w * dir + clamp(this.turn * 0.09, -0.4, 0.4));
      // Arms: pump when free, trail the blade when armed
      const pump = (s: number, up: string, lo: string, k = 1) => { const x = s * lerp(0.42, 0.82, run) * k; T[I[up] * 3] = x + 0.08 * run; T[I[up] * 3 + 1] = 0; T[I[lo] * 3] = -0.28 - run * 1.25 - Math.max(0, -x) * 0.45; }; const L = Math.sin(this.phase + 1.35) * dir;
      if (!o.combat) { pump(L, 'aL', 'fL'); add('aL', 0, 0, 0.1 * run); if (!armed) { pump(-L, 'aR', 'fR'); add('aR', 0, 0, -0.1 * run); } else { T[I.aR * 3] = -L * 0.35 * (1 - spr * 0.6) + 0.28 * run + spr * 0.35; add('aR', 0, 0, -0.16 * run - spr * 0.12); T[I.fR * 3] = -0.45 - run * 0.1; if (wt !== 'staff' && wt !== 'spear') T[I.wR * 3] = 1.0 + run * 0.75; } }
      else if (run > 0.5 && dir > 0 && Math.abs(st) < 0.5) { const q = (run - 0.5) * 2; if (GRIP2[wt as WeaponType] === undefined) { if (wt !== 'sword' || !this.off) { T[I.aL * 3] = lerp(T[I.aL * 3], L * 0.8, q); T[I.fL * 3] = lerp(T[I.fL * 3], -1.4, q); } T[I.aR * 3] = lerp(T[I.aR * 3], 0.45 - L * 0.25, q); T[I.aR * 3 + 2] = lerp(T[I.aR * 3 + 2], -0.35, q); if (armed && wt !== 'staff' && wt !== 'bow') T[I.wR * 3] = lerp(T[I.wR * 3], 1.6, q); } }
      else { add('aL', S * 0.1); add('aR', -S * 0.08); }
    } else if (this.look.float) { add('c', clamp(sp * 0.07, 0, 0.4)); add('aL', -0.35, 0, 0.1); add('aR', -0.35, 0, -0.1); add('fL', -0.5); }
  }
  private beastBase(o: any, t: number, dt: number) {
    const T = this.tgt, I = this.I, n = this.bones.length * 3, sp = o.sp, run = clamp((sp - 2.5) / 4), w = clamp(sp / 1.2); this.phase += dt * sp * lerp(3.4, 1.7, run) / this.scale; const f = this.phase;
    const leg = (a: string, b: string, ph: number, back: boolean) => { const S = Math.sin(f + ph), C = Math.cos(f + ph), A = lerp(0.45, 0.95, run); T[I[a] * 3] = -S * A * w + (back ? 0.12 : 0); T[I[b] * 3] = (back ? -0.1 : 0.05) + Math.max(0, C) * 0.95 * w; };
    leg('tL', 'kL', 0, false); leg('tR', 'kR', lerp(Math.PI, 0.6, run), false); leg('bL', 'eL', lerp(Math.PI, 2.7, run), true); leg('bR', 'eR', lerp(0, 3.2, run), true);
    T[n + 1] = Math.abs(Math.sin(f)) * 0.07 * w * (1 + run) + Math.sin(t * 1.7) * 0.008; T[I.h * 3] = Math.sin(f) * 0.14 * run; T[I.nk * 3] = -0.15 + run * 0.35 + Math.sin(t * 1.5) * 0.04; T[I.n * 3] = 0.1 - run * 0.2; T[I.j * 3] = o.combat ? 0.2 + Math.sin(t * 8) * 0.05 : 0.03;
    T[I.t1 * 3] = 0.45 - run * 0.4; T[I.t1 * 3 + 1] = Math.sin(t * 3) * 0.25; T[I.t2 * 3 + 1] = Math.sin(t * 3 - 0.8) * 0.35;
    if (this.look.wings !== undefined) { const fl = !o.ground || sp > 5 ? Math.sin(t * 7) * 0.75 : 0.95 + Math.sin(t * 1.4) * 0.05, fd = !o.ground || sp > 5 ? 0 : 1; T[I.gL * 3 + 2] = fl; T[I.gR * 3 + 2] = -fl; T[I.gL * 3 + 1] = fd * 0.9; T[I.gR * 3 + 1] = -fd * 0.9; T[I.gL2 * 3 + 2] = fd ? -0.3 : fl * 0.6; T[I.gR2 * 3 + 2] = -T[I.gL2 * 3 + 2]; T[I.gL2 * 3 + 1] = fd * 1.4; T[I.gR2 * 3 + 1] = -fd * 1.4; }
  }
  dispose() { this.group.removeFromParent(); this.mark?.dispose(); this.mat.dispose(); (this.face?.material as THREE.Material)?.dispose(); this.string?.geometry.dispose(); this.mesh.skeleton.dispose(); }
}
const WMAT = toonMat(), WLINE = LINE.clone(), STRING = new THREE.LineBasicMaterial({ color: 0xfff2d8 });
const DOWN = new THREE.Vector3(0, -1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3(), v7 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion(), m4 = new THREE.Matrix4();
export const seedOf = hashStr;
