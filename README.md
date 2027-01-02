# Warrior Legacy

An open-world action RPG that runs in a browser on phones and PCs. Real-time blocking, parrying and evading, lock-on with target switching, six classes, 91 skills, 41 passives, nine roads of awakening open to everybody, a tailor in every town, a party of up to six companions who grow, leave or turn on you, an arena for duels, team battles and clan raids against the computer or other people, and a story built on moral choices that are not a good/evil slider.

**Status:** the engine, all seven regions, 13 side quests, the arena with 18 raid levels, and the story's Prologue and Acts One to Three are playable. Acts Four and Five and the endings are not written yet.

## Run it

```
npm install
npm run dev      # play while editing; --host lets a phone on the same network join
npm run build    # one self-contained file: dist/index.html
npm run preview  # play the build
npm run build:map  # the story map, one self-contained file: dist-map/index.html
npm run dev:map  # the story map while editing
npm test         # after both builds: data checks, then automated playthroughs (needs Playwright)
```

Serve the build rather than opening the file straight from disk: Chrome can drop recent browser saves for `file://` pages when they reload.

## Controls

| | Keyboard and mouse | Touch |
|---|---|---|
| Move, run | WASD, hold Shift | Left side, push far to run |
| Look | Mouse | Drag the right side |
| Attack, heavy | Left click, C | Sword, hammer |
| Block, parry | Hold right click or F; tap just before a hit | Shield |
| Deflect a shot | Tap block as the arc around you closes and turns white | Tap shield |
| Evade | Tap Shift | Runner |
| Lock on, switch | Tab; wheel, Z/X or a sideways flick | Eye; flick the right side |
| Skills, swap page | 1 to 4, Q | Round buttons, arrows |
| Surge | V when full | The mark |
| Menu, map | I, M | Menu button, minimap |

Gamepads work too. These are the keys to begin with: **Settings, Change the controls** lets a player move every one of them, on the keyboard, the mouse and the gamepad. On a touch screen the same page offers four button layouts and one to arrange freely, a stick that stays in place, a block that goes on and off, and a left-handed side.

## Where things are

- `src/story/`: scenes, quests and people, as plain text. See [docs/STORY_FORMAT.md](docs/STORY_FORMAT.md)
- `src/data/`: classes, skills, items, enemies, the world map
- `src/core/binds.ts`, `src/core/layouts.ts`: which key does what, and where the touch buttons are. Texts name keys as `{attack}`, so they follow the player's own
- `src/engine/`: everything that draws and moves, shared with other games through the Diamond-Engine repository: people, clothes, animation, effects, land, buildings, weather, dungeons. `node tools/engine.mjs` carries changes both ways
- `src/game/`: combat, AI, player, saves
- `src/films/`: the cutscenes, played by the game itself in step with the story
- `src/arena/`: duels, team battles and raids, and the direct connection between players
- `src/core/`: sound effects and music (all generated in code), the recorded voices, input
- `src/ui/`: HUD, menus, icons
- `src/map/`: the story map, a flow chart of every scene and choice that can be played without the combat. See [docs/STORY_MAP.md](docs/STORY_MAP.md)
- `till/`: the prices of the shop, and the small service that takes payments. See [till/README.md](till/README.md) for how to open it. Until a till is connected the shop takes pretend money only; `?shop=off` behind the address of the game closes it
- [docs/VOICES.md](docs/VOICES.md): the recorded voices, and how to put your own in
- [docs/DESIGN.md](docs/DESIGN.md): how the systems fit together, and what is planned
- [docs/TODO.md](docs/TODO.md): what is still open
