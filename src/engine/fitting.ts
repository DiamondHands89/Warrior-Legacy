import * as THREE from 'three';
import type { Look } from './rig';
import { faceKey, paintFace } from './face';
import { cut } from './tailor';
import Hand from './tailor.worker?worker&inline';
import type { Cloth } from './tailor.worker';

/**
 * Bodies by appearance and fineness. Two people who look alike share one, and somebody who walks up to the hero is
 * fitted with a finer one in the background. The ones nobody has worn for longest make room for new ones. Faces are
 * kept the same way, on a shelf of their own.
 */
interface Body { geo: THREE.BufferGeometry; size: number; at: number; worn: number }
const have = new Map<string, Body>(), want = new Map<string, { look: Look; d: number; /** Pixels across, for a face. */ size: number; at: number; sent: boolean }>(); let clock = 0, room = 0, wall = 0, mute = false, busy = 0, hand: Worker | null | undefined;
/** How much memory bodies may take together, in bytes. */
export const store = { limit: 160e6, /** And faces. */ faces: 60e6, get painted() { return wall; }, get used() { return room; }, get count() { return have.size; }, get waiting() { return want.size; }, get blank() { return [...want.values()].filter(w => w.size).length; }, get alone() { return hand === null; } };

const keep = (key: string, geo: THREE.BufferGeometry, look: Look) => {
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), (look.kind ?? 'human') === 'human' ? 2.3 : 2.9); let size = geo.index!.array.byteLength; for (const n in geo.attributes) size += geo.attributes[n].array.byteLength; const b: Body = { geo, size, at: clock, worn: 0 }; have.set(key, b); room += size; want.delete(key);
  if (room > store.limit) for (const [k, q] of [...have].filter(([, q]) => !q.worn && q !== b).sort((x, y) => x[1].at - y[1].at)) { if (room <= store.limit * 0.85) break; q.geo.dispose(); room -= q.size; have.delete(k); } return b;
};
/** Nobody to help: some pages may not start a second thread. Everything is then cut here, one body per picture. */
const alone = () => { hand?.terminate(); hand = null; busy = 0; for (const w of want.values()) w.sent = false; };
const start = () => { try { hand = new Hand(); hand.onmessage = (e: MessageEvent<Cloth>) => { busy--; const { key, attrs, index, px } = e.data, w = want.get(key); if (e.data.mute) { mute = true; if (w) w.sent = false; return; } if (!w) return; const g = new THREE.BufferGeometry(); for (const [n, a, s, u] of attrs) g.setAttribute(n, new THREE.BufferAttribute(a as any, s, u)); g.setIndex(new THREE.BufferAttribute(index as any, 1)); if (px) hang(key, g, px, e.data.w!, e.data.h!, e.data.top!); else keep(key, g, w.look); }; hand.onerror = e => { e.preventDefault?.(); alone(); }; } catch { hand = null; } };

export const bodyKey = (look: Look, d: number) => JSON.stringify(look) + d;
/** The body, if there is one, or if it cannot wait. Otherwise it is on order, for as long as somebody keeps asking. */
export function body(key: string, look: Look, d: number, now: boolean): THREE.BufferGeometry | null {
  const b = have.get(key); if (b) { b.at = clock; return b.geo; } if (now) return keep(key, cut(look, d), look).geo;
  const w = want.get(key); if (w) w.at = clock; else want.set(key, { look, d, size: 0, at: clock, sent: false }); return null;
}
/** Keeps count of who wears what, so that nothing is thrown away while it is in use. */
export function wear(old: string, key: string) { const a = have.get(old), b = have.get(key); if (a) { a.worn--; a.at = clock; } if (b) b.worn++; }
/** Once per picture. */
export function fit() {
  clock++; if (!want.size) return; if (hand === undefined) start();
  /* Faces first: a coat can be a little coarse for a moment, and nobody should be without a face. */
  for (const face of [true, false]) for (const [key, w] of want) { if (w.sent || !w.size === face) continue; if (clock - w.at > 90) { want.delete(key); continue; } if (hand && !(w.size && mute)) { if (busy > 1) return; busy++; w.sent = true; hand.postMessage({ key, look: w.look, d: w.d, size: w.size }); } else { if (w.size) paint(key, w.look, w.size); else keep(key, cut(w.look, w.d), w.look); return; } }
}

/* ---------- Faces ---------- */
export interface Face { map: THREE.DataTexture; geo: THREE.BufferGeometry; /** Where the mouth is on the sheet. */ top: number; size: number; at: number; worn: number }
const faces = new Map<string, Face>();
function hang(key: string, geo: THREE.BufferGeometry, px: Uint8ClampedArray, w: number, h: number, top: number) {
  const map = new THREE.DataTexture(new Uint8Array(px.buffer, px.byteOffset, px.byteLength), w, h); map.colorSpace = THREE.SRGBColorSpace; map.generateMipmaps = true; map.minFilter = THREE.LinearMipmapLinearFilter; map.magFilter = THREE.LinearFilter; map.anisotropy = 4; map.needsUpdate = true; geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.1, 0), 0.25);
  const f: Face = { map, geo, top, size: w * h * 9.4, at: clock, worn: 0 }; faces.set(key, f); wall += f.size; want.delete(key);
  if (wall > store.faces) for (const [k, q] of [...faces].filter(([, q]) => !q.worn && q !== f).sort((x, y) => x[1].at - y[1].at)) { if (wall <= store.faces * 0.85) break; q.geo.dispose(); q.map.dispose(); wall -= q.size; faces.delete(k); } return f;
}
const paint = (key: string, look: Look, size: number) => { const p = paintFace(look, size); return hang(key, p.geo, p.px, p.w, p.h, p.top); };
export const mienKey = faceKey;
/** The face, on the same terms as a body. `size` is how many pixels it is across. */
export function mien(key: string, look: Look, size: number, now: boolean): Face | null {
  const id = key + size, f = faces.get(id); if (f) { f.at = clock; return f; } if (now) return paint(id, look, size);
  const w = want.get(id); if (w) w.at = clock; else want.set(id, { look, d: 0, size, at: clock, sent: false }); return null;
}
