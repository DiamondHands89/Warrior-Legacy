import * as THREE from 'three';
import type { Fighter } from '../game/fighter';
import type { Game } from '../game/game';
import type { Deed } from '../game/deeds';
import type { Hit, Shot } from '../game/combat';
import type { GameState } from '../game/state';
import { CLASS } from '../data/classes';
import { clamp, pick } from '../engine/util';
import { rivalThink } from './rival';
import { MID, PLACES, Ring } from '../engine/ring';
import { Raid } from './raid';
import { LADDER } from '../data/raids';
import { Dungeon } from '../engine/dungeon';
import { Link } from './link';
import type { Room, Why } from './room';
import { EVEN_CLS, MODES, TUNE, dressed, enlist, middle, pace, type Card, type Mode } from './rules';

/** What was agreed before a fight. `need` is how many rounds somebody has to win. */
export interface Rule { mode: Mode; even: boolean; place: string; need: number; secs: number; /** Which raid level. */ raid?: number }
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
  rule: Rule | null = null; seats: Seat[] = []; me: Seat | null = null; ring: Ring | null = null; /** What a clan is up against. */ raid: Raid | null = null; phase: Phase = 'ready'; round = 1; wins = [0, 0]; clock = 0; /** Who won each round so far: 0, 1, or −1 for nobody. */ card: number[] = [];
  /** The legacy to go back to, if the arena was entered from one. */ home: GameState | null = null;
  /** The line to the other machines, if this fight takes place on more than one. */ link: Link | null = null; /** What cut the fight short, if something did. */ note = ''; /** It ended without an answer to who was better. */ cut = false;
  private t = 0; private late = 0; private said = 0; private lv = 1; private beat = 0; private wait = 0; private hush = false; private slow = false;
  constructor(private g: Game) {}
  get online() { return !!this.link; }
  /** Whether this machine keeps the clock and the score. */
  get keeps() { return !this.link || this.link.room.host; }

  /* ---------- Getting everybody onto the floor ---------- */
  begin(rule: Rule, who: Entry[], home: GameState | null, net?: { room: Room; seed: number }) {
    const g = this.g; g.end(); if (net) this.link = net.room.link = new Link(g, net.room); this.on = true; this.wait = 0; this.slow = this.hush = false; this.rule = rule; this.duel = rule.mode !== 'raid'; this.home = home; this.round = 1; this.wins = [0, 0]; this.card = []; const place = PLACES.some(p => p.id === rule.place) ? rule.place : pick(PLACES).id;
    const step = rule.mode === 'raid' ? LADDER[clamp(rule.raid ?? 1, 1, LADDER.length) - 1] : null; this.seats = who.map((q, id) => ({ ...q, id, s: enlist(q.card, rule.even, step?.lv), look: dressed(q.card), n: { dealt: 0, taken: 0, best: 0, parry: 0, evade: 0, turn: 0, lifts: 0, falls: 0 }, comps: [], gone: false, f: null as unknown as Fighter })); const me = (this.me = this.seats.find(q => q.by === 'me')!); this.lv = step?.lv ?? middle(this.seats.map(q => q.s.lv));
    const seed = net?.seed ?? Math.floor(Math.random() * 1e9), what = step?.def; this.ring = what?.rooms ? null : new Ring(seed, what?.place ?? place, rule.mode === 'duel' ? 18 : what ? 25 : 22); this.raid = what ? new Raid(this, g, step!.n) : null; g.floor(me.s, this.ring ?? new Dungeon(seed, what!.place, what!.rooms!)); g.arenaLock = false;
    // Down in a dungeon people need to see what they are up against.
    if (!this.ring) { g.env.hemi.color.lerp(new THREE.Color(1, 0.95, 0.9), 0.4); g.env.hemi.intensity = 2.5; g.env.sun.intensity = 1.25; g.env.fog.density *= 0.6; }
    // One light from high up on one side, so that everybody has a shadow to be told apart by.
    if (this.ring) { const S = g.env.sun; S.position.set(MID + 22, 58, MID + 30); S.target.position.set(MID, 0, MID); S.target.updateMatrixWorld(); S.intensity = 1.5; S.color.set(0xfff0dc); }
    for (const q of [me, ...this.seats.filter(o => o !== me)]) {
      const f = (q.f = g.addHero(q.s, q.look, q.team, q === me)); f.id = q.id * 8; f.far = q.by === 'net'; f.ai.brain = q.brain ?? 1; if (rule.even && !what) { const k = EVEN_CLS[q.card.hero.cls]; f.mul.hp = k.hp; f.mul.atk = k.atk; } g.refresh(f);
      if (rule.mode === 'band') q.card.comps.forEach((id, i) => { const c = g.addComp(id, f, q.look); if (c) { c.id = q.id * 8 + i + 1; c.far = f.far; c.mul.hp = TUNE.hp; q.comps.push(c); } }); f.rig.hero = q === me || rule.mode === 'duel';
    }
    g.open(); this.muster(); if (this.keeps) this.raid?.lay(); this.call(this.round); const foe = this.seats.find(q => q.team !== me.team); if (foe) g.hud.boss(foe.f, CLASS[foe.card.hero.cls].name); g.hud.slots(); g.hud.arena(); if (!this.keeps) this.link!.send({ k: 's' });
  }
  /** Everybody back to their marks, whole again. What they have drunk stays drunk, and a Surge they were saving is still there. */
  private muster() {
    const g = this.g; g.hush(); this.link?.clear(); this.still = true; this.phase = 'ready'; this.t = 0; this.late = 0; this.clock = this.rule!.secs; this.ring?.calm(); const side = [0, 0], many = [0, 1].map(k => this.seats.filter(q => q.team === k).length);
    for (const q of this.seats) {
      const z = q.team ? -1 : 1, n = side[q.team]++, x0 = (n - (many[q.team] - 1) / 2) * 3.4; const put = (f: Fighter, x: number, back: number) => { f.stop(); if (this.raid) { const D = g.dungeon!.start, r = this.ring ? 1 : 0.55; f.pos.set(D.x + x * r, 0, D.z + (this.ring ? 13 : 0) + back); } else f.pos.set(MID + x, 0, MID + z * (6.5 + back)); f.vel.set(0, 0, 0); f.kb.set(0, 0, 0); f.yaw = q.team ? 0 : Math.PI; f.moveDir.set(0, 0, 0); f.speed = 0; f.st = {}; f.buffs = []; f.cds = {}; f.shield = f.shieldT = 0; f.downT = 0; f.alive = true; f.deadT = 0; f.poise = 0; f.chillN = 0; f.counter = 0; f.iframe = 0; f.dodgeT = f.tapT = f.blockT = 9; f.blocking = false; f.target = null; f.combatT = 4; f.freeze = 0; f.hpLag = 1; f.rig.u.uDis.value = 0; };
      const f = q.f, K = f.kit!; put(f, x0, 0); f.ai = { brain: f.ai.brain, mercy: this.raid ? 3 : 1 }; K.surging = false; K.combo = 0; K.riposte = 0; K.lit = 0; K.spent = false; g.refresh(f); f.hp = f.maxHp; f.ki = K.d.ki; f.stam = K.d.stam; g.kindle(f); q.comps.forEach((c, i) => { put(c, SPOTS[i][0], SPOTS[i][1]); c.ai = { mercy: 1 }; g.scaleComp(c); c.hp = c.maxHp; });
    }
    const p = g.player; g.ctl.yaw = p.yaw; g.ctl.pitch = 0.24; g.camSnap = true; g.lock = this.seats.find(q => q.team !== this.me!.team)?.f ?? null; this.clock = this.raid ? 0 : this.clock;
  }
  private call(n: number) { if (this.raid) { this.g.hud.call(this.raid.rung.name, `Raid level ${this.raid.rung.n}, ${this.rule!.even ? 'balanced' : 'unbalanced'}`, true); return; } const R = this.rule!, foe = this.seats.find(q => q.team !== this.me!.team); if (n === 1) this.g.hud.call(foe?.f.name ?? '', `${MODES.find(m => m.id === R.mode)!.n}, ${R.even ? 'balanced' : 'unbalanced'}`, true); else this.g.hud.call(this.wins[0] === R.need - 1 && this.wins[1] === R.need - 1 ? 'Last round' : `Round ${n}`); }

  /* ---------- A round ---------- */
  tick(dt: number) {
    if (!this.on) return; const g = this.g, L = this.link, keeps = this.keeps; L?.tick(dt); this.t += dt;
    if (this.phase === 'ready') {
      if (!keeps) return; /* Nobody starts before everybody has arrived. */ if (L && this.round === 1 && (this.wait += dt) < 15 && L.room.peers.some(p => !p.set)) { this.t = Math.min(this.t, 1); return; }
      if (this.t > (this.round === 1 ? 2.7 : 1.7)) { L?.send({ k: 'b' }); this.strike(); } return;
    }
    if (this.phase === 'over') { if (keeps && this.t > 3.2) this.next(); return; } if (this.phase !== 'fight') return;
    // The clock waits for somebody who has dropped out of hearing.
    if (!this.raid && this.waiting !== this.hush) { this.hush = !this.hush; if (this.hush) g.hud.toast(`Waiting for ${L!.room.slow?.card?.hero.name ?? 'the other side'}`); }
    if (L && !this.slow && L.room.peers.some(p => p.ms > 260)) { this.slow = true; g.hud.toast('The connection is slow. What you see of the others comes late.'); }
    if (this.raid) { this.clock += dt; this.raid.tick(dt); } else if (this.clock > 0 && !this.waiting && (this.clock -= dt) <= 0) { this.clock = 0; if (keeps) { const a = this.health(0), b = this.health(1); this.finish(Math.abs(a - b) < 0.004 ? -1 : a > b ? 0 : 1, 'Time'); return; } } if (!this.raid && this.clock < 10 && Math.ceil(this.clock) !== this.beat) { this.beat = Math.ceil(this.clock); g.sfx2('glint'); }
    for (const q of this.seats) { const f = q.f; if (f.downT > 0 && f.ai.bleed > 0 && !q.gone) { f.ai.bleed -= dt; if (f.ai.bleed <= 0) g.hud.toast(`${f.name} is not getting up`); } }
    // Two blows can land in the same breath: nobody has won until it is clear that somebody is still standing.
    if (!keeps) return; const out = [0, 1].map(k => this.out(k)); if (out[0] || out[1]) { this.late += dt; if (this.late > (L ? 0.6 : 0.35)) this.finish(out[0] && out[1] ? -1 : out[0] ? 1 : 0); } else this.late = 0;
  }
  private strike() { this.phase = 'fight'; this.still = false; this.g.hud.call('Begin'); this.g.sfx2('bell'); }
  /** Whoever has not been heard from for a while, in a fight between machines. */
  get waiting() { const L = this.link; return !!L && L.room.quiet > 1.6; }
  private side(k: number) { return this.seats.filter(q => q.team === k && !q.gone); }
  /** Nobody left on this side who could still turn it around. */
  private out(k: number) { if (this.raid && k === 1) return this.raid.won; return this.side(k).every(q => q.f.downT > 0 && (!(q.f.ai.bleed > 0) || !this.g.fighters.some(f => f.team === k && f.alive && f.downT <= 0))); }
  /** What is left of a side, with its heroes counting for more than their companions. */
  private health(k: number) { let n = 0, m = 0; for (const q of this.side(k)) { n += clamp(q.f.hp / q.f.maxHp) * (q.f.downT > 0 ? 0 : 3); m += 3; for (const c of q.comps) { n += c.downT > 0 ? 0 : clamp(c.hp / c.maxHp); m++; } } return m ? n / m : 0; }
  private finish(w: number, why = '') {
    const g = this.g, R = this.rule!; if (this.link && this.keeps) this.link.send({ k: 'e', w, why }); this.phase = 'over'; this.still = true; this.t = 0; this.card.push(w); if (w >= 0) this.wins[w]++; const mine = this.me!.team, last = this.wins.some(n => n >= R.need); g.combat.clear(); if (!this.online) g.slow(0.35, 1); for (const f of g.fighters) { f.blocking = false; f.speed = 0; }
    if (this.raid) { g.arenaLock = false; g.hud.call(w === 0 ? 'Cleared' : 'Lost', this.raid.rung.name); g.sfx2(w === 0 ? 'quest' : 'bell'); this.ring?.cheer(w === 0 ? 0xf0c860 : undefined); g.hud.arena(); return; }
    const top = w < 0 ? null : this.side(w)[0], name = !top ? '' : top === this.me ? 'you' : top.f.name; g.hud.call(w < 0 ? 'Nobody' : last ? (w === mine ? 'Victory' : 'Defeat') : why || (w === mine ? 'Your round' : `${top!.f.name}’s round`), w < 0 ? 'That round belongs to nobody' : why || last ? `${why ? 'Time. ' : ''}${name === 'you' ? 'You take it' : name + ' takes it'}` : ''); g.sfx2(w === mine ? 'quest' : 'bell'); this.ring?.cheer(w < 0 ? undefined : g.auraC(top!.f)); g.hud.arena();
    if (top && top.f.downT <= 0) g.later(0.5, () => { if (this.phase === 'over' && !top.f.busy) top.f.do('power', 0.6, 1.5, { armor: true }); });
  }
  private next() { const R = this.rule!, L = this.keeps ? this.link : null; if (this.keeps && (this.wins.some(n => n >= R.need) || this.card.length >= R.need * 2 + 1)) { L?.send({ k: 'z' }); this.close(); return; } this.round++; L?.send({ k: 'n', r: this.round }); this.muster(); this.call(this.round); this.g.hud.arena(); }
  private close() { this.phase = 'done'; this.g.ui.arenaEnd(); }
  /** Who has won, once it is over: 0, 1, or −1. */
  get winner() { return this.wins[0] === this.wins[1] ? -1 : this.wins[0] > this.wins[1] ? 0 : 1; }
  /** The same people, the same rules, from the first round. */
  again() { const who = this.seats.map(({ card, team, by, brain, peer }) => ({ card, team, by, brain, peer })), R = this.rule!, h = this.home; this.begin(R, who, h); }
  /** Somebody has had enough of it. */
  yield() { if (this.phase !== 'done') { this.link?.send({ k: 'y' }); this.wins = this.me!.team ? [this.rule!.need, 0] : [0, this.rule!.need]; this.phase = 'done'; } }

  /* ---------- Between machines ---------- */
  /** News about the fight as a whole. Apart from giving up, only the host has any. */
  hear(n: number, o: any) {
    if (!this.on || this.phase === 'done') return; if (o.k === 'y') { const q = this.seats.find(s => s.by === 'net' && s.peer === n); if (this.raid && n !== 0) { this.adopt(n); return; } if (q) { this.wins[1 - q.team] = this.rule!.need; this.wins[q.team] = Math.min(this.wins[q.team], this.rule!.need - 1); this.note = `${q.f.name} has given up`; this.close(); } return; }
    if (this.keeps || n !== 0) return;
    if (o.k === 'b') { if (this.phase === 'ready') this.strike(); } else if (o.k === 'e' && this.phase !== 'over') this.finish(o.w === 0 || o.w === 1 ? o.w : -1, o.why === 'Time' ? 'Time' : ''); else if (o.k === 'n' && this.phase === 'over') { this.round = clamp(Math.round(+o.r) || 2, 2, 9) - 1; this.next(); } else if (o.k === 'z') this.close(); else if (o.k === 'x') this.raid?.hear(o); else if (o.k === 'o') { const q = this.seats[o.i]; if (q?.by === 'net') { q.peer = 0; this.link!.forget(q.f); this.g.hud.toast(`The computer takes over for ${q.f.name}`); } }
  }
  /** Somebody has left in the middle of a raid. Their hero stays, and the host's machine moves them from now on. */
  private adopt(n: number) { if (!this.keeps) return; for (const q of this.seats) if (q.by === 'net' && q.peer === n) { q.by = 'cpu'; q.peer = 0; q.brain = 1; q.f.far = false; q.f.ai.brain = 1; this.link!.forget(q.f); this.link!.send({ k: 'o', i: q.id }); this.g.hud.toast(`${q.f.name} has left. The computer takes over for them`); } }
  /** Somebody's machine cannot be reached any more. */
  lost(n: number, why: Why) { const q = this.seats.find(s => s.by === 'net' && s.peer === n); if (!this.on || this.phase === 'done' || !q) return; if (this.raid && this.keeps) { this.adopt(n); return; } this.note = why === 'left' ? `${q.f.name} has left` : `The connection to ${q.f.name} is gone`; this.cut = true; this.close(); }
  /** Called when the floor is cleared, whatever the reason. */
  reset() { if (this.link) this.link.room.link = null; this.link = null; this.note = ''; this.on = this.duel = this.still = this.auto = this.cut = false; this.seats = []; this.me = null; this.ring = null; this.raid = null; if (this.g.dungeon) this.g.arenaLock = false; this.rule = null; this.home = null; this.g.hud?.arena(); }

  /* ---------- What the fight asks of the arena ---------- */
  think(f: Fighter, dt: number) { rivalThink(this.g, f, dt); }
  scale(a: Fighter, t: Fighter) { if (this.raid) return this.raid.take(t); if (!this.on || !this.duel) return 1; return pace(this.lv) * (a.kind === 'comp' ? TUNE.comp : 1); }
  band(p: Fighter) { return this.g.fighters.filter(f => f.kind === 'comp' && f.lead === p); }
  seat(f: Fighter | null) { const h = f?.lead ?? f; return h ? this.seats.find(q => q.f === h) ?? null : null; }
  /** How close to the wall somebody stands, and where the middle is. */
  room(f: Fighter) { const D = this.ring; if (!D) return null; return { x: MID, z: MID, edge: D.R - Math.hypot(f.pos.x - MID, f.pos.z - MID) }; }
  leader(f: Fighter) { if (this.raid) return f === this.g.player ? null : this.seats.find(q => q.f !== f && (q.by === 'net' || (q.by === 'me' && !this.auto)) && !(q.f.downT > 0))?.f ?? null; return this.seats.find(q => q.team === f.team && q.f !== f && q.f.downT <= 0 && !q.gone)?.f ?? null; }
  /** Whoever lies on the floor and is this fighter's to help. Companions look after heroes; heroes look after everybody, once nobody is in their way. */
  needs(f: Fighter): Fighter | null {
    if (this.still || this.rule?.mode === 'duel') return null; let b: Fighter | null = null, bd = 22; for (const t of this.g.fighters) { if (t.team !== f.team || t === f || !(t.downT > 0) || !this.mercy(t) || (f.kind === 'comp' && t.kind === 'comp')) continue; const h = t.ai.helper as Fighter | undefined, d = f.distP(t.pos.x, t.pos.z); if (h && h !== f && h.alive && h.downT <= 0 && h.distP(t.pos.x, t.pos.z) < d + 2) continue; if (t.kind === 'comp' && this.g.combat.foes(f).some(e => f.dist(e) < 6)) continue; if (d < bd) { bd = d; b = t; } } if (b) b.ai.helper = f; return b;
  }
  /** Whether somebody who fell may still be helped up. */
  mercy(t: Fighter) { return t.ai.mercy > 0 && (t.kind !== 'hero' && t.kind !== 'player' || t.ai.bleed > 0); }
  /** One voice at a time, and mostly from your own side. */
  speak(f: Fighter) { if (this.still || this.said > this.g.time || (f.team !== this.me!.team && Math.random() < 0.6)) return false; this.said = this.g.time + 3.6; return true; }
  did(f: Fighter, q: Deed) { this.link?.did(f, q); }
  touch(a: Fighter, t: Fighter, h: Hit) { if (!a.far) this.g.combat.contact(a, t, h); }
  pull(f: Fighter, dt: number) { this.link?.pull(f, dt); }
  told(a: Fighter | null, t: Fighter, k: string, ...v: (number | string)[]) {
    if (!this.on) return; this.link?.told(a, t, k, v); const A = this.seat(a), T = this.seat(t), n = typeof v[0] === 'number' ? v[0] : 0, own = !!T && T.f === t;
    if (k === 'hit' || k === 'dot' || k === 'guard') { if (A && A !== T) { A.n.dealt += n; if (k === 'hit' && n > A.n.best) A.n.best = n; } if (own) T!.n.taken += n; } else if (own && k === 'parry') T!.n.parry++; else if (own && k === 'evade') T!.n.evade++;
  }
  turned(t: Fighter, s: Shot | null, first: boolean, yaw = 0, pitch = 0) { if (s) this.link?.turned(t, s, first, yaw, pitch); const T = this.seat(t); if (first && T?.f === t) T.n.turn++; }
  fell(t: Fighter, by?: Fighter) {
    const g = this.g, T = this.seat(t), hero = !!t.kit; if (!t.far) this.link?.send({ k: 'f', i: t.id, b: by?.id ?? -1 }); t.hp = 0; t.stop(); t.blocking = false; t.st = {}; t.downT = 9999; t.ai.helper = null; t.kb.multiplyScalar(0.4); if (T && hero) T.n.falls++; if (hero) { t.kit!.surging = false; g.kindle(t); t.ai.bleed = t.ai.mercy > 0 ? BLEED[this.rule!.mode] : 0; } g.sfx(hero ? 'death' : 'crit', t.pos, hero ? 0.8 : 0.6); g.vfx.ring('physical', t.pos.x, t.pos.y, t.pos.z, 2.2);
    if (this.rule!.mode !== 'duel') { g.hud.toast(t === g.player ? (t.ai.bleed > 0 ? 'You are down. Somebody has to reach you in time.' : this.raid ? 'You are down until the others earn everybody a break.' : 'You are down, and nobody can help you a second time.') : `${t.name} is down`); if (t.comp) g.bark(t, 'down'); }
  }
  /** Something that is not a hero has fallen. */
  felled(f: Fighter, by?: Fighter) { if (!f.far) this.link?.send({ k: 'f', i: f.id, b: by?.id ?? -1 }); this.raid?.felled(f); }
  /** The host says that one of theirs has fallen. */
  drop(t: Fighter, by?: Fighter) { t.hp = 0; t.alive = false; t.stop(); t.deadT = 0; t.blocking = false; this.g.onKill(t, by); }
  /** A boss has lost its temper (raids). */
  phaseOf(f: Fighter) { if (this.raid) this.g.hud.toast(`${f.name} has stopped being polite`); }
  /** Somebody on another machine is back on their feet. */
  up(t: Fighter, by: Fighter | null) { this.g.raise(t); this.rose(t, by ?? t); }
  rose(t: Fighter, by: Fighter) { if (!t.far) this.link?.send({ k: 'u', i: t.id, b: by.id }); t.ai.bleed = 0; t.ai.helper = null; if (by === t) { this.g.hud.toast(t === this.g.player ? 'You get back on your feet' : `${t.name} gets back on their feet`); return; } t.ai.mercy = (t.ai.mercy ?? 1) - 1; const q = this.seat(by); if (q) q.n.lifts++; this.g.hud.toast(t === this.g.player ? `${by.name} gets you back on your feet` : `${t.name} is back on their feet`); }
}
