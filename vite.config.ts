import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';

/** Gives the page a name that follows from what is in it, and writes that down beside it. See src/core/fresh.ts. */
const named = () => ({ name: 'named', closeBundle() { const f = 'dist/index.html', s = readFileSync(f, 'utf8'), v = createHash('sha1').update(s).digest('hex').slice(0, 8); writeFileSync(f, s.replaceAll('__BUILD__', v)); writeFileSync('dist/version.json', JSON.stringify({ v })); } });

// The whole game builds to one self-contained HTML file, so it can be hosted
// anywhere, opened from disk, or wrapped in a native shell later.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile(), named()],
  build: { target: 'es2021', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 4000 },
});
