import { COMP } from '../data/people';
import { Run, type Action, type Input } from './sim';

/** What was found by playing the story every way it can be played. */
export interface Atlas { /** The shortest natural way to reach each scene, as the things you would do. An option, `scene#line`, has the way up to and including taking it. */ routes: Record<string, Input[]>; /** Every option that was taken, as `scene#line`. */ taken: Set<string>; /** Scene to scene, in the order they were seen to happen. */ links: Set<string>; runs: number; faults: string[] }

/**
 * A few lines wait for something that happened a long time before, or for what kind of person you have been, and doing one new thing at a time never gets there.
 * Each of these is played on purpose: `want` is what to go for along the way, `not` is what to keep away from, and `then` is done once everything wanted has happened.
 */
const AIMS: { to: string; want: string[]; not?: string[]; then?: Input[] }[] = [
  { to: 'str_end', want: ['talk tansy', 'talk aksel', 'talk oswin'] }, ...[1, 2, 3, 4].map(n => ({ to: 'veil_what#' + n, want: ['talk aksel', 'flag linnea', '-> veil_what'] })), { to: 'veil_rope#7', want: ['ambition'] }, { to: 'perch_dojo#2', want: ['voice dray'] }, { to: 'dead_end#5', want: ['flag foundHow robbed', '-> fen_keep'] },
  { to: 'champ_kiln_ask', want: ['flag allthree'], not: ['flag word_kiln', 'flag ward freed', 'flag ward told'] }, { to: 'champ_veil_ask', want: ['flag allthree'], not: ['flag word_veil', 'flag levy offered', 'flag aldric relieved'] },
  { to: 'war_b_stop', want: ['flag ward burned', 'flag branTolley', '-> war_b_tolley'], not: ['flag kept_brannoc'], then: [{ k: 'set', what: 'bond', id: 'brannoc', v: -41 }] }
];

/**
 * Plays the whole story again and again. Each run follows an earlier one up to some moment, does one thing there that has never been done, and then carries on in the plainest way.
 * The first way found to any scene is therefore the one with the fewest detours.
 */
export async function explore(_S: Record<string, unknown>, limit = 6000): Promise<Atlas> {
  const A: Atlas = { routes: {}, taken: new Set(), links: new Set(), runs: 0, faults: [] }, tried = new Set<string>(), queue: Input[][] = [[]];
  const sign = (r: Run, scene?: string) => { if (!scene) return ''; const seen = new Set<string>(), out: string[] = []; const dig = (id: string, d: number) => { if (seen.has(id) || d > 2) return; seen.add(id); for (const [i, n] of (r.w.story.scenes[id] ?? []).entries()) { if (n.k === 'opt') { if (n.q) out.push(id + i + +r.w.story.test(n.q)); } else if (n.k === 'if' && r.w.story.test(n.q)) { out.push('>' + n.to); dig(n.to, d + 1); return; } else if (n.k === 'go') { dig(n.to, d + 1); return; } } }; dig(scene, 0); return out.join(); };
  const ran = { r: null as Run | null }, cause = (id: string) => (ran.r && sign(ran.r, 'break_' + id).includes('turn_') ? '!' : '');
  const walk = async () => { while (queue.length && A.runs < limit) {
    const start = queue.shift()!; A.runs++; let r: Run; try { r = await Run.open(undefined, start); } catch (e) { A.faults.push(String(e)); continue; } if (r.inputs.length < start.length) { A.faults.push('a route no longer fits: ' + JSON.stringify(start.slice(-2))); continue; }
    ran.r = r; let read = 0, last = ''; const note = () => { for (; read < r.log.length; read++) { const e = r.log[read]; if ('h' in e && e.h.k === 'scene') { const id = e.h.id; if (!A.routes[id] && !id.startsWith('_')) { let at = read; while (at >= 0 && !('did' in r.log[at])) at--; A.routes[id] = r.inputs.slice(0, at >= 0 ? (r.log[at] as any).at + 1 : 0); } if (last) A.links.add(last + '>' + id); last = id; } else if ('did' in e && e.scene) { last = e.scene + '#' + e.opt; A.taken.add(last); A.routes[last] ??= r.inputs.slice(0, e.at + 1); } } }; note();
    const branch = (key: string, ...i: Input[]) => { if (tried.has(key)) return; tried.add(key); queue.push([...r.inputs, ...i]); };
    for (let n = 0; n < 320; n++) {
      const q = r.need; let next: Input | null = null;
      if (q.k === 'choose') { const ok = q.opts.filter(o => o.ok); next = { k: 'opt', i: 0 }; const best = ok.find(o => !tried.has(q.scene + '#' + o.at) && r.inputs.length < start.length) ?? ok.find(o => !/^“?(Not |Nothing|Maybe later|I need more|Another time)/.test(o.t)) ?? ok[0]; next = { k: 'opt', i: best.i }; tried.add(q.scene + '#' + best.at); const why = q.scene.startsWith('camp_') ? cause(q.scene.slice(5)) : ''; for (const o of ok) branch(q.scene + '#' + o.at + why, { k: 'opt', i: o.i }); }
      else if (q.k === 'fight') { next = { k: 'end', how: 'win' }; branch('lose:' + q.tag, { k: 'end', how: 'lose' }); if (q.run) branch('run:' + q.tag, { k: 'end', how: 'run' }); }
      else {
        const s = r.s, key = (a: Action) => a.id + '|' + (a.scene ?? a.label) + '|' + sign(r, a.scene) + (a.kind === 'party' ? cause(a.id.slice(5)) : ''); for (const a of q.more) branch(key(a), { k: 'act', id: a.id });
        if (s.flags.mantle && !r.w.dungeon) for (const id of s.party) { const why = sign(r, 'break_' + id); if (!s.flags['doubt_' + id]) branch(`doubt:${id}`, { k: 'set', what: 'bond', id, v: -21 }); branch(`break:${id}:${why}`, { k: 'set', what: 'bond', id, v: -41 }); for (const o of s.party) if (o !== id && why.includes('turn_')) branch(`side:${id}:${o}`, { k: 'set', what: 'bond', id: o, v: -21 }, { k: 'opt', i: 0 }, { k: 'set', what: 'bond', id, v: -41 }); if ((s.bonds[id] ?? 0) < 45 && COMP[id].steps) branch(`love:${id}:${sign(r, "camp_" + id)}${cause(id)}`, { k: 'set', what: 'bond', id, v: 45 }, { k: 'act', id: 'comp:' + id }); }
        if (q.go) next = { k: 'act', id: q.go.id };
      }
      if (!next) break; try { if (!(await r.do(next))) { A.faults.push('could not do ' + JSON.stringify(next)); break; } } catch (e) { A.faults.push(`${e} after ${JSON.stringify(r.inputs.slice(-3))}`); break; } note();
    }
  } }; await walk();
  const does = (r: Run, id: string, w: string, d = 0): boolean => (r.w.story.scenes[id] ?? []).some(n => (n.k === 'cmd' && n.c.startsWith(w)) || (n.k === 'opt' && n.fx.some(f => f.startsWith(w))) || (d < 3 && n.k === 'go' && does(r, n.to, w, d + 1)));
  for (const aim of AIMS) {
    if (A.routes[aim.to]) continue; const [scene, line] = aim.to.split('#'); A.runs++; const r = await Run.open(), told = new Set<string>(), then = [...(aim.then ?? [])], held = () => aim.want.filter(w => w.startsWith('flag ')).every(w => { const [, k, v] = w.split(' '); return v ? r.s.flags[k] === v : r.s.flags[k]; });
    for (let n = 0; n < 420 && !A.routes[aim.to]; n++) {
      const q = r.need; let next: Input | null = null;
      if (q.k === 'choose') { const worth = (o: (typeof q.opts)[number]) => { let v = q.scene === scene && String(o.at) === line ? 900 : 0; for (const w of aim.want) { if (w.startsWith('-> ')) v += o.to === w.slice(3) ? 60 : 0; else for (const f of o.fx) { if (f.startsWith(w)) v += /^(flag|talk)/.test(w) ? 50 : Number(f.split(' ').pop()); } if (w.startsWith('flag ') && does(r, o.to, w)) v += 40; } for (const w of aim.not ?? []) if (o.fx.some(f => f.startsWith(w)) || does(r, o.to, w)) v -= 200; if (/^“?(Not |Nothing|Maybe later|I need|Another time)/.test(o.t)) v -= 1; return v; }; const best = q.opts.filter(o => o.ok).sort((a, b) => worth(b) - worth(a))[0]; next = { k: 'opt', i: best.i }; }
      else if (q.k === 'fight') next = { k: 'end', how: aim.then && q.tag.startsWith('turn_') ? 'lose' : 'win' };
      else {
        const a = q.more.find(a => (aim.want.includes('talk ' + a.id.slice(4)) || (a.scene && !held() && (aim.want.some(w => w.startsWith('flag ') && does(r, a.scene!, w))))) && !told.has(a.id + a.scene)), who = !a && !held() && aim.want.some(w => w.startsWith('flag ')) ? aim.then?.find(t => t.k === 'set' && t.what === 'bond' && r.s.party.includes(t.id!) && (r.s.bonds[t.id!] ?? 0) < 45) : null;
        if (a) { told.add(a.id + a.scene); next = { k: 'act', id: a.id }; } else if (who && who.k === 'set') next = { k: 'set', what: 'bond', id: who.id, v: 45 }; else if (then.length && held()) next = then.shift()!; else if (q.go) next = { k: 'act', id: q.go.id };
      }
      if (!next) break; try { if (!(await r.do(next))) break; } catch (e) { A.faults.push(`${e} on the way to ${aim.to}`); break; }
      for (const e of r.log) if ('h' in e && e.h.k === 'scene' && !A.routes[e.h.id] && !e.h.id.startsWith('_')) A.routes[e.h.id] = r.inputs.slice(); for (const e of r.log) if ('did' in e && e.scene) { const k = e.scene + '#' + e.opt; A.taken.add(k); A.routes[k] ??= r.inputs.slice(0, e.at + 1); }
    }
    if (A.routes[aim.to]) { queue.push(A.routes[aim.to]); await walk(); } else A.faults.push('no way to ' + aim.to + ', stopped at ' + (r.need.k === 'choose' ? r.need.scene : r.need.k) + ' ' + JSON.stringify({ quests: Object.entries(r.s.quests).filter(([, q]) => !q.done).map(([k, q]) => k + q.s), axes: r.s.axes, gold: r.s.gold, brannoc: r.s.flags.brannoc, tolley: r.s.flags.branTolley }));
  }
  return A;
}
