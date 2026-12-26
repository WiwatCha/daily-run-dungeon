/* PLANET EXPLORE prototype (TUM 18 Dec 2026: "แบบที่ 2", thread "Make planet runs feel like a journey"; mockup /mnt/project-files/journey/explore/).
   The planet is one big painted map (art/maps/<id>.webp). No.37 flies around it freely; enemies stand at named places, touching one starts the
   fight in that place's scene, and you come back to the same spot after the reward. O₂ drains with time spent exploring (not per step).
   Things on the map: fights, 2 elites (one guards the boss weak point), a time gate fight, a crew cell, 2 rest camps, 2 supply chests,
   O₂ bubbles, 2 rift shortcuts (the 17 Dec flight minigame, one use each) and the boss fortress (open any time).
   Weak point: break the fortress crystal (after beating its guard) = the boss fight runs without its beam attack (?weak=beam in the frame).
   ?ex=0 = old journey map. ?exo=N = seconds per 1 O₂ (default 1.5). Only on planets with an EXW entry.
   TUM 19 Dec 2026 ("ทำทั้ง 3 ดาว"): Zephyra, Voltis and Terra get the same system. Each planet keeps the Ignis rules and adds its own look:
   names (EXW[id].nm), its own zone wall (th: fire / wind / volt / rock) and one planet hazard on the map that mirrors the planet's fight move
   (Zephyra gusts push you, Voltis lightning locks on you, Terra rocks fall on 3 shadows). A hazard hit costs O₂ (never HP). Ignis has none, like its fights. */
const EX_Q=JR_Q;
const EXW={ignis:{img:'art/maps/ignis.webp',w:1080,h:1935,th:'fire',seal0:[1370,1650],bg:{guard:'fire_ruins',rift:'fire_crater'},
 nm:{boss:'ป้อมสการ์เล็ต',bs:'สการ์เล็ต',core:'ผลึกพลังป้อม',coreOff:'ผลึกแตกแล้ว',guard:'ผู้เฝ้าผลึก',wall:'กำแพงไฟ',wallOff:'กำแพงไฟดับแล้ว',wi:'🔥'},
 start:[540,1830],boss:[540,430],rm:[540,610]/* Red Machine, the last seal keeper, stands on the road to the gate */,core:[930,880],guard:[800,990],
 /* lava walls (y): zone 1 below walls[0], zone 2 between, zone 3 (boss) above walls[1]; wall k opens once k+1 seals are broken; going down is always allowed so no softlock */
 walls:[1260,790],
 rifts:[{p:[125,860],to:[640,620]},{p:[150,1470],to:[600,1150]}],
 /* walkable spots on the painting (rock plates, not lava) */
 spots:[[300,1560],[560,1560],[820,1600],[230,1760],[760,1760],[300,1330],[560,1320],[800,1380],[420,1180],[300,1050],[570,1000],[760,1120],[680,880],[380,720],[820,600],[230,640]],
 bubs:[[440,1690],[660,1660],[540,1420],[380,1440],[700,1250],[500,1100],[620,1100],[400,900],[300,860],[860,1000],[480,560],[700,520],[930,1240],[200,1250]]},
 /* Zephyra (TUM 19 Dec): floating islands under a storm, Tempest's windmill tower on the top island. Coordinates read off art/maps/zephyra.webp. */
 zephyra:{img:'art/maps/zephyra.webp',w:1080,h:1935,th:'wind',hz:'gust',seal0:[1300,1650],bg:{guard:'wind_towers',rift:'wind_canyon'},
 nm:{boss:'หอกังหันเทมเพสต์',bs:'เทมเพสต์',core:'แกนกังหันพายุ',coreOff:'แกนกังหันพังแล้ว',guard:'ผู้เฝ้ากังหัน',wall:'กำแพงพายุ',wallOff:'พายุสงบแล้ว',wi:'🌪'},
 start:[440,1790],boss:[540,470],core:[280,640],guard:[390,735],rm:[612,690]/* Wind Cutter, the last seal keeper, comes up out of the clouds on the way to the tower */,walls:[1215,790],
 rifts:[{p:[100,1480],to:[520,1060]},{p:[960,1000],to:[700,600]}],
 spots:[[330,1700],[600,1720],[800,1380],[980,1420],[700,1590],[920,1580],[520,1265],[400,1450],[170,1060],[380,1110],[560,1060],[680,920],[870,850],[470,900],[700,600],[400,580]],
 bubs:[[450,1600],[640,1480],[300,1480],[860,1250],[560,1350],[150,1300],[420,950],[640,820],[850,1060],[150,880],[480,880],[300,520],[800,480],[960,700]]},
 /* Voltis (TUM 19 Dec): neon ruins on a yellow-lit plain, Dr. Linda's tesla tower at the top. Map made with Z-Image on the M1 (planet_maps/voltis_s601). */
 voltis:{img:'art/maps/voltis.webp',w:1080,h:1935,th:'volt',hz:'bolt',seal0:[1450,1750],bg:{guard:'thunder_spires',rift:'thunder_plain'},
 nm:{boss:'หอส่งไฟฟ้า',bs:'ดร.ลินดา',core:'ผลึกประจุยักษ์',coreOff:'ผลึกประจุแตกแล้ว',guard:'ผู้เฝ้าผลึกประจุ',wall:'รั้วสายฟ้า',wallOff:'รั้วสายฟ้าดับแล้ว',wi:'⚡'},
 start:[540,1820],boss:[540,780],core:[960,940],guard:[820,990],walls:[1420,1110],
 rifts:[{p:[90,1560],to:[600,1120]},{p:[1000,1250],to:[300,900]}],
 spots:[[250,1500],[540,1480],[800,1500],[200,1700],[860,1700],[400,1620],[700,1640],[180,1190],[420,1240],[680,1250],[900,1180],[300,1330],[800,1340],[280,960],[690,870]],
 bubs:[[420,1760],[680,1760],[300,1600],[760,1580],[540,1560],[150,1450],[950,1420],[380,1180],[640,1330],[820,1300],[150,1250],[420,1000],[620,980],[860,1040]]},
 /* Terra (TUM 19 Dec): a cliff plateau path lined with grave markers up to the crab king's nest. Map made with Z-Image on the M1 (planet_maps/terra_s601). */
 terra:{img:'art/maps/terra.webp',w:1080,h:1935,th:'rock',hz:'rock',seal0:[1450,1750],bg:{guard:'earth_coast',rift:'earth_chasm'},
 nm:{boss:'รังราชาปู',bs:'แครบเดรดนอต',core:'ผลึกอำพันรัง',coreOff:'ผลึกอำพันแตกแล้ว',guard:'ทหารปูเฝ้าผลึก',wall:'ม่านหินถล่ม',wallOff:'หินหยุดถล่มแล้ว',wi:'🪨'},
 start:[520,1840],boss:[560,570],core:[1010,1070],guard:[870,1010],walls:[1380,900],
 rifts:[{p:[80,1650],to:[520,1050]},{p:[1000,1250],to:[560,770]}],
 spots:[[260,1500],[560,1480],[800,1520],[160,1620],[880,1620],[420,1640],[680,1650],[300,1000],[620,990],[420,1150],[760,1150],[300,1280],[640,1280],[340,780],[760,790]],
 bubs:[[400,1780],[660,1800],[300,1580],[760,1600],[520,1560],[150,1420],[900,1420],[400,1250],[640,1180],[820,1300],[250,1100],[500,920],[720,950],[300,650]]}};
/* TUM 22 Dec 2026 (card "ใหญ่ 4 เท่า บินเร็วขึ้น"): Ignis explore map 4x the area (2x per side) + flight 1.5x faster, more O2 bubbles on the way.
   Coordinates above stay as read off the painting; exScaleW multiplies them once here. W.ms = scale, W.vw = old width
   (2D fallback keeps the old on-screen size on PC and pans sideways), W.spd = flight speed factor (foes scale with it, so chase odds are unchanged) */
function exScaleW(W,k,spd,more){const s=p=>[p[0]*k,p[1]*k];if(more)W.bubs=W.bubs.concat(more);W.ms=k;W.vw=W.w;W.spd=spd;W.w*=k;W.h*=k;['start','boss','core','guard','rm'].forEach(n=>{if(W[n])W[n]=s(W[n])});
 W.seal0=W.seal0.map(v=>v*k);W.walls=W.walls.map(v=>v*k);W.rifts=W.rifts.map(f=>({p:s(f.p),to:s(f.to)}));W.spots=W.spots.map(s);W.bubs=W.bubs.map(s)}
exScaleW(EXW.ignis,2,1.5,[[788,213],[146,229],[153,522],[948,571],[189,1630],[949,1581],[391,1847],[691,1502],[891,1857],[132,1059]]);
/* Zephyra the same (TUM 23 Dec 2026: planet 2 up to planet 1's level): twice as wide and deep, same faster flight, 10 more bubbles on the way */
exScaleW(EXW.zephyra,2,1.5,[[180,1810],[760,1740],[1000,1690],[560,1520],[960,1300],[60,1180],[620,1180],[960,900],[260,780],[620,700]]);
const EX_SP0=320;let EX_SP=EX_SP0;/* EX_SP = EX_SP0 x W.spd, set each frame in exFrame */
const EX_R=330/* fog reveal radius */,EX_TOUCH=78,EX_CAMP=110/* rest camp: fly through it */,EX_NEAR=250,EX_FC=30/* fog cell px */;
const exOn=run=>!!(run&&run.ex&&EXW[PLANETS[run.pi].id]);
const exO2s=()=>{const v=+EX_Q.get('exo');return v>=.3&&v<=10?v:1};/* TUM 19 Dec 22:26: "ลด 2 ทุก 1 วินาที" (was 1 per 1.5 s, too chill) */
const EXO2N=2;
/* stars carried out of a fight + map lights (39z-starlight.js); ?carry=0 = off */
const STL={on:!/[?&]carry=0/.test(typeof location!=='undefined'?location.search:''),max:3};const stN=run=>run&&run.cst?run.cst.n:0;
const EXFOE=o=>['fight','gate','elite'].includes(o.t);
function exSpread(W,O,it){const mv=O.filter(o=>['fight','gate','elite','rest','chest','crew'].includes(o.t)),L=W.walls||[];
 for(let k=0;k<it;k++){let moved=0;for(let i=0;i<mv.length;i++)for(let j=i+1;j<mv.length;j++){const a=mv[i],b=mv[j],D=EXFOE(a)&&EXFOE(b)?280:EXFOE(a)||EXFOE(b)?190:150;let dx=b.x-a.x,dy=(b.y-a.y)*1.4;const d=Math.hypot(dx,dy);if(d>=D)continue;moved=1;if(d<1){dx=1;dy=0}const l=Math.hypot(dx,dy),push=(D-d)/2+1,ux=dx/l,uy=dy/l*.5;
  for(const [o,sg] of [[a,-1],[b,1]]){if(o.guard||o.rm)continue;o.x+=sg*ux*push*(a.guard||b.guard||a.rm||b.rm?2:1);o.y+=sg*uy*push;o.x=Math.max(90,Math.min(W.w-90,o.x));const z=exZoneW(W,o.hy!=null?o.hy:o.y),top=z<L.length?L[z]+210:90,bot=z>0?L[z-1]-110:W.h-60;o.y=Math.max(top,Math.min(bot,o.y));if(o.hx!=null){o.hx=o.x;o.hy=o.y}}}if(!moved)break}}
/* ---- Red Machine on the map (TUM 22 Dec 2026: "ช่วยจัดวาง Boss ใน Map ดาวอิกนิสให้ดูอลังการ") ----
   The third seal keeper of Ignis is always the Red Machine: fortress-sized, asleep in the rock on the road to the gate. It wakes when No.37 comes through the second fire wall
   (o.up: 0 asleep, 0..1 rising, 1 awake), the fight opens with red=1 (39x hFrame hook below) and its wreck stays on the map. ?red=0 = the old random keeper */
const EXRM={touch:200,rise:2.7,wake:640,l:0,ph:0};
/* Zephyra has its own giant: the Wind Cutter, four wings, asleep under the clouds (23 Dec 2026). q = the fight's switch, sv / rl = "seen it rise" / "read its rules" on the save. ?red=0, ?wing=0 = the old random keeper */
const EXRMS=(Q=>({ignis:{k:'red',on:!/[?&]red=0/.test(Q),img:'art/foes/red_machine/full.webp',nm:'เรดแมชชีน',sub:'รปภ. ประตูป้อม · เข้ากะมา 3,000 ปี ยังไม่มีใครมาเปลี่ยน',q:'red',wh:'บอสย่อย · ตัดปืนกับหมัดให้หลุด · ชนะ = ผนึกแตก 1 ดวง',sv:'exRm',rl:'hrm',say:'ใหญ่มากค่ะ! ตัดชิ้นที่กำลังง้างนะคะ ชนะแล้วผนึกดวงสุดท้ายแตก'},
 zephyra:{k:'wing',on:!/[?&]wing=0/.test(Q),img:'art/foes/wind_cutter/full.webp',nm:'วินด์คัตเตอร์',sub:'ผู้ถือผนึกดวงสุดท้าย · ปีกข้างไหนสว่าง ข้างนั้นกำลังจะโจมตี',q:'wing',wh:'บอสย่อย · ปีกไหนสว่าง ตัดปีกนั้นก่อน · ชนะ = ผนึกแตก 1 ดวง',sv:'exWc',rl:'hwc',say:'ใหญ่มากค่ะ! ปีกข้างไหนสว่างให้ตัดข้างนั้นนะคะ ชนะแล้วผนึกดวงสุดท้ายแตก'}}))(typeof location!=='undefined'?location.search:'');
const exRmC=()=>EXRMS[PLANETS[S.run.pi].id]||EXRMS.ignis;
const exRmPos=W=>W.rm&&(EXRMS[Object.keys(EXW).find(k=>EXW[k]===W)]||{}).on;
function exRmFix(x,W){if(!exRmPos(W)||x.o.some(o=>o.rm))return;const o=x.o.find(q=>q.seal&&q.z===2);if(!o||o.done)return;Object.assign(o,{rm:1,up:0,nm:exRmC().nm,x:W.rm[0],y:W.rm[1],hx:W.rm[0],hy:W.rm[1]});if(o.mid)o.img=exRmC().img}
/* nothing else stands inside the giant or on its road */
function exRmClear(O,W){if(!exRmPos(W))return;const [bx,by]=W.rm;for(const o of O){if(o.rm||o.guard||['boss','core','rift'].includes(o.t))continue;const dx=o.x-bx,dy=o.y-by;if(Math.abs(dx)<330&&dy>-250&&dy<230){o.x=bx+(dx<0?-1:1)*(o.t==='bub'?350:400);if(o.hx!=null)o.hx=o.x}}}
/* how far No.37 is from a place; the giant is wide, so its edge counts */
const exDist=(o,x)=>{const d=Math.hypot(o.x-x.p[0],o.y-x.p[1]);return o.rm?Math.max(0,d-EXRM.touch+EX_TOUCH):d};
/* runs every frame; true while the wake-up shot holds the game (first meeting on a save only, later it rises while you fly) */
function exRmTick(x,W,v,now){const o=x.o.find(q=>q.rm);if(!o)return false;const dt=Math.min(.05,Math.max(0,(now-(EXRM.l||now))/1000));EXRM.l=now;EXRM.sh=0;EXRM.cine=0;if(o.done||o.up>=1||EXBUSY||S.paused||document.hidden)return false;
 if(!o.up){if(exZoneW(W,x.p[1])!==2||Math.hypot(o.x-x.p[0],o.y-x.p[1])>EXRM.wake)return false;o.up=.001;{const k=exRmC().sv;EXRM.hold=!P[k];P[k]=1}try{saveP()}catch(e){}EXRM.ph=0;/* the fires light the place up: no fog on the robot and its road */{const p=x.p;for(const dy of[-330,-60,200]){x.p=[o.x,o.y+dy];exReveal(x)}x.p=p}EXP=null;for(const k in EXK)EXK[k]=0;exRmPlate(v)}
 o.up=Math.min(1,o.up+dt/EXRM.rise);const u=o.up,el=document.querySelector(`.ex-o[data-o="${o.id}"]`);if(el)el.classList.add('up');
 const cue=[[.02,()=>{smp('mboom',.7,.6);noise(.5,.18)}],[.2,()=>{smp('boom',.9,.7);smp('chainbrk',.7,.7)}],[.5,()=>smp('boom',.7,.55)],[.7,()=>{smp('alert',.7,.6);tone(70,.7,'sawtooth',.16,38)}],[.92,()=>{smp('mboom',1,.8);noise(.2,.25)}]];
 while(EXRM.ph<cue.length&&u>=cue[EXRM.ph][0]){try{cue[EXRM.ph][1]()}catch(e){}EXRM.ph++}
 if(!(typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion:reduce)').matches))EXRM.sh=u<.68?5*Math.min(1,u*8):u>.9?12*(1-u)/.1:2;
 if(EXRM.hold){EXRM.cine=u<.9?1:0;return u<1}return false}
function exRmPlate(v){const d=document.createElement('div');d.className='ex-rmp '+exRmC().k;d.innerHTML=`<b>${E(TX(exRmC().nm))}</b><small>${E(TX(exRmC().sub))}</small>`;v.appendChild(d);setTimeout(()=>d.classList.add('out'),EXRM.rise*1000+700);setTimeout(()=>d.remove(),EXRM.rise*1000+1200)}
function exGen(run){const W=EXW[PLANETS[run.pi].id],G=run.G||[],r=R((S.seed||7)+101,17),nodes=G.slice(0,-1).flat();
 const by=t=>shuffle(r,nodes.filter(n=>n.t===t)),L=JR_PL[PLANETS[run.pi].id]||JR_PL.ignis,fill=(t,k)=>{const a=by(t);while(a.length<k){const src=L[t]||L.fight,fr=src.filter(q=>!a.some(n=>n.nm===q[0])),p=pick(r,fr.length?fr:src);a.push({t,nm:p[0],bg:p[1]})}return a.slice(0,k)};
 let spots=shuffle(r,W.spots.slice());const O=[];const sealSp=[0,1,2].map(z=>{const c=spots.filter(p=>exZoneW(W,p[1])===z&&(z>0||!W.seal0||p[1]>=W.seal0[0]&&p[1]<W.seal0[1]));const p=c.length?pick(r,c):spots[0];spots=spots.filter(q=>q!==p);return p});let id=0;const put=(n,p)=>O.push({id:id++,t:n.t,nm:n.nm,bg:n.bg,face:n.face,x:p[0],y:p[1],hx:p[0],hy:p[1],ph:r()*6.28,done:0});
 const hl=typeof fgLive==='function'?fgLive(run):0/* hunters under the clouds: they come to you, no spot on the map (39z-forge.js) */,fights=fill('fight',6-hl),el=fill('elite',3).map(n=>({...n,seal:1})),gate=fill('gate',1),crew=by('crew').slice(0,1),rest=fill('rest',2);
 /* order: low spots get fights first so the start area is never empty */
 spots.sort((a,b)=>b[1]-a[1]);const low=spots.slice(0,5),hi=spots.slice(5);
 shuffle(r,low);fights.slice(0,3).forEach((n,i)=>put(n,low[i]));put(rest[0],low[3]);
 const rest2=[...low.slice(4),...hi];shuffle(r,rest2);let q=0;
 /* 3 seal keepers, one per zone */
 el.forEach((n,i)=>{put(n,sealSp[i]);O[O.length-1].seal=1;O[O.length-1].z=i});exRmFix({o:O},W);
 fights.slice(3).forEach(n=>put(n,rest2[q++]));gate.forEach(n=>put(n,rest2[q++]));crew.forEach(n=>put(n,rest2[q++]));put(rest[1],rest2[q++]);
 for(let k=0;k<2&&q<rest2.length;k++)O.push({id:id++,t:'chest',nm:'หีบเสบียง',x:rest2[q][0],y:rest2[q++][1],done:0});
 O.push({id:id++,t:'elite',nm:W.nm.guard,bg:W.bg.guard,guard:1,x:W.guard[0],y:W.guard[1],done:0});
 O.push({id:id++,t:'core',nm:W.nm.core,x:W.core[0],y:W.core[1],done:0});
 W.rifts.forEach((f,i)=>O.push({id:id++,t:'rift',nm:'ทางลัด',x:f.p[0],y:f.p[1],to:f.to,done:0}));
 O.push({id:id++,t:'boss',nm:W.nm.boss,x:W.boss[0],y:W.boss[1],done:0});
 /* no foe right next to the landing spot: swap it with a camp/chest/crew spot further away */
 {const sd=o=>Math.hypot(o.x-W.start[0],o.y-W.start[1]);for(const o of O){if(!['fight','gate','elite'].includes(o.t)||sd(o)>=300)continue;const sw=O.filter(q=>['rest','chest','crew'].includes(q.t)&&sd(q)>=300&&!q.sw).sort((a,b)=>sd(a)-sd(b))[0];if(sw){sw.sw=1;[o.x,o.y,sw.x,sw.y]=[sw.x,sw.y,o.x,o.y];o.hx=o.x;o.hy=o.y;sw.hx=sw.x;sw.hy=sw.y}}}
 /* TUM 19 Dec 22:24 (map shots): enemies must not cover each other = spread the homes apart (foe-foe 280 px, foe-icon 190 px), sideways first, never across a wall */
 exSpread(W,O,40);
 /* the enemy drawn on the map is the enemy you fight (opt.mob) */
 {const mp=shuffle(r,plMobs(run).slice()),ep=shuffle(r,ELITES.slice());let mi=0,ei=0;for(const o of O){const m=o.t==='elite'?ep[ei++%ep.length]:['fight','gate'].includes(o.t)?mp[mi++%mp.length]:null;if(m){o.mid=m.id;o.img=o.rm?exRmC().img:foeSrc(m)}}}
 W.bubs.forEach(b=>O.push({id:id++,t:'bub',x:b[0]+(r()-.5)*60,y:b[1]+(r()-.5)*60,done:0}));
 exRmClear(O,W);const fw=Math.ceil(W.w/EX_FC),fh=Math.ceil(W.h/EX_FC);
 /* the fire walls are seen from afar: their band is never fogged */
 let fog='0'.repeat(fw*fh).split('');(W.walls||[]).forEach(wy=>{for(let j=Math.floor((wy-150)/EX_FC);j<=Math.floor((wy+40)/EX_FC);j++)if(j>=0&&j<fh)for(let i=0;i<fw;i++)fog[j*fw+i]='1'});
 run.ex={o:O,p:W.start.slice(),fog:fog.join(''),fw,fh,n:0,weak:0,t:0,dmg:0,ms:W.ms||1,hl};exRvFix(run.ex);exReveal(run.ex)}
{const c0=campStart;campStart=function(pi,o){const out=c0.apply(this,arguments),run=S.run,pl=PLANETS[pi];
 if(run&&run.pi===pi&&!run.train&&EX_Q.get('ex')!=='0'&&pl&&EXW[pl.id]){run.jr=0;try{exGen(run)}catch(e){console.error(e);run.ex=null}}return out}}
/* boss seals (TUM 18 Dec 10:13: no straight run to the boss): 3 seal keepers (elites) must fall before the fortress opens */
const exSeals=x=>x.o.filter(o=>o.seal&&o.done).length,exLock=x=>exSeals(x)<3;
const exZoneW=(W,y)=>{const L=W.walls||[];let z=0;for(const w of L)if(y<w)z++;return z};
const exWallOpen=(x,i)=>exSeals(x)>=i+1;
/* boss weakens: every fight won on the planet (not the boss) = boss −5% HP, max −30% */
const exBw=x=>Math.min(30,5*x.o.filter(o=>o.done&&['fight','elite','gate'].includes(o.t)).length);
/* this planet's EXW entry, its names, and the boss picture (Terra's boss is the crab, not the captain: PLANETS[].bfoe) */
const exWx=()=>EXW[PLANETS[S.run.pi].id]||EXW.ignis,exNm=k=>exWx().nm[k];
const exBossImg=()=>{const pl=PLANETS[S.run.pi];return pl.bfoe?`art/foes/${pl.bfoe}.webp`:`art/heroes/${pl.boss}_full.webp`};
/* TUM 19 Dec: the boss point shows the boss's face (captain portrait "ready", or the monster for Terra) so you know who waits there */
const exBossFace=()=>{const pl=PLANETS[S.run.pi];return pl.bfoe?`art/foes/${pl.bfoe}.webp`:`art/captains/${pl.boss}/ready.webp`};
function exWallsHtml(x,W){return'<svg width="0" height="0" style="position:absolute"><filter id="exturb" x="-5%" y="-60%" width="110%" height="220%"><feTurbulence type="fractalNoise" baseFrequency="0.012 0.09" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="22"/></filter></svg>'+(W.walls||[]).map((w,i)=>{const op=exWallOpen(x,i),fresh=op&&(x.wsh||0)<i+1;return`<div class="ex-wall th-${W.th||'fire'}${op?' open':''}${fresh?' opening':''}" data-w="${i}" style="top:${w}px;width:${W.w}px"><span class="lava"></span><canvas class="ex-fire" width="${W.w}" height="260"></canvas><b class="ex-tg">${op?'✓ '+TX(W.nm.wallOff):W.nm.wi+` 🔒 ${exSeals(x)}/${i+1}`}</b></div>`}).join('')}
const EXI={fight:['⚔','ต่อสู้'],elite:['☠','หัวหน้า'],gate:['⏱','ประตูเวลา'],crew:['?','ห้องขังลูกเรือ'],rest:['✚','ค่ายพัก'],chest:['🎁','หีบเสบียง'],rift:['⇪','ทางลัด'],core:['✦','จุดอ่อนบอส'],boss:['☠','บอส']};
function exReveal(x){const fw=x.fw,f=x.fog.split(''),cx=x.p[0]/EX_FC,cy=x.p[1]/EX_FC,rr=(exWideOn()?EXV.r:EX_R)/EX_FC;let ch=0;
 for(let j=Math.max(0,Math.floor(cy-rr));j<=Math.min(x.fh-1,Math.ceil(cy+rr));j++)for(let i=Math.max(0,Math.floor(cx-rr));i<=Math.min(fw-1,Math.ceil(cx+rr));i++){if(f[j*fw+i]==='0'&&Math.hypot(i+.5-cx,j+.5-cy)<=rr){f[j*fw+i]='1';ch=1}}
 if(ch){x.fog=f.join('');x.fogv=(x.fogv||0)+1}return ch}
const exSeen=(x,o)=>{const i=Math.floor(o.x/EX_FC),j=Math.floor(o.y/EX_FC);return x.fog[Math.max(0,Math.min(x.fh-1,j))*x.fw+Math.max(0,Math.min(x.fw-1,i))]==='1'};
const exMob=o=>o.mid?(o.t==='elite'?ELITES:plMobs(S.run)).find(m=>m.id===o.mid):null;
const exImg=o=>o.t==='boss'?exBossImg():o.t==='crew'?(o.face&&heroImg(o.face)||''):o.rv&&exRvImg(o)||o.img||'art/foes/hornet.webp';
function exObjHtml(x,o){if(o.t==='bub')return`<i class="ex-o ex-bub${o.done?' gone':''}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px">O₂</i>`;
 const ic=EXI[o.t]||EXI.fight,foe=['fight','elite','gate'].includes(o.t),cls=`ex-o ex-${o.t}${o.guard?' guard':''}${o.seal?' seal':''}${o.rm?' rm '+exRmC().k+(o.up>=1?' up':''):''}${o.t==='boss'&&exLock(x)?' lock':''}${o.done?' done':''}`;
 const lab=`<b class="ex-tg"><i>${ic[0]}</i>${E(TX(o.t==='core'&&x.weak?exNm('coreOff'):o.seal?'ผู้ถือผนึก':o.nm||ic[1]))}</b>`;
 if(foe)return`<div class="${cls}${o.sk?' sk-'+o.sk:''}${o.sl?' xsl':''}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px"><span class="ring"></span>${o.seal?'<span class="sealb">🔒</span>':''}${o.rv&&!o.rm&&!o.done?exRvSign(o):''}<span class="alrt">!</span>${exSkHtml(o)}<img src="${exImg(o)}" alt=""></div>`;/* TUM OK 19 Dec 22:24: no name labels on the map, the near card names it */
 if(o.t==='boss')return`<div class="${cls}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px"><span class="bico${PLANETS[S.run.pi].bfoe?' mon':''}"><img src="${exBossFace()}" alt="">${exLock(x)?'<i class="lk">🔒</i>':''}</span>${lab}<small class="ex-seal">${exLock(x)?`${TX('ผนึก')} ${exSeals(x)}/3`:TX('ประตูเปิดแล้ว!')}${exBw(x)?` · HP −${exBw(x)}%`:''}</small></div>`;
 return`<div class="${cls}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px"><span class="ico">${o.t==='core'&&x.weak?'✕':ic[0]}</span>${!o.done&&(o.t==='rest'||o.t==='chest')?`<b class="ex-hpb">❤+${o.t==='rest'?exCampHp(S.run):1}</b>`:''}</div>`}
const exPips=(hp,mx)=>`<span class="ex-pips">${Array.from({length:mx},(_,i)=>`<i class="${i<hp?'on':''}"></i>`).join('')}</span>`;
function exCrew(){try{return hTeam().map(id=>{const s=heroImg(id);return s?`<img src="${s}" alt="">`:''}).join('')}catch(e){return''}}
/* playtest 19 Dec: phone had no goal on screen and the tester thought every enemy must die = one short goal row in the top bar */
const exPGoal=x=>`<div class="ex-pgl">${exLock(x)?`<i class="ic">🔒</i> ${TX('ชนะผู้ถือผนึก')} <b>${exSeals(x)}/3</b> → ${TX('บอส')} <small>${TX('ไม่ต้องสู้ทุกตัว')}</small>`:`☠ ${TX('ประตูเปิด! ไปสู้บอส')}`}</div>`;
function exGoals(x){const rl=x.o.filter(o=>o.t==='rift'&&!o.done).length;return`<div class="ex-goal ex-ink"><div>☠ <span>${exLock(x)?`${TX('ชนะผู้ถือผนึก')} 🔒 <em>${exSeals(x)}/3</em> ${TX('แล้วไปสู้บอส')}<small class="ex-gnote">${TX('ไม่ต้องสู้ทุกตัว')}</small>`:`${TX('ประตูเปิด! ไป')}<em>${TX(exNm('boss'))}</em>`}</span></div><div>✦ <span>${x.weak?`<em>${TX(exNm('coreOff'))} ✓</em>`:`${TX('ทำลาย')}<em>${TX(exNm('core'))}</em> = ${TX('บอสยิงลำแสงไม่ได้')}`}</span></div>${exHzGoal()}</div>`}
/* the hero (TUM 19 Dec, phone: "can't find my character", "jet should come out of the jetpack", "no MC picture when the map first loads"):
   halo ring + YOU marker that don't rotate, two gradient jet plumes pinned to the jetpack nozzles (fl0.webp: 216,263 and 276,267 of 512) inside the
   rotating box, sprite preloaded and placed from the first paint; while it decodes the halo + marker still show where you are */
const EXHERO='art/heroes/c37_top/fl0.webp';try{new Image().src=EXHERO}catch(e){}
const exMeHtml=x=>`<div class="ex-me" id="exme" style="left:${x.p[0]}px;top:${x.p[1]}px;--a:${EXST.ang||0}rad"><span class="halo"></span><div class="rot"><span class="trail"></span><img src="${EXHERO}" alt=""><i class="jet a"></i><i class="jet b"></i><b class="pt p1"></b><b class="pt p2"></b><b class="pt p3"></b><b class="pt p4"></b></div><span class="you"><b>${TX('คุณ')}</b><i></i></span></div>`;
/* a save made before the map grew (22 Dec): scale its positions and fog to the new map once */
function exMig(x,W){const k=(W.ms||1)/(x.ms||1);if(k===1)return;const s=v=>v==null?v:v*k;x.p=[x.p[0]*k,x.p[1]*k];
 x.o.forEach(o=>{o.x=s(o.x);o.y=s(o.y);o.hx=s(o.hx);o.hy=s(o.hy);if(o.to)o.to=[o.to[0]*k,o.to[1]*k]});
 const fw=Math.ceil(W.w/EX_FC),fh=Math.ceil(W.h/EX_FC),f=[];for(let j=0;j<fh;j++)for(let i=0;i<fw;i++){const oi=Math.min(x.fw-1,Math.floor(i/k)),oj=Math.min(x.fh-1,Math.floor(j/k));f.push(x.fog[oj*x.fw+oi]||'0')}
 x.fog=f.join('');x.fw=fw;x.fh=fh;x.ms=W.ms||1}
/* PC: wide map + one slim column on the right (TUM 23 Dec, css .vcol). zoom = camera distance x1.25, r = fog opens this far on PC. ?exv=0 = the old two wings.
   Only maps larger than the screen (W.ms > 1, Ignis for now): the others are already shown at full width */
const EXV={on:EX_Q.get('exv')!=='0',zoom:1.25,r:480};
const exWideOn=()=>EXV.on&&(exWx().ms||1)>1&&innerWidth>innerHeight*1.05&&innerHeight>500;
const exSealTag=x=>`<div class="ex-seals"><b>${exLock(x)?`<i class="ic">🔒</i> ${exSeals(x)}/3`:'☠'}</b><span>${exLock(x)?TX('ชนะผู้ถือผนึก'):TX('ไปสู้บอส!')}</span></div>`;
const exKeys1=x=>x.n?'':`<div class="ex-k1"><kbd>WASD</kbd><span>${TX('บิน')}</span><kbd>F / J</kbd><span>${TX('ฟัน')}</span><kbd>SPACE</kbd><span>${TX('พุ่ง / เข้า')}</span></div>`;
function exView(){const run=S.run,x=run.ex,pl=PLANETS[run.pi],W=EXW[pl.id];hpPipFix(run);exMig(x,W);exRvFix(x);exRvWarm(x);if(!x.o.some(o=>o.rm)){exRmFix(x,W);if(x.o.some(o=>o.rm&&!o.done))exRmClear(x.o,W)}/* runs saved before the Red Machine */
 const st=`<div class="ex-stat ex-ink"><div class="ex-o2l"><b><i class="ic">🫧</i> <i class="tx">O₂</i> <span class="ex-o2">${Math.round(run.o2)}</span></b><small>${TX('ลด')} ${EXO2N} ${TX('ทุก')} ${exO2s()} ${TX('วิ')}</small></div><div class="ex-bar"><i class="ex-o2b" style="width:${Math.min(100,run.o2/(run.o2max||100)*100)}%"></i></div>
  <div class="ex-hpr">HP <span class="ex-hpn">${run.hp}/${run.max}</span> ${exPips(run.hp,run.max)}</div><div class="ex-pur"><span class="n">${(run.chips||[]).length}</span><b>Power Up</b><span class="ex-crew">${exCrew()}</span></div></div>`;
 const keys=`<div class="ex-keys"><span><kbd>WASD</kbd>${TX('บิน')}</span><span><kbd>${TX('คลิกค้าง')}</kbd>${TX('บินตามเมาส์')}</span><span><kbd>F</kbd><kbd>J</kbd>/${TX('คลิก')} ${TX('ฟัน')}</span><span><kbd>SPACE</kbd>${TX('พุ่ง / เข้า')}</span></div>`;
 const mini=`<div class="ex-mini" style="background-image:url(${W.img})"><canvas class="ex-mfog"></canvas>${x.o.filter(o=>['boss','core','rift','fight','elite','gate','crew','rest','chest'].includes(o.t)).map(o=>`<i class="ex-md t-${o.t}${o.rm?' rm':''}${o.seal?' seal':''}${o.done?' done':''}" data-o="${o.id}" style="left:${o.x/W.w*100}%;top:${o.y/W.h*100}%${o.t==='boss'?`;background-image:url(${exBossFace()})`:''}"></i>`).join('')}${(W.walls||[]).map((w,i)=>`<i class="ex-mw th-${W.th||'fire'}${exWallOpen(x,i)?' open':''}" style="top:${w/W.h*100}%"></i>`).join('')}<i class="ex-md me"></i></div>`;
 return`<div class="exv${exWideOn()?' vcol':''}" id="exv"><aside class="ex-wing l"><div class="ex-pl">${ELEM[pl.el].i} ${E(TX(pl.n))}<small>${TX('บินสำรวจ · หาทางไปป้อม')}</small></div>${st}<div class="ex-h">${TX('เป้าหมาย')}</div>${exGoals(x)}${exSealTag(x)}${exKeys1(x)}<div class="ex-novaw"></div></aside>
 <div class="ex-field" id="exf"><div class="ex-world${EXST.tfx===x?'':' boot'}" id="exw" style="width:${W.w}px;height:${W.h}px;background-image:url(${W.img})${EXST.tfx===x?';transform:'+EXST.tf:''}">${exHdFloor(pl.id,W.h)}${x.o.map(o=>exObjHtml(x,o)).join('')}${exMeHtml(x)}<canvas class="ex-hz" id="exhz" width="${W.w}" height="${W.h}"></canvas><canvas class="ex-fog" id="exfog"></canvas>${exWallsHtml(x,W)}</div>
  <div class="ex-ptop ex-ink"><div class="ex-pl">${ELEM[pl.el].i} ${E(TX(pl.n))}</div><div class="ex-po2"><i class="ic">🫧</i> <span class="ex-o2">${Math.round(run.o2)}</span><div class="ex-bar"><i class="ex-o2b" style="width:${Math.min(100,run.o2/(run.o2max||100)*100)}%"></i></div></div>${exPzBtn()}
   <div class="ex-phb">HP <span class="ex-hpn">${run.hp}/${run.max}</span> ${exPips(run.hp,run.max)}<span class="pu">⚡${(run.chips||[]).length}</span><span class="cr">${exCrew()}</span></div>${exPGoal(x)}<div class="ex-pwr">Power Up <b>${(run.chips||[]).length}</b></div></div>
  ${exHdLayers(pl.id,W)}<div class="ex-gust" id="exgust"><i></i><i></i><i></i><i></i><i></i><i></i></div><div class="ex-stick" id="exstick"><i></i><span>${TX('ลากนิ้วเพื่อบิน')}</span></div><div class="ex-slh">${TX('แตะครึ่งขวา = ฟัน')}</div><button class="ex-slb" id="exslb" type="button" aria-label="${TX('ฟัน')}"><i>⚔</i><b>${TX('ฟัน')}</b></button><div class="ex-pnova"></div><div class="ex-psheet" id="exps"></div></div>
 <aside class="ex-wing r"><div class="ex-near" id="exnear"></div><div class="ex-h">${TX('แผนที่')}</div><div class="ex-mk">${mini}${keys}</div>${exPzBtn()}</aside></div>`}
/* ---------------- live loop ---------------- */
const EXK={};let EXP=null/* pointer steer */,EXL=0,EXD={t:0,cd:0},EXBUSY=0,EXNV='',EXNEAR=-1,EXST={};
function exNova(x,run){{const W=EXW[PLANETS[run.pi].id],wi=(W.walls||[]).findIndex((wy,i)=>!exWallOpen(x,i)&&x.p[1]>wy&&x.p[1]-wy<190);if(wi>=0&&EXNEAR<0)return['worried',`${W.nm.wall}ปิดทางอยู่ค่ะ ทำลายผนึกให้ได้ ${wi+1} ดวงก่อน (ตอนนี้ ${exSeals(x)})`]}{const hn=exHzNova(x,run);if(hn)return hn}const t=o2Tier(run),nb=x.o.find(o=>o.t==='bub'&&!o.done&&Math.hypot(o.x-x.p[0],o.y-x.p[1])<420);
 if(t==='empty')return['panic','O₂ หมดแล้ว! เลือดลดเรื่อยๆ รีบหาค่ายพักหรือฟองค่ะ'];if(t==='low'||t==='crit')return['worried','O₂ เหลือน้อย! หาฟองฟ้าหรือค่ายพัก ✚ นะคะ'];
 if(EXNEAR>=0){const o=x.o[EXNEAR];if(o.rm)return['panic',exRmC().say];if(o.t==='boss'&&exLock(x))return['worried',`ประตูป้อมถูกผนึกอยู่ค่ะ ต้องชนะผู้ถือผนึกอีก ${3-exSeals(x)} ตัว`];if(o.t==='boss')return[x.weak?'scheming':'thinking',x.weak?`${exNm('coreOff')} ${exNm('bs')}ยิงลำแสงไม่ได้! ลุยเลยค่ะ`:`บอสอยู่ข้างใน... ทำลาย${exNm('core')}ก่อนก็ได้นะคะ`];if(o.t==='core')return['thinking',x.o.find(q=>q.guard&&!q.done)?`${exNm('core')}มีผู้เฝ้าอยู่ ชนะมันก่อนค่ะ`:`แตะ${exNm('core')}เลยค่ะ!`];if(o.t==='rift')return['happy','รอยแยก! บินลัดข้ามไปข้างหน้าได้ค่ะ'];if(o.seal)return exStrikeNova(o)||['worried','ผู้ถือผนึกประตูป้อม! ชนะแล้วผนึกแตก 1 ดวงค่ะ'];if(o.t==='elite')return['worried','หัวหน้าแรงกว่าปกตินะคะ เตรียมตัวดีๆ'];{const sn=exStrikeNova(o);if(sn)return sn}}
 if(nb)return['happy','ฟอง O₂ ลอยอยู่ใกล้ๆ เก็บก่อนค่ะ!'];if(!x.n&&(x.t||0)<7)return['friendly','เป้าหมาย: ชนะผู้ถือผนึก 🔒 3 ตัว แล้วไปสู้บอส ไม่ต้องสู้ทุกตัวค่ะ'];if(!x.n)return['friendly',`ลงจอดแล้วค่ะ! ศัตรูที่มีฟองทองกำลังเผลอ บินไป${exSlKey()}ฟัน = ได้ตีก่อน`];return['friendly','O₂ ลดตามเวลานะคะ วางแผนเส้นทางดีๆ']}
function exNearHtml(x,o,ph){if(!o)return'';const ic=EXI[o.t]||EXI.fight,img=['fight','elite','gate'].includes(o.t)?exImg(o):o.t==='boss'?exBossImg():'';
 const what={fight:'ฟันตอนมันเผลอ = ได้ตีก่อน · ชนะ = เลือก Power Up',elite:'หัวหน้า แรงกว่าปกติ · ชนเพื่อเข้าไฟต์',gate:'สู้ให้ทันเวลา ได้ O₂ เพิ่ม',crew:'ช่วยลูกเรือที่ถูกควบคุม',rest:S.run.hp<S.run.max?'บินผ่านค่าย = ฟื้นเลือดทันที · O₂ +15':'เลือดเต็มอยู่ · เก็บค่ายไว้ใช้ทีหลังได้',chest:'เปิดหีบ: O₂ +10 · HP +1',rift:'บินลัดข้ามดาว 15-20 วิ (มินิเกมบิน)',core:x.weak?'แตกแล้ว':x.o.find(q=>q.guard&&!q.done)?`ต้องชนะ${exNm('guard')}ก่อน`:'แตะเพื่อทำลาย = บอสยิงลำแสงไม่ได้',boss:exLock(x)?`ประตูถูกผนึก · เหลือ ${3-exSeals(x)} ผนึก`:'ไฟต์บอส · ไปเมื่อพร้อม'}[o.t]||'';const what2=o.rm?exRmC().wh:o.seal?'ผู้ถือผนึกประตูป้อม · ชนะ = ผนึกแตก 1 ดวง':what;
 const btn=o.t==='boss'&&exLock(x)?`<button class="ex-gobtn lock" disabled>🔒 ${TX('ผนึก')} ${exSeals(x)}/3</button>`:['boss','rift','crew'].includes(o.t)?`<button class="ex-gobtn" data-a="exgo" data-o="${o.id}">${o.t==='boss'?'☠ '+TX('สู้บอส'):o.t==='rift'?'⇪ '+TX('บินลัด'):'★ '+TX('ช่วย')}${ph?'':'<kbd>SPACE</kbd>'}</button>`:'';
 if(ph)return`<div class="ex-ps ex-ink">${img?`<img src="${img}" alt="">`:`<span class="pi">${ic[0]}</span>`}<div><b>${ic[0]} ${E(TX(o.nm||ic[1]))}</b><small>${TX(what2)}</small></div>${btn}</div>`;
 return`<div class="ex-h">${TX('ข้างหน้า')}</div><div class="ex-card ex-ink t-${o.t}">${img?`<div class="top"><img src="${img}" alt=""><div><span class="tag">${ic[0]} ${TX(o.rm?'บอสย่อย':o.seal?'ผู้ถือผนึก':ic[1])}</span><b>${E(TX(o.nm||ic[1]))}</b></div></div>`:`<div class="top"><span class="pi">${ic[0]}</span><div><span class="tag">${TX(ic[1])}</span><b>${E(TX(o.nm||ic[1]))}</b></div></div>`}${o.bg?`<div class="scene" style="background-image:url(${jrImg(o.bg)})"></div>`:''}<small>${TX(what2).split(' · ').map(t=>`<span>${t}</span>`).join(' · ')}</small>${btn}</div>`}
function exFrame(now){requestAnimationFrame(exFrame);const v=document.getElementById('exv'),run=S.run;if(!v||!run||!exOn(run)||S.screen!=='cmap'||EXDON/* the sword duel covers the map: do not draw it underneath */){EXL=now;return}
 const x=run.ex,W=EXW[PLANETS[run.pi].id],F=document.getElementById('exf'),wd=document.getElementById('exw'),me=document.getElementById('exme');if(!F||!wd||!me)return;
 if(S.paused&&(EXPZ.el||PUK.el)&&EXST.root===v&&EXST.pzw===F.clientWidth+'x'+F.clientHeight&&!v.classList.contains('ex3-boot')&&++EXST.pzf>3){EXL=now;return}/* pause menu / Power Up page: the last picture stays, nothing runs or draws */EXST.pzw=F.clientWidth+'x'+F.clientHeight;
 if(EXST.root!==v){EXST.root=v;exInkWarm(x);EXNEAR=-2;EXNV='';EXST.o2=null;EXST.fv=-1;EXHZ.root=1;EXST.sk=null;if(EXST.cyx!==x){EXST.cyx=x;EXST.cyv=null}
  {const im=me.querySelector('img');if(im&&!im.complete){me.classList.add('ex-ld');const ok=()=>me.classList.remove('ex-ld');im.addEventListener('load',ok,{once:true});im.addEventListener('error',ok,{once:true})}
   me.classList.add('land','ex-intro');setTimeout(()=>me.classList.remove('land'),800);setTimeout(()=>me.classList.remove('ex-intro'),6000)}
  x.gr=2.5/* no chasing for 2.5 s after landing or coming back from a fight */;
  /* a seal just broke: announce + let the wall play its opening animation once */const sn=exSeals(x);if(sn>(x.wsh||0)){const L=(W.walls||[]).length;setTimeout(()=>{try{JRS.warp();bigText(sn>=3?'⬢ '+TX('ประตูป้อมเปิดแล้ว!'):'🔓 '+TX('ผนึกแตก!')+` ${sn}/3`,'gold',sn>=3?TX('ไป')+TX(W.nm.boss)+TX('ได้เลย'):sn<=L?TX(W.nm.wallOff)+' '+TX('ไปต่อได้'):'')}catch(e){}},500);setTimeout(()=>{x.wsh=sn},1800)}}
 v.classList.toggle('vcol',exWideOn());let dt=Math.max(0,Math.min(.05,(now-(EXL||now))/1000));EXL=now;const rmHold=exRmTick(x,W,v,now),busy=rmHold||EXBUSY||JF||S.paused||document.hidden||document.getElementById('jrfly')||EX3.sc&&EX3.sc.warming()/* the 3D picture is still covered while its shaders are made */;if(busy)dt=0;
 /* move */let mx=(EXK.r?1:0)-(EXK.l?1:0),my=(EXK.d?1:0)-(EXK.u?1:0);const ph=innerWidth<innerHeight*1.05,sc=ph?Math.min(.62,F.clientWidth/800)/* TUM 22 Dec: phone sees 400 px each side of No.37: a foe is fully on screen before the 250 px it notices her from */:F.clientWidth/(exWideOn()&&W.ms>1?Math.min(W.w,F.clientWidth/F.clientHeight*823*EXV.zoom):W.vw||W.w)/* same view width as the 3D camera */;EX_SP=EX_SP0*(W.spd||1);
 if(EXP&&!mx&&!my){if(EXP.stick){mx=EXP.dx;my=EXP.dy}else{const r=F.getBoundingClientRect(),q3=ex3Pick(EXP.cx,EXP.cy)/* 3D trial: steer through the 3D camera */,tx=q3?q3[0]:(EXP.cx-r.left+EXST.cx)/sc,ty=q3?q3[1]:(EXP.cy-r.top+EXST.cy)/sc,dx=tx-x.p[0],dy=ty-x.p[1],d=Math.hypot(dx,dy);if(d>12){mx=dx/d;my=dy/d}}}
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}EXD.cd-=dt;EXD.t-=dt;const spd=EX_SP*(EXD.t>0?2.6:1);
 if(ml>.05){const oy=x.p[1];x.p[0]=Math.max(40,Math.min(W.w-40,x.p[0]+mx*spd*dt));x.p[1]=Math.max(60,Math.min(W.h-40,x.p[1]+my*spd*dt));EXST.ang=Math.atan2(mx,-my);
  /* closed lava wall: can't cross upward */(W.walls||[]).forEach((wy,i)=>{if(!exWallOpen(x,i)&&oy>=wy+30&&x.p[1]<wy+30){x.p[1]=wy+30;if(now-(EXST.wb||0)>1600){EXST.wb=now;try{JRS.hit()}catch(e){}exPop(wd,x.p[0],wy-20,TX(W.nm.wall)+'! '+TX('ต้องทำลายผนึกก่อน'),'#ffb14d')}}});ex3Block(x,run)}
 /* a Power Up pick is waiting (39y-join.js) = time stands still */if(x.hold&&!(x.orbs||[]).length)x.hold=0;const dr=dt;if(x.hold)dt=0;
 /* O₂ drain by time */if(dt>0){x.t+=dt;const a=Math.floor(x.t/exO2s());if(a>(x.ta||0)){x.ta=a;if(run.o2>0){run.o2=Math.max(0,run.o2-EXO2N);if(run.o2===0)SFX.deny&&SFX.deny()}else{x.dmg=(x.dmg||0)+exO2s();if(x.dmg>=4){x.dmg=0;run.hp--;try{JRS.hit()}catch(e){}if(run.hp<=0){run.hp=0;S.done=false;campFinish(false);return}}}}}
 if(dt>0&&exReveal(x))EXST.fv=-1;
 /* patrol & chase: plain foes wander round home, see you within 300 (outside the fog) and chase at 60% of your speed, leash 460 from home; seal keepers and elites hold their ground */
 if(dt>0)x.gr=Math.max(0,(x.gr||0)-dt);if(dt>0)for(const o of x.o){if(o.done||!['fight','gate'].includes(o.t)||o.hx==null)continue;const d=Math.hypot(o.x-x.p[0],o.y-x.p[1]),hd=Math.hypot(x.p[0]-o.hx,x.p[1]-o.hy);
  const sl=exSkTick(o,dt,d,wd,exSeen(x,o)),was=o.al;o.al=x.gr>0||sl?0:d<250&&hd<460&&exSeen(x,o)?1:(o.al&&d<360&&hd<520?1:0);let tx,ty,sp;
  if(o.al){tx=x.p[0];ty=x.p[1];sp=EX_SP*.6}else if(sl){tx=o.x;ty=o.y;sp=0}else{o.ph+=dt*.7;tx=o.hx+Math.cos(o.ph)*70;ty=o.hy+Math.sin(o.ph*1.3)*45;sp=EX_SP*.25}
  const dx=tx-o.x,dy=ty-o.y,dl=Math.hypot(dx,dy);if(dl>2){const st=Math.min(dl,sp*dt);o.x+=dx/dl*st;o.y+=dy/dl*st}
  for(const q of x.o){if(q===o||q.done||!EXFOE(q))continue;const ex=o.x-q.x,ey=o.y-q.y,ed=Math.hypot(ex,ey);if(ed<230&&ed>.1){const pz=Math.min(230-ed,EX_SP*dt);o.x+=ex/ed*pz;o.y+=ey/ed*pz*.6}}/* foes never stack on the map (TUM 19 Dec) */
  {const L=W.walls||[],z=exZoneW(W,o.hy),top=z<L.length?L[z]+170:60,bot=z>0?L[z-1]-100:W.h-40;o.y=Math.max(top,Math.min(bot,o.y))/* +170: the bubble above a foe never covers the wall label */}
  const el=wd.querySelector(`.ex-o[data-o="${o.id}"]`);if(el){el.style.left=o.x+'px';el.style.top=o.y+'px';el.classList.toggle('al',!!o.al);el.classList.toggle('fl',dx<0)}
  if(o.al&&!was){try{JRS.dash()}catch(e){}}
  const md=v.querySelector(`.ex-md[data-o="${o.id}"]`);if(md){md.style.left=o.x/W.w*100+'%';md.style.top=o.y/W.h*100+'%'}}
 /* touch / near */let near=-1,nd=9e9;for(const o of x.o){if(o.done)continue;const d=exDist(o,x);
  if(o.t==='bub'){if(d<60){o.done=1;run.o2=Math.min(run.o2max||100,run.o2+5);try{JRS.pop()}catch(e){}const el=wd.querySelector(`[data-o="${o.id}"]`);if(el)el.classList.add('gone');exPop(wd,o.x,o.y,'O₂ +5','#8ff0ff')}continue}
  if(d<nd){nd=d;near=o.id}if(dt>0&&!(TRN.ride||TRN.lz>0)/* on the lava wave, or just set down by it: over their heads (39z-terrain.js) */&&d<EX_TOUCH&&['fight','elite','gate'].includes(o.t)&&(!o.rm||o.up>=1)){if(o.rm){x.cut='';return exEnter(o)}/* wide awake and huge: nobody gets the jump */
   if(o.rv){EXD.t=0;return exStrike(o)}/* TUM 23 Dec: walked into the rival and got a plain fight. The rival always duels, however you meet */
   /* dash in, or reach it before it notices you = first strike (foe −20% HP); caught while it chases you = ambush (HP −1) */
   /* TUM 22 Dec: a 2 s ink joke (js/inkcut.js, exJoin in 39y-join.js) says who got the jump, then the fight is already running */
   /* TUM 19 Dec (slack + slash): first strike now comes from the slash (exSlash / exStrike in 39x-strike.js). A dash into a foe counts as a slash;
      touching a slacking foe wakes it up (it jumps back); touching an awake foe that is not chasing = a plain fight */
   if(o.al){x.cut='amb';if(run.hp>1){run.hp--;x.ambHp=1}else x.ambHp=0}
   else if(EXD.t>0||o.dz>0){EXD.t=0;return exStrike(o)}
   else if(o.sl){o.sl=0;o.slT=3;o.x+=(o.x-x.p[0])/(d||1)*70;o.y+=(o.y-x.p[1])/(d||1)*70;try{JRS.dash()}catch(e){}exPop(wd,o.x,o.y-100,TX('ตกใจตื่น!'),'#ff8a7a');continue}
   else x.cut='';
   return exEnter(o)}
  if(o.t==='rest'){if(d>=EX_CAMP){if(EXST.cpf===o.id)EXST.cpf=null}else if(dt>0){exCamp(o,x,run,wd,v);if(o.done){if(near===o.id){near=-1;nd=9e9}continue}}}
  if(dt>0&&d<EX_TOUCH&&o.t==='chest'){o.done=1;run.o2=Math.min(run.o2max||100,run.o2+10);run.hp=Math.min(run.max,run.hp+1);try{SFX.heal()}catch(e){}exPop(wd,o.x,o.y,'O₂ +10 · HP +1','#4dff9a');const el=wd.querySelector(`[data-o="${o.id}"]`);if(el)el.classList.add('done');
   const md=v.querySelector(`.ex-md[data-o="${o.id}"]`);if(md)md.classList.add('done')}
  if(dt>0&&d<EX_TOUCH&&o.t==='core'&&!x.weak&&!x.o.some(q=>q.guard&&!q.done)){exBreak(o);return}}
 if(nd>EX_NEAR||TRN.ride)near=-1;if(near!==EXNEAR||EXST.nw!==x.weak){EXST.sk=null;EXNEAR=near;EXST.nw=x.weak;const o=near>=0?x.o[near]:null,n=document.getElementById('exnear'),ps=document.getElementById('exps');if(n)n.innerHTML=exNearHtml(x,o,0);if(ps){ps.innerHTML=exNearHtml(x,o,1);ps.classList.toggle('on',!!o);/* TUM 21 Dec: the phone slash button rides above the near-sheet, never under it */v.style.setProperty('--psh',(o?ps.offsetHeight:0)+'px')}v.classList.toggle('near',!!o)}
 /* camera. Phone: keep the hero centred in the free band between the top strip and the bottom sheet / NOVA line, letting the map edge
    slide up to 100 px past the HUD (before, at the landing spot the camera clamped at the map bottom and the hero sat under the bottom sheet) */
 const fw=F.clientWidth,fh=F.clientHeight;let cx=x.p[0]*sc-fw/2,cy;cx=Math.max(Math.min(0,(W.w*sc-fw)/2),Math.min(W.w*sc-fw,cx));if(W.w*sc<=fw)cx=(W.w*sc-fw)/2;
 if(ph){const sa=exSafe(v,fh);cy=Math.max(-sa[0]-100,Math.min(W.h*sc-sa[1]+100,x.p[1]*sc-(sa[0]+sa[1])/2));if(EXST.cyv!=null)cy=EXST.cyv+(cy-EXST.cyv)*Math.min(1,dt>0?dt*9:1);EXST.cyv=cy}
 else cy=Math.max(0,Math.min(W.h*sc-fh,x.p[1]*sc-fh*.56));
 EXST.cx=cx;EXST.cy=cy;EXST.sc=sc;/* wall labels follow the camera so they never hang off a phone screen */{const lx=Math.round(Math.max(250,Math.min(W.w-250,(cx+fw/2)/sc)));if(EXST.lx!==lx||EXST.lxe!==wd.firstChild){EXST.lx=lx;EXST.lxe=wd.firstChild;wd.querySelectorAll('.ex-wall .ex-tg').forEach(b=>b.style.left=lx+'px')}}EXST.tf=`translate(${-cx}px,${-cy}px) scale(${sc})`;EXST.tfx=x;wd.style.transform=EXST.tf;exHdCam(cx,cy,sc,fh,dt);wd.classList.remove('boot');me.style.left=x.p[0]+'px';me.style.top=x.p[1]+'px';me.style.setProperty('--a',(EXST.ang||0)+'rad');me.classList.toggle('mv',ml>.05);me.classList.toggle('dash',EXD.t>0);
 /* HUD */if(EXST.o2!==run.o2||EXST.hp!==run.hp){EXST.o2=run.o2;EXST.hp=run.hp;const t=o2Tier(run);v.querySelectorAll('.ex-o2').forEach(n=>n.textContent=Math.round(run.o2));v.querySelectorAll('.ex-o2b').forEach(n=>n.style.width=Math.min(100,run.o2/(run.o2max||100)*100)+'%');v.dataset.o2=t;
  v.querySelectorAll('.ex-hpn').forEach(n=>n.textContent=`${run.hp}/${run.max}`);v.querySelectorAll('.ex-pips').forEach(n=>n.outerHTML=exPips(run.hp,run.max))}
 const nv=exNova(x,run),key=nv.join('|');if(key!==EXNV){EXNV=key;const h=`<div class="ex-nova"><img src="art/nova/${nv[0]}.webp" alt=""><p>${E(TX(nv[1]))}</p></div>`;v.querySelectorAll('.ex-novaw,.ex-pnova').forEach(n=>n.innerHTML=h)}
 exFireWalls(x,W,busy?1/60:dr,now);exHz(x,W,run,dt,now,wd,v);const mm=v.querySelector('.ex-md.me');if(mm){mm.style.left=x.p[0]/W.w*100+'%';mm.style.top=x.p[1]/W.h*100+'%'}
 if(EXST.fv!==x.fogv||EXST.fel!==wd){EXST.fv=x.fogv;EXST.fel=wd;exFog(x,document.getElementById('exfog'),v.querySelector('.ex-mfog'));v.querySelectorAll('.ex-o').forEach(el=>{const o=x.o[+el.dataset.o];if(o)el.classList.toggle('fog',!exSeen(x,o)&&o.t!=='boss')});v.querySelectorAll('.ex-md[data-o]').forEach(el=>{const o=x.o[+el.dataset.o];if(o)el.classList.toggle('fog',!exSeen(x,o)&&o.t!=='boss')})}
 exDeck(v,x,run,W,F,ph)/* one controller, 39z-deck.js */;if(STL.on)stTick(v,x,run,wd,me,dr);exOrbTick(v,x,now,busy);ex3Tick(v,x,W,F,wd,me,dr,now,ml)/* 3D HD-2D trial (?ex3d=1, 39x-explore3d.js) */}
/* phone free band [top,bottom] in field px: under the top strip, above the bottom sheet (when something is near) or the NOVA line */
function exSafe(v,fh){const k=fh+'|'+EXNEAR;if(EXST.sk===k)return EXST.sa;const pt=v.querySelector('.ex-ptop'),ps=document.getElementById('exps'),nv=v.querySelector('.ex-pnova');
 const t0=pt&&pt.offsetHeight?pt.offsetTop+pt.offsetHeight+6:0;let t1=fh;if(ps&&ps.classList.contains('on')&&ps.offsetHeight)t1=ps.offsetTop-6;else if(nv&&nv.offsetHeight)t1=nv.offsetTop-6;if(v.dkh)t1=Math.min(t1,fh-v.dkh-6)/* one controller: the pad covers the bottom */;
 EXST.sk=k;EXST.sa=[t0,Math.max(t0+160,Math.min(fh,t1))];return EXST.sa}
function exFog(x,c,m){for(const cv of [c,m]){if(!cv)continue;if(cv.width!==x.fw){cv.width=x.fw;cv.height=x.fh}const g=cv.getContext('2d');g.clearRect(0,0,x.fw,x.fh);g.fillStyle=cv===m?'rgba(8,3,8,.82)':'rgba(10,4,10,.86)';for(let j=0;j<x.fh;j++)for(let i=0;i<x.fw;i++)if(x.fog[j*x.fw+i]!=='1')g.fillRect(i,j,1,1)}}
/* rest camp (TUM 22 Dec 2026): flying through it heals on the spot, no button and no "pick 1" screen. Same amount as before (30% of max HP, O₂ +15), once per camp.
   At full HP the camp is kept for later. It still counts as a visited place (x.n), so foe strength grows exactly as before */
const exCampHp=run=>Math.max(1,Math.round((run.max||6)*.3));
function exCamp(o,x,run,wd,v){if(run.hp>=run.max){if(EXST.cpf!==o.id){EXST.cpf=o.id;exPop(wd,x.p[0],x.p[1]-170,TX('เลือดเต็มแล้ว'),'#fff3d6')}return}
 const h0=run.hp;o.done=1;x.n++;run.o2=Math.min(run.o2max||100,run.o2+15);run.hp=Math.min(run.max,run.hp+exCampHp(run));EXNEAR=-2;try{SFX.heal()}catch(e){}exPop(wd,x.p[0],x.p[1]-170/* above the hero's head and the ▼ marker */,`❤ HP +${run.hp-h0} · O₂ +15`,'#4dff9a');
 v.querySelectorAll(`[data-o="${o.id}"]`).forEach(el=>el.classList.add('done'))}
function exPop(wd,x,y,t,c){const d=document.createElement('b');d.className='ex-pop';d.style.cssText=`left:${x}px;top:${y}px;color:${c}`;d.textContent=t;wd.appendChild(d);setTimeout(()=>d.remove(),1100)}
function exBreak(o){const run=S.run,x=run.ex;o.done=1;x.weak=1;try{SFX.brk?SFX.brk():JRS.warp()}catch(e){}try{bigText(TX(exNm('coreOff'))+'! ✦','gold',TX(exNm('bs'))+' '+TX('ยิงลำแสงไม่ได้ในไฟต์บอส'))}catch(e){}render()}
/* touch an enemy / press a button: start the room the old enterNode would have built, in this place's scene */
function exEnter(o){const run=S.run,x=run.ex,pl=PLANETS[run.pi];if(EXBUSY)return;if(o.t==='boss'&&exLock(x)){try{SFX.deny&&SFX.deny();bigText('🔒 '+TX('ประตูถูกผนึก'),'red',TX('ชนะผู้ถือผนึกให้ครบ 3 ตัวก่อน'))}catch(e){}return}EXBUSY=1;EXP=null;for(const k in EXK)EXK[k]=0;
 if(o.t==='rift'){o.done=1;const opts=[{n:{t:'rift',bg:exWx().bg.rift,nm:'ทางลัด'}}];
  jrFly(null,{opts,dur:15+Math.round(Math.random()*5),done:(g,st)=>{x.p=o.to.slice();exReveal(x);EXBUSY=0;S.msg=null;render();try{bigText('⇪ '+TX('บินลัดสำเร็จ!'),'gold',`O₂ +${(st.o2|0)+(st.hits?0:4)}`)}catch(e){}}});return}
 o.done=1;x.n++;run.room=Math.min(9,x.n-1);S.msg=null;S.rescued=null;S.armDrop=null;run.jbg=o.bg||null;run.exl=o.id;try{JRS.warp()}catch(e){}
 const mob=exMob(o)||undefined,foe=['fight','elite','gate','boss'].includes(o.t),cut=foe&&o.t!=='boss'?x.cut:'';x.cut='';const go=()=>{if(o.t==='fight')enterRoom('fight',{mob});else if(o.t==='elite')enterRoom('elite',{mob});else if(o.t==='gate')enterRoom('fight',{lim:35,gate:1,mob});
  else if(o.t==='crew')enterRoom('ghost',{face:o.face,name:TX('ลูกเรือถูกควบคุม · ')+CARDS[o.face].n,crew:1});
  else if(o.t==='boss'){run.room=9;enterRoom('boss',{face:pl.boss,name:TX(pl.bn),pre:pl.pre})}};
 if(foe||o.t==='crew')exJoin(o,x,cut,go);else setTimeout(()=>{EXBUSY=0;go()},280)}
/* fire walls (TUM 18 Dec 10:21: like the fire that burns foes in the fight): the same flame sprites as burning foes / burning Trial cells (bdSpr().fire),
   tongues rising along the whole wall; when the wall opens the fire dies down to embers */
const EXFW=[];
function exFireWalls(x,W,dt,now){if((W.th||'fire')!=='fire')return exThWalls(x,W,dt,now);const L=W.walls||[];if(!L.length||typeof bdSpr!=='function')return;const SP=bdSpr().fire,lo=typeof LOWG==='function'&&LOWG(),T=now/1000;
 L.forEach((wy,i)=>{const cv=document.querySelector(`.ex-wall[data-w="${i}"] .ex-fire`);if(!cv)return;const g=cv.getContext('2d'),st=EXFW[i]&&EXFW[i].ex===x?EXFW[i]:(EXFW[i]={ex:x,bp:[],acc:0,pw:exWallOpen(x,i)?0:1}),B=210,ww=cv.width;
  const tg=exWallOpen(x,i)?0:1;st.pw+=(tg-st.pw)*Math.min(1,dt*(tg?3:.9));g.clearRect(0,0,ww,cv.height);
  /* base glow */g.globalCompositeOperation='lighter';g.globalAlpha=.55*st.pw;for(let xs=0;xs<ww;xs+=110)g.drawImage(SP.cool,xs-80,B-55,190,100);
  st.acc+=dt*(lo?150:300)*(.04+st.pw);const bp=st.bp;
  while(st.acc>=1&&bp.length<(lo?220:460)){st.acc--;const cx=Math.random()*ww,cy=B+(Math.random()-.5)*16,q=Math.random(),k=.35+.75*st.pw;
   if(q<.74)bp.push({k:0,x:cx,y:cy,vx:(Math.random()-.5)*30,vy:-(120+110*Math.random())*k,t:0,l:.5+.4*Math.random(),r:(16+16*Math.random())*k,ph:Math.random()*6});
   else if(q<.9)bp.push({k:1,x:cx,y:cy,vx:(Math.random()-.5)*80,vy:-(160+160*Math.random()),t:0,l:.8+.8*Math.random(),r:2+2*Math.random(),ph:Math.random()*6});
   else bp.push({k:2,x:cx,y:cy-60*k,vx:(Math.random()-.5)*24,vy:-(50+40*Math.random()),t:0,l:1.2+.6*Math.random(),r:(24+16*Math.random())*k,ph:0})}
  g.globalCompositeOperation='source-over';for(const p of bp)if(p.k===2){const a=p.t/p.l,r=p.r*(1+1.6*a);g.globalAlpha=.45*(1-a)*Math.min(1,a*5);g.drawImage(SP.smk,p.x-r,p.y-r,2*r,2*r)}
  g.globalCompositeOperation='lighter';
  for(let j=bp.length-1;j>=0;j--){const p=bp[j];p.t+=dt;if(p.t>=p.l||p.y<-20){bp.splice(j,1);continue}const a=p.t/p.l;p.x+=(p.vx+Math.sin(T*9+p.ph)*40*(p.k?1:.6))*dt;p.y+=p.vy*dt;p.vy*=p.k===1?.995:.985;if(p.k===2)continue;
   if(p.k===1){g.globalAlpha=(1-a)*(.6+.4*Math.sin(T*40+p.ph));g.fillStyle=a<.4?SP.sp[0]:SP.sp[1];g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();continue}
   const gw=p.r*(a<.2?.6+2*a:1-.7*(a-.2)/.8),gh=gw*(2.6+2.2*a),sw=Math.sin(T*9+p.ph)*.25+p.vx/240;g.globalAlpha=.85*(a<.1?a/.1:1)*Math.pow(1-a,1.25);g.save();g.translate(p.x,p.y);g.rotate(sw);g.drawImage(a<.4?SP.th:SP.tc,-gw,-gh*.82,2*gw,gh);g.restore()}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'})}
/* encounter card (TUM 18 Dec 10:16): freeze + zoom into the foe, two gradient blade wipes cross the screen, foe card slams in with the encounter word. No radial rays.
   It is the cover for plain encounters (boss, seal keepers, crew, a foe that had not noticed us) and the stand-in for a first strike / ambush while the ink
   pictures are not loaded. exJoin (39y-join.js) takes it off once the fight under it is ready. */
function exTrans(o,x,cut){const F=document.getElementById('exf'),me=document.getElementById('exme');
 try{if(F&&me){const r=F.getBoundingClientRect(),el=F.querySelector(`.ex-o[data-o="${o.id}"]`),b=(el||me).getBoundingClientRect();F.style.transformOrigin=`${b.left+b.width/2-r.left}px ${b.top+b.height/2-r.top}px`;F.classList.add('ex-zoom')}}catch(e){}
 const boss=o.t==='boss',word=cut==='fs'?'โจมตีก่อน!':cut?'โดนซุ่ม!':boss?'บอส!':o.t==='crew'?'ช่วยลูกเรือ!':o.rm?'บอสย่อย!':o.seal?'ผู้ถือผนึก!':o.t==='elite'?'หัวหน้า!':'ต่อสู้!',img=boss?exBossImg():exImg(o),nm=cut==='fs'?'ศัตรู HP −20%':cut?(x.ambHp?'HP −1':'รอดหวุดหวิด!'):boss?exNm('bs'):o.nm||'';
 const d=document.createElement('div');d.className=`ex-tr${boss?' boss':cut==='fs'?' fs':''}`;d.innerHTML=`<i class="fl"></i><i class="bl b1"></i><i class="bl b2"></i><i class="sp"></i><div class="cd"><img src="${img}" alt=""><div><b>${E(TX(word))}</b><small>${E(TX(nm))}</small></div></div><i class="cv"></i>`;document.body.appendChild(d);
 try{SFX.sword&&SFX.sword();setTimeout(()=>{try{SFX.boom&&SFX.boom()}catch(e){}},380)}catch(e){}return d}
/* touch prompts: a device whose main input is touch, until a mouse / trackpad is really used on it (iPad with a trackpad, TUM 26 Dec). The fight frame reads and sets the same flag */
let INPM=0;function inpMouse(){return INPM}function inpSet(m){INPM=m?1:0}
if(typeof window!=='undefined'&&window.addEventListener)for(const k of['pointerdown','pointermove'])window.addEventListener(k,e=>{if(e.pointerType==='mouse')INPM=1;else if(e.pointerType==='touch')INPM=0},{capture:true,passive:true});
const exTouch=()=>matchMedia('(pointer:coarse)').matches&&!INPM,exPhoneUI=()=>innerWidth<innerHeight*1.05||exTouch();
/* boss frame: weak point broken = no beam */
{const h0=hFrame;hFrame=function(q,done){try{const run=S.run;if(run&&run.ex&&run.ex.weak&&S.f&&S.f.type==='boss')q.set('weak','beam');if(run&&run.ex&&run.ex.fs){q.set('fs','1');run.ex.fs=0}if(run&&run.ex&&S.f&&S.f.type==='boss'&&exBw(run.ex))q.set('bw',exBw(run.ex));
 /* the Red Machine fight: its own parts, HP and moves; the rules page shows in full the first time */const ro=run&&run.ex&&S.f&&S.f.type==='elite'&&run.ex.o[run.exl];if(ro&&ro.rm){const C=exRmC();q.set(C.q,'1');q.delete('wav');q.delete('hp');q.set('nm',C.nm);if(P[C.rl])q.set('ei','s');else{q.delete('ei');P[C.rl]=C.k==='red'?2/* 1 = met before 24 Dec 2026, see 39z-spare.js */:1;saveP();if(typeof HJ!=='undefined')HJ.auto=0/* PR 275's self-starting fights: not this first meeting, its rules are new */}if(S.f.foe)S.f.foe.name=TX(C.nm)}}catch(e){}return h0.apply(this,arguments)}}
/* actions + input */
{const a0=act;act=function(a,b){if(a==='exgo'&&S.run&&exOn(S.run)){const o=S.run.ex.o[+b.o];if(o&&!o.done)exEnter(o);return}return a0.apply(this,arguments)}}
if(typeof document!=='undefined'&&document.addEventListener){
 const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d'};
 const live=()=>S.screen==='cmap'&&S.run&&exOn(S.run)&&!!document.getElementById('exv')&&!JF&&!S.paused;
 addEventListener('keydown',e=>{if(!live())return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;const k=KM[e.code];if(k){EXK[k]=1;e.preventDefault();return}
  if(e.code==='Space'&&!e.repeat){e.preventDefault();const x=S.run.ex,o=EXNEAR>=0?x.o[EXNEAR]:null;if(o&&!o.done&&['boss','rift','crew'].includes(o.t)&&!(o.t==='boss'&&exLock(x)))return exEnter(o);if(EXD.cd<=0){EXD.t=.25;EXD.cd=.9;try{JRS.dash()}catch(e){}}}});
 addEventListener('keyup',e=>{const k=KM[e.code];if(k)EXK[k]=0});addEventListener('blur',()=>{for(const k in EXK)EXK[k]=0;EXP=null});
 document.addEventListener('pointerdown',e=>{if(!live())return;if(e.target.closest&&e.target.closest('#exslb,.ex-dkslb')){e.preventDefault();exSlash();return}const f=document.getElementById('exf');/* tablet: the HUD column is part of the right half too (TUM 26 Dec: taps there did nothing) */if(e.pointerType==='touch'&&f&&!f.contains(e.target)&&e.clientX>innerWidth/2&&e.target.closest&&e.target.closest('#exv')&&!e.target.closest('button,a,.ex-ps')){e.preventDefault();exSlash();return}if(!f||!f.contains(e.target)||e.target.closest('button,.ex-ps,.ex-ptop'))return;
  const ph=innerWidth<innerHeight*1.05||e.pointerType==='touch';if(e.pointerType!=='mouse'){const r=f.getBoundingClientRect();if(e.clientX>r.left+r.width/2){exSlash();return}}EXP={id:e.pointerId,stick:ph,t0:performance.now(),sx:e.clientX,sy:e.clientY,cx:e.clientX,cy:e.clientY,dx:0,dy:0};const s=document.getElementById('exstick');if(s&&ph){s.classList.add('on');s.style.left=(e.clientX-48)+'px';s.style.top=(e.clientY-48)+'px'}});
 document.addEventListener('pointermove',e=>{if(!EXP||e.pointerId!==EXP.id)return;EXP.cx=e.clientX;EXP.cy=e.clientY;if(EXP.stick){const dx=e.clientX-EXP.sx,dy=e.clientY-EXP.sy,d=Math.hypot(dx,dy);EXP.dx=d>8?dx/Math.max(d,44):0;EXP.dy=d>8?dy/Math.max(d,44):0;const k=document.querySelector('#exstick i');if(k){const m=Math.min(30,d);k.style.transform=`translate(${d?dx/d*m:0}px,${d?dy/d*m:0}px)`}}});
 const up=e=>{if(!EXP||e.pointerId!==EXP.id)return;const qk=!EXP.stick&&performance.now()-EXP.t0<220&&Math.hypot(e.clientX-EXP.sx,e.clientY-EXP.sy)<14;EXP=null;if(qk)exSlash();const s=document.getElementById('exstick');if(s){s.classList.remove('on');s.style.left='';s.style.top='';const k=s.querySelector('i');if(k)k.style.transform=''}};
 document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);requestAnimationFrame(exFrame)}
/* ---------------- planets 2-4 (TUM 19 Dec 2026 "ทำทั้ง 3 ดาว") ---------------- */
/* named places per planet (same shape as JR_PL.ignis in 39w-journey.js; scenes = art/bg/fight/<key>.webp) */
Object.assign(JR_PL,{
 zephyra:{bg0:'wind_canyon',
  fight:[['หมู่บ้านกังหัน','wind_village'],['สะพานเชือก','wind_village'],['ทุ่งหญ้าลมแรง','wind_village'],['ลานธงมนตร์','wind_village'],['หุบเขาลม','wind_canyon'],['ซุ้มหินโค้ง','wind_canyon'],['ผาลมหวน','wind_canyon'],['เกาะลอยฟ้า','wind_towers'],['เสาลมคู่','wind_towers'],['ซากวิหารลม','wind_towers']],
  elite:[['โรงประกอบโดรน','wind_towers'],['ค่ายนักรบเผ่าลม','wind_village'],['ด่านหอลม','wind_towers']],
  gate:[['วิหารนาฬิกาลม','wind_towers'],['แท่นพายุหมุน','wind_canyon']],
  crew:[['กรงบนหน้าผา','wind_canyon'],['ยานชูชีพตก','wind_village']],
  rest:[['ถ้ำหลบลม','wind_canyon'],['บ้านพักชาวเผ่า','wind_village']],
  boss:[['หอกังหันเทมเพสต์','wind_towers']]},
 voltis:{bg0:'thunder_plain',
  fight:[['เมืองนีออนร้าง','thunder_city'],['ถนนสายเคเบิล','thunder_city'],['จานเรดาร์ยักษ์','thunder_city'],['สถานีไฟฟ้าย่อย','thunder_city'],['ทุ่งผลึกม่วง','thunder_plain'],['หินลอยประจุ','thunder_plain'],['ลานแสงเหนือ','thunder_plain'],['หุบผลึก','thunder_plain'],['ป่าเสาเทสลา','thunder_spires'],['ลานสายฟ้า','thunder_spires']],
  elite:[['ห้องควบคุมกลาง','thunder_city'],['ป้อมเสาฟ้า','thunder_spires'],['ฐานทัพโดรน','thunder_city']],
  gate:[['หอนาฬิกาประจุ','thunder_spires'],['วงผลึกเวลา','thunder_plain']],
  crew:[['ห้องแล็บลับ','thunder_city'],['ยานชูชีพตก','thunder_plain']],
  rest:[['บังเกอร์ฉุกเฉิน','thunder_city'],['ถ้ำผลึกเงียบ','thunder_plain']],
  boss:[['หอส่งไฟฟ้า','thunder_spires']]},
 terra:{bg0:'earth_chasm',
  fight:[['หุบเหวแผ่นดินเลื่อน','earth_chasm'],['ผาหินเอียง','earth_chasm'],['ลานหินไหว','earth_chasm'],['ทางเดินเจ้าสาว','earth_chasm'],['ป่าหินมอส','earth_jungle'],['น้ำตกเกาะลอย','earth_jungle'],['รากไม้ยักษ์','earth_jungle'],['ชายฝั่งเปลือกหอย','earth_coast'],['แอ่งผลึกอำพัน','earth_coast'],['เสาหินทะเล','earth_coast']],
  elite:[['ค่ายทหารปู','earth_coast'],['ด่านก้ามเหล็ก','earth_chasm'],['ประตูรังปู','earth_jungle']],
  gate:[['ซากวิหารหิน','earth_jungle'],['นาฬิกาแดดหิน','earth_coast']],
  crew:[['กรงเจ้าสาว','earth_jungle'],['ยานชูชีพตก','earth_chasm']],
  rest:[['ถ้ำหลังน้ำตก','earth_jungle'],['แอ่งน้ำอุ่น','earth_coast']],
  boss:[['รังราชาปู','earth_chasm']]}});
/* zone walls for the other planets, drawn on the same canvas as the fire wall (base line y=210 of a 260 px strip). Never one flat colour:
   every stroke/fill is a gradient or layered glow (TUM 17 Dec rule). When the wall opens its power (pw) fades to a faint trace. */
const EXTW=[];
function exThWalls(x,W,dt,now){const L=W.walls||[],lo=typeof LOWG==='function'&&LOWG(),T=now/1000;
 L.forEach((wy,i)=>{const cv=document.querySelector(`.ex-wall[data-w="${i}"] .ex-fire`);if(!cv)return;const g=cv.getContext('2d'),ww=cv.width,B=210,st=EXTW[i]&&EXTW[i].ex===x?EXTW[i]:(EXTW[i]={ex:x,p:[],acc:0,pw:exWallOpen(x,i)?0:1,arc:null,at:0});/* fresh per run: wind/volt/rock particles have different fields (a Zephyra leaf on Voltis = NaN gradient error every frame) */
  const tg=exWallOpen(x,i)?0:1;st.pw+=(tg-st.pw)*Math.min(1,dt*(tg?3:.9));g.clearRect(0,0,ww,cv.height);if(st.pw<.02&&!st.p.length)return;const pw=st.pw;
  if(W.th==='wind'){/* storm wall: layered wind ribbons sweeping sideways + leaves */
   g.globalCompositeOperation='lighter';const n=lo?4:7;
   for(let k=0;k<n;k++){const y0=B-20-k*24,amp=10+k*3,ph=T*(1.6+k*.23)+k*1.7,gr=g.createLinearGradient(0,0,ww,0);
    gr.addColorStop(0,'rgba(120,230,255,0)');gr.addColorStop(.2,`rgba(150,240,255,${.35*pw})`);gr.addColorStop(.5,`rgba(240,255,255,${.7*pw})`);gr.addColorStop(.8,`rgba(110,220,210,${.35*pw})`);gr.addColorStop(1,'rgba(120,230,255,0)');
    for(const [lw,a] of [[14,.25],[6,.55],[2,1]]){g.globalAlpha=a;g.strokeStyle=gr;g.lineWidth=lw*(1-k*.06);g.beginPath();for(let xs=-20;xs<=ww+20;xs+=24){const yy=y0+Math.sin(xs*.012+ph)*amp+Math.sin(xs*.031-ph*1.3)*amp*.4;xs<0?g.moveTo(xs,yy):g.lineTo(xs,yy)}g.stroke()}}
   st.acc+=dt*(lo?14:30)*pw;while(st.acc>=1&&st.p.length<(lo?30:70)){st.acc--;{const d=Math.random()<.5?1:-1;st.p.push({x:d>0?-10:ww+10,y:B-10-Math.random()*170,v:d*(260+Math.random()*220),t:0,l:6,r:Math.random()*6,s:4+Math.random()*4})}}
   g.globalCompositeOperation='source-over';for(let j=st.p.length-1;j>=0;j--){const p=st.p[j];p.t+=dt;p.x+=p.v*dt;if(p.x<-20&&p.v<0||p.x>ww+20&&p.v>0||p.t>p.l){st.p.splice(j,1);continue}p.y+=Math.sin(T*6+p.r)*40*dt;
    g.save();g.translate(p.x,p.y);g.rotate(T*5+p.r);g.globalAlpha=.85*pw;const lg=g.createLinearGradient(-p.s,0,p.s,0);lg.addColorStop(0,'#2f9a6a');lg.addColorStop(.5,'#b8f5a0');lg.addColorStop(1,'#3fbf8a');g.fillStyle=lg;g.beginPath();g.ellipse(0,0,p.s,p.s*.45,0,0,7);g.fill();g.restore()}}
  else if(W.th==='volt'){/* lightning fence: pylons along the line, live arcs between them (purple glow > pink > white-yellow core) */
   const sp=180,np=Math.floor(ww/sp)+1;
   for(let k=0;k<np;k++){const px=k*sp+sp/2;if(px>ww)break;const gr=g.createLinearGradient(px,B-70,px,B+10);gr.addColorStop(0,'#cbb8ff');gr.addColorStop(.5,'#5a3a9a');gr.addColorStop(1,'#1a1030');g.globalAlpha=1;g.fillStyle=gr;g.fillRect(px-6,B-70,12,80);
    const rg=g.createRadialGradient(px,B-74,1,px,B-74,22);rg.addColorStop(0,`rgba(255,250,200,${pw})`);rg.addColorStop(.4,`rgba(200,120,255,${.7*pw})`);rg.addColorStop(1,'rgba(120,60,255,0)');g.fillStyle=rg;g.beginPath();g.arc(px,B-74,22,0,7);g.fill()}
   st.at-=dt;if(st.at<=0||!st.arc){st.at=.07;st.arc=[];for(let k=0;k<np-1;k++){const a=k*sp+sp/2,b=a+sp;if(b>ww)break;for(let m=0;m<(lo?1:2);m++){const pts=[];for(let q=0;q<=8;q++)pts.push([a+(b-a)*q/8,B-74+(q&&q<8?(Math.random()-.5)*46:0)+Math.sin(q/8*Math.PI)*18*(m?-1:1)]);st.arc.push(pts)}}}
   g.globalCompositeOperation='lighter';if(pw>.05)for(const pts of st.arc)for(const [lw,c] of [[12,`rgba(120,50,255,${.28*pw})`],[5,`rgba(230,110,255,${.6*pw})`],[1.8,`rgba(255,250,210,${pw})`]]){g.globalAlpha=1;g.strokeStyle=c;g.lineWidth=lw;g.beginPath();pts.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
   st.acc+=dt*(lo?20:45)*pw;while(st.acc>=1&&st.p.length<(lo?40:90)){st.acc--;st.p.push({x:Math.random()*ww,y:B-74+(Math.random()-.5)*30,vx:(Math.random()-.5)*160,vy:-60-Math.random()*120,t:0,l:.4+Math.random()*.4})}
   for(let j=st.p.length-1;j>=0;j--){const p=st.p[j];p.t+=dt;if(p.t>p.l){st.p.splice(j,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=300*dt;const a=1-p.t/p.l,rg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,6);rg.addColorStop(0,`rgba(255,255,220,${a})`);rg.addColorStop(.5,`rgba(220,140,255,${.6*a})`);rg.addColorStop(1,'rgba(140,80,255,0)');g.fillStyle=rg;g.fillRect(p.x-6,p.y-6,12,12)}
   g.globalCompositeOperation='source-over'}
  else if(W.th==='rock'){/* rockfall curtain: boulders keep dropping onto the line and burst into dust */
   st.acc+=dt*(lo?9:18)*pw;while(st.acc>=1&&st.p.length<(lo?50:110)){st.acc--;const r=12+Math.random()*18,pts=[];for(let q=0;q<7;q++){const an=q/7*6.283;pts.push([Math.cos(an)*r*(.7+Math.random()*.4),Math.sin(an)*r*(.7+Math.random()*.4)])}st.p.push({k:0,x:Math.random()*ww,y:-30,vy:120+Math.random()*140,r,pts,rot:Math.random()*6,vr:(Math.random()-.5)*4})}
   const dg=g.createLinearGradient(0,B-60,0,B+30);dg.addColorStop(0,'rgba(200,160,90,0)');dg.addColorStop(.5,`rgba(190,150,90,${.45*pw})`);dg.addColorStop(1,`rgba(120,90,50,${.6*pw})`);g.fillStyle=dg;g.fillRect(0,B-60,ww,90);
   for(let j=st.p.length-1;j>=0;j--){const p=st.p[j];p.t=(p.t||0)+dt;if(p.k===0){p.vy+=900*dt;p.y+=p.vy*dt;p.rot+=p.vr*dt;if(p.y>=B-p.r*.4){st.p.splice(j,1);for(let q=0;q<(lo?3:6);q++)st.p.push({k:1,x:p.x+(Math.random()-.5)*p.r,y:B-6,vx:(Math.random()-.5)*120,vy:-40-Math.random()*60,t:0,l:.7+Math.random()*.5,r:12+Math.random()*16});continue}
     g.save();g.translate(p.x,p.y);g.rotate(p.rot);const rg=g.createLinearGradient(-p.r,-p.r,p.r,p.r);rg.addColorStop(0,'#c9a56a');rg.addColorStop(.45,'#7a5a3a');rg.addColorStop(1,'#2e2014');g.fillStyle=rg;g.globalAlpha=1;g.beginPath();p.pts.forEach((q,k)=>k?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.closePath();g.fill();g.lineWidth=2.5;g.strokeStyle='rgba(20,12,6,.9)';g.stroke();g.restore()}
    else{if(p.t>p.l){st.p.splice(j,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy*=.96;const a=1-p.t/p.l,r=p.r*(1+p.t*1.4),rg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r);rg.addColorStop(0,`rgba(225,195,140,${.55*a})`);rg.addColorStop(.6,`rgba(170,130,80,${.3*a})`);rg.addColorStop(1,'rgba(120,90,50,0)');g.fillStyle=rg;g.beginPath();g.arc(p.x,p.y,r,0,7);g.fill()}}}
  g.globalAlpha=1;g.globalCompositeOperation='source-over'})}
/* planet hazard on the explore map (mirrors the planet's fight move, 01-gdd "ท่าประจำดาว"). Never during the 2.5 s grace after landing / a fight.
   gust  (Zephyra): arrows warn 1.2 s, then the wind pushes No.37 sideways for 1.8 s (a SPACE dash is not pushed). Every 8 s.
   bolt  (Voltis):  a purple target follows you 1.5 s, holds 0.5 s, then lightning strikes (radius 88): O₂ −6. Every 7 s.
   rock  (Terra):   3 shadows (one under you) grow 1.3 s, then rocks land (radius 72): O₂ −6. Every 6.5 s.
   The first warning on a planet also shows a big banner that says what to do. */
const EXHZ={root:0},EXHZ_DEF={gust:{every:8,ti:'💨 ลมกระโชก!',sub:'ลมจะผลักไปด้านข้าง · บินสวนลม หรือกด SPACE พุ่งฝ่าลม',goal:'ลมกระโชก ผลักตัวไปด้านข้าง (พุ่งฝ่าได้)',nv:'ลมกระโชกมาแล้ว! บินสวนลมไว้ค่ะ'},
 bolt:{every:7,ti:'⚡ สายฟ้าล็อกเป้า!',sub:'วงม่วงตามตัวเรา หยุดแล้วฟ้าผ่า · บินออกจากวง ไม่งั้น O₂ −6',goal:'สายฟ้าล็อกเป้า หลบออกจากวงม่วง (โดน O₂ −6)',nv:'วงม่วงล็อกเราอยู่! บินออกก่อนฟ้าผ่าค่ะ'},
 rock:{every:6.5,ti:'🪨 หินถล่ม!',sub:'เงาดำบนพื้น = หินกำลังตก · บินออกจากเงา ไม่งั้น O₂ −6',goal:'หินถล่ม หลบออกจากเงาบนพื้น (โดน O₂ −6)',nv:'เงาหินอยู่ใต้ตัว! บินหนีเร็วค่ะ'}};
const exHzK=W=>W&&W.hz||(W&&W.th==='volt'?'bolt':W&&W.th==='rock'?'rock':null);
function exHzGoal(){const k=exHzK(exWx());return k?`<div class="ex-hzg">⚠ <span>${TX('ภัยดาว:')} <em>${TX(EXHZ_DEF[k].goal)}</em></span></div>`:''}
function exHzNova(x){const h=x.hz;if(!h||h.ph==='idle')return null;const k=exHzK(exWx());return k?['worried',EXHZ_DEF[k].nv]:null}
function exHz(x,W,run,dt,now,wd,v){const k=exHzK(W),cv=document.getElementById('exhz');if(!k||!cv)return;const D=EXHZ_DEF[k],T=now/1000;
 if(EXHZ.root){EXHZ.root=0;x.hz={ph:'idle',t:+EX_Q.get('exhz')||Math.max(4.5,D.every*.7)}/* ?exhz=N: first hazard after N s (testing) */;EXHZ.dirty=1}const h=x.hz||(x.hz={ph:'idle',t:D.every});
 if(dt>0){h.t-=dt;
  if(h.ph==='idle'){if(h.t<=0&&!(x.gr>0)){h.ph='warn';h.e=0;if(k==='gust'){h.dir=Math.random()<.5?-1:1;h.t=1.2}else if(k==='bolt'){h.t=1.5;h.x=x.p[0];h.y=x.p[1]}else{h.t=1.3;const a=Math.random()*6.283,sp=[[x.p[0],x.p[1]],[x.p[0]+Math.cos(a)*170,x.p[1]+Math.sin(a)*130],[x.p[0]-Math.cos(a)*150,x.p[1]-Math.sin(a)*140]];h.sp=sp.map(p=>({x:Math.max(40,Math.min(W.w-40,p[0])),y:Math.max(60,Math.min(W.h-40,p[1]))}))}
    try{JRS.near?JRS.near():SFX.deny&&SFX.deny()}catch(e){}if(!(x.hzs||0)){x.hzs=1;try{bigText(TX(D.ti),'red',TX(D.sub))}catch(e){}}}}
  else if(k==='gust'){if(h.ph==='warn'&&h.t<=0){h.ph='act';h.t=1.8;try{JRS.dash()}catch(e){}}else if(h.ph==='act'){if(EXD.t<=0)x.p[0]=Math.max(40,Math.min(W.w-40,x.p[0]+h.dir*EX_SP*.75*dt));if(h.t<=0){h.ph='idle';h.t=D.every}}}
  else if(k==='bolt'){if(h.ph==='warn'){const f=Math.min(1,dt*5);h.x+=(x.p[0]-h.x)*f;h.y+=(x.p[1]-h.y)*f;if(h.t<=0){h.ph='lock';h.t=.5}}else if(h.ph==='lock'&&h.t<=0){h.ph='act';h.t=.35;exHzHit(x,run,wd,Math.hypot(x.p[0]-h.x,x.p[1]-h.y)<88,h.x,h.y)}else if(h.ph==='act'&&h.t<=0){h.ph='idle';h.t=D.every}}
  else{if(h.ph==='warn'&&h.t<=0){h.ph='act';h.t=.5;exHzHit(x,run,wd,h.sp.some(p=>Math.hypot(x.p[0]-p.x,x.p[1]-p.y)<72),x.p[0],x.p[1])}else if(h.ph==='act'&&h.t<=0){h.ph='idle';h.t=D.every}}}
 /* gust overlay lives in the field (screen space) */const gu=document.getElementById('exgust');if(gu){const on=k==='gust'&&h.ph!=='idle';gu.className=`ex-gust${on?' on '+h.ph+(h.dir<0?' l':' r'):''}`}
 if(k==='gust')return;
 if(h.ph==='idle'){if(EXHZ.dirty){cv.getContext('2d').clearRect(0,0,cv.width,cv.height);EXHZ.dirty=0}return}
 EXHZ.dirty=1;const g=cv.getContext('2d');g.clearRect(0,0,cv.width,cv.height);g.globalCompositeOperation='source-over';
 if(k==='bolt'){const lock=h.ph==='lock',bl=lock?(Math.sin(T*40)>0?1:.55):1,r=88;
  if(h.ph!=='act'){const rg=g.createRadialGradient(h.x,h.y,r*.2,h.x,h.y,r);rg.addColorStop(0,`rgba(255,240,160,${.18*bl})`);rg.addColorStop(.7,`rgba(170,80,255,${.28*bl})`);rg.addColorStop(1,'rgba(120,40,255,0)');g.fillStyle=rg;g.beginPath();g.arc(h.x,h.y,r,0,7);g.fill();
   for(const [lw,c] of [[10,`rgba(130,60,255,${.35*bl})`],[4,`rgba(225,120,255,${.8*bl})`],[1.5,`rgba(255,250,210,${bl})`]]){g.strokeStyle=c;g.lineWidth=lw;g.setLineDash([22,12]);g.lineDashOffset=-T*60;g.beginPath();g.arc(h.x,h.y,r-4,0,7);g.stroke()}g.setLineDash([]);
   const cr=g.createLinearGradient(h.x-30,h.y,h.x+30,h.y);cr.addColorStop(0,'rgba(220,130,255,0)');cr.addColorStop(.5,`rgba(255,245,200,${bl})`);cr.addColorStop(1,'rgba(220,130,255,0)');g.strokeStyle=cr;g.lineWidth=3;g.beginPath();g.moveTo(h.x-30,h.y);g.lineTo(h.x+30,h.y);g.moveTo(h.x,h.y-30);g.lineTo(h.x,h.y+30);g.stroke()}
  else{const a=Math.max(0,h.t/.35);if(!h.pts||Math.random()<.5){h.pts=[];for(let q=0;q<=10;q++)h.pts.push([h.x+(q&&q<10?(Math.random()-.5)*70:0),h.y-560+56*q])}g.globalCompositeOperation='lighter';
   for(const [lw,c] of [[26,`rgba(120,50,255,${.3*a})`],[10,`rgba(230,120,255,${.7*a})`],[3.5,`rgba(255,252,220,${a})`]]){g.strokeStyle=c;g.lineWidth=lw;g.beginPath();h.pts.forEach((q,j)=>j?g.lineTo(q[0],q[1]):g.moveTo(q[0],q[1]));g.stroke()}
   const rg=g.createRadialGradient(h.x,h.y,0,h.x,h.y,130*(1.2-a*.4));rg.addColorStop(0,`rgba(255,250,220,${.9*a})`);rg.addColorStop(.4,`rgba(210,120,255,${.5*a})`);rg.addColorStop(1,'rgba(120,50,255,0)');g.fillStyle=rg;g.beginPath();g.arc(h.x,h.y,130,0,7);g.fill();g.globalCompositeOperation='source-over'}}
 else{/* rock */const r=72;for(const p of h.sp){if(h.ph==='warn'){const f=1-h.t/1.3,rg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,r*(.6+.4*f));rg.addColorStop(0,`rgba(20,10,4,${.65+.25*f})`);rg.addColorStop(.75,`rgba(40,22,10,${.4*f+.2})`);rg.addColorStop(1,'rgba(40,22,10,0)');g.fillStyle=rg;g.beginPath();g.ellipse(p.x,p.y,r*(.6+.4*f),r*(.45+.3*f),0,0,7);g.fill();
    const ring=g.createLinearGradient(p.x-r,p.y,p.x+r,p.y);ring.addColorStop(0,'rgba(255,170,80,.1)');ring.addColorStop(.5,`rgba(255,220,140,${.5+.4*Math.sin(T*18)})`);ring.addColorStop(1,'rgba(255,140,60,.1)');g.strokeStyle=ring;g.lineWidth=5;g.beginPath();g.ellipse(p.x,p.y,r,r*.75,0,0,7);g.stroke();
    /* the rock itself drops in during the last 0.45 s */if(h.t<.45){const d=h.t/.45,ry=p.y-d*420,rr=30+12*(1-d),gr=g.createLinearGradient(p.x-rr,ry-rr,p.x+rr,ry+rr);gr.addColorStop(0,'#d8b47a');gr.addColorStop(.5,'#7a5a3a');gr.addColorStop(1,'#2a1c10');g.fillStyle=gr;g.beginPath();for(let q=0;q<8;q++){const an=q/8*6.283,k2=.8+.2*Math.sin(q*2.3);q?g.lineTo(p.x+Math.cos(an)*rr*k2,ry+Math.sin(an)*rr*k2):g.moveTo(p.x+Math.cos(an)*rr*k2,ry+Math.sin(an)*rr*k2)}g.closePath();g.fill();g.lineWidth=3;g.strokeStyle='#140c06';g.stroke()}}
   else{const a=Math.max(0,h.t/.5),rr=r*(1.6-a*.6),rg=g.createRadialGradient(p.x,p.y,0,p.x,p.y,rr);rg.addColorStop(0,`rgba(235,205,150,${.7*a})`);rg.addColorStop(.6,`rgba(170,130,80,${.45*a})`);rg.addColorStop(1,'rgba(120,90,50,0)');g.fillStyle=rg;g.beginPath();g.arc(p.x,p.y,rr,0,7);g.fill()}}}}
function exHzHit(x,run,wd,hit,px,py){try{SFX.boom?SFX.boom():JRS.hit()}catch(e){}if(!hit){exPop(wd,px,py-80,TX('หลบได้!'),'#8ff0ff');return}
 run.o2=Math.max(0,run.o2-6);try{JRS.hit()}catch(e){}exPop(wd,x.p[0],x.p[1]-90,'O₂ −6','#ff6a5a');const me=document.getElementById('exme');if(me){me.classList.remove('hurt');void me.offsetWidth;me.classList.add('hurt')}}

/* ---------------- HD-2D light look (TUM 21 Dec 2026, look A: light only, no tilted floor) ----------------
   Ideas from the HD-2D world-builder notes: floor far away and right under the lens out of focus while every character stays sharp,
   haze thicker with distance in the planet's own fog colour, warm key light + dark vignette, floating particles (far small, near big soft),
   out-of-focus pieces of the planet right in front of the lens, a contact shadow under every actor.
   Cheap on phones: the blurred floor is a pre-blurred half-size map (art/maps/hd/<id>-blur.webp, tools/explore/make_hd.py) inside the
   world, clipped to the camera window by a static mask and moved with transforms only; no filter, no backdrop-filter, no blend modes,
   particles are transform/opacity keyframes. Off: ?hd=0 (sessionStorage drf-hd), html.low / window.LOW. */
const EXHD_TH={fire:'fire',wind:'wind',volt:'volt',rock:'rock'};
function exHdOn(){try{const q=new URLSearchParams(location.search).get('hd');if(q!=null)sessionStorage.setItem('drf-hd',q==='0'?'0':'1');if(sessionStorage.getItem('drf-hd')==='0')return false}catch(e){}
 if(window.LOW||document.documentElement.classList.contains('low'))return false;return true}
function exHdFloor(id,h){return exHdOn()?`<div class="ex-hdf" id="exhdf"><i style="height:${h}px;background-image:url(art/maps/hd/${id}-blur.webp)"></i></div>`:''}
function exHdLayers(id,W){if(!exHdOn())return'';const r=R(7331,3);let p='';
 for(let i=0;i<26;i++){const big=i<4;p+=`<i class="${big?'bk':''}" style="--x:${(r()*100).toFixed(1)}%;--y:${(big?(r()<.5?r()*18:80+r()*18):r()*100).toFixed(1)}%;--d:${(big?9+r()*6:5+r()*6).toFixed(1)}s;--l:${(-r()*12).toFixed(1)}s;--s:${(big?1:.5+r()*.8).toFixed(2)}"></i>`}
 return`<div class="ex-hd th-${EXHD_TH[W.th]||'fire'}" id="exhd"><b class="hz"></b><b class="gr"></b><span class="pt">${p}</span><img class="fg l" src="art/maps/hd/${id}-fg1.webp" alt=""><img class="fg r" src="art/maps/hd/${id}-fg2.webp" alt=""></div>`}
/* blurred floor follows the camera window; foreground pieces lag a little when the camera moves (near things move faster), then settle */
function exHdCam(cx,cy,sc,fh,dt){const f=document.getElementById('exhdf');if(!f)return;const H=fh/sc;
 if(EXST.hdH!==H){EXST.hdH=H;f.style.height=H+'px'}f.style.transform=`translateY(${cy/sc}px)`;f.firstChild.style.transform=`translateY(${-cy/sc}px)`;
 const g=document.getElementById('exhd');if(!g)return;const k=Math.min(1,(dt||.016)*6);
 if(EXST.hdcx!=null){EXST.hdx=((EXST.hdx||0)-(cx-EXST.hdcx)*.45)*(1-k);EXST.hdy=((EXST.hdy||0)-(cy-EXST.hdcy)*.45)*(1-k)}EXST.hdcx=cx;EXST.hdcy=cy;
 const X=Math.max(-60,Math.min(60,EXST.hdx||0)),Y=Math.max(-60,Math.min(60,EXST.hdy||0));const t=X.toFixed(1)+'px '+Y.toFixed(1)+'px';if(EXST.hdt!==t){EXST.hdt=t;g.querySelectorAll('.fg').forEach(n=>n.style.translate=t)}}
