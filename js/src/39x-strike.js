/* ===== Explore: slacking foes, map slash, sword duel (TUM 19 Dec 2026, playable prototype https://claude.ai/artifact/KkNesih5N41rMrteNxRqLV) =====
   - Plain foes on the map (fight / gate) take turns slacking off, each with its own random habit: sleep, slurp noodles or play with a rubber duck.
     A slacking foe stands still under a gold bubble; it does not see you.
   - Slash on the map (PC F / J / K or a quick click, phone tap the right half; SPACE dash into a foe counts too): No.37 plays the fight's
     zero-g slash flipbook (sl0-sl7) with the fight's heavy-slash crescent and sound. Reach EX_REACH.
     Slash a slacking foe = first strike at once. Slash an awake foe = it blocks ("Enemy Alert" sound) and challenges you to a sword duel.
   - Sword duel: arrows one by one (PC arrows / WASD, phone swipe anywhere), 3 hearts. After 4 arrows OVERDRIVE (2 faster arrows), then the finisher.
     Clear it = first strike; 3 misses = ambush (HP −1). A foe chasing you that touches you = ambush, as before. Rewards unchanged (foe HP −20%). */
const EXSK={sleep:{i:'💤',nm:'หลับปุ๋ย',fx:'Z z z',c:'#cfefff',nv:'มันหลับอยู่!'},noodle:{i:'🍜',nm:'ซู้ดบะหมี่',fx:'ซู้ดด~',c:'#ffd9a0',nv:'มันกินบะหมี่เพลินเลย!'},duck:{i:'🐤',nm:'เล่นเป็ดยาง',fx:'♥ ปี๊บ',c:'#ff9ac8',nv:'มันมัวเล่นเป็ดยาง!'}};
const EXSKK=Object.keys(EXSK),EX_REACH=175;
const exSkOn=o=>['fight','gate'].includes(o.t);
const exSlKey=()=>exPhoneUI()?'แตะจอครึ่งขวา':'กด F / J / คลิก';
function exSkHtml(o){if(!exSkOn(o))return'';if(!o.sk)o.sk=EXSKK[Math.floor(Math.random()*EXSKK.length)];const k=EXSK[o.sk];
 return`<span class="xbub" title="${E(TX('เผลอ'))}: ${E(TX(k.nm))}">${k.i}</span><span class="xprop">${o.sk==='noodle'?'🍜':o.sk==='duck'?'🐤':''}</span><span class="xfx"></span>`}
/* SFX in code: snore / slurp / squeak (slacking), boing etc. Local synth with an optional filter; the game's tone()/noise() for the rest */
function exSyn(f,d,ty,v,f2,at,o){const a=ac();if(!a||P.mute)return;o=o||{};const t=a.currentTime+(at||0),s=a.createOscillator(),g=a.createGain();s.type=ty||'sine';s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);
 if(o.rate){const l=a.createOscillator(),lg=a.createGain();l.frequency.value=o.rate;lg.gain.value=o.depth||8;l.connect(lg).connect(s.frequency);l.start(t);l.stop(t+d+.05)}
 g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(v||.1,t+.02);g.gain.setValueAtTime(v||.1,t+d*.75);g.gain.exponentialRampToValueAtTime(.001,t+d);let n=s;if(o.lp){const fl=a.createBiquadFilter();fl.type='lowpass';fl.frequency.value=o.lp;fl.Q.value=4;s.connect(fl);n=fl}n.connect(g).connect(a.destination);s.start(t);s.stop(t+d+.05)}
function exNz(d,v,at,hp){const a=ac();if(!a||P.mute)return;const t=a.currentTime+(at||0),b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v;let n=s;if(hp){const f=a.createBiquadFilter();f.type='highpass';f.frequency.value=hp;s.connect(f);n=f}n.connect(g).connect(a.destination);s.start(t)}
const EXSF={
 sleep:()=>{exNz(.5,.07,0,200);exSyn(90,.5,'sawtooth',.03,70)},
 noodle:()=>{exNz(.45,.1,0,1800);exSyn(300,.4,'sine',.04,900)},
 duck:()=>{exSyn(1400,.09,'square',.04,2200);exSyn(1900,.12,'sine',.05,1300,.08)},
 /* fight heavy slash: eswish sample .45 @1.1 + a bright blip */
 swing:()=>{smp('eswish',.45,1.1)||exNz(.16,.2,0,1200);exSyn(900,.07,'triangle',.05,1500)},
 clashX:(i,pf,od)=>{/* the card game's parry clash (sparry, PERFECT .9 @1.04 / GOOD .72), half a semitone up per hit */if(!smp('sparry',pf?.9:.72,(pf?1.04:1)*Math.pow(2,i/24))){exSyn(1200,.2,'square',.07,700);exNz(.08,.4,0,3000)}
  exSyn(od?90:140,.18,'sine',.35,45);const k=Math.pow(2,i/12);if(pf)[2093,3136,4186].forEach((f,j)=>exSyn(f*k,.5-j*.1,'sine',.035,null,.03+j*.035));if(od){exSyn(160*k,.25,'sawtooth',.06,80*k);smp('swordhit',.35,1+i*.05)}},
 whiff:()=>{exSyn(220,.3,'sawtooth',.07,90);exNz(.2,.12,0,600)},
 roll:d=>{for(let t=0;t<d;t+=.055)exSyn(120+t*40,.06,'sine',.18*(.4+t/d),60,t)},
 drum:od=>{exSyn(od?95:80,.16,'sine',.32,40);exNz(.04,.1,0,od?5000:3000)},
 swoosh:()=>exNz(.12,.16,0,1500),
 riser:(d=.85)=>{exSyn(180,d,'sawtooth',.07,1400);exSyn(270,d,'square',.03,2100);for(let t=0;t<d;t+=.08)exNz(.07,.05+t*.12,t,2000+t*6000)},
 subBoom:()=>{exSyn(70,.9,'sine',.6,26);exSyn(140,.4,'triangle',.2,40);exNz(.5,.4,0,0)},
 shatter:(at=0)=>{for(let j=0;j<16;j++)exSyn(2500+Math.random()*4500,.08+Math.random()*.25,'sine',.04,null,at+Math.random()*.25);exNz(.35,.25,at,6000)},
 chime:(at=0)=>[2093,3136,4186,5274,6272].forEach((f,j)=>exSyn(f,1.2-j*.15,'sine',.04,null,at+j*.035)),
 kazoo:(at=0)=>{[[523,.1],[523,.1],[523,.1],[784,.55]].reduce((t,[f,d])=>{exSyn(f,d,'sawtooth',.07,null,at+t,{rate:6,depth:f*.03,lp:1800});return t+d+.03},0)},
 slideDown:(at=0)=>exSyn(1500,.55,'sine',.1,300,at,{rate:8,depth:25}),
 trombone:(at=0)=>{[[392,.32],[370,.32],[349,.32],[330,1.1]].reduce((t,[f,d],i)=>{exSyn(f,d,'sawtooth',.11,i===3?300:null,at+t,{rate:i===3?5.5:0,depth:10,lp:900});return t+d+.04},0)},
 honk:(at=0)=>{exSyn(350,.16,'square',.08,330,at);exSyn(440,.16,'square',.06,415,at);exSyn(350,.2,'square',.08,320,at+.2);exSyn(440,.2,'square',.06,410,at+.2)},
 laugh:(n=6,at=0)=>{for(let i=0;i<n;i++)exSyn((520-i*30)*1.1,.09,'square',.05,(380-i*25)*1.1,at+i*.11)},
 cry:(at=0)=>{for(let i=0;i<4;i++)exSyn(700-i*60,.18,'triangle',.06,500-i*60,at+i*.16)}};
/* slack timer, called by the patrol loop in exFrame for plain foes; returns 1 while the foe is slacking */
function exSkTick(o,dt,d,wd,seen){if(!exSkOn(o))return 0;if(!o.sk)o.sk=EXSKK[Math.floor(Math.random()*EXSKK.length)];
 if(o.slT==null){o.sl=Math.random()<.5?1:0;o.slT=1.5+Math.random()*3}
 o.slT-=dt;if(o.slT<=0){o.sl=o.sl||o.al/* a chasing foe finishes the chase first */?0:1;o.slT=o.sl?4+Math.random()*3:o.al?2:3+Math.random()*2.5}
 const el=wd&&wd.querySelector(`.ex-o[data-o="${o.id}"]`);if(el){el.classList.toggle('xsl',!!o.sl);if(!el.classList.contains('sk-'+o.sk))el.classList.add('sk-'+o.sk)}
 if(o.sl&&dt>0){o.fxT=(o.fxT||0)-dt;if(o.fxT<=0){o.fxT=1.1;const fx=el&&el.querySelector('.xfx');if(fx&&seen){const b=document.createElement('b'),k=EXSK[o.sk];b.textContent=TX(k.fx);b.style.color=k.c;b.style.left=(o.sk==='duck'?10:90)+'px';fx.appendChild(b);setTimeout(()=>b.remove(),1600)}if(seen&&d<420)try{EXSF[o.sk]()}catch(e){}}}
 return o.sl?1:0}
/* ---- slash on the map ---- */
const EXSW={t:0};const EXSLF=['sl0','sl1','sl2','sl3','sl4','sl5','sl6','sl7'].map(k=>`art/heroes/c37_top/${k}.webp`);try{EXSLF.forEach(s=>{new Image().src=s})}catch(e){}
/* fight timings: ZGD frame lengths (proto/star-hoard), played over the heavy-slash length SLD 0.32 s; afterimages on frames 2-5 */
const EXZGD=[50,42,38,42,62,48,46,52],EXZGK=(()=>{const t=EXZGD.reduce((a,b)=>a+b,0);let c=0;return EXZGD.map(x=>(c+=x)/t)})(),EXSLD=320;
/* the fight's heavy-slash crescent (crescent() in proto/star-hoard: gold half-moon, needle tips, echo slivers, white core), as SVG in the hero's own frame (faces up) */
const EXCRES=(()=>{const R=135,W=38,sp=2.05,hs=sp/2,a0=-Math.PI/2,cy=R*.22;
 const cres=(a,R,W,span,t0,t1)=>{const N=28,p=[];for(let i=0;i<=N;i++){const th=t0+(t1-t0)*i/N;p.push([Math.cos(a+th)*R,cy+Math.sin(a+th)*R])}for(let i=N;i>=0;i--){const th=t0+(t1-t0)*i/N,t=th/(span/2),w=W*Math.pow(Math.max(0,1-t*t),.85);p.push([Math.cos(a+th)*(R-w),cy+Math.sin(a+th)*(R-w)])}return'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z'};
 let h='';for(const[da,rk,wk,sk,o,c]of[[.1,1.13,.34,.74,.42,'#c98a00'],[-.08,.84,.36,.66,.45,'#c98a00'],[.16,.72,.24,.46,.35,'#a87000'],[.3,.97,.09,.42,.9,'#fff1b0'],[.36,.9,.08,.34,.85,'#ffd23d'],[.42,1.04,.07,.3,.8,'#ffe28a']])h+=`<path d="${cres(a0+da,R*rk,W*wk,sp*sk,-hs*sk,hs*sk)}" fill="${c}" opacity="${o}"/>`;
 return`<svg class="xcres" viewBox="-180 -180 360 360">${h}<path class="mn" d="${cres(a0,R,W,sp,-hs,hs)}" fill="#ffd23d"/><path d="${cres(a0,R-7,W-12,sp*.96,-hs*.96,hs*.96)}" fill="#fff"/></svg>`})();
function exSlashAnim(){const me=document.getElementById('exme');if(!me)return;const rot=me.querySelector('.rot'),im=rot&&rot.querySelector('img');if(!im)return;
 const t0=performance.now(),base=im.dataset.base||(im.dataset.base=im.getAttribute('src'));let f=-1;me.classList.add('xsw');
 const old=rot.querySelector('.xcres');if(old)old.remove();rot.insertAdjacentHTML('beforeend',EXCRES);const cr=rot.querySelector('.xcres');
 const step=()=>{const u=(performance.now()-t0)/EXSLD;if(u>=1||!im.isConnected){im.src=base;me.classList.remove('xsw');return}let k=0;while(k<7&&u>EXZGK[k])k++;
  if(k!==f){if(f>=2&&f<=5){const g=document.createElement('img');g.className='xai';g.src=EXSLF[f];rot.appendChild(g);setTimeout(()=>g.remove(),200)}f=k;im.src=EXSLF[k];if(k===2&&cr)cr.classList.add('on')}requestAnimationFrame(step)};
 requestAnimationFrame(step);setTimeout(()=>{if(cr)cr.remove()},520)}
function exSlash(){const run=S.run;if(!run||!exOn(run)||EXBUSY||JF)return;const now=performance.now();if(now-EXSW.t<350)return;EXSW.t=now;const x=run.ex;
 let best=null;for(const o of x.o){if(o.done||!['fight','elite','gate'].includes(o.t)||!exSeen(x,o))continue;const d=Math.hypot(o.x-x.p[0],o.y-x.p[1]);if(d<EX_REACH&&(!best||d<best.d))best={o,d}}
 if(best)EXST.ang=Math.atan2(best.o.x-x.p[0],-(best.o.y-x.p[1]));const me=document.getElementById('exme');if(me)me.style.setProperty('--a',(EXST.ang||0)+'rad');
 exSlashAnim();try{EXSF.swing()}catch(e){}if(best)exStrike(best.o)}
/* a slash (or a dash) reached foe o */
function exStrike(o){const run=S.run,x=run.ex,wd=document.getElementById('exw');if(EXBUSY)return;EXBUSY=1;EXP=null;for(const k in EXK)EXK[k]=0;
 const el=wd&&wd.querySelector(`.ex-o[data-o="${o.id}"]`);if(el){el.classList.remove('xhit');void el.offsetWidth;el.classList.add('xhit')}
 if(o.sl&&!o.al){try{smp('swordhit',.9,1)||tone(1600,.2,'square',.06,600)}catch(e){}if(wd)exPop(wd,o.x,o.y-110,TX('เฮ้ย!?'),'#ffd466');
  x.fs=1;x.cut='fs';x.cutTip=TX('ฟันตอนมัน')+TX(EXSK[o.sk||'sleep'].nm)+' = '+TX('ได้ตีก่อนทันที');setTimeout(()=>{EXBUSY=0;exEnter(o)},380);return}
 try{smp('sparry',.8,1)||tone(1800,.25,'square',.06,900);smp('alert',.85,1)}catch(e){}if(wd)exPop(wd,o.x,o.y-110,TX('เคร้ง! ดวลดาบ!'),'#bff6ff');
 setTimeout(()=>exDuel(o,win=>{if(win){x.fs=1;x.cut='fs';x.cutTip=TX('ชนะดวลดาบ! ฟันต่อได้เลย')}else{x.cut='amb';if(run.hp>1){run.hp--;x.ambHp=1}else x.ambHp=0;x.cutTip=TX('ดวลดาบแพ้ · ครั้งหน้ารอให้มันเผลอ (ฟองทอง) แล้วค่อยฟัน')}EXBUSY=0;exEnter(o)}),1100)}
/* ---- sword duel overlay ---- */
const EXQR={u:-90,d:90,l:180,r:0},exArw=(d,id)=>`<svg viewBox="-50 -50 100 100"><defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7a1a"/><stop offset=".5" stop-color="#ffb020"/><stop offset="1" stop-color="#ff3d4e"/></linearGradient></defs><path transform="rotate(${EXQR[d]})" d="M-40 -13 H8 V-32 L42 0 L8 32 V13 H-40 Z" fill="url(#${id})" stroke="#120a10" stroke-width="7" stroke-linejoin="round"/></svg>`;
const EXDT=['มาวัดกันสักตั้ง!','ดาบข้าเร็วกว่า!','อย่าหวังจะผ่านไปได้!','ข้าไม่ได้หลับนะ!'];
function exDuel(o,done){const P0=P,first=!(P0.exDuel);P0.exDuel=(P0.exDuel||0)+1;try{saveP()}catch(e){}
 const img=exImg(o),var_=s=>img.replace(/\.webp$/,'_'+s+'.webp'),D=document.createElement('div');D.className='exd xqte xon';
 D.innerHTML=`<div class="xspd"></div><div class="xsp"><div class="xL"><img class="xface" src="art/captains/c37/stoic.webp" alt=""></div><div class="xR"><img class="xfoe" src="${img}" alt=""></div></div>
  <div class="xttl">${E(TX('ดวลดาบ!'))}</div><div class="xgag"></div><div class="xfxl"></div><div class="xodb">OVERDRIVE!</div>
  <div class="xqd"><div class="xhp"></div><div class="xcb"></div><div class="xcur"></div><div class="xtb"><i></i></div><div class="xnx"></div><div class="xsk"></div><div class="xhow"></div></div>`;
 document.body.appendChild(D);const q=s=>D.querySelector(s),T=(f,ms)=>setTimeout(f,ms),g=q('.xgag'),cur=q('.xcur'),tb=q('.xtb i'),nx=q('.xnx'),hp=q('.xhp'),cb=q('.xcb'),face=q('.xface'),fo=q('.xfoe'),fxl=q('.xfxl');
 const setFoe=s=>{const u=s?var_(s):img;fo.onerror=()=>{fo.onerror=null;fo.src=img};fo.src=u};setFoe('angry');
 const phone=exPhoneUI(),N=6,ODI=4,fast=o.t==='elite'||o.t==='gate',seq=Array.from({length:N},()=>'udlr'[Math.floor(Math.random()*4)]);let i=-1,life=3,raf=0,tEnd=0,tLen=0,live=false,sw=null,over=false,pfN=0,od=false,beatT=0;
 const drawHp=()=>hp.innerHTML=TX('ใจ')+' '+[0,1,2].map(k=>`<i class="${k<life?'':'xx'}">❤️</i>`).join('')+` <span style="opacity:.8">${E(TX('พลาดได้ 2 ครั้ง'))}</span>`;drawHp();
 nx.innerHTML=seq.map((d,k)=>`<b>${exArw(d,'xna'+k)}</b>`).join('');q('.xhow').textContent=TX(phone?'👆 ปัดนิ้วตามลูกศร (ที่ไหนก็ได้)':'⌨ กดปุ่มลูกศร / WASD ตามลูกศร');
 g.textContent='😤 '+TX(EXDT[Math.floor(Math.random()*EXDT.length)]);g.classList.add('xon');
 const say=t=>{cb.textContent=t;cb.classList.remove('xon');void cb.offsetWidth;cb.classList.add('xon')},jolt=(el,c)=>{el.classList.remove(c);void el.offsetWidth;el.classList.add(c)};
 const sparks=()=>{const k=q('.xsk');for(let j=0;j<12;j++){const e=document.createElement('s'),a=Math.random()*6.28,r=90+Math.random()*120;e.style.cssText=`--dx:${Math.cos(a)*r}px;--dy:${Math.sin(a)*r}px;rotate:${a}rad`;k.appendChild(e);T(()=>e.remove(),420)}};
 const addFx=(cls,css,ms)=>{const e=document.createElement('div');e.className=cls;if(css)e.style.cssText=css;fxl.appendChild(e);T(()=>e.remove(),ms||400)};
 const cyv=()=>getComputedStyle(q('.xqd')).getPropertyValue('--cy').trim()||'47%';
 const streak=(d,pf)=>addFx('xks',`--r:${EXQR[d]+(Math.random()*16-8)}deg;--y:${cyv()};--h:${pf?30:20}px;--c1:${od?'#ff7ad8':'#7fe8ff'};--c2:${pf||od?'#ffd466':'#bff6ff'}`,420);
 const beat=()=>{if(over)return;try{EXSF.drum(od)}catch(e){}beatT=T(beat,od?260:420)};
 const wait=first?2200:1400;try{EXSF.roll(wait/1000-.2)}catch(e){}say(TX('พร้อม…'));T(()=>{g.classList.remove('xon');beat();next()},wait);
 function next(){i++;if(i>=N)return finish(true);if(i===ODI&&!od)return goOD();const d=seq[i];
  nx.querySelectorAll('b').forEach((b,k)=>{b.style.display=k<=i?'none':''});
  cur.innerHTML=exArw(d,'xca'+i);cur.className='xcur';void cur.offsetWidth;cur.classList.add('xpop');try{EXSF.swoosh()}catch(e){}
  tLen=Math.max(700,(fast?1350:1550)-i*110-(od?200:0))*(first?1.25:1);tEnd=performance.now()+tLen;live=true;cancelAnimationFrame(raf);raf=requestAnimationFrame(tick)}
 function tick(){if(!live)return;const f=(tEnd-performance.now())/tLen;tb.style.transform=`scaleX(${Math.max(0,f)})`;if(f<=0)return judge(null);raf=requestAnimationFrame(tick)}
 function judge(d){if(!live||over)return;live=false;cancelAnimationFrame(raf);
  if(d===seq[i]){const pf=(tEnd-performance.now())/tLen>.5;if(pf)pfN++;cur.classList.add('xok');try{EXSF.clashX(i,pf,od)}catch(e){}sparks();streak(seq[i],pf);addFx('xflsh','',180);jolt(D,'xshk');jolt(face,'xjl');jolt(fo,'xjr');cb.classList.toggle('xpf',pf);
   say((pf?'PERFECT ':'')+TX(['เคร้ง!','แคร้ง!','ฉึบ!','เคร้ง!!','แคร้ง!!','ปัง!!'][i])+(i>=1?' ×'+(i+1):''));T(next,od?200:260)}
  else{cur.classList.add('xbad');try{EXSF.whiff()}catch(e){}life--;drawHp();jolt(face,'xhit2');say(TX(d?'ผิดทาง!':'ช้าไป!'));T(()=>face.classList.remove('xhit2'),420);if(life<=0)T(()=>finish(false),450);else T(next,520)}}
 function goOD(){od=true;i--;cur.innerHTML='';D.classList.add('xod');try{EXSF.riser(.85)}catch(e){}const b=q('.xodb');b.classList.remove('xon');void b.offsetWidth;b.classList.add('xon');g.textContent='😨 '+TX('เร็ว... เร็วเกินไปแล้ว!');g.classList.add('xon');T(()=>{g.classList.remove('xon');next()},950)}
 function close(win){off();D.remove();done(win)}
 function finish(win){if(over)return;over=true;clearTimeout(beatT);off(1);D.classList.add('xfin');cur.innerHTML='';
  if(win){/* finisher: 90 ms pause, inverted impact frame, gold X slash across the screen, sub boom + shatter + chime, foe knocked back */say('');
   T(()=>{D.classList.add('ximp');try{EXSF.subBoom();EXSF.shatter(.05);EXSF.chime(.25)}catch(e){}addFx('xks','--r:32deg;--y:50%;--h:46px;--c1:#ff9a1a;--c2:#ffe066;animation-duration:.75s',800);T(()=>addFx('xks','--r:-32deg;--y:50%;--h:46px;--c1:#ff3da8;--c2:#ffe066;animation-duration:.75s',800),110);addFx('xflsh','',180);jolt(D,'xshk');
    T(()=>{D.classList.remove('ximp');setFoe('dazed');jolt(fo,'xkb');face.src='art/captains/c37/smile.webp';cb.classList.add('xpf');say(pfN>=N-1?'PERFECT FINISH!':'FINISH!')},90);
    T(()=>{try{EXSF.kazoo();EXSF.slideDown(.4)}catch(e){}g.textContent='😵 '+TX('ดาบข้า... หลุดมือ!');g.classList.add('xon')},650)},90);T(()=>close(true),2600)}
  else{say(TX('แพ้!'));try{EXSF.trombone()}catch(e){}g.textContent='😝 '+TX('อ่อนหัด!');g.classList.add('xon');face.src='art/captains/c37/dumb.webp';face.classList.add('xsh');T(()=>{try{EXSF.honk();EXSF.laugh(6,.1)}catch(e){}},700);T(()=>close(false),2300)}}
 const K={ArrowUp:'u',ArrowDown:'d',ArrowLeft:'l',ArrowRight:'r',KeyW:'u',KeyS:'d',KeyA:'l',KeyD:'r'};
 const kd=e=>{const d=K[e.code];if(!d)return;e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)judge(d)};
 const pd=e=>{sw={x:e.clientX,y:e.clientY,id:e.pointerId,u:0}};
 const sdir=(e,min)=>{if(!sw||sw.u||e.pointerId!==sw.id)return;const dx=e.clientX-sw.x,dy=e.clientY-sw.y;if(Math.hypot(dx,dy)<min)return;sw.u=1;judge(Math.abs(dx)>Math.abs(dy)?(dx>0?'r':'l'):(dy>0?'d':'u'))};
 const pm=e=>sdir(e,30),pu=e=>{sdir(e,18);sw=null};
 addEventListener('keydown',kd,true);D.addEventListener('pointerdown',pd);addEventListener('pointermove',pm);addEventListener('pointerup',pu);addEventListener('pointercancel',pu);
 let offd=0;function off(keepKeys){live=false;cancelAnimationFrame(raf);if(offd)return;offd=1;removeEventListener('keydown',kd,true);D.removeEventListener('pointerdown',pd);removeEventListener('pointermove',pm);removeEventListener('pointerup',pu);removeEventListener('pointercancel',pu)}}
/* NOVA lines when a plain foe is the nearest thing */
function exStrikeNova(o){if(!exSkOn(o))return null;const key=TX(exSlKey());
 if(o.al)return['worried',`มันไล่เรามาแล้ว! ${key} ฟันก่อนมันชน ไม่งั้นโดนซุ่มค่ะ`];
 if(o.sl)return['happy',`${EXSK[o.sk||'sleep'].nv} ${key} ฟันเลย = ได้ตีก่อนค่ะ`];
 return['thinking',`รอให้มันเผลอ (ฟองทอง) แล้วค่อยฟันดีมั้ยคะ? ฟันตอนนี้ต้องดวลดาบนะ`]}
/* keys: F / J / K = slash */
if(typeof document!=='undefined'&&document.addEventListener)addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(!['KeyF','KeyJ','KeyK'].includes(e.code))return;
 if(S.screen!=='cmap'||!S.run||!exOn(S.run)||!document.getElementById('exv')||JF||document.querySelector('.exd'))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;e.preventDefault();exSlash()});
