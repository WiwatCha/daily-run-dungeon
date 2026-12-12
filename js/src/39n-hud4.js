/* v90 HUD4 (TUM 12 Dec): phase sync for the minimal phone-portrait HUD (css/hud4.css). Cheap: it only writes when something changed.
   body[data-ph] = assault | counter | fever drives the slide of the hand; the round ULT button gets its gauge as --ult (0..1) and its count as data-n;
   the strip shown while the cards are down gets its line as data-lock. A tap on a card in the first 150 ms after the hand slides up is ignored
   (the finger was still swiping the last parry). */
const H4={ph:'',t:0,ult:-1};
if(HUD4&&typeof document!=='undefined'){const on=()=>{try{document.body.classList.add('hud4')}catch(e){}};if(document.body)on();else addEventListener('DOMContentLoaded',on)}
function h4Sync(){if(!HUD4||typeof document==='undefined'||!document.body)return;const F=S.f,b=document.body;
 const ph=!F||S.screen!=='fight'?'':F.foe&&F.foe.stun?'fever':F.ph==='assault'?'assault':'counter';
 if(ph!==H4.ph){H4.ph=ph;H4.t=performance.now();if(ph)b.dataset.ph=ph;else delete b.dataset.ph}
 if(!ph)return;{const u=String(unlStage());if(b.dataset.unl!==u)b.dataset.unl=u}const ft=document.querySelector('footer.v2bot');if(ft&&ft.dataset.lock===undefined)ft.dataset.lock='🔒 '+TX('ลงการ์ดได้ตอนเทิร์นเรา');
 const up=document.querySelector('footer.v2bot .ult-plate');if(up){const sg=up.querySelectorAll('.ult-segs i'),n=[...sg].filter(i=>i.classList.contains('on')||i.className.trim()).length,u=sg.length?n/sg.length:0;
  if(u!==H4.ult||up.style.getPropertyValue('--ult')===''){H4.ult=u;up.style.setProperty('--ult',u.toFixed(3))}const tp=up.querySelector('.ult-plate__top'),nn=`${n}/${sg.length||4}`;if(tp&&tp.dataset.n!==nn)tp.dataset.n=nn}}
if(HUD4){const t0=tickUI;tickUI=function(){const r=t0.apply(this,arguments);try{h4Sync()}catch(e){}return r};
 const p0=playCard;playCard=function(){if(H4.ph==='counter'&&performance.now()-H4.t<150)return;return p0.apply(this,arguments)}}
/* the bottom HUD floats over the battlefield: everything that places itself by the stage box (the free sword arm, QTE rings, the #cue line)
   gets the visible part only, i.e. it ends where the bottom HUD starts. The footer's top is cached (it does not move between phases, the hand only slides). */
const h4Port=()=>{try{return matchMedia('(orientation:portrait) and (max-width:560px)').matches}catch(e){return false}};
const H4B={top:0,at:0};if(typeof addEventListener==='function')addEventListener('resize',()=>{H4B.at=0});
if(HUD4&&typeof window!=='undefined'&&window.FX&&FX.stageBox){const sb0=FX.stageBox;FX.stageBox=function(){const b=sb0.apply(this,arguments);if(!b||!h4Port()||!document.body.classList.contains('hud4'))return b;
 const now=performance.now();if(now-H4B.at>400){const ft=document.querySelector('footer.v2bot');H4B.top=ft&&ft.offsetHeight?ft.getBoundingClientRect().top+22:0;H4B.at=now}
 return H4B.top&&H4B.top<b.b?{l:b.l,t:b.t,r:b.r,b:H4B.top}:b}}
