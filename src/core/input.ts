import { settings } from '../game/state';
import { clamp } from './util';

export type Act = 'attack' | 'heavy' | 'dodge' | 'block' | 'jump' | 'lock' | 'interact' | 's0' | 's1' | 's2' | 's3' | 'page' | 'surge' | 'item' | 'cycle' | 'menu' | 'map' | 'next' | 'prev' | 'party';
const KEYS: Record<string, Act> = { ShiftLeft: 'dodge', ShiftRight: 'dodge', Space: 'jump', KeyF: 'block', Tab: 'lock', KeyE: 'interact', Digit1: 's0', Digit2: 's1', Digit3: 's2', Digit4: 's3', KeyQ: 'page', KeyR: 'item', KeyT: 'cycle', KeyV: 'surge', KeyC: 'heavy', Escape: 'menu', KeyI: 'menu', KeyM: 'map', KeyX: 'next', KeyZ: 'prev', KeyG: 'party', KeyJ: 'attack', KeyK: 'heavy', KeyL: 'block' };
const PAD: (Act | null)[] = ['jump', 'dodge', 'attack', 'interact', 'block', null, null, 'heavy', 'map', 'menu', 'surge', 'lock', 'item', 'cycle', 'page', 'party'];

/** Keyboard + mouse, touch and gamepad, all reduced to one set of actions. */
export class Input {
  down = new Set<Act>(); private queue: Act[] = []; mx = 0; my = 0; lx = 0; ly = 0; sprint = false; touch = matchMedia('(pointer: coarse)').matches; enabled = false; flick = 0;
  private keys = new Set<string>(); private stick: { id: number; x: number; y: number; dx: number; dy: number } | null = null; private look: { id: number; x: number; y: number; t: number; sx: number } | null = null; private pads: boolean[] = []; private padFlick = 0; private mouseAcc = 0; private lastFlick = 0;
  lastDevice: 'touch' | 'kb' | 'pad' = this.touch ? 'touch' : 'kb'; onDevice: () => void = () => {};
  constructor(private el: HTMLElement) {
    addEventListener('keydown', e => { if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return; this.dev('kb'); if (['Tab', 'Space', 'ArrowUp', 'ArrowDown'].includes(e.code) && this.enabled) e.preventDefault(); this.keys.add(e.code); const a = KEYS[e.code]; if (a && !e.repeat) this.press(a); });
    addEventListener('keyup', e => { this.keys.delete(e.code); const a = KEYS[e.code]; if (a) this.release(a); });
    addEventListener('blur', () => { this.keys.clear(); this.down.clear(); this.stick = null; this.look = null; });
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('mousedown', e => { if (this.touchRecent()) return; this.dev('kb'); if (!this.enabled) return; if (document.pointerLockElement !== el) { try { const p: any = el.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* sandboxed: fall back to drag-to-look */ } } this.press(e.button === 2 ? 'block' : e.button === 1 ? 'lock' : 'attack'); });
    addEventListener('mouseup', e => this.release(e.button === 2 ? 'block' : e.button === 1 ? 'lock' : 'attack'));
    addEventListener('mousemove', e => { if (!this.enabled || this.touchRecent()) return; const locked = document.pointerLockElement === el; if (locked || this.free) { this.lx += e.movementX * 0.0024; this.ly += e.movementY * 0.0022; this.mouseAcc += e.movementX; } });
    addEventListener('wheel', e => { if (this.enabled) this.press(e.deltaY > 0 ? 'next' : 'prev'); }, { passive: true });
    el.addEventListener('touchstart', e => { this.dev('touch'); this.tt = performance.now(); if (!this.enabled) return; e.preventDefault(); for (const t of Array.from(e.changedTouches)) { const left = settings.lefty ? t.clientX > innerWidth * 0.5 : t.clientX < innerWidth * 0.45; if (left && !this.stick) { this.stick = { id: t.identifier, x: t.clientX, y: t.clientY, dx: 0, dy: 0 }; } else if (!this.look) this.look = { id: t.identifier, x: t.clientX, y: t.clientY, t: performance.now(), sx: t.clientX }; } }, { passive: false });
    el.addEventListener('touchmove', e => { this.tt = performance.now(); e.preventDefault(); for (const t of Array.from(e.changedTouches)) { const s = this.stick, l = this.look; if (s && t.identifier === s.id) { let dx = t.clientX - s.x, dy = t.clientY - s.y; const d = Math.hypot(dx, dy), R = 56; if (d > R) { s.x += (dx / d) * (d - R) * 0.6; s.y += (dy / d) * (d - R) * 0.6; dx = (dx / d) * R; dy = (dy / d) * R; } s.dx = dx / R; s.dy = dy / R; } else if (l && t.identifier === l.id) { this.lx += (t.clientX - l.x) * 0.0062; this.ly += (t.clientY - l.y) * 0.005; l.x = t.clientX; l.y = t.clientY; } } }, { passive: false });
    const end = (e: TouchEvent) => { this.tt = performance.now(); for (const t of Array.from(e.changedTouches)) { if (this.stick?.id === t.identifier) this.stick = null; if (this.look?.id === t.identifier) { const l = this.look, dt = performance.now() - l.t, dx = t.clientX - l.sx; if (dt < 260 && Math.abs(dx) > 60) this.flick = Math.sign(dx); this.look = null; } } }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  free = false; private tt = -1e4; private touchRecent = () => performance.now() - this.tt < 800;
  private dev(d: 'touch' | 'kb' | 'pad') { if (this.lastDevice !== d) { this.lastDevice = d; this.touch = d === 'touch'; this.onDevice(); } }
  get stickPos() { return this.stick; }
  press(a: Act) { this.down.add(a); this.queue.push(a); if (this.queue.length > 8) this.queue.shift(); }
  release(a: Act) { this.down.delete(a); }
  take() { const q = this.queue; this.queue = []; return q; }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  poll(dt: number) {
    let x = 0, y = 0; const k = this.keys; if (k.has('KeyW') || k.has('ArrowUp')) y -= 1; if (k.has('KeyS') || k.has('ArrowDown')) y += 1; if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1; if (k.has('KeyD') || k.has('ArrowRight')) x += 1; if (x && y) { x *= 0.7071; y *= 0.7071; }
    this.sprint = k.has('ShiftLeft') || k.has('ShiftRight'); if (this.stick) { x = this.stick.dx; y = this.stick.dy; const m = Math.hypot(x, y); if (m < 0.14) x = y = 0; this.sprint = m > 0.93; }
    if (Math.abs(this.mouseAcc) > 190 && performance.now() - this.lastFlick > 420) { this.flick = Math.sign(this.mouseAcc); this.lastFlick = performance.now(); this.mouseAcc = 0; } this.mouseAcc *= Math.exp(-dt * 9);
    const gp = navigator.getGamepads?.()?.find(g => g && g.connected); if (gp) {
      const dz = (v: number) => (Math.abs(v) < 0.16 ? 0 : v), ax = dz(gp.axes[0]), ay = dz(gp.axes[1]), rx = dz(gp.axes[2] ?? 0), ry = dz(gp.axes[3] ?? 0); if (ax || ay) { x = ax; y = ay; this.dev('pad'); } this.lx += rx * dt * 3.2; this.ly += ry * dt * 2.2; if (Math.abs(rx) > 0.75) { if (!this.padFlick) this.flick = Math.sign(rx); this.padFlick = 1; } else if (Math.abs(rx) < 0.3) this.padFlick = 0;
      const rb = gp.buttons[5]?.pressed; gp.buttons.forEach((b, i) => { const was = this.pads[i]; if (b.pressed !== was) { let a = PAD[i]; if (rb && i < 4) a = (['s0', 's1', 's2', 's3'] as Act[])[i]; if (a) { if (b.pressed) { this.dev('pad'); this.press(a); } else { this.release(a); if (i < 4) this.release((['s0', 's1', 's2', 's3'] as Act[])[i]); } } } this.pads[i] = b.pressed; }); this.sprint = this.sprint || this.down.has('dodge');
    }
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } this.mx = x; this.my = y;
  }
  lookDelta() { const s = settings.sens, r: [number, number] = [clamp(this.lx * s, -1.2, 1.2), clamp(this.ly * s * (settings.invert ? -1 : 1), -0.8, 0.8)]; this.lx = this.ly = 0; return r; }
  takeFlick() { const f = this.flick; this.flick = 0; return f; }
}
