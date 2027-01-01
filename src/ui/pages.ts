import { audio } from '../core/audio';
import { esc, fmt } from '../engine/util';
import { AWAKE_LV, CLASS, awakeCost, type Awaken } from '../data/classes';
import { ENEMY } from '../data/enemies';
import { ITEM, ITEMS, MAX_UP, RARITY, SLOTS, gearPrice, makeGear, rollRarity, upCost, type Gear, type Slot } from '../data/items';
import { PASSIVE, PASSIVES, PASSIVE_LV, type Feat, type Passive } from '../data/passives';
import { VOICES } from '../data/people';
import { ROAD, ROADS, awakeOf, choices, walked } from '../data/roads';
import { GOOD, price } from '../data/shop';
import { MAX_RANK, SKILL, SKILLS, buffText, evolveText, rankMul, type Skill } from '../data/skills';
import { POI, POIS } from '../data/world';
import { canKnow, done as done_, knows, learnPassive } from '../game/feats';
import type { Game } from '../game/game';
import { questLv } from '../game/lands';
import { awaken, canAwaken, canLearn, gearAtk, gearDef, learn, learnCost, rankCost, rankLv, rankUp, resonance, titleOf } from '../game/state';
import { EL, ELEMENTS } from '../engine/vfx';
import { clamp, hashStr, rng } from '../engine/util';
import { knotSvg } from '../engine/knot';
import { QUESTS } from '../story/quests';
import type { Mods } from '../data/classes';
import { elC, elIcon, passIcon, skillIcon, slotIcon } from './icons';
import { shopPage } from './shop';
import { tailorShop, wardrobe } from './tailor';
import type { Ui } from './ui';

/* The pages of the menu that are a list of things: the list on one side, and everything there is to say about one of them on the other.
 * On a phone held upright the details come up from below instead, once something has been tapped. */
interface Split { head?: string; list: string; det: string; open: boolean; k?: string; cls?: string }
export const split = (o: Split) => `<div class="split ${o.cls ?? ''} ${o.open ? 'open' : ''}">${o.head ? `<div class="top">${o.head}</div>` : ''}<div class="lst">${o.list}</div><aside class="det" data-k="${esc(o.k ?? '')}"><button class="x shut" data-do="shut" aria-label="Close">✕</button>${o.det}</aside></div>`;
const tile = (act: string, on: boolean, ic: string, name: string, sub: string, o: { c?: string; cls?: string; more?: string } = {}) => `<button class="tile ${on ? 'on' : ''} ${o.cls ?? ''}" data-do="${act}" aria-pressed="${on}"${o.c ? ` style="--c:${o.c}"` : ''}>${ic}<span><b>${esc(name)}</b><small>${sub}</small></span>${o.more ?? ''}</button>`;
const head = (ic: string, name: string, sub: string, c = '') => `<header${c ? ` style="--c:${c}"` : ''}>${ic}<div><h3>${esc(name)}</h3><small>${sub}</small></div></header>`;
const kv = (L: [string, string | number][]) => `<div class="kv sm">${L.map(([n, v]) => `<div><span>${n}</span><b>${v}</b></div>`).join('')}</div>`;
const chips = (act: string, L: [string, string, string?][], on: string) => `<div class="chips">${L.map(([k, n, c]) => `<button class="${k === on ? 'on' : ''}"${c ? ` style="--c:${c}"` : ''} data-do="${act}:${k}">${n}</button>`).join('')}</div>`;
const pts = (n: number) => `${n} skill point${n === 1 ? '' : 's'}`;

/* ---------- Gear ---------- */
const stat = (q: Gear) => (q.slot === 'weapon' ? gearAtk(q) : gearDef(q)), statN = (q: Gear) => `${fmt(stat(q))} ${q.slot === 'weapon' ? 'attack' : 'defence'}`;
const delta = (q: Gear, c?: Gear) => { const d = stat(q) - (c ? stat(c) : 0); return !d || q === c ? '' : `<i class="${d > 0 ? 'up' : 'dn'}">${d > 0 ? '▲' : '▼'} ${fmt(Math.abs(d))}</i>`; };
const kindOf = (q: Gear) => (q.wt ? q.wt[0].toUpperCase() + q.wt.slice(1) : SLOTS.find(s => s.id === q.slot)!.name);
const nameOf = (q: Gear) => q.name + (q.up ? ` +${q.up}` : '');
const gearTile = (g: Game, q: Gear, on: boolean, act = 'sel:' + q.uid, more?: string) => tile(act, on, slotIcon(q.slot, q.wt), nameOf(q), `${statN(q)}, level ${q.ilv}`, { c: RARITY[q.rar].c, more: more ?? delta(q, g.s.equip[q.slot]) });
function gearDet(ui: Ui, g: Game, q: Gear, foot: string) {
  const R = RARITY[q.rar], worn = g.s.equip[q.slot], mine = worn === q;
  return `${head(slotIcon(q.slot, q.wt), nameOf(q), `${R.name} ${kindOf(q).toLowerCase()}${q.el ? `, ${EL[q.el].name.toLowerCase()}` : ''}, level ${q.ilv}`, R.c)}<p class="big">${statN(q)} ${mine ? '' : delta(q, worn)}</p>${ui.mods(q.mods) ? `<div class="mods">${ui.mods(q.mods)}</div>` : ''}${q.lore ? `<p class="lore">${esc(q.lore)}</p>` : ''}${foot}${worn && !mine ? `<h4>Worn now</h4><p>${esc(nameOf(worn))}, ${statN(worn)}</p><div class="mods dim">${ui.mods(worn.mods)}</div>` : ''}`;
}
export function gearPage(ui: Ui, g: Game) {
  let f: Slot | 'all' | 'items' | 'wear' = ui.ctx.gf ?? 'all', sel: number | string = g.s.equip.weapon?.uid ?? -1, open = false; const prof = CLASS[g.s.hero.cls].prof;
  const shelves = () => chips('flt', [['all', 'Everything'], ...SLOTS.map(x => [x.id, x.name] as [string, string]), ['items', 'Items'], ['wear', 'Clothes']], f);
  if (f === 'wear') { ui.acts.flt = (v: string) => { ui.ctx.gf = v; ui.menu('gear'); }; wardrobe(ui, g, () => { ui.ctx.gf = 'wear'; ui.menu('gear'); }, shelves()); return; }
  const draw = () => {
    const s = g.s; ui.ctx.gf = f; const order = (q: Gear) => SLOTS.findIndex(x => x.id === q.slot), bag = s.bag.filter(q => f === 'all' || q.slot === f).sort((a, b) => order(a) - order(b) || b.ilv * RARITY[b.rar].m - a.ilv * RARITY[a.rar].m), worn = Object.values(s.equip) as Gear[], q = [...worn, ...s.bag].find(o => o.uid === sel), it = typeof sel === 'string' ? ITEM[sel] : undefined, on = !!q && worn.includes(q);
    const det = q ? gearDet(ui, g, q, on ? `<div class="row"><button data-do="off:${q.slot}" ${q.slot === 'weapon' ? 'disabled' : ''}>Take it off</button></div>${q.slot === 'weapon' ? `<p class="dim">${CLASS[s.hero.cls].name} training suits ${prof.join(', ')}: 12% more attack.</p>` : ''}` : `<div class="row"><button class="go" data-do="eq:${q.uid}">Equip</button><button data-do="scrap:${q.uid}">${q.set ? 'Put it away' : 'Break it down'}</button></div>${q.set ? '' : `<p class="dim">Breaking it down gives ${oreOf(q)} ore.</p>`}`)
      : it ? `${head(`<b class="gl">${it.icon}</b>`, it.name, `You have ${s.items[it.id] ?? 0}`)}<p>${it.desc}</p>${it.use && !it.use.revive ? `<div class="row"><button class="${s.quick === it.id ? '' : 'go'}" data-do="quick:${it.id}" ${s.quick === it.id ? 'disabled' : ''}>${s.quick === it.id ? 'On the quick button' : 'Keep it on the quick button'}</button></div>` : ''}` : '<p class="dim">Tap something to see all of it.</p>';
    ui.put(split({ cls: 'gear', open, k: String(sel), det, head: shelves(), list: `<div class="two-up"><section class="wornl"><h4>Worn</h4>${SLOTS.map(({ id, name }) => { const w = s.equip[id]; return w ? gearTile(g, w, sel === w.uid, undefined, '') : `<div class="tile none">${slotIcon(id)}<span><b>${name}</b><small>Empty</small></span></div>`; }).join('')}<label class="chk"><input type="checkbox" ${s.flags.showHelm ? 'checked' : ''} data-do="helm"> Show headgear</label></section><section><h4>${f === 'items' ? 'In your pockets' : 'In your bag'}</h4><div class="tiles">${f === 'items' ? ITEMS.filter(i => (s.items[i.id] ?? 0) > 0).map(i => tile('sel:' + i.id, sel === i.id, `<b class="gl">${i.icon}</b>`, i.name, `You have ${s.items[i.id]}`, { more: s.quick === i.id ? '<i class="up">Quick</i>' : '' })).join('') || '<p class="dim">Nothing in your pockets.</p>' : bag.map(w => gearTile(g, w, sel === w.uid)).join('') || '<p class="dim">Nothing here yet. Chests, foes and shops all help.</p>'}</div>${f === 'all' && bag.length > 6 ? '<button class="sec" data-do="junk">Break down all Common and Fine gear</button>' : ''}</section></div>` }));
  };
  const oreOf = (q: Gear) => 1 + q.rar + Math.floor(q.ilv / 100), scrap = (q: Gear) => { g.s.bag = g.s.bag.filter(o => o !== q); if (q.set) return; /* It waits in the shop, free of charge. Ore for it would be ore without end. */ g.s.items.ore = (g.s.items.ore ?? 0) + oreOf(q); }, next = () => { sel = g.s.equip.weapon?.uid ?? -1; open = false; };
  Object.assign(ui.acts, {
    shut: () => { open = false; draw(); }, sel: (v: string) => { sel = ITEM[v] ? v : +v; open = true; draw(); }, flt: (v: string) => { const was = f; f = v as typeof f; open = false; if (f === 'wear' || was === 'wear') { ui.ctx.gf = f; ui.menu('gear'); } else draw(); }, eq: (v: string) => { ui.equip(+v); sel = +v; open = false; draw(); },
    off: (v: string) => { const q = g.s.equip[v as Slot]; if (q) { delete g.s.equip[v as Slot]; g.s.bag.push(q); g.refresh(); g.dressHero(); } draw(); }, scrap: (v: string) => { const q = g.s.bag.find(o => o.uid === +v); if (q) scrap(q); next(); draw(); }, junk: () => { g.s.bag.filter(q => q.rar < 2 && !q.uniq).forEach(scrap); next(); draw(); },
    helm: () => { g.s.flags.showHelm = !g.s.flags.showHelm; g.dressHero(); }, quick: (v: string) => { if (ITEM[v].use && !ITEM[v].use!.revive) g.s.quick = v; draw(); }
  }); draw();
}

/* ---------- Skills and passives ---------- */
/** Damage, cost and the rest of a skill at a rank. */
export function skillFacts(g: Game, k: Skill, r: number) {
  const n = k.p.n && ['bolt', 'flurry', 'rain', 'strike'].includes(k.b) ? k.p.n : k.p.ticks ?? 1, one = g.d.mult(k.type, k.el) * rankMul(r), L: [string, string | number][] = [[k.type === 'support' ? 'Power' : 'Damage', k.b === 'art' ? `${fmt(one * k.p.all)} in all` : k.m ? fmt(one * k.m) + (n > 1 ? ` × ${n}` : '') : '-'], ['Ki', k.cost], ['Ready again', `${k.cd}s`]];
  if (k.b === 'art') L.push(['Reach', `${k.p.r} strides`]); if (k.p.mods) L.push(['Effect', esc(buffText(k.p.mods))]); return kv(L);
}
const pace = (g: Game, f: Feat) => { const n = done_(g.s, f); return `<div class="feat"><p>${f.say}${f.legend ? ' <b>on Legend</b>' : ''}</p><div class="xpb"><i style="width:${(n / f.n) * 100}%"></i></div><small>${fmt(n)} of ${fmt(f.n)}</small></div>`; };
const from = (k: Skill) => (k.src === 'path' ? `Level ${k.lv}` : k.src === 'tome' ? 'Sold as a tome' : k.src === 'prem' ? 'Premium' : 'A lost art');
const shopLink = (id: string) => `<button data-do="cash:${id}">In the shop, ${price(GOOD[id].cents)}</button>`;
type What = 'skills' | 'passives';
export function skillsPage(ui: Ui, g: Game) {
  let what: What = ui.ctx.sw ?? 'skills', f: string = ui.ctx.sf ?? 'known', sel = g.s.load.find(Boolean) ?? '', open = false, pf: string = ui.ctx.pf ?? 'all', psel = '';
  const page = () => (g.s.page ? 'the second four' : 'the first four');
  const skillDet = (k: Skill) => {
    const s = g.s, r = s.skills[k.id] ?? 0, at = s.load.indexOf(k.id); let foot = '';
    if (r) foot = `<h4>${at >= 0 ? `In slot ${at + 1}. Tap another to move it` : 'Put it in a slot'}</h4><div class="slotsl">${s.load.map((id, i) => `<button data-do="slot:${i}" class="${i === 4 ? 'gap' : ''} ${id === k.id ? 'on' : ''}" aria-label="Slot ${i + 1}${id ? `, now ${esc(SKILL[id].name)}` : ''}">${id ? skillIcon(SKILL[id]) : '<u></u>'}<small>${i + 1}</small></button>`).join('')}</div>${r < MAX_RANK ? `<div class="row"><button class="go" data-do="rank:${k.id}" ${s.kp >= rankCost(r) && s.lv >= rankLv(r) ? '' : 'disabled'}>Rank ${r + 1} for ${pts(rankCost(r))}</button></div><p class="dim">${s.lv < rankLv(r) ? `Needs level ${rankLv(r)}. ` : ''}Each rank adds 12%. Ranks 5 and 10: ${evolveText(k)}.</p>` : '<p class="dim">Mastered.</p>'}`;
    else if (k.src === 'path') foot = `<div class="row"><button class="go" data-do="learn:${k.id}" ${canLearn(s, k.id) ? '' : 'disabled'}>Learn for ${pts(learnCost(k.id))}</button></div>${s.lv < k.lv ? `<p class="dim">Needs level ${k.lv}.</p>` : ''}`;
    else if (k.src === 'prem') foot = `<h4>How to get it</h4>${pace(g, k.feat!)}<div class="row">${shopLink('t_' + k.id)}</div><p class="dim">It can be used from level ${PASSIVE_LV}.</p>`;
    else foot = `<p class="dim">${k.src === 'tome' ? 'Tome sellers in the towns have this one.' : 'A lost art. It’s found in deep places.'}</p>`;
    return `${head(skillIcon(k), k.name, `${EL[k.el].name}, ${k.type}${r ? `, rank ${r}` : ''}`, elC(k.el))}<p class="lore">${esc(k.desc)}</p>${skillFacts(g, k, Math.max(1, r))}${foot}`;
  };
  const passDet = (p: Passive) => {
    const s = g.s, has = knows(s, p.id), off = s.idle.includes(p.id), ready = s.lv >= PASSIVE_LV; let foot = '';
    if (has) foot = `<div class="row"><button class="${off ? 'go' : ''}" data-do="turn:${p.id}" ${ready ? '' : 'disabled'}>${off ? 'Switch it on' : 'Switch it off'}</button></div>${ready ? '' : `<p class="dim">It starts to work at level ${PASSIVE_LV}.</p>`}`;
    else if (p.src === 'path') foot = `<div class="row"><button class="go" data-do="know:${p.id}" ${canKnow(s, p.id) ? '' : 'disabled'}>Learn for ${pts(p.kp!)}</button></div><p class="dim">${s.lv < p.lv ? `Needs level ${p.lv}. ` : ''}Tome sellers have it too, for ${fmt(p.price!)} gold.</p>`;
    else if (p.src === 'feat') foot = `<h4>How to get it</h4>${pace(g, p.feat!)}<p class="dim">Tome sellers have it too, for ${fmt(p.price!)} gold.</p>`;
    else foot = `<h4>How to get it</h4>${pace(g, p.feat!)}<div class="row">${shopLink('v_' + p.id)}</div>`;
    return `${head(passIcon(p), p.n, p.src === 'prem' ? 'Premium passive' : 'Passive')}<p class="big2">${esc(p.say)}.</p><p class="lore">${esc(p.d)}</p>${foot}`;
  };
  const passState = (p: Passive) => { const s = g.s; return knows(s, p.id) ? (s.lv < PASSIVE_LV ? `From level ${PASSIVE_LV}` : s.idle.includes(p.id) ? 'Switched off' : 'Working') : p.src === 'path' ? `Level ${p.lv}, ${pts(p.kp!)}` : `${Math.floor((done_(s, p.feat!) / p.feat!.n) * 100)}% done`; };
  const draw = () => {
    const s = g.s; Object.assign(ui.ctx, { sw: what, sf: f, pf }); const seg = `<div class="seg big">${([['skills', 'Skills'], ['passives', 'Passives']] as const).map(([k, n]) => `<button class="${k === what ? 'on' : ''}" data-do="what:${k}">${n}</button>`).join('')}</div>`, have = `<b class="kp">${pts(s.kp)}</b>`;
    if (what === 'skills') {
      const L = SKILLS.filter(k => (f === 'known' ? s.skills[k.id] : f === 'prem' ? k.src === 'prem' : f === 'all' || k.el === f)).sort((a, b) => (f === 'prem' ? 0 : a.lv - b.lv)), k = SKILL[sel];
      ui.put(split({ open, k: sel, head: `<div class="bar2">${seg}<div class="load" aria-label="Skills in use">${s.load.map((id, i) => `<button data-do="${id ? 'sel:' + id : 'none'}" class="${i === 4 ? 'gap' : ''} ${id && id === sel ? 'tgt' : ''}" aria-label="Slot ${i + 1}">${id ? skillIcon(SKILL[id]) : '<u></u>'}<small>${i + 1}</small></button>`).join('')}</div>${have}</div>${chips('el', [['known', 'Known'], ['all', `All ${SKILLS.length}`], ['prem', 'Premium'], ...ELEMENTS.map(e => [e, EL[e].name, elC(e)] as [string, string, string])], f)}`,
        list: `<div class="tiles">${L.map(q => { const r = s.skills[q.id] ?? 0; return tile('sel:' + q.id, sel === q.id, skillIcon(q), q.name, r ? `Rank ${r}${s.load.includes(q.id) ? `, slot ${s.load.indexOf(q.id) + 1}` : ''}` : from(q), { c: elC(q.el), cls: r ? '' : 'un' }); }).join('') || '<p class="dim">Nothing yet.</p>'}</div>`,
        det: k ? skillDet(k) : `<p class="dim">Tap a skill to see what it does. Two sets of four can be carried, and swapped in a fight with ${g.input.lastDevice === 'touch' ? 'the small arrow button' : 'Q'}. You have ${page()} in hand.</p>` })); return;
    }
    const G: [string, string, Passive[]][] = [['path', 'Learned', PASSIVES.filter(p => p.src === 'path')], ['feat', 'Earned', PASSIVES.filter(p => p.src === 'feat')], ['prem', 'Premium', PASSIVES.filter(p => p.src === 'prem')]], show = (p: Passive) => pf === 'all' || (pf === 'mine' ? knows(s, p.id) : p.src === pf), p = PASSIVE[psel], mine = PASSIVES.filter(q => knows(s, q.id)).length;
    ui.put(split({ open, k: psel, head: `<div class="bar2">${seg}<p class="dim">${s.lv < PASSIVE_LV ? `Passives begin to work at level ${PASSIVE_LV}. What you do counts from today.` : `You know ${mine} of ${PASSIVES.length}. They all work at the same time.`}</p>${have}</div>${chips('pf', [['all', 'All'], ['mine', 'Yours'], ['path', 'Learned'], ['feat', 'Earned'], ['prem', 'Premium']], pf)}`,
      list: G.map(([, n, L]) => { const q = L.filter(show); return q.length ? `<h4>${n}</h4><div class="tiles">${q.map(x => tile('psel:' + x.id, psel === x.id, passIcon(x), x.n, passState(x), { cls: `${knows(s, x.id) ? '' : 'un'} ${x.src === 'prem' ? 'prem' : ''}` })).join('')}</div>` : ''; }).join('') || '<p class="dim">None yet.</p>', det: p ? passDet(p) : '<p class="dim">Tap one to see what it does and how to get it.</p><p class="dim"><b>Learned</b> with skill points, <b>earned</b> by what you do, or bought as tomes in the towns. <b>Premium</b> ones are earned on Legend, or bought in the shop.</p>' }));
  };
  Object.assign(ui.acts, {
    shut: () => { open = false; draw(); }, what: (v: string) => { what = v as What; open = false; draw(); ui.top(); }, el: (v: string) => { f = v; open = false; draw(); ui.top(); }, pf: (v: string) => { pf = v; open = false; draw(); ui.top(); }, sel: (v: string) => { sel = v; open = true; draw(); }, psel: (v: string) => { psel = v; open = true; draw(); }, none: () => {},
    learn: (v: string) => { if (learn(g.s, v)) audio.play('quest'); draw(); }, rank: (v: string) => { if (rankUp(g.s, v)) audio.play('surge', 0.5); draw(); }, know: (v: string) => { if (learnPassive(g.s, v)) { audio.play('quest'); g.refresh(); } draw(); },
    turn: (v: string) => { const s = g.s; s.idle = s.idle.includes(v) ? s.idle.filter(q => q !== v) : [...s.idle, v]; g.refresh(); draw(); },
    slot: (v: string) => { const i = +v, L = g.s.load; if (!g.s.skills[sel]) return; const j = L.indexOf(sel); if (j === i) L[i] = null; else { if (j >= 0) L[j] = L[i]; L[i] = sel; } audio.play('block', 0.4); draw(); },
    cash: (v: string) => { shopPage('skill', '', v); ui.menu('store'); }
  }); draw();
}

/* ---------- Awakening ---------- */
export function awakenPage(ui: Ui, g: Game) {
  const cls = g.s.hero.cls, C = CLASS[cls]; let t = Math.min(4, g.s.awake.length), sel = g.s.awake[t] ?? C.tree[t][0].id, open = false;
  const det = (a: Awaken) => {
    const s = g.s, el = a.aura ?? 'radiant', got = s.awake[t], W = walked(cls, s.awake), n = (W[el] ?? 0) + (got ? 0 : 1), R = ROAD[el], cur = t === s.awake.length, ok = cur && canAwaken(s), own = C.tree[t].includes(a);
    return `${head(elIcon(el), a.name, own ? `${C.name}, in the colour of ${EL[el].name.toLowerCase()}` : R.n, elC(el))}<p class="lore">${esc(a.desc)}</p><div class="mods">${ui.mods(a.mods)}</div><h4>${R.n}</h4><p>${R.say(Math.max(1, n))}.</p><p class="dim">${got === a.id ? `That’s with ${n} of your steps on it.` : got ? '' : n > 1 ? `That would be step ${n} on it. Now it’s ${R.say(n - 1).match(/[\d.]+%/)?.[0] ?? ''}.` : 'This would be your first step on it. Every further one makes it stronger.'}</p>${got ? `<p><b>${got === a.id ? 'You’ve become this.' : 'You went another way here.'}</b></p>` : cur ? `<div class="row"><button class="go" data-do="aw:${a.id}" ${ok && s.gold >= awakeCost(t) ? '' : 'disabled'}>${ok ? `Awaken for ${fmt(awakeCost(t))} gold` : `At level ${AWAKE_LV[t]}`}</button></div><p class="dim">It’s for good, and it closes the others at this threshold.</p>` : `<p class="dim">Level ${AWAKE_LV[t]}, after the one before it.</p>`}`;
  };
  const draw = () => {
    const s = g.s, L = choices(cls, t), a = L.find(q => q.id === sel) ?? L[0], got = s.awake[t], W = walked(cls, s.awake), T = (q: Awaken, sub: string) => tile('sel:' + q.id, a === q, elIcon(q.aura ?? 'radiant'), q.name, sub, { c: elC(q.aura ?? 'radiant'), cls: got ? (got === q.id ? 'got' : 'un') : '' });
    ui.put(split({ cls: 'awk', open, k: a.id, head: `<div class="steps5">${AWAKE_LV.map((lv, i) => { const q = awakeOf(cls, i, s.awake[i]); return `<button class="${i === t ? 'on' : ''} ${q ? 'got' : i === s.awake.length ? 'cur' : ''}" data-do="tier:${i}" ${q ? `style="--c:${elC(q.aura ?? 'radiant')}"` : ''}><b>${lv}</b><small>${q ? esc(q.name) : i === s.awake.length && s.lv >= lv ? 'Ready' : 'Level ' + lv}</small></button>`; }).join('')}</div>`,
      list: `<h4>Only for a ${C.name}</h4><div class="tiles two2">${C.tree[t].map(q => T(q, EL[q.aura ?? 'radiant'].name)).join('')}</div><h4>Nine roads, open to everybody</h4><div class="tiles three">${ROADS.map(r => T(r.steps[t], `${EL[r.el].name}${W[r.el] ? `, ${W[r.el]} walked` : ''}`)).join('')}</div>`, det: det(a) }));
  };
  Object.assign(ui.acts, { shut: () => { open = false; draw(); }, tier: (v: string) => { t = +v; sel = g.s.awake[t] ?? C.tree[t][0].id; open = false; draw(); }, sel: (v: string) => { sel = v; open = true; draw(); }, aw: (v: string) => { if (awaken(g.s, v)) ui.awoke(awakeOf(cls, g.s.awake.length - 1, v)!); } }); draw();
}

/* ---------- Journal ---------- */
export function journalPage(ui: Ui, g: Game) {
  const live = () => QUESTS.filter(q => g.s.quests[q.id] && !g.s.quests[q.id].done); let sel = g.s.track && g.s.quests[g.s.track] && !g.s.quests[g.s.track].done ? g.s.track : live()[0]?.id ?? 'found', open = false;
  const draw = () => {
    const s = g.s, cur = live(), old = QUESTS.filter(q => s.quests[q.id]?.done), b = s.bounty, q = QUESTS.find(x => x.id === sel), st = q && s.quests[q.id], sg = q && st && !st.done ? q.stages[st.s] : undefined, flag = (p: string) => Object.keys(s.flags).filter(k => k.startsWith(p)).length;
    const det = sel === 'bounty' && b ? `<header><div><h3>Bounty: ${ENEMY[b.id].name}</h3></div></header><p class="ob">${b.n} of ${b.need} felled${b.n >= b.need ? '. Collect from the Bounty Clerk in Marrowgate.' : ''}</p>` : !q ? `<header><div><h3>Found so far</h3></div></header>${kv([['Places', `${POIS.filter(p => s.found.includes(p.id)).length}/${POIS.length}`], ['Dungeons cleared', `${POIS.filter(p => p.kind === 'dungeon' && s.flags['clear_' + p.id]).length}/${POIS.filter(p => p.kind === 'dungeon').length}`], ['Field bosses', `${flag('felled_')}/${POIS.filter(p => p.kind === 'boss').length}`], ['Skills known', `${Object.keys(s.skills).length}/${SKILLS.length}`], ['Passives', `${PASSIVES.filter(p => knows(s, p.id)).length}/${PASSIVES.length}`], ['Foes felled', fmt(s.slain)], ['Falls', s.deaths]])}`
      : `<header><div><h3>${esc(q.name)}</h3><small>${q.main ? 'The story' : 'On the side'}, level ${questLv(s, q)}</small></div></header><p>${esc(q.desc)}</p>${sg ? `<p class="ob">${esc(sg.text)}${sg.goal?.n && sg.goal.n > 1 ? ` (${st!.n}/${sg.goal.n})` : ''}</p><div class="row"><button class="go" data-do="trk:${q.id}" ${s.track === q.id ? 'disabled' : ''}>${s.track === q.id ? 'You’re following this' : 'Follow'}</button></div>` : '<p class="dim">Finished.</p>'}`;
    ui.put(split({ open, k: sel, det, list: `<h4>In hand</h4><div class="tiles two2">${cur.map(x => tile('sel:' + x.id, sel === x.id, `<b class="gl">${s.track === x.id ? '◆' : '◇'}</b>`, x.name, `Level ${questLv(s, x)}${s.track === x.id ? ', followed' : ''}`, { cls: x.main ? 'main' : '' })).join('') || '<p class="dim">Nothing. Enjoy it.</p>'}${b ? tile('sel:bounty', sel === 'bounty', '<b class="gl">◈</b>', `Bounty: ${ENEMY[b.id].name}`, `${b.n} of ${b.need} felled`) : ''}${tile('sel:found', sel === 'found', '<b class="gl">✦</b>', 'Found so far', 'Places, skills and foes')}</div>${old.length ? `<h4>Finished</h4><div class="tiles two2">${old.map(x => tile('sel:' + x.id, sel === x.id, '<b class="gl">✓</b>', x.name, `Level ${questLv(s, x)}`, { cls: 'un' })).join('')}</div>` : ''}` }));
  };
  Object.assign(ui.acts, { shut: () => { open = false; draw(); }, sel: (v: string) => { sel = v; open = true; draw(); }, trk: (v: string) => { g.s.track = v; g.hud.track(); draw(); } }); draw();
}

/* ---------- Choir ---------- */
export function choirPage(ui: Ui, g: Game) {
  let sel = resonance(g.s)?.voice.id ?? VOICES[0].id, open = false;
  const draw = () => {
    const s = g.s, r = resonance(s), T = titleOf(s), v = VOICES.find(q => q.id === sel)!, on = r?.voice === v;
    ui.put(split({ cls: 'chr', open, k: sel, list: `<div class="chead"><div class="sig">${knotSvg(i => ({ c: VOICES[i].c, k: 0.3 + 0.7 * Math.min(1, s.voices[VOICES[i].id] / 60) }), 1.15)}</div><div><p class="tl">They call you <b>${T.n}</b>. <span>${T.d}</span></p><p class="dim">Six people carried this mark before you. Whoever you listen to most decides what fills it.</p></div></div><div class="tiles two2">${VOICES.map(q => tile('sel:' + q.id, sel === q.id, `<b class="gl vox">${q.name[0]}</b>`, q.name, `${q.epithet}${r?.voice === q ? ', the loudest' : ''}`, { c: q.c, more: `<u class="vb"><i style="width:${s.voices[q.id]}%"></i></u>` })).join('')}</div>`,
      det: `<header style="--c:${v.c}"><div><h3>${v.name}</h3><small>${v.epithet}</small></div></header><p>${esc(v.desc)}</p><p class="dim">Grows when you: ${v.gain.toLowerCase()}.</p><h4>${on ? 'What fills the Mantle now' : 'If this voice were the loudest'}</h4><div class="mods">${ui.mods(Object.fromEntries(Object.entries(v.mods).map(([k, x]) => [k, (x as number) * (on ? r!.k : clamp(s.voices[v.id] / 40, 0.15, 1.5))])) as Mods)}</div><div class="row"><button class="go" data-do="hear:${v.id}">Listen</button></div>` }));
  };
  Object.assign(ui.acts, { shut: () => { open = false; draw(); }, sel: (v: string) => { sel = v; open = true; draw(); }, hear: (v: string) => { ui.resume(); g.story.play('choir_' + v); } }); draw();
}

/* ---------- Shops in the towns ---------- */
type Ware = { k: 'item'; id: string } | { k: 'tome'; s: Skill } | { k: 'pass'; p: Passive } | { k: 'gear'; q: Gear; i: number };
export function townShop(ui: Ui, g: Game, id: string, lvl: number) {
  if (id.startsWith('tailor:')) { tailorShop(ui, g, id.slice(7)); return; }
  const s = g.s, [kind, poi] = id.split(':'), ilv = Math.max(2, Math.round(clamp(s.lv, 1, Math.max(8, lvl * 1.25)) + 1)), who = g.npcs.find(f => f.npc.shop === kind && f.npc.poi === poi)?.name ?? POI[poi].name, off = g.story.discount(), key = `${id}|${Math.floor(s.lv / 4)}|${Math.floor(s.play / 900)}`, r = rng(hashStr(key));
  const goods = kind === 'smith' ? ['whetstone', 'ore'] : kind === 'alch' ? ['draught', 'kidraught', 'antidote', 'firepot', 'elixir', 'feather'] : kind === 'tomes' ? [] : ['draught', 'kidraught', 'antidote', 'meal', 'whetstone', 'firepot', 'feather'];
  const wares: Record<string, Ware> = {}; for (const i of goods) wares['i' + i] = { k: 'item', id: i };
  if (kind === 'smith') for (let i = 0; i < 12; i++) wares['g' + i] = { k: 'gear', i, q: makeGear(ilv + Math.floor(r() * 4) - 1, Math.min(4, Math.max(i < 3 ? 1 : 0, rollRarity(0.7, r))), i < 4 ? 'weapon' : undefined, i < 2 ? CLASS[s.hero.cls].prof[i] : undefined, r) };
  if (kind === 'tomes') { for (const q of SKILLS.filter(k => k.src === 'tome').sort((a, b) => a.lv - b.lv)) wares['s' + q.id] = { k: 'tome', s: q }; for (const q of PASSIVES.filter(x => x.price)) wares['p' + q.id] = { k: 'pass', p: q }; }
  const TABS = [['buy', 'Buy'], ['sell', 'Sell'], ...(kind === 'smith' ? [['up', 'Improve']] : [])]; let tab = 'buy', sel = '', open = false; const ip = (n: number) => Math.round(n * off * (1 + s.lv / 90)), sold = (i: number) => ui.sold.has(key + i);
  const cost = (w: Ware) => (w.k === 'item' ? ip(ITEM[w.id].price) : w.k === 'tome' ? Math.round(w.s.price * off) : w.k === 'pass' ? Math.round(w.p.price! * off) : Math.round(gearPrice(w.q) * off)), had = (w: Ware) => (w.k === 'tome' ? !!s.skills[w.s.id] : w.k === 'pass' ? knows(s, w.p.id) : false), need = (w: Ware) => (w.k === 'tome' ? w.s.lv : w.k === 'pass' ? w.p.lv : 0);
  const priceTag = (w: Ware) => (had(w) ? '<i class="up">Known</i>' : `<i class="gp ${s.gold < cost(w) || s.lv < need(w) ? 'no' : ''}">◉ ${fmt(cost(w))}</i>`);
  const wareTile = (k: string, w: Ware) => w.k === 'item' ? tile('sel:' + k, sel === k, `<b class="gl">${ITEM[w.id].icon}</b>`, ITEM[w.id].name, `You have ${s.items[w.id] ?? 0}`, { more: priceTag(w) }) : w.k === 'tome' ? tile('sel:' + k, sel === k, skillIcon(w.s), w.s.name, `${EL[w.s.el].name}, level ${w.s.lv}`, { c: elC(w.s.el), more: priceTag(w) }) : w.k === 'pass' ? tile('sel:' + k, sel === k, passIcon(w.p), w.p.n, `Passive, level ${w.p.lv}`, { more: priceTag(w) }) : gearTile(g, w.q, sel === k, 'sel:' + k, delta(w.q, s.equip[w.q.slot]) + priceTag(w));
  const wareDet = (w: Ware) => { const c = cost(w), has = had(w), lv = need(w), b = `<div class="row"><button class="go" data-do="buy" ${has || s.gold < c || s.lv < lv ? 'disabled' : ''}>${has ? 'Known' : s.lv < lv ? `Needs level ${lv}` : `Buy for ${fmt(c)} gold`}</button></div>${s.gold < c && !has ? `<p class="dim">You have ${fmt(s.gold)}.</p>` : ''}`;
    return w.k === 'item' ? `${head(`<b class="gl">${ITEM[w.id].icon}</b>`, ITEM[w.id].name, `You have ${s.items[w.id] ?? 0}`)}<p>${ITEM[w.id].desc}</p>${b}` : w.k === 'tome' ? `${head(skillIcon(w.s), w.s.name, `${EL[w.s.el].name}, ${w.s.type}, level ${w.s.lv}`, elC(w.s.el))}<p class="lore">${esc(w.s.desc)}</p>${skillFacts(g, w.s, 1)}${b}` : w.k === 'pass' ? `${head(passIcon(w.p), w.p.n, `Passive, from level ${w.p.lv}`)}<p class="big2">${esc(w.p.say)}.</p><p class="lore">${esc(w.p.d)}</p>${b}${w.p.feat && !has ? `<h4>Or earn it</h4>${pace(g, w.p.feat)}` : ''}` : gearDet(ui, g, w.q, b); };
  const draw = () => {
    ui.panel.querySelector('nav')!.innerHTML = TABS.map(([k, n]) => `<button class="${k === tab ? 'on' : ''}" data-do="tb:${k}">${n}</button>`).join(''); ui.purse(); let list = '', det = '<p class="dim">Tap something to see all of it.</p>', top = `<h2>${esc(who)}</h2>`;
    if (tab === 'buy') { const L = Object.entries(wares).filter(([, w]) => !(w.k === 'gear' && sold(w.i))), G: [string, [string, Ware][]][] = kind === 'tomes' ? [['Skills', L.filter(([, w]) => w.k === 'tome')], ['Passives', L.filter(([, w]) => w.k === 'pass')]] : [['', L]]; if (off < 1) top += '<p class="dim">Friend’s price: ten percent off.</p>'; list = G.map(([n, q]) => `${n ? `<h4>${n}</h4>` : ''}<div class="tiles">${q.map(([k, w]) => wareTile(k, w)).join('')}</div>`).join(''); const w = wares[sel]; if (w && !(w.k === 'gear' && sold(w.i))) det = wareDet(w); }
    if (tab === 'sell') { const q = s.bag.find(o => 'b' + o.uid === sel), i = ['herb', 'ore', 'silk'].find(o => 'm' + o === sel && (s.items[o] ?? 0) > 0); list = `<div class="tiles">${['herb', 'ore', 'silk'].filter(o => (s.items[o] ?? 0) > 0).map(o => tile('sel:m' + o, sel === 'm' + o, `<b class="gl">${ITEM[o].icon}</b>`, ITEM[o].name, `You have ${s.items[o]}`)).join('')}${s.bag.map(o => gearTile(g, o, sel === 'b' + o.uid, 'sel:b' + o.uid)).join('')}</div>${s.bag.length ? '<button class="sec" data-do="sj">Sell all Common and Fine gear</button>' : '<p class="dim">Your bag is empty.</p>'}`; if (i) det = `${head(`<b class="gl">${ITEM[i].icon}</b>`, ITEM[i].name, `You have ${s.items[i]}`)}<p>${ITEM[i].desc}</p><div class="row"><button class="go" data-do="si:${i}">Sell one for ${fmt(ip(ITEM[i].price) * 0.4)}</button></div>`; if (q) det = gearDet(ui, g, q, q.set ? '<p class="dim">Nobody here will buy it. You can put it away under Gear, and fetch it again from the shop.</p>' : `<div class="row"><button class="go" data-do="sg:${q.uid}">Sell for ${fmt(gearPrice(q) * 0.3)}</button></div>`); }
    if (tab === 'up') { const all = [...(SLOTS.map(q => s.equip[q.id]).filter(Boolean) as Gear[]), ...s.bag], q = all.find(o => 'u' + o.uid === sel); top += `<p class="dim">Each fold adds 6%. You have ${s.items.ore ?? 0} ore and ${s.items.silk ?? 0} choir silk.</p>`; list = `<div class="tiles">${all.map(o => gearTile(g, o, sel === 'u' + o.uid, 'sel:u' + o.uid, Object.values(s.equip).includes(o) ? '<i class="up">Worn</i>' : '')).join('')}</div>`; if (q) { const c = upCost(q), silk = q.up >= 10; det = gearDet(ui, g, q, q.up >= MAX_UP ? '<p class="dim">It will not take another fold.</p>' : `${kv([['Gold', fmt(c.gold)], ['Ore', c.ore], ...(silk ? [['Silk', 1] as [string, number]] : [])])}<div class="row"><button class="go" data-do="im:${q.uid}" ${s.gold < c.gold || (s.items.ore ?? 0) < c.ore || (silk && !(s.items.silk > 0)) ? 'disabled' : ''}>Improve it</button></div>`); } }
    ui.put(split({ open, k: tab + sel, head: `<div class="bar2">${top}</div>`, list, det }));
  };
  const sell = (q: Gear) => { s.bag = s.bag.filter(o => o !== q); s.gold += Math.round(gearPrice(q) * 0.3); };
  ui.acts = { close: () => ui.resume(), shut: () => { open = false; draw(); }, tb: v => { tab = v; sel = ''; open = false; draw(); ui.top(); }, sel: v => { sel = v; open = true; draw(); },
    buy: () => { const w = wares[sel], c = w ? cost(w) : 0; if (!w || s.gold < c || had(w) || s.lv < need(w)) return; s.gold -= c; audio.play(w.k === 'tome' || w.k === 'pass' ? 'quest' : 'coin'); if (w.k === 'item') { s.items[w.id] = (s.items[w.id] ?? 0) + 1; g.story.event('item', w.id); } else if (w.k === 'tome') learn(s, w.s.id, true); else if (w.k === 'pass') { s.know.push(w.p.id); g.refresh(); } else { ui.sold.add(key + w.i); s.bag.push(w.q); sel = ''; open = false; } draw(); },
    si: i => { s.items[i]--; s.gold += Math.round(ip(ITEM[i].price) * 0.4); audio.play('coin'); draw(); }, sg: u => { const q = s.bag.find(o => o.uid === +u); if (q) sell(q); audio.play('coin'); sel = ''; open = false; draw(); }, sj: () => { s.bag.filter(q => q.rar < 2 && !q.uniq).forEach(sell); audio.play('coin'); sel = ''; open = false; draw(); },
    im: u => { const q = [...Object.values(s.equip), ...s.bag].find(o => o?.uid === +u) as Gear, c = upCost(q); if (s.gold < c.gold || (s.items.ore ?? 0) < c.ore) return; if (q.up >= 10) { if (!(s.items.silk > 0)) return; s.items.silk--; } s.gold -= c.gold; s.items.ore -= c.ore; q.up++; audio.play('block'); g.refresh(); draw(); }
  }; draw();
}
