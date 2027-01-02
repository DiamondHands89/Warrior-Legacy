import * as THREE from 'three';
import { body, bodyKey, wear } from './fitting';
import { CREATURES, BREEDS, isCreature, type CreatureKind, type Stance } from './breeds';
import { Rig, type Going, type Look, type WeaponLook } from './rig';
import { LINE, toonMat } from './toon';
import { CALM, HURT } from './moves';
import { clamp, damp, lerp } from './util';

/** Movements of people in which something is called up rather than hit. A creature that is told to do one of them rears up instead of striking. */
const CALLS = new Set(['castF', 'castUp', 'castG', 'chan', 'power', 'raise', 'pray', 'shoot', 'cheer', 'focus']);
/** What the engine needs to know of anybody it moves about. `Rig` is one, and so is `Creature`. */
export type Figure = Pick<Rig, 'group' | 'mesh' | 'look' | 'u' | 'clip' | 'ct' | 'wind' | 'hold' | 'wt' | 'weapon' | 'scale' | 'height' | 'human' | 'hero' | 'draft' | 'posed' | 'talks' | 'setWeapon' | 'head' | 'tip' | 'handPos' | 'markPos' | 'surge' | 'see' | 'play' | 'kick' | 'update' | 'dispose'> & { readonly faced: boolean; /** How fast it keeps time: 1 as it was made, more for somebody in a hurry. */ tempo?: number };

const bones = new Map<CreatureKind, { I: Record<string, number>; rest: [number, number, number][]; inv: THREE.Matrix4[]; up: number[]; names: string[] }>();
const frame = (k: CreatureKind) => { let b = bones.get(k); if (!b) { const J = CREATURES[k].joints(), I: Record<string, number> = {}; J.forEach(([n], i) => (I[n] = i)); const up = J.map(j => (j[1] === null ? -1 : I[j[1]])); b = { I, up, names: J.map(j => j[0]), rest: J.map(([, , p], i) => (up[i] < 0 ? p : [p[0] - J[up[i]][2][0], p[1] - J[up[i]][2][1], p[2] - J[up[i]][2][2]]) as [number, number, number]), inv: J.map(([, , p]) => new THREE.Matrix4().makeTranslation(-p[0], -p[1], -p[2])) }; bones.set(k, b); } return b; };

/**
 * Anything from `BREEDS`: spiders, serpents, things with too many eyes. It answers to the same calls as a `Rig`, and knows the
 * movements of people by what they are for: a blow, a call, being hit, the end. How it does them is up to its kind.
 */
export class Creature implements Figure {
  group = new THREE.Group(); mesh: THREE.SkinnedMesh; bones: THREE.Bone[] = []; u: any; clip = ''; ct = 0; wind = 0; hold = ''; wt = 'none' as const; weapon = undefined; scale: number; height: number; human = false; hero = false; draft = false; posed = false; talks = false; faced = true; tempo = 1; seed = Math.random() * 20;
  private line: THREE.SkinnedMesh; private mat: THREE.ShaderMaterial; private I: Record<string, number>; private rest: [number, number, number][]; private kind: CreatureKind; private breed: string; private worn: string; private rot: Float32Array; private pos: Float32Array; private ph = Math.random() * 6; private sp = 0; private s = { atk: 0, cast: 0, hurt: 0, die: 0, wind: 0, on: 0 }; private jolt = { a: 0, v: 0 }; private gz: THREE.Vector3 | null = null;
  constructor(public look: Look) {
    const k = (this.kind = look.kind as CreatureKind), F = frame(k), C = CREATURES[k], key = (this.worn = bodyKey(look, Rig.detail)), geo = body(key, look, Rig.detail, true)!; this.breed = look.breed && BREEDS[k].includes(look.breed) ? look.breed : BREEDS[k][0]; wear('', key); this.I = F.I; this.rest = F.rest; this.rot = new Float32Array(F.rest.length * 3); this.pos = new Float32Array(F.rest.length * 3);
    this.mat = toonMat(); this.u = this.mat.userData.u; this.mesh = new THREE.SkinnedMesh(geo, this.mat); this.mesh.castShadow = true; F.rest.forEach((p, i) => { const b = new THREE.Bone(); b.name = F.names[i]; b.position.set(...p); b.rotation.order = 'YXZ'; if (F.up[i] >= 0) this.bones[F.up[i]].add(b); this.bones.push(b); });
    this.mesh.add(this.bones[0]); this.mesh.updateMatrixWorld(true); const sk = new THREE.Skeleton(this.bones, F.inv.map(m => m.clone())); this.mesh.bind(sk); this.line = new THREE.SkinnedMesh(geo, LINE); this.line.bind(sk, this.mesh.bindMatrix); this.mesh.add(this.line); for (const m of [this.mesh, this.line]) m.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 1, 0), 3.4);
    this.scale = look.scale ?? 1; this.height = C.height * this.scale; this.mesh.scale.setScalar(this.scale); this.group.add(this.mesh);
  }
  /** Half its width, for anybody who has to walk round it. */
  get wide() { return CREATURES[this.kind].wide * this.scale; }
  setWeapon(_w: WeaponLook | null) { /* teeth will do */ }
  private bone(...n: string[]) { for (const k of n) if (this.I[k] !== undefined) return this.bones[this.I[k]]; return this.bones[0]; }
  head(v: THREE.Vector3) { this.bone('n', 'n1').getWorldPosition(v); }
  /** Where somebody can sit: on top of the saddle, or of the bare back. It moves with the back. */
  seat(v: THREE.Vector3) { const b = this.bone('b'); b.updateWorldMatrix(true, false); return b.localToWorld(v.set(0, this.look.cloth === undefined ? 0.28 : 0.375, -0.05)); }
  tip(a: THREE.Vector3, b: THREE.Vector3) { this.bone('j', 'j1', 'n').getWorldPosition(b); a.copy(b); a.y += 0.25 * this.scale; }
  handPos(v: THREE.Vector3) { return this.bone('j', 'j1', 'fL', 'n').getWorldPosition(v); }
  markPos(v: THREE.Vector3) { return this.handPos(v); }
  surge() { /* it has no Mantle */ }
  see(x?: number, y = 0, z = 0) { this.gz = x === undefined ? null : (this.gz ?? new THREE.Vector3()).set(x, y, z); }
  play(name: string) { this.clip = name; this.ct = 0; this.wind = 0; }
  kick(f: number, s: number) { this.jolt.v = clamp(this.jolt.v + Math.hypot(f, s) * 8, -10, 10); }
  update(dt: number, o: Going) {
    const S = this.s, c = this.clip, t = (this.seed += dt * this.tempo), ct = this.ct, k = damp(16, dt), hurt = HURT.has(c) || /^(reel|hit|fall|launch|knock)/.test(c), call = CALLS.has(c), blow = !!c && !hurt && !call && !CALM.has(c); this.sp += (o.sp - this.sp) * damp(10, dt); this.ph += (this.sp / this.scale) * dt * (CREATURES[this.kind].pace?.(this.sp / this.scale) ?? 4.2);
    // A blow is drawn back, let go, and forgotten; the clips of people land theirs at about half time
    const atk = blow ? (ct < 0.34 ? -Math.sin((ct / 0.34) * Math.PI / 2) : ct < 0.52 ? lerp(-1, 1, (ct - 0.34) / 0.18) : Math.max(0, 1 - (ct - 0.52) / 0.42)) : 0, cast = call ? Math.sin(clamp(ct * 1.25) * Math.PI) ** 0.6 : 0, sharp = blow && ct > 0.34 && ct < 0.56 ? 1 : k;
    S.atk += (atk - S.atk) * sharp; S.cast += (cast - S.cast) * k; S.die = c === 'death' ? Math.max(S.die, clamp(ct * 1.4)) : S.die + (0 - S.die) * damp(6, dt); S.hurt += ((hurt && c !== 'death' ? Math.sin(clamp(ct * 1.1 + 0.25) * Math.PI) : 0) - S.hurt) * damp(26, dt); S.wind += ((this.hold === 'focus' || this.hold === 'block' ? 1 : 0) - S.wind) * damp(7, dt); S.on += ((o.combat ? 1 : 0) - S.on) * damp(5, dt); const J = this.jolt; J.v += (-240 * J.a - 17 * J.v) * Math.min(dt, 0.03); J.a += J.v * Math.min(dt, 0.03);
    const R = this.rot.fill(0), Q = this.pos.fill(0), I = this.I, st: Stance = { t, sp: this.sp / this.scale, ph: this.ph, atk: S.atk, cast: S.cast, hurt: S.hurt + J.a * 0.6, die: S.die, wind: S.wind, on: S.on, r: (n, x, y = 0, z = 0) => { const i = I[n] * 3; if (i === i) { R[i] += x; R[i + 1] += y; R[i + 2] += z; } }, m: (n, x, y, z = 0) => { const i = I[n] * 3; if (i === i) { Q[i] += x; Q[i + 1] += y; Q[i + 2] += z; } } };
    CREATURES[this.kind].pose(st, this.breed); if (S.wind > 0.01) Q[0] += Math.sin(t * 47) * 0.012 * S.wind;
    if (this.gz && I.n !== undefined && !S.die) { const g = this.group, a = Math.atan2(this.gz.x - g.position.x, this.gz.z - g.position.z) - g.rotation.y; R[I.n * 3 + 1] += clamp(Math.atan2(Math.sin(a), Math.cos(a)), -0.7, 0.7) * 0.7; }
    for (let i = 0; i < this.bones.length; i++) { const b = this.bones[i], q = i * 3, p = this.rest[i]; b.rotation.set(R[q], R[q + 1], R[q + 2]); b.position.set(p[0] + Q[q], p[1] + Q[q + 1], p[2] + Q[q + 2]); }
    const far = this.group.position.distanceToSquared(Rig.eye), big = Math.max(1, this.scale * this.scale); this.line.visible = far < Rig.ink * Rig.ink * big && this.u.uDis.value <= 0 && this.u.uSee.value < 0.05; this.mesh.castShadow = far < (Rig.near * 1.6) ** 2 * big;
  }
  dispose() { this.group.removeFromParent(); wear(this.worn, ''); this.worn = ''; this.mat.dispose(); this.mesh.skeleton.dispose(); }
}
const _s = new THREE.Vector3(), _h = new THREE.Vector3();
/** Sets somebody on the back of a horse, whatever the build of either, and takes them along with every step. Call it each picture, after both have been updated. Their pose is `hold = 'ride'`. */
export function mount(r: Rig, h: Creature) {
  const b = h.seat(_s), G = r.group; G.rotation.y = h.group.rotation.y; G.position.copy(h.group.position); r.hips(_h); G.position.x += b.x - _h.x; G.position.y += b.y - _h.y + 0.165 * r.scale; G.position.z += b.z - _h.z; G.updateMatrixWorld(true);
}
/** Whoever that is: people, beasts and spirits are a `Rig`, and everything in `BREEDS` is a `Creature`. */
export function figure(look: Look, weapon: WeaponLook | null = null): Figure { const f: Figure = isCreature(look.kind) ? new Creature(look) : new Rig(look); f.setWeapon(weapon); return f; }
