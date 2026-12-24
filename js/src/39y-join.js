/* ===== Explore <-> fight joins (TUM 22 Dec 2026: "the seams between exploring and each battle should be as smooth as possible, no pressing start every time") =====
   In : touch / slash -> the ink joke (js/inkcut.js) or the encounter card covers the screen -> the fight frame is built under it ->
        the cover opens only when the fight says it is ready ('hoard-ready') and the fight starts by itself ('hoard-go').
        The pre-fight page stays for the first fight ever (it teaches the controls) and for bosses.
   Out: a won plain fight opens straight onto the same spot of the map; the result shows for a moment, then the Power Up page (39s-menu-art.js) opens over it.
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
 setTimeout(()=>d.classList.add('out'),4200);setTimeout(()=>d.remove(),4600)}
/* ---- Power Up pick on the map. run.ex.orbs = [{k:[3 keys], rm: room (seed), rr: rerolls}]; saved with the run, so a reload asks again (the name is from the orbs of 22-24 Dec, kept for old saves) ---- */
/* a plain fight on the planet map was won: back to the map with a pick waiting */
function exOrbWin(){const run=S.run,x=run.ex,rm=run.room,k=hChipOpts(rm,0);if(k.length){(x.orbs=x.orbs||[]).push({k,rm,rr:0});x.hold=1}nextRoom();exResShow();exBack()}
/* every frame: time stands still while a pick waits; once the ink is gone and the result was on screen for 1.3 s, the page opens. The slash button / Space / Enter don't skip it: nothing to lose */
function exOrbTick(v,x,now,busy){if(PUK.el){v.classList.add('pz','pub');return}const s=(x.orbs||[])[0];if(!s){PUK.t=0;return}x.hold=1;
 if(busy||document.querySelector('.exk,.ex-tr,.exd')){PUK.t=0;return}if(!PUK.t)PUK.t=now;if(now-PUK.t>(v.querySelector('.ex-res')?1300:350))puOpen(s)}
/* taken: say so over No.37, refresh the counters on the map's HUD */
function exGot(k){const run=S.run,x=run.ex,wd=document.getElementById('exw');try{smp('star',.6)}catch(e){}if(wd)exPop(wd,x.p[0],x.p[1]-110,`${TX('ได้')} ${TX(HCHIP[k][1])}`,'#ffe27a');document.querySelectorAll('#exv .ex-pur .n').forEach(n=>n.textContent=run.chips.length);document.querySelectorAll('#exv .ex-phb .pu').forEach(n=>n.textContent='⚡'+run.chips.length);EXNEAR=-2;saveP();ckRun()}
{const r0=render;render=function(){if(PUK.el&&S.screen!=='cmap')puClose();return r0.apply(this,arguments)}}
