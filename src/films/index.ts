import type { Script } from '../game/film';
import type { Game } from '../game/game';
import type { GameState } from '../game/state';
import { POI } from '../data/world';
import { mantle } from './mantle';
import { form, ostler, vale } from './road';

/** Every cutscene, by the name that the story calls it by. */
export const FILMS: Record<string, Script> = { mantle, vale, ostler, form };

/** A cutscene that can be watched again from Memories, with the fights left out. */
export interface Show {
  id: string; t: string; sub: string; /** The scenes it is made of, and whether you have come that far. */ parts: [string, (s: GameState) => boolean][];
  /** Turns a copy of your legacy back to the moment before it. */ stage(s: GameState): void; /** What has to be there before it can begin. Says whether it is. */ set?(g: Game): boolean;
}
const talks = (s: GameState) => (s.quests.parley?.done ? 9 : s.quests.parley?.s ?? 0);
export const SHOWS: Show[] = [
  { id: 'mantle', t: 'The mark on the stone', sub: 'Under the Broken Shields, somebody has been waiting for you with one hand over something.', parts: [['mantle_find', s => !!s.flags.mantle]],
    stage(s) { delete s.flags.mantle; delete s.flags.wardenDead; s.quests.scrap = { s: 3, n: 0 }; s.party = []; s.x = POI.forgotten.x; s.z = POI.forgotten.z + 4; },
    set(g) { if (!g.dungeon) { if (g.dungeonPoi !== POI.forgotten) { g.dungeonPoi = POI.forgotten; g.enterDungeon(POI.forgotten); } return false; } const k = g.keep; if (!k) return false; const [x, , z] = k.at(0.3, 0, 2); g.teleport(x, z); return true; } },
  { id: 'vale', t: 'The Vale road', sub: 'Ten thousand people, one road, and you.', parts: [['road_start', s => talks(s) >= 6], ['road_two', s => talks(s) >= 7], ['road_end', s => talks(s) >= 8]],
    stage(s) { s.quests.parley = { s: 5, n: 0 }; s.flags.auto_parley5 = true; s.x = 8; s.z = 158; s.time = 0.27; } },
];
/** What you have seen so far. */
export const seenShows = (s: GameState) => SHOWS.filter(q => q.parts[0][1](s));
