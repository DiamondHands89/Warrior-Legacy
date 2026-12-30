import { COMP, type Companion } from '../data/people';

/** Blades for hire. They stand in for companions nobody has met yet, exist only in the arena, and keep their opinions about the Loom to themselves. */
export const HIRED: Companion[] = [
  { id: 'hire_latch', name: 'Latch', tag: 'Stands in doorways, professionally', role: 'tank', look: { cloth: 0x6a4030, cloth2: 0x2c2826, armor: 3, metal: 0x9a9489, sleeve: 0, skin: 0x7a4a30, hair: 0x14100f, hairStyle: 'rows', tex: 'coily', beard: 'boxed', mus: 1.25, soft: 0.25, curve: 0.6, bulk: 1.22, scale: 1.05, face: 'square', eyes: 'hooded', nose: 'broad', brows: 'thick' }, weapon: { type: 'sword', tier: 1, shield: 0x6a4030 }, skills: ['shieldbash', 'stonewall'], hp: 1.35, dmg: 0.85, spd: 5.4 },
  { id: 'hire_wick', name: 'Wick', tag: 'Paid by the arrow, and counts', role: 'ranged', look: { cloth: 0x4a5a3a, cloth2: 0x3a3026, armor: 1, sleeve: 0, skin: 0xe0b48c, hair: 0xb4623a, hairStyle: 'braid', tex: 'wavy', fem: true, mus: 0.75, curve: 0.9, face: 'heart', eyes: 'sharp', marks: 'freckles' }, weapon: { type: 'bow', tier: 1 }, skills: ['volley', 'pierce'], hp: 0.85, dmg: 1.05, spd: 6.2 },
  { id: 'hire_dunne', name: 'Dunne', tag: 'Left her order over a disagreement about money', role: 'healer', look: { cloth: 0xb9ab8e, cloth2: 0x6a3030, robe: true, armor: 1, skin: 0x9a6a48, hair: 0x5a5650, hairStyle: 'bun', tex: 'curly', fem: true, mus: 0.6, soft: 0.5, curve: 1.1, face: 'round', eyes: 'gentle', lips: 'full' }, weapon: { type: 'staff', tier: 1, tint: 0xffe08a }, skills: ['mend', 'smite'], hp: 0.95, dmg: 0.75, spd: 5.6 },
  { id: 'hire_thimble', name: 'Thimble', tag: 'Won’t say what the daggers are called', role: 'striker', look: { cloth: 0x3a3450, cloth2: 0x26202c, armor: 1, sleeve: 0, skin: 0xf0cda8, hair: 0xd9cdb4, hairStyle: 'under', tex: 'straight', mus: 0.85, bulk: 0.92, scale: 0.95, face: 'diamond', eyes: 'narrow', beard: 'none' }, weapon: { type: 'daggers', tier: 1 }, skills: ['lunge', 'viper'], hp: 0.95, dmg: 1.1, spd: 6.8 },
  { id: 'hire_grist', name: 'Grist', tag: 'Two hands, one idea', role: 'striker', look: { cloth: 0x5a2a24, cloth2: 0x2a2422, armor: 2, metal: 0x77716a, sleeve: 0, skin: 0x5c3826, hair: 0x120e0d, hairStyle: 'longlocs', tex: 'coily', fem: true, mus: 1.35, curve: 0.95, bulk: 1.12, scale: 1.04, face: 'oval', eyes: 'almond', lips: 'full' }, weapon: { type: 'greatsword', tier: 1 }, skills: ['cleave', 'whirl'], hp: 1.1, dmg: 1.1, spd: 5.9 },
  { id: 'hire_kettle', name: 'Kettle', tag: 'Retired twice, and didn’t care for it', role: 'tank', look: { cloth: 0x4a5058, cloth2: 0x3a342c, armor: 2, metal: 0x8a8378, sleeve: 1, skin: 0xd8a884, hair: 0xd8d4cc, hairStyle: 'thin', tex: 'straight', beard: 'long', mus: 1.05, soft: 0.7, curve: 0.5, bulk: 1.25, face: 'round', eyes: 'gentle', nose: 'button', brows: 'thick' }, weapon: { type: 'hammer', tier: 1 }, skills: ['fissure', 'shieldbash'], hp: 1.4, dmg: 0.8, spd: 5.2 }
].map((c): Companion => ({ joins: 1, steps: [], likes: '', hates: '', romance: false, lean: [0, 0, 0, 0], ...c, barks: BARKS(c.id) }) as Companion);

function BARKS(id: string): Companion['barks'] {
  return ({
    hire_latch: { fight: ['Door’s shut.', 'You’ll want to go round. You can’t.'], idle: ['Nice ring. Drains well.'], down: 'Someone else… mind the door.' },
    hire_wick: { fight: ['That’s one. I’m writing these down.', 'Hold still, it’s cheaper.'], idle: ['Do we get the arrows back?'], down: 'That’s coming out of… somebody’s fee.' },
    hire_dunne: { fight: ['This one is on credit.', 'Bless you. Duck.'], idle: ['I pray better when I’m paid.'], down: 'I’ll be needing one of my own.' },
    hire_thimble: { fight: ['Boo.', 'Other side.'], idle: ['Everybody asks about the names.'], down: 'You saw nothing.' },
    hire_grist: { fight: ['Big one coming.', 'Same again!'], idle: ['I did have a second idea. I didn’t like it.'], down: 'Wrong… idea.' },
    hire_kettle: { fight: ['Back in my day you’d be down by now.', 'Mind my knee.'], idle: ['This is still better than gardening.'], down: 'Third time… might stick.' }
  } as Record<string, Companion['barks']>)[id];
}
for (const c of HIRED) COMP[c.id] = c;
export const hired = (id: string) => id.startsWith('hire_');
