/* THREE.JS 3D (TUM 17 Dec 2026 trial, ON by default since TUM 19 Dec "เปิดฉากบิน 3D เป็นค่าเริ่มต้น").
   ?three=0 = 2D for the tab, ?three=1 = 3D for the tab with no auto fallback (and clears the slow-device mark). html.low (weak phones) never loads it.
   Auto fallback: if a 3D scene runs under TFX_MIN fps for two 1.2 s windows in a row (after 0.8 s warm-up, ~3 s in all), it switches to the 2D version
   on the spot and remembers it on this device (localStorage drf-3dslow); ?three=1 tries 3D again.
   lib/tfx.min.js (Three.js r187 + our scenes, source tools/three/tfx-src.js) is loaded only when the flag is on, so the normal game downloads nothing new.
   With it on:
   - Planet journey flight (39w-journey.js): 3D lava tunnel (light + shadow, lava river), rocks rushing at the camera, O₂ bubbles, rift gates you can see into,
     and fire eruptions from the floor to dodge (3D only: st.fires). No.37, pops and gate labels stay 2D on top.
   - Starlight Warp (js/warp.js): 3D space themed by the destination planet (nebula, sun, embers / wind / lightning / asteroids / ice / motes), planets, warp tunnel.
   (TUM 17 Dec 21:50: the star map went back to the painted picture; it gets a CSS aura instead, css in index.html .hpl::after)
   Check frame rate with ?perf=1 (39m-perf-meter.js). */
window.TFX_ON=(()=>{try{if(window.LOW)return false;const q=new URLSearchParams(location.search).get('three');
 if(q==='1'){sessionStorage.setItem('drf-three','1');localStorage.removeItem('drf-3dslow')}else if(q==='0')sessionStorage.setItem('drf-three','0');
 const v=sessionStorage.getItem('drf-three');if(v==='1'){window.TFX_FORCE=1;return true}if(v==='0')return false;return localStorage.getItem('drf-3dslow')!=='1'}catch(e){return false}})();
/* frame-rate guard for a 3D scene: call m(rawDtSeconds) every frame; returns true once the scene should drop to 2D */
const TFX_MIN=30;
window.tfxMeter=()=>{let w=0,n=0,sum=0,bad=0,off=!!window.TFX_FORCE;/* ?three=1 = keep 3D whatever the frame rate (testing) */return dt=>{if(off||dt>2)return false;/* tab switch / shader-compile hitch: ignore */if(w<.8){w+=dt;return false}/* warm-up */
 sum+=dt;n++;if(sum<1.2)return false;const fps=n/sum;n=0;sum=0;bad=fps<TFX_MIN?bad+1:0;if(bad<2)return false;off=true;window.TFX_ON=false;
 try{localStorage.setItem('drf-3dslow','1')}catch(e){}console.info('[tfx] 3D at '+fps.toFixed(1)+' fps -> 2D');return true}};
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
 /* medic kits are real 3D models in the scene (tfx-src makeKit) */
 jrHero(cx,st,A,r.hero.x,r.hero.y-(st.warp!=null?st.warp*.25*H:0),U,q=>r.rock(q.x,q.dtt),1);
 if(st.red>0){cx.fillStyle=`rgba(255,40,40,${st.red*.5})`;cx.fillRect(0,0,W,H)}
 if(st.warp!=null&&st.warp>.45){const s2={...st,warp:(st.warp-.45)*1.5};jrWarpFx(cx,s2,g,A)}/* camera dives into the 3D rift first, then the 2D colour burst + flash */
 cx.restore()}
