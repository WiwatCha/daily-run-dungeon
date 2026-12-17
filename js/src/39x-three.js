/* THREE.JS EXPERIMENT (TUM 17 Dec 2026, thread "Try Three.js for flight and map"). OFF by default; ?three=1 switches it on for the tab
   (kept in sessionStorage, ?three=0 switches it off). html.low (weak phones) never loads it.
   lib/tfx.min.js (Three.js r187 + our scenes, source tools/three/tfx-src.js) is loaded only when the flag is on, so the normal game downloads nothing new.
   With it on:
   - Planet journey flight (39w-journey.js): 3D lava tunnel (light + shadow, lava river), rocks rushing at the camera, O₂ bubbles, rift gates you can see into,
     and fire eruptions from the floor to dodge (3D only: st.fires). No.37, pops and gate labels stay 2D on top.
   - Starlight Warp (js/warp.js): 3D space themed by the destination planet (nebula, sun, embers / wind / lightning / asteroids / ice / motes), planets, warp tunnel.
   (TUM 17 Dec 21:50: the star map went back to the painted picture; it gets a CSS aura instead, css in index.html .hpl::after)
   Check frame rate with ?perf=1 (39m-perf-meter.js). */
window.TFX_ON=(()=>{try{const q=new URLSearchParams(location.search).get('three');if(q==='1')sessionStorage.setItem('drf-three','1');else if(q==='0')sessionStorage.removeItem('drf-three');
 return sessionStorage.getItem('drf-three')==='1'&&!window.LOW}catch(e){return false}})();
let TFX_REQ=null;
function tfxLoad(){if(!window.TFX_ON)return null;if(window.TFX)return Promise.resolve(window.TFX);if(TFX_REQ)return TFX_REQ;
 TFX_REQ=new Promise(res=>{const s=document.createElement('script');const v=(document.querySelector('script[src*="js/game.js?v="]')||{}).src||'';s.src='lib/tfx.min.js'+(v.includes('?v=')?'?v='+v.split('?v=')[1]:'');
  s.onload=()=>res(window.TFX||null);s.onerror=()=>res(null);document.head.appendChild(s)});return TFX_REQ}
if(window.TFX_ON&&typeof document!=='undefined')tfxLoad();
const tfxOk=()=>!!(window.TFX_ON&&window.TFX&&TFX.ok);
/* --- journey flight in 3D --- */
function jr3d(el,opts,bg){if(!tfxOk())return null;try{return TFX.flight(el,{bg,gates:opts.map((o,i)=>({fx:(i+1)/(opts.length+1),src:jrImg(o.n.bg),c:JR_COL[o.n.t]||JR_COL.fight}))})}catch(e){console.warn('tfx flight',e);return null}}
function jrDraw3(cx,st,g,dur,gates,A,T3){const{W,H,lw}=g;cx.save();cx.clearRect(0,0,W,H);const r=T3.frame(st,g,dur,gates);if(!r){cx.restore();return}
 const U=Math.min(lw,H*.75)/680;
 /* gate labels once the rift is close enough to read */
 if(st.warp==null)r.gates.forEach((p,i)=>{if(p.vis&&p.ry>14)jrGateLabel(cx,g.lx+gates[i].fx*g.lw,p.y+8*U,gates[i],A.ff,U)});/* label x = the 2D lane spot, so two labels never overlap while the rifts are still far */
 (st.pop||[]).forEach(p=>{if(p.t>.6)return;const q=r.pop(p.x);cx.save();cx.globalAlpha=1-p.t/.6;cx.fillStyle=p.hp?'#8dffb0':p.txt?'#ffe27a':'#bff3ff';cx.font=`700 ${Math.round((p.hp||p.txt?34:26)*U)}px ${A.ff}`;cx.textAlign='center';cx.fillText(p.hp?'HP +1':p.txt?TX(p.txt):'O₂ +'+JR_BUB,q.x,q.y-60*U-p.t*60*U);cx.restore()});
 jrObsDraw(cx,st,(x,d)=>r.at(x,d,1),U,A,g.W,H,4.6);
 (st.meds||[]).forEach(o=>{if(o.got)return;const q=r.at(o.x,o.t-st.t,.13);if(q&&q.s>3)jrMed(cx,q.x,q.y-q.s*.4+Math.sin(st.t*4)*3,q.s,st.t)});
 jrHero(cx,st,A,r.hero.x,r.hero.y-(st.warp!=null?st.warp*.25*H:0),U,q=>r.rock(q.x,q.dtt),1);
 if(st.red>0){cx.fillStyle=`rgba(255,40,40,${st.red*.5})`;cx.fillRect(0,0,W,H)}
 if(st.warp!=null&&st.warp>.45){const s2={...st,warp:(st.warp-.45)*1.25};jrWarpFx(cx,s2,g,A)}/* camera dives into the 3D rift first, then the 2D colour burst + flash */
 cx.restore()}
