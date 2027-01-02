import type { Game } from '../game/game';
import type { GameState, Memory } from '../game/state';
import { loadGame } from '../game/state';
import { ARC, ARCS, TALKS, WHOLE, isBegun, isDone } from '../story/past';
import { TITLES, type Group } from '../story/spine';
import { esc } from '../engine/util';
import { knotSvg } from '../engine/knot';
import type { Ui } from './ui';
import { seenShows, type Show } from '../films';

const em = (t: string) => esc(t).replace(/\*([^*]+)\*/g, '<em>$1</em>');
const count = (n: number, one: string, many = one + 's') => `${n} ${n === 1 ? one : many}`;
const span = (sec: number) => { const h = Math.floor(sec / 3600), m = Math.max(1, Math.round((sec % 3600) / 60)); return h ? `${count(h, 'hour')}${m > 4 ? ` ${m} minutes` : ''} in` : `${count(m, 'minute')} in`; };
const freeSlot = () => [0, 1, 2].find(i => !loadGame(i)) ?? -1;
let pick = '', open = false, ask = false, /** Which half of the page: what you chose, or what you watched. */ half: 'arcs' | 'films' = 'arcs', film = '';

/** One choice as a knot on the thread: what was said, what you answered, what came of it, and the ends left loose. */
function knot(g: Game, s: GameState, m: Memory, prev?: Memory) {
  const N = g.story.scenes[m.s] ?? [], seen = s.seen[m.s] ?? [], same = N[m.c]?.k === 'opt', all = N.flatMap((n, i) => (n.k === 'opt' ? [{ i, t: n.t }] : [])), rest = same ? all.filter(o => o.i !== m.c && m.o.includes(o.i)) : [], shut = same ? all.filter(o => !m.o.includes(o.i)).length : 0;
  const fill = (t: string) => t.replace(/\{name\}/g, s.hero.name).replace(/\{\w+\}/g, '…');
  const head = TITLES[m.s] ?? '';
  return `<li>${head || !prev || prev.lv !== m.lv ? `<h4>${esc(head)}<small>Level ${m.lv}</small></h4>` : ''}${m.l ? `<p class="q">${m.w ? `<b>${esc(m.w)}:</b> ` : ''}${em(m.l)}</p>` : ''}<p class="y">${em(m.t)}</p>${m.n.length ? `<ul class="got">${m.n.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${rest.length || shut ? `<details><summary>${rest.length ? count(rest.length, 'other answer') : 'Nothing else you could have said'}</summary><ul class="else">${rest.map(o => `<li class="${seen.includes(o.i) ? 'tried' : ''}">${em(fill(o.t))}${seen.includes(o.i) ? '<small>You’ve tried this one too</small>' : ''}</li>`).join('')}${shut ? `<li class="shut">${count(shut, 'more answer')} you couldn’t have given that day</li>` : ''}</ul></details>` : ''}</li>`;
}

const PLAY = '<svg viewBox="0 0 26 26" aria-hidden="true"><path d="M4 3h18v20H4zM4 8h18M4 18h18" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M11 10.4v5.2l4.6-2.6z" fill="currentColor"/></svg>';

export function memories(ui: Ui, g: Game) {
  const P = g.past, inside = P.inside, s = inside ? inside.home : g.s, started = ARCS.filter(a => isBegun(s, a.id) || P.of(s, a.id).length), talks = TALKS.filter(a => P.of(s, a.id).length), all = [...started, ...talks], shows = seenShows(s);
  if (!all.some(a => a.id === pick)) { pick = (started.filter(a => a.view === 'main').pop() ?? all[0])?.id ?? ''; open = false; }
  /** Somebody you came across by chance has no beginning and no end. */
  const going = (a: Group) => !!ARC[a.id] && (!a.quests || isBegun(s, a.id));
  const row = (a: Group) => { const n = P.of(s, a.id).length, done = ARC[a.id] && isDone(s, a.id); return `<button class="${a.id === pick ? 'on' : ''} ${done ? 'done' : ''}" data-do="arc:${a.id}">${knotSvg()}<b>${esc(a.t)}</b><small>${going(a) ? (done ? (s.ended[a.id] ? `Finished at level ${s.ended[a.id][0]}` : 'Finished') : 'Still going on') : ''}${going(a) && n ? ', ' : ''}${n ? count(n, 'choice') : ''}</small></button>`; };
  const reel = (q: Show) => `<button class="reel ${q.id === film ? 'on' : ''}" data-do="reel:${q.id}">${PLAY}<b>${esc(q.t)}</b><small>${q.tale ? esc(q.sub) : 'Watch it again'}</small></button>`;
  const watch = (q: Show) => `<h2>${esc(q.t)}</h2><p class="dim">${esc(q.sub)}</p>${inside ? '<p class="dim">You can watch this once you’ve left the memory you’re in.</p>' : `<p>${q.tale ? 'The narrator tells it again, going by everything you’ve done up to now.' : `It plays with the hero and the friends you have now. You can answer differently if you like: nothing that happens in it is saved.${q.parts.length > 1 ? ' The fights are left out.' : ''}`}${g.dungeon ? ' You’ll come back to the way into this dungeon.' : ''}</p><button class="go" data-do="watch:${q.id}">Watch</button>`}`;
  const list = (t: string, q: Group[], more = '') => (q.length ? `<h3>${t}</h3>${q.map(row).join('')}${more}` : '');
  const draw = () => {
    const reels = half === 'films', show = reels ? shows.find(q => q.id === film) ?? shows[0] : undefined; film = show?.id ?? ''; const scenes = shows.filter(q => !q.tale), tales = shows.filter(q => q.tale);
    const a = all.find(q => q.id === pick), ms = a ? P.of(s, a.id) : [], done = !!a && !!ARC[a.id] && isDone(s, a.id), was = a ? P.then(a.id) : 0, old = a && !ms.length ? P.traces(s, a.id) : [], aside = (q: Group) => q.view === 'side' && !q.quests, left = ARCS.filter(aside).length - started.filter(aside).length;
    const again = !a || !going(a) ? '' : inside ? '' : WHOLE.includes(a.id) ? '<p class="dim">This is three journeys in one. Each of them can be lived again once it has ended.</p>' : !done ? '<p class="dim">You can live this chapter again once it has ended.</p>' : ask ? `<div class="again"><p>Your legacy stays exactly as it is while you’re away. Nothing that happens in a memory is saved to it.${g.dungeon ? ' You’ll come back to the way into this dungeon.' : ''}</p><div class="row">${was ? `<button class="go" data-do="play:then">As you were, level ${was}</button><button data-do="play:now">As you are now, level ${s.lv}</button>` : `<button class="go" data-do="play:now">Go back, at level ${s.lv}</button>`}<button data-do="ask:">Not now</button></div></div>` : `<button class="go" data-do="ask:1">Live it again</button>`;
    ui.put(`${inside ? `<div class="inm"><p><b>You’re inside a memory: ${esc(inside.name)}.</b> Nothing here changes your legacy.</p><button class="go" data-do="leave">Leave the memory</button></div>` : ''}<div class="chips mch"><button class="${reels ? '' : 'on'}" data-do="half:arcs">Chapters and choices</button><button class="${reels ? 'on' : ''}" data-do="half:films">Cutscenes${shows.length ? ` (${shows.length})` : ''}</button></div>${reels && !show ? '<p class="dim">You haven’t come across a cutscene yet. Each one you see is kept here, so that you can watch it again.</p>' : a || show ? `<div class="mem ${open ? 'open' : ''}"><div class="arcs">${reels ? `${scenes.length ? `<h3>Cutscenes</h3>${scenes.map(reel).join('')}` : ''}${tales.length ? `<h3>Told by the narrator</h3>${tales.map(reel).join('')}` : ''}` : `${list('The story', started.filter(q => q.view === 'main'))}${list('Side stories', started.filter(q => q.view === 'side'), left ? `<p class="dim">${left} more to find</p>` : '')}${list('Companions and voices', talks)}`}</div><section class="thr"><button class="bk" data-do="back">‹ ${reels ? 'All cutscenes' : 'All chapters'}</button>${show ? watch(show) : !a ? '' : `<h2>${esc(a.t)}</h2><p class="dim">${s.ended[a.id] ? `Finished at level ${s.ended[a.id][0]}, ${span(s.ended[a.id][1])}.` : done ? 'Finished.' : going(a) ? 'Still going on.' : esc(a.sub)}</p>${again}${ms.length ? `<ol class="thread">${ms.map((m, i) => knot(g, s, m, ms[i - 1])).join('')}</ol>` : old.length ? `<p class="dim bf">This was before you started keeping memories. What the story still knows:</p><ol class="thread">${old.map(t => `<li><p class="y">${esc(t)}</p></li>`).join('')}</ol>` : '<p class="dim bf">No choices here so far.</p>'}`}</section></div>` : '<p class="dim">Nothing worth remembering yet. That won’t last.</p>'}`);
  };
  Object.assign(ui.acts, { watch: (v: string) => P.watch(v), half: (v: string) => { half = v as typeof half; open = ask = false; draw(); ui.body!.scrollTop = 0; }, reel: (v: string) => { film = v; open = true; draw(); ui.body!.scrollTop = 0; }, arc: (v: string) => { pick = v; open = true; ask = false; draw(); ui.body!.scrollTop = 0; }, back: () => { open = false; draw(); ui.body!.scrollTop = 0; }, ask: (v: string) => { ask = !!v; draw(); }, play: (v: string) => { ask = false; P.replay(pick, v === 'now'); }, leave: () => P.leave() }); draw();
}

/** Shown when a chapter has been lived through again: then and now, side by side. */
export function memoryEnd(ui: Ui, g: Game) {
  const P = g.past, i = P.inside!, was = P.of(i.home, i.arc), now = P.of(g.s, i.arc), slot = freeSlot(), rows: string[] = []; let same = 0;
  // Only what was decided counts here: a question that led straight back to the same choice is left out.
  const last = (q: Memory[]) => { const o = new Map<string, Memory>(); for (const m of q) o.set(m.s, m); return o; }, A = last(was), B = last(now);
  for (const [sc, m] of B) { const o = A.get(sc); if (o && o.c === m.c) { same++; continue; } rows.push(`<li><h4>${esc(TITLES[sc] ?? '')}</h4>${o ? `<p class="w"><small>Then</small><span>${em(o.t)}</span></p>` : was.length ? '<p class="w"><small>Then</small><span>It never came to this</span></p>' : ''}<p class="y"><small>This time</small><span>${em(m.t)}</span></p></li>`); }
  ui.halt(); ui.show(`<div class="sheet"><header><h2>${esc(i.name)}, again</h2></header><div class="body"><p>${rows.length ? `${was.length ? 'It went differently this time.' : 'This is how it went this time.'}${same ? ` ${count(same, 'answer')} stayed the same.` : ''}` : 'It went just the way it did before.'} Your legacy hasn’t changed.</p>${rows.length ? `<ol class="thread then">${rows.join('')}</ol>` : ''}<div class="row"><button class="go" data-do="leave">Back to your legacy</button>${slot >= 0 ? `<button data-do="keep">Carry on from here in slot ${slot + 1}</button>` : ''}<button data-do="stay">Look around a little longer</button></div><p class="dim nb">${slot >= 0 ? 'Carrying on makes a new legacy. The old one stays as it is.' : 'All three save slots are full, so this memory can’t become a legacy of its own.'}</p></div></div>`, 'mid', () => ui.resume());
  ui.acts = { leave: () => P.leave(), stay: () => ui.resume(), keep: () => { P.keep(slot); ui.resume(); g.hud.track(); g.hud.toast(`Now playing in slot ${slot + 1}`); } };
}
