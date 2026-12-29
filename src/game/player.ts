import * as THREE from 'three';
import type { Fighter } from './fighter';
import type { Game } from './game';
import type { Act } from '../core/input';
import type { WeaponType } from './rig';
import type { Element } from './vfx';
import { SKILL } from '../data/skills';
import { CLASS } from '../data/classes';
import { TAU, angDiff, clamp, damp, lerp } from '../core/util';

interface Move { c: string; w: number; d: number; m: number; r: number; arc: number; lg?: number }
const M = (c: string, w: number, d: number, m: number, r: number, arc: number, lg = 5): Move => ({ c, w, d, m, r, arc, lg });
/** Light combo chains and the heavy attack for each weapon family. */
const COMBO: Record<WeaponType | 'none', { l: Move[]; h: Move; el?: 'class'; shot?: string }> = {
  sword: { l: [M('slashR', 0.2, 0.44, 1, 2.5, 2.2), M('slashL', 0.18, 0.42, 1.05, 2.5, 2.2), M('thrust', 0.2, 0.46, 1.25, 3.1, 1, 8), M('over', 0.28, 0.62, 1.7, 2.7, 1.8)], h: M('spin', 0.4, 0.85, 2.3, 3, TAU) },
  greatsword: { l: [M('slashR', 0.32, 0.68, 1.6, 3.2, 2.5), M('slashL', 0.3, 0.68, 1.7, 3.2, 2.5), M('over', 0.4, 0.86, 2.5, 3.4, 1.7)], h: M('spin', 0.55, 1.1, 3.4, 3.7, TAU) },
  daggers: { l: [M('slashR', 0.12, 0.27, 0.72, 2, 2, 6), M('slashL', 0.11, 0.26, 0.72, 2, 2, 6), M('thrust', 0.12, 0.28, 0.85, 2.4, 1.2, 8), M('slashL', 0.1, 0.24, 0.78, 2, 2, 6), M('spin', 0.2, 0.5, 1.7, 2.5, TAU, 4)], h: M('thrust', 0.32, 0.62, 2.5, 3.2, 1.1, 15) },
  spear: { l: [M('thrust', 0.19, 0.42, 1, 3.5, 0.9, 7), M('slashL', 0.22, 0.46, 1, 3.2, 2.4), M('thrust', 0.17, 0.4, 1.15, 3.6, 0.9, 9), M('spin', 0.32, 0.72, 1.7, 3.4, TAU)], h: M('thrust', 0.42, 0.85, 2.7, 4.4, 1, 17) },
  staff: { l: [M('castF', 0.2, 0.42, 0.85, 0, 0), M('castF', 0.18, 0.4, 0.85, 0, 0), M('castF', 0.26, 0.56, 1.4, 0, 0)], h: M('castG', 0.45, 0.9, 2.3, 3.6, TAU, 0), el: 'class', shot: 'orb' },
  bow: { l: [M('shoot', 0.26, 0.46, 0.95, 0, 0), M('shoot', 0.24, 0.44, 0.95, 0, 0), M('shoot', 0.3, 0.56, 1.35, 0, 0)], h: M('shoot', 0.6, 0.95, 2.6, 0, 0, 0), shot: 'arrow' },
  gauntlets: { l: [M('punchR', 0.13, 0.28, 0.7, 2, 1.6, 7), M('punchL', 0.12, 0.27, 0.7, 2, 1.6, 7), M('kick', 0.17, 0.36, 1, 2.4, 1.6, 8), M('punchR', 0.12, 0.27, 0.75, 2, 1.6, 7), M('upper', 0.2, 0.5, 1.6, 2.3, 1.6, 5)], h: M('kick', 0.34, 0.66, 2.4, 2.8, 1.6, 16) },
  hammer: { l: [M('slashR', 0.34, 0.72, 1.7, 2.9, 2.4), M('slashL', 0.32, 0.72, 1.8, 2.9, 2.4), M('over', 0.44, 0.95, 2.8, 3.1, 1.8)], h: M('over', 0.62, 1.15, 3.8, 3.8, 2) },
  scythe: { l: [M('slashR', 0.27, 0.58, 1.3, 3.3, 2.9), M('slashL', 0.25, 0.56, 1.35, 3.3, 2.9), M('spin', 0.36, 0.78, 1.9, 3.5, TAU)], h: M('over', 0.5, 0.95, 3.1, 3.6, 2.2) },
  none: { l: [M('punchR', 0.15, 0.32, 0.6, 1.9, 1.5), M('punchL', 0.15, 0.32, 0.6, 1.9, 1.5)], h: M('kick', 0.32, 0.65, 1.6, 2.3, 1.6) },
};
const v = new THREE.Vector3(), w2 = new THREE.Vector3();

export class PlayerCtl {
  yaw = Math.PI; pitch = 0.28; dist = 5.4; combo = 0; comboT = 0; buf: { a: Act; t: number } | null = null; camPos = new THREE.Vector3(); look = new THREE.Vector3(); sprintLock = false; lockT = 0; fov = 60; held = 0; private lockHold = 0; shoulder = 0;
  constructor(private g: Game) {}

  update(dt: number) {
    const g = this.g, f = g.player, I = g.input; if (!f.alive) return; this.comboT -= dt; if (this.comboT <= 0 && !f.busy) this.combo = 0;
    for (const a of I.take()) this.onPress(a);
    if (this.buf && (this.buf.t -= dt) <= 0) this.buf = null; if (this.buf && this.can(this.buf.a)) { const a = this.buf.a; this.buf = null; this.exec(a); }
    if (I.down.has('attack') && !f.busy && !this.buf && f.ground) { this.held += dt; if (this.held > 0.1) { this.held = 0; this.exec('attack'); } } else if (!I.down.has('attack')) this.held = 0;
    const wantBlock = I.down.has('block') && !f.busy && f.ground && f.stam > 0 && !f.stunned; if (wantBlock && !f.blocking) { f.blocking = true; f.blockT = 0; } else if (!wantBlock) f.blocking = false;
    // Movement relative to the camera
    const m = Math.hypot(I.mx, I.my), cs = Math.cos(this.yaw), sn = Math.sin(this.yaw); f.moveDir.set(-(I.mx * cs) - I.my * sn, 0, I.mx * sn - I.my * cs); if (m > 0.01) f.moveDir.normalize();
    const spd = 1 + g.d.mod('spd') + f.mod('spd') + (g.surging ? 0.18 : 0), run = I.sprint && m > 0.5 && f.stam > 1 && !f.blocking && !this.sprintLock && f.dodgeT > 0.3; if (f.stam <= 1) this.sprintLock = true; if (f.stam > 25) this.sprintLock = false;
    f.speed = m * (f.blocking ? 2.2 : run ? 8.8 : g.dungeon || g.inCombat ? 5.2 : 5.8) * spd * (g.inWater ? 0.6 : 1); const sprinting = run && f.ground && !f.busy;
    f.ai.stamT = Math.max(0, (f.ai.stamT ?? 0) - dt); if (sprinting) f.stam -= dt * (g.inCombat ? 13 : 5); else if (!f.busy && !f.ai.stamT) f.stam = Math.min(g.d.stam, f.stam + dt * (f.blocking ? 11 : 34) * (1 + g.d.mod('sregen') + f.mod('sregen')));
    f.ki = Math.min(g.d.ki, f.ki + dt * (3 + Math.sqrt(g.d.stat.spi) * 0.42) * (1 + g.d.mod('kregen') + (g.surging ? 1.5 : 0)) * (g.inCombat ? 1 : 2.2));
    // Facing: at the locked foe while fighting, along the stick otherwise
    f.strafe = 0; f.back = false; if (!f.busy) { if (g.lock && !sprinting) { f.face(g.lock.pos.x, g.lock.pos.z, damp(14, dt)); if (m > 0.1) { const r = angDiff(f.yaw, Math.atan2(f.moveDir.x, f.moveDir.z)); f.strafe = Math.sin(r); f.back = Math.cos(r) < -0.4; } } else if (m > 0.1) f.yaw += angDiff(f.yaw, Math.atan2(f.moveDir.x, f.moveDir.z)) * damp(f.ground ? 13 : 5, dt); }
    this.updateLock(dt);
  }
  private onPress(a: Act) {
    const g = this.g; switch (a) {
      case 'menu': g.ui.openMenu(); return; case 'map': g.ui.openMenu('map'); return; case 'interact': g.interact(); return; case 'page': g.s.page ^= 1; g.sfx2('ui'); g.hud.slots(); return; case 'cycle': g.cycleItem(); return; case 'item': g.useItem(g.s.quick); return; case 'surge': g.startSurge(); return; case 'lock': this.toggleLock(); return; case 'next': case 'prev': if (g.lock) this.switchLock(a === 'next' ? 1 : -1); return; case 'party': g.s.flags.standby = !g.s.flags.standby; g.hud.toast(g.s.flags.standby ? 'Companions will hold back' : 'Companions will fight'); return; case 'block': this.tapGuard(); return;
    } if (this.can(a)) this.exec(a); else this.buf = { a, t: a === 'dodge' ? 0.3 : 0.38 };
  }
  private can(a: Act) { const f = this.g.player; if (f.stunned) return false; const act = f.act; if (!act) return true; if (a === 'dodge') return act.tag !== 'dodge' ? act.t > act.w * 0.4 || act.t < 0.12 : act.t > act.dur * 0.75; if (act.tag === 'light' && (a === 'attack' || a === 'heavy' || a[0] === 's')) return act.t > act.w + (act.dur - act.w) * 0.42; if (act.tag === 'dodge' && a === 'attack') return act.t > act.dur * 0.55; return false; }
  /** A tap of guard opens a deflect window that outlives the button press. Mashing narrows it; a good deflect resets it. It also cuts short the tail of a light attack. */
  private tapGuard() { const f = this.g.player, a = f.act; f.tapW = f.tapT < 0.38 && !f.tapGood ? 0.45 : 1; f.tapT = 0; f.tapGood = false; if (a?.tag === 'light' && (a.t > a.w + 0.04 || a.t < a.w * 0.4)) f.stop(); }
  private stam(n: number) { const f = this.g.player; if (f.stam < 4) { this.g.hud.lowStam(); return false; } f.stam = Math.max(0, f.stam - n); f.ai.stamT = 0.55; return true; }

  private exec(a: Act) {
    const g = this.g, f = g.player, I = g.input, m = Math.hypot(I.mx, I.my), set = COMBO[f.rig.wt] ?? COMBO.none;
    if (a === 'jump') { if (f.ground && !f.busy) { f.vel.y = 9.2; f.ground = false; f.blocking = false; g.sfx('jump', f.pos); g.tut('jump'); } return; }
    if (a === 'dodge') {
      if (!this.stam(21)) return; g.tut('dodge'); f.blocking = false; f.ai.perfect = false; const dir = m > 0.2 ? Math.atan2(f.moveDir.x, f.moveDir.z) : f.yaw + Math.PI, back = m <= 0.2, sp = (back ? 8.5 : 12) * (1 + g.d.mod('spd') * 0.5); f.dodgeT = 0; f.iframe = 0.36 * (1 + g.d.mod('dodge')); g.sfx('dodge', f.pos); if (!back || !g.lock) f.yaw = back ? f.yaw : dir;
      f.do(back ? 'dash' : 'roll', 0.05, back ? 0.36 : 0.52, { tag: 'dodge', drive: (_d, k) => { const q = Math.pow(1 - k, 0.7); f.vel.x = Math.sin(dir) * sp * q; f.vel.z = Math.cos(dir) * sp * q; } }); g.vfx.p(f.pos.x, f.pos.y + 0.1, f.pos.z, { n: 7, c: 0xc8b898, shape: 3, size: 0.4, end: 2.5, sp: 2, flat: true, add: false, alpha: 0.3 }); return;
    }
    if (a === 'attack' || a === 'heavy') {
      const heavy = a === 'heavy'; if (heavy ? !this.stam(26) : !this.stam(6)) return; const t = this.soft(set.shot ? 24 : 6.5); if (t) f.face(t.pos.x, t.pos.z); else if (m > 0.2) f.yaw = Math.atan2(f.moveDir.x, f.moveDir.z);
      if (!f.ground && !set.shot) { this.plunge(); return; } const dash = f.dodgeT < 0.75 && !heavy || (Math.hypot(f.vel.x, f.vel.z) > 7.6 && !heavy); let mv = heavy ? set.h : set.l[this.combo % set.l.length]; if (dash && !set.shot) mv = { ...set.l[0], c: 'thrust', w: 0.18, d: 0.45, m: set.l[0].m * 1.35, r: set.l[0].r + 0.8, arc: 1.4, lg: 14 }; const last = !heavy && this.combo % set.l.length === set.l.length - 1; if (!heavy) this.combo++; this.comboT = 1.05;
      const el: Element = set.el ? CLASS[g.s.hero.cls].el : (g.s.equip.weapon?.el ?? 'physical'), lg = mv.lg ?? 0, gap = t ? f.dist(t) : 9, lunge = set.shot ? 0 : clamp(Math.min(lg, (gap - 0.7) * 5), 0, lg);
      f.do(mv.c, mv.w, mv.d, { tag: heavy ? 'heavy' : 'light', trail: true, move: set.shot ? 0.45 : 0.08, armor: heavy, drive: () => { const q = f.act!.t; if (lunge && q > mv.w - 0.12 && q < mv.w + 0.02) { f.vel.x = Math.sin(f.yaw) * lunge; f.vel.z = Math.cos(f.yaw) * lunge; } }, ev: [{ t: Math.max(0, mv.w - 0.09), f: () => g.sfx(heavy || mv.m > 1.5 ? 'heavy' : 'swing', f.pos) }, { t: mv.w, f: () => {
        if (set.shot && mv.c !== 'castG') { const o = f.rig.handPos(new THREE.Vector3()), A = g.combat.aim(f, o, t), n = heavy ? 1 : last ? 3 : 1; if (el !== 'physical') g.sfx(el, f.pos, 0.6); for (let i = 0; i < n; i++) g.combat.shoot(f, o, A.yaw + (i - (n - 1) / 2) * 0.09, A.pitch, el, set.shot, heavy ? 50 : set.shot === 'arrow' ? 40 : 28, { m: mv.m / (n > 1 ? 2 : 1), el, type: 'ranged', heavy, kb: heavy ? 6 : 2, poise: heavy ? 26 : 6 }, { tgt: t, home: t ? 3 : 0, pierce: heavy, size: heavy ? 1.6 : 0.85 }); return; }
        const r = mv.r, ov = mv.c === 'over' || mv.c === 'castG'; if (ov) { const x = f.pos.x + Math.sin(f.yaw) * 1.6, z = f.pos.z + Math.cos(f.yaw) * 1.6; g.vfx.ring(el, x, g.groundAt(x, z), z, heavy ? 3.2 : 1.8); if (heavy) { g.vfx.boom(el, x, g.groundAt(x, z), z, 2.4); g.sfx('stone', f.pos, 0.7); } } if (el !== 'physical' || heavy || last) g.vfx.arc(el, f.pos.x, f.pos.y + 1, f.pos.z, f.yaw, r, mv.c === 'over' ? 1.35 : mv.c === 'slashL' ? -0.2 : 0.2, mv.c === 'slashL', 0.24, 0.9);
        const n = g.combat.sweep(f, r, mv.arc, { m: mv.m, el, type: 'melee', heavy: heavy || last, kb: heavy ? 7 : last ? 5 : 1.6, poise: (heavy ? 17 : 8) * mv.m, lift: mv.c === 'upper' ? 5 : 0 }); if (n) { f.ki = Math.min(g.d.ki, f.ki + 2.5 + mv.m * 1.5); } g.hitProps(f, r);
      } }] }); return;
    }
    if (a[0] === 's') { const i = +a[1] + g.s.page * 4, id = g.s.load[i]; if (!id) { g.hud.toast('No skill in that slot. Open the menu to set one.'); return; } const k = SKILL[id], cost = Math.round(k.cost); if ((f.cds[id] ?? 0) > 0) return; if (f.ki < cost) { g.hud.lowKi(); g.sfx2('deny'); return; } if (!f.ground && k.b !== 'dash' && k.b !== 'blink') return; f.ki -= cost; f.cds[id] = k.cd * (1 - Math.min(0.55, g.d.mod('cdr'))); f.blocking = false; const t = this.soft(k.type === 'melee' ? (k.b === 'blink' || k.b === 'leap' || k.b === 'dash' ? 13 : 6.5) : 24); if (!t && m > 0.2) f.yaw = Math.atan2(f.moveDir.x, f.moveDir.z); g.combat.cast(f, id, g.s.skills[id] ?? 1, k.type === 'support' ? null : t); g.hud.skillName(k.name, k.el); g.tut('skill'); }
  }
  private plunge() { const g = this.g, f = g.player; let done = false; f.do('over', 0.3, 1.2, { trail: true, armor: true, drive: () => { if (!done) { f.vel.y = Math.min(f.vel.y, -13); if (f.act!.t > 0.26 && !f.ground) f.act!.t = 0.26; if (f.ground) { done = true; f.act!.t = 0.62; const el = g.s.equip.weapon?.el ?? 'physical'; g.vfx.boom(el, f.pos.x, f.pos.y, f.pos.z, 2.6); g.sfx('boom', f.pos, 0.6); g.combat.area(f, f.pos.x, f.pos.z, 2.9, { m: 2, el, type: 'melee', heavy: true, kb: 6, poise: 30 }); } } } }); }
  /** The locked foe, or failing that the best one in the direction being pushed. */
  soft(r: number): Fighter | null { const g = this.g, f = g.player; if (g.lock?.alive) return g.lock; const I = g.input, m = Math.hypot(I.mx, I.my) > 0.25, dir = m ? Math.atan2(f.moveDir.x, f.moveDir.z) : r > 10 ? this.yaw : f.yaw; let b: Fighter | null = null, bs = 1e9; for (const t of g.combat.foes(f)) { const d = f.dist(t); if (d > r) continue; const a = Math.abs(angDiff(dir, Math.atan2(t.pos.x - f.pos.x, t.pos.z - f.pos.z))); if (a > (r > 10 ? 1 : 1.9)) continue; if (g.dungeon && !g.dungeon.clear(f.pos.x, f.pos.z, t.pos.x, t.pos.z)) continue; const s = d + a * (r > 10 ? 9 : 2.6); if (s < bs) { bs = s; b = t; } } return b; }

  /* ---------- Lock-on ---------- */
  private cands() { const g = this.g, f = g.player; return g.combat.foes(f).filter(t => f.dist(t) < 27 && (!g.dungeon || g.dungeon.clear(f.pos.x, f.pos.z, t.pos.x, t.pos.z))); }
  toggleLock() { const g = this.g; if (g.lock) { g.lock = null; g.sfx2('close'); return; } const b = this.best(this.yaw); if (b) { g.lock = b; g.sfx2('open'); g.tut('lock'); } else { const f = g.player; this.yaw = f.yaw; g.hud.toast('No one to lock on to'); } }
  private best(yaw: number, not?: Fighter | null) { const f = this.g.player; let b: Fighter | null = null, bs = 1e9; for (const t of this.cands()) { if (t === not) continue; const a = Math.abs(angDiff(yaw, Math.atan2(t.pos.x - f.pos.x, t.pos.z - f.pos.z))), s = f.dist(t) + a * 7 + (t.target ? 0 : 5); if (s < bs) { bs = s; b = t; } } return b; }
  /** Step to the neighbouring foe on that side of the screen. */
  switchLock(dir: number) { const g = this.g, f = g.player, cur = g.lock; if (!cur) return; const a0 = Math.atan2(cur.pos.x - f.pos.x, cur.pos.z - f.pos.z); let b: Fighter | null = null, bs = 1e9; for (const t of this.cands()) { if (t === cur) continue; const d = -angDiff(a0, Math.atan2(t.pos.x - f.pos.x, t.pos.z - f.pos.z)) * dir; const s = (d > 0.02 ? d : d + TAU) * 6 + f.dist(t) * 0.22; if (s < bs) { bs = s; b = t; } } if (b) { g.lock = b; g.sfx2('ui'); } }
  private updateLock(dt: number) { const g = this.g, f = g.player, L = g.lock; const fl = g.input.takeFlick(); if (!L) return; this.lockHold -= dt; if (fl && this.lockHold <= 0) { this.switchLock(fl); this.lockHold = 0.3; }
    if (!L.alive || L.downT > 0) { g.lock = this.best(Math.atan2(L.pos.x - f.pos.x, L.pos.z - f.pos.z), L); if (g.lock) g.sfx2('ui'); return; } if (f.dist(L) > 33) g.lock = null; else if (g.dungeon && !g.dungeon.clear(f.pos.x, f.pos.z, L.pos.x, L.pos.z)) { this.lockT += dt; if (this.lockT > 1.6) g.lock = null; } else this.lockT = 0; }

  /* ---------- Camera ---------- */
  camera(dt: number) {
    const g = this.g, f = g.player, c = g.camera, [lx, ly] = g.input.lookDelta(), port = innerHeight > innerWidth, free = g.mode === 'play'; const L = g.lock;
    if (free) { if (L) { const a = Math.atan2(L.pos.x - f.pos.x, L.pos.z - f.pos.z), d = f.distP(L.pos.x, L.pos.z); this.yaw += angDiff(this.yaw, a) * damp(d < 2 ? 2.5 : 7, dt); const want = clamp(0.2 + (L.rig.height > 3 ? -0.08 : 0.04) + (d < 4 ? 0.1 : 0), 0.05, 0.5); this.pitch = lerp(this.pitch, want, damp(4, dt)); } else { this.yaw -= lx; this.pitch = clamp(this.pitch + ly, -0.6, 1.25); const I = g.input; if (I.lastDevice === 'touch' && Math.abs(I.mx) > 0.25 && !lx) this.yaw -= I.mx * dt * 0.75; } }
    let D = (g.dungeon ? 4.7 : 5.6) * (port ? 1.12 : 1) + (L ? clamp(L.rig.height - 2.4, 0, 5) * 0.75 + 0.5 : 0), H = 1.55, yaw = this.yaw, pit = this.pitch; const T = v.set(f.pos.x, f.pos.y + H, f.pos.z); if (f.downT > 0) T.y -= 0.7;
    if (L) T.lerp(w2.copy(L.chest), clamp(1.6 / Math.max(3, f.distP(L.pos.x, L.pos.z)), 0, 0.3));
    if (g.talking && g.mode === 'dialog') { const n = g.talking.pos; T.set((f.pos.x + n.x) / 2, f.pos.y + (port ? 1.0 : 1.35), (f.pos.z + n.z) / 2); const a = Math.atan2(n.x - f.pos.x, n.z - f.pos.z); yaw = a + 0.95; pit = 0.1; D = port ? 4.4 : 3.5; }
    if (g.mode === 'title') { const t = g.time * 0.03; T.set(0, 34, 560); yaw = Math.PI + Math.sin(t) * 0.22; pit = 0.02; D = 60; }
    const s = Math.hypot(f.vel.x, f.vel.z); this.fov = lerp(this.fov, (port ? 74 : 58) + clamp(s - 6, 0, 5) * 1.3 + (g.surging ? 4 : 0), damp(4, dt)); if (Math.abs(c.fov - this.fov) > 0.05) { c.fov = this.fov; c.updateProjectionMatrix(); }
    const snap = g.camSnap; if (snap) g.camSnap = false; this.look.lerp(T, snap ? 1 : damp(g.mode === 'play' ? 16 : 5, dt)); const cp = Math.cos(pit), dx = -Math.sin(yaw) * cp, dy = Math.sin(pit), dz = -Math.cos(yaw) * cp; let d = D; if (g.dungeon) d *= clamp(g.dungeon.reach(this.look.x, this.look.z, this.look.x + dx * D * 1.05, this.look.z + dz * D * 1.05) - 0.03, 0.16, 1); else for (let i = 1; i <= 6; i++) { const q = (i / 6) * D, x = this.look.x + dx * q, z = this.look.z + dz * q; if (this.look.y + dy * q < g.groundAt(x, z) + 0.35) { d = Math.max(1.3, q - 0.5); break; } }
    if (!g.dungeon && g.mode !== 'title') for (const b of g.boxesNear(this.look.x, this.look.z)) { const cs = Math.cos(-b.a), sn = Math.sin(-b.a); for (let i = 1; i <= 8; i++) { const q = (i / 8) * d, x = this.look.x + dx * q - b.x, z = this.look.z + dz * q - b.z, lx2 = x * cs + z * sn, lz2 = -x * sn + z * cs; if (Math.abs(lx2) < b.hw + 0.2 && Math.abs(lz2) < b.hd + 0.2 && dy * q < 4) { d = Math.max(1.2, q - 0.45); break; } } }
    this.dist = d < this.dist ? lerp(this.dist, d, damp(22, dt)) : lerp(this.dist, d, damp(snap ? 999 : 4, dt)); w2.set(this.look.x + dx * this.dist, this.look.y + dy * this.dist, this.look.z + dz * this.dist); if (!g.dungeon) w2.y = Math.max(w2.y, g.groundAt(w2.x, w2.z) + 0.3, g.mode === 'title' ? 0 : 0.35);
    if (snap || g.mode !== 'dialog') c.position.copy(w2); else c.position.lerp(w2, damp(5, dt)); c.lookAt(this.look); const sh = g.vfx.shake * (g.shakeOn ? 1 : 0); if (sh > 0) { c.position.x += (Math.random() - 0.5) * sh * 0.45; c.position.y += (Math.random() - 0.5) * sh * 0.45; c.rotation.z += (Math.random() - 0.5) * sh * 0.03; }
  }
}
