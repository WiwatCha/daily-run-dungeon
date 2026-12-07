// v55/v56 LINK core = Zodiac. Each foe shows a zodiac constellation on the left of the stage: every star is one card,
// its colour is the role (red ⚔ / blue ⛨ / green ✚), its number is the order. Play the card that matches the lit star.
// - Behind the scenes the star order is a chain of LINK recipes (A/B/C) that overlap, so every 3rd star closes a recipe
//   (big "save point" star). A wrong card sends the chain back to the last save point (and COUNTER-CHARGE +1 hit).
// - Card damage: on-star ×0.6, save-point star ×1, off-star ×0.2 (FEVER: no penalty). Recipes fire as before.
// - All stars lit = SUPERNOVA. ✦ Echo (player-facing: Wildcard / ดาวแทน) (from PERFECT QTEs) stands in for one wrong card.
// - QTE/intercept only reduce damage taken (v54).
const ECHO_MAX=2,FC_PCT={fight:.35,elite:.25,ghost:.25,boss:.13},RCP_PCT={fight:.11,elite:.08,ghost:.08,boss:.04};
const ZROLE_C={atk:'#ff4d5e',def:'#3db9ff',sup:'#4fe08f',buf:'#b46cff'},ZROLE_N={atk:'โจมตี',def:'ป้องกัน',sup:'สนับสนุน',buf:'เสริม'},ZROLE_S={atk:'แดง',def:'ฟ้า',sup:'เขียว',buf:'ม่วง'},ZANY=['atk','def','sup','buf'];
// 12 zodiac signs as one path of 7 stars each (0..100 box). Fewer stars take a subset of the same path.
// v58 (TUM #6): shapes follow the real constellations. [th, en, points, lines, symbol]; the first N points are the playable stars
// (6 normal, 9 boss, 3 on the first learning floors), the rest are faint background stars. Lines join stars by index.
const ZSIGN={aries:['เมษ','ARIES',[[88,30],[64,38],[50,46],[44,58],[30,66],[16,60],[72,20],[24,40],[56,72]],[[0,1],[1,2],[2,3],[3,4],[4,5],[0,6],[5,7],[3,8]],'♈'],
 taurus:['พฤษภ','TAURUS',[[12,16],[28,32],[38,46],[52,56],[64,44],[74,30],[86,12],[84,72],[60,72]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[3,8],[8,7]],'♉'],
 gemini:['เมถุน','GEMINI',[[16,86],[22,60],[25,36],[22,14],[40,10],[44,34],[50,58],[56,84],[70,44],[6,42]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[2,5],[5,8],[2,9]],'♊'],
 cancer:['กรกฎ','CANCER',[[44,8],[46,28],[50,46],[54,62],[72,82],[38,68],[26,88],[66,26],[86,90]],[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[1,7],[4,8]],'♋'],
 leo:['สิงห์','LEO',[[30,70],[30,52],[36,36],[66,38],[92,56],[68,66],[29,20],[16,10],[8,24]],[[0,1],[1,2],[2,6],[6,7],[7,8],[2,3],[3,4],[4,5],[5,0],[3,5]],'♌'],
 virgo:['กันย์','VIRGO',[[50,86],[46,64],[38,47],[24,40],[10,30],[48,30],[60,14],[68,54],[88,60]],[[0,1],[1,2],[2,3],[3,4],[2,5],[5,6],[1,7],[7,8]],'♍'],
 libra:['ตุลย์','LIBRA',[[50,12],[28,38],[40,62],[64,56],[74,32],[82,82],[22,82],[12,58],[58,32]],[[0,1],[1,2],[2,3],[3,4],[4,0],[3,5],[2,6],[1,7]],'♎'],
 scorpius:['พิจิก','SCORPIUS',[[8,12],[13,25],[26,32],[34,42],[42,54],[48,68],[52,84],[68,92],[84,86],[92,72],[84,62],[6,38]],[[0,1],[1,11],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,9],[9,10]],'♏'],
 sagittarius:['ธนู','SAGITTARIUS',[[18,58],[32,70],[36,50],[44,30],[56,48],[68,42],[62,66],[82,56],[80,28]],[[0,1],[0,2],[1,2],[2,3],[3,4],[2,4],[4,5],[4,6],[1,6],[5,7],[6,7],[5,8]],'♐'],
 capricornus:['มังกร','CAPRICORNUS',[[10,22],[18,32],[36,66],[52,80],[66,74],[86,48],[92,30],[70,44],[44,52]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,8],[8,1]],'♑'],
 aquarius:['กุมภ์','AQUARIUS',[[10,20],[28,28],[44,22],[58,34],[70,28],[82,40],[60,54],[48,68],[36,86],[70,80]],[[0,1],[1,2],[2,3],[3,4],[4,5],[3,6],[6,7],[7,8],[6,9]],'♒'],
 pisces:['มีน','PISCES',[[14,88],[30,77],[48,67],[64,58],[78,52],[90,42],[82,32],[70,40],[20,64],[24,40],[30,14]],[[0,1],[1,2],[2,3],[3,4],[4,5],[5,6],[6,7],[7,4],[0,8],[8,9],[9,10]],'♓']};
const ZPLAN={ignis:['aries','leo','sagittarius'],zephyra:['gemini','libra','aquarius'],voltis:['scorpius','aquarius','aries'],terra:['taurus','virgo','capricornus'],aqua:['cancer','scorpius','pisces'],lumen:['leo','virgo','libra'],noxa:['scorpius','capricornus','pisces']};
const zPts=(P,n)=>P.slice(0,Math.min(n,P.length));
const zHash=s=>{let h=7;for(const ch of String(s||''))h=(h*31+ch.charCodeAt(0))>>>0;return h};
// planet 1 is the learning planet until it is cleared: systems unlock floor by floor
const lrnPl=()=>!!(S&&S.camp&&S.run&&(S.run.pi||0)===0&&typeof PLANETS!=='undefined'&&!((P.camp&&P.camp.clear)||[]).includes(PLANETS[0].id));
const runFloor=()=>{const r=S.run;return r&&r.at?r.at[0]:r&&r.room||0};
const qteOff=F=>!S.isTut&&lrnPl()&&runFloor()<1&&F&&F.type==='fight';// floor 1: cards + zodiac only (floor 2 adds QTE)
const echoLocked=()=>lrnPl()&&runFloor()<2;// floor 3 adds Echo
const firstFight=F=>lrnPl()&&runFloor()===0&&F&&F.type==='fight';
const zName=z=>typeof LANG==='undefined'||LANG==='th'?'ราศี'+z.th:z.en;
// v56: a constellation is 1–3 segments of 3 stars. Each segment is one recipe (A/B/C); its FIRST star is a fork that
// accepts either of two colours, and the colour you play picks the recipe (the next two stars then light up in its order).
// Card damage is flat ×0.5 (on or off the stars); the real damage is the recipe at the closing star × Mult.
// Mult starts at 1 each segment: each on-star card adds by rarity (N .15 · SR .25 · SSR .4 · UR .6), doubled on the closing star.
// Wrong star = back to the segment's first star (Mult reset) + enemy +1 hit + Form −4 + LINK streak reset. Nothing else.
const ZMUL=[.15,.25,.4,.6,.6],ZD_CARD=.5,DARK_MAX=2;
function zdSegN(F){const fl=runFloor();if(lrnPl()&&fl<4)return 1;return F.type==='boss'?3:2}
function zdOpts(F){const fl=runFloor();if(lrnPl()&&fl<2)return['A'];if(lrnPl()&&fl<4)return['A','B'];const a=['A','B','C'],k=Math.floor(Math.random()*3);a.splice(k,1);return Math.random()<.5?a:a.reverse()}
// v59 (TUM #5): ONE colour per star. No fork stars: each segment's recipe is picked when the constellation appears.
// Purple ★ Buff star = the middle star of 1 segment (boss: 2) once the learning floors are done: ANY card lights it,
// a Buff card on it gets its powered effect. A Buff card anywhere else = base effect, the line neither moves nor breaks.
const bfOn=()=>!S.isTut&&!(lrnPl()&&runFloor()<4);
function zdBfStars(F,N){if(!bfOn()||N<2)return[];const n=2,/* v59 tune (bot): 2 ★ per constellation (fights: both segments, boss: 2 of 3) to make up for the removed fork stars */j=[...Array(N).keys()].sort(()=>Math.random()-.5).slice(0,n);return j.map(x=>x*3+1).sort((a,b)=>a-b)}
function zdNew(F){if(!F||S.isTut)return;const N=zdSegN(F),segs=Array.from({length:N},()=>{const o=zdOpts(F);return{k:o[Math.floor(Math.random()*o.length)],o}}),ck=Array.from({length:N},(_,j)=>j*3+2);
 for(let j=1;j<N;j++)if(segs[j].k===segs[j-1].k){const alt=['A','B','C'].filter(k=>k!==segs[j-1].k&&(segs[j].o.length>1?true:k===segs[j].k));if(alt.length&&segs[j].o.length>1)segs[j].k=alt[Math.floor(Math.random()*alt.length)]}
 const roles=segs.flatMap(g=>RCP[g.k]),bs=zdBfStars(F,N);
 const pl=(typeof PLANETS!=='undefined'&&S.run&&PLANETS[S.run.pi||0])||{},L=ZPLAN[pl.id]||ZPLAN.ignis,n=(F.zd&&F.zd.n)||0,key=L[(zHash(F.foe.name)+n+(F.foe.ph2?1:0))%L.length],Z=ZSIGN[key];
 F.zd={key,th:Z[0],en:Z[1],pts:zPts(Z[2],N*3),roles,ck,segs,bs,pre:0,i:0,base:0,mult:1,dark:(F.zd&&F.zd.dark)||0,n,v:((F.zd&&F.zd.v)||0)+1};F.dirty=1;
 if(!window.__auto&&S.f===F){if(N>1||bs.length)setTimeout(()=>S.f===F&&tutShow('zds'),1400);if(bs.length)setTimeout(()=>S.f===F&&tutShow('zbf'),1400);if(N>1)setTimeout(()=>S.f===F&&tutShow('zd5'),1400)}}
const zdSegI=z=>Math.min(z.segs.length-1,Math.floor(z.i/3));
const zdFork=z=>!!z&&z.i<z.roles.length&&z.i%3===0&&!z.segs[zdSegI(z)].k;
const zdBs=(z,i)=>!!(z&&z.bs&&z.bs.includes(i==null?z.i:i));
const zdWants=F=>{const z=F&&F.zd;if(!z||z.i>=z.roles.length||z.dark>0)return[];if(zdBs(z))return ZANY;if(zdFork(z))return z.segs[zdSegI(z)].o.map(k=>RCP[k][0]);return[z.roles[z.i]]};
const zdWant=F=>zdWants(F)[0];
const zdMatch=(F,id)=>!!(F&&F.zd&&!F.foe.stun&&CARDS[id]&&zdWants(F).includes(CARDS[id].role));
// how a card will count BEFORE it is applied: {on, cp, lk, ew, off, lost, fev, dk, role, r}
function zdPeek(F,id){const z=F&&F.zd;if(!z||S.isTut||!CARDS[id])return null;const c=CARDS[id],w=zdWants(F),on=w.includes(c.role),cp=z.i%3===2,bs=zdBs(z),bfp=bs&&!!c.bf?1:0;
 if(c.bf&&!bs)return{bf:1};// v59: buff card off the purple star = base effect, line untouched
 if(z.dark>0&&!F.foe.stun)return{dk:1};
 if(F.foe.stun)return{on:on?1:0,cp:on&&cp,lk:on&&z.i%3>0,fev:1,off:on?0:1,role:c.role,r:c.r,bfp};
 if(on)return{on:1,cp,lk:z.i%3>0,role:c.role,r:c.r,bfp,bs:bs?1:0};
 /* v73d (TUM bug: wrong colour still connected): Echo ✦ fills ONLY the last star of a segment that is already 2/3 lit, as its tutorial says. Before, it filled any star, so a wrong card looked like it passed. */
 if(F.ew>0&&!echoLocked()&&w.length&&cp&&z.i>z.base)return{on:1,cp,lk:z.i%3>0,ew:1,role:w[0],r:0};
 return{off:1,lost:z.i>z.base}}
const zdMul=pk=>!pk?null:pk.fev?.6:ZD_CARD;
const zdKey=F=>{const z=F.zd;return z&&z.segs[zdSegI(z)].k};
function zdApply(F,pk){const z=F.zd;if(!z||!pk||pk.dk)return;
 if(pk.on){const at=z.i,j=zdSegI(z),sg=z.segs[j];
  if(at%3===0){if(!sg.k)sg.k=sg.o.find(k=>RCP[k][0]===pk.role)||sg.o[0];const R=RCP[sg.k];for(let q=0;q<3;q++)z.roles[at+q]=R[q];z.mult=Math.round((1+(z.pre||0))*100)/100;z.pre=0}
  z.mult=Math.round((z.mult+(ZMUL[pk.r]||.15)*(pk.cp?2:1))*100)/100;z.i++;F.dirty=1;
  if(pk.cp){z.base=z.i;F.rcpMul=z.mult;if(S.run){S.run.zk=S.run.zk||{};S.run.zk[sg.k]=(S.run.zk[sg.k]||0)+1}}
  zdFx(F,at,pk.cp);softDone('zd1');
  if(z.i>=z.roles.length){fcNova(F);return}if(pk.cp)zHint(F,'cp');else if(z.i===z.roles.length-1)zHint(F,'last');else if(zdBs(z))zHint(F,'next')}
 else if(pk.off&&!pk.fev){if(z.i>z.base)zdRewind(F,1);zHint(F,'off');softMiss('zd1')}}
function zdRewind(F,fx){const z=F.zd;if(!z)return;z.i=z.base;z.mult=1;F.dirty=1;/* v59: colours stay (one colour per star) */
 if(fx){S.log.push(`<b>${TX('ผิดดาว!')}</b> ${TX('ย้อนกลับไปดาวแรกของช่วง')}`);if(!window.__auto){FX.bigNum(TX('ผิดดาว! เส้นแตก'),'red');zdBreakFx()}}}
function zdReset(F){const z=F&&F.zd;if(z&&z.i>z.base)zdRewind(F,0)}
// v56 dark stars: a MISSED parry lets the enemy cover our next star; shoot it (tap it / gun) before the line can continue
function zdDark(F){const z=F&&F.zd;if(!z||S.isTut||F.foe.hp<=0||z.dark>=DARK_MAX)return false;z.dark++;F.dkN=(F.dkN||0)+1;F.dirty=1;S.log.push(`<b>${TX('ดาวโดนล็อก!')}</b> ${TX('ใช้ปืนยิงโซ่ก่อนต่อดาว')}`);
 if(!window.__auto){setTimeout(()=>S.f===F&&FX.bigNum(TX('ดาวโดนล็อก! ยิงปืนปลดล็อก'),'red'),450);setTimeout(()=>S.f===F&&tutShow('dark'),1600)}return true}
function zdShoot(){const F=S.f,z=F&&F.zd;if(!z||!(z.dark>0)||S.paused||S.screen!=='fight'||qteOn)return;const free=trOn('gunner');
 if(!free&&GUN.ammo<=0){if(!window.__auto){FX.bigNum('NO AMMO','red');hintAmmo&&hintAmmo()}return}
 if(!free){GUN.ammo--;if(GUN.gold>0)GUN.gold--}z.dark--;F.dkS=(F.dkS||0)+1;F.dirty=1;addBreak(1);S.log.push(`<b>${TX('ยิงโซ่ขาด!')}</b>`);
 if(!window.__auto){zdChainBreak(z.i);zdUI();const g=document.querySelector(`#zdx .zst[data-i="${z.i}"]`);if(g){g.classList.remove('pop');void g.getBBox();g.classList.add('pop')}FX.bigNum(TX('โซ่ขาด!'),'gold');render()}}
function echoAdd(F,n){if(!F||S.isTut||!F.zd||echoLocked())return;const v0=F.ew||0,v=Math.min(ECHO_MAX,v0+n);if(v===v0)return;F.ew=v;F.ewG=(F.ewG||0)+(v-v0);if(!window.__auto)setTimeout(()=>S.f===F&&!S.busy&&tutShow('ewc'),1200);S.log.push(`<b>✦ ${TX('ดาวแทน')} +${v-v0}</b> (${v}/${ECHO_MAX})`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(`✦ ${TX('ดาวแทน')} ${v}/${ECHO_MAX}`,'gold'),420);F.dirty=1}
function fcNova(F){const {p,foe}=F,z=F.zd;if(foe.hp<=0)return;if(foe.arm>0)armHit(F,foe.arm);
 const kill=firstFight(F),d=kill?hit(p,foe,foe.hp+foe.blk+999):hit(p,foe,Math.round(foe.max*(FC_PCT[F.type]||.25)*(F.tri?1.25:1)));if(kill&&foe.hp>0)foe.hp=0;
 F.novaD=(F.novaD||0)+d;z.n++;addBreak(Math.ceil((foe.bmax||0)/2));addSync(30);formAdd(F,20);S.log.push(`<b>${TX('★ ดาวระเบิด!')}</b> ${zName(z)} ${dDmg(d)}`);
 if(!window.__auto){zdNovaFx(F);setTimeout(()=>{if(S.f!==F)return;bigText(TX('★ ดาวระเบิด!'),'gold',kill?TX('ต่อดาวครบรูป = ชนะ! นี่คือหัวใจของการต่อสู้'):`${zName(z)} ${TX('สว่างครบ!')} ${dDmg(d)}`);FX.flash('#ffffff',kill?.8:.55);FX.hitFoe(d,'p','atk',{crit:1});SFX.crit();SFX.big&&setTimeout(SFX.big,160)},650)}
 if(window.__auto||foe.hp<=0)zdNew(F);else setTimeout(()=>{if(S.f===F&&F.foe.hp>0)zdNew(F)},1300)}
// v59 Buff card effects. pw = played on the purple ★ star (powered).
function bfApply(F,c,pw){const p=F.p,z=F.zd;let t='';
 if(c.bf==='atk'){const v=(pw?c.bs:c.e).buff||0;if(pw)p.buff+=v-(c.e.buff||0);/* applyCard already added e.buff */t=`ATK +${v}`}
 else if(c.bf==='mul'){const v=pw?1:.3;if(z&&z.i<z.roles.length&&z.i%3===0&&!pw)z.pre=Math.round(((z.pre||0)+v)*100)/100;else if(z)z.mult=Math.round((z.mult+v)*100)/100;t=`Mult +${v}`;F.dirty=1}
 else if(c.bf==='crit'){F.bcr=pw?{n:3,cc:1,cd:.5}:{n:2,cc:.3,cd:0};t=pw?'CRIT ×3':'CRIT +30%'}
 F.bfN=(F.bfN||0)+1;if(pw)F.bfP=(F.bfP||0)+1;S.log.push(`<b>★ ${c.n}</b>${pw?' POWERED!':''} ${t}`);
 if(!window.__auto)setTimeout(()=>S.f===F&&(pw?bigText(`★ ${c.sk}!`,'gold',TX(c.bt[1])):FX.bigNum(`★ ${t}`,'gold')),180)}
// captain (or No.37) speaks short hints with a mood portrait while hints are on
function zHint(F,k){if(window.__auto||S.isTut||!F||!F.zd||hintLv()<1)return;const now=Date.now();if(k!=='cp'&&k!=='last'&&now-(zHint.t||0)<6000)return;zHint.t=now;const c=capId(),who=c&&AVM[c]?c:'c37',ws=zdWants(F),w=ws[0],w2=ws[1];if(!w)return;
 const EN=typeof LANG!=='undefined'&&LANG!=='th',RN={atk:['red','attack'],def:['blue','defense'],sup:['green','support']}[w],L=EN?{next:[w2?`Fork! ${RN[0]} or ${({atk:'red',def:'blue',sup:'green'})[w2]}, your pick`:`${RN[0]} star is blinking, play ${RN[1]}!`,'ready'],off:[`Wrong star! Next: ${RN[1]} card`,'gah'],cp:['Segment closed! Full damage!','hype'],last:['One more star: Nova Blast!','focus']}[k]:{next:[w2?`ทางแยก! ดาว${ZROLE_S[w]}หรือ${ZROLE_S[w2]} เลือกเอง`:`ดาว${ZROLE_S[w]}กะพริบ ลงการ์ด${ZROLE_N[w]}!`,'ready'],off:[`ผิดดาว! ต่อไป: การ์ด${ZROLE_N[w]}`,'gah'],cp:['ปิดช่วงดาวแล้ว! ดาเมจเข้าเต็มๆ','hype'],last:['อีกดวงเดียว ดาวระเบิด!','focus']}[k];
 const L2=k==='next'&&zdBs(F.zd)?[EN?'Boost Star ★: any card connects. A Boost Card gets full power!':'ดาวเสริมพลัง ★ ลงใบไหนก็ต่อได้ การ์ดเสริมได้พลังเต็ม!','hype']:L;if(L2)setTimeout(()=>S.f===F&&bark(who,L2[0],L2[1]),k==='off'?500:200)}
// v53 hint tiers (Aura): 2 = full (star-coloured glow + best-card nudge), 1 = small colour dot only, 0 = nothing.
// Planet 1: floors 1–4 full, 5–7 dot, from floor 8 off (popup once). Options can force it back on, Normal only.
const hintForced=()=>P.aura===true&&((S.run&&S.run.dif)||0)===0;
function hintLv(){if(S.isTut)return 2;if(hintForced())return 2;if(P.aura===false||P.hintOff)return 0;const r=S.run;if(!r||(r.pi||0)>0)return 0;const fl=runFloor();return fl<4?2:fl<7?1:0}
function hintGate(){if(S.isTut||!S.run)return;const early=(S.run.pi||0)===0&&runFloor()<7;if(hintForced()&&!early)S.run.ast=1;if(P.hintOff||early)return;P.hintOff=1;saveP();if(P.aura==null)setTimeout(()=>S.screen==='fight'&&tutShow('hintoff'),900)}
const astTag=()=>S.run&&S.run.ast?`<b class="asttag" title="${TX('เปิดตัวช่วย LINK ในตัวเลือกเกม')}">Assist</b>`:'';
// best-card helper: zodiac first
function zdVal(F,p,id){if(!F.zd||F.foe.stun)return 0;const pk=zdPeek(F,id);if(!pk||pk.dk||pk.bf)return 0;if(pk.ew)return 1.2;if(pk.bfp)return 5;if(pk.on)return(pk.cp?4:3)+(pk.r||0)*(pk.cp?.5:-.15);return pk.lost?-3:-1}
// fixed QTE rhythm per enemy: n normal, f fast, s slow, b breathe (ring grows back out, then closes), h feint (hold)
const QPAT={fight:['nnfs','bnnf','ffsn','snbf'],big:['nhfb','fbhs','hnff','bshn']};
function qPat(F){const L=QPAT[F.type==='fight'?'fight':'big'],t=L[(zHash(F.foe.name)+(F.foe.ph2?1:0))%L.length];F.qpi=(F.qpi||0);const k=t[F.qpi%t.length];F.qpi++;return k}
