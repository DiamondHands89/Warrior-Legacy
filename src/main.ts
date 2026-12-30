import './ui/style.css';
import { Game } from './game/game';
import { audio } from './core/audio';
import { rankUp, settings } from './game/state';
import { POI } from './data/world';
import { makeGear } from './data/items';
import { CLASS } from './data/classes';
import { SKILL } from './data/skills';
import { ENEMY } from './data/enemies';
import { CLIPS } from './game/moves';
import { COMP } from './data/people';
import { QUESTS } from './story/quests';
import * as rules from './arena/rules';

const bar = document.querySelector('#boot i') as HTMLElement, msg = document.querySelector('#boot p') as HTMLElement, boot = document.getElementById('boot')!;
const wait = () => new Promise<void>(r => setTimeout(r, 0));

async function main() {
  audio.vol.sfx = settings.sfx; audio.vol.music = settings.music; audio.vol.talk = settings.talk; audio.loud = settings.loud;
  let g: Game; try { g = new Game(document.getElementById('gl') as HTMLCanvasElement); } catch (e) { console.error(e); msg.textContent = 'This game needs WebGL 2, and this browser will not start it. Try a recent Chrome, Safari, Firefox or Edge.'; return; }
  (window as any).__game = g; Object.assign(window, { __poi: POI, __mk: makeGear, __cls: CLASS, __SK: SKILL, __QS: QUESTS, __EN: ENEMY, __CO: COMP, __CLIPS: CLIPS, __rank: rankUp, __arena: rules, __audio: audio }); g.shakeOn = settings.shake;
  await g.load(async (f, t) => { bar.style.transform = `scaleX(${f})`; msg.textContent = t; await wait(); }); g.ui.title();
  // A screen shows pictures at an even pace, but the clock that reports them wobbles by a millisecond or two, and movement would wobble with it. Small wobbles are ironed out; a picture that really came late still counts in full.
  let last = performance.now(), even = 1 / 60, owed = 0; const loop = (t: number) => { requestAnimationFrame(loop); const dt = (t - last) / 1000; last = t; if (dt <= 0) return; const late = Math.abs(dt - even) > even * 0.4; even += (dt - even) * 0.1; if (late) { owed = 0; g.frame(dt); return; } owed += dt - even; const fix = Math.max(-0.001, Math.min(0.001, owed * 0.1)); owed -= fix; g.frame(even + fix); }; requestAnimationFrame(loop);
  for (const e of ['pointerup', 'touchend', 'click', 'keydown']) addEventListener(e, () => { if (!audio.ready) audio.init(); }, { passive: true, capture: true });
  document.addEventListener('visibilitychange', () => { audio.hush(document.hidden); if (document.hidden && g.mode === 'play') { if (g.arena.on && !g.arena.online) g.ui.openMenu(); else g.save(); } }); addEventListener('pagehide', () => { if (g.s && g.mode !== 'title') g.save(); });
  setTimeout(() => boot.classList.add('gone'), 200); setTimeout(() => boot.remove(), 1200);
}
void main();
