/* STARLIGHT WARP trial (11 Dec 2026, TUM): ship minigame when the crew flies from star 1 (Ignis) to star 2 (Zephyra).
   The minigame itself is js/warp.js + css/warp.css (separate module). This file only hooks it into the game:
   - "🚀 ไปลุยดาวถัดไป" on PLANET CLEAR (Ignis -> Zephyra) opens it; the first time a story briefing explains why.
   - Rewards: Galaxy Coin at once; O₂ bonus (max +20) at the start of the next run on that star;
     ACE PILOT (no hit) = +6 shield in that run's first fight. Hull 0 = emergency warp, loot kept, never game over.
   - window.__auto (playtest bot): skipped, base reward only. Options > dev row has a test button (DEV_STAR).
   TO TURN OFF: WARP_ON=false. Routes (TUM 12 Dec: every route, each with its own hazard): 0>1 Ember Belt (lava), 1>2 Cyclone Drift (wind gusts),
   2>3 Ion Field (EMP mine pairs). First flight of each route plays its own short briefing (P.warpSeen / P.warpSeenR). */
const WARP_ON=true,WARP_ROUTES={'0>1':'ember','1>2':'cyclone','2>3':'ion'};/* value = route theme in js/warp.js ROUTES */
const warpOk=(a,b)=>WARP_ON&&!!WARP_ROUTES[a+'>'+b]&&!!window.WARP;
/* TUM 16 Dec: the warp must be flown before the first visit of a star by EVERY way in (bridge LAUNCH, star map, planet screen,
   upgrade screen then menu...), not only from the PLANET CLEAR button. P.warpDone[route key] is set when a flight ends
   (incl. hull 0; the in-game ⏩ skip was removed, TUM 16 Dec). Old saves: a route whose briefing was seen counts as flown (migrated once).
   DEV_STAR (devstar) and the playtest bot (window.__auto) are never blocked. */
const warpDoneMap=()=>{if(!P.warpDone){P.warpDone={};if(P.warpSeen)P.warpDone['0>1']=1;const r=P.warpSeenR||{};for(const k in WARP_ROUTES)if(r[WARP_ROUTES[k]])P.warpDone[k]=1;saveP()}return P.warpDone};
const warpNeed=to=>{if((!WARP_ON||!window.WARP)||!P.camp)return null;const from=Object.keys(WARP_ROUTES).map(k=>k.split('>').map(Number)).find(([f,t])=>t===to);
 if(!from||warpDoneMap()[from[0]+'>'+to])return null;const pf=PLANETS[from[0]];return pf&&P.camp.clear.includes(pf.id)?from[0]:null};
const WARP_STORY=[[NOVA,'แกนไฟกลับเข้าที่แล้วค่ะ! แต่แกนชิ้นเดียวพายานกระโดดได้ครั้งเดียว และต้องกระโดดจากประตูวาร์ปนอกวงแหวนดาวเท่านั้น','thinking'],
 [NOVA,'ระหว่างทางเป็นวงแหวนเพลิง มีเศษอุกกาบาตกับโดรนโบราณเต็มไปหมด ระบบนำร่องอัตโนมัติก็ยังพังอยู่...','worried'],
 ['c37','งั้นเธอขับสิ NOVA','confused'],
 [NOVA,'ซีพียูฉันยังเห็นดาวหมุนติ้วจากความร้อนอยู่เลยค่ะ ผู้บัญชาการต้องขับเองนะคะ','dizzy'],
 ['scarlet','ฉันจะบินโดรนคุ้มกันข้างยานให้ นายแค่หลบให้ดีก็พอ หมายเลข 37','focus'],
 [NOVA,'ในวงแหวนมี "ระฆังแสงดาว" พลังงานที่สั่นพ้องกับแกนพลัง ยิงซ้ำให้เปลี่ยนสีก่อนเก็บ จะได้พลังพิเศษค่ะ','happy'],
 [NOVA,'ถ้าเกราะยานหมดก็ไม่เป็นไร ฉันจะเปิดวาร์ปฉุกเฉินให้ ของที่เก็บได้ไม่หายค่ะ','thumbsup'],
 ['c37','...ฟังดูเหมือนเกมตู้เลย','dumb'],
 [SYS,'ภารกิจ: ขับ ARK LUMEN ฝ่าวงแหวนเพลิง ไปยังประตูวาร์ปสู่ดาวเซไฟรา']];
const WARP_STORY_R={
 cyclone:[[NOVA,'แกนลมเข้าที่แล้วค่ะ! แต่รอบดาวเซไฟรามีกระแสลมสุริยะพัดแรงมาก ยานจะโดนผลักไปข้างๆ','worried'],
  ['tempest','ลมพวกนั้นฉันรู้จักดี! มันจะหอนเตือนก่อนพัดทุกที ดูลูกศรแล้วบังคับสวนไว้ก็พอ','hype'],
  ['c37','สวนลม... เหมือนขี่จักรยานขึ้นสะพานตอนพายุเข้าสินะ','dumb'],
  [NOVA,'กังหันร้างที่ลอยตามลมยิงแตกได้ ได้เหรียญด้วยค่ะ','happy'],
  [SYS,'ภารกิจ: ฝ่ากระแสลมสุริยะ ไปยังประตูวาร์ปสู่ดาวโวลทิส']],
 ion:[[NOVA,'ระหว่างทางไปเทอร์รามีสนามประจุไฟฟ้า ทุ่นระเบิด EMP ลอยเป็นคู่แล้วยิงสายฟ้าเชื่อมกันค่ะ','thinking'],
  ['linda','เห็นเส้นกะพริบเมื่อไหร่ ยิงทุ่นลูกไหนก็ได้ให้แตก สายฟ้าก็ขาดแล้วจ้า ง่ายนิดเดียว','smug'],
  ['c37','ถ้ายิงไม่ทันล่ะ','confused'],
  ['linda','ก็มุดลอดตรงที่ไม่มีสายสิ ที่รัก','flirt'],
  [SYS,'ภารกิจ: ฝ่าสนามประจุไฟฟ้า ไปยังประตูวาร์ปสู่ดาวเทอร์รา']]};
/* REAR WATCH (js/warp-tail.js, TUM 24 Dec 2026): a random event inside the flight, drones that slipped past chase the ship and the player fights
   from the tail. ON in the live game (TUM 25 Dec 2026 11:37); TAIL_ON=false switches it off for everybody. Tests: ?tail=0 = off, ?tail=2 = in every flight. Odds: never in the first flight ever
   (still learning to fly), then 50%, a miss makes the next flight certain, never two flights in a row. */
const TAIL_ON=true,TAIL_P=.5,tailQ=()=>{try{return new URLSearchParams(location.search).get('tail')}catch(e){return null}};
function tailRoll(st,rnd){st.n=(st.n||0)+1;if(st.n===1)return false;const hit=!st.last&&(st.due||rnd()<TAIL_P);st.due=!hit&&!st.last?1:0;st.last=hit?1:0;return hit}
function tailPick(){const q=tailQ();if(q==='2')return{lesson:!P.tailSeen,onLesson:()=>{P.tailSeen=1;saveP()}};if(!TAIL_ON||q==='0')return null;
 const hit=tailRoll(P.tailR||(P.tailR={}),Math.random);saveP();return hit?{lesson:!P.tailSeen,onLesson:()=>{P.tailSeen=1;saveP()}}:null}
function warpGo(from,to,dev){const pf=PLANETS[from],pt=PLANETS[to];if(!pf||!pt)return;const route=WARP_ROUTES[from+'>'+to]||'ember';
 const fin=r=>{try{window.__audioHold&&window.__audioHold(false)}catch(e){}r=r||{coins:WARP.CFG.skipCoins,o2:0,ace:false,skipped:true};P.mat.scrap+=r.coins;P.warpBuf=(r.o2||r.ace)?{pi:to,o2:r.o2||0,ace:r.ace?1:0}:null;warpDoneMap()[from+'>'+to]=1;saveP();
  S={screen:'planet',pi:to,msg:`🚀 STARLIGHT WARP · +${r.coins} Galaxy Coin${r.o2?` · O₂ +${r.o2} ${TX('ตอนเริ่มภารกิจ')}`:''}${r.ace?` · ★ ACE PILOT ${TX('โล่ +6 ไฟต์แรก')}`:''}`};render()};
 ;
 const pt2=x=>({n:TX(x.n),en:x.id.toUpperCase(),ic:ELEM[x.el].i,el:x.el});
 const go=()=>{try{MUS.stop(true);window.__audioHold&&window.__audioHold(true)}catch(e){}S={screen:'planet',pi:to};render();
  WARP.play({route,tail:tailPick(),vol:(typeof M!=='undefined'&&M.vol!=null)?M.vol:.8,from:pt2(pf),to:pt2(pt),wings:P.own[pf.boss]?[`art/captains/${pf.boss}/ready.webp`]:[],mute:!!P.mute,noMus:!P.music,tx:TX,onMute:m=>{P.mute=m;saveP()}},fin)};
 if(route==='ember'){if(!P.warpSeen||dev){P.warpSeen=1;saveP();story(WARP_STORY,go)}else go();return}
 const seen=P.warpSeenR||(P.warpSeenR={});if(!seen[route]||dev){seen[route]=1;saveP();story(WARP_STORY_R[route],go)}else go()}
{const a0=act;act=function(a,b){
 if(a==='planet'&&S.screen==='cend'&&S.run&&S.alive&&!S.run.train&&warpOk(S.run.pi,+b.p))return warpGo(S.run.pi,+b.p);
 if((a==='planet'||a==='camp'||a==='retry')&&b&&!b.tr){const f=warpNeed(+b.p);if(f!=null){ac();return warpGo(f,+b.p)}}
 if(a==='devwarp'){ac();const k=Object.keys(WARP_ROUTES),i=k.indexOf(b&&b.p)>=0?k.indexOf(b.p):0,[f,t]=k[i].split('>').map(Number);return warpGo(f,t,1)}
 return a0.apply(this,arguments)}}
{const c0=campStart;campStart=function(pi,o){if(!(o&&(o.dev||o.train))){const f=warpNeed(pi);if(f!=null)return warpGo(f,pi)}const out=c0.apply(this,arguments),b=P.warpBuf,run=S.run;
 if(b&&run&&run.pi===b.pi&&!run.train&&pi===b.pi){if(b.o2)run.o2=(run.o2max||100)+b.o2;if(b.ace)run.warpAce=1;P.warpBuf=null;saveP()}return out}}
{const f0=startFight;startFight=function(){const out=f0.apply(this,arguments),run=S.run;
 if(run&&run.warpAce&&S.f&&S.f.p){run.warpAce=0;S.f.p.blk=(S.f.p.blk||0)+6;setTimeout(()=>S.screen==='fight'&&bigText('★ ACE PILOT','gold',TX('โล่เริ่มด่าน +6 จาก STARLIGHT WARP')),900)}return out}}
