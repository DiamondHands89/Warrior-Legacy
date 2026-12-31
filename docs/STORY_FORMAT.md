# Writing story scenes

Scenes are plain text in `src/story/act1.ts`, `src/story/side.ts` and `src/story/company.ts` (companions and trust). `node tests/data.mjs` checks every link, name and condition.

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

`-> scene` jumps, `-> end` stops. In an option, effects follow `::` and are split by `;`. `{name}` and `{title}` are filled in.

## Conditions

`mercy order ambition truth gold lv night solo title romance`, and `flag.x`, `q.quest` (stage; -1 not started, 99 done), `done.quest`, `bond.companion`, `in.companion` (in the party), `has.companion`, `item.x`, `voice.x` (loudest), `v.x` (how loud), `class.x`, `kills.enemy`, `found.place`.

Compare with `= > < >= <=`. `!` negates, `&` is and, `|` is or.

## Commands

- **Character:** `mercy` `order` `ambition` `truth` ±n, `voice id n`, `bond id n`, `flag id value`, `unflag id`
- **Quests:** `start id`, `next id stage`, `finish id`
- **Rewards:** `gold n`, `gilt n reason`, `item id n`, `take id n`, `gear id`, `skill id`, `xp levels`, `kp n`, `stat n`
- **Party:** `recruit id`, `leave id`, `bench id`, `romance id`, `bondall n` (everyone who has ever joined), `rob share` (0.3 takes 30% of your gold), `turn id` (they leave and attack), `foe id level` (somebody who never joined stands against you, from where the person `foe_id` is waiting)
- **World:** `enter dungeon`, `wave tag foe,foe x z level`, `boss id x z level`, `tele x z`, `time 0-1`, `burn place`, `rest`
- **Show:** `act Title | subtitle`, `banner Title | subtitle`, `toast text`, `sfx id`, `shake`
- **Open:** `shop kind:place`, `menu tab`, `bounty`, `scene id` (plays afterwards), `save`

## Companion scenes

A companion can leave or turn on the player only if these scenes exist. The game plays them by name:

| Scene | When |
|---|---|
| `doubt_<id>` | Trust falls to -20 while they are in the party. A warning, and a chance to put it right |
| `break_<id>` | Trust falls to -40. Ends in `leave`, `rob` or `turn` |
| `beaten_<id>` | They turned on you and lost. Decide what happens to them |
| `lost_<id>` | You ran from that fight, or were beaten |

New commands go in `Story.run` in `src/game/story.ts`.

After adding scenes, bring the story map up to date: [STORY_MAP.md](STORY_MAP.md).
