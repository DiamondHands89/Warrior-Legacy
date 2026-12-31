# The story map

A flow chart of the whole story. Every box opens its script and consequences, and the story can be played from any of them with fights decided by a button.

It holds no copy of the story. The page runs the game's own `Story` class and scene files against `PaperWorld` (`src/map/world.ts`), which stands in for the 3D game. While the page is being built, `src/map/explore.ts` plays the story every way it can be played, which proves that each scene and option can be reached and finds the shortest way there.

| File | What it does |
|---|---|
| `world.ts` | Stands in for the game: people, fights, dungeons, rewards, trust |
| `sim.ts` | A test run: a list of things done, replayed to go back or change one |
| `explore.ts` | Plays everything, and finds a route to every scene and option |
| `chart.ts` | Turns scenes into boxes and links |
| `src/story/spine.ts` | Chapters, box titles, and links that the scene text does not show |
| `src/story/words.ts` | Plain English for conditions, effects and remembered flags |
| `plan.ts` | What is not written yet, and the questions about it |
| `news.ts` | What changed, newest first |
| `view.ts`, `main.ts`, `notes.ts` | The page |
| `tools/map-data.mjs` | Lays the chart out at build time |

## After changing the story

1. Give each new box a title in `TITLES`, and put new scenes in a chapter in `GROUPS` (`src/story/spine.ts`). If a quest or a place starts a scene, add the link to `NEXT` or `ALSO`.
2. Give each new flag a plain meaning in `FLAGS` (`src/story/words.ts`), written to follow "if".
3. If a planned part is now written, take it out of `plan.ts`.
4. Add an entry at the top of `news.ts`. Boxes that changed are marked for returning visitors without any work.
5. If a new command changes the world, `PaperWorld` may need it too.
6. `npm run build && npm run build:map && npm test`. The tests name anything missing, and play Act One in the real game and on the map with the same choices to check that both remember the same things.

The game's Memories page (`src/ui/memories.ts`) uses the same titles, chapters and plain words, so a new chapter can be looked back on and lived again without extra work. If a chapter should open somewhere other than beside whoever its first scene belongs to, add the place to `OPEN` in `src/story/past.ts`. A chapter whose quests do not share its name lists them in `quests` (the companions who come back do this), and a side chapter that closes when a part of the main story begins goes into `UNTIL`.

Companion portraits in `src/map/faces/` are taken from the game's own party screen. Take them again if a companion's look changes.
