// ===== Daily Run Dungeon: action QTE module (slash, combo, trace, hold, taps, parry) =====
// QX.run(kind, opts) -> Promise<'perfect'|'good'|'miss'>
(function(){
const NS='http://www.w3.org/2000/svg';
const DIRS={r:[1,0],l:[-1,0],u:[0,-1],d:[0,1],dr:[.7071,.7071],dl:[-.7071,.7071],ur:[.7071,-.7071],ul:[-.7071,-.7071]};
const SHAPES=[[[-1,-.6],[-.33,.6],[.33,-.6],[1,.6],[.2,1]],[[-.9,-.8],[.9,-.8],[-.9,.8],[.9,.8],[0,0]],[[0,-1],[.6,.8],[-.95,-.3],[.95,-.3],[-.6,.8]],[[-1,.2],[-.5,-.8],[0,.4],[.5,-.8],[1,.2]],[[-.8,.8],[-.8,-.6],[0,.1],[.8,-.6],[.8,.8]]];
/* low tier: skip the SVG gaussian-blur glow (repaints every frame on weak phones) */const el=(t,a,p)=>{const e=document.createElementNS(NS,t);for(const k in a){if(k==='filter'&&window.LOW)continue;e.setAttribute(k,a[k])}if(p)p.appendChild(e);return e};
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const ARROW_KEYS={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,-1],ArrowDown:[0,1],KeyA:[-1,0],KeyD:[1,0],KeyW:[0,-1],KeyS:[0,1]};
let active=null;try{if(!/[?&]wave=0/.test(location.search))for(const k of ['','_l','_r','_w','_f'])new Image().src='art/ui/mc_sword_arm'+k+'.webp'}catch(e){}
function api(){}
api.busy=()=>!!active;
api.cancel=()=>{if(active)active.end('miss',true)};
/* v75 the sword arm is a factory: the QTE overlay makes one for each enemy attack, and the fight screen keeps one in our right hand all the time (free slashing) */
function mkArm(C){const host=C.host,W0=C.W0,H0=C.H0,s=C.s;
  const bx=C.box||(window.FX&&FX.stageBox&&FX.stageBox())||{l:0,t:0,r:W0,b:H0},bl=Math.max(0,bx.l),br=Math.min(W0,bx.r),bt=Math.max(0,bx.t),bb=Math.min(H0,bx.b),bw=br-bl,bh=bb-bt,TCH=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
  const PT=W0<=H0,AH=clamp(Math.min(bh*(PT?.56:.5),bw*(PT?.72:.62)),150,400)*(C.edge?.86:1),AW=AH*2/3,PY=bb+AH*.3,EX=-.005*AW,EY=-.9*AH,REST=C.edge?br-AW*.25:bl+bw*(PT?.78:.8),RL=AH*.62,clip=`inset(${bt}px ${W0-br}px ${H0-bb}px ${bl}px)`;
  /* v74b five hand poses (base art + four made on the local model): emitter point in the picture (0..1) and the hilt's own tilt in degrees */const PS=[['',.495,.103,0],['_l',.187,.191,-42],['_r',.768,.173,28],['_w',.851,.39,32],['_f',.126,.691,-100]].map(([k,x,y,a])=>({k,x,y,a}));
  const wrap=document.createElement('div');wrap.className='qxarm';wrap.style.clipPath=clip;for(const p of PS){const im=document.createElement('img');im.src='art/ui/mc_sword_arm'+p.k+'.webp';im.alt='';im.draggable=false;im.style.width=AW+'px';im.style.height=AH+'px';im.style.opacity=p.k?0:1;wrap.appendChild(im);p.im=im}host.insertBefore(wrap,C.before||null);let pose=PS[0],gT=0,fu=-1e9,pv={x:0,y:0,t:0,vx:0};
  const bs=el('svg',{class:'qxblade',width:W0,height:H0,viewBox:`0 0 ${W0} ${H0}`});bs.style.clipPath=clip;host.appendChild(bs);const fd=el('defs',{},bs),ff=el('filter',{id:'qxag',x:'-50%',y:'-50%',width:'200%',height:'200%'},fd);el('feGaussianBlur',{stdDeviation:'5'},ff);
  const sm=el('polygon',{class:'qxbl-s'},bs),gl=el('polygon',{class:'qxbl-g',filter:'url(#qxag)'},bs),bd=el('polygon',{class:'qxbl-b'},bs),cr=el('polygon',{class:'qxbl-c'},bs),em=el('circle',{class:'qxbl-e',r:9*s,filter:'url(#qxag)'},bs);
  let hx=REST,ang=-8,lift=C.instant?0:AH*.9,tx=null,ty=null,P=null,fk=null,Hs=[],last=performance.now();
  /* tapered energy blade: narrow at the emitter, widest a third of the way up, sharp point */
  const shape=(ex,ey,x,y,w)=>{const dx=x-ex,dy=y-ey,l=Math.hypot(dx,dy)||1,nx=-dy/l,ny=dx/l,L=[],R=[];for(const [t,k] of [[0,.7],[.3,1],[.86,.78],[1,0]]){const px=ex+dx*t,py=ey+dy*t;L.push((px+nx*w*k).toFixed(1)+','+(py+ny*w*k).toFixed(1));R.push((px-nx*w*k).toFixed(1)+','+(py-ny*w*k).toFixed(1))}return L.concat(R.reverse().slice(1)).join(' ')};
  const frame=()=>{if(!host.isConnected)return;requestAnimationFrame(frame);const t=performance.now(),dt=Math.min(50,t-last);last=t;const fx=fk&&t-fk.t<240?fk:null,tg=P||fx;
   const wx=tg?clamp(REST+(tg.x+bw*(PT?.04:.08)-REST)*(PT?.35:.55),bl+AW*.45,br-AW*(C.edge?.25:.45)):REST;/* the hand follows only part of the way, so the arm visibly leans into the cut */hx+=(wx-hx)*(1-Math.exp(-dt/(tg?55:120)));
   lift+=((C.over()?AH*.9:tg?-AH*.07:Math.sin(t/420)*AH*.012)-lift)*(1-Math.exp(-dt/(C.over()?90:70)));const py=PY+lift;
   const wa=tg?clamp(Math.atan2(tg.x-hx,py-tg.y)*57.3,-80,70):-8+Math.sin(t/700)*2;ang+=(wa-ang)*(1-Math.exp(-dt/(tg?40:110)));
   /* pick the pose: a short wind-up right after we grab, a follow-through after a fast swing to the left, otherwise the pose whose hilt already leans the way we aim */if(P&&pv.vx<-1.6*s)fu=t;let np=fx&&t-fk.t<90||P&&t-gT<100?PS[3]:t-fu<170?PS[4]:ang<(pose===PS[1]?-8:-13)?PS[1]:ang>(pose===PS[2]?7:12)?PS[2]:PS[0];if(np!==pose){pose.im.style.opacity=0;np.im.style.opacity=1;pose=np}
   /* poses whose emitter sits low in the picture are raised, so the hilt stays at about the same height */const py2=py-(pose.y-.103)*AH*.75,rot=clamp(ang-pose.a,-34,34),a=rot/57.3,ca=Math.cos(a),sa=Math.sin(a),EXp=(pose.x-.5)*AW,EYp=(pose.y-1)*AH,ex=hx+EXp*ca-EYp*sa,ey=py2+EXp*sa+EYp*ca,ta=(pose.a+rot)/57.3,rx=ex+Math.sin(ta)*RL,ry=ey-Math.cos(ta)*RL;
   const tf=`translate(${(hx-AW/2).toFixed(1)}px,${(py2-AH).toFixed(1)}px) rotate(${rot.toFixed(2)}deg)`;for(const p of PS)p.im.style.transform=tf;
   if(tx==null){tx=rx;ty=ry}if(P){tx=P.x;ty=P.y}else{const g=1-Math.exp(-dt/(fx?30:90));tx+=((fx?fx.x:rx)-tx)*g;ty+=((fx?fx.y:ry)-ty)*g}
   let bx2=tx,by2=ty;const bl2=Math.hypot(bx2-ex,by2-ey);if(bl2<RL*.45){const k=RL*.45/(bl2||1);bx2=ex+(bl2?(bx2-ex)*k:Math.sin(ta)*RL*.45);by2=ey+(bl2?(by2-ey)*k:-Math.cos(ta)*RL*.45)}
   const w=(TCH?11:9)*s*(1+.07*Math.sin(t/37));gl.setAttribute('points',shape(ex,ey,bx2,by2,w*2.3));bd.setAttribute('points',shape(ex,ey,bx2,by2,w));cr.setAttribute('points',shape(ex,ey,bx2,by2,w*.42));em.setAttribute('cx',ex.toFixed(1));em.setAttribute('cy',ey.toFixed(1));
   /* fast swing: a faint fan between the emitter and the last few tip positions (motion smear) */Hs.push([bx2,by2]);if(Hs.length>7)Hs.shift();const sp=Math.hypot(bx2-Hs[0][0],by2-Hs[0][1]);if(sp>50*s){sm.setAttribute('points',[[ex,ey],...Hs].map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '));sm.setAttribute('opacity',Math.min(.5,sp/(500*s)).toFixed(2))}else sm.setAttribute('opacity',0)};
  requestAnimationFrame(frame);
  return{aim(x,y){const t=performance.now();if(!P){gT=t;pv={x,y,t,vx:0}}else if(t-pv.t>8){pv={x,y,t,vx:(x-pv.x)/(t-pv.t)*.6+pv.vx*.4}}P={x,y}},release(){P=null},flick(x,y){fk={x,y,t:performance.now()};C.onSwing&&C.onSwing()}}}
function mkLB(C){const s=C.s,W0=C.W0,H0=C.H0;let SL=null,SK=null,idleT=0;const SL0=()=>false;const TCH=window.matchMedia&&matchMedia('(pointer:coarse)').matches,BWD=(TCH?24:21)*s*(W0<H0&&W0<600?.33:1);/* v83 (TUM fb3): phone sword trail at 33% */
  const layer=()=>{SL=document.getElementById('qxscars');if(!SL){SL=el('svg',{id:'qxscars'});document.body.appendChild(SL);const df=el('defs',{},SL),f=el('filter',{id:'qxsg',x:'-60%',y:'-60%',width:'220%',height:'220%'},df);el('feGaussianBlur',{stdDeviation:'9'},f)}SL.setAttribute('width',W0);SL.setAttribute('height',H0);SL.setAttribute('viewBox',`0 0 ${W0} ${H0}`)};
  /* blade profile: razor thin at the start, swelling toward the tip, then a sharp point (like a real energy slash) */
  const prof=(t,live)=>live?Math.pow(t,.8)*(t>.9?(1-t)/.1*.75+.25:1):Math.pow(t,1.15)*(t>.84?Math.max(0,(1-t)/.16):1)*1.15;
  const ribbon=(P,live,Wd)=>{const n=P.length;if(n<2)return'';const Lf=[],Rt=[];for(let i=0;i<n;i++){const a=P[Math.max(0,i-1)],b=P[Math.min(n-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],l=Math.hypot(dx,dy)||1,h=Wd*prof(i/(n-1),live);Lf.push((P[i][0]-dy/l*h).toFixed(1)+','+(P[i][1]+dx/l*h).toFixed(1));Rt.push((P[i][0]+dy/l*h).toFixed(1)+','+(P[i][1]-dx/l*h).toFixed(1))}return Lf.concat(Rt.reverse()).join(' ')};
  const draw=live=>{if(!SK)return;const P=live?SK.p.slice(-18):SK.p;SK.a.setAttribute('points',ribbon(P,live,BWD*1.7));SK.b.setAttribute('points',ribbon(P,live,BWD));SK.c.setAttribute('points',ribbon(P,live,BWD*.42));const h=P[P.length-1];SK.h.setAttribute('cx',h[0]);SK.h.setAttribute('cy',h[1]);SK.h.setAttribute('opacity',live?1:0)};
  const spark=(x,y,dx,dy)=>{const z=(3+Math.random()*5)*s,r=el('rect',{x:x-z/2,y:y-z/2,width:z,height:z*2.4,class:'qxsc-p',transform:`rotate(${Math.random()*360} ${x} ${y})`},SL);r.style.setProperty('--dx',dx.toFixed(0)+'px');r.style.setProperty('--dy',dy.toFixed(0)+'px');setTimeout(()=>r.remove(),520)};
  /* when the stroke ends: splinter streaks shoot along it and past its tip */
  const shards=k=>{const P=k.p,n=P.length,a=P[Math.max(0,n-4)],b=P[n-1],l=Math.hypot(b[0]-a[0],b[1]-a[1])||1,ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;for(let q=0;q<5;q++){const i0=Math.floor(n*(.15+Math.random()*.4)),off=(Math.random()-.5)*BWD*2.6,pts=[];for(let m=i0;m<n;m++){const c=P[Math.max(0,m-1)],d=P[Math.min(n-1,m+1)],dl=Math.hypot(d[0]-c[0],d[1]-c[1])||1;pts.push((P[m][0]-(d[1]-c[1])/dl*off).toFixed(1)+','+(P[m][1]+(d[0]-c[0])/dl*off).toFixed(1))}const ext=(30+Math.random()*70)*s;pts.push((b[0]-uy*off*.4+ux*ext).toFixed(1)+','+(b[1]+ux*off*.4+uy*ext).toFixed(1));el('polyline',{points:pts.join(' '),class:'qxsc-s','stroke-width':(1.5+Math.random()*2.5)*s},k.g)}
   for(let q=0;q<10;q++){const m=P[Math.floor(Math.random()*n)];spark(m[0],m[1],(ux*(40+Math.random()*90)+(Math.random()-.5)*70)*s,(uy*(40+Math.random()*90)+(Math.random()-.5)*70)*s)}};
  const fin=()=>{clearTimeout(idleT);C.arm()&&C.arm().release();if(!SK)return;const k=SK;SK=null;if(k.p.length<3){k.g.remove();return}SK=k;SK.p=k.p.slice(-36);draw(false);SK=null;shards(k);k.g.classList.add('fade');setTimeout(()=>k.g.remove(),1000)};
  return{start(x,y){fin();layer();C.arm()&&C.arm().aim(x,y);const g=el('g',{class:'qxsc'},SL);g.dataset.t=Date.now();clearTimeout(idleT);idleT=setTimeout(fin,900);SK={g,len:0,sw:0,p:[[x,y]],a:el('polygon',{class:'qxsc-a',filter:'url(#qxsg)'},g),b:el('polygon',{class:'qxsc-b'},g),c:el('polygon',{class:'qxsc-c'},g),h:el('circle',{r:BWD*.8,class:'qxsc-h',filter:'url(#qxsg)',opacity:0},g)}},
   move(x,y){C.down()&&C.arm()&&C.arm().aim(x,y);if(SK&&!SK.g.isConnected)SK=null;if(!SK){if(C.down()&&!SL0())this.start(x,y);return}clearTimeout(idleT);idleT=setTimeout(fin,900);SK.g.dataset.t=Date.now();const q=SK.p[SK.p.length-1],d=Math.hypot(x-q[0],y-q[1]);if(d>=3){SK.p.push([x,y]);if(SK.p.length>60)SK.p.shift();draw(true);SK.len+=d;if(!SK.sw&&SK.len>=70*s){SK.sw=1;C.onSwing&&C.onSwing()}/* every real swing makes the sword sound, hit or miss; a long drag that turns back swings again */else if(SK.sw&&SK.len>=520*s){SK.len=0;SK.sw=0}if(d>10*s&&Math.random()<.6)spark(x,y,(Math.random()-.5)*90*s,(Math.random()-.5)*90*s)}},end:fin}}
/* v77 (TUM playtest: sword trails stuck on every screen): a stroke whose end never came (pointer lost, QTE or screen closed mid-drag, the free sword rebuilt on resize) used to stay on the global #qxscars layer for good. Now: each stroke ends itself after 0.9 s without moving, the QTE always ends its stroke, and this sweeper removes any stroke idle for 2.5 s and every stroke once we leave the fight */
if(typeof document!=='undefined'&&typeof setInterval!=='undefined')setInterval(()=>{const L=document.getElementById('qxscars');if(!L)return;const nf=!document.body||document.body.dataset.view!=='fight',t=Date.now();for(const g of L.querySelectorAll('.qxsc'))if(nf&&!document.getElementById('qx')||t-(+g.dataset.t||0)>2500)g.remove()},500);
/* v75 free sword: during a fight our right hand always holds the energy sword (bottom right of the battle view). Holding still on the battle view = the left-hand gun fires as before; a quick swipe = a sword slash with its swish; while the gun cannot fire, any drag is a slash */
/* v79 (TUM playtest): every blow that is parried pops its own PERFECT PARRY! / GUARD right at the clash, the moment the blades meet (not after the whole move) */
const blowPop=(x,y,pf,i,n)=>{try{const d=document.createElement('div');d.className='qxbpop '+(pf?'pf':'gd');d.style.left=Math.round(x)+'px';d.style.top=Math.round(y)+'px';d.innerHTML=`<b>${pf?'PERFECT PARRY!':TX('ปัดได้!')}</b>${n>1?`<i>${i+1}/${n}</i>`:''}`;document.body.appendChild(d);setTimeout(()=>d.remove(),pf?820:620);if(pf){const f=document.createElement('div');f.className='qxpff';document.body.appendChild(f);setTimeout(()=>f.remove(),260)}}catch(e){}};
const redFlash=()=>{try{const d=document.createElement('div');d.className='qxredf';document.body.appendChild(d);setTimeout(()=>d.remove(),450)}catch(e){}};
/* v76 slash lines per foe (stage-box coords 0-1): L = the blade paths of one blow (a start, q bend, b end), w = thickness, mk = the rig's screen marks on a miss. SLS = each foe's colours: c energy, h core, gh afterimages, tk heat ticks */
const SLS={_:{c:'#ff3b5c',h:'#ffe3e8'},orcus:{c:'#b26bff',h:'#f6ecff',gh:2,w:1.15,hue:-75},varuna:{c:'#8a7dff',h:'#ebe8ff',gh:3,hue:-95},reaper:{c:'#9dff1f',h:'#f2ffe0',gh:1,hue:95},goliath:{c:'#ff5a1f',h:'#ffe4cc',tk:1,w:1.45,hue:14},x9:{c:'#ff8a1f',h:'#fff0d8',tk:1,w:1.2,hue:24},hornet:{c:'#ff2d55',h:'#ffe0e8',w:.85}};
const slL=(a,b,q)=>q?{a,b,q}:{a,b},slS=(L,mk,w)=>({L,mk,w}),slMir=sh=>({...sh,L:sh.L.map(l=>{const f=p=>p&&[1-p[0],p[1]];return{a:f(l.a),b:f(l.b),q:f(l.q)}}),mk:(sh.mk||[]).map(m=>[m[0],m[1]&&m[1].dir?{...m[1],dir:-m[1].dir}:m[1]])});
const SL_D1=slS([slL([.2,0],[.8,1],[.58,.3])],[['dslash',{dir:1,d:900}]]),SL_D2=slMir(SL_D1),
 SL_X=slS([slL([.2,0],[.8,1],[.58,.3]),slL([.8,0],[.2,1],[.42,.3])],[['dslash',{dir:-1,d:900}],['xflash',{}]]),
 SL_NECK=slS([slL([.04,.46],[.96,.4],[.5,.5])],[['neckcut',{d:850}],['bw',{}]],1.3),
 SL_ARC=slS([slL([.16,.2],[.72,.86],[.14,.8])],[['crescent',{}]]),
 SL_CLAW=slS([slL([.3,.16],[.5,.84],[.28,.56]),slL([.42,.14],[.62,.82],[.4,.54]),slL([.54,.16],[.74,.84],[.52,.56])],[['claw',{}]]),
 SL_THR=slS([slL([.84,.26],[.4,.62])],[['glassCrack',{d:900}]],1.2),
 SL_PUN=slS([slL([.94,.78],[.44,.42],[.74,.24])],[['glassCrack',{d:1000}]],1.5),
 SL_GND=slS([slL([.04,.8],[.96,.8],[.5,.66])],[['glassCrack',{d:1200}]],1.6),
 SL_STAB=slS([slL([.5,.1],[.52,.78])],[['glassCrack',{d:800}]],.9);
/* UI v2 phase 4 (TUM 10 Dec): letter slashes. One blow = one drag through every corner ✦ (P = corner points, 0-1 in the battle box).
   The foe's blade runs the letter from P[0]; you trace it back from the last point. X = two strokes, one after the other. */
const slP=(P,w)=>({L:[{P}],mk:[['glassCrack',{d:1000}]],w:w||1,ltr:1}),slSP=()=>{const r=[],ar=(cx,cy,a0,a1)=>{for(let i=0;i<=12;i++){const t=(a0+(a1-a0)*i/12)*Math.PI/180;r.push([cx+.2*Math.cos(t),cy+.25*Math.sin(t)])}};ar(.5,.25,-35,-270);r.pop();ar(.5,.75,-90,145);return r};
const SL_LT={V:[slP([[.2,0],[.5,1],[.8,0]])],N:[slP([[.26,1],[.26,0],[.74,1],[.74,0]])],Z:[slP([[.24,0],[.76,0],[.24,1],[.76,1]])],
 W:[slP([[.08,0],[.29,1],[.5,.35],[.71,1],[.92,0]])],M:[slP([[.08,1],[.29,0],[.5,.65],[.71,0],[.92,1]])],S:[slP(slSP())],
 X:[slS([slL([.22,0],[.78,1])],[['dslash',{dir:1,d:900}]]),slS([slL([.78,0],[.22,1])],[['dslash',{dir:-1,d:900}],['xflash',{}]])]};
const slPar=(sh,dx,dy)=>({...sh,L:sh.L.map(l=>{const f=p=>p&&[p[0]+dx,p[1]+dy];return{a:f(l.a),b:f(l.b),q:f(l.q)}})});
const SLM={orcus:{double:[SL_THR,slMir(SL_THR)],reap:[SL_D1,{...SL_D2,mk:[['dslash',{dir:-1,d:900}],['xflash',{}]]}],exec:[SL_NECK]},
 varuna:{dash:[slS([slL([.92,.52],[.14,.46],[.55,.4])],[['glassCrack',{d:900}]],1.1)],twin:[slPar(SL_D1,-.07,.04),slPar(SL_D1,.09,.04)],dance:[SL_ARC,slMir(SL_ARC),SL_NECK]},
 reaper:{combo:[SL_ARC,slMir(SL_ARC),SL_X],leap:[SL_CLAW]},
 goliath:{hook:[SL_PUN,slMir(SL_PUN)],dash:[slS([slL([.1,.6],[.9,.56])],[['glassCrack',{d:1100}]],1.7)],quake:[SL_GND]},
 x9:{pierce:[SL_PUN]},hornet:{dive:[SL_STAB]}};
/* a missed blow stays on the screen as a cut in its own shape (on top of the rig's mark), then fades */
/* v77 STARFIRE (TUM pick A): the blow itself = a flaming crescent blade texture swept along the slash path (white-hot leading edge), tinted per foe; drawn into any svg */
let sfN=0;const SFW=1024,SFH=303,SFI='art/fx/starfire_slash.webp';
const sfSweep=(svg,pts,SY,s,o2)=>{o2=o2||{};const a=pts[0],b=pts[pts.length-1],m=pts[(pts.length/2)|0],dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy)||1,ang=Math.atan2(dy,dx)*180/Math.PI,bend=(dx*(m[1]-a[1])-dy*(m[0]-a[0]))>=0?1:-1,k=len/SFW,ky=k*(o2.th||.75)*bend;
 const df=svg.querySelector('defs')||svg.insertBefore(document.createElementNS(NS,'defs'),svg.firstChild),id='qxsf'+(++sfN),cp=document.createElementNS(NS,'clipPath');cp.setAttribute('id',id);const cr=document.createElementNS(NS,'rect');cr.setAttribute('x',-20);cr.setAttribute('y',-SFH);cr.setAttribute('height',SFH*2);cr.setAttribute('width',0);cp.appendChild(cr);df.appendChild(cp);
 const g=document.createElementNS(NS,'g');g.setAttribute('transform',`translate(${a[0].toFixed(1)},${a[1].toFixed(1)}) rotate(${ang.toFixed(1)}) scale(${k.toFixed(4)},${ky.toFixed(4)})`);
 const im=document.createElementNS(NS,'image');im.setAttribute('href',SFI);im.setAttribute('x',0);im.setAttribute('y',-SFH*.22);im.setAttribute('width',SFW);im.setAttribute('height',SFH);im.setAttribute('preserveAspectRatio','none');im.setAttribute('clip-path',`url(#${id})`);g.appendChild(im);
 const ld=document.createElementNS(NS,'ellipse');ld.setAttribute('ry',SFH*.13);ld.setAttribute('rx',60);ld.setAttribute('cy',SFH*.02);ld.setAttribute('fill','#fff6f8');ld.setAttribute('opacity',0);g.appendChild(ld);svg.appendChild(g);
 const T0=performance.now(),SW=o2.sw||120,HO=o2.hold||100,FD=o2.fade||600,cut=o2.cut!=null?o2.cut:1;
 const an=()=>{const t=performance.now()-T0,r=Math.min(1,t/SW)*cut;cr.setAttribute('width',(r*(SFW+40)).toFixed(0));ld.setAttribute('cx',(r*SFW).toFixed(0));ld.setAttribute('opacity',t<SW?.95:0);const f=t<SW+HO?1:Math.max(0,1-(t-SW-HO)/FD);g.setAttribute('opacity',f.toFixed(2));if(f>0&&g.isConnected)requestAnimationFrame(an);else{g.remove();cp.remove()}};requestAnimationFrame(an);return g};
/* a missed blow lands on the screen as the full STARFIRE slash in its own shape (on top of the rig's mark), then burns out */
/* v78 (TUM): a missed blow lands as a SYMMETRIC twin-flame STARFIRE (FIRE colour), centred on the blow and sized to the screen: 60% of the diagonal on landscape/PC, 30% on portrait phones so the foe stays readable. Sweep 0.1 s, flicker, burn out ~0.9 s, cracks + embers only around the cut */
const slScar=(lines,SY,s,th)=>{try{const W0=innerWidth,H0=innerHeight,PT=H0>W0,sv=document.createElementNS(NS,'svg');sv.setAttribute('class','qxscar2');sv.setAttribute('viewBox',`0 0 ${W0} ${H0}`);sv.setAttribute('width',W0);sv.setAttribute('height',H0);document.body.appendChild(sv);
 const LEN=Math.hypot(W0,H0)*(PT?.3:.6)*(lines.length>2?.75:1),T0=performance.now(),G2=[];
 lines.forEach((pts,li)=>{const a=pts[0],b=pts[pts.length-1],m=pts[Math.floor(pts.length/2)],ang=Math.atan2(b[1]-a[1],b[0]-a[0])*180/Math.PI,Lh=LEN/2,Hh=LEN/8;
  const g=el('g',{transform:`translate(${m[0].toFixed(1)},${m[1].toFixed(1)}) rotate(${ang.toFixed(1)})`},sv),id='qsfc'+(Math.random()*1e9|0),cp=el('clipPath',{id},sv),cr=el('rect',{x:-Lh,y:-Hh*1.6,width:0,height:Hh*3.2},cp);
  const rg=el('radialGradient',{id:id+'g'},sv);el('stop',{offset:0,'stop-color':'#ff6a00','stop-opacity':.55},rg);el('stop',{offset:1,'stop-color':'#ff3a00','stop-opacity':0},rg);el('ellipse',{rx:Lh*.8,ry:Hh*1.4,fill:`url(#${id}g)`},g);
  const im=el('image',{href:'art/fx/starfire_sym.webp',x:-Lh,y:-Hh,width:LEN,height:Hh*2,preserveAspectRatio:'none','clip-path':`url(#${id})`},g);
  for(let k=0;k<7;k++){const A=(k*51+li*23)%360*Math.PI/180,r=(40+(k*37)%60)*s*(PT?.6:1);let x=0,y=0,d='M0,0';for(let j=0;j<3;j++){const aa=A+((k*j*29)%30-15)*Math.PI/180;x+=Math.cos(aa)*r/3;y+=Math.sin(aa)*r/3;d+=` L${x.toFixed(1)},${y.toFixed(1)}`}el('path',{d,stroke:'#fff',fill:'none','stroke-width':1.3*s,opacity:.55},g)}
  const EMB=Array.from({length:PT?8:14},(_,k)=>({x:(Math.random()-.5)*LEN*.8,y:(Math.random()-.5)*Hh,v:(.04+Math.random()*.08)*s,e:el('circle',{r:(1.5+Math.random()*2)*s,fill:k%3?'#ffcf4a':'#fff3c0'},g)}));
  G2.push({g,cr,im,EMB,Lh,dl:li*60})});
 const SW=100,HO=PT?220:300,FD=PT?520:650;
 const an=()=>{const t=performance.now()-T0;let alive=false;for(const q of G2){const tt=t-q.dl;if(tt<0){alive=true;q.g.setAttribute('opacity',0);continue}const r=Math.min(1,tt/SW);q.cr.setAttribute('width',(r*q.Lh*2).toFixed(0));const f=tt<SW+HO?(tt>SW?.85+.15*Math.sin(tt/22):1):Math.max(0,1-(tt-SW-HO)/FD);q.g.setAttribute('opacity',f.toFixed(2));for(const e of q.EMB){e.e.setAttribute('cx',e.x.toFixed(1));e.e.setAttribute('cy',(e.y+e.v*tt).toFixed(1))}if(f>0)alive=true}
  if(alive&&sv.isConnected)requestAnimationFrame(an);else sv.remove()};requestAnimationFrame(an);setTimeout(()=>sv.remove(),2000)}catch(e){}};
const FREE=(()=>{if(typeof document==='undefined')return null;let host=null,A=null,L=null,dg=null,k0='';
 const box=()=>{try{return window.FX&&FX.stageBox&&FX.stageBox()}catch(e){return null}},sw=()=>{try{api.swing&&api.swing()}catch(e){}};
 const want=()=>document.body&&document.body.dataset.view==='fight'&&!active&&!document.getElementById('qx')&&!document.querySelector('.ultra')&&!window.__auto&&api.freeOn!==false;
 const drop=()=>{if(host){host.remove();host=null;A=L=null;k0=''}};
 const sync=()=>{if(!want()){if(dg){L&&dg.on&&L.end();dg=null}if(host)host.style.visibility='hidden';if(!document.body||document.body.dataset.view!=='fight')drop();return}const B=box();if(!B||B.r-B.l<80){drop();return}const W0=innerWidth,H0=innerHeight,k=[W0,H0,B.l|0,B.t|0,B.r|0,B.b|0].join();
  if(k!==k0){drop();k0=k;host=document.createElement('div');host.id='mcsword';document.body.appendChild(host);const s=clamp(Math.min(W0,H0*.9)/520,.62,1.25);A=mkArm({host,W0,H0,s,box:B,edge:1,over:()=>false,onSwing:sw});L=mkLB({s,W0,H0,arm:()=>A,down:()=>!!dg,onSwing:sw});/* v76 control badge by the sword hand */const pc=matchMedia('(pointer:fine)').matches&&!matchMedia('(orientation:portrait) and (max-width:560px)').matches/* v81: phone portrait never shows the mouse hint */,tx=typeof TX==='function'?TX:(a=>a),bd=document.createElement('div');bd.className='mcsw-lb';bd.style.cssText=`right:${Math.max(6,W0-B.r+8*s)}px;top:${Math.max(6,B.b-300*s)}px;font-size:${13*s}px`;bd.innerHTML=pc?`<i>LMB</i>${tx('ลาก = ฟัน')}`:`<i>☝</i>${tx('ปัด = ฟัน')}`;host.appendChild(bd)}host.style.visibility=''};
 addEventListener('pointerdown',e=>{if(!host||!want()||e.pointerType==='mouse'&&e.button!==0)return;const t=e.target;if(!t||!t.closest||!t.closest('#slot')||t.closest('button'))return;dg={id:e.pointerId,pt:e.pointerType,x:e.clientX,y:e.clientY,t:performance.now(),pts:[[e.clientX,e.clientY]],on:false}},true);
 addEventListener('pointermove',e=>{if(!dg||e.pointerId!==dg.id||!L)return;const x=e.clientX,y=e.clientY;if(dg.on){L.move(x,y);return}dg.pts.push([x,y]);const d=Math.hypot(x-dg.x,y-dg.y),dt=performance.now()-dg.t,ms=dg.pt==='mouse';/* v76: mouse left drag = sword at once; touch: a swipe that starts within 200 ms (holding still first = the gun) */
  if(d>=(ms?6:12)&&(ms||dt<200)){dg.on=true;L.start(dg.x,dg.y);for(const q of dg.pts)L.move(q[0],q[1])}else if(!ms&&dt>=200)dg=null},{passive:true,capture:true});
 const up=e=>{if(!dg||e.pointerId!==dg.id)return;if(dg.on&&L)L.end();dg=null};addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
 setInterval(sync,200);addEventListener('resize',()=>setTimeout(sync,80));return{sync}})();
/* v84 (TUM): the pixel No.37 looks like the real MC. v84b (TUM: 3x finer): 44x80 px chibi built from the MC art (head from the stoic portrait, body from the design sheet,
   face details painted back by hand), layers legs / torso / watch / head as pixel-art images in art/ui/mc_pixel/. Source: tools/mc-pixel/mc_pixel_hd.py
   Feet at y=0. A clean dodge = anticipation crouch, launch, a slow-motion hang with afterimages (matches the bullet time), snap landing. A hit = red flash + fall. */
const MC_W=44,MC_H=80,MC_L=[["legs",6,50,32,30],["torso",6,30,32,21],["watch",3,40,7,8],["head",3,1,36,36]];
try{for(const L of MC_L)new Image().src='art/ui/mc_pixel/'+L[0]+'.webp'}catch(e){}
function mkMC(parent,x,y,size){const g=el('g',{class:'qxmc',transform:`translate(${x},${y})`},parent),b=el('g',{class:'qxmc-b'},g),c=size*1.9/MC_H;
 for(const L of MC_L){const lg=el('g',{class:'mcl-'+L[0]},b);el('image',{href:'art/ui/mc_pixel/'+L[0]+'.webp',x:((L[1]-MC_W/2)*c).toFixed(2),y:((L[2]-MC_H)*c).toFixed(2),width:(L[3]*c).toFixed(2),height:(L[4]*c).toFixed(2),preserveAspectRatio:'none'},lg)}
 el('ellipse',{cx:0,cy:c,rx:size*.34,ry:size*.07,fill:'#000',opacity:.35,class:'qxmc-sh'},g);g.insertBefore(g.lastChild,b);g._c=c*MC_H/26/* animation unit: 1/26 of the body height */;return g}
/* jump timeline (ms): 0-55 crouch, 55-135 launch, 135-335 slow-motion hang (afterimages), 335-400 drop, 400-470 land squash. All visual: the dodge was already counted before this starts */
function mcJump(g,vx,vy,ok,size){if(!g)return;const b=g.querySelector('.qxmc-b');if(!b)return;
 if(!ok){g.classList.add('hurt');b.style.transition='transform .35s ease-in';b.style.transformOrigin='0 0';b.style.transform=`rotate(${vx>0?-80:80}deg) translate(0,${size*.2}px)`;return}
 /* lift the MC out of the QTE overlay into its own top layer (same screen coords), so the last dodge's jump is not cut when the QTE closes */try{const sv0=g.ownerSVGElement;if(sv0){const fx=el('svg',{class:'qxmcfx',width:sv0.getAttribute('width'),height:sv0.getAttribute('height'),viewBox:sv0.getAttribute('viewBox')});document.body.appendChild(fx);fx.appendChild(g);setTimeout(()=>fx.remove(),560)}}catch(e){}
 const c=g._c||size/18,mid=-13*c,d=size*(vy>0?1.5:1.9),hg=vy<0?size*1.3:vy>0?size*.25:size*.9,mode=vy>0?'lean':'flip',spin=vy<0?-360:(vx>=0?360:-360),legs=b.querySelector('.mcl-legs'),T0=performance.now(),sh=g.querySelector('.qxmc-sh');
 const E=(a,b2,t)=>a+(b2-a)*t,io=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;let lastG=0;
 const pose=t=>{/* p = how far along the arc, r = 0..1 of the spin (or lean), sx/sy = squash */let p=0,r=0,sx=1,sy=1,tk=0;
  if(t<55){const k=t/55;sx=E(1,1.16,k);sy=E(1,.8,k)}
  else if(t<135){const k=(t-55)/80;p=E(0,.42,1-Math.pow(1-k,2));r=E(0,.32,k);sx=E(1.16,.9,k);sy=E(.8,1.14,k);tk=k}
  else if(t<335){const k=(t-135)/200;p=E(.42,.6,k);r=E(.32,.68,io(k));tk=1}
  else if(t<400){const k=(t-335)/65;p=E(.6,1,k*k);r=E(.68,1,k);tk=1-k}
  else if(t<470){const k=(t-400)/70;p=1;r=1;const q=Math.sin(k*Math.PI);sx=1+.18*q;sy=1-.24*q}
  else{p=1;r=1}
  const X=vx*d*p,Y=vy*d*p-Math.sin(Math.PI*p)*hg,ang=mode==='flip'?spin*r:-62*Math.sin(Math.PI*r);
  b.setAttribute('transform',`translate(${X.toFixed(1)},${Y.toFixed(1)}) rotate(${ang.toFixed(1)},0,${mode==='flip'?mid.toFixed(1):0}) scale(${sx.toFixed(3)},${sy.toFixed(3)})`);
  if(legs)legs.setAttribute('transform',`translate(0,${(-3*c*tk).toFixed(1)})`);if(sh){sh.setAttribute('cx',X.toFixed(1));sh.setAttribute('cy',(vy*d*p+c).toFixed(1));sh.setAttribute('opacity',(.35*(1-.6*Math.sin(Math.PI*p))).toFixed(2))}
  /* afterimages during launch + hang (skipped on the low tier) */if(!window.LOW&&t>70&&t<345&&t-lastG>38){lastG=t;const gh=b.cloneNode(true);gh.setAttribute('class','qxmc-gh');gh.removeAttribute('style');g.insertBefore(gh,b);setTimeout(()=>gh.remove(),300)}
  if(t>=400&&!pose.dust){pose.dust=1;for(let k=0;k<6;k++){const q=el('circle',{cx:X+(Math.random()-.5)*size*.9,cy:vy*d+c,r:size*(.04+Math.random()*.06),fill:'#d8c8a8',class:'qxmc-dust'},g);setTimeout(()=>q.remove(),420)}}};
 const an=()=>{if(!g.isConnected)return;const t=performance.now()-T0;pose(t);if(t<480)requestAnimationFrame(an)};an()}
/* v84c (TUM): the lane-dodge danger zone floods in as the stage's element (planet element): fire = flames rolling down, water = a crashing wave, thunder = a crackling storm wall,
   wind = a gale, earth = a rockslide, light = a wall of searing light, dark = creeping void. Same timing as the old red fill (its front edge is the timer); the red border, ⚠ and gold PERFECT edge stay.
   Drawn in a local frame where the flood always moves along +y: Wd = width across, Ln = length it floods. */
const HZ={fire:{a:'#6e0d00',b:'#ff5a00',e:'#ffd166',p:'#ffcf4a',pd:-1,op:.72},water:{a:'#062a66',b:'#1f8fff',e:'#effcff',p:'#d8f6ff',pd:1,op:.7},thunder:{a:'#1b0a3d',b:'#7b4dff',e:'#fff35c',p:'#fff7a8',pd:0,op:.7},
 wind:{a:'#0b3d3a',b:'#5fe8c8',e:'#effffb',p:'#c9fff0',pd:0,op:.55},earth:{a:'#2a1808',b:'#94612f',e:'#f0c890',p:'#7a5230',pd:1,op:.8},light:{a:'#6a4c00',b:'#fff0a0',e:'#ffffff',p:'#ffffff',pd:-1,op:.62},
 dark:{a:'#040009',b:'#5a1d8c',e:'#d08bff',p:'#9b5cff',pd:-1,op:.78},_:{a:'#4a0010',b:'#ff2448',e:'#ffd0d8',p:'#ff8aa0',pd:-1,op:.6}};
let hzN=0;
function mkHaz(parent,elk,R,down,s,defs){const P=HZ[elk]||HZ._,k=HZ[elk]?elk:'_',Wd=down?R.w:R.h,Ln=down?R.h:R.w,A=(k==='water'?38:k==='fire'||k==='light'?34:24)*s,N=Math.max(8,Math.round(Wd/(9*s)));
 const g=el('g',{class:'qxhz qxhz-'+k,transform:down?`translate(${R.x},${R.y})`:`translate(${R.x},${R.y+R.h}) rotate(-90)`},parent),id='qxhzg'+(++hzN);
 const lg=el('linearGradient',{id,x1:0,y1:0,x2:0,y2:1},defs);el('stop',{offset:0,'stop-color':P.a,'stop-opacity':P.op*.75},lg);el('stop',{offset:1,'stop-color':P.b,'stop-opacity':P.op},lg);
 const body=el('path',{fill:`url(#${id})`},g),inner=el('path',{fill:'none',stroke:P.b,'stroke-width':10*s,opacity:.55,filter:'url(#qxg)'},g),edge=el('path',{fill:'none',stroke:P.e,'stroke-width':3.2*s,'stroke-linejoin':'round',opacity:.95},g),fx=el('g',{},g);
 const seed=[...Array(N+1)].map(()=>Math.random()),T0=performance.now();let u=0,gold=false,jag=seed.slice(),lastJ=0,lastP=0,done=null;
 const off=(i,t)=>{const x=i/N*Wd;switch(k){
  case 'fire':return A*Math.pow(Math.abs(Math.sin(x*.05/s+t*.004+seed[i]*.6)),2.2)*(.65+.35*Math.sin(t*.02+i*1.7));
  case 'water':return A*(.55*Math.sin(x*.028/s-t*.009)+.3*Math.sin(x*.07/s+t*.013)+.15);
  case 'thunder':return A*(jag[i]-.3)*1.4;
  case 'wind':return A*(.5*Math.sin(x*.02/s+t*.012)+.25*Math.sin(x*.06/s-t*.02));
  case 'earth':return A*(seed[i]*.9-.2)+A*.15*Math.sin(t*.05+i);
  case 'light':return A*Math.pow(Math.abs(Math.sin(x*.09/s+t*.003)),10)*1.3+A*.1;
  case 'dark':return A*(.45*Math.sin(x*.035/s+t*.005)+.35*Math.sin(x*.1/s-t*.008)+.1);
  default:return A*.4*Math.abs(Math.sin(x*.06/s+t*.01))}};
 const spark=(x,y)=>{const r=(k==='dark'?4:k==='earth'?3:2)*s*(.6+Math.random()*.8),d=el(k==='earth'?'rect':'circle',k==='earth'?{x:x-r,y:y-r,width:r*2,height:r*2,fill:P.p,class:'qxhzp'}:{cx:x,cy:y,r,fill:P.p,class:'qxhzp'},fx);
  const dy=(P.pd||(Math.random()-.5))*(30+Math.random()*50)*s,dx=(k==='wind'?60:k==='water'?24:14)*(Math.random()-.4)*s;d.style.setProperty('--dx',dx.toFixed(0)+'px');d.style.setProperty('--dy',dy.toFixed(0)+'px');setTimeout(()=>d.remove(),650)};
 const draw=t=>{const F=Ln*u;if(k==='thunder'&&t-lastJ>70){lastJ=t;jag=jag.map(()=>Math.random())}
  const pts=[];for(let i=0;i<=N;i++)pts.push((i/N*Wd).toFixed(1)+','+Math.max(0,Math.min(Ln,F+(u>0?off(i,t):0)*Math.min(1,u*4))).toFixed(1));const e='M'+pts.join(' L');
  body.setAttribute('d',`M0,0 L${Wd.toFixed(1)},0 L`+pts.slice().reverse().join(' L')+' Z');
  inner.setAttribute('d',e);edge.setAttribute('d',e);edge.setAttribute('stroke',gold?'#ffc533':P.e);edge.setAttribute('stroke-width',(gold?5:3.2)*s);
  if(!window.LOW&&u>.02&&t-lastP>(window.LITE?70:35)){lastP=t;const i=Math.floor(Math.random()*(N+1));spark(i/N*Wd,Math.min(Ln,F+off(i,t)*.6))}
  if(k==='thunder'&&!window.LOW&&Math.random()<.06&&F>40*s){/* a bolt inside the storm wall */const x0=Math.random()*Wd;let d='M'+x0.toFixed(0)+',0',x=x0;for(let y=0;y<F;y+=F/5){x+=(Math.random()-.5)*40*s;d+=` L${x.toFixed(0)},${Math.min(F,y+F/5).toFixed(0)}`}const b=el('path',{d,fill:'none',stroke:'#fffbd0','stroke-width':2.5*s,filter:'url(#qxg)'},fx);setTimeout(()=>b.remove(),90)}};
 let raf=0;const loop=()=>{if(!g.isConnected)return;const t=performance.now()-T0;if(done){const q=Math.min(1,(performance.now()-done.t)/140);u=done.u+(1-done.u)*q;g.setAttribute('opacity',Math.max(0,1-Math.max(0,performance.now()-done.t-140)/320).toFixed(2));if(performance.now()-done.t>480){g.remove();return}}draw(t);raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
 return{set(v,gd){u=v;gold=gd},finish(){if(!done)done={t:performance.now(),u}}}}
api.run=function(kind,o){o=o||{};return new Promise(resolve=>{
 if(typeof document==='undefined'||!document.body){resolve('good');return}
 if(active)active.end('miss',true);
 const W0=innerWidth,H0=innerHeight,s=clamp(Math.min(W0,H0*0.9)/520,.62,1.25);
 // v45: parry/dodge = big swipe arrow at SCREEN CENTER, timing ring moved aside (right in landscape, below in portrait)
 /* v70 parry cues: when the foe's weapon is known, every parry/dodge cue sits ON the weapon (glow, strike trail, timing ring + PERFECT glint at the tip); no big arrow mid-screen */
 const WP=(kind==='parry'||kind==='dodge')&&o.wp?o.wp():null;if(WP)o.pos={x:WP.tip.x,y:WP.tip.y};
 const split=(kind==='parry'||kind==='dodge')&&!o.pos,land=W0>H0*1.1,acx=W0/2,acy=H0*(land?.5:.47);
 const pos=o.pos||(split?(land?{x:W0/2+330*s,y:H0*.5}:{x:W0/2,y:acy+250*s}):{x:W0/2,y:H0*.5});const cx=WP?clamp(pos.x,70*s,W0-70*s):clamp(pos.x,150*s,W0-150*s),cy=WP?clamp(pos.y,90*s,H0-90*s):clamp(pos.y,170*s,H0-170*s);
 const col=o.color||'#3de0ff',slow=o.slow||1;
 const root=document.createElement('div');root.id='qx';root.className='qx k-'+kind;root.dataset.dir=o.dir||(o.dirs||[]).join(',');root.style.setProperty('--qc',col);
 if(WP)root.classList.add('qx-wp');if(WP&&o.tut>1&&H0<520)root.classList.add('qx-tutc');/* short landscape phone: the teaching caption replaces the hint pill */const WB=WP&&WP.box||{t:0,b:H0},lblT=WP?(cy<(WB.t+WB.b)/2?Math.max(8,WB.b-(o.tut>1?205:o.tut?120:64)*s):Math.max(8,WB.t+8)):0;/* v71: hint pill sits on the side of the battle view away from the weapon */
 root.innerHTML=`<div class="qxlbl" style="top:${WP?lblT:split&&!land?Math.max(8,acy-245*s):Math.max(8,cy-205*s)}px"><b></b><span class="qxhint"></span><i class="qxtime"><u></u></i></div>`;
 const svg=el('svg',{class:'qxsvg',width:W0,height:H0,viewBox:`0 0 ${W0} ${H0}`});root.appendChild(svg);
 const defs=el('defs',{},svg);const fl=el('filter',{id:'qxg',x:'-50%',y:'-50%',width:'200%',height:'200%'},defs);el('feGaussianBlur',{stdDeviation:'5',result:'b'},fl);const fm=el('feMerge',{},fl);el('feMergeNode',{in:'b'},fm);el('feMergeNode',{in:'SourceGraphic'},fm);
 const G=el('g',{},svg),FXL=el('g',{},svg),trail=el('polyline',{class:'qxtrail',points:''},svg);
 root.querySelector('b').textContent=o.label||'';const hintEl=root.querySelector('.qxhint'),timeEl=root.querySelector('.qxtime u');
 document.body.appendChild(root);
 let over=false,raf=0,t0=performance.now(),W=1500,tpts=[];const now=()=>performance.now()-t0;
 const st={};const fb=setTimeout(()=>end('miss'),9000*slow);
 function hint(h){hintEl.innerHTML=h}
 /* v83 (TUM): ONE instruction line at the foot of the battle view, same place every QTE (Nova steps aside during QTEs) */
 const SB=(window.FX&&FX.stageBox&&FX.stageBox())||{l:0,t:0,r:W0,b:H0},placeLbl=()=>{const lb=root.querySelector('.qxlbl');if(!lb)return;lb.classList.add('q1l');lb.style.top=Math.max(8,SB.b-46)+'px';lb.style.left=(SB.l+8)+'px';lb.style.right=Math.max(0,W0-SB.r+8)+'px'};placeLbl();try{window.FX&&FX.aim&&FX.aim(0,0,false)}catch(e){}
 const resY=()=>{try{const f=window.FX&&FX.foeTop&&FX.foeTop();if(f)return clamp(f.y-10,SB.t+70,SB.b-140)}catch(e){}return cy-40*s};
 function burst(x,y,c,big){const r0=el('circle',{cx:x,cy:y,r:10,fill:'none',stroke:c||'#fff','stroke-width':big?8:5,filter:'url(#qxg)'},FXL);let k=0;const a=()=>{k+=1/14;if(k>=1||over&&!big){r0.remove();return}r0.setAttribute('r',10+(big?110:60)*k);r0.setAttribute('opacity',1-k);requestAnimationFrame(a)};requestAnimationFrame(a)}
 function streak(x1,y1,x2,y2,c){const l=el('line',{x1,y1,x2,y2,stroke:c||'#fff','stroke-width':16,'stroke-linecap':'round',filter:'url(#qxg)',class:'qxstreak'},FXL);const l2=el('line',{x1,y1,x2,y2,stroke:'#fff','stroke-width':4,'stroke-linecap':'round'},FXL);setTimeout(()=>{l.remove();l2.remove()},380)}
 function katana(dir,c){const v=DIRS[dir],L=170*s,x0=cx-v[0]*L,y0=cy-v[1]*L,x1=cx+v[0]*L,y1=cy+v[1]*L,qx=cx-v[1]*70*s,qy=cy+v[0]*70*s,d=`M${x0},${y0} Q${qx},${qy} ${x1},${y1}`,len=L*2.4;
  const a=el('path',{d,fill:'none',stroke:c,'stroke-width':26*s,'stroke-linecap':'round',filter:'url(#qxg)',opacity:.6,'stroke-dasharray':len,'stroke-dashoffset':len},FXL),b=el('path',{d,fill:'none',stroke:'#fff','stroke-width':7*s,'stroke-linecap':'round','stroke-dasharray':len,'stroke-dashoffset':len},FXL);
  const st=el('g',{transform:`translate(${cx},${cy})`,opacity:0},FXL);for(const r of [45,-45,0])el('line',{x1:-60*s,y1:0,x2:60*s,y2:0,stroke:'#fff','stroke-width':r?5:3,transform:`rotate(${r})`,filter:'url(#qxg)'},st);
  let k=0;const an=()=>{k+=1/9;const e=Math.min(1,k*1.6);a.setAttribute('stroke-dashoffset',len*(1-e));b.setAttribute('stroke-dashoffset',len*(1-e));const z=k>.35?Math.min(1,(k-.35)*3):0;st.setAttribute('opacity',z?1-Math.max(0,(k-.6)*2.5):0);st.setAttribute('transform',`translate(${cx},${cy}) scale(${.4+z*1.4})`);if(k<1)requestAnimationFrame(an);else{a.remove();b.remove();st.remove()}};requestAnimationFrame(an);burst(cx,cy,c,true)}
 function arrow(dir,len,c,parent,cx0,cy0){const v=DIRS[dir],L=len*s,x0=(cx0??cx)-v[0]*L,y0=(cy0??cy)-v[1]*L,x1=(cx0??cx)+v[0]*L,y1=(cy0??cy)+v[1]*L,g=el('g',{class:'qxarrow'},parent||G);
  el('line',{x1:x0,y1:y0,x2:x1,y2:y1,stroke:c,'stroke-width':Math.max(30,len*.3)*s,'stroke-linecap':'round',opacity:.25},g);
  el('line',{x1:x0,y1:y0,x2:x1,y2:y1,stroke:c,'stroke-width':Math.max(10,len*.13)*s,'stroke-linecap':'round',filter:'url(#qxg)',class:'qxflow','stroke-dasharray':`${18*s} ${14*s}`},g);
  const a=Math.atan2(v[1],v[0]),h=Math.max(34,len*.45)*s,p=[[x1+Math.cos(a)*h*.5,y1+Math.sin(a)*h*.5],[x1+Math.cos(a+2.5)*h,y1+Math.sin(a+2.5)*h],[x1+Math.cos(a-2.5)*h,y1+Math.sin(a-2.5)*h]];
  el('polygon',{points:p.map(q=>q.join(',')).join(' '),fill:c,filter:'url(#qxg)'},g);el('circle',{cx:x0,cy:y0,r:12*s,fill:'none',stroke:c,'stroke-width':4},g);return g}
 function bigArrow(dir,c){const B=el('g',{class:'qxbadge qxbig'},G),v=DIRS[dir],L=125*s;
  el('line',{x1:acx-v[0]*L,y1:acy-v[1]*L,x2:acx+v[0]*L,y2:acy+v[1]*L,stroke:'rgba(4,8,20,.75)','stroke-width':54*s,'stroke-linecap':'round'},B);
  arrow(dir,125,c,B,acx,acy);return B}
 // v70: weapon glow (red = parry, green = dodge), strike trail from the tip, PERFECT glint, first-time ghost hand
 let WGL=[];function wglow(c){WGL=[];if(!WP||WP.st)return;/* still picture: no weapon layer to light up, the trail + glint carry the cue */const a=WP.piv,b={x:cx,y:cy},g=el('g',{class:'qxwg'},G);el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:c,'stroke-width':26*s,'stroke-linecap':'round',opacity:.45,filter:'url(#qxg)'},g);el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:c,'stroke-width':9*s,'stroke-linecap':'round',opacity:.9},g);el('line',{x1:a.x,y1:a.y,x2:b.x,y2:b.y,stroke:'#fff','stroke-width':2.4*s,'stroke-linecap':'round',opacity:.9},g);el('circle',{cx:b.x,cy:b.y,r:22*s,fill:c,opacity:.5,filter:'url(#qxg)'},g);WGL=[...g.querySelectorAll('line')];return g}
 /* the rig keeps moving (windup still settling, idle sway): every cue follows the weapon each frame */
 function track(){if(!WP||WP.st||!o.wp||o.wave)return;const w=o.wp();if(!w||w.st)return;const dx=w.tip.x-WP.tip.x,dy=w.tip.y-WP.tip.y;G.setAttribute('transform',`translate(${dx.toFixed(1)},${dy.toFixed(1)})`);for(const l of WGL){l.setAttribute('x1',w.piv.x-dx);l.setAttribute('y1',w.piv.y-dy)}}
 function strikePath(dir){const v=DIRS[dir],B=WP&&WP.box||{l:0,t:0,r:W0,b:H0},m=30*s,lx=Math.max(24,B.l+m),hx=Math.min(W0-24,B.r-m),ly=Math.max(24,H0*.15,B.t+m),hy=Math.min(H0-24,B.b-m),x0=cx+v[0]*28*s,y0=cy+v[1]*28*s;
  /* keep the whole trail inside the battle view: shorten it along its own direction (never bend the direction) */let L=250*s;if(v[0]>0)L=Math.min(L,(hx-x0)/v[0]);if(v[0]<0)L=Math.min(L,(lx-x0)/v[0]);if(v[1]>0)L=Math.min(L,(hy-y0)/v[1]);if(v[1]<0)L=Math.min(L,(ly-y0)/v[1]);L=Math.max(L,110*s);
  const bend=L*.22,x1=x0+v[0]*L,y1=y0+v[1]*L,qx=(x0+x1)/2-v[1]*bend,qy=(y0+y1)/2+v[0]*bend;return{d:`M${x0},${y0} Q${qx},${qy} ${x1},${y1}`,x0,y0,x1,y1,qx,qy,ang:Math.atan2(y1-qy,x1-qx)}}
 function trailCue(dir,c){const P=strikePath(dir),g=el('g',{class:'qxarrow qxtrailcue'},G),tk=innerWidth<innerHeight&&innerWidth<600?.67:1;/* v83 (TUM fb3): phone attack line at 67% */
  el('path',{d:P.d,fill:'none',stroke:c,'stroke-width':30*s*tk,'stroke-linecap':'round',opacity:.3,filter:'url(#qxg)'},g);el('path',{d:P.d,fill:'none',stroke:c,'stroke-width':11*s*tk,'stroke-linecap':'round'},g);
  el('path',{d:P.d,fill:'none',stroke:'#fff','stroke-width':3*s*tk,'stroke-linecap':'round','stroke-dasharray':`${16*s} ${14*s}`,class:'qxflow'},g);
  const h=34*s,a=P.ang;el('polygon',{points:[[P.x1+Math.cos(a)*h*.6,P.y1+Math.sin(a)*h*.6],[P.x1+Math.cos(a+2.5)*h,P.y1+Math.sin(a+2.5)*h],[P.x1+Math.cos(a-2.5)*h,P.y1+Math.sin(a-2.5)*h]].map(q=>q.join(',')).join(' '),fill:c,stroke:'#fff','stroke-width':2},g);return P}
 function glintAt(c){const g=el('g',{class:'qxglint',opacity:0,transform:`translate(${cx},${cy})`},G);const st=(r,a)=>el('polygon',{points:[0,1,2,3,4,5,6,7].map(k=>{const A=-Math.PI/2+k*Math.PI/4+a,R=k%2?r*.16:r;return (Math.cos(A)*R).toFixed(1)+','+(Math.sin(A)*R).toFixed(1)}).join(' '),fill:'#fff',filter:'url(#qxg)'},g);
  el('circle',{r:30*s,fill:c,opacity:.45,filter:'url(#qxg)'},g);st(48*s,0);st(24*s,Math.PI/8);return g}
 function setGlint(gl,on){if(!gl)return;const v=on?1:0;if(gl._v===v)return;gl._v=v;gl.setAttribute('opacity',v);if(on){gl.classList.remove('pop');void gl.getBBox();gl.classList.add('pop')}}
 function chevrons(dir,c){if(!WP)return;const v=DIRS[dir],bx=clamp(WP.core.x+v[0]*170*s,60*s,W0-60*s),by=clamp(WP.core.y+v[1]*150*s,80*s,H0-80*s),g=el('g',{class:'qxarrow qxchev',transform:`translate(${bx},${by}) rotate(${Math.atan2(v[1],v[0])*180/Math.PI})`},G);
  for(let k=0;k<3;k++){const x=k*34*s;el('polyline',{points:`${x-14*s},${-26*s} ${x+12*s},0 ${x-14*s},${26*s}`,fill:'none',stroke:c,'stroke-width':9*s,'stroke-linecap':'round','stroke-linejoin':'round',opacity:1-k*.25,filter:'url(#qxg)'},g)}
  return {x:bx,y:by}}
 function tutHand(x0,y0,x1,y1,txt){const h=document.createElement('div');h.className='qxhand';root.appendChild(h);let k=0;const mv=()=>{if(over||!h.isConnected)return;k=(k+.012)%1.25;const u=Math.min(1,k);h.style.transform=`translate(${x0+(x1-x0)*u}px,${y0+(y1-y0)*u}px)`;h.style.opacity=k>1?0:.9;requestAnimationFrame(mv)};requestAnimationFrame(mv);
  const b=document.createElement('div');b.className='qxtut';b.innerHTML=`<i>⏱ SLOW ×0.3 · ${TX('ท่าใหม่')}</i>${o.tut>1?txt:''}`;b.style.top=Math.max(cy+70*s,Math.min(H0-110,(WP&&WP.box?WP.box.b:H0)-130*s))+'px';root.appendChild(b)}
/* v74 first-person energy sword: only our arm + sword rise from the bottom edge of the battle view while the foe attacks. The hand slides along under the pointer, the arm leans toward it and the blade reaches from the emitter to the pointer; let go and it swings back to a ready guard */
  const ARM=o.wave&&(kind==='parry'||kind==='shoot')&&o.arm!==0?mkArm({host:root,before:svg,W0,H0,s,box:WP&&WP.box,over:()=>over,instant:1,onSwing:()=>o.onSwing&&o.onSwing()}):null;
  /* v73b light blade (wave parry + missiles): the drag IS our energy sword. Drawn live; every stroke stays on screen as a slash scar that fades out (it outlives the QTE overlay) */
 const LB=mkLB({s,W0,H0,arm:()=>ARM,down:()=>!!down,onSwing:()=>o.onSwing&&o.onSwing()});
 // ---- pointer + trail ----
 let down=null,moved=false;
 const onDown=e=>{e.preventDefault();down={x:e.clientX,y:e.clientY,t:now(),rb:e.pointerType==='mouse'&&e.button===2,lb:e.pointerType==='mouse'&&e.button!==2};tpts=[[e.clientX,e.clientY]];moved=false;try{root.setPointerCapture(e.pointerId)}catch(_){}st.down&&st.down(e.clientX,e.clientY)};
 const onMove=e=>{if(!down)return;tpts.push([e.clientX,e.clientY]);if(tpts.length>14)tpts.shift();trail.setAttribute('points',tpts.map(p=>p.join(',')).join(' '));
  const dx=e.clientX-down.x,dy=e.clientY-down.y,d=Math.hypot(dx,dy);st.move&&st.move(e.clientX,e.clientY);if(!moved&&d>=46*s&&st.swipe){moved=true;st.swipe(dx/d,dy/d,down.x,down.y,e.clientX,e.clientY)}};
 const onUp=e=>{if(!down)return;const d0=down;down=null;setTimeout(()=>{if(!down)trail.setAttribute('points','')},120);st.up&&st.up(e.clientX,e.clientY,d0)};
 const onKey=e=>{const k=e.code||e.key;if(ARROW_KEYS[k]&&st.swipe){e.preventDefault();const v=ARROW_KEYS[k];st.swipe(v[0],v[1],cx-v[0]*80*s,cy-v[1]*80*s,cx+v[0]*80*s,cy+v[1]*80*s,true)}
  else if(k==='Space'||k==='Enter'||k===' '){e.preventDefault();if(e.type==='keydown'){if(e.repeat)return;st.key&&st.key()}else st.keyup&&st.keyup()}};
 root.addEventListener('pointerdown',onDown);root.addEventListener('contextmenu',e=>e.preventDefault());root.addEventListener('pointermove',onMove);root.addEventListener('pointerup',onUp);root.addEventListener('pointercancel',onUp);
 window.addEventListener('keydown',onKey,true);window.addEventListener('keyup',onKey,true);
 const cosTo=(dir,vx,vy,kb)=>{const v=DIRS[dir];if(kb){return (v[0]&&Math.sign(v[0])===Math.sign(vx)&&vx)||(v[1]&&Math.sign(v[1])===Math.sign(vy)&&vy)?.95:0}return v[0]*vx+v[1]*vy};
 function end(res,silent){if(over)return;over=true;clearTimeout(fb);cancelAnimationFrame(raf);active=null;try{LB.end()}catch(e){}
  root.removeEventListener('pointerdown',onDown);window.removeEventListener('keydown',onKey,true);window.removeEventListener('keyup',onKey,true);
  if(silent){root.remove();resolve(res);return}
  o.sfx&&o.sfx(res);if(o.noLbl&&res!=='miss'&&!root.classList.contains('qx-cine')){root.classList.add('done');setTimeout(()=>{root.remove();resolve(res)},300);return}const r=document.createElement('div');r.className='qxres '+res;r.style.top=resY()+'px';const cine=root.classList.contains('qx-cine');r.textContent=o.rt&&o.rt[res]?o.rt[res]:kind==='dodge'?(res==='perfect'?'PERFECT DODGE!':res==='good'?TX('หลบได้!'):TX('โดนเต็มๆ!')):res==='perfect'?(kind==='parry'?'PERFECT PARRY!':kind==='sigil'?'SEAL BREAK!':'PERFECT!'):res==='good'?(kind==='parry'?TX('ปัดได้!'):'GOOD'):'MISS';if(cine&&res!=='miss'){const tx=r.textContent,sb=res==='perfect'?o.pfSub:o.rt?null:o.gdSub/* mixed multi-blow result: no single damage line */;r.textContent='';const b=document.createElement('b');b.textContent=(res==='perfect'?'★ ':'')+tx;r.appendChild(b);if(sb){const sp=document.createElement('span');sp.textContent=sb;r.appendChild(sp)}r.classList.add('stamp')}root.appendChild(r);
  if(res==='perfect')burst(cx,cy,'#ffd166',true);root.classList.add('done');setTimeout(()=>{root.remove();resolve(res)},res==='perfect'?(cine?900:480):(cine?600:380))}
 active={end};
 const setTime=f=>{timeEl.style.transform=`scaleX(${clamp(1-f,0,1)})`};
 const grade=(ok,fast)=>!ok?'miss':fast?'perfect':'good';
 /* v79: after a multi-blow move the closing label sums up the blows (each one already showed its own result); a single blow shows no second label */
 const tally=(n,m,pn)=>{if(n<=1){o.noLbl=1;return}o.rt=Object.assign({},o.rt,{perfect:`PERFECT ${pn}/${n}`,good:`${TX('ปัดได้')} ${n-m}/${n}`})};
 // ---- kinds ----
 if(kind==='slash'){W=2200*slow;const dir=o.dir||'dr';arrow(dir,95,col);hint(o.any?TX('ปัดนิ้วแรงๆ ทิศไหนก็ได้!'):TX('ปัดนิ้วตามลูกศร!'));if(o.any)st.key=()=>st.swipe(1,1,0,0,0,0,true);
  st.swipe=(vx,vy,x0,y0,x1,y1,kb)=>{const c=o.any?1:cosTo(dir,vx,vy,kb),t=now();const ok=c>=.75;if(ok){const v=DIRS[dir];streak(cx-v[0]*140*s,cy-v[1]*140*s,cx+v[0]*140*s,cy+v[1]*140*s,col);o.onHit&&o.onHit()}end(grade(ok,c>=.85&&t<W*.7))};
 }
 else if(kind==='combo'){const dirs=o.dirs||['dr','dl'];let i=0,res=[],tStep=0;const per=1500*slow;W=per*dirs.length;let cur=null;
  const SC=el('g',{},svg);svg.insertBefore(SC,G);const cnt=el('text',{x:cx,y:cy-118*s,'text-anchor':'middle','font-size':56*s,'font-weight':900,fill:'#fff',stroke:'#000','stroke-width':3,'paint-order':'stroke',class:'qxcnt'},svg);
  const show=()=>{if(cur)cur.remove();cur=arrow(dirs[i],85,col);cur.classList.add('qxpop');const again=i>0&&dirs[i]===dirs[i-1];cnt.textContent=`${i+1}/${dirs.length}`;cnt.classList.remove('bump');void cnt.getBBox();cnt.classList.add('bump');hint(i===0?`${TX("ฟัน")} <b>${dirs.length} ${TX("ครั้ง")}</b> · ${TX("ครั้งที่")} 1 ${TX("· ปัดตามลูกศร!")}`:`<b class="qxag">${again?TX('อีกครั้ง!'):TX('ต่อเลย!')}</b> ${TX("ครั้งที่")} ${i+1}/${dirs.length} ${TX("· ปัดตามลูกศร!")}`);tStep=now();
   G.querySelectorAll('.qxq').forEach(n=>n.remove());dirs.forEach((d,k)=>{const x=cx+(k-(dirs.length-1)/2)*34*s,y=cy+150*s;const c=el('circle',{cx:x,cy:y,r:9*s,class:'qxq',fill:k<i?col:'none',stroke:col,'stroke-width':3},G);if(k===i)c.setAttribute('r',13*s)})};
  st.swipe=(vx,vy,x0,y0,x1,y1,kb)=>{const c=cosTo(dirs[i],vx,vy,kb),dt=now()-tStep,ok=c>=.75;res.push(grade(ok,c>=.8&&dt<per*.7));if(ok){const v=DIRS[dirs[i]];el('line',{x1:cx-v[0]*120*s,y1:cy-v[1]*120*s,x2:cx+v[0]*120*s,y2:cy+v[1]*120*s,stroke:col,'stroke-width':7*s,'stroke-linecap':'round',opacity:.55,class:'qxscar'},SC);const ht=el('text',{x:cx+v[1]*70*s,y:cy-v[0]*70*s,'text-anchor':'middle','font-size':30*s,'font-weight':900,fill:col,stroke:'#000','stroke-width':3,'paint-order':'stroke',class:'qxhit'},FXL);ht.textContent=`HIT ${i+1}!`;setTimeout(()=>ht.remove(),650);streak(cx-v[0]*130*s,cy-v[1]*130*s,cx+v[0]*130*s,cy+v[1]*130*s,col);burst(cx+v[0]*60*s,cy+v[1]*60*s,col);o.onHit&&o.onHit(i)}
   i++;if(i>=dirs.length)fin();else show()};
  const fin=()=>{const m=res.filter(r=>r==='miss').length;end(m>=dirs.length?'miss':m===0&&res.every(r=>r==='perfect')?'perfect':'good')};
  st.tick=t=>{if(now()-tStep>per){res.push('miss');i++;if(i>=dirs.length)fin();else show()}};show();
 }
 else if(kind==='trace'){const n=o.n||5,shape=SHAPES[o.shape??Math.floor(Math.random()*SHAPES.length)].slice(0,n);W=(2200+n*350)*slow;const R=118*s,rr=48*s;
  const pts=shape.map(p=>[cx+p[0]*R,cy+p[1]*R*.95]);let hit=0;
  el('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:col,'stroke-width':3,'stroke-dasharray':'6 8',opacity:.45},G);
  const lit=el('polyline',{points:'',fill:'none',stroke:col,'stroke-width':12*s,'stroke-linecap':'round','stroke-linejoin':'round',filter:'url(#qxg)'},G);
  const dots=pts.map((p,k)=>{const g=el('g',{class:'qxdot'},G);el('circle',{cx:p[0],cy:p[1],r:rr*.7,fill:'rgba(5,8,21,.7)',stroke:col,'stroke-width':4},g);const t=el('text',{x:p[0],y:p[1]+14*s,'text-anchor':'middle','font-size':40*s,fill:'#fff',stroke:'#000','stroke-width':4*s,'paint-order':'stroke','font-weight':900},g);t.textContent=k+1;return g});
  dots[0].classList.add('next');hint(`${TX("ลากนิ้วผ่านจุด 1 →")} ${n} ${TX("ให้ครบ!")}`);
  const take=()=>{dots[hit].classList.remove('next');dots[hit].classList.add('hit');burst(pts[hit][0],pts[hit][1],col);o.onHit&&o.onHit(hit);hit++;lit.setAttribute('points',pts.slice(0,hit).map(p=>p.join(',')).join(' '));if(hit>=n){end(now()<W*.7?'perfect':'good');return}dots[hit].classList.add('next')};
  const near=(x,y)=>hit<n&&Math.hypot(x-pts[hit][0],y-pts[hit][1])<=rr;
  st.down=(x,y)=>{if(near(x,y))take()};st.move=(x,y)=>{if(down&&near(x,y))take()};st.key=()=>take();
  st.tick=()=>{if(now()>W)end(hit>=n-2?'good':'miss')};
 }
 else if(kind==='hold'){W=2600*slow;const gw=260*s,gh=26*s,gx=cx-gw/2,gy=cy+70*s,Z=[.6,.95],PZ=[.72,.88],FILL=1300*slow;let p=0,holding=false,hs=0;
  el('rect',{x:gx,y:gy,width:gw,height:gh,rx:gh/2,fill:'rgba(5,8,21,.75)',stroke:'rgba(255,255,255,.35)','stroke-width':2},G);
  el('rect',{x:gx+gw*Z[0],y:gy,width:gw*(Z[1]-Z[0]),height:gh,fill:'rgba(80,255,170,.35)'},G);el('rect',{x:gx+gw*PZ[0],y:gy,width:gw*(PZ[1]-PZ[0]),height:gh,fill:'rgba(80,255,170,.75)'},G);
  const bar=el('rect',{x:gx,y:gy+4*s,width:0,height:gh-8*s,rx:(gh-8*s)/2,fill:col,filter:'url(#qxg)'},G);
  const sh=el('circle',{cx,cy:cy-20*s,r:50*s,fill:'none',stroke:col,'stroke-width':6,opacity:.5,filter:'url(#qxg)'},G);
  const txt=el('text',{x:cx,y:cy-10*s,'text-anchor':'middle','font-size':28*s,fill:'#fff','font-weight':800},G);txt.textContent=TX('กดค้าง');
  hint(TX('กดค้างไว้ แล้วปล่อยตอนแถบอยู่ใน<b style="color:#5dffae">โซนเขียว</b>'));
  const start=()=>{if(holding||over)return;holding=true;hs=now();txt.textContent=TX('ปล่อยในโซนเขียว!')};
  const release=()=>{if(!holding||over)return;holding=false;const ok=p>=Z[0]&&p<=Z[1];if(ok){burst(cx,cy-20*s,col,true);o.onHit&&o.onHit()}end(grade(ok,p>=PZ[0]&&p<=PZ[1]))};
  st.down=start;st.up=release;st.key=start;st.keyup=release;
  st.tick=()=>{if(holding){p=(now()-hs)/FILL;bar.setAttribute('width',Math.min(1,p)*gw);sh.setAttribute('r',(50+p*30)*s);sh.setAttribute('opacity',.4+p*.6);if(p>=1.02){holding=false;txt.textContent=TX('นานไป!');end('miss')}}else if(now()>W)end('miss')};
 }
 else if(kind==='parry'&&o.wave&&!o.ranged){/* v76 RIG SLASH PARRY (TUM): each blow of the foe's real move is drawn as its own slash line (Orcus Cross Slash = X, Varuna twin = 2 diagonals, Reaper leap = claw marks...). Dashed = coming; the ring closes onto the line = the blow lands; gold = PERFECT. Drag across the line to parry. The rig keeps playing the move, timed so each blow lands with its line; a miss leaves the move's own cut mark on the screen */
  const LV=o.lv||0,TOUCH=matchMedia&&matchMedia('(pointer:coarse)').matches,B=WP&&WP.box||{l:0,t:0,r:W0,b:H0},gd='#ffc533';
  const RC=(()=>{try{return window.RIG&&RIG.cur&&RIG.cur()}catch(e){return null}})(),SY=SLS[RC&&RC.row]||SLS._,QL=o.ltr||(()=>{try{return new URLSearchParams(location.search).get('ltr')}catch(e){return null}})(),LT=!!(QL&&SL_LT[QL]),base=LT?SL_LT[QL]:(RC&&SLM[RC.row]&&SLM[RC.row][RC.mv])||[SL_D1,slMir(SL_D1)];
  const shp=base.slice();if(!LT)for(let i=0;shp.length<Math.max(1,(o.n||[2,3,4][LV])-1);i++)shp.push(slMir(base[i%base.length]));const n=shp.length;
  /* v78 NOVA PREDICT (TUM playtest: too many dashed lines at once): one blow at a time. Nova first traces the blow as a faint cyan ghost slash that leaves an energy aura along its path, then the real blow comes down that path; cutting anywhere on the aura parries */const PR=!!o.pred,PD=560*slow,CN=PR&&typeof document!=='undefined'&&document.body.classList.contains('hud3');/* CN = UI v2 parry cinema */
  const D=(PR?[950,820,700]:[1250,1050,900])[LV]*slow*(LT&&shp.some(x=>x.ltr)?1.6:1)/* a letter is a longer path: 1.6x the time */,GLD=[340,270,210][LV]*slow*(o.wm||1),WN=PR?PD+120*slow:(o.warn!=null?o.warn:[1000,850,700][LV])*slow,LD=WN+(o.hold||0),GAP=PR?D-GLD+PD:[560,500,440][LV]*slow,HS=n>1?.55:1,TOL=(PR?(TOUCH?42:34):(TOUCH?20:14))*s;
  W=LD+(n-1)*GAP+D+200;root.classList.add('qx-wave','qx-sl');if(PR)root.classList.add('qx-pred');if(CN)root.classList.add('qx-cine');root.style.setProperty('--slc',SY.c);root.style.setProperty('--slh',SY.h);clearTimeout(fb);const fb2=setTimeout(()=>{LB.end();end('miss')},W+2500);
  let cBt=0,cBb=0;if(CN){const Bt=Math.round(Math.max(H0*.12,B.t>4?B.t:0)),Bb=Math.round(Math.max(H0*.19,H0-Math.min(B.b,H0))),cb=document.createElement('div');cb.className='qxcine';cb.innerHTML=`<i class="qxspd"></i><i class="qxcb t" style="height:${Bt}px"></i><i class="qxcb b" style="height:${Bb}px"></i><div class="qxcpl" style="top:${Bt+10}px"><span class="qbs">${slow>1?'✦ BULLET TIME · SLOW-MO':'◈ NOVA PREDICT'}</span><span class="qbc">${TX('ฟันสวน')} <b>0</b>/${n}</span>${LT?`<span class="qbl">${TX('ท่าประจำ')} <b>${QL}</b></span>`:''}</div>`;root.insertBefore(cb,root.firstChild);root.style.setProperty('--cbb',Bb+'px');cBt=Bt;cBb=Bb}
  hint(PR?(CN?TX('<b>กดค้างที่ ①</b> แล้วลากสวนทาง<i>ดาบศัตรู</i>')+(LT?(QL==='S'?TX(' ตามโค้งให้สุด'):TX(' ผ่าน ✦ ทุกมุม')):'')+TX(' · ดาบชนกันที่ <b>✦</b> = PERFECT'):TX('Nova ทำนายทางดาบ · <b>ลากสวนจากจุดฟ้า</b> · ดาบชนกันที่<b style="color:#ffc533">ดาว</b> = PERFECT')):TX('<b>ลากตัดเส้นฟัน</b>ก่อนวงหดถึงเส้น · เส้นเป็น<b style="color:#ffc533">สีทอง</b> = PERFECT'));const hpR=(()=>{try{return root.querySelector('.qxlbl').getBoundingClientRect()}catch(e){return null}})(),top=Math.max(CN?cBt+82*s:0,Math.max(B.t,0)+Math.max(92*s,(B.b-B.t)*.18),hpR&&hpR.bottom<(B.t+B.b)/2&&hpR.right>B.l&&hpR.left<B.r?hpR.bottom+46*s:0),/* below the hint pill when it sits over the battle view (portrait) */bot=Math.min(CN?H0-cBb-36*s:1e9,Math.min(B.b,H0)-Math.min(190*s,(B.b-B.t)*.3)),bw=B.r-B.l,bh=bot-top,P=q=>[B.l+q[0]*bw,top+q[1]*bh];
  const smp=ln=>{if(ln.P){const Q=ln.P.map(P),cl=[0];for(let k=1;k<Q.length;k++)cl.push(cl[k-1]+Math.hypot(Q[k][0]-Q[k-1][0],Q[k][1]-Q[k-1][1]));const T=cl[cl.length-1]||1,r=[];let j=0;for(let k=0;k<=36;k++){const d=T*k/36;while(j<Q.length-2&&cl[j+1]<d)j++;const f=clamp((d-cl[j])/((cl[j+1]-cl[j])||1),0,1);r.push([Q[j][0]+(Q[j+1][0]-Q[j][0])*f,Q[j][1]+(Q[j+1][1]-Q[j][1])*f])}return r}const a=P(ln.a),b=P(ln.b),q=ln.q?P(ln.q):[(a[0]+b[0])/2,(a[1]+b[1])/2],r=[];for(let k=0;k<=18;k++){const u=k/18,v=1-u;r.push([v*v*a[0]+2*v*u*q[0]+u*u*b[0],v*v*a[1]+2*v*u*q[1]+u*u*b[1]])}return r};
  const pd=pts=>'M'+pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' L'),plen=pts=>{let L=0;for(let k=1;k<pts.length;k++)L+=Math.hypot(pts[k][0]-pts[k-1][0],pts[k][1]-pts[k-1][1]);return L};
  const WV=shp.map((sh,i)=>{const t0=LD+i*GAP,g=el('g',{class:'qxsl'},G),ww=(sh.w||1)*(SY.w||1),LN=[];
   for(const ln of sh.L){const pts=smp(ln),NS=pts.length-1,d=pd(pts),len=plen(pts),ex=pts[NS],e0=pts[NS-2],ang=Math.atan2(ex[1]-e0[1],ex[0]-e0[0])*180/Math.PI;
    for(let k=1;k<=(SY.gh||0);k++)el('path',{d,class:'qxsl-gh',transform:`translate(${(k*9*s).toFixed(1)},${(-k*7*s).toFixed(1)})`,'stroke-width':4*s*ww,opacity:(.38-k*.12).toFixed(2)},g);
    const au=PR?el('path',{d,class:'qxsl-au','stroke-width':(64*s*ww).toFixed(1),filter:'url(#qxg)',opacity:0},g):null,pg=PR?el('path',{d,class:'qxsl-pg','stroke-width':(12*s*ww).toFixed(1),filter:'url(#qxg)','stroke-dasharray':`${len.toFixed(1)} ${len.toFixed(1)}`,'stroke-dashoffset':len.toFixed(1),opacity:0},g):null;
    const tl=el('path',{d,class:'qxsl-t','stroke-width':(5*s*ww).toFixed(1),'stroke-dasharray':`${(16*s).toFixed(1)} ${(11*s).toFixed(1)}`},g);
    if(SY.tk)for(let k=2;k<NS;k+=3){const p0=pts[k],p1=pts[k+1],dx=p1[0]-p0[0],dy=p1[1]-p0[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*11*s*ww,ny=dx/l*11*s*ww;el('line',{x1:p0[0]-nx,y1:p0[1]-ny,x2:p0[0]+nx,y2:p0[1]+ny,class:'qxsl-tk','stroke-width':3*s},g)}
    const gl=el('path',{d,class:'qxsl-g','stroke-width':(13*s*ww).toFixed(1),filter:'url(#qxg)',opacity:0},g),co=el('path',{d,class:'qxsl-c','stroke-width':(4.5*s*ww).toFixed(1),'stroke-dasharray':`${len.toFixed(1)} ${len.toFixed(1)}`,'stroke-dashoffset':len.toFixed(1)},g);
    el('path',{d:`M${-16*s},${-12*s} L${4*s},0 L${-16*s},${12*s}`,class:'qxsl-ar',transform:`translate(${ex[0].toFixed(1)},${ex[1].toFixed(1)}) rotate(${ang.toFixed(1)})`,'stroke-width':4*s},g);
    let pb=null;if(PR){for(const f of (CN?[.1,.24,.38,.62,.76,.9]:[.17,.33,.67,.83])){const k=Math.min(NS-1,Math.round(f*NS)),p0=pts[k],p1=pts[k+1],rv=CN&&f>.5,a2=Math.atan2(p1[1]-p0[1],p1[0]-p0[0])*180/Math.PI+(rv?180:0);el('path',{d:`M${-9*s},${-11*s} L${3*s},0 L${-9*s},${11*s}`,class:'qxsl-cv'+(CN?(rv?' gd':' rd'):''),style:`animation-delay:${(k*40)}ms`,transform:`translate(${p0[0].toFixed(1)},${p0[1].toFixed(1)}) rotate(${a2.toFixed(1)})`,'stroke-width':(5*s).toFixed(1)},g)}
     pb=el('path',{d,class:'qxsl-pb',...(CN?{stroke:`url(#qxbg${i}_${LN.length})`}:{}),'stroke-width':(9*s*ww).toFixed(1),'stroke-dasharray':`0 ${(len*2).toFixed(1)}`},g)}
    let cm=null;if(CN){const E0=pts[NS],O0=pts[0],gr=el('linearGradient',{id:`qxbg${i}_${LN.length}`,gradientUnits:'userSpaceOnUse',x1:E0[0],y1:E0[1],x2:O0[0],y2:O0[1]},defs);el('stop',{offset:0,'stop-color':'#ffd466'},gr);el('stop',{offset:.55,'stop-color':'#38f2ff'},gr);el('stop',{offset:1,'stop-color':'#ff5fd2'},gr);
     cm=el('g',{class:'qxcm',opacity:0},g);el('circle',{r:22*s,class:'qxcm-h',filter:'url(#qxg)'},cm);el('circle',{r:14*s,class:'qxcm-r'},cm);el('circle',{r:8*s,class:'qxcm-c'},cm);
     if(ln.P&&ln.P.length<=6)for(const c of ln.P.slice(1,-1)){/* ✦ only on real corners (S is a smooth curve) */const C=P(c);if(Math.hypot(C[0]-pts[NS>>1][0],C[1]-pts[NS>>1][1])<20*s)continue;const n2=el('g',{class:'qxcn',transform:`translate(${C[0].toFixed(1)},${C[1].toFixed(1)})`},g);el('circle',{r:11*s},n2);const t2=el('text',{y:5*s,'text-anchor':'middle','font-size':13*s},n2);t2.textContent='✦'}}
    LN.push({pts,len,tl,gl,co,au,pg,pb,cm,NS})}
   const N0=LN[0].NS,m=LN[0].pts[N0>>1],m1=LN[0].pts[(N0>>1)-1],dx=m[0]-m1[0],dy=m[1]-m1[1],l=Math.hypot(dx,dy)||1,sg=((-dy/l)*(m[0]-(B.l+B.r)/2)+(dx/l)*(m[1]-(top+bot)/2))>=0?1:-1,bx=m[0]-dy/l*34*s*sg,by=m[1]+dx/l*34*s*sg;
   const O=LN[0].pts[0],ring=el('circle',{cx:O[0],cy:O[1],r:150*s,class:'qxsl-r',opacity:0},g),sgS=el('g',{class:'qxsl-st',transform:`translate(${O[0].toFixed(1)},${O[1].toFixed(1)})`,opacity:0},g),stp=el('path',{d:'M0,-1 L.2,-.2 L1,0 L.2,.2 L0,1 L-.2,.2 L-1,0 L-.2,-.2Z',filter:'url(#qxg)'},sgS),EM=Array.from({length:9},(_,k)=>({a:k*.7+Math.random()*.5,r:(110+Math.random()*120)*s,d:Math.random()*.45,e:el('circle',{r:2.6*s,class:'qxsl-em',opacity:0},g)})),bd=el('g',{class:'qxsl-n',transform:`translate(${bx.toFixed(1)},${by.toFixed(1)})`},g);el('path',{d:`M${-15*s},${-8*s} L${-7*s},${-16*s} L${15*s},${-16*s} L${15*s},${8*s} L${7*s},${16*s} L${-15*s},${16*s}Z`},bd);const tx=el('text',{'text-anchor':'middle',y:7*s,'font-size':20*s},bd);tx.textContent=String(i+1);
   let ms=null;if(PR){const E=LN[0].pts[N0],M=LN[0].pts[N0>>1];if(CN){const n0=el('g',{class:'qxn0',transform:`translate(${O[0].toFixed(1)},${O[1].toFixed(1)})`},g);el('circle',{r:18*s},n0);const a0=el('text',{y:6*s,'text-anchor':'middle','font-size':17*s},n0);a0.textContent='⚔';const n1=el('g',{class:'qxn1',transform:`translate(${E[0].toFixed(1)},${E[1].toFixed(1)})`},g);el('circle',{r:21*s,class:'qxap'},n1);el('circle',{r:21*s,class:'qxn1c'},n1);const a1=el('text',{y:7*s,'text-anchor':'middle','font-size':19*s},n1);a1.textContent=String(i+1)}else{el('circle',{cx:O[0],cy:O[1],r:11*s,class:'qxsl-d0'},g);el('circle',{cx:E[0],cy:E[1],r:12*s,class:'qxsl-d1'},g)}
    ms=el('g',{class:'qxsl-ms',transform:`translate(${M[0].toFixed(1)},${M[1].toFixed(1)})`},g);const st4=r=>`M0,${-r} Q0,0 ${r},0 Q0,0 0,${r} Q0,0 ${-r},0 Q0,0 0,${-r}Z`,mi=el('g',{class:'qxsl-msi'},ms);el('circle',{r:24*s,class:'qxsl-msh'},mi);el('path',{d:st4(34*s),class:'qxsl-msg',filter:'url(#qxg)'},mi);el('path',{d:st4(12*s),class:'qxsl-ms2',transform:'rotate(45)'},mi);el('path',{d:st4(28*s),class:'qxsl-ms1'},mi);
    for(const [x,y,r,dl] of [[1.5,-1.1,.35,0],[-1.4,.9,.3,400],[1.1,1.3,.22,800],[-1.2,-1.4,.2,1200]])el('path',{d:st4(r*24*s),class:'qxsl-msp',style:`animation-delay:${dl}ms`,transform:`translate(${(x*24*s).toFixed(1)},${(y*24*s).toFixed(1)})`},ms)}
   const pl=PR&&!CN?el('text',{x:O[0],y:O[1]-34*s,'text-anchor':'middle',class:'qxsl-pt','font-size':15*s,opacity:0},g):null;if(pl)pl.textContent='◈ NOVA PREDICT';if(PR)g.setAttribute('opacity',0);
   const gh=CN&&i>0?el('path',{d:pd(LN[0].pts),class:'qxgh',opacity:0},G):null;
   return{i,sh,g,gh,LN,ring,sg:sgS,stp,EM,O,bd,pl,ms,m,t0,S:t0+D,gold:false,act:false,done:false,res:null,pv:0,rev:0,pvT:0,pvL:null}});
  // the rig plays the real move on our clock: windup during the warning, each blow lands with its line (extra lines replay the last blow)
  if(RC&&RC.hits&&RC.hits.length&&window.RIG&&RIG.drive){const H=RC.hits,h0=H[0],r0=Math.max(0,Math.min(RC.t,h0-420)),K=[[0,Math.max(0,r0-140)],[Math.max(10,WV[0].S-760*slow),r0]];
   WV.forEach((w,i)=>{if(i<H.length){K.push([w.S,H[i]])}else{const hl=H[H.length-1],X=Math.min(320,hl);K.push([WV[i-1].S+GAP*.35,hl-X],[w.S,hl])}});const lk=K[K.length-1];K.push([lk[0]+260,lk[1]+260]);
   for(let k=1;k<K.length;k++)if(K[k][0]<=K[k-1][0])K[k][0]=K[k-1][0]+1;
   try{RIG.drive(()=>{if(over)return null;const q=now();if(q>=K[K.length-1][0])return null;let k=1;while(k<K.length-1&&K[k][0]<q)k++;const a=K[k-1],b=K[k],u=clamp((q-a[0])/(b[0]-a[0]),0,1);return a[1]+(b[1]-a[1])*u})}catch(e){}}
  {const bn=document.createElement('div');bn.className='qxwarnb';bn.innerHTML=`<b>⚠ ${TX('ศัตรูจะฟัน')} ×${n}</b><i>${PR?TX('ฟันสวน!'):TX('ลากตัดเส้น!')}</i>`;bn.style.top=Math.round(top+bh*.5)+'px';root.appendChild(bn);setTimeout(()=>bn.classList.add('go'),Math.max(0,WN-180));setTimeout(()=>bn.remove(),WN+400)}
  o.onWarn&&o.onWarn(WN);
  if(o.tut>1)root.classList.add('qx-tutc');if(!CN)hint(PR?TX('Nova ทำนายทางดาบ · <b>ลากสวนจากจุดฟ้า</b> · ดาบชนกันที่<b style="color:#ffc533">ดาว</b> = PERFECT'):TX('<b>ลากตัดเส้นฟัน</b>ก่อนวงหดถึงเส้น · เส้นเป็น<b style="color:#ffc533">สีทอง</b> = PERFECT'));
  if(o.tut){const w=WV[0],h=document.createElement('div');h.className='qxhand';root.appendChild(h);const p0=w.LN[0].pts[8],p1=w.LN[0].pts[10],ddx=p1[0]-p0[0],ddy=p1[1]-p0[1],dl=Math.hypot(ddx,ddy)||1,nx=-ddy/dl,ny=ddx/dl,R=120*s,tc=w.S-GLD*.5;
   const E2=w.LN[0].pts[w.LN[0].NS],M2=w.LN[0].pts[w.LN[0].NS>>1],tm=w.t0+D*.5;const mv=()=>{if(over||!h.isConnected)return;const t=now();if(PR){const k=clamp((t-(tm-380*slow))/(380*slow),0,1);h.style.transform=`translate(${E2[0]+(M2[0]-E2[0])*k}px,${E2[1]+(M2[1]-E2[1])*k}px)`;h.style.opacity=t<tm-900*slow||k>=1?.3:.95;requestAnimationFrame(mv);return}const k=clamp((t-(tc-260*slow))/(420*slow),0,1);h.style.transform=`translate(${w.m[0]+nx*R*(1-2*k)}px,${w.m[1]+ny*R*(1-2*k)}px)`;h.style.opacity=t<tc-600*slow||k>=1?.3:.95;requestAnimationFrame(mv)};requestAnimationFrame(mv);
   if(o.tut>1){const bx=document.createElement('div');bx.className='qxtut';bx.innerHTML=`<i>⏱ SLOW · ${TX('ท่าใหม่')}</i>`+TX('เส้นประ = <b style="color:#ff3b5c">ทางดาบศัตรู</b> · <b>ลากตัดเส้น</b>ตอนวงหดเข้ามา');bx.style.top=Math.max(8,B.t+8)+'px';root.appendChild(bx)}}
  const xs=(p,q,a,b)=>{const r=[q[0]-p[0],q[1]-p[1]],d=[b[0]-a[0],b[1]-a[1]],den=r[0]*d[1]-r[1]*d[0];if(Math.abs(den)<1e-6)return null;const t=((a[0]-p[0])*d[1]-(a[1]-p[1])*d[0])/den,u=((a[0]-p[0])*r[1]-(a[1]-p[1])*r[0])/den;return t>=0&&t<=1&&u>=0&&u<=1?[p[0]+r[0]*t,p[1]+r[1]*t,u]:null};
  const dseg=(c,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?clamp(((c[0]-a[0])*dx+(c[1]-a[1])*dy)/L2,0,1):0;return Math.hypot(c[0]-a[0]-dx*t,c[1]-a[1]-dy*t)};
  const hitW=(w,p,q)=>{for(const L of w.LN){const P2=L.pts;for(let k=0;k<L.NS;k++){const X=xs(p,q,P2[k],P2[k+1]);if(X)return{x:X[0],y:X[1],k,L}}}for(const L of w.LN){const P2=L.pts;for(let k=0;k<L.NS;k++)if(dseg(q,P2[k],P2[k+1])<=TOL)return{x:q[0],y:q[1],k,L}}return null};
  let lastP=null,fin=false;
  const finish=()=>{{const cp=root.querySelector('.qxcpl .qbc b');if(cp)cp.textContent=WV.filter(w=>w.done).length}if(fin||!WV.every(w=>w.done))return;fin=true;setTimeout(LB.end,520);clearTimeout(fb2);const m=WV.filter(w=>w.res==='miss').length,pn=WV.filter(w=>w.res==='perfect').length;tally(n,m,pn);setTimeout(()=>end(m>n/3?'miss':!m&&pn>=n/2?'perfect':'good'),m>n/3?0:150)};
  const half=(pts,c,dx,dy)=>{const pl=el('polyline',{points:pts.map(p=>p.join(',')).join(' '),class:'qxsl-h','stroke-width':6*s,stroke:c},FXL);const t0=performance.now(),an=()=>{const k=(performance.now()-t0)/420;if(k>=1){pl.remove();return}pl.setAttribute('transform',`translate(${(dx*k*90*s).toFixed(1)},${(dy*k*90*s).toFixed(1)})`);pl.setAttribute('opacity',(1-k).toFixed(2));requestAnimationFrame(an)};requestAnimationFrame(an)};
  const cutW=(w,H2,ux,uy)=>{if(w.done)return;w.done=true;const pf=w.gold;w.res=pf?'perfect':'good';const c=pf?gd:'#7fd4ff',l=Math.hypot(ux,uy)||1;ux/=l;uy/=l;
   w.g.remove();for(const L of w.LN)sfSweep(FXL,L.pts,SY,s,{th:w.LN.length>2?.32:.6*(w.sh.w||1),sw:70,hold:20,fade:200,cut:L===H2.L?Math.max(.2,(H2.k+1)/L.NS):.5});for(const L of w.LN){const k=L===H2.L?H2.k+1:L.NS>>1;half(L.pts.slice(0,k+1),c,-uy,ux);half(L.pts.slice(k),c,uy,-ux)}
   burst(H2.x,H2.y,c,true);streak(H2.x-ux*120*s,H2.y-uy*120*s,H2.x+ux*120*s,H2.y+uy*120*s,pf?'#fff3c4':'#bff6ff');for(let q=0;q<(pf?16:10);q++){const A=Math.random()*6.28,r=(40+Math.random()*90)*s;const sp=el('line',{x1:H2.x,y1:H2.y,x2:H2.x+Math.cos(A)*r,y2:H2.y+Math.sin(A)*r,stroke:q%2?gd:SY.h,'stroke-width':3*s,'stroke-linecap':'round'},FXL);setTimeout(()=>sp.remove(),240)}
   if(!(CN&&n===1))blowPop(H2.x,H2.y-40*s,pf,w.i,n);/* cinema: one blow = the end stamp says it */if(CN&&pf){const f=document.createElement('i');f.className='qxflash';f.style.setProperty('--fx',H2.x.toFixed(0)+'px');f.style.setProperty('--fy',H2.y.toFixed(0)+'px');root.appendChild(f);setTimeout(()=>f.remove(),300)}
   o.onParry&&o.onParry(pf,w.i);root.classList.add('qxclash');setTimeout(()=>root.classList.remove('qxclash'),200);try{window.FX&&FX.hitStop&&FX.hitStop((pf?120:70)*HS);window.FX&&FX.shakeK&&FX.shakeK(pf?18:10,pf?260:180)}catch(e){}o.onHit&&o.onHit();finish()};
  const missW=w=>{w.done=true;w.res='miss';o.onMiss&&o.onMiss();redFlash();w.g.remove();slScar(w.LN.map(L=>L.pts),SY,s,w.LN.length>2?.4:.95*(w.sh.w||1));try{o.onScar&&o.onScar()}catch(e){}let mk=false;if(!PR)for(const q of (w.sh.mk||[]))try{if(window.RIG&&RIG.mark&&RIG.mark(q[0],q[1]))mk=true}catch(e){}try{window.FX&&FX.shakeK&&(H0>W0?FX.shakeK(13,190):FX.shakeK(22,320))}catch(e){}finish()};
  const live=w=>!w.done&&now()>=w.t0-60;
  /* v78 COUNTER-SLASH (TUM): drag BACK along the predicted path, from the cyan end toward the foe. The two blades meet where our stroke and the foe's blade tip cross: within ±12% of the middle (the star) = PERFECT, anywhere else on the path = GOOD. The foe's tip reaching the cyan end = MISS */
  const PZ=.12,BT=(TOUCH?52:40)*s,proj=(L,q)=>{let bd=1e9,bv=0,bk=0;const P2=L.pts,NS=L.NS;for(let k=0;k<NS;k++){const a=P2[k],b=P2[k+1],dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?clamp(((q[0]-a[0])*dx+(q[1]-a[1])*dy)/L2,0,1):0,dd=Math.hypot(q[0]-a[0]-dx*t,q[1]-a[1]-dy*t);if(dd<bd){bd=dd;bv=(k+t)/NS;bk=k}}return{d:bd,v:bv,k:bk}};
  const tipU=w=>clamp((now()-w.t0)/D,0,1);
  const meet=w=>{if(w.done||!w.pvL||w.rev<26*s||now()-w.pvT>260)return false;const t=now()-w.t0;if(t<0)return false;const u=tipU(w);if(u<w.pv-.04)return false;const mp=Math.min(1,Math.max(u,w.pv)),L=w.pvL;if(w.sh.ltr&&w.rev<.55*(1-mp)*L.len)return false;/* a letter: you must have traced it back through its corners */const k=Math.min(L.NS-1,Math.floor(mp*L.NS)),a=L.pts[k],b=L.pts[k+1],f=mp*L.NS-k,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f;w.gold=Math.abs(mp-.5)<=PZ;cutW(w,{x,y,k,L},a[0]-b[0],a[1]-b[1]);return true};
  const ctrMove=(p,q)=>{for(const w of WV){if(w.done||now()<w.t0-PD)continue;let best=null;for(const L of w.LN){const r=proj(L,q);if(r.d<=BT&&(!best||r.d<best.d))best={...r,L}}if(!best){continue}
    if(w.pvL===best.L&&best.v<w.pv){const L=best.L,k=best.k,dx=L.pts[k][0]-L.pts[k+1][0],dy=L.pts[k][1]-L.pts[k+1][1],mx=q[0]-p[0],my=q[1]-p[1],c=(dx*mx+dy*my)/((Math.hypot(dx,dy)||1)*(Math.hypot(mx,my)||1));if(c>=.6)w.rev+=Math.hypot(mx,my)}
    w.pv=best.v;w.pvL=best.L;w.pvT=now();if(w.rev>0)for(const L of w.LN)if(L.pb)L.pb.setAttribute('stroke-dasharray',L===best.L?`0 ${(L.len*best.v).toFixed(1)} ${(L.len*(1-best.v)).toFixed(1)} ${L.len.toFixed(1)}`:`0 ${(L.len*2).toFixed(1)}`);meet(w)}};
  st.down=(x,y)=>{if(down&&down.rb){lastP=null;return}lastP=[x,y];LB.start(x,y)};st.up=()=>{lastP=null;LB.end();if(PR)for(const w of WV){w.rev=0;w.pvL=null;for(const L of w.LN)if(L.pb)L.pb.setAttribute('stroke-dasharray',`0 ${(L.len*2).toFixed(1)}`)}};
  st.move=(x,y)=>{if(down&&down.rb)return;if(down)LB.move(x,y);if(!down||fin)return;if(!lastP){lastP=[x,y];return}const p=lastP,q=[x,y];if(Math.hypot(q[0]-p[0],q[1]-p[1])<4)return;lastP=q;if(PR){ctrMove(p,q);return}for(const w of WV)if(live(w)){const H2=hitW(w,p,q);if(H2)cutW(w,H2,q[0]-p[0],q[1]-p[1])}};
  st.key=()=>{let b=null;for(const w of WV)if(live(w)&&(!b||w.t0<b.t0))b=w;if(b&&PR&&now()<b.t0)return;if(b&&PR)b.gold=Math.abs(tipU(b)-.5)<=PZ;if(b){ARM&&ARM.flick(b.m[0],b.m[1]);cutW(b,{x:b.m[0],y:b.m[1],k:9,L:b.LN[0]},1,-.6)}};st.swipe=null;
  st.tick=()=>{const t=now();
   for(const w of WV){if(w.done)continue;const tl=t-w.t0;
    if(w.gh){const pv=WV[w.i-1],on=tl<-PD&&pv&&!pv.done&&t>=pv.t0-PD;w.gh.setAttribute('opacity',on?1:0);if(tl>=-PD){w.gh.remove();w.gh=null}}
    if(PR&&tl<0){const pk=(tl+PD)/PD;if(pk<0)continue;if(!w.pv){w.pv=1;w.g.setAttribute('opacity',1);try{o.onPredict&&o.onPredict(w.i)}catch(e){}}for(const L of w.LN){L.pg.setAttribute('stroke-dashoffset',(L.len*(1-Math.min(1,pk/.55))).toFixed(1));L.pg.setAttribute('opacity',(pk<.55?.95:.95-(pk-.55)/.45*.7).toFixed(2));L.au.setAttribute('opacity',Math.min(.42,pk*.8).toFixed(2))}if(w.pl)w.pl.setAttribute('opacity',(pk<.7?1:1-(pk-.7)/.3).toFixed(2));continue}
    if(tl<0){const k=clamp(1-(-tl)/WN,0,1),pu=.5+.5*Math.sin(t/90);for(const L of w.LN)L.tl.setAttribute('opacity',(.55+.35*k*pu+.1).toFixed(2));continue}
    if(!w.act){w.act=true;w.g.classList.add('on');burst(w.O[0],w.O[1],SY.c);w.ring.setAttribute('opacity',1);w.sg.setAttribute('opacity',1)}
    const u=tl/D;if(u>=1){missW(w);continue}
    if(PR&&meet(w))continue;for(const L of w.LN){L.co.setAttribute('stroke-dashoffset',(L.len*(1-Math.min(1,PR?u:u*1.15))).toFixed(1));if(L.cm){const x=u*L.NS,k=Math.min(L.NS-1,Math.floor(x)),a=L.pts[k],b=L.pts[k+1],f=x-k;L.cm.setAttribute('transform',`translate(${(a[0]+(b[0]-a[0])*f).toFixed(1)},${(a[1]+(b[1]-a[1])*f).toFixed(1)})`);L.cm.setAttribute('opacity',1)}L.gl.setAttribute('opacity',(.2+.55*u).toFixed(2));L.tl.setAttribute('opacity',(1-u*.6).toFixed(2))}
    const e2=u*u;w.ring.setAttribute('r',((16+134*(1-e2))*s).toFixed(1));w.stp.setAttribute('transform',`rotate(${(t*.12).toFixed(1)}) scale(${((12+30*e2)*s*(w.gold?1.25:1)).toFixed(1)})`);for(const q of w.EM){const k=clamp((u-q.d)/(1-q.d),0,1),r=q.r*(1-k);q.e.setAttribute('cx',(w.O[0]+Math.cos(q.a)*r).toFixed(1));q.e.setAttribute('cy',(w.O[1]+Math.sin(q.a)*r).toFixed(1));q.e.setAttribute('opacity',k>0&&k<1?.9:0)}
    const gold=PR?Math.abs(u-.5)<=PZ:tl>=D-GLD;if(gold!==w.gold){w.gold=gold;w.g.classList.toggle('gold',gold);if(gold){burst(w.O[0],w.O[1],'#fff',true);burst(w.m[0],w.m[1],gd)}}}root.classList.toggle('qx-edge',WV.some(w=>w.act&&!w.done))};
 }
 else if(kind==='parry'&&o.wave){/* v73 WAVE PARRY: the foe swings and a slash wave flies at us. Drag across it before it lands = parried; wait until it turns gold = PERFECT. No gauge, no arrow, no early miss. */
  const LV=o.lv||0,TOUCH=matchMedia&&matchMedia('(pointer:coarse)').matches,B=WP&&WP.box||{l:0,t:0,r:W0,b:H0},pc='#ff3b5c',gd='#ffc533';
  const D=[1250,1050,900][LV]*slow,GLD=[340,270,210][LV]*slow*(o.wm||1),WN=(o.warn!=null?o.warn:[1000,850,700][LV])*slow,LD=WN+(o.hold||0),RG=!!o.ranged,n=o.n||(RG?[3,4,5]:[2,3,4])[LV],GAP=(RG?[340,300,260][LV]:[460,430,400][LV])*slow,LMX=RG?62:135,L0=RG?34:80,HS=n>1?.55:1,bw=B.r-B.l,mx=(B.l+B.r)/2,SZ=TOUCH?1.15:1,push=k=>{try{window.RIG&&RIG.push&&RIG.push(k)}catch(e){}};
  /* v73e flame slash: smooth leading edge, flame tongues trailing behind */const flame=tg=>{/* long thin crescent; the flame licks are swept back along the arc, not straight spikes */let d='M-100,0 Q0,-70 100,0';for(let k=1;k<=13;k++){const x=100-200*k/14,yb=-(1-(x/100)*(x/100))*18,v=.45+.55*((k*37)%10)/10,ed=1-Math.abs(x)/125;d+=k%2?` Q${(x+34).toFixed(1)},${(yb+tg*v*ed*.45).toFixed(1)} ${(x+46).toFixed(1)},${(yb+tg*v*ed).toFixed(1)}`:` Q${(x+30).toFixed(1)},${(yb+tg*.3*ed).toFixed(1)} ${x.toFixed(1)},${(yb+3).toFixed(1)}`}return d+' Z'},F1=flame(70),F2=flame(44),F3=flame(20);
  W=LD+(n-1)*GAP+D+200;root.classList.add('qx-wave');clearTimeout(fb);const fb2=setTimeout(()=>{push(0);LB.end();end('miss')},W+2500);push(0);
  const top=Math.max(B.t,0),bot=Math.min(B.b,H0);
  const WV=[];for(let i=0;i<n;i++){const sd=i%2?-1:1,ey=Math.min(H0-70*s,bot-80*s);let sx,sy,ex,qx,qy;
   if(RG&&WP){/* shots leave the muzzle, fan out a little, then come in at us */sx=cx;sy=cy;ex=clamp(mx+(Math.random()-.5)*bw*.5,B.l+70*s,B.r-70*s);qx=(sx+ex)/2+sd*(40+Math.random()*60)*s;qy=(sy+ey)/2-40*s;if(!WP.st&&WP.piv){const ax=cx-WP.piv.x,ay=cy-WP.piv.y,al=Math.hypot(ax,ay);if(al>20*s){const R=Math.min(200*s,Math.hypot(ex-sx,ey-sy)*.5);qx=clamp(sx+ax/al*R+sd*30*s,B.l+40*s,B.r-40*s);qy=clamp(sy+ay/al*R,top+40*s,bot-60*s)}}}
   else{/* slashes sweep down from the top of the scene, alternating sides, in a wide arc */sx=mx+sd*bw*(.13+Math.random()*.14);sy=top+Math.max(30*s,(bot-top)*.22);/* v75b: below the caption strip, so the warning marker is never hidden */ex=clamp(mx-sd*bw*(.04+Math.random()*.14),B.l+90*s,B.r-90*s);qx=clamp(mx+sd*bw*.42,B.l+30*s,B.r-30*s);qy=sy+(ey-sy)*.55}
   const gh=[0,1,2].map(k=>{const q=el('g',{class:'qxwave qxwv-gh'+(RG?' shot':''),opacity:0},G);RG?el('circle',{r:46,class:'qxwv-c'},q):el('path',{d:F1,class:'qxwv-c'},q);return q});
   const g=el('g',{class:'qxwave'+(RG?' shot':''),opacity:0},G);
   if(RG){el('circle',{r:74,class:'qxwv-g',filter:'url(#qxg)'},g);el('circle',{r:46,class:'qxwv-c'},g);el('circle',{r:20,fill:'#fff'},g);el('circle',{r:92,class:'qxwv-r'},g);for(const a of [0,90,180,270])el('line',{x1:78,y1:0,x2:108,y2:0,class:'qxwv-r',transform:`rotate(${a})`},g)}
   else{el('path',{d:F1,class:'qxwv-g',filter:'url(#qxg)'},g);el('path',{d:F1,class:'qxwv-c'},g);el('path',{d:F2,class:'qxwv-o',transform:'translate(0,-5) scale(.9)'},g);el('path',{d:F3,class:'qxwv-y',transform:'translate(0,-12) scale(.78)'},g);el('path',{d:'M-92,-4 Q0,-66 92,-4',fill:'none',stroke:'#fff','stroke-width':5,'stroke-linecap':'round'},g)}
   WV.push({i,g,gh,born:false,sx,sy,ex,ey,qx,qy,t0:LD+i*GAP,x:sx,y:sy,L:0,u:0,gold:false,done:false,res:null})}
  /* v75b WARNING PHASE (fairness): before the first wave flies, every incoming wave is announced where it will come from (pulsing red crescent at the top / orange charge at the muzzle) with a banner naming the attack and how many, so nothing ever hits without warning */
  for(const w of WV){const m=el('g',{class:'qxwarn'+(RG?' shot':''),transform:`translate(${w.sx},${w.sy})`},G);if(RG){el('circle',{r:30*s,class:'qxwn-c'},m);el('circle',{r:14*s,class:'qxwn-d'},m)}else{const hd=Math.atan2(w.qy-w.sy,w.qx-w.sx)*180/Math.PI;el('path',{d:F1,class:'qxwn-s',transform:`rotate(${hd+90+(w.i%2?-26:26)}) scale(${L0*s*SZ/100*1.15})`},m)}const tx=el('text',{class:'qxwn-n',y:RG?-38*s:-34*s,'text-anchor':'middle','font-size':22*s},m);tx.textContent=String(w.i+1);w.wm=m}
  {const bn=document.createElement('div');bn.className='qxwarnb'+(RG?' shot':'');bn.innerHTML=`<b>⚠ ${RG?TX('ศัตรูจะยิง'):TX('ศัตรูจะฟัน')} ×${n}</b><i>${TX('เตรียมปัด!')}</i>`;bn.style.top=Math.round(top+(bot-top)*.46)+'px';root.appendChild(bn);setTimeout(()=>bn.classList.add('go'),Math.max(0,WN-180));setTimeout(()=>bn.remove(),WN+400)}
  o.onWarn&&o.onWarn(WN);
  if(o.tut>1)root.classList.add('qx-tutc');hint(RG?(matchMedia('(pointer:coarse)').matches?TX('<b>แตะยิงสกัด</b>หรือลากฟันกระสุนพลังงาน · รอให้เป็น<b style="color:#ffc533">สีทอง</b> = PERFECT'):TX('<b>คลิกขวายิงสกัด</b>หรือคลิกซ้ายลากฟันกระสุนพลังงาน · รอให้เป็น<b style="color:#ffc533">สีทอง</b> = PERFECT')):TX('<b>ลากฟันผ่านคลื่นดาบ</b>ก่อนถึงตัว · รอให้เป็น<b style="color:#ffc533">สีทอง</b> = PERFECT'));
  if(o.tut){const w=WV[0],h=document.createElement('div');h.className='qxhand';root.appendChild(h);const u=.82,v=1-u,hx=v*v*w.sx+2*v*u*w.qx+u*u*w.ex,hy=v*v*w.sy+2*v*u*w.qy+u*u*w.ey,tc=w.t0+D*u,R=150*s;
   const mv=()=>{if(over||!h.isConnected)return;const t=now(),k=clamp((t-(tc-220*slow))/(440*slow),0,1);h.style.transform=`translate(${hx-R+2*R*k}px,${hy+R*.55-1.1*R*k}px)`;h.style.opacity=t<tc-500*slow||k>=1?.3:.95;requestAnimationFrame(mv)};requestAnimationFrame(mv);
   if(o.tut>1){const bx=document.createElement('div');bx.className='qxtut';bx.innerHTML=`<i>⏱ SLOW · ${TX('ท่าใหม่')}</i>`+(RG?(matchMedia('(pointer:coarse)').matches?TX('ศัตรูยิง<b style="color:#ff7a3c">กระสุนพลังงาน</b>มา · <b>แตะยิงสกัด</b> หรือลากฟันก็ได้'):TX('ศัตรูยิง<b style="color:#ff7a3c">กระสุนพลังงาน</b>มา · <b>คลิกขวายิงสกัด</b> หรือคลิกซ้ายลากฟันก็ได้')):TX('ศัตรูฟัน<b style="color:#ff3b5c">คลื่นดาบ</b>มา · <b>ลากฟันผ่านมัน</b>ก่อนถึงตัว'));bx.style.top=Math.max(8,B.t+8)+'px';root.appendChild(bx)}}
  const dseg=(c,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?clamp(((c[0]-a[0])*dx+(c[1]-a[1])*dy)/L2,0,1):0;return Math.hypot(c[0]-a[0]-dx*t,c[1]-a[1]-dy*t)};
  let lastP=null,fin=false;
  const finish=()=>{if(fin||!WV.every(w=>w.done))return;fin=true;setTimeout(LB.end,520);clearTimeout(fb2);push(0);const m=WV.filter(w=>w.res==='miss').length,pn=WV.filter(w=>w.res==='perfect').length;tally(n,m,pn);/* burst: a clean sweep with at least half PERFECT = perfect; letting more than a third through = hit */setTimeout(()=>end(m>n/3?'miss':!m&&pn>=n/2?'perfect':'good'),m>n/3?0:150)};
  const cutW=(w,sx,sy)=>{if(w.done)return;w.done=true;w.gh.forEach(q=>q.setAttribute('opacity',0));const pf=w.gold;w.res=pf?'perfect':'good';const l=Math.hypot(sx,sy)||1,ux=sx/l,uy=sy/l,c=pf?gd:'#7fd4ff',R=w.L*1.25;
   burst(w.x,w.y,c,true);streak(w.x-ux*R,w.y-uy*R,w.x+ux*R,w.y+uy*R,pf?'#fff3c4':'#bff6ff');for(let q=0;q<12;q++){const A=Math.random()*6.28,r=(40+Math.random()*80)*s;const sp=el('line',{x1:w.x,y1:w.y,x2:w.x+Math.cos(A)*r,y2:w.y+Math.sin(A)*r,stroke:q%2?gd:'#fff','stroke-width':3*s,'stroke-linecap':'round'},FXL);setTimeout(()=>sp.remove(),220)}
   blowPop(w.x,w.y-40*s,pf,w.i,n);/* the wave is knocked away along OUR cut */o.onParry&&o.onParry(pf);w.kx=ux;w.ky=uy;w.kt=now();w.g.classList.add('cut');root.classList.add('qxclash');setTimeout(()=>root.classList.remove('qxclash'),200);try{window.FX&&FX.hitStop&&FX.hitStop((pf?120:70)*HS);window.FX&&FX.shakeK&&FX.shakeK(pf?18:10,pf?260:180)}catch(e){}o.onHit&&o.onHit();finish()};
  st.down=(x,y)=>{const rb=down&&down.rb,lb=down&&down.lb;lastP=rb?null:[x,y];if(!rb)LB.start(x,y);if(RG&&!fin&&!lb)for(const w of WV)if(!w.done&&w.u>.04&&Math.hypot(x-w.x,y-w.y)<=Math.max(w.L*.85,(TOUCH?46:34)*s)){if(o.onShot)o.onShot(w.x,w.y);else streak(mx,Math.min(H0,B.b)-10*s,w.x,w.y,'#ffe08a');cutW(w,w.x-mx,w.y-B.b);break}};st.up=()=>{lastP=null;LB.end()};
  st.move=(x,y)=>{if(down&&down.rb)return;if(down)LB.move(x,y);if(!down||fin)return;if(!lastP){lastP=[x,y];return}const p=lastP,q=[x,y];if(Math.hypot(q[0]-p[0],q[1]-p[1])<4)return;lastP=q;for(const w of WV)if(!w.done&&w.u>.04&&dseg([w.x,w.y],p,q)<=w.L*.8)cutW(w,q[0]-p[0],q[1]-p[1])};
  st.key=()=>{let b=null;for(const w of WV)if(!w.done&&w.u>.04&&(!b||w.u>b.u))b=w;if(b){ARM&&ARM.flick(b.x,b.y);cutW(b,1,-.6)}};st.swipe=null;
  st.tick=()=>{const t=now();let pk=0;
   for(const w of WV){const tl=t-w.t0;if(w.wm){const k=clamp(1-(w.t0-t)/WN,0,1);if(tl>=0){w.wm.remove();w.wm=null}else w.wm.setAttribute('opacity',(.7+.3*k).toFixed(2))}if(tl<0)continue;if(tl<D*.6)pk=(w.i%2?-1:1)*clamp(tl/(260*slow),0,1);
    if(w.done){if(w.kt!=null){const k=(t-w.kt)/260;w.g.setAttribute('transform',`translate(${w.x+w.kx*k*260*s},${w.y+w.ky*k*260*s}) rotate(${w.rot+k*140}) scale(${w.L/100*(1+k*.4)})`);w.g.setAttribute('opacity',Math.max(0,1-k))}continue}
    const u=tl/D;if(u>=1){w.done=true;w.res='miss';o.onMiss&&o.onMiss();redFlash();w.g.setAttribute('opacity',0);w.gh.forEach(q=>q.setAttribute('opacity',0));burst(w.ex,w.ey,pc,true);finish();continue}
    const v=1-u,x=v*v*w.sx+2*v*u*w.qx+u*u*w.ex,y=v*v*w.sy+2*v*u*w.qy+u*u*w.ey;w.u=u;w.x=x;w.y=y;w.L=(L0+LMX*Math.pow(u,1.5))*s*SZ;const at=uu=>{const vv=1-uu;return[vv*vv*w.sx+2*vv*uu*w.qx+uu*uu*w.ex,vv*vv*w.sy+2*vv*uu*w.qy+uu*uu*w.ey]},hd=Math.atan2(2*v*(w.qy-w.sy)+2*u*(w.ey-w.qy),2*v*(w.qx-w.sx)+2*u*(w.ex-w.qx))*180/Math.PI;w.rot=RG?t*.25:hd+90+(w.i%2?-26:26);if(!w.born){w.born=true;if(RG){burst(w.sx,w.sy,'#ff7a3c');o.onFire&&o.onFire()}}
    w.gh.forEach((q,k)=>{const uu=u-(k+1)*.05;if(uu<=0||!RG){q.setAttribute('opacity',0);return}const P=at(uu);q.setAttribute('opacity',(.34-k*.1)*Math.min(1,u*8));q.setAttribute('transform',`translate(${P[0]},${P[1]}) rotate(${w.rot}) scale(${(L0+LMX*Math.pow(uu,1.5))*s*SZ/100})`)});
    const gold=tl>=D-GLD;if(gold!==w.gold){w.gold=gold;w.g.classList.toggle('gold',gold);if(gold)burst(x,y,gd)}
    w.g.setAttribute('opacity',Math.min(1,u*8));w.g.setAttribute('transform',`translate(${x},${y}) rotate(${w.rot}) scale(${w.L/100})`)}
   if(!fin)push(pk)};
 }
 else if(kind==='parry'&&WP&&o.blade){/* v72 BLADE PARRY (Soulslike): the strike sweeps along a visible arc from the weapon tip toward us; cut ACROSS the arc right where the blade head is. Band width = difficulty (+30% on touch) */
  const T0=(o.T||820)*slow,LD=o.lead||0,D=Math.max(520,T0*.9),HD=o.hold||0,tS=LD+Math.max(0,T0-D)+HD,tE=tS+D,GW=(o.gw||200)*slow,PW=(o.pw||95)*slow*(o.wm||1),TOUCH=matchMedia&&matchMedia('(pointer:coarse)').matches,BW=(o.bw||84)*s*(TOUCH?1.3:1),pc='#ff3b5c',gd='#ffd166';
  W=tE+GW+120;root.classList.add('qx-blade');clearTimeout(fb);setTimeout(()=>end('miss'),W+2500);
  // arc: weapon tip -> our side (bottom of the battle view), bulging sideways
  const B=WP.box||{l:0,t:0,r:W0,b:H0},Sx=cx,Sy=cy,Ex=clamp(Sx<(B.l+B.r)/2?Sx+(B.r-B.l)*.32:Sx-(B.r-B.l)*.32,B.l+60*s,B.r-60*s),Ey=Math.min(B.b-40*s,Math.max(Sy+200*s,(B.t+B.b)*.5+150*s)),side=Sx<(B.l+B.r)/2?-1:1,Qx=(Sx+Ex)/2+side*170*s,Qy=(Sy+Ey)/2-40*s;
  const N=48,AP=[];for(let k=0;k<=N;k++){const u=k/N,v=1-u;AP.push([v*v*Sx+2*v*u*Qx+u*u*Ex,v*v*Sy+2*v*u*Qy+u*u*Ey])}
  const ease=u=>u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;/* blade accelerates then settles like a real swing */
  const tAt=k=>tS+D*(function(){const g=k/N;let lo=0,hi=1;for(let i=0;i<20;i++){const m=(lo+hi)/2;if(ease(m)<g)lo=m;else hi=m}return lo})();const TK=AP.map((_,k)=>tAt(k));
  const d=`M${Sx},${Sy} Q${Qx},${Qy} ${Ex},${Ey}`;wglow(pc);
  el('path',{d,fill:'none',stroke:pc,'stroke-width':BW,'stroke-linecap':'round',opacity:.13},G);/* band = the cut zone; its width IS the difficulty */
  el('path',{d,fill:'none',stroke:pc,'stroke-width':BW,'stroke-linecap':'butt',opacity:.7,'stroke-dasharray':`1.5 ${7*s}`,class:'qxband2'},G);
  const edge=el('path',{d,fill:'none',stroke:'#fff','stroke-width':2.5*s,'stroke-linecap':'round',opacity:.5,'stroke-dasharray':`${8*s} ${10*s}`},G);
  const GL=glintAt(gd);
  const trailP=el('path',{d,fill:'none',stroke:'#fff','stroke-width':Math.min(BW*.3,18*s),'stroke-linecap':'round',opacity:0,filter:'url(#qxg)'},G),L=trailP.getTotalLength?trailP.getTotalLength():800;
  const head=el('g',{opacity:0,class:'qxhead'},G);el('circle',{r:Math.min(BW*.4,30*s),fill:pc,opacity:.6,filter:'url(#qxg)'},head);el('circle',{r:Math.min(BW*.16,12*s),fill:'#fff'},head);
  const cue=el('text',{x:Ex,y:Ey+BW*.5+26*s,'text-anchor':'middle','font-size':22*s,'font-weight':900,fill:'#fff',class:'qxcue'},G);cue.textContent=TX('รอ…');
  hint(TX('ดาบจะฟันมาตาม<b style="color:#ff3b5c">แนวแดง</b> · <b>ลากตัดขวางแนว</b>ตรงที่ดาบกำลังมาถึง'));
  if(o.tut){const k=Math.round(N*.62),a=AP[k],b=AP[k+1],tx=b[0]-a[0],ty=b[1]-a[1],l=Math.hypot(tx,ty)||1,nx=-ty/l,ny=tx/l,h=document.createElement('div');h.className='qxhand';root.appendChild(h);
   const R=BW*1.4,hx0=a[0]+nx*R,hy0=a[1]+ny*R,hx1=a[0]-nx*R,hy1=a[1]-ny*R,tc=TK[k];const mv=()=>{if(over||!h.isConnected)return;const t=now(),u=clamp((t-(tc-260*slow))/(520*slow),0,1);h.style.transform=`translate(${hx0+(hx1-hx0)*u}px,${hy0+(hy1-hy0)*u}px)`;h.style.opacity=t<tc-600*slow||u>=1?.35:.95;requestAnimationFrame(mv)};requestAnimationFrame(mv);
   if(o.tut>1){const bx=document.createElement('div');bx.className='qxtut';bx.innerHTML=`<i>⏱ SLOW · ${TX('ท่าใหม่')}</i>`+TX('ดาบฟันมาตาม<b style="color:#ff3b5c">แนวแดง</b> · ลากตัดขวางแนว<b>ตอนหัวดาบมาถึงจุดนั้น</b>');bx.style.top=Math.max(8,B.t+8)+'px';root.appendChild(bx)}}
  const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2,0,1):0;return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)};
  let warned=0,lastP=null,done=false;
  const judge=(k,sx,sy,kb)=>{if(done)return;const t=now(),dt=t-TK[k];if(dt<-GW){if(!o.strict&&!warned){warned=1;hint(TX('<b>เร็วไป!</b> รอดาบมาถึงจุดที่ลากก่อน'));lastP=null;return}done=true;end('miss');return}
   const a=AP[Math.max(0,k-1)],b=AP[Math.min(N,k+1)],bvx=b[0]-a[0],bvy=b[1]-a[1],bl=Math.hypot(bvx,bvy)||1,sl=Math.hypot(sx,sy)||1,dot=kb?-1:(bvx*sx+bvy*sy)/(bl*sl);
   const ok=Math.abs(dt)<=GW,pf=ok&&Math.abs(dt)<=PW&&dot<=.35;done=true;
   if(ok){const P=AP[k];burst(P[0],P[1],pf?gd:'#7fd4ff',true);streak(P[0]-sx/sl*120*s,P[1]-sy/sl*120*s,P[0]+sx/sl*120*s,P[1]+sy/sl*120*s,pf?gd:'#cfefff');for(let q=0;q<10;q++){const A=Math.random()*6.28,R=(40+Math.random()*70)*s;const sp=el('line',{x1:P[0],y1:P[1],x2:P[0]+Math.cos(A)*R,y2:P[1]+Math.sin(A)*R,stroke:q%2?gd:'#fff','stroke-width':3*s,'stroke-linecap':'round'},FXL);setTimeout(()=>sp.remove(),220)}
    root.classList.add('qxclash');try{window.FX&&FX.hitStop&&FX.hitStop(pf?120:70);window.FX&&FX.shakeK&&FX.shakeK(pf?18:10,pf?260:180)}catch(e){}o.onHit&&o.onHit()}
   setTimeout(()=>end(pf?'perfect':ok?'good':'miss'),ok?140:0)};
  st.down=(x,y)=>{lastP=[x,y]};
  st.move=(x,y)=>{if(!down||done)return;if(!lastP){lastP=[x,y];return}const p=lastP,q=[x,y];lastP=q;let bk=-1,bd=1e9;for(let k=0;k<=N;k++){const dd=dseg(AP[k],p,q);if(dd<bd){bd=dd;bk=k}}if(bd<=BW/2)judge(bk,q[0]-p[0],q[1]-p[1])};
  st.up=()=>{lastP=null};
  st.key=()=>{const t=now();let k=0;while(k<N&&TK[k]<t)k++;judge(k,0,0,true)};/* keyboard: Space/arrow = cut where the blade head is now (timing only) */
  st.tick=()=>{const t=now();const go=t>=tS-120;root.classList.toggle('qx-wait',!go);root.classList.toggle('qx-go',go);
   if(t>=tS&&t<=tE+GW){const u=clamp((t-tS)/D,0,1),g=ease(u),i=Math.min(N,Math.round(g*N)),P=AP[i];head.setAttribute('opacity',1);head.setAttribute('transform',`translate(${P[0]},${P[1]})`);trailP.setAttribute('opacity',.85);{const Lt=L*.22,a=L*g;trailP.setAttribute('stroke-dasharray',`0 ${Math.max(0,a-Lt)} ${Math.min(Lt,a)} ${L*2}`)};cue.textContent=TX('ตัด!')}
   else if(t<tS){cue.textContent=t>tS-260*slow?'!':TX('รอ…')}
   setGlint(GL,t>=tS-200*slow&&t<tS);if(t>tE+GW&&!done){done=true;end('miss')}};
 }
 else if(kind==='parry'){const dir=o.dir||'l',T0=(o.T||820)*slow,HD=o.hold||0,T=T0+HD,HA=T0*.55,prog=t=>t<HA?t:t<HA+HD?HA:t-HD,WM=o.wm||1,GW=220*slow*Math.min(1.3,WM),PW=100*slow*WM,LD=o.lead||0,nw=()=>now()-LD,TK=o.tick||0;let tks=0;W=T+GW+60+LD;if(LD)root.classList.add('qx-lead');if(o.echo){root.classList.add('qx-echo');const eb=document.createElement('div');eb.className='qxecho';eb.textContent='PARRY ×'+o.echo;root.appendChild(eb);burst(cx,cy,'#ffd166',1)}if(HD)root.classList.add('qx-feint');const pc='#ff4d6d',gd='#ffd166',K=98/T,RS=WP?92:150;root.classList.add('qx-wait');
  // v44: direction lives in its own badge BELOW the timing ring (no overlap): read the arrow first, then watch the ring
  let GL=null;if(WP){wglow(pc);const P=trailCue(dir,'#ff3b5c');if(o.tut)tutHand(P.x0,P.y0,P.x1,P.y1,TX('อาวุธ<b style="color:#ff3b5c">แดง</b> = ปัด · ปัดตามทิศเส้น ตอนปลายอาวุธ<b style="color:#ffd166">วิ้ง ✦</b>'))}else bigArrow(dir,gd);const TG=el('g',{class:'qxtg',opacity:LD?0:1},G);
  // v41: clear timing target: gold PERFECT band on the target ring, faint GOOD zone, center cue WAIT -> NOW
  el('circle',{cx,cy,r:(52+K*GW*.5)*s,fill:'none',stroke:'#fff','stroke-width':K*GW*s,opacity:.07},TG);
  el('circle',{cx,cy,r:52*s,fill:'none',stroke:gd,'stroke-width':Math.max(10,2*K*PW*s),opacity:.38,class:'qxband'},TG);
  const ring=el('circle',{cx,cy,r:RS*s,fill:'none',stroke:pc,'stroke-width':8,filter:'url(#qxg)'},TG);el('circle',{cx,cy,r:52*s,fill:'none',stroke:'#fff','stroke-width':3,opacity:.9},TG);
  const cue=el('text',{x:cx,y:cy+9*s,'text-anchor':'middle','font-size':26*s,'font-weight':900,fill:'#fff',class:'qxcue'},TG);cue.textContent=TX('รอ…');if(WP){GL=glintAt(gd);cue.setAttribute('y',cy+(RS+34)*s)}
  const H1=()=>hint(WP?(o.ranged?TX('กระสุนมา! '):TX('ศัตรูฟันมา! '))+TX('<b>ปัดตามเส้นแดง</b> ตอนปลายอาวุธ<b style="color:#ffd166">วิ้ง ✦</b>'):(o.ranged?TX('กระสุนมา! '):TX('ศัตรูฟันมา! '))+TX('รอวงแดงหดเข้า<b style="color:#ffd166">วงทอง</b> แล้ว<b>ปัดตามลูกศร</b> · ทันพอดี = PERFECT'));H1();let warned=0;
  const early=()=>{if(!warned){warned=1;hint(WP?TX('<b>เร็วไป! รอก่อน</b> ให้ปลายอาวุธวิ้งแล้วค่อยปัด'):TX('<b>เร็วไป! รอก่อน</b> ให้วงแดงเข้าวงทองแล้วค่อยปัด'))}};
  st.swipe=(vx,vy,x0,y0,x1,y1,kb)=>{const t=nw(),c=cosTo(dir,vx,vy,kb),dt=Math.abs(t-T);if(t<T-GW){early();return}const ok=dt<=GW;if(ok){katana(dir,dt<=PW?'#ffd166':'#7fd4ff');o.onHit&&o.onHit()}end(grade(ok,dt<=PW&&c>=.5))};
  st.up=()=>{if(moved||over)return;const t=nw();if(t<T-GW){early();return}end(Math.abs(t-T)<=GW?'good':'miss')};
  st.key=()=>st.swipe(DIRS[dir][0],DIRS[dir][1],0,0,0,0,true);
  st.tick=()=>{const t=nw();if(LD&&t<0){hint(WP?TX('ดูเส้นแดงไว้! <b>ปัดไปทางนี้</b> ตอนปลายอาวุธวิ้ง'):TX('ดูลูกศรไว้! <b>ปัดไปทางนี้</b> เมื่อวงแดงเข้าวงทอง'));return}if(LD&&TG.getAttribute('opacity')!=='1'){TG.setAttribute('opacity',1);root.classList.remove('qx-lead');H1()}if(TK){while(tks<2&&t>=T-TK*(2-tks)){tks++;o.onTick&&o.onTick(tks)}}const dt=Math.abs(t-T),go=t>=T-GW,pf=dt<=PW;const u=clamp(prog(t)/T0,0,1.3),rf=o.br&&!HD?(u<.4?1-.55*(u/.4):u<.65?.45+.6*((u-.4)/.25):1.05*(1-(u-.65)/.35)):1-u;ring.setAttribute('r',Math.max(30,52+(RS-52)*rf)*s);ring.setAttribute('stroke',go?gd:pc);
   root.classList.toggle('qx-wait',!go);root.classList.toggle('qx-go',go);root.classList.toggle('qx-pf',pf);setGlint(GL,pf);cue.textContent=pf?'NOW!':go?TX('ได้!'):HD&&t>=HA&&t<HA+HD?TX('หลอก!'):o.br&&prog(t)/T0>=.4&&prog(t)/T0<.65?TX('ขยาย!'):TX('รอ…');if(t>T+GW)end('miss')};
 }
 else if(kind==='shoot'){// missiles fly at the player: tap each to shoot it down before it lands
  const n=o.n||3,T=(o.T||1700)*slow,gap=(o.gap||380)*slow,R0=Math.min(W0,H0)*.5,HR=Math.max(40,52*s),ms=[];let h=0,lost=0,done=0;W=T+gap*n+400;clearTimeout(fb);setTimeout(()=>end('miss'),W+3000);
  {const bt=el('text',{x:cx,y:cy+10*s,'text-anchor':'middle','font-size':30*s,opacity:.55},G);bt.textContent='🛡'}// v50: no tap-circle in the middle (players tapped it); only a small 'our team' marker
  hint(TX('มิสไซล์พุ่งมา! <b>แตะที่ตัวมิสไซล์</b>ทีละลูก ให้หมดก่อนถึงตัวเรา'));if(o.tut>1){const b=document.createElement('div');b.className='qxtut';b.innerHTML=`<i>${TX('ท่าใหม่')}</i>`+TX('เป้า<b style="color:#ffd166">เหลือง</b> = แตะยิงสกัด · แตะที่ตัวมิสไซล์ก่อนถึงตัวเรา');b.style.top=Math.min(H0-110,cy+150*s)+'px';root.appendChild(b)}
  for(let i=0;i<n;i++){const a=-Math.PI*(.12+.76*Math.random()),sx=cx+Math.cos(a)*R0*1.25,sy=cy+Math.sin(a)*R0;const g=el('g',{class:'qxmsl'},G);
   const tr=el('line',{x1:sx,y1:sy,x2:sx,y2:sy,stroke:'rgba(190,190,200,.45)','stroke-width':16*s,'stroke-linecap':'round'},g);// v53 smoke trail
   const tr2=el('line',{x1:sx,y1:sy,x2:sx,y2:sy,stroke:'#ff8a2a','stroke-width':5*s,'stroke-linecap':'round',opacity:.8,filter:'url(#qxg)'},g);
   const tg=el('circle',{cx:sx,cy:sy,r:HR*.8,fill:'rgba(255,209,102,.16)',stroke:'#ffd166',/* v70 colour code: yellow = tap to shoot */'stroke-width':3,'stroke-dasharray':`${10*s} ${6*s}`,class:'qxlock'},g);// v50: solid target that moves WITH the missile = tap here
   const hd=el('g',{},g),k=s;// v53: a real missile (body, warhead, fins, exhaust flame) instead of an arrowhead
   const fl=el('g',{class:'qxflame'},hd);el('polygon',{points:`${-30*k},${-6*k} ${-62*k},0 ${-30*k},${6*k}`,fill:'#ff6a1a',filter:'url(#qxg)'},fl);el('polygon',{points:`${-30*k},${-3.5*k} ${-46*k},0 ${-30*k},${3.5*k}`,fill:'#fff3a8'},fl);
   for(const sg of [-1,1])el('polygon',{points:`${-28*k},${sg*7*k} ${-40*k},${sg*19*k} ${-18*k},${sg*7*k}`,fill:'#c8102e',stroke:'#2a0008','stroke-width':1.5},hd);
   el('rect',{x:-31*k,y:-7.5*k,width:50*k,height:15*k,rx:4*k,fill:'#4b525f',stroke:'#14161c','stroke-width':2},hd);
   el('rect',{x:-31*k,y:-7.5*k,width:50*k,height:5*k,rx:3*k,fill:'#8a93a3',opacity:.6},hd);
   el('rect',{x:-6*k,y:-7.5*k,width:8*k,height:15*k,fill:'#ffd400'},hd);el('rect',{x:-3*k,y:-7.5*k,width:2.5*k,height:15*k,fill:'#111'},hd);
   el('path',{d:`M${19*k},${-7.5*k} Q${38*k},${-5*k} ${42*k},0 Q${38*k},${5*k} ${19*k},${7.5*k} Z`,fill:'#e0142f',stroke:'#2a0008','stroke-width':2},hd);
   el('circle',{cx:30*k,cy:-2*k,r:2.2*k,fill:'#fff',class:'qxblink'},hd);
   ms.push({t0:i*gap,sx,sy,g,tr,tr2,tg,hd,x:sx,y:sy,dead:0})}
  // v53: big explosion when a missile is shot down (fireball + shockwave + debris)
  const boom=(x,y)=>{const B=el('g',{},FXL),fb=el('circle',{cx:x,cy:y,r:10,fill:'#fff6c0',filter:'url(#qxg)'},B),f2=el('circle',{cx:x,cy:y,r:8,fill:'#ff7a1a',opacity:.9},B),sw=el('circle',{cx:x,cy:y,r:10,fill:'none',stroke:'#fff','stroke-width':6},B),db=[];
   for(let q=0;q<10;q++){const a=q/10*Math.PI*2+Math.random()*.5;db.push([a,el('line',{x1:x,y1:y,x2:x,y2:y,stroke:q%2?'#ffd166':'#ff4d1a','stroke-width':4*s,'stroke-linecap':'round'},B)])}
   let k2=0;const an=()=>{k2+=1/24;const e=1-Math.pow(1-Math.min(1,k2),3);fb.setAttribute('r',10+70*s*e);fb.setAttribute('opacity',Math.max(0,1-k2*1.6));f2.setAttribute('r',8+90*s*e);f2.setAttribute('opacity',Math.max(0,.9-k2));sw.setAttribute('r',10+150*s*e);sw.setAttribute('opacity',Math.max(0,1-k2));sw.setAttribute('stroke-width',Math.max(.5,6*(1-k2)));
    for(const [a,l] of db){l.setAttribute('x1',x+Math.cos(a)*90*s*e);l.setAttribute('y1',y+Math.sin(a)*90*s*e);l.setAttribute('x2',x+Math.cos(a)*(90*s*e+18*s*(1-k2)));l.setAttribute('y2',y+Math.sin(a)*(90*s*e+18*s*(1-k2)))}
    if(k2<1)requestAnimationFrame(an);else B.remove()};requestAnimationFrame(an);root.classList.add('qxboom');setTimeout(()=>root.classList.remove('qxboom'),260)};
  const fin=()=>{if(done<n)return;setTimeout(LB.end,520);o.onCount&&o.onCount(h);end(h>=n?'perfect':h>=Math.ceil(n/2)?'good':'miss')};
  const kill=(m,cut)=>{if(cut&&o.onParry)o.onParry(true);m.dead=1;done++;h++;boom(m.x,m.y);burst(m.x,m.y,'#ffd166',true);if(cut){}else if(o.onShot)o.onShot(m.x,m.y);else streak(cx,cy+40*s,m.x,m.y,'#3de0ff');m.g.remove();o.onHit&&o.onHit();fin()};
  st.down=(x,y)=>{let best=null,bd=1e9;for(const m of ms){if(m.dead||now()<m.t0)continue;const d=Math.hypot(m.x-x,m.y-y);if(d<HR*1.8&&d<bd){bd=d;best=m}}if(best)kill(best)};
  if(o.wave){/* v73c: missiles can also be cut down with the light blade */root.classList.add('qx-wave');hint((matchMedia('(pointer:coarse)').matches?TX('มิสไซล์พุ่งมา! <b>แตะยิง</b>หรือ<b>ลากฟัน</b>ให้หมดก่อนถึงตัวเรา'):TX('มิสไซล์พุ่งมา! <b>คลิกขวายิง</b>หรือ<b>คลิกซ้ายลากฟัน</b>ให้หมดก่อนถึงตัวเรา')));let lp=null;const d0=st.down,ds=(c,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy,t=L2?clamp(((c[0]-a[0])*dx+(c[1]-a[1])*dy)/L2,0,1):0;return Math.hypot(c[0]-a[0]-dx*t,c[1]-a[1]-dy*t)};
   st.down=(x,y)=>{const rb=down&&down.rb,lb=down&&down.lb;if(!rb){LB.start(x,y);lp=[x,y]}if(!lb)d0(x,y)};st.up=()=>{lp=null;LB.end()};
   st.move=(x,y)=>{if(!down||down.rb)return;LB.move(x,y);if(!lp){lp=[x,y];return}const a=lp,b=[x,y];if(Math.hypot(b[0]-a[0],b[1]-a[1])<4)return;lp=b;for(const m of ms){if(m.dead||now()<m.t0)continue;if(ds([m.x,m.y],a,b)<=HR*1.1){const l=Math.hypot(b[0]-a[0],b[1]-a[1]),ux=(b[0]-a[0])/l,uy=(b[1]-a[1])/l;streak(m.x-ux*90*s,m.y-uy*90*s,m.x+ux*90*s,m.y+uy*90*s,'#bff6ff');kill(m,true)}}}}
  st.key=()=>{let best=null,bp=-1;for(const m of ms){if(m.dead||now()<m.t0)continue;const p=(now()-m.t0)/T;if(p>bp){bp=p;best=m}}if(best){if(o.wave&&ARM)ARM.flick(best.x,best.y);kill(best)}};
  st.tick=()=>{const t=now();for(const m of ms){if(m.dead)continue;const p=(t-m.t0)/T;if(p<0){m.g.setAttribute('opacity',0);continue}m.g.setAttribute('opacity',1);
    const e=p*p*(.6+.4*p),wob=Math.sin(p*9+m.t0)*30*s*(1-p),dx=cx-m.sx,dy=cy-m.sy,L=Math.hypot(dx,dy);m.x=m.sx+dx*e-dy/L*wob;m.y=m.sy+dy*e+dx/L*wob;
    const ang=Math.atan2(dy,dx)*180/Math.PI;m.hd.setAttribute('transform',`translate(${m.x},${m.y}) rotate(${ang}) scale(${1+p*.8})`);m.tg.setAttribute('cx',m.x);m.tg.setAttribute('cy',m.y);m.tg.setAttribute('r',HR*(.8+p*.4));
    m.tr.setAttribute('x1',m.x-dx/L*140*s);m.tr.setAttribute('y1',m.y-dy/L*140*s);m.tr.setAttribute('x2',m.x-dx/L*30*s);m.tr.setAttribute('y2',m.y-dy/L*30*s);m.tr2.setAttribute('x1',m.x-dx/L*80*s);m.tr2.setAttribute('y1',m.y-dy/L*80*s);m.tr2.setAttribute('x2',m.x-dx/L*30*s);m.tr2.setAttribute('y2',m.y-dy/L*30*s);
    if(p>=1){m.dead=1;done++;lost++;if(o.wave){o.onMiss&&o.onMiss();redFlash()}burst(cx,cy,'#ff2448',true);m.g.remove();root.classList.add('qxhurt');setTimeout(()=>root.classList.remove('qxhurt'),220);fin()}}
   setTime(t/W)};
 }
 else if(kind==='dodge'&&o.wave){/* v73d LANE DODGE: the half of the view the attack will sweep lights up green and fills. Swipe to the other side before it is full = dodged; wait for gold = PERFECT. Same rule as the wave parry: you can only fail by being hit. */
  const LV=o.lv||0,n=o.n||1,B=WP&&WP.box||{l:0,t:0,r:W0,b:H0},D=[1300,1100,950][LV]*slow,GLD=[340,270,210][LV]*slow,gc='#ff2a55'/* v78: the hit zone is red (HUD rule: red = enemy/danger) */,gd='#ffc533',sc='#7ff3ff',SET=LV?['l','r','u','d']:['l','r'],OPP={l:'r',r:'l',u:'d',d:'u'};
  const bx=B.l,by=Math.max(B.t,0),bw=B.r-B.l,bh=Math.min(B.b,H0)-by;let i=0,h=0,pf=0,ts=0,cur=null,wait=1,last=null;W=(D+520)*n+400;clearTimeout(fb);setTimeout(()=>end('miss'),W+3000);root.classList.add('qx-lane');let DGN=0;try{DGN=+(localStorage.getItem('ddr3-dgn')||0);localStorage.setItem('ddr3-dgn',DGN+1)}catch(e){}/* v83 (TUM): the 'swipe = dodge' words on the sign only for the first 2 dodges per save; arrows after that */
  {const pt=el('pattern',{id:'qxhz',width:36*s,height:36*s,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},defs);el('rect',{x:0,y:0,width:16*s,height:36*s,fill:'#fff'},pt)}
  const slide=dir=>{try{const sl=document.getElementById('slot');if(!sl)return;const v=DIRS[dir];sl.style.transition='transform .11s ease-out';sl.style.transform=`translate(${-v[0]*7}%,${-v[1]*5}%)`;setTimeout(()=>{sl.style.transition='transform .28s ease-in-out';sl.style.transform=''},300)}catch(e){}};/* the view shifts the way WE moved */
  const show=()=>{G.innerHTML='';let dz=SET[Math.floor(Math.random()*SET.length)];if(n>1&&dz===last)dz=SET[(SET.indexOf(dz)+1)%SET.length];last=dz;const safe=OPP[dz],hz=dz==='l'||dz==='r';
   const R=dz==='l'?{x:bx,y:by,w:bw/2,h:bh}:dz==='r'?{x:bx+bw/2,y:by,w:bw/2,h:bh}:dz==='u'?{x:bx,y:by,w:bw,h:bh/2}:{x:bx,y:by+bh/2,w:bw,h:bh/2};root.dataset.dir=safe;
   el('rect',{x:R.x,y:R.y,width:R.w,height:R.h,fill:gc,opacity:.13},G);el('rect',{x:R.x,y:R.y,width:R.w,height:R.h,fill:'url(#qxhz)',opacity:.1},G);
   const fill=el('rect',{x:R.x,y:R.y,width:hz?R.w:0,height:hz?0:R.h,fill:gc,opacity:.34,class:'qxlz-f'},G),brd=el('rect',{x:R.x+3,y:R.y+3,width:R.w-6,height:R.h-6,fill:'none',stroke:gc,'stroke-width':6*s,class:'qxlz-b',filter:'url(#qxg)'},G);let hzv=null;if(o.el!==0)try{hzv=mkHaz(G,o.el,R,hz,s,defs);fill.setAttribute('opacity',0);G.appendChild(brd)}catch(e){hzv=null}
   const v=DIRS[safe],ax=bx+bw/2+v[0]*bw*.25,ay=by+bh/2+v[1]*bh*.25;/* v78 (TUM): a transparent hologram sign with thick arrows on the safe side; cyan, flashing gold at the PERFECT moment */
   const hs=document.createElement('div');hs.className='qxholo';const hw2=150*s+8,hh2=65*s+8;hs.style.left=clamp(ax,bx+hw2,bx+bw-hw2)+'px';hs.style.top=clamp(ay,by+hh2,by+bh-hh2)+'px';hs.style.setProperty('--hs',s);hs.innerHTML=`<div class="qxholo-c" style="transform:rotate(${{r:0,d:90,l:180,u:-90}[safe]}deg)"><i></i><i></i><i></i></div>${DGN<2||o.tut?`<b>${TX({r:'ปัดขวา = หลบ',l:'ปัดซ้าย = หลบ',u:'ปัดขึ้น = หลบ',d:'ปัดลง = หลบ'}[safe])}</b>`:''}`;root.appendChild(hs);
   const cue=el('text',{x:R.x+R.w/2,y:R.y+R.h/2+12*s,'text-anchor':'middle','font-size':40*s,'font-weight':900,fill:'#fff',stroke:'#04121f','stroke-width':6*s,'paint-order':'stroke',class:'qxcue'},G);cue.textContent='⚠';var mcS=W0<H0&&W0<600?40:64,mcG=mkMC(G,R.x+R.w/2,Math.min(R.y+R.h-mcS*.4,R.y+R.h/2+mcS*1.6),mcS);
   if(n>1)for(let k=0;k<n;k++)el('circle',{cx:bx+bw/2+(k-(n-1)/2)*30*s,cy:by+30*s,r:(k===i?12:8)*s,class:'qxq',fill:k<h?gc:'none',stroke:gc,'stroke-width':3},G);
   hint(`${TX('<b>ปัดหนีตามป้าย</b>ก่อนแถบแดงเต็ม · <b style="color:#ffc533">ทอง</b>=PERFECT')}${n>1?` ${i+1}/${n}`:''}`);
   if(o.tut&&!i){tutHand(ax-v[0]*90*s,ay-v[1]*90*s,ax+v[0]*70*s,ay+v[1]*70*s,TX('พื้นที่<b style="color:#ff2a55">แดง</b> = ป้องไม่ได้ · <b>ปัดหนีไปอีกฝั่ง</b>ก่อนแถบเต็ม'));const tb=root.querySelector('.qxtut');if(tb)tb.style.top=Math.max(8,by+bh-(H0>W0?150:120)*s)+'px';if(o.tut>1)root.classList.add('qx-tutc')}
   cur={dz,safe,R,fill,brd,hz,gold:false,ax,ay,hs,mcG,mcS,hzv};ts=now();wait=0};
  /* v78 (TUM): a clean dodge drops into a short BULLET TIME, like the films: the battle view slows to 25% for ~0.45 s, washes out green, letterbox bars, time ripples from where we slipped past; then snaps back with a whoosh. Off with ?bt=0 */
  const bulletTime=(x,y,perf)=>{if(o.bt===0)return;try{const BT=450;window.FX&&FX.slowMo&&FX.slowMo(BT,.25);document.body.classList.add('bt-on');if(perf)document.body.classList.add('bt-pf');const v=document.createElement('div');v.className='qxbt';const sb=(window.FX&&FX.stageBox&&FX.stageBox())||{t:0};v.innerHTML=`<i class="lb t"></i><i class="lb b"></i><span style="top:${Math.round(sb.t+8)}px">◉ BULLET TIME</span>`+[0,1,2].map(k=>`<em style="left:${x}px;top:${y}px;animation-delay:${k*110}ms"></em>`).join('');document.body.appendChild(v);o.onBT&&o.onBT(perf);
   setTimeout(()=>{document.body.classList.remove('bt-on','bt-pf');v.classList.add('out');try{o.onBTend&&o.onBTend()}catch(e){}setTimeout(()=>v.remove(),260)},BT)}catch(e){}};
  const resolve=(ok,perf)=>{wait=1;const c=cur;try{c.hzv&&c.hzv.finish()}catch(e){}try{const v=DIRS[c.safe];mcJump(c.mcG,v[0],v[1],ok,c.mcS)}catch(e){}if(ok)try{o.onJump&&o.onJump(perf)}catch(e){}/* v84 (TUM): 8-bit jump SFX the moment the swipe/flick dodges */if(ok){h++;if(perf)pf++;slide(c.safe);c.fill.setAttribute(c.hz?'height':'width',c.hz?c.R.h:c.R.w);c.fill.setAttribute('fill','#eafff3');c.fill.setAttribute('opacity',.85);c.fill.classList.add('pass');burst(c.ax,c.ay,perf?gd:sc,true);const v=DIRS[c.safe];streak(c.ax-v[0]*150*s,c.ay-v[1]*150*s,c.ax+v[0]*110*s,c.ay+v[1]*110*s,perf?gd:sc);c.hs.classList.add('ok');try{window.FX&&FX.hitStop&&perf&&FX.hitStop(70)}catch(e){}bulletTime(c.ax,c.ay,perf);o.onHit&&o.onHit(i)}
   else{c.hs.remove();c.fill.setAttribute('fill','#ff2448');c.fill.setAttribute(c.hz?'height':'width',c.hz?c.R.h:c.R.w);c.fill.setAttribute('opacity',.6);root.classList.add('qxhurt');setTimeout(()=>root.classList.remove('qxhurt'),220);try{window.FX&&FX.shakeK&&FX.shakeK(14,220)}catch(e){}}
   setTimeout(()=>c.hs.remove(),ok?380:0);i++;if(i>=n){o.onCount&&o.onCount(h,pf);setTimeout(()=>end(h>=n?(pf>=n?'perfect':'good'):h>=Math.ceil(n/2)&&n>1?'good':'miss'),ok?160:0)}else setTimeout(()=>{if(!over)show()},420)};
  st.swipe=(vx,vy,x0,y0,x1,y1,kb)=>{if(wait)return;const c=cosTo(cur.safe,vx,vy,kb);if(c<.5){if(!LV){hint(TX('<b>อีกทาง!</b> ปัดหนีออกจากพื้นที่เขียว'));return}resolve(false);return}resolve(true,now()-ts>=D-GLD)};
  st.key=()=>{if(!LV&&!wait)resolve(true,now()-ts>=D-GLD)};/* Normal: Space also dodges (timing only) */
  st.tick=()=>{if(wait||!cur)return;const t=now()-ts,u=clamp(t/D,0,1),c=cur;c.fill.setAttribute(c.hz?'height':'width',(c.hz?c.R.h:c.R.w)*u);const g=t>=D-GLD;c.hzv&&c.hzv.set(u,g);if(g!==c.gold){c.gold=g;c.brd.setAttribute('stroke',g?gd:gc);c.fill.setAttribute('fill',g?gd:gc);root.classList.toggle('qx-pf',g);c.hs.classList.toggle('gold',g);if(g)burst(c.ax,c.ay,gd)}if(t>=D)resolve(false)};show();
 }
 else if(kind==='dodge'){const n=o.n||1,T=(o.T||760)*slow,GW=(o.GW||210)*slow,PW=(o.PW||95)*slow,gc='#7dffb0',rc='#ff2448',DG=['l','r','u'];let i=0,h=0,pf=0,ts=0,ring=null;const RD=WP?110:230;W=(T+GW+260)*n;clearTimeout(fb);setTimeout(()=>end('miss'),W+3000);
  const show=()=>{G.innerHTML='';st.wait=0;const dir=DG[Math.floor(Math.random()*3)];st.dir=dir;root.dataset.dir=dir;const v=DIRS[dir];
   if(!WP)el('rect',{x:dir==='u'?0:dir==='l'?cx:0,y:dir==='u'?cy:0,width:dir==='u'?W0:dir==='l'?W0-cx:cx,height:dir==='u'?H0-cy:H0,fill:'rgba(255,36,72,.16)',class:'qxdz'},G);
   let CH=null;if(WP){wglow(gc);CH=chevrons(dir,gc)}else if(split)bigArrow(dir,gc);else arrow(dir,90,gc);el('circle',{cx,cy,r:48*s,fill:'none',stroke:'#ffd166','stroke-width':Math.max(10,2*182/T*PW*s),opacity:.38,class:'qxband'},G);ring=el('circle',{cx,cy,r:RD*s,fill:'none',stroke:rc,'stroke-width':10,filter:'url(#qxg)'},G);el('circle',{cx,cy,r:48*s,fill:'none',stroke:'#fff','stroke-width':3},G);if(WP){st.gl=glintAt(gc);if(o.tut&&!i)tutHand(cx,cy,CH.x,CH.y,TX('อาวุธ<b style="color:#7dffb0">เขียว</b> = ป้องไม่ได้ · ปัดหลบตามลูกศรเขียว ตอนปลายอาวุธ<b style="color:#ffd166">วิ้ง ✦</b>'))}st.cue=el('text',{x:cx,y:WP?cy+(RD+30)*s:cy+9*s,'text-anchor':'middle','font-size':24*s,'font-weight':900,fill:'#fff',class:'qxcue'},G);root.classList.add('qx-wait');
   G.querySelectorAll('.qxq').forEach(e=>e.remove());if(n>1)for(let k=0;k<n;k++)el('circle',{cx:cx+(k-(n-1)/2)*30*s,cy:cy+160*s,r:(k===i?12:8)*s,class:'qxq',fill:k<h?gc:'none',stroke:gc,'stroke-width':3},G);
   hint(`${WP?TX('บล็อกไม่ได้! <b>ปัดหลบตามลูกศรเขียว</b> ตอนปลายอาวุธ<b style="color:#ffd166">วิ้ง ✦</b>'):TX('บล็อกไม่ได้! รอวงแดงเข้า<b style="color:#ffd166">วงทอง</b> แล้ว<b>ปัดหลบตามลูกศรสีเขียว</b>')}${n>1?` ${i+1}/${n}`:''}`);ts=now()};
  const next=(ok,perf)=>{st.wait=1;if(ok){h++;if(perf)pf++;const v=DIRS[st.dir];streak(cx,cy,cx+v[0]*190*s,cy+v[1]*190*s,gc);burst(cx+v[0]*120*s,cy+v[1]*120*s,perf?'#ffd166':gc,perf);o.onHit&&o.onHit(i)}else{burst(cx,cy,rc,true);root.classList.add('qxhurt');setTimeout(()=>root.classList.remove('qxhurt'),220)}
   i++;if(i>=n){o.onCount&&o.onCount(h,pf);end(h>=n?(pf>=n?'perfect':'good'):'miss')}else setTimeout(()=>{if(!over)show()},260)};
  st.swipe=(vx,vy,x0,y0,x1,y1,kb)=>{if(st.wait)return;const t=now()-ts,c=cosTo(st.dir,vx,vy,kb),dt=Math.abs(t-T);if(t<T-GW){hint(TX('<b>เร็วไป!</b> ศัตรูตามทัน'));next(false);return}next(c>=.6&&dt<=GW,c>=.6&&dt<=PW)};
  st.key=()=>st.swipe(DIRS[st.dir][0],DIRS[st.dir][1],0,0,0,0,true);
  st.tick=()=>{if(st.wait||!ring)return;const t=now()-ts;ring.setAttribute('r',Math.max(30,48+(RD-48)*(1-t/T))*s);setGlint(st.gl,Math.abs(t-T)<=PW);const go=t>=T-GW,pf=Math.abs(t-T)<=PW;ring.setAttribute('stroke',go?gc:rc);root.classList.toggle('qx-wait',!go);root.classList.toggle('qx-go',go);root.classList.toggle('qx-pf',pf);if(st.cue)st.cue.textContent=pf?TX('หลบ!'):go?TX('ได้!'):TX('รอ…');if(t>T+GW)next(false)};show();
 }
 else if(kind==='sigil'){// v41 boss special, v20261202m: big 4-point STAR nodes (Weakpoint-Constellation look) in a screen zone (corners/center), wide hit area, swept-segment hit test
  const n=o.n||3,per=(o.per||2600)*slow,rc='#ff2448',gd='#ffd166',cy0='#7fe9ff';let i=0,h=0,pf=0,ts=0,sg=null,gi=null,lz=-1,lp=null;W=per*n;clearTimeout(fb);setTimeout(()=>end('miss'),W+4000);
  const GLY={V:[[[-.6,-.55],[0,.6],[.6,-.55]]],'Λ':[[[-.6,.55],[0,-.6],[.6,.55]]],Z:[[[-.58,-.55],[.58,-.55],[-.58,.55],[.58,.55]]],N:[[[-.55,.58],[-.55,-.58],[.55,.58],[.55,-.58]]],X:[[[-.55,-.55],[.55,.55]],[[.55,-.55],[-.55,.55]]]};
  const pool=o.glyphs||Object.keys(GLY),R=Math.round(clamp(Math.min(W0*.2,H0*.22),105,210)),K=R*1.3,rr=Math.round(clamp(R*.42,46,72)),RR=R*1.05+rr*.7,TK=18,CC=2*Math.PI*RR;
  const ZN=[[.27,.36],[.73,.36],[.27,.7],[.73,.7],[.5,.53]];
  placeLbl();
  const star=(x,y,ro,ri)=>Array.from({length:8},(_,k)=>{const a=-Math.PI/2+k*Math.PI/4,r=k%2?ri:ro;return(x+Math.cos(a)*r).toFixed(1)+','+(y+Math.sin(a)*r).toFixed(1)}).join(' ');
  const qd=()=>{G.querySelectorAll('.qxq').forEach(e=>e.remove());for(let k=0;k<n;k++)el('circle',{cx:W0/2+(k-(n-1)/2)*30,cy:H0-22,r:k===i?11:8,class:'qxq',fill:k<i?(k<h?gd:'#555'):'none',stroke:gd,'stroke-width':3},G)};
  const show=()=>{st.wait=0;lp=null;if(sg)sg.remove();const name=pool[Math.floor(Math.random()*pool.length)],strokes=GLY[name];
   let z;do z=Math.floor(Math.random()*ZN.length);while(z===lz&&ZN.length>1);lz=z;
   const x=clamp(W0*ZN[z][0],RR+16,W0-RR-16),y=clamp(H0*ZN[z][1],RR+96,H0-RR-46);
   sg=el('g',{class:'qxseal'},G);el('circle',{cx:x,cy:y,r:RR,fill:'rgba(6,10,30,.5)',stroke:'rgba(127,233,255,.35)','stroke-width':2},sg);
   const arc=el('circle',{cx:x,cy:y,r:RR,fill:'none',stroke:gd,'stroke-width':7,'stroke-dasharray':CC,'stroke-dashoffset':0,transform:`rotate(-90 ${x} ${y})`,filter:'url(#qxg)'},sg);
   const tk=Array.from({length:TK},(_,k)=>{const a=-Math.PI/2+k/TK*Math.PI*2;return el('line',{x1:x+Math.cos(a)*(RR+10),y1:y+Math.sin(a)*(RR+10),x2:x+Math.cos(a)*(RR+18),y2:y+Math.sin(a)*(RR+18),stroke:'#fff','stroke-width':3,'stroke-linecap':'round',class:'qxtk'},sg)});
   const nodes=[],segs=[];strokes.forEach((sp,si)=>{const pts=sp.map(p=>[x+p[0]*K,y+p[1]*K]);el('polyline',{points:pts.map(p=>p.join(',')).join(' '),fill:'none',stroke:cy0,'stroke-width':4,'stroke-dasharray':'6 10','stroke-linecap':'round',opacity:.55},sg);pts.forEach((p,k)=>nodes.push({p,first:k===0,si}))});
   const lit=strokes.map(()=>el('polyline',{points:'',fill:'none',stroke:gd,'stroke-width':12,'stroke-linecap':'round','stroke-linejoin':'round',filter:'url(#qxg)'},sg));
   const dots=nodes.map((nd,k)=>{const g=el('g',{class:'qxdot'},sg);el('circle',{cx:nd.p[0],cy:nd.p[1],r:rr,class:'qxhalo',fill:'rgba(127,233,255,.1)',stroke:cy0,'stroke-width':2,'stroke-dasharray':'5 6'},g);
    el('polygon',{points:star(nd.p[0],nd.p[1],rr*.9,rr*.34),class:'qxst',fill:cy0,stroke:'#fff','stroke-width':2,filter:'url(#qxg)'},g);
    const fz=Math.max(34,rr*.62),t=el('text',{x:nd.p[0],y:nd.p[1]+fz*.36,'text-anchor':'middle','font-size':fz,fill:'#0a1030',stroke:'#fff','stroke-width':Math.max(5,fz*.16),'stroke-linejoin':'round','paint-order':'stroke','font-weight':900,class:'qxnum'},g);t.textContent=k+1;return g});
   dots[0].classList.add('next');gi={nodes,dots,lit,arc,tk,hit:0,x,y,name};ts=now();qd();
   hint(`${TX('ท่าพิเศษ! ตัดผนึก')} ${i+1}/${n} · ${TX('ลากผ่านดาว 1→')}${nodes.length} ${TX('เป็นรูป')} <b style="color:#ffd166;font-size:1.25em">${name}</b> ${TX('ก่อนวงทองหมด')}${strokes.length>1?TX(' (ยกนิ้วขึ้นลากเส้นที่ 2 ได้)'):''}`)};
  const next=(ok,perf)=>{st.wait=1;if(ok){h++;if(perf)pf++;streak(gi.x-RR,gi.y+RR*.4,gi.x+RR,gi.y-RR*.4,gd);burst(gi.x,gi.y,perf?gd:'#fff',perf);sg.classList.add('cut');o.onHit&&o.onHit(i)}else{burst(gi.x,gi.y,rc,true);sg.classList.add('fail');root.classList.add('qxhurt');setTimeout(()=>root.classList.remove('qxhurt'),220)}
   i++;if(i>=n){o.onCount&&o.onCount(h,pf);setTimeout(()=>end(h>=n?(pf>=n?'perfect':'good'):h>0?'good':'miss'),260)}else setTimeout(()=>{if(!over)show()},330)};
  const take=()=>{if(st.wait||!gi)return;const k=gi.hit,nd=gi.nodes[k];gi.dots[k].classList.remove('next');gi.dots[k].classList.add('hit');burst(nd.p[0],nd.p[1],gd);o.onHit&&o.onHit(k);gi.hit++;
   gi.lit.forEach((l,si)=>l.setAttribute('points',gi.nodes.slice(0,gi.hit).filter(q=>q.si===si).map(q=>q.p.join(',')).join(' ')));
   if(gi.hit>=gi.nodes.length){next(true,now()-ts<per*.55);return}gi.dots[gi.hit].classList.add('next')};
  const dseg=(p,a,b)=>{const dx=b[0]-a[0],dy=b[1]-a[1],L=dx*dx+dy*dy,t=L?clamp(((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L,0,1):0;return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dy*t)};
  const sweep=(x,y)=>{const a=lp||[x,y],b=[x,y];let g=0;while(g++<6&&gi&&!st.wait&&gi.hit<gi.nodes.length&&dseg(gi.nodes[gi.hit].p,a,b)<=rr)take();lp=b};
  /* v87 (TUM fb): the Z/V/X seal cut draws the same energy-sword trail as a parry */st.down=(x,y)=>{lp=null;if(!(down&&down.rb))LB.start(x,y);sweep(x,y)};st.move=(x,y)=>{if(down){LB.move(x,y);sweep(x,y)}};st.up=()=>{lp=null;LB.end()};st.key=()=>take();
  st.tick=()=>{if(st.wait||!gi)return;const f=(now()-ts)/per;gi.arc.setAttribute('stroke-dashoffset',CC*clamp(f,0,1));gi.arc.setAttribute('stroke',f>.7?rc:gd);gi.tk.forEach((l,k)=>l.classList.toggle('off',k/TK<f));if(f>=1)next(false)};show();
 }
 else if(kind==='slashes'){const n=o.n||4,per=(o.per||1150)*slow;let i=0,h=0,tStep=0,cur=null;W=per*n;clearTimeout(fb);setTimeout(()=>end('miss'),W+3000);const DG=['dr','dl','ur','ul'],dirs=o.dirs||Array.from({length:n},()=>DG[Math.floor(Math.random()*4)]);
  const cnt=el('text',{x:cx,y:cy-118*s,'text-anchor':'middle','font-size':50*s,'font-weight':900,fill:'#fff',stroke:'#000','stroke-width':3,'paint-order':'stroke',class:'qxcnt'},svg);
  const show=()=>{if(cur)cur.remove();cur=arrow(dirs[i],80,'#ffd166',null,cx+(Math.random()-.5)*90*s,cy+(Math.random()-.5)*60*s);cur.classList.add('qxpop');cnt.textContent=`${i+1}/${n}`;cnt.classList.remove('bump');void cnt.getBBox();cnt.classList.add('bump');hint(`${TX("ท่าหนัก! ฟันสวนตามเส้น")} ${i+1}/${n} ${TX("· ฟันได้")} <b>${h}</b>`);tStep=now();
   G.querySelectorAll('.qxq').forEach(e=>e.remove());dirs.forEach((d,k)=>{el('circle',{cx:cx+(k-(n-1)/2)*30*s,cy:cy+160*s,r:(k===i?12:8)*s,class:'qxq',fill:k<h?'#ffd166':'none',stroke:'#ffd166','stroke-width':3},G)})};
  const next=()=>{i++;if(i>=n){o.onCount&&o.onCount(h);end(h>=n?'perfect':h>0?'good':'miss')}else show()};
  st.swipe=(vx,vy,x0,y0,x1,y1,kb)=>{const c=cosTo(dirs[i],vx,vy,kb);if(c>=.6){h++;const v=DIRS[dirs[i]];streak(cx-v[0]*150*s,cy-v[1]*150*s,cx+v[0]*150*s,cy+v[1]*150*s,'#ffd166');burst(cx,cy,'#ffd166');o.onHit&&o.onHit(i)}next()};
  st.tick=()=>{if(now()-tStep>per)next()};show();
 }
 else if(kind==='ultimate'){// v48 Rhythm Ultimate: n arrows land on the music beat; PERFECT streak raises the damage multiplier, then the finisher
  const FL=!!o.flurry,n=o.n||5,per=(o.per||800)*slow,LD=Math.max(700,o.lead||1200),GW=(FL?230:300)*slow,PW=(FL?110:140)*slow,gd='#ffd166',pc='#ff4d6d',rs=[],UD=['l','r','u','d'],AR={l:'←',r:'→',u:'↑',d:'↓'};
  const dirs=o.dirs||(()=>{const a=[];for(let k=0;k<n;k++){let d;do d=UD[Math.floor(Math.random()*4)];while(k&&d===a[k-1]&&Math.random()<.6);a.push(d)}return a})();
  const T=k=>LD+k*per,ux=acx,uy=acy;let i=0,h=0,pf=0,stk=0,mult=1,cur=null,ring=null,cue=null,warned=0,ts0=0;const oc=FL?'#ff2448':'#ff9a3d';if(FL)root.classList.add('qxfl');
  /* v60 Flurry: count-in ticks at double time right before the first arrow, so the speed is heard before it is seen */if(FL&&o.onTick){const tp=per/2;for(let k=4;k>=1;k--){const at=LD-k*tp;if(at>0)setTimeout(()=>{if(!over)o.onTick(4-k)},at)}}W=T(n-1)+GW+600;clearTimeout(fb);setTimeout(()=>end('miss'),W+4000);
  placeLbl();const mt=el('text',{x:ux,y:Math.min(H0-16,uy+225*s),'text-anchor':'middle','font-size':40*s,'font-weight':900,fill:gd,stroke:'#000','stroke-width':4,'paint-order':'stroke',class:'qxcnt'},svg);
  const q=el('text',{x:ux,y:Math.min(H0-60,uy+172*s),'text-anchor':'middle','font-size':34*s,'font-weight':900,fill:'#fff',stroke:'#000','stroke-width':3,'paint-order':'stroke'},svg);
  const setM=()=>{mt.textContent=FL?(rs.length?`${h}/${rs.length} ${TX('ปัดได้')}`+(stk>1?` · ${stk} PERFECT`:''):`⚔ ${TX('โจมตีรัว')} ×${n}`):`×${mult.toFixed(1)}`+(stk>1?`  ${stk} PERFECT`:'');mt.classList.remove('bump');void mt.getBBox();mt.classList.add('bump')};
  const queue=()=>{q.innerHTML='';dirs.forEach((d,k)=>{const t=el('tspan',{dx:k?14*s:0,fill:k<i?'#5b6385':k===i?gd:'#fff','font-size':(k===i?44:30)*s},q);t.textContent=AR[d]})};
  const show=()=>{G.innerHTML='';const d=dirs[i];root.dataset.dir=d;arrow(d,95,gd,G,ux,uy);
   el('circle',{cx:ux,cy:uy,r:125*s,fill:'none',stroke:gd,'stroke-width':Math.max(10,PW/per*160*s),opacity:.35,class:'qxband'},G);
   ts0=Math.min(now(),T(i)-200);ring=el('circle',{cx:ux,cy:uy,r:300*s,fill:'none',stroke:oc,'stroke-width':9,filter:'url(#qxg)'},G);
   cue=el('text',{x:ux,y:uy+75*s,'text-anchor':'middle','font-size':26*s,'font-weight':900,fill:'#fff',class:'qxcue'},G);queue();
   hint(FL?`⏩ ${TX('ปัดตามลูกศร<b>ตอนวงแดงหดถึงวงทอง</b>')} ${i+1}/${n}`:`${TX('ปัดตามลูกศร<b>ตอนวงส้มหดถึงวงทอง</b>')} ${i+1}/${n}`)};
  const fin=()=>{G.innerHTML='';q.innerHTML='';if(FL){o.onCount&&o.onCount(h,pf,1,rs);mt.textContent='';o.rt={perfect:'ALL PERFECT!',good:'NO MISS!',miss:`${h}/${n}`};end(h>=n?(pf>=n?'perfect':'good'):'miss');return}mt.textContent=`FINISHER ×${mult.toFixed(1)}`;katana('dr',gd);setTimeout(()=>{if(!over)katana('dl',gd)},140);
   o.onCount&&o.onCount(h,pf,mult);setTimeout(()=>end(h>=n?(pf>=n?'perfect':'good'):h>0?'good':'miss'),420)};
  const next=(ok,perf)=>{rs.push(perf?'perfect':ok?'good':'miss');o.onJudge&&o.onJudge(i,rs[i],dirs[i],i===n-1);if(ok){h++;const v=DIRS[dirs[i]];streak(ux-v[0]*170*s,uy-v[1]*170*s,ux+v[0]*170*s,uy+v[1]*170*s,perf?gd:'#7fd4ff');burst(ux,uy,perf?gd:'#7fd4ff',perf);o.onHit&&o.onHit(i)}
   else{burst(ux,uy,pc,true);root.classList.add('qxhurt');setTimeout(()=>root.classList.remove('qxhurt'),200)}
   if(perf){pf++;stk++;mult=Math.min(1.6,mult+(stk>1?.15:.1))}else{stk=0;if(!ok)mult=Math.max(1,mult-.2)}setM();
   i++;warned=0;if(i>=n)fin();else show()};
  st.swipe=(vx,vy,x0,y0,x1,y1,kb)=>{if(i>=n)return;const t=now(),dt=Math.abs(t-T(i)),c=cosTo(dirs[i],vx,vy,kb);if(t<T(i)-GW*1.6){if(!warned){warned=1;hint(FL?TX('<b>เร็วไป!</b> รอวงแดงหดถึงวงทองก่อน'):TX('<b>เร็วไป!</b> รอวงส้มหดถึงวงทองก่อน'))}return}next(c>=.5&&dt<=GW,c>=.5&&dt<=PW)};
  st.key=()=>{if(i<n)st.swipe(DIRS[dirs[i]][0],DIRS[dirs[i]][1],0,0,0,0,true)};
  st.tick=()=>{if(i>=n||!ring)return;const t=now(),Ti=T(i),f=clamp((t-ts0)/Math.max(1,Ti-ts0),0,1.15);ring.setAttribute('r',Math.max(40,125+175*(1-f))*s);const go=t>=Ti-GW,pp=Math.abs(t-Ti)<=PW;ring.setAttribute('stroke',go?gd:oc);
   root.classList.toggle('qx-wait',!go);root.classList.toggle('qx-go',go);root.classList.toggle('qx-pf',pp);if(cue)cue.textContent=pp?'NOW!':go?TX('ได้!'):TX('รอ…');if(t>Ti+GW)next(false,false)};
  setM();show();
 }
 else{W=1350*slow;const T=900*slow;const ring=el('circle',{cx,cy,r:150*s,fill:'none',stroke:col,'stroke-width':8},G);el('circle',{cx,cy,r:58*s,fill:'none',stroke:'#fff','stroke-width':5},G);hint(TX('แตะจอตอนวงหดชนวงขาว (เป็นสีทอง)'));
  st.down=()=>{const dt=Math.abs(now()-T);end(dt<=120?'perfect':dt<=280?'good':'miss')};st.key=st.down;st.tick=()=>{const t=now();ring.setAttribute('r',Math.max(20,(58+(150-58)*(1-t/T)))*s);ring.setAttribute('stroke',Math.abs(t-T)<=280?'#ffd166':col);if(t>W)end('miss')}}
 const loop=()=>{if(over)return;const t=now();setTime(t/W);track();st.tick&&st.tick(t);if(!over)raf=requestAnimationFrame(loop)};raf=requestAnimationFrame(loop);
})};
window.QX=api;
})();
