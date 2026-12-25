/* ============================================================================
   STARLIGHT WARP: ARK LUMEN TRANSIT (trial, Dec 2026)
   ~50 s top-down auto-fire ship minigame played between two stars. Self-contained module:
     WARP.play(opts, done)  ->  done({coins, o2, ace, kills, skipped, emergency})
   opts: {from:{n,el,ic}, to:{n,el,ic}, wings:[img urls], mute:bool, onMute(fn), tx(fn)}
   Game hook (story, rewards, bot skip): js/src/39l-warp.js. Styles: css/warp.css.
   Based on the Gemini prototype ui-mockups/antigravity-v2/05-starlight-warp.html; gameplay changes:
   - bell hits only count once per 0.22 s, so colours step up visibly (was rainbow in 0.8 s)
   - coin values tuned to the GDD range (60-250) instead of 500-850
   - mouse click no longer fires PULSE by accident (SPACE / button / 2-finger tap)
   - captain wing-bits shoot, route hazard (lava rocks split into embers), bell progress pips
   - html.low: no glow shadows, fewer stars/particles, DPR 1; sprites pre-rendered once; object pools
   ========================================================================== */
(function(){
'use strict';
const CFG={dur:120,p2:36,p3:105,/* TUM 15 Dec: 2 min (was 50 s); warp-gate sprint = last 15 s */hullMax:3,invuln:1.45,core:9,fire:.13,fireOD:.08,bellCD:.22,
 bell:{cyan:2,emerald:4,rainbow:6},odSec:5.5,spreadSec:10.5,o2Cap:20,coinCap:250,skipCoins:45,
 bellGold:20,o2Cap1:5,o2Bell:8};
/* one theme per star route (TUM 12 Dec: every route must feel different). o.route picks it; default ember.
   hz = the route's own hazard, active from phase 2 (CFG.p2) until the warp gate. */
const ROUTES={
 ember:{zone:'EMBER BELT',th:'วงแหวนเพลิง',ic:'🌋',c:'#ff7a2b',
  tip:'หินลาวา: ยิงแตกแล้วมีสะเก็ดไฟพุ่งออก 2 ข้าง',p2:'เข้าสู่แถบวงแหวนเพลิงแล้ว! ระวังหินลาวาแตกเป็นสะเก็ด กับฝูงโดรนนะ!'},
 cyclone:{zone:'CYCLONE DRIFT',th:'กระแสลมสุริยะ',ic:'🌪',c:'#5fffd2',
  tip:'ลมสุริยะ: ลูกศรขอบจอเตือนก่อน 1 วิ แล้วลมจะผลักยานไปทางนั้น · กังหันร้างลอยตามลม',p2:'เข้ากระแสลมสุริยะแล้ว! ดูลูกศรขอบจอ ลมจะผลักยานไปทางนั้นนะ!'},
 ion:{zone:'ION FIELD',th:'สนามประจุไฟฟ้า',ic:'⚡',c:'#ffe14a',
  tip:'ทุ่น EMP: มาเป็นคู่ เส้นกะพริบ = สายฟ้ากำลังติด ยิงทุ่นลูกไหนก็ได้ให้แตกเพื่อตัดสาย',p2:'สนามประจุไฟฟ้า! ทุ่น EMP คู่จะยิงสายฟ้าเชื่อมกัน ยิงทุ่นให้แตกก่อนสายฟ้าติด!'}};
const WIND={every:7.2,warn:1.1,act:1.9,push:320,steer:5},ION={every:6.4,warn:1.2,hp:4,vy:95};
const BELL_SCALE=[523.25,587.33,659.25,783.99,880,1046.5,1174.66];
const $=(r,s)=>r.querySelector(s);
let A=null; // active run state (null when not playing)

/* ---------- image cache (pre-rendered small sprites) ---------- */
const IMG={};
/* PLASMA BOLT shots (TUM 21 Dec picked option A): Brackeys CC0 trace/shard textures (art/fx/vfx) tinted once with gradients
   (cyan -> blue outer, white core), soft code-made glow (glow.webp has 4-point spikes = no). Drawn additive. html.low: no glow. */
let SHOT=null;
function shotArt(){if(SHOT)return SHOT;const tr=img('art/fx/vfx/trace.webp'),sh=img('art/fx/vfx/shard.webp');if(!(tr.complete&&tr.naturalWidth&&sh.complete&&sh.naturalWidth))return null;
 const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
 const tint=(im,w,h,stops,rad)=>{const c=cv(w,h),x=c.getContext('2d');x.drawImage(im,0,0,w,h);x.globalCompositeOperation='source-in';
  const g=rad?x.createRadialGradient(w/2,h/2,0,w/2,h/2,Math.max(w,h)/2):x.createLinearGradient(0,0,0,h);for(const [o,cl] of stops)g.addColorStop(o,cl);x.fillStyle=g;x.fillRect(0,0,w,h);return c};
 const glow=stops=>{const c=cv(64,64),x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);for(const [o,cl] of stops)g.addColorStop(o,cl);x.fillStyle=g;x.fillRect(0,0,64,64);return c};
 SHOT={out:tint(tr,40,120,[[0,'rgba(56,242,255,0)'],[.35,'#38f2ff'],[1,'#3a6aff']]),core:tint(tr,16,90,[[0,'rgba(255,255,255,0)'],[.3,'#ffffff'],[1,'#bff9ff']]),
  gold:tint(tr,24,90,[[0,'rgba(255,179,90,0)'],[.4,'#ffb35a'],[1,'#fff1b8']]),shard:tint(sh,48,48,[[0,'#ffffff'],[1,'#6ef7ff']],1),
  glow:glow([[0,'rgba(255,255,255,.95)'],[.25,'rgba(150,250,255,.7)'],[.6,'rgba(56,160,255,.25)'],[1,'rgba(58,106,255,0)']]),
  glowG:glow([[0,'rgba(255,246,208,.9)'],[.45,'rgba(255,179,90,.5)'],[1,'rgba(255,90,30,0)']])};return SHOT}
function img(src){if(IMG[src])return IMG[src];const i=new Image();i.decoding='async';i.src=src;IMG[src]=i;return i}
function sprite(src,w,h,dpr,round){const key=src+'|'+w+'|'+dpr+'|'+(round?1:0),c=sprite.c||(sprite.c={});if(c[key])return c[key];
 const im=img(src);if(!im.complete||!im.naturalWidth)return null;
 const cv=document.createElement('canvas');cv.width=Math.ceil(w*dpr);cv.height=Math.ceil(h*dpr);const g=cv.getContext('2d');g.scale(dpr,dpr);
 if(round){g.save();g.beginPath();g.arc(w/2,h/2,w/2,0,7);g.clip();const s=Math.min(im.naturalWidth,im.naturalHeight);g.drawImage(im,(im.naturalWidth-s)/2,0,s,s,0,0,w,h);g.restore();
  g.strokeStyle='#ffd466';g.lineWidth=2;g.beginPath();g.arc(w/2,h/2,w/2-1,0,7);g.stroke()}
 else{const r=Math.min(w/im.naturalWidth,h/im.naturalHeight),dw=im.naturalWidth*r,dh=im.naturalHeight*r;g.drawImage(im,(w-dw)/2,(h-dh)/2,dw,dh)}
 return c[key]=cv}
/* star-fighter art (four-point star, ImagineArt, TUM picked design 3 on 15 Dec 2026; sprite = straight top-down of concept 3); vector sprite below is the fallback until it loads */
const SHIP_N='art/warp/n/ship.webp',SHIP_ART='art/warp/ship.webp',WINGX=72;/* wingman offset: outside the star ship's wing tips */
/* banking: the top-down art squeezes sideways and the low wing darkens (a fake roll, so the ship always stays the same drawing) */
function shipRoll(im,side){const k='roll'+side;if(sprite[k])return sprite[k];const w=im.naturalWidth,h=im.naturalHeight,cv=document.createElement('canvas');cv.width=w;cv.height=h;const g=cv.getContext('2d');
 g.drawImage(im,0,0);g.globalCompositeOperation='source-atop';const gr=g.createLinearGradient(0,0,w,0);
 if(side<0){gr.addColorStop(0,'rgba(8,14,40,.55)');gr.addColorStop(.5,'rgba(8,14,40,0)');gr.addColorStop(.8,'rgba(255,255,255,0)');gr.addColorStop(1,'rgba(255,255,255,.18)')}
 else{gr.addColorStop(0,'rgba(255,255,255,.18)');gr.addColorStop(.2,'rgba(255,255,255,0)');gr.addColorStop(.5,'rgba(8,14,40,0)');gr.addColorStop(1,'rgba(8,14,40,.55)')}
 g.fillStyle=gr;g.fillRect(0,0,w,h);return sprite[k]=cv}
/* ARK LUMEN seen from above, drawn once (the ARK art is a full scene, not a sprite) */
function shipSprite(dpr){const k='ship'+dpr;if(sprite[k])return sprite[k];const w=80,h=92,cv=document.createElement('canvas');cv.width=w*dpr;cv.height=h*dpr;
 const g=cv.getContext('2d');g.scale(dpr,dpr);g.translate(w/2,h/2);
 const hull=g.createLinearGradient(-30,0,30,0);hull.addColorStop(0,'#5d6678');hull.addColorStop(.35,'#d9dee8');hull.addColorStop(.5,'#f4f6fa');hull.addColorStop(.65,'#c9ced9');hull.addColorStop(1,'#4c5466');
 g.fillStyle=hull;g.strokeStyle='#1a2233';g.lineWidth=1.6;
 g.beginPath();g.moveTo(0,-44);g.lineTo(12,-30);g.lineTo(16,-6);g.lineTo(36,14);g.lineTo(34,26);g.lineTo(16,22);g.lineTo(12,38);g.lineTo(-12,38);g.lineTo(-16,22);g.lineTo(-34,26);g.lineTo(-36,14);g.lineTo(-16,-6);g.lineTo(-12,-30);g.closePath();g.fill();g.stroke();
 g.strokeStyle='#ff5a4a';g.lineWidth=1.4;g.beginPath();g.moveTo(-14,-4);g.lineTo(-32,14);g.moveTo(14,-4);g.lineTo(32,14);g.stroke();
 g.fillStyle='#2a3245';g.fillRect(-3,-36,6,26);
 const core=g.createRadialGradient(0,8,1,0,8,15);core.addColorStop(0,'#fff');core.addColorStop(.35,'#7ffbff');core.addColorStop(.75,'rgba(56,242,255,.55)');core.addColorStop(1,'rgba(56,242,255,0)');
 g.fillStyle=core;g.beginPath();g.arc(0,8,15,0,7);g.fill();
 g.strokeStyle='#38f2ff';g.lineWidth=1.5;g.beginPath();g.arc(0,8,10,0,7);g.stroke();
 g.fillStyle='#38f2ff';g.fillRect(-10,34,6,5);g.fillRect(4,34,6,5);
 return sprite[k]=cv}

/* ---------- tiny synth (bell chimes + sfx) ---------- */
let AC=null;
function sfx(f,d,type,vol,to){if(!A||A.muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+d);
 g.gain.setValueAtTime(vol||.07,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+d+.01)}catch(e){}}

/* Coin pickup sample (TUM 15 Dec): audio/sfx/coin.mp3 decoded once into a buffer. Coins come in streams, so at most one
   play per 45 ms, with a slight random pitch so a run of pickups doesn't sound machine-gunned. Falls back to the old chime. */
let coinBuf=null,coinReq=0,coinLast=0;
function coinLoad(){if(coinReq)return;coinReq=1;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 fetch('audio/sfx/coin.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(d=>{coinBuf=d}).catch(()=>{})}catch(e){}}
function coinSfx(){if(!A||A.muted)return;if(!coinBuf){coinLoad();sfx(1046,.06,'sine',.035,1318);return}
 try{if(AC.state==='suspended')AC.resume();const t=AC.currentTime;if(t-coinLast<.045)return;coinLast=t;
 const src=AC.createBufferSource(),g=AC.createGain();src.buffer=coinBuf;src.playbackRate.value=.96+Math.random()*.08;g.gain.value=.32;
 src.connect(g);g.connect(AC.destination);src.start(t)}catch(e){}}

/* Impact sounds by material (TUM 22 Dec: meteors, metal and enemies must sound different when shot). Files audio/sfx/hit/<mat>.mp3
   (shot lands) and <mat>_x.mp3 (breaks), made by tools/sfx/gen_hits.py. HITK: object kind -> [hit file, break file, pitch].
   Guns fire up to 12 volleys a second, so each file plays at most once per 60 ms (breaks 45 ms), quiet for hits and louder for breaks. */
const HITK={rock:['rock','rock_x',1],big:['rock','rock_x',.72],junk:['metal','metal_x',1],lava:['rock','lava_x',.8],crystal:['crys','crys_x',1],
 mine:['metal','metal_x',.76],fan:['metal','metal_x',1.35],pod:['metal','metal_x',1.6],drone:['foe','foe_x',1]};
const HITB={},HITT={};let hitReq=0;
function hitLoad(){if(hitReq)return;hitReq=1;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 for(const n of new Set(Object.values(HITK).flatMap(k=>[k[0],k[1]])))fetch('audio/sfx/hit/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(d=>{HITB[n]=d}).catch(()=>{})}catch(e){}}
function hitSfx(e,brk){if(!A||A.muted)return;const k=HITK[e.v||(e.big?'big':e.k)]||HITK.rock,n=k[brk?1:0],b=HITB[n];
 if(!b){hitLoad();if(brk)sfx(240,.12,'square',.05,90);return}
 try{if(AC.state==='suspended')AC.resume();const t=AC.currentTime;if(t-(HITT[n]||-1)<(brk?.045:.06))return;HITT[n]=t;
 const src=AC.createBufferSource(),g=AC.createGain();src.buffer=b;src.playbackRate.value=k[2]*(.94+Math.random()*.12);g.gain.value=k[0]==='foe'?(brk?.5:.24):brk?.3:.13;/* enemies hit harder than scenery */
 src.connect(g);g.connect(AC.destination);src.start(t)}catch(e){}}

/* The ship's own gun (TUM 25 Dec): soft plasma pulse, one file per gun level (audio/sfx/shot/, made by tools/sfx/gen_shots.py): twin = 2 bullets,
   fan = 3-5 bullets, od = overdrive. One play per volley, kept under the music and the hit sounds, pitch and level drift a little so
   7-12 shots a second do not sound like a machine. Falls back to the old faint blip while loading. */
const SHOTK={twin:.22,fan:.25,od:.2},SHOTB={};let shotReq=0;
function shotLoad(){if(shotReq)return;shotReq=1;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 for(const n in SHOTK)fetch('audio/sfx/shot/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(d=>{SHOTB[n]=d}).catch(()=>{})}catch(e){}}
function shotSfx(p){if(!A||A.muted)return;const n=p.od>0?'od':p.spread>=3?'fan':'twin',b=SHOTB[n];if(!b){shotLoad();sfx(p.od>0?780:620,.04,'triangle',.02,340);return}
 try{if(AC.state==='suspended')AC.resume();const src=AC.createBufferSource(),g=AC.createGain();src.buffer=b;src.playbackRate.value=.95+Math.random()*.1;
 g.gain.value=SHOTK[n]*(.88+Math.random()*.24);src.connect(g);g.connect(AC.destination);src.start()}catch(e){}}

/* NOVA PULSE ultimate hit (TUM 19 Dec "SFX ที่สะใจตอนกด Ultimate"): ~1.6 s, all synthesized, no file.
   suck-in riser → sub boom + gritty blast sweeping down → detuned power chord → bright rising chime with echo → airy tail.
   ultSynth(ctx, out, t0, low) is pure Web Audio so it can also be rendered offline for a preview file. low = fewer layers. */
function ultSynth(C,out,t0,low){
 const nz=d=>{const b=C.createBuffer(1,Math.floor(C.sampleRate*d),C.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1;const s=C.createBufferSource();s.buffer=b;return s};
 const env=(g,t,a,v,d)=>{g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d)};
 const sh=C.createWaveShaper(),cu=new Float32Array(1024);for(let i=0;i<1024;i++){const x=i/511.5-1;cu[i]=Math.tanh(x*3.2)}sh.curve=cu;
 const bus=C.createGain();bus.gain.value=.55;const comp=C.createDynamicsCompressor();comp.threshold.value=-14;comp.ratio.value=6;comp.attack.value=.002;comp.release.value=.25;bus.connect(comp);comp.connect(out);
 const T=t0+.14;/* impact time */
 {const n=nz(.16),f=C.createBiquadFilter(),g=C.createGain();f.type='bandpass';f.Q.value=3;f.frequency.setValueAtTime(500,t0);f.frequency.exponentialRampToValueAtTime(5200,T);/* suck-in riser */
  g.gain.setValueAtTime(.0001,t0);g.gain.exponentialRampToValueAtTime(.45,T-.01);g.gain.exponentialRampToValueAtTime(.0001,T+.02);n.connect(f);f.connect(g);g.connect(bus);n.start(t0);n.stop(T+.05)}
 {const o=C.createOscillator(),g=C.createGain();o.type='sine';o.frequency.setValueAtTime(160,T);o.frequency.exponentialRampToValueAtTime(34,T+.55);env(g,T,.004,.95,.75);o.connect(g);g.connect(bus);o.start(T);o.stop(T+.85)}/* sub boom */
 {const n=nz(.9),f=C.createBiquadFilter(),g=C.createGain();f.type='lowpass';f.Q.value=1.2;f.frequency.setValueAtTime(9000,T);f.frequency.exponentialRampToValueAtTime(220,T+.8);/* blast */
  env(g,T,.003,.55,.8);n.connect(f);f.connect(sh);sh.connect(g);g.connect(bus);n.start(T);n.stop(T+.9)}
 if(!low){[[110,-9],[110,9],[164.8,-6],[220,7]].forEach(([fq,ct])=>{const o=C.createOscillator(),f=C.createBiquadFilter(),g=C.createGain();o.type='sawtooth';o.frequency.value=fq;o.detune.value=ct;/* power chord */
  f.type='lowpass';f.frequency.setValueAtTime(3800,T);f.frequency.exponentialRampToValueAtTime(400,T+1.1);env(g,T,.01,.09,1.1);o.connect(f);f.connect(g);g.connect(bus);o.start(T);o.stop(T+1.2)})}
 {const dl=C.createDelay(.5),fb=C.createGain(),wet=C.createGain();dl.delayTime.value=.11;fb.gain.value=.38;wet.gain.value=.5;dl.connect(fb);fb.connect(dl);dl.connect(wet);wet.connect(bus);/* chime + echo */
  const notes=low?[880,1319,1760]:[880,1109,1319,1760,2217,2637];notes.forEach((fq,i)=>{const t=T+.05+i*.045,o=C.createOscillator(),o2=C.createOscillator(),g=C.createGain();o.type='triangle';o.frequency.value=fq;o2.type='sine';o2.frequency.value=fq*2.01;
   env(g,t,.004,.12,.38);o.connect(g);o2.connect(g);g.connect(bus);g.connect(dl);o.start(t);o2.start(t);o.stop(t+.45);o2.stop(t+.45)})}
 if(!low){const n=nz(1.5),f=C.createBiquadFilter(),g=C.createGain();f.type='highpass';f.frequency.setValueAtTime(2500,T);f.frequency.exponentialRampToValueAtTime(7000,T+1.4);/* airy tail */
  env(g,T+.05,.08,.12,1.3);n.connect(f);f.connect(g);g.connect(bus);n.start(T);n.stop(T+1.5)}}
/* TUM 19 Dec 17:40: use TUM's own file audio/sfx/nova_ult.mp3 (0.84 s, mastered hot, so played at .45). ultSynth stays only as the
   fallback while the file is still loading or if it fails. */
let ultBuf=null,ultReq=0;
function ultLoad(){if(ultReq)return;ultReq=1;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();
 fetch('audio/sfx/nova_ult.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>AC.decodeAudioData(b,ok,no))).then(d=>{ultBuf=d}).catch(()=>{})}catch(e){}}
function ultSfx(){if(!A||A.muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();const o=AC.createGain();o.connect(AC.destination);
 if(ultBuf){const src=AC.createBufferSource();src.buffer=ultBuf;o.gain.value=.45;src.connect(o);src.start(AC.currentTime);return}
 ultLoad();o.gain.value=.5;ultSynth(AC,o,AC.currentTime+.005,!!A.low)}catch(e){}}

/* "กริ๊งๆ" bell ring (TUM 15 Dec): two quick strikes of a small metal bell. Inharmonic bell partials (1, 2.76, 5.4, 8.9)
   with a fast attack and long decay, plus a ~16 Hz shimmer so it sounds like the bell is shaking. Pitch climbs with the hit count. */
function bellRing(f){if(!A||A.muted)return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
 const t0=AC.currentTime,out=AC.createGain(),lfo=AC.createOscillator(),lg=AC.createGain();out.gain.value=1;
 lfo.frequency.value=16;lg.gain.value=.35;lfo.connect(lg);lg.connect(out.gain);out.connect(AC.destination);
 const P=A.low?[[1,.06,.55],[2.76,.025,.3]]:[[1,.06,.6],[2.76,.03,.38],[5.4,.016,.22],[8.93,.008,.12]];
 [[0,1],[.075,.7]].forEach(([dt,amp])=>{const t=t0+dt;for(const [r,v,d] of P){const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f*r*(dt?1.003:1);
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*amp,t+.004);g.gain.exponentialRampToValueAtTime(.0008,t+d);o.connect(g);g.connect(out);o.start(t);o.stop(t+d+.02)}});
 lfo.start(t0);lfo.stop(t0+.7)}catch(e){}}

/* pre-rendered offscreen sprites: zero per-frame shadowBlur, zero ctx.font style invalidation on main canvas */
const SCACHE={};
function podSprite(r,dpr,low,hit){const k=`pod|${Math.round(r)}|${dpr}|${low?1:0}|${hit?1:0}`;if(SCACHE[k])return SCACHE[k];
 const pad=low?4:24,sz=Math.ceil((r+pad)*2),cv=document.createElement('canvas');cv.width=Math.ceil(sz*dpr);cv.height=Math.ceil(sz*dpr);
 const g=cv.getContext('2d');g.scale(dpr,dpr);g.translate(sz/2,sz/2);
 if(!low){g.shadowColor='#ffd466';g.shadowBlur=20}g.fillStyle=hit?'#fff':'#ffd466';
 g.beginPath();g.moveTo(0,-r);g.lineTo(r*.85,0);g.lineTo(0,r);g.lineTo(-r*.85,0);g.closePath();g.fill();
 g.shadowBlur=0;g.fillStyle='#1c1000';g.font='800 18px Kanit,sans-serif';g.textAlign='center';g.fillText('🔔',0,7);
 return SCACHE[k]={cv,half:sz/2,sz}}
function bellSprite(tier,r,dpr,low){const k=`bell|${tier.id}|${Math.round(r)}|${dpr}|${low?1:0}`;if(SCACHE[k])return SCACHE[k];
 const pad=low?6:26,sz=Math.ceil((r+pad)*2),cv=document.createElement('canvas');cv.width=Math.ceil(sz*dpr);cv.height=Math.ceil(sz*dpr);
 const g=cv.getContext('2d');g.scale(dpr,dpr);g.translate(sz/2,sz/2);
 if(!low){g.shadowColor=tier.c;g.shadowBlur=22}
 if(tier.id==='rainbow'){const gr=g.createLinearGradient(-20,-20,20,20);gr.addColorStop(0,'#ff5fd2');gr.addColorStop(.5,'#ffd466');gr.addColorStop(1,'#5fffd2');g.fillStyle=gr}else g.fillStyle=tier.c;
 g.beginPath();g.arc(0,0,r,0,6.283);g.fill();g.strokeStyle='#fff';g.lineWidth=2.5;g.stroke();g.shadowBlur=0;
 g.fillStyle='#120a00';g.font='800 18px Kanit,sans-serif';g.textAlign='center';g.fillText(tier.id==='rainbow'?'✦':'🔔',0,6);
 return SCACHE[k]={cv,half:sz/2,sz}}
function o2Sprite(dpr){const k='o2|'+dpr;if(SCACHE[k])return SCACHE[k];
 const sz=32,cv=document.createElement('canvas');cv.width=Math.ceil(sz*dpr);cv.height=Math.ceil(sz*dpr);
 const g=cv.getContext('2d');g.scale(dpr,dpr);g.translate(sz/2,sz/2);
 g.fillStyle='#2cf5ac';g.beginPath();g.arc(0,0,13,0,6.283);g.fill();
 g.fillStyle='#042014';g.font='800 11px "Chakra Petch",sans-serif';g.textAlign='center';g.fillText('O₂',0,4);
 return SCACHE[k]={cv,half:sz/2,sz}}
function lavaGlowSprite(dpr){const k='lglow|'+dpr;if(SCACHE[k])return SCACHE[k];
 const sz=96,cv=document.createElement('canvas');cv.width=Math.ceil(sz*dpr);cv.height=Math.ceil(sz*dpr);
 const g=cv.getContext('2d');g.scale(dpr,dpr);const gr=g.createRadialGradient(sz/2,sz/2,6,sz/2,sz/2,sz/2);
 gr.addColorStop(0,'rgba(255,122,43,.65)');gr.addColorStop(.55,'rgba(255,122,43,.22)');gr.addColorStop(1,'rgba(255,122,43,0)');
 g.fillStyle=gr;g.fillRect(0,0,sz,sz);return SCACHE[k]=cv}
/* real obstacle art (art/warp/*.webp, local AI render, TUM 12 Dec): asteroid / space junk / lava / crystal.
   Pre-rendered ONCE per (art,size,dpr,low,hit) with a danger rim (red = hits you) + dark halo so it pops on the busy
   planet backdrop. Per frame it is one drawImage, same cost as before. Falls back to the old polygon until loaded. */
const OBS_ART={rock:['rock_1','rock_2','rock_3','rock_4'],junk:['junk_1','junk_2','junk_3'],lava:['lava_1','lava_2'],crystal:['crys_1','crys_2'],mine:['mine_1','mine_2'],fan:['fan_1','fan_2']};
const OBS_RIM={rock:'#ff3858',junk:'#ff3858',lava:'#ff6a2b',crystal:'#ff3858',mine:'#ff3858',fan:'#ff3858'};
function obsSrc(e){const l=OBS_ART[e.v||e.k];return l?`art/warp/${l[e.ai%l.length]}.webp`:null}
function obsSprite(e,d,dpr,low,hit){const src=obsSrc(e);if(!src)return null;const im=img(src);if(!im.complete||!im.naturalWidth)return null;
 const D=Math.round(d),k=`obs|${src}|${D}|${dpr}|${low?1:0}|${hit?1:0}`;if(SCACHE[k])return SCACHE[k];
 const pad=low?4:Math.ceil(D*.22),sz=D+pad*2,cv=document.createElement('canvas');cv.width=Math.ceil(sz*dpr);cv.height=Math.ceil(sz*dpr);
 const g=cv.getContext('2d');g.scale(dpr,dpr);
 /* silhouette tinted with the danger colour */
 const t=document.createElement('canvas');t.width=cv.width;t.height=cv.height;const tg=t.getContext('2d');tg.scale(dpr,dpr);
 tg.drawImage(im,pad,pad,D,D);tg.globalCompositeOperation='source-in';tg.fillStyle=OBS_RIM[e.v||e.k];tg.fillRect(0,0,sz,sz);
 if(!low){const h=g.createRadialGradient(sz/2,sz/2,D*.2,sz/2,sz/2,sz/2);h.addColorStop(0,'rgba(2,4,12,.55)');h.addColorStop(1,'rgba(2,4,12,0)');g.fillStyle=h;g.fillRect(0,0,sz,sz);
  g.save();g.shadowColor=OBS_RIM[e.v||e.k];g.shadowBlur=D*.16;g.globalAlpha=.75;g.drawImage(t,0,0,sz,sz);g.restore()}
 const o=Math.max(1.5,D*.025);for(let a=0;a<8;a++)g.drawImage(t,Math.cos(a*.785)*o,Math.sin(a*.785)*o,sz,sz);/* crisp outline */
 g.drawImage(im,pad,pad,D,D);
 if(hit){g.globalCompositeOperation='source-atop';g.fillStyle='rgba(255,255,255,.7)';g.fillRect(0,0,sz,sz)}
 return SCACHE[k]={cv,half:sz/2,sz}}
function bgCache(im,W,H){if(!im||!im.complete||!im.naturalWidth)return null;
 const key=im.src+'|'+W+'|'+H;if(bgCache.k&&bgCache.k[key])return bgCache.k[key];
 bgCache.k=bgCache.k||{};const cv=document.createElement('canvas');cv.width=W;cv.height=H;
 const g=cv.getContext('2d'),r=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;
 g.drawImage(im,(W-w)/2,(H-h)/2,w,h);
 if(Object.keys(bgCache.k).length>6)bgCache.k={};
 return bgCache.k[key]=cv}

/* ---------- object pools (swap-remove, no splice, no delete/dict-mode GC) ---------- */
function Pool(){this.a=[];this.free=[]}
Pool.prototype.add=function(o){const x=this.free.pop();if(x){for(const k in x)x[k]=undefined;Object.assign(x,o);this.a.push(x);return x}this.a.push(o);return o};
Pool.prototype.kill=function(i){const a=this.a,x=a[i];a[i]=a[a.length-1];a.pop();this.free.push(x)};
Pool.prototype.clear=function(){while(this.a.length)this.kill(this.a.length-1)};

function bellTier(h){return h>=CFG.bell.rainbow?{id:'rainbow',c:'#ff5fd2'}:h>=CFG.bell.emerald?{id:'emerald',c:'#2cf5ac'}:h>=CFG.bell.cyan?{id:'cyan',c:'#38f2ff'}:{id:'gold',c:'#ffd466'}}

/* ---------- DOM ---------- */
function build(o){const T=o.tx||(s=>s),RT=ROUTES[o.route]||ROUTES.ember,r=document.createElement('div');r.className='wp ui-open';r.id='warp';
 const coin='art/ui_coin.webp';
 r.innerHTML=`<canvas></canvas>
<header class="wp-hud">
 <div class="wp-left"><div class="k-glass wp-hull"><span class="wp-hull-lbl tech">HULL</span><div class="wp-gems">${'<span class="wp-gem"></span>'.repeat(CFG.hullMax)}</div></div>
  <div class="wp-buff">✦ STAR CANNON · AUTO</div></div>
 <div class="k-glass wp-center"><div class="wp-route"><span class="wp-from">${o.from.ic} ${o.from.n}</span><span class="wp-mid">0% · ${CFG.dur}s</span><span class="wp-to">${o.to.ic} ${o.to.n}</span></div>
  <div class="wp-track"><div class="wp-fill"></div><div class="wp-dot">🚀</div></div></div>
 <div class="wp-right"><div class="k-glass wp-loot"><span class="wp-li wp-coin" style="color:var(--k-gold)"><img src="${coin}" alt=""><span>0</span></span><span class="wp-li wp-o2" style="color:var(--k-emerald)">+<span>0</span> O₂</span></div>
  <button class="k-ghost wp-mini wp-pzb" title="${T('หยุดชั่วคราว')} (ESC)" aria-label="${T('หยุดชั่วคราว')}"><svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" fill="currentColor"/><rect x="9.4" y="2" width="3.6" height="12" fill="currentColor"/></svg><kbd class="k-kbd">ESC</kbd></button>
  <button class="k-ghost wp-mini wp-mute" title="${T('เปิด/ปิดเสียง')}">🔊</button><!-- TUM 16 Dec: no skip button, everyone flies the warp (2 min) --></div>
</header>
<div class="k-glass wp-radio"><img alt="" src="art/nova/happy.webp"><div><div class="wp-who tech">NOVA · WARP COMMS</div><div class="wp-txt"></div></div></div>
<button class="wp-pulse" title="${T('ระเบิดคลื่นแสงดาว')} (SPACE)"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="46" fill="none" stroke="rgba(255,255,255,0.12)" stroke-width="5"/><circle class="wp-ring" cx="50" cy="50" r="46" fill="none" stroke="#38f2ff" stroke-width="5" stroke-linecap="round" stroke-dasharray="289" stroke-dashoffset="289"/></svg>
 <span class="wp-pulse-ico">✦</span><span class="wp-pulse-lbl">PULSE</span><span class="wp-pulse-pct">0%</span><kbd class="k-kbd">SPACE</kbd></button>
<section class="wp-ov wp-start"><div class="k-glass k-glass--gold wp-modal">
 <div class="wp-kick tech">ARK LUMEN TRANSIT · ${o.from.en} ▸ ${o.to.en} · ${RT.zone}</div>
 <h1 class="wp-title">STARLIGHT WARP</h1>
 <p class="wp-sub">${T('ขับยาน {ship} ฝ่าทุ่งอุกกาบาตและฝูงโดรน {dur} วินาทีสู่{to}!').replace('{ship}','<b>ARK LUMEN</b>').replace('{dur}',CFG.dur).replace('{to}',`<b>${o.to.n}</b>`)}<br>${T('ยานยิงอัตโนมัติ')} · ${T('{bell} ก่อนบินเข้าไปเก็บ!').replace('{bell}',`<b>${T('ยิงเลี้ยง “ระฆังแสงดาว 🔔” ให้เปลี่ยนสี')}</b>`)}</p>
 <div class="wp-bells">
  <div class="wp-bc"><span class="wp-bd" style="background:#ffd466;color:#1a1000">🔔</span><b>${T('สีทอง (0-1 นัด)')}</b><small>+${CFG.bellGold} ${T('เหรียญทันที')}</small></div>
  <div class="wp-bc"><span class="wp-bd" style="background:#38f2ff;color:#041622">🔔</span><b>${T('สีฟ้า (2-3 นัด)')}</b><small>${T('ปืนกระจาย 3→5 แฉก')}</small></div>
  <div class="wp-bc"><span class="wp-bd" style="background:#2cf5ac;color:#031c12">🔔</span><b>${T('สีเขียว (4-5 นัด)')}</b><small>${T('เติมเกราะ')} +${CFG.o2Bell} O₂</small></div>
  <div class="wp-bc"><span class="wp-bd" style="background:linear-gradient(135deg,#ff5fd2,#ffd466,#5fffd2);color:#140a00">✦</span><b>${T('สีรุ้ง (6+ นัด)')}</b><small>${T('เลเซอร์รุ้ง+อมตะ {s} วิ!').replace('{s}',CFG.odSec)}</small></div>
 </div>
 <div class="wp-hz" style="--hz:${RT.c}"><span class="wp-hz-ic">${RT.ic}</span><div><b>${T(RT.th)}</b><small>${T(RT.tip)}</small></div></div>
 <button class="k-cta wp-cta wp-go"><span>${T('ออกเดินทางสู่ {p}').replace('{p}',o.to.en)} ▸▸</span><kbd class="k-kbd">SPACE</kbd></button>
 <div class="wp-tip"><b>PC:</b> ${T('ขยับเมาส์ หรือ WASD/ลูกศร · กด {k} ใช้คลื่นแสงดาว').replace('{k}','<b>SPACE</b>')} &nbsp;|&nbsp; <b>${T('มือถือ:')}</b> ${T('ลาก 1 นิ้วตรงไหนก็ได้')}<br>${T('ชนได้ 3 ครั้ง · เกราะหมดก็ไม่แพ้ NOVA จะวาร์ปฉุกเฉินพร้อมของที่เก็บได้')}</div>
</div></section>
<section class="wp-pz hide" role="dialog" aria-label="${T('หยุดชั่วคราว')}"><div class="wp-pzin">
 <h2 class="wp-pzt">${T('พักก่อน!')}</h2>
 <p class="wp-pzs">${T('ยานลอยนิ่งรออยู่ เวลาไม่เดิน')}</p>
 <button class="wp-pzbt main wp-pzr"><span>${T('เล่นต่อ!')}</span><kbd>ESC</kbd></button>
 <button class="wp-pzbt wp-pzm"><span class="wp-pzml"></span></button>
 <div class="wp-pzh"><span class="wp-pzpc"><b>PC</b> ${T('เมาส์ / WASD = ขยับ · SPACE = คลื่นแสงดาว · ESC / P = หยุด')}</span><span class="wp-pzmo"><b>${T('มือถือ')}</b> ${T('ลาก 1 นิ้ว = ขยับ · นิ้วที่ 2 หรือปุ่ม PULSE = คลื่นแสงดาว')}</span></div>
</div></section>
<div class="wp-rsm hide" aria-hidden="true"></div>
<section class="wp-ov wp-end hide"><div class="k-glass k-glass--gold wp-modal">
 <div class="wp-kick tech wp-ek"></div><h1 class="wp-title wp-et"></h1>
 <div class="wp-ace wp-hide">★ ACE PILOT · ${T('โบนัสเกราะเริ่มด่าน +6!')}</div>
 <p class="wp-sub wp-es"></p>
 <div class="wp-sum"><div class="k-glass wp-sp"><small>Galaxy Coin</small><b style="color:var(--k-gold)" class="wp-e1">+0</b></div>
  <div class="k-glass wp-sp"><small>${T('โบนัส O₂ ดาวหน้า')}</small><b style="color:var(--k-emerald)" class="wp-e2">+0</b></div>
  <div class="k-glass wp-sp"><small>${T('ศัตรู/อุกกาบาตที่ทำลาย')}</small><b style="color:var(--k-cyan)" class="wp-e3">0</b></div></div>
 <button class="k-cta wp-cta wp-land"><span>${T('ลงจอด {p}').replace('{p}',o.to.n)} ▸</span><kbd class="k-kbd">SPACE</kbd></button>
</div></section>`;
 return r}

/* ---------- public ---------- */
function play(o,done){if(A)return;o=o||{};o.from=o.from||{n:'Ignis',en:'IGNIS',ic:'🔥',el:'fire'};o.to=o.to||{n:'Zephyra',en:'ZEPHYRA',ic:'🌪',el:'wind'};
 const T=o.tx||(s=>s),low=document.documentElement.classList.contains('low'),root=build(o);document.body.appendChild(root);
 const irisBg=document.createElement('div');irisBg.className='wp-irisbg';document.body.insertBefore(irisBg,root);/* black behind the circle transitions */
 /* pause background Pixi stage & hide #app behind fullscreen WARP so zero background style/paint/ticker runs */
 try{window.FX&&FX.sleep&&FX.sleep()}catch(e){}
 const mainEl=document.querySelector('main');const prevDisp=mainEl?mainEl.style.display:'';if(mainEl)mainEl.style.display='none';
 /* Three.js experiment (?three=1, TUM 17 Dec): 3D space behind the minigame (lib/tfx.min.js, tools/three/tfx-src.js); 2D canvas turns transparent above it */
 const t3=!low&&window.TFX_ON&&window.TFX&&TFX.ok;
 const cv=$(root,'canvas'),ctx=cv.getContext('2d',{alpha:!!t3});
 const dom={gems:[...root.querySelectorAll('.wp-gem')],coinEl:$(root,'.wp-coin'),coinVal:$(root,'.wp-coin span'),o2Val:$(root,'.wp-o2 span'),
  pulseBtn:$(root,'.wp-pulse'),pulsePct:$(root,'.wp-pulse-pct'),pulseRing:$(root,'.wp-ring'),
  fill:$(root,'.wp-fill'),dot:$(root,'.wp-dot'),mid:$(root,'.wp-mid'),center:$(root,'.wp-center'),buff:$(root,'.wp-buff'),
  radio:$(root,'.wp-radio'),radioImg:$(root,'.wp-radio img'),radioTxt:$(root,'.wp-radio .wp-txt')};
 const s={o,done,T,low,root,irisBg,cv,ctx,dom,mainEl,prevDisp,W:0,H:0,DPR:1,state:'idle',t:0,coins:0,o2:0,kills:0,dmg:0,pulse:45,shake:0,stop:0,flash:0,gateY:-280,muted:!!o.mute,
  ship:{x:0,y:0,tx:0,ty:0,vx:0,hull:CFG.hullMax,inv:0,spread:1,spT:0,od:0,cd:0,wcd:0},
  B:new Pool(),EB:new Pool(),E:new Pool(),BL:new Pool(),PK:new Pool(),L:new Pool(),FX:new Pool(),POP:new Pool(),HS:new Pool(),mz:0,
  stars:[],keys:{},touch:null,tid:null,raf:0,last:performance.now(),sp:{m:.5,pod:3.4,dr:7.2,las:18,fin:0},nt:{p2:0,p3:0},
  firstBell:true,rt:ROUTES[o.route]?o.route:'ember',wind:{t:WIND.every*.55,dir:1,warn:0,act:0},ion:ION.every*.5,LK:new Pool(),eid:0,hudC:-1,hudO:-1,hudH:-1,hudCrit:null,hudP:-1,hudPct:-1,hudMid:'',hudGate:null,hudCls:'',hudTxt:'',end:null,hid:0,wings:(o.wings||[]).slice(0,2)};
 A=s;
 if(t3){try{s.t3=TFX.warpBg(root,{from:o.from.el,to:o.to.el,route:s.rt})}catch(e){s.t3=null}}
 /* BGM (TUM 13 Dec): "Starlight Flight" loops for the whole minigame, every route. Streamed <audio>, not decoded to PCM. */
 /* TUM 16 Dec (iPhone: no BGM in the minigame): iPhone only lets an <audio> start from a tap. The briefing's last tap reaches
    here late, and the launch clip used to PAUSE the music, so after the clip play() ran with no tap and iPhone refused it for
    the whole minigame. Now: play() again on the start tap, and the clip only MUTES the music (it keeps running underneath),
    so it never has to be restarted without a tap. iPhone also ignores .volume, so mute = .muted. o.noMus = music switched off. */
 s.noMus=!!o.noMus;try{const au=s.bgm=new Audio(o.bgm||'audio/music/warp_starlight_flight.mp3');au.loop=true;au.preload='auto';s.vol=o.vol==null?.8:o.vol;bgmVol();bgmPlay()}catch(e){}
 /* normal-map light on the ship (TUM 21 Dec: same 💡 แสงเงา as No.37 in the fight): proto/star-hoard/lit.js, loaded once on demand;
    off on html.low, ?lit=0 or the fight option hopt.lt=0 (lit.js reads them) */
 if(!low&&!window.LIT){try{const sv=(document.querySelector('script[src*="js/warp.js"]')||{}).src||'',v=(sv.match(/[?&]v=(\w+)/)||[])[1],e=document.createElement('script');e.src='proto/star-hoard/lit.js'+(v?'?v='+v:'');document.head.appendChild(e)}catch(e){}}
 img(SHIP_N);
 /* REAR WATCH (js/warp-tail.js): random event, only when the game asks for it (o.tail) */
 s.CFG=CFG;s.miss=0;if(o.tail&&window.WTAIL)s.tl=WTAIL.make(s,{sfx,pop,burst,hurt,nova,img,ac:()=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume()}catch(e){}return AC}},o.tail===true?{}:o.tail);
 s.bgA=img(`art/bg/${o.from.el}.webp`);s.bgB=img(`art/bg/${o.to.el}.webp`);
 ['art/foes/hornet.webp','art/foes/x9.webp','art/ui_coin.webp','art/fx/vfx/trace.webp','art/fx/vfx/shard.webp'].concat(s.wings).forEach(img);coinLoad();ultLoad();hitLoad();
 for(const l of Object.values(OBS_ART))for(const n of l)img(`art/warp/${n}.webp`);img(SHIP_ART);
 resize();s.ship.x=s.ship.tx=s.W/2;s.ship.y=s.ship.ty=s.H*.78;
 const n=low?40:85;for(let i=0;i<n;i++)s.stars.push({x:Math.random()*s.W,y:Math.random()*s.H,z:.4+Math.random()*1.8});
 /* controls */
 s.on=[];const on=(t,e,f,opt)=>{t.addEventListener(e,f,opt);s.on.push([t,e,f,opt])};
 on(window,'resize',resize);
 on(window,'keydown',e=>{e.stopPropagation();const k=e.code;
  /* pause (TUM 21 Dec): ESC / P toggles while flying; while paused only ESC / P / Enter (resume) do anything */
  if(k==='Escape'||k==='KeyP'){e.preventDefault();if(!e.repeat){if(s.pz)pauseOff();else pauseOn()}return}
  if(s.pz){if(k==='Enter'&&!e.repeat){e.preventDefault();pauseOff()}else if(k==='Space')e.preventDefault();return}
  s.keys[k]=true;
  if(k==='Space'||k==='Enter'){e.preventDefault();if(e.repeat)return;if(s.cine){s.cine();return}if(s.tl&&s.tl.next())return;if(s.state==='idle')start();else if(s.state==='playing'&&k==='Space')pulse();else if(s.state==='done')land()}
 },true);
 on(window,'keyup',e=>{e.stopPropagation();s.keys[e.code]=false},true);
 on(cv,'pointerdown',e=>{if(s.state!=='playing'||s.pz)return;if(s.tl&&s.tl.next()){s.tl.mouse=e.pointerType==='touch'?0:1;return}if(s.tl&&s.tl.view){if(!(s.rsm>0))s.tl.ptr('down',e,e.clientX,e.clientY);return}if(e.pointerType==='touch'){if(s.touch&&s.touch.id!==e.pointerId){pulse();return}/* 2nd finger = PULSE */
   s.touch={id:e.pointerId,x:e.clientX,y:e.clientY,sx:s.ship.x,sy:s.ship.y}}else{s.ship.tx=e.clientX;s.ship.ty=e.clientY}});
 on(cv,'pointermove',e=>{if(s.state!=='playing'||s.pz)return;if(s.tl&&s.tl.view){if(s.rsm>0)return;const l=e.getCoalescedEvents?e.getCoalescedEvents():[];if(l.length>1)for(const q of l)s.tl.ptr('move',e,q.clientX,q.clientY);else s.tl.ptr('move',e,e.clientX,e.clientY);return}if(e.pointerType==='touch'){s.kbd=0;const t=s.touch;if(!t||t.id!==e.pointerId)return;s.ship.tx=t.sx+(e.clientX-t.x);s.ship.ty=t.sy+(e.clientY-t.y)}
  else{s.kbd=0;s.ship.tx=e.clientX;s.ship.ty=e.clientY}});
 const up=e=>{if(s.tl&&s.tl.view)s.tl.ptr('up',e,e.clientX,e.clientY);if(s.touch&&s.touch.id===e.pointerId)s.touch=null};on(window,'pointerup',up);on(window,'pointercancel',up);
 on(cv,'contextmenu',e=>{if(s.tl)e.preventDefault()});/* no menu over the fight */
 on(document,'visibilitychange',()=>{s.hid=document.hidden;if(s.hid)pauseOn();if(s.bgm){if(s.hid)s.bgm.pause();else if(!s.pz)bgmPlay()}});
 on(window,'blur',()=>pauseOn());/* PC: switching window = pause */
 $(root,'.wp-go').onclick=start;$(root,'.wp-land').onclick=land;$(root,'.wp-pulse').onclick=pulse;
 /* TUM 16 Dec: on phones the PULSE button must fire while another finger is still dragging the ship. iOS drops 'click' during
    multi-touch, so fire on pointerdown (own pointer id, never touches s.touch); the later click is a no-op (pulse is back to 0). */
 on($(root,'.wp-pulse'),'pointerdown',e=>{e.preventDefault();e.stopPropagation();pulse()});
 const mb=$(root,'.wp-mute'),pzm=$(root,'.wp-pzml');s.muteLbl=()=>{mb.textContent=s.muted?'🔇':'🔊';pzm.textContent=(s.muted?'🔇 ':'🔊 ')+T(s.muted?'เสียง: ปิด':'เสียง: เปิด')};s.muteLbl();
 const muteT=()=>{s.muted=!s.muted;s.muteLbl();if(s.bgm){bgmVol();if(!s.muted&&!s.pz)bgmPlay()}if(o.onMute)o.onMute(s.muted)};mb.onclick=muteT;$(root,'.wp-pzm').onclick=muteT;
 $(root,'.wp-pzb').onclick=()=>{if(s.pz)pauseOff();else pauseOn()};$(root,'.wp-pzr').onclick=pauseOff;
 s.raf=requestAnimationFrame(loop);
 return s}

/* pause (TUM 21 Dec): only while flying. Frozen clock (loop returns early, s.t does not move), music paused,
   then a short 3-2-1 (RSM s) before play goes on, so the player gets their hand back on the ship first. */
const RSM=1.5;
function pauseOn(){const s=A;if(!s||s.pz||s.state!=='playing'||s.cine)return;s.pz=1;s.rsm=0;s.keys={};s.touch=null;if(s.tl&&s.tl.view)s.tl.up();
 $(s.root,'.wp-rsm').classList.add('hide');$(s.root,'.wp-pz').classList.remove('hide');s.root.classList.add('paused');if(s.bgm)s.bgm.pause();s.muteLbl&&s.muteLbl();
 try{$(s.root,'.wp-pzr').focus({preventScroll:true})}catch(e){}}
function pauseOff(){const s=A;if(!s||!s.pz)return;s.pz=0;s.rsm=RSM;s.rsmN=0;$(s.root,'.wp-pz').classList.add('hide');s.root.classList.remove('paused');bgmPlay()}
function bgmPlay(){const s0=A;if(s0&&s0.pz)return;const s=A;if(!s||!s.bgm||s.muted||s.noMus)return;const p=s.bgm.play();if(p&&p.catch)p.catch(()=>{})}
function bgmVol(){const s=A;if(!s||!s.bgm)return;const off=s.muted||s.noMus||!!s.cine;s.bgm.volume=off?0:s.vol;s.bgm.muted=off}
function resize(){const s=A;if(!s)return;s.W=innerWidth;s.H=innerHeight;s.DPR=s.low?1:Math.min(devicePixelRatio||1,2);
 s.cv.width=Math.floor(s.W*s.DPR);s.cv.height=Math.floor(s.H*s.DPR);s.ctx.setTransform(s.DPR,0,0,s.DPR,0,0);
 s.mob=s.W<=820;s.sc=Math.max(.72,Math.min(1,Math.min(s.W,s.H)/700))}/* sprite scale on small screens */

function nova(mood,msg){const s=A,el=$(s.root,'.wp-radio');$(el,'img').src=`art/nova/${mood}.webp`;$(el,'.wp-txt').textContent=s.T(msg);el.classList.add('on');
 clearTimeout(s.tid);s.tid=setTimeout(()=>el.classList.remove('on'),2600)}
function pop(x,y,text,c,size){const s=A;if(s.POP.a.length>18)s.POP.kill(0);s.POP.add({x,y,text:s.T(text),c:c||'#ffd466',size:size||18,life:.72,max:.72})}
function burst(x,y,c,n,spd){const s=A,cap=s.low?90:220;n=s.low?Math.ceil(n/2):n;for(let i=0;i<n&&s.FX.a.length<cap;i++){const a=Math.random()*6.283,v=(.35+Math.random()*.85)*spd;
 s.FX.add({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,r:2+Math.random()*3.5,c,life:.35+Math.random()*.35,max:.7})}}

/* launch / landing clips (ImagineArt Seedance draft upscaled to 1080p, TUM picked 15 Dec 2026). Fullscreen <video> over the minigame; tap, click, Space or Enter skips.
   Off on html.low and ?wpcine=0. Same ship art as the in-game sprite. */
const CINE={launch:'art/warp/launch.mp4',land:'art/warp/land.mp4'};
function cineOk(){const s=A;return s&&!s.low&&!/[?&]wpcine=0/.test(location.search)}
/* circle iris transition (TUM 15 Dec): clip el to a circle around (cx,cy) and ease its radius r0 -> r1. JS-driven, no CSS keyframes. */
function iris(el,cx,cy,r0,r1,ms,cb){const t0=performance.now(),big=Math.hypot(innerWidth,innerHeight);
 const st=()=>{const k=Math.min(1,(performance.now()-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2,r=Math.max(0,r0+(r1-r0)*e);
  el.style.clipPath=`circle(${r.toFixed(1)}px at ${cx.toFixed(0)}px ${cy.toFixed(0)}px)`;if(k<1)requestAnimationFrame(st);else{if(r1>=big)el.style.clipPath='';if(cb)cb()}};st()}
const IRIS_MS=520;
function bigR(){return Math.hypot(innerWidth,innerHeight)}
function cine(key,cb){const s=A;if(!cineOk()||s.cine){cb();return}
 const v=document.createElement('video'),wrap=document.createElement('div');wrap.className='wp-cine';v.src=CINE[key];v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
 v.muted=s.muted;v.volume=s.vol==null?.8:s.vol;wrap.appendChild(v);const tip=document.createElement('span');tip.className='wp-cine-skip';tip.textContent=s.T('แตะเพื่อข้าม');wrap.appendChild(tip);
 document.body.appendChild(wrap);/* outside the (clipped) minigame root */let ended=false;const end=()=>{if(ended)return;ended=true;clearTimeout(guard);s.cine=null;bgmVol();wrap.classList.add('out');setTimeout(()=>{v.pause();v.removeAttribute('src');v.load();wrap.remove()},260);cb()};
 s.cine=end;bgmVol();v.onended=end;v.onerror=end;wrap.onpointerdown=e=>{e.preventDefault();end()};
 /* open from a dot in the middle; close back to the middle just before the clip ends */
 const cx=innerWidth/2,cy=innerHeight/2;iris(wrap,cx,cy,0,bigR(),IRIS_MS);let closing=false;
 v.ontimeupdate=()=>{if(!closing&&v.duration&&v.currentTime>=v.duration-IRIS_MS/1000-.05){closing=true;iris(wrap,cx,cy,bigR(),0,IRIS_MS,end)}};
 const guard=setTimeout(end,9000);/* never strand the player if the clip stalls */
 const pr=v.play();if(pr&&pr.catch)pr.catch(()=>{v.muted=true;const p2=v.play();if(p2&&p2.catch)p2.catch(end)})}
function start(){const s=A;if(s.state!=='idle'||s.cine)return;if(!s.launched&&cineOk()){s.launched=1;bgmPlay();$(s.root,'.wp-start').classList.add('hide');
  /* TUM 15 Dec: launch clip FIRST, then the circle transition opens the minigame (the minigame screen used to show for a moment before the clip) */s.root.style.clipPath='circle(0px at 50% 50%)';cine('launch',()=>{s.launched=2;start();iris(s.root,s.W/2,s.H*.78,0,bigR(),IRIS_MS+200)});return}
 s.state='playing';bgmVol();bgmPlay();$(s.root,'.wp-start').classList.add('hide');s.root.classList.remove('ui-open');
 shotLoad();s.ship.inv=1;s.ship.y=s.H+60;s.ship.ty=s.H*.78;sfx(440,.28,'triangle',.09,880);
 nova('happy','เปิดเครื่องยนต์ ARK LUMEN! ยิงแคปซูลทองเพื่อเลี้ยงระฆังแสงดาวนะ!');hud()}

/* spawners */
function meteor(kind){const s=A,big=kind==='rock'&&Math.random()<.38,r=(kind==='crystal'?26:kind==='lava'||kind==='fan'?28:big?36:20)*s.sc;
 const verts=[];for(let i=0;i<9;i++){const a=i/9*6.283,rr=r*(.76+Math.random()*.32);verts.push(Math.cos(a)*rr,Math.sin(a)*rr)}
 const hp=kind==='crystal'?6:kind==='lava'||kind==='fan'?5:big?7:3;
 const junk=kind==='rock'&&!big&&Math.random()<(s.rt==='cyclone'?.5:.3);/* space junk: same rules as a small rock, looks like ship debris */
 s.E.add({k:kind,v:junk?'junk':null,ai:Math.floor(Math.random()*6),big,x:52+Math.random()*(s.W-104),y:-r-20,vx:(Math.random()-.5)*48,vy:(kind==='crystal'?145:big?115:kind==='lava'?130:175)+Math.random()*55,r,hp,rot:Math.random()*6,vr:kind==='fan'?(Math.random()<.5?-3.6:3.6):(Math.random()-.5)*(junk?4.2:2.4),verts,hf:0})}
function pod(){const s=A;s.E.add({k:'pod',x:90+Math.random()*(s.W-180),y:-40,vx:(Math.random()-.5)*30,vy:115,r:26*s.sc,hp:3,rot:0,hf:0})}
function drones(){const s=A,n=s.W>820?4:3,bx=110+Math.random()*(s.W-220),x9=Math.random()<.35,gap=74*s.sc;
 for(let i=0;i<n;i++){const off=i-(n-1)/2;s.E.add({k:'drone',spr:x9?'x9':'hornet',x:Math.max(50,Math.min(s.W-50,bx+off*gap)),y:-50-Math.abs(off)*46,vx:0,vy:135,r:26*s.sc,hp:x9?5:4,ph:Math.random()*6,scd:.9+i*.35,hf:0})}}
function laser(){const s=A;s.L.add({x:Math.max(70,Math.min(s.W-70,s.ship.x+(Math.random()-.5)*160)),warn:.85,act:.65,w:34});sfx(680,.14,'sawtooth',.04,920)}
function bell(x,y){const s=A;s.BL.add({x,y,vx:(Math.random()-.5)*50,vy:-120,h:0,r:24*s.sc,spin:0,cd:0,first:s.firstBell});s.firstBell=false;sfx(587,.14,'triangle',.08,880)}
function coin(x,y,vx,vy,mag){A.PK.add({k:'coin',x,y,vx:vx||0,vy:vy==null?115:vy,mag:!!mag})}

function routeHazard(dt){const s=A,W=s.W;
 if(s.rt==='cyclone'){const w=s.wind;
  if(w.act>0){w.act-=dt;if(w.act<=0)w.t=WIND.every}
  else if(w.warn>0){w.warn-=dt;if(w.warn<=0){w.act=WIND.act;sfx(140,.9,'sawtooth',.05,90)}}
  else{w.t-=dt;if(w.t<=0){w.dir=Math.random()<.5?-1:1;w.warn=WIND.warn;sfx(520,.22,'triangle',.06,260);if(!s.nt.wind){s.nt.wind=1;nova('worried',w.dir>0?'ลมกำลังมาทางขวา! เตรียมต้านไว้!':'ลมกำลังมาทางซ้าย! เตรียมต้านไว้!')}}}}
 else if(s.rt==='ion'){s.ion-=dt;if(s.ion<=0){s.ion=ION.every;mines()}}}
function mines(){const s=A,W=s.W,gap=Math.min(W*.62,Math.max(170,W*.42+Math.random()*W*.18)),cx=W/2+(Math.random()-.5)*(W-gap-90),y=-30,r=22*s.sc;
 const mk=x=>s.E.add({k:'mine',id:++s.eid,x,y,vx:0,vy:ION.vy,r,hp:ION.hp,rot:Math.random()*6,vr:.8,ai:Math.floor(Math.random()*6),hf:0});
 const a=mk(cx-gap/2),b=mk(cx+gap/2);s.LK.add({a,b,ai:a.id,bi:b.id,warn:ION.warn,on:0});
 if(!s.nt.ion){s.nt.ion=1;nova('worried','ทุ่น EMP! เส้นกะพริบคือสายฟ้ากำลังจะติด ยิงทุ่นลูกไหนก็ได้ให้แตก!')}}
function pulse(){const s=A;if(!s||s.state!=='playing'||s.pz||s.rsm>0||s.pulse<100||(s.tl&&(s.tl.view||s.tl.dark>0||s.tl.ph==='story')))return;s.pulse=0;s.flash=.65;s.shake=26;ultSfx();
 burst(s.ship.x,s.ship.y,'#38f2ff',36,420);burst(s.ship.x,s.ship.y,'#ffd466',24,340);pop(s.ship.x,s.ship.y-64,'✦ NOVA PULSE!','#38f2ff',38);(s.JW=s.JW||[]).push({x:s.ship.x,y:s.ship.y,t:0,T:1.1,a0:Math.random()*6.28,bolts:Array.from({length:12},(_,i)=>i/12*6.283+Math.random()*.3)});s.stop=.08;s.zp=1;s.zx=s.ship.x;s.zy=s.ship.y;if(!s.low)s.inv=performance.now()+80;
 for(const b of s.EB.a)coin(b.x,b.y,0,-60,true);s.EB.clear();for(const e of s.E.a){if(e.k==='pod')e.hp=0;else e.hp-=12}hud()}

function hurt(){const s=A,p=s.ship;if(p.inv>0||p.od>0||s.state!=='playing')return;p.hull--;s.dmg++;p.inv=CFG.invuln;p.spread=Math.max(1,p.spread-2);
 s.stop=.045;s.shake=13;sfx(150,.24,'sawtooth',.11,55);burst(p.x,p.y,'#ff3858',20,260);pop(p.x,p.y-38,'เกราะลด!','#ff3858',19);
 if(p.hull===1)nova('panic',s.tl&&s.tl.view?'เกราะเหลือ 1 ขีดแล้ว! ยิงกระสุนพวกมันให้แตกก่อนนะ!':'เกราะเหลือ 1 ขีดแล้ว! ยิงเลี้ยงระฆังเป็นสีเขียวเพื่อซ่อมเกราะนะ!');
 if(p.hull<=0){nova('panic','เปิดระบบ Emergency Warp! กำลังกระโดดสู่ดาวถัดไป!');s.state='warping';setTimeout(()=>finish(true,false),420)}hud()}

function finish(emer,skip){const s=A;if(!s||s.state==='done')return;if(s.tl)s.tl.abort();s.state='done';s.root.classList.add('ui-open');s.root.classList.remove('crit');s.flash=.85;sfx(523,.5,'triangle',.1,1046);
 const coins=Math.min(CFG.coinCap,Math.round(s.coins)),ace=!emer&&!skip&&s.dmg===0,o=s.o,T=s.T;
 s.end={coins,o2:Math.min(CFG.o2Cap,s.o2),ace,kills:s.kills,skipped:!!skip,emergency:!!emer};
 $(s.root,'.wp-start').classList.add('hide');
 $(s.root,'.wp-ek').textContent=emer?`EMERGENCY WARP · ARRIVED SAFELY AT ${o.to.en}`:`WARP COMPLETE · ARRIVED AT ${o.to.en}`;
 $(s.root,'.wp-et').textContent=(emer?T('วาร์ปฉุกเฉินถึง {p}!'):T('ถึงวงโคจร {p} แล้ว!')).replace('{p}',o.to.n);
 $(s.root,'.wp-ace').classList.toggle('wp-hide',!ace);
 $(s.root,'.wp-es').textContent=emer?T('NOVA เปิดวาร์ปฉุกเฉินพาลงจอดปลอดภัย! เหรียญและ O₂ ที่เก็บไว้ยังอยู่ครบทั้งหมด'):skip?T('ข้ามการขับยาน · ได้เหรียญพื้นฐาน'):T('โบนัสเหรียญและออกซิเจนถูกโอนเข้าทีมเรียบร้อย พร้อมลุยดาวถัดไป!');
 $(s.root,'.wp-e1').textContent='+'+coins;$(s.root,'.wp-e2').textContent=`+${s.end.o2} O₂`;$(s.root,'.wp-e3').textContent=String(s.kills);
 $(s.root,'.wp-end').classList.remove('hide')}

function land(){const s=A;if(!s||s.state!=='done'||s.cine)return;if(!s.landed&&cineOk()){s.landed=1;if(s.bgm)s.bgm.pause();$(s.root,'.wp-end').classList.add('hide');iris(s.root,s.W/2,Math.max(60,Math.min(s.H-60,s.gateY)),bigR(),0,IRIS_MS,()=>{cine('land',land2)});return}/* the ship is inside the warp gate now: close on the gate */land2()}
function land2(){const s=A;if(!s||s.state!=='done')return;const res=s.end,done=s.done;if(s.bgm){s.bgm.pause();s.bgm.removeAttribute('src');s.bgm.load()}cancelAnimationFrame(s.raf);clearTimeout(s.tid);
 s.on.forEach(([t,e,f,o])=>t.removeEventListener(e,f,o));if(s.mainEl)s.mainEl.style.display=s.prevDisp;if(s.t3)try{s.t3.dispose()}catch(e){}s.root.remove();s.irisBg.remove();A=null;if(done)done(res)}

/* ---------- HUD (cached DOM refs; write only on change; zero forced reflow) ---------- */
function hud(){const s=A,d=s.dom,p=s.ship;
 if(p.hull!==s.hudH){s.hudH=p.hull;d.gems.forEach((g,i)=>{g.classList.toggle('off',i>=p.hull);g.classList.toggle('crit',p.hull===1&&i===0)})}
 const cr=p.hull===1&&s.state==='playing';if(cr!==s.hudCrit){s.hudCrit=cr;s.root.classList.toggle('crit',cr)}
 const c=Math.min(CFG.coinCap,Math.round(s.coins));if(c!==s.hudC){d.coinVal.textContent=c;if(s.hudC>=0&&d.coinEl.animate)d.coinEl.animate([{transform:'scale(1)'},{transform:'scale(1.25)',offset:.4},{transform:'scale(1)'}],{duration:250,easing:'cubic-bezier(.2,1.4,.4,1)'});s.hudC=c}
 if(s.o2!==s.hudO){d.o2Val.textContent=s.o2;s.hudO=s.o2}
 const pc=Math.min(100,Math.floor(s.pulse));if(pc!==s.hudP){s.hudP=pc;d.pulsePct.textContent=pc>=100?'READY!':pc+'%';d.pulseRing.setAttribute('stroke-dashoffset',(289*(1-pc/100)).toFixed(1));d.pulseBtn.classList.toggle('ready',pc>=100)}}
function hudTick(){const s=A,d=s.dom,p=s.ship,pct=Math.min(100,s.t/CFG.dur*100),qPct=Math.round(pct*5)/5,rem=Math.max(0,Math.ceil(CFG.dur-s.t));
 if(qPct!==s.hudPct){s.hudPct=qPct;d.fill.style.transform=`scaleX(${(qPct/100).toFixed(3)})`;d.dot.style.left=qPct.toFixed(1)+'%'}
 const gate=s.t>=CFG.p3,mid=gate?`WARP GATE! · ${rem}s`:`${Math.round(pct)}% · ${rem}s`;
 if(mid!==s.hudMid){s.hudMid=mid;d.mid.textContent=mid}
 if(gate!==s.hudGate){s.hudGate=gate;d.center.classList.toggle('gate',gate)}
 let cls='wp-buff',txt='✦ STAR CANNON · AUTO';
 if(p.od>0){cls+=' rainbow';txt=`🌈 OVERDRIVE · ${p.od.toFixed(1)}s`}else if(p.spread>=5)txt=`✦ 5-WAY STAR · ${p.spT.toFixed(1)}s`;else if(p.spread>=3)txt=`✦ 3-WAY STAR · ${p.spT.toFixed(1)}s`;
 if(s.tl&&s.tl.view){cls='wp-buff';txt=s.tl.label()}
 if(s.hudCls!==cls){s.hudCls=cls;d.buff.className=cls}if(s.hudTxt!==txt){s.hudTxt=txt;d.buff.textContent=txt}hud()}

/* ---------- main loop ---------- */
function loop(now){const s=A;if(!s)return;s.raf=requestAnimationFrame(loop);const raw0=(now-s.last)/1000,raw=Math.min(.04,raw0);s.last=now;
 if(s.t3){s.t3m=s.t3m||(window.tfxMeter&&window.tfxMeter());if(s.t3m&&s.t3m(raw0)){try{s.t3.dispose()}catch(e){}s.t3=null}}/* 3D too slow on this device: 2D space from here on (39x-three.js) */if(s.hid||s.pz)return;
 if(s.rsm>0){s.rsm-=Math.min(.25,raw0);const n=Math.max(1,Math.ceil(s.rsm/(RSM/3))),el=$(s.root,'.wp-rsm');if(s.rsm<=0){el.classList.add('hide');s.rsmN=0}else{if(n!==s.rsmN){s.rsmN=n;el.textContent=n;el.classList.remove('hide')}const seg=RSM/3,f=1-(s.rsm-(n-1)*seg)/seg,k=Math.min(1,f*3.3);el.style.opacity=Math.min(1,f*5).toFixed(2);el.style.transform=`translate(-50%,-50%) scale(${(1.6-.6*(1-(1-k)*(1-k))-.08*f).toFixed(3)})`}draw();return}
 if(s.stop>0){s.stop-=raw;draw();return}
 const play=s.state==='playing',dt=play?raw:raw*.35,p=s.ship,W=s.W,H=s.H,fin=s.t>=CFG.p3,spd=fin?1.85:p.od>0?1.55:1;
 const wx=s.wind&&s.wind.act>0?s.wind.dir*(260+0)*dt:0;
 for(const st of s.stars){st.y+=(80+st.z*165)*spd*dt;if(wx){st.x+=wx*st.z;if(st.x>W+10)st.x=-10;else if(st.x<-10)st.x=W+10}if(st.y>H+10){st.y=-10;st.x=Math.random()*W}}
 if(play&&!(s.tl&&s.tl.step(dt)))update(dt,fin);
 if(s.mz>0)s.mz-=dt;{const HS=s.HS.a;for(let i=HS.length-1;i>=0;i--){HS[i].life-=dt;if(HS[i].life<=0)s.HS.kill(i)}}
 const FX=s.FX.a;for(let i=FX.length-1;i>=0;i--){const q=FX[i];q.x+=q.vx*dt;q.y+=q.vy*dt;q.life-=dt;if(q.life<=0)s.FX.kill(i)}
 const PP=s.POP.a;for(let i=PP.length-1;i>=0;i--){const q=PP[i];q.y-=52*dt;q.life-=dt;if(q.life<=0)s.POP.kill(i)}
 if(s.JW&&!s.JWZ){for(let i=s.JW.length-1;i>=0;i--)if((s.JW[i].t+=raw)>=s.JW[i].T)s.JW.splice(i,1)}if(s.zp>0)s.zp=Math.max(0,s.zp-raw/.3);if(s.shake>0)s.shake*=.86;if(s.flash>0)s.flash=Math.max(0,s.flash-raw*2.4);
 if(s.state==='done'||s.state==='warping'){s.gateY+=(H*.5-s.gateY)*raw*2}
 /* draw BEFORE HUD DOM writes so any ctx.font never triggers a forced style recalc/layout */
 draw();
 if(play)hudTick()}

function update(dt,fin){const s=A,p=s.ship,W=s.W,H=s.H;s.t+=dt;
 if(s.t>=CFG.dur){finish(false,false);return}
 if(s.t>=CFG.p2&&!s.nt.p2){s.nt.p2=1;nova('thumbsup',ROUTES[s.rt].p2)}
 if(fin&&!s.nt.p3){s.nt.p3=1;nova('happy','ประตูวาร์ปอยู่ข้างหน้าแล้ว! เก็บเหรียญโค้งสุดท้ายให้เรียบเลย!')}
 /* move */
 const K=s.keys,kx=(K.KeyD||K.ArrowRight?1:0)-(K.KeyA||K.ArrowLeft?1:0),ky=(K.KeyS||K.ArrowDown?1:0)-(K.KeyW||K.ArrowUp?1:0);
 if(kx||ky){s.kbd=1;const m=Math.hypot(kx,ky);p.tx=p.x+kx/m*520*dt*3;p.ty=p.y+ky/m*520*dt*3}
 const topY=s.mob?140:110;p.tx=Math.max(36,Math.min(W-36,p.tx));p.ty=Math.max(topY,Math.min(H-46,p.ty));
 /* wind: keyboard pilots drift with the target (must counter-steer); pointer pilots get heavy steering + push */
 const wa=s.wind.act>0&&p.od<=0;if(wa&&s.kbd)p.tx=Math.max(36,Math.min(W-36,p.tx+s.wind.dir*WIND.push*dt));
 const ox=p.x,k=Math.min(1,dt*(wa&&!s.kbd?WIND.steer:16));p.x+=(p.tx-p.x)*k;p.y+=(p.ty-p.y)*k;
 if(wa&&!s.kbd)p.x=Math.max(36,Math.min(W-36,p.x+s.wind.dir*WIND.push*dt));p.vx=(p.x-ox)/Math.max(.001,dt);
 if(p.inv>0)p.inv-=dt;if(p.od>0)p.od-=dt;if(p.spT>0){p.spT-=dt;if(p.spT<=0)p.spread=1}
 /* auto fire */
 const B=s.B;p.cd-=dt;if(p.cd<=0){p.cd=p.od>0?CFG.fireOD:CFG.fire;shotSfx(p);s.mz=.07;
  if(p.od>0){B.add({x:p.x,y:p.y-32,vx:0,vy:-960,d:3,rb:1,pc:1});B.add({x:p.x-24,y:p.y-16,vx:-130,vy:-880,d:2,rb:1});B.add({x:p.x+24,y:p.y-16,vx:130,vy:-880,d:2,rb:1})}
  else if(p.spread>=5)for(const vx of[-210,-105,0,105,210])B.add({x:p.x,y:p.y-26,vx,vy:-840,d:1.25});
  else if(p.spread>=3)for(const vx of[-125,0,125])B.add({x:p.x,y:p.y-26,vx,vy:-840,d:1.2});
  else{B.add({x:p.x-10,y:p.y-26,vx:0,vy:-840,d:1});B.add({x:p.x+10,y:p.y-26,vx:0,vy:-840,d:1})}}
 /* captain wing-bits: small extra shots */
 if(s.wings.length){p.wcd-=dt;if(p.wcd<=0){p.wcd=.42;for(let q=0;q<s.wings.length;q++)B.add({x:p.x+(q?WINGX:-WINGX)*s.sc,y:p.y,vx:0,vy:-760,d:.6,wb:1})}}
 /* spawns by phase */
 const sp=s.sp;
 if(s.tl&&s.tl.quiet()){}else if(!fin){sp.m-=dt;if(sp.m<=0){const r=Math.random();meteor(s.t>=CFG.p2&&r<.2?(s.rt==='ember'?'lava':s.rt==='cyclone'?'fan':'rock'):r<.42?'crystal':'rock');sp.m=s.t<CFG.p2?.72:.5}
  sp.pod-=dt;if(sp.pod<=0){pod();sp.pod=6.8}
  if(s.t>=11){sp.dr-=dt;if(sp.dr<=0){drones();sp.dr=5.4}}
  if(s.t>=18){sp.las-=dt;if(sp.las<=0){laser();sp.las=s.rt==='ion'?8.4:6.2}}
  if(s.t>=CFG.p2)routeHazard(dt)}
 else{s.gateY=Math.min(H*.26,s.gateY+120*dt);sp.fin-=dt;if(sp.fin<=0){sp.fin=.16;const cx=W/2+Math.sin(s.t*2.4)*Math.min(W*.34,280);coin(cx,-20,0,340);if(Math.random()<.06)s.PK.add({k:'o2',x:cx,y:-20,vx:0,vy:280,mag:false})}}
 /* bullets vs bells / foes */
 const Ba=B.a,BL=s.BL.a,E=s.E.a;
 for(let i=Ba.length-1;i>=0;i--){const b=Ba[i];b.x+=b.vx*dt;b.y+=b.vy*dt;if(b.y<-40||b.x<-40||b.x>W+40){B.kill(i);continue}
  let used=false;
  if(!b.wb)for(const bl of BL){const dx=b.x-bl.x,dy=b.y-bl.y,rr=bl.r+12;if(dx*dx+dy*dy<rr*rr){if(bl.cd>0)continue;/* cooldown: bullet passes through */
    bl.h++;bl.cd=CFG.bellCD;bl.vy=-175;bl.vx=(W/2-bl.x)*.32+(Math.random()-.5)*40;bl.spin=12;bellRing(BELL_SCALE[Math.min(bl.h,6)]*2);
    const t=bellTier(bl.h);burst(bl.x,bl.y,t.c,8,130);if(bl.h===2)pop(bl.x,bl.y-26,'ปืนกระจาย!',t.c,17);else if(bl.h===4)pop(bl.x,bl.y-26,'เกราะ +8 O₂',t.c,17);else if(bl.h===6)pop(bl.x,bl.y-26,'★ OVERDRIVE!',t.c,17);
    if(!b.pc){used=true;break}}}
  if(used){B.kill(i);continue}
  for(const e of E){if(e.hp<=0)continue;const dx=b.x-e.x,dy=b.y-e.y,rr=e.r+10;if(dx*dx+dy*dy<rr*rr){e.hp-=b.d;e.hf=.08;if(e.hp>0)hitSfx(e);if(b.rb){if(!s.low||Math.random()<.4)burst(b.x,b.y,'#ff5fd2',3,90)}else if(s.HS.a.length<(s.low?8:24))s.HS.add({x:b.x,y:b.y,a:Math.random()*6.283,life:.18,wb:b.wb});if(!b.pc){used=true;break}}}
  if(used)B.kill(i)}
 /* foes */
 const core=CFG.core;
 const gust=s.wind.act>0?s.wind.dir*150*dt:0;
 for(let i=E.length-1;i>=0;i--){const e=E[i];if(gust&&e.k!=='drone'&&e.k!=='pod')e.x+=gust;e.x+=e.vx*dt;e.y+=e.vy*dt;if(e.vr)e.rot+=e.vr*dt;if(e.hf>0)e.hf-=dt;
  if(e.k==='drone'){e.ph+=dt*3;e.x+=Math.sin(e.ph)*75*dt;e.scd-=dt;if(e.scd<=0&&e.y>40&&e.y<H*.65){e.scd=1.6;const a=Math.atan2(p.y-e.y,p.x-e.x);s.EB.add({x:e.x,y:e.y+16,vx:Math.cos(a)*235,vy:Math.sin(a)*235})}}
  if(e.hp<=0){s.kills++;s.pulse=Math.min(100,s.pulse+(e.k==='drone'?9:5));hitSfx(e,1);
   if(e.k==='pod'){burst(e.x,e.y,'#ffd466',18,220);bell(e.x,e.y)}
   else if(e.k==='crystal'){burst(e.x,e.y,'#2cf5ac',16,220);s.PK.add({k:'o2',x:e.x,y:e.y,vx:0,vy:110,mag:false})}
   else if(e.k==='mine'){burst(e.x,e.y,'#ffe14a',18,240);coin(e.x-10,e.y);coin(e.x+10,e.y);pop(e.x,e.y-24,'ตัดสาย!','#ffe14a',16)}
   else if(e.k==='fan'){burst(e.x,e.y,'#5fffd2',16,220);for(let q=0;q<3;q++)coin(e.x+(q-1)*16,e.y,(Math.random()-.5)*60,115)}
   else if(e.k==='lava'){burst(e.x,e.y,'#ff7a2b',16,220);for(const vx of[-90,90])s.EB.add({x:e.x,y:e.y,vx,vy:120,ember:1});coin(e.x,e.y)}/* Ember Belt hazard */
   else{burst(e.x,e.y,e.k==='drone'?'#ff4468':'#ff944d',14,200);const n=e.k==='drone'?2:e.big?3:1;for(let q=0;q<n;q++)coin(e.x+(q-1)*16,e.y,(Math.random()-.5)*60,115)}
   s.E.kill(i);continue}
  const dx=e.x-p.x,dy=e.y-p.y,rr=e.r*.85+core;if(dx*dx+dy*dy<rr*rr){if(p.od>0){e.hp=0;s.coins+=3;pop(e.x,e.y,'+3','#ffd466',16)}else{hurt();if(e.k!=='pod')e.hp=0}}
  if(e.y>H+80){if(e.k==='drone')s.miss++;s.E.kill(i)}}
 /* foe shots */
 const EB=s.EB.a;for(let i=EB.length-1;i>=0;i--){const b=EB[i];b.x+=b.vx*dt;b.y+=b.vy*dt;const dx=b.x-p.x,dy=b.y-p.y;
  if(dx*dx+dy*dy<(core+5)*(core+5)){hurt();s.EB.kill(i);continue}if(b.y>H+30||b.x<-30||b.x>W+30)s.EB.kill(i)}
 /* lasers */
 const L=s.L.a;for(let i=L.length-1;i>=0;i--){const l=L[i];if(l.warn>0){l.warn-=dt;if(l.warn<=0)sfx(180,.3,'sawtooth',.08,120)}else{l.act-=dt;if(Math.abs(p.x-l.x)<l.w*.45+core)hurt();if(l.act<=0)s.L.kill(i)}}
 /* ION FIELD links: hurt when the ship crosses an active beam */
 const LK=s.LK.a;for(let i=LK.length-1;i>=0;i--){const l=LK[i],a=l.a,b=l.b;
  if(a.id!==l.ai||b.id!==l.bi||a.hp<=0||b.hp<=0||a.y>H+60){if(l.on>0||l.warn<ION.warn)burst((a.x+b.x)/2,(a.y+b.y)/2,'#ffe14a',6,120);s.LK.kill(i);continue}
  if(l.warn>0){l.warn-=dt;if(l.warn<=0)sfx(1200,.18,'sawtooth',.05,300)}else{l.on=1;
   const x0=Math.min(a.x,b.x),x1=Math.max(a.x,b.x);if(p.x>x0&&p.x<x1){const y=a.y+(b.y-a.y)*(p.x-a.x)/((b.x-a.x)||1);if(Math.abs(p.y-y)<core+6)hurt()}}}
 /* bells: gravity + catch */
 for(let i=BL.length-1;i>=0;i--){const bl=BL[i];bl.vy=Math.min(165,bl.vy+260*dt);bl.x+=bl.vx*dt;bl.y+=bl.vy*dt;bl.spin*=.92;if(bl.cd>0)bl.cd-=dt;
  if(bl.x<42){bl.x=42;bl.vx=Math.abs(bl.vx)}if(bl.x>W-42){bl.x=W-42;bl.vx=-Math.abs(bl.vx)}
  const bt=s.mob?150:100;if(bl.y<bt){bl.y=bt;bl.vy=Math.abs(bl.vy)*.3}
  const dx=bl.x-p.x,dy=bl.y-p.y,rr=bl.r+30;
  if(dx*dx+dy*dy<rr*rr){const t=bellTier(bl.h);sfx(880,.28,'triangle',.12,1320);burst(bl.x,bl.y,t.c,24,260);
   if(t.id==='rainbow'){p.od=CFG.odSec;s.flash=.45;pop(p.x,p.y-44,'🌈 STARLIGHT OVERDRIVE!','#ff5fd2',24);nova('thumbsup','STARLIGHT OVERDRIVE!! ชนอุกกาบาตให้แหลกเป็นเหรียญเลย!')}
   else if(t.id==='emerald'){p.hull=Math.min(CFG.hullMax,p.hull+1);s.o2=Math.min(CFG.o2Cap,s.o2+CFG.o2Bell);pop(p.x,p.y-40,'เกราะ +1 · +8 O₂!','#2cf5ac',20)}
   else if(t.id==='cyan'){p.spread=p.spread>=3?5:3;p.spT=CFG.spreadSec;pop(p.x,p.y-40,p.spread===5?'5-WAY STAR SHOT!':'3-WAY STAR SHOT!','#38f2ff',21)}
   else{s.coins+=CFG.bellGold;pop(p.x,p.y-40,s.T('+{n} เหรียญ!').replace('{n}',CFG.bellGold),'#ffd466',20)}
   s.BL.kill(i);continue}
  if(bl.y>H+50)s.BL.kill(i)}
 /* pickups */
 const mr=p.od>0?1200:140,PK=s.PK.a;
 for(let i=PK.length-1;i>=0;i--){const q=PK[i],dx=p.x-q.x,dy=p.y-q.y,d=Math.hypot(dx,dy);
  if(d<mr||q.mag){q.mag=true;q.vx=dx/(d||1)*580;q.vy=dy/(d||1)*580}q.x+=q.vx*dt;q.y+=q.vy*dt;
  if(d<34){if(q.k==='o2'){const g=Math.min(CFG.o2Cap1,CFG.o2Cap-s.o2);s.o2+=g;sfx(740,.14,'sine',.08,1080);pop(q.x,q.y-16,g?`+${g} O₂`:'O₂ MAX','#2cf5ac',17)}
   else{s.coins+=1;s.pulse=Math.min(100,s.pulse+1.2);coinSfx()}s.PK.kill(i);continue}
  if(q.y>H+40)s.PK.kill(i)}}

/* ---------- render ---------- */
function jzoom(c,s){const low=s.low,W=s.W,H=s.H;c.save();c.lineCap='round';
 for(const j of s.JW||[]){const p=j.t/j.T,e=1-(1-p)*(1-p),R=Math.hypot(W,H)*.75;
  /* TUM 16 Dec "อลังการ คลื่นพลังรุนแรงสุดๆ": god rays, 3 staggered plasma shock fronts (white core > cyan > violet), lightning bolts riding the front, zoom streaks, chromatic edge */
  if(!low){c.globalCompositeOperation='lighter';
   {const n=16,L=R*1.2*(.4+.6*Math.min(1,p*3)),rot=j.a0+p*.6;for(let i=0;i<n;i++){const an=rot+i/n*6.283,w=(i%2?.045:.085)*(1-p*.4),gr=c.createLinearGradient(j.x,j.y,j.x+Math.cos(an)*L,j.y+Math.sin(an)*L);gr.addColorStop(0,`rgba(210,255,255,${.5*(1-p)})`);gr.addColorStop(.5,`rgba(120,160,255,${.22*(1-p)})`);gr.addColorStop(1,'rgba(160,90,255,0)');c.fillStyle=gr;c.beginPath();c.moveTo(j.x,j.y);c.lineTo(j.x+Math.cos(an-w)*L,j.y+Math.sin(an-w)*L);c.lineTo(j.x+Math.cos(an+w)*L,j.y+Math.sin(an+w)*L);c.closePath();c.fill()}}
   for(const [dl,col] of [[0,'56,242,255'],[.12,'185,117,255'],[.24,'255,212,102']]){const q=Math.max(0,(j.t-dl*j.T)/(j.T*(1-dl)));if(q<=0||q>=1)continue;const ee=1-Math.pow(1-q,3),r=40+R*ee,th=(70-40*q),gr=c.createRadialGradient(j.x,j.y,Math.max(0,r-th),j.x,j.y,r+th*.35);gr.addColorStop(0,`rgba(${col},0)`);gr.addColorStop(.7,`rgba(${col},${.55*(1-q)})`);gr.addColorStop(.86,`rgba(255,255,255,${.85*(1-q)})`);gr.addColorStop(1,`rgba(${col},0)`);c.fillStyle=gr;c.beginPath();c.arc(j.x,j.y,r+th*.35,0,6.283);c.fill()}
   {const q=Math.min(1,p*1.15),r=40+R*(1-Math.pow(1-q,3));c.lineCap='round';for(const an of j.bolts){c.beginPath();let px=j.x+Math.cos(an)*r*.25,py=j.y+Math.sin(an)*r*.25;c.moveTo(px,py);for(let k2=1;k2<=6;k2++){const f=.25+.75*k2/6,jt=(Math.random()-.5)*34;px=j.x+Math.cos(an)*r*f-Math.sin(an)*jt;py=j.y+Math.sin(an)*r*f+Math.cos(an)*jt;c.lineTo(px,py)}c.globalAlpha=(1-p)*.9;c.strokeStyle='rgba(140,240,255,.6)';c.lineWidth=8;c.stroke();c.strokeStyle='#ffffff';c.lineWidth=2.4;c.stroke()}}
   {const n=30;for(let i=0;i<n;i++){const a=i/n*6.283+(i%2)*.11,r0=60+R*e*.55,r1=r0+(140+(i*37)%90)*(1-p);c.globalAlpha=(1-p)*.55;c.strokeStyle=i%3?'#9ff7ff':'#fff1b8';c.lineWidth=2.6;c.beginPath();c.moveTo(j.x+Math.cos(a)*r0,j.y+Math.sin(a)*r0);c.lineTo(j.x+Math.cos(a)*r1,j.y+Math.sin(a)*r1);c.stroke()}}
   if(p<.45){const k3=1-p/.45,ew=Math.min(W,H)*.14;for(const [x0,y0,x1,y1,col] of [[0,0,ew,0,'255,61,154'],[W,0,W-ew,0,'56,242,255']]){const gr=c.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,`rgba(${col},${.55*k3})`);gr.addColorStop(1,`rgba(${col},0)`);c.globalAlpha=1;c.fillStyle=gr;c.fillRect(Math.min(x0,x1),0,ew,H)}}
   c.globalCompositeOperation='source-over'}
  for(const [col,k,w] of [['#38f2ff',1,12],['#ffd466',.7,7]]){c.globalAlpha=(1-p)*.9;c.strokeStyle=col;c.lineWidth=w*(1-p*.6);c.beginPath();c.arc(j.x,j.y,30+R*e*k,0,6.283);c.stroke()}}
 if((s.state==='done'||s.state==='warping')&&!low){const cx=W/2,cy=s.gateY,n=34,R=Math.hypot(W,H)*.6;c.globalCompositeOperation='lighter';for(let i=0;i<n;i++){const a=i/n*6.283+i*.37,ph=((s.t*1.7+i*.137)%1),r1=R*(1-ph),r0=r1*(.55+.2*(i%3)/2);c.globalAlpha=.42*ph;c.strokeStyle=i%2?'#b9f6ff':'#e6c8ff';c.lineWidth=1.5+2*ph;c.beginPath();c.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1);c.lineTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0);c.stroke()}c.globalCompositeOperation='source-over'}
 c.restore()}
function draw(){const s=A,c=s.ctx,W=s.W,H=s.H,p=s.ship,low=s.low,sc=s.sc;c.save();
 if(s.shake>.4)c.translate((Math.random()-.5)*s.shake,(Math.random()-.5)*s.shake);if(s.zp>0){const z=1+.09*s.zp*s.zp;c.translate(s.zx,s.zy);c.scale(z,z);c.translate(-s.zx,-s.zy)}
 const od=p.od>0,streak=(s.t>=CFG.p3||od||s.state==='done')?26:4;
 if(s.t3){c.clearRect(-80,-80,W+160,H+160);s.t3.render(s,CFG)}/* 3D: nebula, stars, planets, warp tunnel + rift drawn by Three.js */
 else{c.fillStyle='#040712';c.fillRect(0,0,W,H);
 const pr=Math.min(1,s.t/CFG.dur);cover(c,s.bgA,W,H,.34*(1-pr*.7));cover(c,s.bgB,W,H,.36*pr);
 c.lineCap='round';
 if(od){for(const st of s.stars){c.strokeStyle=`hsla(${(st.x+s.t*300)%360},95%,75%,.7)`;c.lineWidth=st.z;c.beginPath();c.moveTo(st.x,st.y);c.lineTo(st.x,st.y-streak*st.z);c.stroke()}}
 else{c.strokeStyle='rgba(210,235,255,.55)';c.beginPath();for(const st of s.stars){c.moveTo(st.x,st.y);c.lineTo(st.x,st.y-streak*st.z)}c.lineWidth=1.3;c.stroke()}
 /* warp gate */
 if(s.t>=CFG.p3||s.state==='done'){const pu=1+Math.sin(s.t*8)*.06,R=220*pu*(s.state==='done'?1.8:1),g=c.createRadialGradient(W/2,s.gateY,20,W/2,s.gateY,R);
  g.addColorStop(0,'#fff');g.addColorStop(.3,'rgba(56,242,255,.8)');g.addColorStop(.65,'rgba(185,117,255,.4)');g.addColorStop(1,'rgba(185,117,255,0)');c.fillStyle=g;c.beginPath();c.arc(W/2,s.gateY,R,0,6.283);c.fill()}}
 c.lineCap='round';
 flight:{if(s.tl&&s.tl.view){s.tl.draw(c);break flight}/* first-person view from the ship's tail replaces everything below */
 /* lasers */
 for(const l of s.L.a){if(l.warn>0){c.save();c.strokeStyle='rgba(255,56,88,.85)';c.lineWidth=2.5;c.setLineDash([10,8]);c.beginPath();c.moveTo(l.x,86);c.lineTo(l.x,H);c.stroke();
   c.fillStyle='#ff3858';c.font='800 22px Kanit';c.textAlign='center';c.fillText('⚠',l.x,s.mob?170:114);c.restore()}
  else{const g=c.createLinearGradient(l.x-l.w/2,0,l.x+l.w/2,0);g.addColorStop(0,'rgba(255,56,88,0)');g.addColorStop(.3,'rgba(255,56,88,.85)');g.addColorStop(.5,'#fff');g.addColorStop(.7,'rgba(255,56,88,.85)');g.addColorStop(1,'rgba(255,56,88,0)');c.fillStyle=g;c.fillRect(l.x-l.w/2,0,l.w,H)}}
 /* ION FIELD beams (under the mines) */
 for(const l of s.LK.a){const a=l.a,b=l.b;c.save();/* UI-16 safe zone: beams never cross the distance bar (top 72px PC / 130px phone) */c.beginPath();c.rect(0,s.mob?130:72,s.W,99999);c.clip();
  if(l.warn>0){if(Math.floor(l.warn*12)%2===0){c.strokeStyle='rgba(255,225,74,.75)';c.lineWidth=2;c.setLineDash([8,7]);c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);c.stroke()}}
  else{const n=7;c.beginPath();c.moveTo(a.x,a.y);for(let q=1;q<n;q++){const f=q/n;c.lineTo(a.x+(b.x-a.x)*f+(Math.random()-.5)*6,a.y+(b.y-a.y)*f+(Math.random()-.5)*16)}c.lineTo(b.x,b.y);
   if(!low){c.strokeStyle='rgba(255,225,74,.35)';c.lineWidth=11;c.stroke()}c.strokeStyle='#ffe14a';c.lineWidth=4;c.stroke();c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke()}
  c.restore()}
 /* CYCLONE DRIFT: warning chevrons, then gust streaks */
 if(s.wind&&(s.wind.warn>0||s.wind.act>0)){const w=s.wind,d=w.dir;c.save();
  if(w.warn>0){if(Math.floor(w.warn*8)%2===0){c.fillStyle='rgba(95,255,210,.9)';c.font=`900 ${s.mob?40:56}px "Chakra Petch",sans-serif`;c.textAlign='center';
    const x=d>0?(s.mob?44:70):W-(s.mob?44:70),t=d>0?'›››':'‹‹‹';for(const y of[H*.35,H*.55,H*.75])c.fillText(t,x,y);
    c.font=`800 ${s.mob?15:18}px Kanit,sans-serif`;c.fillText(s.T(d>0?'ลมมาทางขวา!':'ลมมาทางซ้าย!'),x+(d>0?40:-40)*(s.mob?.6:1),H*.35-(s.mob?40:52))}}
  else{c.strokeStyle='rgba(180,255,235,.55)';c.lineWidth=2.6;c.beginPath();const ph=(s.t*900*d)%W;for(let q=0;q<(low?7:13);q++){const y=(q*97+37)%H,x=((q*211+ph)%W+W)%W;c.moveTo(x,y);c.lineTo(x-d*120,y)}c.stroke()}
  c.restore()}
 /* pickups */
 const cs=sprite('art/ui_coin.webp',24,24,s.DPR),o2s=o2Sprite(s.DPR);
 for(const q of s.PK.a){if(q.k==='o2')c.drawImage(o2s.cv,q.x-o2s.half,q.y-o2s.half,o2s.sz,o2s.sz);
  else if(cs)c.drawImage(cs,q.x-12,q.y-12,24,24);else{c.fillStyle='#ffd466';c.beginPath();c.arc(q.x,q.y,9,0,6.283);c.fill()}}
 /* foes */
 const lglow=!low?lavaGlowSprite(s.DPR):null;
 for(const e of s.E.a){c.save();c.translate(e.x,e.y);
  if(e.k==='pod'){const ps=podSprite(e.r,s.DPR,low,e.hf>0);c.drawImage(ps.cv,-ps.half,-ps.half,ps.sz,ps.sz)}
  else if(e.k==='drone'){const z=68*sc,im=sprite(`art/foes/${e.spr}.webp`,68,68,s.DPR);if(im){c.drawImage(im,-z/2,-z/2,z,z);if(e.hf>0){c.globalAlpha=.6;c.fillStyle='#fff';c.beginPath();c.arc(0,0,e.r,0,6.283);c.fill()}}
   else{c.fillStyle='#ff3858';c.beginPath();c.arc(0,0,22,0,6.283);c.fill()}}
  else{const lava=e.k==='lava';if(lava&&lglow){const gr=e.r*1.9;c.drawImage(lglow,-gr,-gr,gr*2,gr*2)}
   c.rotate(e.rot);
   const os=obsSprite(e,e.r*(e.v==='junk'?2.8:2.3),s.DPR,low,e.hf>0);if(os){c.drawImage(os.cv,-os.half,-os.half,os.sz,os.sz);c.restore();continue}
   c.fillStyle=e.hf>0?'#fff':e.k==='crystal'?'#1e6e7a':lava?'#7a2a10':'#4a2926';c.strokeStyle=e.k==='crystal'?'#38f2ff':lava?'#ffb03a':'#ff7b4a';c.lineWidth=lava?3.5:2.5;
   const v=e.verts;if(!v){c.fillStyle=e.hf>0?'#fff':'#3a3f4a';c.strokeStyle='#ff3858';c.lineWidth=3;c.beginPath();c.arc(0,0,e.r,0,6.283);c.fill();c.stroke();c.restore();continue}
   c.beginPath();c.moveTo(v[0],v[1]);for(let q=2;q<v.length;q+=2)c.lineTo(v[q],v[q+1]);c.closePath();c.fill();c.stroke();
   if(lava){c.fillStyle='rgba(255,176,58,.8)';c.beginPath();c.arc(0,0,e.r*.35,0,6.283);c.fill()}}
  c.restore()}
 /* bells */
 for(const bl of s.BL.a){const t=bellTier(bl.h),bs=bellSprite(t,bl.r,s.DPR,low);c.save();c.translate(bl.x,bl.y);
  /* progress pips: 6 dots toward rainbow */
  for(let q=0;q<6;q++){const a=-Math.PI/2+(q-2.5)*.42;c.fillStyle=q<bl.h?bellTier(q+1).c:'rgba(255,255,255,.22)';c.beginPath();c.arc(Math.cos(a)*(bl.r+11),Math.sin(a)*(bl.r+11),3.2,0,6.283);c.fill()}
  c.rotate(Math.sin(bl.spin)*.35);
  c.drawImage(bs.cv,-bs.half,-bs.half,bs.sz,bs.sz);c.restore();
  if(bl.first&&bl.h<2){c.save();c.font='800 15px Kanit';c.textAlign='center';c.fillStyle='#fff';c.strokeStyle='rgba(0,0,0,.75)';c.lineWidth=4;const tx=s.T('ยิงซ้ำ = เปลี่ยนสี!');c.strokeText(tx,bl.x,bl.y+bl.r+24);c.fillText(tx,bl.x,bl.y+bl.r+24);c.restore()}}
 /* shots */
 const B=s.B.a;
 if(od){for(const b of B){c.fillStyle=b.rb?`hsl(${(s.t*420)%360},100%,72%)`:'#6ef7ff';c.fillRect(b.x-(b.rb?5:3),b.y-(b.rb?22:14),b.rb?10:6,b.rb?32:20)}}
 else{const S=shotArt();if(!S){c.fillStyle='#6ef7ff';for(const b of B){if(b.wb)continue;c.fillRect(b.x-3,b.y-14,6,20)}c.fillStyle='#ffb35a';for(const b of B)if(b.wb)c.fillRect(b.x-2,b.y-10,4,14)}
  else{c.save();c.globalCompositeOperation='lighter';
   for(const b of B){c.save();c.translate(b.x,b.y);if(b.vx)c.rotate(Math.atan2(b.vx,-b.vy));
    if(b.wb){if(!low){c.globalAlpha=.6;c.drawImage(S.glowG,-14,-26,28,34);c.globalAlpha=1}c.drawImage(S.gold,-6,-30,12,46)}
    else{if(!low){c.globalAlpha=.75;c.drawImage(S.glow,-30,-44,60,70);c.globalAlpha=1}c.drawImage(S.out,-16,-52,32,104);c.drawImage(S.core,-6,-40,12,76)}c.restore()}
   /* muzzle flash on each shot */if(s.mz>0&&s.state!=='done'){c.globalAlpha=Math.min(1,s.mz/.07);const ny=p.y-26*sc;for(const dx of p.spread>1?[0]:[-10,10])c.drawImage(S.glow,p.x+dx-26,ny-36,52,52);c.globalAlpha=1}
   c.restore()}}
 /* plasma hit sparks: soft flash + 5 shards flying out (gradient, no ray lines) */
 {const S=SHOT;if(S&&s.HS.a.length){c.save();c.globalCompositeOperation='lighter';for(const h of s.HS.a){const k=1-h.life/.18;c.globalAlpha=Math.max(0,1-k);
   if(!low){const r=(h.wb?26:40)*(.6+.6*k);c.drawImage(h.wb?S.glowG:S.glow,h.x-r,h.y-r,r*2,r*2)}
   if(!h.wb)for(let q=0;q<5;q++){const a=h.a+q*1.2566,d=8+30*k,z=12*(1-k*.5);c.drawImage(S.shard,h.x+Math.cos(a)*d-z/2,h.y+Math.sin(a)*d-z/2,z,z)}}c.restore()}}
 c.lineWidth=2;c.strokeStyle='#fff';
 for(const b of s.EB.a){c.fillStyle=b.ember?'#ff8a2b':'#ff3858';c.beginPath();c.arc(b.x,b.y,b.ember?6.5:7.5,0,6.283);c.fill();c.stroke()}
 /* ship light sources (world = screen px): muzzle flash, nearby plasma shots, engine glow, PULSE, enemy shots, lasers, warp gate */
 const LT=window.LIT&&LIT.on&&!low?LIT:null;
 if(LT&&s.state!=='done'){LT.begin(c);const cy=[.55,.95,1];
  if(s.mz>0)LT.add(p.x,p.y-50,30,230,cy,2.2*Math.min(1,s.mz/.07));
  LT.add(p.x,p.y+62,18,140,p.od>0?[1,.45,.85]:[.3,.85,1],.8);
  if(s.flash>0)LT.add(p.x,p.y-90,60,420,[.8,.95,1],3*s.flash);
  let n=0;for(const b of B){if(n>=2)break;if(!b.wb&&p.y-b.y<150&&p.y-b.y>0){LT.add(b.x,b.y,16,170,p.od>0?[1,.6,.9]:cy,1.1);n++}}
  for(const b of s.EB.a){const dx=b.x-p.x,dy=b.y-p.y;if(dx*dx+dy*dy<260*260)LT.add(b.x,b.y,16,300,b.ember?[1,.55,.2]:[1,.22,.28],3.2)}
  for(const l of s.L.a)if(!(l.warn>0)&&Math.abs(l.x-p.x)<220)LT.add(l.x,p.y,40,240,[1,.25,.35],2.2);
  if(s.t>=CFG.p3)LT.add(W/2,s.gateY,140,Math.max(W,H),[.75,.9,1],1.3)}
 /* ship */
 if(s.state!=='done'){c.save();c.translate(p.x,p.y);const bank=Math.max(-.22,Math.min(.22,p.vx*.00045)),SI=img(SHIP_ART),art=SI.complete&&SI.naturalWidth>0,roll=bank/.22;c.rotate(art?bank*.35:bank);c.scale(sc,sc);
  if(p.inv>0&&Math.floor(p.inv*18)%2===0)c.globalAlpha=.42;
  if(p.od>0||p.spread>1){const f=p.od>0?p.od/CFG.odSec:p.spT/CFG.spreadSec;c.strokeStyle=p.od>0?'#ff5fd2':'#38f2ff';c.lineWidth=3.5;c.beginPath();c.arc(0,0,50,-Math.PI/2,-Math.PI/2+6.283*Math.max(0,f));c.stroke()}
  const fl=22+Math.random()*14+(p.od>0?18:0),fg=c.createLinearGradient(0,36,0,36+fl);fg.addColorStop(0,'#fff');fg.addColorStop(.4,p.od>0?'#ff5fd2':'#38f2ff');fg.addColorStop(1,'rgba(56,242,255,0)');
  const sq=1-.3*Math.abs(roll);
  c.fillStyle=fg;if(art){const f2=fl*.8,ex=sq*6;c.beginPath();c.moveTo(-ex-4,50);c.lineTo(-ex,50+f2);c.lineTo(-ex+4,50);c.fill();c.beginPath();c.moveTo(ex-4,50);c.lineTo(ex,50+f2);c.lineTo(ex+4,50);c.fill()}
  else{c.beginPath();c.moveTo(-11,36);c.lineTo(-7,36+fl);c.lineTo(-3,36);c.fill();c.beginPath();c.moveTo(3,36);c.lineTo(7,36+fl);c.lineTo(11,36);c.fill()}
  if(art){/* top-down star ship as in the launch/landing clips: nose up, wings left/right, short engine tail (TUM 15 Dec), core at (0,8); roll = squeeze + low-wing shade */
   c.save();c.scale(sq,1);const a0=c.globalAlpha,ar=Math.abs(roll);c.globalAlpha=a0*(1-ar);const NI=LT&&img(SHIP_N);if(!(NI&&LT.draw(c,SI,0,0,SI.naturalWidth,SI.naturalHeight,-54,-54,108,108,NI,.78)))c.drawImage(SI,-54,-54,108,108);
   if(ar>.02){c.globalAlpha=a0*ar;c.drawImage(shipRoll(SI,roll<0?-1:1),-54,-54,108,108)}c.globalAlpha=a0;c.restore()}else c.drawImage(shipSprite(s.DPR),-40,-46,80,92);
  c.fillStyle='#fff';c.beginPath();c.arc(0,8,4.5,0,6.283);c.fill();/* hitbox core */
  const wy=Math.sin(s.t*6)*5;s.wings.forEach((u,q)=>{const im=sprite(u,30,30,s.DPR,1),wx=q?WINGX:-WINGX;if(im)c.drawImage(im,wx-15,4+wy-15,30,30)});
  /* empty wingman slots draw nothing (TUM 15 Dec: no yellow dots when there is no captain) */
  c.restore()}}
 if(s.tl)s.tl.over(c);
 /* Intelfy juice (TUM 16 Dec): NOVA PULSE = double shockwave + zoom-blur streaks out of the ship; warp-gate entry = zoom streaks into the gate */
 jzoom(c,s);
 /* particles + popups */
 for(const q of s.FX.a){c.globalAlpha=Math.max(0,q.life/q.max);if(s.tl&&s.tl.view){s.tl.spark(c,q);continue}c.fillStyle=q.c;c.fillRect(q.x-q.r,q.y-q.r,q.r*2,q.r*2)}c.globalAlpha=1;
 c.textAlign='center';for(const q of s.POP.a){c.globalAlpha=Math.max(0,q.life/q.max);c.font=`800 ${q.size}px Kanit,"Chakra Petch"`;c.lineJoin='round';c.lineWidth=Math.max(4,q.size*.2);c.strokeStyle='#04060e';c.strokeText(q.text,q.x,q.y);c.fillStyle=q.c;c.fillText(q.text,q.x,q.y)}c.lineWidth=1;c.globalAlpha=1;/* Intelfy: solid dark outline on field text */
 if(s.inv>performance.now()){c.save();c.globalCompositeOperation='difference';c.fillStyle='#fff';c.fillRect(-50,-50,W+100,H+100);c.restore()}/* impact frame, real time so hit-stop can't stretch it */
 if(s.flash>0){c.fillStyle=`rgba(255,250,230,${s.flash})`;c.fillRect(0,0,W,H)}
 c.restore()}
function cover(c,im,W,H,a){if(!im||!im.complete||!im.naturalWidth||a<=.01)return;const cv=bgCache(im,W,H);c.globalAlpha=a;if(cv)c.drawImage(cv,0,0,W,H);else{const r=Math.max(W/im.naturalWidth,H/im.naturalHeight),w=im.naturalWidth*r,h=im.naturalHeight*r;c.drawImage(im,(W-w)/2,(H-h)/2,w,h)}c.globalAlpha=1}

window.WARP={play,CFG,active:()=>!!A,
 /* dev/screenshot helpers */
 _s:()=>A,_pulse:fz=>{if(!A)return;if(A.state==='idle'){A.launched=1;start()}A.pulse=100;pulse();if(fz)setTimeout(()=>{if(A)A.JWZ=1},fz)},_skipTo:t=>{if(A&&A.state==='playing')A.t=t}};
})();
