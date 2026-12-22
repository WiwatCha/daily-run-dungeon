/* v78 parry rewards: GOOD damage share, Ultimate % for PERFECT / GOOD */




// v50 LINK recipe effects (A Starfall / B Echo Guard / C Lumen Surge) + Constellation when all 3 are done in one fight
const RCPI={A:{n:'Starfall',f:'ระเบิดดาเมจ!',i:'🔺',c:'#ff5a6e',t:'ระเบิดดาเมจเพิ่ม 50% ของดาเมจการ์ดรอบนี้'},B:{n:'Star Guard',f:'สร้างโล่!',i:'🔷',c:'#3db9ff',t:'ได้โล่ + ช่วง PERFECT กว้างขึ้น 3 ครั้งถัดไป'},C:{n:'Lumen Surge',f:'เร่งพลังงาน!',i:'🟢',c:'#4fe08f',t:'Energy +1 รอบหน้า + เกจท่าไม้ตาย +20% + การ์ดใบถัดไป −1⚡'}};

const formRank=F=>{const v=F&&F.form!=null?F.form:50;return v>=85?'S':v>=65?'A':v>=40?'B':'C'};

/* fix: delayed LINK recipe hit can kill the foe */


/* v87 perf: a hit used to replace the whole HP bar (outerHTML) per hit; now only its style vars change unless the bar's markup really differs */

// ---- v43 clarity: phase banner, phase strip, energy drain ghost, shield wall, heal FX ----




// v46 Plasma Core Cells: 5 slanted cells; full = plasma, partial = liquid fill from the bottom, spent cells shatter






function bigText(t,cls,sub){if((typeof document==='undefined')||!document.body.appendChild)return;/* v83: in a fight the title goes to the result slot over the foe, the sub line to the instruction line */if(S.screen==='fight'&&S.f){rq(t,cls);if(sub)cue(E(sub),1800);return}const d=document.createElement('div');d.className='bfx '+cls;d.innerHTML=`<i class="bsl"></i><b>${t}</b>${sub?`<small>${E(sub)}</small>`:''}`;document.body.appendChild(d);setTimeout(()=>d.remove(),1200);
 if(cls!=='blue'){const a=document.getElementById('app');if(a&&a.classList){reAnim(a,'shk')}}}
function bark(id,txt,mood){if((!id)||!(CARDS[id]||AVM[id])||typeof document==='undefined')return;const el=document.getElementById('bark');if(!el||!el.classList)return;if((novaSay.until||0)>Date.now())return;el.classList.remove('nv');const av=mood&&avSrc(id,mood);el.innerHTML=`<i class="bav ${av?'avm':''}">${av?`<img class="artimg" src="${av}" alt="" draggable="false">`:heroArt(id)}</i><div class="bb"><b>${id==='c37'?(V2()?'COMMANDER NO.37':TX('หมายเลข 37')):CARDS[id].n}</b><span>${E(TX(txt))}</span></div>`;barkShow(el,window.HUD2&&HUD2()?4500:3800)}
// v72: shared show/position for the dialogue box (crew barks and Nova hints). Portrait: full-width strip on the stage's bottom edge.
function barkShow(el,ms){const h2=window.HUD2&&HUD2();el.classList.add('subt');if(h2)['left','right','margin','max-width','top','width'].forEach(k=>el.style.removeProperty(k));else{const sg=document.querySelector('#app .stagewrap'),r=sg&&sg.getBoundingClientRect();if(r&&r.width>10){el.style.setProperty('left',Math.round(r.left+6)+'px','important');el.style.setProperty('right','auto','important');el.style.setProperty('margin','0','important');el.style.setProperty('width',Math.round(r.width-12)+'px','important');el.style.setProperty('max-width',Math.round(r.width-12)+'px','important');el.style.setProperty('top',Math.round(r.bottom-el.offsetHeight-6)+'px','important')}}v2Callout(el);reAnim(el,'on');el.until=Date.now()+ms;clearTimeout(bark.t);bark.t=setTimeout(()=>el.classList.remove('on'),ms);if(S.screen!=='fight'&&typeof barkHandoff==='function')setTimeout(()=>barkHandoff(S.screen),120)}
// v21 comedy barks with expression avatars: No.37 or the active captain heroine, picked by event, throttled
function gag(ev,ch){const F=S.f;if(!F||S.isTut)return;const now=Date.now();if(ev!=='low'&&ev!=='win'&&now-(gag.t||0)<7000)return;if(Math.random()>(ch??1))return;const c=capId(),cap=c&&AVM[c]&&c!=='c37'?c:null,who=cap&&Math.random()<.6?cap:'c37',L=GAG[who==='c37'?'c37':'cap'][ev];if(!L)return;gag.t=now;const [m,t]=pickL(L);setTimeout(()=>bark(who,t,m),ev==='win'?300:0)}

const pickL=a=>a[Math.floor(Math.random()*a.length)];

// ----- real-time clock: energy refills, enemy acts when its bar fills -----

const tGrade=()=>{const F=S.f;if(!F||!isFinite(F.lim))return['',0];if(F.od)return['C',0];const q=(F.lim-F.time)/F.lim;return q>.5?['S',150]:q>.25?['A',75]:['B',25]};


// enemy combo length for the next ASSAULT (shown as intent during COUNTER)




// ===== v16 commander gun: hold to fire, weak points, core interrupt, overcharge =====
/* TUM 12 Dec: PC fires with the RIGHT mouse button on the enemy (hold = keep firing). Phones: one tap on the enemy = one shot (TUM 12 Dec, mobile fb: touch-and-hold missed and wasted ammo). Each platform is taught its own way. */




const gunP=()=>P.gun||(P.gun={pw:0,mg:0,sp:0}),gunTot=()=>{const g=gunP();return 1+g.pw+g.mg+g.sp};


// v50: shot lands exactly where the finger touches (old 46px lift removed)






/* one trigger pull: the hold loop above (PC right button) and a phone tap both come here */

/* phone tap = exactly one shot where the finger landed; taps closer than 90 ms are one tap (no double fire) */



// v59 HUD (TUM): Core-Overload bar = 8 slanted cells filling cyan to pink, glowing cracks on filled cells, shakes near full


// ----- v16d: DANGER alarm + HP bar cracks -----




/* v87 perf: restart a CSS animation class without forcing a synchronous layout (was: remove, read offsetWidth, add) */
function reAnim(el,c){if(!el)return;el.classList.remove(c);requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add(c)))}

// v45: cute Nova hint when an enemy move can be shot down (full bubble the first 3 times per stage, then a small icon)


// v47: glowing target ring + short timer on the foe while it can be shot

// v47: place a subtitle-style strip at the bottom-left of the battle stage (above the log line), never over the foe's middle




// v60 Flurry Barrage (spec: plans/flurry-riposte-spec.md): elite/crew 4 hits, boss Phase 2 5 hits, in ONE multi-arrow QTE on the
// music grid (~700 ms apart). Rolled when the counter phase starts so Next Move can warn; never twice in a row; no slow-mo except the
// first Flurry of a run (onboarding) or the slow-mo setting. No MISS in the set = ENCORE (not with assist).


// v60 (TUM mockup) Tactical Cyber-Ribbon: dark glass strip with slanted neon-red edges across the stage at eye level, chevrons + hit
// count on the left, warning in the middle, [full speed] tag only when there is no slow-mo. Slides in 0.15s, edge flash + siren, slides out.

// v60 (TUM mockup) Visual comic-strip tutorial: 3 panels (signal -> action -> reward), one big button, Space on PC. Freezes the fight like tutCards.


/* v70: first time a move is met (per move name and per kind p=parry d=dodge), its QTE runs in slow-mo with a ghost hand. Saved, never repeats */
/* v72 blade parry prototype: band width / timing per difficulty (Normal wide, Hard, Expert thin). ?blade=0 = old arrow parry, ?bwl=0|1|2 forces a level for testing */
/* v73c: a QTE shot uses our real gun: same tracer, same sound */

/* v75 per-hit feedback: every parried slash / shot / missile plays the parry sound at once; every hit that gets through = miss tone + MC hurt voice (+ red flash in the QTE) *//* v75b warning: two alarm beeps while the incoming attack is announced */
/* v75 (TUM): the gun + ammo panel hugs the left side of the leftmost hand card on every landscape size (cards keep a minimum size on small screens, so CSS alone cannot place it) */


/* v85 (TUM 11 Dec): ranged volleys come in 4 shot types (plasma / missile / needle / heavy shell; QX SHOT in js/qte.js), each with its own speed and 3-7 shots.
   A bullet deflected or shot back along a line that reaches the foe hurts it: share of the attack's damage per bullet (PERFECT 100%, GOOD 50%). First sight of a type = slow-mo + caption. ?shot=plasma|missile|needle|heavy forces a type */

/* 2 = first of its colour: hand + caption; 1 = new move, same colour: slow-mo + hand only */

// v46 step-by-step tutorials: each new system explains itself once, the first time it matters (one popup, game paused)
const TUTX={cells:['⚡ Energy','พลังงาน ⚡ มี 5 ช่อง<br>ช่อง<b>สีทอง</b> = ใช้ได้ · ช่องที่กำลังเติม = รอชาร์จ'],
 parry:['🗡 ปัดป้องดาบ','<b>ลูกศรขึ้นก่อน</b> จำทิศไว้<br>รอ<b>วงแดงหดเข้าวงทอง</b> แล้วปัดป้องตามลูกศร<br>ฟังเสียง ติ๊ก-ติ๊ก แล้วปัดป้องจังหวะที่ 3'],
 ltr:['✦ ท่าตัวอักษร','ศัตรูแต่ละตัวมี<b>ท่าฟันประจำ</b> (V N Z S W M X) ดาวไกลขึ้น ท่ายากขึ้น<br>กดค้างที่ <b>①</b> แล้วลากย้อนตามเส้น<b>ผ่าน ✦ ทุกมุม</b><br>ดาบชนกันที่ ✦ กลางทาง = PERFECT'],
 slow:['🐢 Slow-mo','ระดับ Normal เกมจะช้าลงทุกครั้งที่ปัดป้องดาบ ช่วยให้ตามทัน<br>(เปิดได้ทุกระดับในตั้งค่า)'],
 ult:['🎵 Ultimate','ลูกศร 4–6 ลูกมาตามจังหวะเพลง<br>ปัดป้องตามลูกศรตอน<b>วงแดงชนวงทอง</b><br>PERFECT ติดกัน = แรงขึ้นเรื่อยๆ'],
 echoI:['✦ Parry Streak','ปัดป้อง <b>PERFECT ติดกัน</b> = วงทองกว้างขึ้น<br>PERFECT ครบทุกฮิต = ได้ <b>เบิ้ลฟรี!</b> (การ์ดใบแรกทำงาน 2 รอบ)'],
 con:['✦ จุดอ่อนตอนมึน','ศัตรูมึน! มี<b>ดาว 3–4 ดวง</b>บนตัว<br>ลงการ์ด<b>บทบาทตรงกับดาว</b> (⚔/⛨/✚) หรือยิงดาวที่กระพริบ เพื่อปิดทีละดวง<br>ปิดครบ = ดาเมจก้อนใหญ่ + ⚡ +2'],
 aura:['✨ Aura LINK','ตั้งแต่ดาวที่ 3 ป้าย <b>LINK!</b> บนการ์ดจะปิด ให้ดูช่อง COMBO เอง<br>เปิดกลับได้ที่ ตัวเลือกเกม → Aura LINK'],
 hintoff:['🎓 ถึงเวลาต่อดาวเอง','ตัวช่วยเรืองแสงบนการ์ด<b>ปิดแล้ว</b> ให้ดูดาวที่กะพริบเอง<br><small>แนะนำให้ปิดไว้เพื่อความสนุก · เปิดคืนได้ใน ตัวเลือกเกม (เฉพาะ Normal และจะมีป้าย Assist)</small>'],
 fc:['★ กลุ่มดาวศัตรู','ศัตรูทุกตัวมี<b>กลุ่มดาว</b> = ลำดับสูตรที่ต้องทำ เช่น 🔺→🟢<br>ปิดสูตรตามลำดับ = <b>SUPERNOVA</b> ดาเมจก้อนใหญ่<br>การ์ดเดี่ยวที่ไม่ติด LINK ตีเบามาก · คอมโบขาด = กลุ่มดาวเริ่มใหม่'],
 ewc:['✦ ดาวแทน','ปัดป้อง/หลบ <b>PERFECT</b> หรือยิงสกัดสำเร็จ = ได้ <b>✦ ดาวแทน</b> (เก็บได้ 2)<br>ถ้าสูตรค้างอยู่ 2/3 แล้วลงการ์ดผิดบทบาท Echo จะ<b>เติมช่องสุดท้ายให้อัตโนมัติ</b><br>QTE ใช้ลดดาเมจที่โดนเท่านั้น ไม่ทำดาเมจศัตรู'],
 echo:['✦ เบิ้ลฟรี!','ลงการ์ดใบแรก แล้วช่อง <b>เบิ้ลฟรี</b> จะร่ายใบนั้นซ้ำฟรี 0⚡'],
 rcp:['🔗 LINK แบบใหม่: 3 สูตร','ลงการ์ดเรียงตามสูตร = LINK<br>🔺 <b>A</b> โจมตี → ป้องกัน → สนับสนุน = ดาเมจระเบิด<br>🔷 <b>B</b> ป้องกัน → โจมตี → สนับสนุน = โล่ + ปัดป้องง่ายขึ้น<br>🟢 <b>C</b> สนับสนุน → โจมตี → ป้องกัน = ⚡ + เกจท่าไม้ตาย<br>ดูช่อง <b>COMBO</b> ด้านขวา ช่องกระพริบ = ใบต่อไป<br>⚠ ลงใบที่ทำสูตรขาด = ศัตรูบุก +1 ฮิต']};
// v47 Weakpoint Constellation: on Stagger (BREAK/FEVER) 3 stars (4 on bosses) appear; each card played or a gun hit on the lit star
// closes the next one with a Lumen Link; all closed before Stagger ends = Constellation Shatter (bonus dmg + 2 Energy)





function tutShow(k){P.tips=P.tips||{};if(nvSelf()){novaTip(k);return Promise.resolve()}if(P.skipTut||P.tips['n_'+k]||typeof document==='undefined'||!document.body.appendChild||!(TCARD[k]||TUTX[k]))return Promise.resolve();P.tips['n_'+k]=1;saveP();if(SOFT[k]){softTip(k);return Promise.resolve()}// v63: soft tip, game keeps running

 const pg=TCARD[k]||[[TUTX[k][0],`<div class="tpi">${(TUTX[k][0].match(/^\S+/)||[''])[0]}</div>`,TUTX[k][1]]];return tutCards(pg)}

// v73g fix: ENCORE used to unlock only after the Echo tip popup was seen, so 'learn by yourself' / 'off' (P.skipTut, v72 picker) never got ENCORE. Those modes skip the popup, so they get ENCORE right away (echoLocked still holds it until floor 3 on planet 1).


// v46 Parry-Echo: PERFECT streak through one assault widens the window; all-PERFECT (2+ hits) grants an Echo Card for the next Counter









function check(){const {p,foe,type}=S.f,run=S.run;
 if(p.hp<=0){if(S.isTut){p.hp=p.max;S.log.push(TX('บทเรียน: ฟื้นเลือดให้ ลองใหม่!'));return false}if(CK().rev&&!S.f.rv){S.f.rv=1;p.hp=Math.max(1,Math.round(p.max*CK().rev));S.log.push(`<b>${TX('รุ่งอรุณคืนชีพ!')}</b>`);{bigText(TX('รุ่งอรุณคืนชีพ!'),'gold',`${TX('ฟื้นเลือด')} ${p.hp}`);FX.flash('#fff3c0',.5);SFX.heal&&SFX.heal()}return false}if(S.revAsk)return false;if((S.camp&&!S.run.train&&!S.run.revUsed)&&(P.mat.cry||0)>=REVC){S.revAsk=true;render();return false}run.hp=0;merge(p);SFX.lose();finish(false);return true}
 if(foe.hp<=0){if(!S.isTut)P.fw=(P.fw||0)+1;const tg=tGrade();gag('win');try{window.MPL&&window.MPL.won()}catch(e){}const after=()=>{if(S.isTut){P.tut=1;P.tutP=Math.max(P.tutP||0,1);saveP();S.screen='tutdone';render();return}
   merge(p);run.hp=p.hp;dprog('win');addScore(`${TX("ชนะ")} ${foe.name}`,{fight:100,elite:250,ghost:300,boss:600}[type]);if(tg[0]){if(tg[1])addScore(`${TX("เวลา")} ${tg[0]}`,tg[1]);S.log.push(`${TX("เคลียร์เกรด")} ${tg[0]}`)}
   if(S.camp)campWin(type);if(type==='boss'||S.prac){run.room++;finish(true)}else if(run.bd&&S.trial&&bdWin(type)){/* Trial board routed it (challenge missed) */}else if(type==='fight'&&!S.trial&&exOn(run)){/* TUM 22 Dec: planet map = back to the same spot, the Power Ups float there as orbs (39y-join.js) */exOrbWin()}else if(type==='fight'||S.trial&&!S.isTut){/* TUM 16 Dec: Trial gives no crew (no gacha/recruit); every win = Star Chip pick */S.screen='hchip';S.rrN=0;S.hch=hChipOpts();render()}else{S.screen='reward';S.rrN=0;S.rewType=type;S.rew=rewardOpts(type);S.rewPerm=!!(S.camp&&!S.run.train&&(type==='elite'));if(S.rew.some(k=>CARDS[k].r===3)){setTimeout(SFX.ur,450);setTimeout(()=>FX.flash('#ff6bd5',.35),450)}else if(S.rew.some(k=>CARDS[k].r===2))setTimeout(SFX.rare,500);render()}};
  after();return true}return false}
const merge=p=>{for(const k in p.st)S.run.st[k]=(S.run.st[k]||0)+p.st[k];for(const k in p.plays)S.run.plays[k]=(S.run.plays[k]||0)+p.plays[k]};
function rewardOpts(type){const r=R(S.seed,700+S.run.room+1000*(S.rrN||0)),o=[];
 for(let n=0;o.length<3&&n<200;n++){const v=r(),rar=type==='chest'?(v<.62?1:v<.93?2:3):type==='fight'?(v<.58?0:v<.9?1:v<.985?2:3):(v<.25?0:v<.68?1:v<.93?2:3);const bi=PLANETS.map(p=>p.boss),pool=IDS.filter(k=>CARDS[k].r===rar&&(!bi.includes(k)||P.own[k]));if(!pool.length)continue;const id=pick(r,pool);if(!o.includes(id))o.push(id)}
 /* v59: Buff cards ★ come from rewards (elite/ghost/chest always offer one, fights 30%), max 3 in the run deck */
 if(bfOn()&&o.length&&S.run.deck.filter(k=>CARDS[k]&&CARDS[k].bf).length<3&&(type!=='fight'||r()<.3))o[o.length-1]=pick(r,BF_IDS);return o}

function finish(alive){if(S.camp)return campFinish(alive);const run=S.run;if(S.done)return;S.done=true;EL.cur=null;
 if(alive)addScore(TX('เลือดเหลือ ×3'),run.hp*3);if(run.st.link)addScore(`LINK ${run.st.link} ${TX("ครั้ง ×15")}`,run.st.link*15);if(run.st.perf)addScore(`PERFECT ${run.st.perf} ${TX("ครั้ง ×10")}`,run.st.perf*10);
 S.me=null;S.report=[];const cleared=S.prac?(alive?1:0):Math.min(run.room,7);S.crG=S.prac?[]:[[TX('ผ่านห้อง ')+cleared+TX(' ห้อง ×20'),cleared*20],...(alive?[[TX('เคลียร์ภารกิจ'),100]]:[])];P.mat.scrap=(P.mat.scrap||0)+S.crG.reduce((a,x)=>a+x[1],0);
 S.trCry=0;if(S.trial&&alive&&!S.prac){P.trw=P.trw||{};const k=S.trial;if(!trClr(k)){P.trw[k]=1;S.trCry=TRCRY;P.mat.cry=(P.mat.cry||0)+TRCRY}}P.runs++;S.growth=[];saveP();
 S.alive=alive;story(S.rift||S.trial||S.prac?[]:alive?ep().win:ep().lose,()=>{S.screen='end';if(S.growth.some(g=>g.after>g.before))setTimeout(SFX.lvup,300);render()})}
