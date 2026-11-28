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
const P=Object.assign({xp:{},tut:0,assist:false,mute:false,music:true},LS.get('ddr3-prof')||{});if(!P.camp)P.camp={clone:37,frag:0,clear:[],seen:{},open:0,crew:0};if(!P.camp.hard)P.camp.hard=[];if(!P.camp.night)P.camp.night=[];if(!P.mat)P.mat={scrap:0,cry:0};if(!P.gear)P.gear={};if(!P.ship)P.ship={o2:0,med:0,trn:0,slv:0};const saveP=()=>LS.set('ddr3-prof',P);
const LVMAX=50,TH=Array.from({length:LVMAX},(_,i)=>Math.round(12*Math.pow(i,1.7)));
const lvM=lv=>1+.05*((lv||1)-1);const lvl=id=>{const x=P.xp[id]||0;let l=1;for(let i=1;i<TH.length;i++)if(x>=TH[i])l=i+1;return l};
const xpBar=id=>{const l=lvl(id),x=P.xp[id]||0;return l>=LVMAX?1:(x-TH[l-1])/(TH[l]-TH[l-1])};
const DEF_OWN={mercury:3,sedna:3,ceres:2,haumea:1},DEF_DECK=['mercury','mercury','mercury','sedna','sedna','sedna','ceres','haumea'],DLIM=[3,2,1,1];
if(!P.own){P.own={...DEF_OWN};for(const id in P.xp)if(CARDS[id]&&!P.own[id])P.own[id]=1}
for(const id in P.own)if(!CARDS[id])delete P.own[id];if(P.cr==null)P.cr=0;if(P.pity==null)P.pity=0;if(P.runs==null)P.runs=0;
const deckLim=id=>P.own[id]?1:0;
const deckOk=d=>Array.isArray(d)&&d.length===8&&d.every(id=>CARDS[id]&&d.filter(x=>x===id).length<=deckLim(id))&&d.filter(id=>CARDS[id]&&CARDS[id].cpt).length<=1;
// ===== v12 phase B: stars, Arms, Battle Point, auto deck =====
const STK=['atk','crc','crd','chg','lnk'],STN={atk:TX('พลังโจมตี'),crc:TX('โอกาสคริ'),crd:TX('คริดาเมจ'),chg:TX('ชาร์จเร็วขึ้น'),lnk:TX('เกจ LINK')};
const ARMS={katana:{n:TX('ดาบคาตานะ'),i:'🗡️',k:'atk',v:.15,s:'slash'},bow:{n:TX('ธนู'),i:'🏹',k:'crc',v:.10,s:'arrow'},mg:{n:TX('ปืนกล'),i:'🔫',k:'chg',v:.20,s:'gun'},shuriken:{n:TX('ดาวกระจาย'),i:'✴️',k:'lnk',v:.15,s:'shuriken'},bazooka:{n:TX('บาซูก้า'),i:'💥',k:'crd',v:.30,s:'boom'}};
const ARMK=Object.keys(ARMS),ARMR=[.5,.75,1,1.3],FAVX=1.2,STARMAX=10;
const hsh=s=>[...s].reduce((a,c)=>(a*31+c.charCodeAt(0))>>>0,7);
const favArm=id=>{const c=CARDS[id],h=hsh(id);return c.role==='atk'?['katana','bow','bazooka'][h%3]:c.role==='def'?['mg','katana'][h%2]:['shuriken','mg'][h%2]};
const UNL=()=>{const C=P.camp||{clear:[]},c1=(C.clear||[]).length>0;return{el:c1,cap:c1,ark:c1,brk:c1||!!C.seenEl}};
const stars=id=>Math.max(0,Math.min(STARMAX,(P.own[id]||0)-1));
if(!P.rolls)P.rolls={};if(!P.arms)P.arms={};if(!P.eq)P.eq={};if(P.apity==null)P.apity=0;
if(!P.v15){P.v15=1;let rf=0;for(const k in P.arms){const r=+k.split(':')[1]||0;rf+=25*(r+1)*((P.arms[k].n||1))}P.arms={};P.eq={};if(rf){P.mat=P.mat||{scrap:0,cry:0};P.mat.scrap=(P.mat.scrap||0)+rf;P.v15ref=rf}}
// each star rolls one stat at +3..5% (stars 5 and 10 are fixed big rewards)
function rollStar(id,n){if(n===5||n===10)return{k:n===5?'s5':'s10',v:0};const r=R(hsh(id)+n*101+(P.seedR||0),9);return{k:STK[Math.floor(r()*5)],v:3+Math.floor(r()*3)}}
function syncRolls(id){const n=stars(id),a=P.rolls[id]||(P.rolls[id]=[]);while(a.length<n)a.push(rollStar(id,a.length+1));return a}
for(const id in P.own)if(CARDS[id])syncRolls(id);
const armVal=(key,id)=>{const [t,r]=key.split(':'),a=P.arms[key];if(!a||!ARMS[t])return 0;return ARMS[t].v*ARMR[+r]*(1+.1*(a.ref||0))*(id&&favArm(id)===t?FAVX:1)};
function cardStats(id){const st={atk:0,crc:0,crd:0,chg:0,lnk:0,s5:0,s10:0},n=stars(id);st.s5=n>=5?1:0;st.s10=n>=10?1:0;st.atk+=.04*(n-st.s5-st.s10);
 if(st.s10)st.atk+=.1;const gr=P.gear&&P.gear[id];if(gr&&gr.w){const t=favArm(id);st[ARMS[t].k]+=ARMS[t].v*.12*gr.w}if(gr&&gr.c){st.chg+=gr.c*.02;st.lnk+=gr.c*.03}st.crc+=.03*Math.floor(lvl(id)/10);st.chg=Math.min(.6,st.chg);return st}
function bp(id){const c=CARDS[id],s=cardStats(id),lv=lvl(id);const gr=P.gear&&P.gear[id]||{};return Math.round((100+60*c.r)*lvM(lv)*(1+.03*(gr.a||0))*(1+s.atk)*(1+(.05+s.crc)*(.5+s.crd))/1.025*(1+s.chg*.8)*(1+s.lnk*.5)*(s.s5?1.05:1)*10)}
const deckBP=d=>d.reduce((a,id)=>a+bp(id),0);
const starsHTML=id=>{const n=stars(id);return n?`<span class="stars ${n>=10?'s10':n>=5?'s5':''}">★${n}</span>`:''};
const armChip=id=>'';const armChipOld=id=>{const k=P.eq[id];if(!k||!P.arms[k])return'';const [t,r]=k.split(':');return`<span class="armc" title="${ARMS[t].n}" style="--rc:${RAR[+r][1]}">${ARMS[t].i}</span>`};
// deck: each character once, 8 different characters
const STARTER=['mercury','sedna','ceres','haumea','eris','makemake','triton','phobos'];
STARTER.forEach(id=>{if(CARDS[id]&&!P.own[id])P.own[id]=1});((P.camp&&P.camp.clear)||[]).forEach(pid=>{const cq=CPT_IDS.find(k=>CARDS[k].pl===pid);if(cq&&!P.own[cq])P.own[cq]=1});
function autoDeck(mode){const own=ALLIDS.filter(id=>P.own[id]);const fe=mode==='today'?todayFields():null;
 const sc=id=>bp(id)*(fe?1+.12*fe.filter(e=>e===CARDS[id].el).length:1),by=r=>own.filter(id=>CARDS[id].role===r).sort((a,b)=>sc(b)-sc(a));
 const d=[...by('atk').slice(0,3),...by('def').slice(0,2),...by('sup').slice(0,1)],cap={atk:5,def:3,sup:2},n=r=>d.filter(id=>CARDS[id].role===r).length;
 own.slice().sort((a,b)=>sc(b)-sc(a)).forEach(id=>{if(d.length<8&&!d.includes(id)&&n(CARDS[id].role)<cap[CARDS[id].role])d.push(id)});own.slice().sort((a,b)=>sc(b)-sc(a)).forEach(id=>{if(d.length<8&&!d.includes(id))d.push(id)});return d}
const todayFields=()=>{const fr=R(TODAY,77);return Array.from({length:7},()=>ELIDS[Math.floor(fr()*7)])};
// Arms gacha
const armTile=(key,o={})=>{const [t,r]=key.split(':'),a=P.arms[key],A=ARMS[t],who=Object.keys(P.eq).find(id=>P.eq[id]===key);return`<button class="atile r${r} ${o.on?'on':''}" style="--rc:${RAR[+r][1]}" ${o.attr||''}><span class="ai">${A.i}</span><b>${A.n}</b><span class="tr">${RAR[+r][0]}</span>${a&&a.ref?`<span class="aref">+${a.ref}</span>`:''}<span class="ae">${STN[A.k]} +${Math.round(armVal(key,o.for)*1000)/10}%</span>${who&&!o.noWho?`<span class="awho">${TX("ใส่:")} ${CARDS[who].n}</span>`:''}</button>`};

if(!P.cap||!P.own[P.cap])P.cap=(P.deck||[]).find(id=>CARDS[id]&&CARDS[id].role==='atk')||null;if(!deckOk(P.deck)){const u=[...new Set(P.deck||[])].filter(id=>P.own[id]);P.deck=u.length?u:[];autoDeck('bp').forEach(id=>{if(P.deck.length<8&&!P.deck.includes(id))P.deck.push(id)})}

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
const SMP={},SMPL=['crit','hit','hurt','pew'];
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
   step=0;loop=0;next=a.currentTime+.1;timer=setInterval(()=>{if(next<a.currentTime)next=a.currentTime+.05;while(next<a.currentTime+.45){sched(step,next);next+=sx();step++}},40)},
  stop(fast){if(!timer)return;clearInterval(timer);timer=null;const b=bus;if(b&&AC){const n=AC.currentTime;b.gain.cancelScheduledValues(n);b.gain.setValueAtTime(b.gain.value,n);b.gain.linearRampToValueAtTime(0,n+(fast?.15:.9));setTimeout(()=>b.disconnect(),1200)}},
  playing:()=>!!timer}})();
const ICO={atk:'<svg class="ico" viewBox="0 0 24 24"><path d="M14 3h7v7l-9 9-3 1-1-3-4 4-2-2 4-4-3-1 1-3z" fill="currentColor"/></svg>',def:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor"/></svg>',
sup:'<svg class="ico" viewBox="0 0 24 24"><path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" fill="currentColor"/></svg>',ch:'<svg class="ico" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>',
rest:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 1-9z" fill="currentColor"/></svg>',chest:'<svg class="ico" viewBox="0 0 24 24"><path d="M3 9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2H3zm0 3h18v7H3zm8 1v3h2v-3z" fill="currentColor"/></svg>',
ghost:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 0-8 8v12l3-2 2 2 3-2 3 2 2-2 3 2V10a8 8 0 0 0-8-8zm-3 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" fill="currentColor"/></svg>'};
ICO.crown='<svg class="ico" viewBox="0 0 24 24"><path d="M3 7l5 4 4-7 4 7 5-4-2 12H5z" fill="currentColor"/></svg>';ICO.skull='<svg class="ico" viewBox="0 0 24 24"><path d="M12 2a9 9 0 0 0-9 9c0 3 1.5 5.5 4 7v3h3v-2h4v2h3v-3c2.5-1.5 4-4 4-7a9 9 0 0 0-9-9zM8.5 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" fill="currentColor"/></svg>';
const DOORICO={fight:'atk',elite:'ch',rest:'rest',chest:'chest',ghost:'ghost',boss:'ghost'};
// ----- QTE (timing logic here, drawing in FX or DOM fallback) -----
const QM={perfect:1.3,good:1,miss:.6},CRIT={base:.05,perfect:.2,dmg:1.5};const EN_MAX=5,HAND=4,STUN=6,CHG=[8,7,6,5,5.5],FOEBASE={fight:3.9,elite:3.8,ghost:3.9,boss:3.6},TLIM={fight:60,elite:75,ghost:75,boss:120},INC=1.2,FVMAX=20,FVCAP=40,HPM=1.6;const enT=()=>P.assist?1.6:2.0;const qEl=document.getElementById('qte');
const stagePos=()=>{const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return null;const r=el.getBoundingClientRect();if(r.bottom<140||r.top>innerHeight-140)return null;return{x:r.left+r.width/2,y:Math.min(Math.max(r.top+r.height*.5,150),innerHeight-150)}};
const scrollStage=()=>{const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)el.scrollIntoView({block:'start',behavior:'smooth'})};
let qteOn=false;
function doQTE(kind,o){o=o||{};if(kind==='slashes'&&(window.__auto||P.assist||!window.QX)){const n=o.n||4,a=window.__auto;const h=P.assist||!a?n-1:a==='mix'?Array.from({length:n}).filter(()=>Math.random()<.7).length:a==='miss'?0:a==='good'?n-1:n;o.onCount&&o.onCount(h);return Promise.resolve(h>=n?'perfect':h>0?'good':'miss')}if(window.__auto)return Promise.resolve(window.__auto==='mix'?(Math.random()<.3?'perfect':Math.random()<.7?'good':'miss'):window.__auto);if(P.assist)return Promise.resolve('good');
 if(!window.QX)return Promise.resolve('good');qteOn=true;
 return window.QX.run(kind,{...o,pos:stagePos(),sfx:r=>{SFX[r]();if(r==='perfect'&&kind==='parry')SFX.parry()},onHit:()=>SFX.card()}).then(r=>{qteOn=false;if(r==='perfect')FX.flash('#ffffff',.35);return r},()=>{qteOn=false;return 'good'})}
const DD=['dr','dl','r','l','ur','ul'],rdir=()=>DD[Math.floor(Math.random()*DD.length)];
function cardQTE(c){const early=S.isTut||(S.run&&S.run.room<1);if(c.role==='atk'){if(c.r===0||(early&&c.r<3))return['slash',{dir:rdir()}];if(c.r>=3)return['trace',{n:4}];return['combo',{dirs:[rdir(),rdir()]}]}
 if(c.role==='def')return['hold',{}];return['ring',{}]}
// ----- combat core -----
const cardVal=(id,lv)=>{const c=CARDS[id],e={...c.e},m=lvM(lv);if(e.dmg)e.dmg=Math.round(e.dmg*m);if(e.blk)e.blk=Math.round(e.blk*m);if(e.heal)e.heal=Math.round(e.heal*m);return e};
const effText=e=>{const t=[];if(e.dmg)t.push(TX('โจมตี ')+fmtC(e.dmg*DK)+(e.hits?'×'+e.hits:''));if(e.blk)t.push(TX('โล่ ')+e.blk);if(e.weak)t.push(TX('ศัตรูอ่อนแรง'));if(e.heal)t.push(TX('ฟื้น ')+e.heal);if(e.en)t.push(TX('เร่งชาร์จทีม'));if(e.draw)t.push(TX('จั่ว ')+e.draw);if(e.buff)t.push(TX('ทีมโจมตี +')+e.buff);return t.join(' · ')};
const linkText=e=>{const t=[];if(e.dmg)t.push('+'+fmtC(e.dmg*DK)+TX(' ดาเมจ'));if(e.hits)t.push(TX('ยิงเพิ่ม ')+e.hits+TX(' ครั้ง'));if(e.blk)t.push('+'+e.blk+TX(' โล่'));if(e.bash)t.push(TX('ดาเมจเท่าโล่'));if(e.draw)t.push(TX('จั่ว ')+e.draw);if(e.en)t.push(TX('เร่งชาร์จทีม'));return t.join(' · ')};
const mkF=(name,hp,deck,r)=>({name,hp,max:hp,blk:0,weak:0,str:0,buff:0,en:0,inc:1,deck:deck.slice(),draw:shuffle(r,deck.slice()),disc:[],hand:[],lastRole:null,st:{atk:0,def:0,sup:0,link:0,perf:0},plays:{}});
const drawN=(f,n,r)=>{for(let k=0;k<n;k++){if(f.hmax&&f.hand.length>=f.hmax)break;if(!f.draw.length){f.draw=shuffle(r,f.disc);f.disc=[]}if(!f.draw.length)break;f.hand.push(f.draw.pop());if(f.ch)f.ch.push(0)}if(f.hmax&&f.draw.length<2&&f.disc.length){f.draw=shuffle(r,f.disc).concat(f.draw);f.disc=[]}};
// v16e: face focal points for full-body art (x,y as fractions of the image). Auto-detected with an anime-face detector, then checked by hand.
// New character art: add an entry here; missing ids fall back to [.5,.12].
const FOCUS={"scarlet":[0.46,0.18],"linda":[0.47,0.125],"riptide":[0.47,0.21],"granite":[0.46,0.14],"tempest":[0.42,0.11],"solaris":[0.46,0.10],"vesper":[0.47,0.07],"amalthea":[0.586,0.159],"ariel":[0.58,0.115],"c37":[0.52,0.11],"callisto":[0.53,0.18],"ceres":[0.373,0.118],"charon":[0.29,0.17],"enceladus":[0.44,0.15],"eris":[0.56,0.12],"europa":[0.567,0.187],"ganymede":[0.433,0.084],"haumea":[0.45,0.1],"hyperion":[0.44,0.1],"io":[0.555,0.187],"jupiter":[0.4,0.11],"makemake":[0.48,0.09],"mercury":[0.642,0.141],"miranda":[0.48,0.13],"neptune":[0.646,0.146],"pallas":[0.45,0.08],"phobos":[0.535,0.16],"pluto":[0.442,0.145],"quaoar":[0.23,0.07],"rhea":[0.394,0.114],"saturn":[0.371,0.111],"sedna":[0.465,0.121],"titan":[0.475,0.107],"titania":[0.495,0.115],"triton":[0.685,0.171],"umbriel":[0.37,0.1],"uranus":[0.29,0.14],"vesta":[0.541,0.163]};
const focusImg=(id,z)=>{const src=heroImg(id,{full:1});if(!src)return heroArt(id);const [fx,fy]=FOCUS[id]||[.5,.12],ty=Math.min(fy*z,Math.max(.22,1-z*(1-fy)));return`<img class="fimg" src="${src}" alt="" draggable="false" style="--fx:${fx};--fy:${fy};--ty:${(ty*100).toFixed(1)}%;--z:${z}">`};
// v16: enemy-side numbers are shown ×DK (internal math stays small)
const DK=7919,fmtC=n=>{n=Math.max(0,n);return n>=1e9?(n/1e9).toFixed(2)+'B':n>=1e6?(n/1e6).toFixed(n>=1e8?0:n>=1e7?1:2)+'M':n>=1e4?(n/1e3).toFixed(n>=1e5?0:1)+'K':String(Math.round(n))},dHP=v=>fmtC(Math.round(Math.max(0,v)*DK)),dDmg=a=>Math.max(1,Math.round(a*DK*(.93+Math.random()*.14))).toLocaleString('en-US');window.__dmgFmt=dDmg;
const hit=(s,t,a)=>{a=Math.round(a*(s.dmM||1))+s.str;if(s.weak>0)a=Math.floor(a*.7);a=Math.max(0,Math.round(a*(t.inc??1)));const b=Math.min(t.blk,a);t.blk-=b;t.hp-=a-b;return a-b};
const capId=()=>{const c=P.cap;return c&&CARDS[c]&&P.own[c]?c:(P.deck||[]).find(id=>CARDS[id]&&CARDS[id].role==='atk'&&P.own[id])||null};
const CAPV={atk:[.2,.25,.3,.35,.35],def:[0,.1,.2,.3,.3],sup:[6,8,10,12,12]};
const CK=()=>{const c=capId();if(!c||!CPTK[c]||(typeof S!=='undefined'&&S.isTut)||!UNL().cap)return{};return CPTK[c]};
const capOf=id=>{const c=CARDS[id];if(!c)return null;const v=CAPV[c.role][c.r];return{role:c.role,v}};
const capTxt=id=>{if(CPTK[id])return TX(CPTK[id].t);const k=capOf(id);if(!k)return'';return k.role==='atk'?`${TX('การ์ดจู่โจมชาร์จเร็วขึ้น')} ${Math.round(k.v*100)}%`:k.role==='def'?`${TX('การ์ดปกป้องติด LINK ได้หลังการ์ดทุกแบบ')}${k.v?` · ${TX('โล่')} +${Math.round(k.v*100)}%`:''}`:`${TX('การ์ดสนับสนุนเติมเกจทีม')} +${k.v} ${TX('ทุกครั้งที่เล่น')}`};
const capFx=role=>{const c=capId();if(!c||S.isTut||!UNL().cap)return 0;if(CPTK[c]){const K=CPTK[c];return role==='atk'?K.atkChg||0:role==='def'?(K.defLink?K.blk||1e-9:0):role==='sup'?K.sync||0:0}const k=capOf(c);return k.role===role?k.v||1e-9:0};
const linkReady=(f,id)=>f.lastRole!=null&&(CARDS[id].lk.after===f.lastRole||!!(f.hmax&&CARDS[id].role==='def'&&capFx('def')));
// ----- v13 deck styles: half the deck in one role (3/4 = tier II), otherwise HARMONY -----
const STY={blitz:{n:'BLITZ',i:'⚔️',c:'#ff5a6e',d:TX('โจมตีต่อเนื่องสะสม Momentum +8% ต่อใบ (สูงสุด 5) · เกจ BREAK ขึ้นเร็ว 50% · แต่โดนตีเจ็บขึ้น 15% และโดนตีแล้ว Momentum หาย')},bastion:{n:'BASTION',i:'🛡️',c:'#3db9ff',d:TX('ปัดป้องสำเร็จเก็บ Counter Charge (สูงสุด 3) สวนกลับแรงขึ้นทีละ 50% · ท่าหนักช้าลง 30% · แต่ดาเมจการ์ด -15%')},tactician:{n:'TACTICIAN',i:'✨',c:'#4fe08f',d:TX('การ์ดสนับสนุน +2 วินาทีให้นาฬิกาและเร่งชาร์จเพื่อน · เกจทีมเต็มไว 50% · แต่ดาเมจการ์ด -10%')},harmony:{n:'HARMONY',i:'☯️',c:'#ffd166',d:TX('ทีมสมดุล ดาเมจ +5% และโดนตีเบาลง 5%')}};
const styOf=d=>{const n=d.length||1,c={atk:0,def:0,sup:0};d.forEach(id=>c[CARDS[id].role]++);const [r,v]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(v/n>=.5){const k={atk:'blitz',def:'bastion',sup:'tactician'}[r];return{k,t:v/n>=.75?2:1}}return{k:'harmony',t:1}};
const styChip=(st,full)=>`<span class="chip sty" style="--sc:${STY[st.k].c}" title="${E(STY[st.k].d)}">${STY[st.k].i} ${STY[st.k].n}${st.t>1?' II':''}</span>${full?`<span class="sub stytxt">${E(STY[st.k].d)}${st.t>1?TX(' · ขั้น II แรงขึ้น'):''}</span>`:''}`;
const styM=()=>{const F=S.f;if(!F||!F.sty)return 1;const {k,t}=F.sty;return k==='blitz'?1+(t>1?.1:.08)*(F.mom||0):k==='bastion'?.85:k==='tactician'?.9:1.05};
const incM=()=>{const F=S.f;if(!F)return 1;const k=F.sty&&F.sty.k;return(S.isTut?1:INC)*(1-(CK().guard||0))*(F.od?1.5:1)*(k==='blitz'?1.15:k==='harmony'?.95:1)};
const setSlow=on=>{if(typeof document!=='undefined'&&document.body&&document.body.classList)document.body.classList.toggle('slowmo',on)};
const csOf=id=>{const F=S.f;if(!F)return cardStats(id);F.cs=F.cs||{};return F.cs[id]||(F.cs[id]=cardStats(id))};
function applyCard(f,t,id,r,m=1){const c=CARDS[id],K=f.hmax?CK():{},ca=(f.lv&&f.hmax?1+csOf(id).atk:1)*(1+(K.dmgHi&&f.hp>f.max*.5?K.dmgHi:0))*(1+(K.stunDmg&&t.stun?K.stunDmg:0)),L=linkReady(f,id),e=cardVal(id,f.lv?f.lv(id):1),fm=f.lv?EL.field(c.el):1,em=EL.mul(c.el,t.el);m*=fm;f.en-=c.c;
 if(L)for(const k in c.lk.e)e[k]=(e[k]||0)+c.lk.e[k];f.lastRole=c.role;f.st[c.role]++;f.plays[id]=(f.plays[id]||0)+1;if(L)f.st.link++;let dealt=0,blk=0,heal=0;
 const hl=[];if(e.dmg){const per=Math.round((e.dmg+f.buff)*m*em*ca),cc=f.critC||0,cd=f.critD||1.5;for(let k=0;k<(e.hits||1);k++){const cr=cc>0&&Math.random()<cc,d=hit(f,t,cr?Math.round(per*cd):per);dealt+=d;hl.push([d,cr])}}
 if(e.blk){blk=Math.round(e.blk*m*(f.hmax&&c.role==='def'?1+capFx('def'):1));f.blk+=blk}if(e.bash)dealt+=hit(f,t,f.blk);if(e.weak)t.weak+=e.weak;
 if(e.heal){heal=Math.min(f.max-f.hp,Math.round(e.heal*m*(1+(K.heal||0))));f.hp+=heal}if(e.en)f.en+=e.en;if(e.draw)drawN(f,e.draw,r);if(e.buff)f.buff+=e.buff;return{dealt,blk,heal,link:L,em:e.dmg||e.bash?em:1,fm,hl,crits:hl.filter(x=>x[1]).length}}
const startTurn=(f,r)=>{f.blk=0;f.en=3;f.lastRole=null;f.buff=0;drawN(f,4,r)};
const endTurn=f=>{if(f.weak>0)f.weak--};
function ghostPlan(g,r){const cl=structuredClone({...g,lv:null,blk:0,en:3,lastRole:null,buff:0}),dummy={hp:999,blk:0,weak:0,str:0},plan=[];
 for(let k=0;k<10;k++){const ok=cl.hand.map((id,i)=>[id,i]).filter(([id])=>CARDS[id].c<=cl.en);if(!ok.length)break;let best=null,bs=-9;
  for(const [id,i] of ok){const c=CARDS[id];let s=r()*.3+(c.role==='atk'?g.h.aggr:c.role==='def'?1-g.h.aggr+(g.hp<g.max*.4?.4:0):.45);if(linkReady(cl,id))s+=.3+.6*g.h.linky;if(c.c===0)s+=.2;if(s>bs){bs=s;best=[id,i]}}
  cl.hand.splice(best[1],1);applyCard(cl,dummy,best[0],r);plan.push(best[0])}g.plan=plan;g.intent={dmg:999-dummy.hp,blk:cl.blk}}
const ghostPrep=(g,r)=>{drawN(g,g.hs||4,r);ghostPlan(g,r)};
function ghostExec(g,t,r,log){g.blk=0;g.en=3;g.lastRole=null;g.buff=0;
 for(const id of g.plan){const i=g.hand.indexOf(id);if(i<0||CARDS[id].c>g.en)continue;g.hand.splice(i,1);const o=applyCard(g,t,id,r);g.disc.push(id);if(log)log(`${TX("เอคโค่ใช้")} ${CARDS[id].n}${o.link?' LINK!':''}${o.dealt?` ${TX("โจมตี")} ${o.dealt}`:''}${o.blk?` ${TX("โล่")} ${o.blk}`:''}`);if(t.hp<=0)break}
 g.disc.push(...g.hand);g.hand=[];g.plan=[]}
function enemyAct(e,p,log){e.blk=0;const x=curMv(e);nextMv(e);
 if(x.a){const m=e.charged?2:1;e.charged=false;let dm=0;for(let k=0;k<(x.h||1);k++)dm+=hit(e,p,x.a*m);log(`${e.name} ${TX("โจมตี")} ${dm} ${TX("ดาเมจ")}`)}
 if(x.d){e.blk+=x.d;log(`${e.name} ${TX("สร้างโล่")} ${x.d}`)}if(x.ch){e.charged=true;log(`${e.name} ${TX("ชาร์จพลัง! ท่าหน้าแรง ×2")}`)}}
const scaleMv=(e,x)=>({...x,a:x.a&&Math.round(x.a*(e.ka||1)),d:x.d&&Math.round(x.d*(e.kd||1))});
const curMv=e=>{if(!e.pat)return null;if(e.mvs){if(!e.q||!e.q.length)e.q=pick(Math.random,e.ph2&&e.mvs.p2?e.mvs.p2:e.mvs.ch).map(x=>scaleMv(e,x));return e.q[0]}return e.pat[e.pi%e.pat.length]};
const nextMv=e=>{if(e.mvs)e.q.shift();else e.pi++};
const mvOf=f=>f.mvs?curMv(f).mv:f.pat?(willAttack(f)?'lunge':'guard'):pick(Math.random,ECHOMV[(f.plan&&f.plan[0]&&CARDS[f.plan[0]]&&CARDS[f.plan[0]].role)||'atk']);
const willAttack=e=>e.pat?!!curMv(e).a:e.intent.dmg>0;
function intentOf(e){if(e.stun)return{c:'var(--gold)',h:'FEVER!',t:TX('แตะศัตรูรัวๆ · รับดาเมจ ×1.5')};if(S.f&&S.f.foe===e&&heavyNext(S.f)){const x=curMv(e);return{c:'#ff1a40',h:`⚠ ${x&&x.nm?E(x.nm):TX('ท่าหนัก')}`,t:TX('ท่าหนัก! Slow motion เตรียมฟันสวนตามเส้น')}}if(!e.pat)return{c:'var(--atk)',h:`${ICO.atk} ${e.intent.dmg}${e.intent.blk?` <small>${TX("โล่")} ${e.intent.blk}</small>`:''}`,t:TX('ท่าชุดถัดไป เตรียมโล่หรือปัดสวน')};
 const x=curMv(e),nm=x.nm?`<b>${E(x.nm)}</b> · `:'',mn=x.nm?`<small class="mvn">${E(x.nm)}</small>`:'';if(x.a){let v=x.a*(e.charged?2:1)+e.str;if(e.weak>0)v=Math.floor(v*.7);return{c:'var(--atk)',h:`${ICO.atk} ${v}${x.h>1?'×'+x.h:''}${mn}`,t:nm+TX('จะโจมตี! เตรียมโล่ หรือปัดสวน')}}
 if(x.d)return{c:'var(--def)',h:`${ICO.def} ${x.d}${mn}`,t:nm+TX('จะตั้งโล่ จังหวะบุกปลอดภัย')};return{c:'var(--gold)',h:`${ICO.ch} ${TX("ชาร์จ")}${mn}`,t:nm+TX('ท่าถัดไปแรง ×2! เตรียมโล่')}}
function ghostDeck(r,h,size,boost){const d=['mercury','mercury','sedna','sedna','ceres'];while(d.length<size)d.push(wpick(r,IDS,k=>{const c=CARDS[k];return(c.role==='atk'?.4+h.aggr:c.role==='def'?1.4-h.aggr:.6)*(c.r===3?boost*.35:c.r===2?boost:c.r===1?.7:1)}));return d}
function autoBattle(a,b,r){const A=mkF(a.n,40,a.deck,r),B=mkF(b.n,40,b.deck,r);A.h=a.h;B.h=b.h;
 for(let t=0;t<30;t++){ghostPrep(A,r);ghostExec(A,B,r);endTurn(A);if(B.hp<=0)return true;ghostPrep(B,r);ghostExec(B,A,r);endTurn(B);if(A.hp<=0)return false}return A.hp/A.max>=B.hp/B.max}
// ----- run state -----
let S={screen:'title'};const app=document.getElementById('app');
const blankRun=hp=>({hp,max:hp,deck:[],room:0,path:['fight',null,null,'ghost',null,null,'boss'],opts:{},score:0,parts:[],st:{atk:0,def:0,sup:0,link:0,perf:0},plays:{},sync:0});
const ep=()=>EPS[(S.seed||TODAY)%EPS.length];
const MOODF=['mars','gonggong','orcus','varuna','hornet','reaper','x9','goliath','raven'],BOSSF=['io','ariel'];
const bossArt=()=>S.camp&&S.f&&S.f.opt&&S.f.opt.face&&S.f.type==='boss'&&BOSSF.includes(S.f.opt.face)?S.f.opt.face:null;
const foeArt=foe=>{const b=bossArt();return b?['boss'+b,`art/foes/${b}boss.webp`]:foe.pat?['foe'+foe.m.id,foeSrc(foe.m)]:['echo'+foe.face,heroSrc(foe.face,{tint:1,px:512})]};
const moodMap=()=>{const F=S.f;if(!F)return null;const b=bossArt(),id=b?b+'boss':F.foe.m&&MOODF.includes(F.foe.m.id)?F.foe.m.id:null;if(!id)return null;const o={};['angry','sneer','dazed','lunge'].forEach(k=>o[k]=`art/foes/${id}_${k}.webp`);return o};
// NOVA avatar portrait for her lines; mood = 3rd item of the line (art/nova/<mood>.webp)
const NOVA_MOODS=['friendly','flustered','shocked','happy','panic','confused','scheming','thinking','crying','annoyed','error','worried','glitch','dizzy','thumbsup'];
function capAv(id,m){return`<div class="novaav capav c-${id} m-${m||'ready'}"><img src="${avSrc(id,m||'ready')}" alt="" draggable="false"></div>`}
function novaAv(m){m=NOVA_MOODS.includes(m)?m:'friendly';return`<div class="novaav m-${m}"><img src="art/nova/${m}.webp" alt="NOVA" draggable="false"><i></i></div>`}
function story(lines,then){if(!lines||!lines.length)return then();S.story={lines,i:0,then};S.screen='story';render()}
function newRun(seed,practice){const r=R(seed,1),run=blankRun(50);run.deck=(deckOk(P.deck)?P.deck:DEF_DECK).slice();
 {run.field=null}
 [1,2,4,5].forEach(i=>run.opts[i]=shuffle(R(seed,100+i),['fight','elite','rest','chest']).slice(0,2));S={screen:'map',seed,practice,run,log:[],rift:1};story([CHOICE],()=>{S.screen='map';render()})}
function warmFight(){if(window.__auto||!FX.prewarm||!S.f)return;const ids=[...new Set((S.f.p.deck.length?S.f.p.deck:S.f.p.hand).concat(S.f.p.hand))];FX.prewarm(ids.map(id=>['cut'+id,heroSrc(id,{px:512,nobg:1})]))}
function missionStart(){const F=S.f;if(window.__auto||S.isTut||!F||!['boss','elite','ghost'].includes(F.type)||typeof document==='undefined'||!document.body.appendChild)return;const foe=F.foe,boss=F.type==='boss',d=document.createElement('div');
 d.className='mstart '+(boss?'boss':'');d.innerHTML=`<div class="msband"><small>${boss?'WARNING · BOSS BATTLE':'ELITE BATTLE'}</small><b>MISSION START</b><span>${EL.badge(foe.el)} ${E(foe.name)}${EL.cur?` ${TX("· สนาม")}${ELEM[EL.cur].f} ${ELEM[EL.cur].i}`:''}</span></div>`;document.body.appendChild(d);S.busy=true;SFX.banner();setTimeout(()=>{d.remove();S.busy=false;render()},1700)}
function startFight(){if(S.f)gunReset();if(S.f&&!S.isTut)setTimeout(()=>S.screen==='fight'&&gag('start',.5),2600);if(S.f&&!S.isTut&&!(P.tips&&P.tips.gun)){P.tips=P.tips||{};P.tips.gun=1;saveP();setTimeout(()=>S.screen==='fight'&&bigText(TX('🔫 ใช้การ์ดเพื่อได้กระสุน!'),'gold',TX('แล้วแตะ/กดค้างที่ศัตรูเพื่อยิง · เล็งจุดที่เรืองแสง ดาเมจ ×3')),1600)}if(S.f)S.f.mv=Math.random()<.5?'battle':'rush';initClock();if(S.unlBrk){S.unlBrk=0;setTimeout(()=>bigText(TX('ปลดล็อก BREAK!'),'gold',TX('โจมตีให้เกจ BREAK เต็ม ศัตรูจะมึนและโดนแรงขึ้น')),900)}warmFight();missionStart();S.screen='fight';render();if(!S.isTut)setTimeout(()=>S.screen==='fight'&&bark(deckHero(),pickL(S.f.type==='boss'?BARK.boss:S.f.type==='ghost'?BARK.ghost:BARK.start)),700);Promise.resolve(FX.setFoe(...foeArt(S.f.foe))).then(()=>FX.setMoods(moodMap()));MUS.start(musKind())}
function startTutorial(){EL.cur=null;const r=R(1,1);S={screen:'fight',tut:0,isTut:true,seed:0,practice:true,run:blankRun(40)};S.run.sync=50;
 const p=mkF(TX('คุณ'),40,[],r);p.lv=lvl;p.hand=['mercury','mercury','sedna','ceres'];p.ch=[1,.2,.1,.3];p.hmax=HAND;p.draw=['sedna','mercury','ceres','quaoar','mercury','sedna','mercury','ceres','sedna','mercury','quaoar','mercury'];
 const foe=mkF(TUTFOE.n,TUTFOE.hp,[],r);foe.pat=TUTFOE.pat;foe.pi=0;foe.m=TUTFOE;foe.brk=0;foe.bmax=3;foe.base=7;S.f={p,foe,type:'fight',r,turn:1};S.log=[TX('บทเรียน: เจอหุ่นฝึกซ้อม')];story(TUTSTORY,startFight)}
function enterRoom(type,opt){opt=opt||{};const run=S.run,i=run.room,sc=S.camp?Math.min(8,Math.round(i*.65+(run.pi||0)*2)):i;run.path[i]=type;
 if(type==='rest'){S.screen='rest';return render()}
 if(type==='chest'){S.rew=rewardOpts('chest');S.screen='reward';S.free=true;SFX.rare();return render()}
 const r=R(S.seed,200+i);let foe;
 if(type==='fight'||type==='elite'){const m=pick(r,type==='elite'?ELITES:MOBS),k=1.2+sc*.12;foe=mkF(m.n,Math.round(m.hp*k),[],r);foe.m=m;foe.pat=m.pat.map(x=>({...x,a:x.a&&Math.round(x.a*(1.35+sc*.08)),d:x.d&&Math.round(x.d*k)}));foe.pi=0;if(MOVES[m.id]){foe.mvs=MOVES[m.id];foe.ka=1.35+sc*.08;foe.kd=k;foe.q=[]}}
 else{const boss=type==='boss',g=opt.face?{n:opt.name,h:{aggr:boss?.7:.55,linky:boss?.9:.7}}:boss?{n:TX('แชมป์เมื่อวาน ')+pick(r,GP).n,h:{aggr:.6+r()*.25,linky:.9}}:pick(r,GP);
  foe=mkF(opt.face?g.n:TX('เอคโค่ของ ')+g.n,(boss?80:50)+(S.camp?(run.pi||0)*15+(boss?0:sc*3):0),ghostDeck(r,g.h,boss?11:9,boss?.5:.12+(S.camp?sc*.03:0)),r);foe.h=g.h;foe.hs=boss?4:3;foe.face=opt.face||wpick(r,foe.deck,k=>CARDS[k].r+.2);if(opt.face&&!foe.deck.includes(opt.face))foe.deck[0]=opt.face;ghostPrep(foe,r)}
 foe.el=foe.m?foe.m.el:CARDS[foe.face]&&CARDS[foe.face].el;EL.cur=null;EL.off=!UNL().el;if(!UNL().brk&&type!=='elite')foe.bmax=-1;if(type==='elite'&&S.camp&&!P.camp.seenEl){P.camp.seenEl=1;S.unlBrk=1}foe.brk=0;foe.bmax=foe.bmax===-1?0:{fight:4,elite:5,ghost:5,boss:6}[type];foe.base=FOEBASE[type];foe.hp=foe.max=Math.round(foe.max*HPM*(S.camp?run.em||1:1));if(S.camp)foe.dmM=Math.pow(run.em||1,.8);
 const p=mkF(TX('คุณ'),run.max,run.deck,R(S.seed,500+i));p.hp=run.hp;p.lv=lvl;
 S.f={p,foe,type,r:R(S.seed,600+i),turn:1,opt};S.log=[`${TX("ห้อง")} ${i+1}${TX(": เจอ")} ${foe.name}`];p.hmax=HAND;p.ch=[];p.str=run.atk||0;if(run.sync>50)run.sync=50;drawN(p,HAND,S.f.r);p.ch=p.ch.map((_,k)=>[.55,.4,.25,.15][k]||0);
 if(opt.pre)story(opt.pre,startFight);else if(S.camp||S.rift)startFight();else if(type==='ghost')story(ep().ghost,startFight);else if(type==='boss')story(ep().boss,startFight);else startFight()}

// ----- v13 phase 4: campaign (star map, oxygen, clones) -----
const planetOpen=i=>{const pl=PLANETS[i];return!!pl&&!pl.lock&&(i===0||P.camp.clear.includes(PLANETS[i-1].id))};
function genMap(seed,pi,train){const r=R(seed,31),G=[],bossIds=PLANETS.map(p=>p.boss),pool=IDS.filter(id=>CARDS[id].r<=2&&!bossIds.includes(id)&&!STARTER.includes(id));
 const lost=shuffle(r,pool.filter(id=>!P.own[id])).concat(shuffle(r,pool.filter(id=>P.own[id])));let ci=0,ei=0;const evs=shuffle(r,EVENTS.map((_,i)=>i));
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
const GM=1.15,DIFF=[{n:'Normal',e:1,l:1,c:'#38e07b'},{n:'Hard',e:1.5,l:1.6,c:'#ffb22e'},{n:'Nightmare',e:2.2,l:2.5,c:'#ff3b4f'}];
const difMax=pi=>{const id=PLANETS[pi].id,C=P.camp;return C.hard.includes(id)?2:C.clear.includes(id)?1:0};
const teamHP=deck=>50+Math.min(20,P.camp.frag*2)+P.ship.med*5+[...new Set(deck)].reduce((a,id)=>a+((P.gear[id]||{}).a||0)*2+Math.floor(lvl(id)/5),0);
const recBP=(pi,d)=>Math.round(9000*GM*Math.pow(1.4,pi)*DIFF[d].e/100)*100;
const SHIP={o2:['ถังออกซิเจน','O₂ สูงสุด +10 ต่อระดับ','🫧'],med:['ห้องพยาบาล','HP เริ่มต้น +5 ต่อระดับ','✚'],trn:['ห้องฝึก','EXP +10% ต่อระดับ','📈'],slv:['เครื่องเก็บซาก','เศษซากยาน +10% ต่อระดับ','⚙']},SHIPMAX=5,SHIPC=[80,160,300,500,800];
const gearCost=n=>({scrap:Math.round(15*Math.pow(n+1,1.6)),cry:n>=4?n-3:0});const GEARMAX=10;
const canPay=c=>P.mat.scrap>=c.scrap&&P.mat.cry>=(c.cry||0);const pay=c=>{P.mat.scrap-=c.scrap;P.mat.cry-=c.cry||0};
function gearUp(id,k){const g=P.gear[id]||(P.gear[id]={a:0,c:0}),n=g[k]||0;if(n>=GEARMAX)return SFX.deny();const c=gearCost(n);if(!canPay(c)){SFX.deny();S.msg=TX('วัตถุดิบไม่พอ');render();return hw('deny')}pay(c);g[k]=n+1;S.msg=null;saveP();SFX.lvup();render();hw('up')}
function shipUp(k){const n=P.ship[k]||0;if(n>=SHIPMAX)return SFX.deny();const c={scrap:SHIPC[n]};if(!canPay(c)){SFX.deny();S.msg=TX('วัตถุดิบไม่พอ');render();return hw('deny')}pay(c);P.ship[k]=n+1;S.msg=null;saveP();SFX.lvup();render();hw('up')}
const hw=k=>{if(window.HEWIE)setTimeout(()=>HEWIE.react(k),0)};
const matChips=()=>`<span class="chip gold">⚙ ${TX("เศษซากยาน")} ${P.mat.scrap.toLocaleString()}</span><span class="chip cry">💠 ${TX("ผลึกพลังงาน")} ${P.mat.cry}</span>`;
function campStart(pi,o){o=o||{};const C=P.camp,pl=PLANETS[pi],dif=Math.min(o.dif||0,difMax(pi)),train=o.train&&C.clear.includes(pl.id)?o.train:null;if(!planetOpen(pi))return SFX.deny();EL.cur=null;
 const seed=Math.floor(Math.random()*1e8),deck=(deckOk(P.deck)?P.deck:DEF_DECK).slice(),run=blankRun(teamHP(deck));
 run.deck=deck;run.path=Array(10).fill(null);run.field=null;run.pi=pi;run.dif=dif;run.train=train;run.em=GM*Math.pow(1.4,pi)*DIFF[dif].e;run.o2max=100+10*P.ship.o2;run.o2=run.o2max;run.G=genMap(seed,pi,train);run.at=null;run.trail=[];run.loot={scrap:0,cry:0};run.xp0={};deck.forEach(id=>run.xp0[id]=P.xp[id]||0);
 S={screen:'cmap',seed,practice:false,camp:{pi},run,log:[]};const first=!C.seen[pl.id];C.seen[pl.id]=1;saveP();if(train){S.screen='cmap';return render()}story(first||window.__auto?pl.intro:pl.intro.slice(0,1),()=>{S.screen='cmap';render()})}
const canGo=(k,j)=>{const run=S.run,a=run.at;if(!run.G[k]||!run.G[k][j])return false;return a?k===a[0]+1&&run.G[a[0]][a[1]].nx.includes(j):k===0};
function enterNode(k,j){const run=S.run,pl=PLANETS[run.pi];if(!canGo(k,j)){SFX.deny();return}const n=run.G[k][j];run.at=[k,j];run.trail.push([k,j]);run.room=k;S.msg=null;S.rescued=null;S.armDrop=null;
 if(run.o2>=10)run.o2-=10;else{run.o2=0;run.hp-=5;S.msg=TX('ออกซิเจนหมด! HP -5 ทุกก้าว');if(run.hp<=0){run.hp=0;S.done=false;return campFinish(false)}}
 if(n.t==='fight')enterRoom('fight');else if(n.t==='elite')enterRoom('elite');else if(n.t==='gate')enterRoom('fight',{lim:35,gate:1});
 else if(n.t==='crew')enterRoom('ghost',{face:n.face,name:TX('ลูกเรือถูกควบคุม · ')+CARDS[n.face].n,crew:1});
 else if(n.t==='boss')enterRoom('boss',{face:pl.boss,name:TX(pl.bn),pre:pl.pre});
 else if(n.t==='rest'){run.o2=Math.min(run.o2max||100,run.o2+15);enterRoom('rest')}
 else if(n.t==='event'){const ev=EVENTS[n.ev];story(ev.l.concat([ev.c]),()=>{S.screen='cmap';render()})}}
function campWin(type){const run=S.run,F=S.f,o=F.opt||{},D=DIFF[run.dif||0],tm=run.train==='mat'?2:1,xm=run.train==='xp'?2:1;
 const sc=Math.round({fight:15,elite:30,ghost:25,boss:70}[type]*D.l*(1+.1*P.ship.slv)*tm),cr=Math.round(({elite:1,ghost:1,boss:3}[type]||0)*D.l*tm),xp=Math.round({fight:8,elite:14,ghost:14,boss:30}[type]*D.l*(1+.1*P.ship.trn)*xm);
 P.mat.scrap+=sc;P.mat.cry+=cr;run.loot.scrap+=sc;run.loot.cry+=cr;[...new Set(run.deck)].forEach(id=>{if(P.own[id])P.xp[id]=(P.xp[id]||0)+xp});S.loot={sc,cr,xp};if(isFinite(F.lim)){const g=Math.ceil(Math.max(0,F.lim-F.time)/6);if(g){run.o2=Math.min(run.o2max||100,run.o2+g);S.log.push(`O₂ +${g}`)}}
 if(o.gate&&!F.od)run.o2=Math.min(run.o2max||100,run.o2+20);S.gateOk=o.gate?!F.od:null;
 if(o.crew){P.own[o.face]=(P.own[o.face]||0)+1;P.camp.crew++;S.rescued=o.face}
 saveP()}
function campFinish(alive){const run=S.run,C=P.camp,pl=PLANETS[run.pi];if(S.done)return;S.done=true;EL.cur=null;
 S.growth=[...new Set(run.deck)].filter(id=>P.own[id]).map(id=>{const x0=run.xp0[id]||0;P.xp[id]=(P.xp[id]||0)+(run.plays[id]||0)+(alive?20:0);const cur=P.xp[id];P.xp[id]=x0;const before=lvl(id);P.xp[id]=cur;return{id,gain:cur-x0,before,after:lvl(id)}});
 let lines;if(run.train)lines=[];else if(alive){const d=run.dif||0;S.firstClear=!C.clear.includes(pl.id);if(S.firstClear){if(!C.clear.length)S.unlMain=1;C.clear.push(pl.id);P.own[pl.boss]=(P.own[pl.boss]||0)+1;const cq=CPT_IDS.find(k=>CARDS[k].pl===pl.id);if(cq&&!P.own[cq]){P.own[cq]=1;S.newCap=cq}else S.newCap=null}if(d>=1&&!C.hard.includes(pl.id))C.hard.push(pl.id);if(d>=2&&!C.night.includes(pl.id))C.night.push(pl.id);lines=S.firstClear?pl.win:[]}else{C.clone++;C.frag++;lines=DEATH.concat(C.clone>=40?DEATH2:[])}
 P.runs=(P.runs||0)+1;saveP();S.alive=alive;story(lines,()=>{S.screen='cend';if(S.growth.some(g=>g.after>g.before))setTimeout(SFX.lvup,300);render()})}
const cRep=t=>String(t).replace(/\{n\}/g,P.camp.clone).replace(/\{d\}/g,P.camp.clone-1).replace(/\{x\}/g,P.camp.clone+1).replace(/\{p\}/g,Math.max(1,P.camp.clone-1-((S.seed||7)%9)));
const NICO={fight:['⚔','ต่อสู้'],elite:['☠','หัวหน้า'],event:['✉','เหตุการณ์'],rest:['✚','จุดพัก'],crew:['★','ลูกเรือ'],gate:['⏱','ประตูเวลา'],boss:['⬢','บอส']};
const campHead=()=>{const run=S.run,pl=PLANETS[run.pi],ec=ELEM[pl.el];return`<section class="chead" style="--ec:${ec.c}"><div class="row"><b class="cpl">${ec.i} ${E(TX(pl.n))}</b><span class="sub">${E(TX(pl.sub))}</span><span class="sp"></span><span class="chip">${TX("หมายเลข")} ${P.camp.clone}</span></div>
 <div class="cstats"><span class="o2 ${run.o2<20?'low':''}">O₂ <b>${run.o2}</b></span><div class="o2bar"><i style="width:${run.o2/(run.o2max||100)*100}%"></i></div><span>HP <b>${run.hp}/${run.max}</b></span><span>SYNC <b>${run.sync}%</b></span><span>${TX("ชั้น")} <b>${run.at?run.at[0]+1:0}/${run.G.length}</b></span><span class="chip" style="--dc:${DIFF[run.dif||0].c}">${run.train?TX(run.train==='xp'?'เขตฝึก EXP':'เขตฝึกวัตถุดิบ'):DIFF[run.dif||0].n}</span></div></section>`};
const capJoin=id=>`<div class="rescue capj" style="--rc:${RAR[4][1]}">${heroArt(id)}<div><b>👑 ${TX('กัปตันเข้าร่วมทีม!')}</b> ${E(CARDS[id].n)} <span class="chip gold">CPT</span><div class="sub">${E(TX(CPTK[id].t))}</div><div class="sub">"${E(TX(CARDS[id].q))}"</div></div></div>`;
const rescueBox=id=>`<div class="rescue">${heroArt(id)}<div><b>${TX("ช่วยลูกเรือสำเร็จ!")}</b> ${E(CARDS[id].n)} ${P.own[id]>1?`<span class="chip gold">★ ${TX("ดาวเพิ่ม")}</span>`:`<span class="chip gold">${TX("เข้าร่วมทีมถาวร")}</span>`}<div class="sub">"${E(TX(RESCUE[hsh(id)%RESCUE.length]))}"</div></div></div>`;
const addScore=(l,v)=>{S.run.score+=v;S.run.parts.push([l,v])};
function nextRoom(){const run=S.run;run.room++;S.free=false;if(S.camp&&run.train&&run.at&&run.at[0]===run.G.length-1)return campFinish(true);S.screen=S.camp?'cmap':'map';render()}
const tutStep=()=>S.tut!=null?TUT[S.tut]:null;
const addSync=v=>{const F=S.f;if(F&&F.sty&&F.sty.k==='tactician'&&S.screen==='fight')v*=F.sty.t>1?1.7:1.5;S.run.sync=Math.min(100,S.run.sync+Math.round(v))};
function addBreak(v){const f=S.f.foe;if(f.stun||f.hp<=0||!f.bmax)return;f.brk=Math.min(f.bmax,f.brk+v*(S.f.sty&&S.f.sty.k==='blitz'?1.5:1));if(f.brk>=f.bmax){f.brk=0;f.stun=1;f.stunT=STUN;FX.mood('dazed',STUN*1000);gag('fever');f.inc=1.5;S.f.taps=0;S.f.fmax=0;S.log.push(TX('<b>BREAK! FEVER!</b> แตะศัตรูรัวๆ · การ์ดชาร์จเร็ว 2 เท่า'));FX.breakFx();SFX.brk();bigText('FEVER!','gold',S.isTut?TX('แตะศัตรูรัวๆ!'):TX('กดค้างยิงจุดอ่อนกลางตัว!'));if(!S.isTut&&S.f.p)bark(deckHero(),pickL(BARK.brk))}}
// #9 + #5: the played card flies off with a USED stamp: attack cards to the enemy, shield/heal cards down into OUR HP bar, which then glows
function cardFly(c,o){try{if(window.__auto||!document.body||!document.body.animate)return;const card=document.querySelector('#app .hand .card.go');const tgt=c.role==='atk'?document.getElementById('slot'):document.querySelector('#app .php');if(!card||!tgt)return;
 const a=card.getBoundingClientRect(),b=tgt.getBoundingClientRect(),g=card.cloneNode(true);card.style.visibility='hidden';g.classList.add('cfly');g.classList.remove('go');g.removeAttribute('data-a');g.disabled=true;
 Object.assign(g.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',margin:0,zIndex:80,pointerEvents:'none'});
 const stp=document.createElement('b');stp.className='cstamp';stp.textContent=TX('ใช้แล้ว!');g.appendChild(stp);document.body.appendChild(g);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=(c.role==='atk'?b.top+b.height*.45:b.top+b.height/2)-(a.top+a.height/2);
 g.animate([{transform:'translate(0,0) scale(1)',filter:'brightness(1)',opacity:1},{transform:'translate(0,-34px) scale(1.18)',filter:'brightness(1.6)',opacity:1,offset:.35},{transform:`translate(${dx}px,${dy}px) scale(.2) rotate(${c.role==='atk'?14:-10}deg)`,filter:'brightness(3)',opacity:.1}],{duration:700,easing:'cubic-bezier(.55,0,.7,.2)'}).onfinish=()=>{g.remove();if(c.role!=='atk')meHit(c.role,o)}}catch(e){}}
function meHit(role,o){const el=document.querySelector('#app .php');if(!el)return;const r=el.getBoundingClientRect(),def=role==='def',col=def?'#3db9ff':(o.heal?'#4fe08f':'#ffd166');
 const ov=document.createElement('div');ov.className='mefx '+(def?'def':'sup');Object.assign(ov.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px','--mc':col});
 ov.innerHTML=`<i class="mering"></i><b class="metx">${def?`🛡 +${o.blk||0} ${TX('โล่ทีมเรา!')}`:o.heal?`✚ +${o.heal} HP ${TX('ทีมเรา!')}`:o.aux==='buff'?TX('⬆ ทีมเราแรงขึ้น!'):TX('✦ ทีมเราได้บัฟ!')}</b>`+Array.from({length:10},(_,k)=>`<i class="mep" style="--x:${Math.random()*100}%;--d:${k*45}ms">${def?'◆':'✚'}</i>`).join('');
 document.body.appendChild(ov);setTimeout(()=>ov.remove(),1300)}
async function playCard(idx){const F=S.f,{p,foe,r}=F,id=p.hand[idx],ts=tutStep();if(!id)return;const c=CARDS[id];if(1){const add=(CAMMO[c.role]||2)+(CK().ammo||0),m0=GUN.ammo;GUN.ammo=Math.min(gunMag(),GUN.ammo+add);if(!window.__auto&&GUN.ammo>m0)setTimeout(()=>S.f===F&&FX.bigNum(`+${GUN.ammo-m0} AMMO`,'gold'),120)}if(c.role==='atk'&&!S.isTut){const was=F.exp>0;F.exp=3.5;if(!was&&!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum('EXPOSED ×2.5','gold'),550)}
 if(ts&&ts.need!=='free'&&ts.need!==id){SFX.deny();return}if((p.ch[idx]||0)<1){SFX.deny();return}
 S.busy=true;S.playing=idx;render();if(c.r>=1&&!window.__auto){SFX.banner();await FX.skillBanner('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,c.sk,ROLE[c.role].h)}
 const [qk,qo]=cardQTE(c);if(S.isTut&&qk==='slash')qo.dir='dr';const res=await doQTE(qk,{...qo,label:`${c.sk}!`,color:ROLE[c.role].h}),m=QM[res];if(res==='perfect')p.st.perf++;
 if(c.role==='atk')p.lastHero=id;p.hand.splice(idx,1);p.ch.splice(idx,1);const cs=csOf(id);p.critC=CRIT.base+(res==='perfect'?CRIT.perfect:0)+cs.crc;p.critD=CRIT.dmg+cs.crd;const o=applyCard(p,foe,id,r,m*styM());p.critC=0;if(c.role==='atk')F.mom=Math.min(5,(F.mom||0)+1);if(c.role==='sup'&&F.sty&&F.sty.k==='tactician'){const tb=F.sty.t>1?3:2;F.lim+=tb;p.ch=p.ch.map(v=>Math.min(1,v+.15));S.log.push(`TACTICIAN +${tb} ${TX("วิ")}`)}p.disc.push(id);
 if(c.role==='sup'&&capFx('sup'))addSync(capFx('sup'));if(o.link){F.chain=(F.chain||0)+1;addSync(Math.round((10+8*(F.chain-1))*(1+cs.lnk)));dprog('link')}else F.chain=0;
 const boost=((c.e.en||0)+(o.link&&c.lk.e.en||0))*.35;if(boost)p.ch=p.ch.map(v=>Math.min(1,v+boost));
 if(foe.hp>0&&res==='perfect')addBreak((c.role==='atk'?(o.link?2:1)+(CK().brk||0):o.link?1:0));
 S.log.push(`<b>${c.n}</b>${res==='perfect'?' PERFECT':''}${o.link?` LINK ×${F.chain}!`:''}${o.dealt?` ${TX("โจมตี")} ${o.dealt}`:''}${o.blk?` ${TX("โล่")} ${o.blk}`:''}${o.heal?` ${TX("ฟื้น")} ${o.heal}`:''}${boost?TX(' เร่งชาร์จทีม'):''}${c.e.buff?TX(' ทีมแรงขึ้น'):''}`);
 cardFly(c,o);const hits=(c.e.hits||1)+(o.link&&c.lk.e.hits?c.lk.e.hits:0);FX.roleFx(c.role,{dealt:o.dealt,blk:o.blk,heal:o.heal,hits,list:o.hl,adv:o.em>1,perfect:res==='perfect',aux:c.e.buff?'buff':c.e.en?'en':c.e.draw?'draw':null});
 if(c.role==='atk'){SFX.swish();o.hl.forEach((h,i)=>setTimeout(h[1]?SFX.crit:i===o.hl.length-1&&res==='perfect'?SFX.impact:SFX.big,110+i*110))}if(o.crits)S.log.push(`CRITICAL ×${o.crits}!`);else if(c.role==='def'){SFX.shield();if(o.dealt)setTimeout(SFX.big,300)}else{SFX.magic();if(o.heal)SFX.heal()}
 if(o.link){setTimeout(SFX.link,90);S.linkPop=F.chain}if(o.em>1){S.elPop=EL.adv(c.el,foe.el);S.log.push(`${ELEM[c.el].i} ${TX("ธาตุชนะทาง! ดาเมจ")} ${S.elPop}`)}if(res==='perfect'&&Math.random()<.35)bark(id,c.q);
 F.idle=0;F.refill=Math.max(F.refill,.45);if(ts)tutAdvance();S.busy=false;S.playing=null;barkCheck();check()||render()}
async function syncStrike(){const F=S.f,{p,foe}=F;if(S.run.sync<100||S.busy)return;{const t=tutStep();if(t&&t.need!=='sync'){SFX.deny();return}if(t)tutAdvance()}S.busy=true;render();const id=(UNL().cap&&capId())||p.lastHero||p.hand.find(k=>CARDS[k].role==='atk')||'mercury',c=CARDS[id];SFX.sync();
 await FX.cutIn('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,'ULTIMATE!');bark(id,c.q);
 const res=await doQTE('slash',{dir:'dr',any:1,label:TX('ปลดพลัง! ปัดทิศไหนก็ได้'),color:'#ffd166'});
 FX.ultimate&&FX.ultimate();SFX.finish();bigText('ULTIMATE!','gold',c.sk);let tot=0;const em=EL.mul(c.el,foe.el)*EL.field(c.el)*(csOf(id).s5?1.1:1)*(1+csOf(id).atk),pct=(F.type==='boss'?.28:F.type==='fight'?.5:.4)*(1+.006*(lvl(id)-1)),per=Math.max(1,Math.round(foe.max*pct*QM[res]*em/5.5));if(em>1)S.elPop=EL.adv(c.el,foe.el)||'+10%';
 for(let k=0;k<5;k++){await sleep(k?120:380);const last=k===4,d=hit(p,foe,last?Math.round(per*CRIT.dmg):per);tot+=d;FX.hitFoe(d,'p','atk',{crit:last,dx:last?0:(k-1.5)*40});(last?SFX.crit:SFX.big)();hpUI();if(foe.hp<=0)break}
 if(foe.hp>0)addBreak(Math.ceil((foe.bmax||0)/2));S.run.sync=0;F.chain=0;S.log.push(`<b>ULTIMATE</b> ${TX("ของ")}${c.n} ${TX("รวม")} ${tot} ${TX("ดาเมจ!")}`);F.idle=0;S.busy=false;barkCheck();check()||render()}
const hpUI=()=>{const F=S.f,fi=document.querySelector&&document.querySelector('#app .foeinfo');if(!F||!fi)return;const i=fi.querySelector('.ehp'),n=fi.querySelector('.hpn');if(i)i.outerHTML=ehp(F.foe,F.type);ehpLag();if(n)n.textContent=dHP(F.foe.hp)+' / '+dHP(F.foe.max)};
function bigText(t,cls,sub){if(window.__auto||typeof document==='undefined'||!document.body.appendChild)return;const d=document.createElement('div');d.className='bfx '+cls;d.innerHTML=`<i class="bsl"></i><b>${t}</b>${sub?`<small>${E(sub)}</small>`:''}`;document.body.appendChild(d);setTimeout(()=>d.remove(),1200);
 if(cls!=='blue'){const a=document.getElementById('app');if(a&&a.classList){a.classList.remove('shk');void a.offsetWidth;a.classList.add('shk')}}}
function bark(id,txt,mood){if(window.__auto||!id||!(CARDS[id]||AVM[id])||typeof document==='undefined')return;const el=document.getElementById('bark');if(!el||!el.classList)return;const av=mood&&avSrc(id,mood);el.innerHTML=`<i class="bav ${av?'avm':''}">${av?`<img class="artimg" src="${av}" alt="" draggable="false">`:heroArt(id)}</i><div class="bb"><b>${id==='c37'?TX('หมายเลข 37'):CARDS[id].n}</b><span>${E(TX(txt))}</span></div>`;const fm=document.querySelector('.stage .hpm,.hpm');if(fm&&fm.getBoundingClientRect){const r=fm.getBoundingClientRect();el.style.top=Math.max(8,Math.round(r.bottom+6))+'px'}el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(bark.t);bark.t=setTimeout(()=>el.classList.remove('on'),2800)}
// v21 comedy barks with expression avatars: No.37 or the active captain heroine, picked by event, throttled
function gag(ev,ch){const F=S.f;if(!F||S.isTut||window.__auto)return;const now=Date.now();if(ev!=='low'&&ev!=='win'&&now-(gag.t||0)<7000)return;if(Math.random()>(ch??1))return;const c=capId(),cap=c&&AVM[c]&&c!=='c37'?c:null,who=cap&&Math.random()<.6?cap:'c37',L=GAG[who==='c37'?'c37':'cap'][ev];if(!L)return;gag.t=now;const [m,t]=pickL(L);setTimeout(()=>bark(who,t,m),ev==='win'?300:0)}
const deckHero=()=>{if(!S.f||!S.f.p)return 'mercury';const d=S.f.p.deck.filter((v,i,a)=>a.indexOf(v)===i);return d[Math.floor(Math.random()*d.length)]};
const pickL=a=>a[Math.floor(Math.random()*a.length)];
function barkCheck(){const F=S.f;if(!F||S.isTut)return;const {p,foe}=F;if(!F.bh&&foe.hp>0&&foe.hp<foe.max*.5){F.bh=1;bark(deckHero(),pickL(BARK.half))}else if(!F.bl&&p.hp>0&&p.hp<p.max*.3){F.bl=1;if(Math.random()<.6)gag('low');else bark(deckHero(),pickL(BARK.low))}}
// ----- real-time clock: energy refills, enemy acts when its bar fills -----
const heavyNext=F=>{const f=F.foe;if(S.isTut||f.stun||!willAttack(f))return false;if(f.charged)return true;if(f.mvs)return!!curMv(f).hv;const ev=F.type==='boss'&&f.hp<f.max*.5?2:3;return((F.atkN||0)%ev)===ev-1};
const tGrade=()=>{const F=S.f;if(!F||!isFinite(F.lim))return['',0];if(F.od)return['C',0];const q=(F.lim-F.time)/F.lim;return q>.5?['S',150]:q>.25?['A',75]:['B',25]};
const nextT=foe=>{const b=foe.base||6;if(foe.pat){const x=curMv(foe);return x.a?b:x.d?b*.75:b*.65}return b};
function initClock(){const F=S.f;if(!F||F.clock)return;F.clock=1;F.time=0;F.rage=55;F.sty=null;F.lim=S.isTut?Infinity:F.opt&&F.opt.lim||TLIM[F.type]||60;F.mom=0;F.cc=0;F.atkN=0;F.od=0;F.idle=0;F.refill=0;F.foeLock=0;F.foe.t=0;F.foe.T=nextT(F.foe)}
function tick(dt){const F=S.f;if(!F||S.screen!=='fight'||S.busy||S.paused||S.done||S.help||!F.clock)return;const {p,foe}=F;if(p.hp<=0||foe.hp<=0)return;
 const ts=tutStep(),frz=ts&&ts.freeze;F.idle+=dt;if(ts&&ts.need==='shoot'&&GUN.ammo<=0){tutAdvance();F.dirty=1}if(ts&&ts.need==='fever'&&!foe.stun){tutAdvance();F.dirty=1}if(S.isTut&&S.tut!=null&&foe.hp<5)foe.hp=5;
 const sp=(P.assist?1.25:1)*(foe.stun?2:1);for(let k=0;k<p.hand.length;k++){const v=p.ch[k]||0;if(v<1){const nv=Math.min(1,v+dt*sp*(CARDS[p.hand[k]].role==='atk'?1+capFx('atk'):1)*(1+(CK().allChg||0))/(CHG[CARDS[p.hand[k]].r]*(1-csOf(p.hand[k]).chg)));p.ch[k]=nv;if(nv>=1)tone(880+k*90,.07,'sine',.05)}}
 if(p.hand.length<HAND){F.refill-=dt;if(F.refill<=0){drawN(p,1,F.r);F.refill=.4;F.dirty=1}}
 if(!frz){F.time+=dt;
  if(foe.stun){foe.stunT-=dt;if(foe.stunT<=0){foe.stun=0;foe.inc=1;foe.t=0;foe.T=nextT(foe);FX.setStun(false);F.dirty=1}}
  else{foe.t+=dt;if(foe.t>=foe.T){foe.t=0;foeAction();return}}
  if(!F.od&&F.time>=F.lim){F.od=1;foe.base*=.55;foe.T=Math.min(foe.T,nextT(foe));S.log.push(`<b>OVERDRIVE!</b> ${TX("หมดเวลา")} ${E(foe.name)} ${TX("คลั่ง ตีแรง ×1.5 และถี่ขึ้น")}`);bigText('OVERDRIVE!','red',TX('หมดเวลา! ศัตรูคลั่ง'));F.dirty=1}
  if(window.__auto&&!S.isTut){const m=window.__auto==='miss'?.5:1;F.gat=(F.gat||0)+dt*.9;while(F.gat>=1){F.gat--;const w=!foe.stun&&Math.random()<.25;foe.hp-=gunBase(F)*(foe.stun?2:w?3:1)*m*(foe.inc||1);if(w)for(let k=0;k<p.hand.length;k++)p.ch[k]=Math.min(1,(p.ch[k]||0)+.05)}if(foe.hp<=0){foe.hp=0;check()||render();return}}
  if(foe.stun&&window.__auto){F.at=(F.at||0)+dt*6;while(F.at>=1&&foe.hp>0&&S.screen==='fight'){F.at--;feverTap()}if(foe.hp<=0||S.screen!=='fight')return}}
 if(F.dirty){F.dirty=0;render()}else tickUI()}
// ===== v16 commander gun: hold to fire, weak points, core interrupt, overcharge =====
const GUN={hold:false,pid:null,x:0,y:0,acc:0,ammo:10,rl:0,idle:0,n:0,touch:false,t:0};
const GUNUP={pw:[()=>TX('ความแรง'),lv=>TX('ดาเมจกระสุน +18% ต่อเลเวล')+` (+${lv*18}%)`,10],mg:[()=>TX('แม็กกาซีน'),lv=>TX('เก็บกระสุนได้มากขึ้น +2 ต่อเลเวล')+` (${8+2*lv})`,5],
 sp:[()=>TX('กระสุนพิเศษ'),lv=>[TX('ถัดไป: กระสุนเจาะเกราะ ยิงจุดอ่อนเติม BREAK มากขึ้น'),TX('มี: เจาะเกราะ · ถัดไป: กระสุนพลาสมา ดาเมจ +30%'),TX('มี: เจาะเกราะ + พลาสมา · ถัดไป: กระสุนระเบิด ทุกนัดที่ 6 แรง ×3'),TX('มีครบ: เจาะเกราะ + พลาสมา + ระเบิด')][lv],3]};
const gunCost=k=>{const lv=gunP()[k];if(lv>=GUNUP[k][2])return null;return k==='pw'?Math.round(30*Math.pow(lv+1,1.45)):k==='mg'?50*(lv+1):[120,260,450][lv]};
const gunP=()=>P.gun||(P.gun={pw:0,mg:0,sp:0}),gunMag=()=>8+2*gunP().mg,CAMMO={atk:3,def:2,sup:2},gunLv=()=>{const g=gunP();return Math.min(4,(g.pw+g.mg*1.4+g.sp*2.2)/4)},gunTot=()=>{const g=gunP();return 1+g.pw+g.mg+g.sp};
const gunTF=F=>({fight:1,elite:.8,ghost:.8,boss:.6}[F.type]||1),gunBase=F=>F.foe.max*.0009*gunTF(F)*(F.exp>0?2.5:1)*(1+.18*gunP().pw)*(gunP().sp>=2?1.3:1)*(1+(CK().gun||0));
const gunOK=()=>{const F=S.f;if(!F||S.screen!=='fight'||(S.isTut&&!['shoot','fever',undefined].includes((tutStep()||{}).need)&&S.tut!=null)||S.paused||S.done||S.help||qteOn||!F.clock||F.p.hp<=0||F.foe.hp<=0)return false;return !S.busy||!!F.core};
const gunPos=ev=>{GUN.x=ev.clientX;GUN.y=ev.clientY-(GUN.touch?46:0)};
function gunDown(ev){GUN.hold=true;GUN.pid=ev.pointerId;GUN.touch=ev.pointerType==='touch';gunPos(ev);GUN.acc=1;if(ev.cancelable)ev.preventDefault()}
function hintAmmo(){gag('dry');if(!(P.tips&&P.tips.am)){P.tips=P.tips||{};P.tips.am=1;saveP()}bigText(TX('กระสุนหมด!'),'blue',TX('ใช้การ์ด 1 ใบ = ได้กระสุน (โจมตี 3 · อื่นๆ 2)'))}
function gunUp(){if(!GUN.hold)return;GUN.hold=false;GUN.pid=null;FX.aim(0,0,false)}
function gunReset(){GUN.ammo=0;GUN.rl=0;GUN.acc=0;GUN.cd=0;GUN.idle=0;gunUp();const F=S.f;if(F){const h=hsh(String(F.foe.name||'x'));F.spot={nx:((h%7)-3)*.035,ny:-.2+((h>>>3)%5)*.05};F.wp=null;F.wpPh=-.6;F.oc=0;F.core=null;F.wpK=''}FX.wp(false);ammoUI(GUN.ammo,gunMag(),0,false)}
const rnx=()=>(Math.random()-.5)*.5,rny=()=>-.3+Math.random()*.55;
function gunStep(dt){const F=S.f;if(!F||S.screen!=='fight'){if(GUN.hold)gunUp();return}const foe=F.foe,mag=gunMag();
 if(!gunOK()){FX.aim(0,0,false);if(S.isTut)ammoUI(foe.stun?mag:GUN.ammo,mag,0,!!foe.stun);if(F.wpK&&(S.done||foe.hp<=0)){F.wpK='';FX.wp(false)}return}
 if(F.oc>0)F.oc-=dt;if(F.exp>0)F.exp-=dt;
 const sp=F.spot||{nx:0,ny:-.1};F.wpPh=(F.wpPh||0)+dt;if(F.wpPh>2.6)F.wpPh-=2.6;F.wp=F.exp>0||(F.wpPh>=0&&F.wpPh<1.1);
 const want=F.core?['core',sp.nx,sp.ny]:foe.stun?['fever',sp.nx,sp.ny]:F.wp?['weak',sp.nx,sp.ny]:null,key=want?want.join():'';if(key!==F.wpK){F.wpK=key;want?FX.wp(true,want[1],want[2],want[0]):FX.wp(false)}
 const free=foe.stun||F.oc>0;
 GUN.cd=Math.max(-.01,(GUN.cd||0)-dt);GUN.rl=0;
 if(GUN.hold){GUN.idle=0;const sl=document.getElementById('slot');if(sl){const r=sl.getBoundingClientRect();FX.aim(GUN.x-r.left,GUN.y-r.top,true)}
  if(GUN.cd<=0&&S.f===F&&foe.hp>0){if(!free&&GUN.ammo<=0){GUN.cd=.6;tone(260,.05,'square',.04);if(!GUN.dry||Date.now()-GUN.dry>2500){GUN.dry=Date.now();const sl=document.getElementById('slot');if(sl){const r=sl.getBoundingClientRect();FX.gunNum(GUN.x-r.left,GUN.y-r.top,'NO AMMO','core')}hintAmmo()}}else{gunShot();GUN.cd=free?.26:.45;if(!free)GUN.ammo--}}}
 ammoUI(free?mag:GUN.ammo,mag,0,free)}
function gunShot(){const F=S.f,{p,foe}=F,sl=document.getElementById('slot');if(!sl)return;const r=sl.getBoundingClientRect(),px=GUN.x-r.left,py=GUN.y-r.top,g=gunP(),oc=F.oc>0;
 const res=FX.shoot(px,py,gunLv(),oc);GUN.n++;if(!smp('pew',res==='weak'||res==='core'?.5:.32,res==='weak'||res==='core'?1.12:1))tone(res==='weak'||res==='core'?1500:res==='body'?880:520,.035,res?'square':'triangle',res==='body'?.025:.04);if(!res)return;
 let a=gunBase(F),kind=res;if(res!=='body'||oc){a*=3;if(res==='body')kind='oc'}else if(foe.stun)a*=2;if(F.exp>0&&kind==='body')kind='oc';
 if(g.sp>=3&&GUN.n%6===0){a*=3;kind=kind==='body'?'oc':kind;FX.flash('#ffd166',.08)}a*=foe.inc||1;
 const st0=foe.stun,b0=Math.floor(foe.brk||0);foe.hp-=a;F.gunD=(F.gunD||0)+a;
 if(res==='weak'){addSync(.5+(CK().wsync||0));addBreak(g.sp>=1?.35:.25);for(let k=0;k<p.hand.length;k++)p.ch[k]=Math.min(1,(p.ch[k]||0)+.05)}else if(res==='core'&&F.core){F.core.h++;addBreak(.15)}
 if(foe.stun&&st0)feverTap(true);
 FX.gunNum(px,py,dDmg(a),kind);if(res==='core'&&F.core)FX.gunNum(px,py-30,`${F.core.h}/${F.core.need}`,'core');
 if(foe.hp<=0){foe.hp=0;gunUp();if(!S.busy)check()||render();return}hpUI();if((!st0&&foe.stun)||Math.floor(foe.brk||0)!==b0){if(S.busy)brkUI();else F.dirty=1}}
function brkUI(){const F=S.f,b=document.querySelector&&document.querySelector('#app .foeinfo .brk');if(!F||!b)return;const foe=F.foe;b.className='brk '+(foe.stun?'on':'');b.innerHTML=`<span>BREAK</span>${foe.stun?TX('<b>มึนงง!</b>'):Array.from({length:foe.bmax},(_,k)=>`<i class="${k<foe.brk?'f':''}"></i>`).join('')}`}
// ----- v16d: DANGER alarm + HP bar cracks -----
window.__danger=(s)=>danger(s);window.__GUN=GUN;
function danger(sub){if(window.__auto)return;FX.flash('#ff1a40',.35);try{const a=ac();if(a&&!P.mute){for(let i=0;i<3;i++){tone(1046,.17,'sawtooth',.07,980,i*.38);tone(698,.17,'sawtooth',.07,660,i*.38+.19)}tone(62,.9,'sine',.22,36)}}catch(e){}
 const o=document.createElement('div');o.className='danger';o.innerHTML=`<i class="dz t"></i><i class="dz b"></i><div class="dgc"><span>${sub||''}</span><b data-t="DANGER">⚠ DANGER</b></div>`;document.body.appendChild(o);setTimeout(()=>o.remove(),1900)}
const CRK=['M50 50 L22 18 L12 30 M50 50 L78 12 M50 50 L88 62 L96 54 M50 50 L60 92 M50 50 L8 70 L4 86 M30 26 L36 6','M50 50 L18 40 L4 20 M50 50 L70 6 M50 50 L94 44 M50 50 L72 90 L80 98 M50 50 L26 88 M74 30 L90 22','M50 50 L36 8 M50 50 L6 46 L14 62 M50 50 L92 26 L98 10 M50 50 L84 82 M50 50 L44 94 L30 98'];
function crackBar(el,big){if(!el||!el.getBoundingClientRect||window.__auto)return;const r=el.getBoundingClientRect();if(r.width<10)return;const d=document.createElement('div'),x=Math.round(20+Math.random()*60);d.className='crk'+(big?' big':'');
 const hh=r.height+14,cx=r.left+r.width*x/100;d.style.cssText=`left:${cx-hh*1.3}px;top:${r.top-7}px;width:${hh*2.6}px;height:${hh}px`;d.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${CRK[Math.floor(Math.random()*CRK.length)]}"/></svg><i style="left:50%"></i>`;document.body.appendChild(d);
 el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk');setTimeout(()=>d.remove(),760)}
const crkW={f:null,p:null,t:0};if(!window.__auto){const ct=setInterval(()=>{const F=S.f;if(!F||S.screen!=='fight'){crkW.f=crkW.p=null;return}const now=Date.now(),fh=F.foe.hp,ph=F.p.hp;
 if(crkW.f!=null&&crkW.f-fh>F.foe.max*.012&&now-(crkW.tf||0)>160){crkW.tf=now;crackBar(document.querySelector('#app .foeinfo .ehp'),crkW.f-fh>F.foe.max*.06)}
 if(crkW.p!=null&&ph<crkW.p&&now-(crkW.tp||0)>160){crkW.tp=now;crackBar(document.querySelector('#app .ehp.me'),crkW.p-ph>F.p.max*.12)}crkW.f=fh;crkW.p=ph},90);if(ct&&ct.unref)ct.unref()}
async function coreCut(F){if(S.isTut)return false;const foe=F.foe,need={fight:3,elite:4,ghost:4,boss:5}[F.type]||3;
 if(window.__auto){const ok=Math.random()<(window.__auto==='miss'?.1:.35);if(ok)coreWin(F);return ok}
 F.core={need,h:0};FX.mood('angry');danger(`${TX('ยิงจุดสีแดงให้โดน')} ${need} ${TX('นัด เพื่อตัดท่า!')}`);
 const T0=Date.now(),dur=F.type==='boss'?2700:3000;while(Date.now()-T0<dur&&F.core.h<need&&foe.hp>0&&S.screen==='fight'&&S.f===F)await sleep(50);
 const ok=!!F.core&&F.core.h>=need;F.core=null;F.wpK='';FX.wp(false);if(foe.hp<=0)return true;if(ok)coreWin(F);return ok}
function coreWin(F){const {p,foe}=F,d=hit(p,foe,Math.round(foe.max*.04));addBreak(3);S.log.push(`<b>${TX('ตัดท่า!')}</b> ${TX('ขัดจังหวะท่าหนัก')} ${dDmg(d)}`);
 if(!window.__auto){bigText(TX('ตัดท่า!'),'gold',`${TX('ขัดจังหวะท่าหนัก')} · ${dDmg(d)}`);FX.hitFoe(d,'p','atk',{crit:1});SFX.crit();FX.flash('#ffffff',.4);FX.mood('dazed',1500)}}
const dodgeNext=F=>{if(window.__forceUB){window.__forceUB=0;F.lastUb=1;return true}if(S.isTut||(F.atkN||0)<2||F.lastUb){F.lastUb=0;return false}const ok=Math.random()<({fight:.22,elite:.3,ghost:.28,boss:.32}[F.type]||.22);F.lastUb=ok?1:0;return ok};
async function foeAction(){const F=S.f,{p,foe,r}=F,log=s=>S.log.push(E(s)),hp0=p.hp;S.busy=true;
 if(!S.isTut&&!foe.ph2&&(foe.mvs&&foe.mvs.p2||F.type==='boss')&&foe.hp<foe.max*.5){foe.ph2=1;if(foe.mvs)foe.q=[];S.log.push(`<b>PHASE 2</b> ${E(foe.name)} ${TX("เปลี่ยนรูปแบบการโจมตี!")}`);bigText('PHASE 2','red',`${foe.name} ${TX("เอาจริงแล้ว!")}`);FX.flash('#ff1a40',.4);await sleep(900)}
 render();let res=null;
 if(willAttack(foe)){const at=foe.pat?(foe.m.at||ATKTYPE[foe.m.k]||'melee'):'melee';scrollStage();FX.foeWindup(at);FX.foeMove(mvOf(foe),foe.mvs&&foe.mvs.c);SFX.charge();await sleep(320);
  const hv=window.__forceHV?(window.__forceHV=0,1):heavyNext(F);F.atkN=(F.atkN||0)+1;F.hv=hv?1:0;const ub=!hv&&dodgeNext(F);F.ub=ub?1:0;
  if(hv&&await coreCut(F)){res=null;F.hv=0;p.inc=0}
  else if(ub){const first=!(P.tips&&P.tips.dg),n={fight:1,elite:2,ghost:2,boss:3}[F.type]||1;let hh=0;FX.mood('angry');danger(TX('บล็อกไม่ได้! เตรียมปัดหลบตามลูกศรสีเขียว'));
   if(!window.__auto)await sleep(first?1500:650);setSlow(true);res=await doQTE('dodge',{n,label:TX('หลบ!'),slow:first?1.45:1,T:F.type==='boss'?700:760,onCount:a=>{hh=a}});setSlow(false);
   if(window.__auto||P.assist||!window.QX)hh=res==='miss'?0:n;if(first){P.tips=P.tips||{};P.tips.dg=1;saveP()}
   F.ubh=hh;F.ubn=n;p.blk=0;p.inc=(hh>=n?0:((n-hh)/n)*1.5)*incM();if(res==='miss')FX.mood('sneer',1200)}
  else if(hv){const n={fight:3,elite:4,ghost:4,boss:5}[F.type]+(F.type==='boss'&&foe.hp<foe.max*.5?1:0);let h=0;FX.mood('angry');setSlow(true);danger(TX('ฟันสวนตามเส้นให้ครบ ลดดาเมจครั้งละ 20%'));FX.flash('#ff1a40',.3);if(window.__auto)await sleep(600);else await FX.foeLunge(foe.mvs&&foe.mvs.c);
   res=await doQTE('slashes',{n,label:TX('ฟันสวนท่าหนัก!'),slow:(F.sty&&F.sty.k==='bastion'?1.3:1),onCount:x=>{h=x}});setSlow(false);FX.parryResult(res,at);SFX.swish();
   FX.lungeEnd(h>=n?'perfect':h>=n/2?'good':'miss');FX.mood(h>=n?'dazed':h<n/2?'sneer':'',1300);F.hvh=h;F.hvn=n;p.inc=(h>=n?0:Math.max(0,1-.2*h))*(foe.charged?1:F.type==='boss'&&S.camp?2:1.4)*incM()}
  else{res=await doQTE('parry',{label:at==='ranged'?TX('ปัดกระสุน!'):TX('ปัดดาบ!'),dir:pick(Math.random,['l','r','dl','dr','u']),ranged:at==='ranged',T:S.isTut?1100:900});
  FX.parryResult(res,at);(at==='ranged'?SFX.laser:SFX.swish)();if(res==='miss'){FX.mood('sneer',1200);gag('hurt',.5)}p.inc=(res==='perfect'?0:res==='good'?.6:1)*incM()}}
 else if(!S.isTut){FX.foeMove(mvOf(foe),foe.mvs&&foe.mvs.c);await sleep(420)}
 const blk0=p.blk;if(foe.pat)enemyAct(foe,p,log);else{ghostExec(foe,p,r,log);ghostPrep(foe,r)}const absorbed=Math.max(0,blk0-p.blk);
 p.inc=1;p.blk=0;p.buff=0;endTurn(foe);foe.t=0;foe.T=nextT(foe);
 if(F.ub){F.ub=0;const n=F.ubn,hh=F.ubh;if(hh>=n){const perf=res==='perfect',d=hit(p,foe,Math.round(foe.max*(perf?.05:.02)));addBreak(perf?2:1);GUN.ammo=gunMag();GUN.rl=0;if(perf)F.oc=5+(CK().oc||0);
   S.log.push(`<b>${perf?'PERFECT DODGE!':TX('หลบได้!')}</b> ${TX('สวนกลับ')} ${dDmg(d)}`);if(!window.__auto){bigText(perf?'PERFECT DODGE!':TX('หลบได้!'),perf?'gold':'blue',`${TX('สวนกลับ')} ${dDmg(d)}${perf?TX(' · ปืนโอเวอร์ชาร์จ 5 วิ!'):''}`);setTimeout(()=>{FX.hitFoe(d,'p','atk',{crit:perf});SFX.impact()},200);if(perf){FX.flash('#ffffff',.45);SFX.crit()}}}
  else if(!window.__auto)bigText(TX('โดนเต็มๆ!'),'red',TX('ท่านี้บล็อกไม่ได้ ต้องหลบเท่านั้น'));res=null}
 if(res==='perfect'){p.st.perf++;dprog('perf');gag('perfect',.4);const bm=F.sty&&F.sty.k==='bastion'?1+.5*(F.cc||0):1;F.cc=0;const d=hit(p,foe,Math.round((8+Math.floor(F.time/30))*bm*(F.hv?1.5:1)));if(F.hv)addBreak(2);S.log.push(`<b>${F.hv?TX('ฟันสวนท่าหนักครบ!'):'PERFECT PARRY!'}</b> COUNTER ${d}${bm>1?` (Counter Charge ×${bm})`:''}`);FX.parry();SFX.parry();setTimeout(()=>{FX.hitFoe(d,'d','def');SFX.impact()},260);bigText('COUNTER!','gold',`${TX("สวนกลับ")} ${dDmg(d)} ${TX("ดาเมจ")}`);addBreak(2);if(Math.random()<.5)bark(deckHero(),pickL(BARK.counter))}
 else if(res==='good'){SFX.guard();if(F.sty&&F.sty.k==='bastion'&&(F.cc||0)<3){F.cc=(F.cc||0)+1}const gt=F.hv?`${TX("ฟันได้")} ${F.hvh}/${F.hvn} ${TX("ลดดาเมจ")} ${F.hvh*20}%`:TX('ลดดาเมจ 40%');S.log.push('GUARD! '+gt);bigText('GUARD!','blue',absorbed?`${TX("โล่กันได้")} ${absorbed}`:gt)}
 else if(absorbed){SFX.shield();bigText('BLOCK!','blue',`${TX("โล่กันได้")} ${absorbed}`)}
 if(p.hp<hp0){FX.me('d',hp0-p.hp);setTimeout(SFX.hurt,60);F.mom=0}F.idle=0;F.hv=0;
 const ts=tutStep();if(ts&&ts.need==='parry')tutAdvance();S.busy=false;barkCheck();check()||render()}
function feverTap(q){const F=S.f;if(!F||S.screen!=='fight'||S.paused||S.busy||S.help)return;const {p,foe}=F;if(!foe.stun||foe.hp<=0||F.taps>=FVCAP)return;F.taps++;foe.hp-=q?0:1;addSync(1);
 if(!window.__auto&&!q){FX.hitFoe(1,'x','atk',{small:1,dx:(Math.random()-.5)*170,dy:(Math.random()-.5)*90});tone(420+Math.min(F.taps,30)*28,.05,'square',.05);const c=document.getElementById('fvc');if(c)c.textContent=F.taps}
 if(F.taps===FVMAX&&!F.fmax){F.fmax=1;foe.stunT+=2;const d=hit(p,foe,4+S.run.room);if(!window.__auto){bigText('FEVER MAX!','gold',`${TX("+2 วิ · ระเบิด")} ${dDmg(d)}`);FX.hitFoe(d,'p','atk',{crit:1});SFX.crit()}}
 hpUI();if(foe.hp<=0){foe.hp=0;check()||render()}}
function tutAdvance(){S.tut++;if(S.tut>=TUT.length){S.tut=null;return}const ts=TUT[S.tut],F=S.f,foe=F&&F.foe;if(ts.need==='sync')S.run.sync=100;if(ts.need==='shoot'&&GUN.ammo<3)GUN.ammo=3;if(ts.need==='fever'&&foe){foe.stun=0;foe.brk=0;addBreak(foe.bmax||3)}if(ts.need==='parry'&&foe){foe.t=Math.max(foe.t,foe.T-2.6)}if(F&&CARDS[ts.need]){let k=F.p.hand.indexOf(ts.need);if(k<0){F.p.hand.push(ts.need);F.p.ch.push(1)}else F.p.ch[k]=1}}
const cardDis=(p,k,ts)=>S.busy||(p.ch[k]||0)<1||!!(ts&&ts.need!=='free'&&ts.need!==p.hand[k]);
const bestCard=p=>{let b=-1,bs=-9;const foe=S.f.foe,soon=willAttack(foe)&&!foe.stun&&foe.T-foe.t<2.5;p.hand.forEach((id,k)=>{const c=CARDS[id];if((p.ch[k]||0)<1)return;let sc=(c.role==='atk'?1:c.role==='def'?(soon&&!p.blk?2:.3):p.hp<p.max*.5?1.5:.6)+(linkReady(p,id)?1:0);if(sc>bs){bs=sc;b=k}});return b};
function tickUI(){const F=S.f;if(!F||S.screen!=='fight')return;const {p,foe}=F,q=id=>document.getElementById(id);

 const fb=q('ftb');if(fb){const f=foe.stun?foe.stunT/STUN:foe.t/foe.T,atk=willAttack(foe);fb.style.width=(Math.min(1,f)*100)+'%';fb.parentNode.classList.toggle('hot',!foe.stun&&atk&&foe.T-foe.t<1.8);q('ftt').textContent=foe.stun?`${TX("มึนงงอีก")} ${Math.max(0,foe.stunT).toFixed(1)} ${TX("วิ")}`:`${atk?TX('โจมตี'):TX('ขยับ')}${TX("ใน")} ${Math.max(0,foe.T-foe.t).toFixed(1)} ${TX("วิ")}`}
 const tb=q('tlb');if(tb&&isFinite(F.lim)){const rem=Math.max(0,F.lim-F.time);tb.style.width=(rem/F.lim*100)+'%';q('tlt').textContent=F.od?'OVERDRIVE':Math.ceil(rem)+TX(' วิ');tb.parentNode.classList.toggle('warn',!F.od&&rem<10);tb.parentNode.classList.toggle('od',!!F.od)}
 const ts=tutStep(),hi=!ts&&F.idle>5&&!S.busy?bestCard(p):-1;
 document.querySelectorAll('#app .hand [data-a="play"]').forEach(b=>{const k=+b.dataset.i,id=p.hand[k];if(!id)return;const dis=cardDis(p,k,ts),full=(p.ch[k]||0)>=1;if(b.disabled!==dis)b.disabled=dis;b.classList.toggle('full',full);{const lr=linkReady(p,id);b.classList.toggle('ready',lr&&!dis);b.classList.toggle('lsoon',lr&&dis)}b.classList.toggle('hintme',k===hi);const cg=b.querySelector('.chg');if(cg)cg.style.setProperty('--ch',(p.ch[k]||0).toFixed(3))});
 const sb=document.querySelector('#app [data-a="sync"]');if(sb)sb.disabled=!(S.run.sync>=100&&!S.busy)}
let clockLast=0;const clockT=setInterval(()=>{const t=Date.now(),dt=Math.min(.25,(t-(clockLast||t))/1000);clockLast=t;if(window.__auto||!pageOn)return;try{tick(dt)}catch(e){console.warn('tick',e)}},100);if(clockT&&clockT.unref)clockT.unref();
function check(){const {p,foe,type}=S.f,run=S.run;
 if(p.hp<=0){if(S.isTut){p.hp=p.max;S.log.push(TX('บทเรียน: ฟื้นเลือดให้ ลองใหม่!'));return false}run.hp=0;merge(p);SFX.lose();if(window.__auto)finish(false);else{S.busy=true;render();setTimeout(()=>{S.busy=false;finish(false)},600)}return true}
 if(foe.hp<=0){const tg=tGrade();gag('win');if(!window.__auto&&tg[0])setTimeout(()=>bigText('CLEAR '+tg[0],'gold',tg[0]==='C'?TX('หมดเวลา'):`${TX("เหลือเวลา")} ${Math.ceil(S.f.lim-S.f.time)} ${TX("วิ")}`),450);if(window.__auto)FX.foeDie();else{FX.finish();SFX.finish();setTimeout(()=>{FX.foeDie();SFX.win()},420)}const after=()=>{if(S.isTut){P.tut=1;saveP();S.screen='tutdone';render();return}
   merge(p);run.hp=p.hp;dprog('win');addScore(`${TX("ชนะ")} ${foe.name}`,{fight:100,elite:250,ghost:300,boss:600}[type]);if(tg[0]){if(tg[1])addScore(`${TX("เวลา")} ${tg[0]}`,tg[1]);S.log.push(`${TX("เคลียร์เกรด")} ${tg[0]}`)}
   if(S.camp)campWin(type);if(type==='boss'){run.room++;finish(true)}else{S.screen='reward';S.rew=rewardOpts(type);S.rewPerm=!!(S.camp&&!S.run.train&&(type==='elite'));if(S.rew.some(k=>CARDS[k].r===3)){setTimeout(SFX.ur,450);setTimeout(()=>FX.flash('#ff6bd5',.35),450)}else if(S.rew.some(k=>CARDS[k].r===2))setTimeout(SFX.rare,500);render()}};
  if(window.__auto)after();else{S.busy=true;render();setTimeout(()=>{S.busy=false;after()},1500)}return true}return false}
const merge=p=>{for(const k in p.st)S.run.st[k]+=p.st[k];for(const k in p.plays)S.run.plays[k]=(S.run.plays[k]||0)+p.plays[k]};
function rewardOpts(type){const r=R(S.seed,700+S.run.room),o=[];
 for(let n=0;o.length<3&&n<200;n++){const v=r(),rar=type==='chest'?(v<.62?1:v<.93?2:3):type==='fight'?(v<.58?0:v<.9?1:v<.985?2:3):(v<.25?0:v<.68?1:v<.93?2:3);const bi=PLANETS.map(p=>p.boss),pool=IDS.filter(k=>CARDS[k].r===rar&&(!bi.includes(k)||P.own[k]));if(!pool.length)continue;const id=pick(r,pool);if(!o.includes(id))o.push(id)}return o}
function habits(st){const a=st.atk+st.def?st.atk/(st.atk+st.def):.5,pl=st.atk+st.def+st.sup||1;return{aggr:+a.toFixed(2),linky:+Math.min(1,st.link/pl*1.6).toFixed(2)}}
function finish(alive){if(S.camp)return campFinish(alive);const run=S.run;if(S.done)return;S.done=true;EL.cur=null;
 if(alive)addScore(TX('เลือดเหลือ ×3'),run.hp*3);if(run.st.link)addScore(`LINK ${run.st.link} ${TX("ครั้ง ×15")}`,run.st.link*15);if(run.st.perf)addScore(`PERFECT ${run.st.perf} ${TX("ครั้ง ×10")}`,run.st.perf*10);
 const me={n:TX('ผีของคุณ'),h:habits(run.st),deck:run.deck.slice()};S.me=me;const r=R(S.seed,900);
 S.report=GP.map(g=>({n:g.n,win:autoBattle(me,{n:g.n,h:g.h,deck:ghostDeck(r,g.h,11,.3)},r)}));
 const cleared=Math.min(run.room,7),wins0=S.report.filter(x=>x.win).length;S.crG=[[TX('ผ่านห้อง ')+cleared+TX(' ห้อง ×20'),cleared*20],...(alive?[[TX('เคลียร์ภารกิจ'),100]]:[]),[TX('โบนัสคะแนน'),Math.round(run.score/25)],[TX('เงาของคุณชนะ ')+wins0+TX(' ครั้ง ×35'),wins0*35]];if(S.practice)S.crG=S.crG.map(([l,v])=>[l+TX(' (ซ้อม ÷2)'),Math.floor(v/2)]);P.mat.scrap=(P.mat.scrap||0)+S.crG.reduce((a,x)=>a+x[1],0);P.runs++;S.growth=[...new Set(run.deck)].map(id=>{const before=lvl(id),gain=cleared*4+(run.plays[id]||0)*2;P.xp[id]=(P.xp[id]||0)+gain;return{id,gain,before,after:lvl(id)}});saveP();
 if(!S.practice){LS.set('ddr3-run-'+S.seed,{score:run.score});LS.set('ddr3-ghost',me)}
 S.alive=alive;story(S.rift?[]:alive?ep().win:ep().lose,()=>{S.screen='end';if(S.growth.some(g=>g.after>g.before))setTimeout(SFX.lvup,300);render()})}
// ----- render -----
const BRI={shop:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6z"/><path d="M18 7v6M15 10h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',home:'<path d="M12 3l9 7v11h-6v-6H9v6H3V10z"/>',stars:'<circle cx="6" cy="17" r="3"/><circle cx="17" cy="7" r="4"/><path d="M8 15l6-6" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2" fill="none"/>',deck:'<path d="M4 5h9v14H4zM15 7h5v12h-5z"/>',ark:'<path d="M12 2l4 8v8l-4 4-4-4v-8zM6 14l-3 5h4zM18 14l3 5h-4z"/>',riftv:'<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 4l2 6-2 6-2-6z"/>',gear:'<path d="M19.4 13a7.6 7.6 0 000-2l2.1-1.6-2-3.4-2.5 1a7.3 7.3 0 00-1.7-1L15 3h-4l-.4 2.6a7.3 7.3 0 00-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 000 2l-2.1 1.6 2 3.4 2.5-1c.5.4 1.1.8 1.7 1L11 21h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.4zM13 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z"/>',scrap:'<path fill="#9fb3c8" d="M12 2l3 4 5 1-2 5 2 5-5 1-3 4-3-4-5-1 2-5-2-5 5-1z"/><circle cx="12" cy="12" r="3" fill="#2b3550"/>',cry:'<path fill="#59e3ff" d="M12 2l7 7-7 13L5 9z"/><path fill="#c9f6ff" d="M12 2l3 7H9z"/>',go:'<path fill="currentColor" d="M5 4l9 8-9 8V4zm8 0l9 8-9 8V4z"/>'};
const bsvg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${BRI[k]}</svg>`;
const backBar=t=>`<div class="bkbar"><button class="btn sm" data-a="${S.from==='title'?'title':'home'}">${S.from==='title'?TX('← กลับ'):TX('← ห้องควบคุม')}</button><b>${E(t)}</b>${S.screen==='settings'?'':`<button class="btn sm bkgear" data-a="settings" aria-label="${TX('ตั้งค่า')}">${bsvg('gear')}</button>`}</div>`;
function bridge(){const C=P.camp,cap=capId()||'mercury',cc=CARDS[cap],rift=C.clear.length>0,done=LS.get('ddr3-run-'+TODAY);
 let ni=PLANETS.findIndex((pl,i)=>planetOpen(i)&&!C.clear.includes(pl.id));if(ni<0){ni=0;PLANETS.forEach((pl,i)=>{if(planetOpen(i))ni=i})}
 const pl=PLANETS[ni],ec=ELEM[pl.el],dm=difMax(ni),full=heroImg(cap,{full:1})||heroSrc(cap,{full:1}),crew=IDS.filter(id=>P.own[id]).length;
 const nav=[['home',TX('ห้องควบคุม')],['stars',TX('แผนที่ดาว')],['deck',TX('ลูกเรือ')],['shop',TX('สรรหา')],['ark',TX('ยาน ARK')],['riftv',TX('รอยแยก')]];
 const nc=C.clear.length,bst=nc<2?'dmg':nc<5?'mid':'ok';
 return`<div class="bridge st-${bst}" style="--ec:${ec.c}"><div class="br-bg" style="background-image:url(art/bridge/${bst}.webp)"></div>${bst==='dmg'?'<div class="br-alarm"></div><div class="br-spark"></div>':''}<div class="br-shade"></div>
 <img class="br-hero br-c37" src="art/heroes/c37_full.webp" alt="" draggable="false">
 <div class="br-top"><div class="br-logo">Drift Run<small>LOST STARS</small></div><span class="sp"></span><span class="br-res" title="${TX('เศษซากยาน')}"><i>${bsvg('scrap')}</i>${(P.mat.scrap||0).toLocaleString()}</span><span class="br-res" title="${TX('ผลึกพลังงาน')}"><i>${bsvg('cry')}</i>${P.mat.cry||0}</span><button class="br-gear" data-a="settings" aria-label="${TX('ตั้งค่า')}">${bsvg('gear')}</button></div>
 <div class="br-tick"><i></i>${bst==='dmg'?TX('⚠ ตัวยานเสียหาย'):bst==='mid'?TX('ซ่อมชั่วคราว'):TX('ระบบยานสมบูรณ์')} · ${TX('หมายเลข')} ${C.clone} · ${TX('ลูกเรือ')} ${crew}/30 · ${TX('ผู้บัญชาการ Rank')} ${cmdRank()}</div>
 ${S.msg?`<div class="toastm br-toast">${E(S.msg)}</div>`:''}
 <div class="br-cap"><span class="k">COMMANDER</span><span class="n">${TX('หมายเลข 37')}</span><button class="br-gun" data-a="gun">🔫 ${TX('ปืน')} <b>LV ${gunTot()}</b></button><span class="s">${TX('ผู้บัญชาการยาน ARK LUMEN · ร่างโคลนที่ตื่นขึ้นหลังยานชน')}</span>${UNL().cap?`<button class="br-capt" data-a="deck"><i>${heroArt(cap)}</i><span><small>CAPTAIN</small><b>${E(cc.n)}</b><em>LV ${lvl(cap)} · BP ${bp(cap).toLocaleString()}</em></span></button>`:''}</div>
 <div class="br-rail">
 ${rift?`<button class="br-rift" data-a="riftv"><b>DAILY RIFT</b><span>${done?`${TX('วันนี้ได้')} ${done.score.toLocaleString()} ${TX('คะแนน')}`:TX('แข่งคะแนนวันนี้')}</span></button>`:''}
 <button class="br-sortie ${C.clear.length?'':'first'}" data-a="planet" data-p="${ni}"><span class="pl"></span><span class="tx"><span class="k">NEXT SORTIE · ${TX('ดาว')} ${ni+1}</span><span class="h">${E(TX(pl.n))}</span><span class="d">${E(TX(pl.sub))}</span></span><span class="go">${TX('ออกเดินทาง')}${bsvg('go')}</span></button>
 <nav class="br-nav">${nav.map(([k,t])=>{const lk=(k==='ark'&&!UNL().ark)||(k==='riftv'&&!rift);return`<button class="${k==='home'?'on':''} ${lk?'lk':''}" data-a="${k==='home'||lk?'locked':k}" data-k="${k}">${bsvg(k)}<span>${lk?'🔒 ':''}${t}</span></button>`}).join('')}</nav></div></div>`}
const nextQ=p=>{const nx=p.draw.slice(-2).reverse(),lr=p.lastRole;return`<div class="nextq"><span class="nql">${TX('การ์ดถัดไป')}</span>${nx.map((id,i)=>{const c=CARDS[id];return`<span class="nqc ${i?'n2':''}" style="--c:${ROLE[c.role].h}"><i class="nqa">${heroArt(id)}</i><b>${ICO[c.role]}</b></span>`}).join('')||'<span class="sub">—</span>'}<span class="sp"></span>${lr?`<span class="nqlast">${TX('ใบล่าสุด')} <b style="color:${ROLE[lr].h}">${ICO[lr]}${ROLE[lr].n}</b><small>${TX('การ์ดที่มี LINK←')}${ICO[lr]} ${TX('จะติด LINK')}</small></span>`:`<span class="nqlast"><small>${TX('เล่นการ์ดตามลำดับ LINK← เพื่อเพิ่มพลัง')}</small></span>`}</div>`};
function cardHTML(id,attr,o={}){const c=CARDS[id],ro=ROLE[c.role],lv=lvl(id),e=cardVal(id,lv),adv=o.foeEl&&c.role==='atk'?EL.adv(c.el,o.foeEl):'',fb=o.field&&o.field===c.el;return`<button class="card r${c.r} ${stars(id)>=10?'aw':stars(id)>=5?'s5':''} ${adv?'eadv':''} ${fb?'efield':''} ${o.ready?'ready':o.lsoon?'lsoon':''} ${o.full?'full':''} ${o.tut?'tutpick':''} ${o.go?'go':''}" style="--c:${ro.h};--rc:${RAR[c.r][1]}" ${attr} ${o.dis?'disabled':''} aria-label="${c.n} ${ro.n}">
 <span class="art">${heroArt(id)}</span>${EL.badge(c.el,'onc')}${starsHTML(id)}${armChip(id)}${adv?`<span class="advl" style="--ec:${ELEM[c.el].c}">${TX("ชนะทาง")} ${adv}</span>`:fb?`<span class="advl fl" style="--ec:${ELEM[c.el].c}">${TX("สนาม +10%")}</span>`:''}<span class="cost" title="${TX("เวลาชาร์จ")}">${CHG[c.r]}<small>${TX("วิ")}</small></span>${o.chg!=null?`<span class="chg" style="--ch:${o.chg.toFixed(3)}"></span>`:''}<span class="role">${ICO[c.role]}${ro.n}</span>${o.lka?`<span class="lka" style="--lc:${ROLE[c.lk.after].h}" title="${TX('LINK เมื่อเล่นต่อจาก')} ${ROLE[c.lk.after].n}">LINK←${ICO[c.lk.after]}</span>`:''}<span class="rar">${RAR[c.r][0]}</span><span class="frm"></span>
 <span class="bd"><span class="nm">${c.n}<small>Lv${lv}</small></span><span class="tx">${effText(e)}</span><span class="lk"><b style="color:${ROLE[c.lk.after].h}">${TX("LINK หลัง")}${ROLE[c.lk.after].n}</b> ${linkText(c.lk.e)}</span><span class="lks" style="color:${ROLE[c.lk.after].h}">LINK←${ROLE[c.lk.after].n}</span></span></button>`}
const ehpL=type=>type==='boss'?3:type==='elite'||type==='ghost'?2:1,HPC=['#ff2d55','#ff7a2e','#c43dff','#ff4fa8','#ffb22e'];
function ehpVals(foe,type){const L=ehpL(type),per=foe.max/L,hp=Math.max(0,foe.hp),li=Math.max(1,Math.ceil(hp/per-1e-9)),inL=hp<=0?0:(hp-(li-1)*per)/per;return{L,li,inL,per}}
function ehp(foe,type){const v=ehpVals(foe,type),lag=foe.lag!=null&&foe.lag>foe.hp?foe.lag:foe.hp,lv=ehpVals({hp:lag,max:foe.max},type),lagP=lv.li>v.li?1:lv.inL,fr=foe.hp/foe.max,
 col=v.L>1?HPC[(v.li+1)%HPC.length]:'#ff2d55',under=v.L>1&&v.li>1?HPC[v.li%HPC.length]:'rgba(255,255,255,.06)';
 return`<div class="ehp ${type}" style="--p:${(v.inL*100).toFixed(1)}%;--lag:${(lagP*100).toFixed(1)}%;--hc:${col};--uc:${under}"><i class="u"></i><i class="lg"></i><i class="f"></i><i class="sg"></i>${v.L>1?`<b class="lx">×${v.li}</b>`:''}</div>`}
function php(p){const lag=p.lag!=null&&p.lag>p.hp?p.lag:p.hp,fr=Math.max(0,p.hp)/p.max,col=fr>.5?'#2ee6c8':fr>.25?'#ffb22e':'#ff6b4f';
 return`<div class="php hpm me ${fr<=.3?'low':''} ${p.blk?'hasblk':''}" style="--ec:#2ee6c8">${p.blk?`<span class="pshield" title="${TX('โล่ของทีมเรา')}"><i>🛡</i><b>${p.blk}</b><small>${TX('โล่')}</small></span>`:''}<span class="hpb">❤</span><div class="hpt"><div class="ehp me" style="--p:${(fr*100).toFixed(1)}%;--lag:${(lag/p.max*100).toFixed(1)}%;--hc:${col};--uc:rgba(255,255,255,.06)"><i class="u"></i><i class="lg"></i><i class="f"></i><i class="sg"></i></div><div class="hpv"><span class="hel">${TX("HP ทีมเรา")}</span><span class="hpn">${Math.max(0,p.hp)} / ${p.max}</span></div></div></div>`}
function foeMeter(foe,type){const ec=foe.el&&ELEM[foe.el]?ELEM[foe.el]:null,wk=ec&&!EL.off?Object.keys(ELEM).filter(e=>EL.mul(e,foe.el)>=1.3):[];
 return`<div class="hpm foe ${type}" style="--ec:${ec?ec.c:'#ff2d55'}"><span class="hpb" title="${ec?TX('ธาตุ')+ec.n:''}">${ec?ec.i:'☠'}</span><div class="hpt">${ehp(foe,type)}<div class="hpv">${ec?`<span class="hel"><b>${TX('ธาตุ')}${TX(ec.n)}</b>${wk.length?` · ${TX('แพ้ทาง')} ${wk.map(e=>ELEM[e].i).join('')}`:''}</span>`:''}<span class="hpn">${dHP(foe.hp)} / ${dHP(foe.max)}</span></div></div></div>`}
function ammoUI(n,mag,rl,oc){const el=document.getElementById('ammoui');if(!el||!el.dataset||window.__auto)return;const k=n+'/'+mag+(oc?'o':'');if(el.dataset.k===k)return;el.dataset.k=k;
 el.classList.toggle('oc',!!oc);el.classList.toggle('empty',!oc&&n<=0);el.classList.toggle('low',!oc&&n>0&&n<=2);
 el.innerHTML=`<svg class="agun" viewBox="0 0 72 44" aria-hidden="true"><path d="M5 9 H54 L62 13 V20 H46 L42 24 H33 L28 39 H17 L21 24 H10 L5 19 Z"/><path d="M33 24 Q34 32 41 31 L43 24" /><path d="M9 13 H50 M56 14 V19 M24 28 H27"/></svg><div class="apips">${Array.from({length:mag},(_,i)=>`<i class="${oc||i<n?'on':''}"></i>`).join('')}</div><b class="anum">${oc?'∞':n}<small>/${mag}</small></b>`}
function phpLag(){const F=S.f;if(!F||!F.p)return;const p=F.p;if(p.lag==null||p.lag<=p.hp){p.lag=p.hp;return}clearTimeout(phpLag.t);phpLag.t=setTimeout(()=>{p.lag=p.hp;const el=document.querySelector('#app .ehp.me');if(el)el.style.setProperty('--lag',(Math.max(0,p.hp)/p.max*100).toFixed(1)+'%')},420)}
function ehpLag(){const F=S.f;if(!F||!F.foe)return;const foe=F.foe;if(foe.lag==null||foe.lag<=foe.hp){foe.lag=foe.hp;return}clearTimeout(ehpLag.t);ehpLag.t=setTimeout(()=>{foe.lag=foe.hp;const el=document.querySelector('#app .foeinfo .ehp');if(el){const v=ehpVals(foe,F.type);el.style.setProperty('--lag',(v.inL*100).toFixed(1)+'%')}},380)}
const bar=(v,m,cls)=>`<div class="bar ${cls||''}"><i style="width:${Math.max(0,Math.min(1,v/m))*100}%"></i></div>`;
const meter=(l,v,t)=>`<div class="meter"><span>${l}</span>${bar(v,1,'gold')}<span>${t}</span></div>`;
const style=h=>h.aggr>.62?TX('สายบุก: มักโจมตีหนัก'):h.aggr<.45?TX('สายตั้งรับ: โล่หนา เจาะด้วยดาเมจก้อนใหญ่'):TX('สายสมดุล');
const habitBox=h=>`<div class="sub">${style(h)}</div>`+meter(TX('ชอบบุก'),h.aggr,Math.round(h.aggr*100)+'%')+meter(TX('ชอบต่อลิงก์'),h.linky,Math.round(h.linky*100)+'%');
const NODE={fight:[TX('ปกติ'),'atk','n'],elite:[TX('หัวหน้า'),'skull','e'],rest:[TX('พัก'),'rest','r'],chest:[TX('ซองฟรี'),'chest','c'],ghost:[TX('มินิบอส'),'ghost','m'],boss:[TX('บอส'),'crown','b']};
const track=mini=>{if(S.camp)return campHead();const run=S.run,cur=run.room,left=6-cur;return`<section class="miles ${mini?'mini':''}"><div class="mhead"><b>${E(ep().t)}</b><span class="sub">${TX("ภารกิจ:")} ${E(ep().goal||'')}</span><span class="sp"></span><span class="mprog">${TX("ห้อง")} ${Math.min(cur+1,7)}/7</span></div>
 <div class="mtrack"><div class="mline"><i style="width:${Math.min(1,cur/6)*100}%"></i></div>${run.path.map((t,i)=>{const fixed=i===0||i===3||i===6,n=t?NODE[t]:null,st=i<cur?'done':i===cur?'on':'next';
  const fe=run.field&&run.field[i];return`<div class="mn ${st} k-${n?n[2]:'q'}"><span class="mc">${n?ICO[n[1]]:'?'}</span>${fe?`<i class="mfe" style="--ec:${ELEM[fe].c}" title="${TX("สนาม")}${ELEM[fe].f}">${ELEM[fe].i}</i>`:''}<small>${n?n[0]:TX('เลือกทาง')}</small></div>`}).join('')}</div>
 <div class="mfoot">${left>0?`${TX("อีก")} <b>${left}</b> ${TX("ห้องถึง")} <b class="bossw">${TX("บอส")}</b>`:`<b class="bossw">${TX("ห้องบอส!")}</b> ${TX("สู้ให้สุด")}`} ${TX("· ห้อง 4 คือ")} <b class="minw">${TX("มินิบอส (เอคโค่)")}</b></div></section>`};
function board(score){const r=R(S.seed||TODAY,50),rows=GP.slice(0,8).map(g=>[g.n,Math.round(500+r()*1600)]);if(score!=null)rows.push([TX('คุณ'),score]);rows.sort((a,b)=>b[1]-a[1]);
 return`<table>${rows.map((x,i)=>`<tr class="${x[0]===TX('คุณ')?'mine':''}"><td><span class="rank">${i+1}</span> ${E(x[0])}</td><td>${x[1].toLocaleString()}</td></tr>`).join('')}</table><div class="note">${TX("อันดับจำลองของด่านวันนี้")}</div>`}
const squad=()=>`<div class="squad">${ALLIDS.filter(id=>P.own[id]).map(id=>`<div class="mem" style="--rc:${RAR[CARDS[id].r][1]}">${heroArt(id)}<div><b>${CARDS[id].n}</b> <span class="sub">Lv${lvl(id)} · ${RAR[CARDS[id].r][0]}</span>${bar(xpBar(id),1,'gold')}</div></div>`).join('')}</div>`;
const guide=()=>`<ol class="guide"><li><b>${TX("ไม่มีเทิร์น")}</b> ${TX("การ์ดในมือ")}<b>${TX("ชาร์จเอง")}</b> ${TX("(CPT 5.5 วิ · UR 5 · SSR 6 · SR 7 · N 8) เต็มแล้วแตะใช้ได้เลย · บนคอมกดปุ่ม 1-4")}</li><li>${TX("แตะการ์ดแล้วทำท่าง่ายๆ:")} <b style="color:var(--atk)">${TX("จู่โจม")}</b> ${TX("ปัดตามลูกศร ·")} <b style="color:var(--def)">${TX("ปกป้อง")}</b> ${TX("กดค้างปล่อยโซนเขียว ·")} <b style="color:var(--sup)">${TX("สนับสนุน")}</b> ${TX("แตะตอนวงชนกัน")}</li><li><b>${TX("ปืนพก")}</b> ${TX("เล่นการ์ดแล้วได้กระสุน แตะหรือกดค้างที่ศัตรูเพื่อยิง จุดที่เรืองแสงคือจุดอ่อน ดาเมจ ×3")}</li><li><b>${TX("แถบแดงใต้ศัตรู")}</b>${TX("เต็ม")} = ${TX("ศัตรูโจมตี ตั้งโล่ไว้ก่อน แล้วปัดสวนตอนวงแดงชนวงขาว PERFECT")} = <b>COUNTER!</b> ${TX("ถ้าขึ้น")} <b style="color:#ff1a3c">DANGER</b> ${TX("ให้ปัดหลบตามทิศที่บอก")}</li><li>${TX("การ์ด")}<b>${TX("ขอบทอง")}</b> = ${TX("LINK ต่อกันยิ่งยาว")} <b>${TX("เกจทีม")}</b>${TX("ยิ่งขึ้นเร็ว เต็มแล้วกด")} <b>${TX("⚡ ท่าไม้ตาย")}</b> ${TX("(Space)")}</li><li>${TX("ทำ PERFECT สะสม")} <b>BREAK</b> ${TX("ศัตรูมึน ตีแรงขึ้น")}</li><li>${TX("นอกการต่อสู้:")} <b>${TX("จัดเด็ค")}</b> ${TX("8 ใบ และเลือกกัปตัน 👑 ·")} <b>${TX("ศูนย์สรรหา")}</b> ${TX("ใช้เศษซากยานแลกลูกเรือที่อยากได้ ไม่มีการสุ่ม")}</li></ol>`;
// ----- meta: gacha, deck, daily missions, login -----
function grant(id){const had=P.own[id]||0;let note;
 if(had>=STARMAX+1){P.xp[id]=(P.xp[id]||0)+30;note=TX('ดาวเต็มแล้ว: +30 EXP')}else{P.own[id]=had+1;if(!had)note=TX('เข้าร่วมทีมแล้ว!');else{const a=syncRolls(id),x=a[a.length-1],n=stars(id);note=x.k==='s5'?`★${n} ${TX("กรอบทอง! ท่าไม้ตาย +10%")}`:x.k==='s10'?`${TX("★10 ตื่นรู้! พลังโจมตี +10%")}`:`★${n} ${STN[x.k]} +${x.v}%`}}return{id,note,isNew:!had}}
// ===== v20 recruit terminal (replaces gacha): pick exactly who you want, pay scrap =====
const SHOPC=[100,250,500,1000],shopCost=id=>SHOPC[CARDS[id].r]*((P.own[id]||0)?.6:1)*(dealOn(id)?.5:1)|0;
// Paw-Shop daily deal: one SR+ recruit at -50%, once per day (P.deal = day it was used)
const dealId=()=>{const pool=IDS.filter(id=>shopOK(id)&&CARDS[id].r>=1);return pool.length?pool[hsh('deal'+TODAY)%pool.length]:null},dealOn=id=>id===dealId()&&P.deal!==TODAY;
const shopOK=id=>{const c=CARDS[id];if(!c||c.cpt)return false;const bossIds=PLANETS.map(p=>p.boss);return!bossIds.includes(id)||!!P.own[id]};
function buy(id){if(!shopOK(id)||(P.own[id]||0)>=STARMAX+1){SFX.deny();return}const c=shopCost(id);if((P.mat.scrap||0)<c){SFX.deny();S.msg=TX('เศษซากยานไม่พอ · ออกภารกิจบนดาวเพื่อเก็บเพิ่ม');render();return hw('deny')}
 const dl=dealOn(id);P.mat.scrap-=c;if(dl)P.deal=TODAY;const g=grant(id);saveP();S.shopRes=g;S.msg=null;(CARDS[id].r>=2?SFX.rare:SFX.card)();render();hw(dl?'deal':'buy')}
function claimLogin(){if(!P.login)P.login={last:0,day:0};if(P.login.last===TODAY)return;const amt=LOGIN[P.login.day%7];P.cr+=amt;P.login.day++;P.login.last=TODAY;saveP();SFX.rare();S.msg=`${TX("รับรางวัลเข้าเกมวันที่")} ${((P.login.day-1)%7)+1}: +${amt} ${TX("คริสตัล")}`;render()}
function claimDaily(k){const d=daily(),m=DM.find(x=>x.k===k);if(!m||d.cl.includes(k)||(d.prog[k]||0)<m.g)return;d.cl.push(k);P.cr+=DMR;saveP();SFX.rare();render()}
const gtabs=()=>'';const gtabsOld=()=>`<div class="gtabs"><button class="btn ${S.gtab!=='arms'?'on':''}" data-a="gtab" data-t="hero">${TX("ตัวละคร")}</button><button class="btn ${S.gtab==='arms'?'on':''}" data-a="gtab" data-t="arms">${TX("Arms อาวุธ")}</button></div>`;
const crChip=()=>`<span class="chip gold cr">💎 ${P.cr.toLocaleString()}</span>`;
const loginBox=()=>{const L=P.login||{last:0,day:0},can=L.last!==TODAY,cur=can?L.day%7:(L.day-1+7)%7;return`<div class="login">${LOGIN.map((a,i)=>`<div class="ld ${i<cur||(!can&&i===cur)?'got':''} ${can&&i===cur?'now':''}"><small>${TX("วัน")} ${i+1}</small><b>💎${a}</b></div>`).join('')}</div>${can?`<button class="btn main" data-a="login">${TX("รับรางวัลเข้าเกมวันนี้ +")}${LOGIN[cur]} 💎</button>`:TX('<span class="sub">รับแล้ววันนี้ พรุ่งนี้มารับต่อ</span>')}`};
const missionBox=()=>{const d=daily();return`<div class="dms">${DM.map(m=>{const v=Math.min(m.g,d.prog[m.k]||0),done=v>=m.g,cl=d.cl.includes(m.k);return`<div class="dm ${cl?'cl':''}"><div><b>${m.n}</b>${bar(v,m.g,'gold')}<span class="sub">${v}/${m.g} ${TX("· รางวัล 💎")}${DMR}</span></div>${cl?TX('<span class="chip">รับแล้ว</span>'):`<button class="btn sm ${done?'main':''}" data-a="dclaim" data-k="${m.k}" ${done?'':'disabled'}>${TX("รับ")}</button>`}</div>`}).join('')}</div>`};
const statLine=(id,a,b)=>{const x=cardVal(id,a),y=cardVal(id,b),t=[];for(const [k,n] of [['dmg',TX('ดาเมจ')],['blk',TX('โล่')],['heal',TX('ฟื้น')]])if(x[k]!==y[k])t.push(`${n} ${x[k]} → <b>${y[k]}</b>`);return t.join(' · ')};
const tile=(id,o={})=>{const c=CARDS[id],own=P.own[id]||0;return`<button class="tile r${c.r} ${own?'':'lock'} ${o.cls||''}" style="--rc:${RAR[c.r][1]};--c:${ROLE[c.role].h}" ${o.attr||''} ${o.dis?'disabled':''}>${heroArt(id)}${EL.badge(c.el,'ont')}${own?starsHTML(id)+armChip(id):''}${own&&!o.noi?`<span class="tinfo" data-a="card" data-id="${id}">i</span>`:''}<span class="tr">${RAR[c.r][0]}</span><span class="tn">${c.n}</span><span class="ts">${own?`Lv${lvl(id)} · ${ROLE[c.role].n}${o.cnt!=null?` · ${o.cnt}`:''}`:TX('ยังไม่มี')}</span>${own?`<span class="tbp">BP ${bp(id).toLocaleString()}</span>`:''}</button>`};
// ----- ARK screen (Paw-Shop layout): ship hotspots, Upgrade Lineup + Upgrade Hub, Hewie's kiosk -----
const ARKHS={o2:[35,30.6,35,38.8,50],med:[72,26,72,34.2,55],trn:[94,53.4,87.3,61.9,100],slv:[73.2,81,73.2,89.3,55]};// label x,y / icon x,y (% of ship art) / label anchor %
const BRIc=k=>`<svg class="bri" viewBox="0 0 24 24">${BRI[k]}</svg>`;
const curPill=()=>`<div class="curp"><span>${BRIc('scrap')}<em><small>${TX("เศษซากยาน")}</small><b>${(P.mat.scrap||0).toLocaleString()}</b></em></span><span>${BRIc('cry')}<em><small>${TX("ผลึกพลังงาน")}</small><b>${P.mat.cry||0}</b></em></span></div>`;
function hubHTML(id,sk){const g=P.gear[id]||{a:0,c:0},fa=ARMS[favArm(id)],lv=k=>g[k]||0;
 const SEC={a:['🛡',TX('เกราะ'),TX('HP ทีม +2 ต่อขั้น'),'#3de0c8'],c:['🔋',TX('แกนพลังงาน'),TX('ชาร์จเร็ว +2% · เกจ LINK +3% ต่อขั้น'),'#3d8bff'],w:[fa.i,TX('อาวุธ'),`${fa.n} · ${STN[fa.k]}`,'#ff4d8d']};
 const arc=(a0,a1,r0,r1)=>{const p=(a,r)=>[150+r*Math.cos(a*Math.PI/180),112+r*Math.sin(a*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');return`M${p(a0,r1)}A${r1} ${r1} 0 0 1 ${p(a1,r1)}L${p(a1,r0)}A${r0} ${r0} 0 0 0 ${p(a0,r0)}Z`};
 const segs={w:[-28,48],c:[52,128],a:[132,208]},mid=k=>(segs[k][0]+segs[k][1])/2,lp=(k,r)=>[150+r*Math.cos(mid(k)*Math.PI/180),112+r*Math.sin(mid(k)*Math.PI/180)];
 const n=lv(sk),mx=n>=GEARMAX,c=mx?null:gearCost(n);
 return`<div class="hub"><div class="hubt">Upgrade Hub</div><div class="hubw"><svg viewBox="0 0 300 212" class="wheel"><path d="${arc(236,304,84,98)}" class="wtop"/>${Object.keys(segs).map(k=>{const[x,y]=lp(k,76);return`<g class="wsec ${k===sk?'on':''}" data-a="hsec" data-k="${k}" style="--sc:${SEC[k][3]}"><path d="${arc(segs[k][0],segs[k][1],48,100)}"/><text x="${x.toFixed(0)}" y="${(y-4).toFixed(0)}">${SEC[k][0]}</text><text class="wl" x="${x.toFixed(0)}" y="${(y+13).toFixed(0)}">${SEC[k][1]} +${lv(k)}</text></g>`}).join('')}<circle cx="150" cy="112" r="42" class="wcore"/><text x="150" y="108" class="wci">${SEC[sk][0]}</text><text x="150" y="128" class="wcl">+${n}/${GEARMAX}</text></svg></div>
 <div class="hubi"><b>${E(CARDS[id].n)}</b> <span class="chip">Lv ${lvl(id)}</span>${bar(xpBar(id),1,'gold')}<div class="hubd"><span style="color:${SEC[sk][3]}">${SEC[sk][0]} ${SEC[sk][1]}</span> ${SEC[sk][2]}</div>
 ${mx?`<button class="btn hubup" disabled>MAX</button>`:`<button class="btn hubup ${canPay(c)?'main':'poor'}" data-a="gearup" data-id="${id}" data-s="${sk}">Upgrade · ⚙${c.scrap}${c.cry?` 💠${c.cry}`:''}</button>`}<small class="sub">${TX("ทุก 10 เลเวลได้โอกาสคริ +3%")}</small></div></div>`}
function pawShop(){const d=dealId(),on=d&&P.deal!==TODAY,c=d&&CARDS[d],full=d?SHOPC[c.r]*((P.own[d]||0)?.6:1)|0:0;
 return`<div class="paw"><div class="pawh"><b>Paw-Shop</b><small>${TX("ร้านค้าพ่อค้าหมาอวกาศ")}</small></div><div class="pawtag">Paw-Shop · Rare Interstellar Goods</div><div class="pawrow"><div class="pawl"><div class="hwbub"></div>
 ${d?`<button class="deal ${on?'':'used'}" data-a="${S.screen==='shop'?'noop':'pawdeal'}" ${S.screen==='shop'?'':`data-k="1"`}><span class="dtag">${on?'-50% OFF':TX('ใช้สิทธิ์แล้ว')}</span><span class="dart">${heroArt(d)}</span><span class="dtx"><small>${TX("โปรประจำวัน")}</small><b>${E(c.n)}</b><em>${on?`<s>⚙${full.toLocaleString()}</s> ⚙${(full*.5|0).toLocaleString()}`:TX('พรุ่งนี้มีดีลใหม่')}</em></span></button>`:''}</div>
 <div class="pawk"><div class="hwslot"></div></div></div></div>`}
const VIEWS={
// v16 title screen: cover art with the menu baked in; buttons are hotspots over it (CONTINUE is drawn when a save exists)
title(){const cont=!!(P.camp&&P.camp.open);return`<section class="ttl"><div class="ttl-box"><img class="ttl-bg" src="art/title/cover.webp" alt="Drift Run: Lost Stars" draggable="false">
 ${cont?`<button class="ttl-hot ttl-cont" data-a="ttlcont"><span>CONTINUE</span></button>`:''}<button class="ttl-load" data-a="sv_open" data-from="title">LOAD GAME</button><button class="ttl-hot ttl-new" data-a="newgame" aria-label="NEW GAME"></button><button class="ttl-hot ttl-opt" data-a="ttlopt" aria-label="OPTION"></button></div></section>`},
intro(){return`<section class="intro"><video id="introv" src="art/title/intro.mp4" playsinline preload="auto"></video><button class="btn intro-snd" data-a="introsnd" hidden>${TX('🔊 แตะเพื่อเปิดเสียง')}</button><button class="btn cr-skip" data-a="introend">${TX('ข้าม ⏭')}</button></section>`},
home(){const C=P.camp,done=LS.get('ddr3-run-'+TODAY),g=LS.get('ddr3-ghost'),rift=C.clear.length>0;
 const tog=`<label class="toggle"><input type="checkbox" data-a="assist" ${P.assist?'checked':''}> ${TX("โหมดช่วยกดจังหวะ (ได้ GOOD อัตโนมัติ เหมาะกับเล่นบนรถ)")}</label>`;
 if(!C.open)return`<section class="hero"><div class="three">${['neptune','uranus','pluto'].map((i,k)=>`<div class="hp${k}">${heroArt(i)}</div>`).join('')}</div>
 <div class="ep"><small>DRIFT RUN · 2099</small><b>LOST STARS</b><span class="sub">${TX("ยาน ARK LUMEN หายไปในหลุมดำ ลูกเรือ 30 คนกระจายอยู่บนดาว 7 ดวง")}</span>
 <div class="row cta"><button class="btn main big" data-a="opening">${TX("▶ เริ่มการเดินทาง")}</button>${P.tut?'':`<button class="btn" data-a="tut">${TX("เริ่มบทเรียน (3 นาที)")}</button>`}</div>${tog}</div></section>`;
 return bridge()},
stars(){const C=P.camp;
 // [planet x,y,diameter, label x,y] in % of art/maps/starmap.webp (2000x1055)
 const SPOS=[[23.5,60.9,7,23.9,71.4],[36.9,45.3,6.6,37.1,55.1],[52.3,40.8,7,53.3,51.5],[57.9,20.7,5.3,57.4,13.8],[66.7,32.2,6,67.8,41.7],[73.3,17.8,4.9,73.6,25.2],[79.4,7,5.3,80.6,15.2]];
 const btn=(xy,i)=>{const pl=PLANETS[i];if(!pl)return'';const open=planetOpen(i),ok=C.clear.includes(pl.id),ec=ELEM[pl.el],cls=`${ok?'done':''} ${open?'open':'lock'} ${open&&!ok?'next':''}`;
  return`<button class="hpl ${cls}" style="left:${xy[0]}%;top:${xy[1]}%;width:${xy[2]}%;--ec:${ec.c}" data-a="${open?'planet':'noop'}" data-p="${i}" ${open?'':'disabled'} aria-label="${E(TX(pl.n))}">${ok?'<i class="hok">✓</i>':open?'':'<i class="hlk">🔒</i>'}</button>
  <div class="hlb ${cls}" style="left:${xy[3]}%;top:${xy[4]}%;--ec:${ec.c}"><b>${E(TX(pl.n))}</b><small>${ok?TX('เคลียร์แล้ว ✓'):open?E(TX(pl.sub)):pl.lock?TX('เร็วๆ นี้'):TX('เคลียร์ดาวก่อนหน้าก่อน')}</small></div>`};
 return`${backBar(TX('แผนที่ดวงดาว'))}${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}<section class="glass hohead"><div class="row"><h2>${TX("แผนที่ดวงดาว")}</h2><span class="sp"></span><span class="chip">${TX("หมายเลข")} ${C.clone}</span><span class="chip gold">${TX("เศษความทรงจำ")} ${C.frag}</span></div>
 <p class="sub">${TX("ลูกเรือที่ช่วยแล้ว")} <b>${IDS.filter(id=>P.own[id]).length}/30</b> ${TX("· ตายแล้วจะกลับมาเป็นหมายเลขถัดไป HP สูงสุดเพิ่มตามเศษความทรงจำ")}</p></section>
 <section class="holo"><div class="hostage">${SPOS.map(btn).join('')}</div></section><p class="sub center hoswipe">${TX('← ปัดซ้าย-ขวาเพื่อดูดาวทั้งหมด →')}</p>
`},
riftv(){const C=P.camp,done=LS.get('ddr3-run-'+TODAY),g=LS.get('ddr3-ghost'),rift=C.clear.length>0;
 return`${backBar('DAILY RIFT')}
 <section class="glass"><div class="row"><h2>DAILY RIFT</h2><span class="sp"></span>${done?`<span class="chip gold">${TX("วันนี้ได้")} ${done.score.toLocaleString()} ${TX("คะแนน")}</span>`:''}</div>
 ${rift?`<p class="sub">${TX("รอยแยกมิติประจำวัน 7 ห้อง ทุกคนได้ด่านเดียวกัน แข่งคะแนนกับเงาของผู้บัญชาการคนอื่น")}</p><div class="row">${done?`<button class="btn" data-a="practice">${TX("เล่นซ้อมอีกรอบ")}</button>`:`<button class="btn main" data-a="rift">${TX("เข้ารอยแยกวันนี้")}</button>`}<button class="btn" data-a="random">${TX("สุ่มด่านทดสอบ")}</button></div>`:`<p class="sub">🔒 ${TX("ปลดล็อกเมื่อเคลียร์ดาวอิกนิส")}</p>`}</section>
 ${g&&rift?`<section class="glass"><h2>${TX("เงา (เอคโค่) ของคุณ")}</h2>${habitBox(g.h)}</section>`:''}`},
gun(){const g=gunP(),sc=P.mat.scrap||0,bd=Math.round(.0009*(1+.18*g.pw)*(g.sp>=2?1.3:1)*10000)/100;
 const NI={pw:'<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>',mg:'<path d="M5 9a2 2 0 0 1 4 0v11H5zM10 7a2 2 0 0 1 4 0v13h-4zM15 9a2 2 0 0 1 4 0v11h-4z"/>',sp:'<path d="M12 2 4 9l3 13h10l3-13zm0 4 4 4-2 8h-4l-2-8z"/>'},NC={pw:'#ff6a2e',mg:'#ffc23d',sp:'#4fe6ff'};
 const row=k=>{const [nm,ds,mx]=GUNUP[k],lv=g[k],c=gunCost(k);return`<div class="gup" style="--nc:${NC[k]}"><div class="gi"><b>${nm()} <span class="glv">LV ${lv}/${mx}</span></b><p class="sub">${ds(lv)}</p></div>
 <span class="gnode"><svg viewBox="0 0 24 24" fill="currentColor">${NI[k]}</svg></span><div class="gbarw"><span class="glv">LV ${lv} / ${mx}</span><i class="gbar"><i style="width:${lv/mx*100}%"></i></i></div>
 ${c==null?'<span class="gbtn max">MAX</span>':`<button class="gbtn ${sc>=c?'':'poor'}" data-a="gunup" data-k="${k}" ${sc>=c?'':'disabled'}><b>${TX('อัปเกรด')}</b><span>${bsvg('scrap')} ${c}</span></button>`}</div>`};
 const gunS=`<img src="art/ark/gun_holo.webp" alt="" draggable="false">`;
 return`${backBar(TX('ปืนของผู้บัญชาการ'))}<div class="gunpg"><div class="gtop"><div class="gcap"><div class="gglass"><span class="ggun">${gunS}</span></div><span class="msn-ped"></span></div>
 <div class="ginfo"><h2>${TX('ปืนพก ARK-37')}</h2><p class="sub">${TX('ใช้การ์ดเพื่อได้กระสุน (โจมตี 3 · อื่นๆ 2) · แตะ/กดค้างที่ศัตรูเพื่อยิง · จุดที่เรืองแสงดาเมจ ×3 และเร่งชาร์จการ์ด')}</p>
 <div class="gstats"><div class="gst" style="--sc:#ff7a3a"><b>${TX('ต่อนัด')}</b><span><em>${bd}%</em> ${TX('ของเลือดศัตรู')}</span></div><div class="gst" style="--sc:#ffc23d"><b>${TX('กระสุน')}</b><span class="big">▮ ${gunMag()}</span></div><div class="gst" style="--sc:#4fe6ff"><b>${TX('วัตถุดิบ')}</b><span>${bsvg('scrap')} ${sc.toLocaleString()} · ${bsvg('cry')} ${P.mat.cry||0}</span></div></div></div></div>
 <section class="gpanel">${['pw','mg','sp'].map(row).join('')}</section></div>`},
settings(){const tog=`<label class="toggle"><input type="checkbox" data-a="assist" ${P.assist?'checked':''}> ${TX("โหมดช่วยกดจังหวะ (ได้ GOOD อัตโนมัติ เหมาะกับเล่นบนรถ)")}</label>`;
 return`${backBar(TX('ตัวเลือกเกม'))}<section class="glass setl"><div class="row"><button class="btn" data-a="fwd" data-t="mus">${P.music&&!P.mute?TX('🎵 เพลง: เปิด'):TX('🎵 เพลง: ปิด')}</button><button class="btn" data-a="fwd" data-t="snd">${P.mute?TX('🔇 เสียง: ปิด'):TX('🔊 เสียง: เปิด')}</button></div>${tog}<h2>${TX('บันทึกเกม')}</h2><div class="row"><button class="btn main" data-a="sv_open">💾 ${TX('บันทึก / โหลดเกม (5 Slot)')}</button>${SVCK?`<button class="btn gold" data-a="sv_resume">▶ ${TX('กลับไปเล่นภารกิจต่อ')}</button>`:''}</div><h2>${TX('ภาษา')}</h2><div class="row">${Object.keys(typeof LANGS!=='undefined'?LANGS:{}).map(c=>`<button class="btn ${typeof LANG!=='undefined'&&c===LANG?'gold':''}" data-a="setlng" data-l="${c}">${c.toUpperCase()}</button>`).join('')}</div><h2>${TX('อื่นๆ')}</h2><div class="row"><button class="btn" data-a="fwd" data-t="hlp">${TX('วิธีเล่น')}</button><button class="btn" data-a="tut">${TX('ทวนบทเรียน')}</button><button class="btn" data-a="opening">${TX('ดูบทนำอีกครั้ง')}</button></div></section>`},
cmap(){const run=S.run,G=run.G,H=G.length*76,a=run.at,tr=run.trail.map(x=>x.join(':'));const Y=k=>(G.length-1-k)*76+38;
 const lines=[];G.forEach((row,k)=>row.forEach((n,j)=>n.nx.forEach(m=>{const on=tr.includes(k+':'+j)&&tr.includes((k+1)+':'+m),go=a&&a[0]===k&&a[1]===j;lines.push(`<line x1="${n.x*100}" y1="${Y(k)}" x2="${G[k+1][m].x*100}" y2="${Y(k+1)}" class="${on?'on':go?'go':''}"/>`)})));
 return campHead()+`${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}<p class="sub center">${run.train?TX('เขตฝึก 4 ชั้น · จบที่หัวหน้า · ตายในเขตฝึกไม่เสียร่าง'):TX('เลือกเส้นทางขึ้นไปหาบอส · ทุกก้าวใช้ O₂ 10 · ชนะเร็วได้ O₂ คืน')}</p>
 <div class="cmap pbg" style="height:${H}px;--pbg:url(art/maps/${PLANETS[run.pi].id}.webp)" data-pl="${PLANETS[run.pi].id}"><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">${lines.join('')}</svg>${G.map((row,k)=>row.map((n,j)=>{const c=canGo(k,j),d=tr.includes(k+':'+j),cur=a&&a[0]===k&&a[1]===j,ic=NICO[n.t];
  return`<button class="cn t-${n.t} ${c?'can':''} ${d?'done':''} ${cur?'cur':''}" style="left:${n.x*100}%;top:${Y(k)}px" data-a="${c?'cnode':'noop'}" data-k="${k}" data-j="${j}" ${c?'':'disabled'} title="${TX(ic[1])}"><span>${n.t==='crew'&&!d?'?':ic[0]}</span><small>${TX(ic[1])}</small></button>`}).join('')).join('')}</div>
 <div class="row"><button class="btn sm" data-a="cquit">${run.train?TX('ออกจากเขตฝึก'):TX('ยอมแพ้ภารกิจ (นับเป็นการตาย)')}</button></div>`},
cend(){const run=S.run,pl=PLANETS[run.pi];return(S.unlMain?`<div class="rescue unl"><span class="aico">🔓</span><div><b>${TX('ปลดล็อกระบบใหม่!')}</b><br>${TX('ธาตุชนะทาง · การ์ดกัปตัน · ยาน ARK · Daily Rift')}</div></div>`:'')+(run.train?`<h2 class="shout ${S.alive?'clear':'fail'}">${S.alive?TX('ฝึกสำเร็จ!'):TX('ฝึกไม่สำเร็จ')}</h2>`:S.alive?`<h2 class="shout clear">PLANET CLEAR!</h2><p class="center"><b>${E(TX(pl.n))}</b> · ${TX("ลูกเรือกลับมา")} ${E(CARDS[pl.boss].n)}</p>`:`<h2 class="shout fail">${TX("ร่างถูกทำลาย")}</h2><p class="center">${TX("ไปถึงชั้น")} ${run.trail.length}/${run.G.length} · ${TX("หมายเลขถัดไป")} #${P.camp.clone} · ${TX("เศษความทรงจำ")} ${P.camp.frag} (HP ${TX("สูงสุด")} ${50+Math.min(20,P.camp.frag*2)})</p>`)+`
 ${S.alive&&S.firstClear&&!run.train?rescueBox(pl.boss)+(S.newCap?capJoin(S.newCap):''):''}<section class="glass"><h2>${TX("ของที่ได้")}</h2><div class="row">${`<span class="chip gold">⚙ +${run.loot.scrap}</span><span class="chip cry">💠 +${run.loot.cry}</span>`}</div><p class="sub">${TX("ใช้อัปเกรดชุดเกราะ แกนพลังงาน และยาน ARK")}</p></section><section class="glass"><h2>${TX("การเติบโตของหน่วย")}</h2><div class="squad">${S.growth.map(g=>`<div class="mem" style="--rc:${RAR[CARDS[g.id].r][1]}">${heroArt(g.id)}<div><b>${CARDS[g.id].n}</b> <span class="sub">+${g.gain} EXP</span>${g.after>g.before?`<div class="lvup">LEVEL UP! Lv${g.before} → Lv${g.after}</div><div class="sub">${statLine(g.id,g.before,g.after)}</div>`:`<div class="sub">Lv${g.after}</div>`}${bar(xpBar(g.id),1,'gold')}</div></div>`).join('')}</div></section>
 <div class="row"><button class="btn main big" data-a="home">${TX("กลับแผนที่ดวงดาว")}</button><button class="btn" data-a="camp" data-p="${run.pi}" data-d="${run.dif||0}" data-tr="${run.train||''}">${S.alive?TX('เล่นอีกรอบ'):TX('ลองใหม่')}</button><button class="btn gold" data-a="ark">${TX("🚀 ไปอัปเกรด")}</button></div>`},
planet(){const pi=S.pi,pl=PLANETS[pi],ec=ELEM[pl.el],dm=difMax(pi),dk=deckOk(P.deck)?P.deck:DEF_DECK,bpn=deckBP(dk),ok=P.camp.clear.includes(pl.id),cap=capId()||dk[0],crew=[...new Set(dk)].filter(id=>id!==cap),cq=CPT_IDS.find(k=>CARDS[k].pl===pl.id),r0=recBP(pi,0);
 const lockS='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3zm3 4a2 2 0 0 1 1 3.7V20h-2v-2.3A2 2 0 0 1 12 14z"/></svg>';
 return`<div class="msn" style="--ec:${ec.c}"><div class="msn-bg" style="background-image:url(art/bg/${pl.el}.webp)"></div>
 <header class="msn-top"><div class="msn-ttl"><b>${TX("ภารกิจ:")} ${E(TX(pl.n))}</b><small>${E(TX(pl.sub))}</small></div>
 <div class="msn-hud"><div class="msn-ico"><button data-a="home" aria-label="${TX('← ห้องควบคุม')}">${bsvg('home')}</button><button data-a="ark" aria-label="${TX('ยาน ARK')}">${bsvg('ark')}</button><button data-a="settings" aria-label="${TX('ตั้งค่า')}">${bsvg('gear')}</button></div>
 <div class="msn-st"><i class="msn-bar"><i style="width:${Math.min(100,bpn/r0*100).toFixed(0)}%"></i></i><span><b class="goldt">BP ${bpn.toLocaleString()}</b> • HP ${teamHP(dk)} • O₂ ${100+10*P.ship.o2}</span></div></div></header>
 ${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}
 <div class="msn-body"><section class="msn-team"><h3>${TX("ทีมปัจจุบัน")}</h3>
 ${cq?`<div class="msn-cpt ${P.own[cq]?'got':''}"><span class="capri">${heroArt(cq)}</span><div><b>${E(CARDS[cq].n)}</b> <span class="chip">CPT</span><div class="sub">${P.own[cq]?TX('อยู่ในทีมแล้ว'):TX('เคลียร์ดาวนี้ครั้งแรก กัปตันจะเข้าร่วมทีม')}</div></div></div>`:''}
 <div class="msn-stage"><button class="msn-holo" data-a="deck" aria-label="${E(CARDS[cap].n)}"><span class="msn-beam"></span><span class="msn-fig">${heroArt(cap,{full:1})}</span><span class="msn-ped"></span><small>CAPTAIN · ${E(CARDS[cap].n)}</small></button>
 <div class="msn-crew">${crew.map(id=>`<button class="msn-pt" data-a="deck" style="--rc:${RAR[CARDS[id].r][1]}" title="${E(CARDS[id].n)}">${heroArt(id)}</button>`).join('')}</div></div></section>
 <section class="msn-dif"><h3>${TX("เลือกความยาก")}</h3><p class="sub">${TX("แกนพลังงานความยาก")}</p><div class="msn-difs">${DIFF.map((d,k)=>{const lock=k>dm,rb=recBP(pi,k);return`<button class="mdif ${lock?'lock':''}" style="--dc:${d.c}" data-a="${lock?'noop':'camp'}" data-p="${pi}" data-d="${k}" ${lock?'disabled':''}><span class="core"></span><b>${d.n}</b>${lock?`<span class="lk">${lockS}</span><small>${TX('เงื่อนไข:')} ${TX('เคลียร์ระดับก่อนหน้าก่อน')}</small>`:`<small>${TX("BP แนะนำ")} ${rb.toLocaleString()} ${bpn<rb?'<em class="warn">⚠</em>':'<em class="okk">✓</em>'}</small><small>${TX("ศัตรูแกร่ง")} ×${d.e}, ${TX("ของดรอป")} ×${d.l}</small>`}</button>`}).join('')}</div></section></div>
 <section class="msn-dock"><h3>${TX("เขตฝึก (เล่นซ้ำได้)")}</h3><div class="msn-frame"><div class="msn-grid">
 <button class="mbtn hot" data-a="${ok?'camp':'noop'}" data-p="${pi}" data-tr="xp" ${ok?'':'disabled'}>${ok?'':'🔒 '}${TX("📈 ฟาร์ม EXP ×2")}</button><button class="mbtn" data-a="${ok?'camp':'noop'}" data-p="${pi}" data-tr="mat" ${ok?'':'disabled'}>${ok?'':'🔒 '}${TX("⚙ ฟาร์มวัตถุดิบ ×2")}</button>
 <button class="mbtn" data-a="ark">${TX("ยาน ARK (อัปเกรด)")}</button><button class="mbtn" data-a="stars">${TX("กลับแผนที่ดวงดาว")}</button></div>
 <p class="sub center">${ok?TX("ด่านสั้น 4 ชั้น ไม่มีบอส ตายแล้วไม่เสียร่าง"):TX("ปลดล็อกเมื่อเคลียร์ดาวนี้")}</p></div></section></div>`},
ark(){const own=ALLIDS.filter(id=>P.own[id]).sort((a,b)=>(P.deck||[]).includes(b)-(P.deck||[]).includes(a)||lvl(b)-lvl(a));
 const mk=SHIP[S.arkm]?S.arkm:'o2',n=P.ship[mk]||0,[mnm,md]=SHIP[mk],mmax=n>=SHIPMAX,mc=SHIPC[n];
 const sel=own.includes(S.lsel)?S.lsel:own[0],sk=['a','c','w'].includes(S.hsec)?S.hsec:'a';
 return`${backBar(TX('ยาน ARK'))}${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}<h2 class="arkttl">${TX("ลูกเรือ: เลเวลและอุปกรณ์")}</h2>
 <div class="arkx"><section class="glass arkship"><div class="arkh"><h2>${TX("ยาน ARK LUMEN")}</h2>${curPill()}</div>
 <div class="shipv"><img class="shipimg" src="art/ark/ship.webp" alt="" draggable="false">${Object.keys(SHIP).map(k=>{const q=ARKHS[k],lv=P.ship[k]||0;return`<button class="hs ${k===mk?'on':''}" style="left:${q[2]}%;top:${q[3]}%" data-a="arkm" data-k="${k}" aria-label="${E(TX(SHIP[k][0]))}"><i>${lv}</i></button><span class="hsl ${k===mk?'on':''}" style="left:${q[0]}%;top:${q[1]}%;--ax:-${q[4]}%">${TX(SHIP[k][0])}</span>`}).join('')}
 <div class="mpop"><div class="mlv">Level ${n}/${SHIPMAX}</div><div class="mbar"><i style="width:${n/SHIPMAX*100}%"></i></div><div class="mdesc"><b>${TX(mnm)}</b><br>${TX(md)}</div></div></div>
 <div class="mpay">${mmax?`<button class="btn" disabled>MAX</button>`:`<button class="btn mbuy ${P.mat.scrap>=mc?'main':'poor'}" data-a="shipup" data-k="${mk}">${BRIc('scrap')} ${TX("เศษซากยาน")} <b>${mc}</b></button>`}<small>${TX("เศษซากยานได้จากทุกการต่อสู้ ผลึกพลังงานได้จากหัวหน้า ลูกเรือที่ถูกควบคุม และบอส")}</small></div></section>
 <section class="glass pawv">${pawShop()}</section></div>
 <section class="glass lineup"><h2 class="upttl">${TX("Upgrade ลูกเรือ")}</h2><div class="lnbox"><div class="lnhd">Upgrade Lineup</div>
 <div class="pedrow">${own.map(id=>`<button class="ped ${id===sel?'on':''}" data-a="lsel" data-id="${id}" style="--rc:${RAR[CARDS[id].r][1]}"><span class="pnm">${E(CARDS[id].n)}</span><span class="pfig">${heroArt(id,{full:1})}</span><span class="pbase"></span><small>Lv ${lvl(id)}${(P.deck||[]).includes(id)?' · ★':''}</small></button>`).join('')||`<p class="sub">${TX("ยังไม่มีลูกเรือ")}</p>`}</div>
 ${sel?hubHTML(sel,sk):''}</div></section>`},
crawl(){const C=CRAWL,T=x=>E(cRep(TX(x)));return`<section class="crawl" aria-label="${TX('ภาค XXXVII')}"><div class="cr-stars"></div><div class="cr-stars b"></div><p class="cr-intro">${T(C.intro)}</p>
 <div class="cr-tilt"><div class="cr-text"><p class="cr-ep">${T(C.ep)}</p><h2 class="cr-title">${T(C.title)}<small>${T(C.sub)}</small></h2>${C.paras.map(x=>`<p>${T(x)}</p>`).join('')}<ul>${C.goals.map(x=>`<li>${T(x)}</li>`).join('')}</ul><p>${T(C.last)}</p><p class="cr-end">${T(C.end)}<small>${T(C.end2)}</small></p></div></div>
 <button class="btn cr-skip" data-a="crawlend">${TX('ข้าม ⏭')}</button></section>`},
story(){const s=S.story,[who,txt]=s.lines[s.i];if(who==='?')return`<section class="vnscene choice"><div class="vnbg"></div><div class="vnbox"><span class="who sys">${TX("คำสั่งของคุณ")}</span><p>${E(cRep(TX(txt)))}</p><div class="choices">${s.lines[s.i][2].map((o,k)=>`<button class="btn choice" data-a="choose" data-k="${k}"><b>${E(TX(o[0]))}</b><span class="sub">${E(TX(o[2]))}</span></button>`).join('')}</div></div></section>`;return`<section class="vnscene ${who==='nex'?'evil':''}"><div class="vnbg"></div><div class="vnchar" key="${s.i}">${who===NOVA?novaAv(s.lines[s.i][2]):AVM[who]&&(s.lines[s.i][2]||!CARDS[who])?capAv(who,s.lines[s.i][2]):heroArt(who,{full:1})}</div>
 <div class="vnbox ${who===SYS?'caption':'speech'}"><span class="who ${who==='nex'?'villain':who===SYS?'sys':who===NOVA?'nova':''}">${who===SYS?TX('ระบบ'):who==='nex'?TX('เน็กซ์คอร์'):who===NOVA?'NOVA':who==='c37'?TX('หมายเลข 37'):CARDS[who].n}</span><p>${E(cRep(TX(txt)))}</p><div class="row end"><span class="sub">${S.isTut?TX('บทนำ'):S.rift?'DAILY RIFT':'DRIFT RUN'} · ${s.i+1}/${s.lines.length}</span><span class="sp"></span><button class="btn sm" data-a="sskip">${TX("ข้าม")}</button><button class="btn main" data-a="snext">${s.i<s.lines.length-1?TX('ต่อไป'):TX('ไปกันเลย!')}</button></div></div></section>`},
map(){const run=S.run,i=run.room,opts=run.opts[i]||[run.path[i]];return track()+`
 <div class="stats"><span>${TX("เลือด")} <b>${run.hp}/${run.max}</b></span><span>${TX("หน่วย")} <b>${run.deck.length}</b> ${TX("ใบ")}</span><span>SYNC <b>${run.sync}%</b></span><span>${TX("คะแนน")} <b class="goldt">${run.score}</b></span></div>
 <h2>${TX("ห้องที่")} ${i+1}: ${opts.length>1?TX('เลือกเส้นทาง'):TX('ประตูเดียว')}</h2>${run.field&&run.field[i]?(fe=>`<div class="fieldnote" style="--ec:${ELEM[fe].c}"><b>${ELEM[fe].i} ${TX("สนาม")}${ELEM[fe].f}</b> ${TX("ตัวละครธาตุ")}${ELEM[fe].n}${TX("แรงขึ้น 10% · ในเด็คคุณมี")} ${run.deck.filter(k=>CARDS[k].el===fe).length} ${TX("ใบ")}</div>`)(run.field[i]):''}<div class="doors">${opts.map(t=>`<button class="door d-${t}" data-a="enter" data-t="${t}"><span class="dico">${ICO[DOORICO[t]]}</span><b>${TY[t][0]}</b><span class="sub">${TY[t][1]}</span></button>`).join('')}</div>`},
fight(){const {p,foe}=S.f,ghost=!foe.pat,it=intentOf(foe),tut=tutStep(),full=S.run.sync>=100;
 const st=f=>[f.blk?`<span class="chip blue">${ICO.def} ${f.blk}</span>`:'',f.weak?`<span class="chip">${TX("อ่อนแรง")} ${f.weak}</span>`:'',f.buff?`<span class="chip red">${TX("ทีม +")}${f.buff}</span>`:'',f.charged?`<span class="chip gold">${TX("ชาร์จอยู่")}</span>`:'',f.str?`<span class="chip red">${TX("คลั่ง +")}${f.str}</span>`:''].join(' ');
 return(S.isTut?'':track(1))+`${isFinite(S.f.lim)?`<div class="tlim ${S.f.od?'od':''}"><b class="tli">⏱</b><div class="tlw"><i id="tlb" style="width:${Math.max(0,S.f.lim-S.f.time)/S.f.lim*100}%"></i></div><b id="tlt">${S.f.od?'OVERDRIVE':Math.ceil(Math.max(0,S.f.lim-S.f.time))+TX(' วิ')}</b></div>`:''}<section class="stagewrap ${foe.stun?'fev':''}">${foe.stun?`<div class="fever"><b>FEVER!</b><span>${TX("แตะศัตรูรัวๆ")} <b id="fvc">${S.f.taps||0}</b> HIT${S.f.fmax?' · MAX!':` · ${FVMAX} = MAX`}</span></div>`:''}<div id="ammoui" class="ammoui" aria-label="ammo"></div><div id="slot" class="slot ${FX.ok?'':'nofx'}">${FX.ok?'':`<div class="fallback">${ghost?heroArt(foe.face,{tint:1}):foeArtHTML(foe.m)}</div>`}</div>
 <div class="sui top"><div class="foeinfo"><span class="foename"><b class="ftag foe">☠ ${TX('ศัตรู')}</b>${S.f.type==='boss'?'<b class="ftag boss">BOSS</b>':S.f.type==='elite'||S.f.type==='ghost'?'<b class="ftag">ELITE</b>':''}${E(foe.name)}</span>${foeMeter(foe,S.f.type)}<div class="row tight">${st(foe)}</div>${foe.bmax?`<div class="brk ${foe.stun?'on':''}"><span>BREAK</span>${foe.stun?TX('<b>มึนงง!</b>'):Array.from({length:foe.bmax},(_,k)=>`<i class="${k<foe.brk?'f':''}"></i>`).join('')}</div>`:''}</div>
 <div class="bubble"><span class="intent" style="--c:${it.c}">${it.h}</span><span class="isub">${it.t}</span><div class="ftimer ${foe.stun?'stun':''}"><i id="ftb" style="width:${Math.min(1,foe.stun?foe.stunT/STUN:foe.t/(foe.T||6))*100}%"></i></div><span class="ftt" id="ftt"></span></div></div>
 ${ghost?`<div class="sui habit">${habitBox(foe.h)}</div>`:''}${EL.cur?`<div class="fieldfx" style="--fc:${ELEM[EL.cur].c}"></div><div class="sui fieldbar" style="--ec:${ELEM[EL.cur].c}">${ELEM[EL.cur].i} ${TX("สนาม")}${ELEM[EL.cur].f} ${TX("· ธาตุ")}${ELEM[EL.cur].n} +10%</div>`:''}<div class="sui ticker">${S.log.slice(-2).join('<br>')}</div>${S.elPop?`<div class="elpop">${TX("ธาตุชนะทาง")} ${S.elPop}</div>`:''}${S.linkPop?`<div class="linkpop">LINK${S.linkPop>1?' ×'+S.linkPop:''}!</div>`:''}</section>
 ${tut?`<div class="coach tutc ${tut.hl==='.foeinfo'||tut.hl==='#slot'?'bot':''}">${novaAv(tut.m)}<div><small class="tstep">${TX('ขั้น')} ${S.tut+1}/${TUT.length}</small>${tut.t}${tut.next?`<div><button class="btn main sm" data-a="tutnext">${TX('เข้าใจแล้ว')} ▶</button></div>`:''}</div></div>`:''}
 <div class="sync ${full?'full':''}"><b>${TX("เกจทีม")}</b><div class="syncw"><div class="syr ${full?'max':''}"><i class="sp-plg"></i><div class="ubar ${full?'max':S.run.sync>=80?'near':''}" style="--p:${S.run.sync}%"><i class="rb"></i><i class="bub"></i><i class="sg"></i><i class="gl"></i>${full?'<b class="umax">MAX!!</b>':''}<span class="ulv">${Math.floor(S.run.sync/25)}/4</span></div><i class="sp-ndl"></i></div><span class="chain">${S.f.chain?`LINK ×${S.f.chain}`:TX('ต่อ LINK เพื่อเติม')}</span></div><button class="btn gold sm ult" data-a="sync" ${full&&!S.busy?'':'disabled'}>${full?TX('⚡ ท่าไม้ตาย!'):TX('ท่าไม้ตาย')}</button></div>
 <section class="glass me"><div class="row tight"><b>${TX("หน่วย ASTRA")}</b>${capId()&&!S.isTut&&UNL().cap?`<span class="chip capc" title="${E(capTxt(capId()))}">👑 ${CARDS[capId()].n}</span>`:''}${S.f.sty&&S.f.sty.k==='blitz'&&S.f.mom?`<span class="chip red">MOMENTUM ×${S.f.mom}</span>`:''}${S.f.sty&&S.f.sty.k==='bastion'?`<span class="chip blue">COUNTER ${S.f.cc||0}/3</span>`:''}${st(p)}<span class="sp"></span><button class="btn sm" data-a="pause">${S.paused?TX('▶ เล่นต่อ'):TX('⏸ หยุด')}</button></div>
 ${php(p)}

 <div class="hand fan">${p.hand.map((id,k)=>cardHTML(id,`data-a="play" data-i="${k}"`,{dis:cardDis(p,k,tut),ready:linkReady(p,id)&&!cardDis(p,k,tut),lsoon:linkReady(p,id),tut:tut&&tut.need===id,go:S.playing===k,chg:p.ch[k]||0,foeEl:foe.el,field:EL.cur,full:(p.ch[k]||0)>=1})).join('')}</div>
 ${nextQ(p)}${S.paused?`<div class="pausebox"><b>${TX("หยุดชั่วคราว")}</b><button class="btn main big" data-a="pause">${TX("▶ เล่นต่อ")}</button></div>`:''}</section>`},
reward(){return(S.free?'':track())+(S.rescued?rescueBox(S.rescued):'')+(S.armDrop?`<div class="rescue arm"><span class="aico">${ARMS[S.armDrop.t].i}</span><div><b>${TX("ได้อาวุธจากหัวหน้า!")}</b> ${ARMS[S.armDrop.t].n} ${'★'.repeat(S.armDrop.r+1)} <span class="sub">${S.armDrop.note}</span></div></div>`:'')+(S.camp&&S.loot?`<p class="center sub">⚙ +${S.loot.sc}${S.loot.cr?` · 💠 +${S.loot.cr}`:''} · EXP +${S.loot.xp}</p>`:'')+(S.gateOk!=null?`<p class="center"><b>${S.gateOk?TX('ผ่านประตูเวลา! O₂ +20'):TX('ไม่ทันเวลา ประตูปิดแล้ว')}</b></p>`:'')+`<h2 class="shout">${S.free?TX('ซองฟรี!'):TX('ชนะ!')} ${S.rewPerm?TX('หัวหน้าปล่อยตัวลูกเรือ เลือก 1 คนเข้าทีมถาวร'):TX("เลือกกำลังเสริม 1 คน")}</h2><p class="sub center">${S.rewPerm?TX('คนที่เลือกจะเข้าร่วมทีมถาวรและใส่ในเด็ครอบนี้ทันที (ถ้ามีอยู่แล้วได้ดาวเพิ่ม)'):TX("กำลังเสริมช่วยเฉพาะภารกิจนี้ (ใส่เพิ่มในเด็คของรอบนี้) · ลูกเรือถาวรได้จากหัวหน้า ลูกเรือถูกควบคุม และศูนย์สรรหา")}</p><div class="hand reveal">${S.rew.map(id=>cardHTML(id,`data-a="take" data-id="${id}"`)).join('')}</div>
 <div class="row" style="margin-top:14px"><button class="btn" data-a="skip">${TX("ข้าม (หน่วยเล็ก จั่วใบเก่งบ่อยขึ้น)")}</button></div>`},
rest(){const run=S.run;return track()+`<h2>${TX("จุดพัก")}</h2><div class="row"><button class="btn main big" data-a="heal">${TX("ฟื้นเลือด +")}${Math.round(run.max*.3)}</button></div><h2>${TX("หรือนำการ์ดออกจากสำรับ 1 ใบ")}</h2><div class="hand">${run.deck.map((id,k)=>cardHTML(id,`data-a="remove" data-i="${k}"`)).join('')}</div>`},
tutdone(){return`<section class="glass tdone"><h2 class="shout clear">${TX('ฝึกเสร็จแล้ว!')}</h2><p class="sub">${TX('สรุปสั้นๆ จำแค่นี้พอ')}</p><ol class="tsum"><li><b>🔫 ${TX('ใช้การ์ด = ได้กระสุน')}</b> ${TX('ไม่ใช้การ์ด ปืนก็ยิงไม่ออก')}</li><li><b class="rc-atk">${TX('โจมตี')}</b> ${TX('ตอนศัตรูยังไม่ตี / อยากให้ศัตรูมึนเร็ว')}</li><li><b class="rc-def">${TX('ป้องกัน')}</b> ${TX('ตอนแถบแดงศัตรูใกล้เต็ม แล้วปัดสวนตอนวงแดงชนวงขาว')}</li><li><b class="rc-sup">${TX('สนับสนุน')}</b> ${TX('ตอนเลือดน้อย หรือหยอดต่อ LINK')}</li><li><b>⭐ FEVER</b> ${TX('กระสุนไม่จำกัด ยิงรัวได้เลย ดาเมจ ×1.5')}</li></ol><p class="sub">${TX('ระบบอื่นๆ จะค่อยๆ ปลดล็อกพร้อมคำอธิบายระหว่างเดินทาง')}</p><div class="row"><button class="btn main big" data-a="tutgo">${TX('ไปห้องควบคุม ▶')}</button></div></section>`},
end(){const run=S.run,wins=S.report.filter(x=>x.win).length;return(S.alive?`<h2 class="shout clear">MISSION CLEAR!</h2>`:`<h2 class="shout fail">${TX("ถอยทัพที่ห้อง")} ${run.room+1}</h2>`)+`
 <section class="glass"><table>${run.parts.map(([l,v])=>`<tr><td>${E(l)}</td><td>+${v}</td></tr>`).join('')}<tr class="mine"><td>${TX("รวม")}${S.practice?TX(' (ซ้อม ไม่นับอันดับ)'):''}</td><td>${run.score.toLocaleString()}</td></tr></table></section>
 <section class="glass rew"><h2>${TX("รางวัลภารกิจ")}</h2><table>${S.crG.map(([l,v])=>`<tr><td>${E(l)}</td><td>⚙ +${v}</td></tr>`).join('')}<tr class="mine"><td>${TX("รวม (มีอยู่")} ${(P.mat.scrap||0).toLocaleString()})</td><td>⚙ +${S.crG.reduce((a,x)=>a+x[1],0)}</td></tr></table>
 </section>
 <section class="glass"><h2>${TX("การเติบโตของหน่วย")}</h2><div class="squad">${S.growth.map(g=>`<div class="mem" style="--rc:${RAR[CARDS[g.id].r][1]}">${heroArt(g.id)}<div><b>${CARDS[g.id].n}</b> <span class="sub">+${g.gain} EXP</span>${g.after>g.before?`<div class="lvup">LEVEL UP! Lv${g.before} → Lv${g.after}</div><div class="sub">${statLine(g.id,g.before,g.after)}</div><div class="sub">"${E(CARDS[g.id].q)}"</div>`:`<div class="sub">Lv${g.after}</div>`}${bar(xpBar(g.id),1,'gold')}</div></div>`).join('')}</div></section>
 <section class="glass"><h2>${TX("นิสัยวันนี้ กลายเป็นเงาของคุณ")}</h2>${habitBox(S.me.h)}<p>${TX("ระหว่างคุณทำงาน เงาของคุณชนะ")} <b class="goldt">${wins}/10</b> ${TX("(รวมในรางวัลด้านบนแล้ว)")}</p><div class="note">${TX("ผลจำลองจากการให้เงาสู้กันอัตโนมัติ")}</div></section>
 ${S.practice?'':`<section class="glass"><h2>${TX("อันดับวันนี้")}</h2>${board(run.score)}</section>`}<div class="row"><button class="btn main big" data-a="home">${TX("กลับหน้าแรก")}</button></div>`},
deck(){const d=S.dk;const dpanel=(id,k)=>{if(!id)return`<div class="dpan empty" style="--k:${k}"><span class="dpe">+</span><small class="dpe">${TX('ว่าง')}</small></div>`;const c=CARDS[id],cap=UNL().cap&&capId()===id;
 return`<button class="dpan r${c.r} ${cap?'cap':''}" style="--k:${k};--c:${ROLE[c.role].h};--rc:${RAR[c.r][1]}" data-a="drem" data-i="${k}"><div class="dpi">${focusImg(id,1.3)}</div><i class="dpg"></i><span class="dpr">${RAR[c.r][0]}</span>${cap?'<span class="dpc">👑 CAPTAIN</span>':''}<span class="tinfo" data-a="card" data-id="${id}">i</span><div class="dpn"><small class="dpo">${String(k+1).padStart(2,'0')}</small><b>${E(c.n)}</b><small>Lv${lvl(id)} · ${ROLE[c.role].n}</small></div></button>`};const capBox=()=>{const c=capId();return`<section class="glass capbox ${S.capPick?'pick':''}"><div class="capl">${c?tile(c,{cls:'capt'}):`<div class="tile empty">👑</div>`}</div><div class="capr"><b>👑 ${TX('กัปตัน')}${c?` · ${CARDS[c].n}`:''}</b><p class="sub">${c?`${TX('ท่าไม้ตาย')}: <b>${CARDS[c].sk}</b><br>${capTxt(c)}`:TX('ยังไม่ได้เลือกกัปตัน')}</p><p class="sub capnote">${TX('กัปตันไม่ลงมาในมือ แต่เป็นเจ้าของท่าไม้ตายและให้สกิลพิเศษทั้งทีม')}</p><button class="btn sm ${S.capPick?'gold':''}" data-a="cappick">${S.capPick?TX('แตะการ์ดในคลังด้านล่างเพื่อเลือก'):TX('👑 เปลี่ยนกัปตัน')}</button></div></section>`};const cnt=id=>d.filter(x=>x===id).length;const RIC={atk:'⚔',def:'⛨',sup:'✚'},SL=[[33.8,80.1,56.2,8.2,1],[66.5,80.1,56.2,8.2,1],[25.1,72.9,50.5,7.4,1],[75.4,72.9,50.5,7.4,1],[32.6,62.5,43.6,6.2,0],[67.7,62.5,43.6,6.2,0],[40.3,58.6,40.6,5.8,0],[60,58.6,40.6,5.8,0]];
 const capsule=(id,k)=>{const [x,by,ty,w,f]=SL[k],pos=`left:${x}%;top:${ty}%;width:${w}%;height:${by-ty}%`,tg=f?`left:${x}%;top:${by+.8}%`:`left:${x}%;bottom:${100-ty+(k<6?10:1)}%`;if(!id)return`<div class="tcap empty ${f?'fr':'bk'}" style="${pos}"><span class="tpl">+</span></div><span class="ttag empty ${f?'fr':'bk'}" style="${tg}">${TX('ว่าง')}</span>`;const c=CARDS[id],src=heroImg(id,{full:1});
 return`<button class="tcap ${f?'fr':'bk'} r${c.r}" style="${pos};--c:${ROLE[c.role].h};--k:${k}" data-a="drem" data-i="${k}">${src?`<img src="${src}" alt="" draggable="false">`:heroArt(id)}<i class="tro">${RIC[c.role]}</i></button><span class="ttag ${f?'fr':'bk'}" style="${tg};--c:${ROLE[c.role].h};--rc:${RAR[c.r][1]}"><b>${E(c.n)}</b><small>Lv.${lvl(id)} · ${ROLE[c.role].n}</small><i class="tri">${RIC[c.role]}</i><span class="tinfo" data-a="card" data-id="${id}">i</span></span>`};
 const cid=UNL().cap?capId():null,cs=cid&&heroImg(cid,{full:1});
 return`${backBar(TX('ลูกเรือ'))}<div class="tteam"><div class="tsw"><div class="tstage">${Array.from({length:8},(_,k)=>capsule(d[k],k)).join('')}
 ${cid?`<button class="tcpt" data-a="card" data-id="${cid}"><span class="tcb">⚡ CAPTAIN</span>${cs?`<img src="${cs}" alt="" draggable="false">`:heroArt(cid)}</button>`:`<div class="tcpt lock"><span class="tcb">${UNL().cap?'👑 '+TX('ยังไม่มีกัปตัน'):'🔒 CAPTAIN'}</span></div>`}</div></div>
 <div class="tui"><div class="thead"><h2>${TX("จัดเด็ค (")}${d.length}/8)</h2><div class="tlg"><span style="--c:${ROLE.atk.h}"><i>${RIC.atk}</i>${ROLE.atk.n}</span><span style="--c:${ROLE.def.h}"><i>${RIC.def}</i>${ROLE.def.n}</span><span style="--c:${ROLE.sup.h}"><i>${RIC.sup}</i>${ROLE.sup.n}</span></div></div>
 <div class="tright"><span class="bpchip tbpc">${TX("BP รวม")} <b>${deckBP(d).toLocaleString()}</b></span><div class="tbtns"><button class="btn gold" data-a="dauto" data-m="bp">${TX("⚡ จัดอัตโนมัติ (BP สูงสุด)")}</button><button class="btn" data-a="dauto" data-m="today">${TX("🗺️ แนะนำสำหรับด่านวันนี้")}</button>${S.dkPrev?`<button class="btn sm" data-a="dundo">${TX("↩ ย้อนกลับ")}</button>`:''}</div>
 ${UNL().cap?`<section class="tcmd ${S.capPick?'pick':''}"><div class="tch">Captain Command</div>${cid?`<div class="tsk"><span class="tski">${heroArt(cid)}</span><div><small>${TX('ท่าไม้ตาย')}</small><b>${E(CARDS[cid].sk)}</b></div></div><p>${capTxt(cid)}</p>`:`<p>${TX('ยังไม่ได้เลือกกัปตัน')}</p>`}<p class="tcn">${TX('กัปตันไม่ลงมาในมือ แต่เป็นเจ้าของท่าไม้ตายและให้สกิลพิเศษทั้งทีม')}</p><button class="btn sm ${S.capPick?'gold':''}" data-a="cappick">${S.capPick?TX('แตะการ์ดในคลังด้านล่างเพื่อเลือก'):TX('👑 เปลี่ยนกัปตัน')}</button></section>`:`<p class="sub lockl tcmd">🔒 ${TX('การ์ดกัปตันปลดล็อกเมื่อเคลียร์ดาวอิกนิส')}</p>`}</div></div></div>
 ${S.dkNote?`<p class="toastm">${S.dkNote}</p>`:''}<p class="sub dphint">${TX('แตะแคปซูลเพื่อนำตัวละครออกจากเด็ค · แตะ i เพื่อดูรายละเอียด · ช่วยลูกเรือคนเดิมซ้ำจะได้ดาว (สูงสุด ★10)')}</p>
 <div class="row"><button class="btn main big" data-a="dsave" ${d.length===8?'':'disabled'}>${TX("บันทึกเด็ค")}</button><button class="btn" data-a="home">${TX("กลับ")}</button>${S.msg?`<span class="sub">${E(S.msg)}</span>`:''}</div>
 <h2>${TX("คลังการ์ด (แตะเพื่อใส่เด็ค)")}</h2><div class="coll">${ALLIDS.slice().sort((a,b)=>(P.own[b]?1:0)-(P.own[a]?1:0)||bp(b)-bp(a)).map(id=>tile(id,{attr:`data-a="dadd" data-id="${id}"`,cls:(cnt(id)?'used ':'')+(!P.own[id]||d.length>=8||cnt(id)>=deckLim(id)?'dim':''),cnt:P.own[id]&&cnt(id)?TX('อยู่ในเด็ค'):null})).join('')}</div>`},
card(){const id=S.cid,c=CARDS[id],st=cardStats(id),n=stars(id),rl=P.rolls[id]||[],fav=favArm(id),cur=P.eq[id],keys=Object.keys(P.arms).sort((a,b)=>armVal(b,id)-armVal(a,id));
 return`<div class="row"><button class="btn sm" data-a="${S.back||'deck'}">${TX("← กลับ")}</button><h2>${c.n}</h2><span class="bpchip">BP <b>${bp(id).toLocaleString()}</b></span></div>
 <section class="glass cdet"><div class="cdl">${cardHTML(id,'')}</div><div class="cdr"><div class="starrow">${Array.from({length:10},(_,k)=>`<i class="${k<n?'on':''} ${k===4||k===9?'big':''}">★</i>`).join('')}</div><p class="sub">${TX("ดาว")} ${n}${TX("/10 · ได้การ์ดซ้ำอีก")} ${Math.max(0,10-n)} ${TX("ใบจะเต็ม · ทุกดาวพลังโจมตี +4% · ดาว 5 กรอบทองและท่าไม้ตาย +10% · ดาว 10 ตื่นรู้ พลังโจมตี +10%")}</p>
 <table class="stt">${Array.from({length:n},(_,k)=>({k:k===4?'s5':k===9?'s10':'atk',v:4})).map((x,k)=>`<tr><td>★${k+1}</td><td>${x.k==='s5'?TX('กรอบทอง · ท่าไม้ตาย +10%'):x.k==='s10'?TX('ตื่นรู้ · พลังโจมตี +10%'):`${STN[x.k]} +${x.v}%`}</td></tr>`).join('')||TX('<tr><td colspan=2 class="sub">ยังไม่มีดาว</td></tr>')}</table>
 <h3>${TX("ค่าพลังรวม")}</h3><div class="sttags">${['atk','crc','crd','chg','lnk'].map(k=>`<span class="chip">${STN[k]} +${Math.round(st[k]*1000)/10}%</span>`).join('')}</div></div></section>
 <section class="glass"><h2>${TX("อุปกรณ์")}</h2><p class="sub">${TX("อาวุธ เกราะ และแกนพลังงานอัปเกรดได้ที่ยาน ARK")} · ${ARMS[fav].i} ${ARMS[fav].n} +${(P.gear[id]||{}).w||0}</p>${UNL().ark?`<button class="btn gold" data-a="ark">${TX("ไปยาน ARK")}</button>`:''}</section>`},
shop(){const f=S.sf||'all',r=S.shopRes,ids=IDS.filter(id=>shopOK(id)&&(f==='all'||(f==='new'?!P.own[id]:CARDS[id].role===f))).sort((a,b)=>dealOn(b)-dealOn(a)||(P.own[a]?1:0)-(P.own[b]?1:0)||CARDS[a].r-CARDS[b].r||shopCost(a)-shopCost(b));
 const fb=(k,t)=>`<button class="btn sm ${f===k?'on':''}" data-a="sfilt" data-f="${k}">${t}</button>`;
 return`${backBar(TX('ศูนย์สรรหาลูกเรือ'))}<section class="glass pawv pawtop">${pawShop()}</section><section class="glass shopv"><div class="row"><h2>${TX('ศูนย์สรรหาลูกเรือ')}</h2><span class="sp"></span><span class="chip gold">⚙ ${(P.mat.scrap||0).toLocaleString()}</span></div>
 <p class="sub">${TX('ไม่มีการสุ่ม เลือกคนที่อยากได้แล้วใช้เศษซากยานแลกได้เลย · ซื้อซ้ำคนเดิม = ได้ดาวเพิ่ม (ถูกลง 40%) · ลูกเรือระดับบอสต้องช่วยบนดาวก่อน · กัปตัน CPT ได้จากการเคลียร์ดาวเท่านั้น')}</p>
 <div class="row sfil">${fb('all',TX('ทั้งหมด'))}${fb('new',TX('ยังไม่มี'))}${fb('atk',ICO.atk+ROLE.atk.n)}${fb('def',ICO.def+ROLE.def.n)}${fb('sup',ICO.sup+ROLE.sup.n)}</div>
 ${r?`<div class="shopres"><div class="srart">${heroArt(r.id)}</div><div><b>${E(CARDS[r.id].n)}</b> <span class="chip gold">${E(r.note)}</span></div></div>`:''}
 <div class="shopg">${ids.map(id=>{const c=shopCost(id),mx=(P.own[id]||0)>=STARMAX+1,can=(P.mat.scrap||0)>=c&&!mx;return`<div class="shopi ${dealOn(id)?'deal':''}">${dealOn(id)?'<span class="dribbon">-50%</span>':''}${tile(id)}<button class="btn sm ${can?'main':''}" data-a="buy" data-id="${id}" ${can?'':'disabled'}>${mx?TX('ดาวเต็ม'):`${P.own[id]?'★+1':TX('รับเข้าทีม')} · ⚙${c.toLocaleString()}`}</button></div>`}).join('')}</div></section>`},
help(){return`<section class="glass"><h2>${TX("วิธีเล่นใน 30 วินาที")}</h2>${guide()}<h2>${TX("ธาตุ")}</h2>${EL.chart()}<p class="sub">${TX("ไม่ชอบกดจังหวะ? เปิด")} "${TX("โหมดช่วยกดจังหวะ")}" ${TX("ในหน้าแรก")}</p><div class="row"><button class="btn main" data-a="closehelp">${TX("ปิด")}</button></div></section>`}};
// ----- v16 intro video: NEW GAME's click is the gesture that lets it play with sound; if the browser still blocks it, play muted + offer a tap -----
function introRun(){const v=document.querySelector&&document.querySelector('#introv');if(!v||window.__auto)return act('introend');
 v.muted=!!P.mute;v.onended=v.onerror=()=>act('introend');const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(()=>act('introend'));const b=document.querySelector('#app .intro-snd');if(b&&!P.mute)b.hidden=false})}
function introStop(){const v=document.querySelector&&document.querySelector('#introv');if(v){v.onended=v.onerror=null;v.pause();v.removeAttribute('src');v.load()}}
// ----- v15 opening crawl: size the scroll to the text, then hand over to the story -----
function crawlRun(){clearTimeout(crawlRun.t);const el=document.querySelector&&document.querySelector('#app .cr-text');if(!el||window.__auto){crawlRun.t=setTimeout(()=>act('crawlend'),window.__auto?10:0);return}
 const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,h=el.offsetHeight,vh=innerHeight,dist=h+vh*1.35,dur=Math.max(38,dist/34);
 el.style.setProperty('--cr-d',(-dist)+'px');el.style.animationDuration=dur+'s';if(rm){el.classList.add('still')}
 crawlRun.t=setTimeout(()=>act('crawlend'),rm?60000:(dur+5.2)*1000)}
// ----- v15 ambient space music for every screen outside battle (WebAudio synth, no files) -----
const AMB=(()=>{let bus=null,lp=null,dl=null,lfo=null,timer=null,nextC=0,nextB=0,ci=0;const mf=n=>440*Math.pow(2,(n-69)/12);
 const CH=[[38,[0,7,15,22,26]],[34,[0,7,16,21,26]],[36,[0,7,14,19,27]],[33,[0,7,15,22,24]]],BL=[74,77,79,81,84,86,89,91];
 function pad(t,root,v){const a=AC;for(const k of v){for(const det of[-7,7]){const o=a.createOscillator(),g=a.createGain();o.type=k<10?'triangle':'sawtooth';o.frequency.value=mf(root+12+k);o.detune.value=det;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k<10?.05:.022,t+3.2);g.gain.setValueAtTime(k<10?.05:.022,t+7);g.gain.linearRampToValueAtTime(0,t+11);o.connect(g);g.connect(lp);o.start(t);o.stop(t+11.1)}}
  const s=a.createOscillator(),sg=a.createGain();s.type='sine';s.frequency.value=mf(root);sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(.09,t+2.5);sg.gain.linearRampToValueAtTime(0,t+10.5);s.connect(sg);sg.connect(bus);s.start(t);s.stop(t+10.6)}
 function bell(t){const a=AC,n=BL[Math.floor(Math.random()*BL.length)],o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain();o.type='sine';o2.type='sine';o.frequency.value=mf(n);o2.frequency.value=mf(n)*2.76;
  const v=.025+Math.random()*.03;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+3.2);o.connect(g);o2.connect(g);g.connect(dl);g.connect(bus);o.start(t);o2.start(t);o.stop(t+3.3);o2.stop(t+3.3)}
 function tick(){if(!AC||!bus)return;const t=AC.currentTime;while(nextC<t+1.2){const[r,v]=CH[ci++%4];pad(nextC,r,v);nextC+=8}
  while(nextB<t+1.2){bell(nextB);nextB+=1.6+Math.random()*3.4}}
 const want=()=>gestured&&pageOn&&P.music&&!P.mute&&S.screen!=='fight'&&S.screen!=='intro'&&!window.__auto;
 return{playing:()=>!!timer,start(){if(timer||!want())return;const a=ac();if(!a)return;
   bus=a.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(.5,a.currentTime+3);bus.connect(a.destination);
   lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=4;lp.connect(bus);
   lfo=a.createOscillator();const lg=a.createGain();lfo.frequency.value=.06;lg.gain.value=450;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
   dl=a.createDelay(2);dl.delayTime.value=.47;const fb=a.createGain();fb.gain.value=.5;const dlp=a.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2400;dl.connect(dlp);dlp.connect(fb);fb.connect(dl);dlp.connect(bus);
   nextC=a.currentTime+.05;nextB=a.currentTime+1.5;ci=Math.floor(Math.random()*4);tick();timer=setInterval(tick,400)},
  stop(){if(!timer)return;clearInterval(timer);timer=null;const b=bus,l=lfo;bus=null;try{const t=AC.currentTime;b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>{try{b.disconnect();l.stop()}catch(e){}},1400)}catch(e){}},
  sync(){want()?this.start():this.stop()}}})();
// ----- typewriter story text with retro blips -----
function typeOn(){clearInterval(typeOn.t);typeOn.busy=false;if(window.__auto||typeof document==='undefined'||!document.querySelector)return;const el=document.querySelector('#app .vnbox p');if(!el)return;
 const full=el.textContent,seg=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(full)].map(x=>x.segment):[...full];
 const who=S.story&&S.story.lines[S.story.i]&&S.story.lines[S.story.i][0],pf=who===SYS?330:who==='nex'?160:who===NOVA?1250:620+((hsh(String(who))%5)*55),wf=who==='nex'?'sawtooth':who===SYS?'triangle':'square';
 let k=0;el.textContent='';el.classList.add('typing');typeOn.busy=true;
 typeOn.finish=()=>{clearInterval(typeOn.t);el.textContent=full;el.classList.remove('typing');typeOn.busy=false};
 typeOn.t=setInterval(()=>{if(!el.isConnected){clearInterval(typeOn.t);typeOn.busy=false;return}k++;el.textContent=seg.slice(0,k).join('');const ch=seg[k-1]||'';if(k%2===1&&/\S/.test(ch)&&!/[.,!?…·]/.test(ch))tone(pf*(1+((k*7)%3)*.04),.035,wf,.035);if(k>=seg.length)typeOn.finish()},32)}
// ===== v21 save slots: 5 separate saves (localStorage ddr3-slot-1..5), each exportable/importable as its own .json file.
// A mid-run save keeps the run as it was on the last map/path screen (start of the current room), so a fight in progress restarts from its door.
const SLOTN=5,slotK=i=>'ddr3-slot-'+i;let SVCK=null;
function ckRun(){const s=S.screen;if(S.run&&!S.isTut&&(s==='map'||s==='cmap')){try{SVCK=JSON.stringify(S)}catch(e){SVCK=null}}else if((!S.run&&s!=='settings'&&s!=='slots')||['cend','end','tutdone'].includes(s))SVCK=null}
const curBP=()=>{try{return deckBP(deckOk(P.deck||[])?P.deck:DEF_DECK)}catch(e){return 0}};
function slotData(){return{v:1,t:Date.now(),bp:curBP(),P:JSON.parse(JSON.stringify(P)),S:SVCK?JSON.parse(SVCK):null}}
function slotInfo(d){const p=d.P||{},c=p.camp||{},s=d.S,bpn=d.bp||0;
 const where=s&&s.run?(s.camp&&PLANETS[s.run.pi]?`${TX(PLANETS[s.run.pi].n)} · ${TX('ชั้น')} ${s.run.at?s.run.at[0]+1:0}/${s.run.G.length}`:`Daily Rift · ${TX('ห้อง')} ${Math.min((s.run.room||0)+1,7)}/7`):`${TX('ที่ห้องควบคุม')} · ${TX('เคลียร์ดาว')} ${(c.clear||[]).length}/${PLANETS.length}`;
 return{date:new Date(d.t).toLocaleString(),where,run:c.clone||1,bp:bpn}}
function slotMigrate(){try{if(localStorage.getItem('ddr3-slots-mig'))return;localStorage.setItem('ddr3-slots-mig','1');let any=0;for(let i=1;i<=SLOTN;i++)if(localStorage.getItem(slotK(i)))any=1;if(!any&&P.camp&&P.camp.open)LS.set(slotK(1),{v:1,t:Date.now(),bp:curBP(),P:JSON.parse(JSON.stringify(P)),S:null})}catch(e){}}
slotMigrate();
function slotOk(d){return d&&typeof d==='object'&&d.P&&typeof d.P==='object'&&d.P.camp}
function slotLoad(d){Object.keys(P).forEach(k=>delete P[k]);Object.assign(P,JSON.parse(JSON.stringify(d.P)));saveP();SVCK=d.S?JSON.stringify(d.S):null;S=d.S?JSON.parse(SVCK):{screen:'home'};SFX.rare&&SFX.rare();render();window.scrollTo&&window.scrollTo({top:0})}
function slotAct(a,b){const i=+b.i||0,cur=i?LS.get(slotK(i)):null;
 if(a==='sv_open'){S={screen:'slots',from:b.from||S.from||null};return render()}
 if(a==='sv_back'){S={screen:'settings',from:S.from};return render()}
 if(a==='sv_resume'){if(!SVCK)return;S=JSON.parse(SVCK);return render()}
 if(a==='sv_no'){S.svq=null;return render()}
 if(a==='sv_save'){if(cur&&!(S.svq&&S.svq.i===i&&S.svq.k==='save')){S.svq={i,k:'save'};return render()}LS.set(slotK(i),slotData());S.svq=null;S.msg=`${TX('บันทึกลง Slot')} ${i} ${TX('แล้ว')}`;SFX.rare&&SFX.rare();return render()}
 if(a==='sv_load'){if(!slotOk(cur))return;if(!(S.svq&&S.svq.i===i&&S.svq.k==='load')){S.svq={i,k:'load'};return render()}return slotLoad(cur)}
 if(a==='sv_del'){if(!cur)return;if(!(S.svq&&S.svq.i===i&&S.svq.k==='del')){S.svq={i,k:'del'};return render()}try{localStorage.removeItem(slotK(i))}catch(e){}S.svq=null;return render()}
 if(a==='sv_exp'){if(!cur)return;const u=URL.createObjectURL(new Blob([JSON.stringify(cur)],{type:'application/json'})),l=document.createElement('a');const dt=new Date(cur.t),pd=n=>String(n).padStart(2,'0');l.href=u;l.download=`driftrun-slot${i}-${dt.getFullYear()}${pd(dt.getMonth()+1)}${pd(dt.getDate())}-${pd(dt.getHours())}${pd(dt.getMinutes())}.json`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
 if(a==='sv_imp'){if(S.svq&&S.svq.i===i&&S.svq.k==='imp'&&S.svq.d){LS.set(slotK(i),S.svq.d);S.svq=null;S.msg=`${TX('นำเข้าไฟล์ลง Slot')} ${i} ${TX('แล้ว')}`;return render()}
  const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const x=f.files&&f.files[0];if(!x)return;const rd=new FileReader();rd.onload=()=>{let d=null;try{d=JSON.parse(rd.result)}catch(e){}if(!slotOk(d)){S.msg=TX('ไฟล์เซฟไม่ถูกต้อง');SFX.deny&&SFX.deny();return render()}if(!d.t)d.t=Date.now();if(LS.get(slotK(i))){S.svq={i,k:'imp',d};return render()}LS.set(slotK(i),d);S.msg=`${TX('นำเข้าไฟล์ลง Slot')} ${i} ${TX('แล้ว')}`;render()};rd.readAsText(x)};f.click();return}}
VIEWS.slots=function(){const q=S.svq,rows=[];for(let i=1;i<=SLOTN;i++){const d=LS.get(slotK(i)),ok=slotOk(d),inf=ok?slotInfo(d):null,ask=q&&q.i===i?q.k:null;
 const askT={save:TX('เขียนทับเซฟเดิมใน Slot นี้?'),load:TX('โหลด Slot นี้? ความคืบหน้าที่ยังไม่ได้เซฟจะหายไป'),del:TX('ลบเซฟใน Slot นี้?'),imp:TX('เขียนทับ Slot นี้ด้วยไฟล์ที่นำเข้า?')}[ask];
 rows.push(`<div class="svs ${ok?'':'empty'}"><div class="svh"><b>SLOT ${i}</b>${ok?`<small>${E(inf.date)}</small>`:`<small>${TX('ว่าง')}</small>`}</div>${ok?`<div class="svi"><span>🪐 ${E(inf.where)}</span><span>${TX('รอบที่')} #${inf.run}</span><span>${TX('ทีม')} BP ${inf.bp?inf.bp.toLocaleString():'-'}</span></div>`:''}
 ${ask?`<div class="row svq"><span>${askT}</span><button class="btn main sm" data-a="sv_${ask}" data-i="${i}">${TX('ยืนยัน')}</button><button class="btn sm" data-a="sv_no">${TX('ยกเลิก')}</button></div>`:`<div class="row"><button class="btn main sm" data-a="sv_save" data-i="${i}">💾 ${TX('บันทึก')}</button>${ok?`<button class="btn gold sm" data-a="sv_load" data-i="${i}">📂 ${TX('โหลด')}</button><button class="btn sm" data-a="sv_exp" data-i="${i}">⬇ ${TX('ส่งออกไฟล์')}</button>`:''}<button class="btn sm" data-a="sv_imp" data-i="${i}">⬆ ${TX('นำเข้าไฟล์')}</button>${ok?`<button class="btn sm" data-a="sv_del" data-i="${i}">🗑</button>`:''}</div>`}</div>`)}
 return`<div class="bkbar"><button class="btn sm" data-a="sv_back">${TX('← กลับ')}</button><b>${TX('บันทึก / โหลดเกม')}</b></div><section class="glass setl svl">${SVCK?`<p class="sub">${TX('กำลังอยู่ในภารกิจ: เซฟจะเก็บจุดเริ่มห้องปัจจุบัน (ถ้าอยู่กลางการต่อสู้ จะเริ่มการต่อสู้นั้นใหม่)')}</p>`:''}${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}${rows.join('')}<p class="sub">${TX('แต่ละ Slot เก็บแยกกันในเบราว์เซอร์นี้ · กด “ส่งออกไฟล์” เพื่อได้ไฟล์ .json แยกของแต่ละ Slot ไว้สำรองหรือย้ายเครื่อง')}</p></section>`};
function render(){ckRun();const run=S.run;EL.off=!UNL().el;document.getElementById('hdr').textContent=S.isTut?TX('บทเรียน'):S.camp?`${TX(PLANETS[run.pi].n)} · ${TX("ชั้น")} ${run.at?run.at[0]+1:0}/${run.G.length}`:!run?'DRIFT RUN':`${TX("ด่าน #")}${S.seed||TODAY}${S.practice?TX(' · โหมดซ้อม'):''}${run&&S.screen!=='home'?` ${TX("· ห้อง")} ${Math.min(run.room+1,7)}/7`:''}`;
 const sb=document.getElementById('snd');sb.textContent=P.mute?TX('🔇 เสียง: ปิด'):TX('🔊 เสียง: เปิด');sb.setAttribute('aria-pressed',String(!P.mute));const mb=document.getElementById('mus');if(mb){mb.textContent=P.music&&!P.mute?TX('🎵 เพลง: เปิด'):TX('🎵 เพลง: ปิด');mb.setAttribute('aria-pressed',String(P.music&&!P.mute));mb.classList.toggle('off',!P.music||P.mute)}sb.classList.toggle('off',P.mute);if(S.screen!=='fight'||S.help)MUS.stop();else if(!MUS.playing())MUS.start(musKind());AMB.sync();const view=S.help?'help':S.screen;app.dataset.view=view;if(document.body&&document.body.dataset)document.body.dataset.view=view==='home'&&P.camp.open?'bridge':view;app.innerHTML=VIEWS[view]();{const w=app.querySelector('.tsw');if(w&&w.scrollWidth>w.clientWidth)w.scrollLeft=(w.scrollWidth-w.clientWidth)/2}{const ho=app.querySelector&&app.querySelector('.holo');if(ho&&ho.scrollWidth>ho.clientWidth+4){const n=ho.querySelector('.hpl.next');if(n)ho.scrollLeft=parseFloat(n.style.left)/100*ho.scrollWidth-ho.clientWidth/2}}S.linkPop=0;S.elPop=0;
 if(view==='story')typeOn();if(view==='crawl')crawlRun();if(view==='intro')introRun();
 if(view==='fight'&&S.isTut){const t=tutStep();if(t&&t.hl&&document.querySelector){const el=document.querySelector('#app '+t.hl);if(el){el.classList.add('tuthl');if(el.scrollIntoView&&S.tutHl!==S.tut){S.tutHl=S.tut;el.scrollIntoView({block:'center',behavior:'smooth'})}}}}
 if(view==='fight'){if(FX.ok)FX.mount(document.getElementById('slot'));ehpLag();phpLag();tickUI()}
 if(view==='cmap'&&!window.__auto&&typeof setTimeout==='function')setTimeout(()=>{const el=document.querySelector&&document.querySelector('.cn.can');if(el&&el.scrollIntoView)el.scrollIntoView({block:'center',behavior:'smooth'})},60)}
// iPhone/iPad only allow tilt (parallax) after the player agrees, asked once from a tap
function askTilt(){try{const D=window.DeviceOrientationEvent;if(askTilt.done||!D||typeof D.requestPermission!=='function')return;askTilt.done=1;D.requestPermission().catch(()=>{})}catch(e){}}
async function act(a,b){ac();
 if(a==='play'){if(S.busy)return;return playCard(+b.i)}if(a==='pause'){if(S.busy)return;S.paused=!S.paused;SFX.click();return render()}if(a==='sync')return syncStrike();SFX.click();
 if(['start','practice','random','tut','camp','rift','opening','newgame'].includes(a))askTilt();
 if(a==='start'||a==='rift')newRun(TODAY,false);else if(a==='camp')campStart(+b.p,{dif:+b.d||0,train:b.tr||null});else if(a==='planet'){S={screen:'planet',pi:+b.p};render()}else if(a==='ark'){S={screen:'ark'};render()}else if(a==='gearup')gearUp(b.id,b.s);else if(a==='arkm'){S.arkm=b.k;render()}else if(a==='lsel'){S.lsel=b.id;render()}else if(a==='hsec'){S.hsec=b.k;render()}else if(a==='pawdeal'){S={screen:'shop',sf:'all'};render();window.scrollTo&&window.scrollTo({top:0})}else if(a==='shipup')shipUp(b.k);else if(a==='cnode')enterNode(+b.k,+b.j);else if(a==='noop')return;
 else if(a==='opening'){S={screen:'crawl'};render()}
 else if(a==='newgame'){S={screen:'intro'};render()}else if(a==='introend'){if(S.screen!=='intro')return;introStop();S={screen:'crawl'};render()}
 else if(a==='introsnd'){const v=document.querySelector('#introv');if(v){v.muted=false;v.play().catch(()=>{})}const b=document.querySelector('#app .intro-snd');if(b)b.hidden=true}
 else if(a.startsWith('sv_'))return slotAct(a,b);else if(a==='ttlcont'){S={screen:'home'};render()}else if(a==='ttlopt'){S={screen:'settings',from:'title'};render()}else if(a==='title'){S={screen:'title'};render()}
 else if(a==='crawlend'){if(S.screen!=='crawl')return;clearTimeout(crawlRun.t);story(OPENING.slice(2),()=>{const first=!P.camp.open;P.camp.open=1;saveP();if(first&&!P.tut)startTutorial();else{S={screen:'home'};render()}});}
 else if(a==='cquit'){S.done=false;campFinish(false)}else if(a==='practice')newRun(TODAY,true);else if(a==='random')newRun(Math.floor(Math.random()*1e8),true);else if(a==='tut')startTutorial();
 else if(a==='assist'){P.assist=!P.assist;saveP();return}
 else if(a==='stars'||a==='riftv'||a==='settings'||a==='gun'){S={screen:a};render()}
 else if(a==='gunup'){const k=b.k,g=gunP(),c=gunCost(k);if(c==null||(P.mat.scrap||0)<c)return;P.mat.scrap-=c;g[k]++;saveP();SFX.rare&&SFX.rare();render();bigText(TX('อัปเกรดปืนแล้ว!'),'gold',GUNUP[k][0]()+' LV '+g[k]);return}
 else if(a==='locked'){SFX.deny();S.msg=b.k==='ark'?TX('ยาน ARK ปลดล็อกเมื่อเคลียร์ดาวอิกนิส'):TX('รอยแยกปลดล็อกเมื่อเคลียร์ดาวอิกนิส');render()}
 else if(a==='fwd'){const el=document.getElementById(b.t);if(el)el.click();return}
 else if(a==='setlng'){if(typeof setLang==='function')setLang(b.l);return}
 else if(a==='choose'){const s=S.story,o=s.lines[s.i][2][+b.k],run=S.run,cp=!!S.camp,x=o[1];if(cp){const hp=v=>{run.hp=Math.max(1,Math.min(run.max,run.hp+v))},o2=v=>{run.o2=Math.max(0,Math.min(run.o2max||100,run.o2+v))};
  if(x==='atk'){run.atk=(run.atk||0)+1;o2(-10)}else if(x==='sync'){hp(-5);run.sync=Math.min(100,run.sync+40)}else if(x==='frag'){P.camp.frag++;saveP();if(/HP/.test(o[2]))hp(-8)}else if(x==='o2')o2(15);else if(x==='o2b')o2(30);else if(x==='heal')hp(Math.round(run.max*.3));else if(x==='arm'){P.mat.scrap+=40;saveP();hp(-6);S.msg=`${TX('ได้เศษซากยาน')} +40`}}
  else if(x==='atk')run.atk=1;else if(x==='def'){run.max+=10;run.hp+=10}else if(x==='sync')run.sync=40;s.lines.splice(s.i+1,0,[o[3],o[4]]);s.i++;SFX.link();render()}
 else if(a==='deck'){S={screen:'deck',dk:S.screen==='card'&&S.dkKeep?S.dkKeep:P.deck.slice()};}
 else if(a==='cappick'){S.capPick=!S.capPick;render()}
 else if(a==='dadd'&&S.capPick){const id=b.id;if(P.own[id]){P.cap=id;saveP();S.capPick=0;SFX.rare();S.msg=TX('ตั้งกัปตันแล้ว')}else SFX.deny();render()}
 else if(a==='dadd'){const id=b.id;if(CARDS[id]&&CARDS[id].cpt&&S.dk.some(x=>x!==id&&CARDS[x].cpt)){SFX.deny();S.msg=TX('ใส่การ์ดกัปตัน (CPT) ได้ 1 ใบต่อเด็ค');render();return}if(S.dk.length<8&&S.dk.filter(x=>x===id).length<deckLim(id))S.dk.push(id);else SFX.deny();S.msg=null;render()}
 else if(a==='drem'){S.dk.splice(+b.i,1);S.msg=null;render()}
 else if(a==='dsave'){if(deckOk(S.dk)){P.deck=S.dk.slice();saveP();S.msg=TX('บันทึกแล้ว เด็คนี้จะใช้ในภารกิจถัดไป');SFX.rare()}render()}
 else if(a==='gacha'||a==='shop'){S={screen:'shop',sf:S.sf||'all'};}else if(a==='sfilt'){S.sf=b.f;S.shopRes=null;render();return}
 else if(a==='buy'){return buy(b.id)}
 else if(a==='card'){const back=S.screen==='card'?S.back:S.screen;S.dkKeep=S.dk;S={...S,screen:'card',cid:b.id,back:back==='shop'?'shop':'deck'};render();return}
 else if(a==='equip'){for(const k in P.eq)if(P.eq[k]===b.k)delete P.eq[k];P.eq[b.id]=b.k;saveP();SFX.shield();render();return}else if(a==='unequip'){delete P.eq[b.id];saveP();SFX.click();render();return}
 else if(a==='dauto'){const before=deckBP(S.dk);S.dkPrev=S.dk.slice();S.dk=autoDeck(b.m);S.dkNote=`${b.m==='today'?TX('จัดตามสนามของด่านวันนี้'):TX('จัดตาม BP สูงสุด')} · BP ${before.toLocaleString()} → <b>${deckBP(S.dk).toLocaleString()}</b> ${TX("· ทีมสมดุล: จู่โจม 3 ขึ้นไป ปกป้อง 2–3 สนับสนุน 1–2 · กดบันทึกเพื่อใช้")}`;SFX.rare();render();return}
 else if(a==='dundo'){S.dk=S.dkPrev;S.dkPrev=null;S.dkNote=null;render();return}
 
 else if(a==='login'){return claimLogin()}else if(a==='dclaim'){return claimDaily(b.k)}
 else if(a==='snext'){if(typeOn.busy){typeOn.finish();return}S.story.i++;if(S.story.i>=S.story.lines.length)S.story.then();else render()}else if(a==='sskip')S.story.then();
 else if(a==='tutgo'){S={screen:'home',msg:P.camp.clear.length?null:TX('กดปุ่ม ออกเดินทาง ด้านล่าง เพื่อเริ่มภารกิจแรก')};render()}
 else if(a==='tutnext'){tutAdvance();render()}
 else if(a==='enter')enterRoom(b.t);else if(a==='take'){S.run.deck.push(b.id);if(S.rewPerm){grant(b.id);saveP();S.rewPerm=false}if(CARDS[b.id].r>=2)(CARDS[b.id].r===3?SFX.ur:SFX.rare)();nextRoom()}else if(a==='skip')nextRoom();
 else if(a==='heal'){S.run.hp=Math.min(S.run.max,S.run.hp+Math.round(S.run.max*.3));SFX.heal();nextRoom()}
 else if(a==='remove'){S.run.deck.splice(+b.i,1);nextRoom()}else if(a==='home'){S={screen:'home'};saveP();render()}else if(a==='closehelp'){S.help=false;render()}
 if(['deck','gacha','shop'].includes(a))render();if(window.scrollTo&&['planet','ark','rift','cnode','opening','start','practice','random','tut','enter','home','take','skip','heal','remove','deck','gacha','shop'].includes(a))window.scrollTo({top:0})}
app.addEventListener('pointerdown',ev=>{const t=ev.target;if(!t||!t.closest||!t.closest('#slot'))return;if(t.closest('button'))return;if(S.isTut&&S.f&&S.f.foe.stun)feverTap();gunDown(ev)});
window.addEventListener('pointermove',ev=>{if(GUN.hold&&ev.pointerId===GUN.pid)gunPos(ev)},{passive:true});['pointerup','pointercancel'].forEach(e=>window.addEventListener(e,ev=>{if(ev.pointerId===GUN.pid)gunUp()}));window.addEventListener('blur',()=>gunUp());
app.addEventListener('contextmenu',ev=>{if(ev.target&&ev.target.closest&&ev.target.closest('#slot'))ev.preventDefault()});
if(!window.__auto){const gt=setInterval(()=>{const n=performance.now(),dt=Math.min(.1,(n-(GUN.t||n))/1000);GUN.t=n;try{gunStep(dt)}catch(e){console.warn('gun',e)}},33);if(gt&&gt.unref)gt.unref()}
app.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;return act(b.dataset.a,b.dataset)});
if(window.addEventListener){window.addEventListener('keydown',e=>{if(S.screen!=='fight'||S.busy)return;if(window.QX&&QX.busy())return;if(e.repeat)return;const n=+e.key;if(n>=1&&n<=4&&S.f.p.hand[n-1]&&(S.f.p.ch[n-1]||0)>=1)act('play',{i:n-1});else if(e.key==='u'||e.key==='U'||e.code==='Space'){if(e.code==='Space')e.preventDefault();if(S.run&&S.run.sync>=100)act('sync',{})}else if(e.key==='p'||e.key==='P'||e.key==='Escape')act('pause',{})});
 window.addEventListener('resize',()=>{if(S.screen==='fight'&&FX.ok)FX.mount(document.getElementById('slot'))})}
document.getElementById('snd').addEventListener('click',()=>{P.mute=!P.mute;saveP();if(!P.mute){ac();SFX.click();if(S.screen==='fight')MUS.start(musKind())}else MUS.stop(true);render()});
const mbtn=document.getElementById('mus');if(mbtn)mbtn.addEventListener('click',()=>{P.music=!P.music;saveP();ac();if(P.music&&S.screen==='fight')MUS.start(musKind());else MUS.stop(true);render()});
document.getElementById('hlp').addEventListener('click',()=>{S.help=!S.help;ac();SFX.click();render();window.scrollTo&&window.scrollTo({top:0})});
// ----- failsafe: if the game stays locked for 10s (no QTE waiting), clear effects and hand control back -----
let busyMs=0;const wdT=setInterval(()=>{if(!S.busy||qteOn||window.__auto){busyMs=0;return}busyMs+=500;if(busyMs>=10000){busyMs=0;recover()}},500);if(wdT&&wdT.unref)wdT.unref();
function recover(){console.warn('watchdog: recovering from a stuck state');try{FX.reset&&FX.reset()}catch(e){}qEl.classList.remove('on');S.busy=false;S.playing=null;
 if(S.screen==='fight'&&S.f){const {p,foe,r}=S.f;if(foe.hp<=0||p.hp<=0){if(check())return}if(p.hand.length<HAND)drawN(p,HAND-p.hand.length,r);if(window.QX)QX.cancel();qteOn=false;S.log.push(TX('ระบบกู้คืนเกมอัตโนมัติ เล่นต่อได้เลย'))}render()}
// ----- battle music: synth loops for normal fights (random variant), heavy-rock sample loop for bosses -----
// v20 planet tracks (ImagineArt): loop points in seconds, intro plays once then loops [ls,le]. menu_late = late-game menu theme (4+ planets cleared)
const MLOOP={ignis_battle:[5.4567,69.4512],ignis_boss:[10.2864,77.4883],zephyra_battle:[11.1224,75.1186],zephyra_boss:[11.4474,85.4372],menu_late:[9.7292,67.3340],menu_early:[2.3452,170.3781],ignis_map:[20.5961,111.7705],team:[20.9676,125.3195]};
const PLMAP={ignis:1};
const PLMUS={ignis:1,zephyra:1};
const MUSB={};function loadMus(){const a=AC;if(!a||loadMus.done||typeof fetch!=='function')return;loadMus.done=1;const pl=S.run&&S.run.pi!=null&&PLANETS[S.run.pi],L=['boss','ignis_battle','ignis_boss','zephyra_battle','zephyra_boss'];if(pl)L.sort((x,y)=>(y.startsWith(pl.id)?1:0)-(x.startsWith(pl.id)?1:0));L.reduce((q,n)=>q.then(()=>fetch('audio/music/'+n+'.mp3')).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{MUSB[n]=buf;autoLoop(n,buf);if(MUS.synthOn&&S.screen==='fight'&&!S.help&&(MUS.synthOn()||(MUS.cur&&MUS.cur()!==musKind()))){MUS.stop(true);setTimeout(()=>MUS.start(musKind()),200)}}).catch(()=>{}),Promise.resolve())}
// mp3 files have encoder padding (silence) at both ends: a plain loop then gaps/stutters every lap. For tracks without MLOOP, loop only the audible part.
function autoLoop(n,buf){if(MLOOP[n])return;const c=buf.getChannelData(0),sr=buf.sampleRate,lim=Math.floor(sr*.2);let i=0,j=c.length-1;while(i<lim&&Math.abs(c[i])<1e-4)i++;while(c.length-1-j<lim&&Math.abs(c[j])<1e-4)j--;if(j>i)MLOOP[n]=[i/sr,(j+1)/sr]}
{const o={start:MUS.start.bind(MUS),stop:MUS.stop.bind(MUS),playing:MUS.playing.bind(MUS)};let src=null,g=null,kk=null;
 MUS.synthOn=()=>o.playing();MUS.cur=()=>kk;
 MUS.start=k=>{if(!gestured||!pageOn||P.mute||!P.music||S.screen!=='fight')return;const a=ac();if(!a)return;if(!MUSB[k]){if(!MLOOP[k])return o.start(k);const fb=k.endsWith('_boss')?'boss':'battle';if(!MUSB[fb])return o.start('battle');k=fb}if(src&&kk===k)return;MUS.stop(true);kk=k;
  g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.3,a.currentTime+.8);g.connect(a.destination);src=a.createBufferSource();src.buffer=MUSB[k];src.loop=true;const lp=MLOOP[k];if(lp&&lp[1]<=MUSB[k].duration){src.loopStart=lp[0];src.loopEnd=lp[1]}src.connect(g);src.start()};
 MUS.stop=fast=>{o.stop(fast);if(src&&AC){const s0=src,g0=g,n=AC.currentTime;g0.gain.cancelScheduledValues(n);g0.gain.setValueAtTime(g0.gain.value,n);g0.gain.linearRampToValueAtTime(0,n+(fast?.15:.9));setTimeout(()=>{try{s0.stop();g0.disconnect()}catch(e){}},1100)}src=null;g=null;kk=null};
 MUS.playing=()=>!!src||o.playing()}
// ----- music only after the player interacts, and paused whenever the game is not on screen -----
// v20 menu themes (replace synth ambience): menu_early.mp3 (Suno, lonely) until 4+ planets cleared, then menu_late.mp3; team.mp3 on deck/card screens; <planet>_map.mp3 on that planet's path-select/run screens; synth only while loading/fallback
{const o={start:AMB.start.bind(AMB),stop:AMB.stop.bind(AMB),playing:AMB.playing.bind(AMB)};let src=null,g=null;
 const late=()=>!!(P.camp&&P.camp.clear&&P.camp.clear.length>=4),mk=()=>{if(S.screen==='deck'||S.screen==='card')return 'team';const pl=S.camp&&S.run&&S.run.pi!=null&&PLANETS[S.run.pi];if(pl&&PLMAP[pl.id]&&!['story','cend','crawl'].includes(S.screen))return pl.id+'_map';return late()?'menu_late':'menu_early'},want=()=>gestured&&pageOn&&P.music&&!P.mute&&S.screen!=='fight'&&S.screen!=='intro'&&!window.__auto;
 const ld={};function loadMenu(a,k){if(ld[k]||typeof fetch!=='function')return;ld[k]=1;fetch('audio/music/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{MUSB[k]=buf;autoLoop(k,buf);if((o.playing()||src)&&mk()===k){o.stop();AMB.start()}}).catch(()=>{})}
 let sk=null;AMB.start=()=>{if(!want())return;const k=mk();if(src&&sk===k)return;const a=ac();if(!a)return;loadMenu(a,k);const buf=MUSB[k];if(!buf){if(!src)o.start();return}if(src)AMB.stop();o.stop();sk=k;
  g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.3,a.currentTime+2);g.connect(a.destination);src=a.createBufferSource();src.buffer=buf;src.loop=true;const lp=MLOOP[k];if(lp[1]<=buf.duration){src.loopStart=lp[0];src.loopEnd=lp[1]}src.connect(g);src.start()};
 AMB.stop=()=>{o.stop();if(src&&AC){const s0=src,g0=g,n=AC.currentTime;g0.gain.cancelScheduledValues(n);g0.gain.setValueAtTime(g0.gain.value,n);g0.gain.linearRampToValueAtTime(0,n+1.2);setTimeout(()=>{try{s0.stop();g0.disconnect()}catch(e){}},1400)}src=null;g=null;sk=null};
 AMB.playing=()=>!!src||o.playing()}
const musKind=()=>{const boss=S.f&&S.f.type==='boss',pl=S.run&&S.run.pi!=null&&PLANETS[S.run.pi];if(pl&&PLMUS[pl.id]){const k=pl.id+(boss?'_boss':'_battle');if(MUSB[k]||!loadMus.done)return k}return boss?'boss':(S.f&&S.f.mv)||'battle'};
function setPage(on){if(on===pageOn)return;pageOn=on;
 if(!on){try{AC&&AC.state==='running'&&AC.suspend()}catch(e){}}
 else{try{AC&&AC.state==='suspended'&&AC.resume()}catch(e){}if(S.screen==='fight'&&!S.help)MUS.start(musKind());AMB.sync()}}
const onGesture=()=>{if(!gestured){gestured=true;setTimeout(()=>AMB.sync(),0)}};['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,onGesture,{capture:true,passive:true}));
let lastRaf=Date.now();if(typeof requestAnimationFrame==='function'){const hb=()=>{lastRaf=Date.now();requestAnimationFrame(hb)};requestAnimationFrame(hb)}
let inView=true;if(typeof IntersectionObserver==='function'){try{new IntersectionObserver(es=>{inView=es[es.length-1].isIntersecting;pageCheck()}).observe(document.body)}catch(e){}}
const pageCheck=()=>setPage(!document.hidden&&inView&&(typeof requestAnimationFrame!=='function'||Date.now()-lastRaf<4000));
document.addEventListener('visibilitychange',pageCheck);window.addEventListener('pagehide',()=>setPage(false));window.addEventListener('pageshow',pageCheck);
const pgT=setInterval(pageCheck,500);if(pgT&&pgT.unref)pgT.unref();
window.__recover=recover;window.__tick=tick;window.__check=()=>check();window.__best=bestCard;window.__tutNeed=()=>{const t=tutStep();return t&&t.need};window.__page=()=>({pageOn,gestured,mus:MUS.playing(),amb:AMB.playing(),ac:AC&&AC.state});window.__act=act;window.__P=P;window.__S=()=>S;window.__dbg={deckBP,teamHP,DEF_DECK,TH,lvl,recBP};
render();if(FX.ready)FX.ready.then(()=>{if(S.screen==='fight')startFight();else render()});
}
