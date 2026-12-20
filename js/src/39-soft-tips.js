// v63 (TUM mockup OK): soft tips. The first time a system appears, a one-line chip sits next to it and the game keeps running. Missing the same thing twice in a fight turns the chip amber with an ⓘ button (key I)
// that opens the full picture cards; a third miss opens them once by itself. Every lesson stays in 📖 สอนเล่น.
const SOFT={/* 20 Dec 2026: only the O₂ tip is still used (the card-fight tips were removed with the card fight) */
 o2:{t:()=>'🫧 ก้าวละ −13 · ถึงบอสต้องเติม O₂ ระหว่างทาง',k:'O₂ หมด = เสีย HP แทน',at:()=>sEl('#app .o2bar')}};
const sEl=q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return b.width?b:null};


const softOn=()=>!(P.skipTut||typeof document==='undefined'||!document.body||!document.body.appendChild);
function softTip(k,amber){if(!softOn()||!SOFT[k])return;const T=SOFT[k];document.querySelectorAll('.stip').forEach(n=>n.remove());
 const hold=false;
 const d=document.createElement('div');d.className='stip'+(amber?' amber':'')+(hold?' hold':'');d.dataset.k=k;const mood=amber?'worried':'friendly';
 d.innerHTML=`<img src="art/nova/${mood}.webp" alt=""><div><small>${amber?`${TX('พลาด')} ×${amber}`:TX(T.k)}</small><span>${T.dyn?T.t():TX(T.t())}</span></div><button class="sinfo" title="I">ⓘ ${TX('ดูวิธี')}${typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches?' · I':''}</button>${hold?`<button class="sx" aria-label="${TX('ปิด')}">✕</button>`:''}`;
 d.querySelector('.sinfo').onclick=e=>{e.stopPropagation();softFull(k)};document.body.appendChild(d);softPlace(d);
 const iv=setInterval(()=>{if(!d.isConnected){clearInterval(iv);return}softPlace(d)},250);
 if(!hold)setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},amber?9000:7000);
}
function softPlace(d){const T=SOFT[d.dataset.k],a=T&&T.at();if(!a){d.style.visibility='hidden';return}d.style.visibility='';
 const sw=sEl('#app .stagewrap'),W=sw&&S.screen==='fight'?Math.min(innerWidth,sw.right):innerWidth,H=innerHeight,w=d.offsetWidth,h=d.offsetHeight;let x,y;
 if(a.mid){x=a.left-w/2;y=a.top-h/2}else if(a.up){x=a.left+a.width/2-w/2;y=a.top-h-10}else{x=a.right+10;y=a.top+a.height/2-h/2;if(x+w>W-6){/* HUD3 (TUM 10 Dec): the tip sits LEFT of the enemy-move box, between it and the enrage tag, never over the constellation */{x=a.left-w-10}}if(x<6){x=Math.max(6,a.left+a.width/2-w/2);y=a.bottom+8}}
 d.style.left=Math.round(Math.max(6,Math.min(W-w-6,x)))+'px';d.style.top=Math.round(Math.max(6,Math.min(H-h-6,y)))+'px'}
function softFull(k){document.querySelectorAll('.stip').forEach(n=>n.remove());const pg=TCARD[k]||(TUTX[k]?[[TUTX[k][0],`<div class="tpi">${(TUTX[k][0].match(/^\S+/)||[''])[0]}</div>`,TUTX[k][1]]]:null);if(pg)tutCards(pg)}

// mistakes per fight: 2 = amber chip with ⓘ, 3 = full cards once (per lesson, ever)

// result screen: one tip from what was missed most this fight



// v65: lethal-move warning + last stand lessons (also listed in 📖)

// TUM 12 Dec (wording doc): first-fight tips, also listed for ⓘ

