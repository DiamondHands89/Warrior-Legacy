// The story map plays the story without the 3D world. These checks make sure that it tells the truth.
import { createServer } from 'vite';
import { mapData } from '../tools/map-data.mjs';
let v, Run; const load = async () => { v ??= await createServer({ configFile: false, optimizeDeps: { noDiscovery: true, entries: [] }, logLevel: 'error', server: { middlewareMode: true, ws: false }, appType: 'custom' }); return p => v.ssrLoadModule(p); };
export const close = () => v?.close();
/** Every scene is on the chart, every scene and choice can be played, and nothing goes wrong on the way. */
export async function whole() {
  const L = await load(), { C, A, data } = await mapData(L), bad = [...A.faults.slice(0, 5)], ids = new Set(C.nodes.map(n => n.id)), { TITLES, SHARED } = await L('/src/story/spine.ts'), { ASK } = await L('/src/map/plan.ts'), { flagText, quietFlag } = await L('/src/story/words.ts');
  for (const id in C.S) { if (!(id in A.routes)) bad.push('never reached: ' + id); if (!C.at[id] && !SHARED.includes(id)) bad.push('not on the chart: ' + id); C.S[id].forEach((l, i) => { if (l.k === 'opt' && !(`${id}#${i}` in A.routes)) bad.push(`never offered: ${id}#${i}`); }); }
  for (const n of C.nodes) { if ((n.k === 'scene' || n.k === 'check') && !TITLES[n.id]) bad.push('no title: ' + n.id); if (n.k === 'ask' && !ASK[n.ref]) bad.push('no question: ' + n.id); if (n.t.length > 150) bad.push('long title: ' + n.id); } for (const e of C.edges) if (!ids.has(e.a) || !ids.has(e.b)) bad.push(`broken link ${e.a} > ${e.b}`); for (const id in TITLES) if (!ids.has(id)) bad.push('title for a missing box: ' + id);
  for (const id in C.S) for (const l of C.S[id]) for (const c of l.k === 'cmd' ? [l.c] : l.k === 'opt' ? l.fx : []) { const [w, k, ...v] = c.split(/\s+/); if (w === 'flag' && !quietFlag(k) && !flagText(k, v.length ? v.join(' ') : true)) bad.push(`no plain words for flag ${k} ${v.join(' ')}`); }
  if (bad.length) throw Error(bad.slice(0, 12).join('; ')); return `${data.nodes.length} boxes, ${data.edges.length} links, ${A.runs} runs`;
}
/** Sera's third: both ways of asking her along, and all three answers. */
export async function third() {
  const L = await load(), { Run } = await L('/src/map/sim.ts'), C = await L('/src/game/company.ts'), bad = [], ends = new Set();
  for (const ask of [1, 'brother']) for (const [say, then, flag, with_, trust] of [[0, null, 'third', true, 1], [1, 0, 'none', true, 1], [1, 1, undefined, false, -1]]) {
    const r = await Run.open(), way = `${ask}/${say}/${then}`; await r.toward('sera_caught', () => false); const opt = async (scene, i) => { if (r.need.k !== 'choose' || r.need.scene !== scene) { bad.push(`${way}: at ${r.need.scene ?? r.need.k} and not at ${scene}`); return; } const at = r.need.opts[i]; if (!(await r.do({ k: 'opt', i: at.i }))) bad.push(`${way}: cannot choose ${i} in ${scene}`); };
    if (ask === 1) await opt('sera_caught', 1); else { await opt('sera_caught', 4); await opt('sera_owe', 0); } if (r.s.roster.includes('sera')) bad.push(way + ': she joined before anything was agreed'); const b0 = r.s.bonds.sera; await opt('sera_join', say); if (then !== null) await opt('sera_refuse', then);
    const s = r.s, f = s.flags; ends.add(['sera_third', 'sera_respect', 'sera_away'].find(q => r.saw(q))); if (f.share !== flag || s.roster.includes('sera') !== with_ || s.party.includes('sera') !== with_) bad.push(`${way}: share ${f.share}, party ${s.party}`); if (Math.sign(s.bonds.sera - b0) !== trust) bad.push(`${way}: trust went from ${b0} to ${s.bonds.sera}`); if (!with_ && f.sera !== 'greedy') bad.push(way + ': sera is ' + f.sera); if (!s.quests.road?.done || !s.quests.ward) bad.push(way + ': the story does not go on');
    const cut = C.yours(s); if (Math.abs(cut - (flag === 'third' ? 2 / 3 : 1)) > 1e-9) bad.push(`${way}: ${cut} is left`); if (with_) { s.party = s.party.filter(q => q !== 'sera'); if (C.yours(s) !== 1) bad.push(way + ': she is paid while she waits at camp'); s.party.push('sera'); }
    if (with_) { s.lv = 40; const m = C.mate(s, 'sera'); m.lv = 30; m.xp = 0; let n = 0; while (m.lv < 38 && n++ < 9e4) C.teach(s, 900 * C.yours(s)); m.took = n; r.took = n; for (let i = 0; i < 9e4; i++) C.teach(s, 900 * C.yours(s)); if (m.lv !== (flag === 'third' ? 43 : 40)) bad.push(`${way}: she stops at level ${m.lv} beside a level 40`); (third.took ??= {})[flag] = n; }
  }
  if (ends.size !== 3) bad.push('endings: ' + [...ends]); const { third: a, none: b } = third.took; if (!(a < b * 0.7)) bad.push(`she needs ${a} fights with a share and ${b} without`); if (bad.length) throw Error(bad.slice(0, 8).join('; ')); return `six ways through; eight levels take her ${a} fights with a share and ${b} without`;
}
/** Put into the game's page before Act One is played there: writes down every choice and every fight that was lost. */
export const record = () => { const g = __game, u = g.ui, S = g.story, R = (window.__rec = []); let cur = ''; S.watch = id => { cur = id; R.push({ scene: id }); }; const ch = u.choose.bind(u); u.choose = async list => { const at = cur, ok = S.offer.filter(o => S.test(o.q)), i = await ch(list); R.push({ at, i: S.scenes[at].indexOf(ok[i]) }); return i; }; };
/** Plays the same choices on the map and compares what the two of them remember at the end. */
export async function compare(rec, end) {
  const L = await load(); ({ Run } = await L('/src/map/sim.ts')); const r = await Run.open(), picks = rec.filter(e => e.at), scenes = new Set(rec.filter(e => e.scene).map(e => e.scene)); let k = 0;
  for (let n = 0; n < 200 && !(r.s.quests.roads && r.need.k === 'world'); n++) { const q = r.need; if (q.k === 'choose') { const e = picks[k++]; if (!e || e.at !== q.scene) throw Error(`the map asks at ${q.scene}, the game asked at ${e?.at}`); const o = q.opts.find(o => o.at === e.i); if (!o?.ok) throw Error(`${q.scene}#${e.i} is locked on the map: ${o?.why}`); await r.do({ k: 'opt', i: o.i }); } else if (q.k === 'fight') { const lost = q.tag === 'levy' && scenes.has('levy_lost'); await r.do({ k: 'end', how: lost ? 'lose' : 'win' }); } else { const next = picks[k], a = (next?.at === 'pell_start' || next?.at === 'ward_window') && q.more.find(a => a.scene === next.at) || q.go; if (!a) throw Error('nothing to do on the map'); await r.do({ k: 'act', id: a.id }); } }
  const s = r.s, bad = [], quiet = /^(tip|tut|seen|act|doubt|standby|ghost|hint)/i, F = o => Object.fromEntries(Object.entries(o).filter(([k]) => !quiet.test(k)).sort()); const a = F(s.flags), b = F(end.flags); for (const f of new Set([...Object.keys(a), ...Object.keys(b)])) if (a[f] !== b[f]) bad.push(`${f}: map ${a[f]}, game ${b[f]}`);
  s.axes.forEach((x, i) => { if (Math.abs(x - end.axes[i]) > 0.01) bad.push(`axis ${i}: map ${x}, game ${end.axes[i]}`); }); for (const v in s.voices) if (Math.abs(s.voices[v] - end.voices[v]) > 0.01) bad.push(`voice ${v}: map ${s.voices[v]}, game ${end.voices[v]}`); for (const [q, x] of Object.entries(end.quests)) if (!s.quests[q] || !!s.quests[q].done !== !!x.done) bad.push(`quest ${q}`); if (String([...s.roster].sort()) !== String([...end.roster].sort())) bad.push(`roster: map ${s.roster}, game ${end.roster}`);
  if (bad.length) throw Error('the map and the game disagree. ' + bad.slice(0, 8).join('; ')); return `map agrees after ${k} choices`;
}

/** Everybody you can turn away: every parting that brings them back, every answer, and nobody who should stay away. */
export async function foes() {
  const L = await load(), { Run } = await L('/src/map/sim.ts'), bad = []; let n = 0, ways = 0;
  const WHO = { sera: ['greedy', 'chased', 'even'], brannoc: ['sold', 'freed'], isolde: ['refused'], corvane: ['messenger', 'fooled', 'shamed'] }, NOT = { sera: ['jailed', 'asked', 'dead', 'gone'], brannoc: ['dead', 'gone'], isolde: ['stayed', 'dead', 'gone'], corvane: ['left', 'escort', 'dead', 'gone'] }, giver = { sera: 'osric', brannoc: 'dobbin', isolde: 'pim', corvane: 'halloran' };
  const start = async (id, flag, lost = true) => { const r = await Run.open(), s = r.s; s.flags = { intro: true, mantle: true, dobbin: true, [id]: flag }; s.quests = Object.fromEntries(['scrap', 'levy', 'night', 'road', 'ward', 'keep', 'rookq', 'copse'].map(q => [q, { s: 9, n: 0, done: true }])); s.gold = 900; if (!lost) { s.roster.push(id); } return r; };
  const act = f => r => { const a = r.need.more?.find(f); return a ? r.do({ k: 'act', id: a.id }) : false; }, talk = id => act(a => a.id === 'npc:' + giver[id]), step = id => act(a => a.id === 'step:foe' + id), clear = r => { r.w.story.queue.length = 0; };
  const fresh = async (id, flag, joined) => { const r = await start(id, flag, !joined); r.w.story.syncNpc(); for (let i = 0; i < 6 && r.need.k === 'choose'; i++) await r.do({ k: 'opt', i: 0 }); await r.do({ k: 'set', what: 'gold', v: 900 }); clear(r); return r; };
  for (const id in WHO) {
    for (const [flag, joined] of [...NOT[id].map(f => [f, false]), [WHO[id][0], true]]) { const r = await fresh(id, flag, joined); if (r.need.more?.some(a => a.scene === `foe_${id}_start`)) bad.push(`${id} comes back although ${joined ? 'already with you' : flag}`); n++; }
    for (const flag of WHO[id]) for (const ask of [0, 1, 2]) for (const end of ask ? [0, 1, 2, 3] : [-1]) {
      ways++; const way = `${id}/${flag}/${ask}/${end}`, r = await fresh(id, flag), opt = async i => { if (r.need.k !== 'choose') { bad.push(`${way}: nothing to choose at ${r.w.scene}`); return; } await r.do({ k: 'opt', i }); };
      if (!(await talk(id)(r))) { bad.push(way + ': nobody mentions them'); continue; } await opt(0); if (!(await step(id)(r))) { bad.push(way + ': nowhere to go'); continue; } await opt(ask);
      if (ask) { if (r.need.k !== 'fight' || r.need.tag !== 'foe_' + id) { bad.push(`${way}: no fight but ${r.need.k} ${r.need.tag}`); continue; } if (end === 0) { await r.do({ k: 'end', how: 'lose' }); if (r.s.quests['foe' + id].s !== 0 || !(await step(id)(r)) || !r.saw(`foe_${id}_again`)) bad.push(way + ': no second try'); await opt(ask); } await r.do({ k: 'end', how: 'win' }); await opt(end); }
      const s = r.s; if (!s.quests['foe' + id]?.done) bad.push(way + ': not finished'); if (s.roster.includes(id) !== (end === 0)) bad.push(way + ': wrong company'); if (s.flags[id] === flag) bad.push(way + ': nothing is remembered'); if (s.quests.roads) bad.push(way + ': the main story moved'); if (r.need.more?.some(a => a.scene === `foe_${id}_start`)) bad.push(way + ': it can be done twice');
    }
  }
  if (bad.length) throw Error(bad.slice(0, 8).join('; ')); return `${ways} ways through, ${n} partings that stay quiet`;
}
