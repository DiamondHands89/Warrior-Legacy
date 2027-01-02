import * as THREE from 'three';
import { clamp, fbm, lerp, noise, ridged, smooth } from './util';
import type { Ground, Land } from './land';

export const N = 480, CELL = 4, HALF = (N * CELL) / 2, V = N + 1;
const CH = 24, NCH = N / CH;

/** Heightfield world: everything is baked once at load into plain arrays the CPU and GPU both read. */
export class Terrain<G extends Ground = Ground> {
  h = new Float32Array(V * V);
  col = new Uint8Array(V * V * 4);   // rgb ground colour, a = grass density
  heat = new Uint8Array(V * V);      // 255 where the ground is hot (water becomes lava)
  road = new Float32Array(V * V);    // 0..1 road mask
  reg = new Uint8Array(V * V);
  group = new THREE.Group();
  hTex: THREE.DataTexture; cTex: THREE.DataTexture; grassTex: THREE.DataTexture;
  private chunks = new Map<number, THREE.Mesh>();
  private mat: THREE.MeshLambertMaterial;
  private farU = { uC: { value: new THREE.Vector2() }, uR: { value: 200 } };
  radius = 240;

  constructor(public land: Land<G>) {}
  private weights(x: number, z: number, out: number[]) {
    const s0 = this.land.seed ?? 0;
    // Soft Voronoi with warped borders so regions bleed into one another.
    const wx = x + fbm(x * 0.006, z * 0.006, 3, 71 + s0) * 130, wz = z + fbm(x * 0.006, z * 0.006, 3, 92 + s0) * 130;
    let min = 1e9; const d: number[] = [];
    for (const r of this.land.grounds) { const q = Math.hypot(wx - r.x, (wz - r.z) * 1.12); d.push(q); if (q < min) min = q; }
    let s = 0;
    for (let i = 0; i < d.length; i++) { const w = Math.pow(clamp(1 - (d[i] - min) / 110), 2); out[i] = w; s += w; }
    for (let i = 0; i < d.length; i++) out[i] /= s;
    return out;
  }

  async bake(progress: (f: number) => Promise<void>) {
    const { h, col, reg, heat, road } = this, w: number[] = [], REGIONS = this.land.grounds, PLACES = this.land.places, sights = this.land.sights ?? [], s0 = this.land.seed ?? 0;
    const far = this.land.span ? (i: number, j: number) => ((i | j) & 3) !== 0 && Math.max(Math.abs(i - N / 2), Math.abs(j - N / 2)) * CELL > this.land.span! : () => false, W = new Float32Array(V * V * REGIONS.length), { shape, tint, dry } = this.land; if (shape && REGIONS.length === 1) W.fill(1);
    for (let j = 0; j < V; j++) {
      if (j % 40 === 0) await progress(j / V * 0.6);
      for (let i = 0; i < V; i++) {
        const x = i * CELL - HALF, z = j * CELL - HALF, k = j * V + i; if (far(i, j)) continue;
        if (shape) { h[k] = shape(x, z); if (REGIONS.length === 1) { heat[k] = REGIONS[0].hot ? 255 : 0; continue; } }
        this.weights(x, z, w);
        const n = fbm(x * 0.0065, z * 0.0065, 5, 5 + s0), rd = ridged(x * 0.0052 + 9, z * 0.0052, 4, 13 + s0);
        let y = 0, best = 0, hot = 0;
        for (let r = 0; r < REGIONS.length; r++) {
          const R = REGIONS[r]; W[k * REGIONS.length + r] = w[r];
          if (w[r] > 0) y += w[r] * (R.base + n * R.amp + rd * rd * R.ridge);
          if (w[r] > w[best]) best = r; if (R.hot) hot += w[r];
        }
        reg[k] = best; heat[k] = hot * 255;
        const e = Math.max(Math.abs(x), Math.abs(z)) + noise(x * 0.01, z * 0.01, 7) * 40;
        y = lerp(y, -14, smooth(840, 930, e));
        if (!shape) h[k] = y;
      }
    }
    for (const p of PLACES) if (p.flat) {
      const y = Math.max(this.height(p.x, p.z), p.data?.style === 'fen' ? 2.2 : 3.4);
      this.stamp(p.x, p.z, p.flat, p.flat * 1.8 + 10, () => y);
    }
    for (const q of sights) if (q.flat) { const y = Math.max(this.height(q.x, q.z), 2); this.stamp(q.x, q.z, q.flat, q.flat * 1.8 + 6, () => y); }
    // Roads: resample, relax heights along the path, then carve.
    const nr = new Float32Array(V * V).fill(1e9);
    for (const line of this.land.roads ?? []) {
      const pts: [number, number, number][] = [];
      for (let s = 0; s < line.length - 1; s++) {
        const [ax, az] = line[s], [bx, bz] = line[s + 1], L = Math.hypot(bx - ax, bz - az), c = Math.ceil(L / 6);
        for (let q = 0; q < c; q++) {
          const t = q / c, wob = Math.sin(t * Math.PI) * noise(s * 3.7 + t * 2, line.length, 40) * 16;
          const x = lerp(ax, bx, t) - (bz - az) / L * wob, z = lerp(az, bz, t) + (bx - ax) / L * wob;
          pts.push([x, z, Math.max(this.height(x, z), 1.6)]);
        }
      }
      for (let pass = 0; pass < 30; pass++) for (let i = 1; i < pts.length - 1; i++) pts[i][2] = (pts[i - 1][2] + pts[i][2] * 2 + pts[i + 1][2]) / 4;
      for (const [x, z, y] of pts) {
        const i0 = Math.floor((x + HALF) / CELL), j0 = Math.floor((z + HALF) / CELL);
        for (let j = Math.max(0, j0 - 5); j <= Math.min(N, j0 + 6); j++) for (let i = Math.max(0, i0 - 5); i <= Math.min(N, i0 + 6); i++) {
          const k = j * V + i, d = Math.hypot(i * CELL - HALF - x, j * CELL - HALF - z);
          if (d < nr[k]) { nr[k] = d; road[k] = Math.max(road[k], 1 - smooth(2.5, 6, d)); (this as any)._ry ??= new Float32Array(V * V); (this as any)._ry[k] = y; }
        }
      }
    }
    const ry = ((this as any)._ry ?? h) as Float32Array;
    for (let k = 0; k < V * V; k++) if (nr[k] < 24) h[k] = lerp(ry[k], h[k], smooth(5, 22, nr[k]));
    await progress(0.7);
    // Colours
    const c = new THREE.Color(), c2 = new THREE.Color(), t = new THREE.Color();
    for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) {
      const k = j * V + i, x = i * CELL - HALF, z = j * CELL - HALF; if (far(i, j)) continue;
      const e = this.land.span && Math.max(Math.abs(x), Math.abs(z)) >= this.land.span ? 4 : 1, sx = (h[j * V + Math.min(N, i + e)] - h[j * V + Math.max(0, i - e)]) / (2 * e * CELL), sz = (h[Math.min(N, j + e) * V + i] - h[Math.max(0, j - e) * V + i]) / (2 * e * CELL);
      const slope = Math.hypot(sx, sz), m = clamp(0.5 + fbm(x * 0.03, z * 0.03, 3, 60) * 1.3), jit = 0.93 + noise(i * 0.9, j * 0.9, 3) * 0.09;
      c.setRGB(0, 0, 0); let g = 0;
      const cl = smooth(0.55, 0.95, slope), rm = road[k];
      for (let r = 0; r < REGIONS.length; r++) {
        const wt = W[k * REGIONS.length + r]; if (wt <= 0.001) continue; const R = REGIONS[r];
        t.set(R.ground[0]).lerp(c2.set(R.ground[1]), m).lerp(c2.set(R.cliff), cl).lerp(c2.set(R.path), rm * 0.85);
        if (!shape && h[k] > 52 && !R.white) t.lerp(c2.set(0xe6ecf0), smooth(52, 78, h[k]) * (1 - cl * 0.7));
        c.r += t.r * wt; c.g += t.g * wt; c.b += t.b * wt; g += wt * R.grass;
      }
      if (!dry && h[k] < 1.6) c.lerp(c2.set(heat[k] > 120 ? 0x2a1d1c : 0x9c8d68), smooth(1.6, 0.2, h[k]) * 0.75);
      g *= (1 - cl) * (1 - smooth(0.1, 0.5, rm)) * (dry ? 1 : smooth(1, 2.4, h[k])) * smooth(0.12, 0.5, m + 0.15);
      for (const p of PLACES) if (p.flat) { const d = Math.hypot(p.x - x, p.z - z); if (d < p.flat * 1.1) g *= p.kind === 'village' ? 0.12 + smooth(p.flat * 0.5, p.flat * 1.1, d) * 0.88 : 0.35; }
      if (tint) g = tint(x, z, h[k], c, g);
      c.multiplyScalar(jit).convertLinearToSRGB();
      col[k * 4] = clamp(c.r) * 255; col[k * 4 + 1] = clamp(c.g) * 255; col[k * 4 + 2] = clamp(c.b) * 255; col[k * 4 + 3] = g * 255;
    }
    if (this.land.span) for (let j = 0; j < V; j++) for (let i = 0; i < V; i++) if (far(i, j)) { // what was left out lies between its neighbours
      const a = i & ~3, b = j & ~3, c = Math.min(N, a + 4), d = Math.min(N, b + 4), u = (i - a) / 4, v = (j - b) / 4, k = j * V + i, A = b * V + a, B = b * V + c, C = d * V + a, D = d * V + c, mix = (q: ArrayLike<number>, n: number, o: number) => (q[A * n + o] * (1 - u) + q[B * n + o] * u) * (1 - v) + (q[C * n + o] * (1 - u) + q[D * n + o] * u) * v;
      h[k] = mix(h, 1, 0); heat[k] = heat[A]; reg[k] = reg[A]; for (let o = 0; o < 4; o++) col[k * 4 + o] = mix(col, 4, o); for (let r = 0; r < REGIONS.length; r++) W[k * REGIONS.length + r] = W[A * REGIONS.length + r];
    }
    await progress(0.85);
    this.buildTextures(W); this.buildFar();
    delete (this as any)._ry;
  }

  private stamp(cx: number, cz: number, r0: number, r1: number, f: () => number) {
    const y = f(), a = Math.floor((cx - r1 + HALF) / CELL), b = Math.ceil((cx + r1 + HALF) / CELL), e = Math.floor((cz - r1 + HALF) / CELL), g = Math.ceil((cz + r1 + HALF) / CELL);
    for (let j = Math.max(0, e); j <= Math.min(N, g); j++) for (let i = Math.max(0, a); i <= Math.min(N, b); i++) {
      const d = Math.hypot(i * CELL - HALF - cx, j * CELL - HALF - cz), k = j * V + i;
      this.h[k] = lerp(y, this.h[k], smooth(r0, r1, d));
    }
  }

  private buildTextures(W: Float32Array) {
    const REGIONS = this.land.grounds;
    const px = new Float32Array(V * V * 2), gr = new Uint8Array(V * V * 4), c = new THREE.Color(), c2 = new THREE.Color();
    for (let k = 0; k < V * V; k++) {
      px[k * 2] = this.h[k]; px[k * 2 + 1] = this.heat[k] / 255;
      c.setRGB(0, 0, 0); for (let r = 0; r < REGIONS.length; r++) { const w = W[k * REGIONS.length + r]; if (w > 0.001) { c2.set(REGIONS[r].grassCol[1]); c.r += c2.r * w; c.g += c2.g * w; c.b += c2.b * w; } }
      gr[k * 4] = clamp(c.r) * 255; gr[k * 4 + 1] = clamp(c.g) * 255; gr[k * 4 + 2] = clamp(c.b) * 255; gr[k * 4 + 3] = this.col[k * 4 + 3];
    }
    this.hTex = new THREE.DataTexture(px, V, V, THREE.RGFormat, THREE.FloatType); this.hTex.needsUpdate = true;
    this.cTex = new THREE.DataTexture(this.col, V, V); this.cTex.colorSpace = THREE.SRGBColorSpace; this.cTex.needsUpdate = true;
    this.grassTex = new THREE.DataTexture(gr, V, V); this.grassTex.needsUpdate = true;
    this.mat = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
  }

  private geo(i0: number, j0: number, cells: number, step: number, drop = 0) {
    const n = cells / step + 1, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), idx: number[] = [], c = new THREE.Color();
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const gi = i0 + i * step, gj = j0 + j * step, k = gj * V + gi, q = (j * n + i) * 3;
      pos[q] = gi * CELL - HALF; pos[q + 1] = this.h[k] - drop; pos[q + 2] = gj * CELL - HALF;
      c.setRGB(this.col[k * 4] / 255, this.col[k * 4 + 1] / 255, this.col[k * 4 + 2] / 255, THREE.SRGBColorSpace);
      col[q] = c.r; col[q + 1] = c.g; col[q + 2] = c.b;
      if (i < n - 1 && j < n - 1) { const a = j * n + i, b = a + 1, d = a + n, e = d + 1; idx.push(a, d, b, b, d, e); }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setIndex(idx);
    g.computeVertexNormals(); g.computeBoundingSphere();
    return g;
  }

  private buildFar() {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, flatShading: true });
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, this.farU);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvWp=position.xz;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vWp;uniform vec2 uC;uniform float uR;')
        .replace('void main() {', 'void main() {\nvec2 qd=abs(vWp-uC);if(max(qd.x,qd.y)<uR)discard;');
    };
    const f = new THREE.Mesh(this.geo(0, 0, N, 4, 2.5), m); f.frustumCulled = false; this.group.add(f);
  }

  dispose() { this.group.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }); for (const t of [this.hTex, this.cTex, this.grassTex]) t?.dispose(); this.chunks.clear(); this.group.removeFromParent(); }
  /** Stream detailed chunks around the player. */
  update(x: number, z: number, budget = 2) {
    const ci = Math.floor((x + HALF) / (CH * CELL)), cj = Math.floor((z + HALF) / (CH * CELL)), R = Math.ceil(this.radius / (CH * CELL));
    const want = new Set<number>(); let missing = false;
    for (let j = cj - R; j <= cj + R; j++) for (let i = ci - R; i <= ci + R; i++) {
      if (i < 0 || j < 0 || i >= NCH || j >= NCH) continue; const key = j * NCH + i; want.add(key);
      if (!this.chunks.has(key)) {
        if (budget-- <= 0) { missing = true; continue; }
        const m = new THREE.Mesh(this.geo(i * CH, j * CH, CH, 1), this.mat); m.receiveShadow = true; this.chunks.set(key, m); this.group.add(m);
      }
    }
    for (const [k, m] of this.chunks) if (!want.has(k)) { this.group.remove(m); m.geometry.dispose(); this.chunks.delete(k); }
    if (!missing) { this.farU.uC.value.set((ci + 0.5) * CH * CELL - HALF, (cj + 0.5) * CH * CELL - HALF); this.farU.uR.value = (R + 0.5) * CH * CELL - 6; }
  }

  height(x: number, z: number) {
    const fx = clamp((x + HALF) / CELL, 0, N - 0.001), fz = clamp((z + HALF) / CELL, 0, N - 0.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * V + i, h = this.h;
    // Matches the mesh triangulation exactly (diagonal b-d).
    return u + v <= 1 ? h[k] + (h[k + 1] - h[k]) * u + (h[k + V] - h[k]) * v : h[k + V + 1] + (h[k + V] - h[k + V + 1]) * (1 - u) + (h[k + 1] - h[k + V + 1]) * (1 - v);
  }
  private near(x: number, z: number) { return Math.round(clamp((z + HALF) / CELL, 0, N)) * V + Math.round(clamp((x + HALF) / CELL, 0, N)); }
  region(x: number, z: number) { return this.land.grounds[this.reg[this.near(x, z)]]; }
  onRoad(x: number, z: number) { return this.road[this.near(x, z)]; }
  isLava(x: number, z: number) { return this.heat[this.near(x, z)] > 128; }
  slope(x: number, z: number) { return Math.hypot(this.height(x + 1, z) - this.height(x - 1, z), this.height(x, z + 1) - this.height(x, z - 1)) / 2; }

  mapImage() {
    const c = document.createElement('canvas'); c.width = c.height = V; const g = c.getContext('2d')!, im = g.createImageData(V, V);
    for (let k = 0; k < V * V; k++) {
      const h = this.h[k], up = this.h[Math.max(0, k - V - 1)], sh = clamp(1 + (h - up) * 0.09, 0.55, 1.35), w = h < 0.2;
      const lava = this.heat[k] > 128;
      im.data[k * 4] = w ? (lava ? 220 : 62) : this.col[k * 4] * sh; im.data[k * 4 + 1] = w ? (lava ? 90 : 88) : this.col[k * 4 + 1] * sh; im.data[k * 4 + 2] = w ? (lava ? 40 : 100) : this.col[k * 4 + 2] * sh; im.data[k * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0); return c;
  }
}
