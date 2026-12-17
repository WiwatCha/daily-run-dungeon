/* DEV (TUM playtest, 11 Dec 2026): "เลือกดาวเริ่มเล่น" in Options. Starts a normal run on any playable star
   without clearing the earlier ones. Save/meta progress is untouched (only the run itself is new).
   TO HIDE FROM PLAYERS: set DEV_STAR=false below (the row disappears and campStart's bypass is off). */
const DEV_STAR=true;
const devStarOk=pi=>DEV_STAR&&!!PLANETS[pi]&&!PLANETS[pi].lock;
/* Developer Drawer (Gemini open-question Q / Intelfy 1.7, TUM 15 Dec "phase 4"): dev tools live in one drawer, opened with F9 or ?dev=1.
   Options keeps one button to open it. Steam demo build: DEV_STAR=false hides the button, F9 and ?dev=1. */
function devStarBody(){return`<h2>🛠 ${TX('ทดสอบ: เลือกดาวเริ่มเล่น')}</h2><div class="row">${PLANETS.map((pl,i)=>pl.lock?'':`<button class="btn" data-a="devstar" data-p="${i}">${i+1} · ${E(TX(pl.n))}</button>`).join('')}</div><p class="sub" style="margin:.2em 0 .6em">${TX('สำหรับทดสอบเท่านั้น · เริ่มภารกิจใหม่ที่ดาวนั้นทันที ไม่ต้องเคลียร์ดาวก่อนหน้า · เซฟและความคืบหน้าเดิมไม่ถูกลบ')}</p>${HOARD?`<h2>🎲 ${TX('ทดสอบ: กระดานทอยเต๋า (Trial)')}</h2><div class="row">${PLANETS.map((pl,i)=>pl.lock?'':`<button class="btn" data-a="devtbd" data-p="${i}">🎲 ${i+1} · ${E(TX(pl.n))}</button>`).join('')}</div><p class="sub" style="margin:.2em 0 .6em">${TX('เริ่ม Trial กระดานทอยเต๋าที่ดาวนั้นทันที ไม่ต้องปลด Trial ก่อน · ใช้กฎ Trial ข้อแรกของสัปดาห์')}</p>`:''}<div class="row">${['0>1','1>2','2>3'].map(k=>`<button class="btn gold" data-a="devwarp" data-p="${k}">🚀 WARP ${k.replace('>',' → ').replace(/\d/g,d=>+d+1)}</button>`).join('')}</div>`}
function devStarRow(){if(!DEV_STAR)return'';return`<h2>🛠 Developer</h2><div class="row"><button class="k-btn k-btn--secondary" data-a="devdr">🛠 ${TX('เปิดแผงนักพัฒนา')} <kbd>F9</kbd></button></div>`}
function devDrawer(on){if(!DEV_STAR)return;let d=document.getElementById('devdr');if(on===undefined)on=!d;if(!on){if(d)d.remove();return}
 if(!d){d=document.createElement('aside');d.id='devdr';d.className='devdr';document.body.appendChild(d);
  d.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='devdrx'){devDrawer(false);return}devDrawer(false);act(b.dataset.a,b.dataset)})}
 d.innerHTML=`<div class="devdr-in k-chamfer"><header><b>DEVELOPER DRAWER</b><small>F9 · ?dev=1</small><button class="devdr-x" data-a="devdrx" aria-label="close">✕</button></header>${devStarBody()}</div>`}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('keydown',e=>{if(e.key!=='F9'||e.repeat||!DEV_STAR)return;e.preventDefault();devDrawer()});
 if(DEV_STAR&&/[?&]dev=1\b/.test(location.search))setTimeout(()=>devDrawer(true),800)}
