/* HELD STARS AS A LANTERN, PROTOTYPE (TUM 23 Dec 2026 "ลองดู"). OFF unless ?lantern=1, 2 or 3. Brief + rules: prototypes/lantern/BRIEF.md. Ignis 3D map only.
   TUM's two options (23 Dec): ?lantern=1 = stars come only from fights; ?lantern=2 = they also float on the map. In both, stars left after a won fight come back to the map.
   ?lantern=3 (TUM 23 Dec 17:22, after playing 1): the light is only decoration. Same map, foes and rules as the live game; stars left after a win circle No.37, light the ground and throw foe shadows.
   In 1 and 2 every star held widens No.37's light. Awake foes the light touches notice him; hidden foes have no body, only a shadow inside the light.
   With the switch on, the page starts a new Ignis run by itself. Hooks: LN.on checks in 39x-explore.js, 39x-explore3d.js, tools/three/ex3d-src.js; ?lnst= in proto/star-hoard. */
const LNK={max:[5,8,3/* TUM 23 Dec 17:28 */][LN.m-1]||3/* option 1 stays well under the 9 of a SUPERNOVA */,drop:2/* option 1: a hidden foe slashed first */,r0:190,rs:35,sus:.7,see:.88,hunt:300,dz0:.3,dz1:.4,dim:430/* plain foes show dimly this far even with no star (TUM 23 Dec: too dark); only hidden foes need the light */,back:30,stars:46,pick:78};
Object.assign(LN,{R:190,n:-1,fl:0,near:0,help:0,hb:0,log:{pick:0,rel:0,amb:0,fs:0,held:[]}});
const lnR=x=>LNK.r0+LNK.rs*(x.ln?x.ln.n:0);
const lnD=(x,o)=>Math.hypot(o.x-x.p[0],o.y-x.p[1]);
/* what is seen now: the light, a foe already chasing (its "!" shows in the dark), a dazzled foe; a hidden foe only by its shadow */
function lnSeen(x,o){return o.rm||lnD(x,o)<(o.hid?LN.R:Math.max(LN.R,LNK.dim))||(!o.hid&&!!o.al)||o.dz>0}
/* does foe o chase this frame? (called by the patrol loop instead of the fixed 250 px) */
function lnAl(x,o,d,hd,dt){if(o.hid)return d<LNK.hunt&&hd<560||o.al&&d<LNK.hunt+110&&hd<640?1:0;const N=LN.R*LNK.see;
 if(o.al)return d<N+110&&hd<N+300?1:0;o.sus=Math.max(0,Math.min(LNK.sus,(o.sus||0)+(d<N&&hd<N+240?dt:-dt*1.5)));if(o.sus>=LNK.sus){o.sus=0;return 1}return 0}
/* a hidden foe does not slack off; it only stops while dazzled */
function lnSl(o){return o.dz>0?1:0}
function lnInit(run){const x=run.ex,W=EXW.ignis,r=Math.random,far=(p,L,d)=>L.every(q=>Math.hypot(q[0]-p[0],q[1]-p[1])>d),rnd=()=>[110+r()*(W.w-220),240+r()*(W.h-420)];
 const st=LN.m!==2?[]:[[W.start[0]-190,W.start[1]-110],[W.start[0]+200,W.start[1]-190],[W.start[0]-40,W.start[1]-390]];for(let i=0;i<9000&&LN.m===2&&st.length<LNK.stars;i++){const p=rnd();if(far(p,st,250))st.push(p)}
 x.ln={n:0,st:st.map(p=>({x:p[0],y:p[1],t:0}))};
 if(!LN.gp)return;
 /* 3 hidden foes in the first zone, 2 + 1 behind the fire walls; never near the landing spot or another object */
 const mobs=plMobs(run),pos=[];[3,2,1].forEach((k,z)=>{for(let i=0;i<4000&&k;i++){const p=rnd(),L=W.walls;if(exZoneW(W,p[1])!==z||z<L.length&&p[1]<L[z]+260||z>0&&p[1]>L[z-1]-160||Math.hypot(p[0]-W.start[0],p[1]-W.start[1])<620)continue;
   if(!far(p,x.o.filter(o=>o.t!=='bub').map(o=>[o.x,o.y]),240)||!far(p,pos,520))continue;pos.push(p);k--}});
 pos.forEach((p,i)=>{const m=mobs[i%mobs.length];x.o.push({id:x.o.length,t:'fight',nm:'ตัวล่องหน',bg:W.bg.guard,x:p[0],y:p[1],hx:p[0],hy:p[1],ph:r()*6.28,done:0,hid:1,mid:m.id,img:foeSrc(m)})})}
/* let every star go: foes in the light are dazzled, then it is dark */
function lnRelease(){if(!LN.gp)return;const run=S.run,x=run&&run.ex;if(!x||!x.ln||EXBUSY||JF||LN.help||S.paused||S.screen!=='cmap')return;const n=x.ln.n,wd=document.getElementById('exw');
 if(!n){try{SFX.deny&&SFX.deny()}catch(e){}if(wd)exPop(wd,x.p[0],x.p[1]-170,TX('ยังไม่มีดาว'),'#fff3d6');return}
 let k=0;for(const o of x.o)if(EXFOE(o)&&!o.done&&!o.rm&&lnD(x,o)<LN.R){o.dz=LNK.dz0+LNK.dz1*n;o.al=0;o.sus=0;if(exSkOn(o)&&!o.hid){o.sl=1;o.slT=o.dz}k++}
 LN.fl=1;LN.fR=LN.R;LN.burst=n;x.ln.n=0;LN.log.rel++;try{smp('crit',.7,1.1);tone(1320,.35,'triangle',.07,330);noise(.25,.08)}catch(e){}if(wd)exPop(wd,x.p[0],x.p[1]-170,k?`💫 ${TX('ตาพร่า')} ${k} ${TX('ตัว!')}`:TX('มืดแล้ว'),'#ffe28a')}
function lnTick(x,W,run,dt,now,wd,v,F){if(!x.ln)return;const L=x.ln;
 LN.R+=(lnR(x)-LN.R)*Math.min(1,dt*(LN.fl>0?3:6));LN.fl=Math.max(0,LN.fl-dt*1.6);
 if(dt>0){for(const s of L.st){if(s.t>0){s.t-=dt;continue}if(L.n<LNK.max&&Math.hypot(s.x-x.p[0],s.y-x.p[1])<LNK.pick){s.t=LNK.back;L.n++;LN.src={x:s.x,y:s.y};LN.log.pick++;try{smp('star',.7,Math.pow(2,L.n/12))||tone(520*Math.pow(2,L.n/12),.12,'triangle',.07,900)}catch(e){}exPop(wd,s.x,s.y-60,`★ ${L.n}`,'#ffe28a')}}
  /* the closest hunter you cannot see yet: the light trembles and a heartbeat speeds up */
  let nd=9e9;for(const o of x.o){if(o.dz>0)o.dz-=dt;if(o.hid&&!o.done&&o.al&&!lnSeen(x,o))nd=Math.min(nd,lnD(x,o))}
  LN.near=nd<9e9?1-Math.min(1,(nd-120)/300):0;if(LN.near>0){LN.hb-=dt;if(LN.hb<=0){LN.hb=.75-.4*LN.near;try{tone(62,.16,'sine',.22,40)}catch(e){}}}else LN.hb=0}
 /* HUD */
 if(dt>0&&L.got!=null){LN.src=null;if(L.got)exPop(wd,x.p[0],x.p[1]-170,`★ ${TX('พกดาวกลับมา')} ${L.got}`,'#ffe28a');else exPop(wd,x.p[0],x.p[1]-170,TX('ไม่เหลือดาวกลับมา'),'#fff3d6');delete L.got}
 if(!v.querySelector('.ln-row')){const h=`<div class="ln-row"><b>${TX('ดาว')}</b><span class="ln-p">${'<i>★</i>'.repeat(LNK.max)}</span></div>`,a=v.querySelector('.ex-stat'),b=v.querySelector('.ex-ptop'),k=v.querySelector('.ex-keys');if(a)a.insertAdjacentHTML('beforeend',h);if(b)b.insertAdjacentHTML('beforeend',h);
  if(LN.gp&&k)k.insertAdjacentHTML('afterbegin',`<span><kbd>R</kbd>/${TX('คลิกขวา')} ${TX('ปล่อยดาว')}</span>`);if(LN.gp)F.insertAdjacentHTML('beforeend',`<button class="ln-b" id="lnb" type="button"><i>★</i><b>${TX('ปล่อยดาว')}</b></button>`);LN.n=-1;EXST.sk=null}
 if(LN.n!==L.n){LN.n=L.n;v.querySelectorAll('.ln-p').forEach(p=>[...p.children].forEach((e,i)=>e.classList.toggle('on',i<L.n)));const b=document.getElementById('lnb');if(b)b.classList.toggle('off',!L.n)}
 /* the small map never gives a hidden foe away */
 for(const o of x.o)if(o.hid&&!o.lm){const m=v.querySelector(`.ex-md[data-o="${o.id}"]`);if(m)m.style.display='none'}}
/* extra fields for the 3D view: shadow strength, dazzle / "?" badge */
function lnObj(x,o){if(!EXFOE(o)||o.rm)return{};if(!LN.gp){const n=x.ln.n;return n&&!o.done&&exSeen(x,o)?{sh:Math.max(0,Math.min(1,(230+57*n-lnD(x,o))/150))*(.45+.15*n)}:{}}const d=lnD(x,o),q={sh:o.done?0:Math.max(0,Math.min(1,(LN.R-d)/60)),hid:o.hid?1:0};
 if(o.dz>0){q.sl=1;q.ic='💫'}else if(o.sus>.05&&!o.al&&!o.sl){q.sl=1;q.ic='❓'}if(o.hid){q.al=0;if(!(o.dz>0))q.hide=true}return q}
const lnView=x=>x.ln?{R:LN.R*(1-LN.near*.1*(.5+.5*Math.sin(performance.now()/38))),n:x.ln.n,fl:LN.fl,fR:LN.fR||LN.R,b:LN.burst||0,src:LN.src,st:x.ln.st}:null;
function lnNova(x){if(!x.ln||!LN.gp)return null;const n=x.ln.n,h=x.o.find(o=>o.hid&&!o.done&&lnD(x,o)<LN.R);
 if(h)return['panic',`เงานั่นไม่มีตัว! ${exSlKey()} ฟันก่อนมันถึงตัวค่ะ`];if(LN.near>0)return['worried','มีอะไรอยู่ในความมืด... แสงเรายังส่องไม่ถึงมันค่ะ'];
 if(x.o.some(o=>o.al&&!o.done&&!o.hid))return['worried',n?'มันเห็นแสงเราแล้ว! ปล่อยดาวให้มันตาพร่า หรือหนีเข้ามืดค่ะ':'มันยังตามมา! หนีออกให้ห่างค่ะ'];
 if(EXNEAR>=0)return null;if(n>=LNK.max-1)return['worried','สว่างมาก! ศัตรูเห็นเราจากไกลเลยนะคะ'];if(!n)return['thinking',LN.m===1?'แสงเราแคบจัง... ชนะไฟต์โดยเหลือดาวไว้ แสงจะกว้างขึ้นค่ะ':'มืดจัง... ดาวที่ลอยอยู่ทำให้แสงกว้างขึ้นค่ะ'];return null}
if(LN.on&&typeof document!=='undefined'&&document.addEventListener){
 {const g0=exGen;exGen=function(run){const out=g0.apply(this,arguments);if(PLANETS[run.pi].id==='ignis')lnInit(run);return out}}
 {const n0=exNova;exNova=function(x){return lnNova(x)||n0.apply(this,arguments)}}
 /* the near card must not show who hides in the shadow */
 {const h0=exNearHtml;exNearHtml=function(x,o){let h=h0.apply(this,arguments);if(o&&o.hid)h=h.replace(/<img [^>]*>/,'<span class="pi">👤</span>').split(TX('ฟันตอนมันเผลอ = ได้ตีก่อน · ชนะ = เลือก Power Up')).join(TX('ฟันก่อนมันถึงตัว = ได้ตีก่อน'));return h}}
 {const s0=exStrike;exStrike=function(o){if(o.hid){o.sl=1;o.al=0;LN.log.fs++;const x=S.run&&S.run.ex,wd=document.getElementById('exw');if(LN.m===1&&x&&x.ln&&!o.dr){o.dr=1;const k=Math.min(LNK.drop,LNK.max-x.ln.n);x.ln.n+=k;LN.src={x:o.x,y:o.y};if(k&&wd)exPop(wd,o.x,o.y-90,`★ +${k}`,'#ffe28a')}}return s0.apply(this,arguments)}}
 /* into a fight: the stars held go in with you; an ambush breaks them all */
 {const e0=exEnter;exEnter=function(o){const x=S.run.ex;if(x&&x.ln&&!EXBUSY&&(EXFOE(o)||o.t==='crew'||o.t==='boss'&&!exLock(x))){const amb=LN.gp&&x.cut==='amb';if(amb)LN.log.amb++;LN.log.held.push(x.ln.n);x.ln.go=1;x.ln.f=amb?0:x.ln.n;if(amb&&x.ln.n)try{smp('chainbrk',.8,1.2)}catch(e){}x.ln.n=0}return e0.apply(this,arguments)}}
 {const h0=hFrame;hFrame=function(q){const x=S.run&&S.run.ex;if(x&&x.ln&&x.ln.f)q.set('lnst',x.ln.f);return h0.apply(this,arguments)}}
 /* out of a fight: stars still held come back (a quit fight gives back what went in). Runs before the game's own handler, which removes the frame */
 addEventListener('message',ev=>{const d=ev.data,x=S.run&&S.run.ex,fr=document.getElementById('hoardfr');if(!d||!x||!x.ln||!x.ln.go||!fr||ev.source!==fr.contentWindow)return;
  if(d.t==='hoard-end'){x.ln.go=0;if(d.win){x.ln.n=x.ln.got=Math.min(LNK.max,d.left||0);(LN.log.left=LN.log.left||[]).push(d.left||0)}}else if(d.t==='hoard-quit'){x.ln.go=0;LN.src=null;x.ln.n=x.ln.f||0}});
 const live=()=>S.screen==='cmap'&&S.run&&S.run.ex&&S.run.ex.ln&&document.getElementById('exv')&&!document.querySelector('.exd');
 addEventListener('keydown',e=>{if(LN.gp&&e.code==='KeyR'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&live()){e.preventDefault();lnRelease()}});
 addEventListener('contextmenu',e=>{if(LN.gp&&live())e.preventDefault()},true);
 addEventListener('pointerdown',e=>{if(!live()||LN.help)return;const f=document.getElementById('exf');if(LN.gp&&e.button===2&&f&&f.contains(e.target)||e.target.closest&&e.target.closest('#lnb')){e.preventDefault();e.stopImmediatePropagation();lnRelease()}},true);
 const css=document.createElement('style');css.textContent=`.ln-row{display:flex;align-items:center;gap:8px;font:800 19px var(--k-ui,Kanit)}.ln-p{display:flex;gap:2px}.ln-p i{font:400 23px/1 var(--k-ui,Kanit);color:rgba(255,243,214,.2)}
.ln-p i.on{background:linear-gradient(#fff6b8,#ffd466 55%,#ff9a3a);-webkit-background-clip:text;background-clip:text;color:transparent}.ex-ptop .ln-row{font-size:14px;gap:6px;flex-basis:100%;grid-column:1/-1}.ex-ptop .ln-p i{font-size:17px}
.ln-b{display:none}@media (max-aspect-ratio:21/20),(pointer:coarse){.ln-b{display:flex;flex-direction:column;align-items:center;justify-content:center;position:absolute;right:98px;bottom:calc(52px + env(safe-area-inset-bottom,0px));z-index:11;width:70px;height:70px;padding:0;border-radius:50%;border:4px solid var(--ink,#120a10);background:radial-gradient(circle at 50% 35%,#ffffff,#bff0ff 45%,#58b6e8);box-shadow:4px 4px 0 var(--ink,#120a10);color:var(--ink,#120a10);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.ln-b i{font:400 24px/1 var(--k-ui,Kanit)}.ln-b b{font:800 11.5px/1 var(--k-ui,Kanit);white-space:nowrap}.ex-hold .ln-b{opacity:0;pointer-events:none}.ln-b.off{filter:grayscale(1) brightness(.6)}.exv.near .ln-b{bottom:calc(20px + var(--psh,0px) + env(safe-area-inset-bottom,0px))}.ex-slh{display:none!important}}
@media (min-aspect-ratio:21/20) and (max-height:500px){.ln-row{font-size:14px;gap:6px}.ln-p{gap:1px}.ln-p i{font-size:15px}.ln-b{right:14px;bottom:14px}.exv.near .ln-b{bottom:14px}}
.ln-h{position:fixed;inset:0;z-index:500;display:grid;place-items:center;background:radial-gradient(circle,rgba(12,4,16,.5),rgba(8,2,10,.88));padding:14px}.ln-c{width:min(760px,100%);background:linear-gradient(#fff9e8,#ffe9bf);color:#120a10;border:5px solid #120a10;border-radius:20px;box-shadow:8px 8px 0 #120a10;padding:22px 26px;font:600 21px/1.4 var(--k-ui,Kanit)}
.ln-c h2{margin:0 0 10px;font:900 34px/1.15 var(--k-ui,Kanit)}.ln-c p{margin:0;padding:9px 0;display:grid;grid-template-columns:52px 1fr;gap:10px;align-items:center;border-top:3px dashed rgba(18,10,16,.25)}.ln-c p i{font:400 34px/1 var(--k-ui,Kanit);text-align:center}
.ln-c button{margin-top:14px;width:100%;font:900 25px var(--k-ui,Kanit);color:#120a10;background:linear-gradient(#ffb49a,#ff7a5c);border:4px solid #120a10;border-radius:14px;box-shadow:4px 4px 0 #120a10;padding:10px;cursor:pointer}
@media (max-width:600px),(max-height:500px){.ln-c{font-size:16px;padding:14px 16px}.ln-c h2{font-size:24px}.ln-c p{padding:6px 0;grid-template-columns:38px 1fr}.ln-c p i{font-size:26px}.ln-c button{font-size:19px;padding:7px;margin-top:8px}}`;document.head.appendChild(css);
 /* rules card: the map waits behind it */
 const help=()=>{if(!LN.gp)return;LN.help=1;const d=document.createElement('div'),ph=exPhoneUI();d.className='ln-h';d.innerHTML=`<div class="ln-c"><h2>${TX('ดาวเป็นโคมไฟ')} · ${TX(LN.m===1?'แบบ 1: ดาวจากไฟต์เท่านั้น':'แบบ 2: เก็บบนแผนที่ได้ด้วย')}</h2><p><i>★</i><span>${LN.m===1?TX('ชนะไฟต์แล้วเหลือดาว = พกต่อได้ 5 ดวง ให้แสงกว้างขึ้น และใช้ในไฟต์หน้าได้'):TX('บินชนดาว = ถือดาว ยิ่งถือเยอะ แสงยิ่งกว้าง พาเข้าไฟต์ได้ และดาวที่เหลือตอนชนะพกต่อได้ สูงสุด 8 ดวง')}</span></p><p><i>👁</i><span>${TX('แสงโดนศัตรูที่ตื่นอยู่ มันจะเห็นเรา ❓ แล้วไล่ ❗')}</span></p><p><i>👤</i><span>${TX('ตัวล่องหนเห็นได้แค่เงา ตอนอยู่ในแสงเท่านั้น ฟันมันก่อน ถ้ามันถึงตัวก่อน ดาวแตกหมด')}${LN.m===1?' '+TX('ฟันก่อนได้ดาว +2'):''}</span></p><p><i>💫</i><span>${ph?TX('ปุ่ม ★ ปล่อยดาว'):TX('กด R หรือคลิกขวา ปล่อยดาว')} ${TX('= ทุกตัวในแสงตาพร่า แล้วเราจะมืด')}</span></p><button type="button">${TX('เริ่ม')}</button></div>`;
  document.body.appendChild(d);const go=()=>{d.remove();LN.help=0;removeEventListener('keydown',k,true)},k=e=>{e.stopImmediatePropagation();if(['Enter','Space'].includes(e.code)){e.preventDefault();go()}};addEventListener('keydown',k,true);d.querySelector('button').addEventListener('click',go)};
 /* straight to the map: a plain Ignis run, story line and star-flight skipped */
 const boot=()=>{try{if(!EX3_ON||!window.EX3D&&EX3.slow){bigText(TX('ต้นแบบนี้ต้องใช้แผนที่ 3D'),'red');return}P.tut=1;P.tutP=3;P.fw=Math.max(P.fw||0,9);P.camp.open=1;P.exRm=P.exRm||0;campStart(0,{dev:1});S.screen='cmap';render();help()}catch(e){console.error('lantern',e)}};
 window.__noOpening=1;window.__ln=LN;window.addEventListener('load',()=>setTimeout(boot,60))}
