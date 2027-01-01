import * as THREE from 'three';
import { Fighter } from './fighter';
import type { Game } from './game';

/* Pale copies of a hero that do one thing and are gone. Nobody can touch them, and whatever they do counts as done by the one they belong to. */
const spare: { k: string; f: Fighter }[] = [];
/** Takes a shade of `f` out of the air at a place. It lives for `life` seconds; `then` gives it something to do. */
export function shade(g: Game, f: Fighter, x: number, z: number, yaw: number, life: number, tint: number, then: (q: Fighter) => void, see = 0.3) {
  const own = f.real ?? f, look = own.rig.look, k = JSON.stringify([look, own.wl]), i = spare.findIndex(q => q.k === k), q = i >= 0 ? spare.splice(i, 1)[0].f : new Fighter(g, 'hero', { ...look, mantle: undefined }, own.wl);
  q.g = g; q.real = own; q.kit = own.kit; q.team = own.team; q.id = own.id; q.far = false; q.lv = own.lv; q.atk = own.atk; q.mul = own.mul; q.maxHp = q.hp = own.maxHp; q.alive = true; q.downT = 0; q.act = null; q.st = {}; q.buffs = own.buffs; q.ai = {}; q.iframe = 99; q.pos.set(x, g.groundAt(x, z), z); q.vel.set(0, 0, 0); q.kb.set(0, 0, 0); q.yaw = yaw; q.freeze = 0; q.speed = 0; q.far = own.far;
  const R = q.rig, c = new THREE.Color(tint), u = R.u; R.clip = ''; R.group.visible = true; g.scene.add(R.group); if (q.ribbon) { q.ribbon.col.set(tint); g.scene.add(q.ribbon.m); } u.uRim.value.set(tint).multiplyScalar(2.2); let t = 0;
  const wisps = () => g.vfx.p(q.pos.x, q.pos.y + 1, q.pos.z, { n: 12, c: tint, size: 0.24, r: 0.5, sp: 1.6, up: 1.4, life: 0.5, alpha: 0.7 }); wisps();
  g.tick(life, dt => { t += dt; q.flashC.copy(c); q.flash = 0.42; q.update(dt); q.flash = 0.42; u.uSee.value = see; u.uDis.value = t > life - 0.25 ? Math.min(1, 1 - (life - t) / 0.25) : 0; }, () => { wisps(); q.act = null; R.clip = ''; R.group.removeFromParent(); q.ribbon?.m.removeFromParent(); u.uDis.value = u.uSee.value = 0; if (spare.length < 10) spare.push({ k, f: q }); else q.dispose(); });
  then(q); return q;
}
/** Throws the spare ones away, after a change of clothes or between worlds. */
export function noShades() { for (const q of spare.splice(0)) q.f.dispose(); }
