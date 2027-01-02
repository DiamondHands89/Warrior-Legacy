import * as THREE from 'three';
import type { Director, Script } from '../game/film';
import type { Fighter } from '../game/fighter';
import { angDiff } from '../engine/util';
import { CHOIR } from './choir';

/* A man who has been waiting for a long time, and a mark that has not. Distances are counted from the wall he leans on: to his left, up,
 * and into the hall. */
const PI = Math.PI, RED = 0xff5a34, ORDER = ['oressa', 'kharuun', 'ithe', 'dray', 'maelis', 'sill'];
const K = (F: Director) => F.g.keep!, at = (F: Director, x: number, y: number, z: number) => K(F).at(x, y, z), put = (F: Director, f: Fighter, x: number, z: number, yaw = PI) => { const p = at(F, x, 0, z); F.put(f, p[0], p[2], K(F).a + yaw); }, go = (F: Director, f: Fighter, x: number, z: number, sp: number, yaw?: number, on?: boolean) => { const p = at(F, x, 0, z); return F.walk(f, p[0], p[2], { sp, yaw: yaw === undefined ? undefined : K(F).a + yaw, on }); };
/** Six people in a ring, with you in the middle of it. */
const ring = (F: Director, i: number, r = 2.35) => { const c = F.mem.c as THREE.Vector3, a = K(F).a + PI + (i - 2.5) * 0.98 + 0.24; return { x: c.x + Math.sin(a) * r, z: c.z + Math.cos(a) * r, a }; };
const glow = (F: Director, k: number) => { F.loop('glow', null); K(F).glow = k; };
/** Sparks that fly from the stone into an arm. */
const thread = (F: Director, s: number) => { const from = K(F).stone, to = F.mark(F.hero), v = new THREE.Vector3(); let n = 0; return F.run(s, (k, dt) => { if (F.rush) return; n += dt * 90; const e = to(); while (n-- > 1) { const q = Math.min(1, k * 1.25 - Math.random() * 0.25); if (q < 0) continue; v.lerpVectors(from, e, q); const w = Math.sin(q * PI); v.y += w * 0.55 + Math.sin(q * 17 + n) * 0.07 * w; v.x += Math.sin(q * 13 + F.t * 5) * 0.12 * w; F.g.vfx.p(v.x, v.y, v.z, { c: RED, c2: 0xffb070, size: 0.1, life: 0.5, sp: 0.12, up: 0.1 }); } }, 'in'); };
/** A cloak that is laid over somebody who sits against a wall. */
function cover(F: Director) {
  const k = K(F), L = F.hero.rig.look, N = 14, M = 18, g = new THREE.PlaneGeometry(1, 1, N, M), P = g.attributes.position as THREE.BufferAttribute, line = new THREE.CatmullRomCurve3([[0, 0.86, 0.2], [0, 0.83, 0.33], [0, 0.66, 0.5], [0, 0.74, 0.72], [0, 0.62, 0.86], [0, 0.3, 0.98], [0, 0.04, 1.08]].map(q => new THREE.Vector3(...(q as [number, number, number])))), v = new THREE.Vector3();
  const m = new THREE.Mesh(g, new THREE.MeshLambertMaterial({ color: L.cloth ?? 0x8a3a30, side: THREE.DoubleSide })); m.castShadow = m.receiveShadow = true; m.position.set(...k.at(0, 0, 0)); m.rotation.y = k.a; F.g.dungeon!.group.add(m); F.g.dungeon!.props.push({ update() {}, dispose() { g.dispose(); m.material.dispose(); } });
  const lay = (q: number) => { for (let j = 0, i = 0; j <= M; j++) for (let a = 0; a <= N; a++, i++) { const u = (a / N) * 2 - 1, w = j / M, s = Math.min(w, q), b = Math.abs(u); line.getPoint(s, v); const wide = 0.4 + 0.07 * Math.sin(w * 5), drop = Math.pow(b, 2.6) * 0.42 * (0.6 + v.y), fold = Math.sin(u * 8 + w * 3) * 0.014 + Math.sin(u * 15 + 1) * 0.008; P.setXYZ(i, u * wide * (1 - 0.12 * b), Math.max(0.025, v.y - drop + fold + (1 - q) * (1 - w) * 0.05), v.z + fold * 1.5 - b * 0.03); } P.needsUpdate = true; g.computeVertexNormals(); }; lay(0.02); return F.run(1.5, lay, 'out');
}
const bare = (F: Director) => { glow(F, 0); const m = K(F).mark(); if (m) m.mesh.visible = false; };
/** The mark goes over to you, wherever you are standing by then. */
const settle = (F: Director, x: number, z: number, yaw = PI) => { F.hold(F.hero, ''); put(F, F.hero, x, z, yaw); F.mem.c = F.hero.pos.clone(); };

export const mantle: Script = {
  title: 'The mark on the stone', scene: 'mantle_find', out: 1.1,
  begin(F) {
    if (!F.g.dungeon || !F.g.keep?.mark()) return false; F.mem.ghosts = {}; F.arms(F.hero, false); put(F, F.hero, -0.9, 9.4); F.look(F.hero, K(F).stone); const w = F.g.fighters.find(f => f.ai.quest === 'warden' && f.alive); if (w) { F.hold(w, 'down'); F.mem.w = w; } F.clear(w); for (const f of F.g.comps) F.show(f, false);
    for (const id of ORDER) { const q = CHOIR[id], f = F.extra(q.look, q.arm, ...(at(F, 0, 0, 4).filter((_, i) => i !== 1) as [number, number])); F.ghost(f, q.c); if (q.hold) F.hold(f, q.hold); F.mem.ghosts[id] = f; }
  },
  cues: {
    /* The hall, and somebody at the end of it. */
    async hall(F) { F.lamp(0xffc890, at(F, -2.6, 2.6, 6.5), 9); void F.shot({ from: at(F, -2.5, 1.75, 11.3), to: at(F, -1.75, 1.35, 7.2), at: at(F, 0.5, 1, 0.5), onto: at(F, 0.45, 0.75, 0.5), fov: 40, zoom: 34, dur: 7.5, creep: 0.05 }); await go(F, F.hero, -0.35, 4.1, 1.5); },
    /* His hand. */
    async hand(F) { put(F, F.hero, -0.3, 2.9); F.lamp(0xffb890, at(F, 1.9, 1.5, 2), 4); await F.shot({ from: at(F, 1.75, 1.05, 2.05), to: at(F, 1.3, 0.86, 1.2), at: at(F, 0.45, 0.72, 0.5), onto: K(F).stone, fov: 33, zoom: 27, dur: 6.5, creep: 0.02 }); },
    /* It breathes. */
    async breath(F) {
      const s = K(F).stone; F.loop('glow', () => { K(F).glow = 1.35 + 0.75 * Math.sin(F.t * 2.1); }); F.noise('choir'); void F.shot({ from: [s.x + 0.1, s.y + 0.5, s.z + 0.42], at: [s.x, s.y, s.z], fov: 34, zoom: 27, dur: 3.2 }); await F.wait(2.3);
      F.lamp(RED, [s.x, s.y + 0.25, s.z], 9); const h = F.hero; put(F, h, 0.05, 1.9); F.look(h, s); await F.shot({ from: at(F, 0.75, 0.98, 0.72), to: at(F, 0.66, 1.03, 0.86), at: F.head(h, 0.03), fov: 36, dur: 2.6 });
    },
    /* A coat for him. */
    async coat(F) { const h = F.hero; put(F, h, -0.15, 1.75); F.hold(h, 'kneel'); F.look(h, at(F, 0, 0.7, 0.5)); F.lamp(0xffb890, at(F, -1.6, 1.9, 1.9), 7); void F.shot({ from: at(F, -2.3, 1.15, 1.7), to: at(F, -1.95, 1.05, 1.35), at: at(F, 0.1, 0.66, 0.85), fov: 38, dur: 6, creep: 0.03 }); await F.wait(0.7); await cover(F); await F.wait(0.5); bare(F); F.noise('glint', h.pos); await F.wait(0.9); F.hold(h, ''); await F.wait(0.5); F.hold(h, 'arm'); F.look(h, null); await F.wait(0.8); },
    /* A purse for you. */
    async purse(F) { const h = F.hero, p = at(F, -0.2, 0.55, 1.05); put(F, h, -0.3, 1.7); F.hold(h, 'kneel'); F.look(h, p); F.lamp(0xffd080, at(F, -1.1, 0.8, 1.2), 6); F.fx(() => F.g.vfx.p(p[0], p[1], p[2], { n: 16, c: 0xffd060, shape: 1, size: 0.12, sp: 1, up: 1.2, grav: 4, life: 0.7 })); await F.shot({ from: at(F, 0.95, 0.72, 0.75), to: at(F, 0.8, 0.8, 0.85), at: F.head(h, -0.12), fov: 36, dur: 5, creep: 0.02 }); },
    async empty(F) { const h = F.hero, s = K(F).stone; bare(F); void F.shot({ from: [s.x + 0.35, s.y + 0.5, s.z + 0.6], at: [s.x, s.y, s.z], fov: 32, zoom: 29, dur: 2.2 }); await F.wait(1.9); F.hold(h, ''); F.look(h, null); await F.wait(0.1); F.hold(h, 'arm'); F.lamp(0xffb890, at(F, 1, 1.8, 3), 6); await F.shot({ from: at(F, 0.75, 1.3, 0.35), to: at(F, 0.62, 1.34, 0.5), at: F.head(h, -0.2), fov: 38, dur: 2.4 }); },
    /* Company. */
    async sit(F) { const h = F.hero; put(F, h, -1.15, 0.42, 0); F.hold(h, 'rest'); F.look(h, at(F, -0.1, 0.95, 0.6)); F.lamp(0xffb070, at(F, -0.8, 2.4, 2.6), 8); await F.shot({ from: at(F, -0.1, 0.95, 4.6), to: at(F, -0.42, 0.85, 3.3), at: at(F, -0.4, 0.66, 0.4), fov: 32, dur: 8, creep: 0.03 }); },
    async warm(F) { const h = F.hero; F.hold(h, ''); await go(F, h, -0.9, 1.9, 1.3); F.noise('glint', h.pos); bare(F); void F.shot({ from: at(F, 0.5, 1.2, 3.2), to: at(F, 0.35, 1.3, 2.9), at: F.head(h, -0.22), fov: 36, dur: 2.6 }); F.hold(h, 'arm'); F.look(h, null); await F.wait(1.5); },
    /* Any sensible person. */
    async leave(F) { const h = F.hero; put(F, h, -0.1, 2.3, 0); F.look(h, null); F.lamp(0xffc890, F.by(h, 0.7, 2.2, 2.2, true), 8); void F.shot({ from: F.by(h, 0.16, 2.5, 1.5, true), at: F.by(h, 0, 0, 1.2, true), fov: 40, hand: 2 }); await go(F, h, -0.9, 7.2, 1.55); },
    async sleeve(F) { const h = F.hero; put(F, h, -0.9, 7.2, 0); bare(F); F.noise('glint', h.pos); await F.wait(0.25); F.hold(h, 'arm'); await F.shot({ from: F.by(h, 0.5, 1.5, 1.45), to: F.by(h, 0.42, 1.25, 1.42), at: F.mark(h), fov: 36, dur: 2.4 }); },

    /* It is yours now, or the other way round. */
    async burn(F) { const h = F.hero, far = Math.hypot(h.pos.x - at(F, 0, 0, 0)[0], h.pos.z - at(F, 0, 0, 0)[2]) > 5; settle(F, far ? -0.9 : -0.6, far ? 7.2 : 4.3, far ? PI : PI); F.hold(h, 'arm'); F.look(h, null); bare(F); F.lamp(RED, F.mark(h), 3); F.noise('choir'); void F.shot({ from: F.by(h, 0.62, 2.9, 1.25), to: F.by(h, 0.5, 2.2, 1.3), at: F.by(h, 0, 0, 1.25), fov: 40, dur: 2.1, ease: 'in' }); await thread(F, 2); },
    async flare(F) { const h = F.hero; F.lamp(RED, F.mark(h), 26); F.fx(() => { F.g.vfx.shake = 0.7; }); F.noise('boom'); await F.shot({ from: F.by(h, 0.5, 2.2, 0.9), to: F.by(h, 0.5, 4.1, 1.0), at: F.by(h, 0, 0, 1.35), fov: 46, zoom: 42, dur: 1.5, ease: 'out', hand: 3 }); F.lamp(RED, F.mark(h), 5); },
    async arm(F) { const h = F.hero; F.hold(h, 'arm'); F.lamp(0xffc8a0, F.by(h, -1.1, 1.5, 2.1), 2.4); h.rig.surge(0.12); await F.shot({ from: F.by(h, -0.62, 0.98, 1.66), to: F.by(h, -0.42, 0.72, 1.6), at: F.mark(h), fov: 32, zoom: 25, dur: 6, creep: 0.01 }); },
    /* You would rather not. */
    async hide(F) { const h = F.hero; for (const f of Object.values(F.mem.ghosts) as Fighter[]) F.fade(f, 0.62); F.lamp(0xffb890, F.by(h, -0.5, 1.6, 2), 5); void F.shot({ from: F.by(h, -0.3, 2.1, 1.5), to: F.by(h, -0.24, 1.8, 1.46), at: F.by(h, 0, 0.05, 1.36), fov: 40, dur: 3.6 }); await F.wait(0.7); F.hold(h, ''); await F.wait(1.5); F.noise('glint', h.pos, 0.7); F.hold(h, 'arm'); await F.wait(1.1); },
    /* Everybody waits for an answer. */
    async ask(F) { const c = F.mem.c as THREE.Vector3, v = new THREE.Vector3(), t0 = F.t; for (const f of Object.values(F.mem.ghosts) as Fighter[]) { F.fade(f, 0.28); F.look(f, F.head(F.hero)); } F.hold(F.hero, ''); F.lamp(0xffd0a0, [c.x, 3.2, c.z], 8); void F.shot({ from: () => { const a = K(F).a + 0.4 + (F.t - t0) * 0.045; return v.set(c.x + Math.sin(a) * 4.9, 2.5, c.z + Math.cos(a) * 4.9); }, at: [c.x, 0.5, c.z], fov: 42, blend: 1.4 }); await F.wait(1.6); },

    /* Something heard them. */
    async wake(F) {
      for (const f of Object.values(F.mem.ghosts) as Fighter[]) F.fade(f, 1); const h = F.hero, w = F.mem.w as Fighter | undefined; if (!w) { await F.shot({ from: F.by(h, 0.4, 2, 1.5), at: F.head(h), fov: 38, dur: 1.5 }); return; }
      await F.wait(0.5); const y = w.yaw; F.lamp(0xff4a2a, F.by(w, 0.3, 2.2, 0.8), 15); F.look(w, null); void F.shot({ from: F.by(w, 0.42, 5.4, 0.55), to: F.by(w, 0.3, 4.2, 0.5), at: F.by(w, 0, 0, 0.95), onto: F.by(w, 0, 0, 2.05), fov: 42, zoom: 46, dur: 4.2, hand: 1.6 }); await F.wait(1.1); F.noise('stone'); F.fx(() => { F.g.vfx.shake = 0.3; F.g.vfx.p(w.pos.x, 0.2, w.pos.z, { n: 26, c: 0x8a8078, shape: 3, size: 0.6, end: 2.2, sp: 2, r: 0.9, life: 1.4, add: false, alpha: 0.35 }); }); F.hold(w, ''); w.ai.ready = true; await F.wait(1.5); F.noise('roar'); F.fx(() => { F.g.vfx.shake = 0.55; }); w.yaw = y; await F.play(w, 'power', 1.5); 
    },
    /* And you heard it. */
    async go(F) { const h = F.hero, w = F.mem.w as Fighter | undefined; F.arms(h, true); F.lamp(RED, F.mark(h), 8); if (w) { h.yaw = Math.atan2(w.pos.x - h.pos.x, w.pos.z - h.pos.z); F.look(h, null); } F.g.ctl.yaw = h.yaw; F.g.ctl.pitch = 0.2; void F.shot({ from: F.by(h, 0.5, 1.9, 1.35), to: F.by(h, 0.42, 2.3, 1.3), at: F.head(h, -0.08), fov: 40, dur: 1.7 }); F.noise('surge'); await F.play(h, 'power', 1.5); },
  },
  says(F, who) {
    const i = ORDER.indexOf(who), q = F.mem.ghosts?.[who] as Fighter | undefined; if (!q || !F.mem.c) return; const c = F.mem.c as THREE.Vector3, n = (F.mem.n = (F.mem.n ?? 0) + 1), G = F.mem.ghosts as Record<string, Fighter>, p = ring(F, i), h = F.hero; if (!F.mem[who]) { F.mem[who] = true; F.put(q, p.x, p.z, p.a + PI); F.look(q, F.head(h)); } F.g.voice = q; const again = F.mem.last === who; F.mem.last = who;
    F.cue(async () => {
      for (const id of ORDER) if (F.mem[id]) F.fade(G[id], id === who ? 0.12 : 0.6); F.look(h, F.head(q)); F.hold(h, ''); void F.turn(h, p.a, 0.7); F.fx(() => F.g.vfx.p(q.pos.x, 1.1, q.pos.z, { n: n < 7 ? 26 : 8, c: CHOIR[who].c, size: 0.16, r: 0.5, sp: 0.8, up: 1.1, life: 1 })); F.lamp(CHOIR[who].c, [q.pos.x + Math.sin(p.a + 2.4) * 1.1, 1.9, q.pos.z + Math.cos(p.a + 2.4) * 1.1], 9);
      const s = Math.sin(p.a), o = Math.cos(p.a), turn = (n >> 1) % 2 ? 1 : -1, H = q.rig.height,
        /* A torch on the wall right behind somebody you can see through looks like a candle on their head. The camera goes to the side where there is none. */
        lit = (side: number) => { const [b, w] = n % 2 ? [-0.95, 0.6] : [0.75, 0.5], x = c.x + s * b + o * side * w, z = c.z + o * b - s * side * w, a = Math.atan2(q.pos.x - x, q.pos.z - z), d = Math.hypot(q.pos.x - x, q.pos.z - z); return Math.min(1, ...F.g.dungeon!.torches.map(t => { const l = Math.hypot(t.x - x, t.z - z); return l < d ? 1 : Math.abs(angDiff(a, Math.atan2(t.x - x, t.z - z))); })); }, side = lit(turn) > 0.14 || lit(turn) >= lit(-turn) ? turn : -turn; /* From behind your shoulder, or from below, or how you take it. */
      if (again) await F.shot({ from: [c.x + s * 1.15 + o * side * 0.62, 1.5, c.z + o * 1.15 - s * side * 0.62], to: [c.x + s * 1.0 + o * side * 0.58, 1.5, c.z + o * 1.0 - s * side * 0.58], at: F.head(h, -0.04), fov: 34, dur: 3.5, creep: 0.02 });
      else if (n % 2) await F.shot({ from: [c.x - s * 0.95 + o * side * 0.6, 1.62, c.z - o * 0.95 - s * side * 0.6], to: [c.x - s * 0.7 + o * side * 0.55, 1.6, c.z - o * 0.7 - s * side * 0.55], at: [q.pos.x, H * 0.84, q.pos.z], fov: 34, dur: 3, creep: 0.02 });
      else await F.shot({ from: [c.x + s * 0.75 + o * side * 0.5, 1.12, c.z + o * 0.75 - s * side * 0.5], to: [c.x + s * 0.95 + o * side * 0.42, 1.18, c.z + o * 0.95 - s * side * 0.42], at: [q.pos.x, H * 0.87, q.pos.z], fov: 38, dur: 3, creep: 0.02, roll: side * 0.02 });
    });
  },
  asks(F) { if (F.mem.c) return; const h = F.hero; F.cue(async () => { put(F, h, -0.1, 2.3); F.look(h, K(F).stone); F.lamp(0xffb890, at(F, -1.9, 2.1, 3.4), 7); await F.shot({ from: at(F, -1.75, 1.95, 5.5), to: at(F, -1.55, 1.85, 5.1), at: at(F, 0.3, 0.42, 1), fov: 42, dur: 4, creep: 0.03 }); }); },
  end(F) { const w = F.mem.w as Fighter | undefined; if (w) w.ai.ready = undefined; const k = F.g.keep; if (k) k.glow = 1; },
};
