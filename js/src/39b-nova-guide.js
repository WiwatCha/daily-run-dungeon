// v72 (TUM mockup OK): pick how to learn (step-by-step tutorial or learn by yourself), and Nova hints for self-learners.
// P.tutMode: 'guide' = popups and picture cards (old flow) · 'self' = no popups, Nova whispers short hints in the
// bottom-left dialogue box · 'off' = nothing. P.skipTut stays the switch the old code reads (on for self and off).
const nvSelf=()=>!!(!HOARD&&P.skipTut&&P.tutMode==='self'&&!window.__auto&&typeof document!=='undefined'&&document.body&&document.body.appendChild);
const tutModeOf=()=>P.tutMode||(P.skipTut?'off':'guide');
function setTutMode(m){P.tutMode=m;P.skipTut=m==='guide'?0:1;if(m==='guide')P.tips={};saveP()}
// first-run picker: shown once after the opening, before the first fight
function tutPick(cb){if(typeof document==='undefined'||!document.body||!document.body.appendChild||window.__auto){cb('guide');return}
 document.querySelectorAll('.lpk').forEach(n=>n.remove());const d=document.createElement('div');d.className='lpk';
 const kb=typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches;
 d.innerHTML=`<div class="lpk-w"><div class="lpk-n"><img src="art/nova/friendly.webp" alt=""><div class="lpk-q"><small>NOVA</small><b>${TX('ก่อนออกเดินทาง กัปตันอยากให้ฉันสอนทีละขั้น หรือจะลุยเองเลย?')}</b></div></div>
 <div class="lpk-o"><button class="lpk-c a" data-m="guide"><span class="lpk-in"><span class="lpk-tag">${TX('แนะนำ · มือใหม่')}</span><i class="lpk-ic">📘</i><h2>${TX('สอนทีละขั้น')}</h2><p>${TX(HOARD?'Nova อธิบายสั้นๆ ทุกครั้งที่เจอของใหม่ครั้งแรก':'Nova หยุดเกมอธิบายระบบใหม่ทุกครั้งที่เจอครั้งแรก')}</p><ul>${HOARD?`<li>${TX('หน้าสอนสั้นๆ เมื่อเจอสิ่งใหม่ครั้งแรก')}</li><li>${TX('เก็บดาว, ปัดป้องดาบ, O₂, บอส')}</li>`:`<li>${TX('การ์ดภาพสอนเมื่อปลดล็อกระบบใหม่')}</li><li>${TX('ดาว, LINK, ปัดป้อง, หลบ, บอส')}</li>`}</ul><span class="lpk-k">${kb?'<kbd>ENTER</kbd> ':''}${TX('เริ่มเรียน')}</span></span></button>
 <button class="lpk-c b" data-m="self"><span class="lpk-in"><i class="lpk-ic">⚡</i><h2>${TX('ลองเรียนรู้เอง')}</h2><p>${TX(HOARD?'ข้ามหน้าสอนทั้งหมด เรียนรู้จากการเล่นเอง':'เกมไม่หยุด Nova คอยกระซิบ Hint สั้นๆ ที่มุมซ้ายล่างเมื่อดูเหมือนงง')}</p><ul>${HOARD?`<li>${TX('ยังมีคำแนะนำสั้นๆ บนจอก่อนไฟต์')}</li>`:`<li>${TX('ข้ามป๊อปอัปสอนทั้งหมด')}</li><li>${TX('ปิด Hint ได้ใน ตัวเลือก')}</li>`}</ul><span class="lpk-k">${kb?'<kbd>S</kbd> ':''}${TX('ลุยเลย')}</span></span></button></div>
 <div class="lpk-f">💡 ${TX('เปลี่ยนใจได้ทุกเมื่อ')}: <b>⚙ ${TX('ตัวเลือก')} › 📖 ${TX('สอนเล่น')}</b> ${TX('เปิดบทเรียนทุกบทย้อนหลังได้')}</div></div>`;
 let done=0;const go=m=>{if(done)return;done=1;document.removeEventListener('keydown',kd,true);setTutMode(m);try{SFX.click&&SFX.click()}catch(e){}d.classList.add('out');setTimeout(()=>d.remove(),250);cb(m)};
 const kd=e=>{if(e.repeat)return;if(e.key==='Enter'){e.preventDefault();e.stopPropagation();go('guide')}else if(e.key==='s'||e.key==='S'){e.preventDefault();e.stopPropagation();go('self')}};
 d.querySelectorAll('[data-m]').forEach(b=>b.onclick=e=>{e.stopPropagation();go(b.dataset.m)});document.addEventListener('keydown',kd,true);document.body.appendChild(d)}
// ---- Nova hints (self mode) ----
const NTIP={start:'ฉันจะคอยกระซิบให้นะ ดูบทเรียนเต็มได้ที่ ⚙ ตัวเลือก › 📖 สอนเล่น',
 idle:'ลากการ์ดไปวางบนดาวที่กะพริบ = โบนัส ON STAR ต่อดาวครบ = ดาวระเบิด!',
 enfull:'พลังงาน ⚡ เต็มแล้ว ลงการ์ดเลย เก็บไว้เกินก็เสียเปล่า',
 ultfull:'เกจ Ultimate เต็ม! กด SPACE หรือแตะแถบ Ultimate ปล่อยท่าไม้ตาย',
 lowhp:'HP เหลือน้อย! ลงการ์ดโล่ ⛨ หรือฮีล ✚ ก่อนถึงตาศัตรู',
 zd1:'ดูสีดาวที่กะพริบ แล้วลงการ์ดบทบาทเดียวกัน ⚔ แดง · ⛨ ฟ้า · ✚ เขียว',
 ult:'ตอนใช้ Ultimate ปัดป้องตามลูกศรตอนวงแดงชนวงทอง PERFECT ติดกัน = แรงขึ้น',
 echo:'ช่องเบิ้ลฟรี: ลงการ์ดใบแรก แล้วเกมจะร่ายใบนั้นซ้ำให้ฟรี 0⚡',
 con:'ศัตรูมึน! ลงการ์ดบทบาทตรงกับดาวบนตัวศัตรู ปิดครบ = ดาเมจก้อนใหญ่',
 fever:'เกจมึนเต็ม = ศัตรูมึน 4 วิ รับดาเมจ ×1.5 ใช้การ์ดแรงตอนนี้!',
 boss1:'แผงศัตรู: เกราะ 🛡 อยู่บนสุด ต้องตีให้แตกก่อน HP ถึงจะลด',
 zd5:'ดาวใหญ่ = จุดเซฟ ลงผิดดาวจะย้อนกลับไปดาวแรกของช่วงนั้น',
 zbf:'ดาวเสริมพลัง ★ ลงการ์ดใบไหนก็ต่อได้ ใช้การ์ดเสริม ★ = พลังเต็ม',
 flurry:'ศัตรูโจมตีรัว! ปัดป้องตามลูกศรทีละลูก ให้ทันทุกฮิต'};
const NMISS={zd1:'ลงผิดดาวอีกแล้ว ดูสีดาวที่กะพริบก่อนลงการ์ดนะ',parry:'ปัดป้องพลาดบ่อย ลองปัดป้องตามทิศลูกศรให้ตรงจังหวะ ✦'};
const NURG={lowhp:1,lethal:1,flurry:1,parry:1};
const nvTxt=s=>String(s||'').replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
// one hint at a time, 20 s apart (urgent ones 8 s), each hint at most 2 times ever; waits out QTEs and the ultimate
function novaTip(k,miss){if(!nvSelf())return;const id=k+(miss?'!':'');P.ntip=P.ntip||{};if((P.ntip[id]||0)>=2)return;
 let t=miss?NMISS[k]:NTIP[k];if(!t&&!miss&&typeof SOFT!=='undefined'&&SOFT[k])try{t=nvTxt(SOFT[k].t())}catch(e){}if(!t)return;
 const now=Date.now(),gap=NURG[k]?8000:20000;if(now-(novaTip.t||0)<gap||nvBusy()){novaTip.q={k,miss,at:now};return}
 novaTip.t=now;novaTip.q=null;P.ntip[id]=(P.ntip[id]||0)+1;saveP();novaSay(TX(nvTxt(t)))}
const nvBusy=()=>typeof document!=='undefined'&&!!(qteOn||document.getElementById('qx')||document.querySelector('.ultra,.tutpop,.lpk'));
function novaSay(txt,ms=6000){if(window.__auto||typeof document==='undefined')return;const el=document.getElementById('bark');if(!el||!el.classList)return;
 el.innerHTML=`<i class="bav avm"><img class="artimg" src="art/nova/thinking.webp" alt="" draggable="false"></i><div class="bb"><b>💡 NOVA · HINT</b><span>${E(txt)}</span></div>`;el.classList.add('nv');novaSay.until=Date.now()+ms;barkShow(el,ms)}
// situation watcher: idle on our turn, full energy, full ultimate, low HP
if(typeof window!=='undefined'&&typeof setInterval!=='undefined'){const nt=setInterval(()=>{if(!nvSelf())return;const F=S.f;if(!F||S.screen!=='fight'||S.isTut||F.foe.hp<=0||F.p.hp<=0)return;
 const q=novaTip.q;if(q&&Date.now()-q.at<15000&&!nvBusy()){novaTip(q.k,q.miss);return}
 if(!F.nvS){F.nvS=1;if(!(P.ntip&&P.ntip.start)){setTimeout(()=>S.f===F&&novaTip('start'),2500);return}}
 const ours=F.ph!=='assault'&&!S.busy&&!S.paused&&!S.les&&!qteOn,sig=ours?(F.p.hand||[]).join()+'|'+(F.p.en||0):'';
 if(sig!==F.nvSig){F.nvSig=sig;F.nvA=Date.now()}const idle=ours?Date.now()-(F.nvA||Date.now()):0;
 if(F.p.hp<F.p.max*.25)novaTip('lowhp');else if(ours&&S.run&&S.run.sync>=100&&idle>1500)novaTip('ultfull');else if(ours&&(F.p.en||0)>=EN_MAX&&idle>3000)novaTip('enfull');else if(ours&&idle>6000)novaTip('idle')},1000);if(nt&&nt.unref)nt.unref()}
// controls tip (TUM 12 Dec): once the gun is unlocked (2nd fight on), Nova names the inputs once, per platform. Waits out QTEs, the ultimate and tutorial popups.
if(typeof window!=='undefined'&&typeof setInterval!=='undefined'){const ct=setInterval(()=>{if(window.__auto||typeof document==='undefined'||!document.body)return;if(HOARD){clearInterval(ct);return}/* Star Hoard: no gun, and its own controls card */const ck=gunPC()?'ctlTip2':'ctlTip3';/* phones: tap-to-shoot (12 Dec) is told again once */if(P[ck]){clearInterval(ct);return}
 const F=S.f;if(!F||S.screen!=='fight'||S.isTut||nvBusy()||S.paused||unlStage()<1)return;if(!F.ctlA){F.ctlA=Date.now();return}if(Date.now()-F.ctlA<9000)return;
 novaSay(TX(gunPC()?'คลิกซ้ายลาก = ฟันดาบ · คลิกขวาที่ศัตรู = ยิงปืน':'ปัดป้อง = ฟันดาบ · แตะที่ศัตรู = ยิงปืน'),7000);P[ck]=1;saveP()},500);if(ct&&ct.unref)ct.unref()}
