import * as THREE from 'three';
import type { Look } from './rig';
import { cut } from './tailor';
import Hand from './tailor.worker?worker&inline';
import type { Cloth } from './tailor.worker';

/**
 * Bodies by appearance and fineness. Two people who look alike share one, and somebody who walks up to the hero is
 * fitted with a finer one in the background. The ones nobody has worn for longest make room for new ones.
 */
interface Body { geo: THREE.BufferGeometry; size: number; at: number; worn: number }
const have = new Map<string, Body>(), want = new Map<string, { look: Look; d: number; at: number; sent: boolean }>(); let clock = 0, room = 0, busy = 0, hand: Worker | null | undefined;
/** How much memory bodies may take together, in bytes. */
export const store = { limit: 160e6, get used() { return room; }, get count() { return have.size; }, get waiting() { return want.size; }, get alone() { return hand === null; } };

const keep = (key: string, geo: THREE.BufferGeometry, look: Look) => {
  geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0.95, 0), (look.kind ?? 'human') === 'human' ? 2.3 : 2.9); let size = geo.index!.array.byteLength; for (const n in geo.attributes) size += geo.attributes[n].array.byteLength; const b: Body = { geo, size, at: clock, worn: 0 }; have.set(key, b); room += size; want.delete(key);
  if (room > store.limit) for (const [k, q] of [...have].filter(([, q]) => !q.worn && q !== b).sort((x, y) => x[1].at - y[1].at)) { if (room <= store.limit * 0.85) break; q.geo.dispose(); room -= q.size; have.delete(k); } return b;
};
/** Nobody to help: some pages may not start a second thread. Everything is then cut here, one body per picture. */
const alone = () => { hand?.terminate(); hand = null; busy = 0; for (const w of want.values()) w.sent = false; };
const start = () => { try { hand = new Hand(); hand.onmessage = (e: MessageEvent<Cloth>) => { busy--; const { key, attrs, index } = e.data, w = want.get(key); if (!w) return; const g = new THREE.BufferGeometry(); for (const [n, a, s, u] of attrs) g.setAttribute(n, new THREE.BufferAttribute(a as any, s, u)); g.setIndex(new THREE.BufferAttribute(index as any, 1)); keep(key, g, w.look); }; hand.onerror = e => { e.preventDefault?.(); alone(); }; } catch { hand = null; } };

export const bodyKey = (look: Look, d: number) => JSON.stringify(look) + d;
/** The body, if there is one, or if it cannot wait. Otherwise it is on order, for as long as somebody keeps asking. */
export function body(key: string, look: Look, d: number, now: boolean): THREE.BufferGeometry | null {
  const b = have.get(key); if (b) { b.at = clock; return b.geo; } if (now) return keep(key, cut(look, d), look).geo;
  const w = want.get(key); if (w) w.at = clock; else want.set(key, { look, d, at: clock, sent: false }); return null;
}
/** Keeps count of who wears what, so that nothing is thrown away while it is in use. */
export function wear(old: string, key: string) { const a = have.get(old), b = have.get(key); if (a) { a.worn--; a.at = clock; } if (b) b.worn++; }
/** Once per picture. */
export function fit() {
  clock++; if (!want.size) return; if (hand === undefined) start();
  for (const [key, w] of want) { if (w.sent) continue; if (clock - w.at > 90) { want.delete(key); continue; } if (hand) { if (busy > 1) return; busy++; w.sent = true; hand.postMessage({ key, look: w.look, d: w.d }); } else { keep(key, cut(w.look, w.d), w.look); return; } }
}
