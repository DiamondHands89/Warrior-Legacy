// Keeps this game's copy of the engine (src/engine) and the Diamond-Engine repository the same, while other games work on it too.
//   node tools/engine.mjs [folder of Diamond-Engine]      joins what was done here with what was done there, builds and tests it there, and brings the result back here
//   node tools/engine.mjs [folder] --back                 the same, after you have settled by hand, over there, what it could not
//   node tools/engine.mjs [folder] --check                only says what differs
// Nothing is ever lost on either side: tools/engine.json remembers what the two last had in common, and only changes since then are carried over.
// The game keeps its own copy because its page is built where the other repository cannot be reached. Committing and pushing is left to whoever runs this, on both sides.
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2), back = args.includes('--back'), check = args.includes('--check'), to = resolve(args.find(a => !a.startsWith('--')) ?? '../diamond-engine'), here = resolve(import.meta.dirname, '../src/engine'), there = join(to, 'src'), note = resolve(import.meta.dirname, 'engine.json');
const stop = m => { console.error(m); process.exit(1); };
if (!existsSync(join(to, 'package.json')) || JSON.parse(readFileSync(join(to, 'package.json'), 'utf8')).name !== 'diamond-engine') stop(`No Diamond-Engine at ${to}. Clone it beside this repository, or name its folder.`);
const git = (...a) => execFileSync('git', a, { cwd: to, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'pipe'] }), may = (...a) => { try { return git(...a).trim(); } catch { return null; } }, npm = (...a) => execFileSync('npm', a, { cwd: to, stdio: 'inherit' });
const folder = d => Object.fromEntries(readdirSync(d).map(f => [f, readFileSync(join(d, f), 'utf8')])), put = (d, f, s) => (s === undefined ? rmSync(join(d, f), { force: true }) : writeFileSync(join(d, f), s));

if (check) { const a = folder(here), b = folder(there), d = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(f => a[f] !== b[f]); console.log(d.length ? `${d.length} differ: ${d.map(f => (a[f] === undefined ? f + ' (only there)' : b[f] === undefined ? f + ' (only here)' : f)).join(', ')}` : 'The same already.'); process.exit(d.length ? 1 : 0); }
if (!back) {
  if (git('status', '--porcelain').trim()) stop(`There is work in ${to} that has not been committed.`);
  npm('run', '-s', 'join'); // what other games have put on its main
  const was = JSON.parse(readFileSync(note, 'utf8')).src; if (may('cat-file', '-t', was) !== 'tree') stop(`${to} does not know the version that this game last had in common with it (${was}). Was it pushed? Is the clone a shallow one?`);
  const old = Object.fromEntries(git('ls-tree', '--name-only', was).trim().split('\n').map(f => [f, git('show', `${was}:${f}`)])), mine = folder(here), theirs = folder(there), took = [], gave = [], clash = [], dir = mkdtempSync(join(tmpdir(), 'engine-'));
  for (const f of new Set([...Object.keys(old), ...Object.keys(mine), ...Object.keys(theirs)])) {
    const o = old[f], a = mine[f], b = theirs[f]; if (a === b) continue;
    if (a === o) { took.push(f); continue; } if (b === o) { gave.push(f); put(there, f, a); continue; }
    if (a === undefined || b === undefined) { clash.push(`${f} (changed on one side, gone on the other)`); continue; }
    const N = ['mine', 'old', 'theirs'].map(n => join(dir, n)); [a, o ?? '', b].forEach((s, i) => writeFileSync(N[i], s)); const r = spawnSync('git', ['merge-file', '-p', ...(f === 'index.ts' ? ['--union'] : []), '-L', 'this game', '-L', 'before', '-L', 'Diamond-Engine', ...N], { encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status < 0 || r.status > 127) stop(`${f}: ${r.stderr}`); put(there, f, r.stdout); (r.status ? clash : gave).push(f); if (!r.status) took.push(f);
  }
  rmSync(dir, { recursive: true }); console.log(`From here to there: ${gave.join(', ') || 'nothing'}\nFrom there to here: ${took.join(', ') || 'nothing'}`);
  if (clash.length) stop(`Settle these in ${there}, keeping what both sides meant, and then run this again with --back:\n  ${clash.join('\n  ')}`);
}
const all = folder(there), open = Object.keys(all).filter(f => /^(<{7}|>{7}) /m.test(all[f])); if (open.length) stop(`Not settled yet: ${open.join(', ')}`);
if (!existsSync(join(to, 'node_modules'))) npm('install', '--no-audit', '--no-fund');
try { npm('run', 'build'); npm('test'); } catch { stop('It does not work over there yet, and nothing was changed here. Put it right in its src, then run this again with --back.'); }
for (const f of Object.keys(folder(here))) if (!(f in all)) put(here, f); for (const f in all) put(here, f, all[f]);
git('add', 'src'); writeFileSync(note, JSON.stringify({ src: git('write-tree', '--prefix=src/').trim() }) + '\n');
console.log('Both are the same now. Run this game’s own tests, then commit and push both: Diamond-Engine first.');
