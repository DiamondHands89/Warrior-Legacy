# Design

## Decisions so far

| Topic | Choice |
|---|---|
| Look | Stylised low-poly 3D, third person |
| World | Ruined mythic land with rival warrior bloodlines and anime-scale power |
| Hero | A nobody, shaped by moral choices into a hero, tyrant, nomad or something else |
| The Mantle | A choir of past bearers, found by chance. It gives capacity, not power, and feeds whichever voice you listen to |
| Morality | Four hidden axes (mercy, order, ambition, truth), shown only as titles |
| Companions | Loyalty and romance. They can leave, betray you or die |
| Combat | Souls-like defence, anime offence |
| Money | Gold, plus Gilt Threads, earned in play. Gilt buys gold, XP boosts and cosmetics. No real-money purchases exist |

## Systems

- **Stats:** might, vigour, finesse, arcana, spirit, resolve. Three points a level, plus class growth. Levels stop at 999, then read "Max Level".
- **Awakenings:** at levels 25, 100, 250, 500 and 800 (`AWAKE_LV`). Two exclusive choices each, different for every class.
- **Skills:** nine elements, ten ranks, with changes at ranks 4 and 8. Learned with points, bought as tomes, or found as relics.
- **Defence:** a block costs stamina and can break. A block just before a hit parries. White glints can be parried, red ones must be evaded. A late evade slows time.
- **Enemy levels:** each region has a band. Enemies never fall below about half the player's level.
- **Dungeons:** built from a seed. Rooms already cleared stay clear after a defeat, until the whole place is done.
- **Fairness:** hits within 0.28 seconds of each other are cut to 35%, so volleys cannot kill in one go. Few enemies attack at once.

## Story plan (not written, open to change)

- **Act Two:** Cinder, Frost and Storm in any order. Each clan wants the Mantle for a different reason.
- **Act Three:** the Weeping Fen, and what the last bearer carried out in his helmet.
- **Act Four:** Ironhold and High Marshal Cassivar Thorne.
- **Act Five:** the Loom.
