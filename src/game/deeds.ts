import * as THREE from 'three';
import type { Fighter } from './fighter';
import type { Game } from './game';
import type { WeaponType } from './rig';
import type { Element } from './vfx';
import { SKILL } from '../data/skills';
import { ITEM } from '../data/items';
import { CLASS } from '../data/classes';
import { TAU } from '../core/util';

export interface Move { c: string; w: number; d: number; m: number; r: number; arc: number; lg?: number }
const M = (c: string, w: number, d: number, m: number, r: number, arc: number, lg = 5): Move => ({ c, w, d, m, r, arc, lg });
/** Light combo chains and the heavy attack for each weapon family. */
export const COMBO: Record<WeaponType | 'none', { l: Move[]; h: Move; el?: 'class'; shot?: string }> = {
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

/** Something a fighter decided to do, small enough to send to another machine and complete enough to be done there in the same way. `y` is where they face, `t` whom they aim at. */
export type Deed =
  | { k: 'stop' } | { k: 'jump' } | { k: 'dodge'; y: number; b?: boolean } | { k: 'plunge'; y: number } | { k: 'surge' }
  | { k: 'swing'; h?: boolean; c: number; d?: boolean; y: number; l: number; p: number; t?: Fighter | null }
  | { k: 'skill'; id: string; r: number; y: number; t?: Fighter | null }
  | { k: 'drink'; id: string } | { k: 'throw'; id: string; y: number; t?: Fighter | null }
  | { k: 'lift'; t: Fighter }
  | { k: 'shoot'; el: Element; y: number; t: Fighter } | { k: 'cut'; n: number; y: number } | { k: 'roll'; y: number }
  | { k: 'foe'; i: number; y: number; t: Fighter } | { k: 'rage' }
  /* Not decided so much as suffered, for so many seconds. */
  | { k: 'reel'; s: number } | { k: 'flinch'; s: number };

/** Which attack of a weapon's chain comes next, or the lunge that opens from a run or a roll. */
export function swing(f: Fighter, q: { h?: boolean; c: number; d?: boolean }): Move & { last: boolean } {
  const set = COMBO[f.rig.wt] ?? COMBO.none, n = set.l.length, a = set.l[q.c % n], last = !q.h && q.c % n === n - 1; if (q.h) return { ...set.h, last };
  if (q.d && !set.shot) { const o = set.l[0]; return { ...o, c: 'thrust', w: 0.18, d: 0.45, m: o.m * 1.35, r: o.r + 0.8, arc: 1.4, lg: 14, last }; } return { ...a, last };
}

/** Does it. What it costs, and whether it may be done at all, has been settled by then. */
export function perform(g: Game, f: Fighter, q: Deed) {
  const K = f.kit, me = f === g.player; if ('y' in q && !(q.k === 'dodge' && q.b)) f.yaw = q.y;
  switch (q.k) {
    case 'stop': f.stop(); return;
    case 'jump': f.vel.y = 9.2; f.ground = false; f.blocking = false; g.sfx('jump', f.pos); return;
    case 'dodge': {
      const dir = q.y, back = !!q.b, sp = (back ? 8.5 : 12) * (1 + (K?.d.mod('spd') ?? 0) * 0.5); f.blocking = false; f.ai.perfect = false; f.dodgeT = 0; f.iframe = 0.36 * (1 + (K?.d.mod('dodge') ?? 0)); g.sfx('dodge', f.pos);
      f.do(back ? 'dash' : 'roll', 0.05, back ? 0.36 : 0.52, { tag: 'dodge', drive: (_d, k) => { const e = Math.pow(1 - k, 0.7); f.vel.x = Math.sin(dir) * sp * e; f.vel.z = Math.cos(dir) * sp * e; } }); g.vfx.p(f.pos.x, f.pos.y + 0.1, f.pos.z, { n: 7, c: 0xc8b898, shape: 3, size: 0.4, end: 2.5, sp: 2, flat: true, add: false, alpha: 0.3 }); return;
    }
    case 'swing': {
      const set = COMBO[f.rig.wt] ?? COMBO.none, mv = swing(f, q), heavy = !!q.h, last = mv.last, lunge = q.l, t = q.t ?? null, el: Element = set.el && K ? CLASS[K.s.hero.cls].el : (K?.s.equip.weapon?.el ?? 'physical');
      f.do(mv.c, mv.w, mv.d, { tag: heavy ? 'heavy' : 'light', trail: true, move: set.shot ? 0.45 : 0.08, armor: heavy, drive: () => { const s = f.act!.t; if (lunge && s > mv.w - 0.12 && s < mv.w + 0.02) { f.vel.x = Math.sin(f.yaw) * lunge; f.vel.z = Math.cos(f.yaw) * lunge; } }, ev: [{ t: Math.max(0, mv.w - 0.09), f: () => g.sfx(heavy || mv.m > 1.5 ? 'heavy' : 'swing', f.pos) }, { t: mv.w, f: () => {
        if (set.shot && mv.c !== 'castG') { const o = f.rig.handPos(new THREE.Vector3()), A = t ? g.combat.aim(f, o, t) : { yaw: f.yaw, pitch: q.p }, n = heavy ? 1 : last ? 3 : 1; if (el !== 'physical') g.sfx(el, f.pos, 0.6); for (let i = 0; i < n; i++) g.combat.shoot(f, o, A.yaw + (i - (n - 1) / 2) * 0.09, A.pitch, el, set.shot, heavy ? 50 : set.shot === 'arrow' ? 40 : 28, { m: mv.m / (n > 1 ? 2 : 1), el, type: 'ranged', heavy, kb: heavy ? 6 : 2, poise: heavy ? 26 : 6 }, { tgt: t, home: t ? 3 : 0, pierce: heavy, size: heavy ? 1.6 : 0.85 }); return; }
        const r = mv.r, ov = mv.c === 'over' || mv.c === 'castG'; if (ov) { const x = f.pos.x + Math.sin(f.yaw) * 1.6, z = f.pos.z + Math.cos(f.yaw) * 1.6; g.vfx.ring(el, x, g.groundAt(x, z), z, heavy ? 3.2 : 1.8); if (heavy) { g.vfx.boom(el, x, g.groundAt(x, z), z, 2.4); g.sfx('stone', f.pos, 0.7); } } if (el !== 'physical' || heavy || last) g.vfx.arc(el, f.pos.x, f.pos.y + 1, f.pos.z, f.yaw, r, mv.c === 'over' ? 1.35 : mv.c === 'slashL' ? -0.2 : 0.2, mv.c === 'slashL', 0.24, 0.9);
        const n = g.combat.sweep(f, r, mv.arc, { m: mv.m, el, type: 'melee', heavy: heavy || last, kb: heavy ? 7 : last ? 5 : 1.6, poise: (heavy ? 17 : 8) * mv.m, lift: mv.c === 'upper' ? 5 : 0 }); if (n && K) f.ki = Math.min(K.d.ki, f.ki + 2.5 + mv.m * 1.5);
      } }] }); return;
    }
    case 'plunge': { let done = false; f.do('over', 0.3, 1.2, { trail: true, armor: true, drive: () => { if (!done) { f.vel.y = Math.min(f.vel.y, -13); if (f.act!.t > 0.26 && !f.ground) f.act!.t = 0.26; if (f.ground) { done = true; f.act!.t = 0.62; const el = K?.s.equip.weapon?.el ?? 'physical'; g.vfx.boom(el, f.pos.x, f.pos.y, f.pos.z, 2.6); g.sfx('boom', f.pos, 0.6); g.combat.area(f, f.pos.x, f.pos.z, 2.9, { m: 2, el, type: 'melee', heavy: true, kb: 6, poise: 30 }); } } } }); return; }
    case 'skill': f.blocking = false; g.combat.cast(f, q.id, q.r, q.t ?? null); if (me) g.hud.skillName(SKILL[q.id].name, SKILL[q.id].el); return;
    case 'surge': g.surgeUp(f); return;
    case 'drink': f.blocking = false; f.do('drink', 0.45, 0.8, { move: 0.4, ev: [{ t: 0.45, f: () => g.quaff(f, q.id) }] }); return;
    case 'throw': { const u = ITEM[q.id].use!, t = q.t ?? null; f.do('castF', 0.3, 0.6, { ev: [{ t: 0.3, f: () => { const o = f.rig.handPos(new THREE.Vector3()), a = g.combat.aim(f, o, t); g.combat.shoot(f, o, a.yaw, a.pitch + 0.2, u.bomb!, 'rock', 18, { m: 2.6, el: u.bomb!, type: 'ranged', heavy: true, kb: 6, poise: 30 }, { r: 3.2, grav: 9, size: 0.5 }); } }] }); return; }
    case 'lift': f.face(q.t.pos.x, q.t.pos.z); f.do('gather', 0.7, 1, { tag: 'lift', ev: [{ t: 0.7, f: () => g.lift(f, q.t) }] }); return;
    /* Companions */
    case 'shoot': f.do(q.el === 'physical' ? 'shoot' : 'castF', 0.38, 0.8, { ev: [{ t: 0.38, f: () => { if (!q.t.alive) return; const o = f.rig.handPos(new THREE.Vector3()), a = g.combat.aim(f, o, q.t); g.sfx('swing', f.pos, 0.6); g.combat.shoot(f, o, a.yaw, a.pitch, q.el, q.el === 'physical' ? 'arrow' : 'orb', 30, { m: 1, el: q.el, type: 'ranged' }, { tgt: q.t, home: 2 }); } }] }); return;
    case 'cut': { const n = q.n % 3, hv = f.rig.wt === 'hammer', w = hv ? 0.42 : 0.26; f.do(f.rig.wt === 'spear' ? ['thrust', 'slashL', 'thrust'][n] : ['slashR', 'slashL', 'over'][n], w, w + 0.35, { trail: true, move: 0.2, ev: [{ t: w, f: () => { g.sfx(hv ? 'heavy' : 'swing', f.pos, 0.7); g.combat.sweep(f, 2.9, 1.9, { m: hv ? 1.3 : 1, el: 'physical', type: 'melee' }); } }] }); return; }
    case 'roll': f.iframe = 0.35; f.do('roll', 0.1, 0.5, { drive: () => { f.vel.x = Math.sin(q.y) * 8; f.vel.z = Math.cos(q.y) * 8; } }); return;
    /* Everything else */
    case 'foe': g.combat.enemyAttack(f, f.def!.atk[q.i], q.t); return;
    case 'rage': g.enrage(f); return;
    case 'reel': f.stagger(q.s); return;
    case 'flinch': f.do('hit', Math.min(0.1, q.s / 4), q.s, { tag: 'hit' }); return;
  }
}

/** Walking, running and catching one's breath: how fast a hero goes with the stick pushed `m` of the way, and what that does to stamina and ki. Says whether they are running. */
export function stride(g: Game, f: Fighter, dt: number, m: number, want: boolean): boolean {
  const K = f.kit!, d = K.d, fight = g.inCombat, spd = 1 + d.mod('spd') + f.mod('spd') + (K.surging ? 0.18 : 0); if (f.stam <= 1) K.spent = true; else if (f.stam > 25) K.spent = false;
  const run = want && m > 0.5 && f.stam > 1 && !f.blocking && !K.spent && f.dodgeT > 0.3; f.speed = m * (f.blocking ? 2.2 : run ? 8.8 : g.dungeon || fight ? 5.2 : 5.8) * spd * (g.inWater && f === g.player ? 0.6 : 1);
  const sprint = run && f.ground && !f.busy; f.ai.stamT = Math.max(0, (f.ai.stamT ?? 0) - dt); if (sprint) f.stam -= dt * (fight ? 13 : 5); else if (!f.busy && !f.ai.stamT) f.stam = Math.min(d.stam, f.stam + dt * (f.blocking ? 11 : 34) * (1 + d.mod('sregen') + f.mod('sregen')));
  f.ki = Math.min(d.ki, f.ki + dt * (3 + Math.sqrt(d.stat.spi) * 0.42) * (1 + d.mod('kregen') + (K.surging ? 1.5 : 0)) * (fight ? 1 : 2.2)); return sprint;
}
/** Takes stamina for something, if there is enough breath left to start it. */
export function spend(f: Fighter, n: number) { if (f.stam < 4) return false; f.stam = Math.max(0, f.stam - n); f.ai.stamT = 0.55; return true; }
/** How long a hero must wait before using a skill again. */
export const rest = (f: Fighter, id: string) => SKILL[id].cd * (1 - Math.min(0.55, f.kit!.d.mod('cdr')));
export const COST = { light: 6, heavy: 26, dodge: 21 };
