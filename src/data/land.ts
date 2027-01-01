import type { Land } from '../engine/land';
import { DYES } from './clothes';
import { POIS, REGIONS, ROADS, SIGHTS, type Region } from './world';

/** The world of this game, as the engine is told about it. */
export const LAND: Land<Region> = { grounds: REGIONS, places: POIS.map(p => (DYES[p.id] ? { ...p, hung: DYES[p.id].flatMap(q => [q.c[0], q.c[2]]) } : p)), sights: SIGHTS, roads: ROADS };
