/** A line to one other machine. What goes through `send` arrives, and in order; what goes through `cast` arrives soon, or not at all. */
export interface Wire { open: boolean; send(o: unknown): void; cast(b: ArrayBuffer): void; on: (o: any) => void; raw: (b: ArrayBuffer) => void; up: () => void; down: (why: string) => void; close(): void }
const mute = () => { /* nobody is listening yet */ };

/* ---------- Invitations ---------- */
/* Two browsers can talk to each other directly once each has seen a short description of the other. There is no server here to carry those descriptions, so people carry them: one goes out as an invitation, one comes back as an answer. A description is about three thousand letters long, nearly all of them the same every time, and only the rest is written down. */
const VER = 1; /** What an invitation says about itself before anybody has connected. */ export interface Note { name: string; mode: number; even: boolean }
export interface Code { kind: 0 | 1; ufrag: string; pwd: string; print: number[]; cand: { v: 4 | 6 | 0; ip: number[]; port: number; far: boolean }[]; note: Note }
const b64 = (u: number[]) => btoa(String.fromCharCode(...u)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''), un64 = (s: string) => [...atob(s.replace(/-/g, '+').replace(/_/g, '/'))].map(c => c.charCodeAt(0)), sum = (u: number[]) => { let h = 0x811c; for (const b of u) h = ((h ^ b) * 0x0193) & 0xffff; return h; };
const hex = (u: number[], sep = '') => u.map(b => b.toString(16).padStart(2, '0')).join(sep);
/** Sixteen numbers for an address of the long kind, however it was shortened. */
function six(s: string) { const [a, b] = s.split('%')[0].split('::'), part = (t?: string) => (t ? t.split(':').flatMap(q => (q.includes('.') ? q.split('.').map(Number) : [parseInt(q, 16) >> 8, parseInt(q, 16) & 255])) : []), l = part(a), r = part(b); return s.includes('::') ? [...l, ...Array(Math.max(0, 16 - l.length - r.length)).fill(0), ...r] : l; }

export function read(sdp: string, kind: 0 | 1, note: Note): Code {
  const get = (k: string) => sdp.match(new RegExp(`^a=${k}:(.*)$`, 'm'))?.[1].trim() ?? '', cand: Code['cand'] = [], seen = new Set<string>();
  for (const m of sdp.matchAll(/^a=candidate:\S+ 1 udp \d+ (\S+) (\d+) typ (host|srflx)/gim)) { const [, ip, port, typ] = m, v = /\.local$/i.test(ip) ? 0 : ip.includes(':') ? 6 : 4, u = v === 4 ? ip.split('.').map(Number) : v === 6 ? six(ip) : (ip.slice(0, -6).replace(/-/g, '').match(/../g) ?? []).map(h => parseInt(h, 16)), k = u.join() + port; if (u.length !== (v === 4 ? 4 : 16) || seen.has(k) || (v === 6 && u[0] === 0xfe)) continue; seen.add(k); cand.push({ v: v as 4 | 6 | 0, ip: u, port: +port, far: typ.toLowerCase() === 'srflx' }); }
  // The address the outside world sees comes first, then the ones that only work at home.
  cand.sort((a, b) => +b.far - +a.far); return { kind, ufrag: get('ice-ufrag'), pwd: get('ice-pwd'), print: get('fingerprint').split(' ')[1]?.split(':').map(h => parseInt(h, 16)) ?? [], cand: cand.slice(0, 7), note };
}
export function pack(c: Code) {
  const o = [(VER << 4) | c.kind], str = (s: string) => { const b = [...new TextEncoder().encode(s)].slice(0, 64); o.push(b.length, ...b); }; str(c.ufrag); str(c.pwd); o.push(...c.print, c.cand.length); for (const q of c.cand) o.push((q.v === 4 ? 0 : q.v === 6 ? 1 : 2) | (q.far ? 4 : 0), ...q.ip, q.port >> 8, q.port & 255); str(c.note.name); o.push(c.note.mode | (c.note.even ? 4 : 0)); const h = sum(o); return b64([...o, h >> 8, h & 255]);
}
/** Reads a code somebody sent, on its own or somewhere inside a link or a sentence. Gives nothing if part of it is missing. */
export function unpack(text: string): Code | null {
  const s = (text.match(/[#&?](?:j|r)=([\w-]+)/)?.[1] ?? text.trim().split(/\s+/).sort((a, b) => b.length - a.length)[0] ?? '').replace(/[^\w-]/g, '');
  try {
    const u = un64(s), h = u.splice(-2); if (u.length < 60 || sum(u) !== ((h[0] << 8) | h[1]) || u[0] >> 4 !== VER) return null; let i = 1; const take = (n: number) => { const r = u.slice(i, i + n); if (r.length < n) throw 0; i += n; return r; }, str = () => new TextDecoder().decode(new Uint8Array(take(take(1)[0]))); const ufrag = str(), pwd = str(), print = take(32), cand: Code['cand'] = [];
    for (let n = take(1)[0]; n > 0; n--) { const k = take(1)[0], v = ([4, 6, 0] as const)[k & 3], ip = take(v === 4 ? 4 : 16), p = take(2); cand.push({ v, ip, port: (p[0] << 8) | p[1], far: !!(k & 4) }); } const name = str(), m = take(1)[0]; if (!/^[\w+/-]{4,}$/.test(ufrag) || !/^[\w+/-]{20,}$/.test(pwd)) return null; return { kind: (u[0] & 1) as 0 | 1, ufrag, pwd, print, cand, note: { name, mode: m & 3, even: !!(m & 4) } };
  } catch { return null; }
}
/** The places where the other device can be reached, the way browsers write them down. */
function doorsOf(c: Code, again = 0) {
  const ip = (q: Code['cand'][0]) => (q.v === 4 ? q.ip.join('.') : q.v === 6 ? Array.from({ length: 8 }, (_, i) => ((q.ip[i * 2] << 8) | q.ip[i * 2 + 1]).toString(16)).join(':') : hex(q.ip).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5') + '.local');
  return c.cand.map((q, i) => `candidate:${i + 1 + again * 10} 1 udp ${(q.far ? 1677729535 : 2122260223) - i * 256} ${ip(q)} ${q.port} typ ${q.far ? 'srflx raddr 0.0.0.0 rport 0' : 'host'}`);
}
/** The whole description again, from the part that was written down. */
export function write(c: Code) {
  return ['v=0', `o=- ${1e9 + sum(c.print)} 2 IN IP4 127.0.0.1`, 's=-', 't=0 0', 'a=group:BUNDLE 0', 'a=msid-semantic: WMS', 'm=application 9 UDP/DTLS/SCTP webrtc-datachannel', 'c=IN IP4 0.0.0.0', `a=ice-ufrag:${c.ufrag}`, `a=ice-pwd:${c.pwd}`, 'a=ice-options:trickle', `a=fingerprint:sha-256 ${hex(c.print, ':').toUpperCase()}`, `a=setup:${c.kind ? 'active' : 'actpass'}`, 'a=mid:0', 'a=sctp-port:5000', 'a=max-message-size:262144', ...doorsOf(c).map(d => 'a=' + d), ''].join('\r\n');
}

/* ---------- Straight from one device to another ---------- */
/** Asked once, while a connection is being made: which address this device has as seen from outside. They never see the game itself. */
const STUN = ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'];
export const canLine = () => typeof RTCPeerConnection !== 'undefined';
export class Line implements Wire {
  open = false; on: Wire['on'] = mute; raw: Wire['raw'] = mute; up = mute; down: Wire['down'] = mute; private pc = new RTCPeerConnection({ iceServers: [{ urls: STUN }] }); private a: RTCDataChannel; private b: RTCDataChannel; private over = false; private wait: ReturnType<typeof setTimeout> | undefined; private hand: ReturnType<typeof setInterval> | undefined; private dead = 0;
  constructor() {
    // Both sides know the channels beforehand, so neither has to announce them.
    this.a = this.pc.createDataChannel('a', { negotiated: true, id: 1 }); this.b = this.pc.createDataChannel('b', { negotiated: true, id: 2, ordered: false, maxRetransmits: 0 }); this.b.binaryType = 'arraybuffer';
    this.a.onopen = () => { clearTimeout(this.wait); this.open = true; this.up(); }; this.a.onclose = () => this.end('gone'); this.a.onmessage = e => { let o: any; try { o = JSON.parse(e.data); } catch { return; } this.on(o); }; this.b.onmessage = e => { if (e.data instanceof ArrayBuffer) this.raw(e.data); };
    this.pc.onconnectionstatechange = () => { const s = this.pc.connectionState; if (s === 'failed' && this.open) this.end('gone'); else if (s === 'closed') this.end('gone'); };
  }
  /**
   * Two devices behind two routers only find each other while both of them are knocking, and a browser stops after a quarter of a minute. People need longer than that to pass a code on. So once it has given up, it is told about the same doors again, under other numbers: it does not listen to what it has heard before.
   * A browser that will not start over stays at "failed". Then there is nothing more to hope for.
   */
  private knock(c: Code) {
    let n = 0; clearInterval(this.hand); this.dead = 0; this.hand = setInterval(() => { if (this.over || this.open) { clearInterval(this.hand); return; } if (this.pc.connectionState === 'connecting') { this.dead = 0; return; } if (++this.dead > 8) { this.end('blocked'); return; } n++; for (const candidate of doorsOf(c, n)) this.pc.addIceCandidate({ candidate, sdpMid: '0', sdpMLineIndex: 0 }).catch(() => { /* not one it can use */ }); }, 2000);
  }
  private end(why: string) { if (this.over) return; this.over = true; this.open = false; clearTimeout(this.wait); clearInterval(this.hand); try { this.pc.close(); } catch { /* it was closed already */ } this.down(why); }
  /** Waits until this device knows its own addresses. A short while after the outside one is known is enough. */
  private async known() { const pc = this.pc; if (pc.iceGatheringState !== 'complete') await new Promise<void>(ok => { const t = setTimeout(ok, 4000); pc.onicegatheringstatechange = () => { if (pc.iceGatheringState === 'complete') { clearTimeout(t); ok(); } }; pc.onicecandidate = e => { if (e.candidate?.candidate.includes('typ srflx')) { clearTimeout(t); setTimeout(ok, 500); } }; }); return pc.localDescription!.sdp; }
  async invite(n: Note) { await this.pc.setLocalDescription(await this.pc.createOffer()); return pack(read(await this.known(), 0, n)); }
  async answer(c: Code, n: Note) { await this.pc.setRemoteDescription({ type: 'offer', sdp: write(c) }); await this.pc.setLocalDescription(await this.pc.createAnswer()); this.knock(c); return pack(read(await this.known(), 1, n)); }
  /** The answer has come back. It usually works within a few seconds, unless whoever sent it is still in the app they sent it with, where their page is asleep. */
  async accept(c: Code) { this.wait = setTimeout(() => this.end('blocked'), 90000); await this.pc.setRemoteDescription({ type: 'answer', sdp: write(c) }); this.knock(c); }
  send(o: unknown) { if (this.open && this.a.readyState === 'open') this.a.send(JSON.stringify(o)); }
  /** Old news is worth less than no news: when the line is slow, positions are skipped and not queued. */
  cast(b: ArrayBuffer) { if (this.open && this.b.readyState === 'open' && this.b.bufferedAmount < 4000) this.b.send(b); }
  /** Closed a moment later, so that the last words still get through. */
  close() { if (this.over) return; const open = this.open; this.down = mute; this.on = mute; this.raw = mute; this.up = mute; this.open = false; if (open) setTimeout(() => this.end('left'), 400); else this.end('left'); }
}

/* ---------- From one window to another on the same device ---------- */
interface Slip { from: string; to: string; k: 'seek' | 'here' | 'join' | 'ok' | 'say' | 'raw' | 'bye'; d?: any }
const HALL = 'warrior-legacy-arena';
export const canPane = () => typeof BroadcastChannel !== 'undefined';
class Pane implements Wire {
  open = true; on: Wire['on'] = mute; raw: Wire['raw'] = mute; up = mute; down: Wire['down'] = mute;
  constructor(private hall: Hall, readonly to: string) {}
  send(o: unknown) { if (this.open) this.hall.post(this.to, 'say', JSON.stringify(o)); } cast(b: ArrayBuffer) { if (this.open) this.hall.post(this.to, 'raw', b); } close() { if (!this.open) return; this.hall.post(this.to, 'bye'); this.end('left'); } end(why: string) { if (!this.open) return; this.open = false; this.hall.drop(this.to); this.down(why); }
}
/** Where windows of the same browser find each other. One waits, another looks for it. */
export class Hall {
  private id = Math.random().toString(36).slice(2, 10); private c = new BroadcastChannel(HALL); private panes = new Map<string, Pane>(); private note: Note | null = null; private came: (w: Wire) => void = mute; private found: (id: string, n: Note) => void = mute; private bye = () => { for (const p of [...this.panes.values()]) p.close(); };
  constructor() {
    this.c.onmessage = e => {
      const m = e.data as Slip; if (!m || (m.to !== this.id && m.to !== '*') || m.from === this.id) return; const p = this.panes.get(m.from);
      if (m.k === 'seek') { if (this.note) this.post(m.from, 'here', this.note); } else if (m.k === 'here') this.found(m.from, m.d); else if (m.k === 'join') { if (!this.note || p) return; const q = new Pane(this, m.from); this.panes.set(m.from, q); this.post(m.from, 'ok'); this.came(q); q.up(); } else if (m.k === 'ok') p?.up(); else if (m.k === 'say') { let o: any; try { o = JSON.parse(m.d); } catch { return; } p?.on(o); } else if (m.k === 'raw') { if (m.d instanceof ArrayBuffer) p?.raw(m.d); } else if (m.k === 'bye') p?.end('left');
    }; addEventListener('pagehide', this.bye);
  }
  post(to: string, k: Slip['k'], d?: any) { this.c.postMessage({ from: this.id, to, k, d } satisfies Slip); }
  drop(id: string) { this.panes.delete(id); }
  /** Waits for other windows to come in. Pass nothing to stop waiting. */
  wait(n: Note | null, came: (w: Wire) => void = mute) { this.note = n; this.came = came; }
  seek(found: (id: string, n: Note) => void) { this.found = found; this.post('*', 'seek'); }
  join(id: string): Wire { const p = new Pane(this, id); this.panes.set(id, p); this.post(id, 'join'); return p; }
  close() { this.bye(); removeEventListener('pagehide', this.bye); this.c.close(); }
}

/* ---------- Handing an answer to the tab that is waiting for it ---------- */
const LETTER = 'warrior-legacy-answer';
/** An answer that arrives as a link opens a tab of its own. It leaves the answer where the waiting tab will find it. */
export function post(code: string) { try { localStorage.setItem(LETTER, JSON.stringify({ code, at: Date.now() })); } catch { /* then it has to be pasted */ } }
/** Whether an answer still lies where it was left. */
export const waiting = () => { try { return !!localStorage.getItem(LETTER); } catch { return false; } };
/** Calls back once with an answer that is left for this tab, now or when it next comes to the front. Returns a way to stop looking. */
export function letters(got: (code: string) => void) {
  let done = false; const look = () => { if (done) return; try { const o = JSON.parse(localStorage.getItem(LETTER) ?? 'null'); if (!o || Date.now() - o.at > 600000) return; localStorage.removeItem(LETTER); done = true; got(String(o.code)); } catch { /* not a letter */ } }; const t = setInterval(look, 1500); addEventListener('storage', look); document.addEventListener('visibilitychange', look); look(); return () => { done = true; clearInterval(t); removeEventListener('storage', look); document.removeEventListener('visibilitychange', look); };
}
