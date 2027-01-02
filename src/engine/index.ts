/* Diamond Engine: characters, clothes, movement, effects and land, all made in code. */
export * as util from './util';
/* Shapes and surfaces */
export { Geo, P, paintMat, windU, lookU, type V3 } from './geo';
export { Skin, toonMat, LINE, MT, mixc, shade as shadeOf, vivid } from './toon';
/* People */
export { Rig, WLEN, seedOf, type Going, type Look, type WeaponLook, type WeaponType } from './rig';
export { Creature, figure, mount, type Figure } from './creature';
export { BREEDS, isCreature, type CreatureKind } from './breeds';
export * from './figure';
export { inherit, siblings, founder, aged, suits, blend, type Kin, type Genes } from './lineage';
import './flora';
export { FLORA } from './flora';
export { arena, type ArenaLook } from './arena';
export { ATTACKS, AIDS, BattleStage, Battler, type Aura, type BattleOptions, type Beat as BattleBeat, type Fighter, type Form, type Hit } from './battle';
export { portrait, type Sitting } from './portrait';
export { HAT_NAMES, NECK_NAMES, HEM_NAMES, BACK_NAMES } from './attire';
export type { Wear, Hat, Back, Neck, Hem, Bit } from './attire';
export { cut } from './tailor';
export { store, fit } from './fitting';
export { weaponGeo } from './body';
export { Mark, flatMark } from './mark';
export { KNOT, knotSvg, threadPath } from './knot';
/* Movement */
export { CLIPS, BCLIPS, HOLD, STILL, TALK, AIR, clipAt, type Clip, type Pose } from './moves';
export { REACT, BREACT, reaction, side } from './react';
/* Effects */
export { EL, ELEMENTS, Vfx, Ribbon, shotMesh, streak, type Element } from './vfx';
export { ARTS, type Ctx } from './arts';
/* Places */
export { Terrain, N as LAND_CELLS, CELL as LAND_CELL, HALF as LAND_HALF } from './terrain';
export { Env } from './env';
export { Props, Settlements, KINDS, STYLE as VILLAGES, house, lamp, stall, type Box, type Circle } from './props';
export { Dungeon, THEME, type Room } from './dungeon';
export { Ring, PLACES, MID } from './ring';
export type { Land, Ground, Place, Sight, Builder, Weather, Plant } from './land';
export { SITES, site, type Stuff } from './sites';
/* The whole picture */
export { Film, ease, type Cast, type FilmSet, type Shot, type Spot } from './film';
export { Crowd, type Uniform } from './crowd';
export { Roam, Piece, type Walker } from './roam';
export { Studio, Puppet, QUALITY, CLIP_NAMES, gauge, tune, painter, warm, type Gauge, type Quality, type StudioOptions } from './studio';
export { Pace, chip, type Chip } from './pace';
export type { Action, Actor, Blow, Shade, Stage } from './stage';
