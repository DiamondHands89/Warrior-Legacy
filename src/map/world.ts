import { Story } from '../game/story';
import { foeGold, foeXp, gainXp, type GameState } from '../game/state';
import { ahead, grow, mate, teach, trust, trustOf, yours } from '../game/company';
import { DUNGEON_MOBS, ENEMY, type EnemyDef } from '../data/enemies';
import { COMP, type Companion } from '../data/people';
import { POI, POIS, type Poi } from '../data/world';
import { NPCS, type Npc } from '../story/npcs';
import { clamp } from '../engine/util';
import { poiFloor, poiLv } from '../game/lands';
import type { Game } from '../game/game';

const nil = () => {};
class Spot { y = 0; constructor(public x = 0, public z = 0) {} set(x: number, _y: number, z: number) { this.x = x; this.z = z; } copy(p: { x: number; z: number }) { this.x = p.x; this.z = p.z; } }
/** Somebody or something in the paper world. It has a place and a name, and nothing else. */
export class Pawn {
  pos: Spot; vel = new Spot(); yaw = 0; alive = true; hp = 1; ai: any = {}; tag = ''; drops = true; boss = false; busy = false; downT = 0;
  def?: EnemyDef; comp?: Companion; npc!: Npc & { hide?: boolean; hold0?: string }; lv = 1;
  rig = { group: { visible: true, rotation: { y: 0 }, position: { copy: nil } }, u: { uDis: { value: 0 } }, look: {} as any };
  constructor(public kind: 'player' | 'enemy' | 'npc' | 'comp', public team: number, public name: string, x = 0, z = 0) { this.pos = new Spot(x, z); }
  distP(x: number, z: number) { return Math.hypot(x - this.pos.x, z - this.pos.z); }
  face() {} stop() {}
  do(_a: string, _t: number, _s: number, o: { ev?: { t: number; f: () => void }[] } = {}) { o.ev?.forEach(e => e.f()); }
}
export type Heard = { k: 'say'; who: string; text: string; color: string; kind: string } | { k: 'note'; text: string } | { k: 'scene'; id: string } | { k: 'act'; title: string; sub: string };

/**
 * Stands in for the 3D game, so that the real story engine can run on a page with nothing to draw.
 * Every scene, condition, command, quest and companion rule is the game's own code. Only places, fights and loot are pretended.
 */
export class PaperWorld {
  story: Story; voice: Pawn | null = null; time = 0; mode: 'play' | 'dialog' = 'play'; player = new Pawn('player', 0, 'you'); fighters: Pawn[] = []; comps: Pawn[] = []; npcs: Pawn[] = [];
  inter: { id: string; label: string; act: () => void }[] = []; dungeon: any = null; dungeonPoi: Poi | null = null; back = new Spot(); talking: any = null; lock: any = null; timeScale = 1; surgeG = 0;
  heard: Heard[] = []; ask: ((i: number) => void) | null = null; scene = ''; shop = '';
  private timers: { t: number; f: () => void }[] = [];
  env: { time: number; readonly night: boolean };
  input = { unlock: nil, enabled: true }; vfx = { shake: 0, boom: nil, pillar: nil, el: nil, p: nil, ring: nil }; terrain = { height: () => 0 };
  hud = { toast: (t: string) => this.note(t), loot: nil, hint: nil, track: nil, dialog: nil, bark: nil, slots: nil, bossF: null, banner: (a: string, b = '') => { if (b === 'Has left you') this.note(`${a} has left you`); }, quest: nil, act: (title: string, sub: string) => this.heard.push({ k: 'act', title, sub }) };
  ui = {
    chapter: (title: string, sub: string) => { this.heard.push({ k: 'act', title, sub }); },
    say: (who: string, text: string, color: string, kind: string) => { this.heard.push({ k: 'say', who, text, color, kind: kind.replace(/ ?tale$/, '') || 'narr' }); return Promise.resolve(); },
    choose: () => new Promise<number>(res => { this.ask = i => { this.ask = null; res(i); }; }),
    endTalk: nil, shop: () => this.note('The shop opens here'), openMenu: nil, bounty: () => this.note('The bounty board opens here')
  };
  constructor(public s: GameState) {
    const w = this; this.env = { get time() { return w.s.time; }, set time(v: number) { w.s.time = v; }, get night() { return w.s.time < 0.22 || w.s.time > 0.8; } };
    this.player.pos.set(s.x, 0, s.z); this.player.name = s.hero.name; this.fighters.push(this.player); this.story = new Story(this as unknown as Game); this.story.watch = id => { this.scene = id; this.heard.push({ k: 'scene', id }); };
    for (const n of NPCS) { const p = POI[n.poi], f = new Pawn('npc', 0, n.name, p.x + (n.x ?? 0), p.z + (n.z ?? 0)); f.npc = { ...n }; this.npcs.push(f); }
    for (const id of s.party) this.addComp(id); this.story.resume();
  }
  private note(text: string) { if (!/ (dis)?approves$|^Quest updated$|is the loudest voice now$|^Lock on|^Swipe or flick|^Feral hounds|^Your Surge/.test(text)) this.heard.push({ k: 'note', text }); }

  /* ---------- What the story asks of the world ---------- */
  get inCombat() { return this.foes().length > 0; }
  foes() { return this.fighters.filter(f => f.team === 1 && f.alive && !f.ai.wait); }
  later(t: number, f: () => void) { this.timers.push({ t: this.time + t, f }); }
  /** Lets the next thing that was waiting happen. */
  tock() { if (!this.timers.length) return false; this.timers.sort((a, b) => a.t - b.t); const n = this.timers.shift()!; this.time = Math.max(this.time, n.t); n.f(); return true; }
  addComp(id: string) { const c = COMP[id]; if (!c || this.comps.some(f => f.comp === c)) return; const f = new Pawn('comp', 0, c.name, this.player.pos.x + 1, this.player.pos.z + 1); f.comp = c; this.fighters.push(f); this.comps.push(f); return f; }
  dropComp(id: string) { const f = this.comps.find(q => q.comp!.id === id); if (f) this.remove(f); }
  remove(f: Pawn) { this.fighters = this.fighters.filter(o => o !== f); this.comps = this.comps.filter(o => o !== f); }
  spawn(id: string, x: number, z: number, lv: number, o: { tag?: string; name?: string; boss?: boolean; minor?: boolean } = {}) { const d = ENEMY[id], f = new Pawn('enemy', 1, o.name || d.name, x, z); f.def = d; f.lv = Math.max(1, Math.round(lv)); f.ai.quest = o.tag; f.boss = !o.minor && !!(d.boss || o.boss); this.fighters.push(f); return f; }
  item(id: string, n: number) { this.s.items[id] = Math.max(0, (this.s.items[id] ?? 0) + n); this.story.event('item', id); }
  give(g: any) { this.s.bag.push(g); } gilt(n: number) { this.s.gilt += n; }
  xp(n: number) { if (gainXp(this.s, n)) this.story.event('level', String(this.s.lv)); }
  growth() { for (const id of this.s.roster) for (const q of grow(this.s, id)) this.heard.push({ k: 'note', text: `${COMP[id].name.split(' ')[0]} has grown: ${q.n}` }); }
  teleport(x: number, z: number) { this.player.pos.set(x, 0, z); for (const c of this.comps) c.pos.set(x + 1, 0, z + 1); }
  rest() { if ((this.s.items.draught ?? 0) < 3) this.s.items.draught = 3; }
  lit = 0; telling = 0; heroLook() { return {}; } heroWeapon() { return null; } scaleComp() {} keeper() { return { x: 0, z: 0, take() {} }; }
  groundAt() { return 0; } refresh() {} save() {} sfx2() {} dressHero() {} bossMet() {} tick() {}
  enterDungeon(p: Poi) {
    this.back.copy(this.player.pos); for (const f of this.fighters.slice()) if (f.kind === 'enemy') this.remove(f); const room = { x: 0, z: 0, w: 5, d: 5, kind: 'fight' }; this.dungeon = { rooms: [room, room, room], boss: room }; this.dungeonPoi = p; this.inter = []; this.teleport(0, 0);
    const lv = Math.max(poiLv(this.s, p), poiFloor(this.s, p, 0.6)), set = DUNGEON_MOBS[p.data.theme]; if (!this.story.dungeonBoss(p, room as any, lv)) { const f = this.spawn(set.boss, 0, 0, lv + 8, { boss: true, name: set.name }); f.tag = 'dboss'; }
    for (const f of this.fighters) if (f.kind === 'enemy') f.ai.wait = true; if (!this.s.found.includes(p.id)) this.s.found.push(p.id); this.story.event('enter', p.id);
  }
  leaveDungeon(now = false) { if (!this.dungeon) return; const p = this.dungeonPoi!; this.dungeon = null; this.dungeonPoi = null; this.inter = []; for (const f of this.fighters.slice()) if (f.kind === 'enemy') this.remove(f); this.teleport(this.back.x, this.back.z + 1.5); if (!now) this.story.event('leave', p.id); }

  /* ---------- Fights, decided instead of fought ---------- */
  win() { const F = this.foes(), t = F.find(f => String(f.ai.quest).startsWith('turn_')); for (const f of t ? [t] : F) this.kill(f); }
  /** The same rewards and the same trust as the game gives for a fight. Loot is left out. */
  private kill(f: Pawn) {
    if (!f.alive) return; f.alive = false; f.hp = 0; const s = this.s, d = f.def!, mul = f.boss ? (d.boss ? 14 : 7) : d.elite ? 3.2 : Math.max(0.6, d.hp); s.kills[d.id] = (s.kills[d.id] ?? 0) + 1; s.slain++;
    if (f.drops) { const left = yours(s), got = Math.round(foeXp(f.lv, mul * clamp(1 + (f.lv - s.lv) * 0.012, 0.25, 1.8)) * left); this.xp(got); teach(s, got); if (f.boss) for (const id of s.party) trust(s, id, 3, 'You won a hard fight together'); else for (const id of s.party) if (mate(s, id).fights % 14 === 0 && trustOf(s, id) < 45) trust(s, id, 1, 'You have fought side by side'); this.growth(); s.gold += Math.round(foeGold(f.lv, mul) * left); }
    this.story.event('kill', d.id, f.ai.quest); if (f.tag === 'dboss' && this.dungeonPoi) { const p = this.dungeonPoi; s.flags['clear_' + p.id] = (s.flags['clear_' + p.id] ?? 0) + 1; this.story.event('dungeon', p.id); }
    const bp = POIS.find(p => p.kind === 'boss' && p.data.boss === d.id); if (bp && f.ai.camp === bp.id) s.flags['felled_' + d.id] = true; if (!f.ai.yield) this.remove(f);
  }
  /** You fall, lose a little gold and wake at a waystone, exactly as in the game. */
  lose() { const s = this.s; s.items.feather = 0; s.deaths++; s.gold -= Math.floor(s.gold * 0.08); this.leaveDungeon(true); for (const f of this.fighters.slice()) if (f.kind === 'enemy') this.remove(f); this.story.onRespawn(); const w = POI.ws_hollowmere; this.teleport(w.x, w.z); }
  /** Only a companion who has turned on you will let you run. */
  flee() { for (const f of this.foes()) f.ai.wait = true; this.story.poll(); this.teleport(this.player.pos.x + 200, this.player.pos.z); this.time += 30; this.story.poll(); }
  /** Side work between chapters, told in one line: levels, and the trust that comes from fighting side by side. */
  pass(lv: number) {
    const s = this.s, n = (lv - s.lv) * 3; if (n <= 0) return; for (const id of s.party) { const m = mate(s, id), was = m.fights; m.fights += n; for (let k = Math.floor(was / 14); k < Math.floor(m.fights / 14); k++) if (trustOf(s, id) < 45) trust(s, id, 1, 'You have fought side by side'); }
    s.sp += (lv - s.lv) * 3; s.kp += lv - s.lv; s.lv = lv; s.xp = 0; for (const id of s.roster) { const m = mate(s, id), to = Math.max(m.lv, lv - (s.party.includes(id) ? 1 : 4) + ahead(s, id)); m.pts[m.focus] += to - m.lv; m.lv = to; } for (let i = 0; i < 6; i++) this.growth(); this.story.event('level', String(lv));
  }
}
