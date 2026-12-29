import { clamp, pick, rand } from './util';

/** All sound is synthesised at runtime: no audio files. */
class Sfx {
  ctx?: AudioContext; master!: GainNode; mus!: GainNode; sfx!: GainNode; rev!: ConvolverNode; private nb!: AudioBuffer;
  vol = { sfx: 0.8, music: 0.55 }; private last: Record<string, number> = {};
  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const C = (window as any).AudioContext || (window as any).webkitAudioContext; const c: AudioContext = this.ctx = new C();
      this.master = c.createGain(); const comp = c.createDynamicsCompressor(); comp.threshold.value = -16; this.master.connect(comp); comp.connect(c.destination);
      this.sfx = c.createGain(); this.mus = c.createGain(); this.sfx.connect(this.master); this.mus.connect(this.master);
      this.nb = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      const ir = c.createBuffer(2, c.sampleRate * 2.6, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const b = ir.getChannelData(ch); for (let i = 0; i < b.length; i++) b[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / b.length, 2.6); }
      this.rev = c.createConvolver(); this.rev.buffer = ir; const rg = c.createGain(); rg.gain.value = 0.3; this.rev.connect(rg); rg.connect(this.master); this.mus.connect(this.rev);
      this.setVol();
    } catch { this.ctx = undefined; }
  }
  setVol() { if (!this.ctx) return; this.sfx.gain.value = this.vol.sfx; this.mus.gain.value = this.vol.music * 0.5; }
  noise(dur: number, f0: number, f1: number, g: number, type: BiquadFilterType = 'bandpass', q = 1, at = 0) {
    const c = this.ctx!; const t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.nb; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + Math.min(0.02, dur * 0.2)); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(a); a.connect(this.sfx); s.start(t, Math.random()); s.stop(t + dur + 0.02);
  }
  tone(dur: number, f0: number, f1: number, g: number, type: OscillatorType = 'sine', at = 0, wet = false) {
    const c = this.ctx!; const t = c.currentTime + at, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(15, f1), t + dur); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + 0.008); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a); a.connect(this.sfx); if (wet) a.connect(this.rev); o.start(t); o.stop(t + dur + 0.02);
  }
  play(n: string, v = 1) {
    if (!this.ctx || this.ctx.state !== 'running' || v < 0.03) return; const now = this.ctx.currentTime; if (now - (this.last[n] ?? -1) < 0.045) return; this.last[n] = now; const r = rand(0.9, 1.12);
    const N = this.noise.bind(this), T = this.tone.bind(this);
    switch (n) {
      case 'swing': N(0.2, 500 * r, 1900 * r, 0.22 * v, 'bandpass', 1.4); break;
      case 'heavy': N(0.34, 250 * r, 1100 * r, 0.34 * v, 'bandpass', 1.2); break;
      case 'hit': N(0.12, 2600 * r, 400, 0.4 * v, 'lowpass'); T(0.13, 190 * r, 60, 0.45 * v, 'triangle'); break;
      case 'crit': N(0.2, 4200, 500, 0.5 * v, 'lowpass'); T(0.24, 260 * r, 45, 0.6 * v, 'triangle'); T(0.16, 1500 * r, 900, 0.1 * v, 'square'); break;
      case 'hurt': N(0.16, 900, 200, 0.45 * v, 'lowpass'); T(0.2, 130 * r, 48, 0.5 * v, 'sine'); break;
      case 'block': N(0.09, 3200, 1400, 0.3 * v); T(0.16, 420 * r, 300, 0.2 * v, 'square'); break;
      case 'parry': for (const f of [1240, 1865, 2790, 3720]) T(0.6, f * r, f * 0.985, 0.13 * v, 'triangle', 0, true); N(0.06, 6000, 3000, 0.4 * v, 'highpass'); break;
      case 'glint': T(0.16, 2100, 2600, 0.12 * v, 'triangle', 0, true); break;
      case 'dodge': N(0.26, 900, 240, 0.2 * v); break;
      case 'perfect': T(0.5, 620, 1240, 0.14 * v, 'sine', 0, true); N(0.4, 400, 3000, 0.16 * v); break;
      case 'jump': N(0.14, 420, 800, 0.14 * v); break; case 'land': N(0.12, 300, 90, 0.3 * v, 'lowpass'); break;
      case 'step': N(0.06, 420 * r, 200, 0.07 * v, 'lowpass'); break;
      case 'fire': N(0.45, 260, 1100 * r, 0.35 * v, 'lowpass', 2); T(0.35, 110, 55, 0.2 * v, 'sawtooth'); break;
      case 'frost': for (let i = 0; i < 4; i++) T(0.3, rand(1600, 3600), rand(1400, 3000), 0.055 * v, 'triangle', i * 0.03, true); N(0.3, 5200, 2600, 0.14 * v, 'highpass'); break;
      case 'storm': N(0.35, 5200, 700, 0.42 * v, 'bandpass', 0.6); T(0.12, 2200 * r, 90, 0.18 * v, 'sawtooth'); N(0.6, 180, 60, 0.3 * v, 'lowpass', 1, 0.05); break;
      case 'stone': N(0.4, 340, 70, 0.6 * v, 'lowpass'); T(0.35, 78, 34, 0.5 * v, 'triangle'); break;
      case 'wind': N(0.5, 500, 1700 * r, 0.26 * v, 'bandpass', 2.4); break;
      case 'shadow': T(0.55, 170 * r, 62, 0.24 * v, 'sawtooth', 0, true); N(0.5, 700, 160, 0.22 * v, 'lowpass', 5); break;
      case 'radiant': for (const f of [523, 784, 1046, 1568]) T(0.7, f, f * 1.004, 0.07 * v, 'sine', 0, true); break;
      case 'venom': for (let i = 0; i < 5; i++) T(0.09, rand(240, 640), rand(500, 900), 0.09 * v, 'sine', i * 0.045); N(0.35, 900, 300, 0.12 * v); break;
      case 'physical': N(0.25, 700, 2400, 0.24 * v); T(0.2, 150, 60, 0.3 * v, 'triangle'); break;
      case 'boom': N(0.75, 700, 50, 0.75 * v, 'lowpass'); T(0.6, 95, 26, 0.7 * v, 'sine'); break;
      case 'roar': T(0.95, 115 * r, 58, 0.34 * v, 'sawtooth', 0, true); N(0.9, 560, 190, 0.4 * v, 'bandpass', 2); break;
      case 'surge': T(1.4, 70, 420, 0.3 * v, 'sawtooth', 0, true); N(1.5, 200, 4200, 0.38 * v, 'bandpass', 0.8); T(1, 48, 28, 0.6 * v, 'sine', 0.5); break;
      case 'ui': T(0.06, 640, 720, 0.06 * v, 'triangle'); break; case 'open': N(0.16, 500, 1700, 0.09 * v); T(0.12, 330, 440, 0.06 * v, 'triangle'); break; case 'close': N(0.13, 1500, 500, 0.08 * v); break;
      case 'coin': T(0.16, 1500 * r, 1500, 0.07 * v, 'square'); T(0.25, 2250 * r, 2250, 0.06 * v, 'square', 0.06); break;
      case 'loot': [523, 659, 880].forEach((f, i) => T(0.4, f, f, 0.09 * v, 'triangle', i * 0.07, true)); break;
      case 'level': [392, 523, 659, 784, 1046].forEach((f, i) => T(0.8, f, f, 0.12 * v, 'triangle', i * 0.08, true)); break;
      case 'quest': [294, 440, 587].forEach((f, i) => T(1.1, f, f, 0.12 * v, 'triangle', i * 0.14, true)); break;
      case 'choir': for (const f of [147, 196, 220, 294]) T(2.4, f * rand(0.99, 1.01), f * rand(0.98, 1.02), 0.07 * v, 'sawtooth', rand(0, 0.3), true); N(2, 900, 500, 0.06 * v, 'bandpass', 6); break;
      case 'heal': [440, 554, 659].forEach((f, i) => T(0.5, f, f * 1.01, 0.08 * v, 'sine', i * 0.09, true)); break;
      case 'type': T(0.02, 300 * r, 240, 0.018 * v, 'triangle'); break; case 'deny': T(0.16, 170, 120, 0.12 * v, 'square'); break;
      case 'death': T(1.8, 196, 48, 0.3 * v, 'sawtooth', 0, true); N(1.4, 500, 60, 0.35 * v, 'lowpass'); break;
      case 'bell': for (const f of [98, 196, 261, 392]) T(3.2, f, f * 0.995, 0.12 * v, 'sine', 0, true); break;
    }
  }
  /* ---- Generative score: a drone, a plucked line and drums that enter with danger ---- */
  private next = 0; private step = 0; region = 0; danger = 0; private dz = 0; boss = false; quiet = false;
  private static MODES = [[0, 2, 4, 7, 9], [0, 1, 5, 7, 8], [0, 3, 5, 6, 10], [0, 2, 5, 7, 9], [0, 2, 3, 7, 10], [0, 3, 5, 7, 10], [0, 1, 5, 7, 10]];
  private static ROOT = [50, 45, 43, 48, 52, 46, 47];
  tick(dt: number) {
    const c = this.ctx; if (!c || c.state !== 'running' || this.vol.music <= 0) return; this.dz += clamp((this.danger - this.dz), -dt * 0.25, dt * 1.5);
    if (this.next < c.currentTime) this.next = c.currentTime + 0.05;
    while (this.next < c.currentTime + 0.25) { const beat = this.dz > 0.4 ? (this.boss ? 0.17 : 0.2) : 0.36; this.note(this.next, this.step++); this.next += beat; }
  }
  private osc(t: number, midi: number, dur: number, g: number, type: OscillatorType, cut: number, atk = 0.01) {
    const c = this.ctx!, o = c.createOscillator(), a = c.createGain(), f = c.createBiquadFilter(); o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12); o.detune.value = rand(-7, 7); f.type = 'lowpass'; f.frequency.value = cut; a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(f); f.connect(a); a.connect(this.mus); o.start(t); o.stop(t + dur + 0.05);
  }
  private drum(t: number, f: number, g: number, d: number) { const c = this.ctx!, o = c.createOscillator(), a = c.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f * 0.4, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(this.mus); o.start(t); o.stop(t + d + 0.02); }
  private note(t: number, s: number) {
    const m = Sfx.MODES[this.region % 7], r = Sfx.ROOT[this.region % 7], hot = this.dz > 0.4, bar = s % 16, sec = Math.floor(s / 32) % 4, sh = [0, 0, 3, 1][sec], deg = (i: number) => r + m[((i % 5) + 5) % 5] + Math.floor(i / 5) * 12;
    if (bar === 0) { this.osc(t, deg(sh) - 12, hot ? 3.4 : 6.6, 0.16, 'sawtooth', 320, 1.1); this.osc(t, deg(sh + 2), hot ? 3.4 : 6.6, 0.07, 'sawtooth', 620, 1.6); this.osc(t, deg(sh + 4), 6.2, 0.05, 'triangle', 900, 2); }
    if (!hot) { if (!this.quiet && (bar % 4 === 0 ? Math.random() < 0.62 : Math.random() < 0.2)) this.osc(t, deg(sh + pick([5, 6, 7, 8, 9, 10])), 2.6, 0.13, 'triangle', 1700); return; }
    if (bar % 8 === 0) this.drum(t, 88, 0.85, 0.4); if (bar % 8 === 3 || bar % 8 === 6) this.drum(t, 72, 0.6, 0.3); if (this.boss && bar % 2 === 1) this.drum(t, 150, 0.2, 0.09);
    if (bar % 2 === 0) this.osc(t, deg(sh + [0, 0, 2, 0, 3, 0, 2, 1][bar / 2]) - 12, 0.32, 0.22, 'sawtooth', 700); if (bar % 4 === 2 && Math.random() < 0.7) this.osc(t, deg(sh + pick([5, 7, 8, 9])), 0.9, 0.12, 'square', 1500);
  }
}
export const audio = new Sfx();
