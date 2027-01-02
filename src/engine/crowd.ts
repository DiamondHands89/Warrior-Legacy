import * as THREE from 'three';
import { Geo, P, paintMat, type V3 } from './geo';
import { shade } from './toon';
import { damp, lerp, rng } from './util';

/* Hundreds of people who all do the same thing at the same time. Nobody can talk to them or hit them; they are there to be many.
 * The chip moves their legs, so that an army costs about as much as a wood does. */

export interface Uniform { cloth: number; dark: number; metal: number; skin: number; leather: number; flag: number }
const WORN: Uniform = { cloth: 0x3c5270, dark: 0x2c2f38, metal: 0xa4a9b0, skin: 0xc09470, leather: 0x4a3428, flag: 0x2c4468 };
/** What moves together: 0 the body, 1 and 2 the legs, 3 and 4 the arms, 5 a banner, 6 the head, 7 a spear. */
class Doll { g = new Geo(); limb: number[] = []; add(l: number, geo: THREE.BufferGeometry, c: number, p: V3, s: V3 | number, r: V3 = [0, 0, 0], top?: number) { this.g.add(geo, c, p, s, r, { top }); while (this.limb.length < this.g.pos.length / 3) this.limb.push(l); return this; } build() { const b = this.g.build(); b.setAttribute('limb', new THREE.Float32BufferAttribute(this.limb, 1)); return b; } }
function soldier(u: Uniform, near: boolean) {
  const d = new Doll(), cyl = (t = 1) => P.cyl(t, near ? 7 : 4), ball = P.ico(near ? 1 : 0);
  for (const [s, l] of [[1, 1], [-1, 2]] as const) { d.add(l, cyl(1.25), u.dark, [s * 0.1, 0.69, 0], [0.072, 0.46, 0.08]); d.add(l, cyl(1.2), u.leather, [s * 0.1, 0.25, 0], [0.06, 0.46, 0.066]); d.add(l, P.box(), u.leather, [s * 0.1, 0.045, 0.04], [0.105, 0.09, 0.25]); if (near) d.add(l, ball, u.metal, [s * 0.1, 0.47, 0.045], [0.07, 0.08, 0.06]); }
  d.add(0, cyl(0.72), u.cloth, [0, 0.83, 0], [0.235, 0.36, 0.17], [0, 0, 0], 0x4a6488); d.add(0, cyl(1.25), u.cloth, [0, 1.17, 0], [0.17, 0.42, 0.125], [0, 0, 0], 0x4a6488); d.add(0, P.box(), u.leather, [0, 0.99, 0], [0.37, 0.05, 0.28]);
  if (near) { d.add(0, P.box(), u.metal, [0, 1.24, 0.1], [0.2, 0.24, 0.05]); d.add(0, cyl(0.8), u.metal, [0, 1.42, 0], [0.12, 0.08, 0.1]); }
  for (const s of [1, -1]) d.add(0, ball, u.metal, [s * 0.235, 1.35, 0], [0.105, 0.085, 0.105]);
  for (const [s, l] of [[1, 3], [-1, 4]] as const) { d.add(l, cyl(1.15), u.cloth, [s * 0.255, 1.19, 0.02], [0.05, 0.28, 0.055]); d.add(l, cyl(1.15), u.leather, [s * 0.255, 1.0, 0.13], [0.043, 0.28, 0.046], [1.25, 0, 0]); d.add(l, ball, u.leather, [s * 0.255, 0.97, 0.27], 0.05); }
  d.add(3, P.box(), u.cloth, [0.31, 1.07, 0.17], [0.05, 0.62, 0.42], [0, 0.35, 0], 0x54709a); d.add(3, P.box(), u.metal, [0.335, 1.07, 0.18], [0.045, 0.1, 0.44], [0, 0.35, 0]); if (near) d.add(3, ball, u.metal, [0.35, 1.07, 0.185], [0.06, 0.09, 0.09]);
  d.add(6, ball, u.skin, [0, 1.6, 0.02], [0.095, 0.12, 0.105]); d.add(6, cyl(0.62), u.metal, [0, 1.68, 0], [0.122, 0.15, 0.13]); d.add(6, P.cone(near ? 7 : 4), u.metal, [0, 1.79, 0], [0.078, 0.09, 0.082]); if (near) { for (const s of [1, -1]) { d.add(6, ball, 0x241c20, [s * 0.041, 1.597, 0.112], [0.015, 0.022, 0.012]); d.add(6, P.box(), shade(u.skin, 0.5), [s * 0.042, 1.632, 0.116], [0.046, 0.011, 0.012], [0, 0, s * -0.12]); } d.add(6, P.box(), shade(u.skin, 0.55), [0, 1.53, 0.108], [0.046, 0.009, 0.012]); d.add(6, P.box(), u.metal, [0, 1.635, 0.115], [0.022, 0.09, 0.02]); d.add(6, cyl(1), u.metal, [0, 1.625, 0], [0.145, 0.022, 0.155]); }
  d.add(7, P.cyl(1, near ? 5 : 3), 0x6a4a30, [-0.255, 1.2, 0.29], [0.016, 2.4, 0.016]); d.add(7, P.cone(4), 0xd8dce2, [-0.255, 2.5, 0.29], [0.036, 0.24, 0.018]);
  d.add(5, P.cyl(1, 5), 0x6a4a30, [-0.255, 1.75, 0.29], [0.022, 3.5, 0.022]); d.add(5, P.ico(0), 0xd8b45a, [-0.255, 3.54, 0.29], 0.07); for (let i = 0; i < 7; i++) d.add(5, P.box(), i % 7 === 3 ? 0xd8b45a : u.flag, [-0.255 - 0.075 - i * 0.14, 3.0, 0.29], [0.145, 0.82 - i * 0.03, 0.012]);
  return d.build();
}

const spare = new THREE.Object3D(), still = new THREE.Matrix4().makeScale(0, 0, 0);
/** A column of people on a road. */
export class Crowd {
  group = new THREE.Group(); /** How far along the road the first rank is, in metres. */ front = 0; /** How fast they go. */ speed = 0; /** 1 when they look up at the sky, and −1 when they look at their boots. */ up = 0; /** Less than nothing, and they turn round and walk home. */ private back = 0;
  private near: THREE.InstancedMesh; private far: THREE.InstancedMesh; private way: { x: number; z: number; a: number }[] = []; private who: { b: number; o: number; near: number; j: number; gone: boolean; h: number }[] = []; private u = { uStep: { value: 0 }, uGo: { value: 0 }, uUp: { value: 0 } }; private tick = 0; private last = -1; /** Tells when a foot comes down. */ onStep: (() => void) | null = null;
  /** `path` is the road, `files` how many walk side by side, `ranks` how many rows there are, and `detail` how many of those rows are made with care. `free` says where nobody can stand, because of a tree. */
  constructor(path: [number, number][], private o: { files: number; ranks: number; detail?: number; gap?: number; row?: number; seed?: number; look?: Partial<Uniform>; free?: (x: number, z: number) => boolean }) {
    const u = { ...WORN, ...o.look }, r = rng(o.seed ?? 7), gap = o.gap ?? 1.15, row = o.row ?? 1.5, det = o.detail ?? 4; for (let i = 0; i < path.length - 1; i++) { const [ax, az] = path[i], [bx, bz] = path[i + 1], n = Math.round(Math.hypot(bx - ax, bz - az)); for (let k = 0; k < n; k++) this.way.push({ x: lerp(ax, bx, k / n), z: lerp(az, bz, k / n), a: 0 }); } const W = this.way, D = 5;
    W.forEach((q, i) => { const a = W[Math.max(0, i - D)], b = W[Math.min(W.length - 1, i + D)]; q.a = Math.atan2(b.x - a.x, b.z - a.z); });
    const mat = paintMat(), f = mat.onBeforeCompile; mat.onBeforeCompile = (s, R) => { f(s, R); Object.assign(s.uniforms, this.u); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float limb;attribute vec3 who;uniform float uStep,uGo,uUp;\nvoid bend(inout vec3 p,float y,float z,float a){float c=cos(a),s=sin(a);p.y-=y;p.z-=z;p.yz=vec2(p.y*c-p.z*s,p.y*s+p.z*c);p.y+=y;p.z+=z;}').replace('#include <begin_vertex>', `#include <begin_vertex>
      {float ph=uStep+who.x,L=limb<1.5?1.:-1.,S=sin(ph);if(limb>.5&&limb<2.5){float w=S*L,c=cos(ph)*L;if(transformed.y<.5)bend(transformed,.48,.0,-max(0.,c)*.95*uGo);bend(transformed,.92,0.,-w*.52*uGo);}
      if(limb>2.5&&limb<4.5){bend(transformed,1.35,0.,(limb<3.5?1.:-1.)*S*.13*uGo);}if(limb>6.5)bend(transformed,1.35,0.,-S*.05*uGo);if(limb>5.5&&limb<6.5)bend(transformed,1.5,0.,-uUp*.55*who.z);
      if(limb>4.5&&limb<5.5){if(who.y<.5)transformed=vec3(0.,1.2,0.);else if(transformed.x<-.29){float k=-transformed.x-.29;transformed.z+=sin(k*4.-uStep*1.3-who.x)*k*.28;transformed.y-=k*k*.16;}}if(limb>6.5&&who.y>.5)transformed=vec3(0.,1.2,0.);
      transformed.y+=(abs(cos(ph))*.045-.02)*uGo;}`); }; const key = mat.customProgramCacheKey(); mat.customProgramCacheKey = () => 'crowd' + key;
    const all = o.files * o.ranks, nn = o.files * det, mk = (near: boolean, n: number) => { const g = soldier(u, near), m = new THREE.InstancedMesh(g, mat, Math.max(1, n)); g.setAttribute('who', new THREE.InstancedBufferAttribute(new Float32Array(Math.max(1, n) * 3), 3)); m.frustumCulled = false; m.castShadow = near; m.receiveShadow = true; this.group.add(m); return m; }; this.near = mk(true, nn); this.far = mk(false, all - nn);
    const c = new THREE.Color(); for (let i = 0; i < all; i++) { const R = Math.floor(i / o.files), F = i % o.files, near = R < det, k = near ? i : i - nn, m = near ? this.near : this.far, flag = R % 6 === 1 && (F === 1 || F === o.files - 2); this.who.push({ b: R * row, o: (F - (o.files - 1) / 2) * gap + (r() - 0.5) * 0.1, near: near ? 1 : 0, j: k, gone: false, h: 0.95 + r() * 0.11 }); (m.geometry.attributes.who as THREE.InstancedBufferAttribute).setXYZ(k, (r() - 0.5) * 0.22, flag ? 1 : 0, 0.6 + r() * 0.6); m.setColorAt(k, c.setHSL(0.58 + r() * 0.03, 0.1 * r(), 0.82 + r() * 0.2)); }
  }
  /** A place on the road: `d` metres along it, `o` to its left. */
  at(d: number, o = 0) { const W = this.way, i = Math.max(0, Math.min(W.length - 1.001, d)), a = W[Math.floor(i)], b = W[Math.min(W.length - 1, Math.floor(i) + 1)], k = i % 1, x = lerp(a.x, b.x, k), z = lerp(a.z, b.z, k), y = a.a; return { x: x + Math.cos(y) * o, z: z - Math.sin(y) * o, a: y }; }
  get length() { return this.way.length - 1; }
  /** Moves everybody along. `ground` is the height of the land. */
  update(dt: number, ground: (x: number, z: number) => number) {
    const u = this.u; this.front = Math.min(this.length, this.front + this.speed * dt); const sp = Math.abs(this.speed), home = this.speed < 0 ? 1 : 0; this.back += (home - this.back) * damp(2.2, dt); if (Math.abs(home - this.back) < 0.005) this.back = home; u.uGo.value += ((sp > 0.1 ? 1 : 0) - u.uGo.value) * damp(6, dt); u.uUp.value += (this.up - u.uUp.value) * damp(3, dt); if (sp > 0.1 || u.uGo.value > 0.02) u.uStep.value += dt * Math.max(0.6, sp) * 3.1; else u.uStep.value += dt * 0.5; const s = Math.floor(u.uStep.value / Math.PI); if (s !== this.last && sp > 0.1) this.onStep?.(); this.last = s;
    if (this.tick && u.uGo.value < 0.01 && sp < 0.1) return; this.tick++; for (const q of this.who) { const m = q.near ? this.near : this.far, d = this.front - q.b; if (d < 0 || q.gone) { m.setMatrixAt(q.j, still); continue; } const p = this.at(d, q.o); if (this.o.free && !this.o.free(p.x, p.z)) { m.setMatrixAt(q.j, still); continue; } spare.position.set(p.x, ground(p.x, p.z), p.z); spare.rotation.set(0, p.a + this.back * Math.PI, 0); spare.scale.setScalar(q.h); spare.updateMatrix(); m.setMatrixAt(q.j, spare.matrix); } this.near.instanceMatrix.needsUpdate = this.far.instanceMatrix.needsUpdate = true;
  }
  /** Takes somebody out of the ranks, because they are needed elsewhere. */
  take(rank: number, file: number) { const q = this.who[rank * this.o.files + file]; if (!q) return null; q.gone = true; this.tick = 0; return this.at(this.front - q.b, q.o); }
  dispose() { this.group.removeFromParent(); for (const m of [this.near, this.far]) { m.geometry.dispose(); m.dispose(); } (this.near.material as THREE.Material).dispose(); }
}
