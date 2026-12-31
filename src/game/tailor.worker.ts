import { paintFace } from './face';
import { cut } from './tailor';

/** Cuts bodies and paints faces on a second processor core, so that the game never has to wait for one. */
export interface Cloth { key: string; index: ArrayBufferView; attrs: [name: string, array: ArrayBufferView, size: number, normalized: boolean][]; /** Only for faces. */ px?: Uint8ClampedArray; w?: number; h?: number; top?: number; /** This page cannot paint here. */ mute?: boolean }
onmessage = (e: MessageEvent) => {
  const { key, look, d, size } = e.data; let extra: Partial<Cloth> = {}, g;
  try { if (size) { const p = paintFace(look, size); g = p.geo; extra = { px: p.px, w: p.w, h: p.h, top: p.top }; } else g = cut(look, d); } catch (err) { if (!size) throw err; (postMessage as any)({ key, mute: true }); return; }
  const attrs = Object.entries(g.attributes).map(([n, a]) => [n, a.array, a.itemSize, a.normalized]) as Cloth['attrs'], index = g.index!.array as ArrayBufferView;
  (postMessage as any)({ key, index, attrs, ...extra } satisfies Cloth, [index.buffer, ...attrs.map(a => a[1].buffer), ...(extra.px ? [extra.px.buffer] : [])]);
};
