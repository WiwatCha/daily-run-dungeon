/* PLANET JOURNEY prototype (TUM 17 Dec 2026, thread "Make planet runs feel like a journey"; mockup /mnt/project-files/journey/).
   The run should feel like travelling across the planet, not "fight, next, fight". On planets listed in JR_PL (Star Hoard only, not Trial/training zones):
   - Star map: every node is a named place (JR_PL names) with its own fight scene. Event nodes are cut (they were a one-way O₂ pump in Star Hoard);
     O₂ now comes from flying well. Floors: 10 (TUM 17 Dec), ?fl=8 to try a shorter run.
   - "🚀 ออกเดินทาง" (SPACE, or tap a lit node) = an 8 s flight (?jrd=seconds): steer No.37 (← → / A D / mouse / drag), SPACE = dash,
     dodge lava rocks (HP −1, never below 1), catch O₂ bubbles (+2 each, no hit = +4 more), then fly into one of the rift gates
     = the next places you can reach. Gate label says only what waits there (TUM 17 Dec: no reward text).
   - Arrival card (place name + the enemy, large) for ~2 s, then the fight starts on that place's scene.
   - ?jr=0 turns all of it off (old node map). window.__auto (playtest bot) never flies. 2-Sec Retry (campQuick) skips the first flight. */
const JR_Q=(()=>{try{return new URLSearchParams(location.search)}catch(e){return new URLSearchParams('')}})();
const JR_PL={ignis:{bg0:'fire_crater',
  fight:[['ทุ่งเถ้าถ่าน','fire_crater'],['สะพานลาวา','fire_crater'],['ปากปล่องลาวา','fire_crater'],['โรงหลอมร้าง','fire_forge'],['เหมืองร้าง','fire_forge'],['ถ้ำผลึกไฟ','fire_ruins'],['หุบควัน','fire_crater'],['ลานหินหลอม','fire_ruins'],['ลานอนุสรณ์','fire_ruins'],['ธารแมกมา','fire_crater'],['เตาหลอมใหญ่','fire_forge'],['หอเฝ้าไฟ','fire_ruins']],
  elite:[['ป้อมยาม','fire_forge'],['ประตูเหล็ก','fire_forge'],['ค่ายทหารเพลิง','fire_ruins']],
  gate:[['ซากวิหารเพลิง','fire_ruins'],['หอนาฬิกาทราย','fire_ruins'],['แท่นบูชาเวลา','fire_ruins']],
  crew:[['ห้องขังใต้ดิน','fire_forge'],['ยานชูชีพตก','fire_crater']],
  rest:[['ค่ายพักผู้รอด','fire_ruins'],['บ่อน้ำร้อน','fire_crater']],
  boss:[['ป้อมสการ์เล็ต','fire_crater']]}};
const JR_WHAT={fight:['⚔','ต่อสู้'],elite:['☠','หัวหน้า'],gate:['⏱','ประตูเวลา'],crew:['★','ช่วยลูกเรือ'],rest:['✚','จุดพัก'],boss:['⬢','บอส']};
const JR_COL={fight:['#ff3d7a','#ffb23a','#ff7ae0'],elite:['#ff2e3e','#ff9a3a','#ffd0a0'],gate:['#8a4dff','#5ad8ff','#d68bff'],crew:['#ffd23a','#fff3a0','#ff9a3a'],rest:['#2ee8a0','#bfffe0','#38f2ff'],boss:['#ff2e3e','#ffb23a','#a03cff']};
const jrPlanet=pi=>{const pl=PLANETS[pi];return HOARD&&JR_Q.get('jr')!=='0'&&pl&&JR_PL[pl.id]?JR_PL[pl.id]:null};
const jrOn=run=>!!(run&&!run.train&&run.jr&&jrPlanet(run.pi));
const JR_FL=()=>{const v=+JR_Q.get('fl');return v>=4&&v<=14?Math.round(v):10};
const JR_DUR=()=>{const v=+JR_Q.get('jrd');return v>=3&&v<=60?v:15+Math.round(Math.random()*5)};/* TUM 17 Dec 21:50: 15-20 s, random each leg (was 20-30) */
/* map: same shape rules as genMap (floor 1 = 2 fights, next-to-last = rest + fights, last = boss), no event nodes, any floor count */
function jrGenMap(seed,pi){const r=R(seed,31),G=[],bossIds=PLANETS.map(p=>p.boss),pool=IDS.filter(id=>CARDS[id].r<=2&&!bossIds.includes(id)&&!STARTER.includes(id)),
 lost=shuffle(r,pool.filter(id=>!P.own[id])).concat(shuffle(r,pool.filter(id=>P.own[id])));let ci=0;
 const W=[['fight',40],['elite',14],['rest',9],['gate',10],['crew',7]],NL=JR_FL();
 for(let k=0;k<NL;k++){const n=k===NL-1?1:k===0?2:2+Math.floor(r()*2),row=[];
  for(let j=0;j<n;j++){let t;if(k===NL-1)t='boss';else if(k===0)t='fight';else if(k===NL-2)t=j===0?'rest':pick(r,['fight','fight','gate']);
   else{const w=W.filter(([x])=>!(x==='elite'&&k<2)&&!(x==='rest'&&k<3)&&!(x==='crew'&&k<2));t=wpick(r,w,x=>x[1])[0]}
   row.push({t,x:Math.max(.14,Math.min(.86,(j+1)/(n+1)+(n>1?.1:.16)*Math.sin(k*1.05))),nx:[]})}G.push(row)}/* TUM UI rule 2: winding path, not a grid */
 const c0=Math.max(1,Math.round(NL*.3)),c1=Math.max(c0+1,Math.round(NL*.7));
 if(!G.slice(c0,c1).some(row=>row.some(n=>n.t==='crew'))){const row=G[c0+Math.floor(r()*(c1-c0))];row[Math.floor(r()*row.length)].t='crew'}
 for(let k=0;k<G.length-1;k++){const a=G[k],b=G[k+1];a.forEach((n,j)=>{const m=a.length>1?Math.round(j*(b.length-1)/(a.length-1)):0;n.nx.push(m);const o=m+(r()<.5?1:-1);if(r()<.5&&o>=0&&o<b.length&&!n.nx.includes(o))n.nx.push(o)});
  b.forEach((_,m)=>{if(!a.some(n=>n.nx.includes(m))){let bj=0,bd=9;a.forEach((n,j)=>{const d=Math.abs(n.x-b[m].x);if(d<bd){bd=d;bj=j}});a[bj].nx.push(m)}})}
 const L=jrPlanet(pi),used={};
 G.forEach(row=>row.forEach(n=>{if(n.t==='crew')n.face=lost[ci++%lost.length];const l=L[n.t]||L.fight,u=used[n.t]=used[n.t]||shuffle(r,l.map((_,i)=>i)),p=l[u.length?u.shift():Math.floor(r()*l.length)];n.nm=p[0];n.bg=p[1]}));return G}
{const g0=genMap;genMap=function(seed,pi,train){if(!train&&jrPlanet(pi)&&!window.__auto){const G=jrGenMap(seed,pi);G.jr=1;return G}return g0.apply(this,arguments)}}
{const c0=campStart;campStart=function(pi,o){const out=c0.apply(this,arguments),run=S.run;if(run&&run.G&&run.G.jr&&run.pi===pi&&!run.train)run.jr=1;return out}}
/* fight scene = the place you flew to */
{const b0=hBgPick;hBgPick=function(el,type){const run=S.run;if(run&&run.jbg){const v=run.jbg;run.jbg=null;return run.bgl=v}return b0.apply(this,arguments)}}
const jrNext=run=>{const a=run.at,k=a?a[0]+1:0;if(!run.G[k])return[];return run.G[k].map((n,j)=>({n,j,k})).filter(o=>canGo(o.k,o.j))};
const jrNm=n=>TX(n.nm||(NICO[n.t]||['',''])[1]);
const jrImg=bg=>`art/bg/fight/${bg}.webp`;
/* star-map side card (left column on PC wide map, under the map on phones) */
function jrSide(run){if(!jrOn(run))return'';const a=run.at,cur=a&&run.G[a[0]][a[1]],nx=jrNext(run),pl=PLANETS[run.pi];
 const nl=nx.length?jrMapLine(run,nx):null,card=(o,i)=>{const w=JR_WHAT[o.n.t]||JR_WHAT.fight,c=JR_COL[o.n.t]||JR_COL.fight;return`<button class="jr-fk${i===0?' pick':''}" style="--c1:${c[0]};--c2:${c[1]}" data-a="jrgo" data-j="${o.j}"><i style="background-image:url(${jrImg(o.n.bg)})"></i><span><b>${w[0]} ${E(jrNm(o.n))}</b><small>${TX(w[1])}</small></span></button>`};
 return`<section class="jr-side" data-box>${cur?`<div class="jr-here"><i style="background-image:url(${jrImg(cur.bg)})"></i><span><small>${TX('ตอนนี้อยู่ที่')}</small><b>${E(jrNm(cur))}</b></span></div>`:`<div class="jr-here"><i style="background-image:url(art/maps/${pl.id}.webp)"></i><span><small>${TX('จุดลงจอด')}</small><b>${E(TX(pl.n))}</b></span></div>`}
 ${nx.length?`<h3>${TX('บินไปไหนดี?')}</h3><div class="jr-forks">${nx.map(card).join('')}</div>${jrNova(nl[0],nl[1])}<div class="jr-go"><button class="jr-gobtn" data-a="jrgo">🚀 ${TX('ออกเดินทาง')}<kbd class="k-keycap">SPACE</kbd></button></div>`:''}</section>`}
/* NOVA host (TUM UI rule 5): short live line from the real run state, cream bubble bottom-left */
const jrNova=(mood,txt,cls)=>`<div class="jr-nova ${cls||''}"><img src="art/nova/${mood}.webp" alt=""><p>${E(TX(txt))}</p></div>`;
function jrMapLine(run,nx){const f=run.jfly,t=o2Tier(run);if(!run.at)return['happy','ลงจอดแล้วค่ะ! เลือกประตูแรก แล้วบินไปเลย'];if(nx.some(o=>o.n.t==='boss'))return['worried','ป้อมสการ์เล็ตอยู่ข้างหน้าแล้ว! เตรียมใจนะคะ'];
 if(t==='low'||t==='crit'||t==='empty')return['panic',nx.some(o=>o.n.t==='rest')?'O₂ ใกล้หมด! แวะจุดพักข้างหน้าเถอะค่ะ':'O₂ ใกล้หมด! เก็บฟองฟ้าระหว่างบินเยอะๆ นะ'];
 if(nx.some(o=>o.n.t==='elite'))return['thinking','ทางนั้นมีหัวหน้านะคะ แรงกว่าปกติ แต่รางวัลดีกว่า'];if(f&&!f.hits)return['thumbsup','รอบที่แล้วบินไม่โดนหินเลย สุดยอดค่ะ!'];return['friendly','หลบหินลาวา เก็บฟองฟ้า แล้วบินเข้าประตูนะคะ']}
/* flight BGM (TUM 17 Dec 20:32: "Starlight Journey"): one element, resumes where the last leg stopped so each leg hears a new part */
let JR_BGM=null;const jrMusVol=()=>.55*((typeof M!=='undefined'&&M.vol!=null)?M.vol:.8);
function jrMusOn(){if(P.mute||!P.music)return;try{window.__audioHold&&window.__audioHold(true)}catch(e){}try{if(!JR_BGM){JR_BGM=new Audio('audio/music/starlight_journey.mp3');JR_BGM.loop=true;JR_BGM.preload='auto'}clearInterval(JR_BGM.fd);auLvl(JR_BGM,jrMusVol());const p=JR_BGM.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}
function jrMusOff(ms){const a=JR_BGM;const rel=()=>{try{window.__audioHold&&window.__audioHold(false)}catch(e){}};if(!a){rel();return}clearInterval(a.fd);let v=jrMusVol();const st=v/Math.max(1,(ms||600)/50);a.fd=setInterval(()=>{v-=st;if(v<=0){clearInterval(a.fd);try{a.pause()}catch(e){}rel()}else auLvl(a,v)},50)}
/* fun SFX, Web Audio synth (tone/noise from 00-core) */
const JRS={go(){try{noise(.5,.07);tone(180,.55,'sawtooth',.035,620);tone(360,.5,'sine',.04,1240,.05)}catch(e){}},
 dash(){try{noise(.16,.06);tone(260,.14,'triangle',.06,980)}catch(e){}},
 pop(n){const b=660*Math.pow(1.0595,Math.min(12,(n||0)*2));try{tone(b,.06,'sine',.07,b*1.5);tone(b*1.5,.08,'sine',.06,b*2,.05);tone(b*2,.14,'triangle',.04,b*3,.1)}catch(e){}},
 hit(){try{noise(.3,.16);tone(130,.28,'square',.07,45);tone(70,.35,'sine',.12,35,.02)}catch(e){}},
 near(){try{noise(.1,.025)}catch(e){}},
 heal(){try{tone(520,.1,'sine',.07,780);tone(780,.12,'sine',.06,1170,.08);tone(1040,.22,'triangle',.05,1560,.16)}catch(e){}},
 cut(){try{noise(.2,.1);tone(1100,.18,'sawtooth',.05,180);tone(520,.22,'triangle',.06,120,.02)}catch(e){}},
 crack(){try{noise(.32,.16);tone(200,.22,'square',.06,55);tone(1500,.12,'triangle',.05,600,.02)}catch(e){}},
 chg(){try{tone(300,.12,'sine',.04,900)}catch(e){}},
 /* 3-2-1 countdown before a flight (TUM 19 Dec): short bright beep, pitch up on 1, GO = rising chord + the launch whoosh */
 tick(n){const f=n<=1?880:660;try{tone(f,.16,'square',.035,f);tone(f*2,.12,'sine',.03,f*2,.005);tone(f/2,.2,'sine',.05,f/2.2)}catch(e){}},
 gogo(){try{[1175,1480,1760].forEach((f,i)=>tone(f,.5-i*.08,'triangle',.05,f*1.02,i*.04));tone(110,.45,'sine',.12,55);noise(.35,.06)}catch(e){}JRS.go()},
 swish(){try{noise(.09,.05);tone(1500,.08,'triangle',.035,700)}catch(e){}},
 warp(){try{tone(120,1.1,'sawtooth',.05,1900);tone(240,1.05,'sine',.05,3200,.06);tone(480,.9,'triangle',.03,2600,.15);noise(1,.06);tone(90,.6,'sine',.14,38,1.05);noise(.5,.1,1.05)}catch(e){}}};
/* ---------------- flight ---------------- */
const JR_IMG={};const jrIm=src=>{let i=JR_IMG[src];if(!i){i=JR_IMG[src]=new Image();i.src=src}return i};
let JF=null;const JR_BUB=1;/* O₂ per bubble (flight is 20-30 s now: ~15 bubbles) */
/* cfg (planet explore, 18 Dec): {opts:[{n:{t,bg,nm}}], dur, done(gate,st)} = the same flight used as a shortcut minigame */
function jrFly(pref,cfg){const run=S.run;if((!cfg&&!jrOn(run))||JF)return;const opts=cfg?cfg.opts:jrNext(run);if(!opts.length)return;try{ac()}catch(e){}
 const L=jrPlanet(run.pi)||JR_PL.ignis,from=!cfg&&run.at?run.G[run.at[0]][run.at[1]]:null,dur=cfg&&cfg.dur||JR_DUR(),pl=PLANETS[run.pi],t3on=tfxOk();/* 3D mode adds fire eruptions (39x-three.js) */
 const el=document.createElement('div');el.id='jrfly';el.className='jrfly';
 el.innerHTML=`<canvas></canvas><div class="jr-wing l"><div class="jr-pan"><div class="jr-prog"><span>${E(from?jrNm(from):TX(pl.n))} → ${TX('ทางแยก')}</span><b class="jr-sec">${dur} ${TX('วิ')}</b></div><div class="jr-bar"><i></i></div></div>
  <div class="jr-pan jr-kv"><span>🫧 O₂</span><b class="jr-o2">${run.o2}</b><em class="jr-o2g"></em></div><div class="jr-pan jr-kv"><span>HP</span><b class="jr-hp">${run.hp}/${run.max}</b></div>
  <div class="jr-pan jr-ctl"><div class="tc">${TX('ลากนิ้ว = บินซ้ายขวา')}</div><div class="tc">${TX('แตะปุ่ม')} <b>${TX('ฟัน!')}</b> = ${TX('ฟัน')}</div><div class="tc">${TX('ค้างแล้วปล่อย')} = <b>${TX('ฟันหนัก')}</b></div><div class="pc"><kbd class="k-keycap">←</kbd><kbd class="k-keycap">→</kbd> / ${TX('เมาส์')} ${TX('บินซ้ายขวา')}</div><div class="pc"><kbd class="k-keycap">SPACE</kbd> ${TX('พุ่งหลบ')}</div><div class="pc"><kbd class="k-keycap">LMB</kbd> / <kbd class="k-keycap">F</kbd> = <b>${TX('ฟัน')}</b></div><div class="pc">${TX('ค้างแล้วปล่อย')} = <b>${TX('ฟันหนัก')}</b></div></div></div>
 <div class="jr-wing r"><div class="jr-pan jr-tip">${TX('บินเข้า')}<b>${TX('ประตู')}</b>${TX('ที่อยากไป')}<br>${TX('เก็บ')}<b class="g">${TX('ฟอง O₂')}</b> ${TX('ระหว่างทาง')}<br>${TX('เก็บ')}<b class="g">${TX('กล่องพยาบาล')}</b> = HP +1<br>${TX('ชน')}<b class="r">${TX('หินลาวา')}</b> = HP −1<br><b class="g">${TX('ฟัน')}</b> ${TX('ผ่าหินตรงหน้า 1 ก้อน')}<br><b class="g">${TX('ฟันหนัก')}</b> ${TX('ผ่ากว้าง หินแตกหมด')}${t3on?`<br>${TX('หลบ')}<b class="r">${TX('ไฟปะทุ')}</b> ${TX('จากพื้น')}`:''}</div></div>
 <div class="jr-mhud"><span>${E(from?jrNm(from):TX(pl.n))} → ${TX('ทางแยก')}</span><b>🫧 <span class="jr-o2">${run.o2}</span> <em class="jr-o2g"></em></b><div class="jr-bar"><i></i></div></div>
 ${jrNova('friendly',t3on?'พื้นเรืองแดง = ไฟจะปะทุ! หินลาวาฟันหนักผ่าได้นะคะ':'คลิกซ้ายฟันหินตรงหน้า ค้างไว้แล้วปล่อย = ฟันหนักค่ะ!','fly')}<div class="jr-mtip">${TX('ลากนิ้วบิน · แตะปุ่มฟัน · ค้างแล้วปล่อย = ฟันหนัก')}</div><button class="jr-cut" type="button"><b>${TX('ฟัน!')}</b></button><div class="jr-cd" aria-live="polite"></div>`;
 document.body.appendChild(el);const cv=el.querySelector('canvas'),cx=cv.getContext('2d');
 let T3=jr3d(el,opts,jrImg(from&&from.bg||L.bg0));const t3m=T3&&window.tfxMeter();/* 3D tunnel/rocks/bubbles/gates under the 2D canvas (39x-three.js), default on; drops to 2D if slow */
 const ff=getComputedStyle(document.body).getPropertyValue('--k-ui')||'Kanit,sans-serif';
 const bgI=jrIm(jrImg(from&&from.bg||L.bg0)),hero=[0,1,2,3,4,5,6,7].map(i=>jrIm(`art/heroes/c37_top/fl${i}.webp`)),rockI=[jrIm('art/warp/lava_1.webp'),jrIm('art/warp/lava_2.webp')];
 const gates=opts.map((o,i)=>({o,img:jrIm(jrImg(o.n.bg)),c:JR_COL[o.n.t]||JR_COL.fight,w:JR_WHAT[o.n.t]||JR_WHAT.fight,fx:(i+1)/(opts.length+1),pref:o.j===pref}));
 const st={t:0,cd:JR_CD(),cdn:0,x:.5,vx:0,tx:null,keys:{},dash:0,dcd:0,dir:0,inv:0,hits:0,o2:0,rocks:[],bubs:[],sparks:[],chg:0,chgOn:0,sl:0,scd:0,ls:0,lsf:0,lcd:0,lsa:0,hs:0,shards:[],brkq:[],cut:0,meds:[],heal:0,streak:[],sp:0,done:false,last:performance.now(),seed:Math.random()*1e4};
 JF={el,st};jrMusOn();if(!(st.cd>0))JRS.go();
 /* scripted spawns: rocks and bubbles across the lane, never inside the last 1.6 s (gate approach) */
 const rr=(()=>{let s=Math.floor(st.seed)||1;return()=>((s=(s*16807)%2147483647)/2147483647)})();
 const SPW=jrPlan(st,dur,rr,run);const inW=(t,pad)=>SPW.some(w=>t>w[0]-(pad||.35)&&t<w[1]+(pad||.35));
 let nw=5;const walls=[];for(let t=1;t<dur-2.2;){const p=t/dur;if(inW(t)){t+=.25;continue}if(t>nw&&t<dur-3){if(inW(t,1.2)){nw=t+1;t+=.3;continue}const gap=.15+rr()*.7;walls.push(t);[.1,.26,.42,.58,.74,.9].forEach(x=>{if(Math.abs(x-gap)>.15)st.rocks.push({t,x,s:.85,k:rr()<.5?0:1,r:rr()*6,hit:0,dx:0})});st.bubs.push({t,x:gap,got:0});nw=t+4+rr()*2;t+=1.1;continue}/* wall with one gap, a bubble in the gap */
  st.rocks.push({t,x:.1+rr()*.8,s:.85+rr()*.4,k:rr()<.5?0:1,r:rr()*6,hit:0,dx:p>.4&&rr()<.4?(rr()-.5)*.3:0});t+=(.62-.3*p)+rr()*.3}
 for(let t=1.4;t<dur-2;t+=1.3+rr()*.5){const x=.12+rr()*.76;if(!inW(t,.1)&&!st.bubs.some(b=>Math.abs(b.t-t)<.4))st.bubs.push({t,x,got:0})}
 /* 3D only: lava eruptions from the tunnel floor (TUM 17 Dec 21:50 "ไฟปะทุตามจุดต่างๆ ให้เราต้องหลบ"). The floor glows red ~2 s ahead (warning), the fire column
    stands ~1 s before you reach it; touching it = HP −1 like a rock. Never next to a rock wall, never in the gate approach. */
 st.fires=[];if(t3on)for(let t=2.6;t<dur-2.6;t+=1.9+rr()*1.2){if(walls.some(w=>Math.abs(w-t)<.8)||inW(t,.6))continue;st.fires.push({t,x:.14+rr()*.72,hit:0,ph:rr()*6})}
 {const cand=st.rocks.filter(o=>o.t>dur*.3&&o.t<dur-3&&!o.dx);const o=cand.length?cand[Math.floor(rr()*cand.length)]:null;const t=o?o.t+.05:dur*.55,x=o?(o.x<.5?Math.min(.9,o.x+.17):Math.max(.1,o.x-.17)):.5;
  st.meds.push({t,x,got:0});st.bubs=st.bubs.filter(b=>Math.abs(b.t-t)>.35)}/* medic kit: HP +1, one per leg, placed beside a rock so grabbing it takes nerve */
 for(let i=0;i<14;i++)st.streak.push({x:rr(),y:rr(),l:.05+rr()*.08,v:.9+rr()*.8});
 const sz=()=>{const d=Math.min(2,devicePixelRatio||1);cv.width=Math.round(innerWidth*d);cv.height=Math.round(innerHeight*d);cv.style.width=innerWidth+'px';cv.style.height=innerHeight+'px';cx.setTransform(d,0,0,d,0,0)};sz();addEventListener('resize',sz);
 const lane=()=>{const W=innerWidth,H=innerHeight,port=W<H*1.05,lw=port?W:Math.min(W,Math.round(H*.63));return{W,H,lw,lx:(W-lw)/2,port}};
 const kd=e=>{if(!JF)return;const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')st.keys.l=1;else if(k==='ArrowRight'||k==='d'||k==='D')st.keys.r=1;else if(e.code==='Space'&&!e.repeat){jrDash(st)}else if(k==='f'||k==='F'||k==='j'||k==='J'){if(!e.repeat)jrCutDown(st)}else return;e.preventDefault();e.stopPropagation();st.tx=null},
  ku=e=>{const k=e.key;if(k==='ArrowLeft'||k==='a'||k==='A')st.keys.l=0;if(k==='ArrowRight'||k==='d'||k==='D')st.keys.r=0;if(k==='f'||k==='F'||k==='j'||k==='J')jrCutUp(st)},
  pm=e=>{const g=lane();st.tx=Math.max(.06,Math.min(.94,(e.clientX-g.lx)/g.lw))},
  pd=e=>{pm(e);if(e.pointerType==='mouse'&&e.button===0)jrCutDown(st)},/* TUM 19 Dec "เหมือนใน Battler": left click = quick slash at once, keep holding = charge, release when full = heavy slash (dash = SPACE) */
  pu=e=>{if(e.pointerType==='mouse'&&e.button===0)jrCutUp(st)};
 addEventListener('keydown',kd,true);addEventListener('keyup',ku,true);cv.addEventListener('pointermove',pm);cv.addEventListener('pointerdown',pd);addEventListener('pointerup',pu);
 {const b=el.querySelector('.jr-cut');const dn=e=>{e.preventDefault();e.stopPropagation();jrCutDown(st);b.classList.add('on')},up=e=>{e.preventDefault();b.classList.remove('on');jrCutUp(st)};
  b.addEventListener('pointerdown',dn);b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);b.addEventListener('pointerleave',up);b.addEventListener('contextmenu',e=>e.preventDefault())}
 const hud=()=>{el.querySelectorAll('.jr-o2').forEach(n=>n.textContent=Math.min(run.o2max||100,run.o2+st.o2));el.querySelectorAll('.jr-o2g').forEach(n=>n.textContent=st.o2?'+'+st.o2:'');const h=el.querySelector('.jr-hp');if(h)h.textContent=`${jrHp(run,st)}/${run.max}`;
  const p=Math.min(1,st.t/dur);el.querySelectorAll('.jr-bar i').forEach(n=>n.style.width=(p*100)+'%');const s=el.querySelector('.jr-sec');if(s)s.textContent=Math.max(0,Math.ceil(dur-st.t))+' '+TX('วิ')};
 const end=g=>{if(st.done)return;st.done=true;jrMusOff(200);removeEventListener('keydown',kd,true);removeEventListener('keyup',ku,true);removeEventListener('pointerup',pu);removeEventListener('resize',sz);
  const bonus=st.hits?0:4,gain=st.o2+bonus;run.o2=Math.min(run.o2max||100,run.o2+gain);run.hp=jrHp(run,st);run.jfly={o2:st.o2,bonus,hits:st.hits,heal:st.heal,cut:st.cut,rocks:st.rocks.length+(st.fires||[]).length};
  if(cfg)cfg.done(g,st);else jrArrive(g.o);setTimeout(()=>{if(T3)T3.dispose();el.remove();JF=null},450)};
 const frame=now=>{if(!JF||st.done)return;const raw=(now-st.last)/1000,dt=Math.max(0,Math.min(.05,raw));st.last=now;
  if(T3&&st.warp==null&&t3m(raw)){T3.dispose();T3=null;st.fires=(st.fires||[]).filter(o=>o.t<st.t)}/* too slow: same flight in 2D from here on (fire eruptions exist only in 3D, so the ones ahead go) */const hk=st.hs>0?.18:1;st.hs=Math.max(0,st.hs-dt);if(st.cd>0)jrCount(el,st,Math.max(0,Math.min(.25,raw)));/* real seconds, so a slow phone doesn't stretch it */else st.t+=dt*hk;jrStep(st,dt*hk,lane(),dur,gates);st._dt=dt;st._rdt=dt;if(T3){if(st.warp!=null){const k=Math.sin(Math.min(1,st.warp/1.15)*Math.PI*.5),c3=T3.cv||(T3.cv=[...el.querySelectorAll('canvas')].find(n=>n!==cv));if(c3)c3.style.filter=`blur(${(k*7).toFixed(1)}px) brightness(${(1+k*.5).toFixed(2)}) saturate(${(1+k*.4).toFixed(2)})`}jrDraw3(cx,st,lane(),dur,gates,{hero,ff},T3)}else jrDraw(cx,st,lane(),dur,gates,{bgI,hero,rockI,ff});hud();
  if(st.warp==null){const gi=jrGateHit(st,dur,gates);if(gi>=0){st.warp=0;st.wg=gates[gi];st.wx=st.x;el.classList.add('warping');JRS.warp();jrMusOff(1100)}}else if(st.warp>=1.25)return end(st.wg);requestAnimationFrame(frame)};requestAnimationFrame(frame)}
/* 3-2-1 before every flight/shortcut (TUM 19 Dec "ตั้งตัวไม่ทัน"): the leg clock (st.t) is frozen, so no rock, fire or set piece moves;
   the player can already steer. Big number sits in the upper middle, well above No.37 (y .8). ?jrcd=0 skips (tests), ?jrcd=N sets seconds. */
const JR_CD=()=>{const v=JR_Q.get('jrcd');return v!=null&&v!==''&&+v>=0&&+v<=5?+v:3};
function jrCount(el,st,dt){st.cd-=dt;const n=st.cd>0?Math.ceil(st.cd):0;if(n===st.cdn)return;st.cdn=n;const box=el.querySelector('.jr-cd');
 if(box){box.innerHTML=n?`<b class="n">${n}</b><span>${TX('เตรียมตัว!')}</span>`:'<b class="go">GO!</b>';if(!n)setTimeout(()=>{box.innerHTML=''},650)}
 if(n)JRS.tick(n);else{st.cd=0;JRS.gogo()}}
function jrDash(st){if(st.dcd>0)return;st.dash=.22;st.dcd=.9;st.inv=Math.max(st.inv,.3);st.dir=st.keys.l?-1:st.keys.r?1:st.tx!=null?Math.sign(st.tx-st.x)||1:(st.vx<0?-1:1);JRS.dash()}
/* heavy slash (TUM 17 Dec 22:25): hold F / J / left mouse (phone: ฟัน! button) to charge, release when full = gold crescent ahead of No.37.
   Lava rocks caught by it shatter (no damage). Fire columns can't be cut. */
/* TUM 19 Dec: same feel as the fight (proto/star-hoard swing/chgTick): press = quick slash at once, holding past JR_CHD starts the gauge, full after JR_CHT more */
const JR_CHD=.15,JR_CHT=.45,JR_CH=JR_CHD+JR_CHT,JR_LCD=.3;
/* fight swing timing (proto/star-hoard SLF/SWK/SWA, forehand dir -1): blade angle over the swing, the crescent is cut at the blade */
const JR_SLF=.2,JR_SWK=[0,.14,.2,.26,.33,.45],JR_SWA=[102,44,-3,-35,-74,-135];
const jrSwDeg=u=>{u=Math.max(0,Math.min(JR_SWK[5],u));for(let i=0;i<5;i++)if(u<=JR_SWK[i+1]){const f=(u-JR_SWK[i])/(JR_SWK[i+1]-JR_SWK[i]);return JR_SWA[i]+(JR_SWA[i+1]-JR_SWA[i])*f}return JR_SWA[5]};
const jrChgK=st=>st.chgOn?Math.max(0,Math.min(1,(st.chg-JR_CHD)/JR_CHT)):0;
/* quick slash: the fight's plain slash look (cyan crescent), breaks the ONE nearest lava rock right ahead (narrow reach). Set pieces (boulder, curtain, meteors) and fire need the heavy slash or a dodge. */
function jrSwing(st){if(st.warp!=null||st.lcd>0)return;st.ls=.12;st.lsf=JR_SLF;st.lcd=JR_LCD;JRS.swish()}
const jrHp=(run,st)=>Math.max(1,Math.min(run.max,run.hp-st.hits+st.heal));
function jrCutDown(st){if(st.warp!=null||st.chgOn)return;st.chgOn=1;st.chg=0;st.chgFull=0;jrSwing(st)}
function jrCutUp(st){if(!st.chgOn)return;const c=st.chg;st.chgOn=0;st.chg=0;if(c>=JR_CH&&st.scd<=0&&st.warp==null){st.sl=.3;st.hvf=.42;st.scd=.35;st.hs=Math.max(st.hs,.08);st.shake=Math.max(st.shake||0,.25);st.pop=(st.pop||[]).concat([{x:st.x,y:.8,t:0,txt:'ฟันหนัก!'}]);JRS.cut()}}
function jrStep(st,dt,g,dur,gates){if(st.warp!=null){st.warp=window.__jrWH!=null?window.__jrWH:st.warp+dt;/* __jrWH: screenshot tool holds the warp still */st.streak.forEach(s=>{s.y+=s.v*6*dt;if(s.y>1.1){s.y=-.1;s.x=Math.random()}});return}const sp=(st.keys.r?1:0)-(st.keys.l?1:0);
 if(sp)st.vx+=sp*6*dt;else if(st.tx!=null)st.vx+=(st.tx-st.x)*28*dt-st.vx*6*dt;st.vx*=Math.pow(.02,dt);st.vx=Math.max(-1.3,Math.min(1.3,st.vx));
 if(st.dash>0){st.dash-=dt;st.x+=st.dir*2.6*dt}st.dcd=Math.max(0,st.dcd-dt);st.inv=Math.max(0,st.inv-dt);st.scd=Math.max(0,st.scd-dt);st.lcd=Math.max(0,st.lcd-dt);if(st.chgOn){st.chg+=dt;if(st.chg>=JR_CH&&!st.chgFull){st.chgFull=1;JRS.chg()}}st.x=Math.max(.06,Math.min(.94,st.x+st.vx*dt));
 const hy=.8,fall=1.1;/* lane heights per second */
 if(st.ls>0){st.ls-=dt;let b=null,bd=9;st.rocks.forEach(o=>{if(o.hit||o.brk)return;const y=hy-(o.t-st.t)*fall,dx=Math.abs(o.x-st.x);if(y>hy-.2&&y<hy+.04&&dx<.12&&dx<bd){bd=dx;b=o}});
  if(b){const y=hy-(b.t-st.t)*fall;b.brk=1;st.ls=0;st.cut++;st.brkq.push({x:b.x,y,dtt:b.t-st.t,s:b.s||1});(st.brk3=st.brk3||[]).push({x:b.x,dtt:b.t-st.t,s:b.s||1});st.shake=Math.max(st.shake||0,.12);st.hs=Math.max(st.hs,.05);JRS.crack()}}
 if(st.sl>0){st.sl-=dt;if(st.sl>.1)st.rocks.forEach(o=>{if(o.hit||o.brk)return;const y=hy-(o.t-st.t)*fall;if(y>hy-.27&&y<hy+.05&&Math.abs(o.x-st.x)<.2){o.brk=1;st.cut++;st.brkq.push({x:o.x,y,dtt:o.t-st.t,s:o.s||1});(st.brk3=st.brk3||[]).push({x:o.x,dtt:o.t-st.t,s:o.s||1});st.shake=Math.max(st.shake||0,.2);st.hs=.07;JRS.crack()}})}
 st.rocks.forEach(o=>{const y=hy-(o.t-st.t)*fall;o.y=y;if(o.brk)return;if(o.dx)o.x=Math.max(.06,Math.min(.94,o.x+o.dx*dt));if(!o.nm&&!o.hit&&y>hy+.05){o.nm=1;if(Math.abs(o.x-st.x)<.17)JRS.near()}if(!o.hit&&Math.abs(y-hy)<.045&&Math.abs(o.x-st.x)<.085*o.s&&st.inv<=0){o.hit=1;jrHurt(st)}});
 (st.fires||[]).forEach(o=>{const y=hy-(o.t-st.t)*fall;o.y=y;if(!o.nm&&!o.hit&&y>hy+.05){o.nm=1;if(Math.abs(o.x-st.x)<.16)JRS.near()}if(!o.hit&&Math.abs(y-hy)<.05&&Math.abs(o.x-st.x)<.075&&st.inv<=0){o.hit=1;st.hits++;st.inv=.9;st.shake=.5;st.red=.4;st.combo=0;JRS.hit()}});
 jrObsStep(st,dt,hy);
 st.meds.forEach(o=>{const y=hy-(o.t-st.t)*fall;o.y=y;if(!o.got&&Math.abs(y-hy)<.06&&Math.abs(o.x-st.x)<.1){o.got=1;st.heal++;st.pop=(st.pop||[]).concat([{x:o.x,y:hy,t:0,hp:1}]);JRS.heal()}});
 st.bubs.forEach(o=>{const y=hy-(o.t-st.t)*fall;o.y=y;if(!o.got&&Math.abs(y-hy)<.06&&Math.abs(o.x-st.x)<.09){o.got=1;st.o2+=JR_BUB;st.combo=(st.combo||0)+1;st.pop=(st.pop||[]).concat([{x:o.x,y:hy,t:0}]);JRS.pop(st.combo)}});st.red=Math.max(0,(st.red||0)-dt);
 st.streak.forEach(s=>{s.y+=s.v*1.6*dt;if(s.y>1.1){s.y=-.1;s.x=Math.random()}});st.shake=Math.max(0,(st.shake||0)-dt);(st.pop||[]).forEach(p=>p.t+=dt)}
const jrGateY=(st,dur)=>{const a=Math.max(0,Math.min(1,(st.t-(dur-1.6))/1.6));return{y:.2+a*a*(.8-.2),s:1+a*a*.45,a}};
function jrGateHit(st,dur,gates){if(st.t<dur)return-1;let b=0,bd=9;gates.forEach((g,i)=>{const d=Math.abs(g.fx-st.x);if(d<bd){bd=d;b=i}});return b}
function jrDraw(cx,st,g,dur,gates,A){const{W,H,lw,lx,port}=g;cx.save();cx.clearRect(0,0,W,H);cx.fillStyle='#120606';cx.fillRect(0,0,W,H);
 if(st.shake>0)cx.translate((Math.random()-.5)*14*st.shake,(Math.random()-.5)*14*st.shake);
 cx.save();cx.beginPath();cx.rect(lx,0,lw,H);cx.clip();
 const im=A.bgI;if(im.complete&&im.naturalWidth){const s=Math.max(lw/im.naturalWidth,H/im.naturalHeight)*(1.04+st.t*.012),iw=im.naturalWidth*s,ih=im.naturalHeight*s;cx.drawImage(im,lx+(lw-iw)/2,(H-ih)*.35,iw,ih)}/* slow push-in = forward motion */
 const vg=cx.createLinearGradient(0,0,0,H);vg.addColorStop(0,'rgba(0,0,0,.35)');vg.addColorStop(.3,'rgba(0,0,0,0)');vg.addColorStop(.75,'rgba(0,0,0,0)');vg.addColorStop(1,'rgba(0,0,0,.3)');cx.fillStyle=vg;cx.fillRect(lx,0,lw,H);
 cx.strokeStyle='rgba(255,240,220,.55)';cx.lineWidth=2;st.streak.forEach(s=>{cx.beginPath();cx.moveTo(lx+s.x*lw,s.y*H);cx.lineTo(lx+s.x*lw,(s.y-s.l)*H);cx.stroke()});
 const U=Math.min(lw,H*.75)/680;/* 1 = mockup scale */
 /* gates */const gy=jrGateY(st,dur);const grx=Math.min(lw/(gates.length+1)*.42,150*U)*gy.s;cx.save();if(st.warp!=null)cx.globalAlpha=Math.max(0,1-st.warp/.45);/* rift rings melt away as the warp blur takes over */gates.forEach(gt=>jrPortal(cx,lx+gt.fx*lw,gy.y*H,grx,Math.min(grx*1.12,H*.13*gy.s),gt,st.t,A.ff,U,gy.a));cx.restore();
 /* bubbles */st.bubs.forEach(o=>{if(o.got||o.y<-.1||o.y>1.1)return;jrBubble(cx,lx+o.x*lw,o.y*H+Math.sin(st.t*4+o.x*9)*4,33*U,A.ff)});
 st.meds.forEach(o=>{if(o.got||o.y<-.1||o.y>1.1)return;jrMed(cx,lx+o.x*lw,o.y*H+Math.sin(st.t*4)*4,64*U,st.t)});
 /* rocks */st.rocks.forEach(o=>{if(o.brk||o.y<-.15||o.y>1.15)return;const r=A.rockI[o.k],s=74*U*o.s;if(r.complete&&r.naturalWidth){cx.save();cx.translate(lx+o.x*lw,o.y*H);cx.rotate(o.r+st.t*1.2);cx.globalAlpha=o.hit?.45:1;cx.drawImage(r,-s/2,-s/2,s,s);cx.restore()}});
 (st.pop||[]).forEach(p=>{if(p.t>.6)return;cx.save();cx.globalAlpha=1-p.t/.6;cx.fillStyle=p.hp?'#8dffb0':p.txt?'#ffe27a':'#bff3ff';cx.font=`700 ${Math.round((p.hp||p.txt?34:26)*U)}px ${A.ff}`;cx.textAlign='center';cx.fillText(p.hp?'HP +1':p.txt?TX(p.txt):'O₂ +'+JR_BUB,lx+p.x*lw,p.y*H-60*U-p.t*60*U);cx.restore()});
 jrObsDraw(cx,st,(x,d)=>{const y=(.8-d*1.1)*H;return y<-H*.2?null:{x:lx+x*lw,y,s:lw}},U,A,W,H,.75);
 /* hero */jrHero(cx,st,A,lx+st.x*lw,.8*H-(st.warp!=null?st.warp*.25*H:0),U,q=>({x:lx+q.x*lw,y:q.y*H}));
 cx.restore();if(st.red>0){cx.fillStyle=`rgba(255,40,40,${st.red*.6})`;cx.fillRect(lx,0,lw,H)}if(st.warp!=null)jrWarpFx(cx,st,g,A);cx.strokeStyle='rgba(127,243,255,.35)';cx.lineWidth=2;if(!port&&st.warp==null){cx.beginPath();cx.moveTo(lx,0);cx.lineTo(lx,H);cx.moveTo(lx+lw,0);cx.lineTo(lx+lw,H);cx.stroke()}cx.restore()}
/* warp: the chosen rift opens over the whole screen, colour rings rush past, white flash */
/* gate warp transition (TUM 19 Dec: old one "เหมือนการ์ตูนเกินไป" -> "แสงวาบ ภาพเบลอ เหมือนกำลัง Warp จริงๆ"):
   the scene smears in a zoom blur towards the gate, the destination opens through a SOFT edge (no rings, no outline) with its own zoom blur,
   the edges darken like a tunnel, a white-hot core grows in the gate colours and ends in a white flash (all gradients, no rays).
   3D: the Three.js canvas gets a CSS blur that peaks with the dive (frame loop in jrFly). */
let JR_WCV=null;
function jrWarpFx(cx,st,g,A){const{W,H,lx,lw}=g,w=st.warp,gt=st.wg,c=gt.c,e=Math.min(1,w/.9),ee=e*e*e,x0=lx+gt.fx*lw,y0=.8*H,cxp=x0+(W/2-x0)*ee,cyp=y0+(H/2-y0)*ee,D=Math.hypot(W,H),R=D*.62*ee+30;
 const b=Math.sin(Math.min(1,w/1.15)*Math.PI*.5),tr=cx.getTransform(),d=tr.a||1;
 /* 1. zoom blur of what is already drawn (2D lane / 3D overlay), centred on the gate */
 cx.save();cx.setTransform(1,0,0,1,0,0);const cv=cx.canvas;for(let i=1;i<=4;i++){const z=1+.035*i*b*(1+e);cx.globalAlpha=.32/i*(.4+b);cx.drawImage(cv,cxp*d-cxp*d*z,cyp*d-cyp*d*z,cv.width*z,cv.height*z)}cx.restore();
 /* 2. destination through a soft-edged opening, itself zoom-blurred (offscreen at CSS size) */
 const im=gt.img;if(im.complete&&im.naturalWidth){const ow=Math.ceil(W),oh=Math.ceil(H);if(!JR_WCV)JR_WCV=document.createElement('canvas');const oc=JR_WCV;if(oc.width!==ow||oc.height!==oh){oc.width=ow;oc.height=oh}const o=oc.getContext('2d');o.globalCompositeOperation='source-over';o.globalAlpha=1;o.clearRect(0,0,ow,oh);
  const s0=Math.max(W/im.naturalWidth,H/im.naturalHeight)*(1.45-.35*e);for(let i=0;i<5;i++){const s=s0*(1+i*.06*(1-e*.7)),iw=im.naturalWidth*s,ih=im.naturalHeight*s;o.globalAlpha=i?.28:1;o.drawImage(im,cxp-iw/2,cyp-ih/2,iw,ih)}
  o.globalAlpha=1;o.globalCompositeOperation='destination-in';const m=o.createRadialGradient(cxp,cyp,R*.35,cxp,cyp,R);m.addColorStop(0,'rgba(0,0,0,1)');m.addColorStop(.6,'rgba(0,0,0,.75)');m.addColorStop(1,'rgba(0,0,0,0)');o.fillStyle=m;o.fillRect(0,0,ow,oh);cx.drawImage(oc,0,0,W,H)}
 /* 3. tunnel vignette: edges fall into dark violet as you dive */
 let gr=cx.createRadialGradient(W/2,H/2,Math.min(W,H)*.25,W/2,H/2,D*.6);gr.addColorStop(0,'rgba(6,0,20,0)');gr.addColorStop(.6,`rgba(6,0,20,${.35*b})`);gr.addColorStop(1,`rgba(2,0,8,${.8*b})`);cx.fillStyle=gr;cx.fillRect(0,0,W,H);
 /* 4. white-hot core in the gate colours (several shades) */
 cx.save();cx.globalCompositeOperation='lighter';const cr=(60+D*.32*ee)*(.6+.4*b);gr=cx.createRadialGradient(cxp,cyp,0,cxp,cyp,cr);gr.addColorStop(0,`rgba(255,255,255,${.85*b})`);gr.addColorStop(.25,jrRgba(c[2],.55*b));gr.addColorStop(.55,jrRgba(c[1],.28*b));gr.addColorStop(.8,jrRgba(c[0],.1*b));gr.addColorStop(1,jrRgba(c[0],0));cx.fillStyle=gr;cx.beginPath();cx.arc(cxp,cyp,cr,0,7);cx.fill();cx.restore();
 /* 5. flash: white centre, pale gate tint at the edges */
 const f=Math.max(0,Math.min(1,(w-.82)/.33));if(f>0){gr=cx.createRadialGradient(W/2,H/2,0,W/2,H/2,D*.6);gr.addColorStop(0,`rgba(255,255,255,${f})`);gr.addColorStop(.5,`rgba(250,252,255,${f*.95})`);gr.addColorStop(.8,`rgba(235,245,255,${f*.9})`);gr.addColorStop(1,jrRgba(c[2],f*.55));cx.fillStyle=gr;cx.fillRect(0,0,W,H);if(f>.85){cx.fillStyle=`rgba(255,255,255,${(f-.85)/.15})`;cx.fillRect(0,0,W,H)}}}
const jrRgba=(hex,a)=>{const n=parseInt(hex.slice(1),16);return`rgba(${n>>16&255},${n>>8&255},${n&255},${Math.max(0,Math.min(1,a)).toFixed(3)})`};
function jrBubble(cx,x,y,r,ff){cx.save();const g=cx.createRadialGradient(x,y,r*.1,x,y,r);g.addColorStop(0,'rgba(125,215,255,.78)');g.addColorStop(.78,'rgba(90,195,255,.88)');g.addColorStop(.95,'rgba(225,248,255,.95)');g.addColorStop(1,'rgba(225,248,255,0)');
 cx.shadowColor='rgba(120,215,255,.9)';cx.shadowBlur=r*.7;cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.shadowBlur=0;cx.strokeStyle='rgba(220,246,255,.9)';cx.lineWidth=2;cx.stroke();
 cx.fillStyle='rgba(255,255,255,.95)';cx.beginPath();cx.arc(x-r*.36,y-r*.42,r*.16,0,7);cx.fill();cx.beginPath();cx.arc(x+r*1.05,y-r*.75,r*.22,0,7);cx.fillStyle='rgba(200,240,255,.85)';cx.fill();
 cx.fillStyle='#fff';cx.font=`700 ${Math.round(r*.62)}px ${ff}`;cx.textAlign='center';cx.textBaseline='middle';cx.shadowColor='#1d8fd6';cx.shadowBlur=6;cx.fillText('O₂',x,y+1);cx.restore()}
/* rift gate: destination scene seen through a soft, flickering ring with wisps (TUM 17 Dec reference: no hard frame line) */
function jrPortal(cx,x,y,rx,ry,gt,t,ff,U,a){const[c1,c2,c3]=gt.c,im=gt.img;cx.save();
 cx.save();cx.beginPath();cx.ellipse(x,y,rx,ry,0,0,7);cx.clip();if(im.complete&&im.naturalWidth){const s=Math.max(rx*2/im.naturalWidth,ry*2/im.naturalHeight)*1.05,iw=im.naturalWidth*s,ih=im.naturalHeight*s;cx.drawImage(im,x-iw/2,y+ry-ih*.82,iw,ih)}
 const ig=cx.createRadialGradient(x,y,Math.min(rx,ry)*.55,x,y,Math.max(rx,ry));ig.addColorStop(0,'rgba(20,0,40,0)');ig.addColorStop(1,'rgba(20,0,40,.6)');cx.fillStyle=ig;cx.fillRect(x-rx,y-ry,rx*2,ry*2);cx.restore();
 cx.globalCompositeOperation='lighter';const N=90;for(let i=0;i<N;i++){const an=i/N*Math.PI*2,w=.5+.5*Math.sin(an*5+t*3+i),L=(.12+.22*w*Math.abs(Math.sin(i*12.9898+t*2.1)))*Math.min(rx,ry),c=[c1,c2,c3][i%3];
  const ex=Math.cos(an),ey=Math.sin(an),x0=x+ex*rx*.96,y0=y+ey*ry*.96;cx.strokeStyle=c;cx.globalAlpha=.35+.35*w;cx.lineWidth=1.6;cx.beginPath();cx.moveTo(x0,y0);cx.lineTo(x0+ex*L,y0+ey*L);cx.stroke()}
 cx.globalAlpha=1;[[1.02,c1,10],[.99,c3,6],[1,'rgba(255,255,255,.8)',2.5]].forEach(([k,c,w])=>{cx.strokeStyle=c;cx.lineWidth=w*U*1.4;cx.shadowColor=c;cx.shadowBlur=22*U;cx.beginPath();for(let i=0;i<=48;i++){const an=i/48*Math.PI*2,j=1+.035*Math.sin(an*7+t*6)+.025*Math.sin(an*11-t*4);const px=x+Math.cos(an)*rx*k*j,py=y+Math.sin(an)*ry*k*j;i?cx.lineTo(px,py):cx.moveTo(px,py)}cx.closePath();cx.stroke()});
 cx.globalCompositeOperation='source-over';cx.shadowBlur=0;cx.restore();jrGateLabel(cx,x,y+ry+14*U,gt,ff,U)}
/* gate label: ink sticker (TUM UI rules 17 Dec: bold ink + hard shadow, warm, big Thai, slight tilt). ly = top edge */
function jrGateLabel(cx,x,ly,gt,ff,U){cx.save();const fs=Math.round(26*U),fs2=Math.round(19*U),t1=`${gt.w[0]} ${jrNm(gt.o.n)}`,t2=TX(gt.w[1]);cx.textAlign='center';cx.font=`700 ${fs}px ${ff}`;
 const bw=Math.max(cx.measureText(t1).width,(cx.font=`600 ${fs2}px ${ff}`,cx.measureText(t2).width))+32*U,bh=fs+fs2+22*U;cx.translate(x,ly+bh/2);cx.rotate((gt.fx<.5?-1:1)*.026);
 cx.fillStyle='rgba(0,0,0,.9)';jrRR(cx,-bw/2+6*U,-bh/2+6*U,bw,bh,10*U);cx.fill();cx.fillStyle='#fff3d6';jrRR(cx,-bw/2,-bh/2,bw,bh,10*U);cx.fill();cx.strokeStyle='#120a10';cx.lineWidth=3.5*U;cx.stroke();
 cx.fillStyle='#1a0f14';cx.font=`700 ${fs}px ${ff}`;cx.textBaseline='alphabetic';cx.fillText(t1,0,-bh/2+fs+6*U);cx.fillStyle=gt.c[0]==='#8a4dff'?'#6a2fd6':'#c8243f';cx.font=`600 ${fs2}px ${ff}`;cx.fillText(t2,0,-bh/2+fs+fs2+12*U);cx.restore()}
function jrRR(cx,x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}
/* ---------------- arrival ---------------- */
let JR_HOLD=null;
function jrArrive(o){const run=S.run,n=o.n,pl=PLANETS[run.pi],w=JR_WHAT[n.t]||JR_WHAT.fight,f=run.jfly||{};run.jbg=n.bg;JR_HOLD=[];
 const el=document.createElement('div');el.id='jrarr';el.className='jrarr';document.body.appendChild(el);
 enterNode(o.k,o.j);/* builds the room; startFight waits in JR_HOLD until the card is gone */
 const F=S.f,foe=F&&F.foe&&['fight','elite','gate','crew','boss'].includes(n.t)?F.foe:null,img=foe?hoardImg(foe):'';
 const gain=`<div class="jr-gain"><h3>${TX('ระหว่างทางที่ผ่านมา')}</h3><div><span>${TX('ฟอง O₂ ระหว่างทาง')}</span><b class="g">+${f.o2|0}</b></div><div><span>${TX('หลบหินลาวา')}</span><b>${Math.max(0,(f.rocks|0)-(f.hits|0))}/${f.rocks|0}</b></div>${f.bonus?`<div><span>${TX('ไม่โดนเลย (โบนัส)')}</span><b class="g">O₂ +${f.bonus}</b></div>`:''}</div>`;
 el.innerHTML=`<div class="jr-abg" style="background-image:url(${jrImg(n.bg)})"></div>${gain}<div class="jr-ttl"><small>📍 ${TX('ชั้น')} ${o.k+1} · ${E(TX(pl.n))}</small><h1>${E(jrNm(n))}</h1><i></i></div>
 ${foe?`<div class="jr-foe"><em>${w[0]} ${TX(n.t==='boss'?'บอสรออยู่!':'ศัตรูขวางทาง!')}</em><div class="ph" style="background-image:url(${img})"></div><b>${E(foe.name||'')}</b></div>`:`<div class="jr-foe calm"><em>${w[0]} ${TX(w[1])}</em><b>${n.t==='rest'?TX('พักหายใจ · O₂ +15'):''}</b></div>`}`;
 {const ln=!f.hits&&f.rocks?['thumbsup','ไม่โดนเลย! ได้ O₂ โบนัส +4 ค่ะ']:(f.o2|0)>=6?['happy','เก็บฟองได้เยอะมาก! O₂ +'+(f.o2|0)]:(f.hits|0)>=2?['worried','โดนหินไป '+f.hits+' ลูก... ระวังหน่อยนะคะ']:n.t==='rest'?['happy','พักหายใจกันก่อนค่ะ']:['friendly','ถึงแล้วค่ะ! สู้ๆ นะ'];el.insertAdjacentHTML('beforeend',jrNova(ln[0],ln[1],'arr'))}
 requestAnimationFrame(()=>el.classList.add('in'));
 const go=()=>{if(!el.isConnected)return;el.classList.add('out');setTimeout(()=>{el.remove();const h=JR_HOLD;JR_HOLD=null;(h||[]).forEach(f=>f())},350)};
 setTimeout(go,foe?2300:1500);el.addEventListener('pointerdown',()=>setTimeout(go,200))}
{const f0=startFight;startFight=function(){if(JR_HOLD){const a=arguments,t=this;JR_HOLD.push(()=>f0.apply(t,a));return}return f0.apply(this,arguments)}}
/* hooks: tap a lit node / ออกเดินทาง / SPACE on the map = fly */
{const a0=act;act=function(a,b){if(S.run&&jrOn(S.run)&&S.screen==='cmap'&&!window.__auto){if(a==='cnode'){jrFly(+b.j);return}if(a==='jrgo'){jrFly(b&&b.j!=null?+b.j:null);return}}return a0.apply(this,arguments)}}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.code!=='Space'||e.repeat||JF||S.screen!=='cmap'||!S.run||!jrOn(S.run)||document.getElementById('jrarr'))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;e.preventDefault();jrFly(null)});

/* medic kit: white case, red cross, thick ink outline + hard shadow (UI rule), soft green halo in several shades */
function jrMed(cx,x,y,s,t){cx.save();cx.translate(x,y);cx.rotate(Math.sin(t*2.2)*.12);const r=s*.5;
 const g=cx.createRadialGradient(0,0,r*.4,0,0,r*1.7);g.addColorStop(0,'rgba(140,255,190,.45)');g.addColorStop(.5,'rgba(80,230,170,.2)');g.addColorStop(.8,'rgba(60,200,255,.08)');g.addColorStop(1,'rgba(60,200,255,0)');
 cx.fillStyle=g;cx.beginPath();cx.arc(0,0,r*1.7,0,7);cx.fill();
 const w=s*.86,h=s*.7,rr=s*.14,lw=Math.max(2.5,s*.06);const box=(ox,oy)=>{cx.beginPath();cx.roundRect?cx.roundRect(-w/2+ox,-h/2+oy,w,h,rr):cx.rect(-w/2+ox,-h/2+oy,w,h)};
 cx.fillStyle='rgba(0,0,0,.75)';box(lw*1.4,lw*1.4);cx.fill();
 const bg=cx.createLinearGradient(0,-h/2,0,h/2);bg.addColorStop(0,'#ffffff');bg.addColorStop(.6,'#eef3f6');bg.addColorStop(1,'#c9d3da');cx.fillStyle=bg;box(0,0);cx.fill();cx.lineWidth=lw;cx.strokeStyle='#120a10';cx.stroke();
 cx.fillStyle='#120a10';cx.fillRect(-w*.16,-h/2-s*.12,w*.32,s*.12);/* handle */
 const c=s*.13,L=s*.27;cx.fillStyle='#ff3b4a';cx.beginPath();cx.rect(-c,-L,c*2,L*2);cx.rect(-L,-c,L*2,c*2);cx.fill();cx.lineWidth=lw*.6;cx.stroke();
 cx.restore()}
/* No.37 in the flight: a dark backing + cyan rim glow so the hero reads on bright lava; charge ring; heavy-slash crescent; rock shatter */
function jrHero(cx,st,A,x,y,U,toScr,in3d){const f=A.hero[Math.floor(st.t*12)%8],hs=150*U*(st.warp!=null?Math.max(0,1-st.warp*1.6):1);if(hs<2)return;
 const full=st.chgOn&&st.chg>=JR_CH,pc=jrChgK(st);
 /* backing: dark pool under the hero, then a cyan->white ground ring (several shades, no rays) */
 cx.save();cx.translate(x,y+hs*.18);cx.scale(1,.55);let g=cx.createRadialGradient(0,0,0,0,0,hs*.75);g.addColorStop(0,'rgba(8,4,16,.62)');g.addColorStop(.6,'rgba(8,4,16,.35)');g.addColorStop(1,'rgba(8,4,16,0)');cx.fillStyle=g;cx.beginPath();cx.arc(0,0,hs*.75,0,7);cx.fill();
 const rc=full?['255,214,102','255,170,60']:['120,235,255','80,180,255'];g=cx.createRadialGradient(0,0,hs*.3,0,0,hs*.62);g.addColorStop(0,`rgba(${rc[0]},0)`);g.addColorStop(.55,`rgba(${rc[0]},.32)`);g.addColorStop(.75,`rgba(255,255,255,.18)`);g.addColorStop(.88,`rgba(${rc[1]},.14)`);g.addColorStop(1,`rgba(${rc[1]},0)`);
 cx.fillStyle=g;cx.beginPath();cx.arc(0,0,hs*.62,0,7);cx.fill();cx.restore();
 /* charge ring: fills cyan -> gold, pulses when ready */
 if(st.chgOn&&st.chg>JR_CHD){/* same charge gauge as the fight HUD (proto/star-hoard chgDraw, TUM 18 Dec): blade glow + orbiting sparks, 5 slanted segments in a chamfered box under the feet, cyan -> gold, label below */
  const H=cx.canvas.height/(cx.getTransform().d||1),S=U*.9,f=pc,col=full?'#ffd76a':'#7ff3ff',bx=x+70*S,by=y-12*S,gr=(full?70:46)*S;cx.save();cx.globalCompositeOperation='lighter';const rg=cx.createRadialGradient(bx,by,0,bx,by,gr);rg.addColorStop(0,full?'rgba(255,225,120,.85)':'rgba(127,243,255,.55)');rg.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=rg;cx.beginPath();cx.arc(bx,by,gr,0,7);cx.fill();
  cx.fillStyle=col;for(let i=0;i<(full?10:6);i++){const a=i*.63+st.t*(full?6:3),rr=gr*.65*(.5+.5*((i*37)%10)/10);cx.globalAlpha=.8;cx.beginPath();cx.arc(bx+Math.cos(a)*rr,by+Math.sin(a)*rr,2.6*S,0,7);cx.fill()}cx.restore();
  const n=5,sw=30*S,sh=13*S,gap=6*S,w=n*(sw+gap)-gap,x0=x-w/2,pad=7*S,k=9*S,fsz=Math.round((full?34:27)*S)+6,y0=Math.min(y+hs*.55,H-sh-pad*2-fsz*1.3);cx.save();cx.fillStyle='rgba(5,9,20,.72)';cx.strokeStyle=full?'rgba(255,215,106,.9)':'rgba(127,243,255,.7)';cx.lineWidth=2;
  cx.beginPath();cx.moveTo(x0-pad+k,y0-pad);cx.lineTo(x0+w+pad,y0-pad);cx.lineTo(x0+w+pad,y0+sh+pad-k);cx.lineTo(x0+w+pad-k,y0+sh+pad);cx.lineTo(x0-pad,y0+sh+pad);cx.lineTo(x0-pad,y0-pad+k);cx.closePath();cx.fill();cx.stroke();if(full){cx.shadowColor='#ffb000';cx.shadowBlur=14}
  for(let i=0;i<n;i++){const on=(i+1)/n<=f+1e-6,xx=x0+i*(sw+gap);cx.fillStyle=on?col:'rgba(127,243,255,.16)';cx.beginPath();cx.moveTo(xx+6*S,y0);cx.lineTo(xx+sw,y0);cx.lineTo(xx+sw-6*S,y0+sh);cx.lineTo(xx,y0+sh);cx.closePath();cx.fill()}cx.shadowBlur=0;
  const tx=TX(full?'ปล่อย = ฟันหนัก!':'ชาร์จ… ค้างไว้'),ty=y0+sh+pad+fsz*1.05;cx.textAlign='center';cx.font=`800 ${fsz}px ${A.ff}`;cx.lineWidth=5;cx.strokeStyle='rgba(5,9,20,.9)';cx.strokeText(tx,x,ty);cx.fillStyle=col;if(full){cx.shadowColor='#ffb000';cx.shadowBlur=16}cx.fillText(tx,x,ty);cx.restore()}
 /* sprite with a rim glow */
 if(f.complete&&f.naturalWidth){cx.save();cx.translate(x,y);cx.rotate(Math.max(-.35,Math.min(.35,st.vx*.35))+(st.dash>0?st.dir*.25:0));if(st.inv>0&&!st.dash&&Math.floor(st.t*20)%2)cx.globalAlpha=.45;
  cx.shadowColor=full?'rgba(255,214,102,.95)':'rgba(150,240,255,.9)';cx.shadowBlur=16*U;cx.drawImage(f,-hs/2,-hs/2,hs,hs);cx.shadowColor='rgba(255,255,255,.55)';cx.shadowBlur=5*U;cx.drawImage(f,-hs/2,-hs/2,hs,hs);cx.restore()}
 /* heavy-slash crescent = the fight's heavy slash (proto/star-hoard chgDraw, TUM 17 Dec 22:42 "ใช้แบบใน Battle"): gold half-moon facing forward,
    needle tips, white core, layered echo slivers; opens in ~2 frames, holds, then thins away over 0.42 s */
 /* quick slash = the fight's plain slash, copied 1:1 (proto/star-hoard drawSlash, SWON branch; TUM 19 Dec "ให้เหมือนใน Battle ผู้เล่นจะได้ไม่งง"):
    cyan half-moon facing forward, drawn up to where the blade is (sweeps right -> left), white core, thin orange echo outside, then thins away. 0.20 s (SLF). */
 if(st.lsf>0){const u=1-st.lsf/JR_SLF,u0=JR_SWK[1];if(u>=u0){const S=U,k=(u-u0)/(1-u0),R=118*S,W0=42*S,span=Math.PI*1.02,rim=4.5*S,col='#3fe6ff',ecol='#ff9a3d',a=-Math.PI/2;
  const lu=Math.sin(Math.PI*Math.min(1,u*1.4))*12*S,ccx=x+Math.cos(a)*lu-Math.cos(a)*R*.1,ccy=y-hs*.12+Math.sin(a)*lu-Math.sin(a)*R*.1;
  const h2=span/2,bd=Math.max(-h2,Math.min(h2,jrSwDeg(u)*Math.PI/180)),th0=bd,th1=h2;
  const thin=k<.35?1:Math.max(0,1-(k-.35)/.65),W=W0*Math.pow(thin,1.3),sc=.92+.08*Math.min(1,k/.12);
  if(th1-th0>=.05&&W>=.6*S){cx.save();cx.globalAlpha=Math.min(1,thin*1.6);cx.shadowColor=col;cx.shadowBlur=10*S;jrCres(cx,ccx,ccy,a,R*sc,W,span,th0,th1,col);cx.shadowBlur=0;
   if(W>rim*1.8)jrCres(cx,ccx,ccy,a,R*sc-rim,W-rim*1.7,span*.97,th0*.97,th1*.97,'#ffffff');
   if(k>.18&&k<.85){const ek=(k-.18)/.67;cx.globalAlpha=(1-ek)*.9;jrCres(cx,ccx,ccy,a-.08,R*1.14,7*S*(1-ek*.6),span*.8,-span*.4,span*.4,ecol)}cx.restore()}}}
 if(st.hvf>0){const S=U,k=1-st.hvf/.42,op=Math.min(1,k/.08),thin=k<.3?1:Math.max(0,1-(k-.3)/.7),R=(150+22*op)*S,W=46*S*Math.pow(thin,1.2),sp=2.05,hs2=sp/2,a=-Math.PI/2,ccx=x,ccy=y+R*.22-hs*.1;
  cx.save();for(const[da,rk,wk,sk,o,c]of[[.1,1.13,.34,.74,.42,'#c98a00'],[-.08,.84,.36,.66,.45,'#c98a00'],[.16,.72,.24,.46,.35,'#a87000'],[.3,.97,.09,.42,.9,'#fff1b0'],[.36,.9,.08,.34,.85,'#ffd23d'],[.42,1.04,.07,.3,.8,'#ffe28a']]){cx.globalAlpha=o*Math.min(1,thin*1.5);jrCres(cx,ccx,ccy,a+da,R*rk,W*wk,sp*sk,-hs2*sk,hs2*sk,c)}
  cx.globalAlpha=Math.min(1,thin*1.6);cx.shadowColor='#ffb000';cx.shadowBlur=18*S;jrCres(cx,ccx,ccy,a,R,W,sp,-hs2,hs2,'#ffd23d');cx.shadowBlur=0;const rim=7*S;if(W>rim*1.8)jrCres(cx,ccx,ccy,a,R-rim,W-rim*1.7,sp*.96,-hs2*.96,hs2*.96,'#ffffff');cx.restore()}
 /* shatter: queued breaks become screen-space shards + a flash */
 if(in3d){st.brkq.length=0}/* 3D scene does its own chunks/smoke/light */
 while(st.brkq.length){const q=st.brkq.shift(),p=toScr(q);if(!p)continue;const n=16;st.shards.push({fl:1,x:p.x,y:p.y,t:0});
  for(let i=0;i<n;i++){const a=Math.random()*6.283,v=(220+Math.random()*420)*U;st.shards.push({x:p.x,y:p.y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-160*U,r:Math.random()*6,vr:(Math.random()-.5)*14,s:(14+Math.random()*20)*U*q.s,t:0,l:.55+Math.random()*.35,
   pts:[0,1,2,3,4].map(j=>{const b=j*1.26+Math.random()*.6;return[Math.cos(b)*(.6+Math.random()*.5),Math.sin(b)*(.6+Math.random()*.5)]}),c:Math.random()<.5?'#5a2a18':'#7a3a1c',e:i%3===0})}
  st.pop=(st.pop||[]);}
 const dt=st._rdt||.016;if(st.hvf>0)st.hvf=Math.max(0,st.hvf-dt);if(st.lsf>0&&!st.lsfHold)st.lsf=Math.max(0,st.lsf-dt);st.shards=st.shards.filter(p=>(p.t+=dt)<(p.fl?.3:p.l));
 st.shards.forEach(p=>{if(p.fl){const k=p.t/.3,R=(30+90*k)*U;const g=cx.createRadialGradient(p.x,p.y,0,p.x,p.y,R);g.addColorStop(0,`rgba(255,255,240,${.9*(1-k)})`);g.addColorStop(.35,`rgba(255,200,90,${.6*(1-k)})`);g.addColorStop(.7,`rgba(255,110,30,${.25*(1-k)})`);g.addColorStop(1,'rgba(255,80,20,0)');cx.fillStyle=g;cx.beginPath();cx.arc(p.x,p.y,R,0,7);cx.fill();return}
  p.vy+=900*U*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.vr*dt;const al=1-p.t/p.l;cx.save();cx.globalAlpha=al;cx.translate(p.x,p.y);cx.rotate(p.r);
  if(p.e){cx.fillStyle='#ffd27a';cx.shadowColor='#ff8a2a';cx.shadowBlur=8*U;cx.beginPath();cx.arc(0,0,p.s*.22,0,7);cx.fill()}
  else{cx.beginPath();p.pts.forEach((q,j)=>j?cx.lineTo(q[0]*p.s,q[1]*p.s):cx.moveTo(q[0]*p.s,q[1]*p.s));cx.closePath();cx.fillStyle='#1c0f0b';cx.fill();cx.shadowColor='#ff7a1a';cx.shadowBlur=10*U;cx.lineWidth=2.5*U;const sg=cx.createLinearGradient(-p.s,0,p.s,0);sg.addColorStop(0,'#ff6a1a');sg.addColorStop(.5,'#ffd27a');sg.addColorStop(1,'#ff9a2e');cx.strokeStyle=sg;cx.stroke()}/* black basalt chunk with glowing lava edges, like the rocks */cx.restore()})}

/* ---------- flight set pieces (TUM 17 Dec 22:18 "อุปสรรคหลากหลาย 5-7 แบบ", chose all 7) ----------
   Each leg: opening = rocks + bubbles, middle = one set piece (never the same as the last leg), ending = one short extra + rocks.
   Rocks / fires / walls are kept out of the set-piece windows. All need only move (+ SPACE dash / heavy slash), every one is announced by a banner. */
const JR_SPN={cur:['ม่านไฟ!','ลอดช่องให้ทัน'],bld:['หินยักษ์กลิ้ง!','หลบไปฝั่งที่ว่าง'],sq:['ทางแคบ!','บินตามทางลาวา'],met:['อุกาบาตไฟ!','ดูเส้นเตือน แล้วหลบ'],heat:['คลื่นความร้อน!','ลอดวงแหวนทอง 2 วง']};
function jrHurt(st,sh){st.hits++;st.inv=.9;st.shake=sh||.45;st.red=.35;st.combo=0;JRS.hit()}
function jrPlan(st,dur,rr,run){const all=['cur','bld','sq','met','heat'];const last=run.jrSp;const pool=all.filter(k=>k!==last);const fq=JR_Q.get('jrsp'),mid=all.includes(fq)?fq:pool[Math.floor(rr()*pool.length)];/* ?jrsp=cur|bld|sq|met|heat forces the middle set piece (testing) */run.jrSp=mid;
 const ex=['cur','bld','met'].filter(k=>k!==mid);const end=ex[Math.floor(rr()*ex.length)];st.ob=[];st.ban=[];const W=[];
 const add=(k,t0,big)=>{let a=t0,b=t0;
  if(k==='cur'){const n=big?2:1;for(let i=0;i<n;i++){st.ob.push({k,t:t0+i*1.9,ph:rr()*6,w:.27});b=t0+i*1.9}}
  else if(k==='bld'){const n=big?2:1;let side=rr()<.5;for(let i=0;i<n;i++){st.ob.push({k,t:t0+i*1.7,x:side?.3:.7,r:.29,sp:rr()<.5?-1:1});side=!side;b=t0+i*1.7}}
  else if(k==='sq'){const ph=rr()*6;b=t0+3;st.ob.push({k,t0,t1:b,ph});for(let t=t0+.35;t<b-.2;t+=.45)st.bubs.push({t,x:jrSqC(st.ob[st.ob.length-1],t),got:0})}
  else if(k==='met'){/* fire meteors (TUM 22:57, replaces fire bats): straight lines down a lane, warned by a glowing line on the floor; dodge sideways, heavy slash breaks one */
   const n=big?2:1;let px=.5;for(let w=0;w<n;w++)for(let i=0;i<3;i++){const t=t0+w*1.7+i*.45;let x;do{x=.15+rr()*.7}while(Math.abs(x-px)<.22);px=x;st.ob.push({k,t,x,ph:rr()*6});b=t}}
  else if(k==='heat'){b=t0+4;const rg=[0,1,2].map(i=>({t:t0+1+i*1.15,x:.2+rr()*.6,got:0}));st.ob.push({k,t0,t1:b,rg})}
  W.push([a,b]);st.ban.push({t:a,k})};
 add(mid,Math.max(4.2,dur*.3),1);add(end,dur-5.2,0);return W}
const jrSqC=(o,t)=>.5+.24*Math.sin(o.ph+(t-o.t0)*1.9);
const jrCurG=(o,t)=>.5+.3*Math.sin(o.ph+t*1.7);
function jrObsStep(st,dt,hy){if(!st.ob)return;const T=st.t;
 st.ob.forEach(o=>{
  if(o.k==='cur'){if(!o.done&&T>=o.t){o.done=1;const g=jrCurG(o,T);if(Math.abs(st.x-g)>o.w/2-.035&&st.inv<=0)jrHurt(st,.5);else JRS.near()}}
  else if(o.k==='bld'){if(!o.done&&T>=o.t){o.done=1;if(Math.abs(st.x-o.x)<o.r&&st.inv<=0)jrHurt(st,.6);else{JRS.near();if(st.dash>0||st.dcd>.55){st.o2+=2;st.pop=(st.pop||[]).concat([{x:st.x,y:hy,t:0,txt:'PERFECT! O₂ +2'}])}}}}
  else if(o.k==='sq'){if(T>o.t0&&T<o.t1&&st.inv<=0&&Math.abs(st.x-jrSqC(o,T))>.19-.035)jrHurt(st,.35)}
  else if(o.k==='met'){const d=o.t-T;if(o.dead||o.hit)return;
   if(st.sl>.1&&d>-.03&&d<.25&&Math.abs(o.x-st.x)<.2){o.dead=1;st.cut++;st.brkq.push({x:o.x,y:hy-d*1.1,dtt:d,s:.7,bat:1});(st.brk3=st.brk3||[]).push({x:o.x,dtt:d,s:.7,bat:1});st.hs=.06;JRS.crack();return}
   if(Math.abs(d)<.04&&Math.abs(o.x-st.x)<.085&&st.inv<=0){o.hit=1;jrHurt(st,.6)}}
  else if(o.k==='heat'){o.rg.forEach(r=>{if(!r.got&&Math.abs(r.t-T)<.06&&Math.abs(r.x-st.x)<.14){r.got=1;JRS.pop(3)}});
   if(!o.done&&T>o.t1){o.done=1;const n=o.rg.filter(r=>r.got).length;if(n<2)jrHurt(st,.4);else{st.o2+=2;st.pop=(st.pop||[]).concat([{x:st.x,y:hy,t:0,txt:'หนีพ้น! O₂ +2'}])}}}})}
/* overlay drawing, same for 2D (lane maths) and 3D (projected): pt(x,d) -> {x,y,s} with s = lane width in px at that depth */
function jrObsDraw(cx,st,pt,U,A,W,H,maxD){if(!st.ob)return;const T=st.t,dt=st._rdt||.016;cx.save();
 const far=[...st.ob].sort((a,b)=>((b.t||b.t0)-(a.t||a.t0)));
 far.forEach(o=>{
  if(o.k==='cur'){const d=o.t-T;if(d<-.25||d>maxD)return;const a=pt(0,d),b=pt(1,d);if(!a||!b)return;const s=b.x-a.x,g=jrCurG(o,T),hw=o.w/2,al=Math.min(1,(maxD-d)/.6)*(d<0?Math.max(0,1+d/.25):1);
   /* wall of real fire (TUM 22:44: like the burn on enemies): flame tongues rise from the floor line except in the gap */
   const fp=o.fp||(o.fp=[]),lo=s<120;o.em=(o.em||0)+dt*(lo?90:420);while(o.em>=1&&fp.length<(lo?140:460)){o.em--;let u;do{u=-.08+Math.random()*1.16}while(Math.abs(u-g)<hw+.01);const q=Math.random();
    if(q<.8)fp.push({k:0,u,y:-Math.random()*.03,vx:(Math.random()-.5)*.05,vy:-(.7+.55*Math.random()),t:0,l:.5+.35*Math.random(),r:.05+.045*Math.random(),ph:Math.random()*6});
    else if(q<.92)fp.push({k:1,u,y:-.05,vx:(Math.random()-.5)*.25,vy:-(.8+.6*Math.random()),t:0,l:.6+.6*Math.random(),r:.0035+.003*Math.random(),ph:Math.random()*6});
    else fp.push({k:2,u,y:-.28-Math.random()*.08,vx:(Math.random()-.5)*.04,vy:-(.15+.1*Math.random()),t:0,l:1+.5*Math.random(),r:.06+.04*Math.random(),ph:0})}
   cx.save();cx.globalAlpha=al;const X=u=>a.x+u*s;
   /* heat glow along the base, darker in the gap */const S1=jrFlSpr();cx.globalCompositeOperation='lighter';[[-.12,g-hw],[g+hw,1.12]].forEach(([u0,u1])=>{if(u1-u0<.02)return;cx.globalAlpha=al*.7;cx.drawImage(S1.cool,X(u0)-s*.04,a.y-s*.2,X(u1)-X(u0)+s*.08,s*.28);cx.globalAlpha=al*.45;cx.drawImage(S1.hot,X(u0),a.y-s*.07,X(u1)-X(u0),s*.1)});cx.globalAlpha=al;
   jrFlames(cx,fp,X,a.y,s,dt,u=>Math.abs(u-g)<hw);cx.restore()}
  else if(o.k==='bld'){const d=o.t-T;if(d<-.25||d>maxD)return;const c=pt(o.x,d);if(!c)return;const r=o.r*c.s,im=A.rockI&&A.rockI[0]||JR_IMG['art/warp/lava_1.webp']||jrIm('art/warp/lava_1.webp');cx.globalAlpha=Math.min(1,(maxD-d)/.6);
   const sh=cx.createRadialGradient(c.x,c.y,0,c.x,c.y,r*1.1);sh.addColorStop(0,'rgba(0,0,0,.55)');sh.addColorStop(1,'rgba(0,0,0,0)');cx.fillStyle=sh;cx.beginPath();cx.ellipse(c.x,c.y,r*1.1,r*.35,0,0,7);cx.fill();
   cx.save();cx.translate(c.x,c.y-r*.85);cx.rotate(-T*3*o.sp);if(im.complete&&im.naturalWidth){cx.shadowColor='rgba(255,110,30,.8)';cx.shadowBlur=r*.25;cx.drawImage(im,-r,-r,r*2,r*2)}cx.restore();cx.globalAlpha=1}
  else if(o.k==='sq'){const ta=Math.max(T-.8,o.t0),tb=Math.min(o.t1,T+maxD);if(tb<=ta)return;const N=16,L=[],Rr=[];for(let i=0;i<=N;i++){const tt=ta+(tb-ta)*i/N,d=tt-T,c=jrSqC(o,tt),p0=pt(-.7,d),p1=pt(c-.19,d),p2=pt(c+.19,d),p3=pt(1.7,d);if(!p0||!p1||!p2||!p3)continue;L.push([p0,p1]);Rr.push([p2,p3])}
   if(L.length<2)return;const wall=(arr,inner,outer)=>{cx.beginPath();arr.forEach((q,i)=>i?cx.lineTo(q[outer].x,q[outer].y):cx.moveTo(q[outer].x,q[outer].y));for(let i=arr.length-1;i>=0;i--){const q=arr[i][inner];cx.lineTo(q.x,q.y-q.s*0)}cx.closePath();
     const g=cx.createLinearGradient(0,arr[arr.length-1][0].y,0,arr[0][0].y);g.addColorStop(0,'rgba(28,14,10,.6)');g.addColorStop(1,'rgba(28,14,10,.95)');cx.fillStyle=g;cx.fill();
     cx.beginPath();arr.forEach((q,i)=>{const p=q[inner];i?cx.lineTo(p.x,p.y):cx.moveTo(p.x,p.y)});cx.lineWidth=6*U;cx.strokeStyle='#120a10';cx.stroke();const eg=cx.createLinearGradient(0,arr[arr.length-1][0].y,0,arr[0][0].y);eg.addColorStop(0,'rgba(255,120,30,.4)');eg.addColorStop(.6,'#ff8a2a');eg.addColorStop(1,'#ffd27a');cx.lineWidth=3*U;cx.strokeStyle=eg;cx.stroke()};
   wall(L,1,0);wall(Rr,0,1)}
  else if(o.k==='met'){const d=o.t-T;if(d<-.25)return;const S0=jrMetSpr(),mp=st.mp||(st.mp=[]);
   /* warning line along its lane on the floor: multi-shade glow that brightens as it comes (no solid line) */
   if(d<3&&d>0&&!o.dead){const k=1-d/3,a0=pt(o.x,0),a1=pt(o.x,Math.min(maxD,d*JR_MV));if(a0&&a1){const g=cx.createLinearGradient(a0.x,a0.y,a1.x,a1.y);g.addColorStop(0,`rgba(255,90,30,${.05+.35*k})`);g.addColorStop(.5,`rgba(255,150,50,${.1+.3*k})`);g.addColorStop(1,'rgba(255,200,90,0)');
     cx.globalCompositeOperation='lighter';cx.strokeStyle=g;cx.lineCap='round';[[a0.s*.16,.35],[a0.s*.07,.8]].forEach(([w,al])=>{cx.globalAlpha=al;cx.lineWidth=w;cx.beginPath();cx.moveTo(a0.x,a0.y);cx.lineTo(a1.x,a1.y);cx.stroke()});cx.globalAlpha=1;cx.globalCompositeOperation='source-over'}}
   /* the fireball itself flies JR_MV x faster than the scroll so it rushes in; puffs left behind form the fire trail (Trial storm fireball) */
   const dv=d*JR_MV;if(o.dead||d<-.05||dv>maxD)return;const c=pt(o.x,Math.max(0,dv));if(!c)return;const z=c.s*.11,hx=c.x,hy=c.y-z*1.1,al=o.hit?.4:Math.min(1,(maxD-dv)/.5);
   const lo=z<10;o.em=(o.em||0)+dt*(lo?40:90);while(o.em>=1){o.em--;mp.push({k:'f',x:hx+(Math.random()-.5)*z*.6,y:hy+(Math.random()-.5)*z*.6,vx:(Math.random()-.5)*z*.8,vy:-(z*.4+Math.random()*z*.8),t:0,l:.5+.4*Math.random(),r:z*(.55+.35*Math.random())});if(Math.random()<.5)mp.push({k:'e',x:hx,y:hy,vx:(Math.random()-.5)*z*7,vy:(Math.random()-.8)*z*6,t:0,l:.4+.5*Math.random(),r:Math.max(1,z*.07)})}
   o.hd={x:hx,y:hy,z,al}}
  else if(o.k==='heat'){const I=Math.max(0,Math.min(1,(T-o.t0+.6)/(o.t1-o.t0)))*(T>o.t1?Math.max(0,1-(T-o.t1)*2):1);if(I<=0)return;const got=o.rg.filter(r=>r.got).length;const hh=H*(.12+.3*I)*(1-got*.22);
   const g=cx.createLinearGradient(0,H,0,H-hh);g.addColorStop(0,`rgba(255,70,20,${.6*I})`);g.addColorStop(.4,`rgba(255,140,40,${.3*I})`);g.addColorStop(.8,`rgba(255,200,90,${.1*I})`);g.addColorStop(1,'rgba(255,200,90,0)');cx.fillStyle=g;cx.fillRect(0,H-hh,W,hh);
   /* no horizontal heat lines: TUM rule, no grid-like horizontal lines in the flight */
   o.rg.forEach(r=>{const d=r.t-T;if(r.got||d<-.1||d>maxD)return;const c=pt(r.x,d);if(!c)return;const rr=c.s*.14;cx.save();cx.translate(c.x,c.y-rr*1.05);cx.globalAlpha=Math.min(1,(maxD-d)/.6);/* bigger, thin, soft multi-shade ring (TUM 22:44), no ink outline */
    const ring=(w,cs,blur)=>{const rg=cx.createLinearGradient(-rr,-rr,rr,rr);cs.forEach((c,i)=>rg.addColorStop(i/(cs.length-1),c));cx.shadowColor='rgba(255,200,90,.85)';cx.shadowBlur=blur;cx.lineWidth=w;cx.strokeStyle=rg;cx.beginPath();cx.ellipse(0,0,rr,rr*1.05,0,0,7);cx.stroke()};
    ring(rr*.16,['rgba(255,120,30,.0)','rgba(255,150,50,.35)','rgba(255,210,110,.25)','rgba(255,120,30,.05)'],rr*.5);ring(rr*.06,['#fff6d8','#ffe08a','#ffb347','#ff8a2a','#ffd27a','#fff3c0'],rr*.25);ring(rr*.02,['#ffffff','#fff1c0','#ffffff'],0);cx.restore()})}});
 /* fire meteor trails + heads (ported from the Trial board storm fireball, 25b-trial-board.js bdFxLoop) */
 if(st.mp&&st.mp.length){const S0=jrMetSpr(),mp=st.mp;for(let i=mp.length-1;i>=0;i--){const p=mp[i];p.t+=dt;if(p.t>=p.l){mp.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=.97;p.vy*=.97}
  cx.globalCompositeOperation='source-over';for(const p of mp){const a=p.t/p.l;if(p.k==='f'&&a>.35){const r=p.r*(1.1+1.3*a);cx.globalAlpha=.7*Math.min(1,(a-.35)*4)*(1-a);cx.drawImage(S0.smoke,p.x-r,p.y-r,2*r,2*r)}}
  cx.globalCompositeOperation='lighter';for(const p of mp){const a=p.t/p.l;if(p.k==='f'&&a<.6){const r=p.r*(.7+1.5*a);cx.globalAlpha=.9*(1-a/.6);cx.drawImage(a<.12?S0.hot:a<.3?S0.puff:S0.puff2,p.x-r,p.y-r,2*r,2*r)}}
  for(const p of mp)if(p.k==='e'){const a=p.t/p.l;cx.globalAlpha=1-a;cx.fillStyle=a<.3?'#fff4c0':'#ffa040';cx.beginPath();cx.arc(p.x,p.y,p.r,0,7);cx.fill()}}
 st.ob.forEach(o=>{if(o.k!=='met'||!o.hd||o.dead)return;const h=o.hd;o.hd=null;const S0=jrMetSpr(),z=h.z;cx.globalAlpha=h.al;cx.globalCompositeOperation='lighter';cx.drawImage(S0.cool,h.x-z*2.6,h.y-z*2.6,z*5.2,z*5.2);
  cx.globalCompositeOperation='source-over';const g=cx.createRadialGradient(h.x-z*.2,h.y-z*.25,z*.05,h.x,h.y,z*.75);g.addColorStop(0,'#5a2a14');g.addColorStop(.6,'#2a120a');g.addColorStop(1,'#120806');cx.fillStyle=g;cx.beginPath();cx.arc(h.x,h.y,z*.7,0,7);cx.fill();
  cx.globalCompositeOperation='lighter';cx.globalAlpha=h.al*.8;cx.drawImage(S0.hot,h.x-z*.85+z*.12,h.y-z*.85+z*.15,z*1.7,z*1.7)});
 cx.globalCompositeOperation='source-over';cx.globalAlpha=1;
 /* banner 1.5 s before each set piece: cream card, bold ink, coral title (UI rule: big Thai, 2-4 words) */
 (st.ban||[]).forEach(b=>{const k=(T-(b.t-1.7))/1.7;if(k<0||k>1.15)return;const nm=JR_SPN[b.k];const fz=Math.round(Math.max(26,38*U)),y=H*.27;cx.save();cx.globalAlpha=Math.min(1,k*5,(1.15-k)*6);cx.translate(W/2,y);cx.rotate(-.025);cx.font=`800 ${fz}px ${A.ff}`;
  const w1=cx.measureText(TX(nm[0])).width;cx.font=`600 ${Math.round(fz*.55)}px ${A.ff}`;const w2=cx.measureText(TX(nm[1])).width;const bw=Math.max(w1,w2)+fz*1.2,bh=fz*2.15;
  cx.fillStyle='rgba(0,0,0,.85)';cx.fillRect(-bw/2+6,-bh/2+6,bw,bh);cx.fillStyle='#fff3d6';cx.fillRect(-bw/2,-bh/2,bw,bh);cx.lineWidth=4;cx.strokeStyle='#120a10';cx.strokeRect(-bw/2,-bh/2,bw,bh);
  cx.textAlign='center';cx.fillStyle='#ff5a4e';cx.font=`800 ${fz}px ${A.ff}`;cx.fillText(TX(nm[0]),0,-fz*.05);cx.fillStyle='#120a10';cx.font=`600 ${Math.round(fz*.55)}px ${A.ff}`;cx.fillText(TX(nm[1]),0,fz*.72);cx.restore()});
 cx.restore()}

function jrCres(g,cx,cy,a,R,W,span,th0,th1,fill){const N=28;g.beginPath();for(let i=0;i<=N;i++){const th=th0+(th1-th0)*i/N;g.lineTo(cx+Math.cos(a+th)*R,cy+Math.sin(a+th)*R)}for(let i=N;i>=0;i--){const th=th0+(th1-th0)*i/N,t=th/(span/2),w=W*Math.pow(Math.max(0,1-t*t),.85);g.lineTo(cx+Math.cos(a+th)*(R-w),cy+Math.sin(a+th)*(R-w))}g.closePath();g.fillStyle=fill;g.fill()}/* same as the fight's crescent() */

/* fire particles from the fight's burn effect (proto/star-hoard burnFx, TUM 16 Dec): additive teardrop flame tongues (white-yellow core cooling to deep red),
   sparks, dark smoke. List items use local units (u across, y up = negative) times sc; X maps u to screen x. */
const JR_MV=2.2;/* fire meteors fly this many times faster than the scroll */
let JR_MTS=null;function jrMetSpr(){if(JR_MTS)return JR_MTS;const mk=st=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);st.forEach(q=>gr.addColorStop(q[0],q[1]));x.fillStyle=gr;x.fillRect(0,0,64,64);return c};
 const clump=st=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');try{x.filter='blur(3px)'}catch(e){}for(let k=0;k<7;k++){const a=k/7*6.28,r=k?22:0,cx=48+Math.cos(a)*r*.7,cy=48+Math.sin(a)*r*.7,rr=k?24:30,gr=x.createRadialGradient(cx,cy,0,cx,cy,rr);st.forEach(q=>gr.addColorStop(q[0],q[1]));x.fillStyle=gr;x.beginPath();x.arc(cx,cy,rr,0,7);x.fill()}return c};
 JR_MTS={cool:mk([[0,'rgba(255,150,40,.85)'],[.45,'rgba(215,58,12,.45)'],[1,'rgba(120,10,0,0)']]),hot:clump([[0,'rgba(255,255,225,1)'],[.45,'rgba(255,220,110,.9)'],[1,'rgba(255,120,30,0)']]),
  puff:clump([[0,'rgba(255,200,90,1)'],[.5,'rgba(255,120,35,.85)'],[1,'rgba(220,60,15,0)']]),puff2:clump([[0,'rgba(240,90,30,.9)'],[.5,'rgba(190,40,15,.7)'],[1,'rgba(120,20,10,0)']]),smoke:clump([[0,'rgba(40,32,30,.7)'],[.6,'rgba(34,28,28,.35)'],[1,'rgba(20,16,16,0)']])};return JR_MTS}
let JR_FLS=null;function jrFlSpr(){if(JR_FLS)return JR_FLS;const mk=st=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);st.forEach(q=>gr.addColorStop(q[0],q[1]));x.fillStyle=gr;x.fillRect(0,0,64,64);return c};
 const tear=st=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');try{x.filter='blur(2.5px)'}catch(_){}const gr=x.createRadialGradient(32,96,2,32,84,58);st.forEach(q=>gr.addColorStop(q[0],q[1]));x.fillStyle=gr;x.beginPath();x.moveTo(32,6);x.bezierCurveTo(40,40,58,62,56,92);x.bezierCurveTo(54,114,10,114,8,92);x.bezierCurveTo(6,62,24,40,32,6);x.fill();return c};
 JR_FLS={th:tear([[0,'rgba(255,253,235,1)'],[.25,'rgba(255,226,120,1)'],[.55,'rgba(255,140,30,.85)'],[1,'rgba(230,50,0,.25)']]),tc:tear([[0,'rgba(255,170,60,.9)'],[.5,'rgba(235,80,15,.7)'],[1,'rgba(150,20,0,.15)']]),hot:mk([[0,'rgba(255,252,230,1)'],[.22,'rgba(255,214,110,.95)'],[.5,'rgba(255,128,28,.55)'],[1,'rgba(255,60,0,0)']]),cool:mk([[0,'rgba(255,150,40,.85)'],[.45,'rgba(215,58,12,.45)'],[1,'rgba(120,10,0,0)']]),smk:mk([[0,'rgba(36,26,24,.55)'],[.6,'rgba(30,22,22,.25)'],[1,'rgba(20,16,16,0)']])};return JR_FLS}
function jrFlames(cx,fp,X,by,sc,dt,kill){const S0=jrFlSpr(),T=performance.now()/1000,base=cx.globalAlpha;
 cx.globalCompositeOperation='source-over';for(const p of fp)if(p.k===2){const a=p.t/p.l,r=p.r*sc*(1+1.6*a);cx.globalAlpha=base*.5*(1-a)*Math.min(1,a*5);cx.drawImage(S0.smk,X(p.u)-r,by+p.y*sc-r,2*r,2*r)}
 cx.globalCompositeOperation='lighter';for(let i=fp.length-1;i>=0;i--){const p=fp[i];p.t+=dt;if(p.t>=p.l||(kill&&kill(p.u))){fp.splice(i,1);continue}const a=p.t/p.l;p.u+=(p.vx+Math.sin(T*9+p.ph)*.12*(p.k?1:.6)*(sc>200?.4:1))*dt;p.y+=p.vy*dt;p.vy*=p.k===1?.995:.985;if(p.k===2)continue;
  const x=X(p.u),y=by+p.y*sc;if(p.k===1){cx.globalAlpha=base*(1-a)*(.6+.4*Math.sin(T*40+p.ph));cx.fillStyle=a<.4?'#fff1b0':'#ff9a3c';cx.beginPath();cx.arc(x,y,Math.max(1,p.r*sc),0,7);cx.fill();continue}
  const gw=p.r*sc*(a<.2?.6+2*a:1-.7*(a-.2)/.8),gh=gw*(2.6+2.2*a),sw=Math.sin(T*9+p.ph)*.25+p.vx;cx.globalAlpha=base*.85*(a<.1?a/.1:1)*Math.pow(1-a,1.25);cx.save();cx.translate(x,y);cx.rotate(sw);cx.drawImage(a<.4?S0.th:S0.tc,-gw,-gh*.82,2*gw,gh);cx.restore()}
 cx.globalCompositeOperation='source-over';cx.globalAlpha=base}
