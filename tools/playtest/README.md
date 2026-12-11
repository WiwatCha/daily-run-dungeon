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
`--dif 0|1|2`, `--skill mix|perfect|good|miss`, `--persona …`, `--device pc|mobile`, `--jobs N` (parallel runs), `--batch N`, `--boss [hp]`, `--bal JSON`, `--json out.json`, `--headed`, `--verbose`,
`--fightlimit SEC` (sim seconds before a fight counts as stuck, default 900).

## Human-like players (v85)

**After every balance change run `node tools/playtest/bot.mjs --quick`** (about 3 minutes on 4 cores).
It plays `casual` (the persona the targets are judged on) and `pro` (the ceiling) on every open planet, up to 60 runs each,
and stops a persona early once its fight win% is clearly outside the target. The last table marks each cell:
`ok` inside the target, `LOW` / `HIGH` the whole 95% interval is outside, `low?` / `high?` outside but not certain yet.
Run the full set (`--persona all --planet all --runs 60 --jobs 4 --batch 40`, about 20 minutes) once before closing a balance pass.

The bot is fast because, unless `--paint` or `--headed` is given, fights are not repainted, animation frames are off,
and the ult cut-in is skipped (it used to wait 2.6 s of real time per SYNC). Game rules are untouched: the quick run and the
old slow run agree within 4 points (casual fights 85/68/59/63% vs 87/72/63/61% on planets 1-4).

`--skill mix` plays every card instantly and never picks a wrong one, so its win rates are higher than a real player's.
`--persona` plays like a kind of person instead. Use these numbers for balance targets (fights 85-90%, bosses 60-70%).

```
node tools/playtest/bot.mjs --persona all --runs 60 --jobs 4 --batch 20 --planet 1
node tools/playtest/bot.mjs --persona casual --device mobile --boss --runs 100 --jobs 4 --batch 20 --planet 3
```

| persona | PERFECT / MISS | beat hit | time per card | wrong card | OVERDRIVE | route |
|---|---|---|---|---|---|---|
| `newbie` มือใหม่ | 10% / 38% | 50% | 1.6-3.2 s | 40% | never | rest first, avoids elites |
| `casual` ทั่วไป | 25% / 24% | 66% | 0.9-1.8 s | 15% | after PERFECT | random |
| `risky` สายเสี่ยง | 35% / 26% | 70% | 0.4-0.9 s | 10% | always | elites first, attack cards before shields, boon instead of heal |
| `pro` สายเก่ง | 60% / 6% | 90% | 0.35-0.7 s | 2% | after PERFECT | random |

`--device mobile` adds touch handicaps: PERFECT ×0.8, MISS +5%, beat hit -5%, +0.25-0.35 s per card, gun ×0.85.
The table lives in `PERSONAS` / `DEVICE` at the top of `bot.mjs`. The numbers are assumptions: replace them with
measured ones (PERFECT/MISS share, seconds per card) from real play sessions when there are some.
The game reads the QTE side from `window.__bot` (see `BOT()` in `js/src/10-combat-rules.js`); without it nothing changes.

The report adds, per room type: win% with a 95% interval, share of fights where the near-death save (HP 1) fired, and cards played per fight.
`--bal '{"ls":.9}'` tries another near-death threshold (the game's is `LS_TH` = 0.8; 2 = off) without changing the game.
Careful: `--bal` replaces the whole `BAL` object, so every multiplier left out becomes 1. Always pass the full set from `js/src/20-run.js` plus the change:
`--bal '{h:{fight:1.8,elite:2.5,ghost:2.5,boss:6},d:{fight:1.1,elite:1,ghost:1,boss:.7},r:.12,l:1,ls:2}'`

Fights are counted once per fight object. Before v85 the bot keyed them on the foe's name, and a squad (planet 2+) swaps the foe every assault,
so one room was reported as many won fights and the win rates of planets 2+ read far too high.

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

## Hit-cue audit (11 Dec)

`node tools/playtest/hit-cue-audit.mjs` plays planet 1 floors 1-3 (fight, elite, boss) on PC and iPhone without touching the controls
and checks every hit the team takes: it must follow a QTE whose cue was really on screen, or (planet 1 floor 1, cards-only) the
"🛡 team guards by itself" line. Exit 1 on any blind hit. Options: `--sizes pc,iphone,land`, `--floors 0,1,2`, `--types fight,elite,boss`, `--secs 70`.

## Letter slashes in the bot (11 Dec)

The persona bot now meets the HUD v3 letter slashes (V N Z S W M X) at the same odds as a player (`foeLtr` in `js/src/39c-foe-variety.js`);
a letter counts as a harder QTE (`LTR_DF` = 1.35 on the bot's PERFECT/MISS odds). Boss trims per planet live in `PLANETS[].trim.boss`
(`js/story.js`, [HP ×, damage ×]): ignis 2.3/1.9, zephyra .75/.8, voltis .55/.6, terra .42/.45. Measured with
`--persona casual --boss --runs 100-120`: 65 / 68 / 61 / 70% (before: 85 / 34 / 34 / 29%).
