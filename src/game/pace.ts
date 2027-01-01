/**
 * How fast anybody learns. A fight is always worth about the same share of a `lesson`, and a level costs more and more lessons the higher it is:
 * the first levels take three even fights each, level 60 takes seven, level 205 twenty-four and level 500 forty.
 */
/** What a good piece of work is worth at a level: a quest, a place found, the floor of a dungeon. */
export const lesson = (lv: number) => Math.round(38 * Math.pow(lv, 1.55) + 40);
/** How many lessons a level takes. The first twenty-five are quick, and then it climbs without end, a little less steeply after level 200. */
export const slow = (lv: number) => 1 + Math.min(Math.max(0, lv - 25), 175) / 24 + Math.max(0, lv - 200) / 50;
export const xpNeed = (lv: number) => Math.round(lesson(lv) * slow(lv));
/** Experience from one foe, tuned so an even fight is worth a bit over a third of a lesson. */
export const foeXp = (lv: number, mul: number) => Math.round(lesson(lv) * 0.36 * mul);
