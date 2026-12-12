/* v90 perf meter (TUM 12 Dec: phone gets hot and drops frames; plan step 1 = measure before fixing).
   ?perf=1 shows a small read-out in the top-left corner (kept for the tab, ?perf=0 hides it):
     fps · p95 frame time · long frames (>50 ms) · running CSS/Web animations · DOM nodes · graphics tier.
   It uses its own requestAnimationFrame only while switched on, and writes the text twice a second, so it barely costs anything.
   tools/perf/budget.mjs reads the same numbers from window.__perf. */
const PERFM=(()=>{let on=false;try{const q=new URLSearchParams(location.search).get('perf');if(q==='1')sessionStorage.setItem('drf-perf','1');else if(q==='0')sessionStorage.removeItem('drf-perf');on=sessionStorage.getItem('drf-perf')==='1'}catch(e){}
 const st={on,dts:[],long:0,frames:0,t0:0,last:0,fps:0,p95:0,anims:0,nodes:0,hz:0};window.__perf=st;if(!on||typeof document==='undefined')return st;
 let el=null,lastTxt=0;
 const anims=()=>{try{return document.getAnimations().filter(a=>a.playState==='running').length}catch(e){return -1}};
 const tier=()=>window.LOW?'low':window.LITE?'lite':'high';
 const tick=t=>{if(st.last){const dt=t-st.last;st.dts.push(dt);if(st.dts.length>240)st.dts.shift();if(dt>50)st.long++;st.frames++}else st.t0=t;st.last=t;
  if(t-lastTxt>=500){const n=st.dts.length;if(n){const s=[...st.dts].sort((a,b)=>a-b);st.p95=s[Math.min(n-1,Math.floor(n*.95))];const avg=st.dts.reduce((a,b)=>a+b,0)/n;st.fps=Math.round(1000/avg);st.hz=Math.round(1000/s[Math.floor(n*.1)])}
   st.anims=anims();st.nodes=document.getElementsByTagName('*').length;lastTxt=t;
   if(!el&&document.body){el=document.createElement('div');el.id='perfm';el.style.cssText='position:fixed;left:4px;top:calc(env(safe-area-inset-top,0px) + 4px);z-index:99999;pointer-events:none;font:600 10px/1.25 ui-monospace,Menlo,monospace;color:#d7ffe9;background:#000b;padding:3px 6px;border-radius:4px;white-space:pre';document.body.appendChild(el)}
   if(el){const mins=Math.max(1/60,(t-st.t0)/60000);el.textContent=`${st.fps} fps (${st.hz}Hz)  p95 ${st.p95.toFixed(1)}ms\nlong ${st.long} (${(st.long/mins).toFixed(1)}/min)  anim ${st.anims}\nnodes ${st.nodes}  gfx ${tier()}`;el.style.color=st.p95>20||st.anims>12?'#ffb3be':'#d7ffe9'}}
  requestAnimationFrame(tick)};
 requestAnimationFrame(tick);return st})();
