import type { Fighter } from './fighter';
import type { Game } from './game';
import { shade } from './shade';
import { ARTS } from '../engine/arts';
import { SKILL, rankMul } from '../data/skills';

/** How long the camera stays back, in seconds. */
const LASTS: Record<string, number> = { everysword: 4, secondsun: 5.4, wyrmroad: 4.6, oneline: 2, straightroad: 2.4, stormeye: 5, threeheads: 9.6 };
/** Does one of the premium skills. `mul` makes it weaker, for a shade that only copies. */
export function art(g: Game, f: Fighter, id: string, rank: number, tgt: Fighter | null, mul = 1) {
  const s = SKILL[id], big = (rank >= 5 ? 1 : 0) + (rank >= 10 ? 1 : 0), m = s.m * rankMul(rank) * mul, far = s.p.r as number, t = tgt?.alive ? tgt : null, x = t ? t.pos.x : f.pos.x + Math.sin(f.yaw) * 8, z = t ? t.pos.z : f.pos.z + Math.cos(f.yaw) * 8;
  f.combatT = 6; if (f === g.player) { g.ctl.wide(LASTS[id] ?? 3.4); g.vfx.quake(0.3, f.pos.x, f.pos.z); g.vfx.ring(s.el, f.pos.x, f.pos.y, f.pos.z, 3.4, 0.5); g.vfx.pillar(s.el, f.pos.x, f.pos.y, f.pos.z, 0.9, 6, 0.6); }
  g.combat.warn(f, s.p.self || s.p.len ? f.pos.x : x, s.p.self || s.p.len ? f.pos.z : z, far * (s.p.len ? 0.6 : 1), 2, true);
  ARTS[id]({ g, f, t, shade: (q, x, z, yaw, life, tint, then, see) => shade(g, q as Fighter, x, z, yaw, life, tint, then, see), el: s.el, R: far * (1 + big * 0.1), x, z, alive: () => f.alive && f.downT <= 0 && !g.arena.still, hit: (k = 1, o = {}) => ({ m: m * k, el: s.el, type: s.type, k: 'skill', ...o }) });
}
