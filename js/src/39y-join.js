/* ===== Explore <-> fight joins (TUM 22 Dec 2026: "the seams between exploring and each battle should be as smooth as possible, no pressing start every time") =====
   In : touch / slash -> the ink joke (js/inkcut.js) or the encounter card covers the screen -> the fight frame is built under it ->
        the cover opens only when the fight says it is ready ('hoard-ready') and the fight starts by itself ('hoard-go').
        The pre-fight page stays for the first fight ever (it teaches the controls) and for bosses.
   Out: a won plain fight opens straight onto the same spot of the map; the 3 Power Ups float there as orbs, fly into one to take it.
        Time on the map (O₂, foes, hazards) stands still until the player moves, as the old pick screen gave time to read. */
const HJ={cov:0,rdy:0,go:0,auto:0,t:0};
/* sound: the fight frame starts with no tap inside it, so phones would keep it silent. It borrows the main game's audio context (already running: the map and
   the sword duel play through it) and ONE music element for the whole visit (window.__hau). iPhone lets a new element play only from a real TAP: lifting the finger
   after a drag does not count (WebKit bug 212117), and on the map and in the duel almost every touch is a drag. So every tap, key or click on any screen tries again
   until the element is unlocked; it then stays unlocked and is lent to every fight (TUM 23 Dec: fight silent after a sword duel on iPhone) */
let HAU=null;
const HAU_SIL='data:audio/wav;base64,UklGRrYBAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YZIBAACA'+'gICA'.repeat(133)+'gIA=';/* 0.05 s of silence */
function hAudPrime(){if(window.__hoard)return;/* the fight looks after its own sound */if(AC&&pageOn&&AC.state!=='running'&&AC.state!=='closed')try{AC.resume().catch(()=>{})}catch(e){}/* also "interrupted" (a call, Siri) */
 if(typeof Audio==='undefined')return;if(!HAU)HAU=window.__hau={au:new Audio(HAU_SIL),ok:0,used:0,get ac(){return ac()||AC}};const h=HAU;if(h.ok)return;
 try{const ok=()=>{h.ok=1;if(!h.used)h.au.pause()},p=h.au.play();if(p&&p.then)p.then(ok,()=>{});else ok()}catch(e){}}
/* the fight frame is gone: the element rests until the next fight */
function hAudEnd(){const h=HAU;if(!h)return;h.used=0;try{h.au.pause();h.au.loop=false;h.au.playbackRate=1;h.au.src=HAU_SIL}catch(e){}}
if(typeof window!=='undefined'&&window.addEventListener)for(const k of['pointerup','touchend','click','keydown'])window.addEventListener(k,hAudPrime,{capture:true,passive:true});
/* covered: the next hFrame() is built under the cover. auto = it starts by itself */
function hjCover(auto){HJ.cov=1;HJ.auto=auto?1:0;HJ.rdy=HJ.go=0;HJ.t=performance.now()}
/* true when the cover may open: the fight is ready, or this place opened something else (a story), or 9 s passed (bad connection: the fight then starts when it can) */
const hjReady=()=>!!(HJ.rdy||!document.getElementById('hoardfr')||performance.now()-HJ.t>9000);
const hjSend=()=>{const fr=document.getElementById('hoardfr');if(fr&&HJ.auto)try{fr.contentWindow.postMessage({t:'hoard-go'},'*')}catch(e){}};
function hjGo(){HJ.cov=0;HJ.go=1;const fr=document.getElementById('hoardfr');if(!fr)return;try{fr.focus()}catch(e){}if(HJ.rdy)hjSend()}
function hjMsg(d){if(d.t!=='hoard-ready')return;HJ.rdy=1;if(HJ.go)hjSend()}
/* the fight page never said it is ready (dropped connection, broken file): ask the player instead of leaving a dark screen.
   "Try again" loads only the frame again: the room is already built, so nothing is counted twice. A page that was just slow closes the pop-up by itself */
const HJ_WAIT=12000;
function hjWatch(fr,quit){let t=0,el=null,ok=0;const off=()=>{if(el)el.remove();el=null},arm=()=>{clearTimeout(t);t=setTimeout(ask,HJ_WAIT)};
 function ask(){if(ok||el||!fr.isConnected)return;if(HJ.cov){t=setTimeout(ask,300);return}
  el=document.createElement('div');el.className='hjf';el.setAttribute('role','alertdialog');el.setAttribute('aria-modal','true');el.setAttribute('aria-labelledby','hjf-t');
  el.innerHTML=`<div class="gac-card"><div class="gac-hd"><span class="gac-nv"><img src="art/nova/worried.webp" alt="" draggable="false"></span><div class="gac-hx"><h2 id="hjf-t">${TX('ไฟต์โหลดไม่ขึ้น')}</h2><p class="gac-bub"><small>NOVA</small>${TX('สัญญาณสะดุดค่ะ กดลองใหม่เพื่อสู้ตัวเดิมต่อได้เลย')}</p></div></div><div class="gac-bt"><button class="gac-yes hjf-re">${TX('ลองใหม่')}</button><button class="gac-no hjf-q">${TX('กลับเมนูหลัก')}</button></div></div>`;
  el.querySelector('.hjf-re').addEventListener('click',()=>{off();HJ.rdy=0;hAudEnd();const u=fr.src;fr.src=u;arm()});el.querySelector('.hjf-q').addEventListener('click',quit);
  document.body.appendChild(el);el.querySelector('.hjf-re').focus()}
 arm();return{ready(){const was=el;ok=1;clearTimeout(t);off();if(was)try{fr.focus()}catch(e){}},end(){ok=1;clearTimeout(t);off()}}}
/* ---- pictures of the ink scenes, loaded once while flying ---- */
const EXINK=['guard','crouch','dash','eat','phone','cool','up','down','kneel'],EXIK={ink:{},ld:{},tints:{}};
const exInkId=o=>(exImg(o).match(/foes\/([a-z0-9]+)\.webp/)||[])[1]||'';
function exInkLoad(k,src,to){if(EXIK.ld[k])return;EXIK.ld[k]=1;exLd(src).then(i=>{if(!i){EXIK.ld[k]=0;return}const ok=()=>{to[k]=i};i.decode?i.decode().then(ok,ok):ok()})}
function exInkWarm(x){EXINK.forEach(k=>exInkLoad(k,`art/ui/ink/${k}.webp`,EXIK.ink));for(const k of['duck','bowl'])exInkLoad(k,`art/ui/duel/${k}.webp`,EXIK);
 for(const id of new Set(x.o.filter(o=>EXFOE(o)&&!o.done).map(exInkId)))if(id)exInkLoad(id,`art/ui/ink/${id}.webp`,EXIK.ink);try{if(document.fonts)for(const w of[700,900])document.fonts.load(w+' 40px Kanit','ฉูด A')}catch(e){}}
const exInkOk=o=>typeof XCut==='function'&&!!(EXIK.duck&&EXIK.bowl&&EXIK.ink[exInkId(o)])&&EXINK.every(k=>EXIK.ink[k]);
/* a map point on the screen now: [x, y, height of a 170 px tall figure standing there] */
function exAt(px,py){const F=document.getElementById('exf');if(!F)return[innerWidth/2,innerHeight/2,120];
 if(EX3.on&&EX3.sc){const r=EX3.sc.el.getBoundingClientRect(),h=EX3.sc.hAt(px,py),a=EX3.sc.project(px,py,h),b=EX3.sc.project(px,py,h+170);return[r.left+a[0],r.top+a[1],Math.max(40,Math.abs(a[1]-b[1]))]}
 const r=F.getBoundingClientRect(),k=EXST.sc||1;return[r.left+px*k-EXST.cx,r.top+py*k-EXST.cy+75*k,170*k]}
const exHost=()=>{const h=document.createElement('div');h.className='exk';document.body.appendChild(h);return h};
/* cut = 'fs' | 'amb' | ''. go() builds the fight (enterRoom) */
function exJoin(o,x,cut,go){const auto=o.t!=='boss'&&hLes({type:o.t==='elite'?'elite':o.t==='crew'?'ghost':'fight'})>0;
 const build=()=>{hjCover(auto);try{go()}finally{EXBUSY=0}};
 if(EXDJ)return build();/* after a sword duel the duel is the cover: exDuelOpen() in 39x-strike.js opens it */
 if(cut&&exInkOk(o)){const a=exAt(x.p[0],x.p[1]),b=exAt(o.x,o.y),host=exHost(),sk=document.createElement('button');sk.type='button';sk.className='exk-sk';sk.tabIndex=-1;sk.innerHTML=`<b>${E(TX('ข้าม'))} »</b>${exPhoneUI()?'':'<kbd>Enter</kbd>'}`;host.appendChild(sk);
  let c=null;const kd=e=>{if(!['Enter','NumpadEnter','Escape','Space'].includes(e.code))return;e.preventDefault();e.stopImmediatePropagation();if(e.code!=='Space'&&!e.repeat&&c)c.skip()},end=()=>{removeEventListener('keydown',kd,true);host.remove()};
  addEventListener('keydown',kd,true);sk.addEventListener('click',()=>c&&c.skip());
  try{c=XCut(host,{kind:cut,foe:exInkId(o),art:EXIK,tints:EXIK.tints,from:{hero:a,foe:b},safe:cut==='amb'&&!x.ambHp,ready:hjReady,covered:build,reveal:()=>{sk.remove();removeEventListener('keydown',kd,true);host.style.pointerEvents='none';hjGo()},
   ac,mute:()=>!!P.mute,smp:(n,v,r)=>smp(n,v,r),dpr:window.LOW?1:1.5,calm:!!(window.LOW||matchMedia('(prefers-reduced-motion:reduce)').matches)},end);return}catch(e){console.error(e);end();if(HJ.cov)return hjGo()}}
 const t0=performance.now(),d=exTrans(o,x,cut);setTimeout(build,740);/* the card's dark back is full at 0.7 s */
 const w=()=>{if(performance.now()-t0<1150||!HJ.cov||!hjReady())return setTimeout(w,40);d.classList.add('out');setTimeout(()=>d.remove(),450);hjGo()};setTimeout(w,1150)}
/* ---- back from a won fight ---- */
function exBack(){const x=S.run&&S.run.ex;if(!x||typeof XCut!=='function')return;const host=exHost();host.style.pointerEvents='none';
 XCut.open(host,{at:()=>{const a=exAt(x.p[0],x.p[1]);return[a[0],a[1]-a[2]*.4]},ready:()=>{const v=document.getElementById('exv');return!v||EXST.root===v&&(!ex3Want(S.run)||EX3.on&&!v.classList.contains('ex3-boot'))},done:()=>host.remove()})}
/* the fight's result as one line on the map (the old pick screen showed the same numbers) */
function exResHtml(){const r=S.hres;if(!r)return'';const[rk,rl]=hRank(r),st=r.st||{},L=S.loot||{};
 return`<div class="ex-res ex-ink r${rk}"><b class="rk">${rk}</b><div><b>${rl} · ${hTm(r.T)}</b><small>PERFECT ${st.pf|0}× · ${TX('โดนตี')} ${st.hits|0}</small></div>${L.sc?`<span>${GCI}+${L.sc}</span>`:''}${S.gateOk!=null?`<span class="${S.gateOk?'ok':'late'}">${TX(S.gateOk?'ทันประตูเวลา':'ไม่ทันเวลา')} O₂ +${S.gateOk?25:10}</span>`:''}</div>`}
function exResShow(){const v=document.getElementById('exv'),h=exResHtml();if(!v||!h)return;v.insertAdjacentHTML('beforeend',h);const d=v.lastElementChild;
 /* phone: the orbs hang where the strip would be, so it sits on top of the Power Up list instead */
 if(exPhoneUI()&&innerHeight>innerWidth){let n=0;const at=()=>{const l=document.querySelector('.ex-orl');if(l){let y=0;for(let e=l;e&&e!==v;e=e.offsetParent)y+=e.offsetTop;/* not the rect: the list is still sliding in */d.style.top='auto';d.style.bottom=Math.round(v.clientHeight-y+10)+'px'}else if(++n<40)requestAnimationFrame(at)};at()}
 setTimeout(()=>d.classList.add('out'),4200);setTimeout(()=>d.remove(),4600)}
/* ---- Power Up orbs. run.ex.orbs = [{k:[3 keys], p:[3 map points], rm: room (seed), rr: rerolls}]; saved with the run, so a reload keeps the pick ---- */
const EXORR=300,EXORT=new WeakMap();
/* where they hang: a fan of 3 around No.37, turned to the side with the most room (inside the map, same side of a closed wall, clear of rocks, foes and other places) */
function exOrbSpots(x,n){const sh=innerHeight>innerWidth&&innerHeight<740,R=sh?230:EXORR;/* short phone: closer, and not below No.37 (the list is there) */
 const W=exWx(),[hx,hy]=x.p,cl=(p)=>[Math.max(110,Math.min(W.w-110,p[0])),Math.max(170,Math.min(W.h-130,p[1]))];
 const bad=p=>{let b=0;if(p[0]<110||p[0]>W.w-110||p[1]<170||p[1]>W.h-130)b+=2;(W.walls||[]).forEach((wy,i)=>{if(!exWallOpen(x,i)&&(Math.abs(p[1]-wy)<90||p[1]<wy!==hy<wy))b+=5});
  for(const o of x.o){if(o.done)continue;const d=Math.hypot(o.x-p[0],o.y-p[1]);if(d<(EXFOE(o)?200:150))b+=o.t==='bub'?.5:2}for(const s of x.orbs||[])for(const q of s.p)if(Math.hypot(q[0]-p[0],q[1]-p[1])<170)b+=2;
  if(EX3.on)for(const c of EX3SOL.c)if(Math.hypot(c[0]-p[0],c[1]-p[1])<c[2]+70)b+=3;return b};
 let best=null;[0,Math.PI,-1.2,1.2,-1.9,1.9].forEach((a,i)=>{const ps=Array.from({length:n},(_,j)=>{const q=a+(j-(n-1)/2)*.84;return[hx+Math.sin(q)*R,hy-Math.cos(q)*R]}).sort((p,q)=>p[0]-q[0]),c=ps.reduce((s,p)=>s+bad(p),0)+i*.4+(sh&&i===1?4:0);if(!best||c<best.c)best={c,ps}});return best.ps.map(p=>cl(p).map(Math.round))}
/* a plain fight on the planet map was won: back to the map with the orbs. false = nothing left to offer */
function exOrbWin(){const run=S.run,x=run.ex,rm=run.room,k=hChipOpts(rm,0);if(k.length){(x.orbs=x.orbs||[]).push({k,p:exOrbSpots(x,k.length),rm,rr:0});x.hold=1}nextRoom();exResShow();exBack()}
function exOrbNear(x){let b=null;for(const s of x.orbs||[])s.p.forEach((p,j)=>{const d=Math.hypot(p[0]-x.p[0],p[1]-x.p[1]);if(d<430&&(!b||d<b.d))b={s,j,d}});return b}
const exOrbKey=b=>b?'o'+b.s.k.join()+(P.mat.cry||0):'';
function exOrbHtml(b){const c=P.mat.cry||0;return`<div class="ex-h">POWER UP</div><div class="ex-orl ex-ink"><p>${TX('บินชนลูกแก้วที่อยากได้ 1 ลูก')}</p>${b.s.k.map((k,j)=>`<div class="or" data-j="${j}" style="--fc:${HCFC[HCHF[k]][0]}">${hChipIco(k)}<div><b>${E(TX(HCHIP[k][1]))}</b><small>${E(TX(HCHIP[k][2]))}</small></div></div>`).join('')}<button class="ex-orr" data-a="exorr" ${c>=1?'':'disabled'}>🔄 ${TX('สุ่มใหม่')} ${GEM}1 <small>(${TX('มี')} ${c})</small></button></div>`}
function exOrbSync(b){document.querySelectorAll('.ex-orl .or').forEach(e=>e.classList.toggle('on',!!b&&+e.dataset.j===b.j))}
/* every frame: draw them on the map (2D: inside the world; 3D: on the overlay, where the camera sees that spot) and take one when No.37 touches it */
function exOrbTick(v,x,wd,now,busy){const L=x.orbs||[];v.classList.toggle('ex-hold',!!(x.hold&&L.length));const d3=EX3.on&&EX3.sc&&EX3.ov,host=d3?EX3.ov:wd;if(!L.length)return;
 L.forEach((s,i)=>{const id=s.k.join('-')+s.rr;let g=EXORT.get(s);if(!g||g.id!==id||g.el.parentNode!==host){if(g)g.el.remove();const el=document.createElement('div');el.className='ex-orbs';el.innerHTML=s.k.map((k,j)=>`<div class="ex-orb" style="--fc:${HCFC[HCHF[k]][0]};--i:${j}"><i>${hChipIco(k)}</i><b>${E(TX(HCHIP[k][1]))}</b></div>`).join('');host.appendChild(el);g={id,el,t:g&&g.id===id?g.t:now};EXORT.set(s,g)}
  s.p.forEach((p,j)=>{const e=g.el.children[j];if(d3){const a=EX3.sc.hAt(p[0],p[1]),q=EX3.sc.project(p[0],p[1],a+80),q2=EX3.sc.project(p[0],p[1],a+180);e.style.transform=`translate(${q[0]}px,${q[1]}px) scale(${Math.max(.3,Math.abs(q[1]-q2[1])/100).toFixed(3)})`}else e.style.transform=`translate(${p[0]}px,${p[1]}px)`;
   if(!busy/* a fight is opening: the orb waits for the way back */&&!s.got&&now-g.t>600&&Math.hypot(p[0]-x.p[0],p[1]-x.p[1])<92)exOrbTake(x,s,j,g)})})}
function exOrbTake(x,s,j,g){const run=S.run,k=s.k[j];s.got=1;run.chips=(run.chips||[]).concat(k);x.orbs=x.orbs.filter(q=>q!==s);[...g.el.children].forEach((e,i)=>e.classList.add(i===j?'got':'gone'));setTimeout(()=>g.el.remove(),460);
 for(const q of x.orbs)if(q.k.includes(k)){q.rr++;q.k=hChipOpts(q.rm,q.rr);q.p=q.p.slice(0,q.k.length)}x.orbs=x.orbs.filter(q=>q.k.length);
 SFX.rare();try{smp('star',.6)}catch(e){}{const wd=document.getElementById('exw');if(wd)exPop(wd,s.p[j][0],s.p[j][1]-90,`⚡ ${TX('ได้')} ${TX(HCHIP[k][1])}`,'#ffe27a')}document.querySelectorAll('#exv .ex-pur .n').forEach(n=>n.textContent=run.chips.length);document.querySelectorAll('#exv .ex-phb .pu').forEach(n=>n.textContent='⚡'+run.chips.length);EXNEAR=-2;saveP();ckRun()}
{const a0=act;act=function(a,b){if(a==='exorr'){const run=S.run,x=run&&run.ex,n=x&&exOrbNear(x);if(!n||EXBUSY||(P.mat.cry||0)<1){SFX.deny&&SFX.deny();return}P.mat.cry--;n.s.rr++;n.s.k=hChipOpts(n.s.rm,n.s.rr);SFX.rare();saveP();ckRun();return}return a0.apply(this,arguments)}}
