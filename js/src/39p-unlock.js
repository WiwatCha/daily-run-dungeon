/* v90 unlock ladder (TUM 12 Dec, plan "เปิดระบบทีละขั้น"): a new player meets one new thing per fight.
   Stage from real fights won (P.fw) and planets cleared; a player who already cleared a planet has everything (stage 6).
     0 first fight: cards + parry only (the tutorial no longer teaches the gun)   1 fight 2: gun (ammo shown, gun tip)
     2 fight 3: PERFECT rewards (✦ free star)    3 fights 4-5: LINK combo    4 from fight 6: TEAM ULT    5 boss    6 after the first planet: everything
   ?unl=0..6 forces a stage for testing (kept for the tab), ?unl=x clears it. In HUD4 the bottom HUD hides what is not unlocked yet (body[data-unl]). */
const UNLQ=(()=>{try{const q=new URLSearchParams(location.search).get('unl');if(q!=null&&/^[0-6]$/.test(q))sessionStorage.setItem('drf-unl',q);else if(q!=null)sessionStorage.removeItem('drf-unl');const v=sessionStorage.getItem('drf-unl');return v==null?null:+v}catch(e){return null}})();
function unlStage(){if(UNLQ!=null)return UNLQ;const fw=P.fw||0,cl=(P.camp&&P.camp.clear||[]).length;if(cl>0||P.skipTut&&fw>=8)return 6;return fw<1?0:fw<2?1:fw<3?2:fw<5?3:fw<8?4:5}
