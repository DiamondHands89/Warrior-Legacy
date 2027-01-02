import * as THREE from 'three';
import { arena, type ArenaLook } from './arena';
import { Geo, P, paintMat } from './geo';
import type { Ground } from './land';
import { reaction } from './react';
import type { Look, WeaponLook } from './rig';
import { Puppet, Studio, type StudioOptions } from './studio';
import { EL, shotMesh, type Element } from './vfx';
import { angDiff, clamp, damp, lerp } from './util';

/* A fight that goes by turns, acted out. The rules belong to the game: it works out what happens, and tells the stage one thing at a
 * time. The stage walks the fighters up to one another, throws what is to be thrown, and says when each blow arrives, so that the
 * numbers on the page can change at that moment and not before. */

/** Things done to somebody on the other side. */
export const ATTACKS = ['melee', 'flurry', 'slam', 'shot', 'volley', 'cast', 'beam', 'nova', 'rain', 'pillars', 'spikes', 'wave', 'chain', 'drain'] as const;
/** Things done for one's own side, or to nobody. */
export const AIDS = ['ward', 'boon', 'mend', 'revive', 'item', 'gather', 'enrage', 'haste', 'hex'] as const;
export type Form = (typeof ATTACKS)[number] | (typeof AIDS)[number];
/** What lasts on somebody, and is seen for as long as it does. */
export type Aura = 'shield' | 'poison' | 'stun' | 'gather' | 'enrage' | 'boon' | 'hex' | 'taunt';
/** One blow, or one helping. */
export interface Hit { /** Who gets it. */ to: string; /** It goes past. */ miss?: boolean; crit?: boolean; /** It was caught on a shield of light. */ block?: boolean }
export interface Beat {
  form: Form; by: string; /** In the order they arrive. An attack with several targets reaches them all. */ hits?: Hit[]; el?: Element; /** 1 is ordinary, 2 is the biggest there is. */ power?: number;
  /** Colour of what is in the bottle, for `item`. */ tint?: number; /** For a movement of your own choosing, by its name in `CLIPS`. */ clip?: string;
  /** The moment one of the hits arrives. */ onHit?: (h: Hit, i: number) => void; /** The moment it is let go. */ onCast?: () => void;
}
export interface Fighter { id: string; look: Look; weapon?: WeaponLook | null; /** 0 stands on the left, 1 on the right. */ side: 0 | 1; /** What its blows are made of when nobody says. */ el?: Element; /** Stands apart from the others, and further back. */ boss?: boolean }
export interface BattleOptions extends Omit<StudioOptions<Ground>, 'land'> { /** Where it takes place. */ place?: ArenaLook; /** Time of day: 0.5 is noon, 0.27 and 0.75 are dusk, 0 is midnight. */ time?: number; /** See `Env.moon`. */ moon?: number; /** For people who get sick of moving pictures: the camera stays where it is. */ still?: boolean }

const v = () => new THREE.Vector3(), _a = v(), _b = v(), UP = v().set(0, 1, 0), easeIO = (k: number) => k * k * (3 - 2 * k), easeO = (k: number) => 1 - (1 - k) ** 3;
const GLASS = paintMat({ rim: true }), bottles = new Map<number, THREE.BufferGeometry>();
function bottle(c: number) { let g = bottles.get(c); if (!g) { g = new Geo().add(P.ico(1), c, [0, 0, 0], [0.095, 0.105, 0.095], [0, 0, 0], { glow: 0.9, top: 0xffffff }).add(P.cyl(0.8, 8), 0xdfe8f0, [0, 0.12, 0], [0.036, 0.09, 0.036], [0, 0, 0], { glow: 0.25 }).add(P.cyl(1, 8), 0x8a5c34, [0, 0.18, 0], [0.04, 0.05, 0.04]).build(); bottles.set(c, g); } return new THREE.Mesh(g, GLASS); }

/** Somebody in the fight. */
export class Battler extends Puppet {
  home = v(); side: 0 | 1; el: Element; down = false; auras = new Set<Aura>(); private beat = Math.random();
  constructor(public battle: BattleStage, public spec: Fighter) { super(battle, spec.look, spec.weapon ?? null); this.side = spec.side; this.team = spec.side; this.boss = !!spec.boss; this.el = spec.el ?? 'physical'; this.led = true; this.armed = true; }
  get front() { return this.side ? -Math.PI / 2 : Math.PI / 2; }
  /** How far from its middle somebody else has to stop. */
  get girth() { return Math.max(0.45, this.r); }
  aura(a: Aura, on: boolean) { if (on) this.auras.add(a); else this.auras.delete(a); this.rig.hold = this.auras.has('gather') ? 'focus' : ''; }
  update(dt: number) {
    super.update(dt); if (this.down || !this.auras.size) return; this.beat -= dt; if (this.beat > 0) return; this.beat = 0.1; const V = this.battle.vfx, { x, y, z } = this.pos, h = this.rig.height, r = this.girth, A = this.auras, t = this.battle.time;
    if (A.has('gather')) { V.el('shadow', x, y + h * 0.5, z, 5, { inward: true, r: r + 1.5, life: 0.55, size: 0.24 }); V.el('fire', x, y + 0.1, z, 2, { r, up: 2.5, sp: 0.4, flat: true }); }
    if (A.has('enrage')) V.p(x, y + h * 0.3, z, { n: 3, c: 0xff3050, c2: 0xffa040, r, sp: 0.5, up: 2.4, size: 0.2, life: 0.6 });
    if (A.has('poison')) V.p(x, y + h * 0.55, z, { n: 2, c: 0x9ae04a, c2: 0x6a3ab0, r: r * 0.9, sp: 0.2, up: 0.9, size: 0.13, life: 0.8, shape: 4 });
    if (A.has('boon')) V.p(x, y + 0.1, z, { n: 2, c: 0xffe08a, c2: 0xffffff, r: r * 1.1, sp: 0.1, up: 1.7, size: 0.1, life: 0.9, flat: true });
    if (A.has('hex')) V.p(x, y + h, z, { n: 2, c: 0xa05ae0, c2: 0x5a2a90, r: r * 0.8, sp: 0.2, grav: -2.4, size: 0.13, life: 0.8 });
    if (A.has('stun')) for (let i = 0; i < 3; i++) { const a = t * 4 + i * 2.094; V.p(x + Math.cos(a) * 0.38, y + h * 1.06, z + Math.sin(a) * 0.38, { c: 0xffe27a, size: 0.17, life: 0.16, sp: 0, shape: 5 }); }
    if (A.has('shield')) { const a = t * 2.6; for (const q of [0, 3.14]) V.p(x + Math.cos(a + q) * r * 1.5, y + h * (0.5 + 0.35 * Math.sin(t * 1.7 + q)), z + Math.sin(a + q) * r * 1.5, { c: 0x8fe0ff, size: 0.2, life: 0.5, sp: 0.1, shape: 5 }); }
    if (A.has('taunt')) V.p(x, y + h * 1.15, z, { c: 0xffb040, size: 0.24, life: 0.3, sp: 0.1, shape: 5 });
  }
}

/** The movements people make with what they are holding, for a blow close up. */
const SWING: Record<string, string[]> = { sword: ['slashR', 'slashL', 'over', 'thrust'], greatsword: ['over', 'slashR', 'spin'], daggers: ['slashR', 'slashL', 'thrust', 'spin'], spear: ['thrust', 'slashR', 'over'], hammer: ['over', 'slashR', 'spin'], scythe: ['slashR', 'slashL', 'spin'], gauntlets: ['punchR', 'punchL', 'kick', 'upper'], staff: ['slashR', 'over', 'thrust'], bow: ['kick', 'slashL'], none: ['punchR', 'kick', 'punchL', 'upper'] };

export class BattleStage extends Studio {
  cast = new Map<string, Battler>(); /** 1 is as it was meant, 2 is twice as fast. */ speed = 1; /** Parts of the picture covered by other things, from 0 to 1: the camera keeps the fight out of them. */ inset = { top: 0, right: 0, bottom: 0, left: 0 };
  private want = { at: v().set(0, 1.2, 0), yaw: 0.16, pitch: 0.2, dist: 13, rate: 2.4 }; private gone = false; private halo: THREE.Mesh; private cross: THREE.Mesh; private turnOf = ''; private aimAt = '';
  constructor(canvas: HTMLCanvasElement, public b: BattleOptions = {}) {
    super(canvas, { ...b, land: b.place && arena(b.place) }); this.camera.fov = 36; const ring = (r0: number, r1: number, c: number, n = 40) => { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, n).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.85, depthWrite: false, toneMapped: false })); m.renderOrder = 2; m.visible = false; this.scene.add(m); return m; };
    this.halo = ring(0.86, 1, 0x7ef2ff); this.cross = ring(0.8, 1, 0xff5a6e, 4);
  }
  async load(tell?: (k: number) => void | Promise<void>) { await super.load(tell); if (this.terrain) this.terrain.radius = 110; if (this.env) { this.env.time = this.b.time ?? 0.42; this.env.dayLen = Infinity; this.env.moon = this.b.moon ?? 1; } this.wide(1000); return this; }

  /* ---------- Who is there ---------- */
  get(id: string) { return this.cast.get(id); }
  private side(s: 0 | 1) { return [...this.cast.values()].filter(f => f.side === s && !(s === 1 && f.down)); }
  /** Gives everybody a place: two staggered rows a side, the large ones behind. */
  private places() {
    for (const s of [0, 1] as const) { const F = this.side(s), big = F.find(f => f.boss || f.rig.scale > 1.9), rest = F.filter(f => f !== big), k = s ? 1 : -1; if (big) big.home.set(k * (3.3 + big.girth * 0.5), 0, rest.length ? -1 : 0);
      if (big) { rest.forEach((f, i) => f.home.set(k * (2.5 + (i % 2) * (big.girth > 1.2 ? -0.6 : 1.2)), 0, (i % 2 ? -1 : 1) * (2.5 + Math.floor(i / 2) * 1.5))); continue; }
      // Each takes as much room as it is broad, so that nobody stands inside somebody else.
      const gap = rest.slice(1).map((f, i) => clamp((f.girth + rest[i].girth) * 1.15 + 0.7, 2, 3.4)), all = gap.reduce((a, b) => a + b, 0), fit = Math.min(1, 7 / (all || 1)); let z = -all / 2;
      rest.forEach((f, i) => { const m = rest.length, q = all ? z / all : 0; f.home.set(k * (2.45 + Math.max(0, f.girth - 0.6) * 0.8 + (m > 2 && i % 2 ? 1.8 : 0) + q * (m > 2 && !s ? -0.2 : 1.1)), 0, z * fit); z += gap[i] ?? 0; }); }
    for (const f of this.cast.values()) f.home.y = this.groundAt(f.home.x, f.home.z);
  }
  /** Brings fighters in. They come running unless they are to rise out of the ground. */
  enter(F: Fighter[], how: 'run' | 'rise' | 'there' = 'run') {
    const all = F.map(s => { const old = this.cast.get(s.id); if (old) this.leave(s.id); const f = new Battler(this, s); this.cast.set(s.id, f); this.fighters.push(f); this.player ??= f; return f; }); this.places(); this.wide(this.cast.size === all.length ? 1000 : 2.4);
    return Promise.all([...[...this.cast.values()].filter(f => !all.includes(f) && !f.down).map(f => this.go(f, f.home, 0.5)), ...all.map(async (f, i) => {
      f.yaw = f.front; if (how === 'there') { f.pos.copy(f.home); return; } const big = f.boss || f.rig.scale > 1.9;
      if (how === 'rise' || big) { f.pos.copy(f.home); f.rig.u.uDis.value = 1; await this.wait(i * 0.12); const { x, y, z } = f.home; this.vfx.ring('shadow', x, y, z, f.girth * 2.4, 0.9); this.vfx.pillar(f.el === 'physical' ? 'shadow' : f.el, x, y, z, f.girth * 1.3, f.rig.height * 1.6, 0.9); this.tick(0.7, () => { f.rig.u.uDis.value = Math.max(0, f.rig.u.uDis.value - 0.03 * this.dts); this.vfx.el('shadow', x, y + f.rig.height * 0.4, z, 2, { r: f.girth, up: 2 }); }, () => { f.rig.u.uDis.value = 0; }); await this.wait(0.55); f.do(f.rig.human ? 'power' : 'castUp', 0.35, 0.9); if (big) { this.vfx.quake(0.5, x, z); this.sfx('roar', f.pos); } await this.wait(0.7); return; }
      f.pos.set(f.home.x + (f.side ? 7 : -7), f.home.y, f.home.z + 0.6); await this.wait(i * 0.1); await this.go(f, f.home, 0.75);
    })]).then(() => {});
  }
  /** Takes somebody off the stage at once. */
  leave(id: string) { const f = this.cast.get(id); if (f) { this.cast.delete(id); this.remove(f); } }
  /** Whose turn it is, and who is being looked at. Empty for nobody. */
  point(turn: string, target = '') { this.turnOf = turn; this.aimAt = target; }

  /* ---------- Time ---------- */
  private dts = 1;
  /** Seconds on the stage, which are shorter when `speed` is higher. */
  wait(t: number) { return new Promise<void>(ok => (this.gone ? ok() : this.later(t, ok))); }
  step(rdt: number) { this.dts = rdt * 60; let n = Math.max(1, Math.ceil(this.speed)), d = (rdt * this.speed) / n; for (; n > 0; n--) super.step(d); this.marks(rdt); }
  private marks(dt: number) { const on = (m: THREE.Mesh, id: string, k: number) => { const f = this.cast.get(id); m.visible = !!f && !f.down; if (!f) return; const r = f.girth * k * (1 + Math.sin(this.time * 4) * 0.04); m.position.set(f.pos.x, this.groundAt(f.pos.x, f.pos.z) + 0.06, f.pos.z); m.scale.set(r, 1, r); m.rotation.y += dt * 0.9; }; on(this.halo, this.turnOf, 1.5); on(this.cross, this.aimAt, 1.75); }
  /** Moves somebody from where they are to somewhere else. `hop` is how high they jump on the way. */
  private go(f: Battler, to: THREE.Vector3, t: number, o: { hop?: number; back?: boolean; ease?: (k: number) => number } = {}) {
    const from = f.pos.clone(), E = o.ease ?? easeIO, d = Math.hypot(to.x - from.x, to.z - from.z), yaw = Math.atan2(to.x - from.x, to.z - from.z); let k = 0; if (d < 0.05 && !o.hop) return Promise.resolve();
    return new Promise<void>(ok => this.tick(t, dt => { k = Math.min(1, k + dt / t); const e = E(k); f.pos.lerpVectors(from, to, e); f.pos.y = this.groundAt(f.pos.x, f.pos.z) + (o.hop ?? 0) * 4 * k * (1 - k); if (!o.back) f.yaw += angDiff(f.yaw, k < 0.86 ? yaw : f.front) * damp(16, dt); else f.yaw += angDiff(f.yaw, f.front) * damp(12, dt); }, () => { f.pos.copy(to); f.pos.y = this.groundAt(to.x, to.z); ok(); }));
  }
  private async back(f: Battler) { if (f.down || f.pos.distanceTo(f.home) < 0.06) { f.yaw = f.front; return; } await this.go(f, f.home, 0.34, { hop: 0.55, back: true }); f.yaw = f.front; }

  /* ---------- The camera ---------- */
  /** Everybody in the picture. */
  wide(rate = 2.4) { const W = this.want; W.rate = rate; W.at.set(0, 1.25, 0); W.yaw = 0.14; W.pitch = 0.2; let hw = 3.6, top = 2.2; for (const f of this.cast.values()) if (!(f.side && f.down)) { hw = Math.max(hw, Math.abs(f.home.x) + f.girth * (f.rig.human ? 0.8 : 1.3) + 0.3); top = Math.max(top, f.rig.height * 1.1); } W.at.y = this.groundAt(0, 0) + top * 0.4; W.dist = this.fitDist(hw, top * 0.5 + 0.85) + 1.2; }
  private fitDist(hw: number, hh: number) { const I = this.inset, t = Math.tan((this.camera.fov * Math.PI) / 360), w = Math.max(0.3, 1 - I.left - I.right), h = Math.max(0.3, 1 - I.top - I.bottom); return Math.max(hw / (t * this.camera.aspect * w), hh / (t * h)); }
  /** Closer to one of them, or to the space between two. */
  private near(a: Battler, b: Battler | null, k: number, yaw: number, pitch = 0.16, rate = 4) { if (this.b.still) return; const W = this.want; W.rate = rate; _a.copy(a.home); if (b) _a.lerp(b.home, 0.62); const h = Math.max(a.rig.height, b?.rig.height ?? 0); W.at.set(_a.x * 0.8, this.groundAt(0, 0) + h * 0.5, _a.z * 0.6); W.yaw = yaw; W.pitch = pitch; W.dist = Math.max(5, this.fitDist((b ? 3.4 : 2.1) + h * 0.35, h * 0.72) * k); }
  protected aim(rdt: number) { const W = this.want, V = this.view, k = damp(W.rate * Math.sqrt(this.speed), rdt); V.at.lerp(W.at, k); V.yaw = lerp(V.yaw, W.yaw + Math.sin(this.time * 0.17) * (this.b.still ? 0 : 0.035), k); V.pitch = lerp(V.pitch, W.pitch, k); V.dist = lerp(V.dist, W.dist, k); if (this.b.still) this.vfx.shake = 0; super.aim(rdt); }
  size() { super.size(); const c = this.canvas, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight, I = this.inset; if (I) this.camera.setViewOffset(w, h, ((I.right - I.left) / 2) * w, ((I.bottom - I.top) / 2) * h, w, h); }
  /** Where somebody is on the page, in points from the corner of the canvas: `at` 0 is the feet, and 1 the top of the head. */
  project(id: string, at = 1) { const f = this.cast.get(id); if (!f) return null; _b.copy(f.pos); _b.y += f.rig.height * at; _b.project(this.camera); const c = this.canvas; return { x: ((_b.x + 1) / 2) * c.clientWidth, y: ((1 - _b.y) / 2) * c.clientHeight, behind: _b.z > 1 }; }
  /** Who is under a point of the canvas. */
  pick(x: number, y: number, side?: 0 | 1) { let best = '', bd = 1e9; for (const [id, f] of this.cast) { if (f.down || (side !== undefined && f.side !== side)) continue; const a = this.project(id, 0)!, b = this.project(id, 1)!, h = Math.max(50, a.y - b.y), dx = Math.abs(x - (a.x + b.x) / 2) / (h * 0.45), dy = Math.abs(y - (a.y + b.y) / 2) / (h * 0.62), d = Math.max(dx, dy); if (d < 1 && d < bd) { bd = d; best = id; } } return best; }

  /* ---------- What happens ---------- */
  private land(B: Beat, i: number, a: Battler, k = 1, type: 'melee' | 'magic' = 'magic') {
    const h = B.hits![i], t = this.cast.get(h.to); if (!t) return; const el = B.el ?? a.el, P0 = B.power ?? 1, hard = !!h.crit || P0 > 1.3, dir = _a.copy(t.pos).sub(a.pos).setY(0).normalize().clone(); if (!dir.lengthSq()) dir.set(t.side ? 1 : -1, 0, 0);
    if (h.miss) { const to = t.home.clone().addScaledVector(dir, 0.5); to.z += t.home.z > 0 ? 1.1 : -1.1; t.do('dash', 0.1, 0.4); void this.go(t, to, 0.2, { back: true, ease: easeO }).then(() => this.wait(0.15)).then(() => this.back(t)); this.sfx('miss', t.pos); B.onHit?.(h, i); return; }
    const c = t.chest.clone(); this.vfx.hit(el, c, (h.crit ? 1.9 : 1.15) * k, h.crit); if (hard) { this.vfx.light(EL[el].c, c.x, c.y, c.z, 14, 0.3); this.vfx.quake(h.crit ? 0.32 : 0.2, c.x, c.z); if (!this.b.still) this.slow(0.25, 0.07); }
    if (h.block || t.auras.has('shield')) { const r = Math.max(t.girth * 1.5, t.rig.height * 0.56), s = this.vfx.shell('frost', r, 0.4); s.m.position.set(t.pos.x, t.pos.y + t.rig.height * 0.5, t.pos.z); }
    if (!t.down) { const back = h.block ? 0.12 : hard ? 0.55 : 0.28; if (h.block && t.rig.human) t.do('parry', 0.06, 0.4, { tag: 'hit' }); else t.do(reaction(a, t, { m: 1, el, type: type === 'melee' ? 'melee' : 'magic', heavy: hard } as any, a.pos, hard), 0.08, hard ? 0.8 : 0.42, { tag: hard ? 'stagger' : 'hit' }); t.rig.kick(-back, 0); const to = t.home.clone().addScaledVector(dir, back / Math.max(1, t.rig.scale)); void this.go(t, to, 0.09, { back: true, ease: easeO }).then(() => (t.down ? undefined : this.go(t, t.home, 0.3, { back: true }))); }
    this.flash(t, el); this.sfx(h.crit ? 'crit' : 'hit', t.pos); B.onHit?.(h, i);
  }
  private flash(t: Battler, el: Element) { const c = new THREE.Color(EL[el].hot), u = t.rig.u.uFlash; let k = 1; this.tick(0.16, dt => { k -= dt / 0.16; u.value.copy(c).multiplyScalar(Math.max(0, k) * 0.7); }, () => u.value.setRGB(0, 0, 0)); }
  /** A thing that flies from one to another and then does something. */
  private fly(el: Element, shape: string, from: THREE.Vector3, to: () => THREE.Vector3, t: number, o: { size?: number; arc?: number; mesh?: THREE.Mesh; trail?: number } = {}) {
    const m = o.mesh ?? shotMesh(shape, el), a = from.clone(), last = a.clone(); m.scale.setScalar(o.size ?? 1); m.position.copy(a); this.scene.add(m); let k = 0;
    return new Promise<void>(ok => this.tick(t, dt => { k = Math.min(1, k + dt / t); const b = to(); m.position.lerpVectors(a, b, k); m.position.y += (o.arc ?? 0) * 4 * k * (1 - k); if (m.position.distanceToSquared(last) > 1e-6) { _b.copy(m.position).multiplyScalar(2).sub(last); m.up.copy(UP); m.lookAt(_b); } last.copy(m.position); if (o.trail !== 0) this.vfx.el(el, m.position.x, m.position.y, m.position.z, o.trail ?? 2, { sp: 0.5, size: 0.24 * (o.size ?? 1), life: 0.35 }); }, () => { m.removeFromParent(); ok(); }));
  }
  private hand(f: Battler) { return f.rig.markPos(v()); }
  private swing(a: Battler, i: number, big: boolean) { const S = SWING[a.rig.wt] ?? SWING.none; return big ? (S.includes('over') ? 'over' : S[S.length - 1]) : S[i % S.length]; }
  private mouth(a: Battler) { return a.rig.human ? this.hand(a) : a.rig.handPos(v()); }

  /** Plays one thing that happens, from the first step to the last. */
  async play(B: Beat): Promise<void> {
    const a = this.cast.get(B.by); if (!a) { B.hits?.forEach((h, i) => B.onHit?.(h, i)); return; } const H = B.hits ?? [], el = B.el ?? a.el, pw = B.power ?? 1, big = pw > 1.3, T = [...new Set(H.map(h => h.to))].map(id => this.cast.get(id)).filter((t): t is Battler => !!t), t0 = T[0], V = this.vfx, human = a.rig.human; let done = 0; const hit = (k = 1, type: 'melee' | 'magic' = 'magic') => { if (done < H.length) this.land(B, done++, a, k, type); }, all = async (gap: number, k = 1) => { while (done < H.length) { hit(k); if (gap) await this.wait(gap); } };
    const mid = T.reduce((q, t) => q.add(t.pos), v()).multiplyScalar(1 / Math.max(1, T.length)), face = (t?: Battler) => { if (t && t !== a) a.yaw = Math.atan2(t.pos.x - a.pos.x, t.pos.z - a.pos.z); }, yaw = a.side ? -0.22 : 0.4;
    /** The moment of a call: power drawn in, then let go. */
    const call = async (clip: string, w = 0.5, dur = 1.05) => { if (big) this.near(a, null, 1, a.side ? -0.5 : 0.65, 0.1, 5); a.do(clip, w, dur); const q = a.pos; V.el(el, q.x, q.y + a.rig.height * 0.6, q.z, big ? 26 : 12, { inward: true, r: 1.3 + a.girth, life: w * 0.9, size: 0.22 }); V.ring(el, q.x, q.y, q.z, a.girth * 2.2 + (big ? 1 : 0), w + 0.3); this.sfx('cast', a.pos); await this.wait(w); B.onCast?.(); };
    if (T.length && !(a.side === t0.side) && !big) this.near(a, T.length > 1 ? null : t0, T.length > 1 ? 1.5 : 1.02, yaw, 0.18, 3);
    switch (B.form) {
      case 'melee': case 'flurry': case 'slam': {
        if (!t0) break; this.near(a, t0, big ? 0.86 : 0.98, yaw, 0.15, 4); const groups = H.length, reach = a.girth * 0.7 + t0.girth + (a.rig.wt === 'spear' || a.rig.wt === 'greatsword' ? 1.15 : a.rig.wt === 'none' ? 0.55 : 0.85), stand = (t: Battler) => { const d = a.home.clone().sub(t.home).setY(0).normalize(); return t.home.clone().addScaledVector(d, t.girth + reach - t0.girth); };
        if (big) { V.el(el, a.pos.x, a.pos.y + a.rig.height * 0.5, a.pos.z, 18, { inward: true, r: 1.7, life: 0.35 }); a.do(human ? 'power' : 'castUp', 0.2, 0.4); await this.wait(0.34); } if (B.form === 'slam') { const clip = B.clip ?? (human ? 'over' : 'slashR'); a.do(clip, 0.52, 1.05, { trail: true }); this.sfx('leap', a.pos); await this.go(a, stand(t0), 0.5, { hop: 1.9, ease: k => k }); B.onCast?.(); const p = t0.pos; V.ring(el, p.x, p.y, p.z, 2.6 * pw); V.boom(el, p.x, p.y, p.z, 1.7 * pw); V.quake(0.42, p.x, p.z); while (done < H.length) { hit(1.2, 'melee'); if (done < H.length) await this.wait(0.12); } await this.wait(0.42); await this.back(a); break; }
        await this.go(a, stand(t0), clamp(a.pos.distanceTo(t0.pos) / 17, 0.26, 0.46)); B.onCast?.(); let cur = t0;
        for (let i = 0; i < groups; i++) { const t = this.cast.get(H[i].to) ?? cur; if (t !== cur) { cur = t; await this.go(a, stand(t), 0.2); } face(t); const last = i === groups - 1, fast = groups > 1, w = fast ? (last ? 0.2 : 0.13) : big ? 0.34 : 0.27, clip = B.clip ?? this.swing(a, i, big && last), e = el; a.do(clip, w, w + (last ? 0.42 : 0.12), { trail: true }); await this.wait(w); const c = a.pos; V.arc(e, c.x, c.y + a.rig.height * 0.58, c.z, a.yaw, 1.5 * Math.max(1, a.rig.scale * 0.9) * (big ? 1.35 : 1), i % 2 ? -0.5 : 0.45, !!(i % 2), 0.22); hit(big && last ? 1.3 : 1, 'melee'); if (!last) await this.wait(0.05); }
        await this.wait(0.34); await this.back(a); break;
      }
      case 'shot': case 'volley': case 'cast': {
        if (!t0) break; face(t0); const bow = a.rig.wt === 'bow', n = H.length, shape = bow ? 'arrow' : el === 'physical' ? 'blade' : 'orb', throws = B.clip ?? (bow ? 'shoot' : a.rig.wt === 'daggers' ? 'slashR' : 'castF'); if (B.form === 'cast') await call(throws, big ? 0.6 : 0.42, 0.95); const fl: Promise<void>[] = [];
        for (let i = 0; i < n; i++) { const t = this.cast.get(H[i].to)!; if (!t) { hit(); continue; } if (B.form !== 'cast') { const w = i ? 0.1 : 0.3; if (!i || i % 2 === 0) a.do(throws, w, w + 0.36); await this.wait(w); if (!i) B.onCast?.(); } const from = this.mouth(a); V.el(el, from.x, from.y, from.z, 6, { sp: 2.5 }); const d = from.distanceTo(t.pos); fl.push(this.fly(el, shape, from, () => t.chest.clone(), clamp(d / 24, 0.16, 0.42), { size: (big ? 1.9 : B.form === 'cast' ? 1.25 : 1) * (bow ? 1 : 1), trail: big ? 5 : 2, arc: n > 1 && !bow ? 0.5 + (i % 3) * 0.35 : 0 }).then(() => { hit(big ? 1.5 : 1); if (big) V.boom(el, t.pos.x, t.pos.y, t.pos.z, 2.2); })); if (B.form === 'cast' && i < n - 1) await this.wait(0.09); }
        await Promise.all(fl); await this.wait(0.38); break;
      }
      case 'beam': { if (!t0) break; face(t0); await call(B.clip ?? 'chan', 0.55, 1.5); this.near(a, t0, 1.05, yaw + 0.2, 0.14, 6); const from = this.mouth(a), to = t0.chest.clone(), d = to.clone().sub(from), y = Math.atan2(d.x, d.z), p = Math.atan2(d.y, Math.hypot(d.x, d.z)), len = d.length() + (T.length > 1 ? 6 : 0.4); V.beam(el, from, y, p, len, 0.34 * pw, 0.75); V.light(EL[el].c, to.x, to.y, to.z, 24, 0.7); const gap = 0.6 / Math.max(1, H.length); await all(gap, 1.2); await this.wait(0.35); break; }
      case 'nova': { if (big) await call(B.clip ?? 'power', 0.5, 1.1); else { a.do(B.clip ?? (human && a.rig.wt !== 'staff' ? 'spin' : 'castG'), 0.3, 0.9, { trail: true }); await this.wait(0.3); B.onCast?.(); } this.wide(5); const q = a.pos; V.ring(el, q.x, q.y, q.z, 3, 0.4); const w = v().copy(mid), from = q.clone(); let k = 0; await new Promise<void>(ok => this.tick(0.3, dt => { k += dt / 0.3; const e = from.clone().lerp(w, Math.min(1, k)); V.el(el, e.x, this.groundAt(e.x, e.z) + 0.4, e.z, 8, { r: 1.6, flat: true, up: 2.5, sp: 2 }); }, ok)); V.boom(el, mid.x, this.groundAt(mid.x, mid.z), mid.z, 3.4 * pw); await all(0.05, 1.2); await this.wait(0.5); break; }
      case 'rain': { await call(B.clip ?? 'castUp', big ? 0.65 : 0.5, 1.3); this.wide(4); const n = Math.max(H.length, big ? 12 : 7), fl: Promise<void>[] = []; for (let i = 0; i < n; i++) { const t = T[i % Math.max(1, T.length)]; if (!t) break; const own = i >= n - H.length, h = own ? this.cast.get(H[i - (n - H.length)].to) ?? t : t, off = own ? v() : v().set((Math.random() - 0.5) * 3.4, 0, (Math.random() - 0.5) * 3.4), to = h.pos.clone().add(off), from = to.clone().add(v().set(a.side ? 4 : -4, 11, -2)); fl.push(this.fly(el, el === 'physical' ? 'arrow' : el === 'frost' ? 'shard' : 'orb', from, () => to, 0.34, { size: own ? 1.6 * pw : 1, trail: 3 }).then(() => { V.boom(el, to.x, this.groundAt(to.x, to.z), to.z, own ? 1.6 : 0.9); if (own) hit(1.2); })); await this.wait(0.06); } await Promise.all(fl); await this.wait(0.45); break; }
      case 'pillars': { await call(B.clip ?? 'castUp', big ? 0.65 : 0.5, 1.2); this.wide(4); for (const t of T) { V.zone(el, t.pos.x, t.pos.z, t.girth * 2, 0.9); } await this.wait(0.28); for (const t of T) { const { x, y, z } = t.pos; V.pillar(el, x, y, z, t.girth * 1.5 * pw, 9, 0.8); V.el(el, x, y + 1, z, 22, { r: t.girth, up: 7, sp: 2 }); V.light(EL[el].c, x, y + 2, z, 22, 0.5); } V.quake(0.3, mid.x, mid.z); await all(0.06, 1.2); await this.wait(0.55); break; }
      case 'spikes': { this.later(0.2, () => this.wide(7)); await call(B.clip ?? 'castG', 0.5, 1.1); for (const t of T) V.spikes(el, t.pos.x, t.pos.z, t.girth + 0.9 * pw, Math.round(8 * pw), 1.9 * pw * Math.max(1, t.rig.scale * 0.7)); V.quake(0.32, mid.x, mid.z); await all(0.06, 1.1); await this.wait(0.6); break; }
      case 'wave': { await call(B.clip ?? (human && a.rig.wt !== 'staff' ? 'slashL' : 'castF'), 0.42, 0.95); this.wide(4); const from = a.pos.clone(), to = from.clone().lerp(mid, 1.5), y = Math.atan2(mid.x - from.x, mid.z - from.z); let k = 0; await new Promise<void>(ok => this.tick(0.5, dt => { k += dt / 0.5; const e = from.clone().lerp(to, Math.min(1, k)), sx = Math.cos(y), sz = -Math.sin(y); for (let i = -3; i < 4; i++) { const x = e.x + sx * i * 0.95, z = e.z + sz * i * 0.95; V.el(el, x, this.groundAt(x, z) + 0.3, z, 2, { up: 4.5, sp: 1.6, size: 0.42 }); } if (k > 0.1 && Math.random() < 0.5) V.arc(el, e.x, e.y + 0.9, e.z, y, 2.6, 0, false, 0.2, 0.7); while (done < H.length && k > 0.45 + done * 0.06) hit(1.15); }, ok)); await all(0); await this.wait(0.4); break; }
      case 'chain': { this.later(0.15, () => this.wide(7)); await call(B.clip ?? 'castF', 0.45, 1); let from = this.mouth(a); for (let i = 0; i < H.length; i++) { const t = this.cast.get(H[i].to); if (!t) { hit(); continue; } const to = t.chest.clone(); for (let q = 0; q < 2; q++) V.bolt(el, from, to, 0.16 * pw, 0.26, 3); V.light(EL[el].c, to.x, to.y, to.z, 20, 0.25); hit(1.2); from = to; await this.wait(0.13); } await this.wait(0.4); break; }
      case 'drain': { if (!t0) break; face(t0); this.later(0.15, () => this.wide(7)); await call(B.clip ?? 'castF', 0.45, 1.2); await all(0.1, 1.2); for (let i = 0; i < 7; i++) void this.fly(el, 'orb', t0.chest.clone().add(v().set(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5)), () => a.chest.clone(), 0.42 + i * 0.03, { size: 0.5, arc: 0.3 + Math.random() * 0.8, trail: 1 }); await this.wait(0.6); this.heal(a); break; }
      case 'ward': { await call(B.clip ?? (a.weapon?.shield !== undefined ? 'parry' : 'castUp'), 0.4, 0.95); for (const t of T.length ? T : [a]) { const s = V.shell(el === 'physical' ? 'frost' : el, Math.max(t.girth * 1.6, t.rig.height * 0.62), 1); s.m.position.set(t.pos.x, t.pos.y + t.rig.height * 0.5, t.pos.z); V.ring(el, t.pos.x, t.pos.y, t.pos.z, t.girth * 2.2); } this.sfx('ward', a.pos); await all(0.08); await this.wait(0.5); break; }
      case 'boon': case 'haste': { await call(B.clip ?? (human ? 'power' : 'castUp'), 0.42, 1); for (const t of T.length ? T : [a]) { const { x, y, z } = t.pos; V.pillar(B.form === 'haste' ? 'wind' : el === 'physical' ? 'radiant' : el, x, y, z, t.girth * 1.2, t.rig.height * 1.5, 0.7); V.p(x, y + 0.2, z, { n: 20, c: 0xffe08a, c2: 0xffffff, r: t.girth, flat: true, up: 4.5, sp: 0.6, size: 0.17, life: 0.8 }); if (t !== a) t.do(t.rig.human ? 'parry' : 'castUp', 0.2, 0.6); } await all(0.06); await this.wait(0.45); break; }
      case 'hex': { await call(B.clip ?? 'castF', 0.45, 1); for (const t of T) { V.zone('shadow', t.pos.x, t.pos.z, t.girth * 2, 1); V.p(t.pos.x, t.pos.y + t.rig.height * 1.3, t.pos.z, { n: 18, c: 0xa05ae0, c2: 0x4a2080, r: t.girth, sp: 0.5, grav: -6, size: 0.2, life: 0.7 }); t.do('hitDread', 0.1, 0.6, { tag: 'hit' }); } await all(0.05); await this.wait(0.45); break; }
      case 'mend': { await call(B.clip ?? (human ? (T.length > 1 || big ? 'castUp' : 'pray') : 'castUp'), 0.5, 1.15); for (const t of T.length ? T : [a]) { const { x, y, z } = t.pos; if (t !== a) { const f = this.mouth(a); void this.fly('radiant', 'orb', f, () => t.chest.clone(), 0.28, { size: 0.7, arc: 1.1 }); } V.ring('radiant', x, y, z, t.girth * 2.1, 0.7); V.p(x, y + 0.2, z, { n: 22, c: 0x8affb0, c2: 0xfff6c0, r: t.girth * 1.1, up: 2.6, sp: 0.5, size: 0.19, life: 1, shape: 5 }); } await this.wait(0.22); this.sfx('heal', a.pos); await all(0.07); await this.wait(0.45); break; }
      case 'revive': { await call(B.clip ?? (human ? 'pray' : 'castUp'), 0.55, 1.5); for (const t of T) { this.near(t, null, 1.1, 0.5, 0.18, 4); const { x, y, z } = t.pos; V.pillar('radiant', x, y, z, t.girth * 1.7, 9, 1.2); V.light(0xfff0b0, x, y + 2, z, 26, 1); V.p(x, y + 4, z, { n: 26, c: 0xffffff, c2: 0xffe9a0, r: 1.4, grav: -1.5, sp: 0.6, size: 0.2, life: 1.3 }); } await this.wait(0.45); for (const t of T) this.rise(t.spec.id); await all(0.1); await this.wait(0.8); break; }
      case 'item': {
        const tint = B.tint ?? 0xff5a6e, t = t0 ?? a; if (t === a || !human) this.near(a, null, 1, a.side ? -0.5 : 0.6, 0.12, 5); const m = bottle(tint); m.scale.setScalar(a.rig.scale); this.scene.add(m); const keep = (s: number, tip: boolean) => this.tick(s, () => { a.rig.handPos(m.position); m.position.y += 0.05 * a.rig.scale; m.rotation.set(tip ? 0 : 0.1, a.yaw, 0); if (tip) m.rotateX(-2); });
        if (!human) { m.removeFromParent(); await call('castUp', 0.4, 0.9); } else { keep(0.62, false); a.do('raise', 0.34, 0.75); await this.wait(0.3); V.p(m.position.x, m.position.y, m.position.z, { c: 0xffffff, shape: 5, size: 1.1, life: 0.3, sp: 0 }); this.sfx('item', a.pos); await this.wait(0.32); B.onCast?.(); if (t === a) { keep(0.72, true); a.do('drink', 0.3, 0.85); await this.wait(0.66); m.removeFromParent(); } else { face(t); keep(0.3, false); a.do('toss', 0.3, 0.72); await this.wait(0.3); this.scene.remove(m); await this.fly('radiant', 'orb', m.position.clone(), () => t.chest.clone(), 0.42, { mesh: bottle(tint), arc: 1.3, trail: 1 }); } } m.removeFromParent();
        const { x, y, z } = t.pos; V.ring('radiant', x, y, z, t.girth * 2); V.p(x, y + 0.3, z, { n: 26, c: tint, c2: 0xffffff, r: t.girth, up: 2.8, sp: 0.6, size: 0.19, life: 0.95, shape: 5 }); V.light(tint, x, y + 1.3, z, 12, 0.5); this.sfx('heal', t.pos); await all(0.05); await this.wait(0.45); break;
      }
      case 'gather': { this.near(a, null, 1.15, a.side ? -0.45 : 0.5, 0.06, 4); a.do(human ? 'power' : 'castUp', 0.5, 1.1); const { x, y, z } = a.pos; V.el('shadow', x, y + a.rig.height * 0.5, z, 40, { inward: true, r: a.girth + 2.4, life: 0.8, size: 0.34 }); V.ring('shadow', x, y, z, a.girth * 3, 1); this.sfx('charge', a.pos); await this.wait(0.55); V.quake(0.3, x, z); this.aura(B.by, 'gather', true); await all(0); await this.wait(0.55); break; }
      case 'enrage': { this.near(a, null, 1.05, a.side ? -0.4 : 0.5, 0.05, 5); a.do(human ? 'power' : 'castUp', 0.45, 1.2); this.sfx('roar', a.pos); await this.wait(0.42); const { x, y, z } = a.pos; V.boom('fire', x, y, z, 2.6); V.shell('fire', a.rig.height * 0.8, 0.5).m.position.set(x, y + a.rig.height * 0.5, z); V.quake(0.6, x, z); this.aura(B.by, 'enrage', true); await all(0); await this.wait(0.75); break; }
    }
    while (done < H.length) hit(); if (!a.down) a.yaw = a.front; this.wide(); await this.wait(0.08);
  }
  aura(id: string, a: Aura, on: boolean) { this.cast.get(id)?.aura(a, on); }
  /** A little damage from something that was already there: poison, or a burn. */
  async ail(id: string, el: Element = 'venom') { const t = this.cast.get(id); if (!t || t.down) return; this.vfx.el(el, t.pos.x, t.pos.y + t.rig.height * 0.5, t.pos.z, 12, { r: t.girth * 0.7, sp: 1.5, up: 1 }); this.flash(t, el); t.do('hitGut', 0.06, 0.4, { tag: 'hit' }); await this.wait(0.2); }
  /** Somebody goes down. Those on the right fall apart; those on the left lie where they fell. */
  async fall(id: string) {
    const f = this.cast.get(id); if (!f || f.down) return; f.down = true; f.alive = false; f.auras.clear(); f.rig.hold = ''; f.lying = true; f.do('death', 0, 0.85); this.sfx('fall', f.pos); if (f.boss && !this.b.still) { this.near(f, null, 1.1, -0.35, 0.1, 4); this.slow(0.45, 0.5); } await this.wait(f.boss ? 1 : 0.6); this.vfx.quake(0.12 * f.rig.scale, f.pos.x, f.pos.z);
    if (f.side) { const u = f.rig.u.uDis, { x, y, z } = f.pos, T = f.boss ? 1.3 : 0.6; if (f.boss) this.vfx.pillar('radiant', x, y, z, f.girth * 1.4, 10, 1.4); let k = 0; await new Promise<void>(ok => this.tick(T, dt => { k += dt / T; u.value = Math.min(1, k * 1.05); this.vfx.el('shadow', x, y + 0.5, z, 3, { r: f.girth, up: 2.6, sp: 0.8 }); if (Math.random() < 0.4) this.vfx.el('radiant', x, y + 0.5, z, 1, { r: f.girth, up: 3 }); }, ok)); f.rig.group.visible = false; if (f.boss) this.wide(); }
  }
  /** Back on their feet. */
  rise(id: string) { const f = this.cast.get(id); if (!f) return; f.down = false; f.alive = true; f.lying = false; f.act = null; f.rig.clip = ''; f.rig.group.visible = true; f.rig.u.uDis.value = 0; f.pos.copy(f.home); f.yaw = f.front; if (f.rig.human) f.do('parry', 0.25, 0.7); }
  /** The last picture: one side has won. */
  async finish(won: 0 | 1) {
    this.point(''); const W = this.side(won).filter(f => !f.down); if (!W.length) return; const c = W.reduce((q, f) => q.add(f.home), v()).multiplyScalar(1 / W.length); await this.wait(0.15); for (const f of W) { f.armed = false; f.auras.clear(); f.rig.hold = ''; }
    if (!this.b.still) { const K = this.want; K.rate = 2; K.at.set(c.x * 0.82, this.groundAt(0, 0) + 1.15, c.z * 0.5); K.yaw = won ? -0.75 : 0.75; K.pitch = 0.1; K.dist = this.fitDist(3.4, 1.9) + 1; }
    for (const [i, f] of W.entries()) { void this.wait(i * 0.16).then(() => { f.yaw = won ? f.front : 0.75; f.do(f.rig.human ? 'cheer' : 'castUp', 0.3, 1.9); }); } if (!won) for (let i = 0; i < 4; i++) void this.wait(0.3 + i * 0.25).then(() => this.vfx.p(c.x + (Math.random() - 0.5) * 4, 4, c.z + (Math.random() - 0.5) * 3, { n: 22, c: [0x7ef2ff, 0xffd166, 0xff7ab0, 0xffffff][i], r: 0.5, sp: 4, grav: -4, size: 0.16, life: 1.5, shape: 5 })); this.sfx(won ? 'lose' : 'win', c); await this.wait(1.6); for (const f of W) f.auras.clear();
  }
  /** Everybody off, and the camera back: ready for the next fight in the same place. */
  clear() { for (const id of [...this.cast.keys()]) this.leave(id); this.timers = []; this.timeScale = 1; this.point(''); this.wide(1000); }
  dispose() { this.gone = true; for (const m of [this.halo, this.cross]) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } super.dispose(); this.cast.clear(); }
}
