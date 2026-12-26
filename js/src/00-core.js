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

const FX=window.FX;
// ----- profile & growth -----
/* TUM 15 Dec: ONE gem icon for Stellar Crystal on every screen (was 💠 / 💎 emoji / svg, differs per OS) */
const GEM='<img class="gem" src="art/ui_gem.svg" alt="💎" draggable="false">';
const P=Object.assign({xp:{},tut:0,assist:false,mute:false,music:true},LS.get('ddr3-prof')||{});if(!P.camp)P.camp={clone:37,frag:0,clear:[],seen:{},open:0,crew:0};if(!P.camp.hard)P.camp.hard=[];if(!P.camp.night)P.camp.night=[];if(!P.mat)P.mat={scrap:0,cry:0};if(!P.gear)P.gear={};if(!P.ship)P.ship={o2:0,med:0,trn:0,slv:0};const saveP=()=>{LS.set('ddr3-prof',P);LS.set('ddr3-autot',Date.now())};
if(!P.libSeen){P.libSeen={};Object.keys(P.tips||{}).forEach(k=>{if(k.slice(0,2)==='n_')P.libSeen[k.slice(2)]=1})}// v63: lessons already seen before the 📖 red dot existed count as read
if(P.tutP==null)P.tutP=P.tut?2:0;// v41: tutorial parts done (1 = basics fight, 2 = LINK/ult briefing, 3 = fever/dodge/boss seal briefing)
const LVMAX=50,TH=Array.from({length:LVMAX},(_,i)=>Math.round(12*Math.pow(i,1.7)));
const NOMETA=true;// v2: no gacha levels / star stats / gear power (Steam build). Old save data kept untouched.
const lvM=lv=>NOMETA?1:1+.05*((lv||1)-1);const lvl=id=>NOMETA?1:lvlOld(id),lvlOld=id=>{const x=P.xp[id]||0;let l=1;for(let i=1;i<TH.length;i++)if(x>=TH[i])l=i+1;return l};
const xpBar=id=>{const l=lvl(id),x=P.xp[id]||0;return l>=LVMAX?1:(x-TH[l-1])/(TH[l]-TH[l-1])};
const DEF_OWN={mercury:3,sedna:3,ceres:2,haumea:1},DEF_DECK=['mercury','mercury','mercury','sedna','sedna','sedna','ceres','haumea'];
if(!P.own){P.own={...DEF_OWN};for(const id in P.xp)if(CARDS[id]&&!P.own[id])P.own[id]=1}
for(const id in P.own)if(!CARDS[id])delete P.own[id];if(P.cr==null)P.cr=0;if(P.mat&&P.cr>0){P.mat.cry=(P.mat.cry||0)+P.cr;P.cr=0};if(P.pity==null)P.pity=0;if(P.runs==null)P.runs=0;
const deckLim=id=>P.own[id]?1:0;
const deckOk=d=>Array.isArray(d)&&d.length===8&&d.every(id=>CARDS[id]&&d.filter(x=>x===id).length<=deckLim(id))&&d.filter(id=>CARDS[id]&&CARDS[id].cpt).length<=1;
// ===== v12 phase B: stars, Arms, Battle Point, auto deck =====
const STK=['atk','crc','crd','chg','lnk'],STN={atk:TX('พลังโจมตี'),crc:TX('โอกาสคริ'),crd:TX('คริดาเมจ'),chg:TX('ชาร์จเร็วขึ้น'),lnk:TX('โบนัสต่อดาว')};
const ARMS={katana:{n:TX('ดาบคาตานะ'),i:'🗡️',k:'atk',v:.15,s:'slash'},bow:{n:TX('ธนู'),i:'🏹',k:'crc',v:.10,s:'arrow'},mg:{n:TX('ปืนกล'),i:'🔫',k:'chg',v:.20,s:'gun'},shuriken:{n:TX('ดาวกระจาย'),i:'✴️',k:'lnk',v:.15,s:'shuriken'},bazooka:{n:TX('บาซูก้า'),i:'💥',k:'crd',v:.30,s:'boom'}};
const ARMR=[.5,.75,1,1.3],FAVX=1.2,STARMAX=10;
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
function cardStats(id){const st={atk:0,crc:0,crd:0,chg:0,lnk:0,s5:0,s10:0};if(NOMETA)return st;const n=stars(id);st.s5=n>=5?1:0;st.s10=n>=10?1:0;st.atk+=.04*(n-st.s5-st.s10);
 if(st.s10)st.atk+=.1;const gr=P.gear&&P.gear[id];if(gr&&gr.w){const t=favArm(id);st[ARMS[t].k]+=ARMS[t].v*.12*gr.w}if(gr&&gr.c){st.chg+=gr.c*.02;st.lnk+=gr.c*.03}st.crc+=.03*Math.floor(lvl(id)/10);st.chg=Math.min(.6,st.chg);return st}
function bp(id){const c=CARDS[id],s=cardStats(id),lv=lvl(id);const gr=P.gear&&P.gear[id]||{};return Math.round((100+60*c.r)*lvM(lv)*(1+.03*(gr.a||0))*(1+s.atk)*(1+(.05+s.crc)*(.5+s.crd))/1.025*(1+s.chg*.8)*(1+s.lnk*.5)*(s.s5?1.05:1)*10)}
const deckBP=d=>d.reduce((a,id)=>a+bp(id),0);
const starsHTML=id=>{if(NOMETA)return'';const n=stars(id);return n?`<span class="stars ${n>=10?'s10':n>=5?'s5':''}">★${n}</span>`:''};
const armChip=id=>'';
// deck: each character once, 8 different characters
const STARTER=['mercury','sedna','ceres','haumea','eris','makemake','triton','phobos'];
STARTER.forEach(id=>{if(CARDS[id]&&!P.own[id])P.own[id]=1});((P.camp&&P.camp.clear)||[]).forEach(pid=>{const cq=CPT_IDS.find(k=>CARDS[k].pl===pid);if(cq&&!P.own[cq])P.own[cq]=1});
// Smart auto-deck (v51): 1) recipe completeness: every card that adds a full atk+def+sup set (= recipe A/B/C) scores high, 2) element that beats the next planet, 3) low Energy curve.
// mode: bal (atk3 def3 sup2) | atk (atk5 def1 sup2) | def (atk2 def4 sup2).

function autoDeck(mode){const own=ALLIDS.filter(id=>P.own[id]&&!CARDS[id].cpt),cap=({atk:{atk:4,def:2,sup:2},def:{atk:2,def:4,sup:2}})[mode]||{atk:3,def:3,sup:2};
 const pl=(typeof PLANETS!=='undefined'&&PLANETS.find(p=>!P.camp.clear.includes(p.id)))||null,pe=pl&&pl.el;
 const adv=id=>pe&&typeof EL!=='undefined'&&EL.mul(CARDS[id].el,pe)>1,d=[],why={};
 const sets=dk=>{const k={atk:0,def:0,sup:0};dk.forEach(x=>k[CARDS[x].role]++);return Math.min(k.atk,k.def,k.sup)},rcpG=(id,dk)=>sets([...dk,id])>sets(dk);
 const sc=(id,dk)=>{const c=CARDS[id];let v=(c.r||0)*6+(c.c<=1?8:c.c===2?3:0)+(adv(id)?10:0)+(rcpG(id,dk)?14:0);if(mode==='atk'&&c.role==='atk')v+=3;if(mode==='def'&&c.role==='def')v+=3;return v};
 const n=r=>d.filter(id=>CARDS[id].role===r).length;
 while(d.length<8){const pool=own.filter(id=>!d.includes(id)),ok=pool.filter(id=>n(CARDS[id].role)<cap[CARDS[id].role]),src=ok.length?ok:pool;if(!src.length)break;src.sort((a,b)=>sc(b,d)-sc(a,d));d.push(src[0])}
 const ns=sets(d);d.forEach(id=>{const c=CARDS[id],pt=ns>0;why[id]=adv(id)?`${TX('ชนะทางธาตุ')} ${ELEM[pe].i} +30%`:pt?`${TX('ครบสูตร')} 🔺🔷🟢 ×${ns}`:c.c<=1?`${c.c}⚡ ${TX('ลงง่าย')}`:ROLE[c.role].n});return d}

// Arms gacha


if(!P.cap||!P.own[P.cap])P.cap=(P.deck||[]).find(id=>CARDS[id]&&CARDS[id].role==='atk')||null;if(!deckOk(P.deck)){const u=[...new Set(P.deck||[])].filter(id=>P.own[id]);P.deck=u.length?u:[];autoDeck('bal').forEach(id=>{if(P.deck.length<8&&!P.deck.includes(id))P.deck.push(id)})}


const dprog=(k,v=1)=>{if(S&&S.isTut)return;P.lg=P.lg||{};P.lg[k]=(P.lg[k]||0)+v};

// ----- sound (synthesized, no files) -----
/* HX: team HP scale (was in the removed multiplier mode file 05-mult.js; 1 = HP as stored) */
const HX=1;
let AC=null,pageOn=true,gestured=false;const ac=()=>{if(!pageOn)return null;if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return null;try{AC=new C()}catch(e){return null}}if(AC.state==='suspended')AC.resume();if(!loadSmp.done&&typeof loadSmp==='function'){loadSmp();loadMus()}return AC};
// Music ducking: every fight BGM (sample + synth fallback) goes through duckOut() (moved here from the removed 38-ult-sfx.js, 20 Dec 2026)
let DKN=null;
function duckOut(a){if(!DKN||DKN.context!==a){DKN=a.createGain();DKN.gain.value=1;DKN.connect(a.destination)}return DKN}
function tone(f,d,type,v,f2,at){const a=ac();if(!a||P.mute)return;const t=a.currentTime+(at||0),o=a.createOscillator(),g=a.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);g.gain.setValueAtTime(v||.12,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(a.destination);o.start(t);o.stop(t+d+.03)}
function noise(d,v,at){const a=ac();if(!a||P.mute)return;const t=a.currentTime+(at||0),b=a.createBuffer(1,Math.floor(a.sampleRate*d),a.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=a.createBufferSource(),g=a.createGain();s.buffer=b;g.gain.value=v||.2;s.connect(g).connect(a.destination);s.start(t)}
const arp=(fs,d,ty,v,gap)=>fs.forEach((f,i)=>tone(f,d,ty,v,null,i*gap));
const SFX={tick:k=>{tone(k>=2?1760:1320,.05,'square',.06);tone(k>=2?880:660,.07,'sine',.08)},echo:n=>{for(let i=0;i<Math.min(4,n);i++)tone(660*Math.pow(1.26,i),.18,'triangle',.07,null,i*.07)},card:()=>tone(620,.08,'triangle',.1,940),atk:()=>{noise(.14,.22);tone(240,.14,'sawtooth',.07,80)},big:()=>{noise(.3,.35);tone(300,.35,'sawtooth',.1,50)},blk:()=>{tone(900,.18,'triangle',.1);tone(1350,.22,'sine',.07,null,.04)},
heal:()=>arp([660,880,1100],.15,'sine',.09,.07),link:()=>arp([784,988,1319,1568],.12,'square',.05,.05),hurt:()=>{noise(.22,.3);tone(150,.22,'square',.09,60)},parry:()=>{tone(1800,.12,'square',.08,2400);tone(2600,.25,'sine',.07,null,.05)},
win:()=>arp([523,659,784,1047],.28,'triangle',.13,.12),lose:()=>arp([392,330,262,196],.32,'sine',.11,.18),click:()=>tone(460,.05,'sine',.07),
perfect:()=>arp([1047,1568],.12,'triangle',.1,.05),good:()=>tone(880,.1,'triangle',.08),miss:()=>tone(180,.15,'sawtooth',.06,120),rare:()=>arp([880,1175,1397,1760,2093],.22,'sine',.08,.06),lvup:()=>arp([659,784,988,1319,1568],.18,'triangle',.1,.08),deny:()=>tone(160,.12,'square',.05),
sync:()=>{arp([523,659,784,1047,1319,1568],.1,'sawtooth',.06,.04);noise(.5,.15,.25)},
charge:()=>tone(220,.75,'sawtooth',.05,900),laser:()=>{tone(1500,.28,'square',.07,160);noise(.18,.18)},swish:()=>{noise(.12,.28);tone(1000,.12,'sine',.05,280)},guard:()=>{tone(620,.28,'triangle',.13);tone(930,.32,'triangle',.08,null,.02)},
shield:()=>{tone(150,.45,'sine',.16,520);tone(960,.3,'triangle',.06,null,.1)},magic:()=>arp([523,659,784,1047,1319],.28,'sine',.07,.05),impact:()=>{noise(.4,.42);tone(95,.45,'sine',.32,38)},banner:()=>{noise(.18,.12);tone(500,.18,'sawtooth',.04,1400)},
 brk:()=>{noise(.5,.4);arp([2400,1900,1500,1100,800],.18,'square',.05,.04);tone(70,.6,'sine',.35,30)},ur:()=>{arp([523,659,784,1047,1319,1568,2093],.3,'triangle',.1,.07);arp([1568,2093,2637],.6,'sine',.06,.12);noise(.4,.1,.5)},finish:()=>{tone(90,.8,'sine',.35,30);noise(.6,.35,.05);arp([523,784,1047,1568],.4,'sawtooth',.06,.06)}};
// ----- sound samples: original effects made for this game (audio/sfx), synth sounds stay as fallback -----
const SMP={},SMPL=['crit','hit','hurt','pew','boom','mboom','swordhit','tclick','uclick','chainbrk','eswish'/* v73f: MC energy sword swing (TUM's SFX) */,'pulse'/* v73e: enemy energy shot (TUM's SFX) */,'sparry'/* v75b: parry success (TUM's SWORD PARRY) */,'sfdmg'/* v78: STARFIRE hits the player (TUM's SW-SLASH-DAMAGE) */,'pup3','pup4','pup5'/* v79: Hewie puppy barks (TUM picked 3) */,'jump'/* v84: pixel MC dodge jump (TUM's 8 bit JUMP) */,'menuok'/* TUM 15 Dec: title NEW GAME / CONTINUE / OPTION (TUM's Success) */,'slcrit'/* sword duel finisher = the fight's strong hit */,'alert'/* TUM 19 Dec: Enemy Alert, a slash blocked on the explore map = sword duel */];
/* per-file cache stamp: bump a file's entry when TUM sends a new version, so browsers and sw.js fetch the new sound */const SMPV={menuok:'20261215s'};
function loadSmp(){const a=AC;if(!a||loadSmp.done||typeof fetch!=='function')return;loadSmp.done=1;try{vicLoad()}catch(e){}SMPL.forEach(n=>fetch('audio/sfx/'+n+'.mp3?v='+(SMPV[n]||'79a')).then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{SMP[n]=buf}).catch(()=>{}))}
function smp(n,v,rate,at){const a=ac();if(!a||P.mute)return true;if(!SMP[n])return false;try{const s=a.createBufferSource(),g=a.createGain();s.buffer=SMP[n];s.playbackRate.value=(rate||1)*(1+(Math.random()-.5)*.06);g.gain.value=v??.8;s.connect(g).connect(a.destination);s.start(a.currentTime+(at||0))}catch(e){return false}return true}
/* v79: Hewie barks when you walk into his shop (js/hewie.js calls it) */let hwLast='';window.hwBark=()=>{try{loadSmp();const L=['pup3','pup4','pup5'].filter(n=>n!==hwLast),n=L[Math.floor(Math.random()*L.length)];hwLast=n;smp(n,.7)}catch(e){}};/* random, never the same bark twice in a row */
[['big','hit',.6],['hurt','hurt',.75]].forEach(([k,n,v])=>{const o=SFX[k];SFX[k]=(...a)=>{if(!smp(n,v))o(...a)}});
SFX.crit=()=>{if(!smp('crit',.85))SFX.impact()};
// v53 missile intercept (v58: mboom cut to a 0.6 s blast that starts at sample 0): loud layered explosion (sample + sub-bass thump + crackle)
SFX.boom=()=>{if(smp('mboom',1,.95+Math.random()*.1))return;const ok=smp('boom',1,.9+Math.random()*.15);tone(70,.7,'sine',.45,28);noise(.55,ok?.25:.5);noise(.25,.2,.08);if(!ok)tone(140,.4,'sawtooth',.12,40)};
/* TUM 16 Dec sound audit (iPhone): iPhone ignores <audio>.volume (always full), so the quiet crawl BGM (.14) drowned the voice-over
   and the music deck's volume / mute did nothing. auLvl(el,v) sets the volume; on iPhone it routes the element once through a
   Web Audio gain node, which iPhone does obey. Other devices keep the plain .volume. */
const IOSAU=typeof navigator!=='undefined'&&(/iP(hone|ad|od)/.test(navigator.userAgent||'')||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1));
/* iPadOS 26+ blurs about 28 px of the page right under its own top bar in home-screen / app windows (WebKit bug 301994, still open) and env(safe-area-inset-top) does not count it:
   HUD and titles start below that strip. --tsp = its height for the stylesheets, ?tsp=28 = test on any device */
const IPAD=IOSAU&&!/iP(hone|od)/.test(navigator.userAgent||'');
function ipBlur(){let q=null;try{q=new URLSearchParams(location.search).get('tsp')}catch(e){}if(q!=null)return+q||0;if(!IPAD||typeof screen==='undefined')return 0;
 const up=innerWidth<innerHeight,a=Math.min(screen.width,screen.height),b=Math.max(screen.width,screen.height),gap=(up?b:a)-innerHeight;return innerWidth>=(up?a:b)-1&&gap<=62?28:0}/* Safari with its own toolbar, split view and windows are smaller: no strip */
if(typeof document!=='undefined'&&document.documentElement&&document.documentElement.style&&document.documentElement.style.setProperty&&typeof addEventListener==='function'){const f=()=>document.documentElement.style.setProperty('--tsp',ipBlur()+'px');f();addEventListener('resize',f)}
function auLvl(el,v){if(!el)return;v=Math.max(0,Math.min(1,+v||0));try{el.volume=v}catch(e){}if(!IOSAU)return;if(!el.__g){if(v>=.999)return;const a=ac();if(!a)return;try{const g=a.createGain();a.createMediaElementSource(el).connect(g).connect(a.destination);el.__g=g}catch(e){return}}el.__g.gain.value=v}
const auGet=el=>el&&el.__g?el.__g.gain.value:el?el.volume:0;
/* TUM 16 Dec (NEW GAME still played the old click): the samples only start loading on the first tap (the AudioContext needs one),
   so on a fresh start the very first menu tap, usually NEW GAME, found no Success sample yet and fell back to the old title click.
   The Success file is now preloaded as a plain <audio> when the page opens and plays from that until the sample is decoded. */
const MOK=typeof Audio!=='undefined'?(()=>{try{const a=new Audio('audio/sfx/menuok.mp3?v='+SMPV.menuok);a.preload='auto';try{a.load()}catch(e){}return a}catch(e){return null}})():null;
function mokEl(){if(!MOK||P.mute)return!!P.mute;try{MOK.volume=.9;MOK.currentTime=0;const p=MOK.play();if(p&&p.catch)p.catch(()=>{})}catch(e){return false}return true}
// v55 TUM sounds: sword hit on a successful parry, title-menu and in-game menu clicks
SFX.sword=v=>{if(!smp('swordhit',v||.95))SFX.swish()};
{const c0=SFX.click;SFX.click=()=>{if(Date.now()-(SFX.uiT||0)<200)return;if(typeof S==='undefined'||S.screen!=='fight')return;c0()}}
// v57 (TUM): title-screen buttons use the main-menu click. v58 (TUM): every Control Room button (menu, Trial, Achievements, sortie, top-right tools) uses the Button Click sample (uclick). Skip/Next and Options stay silent
SFX.ui=(a,b)=>{if(typeof S==='undefined')return;const t=S.screen==='title',h=S.screen==='home'&&a!=='mateshy'&&(a!=='locked'||(b&&b.k==='home'));if(!t&&!h)return;SFX.uiT=Date.now();if(t&&(a==='newgame'||a==='ttlcont'||a==='ttlopt'||a==='exitgame')&&(smp('menuok',.9)||mokEl()))return;if(!smp(t?'tclick':'uclick',t?.6:.7))tone(460,.05,'sine',.07)};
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
   bus=a.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(.2,a.currentTime+.8);const comp=a.createDynamicsCompressor();bus.connect(comp);comp.connect(duckOut(a));
   bassF=a.createBiquadFilter();bassF.type='lowpass';bassF.frequency.value=750;bassF.Q.value=7;bassF.connect(bus);
   leadF=a.createBiquadFilter();leadF.type='lowpass';leadF.frequency.value=3400;leadF.connect(bus);const dl=a.createDelay();dl.delayTime.value=.29;const fb=a.createGain();fb.gain.value=.3;leadF.connect(dl);dl.connect(fb);fb.connect(dl);dl.connect(bus);
   step=0;loop=0;next=a.currentTime+.1;timer=setInterval(()=>{if(next<a.currentTime)next=a.currentTime+.05;while(next<a.currentTime+.45){sched(step,next);next+=sx();step++}},40)},
  stop(fast){if(!timer)return;clearInterval(timer);timer=null;const b=bus;if(b&&AC){const n=AC.currentTime;b.gain.cancelScheduledValues(n);b.gain.setValueAtTime(b.gain.value,n);b.gain.linearRampToValueAtTime(0,n+(fast?.15:.9));setTimeout(()=>b.disconnect(),1200)}},
  playing:()=>!!timer}})();
const ICO={buf:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2l2.9 6.6 7.1.6-5.4 4.7 1.7 7.1L12 17.3 5.7 21l1.7-7.1L2 9.2l7.1-.6z" fill="currentColor"/></svg>',atk:'<svg class="ico" viewBox="0 0 24 24"><path d="M14 3h7v7l-9 9-3 1-1-3-4 4-2-2 4-4-3-1 1-3z" fill="currentColor"/></svg>',def:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2l8 3v6c0 5-3.5 9-8 11-4.5-2-8-6-8-11V5z" fill="currentColor"/></svg>',
sup:'<svg class="ico" viewBox="0 0 24 24"><path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" fill="currentColor"/></svg>',ch:'<svg class="ico" viewBox="0 0 24 24"><path d="M13 2L4 14h7l-1 8 9-12h-7z" fill="currentColor"/></svg>',
rest:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2c2 4 6 6 6 11a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 3 3 5 1-2 1-5 1-9z" fill="currentColor"/></svg>',chest:'<svg class="ico" viewBox="0 0 24 24"><path d="M3 9a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2H3zm0 3h18v7H3zm8 1v3h2v-3z" fill="currentColor"/></svg>',
ghost:'<svg class="ico" viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 0-8 8v12l3-2 2 2 3-2 3 2 2-2 3 2V10a8 8 0 0 0-8-8zm-3 8a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3zm6 0a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3z" fill="currentColor"/></svg>'};
ICO.crown='<svg class="ico" viewBox="0 0 24 24"><path d="M3 7l5 4 4-7 4 7 5-4-2 12H5z" fill="currentColor"/></svg>';ICO.skull='<svg class="ico" viewBox="0 0 24 24"><path d="M12 2a9 9 0 0 0-9 9c0 3 1.5 5.5 4 7v3h3v-2h4v2h3v-3c2.5-1.5 4-4 4-7a9 9 0 0 0-9-9zM8.5 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm7 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z" fill="currentColor"/></svg>';
const DOORICO={fight:'atk',elite:'ch',rest:'rest',chest:'chest',ghost:'ghost',boss:'ghost'};
