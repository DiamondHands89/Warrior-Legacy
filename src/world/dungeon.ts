import * as THREE from 'three';
import { Geo, P, paintMat } from './geo';
import { pick, rand, rng, type Rng } from '../core/util';

export const THEME: Record<string, { wall: number; floor: number; trim: number; glow: number; amb: number; fog: number; fogD: number }> = {
  crypt: { wall: 0x6d665c, floor: 0x57514a, trim: 0x8d8472, glow: 0xff9a4a, amb: 0x9a8c86, fog: 0x15100f, fogD: 0.034 }, keep: { wall: 0x7a7468, floor: 0x5d5850, trim: 0x9a8f78, glow: 0xffa650, amb: 0xa89a8c, fog: 0x18130f, fogD: 0.03 },
  cave: { wall: 0x5d5a54, floor: 0x4d4a42, trim: 0x7a7466, glow: 0x7fe0c0, amb: 0x7f9690, fog: 0x0c1312, fogD: 0.036 }, fen: { wall: 0x4f5a48, floor: 0x434a3a, trim: 0x7a8a5c, glow: 0x9bffb0, amb: 0x86a088, fog: 0x0c140f, fogD: 0.036 },
  ember: { wall: 0x4a3a38, floor: 0x372c2c, trim: 0x7a4a38, glow: 0xff6a20, amb: 0xb07a66, fog: 0x1c0c08, fogD: 0.03 }, ice: { wall: 0x86a6bc, floor: 0x7694aa, trim: 0xd8ecf6, glow: 0x7fe4ff, amb: 0xa6c4dc, fog: 0x101c26, fogD: 0.028 },
  storm: { wall: 0x565a68, floor: 0x474a56, trim: 0x8d90a8, glow: 0xb49cff, amb: 0x908cb4, fog: 0x100e1a, fogD: 0.03 },
};
export interface Room { x: number; z: number; w: number; d: number; i: number; j: number; kind: 'start' | 'fight' | 'treasure' | 'boss' }
/** Metres per tile. */
export const C = 4;

/** Seeded room-and-corridor dungeon laid out on a tile grid. */
export class Dungeon {
  group = new THREE.Group(); rooms: Room[] = []; tiles: Uint8Array; N = 64; ox = 0; oz = 0; torches: THREE.Vector3[] = []; start = new THREE.Vector3(); exit = new THREE.Vector3(); boss = new THREE.Vector3(); chests: THREE.Vector3[] = []; bossR = 10; theme: typeof THEME.crypt; seen = new Set<number>(); posts: { x: number; z: number; r: number }[] = []; /** Things that were left lying in here. */ props: { update(dt: number): void; dispose(): void }[] = [];
  constructor(seed: number, public themeId: string, nRooms: number) { const r = rng(seed); this.tiles = new Uint8Array(this.N * this.N); this.theme = THEME[themeId]; this.layout(r, nRooms); this.build(r); }
  /** Where the rooms and the ways between them are. */
  protected layout(r: Rng, nRooms: number) {
    const N = this.N, T = this.tiles;
    let cx = 32, cz = 56; const put = (i: number, j: number, w: number, d: number, kind: Room['kind']) => { const R: Room = { i, j, w, d, x: 0, z: 0, kind }; for (let b = 0; b < d; b++) for (let a = 0; a < w; a++) T[(j + b) * N + i + a] = 1; this.rooms.push(R); return R; };
    const fits = (i: number, j: number, w: number, d: number) => { if (i < 2 || j < 2 || i + w > N - 2 || j + d > N - 2) return false; for (let b = -1; b <= d; b++) for (let a = -1; a <= w; a++) if (T[(j + b) * N + i + a]) return false; return true; };
    put(cx - 1, cz - 1, 4, 4, 'start'); let prev = this.rooms[0];
    for (let n = 1; n < nRooms; n++) {
      const last = n === nRooms - 1; let ok = false; for (let t = 0; t < 260 && !ok; t++) {
        const from = last || r() < 0.72 ? prev : pick(this.rooms, r), dir = Math.floor(r() * 4), w = last ? 7 : 3 + Math.floor(r() * 3), d = last ? 7 : 3 + Math.floor(r() * 3), gap = 2 + Math.floor(r() * 3), dx = [0, 1, 0, -1][dir], dz = [-1, 0, 1, 0][dir];
        const mi = from.i + (from.w >> 1), mj = from.j + (from.d >> 1), i = dx > 0 ? from.i + from.w + gap : dx < 0 ? from.i - gap - w : mi - (w >> 1), j = dz > 0 ? from.j + from.d + gap : dz < 0 ? from.j - gap - d : mj - (d >> 1); if (!fits(i, j, w, d)) continue;
        const R = put(i, j, w, d, last ? 'boss' : r() < 0.28 ? 'treasure' : 'fight'), a = dx ? (dx > 0 ? from.i + from.w : i + w) : mi, b = dz ? (dz > 0 ? from.j + from.d : j + d) : mj; for (let g = 0; g < gap; g++) T[(dz ? b + g : b) * N + (dx ? a + g : a)] = 2; if (from === prev || last) prev = R; else if (r() < 0.5) prev = R; ok = true;
      }
    }
    if (this.rooms[this.rooms.length - 1].kind !== 'boss') this.rooms[this.rooms.length - 1].kind = 'boss';
    if (!this.rooms.some(q => q.kind === 'treasure') && this.rooms.length > 3) this.rooms[2].kind = 'treasure';
    for (const R of this.rooms) { R.x = (R.i + R.w / 2) * C; R.z = (R.j + R.d / 2) * C; }
  }
  /** A place to sit against the wall of a room, looking into it: the far wall if it has one, near the middle. */
  seat(R: Room) { let bk = 1e9, best = { x: R.x, z: R.z, a: 0 }; for (const [dx, dz, a, c] of [[0, -1, 0, 0], [-1, 0, Math.PI / 2, 2], [1, 0, -Math.PI / 2, 2], [0, 1, Math.PI, 5]]) { const n = dz ? R.w : R.d; for (let q = 0; q < n; q++) { const i = dz ? R.i + q : dx > 0 ? R.i + R.w - 1 : R.i, j = dx ? R.j + q : dz > 0 ? R.j + R.d - 1 : R.j, k = Math.abs(q - (n - 1) / 2) + c; if (k < bk && !this.open(i + dx, j + dz)) { bk = k; best = { x: (i + 0.5 + dx * 0.5) * C, z: (j + 0.5 + dz * 0.5) * C, a }; } } } return best; }
  protected open(i: number, j: number) { return i >= 0 && j >= 0 && i < this.N && j < this.N && this.tiles[j * this.N + i] > 0; }
  protected build(r: Rng) {
    const g = new Geo(), T = this.theme, N = this.N, H = 5.2, rough = ['cave', 'fen', 'ice'].includes(this.themeId) ? 0.55 : 0.06;
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { if (!this.open(i, j)) continue; const x = (i + 0.5) * C, z = (j + 0.5) * C;
      for (let a = 0; a < 2; a++) for (let b = 0; b < 2; b++) { const k = 0.86 + r() * 0.24, c = new THREE.Color(T.floor).multiplyScalar(k).getHex(); g.add(P.box(), c, [x - 1 + a * 2, -0.25 + r() * 0.04, z - 1 + b * 2], [1.97, 0.5, 1.97], [0, 0, 0]); }
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!this.open(i + dx, j + dz)) { const wx = x + dx * C * 0.5 + dx * 0.4, wz = z + dz * C * 0.5 + dz * 0.4, c = new THREE.Color(T.wall).multiplyScalar(0.85 + r() * 0.3).getHex(); g.add(P.box(), c, [wx, H / 2, wz], [dx ? 0.8 : C + 0.8, H, dz ? 0.8 : C + 0.8], [0, 0, 0], { ao: 0.55, jit: rough }); g.add(P.box(), T.trim, [wx - dx * 0.35, 0.18, wz - dz * 0.35], [dx ? 0.3 : C, 0.36, dz ? 0.3 : C], [0, 0, 0], { jit: rough * 0.3 });
        if ((i * 7 + j * 13) % 5 === 0) { const tx = wx - dx * 0.55, tz = wz - dz * 0.55; g.add(P.cone(5), 0x2c2622, [tx, 2.3, tz], [0.12, 0.4, 0.12], [Math.PI, 0, 0]); g.add(P.oct(), T.glow, [tx, 2.68, tz], [0.13, 0.25, 0.13], [0, 0, 0], { glow: 2 }); this.torches.push(new THREE.Vector3(tx - dx * 0.4, 2.9, tz - dz * 0.4)); } } }
    for (const R of this.rooms) {
      if (R.w >= 5 && R.d >= 5) for (const a of [1, R.w - 1]) for (const b of [1, R.d - 1]) { const x = (R.i + a) * C, z = (R.j + b) * C; g.add(P.cyl(0.85, 7), T.wall, [x, H / 2, z], [0.62, H, 0.62], [0, 0, 0], { ao: 0.4, jit: rough * 0.5 }); g.add(P.box(), T.trim, [x, 0.25, z], [1.6, 0.5, 1.6]); this.posts.push({ x, z, r: 0.85 }); }
      for (let q = 0; q < R.w + 2; q++) { const x = (R.i + rand(0.2, R.w - 0.2, r)) * C, z = (R.j + rand(0.2, R.d - 0.2, r)) * C, near = Math.min(x - R.i * C, (R.i + R.w) * C - x, z - R.j * C, (R.j + R.d) * C - z); if (near > 1.8) continue; const k = r(); if (k < 0.4) g.add(P.ico(0), T.wall, [x, 0.15, z], [0.5, 0.35, 0.45], [r(), r(), 0], { jit: 0.2 }); else if (k < 0.7) { g.add(P.ico(0), 0xd8d0bc, [x, 0.12, z], 0.13, [r(), r(), 0]); g.add(P.cyl(1, 4), 0xcfc6b0, [x + 0.3, 0.05, z], [0.03, 0.5, 0.03], [1.57, r() * 3, 0]); } else g.add(P.oct(), T.glow, [x, 0.3, z], [0.14, 0.45, 0.14], [r() * 0.5, 0, r() * 0.5], { glow: 0.9 }); }
      if (R.kind === 'treasure') this.chests.push(new THREE.Vector3(R.x, 0, R.z));
    }
    const s = this.rooms[0], b = this.rooms[this.rooms.length - 1]; this.start.set(s.x, 0, s.z); this.exit.set(s.x, 0, s.z + s.d * C * 0.5 - 1.2); this.boss.set(b.x, 0, b.z); this.bossR = Math.min(b.w, b.d) * C * 0.5;
    g.add(P.tor(0.02, 30), T.glow, [b.x, 0.05, b.z], [this.bossR * 0.7, this.bossR * 0.7, 1], [1.5708, 0, 0], { glow: 1 }); g.add(P.box(), 0xffe6c0, [this.exit.x, 1.7, this.exit.z + 1.1], [2.2, 3.4, 0.15], [0, 0, 0], { glow: 1.2 });
    const m = new THREE.Mesh(g.build(), paintMat()); m.receiveShadow = true; m.castShadow = false; m.frustumCulled = false; this.group.add(m);
  }
  /** Keep a circle inside the walkable tiles. */
  collide(p: { x: number; z: number }, r: number) {
    const i = Math.floor(p.x / C), j = Math.floor(p.z / C), lx = p.x - i * C, lz = p.z - j * C; if (!this.open(i, j)) { let bd = 1e9, bx = p.x, bz = p.z; for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) if (this.open(i + a, j + b)) { const x = (i + a + 0.5) * C, z = (j + b + 0.5) * C, d = Math.hypot(x - p.x, z - p.z); if (d < bd) { bd = d; bx = x; bz = z; } } if (bd > 1e8) { bx = this.start.x; bz = this.start.z; } const k = Math.min(1, (bd - C * 0.45) / Math.max(bd, 0.01)); p.x += (bx - p.x) * Math.max(k, 0.05); p.z += (bz - p.z) * Math.max(k, 0.05); return; }
    if (!this.open(i - 1, j) && lx < r) p.x = i * C + r; if (!this.open(i + 1, j) && lx > C - r) p.x = (i + 1) * C - r; if (!this.open(i, j - 1) && lz < r) p.z = j * C + r; if (!this.open(i, j + 1) && lz > C - r) p.z = (j + 1) * C - r;
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) if (!this.open(i + a, j + b) && this.open(i + a, j) && this.open(i, j + b)) { const cx = (i + (a > 0 ? 1 : 0)) * C, cz = (j + (b > 0 ? 1 : 0)) * C, dx = p.x - cx, dz = p.z - cz, d = Math.hypot(dx, dz); if (d < r && d > 1e-4) { p.x = cx + (dx / d) * r; p.z = cz + (dz / d) * r; } }
  }
  /** True when nothing solid sits between two points (used for camera and sight). */
  clear(ax: number, az: number, bx: number, bz: number) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.7); for (let q = 1; q <= n; q++) { const t = q / n; if (!this.open(Math.floor((ax + (bx - ax) * t) / C), Math.floor((az + (bz - az) * t) / C))) return false; } return true; }
  reach(ax: number, az: number, bx: number, bz: number) { const d = Math.hypot(bx - ax, bz - az), n = Math.ceil(d / 0.3); for (let q = 1; q <= n; q++) { const t = q / n; if (!this.open(Math.floor((ax + (bx - ax) * t) / C), Math.floor((az + (bz - az) * t) / C))) return (q - 1) / n; } return 1; }
  roomAt(x: number, z: number) { const i = x / C, j = z / C; return this.rooms.findIndex(r => i >= r.i && i < r.i + r.w && j >= r.j && j < r.j + r.d); }
  drawMap(g: CanvasRenderingContext2D, px: number, pz: number, S: number, scale: number) { const N = this.N; g.fillStyle = '#c9b9a0'; const q = C * scale; for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) if (this.tiles[j * N + i]) { const ri = this.roomAt((i + 0.5) * C, (j + 0.5) * C); if (ri >= 0 ? !this.seen.has(ri) : !this.rooms.some((R, n) => this.seen.has(n) && i >= R.i - 4 && i < R.i + R.w + 4 && j >= R.j - 4 && j < R.j + R.d + 4)) continue; g.fillStyle = ri === this.rooms.length - 1 ? '#a8402f' : ri >= 0 ? '#a89a84' : '#7d7364'; g.fillRect(S / 2 + (i * C - px) * scale, S / 2 + (j * C - pz) * scale, q + 0.5, q + 0.5); } }
  dispose() { for (const p of this.props) p.dispose(); this.props = []; this.group.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }); this.group.removeFromParent(); }
}
