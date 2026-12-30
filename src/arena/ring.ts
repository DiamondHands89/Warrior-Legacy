import * as THREE from 'three';
import { C, Dungeon, THEME } from '../world/dungeon';
import { Geo, P, paintMat, type V3 } from '../world/geo';
import { flatMark, type Mark } from '../game/mark';
import { TAU, clamp, type Rng } from '../core/util';

/** Where fights outside the story can be held. `id` is one of the dungeon themes, which the colours come from. */
export const PLACES: { id: string; n: string }[] = [{ id: 'keep', n: 'Stone' }, { id: 'ember', n: 'Ember' }, { id: 'ice', n: 'Ice' }, { id: 'fen', n: 'Fen' }, { id: 'storm', n: 'Storm' }];
/** The middle of the floor. */
export const MID = 128;

/** A round floor with a low wall, rising rows of seats behind it, and the insignia cut into the middle. */
export class Ring extends Dungeon {
  declare R: number; declare mark: Mark; private declare people: THREE.Mesh; private declare stir: number;
  protected layout(_r: Rng, size: number) {
    this.R = size; const n = Math.ceil(this.R / C), m = MID / C; for (let j = m - n; j < m + n; j++) for (let i = m - n; i < m + n; i++) this.tiles[j * this.N + i] = 1; this.rooms.push({ i: m - n, j: m - n, w: n * 2, d: n * 2, x: MID, z: MID, kind: 'boss' });
    const T = THEME[this.themeId]; this.theme = { ...T, fogD: 0.0105, amb: new THREE.Color(T.amb).lerp(new THREE.Color(0xffffff), 0.45).getHex(), floor: new THREE.Color(T.floor).lerp(new THREE.Color(T.trim), 0.22).getHex(), fog: new THREE.Color(T.fog).lerp(new THREE.Color(T.glow), 0.05).getHex() };
  }
  protected build(r: Rng) {
    const g = new Geo(), T = this.theme, R = this.R, rough = ['fen', 'ice'].includes(this.themeId) ? 0.22 : 0.05, tone = (c: number, k: number) => new THREE.Color(c).multiplyScalar(k).getHex(), at = (a: number, d: number, y: number): V3 => [MID + Math.sin(a) * d, y, MID + Math.cos(a) * d];
    this.start.set(MID, 0, MID); this.exit.set(MID, 0, MID); this.boss.set(MID, 0, MID); this.bossR = R; this.seen.add(0);
    // The floor: one round slab in the middle and rings of paving around it, over a dark bed that shows between the stones.
    g.add(P.cyl(1, 40), tone(T.floor, 0.5), [MID, -0.33, MID], [R + 6, 0.5, R + 6]); g.add(P.cyl(1, 40), tone(T.floor, 1.12), [MID, -0.25, MID], [3.35, 0.5, 3.35]);
    const stone = new THREE.BoxGeometry(1, 1, 1).toNonIndexed(), sp = stone.attributes.position as THREE.BufferAttribute, rows = Math.round((R - 3.1) / 2.24), deep = (R + 0.35 - 3.5) / rows; for (let k = 0; k < rows; k++) { const d0 = 3.5 + k * deep, d = d0 + deep / 2 - 0.03, n = Math.round((TAU * d) / 2.5), w = (TAU * (d + deep / 2)) / n - 0.05, thin = ((TAU * (d - deep / 2)) / n - 0.05) / w, off = r() * TAU; for (let i = 0; i < sp.count; i++) sp.setX(i, (sp.getX(i) > 0 ? 0.5 : -0.5) * (sp.getZ(i) > 0 ? 1 : thin)); for (let i = 0; i < n; i++) { const a = off + (i / n) * TAU; g.add(stone, tone(k === rows - 3 ? T.trim : T.floor, 0.86 + r() * 0.24), at(a, d, -0.25 + r() * 0.03), [w, 0.5, deep - 0.06], [0, a, 0]); } }
    // The wall, with a coping stone along the top.
    const W = 44; for (let i = 0; i < W; i++) { const a = (i / W) * TAU, w = (TAU * (R + 0.9)) / W; g.add(P.box(), tone(T.wall, 0.84 + r() * 0.28), at(a, R + 0.6, 0.28), [w, 1.3, 0.9], [0, a, 0], { ao: 0.5, jit: rough }); g.add(P.box(), tone(T.trim, 0.9 + r() * 0.16), at(a, R + 0.55, 0.98), [w + 0.04, 0.18, 1.15], [0, a, 0], { jit: rough * 0.3 }); }
    // Rows of seats, far enough back for a camera to walk around the outside of the wall.
    for (let k = 0; k < 4; k++) for (let i = 0; i < 26; i++) { const a = ((i + (k % 2) * 0.5) / 26) * TAU, d = R + 6.2 + k * 2.3, w = (TAU * (d + 1.1)) / 26; g.add(P.box(), tone(T.wall, (0.62 - k * 0.09) * (0.9 + r() * 0.2)), at(a, d, 0.55 + k * 0.62), [w, 1.6 + k * 1.24, 2.3], [0, a, 0], { ao: 0.4 }); }
    // Eight posts carry the light.
    for (let i = 0; i < 8; i++) { const a = ((i + 0.5) / 8) * TAU, p = at(a, R + 0.75, 0); g.add(P.cyl(0.8, 7), tone(T.wall, 1.05), [p[0], 2.3, p[2]], [0.46, 4.6, 0.46], [0, a, 0], { ao: 0.4, jit: rough * 0.4 }); g.add(P.box(), T.trim, [p[0], 4.6, p[2]], [1.15, 0.26, 1.15], [0, a, 0]); g.add(P.cyl(0.6, 8), 0x2c2622, [p[0], 4.95, p[2]], [0.52, 0.5, 0.52], [Math.PI, 0, 0]); g.add(P.oct(), T.glow, [p[0], 5.5, p[2]], [0.3, 0.62, 0.3], [0, a, 0], { glow: 1.6 }); g.add(P.oct(), 0xfff0d0, [p[0] + 0.12, 5.35, p[2]], [0.17, 0.36, 0.17], [0, a, 0], { glow: 1.4 }); this.torches.push(new THREE.Vector3(...at(a, R - 0.8, 4.6))); }
    const m = new THREE.Mesh(g.build(), paintMat()); m.receiveShadow = true; m.frustumCulled = false; this.group.add(m);
    // Whoever has come to watch: hoods in the dark, and nothing under them that you could swear to.
    const f = new Geo(); for (let k = 0; k < 4; k++) for (let i = 0; i < 34 + k * 5; i++) { if (r() < 0.24) continue; const a = ((i + r() * 0.6) / (34 + k * 5)) * TAU, d = R + 6.1 + k * 2.3, y = 1.35 + k * 1.24, s = 0.85 + r() * 0.3, c = new THREE.Color(T.fog).lerp(new THREE.Color([0x6a5a4c, 0x54463e, 0x7a6552, 0x46403c][Math.floor(r() * 4)]), 0.5 + r() * 0.3).getHex(); f.add(P.cone(6), c, at(a, d, y + 0.5 * s), [0.4 * s, 1.15 * s, 0.32 * s], [0, a, 0]); f.add(P.ico(0), tone(c, 1.15), at(a, d - 0.05, y + 1.12 * s), [0.21 * s, 0.25 * s, 0.22 * s], [r(), a, 0]); }
    this.people = new THREE.Mesh(f.build(), paintMat()); this.people.frustumCulled = false; this.group.add(this.people);
    // What stands for a sky down here.
    const D = new THREE.SphereGeometry(90, 24, 12), q = D.attributes.position as THREE.BufferAttribute, col: number[] = [], lo = new THREE.Color(T.fog).lerp(new THREE.Color(T.glow), 0.1), hi = new THREE.Color(T.fog).multiplyScalar(0.45), c = new THREE.Color(); for (let i = 0; i < q.count; i++) { c.copy(lo).lerp(hi, clamp((q.getY(i) / 90) * 1.7 + 0.12)); col.push(c.r, c.g, c.b); } D.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); const sky = new THREE.Mesh(D, new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.BackSide, fog: false, depthWrite: false })); sky.position.set(MID, 0, MID); sky.renderOrder = -9; this.group.add(sky);
    this.mark = flatMark(2.5, T.glow); this.mark.mesh.rotation.x = -Math.PI / 2; this.mark.mesh.position.set(MID, 0.035, MID); this.mark.blaze(0.16); this.mark.flare.scale.setScalar(0); this.group.add(this.mark.mesh); this.stir = 0;
    this.props.push({ update: dt => { this.mark.update(dt); this.mark.flare.visible = false; this.stir = Math.max(0, this.stir - dt * 0.5); this.people.position.y = this.stir * Math.abs(Math.sin(performance.now() * 0.009)) * 0.16; }, dispose: () => this.mark.dispose() });
  }
  /** The insignia lights up and the rows get to their feet. */
  cheer(c?: number, k = 1) { this.stir = k; this.mark.blaze(k, c ?? this.theme.glow); }
  calm() { this.mark.blaze(0.16, this.theme.glow); }
  collide(p: { x: number; z: number }, r: number) { const dx = p.x - MID, dz = p.z - MID, d = Math.hypot(dx, dz), m = this.R - r * 0.6; if (d > m) { p.x = MID + (dx / d) * m; p.z = MID + (dz / d) * m; } }
  clear(_ax: number, _az: number, bx: number, bz: number) { return Math.hypot(bx - MID, bz - MID) < this.R + 0.6; }
  /** The wall is low: the camera may look over it from outside, as far as the first row of seats. */
  reach(ax: number, az: number, bx: number, bz: number) {
    const L = this.R + 4, dx = bx - ax, dz = bz - az, px = ax - MID, pz = az - MID, A = dx * dx + dz * dz; if (A < 1e-6) return 1; const B = px * dx + pz * dz, q = B * B - A * (px * px + pz * pz - L * L); return q < 0 ? 1 : clamp((Math.sqrt(q) - B) / A, 0.2, 1);
  }
  roomAt(x: number, z: number) { return Math.hypot(x - MID, z - MID) < this.R ? 0 : -1; }
  drawMap(g: CanvasRenderingContext2D, px: number, pz: number, S: number, scale: number) { g.fillStyle = '#6d6052'; g.strokeStyle = '#c9b9a0'; g.lineWidth = 3; g.beginPath(); g.arc(S / 2 + (MID - px) * scale, S / 2 + (MID - pz) * scale, this.R * scale, 0, 7); g.fill(); g.stroke(); }
}
