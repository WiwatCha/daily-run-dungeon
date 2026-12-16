// ----- QTE (timing logic here, drawing in FX or DOM fallback) -----
const QM={perfect:1.4,good:1,miss:.25},CRIT={base:.05,perfect:.2,dmg:1.5};const EN_MAX=5,ARM_M=.5,HAND=4,STUN=4,CHG=[8,7,6,5,5.5],FOEBASE={fight:4.8,elite:4.6,ghost:4.8,boss:4.4},TLIM={fight:75,elite:90,ghost:90,boss:150},INC=1.8,FVMAX=20,FVCAP=40,HPM=1.6;const enT=()=>P.assist?2.4:3.0;// seconds per 1 Energy
const ccost=id=>{const c=CARDS[id];if(MULT&&c){const m=mcOf(id);if(m)return m.c}return c?c.c+(c.r>=3?1:0):1};
// v42 Fencing loop: ASSAULT (enemy combo, QTE only) <-> COUNTER (bullet time, play cards without QTE). Parry-to-Deck buffs/jams hand cards.
const CTR_T=7.5,CTR_EN=3,EN_BASE=3,EN_PF=2,BEAT=1.1,WIND=1.6,GILD={zero:{i:'0⚡',n:'ZERO-COST'},over:{i:'×1.5',n:'OVERCHARGED'},link:{i:'LINK',n:'INSTANT LINK'}};
const pmod=p=>p.mod||(p.mod={}),pjam=p=>p.jam||(p.jam={});
const ecost=(p,id)=>S.f&&S.f.echoFree===id||trOn('free')?0:Math.max(0,(pmod(p)[id]==='zero'?0:ccost(id))+(pjam(p)[id]?1:0)+(p.swp&&p.swp[id]||0)-(S.f&&S.f.cdisc&&p===S.f.p?1:0));
const inCounter=F=>!!F&&(F.foe.stun||F.ph!=='assault');const enAdd=v=>{const F=S.f;if(F&&F.p)F.p.en=Math.min(EN_MAX,(F.p.en||0)+v)};const qEl=document.getElementById('qte');
const stagePos=()=>{const b=window.FX&&FX.stageBox&&FX.stageBox();if(b&&b.r-b.l>0){if(b.b<140||b.t>innerHeight-140)return null;return{x:(b.l+b.r)/2,y:Math.min(Math.max((b.t+b.b)*.5,150),innerHeight-150)}}const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return null;const r=el.getBoundingClientRect();if(r.bottom<140||r.top>innerHeight-140)return null;return{x:r.left+r.width/2,y:Math.min(Math.max(r.top+r.height*.5,150),innerHeight-150)}};
const scrollStage=()=>{const b=window.FX&&FX.stageBox&&FX.stageBox();if(b&&b.r-b.l>0){if(b.t>=0&&b.b<=innerHeight)return}const el=document.getElementById('slot');if(!el||!el.getBoundingClientRect)return;const r=el.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)el.scrollIntoView({block:'start',behavior:'smooth'})};
let qteOn=false;
/* v85 bot personalities: window.__bot (set by tools/playtest/bot.mjs --persona) replaces the fixed 'mix' odds while window.__auto is on.
   q:[P(perfect),P(miss)] one-shot QTEs (parry, dodge, shoot, flurry beats) · hit: chance per beat (heavy slashes, sigil, ultimate) · gun: share of gun damage · wk: weak-point share
   tap: FEVER taps/sec · core: core-interrupt success · od: OVERDRIVE 'perfect' (go on only after PERFECT) | 'always' | 'never'. No __bot = the old numbers. */
const BOT=k=>{const b=typeof window!=='undefined'&&window.__auto&&window.__bot;return b&&b[k]!=null?b[k]:null};
function doQTE(kind,o){o=o||{};if((kind==='slashes'||kind==='sigil'||kind==='ultimate')&&(window.__auto||P.assist||!window.QX)){const n=o.n||4,a=window.__auto,bh=BOT('hit');const h=P.assist||!a?n-1:bh!=null?Array.from({length:n}).filter(()=>Math.random()<Math.pow(bh,o.df||1)).length:a==='mix'?Array.from({length:n}).filter(()=>Math.random()<.7).length:a==='miss'?0:a==='good'?n-1:n;o.onCount&&o.onCount(h);return Promise.resolve(h>=n?'perfect':h>0?'good':'miss')}if(window.__auto){if(window.__auto!=='mix'&&!BOT('q'))return Promise.resolve(window.__auto);/* v80: o.df = how hard this QTE is (tempo, Swift): >1 = more misses, fewer PERFECT */const df=o.df||1,u=Math.random(),bq=BOT('q')||[.3,.21],pP=bq[0]/df,pM=Math.min(.8,Math.max(bq[1],.01)*df);return Promise.resolve(u<pP?'perfect':u>1-pM?'miss':'good')}if(P.assist)return Promise.resolve('good');
 if(!window.QX)return Promise.resolve('good');qteOn=true;
 return tutIdle().then(()=>window.QX.run(kind,{...o,pos:stagePos(),sfx:r=>{SFX[r]();if(r==='perfect'&&kind==='parry')SFX.parry()},onHit:(...a)=>{if(o.onHit)o.onHit(...a);else SFX.card()}}).then(r=>{qteOn=false;if(r==='perfect')FX.flash('#ffffff',.35);return r},()=>{qteOn=false;return 'good'}))}
const DD=['dr','dl','r','l','ur','ul'],rdir=()=>DD[Math.floor(Math.random()*DD.length)];
function cardQTE(c){const early=S.isTut||(S.run&&S.run.room<1);if(c.role==='atk'){if(c.r===0||(early&&c.r<3))return['slash',{dir:rdir()}];if(c.r>=3)return['trace',{n:4}];return['combo',{dirs:[rdir(),rdir()]}]}
 if(c.role==='def')return['hold',{}];return['ring',{}]}
// ----- combat core -----
const cardVal=(id,lv)=>{const c=CARDS[id],e={...c.e},m=lvM(lv);if(e.dmg)e.dmg=Math.round(e.dmg*m);if(e.blk)e.blk=Math.round(e.blk*m);if(e.heal)e.heal=Math.round(e.heal*m);return e};
const effText=e=>{const t=[];if(e.dmg)t.push(TX('โจมตี ')+fmtC(e.dmg*DK)+(e.hits?'×'+e.hits:''));if(e.blk)t.push(TX('โล่ ')+e.blk);if(e.weak)t.push(TX('ศัตรูอ่อนแรง'));if(e.heal)t.push(TX('ฟื้น ')+e.heal);if(e.en)t.push(TX('เร่งชาร์จทีม'));if(e.draw)t.push(TX('จั่ว ')+e.draw);if(e.buff)t.push(TX('ทีมโจมตี +')+e.buff);return t.join(' · ')};
const linkText=e=>{const t=[];if(e.dmg)t.push('+'+fmtC(e.dmg*DK)+TX(' ดาเมจ'));if(e.hits)t.push(TX('ยิงเพิ่ม ')+e.hits+TX(' ครั้ง'));if(e.blk)t.push('+'+e.blk+TX(' โล่'));if(e.bash)t.push(TX('ดาเมจเท่าโล่'));if(e.draw)t.push(TX('จั่ว ')+e.draw);if(e.en)t.push(TX('เร่งชาร์จทีม'));return t.join(' · ')};
const mkF=(name,hp,deck,r)=>({name,hp,max:hp,blk:0,weak:0,str:0,buff:0,en:0,inc:1,deck:deck.slice(),draw:shuffle(r,deck.slice()),disc:[],hand:[],lastRole:null,st:{atk:0,def:0,sup:0,buf:0,link:0,perf:0},plays:{}});
// v20261202k: a new card fills the slot of the card just played (default); P.fillR = old style (always append on the right)
const handOut=(f,i)=>{f.hand.splice(i,1);if(f.ch)f.ch.splice(i,1);if(!f.ch||P.fillR)return;f.holes=(f.holes||[]).map(h=>h>i?h-1:h);f.holes.push(i);f.holes.sort((a,b)=>a-b)};
const handIns=(f,id)=>{let i=f.hand.length;if(f.ch&&!P.fillR&&f.holes&&f.holes.length){i=Math.min(f.holes.shift(),f.hand.length);f.holes=f.holes.map(h=>h>=i?h+1:h)}f.hand.splice(i,0,id);if(f.ch)f.ch.splice(i,0,0)};
const drawN=(f,n,r)=>{for(let k=0;k<n;k++){if(f.hmax&&f.hand.length>=f.hmax)break;if(!f.draw.length){f.draw=shuffle(r,f.disc);f.disc=[]}if(!f.draw.length)break;handIns(f,f.draw.pop())}if(f.hmax&&f.draw.length<2&&f.disc.length){f.draw=shuffle(r,f.disc).concat(f.draw);f.disc=[]}};
// v16e: face focal points for full-body art (x,y as fractions of the image). Auto-detected with an anime-face detector, then checked by hand.
// New character art: add an entry here; missing ids fall back to [.5,.12].
const FOCUS={"scarlet":[0.46,0.18],"linda":[0.47,0.125],"riptide":[0.47,0.21],"granite":[0.46,0.14],"tempest":[0.42,0.11],"solaris":[0.46,0.10],"vesper":[0.47,0.07],"amalthea":[0.586,0.159],"ariel":[0.58,0.115],"c37":[0.52,0.11],"callisto":[0.53,0.18],"ceres":[0.373,0.118],"charon":[0.29,0.17],"enceladus":[0.44,0.15],"eris":[0.56,0.12],"europa":[0.567,0.187],"ganymede":[0.433,0.084],"haumea":[0.45,0.1],"hyperion":[0.44,0.1],"io":[0.555,0.187],"jupiter":[0.4,0.11],"makemake":[0.48,0.09],"mercury":[0.642,0.141],"miranda":[0.48,0.13],"neptune":[0.646,0.146],"pallas":[0.45,0.08],"phobos":[0.535,0.16],"pluto":[0.442,0.145],"quaoar":[0.23,0.07],"rhea":[0.394,0.114],"saturn":[0.371,0.111],"sedna":[0.465,0.121],"titan":[0.475,0.107],"titania":[0.495,0.115],"triton":[0.685,0.171],"umbriel":[0.37,0.1],"uranus":[0.29,0.14],"vesta":[0.541,0.163]};
const focusImg=(id,z)=>{const src=heroImg(id,{full:1});if(!src)return heroArt(id);const [fx,fy]=FOCUS[id]||[.5,.12],ty=Math.min(fy*z,Math.max(.22,1-z*(1-fy)));return`<img class="fimg" src="${src}" alt="" draggable="false" style="--fx:${fx};--fy:${fy};--ty:${(ty*100).toFixed(1)}%;--z:${z}">`};
// v16: enemy-side numbers are shown ×DK (internal math stays small)
const DK=MULT?1:7919,fmtC=n=>{n=Math.max(0,n);return n>=1e9?(n/1e9).toFixed(2)+'B':n>=1e6?(n/1e6).toFixed(n>=1e8?0:n>=1e7?1:2)+'M':n>=1e4?(n/1e3).toFixed(n>=1e5?0:1)+'K':String(Math.round(n))},dHP=v=>MULT?Math.round(Math.max(0,v)).toLocaleString('en-US'):fmtC(Math.round(Math.max(0,v)*DK)),dDmg=a=>Math.max(1,Math.round(a*DK*(.93+Math.random()*.14))).toLocaleString('en-US');window.__dmgFmt=dDmg;
const hit=(s,t,a)=>{if(MULT&&S.f&&t===S.f.p&&s!==t)a*=HX;a=Math.round(a*(s.dmM||1)*afxDm(s))+s.str;if(t.arm>0)a=Math.round(a*ARM_M);if(s.weak>0)a=Math.floor(a*.7);a=Math.max(0,Math.round(a*(t.inc??1)));const b=Math.min(t.blk,a);t.blk-=b;t.hp-=a-b;if(t.hp<=0&&S.f&&t===S.f.p)lastStand(S.f);if(window.__auto&&S.f&&t===S.f.foe)dsAdd(window.__dk||'x',a-b);return a-b};
const dsAdd=(k,v)=>{if(!window.__auto)return;const D=window.__ds=window.__ds||{};D[k]=(D[k]||0)+v};
const capId=()=>{const c=P.cap;return c&&CARDS[c]&&P.own[c]?c:(P.deck||[]).find(id=>CARDS[id]&&CARDS[id].role==='atk'&&P.own[id])||null};
const CAPV={atk:[.2,.25,.3,.35,.35],def:[0,.1,.2,.3,.3],sup:[6,8,10,12,12]};
const CK=()=>{const c=capId();if(!c||!CPTK[c]||(typeof S!=='undefined'&&S.isTut)||!UNL().cap)return{};return CPTK[c]};
const capOf=id=>{const c=CARDS[id];if(!c)return null;const v=CAPV[c.role][c.r];return{role:c.role,v}};
const capTxt=id=>{if(CPTK[id])return TX(CPTK[id].t);const k=capOf(id);if(!k)return'';return k.role==='atk'?`${TX('การ์ดจู่โจมชาร์จเร็วขึ้น')} ${Math.round(k.v*100)}%`:k.role==='def'?`${TX('การ์ดปกป้องติด LINK ได้หลังการ์ดทุกแบบ')}${k.v?` · ${TX('โล่')} +${Math.round(k.v*100)}%`:''}`:`${TX('การ์ดสนับสนุนเติมเกจทีม')} +${k.v} ${TX('ทุกครั้งที่เล่น')}`};
const capFx=role=>{const c=capId();if(!c||S.isTut||!UNL().cap)return 0;if(CPTK[c]){const K=CPTK[c];return role==='atk'?K.atkChg||0:role==='def'?(K.defLink?K.blk||1e-9:0):role==='sup'?K.sync||0:0}const k=capOf(c);return k.role===role?k.v||1e-9:0};
// v50 LINK recipes: 3 fixed role orders. Each step in order = small LINK (card's own LINK bonus); finishing all 3 = recipe effect.
// Progress is per recipe and carries over between Counter phases; the last card of one recipe can start the next (S-A-D-A-S = C then B).
const RCP={A:['atk','def','sup'],B:['def','atk','sup'],C:['sup','atk','def']};
const rcpWild=(f,id)=>!!(f.hmax&&CARDS[id].role==='def'&&capFx('def'));
const rcpStep=(f,role,wild)=>{const pr=f.rp||{},nx={},done=[];let link=false;for(const k in RCP){const R=RCP[k],i=pr[k]||0;let v=i>0&&(R[i]===role||wild||(f.ewk===k&&i===2))?i+1:R[0]===role?1:0;if(v>=2)link=true;if(v>=3){done.push(k);v=R[0]===role?1:0}nx[k]=v}return{nx,done,link}};
const linkReady=(f,id)=>(f.mod&&f.mod[id]==='link')||rcpStep(f,CARDS[id].role,rcpWild(f,id)).link;
// v51: recipes this card would finish now (hand icons) / does it break existing progress (2nd+ card only: a first card that starts a recipe is never punished)
const rcpDone=(f,id)=>rcpStep(f,CARDS[id].role,rcpWild(f,id)).done;
const rcpBrk=(f,id)=>Object.values(f.rp||{}).some(v=>v>0)&&!linkReady(f,id);
// ----- v13 deck styles: half the deck in one role (3/4 = tier II), otherwise HARMONY -----
const STY={blitz:{n:'BLITZ',i:'⚔️',c:'#ff5a6e',d:TX('โจมตีต่อเนื่องสะสม Momentum +8% ต่อใบ (สูงสุด 5) · เกจมึน ขึ้นเร็ว 50% · แต่โดนตีเจ็บขึ้น 15% และโดนตีแล้ว Momentum หาย')},bastion:{n:'BASTION',i:'🛡️',c:'#3db9ff',d:TX('ปัดป้องสำเร็จเก็บ Counter Charge (สูงสุด 3) สวนกลับแรงขึ้นทีละ 50% · ท่าหนักช้าลง 30% · แต่ดาเมจการ์ด -15%')},tactician:{n:'TACTICIAN',i:'✨',c:'#4fe08f',d:TX('การ์ดสนับสนุน +2 วินาทีให้นาฬิกาและเร่งชาร์จเพื่อน · เกจทีมเต็มไว 50% · แต่ดาเมจการ์ด -10%')},harmony:{n:'HARMONY',i:'☯️',c:'#ffd166',d:TX('ทีมสมดุล ดาเมจ +5% และโดนตีเบาลง 5%')}};
// v56: deck style comes from the recipe you close most this run (fork colour you keep choosing): A red→BLITZ, B blue→BASTION, C green→TACTICIAN
const styRun=()=>{const z=(S.run&&S.run.zk)||{},e=Object.entries(z).sort((a,b)=>b[1]-a[1]),tot=e.reduce((a,x)=>a+x[1],0);if(!e.length||e[0][1]<3||e[0][1]/tot<.4)return null;return{k:{A:'blitz',B:'bastion',C:'tactician'}[e[0][0]],t:e[0][1]>=8?2:1}};
const styOf=d=>{const n=d.length||1,c={atk:0,def:0,sup:0};d.forEach(id=>{if(c[CARDS[id].role]!=null)c[CARDS[id].role]++});const [r,v]=Object.entries(c).sort((a,b)=>b[1]-a[1])[0];if(v/n>=.5){const k={atk:'blitz',def:'bastion',sup:'tactician'}[r];return{k,t:v/n>=.75?2:1}}return{k:'harmony',t:1}};
const styChip=(st,full)=>`<span class="chip sty" style="--sc:${STY[st.k].c}" title="${E(STY[st.k].d)}">${STY[st.k].i} ${STY[st.k].n}${st.t>1?' II':''}</span>${full?`<span class="sub stytxt">${E(STY[st.k].d)}${st.t>1?TX(' · ขั้น II แรงขึ้น'):''}</span>`:''}`;
const styM=()=>{const F=S.f;if(!F||!F.sty)return 1;const {k,t}=F.sty;return k==='blitz'?1+(t>1?.1:.08)*(F.mom||0):k==='bastion'?.85:k==='tactician'?.9:1.05};
// v65 vertical slice: what one enemy hit really does if the parry is missed (same maths as hit()), the whole next enemy turn,
// and LAST STAND: a team that started the enemy turn at >= LS_TH of max HP survives a lethal turn at 1 HP (Hades/Zelda style)
const LS_TH=.8;
const missDmg=(e,a)=>{let v=Math.round(a*HX*(e.dmM||1)*afxDm(e))+(e.str||0);if(e.weak>0)v=Math.floor(v*.7);return Math.max(0,Math.round(v*incM()))};
function threatOf(F){if(sqOn(F)&&!S.isTut)return sqThreat(F);const e=F&&F.foe,p=F&&F.p;if(!e||e.stun||e.hp<=0)return 0;const n=Math.max(1,F.ph==='assault'?(F.aN||1):(F.nextN||1));
 if(!e.pat)return Math.max(0,Math.round(((e.intent&&e.intent.dmg)||0)*HX*incM()*(1+.25*(n-1)))-(p.blk||0));
 const x=curMv(e);if(!x||!x.a)return 0;const h=x.h||1,fa=Math.round(x.a*(x.hv?.5:1));let d=(n-1)*h*missDmg(e,fa)+h*missDmg(e,x.a);if(e.charged)d+=n>1?missDmg(e,fa):h*missDmg(e,x.a);return Math.max(0,d-(p.blk||0))}
const lethalNext=F=>!!(F&&!S.isTut&&F.p.hp>0&&threatOf(F)>=F.p.hp);
function lastStand(F){const p=F.p;if(S.isTut||F.lsUsed===F.asId||(F.asHp||0)<p.max*(((typeof window!=='undefined'&&window.__BAL)||{}).ls??LS_TH))return;/* v85: the bot can try another threshold with --bal '{"ls":.9}' (2 = off); the game itself still uses LS_TH */p.hp=1;F.lsUsed=F.asId;F.lsN=(F.lsN||0)+1;S.log.push(`<b>${TX('รอดหวุดหวิด!')}</b> HP 1`);
 if(window.__auto||typeof document==='undefined'||!document.body)return;document.body.classList.add('lstand');setTimeout(()=>document.body.classList.remove('lstand'),2200);
 if(typeof bigText==='function')bigText(TX('รอดหวุดหวิด!'),'lstand',TX('HP เกือบเต็มจึงรอดที่ 1 HP · ตีอีกครั้งตายจริง'));try{SFX.guard&&SFX.guard()}catch(e){}if(navigator.vibrate)try{navigator.vibrate([60,40,120])}catch(e){}
 setTimeout(()=>S.f===F&&tutShow('lstand'),1300)}
const incM=()=>{const F=S.f;if(!F)return 1;const k=F.sty&&F.sty.k;return(S.isTut?1:INC)*(F.mcBurn?1.5:1)*(1-(CK().guard||0))*(F.od?1.5:1)*(k==='blitz'?1.15:k==='harmony'?.95:1)};
const setSlow=on=>{if(typeof document!=='undefined'&&document.body&&document.body.classList)document.body.classList.toggle('slowmo',on);/* v55: BGM stays at one level through QTE (TUM) */};
const csOf=id=>{const F=S.f;if(!F)return cardStats(id);F.cs=F.cs||{};return F.cs[id]||(F.cs[id]=cardStats(id))};
function applyCard(f,t,id,r,m=1){const c=CARDS[id],K=f.hmax?CK():{},ca=(f.lv&&f.hmax?1+csOf(id).atk:1)*(1+(K.dmgHi&&f.hp>f.max*.5?K.dmgHi:0))*(1+(K.stunDmg&&t.stun?K.stunDmg:0))*(1+(K.blaze?.15*Math.min(4,f.blz||0):0))*(1+(K.exe&&t.max&&t.hp<t.max*.3?K.exe:0)),RS=rcpStep(f,c.role,rcpWild(f,id)),L=(f.mod&&f.mod[id]==='link')||(f.zL!=null?f.zL:RS.link),e=cardVal(id,f.lv?f.lv(id):1),fm=f.lv?EL.field(c.el):1,em=EL.mul(c.el,t.el);m*=fm;const zmD=f.hmax&&f.zm!=null&&!S.isTut&&!S.trial?f.zm:1;/* v56: zodiac card multiplier hits damage only (shield/heal stay full) */if(f.hmax&&(trOn('chain')||trOn('gunner'))){if(trOn('chain'))m*=L?2:.5;if(trOn('gunner')&&c.role==='atk')m*=.5}if(!f.hmax)f.en-=c.c;
 if(L)for(const k in c.lk.e)e[k]=(e[k]||0)+c.lk.e[k];f.lastRole=c.role;f.rp=RS.nx;if(K.blaze)f.blz=c.role==='atk'?Math.min(4,(f.blz||0)+1):0;f.st[c.role]++;f.plays[id]=(f.plays[id]||0)+1;if(L)f.st.link++;let dealt=0,blk=0,heal=0;
 const hl=[];if(e.dmg){const per=Math.round((e.dmg+f.buff)*m*zmD*em*ca),cc=f.critC||0,cd=f.critD||1.5;for(let k=0;k<(e.hits||1);k++){const cr=cc>0&&Math.random()<cc,d=hit(f,t,cr?Math.round(per*cd):per);dealt+=d;hl.push([d,cr])}}
 if(e.blk){blk=Math.round(e.blk*m*(f.hmax&&c.role==='def'?1+capFx('def'):1)*(f.hmax?1:MCK()));f.blk+=blk}if(e.bash)dealt+=hit(f,t,f.blk);if(e.weak)t.weak+=e.weak;
 if(e.heal){heal=Math.min(f.max-f.hp,Math.round(e.heal*m*(1+(K.heal||0))*(f.hmax?1:MCK())));f.hp+=heal}if(e.en)f.en=f.hmax?Math.min(EN_MAX,f.en+e.en):f.en+e.en;if(e.draw)drawN(f,e.draw,r);if(e.buff)f.buff+=e.buff;return{dealt,blk,heal,link:L,rcp:f.zR!=null?f.zR:RS.done,em:e.dmg||e.bash?em:1,fm,hl,crits:hl.filter(x=>x[1]).length}}
const startTurn=(f,r)=>{f.blk=0;f.en=3;f.lastRole=null;f.rp=null;f.buff=0;drawN(f,4,r)};
const endTurn=f=>{if(f.weak>0)f.weak--};
function ghostPlan(g,r){const cl=structuredClone({...g,lv:null,blk:0,en:3,lastRole:null,rp:null,buff:0}),dummy={hp:999,blk:0,weak:0,str:0},plan=[];
 for(let k=0;k<10;k++){const ok=cl.hand.map((id,i)=>[id,i]).filter(([id])=>CARDS[id].c<=cl.en);if(!ok.length)break;let best=null,bs=-9;
  for(const [id,i] of ok){const c=CARDS[id];let s=r()*.3+(c.role==='atk'?g.h.aggr:c.role==='def'?1-g.h.aggr+(g.hp<g.max*.4?.4:0):.45);if(linkReady(cl,id))s+=.3+.6*g.h.linky;if(c.c===0)s+=.2;if(s>bs){bs=s;best=[id,i]}}
  cl.hand.splice(best[1],1);applyCard(cl,dummy,best[0],r);plan.push(best[0])}g.plan=plan;g.intent={dmg:999-dummy.hp,blk:cl.blk}}
const ghostPrep=(g,r)=>{drawN(g,g.hs||4,r);ghostPlan(g,r)};
function ghostExec(g,t,r,log){g.blk=0;g.en=3;g.lastRole=null;g.rp=null;g.buff=0;
 for(const id of g.plan){const i=g.hand.indexOf(id);if(i<0||CARDS[id].c>g.en)continue;g.hand.splice(i,1);const o=applyCard(g,t,id,r);g.disc.push(id);if(log)log(`${TX("เอคโค่ใช้")} ${CARDS[id].n}${o.link?' LINK!':''}${o.dealt?` ${TX("โจมตี")} ${o.dealt}`:''}${o.blk?` ${TX("โล่")} ${o.blk}`:''}`);if(t.hp<=0)break}
 g.disc.push(...g.hand);g.hand=[];g.plan=[]}
function enemyAct(e,p,log){e.blk=0;const x=curMv(e);nextMv(e);afxRegen(e);
 if(x.a){const m=e.charged?2:1;e.charged=false;let dm=0;for(let k=0;k<(x.h||1);k++)dm+=hit(e,p,x.a*m);log(`${e.name} ${TX("โจมตี")} ${dm} ${TX("ดาเมจ")}`)}
 if(x.d){e.blk+=x.d*MCK();log(`${e.name} ${TX("สร้างโล่")} ${x.d}`)}if(x.ch){e.charged=true;log(`${e.name} ${TX("ชาร์จพลัง! ท่าหน้าแรง ×2")}`)}}
const scaleMv=(e,x)=>({...x,a:x.a&&Math.round(x.a*(e.ka||1)),d:x.d&&Math.round(x.d*(e.kd||1)*(afx(e,'bulwark')?1.6:1))});
const curMv=e=>{if(!e.pat)return null;if(e.mvs){if(!e.q||!e.q.length)e.q=pickChain(e).map(x=>scaleMv(e,x));return e.q[0]}return e.pat[e.pi%e.pat.length]};
const nextMv=e=>{if(e.mvs)e.q.shift();else e.pi++};
const mvOf=f=>f.mvs?curMv(f).mv:f.pat?(willAttack(f)?'lunge':'guard'):pick(Math.random,ECHOMV[(f.plan&&f.plan[0]&&CARDS[f.plan[0]]&&CARDS[f.plan[0]].role)||'atk']);
const willAttack=e=>e.pat?!!curMv(e).a:e.intent.dmg>0;
function intentOf(e){if(e.stun)return{c:'var(--gold)',h:TX('ศัตรูมึน!'),t:S.isTut?TX('แตะศัตรูรัวๆ · รับดาเมจ ×1.5'):`${gunHow()} · ${TX('รับดาเมจ ×1.5')}`};if(S.f&&S.f.foe===e&&S.f.fl&&S.f.ph!=='assault')return{c:'#ff1a40',h:`⚔ ${TX('โจมตีรัว')} ×${S.f.fl.n}`,t:TX('⏩ ฟันรัวเร็วเต็มสปีด ไม่มี Slow-mo · อ่านคิวลูกศรก่อน'),fl:1};if(S.f&&S.f.foe===e&&heavyNext(S.f)){const x=curMv(e);return{c:'#ff1a40',h:`⚠ ${x&&x.nm?E(x.nm):TX('ท่าหนัก')}`,t:TX('ท่าหนัก! Slow motion เตรียมฟันสวนตามเส้น')}}if(!e.pat)return{c:'var(--atk)',h:`${ICO.atk} ${e.intent.dmg*HX}${e.intent.blk?` <small>${TX("โล่")} ${e.intent.blk}</small>`:''}`,t:TX('ท่าชุดถัดไป เตรียมโล่หรือปัดป้องสวน')};
 const x=curMv(e),nm=(x.ub?`<b>${TX('ท่าผสม')}</b> · `:'')+(x.nm?`<b>${E(x.nm)}</b> · `:''),mn=x.nm?`<small class="mvn">${E(x.nm)}</small>`:'';if(x.a){const v=missDmg(e,x.a*(e.charged?2:1));return{c:'var(--atk)',h:`${ICO.atk} ${v}${x.h>1?'×'+x.h:''}${mn}`,t:nm+TX('จะโจมตี! เตรียมโล่ หรือปัดป้องสวน')}}
 if(x.d)return{c:'var(--def)',h:`${ICO.def} ${x.d*MCK()}${mn}`,t:nm+TX('จะตั้งโล่ จังหวะบุกปลอดภัย')};return{c:'var(--gold)',h:`${ICO.ch} ${TX("ชาร์จ")}${mn}`,t:nm+TX('ท่าถัดไปแรง ×2! เตรียมโล่')}}
function ghostDeck(r,h,size,boost){const d=['mercury','mercury','sedna','sedna','ceres'];while(d.length<size)d.push(wpick(r,IDS,k=>{const c=CARDS[k];return(c.role==='atk'?.4+h.aggr:c.role==='def'?1.4-h.aggr:.6)*(c.r===3?boost*.35:c.r===2?boost:c.r===1?.7:1)}));return d}
function autoBattle(a,b,r){const A=mkF(a.n,40,a.deck,r),B=mkF(b.n,40,b.deck,r);A.h=a.h;B.h=b.h;
 for(let t=0;t<30;t++){ghostPrep(A,r);ghostExec(A,B,r);endTurn(A);if(B.hp<=0)return true;ghostPrep(B,r);ghostExec(B,A,r);endTurn(B);if(A.hp<=0)return false}return A.hp/A.max>=B.hp/B.max}
