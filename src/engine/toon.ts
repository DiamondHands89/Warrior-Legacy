import { FACE_GL } from './facemap';
import * as THREE from 'three';
import type { V3 } from './geo';
import { BLANK } from './cloth';

/* ---------- Colour helpers ---------- */
const _c = new THREE.Color(), _d = new THREE.Color(), _h = { h: 0, s: 0, l: 0 };
export const shade = (c: number, k: number) => _c.set(c).multiplyScalar(k).getHex();
export const mixc = (a: number, b: number, t: number) => _c.set(a).lerp(_d.set(b), t).getHex();
/** Lift muddy cloth tones into clean, saturated animation colours. */
export const vivid = (c: number, s = 1.3, l = 0.1) => { _c.set(c).getHSL(_h, THREE.SRGBColorSpace); return _c.setHSL(_h.h, Math.min(0.85, _h.s * s), Math.min(0.94, _h.l * (1 - l) + l * 1.25), THREE.SRGBColorSpace).getHex(); };

/** What a surface is made of. It decides how the two-tone light falls on it. The last three are hair with a pattern of its own: coils, plaits and twists. */
export const MT = { cloth: 0, skin: 1, metal: 2, hair: 3, coil: 4, plait: 5, twist: 6 } as const;
export type Wt = [number, number][];
export interface Pt { p: V3; c: number; w?: Wt; /** Above 0 it gives off light, below 0 it lies in a crease. */ g?: number; n?: V3; /** Place on the tailoring sheet. */ t?: [number, number]; /** Weight of the ink line here, if not that of the whole piece. */ ow?: number }
export interface GOpt { mt?: number; ow?: number; wrapU?: boolean; wrapV?: boolean; hard?: boolean; ref?: (u: number, v: number) => V3; nfn?: (p: V3, n: THREE.Vector3) => void; flip?: boolean; /** Let colours run into each other instead of meeting at a crisp edge. */ blend?: boolean }
/** One flat piece of a surface with its own colour. */
export interface Tri { p: [V3, V3, V3]; c: number; g?: number }
export interface Ring { p: V3; a: number; b: number; b2?: number; c?: number; w?: Wt; q?: number; f?: (ang: number) => number; cf?: (ang: number) => number; g?: number; /** Creases, by angle. */ gf?: (ang: number) => number; /** How far along a plait, in sixty-fourths of the sheet. */ v?: number }
export interface TOpt { mt?: number; ow?: number; seg?: number; front?: V3; hard?: boolean; cap?: boolean; c?: number; w?: Wt; g?: number; nfn?: GOpt['nfn']; blend?: boolean; /** Above 0, more of the columns stand at the front and the back than at the sides. */ crowd?: number; /** Place on the tailoring sheet, by angle from the front and by ring. */ uv?: (an: number, r: Ring) => [number, number] }

const _p = new THREE.Vector3(), _q = new THREE.Vector3(), _r = new THREE.Vector3(), _n = new THREE.Vector3(), T = new THREE.Vector3(), F = new THREE.Vector3(), S = new THREE.Vector3(), _m = new THREE.Matrix4(), _e = new THREE.Euler(), _u = new THREE.Quaternion();
const spow = (x: number, e: number) => Math.sign(x) * Math.pow(Math.abs(x), e);

/** Builds smooth, weighted, outlined meshes out of tubes, sheets and locks. Everything ends up in one draw call. */
export class Skin {
  pos: number[] = []; nor: number[] = []; out: number[] = []; col: number[] = []; mat: number[] = []; uv: number[] = []; bi: number[] = []; bw: number[] = []; idx: number[] = [];
  /** Default bone for parts that do not name one. */
  w0: Wt = [[0, 1]];
  constructor(public detail = 1) {}

  private emit(P: Pt[], tri: number[], N: THREE.Vector3[], o: GOpt) {
    const mt = o.mt ?? 0, ow = o.ow ?? 1, put = (i: number, n: THREE.Vector3, l: THREE.Vector3) => { const v = P[i]; this.pos.push(...v.p); this.nor.push(n.x, n.y, n.z); this.out.push(l.x, l.y, l.z, v.ow ?? ow); _c.set(v.c); this.col.push(_c.r, _c.g, _c.b); this.mat.push(mt, v.g ?? 0); const t = v.t ?? BLANK; this.uv.push(t[0], t[1]); const w = v.w ?? this.w0; for (let k = 0; k < 4; k++) { this.bi.push(w[k]?.[0] ?? 0); this.bw.push(w[k]?.[1] ?? 0); } };
    const base = this.pos.length / 3;
    if (!o.hard) { for (let i = 0; i < P.length; i++) { let n = N[i]; if (o.nfn) { n = N[i].clone(); o.nfn(P[i].p, n); n.normalize(); } put(i, n, N[i]); } for (const t of tri) this.idx.push(base + t); return; }
    for (let t = 0; t < tri.length; t += 3) { const [a, b, c] = [tri[t], tri[t + 1], tri[t + 2]]; _p.set(...P[a].p); _q.set(...P[b].p).sub(_p); _r.set(...P[c].p).sub(_p); const n = new THREE.Vector3().crossVectors(_q, _r); if (n.lengthSq() < 1e-14) continue; n.normalize(); const k = this.pos.length / 3; put(a, n, N[a]); put(b, n, N[b]); put(c, n, N[c]); this.idx.push(k, k + 1, k + 2); }
  }
  /** Smooth normals, shared between vertices that sit in the same place. */
  private smooth(P: Pt[], tri: number[]) {
    const key = new Map<string, number>(), id: number[] = [], A: THREE.Vector3[] = []; for (const v of P) { const k = `${Math.round(v.p[0] * 5e3)},${Math.round(v.p[1] * 5e3)},${Math.round(v.p[2] * 5e3)}`; let i = key.get(k); if (i === undefined) { i = A.length; key.set(k, i); A.push(new THREE.Vector3()); } id.push(i); }
    for (let t = 0; t < tri.length; t += 3) { _p.set(...P[tri[t]].p); _q.set(...P[tri[t + 1]].p).sub(_p); _r.set(...P[tri[t + 2]].p).sub(_p); _n.crossVectors(_q, _r); const L = _n.length(); if (L < 1e-12) continue; _n.multiplyScalar(1 / Math.sqrt(L)); for (let k = 0; k < 3; k++) A[id[tri[t + k]]].add(_n); }
    for (const n of A) if (n.lengthSq() < 1e-14) n.set(0, 1, 0); else n.normalize(); return id.map(i => A[i]);
  }
  /** Any surface described by a grid of points. `ref` gives a point inside it, so faces know which way is out. */
  grid(nu: number, nv: number, fn: (u: number, v: number) => Pt, o: GOpt = {}) {
    const P: Pt[] = [], tri: number[] = []; for (let v = 0; v < nv; v++) for (let u = 0; u < nu; u++) P.push(fn(u, v)); const at = (u: number, v: number) => (v % nv) * nu + (u % nu);
    for (let v = 0; v < (o.wrapV ? nv : nv - 1); v++) for (let u = 0; u < (o.wrapU ? nu : nu - 1); u++) { const a = at(u, v), b = at(u + 1, v), c = at(u + 1, v + 1), d = at(u, v + 1); tri.push(a, b, c, a, c, d); }
    let f = !!o.flip; if (o.ref) { let s = 0; for (let t = 0; t < tri.length; t += 3) { const i = tri[t]; _p.set(...P[i].p); _q.set(...P[tri[t + 1]].p).sub(_p); _r.set(...P[tri[t + 2]].p).sub(_p); _n.crossVectors(_q, _r); const c = o.ref(i % nu, Math.floor(i / nu)); s += _n.dot(_p.sub(_q.set(...c))); } f = s < 0; }
    if (f) for (let t = 0; t < tri.length; t += 3) { const k = tri[t + 1]; tri[t + 1] = tri[t + 2]; tri[t + 2] = k; }
    const N = this.smooth(P, tri); if (!o.blend && !o.hard && P.some(q => q.c !== P[0].c)) { // crisp colour borders: the rarer colour claims the whole cell
      const cnt = new Map<number, number>(); for (const q of P) cnt.set(q.c, (cnt.get(q.c) ?? 0) + 1); const dup = new Map<string, number>(); for (let t = 0; t < tri.length; t += 6) { let c = P[tri[t]].c, g = P[tri[t]].g; for (let k = 1; k < 6; k++) { const q = P[tri[t + k]]; if (cnt.get(q.c)! < cnt.get(c)!) { c = q.c; g = q.g; } } for (let k = 0; k < 6; k++) { const i = tri[t + k]; if (P[i].c === c) continue; const id = `${i},${c}`; let d = dup.get(id); if (d === undefined) { d = P.length; dup.set(id, d); P.push({ ...P[i], c, g }); N.push(N[i]); } tri[t + k] = d; } } }
    this.emit(P, tri, N, o); return this;
  }
  /** A body part swept along a path. `a` is the half-width, `b` the half-depth toward `front`, `b2` away from it. */
  tube(R: Ring[], o: TOpt = {}) {
    const seg = Math.max(o.hard ? 3 : this.detail < 0.6 ? 4 : 5, Math.round((o.seg ?? 10) * (o.hard ? 1 : this.detail))), fr = o.front ?? [0, 0, 1]; let rs = R; if (o.cap !== false) { const e = R[R.length - 1]; rs = [...(R[0].a > 1e-4 ? [{ ...R[0], a: 0, b: 0, b2: 0 }] : []), ...R, ...(e.a > 1e-4 ? [{ ...e, a: 0, b: 0, b2: 0 }] : [])]; }
    let sg = 0; const pf = new THREE.Vector3(), fs = rs.map((r, i) => { let j = i, k = i; do j--; while (j >= 0 && dist(rs[j].p, r.p) < 1e-5); do k++; while (k < rs.length && dist(rs[k].p, r.p) < 1e-5); T.set(...(rs[k] ?? r).p).sub(_p.set(...(rs[j] ?? r).p)); if (T.lengthSq() < 1e-12) T.set(0, 1, 0); T.normalize(); F.set(...fr); F.addScaledVector(T, -F.dot(T)); if (F.lengthSq() < 1e-6) { F.set(0, 1, 0.01); F.addScaledVector(T, -F.dot(T)); } F.normalize(); if (i && F.dot(pf) < 0) F.negate(); pf.copy(F); S.crossVectors(T, F); if (!sg) sg = S.x < -1e-4 ? -1 : 1; S.multiplyScalar(sg); return [S.clone(), F.clone()]; });
    const sew = o.uv; return this.grid(sew ? seg + 1 : seg, rs.length, (u, v) => { const r = rs[v], [s, f] = fs[v], a0 = (u / seg) * Math.PI * 2 - (sew ? Math.PI : 0), an = o.crowd ? a0 - (o.crowd * Math.sin(2 * a0)) / 2 : a0, e = 2 / (r.q ?? 2), m = r.f ? r.f(an > Math.PI ? an - 2 * Math.PI : an) : 1, x = spow(Math.sin(an), e) * r.a * m, cs = spow(Math.cos(an), e), y = cs * (cs < 0 ? r.b2 ?? r.b : r.b) * m; return { p: [r.p[0] + s.x * x + f.x * y, r.p[1] + s.y * x + f.y * y, r.p[2] + s.z * x + f.z * y], c: r.cf ? r.cf(an > Math.PI ? an - 2 * Math.PI : an) : r.c ?? o.c ?? 0xffffff, w: r.w ?? o.w, g: r.gf ? r.gf(an > Math.PI ? an - 2 * Math.PI : an) : r.g ?? o.g, t: sew?.(an, r) }; }, { mt: o.mt, ow: o.ow, hard: o.hard, wrapU: !sew, blend: o.blend, nfn: o.nfn, ref: (_u2, v) => rs[v].p });
  }
  /** Cloth: a surface with a little thickness, so its edge catches an outline. */
  sheet(nu: number, nv: number, fn: (u: number, v: number) => Pt, o: GOpt & { th?: number; /** Lining colour. */ back?: number } = {}) {
    if (this.detail < 0.6) { nu = Math.max(3, Math.round(nu * 0.55)); nv = Math.max(2, Math.round(nv * 0.6)); } else if (this.detail < 0.9 && nu > 8) { nu = Math.round(nu * 0.8); nv = Math.max(2, Math.round(nv * 0.8)); }
    const th = o.th ?? 0.006, G: Pt[][] = []; for (let v = 0; v < nv; v++) { G.push([]); for (let u = 0; u < nu; u++) G[v].push(fn(u / (nu - 1), v / (nv - 1))); }
    const nr = (u: number, v: number) => { const a = G[v][Math.max(0, u - 1)].p, b = G[v][Math.min(nu - 1, u + 1)].p, c = G[Math.max(0, v - 1)][u].p, d = G[Math.min(nv - 1, v + 1)][u].p; return new THREE.Vector3().crossVectors(_q.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]), _r.set(d[0] - c[0], d[1] - c[1], d[2] - c[2])).normalize(); };
    // Walk out along the front and back along the reverse, closing the loop at both edges.
    const L = nu * 2; return this.grid(L, nv, (u, v) => { const bk = u >= nu, i = bk ? L - 1 - u : u, q = G[v][i], n = nr(i, v), k = bk ? -th : th; return { ...q, ...(bk && o.back !== undefined ? { c: o.back, t: undefined } : {}), p: [q.p[0] + n.x * k, q.p[1] + n.y * k, q.p[2] + n.z * k] }; }, { ...o, wrapU: true, ref: (u, v) => G[v][u >= nu ? L - 1 - u : u].p });
  }
  /** A lock of hair, a horn or a scrap of cloth: a tapered strand through a few points. */
  lock(pts: V3[], w: number, o: { c: number; tip?: number; flat?: number; /** How much of its depth it has at the root. Little, and it grows out of what lies under it instead of sitting on top. */ dive?: number; out?: V3; w?: Wt | ((t: number) => Wt); n?: number; mt?: number; seg?: number; root?: number; ow?: number; g?: number; fat?: number }) {
    const n = Math.max(3, Math.round((o.n ?? 6) * Math.min(1, 0.25 + this.detail * 0.75))), cv = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), R: Ring[] = []; for (let i = 0; i <= n; i++) { const t = i / n, q = cv.getPoint(t), k = t < 0.3 ? (o.root ?? 0.6) + (1 - (o.root ?? 0.6)) * Math.sin((t / 0.3) * Math.PI / 2) : Math.pow(1 - (t - 0.3) / 0.7, o.fat ?? 0.8); R.push({ p: [q.x, q.y, q.z], a: Math.max(1e-5, w * k), b: Math.max(1e-5, w * k * (o.flat ?? 0.45) * (o.dive !== undefined && t < 0.35 ? o.dive + (1 - o.dive) * Math.sin((t / 0.35) * Math.PI / 2) : 1)), c: o.tip !== undefined ? mixc(o.c, o.tip, t * t) : o.c, w: typeof o.w === 'function' ? o.w(t) : o.w, g: o.g }); }
    return this.tube(R, { seg: o.seg ?? 6, blend: true, front: o.out ?? [0, 0, 1], mt: o.mt ?? MT.hair, ow: o.ow });
  }
  ball(c: number, p: V3, s: V3 | number, o: TOpt = {}) { if (typeof s === 'number') s = [s, s, s]; const R: Ring[] = [], n = 6; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI; R.push({ p: [p[0], p[1] - Math.cos(a) * s[1], p[2]], a: Math.sin(a) * s[0] + (i % n ? 0 : 1e-5), b: Math.sin(a) * s[2] + (i % n ? 0 : 1e-5) }); } return this.tube(R, { c, seg: 10, ...o, cap: false }); }
  /** A plain primitive with crisp faces, for rock, metalwork and trinkets. */
  prim(g: THREE.BufferGeometry, c: number, p: V3, s: V3 | number, r: V3 = [0, 0, 0], o: { glow?: number; bone?: number; mt?: number; ow?: number; top?: number; jit?: number; smooth?: boolean } = {}) {
    if (typeof s === 'number') s = [s, s, s]; _m.compose(_p.set(...p), _u.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), _q.set(...s)); const a = g.attributes.position as THREE.BufferAttribute, P: Pt[] = [], tri: number[] = [], w: Wt | undefined = o.bone === undefined ? undefined : [[o.bone, 1]];
    for (let i = 0; i < a.count; i++) { _r.fromBufferAttribute(a, i); const ly = _r.y; _r.applyMatrix4(_m); if (o.jit) { const k = (x: number, y: number, z: number) => Math.sin(x * 12.9 + y * 7.3 + z * 9.1) * o.jit!; const { x, y, z } = _r; _r.x += k(x, y, z); _r.y += k(y, z, x); _r.z += k(z, x, y); } P.push({ p: [_r.x, _r.y, _r.z], c: o.top !== undefined ? mixc(c, o.top, Math.min(1, Math.max(0, ly + 0.5))) : c, w, g: o.glow }); tri.push(i); }
    this.emit(P, tri, this.smooth(P, tri), { mt: o.mt, ow: o.ow, hard: !o.smooth }); return this;
  }
  /** Loose flat pieces that form a stone or a crystal. `core` is a point inside it, or `face` the way it looks, for pieces that were not laid the right way round. */
  facets(L: Tri[], w: Wt, o: { ow?: number; core?: V3; face?: V3 } = {}) {
    const P: Pt[] = [], tri: number[] = []; for (const { p: [a, b, c], c: col, g } of L) { _p.set(...a); _q.set(...b).sub(_p); _r.set(...c).sub(_p); _n.crossVectors(_q, _r); const s = o.face ? _n.dot(_q.set(...o.face)) : o.core ? _n.dot(_p.sub(_q.set(...o.core))) : 1; for (const v of s < 0 ? [a, c, b] : [a, b, c]) { tri.push(P.length); P.push({ p: v, c: col, g, w }); } }
    this.emit(P, tri, this.smooth(P, tri), { ow: o.ow, hard: true }); return this;
  }
  /** Moves everything built so far up or down. */
  lift(f: (y: number) => number) { for (let i = 1; i < this.pos.length; i += 3) this.pos[i] = f(this.pos[i]); return this; }
  /** Packs everything into small numbers: about half the memory of plain floats, which a phone with a crowd on screen can feel. */
  build(skinned: boolean) {
    const n = this.pos.length / 3, g = new THREE.BufferGeometry(), lim = (x: number, a: number, b: number) => (x < a ? a : x > b ? b : x), nor = new Int16Array(n * 4), out = new Int16Array(n * 4), col = new Uint8Array(n * 4), mat = new Uint8Array(n * 4), uv = new Uint16Array(n * 2), unit = (x: number) => Math.round(lim(x, -1, 1) * 32767);
    for (let i = 0; i < n; i++) { const a = i * 4, b = i * 3; for (let k = 0; k < 3; k++) { nor[a + k] = unit(this.nor[b + k]); out[a + k] = unit(this.out[a + k]); col[a + k] = Math.round(Math.sqrt(lim(this.col[b + k], 0, 1)) * 255); } out[a + 3] = unit(this.out[a + 3] / 2); mat[a] = this.mat[i * 2] * 40; mat[a + 1] = Math.round((lim(this.mat[i * 2 + 1], -1, 2) + 1) * 85); uv[i * 2] = Math.round(lim(this.uv[i * 2], 0, 1) * 65535); uv[i * 2 + 1] = Math.round(lim(this.uv[i * 2 + 1], 0, 1) * 65535); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 4, true)); g.setAttribute('aO', new THREE.BufferAttribute(out, 4, true)); g.setAttribute('aC', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aM', new THREE.BufferAttribute(mat, 4)); g.setAttribute('aU', new THREE.BufferAttribute(uv, 2, true));
    if (skinned) { const w = new Uint16Array(n * 4); for (let i = 0; i < w.length; i++) w[i] = Math.round(lim(this.bw[i], 0, 1) * 65535); g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(this.bi), 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(w, 4, true)); } g.setIndex(this.idx); g.computeBoundingSphere(); return g;
  }
}
const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/* ---------- Materials ---------- */
const VS = (line: boolean) => `
attribute vec4 aC;attribute vec4 aM;attribute vec4 aO;attribute vec2 aU;varying vec2 vU;varying vec3 vC;varying vec2 vM;varying vec3 vN;varying vec3 vV;varying vec3 vOp;
#include <common>
#include <skinning_pars_vertex>
#include <fog_pars_vertex>
void main(){vC=aC.rgb*aC.rgb;vM=vec2(aM.x/40.,aM.y/85.-1.);vU=aU;vOp=position;
#include <beginnormal_vertex>
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <defaultnormal_vertex>
#include <begin_vertex>
${line ? `float dz=length((modelViewMatrix*vec4(0.,1.,0.,1.)).xyz);transformed+=aO.xyz*aO.w*2.*clamp(dz*.00125,.0028,.02)/length(modelMatrix[0].xyz);` : ''}
#include <skinning_vertex>
#include <project_vertex>
vN=normalize(transformedNormal);vV=-mvPosition.xyz;
#include <fog_vertex>
}`;
/** Overall light level at the character, compressed so that nobody turns to mud at night or underground. */
const LIT = `vec3 lvl(){vec3 a=ambientLightColor,s=vec3(0.);
#if NUM_HEMI_LIGHTS>0
a+=mix(hemisphereLights[0].groundColor,hemisphereLights[0].skyColor,.75);
#endif
#if NUM_DIR_LIGHTS>0
s=directionalLights[0].color;
#endif
return pow(max((a+s)/4.2,vec3(0.)),vec3(.58));}`;
const HEAD = `varying vec2 vU;varying vec3 vC;varying vec2 vM;varying vec3 vN;varying vec3 vV;varying vec3 vOp;
#include <common>
#include <lights_pars_begin>
#include <fog_pars_fragment>
${LIT}`;
const FS = `uniform vec3 uFlash,uRim;uniform float uDis,uSee;${HEAD}
#ifdef FACE
uniform sampler2D uMap;uniform vec4 uFr;
${FACE_GL}
#endif
#ifdef SEWN
uniform sampler2D uSew;uniform vec3 uC2,uTr;uniform float uMus;
#endif
vec3 h3(vec3 i){return fract(sin(vec3(dot(i,vec3(12.9,78.2,37.7)),dot(i,vec3(39.3,11.1,83.2)),dot(i,vec3(73.1,52.2,9.4))))*43758.5);}
void main(){
#ifndef SPIRIT
if(uSee>0.&&fract(52.98292*fract(dot(floor(gl_FragCoord.xy),vec2(.0671106,.0058372))))<uSee)discard;
#endif
if(uDis>0.){float dn=fract(sin(dot(floor(vOp*26.),vec3(12.9,78.2,37.7)))*43758.5);if(dn<uDis)discard;}
vec3 N=normalize(vN),V=normalize(vV),L=vec3(0.,1.,0.),tot=lvl();if(!gl_FrontFacing)N=-N;
#if NUM_DIR_LIGHTS>0
L=directionalLights[0].direction;
#endif
float mt=vM.x,nl=dot(N,L),nv=max(dot(N,V),0.);vec3 base=vC,col;float al=1.;
#ifdef FACE
vec4 tx=face(vOp);if(tx.a<.02)discard;base=tx.rgb;al=tx.a;
#endif
float ink=0.,gilt=0.;
#ifdef SEWN
vec3 sw=mt>3.5?vec3(0.):texture2D(uSew,vU).rgb;base=mix(base,uC2,sw.b);gilt=smoothstep(.3,.7,sw.g);base=mix(base,uTr,gilt);ink=sw.r*(1.-gilt*.6);if(mt>.5&&mt<1.5)ink*=uMus;
#endif
bool skin=mt>.5&&mt<1.5,metal=mt>1.5&&mt<2.5,hair=mt>2.5;float knit=0.;
if(mt>3.5){ // coils are rings cut open by the surface; plaits and twists are drawn along the strand
if(mt<4.5){vec3 q=vOp*84.;q+=sin(q.yzx*.9+1.7)*.35;vec3 i=floor(q),o=h3(i),e=fract(q)-.5-(o-.5)*.55;float d=abs(length(e)-.32),c=smoothstep(-.55,.15,dot(normalize(e+1e-4),normalize(o-.5+1e-3))),fw=length(fwidth(q));knit=mix(.4,smoothstep(.17,.03,d)*c,1.-smoothstep(.45,1.2,fw));base*=mix(.80,1.24,knit);}
else{float k=vU.y*64.,s=fract(mt<5.5?k+abs(fract(vU.x*2.)-.5)*1.3:k+vU.x*2.),fw=fwidth(k);knit=mix(.75,smoothstep(.0,.2,s)*smoothstep(1.,.8,s),1.-smoothstep(.35,.9,fw));base*=mix(mt<5.5?.46:.62,1.1,knit);}}
float b=smoothstep(.0,.045,nl-(hair?.16:.06));
vec3 sh=skin?vec3(.86,.61,.60):hair?vec3(.60,.55,.76):vec3(.62,.58,.79);
#ifdef FACE
sh=mix(sh,vec3(.94,.86,.86),.45*step(.55,base.b));
#endif
if(skin)sh=mix(sh,vec3(1.,.74,.66),smoothstep(-.22,.05,nl)*(1.-b));
col=base*mix(sh,vec3(1.),b);
#ifndef FACE
if(skin)col*=mix(1.,mix(.92,1.05,smoothstep(.50,.57,nl)),b*(1.-smoothstep(1.6,1.64,vOp.y)));
#endif
if(metal){float hz=N.y*.5+.5;float k=smoothstep(.40,.44,hz)*(1.-smoothstep(.54,.58,hz));col*=1.-.26*k;col+=smoothstep(.86,.89,dot(N,normalize(L+V)))*.5*b;col+=smoothstep(.78,.82,hz)*.12;}
if(hair){vec3 up=normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);float a=atan(vOp.x,vOp.z+.02)*7.;float h=dot(N,up)+.085*(abs(fract(a)-.5)*2.-.5)+.03*sin(a*9.);float ring=smoothstep(.47,.50,h)*(1.-smoothstep(.60,.64,h));col+=ring*(base*.42+.05)*(.3+.7*b)*(mt>3.5?.35*knit:1.);col*=mix(.80,1.,smoothstep(-.75,.35,dot(N,up)));}
#ifndef FACE
float r=1.-nv,rim=smoothstep(.66,.72,r)*smoothstep(-.35,.25,nl+N.y*.4);col+=rim*(base*.34+.03)+rim*uRim*.75;
#endif
#ifdef SEWN
col*=mix(vec3(1.),skin?vec3(.74,.46,.42):metal?vec3(.50,.50,.62):vec3(.46,.40,.56),min(ink,1.)*.85);col+=gilt*uTr*.35*smoothstep(.55,.8,dot(N,normalize(L+V)))*b;col*=mix(.80,1.,smoothstep(.0,1.25,vOp.y));
#endif
col*=tot;
#if NUM_POINT_LIGHTS>0
IncidentLight pl;
#pragma unroll_loop_start
for(int i=0;i<NUM_POINT_LIGHTS;i++){getPointLightInfo(pointLights[i],vec3(-vV),pl);col+=base*min(pl.color*.16,vec3(.7))*smoothstep(-.05,.12,dot(N,pl.direction));}
#pragma unroll_loop_end
#endif
if(vM.y<-.01)col*=mix(vec3(1.),skin?vec3(.70,.42,.38):metal?vec3(.5,.5,.62):vec3(.5,.44,.6),min(-vM.y,1.)*.8);float gw=clamp(vM.y,0.,1.);if(gw>.01)col=mix(col,min(base*1.12+.04,vec3(1.)),gw);col+=max(vM.y-1.,0.)*base*.35;col+=uFlash;
if(uDis>0.){float dn=fract(sin(dot(floor(vOp*26.),vec3(12.9,78.2,37.7)))*43758.5);if(dn<uDis+.1)col=vec3(1.,.55,.3);}
#ifdef SPIRIT
float ed=pow(1.-nv,1.5),ly=dot(col,vec3(.3,.59,.11));col=mix(col,uRim*(.2+1.25*ly),.72)+uRim*(ed*.5+.05);al*=(1.-uSee)*mix(.7,1.,ed);
#endif
gl_FragColor=vec4(min(col,vec3(1.)),al);
#include <colorspace_fragment>
#include <fog_fragment>
}`;
const FL = `${HEAD}
void main(){vec3 c=vC*vC*.22+vec3(.018,.008,.014);c=mix(c*lvl(),vC*.75,clamp(vM.y,0.,1.)*.8);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
#include <fog_fragment>
}`;
const uni = (x: any = {}) => ({ ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), ...x });
/** Two-tone character material. Per-character uniforms live in `userData.u`. */
export function toonMat(face?: { map: THREE.Texture | null; fr: THREE.Vector4; u: any }, sew?: { map: THREE.Texture; c2: number; trim: number; /** How strongly muscle is drawn on bare skin. */ mus?: number }) {
  const u = face?.u ?? { uFlash: { value: new THREE.Color(0, 0, 0) }, uRim: { value: new THREE.Color(0.35, 0.35, 0.4) }, uDis: { value: 0 }, uSee: { value: 0 } };
  const m = new THREE.ShaderMaterial({ uniforms: uni({ ...u, ...(face ? { uMap: { value: face.map }, uFr: { value: face.fr } } : {}), ...(sew ? { uSew: { value: sew.map }, uC2: { value: new THREE.Color(sew.c2) }, uTr: { value: new THREE.Color(sew.trim) }, uMus: { value: sew.mus ?? 1 } } : {}) }), vertexShader: VS(false), fragmentShader: FS, lights: true, fog: true, ...(sew ? { defines: { SEWN: '' } } : {}), ...(face ? { transparent: true, depthWrite: false, defines: { FACE: '' }, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 } : {}) }); Object.assign(m.uniforms, u); if (sew) m.uniforms.uSew = { value: sew.map }; m.userData.u = u; return m;
}
/** Makes a toon material one of light: it can be seen through, and it is brightest along its edges. `uSee` says how far it has faded, `uRim` in what colour it shines. */
export function lit(m: THREE.ShaderMaterial) { m.defines = { ...m.defines, SPIRIT: '' }; m.transparent = true; m.depthWrite = false; m.needsUpdate = true; return m; }
/** Draws nothing, and only says how near somebody is. Drawn before a body of light, it keeps the far side of that body from showing through the near one. */
export const NEAR = new THREE.ShaderMaterial({ uniforms: uni(), vertexShader: VS(false), fragmentShader: 'void main(){gl_FragColor=vec4(0.);}', lights: true, fog: true, colorWrite: false });
/** One shared ink line for everyone: the mesh again, inside out and slightly swollen. */
export const LINE = new THREE.ShaderMaterial({ uniforms: uni(), vertexShader: VS(true), fragmentShader: FL, lights: true, fog: true, side: THREE.BackSide });
