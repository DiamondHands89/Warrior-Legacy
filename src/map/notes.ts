/** Answers and notes. They are kept with the page itself when that is possible, so they can be read back when the next part is written, and in this browser otherwise. */
export interface Note { node: string; title: string; text: string; at: string } export interface Answer { ask: string; title: string; picks: string[]; text: string; at: string }
const KEY = 'wl-story-map-notes', key = (id: string) => id.replace(/[^A-Za-z0-9_-]/g, '_');
export class Desk {
  notes: Record<string, Note> = {}; answers: Record<string, Answer> = {}; mode: 'wait' | 'page' | 'here' = 'wait'; private db: any = null; private last: Record<string, Promise<unknown>> = {}; onchange: () => void = () => {};
  constructor() { try { const o = JSON.parse(localStorage.getItem(KEY) ?? '{}'); this.notes = o.notes ?? {}; this.answers = o.answers ?? {}; } catch { /* nothing kept in this browser */ } void this.link(); }
  private async link() {
    const c = (window as any).claude; if (!c?.use) { this.mode = 'here'; this.onchange(); return; } const slow = setTimeout(() => { if (this.mode === 'wait') { this.mode = 'here'; this.onchange(); } }, 10000);
    try { this.db = await c.use('db'); } catch { this.db = null; } if (!this.db) { clearTimeout(slow); this.mode = 'here'; this.onchange(); return; }
    const listen = (name: 'notes' | 'answers', id: 'node' | 'ask') => this.db.collection(name).onSnapshot((s: any) => { clearTimeout(slow); if (s.metadata?.fromCache && !s.docs.length) return; this.mode = 'page'; const got: Record<string, any> = {}; for (const d of s.docs) { const v = d.data(); if (v && typeof v[id] === 'string') got[v[id]] = v; } (this as any)[name] = got; this.keep(); this.onchange(); }, () => { clearTimeout(slow); this.mode = 'here'; this.onchange(); }); listen('notes', 'node'); listen('answers', 'ask');
  }
  private keep() { try { localStorage.setItem(KEY, JSON.stringify({ notes: this.notes, answers: this.answers })); } catch { /* storage is off */ } }
  /** Saves one thing at a time, and says honestly where it went. */
  private put(name: 'notes' | 'answers', id: string, v: any): Promise<string> {
    if (v) (this as any)[name][id] = v; else delete (this as any)[name][id]; this.keep(); if (!this.db) return Promise.resolve('Saved in this browser only'); const at = `${name}/${key(id)}`, job = (this.last[at] ?? Promise.resolve()).catch(() => {}).then(() => (v ? this.db.doc(at).set(v) : this.db.doc(at).delete())); this.last[at] = job;
    return job.then(() => 'Saved', () => 'Not saved to the page. It is kept in this browser.');
  }
  note(node: string, title: string, text: string) { return this.put('notes', node, text.trim() ? { node, title, text: text.trim(), at: new Date().toISOString() } : null); }
  answer(ask: string, title: string, picks: string[], text: string) { return this.put('answers', ask, picks.length || text.trim() ? { ask, title, picks, text: text.trim(), at: new Date().toISOString() } : null); }
}
