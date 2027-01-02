import * as THREE from 'three';
import { Film, type Cast, type Spot } from '../engine/film';
import type { Look, WeaponLook } from '../engine/rig';
import type { Act } from '../core/input';
import { clamp } from '../engine/util';
import { Fighter } from './fighter';
import type { Game } from './game';
import { settings } from './state';
import { bars, prompt } from '../ui/film';

/** One cutscene. Its cues are called from the story with `@cut name`; the words stay in the story, where they always were. */
export interface Script {
  /** What it is called among the memories. */ title: string; /** The scene of the story it begins with. */ scene: string; /** Time nearly stops while a battle waits for the player; people who are only talking go on breathing. */ rest?: number; /** Seconds from the last picture into the game. */ out?: number;
  /** Sets the stage. Says no when something it needs is missing: then the words are spoken without pictures. */ begin(F: Director): boolean | void; cues: Record<string, (F: Director) => Promise<unknown> | void>;
  /** Somebody is about to speak. `who` is the name in the script. */ says?(F: Director, who: string): void; /** The player has to choose. */ asks?(F: Director): void; /** Puts everything away. */ end?(F: Director): void;
}
/** Something that is still there after a film: an army, for instance. `update` says whether it still is. */
export interface Left { update(dt: number): boolean; dispose(): void }
interface Ghost { tint: number; see: number; want: number }

/** Plays a cutscene with the people of the game. */
export class Director extends Film {
  /** People who are only here for the film. */ extras: Fighter[] = []; private ghosts = new Map<Fighter, Ghost>(); private hidden = new Set<Fighter>(); private bare = new Set<Fighter>(); /** The camera has just jumped somewhere else. */ fresh = false; private want: Act | null = null; private hit = false; /** How well the timed presses went, 0 to 2 for each. */ marks: number[] = []; /** Things a script wants to remember. */ mem: Record<string, any> = {};
  constructor(public g: Game, public id: string, public script: Script) { super(g as any); this.rest = script.rest ?? 1; for (const f of g.fighters) { f.moveDir.set(0, 0, 0); f.speed = 0; f.blocking = false; } }
  get hero(): Fighter { return this.g.player; }

  /* ---------- People ---------- */
  /** Somebody who is only needed here. */
  extra(look: Look, weapon: WeaponLook | null, x: number, z: number, yaw = 0): Fighter { /* Built on the spot: nobody may be missing from a picture. Whoever a film needs is best asked for in `begin`, and hidden until then. */ const f = new Fighter(this.g, weapon ? 'hero' : 'npc', { ...look }, weapon, !!weapon, false); this.g.scene.add(f.rig.group); if (f.ribbon) this.g.scene.add(f.ribbon.m); this.extras.push(f); this.put(f, x, z, yaw); return f; }
  /** Makes somebody out of light. `see` is how much shows through them: 1 is not there at all. */
  ghost(f: Fighter, tint: number, see = 1) { this.ghosts.set(f, { tint, see, want: see }); f.rig.spirit(tint); f.rig.u.uSee.value = see; f.rig.group.visible = see < 0.97; }
  /** Lets somebody made of light come or go. */
  fade(f: Fighter, see: number) { const q = this.ghosts.get(f); if (q) { q.want = see; if (this.rush) q.see = see; } }
  /** Puts somebody's weapon away for as long as the film lasts, or gives it back. */
  arms(f: Fighter, on: boolean) { if (on) { if (this.bare.delete(f)) f.rig.setWeapon(f.wl && f !== this.hero ? f.wl : this.g.heroWeapon()); } else { this.bare.add(f); f.rig.setWeapon(null); } }
  /** One lamp that only this film has. It goes where it is told and goes out at the end. */
  lamp(c: number, at: Spot | null, i = 10) { const L = this.g.vfx.lights, q = L[L.length - 1]; if (!at) { q.t = q.d = 1; q.i = 0; this.loop('lamp', null); return; } q.l.color.set(c); q.t = 0; q.d = 1e9; q.i = i; const v = new THREE.Vector3(), put = () => { q.l.position.copy(Array.isArray(at) ? v.set(...at) : typeof at === 'function' ? at() : at); q.t = 0; q.d = 1e9; }; put(); this.loop('lamp', put); }
  /** Where the Mantle is on somebody's arm. */
  mark(f: Fighter): () => THREE.Vector3 { const v = new THREE.Vector3(); return () => f.rig.markPos(v); }
  /** Nobody gets into the picture who was not asked. */
  clear(...keep: (Fighter | undefined)[]) { const C = this.g.combat; for (const s of C.shots) s.m.removeFromParent(); C.shots = []; C.dangers = []; for (const f of this.g.fighters) if (f !== this.hero && f.kind !== 'npc' && f.kind !== 'comp' && !keep.includes(f)) this.show(f, false); }
  show(f: Fighter, on: boolean) { if (on) this.hidden.delete(f); else this.hidden.add(f); f.rig.group.visible = on; }
  /** A blow that only looks like one. */
  strike(a: Cast, b: Fighter, o: { clip?: string; react?: string; dur?: number; el?: 'physical' | 'radiant' | 'fire'; push?: number; sfx?: string } = {}) {
    this.stop(b); if (this.rush) return; const g = this.g, x = b.pos.x - a.pos.x, z = b.pos.z - a.pos.z, l = Math.hypot(x, z) || 1, p = b.chest.clone(); g.vfx.hit(o.el ?? 'physical', p, 1.15, true); g.vfx.shake = Math.max(g.vfx.shake, 0.35); this.noise(o.sfx ?? 'hit', b.pos); if (o.react) b.do(o.react, 0.15, o.dur ?? 0.8, { tag: 'hit' }); b.kb.set((x / l) * (o.push ?? 3), 0, (z / l) * (o.push ?? 3)); b.flash = 1; b.flashC.set(1, 1, 1);
  }
  /** A sound, for those who are watching. Without a place, it is heard from everywhere. */
  noise(n: string, at: { x: number; z: number } | null = null, v = 1) { if (this.rush) return; if (!at) { this.g.sfx2(n); return; } const c = this.set.camera.position; this.g.sfx(n, null, v * clamp(1.25 - Math.hypot(at.x - c.x, at.z - c.z) / 42)); }

  /* ---------- A moment to take ---------- */
  /** Time slows down, and something has to be pressed: 0 is a miss, 1 is in time, 2 is at the right moment. Missing one never costs anything. */
  async press(act: Act, label: string, o: { secs?: number; slow?: number } = {}): Promise<number> {
    if (this.rush) return 0; const secs = o.secs ?? 1.7, P = prompt(this.g, act, label, () => { this.hit = true; }), was = this.pace; let k = 0, got = 0; this.want = act; this.hit = false; this.pace = o.slow ?? 0.09;
    await this.track((_, rdt) => { k += rdt / secs; P.set(Math.min(1, k)); if (settings.filmHelp && k > 0.78) this.hit = true; if (this.hit) { this.hit = false; if (k > 0.25) { got = k > 0.6 ? 2 : 1; return true; } } return k >= 1.05; }); this.want = null; this.pace = was; P.end(this.rush ? -1 : got); if (this.rush) return 0;
    this.marks.push(got); if (got) { this.g.surge(got * 12); this.noise(got > 1 ? 'perfect' : 'parry'); } return got;
  }
  /** What was pressed since the last frame. True when it was meant for the film. */
  keys(q: Act[]) { if (this.want && q.includes(this.want)) this.hit = true; }

  /* ---------- Every frame ---------- */
  frame(rdt: number) {
    const g = this.g, c = this.set.camera, dt = this.update(rdt), was = c.position.clone(); for (const f of this.bare) if (f.rig.weapon) f.rig.setWeapon(null); for (const f of g.fighters) { if (f.kind === 'npc' && (g.dungeon || f.npc.hide || f.distP(c.position.x, c.position.z) > 90)) { f.rig.group.visible = false; continue; } f.rig.group.visible = !this.hidden.has(f); f.rig.says = g.saying && g.voice === f; f.combatT = f.ai.ready ? 1 : 0; f.update(dt); }
    for (const f of this.extras) { const q = this.ghosts.get(f); if (q) { q.see += (q.want - q.see) * Math.min(1, dt * 3.2); } f.rig.says = g.saying && g.voice === f; f.combatT = f.ai.ready ? 1 : 0; f.update(dt); if (q) { f.rig.u.uSee.value = clamp(q.see); f.rig.group.visible = q.see < 0.97; } else f.rig.group.visible = !this.hidden.has(f); }
    g.stay(dt); g.vfx.update(dt, c.position); this.picture(rdt, g.vfx.shake * (g.shakeOn ? 1 : 0)); const e = this.eye, d = Math.min(20, e.distanceTo(c.position)); this.focus.copy(e).sub(c.position).setLength(d).add(c.position); this.focus.y = g.groundAt(this.focus.x, this.focus.z); this.fresh = was.distanceToSquared(c.position) > 4;
  }

  /* ---------- From the story ---------- */
  cut(name: string) { const q = this.script.cues[name]; if (!q) { console.warn('no cue', name); return; } this.cue(() => q(this)); }
  /** The rest of it, up to the next question, goes by at once. */
  hurry() { this.skip = true; this.held = false; this.finish(); }
  /** The player is needed again. */
  halt() { this.skip = false; }
  says(who: string) { this.script.says?.(this, who); }
  asks() { this.script.asks?.(this); }
  /** It never began. */
  drop() { this.free(); for (const f of this.extras) { f.rig.group.removeFromParent(); f.dispose(); } this.extras = []; }
  /** Over: everybody who came for the film leaves, and the camera glides back to where it belongs. */
  async close() {
    const g = this.g; this.finish(); await this.done(); this.rush = true; this.script.end?.(this); this.lamp(0, null); for (const f of [...this.bare]) this.arms(f, true); this.free(); for (const f of this.extras) { f.rig.group.removeFromParent(); f.dispose(); } this.extras = []; for (const f of g.fighters) { f.ai.pose = undefined; f.ai.ready = undefined; f.moveDir.set(0, 0, 0); f.speed = 0; f.stop(); f.rig.group.visible = true; }
    bars(false); g.film = null; const c = this.set.camera; g.after = { t: 0, d: this.skip ? 0 : this.script.out ?? 0.9, p: c.position.clone(), q: c.quaternion.clone(), f: c.fov }; g.camSnap = true;
  }
}
/** How the camera gets from the last picture of a film into the game. */
export interface After { t: number; d: number; p: THREE.Vector3; q: THREE.Quaternion; f: number }
