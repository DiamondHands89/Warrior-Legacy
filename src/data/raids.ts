/** What makes a raid more than a large number of blows. */
export type Trick = 'twins' | 'feed' | 'vents' | 'anchors' | 'calls' | 'fuel';
export interface RaidDef { id: string; n: string; kind: 'boss' | 'dungeon'; /** One dry sentence for the menu. */ d: string; /** What everybody ought to know before it starts. */ how: string; trick: Trick; boss: string[]; place: string; /** Rooms, for the ones that are a dungeon. */ rooms?: number; mobs?: string[]; strong?: string; /** Health and strength next to the other raids, from many tries by four heroes the computer moved. */ hp: number; hit: number }
export const RAIDS: RaidDef[] = [
  { id: 'hunger', n: 'Old Hunger', kind: 'boss', d: 'It doesn’t chase anybody. It waits for somebody to trip.', how: 'While one of you is down, it feeds, heals and hits harder. Get them up quickly.', trick: 'feed', boss: ['raid_hunger'], place: 'fen', hp: 1.3, hit: 1.8 },
  { id: 'bells', n: 'The Twinned Bell', kind: 'boss', d: 'Two bells that have only ever agreed on one thing, which is each other.', how: 'Silence one, and the other rings it awake again. Both have to fall within a few seconds of each other.', trick: 'twins', boss: ['raid_high', 'raid_low'], place: 'storm', hp: 0.95, hit: 0.75 },
  { id: 'kilnwright', n: 'The Kilnwright', kind: 'boss', d: 'It builds fires for a living, and it takes its work home.', how: 'Three times it opens its vents. Break every one of them before the floor goes up.', trick: 'vents', boss: ['raid_kilnwright'], place: 'ember', hp: 0.95, hit: 1 },
  { id: 'stair', n: 'The Long Stair', kind: 'dungeon', d: 'It goes down for as long as you do.', how: 'Seven rooms, then what waits on the last landing. When it calls for help, deal with the help first.', trick: 'calls', boss: ['raid_keeper'], place: 'keep', rooms: 9, mobs: ['thrall', 'hollow_archer', 'thrall', 'drowned'], strong: 'hollow_knight', hp: 1.7, hit: 1.5 },
  { id: 'knot', n: 'The Knot', kind: 'boss', d: 'Everybody agrees that it should be untied, and nobody has brought scissors.', how: 'Nothing hurts it while its anchors hold. Cut them all, then make the most of it.', trick: 'anchors', boss: ['raid_knot'], place: 'keep', hp: 1.1, hit: 1.4 },
  { id: 'underkiln', n: 'Underkiln', kind: 'dungeon', d: 'The part of the kiln that does all the work and gets none of the thanks.', how: 'Seven rooms, then Old Bellows. Stop the carriers before they bring it more coal.', trick: 'fuel', boss: ['raid_bellows'], place: 'ember', rooms: 9, mobs: ['cinder_imp', 'kiln_raider', 'ashwolf', 'magma_wisp'], strong: 'ember_golem', hp: 1.6, hit: 1.25 }
];
export const RAID = Object.fromEntries(RAIDS.map(r => [r.id, r])) as Record<string, RaidDef>;
/** One rung of the ladder. Its level never changes: whoever cannot reach it yet comes back when they can. */
export interface Rung { /** Which raid level this is, from 1. */ n: number; def: RaidDef; /** 0 the first time this raid turns up, then 1 and 2. */ rank: number; lv: number; name: string; /** Heroes of the first few levels know four skills and own two draughts. What waits for them is made to match. */ ease: number }
/** The levels of everything in each raid, one after the other. They keep pace with the lands of the story. */
const LEVELS = [10, 20, 32, 45, 60, 80, 105, 135, 170, 210, 260, 320, 390, 470, 560, 670, 800, 999];
export const LADDER: Rung[] = LEVELS.map((lv, i) => { const def = RAIDS[i % RAIDS.length], rank = Math.floor(i / RAIDS.length); return { n: i + 1, def, rank, lv, name: def.n + ['', ' II', ' III'][rank], ease: [0.62, 0.76, 0.92][i] ?? 1 }; });
/** What changes when a raid comes back: health, strength, and what else is different about it. */
export const RANK: { hp: number; dmg: number; d: string }[] = [
  { hp: 1, dmg: 1, d: '' },
  { hp: 1.1, dmg: 1.06, d: 'It has had time to think about the last time: more to deal with, and less time for it.' },
  { hp: 1.2, dmg: 1.12, d: 'It has done nothing but think about you since.' }
];
/** The highest raid level somebody has cleared with these legacies. The one after it is open. */
export const cleared = (saves: ({ flags: Record<string, any> } | null)[]) => Math.min(LADDER.length, Math.max(0, ...saves.map(s => { const n = Math.floor(Number(s?.flags.raid)); return n > 0 ? n : 0; })));
/** How much larger things are in a raid than they would be in the story: whatever waits at the end, what stands still, and everybody else. */
export const SIZE = { boss: 30, part: 16, mob: 6, /** Strength of a boss and of the rest. */ hit: 1.9, slap: 1.5 };
