import * as THREE from 'three';
import { TAU, clamp, rand } from './util';
import { Geo, P, paintMat } from './geo';

export type Element = 'physical' | 'fire' | 'frost' | 'storm' | 'stone' | 'wind' | 'shadow' | 'radiant' | 'venom';
export const EL: Record<Element, { name: string; c: number; c2: number; hot: number; shape: number; grav: number; icon: string }> = {
  physical: { name: 'Physical', c: 0xf0e4d0, c2: 0xb0a090, hot: 0xffffff, shape: 1, grav: -3, icon: '⚔' },
  fire: { name: 'Fire', c: 0xff6a1e, c2: 0xb82410, hot: 0xffe08a, shape: 0, grav: 3.5, icon: '🜂' },
  frost: { name: 'Frost', c: 0x7fd4ff, c2: 0x3f7fc4, hot: 0xf0fcff, shape: 2, grav: -3.5, icon: '❄' },
  storm: { name: 'Storm', c: 0xa98cff, c2: 0x5d48e0, hot: 0xffffff, shape: 1, grav: 0, icon: 'ϟ' },
  stone: { name: 'Stone', c: 0xc9a06a, c2: 0x6f5a42, hot: 0xffd890, shape: 2, grav: -9, icon: '⬢' },
  wind: { name: 'Wind', c: 0xa6f0d0, c2: 0x4fae92, hot: 0xf2fff8, shape: 6, grav: 0.6, icon: '≋' },
  shadow: { name: 'Shadow', c: 0x9a3fd0, c2: 0x2c1040, hot: 0xff6ad0, shape: 3, grav: 1.2, icon: '☽' },
  radiant: { name: 'Radiant', c: 0xffe27a, c2: 0xe0a030, hot: 0xffffff, shape: 5, grav: 1.4, icon: '✦' },
  venom: { name: 'Venom', c: 0x9be03a, c2: 0x3f7a26, hot: 0xeaff9a, shape: 7, grav: 1, icon: '☣' },
};
export const ELEMENTS = Object.keys(EL) as Element[];

const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Color(), _d = new THREE.Vector3();
interface POpt { n?: number; c?: number; c2?: number; size?: number; end?: number; life?: number; sp?: number; up?: number; shape?: number; grav?: number; drag?: number; add?: boolean; r?: number; dir?: THREE.Vector3; cone?: number; stretch?: number; alpha?: number; flat?: boolean; inward?: boolean }
interface FxM { m: THREE.Mesh; t: number; d: number; f?: (k: number, m: THREE.Mesh, dt: number) => void; pool: string }

const FXV = `varying vec2 vU;varying vec3 vN;varying vec3 vE;varying vec3 vP;void main(){vU=uv;vP=position;vec4 mv=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vE=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`;
const NOI = `float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}`;
const HEAD = `varying vec2 vU;varying vec3 vN;varying vec3 vE;varying vec3 vP;uniform vec3 uC,uH;uniform float uP,uT,uA,uX;${NOI}`, TAIL = `a=clamp(a,0.,1.);gl_FragColor=vec4(min(c,vec3(1.)),1.);\n#include <colorspace_fragment>\ngl_FragColor=vec4(gl_FragColor.rgb*a,a*max(uX,.5));\n}`;
const FXF: Record<string, string> = {
  // A crescent whose bright edge sweeps across the arc and burns away behind itself.
  arc: `void main(){float s=vU.x,r=vU.y;float lead=uP*1.7;float w=smoothstep(lead-.75,lead-.05,s)*step(s,lead);float e=pow(r,1.6)*smoothstep(1.,.93,r)+smoothstep(.8,.97,r)*smoothstep(1.,.97,r)*1.6;float k=n(vec2(s*5.-uP*3.,r*13.));float a=w*e*(.45+k*.9)*uA*(1.-smoothstep(.62,1.,uP))*smoothstep(0.,.08,s)*smoothstep(1.,.85,s);vec3 c=mix(uC,uH,pow(r,5.)*.9+w*w*.25);`,
  ring: `void main(){vec2 q=vU-.5;float d=length(q)*2.;float R=1.-pow(1.-uP,3.);float an=atan(q.y,q.x);float k=n(vec2(an*5.,uP*4.));float b=smoothstep(R-.22,R-.02,d)*smoothstep(R,R-.025,d);float a=(b*(.6+k*.8)+smoothstep(R,.0,d)*.12)*(1.-uP)*uA;vec3 c=mix(uC,uH,b*b*.7);`,
  beam: `void main(){float k=n(vec2(vU.x*8.,vU.y*7.-uT*16.))*.6+n(vec2(vU.x*18.,vU.y*22.-uT*30.))*.4;float f=pow(abs(dot(normalize(vN),normalize(vE))),1.4);float a=f*(.45+k*.9)*uA*smoothstep(0.,.06,uP)*(1.-smoothstep(.82,1.,uP));vec3 c=mix(uC,uH,f*f*(.35+k*.6));`,
  pillar: `void main(){float k=n(vec2(vU.x*9.,vU.y*4.-uT*5.))*.6+n(vec2(vU.x*20.,vU.y*9.-uT*9.))*.4;float fr=pow(abs(dot(normalize(vN),normalize(vE))),.8);float a=pow(1.-vU.y,1.4)*smoothstep(.42,.85,k+(1.-vU.y)*.22)*.62*(.35+fr*.65)*uA*smoothstep(0.,.12,uP)*(1.-smoothstep(.55,1.,uP));vec3 c=mix(uC,uH,k*k*(1.-vU.y)*.8);`,
  shell: `void main(){float f=1.-abs(dot(normalize(vN),normalize(vE)));float k=n(vP.xy*5.+uT*.8)*.5+n(vP.yz*7.-uT*.7)*.5;float a=(pow(f,2.2)*1.1+.07+smoothstep(.62,.7,k)*.16)*uA*smoothstep(0.,.1,uP)*(1.-smoothstep(.75,1.,uP));vec3 c=mix(uC,uH,pow(f,3.)*.45);`,
  orb: `void main(){float f=abs(dot(normalize(vN),normalize(vE)));float k=n(vP.xy*4.+uT*2.)*.5+n(vP.zy*6.-uT*3.)*.5;float a=uA*smoothstep(0.,.08,uP)*(1.-smoothstep(.9,1.,uP));vec3 c=mix(uC,uH,smoothstep(.45,1.,f*.8+k*.45));`,
  // Ground markings: uK 0 circle, 1 lane, 2 cone
  mark: `uniform float uK,uW;void main(){vec2 q=(vU-.5)*2.;float a=0.;float d=length(q);if(uK<.5){float rim=smoothstep(.94,.97,d)*smoothstep(1.,.985,d);float fill=step(d,uP)*.2;float an=atan(q.y,q.x);float rn=smoothstep(.78,.8,d)*smoothstep(.86,.84,d)*step(.5,fract(an*3.82+uT*.15));a=(rim+fill+rn*.35+.1)*step(d,1.);}
    else if(uK<1.5){float e=smoothstep(.8,.97,abs(q.x));a=(e*.8+step(vU.y,uP)*.28+.1);}else{float an=abs(atan(q.x,q.y));float in_=step(an,uW)*step(d,1.);a=in_*((smoothstep(.95,.98,d)+smoothstep(uW-.05,uW,an))*.7+step(d,uP)*.28+.1);}a*=uA;vec3 c=mix(uC,uH,.2);`,
  zone: `void main(){vec2 q=(vU-.5)*2.;float d=length(q),an=atan(q.y,q.x);float k=n(q*4.+vec2(uT*.4,-uT*.3))*.6+n(q*9.-uT*.5)*.4;float a=smoothstep(1.,.9,d)*(.16+smoothstep(.45,.75,k)*.5)+smoothstep(.9,.96,d)*smoothstep(1.,.98,d)*.9+smoothstep(.6,.62,d)*smoothstep(.66,.64,d)*step(.4,fract(an*2.55-uT*.1))*.5;a*=uA*smoothstep(0.,.08,uP)*(1.-smoothstep(.88,1.,uP));vec3 c=mix(uC,uH,k*.6);`,
};

const WHITE = new THREE.Color(1, 1, 1), glow = () => new THREE.MeshBasicMaterial({ transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, forceSinglePass: true });
export class Vfx {
  group = new THREE.Group(); private max: number; private n = 0;
  private d: Float32Array; // px py pz vx vy vz life max s0 s1 rot rv grav drag r g b alpha
  private geo: THREE.InstancedBufferGeometry; private A: Record<string, THREE.InstancedBufferAttribute> = {}; private static S = 21;
  private fx: FxM[] = []; private pools: Record<string, THREE.Mesh[]> = {}; private geos: Record<string, THREE.BufferGeometry>;
  ground: (x: number, z: number) => number = () => 0; shake = 0; time = 0; cam = new THREE.Vector3();
  lights: { l: THREE.PointLight; t: number; d: number; i: number }[] = [];
  private bolts: { m: THREE.Mesh; t: number; d: number }[] = []; /** Materials are handed on, never thrown away: the graphics chip would have to learn them again for the next bolt. */ private spare: THREE.MeshBasicMaterial[] = [];
  constructor(max: number, nLights: number) {
    this.max = max; this.d = new Float32Array(max * Vfx.S);
    const g = this.geo = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]);
    for (const [k, s] of [['iP', 4], ['iC', 4], ['iV', 4]] as const) { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * s), s); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, a); this.A[k] = a; }
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `attribute vec4 iP,iC,iV;varying vec2 vU;varying vec4 vC;varying float vS,vAd;void main(){vU=position.xy;vC=iC;vS=floor(iV.w);vAd=fract(iV.w)*2.;vec4 mv=viewMatrix*vec4(iP.xyz,1.);vec2 p=position.xy;
        vec3 vv=(viewMatrix*vec4(iV.xyz,0.)).xyz;float L=length(vv);if(L>.001&&vS==1.){vec2 d=normalize(vv.xy+1e-5);p=vec2(p.x*.28,p.y);p=mat2(d.y,-d.x,d.x,d.y)*vec2(p.x,p.y*(1.+L*.22));}else{float a=iV.x;if(vS!=1.)p=mat2(cos(a),sin(a),-sin(a),cos(a))*p;}
        mv.xy+=p*iP.w;gl_Position=projectionMatrix*mv;}`,
      fragmentShader: `varying vec2 vU;varying vec4 vC;varying float vS,vAd;void main(){vec2 q=vU*2.;float d=length(q),a;vec3 hot=vec3(0.);
        if(vS<.5){a=pow(max(0.,1.-d),1.8);hot=vec3(pow(max(0.,1.-d*1.7),2.))*.7;}else if(vS<1.5){a=max(0.,1.-abs(q.x))*max(0.,1.-abs(q.y));a=pow(a,.7);hot=vec3(a*a*.8);}
        else if(vS<2.5){float k=abs(q.x)*1.3+abs(q.y);a=step(k,1.);hot=vec3(step(q.x,0.)*.28*a);}else if(vS<3.5){a=smoothstep(1.,.15,d)*(.55+.25*sin(q.x*5.+q.y*4.));}
        else if(vS<4.5){a=smoothstep(.72,.86,d)*smoothstep(1.,.9,d);}else if(vS<5.5){a=max(pow(max(0.,1.-abs(q.x*q.y)*14.)*max(0.,1.-d),1.3),pow(max(0.,1.-d*1.6),2.));hot=vec3(a*.6);}
        else if(vS<6.5){float k=smoothstep(1.,.9,d)*smoothstep(.55,.75,length(q-vec2(.38,0.)));a=k*.85;}else{a=smoothstep(1.,.92,d)*(.25+smoothstep(.55,1.,d)*.75);hot=vec3(smoothstep(.3,.1,length(q-vec2(-.35,.35))));}
        a*=vC.a;if(a<.004)discard;gl_FragColor=vec4((vC.rgb+hot*vC.rgb*1.5+hot*.25)*a,a*(1.-vAd));
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
        }` })); m.frustumCulled = false; m.renderOrder = 8; this.group.add(m);
    const arc = new THREE.RingGeometry(0.42, 1, 32, 3, 0, Math.PI), pu = arc.attributes.uv as THREE.BufferAttribute, pp = arc.attributes.position as THREE.BufferAttribute; for (let i = 0; i < pu.count; i++) { const x = pp.getX(i), y = pp.getY(i); pu.setXY(i, Math.atan2(y, x) / Math.PI, (Math.hypot(x, y) - 0.42) / 0.58); } arc.rotateX(Math.PI / 2);
    this.geos = { arc, ring: new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), beam: new THREE.CylinderGeometry(1, 1, 1, 16, 1, true).translate(0, 0.5, 0).rotateX(Math.PI / 2), pillar: new THREE.CylinderGeometry(1, 0.8, 1, 18, 1, true).translate(0, 0.5, 0), shell: new THREE.SphereGeometry(1, 22, 14), orb: new THREE.IcosahedronGeometry(1, 2) };
    for (let i = 0; i < nLights; i++) { const l = new THREE.PointLight(0xffffff, 0, 16, 1.6); l.position.y = -500; this.group.add(l); this.lights.push({ l, t: 1, d: 1, i: 0 }); }
  }
  dispose() {
    const gone = (o: THREE.Object3D) => { const m = o as THREE.Mesh; if (m.isMesh) { m.geometry.dispose(); for (const t of [m.material].flat()) t.dispose(); } };
    this.group.traverse(gone); for (const k in this.pools) this.pools[k].forEach(gone); for (const k in this.geos) this.geos[k].dispose(); for (const m of this.spare) m.dispose(); for (const { l } of this.lights) l.dispose(); this.group.removeFromParent();
  }
  /** Emit a burst of particles. */
  p(x: number, y: number, z: number, o: POpt) {
    const n = o.n ?? 1, D = this.d, S = Vfx.S; for (let q = 0; q < n; q++) {
      let i = this.n; if (i >= this.max) i = Math.floor(Math.random() * this.max); else this.n++; const b = i * S, r = o.r ?? 0; let ox = rand(-1, 1), oy = rand(-1, 1), oz = rand(-1, 1); const l = Math.hypot(ox, oy, oz) || 1; ox /= l; oy /= l; oz /= l;
      const f = o.flat ? 0.05 : 1, sp = (o.sp ?? 2) * rand(0.35, 1), rr = r * (o.inward ? 1 : Math.cbrt(Math.random())); D[b] = x + ox * rr; D[b + 1] = y + oy * rr * f; D[b + 2] = z + oz * rr;
      let vx = ox, vy = oy * f, vz = oz; if (o.inward) { vx = -ox * r; vy = -oy * r * f; vz = -oz * r; const lf = o.life ?? 0.5; D[b + 3] = vx / lf; D[b + 4] = vy / lf; D[b + 5] = vz / lf; } else { if (o.dir) { const c = o.cone ?? 0.4; vx = o.dir.x + ox * c; vy = o.dir.y + oy * c; vz = o.dir.z + oz * c; } D[b + 3] = vx * sp; D[b + 4] = vy * sp + (o.up ?? 0); D[b + 5] = vz * sp; }
      const life = (o.life ?? 0.6) * (o.inward ? 1 : rand(0.6, 1.15)); D[b + 6] = life; D[b + 7] = life; const s = (o.size ?? 0.2) * rand(0.65, 1.3); D[b + 8] = s; D[b + 9] = s * (o.end ?? 0.1); D[b + 10] = rand(0, TAU); D[b + 11] = rand(-3, 3); D[b + 12] = o.grav ?? 0; D[b + 13] = o.drag ?? 1.5;
      _c.set(o.c2 !== undefined && Math.random() < 0.45 ? o.c2 : o.c ?? 0xffffff); D[b + 14] = _c.r; D[b + 15] = _c.g; D[b + 16] = _c.b; D[b + 17] = o.alpha ?? 1; D[b + 18] = (o.shape ?? 0) + (o.add === false ? 0 : 0.5);
    }
  }
  el(e: Element, x: number, y: number, z: number, n: number, k: POpt = {}) { const E = EL[e], dark = e === 'shadow'; this.p(x, y, z, { n, c: E.c, c2: Math.random() < 0.5 ? E.hot : E.c2, shape: E.shape, grav: E.grav, size: 0.26, life: 0.6, sp: 4, add: !(e === 'stone' || dark), ...k }); if (dark) this.p(x, y, z, { n: Math.ceil(n * 0.5), c: E.hot, shape: 0, size: 0.18, life: 0.5, sp: 3, ...k, add: true }); }
  /** Impact burst scaled by power. */
  hit(e: Element, p: THREE.Vector3, k = 1, crit = false) {
    const E = EL[e]; this.el(e, p.x, p.y, p.z, Math.round(9 * k), { sp: 6 * k, size: 0.22 * k }); this.p(p.x, p.y, p.z, { n: Math.round(7 * k), c: E.hot, shape: 1, sp: 9 * k, size: 0.3, life: 0.25, drag: 4 });
    this.p(p.x, p.y, p.z, { c: E.c, size: 1.3 * k, end: 1.4, life: 0.13, sp: 0 }); if (crit) { this.p(p.x, p.y, p.z, { c: E.hot, shape: 5, size: 2.8 * k, end: 0.4, life: 0.24, sp: 0 }); this.p(p.x, p.y, p.z, { c: 0xffffff, shape: 4, size: 0.5, end: 7, life: 0.25, sp: 0 }); }
  }
  boom(e: Element, x: number, y: number, z: number, r: number) {
    const E = EL[e]; this.el(e, x, y + 0.4, z, Math.round(16 + r * 6), { sp: r * 3.2, size: 0.4 + r * 0.06, life: 0.7, up: 2 }); this.p(x, y + 0.5, z, { n: 8, c: e === 'fire' ? 0x3a2a26 : E.c2, shape: 3, size: r * 0.55, end: 2, life: 0.9, sp: r * 0.8, add: false, alpha: 0.4, up: 1 }); this.p(x, y + 0.6, z, { c: E.hot, size: r * 2, end: 1.3, life: 0.18, sp: 0 });
    this.ring(e, x, y, z, r); this.light(E.c, x, y + 1.2, z, 30, 0.45); this.quake(r * 0.05, x, z);
  }
  quake(a: number, x: number, z: number) { const d = Math.hypot(this.cam.x - x, this.cam.z - z); this.shake = Math.min(0.9, Math.max(this.shake, a * clamp(1.3 - d / 40))); }
  /** How many of the lamps burn somewhere else, as torches. There is only ever one set: a chip has to learn every surface again when their number changes. */ lent = 0;
  light(c: number, x: number, y: number, z: number, i: number, d: number) { const L = this.lights.slice(this.lent); let b = L[0]; if (!b) return; for (const l of L) if (l.t / l.d > b.t / b.d) b = l; b.l.color.set(c); b.l.position.set(x, y, z); b.t = 0; b.d = d; b.i = i; }

  private mesh(kind: string, dur: number, col: number, hot: number, alpha: number, f?: FxM['f'], solid = 0) {
    const pool = this.pools[kind] ??= []; let m = pool.pop();
    if (!m) { const u: any = { uC: { value: new THREE.Color() }, uH: { value: new THREE.Color() }, uP: { value: 0 }, uT: { value: 0 }, uA: { value: 1 }, uX: { value: 0 } }; if (kind === 'mark') { u.uK = { value: 0 }; u.uW = { value: 0.6 }; }
      m = new THREE.Mesh(this.geos[kind] ?? new THREE.PlaneGeometry(2, 2, 14, 14).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: u, vertexShader: FXV, fragmentShader: HEAD + FXF[kind] + TAIL, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor })); m.frustumCulled = false; m.renderOrder = kind === 'mark' || kind === 'zone' ? 3 : 7; }
    const u = (m.material as THREE.ShaderMaterial).uniforms; u.uC.value.set(col); u.uH.value.set(hot); u.uA.value = alpha; u.uP.value = 0; u.uX.value = solid; u.uT.value = Math.random() * 20; m.visible = true; m.rotation.set(0, 0, 0); m.scale.set(1, 1, 1); this.group.add(m); const o: FxM = { m, t: 0, d: dur, f, pool: kind }; this.fx.push(o); return o;
  }
  kill(o: FxM | undefined) { if (o) o.t = Math.max(o.t, o.d * 0.9); }
  arc(e: Element, x: number, y: number, z: number, yaw: number, r: number, tilt = 0, flip = false, dur = 0.24, a = 1) { const E = EL[e], o = this.mesh('arc', dur, E.c, E.hot, a, undefined, e === 'shadow' ? 0.8 : 0); o.m.position.set(x, y, z); o.m.rotation.order = 'YXZ'; o.m.rotation.set(0, yaw, tilt); o.m.scale.set(flip ? -r : r, r, r); return o; }
  ring(e: Element, x: number, y: number, z: number, r: number, dur = 0.5) { const E = EL[e], o = this.mesh('ring', dur, E.c, E.hot, 1.2, undefined, e === 'shadow' ? 0.6 : 0); o.m.position.set(x, y + 0.25, z); o.m.scale.setScalar(r); return o; }
  beam(e: Element, from: THREE.Vector3, yaw: number, pitch: number, len: number, w: number, dur: number, f?: FxM['f']) { const E = EL[e], o = this.mesh('beam', dur, E.c, E.hot, 1.5, f, e === 'shadow' ? 0.7 : 0.15); o.m.position.copy(from); o.m.rotation.order = 'YXZ'; o.m.rotation.set(-pitch, yaw, 0); o.m.scale.set(w, w, len); return o; }
  pillar(e: Element, x: number, y: number, z: number, r: number, h: number, dur = 0.7) { const E = EL[e], o = this.mesh('pillar', dur, E.c, E.hot, 1.05, (k, m) => { m.scale.set(r * (0.7 + k * 0.5), h * Math.min(1, k * 5), r * (0.7 + k * 0.5)); }, e === 'shadow' ? 0.7 : 0); o.m.position.set(x, y, z); return o; }
  shell(e: Element, r: number, dur: number, f?: FxM['f']) { const E = EL[e]; const o = this.mesh('shell', dur, E.c, E.hot, 1, f); o.m.scale.setScalar(r); return o; }
  orb(e: Element, r: number, dur: number, f?: FxM['f']) { const E = EL[e]; const o = this.mesh('orb', dur, e === 'shadow' ? 0x1a0626 : E.c, e === 'shadow' ? E.c : E.hot, 1, f, 1); o.m.scale.setScalar(r); return o; }
  private drape(o: FxM, x: number, z: number, sx: number, sz: number, yaw: number) { const m = o.m; m.position.set(x, 0, z); m.rotation.set(0, yaw, 0); m.scale.set(sx, 1, sz); const p = m.geometry.attributes.position as THREE.BufferAttribute, c = Math.cos(yaw), s = Math.sin(yaw); for (let i = 0; i < p.count; i++) { const lx = p.getX(i) * sx, lz = p.getZ(i) * sz; p.setY(i, this.ground(x + lx * c + lz * s, z - lx * s + lz * c) + 0.14); } p.needsUpdate = true; }
  /** Telegraph on the ground that fills as the attack nears. */
  mark(kind: 'circle' | 'lane' | 'cone', x: number, z: number, r: number, yaw: number, dur: number, col = 0xff3a24, w = 0.7) {
    const o = this.mesh('mark', dur, col, 0xffffff, 1.1), u = (o.m.material as THREE.ShaderMaterial).uniforms; u.uK.value = kind === 'circle' ? 0 : kind === 'lane' ? 1 : 2; u.uW.value = w;
    if (kind === 'lane') this.drape(o, x + Math.sin(yaw) * r / 2, z + Math.cos(yaw) * r / 2, w, r / 2, yaw + Math.PI); else this.drape(o, x, z, r, r, kind === 'cone' ? yaw + Math.PI : 0); return o;
  }
  zone(e: Element, x: number, z: number, r: number, dur: number) { const E = EL[e], o = this.mesh('zone', dur, E.c, E.hot, 1, undefined, e === 'shadow' ? 0.6 : 0); this.drape(o, x, z, r, r, 0); return o; }

  bolt(e: Element, a: THREE.Vector3, b: THREE.Vector3, w = 0.12, dur = 0.22, forks = 2) {
    const E = EL[e], pts: number[] = [], idx: number[] = [], seg = 10; const strand = (A: THREE.Vector3, B: THREE.Vector3, wd: number, j: number) => { const base = pts.length / 3; _a.subVectors(B, A); const L = _a.length(); _b.subVectors(this.cam, A).cross(_a).normalize(); for (let i = 0; i <= seg; i++) { const t = i / seg, k = Math.sin(t * Math.PI) * j * L; _d.copy(A).addScaledVector(_a, t); _d.x += rand(-k, k); _d.y += rand(-k, k); _d.z += rand(-k, k); const ww = wd * (1 - t * 0.5); pts.push(_d.x - _b.x * ww, _d.y - _b.y * ww, _d.z - _b.z * ww, _d.x + _b.x * ww, _d.y + _b.y * ww, _d.z + _b.z * ww); if (i < seg) { const q = base + i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } if (forks && j > 0.03 && Math.random() < 0.18 && i > 2 && i < 8) { const c = _d.clone(), d2 = c.clone().add(new THREE.Vector3(rand(-1, 1), rand(-1, 0.4), rand(-1, 1)).multiplyScalar(L * 0.28)); const sa = _a.clone(), sb = _b.clone(); strand(c, d2, wd * 0.5, 0.02); _a.copy(sa); _b.copy(sb); } } };
    strand(a, b, w, 0.06); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3)); g.setIndex(idx); const mt = this.spare.pop() ?? glow(); mt.color.set(E.c).lerp(WHITE, 0.55); mt.opacity = 1; const m = new THREE.Mesh(g, mt); m.frustumCulled = false; m.renderOrder = 8; this.group.add(m); this.bolts.push({ m, t: 0, d: dur }); this.p(b.x, b.y, b.z, { n: 6, c: E.hot, shape: 1, sp: 7, size: 0.3, life: 0.25 });
  }
  /** Solid spikes that erupt and crumble. */
  spikes(e: Element, x: number, z: number, r: number, n: number, h: number, dur = 1.1) { const key = e === 'frost' ? 'sf' : e === 'shadow' ? 'ss' : e === 'venom' ? 'sv' : e === 'fire' ? 'sr' : 'st'; for (let i = 0; i < n; i++) { const a = i * 2.4 + Math.random(), d = Math.sqrt(i / n) * r, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, y = this.ground(px, pz), hh = h * rand(0.55, 1.15) * (1 - d / (r + 0.01) * 0.35); const m = (this.pools[key] ??= []).pop() ?? this.spike(key); m.position.set(px, y - 0.1, pz); m.rotation.set(Math.sin(a) * 0.35 * (d / (r + 0.1)), Math.random() * 6, -Math.cos(a) * 0.35 * (d / (r + 0.1))); m.visible = true; this.group.add(m); const w = rand(0.22, 0.42) * (0.6 + h * 0.16); this.fx.push({ m, t: -i * 0.012, d: dur, pool: key, f: k => { const s = k < 0 ? 0.001 : k < 0.12 ? 1 - Math.pow(1 - k / 0.12, 3) : k > 0.75 ? 1 - (k - 0.75) * 4 : 1; m.scale.set(w * Math.max(s, 0.001), Math.max(hh * s, 0.001), w * Math.max(s, 0.001)); } }); } }
  private spike(k: string) { const c = { sf: [0x5ea8dc, 0xf2fcff, 0.35], ss: [0x1c0a2a, 0xa04ae0, 0.5], sv: [0x3a5a24, 0xb8f04a, 0.4], sr: [0x4a1810, 0xffa040, 0.9], st: [0x5f5140, 0xc4a87c, 0] }[k]!; const g = new Geo().add(P.cone(5), c[0], [0, 0.5, 0], [1, 1, 1], [0, 0, 0], { top: c[1], glow: c[2] }); return new THREE.Mesh(g.build(), SPM); }

  update(dt: number, cam: THREE.Vector3) {
    this.time += dt; this.cam.copy(cam); this.shake = Math.max(0, this.shake - dt * 1.9); const D = this.d, S = Vfx.S, P1 = this.A.iP.array as Float32Array, C1 = this.A.iC.array as Float32Array, V1 = this.A.iV.array as Float32Array; let i = 0;
    while (i < this.n) {
      const b = i * S; D[b + 6] -= dt; if (D[b + 6] <= 0) { this.n--; if (i < this.n) D.copyWithin(b, this.n * S, this.n * S + S); continue; }
      const dr = Math.exp(-D[b + 13] * dt); D[b + 3] *= dr; D[b + 4] = D[b + 4] * dr + D[b + 12] * dt; D[b + 5] *= dr; D[b] += D[b + 3] * dt; D[b + 1] += D[b + 4] * dt; D[b + 2] += D[b + 5] * dt; D[b + 10] += D[b + 11] * dt;
      const k = 1 - D[b + 6] / D[b + 7], q = i * 4, sh = Math.floor(D[b + 18]); P1[q] = D[b]; P1[q + 1] = D[b + 1]; P1[q + 2] = D[b + 2]; P1[q + 3] = D[b + 8] + (D[b + 9] - D[b + 8]) * k; C1[q] = D[b + 14]; C1[q + 1] = D[b + 15]; C1[q + 2] = D[b + 16]; C1[q + 3] = D[b + 17] * (k < 0.1 ? k * 10 : 1 - Math.pow(k, 2)); if (sh === 1) { V1[q] = D[b + 3]; V1[q + 1] = D[b + 4]; V1[q + 2] = D[b + 5]; } else V1[q] = D[b + 10]; V1[q + 3] = D[b + 18]; i++;
    }
    this.geo.instanceCount = this.n; for (const k in this.A) { this.A[k].clearUpdateRanges(); this.A[k].addUpdateRange(0, this.n * 4); this.A[k].needsUpdate = true; }
    for (let j = this.fx.length - 1; j >= 0; j--) { const o = this.fx[j]; o.t += dt; const k = o.t / o.d; if (k >= 1) { o.m.removeFromParent(); this.pools[o.pool].push(o.m); this.fx.splice(j, 1); continue; } const u = (o.m.material as any).uniforms; if (u) { u.uP.value = Math.max(0, k); u.uT.value += dt; } o.f?.(k, o.m, dt); }
    for (let j = this.bolts.length - 1; j >= 0; j--) { const o = this.bolts[j]; o.t += dt; if (o.t >= o.d) { o.m.removeFromParent(); o.m.geometry.dispose(); this.spare.push(o.m.material as THREE.MeshBasicMaterial); this.bolts.splice(j, 1); } else { (o.m.material as THREE.MeshBasicMaterial).opacity = (1 - o.t / o.d) * (Math.random() < 0.2 ? 0.4 : 1); } }
    for (let j = this.lent; j < this.lights.length; j++) { const l = this.lights[j]; l.t += dt; l.l.intensity = l.i * Math.max(0, 1 - l.t / l.d); }
  }
  clear() { for (const o of this.fx) o.t = o.d; this.n = 0; }
  /** One of everything that can fly, burn or flash, to be shown to the graphics chip before it matters. */
  samples() { const G = new THREE.Group(), all: THREE.Object3D[] = Object.keys(FXF).map(k => { const o = this.mesh(k, 1, 0, 0, 0); this.fx.pop(); this.pools[k].push(o.m); return o.m; }); const m = glow(); this.spare.push(m); all.push(new THREE.Mesh(this.geos.shell, m), new THREE.Mesh(new THREE.PlaneGeometry(1, 1).setAttribute('color', new THREE.Float32BufferAttribute(new Float32Array(12), 3)), TRAIL), shotMesh('arrow', 'fire'), this.spike('st')); G.add(...all); return G; }
}
const SPM = paintMat({ rim: true });

/* ---------- Projectile bodies ---------- */
const pg = new Map<string, THREE.BufferGeometry>();
export function shotMesh(shape: string, e: Element) {
  const k = shape + e; let g = pg.get(k); const E = EL[e];
  if (!g) { const G = new Geo(), c = E.c, h = E.hot, Z: [number, number, number] = [Math.PI / 2, 0, 0];
    switch (shape) {
      case 'arrow': G.add(P.cyl(1, 5), e === 'physical' ? 0x6a5038 : c, [0, 0, 0], [0.02, 0.95, 0.02], Z, { glow: e === 'physical' ? 0 : 0.8 }).add(P.cone(4), e === 'physical' ? 0xd0d0d0 : h, [0, 0, 0.55], [0.055, 0.2, 0.055], Z, { glow: 0.6 }).add(P.box(), h, [0, 0, -0.42], [0.11, 0.01, 0.18]).add(P.box(), h, [0, 0, -0.42], [0.01, 0.11, 0.18]); break;
      case 'spear': G.add(P.cone(5), h, [0, 0, 0.7], [0.12, 0.9, 0.12], Z, { glow: 1.1 }).add(P.cyl(0.3, 5), c, [0, 0, -0.35], [0.1, 1.3, 0.1], [-Math.PI / 2, 0, 0], { glow: 0.9 }); break;
      case 'shard': G.add(P.oct(), c, [0, 0, 0], [0.12, 0.12, 0.42], [0, 0, 0], { glow: 0.9 }).add(P.oct(), h, [0, 0, 0.08], [0.06, 0.06, 0.3], [0, 0, 0], { glow: 1.4 }); break;
      case 'disc': G.add(P.tor(0.16, 16), c, [0, 0, 0], [0.5, 0.5, 0.35], [Math.PI / 2, 0, 0], { glow: 1.1 }); for (let i = 0; i < 6; i++) G.add(P.cone(3), h, [Math.cos(i * 1.047) * 0.6, 0, Math.sin(i * 1.047) * 0.6], [0.1, 0.36, 0.05], [Math.PI / 2, 0, -i * 1.047 - 0.6], { glow: 0.9 }); break;
      case 'skull': G.add(P.ico(1), c, [0, 0.05, 0], [0.26, 0.28, 0.3], [0, 0, 0], { glow: 0.7 }).add(P.box(), c, [0, -0.2, 0.08], [0.26, 0.14, 0.24], [0, 0, 0], { glow: 0.6 }); for (const s of [-1, 1]) G.add(P.oct(), h, [s * 0.1, 0.06, 0.26], 0.075, [0, 0, 0], { glow: 2 }); break;
      case 'blade': G.add(P.box(), h, [0, 0, 0.1], [0.03, 0.12, 0.9], [0, 0, 0], { glow: 0.9 }).add(P.cone(4), h, [0, 0, 0.68], [0.02, 0.28, 0.085], Z, { glow: 1.1 }).add(P.box(), c, [0, 0, -0.34], [0.05, 0.3, 0.05], [0, 0, 0], { glow: 0.8 }); break;
      case 'feather': G.add(P.oct(), c, [0, 0, 0], [0.09, 0.02, 0.42], [0, 0, 0], { glow: 0.8 }).add(P.box(), h, [0, 0, -0.1], [0.015, 0.03, 0.8], [0, 0, 0], { glow: 1 }); break;
      case 'rock': G.add(P.ico(1), e === 'stone' ? 0x7d6a52 : c, [0, 0, 0], 0.5, [0, 0, 0], { jit: 0.35, top: E.c, glow: e === 'stone' ? 0.05 : 0.7 }); break;
      case 'wave': for (let i = -5; i <= 5; i++) G.add(P.oct(), Math.abs(i) < 3 ? h : c, [i * 0.2, 0, -Math.abs(i * i) * 0.035], [0.14, 0.07, 0.3 - Math.abs(i) * 0.03], [0, i * 0.18, 0], { glow: 1.1 }); break;
      default: G.add(P.ico(1), c, [0, 0, 0], 0.26, [0, 0, 0], { glow: 1.2 }).add(P.ico(0), h, [0, 0, 0], 0.29, [0.5, 0.5, 0], { glow: 0.5, jit: 0.1 });
    } g = G.build(); pg.set(k, g); }
  return new THREE.Mesh(g, SPM);
}

/* ---------- Weapon ribbon ---------- */
const TRAIL = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false, forceSinglePass: true });
const RN = 12, RS = 4, RV = (RN - 1) * RS + 1;
/** A blade trail: raw blade positions, smoothed into a crescent that thins toward its tail. */
export class Ribbon {
  m: THREE.Mesh; private pts: THREE.Vector3[] = []; on = 0; col = new THREE.Color(1, 1, 1); private p: THREE.BufferAttribute; private c: THREE.BufferAttribute; private n = 0;
  constructor() { const g = new THREE.BufferGeometry(), idx: number[] = []; g.setAttribute('position', this.p = new THREE.BufferAttribute(new Float32Array(RV * 6), 3)); g.setAttribute('color', this.c = new THREE.BufferAttribute(new Float32Array(RV * 6), 3)); for (let i = 0; i < RV - 1; i++) { const q = i * 2; idx.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } g.setIndex(idx); for (let i = 0; i < RN * 2; i++) this.pts.push(new THREE.Vector3()); this.m = new THREE.Mesh(g, TRAIL); this.m.frustumCulled = false; this.m.renderOrder = 6; this.m.visible = false; }
  update(dt: number, a: THREE.Vector3, b: THREE.Vector3, active: boolean) {
    const P = this.pts; if (active && this.on <= 0) { this.n = 1; for (let i = 0; i < RN; i++) { P[i * 2].copy(a); P[i * 2 + 1].copy(b); } }
    this.on = active ? 1 : Math.max(0, this.on - dt * 6.5); this.m.visible = this.on > 0; if (!this.m.visible) return;
    if (active) { for (let i = RN - 1; i > 0; i--) { P[i * 2].copy(P[i * 2 - 2]); P[i * 2 + 1].copy(P[i * 2 - 1]); } P[0].copy(a); P[1].copy(b); this.n = Math.min(RN, this.n + 1); }
    const L = Math.max(1, this.n - 1), at = (i: number, k: number) => P[Math.min(L, Math.max(0, i)) * 2 + k], cr = (i: number, f: number, k: number, o: THREE.Vector3) => { const p0 = at(i - 1, k), p1 = at(i, k), p2 = at(i + 1, k), p3 = at(i + 2, k), g = (x0: number, x1: number, x2: number, x3: number) => x1 + 0.5 * f * (x2 - x0 + f * (2 * x0 - 5 * x1 + 4 * x2 - x3 + f * (3 * (x1 - x2) + x3 - x0))); return o.set(g(p0.x, p1.x, p2.x, p3.x), g(p0.y, p1.y, p2.y, p3.y), g(p0.z, p1.z, p2.z, p3.z)); };
    for (let v = 0; v < RV; v++) { const u = (v / (RV - 1)) * L, i = Math.min(L - 1, Math.floor(u)), f = u - i, k = 1 - v / (RV - 1), w = Math.pow(k, 0.7) * (0.25 + 0.75 * this.on), A = cr(i, f, 0, RA), B = cr(i, f, 1, RB); A.lerp(B, 1 - w * 0.85); this.p.setXYZ(v * 2, A.x, A.y, A.z); this.p.setXYZ(v * 2 + 1, B.x, B.y, B.z); const e = Math.pow(k, 0.8) * this.on, c = this.col; this.c.setXYZ(v * 2, c.r * e * 0.05, c.g * e * 0.05, c.b * e * 0.05); this.c.setXYZ(v * 2 + 1, c.r * e, c.g * e, c.b * e); } this.p.needsUpdate = this.c.needsUpdate = true;
  }
}
const RA = new THREE.Vector3(), RB = new THREE.Vector3();
/** A bright tail so that an incoming shot can be seen from the moment it leaves the bow. */
const SG = new THREE.ConeGeometry(0.09, 2.6, 6, 1, true).rotateX(-Math.PI / 2).translate(0, 0, -1.5), SM = new Map<Element, THREE.MeshBasicMaterial>();
export const streak = (el: Element, size: number) => { let m = SM.get(el); if (!m) { m = new THREE.MeshBasicMaterial({ color: el === 'physical' ? 0xff9a5a : EL[el].c, transparent: true, opacity: 0.75, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, forceSinglePass: true }); SM.set(el, m); } const q = new THREE.Mesh(SG, m); q.scale.set(1 / size, 1 / size, 1 / size); return q; };
