import * as THREE from 'three';
import { Geo, P, lookU, paintMat } from './geo';
import type { Ground } from './land';
import type { Look, WeaponLook } from './rig';
import { Puppet, Studio, type StudioOptions } from './studio';
import { angDiff, damp, lerp } from './util';

/* Walking about in a world whose rules belong to somebody else. The game says where everybody is; this gives them bodies when they come near, lets go of them when they
   are far off, follows one of them with the camera, and lets you see that one behind a tree. */

/** Somebody in the world: `look` is asked for when they come near. Give another `key` when they have changed. */
export interface Walker { id: string; key?: string; look: () => { look: Look; weapon?: WeaponLook | null }; x: number; z: number; yaw: number; armed?: boolean; /** Comes out of the air and not out of nothing. */ quiet?: boolean }
interface Seen { p: Puppet; key?: string; in: number; out: number; mark: number }
const SHAPES: Record<string, () => THREE.BufferGeometry> = { gem: P.oct, shard: () => P.cyl(0.25, 6), ball: () => P.ico(2), disc: () => P.cyl(1, 30), ring: () => P.tor(0.05, 36), box: P.box, cone: () => P.cone(6) };

/** One thing that moves or changes: a crystal that turns, a light that comes on, a lid. `m` is its mesh. */
export class Piece {
  m: THREE.Mesh; private mat: THREE.MeshLambertMaterial; private c = new THREE.Color();
  constructor(public geo: THREE.BufferGeometry) { this.mat = paintMat(); this.m = new THREE.Mesh(geo, this.mat); }
  at(x: number, y: number, z: number, s?: number | [number, number, number]) { this.m.position.set(x, y, z); if (s !== undefined) typeof s === 'number' ? this.m.scale.setScalar(s) : this.m.scale.set(...s); return this; }
  turn(x: number, y: number, z: number) { this.m.rotation.set(x, y, z, 'YXZ'); return this; }
  /** Its colour, how much of it shines by itself, and how solid it is. */
  dye(c: number, glow = 0, a = 1) { this.mat.color.set(c); this.mat.userData.u.uFlash.value.copy(this.c.set(c).multiplyScalar(glow)); if (a < 1 !== this.mat.transparent) { this.mat.transparent = a < 1; this.mat.depthWrite = a >= 1; this.mat.needsUpdate = true; } this.mat.opacity = a; return this; }
  dispose() { this.m.removeFromParent(); this.geo.dispose(); this.mat.dispose(); }
}

export class Roam<G extends Ground = Ground> extends Studio<G> {
  /** How the camera stands: behind, above, and how far up the one it follows it looks. */ cam = { yaw: 0, back: 11, up: 5.8, look: 1.9 };
  /** How far off somebody gets a body, and how many at most. */ reach = 62; most = 22;
  private seen = new Map<string, Seen>(); private turn = 0; private bits: Piece[] = []; private built: THREE.Mesh[] = []; private stuff = paintMat(); private p = new THREE.Vector3(); private eye = new THREE.Vector3(1e9, 0, 0);
  constructor(canvas: HTMLCanvasElement, o: StudioOptions<G> = {}) { super(canvas, o); this.most = [12, 20, 30][this.gauge.level]; }
  async load(tell?: (k: number) => void | Promise<void>) { await super.load(tell); if (this.env) this.env.dayLen = Infinity; return this; }

  /** Builds something that stays: `make` paints it into a `Geo`, in the coordinates of the world. One mesh, so build what stands together in one go. */
  put(make: (g: Geo) => void) { const g = new Geo(); make(g); const m = new THREE.Mesh(g.build(), this.stuff); m.castShadow = m.receiveShadow = true; this.scene.add(m); this.built.push(m); return m; }
  /** Something that moves: one of gem, shard, ball, disc, ring, box, cone, or whatever `make` paints. */
  piece(shape: string | ((g: Geo) => void), solid = true) { const g = new Geo(); if (typeof shape === 'string') g.add((SHAPES[shape] ?? SHAPES.gem)(), 0xffffff, [0, 0, 0], 1); else shape(g); const b = new Piece(g.build()); b.m.castShadow = solid; this.scene.add(b.m); this.bits.push(b); return b; }

  /** Everybody there is, once for every picture. The first is the one the camera follows. Bodies are made one at a time, the nearest first. */
  crowd(all: Walker[], dt: number) {
    const now = ++this.turn, me = all[0], L = all.map(w => ({ w, d: Math.hypot(w.x - me.x, w.z - me.z) })).filter(q => q.d < this.reach + (this.seen.has(q.w.id) ? 8 : 0)).sort((a, b) => a.d - b.d).slice(0, this.most); let made = 0;
    for (const { w, d } of L) {
      let s = this.seen.get(w.id); if (s && s.key !== w.key) { this.remove(s.p); this.seen.delete(w.id); s = undefined; }
      if (!s) { if (made) continue; made++; const q = w.look(), p = this.add(q.look, q.weapon ?? null, w.x, w.z, w.yaw); p.led = true; s = { p, key: w.key, in: w === me || w.quiet || d < 1 ? 0 : 1, out: 0, mark: 0 }; this.seen.set(w.id, s); if (w === me) this.player = p; }
      s.mark = now; s.out = 0; const p = s.p; p.pos.set(w.x, this.groundAt(w.x, w.z), w.z); p.yaw += angDiff(p.yaw, w.yaw) * damp(w === me ? 14 : 8, dt); p.armed = !!w.armed; s.in = Math.max(0, s.in - dt * 1.6); p.rig.u.uDis.value = s.in;
    }
    for (const [id, s] of this.seen) if (s.mark !== now) { s.out += dt * 2; s.p.rig.u.uDis.value = Math.min(1, s.out); if (s.out >= 1) { this.remove(s.p); this.seen.delete(id); } }
  }
  /** Who has a body at the moment. */
  body(id: string) { return this.seen.get(id)?.p ?? null; }
  /** Puts the camera there at once, for when the one it follows has been somewhere else. */
  jump() { this.eye.set(1e9, 0, 0); }
  protected aim(rdt: number) {
    const V = this.cam, me = this.player?.pos ?? this.view.at, c = this.camera, want = _w.set(me.x + Math.sin(V.yaw) * V.back, me.y + V.up, me.z + Math.cos(V.yaw) * V.back), far = this.eye.distanceTo(want) > 30;
    // Never under a hill, nor with one in between.
    let up = 0; for (const t of [0.14, 0.25, 0.4, 0.6, 0.8, 1]) { const y = this.groundAt(lerp(me.x, want.x, t), lerp(me.z, want.z, t)) + 0.25 + t * 0.7, on = me.y + 0.35 + (want.y - me.y - 0.35) * t; if (y > on) up = Math.max(up, (y - on) / t); } want.y += Math.min(up, V.back);
    if (far) this.eye.copy(want); else { this.eye.x = want.x; this.eye.z = want.z; this.eye.y = lerp(this.eye.y, want.y, damp(7, rdt)); } c.position.copy(this.eye); c.lookAt(me.x, me.y + V.look, me.z); this.view.at.copy(me); lookU.uLook.value.set(me.x, me.y + 1.1, me.z, 1.5);
  }
  /** Where a spot in the world is on the canvas, in the pixels of the page, or null when it is behind you. */
  project(x: number, y: number, z: number) { const v = this.p.set(x, y, z).applyMatrix4(this.camera.matrixWorldInverse); if (v.z > -0.2) return null; v.applyMatrix4(this.camera.projectionMatrix); return { x: (v.x * 0.5 + 0.5) * this.canvas.clientWidth, y: (0.5 - v.y * 0.5) * this.canvas.clientHeight }; }
  draw(rdt: number) { super.draw(rdt); lookU.uLook.value.w = 0; }
  dispose() { this.seen.clear(); for (const b of this.bits) b.dispose(); for (const m of this.built) { m.removeFromParent(); m.geometry.dispose(); } this.bits = []; this.built = []; this.stuff.dispose(); lookU.uLook.value.w = 0; super.dispose(); }
}
const _w = new THREE.Vector3();
