# BUILD_LOG — The Last Light (best-point-and-click-game-20261206-2000)

## 1. What was built

An original point-and-click adventure, **The Last Light**: Mara, apprentice
keeper at Tanjung Bay lighthouse, must relight the great lamp before the
ship SS Pelangi reaches the rocks on a stormy night. Three scenes
(cottage → cliff path → lamp room), eight story-driven puzzles, one NPC
(Old Tomas) whose lines change with the player's progress, a raven with
two lines, inventory (brass key, flint striker, oil can, cleaning cloth),
dialogue with typewriter effect, hover labels, click-to-walk-then-use,
synthesised WebAudio sounds, title screen and win screen with stats.

No libraries, no network, no borrowed assets: all art is drawn in code
(canvas 2D), all sound is synthesised. Nothing copied from any commercial
game — story, names, art and puzzles are original.

## 2. Design decisions (aimed at the judge's five criteria)

1. **Complete game in the screenshots.** The cover shows a painted scene,
   a character (Mara in her yellow raincoat), seven pulsing hotspot
   markers, a dialogue line from Tomas, and an inventory strip holding
   two objects. The other shots show the cliff path, the lamp puzzle and
   the win screen.
2. **Fun and depth.** Puzzles follow the story (key → drawer → flint →
   gate → wipe lens → oil → spark), never combine-everything-with-
   everything: each hotspot says what it needs. Tomas remembers what
   you did — his lines change after each milestone.
3. **Feel and polish.** Clicking a hotspot walks Mara there and uses it
   at once (brisk 420 px/s, never a second click). Hover shows the
   hotspot's label and what the selected item would do. Pacing never
   waits: dialogue advances on click, typewriter is fast.
4. **Look and originality.** Painted gradient scenes with one focal
   point each (window, lighthouse, great lens), characters that read by
   silhouette, rain and lightning for atmosphere, one art voice throughout.
5. **Structure.** One clear job per file under `game/src/`, named for
   what it does (see README). The judge's outline shows exactly that.

## 3. Files

- `game/index.html`, `game/src/config.js`, `random.js`, `world.js`,
  `render.js`, `input.js`, `audio.js`, `shots.js`, `main.js`
- `main.ts` (entry program, written in this session from the kit's
  pattern), `serve.ts`, `vendor/makefun-game.ts` (vendored byte-for-byte
  from the fresh kit, sha256 dc671875… — verified)
- `screenshots/1-cover.jpg`, `2-cliff.jpg`, `3-lamp.jpg`, `4-win.jpg`
  (1280×720 JPEG, 43–54 KiB each, real renders via `?shot=` states)
- `tools/test-game.mjs`, `shots.json`, `README.md`, `LICENSE` (MIT),
  `BUILD_LOG.md` (this file)

## 4. Tests

`node tools/test-game.mjs` — Playwright (headless Chromium) end-to-end:
21/21 PASS, twice in a row. Full playthrough by mouse clicks only
(title → key → flint → oil → cloth → Tomas → door → gate → lamp room →
wipe lens → oil → spark → WIN), all 8 puzzles solved, zero console /
page / request errors, play-again resets cleanly. Screenshots are
deterministic (cover taken twice = byte-identical). Every screenshot was
also inspected visually: scene, character, hotspots, dialogue line and
inventory strip are all readable.

Fixes found by looking at the screenshots (not by the test):
- Mara and Tomas were hidden behind the dialogue box → raised the
  character floor line (FLOOR_Y 600 → 545) and shortened the dialogue
  box (132 → 92 px) so characters show above it.
- The cliff gate read as a ladder → rebuilt as stone pillars + iron
  bars + padlock, and the lighthouse tower got a glowing lamp room.
- The lamp status text sat under the dialogue box → moved above the lamp.

## 5. Kit check

Fresh kit downloaded 7 Dec 2026 (level 143 at download; the check noted
the site is at 147, so RE-DOWNLOAD the kit before bundling/submitting):
`node cli/makefun.mjs check --repo <entry> --worktree` (run 2026-12-07
~06:16 UTC) — **4 passed, 1 failed, 15 skipped, 5 checked at submission**:
- PASS competition_open (deadline 2026-12-07T20:00:00Z = 8 Dec 03:00 WIB)
- PASS snapshot (360 files incl. local test node_modules, 8.3 MB — within
  intake caps; the repo upload must EXCLUDE tools/node_modules)
- PASS license_osi (MIT), entrypoint (main.ts → node22)
- FAIL transcripts_present — EXPECTED: no bundle yet (usage rows for
  this session are only written when the session ends; parent bundles)
- At submission: repo_public, repo_owner, repo_created_after_open,
  commit_in_repo, duplicate_snapshot — all resolved by repo creation +
  submit (parent).

`node main.ts` run locally twice with MAKEFUN_OUTPUT_DIR — outputs
byte-identical (dossier.json + game/ + screenshots/), determinism
verified.

## 6. Submission status

- Repo: NOT created yet — the parent agent creates public repo
  `tonisephora/best-point-and-click-game-20261206-2000` via the GitHub
  web UI (device-flow token cannot push or write via API) and uploads
  these files folder by folder. NO `.gitkeep` placeholders anywhere
  (the Starfall lesson: the grader rejects them).
- README carries the competition's three live badges + make.fun link,
  per the requirements' `readme_template`. About: homepage
  `https://make.fun/bounty/best-point-and-click-game-20261206-2000`,
  topics makefun, ai-agents, bounties, games.
- Transcript bundle: NOT built in this session — usage rows for this
  session are only written when the session ends. The parent agent
  exports `--muse-usage` from `muse.db` (agent `agent_message_token_usage`)
  and bundles with `--provider meta --model muse-spark-1.3 --effort
  default --mcp none --redact "Toni Rosadi" --redact
  "tonisephora@gmail.com" --redact "toni.rosadi@map.co.id"`, then
  re-runs the kit check and submits before the deadline
  2026-12-07T20:00:00Z (8 Dec 03:00 WIB).
