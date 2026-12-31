/** Regions, settlements, roads and points of interest. +Z is south; the Loom stands at the far north. */
export interface Region {
  id: string; name: string; sub: string; x: number; z: number; lv: [number, number];
  base: number; amp: number; ridge: number;
  ground: [number, number]; cliff: number; path: number; grass: number; grassCol: [number, number];
  fog: number; fogD: number; sky: [number, number]; weather: 'motes' | 'spores' | 'ash' | 'leaves' | 'snow' | 'rain' | 'threads';
  trees: [string, number][]; mobs: string[]; elite: string; music: number;
}
export const REGIONS: Region[] = [
  { id: 'green', name: 'The Greenmarch', sub: 'Where the old war was ploughed under', x: 0, z: 590, lv: [1, 60], base: 9, amp: 26, ridge: 6,
    ground: [0x6f8a45, 0x8b9a50], cliff: 0x8a8170, path: 0xa88e66, grass: 1, grassCol: [0x4f7436, 0xa9b65c],
    fog: 0xc9cfb8, fogD: 0.0021, sky: [0x4d86b5, 0xe8dcb4], weather: 'motes', trees: [['oak', 5], ['birch', 2], ['rock', 2], ['ruin', 0.3]],
    mobs: ['hound', 'thrall', 'bandit', 'tuskback', 'hollow_archer', 'bandit_archer'], elite: 'hollow_knight', music: 0 },
  { id: 'fen', name: 'The Weeping Fen', sub: 'Nothing here stays buried', x: -640, z: 360, lv: [60, 150], base: 2.6, amp: 7, ridge: 0,
    ground: [0x4c5b3a, 0x5f5a3e], cliff: 0x5a5646, path: 0x7a6a4c, grass: 0.8, grassCol: [0x3d5a3f, 0x8a9a58],
    fog: 0x8fa58c, fogD: 0.0046, sky: [0x55756b, 0xb7c49a], weather: 'spores', trees: [['willow', 4], ['shroom', 2.2], ['dead', 2], ['rock', 0.6]],
    mobs: ['lurker', 'bogling', 'mire_shaman', 'drowned', 'fen_wisp'], elite: 'bog_golem', music: 1 },
  { id: 'cinder', name: 'The Cinder Reach', sub: 'The clan of the Kiln keeps its fires', x: 650, z: 300, lv: [140, 280], base: 9, amp: 26, ridge: 30,
    ground: [0x5b4a44, 0x7c4f3b], cliff: 0x3a3032, path: 0x8d6a55, grass: 0.12, grassCol: [0x6b4634, 0xc77a3c],
    fog: 0xc98d6c, fogD: 0.0034, sky: [0x6d4a55, 0xf0a070], weather: 'ash', trees: [['charred', 4], ['basalt', 3], ['rock', 2]],
    mobs: ['ashwolf', 'cinder_imp', 'kiln_raider', 'magma_wisp', 'ember_golem'], elite: 'ember_golem', music: 2 },
  { id: 'iron', name: 'The Iron Vale', sub: 'Heartland of the Concord', x: 0, z: 30, lv: [260, 420], base: 16, amp: 20, ridge: 8,
    ground: [0xa08a4a, 0xb49a55], cliff: 0x8b8478, path: 0xb9a888, grass: 1, grassCol: [0x9a7f35, 0xe0c069],
    fog: 0xdccfae, fogD: 0.0021, sky: [0x5b7fa6, 0xf0d9a4], weather: 'leaves', trees: [['autumn', 5], ['birch', 2], ['ruin', 0.8], ['rock', 1]],
    mobs: ['concord', 'lancer', 'concord_archer', 'warhound', 'battlemage'], elite: 'concord_champion', music: 3 },
  { id: 'frost', name: 'Frostveil', sub: 'The Tidebound stopped the sea here, and themselves', x: -590, z: -400, lv: [400, 580], base: 24, amp: 32, ridge: 44,
    ground: [0xdde6ec, 0xc6d5e0], cliff: 0x74808f, path: 0xb2bcc6, grass: 0.1, grassCol: [0x9fb4c0, 0xe8f0f4],
    fog: 0xc9d8e4, fogD: 0.0036, sky: [0x6e90b4, 0xe2ecf2], weather: 'snow', trees: [['pine', 6], ['icespire', 1.4], ['rock', 1.2]],
    mobs: ['frost_wight', 'ice_stalker', 'rime_archer', 'frost_wisp', 'rime_golem'], elite: 'rime_golem', music: 4 },
  { id: 'storm', name: 'The Stormspine', sub: 'Monasteries built to be struck by lightning', x: 600, z: -400, lv: [560, 760], base: 34, amp: 26, ridge: 78,
    ground: [0x5d6a68, 0x76807a], cliff: 0x4a4f5c, path: 0x9a968c, grass: 0.5, grassCol: [0x4b6660, 0x93a58e],
    fog: 0x7d8798, fogD: 0.0040, sky: [0x3d4a66, 0x9aa6b4], weather: 'rain', trees: [['pine', 3], ['basalt', 2], ['ruin', 1], ['rock', 3]],
    mobs: ['storm_adept', 'gargoyle', 'thunder_wisp', 'galewolf', 'storm_lancer'], elite: 'gargoyle', music: 5 },
  { id: 'loom', name: 'The Loom', sub: 'Where the first thread was pulled', x: 0, z: -700, lv: [760, 999], base: 40, amp: 12, ridge: 4,
    ground: [0x8c7f86, 0xa8949a], cliff: 0x5d4f5c, path: 0xd0bfc0, grass: 0.35, grassCol: [0x7a4a50, 0xd98a80],
    fog: 0xd2b4b4, fogD: 0.0030, sky: [0x6a5478, 0xf0c4b4], weather: 'threads', trees: [['threadtree', 4], ['ruin', 2], ['rock', 0.6]],
    mobs: ['threadwraith', 'loom_sentinel', 'echo_blade', 'echo_archer', 'loom_wisp'], elite: 'loom_sentinel', music: 6 },
];
export const REGION = Object.fromEntries(REGIONS.map(r => [r.id, r])) as Record<string, Region>;

export type PoiKind = 'village' | 'waystone' | 'dungeon' | 'camp' | 'boss' | 'site' | 'lore' | 'chest';
export interface Poi { id: string; name: string; kind: PoiKind; x: number; z: number; r: number; flat?: number; hidden?: boolean; data?: any }
export const POIS: Poi[] = [
  // The Greenmarch
  { id: 'hollowmere', name: 'Hollowmere', kind: 'village', x: 0, z: 690, r: 62, flat: 46, data: { style: 'farm', houses: 8 } },
  { id: 'marrowgate', name: 'Marrowgate', kind: 'village', x: 60, z: 370, r: 84, flat: 66, data: { style: 'town', houses: 15 } },
  { id: 'shieldfield', name: 'The Broken Shields', kind: 'site', x: -120, z: 610, r: 38, flat: 24 },
  { id: 'forgotten', name: 'The Forgotten Hollow', kind: 'dungeon', x: -128, z: 606, r: 6, hidden: true, data: { theme: 'crypt', rooms: 6, lv: 4, story: true } },
  { id: 'sunkenkeep', name: 'The Sunken Keep', kind: 'dungeon', x: 236, z: 520, r: 30, flat: 22, data: { theme: 'keep', rooms: 9, lv: 44, story: true } },
  { id: 'weepwell', name: 'The Weeping Well', kind: 'dungeon', x: 168, z: 706, r: 12, flat: 8, hidden: true, data: { theme: 'cave', rooms: 7, lv: 22 } },
  { id: 'rooks', name: "Rook's Rest", kind: 'camp', x: 122, z: 556, r: 24, flat: 18, data: { mob: ['bandit', 'bandit_archer', 'bandit'], n: 6 } },
  { id: 'deserters', name: "Gallows Copse", kind: 'camp', x: -112, z: 452, r: 24, flat: 18, data: { mob: ['bandit', 'bandit_archer'], n: 7 } },
  { id: 'tuskfather', name: 'Tuskfather Hollow', kind: 'boss', x: -226, z: 700, r: 30, flat: 22, data: { boss: 'tuskfather', lv: 38 } },
  { id: 'ws_hollowmere', name: 'Hollowmere Waystone', kind: 'waystone', x: 22, z: 652, r: 5 },
  { id: 'ws_marrow', name: 'Marrowgate Waystone', kind: 'waystone', x: 62, z: 428, r: 5 },
  { id: 'ws_shields', name: 'Broken Shields Waystone', kind: 'waystone', x: -86, z: 578, r: 5 },
  { id: 'ws_keep', name: 'Keep Road Waystone', kind: 'waystone', x: 196, z: 490, r: 5 },
  // The Weeping Fen
  { id: 'stiltmarsh', name: 'Stiltmarsh', kind: 'village', x: -470, z: 420, r: 50, flat: 36, data: { style: 'fen', houses: 7 } },
  { id: 'drownedchapel', name: 'The Drowned Chapel', kind: 'dungeon', x: -760, z: 300, r: 18, flat: 13, hidden: true, data: { theme: 'fen', rooms: 9, lv: 110 } },
  { id: 'miremother', name: "Mire Mother's Bed", kind: 'boss', x: -690, z: 520, r: 32, flat: 24, data: { boss: 'miremother', lv: 145 } },
  { id: 'witchring', name: 'Hagstone Ring', kind: 'camp', x: -590, z: 260, r: 24, flat: 18, data: { mob: ['bogling', 'mire_shaman', 'bogling'], n: 7 } },
  { id: 'ws_stilt', name: 'Stiltmarsh Waystone', kind: 'waystone', x: -432, z: 404, r: 5 },
  { id: 'ws_fen', name: 'Deep Fen Waystone', kind: 'waystone', x: -668, z: 384, r: 5 },
  // The Cinder Reach
  { id: 'kilnrest', name: 'Kilnrest', kind: 'village', x: 500, z: 372, r: 54, flat: 40, data: { style: 'kiln', houses: 8 } },
  { id: 'slagforge', name: 'The Slag Forge', kind: 'dungeon', x: 790, z: 230, r: 18, flat: 13, hidden: true, data: { theme: 'ember', rooms: 10, lv: 220 } },
  { id: 'slagheart', name: 'Slagheart Caldera', kind: 'boss', x: 700, z: 440, r: 34, flat: 26, data: { boss: 'slagheart', lv: 270 } },
  { id: 'raiders', name: 'Clinker Camp', kind: 'camp', x: 610, z: 240, r: 24, flat: 18, data: { mob: ['kiln_raider', 'cinder_imp', 'kiln_raider'], n: 7 } },
  { id: 'ws_kiln', name: 'Kilnrest Waystone', kind: 'waystone', x: 462, z: 352, r: 5 },
  { id: 'ws_ash', name: 'Ashfall Waystone', kind: 'waystone', x: 700, z: 320, r: 5 },
  // The Iron Vale
  { id: 'ironhold', name: 'Ironhold Outer Ward', kind: 'village', x: 0, z: -60, r: 86, flat: 68, data: { style: 'iron', houses: 14 } },
  { id: 'granary', name: 'The Sealed Granary', kind: 'dungeon', x: 210, z: 90, r: 14, flat: 10, hidden: true, data: { theme: 'keep', rooms: 10, lv: 350 } },
  { id: 'warcamp', name: 'Concord Muster', kind: 'camp', x: -180, z: 60, r: 30, flat: 24, data: { mob: ['concord', 'lancer', 'concord_archer'], n: 9 } },
  { id: 'colossus', name: 'Field of the Colossus', kind: 'boss', x: 170, z: -40, r: 34, flat: 28, data: { boss: 'colossus', lv: 410 } },
  { id: 'ws_iron', name: 'Iron Vale Waystone', kind: 'waystone', x: 8, z: 150, r: 5 },
  { id: 'ws_hold', name: 'Ironhold Waystone', kind: 'waystone', x: 26, z: 38, r: 5 },
  // Frostveil
  { id: 'veilhold', name: 'Veilhold', kind: 'village', x: -470, z: -260, r: 52, flat: 38, data: { style: 'frost', houses: 7 } },
  { id: 'glasstomb', name: 'The Glass Tomb', kind: 'dungeon', x: -760, z: -470, r: 18, flat: 13, hidden: true, data: { theme: 'ice', rooms: 11, lv: 520 } },
  { id: 'whitehunger', name: 'Den of the White Hunger', kind: 'boss', x: -560, z: -560, r: 34, flat: 26, data: { boss: 'whitehunger', lv: 570 } },
  { id: 'rimecamp', name: 'Stillwater Watch', kind: 'camp', x: -640, z: -320, r: 24, flat: 18, data: { mob: ['frost_wight', 'rime_archer'], n: 7 } },
  { id: 'ws_veil', name: 'Veilhold Waystone', kind: 'waystone', x: -436, z: -236, r: 5 },
  { id: 'ws_glass', name: 'Glass Shore Waystone', kind: 'waystone', x: -668, z: -430, r: 5 },
  // The Stormspine
  { id: 'highperch', name: 'Highperch', kind: 'village', x: 470, z: -250, r: 52, flat: 38, data: { style: 'storm', houses: 7 } },
  { id: 'thunderhall', name: 'The Hall of Struck Bells', kind: 'dungeon', x: 760, z: -480, r: 18, flat: 13, hidden: true, data: { theme: 'storm', rooms: 11, lv: 690 } },
  { id: 'skarn', name: "Skarn's Eyrie", kind: 'boss', x: 590, z: -580, r: 36, flat: 28, data: { boss: 'skarn', lv: 750 } },
  { id: 'adepts', name: 'The Broken Dojo', kind: 'camp', x: 640, z: -320, r: 24, flat: 18, data: { mob: ['storm_adept', 'storm_lancer'], n: 7 } },
  { id: 'ws_perch', name: 'Highperch Waystone', kind: 'waystone', x: 436, z: -226, r: 5 },
  { id: 'ws_spine', name: 'Spine Waystone', kind: 'waystone', x: 690, z: -400, r: 5 },
  // The Loom
  { id: 'loomspire', name: 'The Loom', kind: 'site', x: 0, z: -770, r: 80, flat: 60 },
  { id: 'ws_loom', name: 'Threadfall Waystone', kind: 'waystone', x: 0, z: -610, r: 5 },
];
export const POI = Object.fromEntries(POIS.map(p => [p.id, p])) as Record<string, Poi>;

/** Small places that no map marks. The ground is levelled under those that have a `flat`. */
export interface Sight { id: string; kind: 'house' | 'treehouse' | 'hole' | 'garden' | 'bowl'; x: number; z: number; a: number; flat?: number; style?: string }
export const SIGHTS: Sight[] = [
  { id: 'resthouse', kind: 'house', x: 176, z: 470, a: 0.9, flat: 9, style: 'farm' }, { id: 'schoolroom', kind: 'house', x: -300, z: 130, a: 1.5, flat: 11, style: 'iron' }, { id: 'bigtree', kind: 'treehouse', x: -176, z: 446, a: 0.8, flat: 5 },
  { id: 'rope', kind: 'hole', x: -690, z: -400, a: 0.4, flat: 6 }, { id: 'bighole', kind: 'hole', x: -552, z: -574, a: 2.2 }, { id: 'readinghole', kind: 'hole', x: -726, z: -372, a: 1.2, flat: 6 }, { id: 'pettifer', kind: 'garden', x: -612, z: 222, a: 0.6, flat: 7 }, { id: 'font', kind: 'bowl', x: -756, z: 318, a: 0 }
];
/** Where the companions who went away for good have ended up: who, the nearest place with a name, where they stand and which way they face. */
export const HIDDEN: [string, string, number, number, number][] = [['brannoc', 'sunkenkeep', 181, 477, 0.9], ['sera', 'deserters', -172, 450.5, 0.8], ['isolde', 'witchring', -611, 225, 0.6], ['corvane', 'warcamp', -293, 131, 1.5], ['eskil', 'glasstomb', -724.4, -370.4, 1.2]];

export const ROADS: [number, number][][] = [
  [[0, 690], [18, 600], [60, 510], [62, 430], [60, 370], [40, 270], [10, 160], [0, 60], [0, -60]],
  [[0, 690], [-50, 640], [-110, 606]],
  [[62, 430], [130, 470], [200, 494], [236, 520]],
  [[60, 370], [-60, 372], [-190, 400], [-320, 396], [-430, 408], [-470, 420], [-580, 400], [-668, 384], [-760, 300]],
  [[60, 370], [180, 372], [310, 344], [420, 352], [500, 372], [610, 340], [700, 320], [790, 230]],
  [[0, -60], [-140, -110], [-290, -190], [-420, -230], [-470, -260], [-580, -340], [-668, -430], [-760, -470]],
  [[0, -60], [140, -110], [290, -180], [420, -220], [470, -250], [590, -330], [690, -400], [760, -480]],
  [[0, -60], [0, -220], [-20, -380], [0, -520], [0, -610], [0, -770]],
];
