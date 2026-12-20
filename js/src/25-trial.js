// ----- Trial + Practice (replaces Daily Rift). One special rule per run; 3 rules open each week. -----
const TRULES={chain:['Chain Only','การ์ดที่ไม่ติด LINK แรงครึ่งเดียว แต่ LINK แรง ×2','🔗'],tri:['สามสี','ในมือมีการ์ดจู่โจม ปกป้อง และสนับสนุนครบเสมอ','🎨'],onesword:['ดาบเดียว','ศัตรูโจมตีเร็ว 2 เท่า แต่ปัดป้อง PERFECT ได้ +1⚡','⚔'],noshield:['ไม่มีโล่','การ์ดปกป้องใช้ไม่ได้ ต้องรอดด้วยการปัดป้องอย่างเดียว','🚫'],free:['ฟรีหมด','การ์ดทุกใบ 0⚡ แต่ HP ทีมเหลือครึ่งเดียว','🎁'],gunner:['มือปืน','กระสุนไม่จำกัด แต่การ์ดจู่โจมแรงลดครึ่ง','🔫'],hourglass:['นาฬิกาทราย','ตาเราเหลือ 3 วิ แต่ได้ +2⚡','⏳']};
const TRK=Object.keys(TRULES),WEEK=Math.floor((Date.now()/864e5+3)/7),TRCRY=2;
const weekRules=()=>shuffle(R(WEEK,55),TRK.slice()).slice(0,3);

// v56 Heat: the same rules can be switched on in campaign (S.run.heat); trOn() checks Trial and Heat alike

const trName=k=>TRULES[k]?`${TRULES[k][2]} ${TX(TRULES[k][0])}`:'';
function trialStart(rule,prac,mob){newRun(WEEK*10+TRK.indexOf(rule)+(prac?Date.now()%9973:0),!!prac);S.trial=rule||null;S.rift=0;if(!prac)bdInit();/* TUM 17 Dec: Trial = dice board (25b-trial-board.js) */if(rule==='free'){S.run.max=S.run.hp=Math.ceil(S.run.max/2)}
 if(prac){S.prac=1;S.story=null;enterRoom(mob&&mob.elite?'elite':'fight',{mob:mob&&mob.m})}}
// "สามสี": swap a duplicate-role card in hand for a missing role from the piles

const trialView=()=>{{return tcView();}};
function trialAct(a,b){if(a==='devtbd'){/* Developer drawer: Trial dice board on any planet, no unlock needed */trialStart(weekRules()[0],false);bdInit(+b.p);return true}if(bdAct(a,b))return true;const foes=[...MOBS.map(m=>({m})),...ELITES.map(m=>({m,elite:1}))];
 if(tcAct(a,b))return true;
 if(a==='trial'){const p=b.p!=null&&b.p!==''?+b.p:null;trialStart(b.k,false);if(p!=null)bdInit(p);return true}
 if(a==='prsel'){if(b.r!=null)S.prR=b.r;if(b.f!=null)S.prF=+b.f;render();return true}
 if(a==='prgo'){trialStart(S.prR||null,true,foes[S.prF||0]);return true}
 return false}
