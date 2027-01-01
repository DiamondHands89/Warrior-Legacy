import * as THREE from 'three';
import type { Fighter } from './fighter';
import type { Game } from './game';
import type { Act } from '../core/input';
import { COMBO, COST, rest, spend, stride, swing } from './deeds';
import { SKILL } from '../data/skills';
import { TAU, angDiff, clamp, damp, lerp } from '../engine/util';

const v = new THREE.Vector3(), w2 = new THREE.Vector3();

export class PlayerCtl {
  yaw = Math.PI; pitch = 0.28; dist = 5.4; buf: { a: Act; t: number } | null = null; camPos = new THREE.Vector3(); look = new THREE.Vector3(); lockT = 0; fov = 60; held = 0; private lockHold = 0; shoulder = 0;
  constructor(private g: Game) {}

  update(dt: number) {
    const g = this.g, f = g.player, I = g.input, K = g.kit; if (!f.alive || f.downT > 0 || g.arena.still) { for (const a of I.take()) if (a === 'menu' && g.arena.on) this.onPress(a); f.speed = 0; f.blocking = false; this.buf = null; return; } K.comboT -= dt; if (K.comboT <= 0 && !f.busy) K.combo = 0;
    for (const a of I.take()) this.onPress(a);
    if (this.buf && (this.buf.t -= dt) <= 0) this.buf = null; if (this.buf && this.can(this.buf.a)) { const a = this.buf.a; this.buf = null; this.exec(a); }
    if (I.down.has('attack') && !f.busy && !this.buf && f.ground) { this.held += dt; if (this.held > 0.1) { this.held = 0; this.exec('attack'); } } else if (!I.down.has('attack')) this.held = 0;
    const wantBlock = I.down.has('block') && !f.busy && f.ground && f.stam > 0 && !f.stunned; if (wantBlock && !f.blocking) { f.blocking = true; f.blockT = 0; } else if (!wantBlock) f.blocking = false;
    // Movement relative to the camera
    const m = Math.hypot(I.mx, I.my), cs = Math.cos(this.yaw), sn = Math.sin(this.yaw); f.moveDir.set(-(I.mx * cs) - I.my * sn, 0, I.mx * sn - I.my * cs); if (m > 0.01) f.moveDir.normalize();
    const sprinting = stride(g, f, dt, m, I.sprint); const fly = !f.ground && !f.busy && m > 0.2 && I.down.has('jump') && f.vel.y < 0.4 && K.has('sky'); if (fly && !f.ai.glide) { g.sfx('wind', f.pos, 0.6); g.tut('glide'); } f.ai.glide = fly; if (fly) { f.speed = Math.max(f.speed, 9.4); if (Math.random() < dt * 26) { const c = Math.cos(f.yaw), s = Math.sin(f.yaw); for (const k of [-1, 1]) g.vfx.p(f.pos.x + c * 0.85 * k, f.pos.y + 1.2, f.pos.z - s * 0.85 * k, { c: 0xe6f6ff, size: 0.13, end: 0.1, sp: 0.15, life: 0.6, alpha: 0.7 }); } }
    // Facing: at the locked foe while fighting, along the stick otherwise
    f.strafe = 0; f.back = false; if (!f.busy) { if (g.lock && !sprinting) { f.face(g.lock.pos.x, g.lock.pos.z, damp(14, dt)); if (m > 0.1) { const r = angDiff(f.yaw, Math.atan2(f.moveDir.x, f.moveDir.z)); f.strafe = Math.sin(r); f.back = Math.cos(r) < -0.4; } } else if (m > 0.1) f.yaw += angDiff(f.yaw, Math.atan2(f.moveDir.x, f.moveDir.z)) * damp(f.ground ? 13 : 5, dt); }
    this.updateLock(dt);
  }
  private onPress(a: Act) {
    const g = this.g; switch (a) {
      case 'menu': g.ui.openMenu(); return; case 'map': g.ui.openMenu('map'); return; case 'interact': g.interact(); return; case 'page': g.s.page ^= 1; g.sfx2('ui'); g.hud.slots(); return; case 'cycle': g.cycleItem(); return; case 'item': g.useItem(g.s.quick); return; case 'surge': g.startSurge(); return; case 'lock': this.toggleLock(); return; case 'next': case 'prev': if (g.lock) this.switchLock(a === 'next' ? 1 : -1); return; case 'party': g.s.flags.standby = !g.s.flags.standby; g.hud.toast(g.s.flags.standby ? 'Companions will hold back' : 'Companions will fight'); return; case 'block': this.tapGuard(); return;
    } if (this.can(a)) this.exec(a); else this.buf = { a, t: a === 'dodge' ? 0.3 : 0.38 };
  }
  private can(a: Act) { const f = this.g.player; if (f.stunned) return false; const act = f.act; if (!act) return true; if (a === 'dodge' && act.tag === 'dodge' && this.g.kit.has('flash')) return act.t > 0.1; if (a === 'dodge') return act.tag !== 'dodge' ? act.t > act.w * 0.4 || act.t < 0.12 : act.t > act.dur * 0.75; if (act.tag === 'light' && (a === 'attack' || a === 'heavy' || a[0] === 's')) return act.t > act.w + (act.dur - act.w) * 0.42; if (act.tag === 'dodge' && a === 'attack') return act.t > act.dur * 0.55; return false; }
  /** A tap of guard opens a deflect window that outlives the button press. Mashing narrows it; a good deflect resets it. It also cuts short the tail of a light attack. */
  private tapGuard() { const f = this.g.player, a = f.act; f.tapW = f.tapT < 0.38 && !f.tapGood ? 0.45 : 1; f.tapT = 0; f.tapGood = false; if (a?.tag === 'light' && (a.t > a.w + 0.04 || a.t < a.w * 0.4)) this.g.deed(f, { k: 'stop' }); }
  private stam(n: number) { if (spend(this.g.player, n)) return true; this.g.hud.lowStam(); return false; }

  private exec(a: Act) {
    const g = this.g, f = g.player, K = g.kit, I = g.input, m = Math.hypot(I.mx, I.my), set = COMBO[f.rig.wt] ?? COMBO.none, way = m > 0.2 ? Math.atan2(f.moveDir.x, f.moveDir.z) : f.yaw;
    if (a === 'jump') { if (f.ground && !f.busy) { g.deed(f, { k: 'jump' }); g.tut('jump'); } else if (!f.ground && (!f.busy || f.act!.tag === 'dodge') && K.has('sky') && K.jumps < (g.dungeon ? 1 : 2)) { K.jumps++; f.ai.glide = false; g.deed(f, { k: 'jump', n: K.jumps }); } return; }
    if (a === 'dodge') { const fl = K.has('flash'); if (!fl && !this.stam(COST.dodge)) return; g.tut('dodge'); const back = m <= 0.2; if (fl) { g.deed(f, { k: 'dodge', y: back ? f.yaw + Math.PI : way, b: back, f: true }); return; } if (!back) g.deed(f, { k: 'dodge', y: way }); else g.deed(f, { k: 'dodge', y: f.yaw + Math.PI, b: true }); return; }
    if (a === 'attack' || a === 'heavy') {
      const heavy = a === 'heavy'; if (!this.stam(heavy ? COST.heavy : COST.light)) return; const t = this.soft(set.shot ? 24 : 6.5); if (t) f.face(t.pos.x, t.pos.z); else if (m > 0.2) f.yaw = way; if (!f.ground && !set.shot) { g.deed(f, { k: 'plunge', y: f.yaw }); return; }
      const q = { h: heavy, c: K.combo, d: !heavy && (f.dodgeT < 0.75 || Math.hypot(f.vel.x, f.vel.z) > 7.6) }, lg = swing(f, q).lg ?? 0, gap = t ? f.dist(t) : 9; if (!heavy) K.combo++; K.comboT = 1.05; g.deed(f, { k: 'swing', ...q, y: f.yaw, l: set.shot ? 0 : clamp(Math.min(lg, (gap - 0.7) * 5), 0, lg), p: t ? 0 : g.aimPitch(), t }); return;
    }
    if (a[0] === 's') { const i = +a[1] + g.s.page * 4, id = g.s.load[i]; if (!id) { g.hud.toast('No skill in that slot. Open the menu to set one.'); return; } const k = SKILL[id], cost = K.has('well') ? 0 : Math.round(k.cost); if ((f.cds[id] ?? 0) > 0) return; if (f.ki < cost) { g.hud.lowKi(); g.sfx2('deny'); return; } if (!f.ground && k.b !== 'dash' && k.b !== 'blink') return; f.ki -= cost; f.cds[id] = rest(f, id); const t = this.soft(k.type === 'melee' ? (k.b === 'blink' || k.b === 'leap' || k.b === 'dash' ? 13 : 6.5) : 24); if (!t && m > 0.2) f.yaw = way; g.deed(f, { k: 'skill', id, r: g.s.skills[id] ?? 1, y: f.yaw, t: k.type === 'support' ? null : t }); g.tut('skill'); }
  }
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
  /** Steps back for a while, so that something large fits into the picture. */
  wide(secs: number) { this.wideT = Math.max(this.wideT, secs); } private wideT = 0; private wideK = 0;
  camera(dt: number) {
    const g = this.g, f = g.player, c = g.camera, [lx, ly] = g.input.lookDelta(), port = innerHeight > innerWidth, free = g.mode === 'play'; const L = g.lock;
    if (free) { if (L) { const a = Math.atan2(L.pos.x - f.pos.x, L.pos.z - f.pos.z), d = f.distP(L.pos.x, L.pos.z); this.yaw += angDiff(this.yaw, a) * damp(d < 2 ? 2.5 : 7, dt); const want = clamp(0.2 + (L.rig.height > 3 ? -0.08 : 0.04) + (d < 4 ? 0.1 : 0), 0.05, 0.5); this.pitch = lerp(this.pitch, want, damp(4, dt)); } else { this.yaw -= lx; this.pitch = clamp(this.pitch + ly, -0.6, 1.25); const I = g.input; if (I.lastDevice === 'touch' && Math.abs(I.mx) > 0.25 && !lx) this.yaw -= I.mx * dt * 0.75; } }
    let D = (g.dungeon ? 4.7 : 5.6) * (port ? 1.12 : 1) + (L ? clamp(L.rig.height - 2.4, 0, 5) * 0.75 + 0.5 : 0), H = 1.55, yaw = this.yaw, pit = this.pitch; const T = v.set(f.pos.x, f.pos.y + H, f.pos.z); if (f.downT > 0) T.y -= 0.7;
    if (L) T.lerp(w2.copy(L.chest), clamp(1.6 / Math.max(3, f.distP(L.pos.x, L.pos.z)), 0, 0.3));
    this.wideT -= dt; this.wideK = lerp(this.wideK, this.wideT > 0 && free ? 1 : 0, damp(this.wideT > 0 ? 3.2 : 2, dt)); if (this.wideK > 0.01) { const k = this.wideK * (g.dungeon ? 0.45 : 1); D += 7 * k; T.y += 3 * k; pit = lerp(pit, Math.min(pit, 0.2), k); }
    if (g.talking && g.mode === 'dialog') { const n = g.talking.pos; T.set((f.pos.x + n.x) / 2, f.pos.y + (port ? 1.0 : 1.35), (f.pos.z + n.z) / 2); const a = Math.atan2(n.x - f.pos.x, n.z - f.pos.z); yaw = a + 0.95; pit = 0.1; D = port ? 4.4 : 3.5; }
    const far = g.telling && g.mode === 'dialog'; if (far) { const t = g.time - g.telling; T.y += 7; yaw = this.yaw + 0.5 + t * 0.035; pit = 0.3 - Math.min(0.14, t * 0.0025); D = 34 + Math.min(20, t * 0.35); }
    if (g.mode === 'title') { const t = g.time * 0.03; T.set(0, 34, 560); yaw = Math.PI + Math.sin(t) * 0.22; pit = 0.02; D = 60; }
    const s = Math.hypot(f.vel.x, f.vel.z); this.fov = lerp(this.fov, (port ? 74 : 58) + clamp(s - 6, 0, 5) * 1.3 + (g.surging ? 4 : 0), damp(4, dt)); if (Math.abs(c.fov - this.fov) > 0.05) { c.fov = this.fov; c.updateProjectionMatrix(); }
    const snap = g.camSnap; if (snap) g.camSnap = false; this.look.lerp(T, snap ? 1 : damp(g.mode === 'play' ? 16 : 5, dt)); const cp = Math.cos(pit), dx = -Math.sin(yaw) * cp, dy = Math.sin(pit), dz = -Math.cos(yaw) * cp; let d = D; if (g.dungeon) d *= clamp(g.dungeon.reach(this.look.x, this.look.z, this.look.x + dx * D * 1.05, this.look.z + dz * D * 1.05) - 0.03, 0.16, 1); else if (far) { for (let i = 1; i <= 6; i++) { const q = (i / 6) * D, h = g.groundAt(this.look.x + dx * q, this.look.z + dz * q) + 3 - this.look.y; if (h > dy * q) this.look.y += h - dy * q; } } else for (let i = 1; i <= 6; i++) { const q = (i / 6) * D, x = this.look.x + dx * q, z = this.look.z + dz * q; if (this.look.y + dy * q < g.groundAt(x, z) + 0.35) { d = Math.max(1.3, q - 0.5); break; } }
    if (!g.dungeon && !far && g.mode !== 'title') for (const b of g.boxesNear(this.look.x, this.look.z)) { const cs = Math.cos(-b.a), sn = Math.sin(-b.a); for (let i = 1; i <= 8; i++) { const q = (i / 8) * d, x = this.look.x + dx * q - b.x, z = this.look.z + dz * q - b.z, lx2 = x * cs + z * sn, lz2 = -x * sn + z * cs; if (Math.abs(lx2) < b.hw + 0.2 && Math.abs(lz2) < b.hd + 0.2 && dy * q < 4) { d = Math.max(1.2, q - 0.45); break; } } }
    this.dist = d < this.dist ? lerp(this.dist, d, damp(22, dt)) : lerp(this.dist, d, damp(snap ? 999 : 4, dt)); w2.set(this.look.x + dx * this.dist, this.look.y + dy * this.dist, this.look.z + dz * this.dist); if (!g.dungeon) w2.y = Math.max(w2.y, g.groundAt(w2.x, w2.z) + 0.3, g.mode === 'title' ? 0 : 0.35);
    if (snap || g.mode !== 'dialog' || (far && g.time - g.telling < 0.3)) c.position.copy(w2); else c.position.lerp(w2, damp(5, dt)); c.lookAt(this.look); const sh = g.vfx.shake * (g.shakeOn ? 1 : 0); if (sh > 0) { c.position.x += (Math.random() - 0.5) * sh * 0.45; c.position.y += (Math.random() - 0.5) * sh * 0.45; c.rotation.z += (Math.random() - 0.5) * sh * 0.03; }
  }
}
