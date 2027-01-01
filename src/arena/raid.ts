import * as THREE from 'three';
import type { Fighter } from '../game/fighter';
import type { Game } from '../game/game';
import type { Arena } from './arena';
import { ENEMY } from '../data/enemies';
import { LADDER, RANK, SIZE, type RaidDef, type Rung } from '../data/raids';
import { grit } from './rules';
import { stranger } from '../engine/figure';
import { go, halt } from '../game/ai';
import { TAU, clamp, dist2, has, pick, rand } from '../engine/util';

/** The line under the clock. Machines tell each other only which line it is and the numbers in it, never the words. */
const LINES: Record<string, (n: number, s: number) => string> = {
  rooms: n => (n === 1 ? 'One room left' : `${n} rooms left`), last: () => 'The way to the end is open', high: (_, s) => `The High Bell rings again in ${s}`, low: (_, s) => `The Low Bell rings again in ${s}`, other: n => `The other one: ${n}%`,
  feeding: () => 'It is feeding. Get them up!', fed: n => `It has fed ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}`, vents: (n, s) => `${n === 1 ? 'One vent' : `${n} vents`} open. The floor goes up in ${s}`, anchors: n => `${n === 1 ? 'One anchor holds' : `${n} anchors hold`}. Nothing else can hurt it`,
  calls: n => `It hides behind its help: ${n} left`, coal: n => `${n === 1 ? 'One carrier' : `${n} carriers`} on the way to the fire`
};
/** One enemy, as the machines tell each other about it. `f` is how much of its health it starts with. */
interface Put { i: number; d: string; x: number; z: number; lv: number; h: number; f: number; r: number; a: number }
const v1 = new THREE.Vector3(), num = (v: unknown, a: number, b: number, d = a) => (typeof v === 'number' && Number.isFinite(v) ? clamp(v, a, b) : d);

/**
 * A clan against something large. The host's machine moves everything that is not a hero and decides what happens to it; the others are told, and show the same.
 * What happens to a hero is still decided by the machine that hero belongs to.
 */
export class Raid {
  readonly def: RaidDef; readonly rung: Rung; private lv: number; private rank: number; won = false; say = { w: '', n: 0, s: 0 };
  private next = 64; private due: Put[] = []; private dueT = 0; private rooms: { seen: boolean; done: boolean }[] = []; private step = 0; private S = 0; private beat = 0; private parts = new Set<number>(); private fed = 0; private lost = ''; private eat = 0; private thread = 0; private hush = 0; private ready = false;
  constructor(private W: Arena, private g: Game, n: number) { const R = (this.rung = LADDER[clamp(n, 1, LADDER.length) - 1]); this.def = R.def; this.lv = R.lv; this.rank = R.rank; }
  get foes() { return this.g.fighters.filter(f => f.team === 1 && f.alive); }
  private get bosses() { return this.g.fighters.filter(f => f.def && f.alive && this.def.boss.includes(f.def.id)); }
  private get heroes() { return this.W.seats.filter(q => q.team === 0 && !q.gone).map(q => q.f); }
  private get floor() { return this.def.rooms ? this.g.dungeon : null; }
  /** What is said under the clock. */
  get line() { const { w, n, s } = this.say; return w ? LINES[w](n, Math.max(0, Math.ceil(s))) : ''; }

  /* ---------- Putting things on the floor ---------- */
  /** The host sets the table. */
  lay() {
    if (this.ready) return; this.ready = true; const D = this.g.dungeon!; if (this.floor) { this.map(); this.tell('rooms', this.left); return; }
    const b = D.boss; if (this.def.trick === 'twins') { this.put('raid_high', b.x - 6, b.z - 6); this.put('raid_low', b.x + 6, b.z - 6); } else this.put(this.def.boss[0], b.x, b.z - (this.def.trick === 'anchors' ? 0 : 6)); if (this.def.trick === 'anchors') this.open();
  }
  /** Every machine keeps a list of the rooms, so that each of them knows where to go next. */
  private map() { if (!this.rooms.length && this.floor) this.rooms = this.floor.rooms.map((_, i) => ({ seen: i === 0, done: i === 0 })); return this.rooms; }
  private get left() { return this.rooms.filter((r, i) => !r.done && i < this.rooms.length - 1).length; }
  private put(d: string, x: number, z: number, o: { f?: number; r?: number; a?: boolean } = {}) {
    let i = this.next; while (this.g.fighters.some(f => f.id === i)) i = i >= 250 ? 64 : i + 1; this.next = i >= 250 ? 64 : i + 1; const h = this.scaleOf(d), q: Put = { i, d, x, z, lv: this.lv, h, f: o.f ?? 1, r: o.r ?? 0, a: o.a ? 1 : 0 }; this.send({ e: 'in', ...q }); return this.make(q);
  }
  private make(q: Put) {
    const g = this.g, D = ENEMY[q.d], f = g.spawn(q.d, q.x, q.z, q.lv, { hp: q.h, aggro: !!q.a, look: D.boss || D.look.kind === 'wisp' ? D.look : stranger(D.look, q.i) }); f.id = q.i; f.far = !this.W.keeps; f.atk *= RANK[this.rank].dmg * this.rung.ease * (D.boss ? SIZE.hit : SIZE.slap) * this.def.hit; f.ai.keen = D.boss ? 0.6 : 1; f.hp = f.maxHp * q.f; f.ai.room = q.r; f.home.set(q.x, 0, q.z); f.yaw = 0; if (D.boss && !this.floor) this.meet(f); if (!D.boss) g.vfx.el(D.el ?? 'shadow', q.x, 0.8, q.z, 14, { r: 0.8, sp: 1.6, up: 1.5 }); return f;
  }
  private meet(f: Fighter) { const g = this.g; if (!g.hud.bossF?.alive) g.hud.boss(f, f.def!.title ?? ''); if (this.floor) { g.arenaLock = true; g.sfx2('bell'); } }
  /** Whoever waited at the end has noticed somebody. */
  met(f: Fighter) { if (!this.W.keeps) return; this.send({ e: 'met', i: f.id }); this.meet(f); }

  /* ---------- What the others are told ---------- */
  private send(o: any) { this.W.link?.send({ k: 'x', ...o }); }
  /** Somebody's floor is ready later than ours: everything that already stands on it. */
  greet(n: number) { const R = this.W.link?.room; if (!R || !this.W.keeps) return; for (const f of this.g.fighters) if (f.def && f.alive && f.id >= 64) R.to(n, { k: 'x', e: 'in', i: f.id, d: f.def.id, x: f.pos.x, z: f.pos.z, lv: this.lv, h: this.scaleOf(f.def.id), f: f.hp / f.maxHp, r: f.ai.room ?? 0, a: 0 }); this.rooms.forEach((r, i) => { if (r.done) R.to(n, { k: 'x', e: 'calm', r: i }); }); R.to(n, { k: 'x', e: 'say', ...this.say }); if (this.g.arenaLock) for (const b of this.bosses) R.to(n, { k: 'x', e: 'met', i: b.id }); }
  /** How much health something has, compared with what it would have in the story. It is made for four, and does not care how many have come. */
  private scaleOf(d: string) { const E = ENEMY[d]; return this.def.hp * this.rung.ease * RANK[this.rank].hp * grit(this.lv) * (E.boss ? SIZE.boss * (this.def.rooms ? 0.7 : 1) : !E.spd ? SIZE.part : SIZE.mob); }
  private tell(w: string, n = 0, s = 0) { const q = this.say; if (q.w === w && q.n === n && Math.abs(q.s - s) < 1.2) return; this.say = { w, n, s }; this.send({ e: 'say', w, n, s }); }
  /** News from the host. Whatever makes no sense is left out. */
  hear(o: any) {
    const g = this.g, f = this.W.link?.who(o.i) ?? null, foe = f?.def ? f : null;
    switch (o.e) {
      case 'in': { const i = Math.round(num(o.i, 0, 255)); if (i < 64 || foe || !has(ENEMY, o.d) || g.fighters.length > 90) return; this.make({ i, d: o.d, x: num(o.x, 0, 256), z: num(o.z, 0, 256), lv: num(o.lv, 1, 999), h: num(o.h, 0.01, 400, 1), f: num(o.f, 0.01, 1, 1), r: Math.round(num(o.r, 0, 60)), a: o.a ? 1 : 0 }); return; }
      case 'say': this.say = { w: has(LINES, o.w) ? o.w : '', n: Math.round(num(o.n, 0, 999)), s: num(o.s, 0, 99) }; return;
      case 'calm': { const r = this.map()[Math.round(num(o.r, 0, 60))]; if (r) r.seen = r.done = true; return; }
      case 'met': if (foe) this.meet(foe); return; case 'rest': this.rest(num(o.h, 0, 1), !!o.g); return; case 'burst': this.burst(num(o.h, 0, 1)); return; case 'feed': if (foe) this.feast(foe, Math.round(num(o.n, 0, 20))); return; case 'gone': if (foe) { g.vfx.el('fire', foe.pos.x, 1, foe.pos.z, 20, { sp: 4 }); g.remove(foe); } return;
    }
  }

  /* ---------- Things that happen to everybody at once, on every machine for its own ---------- */
  /** A moment to breathe: health for whoever stands, and another chance for whoever does not. */
  private rest(h: number, gift = false) {
    const g = this.g, W = this.W; for (const q of W.seats) { const f = q.f; if (q.gone || q.team) continue; f.ai.mercy = Math.max(2, f.ai.mercy ?? 0); if (f.downT > 0) { if (!f.far) { g.raise(f); W.rose(f, f); } } else g.heal(f, h); if (gift && !f.far) q.s.items.draught = Math.min(5, (q.s.items.draught ?? 0) + 1); } if (gift) { g.hud.loot('A healing draught for everybody', '#ffd9b0'); g.hud.slots(); } g.sfx2('heal');
  }
  private burst(h: number) { const g = this.g, b = g.dungeon!.boss; g.sfx2('boom'); g.vfx.quake(0.9, g.player.pos.x, g.player.pos.z); g.vfx.boom('fire', b.x, 0, b.z, 13); for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU, r = i % 2 ? 9 : 17; g.vfx.pillar('fire', b.x + Math.sin(a) * r, 0, b.z + Math.cos(a) * r, 1.5, 8, 0.9); } for (const f of this.heroes) if (!f.far && !(f.downT > 0)) { g.combat.raw(f, f.maxHp * h, 'fire'); f.addStatus('burn', 3, f.maxHp * 0.01); f.kb.set(f.pos.x - b.x, 0, f.pos.z - b.z).setLength(9); } }
  private feast(f: Fighter, n: number) { this.g.vfx.el(f.def!.el ?? 'shadow', f.pos.x, f.pos.y + 1.4, f.pos.z, 24, { inward: true, r: 3, life: 0.5, size: 0.4 }); this.g.sfx('roar', f.pos, 0.6); f.addBuff({ id: 'fed', t: 9999, mods: { dmg: 0.04 * Math.min(n, 8) }, el: f.def!.el }); }
  private feed(f: Fighter, k: number) { this.fed++; f.hp = Math.min(f.maxHp, f.hp + f.maxHp * k); this.send({ e: 'feed', i: f.id, n: this.fed }); this.feast(f, this.fed); }

  /* ---------- What the fight asks ---------- */
  /** How much of a blow counts. */
  take(t: Fighter) { if (!t.boss) return 1; const w = this.say.w; return w === 'anchors' ? 0 : w === 'calls' ? 0.12 : w === 'vents' ? 0.35 : 1; }
  /** What the computer's heroes ought to look after first. */
  want(e: Fighter) {
    const id = e.def?.id; if (id === 'raid_vent' || id === 'raid_anchor') return 16; if (id === 'raid_carrier') return 13; if (this.def.trick === 'twins') { const o = this.bosses.find(b => b !== e); return o ? clamp((e.hp / e.maxHp - o.hp / o.maxHp) * 40, -14, 14) : 0; }
    return e.boss && this.take(e) < 0.3 ? -30 : 0;
  }
  /** Down here people see only what is around them. */
  near(f: Fighter, e: Fighter) { const D = this.floor; if (!D) return true; const d = f.dist(e); return d < 34 && (!!e.target || (d < (this.W.leader(f) ? 11 : 24) && D.clear(f.pos.x, f.pos.z, e.pos.x, e.pos.z))); }
  /** Where to go when nobody is leading: the next room that is not quiet yet. */
  goal() { const D = this.floor; if (!D) return null; const i = this.map().findIndex((r, k) => !r.done && k < this.rooms.length - 1), R = D.rooms[i < 0 ? D.rooms.length - 1 : i]; return { x: R.x, z: R.z }; }

  /* ---------- Time ---------- */
  tick(dt: number) {
    const g = this.g, q = this.say; q.s = Math.max(0, q.s - dt); this.show(dt); if (!this.W.keeps || this.won) return;
    if (this.due.length && (this.dueT -= dt) <= 0) { this.dueT = 0.1; const p = this.due.shift()!; this.put(p.d, p.x, p.z, { r: p.r, a: !!p.a }); }
    if (this.floor) this.explore(); const B = this.bosses, b = B[0]; if (!b) { if (this.def.trick === 'twins') this.twins(dt); return; } if (this.floor && !g.arenaLock) return; const k = b.hp / b.maxHp;
    switch (this.def.trick) {
      case 'twins': this.twins(dt); return; case 'feed': this.hunger(b, dt); if (k < [0.66, 0.33, -1][this.step]) { this.step++; this.pause(0.2); } return;
      case 'vents': case 'anchors': case 'calls': if (!this.parts.size && !this.due.length && k <= ({ vents: [0.75, 0.5, 0.25], anchors: [1, 0.66, 0.33], calls: [0.7, 0.35] } as Record<string, number[]>)[this.def.trick][this.step]) this.open(); if (this.def.trick === 'vents' && this.parts.size && (this.S -= dt) <= 0) { for (const i of this.parts) this.clear(i); this.parts.clear(); this.tell(''); this.send({ e: 'burst', h: 0.55 }); this.burst(0.55); } return;
      case 'fuel': this.coal(b, dt); if (k < [0.6, 0.3, -1][this.step]) { this.step++; this.pause(0.2); } return;
    }
  }
  private pause(h: number, gift = false) { this.send({ e: 'rest', h, g: gift ? 1 : 0 }); this.rest(h, gift); }
  private clear(i: number) { const f = this.g.fighters.find(o => o.id === i); if (!f) return; this.send({ e: 'gone', i }); this.g.vfx.el('fire', f.pos.x, 1, f.pos.z, 20, { sp: 4 }); this.g.remove(f); }
  /** The boss does the thing it is known for. */
  private open() {
    const D = this.g.dungeon!, b = D.boss, t = this.def.trick, K = this.rank, n = t === 'anchors' ? 3 + this.step + (K > 1 ? 1 : 0) : t === 'vents' ? 3 + (K > 1 ? 1 : 0) : 4 + K, R = this.floor ? D.bossR - 2.5 : t === 'anchors' ? 14 : 13, a0 = rand(0, TAU); this.step++;
    for (let i = 0; i < n; i++) { const a = a0 + (i / n) * TAU, f = this.put(t === 'anchors' ? 'raid_anchor' : t === 'vents' ? 'raid_vent' : pick(this.def.mobs!), b.x + Math.sin(a) * R, b.z + Math.cos(a) * R, { a: t === 'calls' }); this.parts.add(f.id); } this.S = 28 - K * 2; this.tell(t, n, t === 'vents' ? this.S : 0); this.g.sfx2(t === 'vents' ? 'roar' : 'bell');
  }
  private twins(dt: number) {
    const B = this.bosses; if (this.lost) { this.S -= dt; if (this.S <= 0) { const b = this.g.dungeon!.boss, id = this.lost; this.lost = ''; this.put(id, b.x, b.z, { f: 0.4 }); this.g.sfx2('bell'); } else return; }
    if (B.length === 2) { const o = B.find(q => q !== this.g.hud.bossF); if (o) this.tell('other', Math.ceil((o.hp / o.maxHp) * 100)); }
  }
  /** Goes to whoever has fallen, and does not look up from it. */
  private hunger(b: Fighter, dt: number) {
    const g = this.g, H = this.heroes; for (const f of H) if (!(f.downT > 0)) f.ai.eaten = 0; const T = H.filter(f => f.downT > 0 && (f.ai.eaten ?? 0) < 4 + this.rank).sort((p, q) => b.distP(p.pos.x, p.pos.z) - b.distP(q.pos.x, q.pos.z))[0]; b.ai.led = !!T; if (!T) { this.eat = 0; this.tell(this.fed ? 'fed' : '', this.fed); return; } this.tell('feeding'); if (b.stunned) { this.eat = 0; return; } if (b.busy) return;
    b.face(T.pos.x, T.pos.z, 1 - Math.exp(-dt * 6)); if (b.distP(T.pos.x, T.pos.z) > b.r + 1.6) { go(b, T.pos.x, T.pos.z, b.def!.spd * 0.7); return; } halt(b); if ((this.eat += dt) > 1.1) { this.eat = 0; g.deed(b, { k: 'foe', i: 0, y: b.yaw, t: T }); this.feed(b, 0.02); T.ai.eaten = (T.ai.eaten ?? 0) + 1; }
  }
  /** Carriers come in along the walls and walk to the fire. */
  private coal(b: Fighter, dt: number) {
    const D = this.g.dungeon!, R = D.bossR - 2, n = [...this.parts].filter(i => this.g.fighters.some(f => f.id === i && f.alive)).length; if ((this.S -= dt) <= 0 && n < 3) { this.S = 20 - this.rank * 2; const a0 = rand(0, TAU), m = 3 + (this.rank > 1 ? 1 : 0); for (let i = 0; i < m; i++) { const a = a0 + (i / m) * TAU, f = this.put('raid_carrier', D.boss.x + Math.sin(a) * R, D.boss.z + Math.cos(a) * R); f.ai.led = true; this.parts.add(f.id); } }
    let on = 0; for (const i of [...this.parts]) { const f = this.g.fighters.find(o => o.id === i); if (!f?.alive) { this.parts.delete(i); continue; } on++; if (f.busy || f.stunned) continue; if (f.distP(b.pos.x, b.pos.z) < b.r + 1.4) { this.parts.delete(i); this.clear(i); this.feed(b, 0.025); continue; } go(f, b.pos.x, b.pos.z, f.def!.spd); f.face(b.pos.x, b.pos.z, 1 - Math.exp(-dt * 8)); }
    if (on) this.tell('coal', on); else this.tell(this.fed ? 'fed' : '', this.fed);
  }
  /** Rooms wake up when somebody comes near, and count once they are quiet. */
  private explore() {
    const D = this.floor!, H = this.heroes, n = this.rooms.length; D.rooms.forEach((R, i) => {
      const r = this.rooms[i], last = i === n - 1, big = Math.max(R.w, R.d) * 2; if (r.done) return; if (!r.seen) { if ((last && this.left) || !H.some(f => dist2(f.pos.x, f.pos.z, R.x, R.z) < 17 + big)) return; r.seen = true; if (last) { this.put(this.def.boss[0], R.x, R.z - 3); return; }
        const m = Math.min(5, 3 + Math.floor((R.w * R.d) / 12)), all = R.kind === 'treasure' ? [this.def.strong!, pick(this.def.mobs!), pick(this.def.mobs!)] : Array.from({ length: m }, () => pick(this.def.mobs!)); for (const d of all) this.due.push({ i: 0, d, x: R.x + rand(-R.w, R.w) * 1.3, z: R.z + rand(-R.d, R.d) * 1.3, lv: this.lv, h: 1, f: 1, r: i, a: 0 }); return; }
      if (last || this.due.some(p => p.r === i) || this.g.fighters.some(f => f.alive && f.team === 1 && f.ai.room === i)) return; r.done = true; this.send({ e: 'calm', r: i }); this.pause(R.kind === 'treasure' ? 0.5 : 0.25, R.kind === 'treasure'); if (this.left) this.tell('rooms', this.left); else this.tell('last');
    });
  }
  /** Something has fallen. */
  felled(f: Fighter) {
    if (!this.W.keeps || this.won) return; const t = this.def.trick; if (this.parts.delete(f.id)) { const n = this.parts.size; if (t === 'fuel') return; if (n) { this.tell(t, n, this.say.s); return; } this.tell(''); this.S = 0; const b = this.bosses[0]; if (b) { b.stagger(t === 'vents' ? 5 : 4, 'reelKnee'); this.g.hud.num(b, 'Staggered', 'word', 0xffd070); } if (this.step > 1 || t !== 'anchors') this.pause(0.2); return; }
    if (!f.def || !this.def.boss.includes(f.def.id)) return; if (t === 'twins' && this.bosses.length) { this.lost = f.def.id; this.S = 15 - this.rank * 2; this.tell(this.lost === 'raid_high' ? 'high' : 'low', 0, this.S); this.pause(0.2); return; }
    this.won = true; this.tell(''); this.due = []; for (const o of this.foes) this.g.combat.kill(o, undefined);
  }

  /** What everybody sees: which boss the bar belongs to, the threads that hold the Knot, and what comes out of a vent. */
  private show(dt: number) {
    const g = this.g, B = this.bosses; if (B.length && (!g.hud.bossF?.alive || B.length > 1) && (!this.floor || g.arenaLock)) { if ((this.hush -= dt) <= 0) { this.hush = 0.6; const b = g.lock && B.includes(g.lock) ? g.lock : g.hud.bossF?.alive ? g.hud.bossF : B[0]; if (b !== g.hud.bossF) g.hud.boss(b, ''); } }
    if ((this.beat -= dt) > 0) return; this.beat = 0.16; const w = this.say.w; if (w !== 'anchors' && w !== 'vents') return; const b = B[0]; for (const f of g.fighters) { if (!f.alive || !f.def) continue; if (f.def.id === 'raid_anchor' && b) { this.thread++; g.vfx.bolt('shadow', new THREE.Vector3(f.pos.x, f.rig.height * 1.05, f.pos.z), v1.copy(b.chest).clone(), 0.07, 0.3, 0); } if (f.def.id === 'raid_vent') g.vfx.el('fire', f.pos.x, f.rig.height, f.pos.z, 5, { r: 0.4, sp: 1, up: 6, size: 0.5, life: 0.6 }); }
  }
}
