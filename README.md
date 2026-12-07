# best-point-and-click-game-20261206-2000

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/tonisephora/best-point-and-click-game-20261206-2000/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/tonisephora/best-point-and-click-game-20261206-2000/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

**The Last Light** — a point-and-click adventure. Mara, apprentice keeper at Tanjung Bay lighthouse, must relight the great lamp before the ship SS Pelangi reaches the rocks on a stormy night.

Three painted scenes (the keeper's cottage, the cliff path, the lamp room), an NPC who remembers what you have done, eight story-driven puzzles, and a full inventory + dialogue system. Click a hotspot and Mara walks there and uses it at once; hover any hotspot and the cursor tells you what will answer back. No libraries, no network, no assets — plain HTML5 canvas with synthesised WebAudio sounds, playable offline.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 in a desktop browser.

## How to win

Find the brass key under the rug, open the drawer for the flint striker, take the oil can and the cleaning cloth, unlock the gate, then in the lamp room: wipe the lens, pour the oil, strike the flint. The beam comes back and the Pelangi turns away from the rocks.

## Layout

- `game/index.html` — the page; `game/src/` — one clear job per file: `config.js` (constants), `random.js` (seeded RNG), `world.js` (scenes, hotspots, puzzles, dialogue), `render.js` (all painting), `input.js` (mouse + keyboard), `audio.js` (synthesised sounds), `shots.js` (deterministic screenshot poses), `main.js` (state machine + loop).
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`.
- `serve.ts` — a tiny static server for local play.
- `screenshots/` — four real renders of the game: cover (cottage), cliff path, lamp room, win.
- `tools/test-game.mjs` — Playwright end-to-end test: the full playthrough plus screenshot capture.

---

<sub>Entered on [make.fun](https://make.fun/?ref=a95t5pag&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
