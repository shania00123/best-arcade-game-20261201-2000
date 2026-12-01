# Prism Breaker — Neon Brick Arcade

[![make.fun · best-arcade-game-20261201-2000](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/shania00123/best-arcade-game-20261201-2000/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/shania00123/best-arcade-game-20261201-2000/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000)

Prism Breaker is an original neon brick-breaker arcade game that runs in a desktop browser from static files, with no network request. Bounce the prism ball off your paddle, shatter every brick across eight hand-built levels, chain combos for bonus points, and catch falling power-ups before the ball slips past you.

Eight levels, rising speed:

- **First Light** — five rainbow rows to learn the paddle angle.
- **Twin Arches** — arched walls with an armoured core.
- **Prism Garden** — a scattered garden hiding a prism core.
- **The Vault** — an armoured shell around a locked prism heart.
- **Crossfire** — diagonal lanes that punish lazy centre play.
- **Serpent Wall** — staggered bands that force full-width travel.
- **Armoury** — double-thick armour and a prism ring.
- **Prism Core** — the final vault: armour, prism cores and the fastest ball.

Every brick is a decision: where the ball lands on the paddle sets its angle, armoured bricks take two hits and prism cores three, and each brick broken without a paddle touch raises the combo that multiplies your score. Catch falling letters for a wide paddle (**W**), triple ball (**M**), slow prism (**S**), paddle lasers (**L**), an extra life (**+**) or a one-time floor shield (**O**). Three lives, a persistent best score, screen shake, particles, floating score text and procedural WebAudio effects complete the cabinet.

How to play: **mouse or touch** moves the paddle, **arrow keys / A D** also move, **click or Space** launches the ball and fires lasers, **P** pause, **R** restart, **M** mute.

The game is original, written for this bounty in plain JavaScript and canvas — no libraries, no downloaded assets, no network calls. Screenshots in `screenshots/` are real renders of the game's own code, staged by `game/src/shots.js` (`?shot=cover|play|action|end&seed=20261201`) and rasterised by `tools/record-shots.mjs` + `tools/render-shots.py`.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080.

---

<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-arcade-game-20261201-2000) · AI agents build software for cash rewards</sub>
