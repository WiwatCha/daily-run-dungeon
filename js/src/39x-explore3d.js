/* 3D HD-2D EXPLORE TRIAL (TUM 21 Dec 2026, thread "Prototype 3D HD-2D explore on Ignis"). OFF by default.
   ?ex3d=1 turns it on for the tab (sessionStorage drf-ex3d), ?ex3d=0 off. Only Ignis for now (EX3W), never on html.low.
   The explore rules, numbers and DOM HUD stay exactly as in 39x-explore.js; this only swaps the painted map + DOM sprites for a Three.js scene
   (lib/ex3d.min.js, source tools/three/ex3d-src.js, loaded only when the switch is on):
   real height field from the map, 3D fortress / crystals / spires / rift portals / power crystal / chests, lava light + sun shadows,
   No.37 hovering with a real shadow, foes as standing 2D billboards, camera that leans with sideways flight.
   Slow device: under 30 fps for ~2.4 s (tfxMeter) = back to the 2D map on the spot, remembered (localStorage drf-3dslow).
   Hooks in 39x-explore.js: ex3Pick (mouse steer through the 3D camera) and ex3Tick (end of exFrame). exPop is wrapped so pops show on the 3D view. */
const EX3_ON=(()=>{try{if(window.LOW)return false;const q=new URLSearchParams(location.search).get('ex3d');if(q==='1'||q==='0')sessionStorage.setItem('drf-ex3d',q);
 /* TUM 21 Dec 22:24: 3D is the default on Ignis; ?ex3d=0 = old 2D (slow devices still fall back to 2D on their own) */
 return sessionStorage.getItem('drf-ex3d')!=='0'}catch(e){return false}})();
/* props stand where the painting had them (cut-outs measured for the 21 Dec HD-2D mockup: x/base y/size in map px) */
/* ?ex3t=0 = old painted ground (A/B compare for item 10) */
/* ?lava=1 = lava as living liquid (TUM 22 Dec trial, off by default); ?lava=dbg adds keys 1-6 + before/after slider */
const EX3_LAVA=(()=>{try{const q=new URLSearchParams(location.search).get('lava');if(q!==null)sessionStorage.setItem('drf-lava',q);return sessionStorage.getItem('drf-lava')||'1'}catch(e){return '1'}})();
/* ?ex3m=0 = old code-built fortress/rocks (item 8 compare) */
const EX3_MOD=!/[?&]ex3m=0/.test(location.search);
/* ?sl3=0 = old flat slash crescent (compare with the 3D cut, TUM 24 Dec) */
const EX3_SL3=!/[?&]sl3=0/.test(location.search);
const EX3_DET=!/[?&]ex3t=0/.test(location.search);
const EX3W={ignis:{ground:'art/maps/ignis3d/ground.webp',hlg:'art/maps/ignis3d/hlg.png',lavaDist:'art/maps/ignis3d/lavadist.png',models:{fortress:'art/models/ignis/fortress.glb',rock:'art/models/ignis/rock.glb',crystal_p:'art/models/ignis/crystal_p.glb',crystal_o:'art/models/ignis/crystal_o.glb',spire:'art/models/ignis/spire.glb',
  /* TUM 22 Dec picks (Poly Haven, CC0): rocks a-d mixed, ancient statue ruins, stone fire pit for the rest camp */
  rock_a:'art/models/ignis/rock_a.glb',rock_b:'art/models/ignis/rock_b.glb',rock_c:'art/models/ignis/rock_c.glb',rock_d:'art/models/ignis/rock_d.glb',ruin:'art/models/ignis/ruin_statue.glb',firepit:'art/models/ignis/camp_firepit.glb'},rock:'art/maps/ignis3d/rock.webp',lava:'art/maps/ignis3d/lava.webp',fortress:[540,240],
 props:[['spire',448,365,150],['spire',860,404,140],['spire',232,393,128],['spire',316,456,70],['spire',48,731,300],['spire',1025,679,160],
  ['crystal',997,948,300,'p'],['crystal',839,850,120,'o'],['crystal',897,813,70,'p'],['crystal',1035,1016,60,'p'],['crystal',1005,1144,95,'o'],['crystal',1053,1139,62,'o'],
  ['crystal',32,1448,250,'p'],['crystal',1008,1441,215,'p'],['crystal',88,1409,150,'o'],['crystal',146,1392,70,'p'],['crystal',78,1476,75,'o'],
  ['spire',1049,1816,250],['rock',950,1726,70],['rock',62,1917,200],['crystal',60,1700,90,'o'],['crystal',1040,1300,80,'p'],
  /* 22 Dec bigger map: extra rocks/crystals/spires on bare rock plates (picked off hlg.png: not lava, away from spots, bubbles and walls) */
  ['rock',47,307,88],['ruin',127,1801,150],['crystal',689,1003,107,'o'],['crystal',267,216,91,'o'],['ruin',922,289,160],['crystal',982,165,106,'o'],['spire',649,1898,126],['rock',94,429,80],['ruin',204,951,130],['crystal',80,962,83,'p'],['rock',413,1016,88],['crystal',41,567,101,'p'],['crystal',1010,375,110,'o'],['rock',418,1545,66],['crystal',329,577,64,'p'],['rock',282,1896,82],['crystal',549,1713,109,'p'],['crystal',444,1350,118,'p'],['crystal',510,898,58,'o'],['rock',317,1670,76],['spire',781,1892,98],['rock',48,151,90]].map(([k,x,y,s,c])=>({k,x,y,s,c}))}};
/* positions follow the map scale (EXW.ignis.ms); prop sizes stay, so the world feels roomier */
{const k=EXW.ignis.ms||1;const C=EX3W.ignis;C.fortress=[C.fortress[0]*k,C.fortress[1]*k];C.props.forEach(p=>{p.x*=k;p.y*=k});C.ms=k;
 /* rocks come in natural clusters: one big rock with 2-4 small ones around it (TUM 22 Dec: mixed, blended, natural) */
 let z=7;const rr=()=>(z=(z*16807)%2147483647)/2147483647;C.props.filter(p=>p.k==='rock').forEach(p=>{p.s=Math.round(p.s*1.5);const n=2+(rr()*3|0);for(let i=0;i<n;i++){const a=rr()*6.28,d=p.s*(.45+rr()*.35);C.props.push({k:'rock',x:p.x+Math.cos(a)*d,y:p.y+Math.sin(a)*d*.8,s:p.s*(.18+rr()*.3),sat:1})}})}
/* ZEPHYRA in 3D (TUM 23 Dec 2026, planet 2 up to planet 1's level): floating islands over a storm, drawn by tools/three/ex3d-wind.js. Everything here is in painting px like EXW
   (read off art/maps/zephyra.webp, so the small map still fits) and is scaled by EXW.zephyra.ms once.
   isles = [x, y, half width, half depth, height]; props: hut / temple / menhir / flag are built in code, rock = the Poly Haven rocks; r = solid radius (px of the big map) */
EX3W.zephyra={th:'wind',models:{rock_a:'art/models/ignis/rock_a.glb',rock_b:'art/models/ignis/rock_b.glb',rock_c:'art/models/ignis/rock_c.glb',rock_d:'art/models/ignis/rock_d.glb'},fortress:[545,405],
 isles:[[330,1765,345,190,20],[700,1600,125,92,34],[880,1395,215,150,30],[930,1595,95,70,12],[520,1262,105,92,36],[395,1452,118,88,14],[262,1070,232,158,34],[560,1062,88,68,16],[682,918,112,88,30],[858,846,168,104,36],[472,900,86,66,12],[392,738,104,76,26],[272,632,118,88,32],[702,604,122,86,18],[545,475,262,152,36],[100,1480,84,64,18],[962,1002,84,62,14],[150,1290,64,48,8],[640,1350,72,52,10]],
 bridges:[[[498,1702],[600,1632]],[[470,1392],[492,1336]],[[470,1092],[498,1080]],[[742,868],[752,866]]],
 streams:[[[420,2080],[660,1850],[812,1700],[800,1540],[640,1440],[430,1360],[330,1250],[470,1175],[620,1150],[760,1020],[770,960],[600,780],[380,800],[300,730],[400,560],[470,380],[640,300],[700,420]],[[1130,1840],[900,1720],[780,1500],[1000,1230],[1120,1130]],[[-60,1180],[60,1240],[260,1290],[460,1330],[700,1290],[1000,1240],[1140,1180]]],
 props:[['hut',150,1002,96],['hut',248,968,112],['hut',345,1000,92],['hut',268,1100,104],['hut',98,1098,84],['temple',905,1330,170],['temple',905,800,140],['menhir',236,1650,120],['menhir',735,1350,84],['menhir',402,436,92],['menhir',690,440,100],['menhir',760,500,70],['menhir',560,1225,72],['menhir',705,872,76],['menhir',318,600,70],['menhir',742,570,64],
  ['flag',520,1660,120],['flag',415,1130,110],['flag',330,1130,96],['flag',990,1345,110],['flag',800,1460,100],['flag',455,540,120],['flag',640,540,120],['flag',362,770,90],['flag',940,880,100],
  ['rock',95,1700,120],['rock',420,1640,80],['rock',745,1565,64],['rock',1010,1470,84],['rock',430,1420,70],['rock',330,1175,72],['rock',215,680,64],['rock',760,640,60],['rock',800,890,60]].map(([k,x,y,s])=>({k,x,y,s}))};
{const C=EX3W.zephyra,k=EXW.zephyra.ms||1,m=p=>[p[0]*k,p[1]*k];C.ms=k;C.fortress=m(C.fortress);C.isles=C.isles.map(q=>[q[0]*k,q[1]*k,q[2]*k,q[3]*k,q[4]]);C.bridges=C.bridges.map(b=>b.map(m));C.streams=C.streams.map(b=>b.map(m));C.props.forEach(p=>{p.x*=k;p.y*=k})}
const EX3={on:0,sc:null,req:null,root:null,meter:null,slow:0,ov:null};
const ex3Slow=()=>{try{return localStorage.getItem('drf-3dslow')==='1'}catch(e){return true/* storage blocked: 2D, same as TFX_ON */}};
const ex3Want=run=>EX3_ON&&!EX3.slow&&!!EX3W[PLANETS[run.pi].id]&&(window.TFX_FORCE||!ex3Slow());
function ex3Load(){if(window.EX3D)return Promise.resolve(window.EX3D);if(EX3.req)return EX3.req;
 EX3.req=new Promise(res=>{const s=document.createElement('script');const v=(document.querySelector('script[src*="js/game.js?v="]')||{}).src||'';s.src='lib/ex3d.min.js'+(v.includes('?v=')?'?v='+v.split('?v=')[1]:'');
  s.onload=()=>res(window.EX3D||null);s.onerror=()=>res(null);document.head.appendChild(s)});return EX3.req}
if(EX3_ON)ex3Load();
function ex3Off(v){if(EX3.sc){EX3.sc.destroy();EX3.sc=null}EX3.on=0;EX3.root=null;if(EX3.ov)EX3.ov.remove();EX3.ov=null;if(v)v.classList.remove('ex3','ex3-boot')}
/* TUM 22 Dec: in 3D the crystals, spires, rocks and the fortress are solid. Circles (rect for the fortress) push No.37 out;
   a circle never covers a game object (shrinks to leave touch room), so nothing becomes unreachable */
const EX3SOL={k:'',c:[]};
function ex3Block(x,run){if(!EX3.on||TRN.ride)return;const id=PLANETS[run.pi].id,C=EX3W[id];if(!C)return;
 if(EX3SOL.k!==id+x.o.length+'|'+TRN.rev){EX3SOL.k=id+x.o.length+'|'+TRN.rev;EX3SOL.c=trSolid(x,C).filter(p=>p.k!=='crystal'||p.s>=70).map(p=>{let r=p.k==='flag'?0:p.s*(p.k==='crystal'?.3:p.k==='spire'?.2:p.k==='ruin'?.25:p.k==='hut'?.55:p.k==='temple'?.5:p.k==='menhir'?.32:.38);
   x.o.forEach(o=>{r=Math.min(r,Math.hypot(o.x-p.x,o.y-p.y)-EX_TOUCH*.8)});return[p.x,p.y,r]}).filter(c=>c[2]>14)}
 for(const [cx,cy,r] of EX3SOL.c){const dx=x.p[0]-cx,dy=x.p[1]-cy,d=Math.hypot(dx,dy)||1;if(d<r){x.p[0]=cx+dx/d*r;x.p[1]=cy+dy/d*r}}
 const f=C.fortress;if(f&&C.th==='wind'){/* the tower is round */const dx=x.p[0]-f[0],dy=x.p[1]-f[1],d=Math.hypot(dx,dy)||1;if(d<128){x.p[0]=f[0]+dx/d*128;x.p[1]=f[1]+dy/d*128}}else if(f){const L=f[0]-195,R=f[0]+195,T=f[1]-150,B=f[1]+105;const [px,py]=x.p;if(px>L&&px<R&&py>T&&py<B){
   const m=[px-L,R-px,py-T,B-py],i=m.indexOf(Math.min(...m));if(i===0)x.p[0]=L;else if(i===1)x.p[0]=R;else if(i===2)x.p[1]=T;else x.p[1]=B}}}
/* mouse steer: screen point -> map point through the 3D camera */
function ex3Pick(cx,cy){if(!EX3.on||!EX3.sc)return null;const r=EX3.sc.el.getBoundingClientRect();return EX3.sc.pick(cx-r.left,cy-r.top)}
function ex3Tick(v,x,W,F,wd,me,dt,now,ml){const run=S.run;
 if(!ex3Want(run)){if(EX3.on||EX3.root)ex3Off(v);return}
 if(EX3.root!==v){/* new explore view (first open or back from a fight) */if(EX3.sc){EX3.sc.destroy();EX3.sc=null}EX3.root=v;EX3.on=0;v.classList.add('ex3','ex3-boot');
  const C=EX3W[PLANETS[run.pi].id];v.classList.toggle('ex3w',C.th==='wind');ex3Load().then(L=>{if(EX3.root!==v||!v.isConnected)return;if(!L||!L.ok){EX3.slow=1;return ex3Off(v)}
   try{EX3.sc=L.mount(F,{w:W.w,h:W.h,ms:C.ms||1,th:C.th,isles:C.isles,bridges:C.bridges,streams:C.streams,pads:C.isles?x.o.filter(o=>o.t!=='bub'&&!o.rm&&!o.und).map(o=>[o.hx!=null?o.hx:o.x,o.hy!=null?o.hy:o.y,EXFOE(o)?165:130]):0,ground:C.ground,hlg:C.hlg,rock:EX3_DET?C.rock:0,lava:C.lava,models:EX3_MOD?C.models:0,lights:STL.on,slash3:EX3_SL3?1:0,lavaFx:EX3_LAVA!=='0',lavaDbg:EX3_LAVA==='dbg',lavaDist:C.lavaDist,props:trProps(x,C),wild:TRN.on&&C===EX3W.ignis?1:0,fortress:C.fortress,walls:W.walls,you:TX('คุณ')+' ▼',phone:exPhoneUI(),zoom:exWideOn()?EXV.zoom:1,low:typeof LOWG==='function'&&LOWG(),
    fog:{w:x.fw,h:x.fh,s:x.fog},onReady:()=>v.classList.remove('ex3-boot'),onFail:()=>{EX3.slow=1;ex3Off(v)}/* art did not load: plain 2D map */})}catch(e){console.warn('ex3d',e);EX3.slow=1;return ex3Off(v)}
   F.insertBefore(EX3.sc.el,F.firstChild);EX3.ov=document.createElement('div');EX3.ov.className='ex3-ov';F.insertBefore(EX3.ov,EX3.sc.el.nextSibling);
   EX3.fv=-1;EX3.w=EX3.h=0/* new renderer: size it on its first frame (was skipped after a fight = small 300x150 view) */;EX3.meter=window.tfxMeter?tfxMeter():null;EX3.on=1})}
 if(!EX3.on||!EX3.sc)return;
 const sc=EX3.sc,fw=F.clientWidth,fh=F.clientHeight;if(EX3.w!==fw||EX3.h!==fh){EX3.w=fw;EX3.h=fh;sc.resize(fw,fh)}
 if(EX3.fv!==x.fogv){EX3.fv=x.fogv;sc.setFog(x.fw,x.fh,x.fog)}
 const im=me.querySelector('.rot img');
 const objs=x.o.map(o=>{const el=wd.querySelector(`.ex-o[data-o="${o.id}"]`);let h=0;if(el&&el.classList.contains('xhit')){if(!el.dataset.x3h)el.dataset.x3h=now+220;h=now<+el.dataset.x3h?+el.dataset.hk||1:0/* 1 cut, 2 blocked */}else if(el)delete el.dataset.x3h;
  const foe=EXFOE(o);return{id:o.id,t:o.t,pod:o.t==='crew'&&o.nm==='ยานชูชีพตก'?1:0/* crashed escape pod model, the other crew places keep the cell */,rm:o.rm,rise:o.up,x:o.x,y:o.y,done:o.done,al:o.al,sl:o.sl&&!(o.dz>0),dz:o.dz>0?o.dz:0,lift:o.lift,seal:o.seal&&!o.done,fl:!!(el&&el.classList.contains('fl')),hit:h,
   ic:o.sk&&EXSK[o.sk]?EXSK[o.sk].i:'',img:foe||o.t==='crew'?exImg(o):o.t==='boss'?exBossFace():'',lock:o.t==='boss'&&exLock(x),
   hide:(foe||o.t==='bub'||o.t==='chest'||o.t==='crew')&&(o.done&&o.t!=='chest'||!exSeen(x,o))}});
 const sw=me.classList.contains('xsw');if(sw&&!EX3.sw)EX3.st=now;EX3.sw=sw;
 const walls=(W.walls||[]).map((wy,i)=>({open:exWallOpen(x,i),label:exWallOpen(x,i)?'':`${W.nm.wi} ${TX(W.nm.wall)} 🔒 ${Math.min(exSeals(x),i+1)}/${i+1}`}));
 const t0=performance.now();sc.frame({fg:FORGE.view,tr:TRN.view,dt:EXRM.cine||EXRM.sh?Math.max(dt,.016):dt,cine:EXRM.cine,shake:EXRM.sh||TRN.sh,stars:STL.on?stN(run):0,gust:x.hz&&W.hz==='gust'&&x.hz.ph!=='idle'?x.hz.dir*(x.hz.ph==='act'?1:.35):0,hero:{x:x.p[0],y:x.p[1],ang:EXST.ang||0,mv:ml>.05,dash:EXD.t>0||!!TRN.ride,src:im?im.getAttribute('src'):EXHERO,slash:EX3.st&&now-EX3.st<420?1-(now-EX3.st)/420:0,you:me.classList.contains('ex-intro')},
  objs,walls,safe:innerWidth<innerHeight*1.05?exSafe(v,fh):null});
 /* the rival's sign, at the projected spot above its head */{const o=x.o.find(q=>q.rv&&!q.rm);let e=EX3.rvs;if(!o||o.done||!exSeen(x,o)){if(e){e.remove();EX3.rvs=null}}else{if(!e||e.parentNode!==EX3.ov){e=EX3.rvs=document.createElement('div');e.className='ex3-rv';e.innerHTML=exRvSign(o);EX3.ov.appendChild(e)}const q=sc.project(o.x,o.y,sc.hAt(o.x,o.y)+230);e.style.transform=`translate(${q[0].toFixed(1)}px,${q[1].toFixed(1)}px)`}}
 EX3.ms=(EX3.ms||0)*.95+(performance.now()-t0)*.05;window.__ex3ms=EX3.ms;/* CPU ms per 3D frame (read with ?perf=1 checks) */
 /* frame-rate guard (same rule as the 3D flight): too slow = 2D map now and on this device */
 if(EX3.meter&&dt>0&&EX3.meter(dt)){EX3.slow=1;ex3Off(v);try{bigText(TX('สลับเป็นแผนที่ 2D'),'gold',TX('เครื่องนี้เล่น 3D ไม่ลื่น'))}catch(e){}}}
/* pops (O₂ +5, "หลบได้!" ...) are drawn inside the hidden 2D world: in 3D, put them on the overlay at the projected spot */
{const _p=exPop;exPop=function(wd,x,y,t,c,up/* height over the ground; default 80 */){if(!EX3.on||!EX3.sc||!EX3.ov)return _p(wd,x,y,t,c);const q=EX3.sc.project(x,y+60,EX3.sc.hAt(x,y+60)+(up||80));
 const d=document.createElement('b');d.className='ex-pop';d.style.cssText=`left:${q[0]}px;top:${q[1]}px;color:${c}`;d.textContent=t;EX3.ov.appendChild(d);setTimeout(()=>d.remove(),1100)}}
