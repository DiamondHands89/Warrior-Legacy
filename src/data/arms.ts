import type { Mods } from './classes';
import type { Element } from '../engine/vfx';

/**
 * Sets of gear that are sold. They keep pace with whoever owns them: always the level of their owner, and never above it, which is about what a
 * good find is worth. Somebody who looks for it will still find better. Balanced fights in the arena ignore all gear, these included.
 */
export interface Arms { id: string; name: string; desc: string; has: string; el: Element; /** Colour of the metal, and of what glows. */ tint: number; glow: number; skin: Skin; weapon: string; hands: string; charm: string; mods: { weapon: Mods; hands: Mods; charm: Mods } }
export type Skin = 'storm' | 'briar' | 'ember' | 'moon' | 'grave';
export const ARMS: Arms[] = [
  { id: 's_storm', name: 'Stormglass arms', has: 'Lightning trapped in crystal, growing along the weapon', desc: 'The lightning inside has been asked to leave. It is comfortable.', el: 'storm', tint: 0xb8c8f0, glow: 0xa98cff, skin: 'storm', weapon: 'Struck Twice', hands: 'Glassblower’s Grips', charm: 'A Bottled Flash', mods: { weapon: { storm: 0.2, crit: 0.06, aspd: 0.06 }, hands: { storm: 0.1, melee: 0.1, ranged: 0.1 }, charm: { storm: 0.14, ki: 0.12 } } },
  { id: 's_briar', name: 'Briar arms', has: 'Thorned vine wound around the haft, roses where it likes the light', desc: 'Prune twice a year. It will not enjoy it, and neither will you.', el: 'venom', tint: 0xc8d8b8, glow: 0xff4a6a, skin: 'briar', weapon: 'The Gardener’s Grudge', hands: 'Pruning Gloves', charm: 'Pressed Rose', mods: { weapon: { venom: 0.2, ls: 0.025, critd: 0.2 }, hands: { venom: 0.1, hp: 0.1 }, charm: { venom: 0.14, sregen: 0.2 } } },
  { id: 's_ember', name: 'Wyrmtooth arms', has: 'Dark metal with a row of real teeth down the back', desc: 'The previous owner would like them back, and has the rest of the set.', el: 'fire', tint: 0x6a5458, glow: 0xff7a2a, skin: 'ember', weapon: 'Second Helping', hands: 'Scaled Gauntlets', charm: 'A Loose Molar', mods: { weapon: { fire: 0.2, mig: 0.08, break: 0.2 }, hands: { fire: 0.1, melee: 0.12 }, charm: { fire: 0.14, critd: 0.2 } } },
  { id: 's_moon', name: 'Halfmoon arms', has: 'Pale silver with a crescent at the guard', desc: 'Waxes and wanes. Has not yet done so at a helpful moment.', el: 'frost', tint: 0xf0f4ff, glow: 0x9fe4ff, skin: 'moon', weapon: 'The Quiet Half', hands: 'Night Nurse’s Gloves', charm: 'Tidestone', mods: { weapon: { frost: 0.2, parry: 0.2, cdr: 0.05 }, hands: { frost: 0.1, support: 0.14 }, charm: { frost: 0.14, hp: 0.12 } } },
  { id: 's_grave', name: 'Gravegilt arms', has: 'Black and gold, a small skull at the guard with lit eyes', desc: 'Buried with a king. Unburied with a shovel.', el: 'shadow', tint: 0x4a4450, glow: 0xc06aff, skin: 'grave', weapon: 'Inheritance', hands: 'Pallbearer’s Gloves', charm: 'The King’s Other Ring', mods: { weapon: { shadow: 0.2, ls: 0.02, dmg: 0.05 }, hands: { shadow: 0.1, crit: 0.05 }, charm: { shadow: 0.14, gold: 0.15 } } },
];
export const ARM = Object.fromEntries(ARMS.map(a => [a.id, a])) as Record<string, Arms>;
