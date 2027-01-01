import { audio } from '../core/audio';
import { esc, hashStr } from '../engine/util';
import { CUTS, DYES, GARB, GARBS, type Garb } from '../data/clothes';
import { WORN } from '../data/items';
import { OUTFIT } from '../data/outfits';
import { POI } from '../data/world';
import type { Game } from '../game/game';
import { Rig } from '../engine/rig';
import * as book from '../game/shop';
import { spin } from './maker';
import { split } from './pages';
import type { Ui } from './ui';

/* Clothes for gold. Every town has a tailor with cuts of its own, each in the town's four dyes, and everything ever bought hangs under Gear, Clothes. All pictures are of the hero. */
const fmt = (n: number) => Math.round(n).toLocaleString('en-US'), hex = (n: number) => '#' + n.toString(16).padStart(6, '0');
const plain = (id: string) => (GARB[id] ? GARB[id].cut.name : WORN[id].name.replace(/^Outfit: /, '')), about = (id: string) => (id === 'o_class' ? 'The colours of your path, and your own armour over them' : GARB[id]?.cut.has ?? OUTFIT[id]?.has ?? 'Your own clothes in other colours');
/** The hero, dressed in something. */
const as = (g: Game, id: string) => g.heroLook({ ...g.s, cos: { ...g.s.cos, outfit: id } });
const card = (id: string, sel: boolean, sub: string, tag = '') => `<div class="fit ${sel ? 'on' : ''}"><button data-do="sel:${id}" aria-pressed="${sel}"><i data-fit="${id}"></i><b>${esc(plain(id))}</b><small>${sub}</small></button>${tag}</div>`;
const dyes = (town: string, n: number) => `<div class="dyes">${DYES[town].map((d, i) => `<button class="${i === n ? 'on' : ''}" data-do="dye:${i}" aria-pressed="${i === n}" style="background:linear-gradient(120deg,${hex(d.c[0])} 0 34%,${hex(d.c[2])} 34% 68%,${hex(d.c[3])} 68%)"><span>${d.name}</span></button>`).join('')}</div>`;

/** Pictures are drawn one at a time between frames, so that the page is there at once and fills in. */
let queue = 0;
function pictures(ui: Ui, g: Game) {
  const mine = ++queue, hero = hashStr(JSON.stringify([g.s.hero, g.s.flags.hatless, g.s.flags.mantle, g.s.cos.mantle, g.s.equip.chest?.ilv, g.s.equip.head?.ilv, g.s.flags.showHelm]));
  const next = () => { if (mine !== queue) return; const el = ui.panel.querySelector('i[data-fit]') as HTMLElement | null; if (!el) return; const id = el.dataset.fit!; const was = g.faces.has(`fit:${id}:${hero}`); el.removeAttribute('data-fit'); const url = g.picture(`fit:${id}:${hero}`, as(g, id), null, 210, 280, true); if (url) el.style.backgroundImage = `url(${url})`; setTimeout(next, was ? 0 : 20); };
  setTimeout(next, 30);
}

/* ---------- The tailor ---------- */
const at: Record<string, { dye: number; cut: string; tab: string }> = {};
export function tailorShop(ui: Ui, g: Game, poi: string) {
  const s = g.s, q = (at[poi] ??= { dye: 0, cut: '', tab: 'buy' }), who = g.npcs.find(f => f.npc.shop === 'tailor' && f.npc.poi === poi)?.name ?? POI[poi].name, off = g.story.discount(), here = GARBS.filter(o => o.town === poi), cuts = [...new Set(here.map(o => o.cut))], cost = (o: Garb) => Math.round(o.cost * off), of = (cut: string) => here.find(o => o.cut.id === cut && o.dye === DYES[poi][q.dye])!; let open = false;
  const state = (o: Garb) => (s.cos.outfit === o.id ? '<i class="up">Worn</i>' : s.cos.own.includes(o.id) ? '<i class="up">Yours</i>' : `<i class="gp ${s.gold < cost(o) ? 'no' : ''}">◉ ${fmt(cost(o))}</i>`);
  const draw = () => {
    ui.panel.querySelector('nav')!.innerHTML = [['buy', 'Clothes'], ['mine', 'Your wardrobe']].map(([k, n]) => `<button class="${k === q.tab ? 'on' : ''}" data-do="tb:${k}">${n}</button>`).join(''); ui.purse();
    if (q.tab === 'mine') { wardrobe(ui, g, () => ui.shop('tailor:' + poi)); ui.acts.close = () => ui.resume(); ui.acts.tb = tb; return; }
    const o = q.cut ? of(q.cut) : null, have = !!o && s.cos.own.includes(o.id), on = !!o && s.cos.outfit === o.id;
    const det = !o ? '<p class="dim">Tap something to see all of it.</p>' : `<div class="worn2"><i data-fit="${o.id}"></i><div><h3>${esc(o.cut.name)}</h3><small>${esc(o.cut.has)}, in ${esc(o.dye.name)}</small><p class="lore">${esc(o.cut.desc)}</p>${o.cut.town !== poi ? `<p class="dim">A cut from ${POI[o.cut.town].name}.</p>` : ''}</div></div>${dyes(poi, q.dye)}<div class="row">${have ? `<button class="go" data-do="wear:${o.id}" ${on ? 'disabled' : ''}>${on ? 'Worn' : 'Wear it'}</button>` : `<button class="go" data-do="buy" ${s.gold < cost(o) ? 'disabled' : ''}>Buy for ${fmt(cost(o))} gold</button>`}<button data-do="try">Try it on</button></div>${!have && s.gold < cost(o) ? `<p class="dim">You have ${fmt(s.gold)}.</p>` : ''}<p class="dim">Clothes change how you look and nothing else. Your gear keeps working underneath.</p>`;
    ui.put(split({ cls: 'wardrobe', open, k: 'c' + q.cut, head: `<div class="bar2"><h2>${esc(who)}</h2>${off < 1 ? '<p class="dim">Friend’s price: ten percent off.</p>' : ''}</div>${dyes(poi, q.dye)}`, list: `<div class="fits few">${cuts.map(c => { const w = of(c.id); return card(w.id, c.id === q.cut, c.town === poi ? 'Made here' : `From ${POI[c.town].name}`, state(w)); }).join('')}</div>`, det })); pictures(ui, g);
  };
  const tb = (v: string) => { q.tab = v; open = false; main(); ui.top(); };
  const main = () => {
    ui.acts = { close: () => ui.resume(), tb, shut: () => { open = false; draw(); }, sel: v => { q.cut = GARB[v].cut.id; open = true; draw(); }, dye: v => { q.dye = +v; draw(); }, wear: v => { put(g, v); draw(); },
      buy: () => { const o = of(q.cut); if (!o || s.cos.own.includes(o.id) || s.gold < cost(o)) return; s.gold -= cost(o); s.cos.own.push(o.id); put(g, o.id); audio.play('coin'); draw(); },
      try: () => room(ui, g, cuts.map(c => of(c.id).id), of(q.cut).id, id => { q.cut = GARB[id].cut.id; ui.shop('tailor:' + poi); }, id => (s.cos.own.includes(id) ? '' : `◉ ${fmt(cost(GARB[id]))}`)) };
    draw();
  };
  main();
}
const put = (g: Game, id: string) => { g.s.cos.outfit = id; g.dressHero(); audio.play('block', 0.4); };

/* ---------- Everything there is to wear ---------- */
/** What hangs in the wardrobe: your own clothes, whatever was bought for gold or Gilt, and whatever was bought with money. */
export const closet = (g: Game) => { const s = g.s, lasting = book.lasting(); return [...new Set(['o_class', ...s.cos.own])].filter(id => WORN[id]?.kind === 'outfit' && !WORN[id].cash).concat(Object.keys(OUTFIT).filter(id => lasting.has(id))); };
let sel = '';
/** `top` is whatever stands above it on the page it is shown on. */
export function wardrobe(ui: Ui, g: Game, again: () => void, top = '') {
  const s = g.s, L = closet(g); let open = false; if (!L.includes(sel)) sel = L.includes(s.cos.outfit) ? s.cos.outfit : 'o_class';
  const draw = () => {
    const on = s.cos.outfit === sel, G = GARB[sel], kind = (id: string) => (id === 'o_class' ? 'What you set out in' : GARB[id] ? `${GARB[id].dye.name}, ${POI[GARB[id].town].name}` : OUTFIT[id] ? 'Premium outfit' : 'From the Gilt Store');
    const det = `<div class="worn2"><i data-fit="${sel}"></i><div><h3>${esc(plain(sel))}</h3><small>${esc(about(sel))}${G ? `, in ${esc(G.dye.name)}` : ''}</small><p class="lore">${esc(G?.cut.desc ?? OUTFIT[sel]?.desc ?? WORN[sel].desc)}</p></div></div><div class="row"><button class="go" data-do="wear:${sel}" ${on ? 'disabled' : ''}>${on ? 'Worn' : 'Wear it'}</button><button data-do="look">Turn it round</button></div>`;
    ui.put(split({ cls: 'wardrobe', open, k: 'w' + sel, head: `${top}<div class="bar2"><label class="chk"><input type="checkbox" data-do="hat" ${s.flags.hatless ? '' : 'checked'}> Wear the hats</label><p class="dim">${L.length < 3 ? `There is a tailor in every town, and ${CUTS.length} different things to wear between them.` : `${L.length} to choose from.`}</p></div>`, list: `<div class="fits few">${L.map(id => card(id, id === sel, kind(id), s.cos.outfit === id ? '<i class="up">Worn</i>' : '')).join('')}</div>`, det })); pictures(ui, g);
  };
  Object.assign(ui.acts, { shut: () => { open = false; draw(); }, sel: (v: string) => { sel = v; open = true; draw(); }, wear: (v: string) => { put(g, v); draw(); }, hat: () => { s.flags.hatless = !s.flags.hatless; g.dressHero(); draw(); }, look: () => room(ui, g, L, sel, id => { sel = id; again(); }, () => '') });
  draw();
}

/* ---------- In front of the mirror ---------- */
function room(ui: Ui, g: Game, L: string[], first: string, done: (id: string) => void, tag: (id: string) => string) {
  const time = g.env.time; let i = Math.max(0, L.indexOf(first)), gone = false; queue++; g.mode = 'title'; g.hud.show(false); g.stageAt = 'wear';
  const back = () => { if (gone) return; gone = true; g.setStage(null); g.env.time = time; g.dressHero(); g.camSnap = true; g.mode = 'menu'; g.hud.show(true); done(L[i]); }, stage = () => { const r = new Rig(as(g, L[i])); r.hero = true; g.setStage(r, g.heroWeapon(g.s) ?? undefined); };
  const draw = () => {
    const id = L[i], G = GARB[id], on = g.s.cos.outfit === id, yours = !tag(id);
    ui.show(`<div class="spin low"><button data-do="turn">Turn</button><button data-do="step:-1" aria-label="The one before">‹</button><button data-do="step:1" aria-label="The next one">›</button></div><div class="mk tryon"><header><button class="x" data-do="back" aria-label="Back">‹</button><small>${i + 1} of ${L.length}</small></header><div class="body"><h2>${esc(plain(id))}</h2><p class="lore">${esc(G?.cut.desc ?? OUTFIT[id]?.desc ?? WORN[id].desc)}</p><p>${esc(about(id))}${G ? `, in ${esc(G.dye.name)}` : ''}.</p><p class="dim">Only how you look. Your gear keeps working underneath.</p></div><footer>${yours ? `<button class="go" data-do="wear" ${on ? 'disabled' : ''}>${on ? 'Worn' : 'Wear it'}</button>` : `<button class="go" data-do="back">Back to the tailor</button><span class="gp">${tag(id)}</span>`}</footer></div>`, 'make', back);
    ui.acts = { back, turn: () => g.turnStage(Math.PI / 2), step: v => { i = (i + +v + L.length) % L.length; draw(); stage(); }, wear: () => { g.s.cos.outfit = id; audio.play('block', 0.4); back(); } };
  };
  draw(); stage(); spin(ui, g);
}
