import type { Derived, GameState } from './state';

/** What makes a fighter a hero: the legacy their numbers come from, and everything a Surge needs. Your own hero has one, and so has everybody you meet in the arena. */
export class Kit {
  d!: Derived; surging = false; surgeT = 0; surgeG = 0; /** Seconds in which the next blow lands harder, after a parry or a clean evade. */ riposte = 0; aspd = 0; /** Until when the Mantle keeps burning on its own. */ lit = 0;
  combo = 0; comboT = 0; /** Out of breath: no running until some of it is back. */ spent = false; /** How many buffs the numbers were last worked out with. */ buffs = 0;
  constructor(public s: GameState) {}
}
