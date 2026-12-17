// ----- Trial + Practice (replaces Daily Rift). One special rule per run; 3 rules open each week. -----
const TRULES={chain:['Chain Only','การ์ดที่ไม่ติด LINK แรงครึ่งเดียว แต่ LINK แรง ×2','🔗'],tri:['สามสี','ในมือมีการ์ดจู่โจม ปกป้อง และสนับสนุนครบเสมอ','🎨'],onesword:['ดาบเดียว','ศัตรูโจมตีเร็ว 2 เท่า แต่ปัดป้อง PERFECT ได้ +1⚡','⚔'],noshield:['ไม่มีโล่','การ์ดปกป้องใช้ไม่ได้ ต้องรอดด้วยการปัดป้องอย่างเดียว','🚫'],free:['ฟรีหมด','การ์ดทุกใบ 0⚡ แต่ HP ทีมเหลือครึ่งเดียว','🎁'],gunner:['มือปืน','กระสุนไม่จำกัด แต่การ์ดจู่โจมแรงลดครึ่ง','🔫'],hourglass:['นาฬิกาทราย','ตาเราเหลือ 3 วิ แต่ได้ +2⚡','⏳']};
const TRK=Object.keys(TRULES),WEEK=Math.floor((Date.now()/864e5+3)/7),TRCRY=2;
const weekRules=()=>shuffle(R(WEEK,55),TRK.slice()).slice(0,3);
const TR=()=>(S&&S.trial)||null;
// v56 Heat: the same rules can be switched on in campaign (S.run.heat); trOn() checks Trial and Heat alike
const trOn=k=>!!(S&&(S.trial===k||(S.run&&S.run.heat&&S.run.heat.includes(k))));
const trName=k=>TRULES[k]?`${TRULES[k][2]} ${TX(TRULES[k][0])}`:'';
function trialStart(rule,prac,mob){newRun(WEEK*10+TRK.indexOf(rule)+(prac?Date.now()%9973:0),!!prac);S.trial=rule||null;S.rift=0;if(HOARD&&!prac)bdInit();/* TUM 17 Dec: Trial = dice board (25b-trial-board.js) */if(rule==='free'){S.run.max=S.run.hp=Math.ceil(S.run.max/2)}
 if(prac){S.prac=1;S.story=null;enterRoom(mob&&mob.elite?'elite':'fight',{mob:mob&&mob.m})}}
// "สามสี": swap a duplicate-role card in hand for a missing role from the piles
function triFix(p){if(!trOn('tri')||!p||!p.hand)return;for(const r of['atk','def','sup']){if(p.hand.some(id=>CARDS[id].role===r))continue;const pile=p.draw.some(id=>CARDS[id].role===r)?p.draw:p.disc,j=pile.findIndex(id=>CARDS[id].role===r);if(j<0)continue;const cnt=x=>p.hand.filter(id=>CARDS[id].role===x).length,k=p.hand.findIndex(id=>cnt(CARDS[id].role)>1);if(k<0)continue;const out=p.hand[k];p.hand[k]=pile[j];pile[j]=out;if(p.mod)delete p.mod[out];if(p.jam)delete p.jam[out]}}
const trialView=()=>{if(HOARD)return tcView();const wk=weekRules(),clr=k=>P.trw&&P.trw[WEEK+':'+k],pr=S.prR||'',pf=S.prF||0,foes=[...MOBS.map(m=>({m})),...ELITES.map(m=>({m,elite:1}))],ts=wk.includes(S.trR)?S.trR:(wk.find(k=>!clr(k))||wk[0]);
 return`${backBar('TRIAL')}<section class="glass trial"><h2>⚑ TRIAL <small class="sub">${TX('สัปดาห์นี้')}</small></h2><p class="sub">${HOARD?TX('กระดานทอยเต๋า ทอย 2 ลูกเลือกเดิน 1 ไปหาบอส มีกฎพิเศษ 1 ข้อ เล่นได้ไม่จำกัด · ผ่านครั้งแรกของสัปดาห์ได้'):TX('ด่านสั้น 7 ห้อง มีกฎพิเศษ 1 ข้อ เล่นได้ไม่จำกัด · ผ่านครั้งแรกของสัปดาห์ได้')} ${GEM}${TRCRY}</p>
 <div class="trg">${wk.map(k=>`<button class="trc ${clr(k)?'done':''} ${HOARD&&k===ts?'on':''}" data-a="${HOARD?'trsel':'trial'}" data-k="${k}"><i>${TRULES[k][2]}</i><b>${TX(TRULES[k][0])}</b><small>${TX(TRULES[k][1])}</small><em>${clr(k)?'✓ '+TX('ผ่านแล้ว'):GEM+TRCRY}</em></button>`).join('')}</div>${HOARD?`<button class="btn main big trgo" data-a="trial" data-k="${ts}">🎲 ${TX('เริ่มกระดานทอยเต๋า')} <small>${trName(ts)}</small></button>`:''}</section>
 <section class="glass trial"><h2>🎯 ${TX('ฝึกซ้อม')}</h2><p class="sub">${TX('สู้ไฟต์เดียว เลือกศัตรูและกฎเอง ไม่มีรางวัล ไว้ฝึก Quick Time Event (กดตามจังหวะ) และการต่อดาว')}</p>
 <div class="trchips"><button class="chip ${pr?'':'on'}" data-a="prsel" data-r="">${TX('ไม่มีกฎ')}</button>${TRK.map(k=>`<button class="chip ${pr===k?'on':''}" data-a="prsel" data-r="${k}">${trName(k)}</button>`).join('')}</div>
 <div class="trchips">${foes.map((f,i)=>`<button class="chip ${pf===i?'on':''}" data-a="prsel" data-f="${i}">${f.elite?'☠ ':''}${E(f.m.n.split(' ')[0])}</button>`).join('')}</div>
 <button class="btn ${HOARD?'':'main big'}" data-a="prgo">▶ ${TX('เริ่มฝึก')}</button></section>`};
function trialAct(a,b){if(a==='devtbd'&&HOARD){/* Developer drawer: Trial dice board on any planet, no unlock needed */trialStart(weekRules()[0],false);bdInit(+b.p);return true}if(bdAct(a,b))return true;const foes=[...MOBS.map(m=>({m})),...ELITES.map(m=>({m,elite:1}))];
 if(tcAct(a,b))return true;
 if(a==='trial'){const p=b.p!=null&&b.p!==''?+b.p:null;trialStart(b.k,false);if(HOARD&&p!=null)bdInit(p);return true}
 if(a==='prsel'){if(b.r!=null)S.prR=b.r;if(b.f!=null)S.prF=+b.f;render();return true}
 if(a==='prgo'){trialStart(S.prR||null,true,foes[S.prF||0]);return true}
 return false}
