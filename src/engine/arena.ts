import type { Ground, Land, Plant } from './land';
import { fbm, hashStr, noise, rng, smooth } from './util';

/* A place to stand in front of: level in the middle, hills all round, and whatever grows there. For fights that go by turns, and for showing somebody. */

export interface ArenaLook extends Omit<Ground, 'x' | 'z' | 'base' | 'amp' | 'ridge' | 'trees'> {
  /** What stands round it: a name from `KINDS`, how often, and the colours it may be dyed with. */ plants: [string, number, number[]?][];
  /** Another number, another arrangement. */ seed?: number | string; /** How wide the level part is. */ room?: number; /** How high the hills are. */ hills?: number; /** How many plants and rocks. */ many?: number;
  /** Below the level ground on all sides but the near one: an island. */ isle?: boolean;
}
/** The land of an arena. Nothing stands between the middle and somebody looking at it from the south. */
export function arena(L: ArenaLook): Land {
  const seed = typeof L.seed === 'string' ? hashStr(L.seed) % 9973 : L.seed ?? 1, r = rng(seed + 11), R = L.room ?? 13, H = L.hills ?? 9, shape = (x: number, z: number) => {
    const d = Math.hypot(x, z * (z > 0 ? 0.72 : 1)), k = smooth(R + 2, R + 42, d), far = smooth(R + 30, 210, d), n = fbm(x * 0.021, z * 0.021, 3, seed) + 0.32; if (L.isle) return 1.4 + k * (-7 + n * 4) - far * 6;
    return k * (n * H + 1.2) + far * (14 + Math.abs(noise(x * 0.011, z * 0.011, seed + 5)) * 46) * (z > 0 ? 0.5 : 1) + noise(x * 0.16, z * 0.16, seed) * 0.05;
  };
  const plants: Plant[] = [], sum = L.plants.reduce((a, p) => a + p[1], 0), free = (x: number, z: number, g: number) => { const d = Math.hypot(x, z); return d > R - 2.4 + g && !(z > 1.5 && Math.abs(x) < 9 + z * 1.15) && !(z > 24); };
  for (let i = 0, n = 0; i < 4000 && n < (L.many ?? 130) && sum > 0; i++) {
    const a = r() * Math.PI * 2, d = R - 2 + Math.pow(r(), 1.7) * 62, x = Math.cos(a) * d, z = Math.sin(a) * d; let q = r() * sum, k = L.plants[0]; for (const p of L.plants) { q -= p[1]; if (q <= 0) { k = p; break; } }
    const s = 0.75 + r() * 0.75; if (!free(x, z, s * 1.2) || plants.some(p => Math.hypot(p.x - x, p.z - z) < 1.7 + s)) continue; n++; plants.push({ k: k[0], x, z, s, r: r() * 6.28, c: k[2] ? k[2][Math.floor(r() * k[2].length)] : undefined });
  }
  const { plants: _p, seed: _s, room: _r, hills: _h, many: _m, isle: _i, ...G } = L;
  return { grounds: [{ ...G, x: 0, z: 0, base: 0, amp: 0, ridge: 0, trees: [] }], places: [], shape, span: 96, dry: !L.isle, plants, tint: (x, z, _y, c, g) => { const d = Math.hypot(x, z); c.multiplyScalar(1 + 0.1 * (1 - smooth(R * 0.5, R, d))); return g * (0.3 + 0.7 * smooth(R * 0.45, R * 0.95, d)); } };
}
