// ===== Daily Run Dungeon: game logic + HTML UI. Pure logic is renderer-agnostic so it can move into a mobile wrapper later. =====
{
const mul=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const R=(s,salt)=>mul((s*9973+salt*7919)>>>0);
const pick=(r,a)=>a[Math.floor(r()*a.length)];
const shuffle=(r,a)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const wpick=(r,items,wf)=>{const w=items.map(wf),t=w.reduce((x,y)=>x+y,0);let v=r()*t;for(let i=0;i<items.length;i++){v-=w[i];if(v<=0)return items[i]}return items[items.length-1]};
const LS={get(k){try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const dt=new Date(),TODAY=dt.getFullYear()*10000+(dt.getMonth()+1)*100+dt.getDate();
const E=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const sleep=ms=>window.__auto?Promise.resolve():new Promise(r=>setTimeout(r,ms));
const FX=window.FX;
// ----- profile & growth -----
const P=Object.assign({xp:{},tut:0,assist:false,mute:false,music:true},LS.get('ddr3-prof')||{});const saveP=()=>LS.set('ddr3-prof',P);
const TH=[0,30,80,150,250];
const lvl=id=>{const x=P.xp[id]||0;let l=1;for(let i=1;i<TH.length;i++)if(x>=TH[i])l=i+1;return l};
const xpBar=id=>{const l=lvl(id),x=P.xp[id]||0;return l>=5?1:(x-TH[l-1])/(TH[l]-TH[l-1])};
const cmdRank=()=>1+Math.floor(Object.values(P.xp).reduce((a,b)=>a+b,0)/120);
// ----- sound (synthesized, no files) -----
let AC=null,pageOn=true,gestured=false;const ac=()=>{if(!pageOn)return null;if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{AC=new C()}catch(e){return null}}if(AC.state==='suspended')AC.resume();return AC};
function tone(f,d,type,v,f2,at){const a=ac();if(!a||P.mute)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.03)}
function noise(d,v,at){const a=ac();if(!a||P.mute)return;const t=a.currentTime+(at||0),b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v||.2;s.connect(g).connect(a.destination);s.start(t)}
const arp=(fs,d,ty,v,gap)=>fs.forEach((f,i)=>tone(f,d,ty,v,null,i*gap));
const SFX={card:()=>tone(620,.08,'triangle',.1,940),atk:()=>{noise(.14,.22);tone(240,.14,'sawtooth',.07,80)},big:()=>{noise(.3,.35);tone(300,.35,'sawtooth',.1,50)},blk:()=>{tone(900,.18,'triangle',.1);tone(1350,.22,'sine',.07,null,.04)},
heal:()=>arp([660,880,1100],.15,'sine',.09,.07),link:()=>arp([784,988,1319,1568],.12,'square',.05,.05),hurt:()=>{noise(.22,.3);tone(150,.22,'square',.09,60)},parry:()=>{tone(1800,.12,'square',.08,2400);tone(2600,.25,'sine',.07,null,.05)},
win:()=>arp([523,659,784,1047],.28,'triangle',.13,.12),lose:()=>arp([392,330,262,196],.32,'sine',.11,.18),click:()=>tone(460,.05,'sine',.07),
perfect:()=>arp([1047,1568],.12,'triangle',.1,.05),good:()=>tone(880,.1,'triangle',.08),miss:()=>tone(180,.15,'sawtooth',.06,120),rare:()=>arp([880,1175,1397,1760,2093],.22,'sine',.08,.06),lvup:()=>arp([659,784,988,1319,1568],.18,'triangle',.1,.08),deny:()=>tone(160,.12,'square',.05),
sync:()=>{arp([523,659,784,1047,1319,1568],.1,'sawtooth',.06,.04);noise(.5,.15,.25)},
charge:()=>tone(220,.75,'sawtooth',.05,900),laser:()=>{tone(1500,.28,'square',.07,160);noise(.18,.18)},swish:()=>{noise(.12,.28);tone(1000,.12,'sine',.05,280)},guard:()=>{tone(620,.28,'triangle',.13);tone(930,.32,'triangle',.08,null,.02)},
shield:()=>{tone(150,.45,'sine',.16,520);tone(960,.3,'triangle',.06,null,.1)},magic:()=>arp([523,659,784,1047,1319],.28,'sine',.07,.05),impact:()=>{noise(.4,.42);tone(95,.45,'sine',.32,38)},banner:()=>{noise(.18,.12);tone(500,.18,'sawtooth',.04,1400)},
 brk:()=>{noise(.5,.4);arp([2400,1900,1500,1100,800],.18,'square',.05,.04);tone(70,.6,'sine',.35,30)},ur:()=>{arp([523,659,784,1047,1319,1568,2093],.3,'triangle',.1,.07);arp([1568,2093,2637],.6,'sine',.06,.12);noise(.4,.1,.5)},finish:()=>{tone(90,.8,'sine',.35,30);noise(.6,.35,.05);arp([523,784,1047,1568],.4,'sawtooth',.06,.06)}};
// ----- battle music (synthesized loop, no audio files) -----
const MUS=(()=>{let bus,bassF,leadF,timer=null,step=0,next=0,kind='battle',loop=0,nb=null;const mf=n=>440*Math.pow(2,(n-69)/12);
 const env=(t,d,v,dst)=>{const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(dst);return g};
 const osc=(type,f,t,d,v,dst,det)=>{const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.connect(env(t,d,v,dst));o.start(t);o.stop(t+d+.02)};
 const kick=t=>{const o=AC.createOscillator();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);o.connect(env(t,.2,.95,bus));o.start(t);o.stop(t+.22)};
 const nz=(t,d,v,hp)=>{if(!nb){nb=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}const s=AC.createBufferSource();s.buffer=nb;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=hp;s.connect(f);f.connect(env(t,d,v,bus));s.start(t);s.stop(t+d+.02)};
 const CH=[[45,[0,3,7]],[41,[0,4,7]],[43,[0,4,7]],[40,[0,4,7]]];
 const MEL={0:[81,2],2:[84,2],4:[88,4],8:[86,2],10:[84,2],12:[83,4],16:[81,2],18:[84,2],20:[89,4],24:[88,2],26:[86,2],28:[84,4],32:[83,2],34:[86,2],36:[91,4],40:[89,2],42:[88,2],44:[86,4],48:[88,4],52:[86,2],54:[84,2],56:[83,4],60:[80,4]};
 const sx=()=>60/(kind==='boss'?166:152)/4;
 function sched(s,t){const st=s%16,[root,tri]=CH[Math.floor(s/16)%4],d=sx();
  if(st%4===0)kick(t);if(kind==='boss'&&(st===14||st===7))kick(t);if(st===4||st===12)nz(t,.17,.5,1100);if(st%2===1)nz(t,.035,.16,7500);if(st%4===2)nz(t,.11,.1,6000);
  osc('sawtooth',mf(root+[0,0,12,0,0,12,0,7][st%8]),t,d*.9,.17,bassF);
  osc('square',mf(root+24+[0,tri[1],tri[2],12,tri[2],tri[1],0,tri[1]][st%8]),t,d*.8,.03,leadF);
  if(st===0)for(const k of tri)osc('triangle',mf(root+24+k),t,d*16*.95,.028,bus);
  if(loop%2===1||kind==='boss'){const m=MEL[s%64];if(m){osc('sawtooth',mf(m[0]),t,d*m[1]*1.1,.055,leadF,-8);osc('square',mf(m[0]),t,d*m[1]*1.1,.035,leadF,8)}}
  if(s%64===63)loop++}
 return{start(k){if(!gestured||!pageOn||P.mute||!P.music||S.screen!=='fight')return;const a=ac();if(!a)return;if(timer&&kind===k)return;this.stop(true);kind=k;
   bus=a.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(.2,a.currentTime+.8);const comp=a.createDynamicsCompressor();bus.connect(comp);comp.connect(a.destination);
   bassF=a.createBiquadFilter();bassF.type='lowpass';bassF.frequency.value=750;bassF.Q.value=7;bassF.connect(bus);
   leadF=a.createBiquadFilter();leadF.type='lowpass';leadF.frequency.value=3400;leadF.connect(bus);const dl=a.createDelay();dl.delayTime.value=.29;const fb=a.createGain();fb.gain.value=.3;leadF.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(bus);
   step=0;loop=0;next=a.currentTime+.1;timer=setInterval(()=>{while(next<a.currentTime+.16){sched(step,next);next+=sx();step++}},25)},
  stop(fast){if(!timer)return;clearInterval(timer);timer=null;const b=bus;if(b&&AC){const n=AC.currentTime;b.gain.cancelScheduledValues(n);b.gain.setValueAtTime(b.gain.value,n);b.gain.linearRampToValueAtTime(0,n+(fast?.15:.9));setTimeout(()=>b.disconnect(),1200)}},
  playing:()=>!!timer}})();
const ICO={atk:'<svg class="ico" viewBox="0 0 24 24"><path d="M14 3h7v7l-9 9-3 1-1-3-4 4-2-2 4-4-3-1 1-3z" fill="currentColor"/></svg>',def:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor"/></svg>',
sup:'<svg class="ico" viewBox="0 0 24 24"><path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" fill="currentColor"/></svg>',ch:'<svg class="ico" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>',
rest:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 1-9z" fill="currentColor"/></svg>',chest:'<svg class="ico" viewBox="0 0 24 24"><path d="M3 9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2H3zm0 3h18v7H3zm8 1v3h2v-3z" fill="currentColor"/></svg>',
ghost:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 0-8 8v12l3-2 2 2 3-2 3 2 2-2 3 2V10a8 8 0 0 0-8-8zm-3 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" fill="currentColor"/></svg>'};
ICO.crown='<svg class="ico" viewBox="0 0 24 24"><path d="M3 7l5 4 4-7 4 7 5-4-2 12H5z" fill="currentColor"/></svg>';ICO.skull='<svg class="ico" viewBox="0 0 24 24"><path d="M12 2a9 9 0 0 0-9 9c0 3 1.5 5.5 4 7v3h3v-2h4v2h3v-3c2.5-1.5 4-4 4-7a9 9 0 0 0-9-9zM8.5 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" fill="currentColor"/></svg>';
const DOORICO={fight:'atk',elite:'ch',rest:'rest',chest:'chest',ghost:'ghost',boss:'ghost'};
// ----- QTE (timing logic here, drawing in FX or DOM fallback) -----
const QM={perfect:1.3,good:1,miss:.6};const qEl=document.getElementById('qte');
const stagePos=()=>{const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return null;const r=el.getBoundingClientRect();if(r.bottom<140||r.top>innerHeight-140)return null;return{x:r.left+r.width/2,y:Math.min(Math.max(r.top+r.height*.5,150),innerHeight-150)}};
const scrollStage=()=>{const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)el.scrollIntoView({block:'start',behavior:'smooth'})};
let qteOn=false;
function qte(kind,label){if(window.__auto)return Promise.resolve(window.__auto==='mix'?(Math.random()<.3?'perfect':Math.random()<.7?'good':'miss'):window.__auto);if(P.assist)return Promise.resolve('good');
 return new Promise(done=>{const color=kind==='parry'?'#ff4d6d':kind==='sync'?'#ffd166':'#3de0ff',D=kind==='sync'?700:950,T=D*.727,useFX=FX.ok,ring=qEl.querySelector('.qring');
  if(useFX)FX.qteShow(color,label,stagePos(),kind==='parry'?.18:.42);else{qEl.style.setProperty('--qc',color);qEl.querySelector('.qlbl').textContent=label;qEl.querySelectorAll('.qres').forEach(n=>n.remove());qEl.classList.add('on');ring.style.display='block'}
  const t0=performance.now();let over=false,raf;qteOn=true;const fbT=setTimeout(()=>finish(null),D+2500);
  const stepQ=()=>{const t=performance.now()-t0,s=Math.max(.35,2.6-2.2*t/D);if(useFX)FX.qteRing(s);else ring.style.transform=`scale(${s})`;if(t>D+120)finish(null);else raf=requestAnimationFrame(stepQ)};
  const finish=dtv=>{if(over)return;over=true;qteOn=false;clearTimeout(fbT);cancelAnimationFrame(raf);const res=dtv==null?'miss':dtv<=80?'perfect':dtv<=175?'good':'miss';SFX[res]();if(res==='perfect'&&kind==='parry')SFX.parry();cleanup();
   if(useFX){FX.qteResult(res,kind);if(res==='perfect')FX.flash('#ffffff',.5);setTimeout(()=>{FX.qteHide();done(res)},res==='perfect'?520:360)}
   else{ring.style.display='none';const lab=document.createElement('div');lab.className='qres';lab.textContent=res==='perfect'?'PERFECT!':res==='good'?'GOOD':'MISS';qEl.querySelector('.qbox').appendChild(lab);setTimeout(()=>{qEl.classList.remove('on');done(res)},380)}};
  const tap=e=>{e.preventDefault();e.stopPropagation();finish(Math.abs(performance.now()-t0-T))};const key=e=>{if(e.code==='Space'||e.code==='Enter')tap(e)};
  const cleanup=()=>{window.removeEventListener('pointerdown',tap,true);window.removeEventListener('keydown',key,true)};
  window.addEventListener('pointerdown',tap,true);window.addEventListener('keydown',key,true);raf=requestAnimationFrame(stepQ)})}
// ----- combat core -----
const cardVal=(id,lv)=>{const c=CARDS[id],e={...c.e},b=(lv||1)-1;if(e.dmg)e.dmg+=b;if(e.blk)e.blk+=b;if(e.heal)e.heal+=b;return e};
const effText=e=>{const t=[];if(e.dmg)t.push('โจมตี '+e.dmg+(e.hits?'×'+e.hits:''));if(e.blk)t.push('โล่ '+e.blk);if(e.weak)t.push('ศัตรูอ่อนแรง');if(e.heal)t.push('ฟื้น '+e.heal);if(e.en)t.push('+'+e.en+' พลัง');if(e.draw)t.push('จั่ว '+e.draw);if(e.buff)t.push('ทีมโจมตี +'+e.buff);return t.join(' · ')};
const linkText=e=>{const t=[];if(e.dmg)t.push('+'+e.dmg+' ดาเมจ');if(e.hits)t.push('ยิงเพิ่ม '+e.hits+' ครั้ง');if(e.blk)t.push('+'+e.blk+' โล่');if(e.bash)t.push('ดาเมจเท่าโล่');if(e.draw)t.push('จั่ว '+e.draw);if(e.en)t.push('+'+e.en+' พลัง');return t.join(' · ')};
const mkF=(name,hp,deck,r)=>({name,hp,max:hp,blk:0,weak:0,str:0,buff:0,en:0,inc:1,deck:deck.slice(),draw:shuffle(r,deck.slice()),disc:[],hand:[],lastRole:null,st:{atk:0,def:0,sup:0,link:0,perf:0},plays:{}});
const drawN=(f,n,r)=>{for(let k=0;k<n;k++){if(!f.draw.length){f.draw=shuffle(r,f.disc);f.disc=[]}if(!f.draw.length)break;f.hand.push(f.draw.pop())}};
const hit=(s,t,a)=>{a+=s.str;if(s.weak>0)a=Math.floor(a*.7);a=Math.max(0,Math.round(a*(t.inc??1)));const b=Math.min(t.blk,a);t.blk-=b;t.hp-=a-b;return a-b};
const linkReady=(f,id)=>f.lastRole!=null&&CARDS[id].lk.after===f.lastRole;
function applyCard(f,t,id,r,m=1){const c=CARDS[id],L=linkReady(f,id),e=cardVal(id,f.lv?f.lv(id):1);f.en-=c.c;
 if(L)for(const k in c.lk.e)e[k]=(e[k]||0)+c.lk.e[k];f.lastRole=c.role;f.st[c.role]++;f.plays[id]=(f.plays[id]||0)+1;if(L)f.st.link++;let dealt=0,blk=0,heal=0;
 if(e.dmg){const per=Math.round((e.dmg+f.buff)*m);for(let k=0;k<(e.hits||1);k++)dealt+=hit(f,t,per)}
 if(e.blk){blk=Math.round(e.blk*m);f.blk+=blk}if(e.bash)dealt+=hit(f,t,f.blk);if(e.weak)t.weak+=e.weak;
 if(e.heal){heal=Math.min(f.max-f.hp,Math.round(e.heal*m));f.hp+=heal}if(e.en)f.en+=e.en;if(e.draw)drawN(f,e.draw,r);if(e.buff)f.buff+=e.buff;return{dealt,blk,heal,link:L}}
const startTurn=(f,r)=>{f.blk=0;f.en=3;f.lastRole=null;f.buff=0;drawN(f,4,r)};
const endTurn=f=>{if(f.weak>0)f.weak--};
function ghostPlan(g,r){const cl=structuredClone({...g,lv:null,blk:0,en:3,lastRole:null,buff:0}),dummy={hp:999,blk:0,weak:0,str:0},plan=[];
 for(let k=0;k<10;k++){const ok=cl.hand.map((id,i)=>[id,i]).filter(([id])=>CARDS[id].c<=cl.en);if(!ok.length)break;let best=null,bs=-9;
  for(const [id,i] of ok){const c=CARDS[id];let s=r()*.3+(c.role==='atk'?g.h.aggr:c.role==='def'?1-g.h.aggr+(g.hp<g.max*.4?.4:0):.45);if(linkReady(cl,id))s+=.3+.6*g.h.linky;if(c.c===0)s+=.2;if(s>bs){bs=s;best=[id,i]}}
  cl.hand.splice(best[1],1);applyCard(cl,dummy,best[0],r);plan.push(best[0])}g.plan=plan;g.intent={dmg:999-dummy.hp,blk:cl.blk}}
const ghostPrep=(g,r)=>{drawN(g,g.hs||4,r);ghostPlan(g,r)};
function ghostExec(g,t,r,log){g.blk=0;g.en=3;g.lastRole=null;g.buff=0;
 for(const id of g.plan){const i=g.hand.indexOf(id);if(i<0||CARDS[id].c>g.en)continue;g.hand.splice(i,1);const o=applyCard(g,t,id,r);g.disc.push(id);if(log)log(`เอคโค่ใช้ ${CARDS[id].n}${o.link?' LINK!':''}${o.dealt?` โจมตี ${o.dealt}`:''}${o.blk?` โล่ ${o.blk}`:''}`);if(t.hp<=0)break}
 g.disc.push(...g.hand);g.hand=[];g.plan=[]}
function enemyAct(e,p,log){e.blk=0;const x=e.pat[e.pi++%e.pat.length];
 if(x.a){const m=e.charged?2:1;e.charged=false;let dm=0;for(let k=0;k<(x.h||1);k++)dm+=hit(e,p,x.a*m);log(`${e.name} โจมตี ${dm} ดาเมจ`)}
 if(x.d){e.blk+=x.d;log(`${e.name} สร้างโล่ ${x.d}`)}if(x.ch){e.charged=true;log(`${e.name} ชาร์จพลัง! ท่าหน้าแรง ×2`)}}
const willAttack=e=>e.pat?!!e.pat[e.pi%e.pat.length].a:e.intent.dmg>0;
function intentOf(e){if(e.stun)return{c:'var(--gold)',h:'BREAK!',t:'มึนงง ข้ามเทิร์น · รับดาเมจ ×1.5'};if(!e.pat)return{c:'var(--atk)',h:`${ICO.atk} ${e.intent.dmg}${e.intent.blk?` <small>โล่ ${e.intent.blk}</small>`:''}`,t:'แผนเทิร์นหน้า'};
 const x=e.pat[e.pi%e.pat.length];if(x.a){let v=x.a*(e.charged?2:1)+e.str;if(e.weak>0)v=Math.floor(v*.7);return{c:'var(--atk)',h:`${ICO.atk} ${v}${x.h>1?'×'+x.h:''}`,t:'จะโจมตี! เตรียมโล่/ปัดป้อง'}}
 if(x.d)return{c:'var(--def)',h:`${ICO.def} ${x.d}`,t:'จะตั้งโล่ จังหวะปลอดภัย'};return{c:'var(--gold)',h:`${ICO.ch} ชาร์จ`,t:'ท่าหน้าแรง ×2!'}}
function ghostDeck(r,h,size,boost){const d=['mercury','mercury','sedna','sedna','ceres'];while(d.length<size)d.push(wpick(r,IDS,k=>{const c=CARDS[k];return(c.role==='atk'?.4+h.aggr:c.role==='def'?1.4-h.aggr:.6)*(c.r===3?boost*.35:c.r===2?boost:c.r===1?.7:1)}));return d}
function autoBattle(a,b,r){const A=mkF(a.n,40,a.deck,r),B=mkF(b.n,40,b.deck,r);A.h=a.h;B.h=b.h;
 for(let t=0;t<30;t++){ghostPrep(A,r);ghostExec(A,B,r);endTurn(A);if(B.hp<=0)return true;ghostPrep(B,r);ghostExec(B,A,r);endTurn(B);if(A.hp<=0)return false}return A.hp/A.max>=B.hp/B.max}
// ----- run state -----
let S={screen:'home'};const app=document.getElementById('app');
const blankRun=hp=>({hp,max:hp,deck:[],room:0,path:['fight',null,null,'ghost',null,null,'boss'],opts:{},score:0,parts:[],st:{atk:0,def:0,sup:0,link:0,perf:0},plays:{},sync:0});
const ep=()=>EPS[(S.seed||TODAY)%EPS.length];
const foeArt=foe=>foe.pat?['foe'+foe.m.id,foeSrc(foe.m)]:['echo'+foe.face,heroSrc(foe.face,{tint:1,px:512})];
function story(lines,then){S.story={lines,i:0,then};S.screen='story';render()}
function newRun(seed,practice){const r=R(seed,1),run=blankRun(50);run.deck=['mercury','mercury','mercury','sedna','sedna','sedna','ceres',pick(r,['haumea','eris','makemake'])];
 [1,2,4,5].forEach(i=>run.opts[i]=shuffle(R(seed,100+i),['fight','elite','rest','chest']).slice(0,2));S={screen:'map',seed,practice,run,log:[]};story(ep().start,()=>{S.screen='map';render()})}
function startFight(){S.screen='fight';render();FX.setFoe(...foeArt(S.f.foe));MUS.start(S.f.type==='boss'?'boss':'battle')}
function startTutorial(){const r=R(1,1);S={screen:'fight',tut:0,isTut:true,seed:0,practice:true,run:blankRun(40)};S.run.sync=50;
 const p=mkF('คุณ',40,[],r);p.lv=lvl;p.draw=['mercury','sedna','ceres','quaoar','mercury','sedna','ceres','mercury','quaoar','mercury','ceres','mercury','sedna'];
 const foe=mkF(TUTFOE.n,TUTFOE.hp,[],r);foe.pat=TUTFOE.pat;foe.pi=0;foe.m=TUTFOE;foe.brk=0;foe.bmax=3;S.f={p,foe,type:'fight',r,turn:1};S.log=['บทเรียน: เจอหุ่นฝึกซ้อม'];startTurn(p,r);story(PROLOGUE,startFight)}
function enterRoom(type){const run=S.run,i=run.room;run.path[i]=type;
 if(type==='rest'){S.screen='rest';return render()}
 if(type==='chest'){S.rew=rewardOpts('chest');S.screen='reward';S.free=true;SFX.rare();return render()}
 const r=R(S.seed,200+i);let foe;
 if(type==='fight'||type==='elite'){const m=pick(r,type==='elite'?ELITES:MOBS),k=1.2+i*.12;foe=mkF(m.n,Math.round(m.hp*k),[],r);foe.m=m;foe.pat=m.pat.map(x=>({...x,a:x.a&&Math.round(x.a*(1.35+i*.08)),d:x.d&&Math.round(x.d*k)}));foe.pi=0}
 else{const boss=type==='boss',g=boss?{n:'แชมป์เมื่อวาน '+pick(r,GP).n,h:{aggr:.6+r()*.25,linky:.9}}:pick(r,GP);
  foe=mkF('เอคโค่ของ '+g.n,boss?80:50,ghostDeck(r,g.h,boss?11:9,boss?.5:.12),r);foe.h=g.h;foe.hs=boss?4:3;foe.face=wpick(r,foe.deck,k=>CARDS[k].r+.2);ghostPrep(foe,r)}
 foe.brk=0;foe.bmax={fight:4,elite:5,ghost:5,boss:6}[type];
 const p=mkF('คุณ',run.max,run.deck,R(S.seed,500+i));p.hp=run.hp;p.lv=lvl;
 S.f={p,foe,type,r:R(S.seed,600+i),turn:1};S.log=[`ห้อง ${i+1}: เจอ ${foe.name}`];startTurn(p,S.f.r);
 if(type==='ghost')story(ep().ghost,startFight);else if(type==='boss')story(ep().boss,startFight);else startFight()}
const addScore=(l,v)=>{S.run.score+=v;S.run.parts.push([l,v])};
function nextRoom(){S.run.room++;S.free=false;S.screen='map';render()}
const tutStep=()=>S.tut!=null?TUT[S.tut]:null;
const addSync=v=>{S.run.sync=Math.min(100,S.run.sync+v)};
function addBreak(v){const f=S.f.foe;if(f.stun||f.hp<=0||!f.bmax)return;f.brk=Math.min(f.bmax,f.brk+v);if(f.brk>=f.bmax){f.brk=0;f.stun=1;f.inc=1.5;S.log.push('<b>BREAK!</b> ศัตรูเสียหลัก ข้ามเทิร์นถัดไป รับดาเมจ ×1.5');FX.breakFx();SFX.brk()}}
async function playCard(idx){const {p,foe,r}=S.f,id=p.hand[idx],c=CARDS[id],ts=tutStep();
 if(ts&&(ts.next||ts.need!==id)){SFX.deny();return}if(c.c>p.en){SFX.deny();return}
 S.busy=true;S.playing=idx;render();SFX.banner();await FX.skillBanner('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,c.sk,ROLE[c.role].h);const res=await qte(c.role,`${c.sk}!`),m=QM[res];if(res==='perfect'){p.st.perf++;addSync(10)}
 if(c.role==='atk')p.lastHero=id;p.hand.splice(p.hand.indexOf(id),1);const o=applyCard(p,foe,id,r,m);p.disc.push(id);if(o.link)addSync(25);if(foe.hp>0&&res==='perfect')addBreak(c.role==='atk'?(o.link?2:1):o.link?1:0)
 S.log.push(`<b>${c.n}</b>${res==='perfect'?' PERFECT':''}${o.link?' LINK!':''}${o.dealt?` โจมตี ${o.dealt}`:''}${o.blk?` โล่ ${o.blk}`:''}${o.heal?` ฟื้น ${o.heal}`:''}${c.e.en?' +พลัง':''}${c.e.buff?' ทีมแรงขึ้น':''}`);
 const hits=(c.e.hits||1)+(o.link&&c.lk.e.hits?c.lk.e.hits:0);FX.roleFx(c.role,{dealt:o.dealt,blk:o.blk,heal:o.heal,hits,perfect:res==='perfect',aux:c.e.buff?'buff':c.e.en?'en':c.e.draw?'draw':null});
 if(c.role==='atk'){SFX.swish();setTimeout(res==='perfect'?SFX.impact:SFX.big,120)}else if(c.role==='def'){SFX.shield();if(o.dealt)setTimeout(SFX.big,300)}else{SFX.magic();if(o.heal)SFX.heal()}
 if(o.link){setTimeout(SFX.link,90);S.linkPop=1}if(ts)S.tut++;S.busy=false;S.playing=null;check()||render()}
async function syncStrike(){const {p,foe}=S.f;if(S.run.sync<100||S.busy)return;S.busy=true;render();const id=p.lastHero||'mercury';SFX.sync();await FX.cutIn('cut'+id,heroSrc(id,{px:512,nobg:1}),CARDS[id].n,'SYNC STRIKE!');let tot=0;
 for(let k=0;k<3;k++){const res=await qte('sync',`SYNC ${k+1}/3`),d=hit(p,foe,Math.round((6+lvl(id))*QM[res]));tot+=d;FX.hitFoe(d,'p','atk');SFX.big();if(res==='perfect')addBreak(1);render();if(foe.hp<=0)break;await sleep(140)}
 S.run.sync=0;S.log.push(`<b>SYNC STRIKE</b> ของ${CARDS[id].n} รวม ${tot} ดาเมจ!`);S.busy=false;check()||render()}
async function endPlayerTurn(){const ts=tutStep();if(ts&&ts.need!=='end'){SFX.deny();return}if(ts)S.tut++;
 const {p,foe,r}=S.f,log=s=>S.log.push(E(s)),hp0=p.hp;S.busy=true;p.disc.push(...p.hand);p.hand=[];endTurn(p);render();let res=null;
 if(foe.stun){log(`${foe.name} เสียหลัก ขยับไม่ได้!`);if(foe.pat)foe.pi++;else{foe.disc.push(...foe.hand);foe.hand=[];foe.plan=[]}foe.stun=0;foe.inc=1;FX.setStun(false);await sleep(500)}
 else{if(willAttack(foe)){const at=foe.pat?(foe.m.at||ATKTYPE[foe.m.k]||'melee'):'melee';scrollStage();await sleep(350);FX.foeWindup(at);SFX.charge();res=await qte('parry',at==='ranged'?'ปัดกระสุน!':'ปัดดาบ!');FX.parryResult(res,at);(at==='ranged'?SFX.laser:SFX.swish)();if(res==='good')SFX.guard();p.inc=res==='perfect'?0:res==='good'?.8:1}
 if(foe.pat)enemyAct(foe,p,log);else ghostExec(foe,p,r,log);}p.inc=1;endTurn(foe);
 if(res==='perfect'){p.st.perf++;addSync(10);const d=hit(p,foe,4);S.log.push('<b>PERFECT PARRY!</b> สวนกลับ '+d);setTimeout(()=>FX.hitFoe(d,'d','def'),320);addBreak(2)}
 else if(res==='good')S.log.push('ปัดป้องได้ ลดดาเมจ 20%');
 if(p.hp<hp0){FX.me('d',hp0-p.hp);setTimeout(SFX.hurt,60)}S.busy=false;
 if(check())return;S.f.turn++;if(S.f.turn>8){foe.str+=2;S.log.push(`${E(foe.name)} คลั่ง! ดาเมจ +2`)}startTurn(p,r);if(!foe.pat)ghostPrep(foe,r);render()}
function check(){const {p,foe,type}=S.f,run=S.run;
 if(p.hp<=0){if(S.isTut){p.hp=p.max;S.log.push('บทเรียน: ฟื้นเลือดให้ ลองใหม่!');return false}run.hp=0;merge(p);SFX.lose();if(window.__auto)finish(false);else{S.busy=true;render();setTimeout(()=>{S.busy=false;finish(false)},600)}return true}
 if(foe.hp<=0){if(window.__auto)FX.foeDie();else{FX.finish();SFX.finish();setTimeout(()=>{FX.foeDie();SFX.win()},420)}const after=()=>{if(S.isTut){P.tut=1;saveP();S.screen='tutdone';render();return}
   merge(p);run.hp=p.hp;addScore(`ชนะ ${foe.name}`,{fight:100,elite:250,ghost:300,boss:600}[type]);
   if(type==='boss'){run.room++;finish(true)}else{S.screen='reward';S.rew=rewardOpts(type);if(S.rew.some(k=>CARDS[k].r===3)){setTimeout(SFX.ur,450);setTimeout(()=>FX.flash('#ff6bd5',.35),450)}else if(S.rew.some(k=>CARDS[k].r===2))setTimeout(SFX.rare,500);render()}};
  if(window.__auto)after();else{S.busy=true;render();setTimeout(()=>{S.busy=false;after()},1500)}return true}return false}
const merge=p=>{for(const k in p.st)S.run.st[k]+=p.st[k];for(const k in p.plays)S.run.plays[k]=(S.run.plays[k]||0)+p.plays[k]};
function rewardOpts(type){const r=R(S.seed,700+S.run.room),o=[];
 for(let n=0;o.length<3&&n<200;n++){const v=r(),rar=type==='chest'?(v<.62?1:v<.93?2:3):type==='fight'?(v<.58?0:v<.9?1:v<.985?2:3):(v<.25?0:v<.68?1:v<.93?2:3);const id=pick(r,IDS.filter(k=>CARDS[k].r===rar));if(!o.includes(id))o.push(id)}return o}
function habits(st){const a=st.atk+st.def?st.atk/(st.atk+st.def):.5,pl=st.atk+st.def+st.sup||1;return{aggr:+a.toFixed(2),linky:+Math.min(1,st.link/pl*1.6).toFixed(2)}}
function finish(alive){const run=S.run;if(S.done)return;S.done=true;
 if(alive)addScore('เลือดเหลือ ×3',run.hp*3);if(run.st.link)addScore(`LINK ${run.st.link} ครั้ง ×15`,run.st.link*15);if(run.st.perf)addScore(`PERFECT ${run.st.perf} ครั้ง ×10`,run.st.perf*10);
 const me={n:'ผีของคุณ',h:habits(run.st),deck:run.deck.slice()};S.me=me;const r=R(S.seed,900);
 S.report=GP.map(g=>({n:g.n,win:autoBattle(me,{n:g.n,h:g.h,deck:ghostDeck(r,g.h,11,.3)},r)}));
 const cleared=Math.min(run.room,7);S.growth=[...new Set(run.deck)].map(id=>{const before=lvl(id),gain=cleared*4+(run.plays[id]||0)*2;P.xp[id]=(P.xp[id]||0)+gain;return{id,gain,before,after:lvl(id)}});saveP();
 if(!S.practice){LS.set('ddr3-run-'+S.seed,{score:run.score});LS.set('ddr3-ghost',me)}
 S.alive=alive;story(alive?ep().win:ep().lose,()=>{S.screen='end';if(S.growth.some(g=>g.after>g.before))setTimeout(SFX.lvup,300);render()})}
// ----- render -----
function cardHTML(id,attr,o={}){const c=CARDS[id],ro=ROLE[c.role],lv=lvl(id),e=cardVal(id,lv);return`<button class="card r${c.r} ${o.ready?'ready':''} ${o.tut?'tutpick':''} ${o.go?'go':''}" style="--c:${ro.h};--rc:${RAR[c.r][1]}" ${attr} ${o.dis?'disabled':''} aria-label="${c.n} ${ro.n}">
 <span class="art">${heroArt(id)}</span><span class="cost">${c.c}</span><span class="role">${ICO[c.role]}${ro.n}</span><span class="rar">${RAR[c.r][0]}</span><span class="frm"></span>
 <span class="bd"><span class="nm">${c.n}<small>Lv${lv}</small></span><span class="tx">${effText(e)}</span><span class="lk"><b style="color:${ROLE[c.lk.after].h}">LINK หลัง${ROLE[c.lk.after].n}</b> ${linkText(c.lk.e)}</span><span class="lks" style="color:${ROLE[c.lk.after].h}">LINK←${ROLE[c.lk.after].n}</span></span></button>`}
const bar=(v,m,cls)=>`<div class="bar ${cls||''}"><i style="width:${Math.max(0,Math.min(1,v/m))*100}%"></i></div>`;
const meter=(l,v,t)=>`<div class="meter"><span>${l}</span>${bar(v,1,'gold')}<span>${t}</span></div>`;
const style=h=>h.aggr>.62?'สายบุก: มักโจมตีหนัก':h.aggr<.45?'สายตั้งรับ: โล่หนา เจาะด้วยดาเมจก้อนใหญ่':'สายสมดุล';
const habitBox=h=>`<div class="sub">${style(h)}</div>`+meter('ชอบบุก',h.aggr,Math.round(h.aggr*100)+'%')+meter('ชอบต่อลิงก์',h.linky,Math.round(h.linky*100)+'%');
const NODE={fight:['ปกติ','atk','n'],elite:['หัวหน้า','skull','e'],rest:['พัก','rest','r'],chest:['ซองฟรี','chest','c'],ghost:['มินิบอส','ghost','m'],boss:['บอส','crown','b']};
const track=mini=>{const run=S.run,cur=run.room,left=6-cur;return`<section class="miles ${mini?'mini':''}"><div class="mhead"><b>${E(ep().t)}</b><span class="sub">ภารกิจ: ${E(ep().goal||'')}</span><span class="sp"></span><span class="mprog">ห้อง ${Math.min(cur+1,7)}/7</span></div>
 <div class="mtrack"><div class="mline"><i style="width:${Math.min(1,cur/6)*100}%"></i></div>${run.path.map((t,i)=>{const fixed=i===0||i===3||i===6,n=t?NODE[t]:null,st=i<cur?'done':i===cur?'on':'next';
  return`<div class="mn ${st} k-${n?n[2]:'q'}"><span class="mc">${n?ICO[n[1]]:'?'}</span><small>${n?n[0]:'เลือกทาง'}</small></div>`}).join('')}</div>
 <div class="mfoot">${left>0?`อีก <b>${left}</b> ห้องถึง <b class="bossw">บอส</b>`:`<b class="bossw">ห้องบอส!</b> สู้ให้สุด`} · ห้อง 4 คือ <b class="minw">มินิบอส (เอคโค่)</b></div></section>`};
function board(score){const r=R(S.seed||TODAY,50),rows=GP.slice(0,8).map(g=>[g.n,Math.round(500+r()*1600)]);if(score!=null)rows.push(['คุณ',score]);rows.sort((a,b)=>b[1]-a[1]);
 return`<table>${rows.map((x,i)=>`<tr class="${x[0]==='คุณ'?'mine':''}"><td><span class="rank">${i+1}</span> ${E(x[0])}</td><td>${x[1].toLocaleString()}</td></tr>`).join('')}</table><div class="note">อันดับจำลองของด่านวันนี้</div>`}
const squad=()=>`<div class="squad">${IDS.map(id=>`<div class="mem" style="--rc:${RAR[CARDS[id].r][1]}">${heroArt(id)}<div><b>${CARDS[id].n}</b> <span class="sub">Lv${lvl(id)} · ${RAR[CARDS[id].r][0]}</span>${bar(xpBar(id),1,'gold')}</div></div>`).join('')}</div>`;
const guide=()=>`<ol class="guide"><li><b>ดูท่าศัตรู</b> ที่ป้ายมุมขวาบน ถ้าจะโจมตีให้มีโล่</li><li><b>เลือกบทบาท</b>: <b style="color:var(--atk)">จู่โจม</b> ลดเลือด · <b style="color:var(--def)">ปกป้อง</b> สร้างโล่ · <b style="color:var(--sup)">สนับสนุน</b> ฟื้น/พลัง/จั่ว</li><li><b>ต่อ LINK</b>: การ์ดเรืองแสงทองได้โบนัส</li><li><b>กดจังหวะ</b> ทุกครั้งที่เล่นการ์ด (PERFECT ×1.3) และตอนศัตรูโจมตี (ปัดป้อง)</li><li>แถบ <b>SYNC</b> เต็ม = ท่าไม้ตาย</li><li><b>BREAK</b>: กด PERFECT ตอนจู่โจม (ได้ LINK ด้วยยิ่งเยอะ) และปัดป้อง PERFECT จะเติมเกจใต้เลือดศัตรู พอเต็มศัตรูมึนงง ข้ามเทิร์นและรับดาเมจ ×1.5</li></ol>`;
const VIEWS={
home(){const done=LS.get('ddr3-run-'+TODAY),g=LS.get('ddr3-ghost');return`
 <section class="hero"><div class="three">${['neptune','uranus','pluto'].map((i,k)=>`<div class="hp${k}">${heroArt(i)}</div>`).join('')}</div>
 <div class="ep"><small>EPISODE วันนี้ · ${String(TODAY).replace(/(\d{4})(\d\d)(\d\d)/,'$3/$2/$1')}</small><b>${ep().t}</b><span class="sub">ภารกิจ: ${E(ep().goal)} · 7 ห้อง ~8 นาที · ห้อง 4 มินิบอส ห้อง 7 บอส</span>
 <div class="row cta">${P.tut?'':`<button class="btn main big" data-a="tut">เริ่มบทเรียน (2 นาที)</button>`}
 ${done?`<span class="chip gold">วันนี้ได้ ${done.score.toLocaleString()} คะแนน</span><button class="btn ${P.tut?'main big':''}" data-a="practice">เล่นซ้อมอีกรอบ</button>`:`<button class="btn ${P.tut?'main big':''}" data-a="start">ออกภารกิจวันนี้</button>`}
 <button class="btn" data-a="random">สุ่มด่านทดสอบ</button>${P.tut?`<button class="btn" data-a="tut">ทวนบทเรียน</button>`:''}</div>
 <label class="toggle"><input type="checkbox" data-a="assist" ${P.assist?'checked':''}> โหมดช่วยกดจังหวะ (ได้ GOOD อัตโนมัติ เหมาะกับเล่นบนรถ)</label></div></section>
 <section class="glass"><div class="row"><h2>หน่วยลูมิแนร์</h2><span class="sp"></span><span class="chip gold">ผู้บัญชาการ Rank ${cmdRank()}</span></div><p class="sub">ทุกภารกิจ สาวๆ ได้ EXP และเลเวลขึ้นถาวร ค่าพลังหลัก +1 ต่อเลเวล (สูงสุด Lv5)</p>${squad()}</section>
 ${g?`<section class="glass"><h2>เงา (เอคโค่) ของคุณ</h2>${habitBox(g.h)}</section>`:''}
 <section class="glass"><h2>อันดับวันนี้</h2>${board(done?done.score:null)}</section>`},
story(){const s=S.story,[who,txt]=s.lines[s.i];return`<section class="vnscene ${who==='nex'?'evil':''}"><div class="vnbg"></div><div class="vnchar" key="${s.i}">${heroArt(who)}</div>
 <div class="vnbox"><span class="who ${who==='nex'?'villain':who===SYS?'sys':''}">${who===SYS?'ระบบ':who==='nex'?'เน็กซ์คอร์':CARDS[who].n}</span><p>${E(txt)}</p><div class="row end"><span class="sub">${S.isTut?'บทนำ':'EPISODE: '+E(ep().t)} · ${s.i+1}/${s.lines.length}</span><span class="sp"></span><button class="btn sm" data-a="sskip">ข้าม</button><button class="btn main" data-a="snext">${s.i<s.lines.length-1?'ต่อไป':'ไปกันเลย!'}</button></div></div></section>`},
map(){const run=S.run,i=run.room,opts=run.opts[i]||[run.path[i]];return track()+`
 <div class="stats"><span>เลือด <b>${run.hp}/${run.max}</b></span><span>หน่วย <b>${run.deck.length}</b> ใบ</span><span>SYNC <b>${run.sync}%</b></span><span>คะแนน <b class="goldt">${run.score}</b></span></div>
 <h2>ห้องที่ ${i+1}: ${opts.length>1?'เลือกเส้นทาง':'ประตูเดียว'}</h2><div class="doors">${opts.map(t=>`<button class="door d-${t}" data-a="enter" data-t="${t}"><span class="dico">${ICO[DOORICO[t]]}</span><b>${TY[t][0]}</b><span class="sub">${TY[t][1]}</span></button>`).join('')}</div>`},
fight(){const {p,foe,turn}=S.f,ghost=!foe.pat,it=intentOf(foe),tut=tutStep(),full=S.run.sync>=100;
 const st=f=>[f.blk?`<span class="chip blue">${ICO.def} ${f.blk}</span>`:'',f.weak?`<span class="chip">อ่อนแรง ${f.weak}</span>`:'',f.buff?`<span class="chip red">ทีม +${f.buff}</span>`:'',f.charged?`<span class="chip gold">ชาร์จอยู่</span>`:'',f.str?`<span class="chip red">คลั่ง +${f.str}</span>`:''].join(' ');
 return(S.isTut?'':track(1))+`<section class="stagewrap"><div id="slot" class="slot ${FX.ok?'':'nofx'}">${FX.ok?'':`<div class="fallback">${ghost?heroArt(foe.face,{tint:1}):foeArtHTML(foe.m)}</div>`}</div>
 <div class="sui top"><div class="foeinfo"><span class="foename">${E(foe.name)}</span>${bar(foe.hp,foe.max,'hp')}<div class="row tight"><span class="hpn">${Math.max(0,foe.hp)}/${foe.max}</span>${st(foe)}</div>${foe.bmax?`<div class="brk ${foe.stun?'on':''}"><span>BREAK</span>${foe.stun?'<b>มึนงง!</b>':Array.from({length:foe.bmax},(_,k)=>`<i class="${k<foe.brk?'f':''}"></i>`).join('')}</div>`:''}</div>
 <div class="bubble"><span class="intent" style="--c:${it.c}">${it.h}</span><span class="isub">${it.t}</span></div></div>
 ${ghost?`<div class="sui habit">${habitBox(foe.h)}</div>`:''}<div class="sui ticker">${S.log.slice(-2).join('<br>')}</div>${S.linkPop?'<div class="linkpop">LINK!</div>':''}</section>
 ${tut?`<div class="coach">${heroArt('ceres')}<div>${tut.t}${tut.next?`<div><button class="btn main sm" data-a="tutnext">${S.tut===TUT.length-1?'เข้าใจแล้ว เล่นเอง':'ถัดไป'}</button></div>`:''}</div></div>`:''}
 <div class="sync ${full?'full':''}"><b>SYNC</b>${bar(S.run.sync,100,'syncb')}<button class="btn gold sm" data-a="sync" ${full&&!S.busy?'':'disabled'}>SYNC STRIKE</button></div>
 <section class="glass me"><div class="row tight"><b>หน่วยลูมิแนร์</b><span class="sub">เทิร์น ${turn}</span>${st(p)}<span class="sp"></span><span class="orbs">${Array.from({length:Math.max(3,p.en)},(_,k)=>`<i class="${k<p.en?'':'x'}"></i>`).join('')}</span></div>
 <div class="row tight">${bar(p.hp,p.max,'hpg')}<span class="hpn">${p.hp}/${p.max}</span></div>
 <div class="hand fan">${p.hand.map((id,k)=>cardHTML(id,`data-a="play" data-i="${k}"`,{dis:S.busy||CARDS[id].c>p.en||!!(tut&&(tut.next||tut.need!==id)),ready:linkReady(p,id)&&CARDS[id].c<=p.en,tut:tut&&tut.need===id,go:S.playing===k})).join('')}</div>
 <div class="endbtn"><span class="sub">จั่ว ${p.draw.length} · ทิ้ง ${p.disc.length}${p.lastRole?` · ใบล่าสุด <b style="color:${ROLE[p.lastRole].h}">${ROLE[p.lastRole].n}</b>`:''}</span><button class="btn main big" data-a="end" ${S.busy||(tut&&tut.need!=='end')?'disabled':''}>จบเทิร์น</button></div></section>`},
reward(){return(S.free?'':track())+`<h2 class="shout">${S.free?'ซองฟรี!':'ชนะ!'} สรรหาสาวเข้าหน่วย 1 คน</h2><div class="hand reveal">${S.rew.map(id=>cardHTML(id,`data-a="take" data-id="${id}"`)).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="btn" data-a="skip">ข้าม (หน่วยเล็ก จั่วใบเก่งบ่อยขึ้น)</button></div>`},
rest(){const run=S.run;return track()+`<h2>จุดพัก</h2><div class="row"><button class="btn main big" data-a="heal">ฟื้นเลือด +${Math.round(run.max*.3)}</button></div><h2>หรือปลดการ์ด 1 ใบ</h2><div class="hand">${run.deck.map((id,k)=>cardHTML(id,`data-a="remove" data-i="${k}"`)).join('')}</div>`},
tutdone(){return`<div class="coach">${heroArt('ceres')}<div><b>จบบทเรียน!</b> สูตรคือ ดูท่าศัตรู → เลือกบทบาท → ต่อ LINK → กดจังหวะให้ PERFECT ไปลุยภารกิจวันนี้กันเลยค่ะ!</div></div><div class="row"><button class="btn main big" data-a="start">ออกภารกิจวันนี้</button><button class="btn" data-a="home">หน้าแรก</button></div>`},
end(){const run=S.run,wins=S.report.filter(x=>x.win).length;return(S.alive?`<h2 class="shout clear">MISSION CLEAR!</h2>`:`<h2 class="shout fail">ถอยทัพที่ห้อง ${run.room+1}</h2>`)+`
 <section class="glass"><table>${run.parts.map(([l,v])=>`<tr><td>${E(l)}</td><td>+${v}</td></tr>`).join('')}<tr class="mine"><td>รวม${S.practice?' (ซ้อม ไม่นับอันดับ)':''}</td><td>${run.score.toLocaleString()}</td></tr></table></section>
 <section class="glass"><h2>การเติบโตของหน่วย</h2><div class="squad">${S.growth.map(g=>`<div class="mem" style="--rc:${RAR[CARDS[g.id].r][1]}">${heroArt(g.id)}<div><b>${CARDS[g.id].n}</b> <span class="sub">+${g.gain} EXP</span>${g.after>g.before?`<div class="lvup">LEVEL UP! Lv${g.before} → Lv${g.after}</div><div class="sub">"${E(CARDS[g.id].q)}"</div>`:`<div class="sub">Lv${g.after}</div>`}${bar(xpBar(g.id),1,'gold')}</div></div>`).join('')}</div></section>
 <section class="glass"><h2>นิสัยวันนี้ กลายเป็นเงาของคุณ</h2>${habitBox(S.me.h)}<p>ระหว่างคุณทำงาน เงาของคุณชนะ <b class="goldt">${wins}/10</b> ได้ค่าหัว <b class="goldt">${wins*35} คริสตัล</b></p><div class="note">ผลจำลองจากการให้เงาสู้กันอัตโนมัติ</div></section>
 ${S.practice?'':`<section class="glass"><h2>อันดับวันนี้</h2>${board(run.score)}</section>`}<div class="row"><button class="btn main big" data-a="home">กลับหน้าแรก</button></div>`},
help(){return`<section class="glass"><h2>วิธีเล่นใน 30 วินาที</h2>${guide()}<p class="sub">ไม่ชอบกดจังหวะ? เปิด "โหมดช่วยกดจังหวะ" ในหน้าแรก</p><div class="row"><button class="btn main" data-a="closehelp">ปิด</button></div></section>`}};
function render(){const run=S.run;document.getElementById('hdr').textContent=S.isTut?'บทเรียน':`ด่าน #${S.seed||TODAY}${S.practice?' · โหมดซ้อม':''}${run&&S.screen!=='home'?` · ห้อง ${Math.min(run.room+1,7)}/7`:''}`;
 const sb=document.getElementById('snd');sb.textContent=P.mute?'🔇 เสียง: ปิด':'🔊 เสียง: เปิด';sb.setAttribute('aria-pressed',String(!P.mute));const mb=document.getElementById('mus');if(mb){mb.textContent=P.music&&!P.mute?'🎵 เพลง: เปิด':'🎵 เพลง: ปิด';mb.setAttribute('aria-pressed',String(P.music&&!P.mute));mb.classList.toggle('off',!P.music||P.mute)}sb.classList.toggle('off',P.mute);if(S.screen!=='fight'||S.help)MUS.stop();else if(!MUS.playing())MUS.start(S.f&&S.f.type==='boss'?'boss':'battle');const view=S.help?'help':S.screen;app.dataset.view=view;app.innerHTML=VIEWS[view]();S.linkPop=0;
 if(view==='fight'&&FX.ok)FX.mount(document.getElementById('slot'))}
async function act(a,b){ac();
 if(a==='play'){if(S.busy)return;return playCard(+b.i)}if(a==='end'){if(S.busy)return;return endPlayerTurn()}if(a==='sync')return syncStrike();SFX.click();
 if(a==='start')newRun(TODAY,false);else if(a==='practice')newRun(TODAY,true);else if(a==='random')newRun(Math.floor(Math.random()*1e8),true);else if(a==='tut')startTutorial();
 else if(a==='assist'){P.assist=!P.assist;saveP();return}
 else if(a==='snext'){S.story.i++;if(S.story.i>=S.story.lines.length)S.story.then();else render()}else if(a==='sskip')S.story.then();
 else if(a==='tutnext'){S.tut++;if(S.tut>=TUT.length)S.tut=null;render()}
 else if(a==='enter')enterRoom(b.t);else if(a==='take'){S.run.deck.push(b.id);if(CARDS[b.id].r>=2)(CARDS[b.id].r===3?SFX.ur:SFX.rare)();nextRoom()}else if(a==='skip')nextRoom();
 else if(a==='heal'){S.run.hp=Math.min(S.run.max,S.run.hp+Math.round(S.run.max*.3));SFX.heal();nextRoom()}
 else if(a==='remove'){S.run.deck.splice(+b.i,1);nextRoom()}else if(a==='home'){S={screen:'home'};render()}else if(a==='closehelp'){S.help=false;render()}
 if(window.scrollTo&&['start','practice','random','tut','enter','home','take','skip','heal','remove'].includes(a))window.scrollTo({top:0})}
app.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;return act(b.dataset.a,b.dataset)});
if(window.addEventListener){window.addEventListener('keydown',e=>{if(S.screen!=='fight'||S.busy)return;const n=+e.key;if(n>=1&&n<=4&&S.f.p.hand[n-1]&&CARDS[S.f.p.hand[n-1]].c<=S.f.p.en)act('play',{i:n-1});else if(e.key==='e'||e.key==='E')act('end',{})});
 window.addEventListener('resize',()=>{if(S.screen==='fight'&&FX.ok)FX.mount(document.getElementById('slot'))})}
document.getElementById('snd').addEventListener('click',()=>{P.mute=!P.mute;saveP();if(!P.mute){ac();SFX.click();if(S.screen==='fight')MUS.start(S.f.type==='boss'?'boss':'battle')}else MUS.stop(true);render()});
const mbtn=document.getElementById('mus');if(mbtn)mbtn.addEventListener('click',()=>{P.music=!P.music;saveP();ac();if(P.music&&S.screen==='fight')MUS.start(S.f.type==='boss'?'boss':'battle');else MUS.stop(true);render()});
document.getElementById('hlp').addEventListener('click',()=>{S.help=!S.help;ac();SFX.click();render();window.scrollTo&&window.scrollTo({top:0})});
// ----- failsafe: if the game stays locked for 10s (no QTE waiting), clear effects and hand control back -----
let busyMs=0;const wdT=setInterval(()=>{if(!S.busy||qteOn||window.__auto){busyMs=0;return}busyMs+=500;if(busyMs>=10000){busyMs=0;recover()}},500);if(wdT&&wdT.unref)wdT.unref();
function recover(){console.warn('watchdog: recovering from a stuck state');try{FX.reset&&FX.reset()}catch(e){}qEl.classList.remove('on');S.busy=false;S.playing=null;
 if(S.screen==='fight'&&S.f){const {p,foe,r}=S.f;if(foe.hp<=0||p.hp<=0){if(check())return}if(!p.hand.length){startTurn(p,r);if(!foe.pat)ghostPrep(foe,r)}S.log.push('ระบบกู้คืนเกมอัตโนมัติ เล่นต่อได้เลย')}render()}
// ----- music only after the player interacts, and paused whenever the game is not on screen -----
const musKind=()=>S.f&&S.f.type==='boss'?'boss':'battle';
function setPage(on){if(on===pageOn)return;pageOn=on;
 if(!on){MUS.stop(true);try{AC&&AC.state==='running'&&AC.suspend()}catch(e){}}
 else{try{AC&&AC.state==='suspended'&&AC.resume()}catch(e){}if(S.screen==='fight'&&!S.help)MUS.start(musKind())}}
const onGesture=()=>{gestured=true};['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,onGesture,{capture:true,passive:true}));
let lastRaf=Date.now();if(typeof requestAnimationFrame==='function'){const hb=()=>{lastRaf=Date.now();requestAnimationFrame(hb)};requestAnimationFrame(hb)}
let inView=true;if(typeof IntersectionObserver==='function'){try{new IntersectionObserver(es=>{inView=es[es.length-1].isIntersecting;pageCheck()}).observe(document.body)}catch(e){}}
const pageCheck=()=>setPage(!document.hidden&&inView&&(typeof requestAnimationFrame!=='function'||Date.now()-lastRaf<1500));
document.addEventListener('visibilitychange',pageCheck);window.addEventListener('pagehide',()=>setPage(false));window.addEventListener('pageshow',pageCheck);
const pgT=setInterval(pageCheck,500);if(pgT&&pgT.unref)pgT.unref();
window.__recover=recover;window.__page=()=>({pageOn,gestured,mus:MUS.playing(),ac:AC&&AC.state});window.__act=act;window.__P=P;window.__S=()=>S;
render();if(FX.ready)FX.ready.then(()=>{if(S.screen==='fight')startFight();else render()});
}
