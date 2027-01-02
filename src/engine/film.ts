import * as THREE from 'three';
import type { Actor } from './stage';
import type { Vfx } from './vfx';
import { angDiff, clamp, damp, lerp } from './util';

/* Scenes that are acted out with the game's own people, in the game's own places, in front of a camera that somebody thought about.
 *
 * A scene is a row of cues. Each cue is a short piece of staging, written as an async function: who stands where, where the camera is,
 * what happens when. Words go on beside it, and whoever shows the words decides when the next cue is due. A cue can be cut short at any
 * moment: everything it still had to do is then done at once, without the fireworks, so that the next one always finds people where it
 * expects them. That is also how a scene is skipped. */

/** A place: fixed, or wherever somebody is at that moment. */
export type Spot = [number, number, number] | THREE.Vector3 | (() => THREE.Vector3);
export type Ease = 'flat' | 'in' | 'out' | 'both';
export interface Shot {
  from: Spot; at: Spot; /** Where the camera and its eye end up. */ to?: Spot; onto?: Spot; /** Height of the picture in degrees, and what it becomes. */ fov?: number; zoom?: number; /** Seconds on the way. */ dur?: number; ease?: Ease;
  /** Seconds to glide over from the last picture. Without it, this one is simply there. */ blend?: number; /** How much the hand that holds the camera shakes: 1 is somebody standing still, 3 somebody running. */ hand?: number; /** Leans to one side. */ roll?: number; /** Goes on moving slowly towards what it looks at, in metres a second. */ creep?: number; /** Never lower than this above the ground. */ low?: number;
}
/** What a film needs to know of the world it plays in. */
export interface FilmSet { camera: THREE.PerspectiveCamera; vfx: Vfx; groundAt(x: number, z: number): number; dungeon?: { reach(x0: number, z0: number, x1: number, z1: number): number } | null }
/** Somebody in front of the camera. People with legs of their own are told where to go; the others are moved. */
export type Cast = Actor & { moveDir?: THREE.Vector3; go?: THREE.Vector3; speed?: number };

interface Track { f: (dt: number, rdt: number) => boolean | void; cut: () => void; res: () => void }
const EASE: Record<Ease, (k: number) => number> = { flat: k => k, in: k => k * k, out: k => 1 - (1 - k) * (1 - k), both: k => k * k * (3 - 2 * k) };
const V = () => new THREE.Vector3(), spot = (s: Spot, v: THREE.Vector3) => (Array.isArray(s) ? v.set(...s) : v.copy(typeof s === 'function' ? s() : s));
export const ease = (k: number, e: Ease = 'both') => EASE[e](clamp(k));

export class Film {
  /** Seconds on the film's own clock, which slows down when time does. */ t = 0; /** How fast time goes: a cue sets this for slow motion. */ pace = 1; /** How fast it goes while everybody waits for the player. */ rest = 1; /** Waiting for the player. */ held = false;
  /** Everything happens at once from here on. */ rush = false; /** The player does not want to see the rest, or not before the next question. */ skip = false; /** What the picture is about: shadows, grass and detail gather round it. */ focus = V(); /** The speed right now. */ now = 1;
  private tracks: Track[] = []; private loops = new Map<string, (dt: number) => void>(); private gaze = new Map<Cast, Spot | null>(); private chain: Promise<void> = Promise.resolve(); private n = 0; private on = 0; private s: Shot | null = null; private st = 0; private calm = 1; private bl = 0; private old = { p: V(), q: new THREE.Quaternion(), f: 50 }; private p = V(); private l = V(); private seen = false; private fov = 45; private seed = Math.random() * 99; private cr = 0;
  constructor(public set: FilmSet) {}

  /* ---------- Cues ---------- */
  /** A cue is still being played. */
  get busy() { return this.on > 0; }
  /** Ends whatever is being played, and begins this. */
  cue(f: () => Promise<unknown> | void) {
    this.finish(); this.on++; this.chain = this.chain.then(async () => { await new Promise(r => setTimeout(r)); this.rush = this.skip; this.pace = 1; try { await f(); } catch (e) { console.error(e); } this.on--; });
  }
  /** Everything that was still to happen happens now. */
  finish() { this.rush = true; for (const t of this.tracks.splice(0)) { t.cut(); t.res(); } }
  /** When every cue so far is over. */
  done() { return this.chain; }
  /** Adds something that runs each frame until it says that it is done. `cut` puts things where they would have ended up. */
  track(f: Track['f'], cut: () => void = () => {}): Promise<void> { if (this.rush) { cut(); return Promise.resolve(); } return new Promise(res => this.tracks.push({ f, cut, res })); }
  /** Waits, on the film's clock or on the one on the wall. */
  wait(s: number, wall = false): Promise<void> { let t = 0; return this.track((dt, rdt) => (t += wall ? rdt : dt) >= s); }
  until(f: () => boolean, max = 8): Promise<void> { let t = 0; return this.track(dt => f() || (t += dt) > max); }
  /** Runs `f` from 0 to 1. */
  run(s: number, f: (k: number, dt: number) => void, e: Ease = 'both', wall = false): Promise<void> { let t = 0; return this.track((dt, rdt) => { const d = wall ? rdt : dt; t += d; f(ease(t / s, e), d); return t >= s; }, () => f(1, 0)); }
  /** Runs for as long as the film does, or until something else has that name. */
  loop(name: string, f: ((dt: number) => void) | null) { if (f) this.loops.set(name, f); else this.loops.delete(name); }
  /** Sparks and noise: only for somebody who is watching. */
  fx(f: () => void) { if (!this.rush) f(); }

  /* ---------- People ---------- */
  /** Puts somebody somewhere. */
  put(a: Cast, x: number, z: number, yaw?: number) { this.legs.delete(a); a.pos.set(x, this.set.groundAt(x, z), z); a.vel.set(0, 0, 0); a.kb.set(0, 0, 0); if (yaw !== undefined) a.yaw = yaw; this.stand(a); a.rig.group.position.copy(a.pos); a.rig.group.rotation.y = a.yaw; }
  /** Stops somebody where they are, wherever they were going. */
  stop(a: Cast) { this.legs.delete(a); this.stand(a); }
  private legs = new Map<Cast, number>();
  private stand(a: Cast) { a.speed = 0; (a.moveDir ?? a.go)?.set(0, 0, 0); }
  /** Walks somebody to a place: 2 is a stroll, 6 a run. With `on`, they don't slow down for it, and go on until something stops them. Whoever is sent somewhere else forgets about this. */
  walk(a: Cast, x: number, z: number, o: { sp?: number; yaw?: number; on?: boolean } = {}): Promise<void> {
    const sp = o.sp ?? 2, dir = a.moveDir ?? a.go, id = ++this.n, mine = () => this.legs.get(a) === id, end = () => { if (mine()) this.put(a, x, z, o.yaw); }; this.legs.set(a, id); let t = 0; const max = (Math.hypot(x - a.pos.x, z - a.pos.z) / sp) * 1.6 + 2;
    return this.track(dt => {
      if (!mine()) return true; const dx = x - a.pos.x, dz = z - a.pos.z, d = Math.hypot(dx, dz); if ((t += dt) > max) { end(); return true; } if (d < (o.on ? sp * dt * 1.5 + 0.05 : 0.1)) { if (!o.on) { this.stand(a); if (o.yaw !== undefined) void this.turn(a, o.yaw, 0.5); } return true; }
      const s = o.on ? sp : Math.min(sp, d * 2.6 + 0.35); a.yaw += angDiff(a.yaw, Math.atan2(dx, dz)) * damp(8, dt); if (dir) { dir.set(dx / d, 0, dz / d); a.speed = s; } else { a.pos.x += (dx / d) * s * dt; a.pos.z += (dz / d) * s * dt; a.pos.y = this.set.groundAt(a.pos.x, a.pos.z); }
    }, end);
  }
  /** Turns somebody round: to an angle, or towards a place or a person. */
  turn(a: Cast, to: number | { x: number; z: number } | Cast, s = 0.6): Promise<void> { const p = typeof to === 'number' ? null : 'pos' in to ? to.pos : to, y = p ? Math.atan2(p.x - a.pos.x, p.z - a.pos.z) : (to as number), y0 = a.yaw, d = angDiff(y0, y); return this.run(s, k => { a.yaw = y0 + d * k; }); }
  /** One movement, from `CLIPS` or `REACT`. `w` is when the blow lands. It is over when the movement is. */
  play(a: Cast, clip: string, dur = 0.8, w = dur * 0.4, o: Parameters<Actor['do']>[3] = {}): Promise<void> { if (this.rush) return Promise.resolve(); let over = false; a.do(clip, w, dur, { ...o, end: () => { over = true; } }); return this.until(() => over || a.act?.clip !== clip, dur + 1); }
  /** A pose from `HOLD` to stay in, or '' to stand up again. */
  hold(a: Cast, pose: string) { a.ai.pose = pose || undefined; a.rig.hold = pose; }
  /** What somebody looks at, until they are told otherwise. Nothing at all is `null`. */
  look(a: Cast, at: Spot | Cast | null) { this.gaze.set(a, at && 'rig' in (at as object) ? this.head(at as Cast) : (at as Spot | null)); }
  /** Lets go of everybody. */
  free() { for (const a of this.gaze.keys()) a.rig.see(); this.gaze.clear(); }

  /* ---------- Places ---------- */
  /** Where somebody's head is, now and later. */
  head(a: Cast, up = 0): () => THREE.Vector3 { const v = V(); return () => { a.rig.head(v); if (v.lengthSq() < 0.01) v.copy(a.pos).setY(a.pos.y + a.rig.height * 0.9); v.y += up; return v; }; }
  /** A place near somebody: `an` is 0 in front of them and grows towards their left, `up` counts from the ground they stand on. `live` goes along with them. */
  by(a: Cast, an: number, d: number, up: number, live = false): Spot { const v = V(), f = () => v.set(a.pos.x + Math.sin(a.yaw + an) * d, a.pos.y + up, a.pos.z + Math.cos(a.yaw + an) * d); return live ? f : f().clone(); }
  /** Over somebody's shoulder, at somebody else. `side` is 1 for the left shoulder and −1 for the right. */
  over(a: Cast, b: Cast, side = 1, d = 1.5, up = 0.16): { from: Spot; at: Spot } { const h = V(), t = V(); this.head(a)(); h.copy(this.head(a)()); t.copy(this.head(b)()); const x = t.x - h.x, z = t.z - h.z, l = Math.hypot(x, z) || 1; return { from: [h.x - (x / l) * d + (z / l) * side * 0.55, h.y + up, h.z - (z / l) * d - (x / l) * side * 0.55], at: [t.x - (z / l) * side * 0.35, t.y - 0.12, t.z + (x / l) * side * 0.35] }; }

  /* ---------- The camera ---------- */
  /** Points the camera. It stays there until it is told otherwise. */
  shot(s: Shot): Promise<void> {
    const c = this.set.camera; if (s.blend && !this.rush && this.seen) { this.old.p.copy(c.position); this.old.q.copy(c.quaternion); this.old.f = this.fov; this.bl = s.blend; } else this.bl = 0; this.s = s; this.st = 0; this.cr = 0; this.seen = false; if (!s.dur || this.rush) { if (this.rush) this.st = 99; return Promise.resolve(); } return this.until(() => this.s !== s || this.st >= s.dur!, 60);
  }
  /** Called once a frame. Says how much time has gone by on the film's clock. */
  update(rdt: number): number {
    const want = this.pace * (this.held && !this.busy ? this.rest : 1); this.now += (want - this.now) * damp(this.pace < 0.5 || this.now < 0.5 ? 9 : 4, rdt); const dt = rdt * this.now; /* By hand, the camera comes to rest as soon as everything that belongs to the line has happened. People go on breathing. */ this.calm += ((this.held && !this.busy ? 0 : 1) - this.calm) * damp(4, rdt); this.t += dt; this.st += (this.held ? dt : Math.max(dt, rdt * 0.35)) * this.calm;
    for (const t of this.tracks.slice()) { if (!this.tracks.includes(t)) continue; if (t.f(dt, rdt)) { const i = this.tracks.indexOf(t); if (i >= 0) this.tracks.splice(i, 1); t.res(); } } for (const f of [...this.loops.values()]) f(dt);
    for (const [a, s] of this.gaze) { if (!s) a.rig.see(); else { const v = spot(s, _a); a.rig.see(v.x, v.y, v.z); } } return dt;
  }
  /** Sets the camera for this frame. After `update`, and after everybody has moved. */
  picture(rdt: number, shake = 0) {
    const s = this.s, c = this.set.camera; if (!s) return; const k = s.dur ? ease(this.st / s.dur, s.ease) : 1, p = spot(s.from, _a), l = spot(s.at, _b); if (s.to) p.lerp(spot(s.to, _c), k); if (s.onto) l.lerp(spot(s.onto, _c), k);
    if (s.creep) { this.cr = Math.min(1.2, this.cr + s.creep * rdt * this.calm * Math.max(0.3, this.now)); _c.copy(l).sub(p); const d = _c.length(); p.addScaledVector(_c.multiplyScalar(1 / (d || 1)), Math.min(this.cr, d * 0.25)); }
    const G = this.set.dungeon; if (G) { const r = clamp(G.reach(l.x, l.z, p.x, p.z) - 0.03, 0.1, 1); if (r < 0.97) { p.x = lerp(l.x, p.x, r); p.z = lerp(l.z, p.z, r); } } const low = this.set.groundAt(p.x, p.z) + (s.low ?? 0.22); if (p.y < low) p.y = low;
    if (!this.seen) { this.p.copy(p); this.l.copy(l); this.seen = true; } else { this.p.lerp(p, damp(14, rdt)); this.l.lerp(l, damp(9, rdt)); }
    c.position.copy(this.p); c.up.set(0, 1, 0); c.lookAt(this.l); const h = (s.hand ?? 1) * 0.0022, t = this.seed + this.t * 0.9, jolt = shake * 0.03; c.rotateX((Math.sin(t * 1.3) + Math.sin(t * 2.9 + 1) * 0.5) * h + (Math.random() - 0.5) * jolt); c.rotateY((Math.sin(t * 1.1 + 2) + Math.sin(t * 2.3) * 0.5) * h + (Math.random() - 0.5) * jolt); if (s.roll || jolt) c.rotateZ((s.roll ?? 0) + (Math.random() - 0.5) * jolt);
    /* Pictures are made for a wide screen. One that is held upright sees the same width, as far as that goes. */ let f = lerp(s.fov ?? 45, s.zoom ?? s.fov ?? 45, k); if (c.aspect < 1.5) f = (Math.atan(Math.tan((f * Math.PI) / 360) * Math.min(1.9, 1.5 / c.aspect)) * 360) / Math.PI;
    if (this.bl > 0) { const q = clamp(this.st / this.bl), e = EASE.both(q); c.position.lerpVectors(this.old.p, c.position, e); _q.copy(c.quaternion); c.quaternion.copy(this.old.q).slerp(_q, e); f = lerp(this.old.f, f, e); if (q >= 1) this.bl = 0; }
    this.fov = f; if (Math.abs(c.fov - f) > 0.02) { c.fov = f; c.updateProjectionMatrix(); }
  }
  /** Where the camera looks. */
  get eye() { return this.l; }
}
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3(), _q = new THREE.Quaternion();
