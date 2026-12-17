/* THREE.JS EXPERIMENT (TUM 17 Dec 2026, thread "Try Three.js for flight and map"). OFF by default; ?three=1 switches it on for the tab
   (kept in sessionStorage, ?three=0 switches it off). html.low (weak phones) never loads it.
   lib/tfx.min.js (Three.js r187 + our scenes, source tools/three/tfx-src.js) is loaded only when the flag is on, so the normal game downloads nothing new.
   With it on:
   - Planet journey flight (39w-journey.js): 3D lava tunnel, rocks rushing at the camera, O₂ bubbles, rift gates you can see into.
     Gameplay maths (lane, times, hits) are unchanged; only the drawing moves to 3D. No.37, pops and gate labels stay 2D on top.
   - Starlight Warp (js/warp.js): 3D nebula, star stream, the planet you leave and the one you fly to, warp tunnel for the gate sprint.
   - Star map (stars screen): each painted planet gets a lit, rotating 3D globe on top (light side / dark side, atmosphere, lava glow).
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
function jr3d(el,opts){if(!tfxOk())return null;try{return TFX.flight(el,{gates:opts.map((o,i)=>({fx:(i+1)/(opts.length+1),src:jrImg(o.n.bg),c:JR_COL[o.n.t]||JR_COL.fight}))})}catch(e){console.warn('tfx flight',e);return null}}
function jrDraw3(cx,st,g,dur,gates,A,T3){const{W,H,lw}=g;cx.save();cx.clearRect(0,0,W,H);const r=T3.frame(st,g,dur,gates);if(!r){cx.restore();return}
 const U=Math.min(lw,H*.75)/680;
 /* gate labels once the rift is close enough to read */
 if(st.warp==null)r.gates.forEach((p,i)=>{if(p.vis&&p.ry>14)jrGateLabel(cx,g.lx+gates[i].fx*g.lw,p.y+8*U,gates[i],A.ff,U)});/* label x = the 2D lane spot, so two labels never overlap while the rifts are still far */
 (st.pop||[]).forEach(p=>{if(p.t>.6)return;const q=r.pop(p.x);cx.save();cx.globalAlpha=1-p.t/.6;cx.fillStyle='#bff3ff';cx.font=`700 ${Math.round(26*U)}px ${A.ff}`;cx.textAlign='center';cx.fillText('O₂ +'+JR_BUB,q.x,q.y-60*U-p.t*60*U);cx.restore()});
 const f=A.hero[Math.floor(st.t*12)%8],hs=150*U*(st.warp!=null?Math.max(0,1-st.warp*1.6):1);
 if(f.complete&&f.naturalWidth&&hs>1){cx.save();cx.translate(r.hero.x,r.hero.y-(st.warp!=null?st.warp*.25*H:0));cx.rotate(Math.max(-.35,Math.min(.35,st.vx*.35))+(st.dash>0?st.dir*.25:0));if(st.inv>0&&!st.dash&&Math.floor(st.t*20)%2)cx.globalAlpha=.45;cx.drawImage(f,-hs/2,-hs/2,hs,hs);cx.restore()}
 if(st.red>0){cx.fillStyle=`rgba(255,40,40,${st.red*.5})`;cx.fillRect(0,0,W,H)}
 if(st.warp!=null&&st.warp>.45){const s2={...st,warp:(st.warp-.45)*1.25};jrWarpFx(cx,s2,g,A)}/* camera dives into the 3D rift first, then the 2D colour burst + flash */
 cx.restore()}
/* --- star map globes --- */
let TFX_GL=null;
function tfxGlobes(){if(!tfxOk()||S.screen!=='stars')return;const host=document.querySelector('.hostage');if(!host||host.querySelector('.tfx-globes'))return;
 if(TFX_GL){try{TFX_GL.dispose()}catch(e){}TFX_GL=null}
 const list=[...host.querySelectorAll('.hpl')].map(b=>{const i=+b.dataset.p,pl=PLANETS[i];return{i,x:parseFloat(b.style.left),y:parseFloat(b.style.top),d:parseFloat(b.style.width),k:1.14,el:pl?pl.el:'fire',lock:b.classList.contains('lock')}}).sort((a,b)=>a.i-b.i);
 try{TFX_GL=TFX.globes(host,list);host.classList.add('tfx3')}catch(e){console.warn('tfx globes',e)}}
{const r0=render;render=function(){const out=r0.apply(this,arguments);if(window.TFX_ON&&S.screen==='stars'){if(window.TFX)tfxGlobes();else{const p=tfxLoad();p&&p.then(()=>tfxGlobes())}}return out}}
