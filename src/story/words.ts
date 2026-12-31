import { COMP, COMPANIONS, VOICE, VOICES } from '../data/people';
import { ITEM, UNIQUES } from '../data/items';
import { SKILL } from '../data/skills';
import { ENEMY } from '../data/enemies';
import { POI } from '../data/world';
import { QUEST } from './quests';
import { NPCS } from './npcs';
import { resonance, titleOf, type GameState } from '../game/state';

/** Turns the story's flags, conditions and commands into plain English. A flag with no entry here is still shown, by its own name. */
export const AXES: Record<string, string> = { mercy: 'Compassion', order: 'Order', ambition: 'Ambition', truth: 'Honesty' };
export const AXIS = ['mercy', 'order', 'ambition', 'truth'];
export const short = (id: string) => COMP[id]?.name.split(' ')[0] ?? VOICE[id]?.name ?? id;
const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
export const num = (n: number) => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(Math.round(n * 10) / 10);
export const plain = (t: string) => t.replace(/\*([^*]+)\*/g, '$1');

/** What each flag means, written to follow “if”. */
export const FLAGS: Record<string, string | Record<string, string>> = {
  mantle: 'you carry the Mantle', wardenDead: 'the Warden is dead', begun: 'you have heard about the levy', pellSaw: 'Pell has seen the Mantle', pellGone: 'Pell was taken by the Concord', pellFound: 'you got Pell and the others back', dobbin: 'Dobbin has given you his collection',
  foundHow: { covered: 'you covered the dead man with your own coat', robbed: 'you robbed the dead man', sat: 'you sat with the dead man', refused: 'you walked away from the Mantle' },
  hunger: { safe: 'you want to keep people safe', name: 'you want to be somebody', road: 'you want to see what’s over the hill', truth: 'you want to know who left you', blood: 'you want somebody to pay', lie: 'you told the Choir that you want nothing' },
  levy: { paid: 'you paid the levy', fought: 'you fought the levy', lied: 'you lied to the levy', offered: 'you offered yourself to the levy', commanded: 'you ordered the captain to kneel', gave: 'you gave Pell to the levy', walked: 'you walked away from the levy' },
  brannoc: { friend: 'Brannoc came as a friend', sworn: 'Brannoc is sworn to you', sold: 'you sold Brannoc to the Concord', freed: 'you let Brannoc go', gone: 'Brannoc has left you', dead: 'you killed Brannoc', spared: 'you beat Brannoc and let him go', returned: 'Brannoc came back after turning on you', rival: 'Brannoc beat you and left' },
  sera: { fed: 'you fed Sera', hired: 'you hired Sera', taught: 'Sera taught you the lift', sworn: 'you went to find Sera’s brother together', asked: 'you promised to ask about Sera’s brother', jailed: 'you had Sera jailed', chased: 'you chased Sera off', greedy: 'you turned Sera away for being greedy', gone: 'Sera has left you', dead: 'you killed Sera', spared: 'you beat Sera and let her go', returned: 'Sera came back after turning on you', rival: 'Sera beat you and left' },
  share: { third: 'Sera takes a third of what you win while she is with you, and learns faster', none: 'Sera came without a share, because you told her no to her face' },
  isolde: { came: 'Isolde came with you', stayed: 'Isolde stayed to look after the ward', grudge: 'Isolde came, and hasn’t forgiven you for the ward', gone: 'Isolde has left you', dead: 'you killed Isolde', spared: 'you beat Isolde and let her go', returned: 'Isolde came back after turning on you', rival: 'Isolde beat you and left' },
  corvane: { turned: 'Corvane left the Concord', sworn: 'Corvane is sworn to you', escort: 'Corvane is taking you to Thorne', fooled: 'you sent Corvane down into an empty keep', left: 'you talked Corvane into going home', messenger: 'you sent Corvane back to Thorne with a message', shamed: 'you sent Corvane home without her sword', dead: 'you killed Corvane', gone: 'Corvane has left you', spared: 'you beat Corvane and let her go', returned: 'Corvane came back after turning on you', rival: 'Corvane beat you and left' },
  met_sera: 'you have met Sera', met_isolde: 'you have heard about Isolde', met_brannoc: 'Brannoc has travelled with you', met_corvane: 'Corvane has travelled with you', seraBrother: 'you know that Sera has a brother', seraLater: 'Sera is waiting for news', teoKnown: 'you know what happened to Teo', wardWindow: 'you listened at the ward’s grate', isoldeWaits: 'Isolde is waiting at the ward', lostTurnips: 'you gave up the memory of the turnips',
  ward: { freed: 'you opened the ward', kept: 'you let the doctor carry on', ruled: 'you took over the ward', burned: 'you gave the ward peace, and burned it', told: 'you told the town about the ward', drew: 'you let the doctor try his cure on you' }, morrowFight: 'you are fighting Doctor Morrow', morrowGone: 'Doctor Morrow is gone',
  aldric: { relieved: 'you relieved Aldric of duty', told: 'you told Aldric the truth', sworn: 'Aldric knelt to you', lied: 'you lied to Aldric kindly', ended: 'you ended Aldric without a word' }, aldricDone: 'Aldric is beaten', corvaneMet2: 'Corvane has stopped you outside the Keep', corvaneWait: 'Corvane is waiting outside the Keep', corvaneFight: 'you are fighting Corvane', tipAwake: 'you have been told about awakenings',
  clueHelmet: 'you know that something was carried out in a helmet', clueName: 'you know that the first bearer’s name was burned', clueLast: 'you know that the last bearer isn’t in the Choir', clueKnot: 'you know that the Mantle began as a thread tied round somebody’s arm', clueFirst: 'you heard a seventh voice in the bell',
  goatEnd: { home: 'Duchess the goat went home', left: 'Duchess the goat stayed with the Hollow' }, emmet: 'you asked the Hollow for his name', gentleDead: 'you killed the Hollow with the goat', ghostWait: 'you are waiting by the grave', widowEnd: { truth: 'you told Anselm the truth', lie: 'you lied to Anselm kindly', wrote: 'Anselm’s husband wrote back himself' }, wellBolt: 'you asked who bolted the well',
  hagEnd: { contract: 'you read the Hagstones’ contract', threat: 'you threatened the Hagstones', memory: 'you paid the Hagstones with a memory', forged: 'you forged the Hagstones’ receipt', broken: 'you broke the Hagstones’ altar' }, grain: { told: 'you told Ironhold about the grain', after: 'you said that Thorne is saving the grain for something', held: 'you kept the grain a secret', leaked: 'you gave the grain away quietly' }, tideEnd: { truth: 'you told Ysolt that her sister is awake', lie: 'you told Ysolt that it was only the ice', asked: 'you asked Ysolt to let her sister stop' }, bellEnd: { struck: 'you struck the silent bell', left: 'you left the silent bell alone' },
  branTolley: 'Brannoc has told you about Tolley', branReturn: 'you told Brannoc to go back to Tolley', branDoor: 'Brannoc has told you about the doors', seraWhy: 'Sera has told you why it’s purses', seraTeo: 'Sera has told you about Teo', isoEleven: 'Isolde has told you about the eleven days', isoList: 'you have read Isolde’s list', corList: 'Corvane has told you about the hundred and twelve', corVisit: 'you promised Corvane to visit every village', corThorne: 'Corvane has told you about Thorne', thorneChair: 'you know about Thorne’s empty chair',
  turning: 'a companion has turned on you', sided: 'others went with them', intro: 'the story has begun'
};
for (const c of COMPANIONS) { const n = short(c.id); FLAGS['doubt_' + c.id] = `${n} has warned you once`; FLAGS['kept_' + c.id] = `you have already talked ${n} into staying once`; FLAGS['love_' + c.id] = `you and ${n} are together`; }
/** Engine bookkeeping that nobody needs to see. */
export const quietFlag = (k: string) => /^(auto_|clear_|felled_|intro$|turning$|sided$|begun$|corvaneFight$|morrowFight$|corvaneMet2$|tipAwake$|met_|ghostWait$)/.test(k);
export function flagText(k: string, v: any = true): string | null { const f = FLAGS[k]; if (!f) return null; return typeof f === 'string' ? f : f[String(v)] ?? null; }

const NOT: Record<string, string> = { romance: 'you aren’t with anybody', mantle: 'you don’t have the Mantle yet' };
function atom(p: string): string {
  let neg = false; if (p[0] === '!') { neg = true; p = p.slice(1); } const m = p.match(/^([\w.:]+)\s*(>=|<=|>|<|=)?\s*(.*)$/); if (!m) return p; const [, k, op, v] = m, [a, b] = k.split('.'), n = v.replace('-', '−');
  const cmp = (what: string) => (op === '>=' ? `${what} is ${n} or more` : op === '<=' ? `${what} is ${n} or less` : op === '>' ? `${what} is above ${n}` : op === '<' ? `${what} is below ${n}` : `${what} is ${n}`); let t: string;
  if (AXES[k]) t = cmp('your ' + AXES[k] + ' score'); else if (k === 'gold') t = `you have at least ${n} gold`; else if (k === 'lv') t = cmp('your level'); else if (k === 'night') t = 'it is night'; else if (k === 'solo') t = 'you are travelling alone'; else if (k === 'romance') { if (neg) return NOT.romance; t = 'you are with somebody'; } else if (k === 'title') t = `people call you ${n}`;
  else if (a === 'flag') { const f = flagText(b, op ? v : true) ?? `“${b}${op ? ' ' + op + ' ' + n : ''}” is set`; if (neg) { if (NOT[b]) return NOT[b]; if (/^kept_/.test(b)) return `you haven’t talked ${short(b.slice(5))} into staying before`; if (/^(bran|sera|iso|cor)[A-Z]/.test(b)) return 'you haven’t asked before'; return `it isn’t true that ${f}`; } return f; }
  else if (a === 'bond') t = cmp(`${short(b)}’s trust`); else if (a === 'in') t = `${short(b)} is with you`; else if (a === 'has') t = `${short(b)} has joined`; else if (a === 'voice') t = `${short(b)} is the loudest voice`; else if (a === 'v') t = Number(v) <= 1 ? `${short(b)} has spoken up` : `${short(b)}’s voice is at ${n} or more`;
  else if (a === 'done') t = `“${QUEST[b]?.name ?? b}” is finished`; else if (a === 'q') { const q = QUEST[b]?.name ?? b; if (op === '>=' && v === '0') return neg ? `“${q}” hasn’t started` : `“${q}” has started`; t = op === '=' ? `“${q}” is at “${QUEST[b]?.stages[+v]?.text ?? n}”` : cmp(`the step of “${q}”`); }
  else if (a === 'item') t = `you are carrying ${ITEM[b]?.name ?? b}`; else if (a === 'class') t = `you are a ${b}`; else if (a === 'found') t = `you have found ${POI[b]?.name ?? b}`; else t = p; return neg ? `it isn’t true that ${t}` : t;
}
export const when = (q: string) => (q ? q.split('|').map(o => o.split('&').map(p => atom(p.trim())).join(' and ')).join(', or ') : '');

export type Tone = 'up' | 'down' | 'join' | 'lose' | 'mark' | '';
export interface Effect { t: string; tone: Tone; k: string; id?: string; n?: number }
/** What one story command does, or null when it is only for show. */
export function effect(c: string): Effect | null {
  const [w, a, b, ...r] = c.split(/\s+/), n = Number(a), m = Number(b); if (AXES[w]) return { t: `${AXES[w]} ${num(n)}`, tone: n > 0 ? 'up' : 'down', k: 'axis', id: w, n };
  switch (w) {
    case 'voice': return { t: `${short(a)}’s voice ${num(m)}`, tone: m > 0 ? 'up' : 'down', k: 'voice', id: a, n: m }; case 'bond': return { t: `${short(a)}’s trust ${num(m)}`, tone: m > 0 ? 'up' : 'down', k: 'bond', id: a, n: m }; case 'bondall': return { t: `Everybody’s trust ${num(n)}`, tone: n > 0 ? 'up' : 'down', k: 'bond', n };
    case 'flag': { const v = b === undefined ? true : [b, ...r].join(' '); if (quietFlag(a) && a !== 'met_sera') return null; const t = flagText(a, v); return { t: cap(t ?? `Remembered: ${a} ${v === true ? '' : v}`.trim()), tone: 'mark', k: 'flag', id: v === true ? a : `${a}=${v}` }; } case 'unflag': { if (quietFlag(a)) return null; const t = flagText(a); return t ? { t: `No longer true: ${t}`, tone: 'mark', k: 'unflag', id: a } : null; }
    case 'recruit': return { t: `${COMP[a].name} joins you`, tone: 'join', k: 'recruit', id: a }; case 'leave': return { t: `${COMP[a].name} leaves you`, tone: 'lose', k: 'leave', id: a }; case 'turn': return { t: `${COMP[a].name} attacks you, and anybody else whose trust is −20 or less goes with them`, tone: 'lose', k: 'turn', id: a }; case 'bench': return { t: `${short(a)} waits at camp`, tone: '', k: 'bench', id: a }; case 'romance': return { t: `You and ${short(a)} are together`, tone: 'join', k: 'romance', id: a };
    case 'start': return { t: `Starts “${QUEST[a].name}”`, tone: 'mark', k: 'start', id: a }; case 'finish': return { t: `Finishes “${QUEST[a].name}”`, tone: 'mark', k: 'finish', id: a };
    case 'gold': return { t: `${num(n)} gold`, tone: n > 0 ? 'up' : 'down', k: 'gold', n }; case 'rob': return { t: `Loses ${Math.round(n * 100)}% of your gold`, tone: 'down', k: 'gold' }; case 'gilt': return { t: `${num(n)} Gilt Threads`, tone: 'up', k: 'gilt', n }; case 'item': return { t: `${ITEM[a].name}${m > 1 ? ' ×' + m : ''}`, tone: 'up', k: 'item' }; case 'take': return { t: `Gives up ${ITEM[a].name}${m > 1 ? ' ×' + m : ''}`, tone: 'down', k: 'item' }; case 'gear': return { t: `Gains ${UNIQUES[a]?.name ?? a}`, tone: 'up', k: 'gear' }; case 'skill': return { t: `Learns ${SKILL[a].name}`, tone: 'up', k: 'skill' }; case 'stat': return { t: `${num(n)} stat points`, tone: 'up', k: 'stat' };
    case 'wave': { const ids = b.split(','), by: Record<string, number> = {}; ids.forEach(i => (by[i] = (by[i] ?? 0) + 1)); return { t: `Fight: ${Object.entries(by).map(([i, q]) => (q > 1 ? `${q} × ` : '') + ENEMY[i].name).join(', ')}`, tone: 'lose', k: 'fight', id: a }; } case 'boss': return { t: `Fight: ${ENEMY[a].name}, level ${r[1] ?? r[0]}`, tone: 'lose', k: 'fight', id: a }; case 'mantle': return { t: 'The Mantle moves to your arm, and the Choir wakes', tone: 'mark', k: 'mantle' }; case 'burn': return { t: 'The ward burns', tone: 'mark', k: 'burn' };
    case 'shop': return { t: 'Opens a shop', tone: '', k: 'shop' }; case 'bounty': return { t: 'Opens the bounty board', tone: '', k: 'shop' }; case 'time': return n < 0.22 || n > 0.8 ? { t: 'Night falls', tone: '', k: 'time' } : { t: 'Morning comes', tone: '', k: 'time' }; default: return null;
  }
}

/** The parts of a save that a choice can visibly change. */
export const snap = (s: GameState) => ({ axes: s.axes.slice(), voice: resonance(s)?.voice.id ?? '', title: titleOf(s).n, gold: s.gold, lv: s.lv, gilt: s.gilt, bonds: { ...s.bonds }, roster: s.roster.slice(), party: s.party.slice(), romance: s.romance, flags: { ...s.flags }, quests: Object.fromEntries(Object.entries(s.quests).map(([k, v]) => [k, v.done ? 99 : v.s])), bag: s.bag.map(g => g.name), skills: Object.keys(s.skills) });
export type Snap = ReturnType<typeof snap>;
/** Everything that is different between two moments, most important first. */
export function changes(a: Snap, b: Snap): Effect[] {
  const out: Effect[] = [], add = (t: string, tone: Tone, k: string, id?: string, n?: number) => out.push({ t, tone, k, id, n });
  for (const id of b.roster) if (!a.roster.includes(id)) add(`${COMP[id].name} joined you`, 'join', 'recruit', id); for (const id of a.roster) if (!b.roster.includes(id)) add(`${COMP[id].name} is no longer with you`, 'lose', 'leave', id);
  if (b.romance !== a.romance) add(b.romance ? `You and ${short(b.romance)} are together` : `You and ${short(a.romance)} are not together any more`, b.romance ? 'join' : 'lose', 'romance');
  AXIS.forEach((k, i) => { const d = b.axes[i] - a.axes[i]; if (Math.abs(d) >= 0.5) add(`${AXES[k]} ${num(d)}`, d > 0 ? 'up' : 'down', 'axis', k, d); });
  for (const id of new Set([...Object.keys(a.bonds), ...Object.keys(b.bonds)])) { const d = (b.bonds[id] ?? 0) - (a.bonds[id] ?? 0); if (Math.abs(d) >= 0.25) add(`${short(id)}’s trust ${num(d)}, now ${num(Math.round(b.bonds[id] ?? 0)).replace('+', '') || 0}`, d > 0 ? 'up' : 'down', 'bond', id, d); }
  for (const k in b.flags) if (b.flags[k] !== a.flags[k] && !quietFlag(k) && b.flags[k] !== undefined) { const t = flagText(k, b.flags[k]); if (!/^(met_|love_)/.test(k)) add(cap(t ?? `Remembered: ${k}`), 'mark', 'flag', b.flags[k] === true ? k : `${k}=${b.flags[k]}`); }
  for (const k in a.flags) if (b.flags[k] === undefined && !quietFlag(k)) { const t = flagText(k, a.flags[k]); if (t) add(`No longer true: ${t}`, 'mark', 'unflag', k); }
  for (const k in b.quests) { if (a.quests[k] === undefined && b.quests[k] !== 99) add(`Started “${QUEST[k].name}”`, 'mark', 'start', k); else if (b.quests[k] === 99 && a.quests[k] !== 99) add(`Finished “${QUEST[k].name}”`, 'mark', 'finish', k); }
  if (b.voice !== a.voice && b.voice) add(`${VOICE[b.voice].name} ${VOICE[b.voice].epithet} is the loudest voice now`, 'mark', 'voice', b.voice); if (b.title !== a.title) add(`People call you ${b.title} now`, 'mark', 'title');
  if (b.lv !== a.lv) add(`Level ${a.lv} to ${b.lv}`, 'up', 'lv'); const g = Math.round(b.gold - a.gold); if (g) add(`${num(g)} gold`, g > 0 ? 'up' : 'down', 'gold'); if (b.gilt !== a.gilt) add(`${num(b.gilt - a.gilt)} Gilt Threads`, 'up', 'gilt');
  const had = a.bag.slice(); for (const n of b.bag) { const i = had.indexOf(n); if (i >= 0) had.splice(i, 1); else add(`Gained ${n}`, 'up', 'gear'); } for (const k of b.skills) if (!a.skills.includes(k)) add(`Learned ${SKILL[k].name}`, 'up', 'skill'); return out;
}
/** How much each companion’s trust would move, if they were walking beside you. */
export const lean = (fx: string[]) => COMPANIONS.map(c => { let v = 0; for (const f of fx) { const [w, a, b] = f.split(/\s+/), i = AXIS.indexOf(w); if (i >= 0) v += c.lean[i] * Number(a) * 0.5; else if (w === 'bond' && a === c.id) v += Number(b); else if (w === 'bondall') v += Number(a); } return { id: c.id, n: Math.round(v * 10) / 10 }; }).filter(x => Math.abs(x.n) >= 0.5);

const EXTRA: Record<string, string> = { aldric: 'Aldric the Unthroned', first: 'A voice under the others', gentle: 'A Hollow', narr: '', you: 'You' };
export function whoName(id: string): string { if (id in EXTRA) return EXTRA[id]; const v = VOICE[id]; if (v) return `${v.name} ${v.epithet}`; const c = COMP[id.replace(/_npc$/, '')]; if (c) return c.name; return NPCS.find(n => n.id === id || n.id === id + '_npc')?.name ?? id; }
/** Which companion a speaker is, if any. */
export const compOf = (who: string) => { const id = who.replace(/_npc$/, ''); return COMP[id] ? id : null; };
export { VOICES, cap };
