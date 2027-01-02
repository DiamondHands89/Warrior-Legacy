import * as THREE from 'three';
import type { V3 } from './geo';
import { arrowGeo, humanBuild, markPatch, weaponGeo, type Build } from './body';
import { BB, BEAST, BI, HI, HUM, WB, WI, WISP } from './tailor';
import { body, bodyKey, wear, mien, mienKey, type Face } from './fitting';
import type { Wear } from './attire';
import { hasFace } from './face';
import { EYE, LIP } from './facemap';
import { Mark } from './mark';
import type { Mold } from './figure';
import { sewColours } from './body';
import { sewn } from './cloth';
import { LINE, lit, NEAR, toonMat } from './toon';
import { BREACT, REACT, SHAKE } from './react';
import { AIR, BCLIPS, BMAP, CALM, CLIPS, GRIP2, GUARD, HEAVY, HOLD, HURT, LETGO, STILL, TALK, gait, herm, hump, lay, moveOf, soft, type Gait, type Leg, type Pose } from './moves';
import { clamp, damp, lerp, hashStr } from './util';
import type { CreatureKind } from './breeds';

/* ---------- Appearance ---------- */
export interface Look {
  kind?: 'human' | 'beast' | 'wisp' | 'drake' | CreatureKind; /** Which sort of creature, from `BREEDS`. */ breed?: string;
  skin?: number; hair?: number; hairStyle?: string; cloth?: number; cloth2?: number; metal?: number; armor?: number; helm?: string;
  /** What an outfit adds to the outline: a hat, something on the back, the shoulders, the hem. */ wear?: Wear;
  cape?: number; mantle?: number; glow?: number; horns?: number; hollow?: boolean; robe?: boolean; float?: boolean; rock?: number; /** What a giant of stone is overgrown with, or was once part of. */ crust?: 'moss' | 'slag' | 'ice' | 'bell' | 'loom' | 'ruin'; /** Something that stands where it was put, instead of a spirit. */ post?: 'vent' | 'anchor'; scale?: number; bulk?: number; fem?: boolean;
  fur?: number; fur2?: number; tusk?: boolean; /** Sleeveless, for people who fight with their hands. */ bare?: boolean; spikes?: number; wings?: number; mane?: number; /** Which beard, by name; `true` is a full one. */ beard?: boolean | string; crown?: number; eye?: number; scar?: boolean;
  /** Ears that are not a person's: long and pointed, or a beast's on top of the head. */ ears?: 'long' | 'fox' | 'wolf' | 'cat'; /** And a tail to go with them. */ tail?: 'fox' | 'wolf' | 'cat' | 'dragon'; /** Its colour, when that is not the colour of the hair. */ tailc?: number;
  /* Physique and face; the names are in figure.ts. Whatever is missing is chosen from the other features. */
  /** How much muscle shows, the weight over it, and how far the waist goes in. */ mus?: number; soft?: number; curve?: number; /** On a feminine figure: how full the chest is, and the hips with the seat and the thighs. */ bust?: number; hips?: number;
  face?: string; nose?: string; eyes?: string; lips?: string; brows?: string; /** Single parts of the face, moved away from the shapes above. */ mold?: Mold; marks?: string; /** Colour of war paint. */ paint?: number; /** Texture of the hair: straight, wavy, curly or coily. */ tex?: string; /** Length or size of the hair, from 0 to 1; left out, it is worn as drawn. */ hlen?: number;
  /** 0 bare arms, 1 rolled to the elbow, 2 long sleeves. */ sleeve?: number;
}
export type { BoneDef } from './tailor';

/* ---------- Weapons ---------- */
export type WeaponType = 'sword' | 'greatsword' | 'daggers' | 'spear' | 'staff' | 'bow' | 'gauntlets' | 'hammer' | 'scythe';
export interface WeaponLook { type: WeaponType; tier?: number; tint?: number; glow?: number; shield?: number; /** Ornaments of a set that was bought. */ skin?: 'storm' | 'briar' | 'ember' | 'moon' | 'grave'; /** A gauntlet that stops at the wrist. */ short?: boolean }
export const WLEN: Record<WeaponType, number> = { sword: 0.98, greatsword: 1.52, daggers: 0.55, spear: 1.6, staff: 1.2, bow: 0.3, gauntlets: 0.15, hammer: 1.15, scythe: 1.25 };

interface Spring { a: number; v: number }
/** What the figure is told about its owner. `vx` and `vz` are where it is really going, `walk` whether it may walk while it does something else, and `feet` that it stands in the world and not on a pedestal. */
export interface Going { sp: number; ground: boolean; combat: boolean; vy: number; vx?: number; vz?: number; walk?: boolean; feet?: boolean }
/** One foot: where it stands in the world, how far through a step it is, where that step began, and this moment's sums. */
interface Foot { on: boolean; x: number; z: number; yaw: number; s: number; fx: number; fz: number; fy: number; h: number; hx: number; hy: number; hz: number; rx: number; ry: number; rz: number; wx: number; wz: number; gw: number; up: number; tw: number; lean: number }
const M = [1, 0, 0, 0, 1, 0, 0, 0, 1], P = [0, 0, 0], S1 = [0, 0, 0], HEEL = 0.05;
/** Turn a rotation further, by the angles of one bone. */
const turnBy = (m: number[], x: number, y: number, z: number) => { const a = Math.cos(x), b = Math.sin(x), c = Math.cos(y), d = Math.sin(y), e = Math.cos(z), f = Math.sin(z), r0 = c * e + d * f * b, r1 = d * e * b - c * f, r2 = a * d, r3 = a * f, r4 = a * e, r5 = -b, r6 = c * f * b - d * e, r7 = d * f + c * e * b, r8 = a * c; for (let i = 0; i < 9; i += 3) { const p = m[i], q = m[i + 1], r = m[i + 2]; m[i] = p * r0 + q * r3 + r * r6; m[i + 1] = p * r1 + q * r4 + r * r7; m[i + 2] = p * r2 + q * r5 + r * r8; } };
/** Go to a value and stop there, with no jerk at either end. */
const ease2 = (s: Spring, want: number, w: number, dt: number) => { const x = s.a - want, j = s.v + x * w, e = Math.exp(-w * dt); s.a = want + e * (x + j * dt); s.v = e * (s.v - j * w * dt); return s.a; };
const spring = (s: Spring, want: number, k: number, c: number, dt: number) => { const n = Math.max(1, Math.ceil(dt / 0.02)), h = dt / n; for (let i = 0; i < n; i++) { s.v += ((want - s.a) * k - s.v * c) * h; s.a += s.v * h; } return s.a; };

export class Rig {
  /** Camera position, so far-off figures can drop their ink lines. */
  static eye = new THREE.Vector3(0, 1e6, 0); static ink = 36; static detail = 1; /** Size of the tailoring sheets. */ static sew = 1024; private leg: [number, number] = [0.43, 0.42]; private legs: Leg[] = []; private foot: Foot[] = []; /** Height of the ground, so that feet can find it. */ static ground: ((x: number, z: number) => number) | null = null; /** Somebody or something to look at. */ gaze: THREE.Vector3 | null = null; private gz = new THREE.Vector3(); /** Whether this person is the one talking. */ talks = false; private gx: Spring = { a: 0, v: 0 }; private gy: Spring = { a: 0, v: 0 }; private dip: Spring = { a: 0, v: 0 }; private twist: Spring = { a: 0, v: 0 }; private nape = false; private hand: Spring = { a: 0, v: 0 }; private fall = 0; private sink = 0; private wing = 0; private say = 0; private sayT = 0; /** What the free hand is up to while nothing is happening. */ private ges = ''; private gesT = 3 + Math.random() * 6; private hip = 0; private squash: Spring = { a: 0, v: 0 }; private air = false; private struck = false; /** Beyond this many metres a figure wears a lighter body and casts no shadow. */ static near = 16; /** Within this many metres, and always for the hero, a figure wears its finest body. */ static close = 5; hero = false; /** Quickly made, for as long as somebody is still pulling at a slider. */ draft = false; private lod = 2;
  group = new THREE.Group(); mesh: THREE.SkinnedMesh; bones: THREE.Bone[] = []; mat: THREE.ShaderMaterial; u: any; private line: THREE.SkinnedMesh; private inks: THREE.Object3D[] = []; /** The Mantle, engraved in the right forearm. */ mark?: Mark; private face?: THREE.Mesh; private fr = new THREE.Vector4(); private fk = ''; private paint: Face | null = null; private px = 0; /** Whether words are coming out right now. */ says = false; private lip = 0; private lipT = 0; /** Pixels across a face: from far off, and close by. */ static face: [number, number] = [256, 512];
  I: Record<string, number>; private cur: Float32Array; private tgt: Float32Array; /** Last picture's pose, how fast it was changing, and what is left of the pose before this one. */ private last: Float32Array; private vel: Float32Array; private off_: Float32Array; private offV: Float32Array; private lag: Float32Array; private half = 0.1; private cut = false; private was = ''; private wasHeld = ''; private mode = -1; private flag = 0; private fresh = true; private at = new THREE.Vector3(1e6, 0, 0); private going = false; private lead = false; private rev = false; private mx = 0; private mz = 1; /** The way the figure is really facing, on its way to where it should. */ private vy = 0; private vyv = 0; private aim = 0; /** Speed as the posture sees it: a body does not lean back upright in a thirtieth of a second. */ private vs = 0; private rest: V3[]; human: boolean;
  private unit = 1; weapon?: THREE.Mesh; off?: THREE.Mesh; wt: WeaponType | 'none' = 'none'; scale: number; height: number;
  /** How far the arms are held off wide hips. */ private clear = 0;
  phase = Math.random() * 6; clip = ''; ct = 0; hold = ''; /** 0 to 1 through a wind-up; the held pose keeps coiling until the blow. */ wind = 0; private pitch = new THREE.Group(); private S: Record<string, Spring> = {}; seed = Math.random() * 10; private blinkT = 1 + Math.random() * 3; private turn = 0; private psp = 0; private acc = 0; private ik = 0; private draw = 0; private body: (level: number) => boolean; private want: (level: number) => [THREE.BufferGeometry | null, string]; /** The body this figure has on. */ private worn = ''; private string?: THREE.Line; private nock?: THREE.Mesh; private pl = 0; private blinkSeed = Math.random() * 6;
  /** Sitting for a picture: the face is painted at once, because the picture is taken only once. */
  posed = false;
  /** Whether everything that should be seen of the face is there. */
  get faced() { return !this.face || !!this.paint; }
  constructor(public look: Look, later = false) {
    const k = look.kind ?? 'human', B: Build | null = k === 'human' ? humanBuild(look, HUM) : null, defs = B ? B.defs : k === 'wisp' ? WISP : BEAST; this.I = k === 'human' ? HI : k === 'wisp' ? WI : BI; this.human = k === 'human';
    /* Somebody far away may be seen a moment late. Everybody else is dressed at once, if only roughly. */
    const keys: Record<number, string> = {}, geo = body(bodyKey(look, 0.4), look, 0.4, !later) ?? NOBODY; this.want = l => { const d = l === 2 ? 0.4 : l === 1 || this.draft ? Math.min(0.7, Rig.detail) : Rig.detail, key = keys[d] ??= bodyKey(look, d); return [body(key, look, d, this.hero), key]; }; this.body = l => { const [g, key] = this.want(l); if (!g) return false; if (key !== this.worn) { wear(this.worn, key); this.worn = key; } this.mesh.geometry = this.line.geometry = g; this.mesh.visible = true; return true; }; const bind = B ? B.W : k === 'wisp' ? WB : BB;
    if (B) { this.leg = B.leg; this.clear = Math.max(0, B.ph.h - 0.35) * 0.15; } this.mat = toonMat(undefined, B && look.rock === undefined ? { map: sewn(look, Rig.sew), ...sewColours(look), mus: Math.min(1, B.cut * 1.1) } : undefined); this.u = this.mat.userData.u; this.mesh = new THREE.SkinnedMesh(geo, this.mat); this.mesh.castShadow = true; this.mesh.receiveShadow = false; if (geo === NOBODY) { this.mesh.visible = false; this.lod = 3; } else wear('', this.worn = bodyKey(look, 0.4));
    defs.forEach(([n, p, o]) => { const b = new THREE.Bone(); b.name = n; b.position.set(...o); b.rotation.order = 'YXZ'; if (p >= 0) this.bones[p].add(b); this.bones.push(b); });
    this.mesh.add(this.bones[0]); this.mesh.updateMatrixWorld(true); const sk = new THREE.Skeleton(this.bones, bind.map(w => new THREE.Matrix4().makeTranslation(-w[0], -w[1], -w[2]))); this.mesh.bind(sk);
    this.line = new THREE.SkinnedMesh(geo, LINE); this.line.bind(sk, this.mesh.bindMatrix); this.mesh.add(this.line); this.inks.push(this.line); for (const m of [this.mesh, this.line]) m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), k === 'human' ? 2.3 : 2.9);
    if (B && hasFace(look)) { this.face = new THREE.Mesh(NOBODY, toonMat({ map: null, fr: this.fr, u: this.u })); this.face.scale.setScalar(B.hs); this.face.visible = false; this.bones[this.I.n].add(this.face); this.fk = mienKey(look); }
    if (B && look.mantle !== undefined) { const P = markPatch(B, 0.092); this.mark = new Mark(P.geo, look.mantle, P.at); this.bones[this.I.fR].add(this.mark.mesh); }
    this.rest = defs.map(d => d[2]); const size = defs.length * 3 + 5, room = () => new Float32Array(size); this.cur = room(); this.tgt = room(); this.last = room(); this.vel = room(); this.off_ = room(); this.offV = room(); this.lag = room().fill(1); const I = this.I;
    if (this.human) { const [A, C] = this.leg; this.legs = [1, -1].map(side => ({ t: side > 0 ? I.tL : I.tR, k: side > 0 ? I.kL : I.kR, o: side > 0 ? I.oL : I.oR, up: [0], A, B: C, low: 0.06, toe: 0.11, side, at: side > 0 ? [0, 0, 0] : [0.5, 0.5, 0.5] })); /* Hands and forearms are always the last to settle */ for (const [b, k] of [['h', 0.85], ['s', 0.95], ['fL', 1.2], ['fR', 1.2], ['wL', 1.4], ['wR', 1.4], ['n', 1.15], ['tL', 0.85], ['tR', 0.85]] as const) for (let i = 0; i < 3; i++) this.lag[I[b] * 3 + i] = k; }
    else if (k !== 'wisp') this.legs = ([['tL', 'kL', 1, [0.25, 0.5, 0.52], 1], ['tR', 'kR', 1, [0.75, 1, 0.64], -1], ['bL', 'eL', 0, [0, 0, 0], 1], ['bR', 'eR', 0, [0.5, 0.5, 0.13], -1]] as const).map(([t, l, fore, at, side]) => ({ t: I[t], k: I[l], o: -1, up: fore ? [I.h, I.c] : [I.h], A: 0.36, B: 0.36, low: 0.04, toe: 0, side, at: [...at] as [number, number, number] }));
    this.foot = this.legs.map(() => ({ on: false, x: 0, z: 0, yaw: 0, s: 1, fx: 0, fz: 0, fy: 0, h: 0, hx: 0, hy: 0, hz: 0, rx: 0, ry: 0, rz: 0, wx: 0, wz: 0, gw: 0, up: 0, tw: 0, lean: 0 }));
    this.scale = look.scale ?? 1; this.height = (k === 'human' ? 1.85 : k === 'wisp' ? 1.7 : 1.35) * this.scale;
    this.pitch.add(this.mesh); this.unit = this.scale * (B && B.leg[0] > 0.43 ? 0.972 : 1); this.pitch.scale.setScalar(this.unit); this.group.add(this.pitch);
  }
  setWeapon(w: WeaponLook | null) {
    for (const m of [this.weapon, this.off]) if (m) { m.removeFromParent(); this.inks = this.inks.filter(q => q.parent !== m); } this.weapon = this.off = undefined; this.string = this.nock = undefined; this.wt = w?.type ?? 'none'; if (!w || !this.human) return;
    const mk = (off: boolean, bone: string) => { const g = weaponGeo(this.mark && bone === 'wR' && w.type === 'gauntlets' ? { ...w, short: true } : w, off), m = new THREE.Mesh(g, this.lamp ?? WMAT), l = new THREE.Mesh(g, this.lamp ? WNEAR : WLINE); if (this.lamp) l.renderOrder = 5; m.add(l); this.inks.push(l); m.position.set(0, w.type === 'gauntlets' ? 0 : -0.06, 0); m.castShadow = true; this.bones[this.I[bone]].add(m); return m; };
    if (w.type === 'bow') { this.off = mk(true, 'wL'); this.string = new THREE.Line(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute([0, 0.72, -0.2, 0, 0, -0.2, 0, -0.72, -0.2], 3)), STRING); this.string.frustumCulled = false; this.nock = new THREE.Mesh(arrowGeo(w.glow), WMAT); this.nock.add(new THREE.Mesh(this.nock.geometry, WLINE)); this.nock.visible = false; this.off.add(this.string, this.nock); } else { this.weapon = mk(false, 'wR'); if (w.type === 'daggers' || w.type === 'gauntlets') this.off = mk(false, 'wL'); if (w.type === 'sword' && w.shield !== undefined) { this.off = mk(true, 'wL'); this.off.position.y = 0.1; } }
  }
  /** World positions of blade base and tip, for trails. */
  head(v: THREE.Vector3) { this.bones[this.I.n ?? 0].getWorldPosition(v); }
  tip(a: THREE.Vector3, b: THREE.Vector3) { const m = this.weapon ?? null; if (!m) { this.bones[this.I.wR ?? 0].getWorldPosition(b); a.copy(b); a.y += 0.12; return; } const L = this.wt === 'none' ? 0.3 : WLEN[this.wt as WeaponType]; m.localToWorld(a.set(0, 0, L * 0.35)); m.localToWorld(b.set(0, 0, L)); }
  private lamp: THREE.ShaderMaterial | null = null;
  /** Turns somebody, and whatever they carry, into a figure of light. `u.uSee` then fades them, from 0 to 1. There is no way back. */
  spirit(c: number) {
    if (!this.lamp) { this.lamp = lit(toonMat()); for (const k in this.u) this.lamp.uniforms[k] = this.u[k]; lit(this.mat); if (this.face) lit(this.face.material as THREE.ShaderMaterial); this.line.material = NEAR; this.line.renderOrder = 5; for (const m of [this.weapon, this.off]) m?.traverse(o => { const q = o as THREE.Mesh; if (q.isMesh) { const w = q.material === WLINE; q.material = w ? WNEAR : this.lamp!; q.renderOrder = w ? 5 : 0; } }); }
    this.u.uRim.value.set(c);
  }
  /** How brightly the Mantle burns, from 0 at rest to 1, and in what colour. */
  surge(k: number, c?: number) { this.mark?.blaze(k, c); }
  /** Where the Mantle is, for sparks and light. */
  markPos(v: THREE.Vector3) { return this.mark ? this.mark.flare.getWorldPosition(v) : this.handPos(v); }
  handPos(v: THREE.Vector3) { return this.bones[this.I.wL ?? this.I.n ?? 0].getWorldPosition(v); }
  /** Between the hip joints. */
  hips(v: THREE.Vector3) { return this.bones[this.I.h ?? 0].getWorldPosition(v); }
  /** Look at a place, or at nothing in particular. */
  see(x?: number, y = 0, z = 0) { this.gaze = x === undefined ? null : this.gz.set(x, y, z); }
  /** Another jump in the air starts the movement afresh. */
  cutAir() { this.cut = true; }
  play(name: string) { this.clip = name; this.ct = 0; this.wind = 0; this.cut = true; }

  private set(p: Pose, w = 1) {
    const T = this.tgt, n = this.bones.length * 3;
    for (const k in p) { const v = p[k]; if (k === 'sp' || k === 'fl') continue; const q = k === 'hp' ? n : this.I[k] * 3; if (q !== q) continue; T[q] = lerp(T[q], v[0], w); T[q + 1] = lerp(T[q + 1], v[1], w); T[q + 2] = lerp(T[q + 2], v[2], w); }
  }
  /** What the last blows are still doing to the trunk, on top of everything else: a spring in each direction, seen from the body itself. */
  private jolt = { f: 0, vf: 0, s: 0, vs: 0 };
  kick(f: number, s: number) { const J = this.jolt; J.vf = clamp(J.vf + f * 9, -11, 11); J.vs = clamp(J.vs + s * 9, -11, 11); }
  private recoil(T: Float32Array, dt: number) {
    const J = this.jolt; if (!J.f && !J.s && !J.vf && !J.vs) return; for (let k = Math.ceil(dt / 0.012), h = dt / k; k > 0; k--) { J.vf += (-240 * J.f - 19 * J.vf) * h; J.f += J.vf * h; J.vs += (-240 * J.s - 19 * J.vs) * h; J.s += J.vs * h; } if (Math.abs(J.f) + Math.abs(J.s) + Math.abs(J.vf) * 0.05 + Math.abs(J.vs) * 0.05 < 0.002) J.f = J.s = J.vf = J.vs = 0;
    const I = this.I, n = this.bones.length * 3, add = (b: string, k: number) => { const q = I[b]; if (q === undefined) return; T[q * 3] -= J.f * k; T[q * 3 + 2] += J.s * k; }; add('s', 0.45); add('c', 1); add(this.human ? 'n' : 'nk', this.human ? -0.55 : 1.1); add('h', this.human ? 0.12 : 0.3); T[n + 2] -= J.f * 0.16; T[n] -= J.s * 0.16;
  }
  /** Advance the figure. Where the body should be is worked out afresh every time; when that changes suddenly, because a blow began
   *  or a foot left the ground, the difference is carried over and dies away, so that one movement always grows out of the last. */
  update(dt: number, o: Going) {
    const T = this.tgt, C = this.cur, L = this.last, V = this.vel, n = this.bones.length * 3, t = (this.seed += dt), I = this.I, gp = this.group.position; T.fill(0); dt = Math.max(dt, 1e-5);
    const far = gp.distanceToSquared(Rig.eye), ink = far < Rig.ink * Rig.ink * Math.max(1, this.scale * this.scale); const gone = this.u.uDis.value; if (this.mark) { this.mark.update(dt, gone); this.mark.mesh.visible = gone < 0.98 && far < 1600 * Math.max(1, this.scale); } for (const l of this.inks) l.visible = this.lamp ? this.u.uSee.value < 0.97 : ink && gone <= 0 && this.u.uSee.value < 0.05; const big = Math.max(1, this.scale * this.scale), lw = this.hero ? 0 : far > (Rig.near * (this.lod === 2 ? 1 : 1.15)) ** 2 * big ? 2 : far > (Rig.close * (this.lod ? 1 : 1.25)) ** 2 * big ? 1 : 0; if (lw !== this.lod) { if (this.body(lw)) this.lod = lw; else if (this.lod === 3 && this.body(2)) this.lod = 2; } else if (lw === 1 && far < (Rig.close * 1.9) ** 2 * big) this.want(0); this.mesh.castShadow = far < (Rig.near * 1.6) ** 2 * Math.max(1, this.scale * this.scale); const arms = this.lamp ? this.u.uSee.value < 0.97 : gone < 0.5 && this.u.uSee.value < 0.4; if (this.weapon) this.weapon.visible = arms; if (this.off) this.off.visible = arms;
    if ((gp.x - this.at.x) ** 2 + (gp.z - this.at.z) ** 2 > 9) this.fresh = true; this.at.copy(gp); this.acc += (clamp((o.sp - this.psp) / dt, -22, 22) - this.acc) * damp(9, dt); this.psp = o.sp; const v = o.sp / this.unit, vs = this.vs = this.fresh ? v : this.vs + (v - this.vs) * damp(v > this.vs ? 15 : 8.5, dt);
    // What is going on
    const clip = this.clip, c = this.human ? CLIPS[clip] ?? REACT[clip] : BCLIPS[BMAP[clip] ?? clip] ?? BREACT[clip], act = !!(clip && c), hurt = act && (HURT.has(clip) || !!REACT[clip]), calm = act && CALM.has(clip), blow = act && !hurt && !calm, held = !act && this.hold && this.human && HOLD[this.hold] ? this.hold : '', wisp = this.look.kind === 'wisp', walks = o.ground && !this.look.float && !wisp;
    const go = +(walks && !STILL.has(held) && v > (this.going ? 0.12 : 0.25) && (!act || (!hurt && clip !== 'death' && (calm ? v > 1 && this.ct > 0.68 : !!o.walk)))); if (go > 0 && !this.going) { this.lead = !this.lead; this.phase = 6.2832 * (this.lead ? 0.62 : 0.12); this.twist.a = this.twist.v = 0; } this.going = go > 0; this.flag = 0; const G = go ? this.heading(v, vs, o, dt) : null, amp = this.human ? go : go * soft(clamp(vs / 1.1));
    if (this.human) this.humanBase(o, t, dt, vs, amp); else if (wisp && this.look.post) { /* it stands there */ } else if (wisp) { T[n + 1] = Math.sin(t * 2) * 0.12; T[I.r1 * 3 + 1] = t * 1.8; T[I.r2 * 3] = t * 2.3; } else this.beastBase(o, t, dt, vs, amp);
    if (act) { lay(moveOf(c, I, n), this.ct, T, n, blow, this.wind, 1 - go); const sh = SHAKE[clip]; if (sh) { const e = sh * clamp((0.62 - this.ct) * 9); for (let i = 0; i < n; i += 3) if (i) { T[i] += Math.sin(t * 61 + i * 1.7) * e; T[i + 2] += Math.sin(t * 53 + i * 2.9) * e * 0.7; } T[n] += Math.sin(t * 57) * e * 0.12; } } else if (held && held !== 'talk') { this.set(HOLD[held]); if (held === 'work') T[I.aR * 3] += Math.sin(t * 5) * 0.4; }
    if (!act && !o.combat && this.human && (this.talks || held === 'talk') && held !== 'down' && held !== 'slump' && held !== 'block') this.talk(t, dt);
    if (this.human && (blow || (!act && (o.combat || held === 'block'))) && clip !== 'shoot') { const q = I.n * 3; T[q + 1] -= 0.8 * (T[I.h * 3 + 1] + T[I.s * 3 + 1] + T[I.c * 3 + 1]); T[q] -= 0.6 * Math.max(0, T[I.h * 3] + T[I.s * 3] + T[I.c * 3]) * (act ? 1 : 0.5); }
    this.recoil(T, dt); if (this.human) this.regard(T, dt, !act && !STILL.has(held)); if (G) this.stride(T, G, vs, o, dt, act && !calm);
    // Join it to what the body was doing a moment ago
    const mode = +o.ground | (o.combat ? 2 : 0) | (this.rev ? 8 : 0) | (go > 0 ? 16 : 0) | (this.flag << 5), m = this.human ? I.p1 * 3 : n; let fresh = this.fresh;
    if (this.cut || clip !== this.was || held !== this.wasHeld || mode !== this.mode) {
      const k = act ? (hurt ? (clip === 'death' ? 0.07 : 0.026) : calm ? (go ? 0.06 : 0.036) : 0.04) : held ? (held === 'block' ? 0.026 : 0.12) : this.was ? 0.075 : (mode ^ this.mode) & 16 ? 0.07 : (mode ^ this.mode) & 1 ? 0.045 : 0.085; this.half = k; for (let i = 0; i < n + 3; i++) { if (i >= m && i < n) continue; this.off_[i] = L[i] - T[i]; this.offV[i] = clamp(V[i], -26, 26); } let f = L[n + 4] - T[n + 4]; f -= Math.round(f / 6.2832) * 6.2832; this.off_[n + 4] = f; this.offV[n + 4] = clamp(V[n + 4], -18, 18);
    }
    this.cut = false; this.was = clip; this.wasHeld = held; this.mode = mode; if (fresh) { this.off_.fill(0); this.offV.fill(0); }
    for (let i = 0; i < n + 5; i++) { const x = this.off_[i], xv = this.offV[i]; if (!x && !xv) { C[i] = T[i]; continue; } const y = 1.3863 / (this.half * this.lag[i]), j = xv + x * y, e = Math.exp(-y * dt), p = e * (x + j * dt), q = e * (xv - j * y * dt); if (Math.abs(p) < 1e-4 && Math.abs(q) < 1e-3) this.off_[i] = this.offV[i] = 0; else { this.off_[i] = p; this.offV[i] = q; } C[i] = T[i] + p; }
    for (let i = 0; i < n + 5; i++) { V[i] = fresh ? 0 : (C[i] - L[i]) / dt; L[i] = C[i]; } // what comes after this only finds the ground, and starts afresh every time
    // Which way the body faces follows the way it is meant to face, without ever jerking round
    let d = this.group.rotation.y + T[n + 3] - this.aim; d -= Math.round(d / 6.2832) * 6.2832; this.aim += d; if (fresh || !o.feet) { this.vy = this.aim; this.vyv = fresh ? 0 /* put there, and not turned */ : d / dt; } else { const w = T[n + 3] ? 58 : 30, x = this.vy - this.aim, j = this.vyv + x * w, e = Math.exp(-w * dt); this.vy = this.aim + e * (x + j * dt); this.vyv = e * (this.vyv - j * w * dt); } this.turn += (clamp(T[n + 3] ? 0 : this.vyv, -7, 7) - this.turn) * damp(16, dt);
    if (this.human) { const want = walks && go < 0.5 && !calm && clip !== 'death' && held !== 'sit' && held !== 'slump' ? 1 : 0; this.pl = fresh ? want : this.pl + (want - this.pl) * damp(18, dt); if (this.pl > 0.01) this.plant(n, act || !!held); }
    if (o.ground && this.air) { this.dip.v -= clamp(0.7 + this.fall * 0.16, 0, 2.4); this.squash.v -= 0.9; } if (!o.ground) this.fall = Math.max(0, -o.vy); this.air = !o.ground; const dip = spring(this.dip, 0, 190, 20, dt);
    if (o.feet && this.lod < 2 && this.legs.length && walks && !C[n + 4] && clip !== 'death' && this.hold !== 'ride') this.feet(dt, n, this.human ? this.pl : 1 - go, go, dip, act); else for (const f of this.foot) f.on = false;
    if (this.human) this.loose(o, t, dt);
    this.fresh = false;
    for (let i = 0; i < this.bones.length; i++) { const b = this.bones[i], q = i * 3; b.rotation.set(C[q], C[q + 1], C[q + 2]); }
    const b0 = this.bones[0], r = this.rest[0]; b0.position.set(r[0] + C[n], r[1] + C[n + 1], r[2] + C[n + 2]);
    this.mesh.rotation.y = this.vy - this.group.rotation.y; const fl = C[n + 4]; this.mesh.rotation.x = fl; const hy = 0.62, tk = clamp(-C[n + 1] / 0.4), hz = 0.2 * tk, cf = Math.cos(fl), sf = Math.sin(fl); this.mesh.position.set(0, hy - hy * cf + hz * sf - 0.1 * tk, hz - hy * sf - hz * cf); if (!fl) this.mesh.position.set(0, 0, 0);
    if (this.look.float) this.mesh.position.y += 0.25 + Math.sin(t * 1.8) * 0.08;
    const g2 = GRIP2[this.wt as WeaponType]; if (g2 !== undefined && this.weapon) { const want = act ? !LETGO.has(clip) && !hurt : held === 'block' || (!held && o.combat && o.ground); this.ik += ((want ? 1 : 0) - this.ik) * damp(16, dt); if (this.ik > 0.02) this.secondHand(g2); } if (this.string) this.drawBow(); if (this.human) this.idleHand(o, act, dt);
    // A little give in the body: it sinks on landing and stretches into a blow
    const hot = blow && this.ct > (c[0][0] || 0) && this.ct < (c[1]?.[0] ?? 1); if (hot && !this.struck) this.squash.v += 1.0; this.struck = hot; const sq = spring(this.squash, 0, 420, 22, dt) + 1; this.pitch.scale.set(this.unit * (2 - sq), this.unit * sq, this.unit * (2 - sq));
    if (this.face) { this.mien(far < 3600); this.blinkT -= dt; if (this.blinkT < -0.11) this.blinkT = 1.6 + Math.random() * 3.6; const F = this.fr, bad = hurt || held === 'down', hit = blow || held === 'block';
      // A mouth opens and shuts four or five times a second, and closes between words
      this.lipT -= dt; if (!this.says) this.lip = LIP.calm; else if (this.lipT < 0) { this.lip = this.lip === LIP.calm || Math.random() > 0.3 ? [LIP.a, LIP.e, LIP.o, LIP.m, LIP.e][Math.floor(Math.random() * 5)] : LIP.calm; this.lipT = 0.075 + Math.random() * 0.085; }
      F.x = bad ? EYE.hurt : hit ? EYE.fight : this.blinkT < 0 ? EYE.shut : EYE.calm; F.y = bad ? LIP.hurt : hit ? LIP.fight : this.lip; }
  }
  /** Puts the right face on: a fine one close by, a plain one further off. Until it is painted, whatever there was stays. */
  private mien(near: boolean) {
    const m = this.face!; m.visible = near && !!this.paint; if (!near) return; const px = (this.hero || this.lod === 0) && !this.draft && !this.posed ? Rig.face[1] : Rig.face[0]; if (px === this.px) return;
    const f = mien(this.fk, this.look, px, this.hero || this.posed); if (!f) { if (!this.paint && px !== Rig.face[0]) mien(this.fk, this.look, Rig.face[0], false); return; } if (this.paint) this.paint.worn--; f.worn++; this.paint = f; this.px = px; m.geometry = f.geo; (m.material as THREE.ShaderMaterial).uniforms.uMap.value = f.map; this.fr.z = f.top; m.visible = true;
  }
  /** Hands that go with what is being said: one gesture grows into the next, never twice the same in a row. */
  private talk(t: number, dt: number) {
    this.sayT -= dt; if (this.sayT < 0) { const n = this.wt === 'none' || this.wt === 'gauntlets' ? TALK.length : 3; this.say = (this.say + 1 + Math.floor(Math.random() * (n - 1))) % n; this.sayT = 1 + Math.random() * 1.5; } this.flag |= (this.say + 1) << 3; this.set(TALK[this.say]);
    const T = this.tgt, I = this.I, w = Math.sin(t * 3.3) * 0.5 + Math.sin(t * 5.1) * 0.5; if (TALK[this.say].fR) T[I.fR * 3] += w * 0.09; if (TALK[this.say].fL) T[I.fL * 3] -= w * 0.09; T[I.n * 3] += Math.sin(t * 2.6) * 0.05 + w * 0.02; T[I.n * 3 + 1] += Math.sin(t * 1.1) * 0.06; T[I.c * 3 + 1] += Math.sin(t * 0.9) * 0.03; /* A shield in front of the face is no way to talk to anybody. */ if (this.off && this.wt === 'sword') for (const b of [I.aL, I.fL]) for (let k = 0; k < 3; k++) T[b * 3 + k] *= 0.3;
  }
  /** Look at somebody: mostly with the head, a little with the chest, and not at all once they are behind. */
  private regard(T: Float32Array, dt: number, can: boolean) {
    let y = 0, x = 0; const g = this.gaze, I = this.I; if (g && can) { const p = this.group.position, dx = g.x - p.x, dz = g.z - p.z, dd = Math.hypot(dx, dz); if (dd > 0.4 && dd < 22) { let a = Math.atan2(dx, dz) - this.vy - T[1] - T[I.s * 3 + 1] - T[I.c * 3 + 1]; a -= Math.round(a / 6.2832) * 6.2832; const k = 1 - soft(clamp((Math.abs(a) - 1.5) / 0.6)); y = clamp(a, -1.15, 1.15) * k; x = clamp(-Math.atan2(g.y - p.y - this.height * 0.88, dd), -0.4, 0.35) * k; } }
    const Y = ease2(this.gy, y, 9, dt), X = ease2(this.gx, x, 9, dt); T[I.n * 3 + 1] += Y * 0.78; T[I.c * 3 + 1] += Y * 0.14; T[I.n * 3] += X;
  }

  /* ---------- Legs ---------- */
  /** Where the end of a chain of bones is: its rotation goes to `M` and its place to `P`. */
  private chain(X: Float32Array, up: number[]) {
    const n = this.bones.length * 3; M[0] = M[4] = M[8] = 1; M[1] = M[2] = M[3] = M[5] = M[6] = M[7] = 0; P[0] = P[1] = P[2] = 0;
    for (const b of up) { const r = this.rest[b], x = r[0] + (b ? 0 : X[n]), y = r[1] + (b ? 0 : X[n + 1]), z = r[2] + (b ? 0 : X[n + 2]); for (let i = 0; i < 3; i++) P[i] += M[i * 3] * x + M[i * 3 + 1] * y + M[i * 3 + 2] * z; turnBy(M, X[b * 3], X[b * 3 + 1], X[b * 3 + 2]); }
  }
  /** Bend a leg so that the ankle comes to a point. Gives back how far the shin leans. */
  private bend(X: Float32Array, L: Leg, x: number, y: number, z: number, w: number) {
    this.chain(X, L.up); const r = this.rest[L.t], { A, B } = L; x -= P[0] + M[0] * r[0] + M[1] * r[1] + M[2] * r[2]; y -= P[1] + M[3] * r[0] + M[4] * r[1] + M[5] * r[2]; z -= P[2] + M[6] * r[0] + M[7] * r[1] + M[8] * r[2];
    let lx = M[0] * x + M[3] * y + M[6] * z, ly = M[1] * x + M[4] * y + M[7] * z, lz = M[2] * x + M[5] * y + M[8] * z; const len = Math.hypot(lx, ly, lz) || 1, D = clamp(len, Math.abs(A - B) + 0.12, (A + B) * 0.9985), s = D / len; lx *= s; ly *= s; lz *= s;
    const k = Math.acos(clamp((D * D - A * A - B * B) / (2 * A * B), -1, 1)), a = A + B * Math.cos(k), b = B * Math.sin(k), side = Math.asin(clamp(lx / Math.max(0.1, a), -0.9, 0.9)), th = Math.atan2(-lz, -ly) - Math.atan2(b, a * Math.cos(side)), q = L.t * 3, j = L.k * 3;
    X[q] = lerp(X[q], th, w); X[q + 1] = lerp(X[q + 1], 0, w); X[q + 2] = lerp(X[q + 2], side, w); X[j] = lerp(X[j], k, w); X[j + 1] = lerp(X[j + 1], 0, w); X[j + 2] = lerp(X[j + 2], 0, w); let lean = X[q] + X[j]; for (const u of L.up) lean += X[u * 3]; return lean;
  }
  /** Which way the figure is going, as seen from its own body, and how far through a stride it is. */
  private heading(real: number, v: number, o: Going, dt: number): Gait {
    let mx = 0, mz = 1; if (o.vx !== undefined && o.sp > 0.05) { const c = Math.cos(this.vy), s = Math.sin(this.vy); mx = (o.vx * c - o.vz! * s) / o.sp; mz = (o.vx * s + o.vz! * c) / o.sp; } const k = this.fresh || v < 0.4 ? 1 : damp(15, dt); this.mx += (mx - this.mx) * k; this.mz += (mz - this.mz) * k;
    this.rev = Math.abs(Math.atan2(this.mx, this.mz)) > (this.rev ? 1.7 : 2.05); const G = gait(v, this.legs[0].A + this.legs[0].B, !this.human); this.phase += dt * G.rate * clamp(real / Math.max(v, 0.05), 0, 2) * 6.2832; return G;
  }
  /** Put the feet where a walk, a run or a sidestep needs them. While a foot is down it goes back exactly as fast as the body goes forward, so it does not slide. */
  private stride(T: Float32Array, G: Gait, v: number, o: Going, dt: number, act: boolean) {
    const n = this.bones.length * 3, I = this.I, H = this.human, run = clamp((v - 2.2) / 3), mx = this.mx, mz = this.mz, r = Math.atan2(mx, mz), size = Math.min(1, Math.hypot(mx, mz)), p = this.phase / 6.2832, w = 1;
    // The hips turn into the path and the back turns the other way, so that the eyes stay where they were
    if (H) { const low = act ? 0 : clamp((this.rev ? r - Math.sign(r) * Math.PI : r) * 0.62, -1, 1) * size - (this.hold ? HOLD[this.hold]?.h?.[1] ?? 0 : o.combat ? GUARD[this.wt]?.h?.[1] ?? 0 : 0), d = ease2(this.twist, low, 17, dt); T[1] += d; T[I.s * 3 + 1] -= d * 0.42; T[I.c * 3 + 1] -= d * 0.58; }
    const face = H ? T[1] : 0, fx = Math.sin(face), fz = Math.cos(face), sp = v * size, drive = -sp * ((1 - G.down) / G.rate) * (H ? 0.8 : 0.6), blend = clamp((v - 2) / 1.4), dash = clamp((v - 4.4) / 1.6);
    const put = (L: Leg, side: number, q: number) => { const s = (G.front - q) * G.len, land = this.rev ? 0.3 : G.land, off = this.rev ? 0.25 : G.off, up = H ? (q < 0.18 ? land * (1 - soft(q / 0.18)) : off * soft(clamp((q - lerp(0.52, 0.34, run)) / lerp(0.48, 0.66, run))) ** 1.15) : 0, c = Math.cos(up), n0 = Math.sin(up), /* the foot rolls over its heel as it lands and over its ball as it leaves */ along = !H ? 0 : up < 0 ? -L.toe - HEEL + HEEL * c + L.low * n0 : -L.toe * c + L.low * n0; S1[0] = side * fz + mx * s + fx * along; S1[1] = L.low * c + (up < 0 ? -HEEL : L.toe) * n0; S1[2] = -side * fx + mz * s + fz * along + (H ? 0 : this.home(L)); return up; };
    for (const L of this.legs) {
      const ph = p + (H ? L.at[0] : lerp(lerp(L.at[0], L.at[1], blend), L.at[2], dash)), f = ph - Math.floor(ph), side = H ? this.rest[L.t][0] * lerp(1.12, this.look.fem ? 0.36 : 0.5, run) : this.rest[L.t][0]; let x, y, z, a, air = 0;
      if (f < G.down) { a = put(L, side, f / G.down); [x, y, z] = S1; }
      else { const u = (f - G.down) / (1 - G.down), a0 = put(L, side, 1), x0 = S1[0], y0 = S1[1], z0 = S1[2], a1 = put(L, side, 0), e = soft(u); x = herm(x0, S1[0], drive * mx, drive * mx, u); z = herm(z0, S1[2], drive * mz, drive * mz, u); y = lerp(y0, S1[1], e) + G.lift * hump(u, G.peak); a = lerp(a0, a1, e); air = Math.sin(u * Math.PI) ** 0.7; }
      const lean = this.bend(T, L, x, y, z, w); if (L.o >= 0) { const q = L.o * 3; T[q] = lerp(T[q], lerp(clamp(a - lean, -0.7, 1.1), 0.42, air), w); T[q + 1] = lerp(T[q + 1], 0.07 * L.side, w); T[q + 2] = lerp(T[q + 2], -T[2] - T[L.t * 3 + 2], w); }
    }
    void n;
  }
  /** How far in front of the hips a leg stands when nothing is moving. */
  private home(L: Leg) { let z = this.rest[L.t][2]; for (const b of L.up) z += this.rest[b][2]; return z; }
  /** Settle the hips so that both feet stand on the ground, whatever the legs are doing. */
  private plant(n: number, strong: boolean) {
    const C = this.cur, I = this.I, w = this.pl, [A, B] = this.leg, z = (q: number) => Math.cos(C[q + 2] + C[2]), H = C[0], len = (t: number, k: number) => { const a = H + C[t] + C[k]; return Math.max((A * Math.cos(H + C[t]) + B * Math.cos(a)) * z(t) + 0.14 * Math.sin(Math.max(0, a - 0.5)), A * Math.cos(H + C[t]) * z(t) - 0.01); }, tl = I.tL * 3, kl = I.kL * 3, tr = I.tR * 3, kr = I.kR * 3, a = len(tl, kl), b = len(tr, kr), lo = Math.min(a, b), hi = Math.max(a, b), use = lerp(lo, hi, soft(clamp((hi - lo - 0.16) / 0.1)));
    for (const [t, k, o, l] of [[tl, kl, I.oL * 3, a], [tr, kr, I.oR * 3, b]]) { if (l > use + 0.004) { const c = (use / Math.max(0.5, z(t)) - A * Math.cos(H + C[t])) / B; if (c < 1 && c > -0.2) C[k] = lerp(C[k], Math.max(0, Math.acos(c) - H - C[t]), w); } if (l > use - 0.2) C[o] = lerp(C[o], clamp(-(H + C[t] + C[k]), -0.5, 0.8), w); }
    const up = strong ? Math.max(0, C[n + 1]) : 0; C[n + 1] = lerp(C[n + 1], use - A - B + up, w);
  }
  /** Feet stay where they were put down. When the body has moved or turned too far for that, one of them takes a step; on a slope each finds its own height. */
  private feet(dt: number, n: number, hold: number, go: number, dip: number, act: boolean) {
    const C = this.cur, U = this.unit, g = this.group.position, c = Math.cos(this.vy), s = Math.sin(this.vy), F = this.foot, N = this.legs.length, near = Rig.ground, deep = act ? 0.09 : 0.32, yaw = this.vy + C[1]; let low = 0, most = 1, step = -1;
    // Where the pose wants each foot, and how badly it needs to get there
    for (let i = 0; i < N; i++) {
      const L = this.legs[i], f = F[i], q = L.t * 3, j = L.k * 3, r = this.rest[L.t]; this.chain(C, L.up); for (let a = 0; a < 3; a++) P[a] += M[a * 3] * r[0] + M[a * 3 + 1] * r[1] + M[a * 3 + 2] * r[2]; f.hx = P[0]; f.hy = P[1]; f.hz = P[2]; turnBy(M, C[q], C[q + 1], C[q + 2]); for (let a = 0; a < 3; a++) P[a] -= M[a * 3 + 1] * L.A; turnBy(M, C[j], C[j + 1], C[j + 2]); for (let a = 0; a < 3; a++) P[a] -= M[a * 3 + 1] * L.B; f.lean = C[q] + C[j]; for (const u of L.up) f.lean += C[u * 3];
      f.rx = P[0]; f.ry = P[1]; f.rz = P[2]; f.gw = 1 - soft(clamp((P[1] - L.low - 0.07) / 0.13)); f.wx = g.x + (P[0] * c + P[2] * s) * U; f.wz = g.z + (P[2] * c - P[0] * s) * U; if (hold < 0.02 || f.gw < 0.05) { f.on = false; continue; }
      const e = Math.hypot(f.wx - f.x, f.wz - f.z) / U; if (!f.on || e > 1.1) { f.on = true; f.x = f.wx; f.z = f.wz; f.yaw = yaw; f.s = 1; } else if (f.s >= 1) { const need = Math.max(e / (act ? 0.045 : 0.075), Math.abs(((yaw - f.yaw + 9.4248) % 6.2832) - 3.1416) / 0.42); let free = true; for (let a = 0; a < N; a++) if (a !== i && F[a].on && F[a].s < 0.7 && (N < 4 || a % 2 !== i % 2)) free = false; if (free && need > most) { most = need; step = i; } }
    }
    if (step >= 0) for (let i = 0; i < N; i++) if (i === step || (N > 2 && i === 3 - step && F[i].on && F[i].s >= 1)) { const f = F[i]; f.s = 0; f.fx = f.x; f.fz = f.z; f.fy = f.yaw; }
    for (let i = 0; i < N; i++) {
      const L = this.legs[i], f = F[i], px = f.rx, pz = f.rz; let x = f.wx, z = f.wz; f.up = 0; f.tw = 0;
      if (f.on) {
        if (f.s < 1) { const e = Math.hypot(f.wx - f.fx, f.wz - f.fz) / U; f.s = Math.min(1, f.s + dt / (act ? 0.13 : lerp(0.27, 0.19, clamp((e - 0.1) * 4)))); const k = soft(f.s); x = lerp(f.fx, f.wx, k); z = lerp(f.fz, f.wz, k); f.up = Math.sin(f.s * Math.PI) * clamp(0.03 + e * 0.12, 0, 0.09); f.yaw = f.fy + (yaw - f.fy) * k; f.x = x; f.z = z; } else { x = f.x; z = f.z; }
        const k = hold * f.gw; x = lerp(f.wx, x, k); z = lerp(f.wz, z, k); f.up *= k; f.tw = clamp(((f.yaw - yaw + 9.4248) % 6.2832) - 3.1416, -0.7, 0.7) * k;
      }
      const h = near ? clamp((near(x, z) - g.y) / U, -0.42, 0.42) : 0; f.h = f.on || go > 0 ? f.h + (h - f.h) * damp(go > 0.5 ? 26 : 34, dt) : h; const dx = (x - g.x) / U, dz = (z - g.z) / U; f.rx = dx * c - dz * s; f.rz = dx * s + dz * c; f.ry += f.h * Math.max(f.gw, go) + f.up; if (f.gw <= 0.3) continue;
      // A leg is only so long: past that the foot is dragged along instead of pulling the whole body down
      const R = (L.A + L.B) * 0.997, d = Math.hypot(f.rx - f.hx, f.rz - f.hz), m = Math.max(Math.sqrt(Math.max(0, R * R - (f.hy - deep - f.ry) ** 2)), Math.hypot(px - f.hx, pz - f.hz)); if (d > m) { const k = m / d; f.rx = f.hx + (f.rx - f.hx) * k; f.rz = f.hz + (f.rz - f.hz) * k; if (f.on && f.s >= 1) { f.x = g.x + (f.rx * c + f.rz * s) * U; f.z = g.z + (f.rz * c - f.rx * s) * U; } }
      low = Math.min(low, Math.sqrt(Math.max(0.05, R * R - (f.rx - f.hx) ** 2 - (f.rz - f.hz) ** 2)) - (f.hy - f.ry));
    }
    this.sink += (Math.max(-deep, low) - this.sink) * damp(low < this.sink ? 26 : 12, dt); C[n + 1] += this.sink + dip * hold;
    for (let i = 0; i < N; i++) { const L = this.legs[i], f = F[i], was = f.lean, is = this.bend(C, L, f.rx, f.ry, f.rz, 1); if (L.o >= 0) { C[L.o * 3] = clamp(C[L.o * 3] + was - is, -0.8, 1.2); C[L.o * 3 + 1] += f.tw; } }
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
  private idleHand(o: any, act: boolean, dt: number) { const on = !act && !this.hold && !this.talks && !o.combat && o.ground && o.sp < 0.4 && (this.ges === 'hip' || this.ges === 'nape') && !this.look.robe; this.hip = ease2(this.hand, on ? 1 : 0, on ? 8 : 15, dt); if (on && this.hip < 0.1) this.nape = this.ges === 'nape'; if (this.hip < 0.02) return; if (this.nape) { v1.set(0.045, 0.27, -0.11); v4.set(0.9, 0.35, -0.1); v3.set(-1, 0, 0); } else { v1.set(this.look.fem ? 0.155 : 0.16, -0.215, 0.0); v4.set(0.9, 0.05, -0.55); v3.set(0, -0.4, 1); } this.reach('L', v1, v3, v4, this.hip); }
  /** What the body does when it has nothing else to do: stand and breathe, walk, run, fall. */
  private humanBase(o: Going, t: number, dt: number, v: number, w: number) {
    const G = o.combat ? GUARD[this.wt] ?? GUARD.none : GUARD.none, br = Math.sin(t * 1.9), T = this.tgt, I = this.I, n = this.bones.length * 3, wt = this.wt, armed = wt !== 'none' && wt !== 'gauntlets', fem = !!this.look.fem, add = (b: string, x: number, y = 0, z = 0) => { const q = I[b] * 3; T[q] += x; T[q + 1] += y; T[q + 2] += z; };
    this.set(G); if (!o.combat && armed) { T[I.aR * 3] = -0.1; T[I.fR * 3] = -0.45; T[I.wR * 3] = wt === 'staff' || wt === 'spear' ? -0.75 : 1.0; if (HEAVY.has(wt) && o.sp < 4.6 && !this.hold) { this.flag |= 1; const q = I.aR * 3; T[q] = -0.5; T[q + 1] = -0.12; T[q + 2] = -0.34; T[I.fR * 3] = -2.3; T[I.wR * 3] = wt === 'scythe' ? -0.12 : 0.02; } if (wt === 'bow') { T[I.fL * 3] = -0.4; T[I.wL * 3] = 0.2; } }
    // Breathing, and weight moving from foot to foot
    const still = 1 - soft(clamp(v / 0.9)); add('c', br * 0.024); add('s', -br * 0.008); { const w = br * 0.02 + 0.03 + (o.combat ? 0 : this.clear); add('aR', 0, 0, -w); add('aL', 0, 0, w); } if (!this.hold) { add('oL', 0, 0.2 * still); add('oR', 0, -0.2 * still); }
    if (o.combat) { const fists = wt === 'gauntlets', b = Math.sin(t * (fists ? 6.4 : 3.1)) * still * (fists ? 1.9 : 1), sway = Math.sin(t * 1.3 + this.blinkSeed) * still; if (fists) { add('aL', b * 0.05, 0, 0); add('aR', -b * 0.05, 0, 0); add('c', 0, Math.sin(t * 3.2) * 0.07 * still); } T[n] += sway * 0.018; T[n + 2] += b * 0.006; add('h', 0, sway * 0.03, -sway * 0.02); T[n + 1] += -0.03 * still + b * 0.012; add('tL', -0.04 * still - b * 0.02); add('tR', -0.04 * still - b * 0.02); add('kL', 0.08 * still + b * 0.035); add('kR', 0.08 * still + b * 0.035); }
    else if (!this.hold || this.hold === 'talk') { const s = Math.sin(t * 0.45 + this.blinkSeed) * 2.4, x = (s / Math.sqrt(1 + s * s)) * 1.08 * still, a = Math.abs(x); T[n] += x * 0.034; add('h', 0, 0, x * (fem ? 0.075 : 0.045)); add('s', 0, 0, -x * (fem ? 0.07 : 0.05)); add('c', 0, x * 0.05, -x * (fem ? 0.03 : 0.015)); add('tL', 0, 0, -x * 0.045 + 0.03); add('tR', 0, 0, -x * 0.045 - 0.03); const rl = (a + x) / 2, ll = (a - x) / 2; add('tR', -0.12 * rl); add('kR', 0.24 * rl); add('tL', -0.12 * ll); add('kL', 0.24 * ll); add('n', Math.sin(t * 0.31) * 0.05 * still + 0.05, (this.gaze ? 0.3 : 1) * Math.sin(t * 0.37 + this.blinkSeed) * 0.22 * still); /* chest up, shoulders back, feet apart */ add('c', -0.085, 0, 0); add('s', 0.02); add('aL', 0.1 * still, 0, 0.05); if (!HEAVY.has(wt)) add('aR', 0.08 * still, 0, -0.05); if (!fem) { add('tL', 0, 0, 0.035 * still); add('tR', 0, 0, -0.035 * still); }
      this.gesT -= dt; if (this.gesT < 0) { const free = !this.off || wt === 'daggers'; this.ges = this.ges ? '' : ['hip', 'roll', 'look', 'hip', 'nape'][Math.floor(Math.random() * 5)]; if (!free && (this.ges === 'hip' || this.ges === 'nape')) this.ges = 'look'; this.gesT = this.ges === 'hip' ? 6 + Math.random() * 7 : this.ges ? 2.2 : 3 + Math.random() * 8; }
      if (still > 0.5 && this.ges && !this.hold && !this.talks) { const q = clamp((2.2 - this.gesT) / 2.2); if (this.ges === 'roll') { const x = Math.sin(q * Math.PI) ** 2; add('n', x * 0.12, 0, Math.sin(q * 6.4) * 0.3 * x); add('aL', 0.2 * x, 0, 0.12 * x); add('aR', 0.2 * x, 0, -0.12 * x); add('c', -0.08 * x); } else if (this.ges === 'look') { const x = Math.sin(q * 6.2832) * Math.sin(q * Math.PI); add('n', -0.05, x * 0.75); add('c', 0, x * 0.16); } } }
    if (!o.ground) { this.set(AIR[0]); this.set(AIR[1], 1 - soft(clamp(o.vy / 5.5))); this.set(AIR[2], soft(clamp((-o.vy - 0.5) / 7))); return; }
    if (this.look.float) { const f = clamp(v / 4); add('c', f * 0.3); add('aL', -0.35 * f, 0, 0.1); add('aR', -0.35 * f, 0, -0.1); add('fL', -0.5 * f); return; }
    if (w <= 0) return;
    // The upper body of a walk or a run: it sinks onto each foot, sways over it, and turns against the legs
    const run = clamp((v - 2.2) / 3), spr = clamp((v - 7.4) / 2), ph = this.phase + dt * 6, G2 = gait(v, this.leg[0] + this.leg[1], false), dir = this.rev ? -1 : 1, mx = this.mx, mz = this.mz, mid = lerp(0.055, G2.down * 0.5, run), bob = Math.cos((ph / 6.2832 - mid) * 12.566), sway = Math.sin(ph - 0.3), hips = -Math.cos(ph + 0.55), Y = hips * lerp(0.1, 0.19, run) * w * dir, act = this.look.rock !== undefined ? 0.6 : 1;
    T[n + 1] += (lerp(-0.022, -0.045, run) - bob * lerp(0.017, 0.045, run) * act) * w; T[n] += sway * lerp(fem ? 0.024 : 0.028, 0.012, run) * w; add('h', (run * 0.09 + spr * 0.1) * mz, Y, -mx * 0.07 * run + clamp(-this.turn * 0.075, -0.32, 0.32) * run + sway * lerp(fem ? 0.085 : 0.045, 0.045, run) * w);
    add('s', (run * 0.1 + spr * 0.1) * mz, -Y * 0.95, -sway * lerp(fem ? 0.07 : 0.04, 0.03, run) * w); add('c', (run * 0.1 + spr * 0.12) * mz + clamp(this.acc * 0.012, -0.22, 0.16) - bob * 0.012 * w, -Y * lerp(0.9, 1.05, run) * (fem ? 1 : 1.15), -mx * 0.05 * run - sway * 0.02 * w); add('n', -run * 0.2 - spr * 0.24 + bob * 0.018 * w, Y * 0.9 + clamp(this.turn * 0.09, -0.4, 0.4));
    // Arms: pump when free, trail the blade when armed. The forearm folds as the arm comes forward, and a beat behind it
    const wave = (d: number) => Math.sin(ph + 1.25 - d) * dir, pump = (s: number, l: number, up: string, lo: string, sd: number) => { const x = s * lerp(0.4, 0.8, run), q = I[up] * 3; T[q] = lerp(T[q], x + 0.08 * run, w); T[q + 1] = lerp(T[q + 1], -sd * 0.12 * run * Math.max(0, -s), w); T[q + 2] = lerp(T[q + 2], sd * (0.11 + 0.1 * run), w); T[I[lo] * 3] = lerp(T[I[lo] * 3], -0.26 - run * 1.22 - (Math.sqrt(l * l + 0.05) - l) * lerp(0.2, 0.3, run), w); }, A = wave(0), B = wave(0.45);
    if (!o.combat) { if (!this.off || wt === 'daggers' || wt === 'bow' || run < 0.5) pump(A, B, 'aL', 'fL', 1); else pump(A * 0.45, B * 0.4, 'aL', 'fL', 1); if (!armed) pump(-A, -B, 'aR', 'fR', -1); else if (!(this.flag & 1)) { T[I.aR * 3] = lerp(T[I.aR * 3], -A * 0.35 * (1 - spr * 0.6) + 0.28 * run + spr * 0.35, w); add('aR', 0, 0, (-0.16 * run - spr * 0.12) * w); T[I.fR * 3] = lerp(T[I.fR * 3], -0.45 - run * 0.1 + B * 0.08, w); if (wt !== 'staff' && wt !== 'spear') T[I.wR * 3] = lerp(T[I.wR * 3], 1.0 + run * 0.75, w); } else add('aR', -A * 0.06 * w); }
    else if (run > 0.5 && !this.rev && mz > 0.6) { this.flag |= 2; const q = (run - 0.5) * 2; if (GRIP2[wt as WeaponType] === undefined) { if (wt !== 'sword' || !this.off) { T[I.aL * 3] = lerp(T[I.aL * 3], A * 0.78, q); T[I.fL * 3] = lerp(T[I.fL * 3], -1.4 + B * 0.2, q); } T[I.aR * 3] = lerp(T[I.aR * 3], 0.45 - A * 0.25, q); T[I.aR * 3 + 2] = lerp(T[I.aR * 3 + 2], -0.35, q); if (armed && wt !== 'staff' && wt !== 'bow') T[I.wR * 3] = lerp(T[I.wR * 3], 1.6, q); } else { add('aR', -bob * 0.05 * q); add('aL', -bob * 0.05 * q); } }
    else { add('aL', A * 0.09 * w); add('aR', -A * 0.07 * w); }
  }
  private beastBase(o: Going, t: number, dt: number, v: number, w: number) {
    const T = this.tgt, I = this.I, n = this.bones.length * 3, run = clamp((v - 2.5) / 3.5), f = this.phase + dt * 6, still = 1 - w, hop = clamp((v - 4.4) / 1.6), S = Math.sin(f), S2 = Math.sin(f + 0.9);
    // Standing: a slow breath through the ribs, weight going from side to side. Moving: the back carries the stride from the hips to the head
    T[n + 1] = Math.sin(t * 1.7) * 0.008 - 0.035 * w * run + w * lerp(Math.cos(f * 2 - 0.9) * 0.018, Math.sin(f - 0.5) * 0.06, hop); T[n] = Math.sin(t * 0.6 + this.blinkSeed) * 0.02 * still; T[I.h * 3] = S * 0.15 * hop * w; T[I.h * 3 + 1] = (Math.sin(f) * 0.07 * (1 - hop) + 0.02 * Math.sin(t * 0.6)) * w; T[I.h * 3 + 2] = Math.cos(f) * 0.05 * (1 - hop) * w - clamp(this.turn * 0.05, -0.2, 0.2) * run;
    T[I.c * 3] = -S2 * 0.2 * hop * w + Math.sin(t * 1.7) * 0.012; T[I.c * 3 + 1] = (-Math.sin(f) * 0.12 * (1 - hop)) * w + clamp(this.turn * 0.05, -0.25, 0.25); T[I.nk * 3] = -0.15 + run * 0.35 + Math.sin(t * 1.5) * 0.04 * still + (Math.sin(f * 2) * 0.05 * (1 - hop) + Math.sin(f + 1.4) * 0.12 * hop) * w; T[I.nk * 3 + 1] = Math.sin(t * 0.41 + this.blinkSeed) * 0.3 * still * (o.combat ? 0.2 : 1) + clamp(this.turn * 0.08, -0.35, 0.35); T[I.n * 3] = 0.1 - run * 0.2 - Math.sin(f + 1.7) * 0.08 * hop * w; T[I.n * 3 + 1] = Math.sin(t * 0.41 + this.blinkSeed - 0.4) * 0.22 * still * (o.combat ? 0.2 : 1); T[I.j * 3] = o.combat ? 0.2 + Math.sin(t * 8) * 0.05 : 0.03;
    if (o.combat) { T[n + 1] -= 0.045 * still; T[I.c * 3] += 0.07 * still; T[I.nk * 3] += 0.1 * still; }
    for (const [a, b] of [['tL', 'kL'], ['tR', 'kR'], ['bL', 'eL'], ['bR', 'eR']]) { const back = a[0] === 'b'; T[I[a] * 3] = back ? 0.05 : -0.03; T[I[b] * 3] = back ? 0.02 : 0.05; } if (!o.ground) { for (const a of ['tL', 'tR']) { T[I[a] * 3] = -0.9; T[I[a === 'tL' ? 'kL' : 'kR'] * 3] = 0.7; } for (const a of ['bL', 'bR']) { T[I[a] * 3] = 0.8; T[I[a === 'bL' ? 'eL' : 'eR'] * 3] = 0.5; } }
    T[I.t1 * 3] = 0.45 - run * 0.4 + Math.sin(f + 2.2) * 0.12 * hop * w; T[I.t1 * 3 + 1] = Math.sin(t * 3) * 0.25 * (1 - run * 0.6) - clamp(this.turn * 0.09, -0.4, 0.4); T[I.t2 * 3 + 1] = Math.sin(t * 3 - 0.8) * 0.35 * (1 - run * 0.6); T[I.t2 * 3] = Math.sin(f + 1.4) * 0.16 * hop * w;
    if (this.look.wings !== undefined) { const u = this.wing += ((!o.ground || v > 5 ? 1 : 0) - this.wing) * damp(5, dt), fl = lerp(0.95 + Math.sin(t * 1.4) * 0.05, Math.sin(t * 7) * 0.75, u), fd = 1 - u, tip = lerp(-0.3, Math.sin(t * 7 - 0.7) * 0.5, u); T[I.gL * 3 + 2] = fl; T[I.gR * 3 + 2] = -fl; T[I.gL * 3 + 1] = fd * 0.9; T[I.gR * 3 + 1] = -fd * 0.9; T[I.gL2 * 3 + 2] = tip; T[I.gR2 * 3 + 2] = -tip; T[I.gL2 * 3 + 1] = fd * 1.4; T[I.gR2 * 3 + 1] = -fd * 1.4; }
  }
  dispose() { this.group.removeFromParent(); wear(this.worn, ''); this.worn = ''; if (this.paint) { this.paint.worn--; this.paint = null; } this.mark?.dispose(); this.lamp?.dispose(); this.mat.dispose(); (this.face?.material as THREE.Material)?.dispose(); this.string?.geometry.dispose(); this.mesh.skeleton.dispose(); }
}
const NOBODY = new THREE.BufferGeometry(); NOBODY.setAttribute('position', new THREE.Float32BufferAttribute([], 3)); 
const WMAT = toonMat(), WLINE = LINE.clone(), WNEAR = NEAR.clone(), STRING = new THREE.LineBasicMaterial({ color: 0xfff2d8 });
const DOWN = new THREE.Vector3(0, -1, 0), v1 = new THREE.Vector3(), v2 = new THREE.Vector3(), v3 = new THREE.Vector3(), v4 = new THREE.Vector3(), v5 = new THREE.Vector3(), v6 = new THREE.Vector3(), v7 = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion(), q3 = new THREE.Quaternion(), q4 = new THREE.Quaternion(), m4 = new THREE.Matrix4();
export const seedOf = hashStr;
