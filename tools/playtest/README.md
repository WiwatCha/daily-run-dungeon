# Playtest tools

The game has one fight: Star Hoard (the frame `proto/star-hoard/`, started by `hoardFight` in `js/src/39s-hoard.js`).
The old card fight (`?hoard=0`) and its tools (`bot.mjs`, `hit-cue-audit.mjs`, `beat-audit.mjs`) were removed on
20 Dec 2026 and archived on branch `archive/card-fight`. Do not bring them back without TUM.

- `node tools/playtest/vo-audit.mjs`: every voice-over line matches a story line and has its mp3 (runs in CI).
- `node tools/playtest/path-release-audit.mjs --n 60`: releases Star Hoard stars along random drawn paths and fails on
  NaN positions or thrown errors (the "fight freezes" bug, 15 Dec). `--n 200` takes about 8 minutes here.
- `node tools/playtest/rival-duel.mjs`: 15 meetings with a planet's rival (touch, slash, dash, late or missing pictures); fails if the
  long sword duel does not open (runs in pre-push and CI, about a minute).
- Screens and layout: `node tools/layout/check.mjs` (plays planet 1 for real in Star Hoard at 8 sizes, see tools/layout/README.md).
- Balance: the fight frame has its own bot (`bot=1&spd=3` on the frame URL). Bot numbers are guesses, so TUM plays before tuning.

# Editing game.js

`js/game.js` is generated. Edit the parts in `js/src/` and run `node tools/build.mjs`
(`--check` fails if game.js is stale). The parts share one block scope, so they are joined, not loaded separately:

| file | contents |
|---|---|
| 00-core.js | RNG, profile/save, stars, sound, music |
| 10-combat-rules.js | captains, crew/enemy helpers still shared with Star Hoard |
| 20-run.js | run state, rooms, campaign map, ARK grinding, rewards helpers |
| 30-combat-live.js | fight end (check/finish/merge), bark/barkShow, big texts, rewards |
| 39s-hoard.js | Star Hoard: the only fight (iframe proto/star-hoard/), team, Power Up, sword |
| 40-ui.js | render, menus, ARK, save slots, input, battle music, music player |


## Star Hoard smoke — Ignis

From the repo root, using the existing Node + Playwright Chromium setup:

```sh
node tools/playtest/e2e-smoke.mjs
# Acceptance run: stop on any failed pass
for i in 1 2 3; do node tools/playtest/e2e-smoke.mjs || exit 1; done
```

Each invocation runs PC 1920×1080 and touch/mobile 390×844 concurrently.
Both are Chromium (not physical iOS or Safari). Fresh non-persistent contexts
serve local built assets via route interception. No actual server, external
network, saved player profile, or game rebuild is used. Check generated files
with `node tools/build.mjs --check` before measuring a new revision.

Each row prints PASS/FAIL and elapsed seconds. Failures continue to the other
cases and set exit 1. A page error, crash, missing transition or failed check
also fails the run. The suite has a 295 s hard watchdog, including startup.
A launch error is an infrastructure failure, not a gameplay verdict.

1. Win a regular fight. Move the avatar to an orb and let the real map tick
   award exactly its chip, checking both live and autosaved data.
2. Take lethal damage with the test hook, decline a revive if offered, check
   one loss message, zero HP and Mission Failed.
3. Open pause and confirm exit twice. Expect one quit, home and no iframe.
4. Run separate wins and losses against an awake foe in slash range. Use
   XDuel demo inputs or idle, advance its manual clock and click Skip on the
   actual fin/lose scene. Skip also exists at mid, not during ordinary play.
   Loss costs one HP only above 1 HP. Check run and next fight starting HP.
5. Remove the two profile duel fields and the run's orb field from synthetic
   storage, reload, resume the same seed and complete case 1 again.
6. Beat planet 1 boss and verify the visible PLANET CLEAR panel.

The shared scenes helpers enter the map, start encounters (including marking
boss prerequisites complete) and deal winning damage. These are integration
checks, not manual parry accuracy, a complete planet traversal or timing QA.
Duel transitions use the map slash handler directly because startHoardFight
would request a separate encounter. No scene is forced to a result screen.
