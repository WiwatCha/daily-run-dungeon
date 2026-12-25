# Four playable trials (TUM 24 Dec 2026 "ทำทุกไอเดียมาให้ทดลองเล่นเลยได้ไหม")

Page: `prototypes/forge/index.html` (`?i=1..4` opens one directly). Trial versions; what went into the main game is under RESULT.
THROWAWAY: yes. Each trial runs inside the real fight or the real Zephyra map, because those are part of the question.

| Trial | Switch | Question | Keep if | Kill if |
|---|---|---|---|---|
| ร้อยซากบอส | fight `?wrk=1` | Is pulling the boss's own cut-off parts into the star line more fun than aiming straight at it? | TUM waits for a second wreck before drawing | he draws straight at the boss anyway |
| บินล้อมศัตรู | map `?loop=1` | Is luring two foes together and flying round them more fun than bumping into one? | he goes for a second pair without the dotted guide | the loop feels like a chore before a normal fight |
| นักล่าใต้เมฆ | map `?under=1` | Does open sky feel tense when only a wake shows? | he looks at the clouds and picks when to cross | the wake is noticed too late, or he just stays on islands |
| บอสใส่อะไหล่ใหม่ | fight `?spare=0,1,2,3` | Does losing a part make the next Version a new fight? | he picks other parts to cut in the next round | the new weapons read as "the same boss, more shots" |

Constants: `JK*`, `NW*` in `proto/star-hoard/index.html`; `FGK` at the top of `js/src/39z-forge.js`. Map drawing: `tools/three/ex3d-forge.js`. New weapon art: `tools/redspare/`.
Tie-in kept simple: a caught pair has 1.4x the HP of a normal pair (460 + 377 on floor 1) because the win gives 2 of 3 Power Ups.

RESULT (TUM, 24 Dec 2026, after playing):
- นักล่าใต้เมฆ: KEEP, in the main game, on by default (`?under=0` = off).
- บอสใส่อะไหล่ใหม่: KEEP, in the main game with a pick page before the fight (`js/src/39z-spare.js`, `?spare=0` on the main page = off).
- บินล้อมศัตรู: PARKED for a later moment.
- ร้อยซากบอส: PARKED for a later boss. "ยังแอบงงๆ": it did not show clearly where the player has to act. Mark those points on screen first.
