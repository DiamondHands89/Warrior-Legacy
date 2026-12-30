import raw from 'virtual:map';
import type { MapEdge, MapNode } from './chart';
import type { Input } from './sim';
import type { Group, View } from '../story/spine';

/** The chart as worked out by tools/map-data.mjs when the page was built. */
export const data = raw as { nodes: MapNode[]; edges: MapEdge[]; groups: (Group & { x: number; y: number; w: number; h: number })[]; at: Record<string, string>; spans: Record<string, [number, number]>; routes: { words: Input[]; up: number[]; step: number[]; ends: Record<string, number> }; seen: { runs: number; scenes: number; choices: number } };
const nodes = data.nodes, by = Object.fromEntries(nodes.map(n => [n.id, n])) as Record<string, MapNode>, group = Object.fromEntries(data.groups.map(g => [g.id, g]));
export { by, group, nodes };
export const viewOf = (id: string) => group[by[id].g].view as View;
const still = matchMedia('(prefers-reduced-motion: reduce)');
interface Paint { box: (n: MapNode) => string; cls: (n: MapNode) => string }

/** The chart itself. Lines are drawn on a canvas the size of the window and boxes are real buttons, and only what is on screen exists, so a phone never holds the whole map. */
export class ChartView {
  view: View = 'main'; x = 20; y = 20; k = 1; path = new Set<string>(); private live = new Map<string, HTMLElement>(); private world: HTMLElement; private cv: HTMLCanvasElement; private g: CanvasRenderingContext2D; private lines = new Map<MapEdge, Path2D>(); private due = 0; private anim = 0; cover = { r: 0, b: 0 }; private w = 0; private h = 0; onpick: (id: string) => void = () => {}; onmove: () => void = () => {};
  constructor(public el: HTMLElement, private paint: Paint) {
    el.innerHTML = '<canvas aria-hidden="true"></canvas><div class="world"></div>'; this.cv = el.querySelector('canvas')!; this.g = this.cv.getContext('2d')!; this.world = el.querySelector('.world')!; new ResizeObserver(() => { this.size(); this.draw(); }).observe(el); this.size(); this.hands();
  }
  private size() { const r = this.el.getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); this.w = r.width; this.h = r.height; this.cv.width = Math.round(r.width * d); this.cv.height = Math.round(r.height * d); }
  private hands() {
    const el = this.el, P = new Map<number, [number, number]>(); let moved = 0, gap = 0, mid = [0, 0]; const at = (e: PointerEvent | WheelEvent): [number, number] => { const r = el.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    el.addEventListener('pointerdown', e => { if (e.button) return; if (!P.size) moved = 0; P.set(e.pointerId, at(e)); gap = 0; cancelAnimationFrame(this.anim); });
    addEventListener('pointermove', e => { const o = P.get(e.pointerId); if (!o) return; const n = at(e); P.set(e.pointerId, n); if (P.size === 1) { const dx = n[0] - o[0], dy = n[1] - o[1]; moved += Math.abs(dx) + Math.abs(dy); if (moved > 7) { this.x += dx; this.y += dy; el.classList.add('drag'); this.draw(); } return; }
      const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; moved = 99; if (gap) { this.x += m[0] - mid[0]; this.y += m[1] - mid[1]; this.zoom(d / gap, m[0], m[1]); } gap = d; mid = m; });
    const up = (e: PointerEvent) => { if (!P.delete(e.pointerId)) return; gap = 0; if (!P.size) setTimeout(() => el.classList.remove('drag'), 0); }; addEventListener('pointerup', up); addEventListener('pointercancel', up);
    el.addEventListener('click', e => { if (moved > 7) { e.preventDefault(); e.stopPropagation(); moved = 0; return; } const b = (e.target as HTMLElement).closest('[data-n]') as HTMLElement | null; if (b) this.onpick(b.dataset.n!); }, true);
    el.addEventListener('wheel', e => { e.preventDefault(); cancelAnimationFrame(this.anim); const [x, y] = at(e); if (e.ctrlKey || !e.shiftKey && Math.abs(e.deltaY) >= 50 && !e.deltaX) this.zoom(Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0016)), x, y); else { this.x -= e.shiftKey ? e.deltaY : e.deltaX; this.y -= e.shiftKey ? 0 : e.deltaY; this.draw(); } }, { passive: false }); el.addEventListener('gesturestart', e => e.preventDefault());
  }
  zoom(f: number, x = (this.w - this.cover.r) / 2, y = (this.h - this.cover.b) / 2) { const k = Math.max(0.08, Math.min(1.8, this.k * f)); f = k / this.k; this.x = x - (x - this.x) * f; this.y = y - (y - this.y) * f; this.k = k; this.draw(); }
  show(v: View) { if (v !== this.view) { this.view = v; for (const e of this.live.values()) e.remove(); this.live.clear(); } }
  /** Glides so that a rectangle of the chart sits in the part of the window that nothing covers. */
  private glide(x: number, y: number, k: number) { cancelAnimationFrame(this.anim); if (still.matches || document.hidden) { this.x = x; this.y = y; this.k = k; this.draw(); return; } const a = [this.x, this.y, this.k], t0 = performance.now(), go = (t: number) => { const q = Math.min(1, (t - t0) / 320), e = 1 - Math.pow(1 - q, 3); this.x = a[0] + (x - a[0]) * e; this.y = a[1] + (y - a[1]) * e; this.k = a[2] + (k - a[2]) * e; this.draw(true); if (q < 1) this.anim = requestAnimationFrame(go); }; this.anim = requestAnimationFrame(go); }
  focus(id: string, k = Math.max(0.85, Math.min(1.1, this.k))) { const n = by[id]; if (!n) return; const jump = viewOf(id) !== this.view; this.show(viewOf(id)); const w = this.w - this.cover.r, h = this.h - this.cover.b, x = w / 2 - (n.x + n.w / 2) * k, y = h / 2 - (n.y + n.h / 2) * k; if (jump) { this.x = x; this.y = y; this.k = k; this.draw(); } else this.glide(x, y, k); }
  chapter(id: string) { const g = group[id], k = Math.min(1, Math.max(0.82, (this.w - this.cover.r) / 620)); this.show(g.view as View); const H = this.h - this.cover.b, n = nodes.find(q => q.g === id)!, top = 12 - (g.y + 40) * k, low = (n.y + n.h) * k + top > H - 24; this.glide(16, low ? H * 0.55 - (n.y + n.h / 2) * k : top, k); }
  /** The chapter in the middle of what can be seen. */
  get here() { const y = ((this.h - this.cover.b) * 0.45 - this.y) / this.k, G = data.groups.filter(g => g.view === this.view); return (G.find(g => y < g.y + g.h + 40) ?? G[G.length - 1]).id; }
  whole() { const [w, h] = data.spans[this.view], W = this.w - this.cover.r, H = this.h - this.cover.b, k = Math.max(0.1, Math.min(1, W / (w + 90), H / (h + 60))); this.glide(Math.max(12, (W - w * k) / 2), Math.max(6, (H - h * k) / 2), k); }
  /** Repaints boxes whose look has changed, such as which are on the path. */
  refresh() { for (const [id, el] of this.live) if (by[id]) el.className = 'n ' + this.paint.cls(by[id]); this.draw(); }
  draw(now = false) { if (now) { this.frame(); return; } if (this.due) return; this.due = requestAnimationFrame(() => { this.due = 0; this.frame(); }); }
  private frame() {
    const { x, y, k, w, h, g } = this, d = this.cv.width / (w || 1), m = 60 / k, L = -x / k - m, T = -y / k - m, R = (w - x) / k + m, B = (h - y) / k + m; this.world.style.transform = `translate(${x}px, ${y}px) scale(${k})`; this.world.style.setProperty('--hk', String(Math.max(1, 0.44 / k))); this.el.classList.toggle('far', k < 0.4);
    const keep = new Set<string>(), put = (id: string, make: () => HTMLElement) => { keep.add(id); if (!this.live.has(id)) { const e = make(); this.live.set(id, e); this.world.append(e); } };
    for (const q of data.groups) { if (q.view !== this.view || q.y > B || q.y + q.h < T) continue; put('g:' + q.id, () => { const e = document.createElement('div'); e.className = 'gh'; e.style.cssText = `left:0;top:${q.y + 46}px`; const a = document.createElement('h2'), b = document.createElement('p'); a.textContent = q.t; b.textContent = q.sub; e.append(a, b); return e; }); }
    for (const n of nodes) { if (n.x > R || n.x + n.w < L || n.y > B || n.y + n.h < T || viewOf(n.id) !== this.view) continue; put(n.id, () => { const e = document.createElement('button'); e.type = 'button'; e.dataset.n = n.id; e.className = 'n ' + this.paint.cls(n); e.style.cssText = `left:${n.x}px;top:${n.y}px;width:${n.w}px;height:${n.h}px`; e.innerHTML = this.paint.box(n); return e; }); }
    g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); g.setTransform(d * k, 0, 0, d * k, d * x, d * y); const hot: MapEdge[] = []; g.lineCap = 'round'; const thin = Math.max(1.6, 1.1 / k);
    for (const e of data.edges) { if (!e.d || viewOf(e.a) !== this.view) continue; const a = by[e.a], b = by[e.b]; if (e.k !== 'thread' && (Math.min(a.x, b.x) > R || Math.max(a.x + a.w, b.x + b.w) < L || Math.min(a.y, b.y) > B + 400 || Math.max(a.y + a.h, b.y + b.h) < T - 400)) continue; if (this.path.has(e.a + '>' + e.b)) { hot.push(e); continue; } this.line(e, e.k === 'plan' ? '#7d6a52' : e.k === 'thread' ? '#8f3a2e' : e.k === 'if' ? '#8a7560' : '#6b5748', thin, e.k === 'plan' ? [6, 7] : e.k === 'if' ? [2, 6] : []); }
    for (const e of hot) this.line(e, '#e8503c', thin * 2, []);
    if (k >= 0.4) for (const [i, e] of data.edges.entries()) if (e.l && e.lx !== undefined && viewOf(e.a) === this.view && e.lx < R + 100 && e.lx > L - 100 && e.ly! < B && e.ly! > T) put('e:' + i, () => { const s = document.createElement('span'); s.className = 'el' + (e.k === 'win' ? ' win' : ''); s.style.cssText = `left:${e.lx}px;top:${e.ly}px`; s.textContent = e.l!; return s; });
    for (const [id, e] of this.live) if (!keep.has(id)) { if (e === document.activeElement) continue; e.remove(); this.live.delete(id); } this.onmove();
  }
  private line(e: MapEdge, c: string, w: number, dash: number[]) { let p = this.lines.get(e); if (!p) this.lines.set(e, (p = new Path2D(e.d))); this.g.strokeStyle = c; this.g.lineWidth = w; this.g.setLineDash(dash); this.g.stroke(p); }
}
