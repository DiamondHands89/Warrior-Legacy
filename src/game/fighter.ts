import * as THREE from 'three';
import { Rig, type Look, type WeaponLook } from './rig';
import { CLIPS } from './moves';
import { Ribbon, EL, type Element } from './vfx';
import { angDiff, clamp, damp } from '../core/util';
import type { EnemyDef, Attack } from '../data/enemies';
import type { Companion } from '../data/people';
import type { ModKey, Mods } from '../data/classes';
import type { Game } from './game';
import type { Kit } from './kit';

export interface Action { clip: string; t: number; dur: number; w: number; ev: { t: number; f: () => void }[]; move?: number; turn?: number; cancel?: number; trail?: boolean; tag?: string; drive?: (dt: number, k: number) => void; end?: () => void; armor?: boolean }
export type Status = 'burn' | 'chill' | 'freeze' | 'shock' | 'poison' | 'bleed' | 'weak' | 'slow' | 'stun';
export interface Buff { id: string; t: number; mods: Mods; el?: Element }

export class Fighter {
  pos = new THREE.Vector3(); vel = new THREE.Vector3(); kb = new THREE.Vector3(); yaw = 0; ground = true; hp = 1; maxHp = 1; ki = 100; stam = 100; lv = 1; atk = 10; r = 0.5; rig: Rig; act: Action | null = null;
  st: Partial<Record<Status, { t: number; d: number; src?: Fighter }>> = {}; chillN = 0; poise = 0; poiseMax = 20; iframe = 0; blocking = false; blockT = 9; /** Seconds since guard was last tapped, how full its deflect window is, and how long an open deflect keeps catching shots. */ tapT = 9; tapW = 1; tapGood = true; flowT = 0; dodgeT = 9; shield = 0; shieldT = 0; buffs: Buff[] = []; cds: Record<string, number> = {}; target: Fighter | null = null; alive = true; deadT = 0; freeze = 0; flash = 0 as number; flashC = new THREE.Color(1, 1, 1); counter = 0; counterM = 0; counterR = 3;
  def?: EnemyDef; comp?: Companion; name = ''; team = 0; home = new THREE.Vector3(); ai: any = {}; tag = ''; speed = 0; moveDir = new THREE.Vector3(); combatT = 0; ribbon?: Ribbon; stepT = 0; phase = 1; hurtShow = 0; wl: WeaponLook | null; drops = true; npc?: any; mul = { hp: 1, atk: 1 }; downT = 0; strafe = 0; back = false; hpLag = 1; elite = false;
  /** A hero's own numbers and Surge. */ kit?: Kit; /** Whom a companion follows. */ lead: Fighter | null = null; /** Whom a shade belongs to. */ real?: Fighter; /** What the machines in a shared fight call this fighter, or −1 outside of one. */ id = -1; /** Belongs to another machine, which decides where it is and what happens to it. */ far = false;
  constructor(public g: Game, public kind: 'player' | 'hero' | 'comp' | 'enemy' | 'npc', look: Look, weapon: WeaponLook | null, trail = true, later = false) {
    this.rig = new Rig(look, later); this.wl = weapon; this.rig.setWeapon(weapon); if (trail && kind !== 'npc') { this.ribbon = new Ribbon(); if (weapon?.glow) this.ribbon.col.set(weapon.glow); }
  }
  get chest() { return _c.copy(this.pos).setY(this.pos.y + this.rig.height * 0.58); }
  get boss() { return !!this.def?.boss || this.tag === 'dboss'; }
  mod(k: ModKey) { let v = 0; for (const b of this.buffs) v += b.mods[k] ?? 0; return v; }
  addStatus(s: Status, t: number, d = 0, src?: Fighter) { if (this.boss && (s === 'freeze' || s === 'stun')) t *= 0.35; const c = this.st[s]; this.st[s] = { t: Math.max(t, c?.t ?? 0), d: Math.max(d, c?.d ?? 0), src }; }
  addBuff(b: Buff) { this.buffs = this.buffs.filter(q => q.id !== b.id); this.buffs.push(b); }
  /** Start an action. `w` is when the blow lands; events fire at absolute seconds. */
  do(clip: string, w: number, dur: number, o: Partial<Action> = {}) { this.act?.end?.(); this.act = { clip, t: 0, dur, w, ev: [], ...o }; this.act.ev.sort((a, b) => a.t - b.t); this.rig.play(clip); return this.act; }
  stop() { this.act?.end?.(); this.act = null; this.rig.clip = ''; }
  face(x: number, z: number, k = 1) { const d = Math.atan2(x - this.pos.x, z - this.pos.z); this.yaw += angDiff(this.yaw, d) * k; }
  /** Somebody another machine moves is seen a moment late, so their arms are taken to be a little longer. */
  dist(o: Fighter) { return Math.hypot(o.pos.x - this.pos.x, o.pos.z - this.pos.z) - o.r - this.r * 0.5 - (this.far ? 0.5 : 0); }
  distP(x: number, z: number) { return Math.hypot(x - this.pos.x, z - this.pos.z); }
  get busy() { return !!this.act; }
  get stunned() { return !!(this.st.freeze || this.st.stun) || this.act?.tag === 'stagger' || this.act?.tag === 'hit'; }
  /** Loses its footing for so long. `v` is how that looks. */
  stagger(t: number, v = 'reelF') { if (!this.alive) return; if (this.kit?.has('anvil')) t *= 0.5; this.g.arena.did(this, { k: 'reel', s: t, v }); this.do(v, t * 0.2, t, { tag: 'stagger' }); this.poise = 0; this.blocking = false; }
  /** How it falls when it falls for good. */ fall = 'death';

  update(dt: number) {
    const g = this.g; if (this.freeze > 0) { this.freeze -= dt; this.shakeRig(); return; }
    this.flash = Math.max(0, this.flash - dt * 6); this.iframe -= dt; this.blockT += dt; this.tapT += dt; this.flowT -= dt; this.dodgeT += dt; this.counter -= dt; if (this.kit) this.kit.riposte -= dt; this.hurtShow -= dt; this.combatT -= dt; for (const k in this.cds) this.cds[k] -= dt; if (this.shieldT > 0 && (this.shieldT -= dt) <= 0) this.shield = 0; this.poise = Math.max(0, this.poise - dt * this.poiseMax * 0.14);
    this.hpLag += (this.hp / this.maxHp - this.hpLag) * damp(this.hurtShow > 3.4 ? 0.5 : 5, dt);
    for (const b of this.buffs) b.t -= dt; this.buffs = this.buffs.filter(b => b.t > 0); let slow = 1;
    for (const k in this.st) { const s = this.st[k as Status]!; s.t -= dt; if (s.d && this.alive) { const n = s.d * dt; this.ai.dot = (this.ai.dot ?? 0) + n; if (this.ai.dot > this.maxHp * 0.012 || s.t <= 0) { g.combat.raw(this, this.ai.dot, k === 'burn' ? 'fire' : k === 'poison' ? 'venom' : 'physical', s.src); this.ai.dot = 0; } } if (s.t <= 0) delete this.st[k as Status]; }
    if (this.st.chill) slow *= 0.62; if (this.st.slow) slow *= 0.5; const frozen = !!this.st.freeze; const el = this.st.freeze ? 'frost' : this.st.burn ? 'fire' : this.st.poison ? 'venom' : this.st.shock ? 'storm' : this.st.chill ? 'frost' : null; if (el && Math.random() < dt * 14) g.vfx.el(el as Element, this.pos.x, this.pos.y + Math.random() * this.rig.height, this.pos.z, 1, { r: this.r, sp: 0.6, size: 0.2 });
    // Action timeline
    const a = this.act; let spd = 1; if (a && !frozen) { spd = (1 + (this.kit?.aspd ?? 0)) * (this.st.chill && a.tag !== 'stagger' ? 0.75 : 1); a.t += dt * spd; while (a.ev.length && a.ev[0].t <= a.t && this.act === a) a.ev.shift()!.f(); if (this.act === a) { a.drive?.(dt * spd, clamp(a.t / a.dur)); this.rig.ct = this.clipTime(a); this.rig.wind = a.w > 0 ? clamp(a.t / a.w) : 0; if (a.t >= a.dur) { const e = a.end; this.act = null; this.rig.clip = ''; e?.(); } } }
    if (!this.alive && this.ai.yield) { this.rig.clip = ''; this.act = null; this.vel.multiplyScalar(Math.exp(-dt * 6)); } else if (!this.alive) { this.deadT += dt; this.rig.clip = this.fall; this.rig.ct = clamp(this.deadT / 0.9); this.vel.multiplyScalar(Math.exp(-dt * 6)); if (this.deadT > 1.1) this.rig.u.uDis.value = clamp((this.deadT - 1.1) / 0.9, 0.01, 1); }
    if (this.st.stun && !this.act && this.alive && !frozen && this.downT <= 0 && !this.npc) this.do('reelHead', 0.2, clamp(this.st.stun.t, 0.5, 2.6), { tag: 'hit' });
    if (this.act?.clip === 'reelHead' && !frozen && Math.random() < dt * 16) { const q = g.time * 5 + (Math.random() < 0.5 ? 0 : Math.PI), r = 0.34 * this.rig.scale; this.rig.head(_a); g.vfx.p(_a.x + Math.cos(q) * r, _a.y + 0.24 * this.rig.scale, _a.z + Math.sin(q) * r, { c: 0xffe27a, shape: 5, size: 0.3 * Math.min(2, this.rig.scale), end: 0.1, sp: 0, life: 0.34 }); }
    // Motion
    if (this.far) g.arena.pull(this, dt); else this.walk(dt, frozen, slow);
    // Presentation
    const sp = Math.hypot(this.vel.x, this.vel.z), R = this.rig; R.group.position.copy(this.pos); R.group.rotation.y = this.yaw; if (!frozen) R.update(dt, { sp, ground: this.ground, combat: this.combatT > 0 || (this.kind === 'enemy' && !!this.target), vy: this.vel.y, vx: this.vel.x, vz: this.vel.z, walk: (this.act?.move ?? 0) > 0.3, feet: true }); R.hold = this.ai.glide ? 'glide' : this.blocking ? 'block' : this.downT > 0 || (this.ai.yield && !this.alive) ? 'down' : this.npc?.hold ?? ''; R.talks = g.voice === this;
    const u = R.u; u.uFlash.value.copy(this.flashC).multiplyScalar(this.flash * (R.scale > 1.6 ? 0.22 : 1)); if (frozen) u.uFlash.value.setRGB(0.12, 0.3, 0.45); else if (this.st.burn) u.uFlash.value.r += 0.12;
    if (this.ribbon) { R.tip(_a, _b); this.ribbon.update(dt, _a, _b, !!(a?.trail && a.t > a.w - 0.13 && a.t < a.w + 0.14) && R.wt !== 'bow' && R.wt !== 'staff'); }
    if ((this.kit || this.kind === 'comp') && this.ground && sp > 2 && !this.act) { this.stepT += sp * dt; if (this.stepT > 2.3) { this.stepT = 0; g.sfx(g.inWater ? 'splash' : g.dungeon ? 'stepstone' : 'step', this.pos, this.kind === 'comp' ? 0.4 : 1); if (sp > 6) g.vfx.p(this.pos.x, this.pos.y + 0.05, this.pos.z, { n: 2, c: 0xc8b898, shape: 3, size: 0.25, end: 2.5, sp: 0.8, life: 0.5, add: false, alpha: 0.25 }); } }
  }
  /** One step of moving about: where the legs want to go, where the last blow is still pushing, and what is in the way. */
  private walk(dt: number, frozen: boolean, slow: number) {
    const g = this.g; const locked = frozen || this.st.stun || !this.alive || (this.act && !this.act.move), k = locked ? 0 : this.act ? this.act.move! : 1, tx = this.moveDir.x * this.speed * k * slow, tz = this.moveDir.z * this.speed * k * slow, ac = damp(this.ground ? 13 : 4, dt); this.vel.x += (tx - this.vel.x) * ac; this.vel.z += (tz - this.vel.z) * ac;
    this.kb.multiplyScalar(Math.exp(-dt * 5)); this.vel.y -= 24 * dt; if (this.ai.hover) this.vel.y = Math.max(this.vel.y, 0); if (this.ai.glide) this.vel.y = Math.max(this.vel.y, -0.85);
    const px = this.pos.x, pz = this.pos.z; this.pos.x += (this.vel.x + this.kb.x) * dt; this.pos.z += (this.vel.z + this.kb.z) * dt; this.pos.y += this.vel.y * dt; g.collide(this, px, pz);
    const gy = g.groundAt(this.pos.x, this.pos.z), was = this.ground; if (this.pos.y <= gy || (was && this.vel.y <= 0 && this.pos.y - gy < 0.55)) { if (!was && this.vel.y < -7) { g.sfx('land', this.pos); g.vfx.p(this.pos.x, gy + 0.1, this.pos.z, { n: 8, c: 0xb8a888, shape: 3, size: 0.4, end: 2, sp: 2, flat: true, add: false, alpha: 0.35 }); } this.pos.y = this.ground ? this.pos.y + (gy - this.pos.y) * damp(26, dt) : gy; if (this.pos.y < gy) this.pos.y = gy; this.vel.y = Math.max(0, this.vel.y); if (this.vel.y < 0.1) this.vel.y = 0; this.ground = true; this.ai.glide = false; if (this.kit) this.kit.jumps = 0; } else this.ground = false;
  }
  private shakeRig() { this.rig.group.position.x = this.pos.x + (Math.random() - 0.5) * 0.07; this.rig.group.position.z = this.pos.z + (Math.random() - 0.5) * 0.07; }
  /** Hold the wind-up pose until just before the blow, so attacks can be read. */
  private clipTime(a: Action) { if (a.tag === 'hit' || a.tag === 'stagger') return clamp(a.t / a.dur); const c = CLIPS[a.clip]; if (!c || a.w <= 0) return clamp(a.t / a.dur); if (a.clip === 'roll' || a.clip === 'dash' || a.clip === 'stagger' || a.clip === 'chan' || a.clip === 'death') return clamp(a.t / a.dur); const k0 = c[0][0], k1 = c[1]?.[0] ?? 0.5, s = Math.min(0.15, a.w * 0.5), t = a.t; if (t < a.w - s) return Math.min(1, t / ((a.w - s) * 0.75)) * k0; if (t < a.w) return k0 + ((t - a.w + s) / s) * (k1 - k0); return k1 + ((t - a.w) / Math.max(0.01, a.dur - a.w)) * (1 - k1); }
  dispose() { this.rig.dispose(); if (this.ribbon) { this.ribbon.m.removeFromParent(); this.ribbon.m.geometry.dispose(); } }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
export type { Attack }; export { EL };
