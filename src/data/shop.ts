import GOODS from '../../till/goods.js';
import { ARMS } from './arms';
import { OUTFITS } from './outfits';
import { PASSIVE_LV, PREMIUM } from './passives';
import { PREMSKILLS } from './skills';

/**
 * Where the payment service answers, for example `https://warrior-legacy-till.someone.workers.dev`. While this is empty nothing can be bought:
 * the shop shows what it has, and lets people try things on. How to open it is described in till/README.md.
 */
export const TILL: string = import.meta.env.VITE_TILL ?? '';

export type Shelf = 'fits' | 'arms' | 'skill' | 'mind' | 'goods' | 'gilt' | 'packs';
/** One thing that is sold for real money. `items` and `gilt` are handed over once, to one legacy. `own` lasts, and counts for every legacy on the device. */
export interface Good { id: string; shelf: Shelf; name: string; desc: string; cents: number; items?: [string, number][]; gilt?: number; own?: string[] }
const S = (shelf: Shelf, id: string, name: string, desc: string, o: Pick<Good, 'items' | 'gilt' | 'own'>): Good => ({ id, shelf, name, desc, cents: GOODS[id][1], ...o });
export const SHOP: Good[] = [
  ...OUTFITS.map(o => S('fits', o.id, o.name, o.desc, { own: [o.id] })),
  ...ARMS.map(a => S('arms', a.id, a.name, a.desc, { own: [a.id] })),
  ...PREMIUM.map(p => S('skill', 'v_' + p.id, p.n, `${p.say}.`, { own: ['v_' + p.id] })), ...PREMSKILLS.map(k => S('skill', 't_' + k.id, k.name, k.desc, { own: ['t_' + k.id] })),
  S('mind', 'x_three', 'Keen Mind, 3 hours', 'Three vials. Each doubles experience for an hour of play, starting when you open it.', { items: [['keen', 3]] }),
  S('mind', 'x_twelve', 'Keen Mind, 12 hours', 'Twelve vials, for a long winter.', { items: [['keen', 12]] }),
  S('mind', 'x_forty', 'Keen Mind, 40 hours', 'Forty vials, and the crate they came in. The crate learns nothing.', { items: [['keen', 40]] }),
  S('mind', 'y_three', 'Sharp Mind, 3 hours', 'Three vials. Each triples experience for an hour of play. Twice the price of a Keen Mind, and it knows it.', { items: [['sharp', 3]] }),
  S('mind', 'y_twelve', 'Sharp Mind, 12 hours', 'Twelve vials. You’ll start correcting people.', { items: [['sharp', 12]] }),
  S('mind', 'y_forty', 'Sharp Mind, 40 hours', 'Forty vials. You’ll start correcting books.', { items: [['sharp', 40]] }),
  S('mind', 'z_three', 'Powerful Mind, 3 hours', 'Three vials. Each gives five times the experience for an hour of play. Twice the price of a Sharp Mind.', { items: [['power', 3]] }),
  S('mind', 'z_twelve', 'Powerful Mind, 12 hours', 'Twelve vials, in a box that asks you to sit down first.', { items: [['power', 12]] }),
  S('mind', 'z_forty', 'Powerful Mind, 40 hours', 'Forty vials. The glassblower would like to know what you’re planning.', { items: [['power', 40]] }),
  S('mind', 'x_drill', 'Company Drill, 10 hours', 'Ten whistles. Each has your companions learning twice as fast for an hour of play.', { items: [['drill', 10]] }),
  S('mind', 'x_seal', 'The Scholar’s Seal', 'A quarter more experience, for good, in every legacy on this device. It adds to a Keen Mind.', { own: ['seal'] }),
  S('goods', 'p_smith', 'Smith’s crate', 'Enough to take a good blade a fair way.', { items: [['ore', 40], ['silk', 4]] }),
  S('goods', 'p_forge', 'Master smith’s wagon', 'Enough to take a whole set past +10, if the smith is sober.', { items: [['ore', 160], ['silk', 20]] }),
  S('goods', 'p_silk', 'Bolt of Choir Silk', 'It hums in the crate. The carter asked for more money.', { items: [['silk', 60]] }),
  S('goods', 'p_field', 'Field surgeon’s chest', 'For people who intend to be hit.', { items: [['draught', 20], ['kidraught', 20], ['antidote', 10], ['feather', 4]] }),
  S('goods', 'p_camp', 'Quartermaster’s hamper', 'Stew, stones, and things that explode. Kept apart, one hopes.', { items: [['meal', 12], ['whetstone', 12], ['firepot', 20]] }),
  S('goods', 'p_grand', 'The whole supply train', 'Every crate there is, and the mule’s forgiveness.', { items: [['ore', 250], ['silk', 40], ['draught', 40], ['kidraught', 40], ['antidote', 20], ['feather', 10], ['meal', 15], ['whetstone', 15], ['firepot', 30]] }),
  S('gilt', 'g_100', '100 Gilt Threads', 'For the Gilt Store: gold, colours for the mark, auras.', { gilt: 100 }),
  S('gilt', 'g_550', '550 Gilt Threads', 'A tenth more for the money than the small purse.', { gilt: 550 }),
  S('gilt', 'g_1200', '1,200 Gilt Threads', 'A fifth more for the money than the small purse.', { gilt: 1200 }),
  S('gilt', 'g_2600', '2,600 Gilt Threads', 'Nearly a third more for the money than the small purse.', { gilt: 2600 }),
  S('gilt', 'u_fire', 'Aura: Emberborn', 'Sparks and a rising heat when you Surge.', { own: ['u_fire'] }), S('gilt', 'u_frost', 'Aura: Rimeborn', 'Frost runs along the ground when you Surge.', { own: ['u_frost'] }), S('gilt', 'u_wind', 'Aura: Galeborn', 'A pale, turning wind when you Surge.', { own: ['u_wind'] }), S('gilt', 'u_stone', 'Aura: Stoneborn', 'The ground takes your side when you Surge.', { own: ['u_stone'] }), S('gilt', 'u_venom', 'Aura: Thornborn', 'Green and patient, when you Surge.', { own: ['u_venom'] }),
  S('packs', 'k_start', 'Traveller’s bundle', 'The Lamplighter’s outfit, a smith’s crate, three hours of Keen Mind and some Gilt. Everything a Nobody needs to be mistaken for somebody.', { own: ['w_lantern'], items: [['keen', 3], ['ore', 40], ['silk', 4]], gilt: 150 }),
  S('packs', 'k_arms', 'The full armoury', 'All five sets of gear.', { own: ARMS.map(a => a.id) }),
  S('packs', 'k_robe', 'The full wardrobe', `All ${OUTFITS.length} outfits that are in the shop today.`, { own: OUTFITS.map(o => o.id) }),
  S('packs', 'k_pass', 'Everything That Nobody Is', `All ${PREMIUM.length} premium passives. They work from level ${PASSIVE_LV}, and every one of them can also be earned on Legend.`, { own: PREMIUM.map(p => 'v_' + p.id) }),
  S('packs', 'k_arts', 'The End of the Argument', `All ${PREMSKILLS.length} premium skills, two of every element. They can be used from level ${PASSIVE_LV}, and every one of them can also be earned on Legend.`, { own: PREMSKILLS.map(k => 't_' + k.id) }),
];
export const GOOD = Object.fromEntries(SHOP.map(g => [g.id, g])) as Record<string, Good>;
export const price = (cents: number) => `$${(cents / 100).toFixed(2)}`;
/** What the contents of a bundle cost one at a time, as far as they are sold that way. */
export const apart = (g: Good) => (g.own ?? []).reduce((n, id) => n + (GOOD[id]?.cents ?? 0), 0);
