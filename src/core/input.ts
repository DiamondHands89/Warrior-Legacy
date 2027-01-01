import { settings } from '../game/state';
import { actsOf, padAct, type Bind } from './binds';
import { layout } from './layouts';
import { clamp } from '../engine/util';

export type Act = 'attack' | 'heavy' | 'dodge' | 'block' | 'jump' | 'lock' | 'interact' | 's0' | 's1' | 's2' | 's3' | 'page' | 'surge' | 'item' | 'cycle' | 'menu' | 'map' | 'next' | 'prev' | 'party';
const SKILLS: Act[] = ['s0', 's1', 's2', 's3'], MOVES: Bind[] = ['up', 'down', 'left', 'right', 'run'];

/** Keyboard + mouse, touch and gamepad, all reduced to one set of actions. */
export class Input {
  down = new Set<Act>(); private queue: Act[] = []; mx = 0; my = 0; lx = 0; ly = 0; sprint = false; touch = matchMedia('(pointer: coarse)').matches; enabled = false; flick = 0;
  private keys = new Set<string>(); private stick: { id: number; x: number; y: number; dx: number; dy: number } | null = null; private look: { id: number; x: number; y: number; t: number; sx: number; sy: number } | null = null; private pads: boolean[] = []; private padFlick = 0; private skillsHeld = false; /** What each gamepad button that is down has started. */ private padDown: (Act | null)[] = []; private mouseAcc = 0; private lastFlick = 0;
  lastDevice: 'touch' | 'kb' | 'pad' = this.touch ? 'touch' : 'kb'; onDevice: () => void = () => {};
  constructor(private el: HTMLElement) {
    const typing = (e: Event) => /^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName ?? '');
    addEventListener('keydown', e => { if (typing(e)) return; this.dev('kb'); if (this.enabled && !e.ctrlKey && !e.metaKey && actsOf(e.code).length) e.preventDefault(); if (e.code === 'Escape') { if (!e.repeat) this.press('menu'); } else if (!e.repeat && !e.ctrlKey && !e.metaKey) this.key(e.code, true); });
    addEventListener('keyup', e => { if (e.code === 'Escape') this.release('menu'); else { if (this.enabled && /^Alt/.test(e.code) && actsOf(e.code).length) e.preventDefault(); this.key(e.code, false); } });
    addEventListener('blur', () => { this.keys.clear(); this.down.clear(); this.padDown = []; this.skillsHeld = false; this.stick = null; this.look = null; });
    el.addEventListener('contextmenu', e => e.preventDefault());
    el.addEventListener('mousedown', e => { if (this.touchRecent()) return; this.dev('kb'); if (!this.enabled) return; if (document.pointerLockElement !== el) { try { const p: any = el.requestPointerLock?.(); p?.catch?.(() => {}); } catch { /* sandboxed: fall back to drag-to-look */ } } if (e.button && actsOf('Mouse' + e.button).length) e.preventDefault(); this.key('Mouse' + e.button, true); });
    addEventListener('mouseup', e => { if (this.enabled && e.button > 2 && actsOf('Mouse' + e.button).length) e.preventDefault(); this.key('Mouse' + e.button, false); });
    addEventListener('mousemove', e => { if (!this.enabled || this.touchRecent()) return; const locked = document.pointerLockElement === el; if (locked || this.free) { this.lx += e.movementX * 0.0024; this.ly += e.movementY * 0.0022; this.mouseAcc += e.movementX; } });
    addEventListener('wheel', e => { if (!this.enabled || !e.deltaY) return; const c = e.deltaY > 0 ? 'WheelDown' : 'WheelUp'; this.key(c, true); /* A wheel is never let go of. */ clearTimeout(this.spun[c]); this.spun[c] = setTimeout(() => this.key(c, false), 140); }, { passive: true });
    el.addEventListener('touchstart', e => { this.dev('touch'); this.tt = performance.now(); if (!this.enabled) return; e.preventDefault(); for (const t of Array.from(e.changedTouches)) { const left = settings.lefty ? t.clientX > innerWidth * 0.5 : t.clientX < innerWidth * 0.45; const at = settings.fixed ? this.home() : null, grab = at ? Math.hypot(t.clientX - at.x, t.clientY - at.y) < 105 : left; if (grab && !this.stick) { this.stick = { id: t.identifier, x: at?.x ?? t.clientX, y: at?.y ?? t.clientY, dx: 0, dy: 0 }; if (at) this.push(t); } else if (!this.look) this.look = { id: t.identifier, x: t.clientX, y: t.clientY, t: performance.now(), sx: t.clientX, sy: t.clientY }; } }, { passive: false });
    el.addEventListener('touchmove', e => { this.tt = performance.now(); e.preventDefault(); for (const t of Array.from(e.changedTouches)) { const s = this.stick, l = this.look; if (s && t.identifier === s.id) { this.push(t); } else if (l && t.identifier === l.id) { this.lx += (t.clientX - l.x) * 0.0062; this.ly += (t.clientY - l.y) * 0.005; l.x = t.clientX; l.y = t.clientY; } } }, { passive: false });
    const end = (e: TouchEvent) => { this.tt = performance.now(); for (const t of Array.from(e.changedTouches)) { if (this.stick?.id === t.identifier) this.stick = null; if (this.look?.id === t.identifier) { const l = this.look, dt = performance.now() - l.t, dx = t.clientX - l.sx; if (dt < 260 && Math.abs(dx) > 60) this.flick = Math.sign(dx); else if (settings.taps && this.enabled && e.type === 'touchend' && dt < 220 && Math.hypot(dx, t.clientY - l.sy) < 14) { this.press('attack'); this.release('attack'); } this.look = null; } } }; el.addEventListener('touchend', end); el.addEventListener('touchcancel', end);
  }
  free = false; private tt = -1e4; private touchRecent = () => performance.now() - this.tt < 800;
  private dev(d: 'touch' | 'kb' | 'pad') { if (this.lastDevice !== d) { this.lastDevice = d; this.touch = d === 'touch'; this.onDevice(); } }
  get stickPos() { return this.stick; }
  /** Where a stick that stays in place stays, on the screen. Measured from the page, which knows about notches and button sizes. */
  home = (): { x: number; y: number } => { const p = layout().stick, r = p.c === 'r' !== settings.lefty; return { x: r ? innerWidth - p.x : p.x, y: innerHeight - p.y }; };
  /** Leans the stick towards a finger. One that appears under the finger follows it; one that stays in place does not. */
  private push(t: Touch) { const s = this.stick!, R = 56; let dx = t.clientX - s.x, dy = t.clientY - s.y; const d = Math.hypot(dx, dy); if (d > R) { if (!settings.fixed) { s.x += (dx / d) * (d - R) * 0.6; s.y += (dy / d) * (d - R) * 0.6; } dx = (dx / d) * R; dy = (dy / d) * R; } s.dx = dx / R; s.dy = dy / R; }
  private spun: Record<string, ReturnType<typeof setTimeout>> = {};
  /** A key, mouse button or turn of the wheel, by name. What it does is looked up each time, so a change counts at once. */
  private key(code: string, on: boolean) { if (on) this.keys.add(code); else this.keys.delete(code); for (const a of actsOf(code)) { if (MOVES.includes(a)) continue; if (on) this.tapOn(a as Act); else if (!this.holds(a)) this.tapOff(a as Act); } }
  /** Whether any key that belongs to this is down. */
  private holds(b: Bind) { for (const c of this.keys) if (actsOf(c).includes(b)) return true; return false; }
  /** What fingers, keys and buttons call. Block can be told to stay up until the next tap. */
  tapOn(a: Act) { if (a === 'block' && settings.guard && this.down.has('block')) this.release('block'); else this.press(a); }
  tapOff(a: Act) { if (a !== 'block' || !settings.guard) this.release(a); }
  press(a: Act) { this.down.add(a); this.queue.push(a); if (this.queue.length > 8) this.queue.shift(); }
  release(a: Act) { this.down.delete(a); }
  take() { const q = this.queue; this.queue = []; return q; }
  unlock() { if (document.pointerLockElement) document.exitPointerLock(); }
  poll(dt: number) {
    let x = 0, y = 0; if (this.holds('up')) y -= 1; if (this.holds('down')) y += 1; if (this.holds('left')) x -= 1; if (this.holds('right')) x += 1; if (x && y) { x *= 0.7071; y *= 0.7071; }
    this.sprint = this.holds('run') !== (settings.runs && !this.stick); if (this.stick) { x = this.stick.dx; y = this.stick.dy; const m = Math.hypot(x, y); if (m < 0.14) x = y = 0; this.sprint = m > (settings.runs ? 0.45 : 0.93); }
    if (Math.abs(this.mouseAcc) > 190 && performance.now() - this.lastFlick > 420) { this.flick = Math.sign(this.mouseAcc); this.lastFlick = performance.now(); this.mouseAcc = 0; } this.mouseAcc *= Math.exp(-dt * 9);
    const gp = navigator.getGamepads?.()?.find(g => g && g.connected); if (gp) {
      const dz = (v: number) => (Math.abs(v) < 0.16 ? 0 : v), ax = dz(gp.axes[0]), ay = dz(gp.axes[1]), rx = dz(gp.axes[2] ?? 0), ry = dz(gp.axes[3] ?? 0); if (ax || ay) { x = ax; y = ay; this.dev('pad'); } this.lx += rx * dt * 3.2; this.ly += ry * dt * 2.2; if (Math.abs(rx) > 0.75) { if (!this.padFlick) this.flick = Math.sign(rx); this.padFlick = 1; } else if (Math.abs(rx) < 0.3) this.padFlick = 0;
      gp.buttons.forEach((b, i) => { if (b.pressed === !!this.pads[i]) return; this.pads[i] = b.pressed; const k = padAct(i); if (b.pressed) { const a = i < 4 && k !== 'skills' && this.skillsHeld ? SKILLS[i] : k; if (!a) return; this.dev('pad'); if (a === 'skills') this.skillsHeld = true; else { this.tapOn(a); this.padDown[i] = a; } } else if (k === 'skills') this.skillsHeld = false; if (!b.pressed && this.padDown[i]) { this.tapOff(this.padDown[i]!); this.padDown[i] = null; } }); this.sprint = this.sprint || this.padDown.includes('dodge');
    }
    const m = Math.hypot(x, y); if (m > 1) { x /= m; y /= m; } this.mx = x; this.my = y;
  }
  lookDelta() { const s = settings.sens, r: [number, number] = [clamp(this.lx * s, -1.2, 1.2), clamp(this.ly * s * (settings.invert ? -1 : 1), -0.8, 0.8)]; this.lx = this.ly = 0; return r; }
  takeFlick() { const f = this.flick; this.flick = 0; return f; }
}
