import * as THREE from 'three';
import { Geo, P, paintMat, type V3 } from './geo';
import { Terrain } from './terrain';
import { fbm, hashStr, rand, rng, type Rng } from './util';
import type { Place, Sight } from './land';

/* ---------- Foliage and rock kinds ---------- */
function blob(g: Geo, c: number, top: number, p: V3, s: V3, r = 0) { g.add(P.ico(1), c, p, s, [0, r, 0], { jit: 0.35, top }); }
/** What grows or stands about, by name. Add your own before the first `Props` is made. `low` ones may stand in wet ground, and `bare` ones on steep and open ground. */
export const KINDS: Record<string, { low?: boolean; bare?: boolean; r: number; s: [number, number]; make: (g: Geo) => void; sway?: number; /** How far it sinks into the ground. */ sink?: number }> = {
  oak: { r: 0.55, s: [0.9, 1.7], sway: 1, make: g => {
    g.add(P.cyl(0.55), 0x5a4530, [0, 1.9, 0], [0.42, 3.8, 0.42], [0.04, 0, 0.05], { jit: 0.1 }); g.add(P.cyl(0.5, 5), 0x5a4530, [0.7, 3.5, 0.1], [0.18, 2, 0.18], [0, 0, -0.8]);
    blob(g, 0x3f6230, 0x7f9a47, [0, 5.4, 0], [2.5, 1.8, 2.4]); blob(g, 0x3a5a2d, 0x769244, [1.7, 4.6, 0.6], [1.6, 1.2, 1.6], 1); blob(g, 0x3a5a2d, 0x8ba64e, [-1.5, 4.7, -0.7], [1.7, 1.3, 1.6], 2); } },
  birch: { r: 0.35, s: [0.9, 1.5], sway: 1.4, make: g => {
    g.add(P.cyl(0.6, 6), 0xd8d2c0, [0, 2.6, 0], [0.2, 5.2, 0.2], [0.03, 0, -0.04]); for (let i = 0; i < 5; i++) g.add(P.box(), 0x4a4238, [0.02, 0.8 + i * 0.8, 0.17], [0.2, 0.07, 0.06], [0, i, 0]);
    blob(g, 0x6d8a3a, 0xb4b858, [0.1, 5.5, 0], [1.4, 2, 1.4]); blob(g, 0x6d8a3a, 0xc2c062, [0.5, 4.3, 0.4], [1.1, 1, 1.1], 2); } },
  autumn: { r: 0.5, s: [0.9, 1.7], sway: 1, make: g => {
    g.add(P.cyl(0.5), 0x5b4334, [0, 1.9, 0], [0.4, 3.8, 0.4], [0.05, 0, -0.04], { jit: 0.1 });
    blob(g, 0xa5522a, 0xe0a03c, [0, 5, 0], [2.4, 1.8, 2.3]); blob(g, 0xa8482a, 0xd88a35, [1.5, 4.3, -0.5], [1.5, 1.1, 1.5], 1); blob(g, 0xb8622c, 0xeab54a, [-1.3, 4.4, 0.8], [1.6, 1.2, 1.5], 2); } },
  pine: { r: 0.4, s: [0.9, 2], sway: 0.6, make: g => {
    g.add(P.cyl(0.5, 6), 0x4d3c30, [0, 1.3, 0], [0.28, 2.6, 0.28]);
    for (let i = 0; i < 4; i++) g.add(P.cone(8), 0x2d4a43, [0, 2.4 + i * 1.45, 0], [2 - i * 0.42, 2.3, 2 - i * 0.42], [0, i * 0.7, 0], { jit: 0.22, top: i > 1 ? 0xcfdde2 : 0x6d8f86 }); } },
  willow: { low: true, r: 0.6, s: [0.9, 1.5], sway: 1.6, make: g => {
    g.add(P.cyl(0.5), 0x4a4433, [0, 1.8, 0], [0.55, 3.6, 0.5], [0.12, 0, 0.1], { jit: 0.2 }); blob(g, 0x44603c, 0x8a9c58, [0.2, 4.4, 0.2], [2.5, 1.2, 2.4]);
    for (let i = 0; i < 11; i++) { const a = i * 0.571, r = 1.7 + (i % 3) * 0.32; g.add(P.cone(4), 0x5a7547, [Math.cos(a) * r + 0.2, 3 - (i % 2) * 0.4, Math.sin(a) * r + 0.2], [0.34, 3, 0.34], [Math.PI, 0, 0], { top: 0x3c5637 }); } } },
  shroom: { low: true, r: 0.5, s: [0.4, 1.6], make: g => {
    g.add(P.cyl(0.6), 0xcfc6a8, [0, 1.3, 0], [0.32, 2.6, 0.32], [0.1, 0, 0.06]); g.add(P.cone(9), 0x8a3d4a, [0.1, 2.9, 0.1], [1.6, 1, 1.6], [0.08, 0, 0], { jit: 0.12, top: 0xc46a5a });
    g.add(P.cyl(0.85, 9), 0xa7e8c0, [0.1, 2.38, 0.1], [1.3, 0.1, 1.3], [0.08, 0, 0], { glow: 0.55 }); } },
  dead: { r: 0.4, s: [0.8, 1.5], make: g => {
    g.add(P.cyl(0.35, 6), 0x4b4238, [0, 2.2, 0], [0.36, 4.4, 0.36], [0.1, 0, 0.1], { jit: 0.15 }); for (let i = 0; i < 5; i++) g.add(P.cyl(0.2, 4), 0x544a3e, [Math.cos(i * 2.2) * 0.8, 2.5 + i * 0.5, Math.sin(i * 2.2) * 0.8], [0.12, 1.9, 0.12], [Math.sin(i * 2.2) * 0.95, 0, -Math.cos(i * 2.2) * 0.95]); } },
  charred: { r: 0.4, s: [0.8, 1.6], make: g => {
    g.add(P.cyl(0.25, 6), 0x241d1d, [0, 2.4, 0], [0.42, 4.8, 0.42], [0.08, 0, -0.1], { jit: 0.2 }); g.add(P.cyl(0.3, 5), 0xff6a2a, [0.02, 0.9, 0.02], [0.4, 1.1, 0.4], [0.08, 0, -0.1], { glow: 0.8, jit: 0.2 });
    for (let i = 0; i < 4; i++) g.add(P.cyl(0.15, 4), 0x2b2222, [Math.cos(i * 1.8) * 0.8, 2.8 + i * 0.6, Math.sin(i * 1.8) * 0.8], [0.12, 2, 0.12], [Math.sin(i * 1.8) * 0.9, 0, -Math.cos(i * 1.8) * 0.9]); } },
  basalt: { bare: true, r: 1.5, s: [0.6, 1.8], make: g => { const h = [3.2, 2.2, 2.6, 1.4, 1.8, 3.8, 1]; for (let i = 0; i < 7; i++) { const a = i * 1.047; g.add(P.cyl(1, 6), 0x3b363b, [i ? Math.cos(a) * 0.95 : 0, h[i] / 2 - 0.3, i ? Math.sin(a) * 0.95 : 0], [0.56, h[i], 0.56], [0, 0, 0], { top: 0x6b6266 }); } } },
  icespire: { bare: true, r: 0.9, s: [0.6, 2], make: g => { for (let i = 0; i < 5; i++) { const a = i * 1.3; g.add(P.cone(5), 0x7fb4d4, [Math.cos(a) * 0.6 * +!!i, 1.4 + (i ? 0 : 0.9), Math.sin(a) * 0.6 * +!!i], [0.5, i ? 2.8 : 5, 0.5], [Math.sin(a) * 0.35 * +!!i, 0, -Math.cos(a) * 0.35 * +!!i], { top: 0xeefaff, glow: 0.16 }); } } },
  threadtree: { r: 0.45, s: [0.9, 1.7], sway: 0.8, make: g => {
    g.add(P.cyl(0.4, 6), 0xc9b8b8, [0, 2.4, 0], [0.34, 4.8, 0.34], [0.05, 0, 0.09], { jit: 0.1 });
    for (let i = 0; i < 9; i++) { const a = i * 0.698, r = 1.2 + (i % 3) * 0.4; g.add(P.cyl(0.4, 4), 0xc9b8b8, [Math.cos(a) * r * 0.5, 4.4, Math.sin(a) * r * 0.5], [0.09, r * 1.4, 0.09], [Math.sin(a) * 1.1, 0, -Math.cos(a) * 1.1]); g.add(P.box(), 0xe0483a, [Math.cos(a) * r, 3.4 - (i % 2) * 0.6, Math.sin(a) * r], [0.05, 3, 0.05], [0, a, 0], { glow: 0.8 }); } } },
  rock: { bare: true, r: 1.15, s: [0.5, 1.9], make: g => { g.add(P.ico(1), 0x6f6a62, [0, 0.5, 0], [1.2, 0.95, 1], [0, 0, 0], { jit: 0.55, top: 0xa39c8c }); g.add(P.ico(0), 0x6a655e, [1, 0.2, 0.5], [0.5, 0.45, 0.5], [0, 1, 0], { jit: 0.2, top: 0x969081 }); } },
  ruin: { bare: true, r: 0.8, s: [0.8, 1.5], make: g => { g.add(P.box(), 0x8a8376, [0, 0.2, 0], [1.6, 0.5, 1.6], [0, 0.1, 0]); g.add(P.cyl(0.9, 8), 0x9a9385, [0, 1.9, 0], [0.52, 3.2, 0.52], [0.03, 0, 0.04], { jit: 0.08, ao: 0.4 }); g.add(P.cyl(0.8, 8), 0x8e8779, [1.7, 0.4, 0.9], [0.5, 1.7, 0.5], [1.4, 0.6, 0]); } },
};

interface PropI { k: string; x: number; y: number; z: number; s: number; r: number; c?: number }
export interface Circle { x: number; z: number; r: number }

export class Props {
  group = new THREE.Group();
  private inst = new Map<string, THREE.InstancedMesh>();
  private cells = new Map<number, PropI[]>();
  private last = -1; private C = 48; static MAX = 700;
  constructor(private t: Terrain<any>, private range: number) {
    const own = t.land.plants, C = this.C, used = own && new Set(own.map(q => q.k)); if (own) for (const o of own) if (KINDS[o.k]) { const key = (Math.floor(o.z / C) + 50) * 200 + Math.floor(o.x / C) + 50; let L = this.cells.get(key); if (!L) this.cells.set(key, (L = [])); L.push({ ...o, y: t.height(o.x, o.z) - (KINDS[o.k].sink ?? 0.15) }); }
    for (const [k, v] of Object.entries(KINDS)) {
      if (used && !used.has(k)) continue;
      const g = new Geo(); v.make(g);
      const m = new THREE.InstancedMesh(g.build(), paintMat({ sway: v.sway, fade: range }), Props.MAX); m.castShadow = true; m.receiveShadow = false; m.frustumCulled = false; m.count = 0; this.inst.set(k, m); this.group.add(m);
    }
  }
  private cell(i: number, j: number) {
    const key = (j + 50) * 200 + i + 50; let L = this.cells.get(key); if (L) return L; if (this.t.land.plants) return [];
    L = []; const r = rng(key * 7919 + 17), C = this.C;
    for (let n = 0; n < 15; n++) {
      const x = (i + r()) * C, z = (j + r()) * C, reg = this.t.region(x, z), y = this.t.height(x, z), pr = r(), sr = r(), rr = r(), dens = fbm(x * 0.012, z * 0.012, 3, 200);
      if (Math.max(Math.abs(x), Math.abs(z)) > 900) continue;
      let tot = 0; for (const q of reg.trees) tot += q[1]; let v = pr * tot, kind = 'rock'; for (const q of reg.trees) { v -= q[1]; if (v <= 0) { kind = q[0]; break; } }
      const tree = !KINDS[kind].bare;
      if (dens < (tree ? -0.06 : -0.35) && n > 2) continue;
      if (y < (KINDS[kind].low ? 0.7 : 1.7) || this.t.slope(x, z) > (tree ? 0.7 : 1.1) || this.t.onRoad(x, z) > 0.02) continue;
      if (this.t.land.places.some(p => Math.hypot(p.x - x, p.z - z) < (p.flat || p.r) + 6) || this.t.land.sights?.some(q => Math.hypot(q.x - x, q.z - z) < (q.flat ?? 3) + 3)) continue;
      const K = KINDS[kind]; L.push({ k: kind, x, y: y - 0.15, z, s: rand(K.s[0], K.s[1], () => sr), r: rr * 6.28 });
    }
    this.cells.set(key, L); return L;
  }
  update(x: number, z: number, force = false) {
    const C = this.C, ci = Math.floor(x / 16), cj = Math.floor(z / 16), k = cj * 1000 + ci; if (k === this.last && !force) return; this.last = k;
    const R = Math.ceil(this.range / C), i0 = Math.floor(x / C), j0 = Math.floor(z / C), cnt: Record<string, number> = {}, m = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), p = new THREE.Vector3(), s = new THREE.Vector3(), col = new THREE.Color();
    for (let j = j0 - R; j <= j0 + R; j++) for (let i = i0 - R; i <= i0 + R; i++) for (const o of this.cell(i, j)) {
      if (Math.hypot(o.x - x, o.z - z) > this.range + 16) continue;
      const n = cnt[o.k] || 0; if (n >= Props.MAX) continue; cnt[o.k] = n + 1;
      const im = this.inst.get(o.k)!; im.setMatrixAt(n, m.compose(p.set(o.x, o.y, o.z), q.setFromAxisAngle(up, o.r), s.set(o.s, o.s, o.s))); if (o.c !== undefined || im.instanceColor) im.setColorAt(n, col.set(o.c ?? 0xffffff));
    }
    for (const [k2, im] of this.inst) { im.count = cnt[k2] || 0; im.visible = im.count > 0; im.instanceMatrix.needsUpdate = true; if (im.instanceColor) im.instanceColor.needsUpdate = true; }
  }
  dispose() { for (const m of this.inst.values()) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); m.dispose(); } this.group.removeFromParent(); }
  circles(x: number, z: number, out: Circle[]) {
    const C = this.C, i0 = Math.floor(x / C), j0 = Math.floor(z / C);
    for (let j = j0 - 1; j <= j0 + 1; j++) for (let i = i0 - 1; i <= i0 + 1; i++) for (const o of this.cell(i, j)) if (Math.abs(o.x - x) < 6 && Math.abs(o.z - z) < 6) out.push({ x: o.x, z: o.z, r: KINDS[o.k].r * o.s });
    return out;
  }
}

/* ---------- Settlements and landmarks ---------- */
export interface Box { x: number; z: number; hw: number; hd: number; a: number }
/** Colours of a village, by the `style` in its `data`. */
export const STYLE: Record<string, { wall: number; wood: number; roof: number; roof2: number; stone: number; lamp: number }> = {
  farm: { wall: 0xcdbb94, wood: 0x6a4c33, roof: 0xa5804a, roof2: 0x8d6b3e, stone: 0x8c8575, lamp: 0xffb65a },
  town: { wall: 0xd6c6a5, wood: 0x59402f, roof: 0x8f4434, roof2: 0x7a3a30, stone: 0x958d7c, lamp: 0xffb65a },
  fen: { wall: 0x8a7a58, wood: 0x54452f, roof: 0x5f6a3e, roof2: 0x505a37, stone: 0x6f6f5c, lamp: 0x9be8b0 },
  kiln: { wall: 0xa56a4a, wood: 0x40302c, roof: 0x5a3a36, roof2: 0x4a3030, stone: 0x5a4a48, lamp: 0xff7a35 },
  iron: { wall: 0xc4bdac, wood: 0x4b423c, roof: 0x44546a, roof2: 0x394859, stone: 0x9c978a, lamp: 0xffd58a },
  frost: { wall: 0xb8c4cc, wood: 0x5b5a5c, roof: 0xdde8ef, roof2: 0x8fa9ba, stone: 0x8495a3, lamp: 0x9adfff },
  storm: { wall: 0x8c8c8e, wood: 0x4a3c3c, roof: 0x3f5358, roof2: 0x33454b, stone: 0x6c6f78, lamp: 0xc7b2ff },
};
/** A house, `w` by `d`, with its door to +z. Fen houses stand on stilts, and storm ones are stacked. */
export function house(g: Geo, S: typeof STYLE.farm, st: string, w: number, d: number, h: number, r: Rng) {
  const lift = st === 'fen' ? 1.1 : 0.35;
  if (st === 'fen') for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) g.add(P.cyl(0.8, 5), S.wood, [a * w * 0.42, 0.2, b * d * 0.42], [0.2, 2.6, 0.2]);
  g.add(P.box(), S.stone, [0, lift / 2 - 0.3, 0], [w + 0.4, lift + 0.7, d + 0.4], [0, 0, 0], { ao: 0.5 });
  if (st === 'storm') { // pagoda
    for (let i = 0; i < 2; i++) { const k = 1 - i * 0.32; g.add(P.box(), S.wall, [0, lift + h * 0.4 + i * h * 1.05, 0], [w * k, h * 0.85, d * k], [0, 0, 0], { ao: 0.3 }); g.add(P.cone(4), S.roof, [0, lift + h * 1.02 + i * h * 1.05, 0], [w * k * 0.98, h * 0.55, d * k * 0.98], [0, Math.PI / 4, 0], { top: S.roof2 }); }
  } else {
    g.add(P.box(), S.wall, [0, lift + h / 2, 0], [w, h, d], [0, 0, 0], { ao: 0.35 });
    g.add(P.prism(), S.roof, [0, lift + h - 0.05, 0], [w + 1.1, h * 0.85, d + 0.9], [0, 0, 0], { jit: 0.08 });
    g.add(P.prism(), S.roof2, [0, lift + h + 0.16, 0], [w * 0.55, h * 0.82, d + 1.05]);
    for (const a of [-1, 1]) for (const b of [-1, 1]) g.add(P.box(), S.wood, [a * w / 2, lift + h / 2, b * d / 2], [0.28, h, 0.28]);
    g.add(P.box(), S.wood, [0, lift + h - 0.15, d / 2 + 0.02], [w, 0.22, 0.12]); g.add(P.box(), S.wood, [w / 2 + 0.02, lift + h * 0.5, 0], [0.12, 0.2, d]); g.add(P.box(), S.wood, [-w / 2 - 0.02, lift + h * 0.5, 0], [0.12, 0.2, d]);
  }
  g.add(P.box(), S.wood, [0, lift + 1.05, d / 2 + 0.05], [1.25, 2.1, 0.16]); g.add(P.box(), S.stone, [0, lift * 0.5, d / 2 + 0.7], [1.8, lift, 1]);
  for (const sx of [-1, 1]) if (w > 5) { g.add(P.box(), S.wood, [sx * w * 0.32, lift + h * 0.55, d / 2 + 0.03], [1, 1.1, 0.12]); g.add(P.box(), S.lamp, [sx * w * 0.32, lift + h * 0.55, d / 2 + 0.07], [0.75, 0.85, 0.1], [0, 0, 0], { glow: 0.7 }); }
  g.add(P.box(), S.lamp, [w / 2 + 0.05, lift + h * 0.55, d * 0.2], [0.1, 0.8, 0.7], [0, 0, 0], { glow: 0.6 });
  if (st !== 'storm' && r() > 0.3) g.add(P.box(), S.stone, [w * 0.28, lift + h * 1.6, -d * 0.2], [0.8, h * 1.1, 0.8], [0, 0, 0], { jit: 0.05 });
}
export function lamp(g: Geo, c: number, x: number, y: number, z: number) { g.add(P.cyl(0.8, 5), 0x3a332d, [x, y + 1.4, z], [0.09, 2.8, 0.09]); g.add(P.oct(), c, [x, y + 2.95, z], [0.22, 0.32, 0.22], [0, 0, 0], { glow: 1.6 }); g.add(P.cone(5), 0x3a332d, [x, y + 3.35, z], [0.32, 0.25, 0.32]); }
export function stall(g: Geo, cloth: number, x: number, y: number, z: number, a: number, hung?: number[]) {
  const b = g.base.clone(); g.base.multiply(new THREE.Matrix4().makeRotationY(a).setPosition(x, y, z));
  g.add(P.box(), 0x6d5038, [0, 0.55, 0.5], [3, 1.1, 0.9]); for (const i of [-1, 1]) { g.add(P.box(), 0x59402f, [i * 1.45, 1.3, 0.9], [0.12, 2.6, 0.12]); g.add(P.box(), 0x59402f, [i * 1.45, 1.5, -0.9], [0.12, 3, 0.12]); }
  for (let i = 0; i < 6; i++) g.add(P.box(), i % 2 ? 0xe5d9bf : cloth, [-1.38 + i * 0.55, 2.8, 0], [0.55, 0.07, 2.5], [0.2, 0, 0]);
  if (hung) { // rolls of cloth on the table, and finished things on a rail to either side
    hung.slice(0, 6).forEach((c, i) => g.add(P.cyl(1, 8), c, [-1.15 + i * 0.46, 1.24, 0.5], [0.15, 0.8, 0.15], [1.57, 0, 0]));
    for (const s of [-1, 1]) { g.add(P.box(), 0x59402f, [s * 2.45, 1.05, 0.75], [0.1, 2.1, 0.1]); g.add(P.box(), 0x59402f, [s * 1.95, 2.02, 0.75], [1.1, 0.08, 0.08]); for (let i = 0; i < 2; i++) { const c = hung[(i * 2 + (s > 0 ? 4 : 0)) % hung.length], X = s * (1.72 + i * 0.44); g.add(P.box(), c, [X, 1.66, 0.75], [0.36, 0.62, 0.14]); g.add(P.box(), hung[(i * 2 + 1 + (s > 0 ? 4 : 0)) % hung.length], [X, 1.08, 0.75], [0.42, 0.56, 0.17]); g.add(P.box(), 0x4a382c, [X, 1.35, 0.75], [0.38, 0.05, 0.16]); } }
  } else for (let i = 0; i < 6; i++) g.add(P.ico(0), [0xb8483a, 0xd8a440, 0x5a7a45, 0x6a8a9c][i % 4], [-1.2 + i * 0.48, 1.22, 0.45], 0.17, [i, i, 0]);
  g.base.copy(b);
}

export class Settlements {
  group = new THREE.Group(); boxes: Box[] = []; circles: Circle[] = []; lamps: THREE.Vector3[] = [];
  spots: Record<string, { doors: { x: number; z: number; a: number }[]; stalls: { x: number; z: number; a: number }[] }> = {};
  meshes: { m: THREE.Mesh; x: number; z: number; r: number }[] = [];
  constructor(private t: Terrain<any>) {
    for (const p of t.land.places) {
      const g = new Geo(), r = rng(hashStr(p.id)), y = t.height(p.x, p.z);
      const k = p.make ?? p.kind, own = t.land.build?.[k];
      if (own) own(g, p, r, y, t);
      else if (k === 'village') this.village(g, p, r, y);
      else if (k === 'waystone') this.waystone(g, p, y);
      else if (k === 'dungeon') this.entrance(g, p, y, r);
      else if (k === 'camp') this.camp(g, p, y, r);
      else if (k === 'boss') this.arena(g, p, y, r);
      else if (k === 'battlefield') this.battlefield(g, p, r);
      else if (k === 'ring') { this.loom(p); continue; }
      const m = new THREE.Mesh(g.build(), SMAT); m.castShadow = true; m.receiveShadow = true; this.group.add(m); this.meshes.push({ m, x: p.x, z: p.z, r: p.r });
    }
    for (const q of t.land.sights ?? []) { const g = new Geo(); this.sight(g, q, rng(hashStr(q.id)), t.height(q.x, q.z)); const m = new THREE.Mesh(g.build(), SMAT); m.castShadow = m.receiveShadow = true; this.group.add(m); this.meshes.push({ m, x: q.x, z: q.z, r: 12 }); }
  }
  private at(g: Geo, x: number, y: number, z: number, a: number) { g.base.makeRotationY(a).setPosition(x, y, z); }
  private village(g: Geo, p: Place, r: Rng, y: number) {
    const st = p.data.style, S = STYLE[st], n = p.data.houses, F = p.flat!, sp = this.spots[p.id] = { doors: [], stalls: [] } as any;
    let placed = 0;
    for (let tries = 0; tries < 400 && placed < n; tries++) {
      const ring = placed < n * 0.45 ? 0.5 : 0.82, a = r() * 6.283, d = F * (ring + (r() - 0.5) * 0.2), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d;
      const big = st === 'town' || st === 'iron', w = rand(5.5, big ? 9 : 7.5, r), dd = rand(5.5, big ? 8.5 : 7.5, r), h = rand(2.8, big ? 5.4 : 3.5, r), R = Math.hypot(w, dd) / 2 + 1.6;
      if (this.t.onRoad(x, z) > 0 || [0, 1, 2, 3].some(q => this.t.onRoad(x + Math.cos(q * 1.57) * R * 0.8, z + Math.sin(q * 1.57) * R * 0.8) > 0.1)) continue;
      if (this.boxes.some(b => Math.hypot(b.x - x, b.z - z) < R + Math.hypot(b.hw, b.hd) + 0.6)) continue;
      const face = Math.atan2(p.x - x, p.z - z) + (r() - 0.5) * 0.3; this.at(g, x, y, z, face); house(g, S, st, w, dd, h, r);
      this.boxes.push({ x, z, hw: w / 2 + 0.2, hd: dd / 2 + 0.2, a: face }); sp.doors.push({ x: x + Math.sin(face) * (dd / 2 + 1.9), z: z + Math.cos(face) * (dd / 2 + 1.9), a: face }); placed++;
    }
    g.base.identity();
    // Square: well or statue, stalls, lamps, banners
    this.circles.push({ x: p.x + 6, z: p.z + 5, r: 1.6 });
    if (st === 'town' || st === 'iron') { g.add(P.cyl(0.9, 8), S.stone, [p.x + 6, y + 0.6, p.z + 5], [1.6, 1.4, 1.6]); g.add(P.cyl(0.7, 6), 0x7d8a82, [p.x + 6, y + 2.6, p.z + 5], [0.5, 2.8, 0.5]); g.add(P.ico(0), 0x7d8a82, [p.x + 6, y + 4.3, p.z + 5], 0.4); g.add(P.box(), 0x7d8a82, [p.x + 6.7, y + 3.7, p.z + 5], [0.14, 3.4, 0.2], [0, 0, 0.1]); }
    else { g.add(P.cyl(0.95, 9), S.stone, [p.x + 6, y + 0.4, p.z + 5], [1.3, 1.1, 1.3]); g.add(P.cyl(1, 9), 0x2a3d44, [p.x + 6, y + 0.96, p.z + 5], [1, 0.03, 1]); for (const i of [-1, 1]) g.add(P.box(), S.wood, [p.x + 6 + i * 1.15, y + 1.4, p.z + 5], [0.16, 2.4, 0.16]); g.add(P.prism(), S.roof, [p.x + 6, y + 2.5, p.z + 5], [3, 0.8, 1.8]); }
    const big4 = st === 'town' || st === 'iron', ns = big4 ? 4 : 2;
    for (let i = 0; i < ns; i++) { const a = 2.2 + i * (st === 'town' || st === 'iron' ? 0.62 : 0.75), d = F * 0.27, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, f = Math.atan2(p.x - x, p.z - z); stall(g, [0xa8392e, 0x2f6a72, 0xb98a34, 0x5b7a48][i], x, y, z, f); this.boxes.push({ x, z, hw: 1.7, hd: 1.1, a: f }); sp.stalls.push({ x: x + Math.sin(f) * 2.3, z: z + Math.cos(f) * 2.3, a: f, bx: x - Math.sin(f) * 0.5, bz: z - Math.cos(f) * 0.5 }); }
    if (p.hung) { // The tailor sets up wherever there is room left round the square
      for (let i = 0; i < 40; i++) { const a = 2.2 + (big4 ? 2.48 : 1.5) + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * 0.14, d = F * (big4 ? 0.31 : 0.33), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, f = Math.atan2(p.x - x, p.z - z), side = (k: number) => this.t.onRoad(x + Math.cos(f) * k, z - Math.sin(f) * k); if (i < 39 && (side(0) > 0 || side(2.6) > 0 || side(-2.6) > 0 || this.boxes.some(b => Math.hypot(b.x - x, b.z - z) < 3.4 + Math.max(b.hw, b.hd)) || this.circles.some(c => Math.hypot(c.x - x, c.z - z) < 3 + c.r))) continue;
        stall(g, p.hung[2] ?? p.hung[0], x, y, z, f, p.hung); this.boxes.push({ x, z, hw: 2.6, hd: 1.1, a: f }); sp.stalls.push({ x: x + Math.sin(f) * 2.3, z: z + Math.cos(f) * 2.3, a: f, bx: x - Math.sin(f) * 0.5, bz: z - Math.cos(f) * 0.5 }); break; }
    }
    for (let i = 0; i < 10; i++) { const a = i * 0.628 + 0.2, d = F * (i % 2 ? 0.36 : 0.68), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (this.t.onRoad(x, z) > 0.5 || this.boxes.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.hw, b.hd) + 1)) continue; lamp(g, S.lamp, x, y, z); this.lamps.push(new THREE.Vector3(x, y + 3, z)); this.circles.push({ x, z, r: 0.2 }); }
    for (let i = 0; i < 26; i++) { const a = r() * 6.28, d = F * rand(0.3, 0.95, r), x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; if (this.t.onRoad(x, z) > 0.1 || this.boxes.some(b => Math.hypot(b.x - x, b.z - z) < Math.max(b.hw, b.hd) + 1.4)) continue; const k = r(); if (k < 0.4) g.add(P.cyl(0.9, 8), S.wood, [x, y + 0.5, z], [0.42, 1, 0.42], [0, 0, 0], { top: 0x8a6a4a }); else if (k < 0.7) g.add(P.box(), 0x7d5f42, [x, y + 0.4, z], [0.9, 0.8, 0.9], [0, r() * 3, 0]); else g.add(P.cyl(1, 8), 0xc9a95a, [x, y + 0.45, z], [0.7, 1, 0.7], [1.57, r() * 3, 0]); this.circles.push({ x, z, r: 0.5 }); }
    // Walls or fences
    if (st === 'town' || st === 'iron') { const H = st === 'iron' ? 6 : 4, R = F * 1.06, seg = 44; for (let i = 0; i < seg; i++) { const a = i / seg * 6.283, x = p.x + Math.cos(a) * R, z = p.z + Math.sin(a) * R; if (this.nearRoad(x, z, 6)) continue; g.add(P.box(), S.stone, [x, y + H / 2 - 0.6, z], [R * 6.283 / seg + 0.4, H, 1.3], [0, -a + 1.571, 0], { ao: 0.4 }); g.add(P.box(), S.wood, [x, y + H - 0.4, z], [R * 6.283 / seg + 0.4, 0.4, 1.7], [0, -a + 1.571, 0]); this.boxes.push({ x, z, hw: R * 3.1416 / seg + 0.2, hd: 0.8, a: -a + 1.571 }); if (i % 6 === 0) { g.add(P.cyl(0.92, 8), S.stone, [x, y + H * 0.7, z], [1.9, H * 1.6, 1.9]); g.add(P.cone(8), S.roof, [x, y + H * 1.5 + 1.4, z], [2.4, 2.8, 2.4]); } } }
    else for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283, R = F * 1.08, x = p.x + Math.cos(a) * R, z = p.z + Math.sin(a) * R; if (this.nearRoad(x, z, 5) || r() < 0.12) continue; const hy = this.t.height(x, z); g.add(P.box(), S.wood, [x, hy + 0.8, z], [R * 0.15, 0.13, 0.1], [0, -a + 1.571, (r() - 0.5) * 0.1]); g.add(P.box(), S.wood, [x, hy + 0.45, z], [R * 0.15, 0.13, 0.1], [0, -a + 1.571, (r() - 0.5) * 0.1]); g.add(P.box(), S.wood, [x, hy + 0.5, z], [0.18, 1.4, 0.18]); }
  }
  /** The small places in `SIGHTS`: a house on its own, one up a tree, a hole in the ice, a garden that nobody visits. */
  private sight(g: Geo, q: Sight, r: Rng, y: number) {
    const at = (x: number, z: number) => [q.x + x * Math.cos(q.a) + z * Math.sin(q.a), q.z - x * Math.sin(q.a) + z * Math.cos(q.a)] as const, solid = (x: number, z: number, R: number) => { const [a, b] = at(x, z); this.circles.push({ x: a, z: b, r: R }); }; this.at(g, q.x, y, q.z, q.a);
    if (q.kind === 'house') { const w = q.style === 'iron' ? 9 : 6.6, d = 6.4; house(g, STYLE[q.style!], q.style!, w, d, 3.3, r); this.boxes.push({ x: q.x, z: q.z, hw: w / 2 + 0.2, hd: d / 2 + 0.2, a: q.a }); /* A door that somebody has taken trouble over. */ if (q.style === 'farm') { g.add(P.box(), 0x9a3b2a, [0, 1.42, d / 2 + 0.16], [1.3, 2.14, 0.08]); for (const h of [0.8, 2]) g.add(P.box(), 0xd8b060, [-0.42, h, d / 2 + 0.22], [0.4, 0.09, 0.05]); g.add(P.box(), 0x8a6a4a, [2.6, 0.5, d / 2 + 1.6], [2, 0.12, 0.7]); for (const s of [-0.8, 0.8]) g.add(P.box(), 0x6a4c33, [2.6 + s, 0.22, d / 2 + 1.6], [0.12, 0.46, 0.5]); solid(2.6, d / 2 + 1.6, 0.9); } else for (let i = 0; i < 6; i++) { const X = -3 + (i % 3) * 1.5, Z = d / 2 + 5.4 + Math.floor(i / 3) * 1.7; g.add(P.box(), 0x8a6a4a, [X, 0.55, Z], [1, 0.08, 0.55]); g.add(P.box(), 0x6a4c33, [X, 0.28, Z], [0.8, 0.5, 0.1]); g.add(P.box(), 0x7a5a3e, [X, 0.32, Z + 0.7], [0.8, 0.08, 0.3]); solid(X, Z, 0.55); } }
    else if (q.kind === 'treehouse') { g.add(P.cyl(0.72, 9), 0x5a4432, [0, 4, 0], [1.5, 9, 1.5], [0, 0, 0], { jit: 0.12, ao: 0.3 }); for (let i = 0; i < 5; i++) { const a = i * 1.257; g.add(P.cyl(0.4, 5), 0x5a4432, [Math.cos(a) * 1.6, 0.3, Math.sin(a) * 1.6], [0.5, 2.4, 0.5], [Math.sin(a) * 1.15, 0, -Math.cos(a) * 1.15]); g.add(P.cyl(0.45, 5), 0x5a4432, [Math.cos(a + 0.5) * 2, 9, Math.sin(a + 0.5) * 2], [0.5, 4.6, 0.5], [Math.sin(a + 0.5) * 0.8, 0, -Math.cos(a + 0.5) * 0.8]); }
      for (let i = 0; i < 9; i++) { const a = i * 0.7 + r(), d = i ? 2.4 + r() * 2.4 : 0; g.add(P.ico(1), [0x4f7038, 0x5d7f3f, 0x46632f][i % 3], [Math.cos(a) * d, 11.4 + r() * 2.2, Math.sin(a) * d], [2.7, 2, 2.7], [r(), r() * 3, 0], { jit: 0.35, top: 0x8aa85a }); }
      g.add(P.box(), 0x7a5c40, [0, 6.6, 1.2], [4.2, 0.2, 4.2]); g.add(P.box(), 0xb09a70, [0, 7.7, 1.5], [2.4, 2, 2.2]); g.add(P.prism(), 0xa5804a, [0, 8.7, 1.5], [3.1, 1.2, 2.8]); g.add(P.box(), 0x4a3626, [0.4, 7.4, 2.64], [0.7, 1.4, 0.08]); g.add(P.box(), 0xffb65a, [-0.6, 7.8, 2.64], [0.5, 0.5, 0.08], [0, 0, 0], { glow: 0.9 }); for (let i = 0; i < 15; i++) g.add(P.box(), 0x8a6a4a, [-1.4, 0.4 + i * 0.44, 3], [0.62, 0.07, 0.09]); for (const s of [-0.3, 0.3]) g.add(P.box(), 0x6a4c33, [-1.4 + s, 3.4, 3], [0.07, 6.6, 0.07]);
      g.add(P.box(), 0xd8ccb0, [4.4, 2.2, 2], [0.03, 0.03, 6]); g.add(P.box(), 0x6a4c33, [4.4, 1.2, 5], [0.1, 2.4, 0.1]); g.add(P.box(), 0x6a4c33, [4.4, 1.2, -1], [0.1, 2.4, 0.1]); [0xe8e2d4, 0xb8483a, 0xe8e2d4, 0x6a8a9c].forEach((c, i) => g.add(P.box(), c, [4.4, 1.75, 0 + i * 1.2], [0.05, 0.85, 0.7], [0, 0, (r() - 0.5) * 0.16])); solid(0, 0, 1.7); }
    else if (q.kind === 'hole') { g.add(P.cyl(1, 22), 0xe8f2f8, [0, 0.05, 0], [2.1, 0.16, 2.1]); g.add(P.cyl(1, 22), 0x0c2c3e, [0, 0.14, 0], [1.6, 0.03, 1.6]); g.add(P.tor(0.05, 24), 0x9adfff, [0, 0.16, 0], [1.6, 1.6, 1.6], [1.5708, 0, 0], { glow: 0.6 }); if (q.seat) { g.add(P.box(), 0x7a5a3e, [2.6, 0.5, 0], [0.55, 0.08, 0.55]); g.add(P.box(), 0x7a5a3e, [2.85, 0.9, 0], [0.07, 0.8, 0.55]); for (const a of [-0.22, 0.22]) for (const b of [-0.22, 0.22]) g.add(P.box(), 0x6a4c33, [2.6 + a, 0.25, b], [0.06, 0.5, 0.06]); g.add(P.box(), 0xf4ecd8, [2.6, 0.56, 0], [0.3, 0.02, 0.22], [0, 0.3, 0]); solid(2.6, 0, 0.4); }
      if (!q.plain) { g.add(P.cyl(0.9, 5), 0x59402f, [-2.3, 1.3, -0.5], [0.07, 2.6, 0.07]); g.add(P.box(), 0x3f8aa8, [-1.75, 2.2, -0.5], [1.05, 0.62, 0.03]); g.add(P.ico(1), 0xf0e2b0, [-1.8, 2.2, -0.47], [0.28, 0.15, 0.03]); g.add(P.cone(3), 0xf0e2b0, [-2.12, 2.2, -0.47], [0.13, 0.2, 0.03], [0, 0, -1.57]); g.add(P.cyl(1, 6), 0xd8b070, [-1.4, 0.24, -0.3], [0.04, 2, 0.04], [0, 0, 1.45]); } }
    else if (q.kind === 'garden') { for (let i = 0; i < 11; i++) { const X = -2.6 + (i % 4) * 1.7 + (i > 7 ? 0.8 : 0), Z = -3.6 + Math.floor(i / 4) * 1.7; g.add(P.box(), 0x3a2f26, [X, 0.08, Z], [1, 0.16, 1.2], [0, 0, 0], { jit: 0.04 }); g.add(P.box(), 0x9a958a, [X, 0.36, Z - 0.6], [0.5, 0.6, 0.1], [(r() - 0.5) * 0.2, 0, (r() - 0.5) * 0.2]); for (let k = 0; k < 5; k++) { const a = X - 0.34 + (k % 3) * 0.34, b = Z - 0.2 + Math.floor(k / 3) * 0.4; g.add(P.box(), 0x4a6a3a, [a, 0.3, b], [0.03, 0.4, 0.03]); g.add(P.ico(0), 0x1a1520, [a, 0.54, b], 0.1, [k, k, 0], { top: 0x4a3a60 }); } } for (let i = 0; i < 18; i++) { if (i === 8 || i === 9) continue; const e = i < 10; g.add(P.box(), 0x59503f, [e ? -4 + i * 0.9 : i < 14 ? -4 : 4.2, 0.4, e ? 1.4 : -4.2 + ((i - 10) % 4) * 1.6], [0.12, 0.8, 0.12]); } }
    else { g.add(P.cyl(0.8, 9), 0x8d8a80, [0, 0.45, 0], [0.7, 0.9, 0.7], [0, 0, 0], { jit: 0.06 }); g.add(P.cyl(1, 14), 0x9a978c, [0, 1, 0], [1.3, 0.35, 1.3], [0, 0, 0], { jit: 0.04 }); g.add(P.cyl(1, 14), 0x2a4a48, [0, 1.17, 0], [1.05, 0.03, 1.05]); g.add(P.tor(0.04, 18), 0xe2503c, [0, 1.2, 0], [0.5, 0.5, 0.5], [1.5708, 0, 0], { glow: 1.1 }); solid(0, 0, 1.4); }
    g.base.identity();
  }
  private nearRoad(x: number, z: number, d: number) { for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) if (this.t.onRoad(x + i * d * 0.7, z + j * d * 0.7) > 0.05) return true; return false; }
  private waystone(g: Geo, p: Place, y: number) {
    g.add(P.cyl(0.9, 8), 0x8d8678, [p.x, y + 0.1, p.z], [2.3, 0.5, 2.3]); g.add(P.cyl(0.55, 5), 0x6f6a63, [p.x, y + 1.9, p.z], [0.62, 3.4, 0.45], [0, 0.3, 0.05], { jit: 0.12 });
    g.add(P.tor(0.09, 16), 0xe2503c, [p.x, y + 3.9, p.z], 0.75, [0, 0.3, 0], { glow: 1.5 }); for (let i = 0; i < 4; i++) g.add(P.box(), 0xe2503c, [p.x + 0.1, y + 0.9 + i * 0.6, p.z], [0.95 - i * 0.12, 0.05, 0.75 - i * 0.1], [0, 0.3, 0.2], { glow: 1 });
    this.circles.push({ x: p.x, z: p.z, r: 0.8 });
  }
  private entrance(g: Geo, p: Place, y: number, r: Rng) {
    if (p.data?.pit) return; // The ground gives way here instead.
    const c = ({ crypt: 0x8a8374, keep: 0x8d8778, cave: 0x7b7466, fen: 0x6d7360, ember: 0x4b4044, ice: 0x9fc0d4, storm: 0x686c78 } as any)[p.data.theme];
    // Face the nearest road so the mouth is findable once you are close.
    this.at(g, p.x, y, p.z, 0);
    for (const s of [-1, 1]) g.add(P.box(), c, [s * 2.3, 1.9, 0], [1.3, 4.4, 2.4], [0, 0, s * 0.05], { jit: 0.2, ao: 0.4 });
    g.add(P.box(), c, [0, 4.3, 0], [6.4, 1.2, 2.8], [0, 0, 0.03], { jit: 0.2 }); g.add(P.box(), 0x0a0808, [0, 1.7, -0.5], [3.4, 4, 0.4]); g.add(P.ico(1), c, [0, 1.6, -4], [6, 4.6, 4], [0, 0, 0], { jit: 1.1, top: 0xa29a88 });
    for (let i = 0; i < 3; i++) g.add(P.box(), c, [0, -0.1 - i * 0.05, 1.6 + i * 0.8], [4 + i * 0.5, 0.4, 0.8]);
    g.add(P.tor(0.05, 18), 0xe2503c, [0, 4.35, 1.45], 0.42, [0, 0, 0], { glow: 1.2 });
    if (p.data?.walls) for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.4, R = 14 + r() * 5; if (Math.abs(Math.sin(a)) < 0.2) continue; g.add(P.box(), 0x8d8778, [Math.cos(a) * R, 1.6 + r() * 2.4, Math.sin(a) * R - 4], [5.5, 4 + r() * 5, 1.4], [0, -a + 1.57, (r() - 0.5) * 0.18], { jit: 0.3, ao: 0.3 }); this.boxes.push({ x: p.x + Math.cos(a) * R, z: p.z + Math.sin(a) * R - 4, hw: 2.8, hd: 0.9, a: -a + 1.57 }); }
    g.base.identity(); this.boxes.push({ x: p.x, z: p.z - 4, hw: 5, hd: 3.4, a: 0 }, { x: p.x - 2.3, z: p.z, hw: 0.7, hd: 1.2, a: 0 }, { x: p.x + 2.3, z: p.z, hw: 0.7, hd: 1.2, a: 0 });
  }
  private camp(g: Geo, p: Place, y: number, r: Rng) {
    for (let i = 0; i < 5; i++) { const a = i * 1.26 + r(), d = p.flat! * 0.62, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d; g.add(P.prism(), [0x8d7a5c, 0x7a6448, 0x6c4a3c][i % 3], [x, y, z], [3.4, 2.5, 4], [0, -a + 1.57, 0], { jit: 0.1 }); this.circles.push({ x, z, r: 1.8 }); }
    for (let i = 0; i < 7; i++) g.add(P.ico(0), 0x6b665e, [p.x + Math.cos(i * 0.9) * 1, y + 0.12, p.z + Math.sin(i * 0.9) * 1], 0.26); g.add(P.cone(5), 0xff8a35, [p.x, y + 0.6, p.z], [0.45, 1.2, 0.45], [0, 0, 0], { glow: 2, top: 0xffd060 }); this.lamps.push(new THREE.Vector3(p.x, y + 1.6, p.z)); this.circles.push({ x: p.x, z: p.z, r: 1 });
    for (let i = 0; i < 9; i++) { const a = i * 0.7 + 0.3, R = p.flat! * 1.02, x = p.x + Math.cos(a) * R, z = p.z + Math.sin(a) * R; if (this.nearRoad(x, z, 3)) continue; g.add(P.cone(4), 0x5a4532, [x, this.t.height(x, z) + 1, z], [0.25, 3, 0.25], [0.3 * Math.sin(a), 0, -0.3 * Math.cos(a)]); }
  }
  private arena(g: Geo, p: Place, y: number, r: Rng) { for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, R = p.flat! * 1.05, x = p.x + Math.cos(a) * R, z = p.z + Math.sin(a) * R, h = 3 + r() * 5; g.add(P.cyl(0.6, 5), 0x6d675f, [x, this.t.height(x, z) + h * 0.4, z], [1.1, h, 0.8], [(r() - 0.5) * 0.3, r() * 3, (r() - 0.5) * 0.3], { jit: 0.35, top: 0x9a9385 }); this.circles.push({ x, z, r: 1.1 }); } g.add(P.tor(0.02, 40), 0xe2503c, [p.x, y + 0.08, p.z], [p.flat! * 0.8, p.flat! * 0.8, 1], [1.5708, 0, 0], { glow: 0.7 }); }
  private battlefield(g: Geo, p: Place, r: Rng) {
    for (let i = 0; i < 90; i++) { const a = r() * 6.28, d = Math.sqrt(r()) * p.r, x = p.x + Math.cos(a) * d, z = p.z + Math.sin(a) * d, y = this.t.height(x, z), k = r(); if (this.t.land.places.some(q => q.data?.pit && Math.hypot(x - q.x, z - q.z) < 4)) continue;
      if (k < 0.45) g.add(P.cyl(1, 8), [0x7a4038, 0x4d5a66, 0x8a7446][i % 3], [x, y + 0.25, z], [0.62, 0.1, 0.62], [rand(0.9, 1.8, r), r() * 6, 0], { jit: 0.05 }); else if (k < 0.8) { g.add(P.box(), 0x8d8a84, [x, y + 0.6, z], [0.09, 1.5, 0.04], [rand(-0.4, 0.4, r), r() * 3, rand(-0.4, 0.4, r)]); g.add(P.box(), 0x5a4432, [x, y + 1.15, z], [0.4, 0.07, 0.08], [0, r() * 3, 0]); } else g.add(P.cyl(0.7, 4), 0x4d3f31, [x, y + 1.3, z], [0.07, 3, 0.07], [rand(-0.35, 0.35, r), 0, rand(-0.35, 0.35, r)]); }
  }
  /** A broken ring, tall enough to be seen from anywhere. */
  private loom(p: Place) {
    const g = new Geo(), y = this.t.height(p.x, p.z), R = 95;
    for (let i = 0; i < 46; i++) { const a = -1.15 + i / 45 * 5.4, w = 1 + Math.sin(i * 1.7) * 0.18; g.add(P.box(), 0xbfaeb0, [p.x + Math.cos(a) * R, y + 118 + Math.sin(a) * R, p.z], [13 * w, 15.5, 12 * w], [0, 0, a], { jit: 2.2, top: 0xe6d8d2 }); }
    for (const s of [-1, 1]) g.add(P.cyl(0.55, 7), 0xa9999c, [p.x + s * 62, y + 24, p.z], [15, 82, 15], [0, 0, s * 0.3], { jit: 2.5, top: 0xcdbfbd });
    for (let i = 0; i < 34; i++) { const x = -78 + i * 4.7, top = Math.sqrt(Math.max(0, R * R - x * x)) - 5; g.add(P.box(), 0xe8402f, [p.x + x, y + 118 + (i % 3 ? 0 : top * 0.4), p.z + Math.sin(i * 2.1) * 3], [0.55, (i % 3 ? 2 : 1.2) * top, 0.55], [0, 0, Math.sin(i * 5) * 0.03], { glow: 1.4 }); }
    const m = new THREE.Mesh(g.build(), LMAT); m.frustumCulled = false; this.group.add(m);
  }
  dispose() { this.group.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) m.geometry.dispose(); }); this.group.removeFromParent(); }
  update(x: number, z: number, range: number) { for (const o of this.meshes) o.m.visible = Math.hypot(o.x - x, o.z - z) < range + o.r; }
}
const SMAT = paintMat();
const LMAT = (() => { const m = paintMat(); const f = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { f(s, r); s.fragmentShader = s.fragmentShader.replace('#include <fog_fragment>', '#ifdef USE_FOG\nfloat ff=(1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth));ff*=vGlow>.5?.28:.8;gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,ff);\n#endif'); }; m.customProgramCacheKey = () => 'loom'; return m; })();
