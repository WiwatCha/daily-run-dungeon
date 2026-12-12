/* v88 perf pass (TUM 11 Dec: "still stutters / freezes for a moment in many places, keep the effects").
 Measured on TUM's M1 + headless Chrome before this pass:
  - every card play rebuilt the whole fight HUD (app.innerHTML, ~290 nodes): ~6 ms of JS + layout per play, 49 times in a 25 s fight,
    and every later read of a position (card fly, energy drain, callouts) had to lay the whole page out again;
  - the reward screen after VICTORY waited 0.03-1 s per card picture (750x1125 WebP) and then decoded 3 of them (12-16 ms each) in one frame;
  - all 16 battle/boss tracks were decoded at the first fight (~2,250 s of audio, ~800 MB of PCM in RAM).
 This file holds the helpers: domMorph (patch the fight HUD in place), rwWarm (preload + decode the reward screen's pictures during the fight)
 and the service worker registration (art/audio served from the local cache, refreshed in the background). */

// ---- domMorph: make `root`'s children match `html` while keeping every node that did not change ----
// Same output as root.innerHTML=html, but unchanged nodes (images, the stage slot with its canvases, panels) stay in place, so the browser
// only restyles / lays out what really changed and no picture is re-created. A node whose tag, class or data-id differs is replaced
// whole (restarts its CSS animations), except a node marked data-keep, which only gets its classes patched. #slot keeps its children (the Pixi canvases live there).
/* v89 perf (TUM 12 Dec: star combo explosion still stutters a little): a ★ nova fills half the break bar, which often starts FEVER, so the
   battlefield <section class="stagewrap"> switched class (ctrph -> fev ctrph) and was rebuilt whole: the WebGL canvas was moved into a new
   parent (new compositor layer) and the gun panel, foe info and HUD inside were re-created in the same frame. The hand cards were rebuilt too
   (on-star / zon / hintme class changes when the board completes and when the next board appears), re-creating each card picture.
   Those three are now data-keep: same look, same classes, just patched in place. */
function domMorph(root,html){const t=document.createElement('template');t.innerHTML=html;mphKids(root,t.content)}
/* v89: children are matched in order, but a child with an id (#slot holds the Pixi canvas) is matched by its id, so a panel that appears or
   goes away before it (the FEVER banner inside the battlefield) is inserted/removed around it instead of shifting it onto another node */
function mphKids(o,n){const nc=[...n.childNodes],nid=new Set();for(const c of nc)if(c.nodeType===1&&c.id)nid.add(c.id);
 let cur=o.firstChild;
 for(const c of nc){
  if(cur&&cur.nodeType===1&&cur.id&&nid.has(cur.id)&&!(c.nodeType===1&&c.id===cur.id)){o.insertBefore(c,cur);continue}// new node before a kept id
  if(c.nodeType===1&&c.id&&!(cur&&cur.nodeType===1&&cur.id===c.id)){let ex=null;for(let k=cur;k;k=k.nextSibling)if(k.nodeType===1&&k.id===c.id){ex=k;break}
   if(ex){while(cur!==ex){const x=cur;cur=cur.nextSibling;x.remove()}}}// old nodes before the kept id are gone
  if(!cur){o.appendChild(c);continue}
  const nx=cur.nextSibling;mphNode(cur,c);cur=nx}
 while(cur){const x=cur;cur=cur.nextSibling;x.remove()}}
function mphNode(o,n){
 if(o.nodeType!==n.nodeType||o.nodeName!==n.nodeName){o.replaceWith(n);return}
 if(o.nodeType!==1){if(o.nodeValue!==n.nodeValue)o.nodeValue=n.nodeValue;return}
 if(o.getAttribute('data-id')!==n.getAttribute('data-id')||o.getAttribute('id')!==n.getAttribute('id')){o.replaceWith(n);return}
 if(o.getAttribute('class')!==n.getAttribute('class')){if(!(o.hasAttribute('data-keep')&&n.hasAttribute('data-keep'))){o.replaceWith(n);return}
  /* data-keep: only the state classes changed, so patch it in place (no new canvas parent / <img>); drop the _cache flags that
     tickUI/zdCard keep on it, as a fresh node would have none, so they re-apply their classes in this same render */
  for(const k of Object.keys(o))if(k[0]==='_')delete o[k]}
 const na=n.attributes;for(let i=0;i<na.length;i++){const a=na[i];if(o.getAttribute(a.name)!==a.value)o.setAttribute(a.name,a.value)}
 const oa=o.attributes;for(let i=oa.length-1;i>=0;i--){const a=oa[i];if(!n.hasAttribute(a.name))o.removeAttribute(a.name)}
 if(o.id==='slot')return;
 mphKids(o,n)}

// ---- rwWarm: the 3 reward cards are drawn from the run seed, so they are known before the fight ends ----
// Fetch and decode them (and the MVP / backdrop pictures) while the fight runs; the reward screen then shows them in the first frame.
const RWW=new Map();
function rwWarmUrl(u){if(!u||RWW.has(u)||typeof Image==='undefined')return;if(RWW.size>48)RWW.clear();const im=new Image();im.decoding='async';try{im.fetchPriority='low'}catch(e){}im.src=u;RWW.set(u,im);if(im.decode)im.decode().catch(()=>{})}
function rwWarm(){try{if(window.__auto||typeof document==='undefined'||!S.f||!S.run||S.isTut)return;const F=S.f,run=S.run,type=F.type;
 if(type!=='boss'&&!S.prac){// campWin() may move run.room before rewardOpts() runs, so warm both rooms (same pictures most of the time)
  const rr=S.rrN,rm=run.room;S.rrN=0;const ids=new Set();try{for(const d of [0,1]){run.room=rm+d;for(const id of rewardOpts(type))ids.add(id)}}finally{run.room=rm;S.rrN=rr}
  for(const id of ids)rwWarmUrl(heroImg(id))}
 const p=F.p,deck=[...new Set([...(p.deck||[]),...(p.hand||[])])];for(const id of deck)rwWarmUrl(heroImg(id,{full:1}));// the MVP is the last hero who played
 const pl=S.camp&&PLANETS[run.pi];rwWarmUrl('art/bg/'+(pl&&pl.el||'fire')+'.webp')}catch(e){console.warn('rwWarm',e&&e.message)}}

// ---- service worker: art + audio from the local cache (stale-while-revalidate, see sw.js) ----
if(typeof navigator!=='undefined'&&navigator.serviceWorker&&typeof location!=='undefined'&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))&&!/[?&]sw=0\b/.test(location.search)){
 const reg=()=>navigator.serviceWorker.register('sw.js').catch(()=>{});if(document.readyState==='complete')setTimeout(reg,3000);else addEventListener('load',()=>setTimeout(reg,3000))}
