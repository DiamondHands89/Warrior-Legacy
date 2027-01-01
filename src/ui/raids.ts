import type { Game } from '../game/game';
import type { Rule } from '../arena/arena';
import { loadGame, saveGame, type GameState } from '../game/state';
import { LADDER, RANK, cleared, type Rung } from '../data/raids';
import { DYES, SIGNS, best, crest, keepClan, mark, often, openClan, type Clan } from '../arena/clan';
import { esc, fmt } from '../engine/util';

const time = (s: number) => `${Math.floor(s / 60)}:${String(Math.round(s) % 60).padStart(2, '0')}`;
export const rungOf = (Q: Pick<Rule, 'raid'>): Rung => LADDER[Math.min(LADDER.length, Math.max(1, Q.raid ?? 1)) - 1];

/** All raid levels: what has been cleared, what is open, and what is still behind the one before it. */
export function ladder(at: number, had: number) {
  return `<div class="rungs strip" role="group" aria-label="Raid levels">${LADDER.map(q => { const s = q.n <= had ? 'done' : q.n === had + 1 ? 'open' : 'shut'; return `<button class="${s} ${q.n === at ? 'on' : ''}" aria-pressed="${q.n === at}" aria-label="Raid level ${q.n}, ${esc(q.name)}, for level ${q.lv}, ${{ done: 'cleared', open: 'open', shut: 'locked' }[s]}" data-do="rung:${q.n}"><b>${q.n}</b><small>${s === 'shut' ? '<svg viewBox="0 0 16 16" width="11" height="11"><path fill="currentColor" d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z"/></svg>' : s === 'done' ? '✓' : ''} Lv ${q.lv === 999 ? 'Max' : q.lv}</small></button>`; }).join('')}</div>`;
}
/** Everything worth knowing about one of them. `lv` is the level of whoever is looking. */
export function about(Q: Rule, had: number, lv: number, mine: boolean, guest: string, clan: Clan | null) {
  const R = rungOf(Q), shut = R.n > had + 1, b = best(clan, R.n, Q.even), n = often(clan, R.n, Q.even), top = R.n === LADDER.length;
  const say = shut ? (guest ? 'You haven’t opened this level yourself yet. You can help, but it won’t open anything for you.' : `Locked. Clear raid level ${had + 1} first.`) : R.n <= had ? 'Cleared. You can come back as often as you like.' : Q.even ? 'Balanced raids are practice. To open the next level, clear this one unbalanced with a hero from one of your legacies.' : !mine ? 'Ready-made heroes can practise here. Only a hero from one of your legacies opens the next level.' : top ? 'This is the last one there is.' : `Clear it and raid level ${R.n + 1} opens.`;
  const gap = !Q.even && !shut && lv < R.lv * 0.85 ? `<p class="err">It is made for four heroes of level ${R.lv}, and it won’t make itself any easier for level ${lv}. Come back stronger, or bring people who are.</p>` : '';
  return `<div class="raid ${shut ? 'shut' : ''}"><h3>${esc(R.name)}<small>Raid level ${R.n}, ${R.def.kind === 'boss' ? 'boss' : 'dungeon'}, for level ${R.lv === 999 ? 'Max' : R.lv}</small></h3><p>${esc(R.def.d)}</p><p><b>How it works.</b> ${esc(R.def.how)}${R.rank ? ` ${RANK[R.rank].d}` : ''}</p><p class="${shut ? 'dim' : 'yes'}">${say}</p>${gap}${b ? `<p class="dim">${esc(clan!.name)}: best time ${time(b)}, cleared ${n === 1 ? 'once' : n === 2 ? 'twice' : `${n} times`}.</p>` : ''}</div>`;
}

/** What is being chosen for a clan that does not exist yet. */
export const draft = { name: '', sign: 0, dye: 0, sure: 0 };
export function clanPanel(clan: Clan | null, others: { n: number; clan: Clan | null; name: string }[]) {
  const join = others.filter(o => o.clan && o.clan.id !== clan?.id).map(o => `<button class="pl" data-do="join:${o.n}">${crest(o.clan!, 22)} ${clan ? `Leave ${esc(clan.name)} and join` : 'Join'} ${esc(o.clan!.name)}, with ${esc(o.name)}</button>`).join('');
  if (clan) { const all = LADDER.filter(q => often(clan, q.n, false) || often(clan, q.n, true)).length; return `<div class="clan"><div class="far"><div class="sign">${crest(clan, 58)}</div><div><b>${esc(clan.name)}</b><span>${all ? `${all} of ${LADDER.length} raid levels cleared together` : 'Nothing cleared together yet'}</span><small>${clan.folk.length ? clan.folk.map(esc).join(', ') : 'Whoever clears a raid with you is written down here.'}</small></div></div>${join}<button class="pl" data-do="quit">${Date.now() - draft.sure < 6000 ? 'Really leave? Tap again' : 'Leave the clan'}</button></div>`; }
  return `<div class="clan">${join}<p class="dim">A clan keeps your best times and the names of everybody who was there. Everyone who raids with you can join it. You can raid without one.</p><div class="code"><input id="cl" maxlength="24" value="${esc(draft.name)}" placeholder="Name of your clan" aria-label="Name of your clan" autocomplete="off" spellcheck="false"><button data-do="found">Found it</button></div><div class="signs" role="group" aria-label="Sign">${SIGNS.map((s, i) => `<button class="${i === draft.sign ? 'on' : ''}" aria-pressed="${i === draft.sign}" aria-label="${s[0]}" data-do="sign:${i}">${crest({ sign: i, dye: draft.dye }, 30)}</button>`).join('')}</div><div class="sw">${DYES.map((c, i) => `<button class="${i === draft.dye ? 'on' : ''}" aria-pressed="${i === draft.dye}" aria-label="Colour ${i + 1}" style="background:${c}" data-do="dye:${i}"></button>`).join('')}</div></div>`;
}

/** Writes a cleared raid down: in the clan's book, and in the legacy whose hero was there. `who` is that hero, `home` the legacy that is waiting. */
export function climb(R: Rung, even: boolean, secs: number, who: string, names: string[], home: GameState | null) {
  const c = openClan(); let fast = false; if (c) { fast = mark(c, R.n, even, secs, names); keepClan(c); }
  const saves = [0, 1, 2].map(i => loadGame(i)), had = cleared(saves), s = who.startsWith('save:') ? saves[+who.slice(5)] : null; let open = false; if (s && !even && R.n <= had + 1) { open = R.n === had + 1; if (!(s.flags.raid >= R.n)) { s.flags.raid = R.n; saveGame(s); if (home?.slot === s.slot) home.flags.raid = R.n; } } return { fast, open, clan: c };
}
/** The sheet at the end. `news` is a line about the others, `row` the buttons. */
export function tally(g: Game, got: ReturnType<typeof climb> | null, news: string, row: string) {
  const W = g.arena, R = rungOf(W.rule!), won = W.winner === 0, next = LADDER[R.n];
  const say = got?.open ? (next ? `Raid level ${next.n} is open: ${esc(next.name)}, for level ${next.lv === 999 ? 'Max' : next.lv}.` : 'There is nothing above this one. Tell people.') : !won && !W.cut ? 'It is exactly as strong as it was. You don’t have to be.' : '';
  return `<div class="sheet slim"><header><h2>${W.cut ? 'Cut short' : won ? 'Cleared' : 'Lost'}</h2></header><div class="body"><div class="vs one"><b>${esc(R.name)}</b><em>${time(W.clock)}</em></div><p class="dim" style="margin:0">Raid level ${R.n}, ${W.rule!.even ? 'balanced' : 'unbalanced'}${got?.fast ? `. The best time ${esc(got.clan!.name)} has had` : ''}</p>${say ? `<p class="news ${got?.open ? 'big' : ''}">${say}</p>` : ''}${news ? `<p class="news" role="status">${news}</p>` : ''}
    <table class="tally folk"><thead><tr><th scope="col">Hero</th><th scope="col">Damage</th><th scope="col">Fell</th><th scope="col">Helped up</th></tr></thead><tbody>${W.seats.map(q => `<tr><th scope="row">${esc(q.f.name)}</th><td>${fmt(q.n.dealt)}</td><td>${q.n.falls}</td><td>${q.n.lifts}</td></tr>`).join('')}</tbody></table><div class="row">${row}</div></div></div>`;
}
