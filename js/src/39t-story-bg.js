/* TUM 15 Dec 2026: story (dialog) screens show a real place behind the speaker instead of the purple sunburst.
   Each story line is looked up by identity (slices of OPENING / PLANETS[i].pre keep the same line arrays), so any caller
   that passes these lines gets the right scene. Images: art/bg/story/<scene>.webp (Z-Image Turbo, 1344x768).
   Unknown lines fall back to the current planet's approach scene, then to the old sunburst. ?sbg=0 = old sunburst. */
const SBG_ON=!/[?&]sbg=0/.test(typeof location!=='undefined'?location.search:'');
const SBG_PL={ignis:'ignis_core',zephyra:'zephyra_tower',voltis:'voltis_tower',terra:'terra_nest'};
let SBG_MAP=null;
function sbgMap(){if(SBG_MAP)return SBG_MAP;const m=new Map(),put=(L,k)=>(L||[]).forEach(l=>m.set(l,k));
 OPENING.forEach((l,i)=>m.set(l,i<7?'ark_bridge':'crash_site'));// line 7 = NOVA rebooting after the crash
 put(TUTSTORY,'sim_room');put(DEATH,'clone_bay');put(DEATH2,'clone_bay');put(DEATH3,'clone_bay');
 if(typeof WARP_STORY!=='undefined'){put(WARP_STORY,'ark_bridge');Object.values(WARP_STORY_R).forEach(L=>put(L,'ark_bridge'))}
 PLANETS.forEach(p=>{if(!SBG_PL[p.id])return;put(p.intro,p.id+'_approach');put(p.pre,SBG_PL[p.id]);put(p.win,SBG_PL[p.id])});
 return SBG_MAP=m}
function storyBg(s){if(!SBG_ON||!s||!s.lines)return'';const m=sbgMap(),l=s.lines[s.i];let k=m.get(l);
 if(!k)for(let j=s.i;j>=0&&!k;j--)k=m.get(s.lines[j]);
 if(!k){const pl=PLANETS[(S.run||{}).pi];if(pl&&SBG_PL[pl.id])k=pl.id+'_approach'}
 if(k&&!s.sbgP){s.sbgP=1;[...new Set(s.lines.map(x=>m.get(x)).filter(Boolean))].forEach(n=>{const im=new Image();im.src=`art/bg/story/${n}.webp`})}
 return k||''}
