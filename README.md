# Lullock — the bedtime puzzle that dims you to sleep

[![make.fun · u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ajidayubi/lullock-01/rank.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/ajidayubi/lullock-01/reward.svg)](https://make.fun/bounty/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

One slow rotating puzzle to wind down with. A wooden ring carries eight
star-lanterns around a crescent moon; eight faint constellation slots
wait in the sky, each a little off its lantern's home angle. Rock the
ring gently back and forth — drag it, or use `←` `→` — and each lantern
settles into its slot with a soft chime. As they settle, the night
gradually dims and the hum gradually quiets. When all eight have
settled, the session closes on a short breathing cue: three slow
breaths in and out, then "Sleep well."

No score, no timer, no fail state, no fast action. Just the wind-down.

## Play

Serve `game/` with any static server and open `index.html` in desktop
Chrome. No network requests, no build step, all art and sound are
procedural.

```sh
cd game && python3 -m http.server 8080
# open http://localhost:8080
```

Controls: drag the ring, or `←` `→` to turn it slowly. `M` mutes.
`R` (or a click) begins a new session once the breathing cue has ended.

## How it works

- `game/src/config.js` — every number that shapes the session's pace:
  turn speed, settle window, dimming curve, breath timings, palette.
- `game/src/random.js` — seeded random source and small angle helpers,
  so the star field and screenshots are identical on every run.
- `game/src/world.js` — the pure puzzle model: ring angle, lanterns and
  slots, settling, progress, dimming, the breathing cue. No DOM, so the
  rules can be tested headlessly.
- `game/src/input.js` — pointer drags and arrow keys, both capped so
  the ring can never spin fast.
- `game/src/audio.js` — the soft WebAudio pad that quiets as lanterns
  settle, and the chime each settle plays. Synthesized, no audio files.
- `game/src/render.js` — all canvas drawing: sky, moon, ring, lanterns,
  slots, breathing circle, vignette.
- `game/src/shots.js` — deterministic screenshot states (`?shot=start`,
  `?shot=play`, `?shot=end`, with `&seed=1`).
- `game/src/main.js` — wiring: canvas, frame loop, input, sound, shots.

`main.ts` hands the entry in: it copies `game/` and `screenshots/` to
the output directory and writes `dossier.json` with the house library
in `vendor/makefun-game.ts`.
