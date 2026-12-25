/* ============================================================================
   STARLIGHT WARP · REAR WATCH (prototype, TUM 24 Dec 2026). A random event in the middle of the flight: drones the player let slip past
   come back and chase the ship. The camera turns to the tail and the player fights in first person. OFF in the live game
   (js/src/39l-warp.js TAIL_ON, ?tail=1). Used only by js/warp.js:  s.tl = WTAIL.make(s, api, opts)
   Two hands (TUM 24 Dec 23:35), with the sword and gun effects + sounds of the retired card fight (branch archive/card-fight: js/qte.js mkArm / mkLB,
   js/fx.js katana / clash / shoot, sounds eswish, swordhit, sparry, pew, sfdmg):
   - RIGHT hand, energy sword: right click = one slash at the pointer (hold and drag = longer slash); phone = swipe. A slash that meets an incoming shot when it
     is close parries it: gun ammo +2. Last moment = PERFECT: ammo +4 and the shot flies back into the foe that fired it. Too early = the slash bounces off.
     A shot nobody parries costs 1 hull.
   - LEFT hand, pistol: left click (hold = keeps firing; TUM 25 Dec: most PC players know left = shoot, opts.swap = the first layout) at the pointer; phone = tap, the shot goes exactly where the finger tapped. Takes foe HP, the red eye = x2.
     The gun holds 20 rounds and reloads itself, 1 a second, also while firing (TUM 24 Dec 23:52); parries add more.
   opts: {swap (left = sword), assist (sword finds the shot), at, miss (forced number of slipped drones), lesson (bool), onLesson()}
   ========================================================================== */
(function(){
'use strict';
const C={at:60,warn:3,turn:1,dur:34,fly:1.7,flyLead:1.6,early:.16,open:.36,perfect:.76,stroke:1.15,cool:.16,click:.26,lead:3,packMax:12,
 mag:20,ammo:20,autoT:1,par:2,perf:4,rof:.17,eye:2,back:3,
 hp:{hornet:6,sat:3,lead:56},coin:{hornet:6,sat:3,lead:36}};
/* the five sword-arm pictures of the old fight: emitter point in the picture (0..1) and the hilt's own tilt in degrees */
const POSE=[['',.495,.103,0],['_l',.187,.191,-42],['_r',.768,.173,28],['_w',.851,.39,32],['_f',.126,.691,-100]].map(([k,x,y,a])=>({k,x,y,a}));
const SLOT={pc:[[.27,.37,170],[.47,.27,118],[.66,.4,236],[.81,.29,140]],ph:[[.21,.37,118],[.52,.28,88],[.73,.43,146]]};
const SND={},REQ={};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const ART={};
/* soft round glow, many shades, drawn once per colour */
function glow(k,stops){if(ART[k])return ART[k];const c=cv(128,128),g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);for(const [o,cl] of stops)r.addColorStop(o,cl);g.fillStyle=r;g.fillRect(0,0,128,128);return ART[k]=c}
const G={red:()=>glow('red',[[0,'rgba(255,150,165,.85)'],[.4,'rgba(255,50,88,.34)'],[1,'rgba(255,40,80,0)']]),cy:()=>glow('cy',[[0,'rgba(190,252,255,.8)'],[.35,'rgba(56,220,255,.32)'],[1,'rgba(30,120,255,0)']]),
 go:()=>glow('go',[[0,'rgba(255,244,205,.85)'],[.35,'rgba(255,196,80,.36)'],[1,'rgba(255,120,30,0)']]),
 orb:()=>{if(ART.orb)return ART.orb;const c=cv(128,128),g=c.getContext('2d'),r=g.createRadialGradient(46,42,0,64,64,62);r.addColorStop(0,'#fff');r.addColorStop(.28,'#ffc4ce');r.addColorStop(.62,'#ff3858');r.addColorStop(1,'#7a0c26');g.fillStyle=r;g.beginPath();g.arc(64,64,62,0,7);g.fill();return ART.orb=c},
 ring:k=>{if(ART['ring'+k])return ART['ring'+k];/* 0 red, 1 gold, 2 blue */const c=cv(256,256),g=c.getContext('2d'),r=g.createLinearGradient(20,20,236,236);const st=k===2?['#ffffff','#8df4ff','#2f9bff']:k?['#fff8dc','#ffd466','#ff9a2b']:['#ffd9a0','#ff7a5a','#ff3858'];st.forEach((x,i)=>r.addColorStop(i/2,x));g.strokeStyle=r;g.lineWidth=k===1?11:8;g.beginPath();g.arc(128,128,118,0,7);g.stroke();return ART['ring'+k]=c}};
/* tapered ribbon through points; w(t) = half width */
function ribbon(c,p,w,fill){const n=p.length;if(n<2)return;const L=[],R=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,h=w(i/(n-1));L.push(p[i].x-dy/d*h,p[i].y+dx/d*h);R.push(p[i].x+dy/d*h,p[i].y-dx/d*h)}
 c.fillStyle=fill;c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();c.fill()}
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);

function make(s,api,o){o=o||{};
 const T=s.T,tl={ph:'wait',view:false,on:false,k:0,dark:0,t:0,el:0,at:o.at==null?C.at:o.at,F:[],X:[],H:[],V:[],left:0,lead:false,n:0,kill:0,perf:0,caught:0,hit:0,early:0,best:0,
  cur:{x:0,y:0,down:false,id:null,t:0,cd:0,pts:[],n:0},A:{hx:null,ang:11,lift:0,tx:null,ty:0,pose:0,t:0,hold:0,wind:0,fol:0,hs:[]},G:{ammo:C.ammo,cd:0,on:false,x:0,y:0,rk:0,ang:0,re:0,dry:0,shots:0},K:[],TR:[],SC:[],chain:0,chT:0,taps:{},mouse:typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches?1:0,les:o.lesson?0:9,lesT:0,C};
 const snd=(n,v,r)=>{if(s.muted)return;const a=api.ac();if(!a)return;if(!SND[n]){if(!REQ[n]){REQ[n]=1;fetch('audio/sfx/'+n+'.mp3').then(q=>q.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(d=>{SND[n]=d}).catch(()=>{})}return}
  try{const q=a.createBufferSource(),g=a.createGain();q.buffer=SND[n];q.playbackRate.value=r||1;g.gain.value=v;q.connect(g);g.connect(a.destination);q.start()}catch(e){}};
 const U=()=>s.W<s.H?s.W/390:Math.min(s.H/768,s.W/1000),port=()=>s.W<s.H,slots=()=>port()?SLOT.ph:SLOT.pc;
 const art=n=>api.img(`art/foes/${n}.webp`),arms=POSE.map(p=>api.img('art/ui/mc_sword_arm'+p.k+'.webp')),garm=api.img('art/ui/mc_gun_arm.webp'),scar=api.img('art/fx/starfire_sym.webp');['hornet','hornet_dazed','raven','raven_dazed'].forEach(art);

 /* ---- timeline ---- */
 function go(ph){tl.ph=ph;tl.t=0}
 function begin(){go('warn');const m=o.miss!=null?o.miss:(s.miss||0);tl.missed=m;tl.lead=m<C.lead;tl.left=tl.lead?1:Math.min(C.packMax,m);tl.n=tl.left;['alert','sparry','swordhit','eswish','pew','reload','ekill','boom','sfdmg'].forEach(n=>snd(n,0));snd('alert',.5);
  api.nova('panic',tl.lead?'มีตัวหนึ่งไล่หลังมา! หัวหน้าฝูงโดรนค่ะ!':T('โดรนที่หลุดไป {n} ลำกลับมาไล่ท้ายเรา!').replace('{n}',m))}
 function swapIn(){tl.view=true;s.coins+=s.PK.a.filter(q=>q.k==='coin').length;['B','EB','E','BL','PK','L','LK','HS','FX','POP'].forEach(k=>s[k].clear());s.root.classList.add('tail');tl.cur.x=s.W*.56;tl.cur.y=s.H*.46}
 function swapOut(){tl.view=false;s.root.classList.remove('tail');['FX','POP'].forEach(k=>s[k].clear());tl.X=[];tl.F=[];tl.V=[];tl.K=[];tl.TR=[];tl.SC=[];up();const p=s.ship;p.x=p.tx=s.W/2;p.ty=s.H*.78;p.y=s.H+60;p.inv=1.2;s.touch=null}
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
  tl.X.push({f,sx:f.x,sy:f.y+f.h*.1,tx:Math.max(band[0],Math.min(band[1],x))*W,ty:Math.max(.5,Math.min(band[3]+.02,y))*H,u:0,T:f.k==='lead'?C.flyLead:C.fly-(tl.el>16?.18:0),x:f.x,y:f.y,r:3,bad:0});api.sfx(300,.16,'sawtooth',.035,130)}
 function kill(f){tl.F.splice(tl.F.indexOf(f),1);tl.kill++;if(f.k!=='sat')s.kills++;const g=C.coin[f.k];s.coins+=g;const big=f.k==='lead';api.burst(f.x,f.y,'#ff5a4a',big?60:22,big?520:300);api.burst(f.x,f.y,'#ffd466',big?40:14,big?420:240);
  tl.V.push({x:f.x,y:f.y,r:f.h*(big?1.5:.95),t:0,T:big?.8:.45});api.pop(f.x,f.y-f.h*.5,'+'+g,'#ffd466',big?30:18);s.shake=big?24:9;s.stop=big?.1:.035;snd('ekill',.55,big?.7:1);if(big)snd('boom',.7);
  if(tl.lead?big:!tl.F.length&&!tl.left){if(big)tl.F.slice().forEach(q=>{tl.V.push({x:q.x,y:q.y,r:q.h,t:0,T:.4})}),tl.F=[];finish(true)}}
 function world(dt0){const W=s.W,H=s.H,u=U(),cur=tl.cur;let sl=1;
  const near=tl.X.reduce((a,q)=>Math.max(a,q.u),0);if(tl.les===0&&near>.78)sl=.06;if(tl.les===1&&tl.F.some(f=>f.in>=1))sl=.3;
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
   if(f.tell>0){f.tell-=dt;if(f.tell<=0){f.n=f.k==='lead'?(f.hp<f.mx*.5&&(f.w=(f.w||0)+1)%2?4:3):(tl.el>12&&Math.random()<.5?2:1);f.q=f.n;f.qt=0;f.dir=Math.random()<.5?1:-1;f.rev=Math.random()<.5;f.ax=.36+Math.random()*.28;f.ay=.6}}
   else if(f.q>0){f.qt-=dt;if(f.qt<=0){const i=f.n-f.q;shoot(f,f.rev?f.n-1-i:i,f.k==='lead'?f.n:1);f.q--;f.qt=.3;if(!f.q)f.cd=f.k==='lead'?1.8:1.7+Math.random()*1.2}}
   else{f.cd-=dt;const cap=tl.el<8?1:2;if(f.cd<=0){if(f.k==='lead'||tl.F.filter(z=>z.tell>0||z.q>0).length+tl.X.length<cap)f.tell=.55;else f.cd=.18}}}
  /* shots: ease-in on u = perspective */
  for(let i=tl.X.length-1;i>=0;i--){const q=tl.X[i];q.u+=dt/q.T*(q.bad?1.1:1);const e=Math.pow(Math.min(1.05,q.u),1.9);q.x=q.sx+(q.tx-q.sx)*e;q.y=q.sy+(q.ty-q.sy)*e;q.r=(4+(port()?22:30)*e)*u;
   if(q.u>=1.06){tl.X.splice(i,1);if(tl.on){const p=s.ship,hx=p.x,hy=p.y,d0=s.dmg;p.x=q.x;p.y=q.y;api.hurt();p.x=hx;p.y=hy;s.shake=16;tl.chain=0;if(s.dmg>d0){tl.hit++;tl.SC.push({x:q.x,y:q.y,a:-.7+Math.random()*.5+(Math.random()<.5?1.1:0),t:0});snd('sfdmg',.85)}}}}
  /* sword stroke + its trails */
  if(cur.cd>0)cur.cd-=dt0;if(tl.chT>0&&(tl.chT-=dt0)<=0)tl.chain=0;if(cur.down){cur.t+=dt0;if(cur.t>C.stroke)endStroke()}
  for(let i=tl.TR.length-1;i>=0;i--){const q=tl.TR[i];if(q.arc&&q.t<.09){q.t+=dt0;const n=Math.min(q.full.length,Math.ceil(q.full.length*q.t/.09));q.p=q.full.slice(0,n);if(q.t>=.09)shards(q)}else if(q.live){const z=performance.now();if(z-q.last>90&&q.p.length>2)q.p.splice(0,1)}else q.f+=dt0/.5;if(q.f>=1)tl.TR.splice(i,1)}
  for(let i=tl.K.length-1;i>=0;i--){const k=tl.K[i];k.t+=dt0;if(k.t>=k.T)tl.K.splice(i,1);else if(k.vx!=null){k.x+=k.vx*dt0;k.y+=k.vy*dt0;k.vx*=.94;k.vy=k.vy*.94+(k.g||0)*dt0}}
  for(let i=tl.SC.length-1;i>=0;i--)if((tl.SC[i].t+=dt0)>.95)tl.SC.splice(i,1);
  for(let i=tl.V.length-1;i>=0;i--){const v=tl.V[i];v.t+=dt0;if(v.back){const k=Math.min(1,v.t/v.T),f=v.f;if(tl.F.includes(f)){v.x1=f.x;v.y1=f.y}v.x=v.x0+(v.x1-v.x0)*k;v.y=v.y0+(v.y1-v.y0)*k;if(k>=1){tl.V.splice(i,1);if(tl.F.includes(f)&&!f.out){damage(f,C.back,v.x,v.y,1);api.burst(v.x,v.y,'#ffd466',16,320)}}}else if(v.t>=v.T)tl.V.splice(i,1)}
  gunStep(dt0,dt);armStep(dt0);
  if(tl.on&&tl.el>=C.dur)finish(false);
  if(s.state!=='playing')tl.abort()}

 /* ---- damage ---- */
 function damage(f,n,x,y,big){f.hp-=n;f.hf=.07;tl.dealt=(tl.dealt||0)+n;if(big){if(f.tell>0||f.q>0){f.tell=0;f.q=0;f.cd=1.5}f.st=Math.max(f.st,f.k==='lead'?.4:.6);s.shake=Math.max(s.shake,7)}
  api.pop(x+(Math.random()-.5)*46,y-14-Math.random()*26,String(n),big||n>1?'#ffd466':'#ffffff',(port()?17:23)*(big||n>1?1.25:1));if(f.hp<=0)kill(f)}
 /* ---- right hand: the sword of the old card fight ---- */
 const BW=()=>21*Math.max(.62,Math.min(1.25,Math.min(s.W,s.H*.9)/520))*(port()?.5:1);
 function shards(q){const P=q.p,n=P.length;if(n<3)return;const a=P[Math.max(0,n-4)],b=P[n-1],l=Math.hypot(b.x-a.x,b.y-a.y)||1,ux=(b.x-a.x)/l,uy=(b.y-a.y)/l,w=BW();q.sh=[];
  for(let i=0;i<(s.low?2:5);i++){const i0=Math.floor(n*(.15+Math.random()*.4)),off=(Math.random()-.5)*w*2.6,o=[];for(let m=i0;m<n;m++){const c=P[Math.max(0,m-1)],d=P[Math.min(n-1,m+1)],e=Math.hypot(d.x-c.x,d.y-c.y)||1;o.push({x:P[m].x-(d.y-c.y)/e*off,y:P[m].y+(d.x-c.x)/e*off})}const z=(30+Math.random()*70)*w/21;o.push({x:b.x-uy*off*.4+ux*z,y:b.y+ux*off*.4+uy*z});q.sh.push({p:o,w:(1+Math.random()*1.6)*w/21})}
  for(let i=0;i<(s.low?3:9);i++){const m=P[Math.floor(Math.random()*n)];tl.K.push({k:'sp',x:m.x,y:m.y,vx:(ux*(90+Math.random()*200)+(Math.random()-.5)*160),vy:(uy*(90+Math.random()*200)+(Math.random()-.5)*160),r:(2+Math.random()*3)*w/21,c:0,t:0,T:.5})}}
 function swing(x,y){/* one click = a full cut through the pointer, left and right in turn */const c=tl.cur,d=c.n++%2?-1:1,L=(port()?92:165)*U(),full=[],tilt=(-.42+Math.random()*.2)*d;for(let i=0;i<=16;i++){const a=(i/16-.5)*2,X=a*L*d,Y=(a*a-.35)*L*.34;full.push({x:x+X*Math.cos(tilt)-Y*Math.sin(tilt),y:y+X*Math.sin(tilt)+Y*Math.cos(tilt)})}
  tl.TR.push({arc:1,full,p:[full[0]],t:0,f:0});const A=tl.A;A.fk={p:full,t:0};if(d<0)A.fol=.17;snd('eswish',.55,.96+Math.random()*.1);return full}
 function down(x,y,id,touch){const c=tl.cur;if(!tl.on||c.down)return;c.x=x;c.y=y;if(c.cd>0)return;c.down=true;c.id=id;c.t=0;c.len=0;c.sw=0;c.bad=0;c.touch=touch;c.tr=null;tl.A.wind=.1;
  if(!touch&&o.assist){/* the sword finds the closest shot itself: only the timing counts, the pointer stays on the foes */let q=null;for(const z of tl.X)if(z.u>C.early&&(!q||z.u>q.u))q=z;if(q){swing(q.x,q.y);if(q.u<C.open&&q.bad)return;sweep(q.x,q.y,q.x,q.y,0);return}}
  if(!touch){const F=swing(x,y);sweep(x,y,x,y,(port()?46:72)*U());if(c.down)for(let i=5;i<11&&c.down;i++)sweep(F[i].x,F[i].y,F[i+1].x,F[i+1].y,0)}}
 function move(x,y,id){const c=tl.cur;if(!tl.view)return;if(!c.down){c.x=x;c.y=y;return}if(id!=null&&c.id!=null&&id!==c.id)return;const ox=c.x,oy=c.y,d=Math.hypot(x-ox,y-oy);if(d<1)return;c.x=x;c.y=y;c.len+=d;
  if(!c.tr&&(c.touch||c.len>26*U())){c.tr={live:1,p:[{x:ox,y:oy}],t:0,f:0,last:0};tl.TR.push(c.tr)}if(c.tr){const P=c.tr.p,q=P[P.length-1];if(Math.hypot(x-q.x,y-q.y)>=3){P.push({x,y});if(P.length>18)P.shift();c.tr.last=performance.now()}}
  c.sw+=d;if(c.sw>=(c.touch&&!c.s1?40:300)*U()){c.sw=0;c.s1=1;snd('eswish',.5,1+Math.random()*.1)}sweep(ox,oy,x,y,0)}
 function endStroke(){const c=tl.cur;if(!c.down)return;c.down=false;c.s1=0;c.cd=Math.max(c.cd,c.touch?C.cool:Math.max(C.cool,C.click-c.t));if(c.tr){c.tr.live=0;shards(c.tr);c.tr=null}}
 function up(id){const c=tl.cur;if(id==null){fire(false);tl.taps={}}if(!c.down||(id!=null&&c.id!=null&&id!==c.id))return;endStroke()}
 function sweep(ax,ay,bx,by,ex){const c=tl.cur,fz=(port()?20:16)*U()+ex,hit=[];
  for(const q of tl.X)if(segD(q.x,q.y,ax,ay,bx,by)<=q.r+fz)hit.push(q);hit.sort((a,b)=>b.u-a.u);
  if(hit.length&&hit[0].u<C.open){const q=hit[0];if(q.u>C.early&&!q.bad){q.bad=1;tl.early++;c.down=false;c.cd=.24;if(c.tr){c.tr.live=0;c.tr=null}api.pop(q.x,q.y-q.r-10,'เร็วไป!','#ff8a9a',port()?18:22);api.sfx(180,.18,'square',.06,90)}return}
  for(const q of hit)if(q.u>=C.open)parry(q)}
 function parry(q){const gold=q.u>=C.perfect&&!q.bad,G=tl.G;tl.X.splice(tl.X.indexOf(q),1);tl.caught++;tl.chain++;tl.chT=2.4;if(gold)tl.perf++;tl.best=Math.max(tl.best,tl.chain);
  G.ammo=Math.min(C.mag,G.ammo+(gold?C.perf:C.par));G.add=.5;s.stop=Math.max(s.stop,gold?.075:.035);s.shake=Math.max(s.shake,gold?12:6);
  /* the pitch climbs with every parry in a row, as in the old FLURRY */snd('swordhit',gold?.95:.75,Math.pow(2,Math.min(tl.chain-1,9)*2/12*.7));if(gold)snd('sparry',.7,1.04);
  const u=U(),z=(port()?.62:1)*u,an=Math.atan2(tl.cur.y-s.H*.9,tl.cur.x-s.W*.72);tl.K.push({k:'cl',x:q.x,y:q.y,gold,z,rot:an,t:0,T:gold?.42:.32});
  for(const d of[-1,1])tl.K.push({k:'half',x:q.x,y:q.y,r:q.r,d,vx:d*(gold?120:330)*z,vy:-90*z+d*60*z,g:300*z,t:0,T:.4});
  const n=(s.low?.4:1)*(gold?30:16);for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(120+Math.random()*(gold?620:420))*z;tl.K.push({k:'sp',x:q.x,y:q.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(1.6+Math.random()*3)*z,c:gold||i%3===0?1:0,g:260*z,t:0,T:.35+Math.random()*.25})}
  api.pop(q.x,q.y-q.r-14,gold?'PERFECT PARRY!':'ปัดป้องได้!',gold?'#ffd466':'#8df4ff',(port()?19:27)*(gold?1.12:.86));
  if(gold){let f=tl.F.includes(q.f)?q.f:tl.F.find(z=>!z.out);if(f)tl.V.push({back:1,f,x0:q.x,y0:q.y,x1:f.x,y1:f.y,x:q.x,y:q.y,t:0,T:.2})}
  if(tl.les===0){tl.les=1;tl.lesT=0}}
 /* ---- left hand: the gun of the old card fight ---- */
 function fire(on,x,y){const G=tl.G;if(x!=null){G.x=x;G.y=y}G.on=!!(on&&tl.on)}
 function shot(x,y){const G=tl.G;G.x=x;G.y=y;G.lx=x;G.ly=y;G.look=.7;
  if(G.ammo<1){G.cd=.3;api.sfx(260,.05,'square',.04);if(performance.now()-G.dry>900){G.dry=performance.now();api.pop(x,y-22,port()?'กระสุนหมด!':'กระสุนหมด! ปัดป้องเพื่อเติมเร็วขึ้น','#ff8a9a',port()?18:22)}return}
  G.ammo--;G.cd=C.rof;G.rk=1;G.shots++;G.ang=aimAt(x,y);/* the barrel is already on target when the shot leaves */const m=muzzle(),u=U();let hit=null,eye=0;
  for(const f of tl.F.slice().sort((a,b)=>b.h-a.h)){if(f.out||f.in<.6)continue;if(Math.abs(x-f.x)<f.h*.5+(port()?10:4)*u&&Math.abs(y-f.y)<f.h*.42+(port()?10:4)*u){hit=f;eye=Math.hypot(x-f.x,y-f.y)<f.h*.13+(port()?9:5)*u;break}}
  tl.K.push({k:'tr',x0:m.x,y0:m.y,x,y,eye,t:0,T:.12});tl.K.push({k:'mz',x:m.x,y:m.y,t:0,T:.09,z:u});tl.K.push({k:'im',x,y,hit:!!hit,eye,z:u*(port()?.75:1),t:0,T:.2});snd('pew',eye?.42:.3,eye?1.12:1+Math.random()*.05);
  if(hit){for(let i=0;i<(eye?8:4);i++){const a=Math.random()*6.283,v=(90+Math.random()*(eye?360:220))*u;tl.K.push({k:'sp',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:(1.4+Math.random()*2.2)*u,c:eye?1:0,g:200,t:0,T:.3})}damage(hit,eye?C.eye:1,x,y);if(tl.les===1){tl.les=9;if(o.onLesson)o.onLesson()}}}
 function gunStep(dt0,dt){const G=tl.G;if(G.cd>0)G.cd-=dt0;if(G.look>0)G.look-=dt0;if(G.add>0)G.add-=dt0;G.rk*=Math.exp(-dt0*13);if(G.ammo>=C.mag)G.re=0;else if(tl.on&&(G.re+=dt)>=C.autoT){G.re-=C.autoT;G.ammo++}G.sp=(G.sp||0)+dt0*(1.2+G.rk*22);G.op=(G.op||0)+((G.on||G.look>.35?1:0)-(G.op||0))*(1-Math.exp(-dt0*(G.on||G.look>.35?22:5)));if(G.on&&tl.on&&G.cd<=0)shot(G.x,G.y);
  const tx=G.look>0||G.on?G.lx!=null?G.lx:tl.cur.x:port()?s.W*.42:tl.cur.x,ty=G.look>0||G.on?G.ly!=null?G.ly:tl.cur.y:port()?s.H*.4:tl.cur.y,a=aimAt(tx,ty);G.ang+=(a-G.ang)*(1-Math.exp(-dt0*(G.look>0?38:14)))}
 const GA=550/850,GX=555/1100,gunPos=()=>({x:s.W*(port()?.17:.25),y:s.H+(port()?86:128)*U()}),gH=()=>(port()?345:500)*U();
 const aimAt=(x,y)=>{const p=gunPos();return Math.max(-.5,Math.min(1.05,Math.atan2(x-p.x,p.y-y)))};
 const muzzle=()=>{const p=gunPos(),h=gH(),a=tl.G.ang;return{x:p.x+Math.sin(a)*h*.95,y:p.y-Math.cos(a)*h*.95}};
 /* mouse: buttons can change while another one is held, so read e.buttons every time; touch: swipe = slash, tap = shot where the finger was */
 tl.ptr=(k,e,x,y)=>{if(e.pointerType==='touch'){const T0=tl.taps,q=T0[e.pointerId];
   if(k==='down')T0[e.pointerId]={x,y,t:performance.now(),far:0};
   else if(k==='move'&&q){if(!q.far&&Math.hypot(x-q.x,y-q.y)>11){q.far=1;if(!tl.cur.down){down(q.x,q.y,e.pointerId,1)}}if(q.far){if(!tl.cur.down&&tl.on&&tl.cur.cd<=0&&!q.dead){down(x,y,e.pointerId,1)}move(x,y,e.pointerId);if(tl.cur.t>C.stroke)q.dead=1}}
   else if(k==='up'&&q){delete T0[e.pointerId];if(q.far)up(e.pointerId);else if(tl.on&&performance.now()-q.t<450&&tl.G.cd<=.08)shot(q.x,q.y)}
   return}
  const b=k==='up'&&e.type==='pointercancel'?0:e.buttons,ctl=e.ctrlKey,B1=!!(b&1)&&!ctl,B2=!!(b&2)||(!!(b&1)&&ctl),L=o.swap?B1:B2/* sword */,R=o.swap?B2:B1/* gun */;tl.mouse=1;
  if(L&&!tl.mL)down(x,y,e.pointerId,0);else move(x,y,e.pointerId);if(!L&&tl.mL)up(e.pointerId);tl.mL=L;fire(R,x,y)};
 tl.down=down;tl.move=move;tl.up=up;tl.shot=shot;tl.fire=fire;
 /* sword arm, same maths as the old fight: the hand follows only part of the way, five pictures by lean, the blade reaches for the pointer */
 function armStep(dt){const A=tl.A,c=tl.cur,W=s.W,H=s.H,pt=port(),AH=pt?Math.min(H*.42,W*.72)*.92:Math.max(150,Math.min(430*U(),H*.56)),AW=AH*2/3,RL=AH*.4,ms=dt*1000,REST=W*(pt?.8:.76);
  if(A.hx==null){A.hx=REST;A.lift=AH*.9}if(A.fk&&(A.fk.t+=dt)>.24)A.fk=null;let tg=null;if(A.fk){const P=A.fk.p;tg=P[Math.min(P.length-1,Math.floor(P.length*A.fk.t/.09))]}if(c.down&&(c.tr||!A.fk))tg={x:c.x,y:c.y};
  if(A.wind>0)A.wind-=dt;if(A.fol>0)A.fol-=dt;const k=x=>1-Math.exp(-ms/x);
  const wx=tg?Math.max(W*.3,Math.min(W-AW*.35,REST+(tg.x+W*(pt?.04:.08)-REST)*(pt?.35:.5))):REST;A.hx+=(wx-A.hx)*k(tg?55:120);A.lift+=((tg?-AH*.07:Math.sin(s.t*2.4)*AH*.012)-A.lift)*k(70);const py=H+AH*.24+A.lift;
  const wa=tg?Math.max(-80,Math.min(70,Math.atan2(tg.x-A.hx,py-tg.y)*57.3)):11+Math.sin(s.t*1.4)*2;/* at rest the blade leans out, clear of the foes */A.ang+=(wa-A.ang)*k(tg?40:110);
  let n=A.wind>0?3:A.fol>0&&A.fk?4:A.ang<(A.pose===1?-8:-13)?1:A.ang>(A.pose===2?7:12)?2:0;const im=arms[n];if(!im.naturalWidth)n=0;A.pose=n;const P=POSE[n];
  const py2=Math.max(py-(P.y-.103)*AH*.75,H+AH*.19),/* the cut end of the sleeve never shows */rot=Math.max(-34,Math.min(34,A.ang-P.a)),a=rot/57.3,ca=Math.cos(a),sa=Math.sin(a),ex=(P.x-.5)*AW,ey=(P.y-1)*AH;A.ex=A.hx+ex*ca-ey*sa;A.ey=py2+ex*sa+ey*ca;const ta=(P.a+rot)/57.3,rx=A.ex+Math.sin(ta)*RL,ry=A.ey-Math.cos(ta)*RL;
  if(A.tx==null){A.tx=rx;A.ty=ry}const g=k(tg?26:90);A.tx+=((tg?tg.x:rx)-A.tx)*g;A.ty+=((tg?tg.y:ry)-A.ty)*g;let bx=A.tx,by=A.ty,bl=Math.hypot(bx-A.ex,by-A.ey)||1;if(bl<RL*.45){const z=RL*.45/bl;bx=A.ex+(bx-A.ex)*z;by=A.ey+(by-A.ey)*z}
  A.bx=bx;A.by=by;A.AH=AH;A.AW=AW;A.rot=a;A.py=py2;A.hs.push({x:bx,y:by});if(A.hs.length>7)A.hs.shift()}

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
  for(const q of tl.X.slice().sort((a,b)=>a.u-b.u)){const near=q.u>=C.open,gold=q.u>=C.perfect&&!q.bad,r=q.r,g=r*2.6;if(!low){c.globalCompositeOperation='lighter';c.drawImage(G.red(),q.x-g,q.y-g,g*2,g*2);c.globalCompositeOperation='source-over'}c.drawImage(G.orb(),q.x-r,q.y-r,r*2,r*2);
   const R=r*(1.12+1.9*Math.max(0,1-q.u));c.globalAlpha=near?1:.4;c.drawImage(G.ring(gold?1:0),q.x-R,q.y-R,R*2,R*2);c.globalAlpha=1}
  trails(c);
  for(const v of tl.V){if(v.back){const r=(port()?15:24)*u,g=c.createLinearGradient(v.x0,v.y0,v.x,v.y+.1);g.addColorStop(0,'rgba(255,170,50,0)');g.addColorStop(1,'rgba(255,240,190,.95)');ribbon(c,[{x:v.x0,y:v.y0},{x:(v.x0+v.x)/2,y:(v.y0+v.y)/2},{x:v.x,y:v.y}],t=>9*u*t,g);c.globalCompositeOperation='lighter';c.drawImage(G.go(),v.x-r*2.2,v.y-r*2.2,r*4.4,r*4.4);c.drawImage(G.cy(),v.x-r*.8,v.y-r*.8,r*1.6,r*1.6);c.globalCompositeOperation='source-over'}
   else{const k=v.t/v.T,r=v.r*(.35+.9*(1-(1-k)*(1-k)));c.globalCompositeOperation='lighter';c.globalAlpha=(1-k);c.drawImage(G.go(),v.x-r,v.y-r,r*2,r*2);c.globalAlpha=(1-k)*.8;c.drawImage(G.ring(1),v.x-r*.8,v.y-r*.8,r*1.6,r*1.6);c.globalAlpha=1;c.globalCompositeOperation='source-over'}}
  sparks(c);scars(c);if(tl.on&&(tl.mouse||tl.G.look>0))cross(c);
  lesson(c)};
 /* tapered energy blade: narrow at the emitter, widest a third of the way up, sharp point */
 function blade(c,a,b,w,fill){const dx=b.x-a.x,dy=b.y-a.y,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,K=[[0,.7],[.3,1],[.86,.78],[1,0]];c.fillStyle=fill;c.beginPath();K.forEach(([t,k],i)=>c[i?'lineTo':'moveTo'](a.x+dx*t+nx*w*k,a.y+dy*t+ny*w*k));K.slice().reverse().forEach(([t,k])=>c.lineTo(a.x+dx*t-nx*w*k,a.y+dy*t-ny*w*k));c.closePath();c.fill()}
 function drawArms(c){const u=U(),low=s.low,g0=tl.G,A=tl.A;
  if(garm.naturalWidth){/* sheet: arm + core | left rail and wings | right rail and wings. Firing throws the rails apart and folds the wings back */const p=gunPos(),h=gH(),w=h*GA,rk=g0.rk,op=g0.op||0,fw=garm.naturalWidth/3,fh=garm.naturalHeight,f=g0.ammo/C.mag,X=0,Y=v=>-h+h*v;
   c.save();c.translate(p.x,p.y+rk*16*u);c.rotate(g0.ang-rk*.05);c.scale(1+rk*.02,1-rk*.03);
   if(!low){const r=h*(.2+.05*op+.05*rk);c.globalCompositeOperation='lighter';c.globalAlpha=.35+.45*op;c.drawImage(G.cy(),X-r,Y(.353)-r,r*2,r*2);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
   c.drawImage(garm,0,0,fw,fh,-w*GX,-h,w,h);
   c.globalCompositeOperation='lighter';/* rings of light run up the channel, faster when it fires */for(let k=0;k<4;k++){const q=(g0.sp*.35+k/4)%1,y=Y(.3-.21*q),rx=h*(.031-.009*q)*(1+op*.35),r=rx*2;c.globalAlpha=Math.sin(q*3.14)*(.5+.5*op);c.drawImage(G.ring(2),X-rx,y-rx*.42,r,r*.42);c.drawImage(G.cy(),X-r,y-r*.5,r*2,r)}
   /* reactor: an arc shows how full the magazine is, a spark circles it */const R=h*.043,cy=Y(.353);c.globalAlpha=1;const a=g0.sp*1.6;c.drawImage(G.cy(),X+Math.cos(a)*R-R*.45,cy+Math.sin(a)*R-R*.45,R*.9,R*.9);c.globalAlpha=.35+.65*Math.max(rk,f*.5);c.drawImage(G.cy(),X-R*1.7,cy-R*1.7,R*3.4,R*3.4);c.globalAlpha=1;c.globalCompositeOperation='source-over';
   for(const m of[-1,1]){c.save();c.translate(X+m*h*(.004+.010*op+.017*rk),h*.006*rk);c.translate(0,Y(.4));c.rotate(m*(.02*op+.05*rk));c.translate(0,-Y(.4));c.drawImage(garm,fw*(m<0?1:2),0,fw,fh,-w*GX,-h,w,h);if(rk>.15&&!low){c.globalCompositeOperation='lighter';c.globalAlpha=rk*.55;c.drawImage(garm,fw*(m<0?1:2),0,fw,fh,-w*GX,-h,w,h);c.globalAlpha=1}c.restore()}
   /* plasma held between the rail tips */const z=h*(.05+.03*op+.07*rk),my=Y(.075);c.globalCompositeOperation='lighter';c.globalAlpha=.55+.45*op;c.drawImage(G.cy(),X-z,my-z,z*2,z*2);c.drawImage(G.cy(),X-z*.45,my-z*.45,z*.9,z*.9);c.globalAlpha=1;c.globalCompositeOperation='source-over';c.restore()}
  /* energy cells = rounds, beside the gun */{const p=gunPos(),n=C.mag,cw=(port()?5:7)*u,ch=(port()?11:17)*u,gp=(port()?2:3.2)*u,x0=port()?s.W*.035:s.W*.018,y0=s.H*(port()?.985:.975)-ch;for(let i=0;i<n;i++){const x=x0+(i%10)*(cw+gp),y=y0-(i<10?0:1)*(ch+gp),on=i<g0.ammo;c.fillStyle='rgba(4,8,18,.8)';c.fillRect(x-1.5,y-1.5,cw+3,ch+3);if(on){const q=c.createLinearGradient(0,y,0,y+ch);q.addColorStop(0,g0.add>0?'#fff6d6':'#dcfdff');q.addColorStop(1,g0.add>0?'#ffb52e':'#18a8e8');c.fillStyle=q;c.fillRect(x,y,cw,ch)}else{c.fillStyle='rgba(90,120,160,.35)';c.fillRect(x,y,cw,ch)}}}
  if(A.ex==null)return;const im=arms[A.pose],a={x:A.ex,y:A.ey},b={x:A.bx,y:A.by},w=9*Math.max(.62,Math.min(1.25,Math.min(s.W,s.H*.9)/520))*(port()?.8:1)*(1+.07*Math.sin(s.t*27)),gr=(p,q)=>{const g=c.createLinearGradient(a.x,a.y,b.x,b.y+.1);g.addColorStop(0,p);g.addColorStop(1,q);return g};
  const Q=A.hs[0],sp=Math.hypot(b.x-Q.x,b.y-Q.y);if(sp>50*u&&!low){const g=c.createLinearGradient(Q.x,Q.y,b.x,b.y+.1);g.addColorStop(0,'rgba(60,120,255,0)');g.addColorStop(1,`rgba(130,215,255,${Math.min(.26,sp/(900*u))})`);c.fillStyle=g;c.beginPath();c.moveTo(a.x,a.y);for(const q of A.hs)c.lineTo(q.x,q.y);c.closePath();c.fill()}
  if(im&&im.naturalWidth){c.save();c.translate(A.hx,A.py);c.rotate(A.rot);c.drawImage(im,-A.AW/2,-A.AH,A.AW,A.AH);c.restore()}
  if(!low){blade(c,a,b,w*3.1,gr('rgba(47,123,255,.16)','rgba(56,200,255,.1)'));blade(c,a,b,w*2.1,gr('rgba(47,123,255,.42)','rgba(70,190,255,.3)'))}blade(c,a,b,w,gr('#3dc6ff','#7ff0ff'));blade(c,a,b,w*.42,gr('#ffffff','#f2ffff'));
  const r=w*2.4;c.globalCompositeOperation='lighter';c.drawImage(G.cy(),a.x-r,a.y-r,r*2,r*2);c.globalCompositeOperation='source-over'}
 /* the old sword trail: three layers, razor thin at the start, then a point; splinters when the stroke ends */
 function trails(c){const w=BW();for(const q of tl.TR){const P=q.p;if(P.length<2)continue;const live=q.live||q.arc&&q.t<.09,al=1-q.f*q.f,f=k=>t=>w*k*(live?Math.pow(t,.8)*(t>.9?(1-t)/.1*.75+.25:1):Math.pow(t,1.15)*(t>.84?Math.max(0,(1-t)/.16):1)*1.15)*(1-q.f*.35),a=P[0],b=P[P.length-1],gr=(r,z)=>{const g=c.createLinearGradient(a.x,a.y,b.x,b.y+.1);g.addColorStop(0,`rgba(${r},0)`);g.addColorStop(.45,`rgba(${r},${z*.7*al})`);g.addColorStop(1,`rgba(${r},${z*al})`);return g};
   if(!s.low){ribbon(c,P,f(2.5),gr('31,107,255',.16));ribbon(c,P,f(2),gr('31,107,255',.26))}ribbon(c,P,f(1.55),gr('40,125,255',.62));ribbon(c,P,f(1),gr('92,214,255',.95));ribbon(c,P,f(.42),gr('255,255,255',1));
   if(q.sh)for(const h of q.sh)ribbon(c,h.p,t=>h.w*Math.sin(Math.PI*Math.min(1,t*.9+.1)),gr('216,244,255',.9))}}
 const dia=(c,L,h)=>{c.beginPath();c.moveTo(-L,0);c.lineTo(0,-h);c.lineTo(L,0);c.lineTo(0,h);c.closePath();c.fill()};
 function sparks(c){const e2=t=>1-(1-t)*(1-t)*(1-t);for(const k of tl.K){const t=k.t/k.T;c.globalCompositeOperation='lighter';
   if(k.k==='sp'){const a=Math.atan2(k.vy,k.vx),l=Math.max(k.r*2,Math.hypot(k.vx,k.vy)*.035);c.save();c.translate(k.x,k.y);c.rotate(a);const g=c.createLinearGradient(-l,0,k.r,0);g.addColorStop(0,k.c?'rgba(255,140,40,0)':'rgba(40,140,255,0)');g.addColorStop(1,k.c?`rgba(255,236,170,${1-t})`:`rgba(205,248,255,${1-t})`);c.fillStyle=g;dia(c,l,k.r*(1-t*.5));c.restore()}
   else if(k.k==='cl'){/* katana(): sweeping crescent, crossed flash, ring, burst */const z=k.z,R=150*z,p=e2(Math.min(1,k.t/.13)),al=1-Math.max(0,(t-.3)/.7);c.save();c.translate(k.x,k.y);let r=(k.gold?170:105)*z*(.5+.6*p);c.globalAlpha=al;c.drawImage(k.gold?G.go():G.cy(),-r,-r,r*2,r*2);r=(k.gold?150:92)*z*p;c.globalAlpha=al*.9;c.drawImage(G.ring(k.gold?1:2),-r,-r,r*2,r*2);c.globalAlpha=1;
     c.save();c.rotate(k.rot+.6);const cr=(th,s1,s2)=>{const o=[],q=[],a0=-2.35-1,ae=a0+2*p,ox=-Math.cos(-2.35)*R,oy=-Math.sin(-2.35)*R;for(let i=0;i<=20;i++){const m=i/20,a=a0+(ae-a0)*m,h=th*Math.pow(Math.sin(Math.PI*Math.min(1,m*.85+.15)),.7);o.push([ox+Math.cos(a)*(R+h),oy+Math.sin(a)*(R+h)]);q.unshift([ox+Math.cos(a)*(R-h*.25),oy+Math.sin(a)*(R-h*.25)])}const A=o[0],B=o[20],g=c.createLinearGradient(A[0],A[1],B[0],B[1]);g.addColorStop(0,s1);g.addColorStop(1,s2);c.fillStyle=g;c.beginPath();o.concat(q).forEach((v,i)=>c[i?'lineTo':'moveTo'](v[0],v[1]));c.closePath();c.fill()};
     c.globalAlpha=al;if(k.gold){cr(34*z,'rgba(255,140,40,.1)','rgba(255,209,102,.6)');cr(11*z,'rgba(255,240,200,.3)','#ffffff')}else{cr(24*z,'rgba(50,130,255,.1)','rgba(127,212,255,.55)');cr(8*z,'rgba(220,250,255,.3)','#ffffff')}c.restore();
     const S=(.2+1.1*e2(Math.min(1,t*1.2)))*(k.gold?1.15:.8);for(const q of[.785,-.785,0]){c.save();c.rotate(q);const L=135*z*S*(q?1:.5),g=c.createLinearGradient(-L,0,L,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.5,k.gold?'rgba(255,250,225,1)':'rgba(255,255,255,1)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;dia(c,L,(q?4.5:7)*z*(1-t));c.restore()}
     c.restore();c.globalAlpha=1}
   else if(k.k==='half'){/* the shot cut in two */c.save();c.translate(k.x,k.y);c.rotate(k.d*(1+k.t*7));c.globalAlpha=1-t;const r=k.r;c.drawImage(G.red(),-r*1.6,-r,r*3.2,r*2);c.beginPath();c.rect(-r,k.d>0?0:-r,r*2,r);c.clip();c.drawImage(G.orb(),-r,-r,r*2,r*2);c.restore();c.globalAlpha=1}
   else if(k.k==='tr'){const g=c.createLinearGradient(k.x0,k.y0,k.x,k.y+.1),q=1-t;g.addColorStop(0,'rgba(80,190,255,0)');g.addColorStop(.35,k.eye?`rgba(255,200,90,${.55*q})`:`rgba(89,227,255,${.6*q})`);g.addColorStop(1,`rgba(255,255,255,${q})`);const u=U(),P=[{x:k.x0,y:k.y0},{x:(k.x0+k.x)/2,y:(k.y0+k.y)/2},{x:k.x,y:k.y}];c.globalAlpha=.4;ribbon(c,P,t=>(19-13*t)*u,g);c.globalAlpha=1;ribbon(c,P,t=>(6.5-4.4*t)*u,g)}
   else if(k.k==='mz'){const r=105*k.z*(1-t*.35);c.globalAlpha=1-t;c.drawImage(G.cy(),k.x-r,k.y-r,r*2,r*2);c.drawImage(G.cy(),k.x-r*.45,k.y-r*.45,r*.9,r*.9);const q=r*(.3+.6*t);c.drawImage(G.ring(2),k.x-q,k.y-q,q*2,q*2);c.globalAlpha=1}
   else if(k.k==='im'){const r=(k.eye?74:k.hit?44:16)*k.z*(.5+.6*t);c.globalAlpha=1-t;c.drawImage(k.eye?G.go():G.cy(),k.x-r,k.y-r,r*2,r*2);if(k.eye)c.drawImage(G.ring(1),k.x-r*.7,k.y-r*.7,r*1.4,r*1.4);c.globalAlpha=1}}
  c.globalCompositeOperation='source-over'}
 /* a shot that got through lands as the old STARFIRE cut */
 function scars(c){if(!scar.naturalWidth)return;for(const q of tl.SC){const L=Math.hypot(s.W,s.H)*(port()?.3:.42),r=Math.min(1,q.t/.1),f=q.t<.35?1:Math.max(0,1-(q.t-.35)/.6);c.save();c.translate(q.x,q.y);c.rotate(q.a);c.globalAlpha=f;c.globalCompositeOperation='lighter';c.drawImage(scar,0,0,scar.naturalWidth*r,scar.naturalHeight,-L/2,-L/8,L*r,L/4);c.restore()}}
 function cross(c){const g=tl.G,m=tl.mouse,x=m?tl.cur.x:g.x,y=m?tl.cur.y:g.y,u=U(),r=(17+g.rk*7)*u,on=tl.F.find(f=>!f.out&&Math.abs(x-f.x)<f.h*.5&&Math.abs(y-f.y)<f.h*.42),eye=on&&Math.hypot(x-on.x,y-on.y)<on.h*.13+5*u;c.globalAlpha=m?.95:Math.min(1,g.look*3);c.drawImage(G.ring(eye?1:on?0:2),x-r,y-r,r*2,r*2);const d=4*u;c.drawImage(eye?G.go():G.cy(),x-d*1.6,y-d*1.6,d*3.2,d*3.2);c.globalAlpha=1}
 function txt(c,t,x,y,z,col){c.font=`800 ${Math.round(z)}px Kanit,"Chakra Petch",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=Math.max(4,z*.2);c.strokeStyle='#04060e';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
 /* first-time lesson: time almost stops, a ghost hand shows the move */
 function lesson(c){if(tl.les>1||!tl.on)return;const u=U(),k=(performance.now()/1100)%1,e=ease(k),z=port()?19:s.H<500?19:27,tx=port()?s.W/2:s.W*(s.H<500?.575:.57),ty=port()?s.H*.205:s.H*.955;/* PC: on the hull between the two hands; phone: above the foes */let a,b,t;
  const tch=!tl.mouse;if(tl.les===0){const q=tl.X.reduce((m,x)=>!m||x.u>m.u?x:m,null);if(!q||q.u<.55)return;const d=(port()?84:140)*u;a={x:q.x-d,y:q.y+d*.35};b={x:q.x+d,y:q.y-d*.35};txt(c,T(tch?'ปัดนิ้วผ่านกระสุนเพื่อฟัน':o.assist?(o.swap?'คลิกซ้ายเพื่อฟันปัดป้อง':'คลิกขวาเพื่อฟันปัดป้อง'):o.swap?'คลิกซ้ายที่กระสุนเพื่อฟัน':'คลิกขวาที่กระสุนเพื่อฟัน'),tx,ty,z,'#fff')}
  else{const f=tl.F.filter(q=>q.in>=1&&!q.out).sort((x,y)=>y.h-x.h)[0];if(!f)return;txt(c,T(tch?'จิ้มศัตรูเพื่อยิง โดนดวงตาแรง ×2':o.swap?'คลิกขวาที่ศัตรูเพื่อยิง โดนดวงตาแรง ×2':'คลิกซ้ายที่ศัตรูเพื่อยิง โดนดวงตาแรง ×2'),tx,ty,z,'#ffd466');const r=f.h*(.2+.05*Math.sin(performance.now()/110));c.drawImage(G.ring(1),f.x-r,f.y-r,r*2,r*2);return}
  const P=[];for(let i=0;i<=10;i++){const q=e*i/10;P.push({x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q})}const g=c.createLinearGradient(a.x,a.y,b.x,b.y+.1);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.7)');ribbon(c,P,q=>5*u*q,g);const h=P[10],r=17*u;c.globalAlpha=.9;c.drawImage(G.cy(),h.x-r*1.6,h.y-r*1.6,r*3.2,r*3.2);c.globalAlpha=1}
 /* alarm over the normal top-down view: red light from behind + countdown; and the dark blink of the turn */
 tl.over=c=>{const W=s.W,H=s.H;if(tl.ph==='warn'){const k=tl.t/C.warn,pu=.55+.45*Math.sin(tl.t*9),h=H*(.16+.1*k),g=c.createLinearGradient(0,H-h,0,H);g.addColorStop(0,'rgba(255,40,80,0)');g.addColorStop(.6,`rgba(255,40,80,${.2*pu})`);g.addColorStop(1,`rgba(255,70,90,${.6*pu})`);c.fillStyle=g;c.fillRect(0,H-h,W,h);
   txt(c,T('ศัตรูไล่หลัง!'),W/2,H*.44,port()?30:44,'#ff5a74');txt(c,String(Math.max(1,Math.ceil(C.warn-tl.t))),W/2,H*.44+(port()?52:74),port()?44:64,'#fff')}
  if(tl.dark>0){c.fillStyle=`rgba(3,6,16,${tl.dark})`;c.fillRect(-60,-60,W+120,H+120)}};
 tl.spark=(c,q)=>{const g=q.c==='#ffd466'?G.go():q.c==='#38f2ff'||q.c==='#8df4ff'?G.cy():G.red(),r=q.r*3.4;c.drawImage(g,q.x-r,q.y-r,r*2,r*2)};/* soft round sparks instead of squares */
 tl.label=()=>`${T('กระสุน')} ${tl.G.ammo}/${C.mag} · ${tl.lead?T('หัวหน้าฝูง'):T('เหลือ {n} ลำ').replace('{n}',tl.left+tl.F.length)}`;
 return tl}
window.WTAIL={make,C};
})();
