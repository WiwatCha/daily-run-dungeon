/* ============================================================================
   STARLIGHT WARP · REAR WATCH (prototype, TUM 24 Dec 2026). A random event in the middle of the flight: drones the player let slip past
   come back and chase the ship. The camera turns to the tail and the player fights in first person. OFF in the live game
   (js/src/39l-warp.js TAIL_ON, ?tail=1). Used only by js/warp.js:  s.tl = WTAIL.make(s, api, opts)
   One verb: shoot (TUM 25 Dec 08:03; the sword + pistol version is in commit 9173763).
   - Two big pistols, one in each hand, take turns. Left click (hold = keeps firing) at the pointer; phone = tap or hold, the shot goes exactly where the finger is.
   - The same shot does everything: it takes foe HP (red eye = x2) and it breaks an incoming shot in the air. A shot that gets through costs 1 hull.
   - No ammo. Every shot adds heat; full heat = both guns vent for C.lock seconds, then they are ready again. A broken enemy shot gives a little heat back.
   opts: {at, miss (forced number of slipped drones), lesson (bool), onLesson()}
   ========================================================================== */
(function(){
'use strict';
const C={at:60,warn:3,turn:1,dur:34,fly:2.05,flyLead:2.05,open:.34,lead:3,packMax:12,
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
 ring:k=>{if(ART['ring'+k])return ART['ring'+k];/* 0 red, 1 gold, 2 blue */const c=cv(256,256),g=c.getContext('2d'),r=g.createLinearGradient(20,20,236,236);const st=k===2?['#ffffff','#8df4ff','#2f9bff']:k?['#fff8dc','#ffd466','#ff9a2b']:['#ffd9a0','#ff7a5a','#ff3858'];st.forEach((x,i)=>r.addColorStop(i/2,x));g.strokeStyle=r;g.lineWidth=k===1?11:8;g.beginPath();g.arc(128,128,118,0,7);g.stroke();return ART['ring'+k]=c}};
/* tapered ribbon through points; w(t) = half width */
function ribbon(c,p,w,fill){const n=p.length;if(n<2)return;const L=[],R=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,h=w(i/(n-1));L.push(p[i].x-dy/d*h,p[i].y+dx/d*h);R.push(p[i].x+dy/d*h,p[i].y-dx/d*h)}
 c.fillStyle=fill;c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();c.fill()}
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
 const art=n=>api.img(`art/foes/${n}.webp`),gun=api.img('art/ui/mc_twin_gun.webp'),scar=api.img('art/fx/starfire_sym.webp');['hornet','hornet_dazed','raven','raven_dazed'].forEach(art);

 /* ---- timeline ---- */
 function go(ph){tl.ph=ph;tl.t=0}
 function begin(){go('warn');const m=o.miss!=null?o.miss:(s.miss||0);tl.missed=m;tl.lead=m<C.lead;tl.left=tl.lead?1:Math.min(C.packMax,m);tl.n=tl.left;['alert','tailgun','hit','shield','reload','ekill','boom','sfdmg'].forEach(n=>snd(n,0));snd('alert',.5);
  api.nova('panic',tl.lead?'มีตัวหนึ่งไล่หลังมา! หัวหน้าฝูงโดรนค่ะ!':T('โดรนที่หลุดไป {n} ลำกลับมาไล่ท้ายเรา!').replace('{n}',m))}
 function swapIn(){tl.view=true;s.coins+=s.PK.a.filter(q=>q.k==='coin').length;['B','EB','E','BL','PK','L','LK','HS','FX','POP'].forEach(k=>s[k].clear());s.root.classList.add('tail');tl.cur.x=s.W*.56;tl.cur.y=s.H*.46}
 function swapOut(){tl.view=false;s.root.classList.remove('tail');['FX','POP'].forEach(k=>s[k].clear());tl.X=[];tl.F=[];tl.V=[];tl.K=[];tl.SC=[];up();const p=s.ship;p.x=p.tx=s.W/2;p.ty=s.H*.78;p.y=s.H+60;p.inv=1.2;s.touch=null}
 function spawn(k,slot){const Z=slots()[slot]||slots()[0];tl.F.push({k,slot,x:s.W/2,y:s.H*.4,h:4,in:0,ph:Math.random()*6,hp:C.hp[k],mx:C.hp[k],cd:k==='lead'?1.1:.7+Math.random()*.9,tell:0,q:0,hf:0,st:0,fx:Z[0],fy:Z[1],fh:Z[2]})}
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
  if(tl.ph==='warn'){if(tl.t>=C.warn)go('in');return false}
  if(tl.ph==='in'){const k=tl.t/C.turn;tl.dark=k<.5?ease(k*2):ease(2-k*2);if(!tl.view){s.ship.inv=.5;if(k>=.5)swapIn()}tl.k=tl.view?1:0;if(k>=1){tl.dark=0;tl.on=true;go('on')}if(tl.view){world(dt);return true}return false}
  if(tl.ph==='on'){s.t+=dt;world(dt);return true}
  if(tl.ph==='out'){const w=.9,k=(tl.t-w)/C.turn;if(k>0){tl.dark=k<.5?ease(k*2):ease(2-k*2);if(tl.view&&k>=.5)swapOut()}tl.k=tl.view?1:0;if(k>=1){tl.dark=0;go('end');if(o.after)o.after(tl)}if(tl.view){s.t+=dt;world(dt);return true}return false}
  return false};
 tl.abort=()=>{if(tl.view)swapOut();tl.ph='end';tl.on=false;tl.dark=0;tl.k=0};
 tl.quiet=()=>tl.ph==='warn'||tl.ph==='in';/* no new rocks while the alarm runs */

 /* ---- the fight ---- */
 function shoot(f,i,n){const W=s.W,H=s.H,band=port()?[.17,.83,.55,.7]:[.2,.8,.56,.74];let x,y;
  if(n>1){const a=(i-(n-1)/2)/(n-1||1);x=f.ax+a*(n>=5?.56:.42);y=f.ay+(.5-Math.abs(a))*.12*(f.dir||1)}
  else{let tr=0;do{x=band[0]+Math.random()*(band[1]-band[0]);y=band[2]+Math.random()*(band[3]-band[2])}while(++tr<9&&tl.X.some(q=>Math.hypot(q.tx/W-x,(q.ty/H-y)*(H/W))<.2))}
  tl.X.push({f,sx:f.x,sy:f.y+f.h*.1,tx:Math.max(band[0],Math.min(band[1],x))*W,ty:Math.max(.5,Math.min(band[3]+.02,y))*H,u:0,T:f.k==='lead'?C.flyLead:C.fly-(tl.el>16?.18:0),x:f.x,y:f.y,r:3});api.sfx(300,.16,'sawtooth',.035,130)}
 function kill(f){tl.F.splice(tl.F.indexOf(f),1);tl.kill++;if(f.k!=='sat')s.kills++;const g=C.coin[f.k];s.coins+=g;const big=f.k==='lead';api.burst(f.x,f.y,'#ff5a4a',big?60:22,big?520:300);api.burst(f.x,f.y,'#ffd466',big?40:14,big?420:240);
  tl.V.push({x:f.x,y:f.y,r:f.h*(big?1.5:.95),t:0,T:big?.8:.45});api.pop(f.x,f.y-f.h*.5,'+'+g,'#ffd466',big?30:18);s.shake=big?24:9;s.stop=big?.1:.035;snd('ekill',.55,big?.7:1);if(big)snd('boom',.7);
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
   if(f.tell>0){f.tell-=dt;if(f.tell<=0){f.n=f.k==='lead'?(f.hp<f.mx*.5&&(f.w=(f.w||0)+1)%2?3:2):(tl.el>12&&Math.random()<.5?2:1);f.q=f.n;f.qt=0;f.dir=Math.random()<.5?1:-1;f.rev=Math.random()<.5;f.ax=.36+Math.random()*.28;f.ay=.6}}
   else if(f.q>0){f.qt-=dt;if(f.qt<=0){const i=f.n-f.q;shoot(f,f.rev?f.n-1-i:i,f.k==='lead'?f.n:1);f.q--;f.qt=.42;if(!f.q)f.cd=f.k==='lead'?2:1.9+Math.random()*1.2}}
   else{f.cd-=dt;const cap=tl.el<9?1:tl.el<20?2:3;if(f.cd<=0){if(f.k==='lead'||tl.F.filter(z=>z.tell>0||z.q>0).length+tl.X.length<cap)f.tell=.55;else f.cd=.18}}}
  /* shots: ease-in on u = perspective */
  for(let i=tl.X.length-1;i>=0;i--){const q=tl.X[i];q.u+=dt/q.T;const e=Math.pow(Math.min(1.05,q.u),1.9);q.x=q.sx+(q.tx-q.sx)*e;q.y=q.sy+(q.ty-q.sy)*e;q.r=(4+(port()?22:30)*e)*u;
   if(q.u>=1.06){tl.X.splice(i,1);if(tl.on){const p=s.ship,hx=p.x,hy=p.y,d0=s.dmg;p.x=q.x;p.y=q.y;api.hurt();p.x=hx;p.y=hy;s.shake=16;tl.chain=0;if(s.dmg>d0){tl.hit++;tl.SC.push({x:q.x,y:q.y,a:-.7+Math.random()*.5+(Math.random()<.5?1.1:0),t:0});snd('sfdmg',.85)}}}}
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
 /* an enemy shot broken in the air */
 function breakShot(q){const u=U(),z=(port()?.62:1)*u;tl.X.splice(tl.X.indexOf(q),1);tl.caught++;tl.chain++;tl.chT=2;tl.best=Math.max(tl.best,tl.chain);tl.G.h=Math.max(0,tl.G.h-C.save);
  s.shake=Math.max(s.shake,5);s.stop=Math.max(s.stop,.025);/* the pitch climbs with every shot broken in a row */snd('hit',.6,Math.pow(2,Math.min(tl.chain-1,8)/12)*1.1);
  tl.K.push({k:'br',x:q.x,y:q.y,r:q.r,z,t:0,T:.34,a:Math.random()*6});for(const d of[-1,1])tl.K.push({k:'half',x:q.x,y:q.y,r:q.r,d,vx:d*300*z,vy:-110*z,g:420*z,t:0,T:.38});spray(q.x,q.y,s.low?6:16,520,1,z);
  api.pop(q.x,q.y-q.r-12,'สกัดได้!','#8df4ff',port()?17:23);if(tl.les===1){tl.les=9;if(o.onLesson)o.onLesson()}}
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
  drawArms(c);
  /* shots, near ones on top */
  for(const q of tl.X.slice().sort((a,b)=>a.u-b.u)){const near=q.u>=C.open,r=q.r,g=r*2.6;if(!low){c.globalCompositeOperation='lighter';c.drawImage(G.red(),q.x-g,q.y-g,g*2,g*2);c.globalCompositeOperation='source-over'}c.drawImage(G.orb(),q.x-r,q.y-r,r*2,r*2);
   if(near){/* ring = can be shot now, closing in = time left */const R=r*(1.12+1.9*Math.max(0,1-q.u));c.globalAlpha=Math.min(1,(q.u-C.open)*8);c.drawImage(G.ring(q.u>.76?1:0),q.x-R,q.y-R,R*2,R*2);c.globalAlpha=1}}
  for(const v of tl.V){const k=v.t/v.T,r=v.r*(.35+.9*(1-(1-k)*(1-k)));c.globalCompositeOperation='lighter';c.globalAlpha=(1-k);c.drawImage(G.go(),v.x-r,v.y-r,r*2,r*2);c.globalAlpha=(1-k)*.8;c.drawImage(G.ring(1),v.x-r*.8,v.y-r*.8,r*1.6,r*1.6);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
  sparks(c);scars(c);if(tl.on)cross(c);
  lesson(c)};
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
 function sparks(c){const e2=t=>1-(1-t)*(1-t)*(1-t);for(const k of tl.K){const t=k.t/k.T;c.globalCompositeOperation='lighter';
   if(k.k==='sp'){const a=Math.atan2(k.vy,k.vx),l=Math.max(k.r*2,Math.hypot(k.vx,k.vy)*.035);c.save();c.translate(k.x,k.y);c.rotate(a);const g=c.createLinearGradient(-l,0,k.r,0);g.addColorStop(0,k.c?'rgba(255,140,40,0)':'rgba(40,140,255,0)');g.addColorStop(1,k.c?`rgba(255,236,170,${1-t})`:`rgba(205,248,255,${1-t})`);c.fillStyle=g;dia(c,l,k.r*(1-t*.5));c.restore()}
   else if(k.k==='br'){/* enemy shot bursts: ring + crossed flash */const p=e2(Math.min(1,k.t/.16)),al=1-t;c.save();c.translate(k.x,k.y);c.globalAlpha=al;let r=(k.r*1.6+80*k.z*p);c.drawImage(G.go(),-r*1.2,-r*1.2,r*2.4,r*2.4);c.drawImage(G.ring(2),-r,-r,r*2,r*2);c.rotate(k.a);for(const a of[0,1.57]){c.save();c.rotate(a);const L=(60+130*p)*k.z,g=c.createLinearGradient(-L,0,L,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,'rgba(255,250,235,1)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;dia(c,L,7*k.z*(1-t));c.restore()}c.restore();c.globalAlpha=1}
   else if(k.k==='half'){/* the shot cut in two */c.save();c.translate(k.x,k.y);c.rotate(k.d*(1+k.t*7));c.globalAlpha=1-t;const r=k.r;c.drawImage(G.red(),-r*1.6,-r,r*3.2,r*2);c.beginPath();c.rect(-r,k.d>0?0:-r,r*2,r);c.clip();c.drawImage(G.orb(),-r,-r,r*2,r*2);c.restore();c.globalAlpha=1}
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
 function txt(c,t,x,y,z,col){c.font=`800 ${Math.round(z)}px Kanit,"Chakra Petch",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=Math.max(4,z*.2);c.strokeStyle='#04060e';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
 /* first-time lesson: 1 shoot a foe, 2 shoot the shot that is coming in */
 function lesson(c){if(tl.les>1||!tl.on)return;const u=U(),z=port()?20:s.H<500?19:27,tx=s.W/2,ty=port()?s.H*.205:s.H*(s.H<500?.72:.955),tch=!tl.mouse,pu=1+.12*Math.sin(performance.now()/110);
  if(tl.les===0){const f=tl.F.filter(q=>q.in>=1&&!q.out).sort((x,y)=>y.h-x.h)[0];if(!f)return;txt(c,T(tch?'จิ้มศัตรูเพื่อยิง กดค้างยิงรัว':'คลิกซ้ายยิงศัตรู กดค้างยิงรัว'),tx,ty,z,'#ffd466');const r=f.h*.22*pu;c.drawImage(G.ring(1),f.x-r,f.y-r,r*2,r*2)}
  else{const q=tl.X.reduce((m,x)=>!m||x.u>m.u?x:m,null);if(!q||q.u<.5)return;txt(c,T('ยิงกระสุนที่พุ่งมาให้แตกก่อนถึงยาน'),tx,ty,z,'#fff');const r=(q.r+20*u)*pu;c.drawImage(G.ring(1),q.x-r,q.y-r,r*2,r*2)}}
 /* alarm over the normal top-down view: red light from behind + countdown; and the dark blink of the turn */
 tl.over=c=>{const W=s.W,H=s.H;if(tl.ph==='warn'){const k=tl.t/C.warn,pu=.55+.45*Math.sin(tl.t*9),h=H*(.16+.1*k),g=c.createLinearGradient(0,H-h,0,H);g.addColorStop(0,'rgba(255,40,80,0)');g.addColorStop(.6,`rgba(255,40,80,${.2*pu})`);g.addColorStop(1,`rgba(255,70,90,${.6*pu})`);c.fillStyle=g;c.fillRect(0,H-h,W,h);
   txt(c,T('ศัตรูไล่หลัง!'),W/2,H*.44,port()?30:44,'#ff5a74');txt(c,String(Math.max(1,Math.ceil(C.warn-tl.t))),W/2,H*.44+(port()?52:74),port()?44:64,'#fff')}
  if(tl.dark>0){c.fillStyle=`rgba(3,6,16,${tl.dark})`;c.fillRect(-60,-60,W+120,H+120)}};
 tl.spark=(c,q)=>{const g=q.c==='#ffd466'?G.go():q.c==='#38f2ff'||q.c==='#8df4ff'?G.cy():G.red(),r=q.r*3.4;c.drawImage(g,q.x-r,q.y-r,r*2,r*2)};/* soft round sparks instead of squares */
 tl.label=()=>`${tl.lead?T('หัวหน้าฝูง'):T('เหลือ {n} ลำ').replace('{n}',tl.left+tl.F.length)}`;
 return tl}
window.WTAIL={make,C};
})();
