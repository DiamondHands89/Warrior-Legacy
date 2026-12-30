import type { Game } from '../game/game';
import type { Ui } from './ui';
import { CLASS, CLASSES } from '../data/classes';
import { SKILL } from '../data/skills';
import { BEARDS, BODIES, BODY, BROWS, EYES, FACES, HAIRS, HAIR_KINDS, IRISES, LIPS, MARKS, NOSES, RANGE, SKINS, SLEEVE, STYLE, STYLES, TEXTURES, person, traits, type Body, type HairKind, type Opt } from '../game/figure';
import { newState, type Hero } from '../game/state';
import { Rig, type WeaponLook } from '../game/rig';
import { EL } from '../game/vfx';
import { clamp, esc, pick } from '../core/util';
import { hex, skillIcon } from './icons';
import { wheel } from './ui';

export const NAMES = ['Ash', 'Wren', 'Tamsin', 'Corvin', 'Isaura', 'Bram', 'Juno', 'Odd', 'Marek', 'Sable', 'Teodor', 'Linnet', 'Hale', 'Rue', 'Osk', 'Vesna', 'Imani', 'Kofi', 'Zuri', 'Dede', 'Sorin', 'Amara', 'Tariq', 'Noor'];
export const fresh = (): Hero => ({ name: '', cls: 'vanguard', skin: SKINS[4], hair: HAIRS[2], hairStyle: 'messy', fem: false, build: 1, eye: IRISES[1], body: 'athletic', tex: 'straight', beard: 'none', marks: 'none', face: 'oval', nose: 'straight', eyes: 'almond', lips: 'even', brows: 'straight' });
const PAGES = ['Path', 'Body', 'Face', 'Hair', 'World'], SLIDE: [keyof Body, string][] = [['mus', 'Muscle'], ['soft', 'Weight'], ['curve', 'Curves'], ['bulk', 'Frame'], ['tall', 'Height']];
/** Writes down everything a hero leaves to chance, so that changing the hair does not also change the nose. */
function settle(h: Hero) { const L = person(h); h.body ??= ['lean', 'athletic', 'muscular'][h.build] ?? 'athletic'; for (const [k, v] of Object.entries(traits(L))) (h as any)[k] ??= v; h.tex ??= 'straight'; h.beard ??= 'none'; h.marks ??= 'none'; h.eye ??= IRISES[0]; }
function chance(h: Hero) { const any = <T extends Opt>(l: T[]) => pick(l).id; h.fem = Math.random() < 0.5; h.body = any(BODIES); for (const [k] of SLIDE) delete h[k]; h.skin = pick(SKINS); h.hair = pick(HAIRS); h.hairStyle = any(STYLES); h.tex = any(TEXTURES); h.eye = pick(IRISES); h.face = any(FACES); h.nose = any(NOSES); h.eyes = any(EYES); h.lips = any(LIPS); h.brows = any(BROWS); h.marks = Math.random() < 0.6 ? 'none' : any(MARKS); h.beard = h.fem || Math.random() < 0.5 ? 'none' : any(BEARDS); }

/** Character creation, and the mirror that opens it again later. `over` is called when the mirror closes. */
export function maker(ui: Ui, g: Game, h: Hero, o: { slot?: number; over?: (keep: boolean) => void }) {
  const making = o.slot !== undefined, first = making ? 0 : 1, last = making ? 4 : 3; let step = first, diff = 1, kind: HairKind = STYLE[h.hairStyle]?.k ?? 'short', busy = false, wait = 0; if (!h.name) h.name = pick(NAMES); settle(h);
  const stage = () => { clearTimeout(wait); wait = 0; const c = CLASS[h.cls], w: WeaponLook = { type: c.weapon, tier: 0, shield: c.color }, r = new Rig(step === 1 ? { ...person(h), cloth: c.color, cloth2: 0x3a3029, bare: true, mantle: making ? undefined : g.heroLook().mantle } : making ? { ...person(h), cloth: c.color, cloth2: 0x3a3029, armor: 1, robe: h.cls === 'caller', bare: h.cls === 'fist', sleeve: SLEEVE[h.cls], metal: 0x8d857a } : g.heroLook()); r.hero = true; g.setStage(r, making ? w : g.heroWeapon() ?? undefined); }, soon = () => { wait ||= window.setTimeout(stage, 110); };
  const close = (keep: boolean) => { if (busy) return; busy = true; clearTimeout(wait); if (making && !keep) { busy = false; g.setStage(null); ui.title(); return; } if (!making) { o.over!(keep); return; } h.name = h.name.trim() || 'Nobody'; const s = newState({ ...h }, o.slot!, diff); ui.fade(() => { ui.hide(); g.setStage(null); g.start(s); }); };
  const draw = (top = false) => {
    const c = CLASS[h.cls], sw = (k: string, list: number[], cur: number | undefined, what: string) => `<div class="sw">${list.map((n, i) => `<button class="${n === cur ? 'on' : ''}" style="--c:${hex(n)}" data-do="${k}:${n}" aria-label="${what} ${i + 1}" aria-pressed="${n === cur}"></button>`).join('')}</div>`, seg = (k: string, list: { id: string; n: string }[], cur: string | undefined) => `<div class="seg">${list.map(({ id, n }) => `<button class="${id === cur ? 'on' : ''}" data-do="${k}:${id}" aria-pressed="${id === cur}">${n}</button>`).join('')}</div>`, sc = ui.panel.querySelector('.body')?.scrollTop ?? 0, B = BODY[h.body!], own = STYLES.filter(s => s.k === kind);
    const page = [
      () => `<div class="cls">${CLASSES.map(q => `<button class="${q.id === h.cls ? 'on' : ''}" data-do="cls:${q.id}" style="--c:${hex(q.color)}">${q.name}</button>`).join('')}</div><h3>${c.tag}</h3><p>${c.desc}</p><div class="two">${wheel(c.base, 20, hex(c.color))}<div class="kit"><h4>Starting skills</h4>${c.skills.map(id => { const k = SKILL[id]; return `<div class="ski">${skillIcon(k.b, k.el)}<div><b>${esc(k.name)}</b><small>${EL[k.el].name}, ${k.type}</small></div></div>`; }).join('')}<h4>First awakening, level 25</h4><p class="dim">${c.tree[0].map(a => a.name).join(' or ')}</p></div></div>`,
      () => `${making ? `<h4>Name</h4><div class="nm"><input maxlength="16" value="${esc(h.name)}" aria-label="Name"><button data-do="rnd">Random</button></div>` : ''}<h4>Figure</h4>${seg('fem', [{ id: '0', n: 'Masculine' }, { id: '1', n: 'Feminine' }], h.fem ? '1' : '0')}<h4>Build</h4>${seg('build', BODIES, h.body)}<div class="tune">${SLIDE.map(([k, n]) => `<label class="sl"><span>${n}</span><input type="range" min="${RANGE[k][0]}" max="${RANGE[k][1]}" step="0.01" value="${h[k] ?? B[k]}" data-k="${k}"></label>`).join('')}</div><h4>Skin</h4>${sw('skin', SKINS, h.skin, 'Skin')}`,
      () => `<h4>Face</h4>${seg('face', FACES, h.face)}<h4>Eyes</h4>${seg('eyes', EYES, h.eyes)}${sw('eye', IRISES, h.eye, 'Eye colour')}<h4>Brows</h4>${seg('brows', BROWS, h.brows)}<h4>Nose</h4>${seg('nose', NOSES, h.nose)}<h4>Lips</h4>${seg('lips', LIPS, h.lips)}<h4>Marks</h4>${seg('marks', MARKS, h.marks)}`,
      () => `<h4>Hair</h4><div class="kinds">${HAIR_KINDS.map(q => `<button class="${q.id === kind ? 'on' : ''}" data-do="kind:${q.id}">${q.n}</button>`).join('')}</div>${seg('sty', own, h.hairStyle)}${STYLE[h.hairStyle]?.tex ? `<h4>Texture</h4>${seg('tex', TEXTURES, h.tex)}` : ''}<h4>Colour</h4>${sw('hair', HAIRS, h.hair, 'Hair colour')}<h4>Beard</h4>${seg('beard', BEARDS, h.beard)}`,
      () => `<h4>How hard should the world hit?</h4>${[['Story', 'Enemies hit softly and fall sooner. For the choices.'], ['Warrior', 'The intended fight. Block, evade, learn the glints.'], ['Legend', 'Enemies are tougher and hit much harder. Parry or suffer.']].map(([t, d], i) => `<button class="opt ${diff === i ? 'on' : ''}" data-do="diff:${i}"><b>${t}</b><span>${d}</span></button>`).join('')}<p class="dim">You can change this in Settings at any time. Your character is not good or evil by any setting here. That part is up to you.</p>`][step];
    g.stageAt = step === 2 || step === 3 ? 'face' : 'body';
    ui.show(`<div class="spin"><button data-do="turn">Turn</button>${step ? '<button data-do="dice">Surprise me</button>' : ''}</div><div class="mk"><header><button class="x" data-do="back" aria-label="Back">‹</button><div class="tabs">${PAGES.slice(first, last + 1).map((t, i) => `<button class="${i + first === step ? 'on' : ''}" data-do="step:${i + first}">${t}</button>`).join('')}</div></header><div class="body">${page()}</div><footer><button class="go" data-do="${step < last ? 'step:' + (step + 1) : 'begin'}">${step < last ? 'Next' : making ? 'Begin' : 'Keep this look'}</button></footer></div>`, 'make', () => close(false)); ui.body!.scrollTop = top ? 0 : sc;
    const inp = ui.panel.querySelector('.nm input') as HTMLInputElement | null; inp?.addEventListener('input', () => { h.name = inp.value; });
    ui.panel.querySelectorAll<HTMLInputElement>('.tune input').forEach(e => e.addEventListener('input', () => { h[e.dataset.k as keyof Body] = clamp(+e.value, +e.min, +e.max); soon(); }));
  };
  const set = (f: (v: string) => void, re = true) => (v: string) => { f(v); draw(); if (re) stage(); }, put = (k: keyof Hero) => set(v => { (h as any)[k] = v; });
  ui.acts = {
    back: () => { if (step > first) { step--; draw(true); stage(); } else close(false); }, step: v => { step = +v; draw(true); stage(); }, turn: () => g.turnStage(Math.PI / 2), dice: set(() => { chance(h); kind = STYLE[h.hairStyle].k; }),
    cls: set(v => { h.cls = v; }), skin: set(v => { h.skin = +v; }), hair: set(v => { h.hair = +v; }), eye: set(v => { h.eye = +v; }), fem: set(v => { h.fem = v === '1'; }), build: set(v => { h.body = v; for (const [k] of SLIDE) delete h[k]; }), kind: v => { kind = v as HairKind; draw(); }, sty: put('hairStyle'), tex: put('tex'), beard: put('beard'), face: put('face'), eyes: put('eyes'), brows: put('brows'), nose: put('nose'), lips: put('lips'), marks: put('marks'),
    diff: set(v => { diff = +v; }, false), rnd: set(() => { h.name = pick(NAMES.filter(n => n !== h.name)); }, false), begin: () => close(true)
  };
  stage(); draw();
  // Dragging anywhere beside the panel turns the figure.
  let px: number | null = null; const P = ui.panel, on = () => P.classList.contains('make'); P.onpointerdown = e => { px = on() && !(e.target as HTMLElement).closest('.mk, button') ? e.clientX : null; }; P.onpointermove = e => { if (px === null || !on()) return; g.turnStage((e.clientX - px) * 0.011, true); px = e.clientX; }; P.onpointerup = P.onpointercancel = P.onpointerleave = () => { px = null; };
}

/** Lets a hero who is already on the road change how they look. Nothing else about them changes. */
export function mirror(ui: Ui, g: Game) {
  const h = g.s.hero, was = { ...h }, time = g.env.time; g.mode = 'title'; g.hud.show(false);
  maker(ui, g, h, { over: keep => { if (!keep) { for (const k of Object.keys(h)) delete (h as any)[k]; Object.assign(h, was); } g.setStage(null); g.env.time = time; g.dressHero(); g.camSnap = true; g.mode = 'menu'; g.hud.show(true); ui.menu('hero'); } });
}
