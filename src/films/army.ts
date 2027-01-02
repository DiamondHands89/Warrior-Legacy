import { ENEMY } from '../data/enemies';
import { mount, type Creature } from '../engine/creature';
import { Crowd } from '../engine/crowd';
import type { Look } from '../engine/rig';
import type { Left } from '../game/film';
import { Fighter } from '../game/fighter';
import type { Game } from '../game/game';

/* The Concord, on the Vale road. It comes up the hill from the north, and it stays where it was stopped until somebody tells it to go home. */
const LEAN = Math.atan2(10, 100), C = Math.cos(LEAN), S = Math.sin(LEAN), FILES = 14, GAP = 1.25, ROW = 1.55;
/** A place on the road: how far south, and how far to the east of its middle. */
export const road = (z: number, o = 0): [number, number] => [(z < 60 ? 0 : (z - 60) * 0.1) + o * C, z - o * S];
/** Which way the army looks, and which way you do. */
export const SOUTH = LEAN, NORTH = LEAN + Math.PI;
const far = (z: number) => (z < 60 ? z + 40 : 100 + (z - 60) / C), HORSE: Look = { kind: 'hoofed', breed: 'horse', fur: 0x9698a4, fur2: 0x4c4c58, hair: 0xd8d6d8, cloth: 0x2c4468, cloth2: 0x5a3524, metal: 0xd8b45a };

export class Army implements Left {
  crowd: Crowd; horse: Fighter; general: Fighter; /** She is in the saddle. */ up = true; /** She is somewhere else just now. */ away = false; private gone = new Map<number, boolean>(); private buf: { x: number; z: number; r: number }[] = []; private home = false;
  static of(g: Game, fresh = false): Army { let a = g.left.get('army') as Army | undefined; if (a && fresh) { a.dispose(); g.left.delete('army'); a = undefined; } if (!a) { a = new Army(g); g.left.set('army', a); } return a; }
  constructor(public g: Game) {
    const few = g.q.parts < 900; this.crowd = new Crowd([[0, -40], [0, 60], [14, 200]], { files: FILES, ranks: few ? 24 : 38, detail: 3, gap: GAP, row: ROW, free: (x, z) => this.free(x, z) }); g.scene.add(this.crowd.group);
    this.horse = new Fighter(g, 'npc', HORSE, null); const d = ENEMY.ostler; this.general = new Fighter(g, 'hero', { ...d.look }, d.weapon ?? null, true); this.general.name = d.name; this.general.rig.setWeapon(null); g.scene.add(this.horse.rig.group, this.general.rig.group); if (this.general.ribbon) g.scene.add(this.general.ribbon.m); this.general.ai.pose = 'ride'; this.stop(120);
  }
  /** Nobody stands inside a tree. */
  private free(x: number, z: number) { const k = Math.round(x) * 4096 + Math.round(z); let v = this.gone.get(k); if (v === undefined) { this.buf.length = 0; this.g.props.circles(x, z, this.buf); v = !this.buf.some(c => Math.hypot(c.x - x, c.z - z) < c.r + 0.7); this.gone.set(k, v); } return v; }
  /** Where the first rank is. */
  get front() { const f = this.crowd.front; return f < 100 ? f - 40 : 60 + (f - 100) * C; }
  /** The whole army, with its first rank here. */
  stop(z: number) { this.crowd.front = far(z); this.crowd.speed = 0; }
  march(z: number, sp: number) { this.crowd.front = far(z); this.crowd.speed = sp; }
  /** They turn round. */
  leave() { this.home = true; this.crowd.up = 0; this.crowd.speed = -2; }
  ride(on: boolean) { this.up = on; this.general.ai.pose = on ? 'ride' : undefined; this.general.rig.hold = on ? 'ride' : ''; if (on) this.general.rig.setWeapon(null); }
  update(dt: number) {
    const g = this.g, p = g.player, q = g.s?.quests.parley, H = this.horse, G = this.general; if (!g.s || g.dungeon || p.distP(8, 140) > 210 || (!g.film && g.mode !== 'dialog' && !this.home && (!q || q.done || q.s < 5)) || (this.home && this.front < -30)) return false;
    this.crowd.update(dt, (x, z) => g.groundAt(x, z)); H.update(dt); if (this.up) { G.pos.copy(H.pos); G.yaw = H.yaw; G.vel.set(0, 0, 0); } G.rig.says = g.saying && g.voice === G; G.update(dt); G.rig.group.visible = !this.away; if (this.up) mount(G.rig, H.rig as unknown as Creature);
    /* Ten thousand people are as good as a wall. */ if (!g.film && !this.home) for (const f of g.fighters) { const k = f.pos.z - this.front, o = (f.pos.x - road(f.pos.z)[0]) / C, w = (FILES / 2) * GAP + 1; if (k > 0.9 || k < -60 || Math.abs(o) > w) continue; const [x, z] = k > -3 ? road(this.front + 0.9, o) : road(f.pos.z, Math.sign(o) * w); f.pos.x = x; f.pos.z = z; } return true;
  }
  dispose() { this.crowd.dispose(); for (const f of [this.horse, this.general]) { f.rig.group.removeFromParent(); f.dispose(); } }
}
