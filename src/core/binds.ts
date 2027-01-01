import { saveSettings, settings } from '../game/state';
import type { Act } from './input';

/**
 * Which key, mouse button or gamepad button does what. Only what somebody has changed is stored; everything else follows the defaults below.
 * Keys are named by where they are on the keyboard (`KeyW`), not by what is printed on them, so that the defaults fit every layout.
 */
export type Bind = Act | 'up' | 'down' | 'left' | 'right' | 'run';
export const DEFAULT: Record<Bind, string[]> = {
  up: ['KeyW', 'ArrowUp'], left: ['KeyA', 'ArrowLeft'], down: ['KeyS', 'ArrowDown'], right: ['KeyD', 'ArrowRight'], run: ['ShiftLeft', 'ShiftRight'], dodge: ['ShiftLeft', 'ShiftRight'], jump: ['Space'],
  attack: ['Mouse0', 'KeyJ'], heavy: ['KeyC', 'KeyK'], block: ['Mouse2', 'KeyF', 'KeyL'], lock: ['Tab', 'Mouse1'], next: ['WheelDown', 'KeyX'], prev: ['WheelUp', 'KeyZ'],
  s0: ['Digit1'], s1: ['Digit2'], s2: ['Digit3'], s3: ['Digit4'], page: ['KeyQ'], surge: ['KeyV'], item: ['KeyR'], cycle: ['KeyT'], interact: ['KeyE'], party: ['KeyG'], menu: ['KeyI'], map: ['KeyM'],
};
/** What each one is called, and how it behaves. The order is the order of the page. */
export const GROUPS: [string, [Bind, string, string?][]][] = [
  ['Moving', [['up', 'Forward'], ['left', 'Left'], ['down', 'Back'], ['right', 'Right'], ['run', 'Run', 'Hold'], ['dodge', 'Evade', 'Tap. Right before a hit it slows time'], ['jump', 'Jump', 'Attack in the air to plunge']]],
  ['Fighting', [['attack', 'Attack', 'Hold to keep swinging'], ['heavy', 'Heavy attack'], ['block', 'Block', 'Just before a hit to parry'], ['lock', 'Lock on'], ['next', 'Next target'], ['prev', 'Previous target']]],
  ['Skills', [['s0', 'Skill 1'], ['s1', 'Skill 2'], ['s2', 'Skill 3'], ['s3', 'Skill 4'], ['page', 'Swap skill page'], ['surge', 'Surge', 'When full']]],
  ['Everything else', [['interact', 'Talk, open, pick up'], ['item', 'Use item'], ['cycle', 'Change item'], ['party', 'Companions fight or hold'], ['menu', 'Menu', 'Esc always works too'], ['map', 'Map']]],
];
export const NAME = Object.fromEntries(GROUPS.flatMap(g => g[1].map(([b, n]) => [b, n]))) as Record<Bind, string>;
/** At most this many keys for one thing. */
export const MOST = 3;
/** Running and evading are the same key held and tapped. Nothing else shares one. */
const share = (a: Bind, b: Bind) => (a === 'run' && b === 'dodge') || (a === 'dodge' && b === 'run');

const CODE = /^(Key[A-Z]|Digit\d|Numpad\w{1,12}|Arrow(Up|Down|Left|Right)|F([1-9]|1\d)|Mouse[0-9]|Wheel(Up|Down)|Shift(Left|Right)|Alt(Left|Right)|Space|Tab|Enter|Backspace|CapsLock|Backquote|Minus|Equal|Bracket(Left|Right)|Backslash|Semicolon|Quote|Comma|Period|Slash|Intl\w{1,12}|Insert|Delete|Home|End|Page(Up|Down))$/;
/** Why a key cannot be used, or nothing if it can. */
export const refused = (code: string): string => (code === 'Escape' ? 'Esc always opens and closes the menu.' : /^Control/.test(code) ? 'Ctrl is left to the browser: Ctrl and W together would close the game.' : /^(Meta|OS|ContextMenu|PrintScreen|F5|F11|F12)/.test(code) || !CODE.test(code) ? 'The browser or the computer keeps that one for itself.' : '');

const clean = (v: unknown): string[] | null => (Array.isArray(v) ? [...new Set(v.filter(c => typeof c === 'string' && !refused(c)))].slice(0, MOST) : null);
let by: Map<string, Bind[]> | null = null;
export const keysOf = (b: Bind): string[] => (Object.hasOwn(settings.keys ?? {}, b) ? clean(settings.keys[b]) : null) ?? DEFAULT[b];
/** Everything a key does. */
export function actsOf(code: string): Bind[] { if (!by) { by = new Map(); for (const b of Object.keys(DEFAULT) as Bind[]) for (const c of keysOf(b)) by.set(c, [...(by.get(c) ?? []), b]); } return by.get(code) ?? []; }
const same = (a: string[], b: string[]) => a.length === b.length && a.every((c, i) => c === b[i]);
function put(b: Bind, l: string[]) { const k = { ...settings.keys }; if (same(l, DEFAULT[b])) delete k[b]; else k[b] = l; settings.keys = k; by = null; }
/** Gives a key to something, in place of the key at `at` or beside the others, and takes it away from whatever had it. Answers with what lost it. */
export function bind(b: Bind, code: string, at = MOST): Bind[] {
  if (refused(code)) return []; const lost = actsOf(code).filter(o => o !== b && !share(o, b)); for (const o of lost) put(o, keysOf(o).filter(c => c !== code)); const l = keysOf(b).slice(), i = l.indexOf(code); if (i >= 0) { if (at < l.length) [l[at], l[i]] = [l[i], l[at]]; } else if (at < l.length) l[at] = code; else l.push(code); put(b, l.slice(0, MOST)); saveSettings(); return lost;
}
export function unbind(b: Bind, at: number) { put(b, keysOf(b).filter((_, i) => i !== at)); saveSettings(); }
export function resetKeys() { settings.keys = {}; by = null; saveSettings(); }
export const changedKeys = () => Object.keys(settings.keys ?? {}).length > 0;

/* ---------- What a key is called ---------- */
const WORD: Record<string, string> = { ShiftLeft: 'Shift', ShiftRight: 'Right Shift', AltLeft: 'Alt', AltRight: 'Right Alt', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Mouse0: 'Left click', Mouse1: 'Middle click', Mouse2: 'Right click', Mouse3: 'Mouse back', Mouse4: 'Mouse forward', WheelUp: 'Wheel up', WheelDown: 'Wheel down', CapsLock: 'Caps Lock', Backquote: '`', Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']', Backslash: '\\', Semicolon: ';', Quote: '\'', Comma: ',', Period: '.', Slash: '/', PageUp: 'Page Up', PageDown: 'Page Down' };
/** What is printed on the keys of this keyboard, where the browser tells. */
let printed: { get(c: string): string | undefined } | null = null; (globalThis.navigator as any)?.keyboard?.getLayoutMap?.().then((m: any) => { printed = m; }, () => {});
export const keyName = (c: string): string => { const p = printed?.get(c); if (p && p.trim() && !/^(Arrow|Numpad|Mouse|Wheel)/.test(c)) return p.length === 1 ? p.toUpperCase() : p; return WORD[c] ?? (/^Key|^Digit/.test(c) ? c.replace(/^Key|^Digit/, '') : /^Numpad/.test(c) ? 'Num ' + c.slice(6) : c); };
/** Small enough for the corner of a button. */
const SHORT: Record<string, string> = { Mouse0: 'LMB', Mouse1: 'MMB', Mouse2: 'RMB', Mouse3: 'M4', Mouse4: 'M5', WheelUp: 'Wh↑', WheelDown: 'Wh↓', ShiftRight: 'Shift', AltRight: 'Alt', PageUp: 'PgUp', PageDown: 'PgDn', CapsLock: 'Caps' };
export const keyCap = (b: Bind) => { const c = keysOf(b)[0]; return c ? SHORT[c] ?? keyName(c) : '–'; };
export const keysText = (b: Bind, n = 2) => keysOf(b).slice(0, n).map(keyName).join(' or ') || 'no key yet';
/** Puts the player's own keys into a sentence: `{attack}` becomes `Left click or J`, `{attack.1}` only the first of them, `{walk}` all four directions. */
export const keyed = (t: string) => t.replace(/\{(\w+)(\.1)?\}/g, (all, b, one) => { if (b === 'walk') { const k = (['up', 'left', 'down', 'right'] as Bind[]).map(d => keysText(d, 1)); return k.every(q => q.length === 1) ? k.join('') : k.join(', '); } return b in DEFAULT ? keysText(b as Bind, one ? 1 : 2) : all; });

/* ---------- Gamepad ---------- */
export type PadBind = Exclude<Act, 'next' | 'prev' | 's0' | 's1' | 's2' | 's3'> | 'skills';
/** `skills` is held while one of the four face buttons picks the skill. */
export const PAD: Record<PadBind, number> = { attack: 2, heavy: 7, block: 4, dodge: 1, jump: 0, interact: 3, skills: 5, page: 14, surge: 10, lock: 11, item: 12, cycle: 13, party: 15, menu: 9, map: 8 };
export const PAD_ROWS: [PadBind, string, string?][] = [['attack', 'Attack'], ['heavy', 'Heavy attack'], ['block', 'Block'], ['dodge', 'Evade', 'Hold to run'], ['jump', 'Jump'], ['interact', 'Talk, open, pick up'], ['skills', 'Skills', 'Hold, and press A, B, X or Y'], ['page', 'Swap skill page'], ['surge', 'Surge'], ['lock', 'Lock on', 'Flick the right stick to switch'], ['item', 'Use item'], ['cycle', 'Change item'], ['party', 'Companions fight or hold'], ['menu', 'Menu'], ['map', 'Map']];
const BTN = ['A', 'B', 'X', 'Y', 'LB', 'RB', 'LT', 'RT', 'View', 'Menu', 'L3', 'R3', '↑', '↓', '←', '→'];
export const padName = (i: number) => BTN[i] ?? (i < 0 ? '–' : `Button ${i + 1}`);
export const padOf = (b: PadBind): number => { const v = settings.pad?.[b]; return Number.isInteger(v) && v! >= -1 && v! < 24 ? v! : PAD[b]; };
export const padAct = (i: number): PadBind | null => (Object.keys(PAD) as PadBind[]).find(b => padOf(b) === i) ?? null;
/** The two trade places, so nothing is ever left without a button. */
export function bindPad(b: PadBind, i: number): PadBind | null { const was = padOf(b), other = padAct(i), p: Partial<Record<PadBind, number>> = { ...settings.pad, [b]: i }; if (other && other !== b) p[other] = was; for (const k of Object.keys(p) as PadBind[]) if (p[k] === PAD[k]) delete p[k]; settings.pad = p; saveSettings(); return other === b ? null : other; }
export function resetPad() { settings.pad = {}; saveSettings(); }

/* ---------- Waiting for the next key ---------- */
/** Hands the next key, mouse button, turn of the wheel or gamepad button to `got`, and to nobody else. A click on something marked `data-stop`, and Esc, end it with nothing; `data-stop="drop"` answers with an empty name, which means to take the key away. */
export function listen(pad: boolean, got: (code: string | number | null) => void): () => void {
  let on = true, was: boolean[] | null = null, finger = -1e4; const types = ['keydown', 'keyup', 'mousedown', 'mouseup', 'click', 'auxclick', 'contextmenu', 'wheel', 'touchstart'], t0 = performance.now();
  const stop = () => { if (!on) return; on = false; setTimeout(() => types.forEach(t => removeEventListener(t, hear, true)), 260); }, end = (c: string | number | null) => { if (!on) return; stop(); got(c); };
  // The listeners stay a moment longer, so that letting go of the button does not press something behind it.
  const hear = (e: Event) => { if (e.type === 'touchstart') { finger = performance.now(); return; } const stopper = (e.target as HTMLElement)?.closest?.('[data-stop]') as HTMLElement | null, quit = on && !!stopper; e.preventDefault(); e.stopImmediatePropagation(); if (!on || performance.now() - t0 < 60) return; if (e.type === 'keydown') { const c = (e as KeyboardEvent).code; if (c === 'Escape') end(null); else if (!pad && !(e as KeyboardEvent).repeat) end(c); } else if (e.type === 'click' && quit) end(stopper!.dataset.stop === 'drop' ? '' : null); else if (e.type === 'mousedown' && !quit && !pad && performance.now() - finger > 900) end('Mouse' + (e as MouseEvent).button); else if (e.type === 'wheel' && !pad && (e as WheelEvent).deltaY) end((e as WheelEvent).deltaY > 0 ? 'WheelDown' : 'WheelUp'); };
  types.forEach(t => addEventListener(t, hear, { capture: true, passive: false }));
  if (pad) { const look = () => { if (!on) return; const gp = navigator.getGamepads?.().find(q => q?.connected), now = gp?.buttons.map(b => b.pressed) ?? null; if (now && was) { const i = now.findIndex((v, k) => v && !was![k]); if (i >= 0) { end(i); return; } } was = now ?? was; requestAnimationFrame(look); }; look(); } return () => end(null);
}
