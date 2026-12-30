import * as THREE from 'three';
import type { Look } from './rig';

/**
 * Tailoring and anatomy, painted once per kind of outfit and shared by everyone who wears it.
 * It is a mask, not a picture: red deepens the shadow (creases, seams, muscle), green is the trim colour and blue is the
 * second cloth colour. Each person brings their own colours, so a hundred people need only a dozen of these.
 */
export interface Cut { A: number; fem: boolean; robe: boolean; bare: boolean }
export const cutOf = (L: Look): Cut => ({ A: L.armor ?? 0, fem: !!L.fem || (L.scale ?? 1) < 0.8, robe: !!L.robe, bare: !!L.bare });
type UV = [number, number];
const PI = Math.PI, r = (x: number, a: number, b: number) => Math.min(1, Math.max(0, (x - a) / (b - a)));
/** Where each part of the body lives on the sheet. Angles run from the back, round the front in the middle, to the back again. */
export const SEW = {
  torso: (an: number, y: number): UV => [0.005 + r(an, -PI, PI) * 0.49, 0.005 + r(y, 1.57, 0.84) * 0.49],
  arm: (an: number, y: number): UV => [0.505 + r(an, -PI, PI) * 0.24, 0.005 + r(y, -0.05, 0.6) * 0.49],
  leg: (an: number, y: number): UV => [0.755 + r(an, -PI, PI) * 0.24, 0.005 + r(y, -0.04, 0.88) * 0.49],
  tail: (u: number, v: number): UV => [0.005 + u * 0.49, 0.505 + v * 0.49],
  plate: (an: number, y: number): UV => [0.505 + r(an, -PI, PI) * 0.49, 0.505 + r(y, 1.49, 1.14) * 0.23],
  cape: (u: number, v: number): UV => [0.505 + u * 0.22, 0.745 + v * 0.23],
  /** Skin of an arm, apart from sleeves and bracers: one arm may be covered while the other is not. */
  bare: (an: number, y: number): UV => [0.735 + r(an, -PI, PI) * 0.21, 0.745 + r(y, -0.05, 0.6) * 0.23],
};
/** A corner of the sheet that is never painted. */
export const BLANK: UV = [0.985, 0.985];

const R = (a: number) => `rgba(255,0,0,${a})`, G = 'rgb(0,255,0)', B = 'rgb(0,0,255)';
function paint({ A, fem, robe, bare }: Cut, N: number) {
  const cv = document.createElement('canvas'); cv.width = cv.height = N; const c = cv.getContext('2d')!, k = N / 1024; c.fillStyle = '#000'; c.fillRect(0, 0, N, N); c.globalCompositeOperation = 'lighter'; c.lineCap = c.lineJoin = 'round';
  type Map2 = (a: number, b: number) => UV; let M: Map2 = SEW.torso;
  const on = (m: Map2, x0: number, y0: number, x1: number, y1: number, f: () => void) => { M = m; c.save(); c.beginPath(); c.rect(x0 * N, y0 * N, (x1 - x0) * N, (y1 - y0) * N); c.clip(); f(); c.restore(); }, P = (a: number, b: number): UV => { const q = M(a, b); return [q[0] * N, q[1] * N]; };
  const path = (pts: UV[], close = false) => { const q = pts.map(p => P(p[0], p[1])); c.beginPath(); c.moveTo(...q[0]); if (q.length < 3) { c.lineTo(...q[1]); return; } for (let i = 1; i < q.length - 1; i++) { const e = i === q.length - 2 ? q[i + 1] : [(q[i][0] + q[i + 1][0]) / 2, (q[i][1] + q[i + 1][1]) / 2]; c.quadraticCurveTo(q[i][0], q[i][1], e[0], e[1]); } if (close) c.closePath(); };
  /** A pen line that starts and ends thin. */
  const pen = (pts: UV[], w: number, a = 0.75) => { path(pts); c.strokeStyle = R(a * 0.45); c.lineWidth = w * 1.9 * k; c.stroke(); c.strokeStyle = R(a * 0.6); c.lineWidth = w * k; c.stroke(); };
  const cord = (pts: UV[], w: number, col = G) => { path(pts); c.strokeStyle = col; c.lineWidth = w * k; c.stroke(); }, poly = (pts: UV[], col: string) => { const q = pts.map(p => P(p[0], p[1])); c.beginPath(); q.forEach((p, i) => (i ? c.lineTo(...p) : c.moveTo(...p))); c.closePath(); c.fillStyle = col; c.fill(); };
  const dot = (a: number, b: number, s: number, col = G) => { const p = P(a, b); c.fillStyle = col; c.beginPath(); c.arc(p[0], p[1], s * k, 0, 7); c.fill(); };
  /** Airbrushed shadow. */
  const mist = (a: number, b: number, ra: number, rb: number, al: number) => { const p = P(a, b), e = P(a + ra, b), f = P(a, b + rb), rx = Math.abs(e[0] - p[0]), ry = Math.abs(f[1] - p[1]); if (rx < 0.5 || ry < 0.5) return; c.save(); c.translate(p[0], p[1]); c.scale(rx, ry); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, R(al)); g.addColorStop(0.5, R(al * 0.5)); g.addColorStop(1, R(0)); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
  const two = (f: (s: number) => void) => { f(1); f(-1); };
  const gem = (a: number, b: number, w: number, h: number, col = G) => { const p = P(a, b); c.fillStyle = col; c.beginPath(); c.moveTo(p[0], p[1] - h * k); c.lineTo(p[0] + w * k, p[1]); c.lineTo(p[0], p[1] + h * k); c.lineTo(p[0] - w * k, p[1]); c.fill(); };

  /* Torso */
  on(SEW.torso, 0, 0, 0.5, 0.5, () => {
    two(s => { mist(s * 1.45, 1.4, 0.5, 0.11, 0.6); mist(s * 0.5, fem ? 1.262 : 1.285, 0.5, 0.036, fem ? 0.42 : 0.5); mist(s * 1.5, 1.1, 0.5, 0.11, 0.3); mist(s * 2.45, 1.32, 0.35, 0.07, 0.24); }); mist(0, 1.33, 0.1, 0.1, 0.28); mist(PI, 1.2, 0.2, 0.3, 0.45); mist(-PI, 1.2, 0.2, 0.3, 0.45); mist(0, 0.96, 3.4, 0.05, 0.5); mist(0, 1.53, 1.2, 0.045, 0.45);
    if (bare && !fem) { two(s => { // a torso that has done some work: the lines follow the muscles of the body underneath
      pen([[s * 0.05, 1.302], [s * 0.3, 1.293], [s * 0.55, 1.297], [s * 0.85, 1.316], [s * 1.1, 1.352]], 3.2, 0.8); pen([[s * 0.12, 1.487], [s * 0.45, 1.489], [s * 0.85, 1.495]], 3, 0.55); pen([[s * 0.36, 1.285], [s * 0.4, 1.2], [s * 0.39, 1.1], [s * 0.3, 1.02]], 2.6, 0.6); for (const y of [1.2355, 1.181, 1.124]) pen([[s * 0.03, y], [s * 0.19, y - 0.003], [s * 0.34, y + 0.007]], 2.4, 0.6); for (let i = 0; i < 3; i++) pen([[s * (0.9 + i * 0.13), 1.271 - i * 0.032], [s * (1.08 + i * 0.13), 1.262 - i * 0.032]], 2.4, 0.5); }); pen([[0, 1.45], [0, 1.31], [0, 1.04]], 2.6, 0.65); }
    const seam = (pts: UV[]) => pen(pts, 1.6, 0.5), fold = (a: number, b: number, da: number, db: number) => two(s => pen([[s * a, b], [s * (a + da * 0.5), b + db * 0.5 + 0.008], [s * (a + da), b + db]], 2.6, 0.5));
    if (robe) {
      poly([[-0.3, 1.31], [0.3, 1.31], [0.36, 0.84], [-0.36, 0.84]], B); two(s => { cord([[s * 0.3, 1.33], [s * 0.3, 1.15], [s * 0.34, 0.98]], 7); cord([[s * 0.42, 1.33], [s * 0.4, 1.15], [s * 0.45, 0.98]], 2.4); for (let i = 0; i < 7; i++) gem(s * 0.36, 1.3 - i * 0.045, 3.4, 6); }); fold(1.1, 1.09, 0.5, 0.05); fold(1.9, 1.08, 0.5, 0.06); seam([[1.57, 1.4], [1.57, 1.0]]); seam([[-1.57, 1.4], [-1.57, 1.0]]);
      cord([[PI, 1.44], [2.72, 1.42], [2.55, 1.35], [2.72, 1.28], [PI, 1.26]], 5); cord([[-PI, 1.44], [-2.72, 1.42], [-2.55, 1.35], [-2.72, 1.28], [-PI, 1.26]], 5); for (let i = 0; i < 5; i++) two(s => cord([[s * (PI - i * 0.11), 1.43 - i * 0.004], [s * (PI - i * 0.11), 1.27 + i * 0.004]], 1.8));
    } else if (A >= 2) { for (let i = 0; i < 23; i++) { const a = -PI + (i / 22) * 2 * PI; pen([[a, 1.2], [a * 0.98, 1.0]], 2, 0.5); } for (const y of [1.13, 1.08, 1.04]) pen([[-PI, y], [0, y - 0.004], [PI, y]], 1.6, 0.4); cord([[-PI, 1.145], [0, 1.14], [PI, 1.145]], 3); }
    else if (A === 1 && !bare) { // an open coat over a buttoned waistcoat
      poly([[-0.52, 1.47], [-0.26, 1.27], [-0.17, 1.2], [-0.2, 1.1], [-0.34, 0.98], [0.34, 0.98], [0.2, 1.1], [0.17, 1.2], [0.26, 1.27], [0.52, 1.47]], B); two(s => { cord([[s * 0.27, 1.27], [s * 0.175, 1.2], [s * 0.2, 1.1], [s * 0.36, 0.97]], 5.5); pen([[s * 0.22, 1.27], [s * 0.125, 1.2], [s * 0.15, 1.1], [s * 0.3, 0.98]], 4, 0.6); seam([[s * 0.95, 1.46], [s * 0.85, 1.3], [s * 0.72, 1.12], [s * 0.8, 0.98]]); seam([[s * 1.62, 1.42], [s * 1.62, 1.0]]); seam([[s * 2.2, 1.47], [s * 2.55, 1.3], [s * 2.62, 1.1], [s * 2.5, 0.98]]); cord([[s * 0.62, 1.115], [s * 0.8, 1.108], [s * 0.98, 1.115]], 3); pen([[s * 0.62, 1.108], [s * 0.8, 1.1], [s * 0.98, 1.108]], 3, 0.6); cord([[s * 1.75, 1.075], [s * 2.5, 1.068], [s * 2.85, 1.068]], 11, B); cord([[s * 1.75, 1.087], [s * 2.5, 1.08], [s * 2.85, 1.08]], 2); cord([[s * 1.75, 1.063], [s * 2.5, 1.056], [s * 2.85, 1.056]], 2); dot(s * 2.78, 1.068, 6); });
      seam([[PI - 0.01, 1.5], [PI - 0.01, 0.98]]); seam([[-PI + 0.01, 1.5], [-PI + 0.01, 0.98]]); for (let i = 0; i < 4; i++) { dot(0, 1.215 - i * 0.056, 5.4); pen([[0.01, 1.208 - i * 0.056], [0.05, 1.205 - i * 0.056]], 3, 0.5); } fold(1.15, 1.07, 0.35, 0.05); fold(1.35, 1.36, -0.3, 0.03); fold(2.0, 1.36, 0.3, 0.05);
    } else if (!bare) { // a shirt under a plain waistcoat
      two(s => { poly([[s * 0.42, 1.49], [s * 0.26, 1.3], [s * 0.3, 1.12], [s * 0.5, 0.96], [s * PI, 0.96], [s * PI, 1.47], [s * 2.2, 1.5], [s * 1.2, 1.46]], B); cord([[s * 0.44, 1.49], [s * 0.27, 1.3], [s * 0.31, 1.12], [s * 0.52, 0.96]], 3.4); pen([[s * 0.36, 1.45], [s * 0.21, 1.3], [s * 0.25, 1.12], [s * 0.42, 0.98]], 5, 0.55); seam([[s * 1.6, 1.42], [s * 1.6, 1.0]]); seam([[s * 2.3, 1.47], [s * 2.6, 1.25], [s * 2.55, 1.0]]); pen([[s * 0.62, 1.12], [s * 0.95, 1.115]], 3, 0.6); }); for (let i = 0; i < 3; i++) { pen([[-0.14, 1.33 - i * 0.034], [0.14, 1.312 - i * 0.034]], 2.6, 0.8); pen([[0.14, 1.33 - i * 0.034], [-0.14, 1.312 - i * 0.034]], 2.6, 0.8); } pen([[0, 1.24], [0.01, 1.0]], 2, 0.55); fold(1.0, 1.07, 0.45, 0.05); fold(1.35, 1.35, -0.3, 0.04);
    } else { for (const e of [PI, -PI]) { const q = P(e, 1.345); c.fillStyle = B; c.beginPath(); c.ellipse(q[0], q[1], 34 * k, 46 * k, 0, 0, 7); c.fill(); c.strokeStyle = G; c.lineWidth = 6 * k; c.stroke(); c.lineWidth = 3.4 * k; for (let i = -3; i < 4; i++) { const x = i * 7.6 * k, h = Math.sqrt(1 - (i / 4.3) ** 2) * 37 * k; c.beginPath(); c.moveTo(q[0] + x, q[1] - h); c.lineTo(q[0] + x, q[1] + h); c.stroke(); } } fold(1.1, 1.06, 0.5, 0.06); fold(1.45, 1.36, -0.25, 0.04); if (fem) { fold(0.75, 1.1, 0.4, 0.04); two(s => cord([[s * 0.72, 1.5], [s * 0.42, 1.2], [s * 0.02, 1.07]], 7)); } }
  });
  /* Arms */
  on(SEW.arm, 0.5, 0, 0.75, 0.5, () => {
    mist(0, 0.29, 1.6, 0.05, 0.3); mist(PI, 0.2, 0.8, 0.14, 0.4); mist(-PI, 0.2, 0.8, 0.14, 0.4); two(s => { mist(s * 1.6, 0.18, 0.45, 0.1, 0.34); });
    { pen([[-PI, 0.02], [-1.5, 0.0], [0, 0.03], [1.5, 0.0], [PI, 0.02]], 2.2, 0.55); two(s => { pen([[s * 0.2, 0.262], [s * 0.9, 0.275], [s * 1.7, 0.255]], 3, 0.6); pen([[s * 0.1, 0.3], [s * 0.8, 0.312], [s * 1.5, 0.3]], 3, 0.55); pen([[s * 0.5, 0.232], [s * 1.2, 0.235]], 2.4, 0.45); pen([[s * 2.6, 0.24], [s * 2.0, 0.28]], 2.4, 0.4); }); pen([[-2.9, 0.05], [-2.9, 0.34]], 1.6, 0.4); }
    if (A === 0 && !bare && !robe) { cord([[-PI, 0.5], [0, 0.503], [PI, 0.5]], 3); pen([[-PI, 0.49], [0, 0.492], [PI, 0.49]], 3, 0.6); dot(2.4, 0.525, 4.5); }
    if (A === 1) { for (const y of [0.4, 0.45, 0.5]) { pen([[-PI, y - 0.007], [PI, y - 0.007]], 2.6, 0.7); pen([[-PI, y + 0.007], [PI, y + 0.007]], 2.6, 0.7); gem(1.3, y, 7, 6); } cord([[-PI, 0.372], [PI, 0.372]], 4); pen([[0, 0.385], [0, 0.52]], 2, 0.4); }
    if (A >= 2) { pen([[0, 0.37], [0, 0.53]], 3, 0.6); two(s => { pen([[s * 0.9, 0.39], [s * 0.5, 0.45], [s * 0.7, 0.53]], 2.6, 0.55); cord([[s * 1.25, 0.39], [s * 0.85, 0.45], [s * 1.05, 0.53]], 2.6); }); for (const y of [0.385, 0.515]) cord([[-PI, y], [PI, y]], 4); }
  });
  /* Legs and boots */
  on(SEW.leg, 0.75, 0, 1, 0.5, () => {
    two(s => { mist(s * PI, 0.42, 1.0, 0.09, 0.45); mist(s * 1.5, 0.2, 0.4, 0.2, 0.22); pen([[s * 1.55, 0.0], [s * 1.6, 0.5]], 1.8, 0.45); pen([[s * 0.35, 0.3], [s * 0.7, 0.36], [s * 1.2, 0.37]], 2.8, 0.45); pen([[s * 0.3, 0.42], [s * 0.8, 0.445]], 2.8, 0.45); pen([[s * 2.9, 0.4], [s * 2.2, 0.42], [s * 1.8, 0.4]], 2.8, 0.5); pen([[s * 0.9, 0.02], [s * 0.4, 0.08]], 2.8, 0.45); }); mist(0, 0.02, 3.4, 0.09, 0.5); mist(0, 0.53, 3.4, 0.035, 0.5);
    if (A < 2) { pen([[0, 0.58], [0, 0.86]], 2.4, 0.5); two(s => { pen([[s * 1.6, 0.56], [s * 1.6, 0.86]], 1.8, 0.4); if (A === 0) for (let i = 0; i < 5; i++) pen([[-s * 0.35, 0.61 + i * 0.05], [s * 0.35, 0.635 + i * 0.05]], 2.8, 0.65); }); for (const y of A ? [0.6, 0.665, 0.79] : [0.8]) { pen([[-PI, y - 0.009], [PI, y - 0.009]], 2.8, 0.75); pen([[-PI, y + 0.009], [PI, y + 0.009]], 2.8, 0.75); gem(1.2, y, 8, 8); } }
    else { pen([[0, 0.56], [0, 0.85]], 3, 0.6); two(s => { cord([[s * 0.95, 0.58], [s * 0.5, 0.7], [s * 0.75, 0.84]], 2.8); pen([[s * 1.6, 0.56], [s * 1.6, 0.86]], 3, 0.6); }); for (const y of [0.76, 0.8]) pen([[-PI, y], [PI, y]], 3, 0.6); }
  });
  /* Coat tails, tabards and the skirts of robes */
  on(SEW.tail, 0, 0.5, 0.5, 1, () => {
    const sh = c.createLinearGradient(0, 0.5 * N, 0, 0.62 * N); sh.addColorStop(0, R(0.6)); sh.addColorStop(1, R(0)); c.fillStyle = sh; c.fillRect(0, 0.5 * N, 0.5 * N, 0.12 * N);
    if (robe) { for (let i = 0; i < 26; i++) { const u = (i + 0.5) / 26; pen([[u, 0.05], [u + (i % 2 ? 0.004 : -0.004), 0.5], [u, 0.86]], i % 2 ? 3 : 5, i % 2 ? 0.3 : 0.5); } cord([[0, 0.985], [1, 0.985]], 14); cord([[0, 0.93], [1, 0.93]], 4); cord([[0, 0.86], [1, 0.86]], 2.4); for (let i = 0; i < 34; i++) gem((i + 0.5) / 34, 0.895, 5, 11); cord([[0.004, 0], [0.004, 1]], 9); cord([[0.996, 0], [0.996, 1]], 9); }
    else { for (let i = 1; i < 5; i++) pen([[i / 5, 0.02], [i / 5 + (i - 2.5) * 0.012, 0.42], [i / 5 + (i - 2.5) * 0.02, 0.84]], 5, 0.38); two(s => { const e = (x: number) => 0.5 + s * x; cord([[e(0.49), 0.0], [e(0.49), 0.98]], 13); cord([[e(0.42), 0.04], [e(0.42), 0.9]], 3.4); }); cord([[0, 0.985], [1, 0.985]], 13); cord([[0.08, 0.905], [0.92, 0.905]], 3.4); if (A >= 1) for (let i = 0; i < 9; i++) gem(0.14 + i * 0.09, 0.944, 7, 8); if (A >= 3) { cord([[0.5, 0.5], [0.36, 0.64], [0.5, 0.78], [0.64, 0.64], [0.5, 0.5]], 5); gem(0.5, 0.64, 11, 17); } }
  });
  /* Breastplates */
  on(SEW.plate, 0.5, 0.5, 1, 0.74, () => {
    pen([[0, 1.46], [0, 1.16]], 3, 0.6); two(s => { pen([[s * 0.04, 1.29], [s * 0.4, 1.262], [s * 0.85, 1.29], [s * 1.15, 1.38]], 4, 0.75); mist(s * 0.5, 1.262, 0.6, 0.035, 0.42); mist(s * 1.4, 1.38, 0.4, 0.12, 0.5); pen([[s * 1.57, 1.3], [s * 1.57, 1.14]], 4, 0.8); cord([[s * 0.16, 1.44], [s * 0.62, 1.425], [s * 1.02, 1.36]], 3.4); pen([[s * 0.05, 1.22], [s * 0.7, 1.205], [s * 1.5, 1.225]], 3, 0.5); if (A >= 3) { cord([[s * 0.2, 1.33], [s * 0.42, 1.38], [s * 0.66, 1.34], [s * 0.52, 1.3], [s * 0.4, 1.33]], 3); cord([[s * 0.5, 1.38], [s * 0.76, 1.395], [s * 0.86, 1.35]], 2.6); cord([[s * 0.08, 1.195], [s * 0.35, 1.18], [s * 0.7, 1.19]], 2.6); } pen([[s * 2.2, 1.44], [s * 2.6, 1.34], [s * 2.3, 1.22]], 3.4, 0.6); }); cord([[-PI, 1.472], [PI, 1.472]], 6); cord([[-PI, 1.158], [PI, 1.158]], 6); pen([[PI - 0.02, 1.47], [PI - 0.02, 1.15]], 4, 0.6);
  });
  /* Bare arms: the edge of the shoulder, what divides the front of the arm from the back, and the forearm. A quarter turn is the outside of either arm. */
  on(SEW.bare, 0.73, 0.74, 0.95, 0.98, () => {
    mist(1.5, 0.185, 0.7, 0.035, 0.34); mist(-1.35, 0.2, 0.4, 0.09, 0.3); mist(0, 0.29, 1.2, 0.03, 0.3); mist(PI, 0.24, 0.5, 0.07, 0.3); mist(-PI, 0.24, 0.5, 0.07, 0.3);
    pen([[0.02, 0.076], [0.5, 0.106], [1.0, 0.143], [1.5, 0.16], [2.0, 0.143], [2.5, 0.106], [3.0, 0.08]], 2, 0.75); pen([[1.36, 0.172], [1.3, 0.21], [1.14, 0.262]], 2, 0.7); pen([[-1.42, 0.11], [-1.34, 0.19], [-1.12, 0.268]], 1.8, 0.6); pen([[2.72, 0.13], [2.86, 0.17], [2.6, 0.215]], 1.6, 0.45);
    pen([[0.55, 0.292], [0.18, 0.335], [0.12, 0.41]], 1.8, 0.55); pen([[1.62, 0.29], [1.52, 0.35], [1.5, 0.44]], 1.8, 0.55); pen([[-0.5, 0.3], [-0.72, 0.36], [-0.6, 0.45]], 1.6, 0.4); for (const e of [PI, -PI]) pen([[e - 0.25 * Math.sign(e), 0.272], [e - 0.06 * Math.sign(e), 0.293]], 1.8, 0.5); two(s => pen([[s * 0.16, 0.5], [s * 0.12, 0.555]], 1.4, 0.35));
  });
  /* Capes */
  on(SEW.cape, 0.5, 0.74, 0.73, 0.98, () => { for (let i = 1; i < 8; i++) pen([[i / 8, 0.05], [i / 8 + (i - 4) * 0.006, 0.9]], 2.6, 0.4); cord([[0, 0.985], [1, 0.985]], 8); cord([[0.02, 0.93], [0.98, 0.93]], 2.4); for (const u of [0.006, 0.994]) cord([[u, 0], [u, 1]], 6); });
  return cv;
}
const sheets = new Map<string, THREE.Texture>();
/** The painted sheet for an outfit, made the first time somebody wears it. */
export function sewn(L: Look, size: number): THREE.Texture {
  const q = cutOf(L), key = [Math.min(3, q.A), q.fem, q.robe, q.bare, size].join(); let t = sheets.get(key); if (t) return t;
  t = new THREE.CanvasTexture(paint(q, size)); t.colorSpace = THREE.NoColorSpace; t.flipY = false; t.anisotropy = 4; sheets.set(key, t); return t;
}
