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
