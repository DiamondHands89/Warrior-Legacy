import { QUEST } from './quests';

/**
 * How the chapters hang together: what follows once a scene has stopped talking, which fights stand between scenes, and what each box is called.
 * The scenes themselves are read from the game. A new scene shows up on the map without anything being added here, under its own first line.
 */
export type View = 'main' | 'side' | 'people' | 'choir';
export interface Group { id: string; view: View; t: string; sub: string; roots: string[]; plan?: boolean }
const q = (id: string, who: string, roots: string[]): Group => ({ id, view: 'side', t: QUEST[id].name, sub: `${who}. Level ${QUEST[id].lv}.`, roots });
const people = (id: string, t: string, sub: string): Group => ({ id, view: 'people', t, sub, roots: ['camp_' + id, 'doubt_' + id, 'break_' + id, 'beaten_' + id, 'lost_' + id] });
const voice = (id: string, t: string, sub: string): Group => ({ id: 'v_' + id, view: 'choir', t, sub, roots: ['choir_' + id] });
export const GROUPS: Group[] = [
  { id: 'scrap', view: 'main', t: 'Prologue: Scrap and Supper', sub: 'Hollowmere and the Broken Shields. Levels 1 to 6.', roots: ['intro', 'pell_start', 'maeve_start', 'dig_two', 'collapse', 'mantle_find'] },
  { id: 'levy', view: 'main', t: 'The Levy', sub: 'Hollowmere, the same evening. Corvane is seen for the first time.', roots: ['levy', 'pell_mantle', 'levy_won', 'maeve_night'] },
  { id: 'night', view: 'main', t: 'What Comes When Called', sub: 'Hollowmere, that night. Brannoc can join from level 6.', roots: ['night_start', 'night_two', 'night_after', 'brannoc_found'] },
  { id: 'road', view: 'main', t: 'Act One: The Road to Marrowgate', sub: 'Marrowgate, a day’s walk north. Sera can join from level 9.', roots: ['purse_cut', 'sera_caught'] },
  { id: 'ward', view: 'main', t: 'The Quiet Ward', sub: 'Marrowgate. Isolde can join from level 13, and Sera gets a second chance to.', roots: ['morrow_meet', 'ward_window', 'morrow_decide', 'morrow_dead', 'isolde_waits'] },
  { id: 'keep', view: 'main', t: 'The Unthroned', sub: 'The Sunken Keep, level 44 to 48. Corvane can join outside the doors.', roots: ['keep_start', 'aldric_end', 'corvane_gate', 'corvane_beaten', 'tip_awaken'] },
  { id: 'dobbin', view: 'side', t: 'The reeve’s hat', sub: 'Reeve Dobbin, Hollowmere. After the levy.', roots: ['dobbin_after'] },
  q('goat', 'Hob, Hollowmere', ['goat_start', 'goat_found', 'goat_end']), q('cough', 'Maeve, Hollowmere, after the night attack', ['cough_start', 'cough_end']), q('widow', 'Widow Anselm, Hollowmere, after the levy', ['widow_start', 'ghost', 'ghost_day', 'widow_end']), q('wellq', 'Wren, Hollowmere, after the night attack', ['well_start', 'well_end']), q('tuskq', 'Marda Three-Fingers, Hollowmere, once you are level 8', ['tusk_start', 'tusk_end']),
  { id: 'bounty', view: 'side', t: 'The bounty desk', sub: 'Bounty Clerk, Marrowgate. Any time.', roots: ['bounty'] }, q('rookq', 'Osric Saltmonger, Marrowgate, after the road', ['rook_start', 'rook_end']), q('copse', 'Reeve Halloran, Marrowgate, after the road', ['copse_start', 'copse_end']), q('pit', 'Mother Teague, Marrowgate', ['pit_start', 'pit_one', 'pit_two', 'pit_three', 'pit_end', 'pit_pay']), q('hag', 'Eel-Mother Dunla, Stiltmarsh in the Weeping Fen', ['hag_start', 'hag_altar', 'hag_end']), q('cooling', 'Forge-Aunt Sabela, Kilnrest in the Cinder Reach', ['cooling_start', 'cooling_end']), q('granaryq', 'Clerk Odile, Ironhold in the Iron Vale', ['granary_start', 'granary_end']), q('tide', 'Speaker Ysolt, Veilhold in Frostveil', ['tide_start', 'tide_end']), q('bell', 'Brother Tam, Highperch in the Stormspine', ['bell_start', 'bell_end']),
  q('foesera', 'Osric Saltmonger, Marrowgate, after the ward, if you turned Sera away', ['foe_sera_start', 'foe_sera_meet', 'foe_sera_beaten']), q('foebrannoc', 'Reeve Dobbin, Hollowmere, after the ward, if you sold Brannoc or sent him off', ['foe_brannoc_start', 'foe_brannoc_meet', 'foe_brannoc_beaten']), q('foeisolde', 'Pim Tallow, Marrowgate, after the ward, if you burned it and turned Isolde away', ['foe_isolde_start', 'foe_isolde_meet', 'foe_isolde_beaten']), q('foecorvane', 'Reeve Halloran, Marrowgate, after the Keep, if you tricked, shamed or sent Corvane away', ['foe_corvane_start', 'foe_corvane_meet', 'foe_corvane_beaten']),
  people('brannoc', 'Brannoc Vale', 'In the barn at Hollowmere, once the night attack is over. Level 6.'), people('sera', 'Sera Quill', 'She cuts your purse at the gate of Marrowgate. Level 9.'), people('isolde', 'Isolde Marrow', 'Behind the cellar grate of the ward in Marrowgate. Level 13.'), people('corvane', 'Corvane Hest', 'She leads the levy at Hollowmere, and is waiting outside the Sunken Keep forty levels later.'),
  voice('oressa', 'Oressa the Shield', 'Grows when you protect people and it costs you.'), voice('kharuun', 'Kharuun the Crowned', 'Grows when you take charge, territory or credit.'), voice('sill', 'Sill the Wanderer', 'Grows when you walk away and stay unowned.'), voice('maelis', 'Maelis the Kind Liar', 'Grows when you lie well, bargain and pull strings.'), voice('dray', 'Dray the Butcher', 'Grows when you choose the blade and there was another way.'), voice('ithe', 'Ithe the Witness', 'Grows when you ask, tell the truth and look closely.')
];
export type Way = { to: string; l?: string };
const w = (to: string, l?: string): Way[] => [{ to, l }];
/** `scene` is where talking ends, `scene#2` is one option, and `scene#` is any other option there that ends the talk. */
export const NEXT: Record<string, Way[]> = {
  intro: [{ to: 'maeve_start' }, { to: 'pell_start', l: 'You stop to talk to Pell' }], maeve_plan: w('place:field'), 'dig_two#': w('collapse'), collapse: w('mantle_find'), mantle_go: w('fight:warden'), mantle_late: w('place:home'),
  levy_done: w('maeve_night'), maeve_n4: w('night_start'), night_a4: w('brannoc_found'), bran_end: w('place:gate'), purse_cut: w('sera_caught'), sera_done: w('morrow_meet'),
  morrow_learn: [{ to: 'morrow_decide' }, { to: 'ward_window', l: 'You listen at the cellar grate' }], window_end: w('morrow_decide'), ward_fin2: w('keep_start'), keep_door: w('place:keep'), ald_g: w('corvane_gate'), act_end: w('plan:roads'),
  goat_go: w('goat_found'), goat_sit: w('goat_end'), goat_rope: w('goat_end'), goat_kill: w('goat_end'), cough_help: w('place:herbs'), widow_go: [{ to: 'ghost', l: 'You go at night' }, { to: 'ghost_day', l: 'You go in daylight' }], 'ghost_day#2': w('ghost'), ghost_a: w('widow_end'), ghost_b: w('widow_end'), ghost_c: w('widow_end'),
  'well_start#2': w('fight:well'), well_words: w('fight:well'), tusk_go: w('fight:tusk'), 'rook_start#3': w('fight:rooks'), 'rook_want#1': w('fight:rooks'), rook_adv: w('fight:rooks'), 'copse_start#1': w('fight:copse'), copse_tolley: w('fight:copse'), pit_go: w('pit_one'), 'pit_end#': w('pit_pay'), hag_go: w('fight:witches'), hag_c: w('hag_end'), hag_t: w('hag_end'), hag_m: w('hag_end'), hag_f: w('hag_end'), hag_b: w('hag_end'),
  'cooling_start#': w('fight:golems'), cooling_want: w('fight:golems'), 'granary_start#': w('fight:granary'), granary_why: w('fight:granary'), granary_rep: w('fight:granary'), 'tide_start#': w('fight:tide'), tide_want: w('fight:tide'), 'bell_start#': w('fight:bell'), bell_maybe: w('fight:bell'), bell_worth: w('fight:bell'),
  foe_sera_go: w('foe_sera_meet'), foe_brannoc_go: w('foe_brannoc_meet'), foe_isolde_go: w('foe_isolde_meet'), foe_corvane_go: w('foe_corvane_meet')
};
/** Links that do not come from a scene ending. */
export const ALSO: [string, string, string][] = [['isolde_ask#1', 'isolde_waits', 'You go back for her later'], ['place:home', 'pell_mantle', 'You talk to Pell on the way']];
export const PLACES: Record<string, { t: string; sub: string; next: Way[] }> = {
  'place:field': { t: 'The Broken Shields', sub: 'Dig for scrap where the iron shows', next: w('fight:dogs') }, 'place:home': { t: 'Home to Hollowmere', sub: 'There are horses in the square', next: w('levy') }, 'place:gate': { t: 'The road to Marrowgate', sub: 'A day’s walk north', next: w('purse_cut') }, 'place:keep': { t: 'The Sunken Keep', sub: 'Nine rooms down', next: w('fight:aldric') }, 'place:herbs': { t: 'Among the old graves', sub: 'Gather five redthread herbs', next: w('cough_end') }
};
export const FIGHTS: Record<string, { t: string; sub: string; win?: string; lose?: string }> = {
  dogs: { t: 'Feral hounds', sub: 'Two of them, level 1', win: 'dig_two' }, warden: { t: 'The Forgotten Warden', sub: 'Boss, level 6', win: 'place:home' }, levyfight: { t: 'Three levy soldiers', sub: 'Level 4', win: 'levy_won', lose: 'levy' }, nightwave: { t: 'The Hollow, first wave', sub: 'Five of them, level 5', win: 'night_two', lose: 'night_start' }, nightwave2: { t: 'The Hollow, second wave', sub: 'Five of them, level 6', win: 'night_after', lose: 'night_start' },
  morrow: { t: 'Doctor Morrow', sub: 'Boss, level 14', win: 'morrow_dead', lose: 'morrow_decide' }, aldric: { t: 'Aldric the Unthroned', sub: 'Boss, level 48', win: 'aldric_end' }, corvane: { t: 'Captain Corvane', sub: 'Boss, level 46', win: 'corvane_beaten', lose: 'corvane_gate' },
  well: { t: 'The Weeping Well', sub: 'Dungeon, level 22', win: 'well_end' }, tusk: { t: 'The Tuskfather', sub: 'Field boss, level 38', win: 'tusk_end' }, rooks: { t: 'Rook’s Rest', sub: 'Bandit camp, level 16', win: 'rook_end' }, copse: { t: 'Gallows Copse', sub: 'Deserters’ camp, level 20', win: 'copse_end' }, pit1: { t: 'Round one', sub: 'Three brawlers, level 20', win: 'pit_two', lose: 'pit_one' }, pit2: { t: 'Round two', sub: 'Three soldiers, level 22', win: 'pit_three', lose: 'pit_one' }, pit3: { t: 'The champion', sub: 'Level 25', win: 'pit_end', lose: 'pit_one' },
  witches: { t: 'Hagstone Ring', sub: 'Bog folk, level 85', win: 'hag_altar' }, golems: { t: 'Two Ember Golems', sub: 'Level 170', win: 'cooling_end' }, granary: { t: 'The Sealed Granary', sub: 'Dungeon, level 350', win: 'granary_end' }, tide: { t: 'The Glass Tomb', sub: 'Dungeon, level 500', win: 'tide_end' }, bell: { t: 'The Hall of Struck Bells', sub: 'Dungeon, level 660', win: 'bell_end' },
  turn_brannoc: { t: 'Brannoc, against you', sub: 'He fights with all that he learned beside you', win: 'beaten_brannoc', lose: 'lost_brannoc' }, turn_sera: { t: 'Sera, against you', sub: 'She brings friends', win: 'beaten_sera', lose: 'lost_sera' }, turn_isolde: { t: 'Isolde, against you', sub: 'She and the dark', win: 'beaten_isolde', lose: 'lost_isolde' }, turn_corvane: { t: 'Corvane, against you', sub: 'She brings two soldiers', win: 'beaten_corvane', lose: 'lost_corvane' },
  foe_sera: { t: 'Sera, the Magpie', sub: 'Boss, level 20 or more', win: 'foe_sera_beaten', lose: 'foe_sera_meet' }, foe_brannoc: { t: 'Brannoc, at the door', sub: 'Boss, level 22 or more', win: 'foe_brannoc_beaten', lose: 'foe_brannoc_meet' }, foe_isolde: { t: 'Isolde, in the ash', sub: 'Boss, level 24 or more', win: 'foe_isolde_beaten', lose: 'foe_isolde_meet' }, foe_corvane: { t: 'Corvane, on leave', sub: 'Boss, level 56 or more', win: 'foe_corvane_beaten', lose: 'foe_corvane_meet' }
};
/** The scene where each companion is first seen, whether or not you know who they are yet. */
export const FIRST: Record<string, string> = { brannoc: 'brannoc_found', sera: 'purse_cut', isolde: 'ward_window', corvane: 'levy' };
/** Fights that go by another name inside the game. */
export const TAGS: Record<string, string> = { deserters: 'copse', witchring: 'witches', ember_golem: 'golems', tuskfather: 'tusk', weepwell: 'well', glasstomb: 'tide', thunderhall: 'bell' };
/** Short endings that several scenes share. Each of those scenes shows them as its own. */
export const SHARED = ['lost_end', 'cho_quiet', 'cooling_fin'];
export const TITLES: Record<string, string> = {
  intro: 'Thirty years without a bearer', maeve_start: 'Forty-one crowns short', maeve_plan: 'Maeve sends you to dig', dig_two: 'The hand under the shield',
  collapse: 'The ground gives way', mantle_find: 'The man against the wall', mantle_on: 'The Choir asks what you want', mantle_go: 'Something hears them talking',
  pell_start: 'Pell can’t come digging', levy: 'The levy arrives', levy_warn: 'Corvane lets it go', maeve_night: 'Maeve asks about your arm',
  maeve_n4: 'Maeve mentions a doctor', levy_won: 'Corvane calls her men off', pell_mantle: 'Pell sees the Mantle', night_start: 'They come through the pasture',
  night_start2: 'They want the Mantle', night_two: 'All the doors stay shut', night_after: '“Are we finished?”', night_a4: 'A crash from the barn',
  brannoc_found: 'The man holding a door', bran_end: 'Bread for the road', purse_cut: 'Your purse goes missing', sera_caught: 'Behind the cooper’s stack',
  sera_join: 'Sera wants a third', morrow_meet: 'Doctor Morrow', morrow_learn: 'A wish that outlived its owner', morrow_decide: 'What happens to the ward?',
  morrow_dead: 'The doctor writes down the time', ward_ash: 'Four notes, then a fire', ward_fin: 'Did you leave Sera in trouble?', ward_sera: 'Sera turns up',
  ward_fin2: 'A voice from the east', isolde_ask: 'Does Isolde come with you?', ward_window: 'The cellar grate', window_end: '“Do it tonight”',
  isolde_waits: 'Isolde is still here', keep_start: 'Halloran and the Keep', keep_door: 'The door untied itself', aldric_end: 'Aldric looks at you',
  ald_g: 'Nobody inside the armour', corvane_gate: 'Forty soldiers in neat rows', corvane_beaten: 'Corvane on one knee', act_end: 'The threads you have pulled',
  corv_sworn: 'Corvane asks for orders', tip_awaken: 'Ithe explains awakening (level 25)', dobbin_after: 'Mostly buttons', goat_start: 'Hob has lost Duchess',
  goat_go: '“That’s her”', goat_found: 'Duchess and the Hollow', goat_sit: 'You let them be', goat_end: 'What do you tell Hob?',
  goat_end_h: 'Duchess is home', goat_rope: 'It hands you the rope', cough_start: 'Only a cough', cough_end: 'Five sprigs',
  cough_done: 'The ladle', widow_start: 'A letter for a dead man', widow_go: '“Wait until it’s night”', ghost: 'The man in the hedge',
  widow_end: 'It’s all over your face', widow_t: 'It was Lotte', widow_l: 'She lets you be kind', ghost_day: 'An ordinary afternoon',
  well_start: 'The well says words', well_end: '“Was there somebody down there?”', tusk_start: 'Three fingers left', tusk_go: 'Where to find him',
  tusk_end: '“Was he old?”', tusk_a: 'She unstrings her bow', bounty: 'The bounty desk', rook_start: 'No salt',
  rook_end: 'The street smells of bacon', copse_start: 'Deserters on the fen road', copse_end: '“How many of them were there?”', pit_start: 'Have you ever hit somebody for money?',
  pit_go: 'Come round to the east side', pit_one: '“What do we call you?”', pit_go1: 'Mind the furniture', pit_two: 'Round two',
  pit_three: 'Her nephew, Barnaby', pit_end: '“Can I stop now, Auntie?”', pit_pay: 'He wanted to be a baker', hag_start: 'This spring they sent a list',
  hag_go: 'Through the bog folk', hag_altar: '“RENT”', hag_end: 'The mud’s gone down', cooling_start: 'A cold kiln',
  cooling_end: 'The kiln takes a breath', granary_start: 'Look at the wall', granary_end: 'Nine winters of wheat', tide_start: 'Somebody is knocking',
  tide_end: '“Did you see who it was?”', bell_start: 'The bell nobody has struck', bell_end: '“Did you hear anything?”', camp_brannoc: 'Talking to Brannoc',
  bran_cold: 'He’d rather not talk', bran_t2b: 'He’s never told anybody', bran_love2: 'The size of a loaf of bread', doubt_brannoc: 'Brannoc has a question',
  break_brannoc: 'Is there something Brannoc can’t forgive?', turn_brannoc: 'Brannoc stands in the road', beaten_brannoc: 'Brannoc puts the hammer down', lost_brannoc: 'You wake under a blanket',
  leave_brannoc: 'Brannoc has packed', leave_b2: '“Look after yourself”', camp_sera: 'Talking to Sera', sera_cold: 'Only here for the money',
  sera_t3b: 'She goes to check a tree', doubt_sera: 'Sera has been counting', break_sera: 'Is there something Sera can’t forgive?', turn_sera: 'An arrow between your feet',
  beaten_sera: 'Sera with a broken bow', lost_sera: 'Your boots are on the wrong feet', leave_sera: 'Leaving without stealing anything', camp_isolde: 'Talking to Isolde',
  iso_cold: 'Her notes about you', doubt_isolde: 'Isolde closes her notebook', break_isolde: 'Is there something Isolde can’t forgive?', turn_isolde: 'All the shadows point at her',
  beaten_isolde: '“That didn’t work”', lost_isolde: 'You wake inside a circle', leave_isolde: 'Nothing left to write down', camp_corvane: 'Talking to Corvane',
  cor_cold: 'She has served worse', cor_love2: 'She checked in three volumes', doubt_corvane: 'Corvane raises a concern', break_corvane: 'Is there something Corvane can’t forgive?',
  turn_corvane: 'A warrant for your arrest', beaten_corvane: 'Corvane straightens her collar', lost_corvane: 'Unfit to travel', leave_corvane: 'Corvane resigns, in writing',
  choir_oressa: 'Listening to Oressa', choir_kharuun: 'Listening to Kharuun', choir_sill: 'Listening to Sill', choir_maelis: 'Listening to Maelis',
  choir_dray: 'Listening to Dray', choir_ithe: 'Listening to Ithe',
  foe_sera_again: 'Most people take the hint', foe_brannoc_again: 'He did try to put you down gently', foe_isolde_again: 'You got up again', foe_corvane_again: 'She’s had the grass seen to',
  foe_sera_start: 'She leaves a receipt', foe_sera_go: 'You’ll notice that you’ve stopped', foe_sera_meet: 'A sign that says “Toll”', foe_sera_ask: 'What do you say to Sera?', foe_sera_fight: 'She’s been practising', foe_sera_beaten: 'Sera sits on her sign',
  foe_brannoc_start: 'The man in the barn', foe_brannoc_go: 'It’s a very good door', foe_brannoc_meet: 'Brannoc won’t move', foe_brannoc_ask: 'What do you say to Brannoc?', foe_brannoc_fight: 'This door stays as it is', foe_brannoc_beaten: 'Still in front of the door',
  foe_isolde_start: 'Names under the door', foe_isolde_go: 'It’s always cold there now', foe_isolde_meet: 'Forty-two candles', foe_isolde_ask: 'What do you say to Isolde?', foe_isolde_fight: 'The candles go out', foe_isolde_beaten: 'Isolde looks for her page',
  foe_corvane_start: 'A letter in triplicate', foe_corvane_go: 'She’s marked where to stand', foe_corvane_meet: 'A neat square of grass', foe_corvane_ask: 'What do you say to Corvane?', foe_corvane_fight: 'On three', foe_corvane_beaten: 'She left her left side open'
};
