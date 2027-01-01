import { EL, type Element } from '../engine/vfx';
import type { Behaviour, Skill } from '../data/skills';
import type { Slot } from '../data/items';
import type { WeaponType } from '../engine/rig';
import { KNOT, threadPath } from '../engine/knot';
import { PGLYPH, type Passive } from '../data/passives';

export const hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
/** One glyph per kind of technique, tinted by its element. All drawn on a 24 grid. */
const B: Record<Exclude<Behaviour, 'art'>, string> = {
  bolt: 'M3 21 14 10M10 5l9-1-1 9M4 15l4-4M9 20l4-4', beam: 'M2 12h13M2 9h9M2 15h9M15 6l7 6-7 6z', nova: 'M12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2',
  rain: 'M6 3v7M6 10l-2-2M6 10l2-2M12 6v8M12 14l-2-2M12 14l2-2M18 3v7M18 10l-2-2M18 10l2-2M4 20c4-2 12-2 16 0', strike: 'M13 2 6 13h5l-2 9 9-13h-6z', chain: 'M3 5l5 5-2 3 6 1-1 4 8 1M3 5h3M19 19v-3', wave: 'M2 20c3 0 3-6 6-6s3 6 5 6 4-14 8-14M6 21h15',
  dash: 'M3 7h8M2 12h7M3 17h8M12 5l8 7-8 7M15 12H9', leap: 'M3 19C5 8 13 4 18 12M18 12l-4-1M18 12l2-4M8 21h13', spin: 'M12 4a8 8 0 1 1-7.4 5M4.6 9 3 4M4.6 9l5-1M12 9a3 3 0 1 1-3 3', flurry: 'M4 20 16 4M8 21 20 6M3 15 11 4M14 21l6-8', cleave: 'M4 18C6 7 14 3 21 5c-3 1-10 4-12 13M4 18l5 0', upper: 'M6 21c10-2 12-9 11-17M17 4l-4 4M17 4l3 5',
  orbit: 'M12 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4M12 3l2 3-2 1-2-1zM21 12l-3 2-1-2 1-2zM12 21l-2-3 2-1 2 1zM3 12l3-2 1 2-1 2z', vortex: 'M12 12c0-2 3-2 3 0 0 4-7 4-7-1 0-6 11-6 11 1 0 8-15 8-15-1', zone: 'M12 18c-6 0-10-2-10-4s4-4 10-4 10 2 10 4-4 4-10 4M8 8c-1-2 1-3 0-5M12 7c-1-2 1-3 0-5M16 8c-1-2 1-3 0-5',
  buff: 'M12 3v11M7 8l5-5 5 5M5 17h14M7 21h10', blink: 'M6 4v16M6 4l-3 3M6 20l-3-3M10 8v8M14 6v12M18 4l3 8-3 8', counter: 'M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6zM8 12l3 3 5-6', totem: 'M8 21h8M9 21V10M15 21V10M7 10h10l-1-6H8zM10 7h.01M14 7h.01M10 14h4',
};
export const elC = (e: Element) => hex(EL[e].c);
/** The premium ones each have a glyph of their own. */
const ART: Record<string, string> = {
  everysword: 'M12 2v13M9 5h6M12 15l-1.500 3h3zM5 8v8M3.500 10h3M19 8v8M17.500 10h3M3 21h18', oneline: 'M2 15 22 7M6 4l3 4M14 3l1 4M9 21l2-6M17 19l-1-6', secondsun: 'M12 5a5 5 0 1 1 0 10 5 5 0 0 1 0-10M12 1v1.500M4.500 4l1 1M19.500 4l-1 1M4 21l2-3 2 3 2-3 2 3 2-3 2 3 2-3 2 3',
  wyrmroad: 'M2 17c3 4 7 2 7-2s-3-6 1-9c3-2 8-1 9 3M19 9l3-2M19 9l2 3M15 7h.01M13 20c4 0 7-2 8-5', longnight: 'M12 2v20M3.500 7l17 10M3.500 17l17-10M9.500 4 12 6l2.500-2M9.500 20l2.500-2 2.500 2', cathedral: 'M4 21V9l3-5 3 5v12M14 21V9l3-5 3 5v12M10 12c0-3 4-3 4 0M2 21h20M7 12v4M17 12v4',
  thirtythree: 'M12 2 9 8h3l-3 6M5 7l-2 5h2.500L3 17M20 7l-2 5h2.500L18 17M6 21c4-3 9-3 13 0', straightroad: 'M2 9h15M2 15h15M17 5l5 7-5 7M5 12h3l1-2 2 4 2-4 1 2h3', mountain: 'M3 12 9 3l4 5 2-3 6 7zM5 12l2 3h10l2-3M8 18l-1 4M12 18v4M16 18l1 4',
  groundmouth: 'M2 6h20M4 6l2 5 2-5 2 6 2-6 2 6 2-6 2 5 2-5M2 20h20M4 20l2-4 2 4 2-5 2 5 2-5 2 5 2-4 2 4', stormeye: 'M4 4h16M6 8h12M8 12h8M9 16h5M11 20h2M12 1v1', swansover: 'M2 8c3-3 5-1 6 2 1-3 3-5 6-2M10 15c3-3 5-1 6 2 1-3 3-5 6-2M3 19c2-2 3-1 4 1 1-2 2-3 4-1',
  nineofyou: 'M12 7a2 2 0 1 1 0 .1M12 9v6M9 11h6M12 15l-2 5M12 15l2 5M5 5a1.500 1.500 0 1 1 0 .1M5 7v5l-1 4M19 5a1.500 1.500 0 1 1 0 .1M19 7v5l1 4', looksback: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12M12 7c2 2 2 8 0 10-2-2-2-8 0-10M12 1v1.500M12 21.500V23M4 4l1 1M20 4l-1 1', letmorning: 'M8 2v14M16 2v14M12 2v16M4 20c5-3 11-3 16 0M3 8l2 1M21 8l-2 1M2 14l3 .5M22 14l-3 .5',
  sixwings: 'M12 8v10M12 8C9 3 5 3 2 4c2 4 6 5 10 5M12 8c3-5 7-5 10-4-2 4-6 5-10 5M12 12c-3-1-6 0-8 3 3 1 6 0 8-2M12 12c3-1 6 0 8 3-3 1-6 0-8-2M12 18l-2 3M12 18l2 3', gardenwakes: 'M12 22V10M12 10a2 2 0 1 1 0-.1M12 8c-1-3 1-5 0-6M10 10c-3 0-5-1-6-3M14 10c3 0 5-1 6-3M12 18c-3 0-5-2-6-4M12 18c3 0 5-2 6-4M5 21h14', threeheads: 'M12 22c-2-5 2-7 0-13M10 5l2 4 2-4-2-3zM8 21c-5-2-2-6-5-10M1.500 8 3 11l3-2-2-3zM16 21c5-2 2-6 5-10M22.500 8 21 11l-3-2 2-3z'
};
export const skillIcon = (k: Skill) => `<svg viewBox="0 0 24 24" class="ic${k.b === 'art' ? ' prem' : ''}" style="--e:${elC(k.el)};--e2:${hex(EL[k.el].c2)}"><path d="${k.b === 'art' ? ART[k.id] : B[k.b]}"/></svg>`;
/** One mark for each element. */
const ELG: Record<Element, string> = {
  physical: 'M5 19 18 6M18 6l1-3-3 1zM6 14l4 4M4 20l2-2', fire: 'M12 3c1 4 5 6 5 11a5 5 0 0 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 1-3-1-6 1-10', frost: 'M12 3v18M4 7.500l16 9M4 16.500l16-9M12 7l-2-2M12 7l2-2M12 17l-2 2M12 17l2 2', storm: 'M13 2 6 13h5l-2 9 9-13h-6z', stone: 'M12 3l8 4.500v9L12 21l-8-4.500v-9zM12 3v8M12 11l8 5M12 11l-8 5',
  wind: 'M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.500 2.500 0 1 1-2.500 2.500', shadow: 'M17 15A8 8 0 1 1 11 4a6.500 6.500 0 0 0 6 11', radiant: 'M12 8a4 4 0 1 1 0 8 4 4 0 0 1 0-8M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2', venom: 'M12 3c4 5 6 8 6 11a6 6 0 0 1-12 0c0-3 2-6 6-11M10 14h.01M14 13h.01M12 17h.01'
};
export const elIcon = (e: Element) => `<svg viewBox="0 0 24 24" class="ic" style="--e:${elC(e)}"><path d="${ELG[e]}"/></svg>`;
export const passIcon = (p: Passive) => `<svg viewBox="0 0 24 24" class="ic ps${p.src === 'prem' ? ' prem' : ''}"><path d="${PGLYPH[p.ic]}"/></svg>`;
const P: Record<string, string> = {
  attack: 'M4 20l3-3M6 14l4 4M9 15 20 4l-1 5-7 7', heavy: 'M5 21 13 9M9 4l9 6-2.500 4-9-6z', dodge: 'M5 19c1-7 5-9 9-9M14 10l-3-4M14 10l-4 3M17 5a2 2 0 1 1 0 .1M8 21h11', block: 'M12 3 4 6v6c0 5 4 8 8 9 4-1 8-4 8-9V6z', jump: 'M12 20V6M6 12l6-7 6 7', lock: 'M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12M12 9.500a2.500 2.500 0 1 1 0 5 2.500 2.500 0 0 1 0-5', page: 'M5 9h13l-4-4M19 15H6l4 4', surge: 'M12 2c1 5 6 6 6 12a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-3 1-6 1-10', menu: 'M4 6h16M4 12h16M4 18h16', next: 'M9 5l7 7-7 7',
  weapon: 'M4 20l3-3M6 14l4 4M9 15 20 4l-1 5-7 7', head: 'M5 14V11a7 7 0 0 1 14 0v3l-2 6H7zM9 13h2M13 13h2', chest: 'M7 4l-4 4 2 4 2-1v9h10v-9l2 1 2-4-4-4-5 3z', hands: 'M7 21v-6l-3-4 2-1 2 2V4h2v6h1V3h2v7h1V5h2v9l-2 7z', legs: 'M8 3h4v10l6 4v4H7z', charm: 'M12 3v5M12 8l5 6-5 7-5-7zM9 3h6',
};
/** The Surge wears the Mantle’s own mark. */
const KNOT_PATH = KNOT.map((_, i) => threadPath(i, 10.6)).join('');
export const icon = (k: string) => k === 'surge' ? `<svg viewBox="0 0 24 24" class="ic knot"><g transform="translate(12 12)"><path d="${KNOT_PATH}"/></g></svg>` : `<svg viewBox="0 0 24 24" class="ic"><path d="${P[k] ?? ''}"/></svg>`;
export const slotIcon = (s: Slot, wt?: WeaponType) => { void wt; return icon(s); };
