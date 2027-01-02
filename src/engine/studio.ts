import * as THREE from 'three';
import { ARTS } from './arts';
import { Creature, figure, mount, type Figure } from './creature';
import { Dungeon } from './dungeon';
import { Env } from './env';
import type { Film } from './film';
import { fit, store } from './fitting';
import { Geo, P, paintMat } from './geo';
import type { Ground, Land } from './land';
import { flatMark } from './mark';
import { CLIPS, clipAt } from './moves';
import { Pace, chip, type Chip } from './pace';
import { Props, Settlements } from './props';
import { reaction } from './react';
import { Rig, type Look, type WeaponLook } from './rig';
import type { Action, Actor, Blow, Stage } from './stage';
import { Terrain } from './terrain';
import { Ribbon, Vfx, shotMesh, streak, type Element } from './vfx';
import { angDiff, clamp, damp, lerp } from './util';

/* Everything between an empty page and a picture that moves. A large game takes the parts it wants: `gauge`, `tune`, `painter` and `warm`.
 * A small one starts with `Studio`, which has land, light, people, blows and big skills ready to use. */

const SHINE = paintMat({ rim: true });

/* ---------- How much detail ---------- */
export interface Quality { /** Size of the shadow sheet, 0 for none. */ shadow: number; grass: number; /** Flakes, drops or sparks in the air. */ wx: number; /** How far off plants are drawn, and the land in full detail. */ range: number; chunk: number; /** Most dots per point of the page. */ px: number; lights: number; parts: number }
/** Low, middle and high. */
export const QUALITY: Quality[] = [{ shadow: 0, grass: 2200, wx: 220, range: 135, chunk: 190, px: 1, lights: 2, parts: 900 }, { shadow: 1024, grass: 7000, wx: 420, range: 185, chunk: 240, px: 1.5, lights: 3, parts: 1700 }, { shadow: 2048, grass: 15000, wx: 700, range: 240, chunk: 290, px: 2, lights: 4, parts: 3000 }];
export interface Gauge { level: number; q: Quality; chip: Chip; /** A phone or a tablet. */ coarse: boolean }
/** Finds out what this device can do. `wish` is 0, 1 or 2 when somebody has chosen, and −1 when not. */
export function gauge(wish = -1): Gauge {
  const coarse = matchMedia('(pointer: coarse)').matches, C = chip(), level = wish >= 0 ? wish : coarse ? 1 : C.none ? 0 : C.small ? 1 : 2, q = QUALITY[level];
  return { level, chip: C, coarse, q: !coarse && C.small ? { ...q, px: Math.min(q.px, wish === 2 ? 1.5 : 1.25) } : q };
}
/** Tells the figures how finely to be made, how much memory they may take, and where the ground is. */
export function tune(G: Gauge, ground: (x: number, z: number) => number) {
  store.limit = G.coarse ? 70e6 : 200e6; store.faces = G.coarse ? 45e6 : 130e6; Rig.ground = ground;
  Rig.face = [[192, 384], [256, 512], [256, 768]][G.level] as [number, number]; Rig.detail = [0.7, 1, 1.25][G.level]; Rig.sew = [512, 768, 1024][G.level]; Rig.ink = [16, 24, 48][G.level]; Rig.near = [8, 12, 22][G.level];
}
/** The renderer, set up for the two-tone light the figures are made for. */
export function painter(canvas: HTMLCanvasElement, G: Gauge) {
  const R = new THREE.WebGLRenderer({ canvas, /* On a dense screen the steps along an edge are too small to see, and smoothing them is what a small chip is worst at. */ antialias: G.level > 0 && !(G.chip.small && !G.coarse && devicePixelRatio >= 1.2), powerPreference: 'high-performance' });
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.08; R.shadowMap.enabled = G.q.shadow > 0; R.shadowMap.type = THREE.PCFShadowMap; R.shadowMap.autoUpdate = false; return R;
}
/**
 * Shows the graphics chip one of everything while a loading screen is still up. It has to learn each kind of surface
 * the first time it draws one, which stops the picture for as long as that takes: up to a third of a second on Windows.
 * Keep what this gives back: once the last user of a surface is gone, so is what the chip knows about it.
 */
export async function warm(R: THREE.WebGLRenderer, scene: THREE.Scene, cam: THREE.PerspectiveCamera, vfx: Vfx, size: () => void, more: THREE.Object3D[] = []) {
  const G = vfx.samples(), look: Look = { skin: 0xc99a76, mantle: 0xa8261c, cloth: 0x555555 }, r = new Rig(look), bow = new Rig({ ...look, mantle: undefined }), beast = new Rig({ kind: 'beast' }); r.setWeapon({ type: 'sword', shield: 0x555555 }); bow.setWeapon({ type: 'bow' }); r.surge(1); if (r.mark) { r.mark.flare.visible = true; r.mark.power = 1; } G.add(r.group, bow.group, beast.group, streak('fire', 1), new THREE.Mesh(new THREE.BoxGeometry(), SHINE), new Ribbon().m, flatMark(0.1, 0xffffff).mesh, ...more);
  const dome = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12), 3)), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); G.add(dome);
  G.traverse(o => { o.visible = true; o.frustumCulled = false; }); cam.position.set(0, 60, 640); cam.lookAt(0, 60, 0); G.position.set(0, 57, 620); G.scale.setScalar(0.01); scene.add(G);
  R.shadowMap.needsUpdate = true; try { await Promise.race([R.compileAsync(scene, cam), new Promise(ok => setTimeout(ok, 12000))]); } catch { /* it learns as it goes, then */ } R.setSize(64, 64, false); R.render(scene, cam); size(); G.removeFromParent(); let done = false;
  G.userData.end = () => { if (done) return; done = true; for (const q of [r, bow, beast]) q.dispose(); G.traverse(o => { const m = o as THREE.Mesh; if (!m.isMesh) return; m.geometry.dispose(); for (const t of [m.material].flat()) if (t !== SHINE) t.dispose(); }); }; return G;
}
/** What a studio that shares its renderer had shown the chip. It is let go when the next one has done the same, so that nothing is learned twice. */
let last: THREE.Group | null = null;
const letGo = () => { last?.userData.end(); last = null; };

/* ---------- Somebody to move about ---------- */
const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
/** A figure with weight: it walks where it is told, falls, is pushed, and carries out movements that strike at a set moment. */
export class Puppet implements Actor {
  pos = new THREE.Vector3(); vel = new THREE.Vector3(); kb = new THREE.Vector3(); yaw = 0; r = 0.5; rig: Figure; ground = true; alive = true; downT = 0; team = 0; kind = 'hero'; far = false; boss = false; elite = false; iframe = 0; maxHp = 100; chillN = 0;
  act: Action | null = null; ai: Record<string, any> = {}; /** Which way it wants to go, and how fast: about 2 is a walk, and 6 a run. */ go = new THREE.Vector3(); speed = 0; /** Ready for a fight. */ armed = false; /** Somebody else says where it is, and this only makes it look as if it walked there. */ led = false; /** Stays on the floor. */ lying = false; private was = new THREE.Vector3(1e9, 0, 0); private ribbon = new Ribbon(); private held = 0;
  constructor(public stage: Studio, look: Look, public weapon: WeaponLook | null = null) { this.rig = figure(look, weapon); this.r = (this.rig instanceof Creature ? this.rig.wide * 0.7 : 0.5 * this.rig.scale); if (weapon?.glow) this.ribbon.col.set(weapon.glow); stage.scene.add(this.rig.group, this.ribbon.m); }
  /** What somebody rides on. */ on: Puppet | null = null;
  /** Gets on a horse, or off it again with `null`. */
  ride(h: Puppet | null) { this.on = h; this.rig.hold = h ? 'ride' : ''; }
  get chest() { return _c.copy(this.pos).setY(this.pos.y + this.rig.height * 0.58); }
  /** Begins a movement from `CLIPS`. `w` is when the blow lands, `dur` how long it all takes. */
  do(clip: string, w: number, dur: number, o: Partial<Action> = {}) { this.act?.end?.(); this.act = { clip, t: 0, dur, w, ev: [], ...o }; this.act.ev.sort((a, b) => a.t - b.t); this.rig.play(clip); return this.act; }
  face(x: number, z: number, k = 1) { this.yaw += angDiff(this.yaw, Math.atan2(x - this.pos.x, z - this.pos.z)) * k; }
  dist(o: Actor) { return Math.hypot(o.pos.x - this.pos.x, o.pos.z - this.pos.z) - o.r - this.r * 0.5; }
  distP(x: number, z: number) { return Math.hypot(x - this.pos.x, z - this.pos.z); }
  addStatus(s: 'freeze' | 'stun' | 'slow' | 'weak', t: number) { if (s === 'freeze') this.held = Math.max(this.held, t); else if (s === 'stun' && !this.act) this.do('reelHead', 0.2, Math.min(2.6, t), { tag: 'hit' }); }
  /** Off the ground. */
  jump(v = 9) { if (this.ground) { this.vel.y = v; this.ground = false; } }
  update(dt: number) {
    const g = this.stage, R = this.rig; this.iframe -= dt; this.held -= dt; const stuck = this.held > 0, a = this.act;
    if (a && !stuck) { a.t += dt; while (a.ev.length && a.ev[0].t <= a.t && this.act === a) a.ev.shift()!.f(); if (this.act === a) { a.drive?.(dt, clamp(a.t / a.dur)); R.ct = clipAt(a); R.wind = a.w > 0 ? clamp(a.t / a.w) : 0; if (a.t >= a.dur) { this.act = null; R.clip = ''; a.end?.(); } } }
    if (!this.act && this.lying) { R.clip = 'death'; R.ct = 1; }
    // Whatever carries a figure along (a horse, a car) belongs before this line: it sets the place and the pose, and returns.
    if (this.on) { const h = this.on; this.pos.copy(h.pos); this.yaw = h.yaw; this.vel.set(0, 0, 0); this.ground = true; } else if (this.led) { const w = this.was; if (w.distanceToSquared(this.pos) > 9) w.copy(this.pos); this.vel.copy(this.pos).sub(w).multiplyScalar(1 / Math.max(dt, 1e-4)); w.copy(this.pos); this.ground = this.pos.y - g.groundAt(this.pos.x, this.pos.z) < 0.12; } else this.walk(dt, stuck);
    this.show(dt, stuck);
  }
  private walk(dt: number, stuck: boolean) {
    const g = this.stage; const k = stuck ? 0 : this.act ? this.act.move ?? 0 : 1, ac = damp(this.ground ? 13 : 4, dt), l = Math.hypot(this.go.x, this.go.z) || 1; this.vel.x += ((this.go.x / l) * this.speed * k - this.vel.x) * ac; this.vel.z += ((this.go.z / l) * this.speed * k - this.vel.z) * ac; if (this.speed > 0.1 && k && Math.hypot(this.go.x, this.go.z) > 0.01) this.yaw += angDiff(this.yaw, Math.atan2(this.go.x, this.go.z)) * damp(10, dt);
    this.kb.multiplyScalar(Math.exp(-dt * 5)); this.vel.y -= 24 * dt; if (this.ai.hover) this.vel.y = Math.max(0, this.vel.y); this.pos.x += (this.vel.x + this.kb.x) * dt; this.pos.y += this.vel.y * dt; this.pos.z += (this.vel.z + this.kb.z) * dt;
    const y = g.groundAt(this.pos.x, this.pos.z); if (this.pos.y <= y || (this.ground && this.vel.y <= 0 && this.pos.y - y < 0.55)) { this.pos.y = this.ground ? Math.max(y, this.pos.y + (y - this.pos.y) * damp(26, dt)) : y; this.vel.y = 0; this.ground = true; } else this.ground = false;
  }
  private show(dt: number, stuck: boolean) {
    const R = this.rig, a = this.act; R.group.position.copy(this.pos); R.group.rotation.y = this.yaw; if (!stuck) R.update(dt, { sp: Math.hypot(this.vel.x, this.vel.z), ground: this.ground, combat: this.armed, vy: this.vel.y, vx: this.vel.x, vz: this.vel.z, walk: (this.act?.move ?? 0) > 0.3, feet: true });
    R.u.uFlash.value.setRGB(0, 0, 0); if (stuck) R.u.uFlash.value.setRGB(0.12, 0.3, 0.45); R.tip(_a, _b); this.ribbon.update(dt, _a, _b, !!(a?.trail && a.t > a.w - 0.13 && a.t < a.w + 0.14) && R.wt !== 'bow' && R.wt !== 'staff');
  }
  dispose() { this.rig.dispose(); this.ribbon.m.removeFromParent(); this.ribbon.m.geometry.dispose(); }
}

/* ---------- All of it together ---------- */
export interface StudioOptions<G extends Ground> { /** A world to stand in. Without one there is a bare floor. */ land?: Land<G>; /** 0 to 2, or −1 to let the device decide. */ quality?: number; /** Called for every noise an effect would make: the engine has no sound of its own. */ sfx?: Stage['sfx']; /** A renderer that is already there. A page may hold only a few, so a game with several scenes shares one between them. */ renderer?: THREE.WebGLRenderer }
export class Studio<G extends Ground = Ground> implements Stage {
  gauge: Gauge; renderer: THREE.WebGLRenderer; scene = new THREE.Scene(); camera = new THREE.PerspectiveCamera(50, 1, 0.12, 1700); vfx: Vfx; time = 0; fighters: Puppet[] = []; player!: Puppet; dungeon: Dungeon | null = null; pace = new Pace(); timeScale = 1;
  terrain?: Terrain<G>; props?: Props; towns?: Settlements; env?: Env; /** What the camera looks at, from where, and how far off. Drag and wheel move it after `orbit()`. */ view = { at: new THREE.Vector3(0, 1.1, 0), yaw: 0.5, pitch: 0.14, dist: 5, /** Keep this one in the middle. */ on: null as Puppet | null };
  hud = { veil: (color: string, life: number) => { const d = this.shroud; d.style.transition = 'opacity .35s'; d.style.background = color; d.style.opacity = '1'; this.later(Math.max(0, life - 0.35), () => { d.style.opacity = '0'; }); } };
  sfx: Stage['sfx']; private shroud: HTMLElement; protected timers: { t: number; f: () => void }[] = []; private ticks: { t: number; f: (dt: number) => void; end?: () => void }[] = []; private slowT = 0; private pic = 0; private loop = 0; private was = 0; /** See `warm`. */ kept?: THREE.Group; private sun?: THREE.DirectionalLight;
  private feet = (x: number, z: number) => this.groundAt(x, z);
  constructor(public canvas: HTMLCanvasElement, public o: StudioOptions<G> = {}) {
    const q = (this.gauge = gauge(o.quality)).q; tune(this.gauge, this.feet); this.renderer = o.renderer ?? painter(canvas, this.gauge); this.vfx = new Vfx(q.parts, q.lights); this.vfx.ground = (x, z) => this.groundAt(x, z); this.scene.add(this.vfx.group); this.sfx = o.sfx ?? (() => {});
    this.shroud = document.createElement('div'); this.shroud.style.cssText = 'position:absolute;inset:0;pointer-events:none;opacity:0'; canvas.parentElement?.append(this.shroud);
  }
  /** Makes the world. `tell` hears how far along it is, from 0 to 1. */
  async load(tell: (k: number) => void | Promise<void> = () => {}) {
    const q = this.gauge.q, L = this.o.land;
    if (L) {
      const t = (this.terrain = new Terrain<G>(L)); await t.bake(async k => { await tell(k * 0.8); await new Promise(ok => setTimeout(ok)); }); t.radius = q.chunk; this.props = new Props(t, q.range); this.towns = new Settlements(t); this.env = new Env(t, q); this.scene.add(t.group, this.props.group, this.towns.group, this.env.group); this.scene.fog = this.env.fog; this.env.time = 0.36;
      const { x, z } = this.view.at; this.view.at.y = t.height(x, z) + 1.1; this.props.update(x, z, true); t.update(x, z, 99);
    } else {
      const g = new Geo(), sun = (this.sun = new THREE.DirectionalLight(0xfff0dc, 2.5)), s = sun.shadow.camera; g.add(P.cyl(1, 64), 0x6b6560, [0, -0.25, 0], [26, 0.5, 26]).add(P.cyl(1, 48), 0x7d766e, [0, -0.24, 0], [6, 0.5, 6]); const m = new THREE.Mesh(g.build(), paintMat()); m.receiveShadow = true; this.scene.add(m, new THREE.HemisphereLight(0xc8d4e8, 0x5a4a40, 1.3), sun, sun.target); sun.position.set(6, 11, 8); sun.castShadow = q.shadow > 0; sun.shadow.mapSize.set(q.shadow || 512, q.shadow || 512); s.left = s.bottom = -14; s.right = s.top = 14; s.far = 60; sun.shadow.bias = -0.0012; sun.shadow.normalBias = 0.06; this.scene.background = new THREE.Color(0x54505c); this.scene.fog = new THREE.FogExp2(0x54505c, 0.016);
    }
    this.size(); this.kept = await warm(this.renderer, this.scene, this.camera, this.vfx, () => this.size()); letGo(); await tell(1); return this;
  }
  /** Brings somebody in. The first one is the player, as far as the effects are concerned. */
  add(look: Look, weapon: WeaponLook | null = null, x = 0, z = 0, yaw = 0, team = 0) { const p = new Puppet(this, look, weapon); p.pos.set(x, this.groundAt(x, z), z); p.yaw = yaw; p.team = team; this.fighters.push(p); this.player ??= p; return p; }
  remove(p: Puppet) { this.fighters = this.fighters.filter(q => q !== p); if (this.view.on === p) this.view.on = null; p.dispose(); }

  /* What the effects ask for */
  groundAt(x: number, z: number) { return this.dungeon || !this.terrain ? 0 : this.terrain.height(x, z); }
  later(t: number, f: () => void) { this.timers.push({ t, f }); }
  tick(t: number, f: (dt: number) => void, end?: () => void) { this.ticks.push({ t, f, end }); }
  slow(scale: number, t: number) { this.timeScale = scale; this.slowT = t; }
  heal(f: Actor) { this.vfx.el('radiant', f.pos.x, f.pos.y + 0.5, f.pos.z, 10, { r: 0.6, sp: 0.6, up: 2.2 }); }
  /** Everybody on another side. */
  others(f: Actor) { return this.fighters.filter(o => o.team !== f.team && o.alive); }
  combat: Stage['combat'] = {
    foes: f => this.others(f),
    hit: (a, t, h) => { const p = t as Puppet, src = h.from ?? a.pos, dx = t.pos.x - src.x, dz = t.pos.z - src.z, l = Math.hypot(dx, dz) || 1, hard = !!h.heavy || (h.poise ?? 0) > 25, now = p.act?.tag === 'hit' || p.act?.tag === 'stagger'; this.vfx.hit(h.el, p.chest, h.heavy ? 1.6 : 1); if (h.kb) { t.kb.x += (dx / l) * h.kb; t.kb.z += (dz / l) * h.kb; } if (h.lift) { t.vel.y = Math.max(t.vel.y, h.lift); t.ground = false; } if ((!now || hard) && !h.quiet) p.do(reaction(a, t, h, src, hard), hard ? 0.2 : 0.08, hard ? 1.1 : 0.42, { tag: hard ? 'stagger' : 'hit' }); this.sfx('hit', t.pos); return h.m; },
    area: (f, x, z, r, h) => { let n = 0; for (const t of this.others(f)) if (Math.hypot(t.pos.x - x, t.pos.z - z) - t.r < r) { this.combat.hit(f, t, { ...h, from: new THREE.Vector3(x, 0, z) }); n++; } return n; },
    line: (f, x, z, yaw, len, w, h) => { const sx = Math.sin(yaw), cz = Math.cos(yaw); for (const t of this.others(f)) { const dx = t.pos.x - x, dz = t.pos.z - z, al = dx * sx + dz * cz; if (al > -0.6 && al < len + t.r && Math.abs(dx * cz - dz * sx) < w + t.r) this.combat.hit(f, t, { ...h, from: new THREE.Vector3(t.pos.x - sx, 0, t.pos.z - cz) }); } },
    nearest: (f, p, r, skip) => { let b: Puppet | null = null, bd = r; for (const t of this.others(f)) { const d = Math.hypot(t.pos.x - p.x, t.pos.z - p.z); if (!skip?.has(t) && d < bd) { bd = d; b = t; } } return b; },
    aim: (f, from, t) => { if (!t) return { yaw: f.yaw, pitch: 0 }; const c = t.chest; return { yaw: Math.atan2(c.x - from.x, c.z - from.z), pitch: Math.atan2(c.y - from.y, Math.hypot(c.x - from.x, c.z - from.z)) }; },
    shoot: (o, from, yaw, pitch, el, shape, sp, h, x = {}) => { const m = shotMesh(shape, el), v = new THREE.Vector3(Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)).multiplyScalar(sp); m.scale.setScalar(x.size ?? 1); m.position.copy(from); m.lookAt(_a.copy(from).add(v)); this.scene.add(m); let gone = false; this.tick(x.life ?? 1.4, dt => { if (gone) return; m.position.addScaledVector(v, dt); this.vfx.el(el, m.position.x, m.position.y, m.position.z, 1, { sp: 0.3, size: 0.25 }); for (const t of this.others(o)) if (_b.copy(t.chest).sub(m.position).length() < t.r + 0.6) { gone = true; m.removeFromParent(); this.combat.hit(o, t, { ...h, from: m.position.clone() }); return; } }, () => m.removeFromParent()); return m; },
  };
  /** One swing at whoever is in front: a movement from `CLIPS`, and a blow of this kind when it lands. */
  strike(f: Puppet, clip = 'slashR', h: Partial<Blow> = {}, reach = 2.6) { f.armed = true; f.do(clip, 0.28, 0.7, { trail: true, ev: [{ t: 0.28, f: () => { this.vfx.arc(h.el ?? 'physical', f.pos.x, f.pos.y + 1.1, f.pos.z, f.yaw, reach * 0.8); for (const t of this.others(f)) if (f.dist(t) < reach && Math.abs(angDiff(f.yaw, Math.atan2(t.pos.x - f.pos.x, t.pos.z - f.pos.z))) < 1.1) this.combat.hit(f, t, { m: 1, el: 'physical', type: 'melee', kb: 2, ...h, from: f.pos.clone() }); } }] }); }
  /** One of the big skills in `ARTS`. `R` is how far it reaches. */
  art(name: string, f: Puppet, el: Element, t: Puppet | null = null, R = 14) {
    const x = t ? t.pos.x : f.pos.x + Math.sin(f.yaw) * 8, z = t ? t.pos.z : f.pos.z + Math.cos(f.yaw) * 8; f.armed = true;
    ARTS[name]({ g: this, f, t, el, R, x, z, alive: () => f.alive, hit: (m = 1, o = {}) => ({ m, el, type: 'melee', k: 'skill', ...o }), shade: (q, sx, sz, yaw, life, _tint, then) => { const s = this.add({ ...q.rig.look, mantle: undefined }, f.weapon, sx, sz, yaw, f.team); s.rig.u.uSee.value = 0.3; this.later(life, () => this.remove(s)); then(s); } });
  }

  /* The picture */
  size() { const c = this.canvas, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight; this.renderer.setPixelRatio(Math.min(devicePixelRatio, this.gauge.q.px) * this.pace.size); this.renderer.setSize(w, h, false); this.camera.aspect = w / h; this.camera.updateProjectionMatrix(); }
  /** Lets a finger or the mouse turn the view, and the wheel move it in and out. */
  orbit() {
    const c = this.canvas, V = this.view, at = new Map<number, [number, number]>(); let gap = 0; c.style.touchAction = 'none';
    c.addEventListener('pointerdown', e => { at.set(e.pointerId, [e.clientX, e.clientY]); c.setPointerCapture(e.pointerId); gap = 0; }); for (const k of ['pointerup', 'pointercancel'] as const) c.addEventListener(k, e => { at.delete(e.pointerId); gap = 0; });
    c.addEventListener('pointermove', e => { const p = at.get(e.pointerId); if (!p) return; if (at.size === 1) { V.yaw -= (e.clientX - p[0]) * 0.008; V.pitch = clamp(V.pitch + (e.clientY - p[1]) * 0.005, -0.05, 1.4); } at.set(e.pointerId, [e.clientX, e.clientY]); if (at.size === 2) { const [a, b] = [...at.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (gap) V.dist = clamp((V.dist * gap) / d, 0.8, 60); gap = d; } });
    c.addEventListener('wheel', e => { e.preventDefault(); V.dist = clamp(V.dist * Math.exp(e.deltaY * 0.001), 0.8, 60); }, { passive: false }); return this;
  }
  /** The film that is being played, if there is one. It says how fast time goes and where the camera is. Take it away when it is over. */ film: Film | null = null; private lens = 0;
  /** One picture, `raw` seconds after the last one. */
  frame(raw: number) {
    raw = Math.max(0, raw); /* The first picture can be dated before the clock was started. */ const rdt = Math.min(raw, 0.05); if (this.pace.tick(raw)) { this.env?.thin(this.pace.grass); this.size(); } fit(); this.step(rdt); this.draw(rdt);
  }
  /** Moves everything on by `rdt` seconds, without drawing it. */
  step(rdt: number) {
    if (this.slowT > 0 && (this.slowT -= rdt) <= 0) this.timeScale = 1; const dt = (this.film ? this.film.update(rdt) : rdt) * this.timeScale; this.time += rdt; Rig.ground = this.feet; Rig.eye.copy(this.camera.position);
    for (const q of this.timers) q.t -= dt; const due = this.timers.filter(q => q.t <= 0); if (due.length) { this.timers = this.timers.filter(q => q.t > 0); for (const q of due) q.f(); } for (const q of this.ticks) { q.t -= dt; q.f(dt); } const over = this.ticks.filter(q => q.t <= 0); if (over.length) { this.ticks = this.ticks.filter(q => q.t > 0); for (const q of over) q.end?.(); }
    for (const p of this.fighters) p.update(dt); for (const p of this.fighters) if (p.on && p.rig instanceof Rig && p.on.rig instanceof Creature) mount(p.rig, p.on.rig); this.vfx.update(dt, this.camera.position);
  }
  /** Puts the camera where `view` says. */
  protected aim(rdt: number) {
    const V = this.view, cam = this.camera; if (V.on) { const p = V.on.pos; V.at.x = lerp(V.at.x, p.x, damp(8, rdt)); V.at.y = lerp(V.at.y, p.y + 1.1 * V.on.rig.scale, damp(8, rdt)); V.at.z = lerp(V.at.z, p.z, damp(8, rdt)); } const c = Math.cos(V.pitch) * V.dist, s = this.vfx.shake * 0.3, j = () => (Math.random() - 0.5) * s;
    cam.position.set(V.at.x + Math.sin(V.yaw) * c + j(), V.at.y + Math.sin(V.pitch) * V.dist + j(), V.at.z + Math.cos(V.yaw) * c + j()); cam.position.y = Math.max(cam.position.y, this.groundAt(cam.position.x, cam.position.z) + 0.25); cam.lookAt(V.at);
  }
  /** The picture itself. */
  draw(rdt: number) {
    const V = this.view, cam = this.camera;
    if (this.film) { this.lens ||= cam.fov; this.film.picture(rdt, this.vfx.shake); V.at.copy(this.film.eye); } else { if (this.lens) { cam.fov = this.lens; cam.updateProjectionMatrix(); this.lens = 0; } this.aim(rdt); }
    if (this.terrain && !this.dungeon) { this.terrain.update(V.at.x, V.at.z); this.props!.update(V.at.x, V.at.z); this.towns!.update(V.at.x, V.at.z, 330); this.env!.update(rdt, cam.position, V.at, this.terrain.region(V.at.x, V.at.z)); } else if (this.sun) { this.sun.target.position.copy(V.at); this.sun.position.copy(V.at).add(_a.set(6, 11, 8)); }
    this.renderer.shadowMap.needsUpdate = this.pic++ % this.pace.shade === 0; this.renderer.render(this.scene, cam);
  }
  /** Keeps drawing. `each` is called before every picture with the seconds since the last. */
  start(each?: (dt: number) => void) { this.stop(); this.was = performance.now(); const go = (now: number) => { this.loop = requestAnimationFrame(go); const dt = Math.max(0, now - this.was) / 1000; this.was = now; if (this.canvas.clientWidth && Math.abs(this.camera.aspect - this.canvas.clientWidth / this.canvas.clientHeight) > 0.001) this.size(); each?.(Math.min(dt, 0.05)); this.frame(dt); }; this.loop = requestAnimationFrame(go); return this; }
  stop() { cancelAnimationFrame(this.loop); this.loop = 0; }
  dispose() { this.stop(); for (const p of this.fighters) p.dispose(); this.fighters = []; letGo(); if (this.kept) { last = this.kept; if (!this.o.renderer) letGo(); } this.kept = undefined; this.vfx?.dispose(); this.shroud.remove(); this.terrain?.dispose(); this.props?.dispose(); this.towns?.dispose(); this.env?.dispose(); this.scene.clear(); if (!this.o.renderer) this.renderer.dispose(); }
}
/** The names of every movement people know. */
export const CLIP_NAMES = Object.keys(CLIPS);
