import { COMP } from '../data/people';
import { Run, type Action, type Input } from './sim';

/** What was found by playing the story every way it can be played. */
export interface Atlas { /** The shortest natural way to reach each scene, as the things you would do. An option, `scene#line`, has the way up to and including taking it. */ routes: Record<string, Input[]>; /** Every option that was taken, as `scene#line`. */ taken: Set<string>; /** Scene to scene, in the order they were seen to happen. */ links: Set<string>; runs: number; faults: string[] }

/**
 * Plays the whole story again and again. Each run follows an earlier one up to some moment, does one thing there that has never been done, and then carries on in the plainest way.
 * The first way found to any scene is therefore the one with the fewest detours.
 */
export async function explore(S: Record<string, unknown>, limit = 6000): Promise<Atlas> {
  const A: Atlas = { routes: {}, taken: new Set(), links: new Set(), runs: 0, faults: [] }, tried = new Set<string>(), queue: Input[][] = [[]];
  const sign = (r: Run, scene?: string) => { if (!scene) return ''; const seen = new Set<string>(), out: string[] = []; const dig = (id: string, d: number) => { if (seen.has(id) || d > 2) return; seen.add(id); for (const [i, n] of (r.w.story.scenes[id] ?? []).entries()) { if (n.k === 'opt') { if (n.q) out.push(id + i + +r.w.story.test(n.q)); } else if (n.k === 'if' && r.w.story.test(n.q)) { out.push('>' + n.to); dig(n.to, d + 1); return; } else if (n.k === 'go') { dig(n.to, d + 1); return; } } }; dig(scene, 0); return out.join(); };
  const ran = { r: null as Run | null }, cause = (id: string) => (ran.r && sign(ran.r, 'break_' + id).includes('turn_') ? '!' : '');
  while (queue.length && A.runs < limit) {
    const start = queue.shift()!; A.runs++; let r: Run; try { r = await Run.open(undefined, start); } catch (e) { A.faults.push(String(e)); continue; } if (r.inputs.length < start.length) { A.faults.push('a route no longer fits: ' + JSON.stringify(start.slice(-2))); continue; }
    ran.r = r; let read = 0, last = ''; const note = () => { for (; read < r.log.length; read++) { const e = r.log[read]; if ('h' in e && e.h.k === 'scene') { const id = e.h.id; if (!A.routes[id] && !id.startsWith('_')) { let at = read; while (at >= 0 && !('did' in r.log[at])) at--; A.routes[id] = r.inputs.slice(0, at >= 0 ? (r.log[at] as any).at + 1 : 0); } if (last) A.links.add(last + '>' + id); last = id; } else if ('did' in e && e.scene) { last = e.scene + '#' + e.opt; A.taken.add(last); A.routes[last] ??= r.inputs.slice(0, e.at + 1); } } }; note();
    const branch = (key: string, ...i: Input[]) => { if (tried.has(key)) return; tried.add(key); queue.push([...r.inputs, ...i]); };
    for (let n = 0; n < 160; n++) {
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
  }
  void S; return A;
}
