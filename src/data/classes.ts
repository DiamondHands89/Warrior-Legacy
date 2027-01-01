import type { Element } from '../engine/vfx';
import type { WeaponType } from '../engine/rig';

export type Stat = 'mig' | 'vig' | 'fin' | 'arc' | 'spi' | 'res';
export const STATS: { id: Stat; name: string; desc: string }[] = [
  { id: 'mig', name: 'Might', desc: 'Melee damage and guard breaking' },
  { id: 'vig', name: 'Vigour', desc: 'Health and stamina' },
  { id: 'fin', name: 'Finesse', desc: 'Physical ranged damage and critical chance' },
  { id: 'arc', name: 'Arcana', desc: 'Elemental damage' },
  { id: 'spi', name: 'Spirit', desc: 'Ki pool, ki recovery and healing' },
  { id: 'res', name: 'Resolve', desc: 'Defence, poise and blocking' },
];
/** Every bonus in the game (gear, awakenings, the Choir, buffs) is expressed as fractions of these keys. */
export type ModKey = Stat | Element | 'dmg' | 'melee' | 'ranged' | 'support' | 'hp' | 'ki' | 'stam' | 'def' | 'crit' | 'critd' | 'ls' | 'cdr' | 'kregen' | 'sregen' | 'parry' | 'dodge' | 'spd' | 'aspd' | 'poise' | 'gold' | 'xp' | 'ally' | 'surge' | 'break';
export type Mods = Partial<Record<ModKey, number>>;
export const MODNAME: Record<ModKey, string> = { mig: 'Might', vig: 'Vigour', fin: 'Finesse', arc: 'Arcana', spi: 'Spirit', res: 'Resolve', physical: 'Physical damage', fire: 'Fire damage', frost: 'Frost damage', storm: 'Storm damage', stone: 'Stone damage', wind: 'Wind damage', shadow: 'Shadow damage', radiant: 'Radiant damage', venom: 'Venom damage', dmg: 'All damage', melee: 'Melee damage', ranged: 'Ranged damage', support: 'Healing and wards', hp: 'Maximum health', ki: 'Maximum ki', stam: 'Maximum stamina', def: 'Defence', crit: 'Critical chance', critd: 'Critical damage', ls: 'Life steal', cdr: 'Cooldown reduction', kregen: 'Ki recovery', sregen: 'Stamina recovery', parry: 'Parry window', dodge: 'Evade window', spd: 'Move speed', aspd: 'Attack speed', poise: 'Poise', gold: 'Gold found', xp: 'Experience', ally: 'Companion damage', surge: 'Surge gain', break: 'Guard break' };

export interface Awaken { id: string; name: string; desc: string; mods: Mods; aura?: Element }
export interface ClassDef { id: string; name: string; tag: string; desc: string; base: Record<Stat, number>; grow: Record<Stat, number>; weapon: WeaponType; skills: string[]; prof: WeaponType[]; el: Element; color: number; tree: [Awaken, Awaken][]; form: string }
export const AWAKE_LV = [25, 60, 100, 200, 400];
export const awakeCost = (t: number) => [600, 6000, 32000, 140000, 500000][t];
const A = (id: string, name: string, desc: string, mods: Mods, aura?: Element): Awaken => ({ id, name, desc, mods, aura });

export const CLASSES: ClassDef[] = [
  { id: 'vanguard', name: 'Vanguard', tag: 'Sword, shield and stubbornness', color: 0x9a4a34, el: 'radiant', weapon: 'sword', prof: ['sword', 'hammer', 'spear'], skills: ['cleave', 'shieldbash', 'mend'], form: 'Bastion',
    desc: 'You stand in front. Highest health and the widest parry window, with enough radiance to keep a party upright.',
    base: { mig: 14, vig: 18, fin: 7, arc: 6, spi: 10, res: 17 }, grow: { mig: 1.7, vig: 2, fin: 0.8, arc: 0.8, spi: 1.1, res: 2 },
    tree: [
      [A('v1a', 'Oathkeeper', 'Your guard becomes a promise. Parries come easier and blocks cost less.', { res: 0.12, vig: 0.08, parry: 0.3, radiant: 0.1 }, 'radiant'), A('v1b', 'Breaker', 'The best shield is an enemy who cannot lift their arms.', { mig: 0.14, break: 0.3, melee: 0.12 }, 'stone')],
      [A('v2a', 'Lantern Knight', 'Light answers when you stand between harm and someone else.', { radiant: 0.25, support: 0.3, hp: 0.12, spi: 0.12 }, 'radiant'), A('v2b', 'Siege Hand', 'Stone and steel hit harder, and staggered foes stay down.', { stone: 0.25, physical: 0.18, mig: 0.15, poise: 0.3 }, 'stone')],
      [A('v3a', 'Warden of the Gate', 'You stop retreating as a matter of principle.', { def: 0.3, hp: 0.25, ally: 0.2, res: 0.18 }, 'radiant'), A('v3b', 'Iron Reaper', 'Attack as if armour were a suggestion.', { melee: 0.3, crit: 0.08, critd: 0.3, mig: 0.2 }, 'fire')],
      [A('v4a', 'Saint of the Shield', 'Companions fight as though already forgiven.', { radiant: 0.4, support: 0.5, ally: 0.35, hp: 0.25 }, 'radiant'), A('v4b', 'Worldbreaker', 'The ground takes your side.', { stone: 0.4, fire: 0.3, mig: 0.3, break: 0.6 }, 'stone')],
      [A('v5a', 'The Undying Wall', 'Kingdoms end. You are still standing there.', { hp: 0.6, def: 0.5, radiant: 0.5, parry: 0.5 }, 'radiant'), A('v5b', 'Titan-Heir', 'You no longer need the sword. You keep it out of courtesy.', { mig: 0.5, melee: 0.6, critd: 0.6, poise: 1 }, 'stone')],
    ] },
  { id: 'duelist', name: 'Duelist', tag: 'Twin blades, one opening', color: 0x3f7c8a, el: 'wind', weapon: 'daggers', prof: ['daggers', 'sword', 'spear'], skills: ['lunge', 'galestep', 'spit'], form: 'Zephyr',
    desc: 'Speed, critical strikes and the longest evade window. You win by not being where the axe lands.',
    base: { mig: 13, vig: 13, fin: 18, arc: 8, spi: 10, res: 10 }, grow: { mig: 1.5, vig: 1.7, fin: 2.2, arc: 0.6, spi: 0.8, res: 1.6 },
    tree: [
      [A('d1a', 'Swallow', 'You learn to turn in the air.', { spd: 0.08, dodge: 0.3, wind: 0.12, fin: 0.1 }, 'wind'), A('d1b', 'Adder', 'You learn where the soft places are.', { venom: 0.18, crit: 0.06, melee: 0.1 }, 'venom')],
      [A('d2a', 'Gale Dancer', 'Your steps leave cuts behind.', { wind: 0.28, aspd: 0.12, sregen: 0.3, fin: 0.12 }, 'wind'), A('d2b', 'Nightglass', 'Critical hits land deeper and quieter.', { shadow: 0.22, critd: 0.4, crit: 0.05 }, 'shadow')],
      [A('d3a', 'Raincutter', 'The storm teaches timing.', { storm: 0.3, wind: 0.2, cdr: 0.12, spd: 0.08 }, 'storm'), A('d3b', 'Widow’s Hand', 'Poison becomes a signature.', { venom: 0.4, melee: 0.2, ls: 0.03 }, 'venom')],
      [A('d4a', 'Nine-Step Phantom', 'They strike your outline.', { dodge: 0.6, aspd: 0.2, wind: 0.4, fin: 0.25 }, 'wind'), A('d4b', 'Red Whisper', 'Nobody hears the second blade.', { crit: 0.12, critd: 0.7, shadow: 0.35 }, 'shadow')],
      [A('d5a', 'The Unanswered', 'You have finished before it began.', { aspd: 0.35, wind: 0.6, storm: 0.4, dodge: 0.8 }, 'storm'), A('d5b', 'Last Breath', 'You are the reason they lock the door.', { critd: 1.2, venom: 0.6, shadow: 0.5, ls: 0.05 }, 'shadow')],
    ] },
  { id: 'fist', name: 'Ki Fist', tag: 'Bare hands, bright spirit', color: 0xc9822f, el: 'storm', weapon: 'gauntlets', prof: ['gauntlets', 'hammer', 'staff'], skills: ['stormfist', 'gust', 'flamewave'], form: 'Ascendant',
    desc: 'Rushing combos that mix fists with raw elemental ki. Builds Surge fastest, and transforms most often.',
    base: { mig: 15, vig: 14, fin: 10, arc: 12, spi: 12, res: 9 }, grow: { mig: 1.8, vig: 1.9, fin: 0.6, arc: 1.3, spi: 1.1, res: 1.7 },
    tree: [
      [A('f1a', 'Ember Fist', 'Anger, warmed to a working temperature.', { fire: 0.18, mig: 0.1, aspd: 0.06 }, 'fire'), A('f1b', 'Thunder Palm', 'Stillness, and then not.', { storm: 0.18, arc: 0.1, surge: 0.2 }, 'storm')],
      [A('f2a', 'Kiln Heart', 'Your blood runs like poured metal.', { fire: 0.3, hp: 0.12, melee: 0.15 }, 'fire'), A('f2b', 'Bellringer', 'Every blow rings on after it lands.', { storm: 0.3, cdr: 0.1, kregen: 0.3 }, 'storm')],
      [A('f3a', 'Mountain Stance', 'You borrow weight from the hills.', { stone: 0.35, def: 0.2, poise: 0.5, mig: 0.15 }, 'stone'), A('f3b', 'Open Sky Stance', 'You borrow nothing at all.', { wind: 0.35, spd: 0.12, dodge: 0.3, surge: 0.3 }, 'wind')],
      [A('f4a', 'Sunbreaker', 'Dawn, delivered by hand.', { fire: 0.45, radiant: 0.35, mig: 0.25, critd: 0.4 }, 'fire'), A('f4b', 'Heaven’s Drum', 'The sky keeps your tempo.', { storm: 0.5, aspd: 0.25, arc: 0.25, kregen: 0.5 }, 'storm')],
      [A('f5a', 'The Burning Hour', 'Stay in this form and the world stays noon.', { fire: 0.8, melee: 0.5, surge: 0.8, hp: 0.3 }, 'fire'), A('f5b', 'Limitless', 'The voices in the Mantle go quiet, impressed.', { dmg: 0.45, storm: 0.6, surge: 1, cdr: 0.2 }, 'storm')],
    ] },
  { id: 'strider', name: 'Windstrider', tag: 'Bow, distance and patience', color: 0x5c7a3c, el: 'physical', weapon: 'bow', prof: ['bow', 'daggers', 'spear'], skills: ['volley', 'windblades', 'spit'], form: 'Longeye',
    desc: 'The strongest physical ranged fighter. Kite, pierce and rain arrows; leave the shoving to your friends.',
    base: { mig: 9, vig: 12, fin: 19, arc: 11, spi: 12, res: 9 }, grow: { mig: 1, vig: 1.4, fin: 2.4, arc: 1.2, spi: 1.3, res: 1.1 },
    tree: [
      [A('s1a', 'Fletcher', 'You make each arrow yourself, and it shows.', { ranged: 0.14, physical: 0.12, fin: 0.08 }, 'physical'), A('s1b', 'Fenwalker', 'You make each arrow yourself, and then you dip it.', { venom: 0.2, ranged: 0.08, spd: 0.06 }, 'venom')],
      [A('s2a', 'Hawkmark', 'The first shot tells you everything about the second.', { crit: 0.1, critd: 0.25, fin: 0.14 }, 'physical'), A('s2b', 'Rimeshot', 'Cold arrows fly truer.', { frost: 0.3, ranged: 0.12, arc: 0.12 }, 'frost')],
      [A('s3a', 'Skirmisher', 'Fight on the move until moving is the fight.', { spd: 0.15, sregen: 0.5, wind: 0.3, aspd: 0.12 }, 'wind'), A('s3b', 'Kingfisher', 'One shot. Wait for it.', { ranged: 0.3, critd: 0.6 }, 'physical')],
      [A('s4a', 'Stormfletched', 'Lightning travels in straight lines when it trusts someone.', { storm: 0.45, wind: 0.35, aspd: 0.2 }, 'storm'), A('s4b', 'The Long Winter', 'Your quarry slows. You do not.', { frost: 0.5, ranged: 0.3, cdr: 0.12 }, 'frost')],
      [A('s5a', 'Horizon', 'If you can see it, it has already been hit.', { ranged: 0.7, crit: 0.15, physical: 0.4, fin: 0.3 }, 'physical'), A('s5b', 'Constellation', 'You have learned to loose starlight.', { radiant: 0.6, storm: 0.5, ranged: 0.5, cdr: 0.2 }, 'radiant')],
    ] },
  { id: 'caller', name: 'Emberwright', tag: 'Staff, element and appetite', color: 0x7a4a9a, el: 'fire', weapon: 'staff', prof: ['staff', 'scythe', 'gauntlets'], skills: ['ember', 'icelance', 'spark'], form: 'Conflux',
    desc: 'Highest elemental damage and the deepest ki pool. Fragile, dramatic, usually on fire.',
    base: { mig: 7, vig: 10, fin: 9, arc: 20, spi: 18, res: 8 }, grow: { mig: 0.7, vig: 1.2, fin: 0.9, arc: 2.6, spi: 2, res: 1 },
    tree: [
      [A('c1a', 'Pyrist', 'You stop asking fire and start telling it.', { fire: 0.2, arc: 0.08 }, 'fire'), A('c1b', 'Tidewitch', 'Slow is a kind of strong.', { frost: 0.2, spi: 0.1, def: 0.06 }, 'frost')],
      [A('c2a', 'Stormcaller', 'The clouds learn your name.', { storm: 0.28, kregen: 0.25, arc: 0.12 }, 'storm'), A('c2b', 'Rootspeaker', 'The ground learned it long ago.', { stone: 0.28, venom: 0.24, hp: 0.12 }, 'venom')],
      [A('c3a', 'Trine Adept', 'Fire, frost, storm: one thought, three verbs.', { fire: 0.25, frost: 0.25, storm: 0.25, cdr: 0.1 }, 'fire'), A('c3b', 'Lampbearer', 'Power that gives something back.', { radiant: 0.35, support: 0.4, spi: 0.2, ally: 0.2 }, 'radiant')],
      [A('c4a', 'Archon of Cinders', 'You leave weather behind you.', { fire: 0.55, arc: 0.3, critd: 0.4 }, 'fire'), A('c4b', 'Archon of Hush', 'You leave silence behind you.', { frost: 0.5, shadow: 0.4, cdr: 0.18, ki: 0.3 }, 'frost')],
      [A('c5a', 'The Ninefold Voice', 'Every element answers, at once, in your accent.', { arc: 0.5, dmg: 0.4, ki: 0.5, kregen: 0.6 }, 'storm'), A('c5b', 'Starless', 'You have learned what the stars were hiding.', { shadow: 0.9, arc: 0.4, ls: 0.05, cdr: 0.2 }, 'shadow')],
    ] },
  { id: 'reaver', name: 'Hollow Reaver', tag: 'Scythe, shadow and debt', color: 0x5a2f4a, el: 'shadow', weapon: 'scythe', prof: ['scythe', 'greatsword', 'daggers'], skills: ['reap', 'hexbolt', 'shadowstep'], form: 'Eclipse',
    desc: 'Trade health for power and take it back with interest. The Choir likes you more than it should.',
    base: { mig: 16, vig: 14, fin: 9, arc: 14, spi: 10, res: 9 }, grow: { mig: 1.9, vig: 1.6, fin: 1, arc: 1.6, spi: 1.1, res: 1.2 },
    tree: [
      [A('r1a', 'Debt Collector', 'What they lose, you keep.', { ls: 0.03, shadow: 0.14, vig: 0.08 }, 'shadow'), A('r1b', 'Gravehand', 'Heavy tools, heavy work.', { mig: 0.14, melee: 0.12, poise: 0.2 }, 'stone')],
      [A('r2a', 'Hexblade', 'The curse and the cut arrive together.', { shadow: 0.28, arc: 0.14, cdr: 0.08 }, 'shadow'), A('r2b', 'Red Harvester', 'Blood is only a crop.', { physical: 0.28, crit: 0.07, ls: 0.02 }, 'fire')],
      [A('r3a', 'Pale Rider', 'Cold comes with you into rooms.', { frost: 0.32, shadow: 0.2, spd: 0.08 }, 'frost'), A('r3b', 'Unburied', 'You have been killed before. It did not take.', { hp: 0.35, def: 0.15, ls: 0.03 }, 'shadow')],
      [A('r4a', 'Night’s Regent', 'The dark bows. You let it.', { shadow: 0.55, critd: 0.5, arc: 0.25 }, 'shadow'), A('r4b', 'Slaughterhand', 'You stop counting. The scythe does not.', { melee: 0.45, aspd: 0.18, mig: 0.3 }, 'fire')],
      [A('r5a', 'The Hollow Crown', 'The hunger wears you well.', { shadow: 0.9, dmg: 0.3, ls: 0.06, surge: 0.5 }, 'shadow'), A('r5b', 'Mercy’s End', 'At the last, you choose who is owed.', { radiant: 0.6, melee: 0.6, hp: 0.4, critd: 0.6 }, 'radiant')],
    ] },
];
export const CLASS = Object.fromEntries(CLASSES.map(c => [c.id, c])) as Record<string, ClassDef>;
