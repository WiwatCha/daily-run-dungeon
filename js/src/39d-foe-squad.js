// ===== v81 (P0-D): 2-3 foe squads from planet 2 (plans/p0d-multifoe/README.md, mockups OK'd by TUM 8 Dec) =====
// S.f.foes = the whole squad, S.f.tg = the target's index. S.f.foe stays the one "featured" foe that all the old single-foe code
// reads: the target during our turn, the attacker during ASSAULT (each hit picks the next foe in the order panel).
// The big PIXI sprite shows the featured foe; the others stand at the stage sides as DOM sprites with name plates.





/* how many foes: planet 2 = 35% of normal fights are 2 foes; planet 3 = 15% three foes, 35% two; planet 3 elites bring 1 minion */
function sqCount(type,opt,run,r){if(S.isTut||!S.camp||run.train||opt.mob||opt.pre||window.__noSquad)return 1;const pi=run.pi||0,v=r();
 if(window.__forceSq)return window.__forceSq;if(pi<1)return 1;if(type==='fight')return pi>=2&&v<.15?3:v<(pi>=2?.5:.35)?2:1;if(type==='elite'&&pi>=2)return 2;return 1}
const SQ_HP=1.15;/* v81 bot tuning (TUM 8 Dec): squads +15% total HP. Split 55/45 or 40/30/30 (elite 70 / minion 30), so fights do not get longer */
function sqBuild(type,foe,opt,run,i,sc){rollAfx(type,foe,R(S.seed,900+i));const r=R(S.seed,950+i),n=sqCount(type,opt,run,r);if(n<2)return[foe];
 const L=[foe],used=[foe.m&&foe.m.id],ex=typeof foeNoRep==='function'&&!opt.mob?foeNoRep(run,i):[];for(let k=1;k<n;k++){const PM=typeof plMobs==='function'?plMobs(run):MOBS,p0=PM.filter(m=>!used.includes(m.id)),p1=p0.filter(m=>!ex.includes(m.id)),pool=p1.length?p1:p0/* TUM 15 Dec: squad mates also avoid last fight's foes when they can */,m=pick(r,pool.length?pool:PM);used.push(m.id);const f=mkMob(m,sc,r);f.el=m.el;foeFin(f,'fight',run);rollAfx('fight',f,R(S.seed,960+i*4+k));L.push(f)}
 const tot=foe.max*SQ_HP,sh=type==='elite'?[.7,.3]:n===3?[.4,.3,.3]:[.55,.45];L.forEach((f,k)=>{f.hp=f.max=Math.max(1,Math.round(tot*sh[k]));f.sqi=k});return L}
/* assault order: alive foes from a start index that moves by one each assault; hit k of the assault = order[k % alive] */




/* called right before each enemy hit: the next foe in the order steps forward */

/* our turn again: the target comes back to the centre, and the next assault starts with the next foe */


/* a squad member drops: FX burst, target moves to the next living foe. Returns true while foes remain (the fight goes on) */


/* lethal check for the whole order (each queued hit = that foe's own next move) */

/* ---- HUD ---- */



/* ASSAULT ORDER panel (replaces "enemy's next move" bubble for squads) */

/* side foes + plates over the stage (same pattern as the zodiac overlay: a fixed layer sized to .stagewrap) */

/* first squad ever: a 2-line teaching tip */





