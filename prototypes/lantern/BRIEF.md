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
RESULT:     provisional - waiting for TUM's playtest
