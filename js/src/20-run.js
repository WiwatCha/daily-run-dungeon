// ----- run state -----
let S={screen:'title'};const app=document.getElementById('app');
const blankRun=hp=>({hp,max:hp,deck:[],room:0,path:['fight',null,null,'ghost',null,null,'boss'],opts:{},score:0,parts:[],st:{atk:0,def:0,sup:0,buf:0,link:0,perf:0},plays:{},sync:0});
const ep=()=>EPS[(S.seed||TODAY)%EPS.length];
const MOODF=['mars','gonggong','orcus','varuna','hornet','reaper','x9','goliath','raven'],BOSSF=['io','ariel'];
const bossArt=()=>S.camp&&S.f&&S.f.opt&&S.f.opt.face&&S.f.type==='boss'&&BOSSF.includes(S.f.opt.face)?S.f.opt.face:null;
const foeArt=foe=>{const b=bossArt();return b?['boss'+b,`art/foes/${b}boss.webp`]:foe.pat?['foe'+foe.m.id,foeSrc(foe.m)]:['echo'+foe.face,heroSrc(foe.face,{tint:1,px:512})]};
const moodMap=()=>{const F=S.f;if(!F)return null;const b=bossArt(),id=b?b+'boss':F.foe.m&&MOODF.includes(F.foe.m.id)?F.foe.m.id:null;if(!id)return null;const o={};['angry','sneer','dazed','lunge'].forEach(k=>{if(!(MOODX[id]||[]).includes(k))o[k]=`art/foes/${id}_${k}.webp`});return o};
/* TUM 12 Dec (fb 1): these mood pictures repaint the body (Reaper turns from green to red, Raven from violet to red), so players think a new enemy appeared. They keep their own body; the red glow around it still says "angry" */
const MOODX={reaper:['angry','lunge'],raven:['angry','lunge']};
// NOVA avatar portrait for her lines; mood = 3rd item of the line (art/nova/<mood>.webp)
const NOVA_MOODS=['friendly','flustered','shocked','happy','panic','confused','scheming','thinking','crying','annoyed','error','worried','glitch','dizzy','thumbsup'];
function capAv(id,m){return`<div class="novaav capav c-${id} m-${m||'ready'}"><img src="${avSrc(id,m||'ready')}" alt="" draggable="false"></div>`}
function novaAv(m){m=NOVA_MOODS.includes(m)?m:'friendly';return`<div class="novaav m-${m}"><img src="art/nova/${m}.webp" alt="NOVA" draggable="false"><i></i></div>`}
// v67: one purple whisper line before fights with controlled crew / brainwashed bosses (story/echoes-of-lumen-script-v2.md §3)
function whisper(){const F=S.f;if(!F||S.isTut||!S.camp||window.__auto||typeof document==='undefined'||!document.body||!document.body.appendChild)return;const pl=PLANETS[(S.run||{}).pi];if(!((F.opt&&F.opt.crew)||(F.type==='boss'&&pl&&pl.wh)))return;const d=document.createElement('div');d.className='whisper';const wl=WHISPER[Math.floor(Math.random()*WHISPER.length)];d.textContent=TX(wl);voPlay(wl);document.body.appendChild(d);setTimeout(()=>d.remove(),3400)}
// v70 voice-over: plays the recorded English line for a Thai source line (VO in js/story.js), on top of any language's text
/* TUM 15 Dec (voice lines missing on phones from the planet-1 boss on): each line used to be a NEW <audio> element started from
   code. Phones (iOS Safari above all) only let a new <audio> play right after a tap, so lines that start on their own were dropped
   silently: the first line after a fight (the fight frame ends it, no tap), every line moved on by Auto Dialog, and whispers.
   Lines now play through the game's Web Audio context (AC), the same one the SFX and music use: once the first tap unlocks it,
   it can play at any time. Files are fetched + decoded ahead for the whole scene when it opens (voPre). <audio> stays as the
   fallback when there is no Web Audio. Every attempt is logged in voPlay.log ({id, ok, why}) so a dropped line shows up in
   tools/vo-audit.mjs --live and in the console (window.__voLog()). Re-recorded files: bump VOV so phones fetch the new copy. */
const VOV='20261215',VOB={},VOP={};
const voUrl=id=>'audio/vo/en/'+id+'.mp3?v='+VOV;
function voLog(id,ok,why){const L=voPlay.log||(voPlay.log=[]);L.push({id,ok,why,t:Math.round(performance.now())});if(L.length>60)L.shift();if(!ok&&typeof console!=='undefined')console.warn('[VO] '+id+' not played: '+why)}
function voLoad(id){const a=AC;if(VOB[id])return Promise.resolve(VOB[id]);if(!a||typeof fetch!=='function')return Promise.reject(Error('no Web Audio'));
 return VOP[id]||(VOP[id]=fetch(voUrl(id)).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>(VOB[id]=buf)).catch(e=>{delete VOP[id];throw e}))}
/* TUM 16 Dec (iPhone): pictures a screen is about to show are fetched + decoded ahead, so a new crew member / story actor appears
   the moment the screen opens instead of after a short black gap. Keeps the last 80 Image objects so the decoded copy stays warm. */
const IMW=new Map();function imWarm(src){if(!src||window.__auto||typeof Image==='undefined')return;src=String(src).split('#')[0];if(IMW.has(src))return;const i=new Image();i.decoding='async';i.src=src;IMW.set(src,i);try{i.decode&&i.decode().catch(()=>{})}catch(e){}if(IMW.size>80)IMW.delete(IMW.keys().next().value)}
function crewWarm(id){if(!id||!CARDS[id])return;imWarm(heroImg(id));imWarm(heroImg(id,{full:1}))}
function storyWarm(lines){(lines||[]).forEach(l=>{const w=l&&l[0];if(!w||typeof w!=='string')return;if(w==='c37'){imWarm('art/heroes/c37_half.webp');imWarm('art/heroes/c37_half_blink.webp')}else crewWarm(w);try{if(typeof AVM!=='undefined'&&AVM[w]&&l[2]&&typeof l[2]==='string')imWarm(avSrc(w,l[2]))}catch(e){}})}
function voPre(lines){try{storyWarm(lines)}catch(e){}if(typeof VO==='undefined'||P.mute||window.__auto||!ac())return;(lines||[]).forEach(l=>{const id=l&&VO[l[1]];if(id)voLoad(id).catch(()=>{})})}
function voStop(){const a=voPlay.au;voPlay.au=null;if(a){try{a.pause()}catch(e){}}}
function voEl(id,h){if(typeof Audio==='undefined'){h.ended=true;return voLog(id,false,'no Audio')}try{const el=h.el=new Audio(voUrl(id));el.volume=.95;el.onended=()=>{h.ended=true};el.onerror=()=>{h.ended=true;voLog(id,false,'file error')};const p=el.play();if(p&&p.then)p.then(()=>voLog(id,true,'audio'),e=>{h.ended=true;voLog(id,false,'blocked: '+(e&&e.name||e))});else voLog(id,true,'audio')}catch(e){h.ended=true;voLog(id,false,String(e))}}
function voPlay(txt){voStop();if(typeof VO==='undefined'||!VO[txt]||P.mute||window.__auto)return;const id=VO[txt],a=ac();
 /* h looks like an <audio> to callers (sAutoT reads .ended / .paused; voStop calls .pause()) */
 const h=voPlay.au={id,paused:false,ended:false,src:null,el:null,pause(){this.paused=true;try{this.src&&this.src.stop()}catch(e){}try{this.el&&this.el.pause()}catch(e){}}};
 if(!a)return voEl(id,h);
 /* a line that cannot start within 5 s (slow network) is let go, so Auto Dialog never hangs on it */
 const late=setTimeout(()=>{if(voPlay.au===h&&!h.src&&!h.el){h.ended=true;voLog(id,false,'load timeout')}},5000);
 voLoad(id).then(buf=>{clearTimeout(late);if(voPlay.au!==h||h.paused||h.ended)return;
  const go=()=>{if(voPlay.au!==h||h.paused||h.ended||h.src||h.el)return;const s=a.createBufferSource(),g=a.createGain();g.gain.value=.95;s.buffer=buf;s.connect(g).connect(a.destination);s.onended=()=>{h.ended=true};h.src=s;s.start();voLog(id,true,'webaudio')};
  if(a.state==='running')return go();
  /* context asleep (no tap yet / page was hidden): wake it; if it will not wake within 1.2 s, try a plain <audio> */
  let p=null;try{p=a.resume()}catch(e){}if(p&&p.then)p.then(()=>{if(a.state==='running')go()},()=>{});
  setTimeout(()=>{if(voPlay.au===h&&!h.src&&!h.el&&!h.paused&&!h.ended)voEl(id,h)},1200)},
  e=>{clearTimeout(late);if(voPlay.au!==h||h.paused)return;voLog(id,false,'load: '+(e&&e.message||e)+' (trying <audio>)');voEl(id,h)})}
if(typeof window!=='undefined')window.__voLog=()=>(voPlay.log||[]).slice();
function story(lines,then){if(!lines||!lines.length)return then();voPre(lines);S.story={lines,i:0,then};S.screen='story';render()}
function newRun(seed,practice){const r=R(seed,1),run=blankRun(50);run.deck=(deckOk(P.deck)?P.deck:DEF_DECK).slice();
 {run.field=null}
 [1,2,4,5].forEach(i=>run.opts[i]=shuffle(R(seed,100+i),['fight','elite','rest','chest']).slice(0,2));S={screen:'map',seed,practice,run,log:[],rift:1};story([CHOICE],()=>{S.screen='map';render()})}
function warmFight(){if(window.__auto||!FX.prewarm||!S.f)return;const ids=[...new Set((S.f.p.deck.length?S.f.p.deck:S.f.p.hand).concat(S.f.p.hand))];FX.prewarm(ids.map(id=>['cut'+id,heroSrc(id,{px:512,nobg:1})]));try{window.AIA&&AIA.prep&&AIA.prep(ids)}catch(e){}/* v88: reward + MVP pictures, fetched and decoded during the fight */setTimeout(()=>{if(S.screen==='fight')rwWarm()},2500)}
function missionStart(){const F=S.f;if(window.__auto||S.isTut||!F||!['boss','elite','ghost'].includes(F.type)||typeof document==='undefined'||!document.body.appendChild)return;const foe=F.foe,boss=F.type==='boss',d=document.createElement('div');
 d.className='mstart '+(boss?'boss':'');d.innerHTML=`<div class="msband"><small>${boss?'WARNING · BOSS BATTLE':'ELITE BATTLE'}</small><b>MISSION START</b><span>${EL.badge(foe.el)} ${E(foe.name)}${EL.cur?` ${TX("· สนาม")}${ELEM[EL.cur].f} ${ELEM[EL.cur].i}`:''}</span></div>`;document.body.appendChild(d);S.busy=true;SFX.banner();setTimeout(()=>{d.remove();S.busy=false;render()},1700)}
// v41: tutorial Part 2/3 = short briefings inside real fights, unlocked by fights won
// v59 (TUM): the old coach box (Part 2/3) is gone. Part 2 (LINK recipes/COMBO) is outdated; Part 3 moved to picture cards ('fever').
function lesCheck(){const F=S.f;if(!F||S.isTut||window.__auto)return;S.les=null;const tp=P.tutP||0,fw=P.fw||0,boss=F.type==='boss';
 if(tp<3&&(fw>=3||boss)){P.tutP=3;saveP();setTimeout(()=>S.f===F&&tutShow('fever'),1500)}}
function lesBox(){const L=LES[S.les.p],n=L.s.length,i=S.les.i,st=L.s[i],last=i>=n-1;return`<div class="coach lesbox">${heroArt('ceres')}<div><small class="tstep">${TX(L.h)} · ${i+1}/${n}</small>${TX(st.t)}<div class="row">${st.try?`<button class="btn main sm" data-a="lestry">${TX('ลองตัดผนึก ✂')}</button>`:''}<button class="btn ${st.try?'':'main'} sm" data-a="lesnext">${last?TX('เริ่มสู้ ▶'):TX('เข้าใจแล้ว ▶')}</button></div></div></div>`}
function startFight(){{const pl=S.run&&PLANETS[S.run.pi];if(S.f&&S.f.type==='boss'&&pl&&!S.isTut)voPre(pl.win)}/* boss win scene: voices fetched during the fight */if(HOARD&&S.f&&!window.__auto){if(S.isTut)return hoardTut();whisper();return hoardFight()}whisper();if(S.f)gunReset();if(S.f&&!S.isTut)hintGate();if(S.f&&!S.isTut)setTimeout(()=>S.screen==='fight'&&gag('start',.5),2600);if(S.f&&!S.isTut&&unlStage()>=1&&!(P.tips&&P.tips.gun2)){/* v90 ladder: the gun is introduced in the 2nd real fight */P.tips=P.tips||{};P.tips.gun2=1;saveP();setTimeout(()=>S.screen==='fight'&&bigText('🔫 '+gunHow(),'gold',TX('จุดเรืองแสง ×3')),1600)}if(S.f)S.f.mv=Math.random()<.5?'battle':'rush';initClock();lesCheck();if(S.unlBrk){S.unlBrk=0;setTimeout(()=>bigText(TX('ปลดล็อกเกจมึน!'),'gold',TX('โจมตีให้เกจมึนเต็ม ศัตรูจะมึนและโดนแรงขึ้น')),900)}warmFight();missionStart();if(S.f&&!S.isTut)afxIntro(S.f);if(S.f)sqIntro(S.f);S.screen='fight';render();if(!S.isTut)setTimeout(()=>S.screen==='fight'&&bark(deckHero(),pickL(S.f.type==='boss'?BARK.boss:S.f.type==='ghost'?BARK.ghost:BARK.start)),700);Promise.resolve(FX.setFoe(...foeArt(S.f.foe))).then(()=>FX.setMoods(moodMap()));MUS.start(musKind())}
function startTutorial(){EL.cur=null;const r=R(1,1);S={screen:'fight',tut:0,isTut:true,seed:0,practice:true,run:blankRun(40)};S.run.sync=50;
 const p=mkF(TX('คุณ'),40,[],r);p.lv=lvl;p.hand=['mercury','mercury','sedna','ceres'];p.ch=[1,1,1,1];p.en=5;p.hmax=HAND;p.draw=['sedna','mercury','ceres','quaoar','mercury','sedna','mercury','ceres','sedna','mercury','quaoar','mercury'];
 const foe=mkF(TUTFOE.n,TUTFOE.hp,[],r);foe.pat=TUTFOE.pat;foe.pi=0;foe.m=TUTFOE;foe.brk=0;foe.bmax=3;foe.base=7;S.f={p,foe,type:'fight',r,turn:1};S.log=[TX('บทเรียน: เจอหุ่นฝึกซ้อม')];story(TUTSTORY,startFight)}
function mkMob(m,sc,r){const k=1.2+sc*.12,foe=mkF(m.n,Math.round(m.hp*k),[],r);foe.m=m;foe.pat=m.pat.map(x=>({...x,a:x.a&&Math.round(x.a*(1.35+sc*.08)),d:x.d&&Math.round(x.d*k)}));foe.pi=0;if(MOVES[m.id]){foe.mvs=MOVES[m.id];foe.ka=1.35+sc*.08;foe.kd=k;foe.q=[]}return foe}
function foeFin(foe,type,run){if(!UNL().brk&&type!=='elite'&&type!=='boss')foe.bmax=-1;if(S.camp&&lrnPl()&&type!=='boss')foe.bmax=-1;if(type==='elite'&&S.camp&&!P.camp.seenEl){P.camp.seenEl=1;S.unlBrk=1}foe.brk=0;foe.bmax=foe.bmax===-1?0:{fight:8,elite:10,ghost:10,boss:11}[type];foe.base=FOEBASE[type];foe.hp=foe.max=Math.round(foe.max*HPM*(S.camp?run.em||1:1));if(S.camp)foe.dmM=Math.pow(run.em||1,.8);{const B=window.__BAL||BAL;foe.hp=foe.max=Math.round(foe.max*((B.h||{})[type]||1));foe.dmM=(foe.dmM||1)*((B.d||{})[type]||1)*(S.camp?1+(B.r||0)*(run.pi||0):1)*(S.camp&&type==='fight'&&lrnPl()?(B.l||1):1);const tr=S.camp&&PLANETS[run.pi]&&PLANETS[run.pi].trim;if(tr){const q=tr[type]||tr.all;if(q){foe.hp=foe.max=Math.round(foe.max*q[0]);foe.dmM*=q[1]}}/* v84: per-planet [HP, dmg] trim by room type, tuned with the bot */}if(MULT){foe.hp=foe.max=Math.round(foe.max*MC_K*(MC_TK[type]||1)*(S.camp&&(run.pi||0)>0?MC_PL:1))}foe.arm=foe.armMax=S.camp&&!(lrnPl()&&type!=='boss')?({elite:3,ghost:3,boss:5}[type]||0):0;}
/* TUM 15 Dec: never the same enemy in back-to-back fights. run.lf = {i: room, prev: ids of the fight before room i, cur: ids met in room i}.
   Re-entering the same room (retry / reload) reuses prev, so the seeded pick stays the same. */
function foeNoRep(run,i){const L=run.lf||{};return(L.i===i?L.prev:L.cur)||[]}
function foeNoRepSet(run,i,foes){const L=run.lf||{},prev=L.i===i?L.prev:L.cur;run.lf={i,prev:prev||[],cur:foes.map(f=>f.m&&f.m.id).filter(Boolean)}}
/* normal-fight pool of a planet: the shared MOBS plus the planet's mobx (PLFOES or ELITES ids) */
function plMobs(run){const p=S.camp&&run&&!run.train&&PLANETS[run.pi],x=(p&&p.mobx||[]).map(id=>PLFOES[id]||ELITES.find(e=>e.id===id)).filter(Boolean);return x.length?MOBS.concat(x):MOBS}
function pickFresh(r,L,ex){const f=L.filter(m=>!ex.includes(m.id));return pick(r,f.length?f:L)}
function enterRoom(type,opt){opt=opt||{};const run=S.run,i=run.room,sc=S.camp?Math.min(8,Math.round(i*.65+(run.pi||0)*2)):i;run.path[i]=type;
 if(type==='rest'){S.rb=rbPick(-1);S.screen='rest';return render()}
 if(type==='chest'&&HOARD&&S.trial){/* TUM 16 Dec: Trial free supply = 1 free Star Chip, no crew */S.hres=null;S.gateOk=null;S.rrN=0;S.free=true;S.hch=hChipOpts();S.screen='hchip';SFX.rare();return render()}
 if(type==='chest'){S.rew=rewardOpts('chest');S.screen='reward';S.free=true;SFX.rare();return render()}
 const r=R(S.seed,200+i);let foe;
 if(type==='fight'||type==='elite'){const pf=S.camp&&!run.train&&PLANETS[run.pi]&&PLANETS[run.pi].foes,xp=pf&&pf[type],xf=xp&&PLFOES[xp[0]];const ex=foeNoRep(run,i);foe=mkMob(opt.mob||(xf&&!ex.includes(xf.id)&&r()<xp[1]?xf:pickFresh(r,type==='elite'?ELITES:plMobs(run),ex)),sc,r)}
 else{const boss=type==='boss',g=opt.face?{n:opt.name,h:{aggr:boss?.7:.55,linky:boss?.9:.7}}:boss?{n:TX('แชมป์เมื่อวาน ')+pick(r,GP).n,h:{aggr:.6+r()*.25,linky:.9}}:pick(r,GP);
  foe=mkF(opt.face?g.n:TX('เอคโค่ของ ')+g.n,(boss?80:50)+(S.camp?(run.pi||0)*15+(boss?0:sc*3):0),ghostDeck(r,g.h,boss?11:9,boss?.5:.12+(S.camp?sc*.03:0)),r);foe.h=g.h;foe.hs=boss?4:3;foe.face=opt.face||wpick(r,foe.deck,k=>CARDS[k].r+.2);if(opt.face&&!foe.deck.includes(opt.face))foe.deck[0]=opt.face;ghostPrep(foe,r)}
 foe.el=foe.m?foe.m.el:CARDS[foe.face]&&CARDS[foe.face].el;EL.cur=null;EL.off=MULT||HOARD||!UNL().el;foeFin(foe,type,run);
 const foes=sqBuild(type,foe,opt,run,i,sc);if((type==='fight'||type==='elite')&&!opt.mob)foeNoRepSet(run,i,foes);
 const p=mkF(TX('คุณ'),run.max,run.deck,R(S.seed,500+i));p.hp=run.hp;p.lv=lvl;
 S.f={p,foe,type,r:R(S.seed,600+i),turn:1,opt};if(foes.length>1){S.f.foes=foes;S.f.tg=0}S.log=[`${TX("ห้อง")} ${i+1}${TX(": เจอ")} ${foe.name}`];p.hmax=HAND;p.ch=[];p.str=run.atk||0;if(run.sync>20)run.sync=20;drawN(p,HAND,S.f.r);p.en=1;p.ch=p.ch.map(()=>0);
 if(opt.pre)story(opt.pre,startFight);else if(S.camp||S.rift)startFight();else if(type==='ghost')story(ep().ghost,startFight);else if(type==='boss')story(ep().boss,startFight);else startFight()}

// ----- v13 phase 4: campaign (star map, oxygen, clones) -----
const planetOpen=i=>{const pl=PLANETS[i];return!!pl&&!pl.lock&&(i===0||P.camp.clear.includes(PLANETS[i-1].id))};
function genMap(seed,pi,train){const r=R(seed,31),G=[],bossIds=PLANETS.map(p=>p.boss),pool=IDS.filter(id=>CARDS[id].r<=2&&!bossIds.includes(id)&&!STARTER.includes(id));
 const lost=shuffle(r,pool.filter(id=>!P.own[id])).concat(shuffle(r,pool.filter(id=>P.own[id])));let ci=0,ei=0;const plE=PLANETS[pi]||{},evs=shuffle(r,EVENTS.map((_,i)=>i).filter(i=>!EVENTS[i].off).filter(i=>!EVENTS[i].pl||EVENTS[i].pl===plE.id));if(plE.ev!=null&&evs.includes(plE.ev)){evs.splice(evs.indexOf(plE.ev),1);evs.unshift(plE.ev)}// v67: pl = planet-only event, ev = featured event (first event node)
 const W=[['fight',40],['elite',14],['event',20],['rest',9],['gate',10],['crew',7]];
 const NL=train?4:10;for(let k=0;k<NL;k++){const n=k===NL-1?1:k===0?2:2+Math.floor(r()*2),row=[];
  for(let j=0;j<n;j++){let t;if(train)t=k===NL-1?'elite':pick(r,['fight','fight','gate']);else if(k===9)t='boss';else if(k===0)t='fight';else if(k===8)t=j===0?'rest':pick(r,['fight','event','gate']);
   else{const w=W.filter(([x])=>!(x==='elite'&&k<2)&&!(x==='rest'&&k<3)&&!(x==='crew'&&k<2));t=wpick(r,w,x=>x[1])[0]}
   row.push({t,x:(j+1)/(n+1),nx:[]})}G.push(row)}
 if(!train&&!G.slice(3,7).some(row=>row.some(n=>n.t==='crew'))){const row=G[3+Math.floor(r()*4)];row[Math.floor(r()*row.length)].t='crew'}
 for(let k=0;k<G.length-1;k++){const a=G[k],b=G[k+1];a.forEach((n,j)=>{const m=a.length>1?Math.round(j*(b.length-1)/(a.length-1)):0;n.nx.push(m);const o=m+(r()<.5?1:-1);if(r()<.5&&o>=0&&o<b.length&&!n.nx.includes(o))n.nx.push(o)});
  b.forEach((_,m)=>{if(!a.some(n=>n.nx.includes(m))){let bj=0,bd=9;a.forEach((n,j)=>{const d=Math.abs(n.x-b[m].x);if(d<bd){bd=d;bj=j}});a[bj].nx.push(m)}})}
 G.forEach(row=>row.forEach(n=>{if(n.t==='crew')n.face=lost[ci++%lost.length];if(n.t==='event')n.ev=evs[ei++%evs.length]}));return G}

// ----- v14: grinding (levels, gear, ARK ship, difficulty) -----
// v45 balance knobs per room type: h = foe HP ×, d = foe damage ×. Tuned with tools/playtest/bot.mjs --bal (see README)
const BAL={h:{fight:1.8,elite:2.5,ghost:2.5,boss:6},d:{fight:1.1,elite:1,ghost:1,boss:.7},r:.12,l:1};// v85 (casual-persona bot, ~1,800 runs; TUM chose 'lower fight dmg and HP'): fight HP 2.3→1.8, dmg 2.3→1.1, l .57→1 (planet 1 measured 88% without it); planets 3-4 get a fight trim in PLANETS. The v84 numbers were tuned on a bot that counted one squad room as many wins and played cards instantly: a casual player really won 87/72/63/61% of fights on planets 1-4.//// v84 (bot ~300 runs): fight dmg .9→2.3 (96%→target 85-90%; foe HP barely matters, fights end on SUPERNOVA ~20s), boss HP 5.4→6 dmg .65→.7 (83%→60-70%), l = fight dmg on the learning planet (first planet 1 before it is cleared: 2.3×.57≈1.3)// v59: fight HP 2.6→2.3, dmg .95→.9, boss HP 6→5.4 (bot, after one-colour stars)// r = extra foe damage per planet index · v80: elite HP 2.6→2.5 (elites now carry 1-2 affixes)
const GM=1.15,DIFF=[{n:'Normal',e:1,l:1,c:'#38e07b'},{n:'Hard',e:1.5,l:1.6,c:'#ffb22e'},{n:'Nightmare',e:2.2,l:2.5,c:'#ff3b4f'}];
// v56 HEAT replaces Hard/Nightmare: after a planet is cleared, switch on any of the 7 Trial rules; each = enemies +12%, loot +30%
const HEAT_K=['chain','tri','onesword','noshield','free','gunner','hourglass'],HEAT_E=.12,HEAT_L=.3;
const runD=run=>{const h=((run&&run.heat)||[]).length,D=DIFF[(run&&run.dif)||0];return h?{n:'HEAT '+h,e:D.e*(1+HEAT_E*h),l:D.l*(1+HEAT_L*h),c:'#ff7a3d'}:D};
const heatSel=pi=>P.camp.clear.includes(PLANETS[pi].id)?(P.heatSel||[]).filter(k=>HEAT_K.includes(k)):[];
const difMax=pi=>{const id=PLANETS[pi].id,C=P.camp;return C.hard.includes(id)?2:C.clear.includes(id)?1:0};
const teamHP=deck=>HOARD?hPmax():HX*(50+Math.min(20,P.camp.frag*2)+P.ship.med*5+(NOMETA?0:[...new Set(deck)].reduce((a,id)=>a+((P.gear[id]||{}).a||0)*2+Math.floor(lvl(id)/5),0)));
const recBP=(pi,d)=>NOMETA?0:Math.round(9000*GM*Math.pow(1.4,pi)*DIFF[d].e/100)*100;
const SHIP={o2:['ถังออกซิเจน','O₂ สูงสุด +10 ต่อระดับ','🫧'],med:['ห้องพยาบาล','HP เริ่มต้น +5 ต่อระดับ','✚'],slv:['เครื่องเก็บซาก','Galaxy Coin +10% ต่อระดับ','🪙']},SHIPMAX=5,SHIPC=[80,160,300,500,800];
const gearCost=n=>({scrap:Math.round(15*Math.pow(n+1,1.6)),cry:n>=4?n-3:0});const GEARMAX=10;
if(NOMETA&&!P.mig2){let rs=0,rc=0;for(const id in P.gear){const g=P.gear[id]||{};for(const k of['a','c'])for(let i=0;i<Math.min(GEARMAX,g[k]||0);i++){const q=gearCost(i);rs+=q.scrap;rc+=q.cry||0}}P.mat.scrap+=rs;P.mat.cry+=rc;P.mig2={scrap:rs,cry:rc,t:Date.now()};saveP()}
const canPay=c=>P.mat.scrap>=c.scrap&&P.mat.cry>=(c.cry||0);const pay=c=>{P.mat.scrap-=c.scrap;P.mat.cry-=c.cry||0};
function gearUp(id,k){if(NOMETA)return SFX.deny();const g=P.gear[id]||(P.gear[id]={a:0,c:0}),n=g[k]||0;if(n>=GEARMAX)return SFX.deny();const c=gearCost(n);if(!canPay(c)){SFX.deny();S.msg=TX('วัตถุดิบไม่พอ');render();return hw('deny')}pay(c);g[k]=n+1;S.msg=null;saveP();SFX.lvup();render();hw('up')}
function shipUp(k){const n=P.ship[k]||0;if(n>=SHIPMAX)return SFX.deny();const c={scrap:SHIPC[n]};if(!canPay(c)){SFX.deny();S.msg=TX('วัตถุดิบไม่พอ');render();return hw('deny')}pay(c);P.ship[k]=n+1;S.msg=null;saveP();SFX.lvup();render();hw('up')}
const hw=k=>{if(window.HEWIE)setTimeout(()=>HEWIE.react(k),0)};
const matChips=()=>`<span class="chip gold">${GCI} ${TX("Galaxy Coin")} ${P.mat.scrap.toLocaleString()}</span><span class="chip cry">${GEM} ${TX("Stellar Crystal")} ${P.mat.cry}</span>`;
function campStart(pi,o){o=o||{};const C=P.camp,pl=PLANETS[pi],dif=Math.min(o.dif||0,difMax(pi)),train=o.train&&C.clear.includes(pl.id)?o.train:null;if(!planetOpen(pi)&&!(o.dev&&devStarOk(pi)))return SFX.deny();EL.cur=null;
 const seed=Math.floor(Math.random()*1e8),deck=(deckOk(P.deck)?P.deck:DEF_DECK).slice(),run=blankRun(teamHP(deck));
 run.deck=deck;if(!train&&!(pi===0&&!((P.camp&&P.camp.clear)||[]).includes(PLANETS[0].id)))run.deck.push(BF_IDS[Math.floor(Math.random()*BF_IDS.length)]);/* v59: 1 Buff card ★ per run after the learning planet */run.path=Array(10).fill(null);run.field=null;run.pi=pi;run.dif=0;run.heat=train?[]:heatSel(pi);run.train=train;run.em=(NOMETA?1+.15*pi:GM*Math.pow(1.4,pi))*runD(run).e;if(run.heat.includes('free')){run.max=run.hp=Math.ceil(run.max/2)}run.o2max=100+10*P.ship.o2;run.o2=run.o2max;run.G=genMap(seed,pi,train);run.at=null;run.trail=[];run.loot={scrap:0,cry:0};run.xp0={};deck.forEach(id=>run.xp0[id]=P.xp[id]||0);
 S={screen:'cmap',seed,practice:false,camp:{pi},run,log:[]};const first=!C.seen[pl.id];C.seen[pl.id]=1;saveP();if(o.quick)return campQuick();if(train){S.screen='cmap';return render()}story(first&&!(pi===0&&P.camp.op2)||window.__auto?pl.intro:pl.intro.slice(0,1),()=>{S.screen='cmap';render()})}
/* TUM 16 Dec (2-Sec Retry): ENTER on MISSION FAILED starts the new run and walks straight into floor 1's fight. Same rules as a normal start
   (new map, full O₂, one O₂ step for the door); only the planet intro line and the map stop are skipped. Floor 1 is always 2 fight doors:
   take the one that keeps the most floor-2 routes open (first on a tie). */
function campQuick(){const run=S.run,row=run.G[0]||[];S.screen='cmap';try{if(typeof ckRun==='function')ckRun()}catch(e){}
 let j=-1;row.forEach((n,i)=>{if(j<0||((n.t==='fight')-(row[j].t==='fight')||n.nx.length-row[j].nx.length)>0)j=i});if(j<0||!canGo(0,j))return render();enterNode(0,j);if(S.screen==='cmap')render()}
const canGo=(k,j)=>{const run=S.run,a=run.at;if(!run.G[k]||!run.G[k][j])return false;return a?k===a[0]+1&&run.G[a[0]][a[1]].nx.includes(j):k===0};
// v53 Quick save (pause menu): re-write the run auto-save ('ddr3-autorun', v49) from a snapshot taken just BEFORE stepping onto this node, so 'Continue run' replays this fight from its door
const QS={save:()=>{const n=S.qsNode;if(!S.camp||!n||(S.run&&S.run.train))return false;try{const o=JSON.parse(n.snap);localStorage.setItem('ddr3-autorun',JSON.stringify({screen:'cmap',seed:o.seed,practice:false,camp:o.camp,run:o.run,log:[]}));return true}catch(e){return false}}};
function enterNode(k,j){const run=S.run,pl=PLANETS[run.pi];if(!canGo(k,j)){SFX.deny();return}try{S.qsNode={k,j,snap:JSON.stringify({seed:S.seed,camp:S.camp,run})}}catch(e){S.qsNode=null}const n=run.G[k][j];run.at=[k,j];run.trail.push([k,j]);run.room=k;S.msg=null;S.rescued=null;S.armDrop=null;
 const o2t0=o2Tier(run);if(run.o2>=O2STEP)run.o2-=O2STEP;else{run.o2=0;run.hp-=O2HURT;S.o2hit=1;S.msg=TX('ออกซิเจนหมด! เสีย HP ทุกก้าว');if(run.hp<=0){run.hp=0;S.done=false;return campFinish(false)}}{const t1=o2Tier(run);if(O2R[t1]>O2R[o2t0])S.o2alert=t1}hMedStep(run,k,n);if(S.medHeal){S.msg=`✚ ${TX('ห้องพยาบาลฟื้นเลือด')} +${S.medHeal}`;S.medHeal=0}
 if(n.t==='fight')enterRoom('fight');else if(n.t==='elite')enterRoom('elite');else if(n.t==='gate')enterRoom('fight',{lim:35,gate:1});
 else if(n.t==='crew')enterRoom('ghost',{face:n.face,name:TX('ลูกเรือถูกควบคุม · ')+CARDS[n.face].n,crew:1});
 else if(n.t==='boss')enterRoom('boss',{face:pl.boss,name:TX(pl.bn),pre:pl.pre});
 else if(n.t==='rest'){run.o2=Math.min(run.o2max||100,run.o2+15);enterRoom('rest')}
 else if(n.t==='event'){const ev=EVENTS[n.ev];story(ev.l.concat([ev.c]),()=>{S.screen='cmap';render()})}}
function campWin(type){const run=S.run,F=S.f,o=F.opt||{},D=runD(run),tm=run.train==='mat'?2:1,xm=run.train==='xp'?2:1;
 const sc=Math.round({fight:15,elite:30,ghost:25,boss:70}[type]*D.l*(1+.1*P.ship.slv)*tm),cr=Math.round(({elite:1,ghost:1,boss:3}[type]||0)*D.l*tm),xp=Math.round({fight:8,elite:14,ghost:14,boss:30}[type]*D.l*(1+.1*P.ship.trn)*xm);
 P.mat.scrap+=sc;P.mat.cry+=cr;run.loot.scrap+=sc;run.loot.cry+=cr;[...new Set(run.deck)].forEach(id=>{if(P.own[id])P.xp[id]=(P.xp[id]||0)+xp});S.loot={sc,cr,xp};if(isFinite(F.lim)){const g=Math.ceil(Math.max(0,F.lim-F.time)/6);if(g){run.o2=Math.min(run.o2max||100,run.o2+g);S.log.push(`O₂ +${g} · ${TX('ชนะเร็ว')}`)}}
 if(HOARD&&o.gate){const ok=(F.hT||0)<=HGATE;run.o2=Math.min(run.o2max||100,run.o2+(ok?25:10));S.gateOk=ok}else{if(o.gate&&!F.od)run.o2=Math.min(run.o2max||100,run.o2+20);S.gateOk=o.gate?!F.od:null}
 if(HOARD){/* UI-04: real stats of this fight for the result strip / PLANET CLEAR rank */S.hres={T:+F.hT||0,st:F.hst||{},hp:F.p.hp,max:F.p.max,type};if(type==='boss')run.bres=S.hres
  /* playtest 19 Dec (TUM OK "ทำข้อต่อไป"): every campaign win (not boss/Trial/practice/training) heals 1 HP pip, never above max */if(S.camp&&!S.trial&&!S.prac&&!run.train&&type!=='boss'&&run.hp>0&&run.hp<run.max){run.hp++;S.hres.heal=1;P.tips=P.tips||{};S.hres.healTip=!P.tips.winhp;P.tips.winhp=1}}
 if(o.crew){P.own[o.face]=(P.own[o.face]||0)+1;P.camp.crew++;syncLog();S.rescued=o.face}
 saveP()}
function campFinish(alive){const run=S.run,C=P.camp,pl=PLANETS[run.pi];if(S.done)return;S.done=true;EL.cur=null;
 S.growth=[...new Set(run.deck)].filter(id=>P.own[id]).map(id=>{const x0=run.xp0[id]||0;P.xp[id]=(P.xp[id]||0)+(run.plays[id]||0)+(alive?20:0);const cur=P.xp[id];P.xp[id]=x0;const before=lvl(id);P.xp[id]=cur;return{id,gain:cur-x0,before,after:lvl(id)}});if(NOMETA)S.growth=[];
 let lines;if(run.train)lines=[];else if(alive){const d=Math.max(run.dif||0,(run.heat||[]).length>=4?2:(run.heat||[]).length>=2?1:0);S.firstClear=!C.clear.includes(pl.id);if(S.firstClear){if(!C.clear.length)S.unlMain=1;C.clear.push(pl.id);if(!CARDS[pl.boss].cpt)P.own[pl.boss]=(P.own[pl.boss]||0)+1;const cq=CPT_IDS.find(k=>CARDS[k].pl===pl.id);if(cq&&!P.own[cq]){P.own[cq]=1;S.newCap=cq}else S.newCap=null}if(d>=1&&!C.hard.includes(pl.id))C.hard.push(pl.id);if(d>=2&&!C.night.includes(pl.id))C.night.push(pl.id);lines=S.firstClear?pl.win:[]}else{C.clone++;C.frag++;const dn=C.clone-37;/* TUM 16 Dec (2-Sec Retry): the death scene plays in full only on the first death; later deaths go straight to MISSION FAILED, a milestone line plays once (3rd / 10th death) */lines=dn<=1||window.__auto?DEATH.concat(dn>=10?DEATH3:dn>=3?DEATH2:[]):dn===3?DEATH2:dn===10?DEATH3:[]}
 P.runs=(P.runs||0)+1;saveP();S.alive=alive;if(!run.train)pendSave();story(lines,()=>{S.screen='cend';if(S.growth.some(g=>g.after>g.before))setTimeout(SFX.lvup,300);render()})}
const VER=()=>Math.max(1,(P.camp.clone||37)-36);// v67: the player is always No.37; deaths count up the Version
const cRep=t=>String(t).replace(/\{n\}/g,P.camp.clone).replace(/\{v\}/g,VER()).replace(/\{d\}/g,P.camp.clone-1).replace(/\{x\}/g,VER()+1).replace(/\{p\}/g,2+((S.seed||7)%35));
const NICO={fight:['⚔','ต่อสู้'],elite:['☠','หัวหน้า'],event:['✉','เหตุการณ์'],rest:['✚','จุดพัก'],crew:['★','ลูกเรือ'],gate:['⏱','ประตูเวลา'],boss:['⬢','บอส']};
const campHead=()=>{const run=S.run,pl=PLANETS[run.pi],ec=ELEM[pl.el];return`<section class="chead" style="--ec:${ec.c}"><div class="row"><b class="cpl">${ec.i} ${E(TX(pl.n))}</b><span class="sub">${E(TX(pl.sub))}</span><span class="sp"></span><span class="chip">${TX("หมายเลข 37")} · V${VER()}</span></div>
 <div class="cstats o2-${run.train?'ok':o2Tier(run)}"><span class="o2" title="${TX('ออกซิเจน: ทุกก้าวใช้')} ${O2STEP}">🫧 O₂ <b>${Math.min(run.o2,run.o2max||100)}</b>${o2Over(run)?`<em class="o2ov">+${o2Over(run)}</em>`:''}</span><div class="o2bar${o2Over(run)?' over':''}"><i style="width:${Math.min(100,run.o2/(run.o2max||100)*100)}%"></i></div><span>HP <b>${hpPipFix(run),run.hp}/${run.max}</b>${HOARD?hPips(run.hp,run.max):''}</span>${HOARD?'':`<span>SYNC <b>${run.sync}%</b></span>`}<span>${TX("ชั้น")} <b>${run.at?run.at[0]+1:0}/${run.G.length}</b></span><span class="chip" style="--dc:${runD(run).c}">${run.train?TX('เขตฝึกวัตถุดิบ'):runD(run).n}</span></div></section>`};
const capJoin=id=>`<div class="rescue capj" style="--rc:${RAR[4][1]}">${heroArt(id)}<div><b>👑 ${TX('กัปตันเข้าร่วมทีม!')}</b> ${E(CARDS[id].n)} <span class="chip gold">CPT</span><div class="sub">${E(TX(CPTK[id].t))}</div><div class="sub">"${E(TX(CARDS[id].q))}"</div></div></div>`;
const mcCard=(g,k)=>{const c=CARDS[g.id],up=g.after>g.before,src=heroImg(g.id);return`<div class="mcc r${c.r} ${up?'up':''}" style="--rc:${RAR[c.r][1]};--k:${k}"><b class="mcn">${E(c.n)}</b><div class="mcp">${src?`<img src="${src}" alt="">`:heroArt(g.id)}${up?`<i class="mcsh"></i>${Array.from({length:7},(_,j)=>`<i class="mcsp" style="--x:${(j*37+11)%90+5}%;--y:${(j*53+7)%70+5}%;--d:${(j*.31).toFixed(2)}s"></i>`).join('')}`:''}<span class="mcx">EXP +${g.gain}</span>${up?`<b class="mcl">LEVEL UP!</b><b class="mclv">Lv${g.before} <i>→</i> <em>Lv${g.after}</em></b>`:`<b class="mclv"><em>Lv${g.after}</em></b>`}<div class="mcs">${up?statLine(g.id,g.before,g.after):''}</div><i class="mcb"><u style="width:${(xpBar(g.id)*100).toFixed(0)}%"></u></i></div>${up&&c.q?`<p class="mcq">"${E(c.q)}"</p>`:''}</div>`};
// v57 O₂ stakes: 10 floors x O2STEP > starting 100, so the route must pick up O₂ (time gate +20, rest +15, fast wins, events) or pay HP on every empty step
let O2HURT=8*HX;/* Star Hoard: 1 HP pip (set in 39s-hoard.js) */
const O2STEP=13,O2R={ok:0,warn:1,low:2,crit:3,empty:4},O2GAIN={gate:20,rest:15};
/* wording doc: warn before the step what it costs */
const o2StepTxt=run=>{const en=typeof LANG!=='undefined'&&LANG!=='th';return(run.o2||0)>=O2STEP?(en?`This step: O₂ −${O2STEP} · ${run.o2-O2STEP} left`:`ก้าวนี้ O₂ −${O2STEP} · เหลือ ${run.o2-O2STEP}`):(en?`Out of O₂: this step costs ${O2HURT} HP`:`O₂ หมด: ก้าวนี้ HP −${O2HURT}`)};
/* O₂ above max (Starlight Warp bonus): bar stays full, the extra shows as a gold +N */const o2Over=run=>Math.max(0,(run.o2||0)-(run.o2max||100));
const o2Tier=run=>{const v=run.o2||0,m=run.o2max||100;return v<=0?'empty':v<O2STEP?'crit':v<m*.3?'low':v<m*.5?'warn':'ok'};
const o2Plan=run=>{const n=run.G.length-(run.at?run.at[0]+1:0),free=Math.floor((run.o2||0)/O2STEP),bad=Math.max(0,n-free);return{n,need:n*O2STEP,bad,hp:bad*O2HURT}};
const o2Fore=run=>{const f=o2Plan(run);if(!f.n)return'';return`<div class="o2fc ${f.bad?'bad':'ok'}"><b>🫧 ${TX('ถึงบอสใช้ O₂')} ${f.need}</b><span>${TX('มี')} ${run.o2}</span><em>${f.bad?`⚠ ${TX('ขาด')} ${f.bad} ${TX('ก้าว')} = HP -${f.hp} · ${TX('หา ⏱ ประตูเวลา / ✚ จุดพัก')}`:'✓ '+TX('พอถึงบอส')}</em></div>`};
const O2BARK={warn:[['ready','O₂ เหลือครึ่งถังแล้วนะ วางเส้นทางดีๆ']],low:[['shock','O₂ ใกล้หมด! แวะประตูเวลาหรือจุดพักเถอะ'],['sweat','หายใจเริ่มติดขัดแล้ว... หาถังเติมด่วน!']],crit:[['panic','ไม่พอสำหรับก้าวหน้าแล้ว! ก้าวต่อไปจะเจ็บตัวนะ!'],['scared','ถังว่างแล้ว! ต้องเติม O₂ เดี๋ยวนี้!']],empty:[['gah','ขาดอากาศ! ทุกก้าวเสีย HP แล้ว!'],['cry','ทนอีกนิด... รีบไปถึงบอสให้ได้!']]};
const O2HEAD={warn:'O₂ ครึ่งถัง',low:'⚠ O₂ ต่ำ',crit:'⚠ O₂ วิกฤต',empty:'☠ ขาดอากาศ'};
function o2Fx(view){if(typeof document==='undefined'||!document.body||!document.body.appendChild||window.__auto)return;let v=document.getElementById('o2vig');if(!v){v=document.createElement('div');v.id='o2vig';document.body.appendChild(v)}
 const run=S.run,on=!!(S.camp&&run&&!run.train&&(view==='cmap'||view==='fight')),t=on?o2Tier(run):'ok';v.className=on&&O2R[t]>=2?`t-${t} v-${view}`:'';if(!on)return;
 if(view!=='cmap')return;
 if(S.o2seen!=null&&run.o2>S.o2seen){const g=run.o2-S.o2seen,b=document.querySelector('#app .o2bar');if(b){b.classList.add('gain');const f=document.createElement('i');f.className='o2up';f.textContent=`+${g} 🫧`;b.appendChild(f)}try{tone(880,.08,'sine',.05,1320);tone(1320,.1,'sine',.04,1760,.07)}catch(e){}}
 S.o2seen=run.o2;
 if(S.o2hit){S.o2hit=0;const f=document.createElement('div');f.className='o2hurt';f.innerHTML=`<b>HP -${O2HURT}</b><span>${TX('ขาดอากาศ!')}</span>`;document.body.appendChild(f);setTimeout(()=>f.remove(),1300);try{noise(.12,.2);tone(140,.3,'sawtooth',.06,70)}catch(e){}}
 const a=S.o2alert;if(a){S.o2alert=null;o2Banner(a)}
 if(P.camp.op2&&(P.fw||0)>0&&S.camp&&(S.camp.pi||0)===0){P.camp.op2=0;saveP();const L=OPENING.slice(12).concat(PLANETS[0].intro.slice(1));setTimeout(()=>{if(S.screen==='cmap')story(L,()=>{S.screen='cmap';render()})},300);return}// v63: rest of the opening story, after the first win
 if(run.at&&!(P.tips||{}).n_o2)setTimeout(()=>{if(S.screen==='cmap')tutShow('o2')},a?4500:400);else if(!a)mapTalk(run)}
// v67: map banter + captain path lines as small bubbles (non-blocking). One beat per step, each beat once per run.
function mapTalk(run){if(run.train||!run.at)return;const pl=PLANETS[run.pi],T=pl.talk||{},k=run.at[0],key=run.at.join(':');if(run.tk===key)return;run.tk=key;run.said=run.said||{};const n=run.G[k][run.at[1]];
 const beat=[n.t==='crew'&&'crew',n.t==='event'&&'ev'+n.ev,'start',k>=2&&'mid',k>=4&&'f56',k>=6&&'late'].find(b=>b&&T[b]&&!run.said[b]);
 if(beat){run.said[beat]=1;return talkSay(T[beat])}
 const nx=n.nx.map(j=>run.G[k+1]&&run.G[k+1][j]).filter(Boolean);if(nx.length<2||Math.random()<.4)return;const c=capId(),who=PATHL[c]?c:'nova',t=nx[Math.floor(Math.random()*nx.length)].t,i=t==='rest'?1:(t==='event'||t==='gate')?2:0;talkSay([[who==='nova'?NOVA:who,PATHL[who][i]]])}
// v67 talkSay: wide screens put the bubble in the free corner beside the map column; phones put it in the page under the map so nothing is covered
function talkSay(L){if(typeof document==='undefined'||!document.body||!document.body.appendChild)return;document.querySelectorAll('.mtalk').forEach(x=>x.remove());const b=document.createElement('div'),m=document.querySelector('#app .cmap'),wide=innerWidth>=1000&&innerWidth>innerHeight;b.className='mtalk'+(wide?' fx':'');if(!wide&&m&&m.after)m.after(b);else{document.body.appendChild(b);mapDock(b)}let i=0;
 const step=()=>{if(i>=L.length||S.screen!=='cmap'){b.remove();return}const [w,t,m]=L[i++],src=w===NOVA?`art/nova/${NOVA_MOODS.includes(m)?m:'friendly'}.webp`:(avSrc(w,m||'ready')||'');b.innerHTML=`<div class="mtb" key="${i}">${src?`<img src="${src}" alt="">`:''}<div><b>${w===NOVA?'NOVA':w==='c37'?TX('หมายเลข 37'):E(CARDS[w]?CARDS[w].n:w)}</b><span>${E(TX(t))}</span></div></div>`;setTimeout(step,Math.max(2200,900+String(TX(t)).length*45))};step()}
// TUM 15 Dec: map speech (O₂ warning, map talk) must never cover the star map nodes. Wide screens: the free side column
// beside the map (bottom, O₂ warning stacked above a talk bubble). Narrow screens: the O₂ warning goes to the top or bottom
// edge, whichever is clear of the nodes the player can step on next (and the current one); talk bubbles already sit under the map.
function mapDock(b,mid){const m=document.querySelector('#app .cmap');if(!m||!b.getBoundingClientRect)return false;const W=innerWidth,H=innerHeight,M=m.getBoundingClientRect(),g=12,side=Math.max(M.left,W-M.right)-2*g;
 const put=(cx,y,w,bot)=>{b.style.left=(mid?cx:cx-w/2)+'px';b.style.right='auto';b.style.width=w+'px';if(bot){b.style.top='auto';b.style.bottom=y+'px'}else{b.style.top=y+'px';b.style.bottom='auto'}};
 if(side>=260){const w=Math.min(380,side),L=M.left>=W-M.right,t=mid&&document.querySelector('.mtalk.fx');put(L?M.left/2:M.right+(W-M.right)/2,g+(t?t.offsetHeight+g:0),w,1);return true}
 if(!mid)return false;const w=Math.min(380,W-2*g),h=b.offsetHeight||116,hot=[...m.querySelectorAll('.cn.can,.cn.cur')].map(n=>n.getBoundingClientRect()),hit=(y0,y1)=>hot.filter(r=>r.bottom>y0&&r.top<y1).length;
 const top=hit(g,g+h),bot=hit(H-g-h,H-g);put(W/2,g,w,bot<top||(bot===top&&W<H));return true}
function o2Banner(t){const id=AVM[capId()]?capId():'c37',L=O2BARK[t],[m,line]=L[Math.floor(Math.random()*L.length)],f=o2Plan(S.run),b=document.createElement('div');document.querySelectorAll('.o2ban').forEach(n=>n.remove());b.className=`o2ban t-${t}`;
 b.innerHTML=`<div class="o2bh">${TX(O2HEAD[t])}<small>O₂ ${S.run.o2}${f.bad?` · ${TX('ขาด')} ${f.bad} ${TX('ก้าว')}`:''}</small></div><div class="o2bb"><img src="${avSrc(id,m)||''}" alt=""><div><b>${id==='c37'?TX('หมายเลข 37'):E(CARDS[id].n)}</b><span>${E(TX(line))}</span></div></div>`;document.body.appendChild(b);mapDock(b,1);
 try{if(t!=='warn'){[0,.22].forEach(d=>tone(t==='empty'?330:560,.14,'square',.04,null,d))}else tone(700,.12,'triangle',.04)}catch(e){}setTimeout(()=>{b.classList.add('out');setTimeout(()=>b.remove(),450)},3800)}
const capRevealOld=id=>{const src=heroImg(id,{full:1}),av=avSrc(id,'hype');return`<div class="crev" style="--rc:${RAR[4][1]}"><div class="crays"></div><div class="cburst"></div>${Array.from({length:18},(_,k)=>`<i class="csp" style="--x:${(k*53)%100}%;--d:${(k%6)*.25}s"></i>`).join('')}<div class="cin"><div class="cnew">NEW CAPTAIN!</div>${src?`<img class="cart" src="${src}" alt="">`:`<div class="cart">${heroArt(id)}</div>`}<div class="cinfo">${av?`<img class="cav" src="${av}" alt="">`:''}<div><b class="cnm">👑 ${E(CARDS[id].n)}</b><small>${E(TX((CPTK[id]||{}).t||''))}</small><p>“${E(TX(CARDS[id].q||''))}”</p></div></div><div class="cbtns"><button class="btn gold big" data-a="capset" data-id="${id}">👑 ${TX('ตั้งเป็นกัปตันเลย!')}</button><button class="btn" data-a="capclose">${TX('ไว้ทีหลัง')}</button></div><p class="sub">${TX('เปลี่ยนกัปตันได้ทุกเมื่อที่หน้า ลูกเรือ')}</p></div></div>`};
/* UI AAA (UI-09 + open question 3 = A, TUM 15 Dec): NEW CAPTAIN reads the captain's real Star Hoard ult (HCPT/HCR, the same data
   as the fight's ult panel and the team screen), never the card-era CPTK text. Dark Kinetic 45° panel instead of the purple starburst. */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.repeat||(e.key!=='Enter'&&e.key!=='Escape'))return;const b=document.querySelector(`#app .crev2 [data-a="${e.key==='Enter'?'capset':'capclose'}"]`);if(!b)return;e.preventDefault();e.stopImmediatePropagation();b.click()},true);/* NEW CAPTAIN: Enter = set as captain, Esc = later */
/* TUM 16 Dec: NEW CAPTAIN background = the planet she was rescued on (story art), dimmed, + role-colour rays, holo floor, CAPTAIN watermark, 45° hazard band */
const CREV_ENV={ignis:'ignis_core',terra:'terra_nest',voltis:'voltis_tower',zephyra:'zephyra_tower'};
function crevEnv(id){const pl=PLANETS.find(p=>p.boss===id);return pl&&CREV_ENV[pl.id]||'ark_bridge'}
const capReveal=id=>{if(!HOARD||typeof HCR==='undefined'||!HCR[id])return capRevealOld(id);
 const src=heroImg(id,{full:1}),av=avSrc(id,'hype'),r=HCR[id],ro=HCROLE[r[0]],u=HCPT[id]||['',''];
 return`<div class="crev2" style="--rc:${ro[0]}"><div class="crev2-bg" aria-hidden="true"><i class="crev2-env" style="background-image:url(art/bg/story/${crevEnv(id)}.webp)"></i><i class="crev2-rays"></i><i class="crev2-floor"></i><b class="crev2-wm">CAPTAIN</b><i class="crev2-hz"></i></div>
 <div class="crev2-in"><div class="crev2-art">${src?`<img src="${src}" alt="" draggable="false">`:heroArt(id)}</div>
 <section class="crev2-info"><div class="crev2-kick"><i></i>NEW CAPTAIN<span>${TX('กัปตันเข้าร่วมทีม')}</span></div>
  <h1 class="crev2-nm">👑 ${E(CARDS[id].n)}</h1>
  <div class="k-chamfer k-chamfer--gold crev2-ult" data-cut>
   <div class="crev2-ut"><span class="crev2-role">${hcIco(r[0],16)} ${TX(ro[1])}</span><small>${TX('ท่าไม้ตาย')} <kbd class="k-keycap">Q</kbd></small></div>
   <b class="crev2-un">${E(TX(u[0]))}</b>
   <div class="crev2-big"><b>${E(TX(r[1]))}</b><span>${E(TX(r[2]))}</span></div>
   <div class="crev2-use"><i>${TX('ใช้ตอน')}</i>${E(TX(r[3]))}</div></div>
  ${CARDS[id].q?`<div class="k-chamfer crev2-q" data-cut>${av?`<img src="${av}" alt="" draggable="false">`:''}<p>“${E(TX(CARDS[id].q))}”</p></div>`:''}
  <div class="crev2-btns"><button class="k-btn k-btn--primary is-ready" data-a="capset" data-id="${id}">👑 ${TX('ตั้งเป็นกัปตันเลย!')}<kbd class="k-keycap">ENTER</kbd></button><button class="k-btn k-btn--secondary" data-a="capclose">${TX('ไว้ทีหลัง')}</button></div>
  <p class="crev2-sub">${TX('เปลี่ยนกัปตันได้ทุกเมื่อที่หน้า จัดทีม & กัปตัน')}</p></section></div></div>`};
// #14 anime-style result header: VICTORY banner, MVP heroine with a speech bubble, stat chips, expression avatars
const vicHead=kind=>{const F=S.f,p=F&&F.p,cap=UNL().cap&&capId(),mvp=(p&&p.lastHero)||cap||'mercury',c=CARDS[mvp]||{},src=heroImg(mvp,{full:1}),st=(p&&p.st)||{};
 const avs=[cap,'c37'].filter(Boolean).map(id=>avSrc(id,kind==='fail'?'cry':'hype')).filter(Boolean);
 return`<section class="vich ${kind}"><div class="vsl"></div><div class="vban"><b>${kind==='fail'?'DEFEAT...':kind==='clear'?'MISSION CLEAR!':'VICTORY!'}</b></div>
 <div class="vmvp">${src?`<img src="${src}" alt="">`:heroArt(mvp)}<span class="vtag">${kind==='fail'?'...':'MVP'}</span><div class="vbub">“${E(TX(c.q||''))}”<small>— ${E(c.n||'')}</small></div></div>
 ${softTipLine(F)}<div class="vstat">${p?`<span><i>PERFECT</i><b>${st.perf||0}</b></span><span><i>CHAIN</i><b>${st.link||0}</b></span>${S.isTut?'':`<span><i>RANK</i><b>${formRank(F)}</b></span>`}`:''}${F&&F.time?`<span><i>TIME</i><b>${Math.round(F.time)}s</b></span>`:''}</div>
 <div class="vavs">${avs.map((a,i)=>`<img src="${a}" style="--i:${i}" alt="">`).join('')}</div></section>`};
// v50 #7: team HP shown at the top of the Victory screen, same bar style as in battle
const vicHP=()=>{const F=S.f,p=F&&F.p;if(!p)return'';const fr=Math.max(0,p.hp)/p.max,col=fr>.5?'#2ee6c8':fr>.25?'#ffb22e':'#ff6b4f';
 return`${astTag()}<div class="vhpbar"><span class="tp-lbl">HP <b>${TX('ทีมเรา')}</b></span><div class="ehp me" style="--p:${(fr*100).toFixed(1)}%;--lag:${(fr*100).toFixed(1)}%;--hc:${col};--uc:rgba(255,255,255,.06)"><i class="u"></i><i class="lg"></i><i class="f"></i><i class="sg"></i></div><span class="tp-num">${Math.max(0,p.hp)}<small>/${p.max}</small></span></div>`};
const rescueBox=id=>{const k=id+':'+(S.run&&S.run.room),t=performance.now();if(S._rsK!==k){S._rsK=k;S._rsT=t}return`<div class="rescue${t-S._rsT<400?' rs-in':''}">${heroArt(id)}<div><b>${TX("ช่วยลูกเรือสำเร็จ!")}</b> ${E(rwName(id))} ${P.own[id]>1?`<span class="chip gold">★ ${TX("ดาวเพิ่ม")}</span>`:`<span class="chip gold">${TX("เข้าร่วมทีมถาวร")}</span>`}${rescueTalk(id)}</div></div>`};
function rescueTalk(id){const C=P.camp,cp=SQUAD[id];let h=cp&&P.own[cp]&&GREET[id]?`<div class="rs-greet"><b>${E(rwName(cp))}:</b> ${E(TX(GREET[id]).split(CARDS[id].n).join(rwName(id)))}</div>`/* TUM 16 Dec: one spelling of each name on the victory page (the pick card/button use rwName) */:`<div class="sub">"${E(TX(RESCUE[hsh(id)%RESCUE.length]))}"</div>`;
 if(!C||!cp||P.own[id]>1)return h;const i=syncLog().indexOf(id);if(i<0)return h;
 if(i<shOpen()){h+=`<div class="rs-shard"><small>◆ ${TX('เศษความจริง')} #${i+1}</small>"${E(TX(SHARDS[i]))}"</div>`;if(!C.shTut){C.shTut=1;S.shTut=id}if(S.shTut===id)h+=`<div class="rs-nova"><i></i>NOVA: ${TX('เศษความทรงจำของลูกเรือถูกบันทึกไว้แล้วค่ะ เปิดดูได้ที่ CREW LOG ในห้องควบคุม')}</div>`}
 else h+=`<div class="rs-shard dim">"${TX('...มีบางอย่างในหัว แต่ยังนึกไม่ออก')}"</div>`;
 return h}
const addScore=(l,v)=>{S.run.score+=v;S.run.parts.push([l,v])};
function nextRoom(){const run=S.run;run.room++;S.free=false;if(run.bd&&S.trial){S.screen='map';bdArrive();return render()}if(S.camp&&run.train&&run.at&&run.at[0]===run.G.length-1)return campFinish(true);S.screen=S.camp?'cmap':'map';render()}
const tutStep=()=>S.tut!=null?TUT[S.tut]:null;
const addSync=v=>{const F=S.f;if(F&&F.sty&&F.sty.k==='tactician'&&S.screen==='fight')v*=F.sty.t>1?1.7:1.5;S.run.sync=Math.min(100,S.run.sync+Math.round(v))};
function addBreak(v){const f=S.f.foe;if(f.stun||f.hp<=0||!f.bmax)return;f.brk=Math.min(f.bmax,f.brk+v*(S.f.sty&&S.f.sty.k==='blitz'?1.5:1));if(f.brk>=f.bmax){sqStun(f);f.brk=0;if(!S.isTut)f.bmax=Math.round(f.bmax*(S.f.type==='boss'?1.15:1.3));f.stun=1;f.stunT=STUN;FX.mood('dazed',STUN*1000);gag('fever');f.inc=1.5;S.f.taps=0;S.f.fmax=0;conStart(S.f);S.log.push(TX('<b>ศัตรูมึน!</b> แตะศัตรูรัวๆ · การ์ดชาร์จเร็ว 2 เท่า'));FX.breakFx();SFX.brk();bigText(TX('ศัตรูมึน!'),'gold',S.isTut?TX('แตะศัตรูรัวๆ!'):TX('เกจมึนเต็ม')+' · '+gunHow());if(!S.isTut&&S.f.p)bark(deckHero(),pickL(BARK.brk))}}
window.__brk=v=>addBreak(v);/* test hook (layout checks) */
// #9 + #5: the played card flies off with a USED stamp: attack cards to the enemy, shield/heal cards down into OUR HP bar, which then glows
