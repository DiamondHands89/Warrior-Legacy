// Takes the graphics and animation engine out of this game and into the Diamond-Engine repository, compiled.
//   node tools/engine.mjs [folder of Diamond-Engine]      copies, builds and tests
//   node tools/engine.mjs [folder] --check                only says whether the two are the same
// The game keeps its own copy in src/engine, because its page is built where the other repository cannot be reached.
// Committing and pushing over there is left to whoever runs this.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const args = process.argv.slice(2), check = args.includes('--check'), to = resolve(args.find(a => !a.startsWith('--')) ?? '../diamond-engine'), from = resolve(import.meta.dirname, '../src/engine');
if (!existsSync(join(to, 'package.json')) || JSON.parse(readFileSync(join(to, 'package.json'), 'utf8')).name !== 'diamond-engine') { console.error(`No Diamond-Engine at ${to}. Clone it beside this repository, or name its folder.`); process.exit(1); }
const src = join(to, 'src'), have = existsSync(src) ? readdirSync(src) : [], want = readdirSync(from), changed = [];
for (const f of want) { const s = readFileSync(join(from, f), 'utf8'); if (!have.includes(f) || readFileSync(join(src, f), 'utf8') !== s) { changed.push(f); if (!check) { mkdirSync(src, { recursive: true }); writeFileSync(join(src, f), s); } } }
const gone = have.filter(f => !want.includes(f)); if (!check) for (const f of gone) rmSync(join(src, f));
console.log(changed.length + gone.length ? `${changed.length} changed, ${gone.length} gone: ${[...changed, ...gone.map(f => '-' + f)].join(', ')}` : 'The same already.');
if (check) process.exit(changed.length + gone.length ? 1 : 0);
const run = (...a) => execFileSync('npm', a, { cwd: to, stdio: 'inherit' }); if (!existsSync(join(to, 'node_modules'))) run('install', '--no-audit', '--no-fund'); run('run', 'build'); run('test');
