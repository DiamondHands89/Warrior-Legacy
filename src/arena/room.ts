import type { Wire } from './net';
import type { Entry, Rule } from './arena';
import type { Link } from './link';
import { COMP } from '../data/people';
import { MODES, fill, readCard, type Card } from './rules';
import { PLACES } from '../engine/ring';
import { LADDER } from '../data/raids';
import { readClan, type Clan } from './clan';
import { clamp, pick } from '../engine/util';

/** Machines that disagree about this number do not understand each other. Raise it when what they say to each other changes. */
const TONGUE = 3;
/** Milliseconds somebody may be silent in the middle of a fight before the others stop waiting. */
const PATIENCE = 12000;
export const SEATS = 4;
/** Somebody on another machine. */
export interface Peer { n: number; wire: Wire | null; card: Card | null; clan: Clan | null; /** They have said that they are ready. */ ok: boolean; /** Time a word takes to them and back. */ ms: number; heard: number; /** They are standing on the floor of the fight that is about to begin. */ set: boolean }
export type Why = 'left' | 'gone' | 'blocked' | 'silent' | 'old' | 'full';

const readRule = (o: any): Rule | null => (MODES.some(m => m.id === o?.mode) ? { mode: o.mode, even: !!o.even, place: PLACES.some(p => p.id === o.place) ? o.place : 'any', need: clamp(Math.round(+o.need) || 1, 1, 3), secs: [0, 60, 120, 180].includes(o.secs) ? o.secs : 120, raid: o.mode === 'raid' ? clamp(Math.round(+o.raid) || 1, 1, LADDER.length) : undefined } : null);

/** The people who are going to fight, before, between and during fights. One of them is the host, who sets the rules, keeps the clock and passes on what the others say to each other. */
export class Room {
  me = 0; /** The clan you raid for. */ clan: Clan | null = null; peers: Peer[] = []; ok = false; /** The fight everybody is in. */ link: Link | null = null; games = 0; /** Why there is nobody here any more. */ gone: Why | '' = '';
  /** Somebody came, left, or chose something else. */ change: () => void = () => {}; /** It begins. */ start: (rule: Rule, who: Entry[], seed: number) => void = () => {};
  private t = setInterval(() => this.beat(), 1000); private now = () => performance.now();
  constructor(readonly host: boolean, public rule: Rule, public card: Card) {}
  get full() { return this.peers.length >= (this.rule.mode === 'raid' ? SEATS - 1 : 1); }
  peer(n: number) { return this.peers.find(p => p.n === n); }
  /** Everybody else has said that they are ready. */
  get all() { return this.peers.length > 0 && this.peers.every(p => p.ok && p.card); }

  /** The host lets somebody in. */
  admit(w: Wire) { const n = [1, 2, 3].find(k => !this.peer(k)); if (!this.host || !n || this.full) { w.send({ k: 'no', why: 'full' }); w.close(); return; } this.tie({ n, wire: w, card: null, clan: null, ok: false, ms: 0, heard: this.now(), set: false }, w); this.change(); }
  /** A guest walks up to the host. */
  enter(w: Wire) { const hi = () => w.send({ k: 'hi', v: TONGUE, card: this.card, clan: this.clan }); this.tie({ n: 0, wire: w, card: null, clan: null, ok: false, ms: 0, heard: this.now(), set: false }, w); w.up = hi; if (w.open) hi(); }
  private tie(p: Peer, w: Wire) { this.peers.push(p); w.on = o => { p.heard = this.now(); if (o && typeof o === 'object') try { this.hear(p, o); } catch (e) { console.warn('A message made no sense', e); } }; w.raw = b => { p.heard = this.now(); this.raw(p, b); }; w.down = why => this.part(p, why as Why); }
  /** Something about yourself or, if you are the host, the rules has changed. */
  set(o: { rule?: Rule; card?: Card; ok?: boolean; clan?: Clan | null }) { if (o.clan !== undefined) this.clan = o.clan; if (o.card) this.card = o.card; if (o.ok !== undefined) this.ok = o.ok; if (this.host) { if (o.rule && JSON.stringify(o.rule) !== JSON.stringify(this.rule)) { this.rule = o.rule; for (const p of this.peers) p.ok = false; } this.tell(); } else this.peers[0]?.wire?.send({ k: 'me', card: this.card, ok: this.ok, clan: this.clan }); }
  private tell() { const all = [{ n: 0, card: this.card, ok: this.ok, clan: this.clan }, ...this.peers.filter(p => p.card).map(p => ({ n: p.n, card: p.card, ok: p.ok, clan: p.clan }))]; for (const p of this.peers) if (p.card) p.wire?.send({ k: 'room', you: p.n, rule: this.rule, all: all.filter(q => q.n !== p.n) }); }

  private hear(p: Peer, o: any) {
    switch (o.k) {
      case 'p': p.wire?.send({ k: 'q', t: o.t }); return;
      case 'q': { const ms = this.now() - Number(o.t); if (ms >= 0 && ms < 60000) p.ms = p.ms ? p.ms + (ms - p.ms) * 0.3 : ms; return; }
      case 's': p.set = true; if (this.host) this.link?.set(p.n); return;
      case 'bye': this.part(p, 'left'); return;
      case 'no': this.part(p, o.why === 'full' ? 'full' : 'old'); return;
      case 'hi': case 'me': { if (!this.host) return; if (o.k === 'hi' && o.v !== TONGUE) { p.wire?.send({ k: 'no', why: 'old' }); this.part(p, 'old'); return; } const c = readCard(o.card); if (!c) { this.part(p, 'gone'); return; } p.card = c; p.clan = readClan(o.clan); p.ok = o.k === 'me' && !!o.ok; this.tell(); this.change(); return; }
      case 'room': { if (this.host) return; const R = readRule(o.rule); if (!R) return; if (JSON.stringify(R) !== JSON.stringify(this.rule)) this.ok = false; this.rule = R; this.me = clamp(Math.round(+o.you) || 1, 1, 3); const h = p; for (const q of Array.isArray(o.all) ? o.all.slice(0, 3) : []) { const c = readCard(q.card); if (!c || q.n === this.me) continue; let t = q.n === 0 ? h : this.peer(q.n); if (!t) this.peers.push((t = { n: Math.round(+q.n), wire: null, card: null, clan: null, ok: false, ms: 0, heard: this.now(), set: false })); t.card = c; t.clan = readClan(q.clan); t.ok = !!q.ok; } this.peers = this.peers.filter(q => q === h || o.all?.some((x: any) => x.n === q.n)); this.change(); return; }
      case 'go': { if (this.host) return; const R = readRule(o.rule), who = (Array.isArray(o.who) ? o.who.slice(0, SEATS) : []).map((q: any) => ({ n: Math.round(+q.n) || 0, team: q.team ? 1 : 0, cpu: !!q.cpu, card: readCard(q.card) })); if (R && who.length && who.every((q: any) => q.card) && who.some((q: any) => q.n === this.me && !q.cpu)) this.begin(R, who, Math.round(+o.seed) || 1); return; }
    }
    // Everything else is about the fight.
    if (!this.host) { this.link?.on(o.p ?? 0, o); return; } for (const q of this.peers) if (q !== p) q.wire?.send({ ...o, p: p.n }); this.link?.on(p.n, o);
  }
  private raw(p: Peer, b: ArrayBuffer) { if (b.byteLength < 8) return; const u = new Uint8Array(b); if (this.host) { u[0] = p.n; for (const q of this.peers) if (q !== p) q.wire?.cast(b); } this.link?.hear(u[0], b); }
  send(o: unknown) { for (const p of this.peers) p.wire?.send(o); }
  cast(b: ArrayBuffer) { for (const p of this.peers) p.wire?.cast(b); }
  /** To one of the guests only. */
  to(n: number, o: unknown) { this.peer(n)?.wire?.send(o); }

  private beat() { const now = this.now(); for (const p of [...this.peers]) { if (!p.wire?.open) continue; p.wire.send({ k: 'p', t: now }); if (this.link && now - p.heard > PATIENCE) this.part(p, 'silent'); } }
  /** Seconds since the quietest of the others was last heard, for as long as a fight is on. */
  get quiet() { const now = this.now(); return Math.max(0, ...this.peers.filter(p => p.wire).map(p => now - p.heard)) / 1000; }
  /** Whoever that is. */
  get slow() { return this.peers.filter(p => p.wire).sort((a, b) => a.heard - b.heard)[0] as Peer | undefined; }
  private part(p: Peer, why: Why) { if (!this.peers.includes(p)) return; this.peers = this.peers.filter(q => q !== p); const w = p.wire; p.wire = null; if (w) { w.on = w.raw = w.up = () => {}; w.down = () => {}; w.close(); } if (!this.host) { this.gone = why; this.peers = []; } else { this.gone = this.peers.length ? '' : why; this.tell(); } const L = this.link; this.change(); L?.lost(p.n, why); }
  /** Says goodbye to everybody. */
  close() { clearInterval(this.t); this.change = () => {}; for (const p of this.peers) if (p.wire) { p.wire.down = () => {}; p.wire.send({ k: 'bye' }); p.wire.close(); } this.peers = []; this.link = null; }

  /** The host has everybody take their places. `more` are heroes the computer moves. */
  go(more: { card: Card; team: number; brain: number }[] = []) {
    if (!this.host) return; const R = this.rule, rule = { ...R, place: R.place === 'any' ? pick(PLACES).id : R.place }, raid = R.mode === 'raid', seed = 1 + Math.floor(Math.random() * 1e9);
    const who = [{ n: 0, team: 0, cpu: false, card: this.card, brain: 0 }, ...this.peers.filter(p => p.card).map(p => ({ n: p.n, team: raid ? 0 : 1, cpu: false, card: p.card!, brain: 0 })), ...more.map(q => ({ n: 0, team: q.team, cpu: true, card: q.card, brain: q.brain }))];
    // In a balanced team battle both sides bring equally many. Whoever chose fewer gets hired blades for the rest.
    if (R.mode !== 'band') for (const q of who) q.card = { ...q.card, comps: [] }; else { const most = Math.max(...who.map(q => q.card.comps.length)); for (const q of who) { const own = q.card.comps.filter(c => COMP[c]), n = R.even ? most - own.length : 0; q.card = { ...q.card, comps: n > 0 ? [...own, ...fill(n, Math.random, own)] : own }; } }
    this.send({ k: 'go', rule, seed, who }); this.begin(rule, who, seed);
  }
  private begin(rule: Rule, who: { n: number; team: number; cpu: boolean; card: Card; brain?: number }[], seed: number) {
    this.games++; this.ok = false; for (const p of this.peers) { p.ok = p.set = false; p.heard = this.now(); } this.start(rule, who.map(q => ({ card: q.card, team: q.team, by: q.cpu ? (this.host ? 'cpu' : 'net') : q.n === this.me ? 'me' : 'net', peer: q.cpu ? 0 : q.n, brain: q.brain } as Entry)), seed);
  }
}
