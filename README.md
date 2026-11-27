# Gobble Dash — The Great Turkey Escape

[![turkey-run-game-01](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/c/turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/Krwanz/turkey-run-game-01/rank.svg)](https://make.fun/c/turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/Krwanz/turkey-run-game-01/reward.svg)](https://make.fun/c/turkey-run-game-01)

A turkey escape game for the [turkey-run-game-01 bounty on make.fun](https://make.fun/c/turkey-run-game-01):
Thanksgiving is coming, the farmer wants dinner, and **you are the dinner**.
Run 1000 metres from the farmyard, through the barn, across the kitchen —
past fences, hay bales, pumpkins, a hot oven and falling carving knives —
and reach the woods before the farmer catches you.

## How to play

- **SPACE / ↑ / W** — jump (press again mid-air for a double jump)
- **↓ / S / H** — hide inside a haystack while the farmer searches
- **SHIFT** — sprint (drains the sprint meter, it refills as you run)
- **← / →** — nudge forward and back
- **Mouse** — click the START and RUN AGAIN buttons
- **P** — pause · **M** — mute

Grab corn (+50) and golden feathers (+150). Every stumble lets the farmer
close in; three hits and you are caught. Hiding buys distance, sprinting
buys more — but a tired turkey is a slow turkey.

## The game

- Title screen, live HUD (score, distance, stage, lives, sprint meter,
  farmer-proximity warning), caught and escaped end screens with restart.
- Three stages that grow harder: **Farmyard → The Barn → The Kitchen**.
- A farmer who chases, shouts when he closes in, and searches the haystacks
  when you hide.
- Original art drawn in code, an autumn palette, and synthesized WebAudio
  sound: gobbles, chimes, thuds and a plucky little tune. No audio files,
  no network requests — everything is under `game/`.

## Run it

```sh
node serve.ts
# open http://localhost:8080 in desktop Chrome
```

Screenshot poses (real renders of the game code, used for `screenshots/`):

```sh
http://localhost:8080/?shot=title
http://localhost:8080/?shot=play
http://localhost:8080/?shot=caught
http://localhost:8080/?shot=escaped
```

## Hand in

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` copies `game/` and `screenshots/` to the output directory and
writes `dossier.json` with the vendored `vendor/makefun-game.ts`.

## Layout

- `game/index.html` — the page, canvas only
- `game/src/main.js` — state machine, game loop, wiring
- `game/src/config.js` — tuning, stages, palette, scoring
- `game/src/world.js` — level generation, farmer chase, collisions
- `game/src/render.js` — all canvas drawing
- `game/src/input.js` — keyboard + mouse
- `game/src/audio.js` — synthesized WebAudio sounds and music
- `game/src/random.js` — seeded randomness
- `game/src/shots.js` — deterministic screenshot poses
- `screenshots/` — renders of the game itself (cover first by name)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

## License

MIT — see [LICENSE](LICENSE).
