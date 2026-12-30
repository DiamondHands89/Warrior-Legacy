import type { Card, Mode } from './rules';

/** What this device remembers about the arena: the choices last made there, and how the fights went. Nothing in here belongs to a legacy; which raids are open is written down there. */
export interface Book {
  mode: Mode; even: boolean; /** Against the computer or against somebody on another device. */ with: string; /** Who you fight as: `save:0` or `ready:Osk`. */ who: string; /** Level of a ready-made hero in unbalanced fights. */ lv: number; /** Companions picked for each hero. */ comps: Record<string, string[]>;
  /** The computer's hero, or `any`. */ foe: string; /** Their level compared with yours, in unbalanced fights. */ gap: number; brain: number; place: string; need: number; secs: number; /** Raids: which level, balanced or not, and whether the computer fills the places nobody has taken. */ rung: number; fair: boolean; fill: boolean;
  /** Eight skills and two awakenings for balanced fights, for each hero. */ kits: Record<string, NonNullable<Card['even']>>; /** Won, lost and drawn, by kind of fight. */ won: Record<string, [number, number, number]>;
}
const KEY = 'warrior-legacy-arena', blank = (): Book => ({ mode: 'duel', even: true, with: 'cpu', who: '', lv: 100, comps: {}, foe: 'any', gap: 1, brain: 0, place: 'any', need: 2, secs: 120, rung: 0, fair: false, fill: true, kits: {}, won: {} });
/** The book as it was left, with anything that makes no sense any more replaced by what it would have been at the start. */
export function openBook(): Book {
  const b = blank(); try { const o = JSON.parse(localStorage.getItem(KEY) ?? '{}'); for (const k in b) { const d = (b as any)[k], v = o?.[k]; if (v !== undefined && v !== null && typeof v === typeof d && Array.isArray(v) === Array.isArray(d)) (b as any)[k] = v; } } catch { /* a device that keeps nothing starts from the beginning each time */ } return b;
}
export function keepBook(b: Book) { try { localStorage.setItem(KEY, JSON.stringify(b)); } catch { /* see above */ } }
export const score = (b: Book, m = b.mode, even = b.even, net = false) => (b.won[m + (even ? '=' : '~') + (net ? '@' : '')] ??= [0, 0, 0]);
