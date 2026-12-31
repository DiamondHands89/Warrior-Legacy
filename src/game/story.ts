import type { Fighter } from './fighter';
import type { Game, Inter } from './game';
import { resonance, shift, titleOf, xpNeed } from './state';
import { SCENES } from '../story/scenes';
import { NPCS } from '../story/npcs';
import { QUESTS, QUEST, type Quest } from '../story/quests';
import { COMP, VOICE } from '../data/people';
import { POI, type Poi } from '../data/world';
import { SKILL, SKILLS } from '../data/skills';
import { ITEM, uniqueGear } from '../data/items';
import { BREAK, DOUBT, PARTY_MAX, WHY, mate, mateLook, trust, trustOf } from './company';
import { clamp, dist2 } from '../core/util';
import type { Room } from '../world/dungeon';

export type Opt = { k: 'opt'; t: string; q: string; fx: string[]; to: string };
export type Node = { k: 'say'; who: string; t: string; q?: string } | { k: 'cmd'; c: string; q?: string } | { k: 'if'; q: string; to: string } | { k: 'go'; to: string } | Opt;
/** What stands under their name when they fight you as a stranger. */
const FOE_TITLE: Record<string, string> = { sera: 'The Magpie', brannoc: 'He isn’t moving', isolde: 'She kept your name until last', corvane: 'On leave' };
const AX: Record<string, number> = { mercy: 0, order: 1, ambition: 2, truth: 3 };
/** Whoever writes the memories down. The story map has nobody doing that. */
export interface PastHook { begin(sc: string, npc: Fighter | null): boolean; heard(name: string, t: string): void; chose(sc: string, ok: Opt[], c: Opt, t: string): void; settle(): void; finished(quest: string): void }

/** Parses the plain-text scene format documented in docs/STORY_FORMAT.md. */
export function parse(src: string) {
  const out: Record<string, Node[]> = {}; let cur: Node[] = [];
  for (const raw of src.split('\n')) { let l = raw.trim(), pre = ''; if (!l || l.startsWith('//')) continue; const pm = l.match(/^\[if ([^\]]+)\]\s*/); if (pm) { pre = pm[1]; l = l.slice(pm[0].length); }
    if (l.startsWith('==')) { cur = out[l.slice(2).trim()] = []; continue; } if (l.startsWith('@')) { cur.push({ k: 'cmd', c: l.slice(1).trim(), q: pre }); continue; } if (l.startsWith('?')) { const [q, to] = l.slice(1).split('->'); cur.push({ k: 'if', q: q.trim(), to: to.trim() }); continue; } if (l.startsWith('->')) { cur.push({ k: 'go', to: l.slice(2).trim() }); continue; }
    if (l.startsWith('*')) { let t = l.slice(1).trim(), to = 'end', q = pre; const g = t.lastIndexOf('->'); if (g >= 0) { to = t.slice(g + 2).trim(); t = t.slice(0, g).trim(); } let fx: string[] = []; const f = t.indexOf('::'); if (f >= 0) { fx = t.slice(f + 2).split(';').map(s => s.trim()).filter(Boolean); t = t.slice(0, f).trim(); } const m = t.match(/^\[if ([^\]]+)\]\s*/); if (m) { q = m[1]; t = t.slice(m[0].length); } cur.push({ k: 'opt', t, q, fx, to }); continue; }
    const m = l.match(/^([a-z_0-9]+):\s*(.*)$/); if (m) cur.push({ k: 'say', who: m[1], t: m[2], q: pre }); else cur.push({ k: 'say', who: 'narr', t: l, q: pre }); }
  return out;
}

export class Story {
  scenes = parse(SCENES); private busy = false; private queue: string[] = []; private digs: Inter[] = []; private flagCache = '';
  /** For the story map: told which scene has begun, and what is on offer at a choice, locked options included. */
  watch: ((scene: string) => void) | null = null; offer: Opt[] = []; past: PastHook | null = null;
  constructor(private g: Game) {}
  get s() { return this.g.s; }
  get idle() { return !this.busy && !this.queue.length; }

  /* ---------- Conditions and commands ---------- */
  test(q: string): boolean { return !q || q.split('|').some(o => o.split('&').every(p => this.one(p.trim()))); }
  private one(p: string): boolean {
    let neg = false; if (p[0] === '!') { neg = true; p = p.slice(1); } const m = p.match(/^([\w.:]+)\s*(>=|<=|>|<|=)?\s*(.*)$/); if (!m) return false; const [, k, op, v] = m, val = this.val(k); let r: boolean; if (!op) r = !!val; else if (op === '=') r = String(val) === v; else { const a = Number(val), b = Number(v); r = op === '>=' ? a >= b : op === '<=' ? a <= b : op === '>' ? a > b : a < b; } return neg ? !r : r;
  }
  private val(k: string): any { const s = this.s; if (k in AX) return s.axes[AX[k]]; if (k === 'gold') return s.gold; if (k === 'lv') return s.lv; if (k === 'night') return this.g.env.night; if (k === 'solo') return !s.party.length; if (k === 'title') return titleOf(s).n; if (k === 'romance') return s.romance; const [a, b] = k.split('.'); if (b !== undefined) { if (a === 'flag') return s.flags[b]; if (a === 'q') return s.quests[b] ? (s.quests[b].done ? 99 : s.quests[b].s) : -1; if (a === 'done') return !!s.quests[b]?.done; if (a === 'bond') return s.bonds[b] ?? 0; if (a === 'in') return s.party.includes(b); if (a === 'has') return s.roster.includes(b); if (a === 'item') return s.items[b] ?? 0; if (a === 'voice') return resonance(s)?.voice.id === b; if (a === 'v') return s.voices[b] ?? 0; if (a === 'class') return s.hero.cls === b; if (a === 'kills') return s.kills[b] ?? 0; if (a === 'found') return s.found.includes(b); } return s.flags[k]; }

  run(line: string) {
    const [c, ...a] = line.split(/\s+/), s = this.s, g = this.g, n = Number(a[0]), rest = a.join(' ');
    if (c in AX) { shift(s, AX[c], n); this.react(AX[c], n); this.mood(); return; }
    switch (c) {
      case 'voice': if (s.voices[a[0]] !== undefined) { s.voices[a[0]] = clamp(s.voices[a[0]] + Number(a[1]), 0, 100); this.mood(); } break;
      case 'bond': { const id = a[0]; if (!COMP[id]) break; const v = Number(a[1]); trust(s, id, v, v > 0 ? 'Something you said' : 'Something you did'); if (s.party.includes(id)) g.hud.toast(`${COMP[id].name.split(' ')[0]} ${v > 0 ? 'approves' : 'disapproves'}`); g.refresh(); break; }
      case 'flag': s.flags[a[0]] = a.length > 1 ? (isNaN(Number(a[1])) ? a.slice(1).join(' ') : Number(a[1])) : true; this.flagsChanged(); break; case 'unflag': delete s.flags[a[0]]; this.flagsChanged(); break;
      case 'start': this.start(a[0]); break; case 'next': this.advance(a[0], a[1] ? Number(a[1]) : undefined); break; case 'finish': this.finish(a[0]); break;
      case 'item': g.item(a[0], Number(a[1] ?? 1)); break; case 'take': s.items[a[0]] = Math.max(0, (s.items[a[0]] ?? 0) - Number(a[1] ?? 1)); break; case 'gold': s.gold = Math.max(0, s.gold + n); g.hud.loot(`${n > 0 ? '+' : ''}${n} gold`, '#f0c860'); if (n > 0) g.sfx2('coin'); break; case 'gilt': g.gilt(n, a.slice(1).join(' ') || 'Story'); break; case 'gear': g.give(uniqueGear(a[0])); break;
      case 'skill': if (!s.skills[a[0]]) { s.skills[a[0]] = 1; const e = s.load.indexOf(null); if (e >= 0) s.load[e] = a[0]; g.hud.banner(SKILL[a[0]].name, 'Skill learned'); g.hud.slots(); } else { s.kp += 5; g.hud.toast('Already known: 5 skill points instead'); } break;
      case 'xp': g.xp(Math.round(xpNeed(s.lv) * n)); break;
      case 'recruit': { const y = g.fighters.find(f => f.ai.yield === a[0]); if (!s.roster.includes(a[0])) s.roster.push(a[0]); mate(s, a[0]); s.flags['met_' + a[0]] = true; trust(s, a[0], 5, 'You asked them to come'); if (!s.party.includes(a[0])) { if (s.party.length < PARTY_MAX) { s.party.push(a[0]); const f = g.addComp(a[0]); if (f && y) { f.pos.copy(y.pos); f.yaw = y.yaw; g.remove(y); } } else g.hud.toast(`${COMP[a[0]].name} will wait at camp until there’s room`); } } g.hud.banner(COMP[a[0]].name, 'Companion joined'); g.sfx2('quest'); this.syncNpc(); break;
      case 'turn': this.turn(a[0]); break; case 'foe': this.foe(a[0], Number(a[1])); break; case 'rob': { const l = Math.floor(s.gold * n); if (l > 0) { s.gold -= l; g.hud.loot(`-${l} gold`, '#ff8a70'); } break; } case 'bondall': for (const id of s.roster) trust(s, id, n, n > 0 ? 'You spared someone who turned on you' : 'You killed someone they knew'); g.refresh(); break;
      case 'leave': s.roster = s.roster.filter(q => q !== a[0]); s.party = s.party.filter(q => q !== a[0]); g.dropComp(a[0]); if (s.romance === a[0]) s.romance = ''; g.hud.banner(COMP[a[0]].name, 'Has left you'); break;
      case 'bench': s.party = s.party.filter(q => q !== a[0]); g.dropComp(a[0]); g.hud.toast(`${COMP[a[0]].name} will wait. Call them back from any waystone or the Party page.`); break; case 'save': g.save(false); break; case 'guest': g.addComp(a[0]); break; case 'unguest': if (!s.party.includes(a[0])) g.dropComp(a[0]); break; case 'romance': s.romance = a[0]; s.flags['love_' + a[0]] = true; break;
      case 'shop': this.queue.push('!shop ' + a[0]); break; case 'menu': this.queue.push('!menu ' + a[0]); break; case 'bounty': this.queue.push('!bounty'); break; case 'enter': this.queue.push('!enter ' + a[0]); break; case 'scene': this.queue.push(a[0]); break;
      case 'wave': { const [tag, ids, x, z, lv] = a; ids.split(',').forEach((id, i) => { const q = (i / ids.split(',').length) * 6.28, by = tag === 'turnhelp' || tag === 'foehelp' ? g.player.pos : null, f = g.spawn(id, (by ? by.x : +x) + Math.cos(q) * (by ? 8 : 5), (by ? by.z : +z) + Math.sin(q) * (by ? 8 : 5), Math.max(+lv, s.lv * 0.7), { tag, aggro: true }); f.ai.quest = tag; }); break; }
      case 'boss': { const [id, x, z, lv] = a, f = g.spawn(id, +x, +z, Math.max(+lv, s.lv * 0.8), { tag: id, aggro: true }); f.ai.quest = id; if (id === 'corvane') f.ai.yield = id; f.target = g.player; g.lock = f; g.later(0.2, () => { f.ai.met = true; g.bossMet(f); }); break; }
      case 'tele': g.teleport(+a[0], +a[1]); break; case 'time': g.env.time = n; break; case 'toast': g.hud.toast(rest); break; case 'act': { const [t, u] = rest.split('|'); g.hud.act(t.trim(), (u ?? '').trim()); g.sfx2('bell'); break; } case 'banner': { const [t, u] = rest.split('|'); g.hud.banner(t.trim(), (u ?? '').trim()); break; }
      case 'sfx': g.sfx2(a[0]); break; case 'shake': g.vfx.shake = 0.8; break; case 'mantle': this.take?.(); s.flags.mantle = true; g.lit = g.time + 7; g.dressHero(); g.refresh(); { const p = g.player.pos; g.vfx.boom('fire', p.x, p.y, p.z, 5); g.vfx.pillar('fire', p.x, p.y, p.z, 1.4, 9, 1.6); g.sfx2('choir'); } break; case 'rest': g.rest(); break; case 'dress': g.dressHero(); break; case 'burn': this.burn(a[0]); break; case 'leaveDungeon': g.leaveDungeon(); break; case 'surge': g.surgeG = 100; break; case 'kp': s.kp += n; break; case 'stat': s.sp += n; break; case 'codex': if (!s.codex.includes(a[0])) s.codex.push(a[0]); break;
      default: console.warn('unknown story command', line);
    }
  }
  /** How each companion leans: compassion, order, ambition, honesty. */
  private react(ax: number, n: number) { const s = this.s; for (const id of s.roster) { const here = s.party.includes(id), v = (COMP[id]?.lean[ax] ?? 0) * n * (here ? 0.5 : 0.25); if (!v) continue; trust(s, id, v, WHY[ax][n > 0 ? 0 : 1]); if (here && Math.abs(v) >= 1.5) this.g.hud.toast(`${COMP[id].name.split(' ')[0]} ${v > 0 ? 'approves' : 'disapproves'}`); } }
  private lastV = ''; private mood() { const r = resonance(this.s); if (r && r.voice.id !== this.lastV) { if (this.lastV) this.g.hud.toast(`${r.voice.name} ${r.voice.epithet} is the loudest voice now`); this.lastV = r.voice.id; } this.g.refresh(); }
  private flagsChanged() { this.syncNpc(); }

  /* ---------- Companions who have had enough ---------- */
  /** A companion with something to say comes round in front of you to say it. */
  private stepUp(f: Fighter, d: number) { const p = this.g.player, a = p.yaw, x = p.pos.x + Math.sin(a) * d, z = p.pos.z + Math.cos(a) * d, y = this.g.groundAt(x, z); if (Math.abs(y - this.g.groundAt(p.pos.x, p.pos.z)) < 0.8) f.pos.set(x, y, z); f.vel.set(0, 0, 0); f.yaw = f.rig.group.rotation.y = Math.atan2(p.pos.x - f.pos.x, p.pos.z - f.pos.z); f.rig.group.position.copy(f.pos); }
  /** Takes someone out of your company without a word. */
  private depart(id: string) { const s = this.s; s.roster = s.roster.filter(q => q !== id); s.party = s.party.filter(q => q !== id); this.g.dropComp(id); if (s.romance === id) s.romance = ''; }
  /** They come at you with everything they learned at your side, and anyone else who doubts you goes with them. */
  private turn(id: string) {
    const g = this.g, s = this.s, p = g.player, f = g.comps.find(c => c.comp!.id === id), a = p.yaw, x = f ? f.pos.x : p.pos.x + Math.sin(a) * 5, z = f ? f.pos.z : p.pos.z + Math.cos(a) * 5, m = mate(s, id), sided = s.party.filter(q => q !== id && trustOf(s, q) <= DOUBT && s.romance !== q), L = mateLook(s, id);
    const spots = sided.map(q => { const c = g.comps.find(o => o.comp!.id === q); return c ? [c.pos.x, c.pos.z] : [x, z]; }); this.depart(id); sided.forEach(q => this.depart(q)); s.flags.turning = id; s.flags.sided = sided.join(',');
    const lv = Math.max(m.lv, Math.round(s.lv * 0.85)), b = g.spawn('turn_' + id, x, z, lv, { tag: 'turn_' + id, aggro: true, hp: 1 + m.steps * 0.06, look: L.look, weapon: L.weapon }); b.ai.yield = id; b.drops = true; b.target = p; g.lock = b; b.yaw = Math.atan2(p.pos.x - x, p.pos.z - z); g.later(0.2, () => { b.ai.met = true; g.bossMet(b); });
    sided.forEach((q, i) => { const w = mateLook(s, q), e = g.spawn('turn_' + q, spots[i][0], spots[i][1], Math.max(mate(s, q).lv, Math.round(s.lv * 0.8)), { tag: 'side_' + q, aggro: true, minor: true, hp: 0.42, look: w.look, weapon: w.weapon }); e.ai.yield = q; e.drops = false; e.target = p; });
    g.sfx2('betray'); g.hud.toast(sided.length ? `${COMP[id].name} has turned on you, and ${sided.map(q => COMP[q].name.split(' ')[0]).join(' and ')} went too` : `${COMP[id].name} has turned on you`); g.refresh();
  }
  /** Somebody you never travelled with stands against you, from wherever they were waiting. */
  private foe(id: string, lv: number) {
    const g = this.g, p = g.player, n = g.npcs.find(f => f.npc.id === 'foe_' + id), x = n?.pos.x ?? p.pos.x + Math.sin(p.yaw) * 5, z = n?.pos.z ?? p.pos.z + Math.cos(p.yaw) * 5, C = COMP[id], tag = 'foe_' + id;
    const b = g.spawn('turn_' + id, x, z, Math.max(lv, Math.round(this.s.lv * 0.85)), { tag, aggro: true, look: C.look, weapon: C.weapon }); b.ai.yield = id; b.ai.title = FOE_TITLE[id]; b.drops = true; b.target = p; g.lock = b; b.yaw = Math.atan2(p.pos.x - x, p.pos.z - z); g.later(0.2, () => { b.ai.met = true; g.bossMet(b); });
  }
  /** Afterwards, those who only followed go back to camp if you showed mercy, and go for good if you did not. */
  private settle(won: boolean) { const s = this.s, id = s.flags.turning as string, sided = String(s.flags.sided || '').split(',').filter(Boolean), kind = won && s.flags[id] !== 'dead'; for (const q of sided) { if (kind) { s.roster.push(q); s.bonds[q] = Math.max(s.bonds[q] ?? 0, -12); } else s.flags[q] = won ? 'gone' : 'rival'; } if (sided.length) this.g.hud.toast(`${sided.map(q => COMP[q].name.split(' ')[0]).join(' and ')} ${kind ? (sided.length > 1 ? 'have' : 'has') + ' gone back to camp, and would like to forget about it' : (sided.length > 1 ? 'have' : 'has') + ' left you too'}`); delete s.flags.turning; delete s.flags.sided; for (const f of this.g.fighters.slice()) if (f.kind === 'enemy' && (f.ai.yield || f.ai.quest === 'turnhelp')) this.g.remove(f); this.g.refresh(); }
  /** You fell, or you ran. They could have finished it, and they did not. */
  private lost() { const id = this.s.flags.turning as string; if (!id) return; this.s.flags[id] = 'rival'; this.settle(false); this.later('lost_' + id); }
  /** A game closed in the middle of the fight picks up again just before it. */
  private rewind() { const s = this.s, id = s.flags.turning as string; if (!id) return; for (const q of [id, ...String(s.flags.sided || '').split(',').filter(Boolean)]) { if (!s.roster.includes(q)) s.roster.push(q); if (s.party.length < PARTY_MAX && !s.party.includes(q)) { s.party.push(q); this.g.addComp(q); } } s.bonds[id] = Math.min(s.bonds[id] ?? 0, BREAK); delete s.flags.turning; delete s.flags.sided; }
  /** Doubts are spoken once. Broken trust is settled there and then. */
  private loyalty(): boolean {
    const s = this.s, g = this.g; if (g.inCombat) return false;
    if (s.flags.turning) { const b = g.fighters.find(f => f.ai.quest === 'turn_' + s.flags.turning); if (!b || (b.alive && g.time - (b.ai.born ??= g.time) > 6 && b.distP(g.player.pos.x, g.player.pos.z) > 70)) this.lost(); return false; }
    if (Object.entries(s.quests).some(([k, v]) => !v.done && QUEST[k]?.stages[v.s]?.goal?.t === 'kill' && QUEST[k].stages[v.s].retry)) return false;
    for (const id of s.roster) { const t = trustOf(s, id), here = s.party.includes(id); if (t >= 0 && s.flags['doubt_' + id]) delete s.flags['doubt_' + id];
      if (t <= BREAK && !g.dungeon) { const f = g.comps.find(c => c.comp!.id === id) ?? g.addComp(id) ?? null; this.play('break_' + id, f); if (!here) this.queue.push('!unguest ' + id); return true; }
      if (t <= DOUBT && here && !s.flags['doubt_' + id]) { s.flags['doubt_' + id] = true; this.play('doubt_' + id, g.comps.find(c => c.comp!.id === id) ?? null); return true; } }
    return false;
  }
  syncNpc() { for (const f of this.g.npcs) { const h = f.npc.when; const hide = h ? !this.test(h) : false; if (hide !== !!f.npc.hide) { f.npc.hide = hide; f.rig.group.visible = !hide; f.alive = !hide; if (!hide) f.rig.u.uDis.value = 0; } } }
  private burn(id: string) { const p = POI[id], g = this.g; g.tick(30, dt => { if (Math.random() < dt * 40) g.vfx.el('fire', p.x + (Math.random() - 0.5) * 30, g.groundAt(p.x, p.z) + 2, p.z + (Math.random() - 0.5) * 30, 3, { size: 0.9, up: 3, r: 2, life: 1.2 }); }); }

  /* ---------- Scenes ---------- */
  play(id: string, npc: Fighter | null = null) { if (this.busy) { this.queue.push(id); return; } const n = this.scenes[id]; if (!n) { console.warn('no scene', id); return; } if (this.past && !this.past.begin(id, npc)) return; this.busy = true; void this.go(id, npc); }
  private async go(id: string, npc: Fighter | null) {
    const g = this.g, prev = g.mode; g.mode = 'dialog'; g.talking = npc; g.input.unlock(); g.input.enabled = false; g.hud.dialog(true); g.timeScale = 1; if (npc) { if (npc.kind === 'comp') this.stepUp(npc, id.startsWith('break_') ? 3.4 : 2.2); g.player.face(npc.pos.x, npc.pos.z); if (npc.npc) npc.npc.hold0 = npc.npc.hold; } void prev; let i = 0, cur = this.scenes[id], guard = 0, here = id;
    const jump = (to: string) => { if (to === 'end' || !this.scenes[to]) { if (to !== 'end') console.warn('bad jump', to); cur = []; i = 0; } else { cur = this.scenes[to]; i = 0; here = to; this.watch?.(to); } }; this.watch?.(id);
    while (i < cur.length && guard++ < 600) { const n = cur[i]; if (n.k === 'say') { i++; if ((n.q && !this.test(n.q)) || (VOICE[n.who] && !this.s.flags.mantle)) continue; const sp = this.speaker(n.who, npc); if (sp.f && sp.f !== g.player) g.talking = sp.f; g.voice = sp.f ?? null; const said = this.fill(n.t); this.past?.heard(sp.name, said); await g.ui.say(sp.name, said, sp.color, sp.kind, this.pitch(n.who, sp)); } else if (n.k === 'cmd') { i++; if (!n.q || this.test(n.q)) this.run(n.c); } else if (n.k === 'if') { if (this.test(n.q)) jump(n.to); else i++; } else if (n.k === 'go') jump(n.to); else { const opts: Opt[] = []; while (i < cur.length && cur[i].k === 'opt') opts.push(cur[i++] as Opt); const ok = opts.filter(o => this.test(o.q)); if (!ok.length) continue; this.offer = opts; g.voice = null; const c = ok[await g.ui.choose(ok.map(o => this.fill(o.t)))]; this.past?.chose(here, ok, c, this.fill(c.t)); c.fx.forEach(f => this.run(f)); jump(c.to); } }
    this.past?.settle(); g.ui.endTalk(); g.hud.dialog(false); g.talking = g.voice = null; g.mode = 'play'; g.input.enabled = true; this.busy = false; this.syncNpc(); if (id.startsWith('beaten_')) this.settle(true); for (const f of g.fighters.slice()) if (f.ai.yield && !f.alive) g.remove(f); g.growth(); g.save(); const q = this.queue.shift(); if (q) this.next(q);
  }
  private next(q: string) { const g = this.g; if (q[0] === '!') { const [c, a] = q.slice(1).split(' '); if (c === 'shop') g.ui.shop(a); else if (c === 'menu') g.ui.openMenu(a as any); else if (c === 'bounty') g.ui.bounty(); else if (c === 'unguest') { if (!this.s.party.includes(a)) g.dropComp(a); } else if (c === 'enter') g.enterDungeon(POI[a]); if (this.queue.length && c === 'enter') { const r = this.queue.shift()!; g.later(1.2, () => this.next(r)); } } else this.play(q); }
  private speaker(who: string, npc: Fighter | null): { name: string; color: string; kind: string; f?: Fighter } { const s = this.s, g = this.g; if (who === 'narr') return { name: '', color: '', kind: 'narr' }; if (who === 'you') return { name: s.hero.name, color: '#e9dfcf', kind: 'you', f: g.player }; if (VOICE[who]) return { name: `${VOICE[who].name} ${VOICE[who].epithet}`, color: VOICE[who].c, kind: 'voice' }; const c = g.comps.find(f => f.comp!.id === who) ?? g.fighters.find(f => f.ai.yield === who); if (c) return { name: c.name, color: '#f2c9a0', kind: 'npc', f: c }; const near = (n: Fighter) => !n.npc.hide && !g.dungeon && n.distP(g.player.pos.x, g.player.pos.z) < 30, f = npc?.npc?.id === who ? npc : g.npcs.find(n => (n.npc.id === who || n.npc.id === who + '_npc' || n.npc.id === 'foe_' + who || (who === 'corvane' && n.npc.id === 'gatecorv')) && near(n)); if (!f && who === 'gentle') return { name: 'A Hollow', color: '#f2c9a0', kind: 'npc' }; return { name: f?.name ?? COMP[who]?.name ?? ({ aldric: 'Aldric the Unthroned', first: 'A voice under the others' } as any)[who] ?? NPCS.find(n => n.id === who)?.name ?? who, color: '#f2c9a0', kind: 'npc', f }; }
  /** How high each person speaks, in hertz. */
  private pitch(who: string, sp: { name: string; f?: Fighter }) { const V: Record<string, number> = { oressa: 205, kharuun: 88, sill: 165, maelis: 225, dray: 78, ithe: 140, first: 100, aldric: 92, gentle: 84 }; if (V[who]) return V[who]; const L = sp.f?.rig.look, fem = who === 'you' ? this.s.hero.fem : L?.fem, k = L?.scale ?? 1; let h = 0; for (const c of sp.name) h = (h * 31 + c.charCodeAt(0)) % 97; return (fem ? 200 : 118) * (0.88 + h / 400) * (k < 0.8 ? 1.45 : 1) * ((L?.bulk ?? 1) > 1.15 ? 0.82 : 1); }
  private fill(t: string) { const s = this.s, r = resonance(s); return t.replace(/\{name\}/g, s.hero.name).replace(/\{title\}/g, titleOf(s).n).replace(/\{gold\}/g, String(s.gold)).replace(/\{voice\}/g, r?.voice.name ?? 'the Choir'); }
  talk(f: Fighter) { const n = f.npc; for (const [q, sc] of n.scenes ?? []) if (this.test(q)) { this.play(sc, f); return; } const L = (n.lines as [string, string][] | undefined)?.filter(l => this.test(l[0])) ?? []; const pickL = () => L[Math.floor(Math.random() * L.length)]?.[1] ?? '…'; if (n.shop) { const hi: Record<string, string> = { general: 'Hello there. Everything’s for sale except the cat.', smith: 'Are you buying something, or do you need something mended?', tomes: 'Do be careful with that one. It likes to read you back.', alch: 'Have a look round. If it’s still bubbling, it’s fresh.' }; this.scenes['_shop'] = [{ k: 'say', who: n.id, t: hi[n.shop] }, { k: 'opt', t: 'Show me what you’ve got.', q: '', fx: [`shop ${n.shop}:${n.poi}`], to: 'end' }, { k: 'opt', t: 'Have you heard any news?', q: '', fx: [], to: '_news' }, { k: 'opt', t: 'Not today, thanks.', q: '', fx: [], to: 'end' }]; this.scenes['_news'] = [{ k: 'say', who: n.id, t: pickL() }, { k: 'go', to: '_shop2' }]; this.scenes['_shop2'] = this.scenes['_shop'].slice(1); this.play('_shop', f); return; } if (L.length) { this.scenes['_line'] = [{ k: 'say', who: n.id, t: pickL() }]; this.play('_line', f); } }
  talkComp(f: Fighter) { const id = f.comp!.id; this.play(this.scenes['camp_' + id] ? 'camp_' + id : '_line', f); }

  /* ---------- Quests ---------- */
  start(id: string) { const q = QUEST[id], s = this.s; if (!q || s.quests[id]) return; s.quests[id] = { s: 0, n: 0 }; if (q.main || !s.track || s.quests[s.track]?.done) s.track = id; this.g.hud.quest(q.name, q.main ? 'Story begins' : 'New quest'); this.g.sfx2('quest'); this.enter(q, 0); }
  private enter(q: Quest, i: number) { const st = q.stages[i]; st?.on?.forEach(c => this.run(c)); if (st?.hint) this.g.hud.hint(st.hint); if (st?.goal?.t === 'item') this.event('item', st.goal.id!); this.syncNpc(); this.g.hud.track(); }
  advance(id: string, to?: number) { const s = this.s, q = QUEST[id], st = s.quests[id]; if (!st || st.done) return; if (to !== undefined && st.s >= to) return; const old = q.stages[st.s]; st.s = to ?? st.s + 1; st.n = 0; if (st.s >= q.stages.length) { this.finish(id); old.then?.forEach(c => this.run(c)); return; } old.then?.forEach(c => this.run(c)); this.g.hud.toast('Quest updated'); this.enter(q, st.s); }
  finish(id: string) { const s = this.s, q = QUEST[id], st = s.quests[id]; if (!st || st.done) return; const last = q.stages[st.s]; st.done = true; st.s = q.stages.length; this.past?.finished(id); last?.then?.forEach(c => this.run(c)); const r = q.reward; this.g.hud.quest(q.name, 'Quest complete'); this.g.sfx2('quest'); if (r.xp) this.g.xp(Math.round(xpNeed(Math.max(s.lv, q.lv * 0.8)) * r.xp)); if (r.gold) { s.gold += r.gold; this.g.hud.loot(`+${r.gold} gold`, '#f0c860'); } for (const [i, n] of r.items ?? []) this.g.item(i, n); if (r.gear) this.g.give(uniqueGear(r.gear)); if (r.gilt) this.g.gilt(r.gilt, 'Quest reward'); if (r.skill) this.run('skill ' + r.skill); if (s.track === id) s.track = Object.keys(s.quests).find(k => !s.quests[k].done && QUEST[k]?.main) ?? Object.keys(s.quests).find(k => !s.quests[k].done) ?? ''; this.g.hud.track(); }
  private each(f: (q: Quest, st: { s: number; n: number }, goal: NonNullable<Quest['stages'][0]['goal']>) => boolean | void) { const s = this.s; for (const id in s.quests) { const st = s.quests[id]; if (st.done) continue; const q = QUEST[id], goal = q?.stages[st.s]?.goal; if (!goal) continue; if (f(q, st, goal)) this.advance(id); } }
  event(t: string, id: string, tag = '') {
    const s = this.s; if (t === 'kill') this.each((_q, st, go) => { if (go.t === 'kill' && (go.id === id || (tag && go.id === tag))) { st.n++; this.g.hud.track(); return st.n >= (go.n ?? 1); } }); if (t === 'item') this.each((_q, st, go) => { if (go.t === 'item' && go.id === id) { st.n = Math.min(go.n!, s.items[id] ?? 0); this.g.hud.track(); return st.n >= go.n!; } }); if (t === 'camp' || t === 'dungeon' || t === 'enter' || t === 'region') this.each((_q, _st, go) => go.t === t && go.id === id);
    if (t === 'tut' && id === 'shot') this.g.hud.toast('Shots can be deflected from any side. Tap guard as the arc closes and turns white.'); if (t === 'level') { const l = +id; if (l >= 25 && !s.awake.length && !s.flags.tipAwake) { s.flags.tipAwake = true; if (s.flags.mantle) this.later('tip_awaken'); } } if (t === 'phase' && id === 'aldric') this.g.hud.bark(this.g.hud.bossF!, 'That’s his voice in there with you, isn’t it? Is that HIM?'); if (t === 'phase' && id === 'corvane') this.g.hud.bark(this.g.hud.bossF!, 'So the thing really does choose people. Good. Show me why it chose you.');
    if (t === 'kill' && tag.startsWith('foe_')) for (const f of this.g.fighters.slice()) if (f.ai.quest === 'foehelp') { f.alive = false; this.g.remove(f); }
    if (t === 'kill') { if (tag === 'corvane') this.later('corvane_beaten'); if (tag.startsWith('turn_')) { for (const f of this.g.fighters) if (f.kind === 'enemy' && f.alive && (f.ai.yield || f.ai.quest === 'turnhelp')) { f.alive = false; f.stop(); f.hp = 0; if (!f.ai.yield) this.g.remove(f); } this.later('beaten_' + tag.slice(5)); } if (tag === 'morrow') this.later('morrow_dead'); } if (t === 'leave' && id === 'sunkenkeep' && s.flags.aldricDone && !s.quests.keep?.done && !s.flags.corvaneMet2) this.later('corvane_gate'); if (t === 'leave' && id === 'forgotten' && this.val('q.scrap') === 5) this.g.hud.toast('There are horses on the road home, and quite a lot of them.'); if (t === 'kill' && id === 'warden') this.s.flags.wardenDead = true;
  }
  private later(sc: string) { this.g.later(1.4, () => this.play(sc)); }
  /** Slow checks that depend on where the player stands. */
  poll() {
    if (this.busy || this.g.mode !== 'play') return; if (this.queue.length) { this.next(this.queue.shift()!); return; } if (this.loyalty()) return; const p = this.g.player.pos; if (!this.g.dungeon) this.each((_q, _st, go) => { if (go.t === 'goto') { const [x, z] = this.place(go); return dist2(x, z, p.x, p.z) < (go.r ?? 12); } });
    const key = Object.entries(this.s.quests).map(([k, v]) => k + v.s).join() + !!this.g.dungeon; if (key !== this.flagCache) { this.flagCache = key; this.syncNpc(); this.buildPoints(); this.g.hud.track(); }
    for (const id in this.s.quests) { const st = this.s.quests[id]; if (st.done) continue; const a = QUEST[id].stages[st.s]?.auto; if (a && !this.g.inCombat && !this.g.dungeon && (!a.near || dist2(...(this.place({ t: 'goto', at: a.near }) as [number, number]), p.x, p.z) < (a.r ?? 20)) && !this.s.flags['auto_' + id + st.s]) { this.s.flags['auto_' + id + st.s] = true; this.play(a.scene, this.g.npcs.find(n => n.npc.id === a.npc) ?? null); return; } }
  }
  place(g: { at?: string | [number, number]; id?: string; t?: string }): [number, number] { const a = g.at ?? g.id; if (Array.isArray(a)) return a; if (a) { const n = this.g.npcs.find(q => q.npc.id === a); if (n) return [n.pos.x, n.pos.z]; const p = POI[a]; if (p) return [p.x, p.z]; } return [0, 0]; }
  /** World position of the tracked objective, if it has one. */
  marker(): { x: number; z: number } | null { const s = this.s, st = s.quests[s.track]; if (!st || st.done || this.g.dungeon) return null; const sg = QUEST[s.track]?.stages[st.s]; if (!sg) return null; const a = sg.mark ?? sg.goal?.at ?? (sg.goal && ['goto', 'camp', 'dungeon', 'enter'].includes(sg.goal.t) ? sg.goal.id : undefined) ?? sg.auto?.near; if (!a) { const d = this.digs.find(q => q.act); return d ? { x: d.x, z: d.z } : null; } const [x, z] = this.place({ at: a as any }); return x || z ? { x, z } : null; }
  objective() { const s = this.s, st = s.quests[s.track]; if (!st || st.done) return null; const q = QUEST[s.track], sg = q.stages[st.s]; return { name: q.name, text: sg.text + (sg.goal?.n && sg.goal.n > 1 ? `  ${st.n}/${sg.goal.n}` : ''), main: !!q.main }; }

  points() { return this.digs; }
  private buildPoints() { const s = this.s, g = this.g; this.digs = []; const add = (id: string, x: number, z: number, label: string, act: () => void, r = 2.4) => this.digs.push({ id, x, z, y: g.terrain.height(x, z), r, label, act, pri: 1 });
    if (this.val('q.scrap') >= 3 && !g.dungeon) add('hole', -128, 606, 'Climb down into the Forgotten Hollow', () => g.enterDungeon(POI.forgotten), 4); if (this.val('q.scrap') === 2) { const spots: [number, number][] = [[-104, 596], [-138, 622], [-128, 606]]; const n = s.quests.scrap.n; if (n < 3) add('dig' + n, ...spots[n], n < 2 ? 'Dig for scrap' : 'Dig where the ground sounds hollow', () => this.dig(n)); }
    if (this.val('q.road') === 2) add('thief', 100, 336, 'Look behind the cooper’s stack', () => this.play('sera_caught', g.npcs.find(n => n.npc.id === 'sera_npc') ?? null), 4); if (this.val('q.ward') === 1 && !s.flags.wardWindow) add('window', 18, 334, 'Listen at the ward’s cellar grate', () => this.play('ward_window'), 3.4);
    if (this.val('q.goat') === 1) add('goat', -178, 668, 'Approach the extremely calm goat', () => this.play('goat_found'), 3); if (this.val('q.widow') === 1) add('grave', -96, 700, 'Wait by the unmarked grave', () => (g.env.night || s.flags.ghostWait ? this.play('ghost') : this.play('ghost_day')), 3); if (this.val('q.hag') === 1) add('hag', -590, 246, 'Examine the hagstone altar', () => this.play('hag_altar'), 4);
  }
  private dig(n: number) { const g = this.g, p = g.player, s = this.s; if (p.busy) return; p.do('gather', 0.7, 1.1, { ev: [{ t: 0.7, f: () => { g.sfx2('stone'); g.vfx.el('stone', p.pos.x + Math.sin(p.yaw), p.pos.y + 0.2, p.pos.z + Math.cos(p.yaw), 16); if (n < 2) { s.quests.scrap.n++; s.gold += 12; g.hud.loot('+12 gold of scrap iron', '#f0c860'); this.buildPoints(); g.hud.track(); if (n === 0) g.later(0.8, () => { this.run('wave dogs hound,hound -92 584 1'); g.hud.toast('Feral hounds! Lock on, watch for the leap, then evade or parry it.'); }); else g.later(0.6, () => this.play('dig_two')); } else this.play('collapse'); } }] }); }

  /* ---------- Hooks the engine calls ---------- */
  resume() { this.rewind(); this.lastV = resonance(this.s)?.voice.id ?? ''; this.flagCache = ''; this.busy = false; this.queue = []; this.syncNpc(); this.buildPoints(); this.g.hud.track(); if (!this.s.flags.intro) { this.s.flags.intro = true; this.g.later(0.1, () => this.play('intro')); } for (const id in this.s.quests) { const st = this.s.quests[id]; if (!st.done && QUEST[id].stages[st.s]?.retry) this.g.later(2, () => this.onRespawn()); } }
  /** Quest fights restart cleanly after a defeat or a reload. */
  onRespawn() { this.lost(); for (const id in this.s.quests) { const st = this.s.quests[id]; if (st.done) continue; const sg = QUEST[id].stages[st.s]; if (sg?.retry) { st.n = 0; if (sg.retry.to !== undefined) { st.s = sg.retry.to; delete this.s.flags['auto_' + id + st.s]; } this.flagCache = ''; } } if (this.s.flags.corvaneFight) { delete this.s.flags.corvaneFight; delete this.s.flags.corvaneMet2; this.g.hud.toast('Corvane is still waiting outside the Sunken Keep'); this.s.flags.corvaneWait = true; this.syncNpc(); } if (this.s.flags.morrowFight) { delete this.s.flags.morrowFight; this.syncNpc(); } }
  onPlayerDown() { return false; }
  calm() { const q = this.val('q.scrap'); return q < 1 && !this.s.quests.scrap?.done; }
  dungeonGate(p: Poi): string { if (p.id === 'sunkenkeep' && this.val('q.keep') < 1 && !this.val('done.keep')) return 'The keep’s doors are bound shut with old red thread. Not yet.'; return ''; }
  /** Takes the Mantle off its stone. */ private take?: () => void;
  dungeonBoss(p: Poi, R: Room, lv: number) { const g = this.g; if (p.id === 'forgotten') { const D = g.dungeon!, r = D.rooms[D.rooms.length - 2], dead = this.s.flags.wardenDead; if (!dead) { const f = g.spawn('warden', R.x, R.z - 3, 6, { tag: 'warden' }); f.ai.quest = 'warden'; f.tag = 'dboss'; } const q = g.keeper(r); if (!this.s.flags.mantle) { this.take = q.take; g.inter.push({ id: 'mantle', x: q.x, z: q.z, y: 0, r: 3, label: 'Look closer', pri: 3, act: () => { g.inter = g.inter.filter(i => i.id !== 'mantle'); this.play('mantle_find'); } }); } return !dead; }
    if (p.id === 'sunkenkeep' && !this.s.flags.aldricDone) { const f = g.spawn('aldric', R.x, R.z - 4, Math.max(48, lv), { tag: 'aldric' }); f.ai.quest = 'aldric'; f.tag = 'dboss'; return true; } return false; }
  relics() { return SKILLS.filter(k => k.src === 'relic' && !this.s.skills[k.id]); }
  discount() { return this.s.flags.levy === 'fought' || this.s.flags.levy === 'paid' ? 0.9 : 1; }
}
export { ITEM, QUESTS };
