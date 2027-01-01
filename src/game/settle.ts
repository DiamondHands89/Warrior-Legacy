import type { V3 } from '../world/geo';
import type { Skin } from './toon';
import { CLOSED, LIDS } from './wardrobe';

/* Hair and clothes have to agree with each other. Hair is grown first, as if nothing were worn. Then whatever is worn has its say: a hat presses it flat, a headband
   cinches it, a shawl lies under it, a high collar swallows it, and a pack hangs over it. It works on the finished points, so it holds for every style at every length. */

/** From which number to which in the list of positions. */
export type Span = [number, number];
const ramp = (x: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/* ---------- On the head ---------- */
const LID = new Set([...LIDS, 'straw', 'witch', 'tricorn', 'tall', 'jester', 'turban', 'wolf', 'skull', 'cloud']);
/** Where a band goes round the head, for everything that is tied on and not put on. */
const BAND: Record<string, number> = { band: 0.178, flowers: 0.18, tiara: 0.175, candles: 0.19, stars: 0.18, crest: 0.18, frost: 0.175, coral: 0.168, goggles: 0.175, laurel: 0.175, bull: 0.19 };
/** What stands on top of the hair, and is lifted by it. */
const PERCH = new Set(['bigbow', 'crest', 'rabbit', 'flame', 'fox', 'ram']);
/** Settles the hair under what is on the head, and says how far up the headgear moves. */
export function settleHat(S: Skin, [a, b]: Span, N: V3, hs: number, hat: string): number {
  const q = S.pos, lid = LID.has(hat), yb = BAND[hat]; if (CLOSED.includes(hat) || a === b) return 0;
  let lift = 0; if (PERCH.has(hat)) { let top = 0.27; for (let i = a; i < b; i += 3) { const x = (q[i] - N[0]) / hs, z = (q[i + 2] - N[2]) / hs; if (Math.abs(x) < 0.09 && Math.abs(z) < 0.09) top = Math.max(top, (q[i + 1] - N[1]) / hs); } lift = Math.min(0.24, Math.max(0, top - 0.3)); }
  if (!lid && yb === undefined) return lift;
  for (let i = a; i < b; i += 3) {
    let x = (q[i] - N[0]) / hs, y = (q[i + 1] - N[1]) / hs, z = (q[i + 2] - N[2]) / hs + 0.01; const e = Math.hypot(x / 0.137, z / 0.147); if (e < 0.3 && y < 0.15) continue; let m = 9;
    if (lid) { const back = hat === 'bonnet' && z < 0.03 && y > 0 && y < 0.15; y = Math.min(y, 0.262); m = y > 0.15 ? Math.sqrt(Math.max(0, 1 - ((y - 0.15) / 0.122) ** 2)) : back ? 1 : 1 + (0.15 - y) * 9; }
    else { const d = Math.abs(y - yb); m = d < 0.03 ? 1.15 : 1.15 + Math.pow((d - 0.03) / 0.05, 0.8) * 0.5; if (d > 0.13) continue; }
    if (e > m) { x *= m / e; z *= m / e; } q[i] = N[0] + x * hs; q[i + 1] = N[1] + y * hs; q[i + 2] = N[2] + (z - 0.01) * hs;
  }
  return lift;
}

/* ---------- From the neck down ---------- */
/** Collars that stand up. Hair goes down inside them; only behind some do the front strands stay out. */
const SWALLOW: Record<string, boolean> = { highcollar: false, web: false, ruff: false, cowl: true, scarf: true };
/** What hangs flat against the back: the hair stays between it and the body. */
const FLAT = new Set(['pack', 'glider', 'gear', 'drums', 'shards', 'basket', 'bedroll', 'books', 'rod', 'lute', 'obi', 'peacock', 'pole', 'tank', 'key', 'arrows', 'moon', 'orrery', 'parasol', 'organ', 'tree', 'needles', 'shell', 'sails', 'glass', 'cutlery', 'cuckoo', 'letters', 'fans', 'strings', 'blades']);
const NA = 40, NY = 40, Y0 = 0.72, DY = 0.025, cell = (an: number, y: number): [number, number] => [(((an / (Math.PI * 2)) * NA) % NA + NA) % NA, (y - Y0) / DY];
/** How far out (or in) a stretch of cloth stands at every angle and height, measured on its faces. */
function measure(S: Skin, [a, b]: Span, [i0, i1]: Span, far: boolean) {
  const G = new Float32Array(NA * NY).fill(far ? 0 : 9), q = S.pos, put = (x: number, y: number, z: number) => { const r = Math.hypot(x, z), [u, v] = cell(Math.atan2(x, z), y), V = Math.round(v); if (V < 0 || V >= NY) return; const k = V * NA + (Math.round(u) % NA); G[k] = far ? Math.max(G[k], r) : Math.min(G[k], r); };
  for (let t = i0; t < i1; t += 3) { const A = S.idx[t] * 3, B = S.idx[t + 1] * 3, C = S.idx[t + 2] * 3; if (A < a || A >= b) continue; for (const [u, v] of [[1, 0], [0, 1], [0, 0], [0.5, 0.5], [0.5, 0], [0, 0.5], [0.34, 0.33]]) { const w = 1 - u - v; put(q[A] * u + q[B] * v + q[C] * w, q[A + 1] * u + q[B + 1] * v + q[C + 1] * w, q[A + 2] * u + q[B + 2] * v + q[C + 2] * w); } }
  return G;
}
const read = (G: Float32Array, an: number, y: number, far: boolean) => { const [u, v] = cell(an, y); let r = far ? 0 : 9; for (let j = Math.floor(v); j <= Math.floor(v) + 1; j++) for (let i = Math.floor(u) - 1; i <= Math.floor(u) + 2; i++) { if (j < 0 || j >= NY) continue; const g = G[j * NA + ((i + NA) % NA)]; r = far ? Math.max(r, g) : Math.min(r, g); } return r; };
const move = (S: Skin, i: number, k: number) => { S.pos[i] *= k; S.pos[i + 2] *= k; };
/** Hair that is tied up high falls outside whatever collar there is. */
const HIGH = new Set(['tail', 'twin', 'loctail', 'rowtail', 'puffs', 'puff', 'topknot', 'bun', 'boxbun', 'locbun', 'lochalf']);
/** Hands the hair at a point over to a bone, so that it cannot swing out of where it was put. */
const hold = (S: Skin, i: number, bone: number) => { const j = (i / 3) * 4; S.bi[j] = bone; S.bw[j] = 1; for (let n = 1; n < 4; n++) { S.bi[j + n] = 0; S.bw[j + n] = 0; } };

/** Hair and what lies around the shoulders. */
export function settleNeck(S: Skin, hair: Span, cloth: Span, faces: Span, hairFaces: Span, neck: string, chest: number, style = '') {
  const q = S.pos; if (hair[0] === hair[1] || cloth[0] === cloth[1]) return;
  const swallow = neck in SWALLOW, over = swallow && HIGH.has(style); if (swallow && !over) {
    const all = SWALLOW[neck], G = measure(S, cloth, faces, false); let top = 0; for (let i = cloth[0]; i < cloth[1]; i += 3) if (q[i + 2] < 0) top = Math.max(top, q[i + 1]); top = Math.min(top, 1.66);
    for (let i = hair[0]; i < hair[1]; i += 3) { const y = q[i + 1], an = Math.atan2(q[i], q[i + 2]); if (y > top || (!all && Math.abs(an) < 1.15)) continue; const r = Math.hypot(q[i], q[i + 2]), g = read(G, an, Math.max(y, 1.55), false), m = Math.min(r, g < 9 ? g - 0.014 : 0.07); q[i + 1] = Math.max(y, 1.5); if (r > m) move(S, i, Math.max(0.02, m) / r); hold(S, i, chest); }
    return;
  }
  const G = measure(S, cloth, faces, true), H = measure(S, hair, hairFaces, false);
  for (let v = NY - 2; v >= 0; v--) for (let u = 0; u < NA; u++) G[v * NA + u] = Math.max(G[v * NA + u], G[(v + 1) * NA + u] - 0.014); // below the edge of the cloth the hair comes back to the body slowly
  for (let i = hair[0]; i < hair[1]; i += 3) {
    const y = q[i + 1]; if (y > (over ? 1.9 : 1.62)) continue; const an = Math.atan2(q[i], q[i + 2]), r = Math.hypot(q[i], q[i + 2]), g = read(G, an, y, true), h = read(H, an, y, false); if (!g || h > 8 || r < 0.05) continue;
    const side = ramp(Math.abs(Math.sin(an)), 0.8, 0.95), d = Math.min(over ? 0.26 : 0.17 - side * 0.09, g + 0.008 - (over ? r : h)) * (over ? 1 : ramp(1.62 - y, 0, 0.05)); if (d <= 0 || (over && r < 0.13)) continue; // straight back or straight forward, so that the hair does not fan out
    const s = Math.sin(an), c = Math.cos(an), kx = 0.3 + 0.7 * ramp(Math.abs(s), 0.55, 0.95), t = d / Math.max(0.4, s * s * kx + c * c); q[i] += s * kx * t; q[i + 2] += c * t;
  }
}
/** Hair and what is carried on the back. `z` is where the back of the body ends. */
export function settleBack(S: Skin, hair: Span, load: Span, back: string, z: number, chest: number) {
  if (!FLAT.has(back) || hair[0] === hair[1]) return; const q = S.pos; let top = 0, wide = 0; for (let i = load[0]; i < load[1]; i += 3) if (q[i + 2] < z - 0.03) { top = Math.max(top, q[i + 1]); wide = Math.max(wide, Math.abs(q[i])); }
  top = Math.min(top, 1.58); for (let i = hair[0]; i < hair[1]; i += 3) { const y = q[i + 1]; if (y > top + 0.05 || q[i + 2] > 0 || Math.abs(q[i]) > wide + 0.05) continue; const k = ramp(top + 0.05 - y, 0, 0.12), lim = z + 0.006, d = lim - q[i + 2]; if (d > 0) q[i + 2] += d * k * 0.93; if (k > 0.6) hold(S, i, chest); }
}
/** Long hair goes down inside a cape, and does not come out through it. Hair that is tied up high hangs over it. */
export function settleCape(S: Skin, hair: Span, zb: number, chest: number, style = '') {
  if (HIGH.has(style)) return; const q = S.pos; for (let i = hair[0]; i < hair[1]; i += 3) { const y = q[i + 1]; if (y > 1.61 || q[i + 2] > 0.02) continue; const k = ramp(1.61 - y, 0, 0.055), lim = y > 1.47 ? -0.07 : -(zb - 0.012) + ramp(y, 1.41, 1.47) * (zb - 0.082), d = lim - q[i + 2]; if (d > 0) q[i + 2] += d * k * 0.95; const w = y > 1.44 ? 0.1 + ramp(1.53 - y, 0, 0.08) * 0.07 : 0.17; if (Math.abs(q[i]) > w) q[i] += (Math.sign(q[i]) * w - q[i]) * k; if (k > 0.5) hold(S, i, chest); }
}
