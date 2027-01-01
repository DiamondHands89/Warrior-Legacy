import type { Rule } from '../arena/arena';
import { Hall, Line, canLine, canPane, letters, unpack, type Code, type Note, type Wire } from '../arena/net';
import { MODES, type Card, type Mode } from '../arena/rules';
import { openClan } from '../arena/clan';
import { Room, type Why } from '../arena/room';
import { esc } from '../engine/util';

/** How far two people have got with finding each other. */
type Step = '' | 'making' | 'inviting' | 'joining' | 'paste' | 'asked' | 'answering' | 'answered';
const kind = (m: Mode, even: boolean) => `${even ? 'balanced' : 'unbalanced'} ${MODES.find(q => q.id === m)!.n.toLowerCase()}`, a = (t: string) => (/^[aeiou]/.test(t) ? 'an ' : 'a ') + t;
const WHY: Record<Why, (n: string) => string> = {
  left: n => `${n} has left.`, gone: n => `The connection to ${n} is gone.`, silent: n => `${n} has not been heard from for too long.`, full: () => 'That fight already has everybody it needs.', old: () => 'One of you is playing an older version of the game. Reload the page on both sides and try again.',
  blocked: () => 'No connection came about. Some mobile networks do not let two devices talk to each other directly. It usually works when both are on the same Wi-Fi.'
};
/** An address that others can open, or nothing when the game runs inside some other page. */
const home = () => { try { return /^https?:$/.test(location.protocol) && window.top === window ? location.origin + location.pathname : ''; } catch { return ''; } };
export const linkFor = (kind: 'j' | 'r', code: string) => { const h = home(); return h ? `${h}#${kind}=${code}` : code; };

/** Finding somebody to fight with: inviting and answering, and staying together until one of you leaves. */
export class Meet {
  step: Step = ''; room: Room | null = null; err = ''; /** What has been typed into the field for a code. */ text = ''; private code = ''; private note: Note | null = null; private theirs: Code | null = null; private who = ''; private many = 0;
  private line: Line | null = null; private hall: Hall | null = null; private t: ReturnType<typeof setInterval> | undefined; /** Called every other second, for what changes all the time. */ pulse: () => void = () => {}; private found = new Map<string, { n: Note; at: number }>(); private deaf: () => void = () => {};
  private at = 0; /** Shows the page again. */ draw: () => void = () => {}; /** Everybody takes their places. */ start: Room['start'] = () => {};
  /** Somebody is here. */
  get on() { return !!this.room?.peers.some(p => p.card); }
  /** Names of the others. */
  get names() { return (this.room?.peers ?? []).filter(p => p.card).map(p => p.card!.hero.name); }

  /** Keeps an eye out for other windows on this device while the page is open. */
  look(on: boolean) {
    clearInterval(this.t); if (!on) return; if (!canPane()) { this.t = setInterval(() => this.pulse(), 2000); return; } this.hall ??= new Hall(); const seek = () => { this.pulse(); if (this.on || this.room?.host) return; let n = this.found.size; for (const [k, q] of this.found) if (Date.now() - q.at > 5200) this.found.delete(k); if (n !== this.found.size) this.draw(); this.hall!.seek((id, q) => { const had = JSON.stringify(this.found.get(id)?.n); this.found.set(id, { n: q, at: Date.now() }); if (had !== JSON.stringify(q)) this.draw(); }); }; this.t = setInterval(seek, 2000); seek();
  }
  private open(host: boolean, rule: Rule, card: Card) {
    this.room?.close(); this.many = 0; const R = (this.room = new Room(host, rule, card)); R.clan = openClan(); R.start = (...q) => this.start(...q);
    R.change = () => { const n = R.peers.filter(p => p.card).length, more = n > this.many; this.many = n; if (this.on) { if (more) this.who = this.names[n - 1]; if (this.step && (more || !R.host)) { this.step = ''; this.err = ''; this.drop(); } } else if (R.gone) { this.err = WHY[R.gone](this.who || 'Your opponent'); this.leave(); } this.draw(); };
  }
  /** Lets go of an invitation nobody has used. */
  private drop() { this.deaf(); this.deaf = () => {}; this.hall?.wait(null); const L = this.line; this.line = null; if (L && !L.open) { L.down = () => {}; L.close(); } }
  private fail(why: string) { this.err = WHY[(why in WHY ? why : 'gone') as Why](this.who || this.note?.name || 'The other side'); this.drop(); if (!this.on) { this.room?.close(); this.room = null; } this.step = ''; this.draw(); }

  async invite(rule: Rule, card: Card) {
    this.err = this.text = this.code = ''; this.drop(); if (!this.on) this.open(true, rule, card); const R = this.room!, note: Note = { name: card.hero.name, mode: MODES.findIndex(m => m.id === rule.mode), even: rule.even }; this.step = 'making'; this.hall?.wait(note, w => R.admit(w)); this.draw(); if (!canLine()) { this.step = 'inviting'; this.draw(); return; }
    try { const L = (this.line = new Line()); L.up = () => { this.line = null; R.admit(L); }; L.down = w => { if (this.line === L) this.fail(w); }; const c = await L.invite(note); if (this.line !== L) return; this.code = c; this.step = 'inviting'; this.deaf = letters(q => this.answer(q)); } catch { this.fail('blocked'); return; } this.draw();
  }
  /** An answer has come back. */
  answer(text: string) {
    const c = unpack(text); this.text = text; if (!c || c.kind !== 1) { this.err = !c ? 'That is not an answer, or a part of it is missing.' : 'That is an invitation. What you need here is the answer to yours.'; this.draw(); return; } if (!this.line) return; this.err = ''; this.who = c.note.name; this.trying(); this.line.accept(c).catch(() => this.fail('blocked'));
  }
  /** It either works within a second, or somebody is not looking at their page yet. */
  private trying() { this.step = 'joining'; const at = (this.at = Date.now()); this.draw(); setTimeout(() => { if (this.at === at && this.step === 'joining') this.draw(); }, 6500); }
  /** Somebody has been invited: from a link, or from a code they were sent. */
  asked(text: string) {
    const c = unpack(text); this.text = text; if (!c || c.kind !== 0) { this.err = !c ? 'That is not an invitation, or a part of it is missing.' : 'That is an answer. It belongs on the device the invitation came from.'; this.step = 'paste'; this.draw(); return; } this.err = this.text = ''; this.theirs = c; this.note = c.note; this.who = c.note.name; this.step = 'asked'; this.draw();
  }
  private ruleOf(n: Note): Rule { return { mode: MODES[n.mode]?.id ?? 'duel', even: n.even, place: 'any', need: 2, secs: 120 }; }
  async accept(card: Card) {
    const c = this.theirs; if (!c) return; if (!canLine()) { this.fail('blocked'); return; } this.drop(); this.open(false, this.ruleOf(c.note), card); this.step = 'answering'; this.draw();
    try { const L = (this.line = new Line()); this.room!.enter(L); const q = await L.answer(c, { name: card.hero.name, mode: c.note.mode, even: c.note.even }); if (this.line !== L) return; this.code = q; this.step = 'answered'; } catch { this.fail('blocked'); return; } this.draw();
  }
  /** Goes over to another window on the same device. */
  near(id: string, card: Card) { const q = this.found.get(id); if (!q || !this.hall) return; this.err = ''; this.who = q.n.name; this.drop(); this.open(false, this.ruleOf(q.n), card); this.trying(); const w: Wire = this.hall.join(id), R = this.room!; R.enter(w); setTimeout(() => { if (this.room === R && !this.on) this.fail('gone'); }, 4000); }
  /** Away from the page about finding each other. Whoever is here already stays. */
  back() { if (this.on) { this.drop(); this.step = ''; } else this.leave(); this.err = ''; this.draw(); }
  /** Back to being alone. */
  leave() { this.drop(); this.room?.close(); this.room = null; this.step = ''; this.found.clear(); this.code = this.text = ''; }
  close() { this.look(false); this.leave(); this.hall?.close(); this.hall = null; this.draw = () => {}; }

  /* ---------- What it looks like ---------- */
  /** The part of the page about the opponent, while there is none. */
  idle(raid = false) {
    const near = [...this.found].map(([id, q]) => `<button class="pl" data-do="near:${id}">${esc(q.n.name)} is waiting, ${kind(MODES[q.n.mode]?.id ?? 'duel', q.n.even)}</button>`).join('');
    return `<p class="dim">${raid ? 'Everybody plays on a device of their own.' : 'Each of you plays on a device of your own.'} Your devices talk to each other directly.${raid ? ' Whoever invites the others decides which raid it is. Invite one person after the other, up to three.' : ''}</p><div class="row"><button class="pl" data-do="invite">Invite somebody</button><button class="pl" data-do="paste">I have an invitation</button></div>${near ? `<h4>In another window on this device</h4><div class="row">${near}</div>` : ''}${this.err ? `<p class="err" role="alert">${esc(this.err)}</p>` : ''}`;
  }
  /** Asks one more person along. */
  more(left: number) { return left > 0 ? `<div class="row"><button class="pl" data-do="invite">Invite somebody else</button></div>${this.err ? `<p class="err" role="alert">${esc(this.err)}</p>` : ''}` : ''; }
  private box(k: 'j' | 'r') { const c = linkFor(k, this.code); return `<div class="code"><input readonly value="${esc(c)}" aria-label="${k === 'j' ? 'Invitation' : 'Answer'}" id="out">${'share' in navigator ? '<button class="go" data-do="share">Share</button>' : ''}<button ${'share' in navigator ? '' : 'class="go"'} data-do="copy">Copy</button></div>`; }
  /** The page of its own that finding each other takes. */
  page() {
    const S = this.step, w = esc(this.who || 'them'), err = this.err ? `<p class="err" role="alert">${esc(this.err)}</p>` : '', back = '<button class="bk2" data-do="away">‹ Back</button>', field = (label: string, act: string, b: string) => `<div class="code"><input id="in" value="${esc(this.text)}" placeholder="${label}" aria-label="${label}" autocomplete="off" autocapitalize="off" spellcheck="false"><button data-do="${act}">${b}</button></div>`;
    if (S === 'paste') return `${back}<h2>I have an invitation</h2><p>Paste the link or the code that somebody sent you.</p>${field('Invitation', 'read', 'Open')}${err}`;
    if (S === 'asked') { const n = this.note!; return `${back}<h2>${w} invites you</h2><p>To ${a(kind(MODES[n.mode]?.id ?? 'duel', n.even))}. You pick your hero and skills once you are connected.</p><button class="go" data-do="accept">Accept</button>`; }
    if (S === 'answered') return `${back}<h2>Answer ${w}</h2><ol class="steps"><li><b>Send this back to ${w}.</b>${this.box('r')}</li><li><b>Come back to this page and wait.</b> You are connected as soon as they have opened it.</li></ol>${err}`;
    if (S === 'joining') return `${back}<h2>Connecting to ${w}</h2><p class="wait">${Date.now() - this.at < 6000 ? 'This takes a few seconds.' : 'Still trying.'}</p>${Date.now() - this.at < 6000 ? '' : `<p>${w} needs to have the game open and in front of them. If they are still in the app they sent the answer with, their page is asleep.</p>`}`;
    if (S === 'inviting') return `${back}<h2>Invite somebody</h2>${this.code ? `<ol class="steps"><li><b>Send them this invitation.</b> It works for one person.${this.box('j')}</li><li><b>They send you an answer.</b> If it is a link, open it on this device. Otherwise paste it here.${field('Their answer', 'answer', 'Connect')}</li></ol>${err}<p class="dim">Keep this page open until they are here.</p>` : `<p>This browser does not let two devices talk to each other directly.</p>`}${canPane() ? '<p class="dim">For a try on your own: open the game in a second window, go to the Arena there and choose “Another player”.</p>' : ''}`;
    return `${back}<h2>${S === 'making' ? 'Invite somebody' : 'Answer ' + w}</h2><p class="wait">Writing it out. This takes a moment.</p>`;
  }
  /** Gives the invitation or the answer to the person at the other end, by whatever means this device has. */
  async pass(share: boolean, said: (t: string) => void) {
    const mine = this.step === 'inviting', t = linkFor(mine ? 'j' : 'r', this.code), n = this.note, text = mine ? (this.room?.rule.mode === 'raid' ? 'Come and raid with me in Warrior Legacy.' : 'Come and fight me in Warrior Legacy.') : `My answer to your invitation${n ? `, ${n.name}` : ''}. Open it on the device you invited me from.`; if (share && navigator.share) { try { await navigator.share(t.startsWith('http') ? { title: 'Warrior Legacy', text, url: t } : { title: 'Warrior Legacy', text: t }); } catch { /* they thought better of it */ } return; }
    try { await navigator.clipboard.writeText(t); said('Copied'); } catch { const i = document.getElementById('out') as HTMLInputElement | null; i?.focus(); i?.select(); said(document.execCommand?.('copy') ? 'Copied' : 'Select the text and copy it'); }
  }
}
