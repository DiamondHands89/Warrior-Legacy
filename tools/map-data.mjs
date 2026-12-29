// Works out the story map before the page is built: plays the story every way it can be played, and finds a place for every box.
import dagre from '@dagrejs/dagre';

export const W = { scene: 224, choice: 236, fight: 190, place: 196, check: 208, meet: 224, grow: 190, plan: 232, ask: 244, idea: 244 };
const lines = (t, per) => { let n = 1, c = 0; for (const w of t.split(' ')) { if (c && c + w.length > per) { n++; c = 0; } c += w.length + 1; } return n; };
/** The same sums as the style sheet, so that text fits its box. */
export function size(n) { const w = W[n.k], room = w - 28 - (n.k === 'meet' ? 52 : 0), per = Math.floor(room / 7.1), t = Math.min(lines(n.t, per), n.k === 'choice' ? 4 : 3) * 20, sub = n.sub ? Math.min(2, lines(n.sub, Math.floor(room / 6.3))) * 17 + 3 : 0; return [w, Math.max(n.k === 'meet' ? 72 : 0, 20 + t + sub + (n.tags.length ? 23 : 0))]; }

export function layout(C) {
  const kind = Object.fromEntries(C.nodes.map(n => [n.id, n.k])), near = e => (kind[e.b] === 'choice' ? 12 : kind[e.b] === 'fight' ? 4 : 1); // choices stay beside the scene that offers them
  const spans = {}; for (const view of ['main', 'side', 'people', 'choir']) {
    let y = 0; for (const g of C.groups.filter(q => q.view === view)) {
      const N = C.nodes.filter(n => n.g === g.id), ids = new Set(N.map(n => n.id)), G = new dagre.graphlib.Graph(); G.setGraph({ rankdir: 'LR', nodesep: 14, ranksep: 58, edgesep: 10, marginx: 0, marginy: 0, ranker: 'network-simplex' }); G.setDefaultEdgeLabel(() => ({}));
      for (const n of N) { [n.w, n.h] = size(n); G.setNode(n.id, { width: n.w, height: n.h }); }
      const E = C.edges.filter(e => ids.has(e.a) && ids.has(e.b) && e.k !== 'back'); for (const e of E) { const l = e.l ? Math.min(3, lines(e.l, 26)) : 0; G.setEdge(e.a, e.b, l ? { width: 176, height: l * 16 + 6, labelpos: 'c', weight: near(e) } : { weight: near(e) }); }
      dagre.layout(G); const top = y + 122; for (const n of N) { const p = G.node(n.id); n.x = Math.round(p.x - n.w / 2); n.y = Math.round(top + p.y - n.h / 2); }
      const by = Object.fromEntries(N.map(n => [n.id, n]));
      for (const e of E) { const p = G.edge(e.a, e.b), a = by[e.a], b = by[e.b], q = [[a.x + a.w, a.y + a.h / 2], ...p.points.slice(1, -1).map(o => [o.x, o.y + top]), [b.x, b.y + b.h / 2]]; e.d = curve(q); if (e.l) { e.lx = Math.round(p.x); e.ly = Math.round(p.y + top); } }
      g.x = 0; g.y = y; g.w = Math.max(...N.map(n => n.x + n.w)); g.h = Math.max(...N.map(n => n.y + n.h)) - y; y += g.h + 74;
    }
    const own = C.groups.filter(q => q.view === view); spans[view] = [Math.max(...own.map(g => g.w)), y - 74];
  }
  // The thread from the end of one chapter to the start of the next.
  const at = Object.fromEntries(C.nodes.map(n => [n.id, n])), gr = Object.fromEntries(C.groups.map(g => [g.id, g]));
  for (const e of C.edges) { if (e.d || e.k === 'back') continue; const a = at[e.a], b = at[e.b]; if (gr[a.g].view !== gr[b.g].view) continue; e.k = 'thread'; const m = gr[b.g].y - 34, x = a.x + a.w, y = a.y + a.h / 2, y2 = b.y + b.h / 2, r = 22; e.d = `M${x} ${y}h14q${r} 0 ${r} ${r}V${m - r}q0 ${r} ${-r} ${r}H${-34 + r}q${-r} 0 ${-r} ${r}V${y2 - r}q0 ${r} ${r} ${r}H${b.x}`; if (e.l) { e.lx = x + 14 + r; e.ly = m; } }
  C.edges = C.edges.filter(e => e.d || e.k === 'back'); return spans;
}
const f = n => Math.round(n * 10) / 10;
function curve(q) { let d = `M${f(q[0][0])} ${f(q[0][1])}`; for (let i = 1; i < q.length; i++) { const [a, b] = q[i - 1], [x, y] = q[i], m = (a + x) / 2; d += Math.abs(b - y) < 0.6 ? `L${f(x)} ${f(y)}` : `C${f(m)} ${f(b)} ${f(m)} ${f(y)} ${f(x)} ${f(y)}`; } return d; }

/** Routes share most of their beginnings, so they are kept as one tree: each step knows the step before it. */
export function pack(routes) {
  const words = [], word = new Map(), up = [0], step = [0], next = [new Map()], ends = {};
  for (const id in routes) { let at = 0; for (const i of routes[id]) { const w = JSON.stringify(i); if (!word.has(w)) { word.set(w, words.length); words.push(i); } const k = word.get(w); if (!next[at].has(k)) { next[at].set(k, up.length); up.push(at); step.push(k); next.push(new Map()); } at = next[at].get(k); } ends[id] = at; }
  return { words, up, step, ends };
}

/** `load` turns a path under src into a module. */
export async function mapData(load) {
  const { buildChart } = await load('/src/map/chart.ts'), { explore } = await load('/src/map/explore.ts'), C = buildChart(), A = await explore(C.S), spans = layout(C);
  return { C, A, data: { nodes: C.nodes, edges: C.edges, groups: C.groups, at: C.at, spans, routes: pack(A.routes), seen: { runs: A.runs, scenes: Object.keys(C.S).length, choices: A.taken.size } } };
}
