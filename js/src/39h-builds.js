/* Builds phase 1 (TUM 9 Dec): สายบุก (blitz) + สายโล่ (bastion), picked on the deck screen. Off by default: ?build=1 turns it on for this tab (it also turns the ✦ tap button on), ?build=0 turns it off.
   Every build earns ✦ from its own main move and reuses the deck-style numbers that already exist (STY / styM / incM / addBreak):
   - สายบุก: every BLD.atkN attack cards = ✦ +1 · attack cards hit at ×BLD.atkM on a star instead of ×ZD_CARD · Momentum +8%/card (max 5), stun gauge +50% · takes +15% damage
   - สายโล่: an enemy assault that costs no HP while the shield soaked a hit = ✦ +1 · BLD.shM of the shield left at the end of the assault hits the enemy · card damage ×0.85
   No build picked = no deck style at all (the old "style from the recipe you close most" is skipped while the switch is on). */

const BLD={atkN:3,atkM:.9,shM:.6};
const BUILD={blitz:{n:'สายบุก',c:'#ff4d6d',mode:'atk',p:'ลงการ์ดแดงรัวๆ ยิ่งรัวยิ่งแรง',cap:['scarlet','vesper'],
  ic:'<svg viewBox="0 0 48 48"><g fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 7l4 0 22 22-4 4L9 11z" fill="currentColor" fill-opacity=".25"/><path d="M39 7l-4 0-22 22 4 4L39 11z" fill="currentColor" fill-opacity=".25"/><path d="M28 36l8-8M20 36l-8-8M34 34l6 6M14 34l-6 6"/></g></svg>',
  rows:()=>[['do',`<span class="pips">${'<i></i>'.repeat(BLD.atkN)}</span><span class="tx">${TX('ลงการ์ดแดง')} ${BLD.atkN} ${TX('ใบ')}</span><span class="arw">▶</span><span class="gain">✦ +1</span>`],['get',`<span class="ic up">▲</span><span class="tx">${TX('การ์ดแดงตีแรงขึ้น')}</span>`],['lose',`<span class="ic dn">▼</span><span class="tx">${TX('โดนตีเจ็บ')} <b class="n">+15%</b></span>`]]},
 bastion:{n:'สายโล่',c:'#3db9ff',mode:'def',p:'ตั้งโล่ไว้ โล่ที่เหลือกลายเป็นดาเมจ',cap:['granite'],
  ic:'<svg viewBox="0 0 48 48"><path d="M24 4l17 6v13c0 11-7.5 18-17 22C14.5 41 7 34 7 23V10z" fill="currentColor" fill-opacity=".25" stroke="currentColor" stroke-width="3.2" stroke-linejoin="round"/><path d="M24 14v20M15 22h18" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>',
  rows:()=>[['do',`<span class="pips sh"><i></i></span><span class="tx">${TX('โล่กันศัตรูบุกได้หมด')}</span><span class="arw">▶</span><span class="gain">✦ +1</span>`],['get',`<span class="ic up">▲</span><span class="tx">${TX('โล่ที่เหลือ')} <b class="n g">${Math.round(BLD.shM*100)}%</b> ${TX('เป็นดาเมจ')}</span>`],['lose',`<span class="ic dn">▼</span><span class="tx">${TX('การ์ดตีเบาลง')} <b class="n">−15%</b></span>`]]}};

const bldOpen=()=>false;/* unlocked once planet 1 is cleared */
const bldCur=()=>bldOpen()&&BUILD[P.build]?P.build:'';


/* สายบุก: count attack cards, ✦ every BLD.atkN */

/* สายโล่: called when the last hit of an assault has landed, before the shield is cleared */

/* the progress line under ✦ on the fight button */


/* deck screen: the build selector takes the place of the three auto-deck buttons */


;
;
