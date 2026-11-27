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
const DEF_OWN={mercury:3,sedna:3,ceres:2,haumea:1},DEF_DECK=['mercury','mercury','mercury','sedna','sedna','sedna','ceres','haumea'],DLIM=[3,2,1,1];
if(!P.own){P.own={...DEF_OWN};for(const id in P.xp)if(CARDS[id]&&!P.own[id])P.own[id]=1}
for(const id in P.own)if(!CARDS[id])delete P.own[id];if(P.cr==null)P.cr=300;if(P.pity==null)P.pity=0;if(P.runs==null)P.runs=0;
const deckLim=id=>P.own[id]?1:0;
const deckOk=d=>Array.isArray(d)&&d.length===8&&d.every(id=>CARDS[id]&&d.filter(x=>x===id).length<=deckLim(id));
// ===== v12 phase B: stars, Arms, Battle Point, auto deck =====
const STK=['atk','crc','crd','chg','lnk'],STN={atk:'พลังโจมตี',crc:'โอกาสคริ',crd:'คริดาเมจ',chg:'ชาร์จเร็วขึ้น',lnk:'เกจ LINK'};
const ARMS={katana:{n:'ดาบคาตานะ',i:'🗡️',k:'atk',v:.15,s:'slash'},bow:{n:'ธนู',i:'🏹',k:'crc',v:.10,s:'arrow'},mg:{n:'ปืนกล',i:'🔫',k:'chg',v:.20,s:'gun'},shuriken:{n:'ดาวกระจาย',i:'✴️',k:'lnk',v:.15,s:'shuriken'},bazooka:{n:'บาซูก้า',i:'💥',k:'crd',v:.30,s:'boom'}};
const ARMK=Object.keys(ARMS),ARMR=[.5,.75,1,1.3],FAVX=1.2,STARMAX=10;
const hsh=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const favArm=id=>{const c=CARDS[id],h=hsh(id);return c.role==='atk'?['katana','bow','bazooka'][h%3]:c.role==='def'?['mg','katana'][h%2]:['shuriken','mg'][h%2]};
const stars=id=>Math.max(0,Math.min(STARMAX,(P.own[id]||0)-1));
if(!P.rolls)P.rolls={};if(!P.arms)P.arms={};if(!P.eq)P.eq={};if(P.apity==null)P.apity=0;
// each star rolls one stat at +3..5% (stars 5 and 10 are fixed big rewards)
function rollStar(id,n){if(n===5||n===10)return{k:n===5?'s5':'s10',v:0};const r=R(hsh(id)+n*101+(P.seedR||0),9);return{k:STK[Math.floor(r()*5)],v:3+Math.floor(r()*3)}}
function syncRolls(id){const n=stars(id),a=P.rolls[id]||(P.rolls[id]=[]);while(a.length<n)a.push(rollStar(id,a.length+1));return a}
for(const id in P.own)if(CARDS[id])syncRolls(id);
const armVal=(key,id)=>{const [t,r]=key.split(':'),a=P.arms[key];if(!a||!ARMS[t])return 0;return ARMS[t].v*ARMR[+r]*(1+.1*(a.ref||0))*(id&&favArm(id)===t?FAVX:1)};
function cardStats(id){const st={atk:0,crc:0,crd:0,chg:0,lnk:0,s5:0,s10:0};for(const x of (P.rolls[id]||[]).slice(0,stars(id))){if(x.k==='s5')st.s5=1;else if(x.k==='s10')st.s10=1;else st[x.k]+=x.v/100}
 const ek=P.eq[id];if(ek&&P.arms[ek]){const t=ek.split(':')[0];st[ARMS[t].k]+=armVal(ek,id)}if(st.s10)st.atk+=.1;st.chg=Math.min(.6,st.chg);return st}
function bp(id){const c=CARDS[id],s=cardStats(id),lv=lvl(id);return Math.round((100+60*c.r)*(1+.08*(lv-1))*(1+s.atk)*(1+(.05+s.crc)*(.5+s.crd))/1.025*(1+s.chg*.8)*(1+s.lnk*.5)*(s.s5?1.05:1)*10)}
const deckBP=d=>d.reduce((a,id)=>a+bp(id),0);
const starsHTML=id=>{const n=stars(id);return n?`<span class="stars ${n>=10?'s10':n>=5?'s5':''}">★${n}</span>`:''};
const armChip=id=>{const k=P.eq[id];if(!k||!P.arms[k])return'';const [t,r]=k.split(':');return`<span class="armc" title="${ARMS[t].n}" style="--rc:${RAR[+r][1]}">${ARMS[t].i}</span>`};
// deck: each character once, 8 different characters
const STARTER=['mercury','sedna','ceres','haumea','eris','makemake','triton','phobos'];
STARTER.forEach(id=>{if(CARDS[id]&&!P.own[id])P.own[id]=1});
function autoDeck(mode){const own=IDS.filter(id=>P.own[id]);const fe=mode==='today'?todayFields():null;
 const sc=id=>bp(id)*(fe?1+.12*fe.filter(e=>e===CARDS[id].el).length:1),by=r=>own.filter(id=>CARDS[id].role===r).sort((a,b)=>sc(b)-sc(a));
 const d=[...by('atk').slice(0,3),...by('def').slice(0,2),...by('sup').slice(0,1)],cap={atk:5,def:3,sup:2},n=r=>d.filter(id=>CARDS[id].role===r).length;
 own.slice().sort((a,b)=>sc(b)-sc(a)).forEach(id=>{if(d.length<8&&!d.includes(id)&&n(CARDS[id].role)<cap[CARDS[id].role])d.push(id)});own.slice().sort((a,b)=>sc(b)-sc(a)).forEach(id=>{if(d.length<8&&!d.includes(id))d.push(id)});return d}
const todayFields=()=>{const fr=R(TODAY,77);return Array.from({length:7},()=>ELIDS[Math.floor(fr()*7)])};
// Arms gacha
function pullArm(){P.apity++;const v=Math.random()*100;let r=v<RATES[3]?3:v<RATES[3]+RATES[2]?2:v<RATES[3]+RATES[2]+RATES[1]?1:0;if(P.apity>=50&&r<2)r=2;if(r>=2)P.apity=0;
 const t=ARMK[Math.floor(Math.random()*5)],key=t+':'+r,a=P.arms[key];let note;if(!a){P.arms[key]={ref:0};note='อาวุธใหม่!'}else if(a.ref<5){a.ref++;note=`ตีบวก +${a.ref}`}else{P.cr+=20;note='ตีบวกเต็มแล้ว: +💎20'}return{key,t,r,note,isNew:!a}}
function armGacha(n){const cost=n===10?720:80;if(P.cr<cost){SFX.deny();S.msg='คริสตัลไม่พอ';return render()}P.cr-=cost;const res=[];for(let i=0;i<n;i++)res.push(pullArm());saveP();S.armRes=res;S.msg=null;const top=Math.max(...res.map(x=>x.r));if(top===3){SFX.ur();setTimeout(()=>FX.flash('#ff6bd5',.45),200)}else if(top===2)SFX.rare();else SFX.card();render()}
const armTile=(key,o={})=>{const [t,r]=key.split(':'),a=P.arms[key],A=ARMS[t],who=Object.keys(P.eq).find(id=>P.eq[id]===key);return`<button class="atile r${r} ${o.on?'on':''}" style="--rc:${RAR[+r][1]}" ${o.attr||''}><span class="ai">${A.i}</span><b>${A.n}</b><span class="tr">${RAR[+r][0]}</span>${a&&a.ref?`<span class="aref">+${a.ref}</span>`:''}<span class="ae">${STN[A.k]} +${Math.round(armVal(key,o.for)*1000)/10}%</span>${who&&!o.noWho?`<span class="awho">ใส่: ${CARDS[who].n}</span>`:''}</button>`};

if(!deckOk(P.deck)){const u=[...new Set(P.deck||[])].filter(id=>P.own[id]);P.deck=u.length?u:[];autoDeck('bp').forEach(id=>{if(P.deck.length<8&&!P.deck.includes(id))P.deck.push(id)})}

function daily(){if(!P.daily||P.daily.d!==TODAY)P.daily={d:TODAY,prog:{perf:0,link:0,win:0},cl:[]};return P.daily}
const dprog=(k,v=1)=>{if(S&&S.isTut)return;const d=daily();d.prog[k]=(d.prog[k]||0)+v};
const cmdRank=()=>1+Math.floor(Object.values(P.xp).reduce((a,b)=>a+b,0)/120);
// ----- sound (synthesized, no files) -----
let AC=null,pageOn=true,gestured=false;const ac=()=>{if(!pageOn)return null;if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{AC=new C()}catch(e){return null}}if(AC.state==='suspended')AC.resume();if(!loadSmp.done&&typeof loadSmp==='function'){loadSmp();loadMus()}return AC};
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
// ----- sound samples: original effects made for this game (audio/sfx), synth sounds stay as fallback -----
const SMP={},SMPL=['crit','hit','hurt'];
function loadSmp(){const a=AC;if(!a||loadSmp.done||typeof fetch!=='function')return;loadSmp.done=1;SMPL.forEach(n=>fetch('audio/sfx/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{SMP[n]=buf}).catch(()=>{}))}
function smp(n,v,rate,at){const a=ac();if(!a||P.mute)return true;if(!SMP[n])return false;try{const s=a.createBufferSource(),g=a.createGain();s.buffer=SMP[n];s.playbackRate.value=(rate||1)*(1+(Math.random()-.5)*.06);g.gain.value=v??.8;s.connect(g).connect(a.destination);s.start(a.currentTime+(at||0))}catch(e){return false}return true}
[['big','hit',.6],['hurt','hurt',.6]].forEach(([k,n,v])=>{const o=SFX[k];SFX[k]=(...a)=>{if(!smp(n,v))o(...a)}});
SFX.crit=()=>{if(!smp('crit',.85))SFX.impact()};
// ----- battle music (synthesized loop, no audio files) -----
const MUS=(()=>{let bus,bassF,leadF,timer=null,step=0,next=0,kind='battle',loop=0,nb=null;const mf=n=>440*Math.pow(2,(n-69)/12);
 const env=(t,d,v,dst)=>{const g=AC.createGain();g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0008,t+d);g.connect(dst);return g};
 const osc=(type,f,t,d,v,dst,det)=>{const o=AC.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(det)o.detune.value=det;o.connect(env(t,d,v,dst));o.start(t);o.stop(t+d+.02)};
 const kick=t=>{const o=AC.createOscillator();o.frequency.setValueAtTime(160,t);o.frequency.exponentialRampToValueAtTime(42,t+.13);o.connect(env(t,.2,.95,bus));o.start(t);o.stop(t+.22)};
 const nz=(t,d,v,hp)=>{if(!nb){nb=AC.createBuffer(1,AC.sampleRate*.4,AC.sampleRate);const c=nb.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=Math.random()*2-1}const s=AC.createBufferSource();s.buffer=nb;const f=AC.createBiquadFilter();f.type='highpass';f.frequency.value=hp;s.connect(f);f.connect(env(t,d,v,bus));s.start(t);s.stop(t+d+.02)};
 const CH=[[45,[0,3,7]],[41,[0,4,7]],[43,[0,4,7]],[40,[0,4,7]]];
 const MEL={0:[81,2],2:[84,2],4:[88,4],8:[86,2],10:[84,2],12:[83,4],16:[81,2],18:[84,2],20:[89,4],24:[88,2],26:[86,2],28:[84,4],32:[83,2],34:[86,2],36:[91,4],40:[89,2],42:[88,2],44:[86,4],48:[88,4],52:[86,2],54:[84,2],56:[83,4],60:[80,4]};
 const sx=()=>60/(kind!=='battle'?166:152)/4;
 function sched(s,t){const st=s%16,[root,tri]=CH[Math.floor(s/16)%4],d=sx();
  if(st%4===0)kick(t);if(kind!=='battle'&&(st===14||st===7))kick(t);if(st===4||st===12)nz(t,.17,.5,1100);if(st%2===1)nz(t,.035,.16,7500);if(st%4===2)nz(t,.11,.1,6000);
  osc('sawtooth',mf(root+[0,0,12,0,0,12,0,7][st%8]),t,d*.9,.17,bassF);
  osc('square',mf(root+24+[0,tri[1],tri[2],12,tri[2],tri[1],0,tri[1]][st%8]),t,d*.8,.03,leadF);
  if(st===0)for(const k of tri)osc('triangle',mf(root+24+k),t,d*16*.95,.028,bus);
  if(loop%2===1||kind!=='battle'){const m=MEL[s%64];if(m){osc('sawtooth',mf(m[0]),t,d*m[1]*1.1,.055,leadF,-8);osc('square',mf(m[0]),t,d*m[1]*1.1,.035,leadF,8)}}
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
const QM={perfect:1.3,good:1,miss:.6},CRIT={base:.05,perfect:.2,dmg:1.5};const EN_MAX=5,HAND=4,STUN=4,CHG=[8,7,6,5],FOEBASE={fight:5.4,elite:5.2,ghost:5.4,boss:5},HPM=1.6;const enT=()=>P.assist?1.6:2.0;const qEl=document.getElementById('qte');
const stagePos=()=>{const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return null;const r=el.getBoundingClientRect();if(r.bottom<140||r.top>innerHeight-140)return null;return{x:r.left+r.width/2,y:Math.min(Math.max(r.top+r.height*.5,150),innerHeight-150)}};
const scrollStage=()=>{const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)el.scrollIntoView({block:'start',behavior:'smooth'})};
let qteOn=false;
function doQTE(kind,o){o=o||{};if(window.__auto)return Promise.resolve(window.__auto==='mix'?(Math.random()<.3?'perfect':Math.random()<.7?'good':'miss'):window.__auto);if(P.assist)return Promise.resolve('good');
 if(!window.QX)return Promise.resolve('good');qteOn=true;
 return window.QX.run(kind,{...o,pos:stagePos(),sfx:r=>{SFX[r]();if(r==='perfect'&&kind==='parry')SFX.parry()},onHit:()=>SFX.card()}).then(r=>{qteOn=false;if(r==='perfect')FX.flash('#ffffff',.35);return r},()=>{qteOn=false;return 'good'})}
const DD=['dr','dl','r','l','ur','ul'],rdir=()=>DD[Math.floor(Math.random()*DD.length)];
function cardQTE(c){const early=S.isTut||(S.run&&S.run.room<1);if(c.role==='atk'){if(c.r===0||(early&&c.r<3))return['slash',{dir:rdir()}];if(c.r===3)return['trace',{n:4}];return['combo',{dirs:[rdir(),rdir()]}]}
 if(c.role==='def')return['hold',{}];return['ring',{}]}
// ----- combat core -----
const cardVal=(id,lv)=>{const c=CARDS[id],e={...c.e},b=(lv||1)-1;if(e.dmg)e.dmg+=b;if(e.blk)e.blk+=b;if(e.heal)e.heal+=b;return e};
const effText=e=>{const t=[];if(e.dmg)t.push('โจมตี '+e.dmg+(e.hits?'×'+e.hits:''));if(e.blk)t.push('โล่ '+e.blk);if(e.weak)t.push('ศัตรูอ่อนแรง');if(e.heal)t.push('ฟื้น '+e.heal);if(e.en)t.push('เร่งชาร์จทีม');if(e.draw)t.push('จั่ว '+e.draw);if(e.buff)t.push('ทีมโจมตี +'+e.buff);return t.join(' · ')};
const linkText=e=>{const t=[];if(e.dmg)t.push('+'+e.dmg+' ดาเมจ');if(e.hits)t.push('ยิงเพิ่ม '+e.hits+' ครั้ง');if(e.blk)t.push('+'+e.blk+' โล่');if(e.bash)t.push('ดาเมจเท่าโล่');if(e.draw)t.push('จั่ว '+e.draw);if(e.en)t.push('เร่งชาร์จทีม');return t.join(' · ')};
const mkF=(name,hp,deck,r)=>({name,hp,max:hp,blk:0,weak:0,str:0,buff:0,en:0,inc:1,deck:deck.slice(),draw:shuffle(r,deck.slice()),disc:[],hand:[],lastRole:null,st:{atk:0,def:0,sup:0,link:0,perf:0},plays:{}});
const drawN=(f,n,r)=>{for(let k=0;k<n;k++){if(f.hmax&&f.hand.length>=f.hmax)break;if(!f.draw.length){f.draw=shuffle(r,f.disc);f.disc=[]}if(!f.draw.length)break;f.hand.push(f.draw.pop());if(f.ch)f.ch.push(0)}};
const hit=(s,t,a)=>{a+=s.str;if(s.weak>0)a=Math.floor(a*.7);a=Math.max(0,Math.round(a*(t.inc??1)));const b=Math.min(t.blk,a);t.blk-=b;t.hp-=a-b;return a-b};
const linkReady=(f,id)=>f.lastRole!=null&&CARDS[id].lk.after===f.lastRole;
const csOf=id=>{const F=S.f;if(!F)return cardStats(id);F.cs=F.cs||{};return F.cs[id]||(F.cs[id]=cardStats(id))};
function applyCard(f,t,id,r,m=1){const c=CARDS[id],ca=f.lv&&f.hmax?1+csOf(id).atk:1,L=linkReady(f,id),e=cardVal(id,f.lv?f.lv(id):1),fm=f.lv?EL.field(c.el):1,em=EL.mul(c.el,t.el);m*=fm;f.en-=c.c;
 if(L)for(const k in c.lk.e)e[k]=(e[k]||0)+c.lk.e[k];f.lastRole=c.role;f.st[c.role]++;f.plays[id]=(f.plays[id]||0)+1;if(L)f.st.link++;let dealt=0,blk=0,heal=0;
 const hl=[];if(e.dmg){const per=Math.round((e.dmg+f.buff)*m*em*ca),cc=f.critC||0,cd=f.critD||1.5;for(let k=0;k<(e.hits||1);k++){const cr=cc>0&&Math.random()<cc,d=hit(f,t,cr?Math.round(per*cd):per);dealt+=d;hl.push([d,cr])}}
 if(e.blk){blk=Math.round(e.blk*m);f.blk+=blk}if(e.bash)dealt+=hit(f,t,f.blk);if(e.weak)t.weak+=e.weak;
 if(e.heal){heal=Math.min(f.max-f.hp,Math.round(e.heal*m));f.hp+=heal}if(e.en)f.en+=e.en;if(e.draw)drawN(f,e.draw,r);if(e.buff)f.buff+=e.buff;return{dealt,blk,heal,link:L,em:e.dmg||e.bash?em:1,fm,hl,crits:hl.filter(x=>x[1]).length}}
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
function intentOf(e){if(e.stun)return{c:'var(--gold)',h:'BREAK!',t:'มึนงง หยุดโจมตีชั่วครู่ · รับดาเมจ ×1.5'};if(!e.pat)return{c:'var(--atk)',h:`${ICO.atk} ${e.intent.dmg}${e.intent.blk?` <small>โล่ ${e.intent.blk}</small>`:''}`,t:'ท่าชุดถัดไป เตรียมโล่หรือปัดสวน'};
 const x=e.pat[e.pi%e.pat.length];if(x.a){let v=x.a*(e.charged?2:1)+e.str;if(e.weak>0)v=Math.floor(v*.7);return{c:'var(--atk)',h:`${ICO.atk} ${v}${x.h>1?'×'+x.h:''}`,t:'จะโจมตี! เตรียมโล่ หรือปัดสวน'}}
 if(x.d)return{c:'var(--def)',h:`${ICO.def} ${x.d}`,t:'จะตั้งโล่ จังหวะบุกปลอดภัย'};return{c:'var(--gold)',h:`${ICO.ch} ชาร์จ`,t:'ท่าถัดไปแรง ×2! เตรียมโล่'}}
function ghostDeck(r,h,size,boost){const d=['mercury','mercury','sedna','sedna','ceres'];while(d.length<size)d.push(wpick(r,IDS,k=>{const c=CARDS[k];return(c.role==='atk'?.4+h.aggr:c.role==='def'?1.4-h.aggr:.6)*(c.r===3?boost*.35:c.r===2?boost:c.r===1?.7:1)}));return d}
function autoBattle(a,b,r){const A=mkF(a.n,40,a.deck,r),B=mkF(b.n,40,b.deck,r);A.h=a.h;B.h=b.h;
 for(let t=0;t<30;t++){ghostPrep(A,r);ghostExec(A,B,r);endTurn(A);if(B.hp<=0)return true;ghostPrep(B,r);ghostExec(B,A,r);endTurn(B);if(A.hp<=0)return false}return A.hp/A.max>=B.hp/B.max}
// ----- run state -----
let S={screen:'home'};const app=document.getElementById('app');
const blankRun=hp=>({hp,max:hp,deck:[],room:0,path:['fight',null,null,'ghost',null,null,'boss'],opts:{},score:0,parts:[],st:{atk:0,def:0,sup:0,link:0,perf:0},plays:{},sync:0});
const ep=()=>EPS[(S.seed||TODAY)%EPS.length];
const foeArt=foe=>foe.pat?['foe'+foe.m.id,foeSrc(foe.m)]:['echo'+foe.face,heroSrc(foe.face,{tint:1,px:512})];
function story(lines,then){S.story={lines,i:0,then};S.screen='story';render()}
function newRun(seed,practice){const r=R(seed,1),run=blankRun(50);run.deck=(deckOk(P.deck)?P.deck:DEF_DECK).slice();
 {const fr=R(seed,77);run.field=run.path.map(()=>ELIDS[Math.floor(fr()*7)])}
 [1,2,4,5].forEach(i=>run.opts[i]=shuffle(R(seed,100+i),['fight','elite','rest','chest']).slice(0,2));S={screen:'map',seed,practice,run,log:[]};story(ep().start.concat([CHOICE]),()=>{S.screen='map';render()})}
function warmFight(){if(window.__auto||!FX.prewarm||!S.f)return;const ids=[...new Set((S.f.p.deck.length?S.f.p.deck:S.f.p.hand).concat(S.f.p.hand))];FX.prewarm(ids.map(id=>['cut'+id,heroSrc(id,{px:512,nobg:1})]))}
function missionStart(){const F=S.f;if(window.__auto||S.isTut||!F||!['boss','elite','ghost'].includes(F.type)||typeof document==='undefined'||!document.body.appendChild)return;const foe=F.foe,boss=F.type==='boss',d=document.createElement('div');
 d.className='mstart '+(boss?'boss':'');d.innerHTML=`<div class="msband"><small>${boss?'WARNING · BOSS BATTLE':'ELITE BATTLE'}</small><b>MISSION START</b><span>${EL.badge(foe.el)} ${E(foe.name)}${EL.cur?` · สนาม${ELEM[EL.cur].f} ${ELEM[EL.cur].i}`:''}</span></div>`;document.body.appendChild(d);S.busy=true;SFX.banner();setTimeout(()=>{d.remove();S.busy=false;render()},1700)}
function startFight(){if(S.f)S.f.mv=Math.random()<.5?'battle':'rush';initClock();warmFight();missionStart();S.screen='fight';render();if(!S.isTut)setTimeout(()=>S.screen==='fight'&&bark(deckHero(),pickL(S.f.type==='boss'?BARK.boss:S.f.type==='ghost'?BARK.ghost:BARK.start)),700);FX.setFoe(...foeArt(S.f.foe));MUS.start(musKind())}
function startTutorial(){EL.cur=null;const r=R(1,1);S={screen:'fight',tut:0,isTut:true,seed:0,practice:true,run:blankRun(40)};S.run.sync=50;
 const p=mkF('คุณ',40,[],r);p.lv=lvl;p.hand=['mercury','mercury','sedna','ceres'];p.ch=[1,.2,.1,.3];p.hmax=HAND;p.draw=['sedna','mercury','ceres','quaoar','mercury','sedna','mercury','ceres','sedna','mercury','quaoar','mercury'];
 const foe=mkF(TUTFOE.n,TUTFOE.hp,[],r);foe.pat=TUTFOE.pat;foe.pi=0;foe.m=TUTFOE;foe.brk=0;foe.bmax=3;foe.base=7;S.f={p,foe,type:'fight',r,turn:1};S.log=['บทเรียน: เจอหุ่นฝึกซ้อม'];story(PROLOGUE,startFight)}
function enterRoom(type){const run=S.run,i=run.room;run.path[i]=type;
 if(type==='rest'){S.screen='rest';return render()}
 if(type==='chest'){S.rew=rewardOpts('chest');S.screen='reward';S.free=true;SFX.rare();return render()}
 const r=R(S.seed,200+i);let foe;
 if(type==='fight'||type==='elite'){const m=pick(r,type==='elite'?ELITES:MOBS),k=1.2+i*.12;foe=mkF(m.n,Math.round(m.hp*k),[],r);foe.m=m;foe.pat=m.pat.map(x=>({...x,a:x.a&&Math.round(x.a*(1.35+i*.08)),d:x.d&&Math.round(x.d*k)}));foe.pi=0}
 else{const boss=type==='boss',g=boss?{n:'แชมป์เมื่อวาน '+pick(r,GP).n,h:{aggr:.6+r()*.25,linky:.9}}:pick(r,GP);
  foe=mkF('เอคโค่ของ '+g.n,boss?80:50,ghostDeck(r,g.h,boss?11:9,boss?.5:.12),r);foe.h=g.h;foe.hs=boss?4:3;foe.face=wpick(r,foe.deck,k=>CARDS[k].r+.2);ghostPrep(foe,r)}
 foe.el=foe.m?foe.m.el:CARDS[foe.face]&&CARDS[foe.face].el;EL.cur=run.field&&run.field[i]||null;foe.brk=0;foe.bmax={fight:4,elite:5,ghost:5,boss:6}[type];foe.base=FOEBASE[type];foe.hp=foe.max=Math.round(foe.max*HPM);
 const p=mkF('คุณ',run.max,run.deck,R(S.seed,500+i));p.hp=run.hp;p.lv=lvl;
 S.f={p,foe,type,r:R(S.seed,600+i),turn:1};S.log=[`ห้อง ${i+1}: เจอ ${foe.name}`];p.hmax=HAND;p.ch=[];p.str=run.atk||0;drawN(p,HAND,S.f.r);p.ch=p.ch.map((_,k)=>[.55,.4,.25,.15][k]||0);
 if(type==='ghost')story(ep().ghost,startFight);else if(type==='boss')story(ep().boss,startFight);else startFight()}
const addScore=(l,v)=>{S.run.score+=v;S.run.parts.push([l,v])};
function nextRoom(){S.run.room++;S.free=false;S.screen='map';render()}
const tutStep=()=>S.tut!=null?TUT[S.tut]:null;
const addSync=v=>{S.run.sync=Math.min(100,S.run.sync+v)};
function addBreak(v){const f=S.f.foe;if(f.stun||f.hp<=0||!f.bmax)return;f.brk=Math.min(f.bmax,f.brk+v);if(f.brk>=f.bmax){f.brk=0;f.stun=1;f.stunT=STUN;f.inc=1.5;S.log.push('<b>BREAK!</b> ศัตรูเสียหลัก หยุดโจมตี 4 วิ รับดาเมจ ×1.5');FX.breakFx();SFX.brk();if(!S.isTut&&S.f.p)bark(deckHero(),pickL(BARK.brk))}}
async function playCard(idx){const F=S.f,{p,foe,r}=F,id=p.hand[idx],ts=tutStep();if(!id)return;const c=CARDS[id];
 if(ts&&ts.need!=='free'&&ts.need!==id){SFX.deny();return}if((p.ch[idx]||0)<1){SFX.deny();return}
 S.busy=true;S.playing=idx;render();if(c.r>=1&&!window.__auto){SFX.banner();await FX.skillBanner('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,c.sk,ROLE[c.role].h)}
 const [qk,qo]=cardQTE(c);if(S.isTut&&qk==='slash')qo.dir='dr';const res=await doQTE(qk,{...qo,label:`${c.sk}!`,color:ROLE[c.role].h}),m=QM[res];if(res==='perfect')p.st.perf++;
 if(c.role==='atk')p.lastHero=id;p.hand.splice(idx,1);p.ch.splice(idx,1);const cs=csOf(id);p.critC=CRIT.base+(res==='perfect'?CRIT.perfect:0)+cs.crc;p.critD=CRIT.dmg+cs.crd;const o=applyCard(p,foe,id,r,m);p.critC=0;p.disc.push(id);
 if(o.link){F.chain=(F.chain||0)+1;addSync(Math.round((10+8*(F.chain-1))*(1+cs.lnk)));dprog('link')}else F.chain=0;
 const boost=((c.e.en||0)+(o.link&&c.lk.e.en||0))*.35;if(boost)p.ch=p.ch.map(v=>Math.min(1,v+boost));
 if(foe.hp>0&&res==='perfect')addBreak(c.role==='atk'?(o.link?2:1):o.link?1:0);
 S.log.push(`<b>${c.n}</b>${res==='perfect'?' PERFECT':''}${o.link?` LINK ×${F.chain}!`:''}${o.dealt?` โจมตี ${o.dealt}`:''}${o.blk?` โล่ ${o.blk}`:''}${o.heal?` ฟื้น ${o.heal}`:''}${boost?' เร่งชาร์จทีม':''}${c.e.buff?' ทีมแรงขึ้น':''}`);
 const hits=(c.e.hits||1)+(o.link&&c.lk.e.hits?c.lk.e.hits:0);FX.roleFx(c.role,{dealt:o.dealt,blk:o.blk,heal:o.heal,hits,list:o.hl,adv:o.em>1,perfect:res==='perfect',aux:c.e.buff?'buff':c.e.en?'en':c.e.draw?'draw':null});
 if(c.role==='atk'){SFX.swish();o.hl.forEach((h,i)=>setTimeout(h[1]?SFX.crit:i===o.hl.length-1&&res==='perfect'?SFX.impact:SFX.big,110+i*110))}if(o.crits)S.log.push(`CRITICAL ×${o.crits}!`);else if(c.role==='def'){SFX.shield();if(o.dealt)setTimeout(SFX.big,300)}else{SFX.magic();if(o.heal)SFX.heal()}
 if(o.link){setTimeout(SFX.link,90);S.linkPop=F.chain}if(o.em>1){S.elPop=EL.adv(c.el,foe.el);S.log.push(`${ELEM[c.el].i} ธาตุชนะทาง! ดาเมจ ${S.elPop}`)}if(res==='perfect'&&Math.random()<.35)bark(id,c.q);
 F.idle=0;F.refill=Math.max(F.refill,.45);if(ts)tutAdvance();S.busy=false;S.playing=null;barkCheck();check()||render()}
async function syncStrike(){const F=S.f,{p,foe}=F;if(S.run.sync<100||S.busy)return;S.busy=true;render();const id=p.lastHero||p.hand.find(k=>CARDS[k].role==='atk')||'mercury',c=CARDS[id];SFX.sync();
 await FX.cutIn('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,'ULTIMATE!');bark(id,c.q);
 const res=await doQTE('slash',{dir:'dr',any:1,label:'ปลดพลัง! ปัดทิศไหนก็ได้',color:'#ffd166'});
 FX.ultimate&&FX.ultimate();SFX.finish();bigText('ULTIMATE!','gold',c.sk);let tot=0;const em=EL.mul(c.el,foe.el)*EL.field(c.el)*(csOf(id).s5?1.1:1)*(1+csOf(id).atk),per=Math.round((7+2*lvl(id))*QM[res]*em);if(em>1)S.elPop=EL.adv(c.el,foe.el)||'+10%';
 for(let k=0;k<5;k++){await sleep(k?120:380);const last=k===4,d=hit(p,foe,last?Math.round(per*CRIT.dmg):per);tot+=d;FX.hitFoe(d,'p','atk',{crit:last,dx:last?0:(k-1.5)*40});(last?SFX.crit:SFX.big)();hpUI();if(foe.hp<=0)break}
 if(foe.hp>0)addBreak(foe.bmax||0);S.run.sync=0;F.chain=0;S.log.push(`<b>ULTIMATE</b> ของ${c.n} รวม ${tot} ดาเมจ!`);F.idle=0;S.busy=false;barkCheck();check()||render()}
const hpUI=()=>{const F=S.f,fi=document.querySelector&&document.querySelector('#app .foeinfo');if(!F||!fi)return;const i=fi.querySelector('.ehp'),n=fi.querySelector('.hpn');if(i)i.outerHTML=ehp(F.foe,F.type);ehpLag();if(n)n.textContent=Math.max(0,F.foe.hp)+'/'+F.foe.max};
function bigText(t,cls,sub){if(window.__auto||typeof document==='undefined'||!document.body.appendChild)return;const d=document.createElement('div');d.className='bfx '+cls;d.innerHTML=`<i class="bsl"></i><b>${t}</b>${sub?`<small>${E(sub)}</small>`:''}`;document.body.appendChild(d);setTimeout(()=>d.remove(),1200);
 if(cls!=='blue'){const a=document.getElementById('app');if(a&&a.classList){a.classList.remove('shk');void a.offsetWidth;a.classList.add('shk')}}}
function bark(id,txt){if(window.__auto||!id||!CARDS[id]||typeof document==='undefined')return;const el=document.getElementById('bark');if(!el||!el.classList)return;el.innerHTML=`<i class="bav">${heroArt(id)}</i><div class="bb"><b>${CARDS[id].n}</b><span>${E(txt)}</span></div>`;el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(bark.t);bark.t=setTimeout(()=>el.classList.remove('on'),2800)}
const deckHero=()=>{if(!S.f||!S.f.p)return 'mercury';const d=S.f.p.deck.filter((v,i,a)=>a.indexOf(v)===i);return d[Math.floor(Math.random()*d.length)]};
const pickL=a=>a[Math.floor(Math.random()*a.length)];
function barkCheck(){const F=S.f;if(!F||S.isTut)return;const {p,foe}=F;if(!F.bh&&foe.hp>0&&foe.hp<foe.max*.5){F.bh=1;bark(deckHero(),pickL(BARK.half))}else if(!F.bl&&p.hp>0&&p.hp<p.max*.3){F.bl=1;bark(deckHero(),pickL(BARK.low))}}
// ----- real-time clock: energy refills, enemy acts when its bar fills -----
const nextT=foe=>{const b=foe.base||6;if(foe.pat){const x=foe.pat[foe.pi%foe.pat.length];return x.a?b:x.d?b*.75:b*.65}return b};
function initClock(){const F=S.f;if(!F||F.clock)return;F.clock=1;F.time=0;F.rage=55;F.idle=0;F.refill=0;F.foeLock=0;F.foe.t=0;F.foe.T=nextT(F.foe)}
function tick(dt){const F=S.f;if(!F||S.screen!=='fight'||S.busy||S.paused||S.done||S.help||!F.clock)return;const {p,foe}=F;if(p.hp<=0||foe.hp<=0)return;
 const ts=tutStep(),frz=ts&&ts.freeze;F.idle+=dt;
 const sp=P.assist?1.25:1;for(let k=0;k<p.hand.length;k++){const v=p.ch[k]||0;if(v<1){const nv=Math.min(1,v+dt*sp/(CHG[CARDS[p.hand[k]].r]*(1-csOf(p.hand[k]).chg)));p.ch[k]=nv;if(nv>=1)tone(880+k*90,.07,'sine',.05)}}
 if(p.hand.length<HAND){F.refill-=dt;if(F.refill<=0){drawN(p,1,F.r);F.refill=.4;F.dirty=1}}
 if(!frz){F.time+=dt;
  if(foe.stun){foe.stunT-=dt;if(foe.stunT<=0){foe.stun=0;foe.inc=1;foe.t=0;foe.T=nextT(foe);FX.setStun(false);F.dirty=1}}
  else{foe.t+=dt;if(foe.t>=foe.T){foe.t=0;foeAction();return}}
  if(F.time>75&&F.time-F.rage>=20){F.rage=F.time;foe.str+=2;S.log.push(`${E(foe.name)} คลั่ง! ดาเมจ +2`);F.dirty=1}}
 if(F.dirty){F.dirty=0;render()}else tickUI()}
async function foeAction(){const F=S.f,{p,foe,r}=F,log=s=>S.log.push(E(s)),hp0=p.hp;S.busy=true;render();let res=null;
 if(willAttack(foe)){const at=foe.pat?(foe.m.at||ATKTYPE[foe.m.k]||'melee'):'melee';scrollStage();FX.foeWindup(at);SFX.charge();await sleep(320);
  res=await doQTE('parry',{label:at==='ranged'?'ปัดกระสุน!':'ปัดดาบ!',dir:pick(Math.random,['l','r','dl','dr','u']),ranged:at==='ranged',T:S.isTut?1100:900});
  FX.parryResult(res,at);(at==='ranged'?SFX.laser:SFX.swish)();p.inc=res==='perfect'?0:res==='good'?.6:1}
 const blk0=p.blk;if(foe.pat)enemyAct(foe,p,log);else{ghostExec(foe,p,r,log);ghostPrep(foe,r)}const absorbed=Math.max(0,blk0-p.blk);
 p.inc=1;p.blk=0;p.buff=0;endTurn(foe);foe.t=0;foe.T=nextT(foe);
 if(res==='perfect'){p.st.perf++;dprog('perf');const d=hit(p,foe,8+Math.floor(F.time/30));S.log.push('<b>PERFECT PARRY!</b> COUNTER '+d);FX.parry();SFX.parry();setTimeout(()=>{FX.hitFoe(d,'d','def');SFX.impact()},260);bigText('COUNTER!','gold',`สวนกลับ ${d} ดาเมจ`);addBreak(2);if(Math.random()<.5)bark(deckHero(),pickL(BARK.counter))}
 else if(res==='good'){SFX.guard();S.log.push('GUARD! ลดดาเมจ 40%');bigText('GUARD!','blue',absorbed?`โล่กันได้ ${absorbed}`:'ลดดาเมจ 40%')}
 else if(absorbed){SFX.shield();bigText('BLOCK!','blue',`โล่กันได้ ${absorbed}`)}
 if(p.hp<hp0){FX.me('d',hp0-p.hp);setTimeout(SFX.hurt,60)}F.idle=0;
 const ts=tutStep();if(ts&&ts.need==='parry')tutAdvance();S.busy=false;barkCheck();check()||render()}
function tutAdvance(){S.tut++;if(S.tut>=TUT.length){S.tut=null;return}const ts=TUT[S.tut],F=S.f,foe=F&&F.foe;if(ts.need==='parry'&&foe){foe.t=Math.max(foe.t,foe.T-2.6)}if(F&&CARDS[ts.need]){let k=F.p.hand.indexOf(ts.need);if(k<0){F.p.hand.push(ts.need);F.p.ch.push(1)}else F.p.ch[k]=1}}
const cardDis=(p,k,ts)=>S.busy||(p.ch[k]||0)<1||!!(ts&&ts.need!=='free'&&ts.need!==p.hand[k]);
const bestCard=p=>{let b=-1,bs=-9;const foe=S.f.foe,soon=willAttack(foe)&&!foe.stun&&foe.T-foe.t<2.5;p.hand.forEach((id,k)=>{const c=CARDS[id];if((p.ch[k]||0)<1)return;let sc=(c.role==='atk'?1:c.role==='def'?(soon&&!p.blk?2:.3):p.hp<p.max*.5?1.5:.6)+(linkReady(p,id)?1:0);if(sc>bs){bs=sc;b=k}});return b};
function tickUI(){const F=S.f;if(!F||S.screen!=='fight')return;const {p,foe}=F,q=id=>document.getElementById(id);

 const fb=q('ftb');if(fb){const f=foe.stun?foe.stunT/STUN:foe.t/foe.T,atk=willAttack(foe);fb.style.width=(Math.min(1,f)*100)+'%';fb.parentNode.classList.toggle('hot',!foe.stun&&atk&&foe.T-foe.t<1.8);q('ftt').textContent=foe.stun?`มึนงงอีก ${Math.max(0,foe.stunT).toFixed(1)} วิ`:`${atk?'โจมตี':'ขยับ'}ใน ${Math.max(0,foe.T-foe.t).toFixed(1)} วิ`}
 const ts=tutStep(),hi=!ts&&F.idle>5&&!S.busy?bestCard(p):-1;
 document.querySelectorAll('#app .hand [data-a="play"]').forEach(b=>{const k=+b.dataset.i,id=p.hand[k];if(!id)return;const dis=cardDis(p,k,ts),full=(p.ch[k]||0)>=1;if(b.disabled!==dis)b.disabled=dis;b.classList.toggle('full',full);b.classList.toggle('ready',linkReady(p,id)&&!dis);b.classList.toggle('hintme',k===hi);const cg=b.querySelector('.chg');if(cg)cg.style.setProperty('--ch',(p.ch[k]||0).toFixed(3))});
 const sb=document.querySelector('#app [data-a="sync"]');if(sb)sb.disabled=!(S.run.sync>=100&&!S.busy)}
let clockLast=0;const clockT=setInterval(()=>{const t=Date.now(),dt=Math.min(.25,(t-(clockLast||t))/1000);clockLast=t;if(window.__auto||!pageOn)return;try{tick(dt)}catch(e){console.warn('tick',e)}},100);if(clockT&&clockT.unref)clockT.unref();
function check(){const {p,foe,type}=S.f,run=S.run;
 if(p.hp<=0){if(S.isTut){p.hp=p.max;S.log.push('บทเรียน: ฟื้นเลือดให้ ลองใหม่!');return false}run.hp=0;merge(p);SFX.lose();if(window.__auto)finish(false);else{S.busy=true;render();setTimeout(()=>{S.busy=false;finish(false)},600)}return true}
 if(foe.hp<=0){if(window.__auto)FX.foeDie();else{FX.finish();SFX.finish();setTimeout(()=>{FX.foeDie();SFX.win()},420)}const after=()=>{if(S.isTut){P.tut=1;saveP();S.screen='tutdone';render();return}
   merge(p);run.hp=p.hp;dprog('win');addScore(`ชนะ ${foe.name}`,{fight:100,elite:250,ghost:300,boss:600}[type]);
   if(type==='boss'){run.room++;finish(true)}else{S.screen='reward';S.rew=rewardOpts(type);if(S.rew.some(k=>CARDS[k].r===3)){setTimeout(SFX.ur,450);setTimeout(()=>FX.flash('#ff6bd5',.35),450)}else if(S.rew.some(k=>CARDS[k].r===2))setTimeout(SFX.rare,500);render()}};
  if(window.__auto)after();else{S.busy=true;render();setTimeout(()=>{S.busy=false;after()},1500)}return true}return false}
const merge=p=>{for(const k in p.st)S.run.st[k]+=p.st[k];for(const k in p.plays)S.run.plays[k]=(S.run.plays[k]||0)+p.plays[k]};
function rewardOpts(type){const r=R(S.seed,700+S.run.room),o=[];
 for(let n=0;o.length<3&&n<200;n++){const v=r(),rar=type==='chest'?(v<.62?1:v<.93?2:3):type==='fight'?(v<.58?0:v<.9?1:v<.985?2:3):(v<.25?0:v<.68?1:v<.93?2:3);const id=pick(r,IDS.filter(k=>CARDS[k].r===rar));if(!o.includes(id))o.push(id)}return o}
function habits(st){const a=st.atk+st.def?st.atk/(st.atk+st.def):.5,pl=st.atk+st.def+st.sup||1;return{aggr:+a.toFixed(2),linky:+Math.min(1,st.link/pl*1.6).toFixed(2)}}
function finish(alive){const run=S.run;if(S.done)return;S.done=true;EL.cur=null;
 if(alive)addScore('เลือดเหลือ ×3',run.hp*3);if(run.st.link)addScore(`LINK ${run.st.link} ครั้ง ×15`,run.st.link*15);if(run.st.perf)addScore(`PERFECT ${run.st.perf} ครั้ง ×10`,run.st.perf*10);
 const me={n:'ผีของคุณ',h:habits(run.st),deck:run.deck.slice()};S.me=me;const r=R(S.seed,900);
 S.report=GP.map(g=>({n:g.n,win:autoBattle(me,{n:g.n,h:g.h,deck:ghostDeck(r,g.h,11,.3)},r)}));
 const cleared=Math.min(run.room,7),wins0=S.report.filter(x=>x.win).length;S.crG=[['ผ่านห้อง '+cleared+' ห้อง ×20',cleared*20],...(alive?[['เคลียร์ภารกิจ',100]]:[]),['โบนัสคะแนน',Math.round(run.score/25)],['เงาของคุณชนะ '+wins0+' ครั้ง ×35',wins0*35]];if(S.practice)S.crG=S.crG.map(([l,v])=>[l+' (ซ้อม ÷2)',Math.floor(v/2)]);P.cr+=S.crG.reduce((a,x)=>a+x[1],0);P.runs++;S.growth=[...new Set(run.deck)].map(id=>{const before=lvl(id),gain=cleared*4+(run.plays[id]||0)*2;P.xp[id]=(P.xp[id]||0)+gain;return{id,gain,before,after:lvl(id)}});saveP();
 if(!S.practice){LS.set('ddr3-run-'+S.seed,{score:run.score});LS.set('ddr3-ghost',me)}
 S.alive=alive;story(alive?ep().win:ep().lose,()=>{S.screen='end';if(S.growth.some(g=>g.after>g.before))setTimeout(SFX.lvup,300);render()})}
// ----- render -----
function cardHTML(id,attr,o={}){const c=CARDS[id],ro=ROLE[c.role],lv=lvl(id),e=cardVal(id,lv),adv=o.foeEl&&c.role==='atk'?EL.adv(c.el,o.foeEl):'',fb=o.field&&o.field===c.el;return`<button class="card r${c.r} ${stars(id)>=10?'aw':stars(id)>=5?'s5':''} ${adv?'eadv':''} ${fb?'efield':''} ${o.ready?'ready':''} ${o.full?'full':''} ${o.tut?'tutpick':''} ${o.go?'go':''}" style="--c:${ro.h};--rc:${RAR[c.r][1]}" ${attr} ${o.dis?'disabled':''} aria-label="${c.n} ${ro.n}">
 <span class="art">${heroArt(id)}</span>${EL.badge(c.el,'onc')}${starsHTML(id)}${armChip(id)}${adv?`<span class="advl" style="--ec:${ELEM[c.el].c}">ชนะทาง ${adv}</span>`:fb?`<span class="advl fl" style="--ec:${ELEM[c.el].c}">สนาม +10%</span>`:''}<span class="cost" title="เวลาชาร์จ">${CHG[c.r]}<small>วิ</small></span>${o.chg!=null?`<span class="chg" style="--ch:${o.chg.toFixed(3)}"></span>`:''}<span class="role">${ICO[c.role]}${ro.n}</span><span class="rar">${RAR[c.r][0]}</span><span class="frm"></span>
 <span class="bd"><span class="nm">${c.n}<small>Lv${lv}</small></span><span class="tx">${effText(e)}</span><span class="lk"><b style="color:${ROLE[c.lk.after].h}">LINK หลัง${ROLE[c.lk.after].n}</b> ${linkText(c.lk.e)}</span><span class="lks" style="color:${ROLE[c.lk.after].h}">LINK←${ROLE[c.lk.after].n}</span></span></button>`}
const ehpL=type=>type==='boss'?3:type==='elite'||type==='ghost'?2:1,HPC=['#ff3b4f','#ffb22e','#38e07b','#3db9ff','#c47bff'];
function ehpVals(foe,type){const L=ehpL(type),per=foe.max/L,hp=Math.max(0,foe.hp),li=Math.max(1,Math.ceil(hp/per-1e-9)),inL=hp<=0?0:(hp-(li-1)*per)/per;return{L,li,inL,per}}
function ehp(foe,type){const v=ehpVals(foe,type),lag=foe.lag!=null&&foe.lag>foe.hp?foe.lag:foe.hp,lv=ehpVals({hp:lag,max:foe.max},type),lagP=lv.li>v.li?1:lv.inL,fr=foe.hp/foe.max,
 col=v.L>1?HPC[(v.li+1)%HPC.length]:fr>.5?'#38e07b':fr>.25?'#ffb22e':'#ff3b4f',under=v.L>1&&v.li>1?HPC[v.li%HPC.length]:'rgba(255,255,255,.06)';
 return`<div class="ehp ${type}" style="--p:${(v.inL*100).toFixed(1)}%;--lag:${(lagP*100).toFixed(1)}%;--hc:${col};--uc:${under}"><i class="u"></i><i class="lg"></i><i class="f"></i><i class="sg"></i>${v.L>1?`<b class="lx">×${v.li}</b>`:''}</div>`}
function php(p){const lag=p.lag!=null&&p.lag>p.hp?p.lag:p.hp,fr=Math.max(0,p.hp)/p.max,col=fr>.5?'#38e07b':fr>.25?'#ffb22e':'#ff3b4f';
 return`<div class="php ${fr<=.3?'low':''}"><b>❤ HP ทีม</b><div class="ehp me" style="--p:${(fr*100).toFixed(1)}%;--lag:${(lag/p.max*100).toFixed(1)}%;--hc:${col};--uc:rgba(255,255,255,.06)"><i class="u"></i><i class="lg"></i><i class="f"></i><i class="sg"></i></div><span class="hpn">${Math.max(0,p.hp)}/${p.max}</span></div>`}
function phpLag(){const F=S.f;if(!F||!F.p)return;const p=F.p;if(p.lag==null||p.lag<=p.hp){p.lag=p.hp;return}clearTimeout(phpLag.t);phpLag.t=setTimeout(()=>{p.lag=p.hp;const el=document.querySelector('#app .ehp.me');if(el)el.style.setProperty('--lag',(Math.max(0,p.hp)/p.max*100).toFixed(1)+'%')},420)}
function ehpLag(){const F=S.f;if(!F||!F.foe)return;const foe=F.foe;if(foe.lag==null||foe.lag<=foe.hp){foe.lag=foe.hp;return}clearTimeout(ehpLag.t);ehpLag.t=setTimeout(()=>{foe.lag=foe.hp;const el=document.querySelector('#app .foeinfo .ehp');if(el){const v=ehpVals(foe,F.type);el.style.setProperty('--lag',(v.inL*100).toFixed(1)+'%')}},380)}
const bar=(v,m,cls)=>`<div class="bar ${cls||''}"><i style="width:${Math.max(0,Math.min(1,v/m))*100}%"></i></div>`;
const meter=(l,v,t)=>`<div class="meter"><span>${l}</span>${bar(v,1,'gold')}<span>${t}</span></div>`;
const style=h=>h.aggr>.62?'สายบุก: มักโจมตีหนัก':h.aggr<.45?'สายตั้งรับ: โล่หนา เจาะด้วยดาเมจก้อนใหญ่':'สายสมดุล';
const habitBox=h=>`<div class="sub">${style(h)}</div>`+meter('ชอบบุก',h.aggr,Math.round(h.aggr*100)+'%')+meter('ชอบต่อลิงก์',h.linky,Math.round(h.linky*100)+'%');
const NODE={fight:['ปกติ','atk','n'],elite:['หัวหน้า','skull','e'],rest:['พัก','rest','r'],chest:['ซองฟรี','chest','c'],ghost:['มินิบอส','ghost','m'],boss:['บอส','crown','b']};
const track=mini=>{const run=S.run,cur=run.room,left=6-cur;return`<section class="miles ${mini?'mini':''}"><div class="mhead"><b>${E(ep().t)}</b><span class="sub">ภารกิจ: ${E(ep().goal||'')}</span><span class="sp"></span><span class="mprog">ห้อง ${Math.min(cur+1,7)}/7</span></div>
 <div class="mtrack"><div class="mline"><i style="width:${Math.min(1,cur/6)*100}%"></i></div>${run.path.map((t,i)=>{const fixed=i===0||i===3||i===6,n=t?NODE[t]:null,st=i<cur?'done':i===cur?'on':'next';
  const fe=run.field&&run.field[i];return`<div class="mn ${st} k-${n?n[2]:'q'}"><span class="mc">${n?ICO[n[1]]:'?'}</span>${fe?`<i class="mfe" style="--ec:${ELEM[fe].c}" title="สนาม${ELEM[fe].f}">${ELEM[fe].i}</i>`:''}<small>${n?n[0]:'เลือกทาง'}</small></div>`}).join('')}</div>
 <div class="mfoot">${left>0?`อีก <b>${left}</b> ห้องถึง <b class="bossw">บอส</b>`:`<b class="bossw">ห้องบอส!</b> สู้ให้สุด`} · ห้อง 4 คือ <b class="minw">มินิบอส (เอคโค่)</b></div></section>`};
function board(score){const r=R(S.seed||TODAY,50),rows=GP.slice(0,8).map(g=>[g.n,Math.round(500+r()*1600)]);if(score!=null)rows.push(['คุณ',score]);rows.sort((a,b)=>b[1]-a[1]);
 return`<table>${rows.map((x,i)=>`<tr class="${x[0]==='คุณ'?'mine':''}"><td><span class="rank">${i+1}</span> ${E(x[0])}</td><td>${x[1].toLocaleString()}</td></tr>`).join('')}</table><div class="note">อันดับจำลองของด่านวันนี้</div>`}
const squad=()=>`<div class="squad">${IDS.filter(id=>P.own[id]).map(id=>`<div class="mem" style="--rc:${RAR[CARDS[id].r][1]}">${heroArt(id)}<div><b>${CARDS[id].n}</b> <span class="sub">Lv${lvl(id)} · ${RAR[CARDS[id].r][0]}</span>${bar(xpBar(id),1,'gold')}</div></div>`).join('')}</div>`;
const guide=()=>`<ol class="guide"><li><b>ไม่มีเทิร์น</b> การ์ดแต่ละใบในมือ<b>ชาร์จเอง</b> (UR 5 วิ · SSR 6 · SR 7 · N 8) เต็มแล้วแตะใช้ได้เลย</li><li>แตะการ์ดแล้วทำท่าง่ายๆ: <b style="color:var(--atk)">จู่โจม</b> ปัดตามลูกศร · <b style="color:var(--def)">ปกป้อง</b> กดค้างปล่อยโซนเขียว · <b style="color:var(--sup)">สนับสนุน</b> แตะตอนวงชนกัน</li><li><b>แถบแดงใต้ศัตรู</b>เต็ม = ศัตรูโจมตี ตั้งโล่ไว้ก่อน แล้วปัดสวนตอนวงแดงชนวงขาว (แตะจอก็ได้) PERFECT = <b>COUNTER!</b></li><li>การ์ด<b>ขอบทอง</b> = LINK ต่อกันยิ่งยาว <b>เกจทีม</b>ยิ่งขึ้นเร็ว เต็มแล้วกด <b>⚡ ท่าไม้ตาย</b></li><li>ทำ PERFECT สะสม <b>BREAK</b> ศัตรูมึน 4 วิ</li><li>นอกการต่อสู้: <b>จัดเด็ค</b> 8 ใบ · <b>จับสัญญาณ</b>ด้วยคริสตัล 💎 · ทำภารกิจรายวัน</li></ol>`;
// ----- meta: gacha, deck, daily missions, login -----
function pull1(force){P.pity++;const v=Math.random()*100;let rar=v<RATES[3]?3:v<RATES[3]+RATES[2]?2:v<RATES[3]+RATES[2]+RATES[1]?1:0;if(P.pity>=50&&rar<2)rar=2;if(force&&rar<1)rar=1;if(rar>=2)P.pity=0;
 const pool=IDS.filter(k=>CARDS[k].r===rar),id=pool[Math.floor(Math.random()*pool.length)],had=P.own[id]||0;let note;
 if(had>=STARMAX+1){P.xp[id]=(P.xp[id]||0)+30;note='ดาวเต็มแล้ว: +30 EXP'}else{P.own[id]=had+1;if(!had)note='ได้ตัวใหม่!';else{const a=syncRolls(id),x=a[a.length-1],n=stars(id);note=x.k==='s5'?`★${n} กรอบทอง! ท่าไม้ตาย +10%`:x.k==='s10'?`★10 ตื่นรู้! พลังโจมตี +10%`:`★${n} ${STN[x.k]} +${x.v}%`}}return{id,rar,note,isNew:!had,star:had>0}}
function gacha(n){const cost=n===10?900:100;if(P.cr<cost){SFX.deny();S.msg='คริสตัลไม่พอ เล่นภารกิจหรือทำภารกิจรายวันเพื่อรับเพิ่ม';return render()}P.cr-=cost;const res=[];
 for(let i=0;i<n;i++)res.push(pull1(n===10&&i===n-1&&!res.some(x=>x.rar>=1)));saveP();S.pullRes=res;S.msg=null;const top=Math.max(...res.map(x=>x.rar));
 if(top===3){SFX.ur();setTimeout(()=>FX.flash('#ff6bd5',.45),200)}else if(top===2)SFX.rare();else SFX.card();render()}
function claimLogin(){if(!P.login)P.login={last:0,day:0};if(P.login.last===TODAY)return;const amt=LOGIN[P.login.day%7];P.cr+=amt;P.login.day++;P.login.last=TODAY;saveP();SFX.rare();S.msg=`รับรางวัลเข้าเกมวันที่ ${((P.login.day-1)%7)+1}: +${amt} คริสตัล`;render()}
function claimDaily(k){const d=daily(),m=DM.find(x=>x.k===k);if(!m||d.cl.includes(k)||(d.prog[k]||0)<m.g)return;d.cl.push(k);P.cr+=DMR;saveP();SFX.rare();render()}
const gtabs=()=>`<div class="gtabs"><button class="btn ${S.gtab!=='arms'?'on':''}" data-a="gtab" data-t="hero">ตัวละคร</button><button class="btn ${S.gtab==='arms'?'on':''}" data-a="gtab" data-t="arms">Arms อาวุธ</button></div>`;
const armsGachaView=()=>{const r=S.armRes;return`<div class="row"><h2>จับสัญญาณ Arms</h2><span class="sp"></span>${crChip()}</div>${gtabs()}
 <section class="glass gbox"><p>อาวุธ 5 แบบ ใส่ให้การ์ดได้ใบละ 1 ชิ้น ระดับยิ่งสูงยิ่งแรง (N 50% · SR 75% · SSR 100% · UR 130%) ได้ซ้ำ = ตีบวก +1 (สูงสุด +5 แต่ละขั้นแรงขึ้น 10%)</p>
 <table class="rates">${ARMK.map(t=>`<tr><td>${ARMS[t].i} <b>${ARMS[t].n}</b></td><td>${STN[ARMS[t].k]} +${Math.round(ARMS[t].v*100)}% (SSR)</td></tr>`).join('')}</table>
 <table class="rates"><tr>${RAR.map((x,i)=>`<td style="color:${x[1]}"><b>${x[0]}</b><br>${RATES[i]}%</td>`).join('')}</tr></table><p class="sub">การันตี SSR ขึ้นไปทุก 50 ครั้ง (อีก <b>${50-P.apity}</b> ครั้ง)</p>
 <div class="row"><button class="btn main big" data-a="apull" data-n="1">จับ 1 ครั้ง · 💎80</button><button class="btn gold big" data-a="apull" data-n="10">จับ 10 ครั้ง · 💎720</button></div>${S.msg?`<p class="toastm">${E(S.msg)}</p>`:''}</section>
 ${r?`<div class="pulls arms">${r.map((x,k)=>`<div class="pull r${x.r}" style="--rc:${RAR[x.r][1]};animation-delay:${k*.09}s">${armTile(x.key,{noWho:1})}<span class="pn ${x.isNew?'new':''}">${x.note}</span></div>`).join('')}</div>`:''}
 <div class="row"><button class="btn" data-a="deck">ไปจัดเด็คและใส่อาวุธ</button><button class="btn" data-a="home">กลับหน้าแรก</button></div>`};
const crChip=()=>`<span class="chip gold cr">💎 ${P.cr.toLocaleString()}</span>`;
const loginBox=()=>{const L=P.login||{last:0,day:0},can=L.last!==TODAY,cur=can?L.day%7:(L.day-1+7)%7;return`<div class="login">${LOGIN.map((a,i)=>`<div class="ld ${i<cur||(!can&&i===cur)?'got':''} ${can&&i===cur?'now':''}"><small>วัน ${i+1}</small><b>💎${a}</b></div>`).join('')}</div>${can?`<button class="btn main" data-a="login">รับรางวัลเข้าเกมวันนี้ +${LOGIN[cur]} 💎</button>`:'<span class="sub">รับแล้ววันนี้ พรุ่งนี้มารับต่อ</span>'}`};
const missionBox=()=>{const d=daily();return`<div class="dms">${DM.map(m=>{const v=Math.min(m.g,d.prog[m.k]||0),done=v>=m.g,cl=d.cl.includes(m.k);return`<div class="dm ${cl?'cl':''}"><div><b>${m.n}</b>${bar(v,m.g,'gold')}<span class="sub">${v}/${m.g} · รางวัล 💎${DMR}</span></div>${cl?'<span class="chip">รับแล้ว</span>':`<button class="btn sm ${done?'main':''}" data-a="dclaim" data-k="${m.k}" ${done?'':'disabled'}>รับ</button>`}</div>`}).join('')}</div>`};
const statLine=(id,a,b)=>{const x=cardVal(id,a),y=cardVal(id,b),t=[];for(const [k,n] of [['dmg','ดาเมจ'],['blk','โล่'],['heal','ฟื้น']])if(x[k]!==y[k])t.push(`${n} ${x[k]} → <b>${y[k]}</b>`);return t.join(' · ')};
const tile=(id,o={})=>{const c=CARDS[id],own=P.own[id]||0;return`<button class="tile r${c.r} ${own?'':'lock'} ${o.cls||''}" style="--rc:${RAR[c.r][1]};--c:${ROLE[c.role].h}" ${o.attr||''} ${o.dis?'disabled':''}>${heroArt(id)}${EL.badge(c.el,'ont')}${own?starsHTML(id)+armChip(id):''}${own&&!o.noi?`<span class="tinfo" data-a="card" data-id="${id}">i</span>`:''}<span class="tr">${RAR[c.r][0]}</span><span class="tn">${c.n}</span><span class="ts">${own?`Lv${lvl(id)} · ${ROLE[c.role].n}${o.cnt!=null?` · ${o.cnt}`:''}`:'ยังไม่มี'}</span>${own?`<span class="tbp">BP ${bp(id).toLocaleString()}</span>`:''}</button>`};
const VIEWS={
home(){const done=LS.get('ddr3-run-'+TODAY),g=LS.get('ddr3-ghost');return`
 <section class="hero"><div class="three">${['neptune','uranus','pluto'].map((i,k)=>`<div class="hp${k}">${heroArt(i)}</div>`).join('')}</div>
 <div class="ep"><small>EPISODE วันนี้ · ${String(TODAY).replace(/(\d{4})(\d\d)(\d\d)/,'$3/$2/$1')}</small><b>${ep().t}</b><span class="sub">ภารกิจ: ${E(ep().goal)} · 7 ห้อง ~8 นาที · ห้อง 4 มินิบอส ห้อง 7 บอส</span>
 <div class="row cta">${P.tut?'':`<button class="btn main big" data-a="tut">เริ่มบทเรียน (3 นาที)</button>`}
 ${done?`<span class="chip gold">วันนี้ได้ ${done.score.toLocaleString()} คะแนน</span><button class="btn ${P.tut?'main big':''}" data-a="practice">เล่นซ้อมอีกรอบ</button>`:`<button class="btn ${P.tut?'main big':''}" data-a="start">ออกภารกิจวันนี้</button>`}
 <button class="btn" data-a="random">สุ่มด่านทดสอบ</button>${P.tut?`<button class="btn" data-a="tut">ทวนบทเรียน</button>`:''}</div>
 <div class="row nav"><button class="btn navb" data-a="deck">🃏 คลังการ์ด / จัดเด็ค</button><button class="btn navb gold" data-a="gacha">✨ จับสัญญาณ (กาชา)</button>${crChip()}</div>
 <label class="toggle"><input type="checkbox" data-a="assist" ${P.assist?'checked':''}> โหมดช่วยกดจังหวะ (ได้ GOOD อัตโนมัติ เหมาะกับเล่นบนรถ)</label></div></section>
 ${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}<section class="glass"><h2>รางวัลเข้าเกม 7 วัน</h2>${loginBox()}</section>
 <section class="glass"><h2>ภารกิจรายวัน</h2>${missionBox()}</section>
 <section class="glass"><div class="row"><h2>หน่วย ASTRA</h2><span class="sp"></span><span class="chip gold">ผู้บัญชาการ Rank ${cmdRank()}</span></div><p class="sub">มีแล้ว ${IDS.filter(id=>P.own[id]).length}/${IDS.length} คน · ทุกภารกิจได้ EXP เลเวลขึ้นถาวร ค่าพลังหลัก +1 ต่อเลเวล (สูงสุด Lv5)</p>${squad()}</section>
 ${g?`<section class="glass"><h2>เงา (เอคโค่) ของคุณ</h2>${habitBox(g.h)}</section>`:''}
 <section class="glass"><h2>อันดับวันนี้</h2>${board(done?done.score:null)}</section>`},
story(){const s=S.story,[who,txt]=s.lines[s.i];if(who==='?')return`<section class="vnscene choice"><div class="vnbg"></div><div class="vnbox"><span class="who sys">คำสั่งของคุณ</span><p>${E(txt)}</p><div class="choices">${s.lines[s.i][2].map((o,k)=>`<button class="btn choice" data-a="choose" data-k="${k}"><b>${E(o[0])}</b><span class="sub">${E(o[2])}</span></button>`).join('')}</div></div></section>`;return`<section class="vnscene ${who==='nex'?'evil':''}"><div class="vnbg"></div><div class="vnchar" key="${s.i}">${heroArt(who,{full:1})}</div>
 <div class="vnbox ${who===SYS?'caption':'speech'}"><span class="who ${who==='nex'?'villain':who===SYS?'sys':''}">${who===SYS?'ระบบ':who==='nex'?'เน็กซ์คอร์':CARDS[who].n}</span><p>${E(txt)}</p><div class="row end"><span class="sub">${S.isTut?'บทนำ':'EPISODE: '+E(ep().t)} · ${s.i+1}/${s.lines.length}</span><span class="sp"></span><button class="btn sm" data-a="sskip">ข้าม</button><button class="btn main" data-a="snext">${s.i<s.lines.length-1?'ต่อไป':'ไปกันเลย!'}</button></div></div></section>`},
map(){const run=S.run,i=run.room,opts=run.opts[i]||[run.path[i]];return track()+`
 <div class="stats"><span>เลือด <b>${run.hp}/${run.max}</b></span><span>หน่วย <b>${run.deck.length}</b> ใบ</span><span>SYNC <b>${run.sync}%</b></span><span>คะแนน <b class="goldt">${run.score}</b></span></div>
 <h2>ห้องที่ ${i+1}: ${opts.length>1?'เลือกเส้นทาง':'ประตูเดียว'}</h2>${run.field&&run.field[i]?(fe=>`<div class="fieldnote" style="--ec:${ELEM[fe].c}"><b>${ELEM[fe].i} สนาม${ELEM[fe].f}</b> ตัวละครธาตุ${ELEM[fe].n}แรงขึ้น 10% · ในเด็คคุณมี ${run.deck.filter(k=>CARDS[k].el===fe).length} ใบ</div>`)(run.field[i]):''}<div class="doors">${opts.map(t=>`<button class="door d-${t}" data-a="enter" data-t="${t}"><span class="dico">${ICO[DOORICO[t]]}</span><b>${TY[t][0]}</b><span class="sub">${TY[t][1]}</span></button>`).join('')}</div>`},
fight(){const {p,foe}=S.f,ghost=!foe.pat,it=intentOf(foe),tut=tutStep(),full=S.run.sync>=100;
 const st=f=>[f.blk?`<span class="chip blue">${ICO.def} ${f.blk}</span>`:'',f.weak?`<span class="chip">อ่อนแรง ${f.weak}</span>`:'',f.buff?`<span class="chip red">ทีม +${f.buff}</span>`:'',f.charged?`<span class="chip gold">ชาร์จอยู่</span>`:'',f.str?`<span class="chip red">คลั่ง +${f.str}</span>`:''].join(' ');
 return(S.isTut?'':track(1))+`<section class="stagewrap"><div id="slot" class="slot ${FX.ok?'':'nofx'}">${FX.ok?'':`<div class="fallback">${ghost?heroArt(foe.face,{tint:1}):foeArtHTML(foe.m)}</div>`}</div>
 <div class="sui top"><div class="foeinfo"><span class="foename">${S.f.type==='boss'?'<b class="ftag boss">BOSS</b>':S.f.type==='elite'||S.f.type==='ghost'?'<b class="ftag">ELITE</b>':''}${EL.badge(foe.el,'onf')}${E(foe.name)}</span>${ehp(foe,S.f.type)}<div class="row tight"><span class="hpn">${Math.max(0,foe.hp)}/${foe.max}</span>${st(foe)}</div>${foe.bmax?`<div class="brk ${foe.stun?'on':''}"><span>BREAK</span>${foe.stun?'<b>มึนงง!</b>':Array.from({length:foe.bmax},(_,k)=>`<i class="${k<foe.brk?'f':''}"></i>`).join('')}</div>`:''}</div>
 <div class="bubble"><span class="intent" style="--c:${it.c}">${it.h}</span><span class="isub">${it.t}</span><div class="ftimer ${foe.stun?'stun':''}"><i id="ftb" style="width:${Math.min(1,foe.stun?foe.stunT/STUN:foe.t/(foe.T||6))*100}%"></i></div><span class="ftt" id="ftt"></span></div></div>
 ${ghost?`<div class="sui habit">${habitBox(foe.h)}</div>`:''}${EL.cur?`<div class="fieldfx" style="--fc:${ELEM[EL.cur].c}"></div><div class="sui fieldbar" style="--ec:${ELEM[EL.cur].c}">${ELEM[EL.cur].i} สนาม${ELEM[EL.cur].f} · ธาตุ${ELEM[EL.cur].n} +10%</div>`:''}<div class="sui ticker">${S.log.slice(-2).join('<br>')}</div>${S.elPop?`<div class="elpop">ธาตุชนะทาง ${S.elPop}</div>`:''}${S.linkPop?`<div class="linkpop">LINK${S.linkPop>1?' ×'+S.linkPop:''}!</div>`:''}</section>
 ${tut?`<div class="coach">${heroArt('ceres')}<div>${tut.t}${tut.next?`<div><button class="btn main sm" data-a="tutnext">${S.tut===TUT.length-1?'เข้าใจแล้ว เล่นเอง':'ถัดไป'}</button></div>`:''}</div></div>`:''}
 <div class="sync ${full?'full':''}"><b>เกจทีม</b><div class="syncw"><div class="ubar ${full?'max':S.run.sync>=80?'near':''}" style="--p:${S.run.sync}%"><i class="rb"></i><i class="sg"></i>${full?'<b class="umax">MAX</b>':''}<span class="ulv">${Math.floor(S.run.sync/25)}/4</span></div><span class="chain">${S.f.chain?`LINK ×${S.f.chain}`:'ต่อ LINK เพื่อเติม'}</span></div><button class="btn gold sm ult" data-a="sync" ${full&&!S.busy?'':'disabled'}>${full?'⚡ ท่าไม้ตาย!':'ท่าไม้ตาย'}</button></div>
 <section class="glass me"><div class="row tight"><b>หน่วย ASTRA</b>${st(p)}<span class="sp"></span><button class="btn sm" data-a="pause">${S.paused?'▶ เล่นต่อ':'⏸ หยุด'}</button></div>
 ${php(p)}

 <div class="hand fan">${p.hand.map((id,k)=>cardHTML(id,`data-a="play" data-i="${k}"`,{dis:cardDis(p,k,tut),ready:linkReady(p,id)&&!cardDis(p,k,tut),tut:tut&&tut.need===id,go:S.playing===k,chg:p.ch[k]||0,foeEl:foe.el,field:EL.cur,full:(p.ch[k]||0)>=1})).join('')}</div>
 <div class="endbtn"><span class="sub">การ์ดแต่ละใบชาร์จเอง (UR เร็วสุด) · เต็มแล้วแตะได้ · กองการ์ด ${p.draw.length} · ใช้แล้ว ${p.disc.length}${p.lastRole?` · ใบล่าสุด <b style="color:${ROLE[p.lastRole].h}">${ROLE[p.lastRole].n}</b>`:''}</span></div>${S.paused?`<div class="pausebox"><b>หยุดชั่วคราว</b><button class="btn main big" data-a="pause">▶ เล่นต่อ</button></div>`:''}</section>`},
reward(){return(S.free?'':track())+`<h2 class="shout">${S.free?'ซองฟรี!':'ชนะ!'} เลือกกำลังเสริม 1 คน</h2><p class="sub center">กำลังเสริมช่วยเฉพาะภารกิจนี้ (ใส่เพิ่มในเด็คของรอบนี้) · การ์ดถาวรได้จาก "จับสัญญาณ"</p><div class="hand reveal">${S.rew.map(id=>cardHTML(id,`data-a="take" data-id="${id}"`)).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="btn" data-a="skip">ข้าม (หน่วยเล็ก จั่วใบเก่งบ่อยขึ้น)</button></div>`},
rest(){const run=S.run;return track()+`<h2>จุดพัก</h2><div class="row"><button class="btn main big" data-a="heal">ฟื้นเลือด +${Math.round(run.max*.3)}</button></div><h2>หรือปลดการ์ด 1 ใบ</h2><div class="hand">${run.deck.map((id,k)=>cardHTML(id,`data-a="remove" data-i="${k}"`)).join('')}</div>`},
tutdone(){return`<div class="coach">${heroArt('ceres')}<div><b>จบบทเรียน!</b> สูตรคือ แตะการ์ดเมื่อพลังพอ → ทำท่าให้ PERFECT → ตั้งโล่ก่อนแถบแดงเต็ม → ปัดสวนตามลูกศร ไปลุยภารกิจวันนี้กันเลยค่ะ!</div></div><div class="row"><button class="btn main big" data-a="start">ออกภารกิจวันนี้</button><button class="btn" data-a="home">หน้าแรก</button></div>`},
end(){const run=S.run,wins=S.report.filter(x=>x.win).length;return(S.alive?`<h2 class="shout clear">MISSION CLEAR!</h2>`:`<h2 class="shout fail">ถอยทัพที่ห้อง ${run.room+1}</h2>`)+`
 <section class="glass"><table>${run.parts.map(([l,v])=>`<tr><td>${E(l)}</td><td>+${v}</td></tr>`).join('')}<tr class="mine"><td>รวม${S.practice?' (ซ้อม ไม่นับอันดับ)':''}</td><td>${run.score.toLocaleString()}</td></tr></table></section>
 <section class="glass rew"><h2>รางวัลภารกิจ</h2><table>${S.crG.map(([l,v])=>`<tr><td>${E(l)}</td><td>💎 +${v}</td></tr>`).join('')}<tr class="mine"><td>รวม (มีอยู่ ${P.cr.toLocaleString()})</td><td>💎 +${S.crG.reduce((a,x)=>a+x[1],0)}</td></tr></table>
 <h2>ภารกิจรายวัน</h2>${missionBox()}<div class="row"><button class="btn gold" data-a="gacha">✨ ไปจับสัญญาณ</button></div></section>
 <section class="glass"><h2>การเติบโตของหน่วย</h2><div class="squad">${S.growth.map(g=>`<div class="mem" style="--rc:${RAR[CARDS[g.id].r][1]}">${heroArt(g.id)}<div><b>${CARDS[g.id].n}</b> <span class="sub">+${g.gain} EXP</span>${g.after>g.before?`<div class="lvup">LEVEL UP! Lv${g.before} → Lv${g.after}</div><div class="sub">${statLine(g.id,g.before,g.after)}</div><div class="sub">"${E(CARDS[g.id].q)}"</div>`:`<div class="sub">Lv${g.after}</div>`}${bar(xpBar(g.id),1,'gold')}</div></div>`).join('')}</div></section>
 <section class="glass"><h2>นิสัยวันนี้ กลายเป็นเงาของคุณ</h2>${habitBox(S.me.h)}<p>ระหว่างคุณทำงาน เงาของคุณชนะ <b class="goldt">${wins}/10</b> (รวมในรางวัลด้านบนแล้ว)</p><div class="note">ผลจำลองจากการให้เงาสู้กันอัตโนมัติ</div></section>
 ${S.practice?'':`<section class="glass"><h2>อันดับวันนี้</h2>${board(run.score)}</section>`}<div class="row"><button class="btn main big" data-a="home">กลับหน้าแรก</button></div>`},
deck(){const d=S.dk;const cnt=id=>d.filter(x=>x===id).length;return`<div class="row"><h2>จัดเด็ค (${d.length}/8)</h2><span class="bpchip">BP รวม <b>${deckBP(d).toLocaleString()}</b></span><span class="sp"></span>${crChip()}</div>
 <p class="sub">เด็คคือการ์ด 8 ใบที่พาไปทุกภารกิจ ตัวละครละ 1 ใบ · ได้การ์ดซ้ำจากกาชาจะกลายเป็นดาว (สูงสุด ★10) · แตะปุ่ม i บนการ์ดเพื่อดูดาวและใส่อาวุธ</p>
 <div class="row"><button class="btn gold" data-a="dauto" data-m="bp">⚡ จัดอัตโนมัติ (BP สูงสุด)</button><button class="btn" data-a="dauto" data-m="today">🗺️ แนะนำสำหรับด่านวันนี้</button>${S.dkPrev?`<button class="btn sm" data-a="dundo">↩ ย้อนกลับ</button>`:''}</div>${S.dkNote?`<p class="toastm">${S.dkNote}</p>`:''}
 <div class="dslots">${Array.from({length:8},(_,k)=>d[k]?tile(d[k],{attr:`data-a="drem" data-i="${k}"`,cls:'in'}):`<div class="tile empty">ว่าง</div>`).join('')}</div>
 <div class="row"><button class="btn main big" data-a="dsave" ${d.length===8?'':'disabled'}>บันทึกเด็ค</button><button class="btn" data-a="home">กลับ</button>${S.msg?`<span class="sub">${E(S.msg)}</span>`:''}</div>
 <h2>คลังการ์ด (แตะเพื่อใส่เด็ค)</h2><div class="coll">${IDS.slice().sort((a,b)=>(P.own[b]?1:0)-(P.own[a]?1:0)||bp(b)-bp(a)).map(id=>tile(id,{attr:`data-a="dadd" data-id="${id}"`,cls:(cnt(id)?'used ':'')+(!P.own[id]||d.length>=8||cnt(id)>=deckLim(id)?'dim':''),cnt:P.own[id]&&cnt(id)?'อยู่ในเด็ค':null})).join('')}</div>`},
card(){const id=S.cid,c=CARDS[id],st=cardStats(id),n=stars(id),rl=P.rolls[id]||[],fav=favArm(id),cur=P.eq[id],keys=Object.keys(P.arms).sort((a,b)=>armVal(b,id)-armVal(a,id));
 return`<div class="row"><button class="btn sm" data-a="${S.back||'deck'}">← กลับ</button><h2>${c.n}</h2><span class="bpchip">BP <b>${bp(id).toLocaleString()}</b></span></div>
 <section class="glass cdet"><div class="cdl">${cardHTML(id,'')}</div><div class="cdr"><div class="starrow">${Array.from({length:10},(_,k)=>`<i class="${k<n?'on':''} ${k===4||k===9?'big':''}">★</i>`).join('')}</div><p class="sub">ดาว ${n}/10 · ได้การ์ดซ้ำอีก ${Math.max(0,10-n)} ใบจะเต็ม · ดาว 5 กรอบทองและท่าไม้ตาย +10% · ดาว 10 ตื่นรู้ พลังโจมตี +10%</p>
 <table class="stt">${rl.slice(0,n).map((x,k)=>`<tr><td>★${k+1}</td><td>${x.k==='s5'?'กรอบทอง · ท่าไม้ตาย +10%':x.k==='s10'?'ตื่นรู้ · พลังโจมตี +10%':`${STN[x.k]} +${x.v}%`}</td></tr>`).join('')||'<tr><td colspan=2 class="sub">ยังไม่มีดาว</td></tr>'}</table>
 <h3>ค่าพลังรวม</h3><div class="sttags">${['atk','crc','crd','chg','lnk'].map(k=>`<span class="chip">${STN[k]} +${Math.round(st[k]*1000)/10}%</span>`).join('')}</div></div></section>
 <section class="glass"><h2>Arms อาวุธ</h2><p class="sub">อาวุธถนัดของ${c.n}: <b>${ARMS[fav].i} ${ARMS[fav].n}</b> (ใส่ตรงแบบได้ผลเพิ่ม 20%) · การ์ดหนึ่งใบใส่ได้ 1 ชิ้น</p>
 ${keys.length?`<div class="arms">${cur?`<button class="atile none" data-a="unequip" data-id="${id}"><span class="ai">✖</span><b>ถอดอาวุธ</b></button>`:''}${keys.map(k=>armTile(k,{for:id,on:k===cur,attr:`data-a="equip" data-id="${id}" data-k="${k}"`})).join('')}</div>`:`<p>ยังไม่มีอาวุธ ไปจับสัญญาณ Arms ได้ที่หน้ากาชา</p><button class="btn gold" data-a="gacha" data-t="arms">✨ กาชา Arms</button>`}</section>`},
gacha(){const r=S.pullRes;if(S.gtab==='arms')return armsGachaView();return`<div class="row"><h2>จับสัญญาณ ASTRA</h2><span class="sp"></span>${crChip()}</div>${gtabs()}
 <section class="glass gbox"><p>ผู้บัญชาการจับสัญญาณของสาว ASTRA ที่กระจัดกระจายในเมือง สัญญาณที่จับได้จะเข้าร่วมหน่วยถาวร</p>
 <table class="rates"><tr>${RAR.map((x,i)=>`<td style="color:${x[1]}"><b>${x[0]}</b><br>${RATES[i]}%</td>`).join('')}</tr></table>
 <p class="sub">การันตี: จับครบ 50 ครั้ง ได้ SSR ขึ้นไปแน่นอน (อีก <b>${50-P.pity}</b> ครั้ง) · จับ 10 ครั้งได้ SR ขึ้นไปอย่างน้อย 1 ใบ · ได้ตัวซ้ำ = ดาว +1 (สุ่มค่าพลัง +3 ถึง 5%) สูงสุด ★10</p>
 <div class="row"><button class="btn main big" data-a="pull" data-n="1">จับ 1 ครั้ง · 💎100</button><button class="btn gold big" data-a="pull" data-n="10">จับ 10 ครั้ง · 💎900</button></div>${S.msg?`<p class="toastm">${E(S.msg)}</p>`:''}</section>
 ${r?`<div class="pulls">${r.map((x,k)=>`<div class="pull r${x.rar}" style="--rc:${RAR[x.rar][1]};animation-delay:${k*.09}s">${tile(x.id)}<span class="pn ${x.isNew?'new':''}">${x.note}</span></div>`).join('')}</div>`:''}
 <div class="row"><button class="btn" data-a="deck">ไปจัดเด็ค</button><button class="btn" data-a="home">กลับหน้าแรก</button></div>`},
help(){return`<section class="glass"><h2>วิธีเล่นใน 30 วินาที</h2>${guide()}<h2>ธาตุ</h2>${EL.chart()}<p class="sub">ไม่ชอบกดจังหวะ? เปิด "โหมดช่วยกดจังหวะ" ในหน้าแรก</p><div class="row"><button class="btn main" data-a="closehelp">ปิด</button></div></section>`}};
function render(){const run=S.run;document.getElementById('hdr').textContent=S.isTut?'บทเรียน':`ด่าน #${S.seed||TODAY}${S.practice?' · โหมดซ้อม':''}${run&&S.screen!=='home'?` · ห้อง ${Math.min(run.room+1,7)}/7`:''}`;
 const sb=document.getElementById('snd');sb.textContent=P.mute?'🔇 เสียง: ปิด':'🔊 เสียง: เปิด';sb.setAttribute('aria-pressed',String(!P.mute));const mb=document.getElementById('mus');if(mb){mb.textContent=P.music&&!P.mute?'🎵 เพลง: เปิด':'🎵 เพลง: ปิด';mb.setAttribute('aria-pressed',String(P.music&&!P.mute));mb.classList.toggle('off',!P.music||P.mute)}sb.classList.toggle('off',P.mute);if(S.screen!=='fight'||S.help)MUS.stop();else if(!MUS.playing())MUS.start(musKind());const view=S.help?'help':S.screen;app.dataset.view=view;app.innerHTML=VIEWS[view]();S.linkPop=0;S.elPop=0;
 if(view==='fight'){if(FX.ok)FX.mount(document.getElementById('slot'));ehpLag();phpLag();tickUI()}}
// iPhone/iPad only allow tilt (parallax) after the player agrees, asked once from a tap
function askTilt(){try{const D=window.DeviceOrientationEvent;if(askTilt.done||!D||typeof D.requestPermission!=='function')return;askTilt.done=1;D.requestPermission().catch(()=>{})}catch(e){}}
async function act(a,b){ac();
 if(a==='play'){if(S.busy)return;return playCard(+b.i)}if(a==='pause'){if(S.busy)return;S.paused=!S.paused;SFX.click();return render()}if(a==='sync')return syncStrike();SFX.click();
 if(['start','practice','random','tut'].includes(a))askTilt();
 if(a==='start')newRun(TODAY,false);else if(a==='practice')newRun(TODAY,true);else if(a==='random')newRun(Math.floor(Math.random()*1e8),true);else if(a==='tut')startTutorial();
 else if(a==='assist'){P.assist=!P.assist;saveP();return}
 else if(a==='choose'){const s=S.story,o=s.lines[s.i][2][+b.k],run=S.run;if(o[1]==='atk')run.atk=1;else if(o[1]==='def'){run.max+=10;run.hp+=10}else if(o[1]==='sync')run.sync=40;s.lines.splice(s.i+1,0,[o[3],o[4]]);s.i++;SFX.link();render()}
 else if(a==='deck'){S={screen:'deck',dk:S.screen==='card'&&S.dkKeep?S.dkKeep:P.deck.slice()};}
 else if(a==='dadd'){const id=b.id;if(S.dk.length<8&&S.dk.filter(x=>x===id).length<deckLim(id))S.dk.push(id);else SFX.deny();S.msg=null;render()}
 else if(a==='drem'){S.dk.splice(+b.i,1);S.msg=null;render()}
 else if(a==='dsave'){if(deckOk(S.dk)){P.deck=S.dk.slice();saveP();S.msg='บันทึกแล้ว เด็คนี้จะใช้ในภารกิจถัดไป';SFX.rare()}render()}
 else if(a==='gacha'){S={screen:'gacha',gtab:b.t||'hero'};}
 else if(a==='gtab'){S.gtab=b.t;S.msg=null;render()}else if(a==='apull'){return armGacha(+b.n)}
 else if(a==='card'){const back=S.screen==='card'?S.back:S.screen;S.dkKeep=S.dk;S={...S,screen:'card',cid:b.id,back:back==='gacha'?'gacha':'deck'};render();return}
 else if(a==='equip'){for(const k in P.eq)if(P.eq[k]===b.k)delete P.eq[k];P.eq[b.id]=b.k;saveP();SFX.shield();render();return}else if(a==='unequip'){delete P.eq[b.id];saveP();SFX.click();render();return}
 else if(a==='dauto'){const before=deckBP(S.dk);S.dkPrev=S.dk.slice();S.dk=autoDeck(b.m);S.dkNote=`${b.m==='today'?'จัดตามสนามของด่านวันนี้':'จัดตาม BP สูงสุด'} · BP ${before.toLocaleString()} → <b>${deckBP(S.dk).toLocaleString()}</b> · ทีมสมดุล: จู่โจม 3 ขึ้นไป ปกป้อง 2–3 สนับสนุน 1–2 · กดบันทึกเพื่อใช้`;SFX.rare();render();return}
 else if(a==='dundo'){S.dk=S.dkPrev;S.dkPrev=null;S.dkNote=null;render();return}
 else if(a==='pull'){return gacha(+b.n)}
 else if(a==='login'){return claimLogin()}else if(a==='dclaim'){return claimDaily(b.k)}
 else if(a==='snext'){S.story.i++;if(S.story.i>=S.story.lines.length)S.story.then();else render()}else if(a==='sskip')S.story.then();
 else if(a==='tutnext'){S.tut++;if(S.tut>=TUT.length)S.tut=null;render()}
 else if(a==='enter')enterRoom(b.t);else if(a==='take'){S.run.deck.push(b.id);if(CARDS[b.id].r>=2)(CARDS[b.id].r===3?SFX.ur:SFX.rare)();nextRoom()}else if(a==='skip')nextRoom();
 else if(a==='heal'){S.run.hp=Math.min(S.run.max,S.run.hp+Math.round(S.run.max*.3));SFX.heal();nextRoom()}
 else if(a==='remove'){S.run.deck.splice(+b.i,1);nextRoom()}else if(a==='home'){S={screen:'home'};saveP();render()}else if(a==='closehelp'){S.help=false;render()}
 if(['deck','gacha'].includes(a))render();if(window.scrollTo&&['start','practice','random','tut','enter','home','take','skip','heal','remove','deck','gacha'].includes(a))window.scrollTo({top:0})}
app.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;return act(b.dataset.a,b.dataset)});
if(window.addEventListener){window.addEventListener('keydown',e=>{if(S.screen!=='fight'||S.busy)return;if(window.QX&&QX.busy())return;const n=+e.key;if(n>=1&&n<=4&&S.f.p.hand[n-1]&&(S.f.p.ch[n-1]||0)>=1)act('play',{i:n-1});else if(e.key==='u'||e.key==='U')act('sync',{});else if(e.key==='p'||e.key==='P'||e.key==='Escape')act('pause',{})});
 window.addEventListener('resize',()=>{if(S.screen==='fight'&&FX.ok)FX.mount(document.getElementById('slot'))})}
document.getElementById('snd').addEventListener('click',()=>{P.mute=!P.mute;saveP();if(!P.mute){ac();SFX.click();if(S.screen==='fight')MUS.start(musKind())}else MUS.stop(true);render()});
const mbtn=document.getElementById('mus');if(mbtn)mbtn.addEventListener('click',()=>{P.music=!P.music;saveP();ac();if(P.music&&S.screen==='fight')MUS.start(musKind());else MUS.stop(true);render()});
document.getElementById('hlp').addEventListener('click',()=>{S.help=!S.help;ac();SFX.click();render();window.scrollTo&&window.scrollTo({top:0})});
// ----- failsafe: if the game stays locked for 10s (no QTE waiting), clear effects and hand control back -----
let busyMs=0;const wdT=setInterval(()=>{if(!S.busy||qteOn||window.__auto){busyMs=0;return}busyMs+=500;if(busyMs>=10000){busyMs=0;recover()}},500);if(wdT&&wdT.unref)wdT.unref();
function recover(){console.warn('watchdog: recovering from a stuck state');try{FX.reset&&FX.reset()}catch(e){}qEl.classList.remove('on');S.busy=false;S.playing=null;
 if(S.screen==='fight'&&S.f){const {p,foe,r}=S.f;if(foe.hp<=0||p.hp<=0){if(check())return}if(p.hand.length<HAND)drawN(p,HAND-p.hand.length,r);if(window.QX)QX.cancel();qteOn=false;S.log.push('ระบบกู้คืนเกมอัตโนมัติ เล่นต่อได้เลย')}render()}
// ----- battle music: synth loops for normal fights (random variant), heavy-rock sample loop for bosses -----
const MUSB={};function loadMus(){const a=AC;if(!a||loadMus.done||typeof fetch!=='function')return;loadMus.done=1;['boss'].forEach(n=>fetch('audio/music/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{MUSB[n]=buf;if(MUS.synthOn&&MUS.synthOn()&&S.screen==='fight'){MUS.stop(true);setTimeout(()=>MUS.start(musKind()),200)}}).catch(()=>{}))}
{const o={start:MUS.start.bind(MUS),stop:MUS.stop.bind(MUS),playing:MUS.playing.bind(MUS)};let src=null,g=null,kk=null;
 MUS.synthOn=()=>o.playing();
 MUS.start=k=>{if(!gestured||!pageOn||P.mute||!P.music||S.screen!=='fight')return;const a=ac();if(!a)return;if(!MUSB[k])return o.start(k);if(src&&kk===k)return;MUS.stop(true);kk=k;
  g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.3,a.currentTime+.8);g.connect(a.destination);src=a.createBufferSource();src.buffer=MUSB[k];src.loop=true;src.connect(g);src.start()};
 MUS.stop=fast=>{o.stop(fast);if(src&&AC){const s0=src,g0=g,n=AC.currentTime;g0.gain.cancelScheduledValues(n);g0.gain.setValueAtTime(g0.gain.value,n);g0.gain.linearRampToValueAtTime(0,n+(fast?.15:.9));setTimeout(()=>{try{s0.stop();g0.disconnect()}catch(e){}},1100)}src=null;g=null;kk=null};
 MUS.playing=()=>!!src||o.playing()}
// ----- music only after the player interacts, and paused whenever the game is not on screen -----
const musKind=()=>S.f&&S.f.type==='boss'?'boss':(S.f&&S.f.mv)||'battle';
function setPage(on){if(on===pageOn)return;pageOn=on;
 if(!on){MUS.stop(true);try{AC&&AC.state==='running'&&AC.suspend()}catch(e){}}
 else{try{AC&&AC.state==='suspended'&&AC.resume()}catch(e){}if(S.screen==='fight'&&!S.help)MUS.start(musKind())}}
const onGesture=()=>{gestured=true};['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,onGesture,{capture:true,passive:true}));
let lastRaf=Date.now();if(typeof requestAnimationFrame==='function'){const hb=()=>{lastRaf=Date.now();requestAnimationFrame(hb)};requestAnimationFrame(hb)}
let inView=true;if(typeof IntersectionObserver==='function'){try{new IntersectionObserver(es=>{inView=es[es.length-1].isIntersecting;pageCheck()}).observe(document.body)}catch(e){}}
const pageCheck=()=>setPage(!document.hidden&&inView&&(typeof requestAnimationFrame!=='function'||Date.now()-lastRaf<1500));
document.addEventListener('visibilitychange',pageCheck);window.addEventListener('pagehide',()=>setPage(false));window.addEventListener('pageshow',pageCheck);
const pgT=setInterval(pageCheck,500);if(pgT&&pgT.unref)pgT.unref();
window.__recover=recover;window.__tick=tick;window.__best=bestCard;window.__tutNeed=()=>{const t=tutStep();return t&&t.need};window.__page=()=>({pageOn,gestured,mus:MUS.playing(),ac:AC&&AC.state});window.__act=act;window.__P=P;window.__S=()=>S;
render();if(FX.ready)FX.ready.then(()=>{if(S.screen==='fight')startFight();else render()});
}
