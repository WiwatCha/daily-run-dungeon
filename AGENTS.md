# AGENTS.md: Echoes of Lumen (daily-run-dungeon)

Rules for any AI agent (Antigravity/Gemini, Claude, others) working in this repo.
Owner: TUM. **Always reply to TUM in Thai**, short and direct, no preamble.

## 0. Current game vs retired (read first; TUM 20 Dec 2026)

Players play **Star Hoard**. The old card fight is retired: never fix, polish or measure it.

| What players see now | Code |
|---|---|
| Title, Control Room, team, star map, sword/suit, shop, Crew Log, achievements, ARK, settings, save/load | `js/src/40-ui.js`, `39s-hoard.js` views, `css/*-b.css` (UI Guideline B) |
| Planet explore map (walk, O₂, objects) | `js/src/39x-explore.js`, `39x-strike.js` (first strike), `css/explore.css` |
| **The fight** | `proto/star-hoard/index.html`, opened by `hoardFight()` as a full-screen iframe `#hoardfr` (z-index 9000): nothing of the main page shows over it |
| After a fight: Power Up (`hchip`), crew rescue (`reward`), PLANET CLEAR (`.pcb`), Mission Failed (`.mf`), Trial | `js/src/39s-hoard.js`, `25*-trial*.js` |

**Retired (card fight):** anything reached only with `?hoard=0`: card hand, LINK A/B/C, HUD v2/v3/v4 (`?hud=`), card victory `.dx` / old defeat,
`tools/guard/retired.mjs` lists the files (RETIRED = card fight only, MIXED = mostly card fight with a few live functions).

Rules:
1. Before fixing a screen, open the default build (no `?hoard=0`) and confirm players reach it. If a check fails on a retired screen, fix the **check**, not the game.
2. Layout checks measure only live screens (`tools/layout/check.mjs`: bridge, hfight, hchip, reward, pclear, mf). Drive fights with
   `toExplore` / `startHoardFight` / `winHoardFight` in `tools/layout/scenes.mjs`; `toFight`/`mockFight`/`toReward`/`toDefeat` are the retired card fight.
3. `node tools/guard/retired.mjs` (pre-push and GitHub checks) fails if a tool opens `?hoard=0` or a branch edits a RETIRED file without
   `retired-ok: <reason>` in a commit message. Write `retired-ok` only when TUM asked for that change.
4. Old tools still on the card fight (do not trust their results for the live game until moved): `tools/perf/budget.mjs`,
   `tools/playtest/hit-cue-audit.mjs`, `tools/playtest/beat-audit.mjs`, `tools/layout/mock-compare.mjs`.

## 1. Project

- **Echoes of Lumen: Starlight Counter**: Star Hoard action fights (slash shots to hoard stars, parry lunges, release stars) + planet explore + roguelite runs. The card game is retired (section 0).
- Plain HTML/CSS/JS + **PixiJS** (`lib/pixi.min.js`). No framework, no npm app build. Live on GitHub Pages from `main`:
  https://wiwatcha.github.io/daily-run-dungeon/
- Run locally with `play-local.command` (Mac) or `play-local.bat` (Windows) -> http://localhost:8765/.
  Never open `index.html` via `file://` (WebGL blocks images).

### Where code lives

| Path | What |
|---|---|
| `js/src/*.js` | **Game logic source.** Joined in file-name order into ONE shared scope. Edit these. |
| `js/game.js` | GENERATED. Never edit by hand. |
| `css/battle-hud.src.css` | Battle HUD source (`$N` -> `calc(N*var(--u))`). |
| `css/battle-hud.css` | GENERATED from the `.src.css`. |
| `css/control-room.css` | Only stylesheet for the Control Room (hub) screen. |
| `css/mobile-portrait.css`, `fight-v83.css`, `victory-v2.css`, `fight-v2.css` (UI v2 fight HUD, `?hud=3`), `kinetic-v2.css`, `ui-motion.css` | Other screen styles. |
| `js/*.js` (data, elem, foes, story, fx, qte, rig...) | Separate scripts loaded by `index.html`. |
| `lang/*.js` | Translations (en/ja/zh). Thai is the source text. |
| `art/` | WebP game art (see `art/README.md`). |
| `tools/` | build, layout check, playtest bot, rig tools. |

### Build step (required after editing `js/src` or `battle-hud.src.css`)

```
node tools/build.mjs           # rebuild game.js + battle-hud.css, AND bump the ?v= stamp in index.html
node tools/build.mjs --no-bump # rebuild without a new stamp
node tools/build.mjs --check   # fail if generated files are stale
```

- The `?v=YYYYMMDD<letters>` cache-bust on every `<script>`/`<link>` in `index.html` is the **version label**
  shown on the title screen (`js/src/39i-version.js`). Every build bumps it (Bangkok date). If you change a
  file that is not rebuilt (e.g. other CSS), still run `node tools/build.mjs` so players get the new version.
- Commit the generated files together with their sources.

### Checks before push

```
git config core.hooksPath tools/hooks   # once per clone: pre-push runs both checks below
node tools/build.mjs --check
node tools/layout/check.mjs             # 8 screen sizes x live screens (bridge, Star Hoard fight, Power Up, crew rescue, PLANET CLEAR, Mission Failed); fails on overlap / off-screen / text spill / tap target <36px / anything over the fight
node tools/guard/retired.mjs            # fails on edits to retired card-fight code or tools that open it (section 0)
```
**Performance (TUM 12 Dec: phones got hot):** `node tools/perf/css-lint.mjs` runs in pre-push and fails if a file gains a `@keyframes` that animates
anything but `transform` / `opacity` (filter, box-shadow, text-shadow, width, top... repaint every frame). Never add `backdrop-filter` to fight UI.
Measure with `node tools/perf/budget.mjs` (phone sizes use a phone user agent, so the game picks the phone graphics tier; `--strip anim|filter|pixi`
shows what each cost is worth). Compare with the last saved baseline in `tools/perf/out/` before and after a UI change.

After any change to enemy attacks, QTEs or the fight HUD of the **retired card fight** only, `node tools/playtest/hit-cue-audit.mjs` applies (fails if the team
takes a hit with no visible cue on screen: no slash/parry graphic and no auto-guard line).
**Battle animation strips** (`art/foes/anim/<id>/`, `art/heroes/anim/<id>/`, `art/heroes/c37_anim/`): after adding or changing any strip, run
`python3 tools/anim/mobile-strips.py` and commit the `m/` folder with it (0.6x phone copies; a stale copy shows old art on phones).
The script also writes each strip's content hash into `anim.json` (`a.<anim>.h`); the fight asks for strips with `?h=<hash>` and for `anim.json` with `?v=<build>`,
so a replaced strip is a new URL and no cache (browser, `sw.js`) can show old art. Pre-push runs `python3 tools/anim/check-strips.py`: it fails if a strip changed
without its hash, an `m/` copy is missing, or rejected art (the `BAD` list, e.g. round-1 Tempest idle) comes back. Never copy strips from an older Gemini output over newer ones.
After any change to the Star Hoard fight (`proto/star-hoard/`), also run `node tools/playtest/path-release-audit.mjs` (fails if releasing stars along a drawn path
produces NaN or an error, or if one draw error stops the fight loop: that froze the game on 15 Dec).
**Voice-over** (`VO` map in `js/story.js` -> `audio/vo/en/<ID>.mp3`): pre-push runs `node tools/playtest/vo-audit.mjs` (fails if a VO key no longer matches its story line
or a file is missing; prints which lines are not voiced yet). After changing `voPlay()` or story/Auto Dialog flow, run it with `--live` (phone autoplay rule:
every voiced boss line must play with no tap). Play voice only through `voPlay()` (Web Audio); a new `<audio>` started without a tap is silent on phones.
If you re-record a file under the same ID, bump `VOV` in `js/src/20-run.js`.
After any change to QTE timing or the music/beat map, also run `node tools/playtest/beat-audit.mjs --synth` (fails if QTE strikes drift off the music beat:
median > 30 ms or p90 > 60 ms). `tools/beats/beats.py` rebuilds `js/beats.js` with the BEATS tempo as prior.
Screenshots land in `tools/layout/out/`. Rules for Control Room layout are in `tools/layout/README.md`
(grid areas in `.br-ui`, size tokens, mark new panels `data-box`).

### URL switches (kept per tab via sessionStorage)

| Switch | Effect |
|---|---|
| `?hoard=0` / `?hoard=1` | Star Hoard fights (`js/src/39s-hoard.js` + `proto/star-hoard/`) are the default; `?hoard=0` brings back the old card fights for this tab. Card HUD switches below only matter with `?hoard=0` |
| `?hud=3` / `?hud=2` | HUD v3 (decision cluster under battle view, full-width battlefield) on / off (`js/src/39f-hud3.js`) |
| `?star=1` / `?star=0` | Wildcard v2: tap the ✦ button (PC: C or D) to light the blinking star (`js/src/39g-wild-tap.js`). **On by default with `?hud=3`** (the mockup's "✦ จุดดาวอิสระ" button); `?star=0` turns it off |
| `?build=1` / `?build=0` | Builds phase 1 (blitz / bastion picked on deck screen); also enables ✦ (`js/src/39h-builds.js`) |
| `?hud=4` | HUD4: minimal phone-portrait fight HUD (also turns HUD3 on). Field runs to the screen bottom and never resizes; the hand slides down during the enemy attack (`body[data-ph]`). `css/hud4.css`, `js/src/39n-hud4.js` |
| `?perf=1` / `?perf=0` | Perf meter in the top-left corner: fps, p95 frame time, long frames, running animations, DOM nodes, graphics tier (`js/src/39m-perf-meter.js`) |
| `?rcv=0` | Turns OFF Star Hoard STAR RECOVERY (on by default since TUM OK 16 Dec; first scatter shows a one-time tip, `hq_rcv`): hit with 3+ stars = 0.3 s slow-mo, ~70% of lost stars scatter as silver stars to pick back during invulnerability, all back = RECOVER! + ult gauge +1; purple eater swallows (`RC`/`rcvScatter` in `proto/star-hoard/index.html`) |
| `?unl=0..6` / `?unl=x` | Force a stage of the unlock ladder for testing (`js/src/39p-unlock.js`); `x` = back to the real stage |

Example: `http://localhost:8765/?hud=3&star=1&build=1`

## 2. Where truth lives

- Game design truth = **`01-gdd.md`** (systems + real numbers) and art truth = **`02-art.md`**. These live in TUM's
  Claude project (`knowledge/`), not in this repo. If you need a number, ask TUM to paste the section.
- **If code and doc disagree, the code wins**; tell TUM the doc needs an update.
- Never guess numbers. Never bring back a system that was removed unless TUM asks.

## 3. HUD / UI rules (mandatory for any UI work)

1. **0.5-second glanceability**: big bold numbers, clear icons, distinct silhouettes over text. HP, Energy, Shield, Timer readable in peripheral vision.
2. **Strict hierarchy**:
   - Primary (largest/brightest): Player HP, Enemy Intent/Break, Energy, Hand cards, Turn timer.
   - Secondary: Ultimate/LINK gauge, Next cards, Ammo/Reload.
   - Tertiary (compact, edge-anchored): Stage/Floor, Gold, Star map, Pause.
3. **Spatial grouping**: keep related info together. Energy + Ult gauge + Turn timer + Next cards = one focal zone.
4. **70% clear combat viewport**: center battlefield unobstructed; anchor HUD to edges or small diegetic UI near characters.
5. **Contextual states**: Normal = clean high-contrast sci-fi. Critical (HP <25%, O2 <20%) = crimson/amber, hazard stripes, pulsing borders, warning badges. Dim non-active elements during enemy QTE; highlight cards/energy in player counter phase.
6. **Sci-fi cohesion**: no flat rectangles or dated rounded boxes. Use chamfered metallic frames, 45° slanted segmented bars, holographic glow, subtle grid/radar texture.
   Color code: **Crimson/Red** = enemy & danger · **Cyan/Emerald** = player & defense · **Gold/Amber** = energy & currency · **Rainbow/Prismatic** = Ultimate/LINK overcharge.
7. **Instant affordance**: hotkey badges (Q, W, E, R, SPACE), hover/ready glow, clear cost (large top-left energy cost on cards).

### UI workflow

- **Mockup first**: big UI changes need mockups for **PC landscape and mobile portrait**, approved by TUM before coding.
- Before handing over, screenshot **4 sizes**: iPhone portrait, Android portrait, PC landscape, phone landscape.
  Nothing overlaps, nothing leaves the frame. Check FPS on a low-end device.
- **Platform priority: PC landscape (Steam) first**, then mobile.
- A new system is done only with all 3: mechanic + visual that explains it + tutorial/warning.
- Feedback is collected first and fixed in batches when TUM says so, grouped by screen.

## 4. Art

- Style: **ASTRA** (anime key-visual, cel-shaded, hard shadows). Full guide in `02-art.md` (Claude project) and `art/README.md`.
- Game art is WebP. Never name real games, artists or characters in image prompts.
- Every new character (hero, enemy, NPC) is drawn as **separate layers** from the start (head, hair, face/eyes/mouth, torso,
  upper/lower arms, hands, legs, cloth/skirt, weapon), each part fully drawn where hidden, ready for rigging.

## 5. Collaboration rules (Claude + other agents share this repo)

- **Never commit or push to `main`.** Work on a branch named `antigravity/<topic>` (e.g. `antigravity/hud-energy-bar`).
- Start each task from fresh main: `git checkout main && git pull`, then branch.
- One topic per branch. Open a **Pull Request** to `main` when done, with what changed + screenshots (4 sizes for UI).
- **Never merge PRs.** Claude reviews, runs `node tools/playtest/bot.mjs --quick`, and merges.
- **Don't touch balance numbers** (HP, damage, costs, rewards, drop rates, foe stats) unless TUM asks; any balance change
  must be checked with `node tools/playtest/bot.mjs --quick` (targets: normal fights 85-90% win, bosses 60-70%).
- **Don't edit files that another open PR is changing.** Check open PRs first; if you must, tell TUM.
- Always run `node tools/build.mjs` and commit generated files; never hand-edit `js/game.js` or `css/battle-hud.css`.
- Keep commits small with clear messages. Don't commit secrets, `node_modules`, or `tools/layout/out/`.
