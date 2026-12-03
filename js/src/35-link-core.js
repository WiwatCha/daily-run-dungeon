// v55 LINK core = Zodiac. Each foe shows a zodiac constellation on the left of the stage: every star is one card,
// its colour is the role (red ⚔ / blue ⛨ / green ✚), its number is the order. Play the card that matches the lit star.
// - Behind the scenes the star order is a chain of LINK recipes (A/B/C) that overlap, so every 3rd star closes a recipe
//   (big "save point" star). A wrong card sends the chain back to the last save point (and COUNTER-CHARGE +1 hit).
// - Card damage: on-star ×0.6, save-point star ×1, off-star ×0.2 (FEVER: no penalty). Recipes fire as before.
// - All stars lit = SUPERNOVA. ✦ Echo (from PERFECT QTEs) stands in for one wrong card.
// - QTE/intercept only reduce damage taken (v54).
const ECHO_MAX=2,ZD_M={on:.6,cp:1,off:.2},FC_PCT={fight:.35,elite:.25,ghost:.25,boss:.13},RCP_PCT={fight:.11,elite:.08,ghost:.08,boss:.04};
const ZROLE_C={atk:'#ff4d5e',def:'#3db9ff',sup:'#4fe08f'},ZROLE_N={atk:'โจมตี',def:'ป้องกัน',sup:'สนับสนุน'},ZROLE_S={atk:'แดง',def:'ฟ้า',sup:'เขียว'};
// 12 zodiac signs as one path of 7 stars each (0..100 box). Fewer stars take a subset of the same path.
const ZSIGN={aries:['เมษ','ARIES',[[8,40],[24,28],[44,24],[62,30],[76,44],[84,62],[78,82]]],
 taurus:['พฤษภ','TAURUS',[[6,18],[22,30],[38,42],[54,50],[68,42],[86,30],[70,74]]],
 gemini:['เมถุน','GEMINI',[[10,16],[30,20],[52,18],[74,22],[86,40],[70,64],[54,86]]],
 cancer:['กรกฎ','CANCER',[[46,8],[48,28],[52,50],[32,66],[14,84],[70,68],[88,82]]],
 leo:['สิงห์','LEO',[[86,22],[72,10],[58,22],[62,42],[40,54],[16,62],[30,84]]],
 virgo:['กันย์','VIRGO',[[6,30],[24,38],[42,30],[56,46],[50,68],[72,60],[92,74]]],
 libra:['ตุลย์','LIBRA',[[40,8],[62,14],[76,34],[58,52],[30,42],[20,66],[74,84]]],
 scorpius:['พิจิก','SCORPIUS',[[6,30],[22,24],[38,34],[54,44],[70,52],[86,42],[90,20]]],
 sagittarius:['ธนู','SAGITTARIUS',[[50,8],[44,28],[58,44],[36,58],[20,80],[60,72],[82,56]]],
 capricornus:['มังกร','CAPRICORNUS',[[88,12],[80,40],[62,62],[40,72],[16,62],[34,44],[58,38]]],
 aquarius:['กุมภ์','AQUARIUS',[[10,12],[28,30],[40,52],[58,36],[70,58],[86,40],[78,84]]],
 pisces:['มีน','PISCES',[[52,6],[42,26],[32,46],[24,66],[48,84],[70,64],[88,48]]]};
const ZPLAN={ignis:['aries','leo','sagittarius'],zephyra:['gemini','libra','aquarius'],voltis:['scorpius','aquarius','aries'],terra:['taurus','virgo','capricornus'],aqua:['cancer','scorpius','pisces'],lumen:['leo','virgo','libra'],noxa:['scorpius','capricornus','pisces']};
const ZSUB={3:[0,3,6],5:[0,1,3,5,6],7:[0,1,2,3,4,5,6]};
const zHash=s=>{let h=7;for(const ch of String(s||''))h=(h*31+ch.charCodeAt(0))>>>0;return h};
// planet 1 is the learning planet until it is cleared: systems unlock floor by floor
const lrnPl=()=>!!(S&&S.camp&&S.run&&(S.run.pi||0)===0&&typeof PLANETS!=='undefined'&&!((P.camp&&P.camp.clear)||[]).includes(PLANETS[0].id));
const runFloor=()=>{const r=S.run;return r&&r.at?r.at[0]:r&&r.room||0};
const qteOff=F=>!S.isTut&&lrnPl()&&runFloor()<1&&F&&F.type==='fight';// floor 1: cards + zodiac only (floor 2 adds QTE)
const echoLocked=()=>lrnPl()&&runFloor()<2;// floor 3 adds Echo
const firstFight=F=>lrnPl()&&runFloor()===0&&F&&F.type==='fight';
const zName=z=>typeof LANG==='undefined'||LANG==='th'?'ราศี'+z.th:z.en;
function zdChain(F){const pi=(S.run&&S.run.pi)||0,fl=runFloor(),pk=a=>a[Math.floor(Math.random()*a.length)];
 if(pi===0&&S.camp&&fl<2)return['A'];if(pi===0&&S.camp&&fl<4)return[pk(['A','B'])];
 if(F.type==='fight')return pk([['A','C'],['B','C'],['C','B']]);return pk([['A','C','B'],['B','C','B'],['C','B','C']])}
function zdNew(F){if(!F||S.isTut)return;const seq=zdChain(F),roles=RCP[seq[0]].slice(),ck=[2];
 for(let j=1;j<seq.length;j++){const R=RCP[seq[j]];if(R[0]===roles[roles.length-1])roles.push(R[1],R[2]);else roles.push(...R);ck.push(roles.length-1)}
 const pl=(typeof PLANETS!=='undefined'&&S.run&&PLANETS[S.run.pi||0])||{},L=ZPLAN[pl.id]||ZPLAN.ignis,n=(F.zd&&F.zd.n)||0,key=L[(zHash(F.foe.name)+n+(F.foe.ph2?1:0))%L.length],Z=ZSIGN[key],sub=ZSUB[roles.length]||ZSUB[7];
 F.zd={key,th:Z[0],en:Z[1],pts:sub.map(k=>Z[2][k]),roles,ck,seq,i:0,base:0,n,v:((F.zd&&F.zd.v)||0)+1};F.dirty=1;
 if(!window.__auto&&S.f===F){if(seq.includes('B'))setTimeout(()=>S.f===F&&tutShow('zdB'),1400);if(roles.length>3)setTimeout(()=>S.f===F&&tutShow('zd5'),1400)}}
const zdWant=F=>F&&F.zd&&F.zd.roles[F.zd.i];
const zdMatch=(F,id)=>!!(F&&F.zd&&!F.foe.stun&&CARDS[id]&&CARDS[id].role===zdWant(F));
// which recipe key closes at star i (for Echo filling a save-point star)
const zdSeg=(z,i)=>{for(let j=0;j<z.ck.length;j++)if(i<=z.ck[j])return z.seq[j];return null};
// decide how a card will count BEFORE it is applied: {on, cp, ew, off, lost, fev}
function zdPeek(F,id){const z=F&&F.zd;if(!z||S.isTut||!CARDS[id])return null;const role=CARDS[id].role,on=role===z.roles[z.i];
 if(F.foe.stun)return{on:on?1:0,cp:on&&z.ck.includes(z.i),fev:1,off:on?0:1};
 if(on)return{on:1,cp:z.ck.includes(z.i)};
 if(F.ew>0&&!echoLocked())return{on:1,cp:z.ck.includes(z.i),ew:1};
 return{off:1,lost:z.i>z.base}}
const zdMul=pk=>!pk?null:pk.fev?(pk.cp?ZD_M.cp:pk.on?ZD_M.on:.6):pk.cp?ZD_M.cp:pk.on?ZD_M.on:ZD_M.off;
function zdApply(F,pk){const z=F.zd;if(!z||!pk)return;
 if(pk.on){const at=z.i;z.i++;if(pk.cp)z.base=z.i;F.dirty=1;zdFx(F,at,pk.cp);
  if(z.i>=z.roles.length){fcNova(F);return}if(pk.cp)zHint(F,'cp');else if(z.i===z.roles.length-1)zHint(F,'last')}
 else if(pk.off&&!pk.fev){if(z.i>z.base){z.i=z.base;F.dirty=1;S.log.push(`<b>${TX('ผิดดาว!')}</b> ${TX('ย้อนกลับไปดาวใหญ่ล่าสุด')}`);if(!window.__auto){FX.bigNum(TX('ผิดดาว! เส้นแตก'),'red');zdBreakFx()}}zHint(F,'off')}}
function zdReset(F){const z=F&&F.zd;if(z&&z.i>z.base){z.i=z.base;F.dirty=1}}
function echoAdd(F,n){if(!F||S.isTut||!F.zd||echoLocked())return;const v0=F.ew||0,v=Math.min(ECHO_MAX,v0+n);if(v===v0)return;F.ew=v;F.ewG=(F.ewG||0)+(v-v0);if(!window.__auto)setTimeout(()=>S.f===F&&!S.busy&&tutShow('ewc'),1200);S.log.push(`<b>✦ Echo +${v-v0}</b> (${v}/${ECHO_MAX})`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(`✦ Echo ${v}/${ECHO_MAX}`,'gold'),420);F.dirty=1}
function fcNova(F){const {p,foe}=F,z=F.zd;if(foe.hp<=0)return;if(foe.arm>0)armHit(F,foe.arm);
 const kill=firstFight(F),d=kill?hit(p,foe,foe.hp+foe.blk+999):hit(p,foe,Math.round(foe.max*(FC_PCT[F.type]||.25)*(F.cons?1.25:1)));if(kill&&foe.hp>0)foe.hp=0;
 F.novaD=(F.novaD||0)+d;z.n++;addBreak(Math.ceil((foe.bmax||0)/2));addSync(30);formAdd(F,20);S.log.push(`<b>★ SUPERNOVA!</b> ${zName(z)} ${dDmg(d)}`);
 if(!window.__auto){zdNovaFx(F);setTimeout(()=>{if(S.f!==F)return;bigText('★ SUPERNOVA!','gold',`${zName(z)} ${TX('สว่างครบ!')} ${dDmg(d)}`);FX.flash('#ffffff',.55);FX.hitFoe(d,'p','atk',{crit:1});SFX.crit();SFX.big&&setTimeout(SFX.big,160)},650)}
 if(window.__auto||foe.hp<=0)zdNew(F);else setTimeout(()=>{if(S.f===F&&F.foe.hp>0)zdNew(F)},1300)}
// captain (or No.37) speaks short hints with a mood portrait while hints are on
function zHint(F,k){if(window.__auto||S.isTut||!F||!F.zd||hintLv()<1)return;const now=Date.now();if(k!=='cp'&&k!=='last'&&now-(zHint.t||0)<6000)return;zHint.t=now;const c=capId(),who=c&&AVM[c]?c:'c37',w=zdWant(F);if(!w)return;
 const EN=typeof LANG!=='undefined'&&LANG!=='th',RN={atk:['red','attack'],def:['blue','defense'],sup:['green','support']}[w],L=EN?{next:[`${RN[0]} star is blinking, play ${RN[1]}!`,'ready'],off:[`Wrong star! Next: ${RN[1]} card`,'gah'],cp:['Segment closed! Full damage!','hype'],last:['One more star: SUPERNOVA!','focus']}[k]:{next:[`ดาว${ZROLE_S[w]}กะพริบ ลงการ์ด${ZROLE_N[w]}!`,'ready'],off:[`ผิดดาว! ต่อไป: การ์ด${ZROLE_N[w]}`,'gah'],cp:['ปิดช่วงดาวแล้ว! ดาเมจเข้าเต็มๆ','hype'],last:['อีกดวงเดียว SUPERNOVA!','focus']}[k];
 if(L)setTimeout(()=>S.f===F&&bark(who,L[0],L[1]),k==='off'?500:200)}
// v53 hint tiers (Aura): 2 = full (star-coloured glow + best-card nudge), 1 = small colour dot only, 0 = nothing.
// Planet 1: floors 1–4 full, 5–7 dot, from floor 8 off (popup once). Options can force it back on, Normal only.
const hintForced=()=>P.aura===true&&((S.run&&S.run.dif)||0)===0;
function hintLv(){if(S.isTut)return 2;if(hintForced())return 2;if(P.aura===false||P.hintOff)return 0;const r=S.run;if(!r||(r.pi||0)>0)return 0;const fl=runFloor();return fl<4?2:fl<7?1:0}
function hintGate(){if(S.isTut||!S.run)return;const early=(S.run.pi||0)===0&&runFloor()<7;if(hintForced()&&!early)S.run.ast=1;if(P.hintOff||early)return;P.hintOff=1;saveP();if(P.aura==null)setTimeout(()=>S.screen==='fight'&&tutShow('hintoff'),900)}
const astTag=()=>S.run&&S.run.ast?`<b class="asttag" title="${TX('เปิดตัวช่วย LINK ในตัวเลือกเกม')}">Assist</b>`:'';
// best-card helper: zodiac first
function zdVal(F,p,id){if(!F.zd||F.foe.stun)return 0;const pk=zdPeek(F,id);if(!pk)return 0;if(pk.ew)return 1.2;if(pk.on)return pk.cp?4:3;return pk.lost?-3:-1}
// fixed QTE rhythm per enemy: n normal, f fast, s slow, b breathe (ring grows back out, then closes), h feint (hold)
const QPAT={fight:['nnfs','bnnf','ffsn','snbf'],big:['nhfb','fbhs','hnff','bshn']};
function qPat(F){const L=QPAT[F.type==='fight'?'fight':'big'],t=L[(zHash(F.foe.name)+(F.foe.ph2?1:0))%L.length];F.qpi=(F.qpi||0);const k=t[F.qpi%t.length];F.qpi++;return k}
