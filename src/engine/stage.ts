import type * as THREE from 'three';
import type { Figure } from './creature';
import type { Element, Vfx } from './vfx';

/* What the engine asks of a game. Big skills and the movements of somebody who is hit have to know who is there, where the ground is
 * and what the time is, and nothing else. A game gives them an object of its own that has at least these parts. */

/** A blow. `m` is its strength; the game decides what that means. */
export interface Blow { m: number; el: Element; type: 'melee' | 'ranged' | 'support'; poise?: number; kb?: number; lift?: number; k?: 'par' | 'red' | 'skill'; crit?: number; heavy?: boolean; from?: THREE.Vector3; quiet?: boolean; stun?: number }

/** One movement being carried out: which clip, how long, when it strikes, and what happens at which moment. */
export interface Action { clip: string; t: number; dur: number; w: number; ev: { t: number; f: () => void }[]; move?: number; turn?: number; cancel?: number; trail?: boolean; tag?: string; drive?: (dt: number, k: number) => void; end?: () => void; armor?: boolean }

/** Anybody who can move, hit and be hit. */
export interface Actor {
  pos: THREE.Vector3; vel: THREE.Vector3; /** Being pushed. */ kb: THREE.Vector3; yaw: number; /** How wide they are. */ r: number; rig: Figure; ground: boolean;
  alive: boolean; /** Seconds left on the floor. */ downT: number; team: number; kind: string; /** Moved by another machine. */ far: boolean; boss: boolean; elite: boolean; iframe: number;
  act: Action | null; maxHp: number; /** How cold they are, for games that count it. */ chillN: number; ai: Record<string, any>; def?: { spd?: number; /** Light weakens 'hollow' ones. */ fam?: string; look: { crust?: unknown } } | null; readonly chest: THREE.Vector3;
  do(clip: string, warp: number, dur: number, o?: Partial<Action>): Action; face(x: number, z: number, k?: number): void; dist(o: Actor): number; distP(x: number, z: number): number; addStatus(s: 'freeze' | 'stun' | 'slow' | 'weak', t: number, d?: number): void;
}

/** The world as the big skills see it. */
export interface Stage {
  scene: THREE.Scene; camera: THREE.Camera; vfx: Vfx; time: number; player: Actor; fighters: Actor[]; /** Walls, when there are any: how much of a straight line is free, from 0 to 1. */ dungeon: { reach(x0: number, z0: number, x1: number, z1: number): number } | null; hud: { veil(color: string, life: number): void };
  groundAt(x: number, z: number): number; sfx(name: string, at?: { x: number; z: number } | null, volume?: number): void; later(t: number, f: () => void): void; tick(t: number, f: (dt: number) => void, end?: () => void): void; slow(scale: number, t: number): void; heal(f: Actor, share: number): void;
  combat: {
    foes(f: Actor): Actor[]; hit(a: Actor, t: Actor, h: Blow): number; area(f: Actor, x: number, z: number, r: number, h: Blow): number; line(f: Actor, x: number, z: number, yaw: number, len: number, w: number, h: Blow): void;
    nearest(f: Actor, p: THREE.Vector3, r: number, skip?: Set<any>): Actor | null; aim(f: Actor, from: THREE.Vector3, t: Actor | null): { yaw: number; pitch: number }; shoot(o: Actor, from: THREE.Vector3, yaw: number, pitch: number, el: Element, shape: string, speed: number, h: Blow, x?: Record<string, any>): unknown;
  };
}
/** Lets a pale copy of somebody do one thing and be gone. */
export type Shade = (f: Actor, x: number, z: number, yaw: number, life: number, tint: number, then: (q: Actor) => void, see?: number) => unknown;
