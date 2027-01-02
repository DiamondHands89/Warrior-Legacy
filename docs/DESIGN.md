# Design

## Decisions so far

| Topic | Choice |
|---|---|
| Look | Anime characters (two-tone light, ink outlines, drawn faces) in a stylised low-poly world, third person |
| World | Ruined mythic land with rival warrior bloodlines and anime-scale power |
| Hero | A nobody, shaped by moral choices into a hero, tyrant, nomad or something else |
| The Mantle | A small mark engraved in the forearm: six fine lines tied in a knot around an empty middle. A choir of past bearers lives in it. It moves to its bearer by itself, cannot be lent, and will not stay under a sleeve. It blazes in the colour of the Surge. It gives capacity, not power, and feeds whichever voice you listen to |
| Morality | Four hidden axes (mercy, order, ambition, truth), shown only as titles |
| Companions | Loyalty and romance. They can leave, betray you or die. Up to six travel with you; the party fills slowly as the story goes on |
| Voice | Dry wit, in full and natural sentences. Short lines are for effect, not habit |
| Combat | Souls-like defence, anime offence |
| Money | Gold, plus Gilt Threads, which are earned in play and can also be bought. A shop for real money sells outfits, gear that keeps to its owner’s level, premium skills and passives, experience, materials and Gilt. Nothing in the story and no place is behind it, and every premium skill and passive can also be earned on Legend |

## Systems

- **Stats:** might, vigour, finesse, arcana, spirit, resolve. Every class begins with 72 in all and grows by the same amount a level. Three points a level on top. Levels stop at 999, then read "Max Level".
- **Levelling** (`src/game/pace.ts`): what a level costs grows faster than what a foe of that level gives. Ten levels from 200 take many times as long as the first ten, also against foes of the same level. Keen, Sharp and Powerful Mind multiply experience by two, three and five for an hour of play.
- **Awakenings:** at levels 25, 60, 100, 200 and 400 (`AWAKE_LV`). At each one a hero chooses between the two of their class and the next step of any of nine roads (`src/data/roads.ts`), one for each element, open to every class. Staying on a road makes it stronger.
- **Skills:** nine elements, ten ranks, with changes at ranks 4 and 8. Learned with points, bought as tomes, or found as relics. Eighteen premium ones, two for each element, are drawn in `src/engine/arts.ts`.
- **Passives** (`src/data/passives.ts`): from level 50, switched on in a limited number of places. Some are bought as tomes for gold, some come from feats counted in play (`src/game/feats.ts`), and sixteen premium ones are bought, or earned by a hard feat that only counts on Legend.
- **Being hit** (`src/engine/react.ts`): which way a body moves depends on the side the blow came from and on what kind of blow it was, for the hero, companions and foes alike.
- **Defence:** a block costs stamina and can break. A block just before a hit parries. White glints can be parried, red ones must be evaded. A late evade slows time.
- **Shots:** can be deflected from any side with one tap of block, and fly off the way the stick is held at that moment, or else straight ahead of the hero. With a target locked on and no direction held, facing it sends the shot at it. An arc closes around the player from the side of each incoming shot and turns white when it is time to tap. Ranged foes take turns, so separate shots never arrive together. The window is 0.42, 0.36 or 0.30 seconds by difficulty; mashing narrows it.
- **Enemy levels:** each region has a band. Enemies never fall below about half the player's level.
- **Dungeons:** built from a seed. Rooms already cleared stay clear after a defeat, until the whole place is done.
- **Fairness:** hits within 0.28 seconds of each other are cut to 35%, so volleys cannot kill in one go. Few enemies attack at once.
- **Dying:** you wake with at least two draughts, so a hard fight does not get harder each time you lose it.

## Controls

- Every key, mouse button and gamepad button can be moved (`src/core/binds.ts`). Up to three keys for each thing. A key that is given to something is taken from whatever had it, and the page says so; on a gamepad the two trade places. Esc always opens the menu, and Ctrl is refused because Ctrl and W together would close the browser tab.
- Only changes are stored, with the other settings, so new defaults reach everybody who has not touched them.
- Texts name keys by what they do (`{attack}`, `{walk}`), so tips and labels show the player's own keys.
- Touch has four layouts and a free one (`src/core/layouts.ts`). Standard is the first and the default. Upright and sideways are arranged separately. `tests/data.mjs` checks that no two buttons touch, leave a small phone or lie under the small map.

## Shop

- **What is sold** is in `src/data/shop.ts`, and what it costs in `till/goods.js`. The pictures in `src/ui/fits/` come from `node tools/fits.mjs`.
- **Rules:** the price and the exact contents are shown before paying. No chance, no countdowns, no prices in an invented currency for what costs real money. Everything can be tried on first, on your own hero.
- **Outfits** (`src/data/outfits.ts`, shapes in `src/engine/attire.ts` and `src/engine/wardrobe.ts`) change looks only, and each has its own outline. **Sets** (`src/data/arms.ts`) are a weapon, gloves and a charm at their owner’s level, so the best finds stay better. Balanced arena fights ignore all gear.
- **Experience** comes as vials that run only while you play. The Scholar’s Seal adds a quarter for good.
- **Orders** are kept by `src/game/shop.ts`. Lasting things count for every legacy on the device; supplies go once to the legacy they were bought for.
- **Opening it** needs the owner’s own accounts: see `till/README.md`. Until then it is open for practice: everything can be bought with pretend money, says so, and can be handed back under Purchases. `?shop=off` closes it.

## Clothes for gold

Every town has a tailor (`src/data/clothes.ts`, `src/ui/tailor.ts`). A cut is a set of garments with an outline of its own; 56 of them, eight from each town. Each town has four dyes, and its tailor sells the town’s own cuts and four from elsewhere in them. Whatever has been bought hangs under Gear, Clothes. Most passers-by wear what is sold in their town.

## Companions

- **Party:** six places (`PARTY_MAX` in `src/game/company.ts`). Everyone else waits at camp and still learns a little from each fight.
- **Growth:** a companion has their own level, a choice of focus, and six steps that change their skills, stats and clothes. A step needs a level, enough trust, and enough foes beaten side by side (`TOGETHER`), and only one can come at a time. The Party screen shows what the next step needs.
- **Deals:** a companion can have terms (`DEALS` in `src/game/company.ts`). Sera asks for a third: agree, and every fight pays a third less in gold, experience and finds while she’s with you, but she learns faster. Refuse, and she either comes along out of respect or is turned away for good.
- **Trust:** at -20 they warn you (`doubt_<id>`). At -40 they have had enough (`break_<id>`), and your choices and history decide whether they leave quietly, rob you, or attack. A companion who turns fights with the level and skills you helped them earn (the `turn_<id>` foe), others who distrust you may join them, and they yield before dying, so their fate is yours to choose.
- **Turned away:** somebody you chose not to travel with can come back as an adversary in a side quest (`src/story/foes.ts`), never in the main story. Sera, Brannoc and Isolde can appear after the ward, and Corvane after the Keep. Each can be settled by talking or fought at 85% of your level or more, and anyone you beat can still be asked along. Losing lets you try again. Corvane has no quest if you parted on good terms, and Isolde has none if she stayed at the ward, because she can still join.

## Memories

The Memories page shows every choice a legacy has made as a thread: what was said, what you answered, what else was open, and what came of it. The hidden axes stay hidden. A finished chapter can be lived again, either as you were when it began or as you are now. That happens in a copy (`src/game/past.ts`): the legacy it came from is never changed, and the result can be kept as a new legacy. Snapshots are stored beside the save, not in save codes.

## Cutscenes

Cutscenes are played by the game itself (`src/films/`), with your own hero, clothes and companions, and with whatever your choices led to. Nothing has to be downloaded for them. They go on by themselves or line by line (the button at the top, or Settings), can be skipped up to the next question, and can be watched again under Memories, where nothing that happens is saved and the fights are left out. Battles are staged up to a turning point and then handed over, with everybody where the picture left them. Some have a timed press. Missing one costs nothing, and hitting one weakens somebody in the fight that follows. Settings can do the presses for you.

## The Arena

Reached from the title and from the menu. Fights use copies of heroes, so nothing in a legacy can be won or lost there, with one exception: which raid levels are open.

- **Modes:** duel, team battle (a hero and up to six companions a side) and clan raid. Each can be balanced (same level, same gear, any skill up to level 100) or unbalanced (everybody as they are).
- **Heroes:** your own legacies and six ready-made ones. Six hired blades stand in for companions nobody has met yet.
- **The computer** fights as a hero with the same moves and rules as a player, at three strengths (`src/arena/rival.ts`).

### Raids

- **Levels:** 18, in a fixed order (`LADDER` in `src/data/raids.ts`), from level 10 to 999. Clearing one opens the next. A raid never adjusts to whoever turns up, neither to their level nor to how many they are. It is made for four heroes of its level.
- **What counts:** only an unbalanced win with a hero from one of your legacies opens the next level. Balanced raids, ready-made heroes and helping with a level you have not reached are practice.
- **Six raids, met three times each.** Coming back, they have more health and strength and ask for more in less time. Each has one trick of its own (`Trick`): bells that wake each other, a beast that feeds on the fallen, vents, anchors, a boss that calls for help, and carriers bringing coal. Two are dungeons.
- **Empty places** can be filled by the computer with heroes as strong as the players, or left empty.
- **Clans** (`src/arena/clan.ts`) have a name, a sign, a list of heroes and best times. There is no server, so every member's device keeps a copy, and copies are merged when members meet.
- **Balance** comes from many raids fought by four heroes the computer moved. `SIZE`, `RANK` and each raid's `hp` and `hit` hold the result.

### Between players

- Devices talk to each other directly (WebRTC). An invitation and an answer are passed on by the players themselves, as links or codes. Two public STUN servers are asked once for a device's own address. Some mobile networks do not allow direct connections; short room codes or a relay would need a server.
- One player is the host, who sets the rules, keeps the clock and moves everything that is not a hero. Whether a hero is hit is decided on the machine that hero belongs to, so a parry made in time is always a parry.
- Everything that arrives is checked before use (`readCard`, `readRule`, `readClan`, `Link`). Raise `TONGUE` in `src/arena/room.ts` when what machines say to each other changes.
- Twelve seconds of silence count as gone. In a raid the computer then takes over that hero; in other fights it ends. When a page is hidden, the computer stands in for its player.

## Sound

Every effect and piece of music is generated in code when it is needed; there are no audio files. iPhones mute web audio when the silent switch is on, so the game asks for a playback session and keeps a silent track running. Settings has a sound test with a level meter.

## The engine

Everything that draws and moves is in `src/engine`, and none of it knows about this game: nothing in there imports from outside its folder, and `tests/data.mjs` checks that. The game hands it a world (`src/data/land.ts`), looks, and a stage for the large skills (`src/engine/stage.ts`, which `Game` fits).

The same engine is in the Diamond-Engine repository, where other games take it from and add to it, in sessions of their own. After any change to graphics or animation here, run `node tools/engine.mjs` with that repository cloned beside this one. It carries what changed here over there and what changed there back here, builds it and runs the tests. `tools/engine.json` remembers what the two last had in common, so that nobody's work is overwritten. Where both sides changed the same lines it stops and says so: settle that over there and run it again with `--back`. Then add a line to the changelog over there, and commit and push both, Diamond-Engine first. `--check` only says what differs. The game keeps its own copy because its page is built where a private repository cannot be reached.

Version 0.2.0 came from Diamond Verse, and `lineage.ts` (families, and people who grow old) from Echo Life. From here came the cutscenes (`film.ts`), armies (`crowd.ts`), horses, and people made of light. Both are all here, though this game does not use it yet: 24 breeds of creature (`breeds.ts`, `creature.ts`), battles by turns (`battle.ts`, `arena.ts`), landmarks (`sites.ts`), 23 more plants and things (`flora.ts`), portraits (`portrait.ts`), and a camera and crowd for games with a map of their own (`roam.ts`). A `Look` also takes `ears`, `tail` and `crown`, and `env.moon` makes the nights brighter. The guide in Diamond-Engine explains each. What the game does not import is left out of its page.

## Characters

Everything is generated in code; there are no model or animation files.

- `src/engine/toon.ts` builds smooth weighted meshes from tubes, sheets and locks, and holds the two-tone material and the ink line.
- `src/engine/figure.ts` lists what people can look like: eight physiques with muscle, weight, waist, frame and height on scales of their own (a feminine build adds separate scales for the chest and for the hips, seat and thighs; children never have either), six face shapes, noses, eyes, lips and brows, four hair textures, about fifty hairstyles (afros, locs, braids and more), a length, height or size for each of them (`hlen`, from 0 to 1, where the middle is the style as drawn), and eleven kinds of beard. The creator offers all of it, and passers-by draw from the same lists by region.
- `src/engine/body.ts` turns a `Look` into a body, clothes, beast or weapon; `head.ts` makes the head, hair and beard (long hair is laid on the body underneath, armour included, so it never sinks in), and `golem.ts` carves giants, vents and anchors out of single stones. Everybody full-grown is drawn on a plain figure and stretched from the hip down for long, heroic legs. Children keep a child's build. Faces are drawn on a canvas with four expressions: calm, blink, fighting, hurt.
- `src/engine/settle.ts` makes hair and clothes agree, whatever the style and its length: a hat presses hair flat, a headband cinches it, a bow sits on top of it, a shawl lies under it, a high collar or a cape swallows it, and a pack hangs over it. It works on the finished points, so a new hat only has to be listed there.
- `src/engine/cloth.ts` paints one mask sheet per kind of outfit: seams, folds, muscle, trim and second cloth. The shader tints it with each person's own colours, so hundreds of people share a few textures.
- `src/engine/rig.ts` holds the skeleton and animation: pose clips with wind-up, snap and settle; walk and run cycles; feet planted on the ground; movements that grow out of one another instead of jumping; a second hand that finds two-handed grips; springs for hair, cape and coat; idle gestures, and heavy weapons carried over the shoulder. Figures use three levels of detail: within 5 m (and always for the hero), within 16 m, and beyond. Somebody large who stands between you and the camera can be looked through.

Messages are see-through and keep to the edges, so that a tutorial never covers the fight it explains.

## Story

Written: the Prologue, Act One, Act Two and Act Three, with a narrated passage between each part and the next. These rules came from the author's answers on the story map:

- **Act Two:** Cinder, Frost and Storm in any order. The first is the easiest and the third the hardest, whichever they are, and none of them follows the player's level. Helping one clan costs another: fire costs the monks their storms, ice costs the Kiln its fires, and the bell breaks the wave. All three can be won, the hard way, by somebody who earned it in Act One. Eskil, a Tidebound diver, can join.
- **Act Three:** the Weeping Fen, and what the last bearer carried in his helmet. The Mantle can be laid down. Everything else carries on without it, only the Surge is gone, and it can be won back in a fight or never. Companions who left come back as friends, come to kill you, or are hidden somewhere in the world, depending on how you parted.
- Cassivar Thorne is not seen before Act Four.

### Not written, open to change

The open questions, with options, are in `src/map/plan.ts` and can be answered on the story map. Answers and notes are kept with the published map (collections `answers` and `notes`). Read them before writing the next part.

- **Act Four:** Ironhold and High Marshal Cassivar Thorne.
- **Act Five:** the Loom.
