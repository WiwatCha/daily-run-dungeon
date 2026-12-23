/* ===== Explore: pause menu (TUM 23 Dec 2026: "no pause button on this page") =====
   PC: ESC / P or the ⏸ button; phone: the ⏸ button in the top bar. Same style-B card as the pause menu in the fight, in a column on the right edge like there.
   While it is open the planet stands still: exFrame returns early (O₂, foes, hazards, the 3D view and its GPU work), CSS animations stop, keys and taps do nothing.
   Lives in its own element on <body>, so opening it never re-renders the map. Leaving the window or hiding the tab pauses by itself.
   "กลับเมนูหลัก" writes the normal auto-save first (ckRun), so "เล่นต่อรัน" comes back to this exact spot. Giving up moved in here from the HUD and needs a second press:
   it used to end the run on one tap. */
const EXPZ={el:null,ask:0};
const exLive=()=>S.screen==='cmap'&&S.run&&exOn(S.run)&&!!document.getElementById('exv')&&!JF;
const exPzCan=()=>exLive()&&!S.paused&&!EXBUSY&&!EXDON&&!tutBusy()&&!document.querySelector('.exd,.ex-tr');
const exPzBtn=()=>`<button class="ex-pzb" type="button" data-a="expz" aria-label="${TX('หยุด')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z" fill="currentColor"/></svg><span>${TX('หยุด')}</span><kbd>ESC</kbd></button>`;
function exPzHtml(){const run=S.run,x=run.ex,lo=run.hp/run.max<=.25,ph=exPhoneUI(),L=exLock(x);
 const ctl=ph?[[TX('ลากครึ่งซ้าย'),TX('บิน')],[TX('แตะครึ่งขวา'),TX('ฟัน')]]:[['WASD',TX('บิน')],[TX('คลิกค้าง'),TX('บินตามเมาส์')],['F / J / '+TX('คลิก'),TX('ฟัน')],['SPACE',TX('พุ่ง / เข้า')],['ESC',TX('หยุด / เล่นต่อ')]];
 const snd=(k,on,t)=>`<button class="b half" type="button" data-pz="${k}" aria-pressed="${on}">${t}: ${on?TX('เปิด'):TX('ปิด')}</button>`;
 return`<div class="in" role="dialog" aria-modal="true" aria-label="${TX('พักก่อน!')}"><h2>${TX('พักก่อน!')}</h2>
 <div class="me"><span class="im"><img src="art/heroes/c37_half.webp" alt="No.37"></span><div><b>No.37</b><strong class="${lo?'lo':''}">${run.hp} <i>/ ${run.max}</i></strong><span class="pp${lo?' lo':''}">${Array.from({length:run.max},(_,i)=>`<i class="${i<run.hp?'on':''}"></i>`).join('')}</span><small>O₂ ${Math.round(run.o2)} · ${TX('ผนึก')} ${exSeals(x)}/3</small></div></div>
 <button class="b main" type="button" data-pz="go">${TX('เล่นต่อ!')}${ph?'':'<kbd>ESC</kbd>'}</button>
 <div class="rw">${snd('mus',!!P.music&&!P.mute,'🎵 '+TX('เพลง'))}${snd('snd',!P.mute,'🔊 '+TX('เสียง'))}</div>
 <button class="b" type="button" data-pz="home">${TX('กลับเมนูหลัก')}<small>${TX('บันทึกให้ · กลับมาเล่นต่อจุดนี้ได้')}</small></button>
 <button class="b warn${EXPZ.ask?' ask':''}" type="button" data-pz="quit">${EXPZ.ask?TX('กดอีกครั้ง = จบภารกิจ'):TX('ยอมแพ้ภารกิจ (นับเป็นการตาย)')}</button>
 <h3>${TX('เป้าหมาย')}</h3><div class="cr">${L?`${TX('ชนะผู้ถือผนึก')} <b>${exSeals(x)}/3</b> ${TX('แล้วไปสู้บอส')}`:TX('ประตูเปิด! ไปสู้บอส')}<br><small>${TX('ไม่ต้องสู้ทุกตัว')}${x.weak?'':` · ${TX('ทำลาย')}${TX(exNm('core'))} = ${TX('บอสยิงลำแสงไม่ได้')}`}</small></div>
 <h3>${TX('ปุ่มควบคุม')}</h3><div class="cr"><ul>${ctl.map(c=>`<li><b>${c[0]}</b><span>${c[1]}</span></li>`).join('')}</ul></div></div>`}
function exPzOpen(){if(!exPzCan())return false;S.paused=true;EXPZ.ask=0;EXST.pzf=0;EXP=null;for(const k in EXK)EXK[k]=0;const v=document.getElementById('exv');v.classList.add('pz');
 const st=document.getElementById('exstick');if(st){st.classList.remove('on');st.style.left=st.style.top=''}
 const d=EXPZ.el=document.createElement('div');d.className='expz';d.innerHTML=exPzHtml();document.body.appendChild(d);
 d.addEventListener('click',e=>{const b=e.target.closest('[data-pz]');if(b)exPzAct(b.dataset.pz)});try{SFX.click()}catch(e){}const g=d.querySelector('.main');if(g)g.focus({preventScroll:true});return true}
function exPzClose(){if(EXPZ.el)EXPZ.el.remove();EXPZ.el=null;S.paused=false;const v=document.getElementById('exv');if(v)v.classList.remove('pz')}
function exPzDraw(k){const d=EXPZ.el;if(!d)return;const t=d.firstChild.scrollTop;d.innerHTML=exPzHtml();d.firstChild.scrollTop=t;const b=d.querySelector(`[data-pz="${k}"]`);if(b)b.focus({preventScroll:true})}
function exPzAct(k){if(!EXPZ.el)return;
 if(k==='go'){exPzClose();SFX.click();return}
 if(k==='mus'||k==='snd'){if(k==='snd')P.mute=!P.mute;else if(P.mute){P.mute=false;P.music=true}else P.music=!P.music;saveP();ac();try{AMB.sync()}catch(e){}SFX.click();return exPzDraw(k)}
 if(k==='home'){exPzClose();ckRun();saveP();S={screen:'home',msg:TX('บันทึกแล้ว · กด "เล่นต่อรัน" เพื่อกลับมาจุดเดิม')};SFX.click();return render()}
 if(k==='quit'){if(!EXPZ.ask){EXPZ.ask=1;SFX.click();return exPzDraw(k)}exPzClose();S.done=false;campFinish(false)}}
{const a0=act;act=function(a){if(a==='expz'){exPzOpen();return}return a0.apply(this,arguments)}}
if(typeof document!=='undefined'&&document.addEventListener){
 addEventListener('keydown',e=>{if(e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;
  if(EXPZ.el){if(e.code==='Escape'||e.code==='KeyP'){e.preventDefault();e.stopImmediatePropagation();exPzAct('go')}return}
  if((e.code==='Escape'||e.code==='KeyP')&&exPzCan()){e.preventDefault();e.stopImmediatePropagation();exPzOpen()}},true);
 addEventListener('blur',()=>{if(!exPhoneUI())exPzOpen()});document.addEventListener('visibilitychange',()=>{if(document.hidden)exPzOpen()})}
