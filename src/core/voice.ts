import { lineKey, speaker, spoken } from '../data/voices';
import { settings } from '../game/state';
import { audio } from './audio';

/** What `tools/voice.mjs` writes down: the lines that have a recording, and which of them are somebody's own, with the kind of file. */
interface Index { v: string; lines: Record<string, string>; own?: Record<string, string> }
/** A line that is being spoken. */
export interface Spoken { /** Seconds from now until it is over. */ left(): number; over: boolean; stop(): void }

/** Finds and plays the recordings. Wherever there is none, the game goes on without, just as it does when voices are switched off. */
class Voices {
  constructor() { globalThis.addEventListener?.('online', () => { this.gone = 0; }); }
  private index: Index | null = null; private has = new Map<string, Set<string>>(); private kept = new Map<string, Promise<AudioBuffer | null>>(); private ask?: Promise<void>; private on: Spoken | null = null; private gone = 0; /** The voice that the hero has. */ hero = 'hero5';
  /** Looks once whether there are recordings beside the game. A copy that is a single file has none. */
  load() { return (this.ask ??= (async () => { if (!/^http/.test(location.protocol)) return; try { const r = await fetch('voice/index.json', { cache: 'no-cache' }); if (!r.ok) return; const q = await r.json(); if (!q?.lines) return; for (const k in q.lines) this.has.set(k, new Set(String(q.lines[k]).split(' '))); this.index = q; } catch { /* nobody speaks, then */ } })()); }
  get ready() { return !!this.index; }
  private folder(who: string) { const q = speaker(who); return q === 'you' ? this.hero : q; }
  private file(who: string, t: string) { if (!this.index) return ''; const f = this.folder(who), k = lineKey(t), id = `${f}/${k}`, own = this.index.own?.[id]; return own ? `voice/own/${id}.${own}` : this.has.get(f.startsWith('hero') ? 'hero' : f)?.has(k) ? `voice/${id}.mp3` : ''; }
  /** Whether this is going to be heard. */
  will(who: string, t: string) { return settings.voices > 0 && settings.talk > 0 && !(who === 'narr' && settings.voices < 2) && audio.state === 'on' && !!this.file(who, t); }
  /** Fetches a line ahead of time, so that nobody waits for it. */
  want(who: string, t: string) { if (this.will(who, t)) void this.get(this.file(who, t)); }
  private get(f: string): Promise<AudioBuffer | null> {
    let q = this.kept.get(f); if (q) { this.kept.delete(f); this.kept.set(f, q); return q; }
    q = this.gone > 5 ? Promise.resolve(null) : fetch(`${f}?${this.index!.v}`).then(r => (r.ok ? r.arrayBuffer() : Promise.reject())).then(b => audio.decode(b)).then(b => { this.gone = 0; return b; }, () => { /* without a connection it is not asked for again and again */ this.gone++; this.kept.delete(f); return null; });
    this.kept.set(f, q); if (this.kept.size > 24) this.kept.delete(this.kept.keys().next().value!); return q;
  }
  /** Says a line, or the part of it that belongs to one piece of a text shown in several. `null` if there is nothing to hear. */
  async say(who: string, t: string, o: { far?: boolean; part?: [number, string[]]; still?: () => boolean; vol?: number; pan?: number } = {}): Promise<Spoken | null> {
    if (!this.will(who, t)) return null; const b = await this.get(this.file(who, t)); if (!b || (o.still && !o.still())) return null; let a = 0, z = b.duration; if (o.part) { const cut = cuts(b, o.part[1]); a = cut[o.part[0]]; z = cut[o.part[0] + 1]; }
    this.on?.stop(); const h = audio.voice(b, a, z - a, { far: o.far, vol: o.vol, pan: o.pan }); if (!h) return null; this.on = h; return h;
  }
  /** A shout in the middle of a fight. It never talks over a conversation. */
  shout(who: string, t: string, vol: number, pan: number) { if (this.on && !this.on.over) return; void this.say(who, t, { vol, pan }); }
  stop() { this.turn++; this.on?.stop(); this.on = null; }
  get speaking() { return !!this.on && !this.on.over; }
  private turn = 0;
  /** For trying voices out. Only the one asked for last is heard. */
  sample(hero: string, t: string) { const was = this.hero, n = ++this.turn; this.hero = hero; const q = this.say('you', t, { still: () => this.turn === n }); this.hero = was; return q; }
}
export const voices = new Voices();

/** Where a recording pauses between the pieces of its text: the quietest moment near where each piece should end, going by how long the pieces are. */
export function cuts(b: { duration: number; sampleRate: number; getChannelData(c: number): Float32Array }, parts: string[]): number[] {
  const d = b.getChannelData(0), R = b.sampleRate, w = Math.round(R * 0.02), n = Math.floor(d.length / w), loud = new Float32Array(n); for (let i = 0; i < n; i++) { let s = 0; for (let j = i * w; j < (i + 1) * w; j += 2) s += d[j] * d[j]; loud[i] = s; }
  const all = parts.reduce((s, p) => s + spoken(p).length + 4, 0), out = [0]; let sum = 0;
  for (let k = 0; k < parts.length - 1; k++) { sum += spoken(parts[k]).length + 4; const mid = (sum / all) * n, r = Math.max(30, n * 0.13), lo = Math.max(Math.ceil(out[k] / 0.02) + 5, Math.floor(mid - r)), hi = Math.min(n - 5, Math.ceil(mid + r)); let best = Math.min(n - 1, Math.round(mid)), top = -1e9; for (let i = lo; i < hi; i++) { let q = 0; for (let j = -6; j <= 6; j++) q += loud[i + j] ?? 0; const v = -Math.log(q + 1e-5) - Math.abs(i - mid) / r * 1.5; if (v > top) { top = v; best = i; } } out.push(best * 0.02); }
  out.push(b.duration); return out;
}
