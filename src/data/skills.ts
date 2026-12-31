import type { Element } from '../game/vfx';
import type { Mods } from './classes';

export type Behaviour = 'bolt' | 'beam' | 'nova' | 'rain' | 'strike' | 'chain' | 'wave' | 'dash' | 'leap' | 'spin' | 'flurry' | 'cleave' | 'upper' | 'orbit' | 'vortex' | 'zone' | 'buff' | 'blink' | 'counter' | 'totem';
export interface Skill { id: string; name: string; el: Element; type: 'melee' | 'ranged' | 'support'; b: Behaviour; lv: number; cost: number; cd: number; m: number; p: Record<string, any>; desc: string; src: 'path' | 'tome' | 'relic'; price: number }
export const SKILLS: Skill[] = [];
const S = (id: string, name: string, el: Element, type: Skill['type'], b: Behaviour, lv: number, cost: number, cd: number, m: number, p: Record<string, any>, desc: string, src: Skill['src'] = 'path') => SKILLS.push({ id, name, el, type, b, lv, cost, cd, m, p, desc, src, price: Math.round((180 + lv * 46) / 10) * 10 });

/* m is damage as a multiple of attack power, per hit. */
// ---- Physical
S('cleave', 'Harvest Cleave', 'physical', 'melee', 'cleave', 1, 12, 3.5, 2.1, { r: 3.4, arc: 2.6 }, 'One wide, honest swing, the way you were taught to bring in barley. It does not care what is standing in the field.');
S('lunge', 'Gap in the Shield Wall', 'physical', 'melee', 'dash', 1, 14, 5, 1.9, { d: 7 }, 'Cross the distance in a blink and arrive point first. Passes through everything on the way.');
S('fang', 'Rising Fang', 'physical', 'melee', 'upper', 12, 16, 6, 2.3, { r: 2.8, lift: 7 }, 'A scooping upward cut that throws lighter foes into the air, where they cannot block.');
S('whirl', 'Millstone', 'physical', 'melee', 'spin', 20, 24, 9, 0.75, { r: 3.4, dur: 1.3, ticks: 6 }, 'Turn until everything near you has been ground down. You may keep moving while you spin.');
S('volley', 'Three-Finger Volley', 'physical', 'ranged', 'bolt', 1, 13, 4, 0.95, { n: 3, spread: 0.22, sp: 34, shape: 'arrow' }, 'Three shafts loosed from one draw, fanning out to punish a crowd.');
S('pierce', 'Kingpiercer', 'physical', 'ranged', 'bolt', 30, 22, 8, 3.1, { n: 1, sp: 52, pierce: true, shape: 'spear', size: 1.4 }, 'A single heavy shot said to have ended two dynasties. It does not stop at the first body.');
S('arrowrain', 'The Sky Is Also a Quiver', 'physical', 'ranged', 'rain', 60, 34, 14, 0.7, { r: 5, n: 18, dur: 2, shape: 'arrow' }, 'Loose upward and let the ground collect the debt. Arrows hammer a wide circle for two seconds.');
S('hundred', 'Hundred Quiet Cuts', 'physical', 'melee', 'flurry', 90, 32, 12, 0.55, { n: 12, r: 3.2, arc: 1.8, dur: 1.1 }, 'Twelve strikes in the space of a breath. The sound arrives afterwards.');
S('riposte', "Beggar's Answer", 'physical', 'melee', 'counter', 40, 18, 10, 4.2, { dur: 1.2, r: 3.2 }, 'Drop your guard on purpose. Whoever takes the invitation is struck for enormous damage and staggered.', 'tome');
// ---- Fire
S('ember', 'Ember Bolt', 'fire', 'ranged', 'bolt', 1, 12, 2.6, 1.7, { n: 1, sp: 27, r: 1.8, shape: 'orb' }, 'A fist-sized coal thrown hard. It bursts on impact and leaves a burn behind.');
S('flamewave', 'Kiln Breath', 'fire', 'melee', 'cleave', 8, 18, 6, 2.2, { r: 5, arc: 1.5, cone: true }, 'Open the kiln door in front of you. A short, furious cone of fire that sets everything alight.');
S('phoenix', 'Phoenix Heel', 'fire', 'melee', 'leap', 45, 26, 10, 3, { d: 8, r: 4.2 }, 'Leap, hang for one heartbeat wreathed in flame, and come down like a falling chimney.');
S('fireblades', 'Ring of Tongs', 'fire', 'ranged', 'orbit', 75, 30, 16, 0.65, { n: 4, r: 2.8, dur: 8, shape: 'blade' }, 'Four white-hot blades circle you, searing anything that steps inside.');
S('meteor', 'Someone Else’s Star', 'fire', 'ranged', 'rain', 130, 48, 18, 5.5, { r: 5.5, n: 1, dur: 1.1, shape: 'rock', big: 3.4 }, 'Pull one star out of the sky. It was not using it.');
S('firepillar', 'Chimney of the World', 'fire', 'ranged', 'strike', 180, 36, 12, 2.6, { n: 3, r: 2.6, spread: 4, style: 'pillar' }, 'Three pillars of flame erupt beneath your target, one after another.');
S('ashstep', 'Ash Step', 'fire', 'melee', 'blink', 110, 24, 9, 2.8, { n: 1 }, 'Become a drift of ash, blow behind your enemy, and stop being ash with a blade out.', 'tome');
S('inferno', 'The Kiln Unbanked', 'fire', 'ranged', 'beam', 320, 55, 20, 0.85, { len: 18, w: 0.9, dur: 2, ticks: 12 }, 'A sustained lance of white fire. The Ashen Kiln considers its use outdoors to be rude.', 'relic');
// ---- Frost
S('icelance', 'Icicle Lance', 'frost', 'ranged', 'bolt', 1, 12, 2.8, 1.45, { n: 1, sp: 38, pierce: true, shape: 'spear' }, 'A spear of clear ice that passes through one foe and into the next, chilling both.');
S('frostnova', 'Held Breath', 'frost', 'ranged', 'nova', 16, 22, 9, 2, { r: 5.5 }, 'Everything around you stops for a moment, including the air. Heavily chills nearby enemies.');
S('icespikes', 'Winter Comes Up', 'frost', 'ranged', 'wave', 35, 24, 8, 2.3, { len: 12, w: 1.8, style: 'spikes' }, 'A line of ice teeth races along the ground and bites upward.');
S('shatter', 'Lakebreaker', 'frost', 'melee', 'cleave', 55, 24, 8, 3, { r: 3.6, arc: 2.2, over: true }, 'An overhead blow with a frozen lake’s worth of weight behind it. Frozen enemies take half again as much.');
S('shardfan', 'Broken Window', 'frost', 'ranged', 'bolt', 80, 24, 7, 0.62, { n: 9, spread: 0.9, sp: 30, shape: 'shard' }, 'Nine slivers of ice in a wide spray. Brutal at arm’s length.');
S('blizzard', 'The White Hour', 'frost', 'ranged', 'zone', 160, 40, 18, 0.5, { r: 6.5, dur: 6, ticks: 12, storm: true }, 'A storm no wider than a village square settles on your target and refuses to leave.');
S('glacier', 'Glacier Ward', 'frost', 'support', 'buff', 100, 28, 22, 0, { dur: 12, shield: 0.3, mods: { def: 0.25 } }, 'A shell of old blue ice absorbs damage equal to 30% of your health and hardens your guard.', 'tome');
S('coldcomfort', 'Cold Comfort', 'frost', 'support', 'buff', 120, 26, 17, 0, { dur: 8, heal: 0.24, shield: 0.1, party: true }, 'A cold hand on a hot forehead. Restores 24% of health to you and your companions, and leaves a thin coat of ice that soaks up damage equal to 10% of your health.', 'tome');
S('absolute', 'Stillness of the Tidebound', 'frost', 'ranged', 'strike', 440, 58, 24, 6, { n: 1, r: 6, spread: 0, style: 'spikes', h: 7 }, 'The word they used to stop the sea. Spoken at a person, it is worse.', 'relic');
// ---- Storm
S('spark', 'Static Needle', 'storm', 'ranged', 'chain', 1, 13, 3, 1.25, { n: 3, jump: 8 }, 'A thread of lightning that leaps to two more enemies before it remembers the ground.');
S('stormfist', 'Thunderclap Palm', 'storm', 'melee', 'cleave', 10, 16, 5, 2.3, { r: 3, arc: 1.6, blast: true }, 'An open-handed strike that arrives with its own thunder. Shocked foes take more damage from everything.');
S('lightning', 'Struck Bell', 'storm', 'ranged', 'strike', 28, 22, 6.5, 2.6, { n: 1, r: 2.4, spread: 0, style: 'bolt' }, 'Call one bolt down on one head. The monks say the trick is to feel sorry about it.');
S('flashstep', 'Between Raindrops', 'storm', 'melee', 'blink', 65, 26, 9, 1.25, { n: 4 }, 'Four strikes from four directions, each arriving before the last has finished.');
S('ballstorm', 'Wandering Thunderhead', 'storm', 'ranged', 'bolt', 95, 28, 10, 0.55, { n: 1, sp: 6, shape: 'orb', size: 2.4, zap: true, life: 5 }, 'A slow, heavy sphere of storm that drifts forward and lashes out at everything near its path.');
S('stormrain', 'Judgement in Nine Parts', 'storm', 'ranged', 'strike', 210, 44, 16, 1.7, { n: 9, r: 2.2, spread: 7, style: 'bolt' }, 'Nine bolts, nine places, no order. Stand still or do not; the storm has already decided.');
S('overcharge', 'Borrowed Lightning', 'storm', 'support', 'buff', 140, 26, 26, 0, { dur: 12, mods: { spd: 0.25, aspd: 0.25, storm: 0.2 } }, 'Run lightning through your own nerves. Faster feet, faster hands, a bill to pay later.', 'tome');
S('dragonbolt', "Skarn's Last Word", 'storm', 'ranged', 'beam', 600, 60, 22, 1.05, { len: 22, w: 1.1, dur: 1.8, ticks: 12 }, 'The thunder drake’s dying breath, learned by standing in it.', 'relic');
// ---- Stone
S('stonefist', 'Boulder Toss', 'stone', 'ranged', 'bolt', 6, 16, 5, 2.4, { n: 1, sp: 20, r: 2.6, shape: 'rock', grav: 9 }, 'Pick up the nearest piece of the world and return it at speed. Heavy stagger.');
S('fissure', 'Old Grudge', 'stone', 'melee', 'wave', 24, 20, 7, 2.2, { len: 9, w: 2, style: 'fissure' }, 'Strike the ground and let the crack find them. The earth remembers who walked on it.');
S('quake', 'Pillar and Fall', 'stone', 'melee', 'leap', 50, 28, 11, 3.2, { d: 6, r: 5 }, 'Jump. Come down as though you weighed what a hill weighs.');
S('stonewall', 'Millwright’s Patience', 'stone', 'support', 'buff', 70, 24, 24, 0, { dur: 14, shield: 0.4, mods: { def: 0.35, poise: 1 } }, 'Skin like a quarry face. A 40% health barrier, and nothing short of a boss will make you flinch.');
S('spires', 'Teeth of the Hill', 'stone', 'ranged', 'strike', 120, 32, 11, 2.2, { n: 4, r: 2.4, spread: 4.5, style: 'spikes', h: 3.6 }, 'Four stone fangs punch up under your enemies, throwing them off balance.');
S('sandstorm', 'Grit', 'stone', 'ranged', 'vortex', 200, 34, 15, 0.42, { r: 6, dur: 4, ticks: 10 }, 'A grinding whirl of sand that drags foes to its centre and takes the edges off them.', 'tome');
S('titan', 'What the Mountain Meant', 'stone', 'melee', 'cleave', 380, 54, 20, 7.5, { r: 5.5, arc: 2.4, over: true, blast: true }, 'One blow, thought about for a very long time.', 'relic');
// ---- Wind
S('gust', 'Door Slam', 'wind', 'ranged', 'wave', 1, 11, 4, 1.6, { len: 12, w: 1.8, style: 'crescent' }, 'A crescent of hard air that knocks lighter foes off their feet and off your doorstep.');
S('windblades', 'Loose Feathers', 'wind', 'ranged', 'bolt', 18, 18, 6, 0.6, { n: 6, spread: 0.7, sp: 26, home: 5, stag: 0.05, shape: 'feather' }, 'Six cutting feathers that wander outward, then all remember who you were looking at.');
S('galestep', 'Swallow Turn', 'wind', 'melee', 'dash', 32, 16, 4.5, 1.6, { d: 9, back: true }, 'Cut through them, turn on the air, and cut through them again on the way home.');
S('cyclone', 'The Fen Wind Carries', 'wind', 'ranged', 'vortex', 85, 32, 14, 0.5, { r: 5.5, dur: 3.5, ticks: 9, lift: true }, 'A standing cyclone that gathers your enemies together for whatever you had planned next.');
S('boomerang', 'It Comes Back', 'wind', 'ranged', 'bolt', 48, 20, 6, 1.4, { n: 1, sp: 24, pierce: true, boom: true, shape: 'disc' }, 'A singing disc of wind. It goes out, it comes back, and it cuts both ways.');
S('tailwind', 'Tailwind', 'wind', 'support', 'buff', 26, 18, 20, 0, { dur: 16, party: true, mods: { spd: 0.3, sregen: 0.5 } }, 'The whole party runs faster and tires slower. Every road feels downhill.', 'tome');
S('skyfall', 'Weightless', 'wind', 'melee', 'flurry', 230, 40, 14, 0.7, { n: 14, r: 4, arc: 6.28, dur: 1.5, lift: true }, 'Stop agreeing with the ground, and strike from every angle that opens up.');
S('tempest', 'The Open Sky, Unkind', 'wind', 'ranged', 'nova', 500, 56, 22, 5.2, { r: 10 }, 'Everything within ten strides is asked, firmly, to be elsewhere.', 'relic');
// ---- Shadow
S('hexbolt', 'Whispered Name', 'shadow', 'ranged', 'bolt', 1, 13, 3, 1.35, { n: 1, sp: 18, home: 6, shape: 'skull' }, 'Say a name under your breath and the dark goes to deliver it. Seeks its target and returns a little life to you.');
S('reap', 'Reaping', 'shadow', 'melee', 'cleave', 8, 18, 5.5, 2.4, { r: 3.8, arc: 3.4 }, 'A wide hooked sweep that drinks from every wound it opens.');
S('shadowstep', 'Unlit Doorway', 'shadow', 'melee', 'blink', 25, 20, 7, 2.5, { n: 1 }, 'Step into your own shadow and out of theirs.');
S('grasp', 'Hands Below', 'shadow', 'ranged', 'zone', 58, 28, 13, 0.55, { r: 4.5, dur: 5, ticks: 10, slow: true }, 'The buried reach up through the soil and hold on. Slows and drains whatever they catch.');
S('souls', 'Those Who Are Owed', 'shadow', 'ranged', 'bolt', 105, 32, 11, 0.75, { n: 7, spread: 2.4, sp: 13, home: 7, stag: 0.09, shape: 'skull', size: 0.7 }, 'Seven restless dead, let out for a moment, all with the same idea.');
S('bloodpact', 'Red Bargain', 'shadow', 'support', 'buff', 88, 10, 24, 0, { dur: 14, hpcost: 0.15, mods: { dmg: 0.3, ls: 0.08 } }, 'Spend 15% of your health. For a while, every wound you give pays some of it back.', 'tome');
S('blackhole', 'Hunger', 'shadow', 'ranged', 'vortex', 260, 46, 18, 0.7, { r: 7, dur: 4, ticks: 10, end: 2.5 }, 'Open the thing inside the Mantle by the width of a finger. It pulls. Then it closes, hard.');
S('eclipse', 'The Unlit Crown', 'shadow', 'melee', 'flurry', 550, 58, 22, 1, { n: 16, r: 5, arc: 6.28, dur: 1.8 }, 'Sixteen cuts from a figure that looks like you, wearing something you have not earned yet.', 'relic');
// ---- Radiant
S('smite', 'Lamplighter', 'radiant', 'ranged', 'strike', 5, 16, 5, 2, { n: 1, r: 2.2, spread: 0, style: 'pillar' }, 'A column of clean light falls on your target. The Hollow hate it most.');
S('mend', 'Mending', 'radiant', 'support', 'buff', 1, 22, 14, 0, { dur: 6, heal: 0.28, party: true }, 'Restore 28% of health to you and your companions, warm as bread.');
S('lightspears', 'Morning, Everywhere', 'radiant', 'ranged', 'bolt', 42, 26, 8, 0.85, { n: 5, spread: 0.8, sp: 32, stag: 0.08, shape: 'spear', home: 3 }, 'Five spears of dawnlight open like a fan above your shoulders and go.');
S('sanctum', 'Threshold', 'radiant', 'support', 'zone', 68, 30, 20, 0.35, { r: 5.5, dur: 8, ticks: 8, heal: 0.04 }, 'Mark a circle on the ground as home. Allies inside heal steadily; the uninvited burn.');
S('shieldbash', 'Oressa’s Refusal', 'radiant', 'melee', 'dash', 38, 20, 7, 2.2, { d: 6, stun: true }, 'Charge behind a wall of light. Staggers whatever is foolish enough to be in the way.');
S('halo', 'Wheel of the Shrine', 'radiant', 'ranged', 'orbit', 150, 34, 18, 0.7, { n: 6, r: 3.2, dur: 9, shape: 'shard' }, 'Six motes of light turn about you like pilgrims, striking anything unholy that comes close.');
S('sunbeam', 'Noon', 'radiant', 'ranged', 'beam', 240, 48, 17, 0.75, { len: 18, w: 0.8, dur: 2, ticks: 12 }, 'All of midday at once, in a straight line.', 'tome');
S('verdict', 'The Last Lamp', 'radiant', 'ranged', 'rain', 650, 60, 24, 1.6, { r: 7, n: 16, dur: 2.4, shape: 'spear', h: 14 }, 'Sixteen lances of light, one for each name on the first gravestone.', 'relic');
// ---- Venom
S('spit', 'Bitterroot Dart', 'venom', 'ranged', 'bolt', 3, 11, 2.8, 1, { n: 2, spread: 0.08, sp: 32, stag: 0.1, shape: 'shard' }, 'Two quick darts tipped with something your aunt warned you about. The poison does the rest.');
S('miasma', 'Fen Breath', 'venom', 'ranged', 'zone', 22, 24, 11, 0.38, { r: 5, dur: 7, ticks: 14 }, 'A low green fog that settles, spreads and does not hurry.');
S('viper', 'Viper Sequence', 'venom', 'melee', 'flurry', 36, 20, 7, 0.6, { n: 6, r: 2.8, arc: 1.2, dur: 0.7 }, 'Six fanged jabs to six soft places. Each one leaves a little behind.');
S('sporeburst', 'Bloom', 'venom', 'ranged', 'nova', 72, 28, 10, 2.3, { r: 6 }, 'Exhale, and let a ring of ravenous spores open around you like a flower.');
S('totem', 'Hagstone Idol', 'venom', 'ranged', 'totem', 115, 34, 20, 0.7, { dur: 12, rate: 0.9, shape: 'skull' }, 'Plant an idol that spits venom at anything it dislikes. It dislikes nearly everything.', 'tome');
S('serpent', 'Long Green Road', 'venom', 'ranged', 'wave', 190, 32, 10, 3, { len: 16, w: 2.2, style: 'spikes' }, 'Thorned roots the length of a barn tear across the ground in a line.');
S('plague', 'What the Mire Mother Knew', 'venom', 'ranged', 'bolt', 300, 46, 16, 0.8, { n: 10, spread: 6.28, sp: 12, home: 5, shape: 'orb', r: 2, stag: 0.04 }, 'Ten spore-clots crawl through the air toward anything warm, then burst.', 'relic');
S('dreadmaw', 'Swallow Whole', 'venom', 'melee', 'leap', 420, 48, 16, 5.8, { d: 10, r: 5.5 }, 'Come down on them like the swamp comes down on a careless road.');

export const SKILL = Object.fromEntries(SKILLS.map(s => [s.id, s])) as Record<string, Skill>;
export const MAX_RANK = 10;
export const rankMul = (r: number) => 1 + (r - 1) * 0.12;
export const evolveText = (s: Skill) => ({ bolt: 'extra projectile', beam: 'wider beam', nova: 'wider ring', rain: 'denser barrage', strike: 'extra strike', chain: 'extra jump', wave: 'longer reach', dash: 'longer dash', leap: 'wider crater', spin: 'extra turn', flurry: 'extra strikes', cleave: 'wider sweep', upper: 'wider sweep', orbit: 'extra blade', vortex: 'stronger pull', zone: 'wider ground', buff: 'longer effect', blink: 'extra strike', counter: 'longer window', totem: 'longer life' }[s.b]);
export const buffText = (m?: Mods) => m ? Object.entries(m).map(([k, v]) => `${k} +${Math.round((v as number) * 100)}%`).join(', ') : '';
