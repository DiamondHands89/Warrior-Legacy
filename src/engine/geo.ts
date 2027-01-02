import * as THREE from 'three';
import { noise } from './util';

const cache = new Map<string, THREE.BufferGeometry>();
const memo = (k: string, f: () => THREE.BufferGeometry) => { let g = cache.get(k); if (!g) { g = f(); if (g.index) g = g.toNonIndexed(); cache.set(k, g); } return g; };
export const P = {
  box: () => memo('box', () => new THREE.BoxGeometry(1, 1, 1)),
  cyl: (top = 1, seg = 7) => memo(`c${top},${seg}`, () => new THREE.CylinderGeometry(top, 1, 1, seg)),
  cone: (seg = 6) => memo(`k${seg}`, () => new THREE.ConeGeometry(1, 1, seg)),
  ico: (d = 0) => memo(`i${d}`, () => new THREE.IcosahedronGeometry(1, d)),
  oct: () => memo('o', () => new THREE.OctahedronGeometry(1, 0)),
  tor: (r = 0.2, seg = 14) => memo(`t${r},${seg}`, () => new THREE.TorusGeometry(1, r, 5, seg)),
  prism: () => memo('prism', () => { // unit gable roof, ridge along Z
    const g = new THREE.BufferGeometry(), a = [-0.5, 0, -0.5], b = [0.5, 0, -0.5], c = [0.5, 0, 0.5], d = [-0.5, 0, 0.5], e = [0, 1, -0.5], f = [0, 1, 0.5];
    g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...d, ...f, ...a, ...f, ...e, ...c, ...b, ...e, ...c, ...e, ...f, ...b, ...a, ...e, ...d, ...c, ...f, ...a, ...b, ...c, ...a, ...c, ...d], 3));
    g.computeVertexNormals(); return g;
  }),
};

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3(), _v = new THREE.Vector3(), _c = new THREE.Color();
export type V3 = [number, number, number];

/** Accumulates painted primitives into one draw call. */
export class Geo {
  pos: number[] = []; col: number[] = []; glow: number[] = []; bone: number[] = [];
  base = new THREE.Matrix4();
  add(g: THREE.BufferGeometry, color: number, p: V3, s: V3 | number, r: V3 = [0, 0, 0], o: { glow?: number; bone?: number; jit?: number; top?: number; ao?: number } = {}) {
    if (typeof s === 'number') s = [s, s, s];
    _m.compose(_p.set(...p), _q.setFromEuler(_e.set(r[0], r[1], r[2], 'YXZ')), _s.set(...s)).premultiply(this.base);
    const a = g.attributes.position as THREE.BufferAttribute; _c.set(color); const top = o.top !== undefined ? new THREE.Color(o.top) : null;
    for (let i = 0; i < a.count; i++) {
      _v.fromBufferAttribute(a, i); const ly = _v.y;
      _v.applyMatrix4(_m);
      if (o.jit) { const q = o.jit; _v.x += noise(_v.x * 3.1, _v.y * 3 + _v.z * 2, 5) * q; _v.y += noise(_v.y * 3.1, _v.z * 3 + _v.x * 2, 6) * q; _v.z += noise(_v.z * 3.1, _v.x * 3 + _v.y * 2, 7) * q; }
      this.pos.push(_v.x, _v.y, _v.z);
      let R = _c.r, G = _c.g, B = _c.b; if (top) { const t = Math.min(1, Math.max(0, ly + 0.5)); R += (top.r - R) * t; G += (top.g - G) * t; B += (top.b - B) * t; }
      if (o.ao) { const t = 1 - o.ao * (0.5 - Math.max(-0.5, Math.min(0.5, ly))); R *= t; G *= t; B *= t; }
      this.col.push(R, G, B); this.glow.push(o.glow || 0); this.bone.push(o.bone || 0);
    }
    return this;
  }
  build(skinned = false) {
    const g = new THREE.BufferGeometry(), n = this.pos.length / 3;
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('glow', new THREE.Float32BufferAttribute(this.glow, 1));
    if (skinned) {
      const si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
      for (let i = 0; i < n; i++) { si[i * 4] = this.bone[i]; sw[i * 4] = 1; }
      g.setAttribute('skinIndex', new THREE.BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.BufferAttribute(sw, 4));
    }
    g.computeVertexNormals(); g.computeBoundingSphere(); return g;
  }
}

/** Shared painted material. `opts.sway` bends foliage, `opts.fade` grows instances in at the draw distance. */
export const windU = { uT: { value: 0 } };
/** Somebody who is to be seen behind plants: where, and how wide a view of them is kept open. 0 for not at all. */
export const lookU = { uLook: { value: new THREE.Vector4(0, 0, 0, 0) } };
export function paintMat(opts: { sway?: number; fade?: number; rim?: boolean } = {}) {
  const m = new THREE.MeshLambertMaterial({ vertexColors: true });
  const u = { uFlash: { value: new THREE.Color(0, 0, 0) }, uRim: { value: new THREE.Color(0.35, 0.35, 0.4) }, uDis: { value: 0 } };
  m.userData.u = u;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u, windU, lookU);
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute float glow;varying float vGlow;varying vec3 vOp;uniform float uT;${opts.fade ? 'varying vec3 vWp;' : ''}`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvGlow=glow;vOp=position;
      ${opts.fade || opts.sway ? `
      #ifdef USE_INSTANCING
      vec3 ip=instanceMatrix[3].xyz;
      ${opts.sway ? `float sw=${(opts.sway).toFixed(3)}*position.y*0.12;transformed.x+=sin(uT*1.3+ip.x*.2+position.y*.4)*sw;transformed.z+=cos(uT*1.1+ip.z*.2+position.x*.5)*sw*.7;` : ''}
      ${opts.fade ? `transformed*=1.-smoothstep(${(opts.fade * 0.86).toFixed(1)},${opts.fade.toFixed(1)},distance(ip.xz,cameraPosition.xz));` : ''}
      #endif` : ''}${opts.fade ? `
      #ifdef USE_INSTANCING
      vWp=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;
      #else
      vWp=(modelMatrix*vec4(transformed,1.)).xyz;
      #endif` : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying float vGlow;varying vec3 vOp;uniform vec3 uFlash;uniform vec3 uRim;uniform float uDis;${opts.fade ? 'uniform vec4 uLook;varying vec3 vWp;' : ''}`)
      .replace('#include <emissivemap_fragment>', `totalEmissiveRadiance+=vColor.rgb*vGlow+uFlash;${opts.fade ? `
      if(uLook.w>0.){vec3 a=uLook.xyz-cameraPosition,q=vWp-cameraPosition;float t=dot(q,a)/dot(a,a),d=length(q-a*clamp(t,0.,1.));if(t<.96){float o=min(smoothstep(uLook.w*(.7+t*.5),uLook.w*(1.3+t*.5),d),t<.8?smoothstep(4.,9.,length(q)):1.);if(o<fract(52.9829*fract(dot(floor(gl_FragCoord.xy),vec2(.06711,.00584)))))discard;}}` : ''}
      ${opts.rim ? `float rm=1.-abs(dot(normalize(vNormal),normalize(vViewPosition)));totalEmissiveRadiance+=uRim*pow(rm,3.)*.55;
      if(uDis>0.){float dn=fract(sin(dot(floor(vOp*14.),vec3(12.9,78.2,37.7)))*43758.5);if(dn<uDis)discard;if(dn<uDis+.12)totalEmissiveRadiance+=vec3(1.,.35,.2)*1.6;}` : ''}`);
  };
  m.customProgramCacheKey = () => JSON.stringify(opts);
  return m;
}
