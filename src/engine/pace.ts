/** What draws the pictures, as far as the browser will say. */
export interface Chip { name: string; /** Built into the processor: fine for this game, but not at every setting. */ small: boolean; /** No graphics chip in use at all: the processor paints every dot by hand. */ none: boolean }
export function chip(): Chip {
  let name = ''; try { const gl = document.createElement('canvas').getContext('webgl2', { powerPreference: 'high-performance' }); if (gl) { const x = gl.getExtension('WEBGL_debug_renderer_info'); name = String(gl.getParameter(x ? x.UNMASKED_RENDERER_WEBGL : gl.RENDERER) ?? ''); gl.getExtension('WEBGL_lose_context')?.loseContext(); } } catch { /* it will not say */ }
  // "ANGLE (Intel, Intel(R) Iris(R) Xe Graphics (0x46A6) Direct3D11 vs_5_0 ps_5_0, D3D11)" is a long way to say Iris Xe.
  const short = (name.match(/^ANGLE \([^,]*, (.*?)(?: \(0x[0-9a-f]+\))?(?: Direct3D.*| OpenGL.*|, .*)?\)$/i)?.[1] ?? name).replace(/ANGLE Metal Renderer: /, '').replace(/\((R|TM)\)/gi, '').replace(/\s+/g, ' ').trim();
  const none = /swiftshader|llvmpipe|basic render|software/i.test(name), big = /geforce|\b[rg]tx\b|quadro|radeon (rx|pro)|arc\W+\w?\d{3}|apple m\d/i.test(short); return { name: short, none, small: none || (!big && /intel|iris|uhd|radeon|vega|adreno|mali/i.test(short)) };
}

/** How far each step goes: size of the picture, pictures between two sets of shadows, share of the grass. */
const STEPS = [[1, 2, 1], [0.88, 2, 0.8], [0.78, 3, 0.6], [0.68, 3, 0.45], [0.58, 4, 0.3]] as const;
/**
 * Counts how many pictures really arrive, and gives up detail nobody misses before anybody feels a delay.
 * It takes the detail back once there is time to spare, and more carefully each time that turns out to be a mistake.
 */
export class Pace {
  step = 0; fps = 60; private t = 0; private n = 0; private rest = 2; private good = 0; private need = 6; private from = -1; private was = 0; private tries = 0;
  get size() { return STEPS[this.step][0]; } get shade() { return STEPS[this.step][1]; } get grass() { return STEPS[this.step][2]; }
  /** Seconds since the last picture. Says whether anything changed. */
  tick(dt: number): boolean {
    if (dt > 0.3) { this.t = this.n = 0; return false; } this.t += dt; this.n++; if (this.t < 0.75) return false; const fps = this.fps = this.n / this.t; this.t = this.n = 0; if (this.rest > 0) { this.rest--; return false; } const s = this.step;
    if (fps < 54) {
      this.good = 0; if (this.from >= 0 && fps < this.was * 1.07 && ++this.tries > 1) { /* Giving things up did not help, so that was not what held it back: a screen that only shows thirty, say. */ this.step = this.from; this.from = -1; this.tries = 0; this.rest = 60; return this.step !== s; }
      if (this.from < 0) { this.from = s; this.was = fps; this.tries = 0; } this.step = Math.min(STEPS.length - 1, s + (fps < 32 ? 2 : 1)); if (this.step === s) { this.from = -1; this.rest = 8; } else this.rest = 1; return this.step !== s;
    }
    this.from = -1; this.tries = 0; if (fps < 57) { this.good = 0; return false; } if (++this.good < this.need || !s) return false; this.good = 0; this.need = Math.min(240, this.need * 2.5); this.step--; this.rest = 1; return true;
  }
}
