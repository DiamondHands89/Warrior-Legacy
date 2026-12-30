import * as THREE from 'three';

/**
 * The Mantle: six threads tied in a knot around a small empty middle, engraved in its bearer's forearm.
 * One drawing serves the arm, the stone it was found on, and the menus.
 */
type P2 = [number, number];
const N = 60, at = (i: number, t: number): P2 => { const s = Math.sin(Math.PI * t), a = (i * Math.PI) / 3 + (t - 0.5) * Math.PI * (1 - 0.2 * s), r = 0.3 + 0.7 * (1 - Math.pow(Math.abs(2 * t - 1), 1.45)); return [Math.sin(a) * r, -Math.cos(a) * r]; };
/** The line of each thread in a circle of radius one, broken wherever it passes under another. */
export const KNOT: { pts: P2[]; t: number }[][] = (() => {
  const L = Array.from({ length: 6 }, (_, i) => Array.from({ length: N + 1 }, (_, j) => at(i, j / N))), under: number[][] = L.map(() => []);
  for (let i = 0; i < 6; i++) { const x: number[] = []; for (let j = 0; j < 6; j++) if (j !== i) for (let a = 0; a < N; a++) for (let b = 0; b < N; b++) { const [p, q, r, s] = [L[i][a], L[i][a + 1], L[j][b], L[j][b + 1]], d = (q[0] - p[0]) * (s[1] - r[1]) - (q[1] - p[1]) * (s[0] - r[0]); if (Math.abs(d) < 1e-9) continue; const u = ((r[0] - p[0]) * (s[1] - r[1]) - (r[1] - p[1]) * (s[0] - r[0])) / d, v = ((r[0] - p[0]) * (q[1] - p[1]) - (r[1] - p[1]) * (q[0] - p[0])) / d; if (u >= 0 && u < 1 && v >= 0 && v < 1) { const t = (a + u) / N; if (t > 0.03 && t < 0.97) x.push(t); } } x.sort((a, b) => a - b); under[i] = x.filter((_, k) => k % 2 === 1); }
  return L.map((l, i) => { const out: { pts: P2[]; t: number }[] = []; let run: P2[] = [], t0 = 0; for (let j = 0; j <= N; j++) { const t = j / N; if (under[i].some(u => Math.hypot(at(i, u)[0] - l[j][0], at(i, u)[1] - l[j][1]) < 0.105)) { if (run.length > 1) out.push({ pts: run, t: t0 }); run = []; } else { if (!run.length) t0 = t; run.push(l[j]); } } if (run.length > 1) out.push({ pts: run, t: t0 }); return out; });
})();
/** One thread as an SVG path. */
export const threadPath = (i: number, R = 10) => KNOT[i].map(l => 'M' + l.pts.map(([x, y]) => `${(x * R).toFixed(2)} ${(y * R).toFixed(2)}`).join('L')).join('');
/** The insignia as a picture for the menus. Each thread can carry its own colour and strength. */
export const knotSvg = (tint?: (i: number) => { c: string; k: number }, w = 1.25) => `<svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${KNOT.map((_, i) => { const t = tint?.(i); return `<path d="${threadPath(i)}"${t ? ` stroke="${t.c}" opacity="${t.k.toFixed(2)}" style="filter:drop-shadow(0 0 ${(t.k * 1.6).toFixed(1)}px ${t.c})"` : ''}/>`; }).join('')}</svg>`;

let tex: THREE.Texture | undefined;
/** Red is the line, green the light around it, blue how far along its thread each point lies. */
function drawing() {
  if (tex) return tex; const S = 256, R = S * 0.36, cv = document.createElement('canvas'); cv.width = cv.height = S; const c = cv.getContext('2d')!; c.fillStyle = '#000'; c.fillRect(0, 0, S, S); c.translate(S / 2, S / 2); c.lineCap = c.lineJoin = 'round'; c.globalCompositeOperation = 'lighter';
  const each = (f: (p: P2[], t: number) => void) => KNOT.forEach(l => l.forEach(q => f(q.pts, q.t))), line = (p: P2[]) => { c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x * R, y * R) : c.moveTo(x * R, y * R))); c.stroke(); };
  for (let k = 0; k < 9; k++) { c.strokeStyle = `rgba(0,255,0,${0.03 + k * 0.006})`; c.lineWidth = S * (0.17 - k * 0.0175); each(line); }
  c.strokeStyle = 'rgb(255,0,0)'; c.lineWidth = S * 0.03; each(line); c.globalCompositeOperation = 'lighten'; c.lineWidth = S * 0.05; each((p, t) => { for (let i = 0; i < p.length - 1; i++) { c.strokeStyle = `rgb(0,0,${Math.round((t + i / N) * 255)})`; line([p[i], p[i + 1]]); } });
  tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.NoColorSpace; tex.anisotropy = 4; return tex;
}
const VS = `varying vec2 vU;
#include <fog_pars_vertex>
void main(){vU=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, FS = `uniform sampler2D uT;uniform vec3 uC,uH;uniform float uP,uS,uDis;varying vec2 vU;
#include <common>
#include <fog_pars_fragment>
void main(){vec3 k=texture2D(uT,vU).rgb;float br=.5+.5*sin(uS*1.6),run=pow(.5+.5*sin(k.b*6.2832-uS*(1.5+6.*uP)),3.),g=mix(.2+.16*br,1.,uP),a=smoothstep(.25,.7,k.r),cut=smoothstep(.25,.7,texture2D(uT,vU+vec2(-.008,.011)).r)*(1.-a);
vec3 line=mix(uC*.92,uH,clamp(g*(.45+.75*run),0.,1.))+uP*(.12+.45*run);float halo=k.g*k.g*mix(.25*g,1.25,uP)*(1.-a);
vec3 col=line*a+uH*halo+vec3(.1,.02,.03)*cut*.0;float al=max(a*.97,max(halo*.35,cut*.5*(1.-uP)));if(uDis>0.){al*=1.-uDis;col*=1.-uDis;}gl_FragColor=vec4(min(col,vec3(1.)),al);
#include <colorspace_fragment>
#ifdef USE_FOG
float ff=smoothstep(fogNear,fogFar,vFogDepth);gl_FragColor*=1.-ff;
#endif
}`;
/** The glowing lines. `power` runs from 0, breathing quietly, to 1, blazing. */
export class Mark {
  mat: THREE.ShaderMaterial; mesh: THREE.Mesh; private flare: THREE.Sprite; power = 0; want = 0; private t = Math.random() * 9; private rest = new THREE.Color(); private hot = new THREE.Color();
  constructor(geo: THREE.BufferGeometry, color: number, at?: THREE.Vector3) {
    this.mat = new THREE.ShaderMaterial({ uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uT: { value: drawing() }, uC: { value: new THREE.Color(color) }, uH: { value: new THREE.Color() }, uP: { value: 0 }, uS: { value: 0 }, uDis: { value: 0 } }, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false, fog: true, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 });
    this.mesh = new THREE.Mesh(geo, this.mat); this.mesh.renderOrder = 2; this.flare = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo(), color, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0 })); if (at) this.flare.position.copy(at); this.flare.visible = false; this.mesh.add(this.flare); this.color(color);
  }
  /** The colour of the lines at rest. The light in them is a warmer, brighter version of it; black keeps its coals. */
  color(c: number) { this.mat.uniforms.uC.value.set(c); const h = { h: 0, s: 0, l: 0 }; this.rest.set(c).getHSL(h); if (h.l < 0.12) this.rest.set(0xff5a2a); else this.rest.setHSL(h.h, Math.min(1, h.s * 1.2), Math.min(0.82, h.l * 1.5 + 0.18)); this.hot.copy(this.rest); this.mat.uniforms.uH.value.copy(this.rest); }
  /** Set it blazing in a colour, or let it settle. */
  blaze(on: boolean, c?: number) { this.want = on ? 1 : 0; if (c !== undefined) this.hot.set(c); }
  update(dt: number, dis = 0) {
    this.t += dt; this.power += (this.want - this.power) * (1 - Math.exp(-dt * (this.want > this.power ? 7 : 2.5))); if (this.power < 0.004) this.power = 0; const u = this.mat.uniforms, p = this.power; u.uP.value = p; u.uS.value = this.t; u.uDis.value = dis; u.uH.value.copy(this.rest).lerp(this.hot, Math.min(1, p * 3));
    const f = this.flare; f.visible = p > 0.02 && dis < 0.5; if (f.visible) { const s = 0.42 + 0.08 * Math.sin(this.t * 9) + 0.05 * Math.sin(this.t * 23); f.scale.setScalar(s * (0.6 + 0.4 * p)); f.material.opacity = 0.7 * p; f.material.color.copy(this.hot); }
  }
  dispose() { this.mesh.removeFromParent(); this.mat.dispose(); this.flare.material.dispose(); }
}
let hl: THREE.Texture | undefined;
function halo() { if (hl) return hl; const cv = document.createElement('canvas'); cv.width = cv.height = 64; const c = cv.getContext('2d')!, g = c.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,.9)'); g.addColorStop(0.25, 'rgba(255,255,255,.35)'); g.addColorStop(0.6, 'rgba(255,255,255,.08)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); hl = new THREE.CanvasTexture(cv); return hl; }
/** The insignia lying flat, for cutting into a stone. */
export function flatMark(size: number, color: number) { const g = new THREE.PlaneGeometry(size / 0.72, size / 0.72); return new Mark(g, color); }
