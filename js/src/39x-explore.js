/* PLANET EXPLORE prototype (TUM 18 Dec 2026: "แบบที่ 2", thread "Make planet runs feel like a journey"; mockup /mnt/project-files/journey/explore/).
   The planet is one big painted map (art/maps/<id>.webp). No.37 flies around it freely; enemies stand at named places, touching one starts the
   fight in that place's scene, and you come back to the same spot after the reward. O₂ drains with time spent exploring (not per step).
   Things on the map: fights, 2 elites (one guards the boss weak point), a time gate fight, a crew cell, 2 rest camps, 2 supply chests,
   O₂ bubbles, 2 rift shortcuts (the 17 Dec flight minigame, one use each) and the boss fortress (open any time).
   Weak point: break the fortress crystal (after beating its guard) = the boss fight runs without its beam attack (?weak=beam in the frame).
   ?ex=0 = old journey map. ?exo=N = seconds per 1 O₂ (default 1.5). Only on planets with an EXW entry (Ignis for now). */
const EX_Q=JR_Q;
const EXW={ignis:{img:'art/maps/ignis.webp',w:1080,h:1935,start:[540,1830],boss:[540,430],core:[930,820],guard:[800,960],
 rifts:[{p:[125,860],to:[640,620]},{p:[150,1470],to:[840,720]}],
 /* walkable spots on the painting (rock plates, not lava) */
 spots:[[300,1560],[560,1560],[820,1600],[230,1760],[760,1760],[300,1330],[560,1320],[800,1380],[420,1180],[300,1050],[570,1000],[760,1120],[680,880],[380,720],[820,600],[230,640]],
 bubs:[[440,1690],[660,1660],[540,1420],[380,1440],[700,1250],[500,1100],[620,1100],[400,900],[300,860],[860,1000],[480,560],[700,520],[930,1240],[200,1250]]}};
const EX_SP=320,EX_R=330/* fog reveal radius */,EX_TOUCH=78,EX_NEAR=250,EX_FC=30/* fog cell px */;
const exOn=run=>!!(run&&run.ex&&EXW[PLANETS[run.pi].id]);
const exO2s=()=>{const v=+EX_Q.get('exo');return v>=.3&&v<=10?v:1.5};
function exGen(run){const W=EXW[PLANETS[run.pi].id],G=run.G||[],r=R((S.seed||7)+101,17),nodes=G.slice(0,-1).flat();
 const by=t=>shuffle(r,nodes.filter(n=>n.t===t)),L=jrPlanet(run.pi)||JR_PL.ignis,fill=(t,k)=>{const a=by(t);while(a.length<k){const p=pick(r,L[t]||L.fight);a.push({t,nm:p[0],bg:p[1]})}return a.slice(0,k)};
 const spots=shuffle(r,W.spots.slice()),O=[];let id=0;const put=(n,p)=>O.push({id:id++,t:n.t,nm:n.nm,bg:n.bg,face:n.face,x:p[0],y:p[1],done:0});
 const fights=fill('fight',6),el=fill('elite',2),gate=fill('gate',1),crew=by('crew').slice(0,1),rest=fill('rest',2);
 /* order: low spots get fights first so the start area is never empty */
 spots.sort((a,b)=>b[1]-a[1]);const low=spots.slice(0,6),hi=spots.slice(6);
 shuffle(r,low);fights.slice(0,3).forEach((n,i)=>put(n,low[i]));put(rest[0],low[3]);
 const rest2=[...low.slice(4),...hi];shuffle(r,rest2);let q=0;
 fights.slice(3).forEach(n=>put(n,rest2[q++]));put(el[0],rest2[q++]);gate.forEach(n=>put(n,rest2[q++]));crew.forEach(n=>put(n,rest2[q++]));put(rest[1],rest2[q++]);
 for(let k=0;k<2&&q<rest2.length;k++)O.push({id:id++,t:'chest',nm:'หีบเสบียง',x:rest2[q][0],y:rest2[q++][1],done:0});
 O.push({id:id++,t:'elite',nm:'ผู้เฝ้าผลึก',bg:'fire_ruins',guard:1,x:W.guard[0],y:W.guard[1],done:0});
 O.push({id:id++,t:'core',nm:'ผลึกพลังป้อม',x:W.core[0],y:W.core[1],done:0});
 W.rifts.forEach((f,i)=>O.push({id:id++,t:'rift',nm:'ทางลัด',x:f.p[0],y:f.p[1],to:f.to,done:0}));
 O.push({id:id++,t:'boss',nm:'ป้อมสการ์เล็ต',x:W.boss[0],y:W.boss[1],done:0});
 /* the enemy drawn on the map is the enemy you fight (opt.mob) */
 {const mp=shuffle(r,plMobs(run).slice()),ep=shuffle(r,ELITES.slice());let mi=0,ei=0;for(const o of O){const m=o.t==='elite'?ep[ei++%ep.length]:['fight','gate'].includes(o.t)?mp[mi++%mp.length]:null;if(m){o.mid=m.id;o.img=foeSrc(m)}}}
 W.bubs.forEach(b=>O.push({id:id++,t:'bub',x:b[0]+(r()-.5)*60,y:b[1]+(r()-.5)*60,done:0}));
 const fw=Math.ceil(W.w/EX_FC),fh=Math.ceil(W.h/EX_FC);
 run.ex={o:O,p:W.start.slice(),fog:'0'.repeat(fw*fh),fw,fh,n:0,weak:0,t:0,dmg:0};exReveal(run.ex)}
{const c0=campStart;campStart=function(pi,o){const out=c0.apply(this,arguments),run=S.run,pl=PLANETS[pi];
 if(run&&run.pi===pi&&!run.train&&HOARD&&!window.__auto&&EX_Q.get('ex')!=='0'&&pl&&EXW[pl.id]){run.jr=0;try{exGen(run)}catch(e){console.error(e);run.ex=null}}return out}}
const EXI={fight:['⚔','ต่อสู้'],elite:['☠','หัวหน้า'],gate:['⏱','ประตูเวลา'],crew:['?','ห้องขังลูกเรือ'],rest:['✚','ค่ายพัก'],chest:['🎁','หีบเสบียง'],rift:['⇪','ทางลัด'],core:['✦','จุดอ่อนบอส'],boss:['☠','บอส']};
function exReveal(x){const fw=x.fw,f=x.fog.split(''),cx=x.p[0]/EX_FC,cy=x.p[1]/EX_FC,rr=EX_R/EX_FC;let ch=0;
 for(let j=Math.max(0,Math.floor(cy-rr));j<=Math.min(x.fh-1,Math.ceil(cy+rr));j++)for(let i=Math.max(0,Math.floor(cx-rr));i<=Math.min(fw-1,Math.ceil(cx+rr));i++){if(f[j*fw+i]==='0'&&Math.hypot(i+.5-cx,j+.5-cy)<=rr){f[j*fw+i]='1';ch=1}}
 if(ch){x.fog=f.join('');x.fogv=(x.fogv||0)+1}return ch}
const exSeen=(x,o)=>{const i=Math.floor(o.x/EX_FC),j=Math.floor(o.y/EX_FC);return x.fog[Math.max(0,Math.min(x.fh-1,j))*x.fw+Math.max(0,Math.min(x.fw-1,i))]==='1'};
const exMob=o=>o.mid?(o.t==='elite'?ELITES:plMobs(S.run)).find(m=>m.id===o.mid):null;
const exImg=o=>o.t==='boss'?'art/heroes/scarlet_full.webp':o.t==='crew'?(o.face&&heroImg(o.face)||''):o.img||'art/foes/hornet.webp';
function exObjHtml(x,o){if(o.t==='bub')return`<i class="ex-o ex-bub${o.done?' gone':''}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px">O₂</i>`;
 const ic=EXI[o.t]||EXI.fight,foe=['fight','elite','gate'].includes(o.t),cls=`ex-o ex-${o.t}${o.guard?' guard':''}${o.done?' done':''}`;
 const lab=`<b class="ex-tg"><i>${ic[0]}</i>${E(TX(o.t==='core'&&x.weak?'ผลึกแตกแล้ว':o.nm||ic[1]))}</b>`;
 if(foe)return`<div class="${cls}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px"><span class="ring"></span><img src="${exImg(o)}" alt="">${lab}</div>`;
 if(o.t==='boss')return`<div class="${cls}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px"><span class="bico">⬢</span>${lab}<small>${TX('บอส · เข้าได้ทุกเมื่อ')}</small></div>`;
 return`<div class="${cls}" data-o="${o.id}" style="left:${o.x}px;top:${o.y}px"><span class="ico">${o.t==='core'&&x.weak?'✕':ic[0]}</span>${lab}</div>`}
const exPips=(hp,mx)=>`<span class="ex-pips">${Array.from({length:mx},(_,i)=>`<i class="${i<hp?'on':''}"></i>`).join('')}</span>`;
function exCrew(){try{return hTeam().map(id=>{const s=heroImg(id);return s?`<img src="${s}" alt="">`:''}).join('')}catch(e){return''}}
function exGoals(x){const rl=x.o.filter(o=>o.t==='rift'&&!o.done).length;return`<div class="ex-goal ex-ink"><div>☠ <span>${TX('ไปป้อม')}<em>${TX('สการ์เล็ต')}</em> ${TX('(เข้าได้ทุกเมื่อ)')}</span></div><div>✦ <span>${x.weak?`<em>${TX('ผลึกพลังป้อม แตกแล้ว ✓')}</em>`:`${TX('ทำลาย')}<em>${TX('ผลึกพลังป้อม')}</em> = ${TX('บอสยิงลำแสงไม่ได้')}`}</span></div><div>⇪ <span>${TX('ทางลัดบินข้าม เหลือ')} <em>${rl}</em> ${TX('ครั้ง')}</span></div></div>`}
function exView(){const run=S.run,x=run.ex,pl=PLANETS[run.pi],W=EXW[pl.id];hpPipFix(run);
 const st=`<div class="ex-stat ex-ink"><div class="ex-o2l"><b>🫧 O₂ <span class="ex-o2">${Math.round(run.o2)}</span></b><small>${TX('ลด 1 ทุก')} ${exO2s()} ${TX('วิ')}</small></div><div class="ex-bar"><i class="ex-o2b" style="width:${Math.min(100,run.o2/(run.o2max||100)*100)}%"></i></div>
  <div class="ex-hpr">HP <span class="ex-hpn">${run.hp}/${run.max}</span> ${exPips(run.hp,run.max)}</div><div class="ex-pur"><span class="n">${(run.chips||[]).length}</span><b>Power Up</b><span class="ex-crew">${exCrew()}</span></div></div>`;
 const keys=`<div class="ex-keys"><span><kbd>WASD</kbd>${TX('บิน')}</span><span><kbd>${TX('คลิกค้าง')}</kbd>${TX('บินตามเมาส์')}</span><span><kbd>SPACE</kbd>${TX('พุ่ง / เข้า')}</span></div>`;
 const mini=`<div class="ex-mini" style="background-image:url(${W.img})"><canvas class="ex-mfog"></canvas>${x.o.filter(o=>['boss','core','rift','fight','elite','gate','crew','rest','chest'].includes(o.t)).map(o=>`<i class="ex-md t-${o.t}${o.done?' done':''}" data-o="${o.id}" style="left:${o.x/W.w*100}%;top:${o.y/W.h*100}%"></i>`).join('')}<i class="ex-md me"></i></div>`;
 return`<div class="exv" id="exv"><aside class="ex-wing l"><div class="ex-pl">${ELEM[pl.el].i} ${E(TX(pl.n))}<small>${TX('บินสำรวจ · หาทางไปป้อม')}</small></div>${st}<div class="ex-h">${TX('เป้าหมาย')}</div>${exGoals(x)}<div class="ex-novaw"></div></aside>
 <div class="ex-field" id="exf"><div class="ex-world" id="exw" style="width:${W.w}px;height:${W.h}px;background-image:url(${W.img})">${x.o.map(o=>exObjHtml(x,o)).join('')}<div class="ex-me" id="exme"><span class="trail"></span><img src="art/heroes/c37_top/fl0.webp" alt=""></div><canvas class="ex-fog" id="exfog"></canvas></div>
  <div class="ex-ptop ex-ink"><div class="ex-pl">${ELEM[pl.el].i} ${E(TX(pl.n))}</div><div class="ex-po2">🫧 <span class="ex-o2">${Math.round(run.o2)}</span><div class="ex-bar"><i class="ex-o2b" style="width:${Math.min(100,run.o2/(run.o2max||100)*100)}%"></i></div></div><button class="ex-pq" data-a="cquit">⏏</button>
   <div class="ex-phb">HP <span class="ex-hpn">${run.hp}/${run.max}</span> ${exPips(run.hp,run.max)}<span class="pu">⚡${(run.chips||[]).length}</span><span class="cr">${exCrew()}</span></div></div>
  <div class="ex-stick" id="exstick"><i></i><span>${TX('ลากนิ้วเพื่อบิน')}</span></div><div class="ex-pnova"></div><div class="ex-psheet" id="exps"></div></div>
 <aside class="ex-wing r"><div class="ex-near" id="exnear"></div><div class="ex-h">${TX('แผนที่')}</div>${mini}${keys}<button class="ex-quit" data-a="cquit">⏏ ${TX('ยอมแพ้ภารกิจ (นับเป็นการตาย)')}</button></aside></div>`}
/* ---------------- live loop ---------------- */
const EXK={};let EXP=null/* pointer steer */,EXL=0,EXD={t:0,cd:0},EXBUSY=0,EXNV='',EXNEAR=-1,EXST={};
function exNova(x,run){const t=o2Tier(run),nb=x.o.find(o=>o.t==='bub'&&!o.done&&Math.hypot(o.x-x.p[0],o.y-x.p[1])<420);
 if(t==='empty')return['panic','O₂ หมดแล้ว! เลือดลดเรื่อยๆ รีบหาค่ายพักหรือฟองค่ะ'];if(t==='low'||t==='crit')return['worried','O₂ เหลือน้อย! หาฟองฟ้าหรือค่ายพัก ✚ นะคะ'];
 if(EXNEAR>=0){const o=x.o[EXNEAR];if(o.t==='boss')return[x.weak?'scheming':'thinking',x.weak?'ผลึกแตกแล้ว สการ์เล็ตยิงลำแสงไม่ได้! ลุยเลยค่ะ':'บอสอยู่ข้างใน... ทำลายผลึกก่อนก็ได้นะคะ'];if(o.t==='core')return['thinking',x.o.find(q=>q.guard&&!q.done)?'ผลึกมีผู้เฝ้าอยู่ ชนะมันก่อนค่ะ':'แตะผลึกเลยค่ะ!'];if(o.t==='rift')return['happy','รอยแยก! บินลัดข้ามไปข้างหน้าได้ค่ะ'];if(o.t==='elite')return['worried','หัวหน้าแรงกว่าปกตินะคะ เตรียมตัวดีๆ'];if(['fight','gate'].includes(o.t))return['thinking','ชนเข้าไปเลยค่ะ! สู้ในสถานที่นั้นเลย']}
 if(nb)return['happy','ฟอง O₂ ลอยอยู่ใกล้ๆ เก็บก่อนค่ะ!'];if(!x.n)return['friendly','ลงจอดแล้วค่ะ! บินสำรวจได้เลย ศัตรูยืนเฝ้าตามสถานที่'];return['friendly','O₂ ลดตามเวลานะคะ วางแผนเส้นทางดีๆ']}
function exNearHtml(x,o,ph){if(!o)return'';const ic=EXI[o.t]||EXI.fight,img=['fight','elite','gate'].includes(o.t)?exImg(o):o.t==='boss'?'art/heroes/scarlet_full.webp':'';
 const what={fight:'ชนเพื่อเข้าไฟต์ · ชนะ = เลือก Power Up',elite:'หัวหน้า แรงกว่าปกติ · ชนเพื่อเข้าไฟต์',gate:'สู้ให้ทันเวลา ได้ O₂ เพิ่ม',crew:'ช่วยลูกเรือที่ถูกควบคุม',rest:'พักหายใจ · O₂ +15 แล้วเลือกฟื้นตัว',chest:'เปิดหีบ: O₂ +10 · HP +1',rift:'บินลัดข้ามดาว 15-20 วิ (มินิเกมบิน)',core:x.weak?'แตกแล้ว':x.o.find(q=>q.guard&&!q.done)?'ต้องชนะผู้เฝ้าผลึกก่อน':'แตะเพื่อทำลาย = บอสยิงลำแสงไม่ได้',boss:'ไฟต์บอส · ไปเมื่อพร้อม'}[o.t]||'';
 const btn=['boss','rift','rest','crew'].includes(o.t)?`<button class="ex-gobtn" data-a="exgo" data-o="${o.id}">${o.t==='boss'?'☠ '+TX('สู้บอส'):o.t==='rift'?'⇪ '+TX('บินลัด'):o.t==='rest'?'✚ '+TX('พัก'):'★ '+TX('ช่วย')}${ph?'':'<kbd>SPACE</kbd>'}</button>`:'';
 if(ph)return`<div class="ex-ps ex-ink">${img?`<img src="${img}" alt="">`:`<span class="pi">${ic[0]}</span>`}<div><b>${ic[0]} ${E(TX(o.nm||ic[1]))}</b><small>${TX(what)}</small></div>${btn}</div>`;
 return`<div class="ex-h">${TX('ข้างหน้า')}</div><div class="ex-card ex-ink t-${o.t}">${img?`<div class="top"><img src="${img}" alt=""><div><span class="tag">${ic[0]} ${TX(ic[1])}</span><b>${E(TX(o.nm||ic[1]))}</b></div></div>`:`<div class="top"><span class="pi">${ic[0]}</span><div><span class="tag">${TX(ic[1])}</span><b>${E(TX(o.nm||ic[1]))}</b></div></div>`}${o.bg?`<div class="scene" style="background-image:url(${jrImg(o.bg)})"></div>`:''}<small>${TX(what)}</small>${btn}</div>`}
function exFrame(now){requestAnimationFrame(exFrame);const v=document.getElementById('exv'),run=S.run;if(!v||!run||!exOn(run)||S.screen!=='cmap'){EXL=now;return}
 const x=run.ex,W=EXW[PLANETS[run.pi].id],F=document.getElementById('exf'),wd=document.getElementById('exw'),me=document.getElementById('exme');if(!F||!wd||!me)return;
 if(EXST.root!==v){EXST.root=v;EXNEAR=-2;EXNV='';EXST.o2=null;EXST.fv=-1}
 let dt=Math.max(0,Math.min(.05,(now-(EXL||now))/1000));EXL=now;const busy=EXBUSY||JF||S.paused||document.hidden||document.getElementById('jrfly');if(busy)dt=0;
 /* move */let mx=(EXK.r?1:0)-(EXK.l?1:0),my=(EXK.d?1:0)-(EXK.u?1:0);const ph=innerWidth<innerHeight*1.05,sc=ph?.62:F.clientWidth/W.w;
 if(EXP&&!mx&&!my){if(EXP.stick){mx=EXP.dx;my=EXP.dy}else{const r=F.getBoundingClientRect(),tx=(EXP.cx-r.left+EXST.cx)/sc,ty=(EXP.cy-r.top+EXST.cy)/sc,dx=tx-x.p[0],dy=ty-x.p[1],d=Math.hypot(dx,dy);if(d>12){mx=dx/d;my=dy/d}}}
 const ml=Math.hypot(mx,my);if(ml>1){mx/=ml;my/=ml}EXD.cd-=dt;EXD.t-=dt;const spd=EX_SP*(EXD.t>0?2.6:1);
 if(ml>.05){x.p[0]=Math.max(40,Math.min(W.w-40,x.p[0]+mx*spd*dt));x.p[1]=Math.max(60,Math.min(W.h-40,x.p[1]+my*spd*dt));EXST.ang=Math.atan2(mx,-my)}
 /* O₂ drain by time */if(dt>0){x.t+=dt;const a=Math.floor(x.t/exO2s());if(a>(x.ta||0)){x.ta=a;if(run.o2>0){run.o2=Math.max(0,run.o2-1);if(run.o2===0)SFX.deny&&SFX.deny()}else{x.dmg=(x.dmg||0)+exO2s();if(x.dmg>=4){x.dmg=0;run.hp--;try{JRS.hit()}catch(e){}if(run.hp<=0){run.hp=0;EXBUSY=1;S.done=false;campFinish(false);return}}}}}
 if(dt>0&&exReveal(x))EXST.fv=-1;
 /* touch / near */let near=-1,nd=9e9;for(const o of x.o){if(o.done)continue;const d=Math.hypot(o.x-x.p[0],o.y-x.p[1]);
  if(o.t==='bub'){if(d<60){o.done=1;run.o2=Math.min(run.o2max||100,run.o2+5);try{JRS.pop()}catch(e){}const el=wd.querySelector(`[data-o="${o.id}"]`);if(el)el.classList.add('gone');exPop(wd,o.x,o.y,'O₂ +5','#8ff0ff')}continue}
  if(d<nd){nd=d;near=o.id}if(dt>0&&d<EX_TOUCH&&['fight','elite','gate'].includes(o.t))return exEnter(o)
  if(dt>0&&d<EX_TOUCH&&o.t==='chest'){o.done=1;run.o2=Math.min(run.o2max||100,run.o2+10);run.hp=Math.min(run.max,run.hp+1);try{SFX.heal()}catch(e){}exPop(wd,o.x,o.y,'O₂ +10 · HP +1','#4dff9a');const el=wd.querySelector(`[data-o="${o.id}"]`);if(el)el.classList.add('done');
   const md=v.querySelector(`.ex-md[data-o="${o.id}"]`);if(md)md.classList.add('done')}
  if(dt>0&&d<EX_TOUCH&&o.t==='core'&&!x.weak&&!x.o.some(q=>q.guard&&!q.done)){exBreak(o);return}}
 if(nd>EX_NEAR)near=-1;if(near!==EXNEAR||EXST.nw!==x.weak){EXNEAR=near;EXST.nw=x.weak;const o=near>=0?x.o[near]:null,n=document.getElementById('exnear'),ps=document.getElementById('exps');if(n)n.innerHTML=exNearHtml(x,o,0);if(ps){ps.innerHTML=exNearHtml(x,o,1);ps.classList.toggle('on',!!o)}v.classList.toggle('near',!!o)}
 /* camera */const fw=F.clientWidth,fh=F.clientHeight;let cx=x.p[0]*sc-fw/2,cy=x.p[1]*sc-fh*(ph?.5:.56);cx=Math.max(Math.min(0,(W.w*sc-fw)/2),Math.min(W.w*sc-fw,cx));cy=Math.max(0,Math.min(W.h*sc-fh,cy));if(W.w*sc<=fw)cx=(W.w*sc-fw)/2;
 EXST.cx=cx;EXST.cy=cy;wd.style.transform=`translate(${-cx}px,${-cy}px) scale(${sc})`;me.style.left=x.p[0]+'px';me.style.top=x.p[1]+'px';me.style.setProperty('--a',(EXST.ang||0)+'rad');me.classList.toggle('mv',ml>.05);me.classList.toggle('dash',EXD.t>0);
 /* HUD */if(EXST.o2!==run.o2||EXST.hp!==run.hp){EXST.o2=run.o2;EXST.hp=run.hp;const t=o2Tier(run);v.querySelectorAll('.ex-o2').forEach(n=>n.textContent=Math.round(run.o2));v.querySelectorAll('.ex-o2b').forEach(n=>n.style.width=Math.min(100,run.o2/(run.o2max||100)*100)+'%');v.dataset.o2=t;
  v.querySelectorAll('.ex-hpn').forEach(n=>n.textContent=`${run.hp}/${run.max}`);v.querySelectorAll('.ex-pips').forEach(n=>n.outerHTML=exPips(run.hp,run.max))}
 const nv=exNova(x,run),key=nv.join('|');if(key!==EXNV){EXNV=key;const h=`<div class="ex-nova"><img src="art/nova/${nv[0]}.webp" alt=""><p>${E(TX(nv[1]))}</p></div>`;v.querySelectorAll('.ex-novaw,.ex-pnova').forEach(n=>n.innerHTML=h)}
 const mm=v.querySelector('.ex-md.me');if(mm){mm.style.left=x.p[0]/W.w*100+'%';mm.style.top=x.p[1]/W.h*100+'%'}
 if(EXST.fv!==x.fogv||EXST.fel!==wd){EXST.fv=x.fogv;EXST.fel=wd;exFog(x,document.getElementById('exfog'),v.querySelector('.ex-mfog'));v.querySelectorAll('.ex-o').forEach(el=>{const o=x.o[+el.dataset.o];if(o)el.classList.toggle('fog',!exSeen(x,o))});v.querySelectorAll('.ex-md[data-o]').forEach(el=>{const o=x.o[+el.dataset.o];if(o)el.classList.toggle('fog',!exSeen(x,o)&&o.t!=='boss')})}}
function exFog(x,c,m){for(const cv of [c,m]){if(!cv)continue;if(cv.width!==x.fw){cv.width=x.fw;cv.height=x.fh}const g=cv.getContext('2d');g.clearRect(0,0,x.fw,x.fh);g.fillStyle=cv===m?'rgba(8,3,8,.82)':'rgba(10,4,10,.86)';for(let j=0;j<x.fh;j++)for(let i=0;i<x.fw;i++)if(x.fog[j*x.fw+i]!=='1')g.fillRect(i,j,1,1)}}
function exPop(wd,x,y,t,c){const d=document.createElement('b');d.className='ex-pop';d.style.cssText=`left:${x}px;top:${y}px;color:${c}`;d.textContent=t;wd.appendChild(d);setTimeout(()=>d.remove(),1100)}
function exBreak(o){const run=S.run,x=run.ex;o.done=1;x.weak=1;try{SFX.brk?SFX.brk():JRS.warp()}catch(e){}try{bigText(TX('ผลึกแตก! ✦'),'gold',TX('สการ์เล็ตยิงลำแสงไม่ได้ในไฟต์บอส'))}catch(e){}render()}
/* touch an enemy / press a button: start the room the old enterNode would have built, in this place's scene */
function exEnter(o){const run=S.run,x=run.ex,pl=PLANETS[run.pi];if(EXBUSY)return;EXBUSY=1;EXP=null;for(const k in EXK)EXK[k]=0;
 if(o.t==='rift'){o.done=1;const opts=[{n:{t:'rift',bg:'fire_crater',nm:'ทางลัด'}}];
  jrFly(null,{opts,dur:15+Math.round(Math.random()*5),done:(g,st)=>{x.p=o.to.slice();exReveal(x);EXBUSY=0;S.msg=null;render();try{bigText('⇪ '+TX('บินลัดสำเร็จ!'),'gold',`O₂ +${(st.o2|0)+(st.hits?0:4)}`)}catch(e){}}});return}
 o.done=1;x.n++;run.room=Math.min(9,x.n-1);S.msg=null;S.rescued=null;S.armDrop=null;run.jbg=o.bg||null;run.exl=o.id;try{JRS.warp()}catch(e){}
 const mob=exMob(o)||undefined;setTimeout(()=>{EXBUSY=0;if(o.t==='fight')enterRoom('fight',{mob});else if(o.t==='elite')enterRoom('elite',{mob});else if(o.t==='gate')enterRoom('fight',{lim:35,gate:1,mob});
  else if(o.t==='crew')enterRoom('ghost',{face:o.face,name:TX('ลูกเรือถูกควบคุม · ')+CARDS[o.face].n,crew:1});
  else if(o.t==='rest'){run.o2=Math.min(run.o2max||100,run.o2+15);enterRoom('rest')}
  else if(o.t==='boss'){run.room=9;enterRoom('boss',{face:pl.boss,name:TX(pl.bn),pre:pl.pre})}},o.t==='rest'?0:280)}
/* boss frame: weak point broken = no beam */
{const h0=hFrame;hFrame=function(q,done){try{const run=S.run;if(run&&run.ex&&run.ex.weak&&S.f&&S.f.type==='boss')q.set('weak','beam')}catch(e){}return h0.apply(this,arguments)}}
/* actions + input */
{const a0=act;act=function(a,b){if(a==='exgo'&&S.run&&exOn(S.run)){const o=S.run.ex.o[+b.o];if(o&&!o.done)exEnter(o);return}return a0.apply(this,arguments)}}
if(typeof document!=='undefined'&&document.addEventListener){
 const KM={ArrowLeft:'l',ArrowRight:'r',ArrowUp:'u',ArrowDown:'d',KeyA:'l',KeyD:'r',KeyW:'u',KeyS:'d'};
 const live=()=>S.screen==='cmap'&&S.run&&exOn(S.run)&&!!document.getElementById('exv')&&!JF;
 addEventListener('keydown',e=>{if(!live())return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;const k=KM[e.code];if(k){EXK[k]=1;e.preventDefault();return}
  if(e.code==='Space'&&!e.repeat){e.preventDefault();const x=S.run.ex,o=EXNEAR>=0?x.o[EXNEAR]:null;if(o&&!o.done&&['boss','rift','rest','crew'].includes(o.t))return exEnter(o);if(EXD.cd<=0){EXD.t=.25;EXD.cd=.9;try{JRS.dash()}catch(e){}}}});
 addEventListener('keyup',e=>{const k=KM[e.code];if(k)EXK[k]=0});addEventListener('blur',()=>{for(const k in EXK)EXK[k]=0;EXP=null});
 document.addEventListener('pointerdown',e=>{if(!live())return;const f=document.getElementById('exf');if(!f||!f.contains(e.target)||e.target.closest('button,.ex-ps,.ex-ptop'))return;
  const ph=innerWidth<innerHeight*1.05||e.pointerType==='touch';EXP={id:e.pointerId,stick:ph,sx:e.clientX,sy:e.clientY,cx:e.clientX,cy:e.clientY,dx:0,dy:0};const s=document.getElementById('exstick');if(s&&ph){s.classList.add('on');s.style.left=(e.clientX-48)+'px';s.style.top=(e.clientY-48)+'px'}});
 document.addEventListener('pointermove',e=>{if(!EXP||e.pointerId!==EXP.id)return;EXP.cx=e.clientX;EXP.cy=e.clientY;if(EXP.stick){const dx=e.clientX-EXP.sx,dy=e.clientY-EXP.sy,d=Math.hypot(dx,dy);EXP.dx=d>8?dx/Math.max(d,44):0;EXP.dy=d>8?dy/Math.max(d,44):0;const k=document.querySelector('#exstick i');if(k){const m=Math.min(30,d);k.style.transform=`translate(${d?dx/d*m:0}px,${d?dy/d*m:0}px)`}}});
 const up=e=>{if(!EXP||e.pointerId!==EXP.id)return;EXP=null;const s=document.getElementById('exstick');if(s){s.classList.remove('on');s.style.left='';s.style.top='';const k=s.querySelector('i');if(k)k.style.transform=''}};
 document.addEventListener('pointerup',up);document.addEventListener('pointercancel',up);requestAnimationFrame(exFrame)}
