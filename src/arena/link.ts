import type { Fighter, Status } from '../game/fighter';
import type { Game } from '../game/game';
import type { Shot } from '../game/combat';
import type { Room, Why } from './room';
import { perform, type Deed } from '../game/deeds';
import { EL, type Element } from '../engine/vfx';
import { REACT } from '../engine/react';
import { ITEM } from '../data/items';
import { MAX_RANK, SKILL } from '../data/skills';
import { angDiff, clamp, damp, fmt, has } from '../engine/util';

/** Where somebody was at one moment, on the machine they belong to. */
interface Frame { t: number; x: number; y: number; z: number; yaw: number; ground: boolean }
/** How far another machine's clock is from ours, how unevenly its news arrives, and how far behind the news we stay so that there is always a next step to walk towards. */
interface Clock { off: number; jit: number; gap: number; last: number; lag: number }
const HEAD = 8, SIZE = 14, BAD: Status[] = ['freeze', 'stun', 'burn', 'chill', 'poison', 'shock', 'weak', 'slow'];
const num = (v: unknown, a: number, b: number, d = 0) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d), int = (v: unknown, a: number, b: number, d = a) => Math.round(num(v, a, b, d));

/**
 * What the machines in a shared fight tell each other. Every machine shows everything, and each speaks for its own fighters: it says what they do, where they are, and what became of a blow aimed at them.
 * Whoever is being hit decides whether they were, because they are the one who had to see it coming. That way a parry made in time is always a parry.
 */
export class Link {
  private due = 0; private tracks = new Map<Fighter, Frame[]>(); private clocks = new Map<number, Clock>();
  constructor(private g: Game, readonly room: Room) {}
  /** Milliseconds on this machine. */ now = () => performance.now();
  /** Tells news of this round from news that was still on its way when the last one ended. */
  private get epoch() { return (this.room.games * 16 + this.g.arena.round) & 255; }
  who(i: unknown) { return typeof i === 'number' && i >= 0 ? this.g.fighters.find(f => f.id === i) ?? null : null; }
  /** Whose fighter this is. Everything that is not a hero or a companion belongs to the host. */
  owner(f: Fighter) { return f.id >= 64 ? 0 : this.g.arena.seats[f.id >> 3]?.peer ?? 0; }
  lost(n: number, why: Why) { this.g.arena.lost(n, why); }
  /** Forgets where everybody was: a new round is about to begin. */
  clear() { this.tracks.clear(); }
  forget(f: Fighter) { this.tracks.delete(f); }
  /** Somebody else's floor is ready. */
  set(n: number) { this.g.arena.raid?.greet(n); }

  /* ---------- Saying ---------- */
  send(o: unknown) { this.room.send(o); }
  did(f: Fighter, q: Deed) { if (f.far || f.id < 0) return; this.send({ k: 'd', i: f.id, q: 't' in q ? { ...q, t: q.t?.id ?? -1 } : q }); }
  told(a: Fighter | null, t: Fighter, e: string, v: (number | string)[]) { if (!t.far && t.id >= 0) this.send({ k: 't', a: a?.id ?? -1, b: t.id, e, v }); }
  turned(t: Fighter, s: Shot, first: boolean, yaw: number, pitch: number) { if (!t.far) this.send({ k: 'r', i: t.id, o: s.o.id, e: s.el, s: s.shape, m: s.h.m, f: first, z: s.size, y: yaw, h: pitch /* `p` is who it comes from. */ }); }
  /** Where our own fighters are and how they are doing, many times a second. */
  tick(dt: number) {
    const g = this.g; if ((this.due -= dt) > 0) return; const L = g.fighters.filter(f => f.id >= 0 && !f.far && f.alive); this.due = Math.max(0, this.due + (L.length > 2 ? 1 / 30 : 1 / 60)); if (!L.length) return; const b = new ArrayBuffer(HEAD + L.length * SIZE), d = new DataView(b); d.setUint8(0, this.room.me); d.setUint8(1, this.epoch); d.setUint32(2, this.now()); d.setUint8(6, L.length);
    L.forEach((f, i) => {
      const o = HEAD + i * SIZE, p = f.pos; let bad = 0; BAD.forEach((s, k) => { if (f.st[s]) bad |= 1 << k; }); d.setUint8(o, f.id); d.setUint8(o + 1, bad); d.setUint8(o + 2, (f.ground ? 1 : 0) | (f.blocking ? 2 : 0) | (f.shield > 0 ? 4 : 0) | (f.kit && f.kit.surgeG >= 100 ? 8 : 0)); d.setUint8(o + 3, (f.phase & 15) | (Math.round(clamp(f.poise / f.poiseMax) * 15) << 4));
      d.setInt16(o + 4, clamp(p.x * 100, -32000, 32000)); d.setInt16(o + 6, clamp(p.y * 100, -32000, 32000)); d.setInt16(o + 8, clamp(p.z * 100, -32000, 32000)); d.setInt16(o + 10, angDiff(0, f.yaw) * 10000); d.setUint16(o + 12, f.hp > 0 ? Math.max(1, Math.round(clamp(f.hp / f.maxHp) * 65535)) : 0);
    }); this.room.cast(b);
  }

  /* ---------- Hearing ---------- */
  private clock(n: number, t: number) {
    const now = this.now(), d = now - t; let C = this.clocks.get(n); if (!C) this.clocks.set(n, (C = { off: d, jit: 6, gap: 25, last: now, lag: 60 })); const gap = now - C.last; C.last = now; if (gap < 300) C.gap += (gap - C.gap) * 0.05; if (d < C.off) C.off = d; else C.off += (d - C.off) * 0.012; C.jit += (d - C.off - C.jit) * 0.06; const want = clamp(C.gap * 1.35 + C.jit * 2.2, 30, 190); C.lag += (want - C.lag) * 0.04;
  }
  hear(n: number, b: ArrayBuffer) {
    if (b.byteLength < HEAD) return; const d = new DataView(b), m = d.getUint8(6); if (d.getUint8(1) !== this.epoch || b.byteLength < HEAD + m * SIZE) return; const t = d.getUint32(2); this.clock(n, t);
    for (let i = 0; i < m; i++) {
      const o = HEAD + i * SIZE, f = this.who(d.getUint8(o)); if (!f?.far || this.owner(f) !== n) continue; let q = this.tracks.get(f); if (!q) this.tracks.set(f, (q = [])); if (q.length && q[q.length - 1].t >= t) continue; const s = d.getUint8(o + 2); q.push({ t, x: d.getInt16(o + 4) / 100, y: d.getInt16(o + 6) / 100, z: d.getInt16(o + 8) / 100, yaw: d.getInt16(o + 10) / 10000, ground: !!(s & 1) }); if (q.length > 20) q.shift();
      const bad = d.getUint8(o + 1); BAD.forEach((k, j) => { if (bad & (1 << j)) f.st[k] = { t: 0.5, d: 0 }; else delete f.st[k]; }); if (s & 2 && !f.blocking) f.blockT = 0; f.blocking = !!(s & 2); f.shield = s & 4 ? Math.max(1, f.shield) : 0; if (f.kit && !f.kit.surging) f.kit.surgeG = s & 8 ? 100 : 0; { const p = d.getUint8(o + 3); f.phase = p & 15; if (f.def) f.poise = ((p >> 4) / 15) * f.poiseMax; } if (!(f.downT > 0) && f.alive) f.hp = (d.getUint16(o + 12) / 65535) * f.maxHp;
    }
  }
  /** Moves somebody else's fighter along the way they went on their own machine, a few hundredths of a second later. */
  pull(f: Fighter, dt: number) {
    const q = this.tracks.get(f), C = this.clocks.get(this.owner(f)); let vx = 0, vy = 0, vz = 0;
    if (q?.length && C) {
      const T = this.now() - C.off - C.lag; while (q.length > 2 && q[1].t <= T) q.shift(); const a = q[0], b = q[1] ?? a, span = b.t - a.t, way = Math.hypot(b.x - a.x, b.z - a.z); let k = span > 0 ? (T - a.t) / span : 1;
      // Faster than anybody runs: they were in one place and then in another.
      if (way > 1.6 && way / span > 0.055) k = k < 0.5 ? 0 : 1; else if (span > 0) { k = clamp(k, 0, 1 + 70 / span); if (T - b.t < 90) { vx = ((b.x - a.x) / span) * 1000; vy = ((b.y - a.y) / span) * 1000; vz = ((b.z - a.z) / span) * 1000; } }
      f.pos.set(a.x + (b.x - a.x) * k, a.y + (b.y - a.y) * k, a.z + (b.z - a.z) * k); f.yaw = a.yaw + angDiff(a.yaw, b.yaw) * Math.min(1, k); f.ground = (k < 1 ? a : b).ground;
    } else f.pos.y = this.g.groundAt(f.pos.x, f.pos.z);
    const e = damp(22, dt); f.vel.x += (vx - f.vel.x) * e; f.vel.y = f.ground ? 0 : vy; f.vel.z += (vz - f.vel.z) * e; f.kb.set(0, 0, 0);
  }

  /** What another machine says one of its fighters is doing, as far as it makes sense. */
  private read(f: Fighter, q: any): Deed | null {
    if (!q || typeof q !== 'object') return null; const y = num(q.y, -7, 7), t = this.who(q.t), K = f.kit;
    switch (q.k) {
      case 'stop': case 'jump': return { k: q.k }; case 'surge': return K && !K.surging ? { k: 'surge' } : null; case 'rage': return f.def ? { k: 'rage' } : null; case 'dodge': return { k: 'dodge', y, b: !!q.b }; case 'plunge': case 'roll': return { k: q.k, y }; case 'reel': case 'flinch': return { k: q.k, s: num(q.s, 0.1, 6, 0.4), v: has(REACT, q.v) ? q.v : undefined };
      case 'swing': return { k: 'swing', h: !!q.h, c: int(q.c, 0, 9999), d: !!q.d, y, l: num(q.l, 0, 20), p: num(q.p, -1.6, 1.6), t };
      case 'skill': { if (!has(SKILL, q.id) || (K && !K.s.load.includes(q.id))) return null; return { k: 'skill', id: q.id, r: K ? K.s.skills[q.id] ?? 1 : int(q.r, 1, MAX_RANK), y, t }; }
      case 'drink': case 'throw': return has(ITEM, q.id) && ITEM[q.id].use && (q.k === 'drink' || ITEM[q.id].use!.bomb) ? (q.k === 'drink' ? { k: 'drink', id: q.id } : { k: 'throw', id: q.id, y, t }) : null;
      case 'lift': return t ? { k: 'lift', t } : null; case 'shoot': return t && has(EL, q.el) ? { k: 'shoot', el: q.el, y, t } : null; case 'cut': return { k: 'cut', n: int(q.n, 0, 99), y }; case 'foe': return t && f.def?.atk[q.i] ? { k: 'foe', i: q.i, y, t } : null;
    } return null;
  }
  /** Everything that has to arrive. `n` is the machine it comes from, and it can only speak for its own. */
  on(n: number, o: any) {
    const g = this.g, W = g.arena, mine = (f: Fighter | null): f is Fighter => !!f && f.far && this.owner(f) === n;
    switch (o.k) {
      case 'd': { const f = this.who(o.i); if (!mine(f)) return; const q = this.read(f, o.q); if (q) perform(g, f, q); return; }
      case 't': { const t = this.who(o.b); if (mine(t) && typeof o.e === 'string' && Array.isArray(o.v)) this.outcome(this.who(o.a), t, o.e, o.v); return; }
      case 'r': { const t = this.who(o.i), a = this.who(o.o); if (mine(t) && a && has(EL, o.e)) { W.turned(t, null, !!o.f); g.combat.turn(t, a, o.e, typeof o.s === 'string' ? o.s.slice(0, 12) : 'orb', num(o.m, 0, 40, 1), !!o.f, num(o.z, 0.2, 4, 1), num(o.y, -9, 9, t.yaw), num(o.h, -1.5, 1.5, 0)); } return; }
      case 'f': { const t = this.who(o.i); if (mine(t) && !(t.downT > 0) && t.alive) (t.def ? W.drop : W.fell).call(W, t, this.who(o.b) ?? undefined); return; }
      case 'u': { const t = this.who(o.i), by = this.who(o.b); if (mine(t) && t.downT > 0) W.up(t, by); return; }
    } W.hear(n, o);
  }
  /** What came of a blow, told by the machine of whoever it was aimed at. Contact made by our own fighters has been felt here already; only what it was worth is new. */
  private outcome(a: Fighter | null, t: Fighter, e: string, v: any[]) {
    const g = this.g, n = Math.round(num(v[0], 0, 1e9)), el: Element = has(EL, v[1]) ? v[1] : 'physical', own = !!a && !a.far; g.arena.told(a, t, e, ...(e === 'hit' ? [n, el] : [n]));
    switch (e) {
      case 'hit': {
        const s = int(v[2], 0, 31), m = num(v[3], 0, 60, 1), quiet = !!(s & 2); t.combatT = 6; if (!a) { g.combat.struck(t, t, el, m, n, !!(s & 1), '', quiet, !!(s & 4), !!(s & 8), t.pos); return; } a.combatT = 6; const felt = own && g.time - (t.ai.felt ?? -9) < 0.8;
        g.combat.struck(a, t, el, m, n, !!(s & 1), '', quiet, !!(s & 4), !!(s & 8), a.pos, felt); if (felt) { t.flashC.set(0xffffff); t.flash = 0.7; } if (own && a.kit) { a.kit.riposte = 0; g.onDeal(a, { m, el, type: 'melee', quiet }); g.combat.drain(a, n, el, !!(s & 16)); } return;
      }
      case 'dot': g.hud.num(t, fmt(n), 'dot', EL[el].c); return;
      case 'evade': if (t.kit) g.perfectDodge(a ?? t, t); return;
      case 'answer': g.combat.answer(t, num(v[0], 0, 40, 1)); return;
      case 'parry': if (t.kit) g.parry(t, a ?? t, { m: 1, el: 'physical', type: v[0] && a ? 'melee' : 'ranged' }); return;
      case 'guard': g.combat.guarded(a ?? t, t); return;
      case 'broken': g.hud.num(t, 'Guard broken', 'word', 0xff6a4a); g.sfx('crit', t.pos); return;
      case 'stagger': g.hud.num(t, 'Staggered', 'word', 0xffd070); g.sfx('parry', t.pos, 0.5); return;
    }
  }
}
