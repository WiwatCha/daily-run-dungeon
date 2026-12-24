/* ============================================================================
   STARLIGHT WARP · REAR WATCH (prototype, TUM 24 Dec 2026). A random event in the middle of the flight: drones the player let slip past
   come back and chase the ship. The camera turns to the tail and the player fights in first person. OFF in the live game
   (js/src/39l-warp.js TAIL_ON, ?tail=1). Used only by js/warp.js:  s.tl = WTAIL.make(s, api, opts)
   One gesture, the same verbs as the main fight, no gun:
   - hold and sweep across an incoming shot when it is close = catch it as a star (last moment = PERFECT gold star, worth 2);
     touching it too early breaks the stroke, so scribbling does not work. A shot nobody catches costs 1 hull.
   - with stars in hand, sweep across foes = star line; release = every star flies the line, the nth foe takes n x star value.
   opts: {at, miss (forced number of slipped drones), lesson (bool), onLesson()}
   ========================================================================== */
(function(){
'use strict';
const C={at:60,warn:3,turn:1,dur:34,max:9,fly:1.42,flyLead:1.3,early:.2,open:.42,perfect:.8,stroke:1.15,line:2.4,slow:.32,cool:.16,lead:3,packMax:12,
 hp:{hornet:6,sat:3,lead:38},coin:{hornet:6,sat:3,lead:36}};
const SLOT={pc:[[.27,.37,170],[.47,.27,118],[.66,.4,236],[.81,.29,140]],ph:[[.21,.37,118],[.52,.28,88],[.73,.43,146]]};
const SND={},REQ={};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c};
const ART={};
/* soft round glow, many shades, drawn once per colour */
function glow(k,stops){if(ART[k])return ART[k];const c=cv(128,128),g=c.getContext('2d'),r=g.createRadialGradient(64,64,0,64,64,64);for(const [o,cl] of stops)r.addColorStop(o,cl);g.fillStyle=r;g.fillRect(0,0,128,128);return ART[k]=c}
const G={red:()=>glow('red',[[0,'rgba(255,150,165,.85)'],[.4,'rgba(255,50,88,.34)'],[1,'rgba(255,40,80,0)']]),cy:()=>glow('cy',[[0,'rgba(190,252,255,.8)'],[.35,'rgba(56,220,255,.32)'],[1,'rgba(30,120,255,0)']]),
 go:()=>glow('go',[[0,'rgba(255,244,205,.85)'],[.35,'rgba(255,196,80,.36)'],[1,'rgba(255,120,30,0)']]),
 orb:()=>{if(ART.orb)return ART.orb;const c=cv(128,128),g=c.getContext('2d'),r=g.createRadialGradient(46,42,0,64,64,62);r.addColorStop(0,'#fff');r.addColorStop(.28,'#ffc4ce');r.addColorStop(.62,'#ff3858');r.addColorStop(1,'#7a0c26');g.fillStyle=r;g.beginPath();g.arc(64,64,62,0,7);g.fill();return ART.orb=c},
 ring:k=>{if(ART['ring'+k])return ART['ring'+k];const c=cv(256,256),g=c.getContext('2d'),r=g.createLinearGradient(20,20,236,236);const st=k?['#fff8dc','#ffd466','#ff9a2b']:['#ffd9a0','#ff7a5a','#ff3858'];st.forEach((x,i)=>r.addColorStop(i/2,x));g.strokeStyle=r;g.lineWidth=k?11:8;g.beginPath();g.arc(128,128,118,0,7);g.stroke();return ART['ring'+k]=c},
 star:k=>{if(ART['st'+k])return ART['st'+k];const c=cv(96,96),g=c.getContext('2d'),r=g.createRadialGradient(40,36,0,48,48,44);const st=k?['#fff','#ffe9a8','#ffae20']:['#fff','#b8fbff','#18b0e8'];r.addColorStop(0,st[0]);r.addColorStop(.45,st[1]);r.addColorStop(1,st[2]);g.fillStyle=r;g.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,R=i%2?21:44;g.lineTo(48+Math.cos(a)*R,48+Math.sin(a)*R)}g.closePath();g.fill();return ART['st'+k]=c}};
/* tapered ribbon through points; w(t) = half width */
function ribbon(c,p,w,fill){const n=p.length;if(n<2)return;const L=[],R=[];for(let i=0;i<n;i++){const a=p[Math.max(0,i-1)],b=p[Math.min(n-1,i+1)],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||1,h=w(i/(n-1));L.push(p[i].x-dy/d*h,p[i].y+dx/d*h);R.push(p[i].x+dy/d*h,p[i].y-dx/d*h)}
 c.fillStyle=fill;c.beginPath();c.moveTo(L[0],L[1]);for(let i=2;i<L.length;i+=2)c.lineTo(L[i],L[i+1]);for(let i=R.length-2;i>=0;i-=2)c.lineTo(R[i],R[i+1]);c.closePath();c.fill()}
const segD=(px,py,ax,ay,bx,by)=>{const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?Math.max(0,Math.min(1,((px-ax)*dx+(py-ay)*dy)/l)):0;return Math.hypot(px-ax-dx*t,py-ay-dy*t)};
const ease=t=>t<0?0:t>1?1:t*t*(3-2*t);

function make(s,api,o){o=o||{};
 const T=s.T,tl={ph:'wait',view:false,on:false,k:0,dark:0,t:0,el:0,at:o.at==null?C.at:o.at,F:[],X:[],H:[],V:[],left:0,lead:false,n:0,kill:0,perf:0,caught:0,hit:0,early:0,best:0,
  cur:{x:0,y:0,down:false,id:null,t:0,cd:0,pts:[],marks:[],path:null},ax:0,ay:0,les:o.lesson?0:9,lesT:0,C};
 const snd=(n,v,r)=>{if(s.muted)return;const a=api.ac();if(!a)return;if(!SND[n]){if(!REQ[n]){REQ[n]=1;fetch('audio/sfx/'+n+'.mp3').then(q=>q.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(d=>{SND[n]=d}).catch(()=>{})}return}
  try{const q=a.createBufferSource(),g=a.createGain();q.buffer=SND[n];q.playbackRate.value=r||1;g.gain.value=v;q.connect(g);g.connect(a.destination);q.start()}catch(e){}};
 const U=()=>s.W<s.H?s.W/390:Math.min(s.H/768,s.W/1000),port=()=>s.W<s.H,slots=()=>port()?SLOT.ph:SLOT.pc;
 const art=n=>api.img(`art/foes/${n}.webp`),arm=api.img('art/ui/mc_sword_arm.webp');['hornet','hornet_dazed','raven','raven_dazed'].forEach(art);

 /* ---- timeline ---- */
 function go(ph){tl.ph=ph;tl.t=0}
 function begin(){go('warn');const m=o.miss!=null?o.miss:(s.miss||0);tl.missed=m;tl.lead=m<C.lead;tl.left=tl.lead?1:Math.min(C.packMax,m);tl.n=tl.left;['alert','star','sparry','eswish','ekill','boom','sfdmg'].forEach(n=>snd(n,0));snd('alert',.5);
  api.nova('panic',tl.lead?'มีตัวหนึ่งไล่หลังมา! หัวหน้าฝูงโดรนค่ะ!':T('โดรนที่หลุดไป {n} ลำกลับมาไล่ท้ายเรา!').replace('{n}',m))}
 function swapIn(){tl.view=true;s.coins+=s.PK.a.filter(q=>q.k==='coin').length;['B','EB','E','BL','PK','L','LK','HS','FX','POP'].forEach(k=>s[k].clear());s.root.classList.add('tail');tl.ax=tl.cur.x=s.W*.6;tl.ay=tl.cur.y=s.H*.5}
 function swapOut(){tl.view=false;s.root.classList.remove('tail');['FX','POP'].forEach(k=>s[k].clear());tl.X=[];tl.F=[];tl.V=[];tl.H=[];up();const p=s.ship;p.x=p.tx=s.W/2;p.ty=s.H*.78;p.y=s.H+60;p.inv=1.2;s.touch=null}
 function spawn(k,slot){const Z=slots()[slot]||slots()[0];tl.F.push({k,slot,x:s.W/2,y:s.H*.4,h:4,in:0,ph:Math.random()*6,hp:C.hp[k],mx:C.hp[k],cd:k==='lead'?1.1:.7+Math.random()*.9,tell:0,q:0,hf:0,st:0,fx:Z[0],fy:Z[1],fh:Z[2]})}
 function refill(){
  if(tl.lead){if(!tl.F.some(f=>f.k==='lead')){if(tl.left>0){tl.left--;spawn('lead',0)}return}
   tl.satT=(tl.satT==null?1:tl.satT)-.1;if(tl.satT<=0&&tl.F.filter(f=>f.k==='sat').length<2){const u=[0,1].find(i=>!tl.F.some(f=>f.k==='sat'&&f.slot===i));spawn('sat',u);tl.satT=2.4}return}
  const n=slots().length,mx=Math.min(n,tl.el<4?2:n);while(tl.left>0&&tl.F.length<mx){const fr=[];for(let i=0;i<n;i++)if(!tl.F.some(f=>f.slot===i))fr.push(i);tl.left--;spawn('hornet',fr[Math.floor(Math.random()*fr.length)])}}
 function finish(win){if(tl.ph!=='on')return;tl.won=win;tl.on=false;up();go('out');for(const f of tl.F)f.out=1;tl.X=[];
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
  tl.X.push({sx:f.x,sy:f.y+f.h*.1,tx:Math.max(band[0],Math.min(band[1],x))*W,ty:Math.max(.5,Math.min(band[3]+.02,y))*H,u:0,T:f.k==='lead'?C.flyLead:C.fly-(tl.el>16?.18:0),x:f.x,y:f.y,r:3,bad:0});api.sfx(300,.16,'sawtooth',.035,130)}
 function kill(f){tl.F.splice(tl.F.indexOf(f),1);tl.kill++;if(f.k!=='sat')s.kills++;const g=C.coin[f.k];s.coins+=g;const big=f.k==='lead';api.burst(f.x,f.y,'#ff5a4a',big?60:22,big?520:300);api.burst(f.x,f.y,'#ffd466',big?40:14,big?420:240);
  tl.V.push({x:f.x,y:f.y,r:f.h*(big?1.5:.95),t:0,T:big?.8:.45});api.pop(f.x,f.y-f.h*.5,'+'+g,'#ffd466',big?30:18);s.shake=big?24:9;s.stop=big?.1:.035;snd('ekill',.55,big?.7:1);if(big)snd('boom',.7);
  if(tl.lead?big:!tl.F.length&&!tl.left){if(big)tl.F.slice().forEach(q=>{tl.V.push({x:q.x,y:q.y,r:q.h,t:0,T:.4})}),tl.F=[];finish(true)}}
 function world(dt0){const W=s.W,H=s.H,u=U(),cur=tl.cur;let sl=1;
  if(cur.down&&cur.marks.length)sl=C.slow;
  const near=tl.X.reduce((a,q)=>Math.max(a,q.u),0);if(tl.les===0&&near>.78)sl=.06;if(tl.les===1&&tl.H.length>=2&&!(cur.down&&cur.marks.length))sl=Math.min(sl,.3);
  if(tl.les<2){tl.lesT+=dt0;if(tl.lesT>16)tl.les=9}
  const dt=dt0*sl;tl.sl=sl;if(tl.on){tl.el+=dt;tl.rf=(tl.rf||0)-dt;if(tl.rf<=0){tl.rf=.1;refill()}}
  if(s.ship.inv>0)s.ship.inv-=dt;
  /* foes */
  for(const f of tl.F.slice()){f.in=Math.min(1,f.in+dt/(f.k==='sat'?.5:1.05));if(f.out)f.o2=Math.min(1,(f.o2||0)+dt/.8);if(f.hf>0)f.hf-=dt;if(f.st>0)f.st-=dt;f.ph+=dt;
   const e=ease(f.in),o3=f.out?ease(f.o2):0,q=e*(1-o3),LD=f.k==='sat'&&tl.F.find(z=>z.k==='lead');let gx,gy,gh;
   if(f.k==='lead'){gx=W*(.5+Math.sin(f.ph*.7)*(port()?.12:.16));gy=H*(port()?.34:.36)+Math.sin(f.ph*1.3)*H*.02;gh=(port()?170:262)*u}
   else if(f.k==='sat'){const a=f.ph*.9+f.slot*Math.PI;gx=(LD?LD.x:W/2)+Math.cos(a)*(port()?.33*W:.21*W);gy=(LD?LD.y:H*.36)+Math.sin(a)*H*.1;gh=(port()?72:100)*u}
   else{gx=f.fx*W+Math.sin(f.ph*1.1)*W*.022;gy=f.fy*H+Math.sin(f.ph*1.9)*H*.014;gh=f.fh*u}
   const ox=f.x;if(!(f.mk>0)){f.x=W/2+(gx-W/2)*q;f.y=H*.42+(gy-H*.42)*q}else f.mk-=dt0;f.h=Math.max(3,gh*(.05+.95*q));f.vx=(f.vx||0)*.85+(f.x-ox)*.15;
   if(f.st>0||f.in<1||f.out||!tl.on||f.k==='sat')continue;
   if(f.tell>0){f.tell-=dt;if(f.tell<=0){f.n=f.k==='lead'?(f.hp<f.mx*.5&&(f.w=(f.w||0)+1)%2?5:3):(tl.el>12&&Math.random()<.5?2:1);f.q=f.n;f.qt=0;f.dir=Math.random()<.5?1:-1;f.rev=Math.random()<.5;f.ax=.36+Math.random()*.28;f.ay=.6}}
   else if(f.q>0){f.qt-=dt;if(f.qt<=0){const i=f.n-f.q;shoot(f,f.rev?f.n-1-i:i,f.k==='lead'?f.n:1);f.q--;f.qt=f.k==='lead'?.13:.3;if(!f.q)f.cd=f.k==='lead'?1.55:1.5+Math.random()*1.1}}
   else{f.cd-=dt;const cap=tl.el<4?1:(port()?2:3)+(tl.el>12?1:0);if(f.cd<=0){if(f.k==='lead'||tl.F.filter(z=>z.tell>0||z.q>0).length+tl.X.length<cap)f.tell=.55;else f.cd=.18}}}
  /* shots: ease-in on u = perspective */
  for(let i=tl.X.length-1;i>=0;i--){const q=tl.X[i];q.u+=dt/q.T*(q.bad?1.25:1);const e=Math.pow(Math.min(1.05,q.u),1.9);q.x=q.sx+(q.tx-q.sx)*e;q.y=q.sy+(q.ty-q.sy)*e;q.r=(4+(port()?22:30)*e)*u;
   if(q.u>=1.06){tl.X.splice(i,1);if(tl.on){const p=s.ship,hx=p.x,hy=p.y,d0=s.dmg;p.x=q.x;p.y=q.y;api.hurt();tl.hit+=s.dmg-d0;p.x=hx;p.y=hy;s.shake=16}}}
  /* stroke */
  if(cur.cd>0)cur.cd-=dt0;if(cur.down){cur.t+=dt0;if(cur.marks.length?cur.t>C.line:cur.t>C.stroke){if(cur.marks.length)release();else{cur.down=false;cur.cd=C.cool}}}
  for(const p of cur.pts)p.a-=dt0;while(cur.pts.length&&cur.pts[0].a<=0&&!(cur.down&&cur.marks.length))cur.pts.shift();
  /* flying stars */
  for(let i=tl.V.length-1;i>=0;i--){const v=tl.V[i];v.t+=dt0;if(v.path){if(v.t<0)continue;const d=v.t*v.sp;let g=v.g||0;while(g<v.path.length-1&&v.path[g+1].d<d)g++;v.g=g;const a=v.path[g],b=v.path[Math.min(v.path.length-1,g+1)],m=b.d>a.d?Math.min(1,(d-a.d)/(b.d-a.d)):1;v.x=a.x+(b.x-a.x)*m;v.y=a.y+(b.y-a.y)*m;
     while(v.mi<v.marks.length&&v.marks[v.mi].d<=d){const M=v.marks[v.mi++],f=M.f;if(tl.F.includes(f)&&!f.out){const dm=v.v*M.n;f.hp-=dm;f.hf=.09;if(f.tell>0||f.q>0){f.tell=0;f.q=0;f.cd=1.3}f.st=Math.max(f.st,f.k==='lead'?.5:.7);api.burst(v.x,v.y,v.v>1?'#ffd466':'#8df4ff',5,200);if(v.first)api.pop(f.x,f.y-f.h*.55,'×'+M.n,'#ffd466',(port()?20:28)+M.n*4);snd('sfdmg',.34,.9+M.n*.09);s.shake=Math.max(s.shake,3+M.n);if(f.hp<=0)kill(f)}}
     if(d>=v.path[v.path.length-1].d)tl.V.splice(i,1)}
   else if(v.t>=v.T)tl.V.splice(i,1)}
  for(const h of tl.H)h.a=Math.min(1,h.a+dt0*4.5);
  tl.ax+=(cur.x-tl.ax)*Math.min(1,dt0*18);tl.ay+=(cur.y-tl.ay)*Math.min(1,dt0*18);
  if(tl.on&&tl.el>=C.dur)finish(false);
  if(s.state!=='playing')tl.abort()}

 /* ---- input ---- */
 function down(x,y,id){const c=tl.cur;if(!tl.on||c.down)return;c.x=x;c.y=y;if(c.cd>0)return;c.down=true;c.id=id;c.t=0;c.pts=[{x,y,a:.2}];c.marks=[];c.path=null;c.hitN=0;snd('eswish',.22,1.15);sweep(x,y,x,y)}
 function move(x,y,id){const c=tl.cur;if(!tl.view)return;const ox=c.x,oy=c.y;if(c.down&&c.id!=null&&id!=null&&id!==c.id)return;c.x=x;c.y=y;if(!c.down)return;if(Math.hypot(x-ox,y-oy)<1)return;c.pts.push({x,y,a:.2});if(c.pts.length>400)c.pts.shift();sweep(ox,oy,x,y)}
 function up(id){const c=tl.cur;if(!c.down||(id!=null&&c.id!=null&&id!==c.id))return;if(c.marks.length)release();else c.down=false}
 function sweep(ax,ay,bx,by){const c=tl.cur,u=U(),fz=(port()?20:16)*u;
  for(let i=tl.X.length-1;i>=0;i--){const q=tl.X[i];if(segD(q.x,q.y,ax,ay,bx,by)>q.r+fz)continue;
   if(q.u<C.open){if(q.u>C.early&&!c.marks.length&&!q.bad){q.bad=1;tl.early++;c.down=false;c.cd=.3;api.pop(q.x,q.y-q.r-10,'เร็วไป!','#ff8a9a',port()?18:22);api.sfx(180,.18,'square',.06,90);return}continue}
   const gold=q.u>=C.perfect&&!q.bad;tl.X.splice(i,1);tl.caught++;if(gold)tl.perf++;c.hitN=(c.hitN||0)+1;api.burst(q.x,q.y,gold?'#ffd466':'#38f2ff',gold?18:10,gold?300:200);s.stop=Math.max(s.stop,gold?.05:.02);snd('star',gold?.6:.42,1+tl.H.length*.06);if(gold){snd('sparry',.5);api.pop(q.x,q.y-q.r-12,'PERFECT','#ffd466',port()?22:30);s.shake=Math.max(s.shake,6)}
   if(tl.H.length<C.max)tl.H.push({v:gold?2:1,a:0,x:q.x,y:q.y});else{s.coins+=2;api.pop(q.x,q.y+20,'+2','#ffd466',16)}
   if(tl.les===0)tl.les=1}
  if(tl.H.length)for(const f of tl.F){if(f.out||f.in<.6||c.marks.some(m=>m.f===f))continue;if(segD(f.x,f.y,ax,ay,bx,by)<f.h*.4+fz*.6){if(!c.marks.length){c.t=0;c.path=c.pts.slice(-6)}c.marks.push({f,n:c.marks.length+1,i:0,x:f.x,y:f.y});f.mk=3;api.sfx(520+c.marks.length*130,.1,'triangle',.08,700+c.marks.length*170)}}}
 /* line -> stars fly it: straight smooth path hand -> foe 1 -> foe 2 ... */
 function release(){const c=tl.cur,M=c.marks;c.down=false;c.cd=C.cool;c.pts=[];if(!M.length)return;const hand=held(0),K=[{x:hand.x,y:hand.y},...M.map(m=>({x:m.f.x,y:m.f.y}))],P=[],n=14;
  for(let i=0;i<K.length-1;i++){const p0=K[Math.max(0,i-1)],p1=K[i],p2=K[i+1],p3=K[Math.min(K.length-1,i+2)];for(let q=0;q<n;q++){const t=q/n,f=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t*t*t);P.push({x:f('x'),y:f('y')})}if(i)M[i-1].i=i*n}
  P.push(K[K.length-1]);M[M.length-1].i=P.length-1;let d=0;P[0].d=0;for(let i=1;i<P.length;i++){d+=Math.hypot(P[i].x-P[i-1].x,P[i].y-P[i-1].y);P[i].d=d}
  const marks=M.map(m=>({f:m.f,n:m.n,d:P[m.i].d}));for(const m of M)m.f.mk=.75;tl.H.forEach((h,i)=>tl.V.push({path:P,marks,mi:0,v:h.v,t:-i*.045,sp:Math.max(1500,d/.42)*(s.W<s.H?.75:1),x:-99,y:-99,first:i===0,rot:i}));
  tl.best=Math.max(tl.best,M.length);tl.H=[];c.marks=[];api.sfx(700,.3,'triangle',.1,1500);snd('eswish',.4,.85);if(tl.les===1){tl.les=9;if(o.onLesson)o.onLesson()}}
 tl.down=down;tl.move=move;tl.up=up;
 const held=i=>{const n=tl.H.length,sp=(port()?25:44)*U(),x=port()?s.W*.36:s.W*.42;return{x:x+(i-(n-1)/2)*sp,y:s.H*(port()?.835:.835)-Math.cos((i-(n-1)/2)/9*3)*6*U()}};

 /* ---- drawing ---- */
 function hullArt(){const W=s.W,H=s.H,D=s.DPR,k=W+'x'+H+'x'+D;if(tl.hk===k)return tl.hull;tl.hk=k;const c=tl.hull=cv(W*D,H*.2*D),g=c.getContext('2d'),u=U(),y0=H*.8;g.scale(D,D);g.translate(0,-y0);const ty=port()?.9:.87;
  for(const m of[0,1]){const X=x=>m?W-x:x,w=W/2;let q=g.createLinearGradient(0,H*(ty-.05),0,H);q.addColorStop(0,'#6b8098');q.addColorStop(.16,'#33445c');q.addColorStop(.55,'#162133');q.addColorStop(1,'#080d17');g.fillStyle=q;g.beginPath();g.moveTo(X(0),H*(ty-.05));g.lineTo(X(w*.3),H*(ty-.02));g.lineTo(X(w*.5),H*(ty+.05));g.lineTo(X(w)+(m?-1:1),H*(ty+.05));g.lineTo(X(w)+(m?-1:1),H);g.lineTo(X(0),H);g.fill();
   q=g.createLinearGradient(X(0),0,X(w),0);q.addColorStop(0,'#0f6f90');q.addColorStop(.5,'#38f2ff');q.addColorStop(1,'#c8fdff');g.strokeStyle=q;g.lineWidth=2.4*u;g.beginPath();g.moveTo(X(0),H*(ty-.035));g.lineTo(X(w*.29),H*(ty-.006));g.lineTo(X(w*.49),H*(ty+.065));g.lineTo(X(w)+(m?-1:1),H*(ty+.065));g.stroke()}
  return c}
 tl.draw=c=>{const W=s.W,H=s.H,u=U(),cur=tl.cur,low=s.low;
  if(!s.t3){c.fillStyle='#040712';c.fillRect(0,0,W,H);c.fillStyle='rgba(200,230,255,.7)';for(const st of s.stars){const f=((st.y/H+s.t*-.12*st.z)%1+1)%1,x=W/2+(st.x-W/2)*(.08+1.3*f),y=H*.42+(st.x*7%H-H/2)*(.08+1.3*f);c.fillRect(x,y,1+f*1.6,1+f*1.6)}}
  /* foes, far first */
  const F=tl.F.slice().sort((a,b)=>a.h-b.h);
  for(const f of F){const n=f.k==='hornet'?'hornet':'raven',im=art(f.st>0?n+'_dazed':n),I=im.complete&&im.naturalWidth?im:art(n);if(!I.naturalWidth)continue;const h=f.h,w=h*I.naturalWidth/I.naturalHeight,sh=f.st>0?Math.sin(f.ph*60)*3*u:0;
   if(f.tell>0&&!low){const g=h*(1+.35*(1-f.tell/.55));c.globalCompositeOperation='lighter';c.globalAlpha=.85*(1-f.tell/.7);c.drawImage(G.red(),f.x-g/2,f.y-g/2,g,g);c.globalAlpha=1;c.globalCompositeOperation='source-over'}
   c.save();c.translate(f.x+sh,f.y);c.rotate(Math.max(-.2,Math.min(.2,(f.vx||0)*.035)));c.drawImage(I,-w/2,-h/2,w,h);if(f.hf>0){c.globalCompositeOperation='lighter';c.globalAlpha=.75;c.drawImage(I,-w/2,-h/2,w,h)}c.restore();
   if(f.tell>0){const g=h*.2*(1+1.2*(1-f.tell/.55));c.drawImage(G.red(),f.x-g,f.y-g,g*2,g*2)}
   if(f.k!=='sat'&&f.in>=1&&!f.out&&f.hp<f.mx){const bw=Math.max(40,h*.55),bh=(f.k==='lead'?9:5)*Math.max(.8,u),by=f.y-h*.5-bh-6;c.fillStyle='rgba(4,8,18,.85)';c.fillRect(f.x-bw/2-1.5,by-1.5,bw+3,bh+3);const g=c.createLinearGradient(f.x-bw/2,0,f.x+bw/2,0);g.addColorStop(0,'#ff8a9a');g.addColorStop(1,'#ff2e50');c.fillStyle=g;c.fillRect(f.x-bw/2,by,bw*Math.max(0,f.hp/f.mx),bh)}
   const mk=cur.down&&cur.marks.find(m=>m.f===f);if(mk){const r=h*.56;c.drawImage(G.ring(1),f.x-r,f.y-r,r*2,r*2);txt(c,'×'+mk.n,f.x,f.y-h*.58,(port()?20:28)+mk.n*4,'#ffd466')}}
  /* star line while drawing */
  if(cur.down&&cur.marks.length){const p=[held((tl.H.length-1)/2),...cur.marks.map(m=>({x:m.f.x,y:m.f.y})),{x:cur.x,y:cur.y}],a=p[0],b=p[p.length-1],gr=(q)=>{const g=c.createLinearGradient(a.x,a.y,b.x,b.y+.1);g.addColorStop(0,`rgba(255,250,220,${q})`);g.addColorStop(.5,`rgba(255,206,96,${q})`);g.addColorStop(1,`rgba(255,140,50,${q*.7})`);return g},P=[];
   for(let i=0;i<p.length-1;i++)for(let q=0;q<8;q++){const t=q/8,p0=p[Math.max(0,i-1)],p1=p[i],p2=p[i+1],p3=p[Math.min(p.length-1,i+2)],f=j=>.5*(2*p1[j]+(p2[j]-p0[j])*t+(2*p0[j]-5*p1[j]+4*p2[j]-p3[j])*t*t+(3*p1[j]-p0[j]-3*p2[j]+p3[j])*t*t*t);P.push({x:f('x'),y:f('y')})}P.push(b);
   ribbon(c,P,()=>13*u,gr(.1));ribbon(c,P,()=>7*u,gr(.24));ribbon(c,P,()=>2.6*u,gr(.95))}
  /* ship tail */
  const hu=hullArt(),jy=Math.sin(s.t*5)*2*u;c.drawImage(hu,0,H*.8+jy,W,H*.2);
  for(const x of[.08,.92]){const r=(port()?62:76)*u*(1+.08*Math.sin(s.t*23+x*9));c.globalCompositeOperation='lighter';c.drawImage(G.cy(),W*x-r,H*(port()?.935:.905)-r*.5,r*2,r);c.globalCompositeOperation='source-over'}
  /* sword arm follows the aim */
  if(arm.naturalWidth){const S=(port()?.4:.5)*u,px=W*(port()?.84:.73),py=H+(port()?40:70)*u,an=Math.max(-1.15,Math.min(.75,Math.atan2(tl.ax-px,py-tl.ay))),len=(port()?120:205)*u;c.save();c.translate(px,py);c.rotate(an*.82);const y0=-650*S;
   const bl=(w,a,b)=>{const g=c.createLinearGradient(0,y0,0,y0-len);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.beginPath();c.moveTo(-w,y0+30*S);c.lineTo(-w*.55,y0-len);c.lineTo(0,y0-len-w*2.6);c.lineTo(w*.55,y0-len);c.lineTo(w,y0+30*S);c.fill()},k=u*(port()?.62:1);
   if(!low){bl(17*k,'rgba(56,200,255,.08)','rgba(56,242,255,.08)');bl(11*k,'rgba(56,200,255,.2)','rgba(56,242,255,.22)')}bl(6*k,'#effeff','#86f0ff');c.drawImage(arm,-222*S,-672*S,448*S,672*S);c.restore()}
  /* shots, near ones on top */
  for(const q of tl.X.slice().sort((a,b)=>a.u-b.u)){const near=q.u>=C.open,gold=q.u>=C.perfect&&!q.bad,r=q.r,g=r*2.6;if(!low){c.globalCompositeOperation='lighter';c.drawImage(G.red(),q.x-g,q.y-g,g*2,g*2);c.globalCompositeOperation='source-over'}c.drawImage(G.orb(),q.x-r,q.y-r,r*2,r*2);
   const R=r*(1.12+1.9*Math.max(0,1-q.u));c.globalAlpha=near?1:.4;c.drawImage(G.ring(gold?1:0),q.x-R,q.y-R,R*2,R*2);c.globalAlpha=1}
  /* blade trail */
  const p=cur.pts;if(p.length>1&&!cur.marks.length){const a=p[0],b=p[p.length-1],m=z=>{const g=c.createLinearGradient(a.x,a.y,b.x,b.y+.1);g.addColorStop(0,`rgba(30,120,255,0)`);g.addColorStop(.6,`rgba(56,220,255,${z*.6})`);g.addColorStop(1,`rgba(225,255,255,${z})`);return g},f=w=>t=>w*u*Math.pow(t,.7)*(t>.93?(1-t)/.07*.8+.2:1);ribbon(c,p,f(24),m(.14));ribbon(c,p,f(14),m(.3));ribbon(c,p,f(5),m(1))}
  /* stars in hand, stars in flight, blasts */
  tl.H.forEach((h,i)=>{const t=held(i),e=ease(h.a),x=h.x+(t.x-h.x)*e,y=h.y+(t.y-h.y)*e-Math.sin(e*3.14)*40*u;star(c,x,y,(port()?11:18)*u*(h.v>1?1.15:1),h.v>1,s.t*1.5+i)});
  for(const v of tl.V){if(v.path){if(v.t>=0)star(c,v.x,v.y,(port()?13:20)*u,v.v>1,v.t*14+v.rot)}else{const k=v.t/v.T,r=v.r*(.35+.9*(1-(1-k)*(1-k)));c.globalCompositeOperation='lighter';c.globalAlpha=(1-k);c.drawImage(G.go(),v.x-r,v.y-r,r*2,r*2);c.globalAlpha=(1-k)*.8;c.drawImage(G.ring(1),v.x-r*.8,v.y-r*.8,r*1.6,r*1.6);c.globalAlpha=1;c.globalCompositeOperation='source-over'}}
  lesson(c)};
 function star(c,x,y,r,g,rot){if(!s.low){const q=r*2.3;c.globalCompositeOperation='lighter';c.drawImage(g?G.go():G.cy(),x-q,y-q,q*2,q*2);c.globalCompositeOperation='source-over'}c.save();c.translate(x,y);c.rotate(Math.sin(rot)*.4);c.drawImage(G.star(g?1:0),-r,-r,r*2,r*2);c.restore()}
 function txt(c,t,x,y,z,col){c.font=`800 ${Math.round(z)}px Kanit,"Chakra Petch",sans-serif`;c.textAlign='center';c.lineJoin='round';c.lineWidth=Math.max(4,z*.2);c.strokeStyle='#04060e';c.strokeText(t,x,y);c.fillStyle=col;c.fillText(t,x,y)}
 /* first-time lesson: time almost stops, a ghost hand shows the move */
 function lesson(c){if(tl.les>1||!tl.on)return;const u=U(),k=(performance.now()/1100)%1,e=ease(k),z=port()?19:27,tx=port()?s.W/2:s.W*.46,ty=port()?s.H*.535:s.H*.955;/* PC: on the ship's hull, clear of foes and shots */let a,b,t;
  if(tl.les===0){const q=tl.X.reduce((m,x)=>!m||x.u>m.u?x:m,null);if(!q||q.u<.55)return;const d=(port()?84:140)*u;a={x:q.x-d,y:q.y+d*.35};b={x:q.x+d,y:q.y-d*.35};t=T('กดค้าง แล้วลากผ่านกระสุน');txt(c,t,tx,ty,z,'#fff')}
  else{if(tl.H.length<2||(tl.cur.down&&tl.cur.marks.length)){if(tl.cur.down&&tl.cur.marks.length)txt(c,T('ปล่อยเพื่อส่งดาวกลับ'),tx,ty,z,'#ffd466');return}const f=tl.F.filter(q=>q.in>=1).sort((x,y)=>x.x-y.x);if(!f.length)return;const l=f[f.length-1],h=held((tl.H.length-1)/2);a=f.length>1?f[0]:h;b=l;t=T('มีดาวแล้ว! ลากผ่านศัตรู แล้วปล่อย');txt(c,t,tx,ty,z,'#ffd466')}
  const P=[];for(let i=0;i<=10;i++){const q=e*i/10;P.push({x:a.x+(b.x-a.x)*q,y:a.y+(b.y-a.y)*q})}const g=c.createLinearGradient(a.x,a.y,b.x,b.y+.1);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(1,'rgba(255,255,255,.7)');ribbon(c,P,q=>5*u*q,g);const h=P[10],r=17*u;c.globalAlpha=.9;c.drawImage(G.cy(),h.x-r*1.6,h.y-r*1.6,r*3.2,r*3.2);c.globalAlpha=1}
 /* alarm over the normal top-down view: red light from behind + countdown; and the dark blink of the turn */
 tl.over=c=>{const W=s.W,H=s.H;if(tl.ph==='warn'){const k=tl.t/C.warn,pu=.55+.45*Math.sin(tl.t*9),h=H*(.16+.1*k),g=c.createLinearGradient(0,H-h,0,H);g.addColorStop(0,'rgba(255,40,80,0)');g.addColorStop(.6,`rgba(255,40,80,${.2*pu})`);g.addColorStop(1,`rgba(255,70,90,${.6*pu})`);c.fillStyle=g;c.fillRect(0,H-h,W,h);
   txt(c,T('ศัตรูไล่หลัง!'),W/2,H*.44,port()?30:44,'#ff5a74');txt(c,String(Math.max(1,Math.ceil(C.warn-tl.t))),W/2,H*.44+(port()?52:74),port()?44:64,'#fff')}
  if(tl.dark>0){c.fillStyle=`rgba(3,6,16,${tl.dark})`;c.fillRect(-60,-60,W+120,H+120)}};
 tl.spark=(c,q)=>{const g=q.c==='#ffd466'?G.go():q.c==='#38f2ff'||q.c==='#8df4ff'?G.cy():G.red(),r=q.r*3.4;c.drawImage(g,q.x-r,q.y-r,r*2,r*2)};/* soft round sparks instead of squares */
 tl.label=()=>`★ ${tl.H.length}/${C.max} · ${tl.lead?T('หัวหน้าฝูง'):T('เหลือ {n} ลำ').replace('{n}',tl.left+tl.F.length)}`;
 return tl}
window.WTAIL={make,C};
})();
