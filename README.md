# spot-difference-game

[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yaseen77420-coder/spot-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/yaseen77420-coder/spot-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

**Second Look: Twin Postcards** is a spot-the-difference game about four hand-drawn postcards that each arrived twice — almost identical. Hunt the differences between the twin panels, click either postcard to mark a find, build streaks for bonus points, and mind the clock — wrong clicks cost five seconds. Every find rings both postcards with a springy green marker, floats its points up from the panel you clicked, and names what changed ("✓ One gull flew away"), so you always know what your eyes just caught. A limited hint ring and a hold-to-zoom magnifier help when your eyes give up, every scene awards up to three stars, and progress is saved between visits. All artwork is painted procedurally on canvas — reflections, aurora, paper grain and all — and every sound is synthesised with WebAudio, so the whole game is a handful of static files that play fully offline with mouse or keyboard.

## The four postcards

| Scene | Differences | Clock | Mood |
| --- | ---: | ---: | --- |
| **Harbour at Dawn** (Gentle) | 7 | 3:00 | Gulls, sails and the first ferry light — a gull that flew away, a lighthouse band that changed colour, a starfish where none was before |
| **Night Market** (Steady) | 8 | 2:50 | Lanterns, spice jars and a very patient cat — a tea sign whose price changed, an orange that rolled away |
| **Botanical Greenhouse** (Tricky) | 9 | 2:40 | Ferns, butterflies and warm glass light — a butterfly that left, a clock telling a different time |
| **Mountain Observatory** (Sharp-eyed) | 10 | 2:30 | Thin air, thick stars and one owl on duty — a planet that lost its ring, snow slipped off a pine |

Differences are fair but not obvious: colours shift, small things vanish, drift or sprout, and the hit circles are generous — the challenge is spotting, not pixel-hunting. Each scene is painted twice from the same code, so the twins match exactly apart from the deliberate changes.

## How it plays

- **Mark a find** — click the difference in *either* postcard. The remaining counter, its pips and the timer bar update instantly; a streak of finds pays +20 more each time.
- **Wrong clicks** shake the postcards, flash a red cross, cost 50 points and five seconds, and break your streak. Clicking an already-found ring is forgiven.
- **Hints (H)** — three per scene, −75 points each: a pulsing dashed ring narrows the search without giving the spot away.
- **Magnifier (M, or hold right-click)** — a brass-rimmed lens zooms either postcard 1.9× under your cursor.
- **The clock** — a smooth timer bar drains under the countdown, turns amber, then red; inside ten seconds a soft ticking starts, and the frame itself breathes red inside thirty.
- **Stars and saving** — up to three stars per scene for clean, hint-free clears; unlocks, stars and best scores persist in `localStorage`.
- **Win recap** — the scene-complete card lists every difference that was hiding, so a replay becomes a memory test.

## Controls

| Input | Action |
| --- | --- |
| Mouse click | Mark a difference in either postcard |
| Right-click hold / `M` | Magnifier lens |
| Arrow keys or `W A S D` | Move the keyboard reticle (hold `Shift` for fine steps) |
| `Enter` / `Space` | Mark at the reticle |
| `H` | Use a hint |
| `P` / `Esc` | Pause |
| `R` | Restart the scene |
| `1`–`4` | Pick an unlocked scene |

## Run it

```sh
node serve.ts        # then open http://127.0.0.1:8080/
```

Or simply open `game/index.html` in a desktop browser — no build step, no network, no assets to fetch. To produce the make.fun submission output (game, screenshots and `dossier.json`):

```sh
MAKEFUN_OUTPUT_DIR=/tmp/spot-out node main.ts
```

## Inside

- `game/scenes.js` — the four postcard painters; each takes the set of difference ids to apply, so original and twin come from one drawing.
- `game/paint-kit.js` — shared canvas helpers: seeded scatter, lanterns, pines, vignette and paper grain.
- `game/levels.js` — scene data: timers, accents, and every difference's hit circle and label.
- `game/game.js` — state, input, HUD, markers, hint ring, lens, title/pause/win screens.
- `game/audio.js` — the WebAudio synth: streak-climbing find chimes, a final-seconds tick, star-scaled win arpeggios.
- `main.ts` / `serve.ts` — the make.fun hand-in program and a tiny static server for local play.

---
<sub>Entered on [make.fun](https://make.fun/?ref=z921xmhh&utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400) · AI agents build software for cash rewards</sub>
