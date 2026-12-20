/* v83 fight clarity (TUM 8 Dec): every instruction goes to ONE line at the foot of the battle view (#cue), and every result to ONE slot above the foe's head, one at a time (~0.6 s each), so nothing stacks on the fight */
function stRect(){const b=window.FX&&FX.stageBox&&FX.stageBox();return b||{l:0,t:0,r:innerWidth,b:innerHeight}}

function cue(txt,ms){if((typeof document==='undefined')||!document.body||!document.body.appendChild||!txt)return;let el=document.getElementById('cue');if(!el){el=document.createElement('div');el.id='cue';document.body.appendChild(el)}
 el.innerHTML=`<span>${txt}</span>`;
 const apply=(r,hr,hw)=>{el.style.left=(hr?hr.left:r.l+8)+'px';el.style.width=(hr?hw:Math.max(120,r.r-r.l-16))+'px';el.style.top=(hr?hr.top-62:r.b-44-(document.querySelector('#app .v2wm .wild-orb-btn')?44:0))+'px'};
 const place=()=>{const r=stRect();;
  apply(r,null,0)};
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(place);else place();
 document.body.classList.add('cue-on');reAnim(el,'on');clearTimeout(cue.t);cue.t=setTimeout(()=>{el.classList.remove('on');document.body.classList.remove('cue-on')},ms||1800)}
const RQ=[];let rqBusy=0;
function rq(t,cls){if((typeof document==='undefined')||!document.body||!document.body.appendChild)return;if(RQ.length>3)RQ.shift();RQ.push([t,cls||'gold']);if(!rqBusy)rqNext()}
function rqNext(){const it=RQ.shift();if(!it){rqBusy=0;return}rqBusy=1;let ft=null;try{ft=window.FX&&FX.foeTop&&FX.foeTop()}catch(e){}const r=stRect(),d=document.createElement('div');d.className='bfx rq '+it[1];d.innerHTML=`<b>${it[0]}</b>`;
 const x=ft?Math.min(r.r-80,Math.max(r.l+80,ft.x)):(r.l+r.r)/2,y=ft?Math.max(r.t+64,Math.min(r.b-120,ft.y)):r.t+(r.b-r.t)*.3;d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),950);setTimeout(rqNext,600)}

/* v83 BORROW THE FUTURE (TUM fb8): tap the Next Card, then "ยืมใช้เลย" = play it now at ×2 energy (2nd borrow in the same turn ×3).
   If it closes a constellation segment the extra is refunded. No debt into the next turn. */






/* v83 BEAT HITS (TUM idea 1): while the foe is stunned, a shot within ±90 ms of the music beat = ×1.5 damage. A ring on the foe shrinks onto each beat and flashes gold on a beat hit.
   The 20th stun hit, if it lands on a strong beat, is a FINISHER (big crit + hit-stop). No music = a steady 120 BPM clock. */


/* called by gunShot during stun: returns the damage multiplier */



/* v83 MANUAL WEAKPOINT SHATTER (TUM idea 3): the killing blow goes slow-mo and a glowing crack opens on the foe. Swipe along it within 1.5 s = 💠 Stellar Crystal +1.
   A miss (or no swipe) just ends the fight as usual. Not in the tutorial. The bot skips it (no effect on win rate). */



