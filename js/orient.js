// v59 (TUM): landscape is the default on every device (phones: see the display-mode script in index.html, which
// shows the game sideways on an upright phone). body.hud2 = landscape Battle HUD (css/battle-hud.css) is active.
// Portrait stays available from Settings > Display and keeps the old phone layout.
(()=>{
 const mq=matchMedia('(orientation: landscape)');
 window.HUD2=()=>document.body.classList.contains('hud2');
 function apply(){const on=mq.matches,was=document.body.classList.contains('hud2');document.body.classList.toggle('hud2',on);
  if(on!==was)setTimeout(()=>{try{dispatchEvent(new Event('resize'))}catch(e){}},30)}
 if(mq.addEventListener)mq.addEventListener('change',apply);else if(mq.addListener)mq.addListener(apply);
 if(document.body)apply();else addEventListener('DOMContentLoaded',apply);
})();
