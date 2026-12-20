# Control Room layout check

`node tools/layout/check.mjs` opens the game headless at 6 sizes (iPhone 390x844, small Android 360x640,
iPad 820x1180, PC 1366x768, PC 1920x1080, phone sideways 844x390) with a "busy" save, and fails if
two UI boxes overlap, a box leaves the screen, text spills out of its box, or a phone tap target is under 36px.
Screenshots land in `tools/layout/out/`. `--only pc` checks one size, `--lang en-US` checks English.

Run it before every deploy. `git config core.hooksPath tools/hooks` makes `git push` run it automatically.

Rules for the Control Room (css/control-room.css is the only stylesheet for it):
1. Put every panel in a grid area of `.br-ui`; never `position:absolute` with fixed top/bottom numbers.
2. Use the size tokens at the top of the file (`--pad`, `--gap`, `--tap`, `--nav-icon`, safe-area `--sat/--sab`).
3. Mark new panels `data-box` so the check measures them (buttons are measured automatically).
4. Characters live in `.br-stage` and are sized by `layoutMates()` to fit that cell.

## Screens after the Control Room (Star Hoard, 20 Dec 2026)

`check.mjs` also plays planet 1 for real at each size: explore map -> a Star Hoard fight (`hfight`: the fight frame's own
buttons, and nothing of the main page drawn over the fight) -> Power Up (`hchip`) -> crew rescue (`reward`) -> boss ->
PLANET CLEAR (`pclear`), plus Mission Failed (`mf`). `--screens hfight,hchip` picks some.
Helpers: `toExplore`, `startHoardFight`, `winHoardFight` in `scenes.mjs` (the fight frame gets `test=1`, so `window.__hoardT` drives it).

The old card fight (`?hoard=0`), its scene helpers and `mock-compare.mjs` were removed on 20 Dec 2026 (archived on branch
`archive/card-fight`). `node tools/guard/retired.mjs` fails if a tool tries to open it again.
