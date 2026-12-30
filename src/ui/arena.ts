import type { Game } from '../game/game';
import type { Ui } from './ui';
import { loadGame, saveGame, MAX_LV, type GameState } from '../game/state';
import { mateLook } from '../game/company';
import { CLASS } from '../data/classes';
import { COMP } from '../data/people';
import { SKILL } from '../data/skills';
import { EL } from '../game/vfx';
import { keepBook, openBook, score, type Book } from '../arena/book';
import { BRAINS } from '../arena/rival';
import { HIRED } from '../arena/hired';
import { PLACES } from '../arena/ring';
import { EVEN_LOAD, EVEN_LV, EVEN_POOL, MODES, READY, cardOf, dressed, evenOf, fill, readyCard, type Card, type Mode } from '../arena/rules';
import type { Entry, Rule } from '../arena/arena';
import { clamp, esc, fmt, pick } from '../core/util';
import { Meet } from './meet';
import { elC, skillIcon } from './icons';

const SIX = 6, first = (id: string) => COMP[id].name.split(' ')[0], seg = (act: string, on: string | number, l: [string | number, string][]) => `<div class="seg">${l.map(([k, n]) => `<button class="${k === on ? 'on' : ''}" aria-pressed="${k === on}" data-do="${act}:${k}">${n}</button>`).join('')}</div>`;
const ROLE: Record<string, string> = { tank: 'Holds the front', ranged: 'Shoots', healer: 'Heals', striker: 'Strikes' };

/** Everybody who can fight for you on this device: your own legacies, then the six nobody has written a story for. */
class Roll {
  saves = [0, 1, 2].map(i => loadGame(i)); constructor(public b: Book) { if (!this.has(b.who)) { const last = this.saves.map((s, i) => ({ s, i })).filter(q => q.s).sort((x, y) => y.s!.play - x.s!.play)[0]; b.who = last ? `save:${last.i}` : `ready:${READY[0].name}`; } if (b.foe !== 'any' && !this.has(b.foe)) b.foe = 'any'; }
  save(id: string) { return id.startsWith('save:') ? this.saves[+id.slice(5)] : null; }
  ready(id: string) { return id.startsWith('ready:') ? READY.find(h => h.name === id.slice(6)) : undefined; }
  has(id: string) { return !!(this.save(id) || this.ready(id)); }
  get all() { return [...this.saves.flatMap((s, i) => (s ? [`save:${i}`] : [])), ...READY.map(h => `ready:${h.name}`)]; }
  lv(id: string) { return this.save(id)?.lv ?? this.b.lv; }
  /** Companions somebody could bring: their own first, then blades for hire. Ready-made heroes may borrow anybody you have already met. */
  mates(id: string) { const s = this.save(id), own = s ? s.roster : [...new Set(this.saves.flatMap(q => q?.roster ?? []))]; return [...own.filter(c => COMP[c]), ...HIRED.map(c => c.id)]; }
  comps(id: string) { const ok = this.mates(id), l = (this.b.comps[id] ?? []).filter(c => ok.includes(c)).slice(0, SIX); return l.length || this.b.comps[id] ? l : (this.save(id)?.party ?? []).slice(0, SIX); }
  card(id: string, lv = this.lv(id), comps = this.comps(id)): Card { const s = this.save(id), kit = this.b.kits[id]; if (s) return cardOf(s, comps, kit); const c = readyCard(this.ready(id)!, lv, comps); c.even = kit; return c; }
}
/** Whoever is here from another device, before, between and after fights. */
const meet = new Meet(), peer = (id: string) => (id.startsWith('peer:') ? meet.room?.peer(+id.slice(5))?.card ?? null : null);
const name = (R: Roll, id: string) => R.save(id)?.hero.name ?? id.slice(6), cls = (R: Roll, id: string) => CLASS[(R.save(id)?.hero ?? R.ready(id)!).cls];

/** Pictures are drawn one at a time between frames, so the page is there at once and fills in. */
let queue = 0;
function faces(ui: Ui, g: Game, R: Roll) {
  const mine = ++queue, next = () => { if (mine !== queue) return; const el = ui.panel.querySelector('i[data-face]') as HTMLElement | null; if (!el) return; const id = el.dataset.face!, from = el.dataset.of!; el.removeAttribute('data-face'); let url = ''; if (COMP[id]) { const s = R.save(from) ?? R.saves.find(q => q?.roster.includes(id)) ?? R.card(READY[0].name && `ready:${READY[0].name}`, 1, []), L = mateLook('mates' in s ? { ...(s as GameState), mates: { ...(s as GameState).mates } } : (s as GameState), id); url = g.picture(`${id}${COMP[id].steps.length && 'mates' in s ? (s as GameState).mates[id]?.steps ?? 0 : 0}`, L.look, L.weapon); } else { const c = peer(id) ?? (R.has(id) ? R.card(id, 100, []) : null), d = c && dressed(c); if (d) url = g.picture(id + JSON.stringify([d.hero, d.equip.weapon?.wt, d.equip.weapon?.ilv, d.equip.chest?.ilv, d.cos, d.flags.showHelm]), g.heroLook(d), g.heroWeapon(d)); } if (url) { el.style.backgroundImage = `url(${url})`; el.classList.add('in'); } setTimeout(next, 24); }; setTimeout(next, 60);
}

/** What happens when everybody has agreed to begin. The legacy somebody came from is waiting for them afterwards. */
function ready(ui: Ui, g: Game, home: GameState | null) {
  meet.start = (rule, who, seed) => { const W = g.arena, h = W.on ? W.home : home, room = meet.room!; queue++; meet.draw = () => {}; meet.look(false); if (h && !W.on) { g.stamp(); saveGame(h); } ui.fade(() => { ui.hide(); W.begin(rule, who, h, { room, seed }); }); };
}
/** Says goodbye to whoever is here, when the page they met on is closed for good. */
export function arenaAway(ui: Ui, g: Game) { if (g.arena.on || !meet.room) return; const n = meet.names; meet.close(); if (n.length) ui.toast(`You have left ${n.join(' and ')}`); }

let sub: '' | 'kit' = '', slot = 0;
/** The page where a fight is agreed on. It works inside the game's own menu and over the title view; `home` is the legacy to go back to. */
export function arenaPage(ui: Ui, g: Game, home: GameState | null, out: () => void) {
  const b = openBook(), R = new Roll(b), guest = () => meet.on && !meet.room!.host, rule = (): Rule => (guest() ? meet.room!.rule : { mode: b.mode, even: b.even, place: b.place, need: b.need, secs: b.secs }), level = (n: number) => `Level ${n >= MAX_LV ? 'Max' : n}`;
  const own = () => { const c = R.card(b.who); if (rule().mode !== 'band') c.comps = []; return c; }, tell = () => { if (meet.room) meet.room.set(guest() ? { card: own(), ok: false } : { rule: rule(), card: own() }); };
  const small = (id: string) => { const s = R.save(id), n = cls(R, id).name; return rule().even ? n : `${level(s ? s.lv : b.lv)}, ${n.toLowerCase()}`; };
  const hero = (id: string, on: boolean, act: string) => `<button class="hc ${on ? 'on' : ''}" aria-pressed="${on}" data-do="${act}:${id}" style="--c:${'#' + cls(R, id).color.toString(16).padStart(6, '0')}"><i data-face="${id}" data-of="${id}"></i><b>${esc(name(R, id))}</b><small>${small(id)}</small></button>`;
  const mate = (id: string, on: boolean) => `<button class="hc sm ${on ? 'on' : ''}" aria-pressed="${on}" data-do="mate:${id}"><i data-face="${id}" data-of="${b.who}"></i><b>${esc(first(id))}</b><small>${ROLE[COMP[id].role]}</small></button>`;
  const kitPage = () => {
    const c = R.card(b.who, 100, []), e = evenOf(c), C = CLASS[c.hero.cls], pool = EVEN_POOL.map(k => SKILL[k]).sort((p, q) => +(q.el === C.el) - +(p.el === C.el) || p.el.localeCompare(q.el) || p.lv - q.lv);
    return `<button class="bk2" data-do="kit:">‹ Back to the fight</button><h2>${esc(c.hero.name)}, balanced</h2><p class="dim">Everybody fights at level ${EVEN_LV} here, and everybody may bring any of these skills, found or not. Tap a place, then what should go there.</p><div class="load">${e.load.map((id, i) => `<button data-do="slot:${i}" class="${i === 4 ? 'gap' : ''} ${i === slot ? 'tgt' : ''}" aria-label="Place ${i + 1}${id ? ', ' + esc(SKILL[id].name) : ''}">${id ? skillIcon(SKILL[id].b, SKILL[id].el) : '<u></u>'}<small>${i + 1}</small></button>`).join('')}</div>
      <div class="list grid sks">${pool.map(k => { const at = e.load.indexOf(k.id); return `<div class="it sk ${at >= 0 ? 'has' : ''}" style="--c:${elC(k.el)}"><button data-do="put:${k.id}">${skillIcon(k.b, k.el)}<div><b>${esc(k.name)}</b><small>${EL[k.el].name}, ${k.type}, ${k.cost} ki, ${k.cd}s</small></div>${at >= 0 ? `<span class="at">${at + 1}</span>` : ''}</button></div>`; }).join('')}</div>
      <h3>Awakenings</h3>${[0, 1].map(t => `<div class="aws">${C.tree[t].map(a => `<button class="opt ${e.awake[t] === a.id ? 'on' : ''}" aria-pressed="${e.awake[t] === a.id}" data-do="aw:${t}:${a.id}"><b>${esc(a.name)}</b><span>${esc(a.desc)}</span></button>`).join('')}</div>`).join('')}<button class="pl" data-do="std">Back to the usual set</button>`;
  };
  const page = () => {
    const me = b.who, Q = rule(), net = b.with === 'net' || meet.on, W = score(b, Q.mode, Q.even, net), done = W[0] + W[1] + W[2], cs = R.comps(me), M = MODES.find(m => m.id === Q.mode)!, rec = done ? ` <span class="rec">${M.n}s ${net ? 'against other people' : 'so far'}: ${W[0]} won, ${W[1]} lost${W[2] ? `, ${W[2]} drawn` : ''}.</span>` : '', what = Q.even ? `Everyone fights at level ${EVEN_LV} with the same gear, so only skill decides.` : 'Everyone fights exactly as they are: own level, own gear, own good fortune.';
    const here = meet.room?.peers.filter(p => p.card) ?? [], late = here.find(p => !p.ok), none = Q.mode === 'band' && !cs.length, host = esc(meet.names[0] ?? ''), go = (act: string, t: string, off = false) => `<div class="fight"><button class="go" data-do="${act}" ${off ? 'disabled' : ''}>${t}</button></div>`;
    const there = here.map(p => { const c = p.card!, C = CLASS[c.hero.cls], n = esc(c.hero.name); return `<div class="far"><i data-face="peer:${p.n}" style="--c:${'#' + C.color.toString(16).padStart(6, '0')}"></i><div><b>${n}</b><span>${Q.even ? C.name : `${level(c.lv)}, ${C.name.toLowerCase()}`}${Q.mode === 'band' && c.comps.length ? `, with ${c.comps.map(q => esc(first(q))).join(', ')}` : ''}</span><span class="${p.ok ? 'yes' : 'dim'}">${p.ok ? 'Ready' : p.n ? 'Still choosing' : 'Decides the rules and starts the fight'}</span><small data-ms="${p.n}">${ping(p.ms)}</small></div></div>`; }).join('');
    return (guest() ? `<h2>${Q.even ? 'Balanced' : 'Unbalanced'} ${M.n.toLowerCase()}</h2><p>${Q.need === 1 ? 'One round' : `Best of ${Q.need * 2 - 1}`}, ${Q.secs ? (Q.secs === 60 ? 'a minute' : `${Q.secs / 60} minutes`) + ' each' : 'no time limit'}, ${Q.place === 'any' ? 'on any floor' : `on the ${PLACES.find(p => p.id === Q.place)!.n.toLowerCase()} floor`}. ${what}${rec}</p>` : `<div class="modes">${MODES.filter(m => m.id !== 'raid').map(m => `<button class="opt ${m.id === b.mode ? 'on' : ''}" aria-pressed="${m.id === b.mode}" data-do="mode:${m.id}"><b>${m.n}</b><span>${m.d}</span></button>`).join('')}</div>
      ${seg('even', b.even ? 1 : 0, [[1, 'Balanced'], [0, 'Unbalanced']])}<p class="dim">${what}${rec}</p>`) + `
      <div class="cols ar"><section><h3>Your hero</h3><div class="strip">${R.all.map(id => hero(id, id === me, 'who')).join('')}</div>${Q.even ? '<button class="pl" data-do="kit:1">Skills and awakenings</button>' : R.ready(me) ? `<h4>${esc(name(R, me))}’s level</h4>${seg('lv', b.lv, [10, 50, 100, 250, 500, 999].map(n => [n, n === 999 ? 'Max' : String(n)] as [number, string]))}` : ''}
      ${Q.mode === 'band' ? `<h3>Your companions<small>${cs.length} of ${SIX}</small></h3><div class="strip">${R.mates(me).map(id => mate(id, cs.includes(id))).join('')}</div><p class="dim">${!cs.length ? 'Pick between one and six.' : !net ? 'The other side brings as many as you do.' : Q.even ? 'Whoever brings fewer gets hired blades for the rest.' : 'Everybody brings whom they like.'}</p>` : ''}</section>
      <section><h3>Your opponent</h3>${meet.on ? '' : seg('with', net ? 'net' : 'cpu', [['cpu', 'The computer'], ['net', 'Another player']])}${net ? (meet.on ? `${there}<button class="pl" data-do="part">Leave ${here.map(p => esc(p.card!.hero.name)).join(' and ')}</button>` : meet.idle()) : `<div class="strip"><button class="hc any ${b.foe === 'any' ? 'on' : ''}" aria-pressed="${b.foe === 'any'}" data-do="foe:any"><i>?</i><b>Anyone</b><small>Surprise me</small></button>${R.all.map(id => hero(id, id === b.foe, 'foe')).join('')}</div><h4>How they fight</h4>${seg('brain', b.brain, BRAINS.map((q, i) => [i, q.n] as [number, string]))}<p class="dim">${BRAINS[b.brain].d}.</p>${b.even || R.save(b.foe) ? '' : `<h4>Their level</h4>${seg('gap', b.gap, [[0.75, 'Lower'], [1, 'Same as yours'], [1.3, 'Higher']])}`}`}
      ${guest() ? '' : `<h3>The floor</h3>${seg('place', b.place, [['any', 'Any'], ...PLACES.map(p => [p.id, p.n] as [string, string])])}<h4>Rounds</h4>${seg('need', b.need, [[1, 'One'], [2, 'Best of 3'], [3, 'Best of 5']])}<h4>Time for each</h4>${seg('secs', b.secs, [[60, '1 minute'], [120, '2 minutes'], [180, '3 minutes'], [0, 'No limit']])}`}</section></div>${!net ? go('start', 'Fight', none) : !meet.on ? '' : guest() ? go('ready', meet.room!.ok ? `Ready. ${host} starts the fight` : 'I’m ready', none) : go('start', late ? `Waiting for ${esc(late.card!.hero.name)}` : 'Fight', none || !!late)}`;
  };
  const draw = (top = false) => { const l = [...ui.panel.querySelectorAll('.strip')].map(e => e.scrollLeft); const at = document.activeElement?.id, typed = document.getElementById('in') as HTMLInputElement | null, sel = typed?.selectionStart ?? 0; ui.put(`<div class="arn">${meet.step ? meet.page() : sub === 'kit' ? kitPage() : page()}</div>`); const box = document.getElementById('in') as HTMLInputElement | null; if (box) { box.addEventListener('input', () => (meet.text = box.value)); box.addEventListener('keydown', e => { if (e.key === 'Enter') (box.nextElementSibling as HTMLElement).click(); }); if (at === 'in') { box.focus(); box.setSelectionRange(sel, sel); } } if (top) ui.body!.scrollTop = 0; else ui.panel.querySelectorAll('.strip').forEach((e, i) => (e.scrollLeft = l[i] ?? 0)); faces(ui, g, R); }, set = (o: Partial<Book>) => { Object.assign(b, o); keepBook(b); tell(); draw(); };
  meet.draw = () => { if (ui.panel.querySelector('.arn')) draw(); }; meet.pulse = () => { for (const p of meet.room?.peers ?? []) { const e = ui.panel.querySelector(`[data-ms="${p.n}"]`); if (e) e.textContent = ping(p.ms); } }; ready(ui, g, home); meet.look(true);
  const kit = (f: (e: { load: (string | null)[]; awake: string[] }) => void) => { const e = evenOf(R.card(b.who, 100, [])); f(e); set({ kits: { ...b.kits, [b.who]: e } }); };
  Object.assign(ui.acts, {
    mode: (v: string) => set({ mode: v as Mode }), even: (v: string) => set({ even: v === '1' }), who: (v: string) => set({ who: v }), lv: (v: string) => set({ lv: +v }), foe: (v: string) => set({ foe: v }), brain: (v: string) => set({ brain: +v }), gap: (v: string) => set({ gap: +v }), place: (v: string) => set({ place: v }), need: (v: string) => set({ need: +v }), secs: (v: string) => set({ secs: +v }),
    mate: (id: string) => { const l = R.comps(b.who), had = l.includes(id); if (!had && l.length >= SIX) { ui.toast('Six at most'); return; } set({ comps: { ...b.comps, [b.who]: had ? l.filter(c => c !== id) : [...l, id] } }); },
    kit: (v: string) => { sub = v ? 'kit' : ''; slot = 0; draw(true); }, slot: (v: string) => { slot = +v; draw(); }, put: (id: string) => kit(e => { const j = e.load.indexOf(id); if (j >= 0) e.load[j] = e.load[slot]; e.load[slot] = id; slot = (slot + 1) % 8; }), aw: (v: string) => { const [t, id] = v.split(':'); kit(e => { e.awake[+t] = id; }); }, std: () => { const k = { ...b.kits }; const c = R.card(b.who, 100, []); k[b.who] = { load: EVEN_LOAD[c.hero.cls].slice(), awake: [0, 1].map(i => CLASS[c.hero.cls].tree[i][0].id) }; set({ kits: k }); },
    with: (v: string) => { if (v === 'cpu' && meet.room) meet.leave(); set({ with: v }); }, invite: () => void meet.invite(rule(), own()), paste: () => { meet.err = meet.text = ''; meet.step = 'paste'; draw(true); document.getElementById('in')?.focus(); }, read: () => meet.asked(meet.text), answer: () => meet.answer(meet.text), accept: () => { set({ with: 'net' }); void meet.accept(own()); }, near: (id: string) => meet.near(id, own()), away: () => { meet.back(); ui.body!.scrollTop = 0; }, share: () => void meet.pass(true, t => ui.toast(t)), copy: (_: string, e: HTMLElement) => void meet.pass(false, t => { e.textContent = t; }), part: () => { meet.leave(); draw(); }, ready: () => { meet.room?.set({ card: own(), ok: !meet.room.ok }); draw(); },
    start: () => {
      if (b.with === 'net') { if (meet.room?.host && meet.room.all) { meet.room.set({ rule: rule(), card: own() }); if (meet.room.all) meet.room.go(); } return; }
      const mine = R.card(b.who), n = b.mode === 'band' ? mine.comps.length : 0; if (b.mode !== 'band') mine.comps = []; const id = b.foe === 'any' ? `ready:${pick(READY.filter(h => `ready:${h.name}` !== b.who)).name}` : b.foe, theirs = R.card(id, clamp(Math.round(R.lv(b.who) * b.gap), 1, MAX_LV), n ? fill(n, Math.random, R.save(b.who) ? [] : mine.comps) : []); if (b.even && !theirs.even && R.ready(id)) theirs.even = { load: EVEN_LOAD[theirs.hero.cls].slice(), awake: [0, 1].map(i => pick(CLASS[theirs.hero.cls].tree[i]).id) };
      const Q = rule(), who: Entry[] = [{ card: mine, team: 0, by: 'me' }, { card: theirs, team: 1, by: 'cpu', brain: b.brain }]; keepBook(b); queue++; out(); if (home) { g.stamp(); saveGame(home); } meet.close(); ui.fade(() => { ui.hide(); g.arena.begin(Q, who, home); });
    }
  }); draw();
}

/** How long a word takes to somebody and back. */
const ping = (ms: number) => (ms ? `${ms < 80 ? 'Good connection' : ms < 170 ? 'Fair connection' : 'Slow connection'}, ${Math.round(ms)} ms` : 'Connected');

/** The arena over the title view. With an invitation somebody has opened, it begins with that. */
export function arenaTitle(ui: Ui, g: Game, home: GameState | null, code = '') {
  let warned = 0; const away = () => { if (meet.on && performance.now() - warned > 5000) { warned = performance.now(); ui.toast(`Close once more to leave ${meet.names.join(' and ')}`); return; } meet.close(); queue++; if (home) ui.fade(() => { ui.hide(); g.start(home); }); else ui.title(); }; sub = ''; ui.show(`<div class="sheet wide"><header><h2>The Arena</h2><button class="x" data-do="back" aria-label="Close">✕</button></header><div class="body"></div></div>`, 'mid', () => { if (meet.step) ui.acts.away('', ui.panel); else if (sub) ui.acts.kit('', ui.panel); else away(); }); ui.acts = { back: away }; arenaPage(ui, g, home, () => {}); if (code) meet.asked(code);
}

/** Time out, in fights the world waits for. */
export function arenaPause(ui: Ui, g: Game) {
  const W = g.arena, menu = () => { ui.show(`<div class="sheet slim"><header><h2>${W.online ? 'The fight goes on' : 'Paused'}</h2><button class="x" data-do="close" aria-label="Close">✕</button></header><div class="body">${W.online ? `<p class="dim">${meet.room?.peers.filter(p => p.wire).map(p => `${esc(p.card?.hero.name ?? '')}: ${ping(p.ms).toLowerCase()}`).join('<br>')}</p>` : ''}<div class="col"><button class="go" data-do="close">Carry on</button>${W.online ? `<button data-do="auto">${W.auto ? 'Fight for yourself again' : 'Let the computer fight for you'}</button>` : ''}<button data-do="set">Settings</button><button data-do="give">Give up</button></div></div></div>`, 'mid', ui.resume); ui.acts = { close: () => ui.resume(), set, auto: () => { W.auto = !W.auto; ui.resume(); }, give: () => { W.yield(); arenaEnd(ui, g); } }; }, set = () => { ui.show(`<div class="sheet"><header><h2>Settings</h2><button class="x" data-do="back" aria-label="Back">✕</button></header><div class="body"></div></div>`, 'mid', menu); ui.acts = { back: menu }; ui.settings(); }; ui.halt(); menu();
}

/** How it went. Between two devices the others are still there afterwards, until somebody leaves. */
export function arenaEnd(ui: Ui, g: Game) {
  const W = g.arena, R = W.rule!, me = W.me!, foe = W.seats.find(q => q.team !== me.team)!, w = W.winner, mine = W.wins[me.team], theirs = W.wins[1 - me.team], online = W.online, { note, cut } = W; if (!cut) { const b = openBook(); score(b, R.mode, R.even, online)[w < 0 ? 2 : w === me.team ? 0 : 1]++; keepBook(b); }
  const row = (n: string, x: number, y: number) => `<tr><td class="${x > y ? 'up' : ''}">${fmt(x)}</td><th scope="row">${n}</th><td class="${y > x ? 'up' : ''}">${fmt(y)}</td></tr>`, a = me.n, c = foe.n, leave = (again: boolean) => { const h = W.home; if (!again) meet.close(); ui.fade(() => { ui.hide(); g.end(); if (again || !h) { ui.title(); if (again) arenaTitle(ui, g, h); } else g.start(h); }); };
  const go = () => { const M = meet.room; if (M?.host && M.ok && M.all) M.go(); }, show = () => {
    const M = meet.room, on = meet.on, n = esc(meet.names.join(' and ') || foe.f.name), wants = on && !M!.ok && M!.all, news = note ? `${esc(note)}.` : online && !on ? `${n} has left.` : on && !M!.host && JSON.stringify(M!.rule) !== JSON.stringify({ ...M!.rule, mode: R.mode, even: R.even, need: R.need, secs: R.secs }) ? `${n} has changed the rules. They are under “Change something”.` : wants && M!.host ? `${n} would like to fight again.` : '';
    ui.show(`<div class="sheet slim"><header><h2>${cut ? 'Cut short' : w < 0 ? 'Nobody wins' : w === me.team ? 'Victory' : 'Defeat'}</h2></header><div class="body"><div class="vs"><b>${esc(me.f.name)}</b><em>${mine} : ${theirs}</em><b>${esc(foe.f.name)}</b></div>${news ? `<p class="news" role="status">${news}</p>` : ''}<table class="tally"><tbody>${row('Damage dealt', a.dealt, c.dealt)}${row('Hardest blow', a.best, c.best)}${row('Parries', a.parry, c.parry)}${row('Perfect evades', a.evade, c.evade)}${row('Shots turned', a.turn, c.turn)}${R.mode === 'duel' ? '' : row('Helped up', a.lifts, c.lifts)}</tbody></table><div class="row">${online && !on ? '' : `<button class="go" data-do="again" ${online && M!.ok ? 'disabled' : ''}>${online && M!.ok ? `Waiting for ${n}` : 'Fight again'}</button>`}<button data-do="change">Change something</button><button data-do="leave">${W.home ? 'Back to your legacy' : 'Leave'}</button></div></div></div>`, 'mid', null);
    ui.acts = { again: () => { if (!online) { ui.fade(() => { ui.hide(); W.again(); }); return; } M!.set({ ok: true }); show(); go(); }, change: () => leave(true), leave: () => leave(false) };
  }; ui.halt(); show(); if (online) meet.draw = () => { if (!ui.panel.querySelector('.tally')) return; show(); go(); };
}
