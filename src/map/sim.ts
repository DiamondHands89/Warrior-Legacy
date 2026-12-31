import { newState, type GameState, type Hero } from '../game/state';
import { ENEMY } from '../data/enemies';
import { COMP, VOICES } from '../data/people';
import { POI } from '../data/world';
import { LOOKS, QUEST, type Stage } from '../story/quests';
import { poiLv, questLv, settled } from '../game/lands';
import { makeGear } from '../data/items';
import { PaperWorld, type Heard, type Pawn } from './world';
import { TAGS } from '../story/spine';
import { changes, short, snap, when, type Effect, type Snap } from '../story/words';

/** One thing the tester did. A whole test run is only a list of these, so going back is playing the list again without its end. */
export type Input = { k: 'opt'; i: number } | { k: 'act'; id: string } | { k: 'end'; how: 'win' | 'lose' | 'run' } | { k: 'set'; what: 'bond' | 'gold' | 'lv' | 'axis' | 'night'; id?: string; v: number };
export interface Action { id: string; label: string; where?: string; kind: 'main' | 'story' | 'side' | 'party' | 'choir' | 'time'; scene?: string; lv?: number; run: () => void }
export interface Choice { t: string; ok: boolean; why: string; i: number; at: number; fx: string[]; to: string }
export type Need = { k: 'choose'; scene: string; opts: Choice[] } | { k: 'fight'; tag: string; title: string; foes: { n: number; name: string; lv: number }[]; run: boolean; lose: string } | { k: 'world'; go: Action | null; more: Action[] };
export type Entry = { h: Heard } | { did: string; how: Input['k']; at: number; scene?: string; opt?: number; /** Which fight it was. */ tag?: string; diff: Effect[] };

export const HERO: Hero = { name: 'Ash', cls: 'vanguard', skin: 0xb88660, hair: 0x7a3a20, hairStyle: 'messy', fem: false, build: 1, eye: 0x6a4a2a };
const MAIN = ['scrap', 'levy', 'night', 'road', 'ward', 'keep', 'roads', 'kiln', 'veil', 'perch', 'parley', 'fen', 'dead', 'bare', 'thorne'];
/** Things you walk up to rather than people you talk to. */
const PLACE_OF: Record<string, string> = { dig0: 'The Broken Shields', dig1: 'The Broken Shields', dig2: 'The Broken Shields', hole: 'The Broken Shields', thief: 'Marrowgate, behind the cooper’s', window: 'Marrowgate, the ward', goat: 'The western meadow', grave: 'The unmarked grave, Hollowmere', hag: 'Hagstone Ring', 'spot:veil': 'Frostveil', 'spot:perch': 'The Stormspine', 'spot:fen': 'The Drowned Chapel', 'look:echo': 'The Broken Shields' };
const DEF_SCENE: Record<string, string> = { thief: 'sera_caught', window: 'ward_window', goat: 'goat_found', hag: 'hag_altar', dig1: 'dig_two', dig2: 'collapse' };

export class Run {
  w: PaperWorld; log: Entry[] = []; need!: Need; private shown = 0;
  private constructor(public hero: Hero, public inputs: Input[]) { this.w = new PaperWorld(newState({ ...hero }, 0, 1)); }
  static async open(hero: Hero = HERO, inputs: Input[] = []) { const r = new Run(hero, []); await r.settle(); r.collect(); r.look(); for (const i of inputs) if (!(await r.do(i))) break; return r; }
  get s(): GameState { return this.w.s; }
  /** Plays everything that plays by itself, until there is something to decide. */
  private async settle() {
    const w = this.w, sig = () => w.mode + w.fighters.length + JSON.stringify(w.s.quests) + w.s.roster.length + w.heard.length; let still = 0;
    for (let n = 0; n < 20000; n++) { await null; if (w.ask) return; if (w.mode === 'dialog') continue; if (w.tock()) { still = 0; continue; } const a = sig(); w.story.poll(); if ((w.mode as string) === 'dialog' || sig() !== a) { still = 0; continue; } if (++still > 3) return; }
    throw Error('the story never came to rest after ' + w.scene);
  }
  private collect() { while (this.shown < this.w.heard.length) this.log.push({ h: this.w.heard[this.shown++] }); }
  private look() {
    const w = this.w, S = w.story; if (w.ask) { let i = 0; this.need = { k: 'choose', scene: w.scene, opts: S.offer.map(o => { const ok = S.test(o.q), n = S.scenes[w.scene]?.indexOf(o) ?? -1; return { t: o.t.replace(/\{name\}/g, w.s.hero.name), ok, why: ok ? '' : when(o.q), i: ok ? i++ : -1, at: n, fx: o.fx, to: o.to }; }) }; return; }
    const F = w.foes(); if (F.length) { const by = new Map<string, { n: number; name: string; lv: number }>(); for (const f of F) { const q = by.get(f.name); if (q) q.n++; else by.set(f.name, { n: 1, name: f.name, lv: f.lv }); } const raw = String(F.find(f => /^(turn|foe|war)_/.test(String(f.ai.quest)))?.ai.quest || F[0].ai.quest || F[0].ai.camp || w.dungeonPoi?.id || F[0].def!.id), tag = raw === 'echo_self' ? (this.s.quests.bare?.done ? 'echo4' : { 3: 'echo1', 5: 'echo2', 6: 'echo3' }[this.s.quests.bare?.s] ?? raw) : TAGS[raw] ?? raw, turn = tag.startsWith('turn_'); this.need = { k: 'fight', tag, title: F.length === 1 || turn || /^(foe|war|echo)/.test(tag) ? F.find(f => f.ai.quest === (tag.startsWith('echo') ? 'echo_self' : tag))?.name ?? F[0].name : `${F.length} foes`, foes: [...by.values()], run: turn, lose: turn ? 'They leave you lying there, and go' : tag === 'corvane' ? 'You wake at the waystone, and she waits for you' : 'You wake at the waystone and can try again' }; return; }
    this.need = { k: 'world', ...this.actions() };
  }
  /** Does one thing and plays on. False when it does not fit the moment, which ends a replay early instead of breaking it. */
  async do(input: Input): Promise<boolean> {
    const w = this.w, n = this.need, before: Snap = snap(w.s); let did = '', scene: string | undefined, opt: number | undefined, f: (() => void) | null = null;
    if (input.k === 'opt') { if (n.k !== 'choose') return false; const o = n.opts.find(q => q.i === input.i); if (!o) return false; did = o.t; scene = n.scene; opt = o.at; f = () => w.ask!(input.i); }
    else if (input.k === 'act') { if (n.k !== 'world') return false; const a = n.go?.id === input.id ? n.go : n.more.find(q => q.id === input.id); if (!a) return false; did = a.label; f = () => { /* Time passes on the way, and somebody may catch up with you. */ if (w.story.followed && !w.dungeon) w.story.letThem(); a.run(); }; }
    else if (input.k === 'end') { if (n.k !== 'fight') return false; did = { win: 'You win the fight', lose: 'You lose the fight', run: 'You run' }[input.how]; const camp = w.foes().find(q => q.ai.camp && POI[q.ai.camp]?.kind === 'camp')?.ai.camp; f = () => (input.how === 'win' ? (w.win(), camp && w.story.event('camp', camp)) : input.how === 'run' && n.run ? w.flee() : w.lose()); }
    else { if (n.k !== 'world') return false; f = () => this.set(input); did = { bond: `${short(input.id ?? '')}’s trust set to ${input.v}`, gold: `Gold set to ${input.v}`, lv: `Moved on to level ${input.v}`, axis: 'Character changed by hand', night: input.v ? 'You wait until dark' : 'You wait until morning' }[input.what]; }
    this.inputs.push(input); const e = { did, how: input.k, at: this.inputs.length - 1, scene, opt, tag: input.k === 'end' && n.k === 'fight' ? n.tag : undefined, diff: [] as Effect[] }; this.log.push(e); f(); await this.settle(); e.diff = changes(before, snap(w.s)); this.collect(); this.look(); return true;
  }
  /** Whether a scene has played since the given step. */
  saw(scene: string, since = 0) { let at = -1; return this.log.some(e => { if ('did' in e) at = e.at; return 'h' in e && e.h.k === 'scene' && e.h.id === scene && at >= since; }); }
  /** Plays on by itself towards a scene: the choices in `prefer` where they fit, then whatever leads there, then the plainest thing. */
  async toward(goal: string, leads: (id: string) => boolean, prefer: Record<string, number> = {}, side = false): Promise<boolean> {
    const from = this.inputs.length; for (let n = 0; n < 160; n++) {
      if (this.saw(goal, from)) return true; const q = this.need; let i: Input | null = null;
      if (q.k === 'choose') { const ok = q.opts.filter(o => o.ok), o = ok.find(o => o.at === prefer[q.scene]) ?? ok.find(o => leads(q.scene + '#' + o.at)) ?? ok[0]; i = { k: 'opt', i: o.i }; }
      else if (q.k === 'fight') i = { k: 'end', how: 'win' }; else { const a = (side ? q.more.find(a => a.scene && leads(a.scene)) ?? q.more.find(a => a.kind === 'side' && a.id.startsWith('step:')) : null) ?? q.go; if (a) i = { k: 'act', id: a.id }; }
      if (!i || !(await this.do(i))) return false;
    } return false;
  }
  back(to = this.inputs.length - 1) { return Run.open(this.hero, this.inputs.slice(0, Math.max(0, to))); }
  private set(i: Extract<Input, { k: 'set' }>) { const s = this.s; if (i.what === 'bond') s.bonds[i.id!] = i.v; else if (i.what === 'gold') s.gold = i.v; else if (i.what === 'night') s.time = i.v ? 0.93 : 0.3; else if (i.what === 'axis') s.axes[+i.id!] = i.v; else if (i.v > s.lv) this.w.pass(i.v); }

  /* ---------- What there is to do ---------- */
  private to(p: [number, number]) { if (this.w.dungeon) this.w.leaveDungeon(); this.w.teleport(p[0], p[1]); }
  private person(id: string) { return this.w.npcs.find(f => f.npc.id === id && !f.npc.hide); }
  private speak(f: Pawn) { this.to([f.pos.x + 1, f.pos.z + 1]); this.w.story.talk(f as any); }
  private sceneOf(f: Pawn) { return f.npc.scenes?.find(([q]) => this.w.story.test(q))?.[1]; }
  /** Fights are met at the level they are meant for. Whatever is missing is counted as side work done on the way. */
  private ready(lv: number) { if (this.s.lv < lv - 3) this.w.pass(lv); }
  private brawl(ids: string[], x: number, z: number, lv: number, o: { camp?: string; land?: string } = {}) { for (const id of ids) { const f = this.w.spawn(id, x, z, settled(this.s, o.land ?? '') ? lv : Math.max(lv, this.s.lv * 0.7)); f.ai.camp = o.camp; } }
  /** The next step of one quest, as something you can press. */
  private step(id: string): Action | null {
    const w = this.w, s = this.s, q = QUEST[id], st = s.quests[id]; if (!st || st.done) return null; const lv = questLv(s, q), land = q.land?.split('.')[0], sg: Stage = q.stages[st.s], go = sg.goal, main = !!q.main, mk = (label: string, where: string, run: () => void, scene?: string): Action => ({ id: 'step:' + id, label, where, kind: main ? 'main' : 'side', scene, lv, run: () => { if (sg.auto || sg.spot || ['kill', 'camp', 'enter', 'dungeon'].includes(go?.t ?? '')) this.ready(lv); run(); } }), name = (a: any) => (typeof a === 'string' ? POI[a]?.name ?? '' : ''), D = w.dungeonPoi?.id;
    if (id === 'scrap' && st.s === 3) return D === 'forgotten' ? mk('Look closer at the man against the wall', 'The Forgotten Hollow', () => w.inter.find(i => i.id === 'mantle')?.act(), 'mantle_find') : mk('Climb back down into the Hollow', 'The Broken Shields', () => w.enterDungeon(POI.forgotten));
    if (go?.t === 'kill' && ['warden', 'aldric'].includes(go.id!)) { const p = go.id === 'warden' ? 'forgotten' : 'sunkenkeep'; return mk(go.id === 'warden' ? 'Face the Warden' : 'Go down into the Sunken Keep and face Aldric', POI[p].name, () => { if (w.dungeonPoi?.id !== p) { this.to([POI[p].x, POI[p].z + 1.6]); w.enterDungeon(POI[p]); } for (const f of w.fighters) f.ai.wait = false; }); }
    if (go?.t === 'count') { /* Whoever is still waiting to be heard. */ const f = id === 'roads' ? ['sabela', 'ysolt', 'tam'].map(n => this.person(n)).find(n => n && /^pas_/.test(this.sceneOf(n) ?? '')) : null; return f && !['kiln', 'veil', 'perch'].some(k => s.quests[k] && !s.quests[k].done) ? mk(`Set out for ${POI[f.npc.poi].name}`, POI[f.npc.poi].name, () => this.speak(f), this.sceneOf(f)) : null; }
    if (sg.spot) { const p = w.story.points().find(p => p.id === 'spot:' + id); return p ? mk(p.label, PLACE_OF[p.id] ?? '', () => { this.to([p.x, p.z]); p.act(); }, sg.spot.scene) : null; }
    if (go?.t === 'kill' && typeof sg.mark === 'string' && this.person(sg.mark)) { const f = this.person(sg.mark)!; return mk(sg.text, POI[f.npc.poi].name, () => this.speak(f), this.sceneOf(f)); }
    if (sg.auto) { const a = sg.auto; return mk(sg.text, a.near ? name(a.near) || this.near(a.near as any) : 'On the road', () => { if (a.near) this.to(w.story.place({ at: a.near as any })); }, a.scene); }
    if (go?.t === 'goto') return mk(sg.text, this.near(go.at as any), () => this.to(w.story.place(go as any)));
    if (go?.t === 'enter') return mk(sg.text, POI[go.id!].name, () => { this.to([POI[go.id!].x, POI[go.id!].z]); w.enterDungeon(POI[go.id!]); });
    if (go?.t === 'dungeon') return mk(sg.text, POI[go.id!].name, () => { if (D !== go.id) { this.to([POI[go.id!].x, POI[go.id!].z]); w.enterDungeon(POI[go.id!]); } for (const f of w.fighters) f.ai.wait = false; });
    if (go?.t === 'camp') { const p = POI[go.id!]; return mk(sg.text, p.name, () => { this.to([p.x, p.z]); this.brawl(p.data.mob, p.x, p.z, lv, { camp: p.id, land }); }); }
    if (go?.t === 'item') return mk(sg.text, 'Around the old graves', () => w.item(go.id!, go.n! - (s.items[go.id!] ?? 0)));
    if (go?.t === 'kill') { const p = POI[go.id!]; return mk(sg.text, p?.name ?? 'Out in the wild', () => { if (p) this.to([p.x, p.z]); this.brawl(Array(go.n ?? 1).fill(p?.data?.boss ?? go.id!), 0, 0, p?.kind === 'boss' ? poiLv(s, p) : lv, { camp: p?.id, land }); }); }
    if (go?.t === 'region') return null;
    const pt = w.story.points().find(p => (go?.t === 'dig' ? p.id.startsWith('dig') : Array.isArray(sg.mark) && Math.hypot(p.x - sg.mark[0], p.z - sg.mark[1]) < 14)); if (pt) return mk(pt.label, PLACE_OF[pt.id] ?? '', () => { if (pt.id === 'grave' && !w.env.night) s.flags.ghostWait = undefined; this.to([pt.x, pt.z]); pt.act(); }, DEF_SCENE[pt.id] ?? (pt.id === 'grave' ? (w.env.night || s.flags.ghostWait ? 'ghost' : 'ghost_day') : undefined));
    if (id === 'keep' && st.s === 2) { if (D) return mk('Climb out of the Keep', 'The Sunken Keep', () => { w.back.copy(POI.sunkenkeep); w.leaveDungeon(); }, 'corvane_gate'); const c = this.person('gatecorv'); return c ? mk('Talk to Corvane, who is still waiting', 'Outside the Sunken Keep', () => this.speak(c), 'corvane_gate') : null; }
    const p = typeof sg.mark === 'string' ? this.person(sg.mark) : null; if (p) return mk(sg.text, POI[p.npc.poi].name, () => this.speak(p), this.sceneOf(p)); return null;
  }
  private near(a: string | [number, number]) { if (typeof a === 'string') return POI[a]?.name ?? ''; let b = '', d = 90; for (const id of ['hollowmere', 'marrowgate', 'shieldfield', 'stiltmarsh']) { const p = POI[id], q = Math.hypot(p.x - a[0], p.z - a[1]); if (q < d) { d = q; b = p.name; } } return b; }
  private actions(): { go: Action | null; more: Action[] } {
    const w = this.w, s = this.s, more: Action[] = []; let go: Action | null = null; for (const id of MAIN) { const a = this.step(id); if (a) go = a; } const taken = new Set<string>(); if (go?.scene) taken.add(go.scene);
    if (w.dungeon) { const m = w.inter.find(i => i.id === 'mantle'), b = w.fighters.find(f => f.ai.wait && f.tag === 'dboss'); if (m && go?.scene !== 'mantle_find') more.push({ id: 'mantle', label: 'Look closer at the man against the wall', where: w.dungeonPoi!.name, kind: 'story', scene: 'mantle_find', run: m.act }); if (b && !go?.label.includes('Face')) more.push({ id: 'boss', label: `Go past, and fight ${b.name}`, where: w.dungeonPoi!.name, kind: 'story', run: () => { for (const f of w.fighters) f.ai.wait = false; } }); }
    const here = !w.dungeon || w.dungeonPoi?.id !== 'forgotten' || s.flags.mantle;
    if (here) for (const id in s.quests) { if (QUEST[id].main) continue; const a = this.step(id); if (a) { more.push(a); if (a.scene) taken.add(a.scene); } }
    if (!w.dungeon) {
      for (const f of w.npcs) { if (f.npc.hide) continue; const sc = this.sceneOf(f); if (!sc || taken.has(sc)) continue; taken.add(sc); const lv = sideLevel(w, sc); more.push({ id: 'npc:' + f.npc.id, label: `Talk to ${f.name}`, where: POI[f.npc.poi].name, kind: /_waits$|^pell|^gatecorv|^pas_/.test(sc) ? 'story' : 'side', scene: sc, lv, run: () => this.speak(f) }); }
      for (const p of w.story.points()) if ((p.id === 'window' && !taken.has('ward_window')) || p.id.startsWith('look:')) more.push({ id: 'pt:' + p.id, label: p.label, where: PLACE_OF[p.id], kind: 'story', scene: p.id === 'window' ? 'ward_window' : LOOKS.find(l => 'look:' + l.id === p.id)!.scene, run: () => { this.to([p.x, p.z]); p.act(); } });
      for (const c of w.comps) more.push({ id: 'comp:' + c.comp!.id, label: `Talk to ${short(c.comp!.id)}`, where: 'Beside you', kind: 'party', scene: 'camp_' + c.comp!.id, run: () => w.story.talkComp(c as any) });
      for (const id of s.roster) if (!s.party.includes(id)) more.push({ id: 'call:' + id, label: `Call ${short(id)} back from camp`, where: 'Any waystone', kind: 'party', run: () => { if (s.party.length < 6) { s.party.push(id); w.addComp(id); } } });
      if (s.flags.mantle) for (const v of VOICES) more.push({ id: 'voice:' + v.id, label: `Listen to ${v.name}`, where: 'The Choir', kind: 'choir', scene: 'choir_' + v.id, run: () => w.story.play('choir_' + v.id) });
      more.push({ id: 'time', label: w.env.night ? 'Wait until morning' : 'Wait until dark', kind: 'time', run: () => { s.time = w.env.night ? 0.3 : 0.93; } });
    }
    return { go, more };
  }
  /** Where this moment would be in the world, for the header. */
  get place() { const w = this.w; if (w.dungeonPoi) return w.dungeonPoi.name; let b = 'On the road', d = 110; for (const id in POI) { const p = POI[id]; if (p.kind !== 'village' && p.kind !== 'site') continue; const q = Math.hypot(p.x - w.player.pos.x, p.z - w.player.pos.z); if (q < d) { d = q; b = p.name; } } return b; }
  /** The same moment as a save the real game can open: standing in the right place, with gear to match the level. */
  toSave(): GameState {
    const s: GameState = JSON.parse(JSON.stringify(this.s)), w = this.w; const at = w.dungeon ? w.back : w.player.pos; s.x = at.x; s.z = at.z; for (const k in s.equip) { const e = (s.equip as any)[k]; e.ilv = Math.max(e.ilv, s.lv); } for (const slot of ['head', 'hands', 'legs'] as const) s.equip[slot] ??= makeGear(s.lv, 1, slot, undefined, () => 0.5); s.found = [...new Set([...s.found, ...Object.values(POI).filter(p => p.kind === 'waystone' && p.z > 340 && Math.abs(p.x) < 320).map(p => p.id)])]; s.items.draught = Math.max(5, s.items.draught ?? 0);
    const main = MAIN.filter(q => s.quests[q] && !s.quests[q].done).pop(); if (main) s.track = main; return s;
  }
}
const lvCache: Record<string, number> = {};
/** The level a side quest is meant for, found from the scene that offers it. */
function sideLevel(w: PaperWorld, sc: string): number | undefined { if (sc in lvCache) return lvCache[sc] || undefined; const seen = new Set<string>(); let lv = 0; const dig = (id: string) => { if (seen.has(id) || !w.story.scenes[id]) return; seen.add(id); for (const n of w.story.scenes[id]) { for (const c of n.k === 'opt' ? n.fx : n.k === 'cmd' ? [n.c] : []) if (c.startsWith('start ')) lv = Math.max(lv, QUEST[c.slice(6)]?.lv ?? 0); if ('to' in n) dig(n.to); } }; dig(sc); lvCache[sc] = QUEST[Object.keys(QUEST).find(k => QUEST[k].main && sc.startsWith(k)) ?? ''] ? 0 : lv; return lvCache[sc] || undefined; }
export { COMP, ENEMY };
