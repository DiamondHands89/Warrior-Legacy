// Everything that is sold for real money: what it is called on the receipt, and its price in US cents.
// The game and the payment service both read this file, so the price on the button is the price that is charged.
// To change a price, change it here: nothing else has to be touched.
const GOODS = {
  // Outfits
  w_ronin: ['Outfit: The Straw Hat’s Debt', 499], w_swan: ['Outfit: Swan of the Ninth Lake', 799], w_drake: ['Outfit: Cinderwyrm', 799], w_fox: ['Outfit: Five-Tail Shrinekeeper', 799], w_moth: ['Outfit: The Moth Witch', 799], w_drums: ['Outfit: Thunder’s Apprentice', 699],
  w_corsair: ['Outfit: Admiral of No Fleet', 499], w_frost: ['Outfit: The Winter Sovereign', 699], w_gear: ['Outfit: Keeper of the Hours', 699], w_lantern: ['Outfit: The Lamplighter’s Long Walk', 599], w_wolf: ['Outfit: Last of the Grey Pack', 599], w_bone: ['Outfit: The Ossuary Prince', 699],
  w_rose: ['Outfit: Duellist of the Rose Court', 599], w_sun: ['Outfit: Herald of the Long Noon', 799], w_shade: ['Outfit: Nobody in Particular', 399], w_stag: ['Outfit: The Hollow Stag', 599], w_tide: ['Outfit: Court of the Sunken Bell', 699], w_fool: ['Outfit: The Regent’s Last Fool', 399],
  w_banner: ['Outfit: Marshal of Two Banners', 599], w_kite: ['Outfit: The Kitemaker’s Child', 499], w_glass: ['Outfit: Saint of Broken Glass', 599], w_sand: ['Outfit: Walker of the Glass Dunes', 499], w_scale: ['Outfit: What the River Kept', 699],
  w_peacock: ['Outfit: The Ambassador’s Better Half', 899], w_scare: ['Outfit: The Scarecrow Who Left', 599], w_diver: ['Outfit: Salvage Rights', 799], w_puppet: ['Outfit: Cut the Strings', 699], w_spider: ['Outfit: Lady of Eight Appointments', 899], w_tin: ['Outfit: The Tin Lieutenant', 699],
  w_shogun: ['Outfit: General of the Empty Castle', 799], w_bee: ['Outfit: Her Majesty’s Beekeeper', 799], w_rabbit: ['Outfit: The Rabbit in the Moon', 799], w_toad: ['Outfit: The Toadstool Parson', 599], w_phoenix: ['Outfit: Third Time’s the Charm', 999], w_plague: ['Outfit: The Doctor Will See You', 599],
  w_ram: ['Outfit: The Shepherd Who Won', 499], w_opera: ['Outfit: The Ghost in Box Five', 499], w_pumpkin: ['Outfit: The Harvest Collects', 599], w_koi: ['Outfit: The Carp That Climbed', 799], w_stars: ['Outfit: The Night Accountant', 899], w_queen: ['Outfit: The Queen of Somewhere', 699],
  w_lion: ['Outfit: Pride of the Southern Gate', 699], w_parasol: ['Outfit: Rain on the Ninth Bridge', 599], w_crow: ['Outfit: The Seventh of Seven Crows', 799], w_organ: ['Outfit: The One-Person Choir', 799], w_tree: ['Outfit: The Orchard Walks at Night', 899], w_needle: ['Outfit: The Tailor’s Revenge', 599],
  w_wax: ['Outfit: Vigil', 599], w_bull: ['Outfit: The Maze’s Only Resident', 499], w_turtle: ['Outfit: Older Than the River', 699], w_scorp: ['Outfit: The Sting in the Tale', 699], w_ship: ['Outfit: The Ship Herself', 899], w_storm: ['Outfit: Partly Cloudy', 499],
  w_weigher: ['Outfit: The Weigher of Hearts', 799], w_chef: ['Outfit: Knife Skills', 499], w_cuckoo: ['Outfit: On the Hour', 699], w_letters: ['Outfit: Dead Letter Office', 599], w_cactus: ['Outfit: The Last Green Thing', 499], w_fans: ['Outfit: Four Winds, One Dancer', 799],
  // Gear
  s_storm: ['Gear: Stormglass arms', 799], s_briar: ['Gear: Briar arms', 799], s_ember: ['Gear: Wyrmtooth arms', 799], s_moon: ['Gear: Halfmoon arms', 799], s_grave: ['Gear: Gravegilt arms', 799],
  // Experience
  x_three: ['Keen Mind, 3 hours', 99], x_twelve: ['Keen Mind, 12 hours', 299], x_forty: ['Keen Mind, 40 hours', 799],
  // Twice the price of a Keen Mind, and twice that again
  y_three: ['Sharp Mind, 3 hours', 198], y_twelve: ['Sharp Mind, 12 hours', 598], y_forty: ['Sharp Mind, 40 hours', 1598], z_three: ['Powerful Mind, 3 hours', 396], z_twelve: ['Powerful Mind, 12 hours', 1196], z_forty: ['Powerful Mind, 40 hours', 3196],
  x_drill: ['Company Drill, 10 hours', 299], x_seal: ['The Scholar’s Seal', 999],
  // Materials and supplies
  p_smith: ['Smith’s crate', 199], p_forge: ['Master smith’s wagon', 499], p_silk: ['Bolt of Choir Silk', 599], p_field: ['Field surgeon’s chest', 199], p_camp: ['Quartermaster’s hamper', 199], p_grand: ['The whole supply train', 999],
  // Gilt Threads and auras
  g_100: ['100 Gilt Threads', 99], g_550: ['550 Gilt Threads', 499], g_1200: ['1,200 Gilt Threads', 999], g_2600: ['2,600 Gilt Threads', 1999],
  u_fire: ['Surge aura: Emberborn', 199], u_frost: ['Surge aura: Rimeborn', 199], u_wind: ['Surge aura: Galeborn', 199], u_stone: ['Surge aura: Stoneborn', 199], u_venom: ['Surge aura: Thornborn', 199],
  // Premium passives: never less than five dollars each, and all sixteen for a hundred
  v_diamond: ['Passive: Diamond Defense', 999], v_burning: ['Passive: Burning Aura', 999], v_sky: ['Passive: Skywalk', 999], v_flash: ['Passive: Flash Step', 999], v_notyet: ['Passive: Not Yet', 799],
  v_tithe: ['Passive: Red Tithe', 799], v_hands: ['Passive: The Choir’s Hands', 799], v_crown: ['Passive: Crown of Nine Bolts', 799], v_reach: ['Passive: The Long Arm', 799], v_second: ['Passive: The Borrowed Second', 799],
  v_well: ['Passive: The Bottomless Well', 799], v_host: ['Passive: One Heart, Many Hands', 799], v_inch: ['Passive: The Last Inch', 799], v_other: ['Passive: The Other You', 799], v_heavy: ['Passive: As Heavy as History', 799],
  v_golden: ['Passive: The Golden Hand', 799],
  // Premium skills, and all eighteen together
  t_everysword: ['Skill: Every Sword There Ever Was', 699], t_oneline: ['Skill: One Line, Drawn Once', 699], t_secondsun: ['Skill: The Second Sun', 699], t_wyrmroad: ['Skill: The Cinderwyrm’s Road', 699], t_longnight: ['Skill: The Long Night', 699],
  t_cathedral: ['Skill: A Cathedral, Briefly', 699], t_thirtythree: ['Skill: Thirty-Three Thunders', 699], t_straightroad: ['Skill: The Straightest Road There Is', 699], t_mountain: ['Skill: The Mountain Comes to You', 699], t_groundmouth: ['Skill: The Ground Has a Mouth', 699],
  t_stormeye: ['Skill: The Eye of It', 699], t_swansover: ['Skill: The Swans Go Over', 699], t_nineofyou: ['Skill: Nine of You', 699], t_looksback: ['Skill: What Looks Back', 699], t_letmorning: ['Skill: Let There Be Morning', 699],
  t_sixwings: ['Skill: Six Wings', 699], t_gardenwakes: ['Skill: The Garden Wakes', 699], t_threeheads: ['Skill: Three Polite Heads', 699],
  // Bundles
  k_start: ['Traveller’s bundle', 799], k_arms: ['The full armoury', 2499], k_robe: ['The full wardrobe', 9999], k_pass: ['All sixteen premium passives', 10000], k_arts: ['All eighteen premium skills', 7999],
};
export default GOODS;
