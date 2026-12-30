import type { Fighter } from '../game/fighter';
import type { Game } from '../game/game';
import type { Deed } from '../game/deeds';
import type { Hit, Shot } from '../game/combat';

/** Fights outside the story. While `on` is false none of this changes anything. */
export class Arena {
  on = false; duel = false; still = false;
  constructor(private g: Game) {}
  scale(_a: Fighter, _t: Fighter) { return 1; }
  touch(_a: Fighter, _t: Fighter, _h: Hit) {}
  told(_a: Fighter | null, _t: Fighter, _k: string, ..._v: (number | string)[]) {}
  turned(_t: Fighter, _s: Shot, _first: boolean) {}
  fell(_t: Fighter, _by?: Fighter) {}
  rose(_t: Fighter, _by: Fighter) {}
  did(_f: Fighter, _q: Deed) {}
  band(p: Fighter) { return this.g.fighters.filter(f => f.kind === 'comp' && f.lead === p); }
}
