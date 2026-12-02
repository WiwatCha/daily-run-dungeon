# Playtest bot

Plays whole campaign runs headless in Chrome and reports JS errors, softlocks and win/loss per fight.
It uses the game's own `window.__auto` mode: QTEs resolve automatically at the chosen skill, animations
are skipped, and the bot drives the game clock (`__tick`) and plays `__best` cards via `__act`.
Menus are played by clicking whatever `[data-a]` buttons are on screen, so new screens mostly just work.

```
npm i -g playwright            # once (uses system Chrome if Playwright's Chromium is missing)
node tools/playtest/bot.mjs --runs 10 --planet 0 --skill mix
```

Options: `--runs N`, `--planet 0|1|2` (earlier planets are marked cleared; locked "coming soon" planets refuse),
`--dif 0|1|2`, `--skill mix|perfect|good|miss`, `--json out.json`, `--headed`, `--verbose`,
`--fightlimit SEC` (sim seconds before a fight counts as stuck, default 900).

Exit code 1 if any run hit a JS error or a softlock, so it can gate every gameplay change.

# Editing game.js

`js/game.js` is generated. Edit the parts in `js/src/` and run `node tools/build.mjs`
(`--check` fails if game.js is stale). The parts share one block scope, so they are joined, not loaded separately:

| file | contents |
|---|---|
| 00-core.js | RNG, profile/save, stars, sound, music |
| 10-combat-rules.js | QTE, damage/card effects, captains, deck styles, enemy AI |
| 20-run.js | run state, rooms, campaign map, ARK grinding, rewards helpers |
| 30-combat-live.js | card play, SYNC, real-time clock, gun, enemy turn/parry/dodge, FEVER, win/lose |
| 40-ui.js | render, menus, ARK, save slots, input, battle music, music player |
