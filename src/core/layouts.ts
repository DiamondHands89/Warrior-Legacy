import { saveSettings, settings } from '../game/state';
import type { Act } from './input';

/** Where the buttons are on a touch screen. Every place is counted from a lower corner: `r` is the corner of the hand that fights, `l` that of the hand that walks. */
export interface Spot { c: 'r' | 'l'; x: number; y: number; s: number }
export type TouchAct = Exclude<Act, 'interact' | 'cycle' | 'menu' | 'map' | 'next' | 'prev' | 'party'>;
export type Layout = Record<TouchAct | 'stick', Spot>;
export const TOUCH: TouchAct[] = ['attack', 'dodge', 'block', 'jump', 'heavy', 'lock', 'page', 'surge', 'item', 's0', 's1', 's2', 's3'];
export const TNAME: Record<TouchAct | 'stick', string> = { attack: 'Attack', dodge: 'Evade', block: 'Block', jump: 'Jump', heavy: 'Heavy attack', lock: 'Lock on', page: 'Skill page', surge: 'Surge', item: 'Item', s0: 'Skill 1', s1: 'Skill 2', s2: 'Skill 3', s3: 'Skill 4', stick: 'Stick' };
const R = (x: number, y: number, s: number): Spot => ({ c: 'r', x, y, s }), L = (x: number, y: number, s: number): Spot => ({ c: 'l', x, y, s }), stick = L(96, 104, 116), high = L(70, 252, 116);
export type Preset = 'standard' | 'skills' | 'both' | 'big';
export const PRESETS: Record<Preset, { n: string; d: string; /** What goes elsewhere on a phone held upright: it is too narrow for a fixed stick beside the buttons, but has more room above them. */ up: Partial<Layout>; at: Layout }> = {
  standard: { n: 'Standard', d: 'Defence next to the thumb, skills in an arc around it.', up: { stick: high }, at: { stick, attack: R(64, 64, 76), dodge: R(142, 48, 56), block: R(46, 146, 56), jump: R(206, 36, 42), heavy: R(122, 118, 52), lock: R(182, 212, 44), page: R(236, 128, 36), surge: R(122, 246, 48), item: R(58, 264, 48), s0: R(196, 92, 52), s1: R(178, 150, 52), s2: R(126, 184, 52), s3: R(64, 206, 52) } },
  skills: { n: 'Skills first', d: 'The four skills closest to the thumb, everything else around them.', up: { stick: high }, at: { stick, attack: R(64, 64, 76), s0: R(154, 40, 56), s1: R(144, 108, 56), s2: R(90, 152, 56), s3: R(30, 156, 54), dodge: R(221, 38, 56), jump: R(216, 101, 42), heavy: R(198, 164, 52), block: R(140, 208, 56), surge: R(74, 224, 48), item: R(28, 272, 46), lock: R(90, 278, 44), page: R(258, 124, 36) } },
  both: { n: 'Both hands', d: 'Block, lock on and item move to the other hand, above the stick.', up: { stick: L(62, 104, 116) }, at: { stick, attack: R(66, 66, 82), dodge: R(152, 46, 60), jump: R(216, 36, 44), heavy: R(134, 124, 56), s0: R(204, 100, 54), s1: R(192, 164, 54), s2: R(128, 192, 54), s3: R(62, 212, 54), surge: R(44, 146, 50), page: R(106, 258, 36), block: L(42, 206, 62), lock: L(110, 222, 46), item: L(66, 274, 46) } },
  big: { n: 'Big buttons', d: 'The same idea as Standard with everything larger and further apart.', up: { stick: L(64, 262, 116), item: R(78, 308, 52), lock: R(26, 306, 46) }, at: { stick, attack: R(70, 70, 98), dodge: R(168, 50, 72), block: R(50, 172, 72), heavy: R(146, 134, 64), s0: R(232, 104, 60), s1: R(214, 172, 60), s2: R(148, 208, 60), s3: R(82, 246, 60), jump: R(246, 34, 48), surge: R(150, 274, 54), item: R(212, 240, 52), lock: R(264, 208, 46), page: R(276, 150, 40) } },
};
export const SIZES: [number, number] = [34, 120];
const num = (v: unknown, a: number, b: number, d: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(b, Math.max(a, v)) : d);
/** Upright and sideways are two different screens, so an own arrangement is kept for each. */
export const way = () => (innerHeight > innerWidth ? 'tall' : 'wide') as 'tall' | 'wide';
export const isPreset = (k: unknown): k is Preset => typeof k === 'string' && Object.hasOwn(PRESETS, k);
/** A layout as it comes, for a screen held one way or the other. */
export const preset = (k: unknown, w = way()): Layout => { const p = PRESETS[isPreset(k) ? k : 'standard']; return w === 'tall' ? { ...p.at, ...p.up } : p.at; };
export function layout(k: string = settings.layout, w = way()): Layout {
  if (k !== 'own') return preset(k, w); const base = preset(settings.ownFrom, w), own = settings.own?.[w] as Partial<Record<string, Partial<Spot>>> | undefined, out = {} as Layout;
  for (const a of [...TOUCH, 'stick'] as (keyof Layout)[]) { const b = base[a], o = own?.[a]; out[a] = o && typeof o === 'object' ? { c: o.c === 'l' ? 'l' : 'r', x: num(o.x, 0, 1400, b.x), y: num(o.y, 0, 1400, b.y), s: num(o.s, a === 'stick' ? 116 : SIZES[0], a === 'stick' ? 116 : SIZES[1], b.s) } : b; } return out;
}
export function keepOwn(at: Layout, w = way()) { settings.own = { ...settings.own, [w]: Object.fromEntries(Object.entries(at).map(([k, p]) => [k, { c: p.c, x: Math.round(p.x), y: Math.round(p.y), s: Math.round(p.s) }])) as Layout }; saveSettings(); }
