// ===== AIA (v81): AI-generated animation clips (local LTX video -> sprite sheets / alpha video), TUM picks 2026-12-08.
// Foes: a sprite-sheet clip replaces the layered rig body for the moves listed in MAP. The rig still runs underneath
// (hidden + quiet) so the QTE keeps its timing, weapon cues and hit-stop; the clip follows the rig clock:
// windup frames play while the rig winds up, the HOLD frame stays until the parry result, then release frames.
// PERFECT parry -> the foe's hurt clip (stagger). Big player hits also play the hurt clip now and then.
// Captains: Scarlet / Tempest / Linda Ultimate cut-in is a full-screen alpha video (MP4 framed on Safari).
// Off when the player picks the low graphics tier, in bot mode (__auto) and with ?aia=0. Any error -> the old rig / still art.
window.AIA=(function(){
 const api={ok:false,hasUlt:()=>false,ult:()=>Promise.resolve()};
 let Q=null;try{Q=new URLSearchParams(location.search)}catch(e){}
 if(typeof PIXI==='undefined'||!window.RIG||(Q&&Q.get('aia')==='0'))return api;
 const FB='art/foes/ai/',CB='art/captains/ult/',V='?v=81b';
 const T=s=>typeof TX==='function'?TX(s):s;
 // game move name (Thai source) -> clip name(s) (art/foes/ai/<foe>_<clip>.webp). An array = pick one at random.
 const MAP={
  goliath:{'หมัดทะลวงจอ':['punch_peak','punch_peak','punch'],'ทุบพสุธา':'slam','Spike Dash':'punch','กำหมัด':'beam'},
  hornet:{'เลเซอร์เจาะ':'eyelaser','ยิงเข็มพิษ':'pods','ฝูงมิสไซล์':'pods','กราดยิง':'pods','โฉบจิก':'pods'},
  reaper:{'พ่นใยพิษ':'acid','เคียวสามจังหวะ':'scythe','กระโดดตะครุบ':'pounce'},
  varuna:{'ทะลวงเงา':'dash','เงาคู่':'thrust','ระบำเงา':'thrust'},
  x9:{'ด้ามปืนกระแทก':'charge','ปืนใหญ่ไหล่':'overhead'},
  raven:{'ลำแสงราชินี':'beam'},
  mars:{'กราดปืนกล':'minigun','พ่นไฟเผา':'bash'},
  gonggong:{'ปืนใหญ่ทะเลลึก':'blast'}};
 const HURT={goliath:1,hornet:1,mars:1,orcus:1,raven:1,reaper:1,varuna:1,x9:1};
 // v81b: only a *chosen* low tier turns the clips off. The auto fps check (fx.goLow) used to switch phones to low
 // for good, which silently hid every AI clip and Ultimate video. Clips run without the rig too (time-based windup).
 let PICKLOW=false;try{PICKLOW=localStorage.getItem('ddr3-gfx')==='low'}catch(e){}
 const off=()=>PICKLOW||!!window.__auto||!!window.NORIG;
 const CL={};// key foe_clip -> {j,fr:[textures]} | 'load' | null
 function load(k){if(CL[k]!==undefined)return;CL[k]='load';
  fetch(FB+k+'.json'+V).then(r=>r.ok?r.json():null).then(j=>{if(!j){CL[k]=null;return}
   const im=new Image();im.decoding='async';const mk=()=>{try{const base=PIXI.Texture.from(im),fr=[];for(let i=0;i<j.count;i++){const c=i%j.cols,r=(i/j.cols)|0;fr.push(new PIXI.Texture({source:base.source,frame:new PIXI.Rectangle(c*j.frameW,r*j.frameH,j.frameW,j.frameH)}))}CL[k]={j,fr};upQ(base)}catch(e){CL[k]=null}};im.onload=()=>{im.decode?im.decode().then(mk,mk):mk()};/* v88 perf: decode off the main thread first, then send the sheet to the GPU ahead of time (below) */im.onerror=()=>{CL[k]=null};im.src=FB+k+'.webp'+V}).catch(()=>{CL[k]=null})}
 /* v88 perf (TUM: a freeze the first time a foe winds up or gets hurt): a clip sheet is 2688x~760 px (8 MB on the GPU).
  Pixi uploaded it on the frame the clip first showed; now each loaded sheet is uploaded on its own, one per 150 ms, before it is needed. */
 const UPQ=[];let upT=0;function upQ(tex){UPQ.push(tex);if(!upT)upT=setTimeout(upNext,350)}
 function upNext(){upT=0;if(!UPQ.length)return;
  if(document.getElementById('qx')||(window.__S&&window.__S().busy)){upT=setTimeout(upNext,400);return}
  const src=UPQ.shift();if(src){try{const r=H&&H.app&&H.app.renderer;if(r&&r.texture&&r.texture.initSource)r.texture.initSource(src)}catch(e){}}
  if(UPQ.length)upT=setTimeout(upNext,350)}
 const ready=k=>CL[k]&&CL[k]!=='load'?CL[k]:null;
 let H=null,box=null,sp=null,foe=null,cur=null,lastHurt=0;
 // cur: {k, c, ph:'wind'|'hold'|'rel'|'out', rig:bool, t0, tp, res}
 function boot(host){H=host;box=new PIXI.Container();box.visible=false;sp=new PIXI.Sprite();box.addChild(sp);
  const st=host.app.stage;st.addChildAt(box,Math.min(1,st.children.length));host.app.ticker.add(()=>{try{tick()}catch(e){console.warn('aia',e&&e.message);stop()}});
  setTimeout(hookFX,0);api.ok=true}
 function hookFX(){const F=window.FX;if(!F||!F.hitFoe||F.__aia){if(!F)setTimeout(hookFX,500);return}F.__aia=1;const o=F.hitFoe;
  F.hitFoe=function(n,kind,role,opt){const r=o.apply(this,arguments);try{if(kind==='p'&&!cur&&foe&&HURT[foe]&&performance.now()-lastHurt>2200&&!(window.RIG&&RIG.busy())&&Math.random()<.6)hurt()}catch(e){}return r}}
 function begin(k,rig){const c=ready(k);if(!c)return false;cur={k,c,ph:'wind',rig,t0:performance.now(),tp:0,res:null};box.visible=true;sp.alpha=1;return true}
 function hurt(){if(off()||!foe)return false;const k=foe+'_hurt';if(!ready(k))return false;lastHurt=performance.now();if(!begin(k,false))return false;cur.ph='rel';cur.tp=performance.now();cur.from=0;cur.hurt=1;return true}
 function stop(){if(cur&&H){try{if(!(window.RIG&&RIG.busy()))H.hideStatic(false);RIG.hideBody&&RIG.hideBody(false);RIG.quiet&&RIG.quiet(false)}catch(e){}}cur=null;if(box)box.visible=false}
 function frameOf(now){const c=cur.c,j=c.j,P=j.parts,f=1000/(j.fps||12);
  if(cur.ph==='wind'){let p=null;if(cur.rig&&RIG.state){const s=RIG.state();if(s&&s.cutT>0)p=Math.min(1,s.t/s.cutT)}
   if(p==null)p=Math.min(1,(now-cur.t0)/(f*(P.windup[1]-P.windup[0]+1)));if(p>=1){cur.ph='hold';cur.th=now}else return P.windup[0]+Math.min(P.windup[1]-P.windup[0],Math.floor(p*(P.windup[1]-P.windup[0]+1)))}
  if(cur.ph==='hold'){if(now-(cur.th||now)>14000){cur.ph='rel';cur.tp=now}else return P.hold[0]}
  if(cur.ph==='rel'){const s0=cur.hurt?0:P.release[0],i=s0+Math.floor((now-cur.tp)/f);if(i>j.count-1){cur.ph='out';cur.to=now;return j.count-1}return i}
  return j.count-1}
 function tick(){if(!cur)return;if(off()||!foe){stop();return}const A=H.anchor&&H.anchor();if(!A){box.visible=false;return}
  const now=performance.now(),i=frameOf(now),c=cur.c,j=c.j,sr=j.stillRectInFrame;
  if(cur.ph==='out'){const a=1-(now-cur.to)/140;if(a<=0){stop();return}sp.alpha=a;try{H.hideStatic(a>.5)}catch(e){}}
  else{try{H.hideStatic(true);RIG.hideBody&&RIG.hideBody(true);RIG.quiet&&RIG.quiet(true)}catch(e){}}
  if(sp.texture!==c.fr[i])sp.texture=c.fr[i];
  const k=A.h/sr[3];sp.anchor.set((sr[0]+sr[2]/2)/j.frameW,(sr[1]+sr[3]/2)/j.frameH);sp.scale.set(k);
  let px=A.x,py=A.y;if(cur.ph==='hold'){const w=Math.sin(now/45)*1.2;px+=w;sp.scale.set(k*(1+.012*Math.sin(now/130)))}/* the held windup trembles a little, like the rig */
  sp.position.set(px,py);box.visible=A.vis!==false}
 const pickClip=nm=>{if(!foe)return null;const m=MAP[foe];if(!m)return null;let v=m[nm];if(!v)for(const th in m)if(T(th)===nm){v=m[th];break}if(!v)return null;if(Array.isArray(v))v=v[Math.floor(Math.random()*v.length)];return foe+'_'+v};
 // ---- wrap the rig: same entry points the game already calls ----
 const R=window.RIG,o={init:R.init,setFoe:R.setFoe,wind:R.wind,impact:R.impact,clear:R.clear,off:R.off,brk:R.brk};
 R.init=host=>{o.init.call(R,host);try{if(!H)boot(host)}catch(e){console.warn('aia boot',e)}};
 R.setFoe=id=>{stop();foe=id||null;try{if(foe&&!off()){for(const nm in MAP[foe]||{}){const v=MAP[foe][nm];(Array.isArray(v)?v:[v]).forEach(x=>load(foe+'_'+x))}if(HURT[foe])load(foe+'_hurt')}}catch(e){}return o.setFoe.call(R,id)};
 R.wind=nm=>{const r=o.wind.call(R,nm);try{if(!off()&&H){const k=pickClip(nm);if(k&&begin(k,!!r))return true}}catch(e){stop()}return r};
 R.impact=(res,inc)=>{const r=o.impact.call(R,res,inc);try{if(cur&&!cur.hurt&&cur.ph!=='out'){const now=performance.now();
    if(res==='perfect'&&ready(foe+'_hurt')){const k=foe+'_hurt';cur={k,c:ready(k),ph:'rel',rig:false,t0:now,tp:now,hurt:1};lastHurt=now}
    else{cur.ph='rel';cur.tp=now}return true}}catch(e){stop()}return r};
 R.clear=()=>{stop();return o.clear.call(R)};R.off=()=>{stop();return o.off.call(R)};R.brk=()=>{stop();return o.brk.call(R)};
 // ---- captain Ultimate videos ----
 const ULT={scarlet:{flood:1},tempest:{},linda:{}},UJ={};
 const ua=navigator.userAgent||'',SAF=/^((?!chrome|android|crios|fxios).)*safari/i.test(ua),ALPHA=!SAF&&!!document.createElement('video').canPlayType('video/webm; codecs="vp9"');
 for(const id in ULT)fetch(CB+id+'_ult.json'+V).then(r=>r.ok?r.json():null).then(j=>{UJ[id]=j}).catch(()=>{});
 api.hasUlt=id=>!!ULT[id]&&!off()&&!!UJ[id];
 /* v87 perf (TUM: stutter on Ultimate): the cut-in video is created and buffered when the fight starts, not on the button press */
 const PRE={},mkV=(src,cls)=>{const v=document.createElement('video');v.className=cls;v.muted=true;v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';v.src=src;try{v.load()}catch(e){}return v};
 api.prep=ids=>{if(off())return;for(const id of ids||[]){if(!ULT[id])continue;const P0=PRE[id]||(PRE[id]={});if(!P0.v)P0.v=mkV(CB+id+'_ult.'+(ALPHA?'webm':'mp4')+V,'aiu-v');const j=UJ[id];if(!P0.fl&&ULT[id].flood&&ALPHA&&j&&j.floodOverlay)P0.fl=mkV(CB+j.floodOverlay+V,'aiu-flood')}};
 api.ult=(id,name)=>new Promise(done=>{let fin=false,v,fl;const j=UJ[id]||{};
  try{const d=document.createElement('div');d.className='aiult'+(ALPHA?'':' noalpha');
   d.innerHTML=`<div class="aiu-bg"></div><div class="aiu-name"><b>${name||''}</b><i>ULTIMATE!</i></div>`;
   const P0=PRE[id]||{};v=P0.v||mkV(CB+id+'_ult.'+(ALPHA?'webm':'mp4')+V,'aiu-v');P0.v=null;v.onended=v.onerror=null;try{v.currentTime=0}catch(e){}d.appendChild(v);
   if(ULT[id].flood&&ALPHA&&j.floodOverlay){fl=P0.fl||mkV(CB+j.floodOverlay+V,'aiu-flood');P0.fl=null;fl.classList.remove('on');try{fl.currentTime=0}catch(e){}d.appendChild(fl)}
   try{window.FX&&FX.pauseStage&&FX.pauseStage(true)}catch(e){}
   const end=()=>{if(fin)return;fin=true;try{window.FX&&FX.pauseStage&&FX.pauseStage(false)}catch(e){}d.classList.add('out');setTimeout(()=>{d.remove();/* keep the buffered videos for the next Ultimate */const Q=PRE[id]||(PRE[id]={});try{v.pause()}catch(e){}if(!Q.v)Q.v=v;if(fl){try{fl.pause()}catch(e){}if(!Q.fl)Q.fl=fl}done()},220)};
   d.addEventListener('pointerdown',end);document.body.appendChild(d);
   const safety=setTimeout(end,((j.duration||3.4)+2.5)*1000);v.onended=()=>{clearTimeout(safety);end()};v.onerror=()=>{clearTimeout(safety);end()};
   const p=v.play();if(p&&p.catch)p.catch(()=>{clearTimeout(safety);end()});
   if(fl){const st=Math.max(0,(j.floodOverlayStart||2)*1000);const go=()=>{if(fin)return;fl.classList.add('on');const q=fl.play();if(q&&q.catch)q.catch(()=>{})};
    const chk=()=>{if(fin)return;if(v.currentTime*1000>=st)go();else requestAnimationFrame(chk)};requestAnimationFrame(chk)}
   if(j.hitTime!=null){const hk=()=>{if(fin)return;if(v.currentTime>=j.hitTime){try{window.FX&&FX.flash&&FX.flash('#ffffff',.35);window.FX&&FX.shake&&FX.shake(14,260)}catch(e){}}else requestAnimationFrame(hk)};requestAnimationFrame(hk)}
  }catch(e){if(!fin){fin=true;done()}}});
 return api})();
