/* TUM 20 Dec 2026: the fight should not feel boxed in a rectangle, it should feel like the fight keeps travelling through space.
   Approved mix (mockup space-fight-motion/v2): one camera with an "altitude":
   - high = orbit over the planet (curved horizon that turns as we fly, far stars, lava rocks drifting past, props and silly cameos)
   - low  = dive close to the surface: the fight painting fades in and keeps sliding (cruise), then we climb back.
   Big moments push the camera (knockback, from option 1): PERFECT x3 = foe knocked back + surge; SUPERNOVA (or VOY.homerun() from the
   Break gauge) = home run: foe flies into a lava moon, No.37 deadpan line, then we dive into the next sub-zone of the SAME planet.
   Everything here is drawn in screen space before the field: the field has no frame any more, its painting fades into space at the edges.
   Off: ?voy=0 (sessionStorage drf-voy), html.low / parent LOW (lite: no streaks, fewer rocks), any draw error (falls back to the old backdrop). */
(function(){
'use strict';
const QS=new URLSearchParams(location.search);
let pref=QS.get('voy');try{if(pref!=null)sessionStorage.setItem('drf-voy',pref);else pref=sessionStorage.getItem('drf-voy')}catch(e){}
const V=window.VOY={on:pref!=='0',err:0};
const R=(a,b)=>a+Math.random()*(b-a),cl=(a,b,v)=>v<a?a:v>b?b:v,sm=(a,b,t)=>{t=cl(0,1,(t-a)/(b-a));return t*t*(3-2*t)};
const tx=s=>{try{return parent!==window&&typeof parent.TX==='function'?parent.TX(s):s}catch(e){return s}};
function lite(){try{return document.documentElement.classList.contains('low')||(parent!==window&&parent.LOW)}catch(e){return false}}
const SUB={fire:['fire_crater','fire_forge','fire_lava_sea','fire_ruins','fire_obsidian','fire_night'],wind:['wind_canyon','wind_village','wind_towers'],thunder:['thunder_city','thunder_plain','thunder_spires'],earth:['earth_chasm','earth_jungle','earth_coast']};
const NAME={fire_crater:'ปล่องลาวา',fire_forge:'โรงหลอม',fire_ruins:'ซากเมือง',fire_lava_sea:'ทะเลลาวา',fire_obsidian:'ป่าหินออบซิเดียน',fire_night:'ด้านมืด',wind_canyon:'หุบเขาลม',wind_village:'หมู่บ้านลม',wind_towers:'หอคอยลม',thunder_city:'เมืองสายฟ้า',thunder_plain:'ทุ่งฟ้าผ่า',thunder_spires:'ยอดสายฟ้า',earth_chasm:'เหวผืนดิน',earth_jungle:'ป่าดึกดำบรรพ์',earth_coast:'ชายฝั่ง'};
/* tint of space + horizon glow per planet */
const TINT={fire:{sky:'#120406',n1:'rgba(150,40,20,.32)',n2:'rgba(90,20,60,.28)',limb:[255,150,90]},wind:{sky:'#03100f',n1:'rgba(20,140,130,.3)',n2:'rgba(40,80,160,.28)',limb:[150,255,220]},thunder:{sky:'#080414',n1:'rgba(110,40,190,.32)',n2:'rgba(40,90,190,.28)',limb:[190,160,255]},earth:{sky:'#0c0a04',n1:'rgba(150,110,40,.3)',n2:'rgba(60,110,40,.26)',limb:[255,220,150]}};
let base='',K='fire',img={},sky=null,skyW=0,skyH=0,feather={},cur=null,zi=0;
/* camera state */
const C={t:0,off:0,alt:1,altTo:1,cyc:0,surge:0,bank:0,hr:null,kb:null,pf:0,props:[],nextProp:6,cam:null,lastCam:'',moonT:-1,lt:null,sayQ:[]};
function im(path){if(img[path])return img[path];const i=new Image();i.src=base+path;img[path]=i;return i}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
V.init=function(o){try{base=o.base||'../../art/';K=SUB[o.bgk]?o.bgk:'fire';const list=SUB[K].slice(),first=o.bgv&&list.includes(o.bgv)?o.bgv:list[0];zi=0;C.zones=[first].concat(list.filter(z=>z!==first));C.zones.forEach(z=>im('bg/fight/'+z+'.webp'));cur=C.zones[0];
 im('bg/'+K+'.webp');if(PSURF[K])im(PSURF[K]);if(K==='fire')['fx/vfx/glow.webp','fx/vfx/smoke.webp','fx/vfx/boom.webp'].forEach(im);['warp/rock_1','warp/rock_2','warp/rock_3','warp/lava_1','warp/lava_2','warp/junk_1','warp/junk_2'].forEach(p=>im(p+'.webp'));
 for(const p of PROPS)if(p.img)im(p.img);V.ready=true}catch(e){V.on=false}};
/* background props. art/space/* arrive from the Z-Image batch; until a file loads the prop is skipped */
/* disco ball station: tile glints twinkle + soft coloured reflection spots wheel around it (dots only, no rays) */
const DSP=[[255,120,200],[90,230,255],[255,215,110],[180,130,255]];
function discoFx(g,pw,ph,t,a){const r=Math.min(pw,ph)*.46;g.save();g.globalCompositeOperation='lighter';
 for(let i=0;i<14;i++){const an=i*2.39996+t*.35,rr=r*(1.25+.55*((i*.618)%1)),x=Math.cos(an)*rr,y=Math.sin(an)*rr*.8,c=DSP[i%4],sz=r*(.12+.08*((i*.37)%1)),al=a*.85*(.6+.4*Math.sin(t*2.3+i));
  const q=g.createRadialGradient(x,y,0,x,y,sz);q.addColorStop(0,`rgba(${c[0]},${c[1]},${c[2]},${al})`);q.addColorStop(1,`rgba(${c[0]},${c[1]},${c[2]},0)`);g.fillStyle=q;g.fillRect(x-sz,y-sz,sz*2,sz*2)}
 for(let i=0;i<7;i++){const ph2=(t*1.7+i*.83)%1.6;if(ph2>1)continue;const k=Math.sin(ph2*Math.PI),an=i*2.1+1,rr=r*(.25+.6*((i*.53)%1)),x=Math.cos(an)*rr,y=Math.sin(an)*rr*.9,L=r*.34*k,w=L*.14;
  for(const rot of [0,Math.PI/2]){g.save();g.translate(x,y);g.rotate(rot+.3);const q=g.createLinearGradient(-L,0,L,0);q.addColorStop(0,'rgba(255,240,220,0)');q.addColorStop(.5,`rgba(255,250,235,${a*.95*k})`);q.addColorStop(1,'rgba(255,240,220,0)');g.fillStyle=q;g.beginPath();g.moveTo(-L,0);g.lineTo(0,-w);g.lineTo(L,0);g.lineTo(0,w);g.closePath();g.fill();g.restore()}}
 g.restore()}
const PROPS=[
 {id:'wreck',ctx:'s',img:'space/p_wreck.webp',h:.34,sp:.5,rot:.15,a:.7,w:3},
 {id:'sat',ctx:'s',img:'space/p_satellite.webp',h:.2,sp:.8,rot:.4,a:.85,w:3},
 {id:'junk',ctx:'s',img:'warp/junk_1.webp',h:.14,sp:1.1,rot:.8,a:.85,w:2},
 {id:'saucer',ctx:'b',img:'space/p_saucer_cow.webp',h:.2,sp:1.6,rot:0,a:.9,w:1,bob:1},
 {id:'trike',ctx:'b',img:'space/p_tricycle.webp',h:.12,sp:.9,rot:0,a:.95,w:1,moon:1},
 {id:'car',ctx:'s',img:'space/p_car_dummy.webp',h:.17,sp:.7,rot:.25,a:.9,w:1},
 {id:'iron',ctx:'s',img:'space/p_iron_ship.webp',h:.34,sp:.35,rot:0,a:.75,w:1},
 {id:'disco',ctx:'s',img:'space/p_disco_station.webp',h:.3,sp:.3,rot:.05,a:.8,w:1,disco:1},
 {id:'fish',ctx:'g',img:'space/p_fishing_alien.webp',h:.18,sp:.6,rot:.1,a:.9,w:1},
 {id:'selfie',ctx:'s',img:'space/p_selfie_astronaut.webp',h:.15,sp:.7,rot:1.4,a:.9,w:1}];
/* TUM 21 Dec: the code-drawn fire surface (thin lava lines everywhere) read as spaghetti/cobweb, not a planet.
   Now a painted seamless texture seen straight down (dark basalt, glowing lava pools in patches, a few big fissures), tiled on the disc
   and turned with the orbit. Until it loads, the disc is plain dark rock (no lines). */
const PSURF={fire:'space/planet_fire.webp'};
/* TUM 21 Dec "ภูเขาไฟปะทุ เดือดๆ" + "VFX ลาวาปะทุเบาๆ จาก VFX ที่มี ไม่กวนสายตา": small eruptions on the visible surface, made from the
   fight's own VFX textures (art/fx/vfx: glow, smoke, boom sheet 5x3). A hot spot swells, embers arc up and fall back, a thin smoke puff
   rises; one in four is bigger with a small dimmed explosion. Kept quiet: at most 3 at once, far-layer size, dimmer than the fight,
   kept off the middle where No.37 flies, no rays. Off in lite mode. */
/* TUM 22 Dec "กระตุกจนเล่นไม่ได้": the surface was one createPattern() fill, scaled and rotated. Chrome on a Mac M1 Max drew that at 15-30 fps
   (120 fps without it). Same picture as plain tiles: one opaque baked tile (texture at .92 over the dark rock), only the tiles on screen,
   1 px overlap so no seam shows. g is already moved to the disc centre and rotated by rot. */
let STL=null;function surfTiles(g,pt,pr,rot,cx,cy,SW,SH){if(!STL||STL.i!==pt){const c=document.createElement('canvas');c.width=pt.naturalWidth;c.height=pt.naturalHeight;const x=c.getContext('2d');x.fillStyle='#1a1210';x.fillRect(0,0,c.width,c.height);x.globalAlpha=.92;x.drawImage(pt,0,0);STL={i:pt,c}}
 const w=pr*.28,h=w*pt.naturalHeight/pt.naturalWidth,co=Math.cos(-rot),si=Math.sin(-rot);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;const m=Math.max(SW,SH)*.05;/* the camera bank tilts the view a little */
 for(const [sx,sy] of[[-m,-m],[SW+m,-m],[-m,SH+m],[SW+m,SH+m]]){const dx=sx-cx,dy=sy-cy,x=dx*co-dy*si,y=dx*si+dy*co;x0=Math.min(x0,x);x1=Math.max(x1,x);y0=Math.min(y0,y);y1=Math.max(y1,y)}
 x0=Math.max(x0,-pr);x1=Math.min(x1,pr);y0=Math.max(y0,-pr);y1=Math.min(y1,pr);
 for(let j=Math.floor(y0/h);j*h<y1;j++)for(let i=Math.floor(x0/w);i*w<x1;i++){const ax=i*w,ay=j*h,nx=Math.max(ax,Math.min(0,ax+w)),ny=Math.max(ay,Math.min(0,ay+h));if(nx*nx+ny*ny>pr*pr)continue;g.drawImage(STL.c,ax,ay,w+1,h+1)}}
const TNT={};function tnt(path,c){const k=path+c;if(TNT[k])return TNT[k];const i=im(path);if(!ok(i))return null;const v=document.createElement('canvas');v.width=i.naturalWidth;v.height=i.naturalHeight;const x=v.getContext('2d');x.drawImage(i,0,0);x.globalCompositeOperation='source-atop';x.fillStyle=c;x.fillRect(0,0,v.width,v.height);return TNT[k]=v}
function erupt(g,dt,cx,pcy,pr,fw,fh,alt){const s=fh/800;C.ner=(C.ner==null?1:C.ner)-dt;if(!C.er)C.er=[];
 if(C.ner<=0&&C.er.length<3&&alt>.5){C.ner=R(1,2.4);const x=cx+(Math.random()<.5?-1:1)*R(.13,.48)*fw,dp=R(.04,.24)*fh,big=Math.random()<.25,n=big?10:6,ps=[];
  for(let i=0;i<n;i++)ps.push({vx:R(-45,45)*s,vy:-R(110,big?300:200)*s,r:R(5,big?11:8)*s,d:R(0,.2)});C.er.push({x,dp,t:0,T:big?2.6:1.9,big,ps})}
 const gl=tnt('fx/vfx/glow.webp','#ff8a2a'),gh=tnt('fx/vfx/glow.webp','#ffe0a0'),sk=tnt('fx/vfx/smoke.webp','#3a2a26'),bm=im('fx/vfx/boom.webp');
 for(let i=C.er.length-1;i>=0;i--){const e=C.er[i];e.t+=dt;const dx=e.x-cx;if(e.t>e.T||Math.abs(dx)>=pr){C.er.splice(i,1);continue}
  const y0=pcy-Math.sqrt(pr*pr-dx*dx)+e.dp,depth=1-e.dp/(fh*.3),a=alt*(.5+.4*depth),k=e.t/e.T,sw=Math.sin(Math.min(1,e.t/.35)*Math.PI*.5)*(1-sm(.55,1,k));
  if(sk){const u=sm(.1,1,k),z=(e.big?70:46)*s*(.6+u);g.globalAlpha=.28*a*Math.sin(Math.min(1,k*1.3)*Math.PI);g.drawImage(sk,e.x-z/2+u*10*s,y0-z*.75-u*40*s,z,z)}
  g.save();g.globalCompositeOperation='lighter';
  if(gl){const z=(e.big?110:70)*s*(.5+.6*sw);g.globalAlpha=.75*a*sw;g.drawImage(gl,e.x-z/2,y0-z/2,z,z);if(gh){const z2=z*.4;g.drawImage(gh,e.x-z2/2,y0-z2/2,z2,z2)}}
  if(e.big&&ok(bm)&&k<.55){const fwb=bm.naturalWidth/5,fhb=bm.naturalHeight/3,fi=Math.min(12,Math.floor(k/.55*13)),z=70*s;g.globalAlpha=.55*a*(1-sm(.35,.55,k));g.drawImage(bm,(fi%5)*fwb,Math.floor(fi/5)*fhb,fwb,fhb,e.x-z/2,y0-z*.8,z,z)}
  if(gl)for(const p of e.ps){const tt=e.t-p.d-.12;if(tt<=0)continue;const px=e.x+p.vx*tt,py=y0+p.vy*tt+240*s*tt*tt;if(py>y0+2)continue;const r=p.r*(1.3-.5*k);g.globalAlpha=a*.9*(1-sm(.6,1,k));g.drawImage(gl,px-r,py-r,r*2,r*2);if(gh)g.drawImage(gh,px-r*.35,py-r*.35,r*.7,r*.7)}
  g.restore()}
 g.globalAlpha=1}
function makeSky(w,h){const c=document.createElement('canvas');c.width=w;c.height=h*2;const x=c.getContext('2d'),T=TINT[K]||TINT.fire;x.fillStyle=T.sky;x.fillRect(0,0,w,h*2);
 for(let i=0;i<12;i++){const cx=Math.random()*w,cy=Math.random()*h*2,r=R(120,360);for(const dy of[-h*2,0,h*2]){const g=x.createRadialGradient(cx,cy+dy,0,cx,cy+dy,r);g.addColorStop(0,i%2?T.n1:T.n2);g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(cx-r,cy+dy-r,r*2,r*2)}}
 const n=w*h/1300;for(let i=0;i<n;i++){const a=Math.random();x.fillStyle=`rgba(255,${230+Math.random()*25|0},${210+Math.random()*45|0},${.25+a*.7})`;const s=a>.97?2.4:a>.85?1.6:1;x.fillRect(Math.random()*w,Math.random()*h*2,s,s)}return c}
/* painting with soft edges, cached per image + size: no hard box around the field */
function feathered(i,w,h,side){const key=i.src+'|'+w+'|'+h+'|'+side;if(feather[key])return feather[key];const c=document.createElement('canvas');c.width=Math.max(1,w|0);c.height=Math.max(1,h|0);const x=c.getContext('2d');
 const s=Math.max(w/i.naturalWidth,h/i.naturalHeight),dw=i.naturalWidth*s,dh=i.naturalHeight*s;x.drawImage(i,(w-dw)/2,(h-dh)/2,dw,dh);x.globalCompositeOperation='destination-in';
 if(side){const g=x.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.14,'#000');g.addColorStop(.86,'#000');g.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g;x.fillRect(0,0,w,h)}
 const gv=x.createLinearGradient(0,0,0,h);gv.addColorStop(0,'rgba(0,0,0,0)');gv.addColorStop(.1,'#000');gv.addColorStop(.9,'#000');gv.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gv;x.fillRect(0,0,w,h);
 const ks=Object.keys(feather);if(ks.length>6)delete feather[ks[0]];return feather[key]=c}
/* ---- events from the fight ---- */
V.perfect=function(x,y){if(!V.on)return;C.pf++;if(C.pf>=3){C.pf=0;V.knock(1)}};
V.hurt=function(){C.pf=0};
V.knock=function(power){if(!V.on||C.hr)return;C.surge=Math.max(C.surge,.9*(power||1));C.kb={t:0,d:.9,amp:.16*(power||1)};say(tx('PERFECT x3 กระเด็น!'),'#ffd466')};
/* TUM 24 Dec 2026: the home run into a moon is out of the fight (players did not see where the rock came from). Big hits only push the foe and rush the backdrop */
V.surge=function(){if(!V.on)return;C.surge=Math.max(C.surge,1.2);C.kb={t:0,d:1,amp:.13}};
/* old home run scene, no longer called */
V.homerun=function(){if(!V.on||C.hr)return;C.hr={t:0};C.kb=null;say(tx('BREAK! โฮมรัน!!'),'#ff9cf0')};
V.phase=function(){if(!V.on)return;nextZone(.2)};
function nextZone(delay){C.zoneAt=C.t+(delay||0)}
function say(s,c){C.sayQ.push({s,c,t:0})}
V.takeSay=function(){return C.sayQ.shift()};
/* offset for the foe (field units, only used while it is not lunging) */
V.foeOff=function(H){if(!V.on)return 0;if(C.kb){const k=C.kb.t/C.kb.d;return -Math.sin(Math.min(1,k*2.2)*Math.PI*.5)*(1-sm(.45,1,k))*H*C.kb.amp}
 if(C.hr){const t=C.hr.t;return -H*(.42*sm(0,.55,t)*(1-sm(1.55,2.3,t)))}return 0};
V.foeScale=function(){if(!V.on||!C.hr)return 1;const t=C.hr.t;return 1-.45*sm(0,.55,t)*(1-sm(1.55,2.3,t))};
V.busy=()=>V.on&&!!C.hr;
/* ---- per-frame ---- */
V.back=function(g,o){if(!V.on||!V.ready)return false;try{draw(g,o);return true}catch(e){V.err++;if(V.err>2)V.on=false;try{console.warn('VOY',e)}catch(_){}return false}};
function draw(g,o){const {SW,SH,fx,fy,fw,fh,T,wide}=o,LT=lite()||o.lite;let dt=C.lt==null?0:T-C.lt;C.lt=T;dt=cl(0,.1,dt);C.t+=dt;const t=C.t;
 /* altitude cycle: 13 s orbit, 1.2 s dive, 6 s low pass, 1.2 s climb */
 if(!C.hr){C.cyc+=dt;const cy=C.cyc%21.4;C.altTo=cy<13?1:cy<14.2?1-(cy-13)/1.2:cy<20.2?0:(cy-20.2)/1.2}
 {const cy=C.cyc%21.4,gn=cy>=13&&cy<20.2;if(gn!==C.gnd){C.gnd=gn;/* TUM 21 Dec: space things only in space, ground things only over the surface; a prop of the old place fades out */for(const p of C.props)if(p.d.ctx!=='b'&&p.d.ctx!==(gn?'g':'s'))p.life=Math.min(p.life,p.t+.7);if(gn&&!C.hr&&Math.random()<.6){spawnProp(o);C.nextProp=R(9,16)}}}
 C.alt+=(C.altTo-C.alt)*Math.min(1,dt*4);const alt=C.alt,low=1-alt;
 C.surge=Math.max(0,C.surge-dt*1.6);if(C.kb){C.kb.t+=dt;if(C.kb.t>C.kb.d)C.kb=null}
 let hrK=0;if(C.hr){C.hr.t+=dt;const h=C.hr.t;hrK=sm(0,.25,h)*(1-sm(1.3,1.9,h));if(h>1.6&&!C.hr.z){C.hr.z=1;nextZone(0)}if(h>1.2&&!C.hr.dp){C.hr.dp=1;say(tx('No.37: "...ดวงจันทร์บุบ"'),'#f5ecd8')}if(h>2.6)C.hr=null}
 if(C.zoneAt!=null&&t>=C.zoneAt){C.zoneAt=null;zi=(zi+1)%C.zones.length;cur=C.zones[zi];C.cyc=13.4;/* dive into the new place */say(tx('โซน: ')+(NAME[cur]?tx(NAME[cur]):cur),'#ffcf9a')}
 const v=.16+C.surge*1.1+hrK*2.2;C.off+=dt*(80+C.surge*900+hrK*2600);const off=C.off;
 C.bank+=((Math.sin(t*.35)*.025+(o.px||0)*-.03)-C.bank)*Math.min(1,dt*2);
 const w=Math.ceil(SW),h=Math.ceil(SH);if(!sky||skyW!==w||skyH!==h){sky=makeSky(w,h);skyW=w;skyH=h}
 const so=((off*.3)%(h*2)+h*2)%(h*2);g.drawImage(sky,0,so-h*2,w,h*2);g.drawImage(sky,0,so,w,h*2);
 const cx=fx+fw/2,bottom=fy+fh;g.save();g.translate(cx,fy+fh*.6);g.rotate(C.bank);g.translate(-cx,-(fy+fh*.6));
 /* lava moon (home run target) */
 let mx=0,my=0,ms=0;if(C.hr){const h2=C.hr.t;mx=fx+fw*cl(.2,.8,o.ex01==null?.5:o.ex01)-fw*.25*sm(.8,2.4,h2);my=fy+fh*Math.max(.1,(o.ey01==null?.3:o.ey01)-.42)-fh*.02;ms=fw*(.3+.06*sm(0,.6,h2));const m=im('warp/lava_2.webp');if(ok(m)){g.globalAlpha=1-sm(1.9,2.4,h2);const sh=h2>.55&&h2<.8?Math.sin(h2*90)*6:0;g.save();g.translate(mx+sh,my);g.rotate(h2*.15);g.drawImage(m,-ms/2,-ms/2,ms,ms);g.restore();g.globalAlpha=1}
  if(h2>.5&&h2<1.1){const k=1-(h2-.5)/.6,r=ms*.7*(1.3-k*.3),gr=g.createRadialGradient(mx,my,0,mx,my,r);gr.addColorStop(0,`rgba(255,240,200,${k})`);gr.addColorStop(.4,`rgba(255,150,70,${k*.6})`);gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(mx-r,my-r,r*2,r*2)}}
 /* planet: horizon low in the field when high, rises off the top as we dive */
 const pr=Math.max(fw,fh)*2.2,pb=bottom+pr-fh*.28,pcy=pb-low*(fh*1.45),pt=PSURF[K]?im(PSURF[K]):im('bg/'+K+'.webp'),tile=!!PSURF[K];
 if(alt>.02){g.save();g.beginPath();g.arc(cx,pcy,pr,0,7);g.clip();g.translate(cx,pcy);g.rotate(off*.00012);g.fillStyle='#1a1210';g.fillRect(-pr,-pr,pr*2,pr*2);if(ok(pt)){if(tile){surfTiles(g,pt,pr,off*.00012,cx,pcy,SW,SH)}else{const tw=pr*2.2,th=tw*pt.naturalHeight/pt.naturalWidth;g.globalAlpha=.85;for(let k=-1;k<=1;k++)g.drawImage(pt,-tw/2+k*tw,-pr,tw,th)}}g.globalAlpha=1;g.rotate(-off*.00012);
  const ng=g.createLinearGradient(-pr,0,pr,0);ng.addColorStop(0,'rgba(3,2,10,.7)');ng.addColorStop(.5,'rgba(3,2,10,.4)');ng.addColorStop(1,'rgba(3,2,10,.25)');g.fillStyle=ng;g.fillRect(-pr,-pr,pr*2,pr*2);g.restore();
  const L=(TINT[K]||TINT.fire).limb;for(let i=0;i<5;i++){g.strokeStyle=`rgba(${L[0]},${L[1]+i*12>255?255:L[1]+i*12},${L[2]},${(.2-i*.035)*alt})`;g.lineWidth=3+i*5;g.beginPath();g.arc(cx,pcy,pr+i*3,Math.PI*1.1,Math.PI*1.9);g.stroke()}}
 if(K==='fire'&&!LT)erupt(g,dt,cx,pcy,pr,fw,fh,alt);
 /* low pass: the place painting fades in over the field, sliding with the cruise */
 if(low>.01){const pi=im('bg/fight/'+cur+'.webp');if(ok(pi)){const pw=wide?fw*1.24:fw*1.06,ph=fh*1.12,c=feathered(pi,pw,ph,wide),drift=((off*.06)%(fh*.06));g.globalAlpha=low*.78;g.drawImage(c,cx-pw/2,fy+(fh-ph)/2+drift-fh*.03,pw,ph);g.globalAlpha=1}}
 /* props and cameos: one at a time on the far layer, never over the HUD wings' centre panels (they cross the field area) */
 C.nextProp-=dt;if(C.nextProp<=0&&!C.hr){spawnProp(o);C.nextProp=R(9,16)}
 for(let i=C.props.length-1;i>=0;i--){const p=C.props[i];p.t+=dt;p.x+=p.vx*dt*(1+C.surge*2+hrK*4);p.y+=p.vy*dt*(1+C.surge*2+hrK*4)+dt*(C.surge*300+hrK*900)*p.par;
  const pi=im(p.d.img);if(p.t>p.life||!ok(pi)){C.props.splice(i,1);continue}const ph=fh*p.d.h*p.s*.7,pw=ph*pi.naturalWidth/pi.naturalHeight,fade=Math.min(1,p.t*1.5,(p.life-p.t)*1.5);
  if(p.d.moon){const mr=ph*1.25,mg=g.createRadialGradient(p.mx,p.my,mr*.2,p.mx,p.my,mr*1.35);mg.addColorStop(0,`rgba(255,236,205,${.9*fade})`);mg.addColorStop(.72,`rgba(250,215,170,${.85*fade})`);mg.addColorStop(.74,`rgba(250,200,150,${.25*fade})`);mg.addColorStop(1,'rgba(250,200,150,0)');g.fillStyle=mg;g.fillRect(p.mx-mr*1.4,p.my-mr*1.4,mr*2.8,mr*2.8)}
  g.save();g.globalAlpha=p.d.a*fade*(p.d.moon?1:.72*(.6+.4*alt));/* far layer: smaller + dimmer than the fight */g.translate(p.x,p.y+(p.d.bob?Math.sin(p.t*3)*ph*.06:0));g.rotate(p.r0+p.t*p.vr);if(p.fl)g.scale(-1,1);g.drawImage(pi,-pw/2,-ph/2,pw,ph);if(p.d.disco)discoFx(g,pw,ph,p.t,fade);g.restore()}
 /* rocks drifting past at the field's sides */
 const rk=['warp/rock_1','warp/lava_1','warp/rock_3','warp/lava_2'],n=LT?4:8;for(let i=0;i<n;i++){const ri=im(rk[i%4]+'.webp');if(!ok(ri))continue;const sd=i%2?1:-1,seed=Math.sin(i*91.7)*43758.5,fr=seed-Math.floor(seed),x=cx+sd*fw*(.36+fr*.2),sz=fh*(.05+fr*.07),y=((fr*h*3+off*(.6+fr*.5)*(1+low))%(h*3))-h;g.globalAlpha=.85;g.save();g.translate(x,y);g.rotate(off*.002*(fr-.5));g.drawImage(ri,-sz/2,-sz/2,sz,sz);g.restore()}g.globalAlpha=1;
 g.restore();
 /* speed lines only near the screen edges and only when moving fast */
 const sp=Math.min(1.3,.25*v+C.surge+hrK);if(!LT&&sp>.12){for(let i=0;i<46;i++){const seed=Math.sin(i*12.9898+3)*43758.5,fr=seed-Math.floor(seed),f2=(fr*7.3)%1,x=fr*SW,edge=Math.min(1,Math.abs(x-cx)/(fw*.45)),L2=(80+f2*240)*sp,y=((f2*SH*1.4+t*sp*2400*(.6+fr))%(SH+L2))-L2,a=sp*(.15+.75*edge)*(.4+f2*.6);if(a<.04)continue;const gr=g.createLinearGradient(0,y,0,y+L2);gr.addColorStop(0,'rgba(255,255,255,0)');gr.addColorStop(.7,`rgba(255,225,190,${a.toFixed(3)})`);gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(x,y,1.5+f2*2,L2)}}
 /* the middle lane stays readable: soft dark oval over the field, darker wings so the HUD reads */
 const vg=g.createRadialGradient(cx,fy+fh*.5,fw*.1,cx,fy+fh*.5,Math.max(fw,fh)*.7);vg.addColorStop(0,'rgba(4,6,14,.22)');vg.addColorStop(1,'rgba(4,6,14,0)');g.fillStyle=vg;g.fillRect(fx,fy,fw,fh);
 if(wide)for(const s of[-1,1]){const x0=s<0?fx:fx+fw,gr=g.createLinearGradient(x0,0,x0+s*Math.min(300,fx),0);gr.addColorStop(0,'rgba(2,4,10,0)');gr.addColorStop(1,'rgba(2,4,10,.55)');g.fillStyle=gr;s<0?g.fillRect(0,0,fx,SH):g.fillRect(fx+fw,0,SW-fx-fw,SH)}
 V.state={alt,surge:C.surge,hr:!!C.hr,zone:cur,props:C.props.map(p=>p.d.id)}}
function spawnProp(o){const {SW,fx,fy,fw,fh}=o;const cx=C.gnd?'g':'s',av=PROPS.filter(p=>ok(img[p.img])&&p.id!==C.lastCam&&(p.ctx==='b'||p.ctx===cx));if(!av.length)return;let tot=0;for(const p of av)tot+=p.w;let r=Math.random()*tot,d=av[0];for(const p of av){r-=p.w;if(r<=0){d=p;break}}C.lastCam=d.id;
 const ltr=Math.random()<.5,fl=!ltr,y=fy+fh*R(.38,.58),life=C.gnd?R(5,6):R(7,10),x0=ltr?fx-fw*.25:fx+fw*1.25,x1=ltr?fx+fw*1.25:fx-fw*.25;
 const mxy=d.moon?{mx:fx+fw*R(.35,.65),my:y}:{};if(d.moon){/* the trike crosses the moon: slow, level path through its centre */}
 C.props.push({...mxy,d,t:0,life,x:x0,y,vx:(x1-x0)/life*d.sp*1.4,vy:R(-6,10),r0:R(-.2,.2)*d.rot,vr:R(-.12,.12)*d.rot,s:R(.85,1.15),fl,par:.15})}
V._test={C,spawnProp,PROPS,zone(i){zi=i%C.zones.length;cur=C.zones[zi]}};
})();
