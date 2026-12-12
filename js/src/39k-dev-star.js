/* DEV (TUM playtest, 11 Dec 2026): "เลือกดาวเริ่มเล่น" in Options. Starts a normal run on any playable star
   without clearing the earlier ones. Save/meta progress is untouched (only the run itself is new).
   TO HIDE FROM PLAYERS: set DEV_STAR=false below (the row disappears and campStart's bypass is off). */
const DEV_STAR=true;
const devStarOk=pi=>DEV_STAR&&!!PLANETS[pi]&&!PLANETS[pi].lock;
function devStarRow(){if(!DEV_STAR)return'';
 return`<h2>🛠 ${TX('ทดสอบ: เลือกดาวเริ่มเล่น')}</h2><div class="row">${PLANETS.map((pl,i)=>pl.lock?'':`<button class="btn" data-a="devstar" data-p="${i}">${i+1} · ${E(TX(pl.n))}</button>`).join('')}</div><p class="sub" style="margin:.2em 0 .6em">${TX('สำหรับทดสอบเท่านั้น · เริ่มภารกิจใหม่ที่ดาวนั้นทันที ไม่ต้องเคลียร์ดาวก่อนหน้า · เซฟและความคืบหน้าเดิมไม่ถูกลบ')}</p><div class="row">${['0>1','1>2','2>3'].map(k=>`<button class="btn gold" data-a="devwarp" data-p="${k}">🚀 WARP ${k.replace('>',' → ').replace(/\d/g,d=>+d+1)}</button>`).join('')}</div>`}
