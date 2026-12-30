import * as THREE from 'three';
import type { Fighter } from './fighter';
import type { Game } from './game';
import { SKILL } from '../data/skills';
import { angDiff, clamp, damp, pick, rand } from '../core/util';

const turn = (f: Fighter, x: number, z: number, dt: number, k = 8) => f.face(x, z, damp(k, dt));
/** Walk toward a point. When something solid holds the walker in place, slide around it for a while, trying the other way if that fails too. */
const go = (f: Fighter, x: number, z: number, sp: number) => {
  const dx = x - f.pos.x, dz = z - f.pos.z, d = Math.hypot(dx, dz) || 1, A = f.ai, t = f.g.time; let ux = dx / d, uz = dz / d;
  if (A.gt === undefined || t - A.gt > 0.9) { A.gt = t; A.gx = f.pos.x; A.gz = f.pos.z; } else if (t - A.gt > 0.4) { if (d > 1.5 && Math.hypot(f.pos.x - A.gx, f.pos.z - A.gz) < sp * (t - A.gt) * 0.35) { if ((A.slideT ?? 0) > t) A.slide = -A.slide; else A.slide ??= Math.random() < 0.5 ? 1 : -1; A.slideT = t + rand(0.9, 1.8); } A.gt = t; A.gx = f.pos.x; A.gz = f.pos.z; }
  if ((A.slideT ?? 0) > t) [ux, uz] = [ux * 0.25 + uz * A.slide, uz * 0.25 - ux * A.slide]; f.moveDir.set(ux, 0, uz).normalize(); f.speed = sp;
};
const halt = (f: Fighter) => { f.speed = 0; };

export function enemyThink(g: Game, f: Fighter, dt: number) {
  const A = f.ai, d = f.def!; A.cd = (A.cd ?? rand(0.4, 1.4)) - dt; f.strafe = 0; f.back = false;
  if (!f.alive || f.busy || f.stunned) return;
  if (f.target && (!f.target.alive || f.target.downT > 0)) f.target = null;
  if (!f.target) {
    A.look = (A.look ?? 0) - dt; if (A.look <= 0) { A.look = 0.35; const r = A.aggro ? 60 : (f.boss ? 24 : f.elite ? 17 : 14) * (g.env.night ? 1.2 : 1); let b: Fighter | null = null, bd = r; for (const t of g.combat.foes(f)) { const q = f.dist(t) + (t.kind === 'comp' ? 4 : 0); if (q < bd && (!g.dungeon || g.dungeon.clear(f.pos.x, f.pos.z, t.pos.x, t.pos.z) || A.aggro)) { bd = q; b = t; } } if (b) { f.target = b; for (const o of g.fighters) if (o.team === 1 && !o.target && o.distP(f.pos.x, f.pos.z) < 13) { o.target = b; o.ai.cd = rand(0.6, 1.8); } if (f.boss && !A.met) { A.met = true; g.bossMet(f); } return; } }
    if (f.distP(f.home.x, f.home.z) > 9) { go(f, f.home.x, f.home.z, d.spd * 0.55); turn(f, f.home.x, f.home.z, dt); return; }
    A.wt = (A.wt ?? rand(0, 4)) - dt; if (A.wt <= 0) { A.wt = rand(2, 6); const a = rand(0, 6.28), r = rand(0, 6); A.wx = f.home.x + Math.cos(a) * r; A.wz = f.home.z + Math.sin(a) * r; }
    if (A.wx !== undefined && !f.boss && f.distP(A.wx, A.wz) > 0.8 && A.wt > 1.5) { go(f, A.wx, A.wz, 1.3); turn(f, A.wx, A.wz, dt, 4); } else halt(f); if (f.hp < f.maxHp) f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.12 * dt); return;
  }
  const t = f.target, D = f.dist(t); f.combatT = 5;
  if (!g.dungeon && !A.aggroFixed && f.distP(f.home.x, f.home.z) > (f.boss ? 46 : 58)) { f.target = null; A.aggro = false; f.hp = f.boss ? f.maxHp : f.hp; f.phase = 1; if (f.boss) A.met = false; return; }
  if (f.boss && f.phase === 1 && f.hp < f.maxHp * 0.5) { f.phase = 2; f.iframe = 1.2; f.do(f.rig.human ? 'power' : 'roar', 0.6, 1.6, { armor: true }); g.sfx('roar', f.pos); g.vfx.boom(d.el ?? 'physical', f.pos.x, f.pos.y, f.pos.z, 6); f.addBuff({ id: 'p2', t: 9999, mods: { dmg: 0.12 }, el: d.el }); g.vfx.quake(0.6, f.pos.x, f.pos.z); for (const o of g.combat.foes(f)) if (f.dist(o) < 6) o.kb.set(o.pos.x - f.pos.x, 0, o.pos.z - f.pos.z).setLength(14); g.bossPhase(f); return; }
  turn(f, t.pos.x, t.pos.z, dt, f.boss ? 5 : 8);
  const see = !g.dungeon || g.dungeon.clear(f.pos.x, f.pos.z, t.pos.x, t.pos.z);
  // Attack choice, rationed so the player is never buried
  if (A.cd <= 0 && see) {
    const busy = g.fighters.filter(o => o !== f && o.team === 1 && o.act && o.act.ev.length && o.target === t).length, cap = [1, 2, 3][g.s.diff];
    if (f.boss || busy < cap) { const facing = Math.abs(angDiff(f.yaw, Math.atan2(t.pos.x - f.pos.x, t.pos.z - f.pos.z))) < 0.7, c = d.atk.filter((a, i) => D <= a.d && D >= (a.min ?? 0) && (a.phase ?? 1) <= f.phase && (A['c' + i] ?? 0) <= g.time); let a = facing && c.length ? (f.ai.next && c.includes(f.ai.next) ? f.ai.next : pick(c)) : null; if (a && !g.combat.mayShoot(f, a, t)) { const o = c.filter(q => !q.shot); a = o.length ? pick(o) : null; if (!a) A.cd = 0.12; } if (a) { const i = d.atk.indexOf(a); A['c' + i] = g.time + (a.cd ?? 0); g.combat.enemyAttack(f, a, t); A.next = null; if (a.combo && Math.random() < 0.65) { A.cd = 0; A.next = d.atk[i + 1]; } else A.cd = rand(0.7, 1.9) * (f.boss ? (f.phase > 1 ? 0.55 : 0.8) : 1) * [1.35, 1, 0.75][g.s.diff]; halt(f); return; } }
  }
  A.orb = (A.orb ?? 0) - dt; if (A.orb <= 0) { A.orb = rand(1, 3); A.side = Math.random() < 0.5 ? -1 : 1; }
  const want = d.ai === 'ranged' ? 11 : A.cd > 0.5 && !f.boss ? 3.6 : Math.min(...d.atk.filter(a => !a.shot && !a.aoe && !a.min).map(a => a.d), 2.4) * 0.8;
  if (!see || D > want + 0.7) { const s = D > 9 || d.ai === 'melee' && A.cd < 0.6 ? d.spd : d.spd * 0.6; let x = t.pos.x, z = t.pos.z; if (!see && g.dungeon) { const w = g.wayTo(f, t); x = w.x; z = w.z; } go(f, x, z, s); if (!see) turn(f, x, z, dt); }
  else if (D < want * 0.45 && d.ai === 'ranged') { go(f, f.pos.x * 2 - t.pos.x, f.pos.z * 2 - t.pos.z, d.spd * 0.75); f.back = true; }
  else if (!f.boss || A.cd > 0.5) { const a = Math.atan2(f.pos.x - t.pos.x, f.pos.z - t.pos.z) + A.side * 0.5, r = Math.max(want, D); go(f, t.pos.x + Math.sin(a) * r, t.pos.z + Math.cos(a) * r, d.spd * 0.32); f.strafe = A.side; } else halt(f);
}

/** Where each of up to six stands: out to either side of you when you stop, so that nobody blocks the view, pairs in step behind you when you move, closer together under a roof. */
const spot = (i: number, n: number, moving: boolean, roof: boolean): [number, number, number] => {
  const side = i % 2 ? 1 : -1, row = i >> 1; if (moving) return [side, (roof ? 1.05 : 2) + (row % 2) * (roof ? 0.3 : 0.9), 1.5 + row * 1.7]; if (n <= 2) return [side, 2.7, 0.2];
  return [side, (roof ? 1.7 : 2.7) + (row % 2) * (roof ? 0.7 : 1.5), [-0.5, 0.35, -2.7][row]];
};
export function compThink(g: Game, f: Fighter, dt: number) {
  if (g.talking === f) { halt(f); turn(f, g.player.pos.x, g.player.pos.z, dt, 8); return; }
  const c = f.comp!, p = g.player, A = f.ai; f.strafe = 0; f.back = false; if (f.downT > 0) { halt(f); if (!g.inCombat && (A.up = (A.up ?? 0) + dt) > 3) { A.up = 0; f.downT = 0; f.hp = f.maxHp * 0.5; } return; }
  if (f.busy || f.stunned) return; const i = g.comps.indexOf(f), gap = f.distP(p.pos.x, p.pos.z); if (gap > 48 && !g.mode.startsWith('d')) { g.vfx.el('radiant', f.pos.x, f.pos.y + 1, f.pos.z, 10); f.pos.set(p.pos.x - Math.sin(p.yaw) * 3, p.pos.y + 1, p.pos.z - Math.cos(p.yaw) * 3); f.target = null; }
  A.think = (A.think ?? 0) - dt; if (A.think <= 0) { A.think = 0.3; const lk = g.lock; let b: Fighter | null = null, bd = 17; for (const e of g.combat.foes(f)) { if (!e.target && !(lk === e && p.combatT > 0)) continue; let d = e.distP(p.pos.x, p.pos.z) + (e === lk ? -7 : 0) + (e.target === f ? -4 : 0) + f.dist(e) * 0.3; for (const o of g.comps) if (o !== f && o.target === e && e !== lk && !e.boss) d += 3; if (d < bd) { bd = d; b = e; } } f.target = gap > 26 ? null : b; }
  const t = f.target; if (g.s.flags.standby || !t || !t.alive) {
    f.combatT = Math.min(f.combatT, 1); if (f.hp < f.maxHp && !g.inCombat) f.hp = Math.min(f.maxHp, f.hp + f.maxHp * 0.07 * dt); const [side, wide, back] = spot(i, g.comps.length, p.speed > 1, !!g.dungeon), x = p.pos.x - Math.sin(p.yaw) * back + Math.cos(p.yaw) * side * wide, z = p.pos.z - Math.cos(p.yaw) * back - Math.sin(p.yaw) * side * wide, d = f.distP(x, z);
    if (d > (A.mv ? 0.9 : 2.2)) { A.mv = true; let tx = x, tz = z; if (g.dungeon && !g.dungeon.clear(f.pos.x, f.pos.z, x, z)) { const w = g.wayTo(f, p); tx = w.x; tz = w.z; } const sp = d > 9 ? 9.4 : d > 4 ? Math.max(5.4, Math.hypot(p.vel.x, p.vel.z) * 1.05) : Math.min(5, Math.max(2, Math.hypot(p.vel.x, p.vel.z))); go(f, tx, tz, sp); turn(f, tx, tz, dt, 9); if (f.ground && Math.hypot(f.vel.x, f.vel.z) < sp * 0.25) { A.stuck = (A.stuck ?? 0) + dt; if (A.stuck > 0.7) { f.vel.y = 7.4; f.ground = false; A.stuck = 0; } } else A.stuck = 0; } else { A.mv = false; halt(f); if (Math.random() < dt * 0.02) g.bark(f, 'idle'); } return;
  }
  f.combatT = 5; const D = f.dist(t); A.cd = (A.cd ?? 0.5) - dt; turn(f, t.pos.x, t.pos.z, dt, 9); const danger = t.act?.armor && t.act.t < t.act.w && t.target === f;
  if (danger && Math.random() < dt * 5) { const a = f.yaw + (Math.random() < 0.5 ? 1.57 : -1.57); f.iframe = 0.35; f.do('roll', 0.1, 0.5, { drive: () => { f.vel.x = Math.sin(a) * 8; f.vel.z = Math.cos(a) * 8; } }); return; }
  if (A.cd <= 0) {
    const bond = g.s.bonds[c.id] ?? 0; let use = ''; for (const s of (A.skills ?? c.skills) as string[]) { if ((f.cds[s] ?? 0) > 0) continue; const k = SKILL[s]; if (s === 'mend') { if (Math.min(p.hp / p.maxHp, f.hp / f.maxHp) < 0.55) use = s; continue; } if (k.type === 'support') { if (f.hp < f.maxHp * 0.6) use = s; continue; } if (D < (k.type === 'melee' ? 5 : 15) && Math.random() < 0.55) use = use || s; }
    if (use) { const k = SKILL[use]; f.cds[use] = (k.cd * 1.7 * (bond >= 60 ? 0.85 : 1)) / (A.craft ?? 1); g.combat.cast(f, use, A.rank ?? 1, t); A.cd = rand(1.1, 2); if (Math.random() < 0.22) g.bark(f, 'fight'); return; }
    const rg = c.role === 'ranged' || c.role === 'healer'; if (rg ? D < 16 : D < 2.4) { if (rg) { const el = c.role === 'healer' ? 'shadow' : 'physical'; f.do(el === 'physical' ? 'shoot' : 'castF', 0.38, 0.8, { ev: [{ t: 0.38, f: () => { if (!t.alive) return; const o = f.rig.handPos(new THREE.Vector3()), a = g.combat.aim(f, o, t); g.sfx('swing', f.pos, 0.6); g.combat.shoot(f, o, a.yaw, a.pitch, el, el === 'physical' ? 'arrow' : 'orb', 30, { m: 1, el, type: 'ranged' }, { tgt: t, home: 2 }); } }] }); } else { const n = (A.n = ((A.n ?? 0) + 1) % 3), hv = f.rig.wt === 'hammer', w = hv ? 0.42 : 0.26; f.do(f.rig.wt === 'spear' ? ['thrust', 'slashL', 'thrust'][n] : ['slashR', 'slashL', 'over'][n], w, w + 0.35, { trail: true, move: 0.2, ev: [{ t: w, f: () => { g.sfx(hv ? 'heavy' : 'swing', f.pos, 0.7); g.combat.sweep(f, 2.9, 1.9, { m: hv ? 1.3 : 1, el: 'physical', type: 'melee' }); } }] }); } A.cd = rand(0.35, 0.9); return; }
  }
  const want = c.role === 'ranged' ? 10 : c.role === 'healer' ? 9 : 1.7; if (D > want + 0.6) { let x = t.pos.x, z = t.pos.z; if (g.dungeon && !g.dungeon.clear(f.pos.x, f.pos.z, x, z)) { const w = g.wayTo(f, t); x = w.x; z = w.z; } go(f, x, z, c.spd + (D > 7 ? 1.5 : 0)); } else if (D < want * 0.4 && want > 5) { go(f, f.pos.x * 2 - t.pos.x, f.pos.z * 2 - t.pos.z, c.spd * 0.8); f.back = true; } else halt(f);
}

export function npcThink(g: Game, f: Fighter, dt: number) {
  const n = f.npc, p = g.player, d = f.distP(p.pos.x, p.pos.z); if (!f.alive) return; if (g.talking === f) { halt(f); turn(f, p.pos.x, p.pos.z, dt, 6); return; }
  if (n.walk) { n.wt = (n.wt ?? rand(0, 5)) - dt; if (n.wt <= 0) { n.wt = rand(4, 11); const a = rand(0, 6.28), r = rand(1, n.walk); n.tx = f.home.x + Math.cos(a) * r; n.tz = f.home.z + Math.sin(a) * r; } if (n.tx !== undefined && f.distP(n.tx, n.tz) > 0.6 && d > 3) { n.st = (n.st ?? 1) - dt; if (n.st <= 0) { if (n.px !== undefined && f.distP(n.px, n.pz) < 0.35) n.wt = 0; /* walked into a wall: go somewhere else */ n.st = 1; n.px = f.pos.x; n.pz = f.pos.z; } go(f, n.tx, n.tz, 1.35); turn(f, n.tx, n.tz, dt, 5); return; } }
  halt(f); if (d < 5) turn(f, p.pos.x, p.pos.z, dt, 4); else if (n.yaw !== undefined && !n.walk) f.yaw += angDiff(f.yaw, n.yaw) * damp(3, dt);
}
