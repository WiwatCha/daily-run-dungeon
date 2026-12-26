/* THE HUNTER UNDER THE CLOUDS (Zephyra, live since TUM 24 Dec 2026 "น่าเอาไปใส่ในเกมมาก"; ?under=0 = off) + one parked trial. 3D map only. Brief: prototypes/forge/BRIEF.md
   Hunter: 2 of Zephyra's 6 plain fights are hunters. Only a wake shows. Over an island you are safe; over open sky it comes for you.
           Slash the wake = first strike. It reaches you first = ambush. Same fight and Power Up as any plain foe. run.ex.hl = hunters left, P.unH = lesson learned.
           No 3D (slow device, ?ex3d=0) = the hunters stand on the map as ordinary foes (fgPlain).
   ?loop=1 = PARKED TRIAL (TUM 24 Dec: not now, keep it for later): fly a closed loop round 2 plain foes = one fight against both, 2 Power Ups.
   ?loop=1 and ?under=1 are test pages: they start a new Zephyra run by themselves and never save.
   Drawn by tools/three/ex3d-forge.js from FORGE.view. Hooks: sc.frame({fg}) and o.lift in 39x-explore3d.js, fgLive() in exGen. */
const FORGE=(()=>{const q=new URLSearchParams(typeof location!=='undefined'?location.search:''),loop=q.get('loop')==='1',ut=q.get('under')==='1';return{on:loop||ut||q.get('under')!=='0',test:loop||ut,loop,under:!loop&&q.get('under')!=='0',view:null,cap:0,hit:0,tr:[],u:null,x:null,two:null,an:null}})();
const FGK={step:22,len:2100,life:11/* s a trail point lives */,min:520/* shortest loop, px */,join:58,pair:290,hp:1.4/* a looped pair has 1.4x the HP of a normal pair: two rewards, one harder fight */,
 reach:205,touch:62,see:760,wind:.8,dash:.7,rest:3.2,vHunt:1.12,vDash:1.5};
const fgIn=(P,x,y)=>{let c=0;for(let i=0,j=P.length-1;i<P.length;j=i++){const a=P[i],b=P[j];if(a[1]>y!==b[1]>y&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])c^=1}return!!c};
const fgX=(a,b,c,d)=>{const s=(p,q,r)=>(q[0]-p[0])*(r[1]-p[1])-(q[1]-p[1])*(r[0]-p[0]);return s(a,b,c)*s(a,b,d)<0&&s(c,d,a)*s(c,d,b)<0};
/* plain foes only: seal keepers, the giant and time gates are fights of their own */
const fgFoe=o=>o.t==='fight'&&!o.done&&!o.rv&&!o.sk0&&!o.und;
const fgLand=(x,y)=>!EX3.on||!EX3.sc||!EX3.sc.land||EX3.sc.land(x,y);
function fgLabel(k,x,y,h,t,c){let e=FORGE['e'+k];if(!t||!EX3.ov){if(e){e.remove();FORGE['e'+k]=null}return}if(!e||e.parentNode!==EX3.ov){if(e)e.remove();e=FORGE['e'+k]=document.createElement('b');EX3.ov.appendChild(e)}
 const q=EX3.sc.project(x,y,h),w=EX3.ov.clientWidth,s=e.offsetWidth/2+8;e.className='fg-l '+(c||'');if(e.textContent!==t)e.textContent=t;e.style.transform=`translate(${Math.max(s,Math.min(w-s,q[0])).toFixed(1)}px,${Math.max(90,q[1]).toFixed(1)}px) translate(-50%,-100%)`}
/* ---- 1: the loop ---- */
function fgPairs(x){const L=x.o.filter(fgFoe);let b=null;for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const d=Math.hypot(L[i].x-L[j].x,L[i].y-L[j].y);if(d>460)continue;const mx=(L[i].x+L[j].x)/2,my=(L[i].y+L[j].y)/2,p=Math.hypot(mx-x.p[0],my-x.p[1]);if(!b||p<b.p)b={a:L[i],b:L[j],d,x:mx,y:my,p}}return b}
function fgLoop(x,wd,dt,V){const T=FORGE.tr,p=x.p;for(const q of T)q[2]+=dt;while(T.length&&T[0][2]>FGK.life)T.shift();
 const l=T[T.length-1];if(!l||Math.hypot(l[0]-p[0],l[1]-p[1])>FGK.step){T.push([p[0],p[1],0]);let s=0,i=T.length-1;for(;i>0&&s<FGK.len;i--)s+=Math.hypot(T[i][0]-T[i-1][0],T[i][1]-T[i-1][1]);if(i>0)T.splice(0,i);
  /* does the newest step cross or meet the trail? */const n=T.length;let cut=-1,len=0;if(n>12){for(let k=n-2;k>0;k--){len+=Math.hypot(T[k][0]-T[k-1][0],T[k][1]-T[k-1][1]);if(len<FGK.min||n-k<8)continue;if(fgX(T[n-2],T[n-1],T[k-1],T[k])||Math.hypot(T[k][0]-p[0],T[k][1]-p[1])<FGK.join){cut=k;break}}}
  if(cut>=0){const P=T.slice(cut),L=x.o.filter(o=>fgFoe(o)&&fgIn(P,o.x,o.y)).sort((a,b)=>Math.hypot(a.x-p[0],a.y-p[1])-Math.hypot(b.x-p[0],b.y-p[1]));
   if(L.length>1)return fgCatch(x,wd,P,L.slice(0,2));if(L.length)exPop(wd,L[0].x,L[0].y-120,TX('ล้อมได้ตัวเดียว ต้อง 2 ตัว'),'#fff3d6');T.splice(0,T.length-1)}}
 /* lesson until the first catch: a dotted road round the nearest pair, and the count while the loop is still open */
 const b=fgPairs(x);let hot=0;if(b&&b.p<950){const k=T.length>10?T.findIndex(q=>Math.hypot(q[0]-p[0],q[1]-p[1])<330&&T.length-T.indexOf(q)>20):-1,n=k>=0?[b.a,b.b].filter(o=>fgIn(T.slice(k),o.x,o.y)).length:0;hot=n>1?1:0;V.k=k;
  if(!FORGE.cap){const a=Math.atan2(b.b.y-b.a.y,b.b.x-b.a.x),A=b.d/2+165,B=175,P=[];for(let i=0;i<=64;i++){const t=i/64*6.2832,u=Math.cos(t)*A,w=Math.sin(t)*B;P.push([b.x+u*Math.cos(a)-w*Math.sin(a),b.y+u*Math.sin(a)+w*Math.cos(a)])}V.guide={p:P,a:Math.min(1,(950-b.p)/250)*(hot?.35:1)}}
  const c=hot?T[Math.max(0,V.k)]:null;fgLabel('p',c?c[0]:b.x,c?c[1]:Math.min(b.a.y,b.b.y)-60,c?90:260,b.p<800&&(hot||!FORGE.cap)?TX(hot?'ปิดวงตรงนี้!':'บินวนล้อม 2 ตัวนี้ให้ครบวง'):'',hot?'hot':'')}else fgLabel('p');
 FORGE.hot=(FORGE.hot||0)+(hot-(FORGE.hot||0))*Math.min(1,dt*8);V.hot=FORGE.hot;V.trail=T.concat([[p[0],p[1],0]])}
/* the loop closes: it draws tight and pulls both foes together, then one fight opens on both */
function fgCatch(x,wd,P,L){EXBUSY=1;EXP=null;for(const k in EXK)EXK[k]=0;FORGE.cap++;FORGE.tr=[];fgLabel('p');const step=Math.max(1,Math.floor(P.length/110));P=P.filter((_,i)=>i%step===0);
 const cx=(L[0].x+L[1].x)/2,cy=(L[0].y+L[1].y)/2,from=L.map(o=>[o.x,o.y]),dx=L[0].x<=L[1].x?-1:1;FORGE.an={t:performance.now(),P,cx,cy,L,from,dx,x};
 try{smp('chainbrk',.7,1.5);tone(330,.5,'sawtooth',.06,990);tone(660,.5,'triangle',.08,1320)}catch(e){}exPop(wd,cx,cy-190,TX('รวบได้ 2 ตัว!'),'#ffe27a')}
function fgAnim(V,now){const A=FORGE.an,u=Math.min(1,(now-A.t)/760),e=u*u*(3-2*u),k=1-.62*e;V.ring={p:A.P.map(q=>[A.cx+(q[0]-A.cx)*k,A.cy+(q[1]-A.cy)*k]),k:e,a:u<.1?u*10:1};
 A.L.forEach((o,i)=>{const s=(i?-1:1)*A.dx*88;o.x=A.from[i][0]+(A.cx+s-A.from[i][0])*e;o.y=A.from[i][1]+(A.cy-A.from[i][1])*e;o.al=0});
 if(u>.72&&!A.h){A.h=1;try{smp('swordhit',.9,.8);noise(.12,.2)}catch(_){}for(const o of A.L)document.querySelectorAll(`#exw .ex-o[data-o="${o.id}"]`).forEach(n=>n.classList.add('xhit'))}
 if(u>=1){FORGE.an=null;FORGE.two=exMob(A.L[1])||null;A.L[1].done=1;A.x.lp2=1;A.x.cut='';EXBUSY=0;exEnter(A.L[0])}}
/* ---- 2: the hunter under the clouds ---- */
/* really out over the clouds: the rim of an island still counts as the island, so what looks safe is safe */
const fgSky=p=>!fgLand(p[0],p[1])&&[[52,0],[-52,0],[0,52],[0,-52]].every(q=>!fgLand(p[0]+q[0],p[1]+q[1]));
function fgNew(x){const W=exWx();for(let i=0;i<60;i++){const a=Math.random()*6.283,r=560+Math.random()*160,q=[x.p[0]+Math.cos(a)*r,x.p[1]+Math.sin(a)*r];if(q[0]<80||q[0]>W.w-80||q[1]<120||q[1]>W.h-80||fgLand(...q)&&i<50)continue;const L=plMobs(S.run).filter(m=>exInkId({t:'fight',img:foeSrc(m)})),m=L[(3-x.hl+(S.seed||0))%L.length],u={x:q[0],y:q[1],vx:0,vy:0,st:'roam',t:0,cd:1.2,a:0,up:.15,hot:0,p:[],pd:0,sky:0,or:Math.random()<.5?1:-1,m,img:foeSrc(m),rb:0};
  exInkLoad(exInkId({t:'fight',img:u.img}),`art/ui/ink/${exInkId({t:'fight',img:u.img})}.webp`,EXIK.ink);return u}return null}
/* the open side of No.37 nearest to the hunter: a straight way over clouds only. null = no room for a leap here */
function fgSide(u,p){let b=null,bd=9e9;for(let i=0;i<14;i++){const a=i/14*6.2832,c=Math.cos(a),n=Math.sin(a);let ok=1;for(let r=60;r<=300&&ok;r+=60)if(fgLand(p[0]+c*r,p[1]+n*r))ok=0;if(!ok)continue;const d=Math.hypot(p[0]+c*240-u.x,p[1]+n*240-u.y);if(d<bd){bd=d;b=a}}return b}
/* how many of this run's plain fights are hunters (exGen) */
const fgLive=run=>FORGE.under&&!FORGE.test&&!run.train&&PLANETS[run.pi].id==='zephyra'?2:0;
/* no 3D view: the hunters left stand on the map as ordinary foes, at the free spots furthest from everything */
function fgPlain(run){const x=run.ex,W=exWx();let add=0;while(x.hl>0){x.hl--;const q=W.spots.map(p=>[p,Math.min(...x.o.filter(o=>o.t!=='bub'&&!o.done).map(o=>Math.hypot(o.x-p[0],o.y-p[1])),Math.hypot(x.p[0]-p[0],x.p[1]-p[1])*.7)]).sort((a,b)=>b[1]-a[1])[0][0],L=plMobs(run),m=L[(x.hl+(S.seed||0))%L.length],n=JR_PL.zephyra.fight[x.hl%JR_PL.zephyra.fight.length];
  x.o.push({id:x.o.length,t:'fight',nm:n[0],bg:n[1],x:q[0],y:q[1],hx:q[0],hy:q[1],ph:x.hl*2,done:0,mid:m.id,img:foeSrc(m)});add=1}return add}
/* no hunt: none left, the second one waits until the first storm wall is open and passed, the giant Wind Cutter is up, or the boss gate is near */
const fgCalm=x=>!x.hl||!FORGE.test&&(x.hl<2&&exZoneW(exWx(),x.p[1])<1||x.o.some(o=>o.rm&&!o.done&&(o.up>0||Math.hypot(o.x-x.p[0],o.y-x.p[1])<700))||x.o.some(o=>o.t==='boss'&&Math.hypot(o.x-x.p[0],o.y-x.p[1])<420));
function fgUnder(x,wd,dt,V){if(fgCalm(x)){FORGE.u=null;return fgLabel('u')}if(!EX3.on)return;let u=FORGE.u;if(!u){FORGE.wt=(FORGE.wt==null?(FORGE.test?1.5:9):FORGE.wt)-dt;if(FORGE.wt>0||x.gr>0||(x.orbs||[]).length)return;u=FORGE.u=fgNew(x);if(!u)return;FORGE.wt=0}
 const p=x.p,dx=p[0]-u.x,dy=p[1]-u.y,d=Math.hypot(dx,dy)||1,sky=fgSky(p);u.sky=sky?u.sky+dt:0;u.t+=dt;u.cd-=dt;u.a=Math.min(1,u.a+dt*1.4);let tx=0,ty=0,sp=0,up=.2,hot=0,turn=3;
 const go=s=>{u.st=s;u.t=0};
 if(u.st==='roam'){/* circles just out of reach, slow and low */const a=Math.atan2(u.y-p[1],u.x-p[0])+.5*u.or,R=440;tx=p[0]+Math.cos(a)*R-u.x;ty=p[1]+Math.sin(a)*R-u.y;sp=EX_SP*(d>620?1.05:.55);if(u.cd<0&&u.sky>.35&&d<FGK.see&&fgSide(u,p)!=null)go('hunt')}
 else if(u.st==='hunt'){/* swims to an open side of you: it never leaps through an island */const A=u.ang=fgSide(u,p);if(A==null||!sky&&u.t>.3){go('roam');u.cd=.8}else{tx=p[0]+Math.cos(A)*240-u.x;ty=p[1]+Math.sin(A)*240-u.y;const g=Math.hypot(tx,ty);sp=Math.min(EX_SP*FGK.vHunt,g*6);up=.6;if(g<70&&u.up>.35){go('wind');try{smp('alert',.85,.8);tone(58,.8,'sawtooth',.13,120)}catch(e){}}}}
 else if(u.st==='wind'){/* keeps its distance beside you while the cloud swells: the moment to get ready, or to strike first */tx=p[0]+Math.cos(u.ang)*240-u.x;ty=p[1]+Math.sin(u.ang)*240-u.y;sp=Math.min(EX_SP*1.15,Math.hypot(tx,ty)*6);up=1;if(!sky){go('roam');u.cd=1.2;exPop(wd,p[0],p[1]-170,TX('บนเกาะ ปลอดภัย'),'#8ff0ff')}hot=Math.min(1,u.t/FGK.wind);turn=7;if(u.st==='wind'&&u.t>FGK.wind){go('dash');u.vx=dx/d*EX_SP*FGK.vDash;u.vy=dy/d*EX_SP*FGK.vDash;u.hit=0;try{smp('boom',.6,1.2);noise(.3,.16)}catch(e){}}}
 else if(u.st==='dash'){up=1.1;hot=1;if(d<FGK.touch&&!u.hit){if(sky){u.x+=dx*.5;u.y+=dy*.5;return fgOut(x,wd,u,0)}u.hit=1}if(u.t>FGK.dash){exPop(wd,p[0],p[1]-170,TX(u.hit?'บนเกาะ มันขึ้นมาไม่ได้':'หลบได้!'),'#8ff0ff');go('roam');u.cd=FGK.rest;u.or*=-1}}
 if(fgLand(u.x,u.y))up=-.7;/* under an island: deep, nothing to see */
 if(u.st!=='dash'){const l=Math.hypot(tx,ty)||1;u.vx+=(tx/l*sp-u.vx)*Math.min(1,dt*turn);u.vy+=(ty/l*sp-u.vy)*Math.min(1,dt*turn)}else if(u.t<.18){/* a little steering at the start, none later: a dash sideways beats it */const v=EX_SP*FGK.vDash;u.vx+=(dx/d*v-u.vx)*dt*6;u.vy+=(dy/d*v-u.vy)*dt*6}
 u.x+=u.vx*dt;u.y+=u.vy*dt;u.up+=(up-u.up)*Math.min(1,dt*5);u.hot+=(hot-u.hot)*Math.min(1,dt*10);
 for(const q of u.p)q[2]+=dt;while(u.p.length&&u.p[u.p.length-1][2]>2.6)u.p.pop();const h=u.p[0];if(!h||Math.hypot(h[0]-u.x,h[1]-u.y)>14){const s=h?h[3]-Math.hypot(h[0]-u.x,h[1]-u.y):9e5;u.p.unshift([u.x,u.y,0,s]);if(u.p.length>66)u.p.length=66}
 if(u.st!=='roam'){u.rb-=dt;if(u.rb<=0){u.rb=u.st==='hunt'?.5:.24;try{tone(54,.22,'sine',.16,38)}catch(e){}}}
 V.wake={x:u.x,y:u.y,p:u.p,up:u.up,hot:u.hot,a:u.a,d:Math.atan2(u.vx,u.vy)};
 const ph=exPhoneUI(),key=TX(exSlKey()),r=fgReach(x);fgLabel('u',u.x,u.y,90+70*u.up,r?key+' '+TX('ฟันเลย!'):u.st==='wind'?TX('มันจะพุ่งแล้ว'):!(FORGE.hit||P.unH)&&u.st==='roam'&&d<640&&!fgLand(u.x,u.y)?TX('มีตัวอะไรอยู่ใต้เมฆ'):'',r||u.st==='wind'?'hot':'')}
const fgReach=x=>{const u=FORGE.u;return!!u&&u.up>.45&&u.st!=='roam'&&Math.hypot(u.x-x.p[0],u.y-x.p[1])<FGK.reach&&!fgLand(x.p[0],x.p[1])};
/* out of the clouds: slashed (win = 1) or it got No.37 */
function fgOut(x,wd,u,win){const W=exWx();EXBUSY=1;EXP=null;for(const k in EXK)EXK[k]=0;fgLabel('u');FORGE.u=null;x.hl--;FORGE.wt=FORGE.test?9:25;if(win){FORGE.hit++;if(!FORGE.test&&!P.unH){P.unH=1;saveP()}}
 const o={id:x.o.length,t:'fight',nm:'นักล่าใต้เมฆ',bg:W.bg.guard,x:u.x,y:u.y,ph:0,done:0,und:1,sl:win?1:0,al:win?0:1,mid:u.m.id,img:u.img,lift:-190};x.o.push(o);
 FORGE.jump={t:performance.now(),o,u,win,x};try{win?smp('swordhit',.95,1):smp('mboom',.9,1);noise(.3,.2)}catch(e){}exPop(wd,o.x,o.y-150,TX(win?'ฟันโดนใต้เมฆ!':'มันโผล่มาแล้ว!'),win?'#ffe27a':'#ff8a7a')}
function fgJump(V,now){const J=FORGE.jump,t=(now-J.t)/520,u=Math.min(1,t),o=J.o;o.lift=-190+(J.win?230:150)*Math.sin(u*1.75);V.wake={x:o.x,y:o.y,p:J.u.p,up:1.1*(1-u),hot:1-u,a:1-u*.7};
 if(u>=1){FORGE.jump=null;const x=J.x,run=S.run;o.lift=0;if(J.win){x.fs=1;x.cut='fs'}else{x.cut='amb';if(run.hp>1){run.hp--;x.ambHp=1}else x.ambHp=0}EXBUSY=0;exEnter(o)}}
/* every frame, just before the 3D view is drawn */
function fgTick(x,wd,now,dr){const V={};if(FORGE.x!==x){FORGE.x=x;FORGE.tr=[];FORGE.u=null}const dt=EXBUSY||x.hold||S.paused?0:dr;if(!FORGE.test&&x.hl>0&&!EXBUSY&&!ex3Want(S.run)){FORGE.view=null;fgLabel('u');fgPlain(S.run);render();return}if(!EX3.on||!EX3.sc){FORGE.view=null;if(FORGE.jump)fgJump({},now);/* 3D switched off while the hunter leaps out: the fight must still open */return}
 if(FORGE.an)fgAnim(V,now);else if(FORGE.jump)fgJump(V,now);else{if(FORGE.loop&&(dt>0||FORGE.tr.length)){if(dt>0)fgLoop(x,wd,dt,V);else V.trail=FORGE.tr}
  if(FORGE.under&&!EXBUSY){if(dt>0)fgUnder(x,wd,dt,V);else if(FORGE.u){const u=FORGE.u;V.wake={x:u.x,y:u.y,p:u.p,up:u.up,hot:u.hot,a:u.a,d:Math.atan2(u.vx,u.vy)}}}}
 if(EXBUSY||x.hold||dt===0&&!EXBUSY){fgLabel('p');fgLabel('u')}FORGE.view=V}
function fgNova(x){const u=FORGE.u;if(FORGE.under&&u){if(u.st==='wind'||u.st==='dash')return['panic',`มันพุ่งมาแล้ว! ${exSlKey()} ฟันคลื่นตรงหน้าเลยค่ะ`];if(u.st==='hunt')return['worried','มันตามเรามาใต้เมฆ! ขึ้นเกาะก็ปลอดภัย หรือรอฟันมันค่ะ'];if(!(FORGE.hit||P.unH)&&EXNEAR<0)return['thinking','เห็นรอยคลื่นในเมฆไหมคะ มันล่าเราเฉพาะตอนบินข้ามที่โล่งค่ะ']}
 if(FORGE.loop){const b=fgPairs(x);if(b&&b.p<800)return FORGE.hot>.5?['scheming','เหลือนิดเดียว! บินกลับไปชนรอยไฟของเราค่ะ']:!FORGE.cap?['thinking','บินวนรอบ 2 ตัวนั้นให้ครบวง ได้สู้ทีเดียว 2 ตัว ชนะเลือก Power Up ได้ 2 ค่ะ']:null}return null}
/* loop trial: the 6 plain foes live in pairs, the first pair close to the landing spot */
function fgSetup(run){const x=run.ex,W=exWx(),L=x.o.filter(o=>o.t==='fight'),sd=o=>Math.hypot(o.x-W.start[0],o.y-W.start[1]);if(!FORGE.loop)return;L.sort((a,b)=>sd(a)-sd(b));const rest=L.slice();
 for(let k=0;k<3&&rest.length>1;k++){const a=rest.shift();rest.sort((p,q)=>(exZoneW(W,p.hy)!==exZoneW(W,a.hy))-(exZoneW(W,q.hy)!==exZoneW(W,a.hy))||Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y));const b=rest.shift(),oth=x.o.filter(o=>o!==a&&o!==b&&o.t!=='bub');let best=null;
  for(let i=0;i<24;i++){const t=i/24*6.2832,q=[a.hx+Math.cos(t)*FGK.pair,a.hy+Math.sin(t)*FGK.pair*.8];if(q[0]<220||q[0]>W.w-220||q[1]<260||q[1]>W.h-200||exZoneW(W,q[1])!==exZoneW(W,a.hy)||Math.hypot(q[0]-W.start[0],q[1]-W.start[1])<360)continue;const c=Math.min(...oth.map(o=>Math.hypot(o.x-q[0],o.y-q[1])))-Math.abs(Math.sin(t))*60;if(!best||c>best.c)best={c,q}}
  if(best){b.x=b.hx=best.q[0];b.y=b.hy=best.q[1]}rest.sort((p,q)=>sd(p)-sd(q))}}
if(FORGE.on&&typeof document!=='undefined'&&document.addEventListener){
 if(FORGE.test){window.TFX_FORCE=1;/* the effects only exist in 3D */LS.set=()=>{};ckRun=()=>{}}
 if(FORGE.test){const g0=exGen;exGen=function(run){const out=g0.apply(this,arguments);if(PLANETS[run.pi].id==='zephyra'){run.ex.hl=FORGE.under?3:0;fgSetup(run)}return out}}
 {const t0=ex3Tick;ex3Tick=function(v,x,W,F,wd,me,dt,now){try{if(W.th==='wind')fgTick(x,wd,now,dt)}catch(e){console.error('forge',e)}return t0.apply(this,arguments)}}
 {const n0=exNova;exNova=function(x){return fgNova(x)||n0.apply(this,arguments)}}
 {const v0=exView;exView=function(){const run=S.run;if(run&&run.ex&&run.ex.hl>0&&!FORGE.test&&!ex3Want(run))fgPlain(run);return v0.apply(this,arguments)}}
 {const s0=exSlash;exSlash=function(){const run=S.run,x=run&&run.ex;if(FORGE.under&&x&&!EXBUSY&&!JF&&!S.paused&&fgReach(x)){const u=FORGE.u,now=performance.now();if(exSwBusy(now))return;EXSW.t=now;EXST.ang=Math.atan2(u.x-x.p[0],-(u.y-x.p[1]));exSlashAnim();try{EXSF.swing()}catch(e){}return fgOut(x,document.getElementById('exw'),u,1)}return s0.apply(this,arguments)}}
 /* a looped pair: the second foe is the one you caught, both a bit tougher; the win gives two picks from the same three orbs */
 if(FORGE.loop){{const b0=sqBuild;sqBuild=function(type,foe,opt,run,i,sc){const m=FORGE.two;if(!m)return b0.apply(this,arguments);FORGE.two=null;rollAfx(type,foe,R(S.seed,900+i));const r=R(S.seed,950+i),f=mkMob(m,sc,r);f.el=m.el;foeFin(f,'fight',run);const tot=foe.max*SQ_HP*FGK.hp;foe.sqi=0;f.sqi=1;foe.hp=foe.max=Math.round(tot*.55);f.hp=f.max=Math.round(tot*.45);foe.fgk=FGK.hp;return[foe,f]}}
  {const w0=exOrbWin;exOrbWin=function(){const x=S.run.ex,two=x.lp2;x.lp2=0;const out=w0.apply(this,arguments),s=(x.orbs||[])[(x.orbs||[]).length-1];if(two&&s&&s.k.length>1)s.two=1;return out}}
  /* the second pick: the two cards left over come back once */
  {const t0=puTake;puTake=function(){const s=PUK.s,k=PUK.sel,x=S.run&&S.run.ex,out=t0.apply(this,arguments);if(s&&s.two&&x&&!x.orbs.includes(s)){x.orbs.unshift({k:s.k.filter(q=>q!==k),rm:s.rm,rr:s.rr});x.hold=1}return out}}}
 {const css=document.createElement('style');css.textContent=`.fg-l{position:absolute;left:0;top:0;white-space:nowrap;font:800 clamp(15px,1.5vw,22px)/1.2 Kanit,sans-serif;color:#d9fff8;text-shadow:0 0 3px #06181c,0 2px 0 #06181c,0 0 14px rgba(70,220,210,.55);pointer-events:none;z-index:6}.fg-l.hot{color:#ffe08a;font-size:clamp(18px,1.9vw,28px);text-shadow:0 0 3px #2a1204,0 2px 0 #2a1204,0 0 16px rgba(255,150,50,.75)}`;document.head.appendChild(css)}
 if(FORGE.test){const boot=()=>{try{P.tut=1;P.tutP=3;P.fw=Math.max(P.fw||0,9);P.hles=3;P.hel=1;P.exWc=1;P.camp.open=1;if(!P.camp.clear.includes('ignis'))P.camp.clear.push('ignis');campStart(1,{dev:1});S.screen='cmap';render()}catch(e){console.error('forge',e)}};
 window.__noOpening=1;window.__fg=FORGE;window.addEventListener('load',()=>setTimeout(boot,60))}}
