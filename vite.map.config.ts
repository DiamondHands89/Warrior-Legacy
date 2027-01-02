import { defineConfig, type Plugin } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { createServer } from 'vite';
import { rename } from 'node:fs/promises';
// @ts-ignore plain JavaScript, shared with the tests
import { mapData } from './tools/map-data.mjs';

/** The chart is worked out from the game's own story files each time the page is built, so it can never be older than the story. */
const story = (): Plugin => ({
  name: 'story-map', resolveId: id => (id === 'virtual:map' ? '\0map' : null),
  async load(id) {
    if (id !== '\0map') return null; const v = await createServer({ configFile: false, root: import.meta.dirname, server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error', optimizeDeps: { noDiscovery: true } });
    try { const { A, data } = await mapData((p: string) => v.ssrLoadModule(p)); if (A.faults.length) this.warn(`${A.faults.length} faults while playing the story: ${A.faults[0]}`); return 'export default ' + JSON.stringify(data); } finally { await v.close(); }
  },
  async closeBundle() { await rename('dist-map/map.html', 'dist-map/index.html').catch(() => {}); }
});
export default defineConfig({ base: './', publicDir: false, plugins: [story(), viteSingleFile()], build: { target: 'es2021', outDir: 'dist-map', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 4000, rollupOptions: { input: 'map.html' } } });
