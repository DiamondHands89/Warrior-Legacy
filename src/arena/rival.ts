import type { Fighter } from '../game/fighter';
import type { Game } from '../game/game';
import type { Shot } from '../game/combat';
import type { Attack } from '../data/enemies';
import { go } from '../game/ai';
import { COMBO, COST, rest, spend, stride, swing } from '../game/deeds';
import { SKILL, type Skill } from '../data/skills';
import { angDiff, clamp, damp, rand } from '../engine/util';

/** How the computer fights as a hero: seconds until it notices something, how often it reads a blow, what it does about it, how long it rests between attacks and between skills, and how long its strings are. */
export interface Brain { n: string; d: string; react: number; read: number; parry: number; dodge: number; rest: [number, number]; art: [number, number]; chain: number; turn: number }
export const BRAINS: Brain[] = [
  { n: 'Gentle', d: 'Slow to react, and polite about openings', react: 0.42, read: 0.28, parry: 0.1, dodge: 0.3, rest: [1.1, 2.4], art: [3, 6], chain: 2, turn: 8 },
  { n: 'Fair', d: 'Blocks, answers, and knows their skills', react: 0.28, read: 0.58, parry: 0.22, dodge: 0.34, rest: [0.5, 1.3], art: [1.6, 3.4], chain: 4, turn: 12 },
  { n: 'Fierce', d: 'Reads you early and wastes nothing', react: 0.19, read: 0.84, parry: 0.38, dodge: 0.38, rest: [0.2, 0.7], art: [0.8, 2.1], chain: 5, turn: 15 }
];

/** From how near and from how far each kind of skill is worth starting. */
const SPAN: Record<string, (k: Skill) => [number, number]> = {
  cleave: k => [0, k.p.r - 0.4], upper: k => [0, k.p.r - 0.3], spin: k => [0, k.p.r - 0.2], flurry: k => [0, k.p.r - 0.3], nova: k => [0, k.p.r - 1.2], orbit: () => [0, 6], dash: k => [0.8, k.p.d], leap: k => [1.5, k.p.d + 1], blink: () => [1.5, 10.5],
  bolt: k => [k.p.zap ? 2 : 1.5, 17], beam: k => [1.5, k.p.len - 2], chain: () => [0.5, 14], wave: k => [0.5, (k.p.len ?? 9) - 1.5], rain: () => [3, 18], strike: () => [1, 18], vortex: () => [2, 14], zone: () => [1, 14], totem: () => [2, 13], art: k => [0, k.p.self ? k.p.r * 0.7 : Math.min(14, k.p.r)]
};
const able = (t: Fighter | null | undefined): t is Fighter => !!t && t.alive && t.downT <= 0;
/** The same rules a player's buttons follow. */
const free = (f: Fighter, a: 'dodge' | 'light' | 'other') => { if (f.stunned) return false; const c = f.act; if (!c) return true; if (a === 'dodge') return c.tag !== 'dodge' ? c.t > c.w * 0.4 || c.t < 0.12 : c.t > c.dur * 0.75; if (a === 'light' && c.tag === 'light') return c.t > c.w + (c.dur - c.w) * 0.42; if (a === 'light' && c.tag === 'dodge') return c.t > c.dur * 0.55; return false; };

function choose(g: Game, f: Fighter) { const R = g.arena.raid; let b: Fighter | null = null, bs = 1e9; for (const e of g.combat.foes(f)) { if (R && !R.near(f, e)) continue; const s = (R ? -R.want(e) : 0) + f.dist(e) - (e.kit ? 3 : 0) - (e === f.target ? 3 : 0) - (e.boss ? 5 : 0) + (e.hp / e.maxHp) * 3; if (s < bs) { bs = s; b = e; } } return b; }

/** What is coming, and what to do about it. Each blow is weighed once, as a person would, and not before it could have been noticed. */
function read(g: Game, f: Fighter, B: Brain, dt: number) {
  const A = f.ai; let hot = false;
  for (const o of g.combat.foes(f)) {
    const a = o.act; if (!a || !a.ev.length || a.tag === 'dodge' || a.tag === 'lift' || a.clip === 'drink' || a.clip === 'power') continue; const d = f.dist(o), k = o.def ? (o.ai.doing as Attack | undefined) : undefined;
    const far = o.rig.wt === 'bow' || o.rig.wt === 'staff', r = k ? (k.aoe ? k.aoe.r + 0.6 : k.shot ? 0 : Math.max(k.d, 2.6) + 1 + (k.lunge ?? 0) * 0.3) : a.clip === 'castG' || a.clip === 'over' ? 5 : far && (a.clip === 'castF' || a.clip === 'shoot') ? 0 : 4.6; if (d > r) continue;
    if (k?.aoe?.at !== 'self' && a.clip !== 'castG' && a.clip !== 'spin' && Math.abs(angDiff(o.yaw, Math.atan2(f.pos.x - o.pos.x, f.pos.z - o.pos.z))) > 1.15) continue;
    hot = true; const tti = a.w - a.t; if (tti < -0.03 || A.seen === a || (a.t < B.react && (A.hot ?? 0) < B.react)) continue; A.seen = a; if (Math.random() > B.read) continue;
    const q = Math.random(), red = k?.k === 'red', dodge = () => { A.dAt = A.now + Math.max(0, tti - 0.13); A.from = o; };
    if (red) { dodge(); continue; } if (q < B.parry && !f.busy) { A.gAt = A.now + Math.max(0, tti - rand(0.04, 0.16)); A.gTo = A.gAt + 0.34; continue; } if (q < B.parry + B.dodge && f.stam > 32) { dodge(); continue; } A.gAt = A.now; A.gTo = A.now + tti + 0.24;
  }
  A.hot = hot ? (A.hot ?? 0) + dt : Math.max(0, (A.hot ?? 0) - dt * 2);
  const c = f.chest; for (const s of g.combat.shots) {
    if (s.o.team === f.team || s.hold > 0 || (A.sh as WeakSet<Shot> | undefined)?.has(s)) continue; const p = s.m.position, dx = c.x - p.x, dy = c.y - p.y, dz = c.z - p.z, sp = s.v.length() || 1, al = (dx * s.v.x + dy * s.v.y + dz * s.v.z) / sp, side = Math.sqrt(Math.max(0, dx * dx + dy * dy + dz * dz - al * al)); if (al < 0 || side > (s.home && s.tgt === f ? 4.5 : 1.3 + s.ex)) continue; const tti = (al - 0.85) / sp; if (tti > 0.36) continue;
    ((A.sh as WeakSet<Shot>) ??= new WeakSet()).add(s); if (Math.random() > B.read) continue; const q = Math.random(); if (s.h.k !== 'red' && !s.ex && q < 0.14 + B.parry * 0.5) A.tAt = A.now + Math.max(0, tti - rand(0.08, 0.22)); else if ((s.ex || s.h.k === 'red' || q < 0.78) && f.stam > 30) { A.dAt = A.now + Math.max(0, tti - 0.14); A.from = s.o; } else { A.gAt = A.now; A.gTo = A.now + tti + 0.3; }
  }
  // Ground that is about to be a bad place to stand.
  for (const z of g.combat.dangers) { if (z.team === f.team || A.zone === z || z.t > 0.45 + (1 - B.read) * 0.2 && !z.stay) continue; if (Math.hypot(f.pos.x - z.x, f.pos.z - z.z) > z.r + 0.4) continue; if (z.stay) { A.flee = z; A.fleeT = 0.5; continue; } A.zone = z; if (Math.random() > B.read + 0.1) continue; A.dAt = A.now + Math.max(0, z.t - 0.2); A.from = z; }
}

/** Which way a dodge should go: across the line of the blow, out of whatever is about to happen on the floor, and never into a wall. */
function evade(g: Game, f: Fighter, from: any) {
  const o = from?.pos ?? from ?? f.target?.pos, dx = f.pos.x - (o?.x ?? 0), dz = f.pos.z - (o?.z ?? 0), out = Math.atan2(dx, dz), zone = from && !from.pos, R = g.arena.room(f); let y = zone ? out : out + (Math.random() < 0.5 ? 1 : -1) * rand(0.9, 1.7);
  if (R && R.edge < 3.2) { const a = Math.atan2(R.x - f.pos.x, R.z - f.pos.z); if (Math.abs(angDiff(y, a)) > 1.6) y = out + (angDiff(out, a) > 0 ? 1.4 : -1.4); } g.deed(f, { k: 'dodge', y });
}

function strike(g: Game, f: Fighter, t: Fighter, heavy: boolean) {
  const K = f.kit!, set = COMBO[f.rig.wt] ?? COMBO.none; if (!spend(f, heavy ? COST.heavy : COST.light)) return false; f.face(t.pos.x, t.pos.z); const q = { h: heavy, c: K.combo, d: !heavy && (f.dodgeT < 0.75 || Math.hypot(f.vel.x, f.vel.z) > 7.6) }, lg = swing(f, q).lg ?? 0;
  if (!heavy) K.combo++; K.comboT = 1.05; g.deed(f, { k: 'swing', ...q, y: f.yaw, l: set.shot ? 0 : clamp(Math.min(lg, (f.dist(t) - 0.7) * 5), 0, lg), p: 0, t }); return true;
}

/** The skill most worth using now, or nothing. */
function art(g: Game, f: Fighter, t: Fighter, D: number, open: boolean): Skill | null {
  const K = f.kit!, hp = f.hp / f.maxHp, set = COMBO[f.rig.wt] ?? COMBO.none; let b: Skill | null = null, bw = 0.2;
  for (const id of K.s.load) {
    if (!id || (f.cds[id] ?? 0) > 0) continue; const k = SKILL[id], p = k.p; if (f.ki < Math.round(k.cost)) continue; let w = 0;
    if (k.type === 'support') { const low = Math.min(...g.fighters.filter(o => o.team === f.team && able(o) && f.distP(o.pos.x, o.pos.z) < 18).map(o => o.hp / o.maxHp)); if (p.heal) w = Math.min(hp, p.party ? low : 1) < 0.62 ? 3 : 0; else if (p.hpcost) w = hp > 0.7 && D < 9 ? 0.7 : 0; else if (p.shield) w = D < 10 && f.shield <= 0 ? 0.9 : 0; else w = f.buffs.some(q => q.id === id) ? 0 : 0.7; }
    else if (k.b === 'counter') w = t.act && D < 4 ? 1.3 : 0;
    else { const [a, c] = (SPAN[k.b] ?? (() => [0, 8]))(k); if (D < a || D > c) continue; w = 1 + (k.p.all ?? k.m) * 0.12 + (open && k.m > 1.8 ? 0.8 : 0) + (!set.shot && D > 3.5 && ['dash', 'leap', 'blink'].includes(k.b) ? 0.9 : 0) + (D > 5 && k.type === 'ranged' ? 0.4 : 0); }
    w *= rand(0.45, 1); if (w > bw) { bw = w; b = k; }
  } return b;
}

/** One moment in the life of a hero nobody is holding. */
export function rivalThink(g: Game, f: Fighter, dt: number) {
  const K = f.kit!, s = K.s, W = g.arena, A = f.ai, B = BRAINS[A.brain ?? 1]; A.now = (A.now ?? 0) + dt; f.strafe = 0; f.back = false; K.comboT -= dt; if (K.comboT <= 0 && !f.busy) K.combo = 0;
  if (!f.alive || f.downT > 0) { f.speed = 0; f.blocking = false; return; } if (W.still) { f.speed = 0; f.blocking = false; if (!able(f.target)) f.target = choose(g, f); if (f.target && !f.busy) f.face(f.target.pos.x, f.target.pos.z, damp(8, dt)); return; }
  A.pick = (A.pick ?? 0) - dt; if (A.pick <= 0 || !able(f.target)) { A.pick = rand(0.7, 1.3); f.target = choose(g, f); } read(g, f, B, dt); const t = f.target, set = COMBO[f.rig.wt] ?? COMBO.none, far = !!set.shot, D = t ? f.dist(t) : 99, R = W.room(f);
  // What was decided a moment ago
  if (A.dAt && A.now >= A.dAt) { A.dAt = 0; if (f.ground && free(f, 'dodge') && spend(f, COST.dodge)) { f.blocking = false; evade(g, f, A.from); A.left = 0; A.cd = Math.min(A.cd ?? 0, 0.3); } }
  if (A.tAt && A.now >= A.tAt) { A.tAt = 0; f.tapW = 1; f.tapT = 0; f.tapGood = false; if (f.act?.tag === 'light' && f.act.t > f.act.w + 0.04) g.deed(f, { k: 'stop' }); }
  const guard = A.now >= (A.gAt ?? 0) && A.now < (A.gTo ?? 0) && !f.busy && f.ground && f.stam > 0 && !f.stunned; if (guard && !f.blocking) { f.blocking = true; f.blockT = 0; } else if (!guard) f.blocking = false;
  // Somebody on our side is on the floor
  const help = W.needs(f); if (help && !f.busy && !f.stunned && !f.blocking) { const d = f.distP(help.pos.x, help.pos.z); if (d < 1.9) { stride(g, f, dt, 0, false); g.deed(f, { k: 'lift', t: help }); return; } const w = way(g, f, help.pos); move(g, f, dt, w.x, w.z, 1, d > 5, 0.1); f.face(w.x, w.z, damp(B.turn, dt)); return; }
  if (!t) { stride(g, f, dt, 0, false); const L = W.leader(f), G = L?.pos ?? W.raid?.goal(), d = G ? f.distP(G.x, G.z) : 0; if (G && d > (L ? 5 : 1.5)) { const w = way(g, f, G); move(g, f, dt, w.x, w.z, 1, d > (L ? 9 : 14) && f.stam > 30, 0.1); f.face(w.x, w.z, damp(6, dt)); } return; }
  const see = !g.dungeon || g.dungeon.clear(f.pos.x, f.pos.z, t.pos.x, t.pos.z), c = t.act, open = t.stunned || !!(c && (c.tag === 'lift' || c.clip === 'drink' || (c.t > c.w + 0.05 && c.dur - c.t > 0.16 && c.tag !== 'dodge'))), hp = f.hp / f.maxHp; A.cd = (A.cd ?? rand(0.4, 1.2)) - dt; A.art = (A.art ?? rand(0.8, 2)) - dt; A.wall = t.blocking ? (A.wall ?? 0) + dt : Math.max(0, (A.wall ?? 0) - dt * 2);
  if (open && D < 5 && !A.saw) { A.saw = true; if (Math.random() < B.read) A.cd = Math.min(A.cd, 0.05); } else if (!open) A.saw = false; const reach = set.l[K.combo % set.l.length].r, near = far ? D < 17 : D < reach + 0.35;
  if (!f.blocking && see && !A.dAt) {
    if (f.act?.tag === 'light') { if (A.left > 0 && free(f, 'light')) { if (near || D < reach + 1.1) { A.left--; strike(g, f, t, A.left === 0 && f.stam > 46 && Math.random() < 0.25); } else A.left = 0; } }
    else if (!f.busy && !f.stunned) {
      if (K.surgeG >= 100 && !K.surging && s.flags.mantle && (D < 9 || hp < 0.4)) { g.deed(f, { k: 'surge' }); return; }
      if (hp < 0.36 && (s.items.draught ?? 0) > 0 && (D > 5.5 || t.stunned || t.busy && D > 3.5) && (A.sip ?? 0) < A.now) { A.sip = A.now + 6; s.items.draught--; g.deed(f, { k: 'drink', id: 'draught' }); return; }
      if (f.ki < 14 && (s.items.kidraught ?? 0) > 0 && D > 7 && (A.sip ?? 0) < A.now) { A.sip = A.now + 6; s.items.kidraught--; g.deed(f, { k: 'drink', id: 'kidraught' }); return; }
      if (A.art <= 0 && f.ground) { const k = art(g, f, t, D, open); if (k) { A.art = rand(...B.art); A.cd = Math.max(A.cd, 0.15); f.ki -= Math.round(k.cost); f.cds[k.id] = rest(f, k.id); f.face(t.pos.x, t.pos.z); g.deed(f, { k: 'skill', id: k.id, r: s.skills[k.id] ?? 1, y: f.yaw, t: k.type === 'support' ? null : t }); return; } A.art = 0.25; }
      const rush = !far && f.stam > 34 && D < 4.4 && Math.hypot(f.vel.x, f.vel.z) > 7.6; if (A.cd <= 0 && (near || rush) && f.stam > 12) { const heavy = f.stam > 44 && !rush && Math.random() < (A.wall > 0.35 ? 0.6 : open ? 0.35 : 0.14); if (strike(g, f, t, heavy)) { A.left = heavy ? 0 : Math.min(B.chain, set.l.length) - 1 - Math.floor(Math.random() * 2); A.cd = rand(...B.rest) + (far ? 0.1 : 0); } }
    }
  }
  // Where to stand
  if (!f.busy && !f.stunned) f.face(t.pos.x, t.pos.z, damp(B.turn, dt)); A.orb = (A.orb ?? 0) - dt; if (A.orb <= 0) { A.orb = rand(0.9, 2.6); A.side = Math.random() < 0.5 ? -1 : 1; } if (R && R.edge < 2.5) A.orb = Math.max(A.orb, 0.4);
  let x = t.pos.x, z = t.pos.z, m = 1, run = false; const a = Math.atan2(f.pos.x - x, f.pos.z - z), tired = f.stam < 22, want = far ? 9.5 : A.cd > 0.4 || tired ? 4.2 : 0; A.fleeT = (A.fleeT ?? 0) - dt; A.away = (A.away ?? 0) - dt;
  if (!see && g.dungeon) { const w = g.wayTo(f, t); x = w.x; z = w.z; run = D > 9; }
  else if (A.fleeT > 0 && A.flee) { x = f.pos.x * 2 - A.flee.x; z = f.pos.z * 2 - A.flee.z; }
  else if (far) {
    // Somebody with a bow or a staff keeps the distance they are good at: away from whoever comes close, around the edge rather than into it, and at a run while there is breath for it.
    const lost = D < 5.5 && !t.stunned; if (lost || (A.away > 0 && D < 8)) { if (lost && !(A.away > 0)) { A.away = 1.4; if (R) A.side = angDiff(a, Math.atan2(R.x - f.pos.x, R.z - f.pos.z)) > 0 ? 1 : -1; } const b = a + A.side * (R && R.edge < 5 ? 1.25 : 0.55); x = f.pos.x + Math.sin(b) * 4; z = f.pos.z + Math.cos(b) * 4; run = f.stam > 26; if (D < 3.4 && f.stam > 44 && Math.random() < dt * 3 * B.read) { A.dAt = A.now; A.from = t; } } else if (D > 13.5) run = D > 17; else { x += Math.sin(a + A.side * 0.45) * D; z += Math.cos(a + A.side * 0.45) * D; m = 0.6; } }
  else if (want) { if (D > want + 2.5) run = D > 9; else { const r = D < want - 1 ? want + 1 : Math.max(want, D); x += Math.sin(a + A.side * 0.5) * r; z += Math.cos(a + A.side * 0.5) * r; m = D < want - 1 ? 0.9 : 0.5; } }
  else if (D < reach * 0.55) m = 0; else run = D > 6 && f.stam > 48;
  if (f.blocking) m *= 0.7; move(g, f, dt, x, z, m, run, B.turn);
}
/** Straight there, or around whatever is in between. */
const way = (g: Game, f: Fighter, p: { x: number; z: number }) => (!g.dungeon || g.dungeon.clear(f.pos.x, f.pos.z, p.x, p.z) ? p : g.wayTo(f, { pos: p } as Fighter));
/** Walks a hero toward a point, away from the wall if they have been pushed against it, at the pace their stamina allows. */
function move(g: Game, f: Fighter, dt: number, x: number, z: number, m: number, run: boolean, _k: number) {
  const R = g.arena.room(f); if (R && R.edge < 2.6 && Math.hypot(x - R.x, z - R.z) > Math.hypot(f.pos.x - R.x, f.pos.z - R.z) - 1) { const k = clamp((2.6 - R.edge) / 2.6) * 2.2, dx = R.x - f.pos.x, dz = R.z - f.pos.z, L = Math.hypot(dx, dz) || 1; x += (dx / L) * k * 2; z += (dz / L) * k * 2; }
  go(f, x, z, 1); const want = run && !f.blocking; stride(g, f, dt, m, want); if (m > 0.1 && !f.busy) { const r = angDiff(f.yaw, Math.atan2(f.moveDir.x, f.moveDir.z)); f.strafe = Math.sin(r); f.back = Math.cos(r) < -0.4; }
}
