# Making battle animation for a character (read before you start)

Written after Dr. Linda (planet 3 boss, PR 315, 25 Dec 2026) at TUM's request, so the same mistakes are not made again.
TUM's order of priority: **quality first, then saving image credits.**

## The method that worked
1. Look at which animations the fight really uses (`fani(` / `gaEnemy` in `proto/star-hoard/index.html`). Order nothing else.
2. One image = **3 key poses side by side**, 16:9, flat grey `#808080` background, no shadow / glow / smoke, the full painting attached as reference. One boss = 9 poses = 3 images.
   Each pose must have its own silhouette. Say which hand holds what, and that nothing may touch the picture edge.
3. Show TUM the poses large, beside the original painting. Go on only after the OK. If one pose fails, redraw that pose only.
4. Cut out, then make the frames between poses by code (lean, squash, breath, hair and coat sway). No morph between two different poses: cut from one to the next.
5. `frames-to-strip.py` -> `mobile-strips.py` -> normal maps (`n/`, made from `m/`) -> `check-strips.py` -> play it in the real fight.

## Problems we had, and the rule for each

| What went wrong | Why | Rule |
|---|---|---|
| Idle hand looked **twisted instead of moving** (TUM saw it) | Breath and hair warps ran across the hand and stretched it by up to 19% | Hands, forearms, weapons, tablets and other props move as **one solid piece**: carried by the sleeve or elbow plus a small turn (1-2 degrees). Never let a soft warp cross them. Measure the stretch: idle, dazed and other loops must be 0%; a short fast frame may go to about 15% only if it still looks right when enlarged |
| Mouth bent in the dash frame | The hair warp started too close to the face and changed direction suddenly | Faces are solid too. Hair warp starts outside the face, with a smooth start and no jump |
| **Lipstick sat beside the mouth** (TUM saw it) | The colour was fixed with a soft round blob placed by eye | Paint face colour only inside the real shape: find the painted mouth line first and follow it. Check at 10x zoom. If the mouth is right and only the shade is a little off, leave it |
| Lip and eye colour differed from pose to pose | The image tool drifts between images | Compare lips, eyes, hair and glow lines of every pose with the original painting and match them |
| Dotted light fringe round the hair, **hole in the forehead** | Rough background removal by colour difference | Use real alpha matting with foreground colour estimation; look at every key on a dark AND a bright background |
| Coat, tablet or hair cut off straight | The old drawing touched the picture edge | Wide empty margin in the prompt; reject any key with a straight cut |
| Old strips looked almost like standing still | Pose differences were too small | Attack, hurt, dazed, phase 2 and defeat must be readable from the **body pose** alone, without effects |
| Phones would have shown the old art | `mobile-strips.py` writes only **missing** copies, so it printed "0 phone strips written" after a redraw | After a redraw delete that move's `m/` copy (`frames-to-strip.py` does it for you when it writes into the game folder), run `mobile-strips.py`, then remake `n/`. The number written must equal the number of strips changed |
| Problems got through my own check | Only small still pictures were checked, not the moving loop | See the list below: moving, enlarged, hands and face first |

## Check before you show TUM
- [ ] Each loop played as a **video**, zoomed 3x or more on each hand, prop and the face. Moves, does not stretch or shake.
- [ ] Every pose at large size beside the original painting: face, lips, eyes, five fingers, both arms and legs, costume, props.
- [ ] Any spot changed by code (colour, patch) seen at 10x zoom.
- [ ] Edges on dark and bright background: no fringe, holes or straight cuts.
- [ ] Loop end meets loop start; feet do not slide; the figure has the same size and ground line in every pose.
- [ ] The enemy never changes colour during the fight. No radial light rays, no smoke over the face.
- [ ] All moves seen in the real fight on PC and phone sizes, no page errors, `check-strips.py` passes.
- [ ] Send TUM: large images beside the original + one video of all moves at game speed. Point out what is new since the last OK.

Good to know: the white flash when a boss dies hides most of the defeat pose, so do not spend extra images on it.

Worked example (Claude's project files, not in the repo): `linda-keys-1224/` = prompt `TASK.md`, cut-out `matte.py`, frames `build.py` (`ARM` = solid arms), stretch check `jac.py`, review images `rev.py`.
