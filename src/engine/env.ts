import * as THREE from 'three';
import { clamp, damp, lerp, rand, smooth } from './util';
import type { Ground, Weather } from './land';
import { CELL, HALF, Terrain, V } from './terrain';
import { windU } from './geo';

const HFN = `uniform highp sampler2D uH;
vec2 hAt(vec2 p){vec2 f=clamp((p+${HALF.toFixed(1)})/${CELL.toFixed(1)},0.,${(V - 1.01).toFixed(2)});ivec2 i=ivec2(f);vec2 u=f-vec2(i);
vec2 a=texelFetch(uH,i,0).rg,b=texelFetch(uH,i+ivec2(1,0),0).rg,c=texelFetch(uH,i+ivec2(0,1),0).rg,d=texelFetch(uH,i+ivec2(1,1),0).rg;
return u.x+u.y<=1.?a+(b-a)*u.x+(c-a)*u.y:d+(c-d)*(1.-u.x)+(b-d)*(1.-u.y);}`;

/** Sky, sun, water, grass and weather. */
export class Env {
  group = new THREE.Group(); /** Lakes, where there is no sea. */ pools: THREE.Mesh[] = []; private dry: boolean;
  sun = new THREE.DirectionalLight(0xffffff, 2); hemi = new THREE.HemisphereLight(0xffffff, 0x555544, 1);
  sky: THREE.Mesh; water: THREE.Mesh; grass: THREE.Mesh; wx: THREE.Points;
  fog = new THREE.FogExp2(0xcccccc, 0.003);
  time = 0.36; // 0..1, noon at 0.5
  dayLen = 1100; indoor = false; storm = 0; flash = 0;
  private fresh = true; private cur = { fog: new THREE.Color(0xc9cfb8), top: new THREE.Color(0x4d86b5), hor: new THREE.Color(0xe8dcb4), d: 0.002 };
  private su: any; private wu: any; private gu: any; private pu: any; sunDir = new THREE.Vector3();
  constructor(t: Terrain<any>, public q: { shadow: number; grass: number; wx: number }) {
    this.dry = !!t.land.dry;
    this.su = { uTop: { value: new THREE.Color() }, uHor: { value: new THREE.Color() }, uSun: { value: new THREE.Vector3() }, uSunC: { value: new THREE.Color() }, uNight: { value: 0 }, uT: windU.uT, uCl: { value: 0.5 } };
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(900, 24, 16), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, depthTest: false, fog: false, uniforms: this.su,
      vertexShader: 'varying vec3 vD;void main(){vD=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `varying vec3 vD;uniform vec3 uTop,uHor,uSun,uSunC;uniform float uNight,uT,uCl;
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec3 d=normalize(vD);float y=max(d.y,0.);vec3 c=mix(uHor,uTop,pow(smoothstep(.0,.5,y),.7));
      float s=max(dot(d,uSun),0.);c+=uSunC*(pow(s,6.)*.22+pow(s,60.)*.35+smoothstep(.9992,.9996,s)*2.5);
      if(d.y>.02){vec2 p=d.xz/(d.y+.12)*1.4+uT*.006;float k=n(p)*.55+n(p*2.3)*.28+n(p*5.1)*.17;k=smoothstep(1.-uCl,1.25-uCl*.7,k)*smoothstep(.02,.25,d.y);c=mix(c,mix(uHor*1.12+uSunC*.12,uTop*.8+.12,k*.45),k*.8);
      if(uNight>.01){vec2 g=floor(d.xz/(d.y+.3)*90.);float r=h(g);c+=vec3(step(.9955,r))*(.4+.6*sin(uT*2.+r*900.))*uNight*(1.-k);}}
      gl_FragColor=vec4(min(c,vec3(1.)),1.);
      #include <colorspace_fragment>
      }` }));
    this.sky.frustumCulled = false; this.sky.renderOrder = -10; this.group.add(this.sky);
    this.sun.castShadow = q.shadow > 0; this.sun.shadow.mapSize.set(q.shadow || 512, q.shadow || 512);
    const s = this.sun.shadow.camera; s.left = s.bottom = -34; s.right = s.top = 34; s.near = 1; s.far = 160; this.sun.shadow.bias = -0.0012; this.sun.shadow.normalBias = 0.06;
    this.group.add(this.sun, this.sun.target, this.hemi);

    this.wu = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uH: { value: null }, uT: { value: 0 }, uSky: { value: new THREE.Color() }, uDeep: { value: new THREE.Color(0x1d3f47) }, uL: { value: 1 } }]); this.wu.uH.value = t.hTex; this.wu.uT = windU.uT;
    this.water = new THREE.Mesh(new THREE.PlaneGeometry(1, 1, 1, 1).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({
      transparent: true, fog: true, uniforms: this.wu, depthWrite: false,
      vertexShader: `varying vec3 vW;\n#include <fog_pars_vertex>\nvoid main(){vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
      fragmentShader: `precision highp float;varying vec3 vW;uniform float uT,uL;uniform vec3 uSky,uDeep;${HFN}
      #include <fog_pars_fragment>
      float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      void main(){vec2 g=hAt(vW.xz);float dep=vW.y-g.x;float heat=g.y;vec3 V=normalize(cameraPosition-vW);
      float a=n(vW.xz*.35+uT*.25),b=n(vW.xz*.8-uT*.33);float fr=pow(1.-max(V.y,0.),3.);
      vec3 c=mix(uDeep*uL,uSky,clamp(fr*.85+.12,0.,1.));c+=smoothstep(.72,.9,a*b*1.7)*.22*uL;
      float foam=smoothstep(.55+.35*sin(uT*.8+a*6.),.0,dep);c=mix(c,vec3(.85,.9,.88)*uL,foam*.55);float al=mix(.55,.93,smoothstep(0.,2.6,dep));
      if(heat>.02){float k=n(vW.xz*.22+vec2(uT*.05,0.))*.6+n(vW.xz*.7-uT*.06)*.4;vec3 l=mix(vec3(1.6,.42,.06),vec3(.16,.05,.05),smoothstep(.42,.62,k));l+=smoothstep(.5,0.,dep)*vec3(1.2,.4,.05);c=mix(c,l,smoothstep(.35,.6,heat));al=mix(al,1.,smoothstep(.35,.6,heat));}
      gl_FragColor=vec4(c,al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
      #include <fog_fragment>
      }` })); this.water.scale.set(2600, 1, 2600); this.water.frustumCulled = false; this.water.renderOrder = 1; this.group.add(this.water);

    this.grass = this.makeGrass(t, q.grass); this.group.add(this.grass);
    this.wx = this.makeWx(q.wx); this.group.add(this.wx);
  }

  /** How light the nights are: 1 is as dark as it was meant, and 2 or 3 is for a world where it is always night and somebody has to find their way. */
  moon = 1;
  /** A lake of this radius, with its water at `y`. The ground below should be lower than that. */
  pool(x: number, z: number, r: number, y = 0) { const m = new THREE.Mesh(new THREE.CircleGeometry(1, 40).rotateX(-Math.PI / 2), this.water.material); m.position.set(x, y, z); m.scale.set(r, 1, r); m.renderOrder = 1; this.pools.push(m); this.group.add(m); return m; }
  /** Colour of deep water. */
  deep(c: number) { this.wu.uDeep.value.set(c); }
  /** Leaves out part of the grass, for a machine that is short of breath. */
  thin(k: number) { (this.grass.geometry as THREE.InstancedBufferGeometry).instanceCount = Math.round(this.q.grass * k); }
  private makeGrass(t: Terrain, count: number) {
    const g = new THREE.InstancedBufferGeometry(), v: number[] = [];
    // Three crossed blades per tuft.
    for (let i = 0; i < 4; i++) { const a = i * 0.9 + 0.3, x = Math.cos(a), z = Math.sin(a), o = (i - 1.5) * 0.13, w = 0.055, l = 0.35 * (i % 2 ? 1 : -1); v.push(-x * w + o, 0, -z * w + o * 0.6, x * w + o, 0, z * w + o * 0.6, x * l * 0.6 + o, 1 - (i % 3) * 0.18, z * l * 0.6 + o * 0.6); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3));
    const off = new Float32Array(count * 3); for (let i = 0; i < count; i++) { off[i * 3] = Math.random(); off[i * 3 + 1] = Math.random(); off[i * 3 + 2] = Math.random(); }
    g.setAttribute('off', new THREE.InstancedBufferAttribute(off, 3)); g.instanceCount = count;
    this.gu = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uH: { value: null }, uG: { value: null }, uC: { value: new THREE.Vector3() }, uL: { value: new THREE.Color(1, 1, 1) }, uR: { value: 44 } }]); this.gu.uH.value = t.hTex; this.gu.uG.value = t.grassTex; this.gu.uT = windU.uT;
    const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, fog: true, uniforms: this.gu,
      vertexShader: `precision highp float;attribute vec3 off;uniform vec3 uC;uniform float uT,uR;uniform sampler2D uG;varying vec3 vC;${HFN}\n#include <fog_pars_vertex>
      void main(){float S=uR*2.;vec2 p=mod(off.xy*S-uC.xz,S)-uR+uC.xz;vec4 k=texelFetch(uG,ivec2((p+${HALF.toFixed(1)})/${CELL.toFixed(1)}+.5),0);
      float d=length(p-uC.xz),s=step(off.z*.9+.06,k.a)*(1.-smoothstep(uR*.7,uR,d));float hgt=(.42+off.z*.5)*s;float a=off.z*40.;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));
      vec3 q=position;q.xz=r*q.xz*(s*1.3);q.y*=hgt;float w=sin(uT*1.7+p.x*.18+p.y*.13)*.5+sin(uT*3.1+p.x*.5)*.18;q.x+=w*q.y*q.y*.9;q.z+=w*q.y*q.y*.4;
      vec2 aw=p+q.xz-uC.xz;float pl=length(aw);q.xz+=normalize(aw+.001)*smoothstep(1.1,.0,pl)*q.y*1.1;q.y*=mix(.45,1.,smoothstep(.2,1.1,pl));
      vec3 W=vec3(p.x+q.x,hAt(p).x+q.y-.02,p.y+q.z);vC=pow(k.rgb,vec3(1.))*mix(.42,1.12,position.y)*(.85+off.x*.3);vec4 mvPosition=viewMatrix*vec4(W,1.);gl_Position=projectionMatrix*mvPosition;
      #include <fog_vertex>
      }`,
      fragmentShader: `varying vec3 vC;uniform vec3 uL;\n#include <fog_pars_fragment>\nvoid main(){gl_FragColor=vec4(vC*uL,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n#include <fog_fragment>\n}` }));
    m.frustumCulled = false; return m;
  }

  private makeWx(n: number) {
    const g = new THREE.BufferGeometry(), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = Math.random();
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    this.pu = { uT: windU.uT, uC: { value: new THREE.Vector3() }, uV: { value: new THREE.Vector3(0.3, 0.1, 0) }, uCol: { value: new THREE.Color() }, uS: { value: 1 }, uA: { value: 0 }, uSt: { value: 0 }, uW: { value: 1 }, uAdd: { value: 1 }, uOff: { value: new THREE.Vector3() } };
    const m = new THREE.Points(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: this.pu, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor,
      vertexShader: `uniform vec3 uC,uOff;uniform float uT,uS,uW;varying float vA;void main(){vec3 B=vec3(36.,20.,36.);vec3 p=position*B+uOff;p.x+=sin(uT*.7+position.y*40.)*uW;p.z+=cos(uT*.6+position.x*40.)*uW;p=mod(p-uC,B)-B*.5+uC;
      vec4 mv=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;float d=-mv.z;vA=smoothstep(.5,3.,d)*(1.-smoothstep(13.,18.,length(p-uC)))*(.5+.5*sin(uT*2.+position.z*60.)*step(.01,uW));gl_PointSize=uS*(.6+position.z*.8)*300./max(d,1.);}`,
      fragmentShader: `uniform vec3 uCol;uniform float uA,uSt,uAdd;varying float vA;void main(){vec2 q=gl_PointCoord-.5;float a=uSt>.5?smoothstep(.06,.0,abs(q.x))*smoothstep(.5,.2,abs(q.y)):smoothstep(.5,.1,length(q));a*=vA*uA;gl_FragColor=vec4(uCol*a,a*(1.-uAdd));}` }));
    m.frustumCulled = false; m.renderOrder = 5; return m;
  }

  private static WX: Record<Weather, [number, number, number[], number, number, number, number]> = {
    // colour, size, velocity, alpha, streak, wobble, additive
    motes: [0xfff0b0, 0.055, [0.25, 0.12, 0.1], 0.6, 0, 0.8, 1], spores: [0x9affb8, 0.075, [0.15, 0.2, 0.1], 0.75, 0, 1.2, 1], ash: [0xff9050, 0.07, [0.9, 0.5, 0.3], 0.8, 0, 1, 0.7],
    leaves: [0xd8903a, 0.11, [1.2, -0.7, 0.4], 0.8, 0, 1.3, 0], snow: [0xf4faff, 0.1, [0.9, -1.8, 0.4], 0.85, 0, 0.7, 0], rain: [0xaec4dc, 0.5, [1.5, -20, 0.5], 0.4, 1, 0, 0.2], threads: [0xff5a48, 0.24, [0.2, 0.5, 0.1], 0.75, 1, 0.8, 1],
  };
  private vel = new THREE.Vector3();

  update(dt: number, cam: THREE.Vector3, focus: THREE.Vector3, reg: Ground | null) {
    windU.uT.value += dt;
    if (!this.indoor) this.time = (this.time + dt / this.dayLen) % 1;
    // Nights pass three times as fast as days.
    if (!this.indoor && (this.time > 0.82 || this.time < 0.2)) this.time = (this.time + dt * 2 / this.dayLen) % 1;
    const a = (this.time - 0.25) * Math.PI * 2, el = Math.sin(a), day = smooth(-0.1, 0.25, el), dusk = smooth(-0.18, 0.02, el) * (1 - smooth(0.08, 0.42, el));
    const k = this.fresh ? 1 : damp(1.2, dt), c = this.cur, T = new THREE.Color(); this.fresh = false;
    this.sky.position.copy(cam); this.water.position.set(Math.round(focus.x), 0, Math.round(focus.z));
    this.sky.visible = this.grass.visible = !this.indoor; this.water.visible = !this.indoor && !this.dry; for (const p of this.pools) p.visible = !this.indoor && Math.hypot(p.position.x - focus.x, p.position.z - focus.z) < 260; this.wx.visible = true;
    if (this.indoor) return;
    if (reg) { c.fog.lerp(T.set(reg.fog), k); c.top.lerp(T.set(reg.sky[0]), k); c.hor.lerp(T.set(reg.sky[1]), k); c.d = lerp(c.d, reg.fogD, k); }
    const nt = 1 - day, stormy = reg?.weather === 'rain' ? 1 : 0; this.storm = lerp(this.storm, stormy, k);
    if (stormy && Math.random() < dt * 0.09) this.flash = 1; this.flash = Math.max(0, this.flash - dt * 3.2);
    const fl = this.flash * (0.6 + 0.4 * Math.sin(this.flash * 40));
    const su = this.su; su.uTop.value.copy(c.top).multiplyScalar(lerp(0.09, 0.85, day)).lerp(T.set(0x2b2a55), nt * 0.25 + dusk * 0.25); su.uHor.value.copy(c.hor).multiplyScalar(lerp(0.13 * this.moon * this.moon, 0.95, day)).lerp(T.set(0xf07b45), dusk * 0.55); su.uTop.value.addScalar(fl * 0.35); su.uHor.value.addScalar(fl * 0.3);
    su.uNight.value = nt * nt; su.uCl.value = lerp(0.52, 0.85, this.storm);
    this.sunDir.set(Math.cos(a) * 0.75, Math.max(Math.abs(el), 0.22), 0.45).normalize(); if (el < -0.02) this.sunDir.x *= -1;
    su.uSun.value.set(Math.cos(a) * 0.75, el, 0.45).normalize(); su.uSunC.value.set(0xffe2b0).lerp(T.set(0xff8040), dusk);
    this.sun.color.set(0xfff0d4).lerp(T.set(0xff9a5c), dusk * 0.8).lerp(T.set(0x8fa8e0), nt); const mo = lerp(this.moon, 1, day); this.sun.intensity = Math.min(2.7, lerp(0.65, 2.7, day) * mo) * lerp(1, 0.55, this.storm / mo) + fl * 2;
    this.hemi.color.copy(c.top).lerp(T.set(0xffffff), 0.45 + 0.1 * (mo - 1)); this.hemi.groundColor.copy(c.fog).multiplyScalar(0.55); this.hemi.intensity = lerp(0.55 * mo, 1.45, day) + fl;
    this.sun.position.copy(focus).addScaledVector(this.sunDir, 80); this.sun.target.position.copy(focus);
    this.fog.color.copy(c.fog).multiplyScalar(lerp(0.12 * mo * mo, 0.9, day)).lerp(T.set(0xe07a4a), dusk * 0.4).addScalar(fl * 0.2); this.fog.density = c.d * lerp(1.25, 1, day);
    this.wu.uSky.value.copy(su.uHor.value).multiplyScalar(0.8); this.wu.uL.value = lerp(0.2, 1, day);
    this.gu.uC.value.copy(focus); this.gu.uL.value.copy(this.sun.color).multiplyScalar(this.sun.intensity * 0.27).add(T.copy(this.hemi.color).multiplyScalar(this.hemi.intensity * 0.3));
    if (reg) { const w = Env.WX[reg.weather], p = this.pu, k2 = Math.min(1, k * 2); p.uCol.value.lerp(T.set(w[0]), k2); p.uS.value = lerp(p.uS.value, w[1], k2); p.uA.value = lerp(p.uA.value, w[3], k); p.uSt.value = w[4]; p.uW.value = w[5]; p.uAdd.value = w[6]; this.vel.lerp(T as any && new THREE.Vector3(...(w[2] as [number, number, number])), k2); p.uOff.value.addScaledVector(this.vel, dt); p.uC.value.copy(focus); }
  }
  dispose() { this.group.traverse(o => { const m = o as THREE.Mesh; if (m.geometry) { m.geometry.dispose(); (m.material as THREE.Material).dispose(); } }); this.sun.shadow.map?.dispose(); this.sun.dispose(); this.hemi.dispose(); this.group.removeFromParent(); }
  /** Dungeon lighting preset. */
  setIndoor(on: boolean, amb = 0x8a7f90, fogC = 0x120e12, fogD = 0.035) {
    this.indoor = on; if (!on) return;
    this.sun.intensity = 0.55; this.sun.color.set(amb); this.hemi.color.set(amb); this.hemi.groundColor.set(fogC).multiplyScalar(2); this.hemi.intensity = 1.35; this.fog.color.set(fogC); this.fog.density = fogD; this.pu.uA.value = 0.25; this.pu.uSt.value = 0; this.pu.uCol.value.set(amb);
  }
  get night() { return this.time < 0.22 || this.time > 0.8; }
}
export { rand, clamp };
