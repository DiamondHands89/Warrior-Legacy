import { COMP, type Companion, type Step } from '../data/people';
import type { Look, WeaponLook } from './rig';
import type { GameState } from './state';
import { clamp } from '../core/util';

/** How many may walk beside you at once. Everybody else waits at camp. */
export const PARTY_MAX = 6;
export type Focus = 'strike' | 'guard' | 'craft';
export const FOCUS: Record<Focus, { n: string; d: string }> = { strike: { n: 'Striking', d: 'Hits harder' }, guard: { n: 'Guarding', d: 'More health, and takes less from each blow' }, craft: { n: 'Craft', d: 'Uses skills more often, and heals for more' } };
/** One companion's own progress. `log` holds the last few reasons their trust moved. */
export interface Mate { lv: number; xp: number; focus: Focus; pts: Record<Focus, number>; steps: number; fights: number; /** `fights` when they last took a step. */ since: number; log: [number, string][] }

export const trustOf = (s: GameState, id: string) => s.bonds[id] ?? 0;
const need = (lv: number) => Math.round(38 * Math.pow(lv, 1.55) + 40);
export const mateNeed = need;
export function mate(s: GameState, id: string): Mate {
  if (s.mates[id]) return s.mates[id]; const c = COMP[id], lv = Math.max(c.joins, s.lv - 2), focus: Focus = c.role === 'tank' ? 'guard' : c.role === 'healer' ? 'craft' : 'strike';
  const pts = { strike: 0, guard: 0, craft: 0 }; pts[focus] = lv; return (s.mates[id] = { lv, xp: 0, focus, pts, steps: 0, fights: 0, since: 0, log: [] });
}
/** What somebody has bargained for: the part of every fight's rewards they keep while they walk beside you, how much faster they learn for it, and how far ahead of you that can take them. */
export interface Deal { id: string; cut: number; learn: number }
export const DEALS: Deal[] = [{ id: 'sera', cut: 1 / 3, learn: 1.6 }];
const struck = (s: GameState, id: string) => (id === 'sera' && s.flags.share === 'third' ? DEALS.find(d => d.id === id) : undefined);
/** The deal that counts in a fight now, if any: whoever made it has to be there. */
export const dealOf = (s: GameState, id: string) => (s.party.includes(id) ? struck(s, id) : undefined);
export const dealt = (s: GameState): Deal | undefined => s.party.map(id => dealOf(s, id)).find(d => d);
/** What is left for you of a fight's rewards. */
export const yours = (s: GameState) => 1 - (dealt(s)?.cut ?? 0);
/** How many levels ahead of you somebody may get. */
export const ahead = (s: GameState, id: string) => (dealOf(s, id) ? 2 + Math.floor(s.lv * 0.04) : 0);
/** Everyone learns from a fight they were in, and a little from the stories told about it at camp. They trail you slightly, and never pass you unless they joined ahead or are paid to. `n` is what is left for you. */
export function teach(s: GameState, n: number): { id: string; lv: number }[] {
  const up: { id: string; lv: number }[] = [];
  for (const id of s.roster) { const m = mate(s, id), here = s.party.includes(id), D = dealOf(s, id), top = s.lv + ahead(s, id), gap = top - m.lv, k = (here ? 0.6 : 0.3) * (D ? D.learn / (1 - D.cut) : 1) * clamp(1 + gap / (3 + s.lv * 0.04), 0.15, 5); m.xp += Math.round(n * k * (s.drill > 0 ? 2 : 1)); if (here) m.fights++;
    const was = m.lv; while (m.xp >= need(m.lv)) { if (m.lv >= Math.max(top, COMP[id].joins)) { m.xp = Math.min(m.xp, need(m.lv) - 1); break; } m.xp -= need(m.lv); m.lv++; m.pts[m.focus]++; } if (m.lv > was) up.push({ id, lv: m.lv }); }
  return up;
}
/** Foes you must beat together before each stage, counted from the one before. Growth is meant to be slow, whatever level they join at. */
export const TOGETHER = [8, 22, 40, 70, 110, 160];
/** Takes the next stage of growth if everything it asks for has happened. */
export function grow(s: GameState, id: string): Step[] { const out: Step[] = [], m = mate(s, id); let n: Step | undefined; while ((n = COMP[id].steps[m.steps]) && m.fights - (m.since ?? 0) >= TOGETHER[m.steps] && m.lv >= n.lv && trustOf(s, id) >= n.trust && (!n.flag || s.flags[n.flag])) { m.steps++; m.since = m.fights; out.push(n); } return out; }
const reached = (s: GameState, id: string) => COMP[id].steps.slice(0, mate(s, id).steps);
export const mateSkills = (s: GameState, id: string) => [...COMP[id].skills, ...reached(s, id).flatMap(q => (q.skill ? [q.skill] : []))];
export const mateMods = (s: GameState) => s.party.flatMap(id => (COMP[id] ? reached(s, id).flatMap(q => (q.mods ? [q.mods] : [])) : []));
export function mateLook(s: GameState, id: string): { look: Look; weapon: WeaponLook } { const c = COMP[id]; let look = c.look, weapon = c.weapon; for (const q of reached(s, id)) { if (q.look) look = { ...look, ...q.look }; if (q.arm) weapon = { ...weapon, ...q.arm }; } return { look, weapon }; }
/** Diminishing returns, so that a specialist is strong and an all-rounder is never useless. */
const soft = (p: number, top: number) => (top * p) / (p + 45);
export function mateStats(s: GameState, id: string, ally: number) {
  const c: Companion = COMP[id], m = mate(s, id), t = trustOf(s, id), n = s.party.length;
  return { lv: m.lv, hp: Math.round((250 + m.lv * 21) * c.hp * (1 + soft(m.pts.guard, 0.55) + t * 0.002)), atk: (24 + m.lv * 6.6) * c.dmg * 0.55 * (1 + soft(m.pts.strike, 0.55) + ally + t * 0.003) * share(n), craft: 1 + soft(m.pts.craft, 0.55), hard: soft(m.pts.guard, 0.3), rank: 1 + Math.min(4, Math.floor(m.steps * 0.7)) };
}
/** Six blades should feel like a company, and not end every fight before you reach it. */
export const share = (n: number) => [1, 1, 1, 0.84, 0.72, 0.64, 0.58][Math.min(6, n)];

export const MOOD: [number, string, string][] = [[-40, 'Has had enough of you', 'bad'], [-20, 'Close to breaking with you', 'bad'], [-5, 'Having doubts about you', 'warn'], [12, 'Still making up their mind', ''], [28, 'Trusts you a little', ''], [42, 'Trusts you', 'good'], [60, 'Close to you', 'good'], [101, 'Would follow you anywhere', 'good']];
export const mood = (t: number) => MOOD.find(q => t <= q[0] || (q[0] > 0 && t < q[0]))!;
/** Where the marks on the trust bar sit: they confront you at the first, and break with you at the second. */
export const DOUBT = -20, BREAK = -40;
export function trust(s: GameState, id: string, n: number, why: string) { const v = clamp(trustOf(s, id) + n, -100, 100); s.bonds[id] = v; const m = mate(s, id), r = Math.round(n * 10) / 10, top = m.log[0]; if (Math.abs(r) >= 0.5) { if (top && top[1] === why && Math.sign(top[0]) === Math.sign(r)) top[0] = Math.round((top[0] + r) * 10) / 10; else m.log.unshift([r, why]); m.log.length = Math.min(m.log.length, 5); } return v; }
/** What a choice looked like from where they were standing. */
export const WHY: [string, string][] = [['You were kind', 'You were cruel'], ['You kept order', 'You broke the rules'], ['You reached for more', 'You held back'], ['You were honest', 'You lied']];
