import { cut } from './tailor';

/** Cuts bodies on a second processor core, so that the game never has to wait for one. */
export interface Cloth { key: string; index: ArrayBufferView; attrs: [name: string, array: ArrayBufferView, size: number, normalized: boolean][] }
onmessage = (e: MessageEvent) => {
  const { key, look, d } = e.data, g = cut(look, d), attrs = Object.entries(g.attributes).map(([n, a]) => [n, a.array, a.itemSize, a.normalized]) as Cloth['attrs'], index = g.index!.array as ArrayBufferView;
  (postMessage as any)({ key, index, attrs } satisfies Cloth, [index.buffer, ...attrs.map(a => a[1].buffer)]);
};
