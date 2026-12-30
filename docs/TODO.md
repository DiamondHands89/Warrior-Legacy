# To do later

## Characters
- Rock giants look like rough blocks: sculpt hands, plates, cracks and a face (`look.rock` in `body.ts`).
- Outline the colour swatches in the creator, so that black can be seen.
- Check "Change look" from the Hero tab (keep, cancel, Escape) and the creator pages once more on a phone.
- Look over enemies of the same kind side by side, and the town of Highperch.
- Hair: spikes at the back of `swept`; the full beard is thin at the chin.

## Bringing the rest in line
- Story map: retake the portraits in `src/map/faces`.
- `docs/DESIGN.md` and the README: new looks, creator, animation, messages, Memories, arena.
- Diamond Hub: the text and cover art still show the Mantle as a red cape. Raise `VERSION` in `sw.js` afterwards.
- Update the private pages of the game and the story map.

## Player against player (on hold)
Fights against the computer (duels and team battles, balanced or not) are finished and in the game.
- **Between two devices**: unfinished, on branch `claude/blissful-ride-b8tsu1` only. Invitations, lobby, fight, rematch and giving up work between two browsers. Left: get the "Two players" test to pass (garbled messages could break damage numbers; a fix is written but not proven), rerun every older test because the combat code changed, and try it on two real devices. Some mobile networks refuse direct connections; short room codes would need a server.
- **Clan raids**: not started. Up to four heroes against special bosses and raid dungeons, balanced or not.

## Story questions still open
Who joins fifth, the order of the road, and which changes to the world come first.
