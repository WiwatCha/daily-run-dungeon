// ===== FX: PixiJS (WebGL) battle stage + full-screen effects. Falls back to no-ops if Pixi/WebGL is unavailable. =====
window.FX=(function(){
 const stub={ok:false,ready:Promise.resolve(),mount(){},setBg(){},setFoe(){},hitFoe(){},me(){},parry(){},foeAttack(){},foeDie(){},qteShow(){},qteRing(){},qteResult(){},qteHide(){},cutIn:()=>Promise.resolve(),prewarm:()=>Promise.resolve(),skillBanner:()=>Promise.resolve(),roleFx(){},foeWindup(){},foeMove(){},foeImpact(){},parryResult(){},beat(){},lumenCard(){},lstar(){},flash(){},resize(){},breakFx(){},setStun(){},finish(){},reset(){},ultimate(){},foeLunge:()=>Promise.resolve(),foeCharge:()=>Promise.resolve(),lungeEnd(){},setMoods(){},mood(){},wp(){},con(){},conHit:()=>false,conShatter(){},blink(){},shoot:()=>'body',gunNum(){},bigNum(){},aim(){},ammo(){}};
 if(typeof PIXI==='undefined'||!window.document||!document.createElement)return stub;
 const api={ok:false};let stageApp,ovApp,W=600,H=300,OW=innerWidth,OH=innerHeight;
 /* v88 perf (TUM 11 Dec: stutter on the star burst): ONE cached rect of the battle canvas for every caller (overlay, rig anchor, sword, beat ring,
    damage cue, foe head slot). Reading getBoundingClientRect after the HUD was written forces a full layout mid-frame; the rect only changes
    on resize/scroll/canvas resize/mount, so it is re-read then (and at most every 300 ms as a safety net, at the top of a frame). */
 let ovR=null,ovRT=0;const ZR={left:0,top:0,right:0,bottom:0,width:0,height:0};
 const stR=()=>{if(ovR)return ovR;const c=stageApp&&stageApp.canvas;if(!c||!c.isConnected)return ZR;ovRT=performance.now();ovR=c.getBoundingClientRect();return ovR};
 // battery saver: lower canvas resolution (stage 1.5x, overlay 1x) instead of up to 2x
 // low tier (weak phones): 1x canvases, no MSAA, 30fps, fewer particles, no live blur/text shadows
 const RES=k=>Math.min(window.LOW?1:window.LITE?(k?1:1.5):2,devicePixelRatio||1);
 const tweens=[],parts=[];let hitStop=0,lastTick=0;
 let ovIdle=0,ovBase=99;const ovWake=()=>{ovIdle=0;try{if(ovApp&&!ovApp.ticker.started)ovApp.ticker.start()}catch(e){}};
 const tween=(d,fn,done)=>{ovWake();return tweens.push({t:0,d,fn,done})};
 const ease=p=>1-Math.pow(1-p,3),back=p=>{const c=1.7;return 1+(c+1)*Math.pow(p-1,3)+c*Math.pow(p-1,2)};
 const col=s=>typeof s==='number'?s:parseInt(String(s).replace('#',''),16);
 function softTex(){const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.3,'rgba(255,255,255,.8)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return PIXI.Texture.from(c)}
 function streakTex(){const c=document.createElement('canvas');c.width=128;c.height=16;const x=c.getContext('2d'),g=x.createLinearGradient(0,0,128,0);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.7,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,1)');x.fillStyle=g;x.beginPath();x.ellipse(64,8,64,4,0,0,Math.PI*2);x.fill();return PIXI.Texture.from(c)}
 const svgCache={};
 const faceOf=s=>{const m=/#f=([\d.]+),([\d.]+)/.exec(s.charAt(0)==='<'?'':s);return m?[+m[1],+m[2]]:null};
 const safeP=(pr,ms,onTimeout)=>Promise.race([pr,new Promise(res=>setTimeout(()=>{try{onTimeout&&onTimeout()}catch(e){}res()},ms))]);
 const glowCache={};
 function shrink(img,max){const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,k=Math.min(1,max/Math.max(w,h));if(k>=1&&max>200)return img;const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w*k));c.height=Math.max(1,Math.round(h*k));c.getContext('2d').drawImage(img,0,0,c.width,c.height);return c}
 function svgTex(key,svg){if(svgCache[key])return svgCache[key];svgCache[key]=new Promise(res=>{const img=new Image();img.decoding='async';/* v69: pictures may come from another origin (preview hosts redirect them): ask for CORS so WebGL accepts them */if(svg.charAt(0)!=='<')img.crossOrigin='anonymous';
  const ok=()=>{try{const src=shrink(img,window.LOW?640:1024);const t=PIXI.Texture.from(src);t.__img=img;res(t)}catch(e){res(PIXI.Texture.WHITE)}};
  img.onload=()=>{img.decode?img.decode().then(ok,ok):ok()};img.onerror=()=>res(PIXI.Texture.WHITE);img.src=svg.charAt(0)==='<'?'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg):svg});return svgCache[key]}
 // soft glow made once per image (replaces a full-screen blur filter that ran every frame)
 function glowTex(key,t){if(glowCache[key])return glowCache[key];const img=t.__img;if(!img)return t;const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height,k=72/Math.max(w,h),c=document.createElement('canvas'),pad=10;
  c.width=Math.round(w*k)+pad*2;c.height=Math.round(h*k)+pad*2;const x=c.getContext('2d');try{x.filter='blur(4px)'}catch(e){}x.drawImage(img,pad,pad,c.width-pad*2,c.height-pad*2);const g=PIXI.Texture.from(c);g.__pad=pad/(c.width-pad*2);return glowCache[key]=g}
 let foeHF,SOFT,STREAK,ovW,world,bgS,cityC,grid,dust,foeC,foeS,foeG,shadow,fxL,numL,ovDim,qC,qTgt,qTgtG,qRing,qLbl,qHint,cutC,flashG,vign;
 function txt(s,size,fill,extra){return new PIXI.Text({text:s,style:Object.assign({fontFamily:'Kanit, sans-serif',fontSize:size,fontWeight:'800',fontStyle:'italic',fill,stroke:{color:'#12001c',width:Math.max(3,size/7)},dropShadow:window.LOW?false:{color:'#000',blur:6,distance:3,alpha:.55},align:'center'},extra||{})})}
 const OVS=1.16;
 let bgImg=null,bgUrl='';
 function drawLayer(k){const WW=Math.ceil(W*OVS),c=document.createElement('canvas'),r=RES(0);c.width=WW*r;c.height=H*r;const x=c.getContext('2d');x.scale(r,r);let seed=7+k*31;const rnd=()=>(seed=(seed*9301+49297)%233280)/233280;
  if(k===0&&bgImg&&bgImg.complete&&bgImg.naturalWidth){/* per-planet battle backdrop (art/bg/<el>.webp or planet.bg), cover-fit + darken bottom so foe/UI stay readable */const iw=bgImg.naturalWidth,ih=bgImg.naturalHeight,sc=Math.max(WW/iw,H/ih);x.drawImage(bgImg,(WW-iw*sc)/2,(H-ih*sc)/2,iw*sc,ih*sc);const d=x.createLinearGradient(0,0,0,H);d.addColorStop(0,'rgba(5,8,20,.25)');d.addColorStop(.6,'rgba(5,8,20,.1)');d.addColorStop(1,'rgba(5,8,20,.6)');x.fillStyle=d;x.fillRect(0,0,WW,H);return PIXI.Texture.from(c)}
  if(k===0){const g=x.createLinearGradient(0,0,0,H);g.addColorStop(0,'#1b0f3d');g.addColorStop(.55,'#162a5c');g.addColorStop(1,'#0a0f1f');x.fillStyle=g;x.fillRect(0,0,WW,H);
   const moon=x.createRadialGradient(WW*.76,H*.2,0,WW*.76,H*.2,H*.5);moon.addColorStop(0,'rgba(255,61,154,.55)');moon.addColorStop(1,'rgba(255,61,154,0)');x.fillStyle=moon;x.fillRect(0,0,WW,H);
   x.fillStyle='rgba(255,220,240,.9)';x.beginPath();x.arc(WW*.76,H*.2,H*.07,0,7);x.fill();for(let i=0;i<70;i++){x.fillStyle=`rgba(255,255,255,${.2+rnd()*.6})`;x.fillRect(rnd()*WW,rnd()*H*.55,1.4,1.4)}
   for(let i=0;i<4;i++){const y=H*(.12+i*.09);x.fillStyle='rgba(120,80,200,.10)';x.beginPath();x.ellipse(rnd()*WW,y,WW*.3,H*.025,0,0,7);x.fill()}return PIXI.Texture.from(c)}
  const [base,shadeA,win,hmin,hvar]=k===1?[.6,'#231d5a',.22,.25,.45]:[.74,'#0f1533',.45,.2,.42];let px=-10;
  while(px<WW){const bw=(k===1?24:36)+rnd()*(k===1?46:70),bh=H*(hmin+rnd()*hvar),top=H*base-bh+H*.3;x.fillStyle=shadeA;x.fillRect(px,top,bw,H);
   if(k===2&&rnd()<.3){x.fillRect(px+bw*.4,top-H*.08,3,H*.08);x.fillStyle='#ff3d9a';x.fillRect(px+bw*.4-2,top-H*.08,7,4)}
   for(let wy=top+8;wy<H*.95;wy+=k===1?7:9)for(let wx=px+4;wx<px+bw-4;wx+=k===1?6:8)if(rnd()<win){x.fillStyle=rnd()<.5?'rgba(61,224,255,.55)':'rgba(255,209,102,.5)';x.fillRect(wx,wy,k===1?2:3,k===1?3:4)}
   if(rnd()<(k===1?.2:.4)){x.fillStyle=rnd()<.5?'#ff3d9a':'#3de0ff';x.shadowColor=x.fillStyle;x.shadowBlur=14;x.fillRect(px+6,top+14,bw*.5,4);x.shadowBlur=0}px+=bw+(k===1?2:5)}
  if(k===1){const f=x.createLinearGradient(0,H*.45,0,H*.85);f.addColorStop(0,'rgba(40,30,110,0)');f.addColorStop(1,'rgba(60,40,140,.55)');x.fillStyle=f;x.fillRect(0,H*.45,WW,H*.55)}
  else{const fl=x.createLinearGradient(0,H*.76,0,H);fl.addColorStop(0,'rgba(10,15,31,0)');fl.addColorStop(1,'rgba(10,15,31,.97)');x.fillStyle=fl;x.fillRect(0,H*.68,WW,H*.32)}
  return PIXI.Texture.from(c)}
 const cam={x:0,y:0},camT={x:0,y:0};let bgF,bgN,camHit=0;
 try{addEventListener('pointermove',e=>{camT.x=(e.clientX/innerWidth-.5)*2;camT.y=(e.clientY/innerHeight-.5)*2},{passive:true});addEventListener('deviceorientation',e=>{if(e.gamma==null)return;camT.x=Math.max(-1,Math.min(1,e.gamma/22));camT.y=Math.max(-1,Math.min(1,((e.beta||45)-45)/25))},{passive:true})}catch(e){}
 const pool=[];function spawn(o){if(parts.length>(window.LOW?90:260))return;const s=pool.pop()||new PIXI.Sprite(SOFT);s.texture=o.tex||SOFT;s.visible=true;s.rotation=0;s.anchor.set(.5);s.blendMode='add';s.tint=col(o.color||'#ffffff');s.x=o.x;s.y=o.y;s.alpha=o.a??1;s.scale.set(o.s||.3);if(o.rot!=null)s.rotation=o.rot;(o.layer||fxL).addChild(s);
  ovWake();parts.push({s,vx:o.vx||0,vy:o.vy||0,g:o.g||0,life:0,max:o.life||600,s0:o.s||.3,s1:o.s1??0,a0:o.a??1,drag:o.drag??.96,spin:o.spin||0,streak:!!o.tex})}
 function sparks(x,y,n,c,sp,layer){if(window.LOW)n=Math.ceil(n/2);for(let i=0;i<n;i++){const a=Math.random()*Math.PI*2,v=(sp||6)*(.4+Math.random());spawn({tex:STREAK,x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,rot:a,s:.35+Math.random()*.3,s1:.05,color:c,life:350+Math.random()*300,layer,g:.12})}}
 function glowBurst(x,y,c,s,layer){spawn({x,y,s:s*.2,s1:s,color:c,a:.9,life:380,layer,drag:1})}
 /* v87 perf: rings and slash blades are pooled sprites on canvas-drawn textures (drawn once, tinted), not a new PIXI.Graphics per burst.
   Canvas textures (not render textures) so the same texture works on both the stage and the overlay renderer. */
 const RINGT={},RK=8;function ringTex(w){const k=Math.round(w);if(RINGT[k])return RINGT[k];const R=40*RK,lw=k*RK,S2=Math.ceil(2*R+lw+8),cv=document.createElement('canvas');cv.width=cv.height=S2;const x=cv.getContext('2d');x.strokeStyle='#fff';x.lineWidth=lw;x.beginPath();x.arc(S2/2,S2/2,R,0,Math.PI*2);x.stroke();return RINGT[k]=PIXI.Texture.from(cv)}
 let SHT=null;function shardTex(){if(SHT)return SHT;const z=26,cv=document.createElement('canvas');cv.width=cv.height=64;const x=cv.getContext('2d');x.translate(32,32);x.beginPath();x.moveTo(0,-z);x.lineTo(z*.7,z*.5);x.lineTo(-z*.6,z*.4);x.closePath();x.fillStyle='rgba(207,239,255,.9)';x.fill();x.lineWidth=1.5;x.strokeStyle='#fff';x.stroke();return SHT=PIXI.Texture.from(cv)}
 let DIAT=null;function diaTex(){if(DIAT)return DIAT;const cv=document.createElement('canvas');cv.width=512;cv.height=64;const x=cv.getContext('2d');x.fillStyle='#fff';x.beginPath();x.moveTo(0,32);x.lineTo(256,0);x.lineTo(512,32);x.lineTo(256,64);x.closePath();x.fill();return DIAT=PIXI.Texture.from(cv)}
 const sprP=[];const sprGet=t=>{const s=sprP.pop()||new PIXI.Sprite();s.texture=t;s.anchor.set(.5);s.alpha=1;s.rotation=0;s.scale.set(1);s.tint=0xffffff;s.blendMode='add';s.visible=true;return s};const sprPut=s=>{if(s.parent)s.parent.removeChild(s);if(sprP.length<120)sprP.push(s);else s.destroy()};
 function ring(x,y,c,r,layer,w){const g=sprGet(ringTex(w||6));g.tint=col(c);g.x=x;g.y=y;(layer||fxL).addChild(g);
  tween(420,p=>{g.scale.set((.2+ease(p)*(r/40))/RK);g.alpha=1-p},()=>sprPut(g))}
 /* a blade = two stretched diamonds: coloured glow (half-height hh2) under a white core (half-height hh1) */
 function blade(len,hh1,hh2,c,a2){const C=new PIXI.Container(),g2=sprGet(diaTex()),g=sprGet(diaTex());g2.width=len;g2.height=hh2*2;g2.tint=col(c);g2.alpha=a2;g2.blendMode='inherit';g.width=len;g.height=hh1*2;g.blendMode='inherit';C.addChild(g2,g);C.blendMode='add';return C}
 const bladeDone=C=>{for(const s of [...C.children])sprPut(s);C.destroy()};
 function slash(x,y,ang,c,len){const C=blade(len,7,16,c,.55);C.x=x;C.y=y;C.rotation=ang;fxL.addChild(C);tween(300,p=>{C.scale.set(p<.3?p/.3:1,1-p*.8);C.alpha=p<.4?1:1-(p-.4)/.6},()=>bladeDone(C))}
 let HITCM=null;const hitCM=()=>{if(!HITCM){HITCM=new PIXI.ColorMatrixFilter();HITCM.brightness(2.6,false)}return HITCM};
 /* v83 (TUM fb7): on a portrait phone BREAK!/CRITICAL covered the foe: phone sizes are BREAK ~40% (≤36px), crit number ≤28px, CRITICAL! label ≤16px; PC unchanged */
 const PH=()=>W<H&&W<600;
 let DFC=0;const DFC_RE=/^[0-9,.\-+×!%A-Z ]+$/;
 function numFonts(){if(DFC)return DFC>0;try{if(document.fonts&&document.fonts.check&&!document.fonts.check('italic 800 48px Kanit'))return false;
  const ds=window.LOW?false:{color:'#000',blur:6,distance:3,alpha:.55};
  PIXI.BitmapFont.install({name:'DmgNorm',style:{fontFamily:'Kanit, sans-serif',fontSize:48,fontWeight:'800',fontStyle:'italic',fill:'#ffffff',stroke:{color:'#12001c',width:7},dropShadow:ds},chars:[['0','9'],['A','Z'],',.+-×!% ']});
  PIXI.BitmapFont.install({name:'DmgCrit',style:{fontFamily:'Kanit, sans-serif',fontSize:74,fontWeight:'800',fontStyle:'italic',fill:'#ff5a2a',stroke:{color:'#ffe27a',width:9},dropShadow:ds},chars:[['0','9'],',.+-×! ']});
  DFC=1}catch(e){DFC=-1}return DFC>0}
 const nPool=[],ncPool=[];
 const staticTexC={};
 function staticTxtSprite(key,label,size,fill,extra){const k=key+'|'+(PH()?1:0)+'|'+Math.round(size);let tex=staticTexC[k];
  if(!tex&&ovApp&&ovApp.renderer&&ovApp.renderer.generateTexture){try{const o=txt(label,size,fill,extra);tex=ovApp.renderer.generateTexture({target:o,resolution:RES(1)});o.destroy();staticTexC[k]=tex}catch(e){}}
  if(tex){const s=sprGet(tex);s.blendMode='normal';return s}
  const o=txt(label,size,fill,extra);o.anchor.set(.5);return o}
 const staticTxtPut=s=>{if(s instanceof PIXI.Sprite)sprPut(s);else if(!s.destroyed)s.destroy()};
 function num(s,x,y,c,big,o){o=o||{};const str=String(s),crit=o.crit,sz=crit?(PH()?28:74):o.small?27:big?45:34;
  let t,pooled=0;
  if(numFonts()&&DFC_RE.test(str)){
   if(crit){t=ncPool.pop()||new PIXI.BitmapText({text:'',style:{fontFamily:'DmgCrit',fontSize:74}});t.text=str;t.style.fontSize=sz;t.tint=0xffffff;pooled=2}
   else{t=nPool.pop()||new PIXI.BitmapText({text:'',style:{fontFamily:'DmgNorm',fontSize:48}});t.text=str;t.style.fontSize=sz;t.tint=col(c);pooled=1}
   t.anchor.set(.5);t.alpha=1;t.scale.set(1)
  }else{t=crit?txt(str,sz,'#ff5a2a',{stroke:{color:'#ffe27a',width:PH()?4:9}}):txt(str,sz,c);t.anchor.set(.5)}
  const f=Math.min(1,Math.max(W,innerWidth*.9)*(crit?.8:.9)/Math.max(1,t.width));
  const vx=(o.vx!=null?o.vx:(Math.random()-.5)*1.4),x0=f<1?W/2:x+(o.dx!=null?o.dx:Math.random()*40-20);t.x=x0;t.y=y;t.rotation=crit?-.12:(Math.random()-.5)*.12;numL.addChild(t);const life=crit?1250:1000;
  tween(life,p=>{const pop=p<.16?back(p/.16)*(crit?1.35:1.2):(crit?1.35:1.2)-(p-.16)*.25;t.scale.set(f*pop);t.x=x0+vx*p*60;t.y=y-(crit?40:70)*ease(p)-(crit&&p<.1?(1-p/.1)*30:0);t.alpha=p<.72?1:1-(p-.72)/.28},()=>{numL.removeChild(t);if(pooled===2&&ncPool.length<24)ncPool.push(t);else if(pooled===1&&nPool.length<36)nPool.push(t);else if(!t.destroyed)t.destroy()});
  if(crit){const ct=staticTxtSprite('CRIT','CRITICAL!',PH()?16:30,'#ffe27a',{stroke:{color:'#7a1200',width:PH()?3:6}});ct.x=x0;ct.y=y-sz*(PH()?.9:.62);ct.rotation=-.12;numL.addChild(ct);tween(life,p=>{ct.scale.set(p<.12?back(p/.12):1);ct.y=y-sz*(PH()?.9:.62)-40*ease(p);ct.alpha=p<.7?1:1-(p-.7)/.3},()=>staticTxtPut(ct))}}
 let shakeT=0,shakeA=0,kb=0,sq=0,kx=0,ky=0;const shake=(a,t)=>{shakeA=Math.max(shakeA,a);shakeT=Math.max(shakeT,t||250)};
 function layoutStage(){for(const [sp,k] of [[bgS,0],[bgF,1],[bgN,2]]){const old=sp.texture;sp.texture=drawLayer(k);sp.width=W*OVS;sp.height=H;try{if(old&&old!==PIXI.Texture.EMPTY&&old.destroy)old.destroy(true)}catch(e){}}if(foeC){foeC.x=W/2;foeC.baseY=H*.56;fitFoe()}if(shadow){shadow.clear().ellipse(0,0,W*.16,H*.035).fill({color:0x000000,alpha:.45});shadow.x=W/2;shadow.y=H*.9}}
 function fitFoe(){if(!foeS||!foeS.texture)return;const s=Math.min(H*.82/foeS.texture.height,W*.6/foeS.texture.width)*(api.foeK||1);foeS.scale.set(s);foeS.__bs=s;const gt=foeG.texture,gk=gt&&gt.__pad!=null?(foeS.texture.width*s*1.08*(1+gt.__pad*2))/gt.width:s*1.08;foeG.scale.set(gk)}
 api.ready=(async()=>{try{
  stageApp=new PIXI.Application();await stageApp.init({width:W,height:H,backgroundAlpha:0,antialias:!window.LOW,resolution:RES(0),autoDensity:true,preference:'webgl'});
  ovApp=new PIXI.Application();await ovApp.init({resizeTo:window,backgroundAlpha:0,antialias:!window.LOW,resolution:RES(1),autoDensity:true,preference:'webgl'});
  // battery: cap 60fps, skip rendering when nothing is on screen (stage off-screen / empty overlay)
  for(const a of [stageApp,ovApp]){a.ticker.maxFPS=window.LOW?30:60;a.ticker.remove(a.render,a)}
  /* v58e: an empty (cleared) Graphics draws nothing, so it no longer forces a full-screen overlay render every frame on every screen */const live=o=>o.visible&&o.alpha>.002&&(o.children&&o.children.length?o.children.some(live):!(o.constructor===PIXI.Container)&&!(o.context&&o.context.instructions&&!o.context.instructions.length));
  let stW=0,ovW0=0,pf=0,pt=0,pBad=0;stageApp.ticker.add(tk=>{const c=stageApp.canvas,on=!document.hidden&&c.isConnected&&stR().width>0;if(on||stW){/* v69: a render error must not kill the stage ticker for good (Pixi stops a ticker whose listener throws) */try{stageApp.render()}catch(e){if(!api.__re){api.__re=1;console.warn('stage render failed',e&&e.message)}}stW=on?1:0}
   /* auto tier: phone on 'lite' that averages <42fps over 2 x 4s windows of battle -> switch to low now and remember it */if(on&&window.GFX_AUTO&&window.LITE&&!window.LOW){pf++;pt+=Math.min(tk.deltaMS,250);if(pt>=4000){pBad=pf*1000/pt<42?pBad+1:0;pf=pt=0;if(pBad>=2)api.goLow()}}else{pf=pt=0}},null,-25);
  ovApp.ticker.add(()=>{const on=!document.hidden&&ovApp.stage.children.some(live);if(on||ovW0){try{ovApp.render()}catch(e){if(!api.__ro){api.__ro=1;console.warn('overlay render failed',e&&e.message)}}ovW0=on?1:0}
   /* v58e battery: off-fight with nothing to draw or animate -> stop the overlay's 60fps loop; anything added wakes it */if(!on&&!stageApp.ticker.started&&!tweens.length&&!parts.length&&ovApp.ticker.count<=ovBase){if(++ovIdle>45){ovIdle=0;ovApp.ticker.stop()}}else ovIdle=0},null,-25);
  SOFT=softTex();STREAK=streakTex();
  stageApp.canvas.className='pixi-stage';Object.assign(ovApp.canvas.style,{position:'fixed',inset:'0',zIndex:'40',pointerEvents:'none'});ovApp.canvas.className='pixi-ov';document.body.appendChild(ovApp.canvas);
  world=new PIXI.Container();stageApp.stage.addChild(world);bgS=new PIXI.Sprite();bgF=new PIXI.Sprite();bgN=new PIXI.Sprite();world.addChild(bgS,bgF,bgN);
  grid=new PIXI.Graphics();grid.blendMode='add';world.addChild(grid);dust=new PIXI.Container();world.addChild(dust);
  shadow=new PIXI.Graphics();world.addChild(shadow);foeC=new PIXI.Container();world.addChild(foeC);foeG=new PIXI.Sprite();foeG.anchor.set(.5);foeG.blendMode='add';
  foeS=new PIXI.Sprite();foeS.anchor.set(.5);foeHF=new PIXI.Sprite();foeHF.anchor.set(.5);foeHF.blendMode='add';foeHF.alpha=0;foeC.addChild(foeG,foeS,foeHF);fxL=new PIXI.Container();numL=new PIXI.Container();ovW=new PIXI.Container();ovW.addChild(fxL,numL);/* hit FX + numbers live on the full-screen overlay so they can burst past the stage frame */
  vign=new PIXI.Graphics();stageApp.stage.addChild(vign);
  ovApp.stage.addChild(ovW);/* v87 perf (TUM: stutter on Nova/Ultimate): the stage rect was read every frame, forcing a layout right after each DOM write; now it is cached and refreshed on resize/scroll, when the canvas resizes, and at most every 300 ms */const ovRz=()=>{ovR=null};addEventListener('resize',ovRz);addEventListener('scroll',ovRz,true);try{new ResizeObserver(ovRz).observe(stageApp.canvas)}catch(e){}api.stageMoved=ovRz;
  ovApp.ticker.add(()=>{const r=stR(),on=!!(r&&r.width>0);ovW.visible=on;if(!on)return;ovW.pivot.copyFrom(world.pivot);ovW.scale.copyFrom(world.scale);ovW.rotation=world.rotation;ovW.position.set(r.left+world.x,r.top+world.y)});
  ovDim=new PIXI.Graphics();ovApp.stage.addChild(ovDim);qC=new PIXI.Container();qC.visible=false;ovApp.stage.addChild(qC);
  qTgtG=new PIXI.Graphics();if(!window.LOW)qTgtG.filters=[new PIXI.BlurFilter({strength:10})];qTgtG.blendMode='add';qTgt=new PIXI.Graphics();qRing=new PIXI.Graphics();qRing.blendMode='add';
  qLbl=txt('',30,'#ffffff');qLbl.anchor.set(.5);qHint=new PIXI.Text({text:TX('แตะที่ไหนก็ได้ หรือกด Space ตอนวงทับกัน'),style:{fontFamily:'Kanit, sans-serif',fontSize:15,fill:'#c8d2f0'}});qHint.anchor.set(.5);qC.addChild(qTgtG,qTgt,qRing,qLbl,qHint);
  cutC=new PIXI.Container();ovApp.stage.addChild(cutC);flashG=new PIXI.Graphics();flashG.alpha=0;ovApp.stage.addChild(flashG);
  for(let i=0;i<(window.LOW?12:40);i++){const s=new PIXI.Sprite(SOFT);s.anchor.set(.5);s.blendMode='add';s.tint=Math.random()<.5?0xff3d9a:0x3de0ff;s.alpha=.15+Math.random()*.35;s.scale.set(.04+Math.random()*.1);s.x=Math.random()*W;s.y=Math.random()*H;s.v=.2+Math.random()*.5;dust.addChild(s)}
  layoutStage();let gt=0;
  stageApp.ticker.add(tk=>{try{stageTick(tk)}catch(e){console.warn('stage tick error',e&&e.message)}});
  function stageTick(tk){const ms=tk.deltaMS;lastTick=performance.now();if(hitStop>0){hitStop=Math.min(hitStop,400)-ms;return}gt+=ms;
   const tx=camT.x*.8+Math.sin(gt/3200)*.25,ty=camT.y*.5+Math.cos(gt/4100)*.15;cam.x+=(tx-cam.x)*.06;cam.y+=(ty-cam.y)*.06;camHit*=.9;const off=(W*OVS-W)/2;
   bgS.x=-off-cam.x*off*.25;bgS.y=-cam.y*4;bgF.x=-off-cam.x*off*.55;bgF.y=-cam.y*8;bgN.x=-off-cam.x*off*.95;bgN.y=-cam.y*12;
   grid.clear();const hz=H*.72;for(let i=-10;i<=10;i++)grid.moveTo(W/2+i*18,hz).lineTo(W/2+i*W*.16,H);for(let j=0;j<7;j++){const p=((j+(gt/900)%1)/7),y=hz+(H-hz)*p*p;grid.moveTo(0,y).lineTo(W,y)}bt*=Math.pow(.9,ms/16);grid.stroke({width:1+1.6*bt,color:btS?0xff8ad8:0x3de0ff,alpha:.22+.55*bt});echoTick(ms);
   for(const s of dust.children){s.y-=s.v*ms/16;s.x+=Math.sin((gt/1000)+s.v*10)*.2;if(s.y<-10){s.y=H+10;s.x=Math.random()*W}}
   if(foeC&&foeS.texture){kb*=.86;foeC.y=foeC.baseY+Math.sin(gt/600)*6+mvO.y+blO.y;foeC.x=W/2+kb-cam.x*off*1.3+mvO.x+blO.x;if(wpC&&wpC.visible){const k=1+.08*Math.sin(gt/170);wpC.scale.set(k/foeC.scale.x*(innerHeight>innerWidth?.5:1));/* TUM 10 Dec: half-size reticle on an upright phone; the hit area (wpC.R) is unchanged */wpC.b.alpha=(wpC.kind==='weak'?.35:.55)+.3*Math.abs(Math.sin(gt/240))}foeG.alpha=.45+Math.sin(gt/400)*.15+bt*.3;foeC.rotation=(stunC?Math.sin(gt/260)*.06:0)+mvO.r;if(mvA&&!charge)foeC.scale.set(mvO.s*(mvO.sx??1),mvO.s)}
   if(foeS&&foeS.__bs){if(sq>.003){sq*=.78;foeS.scale.set(foeS.__bs*(1+sq),foeS.__bs*(1-sq*.85))}else if(sq){sq=0;foeS.scale.set(foeS.__bs)}}
   if(stunC)stunC.children.forEach((q,i)=>{const a=gt/320+i*1.2566;q.x=W/2+Math.cos(a)*W*.13;q.y=H*.36+Math.sin(a)*12;q.alpha=.55+.45*Math.sin(a);q.scale.set(.8+.25*Math.sin(a))});
   if(charge&&foeS.texture){charge.t+=ms;const k=Math.min(1,charge.t/700);foeC.scale.set(1-.12*k);foeC.x+=(Math.random()-.5)*5*k;foeG.tint=0xff2040;foeG.alpha=.55+.45*k*Math.abs(Math.sin(charge.t/70));charge.warn.alpha=Math.sin(charge.t/70)>0?1:.35;charge.warn.scale.set(1+.15*Math.sin(charge.t/90));if(charge.blade){charge.blade.width=W*.55*k;charge.blade.alpha=.5+.5*Math.abs(Math.sin(charge.t/60));if(Math.random()<.3)spawn({x:charge.blade.x+(Math.random()-.5)*W*.4*k,y:charge.blade.y+(Math.random()-.5)*40,vx:0,vy:-1,color:'#ff6b8a',s:.1,s1:0,life:300})}
   if(mvA&&foeS.texture){const q=mvO.s*(charge?1-.12*Math.min(1,charge.t/700):1);foeC.scale.set(q*(mvO.sx??1),q)}
    if(charge.orb){charge.orb.scale.set(.3+k*1.4);charge.orb.alpha=.6+.4*Math.random();if(Math.random()<.6){const a=Math.random()*6.28,r=70+Math.random()*50;spawn({x:W/2+Math.cos(a)*r,y:H*.52+Math.sin(a)*r,vx:-Math.cos(a)*5,vy:-Math.sin(a)*5,color:'#ff4d6d',s:.14,s1:.02,life:260,drag:1})}}
    else if(Math.random()<.35)spawn({x:W/2+(Math.random()-.5)*W*.3,y:H*.55+(Math.random()-.5)*H*.3,vy:-1.5,color:'#ff2040',s:.14,life:420})}
   if(shakeT>0){shakeT-=ms;world.x=(Math.random()-.5)*shakeA;world.y=(Math.random()-.5)*shakeA;shakeA*=.92}else{world.x=world.y=0}if(Math.abs(kx)+Math.abs(ky)>.3){world.x+=kx;world.y+=ky;kx*=.8;ky*=.8}else kx=ky=0
   step(ms)}
  ovApp.ticker.add(tk=>{try{if(!stageApp.ticker.started||performance.now()-lastTick>250)step(tk.deltaMS)}catch(e){console.warn('ov tick error',e&&e.message)}});
  ovBase=ovApp.ticker.count;{const st=ovApp.stage,tk=ovApp.ticker,ac=st.addChild.bind(st),aa=st.addChildAt.bind(st),ta=tk.add.bind(tk),to=tk.addOnce.bind(tk);st.addChild=(...x)=>{ovWake();return ac(...x)};st.addChildAt=(...x)=>{ovWake();return aa(...x)};tk.add=(...x)=>{const r=ta(...x);ovWake();return r};tk.addOnce=(...x)=>{const r=to(...x);ovWake();return r}}
  addEventListener('resize',()=>{OW=innerWidth;OH=innerHeight});
  api.goLow=()=>{if(window.LOW)return;window.LOW=true;try{window.RIG&&RIG.off()}catch(e){}window.GFX='low';document.documentElement.classList.add('low');try{localStorage.setItem('ddr3-gfx-auto','low')}catch(e){}for(const a of [stageApp,ovApp]){a.ticker.maxFPS=30;try{a.renderer.resolution=1;a.renderer.resize(a.screen.width,a.screen.height,1)}catch(e){}}qTgtG.filters=null;while(dust.children.length>12)dust.children[dust.children.length-1].destroy();try{layoutStage()}catch(e){}console.info('gfx: switched to low tier')};
  /* v69 RIG: layered foe animations (js/rig.js) drawn on the overlay while a foe acts, anchored on the static sprite */
  try{if(window.RIG&&!window.NORIG)RIG.init({app:ovApp,anchor:()=>{if(!foeS||!foeS.texture||!foeS.__bs)return null;const c=stageApp.canvas,r=stR(),on=!document.hidden&&c.isConnected&&r.width>0,k=r.width/W||1;return{x:r.left+(world.x+foeC.x)*k,y:r.top+(world.y+foeC.y)*k,h:foeS.texture.height*foeS.__bs*k,vis:on}},
   hideStatic:h=>{foeS.renderable=foeG.renderable=foeHF.renderable=!h},shake:(a,t)=>shake(a,t),stop:ms=>{hitStop=Math.max(hitStop,Math.min(ms||0,160))}})}catch(e){console.warn('rig init',e)}
  api.ok=true;setTimeout(()=>warmShadersSync(null),100);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>warmShadersSync(null))}catch(e){console.warn('FX disabled',e);Object.assign(api,stub)}})();
 function step(ms){for(let i=tweens.length-1;i>=0;i--){const t=tweens[i];if(!t)continue;t.t+=ms;const p=Math.min(1,t.t/t.d);
   try{t.fn(p)}catch(e){tweens.splice(i,1);console.warn('tween dropped',e&&e.message);continue}
   if(p>=1){tweens.splice(i,1);try{t.done&&t.done()}catch(e){console.warn('tween done failed',e&&e.message)}}}
  for(let i=parts.length-1;i>=0;i--){const q=parts[i];try{q.life+=ms;const p=q.life/q.max;if(p>=1||q.s.destroyed){if(!q.s.destroyed){q.s.parent&&q.s.parent.removeChild(q.s);if(pool.length<300)pool.push(q.s);else q.s.destroy()}parts.splice(i,1);continue}q.vx*=q.drag;q.vy=q.vy*q.drag+q.g;q.s.x+=q.vx*ms/16;q.s.y+=q.vy*ms/16;
   if(q.streak){q.s.rotation=Math.atan2(q.vy,q.vx);q.s.scale.set(q.s0*(1-p)+.05,q.s0*.6)}else q.s.scale.set(q.s0+(q.s1-q.s0)*ease(p));q.s.alpha=q.a0*(1-p)}catch(e){parts.splice(i,1)}}}
 api.setBg=url=>{if(!api.ok||(url||'')===bgUrl)return;bgUrl=url||'';const done=()=>{if(bgF)bgF.visible=bgN.visible=!bgImg;try{layoutStage()}catch(e){}};if(!url){bgImg=null;done();return}const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{if(bgUrl!==url)return;bgImg=im;done()};im.onerror=()=>{if(bgUrl===url){bgImg=null;done()}};im.src=url};
 // v57: park the battle stage off-fight (story, results, menus) so iPhone Safari is not killed for memory/GPU load mid-transition
 api.cutBusy=()=>api.ok&&cutC?cutC.children.length:0;/* layout check: anything left on the cut-in layer */
 api.sleep=()=>{if(!api.ok)return;/* leaving the fight: drop any FINISH!/cut-in letterbox still on the overlay so it can't sit over the victory/defeat screens */try{clearCut()}catch(e){}/* TUM 12 Dec: FINISH! was still seen over the victory screen on iPhone: also hide the whole cut-in layer until the next fight */if(cutC)cutC.visible=false;if(stageApp.ticker.started)stageApp.ticker.stop();ovR=null;if(ovW)ovW.visible=false;try{ovApp.render()}catch(e){}if(!tweens.length&&!parts.length&&ovApp.ticker.started)ovApp.ticker.stop()};
 /* v88 perf: render() rebuilds the fight HUD and then mounted the stage by reading slot.clientWidth = a forced layout of the whole new HUD
    inside the same task (52 ms per 3 s of star burst in the profile). The slot is now watched by a ResizeObserver (its callback runs after
    the browser's own layout, so reading there is free); only the very first mount measures at once. The cached canvas rect is refreshed at
    the top of the next frame. */
 let mRO=null;const fit=(w,h)=>{w=Math.max(200,w);h=Math.max(160,h);if(Math.abs(w-W)>2||Math.abs(h-H)>2){W=w;H=h;ovR=null;stageApp.renderer.resize(W,H);layoutStage()}};
 api.mount=slot=>{if(!api.ok||!slot)return;if(cutC)cutC.visible=true;if(!stageApp.ticker.started)stageApp.ticker.start();ovWake();if(stageApp.canvas.parentNode!==slot){slot.prepend(stageApp.canvas);ovR=null}
  if(typeof ResizeObserver==='undefined'||!api.__sized){api.__sized=1;fit(slot.clientWidth,slot.clientHeight)}
  if(typeof ResizeObserver!=='undefined'){if(!mRO)mRO=new ResizeObserver(es=>{const e=es[es.length-1].target;if(e.isConnected)fit(e.clientWidth,e.clientHeight)});if(mRO.__s!==slot){mRO.disconnect();mRO.observe(slot);mRO.__s=slot}}};
 api.setFoe=async(key,svg)=>{if(!api.ok)return;const t=await svgTex(key,svg);api.setStun(false);api.foeK=(window.FOE_SIZE||{})[key]||1;foeS.texture=t;baseTex=t;moodTex={};foeG.visible=true;foeG.texture=glowTex(key,t);foeG.tint=0xff2448;foeC.alpha=0;fitFoe();try{window.RIG&&RIG.setFoe((/^foe([a-z0-9]+)$/.exec(key)||[])[1]||null)}catch(e){}foeC.scale.set(.6);tween(500,p=>{foeC.alpha=p;foeC.scale.set(.6+.4*back(p))})};
 api.hitFoe=(n,kind,role,o)=>{if(!api.ok)return;o=o||{};const x=W/2,y=H*.5,c=ROLE[role]?ROLE[role].h:'#ffd166',big=kind==='p'||o.crit;if(o.crit)critFx(x,y);
  slash(x,y,-.6+Math.random()*.3,c,W*.55);if(big){setTimeout(()=>slash(x,y,.6,'#ffd166',W*.6),60);ring(x,y,'#ffd166',W*.35);hitStop=70}
  sparks(x,y,big?28:16,big?'#ffd166':c,big?9:6);glowBurst(x,y,big?'#ffd166':'#ffffff',big?3:1.8);kb=big?40:22;shake(big?20:11,big?320:220);/* v45 heavy hits: hit-stop + squash */hitStop=Math.max(hitStop,o.crit?120:big?95:45);sq=Math.max(sq,big?.16:.09);
  foeHF.texture=foeS.texture;foeHF.scale.copyFrom(foeS.scale);foeHF.alpha=.95;tween(140,p=>{foeHF.alpha=.95*(1-p)});if(typeof n==='number'&&window.__dmgFmt)n=window.__dmgFmt(n);if(n!=null&&o.weak&&typeof n!=='object')n=n+' '+(window.TX?TX('อ่อน'):'weak');if(n!=null)num(n,x,y-H*.18+(o.dy||0),o.weak?'#8f98ab':o.adv?'#ffd166':big?'#ffe9a8':'#ffffff',big&&!o.weak,o)};
 function critFx(x,y){hitStop=90;impactFrame();ring(x,y,'#ff5a2a',W*.5,null,10);ring(x,y,'#ffe27a',W*.32,null,5);sparks(x,y,26,'#ffb347',13);glowBurst(x,y,'#ff7a2a',4);slash(x,y,-.9,'#ffe27a',W*.95);slash(x,y,.8,'#ff5a2a',W*.8);shake(26,380);api.flash('#ffb347',.28)}
 api.me=(kind,n)=>{if(!api.ok)return;const x=W/2,y=H*.86;
  if(kind==='b'){const g=new PIXI.Graphics();const hex=r=>{const p=[];for(let i=0;i<6;i++){const a=Math.PI/3*i+Math.PI/6;p.push(Math.cos(a)*r,Math.sin(a)*r*.55)}return p};g.poly(hex(80)).stroke({width:4,color:0x3db9ff}).poly(hex(80)).fill({color:0x3db9ff,alpha:.18});g.x=x;g.y=y;g.blendMode='add';fxL.addChild(g);
   tween(600,p=>{g.scale.set(.5+ease(p)*1.2);g.alpha=1-p*p},()=>g.destroy());for(let i=0;i<10;i++)spawn({x:x+(Math.random()-.5)*160,y,vy:-1-Math.random()*2,color:'#3db9ff',s:.25,life:600});num('+'+n,x,y-30,'#7fd4ff')}
  if(kind==='h'){for(let i=0;i<22;i++)spawn({x:x+(Math.random()-.5)*W*.5,y:H,vy:-2-Math.random()*3,color:'#4fe08f',s:.18+Math.random()*.2,life:900,drag:.99});num('+'+n,x,y-30,'#7dffb0')}
  if(kind==='d'){shake(14,300);vign.clear().rect(0,0,W,H).fill({color:0xff1a40,alpha:.35});tween(350,p=>{vign.alpha=1-p});sparks(x,y,14,'#ff4d6d',7);num('-'+n,x,y-40,'#ff6b85',true)}};
 // v60 clash (Flurry + every PERFECT parry): plasma slash along the swipe, orange sparks at the blade contact, screen kicks the way
 // we swiped, the foe leans in. k = hit index in a Flurry (bigger each hit), last = final hit of the set.
 const CDIR={l:[-1,0],r:[1,0],u:[0,-1],d:[0,1],ul:[-.71,-.71],ur:[.71,-.71],dl:[-.71,.71],dr:[.71,.71]};
 api.clash=(dir,res,k,last)=>{if(!api.ok||res==='miss')return;const v=CDIR[dir]||CDIR.r,perf=res==='perfect',x=W/2+v[0]*W*.04,y=H*.56+v[1]*H*.04,ang=Math.atan2(v[1],v[0]),q=1+.12*(k||0)+(last?.4:0);
  if(perf){slash(x,y,ang,'#3de0ff',W*.78*q);setTimeout(()=>slash(x,y,ang+.22,'#ffffff',W*.5*q),40);sparks(x,y,Math.round(18*q),'#ff9a3d',9*q);glowBurst(x,y,'#ff9a3d',1.6*q)}else sparks(x,y,8,'#7fd4ff',6);
  if(!RM){kx=v[0]*(perf?14:7)*q;ky=v[1]*(perf?14:7)*q}if(perf&&foeS&&foeS.texture&&!mvA){mvA++;tween(90,p=>{mvO.s=1+.06*q*p;mvO.y=H*.03*p},()=>tween(160,p=>{mvO.s=1+.06*q*(1-p);mvO.y=H*.03*(1-p)},()=>{mvA=Math.max(0,mvA-1);if(!mvA)mvO={x:0,y:0,r:0,s:1}}))}
  if(last&&perf){hitStop=90;shake(10,220)}};
 api.parry=()=>{if(!api.ok)return;const x=W/2,y=H*.7;hitStop=110;glowBurst(x,y,'#ffffff',3.5);ring(x,y,'#ffd166',W*.4,null,8);ring(x,y,'#3de0ff',W*.25);sparks(x,y,36,'#ffd166',11);num('PARRY!',x,y-50,'#ffd166',true);api.flash('#ffffff',.6)};
 api.foeAttack=()=>{if(!api.ok)return;tween(260,p=>{const k=Math.sin(p*Math.PI);foeC.scale.set(1+k*.18);foeC.y+=k*10})};
 api.foeDie=()=>{if(!api.ok)return;try{window.RIG&&RIG.clear()}catch(e){}const x=W/2,y=H*.5;hitStop=160;for(let i=0;i<3;i++)setTimeout(()=>{ring(x,y,i?'#3de0ff':'#ffd166',W*.5);sparks(x+(Math.random()-.5)*80,y+(Math.random()-.5)*60,26,i%2?'#ff3d9a':'#ffd166',10);glowBurst(x,y,'#ffffff',4)},i*120);
  shake(20,500);tween(600,p=>{foeC.alpha=1-p;foeC.scale.set(1+p*.3)})};
 // ---- anime action FX ----
 let stunC=null;const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);let charge=null;
 function impactFrame(){if(RM)return;const g=new PIXI.Graphics().rect(0,0,W,H).fill(0x000000);g.alpha=.85;stageApp.stage.addChild(g);setTimeout(()=>{g.clear().rect(0,0,W,H).fill(0xffffff);g.alpha=.55},55);setTimeout(()=>g.destroy(),110)}
 function speedLines(c,cx,cy){const g=new PIXI.Graphics();cx=cx??W/2;cy=cy??H*.5;for(let i=0;i<34;i++){const a=Math.random()*Math.PI*2,r1=Math.max(W,H)*.75,r0=r1*(.35+Math.random()*.25),w=1+Math.random()*3;
   g.moveTo(cx+Math.cos(a)*r1,cy+Math.sin(a)*r1).lineTo(cx+Math.cos(a)*r0,cy+Math.sin(a)*r0).stroke({width:w,color:Math.random()<.5?0xffffff:col(c),alpha:.8})}
  g.blendMode='add';fxL.addChild(g);tween(320,p=>{g.alpha=1-p;g.scale.set(1+p*.12);g.x=cx*(-p*.12);g.y=cy*(-p*.12)},()=>g.destroy())}
 function hexGuard(x,y,big,crack){const C=new PIXI.Container();C.x=x;C.y=y;C.blendMode='add';const R=big?30:24;const hex=r=>{const p=[];for(let i=0;i<6;i++){const a=Math.PI/3*i;p.push(Math.cos(a)*r,Math.sin(a)*r)}return p};
  const cells=[[0,0],[1.5,.87],[1.5,-.87],[-1.5,.87],[-1.5,-.87],[0,1.73],[0,-1.73],[3,0],[-3,0]];for(const [i,j] of cells){const g=new PIXI.Graphics();g.poly(hex(R*.94)).fill({color:0x3db9ff,alpha:.22}).poly(hex(R*.94)).stroke({width:2.5,color:0x9fe3ff});g.x=i*R;g.y=j*R*.6;g.scale.y=.6;C.addChild(g)}
  if(crack){const k=new PIXI.Graphics();k.moveTo(-10,-14).lineTo(4,-2).lineTo(-6,8).lineTo(10,20).moveTo(4,-2).lineTo(22,-8).stroke({width:2.5,color:0xffffff});C.addChild(k)}
  fxL.addChild(C);C.scale.set(.3);tween(big?700:520,p=>{C.scale.set(p<.25?.3+.75*back(p/.25):1.05);C.alpha=p<.6?1:1-(p-.6)/.4},()=>C.destroy({children:true}))}
 function pillar(x,c,h){const s=new PIXI.Sprite(SOFT);s.anchor.set(.5,1);s.blendMode='add';s.tint=col(c);s.x=x;s.y=H;s.width=34;s.height=0;fxL.addChild(s);tween(600,p=>{s.height=H*(h||.9)*ease(Math.min(1,p*2));s.alpha=p<.5?.9:.9*(1-(p-.5)/.5)},()=>s.destroy())}
 function magicCircle(x,y,c){const C=new PIXI.Container();C.x=x;C.y=y;C.scale.y=.38;C.blendMode='add';const g=new PIXI.Graphics(),cc=col(c);g.circle(0,0,110).stroke({width:4,color:cc}).circle(0,0,92).stroke({width:2,color:0xffffff,alpha:.8});
  for(let i=0;i<24;i++){const a=i/24*Math.PI*2;g.moveTo(Math.cos(a)*92,Math.sin(a)*92).lineTo(Math.cos(a)*(i%2?100:108),Math.sin(a)*(i%2?100:108))}g.stroke({width:2,color:cc});
  const st=[];for(let i=0;i<6;i++){const a=i/6*Math.PI*2-Math.PI/2;st.push(Math.cos(a)*84,Math.sin(a)*84)}g.poly([st[0],st[1],st[4],st[5],st[8],st[9]]).stroke({width:2.5,color:cc}).poly([st[2],st[3],st[6],st[7],st[10],st[11]]).stroke({width:2.5,color:cc});
  const glow=new PIXI.Sprite(SOFT);glow.anchor.set(.5);glow.tint=cc;glow.width=glow.height=300;glow.alpha=.5;C.addChild(glow,g);fxL.addChild(C);
  tween(1000,p=>{g.rotation=p*1.6;C.alpha=p<.15?p/.15:p>.7?1-(p-.7)/.3:1;C.scale.x=.6+.4*ease(Math.min(1,p*3));C.scale.y=C.scale.x*.38},()=>C.destroy({children:true}))}
 function ovSlash(c){const w=innerWidth,h=innerHeight;for(let i=0;i<3;i++){const len=w*1.4,C=blade(len,5,16,c,.65);
  C.x=w/2;C.y=h*(.32+i*.13);C.rotation=-.4+i*.06;C.scale.set(0,1);cutC.addChild(C);setTimeout(()=>tween(560,p=>{C.scale.set(p<.18?p/.18:1,1-p*.7);C.alpha=p<.3?1:1-(p-.3)/.7},()=>bladeDone(C)),i*55)}}
 api.roleFx=(role,o)=>{if(!api.ok)return;const big=o.perfect;
  if(role==='atk'){if(big)impactFrame();speedLines(big?'#ffd166':'#ff4d6d');const s=new PIXI.Sprite(STREAK);s.anchor.set(1,.5);s.tint=col(big?'#ffd166':'#ff4d6d');s.blendMode='add';s.height=30;s.width=W*.7;s.y=H*.55;fxL.addChild(s);tween(200,p=>{s.x=W*.15+W*.55*ease(p);s.alpha=1-p*p},()=>s.destroy());
   const L=o.list&&o.list.length?o.list:null,n=L?L.length:Math.max(1,o.hits||1);for(let i=0;i<n;i++)setTimeout(()=>{const h=L&&L[i];api.hitFoe(L?(h[0]||'BLOCK'):(i===n-1?(o.dealt||'BLOCK'):null),big?'p':'d','atk',{crit:h&&h[1],adv:o.adv,dx:n>1?(i%3-1)*W*.26:null,dy:n>1?((i%2)?H*.1:-H*.04):0,vx:n>1?(i%3-1)*.6:null,weak:o.weak})},110+i*110);
   if(L&&n>1&&o.dealt)setTimeout(()=>num('TOTAL '+o.dealt,W/2,H*.8,'#ffffff',false,{dx:0,vx:0,small:1}),260+n*110)}
  if(role==='def'){/* #5: guard goes to OUR side (bottom edge), never on the enemy */ring(W/2,H*1.02,'#3db9ff',W*.45,null,4);
   for(let i=0;i<18;i++){spawn({x:W*(.1+Math.random()*.8),y:H*.55+Math.random()*H*.2,vx:(Math.random()-.5)*.6,vy:3+Math.random()*3,color:'#9fe3ff',s:.18,life:600})}
   if(big)api.flash('#3db9ff',.18);if(o.dealt)setTimeout(()=>api.hitFoe(o.dealt,'p','def'),300)}
  if(role==='buf'){for(let i=0;i<26;i++)setTimeout(()=>spawn({x:W*(.1+Math.random()*.8),y:H*.45+Math.random()*H*.25,vx:(Math.random()-.5)*.5,vy:-(1.5+Math.random()*2.5),color:Math.random()<.6?'#b46cff':'#ffffff',s:.12+Math.random()*.16,life:650,drag:.99}),i*12);ring(W/2,H*.6,'#b46cff',W*.3,null,3);if(big)api.flash('#b46cff',.18)}
  if(role==='sup'){const c=o.aux==='buff'||o.aux==='en'?'#ffd166':'#4fe08f';/* #5: healing light rains DOWN to our team, not on the enemy */
   for(let i=0;i<22;i++)setTimeout(()=>spawn({x:W*(.1+Math.random()*.8),y:H*.5+Math.random()*H*.2,vx:(Math.random()-.5)*.4,vy:3+Math.random()*3,color:Math.random()<.5?c:'#ffffff',s:.12+Math.random()*.16,life:600,drag:.99}),i*14);
   if(o.aux==='en'||o.aux==='draw')num(o.aux==='en'?'+1 ENERGY':'DRAW!',W/2,H*.85,'#ffd166',big)}};
 let mvO={x:0,y:0,r:0,s:1},mvA=0;
 // v13: per-move enemy attack animations (offsets applied by the stage ticker)
 /* v69: nm = the game's move name; mapped moves play the layered rig windup instead (impact: api.foeImpact) */
 /* v70: where the foe's weapon is on screen (CSS px). Rigged foes give the real weapon layer; a still picture falls back to its upper right (where most weapons are drawn) */
 api.wpn=()=>{try{const c=stageApp&&stageApp.canvas,r=c&&stR(),box=r&&r.width?{l:r.left,t:r.top,r:r.right,b:r.bottom}:null;const w=window.RIG&&RIG.weapon&&RIG.weapon(),inB=q=>box&&q.x>=box.l&&q.x<=box.r&&q.y>=box.t&&q.y<=box.b;if(w&&inB(w.tip)&&inB(w.core)){w.box=box;return w}if(!api.ok||!foeS||!foeS.texture||!box)return null;const k=r.width/W,b=foeS.getBounds(),X=x=>r.left+x*k,Y=y=>r.top+y*k;
  return{tip:{x:X(b.x+b.width*.78),y:Y(b.y+b.height*.3)},piv:{x:X(b.x+b.width*.55),y:Y(b.y+b.height*.48)},core:{x:X(b.x+b.width*.5),y:Y(b.y+b.height*.45)},st:1,box}}catch(e){return null}};
 api.foeTop=()=>{/* v83: page point just above the foe's head (result slot) */if(!api.ok||!foeS||!foeS.parent||!stageApp)return null;const b=foeS.getBounds(),r=stR(),k=r.width/(stageApp.screen.width||r.width);if(!b.width||!r.width)return null;return{x:r.left+(b.x+b.width/2)*k,y:r.top+b.y*k}};
 api.foeMid=()=>{if(!api.ok||!foeS||!foeS.parent||!stageApp)return null;const b=foeS.getBounds(),r=stR(),k=r.width/(stageApp.screen.width||r.width);if(!b.width||!r.width)return null;return{x:r.left+(b.x+b.width/2)*k,y:r.top+(b.y+b.height*.45)*k,w:b.width*k}};
 api.stageBox=()=>{try{const r=stageApp&&stageApp.canvas&&stR();return r&&r.width?{l:r.left,t:r.top,r:r.right,b:r.bottom}:null}catch(e){return null}};/* v74 battle view rect (first-person sword) */
 api.hitStop=ms=>{hitStop=Math.max(hitStop,ms||0)};/* TUM 12 Dec (fb 2): finisher of a parried combo = 2-frame black/white impact frame + the foe reels back */api.impact=()=>{if(api.ok)impactFrame()};api.knock=v=>{if(api.ok)kb=v||36};api.slowMo=(ms,k)=>{try{const tk=stageApp&&stageApp.ticker;if(!tk)return;tk.speed=k||.25;clearTimeout(api._sm);api._sm=setTimeout(()=>{tk.speed=1},ms||450)}catch(e){}};/* v78 dodge bullet time */api.shakeK=(a,t)=>{try{shake(a,t)}catch(e){}};/* v72 blade parry clash */
 api.foeImpact=(res,inc)=>{if(!api.ok)return;try{window.RIG&&RIG.impact(res,inc)}catch(e){}};
 api.foeMove=(mv,c,nm)=>{if(!api.ok||!foeS.texture)return;try{if(nm&&window.RIG&&RIG.wind(nm))return}catch(e){}const C=c||'#ff4d6d',cx=W/2,cy=H*.5;mvA++;const end=()=>{mvA=Math.max(0,mvA-1);if(!mvA)mvO={x:0,y:0,r:0,s:1}};
  const orb=(s0)=>{const o=new PIXI.Sprite(SOFT);o.anchor.set(.5);o.blendMode='add';o.tint=col(C);o.scale.set(s0||.5);fxL.addChild(o);return o};
  if(mv==='lunge'){tween(300,p=>{mvO.x=-18*ease(p);mvO.s=1-.1*p},()=>tween(170,p=>{mvO.x=-18+18*p;mvO.s=.9+.6*ease(p);mvO.y=H*.1*p},()=>{speedLines(C,cx,H*.7);slash(cx,H*.7,-.7,C,W*.7);shake(12);tween(280,p=>{mvO.s=1.5-.5*p;mvO.y=H*.1*(1-p)},end)}))}
  else if(mv==='slam'){tween(320,p=>{mvO.y=-H*.22*ease(p);mvO.s=1+.08*p},()=>tween(130,p=>{mvO.y=-H*.22+H*.3*p;mvO.s=1.08+.12*p},()=>{ring(cx,H*.85,C,W*.6,null,10);ring(cx,H*.85,'#ffffff',W*.35);sparks(cx,H*.85,30,C,10);shake(24,380);tween(250,p=>{mvO.y=H*.08*(1-p);mvO.s=1.2-.2*p},end)}))}
  else if(mv==='volley'){for(let i=0;i<4;i++)setTimeout(()=>{const o=orb(.45),tx=cx+(Math.random()-.5)*W*.5;mvO.x=i%2?7:-7;shake(4);tween(260,p=>{o.x=cx+(tx-cx)*p;o.y=cy+(H*.95-cy)*p;o.scale.set(.45+p*.4)},()=>{o.destroy();sparks(tx,H*.92,8,C,6)})},i*110);tween(560,p=>{mvO.s=1-.05*Math.sin(p*Math.PI*4)},end)}
  else if(mv==='beam'){const o=orb(.3);o.x=cx;o.y=cy;for(let i=0;i<14;i++)setTimeout(()=>{const a=Math.random()*6.28;spawn({x:cx+Math.cos(a)*W*.3,y:cy+Math.sin(a)*H*.3,vx:-Math.cos(a)*5,vy:-Math.sin(a)*5,color:C,s:.15,life:350})},i*25);
   tween(420,p=>{o.scale.set(.3+2.2*p);mvO.s=1-.06*p},()=>{const b=new PIXI.Graphics();b.moveTo(cx,cy).lineTo(cx,H*1.05).stroke({width:W*.22,color:col(C),alpha:.5}).moveTo(cx,cy).lineTo(cx,H*1.05).stroke({width:W*.07,color:0xffffff});b.blendMode='add';fxL.addChild(b);shake(20,400);api.flash(C,.35);o.destroy();tween(320,p=>{b.alpha=1-p;mvO.s=.94+.06*p},()=>{b.destroy();end()})})}
  else if(mv==='combo'){for(let i=0;i<3;i++)setTimeout(()=>{mvO.x=(i%2?1:-1)*22;mvO.r=(i%2?1:-1)*.12;slash(cx+(i-1)*40,H*.6,i%2?.7:-.7,C,W*.6);sparks(cx+(i-1)*40,H*.6,8,C,6);shake(8)},i*120);tween(480,()=>{},end)}
  else if(mv==='spin'){tween(520,p=>{mvO.r=ease(p)*6.283;mvO.s=1+.15*Math.sin(p*Math.PI)},()=>{ring(cx,cy,C,W*.55,null,8);for(let i=0;i<4;i++)slash(cx,cy,i*.8,C,W*.5);shake(14);end()})}
  else if(mv==='summon'){for(let i=0;i<3;i++){const m=new PIXI.Sprite(foeS.texture),k=foeS.scale.x*.3,sx=cx+(i-1)*W*.28;m.anchor.set(.5);m.scale.set(k);m.alpha=0;m.tint=col(C);fxL.addChild(m);
    tween(300+i*90,p=>{m.alpha=p;m.x=sx;m.y=H*.22+p*H*.1},()=>tween(200,p=>{m.y=H*.32+p*H*.5;m.scale.set(k*(1+p))},()=>{sparks(m.x,m.y,12,C,7);glowBurst(m.x,m.y,C,1.5);m.destroy();shake(6)}))}tween(380,p=>{mvO.s=1+.08*Math.sin(p*Math.PI)},end)}
  else if(mv==='guard'){const g=new PIXI.Graphics(),R0=Math.min(W,H)*.34;for(let k=0;k<6;k++){const a=k/6*6.283,a2=(k+1)/6*6.283;g.moveTo(Math.cos(a)*R0,Math.sin(a)*R0).lineTo(Math.cos(a2)*R0,Math.sin(a2)*R0)}g.stroke({width:5,color:0x3db9ff});g.blendMode='add';g.x=cx;g.y=cy;fxL.addChild(g);
   tween(650,p=>{g.alpha=1-p*p;g.scale.set(.6+.5*ease(p));mvO.s=1-.06*Math.sin(p*Math.PI)},()=>{g.destroy();end()})}
  else if(mv==='charge'){for(let i=0;i<20;i++)setTimeout(()=>spawn({x:cx+(Math.random()-.5)*W*.4,y:H*.9,vx:0,vy:-3-Math.random()*3,color:'#ffd166',s:.15,life:600}),i*25);ring(cx,cy,'#ffd166',W*.4);tween(600,p=>{mvO.s=1+.06*Math.sin(p*Math.PI*6);mvO.x=(Math.random()-.5)*5*p},end)}
  else if(mv==='leap'){tween(260,p=>{mvO.y=H*.04*ease(p);mvO.s=1-.12*p},()=>tween(300,p=>{mvO.y=H*.04-H*.7*ease(p);mvO.s=.88-.4*p},()=>{const sh=new PIXI.Graphics().ellipse(0,0,W*.2,H*.035).fill({color:col(C),alpha:.35});sh.x=cx;sh.y=H*.86;sh.scale.set(.2);fxL.addChild(sh);
    tween(260,p=>{sh.scale.set(.2+.9*p);sh.alpha=.4+.6*p},()=>{tween(140,p=>{mvO.y=-H*.66+H*.8*p;mvO.s=.48+.9*p},()=>{sh.destroy();ring(cx,H*.86,C,W*.7,null,10);ring(cx,H*.86,'#ffffff',W*.4);sparks(cx,H*.86,34,C,12);speedLines(C,cx,H*.8);shake(26,420);api.flash(C,.25);tween(320,p=>{mvO.y=H*.14*(1-ease(p));mvO.s=1.38-.38*ease(p)},end)})})}))}
  else if(mv==='spinslash'){let k=0;tween(720,p=>{mvO.sx=Math.cos(p*Math.PI*4)<0?-1:1;/* v87: snap-mirror, never squash to a sliver */mvO.s=1+.18*Math.sin(p*Math.PI);mvO.y=-H*.03*Math.sin(p*Math.PI);const n=Math.floor(p*5);while(k<n){k++;slash(cx+(Math.random()-.5)*W*.2,cy+(Math.random()-.2)*H*.25,(k%2?.7:-.7)+(Math.random()-.5)*.4,C,W*.6);sparks(cx,cy,6,C,7);shake(6)}},()=>{ring(cx,cy,C,W*.6,null,9);for(let i=0;i<3;i++)slash(cx,cy+H*.15,i*1.05,C,W*.75);shake(14);end()})}
  else if(mv==='slide'){const dir=Math.random()<.5?-1:1,X=dir*W*.3;let last=0;const gh=()=>{const b=foeS.getBounds(),g=new PIXI.Sprite(foeS.texture);g.anchor.set(.5);g.x=b.x+b.width/2;g.y=b.y+b.height/2;g.width=b.width;g.height=b.height;g.tint=col(C);g.alpha=.45;g.blendMode='add';fxL.addChild(g);tween(320,p=>{g.alpha=.45*(1-p)},()=>g.destroy())};
   tween(240,p=>{mvO.x=X*ease(p);mvO.r=dir*.18*Math.sin(p*Math.PI);mvO.sx=1-.06*Math.sin(p*Math.PI);if(p-last>.2){last=p;gh()}},()=>{for(let i=0;i<3;i++)setTimeout(()=>{const o=orb(.4),sx=cx+X,sy=cy,tx=cx+(Math.random()-.5)*W*.3;mvO.x=X-dir*10;shake(5);tween(230,p=>{o.x=sx+(tx-sx)*p;o.y=sy+(H*.92-sy)*p;o.scale.set(.4+p*.5)},()=>{o.destroy();sparks(tx,H*.9,10,C,7)})},i*120);
    setTimeout(()=>{last=0;tween(260,p=>{mvO.x=X*(1-ease(p));mvO.sx=1-.06*Math.sin(p*Math.PI);if(p-last>.25){last=p;gh()}},()=>{mvO.sx=1;end()})},420)})}
  else if(mv==='missile'){tween(160,p=>{mvO.y=H*.03*p;mvO.s=1-.05*p},()=>tween(400,p=>{mvO.y=H*.03*(1-p);mvO.s=.95+.05*p},end));for(let i=0;i<4;i++)setTimeout(()=>{const o=orb(.35),sx=cx+(i-1.5)*W*.12;shake(4);sparks(sx,cy,6,'#ffd166',5);tween(300,p=>{o.x=sx+(i-1.5)*W*.1*p;o.y=cy-(cy+60)*ease(p);o.scale.set(.35+.1*p);if(Math.random()<.5)spawn({x:o.x,y:o.y,vx:0,vy:1,color:'#ffd166',s:.12,life:240})},()=>o.destroy())},i*90)}
  else end()};
 // aura wind-up before a heavy hit (awaited)
 function aura(C,d){const a=new PIXI.Sprite(SOFT);a.anchor.set(.5);a.blendMode='add';a.tint=col(C);a.x=W/2;a.y=H*.5;a.alpha=0;fxL.addChildAt(a,0);const r0=new PIXI.Graphics();r0.blendMode='add';fxL.addChild(r0);let tk=0;
  return new Promise(res=>tween(d,p=>{const pul=1+.12*Math.sin(p*Math.PI*10);a.scale.set((2+4*p)*pul);a.alpha=.25+.55*p;a.x=W/2+mvO.x;mvO.s=1+.05*p+.03*Math.sin(p*60);mvO.x=(Math.random()-.5)*8*p;
   r0.clear();for(let j=0;j<3;j++){const q=((p*3+j/3)%1),rr=Math.min(W,H)*(.55-.42*q);r0.circle(W/2,H*.5,rr).stroke({width:3+5*q,color:col(C),alpha:q*.8})}
   if(++tk%2===0){const ang=Math.random()*6.28,R=Math.min(W,H)*.5;spawn({x:W/2+Math.cos(ang)*R,y:H*.5+Math.sin(ang)*R,vx:-Math.cos(ang)*7,vy:-Math.sin(ang)*7,color:C,s:.14,life:300});spawn({x:W/2+(Math.random()-.5)*W*.35,y:H*.85,vx:0,vy:-4-Math.random()*4,color:'#ffd166',s:.12,life:500})}},
   ()=>{r0.destroy();glowBurst(W/2,H*.5,C,5);ring(W/2,H*.5,'#ffffff',W*.5,null,6);shake(10);tween(200,p=>{a.alpha=.8*(1-p)},()=>a.destroy());res()}))}
 api.foeCharge=c=>{if(!api.ok||!foeS.texture)return Promise.resolve();mvA++;return aura(c||'#ff2448',RM?300:850).then(()=>{mvA=Math.max(0,mvA-1);if(!mvA)mvO={x:0,y:0,r:0,s:1}})};
 // samurai parry: player's katana arc meets the incoming blade, sparks, blade deflected away
 function crescent(g,x,y,R,a0,a1,th,p,c,al){g.clear();const n=22,o=[],q=[],ae=a0+(a1-a0)*p;for(let i=0;i<=n;i++){const t=i/n,a=a0+(ae-a0)*t,w=th*Math.pow(Math.sin(Math.PI*Math.min(1,t*.85+.15)),.7);o.push(x+Math.cos(a)*(R+w),y+Math.sin(a)*(R+w));q.unshift([x+Math.cos(a)*(R-w*.25),y+Math.sin(a)*(R-w*.25)])}q.forEach(v=>o.push(v[0],v[1]));g.poly(o).fill({color:col(c),alpha:al})}
 function katana(x,y,res,ranged,fc){const perf=res==='perfect',R=Math.min(W,H)*.42,am=-2.35,ox=x-Math.cos(am)*R,oy=y-Math.sin(am)*R,a0=am-1,a1=am+1,K=new PIXI.Container();K.blendMode='add';fxL.addChild(K);
  const gl=new PIXI.Graphics(),co=new PIXI.Graphics();K.addChild(gl,co);const kc=perf?'#ffd166':'#7fd4ff';
  let inc;if(ranged){inc=new PIXI.Sprite(SOFT);inc.anchor.set(.5);inc.tint=0xff3050;inc.blendMode='add';inc.scale.set(.6);fxL.addChild(inc)}else{inc=new PIXI.Graphics().poly([-W*.22,0,0,-6,W*.22,0,0,6]).fill(0xff2050).poly([-W*.2,0,0,-2,W*.2,0,0,2]).fill(0xffffff);inc.blendMode='add';inc.rotation=.75;fxL.addChild(inc)}
  const sx=fc?fc[0]:x+W*.3,sy=fc?fc[1]:y-H*.35;tween(130,p=>{inc.x=sx+(x-sx)*p;inc.y=sy+(y-sy)*p});
  setTimeout(()=>{tween(150,p=>{crescent(gl,ox,oy,R,a0,a1,perf?34:24,ease(p),kc,.45);crescent(co,ox,oy,R,a0,a1,perf?11:8,ease(p),'#ffffff',1)},()=>tween(260,p=>{K.alpha=1-p},()=>K.destroy({children:true})));
   setTimeout(()=>{hitStop=perf?190:110;const st=new PIXI.Container();st.blendMode='add';for(const r of [.785,-.785,0]){const l=new PIXI.Graphics().poly([-W*.3,0,0,-4,W*.3,0,0,4]).fill(0xffffff);l.rotation=r;if(!r)l.scale.set(.5,1.6);st.addChild(l)}st.x=x;st.y=y;st.scale.set(.2);fxL.addChild(st);tween(260,p=>{st.scale.set(.2+1.1*ease(p));st.alpha=1-p},()=>st.destroy({children:true}));
    glowBurst(x,y,'#ffffff',perf?4:2.5);sparks(x,y,perf?44:24,kc,perf?13:9);ring(x,y,kc,W*(perf?.4:.25),null,perf?8:5);shake(perf?16:9,260);
    if(ranged){inc.destroy();for(const d of [-1,1]){const h=new PIXI.Sprite(SOFT);h.anchor.set(.5);h.tint=0xff3050;h.blendMode='add';h.scale.set(.45,.25);h.x=x;h.y=y;h.rotation=-.8;fxL.addChild(h);tween(380,p=>{h.x=x+d*W*.22*p;h.y=y+d*H*.12*p-H*.06*p;h.alpha=1-p;h.rotation+=d*.2},()=>h.destroy())}}
    else{const vr=perf?.9:.5;tween(perf?520:380,p=>{inc.x=x+W*.35*p;inc.y=y-H*(.15+.3*p)*p;inc.rotation=.75+p*Math.PI*(perf?4:2)*vr;inc.alpha=1-p;inc.scale.set(1-.4*p)},()=>inc.destroy())}
    if(perf){echoTrail(ox,oy,R,a0,a1);ovSlash('#ffd166');api.flash('#ffffff',.55)}},75)},120)}
 // v14: big attacks burst out of the stage toward the player (overlay sprite), and enemy moods
 let lungeC=null,lungeS=null,moodT=null,moodK='',moodTex={},baseTex=null;
 api.foeLunge=c=>new Promise(res=>{try{if(!api.ok||!foeS.texture||!ovApp)return res();if(window.RIG&&RIG.busy())return res();/* v69: the rig windup is already on screen */const C=col(c||'#ff2448');if(!lungeC){lungeC=new PIXI.Container();ovApp.stage.addChildAt(lungeC,0)}
  mvA++;tween(420,p=>{mvO.s=1-.16*ease(p);mvO.y=-H*.03*ease(p);mvO.x=(Math.random()-.5)*10*p},()=>{try{
   const r=stR(),k=r.width/W,b=foeS.getBounds(),cx=r.left+(b.x+b.width/2)*k,cy=r.top+(b.y+b.height/2)*k;
   const s=new PIXI.Sprite(moodTex.lunge||foeS.texture);s.anchor.set(.5);const w0=b.width*k;s.scale.set(w0/s.texture.width);const s0=s.scale.x;s.x=cx;s.y=cy;s.tint=0xffd0d0;
   lungeC.addChild(s);lungeS=s;foeC.alpha=0;
   const edge=new PIXI.Graphics();for(let i=0;i<6;i++)edge.rect(i*6,i*6,OW-i*12,OH-i*12).stroke({width:8,color:C,alpha:.22});lungeC.addChildAt(edge,0);s.edge=edge;
   const tgt=Math.min(OW/s.texture.width,OH/s.texture.height)*(moodTex.lunge?1.05:1.25),ex=OW/2,ey=OH*.56;
   tween(240,p=>{const e=p*p;s.scale.set(s0+(tgt-s0)*e);s.x=cx+(ex-cx)*e;s.y=cy+(ey-cy)*e;edge.alpha=p},()=>{api.flash('#ff2040',.22);shake(18,300);
    tween(900,p=>{if(lungeS===s){s.scale.set(tgt*(1+.04*p));s.x=ex+(Math.random()-.5)*4;edge.alpha=.6+.4*Math.sin(p*20)}});res()})}catch(e){console.warn('lunge',e);foeC.alpha=1;res()}})}catch(e){res()}});
 api.lungeEnd=result=>{if(!api.ok)return;mvA=Math.max(0,mvA-1);if(!mvA)mvO={x:0,y:0,r:0,s:1};const s=lungeS;lungeS=null;if(!s){foeC.alpha=1;return}const good=result==='perfect'||result==='good',sc=s.scale.x;
  tween(good?360:260,p=>{s.alpha=1-p;s.scale.set(sc*(good?1-.45*ease(p):1+.15*p));if(good)s.y-=6;s.edge.alpha=1-p},()=>{s.edge.destroy();s.destroy()});tween(260,()=>{},()=>{foeC.alpha=1})};
 // moods: optional textures art/foes/<id>_<mood>.webp; without them the mood is shown with motion and glow only
 api.setMoods=async map=>{moodTex={};moodK='';baseTex=foeS&&foeS.texture;if(!api.ok||!map)return;for(const k in map){try{moodTex[k]=await PIXI.Assets.load(map[k])}catch(e){}}};
 api.mood=(m,ms)=>{if(!api.ok||!foeS||!foeS.texture)return;clearTimeout(moodT);if(!baseTex)baseTex=foeS.texture;moodK=m||'';
  const nt=m!=='lunge'&&!(m==='dazed'&&window.RIG&&RIG.noDaze())&&moodTex[m]||baseTex;if(foeS.texture!==nt){foeS.texture=nt;fitFoe()}foeG.visible=nt===baseTex;
  if(m==='angry'){foeG.tint=0xff1a30;tween(500,p=>{foeG.alpha=.9})}else if(m==='sneer'){tween(420,p=>{mvO.r=-.08*Math.sin(p*Math.PI);mvO.y=-8*Math.sin(p*Math.PI)})}
  else if(m==='dazed'){tween(700,p=>{mvO.r=.1*Math.sin(p*18)*(1-p);mvO.x=6*Math.sin(p*12)*(1-p)})}
  if(ms)moodT=setTimeout(()=>api.mood(''),ms);if(!m){if(foeS.texture!==baseTex){foeS.texture=baseTex;fitFoe()}foeG.visible=true;foeG.tint=0xff2448}};
 api.foeWindup=(type,nb)=>{/* nb: no red guide streak (wave parry) */if(!api.ok||!foeS.texture)return;if(charge)api.parryResult('cancel');const warn=txt('!',70,'#ff4d6d');warn.anchor.set(.5);warn.x=W*.5;warn.y=H*.3;numL.addChild(warn);let blade=null;if(type!=='ranged'&&!nb){blade=new PIXI.Sprite(STREAK);blade.anchor.set(.5);blade.tint=0xff2050;blade.blendMode='add';blade.rotation=-.85;blade.height=10;blade.x=W*.6;blade.y=H*.42;fxL.addChild(blade)}
  let orb=null;if(type==='ranged'){orb=new PIXI.Sprite(SOFT);orb.anchor.set(.5);orb.blendMode='add';orb.tint=0xff3050;orb.x=W/2;orb.y=H*.52;fxL.addChild(orb)}charge={type,t:0,warn,orb,blade}};
 api.parryResult=(res,type)=>{if(!api.ok)return;const c=charge;charge=null;foeG.tint=0xff2448;if(c){c.warn.destroy();c.orb&&c.orb.destroy();c.blade&&c.blade.destroy()}if(res==='cancel')return;
  const fx0=W/2,fy0=H*.5,ix=W/2,iy=H*.84;
  const ok=res==='perfect'||res==='good';if(ok)katana(ix,H*.7,res,type==='ranged',type==='ranged'?[fx0,fy0]:null);
  if(ok){}else if(type==='ranged'){const ey=iy,beam=new PIXI.Graphics();beam.moveTo(fx0,fy0).lineTo(ix,ey).stroke({width:22,color:0xff2050,alpha:.45}).moveTo(fx0,fy0).lineTo(ix,ey).stroke({width:6,color:0xffffff});beam.blendMode='add';fxL.addChild(beam);tween(240,p=>{beam.alpha=1-p},()=>beam.destroy())}
  else{tween(220,p=>{foeC.scale.set(1+Math.sin(p*Math.PI)*.32)});for(let i=0;i<3;i++)setTimeout(()=>slash(ix+(i-1)*44,iy-24,-.95+i*.18,'#ff2050',W*.75),i*45)}
  if(res==='perfect'){setTimeout(()=>speedLines('#ffd166',ix,H*.7),200);
   if(type==='ranged'){const o=new PIXI.Sprite(SOFT);o.anchor.set(.5);o.blendMode='add';o.tint=0xffd166;o.scale.set(1.3);fxL.addChild(o);tween(260,p=>{o.x=ix+(fx0-ix)*p;o.y=iy-30+(fy0-iy+30)*p},()=>{o.destroy();glowBurst(fx0,fy0,'#ffd166',3);sparks(fx0,fy0,22,'#ffd166',9);kb=36;shake(14)})}
   else{kb=36;setTimeout(()=>sparks(fx0,fy0,18,'#ffd166',8),120)}}
  else if(res==='good'){}
  else{ovSlash('#ff2050');shake(26,450);vign.clear().rect(0,0,W,H).fill({color:0xff0030,alpha:.6});vign.alpha=1;tween(520,p=>{vign.alpha=1-p});sparks(ix,iy,26,'#ff4d6d',10);api.flash('#ff2040',.35)}};

 api.setStun=on=>{if(!api.ok)return;if(stunC){for(const q of [...stunC.children])staticTxtPut(q);stunC.destroy();stunC=null}foeS.tint=0xffffff;if(!on)return;stunC=new PIXI.Container();for(let i=0;i<5;i++){const q=staticTxtSprite('STAR','★',24,'#ffd166');stunC.addChild(q)}numL.addChild(stunC);foeS.tint=0xa8aec4};
 api.ultimate=()=>{if(!api.ok)return;impactFrame();hitStop=240;camHit=1;speedLines('#ffd166');ovSlash('#ffd166');setTimeout(()=>ovSlash('#ff6bd5'),170);setTimeout(()=>ovSlash('#3de0ff'),340);shake(30,800);api.flash('#ffffff',.85);
  const x=W/2,y=H*.5;for(let i=0;i<5;i++)setTimeout(()=>{ring(x,y,['#ffd166','#ff6bd5','#3de0ff'][i%3],W*(.35+i*.12),null,8);sparks(x+(Math.random()-.5)*W*.3,y+(Math.random()-.5)*H*.3,18,i%2?'#ff6bd5':'#ffd166',13);glowBurst(x,y,'#ffffff',4+i);slash(x,y,-1+Math.random()*2,'#ffd166',W*.9)},120+i*120)};
 api.breakFx=()=>{if(!api.ok)return;try{window.RIG&&RIG.brk()}catch(e){}hitStop=220;api.flash('#ffffff',.6);const x=W/2,y=H*.5;
  for(let i=0;i<24;i++){const z=8+Math.random()*18,g=sprGet(shardTex());g.scale.set(z/26);g.x=x+(Math.random()-.5)*60;g.y=y+(Math.random()-.5)*60;fxL.addChild(g);
   const a=Math.random()*6.28,v=4+Math.random()*9,sp=(Math.random()-.5)*.4;let vx=Math.cos(a)*v,vy=Math.sin(a)*v-3;tween(750,p=>{g.x+=vx;g.y+=vy;vy+=.35;g.rotation+=sp;g.alpha=1-p},()=>sprPut(g))}
  ring(x,y,'#ffd166',W*.6,null,10);ring(x,y,'#ffffff',W*.4);glowBurst(x,y,'#ffd166',5);sparks(x,y,30,'#ffd166',12);shake(24,500);kb=40;
  const t=staticTxtSprite('BREAK','BREAK!',PH()?30:74,'#ffd166');t.x=W/2;t.y=H*.4;t.rotation=-.1;const f=Math.min(1,W*.8/Math.max(1,t.width));numL.addChild(t);
  tween(1100,p=>{t.scale.set(f*(p<.15?2.4-1.4*back(p/.15):1+(p-.15)*.08));t.alpha=p<.75?1:1-(p-.75)/.25},()=>staticTxtPut(t));setTimeout(()=>api.setStun(true),300)};
 api.finish=()=>{if(!api.ok)return;api.setStun(false);impactFrame();hitStop=320;speedLines('#ffd166');ovSlash('#ffd166');const w=innerWidth,h=innerHeight;
  const bars=new PIXI.Graphics().rect(0,0,w,h*.12).fill(0x000000).rect(0,h*.88,w,h*.12).fill(0x000000);cutC.addChild(bars);
  const t=staticTxtSprite('FINISH','FINISH!',Math.min(110,w*.17),'#ffffff',{stroke:{color:'#ff2448',width:10}});t.x=w/2;t.y=h*.42;t.rotation=-.08;cutC.addChild(t);
  tween(1150,p=>{t.scale.set(p<.12?3-2*back(p/.12):1+(p-.12)*.06);t.alpha=p<.8?1:1-(p-.8)/.2;bars.alpha=p<.8?1:1-(p-.8)/.2},()=>{staticTxtPut(t);bars.destroy()});setTimeout(()=>api.flash('#ffffff',.8),380)};
 api.skillBanner=async(key,svg,name,skill,color)=>{if(!api.ok)return;const tex=await svgTex(key,svg),w=innerWidth,bh=Math.min(96,innerHeight*.13),y=innerHeight*.2;
  const C=new PIXI.Container();C.y=y;C.skew.y=-.08;const bg=new PIXI.Graphics().rect(0,-bh/2,w,bh).fill({color:0x080c1c,alpha:.88}).rect(0,-bh/2,w,4).fill(col(color)).rect(0,bh/2-4,w,4).fill(col(color));
  const por=new PIXI.Sprite(tex);const ff=faceOf(svg),tall=por.texture.height>por.texture.width*1.2;if(ff){por.anchor.set(ff[0],ff[1]+.06);por.scale.set(bh*3.3/por.texture.height)}else{por.anchor.set(.5,tall?.2:.38);por.scale.set(bh*(tall?3.4:1.9)/por.texture.height)}por.x=bh*.9;const m=new PIXI.Graphics().rect(0,-bh/2,w,bh).fill(0xffffff);por.mask=m;
  const t1=txt(skill,Math.min(40,w*.075),'#ffffff');t1.anchor.set(0,.5);t1.x=bh*1.9;t1.y=bh*.08;const t2=new PIXI.Text({text:name,style:{fontFamily:'Kanit, sans-serif',fontSize:15,fontWeight:'600',fill:color}});t2.anchor.set(0,.5);t2.x=bh*1.9+4;t2.y=-bh*.3;
  const ln=new PIXI.Container();for(let i=0;i<10;i++){const s=new PIXI.Sprite(STREAK);s.anchor.set(.5);s.alpha=.3;s.width=100+Math.random()*200;s.height=2;s.x=Math.random()*w;s.y=(Math.random()-.5)*bh;s.v=14+Math.random()*16;ln.addChild(s)}ln.mask=new PIXI.Graphics().rect(0,-bh/2,w,bh).fill(0xffffff);
  C.addChild(bg,ln,ln.mask,m,por,t1,t2);cutC.addChild(C);const tk=t=>{for(const s of ln.children){s.x+=s.v*t.deltaTime;if(s.x>w+150)s.x=-150}};ovApp.ticker.add(tk);
  let fin=false;const end=()=>{if(fin)return;fin=true;ovApp.ticker.remove(tk);if(!C.destroyed)C.destroy({children:true})};
  return safeP(new Promise(done=>tween(560,p=>{const a=Math.min(1,p/.22),b=p>.78?(p-.78)/.22:0;C.x=-(1-ease(a))*w+ease(b)*w;C.alpha=1-b},()=>{end();done()})),1400,end)};
 // ---- overlay: QTE ----
 api.qteShow=(color,label,pos,dim)=>{if(!api.ok)return;const cx=pos?pos.x:innerWidth/2,cy=pos?pos.y:innerHeight/2;ovApp.canvas.style.pointerEvents='auto';ovDim.clear().rect(0,0,innerWidth,innerHeight).fill({color:0x050815,alpha:dim??0});ovDim.alpha=1;
  qC.visible=true;qC.alpha=1;qC.x=cx;qC.y=cy;const c=col(color);qTgtG.clear().circle(0,0,62).stroke({width:14,color:c});qTgt.clear().circle(0,0,62).stroke({width:5,color:0xffffff}).circle(0,0,4).fill({color:0xffffff});
  qRing.clear().circle(0,0,62).stroke({width:8,color:c}).circle(0,0,62).stroke({width:20,color:c,alpha:.25});qLbl.text=label;qLbl.y=-130;qHint.y=125;qRing.visible=true;qRing.scale.set(2.6)};
 api.qteRing=s=>{if(api.ok)qRing.scale.set(s)};
 api.qteResult=(res,kind)=>{if(!api.ok)return;qRing.visible=false;const t=txt(res==='perfect'?(kind==='parry'?'PERFECT PARRY!':'PERFECT!'):res==='good'?'GOOD':'MISS',res==='perfect'?54:40,res==='perfect'?'#ffd166':res==='good'?'#ffffff':'#8a93b5');
  t.anchor.set(.5);t.rotation=-.12;qC.addChild(t);const f=Math.min(1,innerWidth*.8/t.width);tween(500,p=>{if(t.destroyed)return;t.scale.set(f*(p<.3?2.2-1.2*back(p/.3)*1:1+(p-.3)*.1))},()=>{if(!t.destroyed)t.destroy()});
  if(res==='perfect'){for(let i=0;i<30;i++){const a=Math.random()*Math.PI*2,v=6+Math.random()*8;spawn({tex:STREAK,x:0,y:0,vx:Math.cos(a)*v,vy:Math.sin(a)*v,s:.5,color:'#ffd166',life:500,layer:qC})}ring(0,0,'#ffd166',160,qC,8)}
  else if(res==='good')ring(0,0,'#ffffff',110,qC,5)};
 api.qteHide=()=>{if(!api.ok)return;ovApp.canvas.style.pointerEvents='none';tween(160,p=>{qC.alpha=1-p;ovDim.alpha=1-p},()=>{qC.visible=false})};
 api.flash=(c,a)=>{if(!api.ok)return;flashG.clear().rect(0,0,innerWidth,innerHeight).fill({color:col(c||'#ffffff')});flashG.alpha=a||.75;tween(260,p=>{flashG.alpha=(a||.75)*(1-p)})};
 // ---- overlay: anime cut-in ----
 api.cutIn=async(key,svg,name,title)=>{if(!api.ok)return;const tex=await svgTex(key,svg),w=innerWidth,h=innerHeight,bh=Math.min(260,h*.36);clearCut();
  const dim=new PIXI.Graphics().rect(0,0,w,h).fill({color:0x000000,alpha:.55});const band=new PIXI.Container();band.x=w/2;band.y=h/2;band.skew.y=-.14;
  const bs=new PIXI.Sprite(bandTex());bs.width=w*1.6;bs.height=bh;bs.anchor.set(.5);const edge=new PIXI.Graphics().rect(-w*.8,-bh/2-6,w*1.6,6).fill(0xffffff).rect(-w*.8,bh/2,w*1.6,6).fill(0xffffff);
  const lines=new PIXI.Container();for(let i=0;i<26;i++){const s=new PIXI.Sprite(STREAK);s.anchor.set(.5);s.tint=0xffffff;s.alpha=.25+Math.random()*.4;s.width=120+Math.random()*260;s.height=3+Math.random()*4;s.x=(Math.random()-.5)*w*1.6;s.y=(Math.random()-.5)*bh;s.v=18+Math.random()*24;lines.addChild(s)}
  const mask=new PIXI.Graphics().rect(-w*.8,-bh/2,w*1.6,bh).fill(0xffffff);lines.mask=mask;
  const por=new PIXI.Sprite(tex);const ff=faceOf(svg),tall=por.texture.height>por.texture.width*1.2;por.anchor.set(ff?ff[0]:.5,ff?Math.min(.5,ff[1]+.22):tall?.34:.62);const ps=bh*(ff?2.4:tall?2.6:1.45)/por.texture.height;por.scale.set(ps);por.skew.y=.14;
  const tt=txt(title,Math.min(60,w*.085),'#ffffff');tt.anchor.set(.5,.5);tt.skew.y=.14;const nm=new PIXI.Text({text:name+' · SYNC 100%',style:{fontFamily:'Kanit, sans-serif',fontSize:18,fontWeight:'600',fill:'#ffffff'}});nm.anchor.set(0,.5);nm.skew.y=.14;
  band.addChild(bs,lines,mask,edge,por,tt,nm);cutC.addChild(dim,band);tt.x=w*.14;tt.y=14;nm.x=w*.14-tt.width/2;nm.y=-bh*.22;
  const tk=t=>{for(const s of lines.children){s.x-=s.v*t.deltaTime;if(s.x<-w*.8)s.x=w*.8}};ovApp.ticker.add(tk);
  return safeP(new Promise(done=>tween(1250,p=>{const inP=Math.min(1,p/.2),out=p>.8?(p-.8)/.2:0;band.x=w/2+(1-ease(inP))*w*1.2-ease(out)*w*1.3;por.x=-w*.28+(1-ease(inP))*w*.4+p*20;
   dim.alpha=p<.85?1:1-(p-.85)/.15},()=>{ovApp.ticker.remove(tk);clearCut();done()})),2600,()=>{ovApp.ticker.remove(tk);clearCut()})};
 function clearCut(){for(const c of cutC.removeChildren())try{c.destroy({children:true})}catch(e){}}
 let BANDT=null;function bandTex(){if(BANDT)return BANDT;const bc=document.createElement('canvas');bc.width=512;bc.height=4;const bx=bc.getContext('2d'),gr=bx.createLinearGradient(0,0,512,0);gr.addColorStop(0,'#ff3d9a');gr.addColorStop(.5,'#7a3dff');gr.addColorStop(1,'#3de0ff');bx.fillStyle=gr;bx.fillRect(0,0,512,4);return BANDT=PIXI.Texture.from(bc)}
 // warm-up: compile WebGL shader programs (normal/add sprites, Graphics fill+stroke+star, masks, filters, BitmapText) & bake static label textures BEFORE combat so the first star-burst/BREAK never stalls on gl.getProgramParameter
 function warmShadersSync(extraTex){if(!api.ok)return;try{
  const mk=(app,ts)=>{const C=new PIXI.Container();C.alpha=.02;
   for(const t of ts||[]){const sp=new PIXI.Sprite(t);sp.width=sp.height=8;C.addChild(sp)}
   const sn=new PIXI.Sprite(SOFT),sa=new PIXI.Sprite(SOFT);sa.blendMode='add';sa.tint=0xffd166;
   const fs=new PIXI.Sprite(SOFT);fs.filters=[hitCM()];fs.blendMode='add';
   const gn=new PIXI.Graphics().rect(0,0,16,16).fill(0xffffff).circle(8,8,6).stroke({width:2,color:0xffd166});
   const ga=new PIXI.Graphics().rect(0,0,16,16).fill({color:0xffffff,alpha:.5}).circle(8,8,6).stroke({width:3,color:0xffd166}).star(8,8,4,8,3).fill(0x7fe9ff).moveTo(0,0).lineTo(12,12).stroke({width:2,color:0xffffff});ga.blendMode='add';
   const gb=new PIXI.Graphics().moveTo(0,0).lineTo(12,12).stroke({width:2,color:0xffffff,alpha:.8});gb.context.batchMode='no-batch';gb.blendMode='add';
   const gb2=new PIXI.Graphics().rect(0,0,12,12).fill(0xffffff);gb2.context.batchMode='no-batch';
   const bl=blade(32,4,8,'#ffd166',.5);
   const m=new PIXI.Graphics().rect(0,0,10,10).fill(0xffffff),ms=new PIXI.Container(),st=new PIXI.Sprite(STREAK);ms.addChild(st);ms.mask=m;
   const tt=txt('ULTIMATE!',24,'#ffffff');tt.skew.y=.14;const bs=new PIXI.Sprite(bandTex());
   const mp=PIXI.MeshPlane?new PIXI.MeshPlane({texture:SOFT,verticesX:2,verticesY:2}):null;
   C.addChild(sn,sa,fs,gn,ga,gb,gb2,bl,m,ms,tt,bs);if(mp)C.addChild(mp);
   if(dmgFont()){const bw=new PIXI.BitmapText({text:'0123456789 ABCDEFGHIJKLMNOPQRSTUVWXYZ กระสุนทองดาวแทนเหลือต้องการโล่สวนกลับจุดแล้ว ⚡★✦',style:{fontFamily:'DmgF',fontSize:24}});C.addChild(bw)}
   if(numFonts()){C.addChild(new PIXI.BitmapText({text:'123,456',style:{fontFamily:'DmgNorm',fontSize:34}}),new PIXI.BitmapText({text:'999,999',style:{fontFamily:'DmgCrit',fontSize:74}}))}
   app.stage.addChild(C);try{app.render()}catch(e){}app.stage.removeChild(C);C.destroy({children:true});/* TUM 16 Dec: render the stage again without the warm-up set, or its glyphs (0123/ABC/999,999) stay on the canvas until the next effect */try{app.render()}catch(e){}};
  for(const w of [3,4,5,6,8,9,10])ringTex(w);diaTex();shardTex();bandTex();
  mk(ovApp,extraTex);mk(stageApp,null);
  // Pre-bake static big-word textures on ovApp once
  const w=innerWidth;
  staticTxtPut(staticTxtSprite('CRIT','CRITICAL!',PH()?16:30,'#ffe27a',{stroke:{color:'#7a1200',width:PH()?3:6}}));
  staticTxtPut(staticTxtSprite('BREAK','BREAK!',PH()?30:74,'#ffd166'));
  staticTxtPut(staticTxtSprite('FINISH','FINISH!',Math.min(110,w*.17),'#ffffff',{stroke:{color:'#ff2448',width:10}}));
  staticTxtPut(staticTxtSprite('STAR','★',24,'#ffd166'));
 }catch(e){console.warn('warmShaders',e)}}
 api.prewarm=async list=>{if(!api.ok)return;try{
  if(document.fonts&&document.fonts.ready)await safeP(document.fonts.ready,800);
  const ts=await Promise.all(list.map(([k,s])=>svgTex(k,s)));
  for(let i=pool.length;i<40;i++)pool.push(new PIXI.Sprite(SOFT));
  for(let i=sprP.length;i<32;i++)sprP.push(new PIXI.Sprite());
  warmShadersSync(ts);
 }catch(e){console.warn('prewarm',e)}};
 let keepC=null;
 /* v87 perf: a full-screen captain Ultimate video covers the battle view: park the stage renderer while it plays */
 api.pauseStage=on=>{if(!api.ok)return;try{if(on){if(stageApp.ticker.started){stageApp.ticker.stop();api.pauseStage.p=1}}else if(api.pauseStage.p){api.pauseStage.p=0;stageApp.ticker.start()}}catch(e){}};
 // failsafe: clear every overlay and stuck effect so the game can always continue
 // ===== v16 gun: weak points, tracers, ammo, crosshair, pooled bitmap damage numbers =====
 let wpC=null,aimG=null,ammoG=null,ammoK='',DF=0;const blO={x:0,y:0};
 const LOWEND=(navigator.hardwareConcurrency||4)<=4||(navigator.deviceMemory||4)<=2,MAXN=LOWEND?18:34,bpool=[];let bAlive=0;
 /* v88 perf: the bitmap font holds every glyph the big numbers use (Thai, a-z, the symbols below), built once in prewarm.
  It held only 0-9 A-Z before, so each new Thai word or symbol re-rendered glyphs in the middle of a hit (10 ms on the first one on an M1). */
 const DFCH=[['0','9'],['A','Z'],['a','z'],['\u0e01','\u0e3a'],['\u0e3f','\u0e5b'],',.!+-×/:%()·⚡★✦⇄⛨✚⚔☆ '];  function dmgFont(){if(DF)return DF>0;try{if(document.fonts&&document.fonts.check&&!document.fonts.check('italic 800 48px Kanit'))return false;/* wait for the web font, or the atlas keeps the fallback face */PIXI.BitmapFont.install({name:'DmgF',style:{fontFamily:'Kanit, sans-serif',fontSize:48,fontWeight:'800',fontStyle:'italic',fill:'#ffffff',stroke:{color:'#12001c',width:7}},chars:DFCH});DF=1}catch(e){console.warn('bitmap font',e);DF=-1}return DF>0}
 function bnum(s,x,y,c,sz,o){o=o||{};sz=Math.max(12,Math.round(sz*.77));/* v53: damage numbers 77% (were blocking taps) */if(bAlive>=MAXN&&!o.force)return;let t;if(dmgFont()){t=bpool.pop()||new PIXI.BitmapText({text:'',style:{fontFamily:'DmgF',fontSize:48}});t.text=String(s);t.style.fontSize=sz;t.tint=col(c);t.anchor.set(.5)}else{t=txt(String(s),sz,c);t.anchor.set(.5)}
  bAlive++;t.alpha=1;t.x=x;t.y=y;t.rotation=(Math.random()-.5)*.18;numL.addChild(t);const vx=(Math.random()-.5)*(o.spread||50),rise=o.rise||(34+Math.random()*26),life=o.life||720,pk=o.pop||1.25;
  tween(life,p=>{t.scale.set(p<.14?back(p/.14)*pk:pk-(p-.14)*.35);t.x=x+vx*ease(p);t.y=y-rise*ease(p);t.alpha=p<.65?1:1-(p-.65)/.35},()=>{numL.removeChild(t);bAlive--;if(dmgFont()&&bpool.length<40)bpool.push(t);else t.destroy()})}
 function mkWP(){wpC=new PIXI.Container();const a=new PIXI.Sprite(SOFT),b=new PIXI.Sprite(SOFT);a.anchor.set(.5);b.anchor.set(.5);a.blendMode='add';b.blendMode='add';wpC.addChild(a,b);wpC.a=a;wpC.b=b;wpC.visible=false;wpC.alpha=0;wpC.on=0;/* v75c: the weak point / core target lives on the overlay above the rigged foe (RIG draws on ovApp, so a child of foeC was hidden behind it); wpH mirrors foeC's transform like the constellation layer */const wpH=new PIXI.Container();wpH.addChild(wpC);ovW.addChild(wpH);const sy=()=>{wpH.visible=wpC.visible;if(!wpC.visible)return;wpH.position.copyFrom(foeC.position);wpH.scale.copyFrom(foeC.scale);wpH.pivot.copyFrom(foeC.pivot);wpH.rotation=foeC.rotation};ovApp.ticker.add(sy);stageApp.ticker.add(sy)}
 function drawWP(kind){const cr=String(kind).startsWith('core'),R=cr?38:kind==='fever'?40:30,c=kind==='coreoff'?0x9aa3b5:kind==='coreok'?0x4dff9a:cr?0xff3048:0xffc85a;wpC.R=R+8;wpC.kind=kind;wpC.a.tint=c;wpC.b.tint=kind==='coreoff'?0xd0d6e2:kind==='coreok'?0xd6ffe6:cr?0xffb0b8:0xfff1c8;wpC.a.scale.set(R/15);wpC.b.scale.set(R/40);wpC.a.alpha=kind==='weak'?.42:.6;wpC.b.alpha=kind==='weak'?.5:.75;/* v75c: a crisp reticle (ring + 4 ticks + centre dot) so the player sees exactly where to shoot */if(!wpC.g){wpC.g=new PIXI.Graphics();wpC.addChild(wpC.g)}const g=wpC.g.clear(),r=R*.95;g.circle(0,0,r).stroke({width:4,color:c,alpha:.95});g.circle(0,0,r).stroke({width:9,color:0x000000,alpha:.35});g.circle(0,0,r).stroke({width:4,color:c,alpha:.95});for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])g.moveTo(dx*r*.55,dy*r*.55).lineTo(dx*r*1.35,dy*r*1.35).stroke({width:4,color:0xffffff,alpha:.95});g.circle(0,0,5).fill({color:0xffffff})}
 api.wp=(on,nx,ny,kind)=>{if(!api.ok||!foeC)return;if(!wpC)mkWP();if(!on){if(wpC.on){wpC.on=0;const a0=wpC.alpha;tween(260,p=>{if(!wpC.on)wpC.alpha=a0*(1-p)},()=>{if(!wpC.on)wpC.visible=false})}return}
  if(wpC.kind!==kind)drawWP(kind);wpC.x=nx*(foeS.width||W*.3);wpC.y=ny*(foeS.height||H*.6);if(!wpC.on){wpC.on=1;wpC.visible=true;const a0=wpC.visible?wpC.alpha:0;tween(220,p=>{if(wpC.on)wpC.alpha=a0+(1-a0)*p})}};
 // v47 Weakpoint Constellation: stars + Lumen Link lines on the foe
 let conC=null,conG=null,conP=null,conT=0;
 api.con=(pts,i)=>{if(!api.ok||!foeC)return;if(!conC){conC=new PIXI.Container();conG=new PIXI.Graphics();conG.blendMode='add';conC.addChild(conG);ovW.addChildAt(conC,0);
   /* stars live on the overlay above the rigged foe (RIG draws on ovApp), mirroring foeC's transform inside world-mirrored ovW */
   ovApp.ticker.add(()=>{if(conC.visible)conSync()});stageApp.ticker.add(tk=>{if(!conP||!conC.visible)return;conT+=tk.deltaMS;conDraw()})}
  if(!pts){if(conP&&conC.visible){const a0=conC.alpha;conP=null;tween(300,p=>{conC.alpha=a0*(1-p)},()=>{if(!conP)conC.visible=false})}return}
  const fresh=!conP;conP={pts,i};conC.visible=true;if(fresh){conC.alpha=0;tween(260,p=>{conC.alpha=p})}if(conC.parent!==ovW||ovW.getChildIndex(conC)!==0)ovW.addChildAt(conC,0);conSync();
  if(i>0){const q=pts[i-1],w=foeS.width||W*.3,h=foeS.height||H*.6,g=foeC.toGlobal({x:q[0]*w*conK()[0],y:q[1]*h*conK()[1]});sparks(g.x,g.y,10,'#ffd166',7);glowBurst(g.x,g.y,'#ffd166',1.4)}};
 /* v83 (TUM): on a portrait phone the weak-point stars sat on the dazed foe and hid it: spread them out into the free space around it */
 function conK(){return W<H?[1.9,1.4]:[1,1]}
 function conSync(){conC.position.copyFrom(foeC.position);conC.scale.copyFrom(foeC.scale);conC.pivot.copyFrom(foeC.pivot);conC.rotation=foeC.rotation}
 function conDraw(){conSync();const g=conG,{pts,i}=conP,w=foeS.width||W*.3,h=foeS.height||H*.6,K=conK(),P=pts.map(q=>[q[0]*w*K[0],q[1]*h*K[1]]),pu=.5+.5*Math.sin(conT/140),k=1/Math.max(.4,foeC.scale.x);g.clear();
  for(let j=0;j+1<P.length;j++){const on=j<i;g.moveTo(P[j][0],P[j][1]).lineTo(P[j+1][0],P[j+1][1]);g.stroke({width:(on?5:1.5)*k,color:on?0xffd166:0x7fe9ff,alpha:on?.95:.25})
   if(on){g.moveTo(P[j][0],P[j][1]).lineTo(P[j+1][0],P[j+1][1]);g.stroke({width:12*k,color:0xff9a3c,alpha:.25})}}
  P.forEach((q,j)=>{const done=j<i,cur=j===i,r=(done?9:cur?14+5*pu:7)*k;
   if(cur){g.circle(q[0],q[1],(30+8*pu)*k).stroke({width:3*k,color:0xffffff,alpha:.5+.4*pu});g.circle(q[0],q[1],46*k).stroke({width:1.5*k,color:0x7fe9ff,alpha:.35})}
   g.star(q[0],q[1],4,r*1.6,r*.5).fill({color:done?0xffd166:cur?0xffffff:0x7fe9ff,alpha:done?1:cur?.95:.55})})}
 api.conHit=(px,py)=>{if(!api.ok||!conP||!foeC)return false;const q=conP.pts[conP.i];if(!q)return false;const l=foeC.toLocal({x:px,y:py}),w=foeS.width||W*.3,h=foeS.height||H*.6;return Math.hypot(l.x-q[0]*w*conK()[0],l.y-q[1]*h*conK()[1])<=56*Math.max(1,1/foeC.scale.x)};
 api.conShatter=()=>{if(!api.ok||!conP)return;const w=foeS.width||W*.3,h=foeS.height||H*.6;hitStop=160;api.flash('#ffd166',.45);
  conP.pts.forEach(q=>{const g=foeC.toGlobal({x:q[0]*w*conK()[0],y:q[1]*h*conK()[1]});sparks(g.x,g.y,16,'#ffd166',10);glowBurst(g.x,g.y,'#ffffff',1.8);ring(g.x,g.y,'#ffd166',W*.12)});shake(8,220);setTimeout(()=>api.con(null),650)};
 api.blink=on=>{if(!api.ok||!foeC)return;if(on===false){tween(160,p=>{blO.x*=1-p;blO.y*=1-p},()=>{blO.x=0;blO.y=0});return}
  foeHF.texture=foeS.texture;foeHF.scale.copyFrom(foeS.scale);foeHF.alpha=.8;tween(220,p=>{foeHF.alpha=.8*(1-p)});const nx=(Math.random()<.5?-1:1)*(W*.12+Math.random()*W*.14),ny=(Math.random()-.5)*H*.12;
  glowBurst(foeC.x,foeC.y,'#ff2448',2);foeC.alpha=.2;blO.x=nx;blO.y=ny;tween(140,p=>{foeC.alpha=.2+.8*p});ring(W/2+nx,foeC.baseY+ny,'#ff2448',W*.2)};
 api.wpPos=()=>{if(!api.ok||!foeC||!foeS)return null;const on=wpC&&wpC.visible&&wpC.on;const l=on?{x:wpC.x,y:wpC.y}:{x:(Math.random()-.5)*foeS.width*.3,y:-foeS.height*.12+(Math.random()-.5)*foeS.height*.3};const g=foeC.toGlobal(l);return{x:g.x,y:g.y,weak:!!on}};
 api.shoot=(px,py,lv,oc)=>{if(!api.ok||!foeC||!foeS.texture)return 'body';let res=null;const l=foeC.toLocal({x:px,y:py});
  if(wpC&&wpC.visible&&wpC.on&&wpC.alpha>.3&&Math.hypot(l.x-wpC.x,l.y-wpC.y)<=wpC.R*Math.max(1,1/foeC.scale.x))res=String(wpC.kind).startsWith('core')?'core':'weak';
  if(!res&&Math.abs(l.x)<foeS.width*.36&&Math.abs(l.y)<foeS.height*.44)res='body';
  const c=oc?'#ffd166':['#ffffff','#7fe9ff','#59e3ff','#c38bff','#ffd166'][Math.min(4,lv|0)],x0=W*.5+(Math.random()-.5)*30,y0=H+10,a=Math.atan2(py-y0,px-x0),len=Math.hypot(px-x0,py-y0);
  spawn({tex:STREAK,x:(x0+px)/2,y:(y0+py)/2,rot:a,s:len/128,s1:len/128*.6,color:c,a:.9,life:90,drag:1});spawn({tex:STREAK,x:(x0+px)/2,y:(y0+py)/2,rot:a,s:len/128,color:'#ffffff',a:.7,life:60,drag:1});
  if(res){sparks(px,py,(res==='body'?2:6)+Math.min(4,lv|0),res==='body'?c:'#ffd166',res==='body'?4:7);glowBurst(px,py,res==='body'?c:'#ffd166',res==='body'?.5+lv*.08:1.2+lv*.1);kb=Math.max(kb,res==='body'?3:8);
   if(res!=='body'){foeHF.texture=foeS.texture;foeHF.scale.copyFrom(foeS.scale);foeHF.alpha=.6;tween(90,p=>{foeHF.alpha=.6*(1-p)});shake(4,90)}}
  else glowBurst(px,py,'#8899aa',.3);return res};
 api.gunNum=(px,py,s,kind)=>{if(!api.ok)return;const big=kind!=='body';bnum(s,px+(Math.random()-.5)*(big?110:100),py-14-Math.random()*(big?60:50),kind==='core'?'#ff5a6e':kind==='weak'||kind==='oc'?'#ffd166':'#ffffff',kind==='body'?22:kind==='oc'?34:30,{force:big,rise:big?60:38,life:big?900:650,pop:big?1.3:1.1,spread:big?40:70});
  if(kind==='weak'||kind==='core')bnum(kind==='core'?'CORE':'WEAK',px,py-46,kind==='core'?'#ff2448':'#ffe27a',16,{force:1,rise:30,life:600,spread:10})};
 api.bigNum=(s,kind)=>{if(!api.ok)return;const L=String(s).length,sz0=kind==='gold'?44:52,sz=L>8?Math.min(sz0,Math.round(W*.9/(.55*L)/.77)):sz0;/* v82: a sentence fits the stage width (it ran off a phone screen) */bnum(s,W/2+(L>8?0:(Math.random()-.5)*W*.3),H*.4,kind==='gold'?'#ffd166':'#ff5a2a',sz,{force:1,rise:70,life:1300,pop:1.4,spread:20})};
 api.aim=(px,py,on)=>{if(!api.ok)return;if(!aimG){aimG=new PIXI.Graphics();aimG.circle(0,0,16).stroke({width:2.5,color:0xffffff,alpha:.9});aimG.circle(0,0,3).fill({color:0xff4d6d});for(let i=0;i<4;i++){const a=i*Math.PI/2;aimG.moveTo(Math.cos(a)*10,Math.sin(a)*10).lineTo(Math.cos(a)*24,Math.sin(a)*24)}aimG.stroke({width:2.5,color:0xffffff,alpha:.9});numL.parent.addChild(aimG)}
  aimG.visible=!!on&&!document.getElementById('qx');/* v83: no crosshair during a QTE */if(on){aimG.x=px;aimG.y=py}};
 api.ammo=(n,mag,rl,oc)=>{if(!api.ok)return;const key=n+'/'+mag+'/'+(rl>0?Math.ceil(rl*10):0)+(oc?'o':'');if(key===ammoK)return;ammoK=key;if(!ammoG){ammoG=new PIXI.Graphics();numL.parent.addChild(ammoG)}const g=ammoG;g.clear();
  const bw=Math.max(3,Math.min(7,(W*.32)/mag-2)),x0=W-12-(bw+2)*mag,y0=H-22;for(let i=0;i<mag;i++)g.roundRect(x0+i*(bw+2),y0,bw,12,1.5).fill({color:oc?0xffd166:i<n?0x59e3ff:0x2a3350,alpha:i<n||oc?1:.8});
  if(rl>0){g.roundRect(x0,y0+15,(bw+2)*mag-2,3,1.5).fill({color:0x2a3350});g.roundRect(x0,y0+15,((bw+2)*mag-2)*(1-rl),3,1.5).fill({color:0xffd166})}};
 api.reset=()=>{try{window.RIG&&RIG.clear()}catch(e){}try{if(lc){lc.n=[];lc.visible=false;lc.fading=0}echoes.splice(0).forEach(e=>e.g.destroyed||e.g.destroy());if(wpC)wpC.visible=false;if(conC){conC.visible=false;conP=null}if(aimG)aimG.visible=false;blO.x=0;blO.y=0}catch(e){}if(!api.ok)return;try{tweens.length=0;hitStop=0;if(charge){charge.warn&&!charge.warn.destroyed&&charge.warn.destroy();charge.orb&&!charge.orb.destroyed&&charge.orb.destroy();charge.blade&&!charge.blade.destroyed&&charge.blade.destroy();charge=null}
  clearCut();if(lungeS){lungeS.edge&&lungeS.edge.destroy();lungeS.destroy();lungeS=null}qC.visible=false;qC.alpha=1;ovDim.alpha=0;flashG.alpha=0;ovApp.canvas.style.pointerEvents='none';vign.alpha=0;foeC.scale.set(1);foeC.alpha=1;if(!stageApp.ticker.started)stageApp.ticker.start()}catch(e){console.warn('reset',e)}};

 // ===== v51 Lumen / Echo / Constellation (#12): beat pulse, Echo Trail on PERFECT, meteor cards + LINK constellation =====
 let bt=0,btS=false,lastBeat=0;const echoes=[];
 api.setLite=()=>{if(!api.ok)return;try{for(const [a,k] of [[stageApp,0],[ovApp,1]])a.renderer.resize(a.screen.width,a.screen.height,RES(k))}catch(e){console.warn('lite',e)}};
 api.beat=k=>{if(!api.ok||RM)return;bt=Math.max(bt,k||.6);btS=(k||0)>=1;lastBeat=performance.now();for(const e of echoes)echoStep(e);if(lc&&lc.visible&&lc.n.length){lcPulse=1}};
 // Echo Trail: 3 after-images of the PERFECT katana arc, each beat they drift back and fade one step (time-based without music)
 function echoTrail(ox,oy,R,a0,a1){if(RM||window.LITE)return;const C=['#ffd166','#7fe9ff','#ff8ad8'];for(let i=0;i<3;i++){const g=new PIXI.Graphics();g.blendMode='add';crescent(g,ox,oy,R*(1+.05*(i+1)),a0-.22*(i+1),a1-.22*(i+1),26-i*5,1,C[i],.5);g.alpha=.75-i*.18;fxL.addChild(g);echoes.push({g,n:0,t:0,i})}}
 function echoStep(e){e.n++;e.t=0;const g=e.g;if(g.destroyed)return;const a0=g.alpha;g.x-=6+e.i*4;g.y+=3;tween(140,p=>{if(!g.destroyed)g.alpha=a0*(1-.45*p)})}
 function echoTick(ms){for(let i=echoes.length-1;i>=0;i--){const e=echoes[i];e.t+=ms;if(performance.now()-lastBeat>900&&e.t>380)echoStep(e);if(e.n>=3+e.i||e.g.destroyed){const g=e.g;echoes.splice(i,1);if(!g.destroyed)tween(160,p=>{g.alpha*=1-p},()=>g.destroy())}}}
 // Meteor card: the played card bursts into light streaks that fly to the enemy (or to the new LINK star)
 api.lumenCard=(sx,sy,C,link,chain)=>{if(!api.ok||!foeC)return;const s=fxL.toLocal({x:sx,y:sy});let tx=foeC.x,ty=foeC.y-(foeS.height||H*.5)*.1,node=null;
  if(link&&chain>0){node=api.lstar(chain,C,560);if(node){tx=node.x;ty=node.y}}const n=RM?3:(LOWEND?5:8),c=col(C);
  glowBurst(s.x,s.y,C,1.6);for(let i=0;i<n;i++){const st=new PIXI.Sprite(STREAK);st.anchor.set(1,.5);st.blendMode='add';st.tint=i%3?c:0xffffff;fxL.addChild(st);const jx=(Math.random()-.5)*60,jy=(Math.random()-.5)*40,cx=(s.x+tx)/2+(Math.random()-.5)*W*.35,cy=Math.min(s.y,ty)-H*(.1+Math.random()*.25),d=360+i*28;let px=s.x+jx,py=s.y+jy;
   tween(d,p=>{const q=p*p,u=1-q,x=u*u*(s.x+jx)+2*u*q*cx+q*q*tx,y=u*u*(s.y+jy)+2*u*q*cy+q*q*ty;st.rotation=Math.atan2(y-py,x-px);st.x=x;st.y=y;px=x;py=y;st.scale.set(.5+.9*q,.9-.4*q);st.alpha=1-.3*q},()=>{st.destroy();if(i===n-1){sparks(tx,ty,node?10:14,C,node?6:8);glowBurst(tx,ty,node?'#ffffff':C,node?1.4:2)}})}};
 // LINK constellation: each LINK adds a star; lines join them into a figure that grows with the chain and stays until the chain breaks
 let lc=null,lcG=null,lcPulse=0,lcT=0,lcName=null;const LCN={3:'TRIGON',5:'LYRA',7:'ORION',10:'LUMEN CROWN'};
 function lcPos(k){const a=-Math.PI/2+k*2.39996,r=Math.min(W,H)*(.12+.045*k);return{x:W/2+Math.cos(a)*r*1.25,y:H*.42+Math.sin(a)*r*.75}}
 api.lstar=(chain,C,delay)=>{if(!api.ok)return null;if(!lc){lc=new PIXI.Container();lcG=new PIXI.Graphics();lcG.blendMode='add';lc.addChild(lcG);lc.n=[];fxL.addChildAt(lc,0);ovApp.ticker.add(tk=>{if(lc.visible&&lc.n.length){lcT+=tk.deltaMS;lcPulse*=Math.pow(.88,tk.deltaMS/16);lcDraw()}})}
  if(!chain){if(lc.n.length&&!lc.fading){lc.fading=1;const a0=lc.alpha;tween(500,p=>{lc.alpha=a0*(1-p)},()=>{lc.n=[];lc.fading=0;lc.visible=false;lcG.clear();if(lcName){lcName.destroy();lcName=null}})}return null}
  if(lc.fading||chain<lc.n.length){lc.n=[];lc.fading=0}if(lc.parent!==fxL)fxL.addChildAt(lc,0);lc.visible=true;lc.alpha=1;const k=Math.min(chain,12)-1,P=lcPos(lc.n.length?Math.min(lc.n.length,11):k);
  const nd={x:P.x,y:P.y,c:col(C||'#ffd166'),on:0};lc.n.push(nd);if(lc.n.length>12)lc.n.shift();setTimeout(()=>{nd.on=1;lcPulse=1;if(!api.ok)return;glowBurst(P.x,P.y,'#ffffff',1.2);ring(P.x,P.y,C||'#ffd166',W*.08,null,3);
   const nm=LCN[chain];if(nm){if(lcName)lcName.destroy();lcName=txt('✦ '+nm,18,'#fff4c8');lcName.anchor.set(.5);lcName.alpha=0;lc.addChild(lcName);const t=lcName;tween(900,p=>{if(t.destroyed)return;t.x=W/2;t.y=H*.13-8*p;t.alpha=p<.2?p*5:1})}},delay||0);return P};
 function lcDraw(){const g=lcG,N=lc.n,pu=lcPulse,tw=.5+.5*Math.sin(lcT/260);g.clear();const on=N.filter(n=>n.on);
  for(let j=1;j<on.length;j++){g.moveTo(on[j-1].x,on[j-1].y).lineTo(on[j].x,on[j].y)}if(on.length>=4){g.moveTo(on[on.length-1].x,on[on.length-1].y).lineTo(on[on.length-4].x,on[on.length-4].y)}
  if(on.length>1){g.stroke({width:7+6*pu,color:0xff9a3c,alpha:.12+.18*pu});for(let j=1;j<on.length;j++){g.moveTo(on[j-1].x,on[j-1].y).lineTo(on[j].x,on[j].y)}if(on.length>=4){g.moveTo(on[on.length-1].x,on[on.length-1].y).lineTo(on[on.length-4].x,on[on.length-4].y)}g.stroke({width:2+1.5*pu,color:0xfff1c8,alpha:.65+.3*pu})}
  on.forEach((n,j)=>{const r=(j===on.length-1?9:6)*(1+.5*pu)+tw*1.5;g.circle(n.x,n.y,r*2.2).fill({color:n.c,alpha:.12+.15*pu});g.star(n.x,n.y,4,r*1.6,r*.45).fill({color:j===on.length-1?0xffffff:0xffe7a8,alpha:.95})})}
 // v58e: any FX call wakes the sleeping overlay loop first (sleep/mount/ready excluded)
 for(const k of Object.keys(api)){const f=api[k];if(typeof f!=='function'||k==='sleep'||k==='mount')continue;api[k]=function(){ovWake();return f.apply(this,arguments)}}
 return api})();
