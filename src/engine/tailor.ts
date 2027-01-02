import type { V3 } from './geo';
import { bindOf, buildBeast, buildHuman, buildWisp, humanBuild } from './body';
import type { Look } from './rig';
import { buildCreature, isCreature } from './breeds';

/* ---------- Skeletons ---------- */
export type BoneDef = [string, number, V3];
export const HUM: BoneDef[] = [
  ['h', -1, [0, 0.95, 0]], ['s', 0, [0, 0.12, 0]], ['c', 1, [0, 0.2, 0]], ['n', 2, [0, 0.33, 0]],
  ['aL', 2, [0.25, 0.21, 0]], ['fL', 4, [0, -0.29, 0]], ['wL', 5, [0, -0.27, 0]], ['aR', 2, [-0.25, 0.21, 0]], ['fR', 7, [0, -0.29, 0]], ['wR', 8, [0, -0.27, 0]],
  ['tL', 0, [0.115, -0.04, 0]], ['kL', 10, [0, -0.43, 0]], ['oL', 11, [0, -0.42, 0]], ['tR', 0, [-0.115, -0.04, 0]], ['kR', 13, [0, -0.43, 0]], ['oR', 14, [0, -0.42, 0]],
  ['p1', 2, [0, 0.24, -0.15]], ['p2', 16, [0, -0.42, 0]], ['p3', 17, [0, -0.4, 0]],
  // Loose things that lag behind the body: back hair, then the front and back of a coat
  ['j1', 3, [0, 0.15, -0.11]], ['j2', 19, [0, -0.24, -0.02]], ['kF', 0, [0, 0.05, 0.06]], ['kB', 0, [0, 0.05, -0.06]],
];
export const BEAST: BoneDef[] = [
  ['h', -1, [0, 0.78, -0.35]], ['c', 0, [0, 0.03, 0.62]], ['nk', 1, [0, 0.12, 0.3]], ['n', 2, [0, 0.2, 0.26]], ['j', 3, [0, -0.06, 0.05]],
  ['tL', 1, [0.17, -0.05, 0.05]], ['kL', 5, [0, -0.36, 0]], ['tR', 1, [-0.17, -0.05, 0.05]], ['kR', 7, [0, -0.36, 0]],
  ['bL', 0, [0.16, -0.05, -0.1]], ['eL', 9, [0, -0.36, 0]], ['bR', 0, [-0.16, -0.05, -0.1]], ['eR', 11, [0, -0.36, 0]],
  ['t1', 0, [0, 0.05, -0.28]], ['t2', 13, [0, 0, -0.4]], ['gL', 1, [0.15, 0.2, -0.05]], ['gL2', 15, [0.9, 0, 0]], ['gR', 1, [-0.15, 0.2, -0.05]], ['gR2', 17, [-0.9, 0, 0]],
];
export const WISP: BoneDef[] = [['h', -1, [0, 1.25, 0]], ['r1', 0, [0, 0, 0]], ['r2', 0, [0, 0, 0]]];

export const BB = bindOf(BEAST), WB = bindOf(WISP);
const ix = (d: BoneDef[]) => Object.fromEntries(d.map((b, i) => [b[0], i])) as Record<string, number>;
export const HI = ix(HUM), BI = ix(BEAST), WI = ix(WISP);

/* ---------- Cutting ---------- */
/** Everything a body is made of. Takes a few hundredths of a second for the finest ones, which is why it is mostly done elsewhere. */
export const cut = (L: Look, d: number) => { const k = L.kind ?? 'human'; return isCreature(k) ? buildCreature(L, d) : k === 'human' ? buildHuman(L, humanBuild(L, HUM), d) : k === 'wisp' ? buildWisp(L, WB, d) : buildBeast(L, BI, BB, d); };
