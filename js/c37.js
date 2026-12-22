// No.37 (bridge commander) idle life: blink, compass glow, short voiced lines in a speech bubble.
// Self-contained: watches #app for the bridge's .br-c37 image. Art: c37_full/blink/glow.webp share one frame, so swapping src never shifts him.
(()=>{
 const IMG={idle:'art/heroes/c37_full.webp',blink:'art/heroes/c37_blink.webp',glow:'art/heroes/c37_glow.webp'};
 Object.values(IMG).forEach(s=>{const i=new Image();i.src=s});
 const L={go:"Let's go.",sharp:'Stay sharp.',nice:'Nice shot.',again:'Not again...',compass:'The compass knows the way.',made:'We made it.',quiet:'Hm. Quiet out here.',ready:'Ready when you are.'};
 /* UI AAA (UI-12, TUM 15 Dec): the voice stays English, the line on screen is Thai when the game is in Thai */
 const TH={go:'ไปกันเถอะ',sharp:'ระวังตัวไว้ล่ะ',nice:'ยิงสวย',again:'อีกแล้วเหรอ...',compass:'เข็มทิศรู้ทางเสมอ',made:'เรามาถึงแล้ว',quiet:'อืม... แถวนี้เงียบดีนะ',ready:'พร้อมเมื่อไหร่ก็ไปกัน'};
 const sub=k=>typeof LANG!=='undefined'&&LANG!=='th'?L[k]:(TH[k]||L[k]);
 const IDLE=['sharp','quiet','compass','ready'];
 const P=()=>window.__P||{},muted=()=>!!P().mute,el=()=>document.querySelector('#app .br-c37');
 let glowing=0,bubT=0,lastSay=0,lastIdle=0,seen=null,au=null;
 const rnd=(a,b)=>a+Math.random()*(b-a);
  const HALF={idle:'art/heroes/c37_half.webp',blink:'art/heroes/c37_half_blink.webp',glow:'art/heroes/c37_half.webp'};Object.values(HALF).forEach(s=>{const i=new Image();i.src=s});
 /* TUM 16 Dec: c37_half now has its own closed-eye frame (no glow frame yet: glow keeps the open-eye still) */
 function setSrc(k){const e=el();if(!e)return;const T=e.hasAttribute('data-still')?(/c37_half/.test(e.src)?HALF:null):IMG;if(T&&!e.src.endsWith(T[k]))e.src=T[k]}
 // blink: 130ms closed-eye frame every 2.5-5.5s, sometimes a double blink
 (function blink(){setTimeout(()=>{if(el()&&!glowing&&!document.hidden){setSrc('blink');setTimeout(()=>{if(!glowing)setSrc('idle')},130);if(Math.random()<.2)setTimeout(()=>{if(!glowing){setSrc('blink');setTimeout(()=>{if(!glowing)setSrc('idle')},120)}},300)}blink()},rnd(2500,5500))})();
 function glow(ms){const e=el();if(!e)return;glowing++;setSrc('glow');e.classList.add('c37-glow');setTimeout(()=>{glowing=Math.max(0,glowing-1);if(!glowing){setSrc('idle');const x=el();if(x)x.classList.remove('c37-glow')}},ms||1600)}
 function bubble(t,force){const e=el();if(!e)return;
  /* TUM 15 Dec: shared Control Room bubble (js/src/39u-br-say.js): never over a character or a menu, one line at a time */
  if(window.brSay){window.brSay('c37',t,{ms:2800,force});return}
  let b=document.getElementById('c37bub');if(!b){b=document.createElement('div');b.id='c37bub';b.className='c37-bub';document.body.appendChild(b)}
  const r=e.getBoundingClientRect();b.textContent=t;b.style.left=Math.round(r.left+r.width*.62)+'px';b.style.top=Math.round(r.top+r.height*.03)+'px';
  b.classList.remove('on');void b.offsetWidth;b.classList.add('on');clearTimeout(bubT);bubT=setTimeout(()=>b.classList.remove('on'),2600)}
 function say(k,o={}){const now=Date.now();if(!o.force&&now-lastSay<4000)return;lastSay=now;if(!o.force&&window.brSayBusy&&window.brSayBusy())return;bubble(sub(k),!!o.force);if(o.glow||k==='compass')glow(1800);
  if(!muted()&&!o.quiet){try{if(au)au.pause();au=new Audio(voFile(k,'audio/vo/'+k+'.mp3'));au.volume=.9;const p=au.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}}
 // tap No.37: open the compass and say something
 document.addEventListener('click',ev=>{const t=ev.target;if(!t||!t.closest)return;
  if(t.closest('.br-c37'))say(IDLE[Math.floor(Math.random()*IDLE.length)],{force:1,glow:1});
  else if(t.closest('.br-sortie')&&el())say('go',{force:1})},true);
 // arriving at the bridge: react to what just happened (planet cleared / clone lost / plain return)
 function onBridge(){const C=P().camp||{},st={clear:(C.clear||[]).length,clone:C.clone||0};
  let k=null,g=0;if(!seen)k='ready';else if(st.clear>seen.clear){k='made';g=1}else if(st.clone>seen.clone)k='again';
  seen=st;if(k)setTimeout(()=>{if(el())say(k,{force:1,glow:g})},900);lastIdle=Date.now()}
 let was=false;const app=document.getElementById('app');
 if(app&&window.MutationObserver)new MutationObserver(()=>{const on=!!el();if(on&&!was)onBridge();was=on;if(!on){const b=document.getElementById('c37bub');if(b)b.classList.remove('on')}}).observe(app,{childList:true,subtree:true});
 if(el()){was=true;onBridge()}
 // idle chatter, text only most of the time so it never nags
 setInterval(()=>{if(!el()||document.hidden||Date.now()-lastIdle<rnd(22000,35000))return;lastIdle=Date.now();say(IDLE[Math.floor(Math.random()*IDLE.length)],{quiet:Math.random()>.3})},3000);
})();
