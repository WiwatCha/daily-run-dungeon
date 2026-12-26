/* ===== Explore: slacking foes, map slash, sword duel (TUM 19 Dec 2026, playable prototype https://claude.ai/artifact/KkNesih5N41rMrteNxRqLV) =====
   - Plain foes on the map (fight / gate) take turns slacking off, each with its own random habit: sleep, slurp noodles or play with a rubber duck.
     A slacking foe stands still under a gold bubble; it does not see you.
   - Slash on the map (PC F / J / K or a quick click, phone tap the right half; SPACE dash into a foe counts too): No.37 plays the fight's
     zero-g slash flipbook (sl0-sl7) with the fight's heavy-slash crescent and sound. Reach EX_REACH.
     Slash a slacking foe = first strike at once. Slash an awake foe = it blocks ("Enemy Alert" sound) and challenges you to a sword duel.
   - Sword duel "Phantom Scar" (TUM 22 Dec; js/duel.js = the duel itself, exDuel() here = loader + result): hold and release for the first cut, then drag along the ink
     line to parry (PC mouse, phone finger; arrows / WASD / SPACE stay as a fallback), 3 hearts, pick a finisher, joke ending. Skip button for every cutaway.
     Since 23 Dec that full duel is only for the planet's rival; every other foe is "one cut" (one parry, one heart, see exRvFix below).
     Win = first strike; 3 misses = ambush (HP −1). Either way the fight opens straight from the duel, no ink scene in between. A foe chasing you that touches you = ambush, as before. Rewards unchanged (foe HP −20%). */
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
 swing:()=>{smp('eswish',.45,1.1)||exNz(.16,.2,0,1200);exSyn(900,.07,'triangle',.05,1500)}};
/* slack timer, called by the patrol loop in exFrame for plain foes; returns 1 while the foe is slacking */
function exSkTick(o,dt,d,wd,seen){if(!exSkOn(o))return 0;if(!EXDA)exDuelArt();if(!o.sk)o.sk=EXSKK[Math.floor(Math.random()*EXSKK.length)];
 if(o.slT==null){o.sl=Math.random()<.5?1:0;o.slT=1.5+Math.random()*3}
 o.slT-=dt;if(o.slT<=0){o.sl=o.sl||o.al/* a chasing foe finishes the chase first */?0:1;o.slT=o.sl?4+Math.random()*3:o.al?2:3+Math.random()*2.5}
 const el=wd&&wd.querySelector(`.ex-o[data-o="${o.id}"]`);if(el){el.classList.toggle('xsl',!!o.sl);if(!el.classList.contains('sk-'+o.sk))el.classList.add('sk-'+o.sk)}
 if(o.sl&&dt>0){o.fxT=(o.fxT||0)-dt;if(o.fxT<=0){o.fxT=1.1;const fx=el&&el.querySelector('.xfx');if(fx&&seen){const b=document.createElement('b'),k=EXSK[o.sk];b.textContent=TX(k.fx);b.style.color=k.c;b.style.left=(o.sk==='duck'?10:90)+'px';fx.appendChild(b);setTimeout(()=>b.remove(),1600)}if(seen&&d<420)try{EXSF[o.sk]()}catch(e){}}}
 return o.sl?1:0}
/* ---- slash on the map ---- */
const EXSW={t:0};const EXSLF=['sl0','sl1','sl2','sl3','sl4','sl5','sl6','sl7'].map(k=>`art/heroes/c37_top/${k}.webp`);try{EXSLF.forEach(s=>{new Image().src=s})}catch(e){}
/* fight timings: ZGD frame lengths (proto/star-hoard), played over the heavy-slash length SLD 0.32 s; afterimages on frames 2-5 */
const EXZGD=[50,42,38,42,62,48,46,52],EXZGK=(()=>{const t=EXZGD.reduce((a,b)=>a+b,0);let c=0;return EXZGD.map(x=>(c+=x)/t)})(),EXSLD=320;
/* the fight's heavy-slash crescent (crescent() in proto/star-hoard: gold half-moon, needle tips, echo slivers, white core), as SVG in the hero's own frame (faces up). Sword blue on the map since 25 Dec (TUM: the blade is blue) */
const EXCRES=(()=>{const R=135,W=38,sp=2.05,hs=sp/2,a0=-Math.PI/2,cy=R*.22;
 const cres=(a,R,W,span,t0,t1)=>{const N=28,p=[];for(let i=0;i<=N;i++){const th=t0+(t1-t0)*i/N;p.push([Math.cos(a+th)*R,cy+Math.sin(a+th)*R])}for(let i=N;i>=0;i--){const th=t0+(t1-t0)*i/N,t=th/(span/2),w=W*Math.pow(Math.max(0,1-t*t),.85);p.push([Math.cos(a+th)*(R-w),cy+Math.sin(a+th)*(R-w)])}return'M'+p.map(q=>q[0].toFixed(1)+' '+q[1].toFixed(1)).join('L')+'Z'};
 let h='';for(const[da,rk,wk,sk,o,c]of[[.1,1.13,.34,.74,.42,'#1668f0'],[-.08,.84,.36,.66,.45,'#1668f0'],[.16,.72,.24,.46,.35,'#2a1a9a'],[.3,.97,.09,.42,.9,'#e6fbff'],[.36,.9,.08,.34,.85,'#3fd4ff'],[.42,1.04,.07,.3,.8,'#8fefff']])h+=`<path d="${cres(a0+da,R*rk,W*wk,sp*sk,-hs*sk,hs*sk)}" fill="${c}" opacity="${o}"/>`;
 return`<svg class="xcres" viewBox="-180 -180 360 360">${h}<path class="mn" d="${cres(a0,R,W,sp,-hs,hs)}" fill="#3fd4ff"/><path d="${cres(a0,R-7,W-12,sp*.96,-hs*.96,hs*.96)}" fill="#fff"/></svg>`})();
function exSlashAnim(){const me=document.getElementById('exme');if(!me)return;const rot=me.querySelector('.rot'),im=rot&&rot.querySelector('img');if(!im)return;
 const t0=performance.now(),base=im.dataset.base||(im.dataset.base=im.getAttribute('src'));let f=-1;me.classList.add('xsw');
 const old=rot.querySelector('.xcres');if(old)old.remove();rot.insertAdjacentHTML('beforeend',EXCRES);const cr=rot.querySelector('.xcres');
 const step=()=>{const u=(performance.now()-t0)/EXSLD;if(u>=1||!im.isConnected){im.src=base;me.classList.remove('xsw');return}let k=0;while(k<7&&u>EXZGK[k])k++;
  if(k!==f){if(f>=2&&f<=5){const g=document.createElement('img');g.className='xai';g.src=EXSLF[f];rot.appendChild(g);setTimeout(()=>g.remove(),200)}f=k;im.src=EXSLF[k];if(k===2&&cr)cr.classList.add('on')}requestAnimationFrame(step)};
 requestAnimationFrame(step);setTimeout(()=>{if(cr)cr.remove()},520)}
/* the last cut is still running: the tap is kept and cuts when the sword is free (TUM 26 Dec: taps got lost) */
function exSwBusy(now){const lf=350-(now-EXSW.t);if(lf<=0)return false;if(lf<280&&!EXSW.q)EXSW.q=setTimeout(()=>{EXSW.q=0;exSlash()},lf+2);return true}
function exSlash(){const run=S.run;if(!run||!exOn(run)||EXBUSY||JF||S.paused)return;const now=performance.now();if(exSwBusy(now))return;EXSW.t=now;const x=run.ex;
 let best=null;for(const o of x.o){if(o.done||!['fight','elite','gate'].includes(o.t)||!exSeen(x,o)||o.rm&&!(o.up>=1))continue;const d=exDist(o,x);if(d<EX_REACH&&(!best||d<best.d))best={o,d}}
 if(best)EXST.ang=Math.atan2(best.o.x-x.p[0],-(best.o.y-x.p[1]));const me=document.getElementById('exme');if(me)me.style.setProperty('--a',(EXST.ang||0)+'rad');
 exSlashAnim();try{EXSF.swing()}catch(e){}if(best)exStrike(best.o)}
/* flat maps: cut mark + sparks on the foe that is hit (the 3D maps draw their own: mkHit in tools/three/ex3d-slash.js). k 1 = cut, 2 = blocked: short scratch, more sparks */
let EXCUTS=1;function exCutMark(el,k){if(typeof EX3!=='undefined'&&EX3.on)return;EXCUTS=-EXCUTS;const r=(EXST.ang||0)+EXCUTS*(k===2?.55:.42);let h='';
 for(let i=0;i<(k===2?12:9);i++){const u=k===2?0:(i/8-.5)*110,s=40+Math.random()*110;h+=`<b style="--u:${u.toFixed(0)}px;--x:${(u+(k===2?(Math.random()-.4)*220:-s)).toFixed(0)}px;--y:${((Math.random()-.5)*130).toFixed(0)}px;--t:${(.24+Math.random()*.2).toFixed(2)}s"></b>`}
 /* beside the foe, not inside it: it has to lie over No.37's own crescent */el.insertAdjacentHTML('afterend',`<span class="xcut k${k}" style="left:${el.style.left};top:${el.style.top};rotate:${r.toFixed(2)}rad"><i></i><u></u>${h}</span>`);const c=el.nextElementSibling;setTimeout(()=>c.remove(),700)}
/* a slash (or a dash) reached foe o */
function exStrike(o){const run=S.run,x=run.ex,wd=document.getElementById('exw');if(EXBUSY)return;if(o.rm){x.cut='';return exEnter(o)}EXBUSY=1;EXP=null;for(const k in EXK)EXK[k]=0;
 const el=wd&&wd.querySelector(`.ex-o[data-o="${o.id}"]`);if(el){el.classList.remove('xhit');void el.offsetWidth;el.dataset.hk=(o.sl||o.dz>0)&&!o.al&&!o.rv?1:2;el.classList.add('xhit');exCutMark(el,+el.dataset.hk)}
 if((o.sl||o.dz>0/* dizzy from a flying crystal, 39z-terrain.js */)&&!o.al&&!o.rv){try{smp('swordhit',.9,1)||tone(1600,.2,'square',.06,600)}catch(e){}if(wd)exPop(wd,o.x,o.y-110,TX('เฮ้ย!?'),'#ffd466',215);
  x.fs=1;x.cut='fs';setTimeout(()=>{EXBUSY=0;exEnter(o)},280/* was 160: the ink scene covered the foe before the cut on it could be seen (TUM 25 Dec) */);return}
 try{smp('sparry',.8,1)||tone(1800,.25,'square',.06,900);smp('alert',.85,1)}catch(e){}if(wd)exPop(wd,o.x,o.y-110,TX('เคร้ง! ดวลดาบ!'),'#bff6ff',215);
 const ld=exDuelLoad(o);setTimeout(()=>exDuel(o,ld,run.hp<=1,win=>{if(win){x.fs=1;x.cut='fs'}else{x.cut='amb';if(run.hp>1){run.hp--;x.ambHp=1}else x.ambHp=0}EXBUSY=0;exEnter(o)}),o.rv?1100:650/* one cut: short all the way */)}
/* ---- sword duel overlay ---- */
/* habit of each foe in the duel: feint = fakes first, lock = blade lock, volley = 3 shots. flip = the art looks right; noLunge = the lunge art is a big close-up, keep the angry pose.
   eye = [x, y, height] of the eyes in the angry art, for the "inner voice" close-up. one = the foe has a single picture */
const EXDF={reaper:{style:'feint',eye:[.5,.5,.3]},raven:{style:'feint',noLunge:1,eye:[.5,.55,.42]},varuna:{style:'feint',eye:[.53,.1,.17]},goliath:{style:'lock',eye:[.5,.38,.3]},orcus:{style:'lock',eye:[.5,.1,.2]},x9:{style:'lock',noLunge:1,eye:[.39,.23,.24]},
 crab:{style:'lock',noLunge:1,one:1,eye:[.5,.43,.3]},hornet:{style:'volley',noLunge:1,eye:[.5,.5,.42]},mars:{style:'volley',flip:1,eye:[.4,.09,.18]},gonggong:{style:'volley',flip:1,noLunge:1,eye:[.47,.1,.2]}};
const EXDH={guard:'guard',parryUp:'parry_up',parryDown:'parry_down',phone:'parry_phone',onigiri:'parry_onigiri',nolook:'parry_nolook',flip:'parry_backflip',iaiCrouch:'iai_crouch',dash:'iai_dash',postCrouch:'post_crouch'},
 EXDP=['boom','bowl','bowlcut','chashu','clap','clapstick','clump','cup','cup_en','dice','duck','duckhat','egg','naruto','nori','phone','puddle','stamp','stick','strand','timer'].filter(k=>k!==(LANG==='th'?'cup_en':'cup'));
const EXDB={ignis:['story/ignis_approach','fight/fire_ruins'],zephyra:['story/zephyra_approach','fight/wind_village'],voltis:['story/voltis_approach','fight/thunder_plain'],terra:['story/terra_approach','fight/earth_chasm']};
const exLd=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>r(null);i.src=s});
/* Duel pictures (TUM 25 Dec: the rival skipped its long duel). Before, the duel waited for ALL ~30 pictures and was dropped without a word when a single one was late.
   Now only two are a must, No.37's guard pose and the foe itself; every other picture has a stand-in and gets EXD_OPT ms. Test: tools/playtest/rival-duel.mjs */
const EXD_OPT=2500,EXD_MUST=8000,EXDI={},exCap=(p,ms)=>Promise.race([p,new Promise(r=>setTimeout(()=>r(null),ms))]);
/* one picture, asked for once and kept. Failed = asked again next time; stuck for 4 s = asked again under another address */
function exDImg(s){let e=EXDI[s];if(e&&e.im)return Promise.resolve(e.im);if(e&&!e.bad&&performance.now()-e.t<4000)return e.p;const u=e&&!e.bad?s+'?r='+(e.n=(e.n||0)+1):s;e=EXDI[s]=Object.assign(e||{},{t:performance.now(),bad:0});
 const p=e.p=exLd(u).then(i=>{if(i)e.im=i;else if(e.p===p)e.bad=1;return e.im||null});return p}
/* a must: a second request goes out when the first one hangs */
const exDMust=s=>exCap(Promise.race([exDImg(s).then(i=>i||new Promise(r=>setTimeout(r,700)).then(()=>exDImg(s))),new Promise(r=>setTimeout(r,4100)).then(()=>exDImg(s)).then(i=>i||new Promise(()=>{}))]),EXD_MUST);
/* No.37's poses + the joke props: asked for early (first time a plain foe is on the map), so a duel opens with no wait */
let EXDA=0;const exDH=f=>`art/heroes/c37_duel/${f}.webp`,exDP=k=>`art/ui/duel/${k}.webp`;
function exDuelArt(){EXDA=1;return Promise.all([...Object.values(EXDH),'smirk'].map(f=>exDImg(exDH(f))).concat(EXDP.map(k=>exDImg(exDP(k)))))}
/* what is here now, with stand-ins for the rest (a pose = the guard pose, a prop = an empty picture) */
function exDuelHero(guard){const im=s=>(EXDI[s]||{}).im,hero={},props={},no=document.createElement('canvas');no.width=no.height=1;for(const k in EXDH)hero[k]=im(exDH(EXDH[k]))||guard;for(const k of EXDP)props[k]=im(exDP(k))||no;return{hero,props,smirk:im(exDH('smirk'))||guard}}
/* the rival's own pictures, asked for as soon as its map opens (exView) */
function exRvWarm(x){const o=x.o.find(q=>q.rv&&!q.rm&&!q.done);if(!o||EXRV.w===o.mid+S.run.pi)return;EXRV.w=o.mid+S.run.pi;const pi=S.run.pi;setTimeout(()=>{if(!S.run||S.run.pi!==pi)return;exDuelArt();const[img,D]=exDuelD(o);exDuelPs(D).forEach(p=>exDImg(exDuelSrc(img,p)));exDuelBgs(PLANETS[pi]).forEach(exDImg)},1200)}
/* foe picture at duel size; the faint haze left by background removal is cut off */
function exDuelCut(im,h,trim){if(trim){/* art with a wide empty margin (crab): keep only the drawn part, so it stands on its shadow */const t=document.createElement('canvas');t.width=im.width;t.height=im.height;const g=t.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);let x0=t.width,x1=0,y0=t.height,y1=0;try{const p=g.getImageData(0,0,t.width,t.height).data;for(let i=3,n=0;i<p.length;i+=4,n++)if(p[i]>60){const x=n%t.width,y=n/t.width|0;if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}}catch(e){}
  if(x1>x0&&y1>y0){const c=document.createElement('canvas');c.width=x1-x0+1;c.height=y1-y0+1;c.getContext('2d').drawImage(im,-x0,-y0);im=c}}
 const k=Math.min(1,h/im.height),c=document.createElement('canvas');c.width=Math.round(im.width*k);c.height=Math.round(im.height*k);const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(im,0,0,c.width,c.height);
 try{const d=x.getImageData(0,0,c.width,c.height),p=d.data;for(let i=3;i<p.length;i+=4)if(p[i]&&p[i]<245)p[i]=Math.max(0,(p[i]-40)*1.244);x.putImageData(d,0,0)}catch(e){}return c}
const exDuelPs=D=>D.one?['base']:['base','angry','lunge','dazed'].filter(p=>p!=='lunge'||!D.noLunge),exDuelSrc=(img,p)=>p==='base'?img:img.replace(/\.webp$/,'_'+p+'.webp');
async function exDuelFoe(img,D){const out={},ps=exDuelPs(D),ims=await Promise.all(ps.map(p=>p==='base'?exDMust(img):exCap(exDImg(exDuelSrc(img,p)),EXD_OPT)));
 ps.forEach((p,i)=>{if(ims[i])out[p]=exDuelCut(ims[i],D.hq||460,D.one)});if(!out.base)return null;
 const a=ims[ps.indexOf('angry')]||ims[0],[ex,ey,eh]=D.eye,h=Math.round(a.height*eh),w=Math.min(a.width,Math.round(h*2.6)),c=document.createElement('canvas');c.width=w;c.height=h;c.getContext('2d').drawImage(a,-(a.width*ex-w/2),-(a.height*ey-h/2));out.eyes=c;return out}
const exDuelBgs=pl=>(EXDB[pl.id]||[pl.el,pl.el]).map(f=>`art/bg/${f}.webp`);
async function exDuelBg(pl){const[w,t]=await Promise.all(exDuelBgs(pl).map(s=>exCap(exDImg(s),EXD_OPT)));if(w||t)return[w||t,t||w];const c=document.createElement('canvas');c.width=64;c.height=64;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,0,64);g.addColorStop(0,'#1b2a4a');g.addColorStop(1,'#5a3a4a');x.fillStyle=g;x.fillRect(0,0,64,64);return[c,c]}
function exDuelD(o){const img=o.img||exImg(o),id=(img.match(/foes\/([a-z0-9]+)\.webp/)||[])[1]||'';return[img,Object.assign({id},EXDF[id]||{style:'volley',noLunge:1,eye:[.5,.3,.3]},o.rv&&!window.LOW?{hq:640}:0)]}
/* load what one duel needs; null only when No.37 or the foe itself cannot be had (offline) */
async function exDuelLoad(o){const[img,D]=exDuelD(o),pl=PLANETS[S.run.pi],
 fonts=document.fonts?Promise.all([500,600,700,800].map(w=>document.fonts.load(w+' 20px Kanit','ดวล A'))).catch(()=>0):0,[guard,foe,bg]=await Promise.all([exDMust(exDH('guard')),exDuelFoe(img,D),exDuelBg(pl),Promise.race([fonts,new Promise(r=>setTimeout(r,900))]),exCap(exDuelArt(),EXD_OPT)]);if(!guard||!foe)return null;
 const A=exDuelHero(guard);return{D,pl,art:{hero:A.hero,props:A.props,smirk:A.smirk,foe,bg:bg[0],bgTall:bg[1]}}}
let EXDON=0;
/* ---- one cut + the rival of the planet (TUM 23 Dec: full duels got dull when met often) ----
   Every plain foe is a one-cut duel (opt.one, about 5 s). One foe per planet, the seal keeper of the first zone, is the rival: full duel, same foe every run.
   P.exRv[planet] = { id: foe, n: duels, win, lose, last: finisher it wrote down, cuts: last 3 finishers, lost: No.37 lost the last one }. Results are the same as before. */
const EXRV={u:{}};
const exRvOf=o=>o&&o.rv&&!o.rm?(P.exRv||{})[PLANETS[S.run.pi].id]||null:null;
/* called at the end of exGen and for runs saved before this: marks the keeper and gives it the foe we already know */
function exRvFix(x){if(x.o.some(o=>o.rv))return;const o=x.o.find(q=>q.seal&&q.z===0&&!q.rm);if(!o)return;o.rv=1;const pl=PLANETS[S.run.pi].id,v=(P.exRv||{})[pl];if(!v||o.done||!v.id||v.id===o.mid)return;
 const m=ELITES.find(q=>q.id===v.id);if(!m)return;const sw=x.o.find(q=>q!==o&&q.t==='elite'&&!q.rm&&!q.done&&q.mid===m.id);if(sw){sw.mid=o.mid;sw.img=o.img}o.mid=m.id;o.img=foeSrc(m)}
/* its picture on the map with the scars and duck plasters it got from us */
function exRvImg(o){const v=exRvOf(o);if(!v||!(v.cuts||[]).length)return'';const k=o.mid+v.cuts.join();if(EXRV.u[k]!=null)return EXRV.u[k];EXRV.u[k]='';
 Promise.all([exLd(o.img),exLd('art/ui/duel/duck.webp')]).then(([im,duck])=>{if(!im||!window.XDuel)return;const c=XDuel.wounded({foe:{base:exDuelCut(im,460)},props:{duck}},v).base;c.toBlob(b=>{if(!b)return;EXRV.u[k]=URL.createObjectURL(b);const i=document.querySelector(`.ex-o[data-o="${o.id}"]>img`);if(i)i.src=EXRV.u[k]})}).catch(()=>{});return''}
/* the yellow sign over the rival (2D map: in the foe itself; 3D map: ex3Tick puts the same sign on the overlay) */
const exRvSign=o=>{const v=exRvOf(o);return`<span class="rvs"><b>${TX('คู่ปรับ')}</b>${v&&v.n?`<i>${TX('นัดที่')} ${v.n+1}</i>`:''}</span>`};
function exRvEnd(o,win,st){const id=PLANETS[S.run.pi].id,A=P.exRv=P.exRv||{},v=A[id]=A[id]||{id:o.mid,n:0,win:0,lose:0,cuts:[],last:null};v.n++;v.lost=win?0:1;
 if(win){v.win++;if(st&&st.fin){v.last=st.fin;v.cuts=[...v.cuts,st.fin].slice(-3)}}else v.lose++;try{saveP()}catch(e){}}
/* open the duel. ld = exDuelLoad(o), started while the "Enemy Alert" plays */
/* the duel could not open. The rival never turns into a plain fight without a word: No.37 steps back and can try again; the second time in a row the fight opens, and says why.
   A plain foe: the fight, as a won duel (never punish the player for it). The reason stays in localStorage 'ddr3-duelmiss' */
function exDuelMiss(o,why,done){console.warn('duel not opened:',why);LS.set('ddr3-duelmiss',{why:String(why).slice(0,200),foe:o.mid,rv:o.rv?1:0,pi:S.run.pi,t:Date.now()});if(!o.rv||o.rm)return done(true);
 o.dm=(o.dm||0)+1;if(o.dm>1){o.dm=0;bigText(TX('เน็ตสะดุด!'),'red',TX('โหลดฉากดวลไม่ได้ รอบนี้เข้าไฟต์เลย'));return setTimeout(()=>done(true),900)}
 const x=S.run.ex,W=EXW[PLANETS[S.run.pi].id],dx=W.start[0]-o.x,dy=W.start[1]-o.y,d=Math.hypot(dx,dy)||1;x.p=[Math.max(40,Math.min(W.w-40,o.x+dx/d*230)),Math.max(60,Math.min(W.h-40,o.y+dy/d*230))];x.gr=2.5;EXBUSY=0;bigText(TX('เน็ตสะดุด!'),'red',TX('เข้าหาคู่ปรับอีกครั้งเพื่อดวล'))}
async function exDuel(o,ld,safe,done){let why='pictures';const L=await exCap(ld.catch(e=>{why=e;return null}),EXD_MUST+1500);
 if(!L||typeof XDuel!=='function')return exDuelMiss(o,L?'no XDuel':why,done);o.dm=0;
 const n=P.exDuel2||0;P.exDuel2=n+1;/* counted afresh: everyone gets the slower first duel once (P.exDuel = the old arrow duel) */P.exDuelSeen=P.exDuelSeen||{};try{saveP()}catch(e){}
 const rv=o.rv&&!o.rm,v=exRvOf(o)||{},rv1=rv&&!Object.keys(P.exRv||{}).length;/* the first full duel ever explains itself slowly, like the first one-cut */
 const host=document.createElement('div'),pc=!exPhoneUI(),map=document.getElementById('exv');let d=null,told=0;
 /* TUM 23 Dec "a second scene after the duel makes the fight wait too long": no ink scene after a duel. The duel itself is the cover (EXDJ, exJoin in 39y-join.js):
    decided() builds the fight while the closing joke plays, end() opens the last picture onto it */
 const free=()=>{EXDON=0;if(map)map.style.visibility=''},decided=(w,st)=>{if(told)return;told=1;if(rv)exRvEnd(o,w,st);EXDJ=1;free();try{done(w)}finally{EXDJ=0}},end=(w,st)=>{decided(w,st);exDuelOpen(host,d)};
 EXDON=1;if(map)map.style.visibility='hidden';/* no hidden animations while the duel runs */host.className='exd';document.body.appendChild(host);
 try{d=host._d=XDuel(host,{foe:Object.assign({name:(exMob(o)||{}).n||TX(o.nm||'')},L.D),art:L.art,planet:L.pl.id,sk:o.sk,first:rv?rv1:!n,fast:o.t==='elite'||o.t==='gate',one:!rv,planetName:L.pl.n,rival:rv?{n:(v.n||0)+1,win:v.win||0,lose:v.lose||0,last:v.last||null,cuts:v.cuts||[],lost:!!v.lost}:null,seen:P.exDuelSeen,onSeen:()=>{try{saveP()}catch(e){}},safe,decided,
  calm:!!(window.LOW||matchMedia('(prefers-reduced-motion:reduce)').matches),dpr:window.LOW?1:window.LITE?1.5:2,keys:pc,keyHint:pc&&n<3,mute:()=>!!P.mute,ac,smp:(k,v,r)=>smp(k,v,r)},end)}catch(e){console.error(e);if(told){host.remove();hjGo()}else{free();host.remove();exDuelMiss(o,e,done)}}}
/* the duel's last picture, cut along one slash: the two halves slide off and the fight under them is already running */
let EXDJ=0;
function exDuelOpen(host,d){const w=()=>{if(!hjReady())return setTimeout(w,40);const cv=d&&d.cv;let cut=null;
 try{if(cv&&cv.width&&host.isConnected){cut=document.createElement('div');cut.className='exd-cut';for(const k of['a','b']){const c=document.createElement('canvas');c.className=k;c.width=cv.width;c.height=cv.height;c.getContext('2d').drawImage(cv,0,0);cut.appendChild(c)}cut.appendChild(document.createElement('i'))}}catch(e){cut=null}
 try{d&&d.destroy()}catch(e){}if(cut){document.body.appendChild(cut);setTimeout(()=>cut.remove(),460);try{smp('eswish',.5,1.2)}catch(e){}}host.remove();hjGo()};w()}
/* NOVA lines when a plain foe is the nearest thing */
function exStrikeNova(o){if(o.rv&&!o.rm){const v=exRvOf(o),k=TX(exSlKey());return v&&v.last?['scheming',TX('คู่ปรับเก่า! {k} ดวลเลย แต่อย่าใช้ท่าเดิมนะคะ').replace('{k}',k)]:['thinking',TX('ติดป้าย = คู่ปรับประจำดาว! {k} เพื่อดวล').replace('{k}',k)]}if(!exSkOn(o))return null;const key=exSlKey();
 if(o.al)return['worried',`มันไล่เรามาแล้ว! ${key} ฟันก่อนมันชน ไม่งั้นโดนซุ่มค่ะ`];
 if(o.sl)return['happy',`${EXSK[o.sk||'sleep'].nv} ${key} ฟันเลย = ได้ตีก่อนค่ะ`];
 return['thinking',`รอให้มันเผลอ (ฟองทอง) แล้วค่อยฟันดีมั้ยคะ? ฟันตอนนี้ต้องดวลดาบนะ`]}
/* keys: F / J / K = slash */
if(typeof document!=='undefined'&&document.addEventListener)addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;if(!['KeyF','KeyJ','KeyK'].includes(e.code))return;
 if(S.screen!=='cmap'||!S.run||!exOn(S.run)||!document.getElementById('exv')||JF||document.querySelector('.exd'))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;e.preventDefault();exSlash()});
