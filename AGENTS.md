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
| Explore <-> fight joins: 12 ink joke scenes (first strike / ambush), fights start by themselves (only the first fight ever and bosses keep the pre-fight page), Power Up pick page over the map after a won plain fight | `js/inkcut.js`, `js/src/39y-join.js`, `js/src/39s-menu-art.js` (page + pictures of every Power Up, how-to-play comic), `css/menus-b.css`, art `art/ui/ink/` (made by `tools/ink/ink.py`) |
| After a fight: Power Up page (`hchip`, now only Trial / free supply), crew rescue (`reward`), PLANET CLEAR (`.pcb`), Mission Failed (`.mf`), Trial | `js/src/39s-hoard.js`, `25*-trial*.js` |

**Removed (card fight), 20 Dec 2026:** the card fight (`?hoard=0`: card hand, LINK A/B/C, gun, QTE `js/qte.js`, HUD v2/v3/v4,
`?hud=`/`?star=`/`?build=`/`?unl=` switches, multiplier mode) was taken out of the game at TUM's request. It is **archived on branch
`archive/card-fight`** (main at v20261220a, the last build with `?hoard=0`). To look at or reuse old code: `git show archive/card-fight:js/src/<file>`
or check the branch out and open `index.html?hoard=0`. `tools/guard/retired.mjs` lists the deleted paths (RETIRED).

Rules:
1. Before fixing a screen, open the default build and confirm players reach it. If a check fails on a screen players never see, fix the **check**, not the game.
2. Layout checks measure only live screens (`tools/layout/check.mjs`: bridge, hfight, pick, hchip, reward, pclear, mf). Drive fights with
   `toExplore` / `startHoardFight` / `winHoardFight` in `tools/layout/scenes.mjs`.
3. `node tools/guard/retired.mjs` (pre-push and GitHub checks) fails if a tool opens `?hoard=0` or a branch adds back a deleted card-fight file
   without `retired-ok: <reason>` in a commit message. Write `retired-ok` only when TUM asked for that change.
4. Do not bring card-fight code back from the archive unless TUM asks.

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
| `css/mobile-portrait.css`, `fight-v83.css`, `victory-v2.css`, `fight-v2.css`, `kinetic-v2.css`, `ui-motion.css` | Other screen styles (card-fight rules removed 20 Dec; what is left styles #bark, #cue, crew cards and story). |
| `js/*.js` (data, elem, foes, story, fx, rig...) | Separate scripts loaded by `index.html`. |
| `lang/*.js` | Translations (en/ja/zh). Thai is the source text. |
| `css/fonts.css`, `css/fonts-main.css`, `css/fonts/` | Chakra Petch + Kanit, bundled so the game looks the same offline. Never link fonts.googleapis.com in the game; add the file here. |
| `art/` | WebP game art (see `art/README.md`). |
| `tools/` | build, layout check, playtest audits, guard, rig tools. |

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
node tools/layout/check.mjs             # 9 screen sizes x live screens (bridge, Star Hoard fight, Power Up, crew rescue, PLANET CLEAR, Mission Failed); fails on overlap / off-screen / text spill / tap target <36px / anything over the fight
node tools/guard/retired.mjs            # fails if removed card-fight code comes back or a tool opens it (section 0)
```
**Performance (TUM 12 Dec: phones got hot):** `node tools/perf/css-lint.mjs` runs in pre-push and fails if a file gains a `@keyframes` that animates
anything but `transform` / `opacity` (filter, box-shadow, text-shadow, width, top... repaint every frame). Never add `backdrop-filter` to fight UI.
Measure live with `?perf=1` (fps, p95 frame time, long frames). (`tools/perf/budget.mjs` measured the card fight and was removed 20 Dec.)

**Making or redrawing any character animation: read `tools/anim/MAKE-ANIMATION.md` first** (method, past mistakes, check list; TUM 25 Dec 2026). In short: hands, props and faces
move as solid pieces and are never stretched, face colour follows the painted shape, and every loop is checked as an enlarged video before TUM sees it.

**Battle animation strips** (`art/foes/anim/<id>/`, `art/heroes/anim/<id>/`, `art/heroes/c37_anim/`): after adding or changing any strip, run
`python3 tools/anim/mobile-strips.py` and commit the `m/` folder with it (0.6x phone copies; a stale copy shows old art on phones).
The script also writes each strip's content hash into `anim.json` (`a.<anim>.h`); the fight asks for strips with `?h=<hash>` and for `anim.json` with `?v=<build>`,
so a replaced strip is a new URL and no cache (browser, `sw.js`) can show old art. Pre-push runs `python3 tools/anim/check-strips.py`: it fails if a strip changed
without its hash, an `m/` copy is missing, or rejected art (the `BAD` list, e.g. round-1 Tempest idle) comes back. Never copy strips from an older Gemini output over newer ones.
After any change to the Star Hoard fight (`proto/star-hoard/`), also run `node tools/playtest/path-release-audit.mjs` (fails if releasing stars along a drawn path
produces NaN or an error, or if one draw error stops the fight loop: that froze the game on 15 Dec).
After any change to the planet map, the sword duel or how a fight opens (`39x-*.js`, `39y-join.js`, `39z-*.js`, `js/duel.js`), run `node tools/playtest/rival-duel.mjs` (pre-push and GitHub run it too):
the planet's rival must always open its long duel, by touch, slash or dash, and with late or missing pictures. Never add a fallback that skips the duel without telling the player (`exDuelMiss()`).
**Voice-over** (`VO` map in `js/story.js` -> `audio/vo/en/<ID>.mp3`): pre-push runs `node tools/playtest/vo-audit.mjs` (fails if a VO key no longer matches its story line
or a file is missing; prints which lines are not voiced yet). After changing `voPlay()` or story/Auto Dialog flow, run it with `--live` (phone autoplay rule:
every voiced boss line must play with no tap). Play voice only through `voPlay()` (Web Audio); a new `<audio>` started without a tap is silent on phones.
If you re-record a file under the same ID, bump `VOV` in `js/src/20-run.js`.
Voice language is a separate setting from menu/subtitle language (TUM 22 Dec 2026): `VOLANG` / `VOREC` / `voFile()` in `js/i18n.js`. To add Thai/Japanese/Chinese
voices put `audio/vo/<th|ja|zh>/<ID>.mp3` and list the ID in `VOREC`; a line not listed plays in English.
`tools/beats/beats.py` rebuilds `js/beats.js` (music tempo map) with the BEATS tempo as prior.
Screenshots land in `tools/layout/out/`. Rules for Control Room layout are in `tools/layout/README.md`
(`css/bridge-b.css`, mark new panels `data-box`).

### URL switches (kept per tab via sessionStorage)

| Switch | Effect |
|---|---|
| `?perf=1` / `?perf=0` | Perf meter in the top-left corner: fps, p95 frame time, long frames, running animations, DOM nodes, graphics tier (`js/src/39m-perf-meter.js`) |
| `?pfxg=0` / `?pfxg=1` | How the fight's glow layer (`proto/star-hoard/pfx.js`) gets the picture. On Safari and every iPhone / iPad browser (`navigator.vendor` = Apple) the full picture took 18-26 ms a frame to hand over (36 fps on an M1 Max), so there it reads a half-size copy and lays only the light over the sharp picture (`PFX.glass`, 26 Dec). `1` = use that way everywhere, `0` = the old way. Measure WebKit on a Mac with `tools/perf/webkit/run.sh` (Chrome does not show this lag) |
| `?deck=0` | Turns OFF the one controller (on by default, TUM OK 24 Dec): one space game-pad for the fight and the planet map, picture in `js/deck.js` (loaded by both pages, takes no input itself), fight side `dkState` / `dkCol` / `hudPortD` in `proto/star-hoard/index.html`, map side `js/src/39z-deck.js` + `.dkm` in `css/explore.css`. Input is unchanged: drag anywhere on the left half = move, tap anywhere on the right half = slash. Phones: HP sits at the bottom and the HUD starts below the phone's own top bar (`?safe=62` = test that bar on a PC). PC fight also moves with WASD. iPad held sideways (TUM 26 Dec 2026): the PC column with finger buttons (`DECK.tab`, `TABL()`, `.dkt`), stick at the bottom left of the screen; pictures follow the last pointer used, finger or trackpad (`inpSw` / `inpMouse()`). iPadOS blurs about 28 px under its own bar and reports no safe area: `ipBlur()` / CSS `--tsp` keep text out of it (`?tsp=28` = test). A slash tap made while the last cut still runs is kept .28 s and cuts when the sword is free (`swq()` fight, `exSwBusy()` map); never drop taps silently. Not used on phones held sideways and on the two-wing PC maps |
| `?echo=0` | Turns OFF the echo look (on by default since TUM 22 Dec): 3 cyan-violet copies of No.37 on dash / PERFECT + red copies of a hit foe, double hard shadow on fight panels, HP as stars (panel, under No.37, No.37 card in the Control Room), one pulse line next to HP. Players can turn only the copies off: 👥 เงาสะท้อน in the fight options and in the game settings (`hopt.ec`, `OPT.ec`). The gold star thread, foe constellation and star shatter were **removed** (TUM 22 Dec: clutter, hard to read); do not bring them back. Code: `EKO`, `e*()` and `hudColE` / `hudPortE` / `hudLandE` in `proto/star-hoard/index.html`; `echoOn()` / `capHp()` / `echoSetRow()` in `js/src/40-ui.js` |
| `?arm=0` | Turns OFF the star shields + moon waves (on by default, TUM 24 Dec: players did not see why a foe was stunned; the finisher must stay in the player's hands). The BREAK gauge, same numbers, is 5 small star shields of light under the foe, one star = 20%; a golden timing / SUPERNOVA cracks or bursts one. All gone = stunned 3.2 s + No.37 gets 5 MOON WAVES, kept until used: hold + release = first big wave, then up to 4 quick slashes, one wave each. A wave crosses the field towards the foe, wipes out every shot on its way (purple too), kills minions, stops a lunge; the 5 together = the old finisher (25% max HP, boss 12%) on a stunned foe, x0.55 otherwise. The home run into a moon (`VOY.homerun`) is no longer called. Code `AR` / `ar*` (stars) and `MO` / `mo*` (waves) in `proto/star-hoard/index.html`, art `art/fx/wave/` from `tools/wave/make_wave.py`. The first BREAK of a player's life opens a 3-panel comic (TUM OK 26 Dec: 1 star = 1 wave; `proto/star-hoard/bladecomic.js` = picture, `BW` / `bw*` = clock + input, seen key `hq_mo2`): time stands still until the player holds + releases, that wave tears the page. Later BREAKs: the counter under No.37 is the shields' own blue stars + one short line |
| `?brk=0` | Turns OFF the Star Hoard BREAK gauge (on by default since TUM OK 21 Dec): PERFECT catch / PERFECT parry / SUPERNOVA fill a 5-segment gauge under the foe HP; full = foe kneels 2.5 s, next slash = ฟาดเข้าให้! (SMASH) 25% max HP (boss 12%, boss fills x0.6); getting hit does not drain it (`BRKQ`/`brkAdd` in `proto/star-hoard/index.html`) |
| `?lit=0` | Turns OFF normal-map light on No.37, foes and bosses (on by default since TUM 21 Dec; also off with the fight options switch 💡 แสงเงา (`hopt.lt`), low graphics or slow frames). Normal maps: `<strip dir>/n/`, `art/heroes/c37_top/n/`, `art/foes/rig/n/`; remake one when its strip is redrawn (`proto/star-hoard/lit.js`) |
| `?ex3d=0` | Turns OFF the 3D planet explore on Ignis (on by default since TUM OK 21 Dec): Three.js scene (`tools/three/ex3d-src.js` -> `lib/ex3d.min.js`, rebuild with `sh tools/three/build-ex3d.sh`; game side `js/src/39x-explore3d.js`), Blender models `art/models/ignis/*.glb` (script `tools/blender/ignis_props.py`), ground `art/maps/ignis3d/`. Falls back to 2D on its own when slow (<30 fps) or on low graphics. The map stays covered until every shader is ready (`warmStep` in `ex3d-src.js`, 26 Dec: WebKit froze up to 3 s when one was made in play): never add or remove a light in the middle of play, and make new surfaces at mount or in `warm()`. `?ex3t=0` old painted ground, `?ex3m=0` old code-built fortress/rocks. Zephyra (planet 2) has its own 3D world since 23 Dec 2026: floating islands, cloud sea, windmill (`tools/three/ex3d-wind.js`, data `EX3W.zephyra`, textures `art/maps/zephyra3d/` made by `tools/explore/make_zephyra3d.py` from Poly Haven CC0 photos: aerial_grass_rock, cliff_side, rock_face_03, castle_wall_slates, thatch_roof_angled) |
| `?sl3=0` | Old flat gold crescent for No.37's slash on the 3D planet maps (Ignis, Zephyra). Default = a real 3D cut: the surface the blade sweeps, built live (tilted plane, passes in front of / behind No.37, lit top + dark underside, frays from the tail, sparks, thin wisps at other depths, his sword light rides on the blade; sword blue, not gold: TUM 25 Dec). `tools/three/ex3d-slash.js`, method after slashfx (MIT). 2D maps (Voltis, Terra, `?ex3d=0`) keep the flat crescent of `39x-strike.js` (also blue). The foe that is hit gets a cut mark + sparks on its own picture (`mkHit`, same file; cut = long wound, blocked = short scratch + sparks from one point; flat maps: `exCutMark` in `39x-strike.js`). These effects run on real time, because the map clock stands still from the moment a hit lands. Look only: reach unchanged; the ink scene after a first strike starts 280 ms after the key press (was 160) so the cut can be seen |
| `?exv=0` | Turns OFF the wide PC explore view (on by default, TUM picked layout A 23 Dec): one slim right column, 20% of the width (`.vcol` in `css/explore.css`), camera x1.25 further out, fog reveal 480 (phones 330). Only landscape screens taller than 500 px on a double-width map (`W.ms>1`, now only Ignis); other maps and phones keep the old layout (`EXV` / `exWideOn()` in `js/src/39x-explore.js`) |
| `?lava=0` | Turns OFF the Ignis 3D lava surface FX (on by default since TUM 21 Dec): shore-distance colour, ripples + glints, prop reflections, crust rings at shore and around props, glowing wake behind the hero (`LF`/`lfxFrame` in `tools/three/ex3d-src.js`, distance map `art/maps/ignis3d/lavadist.png`). `?lava=dbg` = test mode: keys 1-6 toggle layers, wipe slider for before/after |
| `?rag=0` | Turns OFF the Star Hoard RAGDOLL death of the crab BOSS (on by default since TUM OK 21 Dec; crab boss only, not crablets or other foes): the killing blow launches the layered rig away from No.37 (strength = last hit vs max HP), it spins, lands, legs twitch on hinges, the death blast snaps the legs off. Own small verlet solver, no library (`RAG`/`ragStart`/`ragTick` in `proto/star-hoard/index.html`); normal-map light is skipped on the ragdoll |
| `?rig=0` | Turns OFF the layered Scarlet in the Control Room (on by default, TUM OK 23 Dec): 15 layers cut from her painting (missing standing shin + boot drawn on), bent as meshes in one WebGL canvas (`js/scarlet-rig.js`, art `art/heroes/rig/scarlet/`): breathing, head and eyes follow the mouse, blink, hair / skirt / gun on springs, tap = flinch then smirk. Falls back on its own to the still + `js/mate-jiggle.js` on low graphics, reduced motion, no WebGL, a missing layer or low fps (`?rigfps=0` keeps it on for tests). Layer scripts: project files `scarlet-rig/src/` |
| `?wing=0` | Turns OFF the Wind Cutter as Zephyra's third seal keeper (on by default like the Red Machine on Ignis: `EXRMS` in `js/src/39x-explore.js`, 3D body `mkWing` / `stepWing` in `tools/three/ex3d-src.js`) |
| `?wing=1` | Every elite fight = the Wind Cutter (test; elite fights only, page or `proto/star-hoard/?type=elite&wing=1`): front shield, the drawn star line hits each of 4 wings it passes, the boss remembers the last line, 3 penetrations = shield down 5 s (`WG` in `proto/star-hoard/index.html`, one set of painted parts for the fight and the map: `js/wc-rig.js` + `art/foes/wind_cutter/rig.webp`, made by `tools/wc/pack.py` from the layers in the project files `wind-cutter-redesign/layers/`; fight body `wkUpd` / `wkDraw`) |
| `?red=1` | Turns ON the Red Machine sub-boss PROTOTYPE for planet 1 (off by default; elite fights only): 2 cannons, 2 fists and a chest core, one attack per part, loose fists can be slashed back, repair crab (`RM` / `rm*` in `proto/star-hoard/index.html`, runs on the `WG` engine, stand-in art `art/foes/red_machine/`) |
| `?under=0` | Turns OFF the hunter under the clouds (on by default, TUM 24 Dec): 2 of Zephyra's 6 plain fights are hunters that show only a wake; safe over islands, over open sky it comes, slash the wake = first strike, touched = ambush. The second one waits behind the first storm wall. No 3D = they stand on the map as ordinary foes (`fgPlain`). Count left = `run.ex.hl`. `js/src/39z-forge.js` (`FGK` = tuning), drawn by `tools/three/ex3d-forge.js`. `?under=1` = test page (own run, never saves) |
| `?loop=1` | PARKED TRIAL (off; TUM 24 Dec: not now, propose it at a fitting moment): fly a loop round 2 foes on Zephyra = one double fight, 2 Power Ups. Starts its own run and never saves. Same files; brief `prototypes/forge/BRIEF.md` |
| `?spare=0` | (main page) Turns OFF the Red Machine's new spare parts (on by default, TUM 24 Dec): from the second meeting on, a page before the fight shows the parts cut last time as new weapons (beam, drill, saw, drill) and the player turns each on or off (`js/src/39z-spare.js`, `.spk` in `css/menus-b.css`, `P.rmc` / `P.rms`). On the fight page itself `spare=0,1,2,3` = the parts that are new (`NW*` in `proto/star-hoard/index.html`), `rhp=` = its HP |
| `?wrk=1` | PARKED TRIAL (off, fight page; TUM 24 Dec: maybe for a later boss, but it must first show clearly where the player has to act): string the Red Machine's cut-off parts with the star line so they fire for you (`JK*`) |
| `?sig=0` | Turns OFF the SIGNATURE MOVES (on by default since TUM OK 24 Dec; plain and elite fights with one foe): Hornet opens its two missile pods (stars released into them = the rack blows up), Reaper hooks the star ring with a scythe chain (simulated rope of rendered links: `sgRope*`) (slash = it snaps, pulled stars come back gold; gold chain = PERFECT). X-9 sends out a floating cannon (a DRAWN star line through its muzzle turns it round, it shoots X-9: `cn*`), Varuna blows a water bubble that swallows released stars (one drawn loop round it, also with no stars in hand, bursts it and every star comes back gold: `bu*`). One counter per foe, they pull against each other (`SG` / `sg*` in `proto/star-hoard/index.html`, art `art/fx/sig/`, renders `tools/blender/x9_cannon.py` + `x9_cannon_pack.py` (cannon + its light layer), `sig2_assets.py` + `sig2_pack.py`, sounds `tools/sig/sfx.py`) |
| `?last=0` | Turns OFF the LAST STAND "เทหมดหน้าตัก" (on by default since TUM OK 24 Dec; plain and elite fights with one foe): at 15% HP the foe goes all in once: 1 s warning, 4 s barrage where every shot can be caught, then worn out 1.8 s. A SUPERNOVA let go inside the barrage always finishes it ("จบสวย!" +1 HP). `LS` / `ls*` in `proto/star-hoard/index.html` |
| `?ang=1` | ANGRY foe, PARKED (off; TUM 24 Dec: boring on every foe, maybe a second phase for a few foes later; do not switch it on without asking): shoots twice as often and 22% faster, lunges twice as often; meant for a foe that was challenged before the fight, the bigger reward (pick 2 Power Ups) is given outside the fight (`AGY`) |
| `chips=noose,shadow,boom,tbomb` | (fight page only, not in the main game's `HCHIP` list yet) four Power Ups that change what the hands do + two hidden pairs, shadow+boom and noose+tbomb. shadow = after a slash No.37's shadow runs the same way again, straight through the foe, and cuts it once more (every 3 s, up to 3 shots in its lane become stars; the blade glows violet while it is ready) (`PW` / `ns*` `sh*` `bm*` `tb*` in `proto/star-hoard/index.html`) |
| `?ball=0` | Turns OFF the crab ball "ปูก้อน" (on by default since TUM 24 Dec, in every fight that has the minion swarm; not in Scarlet's, Tempest's or the parts sub-boss fights, nor under the no-release Trial rule): draw a loop round the crablets = tied into one ball, slash it into the foe. A lesson card + ghost loop comes once a fight, from the second pack ever on, until the player has slashed one ball (`hq_ball`); HUD help line `crbTip` (`CRB` / `crb*` in `proto/star-hoard/index.html`) |
| `?storm=0` | Turns OFF Tempest's storms (on by default since TUM OK 23 Dec; planet 2 boss fight only, `type=boss&pi=1` with Tempest's art; also off under the no-release Trial rule): draw one full turn round a storm AGAINST its spin = tied, with the spin = it grows; opposite pair = one figure 8, same-spin pair = one big loop; slash the ball back. In her fight they replace the gust and the crablets, boss HP x1.15. A lesson card comes back until that kind of storm was really tied (`hq_st1` / `hq_st8` / `hq_st0`, max 3 a fight); the HUD help line and the "next move" line say what to do (`stmTip` / `stmNext`). Code: `STM` / `stm*` in `proto/star-hoard/index.html`, titles and blast shared with `CRB` |
| `?tmp3=0` | Turns OFF Tempest in 3 phases (planet 2 boss, on together with her storms; `?storm=0` turns off both). Block T3 in `proto/star-hoard/index.html`: 1 storms as before with a windmill in the backdrop; 2 arena wind (shots ride lanes, one loop AGAINST the arrows sends all of them back, with them = faster); 3 she tears the windmill out of the backdrop and fights with it (thrown blades: slash = stick, slash again = sent back, all 4 gone = open; slam; wind again). 3 bars of boss HP x0.34 (last x1.05). A bar cannot be emptied before its trick was done once. Test: `?t3p=2|3` on the fight page jumps to a phase. Art `art/fx/tmp3` from `tools/blender/mill_assets.py` + `tools/tmp3/*` |
| `?red=0` | Turns OFF the Red Machine on the Ignis map (on by default since TUM OK 22 Dec): the third seal keeper is the giant robot asleep on the road to Scarlet's gate (`EXRM` / `exRm*` in `js/src/39x-explore.js`, `mkMech`/`stepMech` in `tools/three/ex3d-src.js`), it rises when No.37 passes the second fire wall, opens its own fight (`red=1` is set for that fight only) and leaves a wreck. Art: `tools/explore/make_rm.py` |
| `?carry=0` | Turns OFF the stars carried between fights and the lights of the planet map (on by default, TUM 23 Dec): win with stars still held = up to 3 circle No.37 on the map (count in the HUD) and start the next fight as silver stars. Light is decoration only, no rule hangs on it. Code: `js/src/39z-starlight.js`; Ignis 3D: star light, foe shadows and one baked light map for fires, crystals, rifts, core, chests, fortress and fire walls (`stepStars` / `bakeLights` / `castLight` in `tools/three/ex3d-src.js`) |
| `?sc3=0` | Turns OFF Scarlet in 3 phases (on by default since TUM OK 23 Dec; Scarlet boss fight only; `0` = the old one-bar fight): one HP bar per phase. Rally = 4+ released stars fly as one mass, she ALWAYS cuts it back (not while stunned), opens one herself after 9-12 s, and no bar can empty before its duel, cut it back on the gold ring, whoever misses takes it all (stunned Scarlet cannot return it). Phase 1 ends with the floor cut apart, phase 2 = falling, slash lava rocks into her, phase 3 = she draws her HP bar out of the HUD as a sword (blade length = HP left) and sprays fire from her gun (after 6 s, then every 16 s: mash left click / Slash, ~4 taps a second hold it, 6 push it back and burst the gun; `s3Fl*`, `FLD`). `&s3p=2` / `&s3p=3` on the fight page jumps to that phase. Scenes seen once can be skipped (`hq_s3fall`, `hq_s3pull`). Code `S3` / `s3*` in `proto/star-hoard/index.html`; art `art/fx/sc3`, `art/heroes/scarlet_rig`, sound `audio/sfx/sc3`, made by `tools/blender/sc3_assets.py` + `tools/sc3/*.py`, sources in `art/fx/sc3/CREDITS.txt` (all CC0) |
| `?wild=0` | Turns OFF the usable scenery of Ignis (on by default, TUM 25 Dec 21:48; 3D map only). A = slash a big crystal and it flies along the light on the ground, crystal hits crystal, slash a rock spire and it topples; a foe that is hit is dizzy 10 s and any slash or touch is a first strike (same -20% HP; the rival bats it away and keeps its long duel, the Red Machine is never a target). B = a lava wave, at most 2 a planet: the ground it will cover turns red and Nova puts up ONE dome near No.37, the only safe place (arrows on the ground, sign with a countdown: TUM picked the dome 25 Dec because players could not see where to stand). The first wave of a player's life comes after one won fight and waits up to 8 s until No.37 is in the dome (`P.trD`). Fly up with it = ride, dash = through, else O₂ -6. `?wild=1` = test page: own run, never saves; `&wave=N` = first wave after N s of map time. Rules `js/src/39z-terrain.js` (`TRC` = tuning, `trDome` = where it goes), drawing `tools/three/ex3d-terrain.js` |
| `?rcv=0` | Turns OFF Star Hoard STAR RECOVERY (on by default since TUM OK 16 Dec; first scatter shows a one-time tip, `hq_rcv`): hit with 3+ stars = 0.3 s slow-mo, ~70% of lost stars scatter as silver stars to pick back during invulnerability, all back = RECOVER! + ult gauge +1; purple eater swallows (`RC`/`rcvScatter` in `proto/star-hoard/index.html`) |

Example: `http://localhost:8765/?perf=1`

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

- **Never commit or push to `main`.** Work on a branch named after the agent: `antigravity/<topic>`, `claude/<topic>` or `codex/<topic>` (e.g. `antigravity/hud-energy-bar`).
- Start each **write** task TUM assigns from the latest GitHub main without checking out `main` (it may be in use by another worktree):
  `git fetch origin && git switch -c <prefix>/<topic> origin/main`, or `git worktree add ../<topic> -b <prefix>/<topic> origin/main` for parallel work.
  Continuing a task on its existing branch or worktree is fine. TUM's write assignment is the explicit command section 6 asks for;
  a Review-only assignment never allows switch, pull, commit or push.
- One topic per branch. Open a **Pull Request** to `main` when done, with what changed + screenshots (4 sizes for UI).
- **Never merge PRs on your own.** Claude reviews and checks (gameplay PRs: Star Hoard E2E / frame bot `bot=1&spd=3`); checked PRs wait and are merged in a batch only when TUM says so.
- **Don't touch balance numbers** (HP, damage, costs, rewards, drop rates, foe stats) unless TUM asks; any balance change
  must be checked with the Star Hoard frame bot (`bot=1&spd=3`) and TUM's own play (targets: normal fights 85-90% win, bosses 60-70%).
- **Don't edit files that another open PR is changing.** Check open PRs first; if you must, tell TUM.
- When game files change (js, css, html, art, audio, lang), the editor runs `node tools/build.mjs` and commits generated files (a Review-only agent never builds); never hand-edit `js/game.js` or `css/battle-hud.css`.
  **Docs-only changes** (`*.md` only) skip the build (no version bump) and the gameplay playtests.
- Keep commits small with clear messages. Don't commit secrets, `node_modules`, or `tools/layout/out/`.

<!-- BEGIN SHARED AI RULES -->
## 6. Shared AI rules (Claude Code + Codex ใช้โฟลเดอร์เดียวกัน)

- Root เดียวกัน: `/Users/wiwatm1max/Documents/daily-run-dungeon` (Local) โดย **Claude Code เป็นผู้พัฒนาหลัก** และ **Codex เริ่มในโหมดตรวจงาน (Review only) เท่านั้น** TUM เปลี่ยนผู้แก้ไขได้เมื่อคนเดิมหยุดแล้ว
- ก่อนเริ่มทุกครั้ง: อ่าน `AI_HANDOFF.md` ของโฟลเดอร์/worktree ที่ทำงานอยู่ ตรวจ `git status --short --branch`, `git diff --stat`, `git diff --cached --stat` และไฟล์ใหม่ (untracked) ระวังงานเดิม ห้ามเขียนทับงานที่ยังไม่เสร็จ
- หนึ่งโฟลเดอร์มีผู้เขียนครั้งละหนึ่งตัวเท่านั้น สถานะ `READY` ไม่ใช่การอนุญาตให้แก้อัตโนมัติ ต้องมีคำสั่งมอบหมายจาก TUM ด้วย ถ้าต้องพัฒนาพร้อมกันให้แยก Git worktree และตรวจผลก่อนรวมงาน
- งาน Review only: ห้ามเขียนไฟล์ทุกชนิด รวมถึง handoff ห้ามรันคำสั่งที่สร้าง cache, build หรือแก้ไฟล์ (`node tools/build.mjs` แบบไม่มี `--check`, `tools/layout/*`, `tools/perf/budget.mjs`, `tools/playtest/*`, `tools/anim/mobile-strips.py` เขียนไฟล์ทั้งหมด) รายงานปัญหาตามระดับ Critical / High / Medium / Low พร้อมไฟล์ ตำแหน่ง ผลกระทบ และวิธีแก้
- ผู้แก้ไข: ตรวจสถานะอีกครั้ง แล้วตั้ง `Status: IN_PROGRESS` พร้อม Active Editor และขอบเขตงานใน `AI_HANDOFF.md` ก่อนแก้ แก้เฉพาะงานที่ได้รับ ห้ามเปลี่ยน balance, save format, dependencies, assets หรือโครงสร้างที่ไม่อยู่ในคำสั่ง ผู้แก้ไขเป็นคนรัน build, layout, perf และ playtest ตามหัวข้อ 1 และ 5
- ห้ามล้างงานเดิม ห้าม `git reset --hard`, `git clean` หรือ force push ห้าม stage, commit, merge, push หรือสลับ branch โดยไม่มีคำสั่งชัดเจนจาก TUM (เมื่อ TUM มอบหมายงานแล้ว ให้ทำ branch/PR ตามหัวข้อ 5 ได้)
- หลังแก้: ตรวจ diff และทดสอบส่วนที่เกี่ยวข้อง แยกผล ผ่าน / ไม่ผ่าน / ยังไม่ได้ทดสอบ อัปเดต `AI_HANDOFF.md` เมื่อหยุดเขียน ตั้ง `READY` และ `Active Editor: None` เมื่อส่งต่อได้ หรือ `BLOCKED` พร้อมเหตุผลเมื่อมีปัญหาค้าง
- `AI_HANDOFF.md` ไม่ใช่ระบบล็อก ถ้าไม่แน่ใจว่าอีกฝ่ายหยุดแล้ว ห้ามเริ่มเขียน
- `AI_HANDOFF.md` เป็นไฟล์ประจำเครื่อง **ไม่ commit** (อยู่ใน `.gitignore`) แต่ละโฟลเดอร์/worktree มีของตัวเอง จึงไม่ชนกันข้าม PR ถ้ายังไม่มีให้สร้างจากแม่แบบด้านล่าง สรุป handoff ตอนจบงานให้ใส่ใน PR description ด้วย
- Review only: ห้าม switch, pull, commit และ push ทุกกรณี แม้ TUM มอบหมายงานตรวจแล้วก็ตาม

แม่แบบ `AI_HANDOFF.md`:

```
# AI Handoff

- Status: READY | IN_PROGRESS | BLOCKED
- Active Editor: None
- Last Agent:
- Task:
- Base commit:
- Changed files:
- Checks and results:
- Known issues:
- Next task:
```
- ถ้ากฎในหัวข้อนี้ขัดกับหัวข้ออื่น ให้ใช้ข้อที่เข้มกว่า และแจ้ง TUM

คำสั่งตรวจที่ Review only ใช้ได้ (อ่านอย่างเดียว):

```
node tools/build.mjs --check   # generated files ตรงกับ source หรือไม่
```
คำสั่งตรวจอื่นทั้งหมด (pre-push, layout, perf, playtest, anim) อยู่ในหัวข้อ 1 และให้ผู้แก้ไขเป็นคนรัน
<!-- END SHARED AI RULES -->
