import type { Element } from '../engine/vfx';
import type { WeaponType } from '../engine/rig';
import type { ModKey, Mods, Stat } from './classes';
import { pick, rand, type Rng } from '../engine/util';
import { OUTFITS } from './outfits';
import { ARM } from './arms';
import { GARBS } from './clothes';

export type Slot = 'weapon' | 'head' | 'chest' | 'hands' | 'legs' | 'charm';
export const SLOTS: { id: Slot; name: string }[] = [{ id: 'weapon', name: 'Weapon' }, { id: 'head', name: 'Head' }, { id: 'chest', name: 'Chest' }, { id: 'hands', name: 'Hands' }, { id: 'legs', name: 'Legs' }, { id: 'charm', name: 'Charm' }];
export const RARITY = [
  { name: 'Common', c: '#b9b0a2', m: 1, n: 0 }, { name: 'Fine', c: '#7fb069', m: 1.1, n: 1 }, { name: 'Rare', c: '#5aa0d8', m: 1.22, n: 2 }, { name: 'Epic', c: '#b07be0', m: 1.36, n: 3 }, { name: 'Legendary', c: '#f0a63c', m: 1.55, n: 4 }, { name: 'Mythic', c: '#ff5a48', m: 1.8, n: 5 },
];
export interface Gear { uid: number; slot: Slot; wt?: WeaponType; name: string; ilv: number; rar: number; el?: Element; mods: Mods; up: number; lore?: string; uniq?: string; /** The bought set it belongs to. Its level follows its owner's. */ set?: string }
export const gearTier = (ilv: number) => (ilv < 34 ? 0 : ilv < 68 ? 1 : ilv < 120 ? 2 : ilv < 260 ? 3 : 4);

const WNAMES: Record<WeaponType, string[]> = {
  sword: ['Militia Sword', 'Marchman’s Blade', 'Concord Longsword', 'Gilded Arbiter', 'Loomforged Edge'], greatsword: ['Rusted Zweihander', 'Orchard Cleaver', 'Iron Vale Claymore', 'Oathbreaker', 'Threadsunder'],
  daggers: ['Skinning Knives', 'Rook’s Pair', 'Vale Stilettos', 'Moonless Twins', 'The Snipped Ends'], spear: ['Boar Spear', 'Levy Pike', 'Lancer’s Partisan', 'Stormpoint', 'The Long Needle'],
  staff: ['Ashwood Staff', 'Reedwitch Staff', 'Conclave Rod', 'Astral Crook', 'Distaff of the First'], bow: ['Hunting Bow', 'Marrowgate Recurve', 'Warbow of the Vale', 'Heronwing', 'The Strung Thread'],
  gauntlets: ['Wrapped Knuckles', 'Millwright’s Mitts', 'Iron Vale Cestus', 'Bellringer Fists', 'Hands of the Weaver'], hammer: ['Fencepost Maul', 'Quarry Hammer', 'Siege Maul', 'The Magistrate', 'Heddle and Weight'], scythe: ['Field Scythe', 'Widow’s Hook', 'Pale Harvest', 'Red Meridian', 'The Cutting Off'],
};
const ANAMES: Record<Exclude<Slot, 'weapon'>, string[]> = {
  head: ['Leather Cap', 'Marchman’s Helm', 'Concord Sallet', 'Gilded Crownhelm', 'Veil of Threads'], chest: ['Patched Gambeson', 'Studded Coat', 'Vale Cuirass', 'Regent’s Plate', 'Woven Aegis'],
  hands: ['Work Gloves', 'Archer’s Bracers', 'Steel Gauntlets', 'Oathbound Grips', 'Fates’ Cuffs'], legs: ['Muddy Boots', 'Roadworn Greaves', 'Plated Greaves', 'Pilgrim’s Sabatons', 'Threadwalkers'], charm: ['Bone Token', 'Copper Knot', 'Waystone Chip', 'Saint’s Knuckle', 'Bobbin of Red Silk'],
};
const PRE: Record<Element, string> = { physical: 'Honed', fire: 'Kilnfired', frost: 'Rimebound', storm: 'Struck', stone: 'Quarried', wind: 'Featherlight', shadow: 'Hollow', radiant: 'Hallowed', venom: 'Envenomed' };
const AFX: [ModKey, number, number, Slot[]?][] = [
  ['mig', 0.03, 0.1], ['vig', 0.03, 0.1], ['fin', 0.03, 0.1], ['arc', 0.03, 0.1], ['spi', 0.03, 0.1], ['res', 0.03, 0.1], ['melee', 0.04, 0.14, ['weapon', 'hands', 'charm']], ['ranged', 0.04, 0.14, ['weapon', 'hands', 'charm']], ['crit', 0.02, 0.06, ['weapon', 'hands', 'charm', 'head']], ['critd', 0.08, 0.3, ['weapon', 'hands', 'charm']], ['hp', 0.04, 0.14, ['chest', 'legs', 'charm', 'head']], ['def', 0.05, 0.15, ['chest', 'legs', 'head', 'hands']], ['ls', 0.01, 0.03, ['weapon', 'charm']], ['cdr', 0.03, 0.08, ['head', 'charm', 'weapon']], ['kregen', 0.08, 0.25, ['head', 'charm', 'chest']], ['sregen', 0.08, 0.25, ['legs', 'chest', 'charm']], ['spd', 0.03, 0.07, ['legs']], ['aspd', 0.03, 0.08, ['hands', 'weapon']], ['gold', 0.08, 0.25, ['charm', 'legs']], ['xp', 0.05, 0.15, ['charm', 'head']], ['parry', 0.1, 0.25, ['hands', 'charm']], ['ally', 0.08, 0.2, ['charm', 'head']], ['surge', 0.1, 0.3, ['charm', 'chest']],
];
let uid = Date.now() % 1e9;
export const nextUid = () => ++uid;
export function rollRarity(luck: number, r: Rng = Math.random) { const v = r() / (1 + luck); return v < 0.004 ? 5 : v < 0.02 ? 4 : v < 0.075 ? 3 : v < 0.22 ? 2 : v < 0.55 ? 1 : 0; }
export function makeGear(ilv: number, rar: number, slot?: Slot, wt?: WeaponType, r: Rng = Math.random): Gear {
  slot ??= pick(['weapon', 'weapon', 'head', 'chest', 'hands', 'legs', 'charm'] as Slot[], r); ilv = Math.max(1, Math.round(ilv)); const t = gearTier(ilv), g: Gear = { uid: nextUid(), slot, name: '', ilv, rar, mods: {}, up: 0 };
  if (slot === 'weapon') { g.wt = wt ?? pick(Object.keys(WNAMES) as WeaponType[], r); g.name = WNAMES[g.wt][t]; if (rar >= 1 && r() < 0.35 + rar * 0.12) g.el = pick(Object.keys(PRE).slice(1) as Element[], r); }
  else { g.name = ANAMES[slot][t]; if (rar >= 2 && r() < 0.5) g.el = pick(Object.keys(PRE).slice(1) as Element[], r); }
  if (g.el) { g.name = `${PRE[g.el]} ${g.name}`; g.mods[g.el] = +rand(0.05, 0.12 + rar * 0.02, r).toFixed(3); }
  const pool = AFX.filter(a => !a[3] || a[3].includes(slot!)); for (let i = 0; i < RARITY[rar].n; i++) { const a = pool.splice(Math.floor(r() * pool.length), 1)[0]; if (a) g.mods[a[0]] = +((g.mods[a[0]] ?? 0) + rand(a[1], a[2], r) * (0.8 + rar * 0.12)).toFixed(3); }
  return g;
}
const G = (name: string, slot: Slot, ilv: number, rar: number, mods: Mods, lore: string, wt?: WeaponType, el?: Element): Omit<Gear, 'uid' | 'up'> => ({ name, slot, ilv, rar, mods, lore, wt, el, uniq: name });
export const UNIQUES: Record<string, Omit<Gear, 'uid' | 'up'>> = {
  gravegift: G('Gravegift', 'charm', 12, 3, { hp: 0.12, spi: 0.1, xp: 0.1 }, 'A copper ring taken from, or given by, a hand that had been holding it for a century.'),
  wardenblade: G('The Warden’s Unfinished Business', 'weapon', 14, 3, { mig: 0.1, melee: 0.15, shadow: 0.1 }, 'It was guarding something. Not you.', 'greatsword', 'shadow'),
  aldric: G('Aldric’s Empty Scabbard', 'charm', 58, 4, { parry: 0.4, res: 0.18, melee: 0.18, ally: 0.2 }, 'He threw the sword away long before the end. He could not explain why he kept this.'),
  tusk: G('Tuskfather’s Regret', 'weapon', 46, 4, { mig: 0.2, break: 0.4, critd: 0.3 }, 'Still warm. Still angry.', 'hammer', 'stone'),
  ledger: G('Morrow’s Ledger', 'charm', 50, 4, { venom: 0.25, support: 0.35, arc: 0.12 }, 'Every name, every dose, every outcome. The handwriting never wavers.'),
  mireveil: G('Mire Mother’s Veil', 'head', 82, 4, { venom: 0.3, hp: 0.2, sregen: 0.3 }, 'Reeds, mostly. Some of the rest is hair.', undefined, 'venom'),
  slagcore: G('Slagheart', 'charm', 72, 4, { fire: 0.4, mig: 0.2, hp: 0.15 }, 'It beats about once an hour.'),
  whitefang: G('White Hunger’s Teeth', 'weapon', 84, 5, { frost: 0.4, ls: 0.05, crit: 0.12, aspd: 0.12 }, 'Two of them were loose. You are welcome to the rest.', 'daggers', 'frost'),
  skarnbow: G('Skarn’s Sinew', 'weapon', 86, 5, { storm: 0.45, ranged: 0.35, critd: 0.5 }, 'Drawing it feels like the second before lightning.', 'bow', 'storm'),
  colossushelm: G('Helm of the Unthreaded Colossus', 'head', 160, 4, { def: 0.35, hp: 0.25, poise: 0.5 }, 'Far too large, until you put it on.'),
  kilnband: G('Great-Grandmother’s Oven Gloves', 'hands', 64, 4, { fire: 0.35, melee: 0.15, hp: 0.12 }, 'Woven out of something that used to be a mountain. They smell of toast.', undefined, 'fire'),
  tidecoat: G('The Second-Best Diving Coat', 'chest', 64, 4, { frost: 0.3, def: 0.25, hp: 0.18 }, 'It has never once been dry. It does not seem to hold it against anybody.', undefined, 'frost'),
  belltongue: G('A Splinter of the Last Bell', 'charm', 64, 4, { storm: 0.35, crit: 0.1, ki: 0.2 }, 'It hums when people lie. It hums rather a lot.', undefined, 'storm'),
  ostlerseal: G('The First Hand’s Spectacles', 'head', 84, 4, { crit: 0.14, critd: 0.4, parry: 0.3 }, 'Every order for thirty years was read through these. The lenses are quite clean.'),
  flowerpot: G('A Perfectly Good Flower Pot', 'head', 85, 5, { def: 0.35, hp: 0.25, sregen: 0.3, xp: 0.1 }, 'There is still some earth in the seams. It has had milk in it, and a geranium, and you.'),
  ownhands: G('Your Own Two Hands', 'hands', 100, 5, { dmg: 0.25, aspd: 0.12, parry: 0.4, hp: 0.15 }, 'Nobody is holding them up any more. They seem to be managing.'),
  spoon: G('Goodwife Tarrow’s Ladle', 'weapon', 10, 5, { support: 0.5, gold: 0.2, break: 0.5, xp: 0.2 }, 'Three generations of discipline. The balance is, frankly, superb.', 'hammer'),
};
/** `ilv` is for things that are as strong as whoever was carrying them. */
export const uniqueGear = (id: string, ilv?: number): Gear => { const g = { ...JSON.parse(JSON.stringify(UNIQUES[id])), uid: nextUid(), up: 0 }; if (ilv) g.ilv = Math.round(ilv); return g; };
/** A bought set can be fetched again at any time, so nobody pays gold for it. */
export const gearPrice = (g: Gear) => g.set ? 0 : Math.round((30 + g.ilv * 9) * [1, 1.8, 3.4, 7, 16, 34][g.rar] * (g.slot === 'weapon' ? 1.3 : 1));
export const upCost = (g: Gear) => ({ gold: Math.round((40 + g.ilv * 7) * (1 + g.up * 0.6)), ore: 1 + Math.floor(g.up / 2) + Math.floor(g.ilv / 120) });
export const MAX_UP = 15;

export interface Consumable { id: string; name: string; desc: string; price: number; icon: string; use?: { heal?: number; ki?: number; stam?: number; cure?: boolean; mods?: Mods; dur?: number; xpMul?: number; drill?: number; revive?: boolean; bomb?: Element }; mat?: boolean }
export const ITEMS: Consumable[] = [
  { id: 'draught', name: 'Health Draught', desc: 'Restores 40% of health. Tastes of iron and thyme.', price: 40, icon: '♥', use: { heal: 0.4 } },
  { id: 'kidraught', name: 'Ki Draught', desc: 'Restores 50% of ki.', price: 45, icon: '✧', use: { ki: 0.5 } },
  { id: 'antidote', name: 'Bittersalve', desc: 'Cures every ailment and restores a little health.', price: 30, icon: '✚', use: { cure: true, heal: 0.08 } },
  { id: 'meal', name: 'Traveller’s Stew', desc: '+15% health and +30% stamina recovery for three minutes.', price: 70, icon: '♨', use: { mods: { hp: 0.15, sregen: 0.3 }, dur: 180, heal: 0.15 } },
  { id: 'whetstone', name: 'Whetstone', desc: '+15% melee and ranged damage for two minutes.', price: 90, icon: '◆', use: { mods: { melee: 0.15, ranged: 0.15 }, dur: 120 } },
  { id: 'firepot', name: 'Kiln Pot', desc: 'A clay pot of bad temper. Explodes in fire at your target.', price: 55, icon: '●', use: { bomb: 'fire' } },
  { id: 'feather', name: 'Swan Feather', desc: 'If you fall while carrying one, you rise once with half health.', price: 400, icon: '❧', use: { revive: true } },
  { id: 'elixir', name: 'Scholar’s Elixir', desc: '+50% experience for ten minutes.', price: 900, icon: '★', use: { xpMul: 0.5, dur: 600 } },
  { id: 'keen', name: 'Keen Mind', desc: 'Doubles experience for an hour of play. Several in a row add up.', price: 2400, icon: '✦', use: { xpMul: 1, dur: 3600 } },
  { id: 'sharp', name: 'Sharp Mind', desc: 'Triples experience for an hour of play. Several in a row add up.', price: 4800, icon: '✧', use: { xpMul: 2, dur: 3600 } },
  { id: 'power', name: 'Powerful Mind', desc: 'Five times the experience for an hour of play. Several in a row add up.', price: 9600, icon: '✹', use: { xpMul: 4, dur: 3600 } },
  { id: 'drill', name: 'Company Drill', desc: 'For an hour of play, your companions learn twice as fast.', price: 1800, icon: '⚑', use: { drill: 3600 } },
  { id: 'herb', name: 'Redthread Herb', desc: 'Grows where people have been buried in a hurry. Alchemists buy it.', price: 12, icon: '❀', mat: true },
  { id: 'ore', name: 'Dull Ore', desc: 'Smiths use it to improve gear.', price: 35, icon: '⬟', mat: true },
  { id: 'silk', name: 'Choir Silk', desc: 'A thread that hums. Needed to improve gear past +10.', price: 1200, icon: '∿', mat: true },
];
export const ITEM = Object.fromEntries(ITEMS.map(i => [i.id, i])) as Record<string, Consumable>;

/** Gilt Threads are earned in play, and can also be bought. What is marked `cash` is only sold in the shop that takes real money: see shop.ts. */
export interface StoreEntry { id: string; name: string; desc: string; cost: number; kind: 'gold' | 'boost' | 'mantle' | 'outfit' | 'aura' | 'item'; v: any; cash?: boolean; /** What a tailor sells for gold. */ gold?: boolean }
export const STORE: StoreEntry[] = [
  { id: 'g1', name: 'Purse of gold', desc: 'Gold scaled to your level.', cost: 10, kind: 'gold', v: 1 }, { id: 'g2', name: 'Strongbox of gold', desc: 'Six purses for the price of five.', cost: 50, kind: 'gold', v: 6 }, { id: 'g3', name: 'Tax wagon of gold', desc: 'Nobody will ask.', cost: 200, kind: 'gold', v: 28 },
  { id: 'x1', name: 'Keen Mind, 30 minutes', desc: 'Doubles experience while you play.', cost: 20, kind: 'boost', v: [1800, 1] }, { id: 'x2', name: 'Keen Mind, 3 hours', desc: 'Doubles experience while you play.', cost: 90, kind: 'boost', v: [10800, 1] },
  { id: 'x3', name: 'Sharp Mind, 30 minutes', desc: 'Triples experience while you play.', cost: 40, kind: 'boost', v: [1800, 2] }, { id: 'x4', name: 'Sharp Mind, 3 hours', desc: 'Triples experience while you play.', cost: 180, kind: 'boost', v: [10800, 2] }, { id: 'x5', name: 'Powerful Mind, 30 minutes', desc: 'Five times the experience while you play.', cost: 80, kind: 'boost', v: [1800, 4] }, { id: 'x6', name: 'Powerful Mind, 3 hours', desc: 'Five times the experience while you play.', cost: 360, kind: 'boost', v: [10800, 4] },
  { id: 'i1', name: 'Swan Feather trio', desc: 'Three second chances.', cost: 25, kind: 'item', v: ['feather', 3] }, { id: 'i2', name: 'Choir Silk, five threads', desc: 'For work past +10.', cost: 40, kind: 'item', v: ['silk', 5] },
  { id: 'm_red', name: 'Mantle: As Found', desc: 'Old red, the colour it chose.', cost: 0, kind: 'mantle', v: 0xa8261c }, { id: 'm_black', name: 'Mantle: Widow’s Weeds', desc: 'Black lines, with coals at the bottom of them.', cost: 60, kind: 'mantle', v: 0x1c1618 }, { id: 'm_white', name: 'Mantle: First Snow', desc: 'White as an old scar, and accusing.', cost: 60, kind: 'mantle', v: 0xe4e2da }, { id: 'm_teal', name: 'Mantle: Drowned Ink', desc: 'Still damp, somehow.', cost: 80, kind: 'mantle', v: 0x1f6a6a }, { id: 'm_gold', name: 'Mantle: Coronation', desc: 'For people with plans.', cost: 150, kind: 'mantle', v: 0xc9942c }, { id: 'm_violet', name: 'Mantle: Bruised Dusk', desc: 'The sky, shortly after losing an argument.', cost: 80, kind: 'mantle', v: 0x6a3aa8 }, { id: 'm_green', name: 'Mantle: Verdigris', desc: 'What happens to copper, and to promises.', cost: 80, kind: 'mantle', v: 0x3a8a5a }, { id: 'm_rose', name: 'Mantle: Rose Court', desc: 'It blushes. You will not be told why.', cost: 110, kind: 'mantle', v: 0xd84a78 },
  { id: 'o_class', name: 'Outfit: Class Colours', desc: 'What you set out in.', cost: 0, kind: 'outfit', v: null }, { id: 'o_road', name: 'Outfit: Road Dust', desc: 'Ochre and leather, honestly earned.', cost: 40, kind: 'outfit', v: [0xa9803f, 0x4b3826] }, { id: 'o_night', name: 'Outfit: Roofrunner', desc: 'Dark greys. Very difficult to have an alibi in.', cost: 70, kind: 'outfit', v: [0x2e3036, 0x17181c] }, { id: 'o_court', name: 'Outfit: Vale Courtier', desc: 'Plum and cream.', cost: 90, kind: 'outfit', v: [0x6a2f55, 0xe0d4bd] }, { id: 'o_sea', name: 'Outfit: Tidebound', desc: 'Deep blue with salt-white trim.', cost: 90, kind: 'outfit', v: [0x24506e, 0xcfd9dc] },
  { id: 'a_none', name: 'Aura: Choir', desc: 'Surge in the colour of your loudest voice.', cost: 0, kind: 'aura', v: null }, { id: 'a_radiant', name: 'Aura: Sunborn', desc: 'A gold blaze when you Surge.', cost: 120, kind: 'aura', v: 'radiant' }, { id: 'a_storm', name: 'Aura: Stormborn', desc: 'Violet lightning when you Surge.', cost: 120, kind: 'aura', v: 'storm' }, { id: 'a_shadow', name: 'Aura: Nightborn', desc: 'Black fire when you Surge.', cost: 120, kind: 'aura', v: 'shadow' },
  ...([['u_fire', 'Emberborn', 'Sparks and a rising heat when you Surge.', 'fire'], ['u_frost', 'Rimeborn', 'Frost runs along the ground when you Surge.', 'frost'], ['u_wind', 'Galeborn', 'A pale, turning wind when you Surge.', 'wind'], ['u_stone', 'Stoneborn', 'The ground takes your side when you Surge.', 'stone'], ['u_venom', 'Thornborn', 'Green and patient, when you Surge.', 'venom']] as const).map(([id, n, desc, v]): StoreEntry => ({ id, name: `Aura: ${n}`, desc, cost: 0, kind: 'aura', v, cash: true })),
  ...OUTFITS.map((o): StoreEntry => ({ id: o.id, name: o.name, desc: o.desc, cost: 0, kind: 'outfit', v: o.look, cash: true })),
];
/** One thing that is worn, whichever shop it came from. */
export const WORN = Object.fromEntries([...STORE, ...GARBS.map((q): StoreEntry => ({ id: q.id, name: `${q.cut.name}, ${q.dye.name}`, desc: q.cut.desc, cost: q.cost, kind: 'outfit', v: q.look, gold: true }))].map(e => [e.id, e])) as Record<string, StoreEntry>;

/** The pieces of a bought set, made for one hero. */
export function armsFor(id: string, lv: number, wt: WeaponType): Gear[] { const a = ARM[id]; return (['weapon', 'hands', 'charm'] as const).map(slot => ({ uid: nextUid(), slot, ...(slot === 'weapon' ? { wt } : {}), name: a[slot], ilv: lv, rar: 4, el: a.el, mods: { ...a.mods[slot] }, up: 0, lore: a.desc, set: id })); }
export const statOf = (m: ModKey) => m as Stat;
