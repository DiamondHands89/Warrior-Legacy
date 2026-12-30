import type { Fighter } from '../game/fighter';
import type { Game } from '../game/game';
import type { Deed } from '../game/deeds';
import type { Hit, Shot } from '../game/combat';
import type { GameState } from '../game/state';
import { CLASS } from '../data/classes';
import { clamp, pick } from '../core/util';
import { rivalThink } from './rival';
import { MID, PLACES, Ring } from './ring';
import { EVEN_CLS, MODES, TUNE, dressed, enlist, middle, pace, type Card, type Mode } from './rules';

/** What was agreed before a fight. `need` is how many rounds somebody has to win. */
export interface Rule { mode: Mode; even: boolean; place: string; need: number; secs: number; raid?: string }
/** One hero who takes part, whoever moves them: the person here, the computer, or somebody else's machine. */
export interface Entry { card: Card; team: number; by: 'me' | 'cpu' | 'net'; brain?: number; peer?: number }
export interface Tally { dealt: number; taken: number; best: number; parry: number; evade: number; turn: number; lifts: number; falls: number }
export interface Seat extends Entry { id: number; s: GameState; look: GameState; f: Fighter; comps: Fighter[]; n: Tally; gone: boolean }
type Phase = 'ready' | 'fight' | 'over' | 'done';
const SPOTS: [number, number][] = [[-2.3, 1.7], [2.3, 1.7], [-4.7, 2.4], [4.7, 2.4], [-1.3, 3.9], [1.3, 3.9]];
/** Seconds a side has to get its hero back on their feet. */
const BLEED = { duel: 0, band: 12, raid: 25 };

/** Fights outside the story. While `on` is false none of this changes anything, and nothing that happens in here reaches a legacy. */
export class Arena {
  on = false; /** Heroes against heroes. */ duel = false; /** Nobody may act yet, or any more. */ still = false; /** The computer moves your hero as well. */ auto = false;
  rule: Rule | null = null; seats: Seat[] = []; me: Seat | null = null; ring: Ring | null = null; phase: Phase = 'ready'; round = 1; wins = [0, 0]; clock = 0; /** Who won each round so far: 0, 1, or −1 for nobody. */ card: number[] = [];
  /** The legacy to go back to, if the arena was entered from one. */ home: GameState | null = null;
  private t = 0; private late = 0; private said = 0; private lv = 1; private beat = 0;
  constructor(private g: Game) {}
  get online() { return false; }

  /* ---------- Getting everybody onto the floor ---------- */
  begin(rule: Rule, who: Entry[], home: GameState | null) {
    const g = this.g; g.end(); this.on = true; this.rule = rule; this.duel = rule.mode !== 'raid'; this.home = home; this.round = 1; this.wins = [0, 0]; this.card = []; const place = PLACES.some(p => p.id === rule.place) ? rule.place : pick(PLACES).id;
    this.seats = who.map((q, id) => ({ ...q, id, s: enlist(q.card, rule.even), look: dressed(q.card), n: { dealt: 0, taken: 0, best: 0, parry: 0, evade: 0, turn: 0, lifts: 0, falls: 0 }, comps: [], gone: false, f: null as unknown as Fighter })); const me = (this.me = this.seats.find(q => q.by === 'me')!); this.lv = middle(this.seats.map(q => q.s.lv));
    this.ring = new Ring(Math.floor(Math.random() * 1e9), place, rule.mode === 'duel' ? 18 : 22); g.floor(me.s, this.ring);
    // One light from high up on one side, so that everybody has a shadow to be told apart by.
    { const S = g.env.sun; S.position.set(MID + 22, 58, MID + 30); S.target.position.set(MID, 0, MID); S.target.updateMatrixWorld(); S.intensity = 1.5; S.color.set(0xfff0dc); }
    for (const q of [me, ...this.seats.filter(o => o !== me)]) {
      const f = (q.f = g.addHero(q.s, q.look, q.team, q === me)); f.id = 'h' + q.id; f.far = q.by === 'net'; f.ai.brain = q.brain ?? 1; if (rule.even) { const k = EVEN_CLS[q.card.hero.cls]; f.mul.hp = k.hp; f.mul.atk = k.atk; } g.refresh(f);
      if (rule.mode === 'band') q.card.comps.forEach((id, i) => { const c = g.addComp(id, f, q.look); if (c) { c.id = `h${q.id}c${i}`; c.far = f.far; c.mul.hp = TUNE.hp; q.comps.push(c); } }); f.rig.hero = q === me || rule.mode === 'duel';
    }
    g.open(); this.muster(); this.call(this.round); const foe = this.seats.find(q => q.team !== me.team); if (foe) g.hud.boss(foe.f, CLASS[foe.card.hero.cls].name); g.hud.slots(); g.hud.arena();
  }
  /** Everybody back to their marks, whole again. What they have drunk stays drunk, and a Surge they were saving is still there. */
  private muster() {
    const g = this.g; g.hush(); this.still = true; this.phase = 'ready'; this.t = 0; this.late = 0; this.clock = this.rule!.secs; this.ring?.calm(); const side = [0, 0], many = [0, 1].map(k => this.seats.filter(q => q.team === k).length);
    for (const q of this.seats) {
      const z = q.team ? -1 : 1, n = side[q.team]++, x0 = (n - (many[q.team] - 1) / 2) * 3.4; const put = (f: Fighter, x: number, back: number) => { f.stop(); f.pos.set(MID + x, 0, MID + z * (6.5 + back)); f.vel.set(0, 0, 0); f.kb.set(0, 0, 0); f.yaw = q.team ? 0 : Math.PI; f.moveDir.set(0, 0, 0); f.speed = 0; f.st = {}; f.buffs = []; f.cds = {}; f.shield = f.shieldT = 0; f.downT = 0; f.alive = true; f.deadT = 0; f.poise = 0; f.chillN = 0; f.counter = 0; f.iframe = 0; f.dodgeT = f.tapT = f.blockT = 9; f.blocking = false; f.target = null; f.combatT = 4; f.freeze = 0; f.hpLag = 1; f.rig.u.uDis.value = 0; };
      const f = q.f, K = f.kit!; put(f, x0, 0); f.ai = { brain: f.ai.brain, mercy: 1 }; K.surging = false; K.combo = 0; K.riposte = 0; K.lit = 0; K.spent = false; g.refresh(f); f.hp = f.maxHp; f.ki = K.d.ki; f.stam = K.d.stam; g.kindle(f); q.comps.forEach((c, i) => { put(c, SPOTS[i][0], SPOTS[i][1]); c.ai = { mercy: 1 }; g.scaleComp(c); c.hp = c.maxHp; });
    }
    const p = g.player; g.ctl.yaw = p.yaw; g.ctl.pitch = 0.24; g.camSnap = true; g.lock = this.seats.find(q => q.team !== this.me!.team)?.f ?? null;
  }
  private call(n: number) { const R = this.rule!, foe = this.seats.find(q => q.team !== this.me!.team); if (n === 1) this.g.hud.call(foe?.f.name ?? '', `${MODES.find(m => m.id === R.mode)!.n}, ${R.even ? 'balanced' : 'unbalanced'}`, true); else this.g.hud.call(this.wins[0] === R.need - 1 && this.wins[1] === R.need - 1 ? 'Last round' : `Round ${n}`); }

  /* ---------- A round ---------- */
  tick(dt: number) {
    if (!this.on) return; const g = this.g; this.t += dt; if (this.phase === 'ready') { if (this.t > (this.round === 1 ? 2.7 : 1.7)) { this.phase = 'fight'; this.still = false; g.hud.call('Begin'); g.sfx2('bell'); } return; }
    if (this.phase === 'over') { if (this.t > 3.2) this.next(); return; } if (this.phase !== 'fight') return;
    if (this.clock > 0 && (this.clock -= dt) <= 0) { this.clock = 0; const a = this.health(0), b = this.health(1); this.finish(Math.abs(a - b) < 0.004 ? -1 : a > b ? 0 : 1, 'Time'); return; } if (this.clock < 10 && Math.ceil(this.clock) !== this.beat) { this.beat = Math.ceil(this.clock); g.sfx2('glint'); }
    for (const q of this.seats) { const f = q.f; if (f.downT > 0 && f.ai.bleed > 0 && !q.gone) { f.ai.bleed -= dt; if (f.ai.bleed <= 0) g.hud.toast(`${f.name} is not getting up`); } }
    // Two blows can land in the same breath: nobody has won until it is clear that somebody is still standing.
    const out = [0, 1].map(k => this.out(k)); if (out[0] || out[1]) { this.late += dt; if (this.late > 0.35) this.finish(out[0] && out[1] ? -1 : out[0] ? 1 : 0); } else this.late = 0;
  }
  private side(k: number) { return this.seats.filter(q => q.team === k && !q.gone); }
  /** Nobody left on this side who could still turn it around. */
  private out(k: number) { return this.side(k).every(q => q.f.downT > 0 && (!(q.f.ai.bleed > 0) || !this.g.fighters.some(f => f.team === k && f.alive && f.downT <= 0))); }
  /** What is left of a side, with its heroes counting for more than their companions. */
  private health(k: number) { let n = 0, m = 0; for (const q of this.side(k)) { n += clamp(q.f.hp / q.f.maxHp) * (q.f.downT > 0 ? 0 : 3); m += 3; for (const c of q.comps) { n += c.downT > 0 ? 0 : clamp(c.hp / c.maxHp); m++; } } return m ? n / m : 0; }
  private finish(w: number, why = '') {
    const g = this.g, R = this.rule!; this.phase = 'over'; this.still = true; this.t = 0; this.card.push(w); if (w >= 0) this.wins[w]++; const mine = this.me!.team, last = this.wins.some(n => n >= R.need); g.combat.clear(); if (!this.online) g.slow(0.35, 1); for (const f of g.fighters) { f.blocking = false; f.speed = 0; }
    const top = w < 0 ? null : this.side(w)[0], name = !top ? '' : top === this.me ? 'you' : top.f.name; g.hud.call(w < 0 ? 'Nobody' : last ? (w === mine ? 'Victory' : 'Defeat') : why || (w === mine ? 'Your round' : `${top!.f.name}’s round`), w < 0 ? 'That round belongs to nobody' : why || last ? `${why ? 'Time. ' : ''}${name === 'you' ? 'You take it' : name + ' takes it'}` : ''); g.sfx2(w === mine ? 'quest' : 'bell'); this.ring?.cheer(w < 0 ? undefined : g.auraC(top!.f)); g.hud.arena();
    if (top && top.f.downT <= 0) g.later(0.5, () => { if (this.phase === 'over' && !top.f.busy) top.f.do('power', 0.6, 1.5, { armor: true }); });
  }
  private next() { const R = this.rule!; if (this.wins.some(n => n >= R.need) || this.card.length >= R.need * 2 + 1) { this.phase = 'done'; this.g.ui.arenaEnd(); return; } this.round++; this.muster(); this.call(this.round); this.g.hud.arena(); }
  /** Who has won, once it is over: 0, 1, or −1. */
  get winner() { return this.wins[0] === this.wins[1] ? -1 : this.wins[0] > this.wins[1] ? 0 : 1; }
  /** The same people, the same rules, from the first round. */
  again() { const who = this.seats.map(({ card, team, by, brain, peer }) => ({ card, team, by, brain, peer })), R = this.rule!, h = this.home; this.begin(R, who, h); }
  /** Somebody has had enough of it. */
  yield() { if (this.phase !== 'done') { this.wins = this.me!.team ? [this.rule!.need, 0] : [0, this.rule!.need]; this.phase = 'done'; } }
  /** Called when the floor is cleared, whatever the reason. */
  reset() { this.on = this.duel = this.still = this.auto = false; this.seats = []; this.me = null; this.ring = null; this.rule = null; this.home = null; this.g.hud?.arena(); }

  /* ---------- What the fight asks of the arena ---------- */
  think(f: Fighter, dt: number) { rivalThink(this.g, f, dt); }
  scale(a: Fighter, _t: Fighter) { if (!this.on || !this.duel) return 1; return pace(this.lv) * (a.kind === 'comp' ? TUNE.comp : 1); }
  band(p: Fighter) { return this.g.fighters.filter(f => f.kind === 'comp' && f.lead === p); }
  seat(f: Fighter | null) { const h = f?.lead ?? f; return h ? this.seats.find(q => q.f === h) ?? null : null; }
  /** How close to the wall somebody stands, and where the middle is. */
  room(f: Fighter) { const D = this.ring; if (!D) return null; return { x: MID, z: MID, edge: D.R - Math.hypot(f.pos.x - MID, f.pos.z - MID) }; }
  leader(f: Fighter) { return this.seats.find(q => q.team === f.team && q.f !== f && q.f.downT <= 0 && !q.gone)?.f ?? null; }
  /** Whoever lies on the floor and is this fighter's to help. Companions look after heroes; heroes look after everybody, once nobody is in their way. */
  needs(f: Fighter): Fighter | null {
    if (this.still || this.rule?.mode === 'duel') return null; let b: Fighter | null = null, bd = 22; for (const t of this.g.fighters) { if (t.team !== f.team || t === f || !(t.downT > 0) || !this.mercy(t) || (f.kind === 'comp' && t.kind === 'comp')) continue; const h = t.ai.helper as Fighter | undefined, d = f.distP(t.pos.x, t.pos.z); if (h && h !== f && h.alive && h.downT <= 0 && h.distP(t.pos.x, t.pos.z) < d + 2) continue; if (t.kind === 'comp' && this.g.combat.foes(f).some(e => f.dist(e) < 6)) continue; if (d < bd) { bd = d; b = t; } } if (b) b.ai.helper = f; return b;
  }
  /** Whether somebody who fell may still be helped up. */
  mercy(t: Fighter) { return t.ai.mercy > 0 && (t.kind !== 'hero' && t.kind !== 'player' || t.ai.bleed > 0); }
  /** One voice at a time, and mostly from your own side. */
  speak(f: Fighter) { if (this.still || this.said > this.g.time || (f.team !== this.me!.team && Math.random() < 0.6)) return false; this.said = this.g.time + 3.6; return true; }
  did(_f: Fighter, _q: Deed) {}
  touch(_a: Fighter, _t: Fighter, _h: Hit) {}
  told(a: Fighter | null, t: Fighter, k: string, ...v: (number | string)[]) {
    if (!this.on) return; const A = this.seat(a), T = this.seat(t), n = typeof v[0] === 'number' ? v[0] : 0, own = !!T && T.f === t;
    if (k === 'hit' || k === 'dot' || k === 'guard') { if (A && A !== T) { A.n.dealt += n; if (k === 'hit' && n > A.n.best) A.n.best = n; } if (own) T!.n.taken += n; } else if (own && k === 'parry') T!.n.parry++; else if (own && k === 'evade') T!.n.evade++;
  }
  turned(t: Fighter, _s: Shot, first: boolean) { const T = this.seat(t); if (first && T?.f === t) T.n.turn++; }
  fell(t: Fighter, by?: Fighter) {
    const g = this.g, T = this.seat(t), hero = !!t.kit; t.hp = 0; t.stop(); t.blocking = false; t.st = {}; t.downT = 9999; t.ai.helper = null; t.kb.multiplyScalar(0.4); if (T && hero) T.n.falls++; if (hero) { t.kit!.surging = false; g.kindle(t); t.ai.bleed = t.ai.mercy > 0 ? BLEED[this.rule!.mode] : 0; } g.sfx(hero ? 'death' : 'crit', t.pos, hero ? 0.8 : 0.6); g.vfx.ring('physical', t.pos.x, t.pos.y, t.pos.z, 2.2);
    if (this.rule!.mode !== 'duel') { g.hud.toast(t === g.player ? (t.ai.bleed > 0 ? 'You are down. Somebody has to reach you in time.' : 'You are down, and nobody can help you a second time.') : `${t.name} is down`); if (t.comp) g.bark(t, 'down'); } void by;
  }
  /** Something that is not a hero has fallen (raids). */
  felled(_f: Fighter, _by?: Fighter) {}
  /** A boss has lost its temper (raids). */
  phaseOf(_f: Fighter) {}
  rose(t: Fighter, by: Fighter) { t.ai.mercy = (t.ai.mercy ?? 1) - 1; t.ai.bleed = 0; t.ai.helper = null; const q = this.seat(by); if (q) q.n.lifts++; this.g.hud.toast(t === this.g.player ? `${by.name} gets you back on your feet` : `${t.name} is back on their feet`); }
}
