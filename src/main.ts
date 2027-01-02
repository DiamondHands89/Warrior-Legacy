import { voices } from './core/voice';
import * as clothes from './data/clothes';
import { cut } from './engine/tailor';
import { ARCS } from './story/past';
import * as feats from './game/feats';
import * as roads from './data/roads';
import { REACT } from './engine/react';
import { store } from './engine/fitting';
import './ui/style.css';
import { Game } from './game/game';
import { audio } from './core/audio';
import { rankUp, settings } from './game/state';
import { POI } from './data/world';
import { makeGear } from './data/items';
import { CLASS } from './data/classes';
import { SKILL } from './data/skills';
import { ENEMY } from './data/enemies';
import { CLIPS } from './engine/moves';
import { COMP } from './data/people';
import { QUESTS } from './story/quests';
import * as raids from './data/raids';
import * as clan from './arena/clan';
import * as rules from './arena/rules';
import * as net from './arena/net';
import { Room } from './arena/room';
import * as shop from './game/shop';
import { cameBack } from './ui/shop';
import * as state from './game/state';
import * as binds from './core/binds';
import * as layouts from './core/layouts';
import { GOOD } from './data/shop';
import { ARM } from './data/arms';
import { weaponGeo } from './engine/body';
import { STYLES } from './engine/figure';

const bar = document.querySelector('#boot i') as HTMLElement, msg = document.querySelector('#boot p') as HTMLElement, boot = document.getElementById('boot')!;
const wait = () => new Promise<void>(r => setTimeout(r, 0));

async function main() {
  // Links from the arena: an invitation, or the answer to one. An answer belongs to the page that is still waiting for it, so this one only hands it over.
  const [, kind, code] = location.hash.match(/^#(j|r)=([\w-]+)/) ?? []; if (kind) history.replaceState(null, '', location.pathname + location.search);
  if (kind === 'r') { net.post(code); bar.parentElement!.hidden = true; const say = () => { msg.textContent = net.waiting() ? 'Your answer is here. Now go back to the page with your invitation: it is waiting for this, and has to be open.' : 'Handed over. Go back to the page with your invitation. You can close this one.'; }; say(); setInterval(say, 700); return; }
  // Back from the payment page, or the link that opens the practice shop.
  const back = shop.homecoming(location.search), how = new URLSearchParams(location.search).get('shop'); if (how === 'practice' || import.meta.env.VITE_PRACTICE) shop.practise(true); else if (how) shop.practise(false); if (back || how || location.search.includes('v=')) history.replaceState(null, '', location.pathname + location.hash);
  audio.vol.sfx = settings.sfx; audio.vol.music = settings.music; audio.vol.talk = settings.talk; audio.loud = settings.loud;
  let g: Game; try { g = new Game(document.getElementById('gl') as HTMLCanvasElement); } catch (e) { console.error(e); msg.textContent = 'This game needs WebGL 2, and this browser will not start it. Try a recent Chrome, Safari, Firefox or Edge.'; return; }
  (window as any).__game = g; Object.assign(window, { __poi: POI, __mk: makeGear, __cls: CLASS, __SK: SKILL, __QS: QUESTS, __EN: ENEMY, __CO: COMP, __CLIPS: CLIPS, __rank: rankUp, __arena: rules, __raid: { ...raids, ...clan }, __net: { ...net, Room }, __audio: audio, __voice: voices, __fit: store, __shop: shop, __binds: binds, __lay: layouts, __set: state.settings, __state: state, __GOOD: GOOD, __ARM: ARM, __geo: weaponGeo, __HAIR: STYLES.map(q => q.id), __ARCS: ARCS.map(a => a.id), __feats: feats, __roads: roads, __react: REACT, __clothes: clothes, __cut: cut }); g.shakeOn = settings.shake;
  void voices.load(); await g.load(async (f, t) => { bar.style.transform = `scaleX(${f})`; msg.textContent = t; await wait(); }); g.ui.title(); if (kind === 'j') g.ui.invited(code); else if (back) void cameBack(g.ui, g, back); else if (how === 'practice') g.ui.toast('The practice shop is open: Menu, Shop');
  // A screen shows pictures at an even pace, but the clock that reports them wobbles by a millisecond or two, and movement would wobble with it. Small wobbles are ironed out; a picture that really came late still counts in full.
  let last = performance.now(), even = 1 / 60, owed = 0; const loop = (t: number) => { requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0) return; const late = Math.abs(dt - even) > even * 0.4; even += (dt - even) * 0.1; if (late) { owed = 0; g.frame(dt); return; } owed += dt - even; const fix = Math.max(-0.001, Math.min(0.001, owed * 0.1)); owed -= fix; g.frame(even + fix); }; requestAnimationFrame(loop);
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (!audio.ready) audio.init(); }, { passive: true, capture: true });
  // A fight against somebody on another device does not stop when this page goes out of sight. The computer steps in until it is back, for as long as the device lets the page think at all.
  let away: ReturnType<typeof setInterval> | undefined, handed = false; const W = g.arena, blind = (on: boolean) => { clearInterval(away); g.blind = on; if (!on) { if (handed) W.auto = false; handed = false; return; } handed = !W.auto; W.auto = true; let at = performance.now(); away = setInterval(() => { if (!W.online) { blind(false); return; } const n = performance.now(); for (let d = Math.min(1.5, (n - at) / 1000); d > 0.001; d -= 1 / 30) g.frame(Math.min(d, 1 / 30)); at = n; }, 100); };
  document.addEventListener('visibilitychange', () => { g.stale = 2; audio.hush(document.hidden); if (!document.hidden) g.ui.renew(); if (W.online || g.blind) blind(document.hidden && W.online && W.phase !== 'done'); if (document.hidden && g.mode === 'play') { if (W.on && !W.online) g.ui.openMenu(); else g.save(); } }); addEventListener('pagehide', () => { if (g.s && g.mode !== 'title') g.save(); });
  setTimeout(() => boot.classList.add('gone'), 200); setTimeout(() => boot.remove(), 1200);
}
void main();
