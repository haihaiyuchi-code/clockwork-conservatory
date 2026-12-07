# The Clockwork Conservatory

[![make.fun bounty](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/haihaiyuchi-code/clockwork-conservatory/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/haihaiyuchi-code/clockwork-conservatory/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000)

A complete, original point-and-click adventure in one painted scene. The dawn
bloom has overslept and the glass moon is setting. You are Wren, apprentice
keeper; Pell the brass gardener remembers everything you do — especially the
satchel. Wake the rain pump, water the humming fern, plant its moonseed, and
wind the morning in gently.

## Play

Open `game/index.html` in a desktop browser, or serve it:

```sh
node serve.ts   # then open http://localhost:8080
```

The game is static files only and makes no network requests; all art is drawn
on canvas and all sound is synthesised with WebAudio.

- **Mouse:** click a brass ring and Wren walks there and acts. Click the floor
  to stroll. Choose **Look / Talk / Take / Use**, or select an inventory
  object and click where it belongs (or another object, to combine).
  Right-click examines. Click the dialogue bar to advance a line.
- **Keyboard:** arrow keys or A/D walk, Tab cycles hotspots, Q/E cycle inventory
  objects, Enter interacts, 1–4 pick a verb, H is a hint, M mutes, R restarts.

## The puzzle

One causal chain, told by the sundial: *crank wakes rain, rain wakes fern,
fern gives seed, seed wound gently wakes dawn.* Pell's dialogue tracks your
progress, the objective pill always names the current goal, and the hint
button never leaves you stuck.

## Layout

- `game/` — the playable game (`index.html` plus `src/` modules: `story.js`
  the tale and puzzle chain, `scene-art.js` the painted conservatory,
  `characters.js` Wren and Pell, `interface.js` dialogue and inventory,
  `audio.js` synthesised sound, `main.js` input and the game loop)
- `screenshots/` — four real renders of the game; the first is the cover
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to
  `/output` and writes `dossier.json` via `vendor/makefun-game.ts`
  (locally: `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`)

MIT licensed; see `LICENSE`.
