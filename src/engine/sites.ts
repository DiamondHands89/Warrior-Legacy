import * as THREE from 'three';
import { Geo, P, type V3 } from './geo';
import { mixc } from './toon';
import { rng } from './util';

/* Things that stand in a world and mean something: landmarks, shrines, waystones, gates, chests, lairs. Each is put into a `Geo` around 0, 0, with its front to +z;
   `site` puts one down somewhere. What moves or changes colour is left out, and added as a `Piece` (see `roam.ts`). */

/** What a place is made of: its stone, the same in shade, its wood, its colour, and how brightly that glows by itself. */
export interface Stuff { stone: number; dark?: number; wood?: number; hue: number; glow?: number }
type Site = (g: Geo, c: Required<Stuff>, r: () => number) => void;
const TAU = Math.PI * 2, at = (a: number, r: number, y = 0): V3 => [Math.sin(a) * r, y, Math.cos(a) * r];
const slab = (g: Geo, c: number, r: number, y: number, h: number, n = 8) => g.add(P.cyl(0.94, n), c, [0, y + h / 2, 0], [r, h, r], [0, Math.PI / n, 0], { ao: 0.3, jit: 0.03 });
const shard = (g: Geo, c: number, p: V3, w: number, h: number, r: V3 = [0, 0, 0], glow = 0) => g.add(P.cone(5), c, [p[0], p[1] + h * 0.36, p[2]], [w, h * 0.72, w], r, { glow }).add(P.cyl(0.72, 5), c, [p[0], p[1] + h * 0.02, p[2]], [w * 0.98, h * 0.06, w * 0.98], r, { glow });
const pillar = (g: Geo, c: number, x: number, z: number, h: number, w: number, y = 0) => { g.add(P.box(), c, [x, y + 0.16, z], [w * 2.7, 0.34, w * 2.7], [0, 0, 0], { ao: 0.3 }); g.add(P.cyl(0.84, 9), c, [x, y + h / 2, z], [w, h, w], [0, 0, 0], { ao: 0.35, jit: 0.02 }); g.add(P.box(), c, [x, y + h, z], [w * 2.6, 0.32, w * 2.6]); };

export const SITES: Record<string, Site> = {
  /** A watchtower with lights in its windows and a banner down each side. */
  tower(g, c) {
    slab(g, c.dark, 3.1, -0.3, 0.8); slab(g, c.stone, 2.5, 0.4, 0.6);
    g.add(P.cyl(0.78, 8), c.stone, [0, 4.6, 0], [1.95, 7.8, 1.95], [0, 0, 0], { ao: 0.3, jit: 0.05 }); for (const y of [2.6, 5, 7.4]) g.add(P.cyl(1, 8), c.dark, [0, y, 0], [1.98 - y * 0.05, 0.22, 1.98 - y * 0.05]);
    for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4; for (const y of [3.7, 6.1]) { const q = at(a, 1.78 - y * 0.052, y); g.add(P.box(), c.hue, q, [0.42, 0.95, 0.3], [0, a, 0], { glow: 0.9 }); g.add(P.box(), c.dark, [q[0], y - 0.56, q[2]], [0.7, 0.14, 0.46], [0, a, 0]); } const b = at(a + TAU / 8, 1.74, 6.4); g.add(P.box(), c.hue, b, [0.8, 2.6, 0.06], [0, a + TAU / 8, 0], { top: mixc(c.hue, 0xffffff, 0.25) }); g.add(P.box(), c.wood, [b[0], 7.74, b[2]], [1, 0.1, 0.12], [0, a + TAU / 8, 0]); }
    slab(g, c.stone, 2.25, 8.4, 0.5); for (let i = 0; i < 8; i++) { const a = (i * TAU) / 8; g.add(P.box(), c.stone, at(a, 1.98, 9.25), [0.62, 0.75, 0.42], [0, a, 0]); }
    for (let i = 0; i < 4; i++) { const q = at((i * TAU) / 4 + 0.4, 1.3, 9.9); g.add(P.cyl(1, 5), c.wood, q, [0.1, 2, 0.1]); } g.add(P.cone(8), c.hue, [0, 12, 0], [2.3, 2.5, 2.3], [0, 0, 0], { top: mixc(c.hue, 0x101018, 0.4) }); g.add(P.ico(1), c.hue, [0, 9.9, 0], 0.55, [0, 0, 0], { glow: 1.3 });
  },
  /** A great arch of worked stones, whose keystone shines. */
  arch(g, c) {
    for (const s of [-1, 1]) { slab(g, c.dark, 1, 0, 0); g.add(P.box(), c.dark, [s * 2.9, 0.25, 0], [1.9, 0.9, 1.9], [0, 0, 0], { ao: 0.3 }); g.add(P.box(), c.stone, [s * 2.9, 2.9, 0], [1.25, 4.6, 1.3], [0, 0, 0], { ao: 0.3, jit: 0.05 }); g.add(P.box(), c.dark, [s * 2.9, 5.15, 0], [1.6, 0.34, 1.6]); for (const y of [1.6, 2.8, 4]) g.add(P.oct(), c.hue, [s * 2.9, y, 0.68], [0.2, 0.32, 0.08], [0, 0, 0], { glow: 1 }); }
    for (let i = 0; i <= 8; i++) { const a = (i / 8) * Math.PI, x = Math.cos(a) * 2.9, y = 5.3 + Math.sin(a) * 2.6, top = i === 4; g.add(P.box(), top ? c.hue : i % 2 ? c.stone : mixc(c.stone, 0xffffff, 0.1), [x, y + (top ? 0.2 : 0), 0], [top ? 1.05 : 1.16, top ? 1.7 : 1.15, top ? 1.55 : 1.25], [0, 0, a - Math.PI / 2], { glow: top ? 0.6 : 0, jit: top ? 0 : 0.03 }); }
    for (let i = 0; i < 5; i++) g.add(P.box(), c.stone, [-1.6 + i * 0.8, 0.05, 0.2 * (i % 2)], [0.74, 0.16, 1.9], [0, 0.05 * (i - 2), 0]);
  },
  /** A ring that stands on its edge in a cradle, with letters of light round it. */
  ring(g, c) {
    slab(g, c.dark, 2.9, -0.2, 0.6); slab(g, c.stone, 2.1, 0.3, 0.5); for (const s of [-1, 1]) g.add(P.cyl(0.5, 5), c.stone, [s * 1.9, 1.7, 0], [0.75, 2.8, 0.9], [0, 0, -s * 0.5], { jit: 0.05 });
    g.add(P.tor(0.11, 30), c.stone, [0, 5.1, 0], [3.9, 3.9, 5], [0, 0, 0]); g.add(P.tor(0.035, 30), c.hue, [0, 5.1, 0], [3.42, 3.42, 5], [0, 0, 0], { glow: 1.3 }); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; g.add(P.oct(), c.hue, [Math.cos(a) * 3.9, 5.1 + Math.sin(a) * 3.9, 0], [0.2, 0.34, 0.68], [0, 0, a - Math.PI / 2], { glow: 1.2 }); }
  },
  /** The oldest tree for miles, hung with lights. */
  tree(g, c, r) {
    g.add(P.cyl(0.55, 9), c.wood, [0, 2.9, 0], [1.25, 6.4, 1.25], [0, 0, 0.03], { jit: 0.16, ao: 0.4 }); for (let i = 0; i < 7; i++) { const a = (i * TAU) / 7 + r() * 0.4, q = at(a, 1.5, 0.3); g.add(P.cone(5), c.wood, q, [0.46, 3, 0.46], [-1.15, a + Math.PI, 0], { jit: 0.08 }); }
    for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + 0.3, q = at(a, 1.9, 6.6 + (i % 2) * 0.7); g.add(P.cyl(0.4, 5), c.wood, q, [0.4, 4.4, 0.4], [0.95, a, 0], { jit: 0.06 }); const e = at(a, 3.5 + r() * 0.7, 8.1 + (i % 2) * 1.2), k = 2 + r() * 0.7; g.add(P.ico(1), mixc(c.hue, 0x1c3a24, 0.34 + r() * 0.2), e, [k * 1.15, k * 0.82, k * 1.15], [r(), r() * 6, 0], { jit: 0.3, top: mixc(c.hue, 0xffffff, 0.22) }); for (let n = 0; n < 2; n++) { const w = at(a + (n - 0.5) * 0.5, 3.1 + n * 0.8, 5.5 - n * 0.7); g.add(P.cyl(1, 3), c.dark, [w[0], w[1] + 0.9, w[2]], [0.02, 1.7, 0.02]); g.add(P.oct(), mixc(c.hue, 0xfff0c0, 0.6), w, [0.17, 0.26, 0.17], [0, 0, 0], { glow: 1.6 }); } }
    g.add(P.ico(1), mixc(c.hue, 0xffffff, 0.1), [0, 10.5, 0], [3.1, 2.3, 3.1], [0, 0.4, 0], { jit: 0.35, top: mixc(c.hue, 0xffffff, 0.35) });
  },
  /** Somebody in a long robe who holds up a light, in stone. */
  statue(g, c) {
    slab(g, c.dark, 2.6, -0.2, 0.7); g.add(P.box(), c.stone, [0, 1.25, 0], [2.5, 1.6, 2.5], [0, 0, 0], { ao: 0.3 }); g.add(P.box(), c.dark, [0, 2.1, 0], [2.8, 0.26, 2.8]); g.add(P.box(), c.hue, [0, 1.25, 1.27], [1.5, 0.7, 0.05], [0, 0, 0], { glow: 0.35 });
    const s = mixc(c.stone, 0xffffff, 0.18); g.add(P.cyl(0.42, 10), s, [0, 4.1, 0], [1.12, 3.8, 0.95], [0, 0, 0], { ao: 0.35, jit: 0.07 }); for (let i = 0; i < 7; i++) { const a = -1.2 + i * 0.4; g.add(P.cyl(0.4, 4), mixc(s, 0, 0.12), [Math.sin(a) * 0.82, 3.3, Math.cos(a) * 0.72], [0.12, 2.5, 0.12], [-0.17 * Math.cos(a), 0, 0.17 * Math.sin(a)]); }
    g.add(P.ico(1), s, [0, 6.2, 0], [0.72, 0.62, 0.5]); g.add(P.cyl(0.8, 7), s, [0, 6.75, 0], [0.2, 0.5, 0.2]); g.add(P.ico(1), s, [0, 7.25, 0.04], [0.4, 0.5, 0.42]); g.add(P.cone(8), mixc(s, 0, 0.1), [0, 7.35, -0.12], [0.55, 1.15, 0.55], [-0.25, 0, 0]);
    g.add(P.cyl(0.75, 6), s, [0.95, 7.05, 0.2], [0.2, 1.9, 0.2], [0.12, 0, -0.42]); g.add(P.cyl(0.75, 6), s, [-0.72, 5.5, 0.42], [0.2, 1.5, 0.2], [-0.5, 0, 0.3]); g.add(P.cyl(1, 6), c.wood, [-0.86, 4.9, 0.85], [0.07, 5.4, 0.07]); g.add(P.oct(), c.hue, [-0.86, 7.8, 0.85], [0.26, 0.5, 0.26], [0, 0, 0], { glow: 0.9 }); g.add(P.ico(1), c.hue, [1.42, 8.35, 0.35], 0.46, [0, 0, 0], { glow: 1.5 }); g.add(P.tor(0.05, 20), c.hue, [0, 7.5, -0.35], 0.95, [0, 0, 0], { glow: 0.9 });
  },
  /** A round hall under a coloured dome. */
  dome(g, c) {
    slab(g, c.dark, 3.7, -0.3, 0.7, 10); slab(g, c.stone, 3.3, 0.35, 0.3, 10); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 + TAU / 20, q = at(a, 2.85); pillar(g, c.stone, q[0], q[2], 3.1, 0.23, 0.6); } g.add(P.cyl(0.97, 10), mixc(c.stone, 0, 0.35), [0, 2.1, 0], [2, 3.1, 2]); for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 + TAU / 20; g.add(P.box(), c.hue, at(a, 1.95, 2), [0.6, 1.8, 0.14], [0, a, 0], { glow: 0.8 }); }
    slab(g, c.stone, 3.35, 3.75, 0.5, 20); g.add(P.ico(2), c.hue, [0, 4.1, 0], [2.95, 2.75, 2.95], [0, 0, 0], { top: mixc(c.hue, 0xffffff, 0.3) }); for (let i = 0; i < 5; i++) g.add(P.tor(0.022, 24), c.stone, [0, 4.1, 0], [2.98, 2.8, 2.98], [0, (i * Math.PI) / 5, 0]); g.add(P.cyl(0.4, 6), c.stone, [0, 7.2, 0], [0.34, 1, 0.34]); g.add(P.oct(), c.hue, [0, 8.1, 0], [0.34, 0.62, 0.34], [0, 0, 0], { glow: 1.2 });
  },
  /** A needle of stone with a line of light up every side. */
  obelisk(g, c) {
    slab(g, c.dark, 2.7, -0.2, 0.55, 4); slab(g, c.stone, 2, 0.35, 0.5, 4); g.add(P.cyl(0.62, 4), c.stone, [0, 5.3, 0], [1.3, 9.2, 1.3], [0, Math.PI / 4, 0], { ao: 0.3, jit: 0.03 }); g.add(P.cone(4), c.hue, [0, 10.7, 0], [0.82, 1.7, 0.82], [0, Math.PI / 4, 0], { glow: 0.7 });
    for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4; for (let k = 0; k < 6; k++) { const y = 2.1 + k * 1.28; g.add(k % 2 ? P.oct() : P.box(), c.hue, at(a, 0.93 - (y - 0.7) * 0.0385, y), k % 2 ? [0.16, 0.26, 0.07] : [0.09, 0.8, 0.07], [0, a, 0], { glow: 1.1 }); } const q = at(a + TAU / 8, 2.5); shard(g, c.hue, [q[0], 0, q[2]], 0.26, 1.3, [0, a, 0], 0.5); }
  },
  /** A still pool in a ring of stones. */
  pool(g, c, r) {
    for (let i = 0; i < 18; i++) { const a = (i * TAU) / 18; g.add(P.box(), i % 3 ? c.stone : c.dark, at(a, 3.35, 0.2), [1.2, 0.6 + r() * 0.16, 0.7], [0, a, 0], { ao: 0.3, jit: 0.06 }); } g.add(P.cyl(1, 24), c.hue, [0, 0.22, 0], [3.2, 0.08, 3.2], [0, 0, 0], { glow: 0.55, top: mixc(c.hue, 0xffffff, 0.3) }); for (const k of [1, 1.9, 2.7]) g.add(P.tor(0.02, 26), mixc(c.hue, 0xffffff, 0.5), [0, 0.28, 0], [k, k, 0.5], [Math.PI / 2, 0, 0], { glow: 0.8 });
    for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6 + 0.26, h = 2 + (i % 2) * 1.3, q = at(a, 4.5); g.add(P.cyl(0.66, 5), c.stone, [q[0], h / 2, q[2]], [0.62, h, 0.5], [0.05, a, (r() - 0.5) * 0.2], { ao: 0.35, jit: 0.07 }); g.add(P.oct(), c.hue, [q[0] * 0.91, h * 0.62, q[2] * 0.91], [0.15, 0.34, 0.15], [0, a, 0], { glow: 1.2 }); } for (let i = 0; i < 5; i++) { const q = at(r() * 6, 0.8 + r() * 1.7, 0.29); g.add(P.cyl(1, 7), 0x4f9a5c, q, [0.34, 0.03, 0.34]); if (i % 2) g.add(P.oct(), 0xffd0e4, [q[0], 0.4, q[2]], [0.16, 0.14, 0.16], [0, 0, 0], { glow: 0.3 }); }
  },
  /** Steps up to where something waits. Its crystal is a `Piece`. */
  shrine(g, c) {
    slab(g, c.dark, 2.7, -0.3, 0.55); slab(g, c.stone, 2.15, 0.22, 0.28); slab(g, mixc(c.stone, 0xffffff, 0.1), 1.6, 0.48, 0.28); g.add(P.tor(0.035, 24), c.hue, [0, 0.79, 0], [1.25, 1.25, 1], [Math.PI / 2, 0, 0], { glow: 1 });
    for (let i = 0; i < 4; i++) { const a = (i * TAU) / 4 + TAU / 8, q = at(a, 2); pillar(g, c.stone, q[0], q[2], 1.7, 0.2, 0.2); g.add(P.oct(), c.hue, [q[0], 2.35, q[2]], [0.2, 0.34, 0.2], [0, a, 0], { glow: 1 }); }
  },
  /** The same, for something far worse: claws close in on it. */
  throne(g, c, r) {
    slab(g, c.dark, 4, -0.4, 0.65, 9); slab(g, c.stone, 3.2, 0.22, 0.34, 9); slab(g, c.dark, 2.3, 0.54, 0.36, 9); g.add(P.tor(0.03, 30), c.hue, [0, 0.93, 0], [1.9, 1.9, 1.4], [Math.PI / 2, 0, 0], { glow: 1.2 });
    for (let i = 0; i < 7; i++) { const a = (i * TAU) / 7 + TAU / 14; for (let k = 0; k < 4; k++) { const t = k / 3, q = at(a, 3.3 - t * t * 1.25, 0.6 + k * 1.15); g.add(P.cyl(0.74, 5), mixc(c.dark, c.hue, t * 0.3), q, [0.46 * (1 - t * 0.55), 1.35, 0.46 * (1 - t * 0.55)], [-t * 0.75, a, 0], { jit: 0.05 }); } const e = at(a, 1.72, 4.75); g.add(P.cone(5), c.hue, e, [0.2, 1.2, 0.2], [-1, a, 0], { glow: 0.9 }); } for (let i = 0; i < 9; i++) { const q = at(r() * 6.28, 3.4 + r() * 0.8); shard(g, c.hue, [q[0], 0, q[2]], 0.16 + r() * 0.16, 0.6 + r() * 0.9, [0, r() * 6, (r() - 0.5) * 0.4], 0.5); }
  },
  /** A carved stone that knows the way back. Its crystal is a `Piece`. */
  waystone(g, c) { slab(g, c.dark, 1.5, -0.2, 0.35); g.add(P.tor(0.05, 20), c.hue, [0, 0.17, 0], [1.1, 1.1, 1], [Math.PI / 2, 0, 0], { glow: 0.9 }); g.add(P.cyl(0.66, 6), c.stone, [0, 1.6, 0], [0.5, 3, 0.42], [0, 0, 0], { ao: 0.35, jit: 0.04 }); for (let i = 0; i < 3; i++) { const a = (i * TAU) / 3; for (const y of [0.9, 1.6, 2.3]) g.add(P.oct(), c.hue, at(a, 0.46 - y * 0.052, y), [0.08, 0.2, 0.05], [0, a, 0], { glow: 1.1 }); g.add(P.cone(4), c.stone, at(a + 1, 0.42, 3.15), [0.13, 0.9, 0.13], [0.22, a + 1, 0]); } },
  /** A gate to somewhere else. What is in it is a `Piece`. */
  gate(g, c) {
    slab(g, c.dark, 3.5, -0.3, 0.5, 8); slab(g, c.stone, 3, 0.18, 0.24, 8); for (const s of [-1, 1]) { g.add(P.box(), c.dark, [s * 2.15, 0.8, 0], [1.25, 1.2, 1.3], [0, 0, 0], { ao: 0.3 }); for (let k = 0; k < 2; k++) shard(g, c.hue, [s * (2.75 + k * 0.4), 0.3, 0.5 - k], 0.24, 1.9 - k * 0.5, [0, 0, -s * 0.25], 0.6); }
    for (let i = 0; i < 14; i++) { const a = (i * TAU) / 14, x = Math.cos(a) * 2.1, y = 2.95 + Math.sin(a) * 2.45; if (y < 0.55) continue; g.add(P.box(), i % 2 ? c.stone : mixc(c.stone, 0, 0.2), [x, y, 0], [0.66, 1.18, 0.85], [0, 0, a], { jit: 0.03 }); g.add(P.oct(), c.hue, [x, y, 0.46], [0.13, 0.22, 0.07], [0, 0, a], { glow: 1.1 }); } g.add(P.oct(), c.hue, [0, 5.9, 0], [0.5, 0.95, 0.5], [0, 0, 0], { glow: 0.9 });
  },
  /** The lower part of a chest. */
  chest(g, c) { g.add(P.box(), c.wood, [0, 0.32, 0], [1.15, 0.62, 0.74], [0, 0, 0], { ao: 0.35 }); for (const x of [-0.46, 0, 0.46]) g.add(P.box(), c.hue, [x, 0.32, 0], [0.12, 0.66, 0.8], [0, 0, 0], { glow: 0.06 }); g.add(P.box(), c.hue, [0, 0.07, 0], [1.2, 0.1, 0.8]); },
  /** Its lid, which turns about 0, 0, 0 along the back. */
  lid(g, c) { g.add(P.cyl(1, 10), c.wood, [0, 0, 0.37], [0.37, 1.13, 0.37], [0, 0, Math.PI / 2]); for (const x of [-0.46, 0, 0.46]) g.add(P.cyl(1, 10), c.hue, [x, 0, 0.37], [0.4, 0.12, 0.4], [0, 0, Math.PI / 2], { glow: 0.06 }); g.add(P.box(), c.hue, [0, 0, 0.78], [0.24, 0.3, 0.1], [0, 0, 0], { glow: 0.5 }); },
  /** A slab with a story cut into it. */
  tablet(g, c) { slab(g, c.dark, 1, -0.2, 0.34, 6); g.add(P.box(), c.stone, [0, 0.95, 0], [1.25, 1.7, 0.34], [-0.14, 0, 0], { ao: 0.3, jit: 0.04 }); g.add(P.cyl(1, 12), c.stone, [0, 1.78, -0.12], [0.625, 0.34, 0.5], [Math.PI / 2 - 0.14, 0, 0]); for (let i = 0; i < 5; i++) g.add(P.box(), c.hue, [(i % 2 ? 0.05 : -0.04), 1.6 - i * 0.25, 0.28 - (1.6 - i * 0.25 - 0.95) * 0.14 - 0.09], [0.9 - (i % 3) * 0.2, 0.07, 0.05], [-0.14, 0, 0], { glow: 1.1 }); },
  /** A ring of black teeth round a bed of bones. */
  lair(g, c, r) {
    for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9, q = at(a, 8.5), h = 4 + r() * 3.6; g.add(P.cyl(0.08, 5), c.dark, [q[0], h / 2 - 0.4, q[2]], [1.05, h, 0.9], [-0.28, a, (r() - 0.5) * 0.3], { jit: 0.1, ao: 0.3 }); for (let k = 0; k < 2; k++) { const p = at(a + 0.14 * (k ? 1 : -1), 8.3 + k * 0.7); g.add(P.cone(5), c.dark, [p[0], h * 0.2, p[2]], [0.5, h * 0.5, 0.5], [-0.3, a, k ? 0.4 : -0.4]); } g.add(P.oct(), c.hue, at(a, 7.75, h * 0.45), [0.16, 0.5, 0.12], [-0.28, a, 0], { glow: 1.1 }); }
    for (let i = 0; i < 16; i++) { const q = at(r() * 6.28, 2.6 + r() * 4, 0.1), a = r() * 6.28; if (i % 4 === 0) { g.add(P.ico(1), 0xe6dfcc, [q[0], 0.24, q[2]], [0.26, 0.28, 0.32], [0, a, 0]); for (const s of [-1, 1]) g.add(P.ico(0), 0x1c1420, [q[0] + Math.sin(a) * 0.26 + Math.cos(a) * s * 0.1, 0.27, q[2] + Math.cos(a) * 0.26 - Math.sin(a) * s * 0.1], 0.075); } else { g.add(P.cyl(1, 5), 0xe6dfcc, q, [0.07, 0.9 + r() * 0.7, 0.07], [Math.PI / 2, a, 0]); g.add(P.ico(0), 0xe6dfcc, [q[0] + Math.sin(a) * 0.5, 0.1, q[2] + Math.cos(a) * 0.5], 0.13); } } g.add(P.tor(0.02, 40), c.hue, [0, 0.1, 0], [3, 3, 2], [Math.PI / 2, 0, 0], { glow: 0.9 });
  },
  /** A post with a light on it, for the edge of somewhere safe. */
  post(g, c) { g.add(P.cyl(0.8, 6), c.stone, [0, 0.8, 0], [0.24, 1.7, 0.24], [0, 0, 0], { ao: 0.35 }); g.add(P.cyl(1, 6), c.dark, [0, 1.66, 0], [0.32, 0.14, 0.32]); g.add(P.oct(), c.hue, [0, 2.06, 0], [0.19, 0.34, 0.19], [0, 0, 0], { glow: 1.3 }); },
  /** Logs to burn in a ring of stones. The flame is for `Vfx`. */
  hearth(g, c) { for (let i = 0; i < 9; i++) { const a = (i * TAU) / 9; g.add(P.ico(0), i % 2 ? c.stone : c.dark, at(a, 0.95, 0.1), [0.26, 0.22, 0.26], [i, a, 0]); } for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5; g.add(P.cyl(0.85, 5), c.wood, at(a, 0.3, 0.34), [0.11, 1, 0.11], [-0.75, a, 0]); } g.add(P.ico(0), 0xff8a30, [0, 0.16, 0], [0.44, 0.16, 0.44], [0, 0, 0], { glow: 1.4 }); for (let i = 0; i < 3; i++) { const a = i * 2.1 + 0.5; g.add(P.cyl(1, 7), c.wood, at(a, 2.1, 0.22), [0.24, 1.5, 0.24], [0, a, Math.PI / 2]); } },
  /** A well with a roof over it. */
  well(g, c) { for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10; g.add(P.box(), i % 2 ? c.stone : c.dark, at(a, 1, 0.45), [0.66, 0.9, 0.34], [0, a, 0], { jit: 0.03 }); } g.add(P.cyl(1, 12), mixc(c.hue, 0x10304a, 0.6), [0, 0.5, 0], [0.9, 0.06, 0.9], [0, 0, 0], { glow: 0.3 }); for (const s of [-1, 1]) g.add(P.box(), c.wood, [s * 1.1, 1.5, 0], [0.16, 2.4, 0.16]); g.add(P.cyl(1, 6), c.wood, [0, 2.1, 0], [0.09, 2.2, 0.09], [0, 0, Math.PI / 2]); g.add(P.prism(), c.hue, [0, 2.6, 0], [2.2, 0.95, 2.7], [0, Math.PI / 2, 0]); g.add(P.cyl(0.8, 7), c.wood, [0.2, 1.5, 0], [0.2, 0.32, 0.2]); g.add(P.cyl(1, 3), c.dark, [0.2, 1.85, 0], [0.02, 0.5, 0.02]); },
};
/** Puts one of `SITES` down at x, y, z, turned by `a`. */
export function site(g: Geo, name: string, c: Stuff, x: number, y: number, z: number, a = 0, k = 1, seed = 1) {
  const was = g.base.clone(); g.base.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), a), new THREE.Vector3(k, k, k)));
  SITES[name](g, { dark: mixc(c.stone, 0x10101c, 0.4), wood: 0x6b4a32, glow: 1, ...c }, rng(seed)); g.base.copy(was); return g;
}
