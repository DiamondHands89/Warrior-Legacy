import type { Geo } from './geo';
import type { Terrain } from './terrain';
import type { Rng } from './util';

/* A world as the engine is told about it: kinds of ground, places that are levelled and built on, small sights, and roads.
 * +z is south. The land is 1,920 units to a side, with the middle at 0, 0; beyond about 840 it sinks into the sea. */

export type Weather = 'motes' | 'spores' | 'ash' | 'leaves' | 'snow' | 'rain' | 'threads';
/** One kind of country. Every spot belongs to the nearest few, by how close their middles are. */
export interface Ground {
  x: number; z: number; /** Height, how hilly, and how high the crests are. */ base: number; amp: number; ridge: number;
  ground: [number, number]; cliff: number; path: number; /** How much grass, from 0 to 1. */ grass: number; grassCol: [number, number];
  fog: number; fogD: number; /** Overhead, and at the horizon. */ sky: [number, number]; weather: Weather; /** What grows, and how often: names from `KINDS`. */ trees: [string, number][];
  /** Water here is lava. */ hot?: boolean; /** White already, so the peaks get no snow line. */ white?: boolean;
}
/** Somewhere with a name. `kind` picks the builder: village, waystone, dungeon, camp, boss, battlefield, ring, or one of your own. Anything else stays empty. */
export interface Place {
  id: string; kind: string; x: number; z: number; r: number; /** How far the ground is levelled. */ flat?: number; /** What to build, when that is not what `kind` says. */ make?: string;
  data?: any; /** Colours of the cloth on a tailor's stall, if a village has one. */ hung?: number[];
}
/** One small thing on its own. `plain` leaves out the trimmings. */
export interface Sight { id: string; kind: 'house' | 'treehouse' | 'hole' | 'garden' | 'bowl'; x: number; z: number; a: number; flat?: number; style?: string; plain?: boolean; seat?: boolean }
/** Puts something into `g`, in world coordinates. */
export type Builder = (g: Geo, p: Place, r: Rng, y: number, t: Terrain<any>) => void;
export interface Land<G extends Ground = Ground> { grounds: G[]; places: Place[]; sights?: Sight[]; roads?: [number, number][][]; /** Another number, another land. */ seed?: number; /** Builders of your own, by the `kind` or `make` of a place. */ build?: Record<string, Builder> }
