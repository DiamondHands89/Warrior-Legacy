import { REGION, type Poi, type Region } from '../data/world';
import { COMPANIONS } from '../data/people';
import type { Quest } from '../story/quests';
import type { GameState } from './state';

/**
 * How strong a land is. The three roads of Act Two can be walked in any order, and whichever you walk first is the easiest, the second is harder and the third is hardest.
 * Nothing here looks at how strong you are: a land never grows because you did.
 */
export const ROAD: Record<string, string> = { cinder: 'kiln', frost: 'veil', storm: 'perch' };
export const THREE = Object.keys(ROAD);
export const TIERS: [number, number][] = [[60, 150], [160, 290], [300, 440]];
/** The Weeping Fen, once its dead have started to get up in Act Three. */
export const RISEN: [number, number] = [450, 560];
const HOME: Record<string, string> = { slagforge: 'cinder', slagheart: 'cinder', raiders: 'cinder', glasstomb: 'frost', whitehunger: 'frost', rimecamp: 'frost', thunderhall: 'storm', skarn: 'storm', adepts: 'storm', drownedchapel: 'fen', miremother: 'fen', witchring: 'fen' };

/** How far up its land's range the story meets each of these, so that every step of a road is a little harder than the one before it. The rest stand where they always have. */
const STEP: Record<string, number> = { raiders: 0.06, adepts: 0.08, slagforge: 0.45, whitehunger: 0.42, skarn: 0.55, miremother: 0.3, drownedchapel: 0.5 };

/** The roads you have set out on, in the order you chose them. */
export const walked = (s: GameState): string[] => String(s.flags.order || '').split(',').filter(Boolean);
/** Which of the three this land is for you: 0, 1 or 2. A road you have not chosen yet is as hard as it would be if you chose it next. */
export const rank = (s: GameState, land: string) => { const w = walked(s), i = w.indexOf(land); return i < 0 ? Math.min(2, w.length) : i; };
export const setOut = (s: GameState, land: string) => { const w = walked(s); if (THREE.includes(land) && !w.includes(land)) s.flags.order = [...w, land].join(); };
/** How many of the three roads you have been to the end of. */
export const roads = (s: GameState) => THREE.filter(l => s.quests[ROAD[l]]?.done).length;
export const landLv = (s: GameState, r: Region): [number, number] => (THREE.includes(r.id) ? TIERS[rank(s, r.id)] : r.id === 'fen' && s.quests.fen ? RISEN : r.lv);
/** Lands whose strength is decided by the story alone, whoever walks in. */
export const settled = (s: GameState, id: string) => THREE.includes(id) || (id === 'fen' && !!s.quests.fen);
/** The level of a dungeon or a great beast: as far up its land's range as the story puts it, or as it has always stood. */
export function poiLv(s: GameState, p: Poi): number { const lv = p.data?.lv ?? 1, r = REGION[HOME[p.id]]; if (!r || !settled(s, r.id)) return lv; const [a, b] = landLv(s, r); return Math.round(a + (b - a) * (STEP[p.id] ?? Math.min(1, Math.max(0, (lv - r.lv[0]) / (r.lv[1] - r.lv[0]))))); }
/** Health and strength on top of level. You get better at fighting as well as higher in level, so without this the last road would feel like the easiest one. */
export const grit = (s: GameState, land?: string): [number, number] => (land && THREE.includes(land) ? ([[0.82, 0.86], [1.2, 1.08], [1.6, 1.24]] as [number, number][])[rank(s, land)] : land === 'fen' && s.quests.fen ? [1.55, 1.22] : [1, 1]);
export const landOf = (id?: string) => (id ? HOME[id] : undefined);
/** The camps that a road begins with are the easiest thing on it, wherever they stand. */
export const campLv = (s: GameState, p: Poi, there: number) => (STEP[p.id] !== undefined && settled(s, HOME[p.id]) ? poiLv(s, p) : there);
/** The least a dungeon or a great beast will be, however long you have been away from it. The settled lands do not follow you at all. */
export const poiFloor = (s: GameState, p: Poi, k: number) => (settled(s, HOME[p.id] ?? '') ? 0 : s.lv * k);
/** Reads a level from the script: a number, `=450` for one that stays put, or a land and how far up its range, such as `cinder.6`, which stays put as well. The second value says whether it does. */
export function levelOf(s: GameState, t: string): [number, boolean] { if (String(t)[0] === '=') return [Number(t.slice(1)), true]; const m = String(t).match(/^([a-z]+)(\.\d+)$/), r = m && REGION[m[1]]; if (!r) return [Number(t), false]; const [a, b] = landLv(s, r); return [Math.round(a + (b - a) * Number(m![2])), true]; }
export const questLv = (s: GameState, q: Quest) => (q.land ? levelOf(s, q.land)[0] : q.lv);
/** What a quest in one of those lands pays: `gold` is then a share of what is fair at its level. */
export const questGold = (s: GameState, q: Quest) => { const g = q.reward.gold ?? 0; if (!q.land || !g) return g; const lv = questLv(s, q); return Math.round((g * lv * (20 + lv * 0.075)) / 50) * 50; };

/* ---------- Those who are not with you ---------- */
export type Fate = 'with' | 'dead' | 'back' | 'war' | 'hid' | 'none';
/** What becomes of somebody depends on how the two of you parted. Back: they come to you, and want to talk. War: they come to kill you. Hid: they are somewhere in the world, and will not come looking. */
const PARTED: Record<string, Record<string, Fate>> = {
  brannoc: { freed: 'back', settled: 'back', beaten: 'back', spared: 'back', gone: 'hid', sold: 'war', held: 'war', rival: 'war' },
  sera: { asked: 'back', even: 'back', settled: 'back', beaten: 'back', spared: 'back', gone: 'hid', greedy: 'hid', chased: 'war', jailed: 'war', held: 'war', rival: 'war' },
  isolde: { stayed: 'back', settled: 'back', beaten: 'back', spared: 'back', gone: 'hid', refused: 'war', silenced: 'war', rival: 'war' },
  corvane: { settled: 'back', beaten: 'back', spared: 'back', gone: 'hid', left: 'hid', fooled: 'war', shamed: 'war', messenger: 'war', broken: 'war', rival: 'war' },
  eskil: { stayed: 'back', spared: 'back', gone: 'hid', cut: 'war', rival: 'war' }
};
/** The ones who do not come alone. */
const ARMY: Record<string, string[]> = { sera: ['jailed', 'held'], isolde: ['refused', 'silenced'], corvane: ['fooled', 'shamed', 'messenger'], eskil: ['cut'] };
export function fateOf(s: GameState, id: string): Fate { if (s.roster.includes(id)) return 'with'; const f = String(s.flags[id] ?? ''); const q = s.quests['foe' + id]; if (q && !q.done) return 'none'; /* That one has to be settled first. */ return f === 'dead' ? 'dead' : PARTED[id]?.[f] ?? 'none'; }
export const armed = (s: GameState, id: string) => !!ARMY[id]?.includes(String(s.flags[id] ?? ''));
/** Who still has to come looking for you, to talk or to kill, in the order they joined the story. Nobody does it twice. */
export const seekers = (s: GameState) => COMPANIONS.map(c => ({ id: c.id, how: fateOf(s, c.id) })).filter(q => (q.how === 'war' || q.how === 'back') && !s.quests['war' + q.id] && !s.quests['back' + q.id]);
