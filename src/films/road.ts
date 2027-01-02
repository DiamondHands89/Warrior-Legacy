import * as THREE from 'three';
import { ENEMY } from '../data/enemies';
import type { Spot } from '../engine/film';
import { clamp } from '../engine/util';
import type { Director, Script } from '../game/film';
import type { Fighter } from '../game/fighter';
import { NPCS } from '../story/npcs';
import { Army, NORTH, SOUTH, road } from './army';

/* Ten thousand people, one road, and you. North is down the hill, where they come from; the sun comes up in the east. Places are
 * counted in metres south and metres to the east of the middle of the road. */
const P = (F: Director, z: number, o: number, up: number): [number, number, number] => { const [x, y] = road(z, o); return [x, F.g.groundAt(x, y) + up, y]; };
const put = (F: Director, f: Fighter, z: number, o: number, yaw: number) => { const [x, y] = road(z, o); F.put(f, x, y, yaw); };
const go = (F: Director, f: Fighter, z: number, o: number, sp: number, yaw?: number, on?: boolean) => { const [x, y] = road(z, o); return F.walk(f, x, y, { sp, yaw, on }); };
const army = (F: Director) => F.mem.army as Army, YOU = 142, HER = 129, LINE = 120.5;
/** What somebody does with what they have in their hands. */
const blow = (f: Fighter, big = false): string => { const t = f.rig.wt; return t === 'bow' ? 'shoot' : t === 'staff' ? (big ? 'castG' : 'castF') : t === 'gauntlets' || t === 'none' ? (big ? 'upper' : 'punchR') : t === 'spear' ? (big ? 'over' : 'thrust') : big ? 'over' : 'slashR'; };
/** Everybody who came with you, on both sides of you and a step behind. */
const line = (F: Director, z = YOU) => { put(F, F.hero, z, 0, NORTH); F.g.comps.filter(f => f.alive).forEach((f, i) => { const s = i % 2 ? 1 : -1, n = (i >> 1) + 1; put(F, f, z + 0.7 + n * 0.5, s * (0.5 + n * 1.45), NORTH); f.target = null; F.hold(f, ''); }); };
const ready = (F: Director, on: boolean) => { for (const f of [F.hero, ...F.g.comps]) f.ai.ready = on; };
/** Feet on the road: a thump, a jolt, and pebbles that jump. */
const tramp = (F: Director, near: number) => { const c = army(F).crowd; c.onStep = () => { if (F.rush || F.g.film !== F) return; const k = clamp(1.2 - Math.abs(near - army(F).front) / 90, 0.2, 1); F.g.vfx.shake = Math.max(F.g.vfx.shake, 0.13 * k); F.g.sfx2('step'); F.noise('land', null, 0.5 * k); const [x, , z] = P(F, YOU - 1.6, 0.2, 0); F.g.vfx.p(x, F.g.groundAt(x, z) + 0.03, z, { n: 7, c: 0x9a8468, c2: 0x6e5c48, shape: 3, size: 0.07, end: 1, r: 1.5, flat: true, sp: 0.15, up: 1.5 * k, grav: 8, life: 0.34, add: false, drag: 0 }); }; };
/** The general, on her horse or next to it. */
const her = (F: Director) => army(F).general;
const EAST = Math.PI / 2;

/** Who talks, and how they are seen. */
function says(F: Director, who: string) {
  const A = army(F), h = F.hero; if (who === 'ostler') {
    const G = her(F), n = (F.mem.n = (F.mem.n ?? 0) + 1); F.g.voice = G; F.cue(async () => {
      F.look(h, F.head(G)); F.look(G, F.head(h)); const k = n % 4, up = A.up, z = (G.pos.z), o = (G.pos.x - road(G.pos.z)[0]);
      if (up) { if (k === 1) await F.shot({ from: P(F, z + 2.9, -1.35, 1.25), at: F.head(G, -0.16), fov: 36, zoom: 33, dur: 4, creep: 0.03, blend: 0 }); else if (k === 2) await F.shot({ from: P(F, YOU + 1.5, 0.75, 1.9), at: P(F, z, 0.1, 2.0), fov: 24, zoom: 22, dur: 5, hand: 0.8 }); else if (k === 3) await F.shot({ from: P(F, z + 1.5, -2.3, 2.35), at: F.head(G, -0.1), fov: 31, dur: 4, creep: 0.03 }); else await F.shot({ from: P(F, z + 3.4, 1.5, 0.95), at: P(F, z + 0.4, 0, 2.15), fov: 42, zoom: 39, dur: 4, creep: 0.03 }); }
      else { const sit = G.ai.pose === 'rest', H = sit ? 0.78 : 1.5; if (k % 2) await F.shot({ from: P(F, z + 1.5, o - 0.75, H), at: F.head(G, -0.06), fov: 36, zoom: 33, dur: 4, creep: 0.03 }); else await F.shot({ from: P(F, h.pos.z + 1.15, o + 0.85, sit ? 1.45 : 1.72), at: F.head(G, sit ? -0.42 : -0.12), fov: sit ? 26 : 32, zoom: sit ? 24 : 30, dur: 4, creep: 0.03 }); }
    }); return;
  }
  const f = F.g.voice; if (f && f !== h && F.g.comps.includes(f)) { F.cue(async () => { F.look(f, F.head(her(F))); F.look(h, F.head(f)); await F.shot({ from: F.by(f, 0.42, 1.75, 1.5), at: F.head(f, -0.05), fov: 36, zoom: 33, dur: 3.5, creep: 0.03 }); }); return; }
  /* Someone who is only in your arm. */ if (who !== 'narr' && who !== 'self' && !f) F.cue(async () => { h.rig.surge(0.5); F.lamp(0xff7a4a, F.mark(h), 3); F.look(h, null); void F.wait(1.6).then(() => h.rig.surge(0)); await F.shot({ from: F.by(h, -0.62, 1.7, 1.45), to: F.by(h, -0.5, 1.5, 1.48), at: F.by(h, 0, 0.1, 1.4), fov: 38, dur: 3 }); });
}
/** From the side, with the sun behind everybody, and room for what you might answer. */
const asks = (F: Director, z: number, d = 11, up = 1.6) => F.cue(async () => { await F.shot({ from: P(F, z + 2.6, -d, up), to: P(F, z + 2.2, -d + 0.8, up), at: P(F, z - 1.6, 0, -0.1), fov: 42, dur: 6, blend: 0 }); });

const WHO: Record<string, string> = { none: 'concord,lancer,concord,concord_archer,lancer,concord_champion', all: 'concord,concord,concord,concord_archer,concord,concord' };
/** Whoever else the morning needs, made before it begins and kept out of sight. */
function cast(F: Director) {
  const a = String(F.g.s.flags.act2), show: Fighter[] = [], npc = (id: string) => NPCS.find(q => q.id === id)!; for (const f of front(F)) F.show(f, false);
  if (a === 'fire') { const old = F.extra({ fem: true, robe: true, cloth: 0xffc860, cloth2: 0xffe0a0, armor: 0, metal: 0xfff0c0, hair: 0xfff0d0, hairStyle: 'bun', skin: 0xffd9a0, face: 'round', scale: 0.96 }, null, ...road(126, 27), SOUTH - EAST); F.ghost(old, 0xffb840, 1); show.push(old, ...NPCS.filter(n => n.poi === 'kilnrest').slice(0, 7).map((n, i) => F.extra(n.look, null, ...road(122 + i * 1.5, 19 + (i % 3) * 1.9), SOUTH - EAST))); }
  if (a === 'bell') show.push(F.extra({ ...ENEMY.concord.look, helm: undefined, armor: 1, hair: 0x6a4a30, hairStyle: 'messy', face: 'round', eyes: 'round', brows: 'soft', scale: 0.94, bulk: 0.9 }, { type: 'sword', tier: 1 }, ...road(LINE, -0.6), SOUTH));
  if (a === 'none') show.push(...['sabela', 'ysolt', 'tam'].filter(npc).map((id, i) => F.extra(npc(id).look, null, ...road(158 + i * 0.25, 12 + i * 0.82), NORTH)));
  for (const f of show) F.show(f, false); F.mem.show = show;
}
/** The six at the front who come all the same. */
function front(F: Director) { if (F.mem.six) return F.mem.six as Fighter[]; const ids = (WHO[String(F.g.s.flags.act2)] ?? 'concord,lancer,concord,concord_archer,concord,lancer').split(','); const six = ids.map((id, i) => { const d = ENEMY[id], f = F.extra(d.look, d.weapon ?? null, ...road(LINE - 1.4, (i - 2.5) * 1.55), SOUTH); return f; }); return (F.mem.six = six); }
/** They step into the picture, and the places behind them stay empty. */
const stand = (F: Director) => { const six = front(F); for (const f of six) F.show(f, true); for (let i = 1; i < 13; i++) army(F).crowd.take(0, i); return six; };

/** The same six while they still stand in line, looking up at the sky or down at their boots. The camera comes close to them, and the rest of the army is only good from a distance. */
const faces = (F: Director, up: number) => stand(F).forEach((f, i) => { const o = (i - 2.5) * 1.35; put(F, f, LINE, o, SOUTH); F.look(f, up ? P(F, LINE + (up > 0 ? 3 : 0.55), o, up > 0 ? 8 : 0) : F.head(F.hero)); });

export const vale: Script = {
  title: 'The Vale road', scene: 'road_start', out: 0.8,
  begin(F) { if (F.g.dungeon) return false; const A = (F.mem.army = Army.of(F.g, true)); F.clear(); A.march(91, 2.6); A.ride(true); put(F, A.horse, 100, 0, SOUTH); cast(F); line(F); F.arms(F.hero, false); F.look(F.hero, P(F, 110, 0, 1.5)); tramp(F, YOU); },
  cues: {
    /* You feel it in your knees before you can see it. */
    async march(F) {
      const A = army(F), stop = () => { A.stop(LINE); put(F, A.horse, HER, 0, SOUTH); A.crowd.onStep = null; }; void F.track(() => A.front >= LINE - 0.05, stop); void go(F, A.horse, HER, 0, 2.6, SOUTH).then(() => { if (!F.rush) { F.fx(() => F.noise('stone', A.horse.pos, 0.4)); } }); void F.until(() => A.front >= LINE, 30).then(stop);
      await F.shot({ from: P(F, YOU + 1.5, 0.62, 0.3), to: P(F, YOU + 1.35, 0.55, 0.34), at: P(F, YOU - 7, 0, 0.55), fov: 46, dur: 3.3, hand: 1.2 });
      const G = her(F), v = new THREE.Vector3(); await F.shot({ from: () => v.set(G.pos.x - 7.6, F.g.groundAt(G.pos.x - 7.6, G.pos.z + 6) + 1.1, G.pos.z + 6), at: F.head(G, -0.6), fov: 33, zoom: 30, dur: 3.1, hand: 1.6 });
      await F.shot({ from: P(F, YOU + 6.5, -1.9, 2.5), to: P(F, YOU + 5.2, -1.7, 2.9), at: P(F, HER - 4, 0, 0.9), fov: 40, dur: 3.4 }); await F.until(() => A.front >= LINE, 6);
    },
    /* What you left them with, on top of the mountain. */
    async fire(F) {
      const g = F.g, A = army(F), [old, ...sing] = F.mem.show as Fighter[]; A.crowd.up = 1; for (const f of [old, ...sing]) F.show(f, true); F.fade(old, 0.05); sing.forEach((f, i) => { F.hold(f, 'anthem'); void go(F, f, 122.5 + i * 1.5, 11 + (i % 3) * 1.9, 1.2, undefined, true); }); void go(F, old, 126.5, 16, 1.25, undefined, true);
      F.lamp(0xffb040, F.by(old, 0.4, 1, 3, true), 60); F.loop('gold', () => { if (F.rush) return; const p = old.pos; if (Math.random() < 0.5) g.vfx.p(p.x, p.y + 1, p.z, { c: 0xffc050, c2: 0xff8a30, size: 0.16, r: 3.2, sp: 0.5, up: 1.1, life: 1.5, grav: -0.3 }); if (Math.random() < 0.1) g.vfx.p(p.x - Math.sin(EAST) * -1.5, p.y + 1.6, p.z, { c: 0xffa030, size: 6, end: 1.1, life: 1, sp: 0, alpha: 0.16 }); }); F.noise('choir');
      await F.shot({ from: P(F, 134.5, -2.5, 1.5), to: P(F, 133.6, -0.5, 1.45), at: F.head(old, 0.9), fov: 46, zoom: 38, dur: 4.6 }); await F.shot({ from: P(F, 129.5, 8.2, 1.0), to: P(F, 129, 8.8, 1.05), at: F.head(old, -0.3), fov: 34, dur: 3.5, creep: 0.05 });
    },
    async ice(F) {
      const g = F.g, A = army(F); F.noise('frost'); A.crowd.up = -1; faces(F, -1); F.loop('snow', () => { if (F.rush) return; for (let i = 0; i < 7; i++) { const z = 104 + Math.random() * 36, [x, y] = road(z, (Math.random() - 0.5) * 2.4), h = g.groundAt(x, y); g.vfx.p(x, h + 5 + Math.random() * 2, y, { c: 0xffffff, c2: 0xd8ecff, size: 0.11, end: 0.8, sp: 0.25, up: -2.4, grav: 0, drag: 0, life: 2.4, add: false }); if (i < 2) g.vfx.p(x, h + 0.05, y, { c: 0xeaf6ff, size: 0.5, end: 1, sp: 0, life: 3.5, add: false, alpha: 0.5, flat: true }); } });
      await F.shot({ from: P(F, YOU + 1.2, -0.9, 2.5), to: P(F, YOU - 1, -0.8, 2.3), at: P(F, 118, 0, 1), fov: 38, dur: 4 }); await F.shot({ from: P(F, LINE + 3.1, -2.2, 0.95), to: P(F, LINE + 2.9, 0.4, 0.95), at: P(F, LINE - 1, -0.5, 1.5), onto: P(F, LINE - 1, 1.4, 1.5), fov: 42, dur: 4.5 });
    },
    async bell(F) {
      const g = F.g, A = army(F), [boy] = F.mem.show as Fighter[]; F.show(boy, true); A.crowd.take(0, 6); A.crowd.take(0, 7); F.noise('bell'); void F.shot({ from: P(F, 134, -5.5, 2.2), to: P(F, 133, -5, 2.1), at: P(F, 122, 0, 1.3), fov: 42, dur: 3 });
      F.fx(() => { const [x, , z] = P(F, 128, 0, 0); g.vfx.ring('radiant', x, g.groundAt(x, z), z, 16, 1.6); g.later(0.25, () => g.vfx.ring('radiant', x, g.groundAt(x, z), z, 22, 1.8)); }); await F.wait(2.4); A.crowd.up = 0.6; F.look(boy, F.head(F.hero)); g.voice = boy; void F.shot({ from: P(F, LINE + 1.7, -1.1, 1.42), to: P(F, LINE + 1.5, -1.0, 1.44), at: F.head(boy, -0.08), fov: 34, dur: 4 }); await F.wait(2.6); F.noise('glint', boy.pos); F.fx(() => { boy.chest.y += 0; g.vfx.hit('physical', boy.chest, 0.8); }); F.arms(boy, false); await F.play(boy, 'hitF', 0.8);
      F.loop('crack', () => { if (F.rush || Math.random() > 0.16) return; const [x, y, z] = P(F, LINE - Math.random() * 7, (Math.random() - 0.5) * 14, 1.2); g.vfx.p(x, y, z, { n: 5, c: 0xfff0c0, shape: 1, size: 0.16, sp: 3, life: 0.35 }); F.noise('glint', { x, z }, 0.5); }); await F.shot({ from: P(F, LINE + 5, 5.5, 2.4), to: P(F, LINE + 4.5, 2, 2.3), at: P(F, LINE - 4, 0, 1.3), fov: 44, dur: 3.5 });
    },
    async none(F) {
      const three = F.mem.show as Fighter[]; for (const f of three) { F.show(f, true); F.hold(f, 'link'); } F.noise('wind'); await F.shot({ from: P(F, YOU + 11, -7, 6.5), to: P(F, YOU + 9.5, -6, 7.2), at: P(F, 124, 1, 0), fov: 48, dur: 4.6 }); const m = three[1]; if (m) await F.shot({ from: P(F, 152.5, 10.8, 0.85), to: P(F, 152.9, 11, 0.9), at: F.head(m, -0.35), fov: 36, dur: 3.6 });
    },
    async all(F) {
      const g = F.g, A = army(F); faces(F, 0); F.lamp(0xffb060, P(F, LINE + 4, 2, 5), 30); F.loop('both', () => { if (F.rush) return; for (let i = 0; i < 5; i++) { const [x, y, z] = P(F, 106 + Math.random() * 26, (Math.random() - 0.5) * 20, 0), hot = Math.random() < 0.4; g.vfx.p(x, y + (hot ? 0.5 : 5 + Math.random() * 2), z, hot ? { c: 0xffb050, size: 0.13, sp: 0.3, up: 1.3, life: 1.8, grav: -0.2 } : { c: 0xffffff, size: 0.1, end: 0.8, sp: 0.2, up: -2, drag: 0, life: 2.6, add: false }); } }); void F.shot({ from: P(F, LINE + 9, -3.5, 2.6), to: P(F, LINE + 7.5, -3, 2.5), at: P(F, LINE - 5, 0, 1.6), fov: 42, dur: 3.2 }); await F.wait(2); F.noise('bell', null, 0.7); A.crowd.up = 1; faces(F, 1); await F.wait(1.2); await F.shot({ from: P(F, LINE + 1.9, -3.4, 1.15), to: P(F, LINE + 2, 2.2, 1.2), at: P(F, LINE - 1.2, -1.4, 1.75), onto: P(F, LINE - 1.2, 3, 1.75), fov: 40, dur: 5 });
    },
    /* They have the most to be frightened of. */
    async step(F) { for (const n of ['gold', 'snow', 'crack', 'both']) F.loop(n, null); F.lamp(0, null); for (const f of (F.mem.show as Fighter[]) ?? []) F.show(f, false); army(F).crowd.up = 0; const six = stand(F); six.forEach((f, i) => { put(F, f, LINE - 1.4, (i - 2.5) * 1.55, SOUTH); f.ai.ready = true; void go(F, f, LINE + 1.2 + (i % 2) * 0.5, (i - 2.5) * 1.65, 1.5, SOUTH); F.look(f, F.head(F.hero)); }); F.noise('glint', six[2].pos); await F.shot({ from: P(F, LINE + 4.6, -3.6, 0.7), to: P(F, LINE + 4.4, -1.6, 0.8), at: P(F, LINE, -0.4, 1.25), fov: 42, dur: 4, hand: 1.6 }); },

    async rush(F) {
      const g = F.g, h = F.hero, six = stand(F), mates = g.comps.filter(f => f.alive), A = army(F), v = new THREE.Vector3(); six.forEach((f, i) => { put(F, f, YOU - 16 + (i % 2) * 0.9, (i - 2.5) * 1.5, SOUTH); f.ai.ready = true; }); mates.forEach((f, i) => put(F, f, YOU - 0.3 + (i >> 1) * 1.1, (i % 2 ? 1 : -1) * (2.3 + (i >> 1) * 1.2), NORTH)); put(F, h, YOU, 0, NORTH); ready(F, true); F.noise('roar', six[2].pos); g.ctl.yaw = NORTH; g.ctl.pitch = 0.22;
      // They run
      six.forEach((f, i) => void go(F, f, YOU - 1 - (i % 3) * 1.1, (i - 2.5) * 0.95, 6.6, undefined, true)); void F.shot({ from: P(F, YOU + 3.4, -1.05, 1.75), to: P(F, YOU + 2.9, -1.05, 1.6), at: P(F, YOU - 10, 0.2, 0.95), fov: 46, dur: 1.15, hand: 3 }); await F.wait(1.15);
      void F.shot({ from: () => v.set(six[1].pos.x - 3.4, F.g.groundAt(six[1].pos.x - 3.4, six[1].pos.z + 1.4) + 0.75, six[1].pos.z + 1.4), at: F.by(six[1], 0, 0.5, 1.15, true), fov: 46, dur: 1, hand: 4, roll: -0.03 }); await F.wait(0.95);
      // You do not
      F.pace = 0.45; six.forEach((f, i) => put(F, f, YOU - 9, (i - 2.5) * 1.6, SOUTH)); F.arms(h, true); h.rig.surge(1); F.noise('surge'); F.fx(() => g.vfx.ring('fire', h.pos.x, h.pos.y, h.pos.z, 3, 0.9)); await F.shot({ from: F.by(h, -0.5, 1.6, 1.36), to: F.by(h, -0.4, 1.25, 1.46), at: F.head(h, -0.06), fov: 36, dur: 0.75, ease: 'out', hand: 2 }); F.pace = 1;

      // The first one, and the first thing to press
      const a = six[2]; six.forEach((f, i) => { if (f !== a) put(F, f, YOU - 7.5 - (i % 2), (i - 2.5) * 1.9, SOUTH); }); /* Nobody stands between you and the camera. */ mates.forEach((f, i) => put(F, f, YOU + 2.1 + (i >> 1) * 1.1, (i % 2 ? 1 : -1) * (2.3 + (i >> 1) * 1.2), NORTH)); put(F, a, YOU - 4.6, 0.25, SOUTH); void go(F, a, YOU - 2.1, 0.12, 6.5, SOUTH, true); void F.shot({ from: P(F, YOU - 0.9, -3.3, 1.2), to: P(F, YOU - 1, -2.9, 1.25), at: P(F, YOU - 1.1, 0, 1.35), fov: 40, dur: 1.2, hand: 2.4 }); await F.wait(0.34); /* The blade is up while the ring closes, and comes down as it does. */ void F.play(a, 'over', 1.05, 0.52); await F.wait(0.22);
      const one = await F.press('block', 'Parry'); F.pace = 1;
      if (one) { await F.until(() => !a.act || a.act.t > 0.36, 0.3); void F.play(h, 'parry', 0.6, 0.1); await F.wait(0.08); F.strike(h, a, { react: 'reelF', dur: 1.2, push: 5, sfx: one > 1 ? 'perfect' : 'parry' }); F.fx(() => { g.vfx.ring('radiant', h.pos.x, h.pos.y + 0.9, h.pos.z, 2.4, 0.4); }); F.pace = 0.5; await F.wait(0.16); F.pace = 1; } else { await F.wait(0.13); F.strike(a, h, { react: 'reelGuard', dur: 0.75, push: 4, sfx: 'block' }); await F.wait(0.42); }
      // And what comes of it
      h.yaw = NORTH; void go(F, h, h.pos.z - 1.1, 0.1, 6, NORTH, true); void F.play(h, blow(h), 0.62, 0.24); void F.shot({ from: P(F, YOU + 1.1, 1.5, 1.0), to: P(F, YOU + 0.5, 1.7, 1.05), at: P(F, YOU - 3, 0, 1.2), fov: 48, dur: 0.9, hand: 3 }); await F.wait(0.24); F.strike(h, a, { react: 'hitAir', dur: 1.1, push: 9, sfx: 'crit' }); await F.wait(0.5); F.stop(h); F.hold(a, 'down');

      // Somebody has your back
      const m = mates[0]; if (m) { const b = six[4]; put(F, m, YOU + 0.6, 2.7, NORTH); put(F, b, YOU - 3.6, 2.9, SOUTH); void go(F, b, YOU - 1.5, 2.8, 6, SOUTH, true); void go(F, m, YOU - 0.3, 2.75, 5, NORTH, true); F.look(m, F.head(b)); void F.shot({ from: P(F, YOU - 1.6, 5.6, 1.1), to: P(F, YOU - 1.2, 5.3, 1.15), at: P(F, YOU - 0.9, 2.7, 1.3), fov: 42, dur: 1, hand: 2.6 }); await F.wait(0.2); void F.play(m, blow(m), 0.66, 0.26); await F.wait(0.28); F.stop(m); F.strike(m, b, { react: 'reelHead', dur: 1, push: 6 }); await F.wait(0.42); put(F, b, YOU - 5.2, 3.4, SOUTH); }

      // Then the rest of them at once, and the second thing to press
      const rest = six.filter(f => f !== a), at0 = h.pos.clone(); rest.forEach((f, i) => { const k = (i - 2) * 0.62; put(F, f, YOU - 9.4 + Math.abs(i - 2) * 0.8, Math.sin(k) * 4.4, SOUTH + Math.sin(-k) * 0.6); void go(F, f, YOU - 6.6 + Math.abs(i - 2) * 0.6, Math.sin(k) * 2.9, 4.4, undefined, true); }); put(F, h, YOU - 0.6, 0, NORTH); void at0; void go(F, h, YOU - 3.4, 0, 6.4, NORTH, true); void F.shot({ from: P(F, YOU - 1.2, -4.6, 0.5), to: P(F, YOU - 1.8, -4.2, 0.55), at: F.by(h, 0, 0.4, 1.15, true), fov: 46, dur: 2, hand: 2.4 }); await F.wait(0.3); h.vel.y = 8.4; h.ground = false; void F.play(h, blow(h, true), 1.05, 0.62, { face: false } as any); F.noise('jump', h.pos); await F.wait(0.34);
      const two = await F.press('attack', 'Strike'); F.pace = 1; F.fx(() => { if (h.vel.y > 0) h.vel.y = 0; h.vel.y -= 9; }); await F.until(() => h.ground, 1); F.stop(h); const q = P(F, YOU - 4, 0, 0);
      F.fx(() => { g.vfx.shake = two ? 0.85 : 0.45; if (two) { g.vfx.boom(two > 1 ? 'fire' : 'stone', q[0], q[1], q[2], 4.6); g.vfx.ring('fire', q[0], q[1], q[2], 7, 0.7); } g.vfx.ring('stone', q[0], q[1], q[2], 5, 0.5); g.vfx.p(q[0], q[1] + 0.1, q[2], { n: 40, c: 0xa08c70, shape: 3, size: 0.9, end: 2.4, r: 2, flat: true, sp: 6, up: 1.2, life: 1, add: false, alpha: 0.4 }); }); F.noise(two ? 'boom' : 'heavy'); for (const f of rest) F.strike(h, f, { react: two ? 'hitAir' : 'reelF', dur: two ? 1.3 : 0.9, push: two ? 8 : 3.5, sfx: 'hit' }); if (two) F.pace = 0.4; await F.wait(0.25); F.pace = 1; if (two) void F.wait(0.55).then(() => { for (const f of rest) F.hold(f, 'down'); });

      // You are on your feet, and they are getting up
      await F.wait(0.4); h.rig.surge(0.25); void F.shot({ from: P(F, YOU + 0.4, -3.2, 1.3), to: P(F, YOU + 1.9, -2.2, 2.3), at: F.by(h, 0, 2.5, 1.1, true), fov: 44, zoom: 48, dur: 2.1 }); await F.wait(0.75); for (const f of six) F.hold(f, ''); F.look(h, null); await F.wait(1.1); A.crowd.up = 0;
    },
  },
  says, asks: F => asks(F, 135.5),
  end(F) {
    const g = F.g, h = F.hero, six = g.fighters.filter(f => f.ai.quest === 'vale' && f.alive); army(F).crowd.onStep = null; if (!six.length) return; for (let i = 1; i < 13; i++) army(F).crowd.take(0, i); put(F, h, YOU - 3.2, 0, NORTH); h.iframe = Math.max(h.iframe, 1); g.comps.filter(f => f.alive).forEach((f, i) => put(F, f, YOU - 1.4, (i % 2 ? 1 : -1) * (1.7 + (i >> 1) * 1.5), NORTH)); let soft = F.marks.reduce((a, b) => a + b, 0);
    six.forEach((f, i) => { const k = (i - (six.length - 1) / 2) * 0.44, far = f.def?.ai === 'ranged' ? 9 : 5.4; put(F, f, YOU - 3.2 - Math.cos(k) * far, Math.sin(k) * far * 1.15, SOUTH); f.ai.ready = undefined; if (soft-- > 0) f.hp *= 0.75; }); g.ctl.yaw = NORTH; g.ctl.pitch = 0.22;
  },
};

/** She has seen enough of it, and does the rest herself. */
export const ostler: Script = {
  title: 'General Ostler', scene: 'road_two', out: 0.8,
  begin(F) { if (F.g.dungeon) return false; const A = (F.mem.army = Army.of(F.g)); F.clear(); A.stop(LINE); A.away = false; A.ride(true); put(F, A.horse, HER - 2, 0, SOUTH); line(F); ready(F, true); F.show((F.mem.man = F.extra(ENEMY.concord.look, null, ...road(LINE + 1, 1.5), SOUTH)), false); F.look(F.hero, F.head(A.general)); void go(F, A.horse, HER + 2.5, 0, 1.8, SOUTH); },
  cues: {
    async down(F) {
      const A = army(F), G = A.general, man = F.mem.man as Fighter; F.show(man, true); put(F, A.horse, HER + 2.5, 0, SOUTH); void go(F, man, HER + 3.5, 1.15, 2.4, NORTH + 0.9); void F.shot({ from: P(F, HER + 4.9, -4.7, 1.7), to: P(F, HER + 4.4, -4.1, 1.6), at: P(F, HER + 2.4, -0.4, 1.66), onto: P(F, HER + 2.5, -0.5, 1.4), fov: 42, dur: 3 }); await F.wait(1.1); A.up = false; F.hold(G, ''); F.look(G, null); const [x, , z] = P(F, HER + 2.5, -1.15, 0), x0 = G.pos.x, z0 = G.pos.z, y0 = F.g.groundAt(x0, z0) + 0.85, y1 = F.g.groundAt(x, z); await F.run(0.75, k => { G.pos.set(x0 + (x - x0) * Math.min(1, k * 1.5), y0 + (y1 - y0) * k * k + Math.sin(k * Math.PI) * 0.12, z0 + (z - z0) * k); G.vel.set(0, 0, 0); }, 'flat'); F.put(G, x, z, SOUTH); F.noise('land', G.pos); await F.wait(0.7); void go(F, man, LINE + 1.5, 4.4, 1.5, SOUTH); void go(F, A.horse, LINE + 2.5, 3.4, 1.5, SOUTH); void go(F, G, HER + 4.6, -0.3, 1.4, SOUTH);
      await F.wait(0.5); void F.shot({ from: P(F, HER + 6.6, -1.0, 1.42), to: P(F, HER + 6.3, -0.9, 1.45), at: F.head(G, -0.08), fov: 32, dur: 3.6 }); await F.wait(1); await F.play(G, 'drink', 1.5); await F.wait(0.5);
    },
    async draw(F) {
      const A = army(F), G = A.general, h = F.hero, g = F.g; if (A.up) { A.ride(false); A.up = false; } put(F, G, HER + 4.6, -0.2, SOUTH); put(F, h, YOU - 0.5, 0, NORTH); F.look(h, F.head(G)); F.look(G, F.head(h)); void F.shot({ from: P(F, 137.6, -6.9, 0.9), to: P(F, 137.6, -6, 0.95), at: P(F, 137.6, 0, 1.0), fov: 40, dur: 2.2 }); await F.wait(0.7); G.rig.setWeapon(ENEMY.ostler.weapon ?? null); G.ai.ready = true; F.noise('glint', G.pos); F.fx(() => g.vfx.hit('radiant', G.chest, 0.7)); await F.wait(1.1);
      void F.shot({ from: P(F, YOU + 1.6, 0.95, 1.72), to: P(F, YOU + 1.4, 0.9, 1.68), at: F.head(G, -0.1), fov: 36, zoom: 31, dur: 1, hand: 2 }); await F.wait(0.55); F.noise('wind', G.pos); void F.play(G, 'thrust', 1.1, 0.55, { move: 1 }); void go(F, G, YOU - 2.3, -0.1, 15, SOUTH, true); await F.wait(0.4); put(F, G, YOU - 3.3, -0.1, SOUTH); void go(F, G, YOU - 2.1, -0.1, 7, SOUTH, true); void F.shot({ from: P(F, YOU - 1.5, -3.7, 1.1), at: P(F, YOU - 1.5, 0, 1.2), fov: 44, hand: 3 });
      const k = await F.press('dodge', 'Dodge'); F.pace = 1; if (k) { F.noise('dodge', h.pos); void F.play(h, 'dash', 0.5, 0.1); void go(F, h, YOU - 0.9, 1.7, 9, NORTH - 0.5, true); void go(F, G, YOU - 0.9, -0.5, 9, SOUTH, true); F.pace = k > 1 ? 0.35 : 0.7; await F.wait(0.22); F.pace = 1; put(F, G, YOU - 0.9, -0.5, SOUTH); void F.turn(h, G, 0.12); void F.play(h, blow(h), 0.55, 0.2); await F.wait(0.2); F.strike(h, G, { react: 'reelF', dur: 0.8, push: 3, el: 'radiant', sfx: 'crit' }); await F.wait(0.3); }
      else { await F.wait(0.05); F.stop(G); await F.wait(0.03); F.strike(G, h, { react: 'reelGuard', dur: 0.7, push: 6, el: 'radiant', sfx: 'block' }); await F.wait(0.4); }
      void F.play(G, 'dash', 0.5, 0.1); put(F, h, YOU - 1, 0.2, NORTH); void F.track(() => true); const [x, , z] = P(F, HER + 6, 0, 0), x0 = G.pos.x, z0 = G.pos.z; void F.shot({ from: P(F, YOU + 1.1, -0.75, 1.75), to: P(F, YOU + 1.9, -0.8, 2.1), at: P(F, HER + 6, 0, 0.9), fov: 44, dur: 1.3 }); await F.run(0.5, q => { G.pos.set(x0 + (x - x0) * q, F.g.groundAt(x0 + (x - x0) * q, z0 + (z - z0) * q) + Math.sin(q * Math.PI) * 0.5, z0 + (z - z0) * q); G.yaw = SOUTH; }, 'out'); F.put(G, x, z, SOUTH); F.noise('land', G.pos); await F.wait(0.7);
    },
  },
  says(F, who) { if (who === 'ostler' && F.mem.n === 1 && !army(F).up) F.mem.n = 0; says(F, who); },
  end(F) { const g = F.g, A = army(F), f = g.fighters.find(q => q.ai.quest === 'ostler' && q.alive); A.ride(false); A.away = true; put(F, A.horse, LINE + 2.5, 3.4, SOUTH); if (!f) return; put(F, F.hero, YOU - 1, 0.2, NORTH); put(F, f, HER + 6, 0, SOUTH); f.hp *= 1 - 0.04 * F.marks.reduce((a, b) => a + b, 0); g.ctl.yaw = NORTH; g.ctl.pitch = 0.2; },
};

/** And afterwards, somebody has to find the right form. */
export const form: Script = {
  title: 'A different form', scene: 'road_end', out: 1.2,
  begin(F) { if (F.g.dungeon) return false; const A = (F.mem.army = Army.of(F.g)); F.clear(); A.stop(LINE); A.away = false; A.ride(false); A.general.ai.ready = undefined; A.general.rig.setWeapon(null); put(F, A.horse, LINE + 2.5, 3.4, SOUTH); put(F, A.general, 134, 0.2, SOUTH + 0.25); F.hold(A.general, 'rest'); line(F, 137.6); ready(F, false); F.arms(F.hero, false); F.look(F.hero, F.head(A.general)); },
  cues: {
    async sits(F) { const G = her(F); F.look(G, P(F, 139, -4, 0.1)); void F.shot({ from: P(F, 139.5, -3.6, 1.5), to: P(F, 138.6, -3.1, 1.3), at: P(F, 134.4, 0.3, 0.7), fov: 42, dur: 5 }); await F.wait(1.6); F.look(G, P(F, 133, 4, 0.4)); await F.wait(1.5); F.look(G, F.head(F.hero)); await F.wait(0.8); },
    async pages(F) { const h = F.hero; F.look(h, null); F.hold(h, 'arm'); void F.shot({ from: F.by(h, 0.5, 1.5, 1.35), to: F.by(h, 0.42, 1.2, 1.4), at: F.head(h, -0.16), fov: 38, dur: 7, creep: 0.02 }); await F.wait(4); },
    /* They keep off the flower beds. */
    async home(F) { const A = army(F), G = A.general; F.hold(F.hero, ''); F.look(F.hero, F.head(G)); F.hold(G, ''); void F.shot({ from: P(F, 138.9, 0.9, 1.7), at: F.head(G, -0.2), fov: 38, blend: 0.8 }); await F.wait(1.2); tramp(F, 128); A.leave(); void go(F, G, 112, 2, 1.7, NORTH, true); void go(F, A.horse, 108, 3.4, 1.7, NORTH, true); await F.shot({ from: P(F, 142, -2.6, 2.2), to: P(F, 145, -3.2, 5), at: P(F, 124, 0, 1), fov: 42, zoom: 46, dur: 6 }); },
  },
  says, asks: F => asks(F, 135.9, 6.2, 0.9),
  end(F) { const A = army(F); A.crowd.onStep = null; A.general.ai.pose = undefined; if (F.g.s.quests.parley?.done || F.mem.out) { A.leave(); A.away = true; } },
};
export type { Spot };
