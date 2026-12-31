export interface Goal { t: 'kill' | 'goto' | 'item' | 'camp' | 'dungeon' | 'enter' | 'region' | 'dig'; id?: string; n?: number; r?: number; at?: string | [number, number] }
export interface Stage {
  text: string; goal?: Goal;
  /** Map marker, when it differs from the goal. A place id, an npc id or coordinates. */
  mark?: string | [number, number];
  /** A scene that starts by itself once the player is near. */
  auto?: { scene: string; near?: string | [number, number]; r?: number; npc?: string };
  on?: string[]; then?: string[];
  /** After a defeat, go back to this stage. */
  retry?: { to?: number };
  hint?: { kb: string; touch: string };
}
export interface Quest { id: string; name: string; lv: number; main?: boolean; desc: string; stages: Stage[]; reward: { xp?: number; gold?: number; items?: [string, number][]; gear?: string; gilt?: number; skill?: string } }

/** `reward.xp` is counted in levels, so a quest stays worth doing whenever you reach it. */
export const QUESTS: Quest[] = [
  /* ---------- Prologue and Act One ---------- */
  { id: 'scrap', name: 'Scrap and Supper', lv: 3, main: true, desc: 'The levy’s due today, and the village is forty-one crowns short. Iron still sells, and there’s plenty of it lying about in the field where the war stopped.', reward: { xp: 2, gold: 60, gilt: 10 }, stages: [
    { text: 'Speak to Maeve by the well', mark: 'maeve', hint: { kb: 'WASD to walk, mouse to look, E to talk. Click the world to capture the mouse.', touch: 'Left side of the screen to walk, right side to look. Tap the talk button when you are close.' } },
    { text: 'Take the west path to the Broken Shields', goal: { t: 'goto', at: [-92, 598], r: 24 }, hint: { kb: 'Hold Shift to run. Space to jump. The red thread on your compass marks the way.', touch: 'Push the stick all the way to run. The red thread on your compass marks the way.' } },
    { text: 'Dig where the iron shows', goal: { t: 'dig', n: 3 }, hint: { kb: 'Click to attack, F or right mouse to block, Shift to evade, Tab to lock on.', touch: 'Lock on with the eye button. Swipe the right side to change target.' } },
    { text: 'Find a way out of the dark', hint: { kb: 'Keys 1 to 4 are your skills. Block at the last instant to parry.', touch: 'The four round buttons are skills. Tap the shield at the last instant to parry.' } },
    { text: 'Get past the Warden', goal: { t: 'kill', id: 'warden' }, then: ['flag wardenDead', 'gear gravegift'], hint: { kb: 'A white glint can be parried. A red glint must be evaded.', touch: 'A white glint can be parried. A red glint must be evaded.' } },
    { text: 'Go home to Hollowmere', goal: { t: 'goto', at: [-14, 668], r: 30 }, then: ['start levy'] },
  ] },
  { id: 'levy', name: 'The Levy', lv: 5, main: true, desc: 'The Iron Concord has come to collect what it says it’s owed. If it can’t have the money, it’ll take five people instead.', reward: { xp: 2, gold: 80, gilt: 10 }, stages: [
    { text: 'See who is shouting in the square', mark: 'corvane_npc', auto: { scene: 'levy', near: [2, 676], r: 15, npc: 'corvane_npc' } },
    { text: 'Drive off the levy soldiers', goal: { t: 'kill', id: 'levyfight', n: 3 }, retry: { to: 0 }, then: ['scene levy_won'] },
    { text: 'Talk to Maeve', mark: 'maeve' },
  ] },
  { id: 'night', name: 'What Comes When Called', lv: 7, main: true, desc: 'Something out in the dark has noticed that you’re carrying the thing it lost.', reward: { xp: 2.5, gold: 120, items: [['draught', 2]], gilt: 10 }, stages: [
    { text: 'Hold the square', mark: [0, 684], auto: { scene: 'night_start', near: [0, 690], r: 64 } },
    { text: 'Hold the square against the Hollow', goal: { t: 'kill', id: 'nightwave', n: 5 }, retry: { to: 0 }, then: ['scene night_two'] },
    { text: 'Break the last of them', goal: { t: 'kill', id: 'nightwave2', n: 5 }, retry: { to: 0 }, then: ['scene night_after'] },
    { text: 'Look in the barn, where somebody is apologising to a hinge', mark: 'brannoc_npc' },
  ] },
  { id: 'road', name: 'The Road to Marrowgate', lv: 10, main: true, desc: 'There’s a doctor in Marrowgate who studies the Hollow. If anybody can tell you what you’ve got on your arm, it’ll be somebody like him.', reward: { xp: 2, gold: 100, gilt: 10 }, stages: [
    { text: 'Take the north road to Marrowgate', goal: { t: 'goto', at: [62, 424], r: 22 }, hint: { kb: 'Touch waystones to heal, travel and set where you wake. Press I for your menu, M for the map.', touch: 'Touch waystones to heal, travel and set where you wake. The menu button holds your gear, skills and map.' } },
    { text: 'Enter Marrowgate', mark: 'marrowgate', auto: { scene: 'purse_cut', near: [60, 384], r: 24 } },
    { text: 'Find whoever has your purse', mark: [100, 336] },
  ] },
  { id: 'ward', name: 'The Quiet Ward', lv: 14, main: true, desc: 'Doctor Morrow keeps people who are turning Hollow behind a locked door, and the whole town sleeps better for not asking him about it.', reward: { xp: 4, gold: 220, gilt: 15 }, stages: [
    { text: 'Speak to Doctor Ilvane Morrow', mark: 'morrow_npc' },
    { text: 'Decide what happens to the ward', mark: 'morrow_npc' },
    { text: 'Stop Doctor Morrow', goal: { t: 'kill', id: 'morrow' }, retry: { to: 1 } },
  ] },
  { id: 'keep', name: 'The Unthroned', lv: 44, main: true, desc: 'The last man who served a bearer is still at his post, down under the Sunken Keep. He’s been alone there for thirty years.', reward: { xp: 6, gold: 1500, gear: 'aldric', gilt: 40 }, stages: [
    { text: 'Ask Reeve Halloran about the Sunken Keep', mark: 'halloran' },
    { text: 'Face Aldric the Unthroned (level 48)', mark: 'sunkenkeep', goal: { t: 'kill', id: 'aldric' }, then: ['flag aldricDone', 'scene aldric_end'], on: ['toast The Keep is dangerous. Bounties, side quests and hidden places will ready you.'] },
    { text: 'Leave the Keep', mark: 'sunkenkeep' },
  ] },
  { id: 'roads', name: 'Three Roads Out', lv: 60, main: true, desc: 'The Kiln, the Tidebound and the Stormspine all want the Mantle, and High Marshal Thorne wants whoever it’s attached to. Act Two is still being written, but every region, dungeon and field boss is already open.', reward: { xp: 1 }, stages: [
    { text: 'Explore: Fen west, Cinder east, Vale north (Act Two to come)', goal: { t: 'region', id: 'never' } },
  ] },

  /* ---------- Side stories ---------- */
  { id: 'goat', name: 'A Goat of Standing', lv: 5, desc: 'Duchess hasn’t come home. Hob would like everybody to know that he isn’t crying about it.', reward: { xp: 1.4, gold: 70, items: [['meal', 2]] }, stages: [
    { text: 'Ask Hob about his goat', mark: 'hob' }, { text: 'Look for Duchess in the western meadow', mark: [-178, 668] }, { text: 'Tell Hob what you found', mark: 'hob' },
  ] },
  { id: 'cough', name: 'Redthread Tea', lv: 6, desc: 'Maeve’s cough is worse than she’ll admit. Redthread herb helps with it, and it grows where people were buried in a hurry.', reward: { xp: 1.4, gear: 'spoon' }, stages: [
    { text: 'Gather Redthread Herb', goal: { t: 'item', id: 'herb', n: 5 } }, { text: 'Bring the herbs to Maeve', mark: 'maeve' },
  ] },
  { id: 'widow', name: 'Undelivered', lv: 12, desc: 'Widow Anselm has a letter for a man who’s been dead for eleven years. He isn’t in the grave with his name on it.', reward: { xp: 1.8, gold: 90, items: [['silk', 1]], gilt: 10 }, stages: [
    { text: 'Hear out Widow Anselm', mark: 'anselm' }, { text: 'Wait by the unmarked grave after dark', mark: [-96, 700] }, { text: 'Return to Widow Anselm', mark: 'anselm' },
  ] },
  { id: 'rookq', name: 'Rook’s Rest', lv: 16, desc: 'Bandits have moved into the old rest house on the Keep road, and the salt wagons have stopped getting through.', reward: { xp: 2, gold: 260, items: [['whetstone', 2]] }, stages: [
    { text: 'Clear the bandits from Rook’s Rest', goal: { t: 'camp', id: 'rooks' } }, { text: 'Tell Osric the road is open', mark: 'osric' },
  ] },
  { id: 'wellq', name: 'The Well That Cries', lv: 22, desc: 'Every child in Hollowmere knows that the well past the south pasture cries at night. None of the adults will talk about it.', reward: { xp: 2.6, gold: 300, items: [['feather', 1]], gilt: 15 }, stages: [
    { text: 'Find the Weeping Well, past the south pasture', mark: 'weepwell', goal: { t: 'enter', id: 'weepwell' } }, { text: 'Find out what is crying', goal: { t: 'dungeon', id: 'weepwell' } }, { text: 'Tell Wren what you found', mark: 'wren' },
  ] },
  { id: 'copse', name: 'The Men in Gallows Copse', lv: 20, desc: 'Deserters are robbing travellers on the fen road. Something must have made them desert in the first place.', reward: { xp: 2.2, gold: 280 }, stages: [
    { text: 'Deal with the camp at Gallows Copse', goal: { t: 'camp', id: 'deserters' } }, { text: 'Report to Reeve Halloran', mark: 'halloran' },
  ] },
  { id: 'pit', name: 'Marrowgate Rules', lv: 24, desc: 'It’s three rounds behind the east wall, and you’re not supposed to kill anybody. Mother Teague takes the bets.', reward: { xp: 3, gold: 500, gilt: 20, skill: 'riposte' }, stages: [
    { text: 'Fight the first round', auto: { scene: 'pit_one', near: [98, 398], r: 14, npc: 'teague' }, mark: [98, 398] }, { text: 'Win the first round', goal: { t: 'kill', id: 'pit1', n: 3 }, retry: { to: 0 }, then: ['scene pit_two'] }, { text: 'Win the second round', goal: { t: 'kill', id: 'pit2', n: 3 }, retry: { to: 0 }, then: ['scene pit_three'] }, { text: 'Beat the champion', goal: { t: 'kill', id: 'pit3' }, retry: { to: 0 }, then: ['scene pit_end'] }, { text: 'Collect from Mother Teague', mark: 'teague' },
  ] },
  { id: 'tuskq', name: 'Old Grief, Large Tusks', lv: 38, desc: 'Marda the hunter has been tracking the Tuskfather for nine years. She’s seventy now, and she’d rather spend what’s left on something else.', reward: { xp: 3, gold: 700, items: [['silk', 1]], gilt: 20 }, stages: [
    { text: 'Fell the Tuskfather, west of Hollowmere', mark: 'tuskfather', goal: { t: 'kill', id: 'tuskfather' } }, { text: 'Bring word to Marda', mark: 'marda' },
  ] },
  { id: 'hag', name: 'Rent Owed to the Mud', lv: 85, desc: 'Stiltmarsh pays the Hagstones every spring. This spring, the Hagstones asked for somebody by name.', reward: { xp: 4, gold: 2200, items: [['silk', 2]], gilt: 25 }, stages: [
    { text: 'Clear a way to the Hagstone Ring', goal: { t: 'camp', id: 'witchring' } }, { text: 'Examine the altar', mark: [-590, 246] }, { text: 'Return to Eel-Mother Dunla', mark: 'dunla' },
  ] },
  { id: 'cooling', name: 'Cooling', lv: 170, desc: 'A kiln spirit has gone out for the first time in four hundred years, and everybody in Kilnrest is trying not to panic.', reward: { xp: 4, gold: 6000, items: [['silk', 2]], gilt: 25 }, stages: [
    { text: 'Take live cores from Ember Golems', goal: { t: 'kill', id: 'ember_golem', n: 2 } }, { text: 'Return to Forge-Aunt Sabela', mark: 'sabela' },
  ] },
  { id: 'granaryq', name: 'Counted Grain', lv: 350, desc: 'Ironhold says that there isn’t any grain. A clerk has done the sums, and she’d like somebody who can use a sword to check them for her.', reward: { xp: 5, gold: 16000, items: [['silk', 3]], gilt: 30 }, stages: [
    { text: 'Find the Sealed Granary in the eastern Vale', mark: 'granary', goal: { t: 'enter', id: 'granary' } }, { text: 'See what is being kept there', goal: { t: 'dungeon', id: 'granary' } }, { text: 'Tell Clerk Odile', mark: 'odile' },
  ] },
  { id: 'tide', name: 'The Sea, Waiting', lv: 500, desc: 'Two hundred years ago the Tidebound froze a wave, with their own people still inside it. One of them has started knocking.', reward: { xp: 5, gold: 30000, items: [['silk', 4]], gilt: 35 }, stages: [
    { text: 'Enter the Glass Tomb', mark: 'glasstomb', goal: { t: 'enter', id: 'glasstomb' } }, { text: 'Find who is knocking', goal: { t: 'dungeon', id: 'glasstomb' } }, { text: 'Return to Speaker Ysolt', mark: 'ysolt' },
  ] },
  { id: 'bell', name: 'The Bell That Will Not', lv: 660, desc: 'There’s one bell in the Hall of Struck Bells that nobody has ever struck. The last monk of Highperch would like to know why, but his knees won’t take him down there.', reward: { xp: 5, gold: 45000, items: [['silk', 5]], gilt: 40 }, stages: [
    { text: 'Reach the Hall of Struck Bells', mark: 'thunderhall', goal: { t: 'enter', id: 'thunderhall' } }, { text: 'Find the silent bell', goal: { t: 'dungeon', id: 'thunderhall' } }, { text: 'Return to Brother Tam', mark: 'tam' },
  ] },

  /* ---------- People you did not travel with ---------- */
  { id: 'foesera', name: 'The Magpie', lv: 20, desc: 'Somebody is robbing the salt wagons on the fen road. She takes exactly a third of the load, and she leaves a receipt.', reward: { xp: 2.2, gold: 280, gilt: 10 }, stages: [
    { text: 'Find the Magpie on the fen road, west of Marrowgate', mark: [-130, 388], auto: { scene: 'foe_sera_meet', near: [-130, 388], r: 13, npc: 'foe_sera' } }, { text: 'Defeat Sera', goal: { t: 'kill', id: 'foe_sera' }, retry: { to: 0 } }, { text: 'Decide what happens to Sera', auto: { scene: 'foe_sera_beaten' } },
  ] },
  { id: 'foebrannoc', name: 'The Fifth Door', lv: 22, desc: 'There’s a man with a hammer in the barn at Hollowmere. He’s guarding two people who have started to turn, and he won’t let anybody in.', reward: { xp: 2.4, gold: 300, gilt: 10 }, stages: [
    { text: 'Go to the barn by the mill road in Hollowmere', mark: [26, 674], auto: { scene: 'foe_brannoc_meet', near: [26, 674], r: 13, npc: 'foe_brannoc' } }, { text: 'Defeat Brannoc', goal: { t: 'kill', id: 'foe_brannoc' }, retry: { to: 0 } }, { text: 'Decide what happens to Brannoc', auto: { scene: 'foe_brannoc_beaten' } },
  ] },
  { id: 'foeisolde', name: 'Forty-Two Names', lv: 24, desc: 'Somebody is pushing names under the doors of Marrowgate at night. They all belong to people who were in the ward when it burned.', reward: { xp: 2.6, gold: 320, gilt: 10 }, stages: [
    { text: 'Go to what’s left of the ward', mark: [22, 344], auto: { scene: 'foe_isolde_meet', near: [22, 344], r: 13, npc: 'foe_isolde' } }, { text: 'Defeat Isolde', goal: { t: 'kill', id: 'foe_isolde' }, retry: { to: 0 } }, { text: 'Decide what happens to Isolde', auto: { scene: 'foe_isolde_beaten' } },
  ] },
  { id: 'foecorvane', name: 'A Private Matter', lv: 56, desc: 'Captain Hest has challenged you, in writing and in triplicate. It has nothing to do with the Concord.', reward: { xp: 3, gold: 1800, gilt: 15 }, stages: [
    { text: 'Meet Corvane on the Keep road, east of Marrowgate', mark: [150, 478], auto: { scene: 'foe_corvane_meet', near: [150, 478], r: 13, npc: 'foe_corvane' } }, { text: 'Defeat Corvane', goal: { t: 'kill', id: 'foe_corvane' }, retry: { to: 0 } }, { text: 'Decide what happens to Corvane', auto: { scene: 'foe_corvane_beaten' } },
  ] },
];
export const QUEST = Object.fromEntries(QUESTS.map(q => [q.id, q])) as Record<string, Quest>;
