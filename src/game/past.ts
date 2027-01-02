import type { Fighter } from './fighter';
import type { Game } from './game';
import type { Opt, PastHook } from './story';
import { loadPast, savePast, type GameState, type Memory } from './state';
import { ARC, ARCS, ASIDE, WHOLE, arcOf, arcOfQuest, asNow, isDone, questsOf, rebuild, slim, tell, traces, type Moment } from '../story/past';
import { changes, snap, type Snap } from '../story/words';
import { QUEST } from '../story/quests';
import { uniqueGear } from '../data/items';
import { SHOWS, type Show } from '../films';

/** A chapter being lived again. The legacy it came from waits in `home`, and nothing in here is saved to it. */
export interface Inside { arc: string; name: string; now: boolean; home: GameState; /** The chapter has ended once more. */ over: boolean; t: number; told: boolean; /** Only a cutscene is being watched: the scenes still to come, the one that is on, and whether you have had enough. */ show?: { q: Show; left: string[]; on: string; ready: boolean; enough: boolean } }

/** Writes down what you chose and what came of it, keeps the moment each chapter began, and opens finished chapters again. */
export class Past implements PastHook {
  inside: Inside | null = null; private said: [string, string] = ['', '']; private open: { m: Memory; a: Snap } | null = null; private kept: Record<string, Moment> | null = null;
  constructor(private g: Game) {}
  private get S() { return this.g.story.scenes; }
  /** A legacy was started, loaded or left. */
  reset() { this.inside = null; this.kept = null; this.open = null; this.said = ['', '']; }
  private moments(): Record<string, Moment> { return (this.kept ??= loadPast(this.g.s.slot)); }

  /* ---------- Writing things down ---------- */
  /** Called before the first line of a scene. Says no to scenes that have no part in the chapter being lived again. */
  begin(sc: string, npc: Fighter | null) {
    const s = this.g.s, a = arcOf(sc, this.S), i = this.inside; if (i?.show) return sc === i.show.on; if (i) { if (!ARC[a] || a === i.arc) return true; if (npc && !i.over) this.g.hud.toast('That has no part in this memory'); return false; }
    if (!ARC[a] || WHOLE.includes(a) || ASIDE.includes(sc) || isDone(s, a) || this.moments()[a]) return true; this.g.stamp(); this.moments()[a] = { st: slim(s), sc, npc: npc?.npc?.id }; savePast(s.slot, this.kept); return true;
  }
  ends(sc: string) { return !!this.inside?.show?.q.tale && !sc.startsWith('pas_'); }
  heard(name: string, t: string) { this.said = [name, t]; }
  chose(sc: string, ok: Opt[], c: Opt, t: string) {
    this.settle(); if (sc[0] === '_') return; const s = this.g.s, N = this.S[sc]; this.open = { m: { s: sc, w: this.said[0], l: this.said[1], t, c: N.indexOf(c), o: ok.map(o => N.indexOf(o)), lv: s.lv, at: Math.round(s.play), n: [] }, a: snap(s) };
  }
  /** What a choice led to is known once the talk moves on to the next one, or ends. */
  settle() {
    const o = this.open; if (!o) return; this.open = null; const s = this.g.s, m = o.m; m.n = tell(changes(o.a, snap(s))); if (!ARC[arcOf(m.s, this.S)] && !m.n.length) return;
    s.past = s.past.filter(q => q.s !== m.s || q.c !== m.c); s.past.push(m); if (s.past.length > 400) s.past.shift(); const e = (s.seen[m.s] ??= []); if (!e.includes(m.c)) e.push(m.c);
  }
  finished(id: string) {
    const s = this.g.s, a = this.open?.a, r = QUEST[id].reward, c = arcOfQuest(id); if (c) s.ended[c] ??= [s.lv, Math.round(s.play)];
    // The reward for a finished quest is not something a choice led to.
    if (a) { a.gold += r.gold ?? 0; a.gilt += r.gilt ?? 0; if (r.gear) a.bag.push(uniqueGear(r.gear).name); if (r.skill) a.skills.push(r.skill); }
  }

  /* ---------- Looking back ---------- */
  of(s: GameState, arc: string) { return s.past.filter(m => arcOf(m.s, this.S) === arc); }
  traces(s: GameState, arc: string) { return traces(s, arc, this.S); }
  /** The level you had when a chapter began, if the moment was kept. */
  then(arc: string) { return this.moments()[arc]?.st.lv ?? 0; }
  /** Opens a finished chapter again, as strong as you were or as strong as you are. */
  replay(arc: string, now: boolean) {
    const g = this.g, home = g.s, had = this.moments()[arc]; if (!ARC[arc] || WHOLE.includes(arc) || !isDone(home, arc) || this.inside) return; g.save();
    let m: Moment = had ?? rebuild(home, arc, this.S); m = now || !had ? asNow(m, home) : { ...m, st: JSON.parse(JSON.stringify(m.st)) }; m.st.slot = home.slot; m.st.past = []; m.st.seen = {}; m.st.ended = {}; m.st.track = questsOf(arc).find(q => m.st.quests[q]) ?? '';
    g.ui.fade(() => {
      g.ui.hide(); g.hud.dialog(false); g.start(m.st); this.inside = { arc, name: ARC[arc].t, now: now || !had, home, over: false, t: 0, told: false }; g.hud.memory(true); g.hud.banner('A memory', this.inside.name);
      const f = m.npc ? g.npcs.find(n => n.npc.id === m.npc) ?? null : null; if (f && (!had || f.distP(g.player.pos.x, g.player.pos.z) > 6)) g.teleport(f.pos.x + Math.sin(f.yaw) * 2.2, f.pos.z + Math.cos(f.yaw) * 2.2); if (f) g.player.yaw = Math.atan2(f.pos.x - g.player.pos.x, f.pos.z - g.player.pos.z);
      g.later(1.5, () => g.story.play(m.sc, f));
    });
  }
  /** Watches a cutscene again, with the hero and the friends you have now. Nothing in it is saved either. */
  watch(id: string) {
    const g = this.g, home = g.s, q = SHOWS.find(w => w.id === id), parts = q?.parts.filter(p => p[1](home)).map(p => p[0]) ?? []; if (!q || !parts.length || this.inside) return; g.save(); const st = slim(home); st.slot = home.slot; st.hp = 1; q.stage(st);
    g.ui.fade(() => { g.ui.hide(); g.hud.dialog(false); g.start(st); this.inside = { arc: arcOf(parts[0], this.S), name: q.t, now: true, home, over: false, t: 0, told: false, show: { q, left: parts, on: '', ready: false, enough: false } }; g.hud.memory(true); this.reel(this.inside); });
  }
  /** On to the next part, without the fight that would come first. */
  private reel(i: Inside) {
    const g = this.g, w = i.show!; if (i.told || g.mode !== 'play' || !g.story.idle || g.film) return; if (!w.ready) { if (w.q.set && !w.q.set(g)) return; w.ready = true; }
    const go = () => { for (const f of g.fighters.slice()) if (f.kind === 'enemy' && f.ai.quest && f.ai.quest !== 'warden') g.remove(f); g.combat.clear(); g.story.play((w.on = w.left.shift()!)); };
    if (!w.on) go(); else { i.told = true; if (w.enough || !w.left.length) { this.leave(); return; } for (const f of g.fighters) if (f.kind === 'enemy') f.ai.wait = true; g.ui.fade(() => { i.told = false; go(); }); }
  }
  /** Runs while a memory is open: once its chapter has ended and everyone has stopped talking, shows what was different. */
  tick(dt: number) { const i = this.inside; if (!i) return; if (i.show) { this.reel(i); return; } if (!i.over && isDone(this.g.s, i.arc)) i.over = true; if (!i.over || i.told || this.g.mode !== 'play' || !this.g.story.idle || this.g.inCombat) return; if ((i.t += dt) > 2.4) { i.told = true; this.g.ui.memoryEnd(); } }
  /** Back to the legacy, exactly as it was left. Only the roads you tried are remembered. */
  leave() {
    const g = this.g, i = this.inside; if (!i) return; const home = i.home; for (const k in g.s.seen) home.seen[k] = [...new Set([...(home.seen[k] ?? []), ...g.s.seen[k]])];
    g.ui.fade(() => { g.ui.hide(); g.hud.dialog(false); g.start(home); g.save(); /* Back to the list you came from. */ if (i.show) g.ui.openMenu('memories'); });
  }
  /** The memory becomes a legacy of its own in an empty slot, and the old one stays as it was. */
  keep(slot: number) {
    const g = this.g, i = this.inside; if (!i) return; const s = g.s, old = loadPast(i.home.slot) as Record<string, Moment>, own = new Set(s.past.map(m => m.s)), arcs = new Set(ARCS.map(a => a.id).filter(a => isDone(s, a) && a !== i.arc));
    s.past = [...i.home.past.filter(m => !own.has(m.s) && (!ARC[arcOf(m.s, this.S)] || arcs.has(arcOf(m.s, this.S)))), ...s.past]; for (const q of arcs) if (i.home.ended[q]) s.ended[q] ??= i.home.ended[q];
    s.slot = slot; this.inside = null; this.kept = Object.fromEntries(Object.entries(old).filter(([k]) => arcs.has(k) || k === i.arc)); savePast(slot, this.kept); g.hud.memory(false); g.save();
  }
}
