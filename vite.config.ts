import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// The whole game builds to one self-contained HTML file, so it can be hosted
// anywhere, opened from disk, or wrapped in a native shell later.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: { target: 'es2021', assetsInlineLimit: 1e8, chunkSizeWarningLimit: 4000 },
});
