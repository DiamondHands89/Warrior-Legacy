// The recordings. `node tools/voice.mjs lines <file>` writes down every line that somebody says; `tools/voice/make.py` speaks the ones that have no file yet;
// `node tools/voice.mjs` looks at what is there, puts away what no longer fits any line, and writes the list that the game reads. See docs/VOICES.md.
import { createServer } from 'vite';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url).pathname, out = root + 'public/voice/';
/** Everything that is said, with who says it. Hero lines stand under `hero` and are needed once for each of the hero's voices. */
export async function wanted(L) {
  const { parse } = await L('/src/game/story.ts'), { SCENES } = await L('/src/story/scenes.ts'), { NPCS, UNSEEN } = await L('/src/story/npcs.ts'), { COMPANIONS, VOICES } = await L('/src/data/people.ts'), { HIRED } = await L('/src/arena/hired.ts'), { BOSS_SAY, SHOP_HI } = await L('/src/story/npcs.ts'), V = await L('/src/data/voices.ts'), all = new Map(), add = (who, text, where) => { const s = V.speaker(who), f = s === 'you' ? 'hero' : s, t = V.spoken(text); if (!t) return; const id = `${f}/${V.lineKey(text)}`, o = all.get(id); if (o) { if (o.text !== t) throw Error(`two lines share the name ${id}`); return; } all.set(id, { id, who: f, text: t, where }); };
  for (const [id, N] of Object.entries(parse(SCENES))) for (const n of N) if (n.k === 'say') add(n.who, n.t, id); else if (n.k === 'opt' && V.aloud(n.t)) add('you', V.aloud(n.t), id);
  for (const n of NPCS) { for (const [, t] of n.lines ?? []) add(n.id, t, 'in passing'); if (n.shop) { add(n.id, SHOP_HI[n.shop], 'in the shop'); } } for (const t of ['Show me what you’ve got.', 'Have you heard any news?', 'Not today, thanks.']) add('you', t, 'in a shop');
  for (const k in BOSS_SAY) add(k, BOSS_SAY[k], 'in the middle of the fight');
  for (const c of [...COMPANIONS, ...HIRED]) for (const t of [...c.barks.fight, ...c.barks.idle, c.barks.down]) add(c.id, t, 'in a fight or on the way'); add('you', V.SAMPLE, 'choosing a voice');
  const people = {}; for (const n of NPCS) people[V.speaker(n.id)] ??= { name: n.name, fem: !!n.look?.fem, scale: n.look?.scale ?? 1, bulk: n.look?.bulk ?? 1, old: n.look?.marks === 'lines' }; for (const c of [...COMPANIONS, ...HIRED]) people[c.id] = { name: c.name, fem: !!c.look.fem, scale: c.look.scale ?? 1, bulk: c.look.bulk ?? 1 }; for (const v of VOICES) people[v.id] = { name: `${v.name} ${v.epithet}` }; for (const k in UNSEEN) people[k] ??= { name: UNSEEN[k] }; people.narr = { name: 'The narrator' };
  return { lines: [...all.values()], people, heroes: V.HEROES.map(h => h.id) };
}
const files = (d, r = /\.mp3$/) => (existsSync(d) ? readdirSync(d).filter(f => r.test(f)) : []);
if (process.argv[1] === new URL(import.meta.url).pathname) {
  const v = await createServer({ configFile: false, root, optimizeDeps: { noDiscovery: true, entries: [] }, logLevel: 'error', server: { middlewareMode: true }, appType: 'custom' }), W = await wanted(p => v.ssrLoadModule(p)); await v.close();
  if (process.argv[2] === 'lines') { writeFileSync(process.argv[3], JSON.stringify(W)); console.log(`${W.lines.length} lines, ${W.lines.filter(l => l.who === 'hero').length} of them the hero's`); process.exit(0); }
  const need = new Map(); for (const l of W.lines) for (const f of l.who === 'hero' ? W.heroes : [l.who]) { const k = l.id.split('/')[1]; (need.get(f) ?? need.set(f, new Set()).get(f)).add(k); }
  let old = 0, size = 0, n = 0; const have = {}, sum = createHash('sha1'); for (const f of existsSync(out) ? readdirSync(out).filter(f => f !== 'own' && statSync(out + f).isDirectory()).sort() : []) for (const x of files(out + f).sort()) { const k = x.slice(0, -4), p = `${out}${f}/${x}`; if (!need.get(f)?.has(k)) { rmSync(p); old++; continue; } n++; size += statSync(p).size; sum.update(readFileSync(p)); (have[f] ??= []).push(k); }
  const own = {}; let lost = []; for (const f of existsSync(out + 'own') ? readdirSync(out + 'own') : []) for (const x of files(`${out}own/${f}`, /\.(mp3|m4a|aac|wav|ogg)$/i)) { const [k, e] = x.split('.'); if (need.get(f)?.has(k)) { own[`${f}/${k}`] = e; sum.update(readFileSync(`${out}own/${f}/${x}`)); } else lost.push(`own/${f}/${x}`); }
  const lines = {}; for (const f in have) if (!f.startsWith('hero')) lines[f] = have[f].join(' '); const H = W.heroes.map(h => new Set(have[h] ?? [])); if (have[W.heroes[0]]) lines.hero = have[W.heroes[0]].filter(k => H.every(s => s.has(k))).join(' ');
  mkdirSync(out, { recursive: true }); writeFileSync(out + 'index.json', JSON.stringify({ v: sum.digest('hex').slice(0, 8), lines, ...(Object.keys(own).length ? { own } : {}) }));
  // The script for whoever wants to record: every person's lines, with the name that each file has to have
  const by = {}; for (const l of W.lines) (by[l.who] ??= []).push(l); const name = k => (k === 'hero' ? 'The hero' : (W.people[k]?.name ?? k).replace('{name}, more or less', 'The Echo')), dir = root + 'docs/script/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true });
  const order = Object.keys(by).sort((a, b) => by[b].length - by[a].length); for (const k of order) writeFileSync(`${dir}${k}.md`, `# ${name(k)}\n\nPut your files in \`public/voice/own/${k === 'hero' ? 'hero1 … hero8' : k}/\`. ${by[k].length} lines.\n\n| File | Scene | Line |\n|---|---|---|\n${by[k].map(l => `| \`${l.id.split('/')[1]}\` | ${l.where} | ${l.text.replace(/\|/g, '/')} |`).join('\n')}\n`);
  writeFileSync(dir + 'README.md', `# Who says what\n\nOne page for each speaker. How to use them is in [VOICES.md](../VOICES.md).\n\n${order.map(k => `- [${name(k)}](${k}.md), ${by[k].length}`).join('\n')}\n`);
  const miss = [...need].reduce((s, [f, q]) => s + q.size - (have[f]?.length ?? 0), 0); console.log(`${n} recordings, ${(size / 1e6).toFixed(0)} MB, ${Object.keys(own).length} of your own. ${miss} still missing, ${old} old ones put away.`); if (lost.length) console.log('These of your own fit no line, because its words have changed or the name is mistyped:\n  ' + lost.join('\n  '));
}
