import type { Look, WeaponLook } from '../engine/rig';

/** How the six of them see themselves. They have been light for a long time, so the colours hardly matter. */
export const CHOIR: Record<string, { look: Look; arm: WeaponLook | null; hold?: string; /** The colour of their light. */ c: number }> = {
  oressa: { c: 0xffe08a, arm: { type: 'sword', tier: 3, shield: 0xffe08a }, look: { fem: true, mus: 0.75, cloth: 0xc8a850, cloth2: 0x8a7440, armor: 3, metal: 0xffe9b0, hair: 0xe8c880, hairStyle: 'tail', skin: 0xd8b48a, face: 'long', cape: 0xffe08a, scale: 1.04 } },
  kharuun: { c: 0xff8a5a, arm: null, hold: 'cross', look: { bulk: 1.16, mus: 0.8, cloth: 0xa04a30, cloth2: 0x6a3020, armor: 3, metal: 0xffc080, crown: 0xffd070, beard: 'full', hair: 0xd88a60, hairStyle: 'long', skin: 0xc8906a, cape: 0xff8a5a, scale: 1.1 } },
  sill: { c: 0x8fe0c4, arm: { type: 'staff', tier: 1 }, look: { mus: 0.35, cloth: 0x5a9a86, cloth2: 0x3a6a5a, armor: 0, hair: 0xa0e0cc, hairStyle: 'messy', skin: 0xb8d8c8, wear: { hat: ['straw', 0xa8e8d0, 0x5a9a86], neck: ['poncho', 0x8fe0c4, 0x4a8a78], back: ['pack', 0x4a8a78, 0x2a5a4c] } } },
  maelis: { c: 0xd8a0f0, arm: null, look: { fem: true, cloth: 0x8a50a8, cloth2: 0x50306a, metal: 0xf0d0ff, armor: 0, hair: 0xe0b0f8, hairStyle: 'waist', skin: 0xe0c0e0, face: 'heart', wear: { hat: ['tricorn', 0x9a58c0, 0xf0d0ff], neck: ['ruff', 0xf4e4ff, 0xd8a0f0], hem: ['long', 0x8a50a8, 0x5a3478] } } },
  dray: { c: 0xff5a5a, arm: { type: 'greatsword', tier: 2 }, look: { bulk: 1.14, mus: 0.95, bare: true, cloth: 0x8a2a2a, cloth2: 0x4a1a1a, armor: 1, metal: 0xd88a8a, hair: 0x6a2020, hairStyle: 'bald', beard: 'stubble', scar: true, skin: 0xd08a7a, scale: 1.07 } },
  ithe: { c: 0xa8d0ff, arm: null, hold: 'arm', look: { cloth: 0x5a7ab0, cloth2: 0x34486a, robe: true, armor: 0, metal: 0xd0e4ff, hair: 0xc8dcff, hairStyle: 'swept', skin: 0xc0d0e8, face: 'oval', wear: { hat: ['goggles', 0x5a7ab0, 0xd0e4ff], neck: ['scarf', 0xa8d0ff, 0x5a7ab0] } } },
};
