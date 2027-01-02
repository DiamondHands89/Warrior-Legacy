import type { Act } from '../core/input';
import { keyCap, padName, padOf } from '../core/binds';
import type { Game } from '../game/game';
import { saveSettings, settings } from '../game/state';

/* What lies over a cutscene: two black bars, the way to go faster, and the ring of a timed press. */
let top: HTMLElement | null = null;
/** The bars slide in, and the rest of the screen gets out of the way. */
export function bars(on: boolean) { if (typeof document === 'undefined') return; if (!top) { top = document.createElement('div'); top.className = 'strips'; top.innerHTML = '<i></i><i></i>'; document.getElementById('ui')!.prepend(top); } document.body.classList.toggle('film', on); }

/** Auto or by hand, and the way past it. `skip` is called when somebody has seen enough. */
export function controls(box: HTMLElement, skip: () => void, changed: () => void) {
  let q = box.querySelector('.fctl') as HTMLElement | null; if (!q) {
    q = document.createElement('div'); q.className = 'fctl'; q.innerHTML = '<button type="button" class="au"></button><button type="button" class="sk">Skip</button>'; box.append(q);
    const au = q.querySelector('.au') as HTMLElement, name = () => { au.innerHTML = settings.filmAuto ? '<i class="pl"></i>Auto' : '<i class="tp"></i>Tap to go on'; au.setAttribute('aria-label', settings.filmAuto ? 'The scene goes on by itself. Press to go on by hand' : 'The scene waits for you. Press to let it go on by itself'); }; name();
    au.addEventListener('click', e => { e.stopPropagation(); settings.filmAuto = !settings.filmAuto; saveSettings(); name(); au.blur(); changed(); }); q.querySelector('.sk')!.addEventListener('click', e => { e.stopPropagation(); skip(); });
  } return q;
}

const WORD = ['', 'Good', 'Perfect'];
/** A ring that closes on a button. `set` moves it from 0 to 1, and it fits at 0.8. */
export function prompt(g: Game, act: Act, label: string, hit: () => void) {
  const d = g.input.lastDevice, touch = d === 'touch', key = d === 'pad' ? padName(padOf(act as any)) : keyCap(act), el = document.createElement('div'); el.className = 'qte' + (touch ? ' tch' : ''); el.innerHTML = `<div><i></i><b>${touch ? '<em></em>' : key}</b><span>${label}</span></div>`; document.getElementById('ui')!.append(el); const ring = el.querySelector('i') as HTMLElement;
  /* On a phone the whole screen counts. With a mouse, the ring itself does, for anybody who would rather click it. */ (touch ? el : el.querySelector('b')!).addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); hit(); });
  return { set(k: number) { ring.style.transform = `scale(${(1 + Math.max(0, 0.8 - k) * 2.1 - Math.max(0, k - 0.8) * 0.5).toFixed(3)})`; el.classList.toggle('now', k > 0.6); }, end(r: number) { if (r < 0) { el.remove(); return; } el.classList.add(r ? 'ok' : 'no'); el.querySelector('span')!.textContent = WORD[r]; setTimeout(() => el.remove(), 480); } };
}
