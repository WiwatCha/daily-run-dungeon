/* v84 HUD3 (TUM 9 Dec): opt-in fight HUD. Team HP (pulse line only), Energy, hand, Next cards, turn timer and End-turn sit in ONE strip at the foot of the
   battle view, so the eyes stay near the cards; the right column is gone and the battlefield is full width. Switch on with ?hud=3 (kept for the tab), off with ?hud=2.
   Layout lives in css/battle-hud.src.css (landscape) and css/mobile-portrait.css (portrait), both under body.hud3. */
const HUD3=(()=>{try{const q=new URLSearchParams(location.search).get('hud');if(q==='3')sessionStorage.setItem('drf-hud3','1');else if(q==='2')sessionStorage.removeItem('drf-hud3');return sessionStorage.getItem('drf-hud3')==='1'}catch(e){return false}})();
if(HUD3&&typeof document!=='undefined'){const on=()=>{try{document.body.classList.add('hud3')}catch(e){}};if(document.body)on();else addEventListener('DOMContentLoaded',on)}
/* the hand card that fits the blinking star (same role) gets a role-coloured glow + ★ */
/* v87 (TUM fb: ★ on the purple star showed only on the star's own colour): ask zdPeek, the same rule the card will be played by, so a purple ✦ star (any card) tags every card that counts */
const h3Match=(F,id)=>{if(!HUD3||!F||!F.zd||!CARDS[id]||!inCounter(F))return false;const pk=zdPeek(F,id);return !!(pk&&pk.on&&!pk.ew&&!pk.fev)};
