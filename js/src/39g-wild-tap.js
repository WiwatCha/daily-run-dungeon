/* ✦ Wildcard v2 (TUM 9 Dec): the player TAPS ✦ to light the blinking star, no card needed. Off by default: ?star=1 turns it on for this tab, ?star=0 turns it off.
   Rule in one line: PERFECT parry/dodge (or a core intercept) = ✦ +1 (holds 2). Tap ✦ (PC: D) in your turn = the next star lights up. Costs no ⚡, adds no multiplier.
   The old rule (✦ spends itself only on a wrong card at the last star of a segment) is skipped while this is on. */
const WILD2=(()=>{if(MULT)return false;try{const sp=new URLSearchParams(location.search),q=sp.get('star'),qb=sp.get('build');/* builds need the ✦ button */if(qb==='1'||(qb!=='0'&&sessionStorage.getItem('drf-builds')==='1'))return true;if(q==='1')sessionStorage.setItem('drf-wild2','1');else if(q==='0')sessionStorage.setItem('drf-wild2','0');const v=sessionStorage.getItem('drf-wild2');
 /* TUM 11 Dec: HUD v3 (the approved mockup) has the "✦ จุดดาวอิสระ" button under the board, so ✦ is the tap/key version there by default
    (TUM pressed D and nothing happened: the old passive ✦ had no key). ?star=0 still turns it off. */
 return v==='1'||(v!=='0'&&typeof HUD3!=='undefined'&&HUD3)}catch(e){return false}})();
if(WILD2&&typeof document!=='undefined'){const on=()=>{try{document.body.classList.add('wild2')}catch(e){}};if(document.body)on();else addEventListener('DOMContentLoaded',on)}
/* why ✦ cannot be used right now ('' = it can) */
function wildWhy(F){const z=F&&F.zd;if(!WILD2||!z||S.isTut||echoLocked())return'off';if(!(F.ew>0))return'none';if(!inCounter(F))return'foe';if(F.foe.stun)return'stun';if(z.dark>0)return'dark';if(z.i>=z.roles.length||!zdWants(F).length)return'end';return''}
const wildNeed=F=>!wildWhy(F)&&!F.p.hand.some(id=>id&&zdMatch(F,id));/* nothing in hand fits the star: the button asks to be used */
function wildUse(){const F=S.f;if(!WILD2||!F||S.screen!=='fight'||S.paused||S.busy||(typeof qteOn!=='undefined'&&qteOn))return;const why=wildWhy(F);
 if(why){if(why!=='off'&&!window.__auto){SFX.deny();FX.bigNum(why==='none'?TX('ยังไม่มี ✦ · ปัดป้อง PERFECT เพื่อรับ'):why==='dark'?TX('ดาวโดนล็อก ยิงโซ่ก่อน'):why==='foe'?TX('ใช้ ✦ ได้ตอนตาเรา'):TX('ตอนนี้ใช้ ✦ ไม่ได้'),'red')}return}
 const z=F.zd,cp=z.i%3===2,pk={on:1,cp,lk:z.i%3>0,ew:1,w2:1,role:zdWants(F)[0],r:0};F.ew--;F.ewU=(F.ewU||0)+1;F.ewT=Date.now();S.log.push(`<b>✦ ${TX('ดาวแทน')}</b> ${TX('จุดดาวแทนการ์ด')}`);
 const k=cp?zdKey(F):null;zdApply(F,pk);
 if(!window.__auto){SFX.link&&SFX.link();FX.bigNum(`✦ ${TX('จุดดาวแล้ว!')}`,'gold')}
 if(k&&F.foe.hp>0)setTimeout(()=>S.f===F&&rcpFire(F,k),500);F.idle=0;F.dirty=1;check()||render()}
/* the button on the stage. Always visible once ✦ is unlocked, so the player learns where ✦ lives */
function wildBtn(F){if(!WILD2||!F||!F.zd||S.isTut||echoLocked())return'';const n=F.ew||0,why=wildWhy(F),ok=!why,need=ok&&wildNeed(F),pc=typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches,gain=F.ewT&&Date.now()-F.ewT<900;
 return`<button class="wildb ${n?'has':'nil'} ${ok?'ok':''} ${need?'need':''} ${gain?'gain':''}" data-a="wild" aria-label="${TX('ดาวแทน')} ${n}/${ECHO_MAX}"><i class="wb-i">✦</i><span class="wb-t"><b>${TX('ดาวแทน')} <u>×${n}</u></b><small>${!n?TX('ปัดป้อง PERFECT เพื่อรับ'):need?TX('ในมือไม่มีสีที่ดาวต้องการ · แตะเลย'):ok?TX('แตะ = จุดดาวถัดไป'):why==='dark'?TX('ยิงโซ่ก่อน'):TX('ใช้ได้ตอนตาเรา')}</small>${typeof bldProg==='function'?bldProg(F):''}</span><span class="wb-p">${Array.from({length:ECHO_MAX},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</span>${pc?'<kbd class="wb-k">D</kbd>':''}</button>`}
if(WILD2){try{SOFT.ewc.t=()=>'★ ดาวฟรี: <b>กดปุ่ม ★ ดาวฟรี</b>'+(typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches?' (กด <b>C</b> หรือ <b>D</b>)':'')+' เพื่อจุดดาวที่กะพริบ ไม่ต้องลงการ์ด';SOFT.ewc.k='ได้จากปัดป้อง PERFECT · เก็บได้ 2';SOFT.ewc.at=()=>sEl('#app .wildb')||sEl('#app .wild-orb-btn')||sStar();
  TCARD.ewc=[['★ ดาวฟรี',`<div class="tpe">✦ <i class="on"></i><i></i></div>`,'ปัดป้อง/หลบ <b>PERFECT</b> หรือยิงสกัดสำเร็จ = ได้ <b>★ ดาวฟรี</b> (เก็บได้ 2)<br><b>กดปุ่ม ★ ดาวฟรี</b> (PC: C หรือ D) ตอนตาเรา = จุดดาวที่กะพริบ 1 ดวง ไม่ต้องลงการ์ด ไม่เสีย ⚡<br>ดาวที่จุดด้วยดาวฟรี ไม่เพิ่มตัวคูณ']];
  TUTX.ewc=['★ ดาวฟรี','ปัดป้อง/หลบ <b>PERFECT</b> หรือยิงสกัดสำเร็จ = ได้ <b>★ ดาวฟรี</b> (เก็บได้ 2)<br><b>กดปุ่ม ★ ดาวฟรี</b> ตอนตาเรา = จุดดาวที่กะพริบ 1 ดวง ไม่ต้องลงการ์ด']}catch(e){}
 if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('keydown',e=>{if(e.code!=='KeyD'||e.repeat||S.screen!=='fight'||S.busy||(window.QX&&QX.busy()))return;wildUse()})}
