import * as THREE from 'three';
import { figure } from './creature';
import { fit } from './fitting';
import { Rig, type Look, type WeaponLook } from './rig';

/* Small pictures of somebody, for lists and plates. */

export interface Sitting { /** Size in dots. */ w?: number; h?: number; /** Head and shoulders, or all of it. */ whole?: boolean; yaw?: number; /** Two colours, from the middle out, or nothing at all behind. */ back?: [number, number] | null; /** A pose from `HOLD`, or ready for a fight. */ hold?: string; armed?: boolean }
let set: { scene: THREE.Scene; cam: THREE.PerspectiveCamera; wall: THREE.Mesh; c: { value: THREE.Color }[] } | null = null;
function studio() {
  if (set) return set; const scene = new THREE.Scene(), key = new THREE.DirectionalLight(0xfff2e0, 2.6), rim = new THREE.DirectionalLight(0x9fc4ff, 1.1), c = [{ value: new THREE.Color() }, { value: new THREE.Color() }]; key.position.set(1.6, 2.6, 3); rim.position.set(-3, 2, -2.4); scene.add(key, rim, new THREE.HemisphereLight(0xdfe8ff, 0x6a5a58, 1.5));
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: c[0], b: c[1] }, vertexShader: 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,1.,1.);}', fragmentShader: 'varying vec2 u;uniform vec3 a,b;void main(){gl_FragColor=vec4(mix(a,b,smoothstep(0.,.75,length(u-vec2(.5,.56)))),1.);\n#include <colorspace_fragment>\n}' })); wall.renderOrder = -9; wall.frustumCulled = false; scene.add(wall);
  return (set = { scene, cam: new THREE.PerspectiveCamera(24, 1, 0.1, 60), wall, c });
}
/** Draws somebody with a renderer that is already there, and gives back the picture. The renderer's own canvas is used for a moment: draw your scene again afterwards. */
export function portrait(R: THREE.WebGLRenderer, look: Look, weapon: WeaponLook | null = null, o: Sitting = {}): HTMLCanvasElement {
  const { scene, cam, wall, c } = studio(), w = o.w ?? 192, h = o.h ?? 192, f = figure(look, weapon), eye = Rig.eye.clone(), ground = Rig.ground, human = f.human, size = R.getSize(new THREE.Vector2()), px = R.getPixelRatio(), bg = new THREE.Color(), al = R.getClearAlpha(); R.getClearColor(bg); Rig.ground = () => 0;
  f.posed = true; f.hold = o.hold ?? ''; f.group.rotation.y = o.yaw ?? (human ? (o.whole ? -0.32 : -0.14) : 0.6); if (human && !o.whole) f.see(0, 1.6 * f.scale, 6); scene.add(f.group); wall.visible = o.back !== null; const B = o.back ?? [0x4a5a7a, 0x161a2a]; c[0].value.set(B[0]); c[1].value.set(B[1]); Rig.eye.set(0, 1, 3);
  for (let i = 0; i < 14; i++) f.update(1 / 20, { sp: 0, ground: true, combat: !!o.armed, vy: 0 }); fit(); f.update(1 / 60, { sp: 0, ground: true, combat: !!o.armed, vy: 0 }); f.group.updateMatrixWorld(true); if (!human) { const L = (f as any).line; if (L) L.visible = true; }
  const four = look.kind === 'beast' || look.kind === 'drake', H = f.height * (four ? 0.68 : 1), hd = new THREE.Vector3(); f.head(hd); cam.aspect = w / h; const t = Math.tan((cam.fov * Math.PI) / 360); if (o.whole || !human) { const r = Math.max(H * 0.56, ((f as any).wide ?? (four ? H * 0.62 : 0.55 * f.scale)) * 1.12 / cam.aspect); cam.position.set(0, H * 0.72, r / t + 0.6 * f.scale); cam.lookAt(0, H * (look.float ? 0.55 : 0.5), 0); } else { const s = f.scale; cam.position.set(hd.x * 0.5, hd.y + 0.1 * s, (0.3 * s) / t); cam.lookAt(hd.x * 0.5, hd.y + 0.04 * s, 0); } cam.updateProjectionMatrix();
  const ac = R.autoClear; R.setPixelRatio(1); R.setSize(w, h, false); R.setClearColor(0x000000, 0); R.autoClear = true; R.shadowMap.needsUpdate = false; R.render(scene, cam);
  const out = document.createElement('canvas'); out.width = w; out.height = h; out.getContext('2d')!.drawImage(R.domElement, 0, 0, w, h); R.autoClear = ac; R.setClearColor(bg, al); R.setPixelRatio(px); R.setSize(size.x, size.y, false); Rig.eye.copy(eye); Rig.ground = ground; f.dispose(); return out;
}
