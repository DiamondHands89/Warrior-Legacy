import { EL, type Element } from '../game/vfx';
import type { Behaviour } from '../data/skills';
import type { Slot } from '../data/items';
import type { WeaponType } from '../game/rig';
import { KNOT, threadPath } from '../data/knot';

export const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
/** One glyph per kind of technique, tinted by its element. All drawn on a 24 grid. */
const B: Record<Behaviour, string> = {
  bolt: 'M3 21 14 10M10 5l9-1-1 9M4 15l4-4M9 20l4-4', beam: 'M2 12h13M2 9h9M2 15h9M15 6l7 6-7 6z', nova: 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  rain: 'M6 3v7M6 10l-2-2M6 10l2-2M12 6v8M12 14l-2-2M12 14l2-2M18 3v7M18 10l-2-2M18 10l2-2M4 20c4-2 12-2 16 0', strike: 'M13 2 6 13h5l-2 9 9-13h-6z', chain: 'M3 5l5 5-2 3 6 1-1 4 8 1M3 5h3M19 19v-3', wave: 'M2 20c3 0 3-6 6-6s3 6 5 6 4-14 8-14M6 21h15',
  dash: 'M3 7h8M2 12h7M3 17h8M12 5l8 7-8 7M15 12H9', leap: 'M3 19C5 8 13 4 18 12M18 12l-4-1M18 12l2-4M8 21h13', spin: 'M12 4a8 8 0 1 1-7.4 5M4.6 9 3 4M4.6 9l5-1M12 9a3 3 0 1 1-3 3', flurry: 'M4 20 16 4M8 21 20 6M3 15 11 4M14 21l6-8', cleave: 'M4 18C6 7 14 3 21 5c-3 1-10 4-12 13M4 18l5 0', upper: 'M6 21c10-2 12-9 11-17M17 4l-4 4M17 4l3 5',
  orbit: 'M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 3l2 3-2 1-2-1zM21 12l-3 2-1-2 1-2zM12 21l-2-3 2-1 2 1zM3 12l3-2 1 2-1 2z', vortex: 'M12 12c0-2 3-2 3 0 0 4-7 4-7-1 0-6 11-6 11 1 0 8-15 8-15-1', zone: 'M12 18c-6 0-10-2-10-4s4-4 10-4 10 2 10 4-4 4-10 4M8 8c-1-2 1-3 0-5M12 7c-1-2 1-3 0-5M16 8c-1-2 1-3 0-5',
  buff: 'M12 3v11M7 8l5-5 5 5M5 17h14M7 21h10', blink: 'M6 4v16M6 4l-3 3M6 20l-3-3M10 8v8M14 6v12M18 4l3 8-3 8', counter: 'M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6zM8 12l3 3 5-6', totem: 'M8 21h8M9 21V10M15 21V10M7 10h10l-1-6H8zM10 7h.01M14 7h.01M10 14h4',
};
export const elC = (e: Element) => hex(EL[e].c);
export const skillIcon = (b: Behaviour, e: Element) => `<svg viewBox="0 0 24 24" class="ic" style="--e:${elC(e)};--e2:${hex(EL[e].c2)}"><path d="${B[b]}"/></svg>`;
const P: Record<string, string> = {
  attack: 'M4 20l3-3M6 14l4 4M9 15 20 4l-1 5-7 7', heavy: 'M5 21 13 9M9 4l9 6-2.500 4-9-6z', dodge: 'M5 19c1-7 5-9 9-9M14 10l-3-4M14 10l-4 3M17 5a2 2 0 1 1 0 .1M8 21h11', block: 'M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z', jump: 'M12 20V6M6 12l6-7 6 7', lock: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12M12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5', page: 'M5 9h13l-4-4M19 15H6l4 4', surge: 'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-3 1-6 1-10', menu: 'M4 6h16M4 12h16M4 18h16', next: 'M9 5l7 7-7 7',
  weapon: 'M4 20l3-3M6 14l4 4M9 15 20 4l-1 5-7 7', head: 'M5 14V11a7 7 0 0 1 14 0v3l-2 6H7zM9 13h2M13 13h2', chest: 'M7 4l-4 4 2 4 2-1v9h10v-9l2 1 2-4-4-4-5 3z', hands: 'M7 21v-6l-3-4 2-1 2 2V4h2v6h1V3h2v7h1V5h2v9l-2 7z', legs: 'M8 3h4v10l6 4v4H7z', charm: 'M12 3v5M12 8l5 6-5 7-5-7zM9 3h6',
};
/** The Surge wears the Mantle’s own mark. */
const KNOT_PATH = KNOT.map((_, i) => threadPath(i, 10.6)).join('');
export const icon = (k: string) => k === 'surge' ? `<svg viewBox="0 0 24 24" class="ic knot"><g transform="translate(12 12)"><path d="${KNOT_PATH}"/></g></svg>` : `<svg viewBox="0 0 24 24" class="ic"><path d="${P[k] ?? ''}"/></svg>`;
export const slotIcon = (s: Slot, wt?: WeaponType) => { void wt; return icon(s); };
