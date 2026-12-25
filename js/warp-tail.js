/* ============================================================================
   STARLIGHT WARP · REAR WATCH (TUM 24 Dec 2026). A random event in the middle of the flight: drones the player let slip past
   come back and chase the ship. The camera turns to the tail and the player fights in first person. How often and the
   on/off switch: js/src/39l-warp.js TAIL_ON. Used only by js/warp.js:  s.tl = WTAIL.make(s, api, opts)
   One verb: shoot (TUM 25 Dec 08:03; the sword + pistol version is in commit 9173763).
   - Two big pistols, one in each hand, take turns. Left click (hold = keeps firing) at the pointer; phone = tap or hold, the shot goes exactly where the finger is.
   - The same shot does everything: it takes foe HP (red eye = x2) and it breaks an incoming shot in the air. A shot that gets through costs 1 hull.
   - No ammo. Every shot adds heat; full heat = both guns vent for C.lock seconds, then they are ready again. A broken enemy shot gives a little heat back.
   - Enemy shots (TUM 25 Dec 10:08): l = red laser and m = missile from the drones, p = violet beam from the leader (missiles in its second half). They look, launch, break and
     sound different, but fly, hurt and are hit exactly the same. Pictures: art/warp/tail_{missile,laser,boom}.webp, sounds: tools/sfx/gen_tail.py
   - Before the turn (TUM 25 Dec 10:10): 3 comic panels say why the player ends up here. Longer the first time, a tap = next panel. Picture: art/warp/tail_story.webp
   opts: {at, miss (forced number of slipped drones), lesson (bool), onLesson()}
   ========================================================================== */
(function(){
'use strict';
const C={at:60,warn:1.7,panel:[.8,1.55],turn:1,dur:34,fly:2.05,flyLead:2.05,open:.34,lead:3,packMax:12,
 rof:.14,eye:2,heat:.066,cool:.16,rest:.75,lock:1.2,save:.08,
 hp:{hornet:10,sat:4,lead:95},coin:{hornet:6,sat:3,lead:36}};
/* art/ui/mc_twin_gun.webp: arm | frame + barrel | slide, right hand, each = the TC part of a 1200x1750 board (left hand = mirrored). V = the wrist, on the barrel's own line, so turning
   the picture there keeps the barrel on target. BA = the barrel's angle in the picture, SB = how the slide travels back */
const TC={x:330,y:150,w:820,h:1600},V={x:928,y:1290},MZ={x:451,y:309},EJ={x:712,y:640},CO={x:783,y:985},SB={x:58,y:118,x0:731,y0:874,z:.05},BA=Math.atan2(MZ.x-V.x,V.y-MZ.y);
const SLOT={pc:[[.27,.37,170],[.47,.27,118],[.66,.4,236],[.81,.29,140]],ph:[[.21,.37,118],[.52,.28,88],[.73,.43,146]]};
const SND={},REQ={};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const ART={};
/* soft round glow, many shades, drawn once per colour */
function glow(k,stops){if(ART[k])return ART[k];const c=cv(128,128),g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);for(const [o,cl] of stops)r.addColorStop(o,cl);g.fillStyle=r;g.fillRect(0,0,128,128);return ART[k]=c}
const G={red:()=>glow('red',[[0,'rgba(255,150,165,.85)'],[.4,'rgba(255,50,88,.34)'],[1,'rgba(255,40,80,0)']]),cy:()=>glow('cy',[[0,'rgba(190,252,255,.8)'],[.35,'rgba(56,220,255,.32)'],[1,'rgba(30,120,255,0)']]),
 go:()=>glow('go',[[0,'rgba(255,244,205,.85)'],[.35,'rgba(255,196,80,.36)'],[1,'rgba(255,120,30,0)']]),
 sm:()=>glow('sm',[[0,'rgba(225,238,255,.7)'],[.5,'rgba(170,195,230,.3)'],[1,'rgba(140,170,220,0)']]),
 orb:()=>{if(ART.orb)return ART.orb;const c=cv(128,128),g=c.getContext('2d'),r=g.createRadialGradient(46,42,0,64,64,62);r.addColorStop(0,'#fff');r.addColorStop(.28,'#ffc4ce');r.addColorStop(.62,'#ff3858');r.addColorStop(1,'#7a0c26');g.fillStyle=r;g.beginPath();g.arc(64,64,62,0,7);g.fill();return ART.orb=c},
 vi:()=>glow('vi',[[0,'rgba(232,205,255,.85)'],[.4,'rgba(160,70,255,.36)'],[1,'rgba(110,40,255,0)']]),
 ring:k=>{if(ART['ring'+k])return ART['ring'+k];/* 0 red, 1 gold, 2 blue */const c=cv(256,256),g=c.getContext('2d'),r=g.createLinearGradient(20,20,236,236);const st=k===2?['#ffffff','#8df4ff','#2f9bff']:k?['#fff8dc','#ffd466','#ff9a2b']:['#ffd9a0','#ff7a5a','#ff3858'];st.forEach((x,i)=>r.addColorStop(i/2,x));g.strokeStyle=r;g.lineWidth=k===1?11:8;g.beginPath();g.arc(128,128,118,0,7);g.stroke();return ART['ring'+k]=c}};
/* shock wave: thin bright rim, soft light inside, nothing in the middle. k: 0 gold, 1 red, 2 violet */
const shock=k=>{const id='shock'+k;if(ART[id])return ART[id];const c=cv(256,256),g=c.getContext('2d'),q=g.createRadialGradient(128,128,60,128,128,127),m=[['255,150,60','255,214,130'],['255,50,90','255,170,190'],['140,60,255','214,170,255']][k];q.addColorStop(0,`rgba(${m[0]},0)`);q.addColorStop(.62,`rgba(${m[0]},.12)`);q.addColorStop(.86,`rgba(${m[0]},.42)`);q.addColorStop(.94,`rgba(${m[1]},.95)`);q.addColorStop(.965,'rgba(255,255,255,.95)');q.addColorStop(1,`rgba(${m[1]},0)`);g.fillStyle=q;g.fillRect(0,0,256,256);return ART[id]=c};
/* tapered ribbon through points; w(t) = half width */
function ribbon(c,p,w,fill){const n=p.length;if(n<2)return;const L=[],R=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,h=w(i/(n-1));L.push(p[i].x-dy/d*h,p[i].y+dx/d*h);R.push(p[i].x+dy/d*h,p[i].y-dx/d*h)}
 c.fillStyle=fill;c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();c.fill()}
/* words of a line, also for Thai (no spaces) */
const words=x=>{try{return [...new Intl.Segmenter('th',{granularity:'word'}).segment(x)].map(q=>q.segment)}catch(e){return x.split(/(?<= )/)}};
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);

function make(s,api,o){o=o||{};
 const T=s.T,tl={ph:'wait',view:false,on:false,k:0,dark:0,t:0,el:0,at:o.at==null?C.at:o.at,F:[],X:[],H:[],V:[],left:0,lead:false,n:0,kill:0,caught:0,hit:0,heats:0,best:0,
  cur:{x:0,y:0},G:{h:0,lock:0,cd:0,on:false,x:0,y:0,q:null,n:0,idle:9,look:0,shots:0,tid:null},HD:[-1,1].map(m=>({m,a:0,k:0,v:0,s:0,fl:0,dn:1})),K:[],SC:[],chain:0,chT:0,mouse:typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches?1:0,les:o.lesson?0:9,lesT:0,C};
 const snd=(n,v,r)=>{if(s.muted)return;const a=api.ac();if(!a)return;if(!SND[n]){if(!REQ[n]){REQ[n]=1;fetch('audio/sfx/'+n+'.mp3').then(q=>q.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(d=>{SND[n]=d}).catch(()=>{})}return}
  try{const q=a.createBufferSource(),g=a.createGain();q.buffer=SND[n];q.playbackRate.value=r||1;g.gain.value=v;q.connect(g);g.connect(a.destination);q.start()}catch(e){}};
 /* gun voice (TUM 25 Dec 09:25, from the blaster file TUM sent): the next shot takes over the tail of the last one, so rapid fire stays as clean as in that file */
 let gv=null;const gunSnd=m=>{if(s.muted)return;const a=api.ac();if(!a)return;if(!SND.tailgun){snd('tailgun',0);return}
  try{const t=a.currentTime;if(gv){gv.gain.cancelScheduledValues(t);gv.gain.setValueAtTime(.34,t);gv.gain.linearRampToValueAtTime(0,t+.045)}const q=a.createBufferSource(),g=a.createGain();q.buffer=SND.tailgun;q.playbackRate.value=m<0?1:.985;g.gain.value=.34;q.connect(g);if(a.createStereoPanner){const p=a.createStereoPanner();p.pan.value=m*.16;g.connect(p);p.connect(a.destination)}else g.connect(a.destination);q.start();gv=g}catch(e){}};
 const U=()=>s.W<s.H?s.W/390:Math.min(s.H/768,s.W/1000),port=()=>s.W<s.H,slots=()=>port()?SLOT.ph:SLOT.pc;
 const art=n=>api.img(`art/foes/${n}.webp`),gun=api.img('art/ui/mc_twin_gun.webp'),scar=api.img('art/fx/starfire_sym.webp'),MI=api.img('art/warp/tail_missile.webp'),LA=api.img('art/warp/tail_laser.webp'),BO=api.img('art/warp/tail_boom.webp'),PG=api.img('art/warp/tail_story.webp'),PF=api.img('art/fx/vfx/smoke.webp');['hornet','hornet_dazed','raven','raven_dazed'].forEach(art);

 /* ---- timeline ---- */
 function go(ph){tl.ph=ph;tl.t=0}
 function begin(){go('warn');s.root.classList.add('wt-warn');const m=o.miss!=null?o.miss:(s.miss||0);tl.missed=m;tl.lead=m<C.lead;tl.left=tl.lead?1:Math.min(C.packMax,m);tl.n=tl.left;tl.AL=[];
  ['alert','tailgun','hit','shield','reload','ekill','boom','sfdmg','tail/mis_go','tail/las_go','tail/pla_go','tail/mis_x','tail/las_x','tail/pla_x'].forEach(n=>snd(n,0));snd('alert',.5);[MI,LA,BO,PG].forEach(i=>i.decode&&i.decode().catch(()=>{}))}
 /* the alarm in the normal view: they come up behind the ship and hit its tail, so the direction of the danger is seen before a word is read */
 function alarm(dt){const W=s.W,p=s.ship;for(const [i,at] of[.5,.78,1.02,1.24].entries())if(tl.t>=at&&tl.t-dt<at){const d=[-1,1,0,-1][i];tl.AL.push({x:p.x+d*W*.06,y:s.H+20,tx:p.x+d*6,u:0});snd('tail/las_go',.4,.95+i*.04)}
  for(let i=tl.AL.length-1;i>=0;i--){const q=tl.AL[i];q.u+=dt/.2;if(q.u<1)continue;tl.AL.splice(i,1);api.burst(p.x,p.y+26,'#ff5a4a',12,230);s.shake=Math.max(s.shake,9);snd('tail/las_x',.4)}}
 /* 3 panels: who, why the ship cannot answer, what we do about it */
 function story(){go('story');s.root.classList.remove('wt-warn');s.root.classList.add('wt-story');s.touch=null;s.keys={};tl.pn=-1;tl.pt=0;tl.SP=null;['FX','POP'].forEach(k=>s[k].clear());panel()}
 function panel(){tl.pn++;tl.pt=0;if(tl.pn>2){go('in');return}if(tl.pn===0){snd('hit',.4,.62);s.shake=Math.max(s.shake,10)}else snd(tl.pn===1?'hit':'reload',tl.pn===1?.22:.6,tl.pn===1?1.2:1)}
 tl.next=()=>{if(tl.ph!=='story')return false;if(tl.pt>.3)panel();return true};
 function swapIn(){tl.view=true;s.root.classList.remove('wt-story');s.coins+=s.PK.a.filter(q=>q.k==='coin').length;['B','EB','E','BL','PK','L','LK','HS','FX','POP'].forEach(k=>s[k].clear());s.root.classList.add('tail');tl.cur.x=s.W*.56;tl.cur.y=s.H*.46}
 function swapOut(){tl.view=false;s.root.classList.remove('tail');['FX','POP'].forEach(k=>s[k].clear());tl.X=[];tl.F=[];tl.V=[];tl.K=[];tl.SC=[];up();const p=s.ship;p.x=p.tx=s.W/2;p.ty=s.H*.78;p.y=s.H+60;p.inv=1.2;s.touch=null}
 function spawn(k,slot){const Z=slots()[slot]||slots()[0];tl.F.push({k,slot,x:s.W/2,y:s.H*.4,h:4,in:0,ph:Math.random()*6,kd:'l',hp:C.hp[k],mx:C.hp[k],cd:k==='lead'?1.1:.7+Math.random()*.9,tell:0,q:0,hf:0,st:0,fx:Z[0],fy:Z[1],fh:Z[2]})}
 function refill(){
  if(tl.lead){if(!tl.F.some(f=>f.k==='lead')){if(tl.left>0){tl.left--;spawn('lead',0)}return}
   tl.satT=(tl.satT==null?1:tl.satT)-.1;if(tl.satT<=0&&tl.F.filter(f=>f.k==='sat').length<2){const u=[0,1].find(i=>!tl.F.some(f=>f.k==='sat'&&f.slot===i));spawn('sat',u);tl.satT=2.4}return}
  const n=slots().length,mx=Math.min(n,tl.el<4?2:n);while(tl.left>0&&tl.F.length<mx){const fr=[];for(let i=0;i<n;i++)if(!tl.F.some(f=>f.slot===i))fr.push(i);tl.left--;spawn('hornet',fr[Math.floor(Math.random()*fr.length)])}}
 function finish(win){if(tl.ph!=='on')return;tl.sc0=win;tl.won=win;tl.on=false;up();go('out');for(const f of tl.F)f.out=1;tl.X=[];
  if(win){api.pop(s.W/2,s.H*.5,tl.lead?'ล้มหัวหน้าฝูงแล้ว!':'กวาดเรียบทั้งฝูง!','#ffd466',port()?24:36);api.nova('thumbsup','สวยมากค่ะ! ไม่มีใครตามหลังเราแล้ว กลับไปบินต่อ!')}else api.nova('thinking','พวกมันถอยไปแล้วค่ะ กลับไปบินต่อกันเถอะ!');
  if(o.onEnd)o.onEnd(tl)}

 /* called by warp.js every playing frame; true = the normal flight update must not run */
 tl.step=dt=>{
  if(tl.ph==='wait'){if(s.t>=tl.at&&s.t<s.CFG.p3-20)begin();return false}
  if(tl.ph==='end')return false;tl.t+=dt;
  if(tl.ph==='warn'){alarm(dt);if(tl.t>=C.warn)story();return false}
  if(tl.ph==='story'){tl.pt+=dt;if(tl.pt>=C.panel[o.lesson?1:0]+(tl.pn===2?.25:0))panel();return true}
  if(tl.ph==='in'){const k=tl.t/C.turn;tl.dark=k<.5?ease(k*2):ease(2-k*2);if(!tl.view&&k>=.5)swapIn();tl.k=tl.view?1:0;if(k>=1){tl.dark=0;tl.on=true;go('on')}if(tl.view)world(dt);return true}
  if(tl.ph==='on'){s.t+=dt;world(dt);return true}
  if(tl.ph==='out'){const w=.9,k=(tl.t-w)/C.turn;if(k>0){tl.dark=k<.5?ease(k*2):ease(2-k*2);if(tl.view&&k>=.5)swapOut()}tl.k=tl.view?1:0;if(k>=1){tl.dark=0;go('end');if(o.after)o.after(tl)}if(tl.view){s.t+=dt;world(dt);return true}return false}
  return false};
 tl.abort=()=>{s.root.classList.remove('wt-story','wt-warn');if(tl.view)swapOut();tl.ph='end';tl.on=false;tl.dark=0;tl.k=0};
 tl.quiet=()=>tl.ph==='warn'||tl.ph==='in';/* no new rocks while the alarm runs */

 /* ---- the fight ---- */
 function shoot(f,i,n){const W=s.W,H=s.H,band=port()?[.17,.83,.55,.7]:[.2,.8,.56,.74];let x,y;
  if(n>1){const a=(i-(n-1)/2)/(n-1||1);x=f.ax+a*(n>=5?.56:.42);y=f.ay+(.5-Math.abs(a))*.12*(f.dir||1)}
  else{let tr=0;do{x=band[0]+Math.random()*(band[1]-band[0]);y=band[2]+Math.random()*(band[3]-band[2])}while(++tr<9&&tl.X.some(q=>Math.hypot(q.tx/W-x,(q.ty/H-y)*(H/W))<.2))}
  tl.X.push({f,sx:f.x,sy:f.y+f.h*.1,tx:Math.max(band[0],Math.min(band[1],x))*W,ty:Math.max(.5,Math.min(band[3]+.02,y))*H,u:0,T:f.k==='lead'?C.flyLead:C.fly-(tl.el>16?.18:0),x:f.x,y:f.y,r:3});const q=tl.X[tl.X.length-1];q.kind=f.kd||kind();q.rl=Math.random()*8;q.a=Math.max(-1.15,Math.min(1.15,Math.atan2(q.sx-q.tx,q.ty-q.sy)));
  const z=U()*(port()?.62:1),g=q.kind==='m';snd(g?'tail/mis_go':q.kind==='p'?'tail/pla_go':'tail/las_go',g?.5:.36,.94+Math.random()*.12);tl.K.push({k:'mf',x:q.sx,y:q.sy,r:f.h*(g?.3:.38),c:g?2:q.kind==='p'?1:0,t:0,T:.14});
  if(g&&!s.low)for(let i=0;i<5;i++)tl.K.push({k:'pf',x:q.sx,y:q.sy,vx:(Math.random()-.5)*150*z,vy:(Math.random()-.7)*70*z,r:f.h*.11,a:Math.random()*6,t:0,T:.7})}
 /* drones: 2 missiles in every 5 shots, the first pack always laser, missile, laser... so both are met early */
 function kind(){if(!tl.bag||!tl.bag.length){const b=['l','m','l','l','m'];if(tl.bag)for(let i=4;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}tl.bag=b}return tl.bag.shift()}
 function kill(f){tl.F.splice(tl.F.indexOf(f),1);tl.kill++;if(f.k!=='sat')s.kills++;const g=C.coin[f.k];s.coins+=g;const big=f.k==='lead';api.burst(f.x,f.y,'#ff5a4a',big?60:22,big?520:300);api.burst(f.x,f.y,'#ffd466',big?40:14,big?420:240);
  tl.V.push({x:f.x,y:f.y,r:f.h*(big?1.5:.95),t:0,T:big?.8:.45});tl.K.push({k:'ex',x:f.x,y:f.y,r:f.h*(big?.95:.62),a:Math.random()*6,f:1,t:0,T:big?1:.6});api.pop(f.x,f.y-f.h*.5,'+'+g,'#ffd466',big?30:18);s.shake=big?24:9;s.stop=big?.1:.035;snd('ekill',.55,big?.7:1);if(big)snd('boom',.7);
  if(tl.lead?big:!tl.F.length&&!tl.left){if(big)tl.F.slice().forEach(q=>{tl.V.push({x:q.x,y:q.y,r:q.h,t:0,T:.4})}),tl.F=[];finish(true)}}
 function world(dt0){const W=s.W,H=s.H,u=U(),cur=tl.cur;let sl=1;
  const near=tl.X.reduce((a,q)=>Math.max(a,q.u),0);if(tl.les===0&&tl.F.some(f=>f.in>=1))sl=.3;if(tl.les===1&&near>.6)sl=.06;
  if(tl.les<2){tl.lesT+=dt0;if(tl.lesT>16)tl.les=9}
  const dt=dt0*sl;tl.sl=sl;if(tl.on){tl.el+=dt;tl.rf=(tl.rf||0)-dt;if(tl.rf<=0){tl.rf=.1;refill()}}
  if(s.ship.inv>0)s.ship.inv-=dt;
  /* foes */
  for(const f of tl.F.slice()){f.in=Math.min(1,f.in+dt/(f.k==='sat'?.5:1.05));if(f.out)f.o2=Math.min(1,(f.o2||0)+dt/.8);if(f.hf>0)f.hf-=dt;if(f.st>0)f.st-=dt;f.ph+=dt;
   const e=ease(f.in),o3=f.out?ease(f.o2):0,q=e*(1-o3),LD=f.k==='sat'&&tl.F.find(z=>z.k==='lead');let gx,gy,gh;
   if(f.k==='lead'){gx=W*(.5+Math.sin(f.ph*.7)*(port()?.12:.16));gy=H*(port()?.34:.36)+Math.sin(f.ph*1.3)*H*.02;gh=(port()?170:262)*u}
   else if(f.k==='sat'){const a=f.ph*.9+f.slot*Math.PI;gx=(LD?LD.x:W/2)+Math.cos(a)*(port()?.33*W:.21*W);gy=(LD?LD.y:H*.36)+Math.sin(a)*H*.1;gh=(port()?72:100)*u}
   else{gx=f.fx*W+Math.sin(f.ph*1.1)*W*.022;gy=f.fy*H+Math.sin(f.ph*1.9)*H*.014;gh=f.fh*u}
   const ox=f.x;f.x=W/2+(gx-W/2)*q;f.y=H*.42+(gy-H*.42)*q;f.h=Math.max(3,gh*(.05+.95*q));f.vx=(f.vx||0)*.85+(f.x-ox)*.15;
   if(f.st>0||f.in<1||f.out||!tl.on||f.k==='sat')continue;
   if(f.tell>0){f.tell-=dt;if(f.tell<=0){f.n=f.k==='lead'?(f.hp<f.mx*.5&&(f.w=(f.w||0)+1)%2?3:2):(tl.el>12&&Math.random()<.5?2:1);f.q=f.n;f.qt=0;f.kd=f.k==='lead'?(f.n===3&&f.hp<f.mx*.5?'m':'p'):0;f.dir=Math.random()<.5?1:-1;f.rev=Math.random()<.5;f.ax=.36+Math.random()*.28;f.ay=.6}}
   else if(f.q>0){f.qt-=dt;if(f.qt<=0){const i=f.n-f.q;shoot(f,f.rev?f.n-1-i:i,f.k==='lead'?f.n:1);f.q--;f.qt=.42;if(!f.q)f.cd=f.k==='lead'?2:1.9+Math.random()*1.2}}
   else{f.cd-=dt;const cap=tl.el<9?1:tl.el<20?2:3;if(f.cd<=0){if(f.k==='lead'||tl.F.filter(z=>z.tell>0||z.q>0).length+tl.X.length<cap)f.tell=.55;else f.cd=.18}}}
  /* shots: ease-in on u = perspective */
  for(let i=tl.X.length-1;i>=0;i--){const q=tl.X[i];q.u+=dt/q.T;const e=Math.pow(Math.min(1.05,q.u),1.9);q.x=q.sx+(q.tx-q.sx)*e;q.y=q.sy+(q.ty-q.sy)*e;q.r=(4+(port()?22:30)*e)*u;
   if(q.u>=1.06){tl.X.splice(i,1);if(tl.on){const p=s.ship,hx=p.x,hy=p.y,d0=s.dmg;p.x=q.x;p.y=q.y;api.hurt();p.x=hx;p.y=hy;s.shake=16;tl.chain=0;if(s.dmg>d0){tl.hit++;if(q.kind==='m'){boom(q.x,q.y,170*U()*(port()?.7:1),1);snd('tail/mis_x',.8,.86);s.shake=24}else tl.SC.push({x:q.x,y:q.y,a:-.7+Math.random()*.5+(Math.random()<.5?1.1:0),t:0});snd('sfdmg',q.kind==='m'?.5:.85)}}}}
  if(tl.chT>0&&(tl.chT-=dt0)<=0)tl.chain=0;
  for(let i=tl.K.length-1;i>=0;i--){const k=tl.K[i];k.t+=dt0;if(k.t>=k.T)tl.K.splice(i,1);else if(k.vx!=null){k.x+=k.vx*dt0;k.y+=k.vy*dt0;k.vx*=.94;k.vy=k.vy*.94+(k.g||0)*dt0}}
  for(let i=tl.SC.length-1;i>=0;i--)if((tl.SC[i].t+=dt0)>.95)tl.SC.splice(i,1);
  for(let i=tl.V.length-1;i>=0;i--)if((tl.V[i].t+=dt0)>=tl.V[i].T)tl.V.splice(i,1);
  gunStep(dt0,dt);
  if(tl.on&&tl.el>=C.dur)finish(false);
  if(s.state!=='playing')tl.abort()}

 /* ---- damage ---- */
 function damage(f,n,x,y,big){f.hp-=n;f.hf=.06;tl.dealt=(tl.dealt||0)+n;f.y-=big?5*U():2*U();
  api.pop(x+(Math.random()-.5)*46,y-14-Math.random()*26,String(n),big?'#ffd466':'#ffffff',(port()?16:22)*(big?1.25:1));if(f.hp<=0)kill(f)}
 const spray=(x,y,n,v0,c,z)=>{for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(.25+.75*Math.random())*v0*z;tl.K.push({k:'sp',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(1.5+Math.random()*2.6)*z,c,g:260*z,t:0,T:.28+Math.random()*.22})}};
 /* fire ball + shock ring + wreck parts; big = it went off on our own hull */
 function boom(x,y,R,big){const u=U(),z=(port()?.62:1)*u,low=s.low;tl.K.push({k:'ex',x,y,r:R,a:(Math.random()-.5)*.9,f:Math.random()<.5?-1:1,t:0,T:.62});tl.K.push({k:'sh',x,y,r:R,t:0,T:.34});
  for(const [i,n] of(low?[0,1]:[0,1,1,2,1]).entries()){const a=-1.57+(i-2)*.75+(Math.random()-.5)*.5,v=(620+Math.random()*380)*z;tl.K.push({k:'db',n,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:1050*z,r:R*(n===1?.2:.27),a:Math.random()*6,w:(Math.random()<.5?-1:1)*(6+Math.random()*9),t:0,T:.85+Math.random()*.25})}
  spray(x,y,low?8:26,820,1,z*1.15)}
 /* an enemy shot broken in the air */
 function breakShot(q){const u=U(),z=(port()?.62:1)*u;tl.X.splice(tl.X.indexOf(q),1);tl.caught++;tl.chain++;tl.chT=2;tl.best=Math.max(tl.best,tl.chain);tl.G.h=Math.max(0,tl.G.h-C.save);
  /* the pitch climbs with every shot broken in a row */const up=Math.pow(2,Math.min(tl.chain-1,8)/12);snd('hit',.2,up*1.1);
  if(q.kind==='m'){/* its warhead goes off */s.shake=Math.max(s.shake,15);s.stop=Math.max(s.stop,.055);snd('tail/mis_x',1,.95+Math.random()*.1);boom(q.x,q.y,Math.min(185*u,(92*z+q.r*3.1)),0)}
  else{const v=q.kind==='p';s.shake=Math.max(s.shake,v?8:5);s.stop=Math.max(s.stop,v?.035:.025);snd(v?'tail/pla_x':'tail/las_x',v?.85:.75,v?Math.sqrt(up):up);tl.K.push({k:'zp',x:q.x,y:q.y,r:q.r,a:q.a,c:v?1:0,z:z*(v?1.35:1),sd:Math.random()*99|0,L:q.L||q.r*6,t:0,T:v?.42:.32});spray(q.x,q.y,s.low?6:v?20:14,v?620:520,v?3:2,z)}
  api.pop(q.x,q.y-q.r-12,'สกัดได้!',q.kind==='m'?'#ffd466':'#8df4ff',(port()?17:23)*(q.kind==='m'?1.25:1));if(tl.les===1){tl.les=9;if(o.onLesson)o.onLesson()}}
 /* ---- the two guns ---- */
 const gS=()=>(port()?.225:.34)*U(),pivot=h=>{const W=s.W,u=U(),tx=tl.G.lx==null?W/2:tl.G.lx;return{x:W/2+h.m*W*(port()?.33:.25)+(tx-W/2)*(port()?.1:.09),y:s.H-(port()?-6:14)*u}};
 /* turn of the picture that puts this hand's barrel on (x,y); worked out in right-hand space, the left hand is its mirror */
 const aimAt=(h,x,y)=>{const p=pivot(h),a=Math.atan2((x-p.x)*h.m,Math.max(40*U(),p.y-y))-BA;return Math.max(-.5,Math.min(.62,a))};
 /* board point -> screen for one hand, with recoil */
 const pose=h=>{const p=pivot(h),u=U(),z=gS(),k=h.k,d=h.dn;return{x:p.x+h.m*(k*15*u+d*34*u),y:p.y+k*26*u+d*170*u,a:h.a+k*.1+d*.22,z:z*(1+Math.max(-.03,k*.045))}};
 const at=(h,b)=>{const q=pose(h),X=(b.x-V.x)*q.z,Y=(b.y-V.y)*q.z,c=Math.cos(q.a),n=Math.sin(q.a);return{x:q.x+h.m*(X*c-Y*n),y:q.y+X*n+Y*c}};
 function fire(on,x,y){const G=tl.G;if(x!=null){G.x=x;G.y=y}G.on=!!(on&&tl.on)}
 function up(){fire(false);tl.G.tid=null;tl.G.q=null;tl.mL=false}
 function tryShot(x,y){const G=tl.G;if(!tl.on)return;if(G.lock>0){if(G.lock<.3)G.q={x,y};else if(performance.now()-(G.dry||0)>300){G.dry=performance.now();api.sfx(190,.05,'square',.04,120)}return}if(G.cd>0){G.q={x,y};return}shot(x,y)}
 function shot(x,y){const G=tl.G,u=U(),h=tl.HD[G.n++%2],W=s.W,z=u*(port()?.7:1);G.x=G.lx=x;G.y=G.ly=y;G.look=.7;G.idle=0;G.q=null;G.cd=C.rof;G.shots++;h.a=aimAt(h,x,y);h.k=Math.max(0,h.k)*.3;h.v=0;const m=at(h,MZ),e=at(h,EJ);/* the barrel is on target when the shot leaves, then it kicks */
  h.v=21;h.s=1;h.fl=.075;h.fr=Math.random()*6;
  /* enemy shots are in front of the foes: they are checked first, the closest one wins */
  let q=null,f=null,eye=0;const fz=(port()?32:28)*u;for(const k of tl.X)if(k.u>=C.open&&Math.hypot(k.x-x,k.y-y)<=k.r+fz&&(!q||k.u>q.u))q=k;
  if(!q)for(const k of tl.F.slice().sort((a,b)=>b.h-a.h)){if(k.out||k.in<.6)continue;const g=(port()?12:5)*u;if(Math.abs(x-k.x)<k.h*.5+g&&Math.abs(y-k.y)<k.h*.42+g){f=k;eye=Math.hypot(x-k.x,y-k.y)<k.h*.13+(port()?9:5)*u;break}}
  tl.K.push({k:'bo',x0:m.x,y0:m.y,x,y,eye,z,t:0,T:.13});tl.K.push({k:'im',x,y,hit:!!(f||q),eye,z,a:Math.random()*6,t:-.03,T:.24});
  const dx=h.m*(150+Math.random()*130);tl.K.push({k:'ca',x:e.x,y:e.y,vx:dx*z,vy:-(330+Math.random()*150)*z,g:1500*z,a:Math.random()*6,w:h.m*(12+Math.random()*9),z,t:0,T:.62});
  if(!s.low)for(let i=0;i<2;i++)tl.K.push({k:'sm',x:m.x,y:m.y,vx:(Math.random()-.5)*50*z,vy:-(40+Math.random()*60)*z,r:(16+Math.random()*12)*z,t:0,T:.45});
  s.shake=Math.max(s.shake,2.4);gunSnd(h.m);
  if(q)breakShot(q);else if(f){spray(x,y,eye?9:4,eye?400:240,eye?1:0,z);if(eye){s.shake=Math.max(s.shake,5);snd('hit',.3,1.35)}damage(f,eye?C.eye:1,x,y,eye);if(tl.les===0){tl.les=1;tl.lesT=0}}
  G.h+=C.heat;if(G.h>=1){G.h=1;G.lock=C.lock;tl.heats++;G.q=null;snd('shield',.35,1.5);api.sfx(420,.5,'sawtooth',.05,70);api.pop(W/2,s.H*(port()?.72:.78),'ปืนร้อนเกิน!','#ff8a5a',port()?24:32)}}
 function gunStep(dt0,dt){const G=tl.G;if(G.cd>0)G.cd-=dt0;if(G.look>0)G.look-=dt0;G.idle+=dt0;
  if(G.lock>0){G.lock-=dt0;G.h=Math.max(0,G.lock/C.lock);G.st=(G.st||0)-dt0;if(G.st<=0&&!s.low){G.st=.05;for(const h of tl.HD){const e=at(h,EJ),z=U()*(port()?.6:1);tl.K.push({k:'sm',x:e.x,y:e.y,vx:h.m*(30+Math.random()*60)*z,vy:-(120+Math.random()*130)*z,r:(20+Math.random()*18)*z,t:0,T:.6})}}
   if(G.lock<=0){G.h=0;snd('reload',.5,1.25);tl.HD.forEach(h=>{h.v=-5});G.rdy=.35}}
  else G.h=Math.max(0,G.h-dt0*(G.idle>.28?C.rest:C.cool));if(G.rdy>0)G.rdy-=dt0;
  if(tl.on&&G.lock<=0&&G.cd<=0){if(G.q)shot(G.q.x,G.q.y);else if(G.on)shot(G.x,G.y)}
  const live=G.look>0||G.on,tx=live&&G.lx!=null?G.lx:tl.mouse?tl.cur.x:s.W/2,ty=live&&G.ly!=null?G.ly:tl.mouse?tl.cur.y:s.H*.4;if(!live){G.lx=(G.lx==null?tx:G.lx)+(tx-(G.lx==null?tx:G.lx))*(1-Math.exp(-dt0*9));G.ly=ty}
  for(const h of tl.HD){/* kick = a damped spring, so the arm jumps back and settles a little past its rest */let n=dt0,c;while(n>0){c=Math.min(n,.008);h.v+=(-h.k*520-h.v*27)*c;h.k+=h.v*c;n-=c}
   h.s=h.s>.72?h.s-dt0*7:Math.max(0,h.s-dt0*13);if(h.fl>0)h.fl-=dt0;const dn=G.lock>.16?1:0;h.dn+=((dn?.42:0)-h.dn)*(1-Math.exp(-dt0*(dn?11:17)));
   const a=aimAt(h,tx,ty)+Math.sin(s.t*2.1+h.m)*.008;h.a+=(a-h.a)*(1-Math.exp(-dt0*(live?34:14)))}}
 /* mouse: left button; read e.buttons every time. touch: the newest finger shoots, holding keeps firing and follows it */
 tl.ptr=(k,e,x,y)=>{const G=tl.G;if(e.pointerType==='touch'){tl.mouse=0;
   if(k==='down'){G.tid=e.pointerId;tryShot(x,y);fire(true,x,y)}else if(e.pointerId===G.tid){if(k==='move')fire(true,x,y);else{G.tid=null;fire(false)}}return}
  tl.mouse=1;tl.cur.x=x;tl.cur.y=y;const L=!!((k==='up'&&e.type==='pointercancel'?0:e.buttons)&1);if(L&&!tl.mL)tryShot(x,y);tl.mL=L;fire(L,x,y)};
 tl.up=up;tl.tryShot=tryShot;tl.fire=fire;

 /* ---- drawing ---- */
 function hullArt(){const W=s.W,H=s.H,D=s.DPR,k=W+'x'+H+'x'+D;if(tl.hk===k)return tl.hull;tl.hk=k;const c=tl.hull=cv(W*D,H*.2*D),g=c.getContext('2d'),u=U(),y0=H*.8;g.scale(D,D);g.translate(0,-y0);const ty=port()?.9:.87;
  for(const m of[0,1]){const X=x=>m?W-x:x,w=W/2;let q=g.createLinearGradient(0,H*(ty-.05),0,H);q.addColorStop(0,'#6b8098');q.addColorStop(.16,'#33445c');q.addColorStop(.55,'#162133');q.addColorStop(1,'#080d17');g.fillStyle=q;g.beginPath();g.moveTo(X(0),H*(ty-.05));g.lineTo(X(w*.3),H*(ty-.02));g.lineTo(X(w*.5),H*(ty+.05));g.lineTo(X(w)+(m?-1:1),H*(ty+.05));g.lineTo(X(w)+(m?-1:1),H);g.lineTo(X(0),H);g.fill();
   q=g.createLinearGradient(X(0),0,X(w),0);q.addColorStop(0,'#0f6f90');q.addColorStop(.5,'#38f2ff');q.addColorStop(1,'#c8fdff');g.strokeStyle=q;g.lineWidth=2.4*u;g.beginPath();g.moveTo(X(0),H*(ty-.035));g.lineTo(X(w*.29),H*(ty-.006));g.lineTo(X(w*.49),H*(ty+.065));g.lineTo(X(w)+(m?-1:1),H*(ty+.065));g.stroke()}
  return c}
 tl.draw=c=>{const W=s.W,H=s.H,u=U(),low=s.low;
  if(!s.t3){c.fillStyle='#040712';c.fillRect(0,0,W,H);c.fillStyle='rgba(200,230,255,.7)';for(const st of s.stars){const f=((st.y/H+s.t*-.12*st.z)%1+1)%1,x=W/2+(st.x-W/2)*(.08+1.3*f),y=H*.42+(st.x*7%H-H/2)*(.08+1.3*f);c.fillRect(x,y,1+f*1.6,1+f*1.6)}}
  /* foes, far first */
  const F=tl.F.slice().sort((a,b)=>a.h-b.h);
  for(const f of F){const n=f.k==='hornet'?'hornet':'raven',im=art(f.st>0?n+'_dazed':n),I=im.complete&&im.naturalWidth?im:art(n);if(!I.naturalWidth)continue;const h=f.h,w=h*I.naturalWidth/I.naturalHeight,sh=f.st>0?Math.sin(f.ph*60)*3*u:0;
   if(f.tell>0&&!low){const g=h*(1+.35*(1-f.tell/.55));c.globalCompositeOperation='lighter';c.globalAlpha=.85*(1-f.tell/.7);c.drawImage(G.red(),f.x-g/2,f.y-g/2,g,g);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
   c.save();c.translate(f.x+sh,f.y);c.rotate(Math.max(-.2,Math.min(.2,(f.vx||0)*.035)));c.drawImage(I,-w/2,-h/2,w,h);if(f.hf>0){c.globalCompositeOperation='lighter';c.globalAlpha=.75;c.drawImage(I,-w/2,-h/2,w,h)}c.restore();
   if(f.tell>0){const g=h*.2*(1+1.2*(1-f.tell/.55));c.drawImage(G.red(),f.x-g,f.y-g,g*2,g*2)}
   if(f.k!=='sat'&&f.in>=1&&!f.out&&f.hp<f.mx){const bw=Math.max(40,h*.55),bh=(f.k==='lead'?9:5)*Math.max(.8,u),by=f.y-h*.5-bh-6;c.fillStyle='rgba(4,8,18,.85)';c.fillRect(f.x-bw/2-1.5,by-1.5,bw+3,bh+3);const g=c.createLinearGradient(f.x-bw/2,0,f.x+bw/2,0);g.addColorStop(0,'#ff8a9a');g.addColorStop(1,'#ff2e50');c.fillStyle=g;c.fillRect(f.x-bw/2,by,bw*Math.max(0,f.hp/f.mx),bh)}
  }
  /* ship tail */
  const hu=hullArt(),jy=Math.sin(s.t*5)*2*u;c.drawImage(hu,0,H*.8+jy,W,H*.2);
  for(const x of[.08,.92]){const r=(port()?62:76)*u*(1+.08*Math.sin(s.t*23+x*9));c.globalCompositeOperation='lighter';c.drawImage(G.cy(),W*x-r,H*(port()?.935:.905)-r*.5,r*2,r);c.globalCompositeOperation='source-over'}
  sparks(c,1);sparks(c,2);drawArms(c);
  /* shots, near ones on top */
  for(const q of tl.X.slice().sort((a,b)=>a.u-b.u)){const near=q.u>=C.open,r=q.r;if(q.kind==='m')missile(c,q);else beam(c,q);
   if(near){/* ring = can be shot now, closing in = time left */const R=r*(1.12+1.9*Math.max(0,1-q.u));c.globalAlpha=Math.min(1,(q.u-C.open)*8);c.drawImage(G.ring(q.u>.76?1:0),q.x-R,q.y-R,R*2,R*2);c.globalAlpha=1}}
  for(const v of tl.V){const k=v.t/v.T,r=v.r*(.35+.9*(1-(1-k)*(1-k)));c.globalCompositeOperation='lighter';c.globalAlpha=(1-k);c.drawImage(G.go(),v.x-r,v.y-r,r*2,r*2);c.globalAlpha=(1-k)*.8;c.drawImage(G.ring(1),v.x-r*.8,v.y-r*.8,r*1.6,r*1.6);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  sparks(c,0);scars(c);if(tl.on)cross(c);
  lesson(c)};
 /* one soft smoke puff, lit from the upper left, warm copy for the part next to the engine */
 function puff(w){const k='puff'+w;if(ART[k])return ART[k];if(!PF.naturalWidth)return G.sm();const n=cv(128,128),g=n.getContext('2d');g.drawImage(PF,0,0,128,128);const q=g.createLinearGradient(28,18,96,112);w?(q.addColorStop(0,'#ffe2ae'),q.addColorStop(.5,'#ff9a48'),q.addColorStop(1,'#7c3a3c')):(q.addColorStop(0,'#c9c4d6'),q.addColorStop(.5,'#807a94'),q.addColorStop(1,'#34304a'));g.globalCompositeOperation='source-in';g.fillStyle=q;g.fillRect(0,0,128,128);return ART[k]=n}
 const way=(q,u)=>{const e=Math.pow(Math.max(0,u),1.9);return{x:q.sx+(q.tx-q.sx)*e,y:q.sy+(q.ty-q.sy)*e,r:(4+(port()?22:30)*e)*Math.max(.2,u)*U()}};
 /* missile: rolls on its axis; the smoke stays where it was left, so the eye reads speed and where it came from */
 function missile(c,q){const low=s.low,r=q.r,h=r*6.3,w=h*320/450,st=.034,n0=Math.floor(q.u/st),N=low?5:13;
  for(let j=N;j>=1;j--){const v=(n0-j)*st;if(v<.02)continue;const age=(q.u-v)/(N*st),p=way(q,v),m=n0-j,R=p.r*(1.1+2.6*age)+2;p.x+=Math.sin(m*2.4+q.rl)*R*.32;p.y-=p.r*.9;c.save();c.translate(p.x,p.y);c.rotate(m*1.9+age);c.globalAlpha=(1-age)*.62;c.drawImage(puff(0),-R,-R,R*2,R*2);if(age<.26){c.globalAlpha=(1-age/.26)*.8;c.drawImage(puff(1),-R*.8,-R*.8,R*1.6,R*1.6)}c.restore()}c.globalAlpha=1;
  c.save();c.translate(q.x,q.y);c.rotate(q.a);/* engine light behind the body */const fl=1+.22*Math.sin(q.u*190),gy=-h*.4;c.globalCompositeOperation='lighter';c.drawImage(G.go(),-h*.34*fl,gy-h*.42*fl,h*.68*fl,h*.84*fl);
  const fg=c.createLinearGradient(0,gy-h*.42*fl,0,gy+h*.1);fg.addColorStop(0,'rgba(255,90,30,0)');fg.addColorStop(.6,'rgba(255,150,60,.85)');fg.addColorStop(1,'rgba(255,250,225,1)');c.fillStyle=fg;c.beginPath();c.moveTo(-h*.085,gy+h*.06);c.quadraticCurveTo(-h*.1,gy-h*.16,0,gy-h*.42*fl);c.quadraticCurveTo(h*.1,gy-h*.16,h*.085,gy+h*.06);c.fill();
  c.globalCompositeOperation='source-over';const f=Math.floor(q.rl+q.u*q.T*24)%8;if(MI.naturalWidth)c.drawImage(MI,f*320,0,320,450,-w/2,-h*.63,w,h);else c.drawImage(G.orb(),-r,-r,r*2,r*2);
  if(!low){/* seeker eye */const g=r*(.95+.25*Math.sin(q.u*46));c.globalCompositeOperation='lighter';c.drawImage(G.red(),-g,h*.2-g,g*2,g*2)}c.restore()}
 /* laser: a straight lance of light with a white-hot core, stretched back towards the foe */
 function beam(c,q){const r=q.r,v=q.kind==='p'?1:0,D=Math.hypot(q.x-q.sx,q.y-q.sy),L=q.L=Math.min(D+r*2,r*(v?11:8.5)),w=r*(v?5.6:5),f=Math.floor(s.t*26+q.rl)%4,k=L/354;c.save();c.translate(q.x,q.y);c.rotate(q.a);
  if(!s.low){const g=r*3.1;c.globalCompositeOperation='lighter';c.drawImage(v?G.vi():G.red(),-g,-g,g*2,g*2)}
  if(LA.naturalWidth){const hd=w/160;/* head keeps its shape, only the tail stretches */c.drawImage(LA,(v*4+f)*160,0,160,340,-w/2,-28*hd-L,w,L+.5);c.drawImage(LA,(v*4+f)*160,340,160,108,-w/2,-28*hd,w,108*hd)}else c.drawImage(G.orb(),-r,-r,r*2,r*2);
  c.globalCompositeOperation='lighter';const g=r*(1.05+.12*Math.sin(q.u*80));c.drawImage(v?G.vi():G.red(),-g,-g,g*2,g*2);c.restore()}
 /* one jagged spark line from (x0,y0) to (x1,y1), new shape for every seed */
 function arc(c,x0,y0,x1,y1,w,sd,cl){let a=sd*7919+13;const rn=()=>(a=(a*16807)%2147483647)/2147483647,n=7,P=[],L=Math.hypot(x1-x0,y1-y0),nx=-(y1-y0)/L,ny=(x1-x0)/L;for(let i=0;i<=n;i++){const t=i/n,o=i&&i<n?(rn()-.5)*L*.34:0;P.push({x:x0+(x1-x0)*t+nx*o,y:y0+(y1-y0)*t+ny*o})}
  ribbon(c,P,t=>w*2.6*(1-t*.8),cl);ribbon(c,P,t=>w*(1-t*.85),'#ffffff')}
 /* three layers per hand: arm, frame + barrel, slide. They are scaled once to the size on this screen (sharp on Retina, no shimmer), with a 4th copy of the barrel glowing hot */
 function bake(){const k=Math.min(1,gS()*s.DPR*1.05);if(!gun.naturalWidth)return null;if(tl.bk&&Math.abs(tl.bk-k)<.004)return tl.BK;tl.bk=k;const w=Math.ceil(TC.w*k),h=Math.ceil(TC.h*k),fit=i=>{let a=gun,x=TC.w*i,W=TC.w,H=TC.h;while(W*.5>w){const n=cv(W/2,H/2),g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,x,0,W,H,0,0,n.width,n.height);a=n;x=0;W=n.width;H=n.height}const n=cv(w,h),g=n.getContext('2d');g.imageSmoothingQuality='high';g.drawImage(a,x,0,W,H,0,0,w,h);return n};
  const B=[0,1,2].map(fit),c=cv(w,h),g=c.getContext('2d'),q=g.createLinearGradient(w*.14,h*.09,w*.4,h*.45);g.drawImage(B[1],0,0);q.addColorStop(0,'rgba(255,150,40,.95)');q.addColorStop(.45,'rgba(255,84,26,.85)');q.addColorStop(1,'rgba(230,30,40,0)');g.fillStyle=q;g.globalCompositeOperation='color';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';g.globalAlpha=.42;g.fillRect(0,0,w,h);g.globalAlpha=1;g.globalCompositeOperation='destination-in';g.drawImage(B[1],0,0);B.push(c);return tl.BK=B}
 function drawArms(c){const B=bake();if(!B)return;const low=s.low,G0=tl.G,lay=i=>c.drawImage(B[i],TC.x,TC.y,TC.w,TC.h);
  for(const H of tl.HD){const q=pose(H);c.save();c.translate(q.x,q.y);c.scale(H.m*q.z,q.z);c.rotate(q.a);c.translate(-V.x,-V.y);lay(0);lay(1);
   if(H.s>.05&&!low){/* open chamber */c.globalCompositeOperation='lighter';c.globalAlpha=H.s;c.drawImage(G.cy(),EJ.x-150,EJ.y-120,300,300);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
   if(G0.h>.25){const m=Math.min(1,(G0.h-.25)/.7);c.globalAlpha=m;lay(3);if(!low){c.globalCompositeOperation='lighter';c.globalAlpha=m*.55;c.drawImage(G.go(),MZ.x-190,MZ.y-120,460,460);c.globalCompositeOperation='source-over'}c.globalAlpha=1}
   const k=G0.lock>.1?1:H.s;c.save();c.translate(SB.x0+SB.x*k,SB.y0+SB.y*k);c.scale(1+SB.z*k,1+SB.z*k);c.translate(-SB.x0,-SB.y0);lay(2);
   c.globalCompositeOperation='lighter';const R=105+H.s*70+(G0.rdy>0?G0.rdy*160:0);c.globalAlpha=G0.lock>0?.15:.45+.5*H.s;c.drawImage(G.cy(),CO.x-R,CO.y-R,R*2,R*2);c.restore();c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore()}
  /* muzzle flash: a drawn star, long along the barrel, over a soft light */
  for(const H of tl.HD)if(H.fl>0){const m=at(H,MZ),q=pose(H),t=1-H.fl/.075,u=U()*(port()?.62:1),r=(170-50*t)*u;c.save();c.translate(m.x,m.y);c.globalCompositeOperation='lighter';c.globalAlpha=1-t*.6;c.drawImage(G.cy(),-r,-r,r*2,r*2);if(!low){const y=s.H-m.y;c.globalAlpha=.3*(1-t);c.drawImage(G.cy(),-r*2.6,y-r*.9,r*5.2,r*1.5)}
    c.globalCompositeOperation='source-over';c.globalAlpha=1;c.rotate((q.a+BA)*H.m);const star=(R,n,cl)=>{c.fillStyle=cl;c.beginPath();for(let i=0;i<14;i++){const a=i*Math.PI/7-Math.PI/2,l=i%2?R*.34:R*(i===0?1.75:.62+.38*Math.abs(Math.sin(H.fr*3+i*n)));c[i?'lineTo':'moveTo'](Math.cos(a)*l,Math.sin(a)*l)}c.closePath();c.fill()},z=(1-t*.45)*u;
    const g=c.createRadialGradient(0,0,0,0,0,88*z);g.addColorStop(0,'#c8fbff');g.addColorStop(.55,'#38d8ff');g.addColorStop(1,'#2a7dff');star(72*z,1.7,g);star(44*z,2.3,'#ffffff');c.restore()}}
 const dia=(c,L,h)=>{c.beginPath();c.moveTo(-L,0);c.lineTo(0,-h);c.lineTo(L,0);c.lineTo(0,h);c.closePath();c.fill()};
 const LOW={ex:2,db:1,sh:1,pf:1};/* drawn under the enemy shots, so the next danger is never hidden: wreck first, fire over it */
 function sparks(c,ps){const e2=t=>1-(1-t)*(1-t)*(1-t);for(const k of tl.K){if((LOW[k.k]||0)!==ps)continue;const t=k.t/k.T;c.globalCompositeOperation='lighter';
   if(k.k==='sp'){const a=Math.atan2(k.vy,k.vx),l=Math.max(k.r*2,Math.hypot(k.vx,k.vy)*.035);c.save();c.translate(k.x,k.y);c.rotate(a);const g=c.createLinearGradient(-l,0,k.r,0);const S=[['40,140,255','205,248,255'],['255,140,40','255,236,170'],['255,40,80','255,196,206'],['130,50,255','232,206,255']][k.c||0];g.addColorStop(0,`rgba(${S[0]},0)`);g.addColorStop(1,`rgba(${S[1]},${1-t})`);c.fillStyle=g;dia(c,l,k.r*(1-t*.5));c.restore()}
   else if(k.k==='zp'){/* laser snaps: the lance collapses, short arcs jump off for a moment, a thin ring runs out */const z=k.z,al=1-t,col=k.c?'rgba(150,70,255,.75)':'rgba(255,52,92,.75)',p=e2(Math.min(1,k.t/.16));c.save();c.translate(k.x,k.y);
     if(t<.45&&LA.naturalWidth){c.save();c.rotate(k.a);c.globalAlpha=1-t/.45;const w=k.r*5*(1-t*1.6);c.drawImage(LA,k.c*640+((k.t*40|0)%4)*160,0,160,448,-w/2,-k.L-k.r,w,k.L+k.r*2.6);c.restore()}
     let g=(k.r*1.5+62*z)*(1-.5*t);c.globalAlpha=al;c.drawImage(k.c?G.vi():G.red(),-g,-g,g*2,g*2);g*=.5;c.drawImage(G.cy(),-g,-g,g*2,g*2);const r=k.r*1.1+78*z*p;c.globalAlpha=al*al;c.drawImage(shock(k.c?2:1),-r,-r,r*2,r*2);c.globalAlpha=Math.min(1,al*1.4);
     const sd=k.sd+(k.t*26|0)*31,n=s.low?3:k.c?7:5;for(let i=0;i<n;i++){const a=i*6.283/n+k.sd+Math.sin(sd+i*5)*.6,R=(58+70*Math.abs(Math.sin(sd*1.7+i*2.3)))*z,b=R*.18;arc(c,Math.cos(a)*b,Math.sin(a)*b,Math.cos(a+.35)*R,Math.sin(a+.35)*R,2.5*z*(1-t*.6),sd+i,col)}c.restore();c.globalAlpha=1}
   else if(k.k==='ex'){/* fire ball flipbook, solid, not a glow */const f=Math.min(13,Math.floor(Math.pow(t,.82)*14)),r=k.r*1.3;if(k.t<.3){const g=k.r*(2.6-3*k.t),a=1-k.t/.3;c.globalAlpha=a*.75;c.drawImage(G.go(),k.x-g,k.y-g,g*2,g*2)}
     if(!s.low&&k.t<.14){const g=s.W*.7;c.globalAlpha=(1-k.t/.14)*.4;c.drawImage(G.go(),k.x-g,k.y-g,g*2,g*2)}c.globalCompositeOperation='source-over';c.globalAlpha=t<.42?1:1-.62*(t-.42)/.58;/* the smoke is see-through: foes stay readable */if(BO.naturalWidth){c.save();c.translate(k.x,k.y-k.r*.2*t);c.rotate(k.a);c.scale(k.f,1);c.drawImage(BO,(f%7)*320,(f/7|0)*320,320,320,-r,-r,r*2,r*2);c.restore()}c.globalAlpha=1}
   else if(k.k==='sh'){/* shock wave: gold gradient ring that thins out */const p=e2(t),r=k.r*(.4+1.6*p);c.globalAlpha=(1-t)*(1-t)*.9;c.drawImage(shock(0),k.x-r,k.y-r*.94,r*2,r*1.88);c.globalAlpha=1}
   else if(k.k==='db'){/* wreck parts, still burning */if(!s.low)for(let i=1;i<5;i++){const b=i*.026,R=k.r*(.42+.16*i);if(k.t<b)break;c.globalCompositeOperation='source-over';c.globalAlpha=(1-t)*(.5-.09*i);c.drawImage(puff(i<2&&t<.5?1:0),k.x-k.vx*b-R,k.y-k.vy*b-R,R*2,R*2)}c.globalCompositeOperation='source-over';
     if(MI.naturalWidth){c.save();c.translate(k.x,k.y);c.rotate(k.a+k.w*k.t);c.globalAlpha=t>.75?(1-t)/.25:1;const r=k.r;c.drawImage(MI,k.n*200,450,200,200,-r,-r,r*2,r*2);c.restore()}c.globalAlpha=1}
   else if(k.k==='mf'){const r=k.r*(1.2-t*.5);c.globalAlpha=1-t;c.drawImage(k.c===2?G.go():k.c?G.vi():G.red(),k.x-r,k.y-r,r*2,r*2);c.drawImage(G.cy(),k.x-r*.4,k.y-r*.4,r*.8,r*.8);c.globalAlpha=1}
   else if(k.k==='pf'){const r=k.r*(1+2.4*t);c.globalCompositeOperation='source-over';c.globalAlpha=.6*(1-t);c.save();c.translate(k.x,k.y);c.rotate(k.a);c.drawImage(puff(t<.2?1:0),-r,-r,r*2,r*2);c.restore();c.globalAlpha=1}
   else if(k.k==='bo'){/* heavy round: a fat bolt that shrinks into the distance, with a long hot tail */const f=Math.min(1,.22+t*1.7),b=Math.max(0,(t-.25)/.75),L=(q)=>({x:k.x0+(k.x-k.x0)*q,y:k.y0+(k.y-k.y0)*q}),A=L(b),B=L(f),PT=[0,.3,.6,.82,.93,1].map(j=>({x:A.x+(B.x-A.x)*j,y:A.y+(B.y-A.y)*j})),u=k.z,al=t>.6?1-(t-.6)/.4:1,g=(r,z)=>{const g=c.createLinearGradient(A.x,A.y,B.x,B.y+.1);g.addColorStop(0,`rgba(${r},0)`);g.addColorStop(1,`rgba(${r},${z*al})`);return g},w=q=>i=>{const j=[0,.3,.6,.82,.93,1][Math.round(i*5)];return q*(1-.72*f*j)*(.2+.8*j)*(j>.9?j===1?.12:.72:1)*u}/* rounded nose */;
     ribbon(c,PT,w(30),g(k.eye?'255,160,50':'40,130,255',.45));ribbon(c,PT,w(17),g(k.eye?'255,205,100':'70,220,255',.9));ribbon(c,PT,w(8),g('255,255,255',1));if(f<1){const r=(46-30*f)*u;c.drawImage(k.eye?G.go():G.cy(),B.x-r,B.y-r,r*2,r*2);c.drawImage(G.cy(),B.x-r*.5,B.y-r*.5,r,r)}}
   else if(k.k==='im'){if(k.t<0)continue;const r=(k.eye?96:k.hit?66:20)*k.z*(.45+.7*e2(t));c.globalAlpha=1-t;c.drawImage(k.eye?G.go():G.cy(),k.x-r,k.y-r,r*2,r*2);if(k.hit){c.drawImage(G.ring(k.eye?1:2),k.x-r*.72,k.y-r*.72,r*1.44,r*1.44);c.save();c.translate(k.x,k.y);c.rotate(k.a);c.fillStyle=k.eye?'#fff3cf':'#eafdff';for(let i=0;i<3;i++){c.rotate(1.047);dia(c,r*(.75+.25*(i%2)),4.5*k.z*(1-t))}c.restore()}c.globalAlpha=1}
   else if(k.k==='sm'){const r=k.r*(1+1.6*t);c.globalAlpha=.3*(1-t);c.drawImage(G.sm(),k.x-r,k.y-r,r*2,r*2);c.globalAlpha=1}
   else if(k.k==='ca'){/* spent cell, thrown out of the slide */c.globalCompositeOperation='source-over';c.save();c.translate(k.x,k.y);c.rotate(k.a+k.w*k.t);c.globalAlpha=t>.7?(1-t)/.3:1;const l=11*k.z,h=4.2*k.z,g=c.createLinearGradient(0,-h,0,h);g.addColorStop(0,'#fff3c4');g.addColorStop(.45,'#ffc24a');g.addColorStop(1,'#9a5a12');c.fillStyle='#0a0d18';c.fillRect(-l-1.5,-h-1.5,l*2+3,h*2+3);c.fillStyle=g;c.fillRect(-l,-h,l*2,h*2);c.fillStyle='#8df4ff';c.fillRect(l*.35,-h,l*.65,h*2);c.restore();c.globalAlpha=1}}
  c.globalCompositeOperation='source-over'}
 /* a shot that got through lands as the old STARFIRE cut */
 function scars(c){if(!scar.naturalWidth)return;for(const q of tl.SC){const L=Math.hypot(s.W,s.H)*(port()?.3:.42),r=Math.min(1,q.t/.1),f=q.t<.35?1:Math.max(0,1-(q.t-.35)/.6);c.save();c.translate(q.x,q.y);c.rotate(q.a);c.globalAlpha=f;c.globalCompositeOperation='lighter';c.drawImage(scar,0,0,scar.naturalWidth*r,scar.naturalHeight,-L/2,-L/8,L*r,L/4);c.restore()}}
 /* aim ring with the heat meter around it, so the eyes never leave the target; on a phone the meter sits between the guns */
 function cross(c){const g=tl.G,m=tl.mouse,u=U(),x=m?tl.cur.x:g.x,y=m?tl.cur.y:g.y,kick=Math.max(tl.HD[0].s,tl.HD[1].s),r=(17+kick*8)*u,on=tl.F.find(f=>!f.out&&Math.abs(x-f.x)<f.h*.5&&Math.abs(y-f.y)<f.h*.42),eye=on&&Math.hypot(x-on.x,y-on.y)<on.h*.13+5*u;
  if(m||g.look>0){c.globalAlpha=m?(g.lock>0?.4:.95):Math.min(1,g.look*3);c.drawImage(G.ring(eye?1:on?0:2),x-r,y-r,r*2,r*2);const d=4*u;c.drawImage(eye?G.go():G.cy(),x-d*1.6,y-d*1.6,d*3.2,d*3.2);c.globalAlpha=1}
  if(g.h<.02&&!(g.rdy>0))return;const X=m?x:s.W/2,Y=m?y:s.H*.9,R=m?31*u:25*u,a0=Math.PI*.75,sw=Math.PI*1.5,hot=g.lock>0||g.h>.78,bl=g.lock>0?.65+.35*Math.sin(performance.now()/60):1;
  c.lineCap='round';c.lineWidth=(m?7:8)*u;c.strokeStyle='rgba(4,8,18,.72)';c.beginPath();c.arc(X,Y,R,a0,a0+sw);c.stroke();const q=c.createLinearGradient(X-R,0,X+R,0);if(g.rdy>0){q.addColorStop(0,'#8df4ff');q.addColorStop(1,'#ffffff')}else if(hot){q.addColorStop(0,'#ffb347');q.addColorStop(1,'#ff2e50')}else{q.addColorStop(0,'#38f2ff');q.addColorStop(1,'#ffd466')}
  c.globalAlpha=bl*(g.rdy>0?g.rdy/.35:1);c.lineWidth=(m?4:5)*u;c.strokeStyle=q;c.beginPath();c.arc(X,Y,R,a0,a0+sw*(g.rdy>0?1:Math.max(.02,g.h)));c.stroke();c.globalAlpha=1;c.lineCap='butt'}
 function txt(c,t,x,y,z,col){const f=()=>c.font=`800 ${Math.round(z)}px Kanit,"Chakra Petch",sans-serif`;f();const w=c.measureText(t).width+z*.4,m=s.W-24;if(w>m){z*=m/w;f()}/* long translations shrink to the screen */c.textAlign='center';c.lineJoin='round';c.lineWidth=Math.max(4,z*.2);c.strokeStyle='#04060e';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
 /* first-time lesson: 1 shoot a foe, 2 shoot the shot that is coming in */
 function lesson(c){if(tl.les>1||!tl.on)return;const u=U(),z=port()?20:s.H<500?19:27,tx=s.W/2,ty=port()?(s.H<740?s.H*.6:s.H*.205):s.H*(s.H<500?.72:.955),tch=!tl.mouse,pu=1+.12*Math.sin(performance.now()/110);
  if(tl.les===0){const f=tl.F.filter(q=>q.in>=1&&!q.out).sort((x,y)=>y.h-x.h)[0];if(!f)return;txt(c,T(tch?'จิ้มศัตรูเพื่อยิง กดค้างยิงรัว':'คลิกซ้ายยิงศัตรู กดค้างยิงรัว'),tx,ty,z,'#ffd466');const r=f.h*.22*pu;c.drawImage(G.ring(1),f.x-r,f.y-r,r*2,r*2)}
  else{const q=tl.X.reduce((m,x)=>!m||x.u>m.u?x:m,null);if(!q||q.u<.5)return;txt(c,T('ยิงกระสุนที่พุ่งมาให้แตกก่อนถึงยาน'),tx,ty,z,'#fff');const r=(q.r+20*u)*pu;c.drawImage(G.ring(1),q.x-r,q.y-r,r*2,r*2)}}
 /* where the 3 panels sit. PC / landscape = side by side with slanted gutters, portrait = stacked. f = the point of the picture that must stay visible */
 function strips(){const W=s.W,H=s.H,D=s.DPR,key=W+'x'+H+'x'+D;if(tl.SP&&tl.SP.key===key)return tl.SP;if(!PG.naturalWidth)return null;const P=[],v=port(),g=v?Math.min(30,H*.034):16;
  if(v){const m=16,w=W-m*2,h=Math.min((H*.74-g*2)/3,w*.6),y0=(H-(h*3+g*2))/2-6,k=9;for(let i=0;i<3;i++){const y=y0+i*(h+g),a=i?k:0,b=i<2?k:0,d=i%2?-1:1;P.push([[m,y+(d<0?a:0)],[m+w,y+(d<0?0:a)],[m+w,y+h-(d<0?0:b)],[m,y+h-(d<0?b:0)]])}}
  else{const w0=Math.min(W*.88,H*1.72,1500),h=Math.min(H*.56,w0*.36),y=(H-h)/2-H*.03,k=h*.075;let x=(W-w0)/2;for(let i=0;i<3;i++){const w=(w0-g*2)*(i<2?.31:.38)/* the last one is wider: No.37 with his whole arm and the pistol */,a=i?k:0,b=i<2?k:0;P.push([[x+a,y],[x+w+b,y],[x+w-b,y+h],[x-a,y+h]]);x+=w+g}}
  const F=[[.5,.5],[.47,.66],[.5,.54]],A=P.map((p,i)=>{const X=p.map(q=>q[0]),Y=p.map(q=>q[1]),x=Math.min(...X)-8,y=Math.min(...Y)-8,w=Math.max(...X)-x+8,h=Math.max(...Y)-y+8,n=cv(w*D,h*D),c=n.getContext('2d'),path=()=>{c.beginPath();p.forEach((q,j)=>c[j?'lineTo':'moveTo'](q[0]-x,q[1]-y));c.closePath()};c.scale(D,D);c.lineJoin='miter';c.imageSmoothingQuality='high';
   c.save();path();c.fillStyle='#0a0d18';c.fill();c.clip();const k=Math.max(w/1024,h/768),iw=1024*k,ih=768*k,cl=(a,b)=>Math.max(b,Math.min(0,a)),n0=i===2&&v?4:i?i+1:tl.lead?1:0;c.drawImage(PG,n0*1024,0,1024,768,cl(w/2-iw*F[i][0],w-iw),cl(h/2-ih*F[i][1],h-ih),iw,ih);c.restore();
   path();c.strokeStyle='#f6f1e4';c.lineWidth=13;c.stroke();path();c.strokeStyle='#0a0d18';c.lineWidth=6;c.stroke();return{n,x,y,w,h,p}});A.key=key;return tl.SP=A}
 const LINES=()=>[tl.lead?T('หัวหน้าฝูงโดรน ไล่ตามหลังเรามา!'):T('โดรนที่หลุดไป {n} ลำ ย้อนมาไล่หลังเรา!').replace('{n}',tl.missed),T('ปืนยานยิงได้แค่ด้านหน้าค่ะ!'),T('งั้นผมไปยิงเองที่ท้ายยาน')];
 /* ink on cream: 0 = the teller's box, 1 and 2 = speech balloons, the tail points at the mouth */
 function bubble(c,i,q,k){const v=port(),z=v?17:Math.max(14,Math.min(31,tl.SP[1].w*.062)),mw=v?q.w*.62:q.w*.76;c.font=`700 ${z}px Kanit,"Chakra Petch",sans-serif`;const S=LINES()[i],m=q=>c.measureText(q.trim()).width,ws=words(S);let L=[S];if(m(S)>mw){/* two lines of about the same length */let bd=1e9;for(let n=1;n<ws.length;n++){const a=ws.slice(0,n).join(''),b=ws.slice(n).join('');if(!/^[\s!?.,、。，！？]|^\s*$/.test(b)){const d=Math.max(m(a),m(b))+(/\s$/.test(a)?-z*2:0);if(d<bd){bd=d;L=[a,b]}}}}
  const tw=Math.max(...L.map(l=>c.measureText(l.trim()).width)),lh=z*1.32,bw=tw+z*1.7,bh=lh*L.length+z*.85,up=i===0,bx=v?(i?q.x+q.w-bw/2-14:q.x+bw/2+14):q.x+q.w/2+(up?-q.w*.06:0),by=up?q.y+8+bh*.06:q.y+q.h-8+(v?bh*.1:bh*.12);
  c.save();c.translate(bx,by);const e=k<.6?ease(k/.6)*1.07:1.07-.07*ease((k-.6)/.4);c.scale(e,e);c.lineJoin='round';const box=()=>{c.beginPath();if(up){c.moveTo(-bw/2-3,-bh/2+3);c.lineTo(bw/2,-bh/2-3);c.lineTo(bw/2+3,bh/2-2);c.lineTo(-bw/2,bh/2+3);c.closePath()}else{const r=bh*.46,d=i===2&&!v?1:-1,tx=d*bw*.12;c.moveTo(-bw/2+r,-bh/2);c.lineTo(tx-z*.55,-bh/2);c.lineTo(tx+d*z*.7,-bh/2-z*1.05);c.lineTo(tx+z*.55,-bh/2);c.lineTo(bw/2-r,-bh/2);c.arc(bw/2-r,0,bh/2,-1.571,1.571);c.lineTo(-bw/2+r,bh/2);c.arc(-bw/2+r,0,bh/2,1.571,4.712);c.closePath()}};
  box();c.strokeStyle='#0a0d18';c.lineWidth=7;c.stroke();box();const g=c.createLinearGradient(0,-bh/2,0,bh/2);up?(g.addColorStop(0,'#ffe9a8'),g.addColorStop(1,'#ffc95a')):(g.addColorStop(0,'#ffffff'),g.addColorStop(1,'#ece6d6'));c.fillStyle=g;c.fill();c.fillStyle='#0a0d18';c.textAlign='center';c.textBaseline='middle';L.forEach((l,j)=>c.fillText(l.trim(),0,(j-(L.length-1)/2)*lh+z*.04));c.textBaseline='alphabetic';c.restore()}
 function comic(c){const A=strips(),W=s.W,H=s.H,out=tl.ph==='in'?tl.t/C.turn*2:0;if(tl.ph==='story'||out<1){const d=tl.ph==='story'&&tl.pn===0?Math.min(1,tl.pt/.2):1;c.fillStyle=`rgba(3,6,16,${.66*d})`;c.fillRect(-60,-60,W+120,H+120)}if(!A||out>=1)return;
  c.save();if(out>0){/* dive into the last panel */const q=A[2],e=ease(out),z=1+e*1.5;c.translate(W/2,H/2);c.scale(z,z);c.translate(-W/2-(q.x+q.w/2-W/2)*e,-H/2-(q.y+q.h/2-H/2)*e)}
  A.forEach((q,i)=>{if(i>tl.pn)return;const t=i<tl.pn?9:tl.pt,k=1-Math.pow(1-Math.min(1,t/.24),3),v=port(),dx=v?(i%2?1:-1)*(1-k)*W*.5:(i-1)*(1-k)*W*.3,dy=v||i!==1?0:(1-k)*H*.4,j=i===0&&t<.34?Math.sin(t*90)*5*(1-t/.34):0;c.globalAlpha=Math.min(1,t/.1);c.drawImage(q.n,q.x+dx+j,q.y+dy,q.w,q.h)});c.globalAlpha=1;
  A.forEach((q,i)=>{const t=i<tl.pn?9:tl.pt-.16;if(i<=tl.pn&&t>0)bubble(c,i,q,Math.min(1,t/.2))});c.restore();
  if(tl.ph==='story'){const q=A[port()?2:1];c.globalAlpha=.75*Math.min(1,tl.pn+tl.pt);c.font=`600 ${port()?14:16}px Kanit,sans-serif`;c.textAlign='center';c.fillStyle='#cfe6f5';c.fillText(T(tl.mouse?'คลิกเพื่อไปต่อ':'แตะเพื่อไปต่อ'),W/2,Math.min(H-14,q.y+q.h+(port()?44:Math.max(58,Math.min(31,q.w*.062)*2.75))));c.globalAlpha=1}}
 /* over the normal top-down view: alarm (red light from behind, drones and their shots at the ship's tail), then the panels, then the dark blink of the turn */
 tl.over=c=>{const W=s.W,H=s.H;if(tl.ph==='warn'){const k=Math.min(1,tl.t/.8),pu=.55+.45*Math.sin(tl.t*11),h=H*(.16+.1*k),g=c.createLinearGradient(0,H-h,0,H),p=s.ship,z=port()?74:104*U();g.addColorStop(0,'rgba(255,40,80,0)');g.addColorStop(.6,`rgba(255,40,80,${.22*pu})`);g.addColorStop(1,`rgba(255,70,90,${.62*pu})`);c.fillStyle=g;c.fillRect(0,H-h,W,h);
   for(const q of tl.AL){const y=q.y+(p.y+26-q.y)*q.u,x=q.x+(q.tx-q.x)*q.u,w=z*.5,l=z*1.2;if(LA.naturalWidth){c.save();c.translate(x,y);c.rotate(Math.PI);c.globalCompositeOperation='lighter';c.drawImage(LA,(Math.floor(tl.t*30)%4)*160,0,160,448,-w/2,-l*.8,w,l);c.restore()}}
   for(const [i,d] of[-1,1,0].entries()){const b=tl.lead&&i===2,im=art(b?'raven':'hornet'),q=ease((tl.t-i*.1)/.55),a=z*(b?1.35:1),x=p.x+d*(port()?W*.2:Math.min(150,W*.1)),y=H+a*.6-(a*(b?1.12:1)+(port()?H*.03:0))*q+Math.sin(tl.t*7+i)*3;if(im.naturalWidth)c.drawImage(im,Math.max(a*.5,Math.min(W-a*.5,x))-a/2,y-a*.42,a,a*im.naturalHeight/im.naturalWidth)}
   txt(c,T('โดนโจมตีจากด้านหลัง!'),W/2,H*.42,port()?27:44,'#ff6a80')}
  if(tl.ph==='story'||(tl.ph==='in'&&!tl.view))comic(c);
  if(tl.dark>0){c.fillStyle=`rgba(3,6,16,${tl.dark})`;c.fillRect(-60,-60,W+120,H+120)}};
 tl.spark=(c,q)=>{const g=q.c==='#ffd466'?G.go():q.c==='#38f2ff'||q.c==='#8df4ff'?G.cy():G.red(),r=q.r*3.4;c.drawImage(g,q.x-r,q.y-r,r*2,r*2)};/* soft round sparks instead of squares */
 tl.label=()=>`${tl.lead?T('หัวหน้าฝูง'):T('เหลือ {n} ลำ').replace('{n}',tl.left+tl.F.length)}`;
 return tl}
window.WTAIL={make,C};
})();
