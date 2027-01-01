import type { Derived, GameState } from './state';
import { HABIT } from '../data/roads';
import type { Element } from '../engine/vfx';

/** What makes a fighter a hero: the legacy their numbers come from, and everything a Surge needs. Your own hero has one, and so has everybody you meet in the arena. */
export class Kit {
  d!: Derived; surging = false; surgeT = 0; surgeG = 0; /** Seconds in which the next blow lands harder, after a parry or a clean evade. */ riposte = 0; aspd = 0; /** Until when the Mantle keeps burning on its own. */ lit = 0;
  combo = 0; comboT = 0; /** Out of breath: no running until some of it is back. */ spent = false; /** How many buffs the numbers were last worked out with. */ buffs = 0;
  /** Passives that are at work, by name. */ pas = new Set<string>(); has(id: string) { return this.pas.has(id); }
  /** Blows landed in a row without being hit, jumps since the ground, motes of the crown, blows until the ground shakes, companions close by. */ run = 0; jumps = 0; motes = 0; blows = 0; near = 0; runD = -1;
  /** When death may be refused again, and when time may be borrowed again. */ notYet = -1; lend = -1; burnT = 0; hillT = 0;
  /** Steps taken on each of the nine roads, and what that habit is worth by now. */ road: Partial<Record<Element, number>> = {}; habit(el: Element) { return (this.road[el] ?? 0) * HABIT[el]; }
  constructor(public s: GameState) {}
}
