import type { Look } from '../engine/rig';
import type { Wear } from '../engine/attire';

/**
 * Ordinary clothes, sold for gold by a tailor in every town. A cut is a set of garments with its own outline; a town's dyes are the four colourways everything there comes in.
 * Like every outfit they are only ever a look. Colours inside a cut are numbers from 0 to 3, which stand for the four colours of a dye; anything larger is a colour of its own.
 */
type Piece = [string, number, number?, number?];
export interface Cut { id: string; town: string; name: string; /** What it is made of, in a few words. */ has: string; desc: string; on?: Pick<Look, 'robe' | 'bare' | 'sleeve' | 'armor'>; /** Which colour the cape is, if there is one. */ cape?: number; wear: { hat?: Piece; neck?: Piece; back?: Piece; hem?: Piece } }
/** Cloth, underneath, the piece on top, and its trim. */
export interface Dye { name: string; c: [number, number, number, number] }

const WOOD = 0x8a5f38, LEATHER = 0x6a4428, BRASS = 0xd8a848, CREAM = 0xf2e8d4, IRON = 0x9298a4;
const C = (town: string, L: [string, string, string, string, Cut['wear'], Cut['on']?, number?][]): Cut[] => L.map(([id, name, has, desc, wear, on, cape]) => ({ id, town, name, has, desc, wear, on, cape }));

export const CUTS: Cut[] = [
  ...C('hollowmere', [
    ['field', 'Field Hand', 'Straw hat, braces, rolled sleeves', 'For people who know what time the sun gets up.', { hat: ['straw', 0xe0bf70, 3], neck: ['braces', LEATHER, BRASS] }, { sleeve: 1 }],
    ['dairy', 'Dairy Morning', 'Bonnet, kerchief, a long apron', 'The cow approves of it. The cow is hard to please.', { hat: ['bonnet', CREAM, 2], neck: ['kerch', 2, CREAM], hem: ['apron', CREAM, 2] }, { sleeve: 1 }],
    ['shep', 'Shepherd’s Winter', 'Fleece waistcoat, woollen wrap, a satchel', 'Warm, and it smells only slightly of the last owner, who was a sheep.', { hat: ['beanie', 2, 3], neck: ['fleece', CREAM, 3], back: ['satchel', LEATHER, BRASS], hem: ['wrap', 2, 3] }],
    ['fair', 'Fair Day', 'A wreath of flowers, a full skirt, a sash', 'Three dances, two pies and one regret, on average.', { hat: ['flowers', 3, 0x5a8a3c], neck: ['sash', 3, 2], hem: ['skirt', 2, 3] }, { sleeve: 1 }],
    ['mill', 'The Miller’s Other Smock', 'Flat cap, a wide smock', 'The first one is under the flour somewhere.', { hat: ['cap', 2, 3], hem: ['smock', 2, 3] }],
    ['gran', 'Grandmother’s Shawl', 'Kerchief, a fringed shawl, a dress to the ankles', 'Whoever wears it is asked for advice within the hour.', { hat: ['kerchief', 2, 3], neck: ['shawl', 2, 3] }, { robe: true }],
    ['mark', 'Market Basket', 'A full basket on the back, a waistcoat', 'The apples on top are good. That is how it is done.', { neck: ['vest', 2, 3], back: ['basket', 0xb88a50, WOOD], hem: ['pouches', LEATHER, 3] }, { sleeve: 1 }],
    ['wedd', 'Somebody Else’s Wedding', 'Lace cravat, long tails, a feathered hat', 'You were invited. Probably. Nobody has asked yet.', { hat: ['felt', 1, 3], neck: ['cravat', CREAM, 3], hem: ['swallow', 0, 3] }],
  ]),
  ...C('marrowgate', [
    ['clerk', 'Third Clerk', 'Beret, cravat, a good long coat', 'There are two other clerks. They have better hats.', { hat: ['beret', 2, 3], neck: ['cravat', CREAM, 2], hem: ['coat', 0, 2] }],
    ['news', 'News from the Corner', 'Peaked cap, braces, a bag of papers', 'Most of it is true by the evening edition.', { hat: ['cap', 2, 1], neck: ['braces', 3, BRASS], back: ['satchel', LEATHER, CREAM] }, { sleeve: 1 }],
    ['prom', 'The Long Promenade', 'Wide felt hat, a short cape, tiers of ruffles', 'It takes an hour to walk forty paces in it, if it is done properly.', { hat: ['felt', 2, 3], neck: ['capelet', 2, 3], hem: ['ruffles', 0, 3] }],
    ['stud', 'Unpaid Scholar', 'A stack of books on a strap, a thick cowl', 'Has read all of them. Has understood the blue one.', { neck: ['cowl', 2, 3], back: ['books', 2, CREAM], hem: ['coat', 1, 3] }],
    ['busk', 'Busker’s Licence', 'A lute, a sash, a headband', 'The licence expired. The song did not.', { hat: ['band', 3, 2], neck: ['sash', 2, 3], back: ['lute', 0xc88a48, WOOD], hem: ['pouches', LEATHER, 3] }, { sleeve: 1 }],
    ['cafe', 'Table by the Window', 'A buttoned waistcoat, a long apron', 'You will be served when you have been ignored sufficiently.', { neck: ['vest', 2, 3], hem: ['apron', CREAM, 2] }],
    ['gala', 'Gala at the Exchange', 'A cape, a ruff, tails', 'Everybody there owes money to everybody else there.', { neck: ['ruff', CREAM, 2], hem: ['swallow', 0, 3] }, undefined, 2],
    ['cour', 'Roof Courier', 'Short jacket, goggles, a belt of pouches', 'The streets are for letters that are not in a hurry.', { hat: ['goggles', BRASS, LEATHER], neck: ['jacket', 2, 3], hem: ['pouches', LEATHER, 3] }],
  ]),
  ...C('stiltmarsh', [
    ['angl', 'The Patient Angler', 'Fishing rod, wide hat, waistcoat', 'Here since Tuesday. Something nearly happened on Thursday.', { hat: ['felt', 2, 3], neck: ['vest', 2, 3], back: ['rod', WOOD, 3] }, { sleeve: 1 }],
    ['oils', 'Oilskins', 'A deep hood, a coat buttoned to the knee', 'The rain gives up first.', { neck: ['hood', 2, 3], hem: ['coat', 2, 3] }],
    ['nett', 'Netmender’s Sunday', 'Kerchief, strings of beads, a wrapped skirt', 'Every bead was inside a fish once. So was the kerchief.', { hat: ['kerchief', 2, 3], neck: ['beads', 3, 2], hem: ['wrap', 2, 3] }, { sleeve: 1 }],
    ['reed', 'Reedcutter', 'Straw hat, bare arms, a long sarong', 'You can tell a good one by the number of fingers.', { hat: ['straw', 0xc8b070, 2], hem: ['sarong', 2, 3] }, { sleeve: 0 }],
    ['ferr', 'Ferry Hand', 'Sailor’s collar, a knitted hat', 'The ferry goes when it is full. It has been nearly full for an hour.', { hat: ['beanie', 2, 3], neck: ['sailor', CREAM, 2] }],
    ['mudl', 'Mudlark', 'Headband, a bedroll, belts and pouches', 'The river loses things. This is a service.', { hat: ['band', 2, 3], back: ['bedroll', 2, 3], hem: ['pouches', LEATHER, 3] }, { sleeve: 0 }],
    ['hero', 'Heron Watcher', 'A wide poncho, a basket', 'The heron has started writing things down as well.', { neck: ['poncho', 2, 3], back: ['basket', 0x9a7a4a, WOOD] }],
    ['tide', 'Married at High Tide', 'Flowers, a fringed shawl, a long sarong', 'The guests come by boat and leave when the water does.', { hat: ['flowers', CREAM, 0x5a8a5a], neck: ['shawl', CREAM, 3], hem: ['sarong', 2, 3] }, { sleeve: 1 }],
  ]),
  ...C('kilnrest', [
    ['dune', 'Salt Road', 'A wound turban, a sash, a long open skirt', 'There is no salt and hardly a road. The name is from before.', { hat: ['turban', 2, 3], neck: ['sash', 3, 2], hem: ['long', 2, 3] }],
    ['veil', 'Noon Is for Sleeping', 'A veiled headwrap, a loose robe', 'Worn by everyone with any sense between eleven and four.', { hat: ['wrap', 2, 3] }, { robe: true }],
    ['pott', 'Potter’s Hands', 'Headband, a short apron, no sleeves', 'The cups are all slightly different. That is how you know they cost more.', { hat: ['band', 3, 2], hem: ['apron', 2, 3] }, { sleeve: 0 }],
    ['blow', 'Glassblower', 'Goggles, braces, a leather smock', 'Do not ask them anything in the middle of a breath.', { hat: ['goggles', BRASS, 1], neck: ['braces', LEATHER, 3], hem: ['smock', 2, 3] }, { sleeve: 0 }],
    ['embr', 'Ember Festival', 'Heavy beads, bare arms, a swinging skirt', 'Once a year they let all the fires out, and dance until they are lit again.', { hat: ['flowers', 3, 2], neck: ['beads', BRASS, 3], hem: ['skirt', 2, 3] }, { sleeve: 0 }],
    ['cara', 'Ninth Day of the Caravan', 'Poncho, turban, a bedroll', 'The camels have stopped speaking to anybody.', { hat: ['turban', CREAM, 3], neck: ['poncho', 2, 3], back: ['bedroll', 3, 1] }],
    ['spic', 'Spice Counter', 'A one-shouldered coat, a wrapped skirt', 'You will smell of cardamom until spring.', { neck: ['haori', 2, 3], hem: ['wrap', 3, 2] }, { sleeve: 1 }],
    ['ashr', 'Ash Season', 'A cowl up to the nose, a long coat, a satchel', 'It falls for a month. People wave to each other by shape.', { neck: ['cowl', 2, 3], back: ['satchel', LEATHER, BRASS], hem: ['long', 2, 3] }],
  ]),
  ...C('ironhold', [
    ['offd', 'Off Duty', 'Short jacket, beret', 'Strictly speaking the beret is still on duty.', { hat: ['beret', 2, 3], neck: ['jacket', 2, 3] }],
    ['anvl', 'Night Shift at the Anvil', 'Leather apron, braces, bare arms', 'Sleeves are a thing that happens to other people.', { neck: ['braces', LEATHER, IRON], hem: ['apron', LEATHER, 3] }, { bare: true, sleeve: 0 }],
    ['grea', 'Greatcoat, Second Hand', 'Peaked cap, a coat to the calf, a thick scarf', 'There was a letter in the pocket. You posted it.', { hat: ['cap', 1, 3], neck: ['scarf', 3, 2], hem: ['long', 0, 3] }],
    ['work', 'Clerk of the Works', 'Waistcoat, a strap of ledgers, a wide hat', 'The wall is two inches short. They have known since March.', { hat: ['felt', 1, 3], neck: ['vest', 2, 3], back: ['books', 3, CREAM] }],
    ['para', 'Parade Rest', 'A short cape, tails, a peaked cap', 'Designed to be looked at from a balcony.', { hat: ['cap', 2, BRASS], neck: ['capelet', 2, 3], hem: ['swallow', 0, 3] }],
    ['recr', 'New Recruit', 'A bedroll, a knitted hat, a leather harness', 'Everything in it is regulation apart from the biscuits.', { hat: ['beanie', 2, 3], back: ['bedroll', 2, 1], hem: ['pouches', LEATHER, IRON] }, { armor: 1 }],
    ['widw', 'The Colonel’s Widow', 'Bonnet, a dark shawl, a full skirt', 'Three colonels so far.', { hat: ['bonnet', 1, 3], neck: ['shawl', 1, 3], hem: ['skirt', 0, 3] }],
    ['cham', 'The Chamberlain’s Robe', 'A floor-length robe, a broad sash', 'It has keys sewn into it. Nobody remembers what for.', { neck: ['sash', 3, BRASS] }, { robe: true }, 2],
  ]),
  ...C('veilhold', [
    ['elkh', 'Elk Country', 'Fur hat, fleece, a heavy coat', 'The elk do not mind. They were asked in a loud voice.', { hat: ['furhat', 2, CREAM], neck: ['fleece', CREAM, 3], hem: ['coat', 2, 3] }],
    ['knit', 'The Whole Winter’s Knitting', 'Knitted hat, a cowl, a woollen skirt', 'It was going to be a sock.', { hat: ['beanie', 2, 3], neck: ['cowl', 2, 3], hem: ['skirt', 2, 3] }],
    ['tart', 'Clan Gathering', 'Beret, a sash over the shoulder, a kilt', 'The pattern says which family you are in and which one you are not speaking to.', { hat: ['beret', 1, 3], neck: ['sash', 2, 3], hem: ['kilt', 2, 3] }],
    ['icef', 'Hole in the Ice', 'Fur hat, a poncho, a fishing rod', 'You sit. You wait. You discover what you think about things.', { hat: ['furhat', 1, CREAM], neck: ['poncho', 2, 3], back: ['rod', WOOD, 3] }],
    ['fire', 'Nearest the Fire', 'A shawl, a loose smock', 'The seat is taken. It has been taken since October.', { neck: ['shawl', 2, 3], hem: ['smock', 2, 3] }],
    ['hunt', 'The Long Hunt', 'A hood, furs at the hip, a pack', 'They tell it better every year. The bear is now two bears.', { neck: ['hood', 2, CREAM], back: ['bedroll', 2, 3], hem: ['fur', 0x8a7a68, CREAM] }, { armor: 1 }],
    ['brew', 'Keeper of the Mead', 'Kerchief, fleece waistcoat, a long apron', 'The recipe is secret. The secret is honey.', { hat: ['kerchief', 2, 3], neck: ['fleece', CREAM, 2], hem: ['apron', CREAM, 2] }, { sleeve: 1 }],
    ['skal', 'The Skald’s Good Cloak', 'A cloak, a lute, a headband', 'Forty verses, and you are in the ninth, and it is not flattering.', { hat: ['band', 3, 2], back: ['lute', 0x9a6a3a, WOOD] }, undefined, 2],
  ]),
  ...C('highperch', [
    ['kite', 'Kiteseller', 'Goggles, a one-shouldered coat, a wide bow at the back', 'If you let go of it, it is no longer covered.', { hat: ['goggles', BRASS, LEATHER], neck: ['haori', 2, 3], back: ['obi', 3, 2] }],
    ['deck', 'All Hands', 'Sailor’s collar, tiers of ruffles, a beret', 'The nearest sea is nine days away. It is about the principle.', { hat: ['beret', 2, 3], neck: ['sailor', CREAM, 2], hem: ['ruffles', 2, CREAM] }, { sleeve: 1 }],
    ['temp', 'Thunder Garden', 'A one-shouldered coat, a long wrapped skirt', 'For sitting very still on a metal roof. They are a brave people.', { neck: ['haori', 2, 3], hem: ['sarong', 2, 3] }],
    ['gust', 'Dressed for the Gust', 'A scarf with long tails, a knitted hat, a flying coat', 'Hold on to something. Not that.', { hat: ['beanie', 3, 2], neck: ['scarf', 3, 2], hem: ['swallow', 2, 3] }],
    ['rope', 'Rope and Harness', 'Headband, braces, a belt of hooks', 'Rule one is to check the knot. There was no need for a rule two.', { hat: ['band', 3, 2], neck: ['braces', LEATHER, BRASS], hem: ['pouches', LEATHER, BRASS] }, { sleeve: 0 }],
    ['sign', 'Signaller', 'Peaked cap, sailor’s collar, a strap of code books', 'Both flags up means danger. So does one flag. So does no flag.', { hat: ['cap', 2, 3], neck: ['sailor', 3, 2], back: ['books', 2, CREAM] }],
    ['fest', 'Festival of Kites', 'Flowers, a broad bow, a wrapped skirt', 'Every child brings one. The sky gives about half of them back.', { hat: ['flowers', 3, 0x5a8a5a], back: ['obi', 2, 3], hem: ['wrap', 2, 3] }, { sleeve: 1 }],
    ['ball', 'The Balloonist’s Regret', 'A feathered hat, a short jacket, a split coat', 'Went up in the morning. Came down in another country, and in June.', { hat: ['felt', 2, 3], neck: ['jacket', 2, 3], hem: ['long', 0, 3] }],
  ]),
];

/** The colourways of each town: what grows there, what is dug up there, and what people there think is smart. */
export const DYES: Record<string, Dye[]> = {
  hollowmere: [{ name: 'Barley', c: [0xd0a860, 0x5a4630, 0x9a5a34, 0xf0e0b8] }, { name: 'Cornflower', c: [0x5a7ab0, 0x4a3c30, 0x34507c, 0xf0e6d0] }, { name: 'Poppy', c: [0xc8442c, 0x4a3a34, 0x8a2a24, 0xf0d8a8] }, { name: 'Pasture', c: [0x7a9a50, 0x4e4032, 0x4a6a34, 0xe8dcae] }],
  marrowgate: [{ name: 'Ink', c: [0x2e3a5a, 0x22242e, 0x4a5a8a, 0xd8b868] }, { name: 'Claret', c: [0x7a2038, 0x2c2228, 0x9a3a4c, 0xe8c890] }, { name: 'Brick', c: [0xb0583a, 0x3c3030, 0x7a3a2c, 0xe8d8c0] }, { name: 'Pigeon', c: [0x8a90a0, 0x3a3c46, 0x5c6274, 0xe8b0a0] }],
  stiltmarsh: [{ name: 'Reed', c: [0x8a9a58, 0x3e4432, 0x5c6c38, 0xe0d098] }, { name: 'Eel', c: [0x3a5458, 0x24302f, 0x2a3c44, 0x9ac0a8] }, { name: 'Lily', c: [0xe8dce4, 0x4a5a50, 0xb05a84, 0xf4e0a0] }, { name: 'Kingfisher', c: [0x1f7a9a, 0x2c3a40, 0x1c5a7a, 0xf09040] }],
  kilnrest: [{ name: 'Terracotta', c: [0xc8683c, 0x5a3424, 0x8a3c24, 0xf0d0a0] }, { name: 'Saffron', c: [0xe8a82c, 0x6a3a20, 0xc8641c, 0xfff0c8] }, { name: 'Turquoise', c: [0x2a9a98, 0x4a3428, 0x1c6c74, 0xf0c060] }, { name: 'Bleached Bone', c: [0xf0e4cc, 0x7a6044, 0xd0b48a, 0xb8442c] }],
  ironhold: [{ name: 'Regimental', c: [0x3c5478, 0x23283a, 0x2c3c5c, 0xd8b050] }, { name: 'Rust', c: [0x8a4a2c, 0x332a28, 0x6a3420, 0xc8a078] }, { name: 'Gunmetal', c: [0x5c626c, 0x26282e, 0x3c4048, 0xc83a34] }, { name: 'Moss on Stone', c: [0x5a6a4a, 0x2e3028, 0x3e4c34, 0xc8c0a0] }],
  veilhold: [{ name: 'Snowmelt', c: [0xa8c4d8, 0x3c4a5c, 0x4a74a0, 0xf6f6f2] }, { name: 'Lingonberry', c: [0xb02a44, 0x34303a, 0x7a1c34, 0xf4ece0] }, { name: 'Spruce', c: [0x2c6450, 0x2a2c2c, 0x1e4a3c, 0xe0b868] }, { name: 'First Night', c: [0x4a3c78, 0x26243a, 0x342a5c, 0xa8e0d0] }],
  highperch: [{ name: 'Storm Light', c: [0x6a5aa8, 0x2c2c44, 0x4a3c84, 0xf0e070] }, { name: 'Sunrise', c: [0xf08a6a, 0x5a3a4a, 0xd84a5c, 0xffe0a8] }, { name: 'Open Sky', c: [0x6ab4e0, 0x34486a, 0x3478b8, 0xffffff] }, { name: 'Copper Roof', c: [0x5aa88a, 0x4a3628, 0xb8683c, 0xf0dcb0] }],
};
export const TOWNS = Object.keys(DYES);

/** What a cut looks like in a dye. */
export function cutLook(q: Cut, d: Dye): Partial<Look> {
  const c = (n?: number) => (n === undefined ? undefined : n < 4 ? d.c[n] : n), wear = Object.fromEntries(Object.entries(q.wear).map(([k, p]) => [k, [p[0], ...p.slice(1).map(n => c(n as number))]])) as unknown as Wear;
  return { cloth: d.c[0], cloth2: d.c[1], metal: BRASS, armor: 0, ...q.on, ...(q.cape === undefined ? {} : { cape: c(q.cape) }), wear };
}

/** What each tailor has: the town's own eight cuts, and four that have travelled from elsewhere, all in the town's own dyes. */
const AWAY = (i: number) => [1, 2, 4, 5].map((n, k) => CUTS[((i + n) % TOWNS.length) * 8 + ((i * 3 + k * 2 + n) % 8)]);
/** What a cut costs in a town. Smarter towns charge more, and every garment adds to it. */
const PRICE = [60, 160, 320, 560, 900, 1300, 1800];
export interface Garb { id: string; town: string; cut: Cut; dye: Dye; cost: number; look: Partial<Look> }
export const GARBS: Garb[] = TOWNS.flatMap((town, i) => [...CUTS.filter(q => q.town === town), ...AWAY(i)].flatMap(cut => DYES[town].map((dye, n) => ({ id: `c_${cut.id}_${town[0]}${town[2]}${n}`, town, cut, dye, cost: Math.round((PRICE[i] * (0.7 + 0.2 * Object.keys(cut.wear).length)) / 5) * 5, look: cutLook(cut, dye) }))));
export const GARB = Object.fromEntries(GARBS.map(q => [q.id, q])) as Record<string, Garb>;
