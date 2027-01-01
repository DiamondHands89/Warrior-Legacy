import type { Game } from './game';
import type { GameState } from './state';
import { PASSIVES, PASSIVE, PASSIVE_LV, type Feat } from '../data/passives';
import { SKILLS, SKILL } from '../data/skills';
import { fmt } from '../engine/util';

/* What a hero has done, counted: for achievements, and for the things that can only be earned on Legend.
 * Nothing that happens in a memory or in the arena counts, so it cannot be practised there. */

/** Something with an achievement attached: a passive or a premium skill. */
export interface Prize { id: string; n: string; feat: Feat; skill: boolean }
export const PRIZES: Prize[] = [...PASSIVES.filter(p => p.feat).map(p => ({ id: p.id, n: p.n, feat: p.feat!, skill: false })), ...SKILLS.filter(k => k.feat).map(k => ({ id: k.id, n: k.name, feat: k.feat!, skill: true }))];
const WATCH = new Map<string, Prize[]>(); for (const p of PRIZES) { const k = (p.feat.legend ? 'L:' : '') + p.feat.on; (WATCH.get(k) ?? WATCH.set(k, []).get(k)!).push(p); }
const key = (f: Feat) => (f.legend ? 'L:' : '') + f.on;
/** How far along an achievement is. */
export const done = (s: GameState, f: Feat) => Math.min(f.n, Math.floor(s.tally[key(f)] ?? 0));

/** What works for this hero right now: everything known or bought, unless it was switched off. */
export function passives(s: GameState): string[] { return s.lv < PASSIVE_LV ? [] : [...new Set([...s.know, ...s.lent])].filter(id => PASSIVE[id] && !s.idle.includes(id)); }
export const knows = (s: GameState, id: string) => s.know.includes(id) || s.lent.includes(id);
/** Whether a passive can be learned with knowledge, here and now. */
export const canKnow = (s: GameState, id: string) => { const p = PASSIVE[id]; return !!p?.kp && !knows(s, id) && s.lv >= p.lv && s.kp >= p.kp; };
export function learnPassive(s: GameState, id: string) { if (!canKnow(s, id)) return false; s.kp -= PASSIVE[id].kp!; s.know.push(id); return true; }

/** Hands over whatever has been earned by now. Passives and premium skills wait until the hero is old enough for them. */
export function settle(s: GameState, only?: Prize[]): Prize[] {
  const out: Prize[] = []; if (s.lv < PASSIVE_LV) return out;
  for (const p of only ?? PRIZES) { if (s.know.includes(p.id) || done(s, p.feat) < p.feat.n) continue; s.know.push(p.id); if (p.skill) s.skills[p.id] ??= 1; out.push(p); } return out;
}
/** What was bought lasts, and belongs to every legacy on the device: here it is given to this one, or taken back after a refund. */
export function grant(s: GameState, own: Set<string>, unsure = false) {
  const ids = [...own].filter(id => /^[vt]_/.test(id)).map(id => id.slice(2)), gone = unsure ? [] : s.lent.filter(id => !ids.includes(id)); s.lent = unsure ? [...new Set([...s.lent, ...ids])] : ids;
  for (const id of gone) if (SKILL[id] && !s.know.includes(id)) { delete s.skills[id]; s.load = s.load.map(k => (k === id ? null : k)); }
  if (s.lv >= PASSIVE_LV) for (const id of s.lent) if (SKILL[id]) s.skills[id] ??= 1;
}
function tell(g: Game, L: Prize[]) { for (const p of L) { g.hud.banner(p.n, p.skill ? 'Skill earned' : 'Passive earned'); g.hud.toast(`${p.feat.say}${p.feat.legend ? ' on Legend' : ''}: done. ${p.skill ? 'You can set it in the Skills page.' : 'It works from now on.'}`); g.sfx2('level'); } if (L.length) { g.refresh(); g.save(); } }
/** After a level: what was earned too early may be due now. */
export const due = (g: Game) => { const s = g.s; if (s.lv < PASSIVE_LV) return; for (const id of s.lent) if (SKILL[id] && !s.skills[id]) { s.skills[id] = 1; g.hud.toast(`${SKILL[id].name} can be used now. Set it in the Skills page.`); } tell(g, settle(s)); };
const STEPS = [0.1, 0.25, 0.5, 0.75, 0.9];
/** One more of something. `best` keeps the longest run instead of adding up. */
export function count(g: Game, on: string, n = 1, best = false) {
  const s = g.s; if (!s || g.arena.on || g.past.inside) return;
  for (const k of s.diff === 2 ? [on, 'L:' + on] : [on]) {
    const was = s.tally[k] ?? 0, now = best ? Math.max(was, n) : was + n; if (now === was) continue; s.tally[k] = now; const L = WATCH.get(k); if (!L) continue;
    tell(g, settle(s, L)); for (const p of L) if (now < p.feat.n && (p.feat.legend || p.feat.n >= 100)) { const q = STEPS.find(x => was < x * p.feat.n && now >= x * p.feat.n && (p.feat.legend || x === 0.5)); if (q) g.hud.toast(`${p.n}: ${fmt(Math.floor(now))} of ${fmt(p.feat.n)}`); }
  }
}
export { SKILL };
