// ===== v80 (P0-D, playtest #1 "fights repeat"): the same foe plays differently every fight =====
// 1) rhythm bag: QTE tempo is drawn from a shuffled bag per fight (was a fixed loop per foe name), with tempo combos (slow→fast ...)
// 2) move combos: from planet 2 a foe can chain two of its move chains; the 2nd part opens with an unblockable (parry → dodge)
// 3) affixes: random tags on a foe (normal fights from planet 2, elites always 1-2) that change how it plays
// The bot (window.__auto='mix') reads the tempo through doQTE's df: faster/trickier = more misses, so balance runs see it.




/* how many affixes: fight 20% on planet 1 (from floor 4), then 45% / 60% for 1 · elite 1, 2 from planet 3 · ghost/boss none (they have their own kits) */
function rollAfx(type,foe,r){{return;}}
/* rhythm bag: n normal, f fast (×.72), s slow (×1.35), b breathe (×1.6), h feint. Phrases are shuffled so a combo stays together */


/* averages ~1 over the old fixed patterns, so only real extra difficulty (combos, Swift) moves the bot */


/* UI v2 Phase 4 (TUM: "เอาแบบ A แต่อยากได้เอกลักษณ์ของ B"): each foe has a SIGNATURE letter slash (V N Z S W M X) for the parry cinema,
   unlocked by planet: planet 1 V N Z (elite/ghost/boss only), planet 2 adds S W M (normal fights now and then), planet 3+ adds X.
   Elites/bosses take their letter from the newest letters of their planet, so each planet's big foes feel new. The balance bot (a persona) gets them too since 11 Dec. */

/* TUM 11 Dec (bosses too easy for the bot): the balance bot now meets the letter slashes too, at the same odds as a HUD v3 player
   (window.__auto with a persona = the bot; ?hud=3 is not needed there). A letter is a longer path through corners: LTR_DF makes the bot's
   PERFECT rarer and MISS likelier on it, like any harder QTE (doQTE o.df). */


/* move chains: never the same chain twice in a row; from planet 2 two chains can join into a combo */

/* affix effects on numbers: called from hit / missDmg / scaleMv / enemyAct */




/* HUD: tags under the enemy name. Berserk glows once it is active */

/* fight start: name the tags, first time ever also explain them */


/* styles live here so the HUD css files stay untouched */


