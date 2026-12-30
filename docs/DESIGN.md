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
| Money | Gold, plus Gilt Threads, earned in play. Gilt buys gold, XP boosts and cosmetics. No real-money purchases exist |

## Systems

- **Stats:** might, vigour, finesse, arcana, spirit, resolve. Three points a level, plus class growth. Levels stop at 999, then read "Max Level".
- **Awakenings:** at levels 25, 100, 250, 500 and 800 (`AWAKE_LV`). Two exclusive choices each, different for every class.
- **Skills:** nine elements, ten ranks, with changes at ranks 4 and 8. Learned with points, bought as tomes, or found as relics.
- **Defence:** a block costs stamina and can break. A block just before a hit parries. White glints can be parried, red ones must be evaded. A late evade slows time.
- **Shots:** can be deflected from any side with one tap of block, and fly back at whoever fired them. An arc closes around the player from the side of each incoming shot and turns white when it is time to tap. Ranged foes take turns, so separate shots never arrive together. The window is 0.42, 0.36 or 0.30 seconds by difficulty; mashing narrows it.
- **Enemy levels:** each region has a band. Enemies never fall below about half the player's level.
- **Dungeons:** built from a seed. Rooms already cleared stay clear after a defeat, until the whole place is done.
- **Fairness:** hits within 0.28 seconds of each other are cut to 35%, so volleys cannot kill in one go. Few enemies attack at once.
- **Dying:** you wake with at least two draughts, so a hard fight does not get harder each time you lose it.

## Companions

- **Party:** six places (`PARTY_MAX` in `src/game/company.ts`). Everyone else waits at camp and still learns a little from each fight.
- **Growth:** a companion has their own level, a choice of focus, and six steps that change their skills, stats and clothes. A step needs a level, enough trust, and enough foes beaten side by side (`TOGETHER`), and only one can come at a time. The Party screen shows what the next step needs.
- **Trust:** at -20 they warn you (`doubt_<id>`). At -40 they have had enough (`break_<id>`), and your choices and history decide whether they leave quietly, rob you, or attack. A companion who turns fights with the level and skills you helped them earn (the `turn_<id>` foe), others who distrust you may join them, and they yield before dying, so their fate is yours to choose.

## Sound

Every effect and piece of music is generated in code when it is needed; there are no audio files. iPhones mute web audio when the silent switch is on, so the game asks for a playback session and keeps a silent track running. Settings has a sound test with a level meter.

## Characters

Everything is generated in code; there are no model or animation files.

- `src/game/toon.ts` builds smooth weighted meshes from tubes, sheets and locks, and holds the two-tone material and the ink line.
- `src/game/body.ts` turns a `Look` into a body, face, hair, clothes, beast, golem or weapon. Everybody full-grown is drawn on a plain figure and stretched from the hip down for long, heroic legs. Children keep a child's build. Faces are drawn on a canvas with four expressions: calm, blink, fighting, hurt.
- `src/game/cloth.ts` paints one mask sheet per kind of outfit: seams, folds, muscle, trim and second cloth. The shader tints it with each person's own colours, so hundreds of people share a few textures.
- `src/game/rig.ts` holds the skeleton and animation: pose clips with wind-up, snap and settle; walk and run cycles; feet planted on the ground; a second hand that finds two-handed grips; springs for hair, cape and coat; idle gestures, and heavy weapons carried over the shoulder. Figures use three levels of detail: within 5 m (and always for the hero), within 16 m, and beyond.

## Story plan (not written, open to change)

The open questions, with options, are in `src/map/plan.ts` and can be answered on the story map. Answers and notes are kept with the published map (collections `answers` and `notes`). Read them before writing the next part.

- **Act Two:** Cinder, Frost and Storm in any order. Each clan wants the Mantle for a different reason.
- **Act Three:** the Weeping Fen, and what the last bearer carried out in his helmet.
- **Act Four:** Ironhold and High Marshal Cassivar Thorne.
- **Act Five:** the Loom.
