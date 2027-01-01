/**
 * The Mantle: six threads tied in a knot around a small empty middle, engraved in its bearer's forearm.
 * One drawing serves the arm, the stone it was found on, and the menus.
 */
type P2 = [number, number];
/** Points along each thread. */
export const STEPS = 60; const N = STEPS, at = (i: number, t: number): P2 => { const s = Math.sin(Math.PI * t), a = (i * Math.PI) / 3 + (t - 0.5) * Math.PI * (1 - 0.2 * s), r = 0.3 + 0.7 * (1 - Math.pow(Math.abs(2 * t - 1), 1.45)); return [Math.sin(a) * r, -Math.cos(a) * r]; };
/** The line of each thread in a circle of radius one, broken wherever it passes under another. */
export const KNOT: { pts: P2[]; t: number }[][] = (() => {
  const L = Array.from({ length: 6 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => at(i, j / N))), under: number[][] = L.map(() => []);
  for (let i = 0; i < 6; i++) { const x: number[] = []; for (let j = 0; j < 6; j++) if (j !== i) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const [p, q, r, s] = [L[i][a], L[i][a + 1], L[j][b], L[j][b + 1]], d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (Math.abs(d) < 1e-9) continue; const u = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, v = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d; if (u >= 0 && u < 1 && v >= 0 && v < 1) { const t = (a + u) / N; if (t > 0.03 && t < 0.97) x.push(t); } } x.sort((a, b) => a - b); under[i] = x.filter((_, k) => k % 2 === 1); }
  return L.map((l, i) => { const out: { pts: P2[]; t: number }[] = []; let run: P2[] = [], t0 = 0; for (let j = 0; j <= N; j++) { const t = j / N; if (under[i].some(u => Math.hypot(at(i, u)[0] - l[j][0], at(i, u)[1] - l[j][1]) < 0.105)) { if (run.length > 1) out.push({ pts: run, t: t0 }); run = []; } else { if (!run.length) t0 = t; run.push(l[j]); } } if (run.length > 1) out.push({ pts: run, t: t0 }); return out; });
})();
/** One thread as an SVG path. */
export const threadPath = (i: number, R = 10) => KNOT[i].map(l => 'M' + l.pts.map(([x, y]) => `${(x * R).toFixed(2)} ${(y * R).toFixed(2)}`).join('L')).join('');
/** The insignia as a picture for the menus. Each thread can carry its own colour and strength. */
export const knotSvg = (tint?: (i: number) => { c: string; k: number }, w = 1.25) => `<svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KNOT.map((_, i) => { const t = tint?.(i); return `<path d="${threadPath(i)}"${t ? ` stroke="${t.c}" opacity="${t.k.toFixed(2)}" style="filter:drop-shadow(0 0 ${(t.k * 1.6).toFixed(1)}px ${t.c})"` : ''}/>`; }).join('')}</svg>`;
