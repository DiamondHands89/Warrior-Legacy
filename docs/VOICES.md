# Voices

Everything that is said in the game can be heard: the people, the narrator, the Choir, shouts in a fight, and your hero's own answers. Whoever makes a hero picks one of eight voices, or none. It can be changed later under Hero, where looks are changed.

The recordings that come with the game were made by a computer. They hold the place until yours are ready. You can replace one line, one person, or all of them, in any order.

## Putting your own recordings in

1. Open [the script](script/README.md) and pick somebody. Every line has a short name, such as `1akqplq1w`.
2. Record the line and save it under that name: `public/voice/own/<who>/<name>.m4a`. For Brannoc's lines that is `public/voice/own/brannoc/`. `mp3`, `m4a`, `aac` and `wav` all work on iPhone and PC. Voice Memos on an iPhone makes `m4a`.
3. Run `node tools/voice.mjs`. It says how many of yours it found, and names any that fit no line.
4. Build and push as always.

Yours are always played before ours. Take one away, run step 3 again, and ours is back.

- **The hero.** Each of the eight voices has a folder, `hero1` to `hero8`, and all of them say the same lines. Their names are at the top of `src/data/voices.ts`.
- **Long lines.** In a cutscene a long line goes up in pieces. Record it in one go and leave a short pause between sentences; the game finds the pauses.
- **Loudness.** Ours are all equally loud. Yours are played as they are, so aim for about the same.
- **The Choir and the Echo** get their distance in the game. Record them plainly.
- **Names made up by the player** can't be recorded, so a line never says one. The script shows each line without it.

## When words change

The short name follows from the words. Change a line, and its old recording no longer fits and is never played. Then:

```
node tools/voice.mjs lines lines.json
python tools/voice/make.py lines.json <folder with the model>
node tools/voice.mjs
```

The second step speaks only what is missing. Who sounds like what is the list `CAST` at its top, and `SAY` is for names it reads wrongly. To hear somebody in a new voice, change their line in `CAST`, delete their folder in `public/voice/`, and run the three steps again. `npm test` fails when somebody has a line without a recording.

## Without recordings

The game never needs them. A copy that is a single file, a lost connection, or voices switched off in Settings all give the soft syllables from before.

## Where the voices come from

[Kokoro 82M](https://huggingface.co/hexgrad/Kokoro-82M), version 1.0, under the Apache 2.0 licence, run on our own machine. Its licence allows use in a game that is sold.Most people in the game are a mixture of two of its voices, a little higher or lower, slower or faster.
