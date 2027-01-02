/**
 * Who speaks with which recording. The files lie in `public/voice/`, one for each line: a folder for the speaker, and a name that is worked out from the words.
 * Change the words and the old recording no longer fits, so it is never played. See docs/VOICES.md for how to make new ones and how to put your own in their place.
 */
/** The voices a hero can have. Any of them goes with any figure. */
export const HEROES = [
  { id: 'hero1', n: 'Level', d: 'Calm and clear' }, { id: 'hero2', n: 'Bright', d: 'Quick and warm' }, { id: 'hero3', n: 'Soft', d: 'Gentle, close by' }, { id: 'hero4', n: 'Low', d: 'Older, unhurried' },
  { id: 'hero5', n: 'Plain', d: 'Even, from the country' }, { id: 'hero6', n: 'Easy', d: 'Friendly and relaxed' }, { id: 'hero7', n: 'Lively', d: 'Young, a little cheeky' }, { id: 'hero8', n: 'Deep', d: 'Slow and heavy' },
] as const;
export const heroVoice = (h: { voice?: string; fem?: boolean }) => (h.voice === 'none' || HEROES.some(q => q.id === h.voice) ? h.voice! : h.fem ? 'hero1' : 'hero5');
/** What is heard when a voice is being chosen. */
export const SAMPLE = 'I’m nobody in particular. I was found in a field. What’s your excuse?';
/** The same person under another name. */
const SAME: Record<string, string> = { gentle2: 'gentle', gatecorv: 'corvane', ks0: 'harl', self: 'you' };
export const speaker = (who: string) => SAME[who] ?? who.replace(/_npc$/, '').replace(/^(foe|bak|hid|par)_/, '');
/** What is said aloud of a line: no stars, no brackets, and nobody can say a name that somebody has just made up. */
export const spoken = (t: string) => { let q = t.replace(/\*/g, '').replace(/\s*\([^)]*\)/g, '').replace(/,? ?\{\w+\}(?=[.?!,])/g, '').replace(/\{\w+\},? ?/g, '').replace(/^[\s,.]+(?=[A-Z])/, '').trim(); if (q.length > 12 && q === q.toUpperCase()) q = q.toLowerCase().replace(/(^|[.!?…] +)(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\bi\b/g, 'I'); q = q.replace(/(^|[.!?] )(\p{Ll})/gu, (_, a, b) => a + b.toUpperCase()); return /\p{L}{2}/u.test(q) ? q : ''; };
/** What the hero says aloud when they choose an answer: only what stands in quotation marks. Everything else is something they do. */
export const aloud = (t: string) => [...t.matchAll(/“([^”]*)”/g)].map(m => m[1]).join(' ').trim();
/** A short name for a line. The same words always give the same one. */
export const lineKey = (t: string) => { let a = 0x811c9dc5, b = 0x1b873593; for (const c of spoken(t)) { const n = c.codePointAt(0)!; a = Math.imul(a ^ n, 0x01000193); b = Math.imul(b ^ n, 0x5bd1e995) ^ (b >>> 13); } return ((a >>> 0).toString(36) + (b >>> 0).toString(36)).slice(0, 9); };
