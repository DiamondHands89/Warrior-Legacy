# Writing story scenes

Scenes are plain text in `src/story/`: `act1.ts`, `act2.ts`, `act3.ts`, `passages.ts` (what the narrator says between one part and the next), `side.ts`, `company.ts` (companions and trust), `foes.ts` (those you turned away), `eskil.ts` and `returns.ts` (companions who come back). `scenes.ts` joins them. `node tests/data.mjs` checks every link, name and condition.

```
== levy_example
A line on its own is narration.
corvane: A line spoken by the person with that id. *Stars* give emphasis.
oressa: Voices of the Mantle stay silent until the player has it.
[if flag.levy=paid] corvane: Shown only when the condition holds.
@gold 40
? bond.brannoc>=30 -> another_scene
* What the player can say. :: mercy 5 ; flag levy paid -> next_scene
* [if gold>=300] Pay it all. :: gold -300 -> end
```

`-> scene` jumps, `-> end` stops. In an option, effects follow `::` and are split by `;`. `{name}` and `{title}` are filled in. An option needs a space after its `*`; a line that starts with `*a word*` is narration.

A scene whose name starts with `pas_` is a passage: the world is seen from far off, the text stands in the middle of the picture, and it can be skipped. Begin it with `@chapter Title | subtitle`.

## Conditions

`mercy order ambition truth gold lv night solo title romance`, and `flag.x`, `q.quest` (stage; -1 not started, 99 done), `done.quest`, `bond.companion`, `in.companion` (in the party), `has.companion`, `item.x`, `voice.x` (loudest), `v.x` (how loud), `class.x`, `kills.enemy`, `found.place`.

For the three roads of Act Two: `roads` (how many are finished) and `rank.cinder` (1, 2 or 3 for the order they were chosen in, 0 for not yet). For companions who are not with you: `fate.x` (`with`, `dead`, `back`, `war`, `hid` or `none`) and `army.x` (whether they would bring one). Both follow from how you parted, by the tables in `src/game/lands.ts`.

Compare with `= > < >= <=`. `!` negates, `&` is and, `|` is or.

## Commands

- **Character:** `mercy` `order` `ambition` `truth` ±n, `voice id n`, `bond id n`, `flag id value`, `unflag id`
- **Quests:** `start id`, `next id stage`, `finish id`, `count id` (one more towards a goal of the kind `count`)
- **Rewards:** `gold n`, `gilt n reason`, `item id n`, `take id n`, `gear id`, `skill id`, `xp levels`, `grow level` (experience up to that level, at least a level and a half, and gear that has fallen far behind is reworked), `kp n`, `stat n`
- **Party:** `recruit id`, `leave id`, `bench id`, `romance id`, `bondall n` (everyone who has ever joined), `rob share` (0.3 takes 30% of your gold), `turn id` (they leave and attack), `foe id level` (somebody who never joined stands against you, from where the person `foe_id` is waiting), `war id level` (the same for `war_id`, in Act Three), `calloff` (whoever came with them stops fighting and goes), `guest id` and `unguest id` (walks with you without joining)
- **The Mantle:** `mantle` (it takes to you), `lay` (you leave it behind: no Surge, and nothing else is lost), `wear` (you have it back)
- **Roads:** `road land` (you have set out for `cinder`, `frost` or `storm`; this decides how strong each of the three is), `hunted` (from now on companions you parted with may come looking)
- **World:** `enter dungeon`, `wave tag foe,foe x z level`, `boss id x z level`, `tele x z`, `time 0-1`, `burn place`, `rest`
- **Show:** `act Title | subtitle`, `banner Title | subtitle`, `toast text`, `sfx id`, `shake`
- **Cutscenes:** `film id` (this scene is played as a cutscene from here to its end), `cut name` (the next picture, which goes on while the lines after it are spoken), `cut name wait` (nobody speaks until the picture is over). See below.
- **Open:** `shop kind:place`, `menu tab`, `bounty`, `scene id` (plays afterwards), `save`

## Levels

A level in a command or a quest can be a number, which rises a little with the player, `=150`, which never moves, or `cinder.6`, which means six tenths of the way up that land's range and never moves either. The three lands of Act Two get stronger in the order you choose them: 60 to 150, 160 to 290, 300 to 440. Nothing in them looks at the player's level. The numbers are in `src/game/lands.ts`.

## Quest steps

Besides `goal`, `mark`, `auto`, `on` and `then`, a step in `src/story/quests.ts` can have `retry: { to: n }` (after a defeat, back to step n), `spot` (something to walk up to, and the scene it starts) and `skip` (a condition under which the step is passed over; its `then` does not run). `land: 'cinder.3'` on a quest sets its level and its gold by the order of the roads.

## Cutscenes

A cutscene is an ordinary scene with pictures. The words, the choices and everything they lead to stay in the story text, so a scene reads the same with or without them.

```
== road_start
@film vale
@cut march
The Concord comes down the Vale road at sunrise.
ostler: Good morning.
```

- The pictures are in `src/films/`, one `Script` for each film: `begin` sets the stage, `cues` has a function for every `@cut`, `says` frames whoever speaks a line, `asks` frames a question, and `end` leaves everything where the player takes over. The list of films, and of those that can be watched again from Memories, is in `src/films/index.ts`.
- A cue moves people and the camera in seconds: `await F.shot({ from, to, at, fov, dur })`, `F.walk`, `F.play`, `F.hold`, `F.look`, `F.strike`, `F.wait`. It uses the hero, the clothes and the companions that the player has. What a player sees can depend on any flag.
- Anybody who was not there before is made in `begin` and hidden until their cue, because building a person takes longer than a frame.
- `await F.press('block', 'Parry')` is a timed press: 0 for missed, 1 for good, 2 for perfect. A miss never costs the player anything, and a good one helps in the fight that follows. Use it in battles only, and seldom.
- `begin` may say no, for instance when the place is missing. Then the words are spoken without pictures.
- By themselves, lines go on once they have been read and their picture is done. By hand, each line holds the picture until the player taps. Skipping goes to the next question or to the end.
- Lines longer than two rows are shown in pieces, a sentence at a time.

`npm test` checks that every film and every picture that the text asks for exists, and that none is left over.

## Companion scenes

A companion can leave or turn on the player only if these scenes exist. The game plays them by name:

| Scene | When |
|---|---|
| `doubt_<id>` | Trust falls to -20 while they are in the party. A warning, and a chance to put it right |
| `break_<id>` | Trust falls to -40. Ends in `leave`, `rob` or `turn` |
| `beaten_<id>` | They turned on you and lost. Decide what happens to them |
| `lost_<id>` | You ran from that fight, or were beaten |
| `back_<id>` | Act Three: they parted from you well enough, and come to talk |
| `war_<id>` | Act Three: they come to kill you, alone or with others |
| `hid_<id>` | They are living somewhere in the world and will not come looking. Where is in `HIDDEN` in `src/data/world.ts` |

New commands go in `Story.run` in `src/game/story.ts`.

After adding scenes, bring the story map up to date: [STORY_MAP.md](STORY_MAP.md).
