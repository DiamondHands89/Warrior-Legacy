export interface Goal { t: 'kill' | 'goto' | 'item' | 'camp' | 'dungeon' | 'enter' | 'region' | 'dig' | 'count'; id?: string; n?: number; r?: number; at?: string | [number, number] }
export interface Stage {
  text: string; goal?: Goal;
  /** Map marker, when it differs from the goal. A place id, an npc id or coordinates. */
  mark?: string | [number, number];
  /** A scene that starts by itself once the player is near. */
  auto?: { scene: string; near?: string | [number, number]; r?: number; npc?: string };
  on?: string[]; then?: string[];
  /** After a defeat, go back to this stage. */
  retry?: { to?: number };
  /** Something to walk up to, and the scene it starts. */
  spot?: { at: [number, number]; label: string; scene: string; r?: number };
  /** This step is passed over when this holds as it begins. */
  skip?: string;
  hint?: { kb: string; touch: string };
}
export interface Quest { id: string; name: string; lv: number; /** A land and how far up its range, such as `cinder.3`. The level then depends on the order of your roads, and gold is a share of what is fair there. */ land?: string; main?: boolean; desc: string; stages: Stage[]; reward: { xp?: number; gold?: number; items?: [string, number][]; gear?: string; gilt?: number; skill?: string } }

/** `reward.xp` is counted in levels, so a quest stays worth doing whenever you reach it. */
export const QUESTS: Quest[] = [
  /* ---------- Prologue and Act One ---------- */
  { id: 'scrap', name: 'Scrap and Supper', lv: 3, main: true, desc: 'The levy’s due today, and the village is forty-one crowns short. Iron still sells, and there’s plenty of it lying about in the field where the war stopped.', reward: { xp: 2, gold: 60, gilt: 10 }, stages: [
    { text: 'Speak to Maeve by the well', mark: 'maeve', hint: { kb: '{walk} to walk, mouse to look, {interact.1} to talk. Click the world to capture the mouse.', touch: 'Left side of the screen to walk, right side to look. Tap the talk button when you are close.' } },
    { text: 'Take the west path to the Broken Shields', goal: { t: 'goto', at: [-92, 598], r: 24 }, hint: { kb: 'Hold {run.1} to run. {jump.1} to jump. The red thread on your compass marks the way.', touch: 'Push the stick all the way to run. The red thread on your compass marks the way.' } },
    { text: 'Dig where the iron shows', goal: { t: 'dig', n: 3 }, hint: { kb: '{attack.1} to attack, {block} to block, {dodge.1} to evade, {lock.1} to lock on.', touch: 'Lock on with the eye button. Swipe the right side to change target.' } },
    { text: 'Find a way out of the dark', hint: { kb: '{s0.1}, {s1.1}, {s2.1} and {s3.1} are your skills. Block at the last instant to parry.', touch: 'The four round buttons are skills. Tap the shield at the last instant to parry.' } },
    { text: 'Get past the Warden', goal: { t: 'kill', id: 'warden' }, then: ['flag wardenDead', 'gear gravegift'], hint: { kb: 'A white glint can be parried. A red glint must be evaded.', touch: 'A white glint can be parried. A red glint must be evaded.' } },
    { text: 'Go home to Hollowmere', goal: { t: 'goto', at: [-14, 668], r: 30 }, then: ['start levy', 'scene pas_home'] },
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
    { text: 'Take the north road to Marrowgate', goal: { t: 'goto', at: [62, 424], r: 22 }, hint: { kb: 'Touch waystones to heal, travel and set where you wake. Press {menu.1} for your menu, {map.1} for the map.', touch: 'Touch waystones to heal, travel and set where you wake. The menu button holds your gear, skills and map.' } },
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
  { id: 'three', name: 'Three Strangers', lv: 16, desc: 'There are three odd people hanging about in Marrowgate, from three places that can’t stand each other. Each of them needs something small, and none of them can pay you for it.', reward: { xp: 2, gold: 200, gilt: 10 }, stages: [
    { text: 'Hear out the three strangers in Marrowgate', mark: [60, 412], goal: { t: 'count', id: 'stranger', n: 3 }, then: ['scene str_end'] },
  ] },

  /* ---------- Act Two ---------- */
  { id: 'roads', name: 'Three Roads Out', lv: 60, main: true, desc: 'The Kiln, the Tidebound and the monks of the Stormspine all want to see you before High Marshal Thorne does. You can go to them in any order. The first will be the easiest, and whichever you leave until last will be the hardest, whoever it is.', reward: { xp: 3, gold: 2000, gilt: 20 }, stages: [
    { text: 'Collect your post from Reeve Halloran', mark: 'halloran' },
    { text: 'Answer the three letters, in any order: Kilnrest to the east, Veilhold to the north-west, Highperch to the north-east', goal: { t: 'count', id: 'road', n: 3 } },
    { text: 'Sit down at Halloran’s table in Marrowgate', mark: 'halloran' },
  ] },
  { id: 'kiln', name: 'The Oldest Fire', lv: 60, land: 'cinder.5', main: true, desc: 'The Ashen Kiln has one thing that could stop an army, and it’s asleep under a hill. The young ones want to wake it, and the old ones would sooner you didn’t.', reward: { xp: 2, gold: 1.2, gilt: 20 }, stages: [
    { text: 'Hear what Forge-Aunt Sabela has to say', mark: 'sabela' },
    { text: 'Get through to the Unbanked at Clinker Camp', goal: { t: 'camp', id: 'raiders' }, then: ['scene kiln_camp'] },
    { text: 'Go down to the Oldest Fire, under the Slag Forge', goal: { t: 'dungeon', id: 'slagforge' }, then: ['scene kiln_fire'] },
    { text: 'Tell Sabela what the fire said', mark: 'sabela' },
  ] },
  { id: 'veil', name: 'Four Hundred and Six', lv: 60, land: 'frost.5', main: true, desc: 'There are four hundred and six people under the frozen wave. Their best diver went down to see how they were, and he hasn’t come back up.', reward: { xp: 2, gold: 1.2, gilt: 20 }, stages: [
    { text: 'Hear what Speaker Ysolt has to say', mark: 'ysolt' },
    { text: 'Find the diver’s rope on the Glass Shore', spot: { at: [-690, -400], label: 'Pull up the rope', scene: 'veil_rope', r: 5 } },
    { text: 'Move the White Hunger off the other hole', mark: 'whitehunger', goal: { t: 'kill', id: 'whitehunger' }, then: ['scene veil_hunger'] },
    { text: 'Go down the rope, and walk under the wave', spot: { at: [-552, -574], label: 'Go down the rope', scene: 'veil_under', r: 6 } },
    { text: 'Tell Speaker Ysolt what’s under there', mark: 'ysolt' },
  ] },
  { id: 'perch', name: 'The Last Bell', lv: 60, land: 'storm.5', main: true, desc: 'The last bell in the Hall could break every lie for a hundred miles. It hasn’t had a tongue for thirty years, because a drake flew off with it.', reward: { xp: 2, gold: 1.2, gilt: 20 }, stages: [
    { text: 'Hear what Brother Tam has to say', mark: 'tam' },
    { text: 'Get past the masters of the Broken Dojo', goal: { t: 'camp', id: 'adepts' }, then: ['scene perch_dojo'] },
    { text: 'Take the bell’s tongue back from Skarn', mark: 'skarn', goal: { t: 'kill', id: 'skarn' }, then: ['scene perch_tongue'] },
    { text: 'Sill would like you to see something, from the wrong side of a cliff', spot: { at: [570, -518], label: 'Climb round to Sill’s ledge', scene: 'perch_cliff', r: 6 } },
    { text: 'Take the tongue back to Brother Tam', mark: 'tam' },
  ] },
  { id: 'parley', name: 'Three Clans, One Table', lv: 445, main: true, desc: 'Fire, ice or a bell. Any one of them would stop the army on the Vale road, and any one of them would finish one of the other two clans. They’d like you to be the one who says it.', reward: { xp: 3, gold: 90000, gilt: 40 }, stages: [
    { text: 'Decide what stops the army', mark: 'halloran' },
    { text: 'Win the word of the Kiln: talk to Sabela', mark: 'par_sabela', goal: { t: 'kill', id: 'champ_kiln' }, skip: 'flag.word_kiln', retry: {}, then: ['scene champ_kiln_won'] },
    { text: 'Win the word of the Tidebound: talk to Ysolt', mark: 'par_ysolt', goal: { t: 'kill', id: 'champ_veil' }, skip: 'flag.word_veil', retry: {}, then: ['scene champ_veil_won'] },
    { text: 'Win the word of the monks: talk to Brother Tam', mark: 'par_tam', goal: { t: 'kill', id: 'champ_perch' }, skip: 'flag.word_perch', retry: {}, then: ['scene champ_perch_won'] },
    { text: 'Tell Halloran that all three have agreed', mark: 'halloran' },
    { text: 'Meet the Concord on the Vale road', mark: [8, 158], auto: { scene: 'road_start', near: [8, 158], r: 26 } },
    { text: 'Hold the Vale road', goal: { t: 'kill', id: 'vale', n: 6 }, retry: { to: 5 }, then: ['scene road_two'] },
    { text: 'Beat General Ostler, First Hand of the Concord', goal: { t: 'kill', id: 'ostler' }, retry: { to: 5 }, then: ['scene road_end'] },
  ] },

  /* ---------- Act Three ---------- */
  { id: 'fen', name: 'The Man with the Helmet', lv: 460, land: 'fen.4', main: true, desc: 'You were found in a field, inside a helmet. Maeve’s been growing a geranium in it ever since, and there’s writing on the inside.', reward: { xp: 2, gold: 1, gilt: 20 }, stages: [
    { text: 'Go home to Maeve', mark: 'maeve' },
    { text: 'Ask Eel-Mother Dunla about the helmet', mark: 'dunla' },
    { text: 'Get past the Mire Mother', mark: 'miremother', goal: { t: 'kill', id: 'miremother' }, then: ['scene fen_mire'] },
    { text: 'Find out what he did in the Drowned Chapel', goal: { t: 'dungeon', id: 'drownedchapel' }, then: ['scene fen_font'] },
    { text: 'Decide what happens to the Mantle', spot: { at: [-756, 318], label: 'Go back to the stone bowl', scene: 'fen_font', r: 6 } },
  ] },
  { id: 'dead', name: 'They Would Like It Back', lv: 510, land: 'fen.7', main: true, desc: 'You kept the Mantle. The dead of the Fen have followed it once before, and they know the way to Maeve’s kitchen.', reward: { xp: 2, gold: 2, gilt: 30 }, stages: [
    { text: 'Get home to Hollowmere before they do', mark: [0, 676], auto: { scene: 'dead_home', near: [0, 676], r: 46 } },
    { text: 'Hold the south pasture', goal: { t: 'kill', id: 'deadwave', n: 6 }, retry: { to: 0 }, then: ['scene dead_two'] },
    { text: 'Stop the man with the kind face', goal: { t: 'kill', id: 'anders' }, retry: { to: 0 }, then: ['scene dead_end'] },
  ] },
  { id: 'bare', name: 'Only You', lv: 500, land: 'fen.7', main: true, desc: 'You put the Mantle down. There’s no Choir and no Surge now, and you left it on a wet stone with the door open.', reward: { xp: 2, gold: 2, gilt: 30 }, stages: [
    { text: 'Go back to Stiltmarsh', mark: [-446, 404], auto: { scene: 'bare_column', near: [-446, 404], r: 34 } },
    { text: 'Drive the column out of Stiltmarsh, with your own two hands', goal: { t: 'kill', id: 'barewave', n: 5 }, retry: { to: 0 }, then: ['scene bare_after'] },
    { text: 'Get home for supper before you do', mark: [3, 684], auto: { scene: 'bare_table', near: [3, 690], r: 30, npc: 'maeve' } },
    { text: 'Beat yourself', goal: { t: 'kill', id: 'echo_self' }, retry: { to: 2 }, then: ['scene bare_two'] },
    { text: 'Follow yourself to the Broken Shields', mark: [-120, 612], auto: { scene: 'bare_shields', near: [-120, 612], r: 20 } },
    { text: 'Beat yourself again', goal: { t: 'kill', id: 'echo_self' }, retry: { to: 4 }, then: ['scene bare_three'] },
    { text: 'One last time', goal: { t: 'kill', id: 'echo_self' }, retry: { to: 4 }, then: ['scene bare_won'] },
  ] },
  { id: 'thorne', name: 'The Man Who Went for Milk', lv: 560, main: true, desc: 'High Marshal Cassivar Thorne is on the north road, by himself. Act Four is still being written. Until then, every land, dungeon, raid and old friend is there for you to find.', reward: { xp: 1 }, stages: [
    { text: 'Act Four is to come. Look up old friends, and get ready', goal: { t: 'region', id: 'never' } },
  ] },

  /* ---------- People you parted from ---------- */
  { id: 'backbrannoc', name: 'Somebody Else’s Gate', lv: 460, desc: 'Brannoc’s been seen outside Hollowmere, mending a gate that nobody asked him to mend. He keeps looking up the road.', reward: { xp: 1 }, stages: [
    { text: 'Talk to Brannoc, outside Hollowmere', mark: 'bak_brannoc' },
  ] },
  { id: 'backsera', name: 'A Row of Apple Cores', lv: 460, desc: 'Somebody’s sitting on a wall outside Hollowmere, leaving apple cores. She says that she isn’t waiting for anybody.', reward: { xp: 1 }, stages: [
    { text: 'Talk to Sera, outside Hollowmere', mark: 'bak_sera' },
  ] },
  { id: 'backisolde', name: 'No Longer Needed', lv: 460, desc: 'Isolde’s come to Hollowmere with a packed bag and a notebook. She’d like it noted that she hasn’t assumed anything.', reward: { xp: 1 }, stages: [
    { text: 'Talk to Isolde, outside Hollowmere', mark: 'bak_isolde' },
  ] },
  { id: 'backcorvane', name: 'Of Some Use', lv: 460, desc: 'Corvane’s standing at the exact point on the Hollowmere road where a person would stop to look at their map.', reward: { xp: 1 }, stages: [
    { text: 'Talk to Corvane, outside Hollowmere', mark: 'bak_corvane' },
  ] },
  { id: 'backeskil', name: 'A Man with a Bucket', lv: 460, desc: 'There’s a man by the road outside Hollowmere with his face in a bucket. He says that it’s for joy.', reward: { xp: 1 }, stages: [
    { text: 'Talk to Eskil, outside Hollowmere', mark: 'bak_eskil' },
  ] },
  { id: 'warbrannoc', name: 'The Fifth Door', lv: 480, desc: 'You sent Brannoc back to it, or you left him no other way to stop you. He’s come to finish it himself.', reward: { xp: 2, gold: 20000, gilt: 20 }, stages: [
    { text: 'Brannoc has found you', auto: { scene: 'war_brannoc' } },
    { text: 'Beat Brannoc', goal: { t: 'kill', id: 'war_brannoc' }, retry: { to: 0 }, then: ['scene war_brannoc_beaten'] },
  ] },
  { id: 'warsera', name: 'Everybody She Knows', lv: 480, desc: 'Sera’s had plenty of time to think about you, and she’s good at making friends.', reward: { xp: 2, gold: 20000, gilt: 20 }, stages: [
    { text: 'Sera has found you', auto: { scene: 'war_sera' } },
    { text: 'Beat Sera', goal: { t: 'kill', id: 'war_sera' }, retry: { to: 0 }, then: ['scene war_sera_beaten'] },
  ] },
  { id: 'warisolde', name: 'They Said That They’d Come Along', lv: 480, desc: 'Isolde’s come for you in the dark, and she’s brought the names.', reward: { xp: 2, gold: 20000, gilt: 20 }, stages: [
    { text: 'Isolde has found you', auto: { scene: 'war_isolde' } },
    { text: 'Beat Isolde', goal: { t: 'kill', id: 'war_isolde' }, retry: { to: 0 }, then: ['scene war_isolde_beaten'] },
  ] },
  { id: 'warcorvane', name: 'In the Matter of You', lv: 480, desc: 'Corvane’s come with a flag of truce, a folding table and forty pages.', reward: { xp: 2, gold: 20000, gilt: 20 }, stages: [
    { text: 'Corvane has found you', auto: { scene: 'war_corvane' } },
    { text: 'Beat Corvane', goal: { t: 'kill', id: 'war_corvane' }, retry: { to: 0 }, then: ['scene war_corvane_beaten'] },
  ] },
  { id: 'wareskil', name: 'Forty-One Weeks', lv: 480, desc: 'There’s a face in every puddle on the road, and it’s the same face.', reward: { xp: 2, gold: 20000, gilt: 20 }, stages: [
    { text: 'Eskil has found you', auto: { scene: 'war_eskil' } },
    { text: 'Beat Eskil', goal: { t: 'kill', id: 'war_eskil' }, retry: { to: 0 }, then: ['scene war_eskil_beaten'] },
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
/** Places to walk up to that belong to no step of a quest. */
export const LOOKS: { id: string; at: [number, number]; when: string; label: string; scene: string; r?: number }[] = [
  { id: 'echo', at: [-120, 604], when: 'flag.echoWaits&!flag.echoFight', label: 'Sit down next to yourself', scene: 'echo_again', r: 5 }
];
export const QUEST = Object.fromEntries(QUESTS.map(q => [q.id, q])) as Record<string, Quest>;
