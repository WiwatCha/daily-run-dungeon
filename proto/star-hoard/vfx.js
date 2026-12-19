/* VFX prototype (TUM 19 Dec 2026): texture effects from the Brackeys VFX Bundle (CC0: Picster, Kenney, Thomas Iché, CodeManu).
   ON by default (TUM 19 Dec 22:12). ?vfx=0 turns it off (kept for the tab in sessionStorage drf-vfx, also read from the main game's URL).
   1) Particles: soft glow dots, 4-point stars and streaks instead of flat 4 px squares. Each keeps its game colour
      (red = enemy, gold = power, cyan = player) as a multi-step gradient: deep colour -> colour -> light -> white core.
   2) Rings: soft gradient ring texture instead of a solid one-colour stroke.
   3) Hit sparks: hand-drawn impact strokes on slash hit (cyan), parry (cyan), PERFECT (gold + flare), heavy slash (gold).
      Placed on the enemy's edge facing the hero, so the enemy's face/eye stays visible.
   4) Enemy death: anime explosion (13 frames) recoloured per planet (BGK) over dark smoke, with stars and shards.
   Art in art/fx/vfx/ (~240 KB). Tints are made once per colour on small canvases, then only drawImage each frame.
   Low graphics (html.low / parent.LOW / LOWG()): half the stars, no smoke or shards. */
(function(){
const QS=new URLSearchParams(location.search);let PQ=null;try{if(parent!==window)PQ=new URLSearchParams(parent.location.search)}catch(e){}
const arg=k=>QS.has(k)?QS.get(k):PQ&&PQ.has(k)?PQ.get(k):null;
let want=arg('vfx');try{if(want!=null)sessionStorage.setItem('drf-vfx',want);else want=sessionStorage.getItem('drf-vfx')}catch(e){}
const OFF={on:false,parts(){},rings(){},hit(){},boom(){},draw(){}};window.VFX=OFF;
/* TUM 19 Dec 22:12: ON by default in the main game; ?vfx=0 turns it off (kept for the tab) */if(want==='0')return;
const GH=/\/proto\//.test(location.pathname),ROOT=GH?'../../art/fx/vfx/':'vfx/';
const IMG={};for(const n of['glow','star','trace','ring','smoke','shard','impact','boom']){const i=new Image();i.decoding='async';i.src=ROOT+n+'.webp';IMG[n]=i}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
/* colour helpers */
const hex=c=>{if(typeof c!=='string')return[255,255,255];let m=/^#([0-9a-f]{3})$/i.exec(c);if(m)return m[1].split('').map(x=>parseInt(x+x,16));m=/^#([0-9a-f]{6})/i.exec(c);if(m)return[0,2,4].map(k=>parseInt(m[1].substr(k,2),16));m=/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c);return m?[+m[1],+m[2],+m[3]]:[255,255,255]};
const mix=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
/* gradient ramp from one game colour: 0 deep, .45 colour, .8 light, 1 white */
const rampOf=c=>{const b=hex(c);return[[0,mix([0,0,0],b,.35)],[.45,b],[.8,mix(b,[255,255,255],.55)],[1,[255,255,255]]]};
const rampAt=(R,v)=>{for(let k=1;k<R.length;k++)if(v<=R[k][0]){const t=(v-R[k-1][0])/(R[k][0]-R[k-1][0]);return mix(R[k-1][1],R[k][1],t)}return R[R.length-1][1]};
/* tint a white-on-alpha texture with a ramp (brightness of each pixel picks the ramp colour); cached */
const TC=new Map();
function tinted(name,c,ramp){const k=name+'|'+c;let t=TC.get(k);if(t)return t;const im=IMG[name];if(!ok(im))return null;
 const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const x=cv.getContext('2d');x.drawImage(im,0,0);
 try{const d=x.getImageData(0,0,cv.width,cv.height),p=d.data,R=ramp||rampOf(c);for(let i=0;i<p.length;i+=4){const a=p[i+3];if(!a)continue;const q=rampAt(R,a/255);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}x.putImageData(d,0,0)}catch(e){x.globalCompositeOperation='source-atop';x.fillStyle=c;x.fillRect(0,0,cv.width,cv.height)}
 TC.set(k,cv);if(TC.size>160)TC.delete(TC.keys().next().value);return cv}
/* planet palettes for the death explosion (fire keeps the drawn colours) */
const BOOMP={wind:[[0,[0,40,30]],[.28,[30,200,140]],[.5,[150,255,200]],[.8,[200,255,225]],[1,[235,255,245]]],thunder:[[0,[30,0,70]],[.28,[140,60,255]],[.5,[210,170,255]],[.8,[225,200,255]],[1,[245,235,255]]],earth:[[0,[50,25,0]],[.28,[200,130,40]],[.5,[255,215,130]],[.8,[255,230,170]],[1,[255,245,220]]],water:[[0,[0,20,70]],[.28,[30,130,255]],[.5,[130,225,255]],[.8,[180,240,255]],[1,[230,250,255]]],dark:[[0,[40,0,40]],[.28,[170,40,200]],[.5,[255,120,220]],[.8,[255,170,235]],[1,[255,230,250]]],light:[[0,[70,40,0]],[.28,[255,190,60]],[.5,[255,235,150]],[.8,[255,245,190]],[1,[255,252,235]]]};
let BOOMC=null;function boomSheet(bg){if(BOOMC&&BOOMC.bg===bg)return BOOMC.cv;const im=IMG.boom;if(!ok(im))return null;const P=BOOMP[bg];if(!P){BOOMC={bg,cv:im};return im}
 const cv=document.createElement('canvas');cv.width=im.naturalWidth;cv.height=im.naturalHeight;const x=cv.getContext('2d');x.drawImage(im,0,0);
 try{const d=x.getImageData(0,0,cv.width,cv.height),p=d.data;for(let i=0;i<p.length;i+=4){if(!p[i+3])continue;const h=(p[i+1]+p[i+2])/510,q=rampAt(P,h);p[i]=q[0];p[i+1]=q[1];p[i+2]=q[2]}x.putImageData(d,0,0)}catch(e){BOOMC={bg,cv:im};return im}
 BOOMC={bg,cv};return cv}
/* tests: window.__vfxNow (seconds) freezes the effect clock for frame-stepped shots */
const NOW=()=>window.__vfxNow!=null?window.__vfxNow:performance.now()/1000;
const FX=[];/* own effects: {k,x,y,t0,T,...} */
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
let lowDoc=document.documentElement.classList.contains('low');try{lowDoc=lowDoc||!!(parent&&parent.LOW)}catch(e){}
const HITC={hit:'#7ff3ff',parry:'#7ff3ff',pf:'#ffd76a',heavy:'#ffd76a',heavypf:'#ffd76a'};
const V={on:true,
 /* replaces the square particle loop; same fx array (x,y,vx,vy,t,c,l) */
 parts(g,fx,S,lo){const gl=IMG.glow,st=IMG.star,tr=IMG.trace;if(!ok(gl)){for(const f of fx){g.globalAlpha=Math.min(1,f.t*2);g.fillStyle=f.c;g.fillRect(f.x-2,f.y-2,4,4)}g.globalAlpha=1;return}
  g.save();g.globalCompositeOperation='lighter';let n=0;
  for(const f of fx){const a=Math.min(1,f.t*2);g.globalAlpha=a;n++;
   if(f.l||(n%3===1)){/* streak along the flight */const t=tinted('trace',f.c);if(!t)continue;const sp=Math.hypot(f.vx,f.vy),len=Math.max(10*S,Math.min(60*S,sp*.06)),w=len*.32;g.save();g.translate(f.x,f.y);g.rotate(Math.atan2(f.vy,f.vx)+Math.PI/2);g.drawImage(t,-w/2,-len/2,w,len);g.restore()}
   else if(n%3===2&&!lo){const t=tinted('star',f.c);if(!t)continue;const s=(14+10*a)*S;g.drawImage(t,f.x-s/2,f.y-s/2,s,s)}
   else{const t=tinted('glow',f.c);if(!t)continue;const s=(10+6*a)*S;g.drawImage(t,f.x-s/2,f.y-s/2,s,s)}}
  g.restore();g.globalAlpha=1},
 /* replaces the solid ring strokes; same rings array (x,y,t,T,r0,r1,c,w) */
 rings(g,rings){const im=IMG.ring;g.save();g.globalCompositeOperation='lighter';
  for(const o of rings){const p=1-o.t/o.T,e=1-(1-p)*(1-p),r=o.r0+(o.r1-o.r0)*e;const t=tinted('ring',o.c);
   if(!t){g.globalAlpha=(1-p)*.9;g.strokeStyle=o.c;g.lineWidth=o.w*(1-p*.7);g.beginPath();g.arc(o.x,o.y,r,0,7);g.stroke();continue}
   const sz=2*r/.5625;g.globalAlpha=(1-p)*.95;g.drawImage(t,o.x-sz/2,o.y-sz/2,sz,sz)}
  g.restore();g.globalAlpha=1},
 /* hit spark at (x,y); ang = direction from the enemy to the hero (spark leans that way) */
 hit(x,y,k,S,ang,sw){if(FX.length>40)FX.shift();const big=k==='pf'||k==='heavypf',m=sw?1.4:1;/* sw = sword slash on the enemy (TUM 19 Dec 22:05: 0.4 s, x1.4, replaces the old white line) */FX.push({k:'hit',x,y,t0:NOW(),T:sw?.4:big?.34:.26,c:HITC[k]||'#7ff3ff',sz:(k==='pf'||k==='heavypf'?260:k==='heavy'?240:k==='parry'?200:190)*(S||1)*m,rot:(ang||0)+(Math.random()-.5)*.9,big,S:S||1})},
 /* enemy death */
 boom(x,y,S,bg,lo,sc){S=S||1;sc=sc||1;FX.push({k:'boom',x,y,t0:NOW(),T:.75,S,bg,lo,sc});
  if(!lo){for(let i=0;i<5;i++){const a=Math.random()*6.283,v=(260+Math.random()*320)*S*sc;FX.push({k:'shard',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-120*S,t0:NOW(),T:.9,rot:Math.random()*6,vr:(Math.random()-.5)*14,sz:(26+Math.random()*24)*S*sc})}}
  const n=lo?6:12;for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(220+Math.random()*420)*S*sc;FX.push({k:'spark',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t0:NOW(),T:.55+Math.random()*.35,sz:(30+Math.random()*34)*S*sc,c:Math.random()<.6?'#ffd76a':'#fff1c2'})}},
 draw(g){if(!FX.length)return;const now=NOW();
  for(let i=FX.length-1;i>=0;i--){const f=FX[i],u=(now-f.t0)/f.T;if(u>=1||u<0){FX.splice(i,1);continue}
   if(f.k==='boom'){const sh=boomSheet(f.bg);if(!f.lo&&ok(IMG.smoke)){/* dark smoke under the blast so it reads on bright planets */const s=(260+300*u)*f.S*f.sc;g.save();g.globalAlpha=.38*Math.min(1,u*5)*(1-u*u);g.filter='none';const sm=tinted('smoke','#1c0d0b',[[0,[20,10,10]],[1,[45,26,24]]]);if(sm)g.drawImage(sm,f.x-s/2,f.y-s/2+10*f.S,s,s);g.restore()}
    if(sh){const fw=sh.width/5,fh=sh.height/3,fi=Math.min(12,2+Math.floor(u*11)),s=(320+120*u)*f.S*f.sc;g.save();g.globalAlpha=.92*(u>.8?(1-u)/.2:1);g.drawImage(sh,(fi%5)*fw,Math.floor(fi/5)*fh,fw,fh,f.x-s/2,f.y-s/2,s,s);g.restore()}}
   else if(f.k==='hit'){const im=IMG.impact;const t=tinted('impact',f.c);if(!t||!ok(im))continue;const fw=t.width/5,fh=t.height/3,fi=Math.min(14,Math.floor(u*15)),s=f.sz;g.save();g.globalCompositeOperation='lighter';g.translate(f.x,f.y);g.rotate(f.rot);g.drawImage(t,(fi%5)*fw,Math.floor(fi/5)*fh,fw,fh,-s*.39,-s/2,s*.78,s);g.restore();
    const gw=tinted('glow',f.c);if(gw&&u<.5){const s2=(f.big?190:120)*f.S*(1-u);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-u*2;g.drawImage(gw,f.x-s2/2,f.y-s2/2,s2,s2);g.restore()}
    if(f.big){const st=tinted('star',f.c);if(st){const s3=f.sz*.8*(u<.25?.6+1.6*u:1-(u-.25)*.9);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-u;g.drawImage(st,f.x-s3/2,f.y-s3/2,s3,s3);g.restore()}}}
   else if(f.k==='spark'){const dt=now-f.t0,x=f.x+f.vx*dt*(1-dt*.6),y=f.y+f.vy*dt*(1-dt*.6),t=tinted('star',f.c);if(!t)continue;const s=f.sz*(1-u*.6);g.save();g.globalCompositeOperation='lighter';g.globalAlpha=1-u;g.drawImage(t,x-s/2,y-s/2,s,s);g.restore()}
   else if(f.k==='shard'){const dt=now-f.t0,x=f.x+f.vx*dt,y=f.y+f.vy*dt+420*f.sz/40*dt*dt,t=tinted('shard','#3a2a2a',[[0,[25,18,20]],[.6,[70,52,52]],[1,[120,95,90]]]);if(!t)continue;g.save();g.globalAlpha=Math.min(1,(1-u)*2);g.translate(x,y);g.rotate(f.rot+f.vr*dt);g.drawImage(t,-f.sz/2,-f.sz/2,f.sz,f.sz);g.restore()}}}
};
V._t={FX,IMG,TC};window.VFX=V;
})();
