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

/* v89: children are matched in order, but a child with an id (#slot holds the Pixi canvas) is matched by its id, so a panel that appears or
   goes away before it (the FEVER banner inside the battlefield) is inserted/removed around it instead of shifting it onto another node */



// ---- rwWarm: the 3 reward cards are drawn from the run seed, so they are known before the fight ends ----
// Fetch and decode them (and the MVP / backdrop pictures) while the fight runs; the reward screen then shows them in the first frame.




// ---- service worker: art + audio from the local cache (stale-while-revalidate, see sw.js) ----
if(typeof navigator!=='undefined'&&navigator.serviceWorker&&typeof location!=='undefined'&&(location.protocol==='https:'||/^(localhost|127\.0\.0\.1)$/.test(location.hostname))&&!/[?&]sw=0\b/.test(location.search)){
 const reg=()=>navigator.serviceWorker.register('sw.js').catch(()=>{});if(/\.githack\.com$/.test(location.hostname))reg();/* trial link: at once, see sw.js */else if(document.readyState==='complete')setTimeout(reg,3000);else addEventListener('load',()=>setTimeout(reg,3000))}
