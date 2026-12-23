QUESTION:   Is "more held stars = more light = I see hidden foes, but normal foes see me from further" a fun choice on the Ignis map?
CORE VERB:  Pick up a star (or fly round it) / release the stars.
THROWAWAY:  yes. Runs inside the real explore map (3D light and the real fight are part of the question), only with ?lantern=1. Do not merge as is.
RULES:      light radius 190 + 35 px per star (max 8). Light on an awake foe for 0.7 s = it chases. Hidden foes hunt within 300 px whatever the light
            and only their shadow shows, only inside the light. Slash one first = first strike; touched = ambush, all stars lost.
            Release (R / right click / star button) = foes in the light are dazzled 0.3 + 0.4 s per star, then it is dark. Stars held go into the fight.
            4 stars is about today's map (sees 330, noticed at 290 after 0.7 s; today 330 / 250 at once).
KEEP IF:    TUM changes how many stars to hold on purpose (skips stars, or releases them) without being told, and wants another run.
KILL IF:    always holding 8 (or always 0) is the obvious best, or the dark only feels like not seeing.
TUNE:       constants at the top of js/src/39z-lantern.js. Trace: window.__ln.log in the console.
ROUND 2:    TUM 23 Dec: too dark with no star. Ground is now moonlit everywhere and plain foes show dimly within 430 px; only hidden foes need the light.
ROUND 3:    TUM's two options to compare. ?lantern=1 = stars only from fights: what is left after a win comes back (max 5), a hidden foe slashed first
            gives +2, no stars on the map. ?lantern=2 = map stars too (max 8), leftovers come back as well. Round 2 rules = commit 05f082a.
            Carried stars always count as silver. Trace: log.held (taken in) and log.left (left after a win).
PICK:       TUM 23 Dec 16:11 chose option 1 (?lantern=1) to try. Stars are now balls of light with a four-point twinkle, dust, and a fly-in when gained.
RESULT:     23 Dec 17:16 KILL as a mechanic - TUM played option 1 and never thought about saving stars, only about surviving each fight.
ROUND 4:    TUM 17:22: keep the look, drop the rules. ?lantern=3 = live map and rules, stars left after a win (max 3, TUM 17:28; silver in the next fight) circle No.37,
            light the ground and throw foe shadows; the count shows in the HUD. Waiting for TUM's look.
