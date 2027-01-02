import { clamp, pick, rand } from '../engine/util';

/**
 * All sound is synthesised at runtime: no audio files.
 * Signal path: voices -> bus (effects, music, ambience, speech) -> master -> compressor -> limiter -> speakers.
 * Everything keeps some energy above 300 Hz, because a phone speaker plays nothing much below that.
 */
type Wave = OscillatorType; type Any = BaseAudioContext;
const IOS = typeof navigator !== 'undefined' && (/iP(hone|ad|od)/.test(navigator.userAgent) || (/Mac/.test(navigator.platform ?? '') && navigator.maxTouchPoints > 1));
const hz = (m: number) => 440 * Math.pow(2, (m - 69) / 12);

/** One place's music: root note, scale, tempo, a chord for each bar, and two tunes as [eighth, scale step, length in eighths]. */
interface Song { root: number; scale: number[]; bpm: number; prog: number[]; lead: 'flute' | 'harp' | 'reed' | 'bell'; a: [number, number, number][]; b: [number, number, number][]; wind: number; cut: number; birds?: boolean; drops?: boolean; rumble?: boolean }
const THEME: [number, number, number][] = [[0, 4, 3], [3, 5, 1], [4, 7, 4], [8, 6, 2], [10, 5, 2], [12, 4, 4], [16, 2, 3], [19, 3, 1], [20, 4, 6], [28, 3, 2], [30, 1, 2]];
const ANSWER: [number, number, number][] = [[0, 7, 3], [3, 8, 1], [4, 9, 4], [8, 8, 2], [10, 7, 2], [12, 5, 4], [16, 4, 3], [19, 5, 1], [20, 3, 4], [24, 2, 2], [26, 1, 2], [28, 0, 4]];
const SONGS: Song[] = [
  { root: 62, scale: [0, 2, 4, 5, 7, 9, 10], bpm: 84, prog: [0, 6, 3, 0, 5, 3, 6, 0], lead: 'flute', a: THEME, b: ANSWER, wind: 0.5, cut: 520, birds: true },
  { root: 57, scale: [0, 1, 3, 5, 7, 8, 10], bpm: 66, prog: [0, 1, 0, 5, 3, 1, 6, 0], lead: 'reed', a: [[0, 4, 4], [6, 5, 2], [8, 4, 6], [16, 3, 4], [22, 1, 2], [24, 0, 6]], b: [[0, 7, 6], [8, 5, 4], [12, 4, 4], [16, 5, 3], [19, 3, 5], [26, 1, 6]], wind: 0.35, cut: 380, drops: true },
  { root: 55, scale: [0, 2, 3, 5, 7, 8, 11], bpm: 76, prog: [0, 5, 3, 4, 0, 5, 1, 4], lead: 'reed', a: [[0, 0, 2], [2, 2, 2], [4, 4, 4], [8, 5, 2], [10, 4, 6], [16, 3, 2], [18, 2, 2], [20, 1, 4], [24, 0, 6]], b: [[0, 7, 4], [4, 6, 2], [6, 5, 2], [8, 4, 6], [16, 5, 4], [20, 4, 2], [22, 3, 2], [24, 4, 8]], wind: 0.4, cut: 300, rumble: true },
  { root: 60, scale: [0, 2, 3, 5, 7, 9, 10], bpm: 92, prog: [0, 3, 6, 0, 2, 3, 5, 4], lead: 'harp', a: THEME, b: ANSWER, wind: 0.5, cut: 560, birds: true },
  { root: 64, scale: [0, 2, 3, 5, 7, 8, 10], bpm: 62, prog: [0, 5, 2, 6, 0, 3, 5, 6], lead: 'bell', a: [[0, 4, 4], [6, 7, 6], [14, 6, 2], [16, 4, 6], [24, 2, 6]], b: [[0, 9, 4], [4, 7, 4], [10, 6, 4], [16, 7, 4], [22, 4, 8]], wind: 0.9, cut: 900 },
  { root: 58, scale: [0, 2, 3, 6, 7, 9, 10], bpm: 88, prog: [0, 3, 1, 0, 5, 3, 6, 4], lead: 'flute', a: [[0, 7, 2], [2, 6, 2], [4, 7, 2], [6, 9, 6], [14, 7, 2], [16, 4, 6], [24, 5, 2], [26, 4, 6]], b: ANSWER, wind: 1, cut: 760, rumble: true },
  { root: 59, scale: [0, 1, 3, 5, 7, 8, 11], bpm: 70, prog: [0, 0, 5, 1, 0, 3, 1, 4], lead: 'reed', a: [[0, 0, 6], [8, 1, 4], [12, 3, 4], [16, 4, 8], [26, 1, 6]], b: [[0, 7, 4], [6, 5, 2], [8, 4, 8], [18, 3, 2], [20, 1, 10]], wind: 0.55, cut: 340 },
];
const UNDER: Song = { root: 50, scale: [0, 1, 3, 5, 7, 8, 11], bpm: 56, prog: [0, 0, 1, 0, 5, 5, 1, 0], lead: 'bell', a: [[0, 7, 6], [10, 5, 4], [18, 4, 8]], b: [[4, 9, 4], [12, 8, 6], [24, 4, 6]], wind: 0.35, cut: 240, drops: true };

/** Measured on a simulated phone speaker, so that a parry rings over a hit, and a hit over a footstep. */
const TRIM: Record<string, number> = { swing: 2.57, heavy: 3.93, hit: 8.42, crit: 9, hurt: 9, block: 6.99, parry: 2.21, glint: 4.03, dodge: 3.47, perfect: 1.51, jump: 4.47, land: 4.17, step: 6.76, stepstone: 9, splash: 1.29, fire: 2.4, frost: 1.7, storm: 2.37, stone: 4.95, wind: 3.28, shadow: 2.04, radiant: 1.04, venom: 0.95, physical: 6.39, boom: 5.95, roar: 1.5, surge: 2.43, ui: 9, open: 3.38, close: 4.79, coin: 2.04, loot: 0.76, level: 0.64, quest: 0.55, choir: 0.61, heal: 0.54, deny: 0.84, death: 1.14, bell: 0.62, door: 5.14, betray: 2.76, test: 0.96 };

class Sfx {
  ctx?: AudioContext; vol = { sfx: 0.8, music: 0.55, talk: 0.6 }; /** Ignore the iPhone silent switch. */ loud = true;
  private c!: Any; private master!: GainNode; private sfx!: GainNode; private mus!: GainNode; private field!: GainNode; private war!: GainNode; private amb!: GainNode; private talk!: GainNode; /** The music makes room for whoever is speaking. */ private room!: GainNode; private rev!: ConvolverNode; private nb!: AudioBuffer; private an?: AnalyserNode; private wind?: { f: BiquadFilterNode; g: GainNode }; private out!: AudioNode;
  private last: Record<string, number> = {}; private live = 0; private tag?: HTMLAudioElement; private stuck = 0;

  /* ---------- Starting, and starting again ---------- */
  /** Call from a tap, click or key press: browsers refuse sound before one. Safe to call often. */
  init() {
    this.session(); const now = performance.now(); if (this.ctx && this.ctx.state !== 'running') { if (!this.stuck) this.stuck = now; else if (now - this.stuck > 2500) { try { void this.ctx.close(); } catch { /* already closed */ } this.ctx = undefined; this.stuck = 0; } }
    if (!this.ctx) try { const C = (window as any).AudioContext || (window as any).webkitAudioContext; this.ctx = new C({ latencyHint: 'interactive' }) as AudioContext; this.build(this.ctx); } catch { this.ctx = undefined; return; }
    if (this.ctx.state === 'running') { this.stuck = 0; return; } this.ctx.resume().then(() => { this.stuck = 0; }, () => {});
  }
  /** iPhones silence web sound when the ringer is off, unless the page says it is a media player. Newer ones have a setting for that; older ones need a real, silent track playing. */
  private session() {
    const s = (navigator as any).audioSession; if (s) try { s.type = this.loud ? 'playback' : 'ambient'; } catch { /* not allowed here */ } if (!IOS) return;
    if (!this.loud) { this.tag?.pause(); return; } if (!this.tag) { const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer), w = (o: number, t: string) => { for (let i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); }; w(0, 'RIFF'); v.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); w(36, 'data'); v.setUint32(40, n, true); b.fill(128, 44); let t = ''; for (const q of b) t += String.fromCharCode(q); const a = this.tag = document.createElement('audio'); a.loop = true; a.preload = 'auto'; a.setAttribute('playsinline', ''); a.setAttribute('x-webkit-airplay', 'deny'); a.src = 'data:audio/wav;base64,' + btoa(t); }
    if (this.tag.paused) this.tag.play().catch(() => {});
  }
  setLoud(v: boolean) { this.loud = v; this.session(); }
  /** Phones keep playing in the background otherwise. */
  hush(on: boolean) { if (on) { this.tag?.pause(); void this.ctx?.suspend().catch(() => {}); } else { if (this.loud) this.tag?.play().catch(() => {}); void this.ctx?.resume().catch(() => {}); } }
  /** Nothing left for a tap to fix. */
  get ready() { return this.state === 'on' && !(IOS && this.loud && this.tag?.paused !== false); }
  get state(): 'off' | 'waiting' | 'on' { return !this.ctx ? 'off' : this.ctx.state === 'running' ? 'on' : 'waiting'; }
  /** Loudest sample of the last few hundredths of a second, 0 to 1. */
  level() { if (!this.an) return 0; const d = new Float32Array(this.an.fftSize); this.an.getFloatTimeDomainData(d); let m = 0; for (const v of d) m = Math.max(m, Math.abs(v)); return m; }

  build(c: Any) {
    this.c = c; const G = (v: number, to: AudioNode) => { const g = c.createGain(); g.gain.value = v; g.connect(to); return g; };
    const lim = c.createDynamicsCompressor(); lim.threshold.value = -5; lim.knee.value = 2; lim.ratio.value = 20; lim.attack.value = 0.002; lim.release.value = 0.12; lim.connect(c.destination); this.an = c.createAnalyser(); this.an.fftSize = 1024; lim.connect(this.an);
    const cmp = c.createDynamicsCompressor(); cmp.threshold.value = -20; cmp.knee.value = 14; cmp.ratio.value = 3; cmp.attack.value = 0.006; cmp.release.value = 0.2; cmp.connect(lim); this.master = G(1.15, cmp);
    this.sfx = G(1, this.master); this.room = G(1, this.master); this.mus = G(1, this.room); this.amb = G(1, this.master); this.talk = G(1, this.master); this.field = G(1, G(0.33, this.mus)); this.war = G(0, G(0.5, this.mus)); this.out = this.sfx;
    const n = Math.floor(c.sampleRate * 2); this.nb = c.createBuffer(1, n, c.sampleRate); const d = this.nb.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
    const m = Math.floor(c.sampleRate * 2.2), ir = c.createBuffer(2, m, c.sampleRate); for (let ch = 0; ch < 2; ch++) { const b = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < m; i++) { const k = i / m; lp += (Math.random() * 2 - 1 - lp) * (0.75 - 0.55 * k); b[i] = lp * Math.pow(1 - k, 2.8) * Math.min(1, i / 200); } } this.rev = c.createConvolver(); this.rev.buffer = ir; this.rev.connect(G(0.5, this.master));
    const w = c.createBufferSource(), f = c.createBiquadFilter(), g = G(0, this.amb); w.buffer = this.nb; w.loop = true; f.type = 'bandpass'; f.Q.value = 0.7; f.frequency.value = 500; w.connect(f); f.connect(g); w.start(); this.wind = { f, g }; this.next = 0; this.setVol();
  }
  setVol() { if (!this.c) return; const v = this.vol; this.sfx.gain.value = v.sfx * 1.1; this.amb.gain.value = v.sfx * 0.7; this.talk.gain.value = v.talk * 0.9; this.mus.gain.value = v.music * 0.95; }

  /* ---------- Building blocks ---------- */
  private end(n: AudioScheduledSourceNode, t: number) { this.live++; n.onended = () => { this.live--; }; n.stop(t); }
  noise(dur: number, f0: number, f1: number, g: number, type: BiquadFilterType = 'bandpass', q = 1, at = 0, wet = 0) {
    const c = this.c, t = c.currentTime + at, s = c.createBufferSource(), f = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.nb; s.loop = true; f.type = type; f.Q.value = q; f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + Math.min(0.02, dur * 0.2)); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); s.connect(f); f.connect(a); a.connect(this.out); if (wet) this.send(a, wet); s.start(t, Math.random()); this.end(s, t + dur + 0.02);
  }
  tone(dur: number, f0: number, f1: number, g: number, type: Wave = 'sine', at = 0, wet = 0, atk = 0.006) {
    const c = this.c, t = c.currentTime + at, o = c.createOscillator(), a = c.createGain(); o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(Math.max(15, f1), t + dur); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(a); a.connect(this.out); if (wet) this.send(a, wet); o.start(t); this.end(o, t + dur + 0.02);
  }
  private send(a: AudioNode, k: number) { const g = this.c.createGain(); g.gain.value = k; a.connect(g); g.connect(this.rev); }
  /** Struck metal: partials that do not line up, the high ones dying first. */
  private metal(f: number, dur: number, g: number, wet = 0.5, at = 0) { [1, 2.32, 3.1, 4.25, 5.9].forEach((k, i) => this.tone(dur / (1 + i * 0.55), f * k, f * k * 0.996, g / (1 + i * 0.5), 'sine', at, wet, 0.002)); }
  /** A blow landing: a drop you feel, and a crack you can hear on a phone. */
  private thud(f: number, g: number, dur = 0.16) { this.tone(dur, f * 2.6, f * 0.8, g, 'triangle'); this.tone(dur * 1.4, f, f * 0.4, g * 0.8, 'sine'); this.noise(0.06, 2600, 800, g * 1.5, 'bandpass', 0.7); this.tone(dur * 0.8, f * 5.3, f * 2.6, g * 0.4, 'triangle'); }

  /** `pan` runs from -1, left, to 1, right. */
  play(n: string, v = 1, pan = 0) {
    if (!this.c || (this.ctx && this.ctx.state !== 'running') || v < 0.03) return; const now = this.c.currentTime; if (now - (this.last[n] ?? -1) < 0.045 || (this.live > 70 && v < 0.6)) return; this.last[n] = now; v *= TRIM[n] ?? 1; const r = rand(0.92, 1.1);
    const c = this.c as any; if (pan && c.createStereoPanner) { const p = c.createStereoPanner() as StereoPannerNode; p.pan.value = clamp(pan, -0.8, 0.8); p.connect(this.sfx); this.out = p; } else this.out = this.sfx;
    const N = this.noise.bind(this), T = this.tone.bind(this);
    switch (n) {
      case 'swing': N(0.17, 700 * r, 2600 * r, 0.5 * v, 'bandpass', 1.6); N(0.12, 3200, 5200, 0.12 * v, 'highpass', 1, 0.03); break;
      case 'heavy': N(0.3, 360 * r, 1700 * r, 0.75 * v, 'bandpass', 1.3); T(0.26, 150 * r, 90, 0.18 * v, 'triangle'); break;
      case 'hit': this.thud(120 * r, 0.42 * v); N(0.1, 3600 * r, 900, 0.32 * v, 'bandpass', 0.7); break;
      case 'crit': this.thud(105 * r, 0.6 * v, 0.24); N(0.2, 5200, 700, 0.55 * v, 'bandpass', 0.6); this.metal(980 * r, 0.32, 0.12 * v, 0.4); break;
      case 'hurt': this.thud(88 * r, 0.55 * v, 0.2); N(0.18, 1100, 300, 0.4 * v, 'bandpass', 0.8); break;
      case 'block': this.metal(610 * r, 0.22, 0.17 * v, 0.15); this.thud(140 * r, 0.28 * v, 0.1); break;
      case 'parry': this.metal(1180 * r, 0.9, 0.26 * v, 0.8); this.metal(1770 * r, 0.6, 0.12 * v, 0.8, 0.02); N(0.07, 7000, 3600, 0.5 * v, 'highpass'); this.thud(170, 0.3 * v, 0.12); break;
      case 'glint': T(0.2, 1900, 2900, 0.2 * v, 'triangle', 0, 0.5); T(0.16, 3800, 4400, 0.07 * v, 'sine', 0.03, 0.4); break;
      case 'dodge': N(0.24, 1500, 420, 0.42 * v, 'bandpass', 0.9); break;
      case 'perfect': T(0.6, 520, 1560, 0.22 * v, 'sine', 0, 0.8); T(0.6, 780, 2340, 0.1 * v, 'triangle', 0.04, 0.8); N(0.5, 500, 4200, 0.24 * v, 'bandpass', 1.2); break;
      case 'jump': N(0.14, 520, 1100, 0.3 * v); break; case 'land': this.thud(80, 0.3 * v, 0.12); N(0.16, 900, 260, 0.3 * v, 'lowpass'); break;
      case 'step': N(0.07, 1500 * r, 500, 0.13 * v, 'bandpass', 0.7); T(0.05, 170 * r, 90, 0.08 * v, 'triangle'); break;
      case 'stepstone': N(0.045, 2600 * r, 1200, 0.16 * v, 'bandpass', 1.4, 0, 0.3); T(0.05, 240 * r, 120, 0.1 * v, 'triangle', 0, 0.2); break;
      case 'splash': N(0.22, 900 * r, 2600, 0.24 * v, 'bandpass', 0.8); for (let i = 0; i < 3; i++) T(0.06, rand(500, 900), rand(900, 1500), 0.05 * v, 'sine', i * 0.04); break;
      case 'fire': N(0.55, 420, 1500 * r, 0.55 * v, 'bandpass', 0.7); N(0.4, 2400, 900, 0.2 * v, 'bandpass', 0.8, 0.05); T(0.35, 170, 80, 0.22 * v, 'sawtooth'); break;
      case 'frost': for (let i = 0; i < 5; i++) T(0.36, rand(1500, 3400), rand(1300, 2900), 0.08 * v, 'triangle', i * 0.028, 0.6); N(0.3, 6000, 3000, 0.2 * v, 'highpass'); break;
      case 'storm': N(0.3, 6000, 900, 0.6 * v, 'bandpass', 0.5); T(0.1, 2600 * r, 120, 0.24 * v, 'sawtooth'); N(0.9, 420, 120, 0.5 * v, 'lowpass', 1, 0.05, 0.4); break;
      case 'stone': N(0.34, 900, 200, 0.6 * v, 'lowpass'); this.thud(74, 0.5 * v, 0.24); for (let i = 0; i < 3; i++) N(0.05, rand(900, 2200), 600, 0.16 * v, 'bandpass', 2, 0.1 + i * 0.07); break;
      case 'wind': N(0.5, 600, 2300 * r, 0.5 * v, 'bandpass', 2.2); break;
      case 'shadow': T(0.6, 230 * r, 92, 0.3 * v, 'sawtooth', 0, 0.6); T(0.6, 244 * r, 88, 0.2 * v, 'sawtooth', 0, 0.6); N(0.5, 1100, 300, 0.26 * v, 'bandpass', 3); break;
      case 'radiant': for (const f of [523, 784, 1046, 1568]) T(0.8, f, f * 1.004, 0.11 * v, 'sine', 0, 0.8); N(0.4, 5000, 8000, 0.05 * v, 'highpass'); break;
      case 'venom': for (let i = 0; i < 6; i++) T(0.09, rand(280, 700), rand(560, 1000), 0.13 * v, 'sine', i * 0.045); N(0.35, 1300, 500, 0.2 * v); break;
      case 'physical': N(0.22, 900, 3000, 0.42 * v); this.thud(110, 0.3 * v); break;
      case 'boom': N(0.8, 1500, 90, 0.85 * v, 'lowpass', 1, 0, 0.35); this.thud(64, 0.8 * v, 0.45); N(0.12, 3400, 900, 0.4 * v, 'bandpass', 0.6); break;
      case 'roar': T(0.95, 165 * r, 84, 0.3 * v, 'sawtooth', 0, 0.5, 0.08); T(0.95, 171 * r, 80, 0.24 * v, 'sawtooth', 0, 0.4, 0.08); N(0.9, 900, 340, 0.6 * v, 'bandpass', 1.6, 0, 0.3); break;
      case 'surge': T(1.2, 110, 660, 0.3 * v, 'sawtooth', 0, 0.6, 0.1); T(1.2, 165, 990, 0.16 * v, 'sawtooth', 0, 0.6, 0.1); N(1.4, 300, 5200, 0.5 * v, 'bandpass', 0.8); N(0.9, 1200, 80, 0.8 * v, 'lowpass', 1, 1.05, 0.4); T(0.9, 220, 60, 0.6 * v, 'triangle', 1.05); break;
      case 'ui': T(0.07, 880, 990, 0.12 * v, 'triangle'); break; case 'open': N(0.16, 700, 2400, 0.16 * v); T(0.16, 440, 660, 0.12 * v, 'triangle', 0, 0.2); break; case 'close': N(0.13, 2200, 700, 0.14 * v); T(0.12, 560, 400, 0.08 * v, 'triangle'); break;
      case 'coin': T(0.14, 1568 * r, 1568 * r, 0.13 * v, 'triangle', 0, 0.2); T(0.3, 2349 * r, 2349 * r, 0.13 * v, 'triangle', 0.07, 0.3); break;
      case 'loot': [523, 659, 880].forEach((f, i) => T(0.45, f, f, 0.16 * v, 'triangle', i * 0.07, 0.6)); break;
      case 'level': [392, 523, 659, 784, 1046].forEach((f, i) => { T(0.9, f, f, 0.18 * v, 'triangle', i * 0.08, 0.7); T(0.9, f * 1.005, f * 1.005, 0.07 * v, 'sawtooth', i * 0.08, 0.5); }); break;
      case 'quest': [294, 440, 587].forEach((f, i) => { T(1.2, f, f, 0.2 * v, 'triangle', i * 0.14, 0.7); T(1.2, f * 2, f * 2, 0.07 * v, 'sine', i * 0.14, 0.7); }); break;
      case 'choir': this.choir([57, 62, 64, 69], 2.6, 0.2 * v); break;
      case 'heal': [440, 554, 659, 880].forEach((f, i) => T(0.6, f, f * 1.01, 0.13 * v, 'sine', i * 0.08, 0.8)); break;
      case 'deny': T(0.14, 392, 330, 0.2 * v, 'triangle'); T(0.18, 311, 262, 0.2 * v, 'triangle', 0.1); break;
      case 'death': T(1.8, 294, 73, 0.3 * v, 'sawtooth', 0, 0.7); T(1.8, 311, 78, 0.2 * v, 'sawtooth', 0, 0.7); N(1.4, 900, 120, 0.4 * v, 'lowpass'); break;
      case 'bell': this.metal(294, 3.4, 0.3 * v, 0.9); T(3, 147, 146, 0.24 * v, 'sine', 0, 0.8); break;
      case 'door': N(0.1, 1400, 500, 0.4 * v, 'bandpass', 1.2); this.thud(95, 0.5 * v, 0.2); T(0.35, 210, 330, 0.08 * v, 'sawtooth', 0.02, 0.2); break;
      case 'betray': T(1.4, 220, 208, 0.24 * v, 'sawtooth', 0, 0.8, 0.02); T(1.4, 233, 247, 0.2 * v, 'sawtooth', 0, 0.8, 0.02); this.thud(70, 0.6 * v, 0.5); N(1, 2600, 400, 0.3 * v, 'bandpass', 0.8, 0, 0.5); break;
      case 'test': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => T(i === 5 ? 0.9 : 0.3, f, f, 0.3, 'triangle', i * 0.13, 0.4)); break;
    }
    this.out = this.sfx;
  }
  decode(b: ArrayBuffer): Promise<AudioBuffer> { return new Promise((ok, no) => { if (!this.ctx) no(); else void this.ctx.decodeAudioData(b, ok, no)?.catch?.(no); }); }
  /** A recording of somebody speaking, or a part of one. `far` is for the Choir: several at once, from a long way off. */
  voice(b: AudioBuffer, from: number, len: number, o: { far?: boolean; vol?: number; pan?: number } = {}) {
    if (!this.c || (this.ctx && this.ctx.state !== 'running')) return null; const c = this.c as any, t = c.currentTime + 0.01, a = c.createGain() as GainNode, end = t + len, v = (o.vol ?? 1) * (o.far ? 1.25 : 1.6); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(v, t + 0.012); a.gain.setValueAtTime(v, Math.max(t + 0.012, end - 0.03)); a.gain.linearRampToValueAtTime(0.0001, end);
    let to: AudioNode = this.talk; if (o.pan && c.createStereoPanner) { const p = c.createStereoPanner() as StereoPannerNode; p.pan.value = clamp(o.pan, -0.8, 0.8); p.connect(this.talk); to = p; } a.connect(to); let into: AudioNode = a; if (o.far) { const h = c.createBiquadFilter() as BiquadFilterNode; h.type = 'highpass'; h.frequency.value = 260; h.connect(a); into = h; const s = c.createGain() as GainNode; s.gain.value = 0.42; a.connect(s); s.connect(this.rev); }
    const all = (o.far ? [[0, 1], [0.021, 0.45], [0.037, 0.3]] : [[0, 1]]).map(([late, g]) => { const s = c.createBufferSource() as AudioBufferSourceNode, k = c.createGain() as GainNode; s.buffer = b; if (late) s.playbackRate.value = late > 0.03 ? 1.006 : 0.994; k.gain.value = g; s.connect(k); k.connect(into); s.start(t + late, from, len); return s; });
    const room = (q: number, s: number) => this.room.gain.setTargetAtTime(q, c.currentTime, s), h = { over: false, left: () => (h.over ? 0 : Math.max(0, end - c.currentTime)), stop: () => { if (h.over) return; h.over = true; room(1, 0.4); const n = c.currentTime; a.gain.cancelScheduledValues(n); a.gain.setTargetAtTime(0.0001, n, 0.02); for (const s of all) try { s.stop(n + 0.12); } catch { /* it had ended */ } } }; room(0.5, 0.12); all[0].onended = () => { if (!h.over) { h.over = true; room(1, 0.4); } }; return h;
  }
  /** A soft syllable. `pitch` is the speaker's voice in hertz; the Choir's voices come from further away. */
  speak(pitch: number, ghost = false) {
    if (!this.c || (this.ctx && this.ctx.state !== 'running') || !this.vol.talk) return; const c = this.c, t = c.currentTime, o = c.createOscillator(), a = c.createGain(), V = pick([[700, 1150], [480, 1900], [560, 900], [620, 1700], [420, 800]]), p = pitch * rand(0.92, 1.1), d = rand(0.06, 0.1); o.type = 'sawtooth'; o.frequency.setValueAtTime(p * 1.06, t); o.frequency.linearRampToValueAtTime(p * 0.95, t + d);
    a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(ghost ? 2 : 3.6, t + 0.014); a.gain.exponentialRampToValueAtTime(0.0001, t + d); V.forEach((f, i) => { const b = c.createBiquadFilter(), g = c.createGain(); b.type = 'bandpass'; b.Q.value = 5; b.frequency.value = f * (pitch > 190 ? 1.15 : 1); g.gain.value = i ? 0.6 : 1; o.connect(b); b.connect(g); g.connect(a); }); a.connect(this.talk); this.send(a, ghost ? 1.4 : 0.06); o.start(t); this.end(o, t + d + 0.02);
  }

  /* ---------- Instruments ---------- */
  private osc(to: AudioNode, t: number, m: number, dur: number, g: number, type: Wave, c0: number, c1: number, atk: number, wet: number, det = 0, vib = 0) {
    const c = this.c, o = c.createOscillator(), a = c.createGain(), f = c.createBiquadFilter(); o.type = type; o.frequency.value = hz(m); o.detune.value = det + rand(-3, 3); f.type = 'lowpass'; f.frequency.setValueAtTime(c0, t); f.frequency.exponentialRampToValueAtTime(c1, t + dur); a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + atk); a.gain.setValueAtTime(g, t + Math.max(atk, dur * 0.35)); a.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    if (vib) { const l = c.createOscillator(), k = c.createGain(); l.frequency.value = 5.2; k.gain.setValueAtTime(0, t); k.gain.linearRampToValueAtTime(vib, t + Math.min(0.5, dur * 0.6)); l.connect(k); k.connect(o.detune); l.start(t); l.stop(t + dur); } o.connect(f); f.connect(a); a.connect(to); if (wet) this.send(a, wet); o.start(t); this.end(o, t + dur + 0.03);
  }
  private pluck(t: number, m: number, g: number, to = this.field) { this.osc(to, t, m, 1.9, g, 'triangle', 4200, 700, 0.004, 0.45); this.osc(to, t, m + 12, 0.7, g * 0.3, 'sine', 6000, 2000, 0.003, 0.4); }
  private lead(kind: Song['lead'], t: number, m: number, d: number, g: number) { const F = this.field; if (kind === 'flute') { this.osc(F, t, m, d + 0.25, g, 'triangle', 2600, 1900, 0.07, 0.55, 0, 14); this.osc(F, t, m + 12, d + 0.2, g * 0.16, 'sine', 5000, 4000, 0.09, 0.4, 4, 14); } else if (kind === 'reed') { this.osc(F, t, m, d + 0.2, g * 0.5, 'sawtooth', 1500, 950, 0.06, 0.5, -5, 16); this.osc(F, t, m, d + 0.2, g * 0.34, 'square', 1300, 800, 0.06, 0.4, 5, 16); } else if (kind === 'bell') { this.osc(F, t, m, d + 1.6, g * 0.8, 'sine', 6000, 3000, 0.004, 0.8); this.osc(F, t, m + 19, 1, g * 0.22, 'sine', 8000, 4000, 0.003, 0.8); this.osc(F, t, m + 28, 0.5, g * 0.12, 'sine', 9000, 5000, 0.003, 0.8); } else { this.pluck(t, m, g * 1.1); this.pluck(t + 0.012, m - 12, g * 0.5); } }
  private pad(t: number, notes: number[], d: number, g: number, cut: number, to = this.field) { for (const m of notes) { this.osc(to, t, m, d, g, 'sawtooth', cut * 0.7, cut, d * 0.3, 0.35, -7); this.osc(to, t, m, d, g * 0.8, 'sawtooth', cut * 0.7, cut, d * 0.34, 0.35, 7); } }
  private choir(notes: number[], d: number, g: number, at = 0, to: AudioNode = this.sfx) { const c = this.c, t = c.currentTime + at; for (const m of notes) for (const det of [-9, 8]) { const o = c.createOscillator(), a = c.createGain(); o.type = 'sawtooth'; o.frequency.value = hz(m); o.detune.value = det; a.gain.setValueAtTime(0.0001, t); a.gain.linearRampToValueAtTime(g, t + d * 0.3); a.gain.exponentialRampToValueAtTime(0.0001, t + d); for (const [f, k] of [[620, 1], [1080, 0.55], [2500, 0.2]]) { const b = c.createBiquadFilter(), q = c.createGain(); b.type = 'bandpass'; b.Q.value = 7; b.frequency.value = f; q.gain.value = k; o.connect(b); b.connect(q); q.connect(a); } a.connect(to); this.send(a, 0.7); o.start(t); this.end(o, t + d + 0.03); } }
  private drum(t: number, f: number, g: number, d: number) { const c = this.c, W = this.war, o = c.createOscillator(), a = c.createGain(); o.type = 'triangle'; o.frequency.setValueAtTime(f * 2.4, t); o.frequency.exponentialRampToValueAtTime(f, t + d * 0.25); o.frequency.exponentialRampToValueAtTime(f * 0.6, t + d); a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); o.connect(a); a.connect(W); this.send(a, 0.18); o.start(t); this.end(o, t + d + 0.02); this.hiss(t, 0.05, 1700, g * 0.5, 'bandpass'); }
  private hiss(t: number, d: number, f: number, g: number, type: BiquadFilterType) { const c = this.c, s = c.createBufferSource(), b = c.createBiquadFilter(), a = c.createGain(); s.buffer = this.nb; s.loop = true; b.type = type; b.frequency.value = f; a.gain.setValueAtTime(g, t); a.gain.exponentialRampToValueAtTime(0.0001, t + d); s.connect(b); b.connect(a); a.connect(this.war); s.start(t, Math.random()); this.end(s, t + d + 0.02); }

  /* ---------- The score ---------- */
  region = 0; danger = 0; boss = false; /** Conversations and menus play the music lower. */ quiet = false; under = false; night = 0; wet = 0;
  private next = 0; private step = 0; private fight = false; private calm = 0; private life = 2; private lull = 1;
  private get song() { return this.under ? UNDER : SONGS[this.region % SONGS.length]; }
  tick(dt: number) {
    const c = this.ctx; if (!c || c.state !== 'running') return; this.calm = this.danger > 0 ? 0 : this.calm + dt; const want = this.danger > 0 || (this.fight && this.calm < 3.5); if (want !== this.fight) this.turn(want, c.currentTime);
    this.lull += ((this.quiet ? 0.45 : 1) - this.lull) * Math.min(1, dt * 2); this.mus.gain.value = this.vol.music * 0.95 * this.lull; this.nature(dt, c.currentTime); if (this.vol.music > 0) this.advance(c.currentTime + 0.25);
  }
  private turn(on: boolean, t: number) { this.fight = on; const f = (g: GainNode, v: number, d: number) => { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + d); }; f(this.field, on ? 0 : 1, on ? 0.7 : 3); f(this.war, on ? 1 : 0, on ? 0.15 : 2.4); this.step = 0; this.next = t + (on ? 0.06 : 1.6); if (on) { this.drum(t + 0.06, 62, 1, 0.9); this.hiss(t + 0.06, 1.6, 5200, 0.16, 'highpass'); } }
  /** Write notes up to a moment in time. The offline tests call this directly. */
  advance(until: number) { const now = this.c.currentTime; if (this.next < now) this.next = now + 0.05; while (this.next < until) { const S = this.song; if (this.fight) { this.battle(this.next, this.step++, S); this.next += 60 / (this.boss ? 150 : 134) / 4; } else { this.roam(this.next, this.step++, S); this.next += 60 / S.bpm / 2; } } }
  setFight(on: boolean) { this.fight = on; this.field.gain.value = on ? 0 : 1; this.war.gain.value = on ? 1 : 0; this.step = 0; }
  private deg(S: Song, i: number) { const n = S.scale.length; return S.root + S.scale[((i % n) + n) % n] + Math.floor(i / n) * 12; }
  /** Travelling: sixteen bars that breathe. Harp alone, then the tune, then a rest, then its answer. */
  private roam(t: number, s: number, S: Song) {
    const bar = Math.floor(s / 8), b = s % 8, part = Math.floor(bar / 4) % 4, ch = S.prog[bar % S.prog.length], e = 60 / S.bpm / 2, D = (i: number) => this.deg(S, i), soft = 1 - this.night * 0.25;
    if (b === 0) { const v = [D(ch) - 12, D(ch + 2) - 12, D(ch + 4) - 12]; this.pad(t, v, e * 12.5, 0.045 * soft, 1300 + part * 160); this.osc(this.field, t, D(ch) - 24, e * 7.5, 0.13, 'triangle', 900, 500, 0.05, 0.1); }
    const arp = part === 1 || part === 3 ? [0, 2, 4, 7, 4, 2, 4, 2] : [0, -1, 4, -1, 7, -1, 4, -1]; if (arp[b] >= 0 && (part !== 2 || Math.random() < 0.7) && !(this.under && b % 4)) this.pluck(t + rand(0, 0.012), D(ch + arp[b]) + (part === 2 ? 12 : 0), (b === 0 ? 0.17 : 0.11) * soft * rand(0.8, 1.1));
    const tune = part === 1 ? S.a : part === 3 ? S.b : null, q = s % 32; if (tune) for (const [w, d, l] of tune) if (w === q) this.lead(S.lead, t, D(d) + (S.root < 56 ? 12 : 0), l * e * 0.95, 0.17 * soft);
  }
  /** Fighting: sixteenth-note strings, war drums, and brass that states the theme. Bosses bring the choir. */
  private battle(t: number, s: number, S: Song) {
    const bar = Math.floor(s / 16), b = s % 16, ch = [0, 0, 5, 6, 0, 3, 5, 4][bar % 8], D = (i: number) => this.deg(S, i), W = this.war, hot = bar % 8 >= 4, e = 60 / (this.boss ? 150 : 134) / 4;
    if (b === 0 || b === 6 || b === 10) this.drum(t, 68, b ? 0.62 : 0.85, 0.34); if (b === 4 || b === 12) { this.drum(t, 120, 0.5, 0.18); this.hiss(t, 0.14, 2600, 0.24, 'bandpass'); } if (hot && (b === 14 || b === 15)) this.drum(t, 150, 0.34, 0.12); if (b % 2 === 0) this.hiss(t, 0.035, 7600, b % 4 ? 0.05 : 0.09, 'highpass');
    const pat = [0, 0, 7, 0, 4, 0, 7, 0, 0, 0, 8, 0, 7, 0, 4, 2]; this.osc(W, t, D(ch + pat[b]) - 12, 0.13, b % 4 ? 0.12 : 0.18, 'sawtooth', 2600, 900, 0.004, 0.08, b % 2 ? 6 : -6); if (b % 4 === 0) this.osc(W, t, D(ch) - 24, 0.24, 0.24, 'sawtooth', 1100, 380, 0.005, 0);
    if (b === 0) this.pad(t, [D(ch), D(ch + 2), D(ch + 4)].map(m => m - 12), e * 16.5, 0.04, 1900, W);
    const q = s % 64; for (const [w, d, l] of hot ? ANSWER : THEME) if (w * 2 === q && (hot || this.boss || bar % 16 >= 8)) { const m = D(d), n = l * 2 * e * 0.9; this.osc(W, t, m, n, 0.13, 'sawtooth', 3000, 1300, 0.02, 0.35, -6); this.osc(W, t, m - 12, n, 0.12, 'sawtooth', 2200, 1000, 0.02, 0.3, 6); }
    if (this.boss && b === 0 && bar % 2 === 0) this.choir([D(ch), D(ch + 2), D(ch + 4)], e * 32, 0.1, Math.max(0, t - this.c.currentTime), W); if (bar % 8 === 0 && b === 0) this.hiss(t, 1.8, 5000, 0.18, 'highpass');
  }
  /** Wind that wanders, and whatever lives here. */
  private wt = 0; private nature(dt: number, now: number) {
    const S = this.song, W = this.wind; if (!W) return; this.wt += dt; const gust = 0.6 + Math.sin(this.wt * 0.31) * 0.25 + Math.sin(this.wt * 0.83 + 1) * 0.15; W.f.frequency.setTargetAtTime(S.cut * (0.8 + gust * 0.6), now, 0.6); W.g.gain.setTargetAtTime(S.wind * gust * 0.11 * (this.fight ? 0.4 : 1), now, 0.6);
    if ((this.life -= dt) > 0 || this.fight || !this.vol.sfx) return; this.life = rand(1.6, 5.5); this.out = this.amb; const T = this.tone.bind(this);
    if (S.drops && Math.random() < 0.8) { const f = rand(700, 1500); T(0.09, f, f * 1.9, 0.16, 'sine', 0, 1.1); if (Math.random() < 0.4) T(0.07, f * 1.2, f * 2.1, 0.08, 'sine', 0.17, 1.1); }
    else if (S.rumble && Math.random() < 0.35) this.noise(2.6, 500, 130, 0.4, 'lowpass', 1, 0, 0.5);
    else if (this.night > 0.5 && !this.under) { const f = rand(3600, 4300), g = rand(0.02, 0.045); for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) T(0.035, f, f, g, 'triangle', k * 0.42 + i * 0.05); this.life = rand(0.9, 2.2); if (Math.random() < 0.08) { T(0.4, 420, 380, 0.1, 'sine', 1.4, 0.9, 0.06); T(0.7, 400, 340, 0.1, 'sine', 2, 0.9, 0.06); } }
    else if (S.birds) { const f = rand(2100, 3300), n = 2 + Math.floor(rand(0, 4)), g = rand(0.03, 0.08), up = Math.random() < 0.5; for (let i = 0; i < n; i++) T(rand(0.06, 0.12), f * (up ? 0.86 : 1.15) * rand(0.96, 1.04), f * rand(0.96, 1.04), g, 'sine', i * rand(0.1, 0.16), 0.5); }
    this.out = this.sfx;
  }
}
export const audio = new Sfx();
export { IOS };
