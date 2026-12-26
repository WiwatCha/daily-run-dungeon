/* THE SCENERY OF IGNIS FIGHTS BACK (TUM 25 Dec 2026: "เพิ่ม A กับ B แต่ B ไม่ต้องเกิดบ่อย"). On by default (TUM 25 Dec 21:48), ?wild=0 = off, ?wild=1 = test page (own Ignis run, never saves).
   A  slash a big crystal = it flies off away from No.37, slash a rock spire = it topples. Both follow the light on the ground (the line is the real path: trPlan).
      Crystal hits crystal = that one flies on. A foe that is hit is dizzy TRC.dz seconds: any slash or touch = first strike (the same HP -20% as today, no new number).
      The rival bats it away and still opens its long duel; the Red Machine is never a target. Each piece works once per planet.
      A few extra crystals are placed next to this run's foes (trPlace), so there is always something to aim with.
   B  a lava wave rolls up the map, at most TRC.max times a planet, never near a chase, the giant or a pick page. The ground it will cover turns red and Nova puts up ONE dome near No.37 = the only safe place
      (arrows + countdown lead there; the first wave of a player's life waits until No.37 is in the dome, 8 s at most). Fly up with it = ride it over everything,
      dash through = safe, else O2 -6 (same as the bolts and rockfalls of planets 3-4). It dies at the next closed fire wall.
   State: run.ex.trn = {add: placed crystals, gone: {index: 1 | fall angle}, w: wave}. Drawn by tools/three/ex3d-terrain.js from TRN.view. No 3D map = none of this exists. */
const TRN=(()=>{const q=new URLSearchParams(typeof location!=='undefined'?location.search:''),m=q.get('wild');return{on:m!=='0',test:m==='1',first:+q.get('wave')||0,fly:[],fall:[],ev:[],view:null,x:null,rev:0,sh:0,hs:0,ride:0,l:null,aim:null}})();
const TRC={dz:10,sp:1250,see:900,hop:720,free:560,reach:120,hint:240,max:2,first:[3,6]/* s of map time before the first wave: from, + random. A whole planet is only 25-40 s of flying, fights not counted */,gap:[11,6],again:.5/* chance of a second one */,
 warn:1.7,from:820,wsp:1080/* it comes in fast */,rsp:800/* and carries you at 1.7x your own speed */,len:2700,room:800,o2:6,dome:155,hold:8/* s the first wave ever waits for the player */};
/* 1 = flat rock (from hlg.png, one bit per 40 px of the big map): crystals are never placed on lava or on a cliff edge */
const TRM=(()=>{let b=null;return(x,y)=>{if(!b)b=atob('///////////j///////4AwB/////4AgB//gf/4AgB//gf/4Agf//gf//Bwf//g///////////////4f///////wf///////4f////j//4f////h+Afh///Bg+ADB///jgeADAgf8jAQAAAAP8BAAAAAAA4BAA/AAAA4BAA/AAYA4GAA/gAYH/+AAOAA8A/+AAAAB+A//AAAAA/g/+AAAAAfA/8AAAAAPA4AHAAAIOA4AGGAIAeA4AGD8MAeA4AOD8EAAAwAcD+EAA/wAwD+AAA/wAAP/gAH/4IAPwAAB/4QAfAAABn/wAcABgBj/wAAABgBj/wAAGAAhj/wAAOAf////AAfAf///+AAPA////+AAPB////+AD/h/h///AIfh/gP/+AAfj/gP/+AAf//gH/+AA/+HEH//AB/+AEH//8P/+AAD//8P/GAAD//8f/HCAD/////H/AH//////+Af//////4B/D//H//AA/B//H/+AA/AA/H/4AQ/AAB//4A4AAAA//4AAAAAAf/+AAAAAAcP/gAAwAAcP/+AA4AA8P/4YA4AA///4cA+AD///4fw+AAf/////+AAf/////+IAP///////gB//j//z/wB//h4fgf4B//hAfgHwA//gAfgHgAAfgA/8HAAAHgB/gAAAAHgA/AAAAPHgAfAAAA/HhAPgAAB//zAA/AAD///wAxAAf//+AAwAA///8AAwAB///wAAgAB///wAHAAB///wADAAAD//wABAQAD//wCBAQAA/+IBBAYAI/+MABMQH4+OOAD/gP/+OPAB/Af/+P8AB/Af///AAA+AP///AAA+AP//+AEA8AP//+DGA4AP//+P8A4ED////8A4MD////8AA==');const i=Math.max(0,Math.min(53,Math.round(x/40))),j=Math.max(0,Math.min(96,Math.round(y/40))),n=j*54+i;return b.charCodeAt(n>>3)>>(7-(n&7))&1}})();
const trOn=()=>TRN.on&&EX3.on&&S.run&&S.run.ex&&PLANETS[S.run.pi].id==='ignis';
const trR=p=>p.s*(p.k==='crystal'?.3:p.k==='spire'?.2:.38);
const trCut=p=>p&&!p.sat&&(p.k==='crystal'&&p.s>=70||p.k==='spire'&&p.s>=90);
const trHit=o=>EXFOE(o)&&!o.done&&!o.rm;
const trWall=(x,a,b)=>(EXW.ignis.walls||[]).some((wy,i)=>!exWallOpen(x,i)&&(a-wy)*(b-wy)<=0);
const trDa=(a,b)=>Math.abs(Math.atan2(Math.sin(a-b),Math.cos(a-b)));
/* ---- the pieces of this run: the map's own props + the placed crystals ---- */
function trPlace(x){let z=(S.seed*31+S.run.pi*977+13)%2147483647||7;const r=()=>(z=(z*16807)%2147483647)/2147483647,W=EXW.ignis,B=EX3W.ignis.props,A=[],f0=EX3W.ignis.fortress,
  ok=(px,py)=>px>130&&px<W.w-130&&py>140&&py<W.h-150&&TRM(px,py)&&!x.o.some(o=>Math.hypot(o.x-px,o.y-py)<(o.t==='bub'?80:o.rm?330:165))&&!W.walls.some(w=>Math.abs(w-py)<200)&&!B.concat(A).some(p=>Math.hypot(p.x-px,p.y-py)<trR(p)+(p.sat?40:95))&&!(Math.abs(px-f0[0])<330&&Math.abs(py-f0[1])<300),
  put=(tx,ty,d,n,a0,w)=>{for(let i=0;i<60;i++){const a=a0+(r()-.5)*w,D=d+r()*n,px=tx+Math.cos(a)*D,py=ty+Math.sin(a)*D;if(ok(px,py)&&!trWall({o:[]},ty,py)){const p={k:'crystal',x:Math.round(px),y:Math.round(py),s:Math.round(92+r()*44),c:r()<.5?'p':'o'};A.push(p);return p}}return null},
  L=x.o.filter(o=>trHit(o)&&!o.rv).sort((a,b)=>Math.hypot(a.x-x.p[0],a.y-x.p[1])-Math.hypot(b.x-x.p[0],b.y-x.p[1])),F=L.splice(0,1).concat(L.sort(()=>r()-.5));
 let n=0;for(const o of F){if(n>=5)break;const p=put(o.x,o.y,300,200,Math.PI/2,2.4);if(!p)continue;n++;/* two of them get a second crystal in front: hit it, it hits the next */if(n===2||n===4)put(p.x,p.y,270,150,Math.atan2(p.y-o.y,p.x-o.x),1.1)}return A}
function trState(x){if(!x.trn){x.trn={add:trPlace(x),gone:{},w:{n:0,ph:'idle',t:TRN.first||TRC.first[0]+Math.random()*TRC.first[1]}}}
 if(TRN.x!==x||TRN.n!==x.trn.add.length){TRN.x=x;TRN.n=x.trn.add.length;TRN.P=EX3W.ignis.props.concat(x.trn.add);TRN.fly=[];TRN.fall=[];TRN.ride=x.trn.w.ph==='act'&&x.trn.w.ride?1:0/* saved while riding the wave: still on it */;TRN.rev++}return x.trn}
/* for 39x-explore3d.js: what the scene is built from, and what still blocks the way */
const trProps=(x,C)=>TRN.on&&C===EX3W.ignis?(trState(x),TRN.P):C.props;
const trSolid=(x,C)=>TRN.on&&C===EX3W.ignis?(trState(x),TRN.P.filter((p,i)=>x.trn.gone[i]==null)):C.props;
/* ---- A: where does it go ---- */
/* one flight of piece i, pushed along angle a: {i, foe | next, tx, ty}. The first thing in the way takes the hit; n = links so far (a chain may bend more) */
function trHop(x,i,a,n,used){const P=TRN.P,p=P[i],cone=n?.95:.62;let b=null;const dirTo=q=>Math.atan2(q.y-p.y,q.x-p.x);
 for(const o of x.o){if(!trHit(o)||!exSeen(x,o)||o.dz>0||trWall(x,p.y,o.y))continue;const d=Math.hypot(o.x-p.x,o.y-p.y),da=trDa(dirTo(o),a);if(d>TRC.see||da>cone)continue;const s=d*(1+da*1.2);if(!b||s<b.s)b={s,d,foe:o,tx:o.x,ty:o.y}}
 let c=null;for(let j=0;j<P.length;j++){const q=P[j];if(j===i||used.has(j)||q.k!=='crystal'||!trCut(q)||x.trn.gone[j]!=null||!exSeen(x,q)||trWall(x,p.y,q.y))continue;const d=Math.hypot(q.x-p.x,q.y-p.y),da=trDa(dirTo(q),a);
  if(b){/* stands in the way of the shot */if(d>=b.d||Math.sin(trDa(dirTo(q),dirTo(b.foe)))*d>trR(q)+38||trDa(dirTo(q),dirTo(b.foe))>1.2)continue}else if(d>TRC.hop||da>cone)continue;const s=d*(1+da*1.2);if(!c||s<c.s)c={s,d,next:j,tx:q.x,ty:q.y}}
 if(c)return{i,...c};if(b)return{i,...b};let L=TRC.free;for(const wy of EXW.ignis.walls)if(trWall(x,p.y,p.y+Math.sin(a)*L))L=Math.min(L,Math.abs((wy-p.y)/Math.sin(a))-20);return{i,tx:p.x+Math.cos(a)*L,ty:p.y+Math.sin(a)*L,d:L}}
/* a spire falls away from the blade, turned a little towards what it can reach */
function trDrop(x,i,a){const p=TRN.P[i],L=p.s*.95;let b=null;const see=(q,foe)=>{const d=Math.hypot(q.x-p.x,q.y-p.y),t=Math.atan2(q.y-p.y,q.x-p.x),da=trDa(t,a);if(d<L+90&&da<.7&&(!b||d*(foe?1:1.6)<b.s))b={s:d*(foe?1:1.6),t}};
 x.o.forEach(o=>trHit(o)&&exSeen(x,o)&&!trWall(x,p.y,o.y)&&see(o,1));TRN.P.forEach((q,j)=>j!==i&&q.k==='crystal'&&trCut(q)&&x.trn.gone[j]==null&&!trWall(x,p.y,q.y)&&see(q,0));const t=b?b.t:a,ux=Math.cos(t),uy=Math.sin(t),
  on=(q,w)=>{const dx=q.x-p.x,dy=q.y-p.y,k=dx*ux+dy*uy;return k>-20&&k<L+80&&Math.abs(dx*uy-dy*ux)<w};
 return{i,a:t,L,foes:x.o.filter(o=>trHit(o)&&exSeen(x,o)&&!trWall(x,p.y,o.y)&&on(o,100)),cr:TRN.P.map((q,j)=>j).filter(j=>j!==i&&TRN.P[j].k==='crystal'&&trCut(TRN.P[j])&&x.trn.gone[j]==null&&!trWall(x,p.y,TRN.P[j].y)&&on(TRN.P[j],70))}}
/* the whole path, for the light on the ground */
function trPlan(x,i,a){const P=TRN.P,out=[],used=new Set([i]),go=(j,t,n)=>{for(;n<6;n++){const h=trHop(x,j,t,n,used),q=P[j];out.push([q.x,q.y,h.tx,h.ty,h.foe?2:h.next!=null?1:0]);if(h.next==null)return;t=Math.atan2(h.ty-q.y,h.tx-q.x);j=h.next;used.add(j)}};
 if(P[i].k==='spire'){const d=trDrop(x,i,a),p=P[i];out.push([p.x,p.y,p.x+Math.cos(d.a)*d.L,p.y+Math.sin(d.a)*d.L,d.foes.length?2:d.cr.length?1:0]);d.cr.forEach(j=>used.add(j));d.cr.slice(0,3).forEach(j=>go(j,d.a,1))}else go(i,a,0);return out}
function trNear(x,m){let b=null;TRN.P.forEach((p,i)=>{if(!trCut(p)||x.trn.gone[i]!=null)return;const d=Math.hypot(p.x-x.p[0],p.y-x.p[1])-trR(p);if(d<m&&(!b||d<b.d))b={i,d,p}});return b}
const trFoeNear=x=>x.o.some(o=>trHit(o)&&exSeen(x,o)&&exDist(o,x)<EX_REACH);
function trSwing(x,n){const p=n.p,a=Math.atan2(p.y-x.p[1],p.x-x.p[0]);EXST.ang=Math.atan2(p.x-x.p[0],-(p.y-x.p[1]));const me=document.getElementById('exme');if(me)me.style.setProperty('--a',EXST.ang+'rad');exSlashAnim();try{EXSF.swing()}catch(e){}
 TRN.wait={i:n.i,a,t:.09};P.trA=(P.trA|0)+1;try{saveP()}catch(e){}}
function trLaunch(x,i,a,n,used){const p=TRN.P[i];if(x.trn.gone[i]!=null)return;used=used||new Set([i]);used.add(i);x.trn.gone[i]=1;TRN.rev++;TRN.hs=.06;TRN.sh=Math.max(TRN.sh,7);
 const h=trHop(x,i,a,n,used);TRN.fly.push({i,x:p.x,y:p.y,x0:p.x,y0:p.y,u:0,n,used,h,d:Math.max(60,h.d)});TRN.ev.push({k:'cut',x:p.x,y:p.y,s:p.s,c:p.c,h:p.s*.2});
 try{smp('slcrit',.55,1+n*.12)||tone(700*(1+n*.15),.2,'triangle',.08,1500);exSyn(1250*Math.pow(1.122,n*2),.35,'sine',.05,1700*Math.pow(1.122,n*2))}catch(e){}}
function trBonk(x,o,dx,dy,wd,n){try{smp('mboom',.55,1.15)||noise(.3,.3)}catch(e){}TRN.sh=Math.max(TRN.sh,13);TRN.hs=.09;
 if(o.rv){/* the rival is too good for that, its duel stays */o.sl=0;exPop(wd,o.x,o.y-110,TX('ปัดทิ้ง!'),'#ff9a8a',235);try{smp('sparry',.8,1)}catch(e){}return}
 o.dz=TRC.dz;o.al=0;o.kx=dx*420;o.ky=dy*420;exPop(wd,o.x,o.y-110,(n>0?`${TX('ต่อเนื่อง')} ×${n+1} `:'')+TX('มึน! ฟันเลย'),'#ffe27a',235)}
function trFlyTick(x,wd,dt){for(const f of TRN.fly){const h=f.h;if(h.foe&&!h.foe.done){h.tx=h.foe.x;h.ty=h.foe.y}f.u+=dt*TRC.sp/f.d;const u=Math.min(1,f.u);f.x=f.x0+(h.tx-f.x0)*u;f.y=f.y0+(h.ty-f.y0)*u;if(u<1)continue;f.end=1;const l=Math.hypot(h.tx-f.x0,h.ty-f.y0)||1,dx=(h.tx-f.x0)/l,dy=(h.ty-f.y0)/l,p=TRN.P[f.i];
  TRN.ev.push({k:'burst',x:f.x,y:f.y,s:p.s,c:p.c,h:h.foe?95:h.next!=null?50:20,dx,dy});if(h.foe&&!h.foe.done)trBonk(x,h.foe,dx,dy,wd,f.n);else if(h.next!=null)trLaunch(x,h.next,Math.atan2(dy,dx),f.n+1,f.used);else{TRN.sh=Math.max(TRN.sh,6);try{smp('boom',.3,1.5)}catch(e){}}}
 TRN.fly=TRN.fly.filter(f=>!f.end);
 for(const f of TRN.fall){if(f.end)continue;f.v+=dt*(2+12*f.k);f.k=Math.min(1,f.k+f.v*dt);if(f.k<1)continue;f.end=1;const p=TRN.P[f.i],D=trDrop(x,f.i,f.a);TRN.sh=20;try{smp('mboom',.8,.75)||noise(.5,.4);exNz(.6,.12,.02,90)}catch(e){}
  TRN.ev.push({k:'slam',x:p.x,y:p.y,a:f.a,s:p.s});const ux=Math.cos(f.a),uy=Math.sin(f.a);D.foes.forEach((o,n)=>trBonk(x,o,ux*.5,uy*.5,wd,n));D.cr.forEach(j=>trLaunch(x,j,f.a,1))}
 TRN.fall=TRN.fall.filter(f=>!f.end)}
/* ---- B: the wave ---- */
const trIn=(x,m)=>{const d=x.trn.w.dm;return!!d&&Math.hypot(d.x-x.p[0],d.y-x.p[1])<d.r+(m||0)};
/* where the dome goes: a short flight away, ahead of the player, on screen, on flat rock, clear of foes and of closed walls */
function trDome(x,mv){const w=x.trn.w,p=x.p,W=EXW.ignis,r=TRC.dome,go=Math.hypot(mv.x,mv.y)>.3?Math.atan2(mv.y,mv.x):-Math.PI/2,ov=EX3.ov,ow=ov?ov.clientWidth:0,oh=ov?ov.clientHeight:0;let b=null;
 for(let i=0;i<24;i++)for(const D of[265,300,350,420]){const a=i/24*Math.PI*2,X=p[0]+Math.cos(a)*D,Y=p[1]+Math.sin(a)*D;if(X<r+20||X>W.w-r-20||Y<w.stop+r+30||Y>W.h-r||trWall(x,p[1],Y-r)||trWall(x,p[1],Y+r))continue;
  let c=Math.abs(D-300)+trDa(a,go)*55+(Math.sin(a)>.35?160:0)/* not back towards the wave */+(TRM(X,Y)?0:260);for(const o of x.o)if(!o.done&&o.t!=='bub'&&Math.hypot(o.x-X,o.y-Y)<r+(EXFOE(o)?130:50))c+=EXFOE(o)?900:120;
  TRN.P.forEach((q,j)=>{if(x.trn.gone[j]==null&&Math.hypot(q.x-X,q.y-Y)<r*.8+trR(q))c+=q.s>=100&&q.k!=='crystal'?420:130});if(EX3.sc){/* level ground */let lo=1e9,hi=-1e9;for(let k=0;k<8;k++){const h=EX3.sc.hAt(X+Math.cos(k*.785)*r*.85,Y+Math.sin(k*.785)*r*.85);lo=Math.min(lo,h);hi=Math.max(hi,h)}c+=(hi-lo)*5}if(ow&&EX3.sc){const q=EX3.sc.project(X,Y,EX3.sc.hAt(X,Y));if(q[0]<ow*.16||q[0]>ow*.84||q[1]<oh*.24||q[1]>oh*.8)c+=700}
  if(!b||c<b.c)b={c,x:Math.round(X),y:Math.round(Y)}}
 w.dm=b?{x:b.x,y:b.y,r}:{x:Math.round(p[0]),y:Math.round(p[1]),r};try{exSyn(523,.5,'sine',.07,1046);exSyn(784,.6,'triangle',.05,1568,.08)}catch(e){}}
/* the sign over the dome: what to do + seconds left; it stays at the edge of the screen and points when the dome is out of view */
function trSign(D){let e=TRN.sg;if(!D||!EX3.ov||!EX3.sc){if(e){e.remove();TRN.sg=null}return}if(!e||e.parentNode!==EX3.ov){if(e)e.remove();e=TRN.sg=document.createElement('div');e.className='tr-d';e.innerHTML='<b><i></i><em></em></b><u></u>';EX3.ov.appendChild(e)}
 const t=D.in?TX('ปลอดภัย!'):TX('เข้าโดม!'),n=D.in?'✓':D.n>0?String(D.n):'',c=e.firstChild;if(c.children[0].textContent!==t)c.children[0].textContent=t;if(c.children[1].textContent!==n)c.children[1].textContent=n;
 const q=EX3.sc.project(D.x,D.y,EX3.sc.hAt(D.x,D.y)+D.r*1.12+16),w=EX3.ov.clientWidth,h=EX3.ov.clientHeight,s=e.offsetWidth/2+8,X=Math.max(s,Math.min(w-s,q[0])),Y=Math.max(100,Math.min(h*.8,q[1])),far=Math.hypot(X-q[0],Y-q[1])>24;
 e.style.transform=`translate(${X.toFixed(1)}px,${Y.toFixed(1)}px) translate(-50%,-100%)`;e.lastChild.style.transform=far?`rotate(${(Math.atan2(q[1]-Y,q[0]-X)*57.3-90).toFixed(0)}deg)`:''}
const trStop=x=>{let s=EX3W.ignis.fortress[1]+380;EXW.ignis.walls.forEach((wy,i)=>{if(!exWallOpen(x,i)&&wy+170>s&&wy<x.p[1])s=wy+170/* clear of the wall's label */});return s};
function trWave(x,run,wd,dt,mv){const w=x.trn.w;if(!(dt>0))return;
 if(w.ph==='idle'){TRN.ride=0;if(w.n>=TRC.max)return;w.t-=dt;{/* a fire wall just fell: the first wave comes through the gap */const s=exSeals(x);if(s>(w.s||0)){w.s=s;if(!w.n)w.t=Math.min(w.t,.5)}}if(w.t>0||x.gr>1.2)return;if(!P.trD&&!P.trW&&!TRN.test&&!x.o.some(o=>o.done&&EXFOE(o))){w.t=1;return}/* a brand-new player wins one fight first */const rm=x.o.find(o=>o.rm);
  if(x.p[1]-trStop(x)<TRC.room||x.o.some(o=>o.al&&!o.done)||rm&&!rm.done&&(rm.up>0&&rm.up<1||Math.hypot(rm.x-x.p[0],rm.y-x.p[1])<1100)||TRN.fly.length||TRN.fall.length){w.t=.4;return}
  w.ph='warn';w.n++;w.sp=0;w.t=TRC.warn+(P.trW?0:1);w.stop=trStop(x);w.done=0;w.hold=P.trD||P.trW?0:TRC.hold;trDome(x,mv);w.t0=w.t+TRC.from/TRC.wsp;try{bigText(TX('🌋 คลื่นลาวา!'),'red',TX('พื้นแดง = ลาวาท่วม · เข้าโดมของโนวา'))}catch(e){}try{exSyn(46,2.6,'sawtooth',.16,62,0,{lp:180});exNz(2.4,.1,0,60)}catch(e){}return}
 if(w.ph==='warn'){if(!w.dm||Math.hypot(w.dm.x-x.p[0],w.dm.y-x.p[1])>760&&(w.t>.5||w.hold>0))trDome(x,mv);/* flown away from it: a new one ahead */
  if(w.hold>0&&w.t-dt<.35&&!trIn(x,-20)){w.hold-=dt;TRN.sh=Math.max(TRN.sh,1.5);return}/* the first wave ever waits */w.t-=dt;TRN.sh=Math.max(TRN.sh,2.5);if(w.t<=0){w.ph='act';w.y=x.p[1]+TRC.from;w.y0=w.y;w.k=0}return}
 if(w.ph==='act'){w.k=Math.min(1,w.k+dt*1.6);{const sp=TRN.ride?TRC.rsp:TRC.wsp;w.sp=(w.sp||sp)+(sp-(w.sp||sp))*Math.min(1,dt*5);w.y-=w.sp*dt}const d=w.y-x.p[1];TRN.sh=Math.max(TRN.sh,Math.max(0,5-Math.abs(d)/160));w.rm=(w.rm||0)-dt;if(w.rm<=0){w.rm=.5;try{exNz(.8,.16*Math.max(.15,1-Math.abs(d)/1300),0,70)}catch(e){}}
  if(TRN.ride){x.p[1]=w.y-12;exReveal(x);EXST.fv=-1;if(mv.y>.5){TRN.ride=0;w.done=1;x.p[1]+=70}}
  else if(!w.done&&d<46){w.done=1;const sf=trIn(x,12),px=x.p[0],py=x.p[1]-170;
   if(sf){P.trD=(P.trD|0)+1;try{saveP()}catch(e){}exPop(wd,px,py,TX('ปลอดภัย!'),'#7dffb0');try{smp('sparry',.5,.8)}catch(e){}}else if(EXD.t>0&&mv.y>-.3)exPop(wd,px,py,TX('พุ่งทะลุ!'),'#8ff0ff');
   else if(TRN.up>0){TRN.ride=1;w.done=0;EXD.t=0;P.trW=(P.trW|0)+1;try{saveP()}catch(e){}exPop(wd,px,py,TX('ขี่คลื่น!'),'#ffe27a');try{smp('eswish',.5,.8);JRS.dash()}catch(e){}}
   else{run.o2=Math.max(0,run.o2-TRC.o2);TRN.sh=16;TRN.push=.28;exPop(wd,px,py,`${TX('โดนคลื่นซัด')} O₂ −${TRC.o2}`,'#ff8a7a');try{JRS.hit()}catch(e){}}}
  if(w.y<=w.stop||w.y0-w.y>TRC.len){w.ph='die';w.t=1.1;if(TRN.ride){TRN.ride=0;TRN.lz=.7;x.gr=Math.max(x.gr||0,1.2);/* never set down on top of a foe */for(const o of x.o)if(trHit(o)){const dx=x.p[0]-o.x,dy=x.p[1]-o.y,q=Math.hypot(dx,dy)||1;if(q<150){x.p[0]=Math.max(60,Math.min(EXW.ignis.w-60,o.x+dx/q*150));x.p[1]=Math.max(w.stop,o.y+dy/q*150)}}}}
  return}
 if(w.ph==='die'){w.t-=dt;w.y-=TRC.wsp*.1*dt;w.k=Math.max(0,w.t/1.1);if(w.t<=0){w.ph='idle';w.dm=null;trAgain(w)}}}
/* a fight opened in the middle of it. Not met yet = it comes back once, a little later */
function trSpent(w){if(w.ph==='idle')return;const met=w.done||w.ph==='die'||TRN.ride;w.ph='idle';w.dm=null;if(!met&&!w.back){w.back=1;w.n--;w.t=2}else trAgain(w)}
function trAgain(w){if(Math.random()>TRC.again)w.n=TRC.max;w.t=TRC.gap[0]+Math.random()*TRC.gap[1]}
/* ---- every frame, before the 3D map is drawn ---- */
function trTick(v,x,wd,dt){if(!trOn()){TRN.view=null;trSign(null);return}trState(x);const run=S.run;TRN.view={ev:TRN.ev};TRN.ev=[];
 const p=x.p,l=TRN.l||p.slice(),mv={x:dt>0?(p[0]-l[0])/dt/EX_SP:0,y:dt>0?(p[1]-l[1])/dt/EX_SP:0};TRN.sh=Math.max(0,TRN.sh-dt*34);
 TRN.lz=Math.max(0,(TRN.lz||0)-dt);TRN.up=mv.y<-.35?.35:Math.max(0,(TRN.up||0)-dt);/* flew upwards just now: a tiny pause before the wave arrives still counts */let sd=dt;if(TRN.hs>0){TRN.hs-=dt;sd=dt*.12}
 if(TRN.wait&&dt>0){TRN.wait.t-=dt;if(TRN.wait.t<=0){const{i,a}=TRN.wait;TRN.wait=null;if(x.trn.gone[i]==null){if(TRN.P[i].k==='spire'){const d=trDrop(x,i,a);x.trn.gone[i]=d.a;TRN.rev++;TRN.hs=.06;TRN.sh=Math.max(TRN.sh,8);TRN.fall.push({i,a:d.a,k:.02,v:.3});TRN.ev.push({k:'chip',x:TRN.P[i].x,y:TRN.P[i].y,s:TRN.P[i].s,h:40});try{smp('heavy',.7,.9);exNz(.5,.1,.05,120)}catch(e){}}else trLaunch(x,i,a,0)}}}
 if(sd>0)trFlyTick(x,wd,sd);trWave(x,run,wd,dt,mv);x.trn.w.ride=TRN.ride;if(TRN.push>0&&dt>0){TRN.push-=dt;p[1]=Math.max(x.trn.w.stop||60,p[1]-520*dt)}
 for(const o of x.o)if(o.dz>0){o.dz-=dt;o.al=0;if(o.kx||o.ky){o.x+=o.kx*dt;o.y+=o.ky*dt;const f=Math.exp(-dt*9);o.kx*=f;o.ky*=f;if(Math.abs(o.kx)+Math.abs(o.ky)<8)o.kx=o.ky=0}if(o.dz<=0||o.done){o.dz=0;o.kx=o.ky=0}}
 TRN.l=[p[0],p[1]];
 /* the light on the ground: shown a little before the blade can reach, brighter once it can */
 const w=x.trn.w,n=EXBUSY||x.hold||w.ph!=='idle'||TRN.fly.length||TRN.fall.length||trFoeNear(x)?null:trNear(x,TRC.hint);TRN.aim=n&&n.d<TRC.reach?n:null;const V=TRN.view;
 if(n&&!TRN.wait){V.aim={L:trPlan(x,n.i,Math.atan2(n.p.y-p[1],n.p.x-p[0])),k:Math.min(1,(TRC.hint-n.d)/90)*(TRN.aim?1:.45)}}
 fgLabel('t',n?n.p.x:0,n?n.p.y:0,n&&EX3.sc?EX3.sc.hAt(n.p.x,n.p.y)+n.p.s*.95+20:0,TRN.aim&&!TRN.wait&&(P.trA|0)<4?TX(n.p.k==='spire'?'ฟันให้ล้ม':'ฟันให้พุ่ง'):'',TRN.aim?'hot':'');
 V.fly=TRN.fly.map(f=>({i:f.i,x:f.x,y:f.y,u:Math.min(1,f.u),d:f.d,a:Math.atan2(f.h.ty-f.y0,f.h.tx-f.x0),foe:!!f.h.foe,c:TRN.P[f.i].c,s:TRN.P[f.i].s}));V.fall=TRN.fall.map(f=>({i:f.i,a:f.a,k:f.k}));V.gone=x.trn.gone;V.rev=TRN.rev;
 const dm=w.dm,wait=w.ph==='warn'&&w.hold>0&&w.t<.4;if(w.ph!=='idle'&&w.ph!=='warn')V.wave={y:w.y,k:w.k,ride:TRN.ride,all:dm?[{x:dm.x,y:dm.y,r:dm.r*1.05}]:[]};
 let sg=null;if(dm&&(w.ph==='warn'||w.ph==='act')&&!TRN.ride){const past=w.ph==='act'&&w.y<dm.y-260,left=w.ph==='warn'?w.t+TRC.from/TRC.wsp:Math.max(0,(w.y-dm.y)/TRC.wsp),inn=trIn(x);
  if(!past){V.dome={x:dm.x,y:dm.y,r:dm.r,k:1,in:inn,p:wait?.92:Math.min(.92,.92*left/(w.t0||2.5)),wy:w.ph==='act'?w.y:1e5,stop:w.stop,way:!inn&&!w.done};if(!w.done&&!EXBUSY&&!x.hold)sg={x:dm.x,y:dm.y,r:dm.r,in:inn,n:wait?0:Math.ceil(left)}}}
 trSign(sg)}
function trNova(x){if(!trOn()||!x.trn)return null;const w=x.trn.w;if(w.ph==='warn'||w.ph==='act'&&!w.done)return TRN.ride?['happy','ขี่คลื่นอยู่ค่ะ! เลี้ยวซ้ายขวาได้ ลงข้างหลังเพื่อออก']:trIn(x)?['happy','อยู่ในโดมก่อนนะคะ เดี๋ยวคลื่นก็ผ่านไป']:['panic','คลื่นลาวามา! ฉันกางโดมให้แล้ว รีบเข้ามาค่ะ'];
 if(w.ph!=='idle'&&w.done&&!(P.trW|0))return['scheming','รอดแล้ว! คลื่นหน้าลองบินขึ้นไปพร้อมมันสิคะ ขี่ได้ด้วยนะ'];
 if(x.o.some(o=>o.dz>0&&!o.done))return['happy','มันมึนอยู่! รีบเข้าไปฟัน = ได้ตีก่อนค่ะ'];if(TRN.aim&&(P.trA|0)<4)return['scheming',TRN.aim.p.k==='spire'?'เสาหินนี้ฟันให้ล้มทับได้ค่ะ ล้มไปตามเส้นแสง':'ผลึกนี้ฟันให้พุ่งได้ค่ะ บินอ้อมเพื่อเล็งเส้นแสง'];return null}
if(TRN.on&&typeof addEventListener!=='undefined'){
 {const n0=exNova;exNova=function(x){return trNova(x)||n0.apply(this,arguments)}}
 {const s0=exSlash;exSlash=function(){const x=S.run&&S.run.ex,now=performance.now();if(x&&trOn()&&!EXBUSY&&!JF&&!S.paused&&!TRN.wait&&!TRN.ride&&!trFoeNear(x)){const n=trNear(x,TRC.reach);if(n){if(exSwBusy(now))return;EXSW.t=now;return trSwing(x,n)}}return s0.apply(this,arguments)}}
 /* a dizzy foe stands still and sees nothing */
 {const k0=exSkTick;exSkTick=function(o){return o.dz>0?1:k0.apply(this,arguments)}}
 /* a fight opens: whatever was in the air is over, a running wave is spent */
 {const e0=exEnter;exEnter=function(o){const x=S.run&&S.run.ex;if(x&&x.trn&&!EXBUSY){TRN.fly=[];TRN.fall=[];TRN.wait=null;trSpent(x.trn.w);TRN.ride=0;TRN.lz=0;TRN.l=null}return e0.apply(this,arguments)}}
 {const t0=ex3Tick;ex3Tick=function(v,x,W,F,wd,me,dt){try{trTick(v,x,wd,EXBUSY||x.hold?0:dt)}catch(e){console.error('terrain',e)}return t0.apply(this,arguments)}}
 /* test page: straight onto Ignis, nothing is saved */
 if(TRN.test){window.TFX_FORCE=1;LS.set=()=>{};ckRun=()=>{};window.__noOpening=1;window.__tr=TRN;
 const boot=()=>{try{P.tut=1;P.tutP=3;P.fw=Math.max(P.fw||0,9);P.hles=3;P.hel=1;P.camp.open=1;campStart(0,{dev:1});S.screen='cmap';render()}catch(e){console.error('terrain',e)}};window.addEventListener('load',()=>setTimeout(boot,60))}}
