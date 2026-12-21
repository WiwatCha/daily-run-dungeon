/* Optional Ignis camera. The first queued exFrame schedules this wrapper on its next tick.
   Only the original loop advances exploration. Never persist a camera in a save or tab. */
if(EX_Q.get('fold')==='1' && typeof document!=='undefined'){
 const frame2D=exFrame,version=document.currentScript?.src.split('?')[1]||'';
 let view=null,loading=null,mount=null,failed=false;
 const active=()=>S.screen==='cmap'&&S.run?.ex&&PLANETS[S.run.pi]?.id==='ignis'&&document.getElementById('exv');
 const busy=()=>!!(EXBUSY||JF||S.paused||document.hidden||document.querySelector('.exd,#jrfly,#hoardfr'));
 function load(){
  const css=document.createElement('link');
  css.rel='stylesheet';css.href='css/ignis-fold.css?'+version;
  const style=new Promise((resolve,reject)=>{css.onload=resolve;css.onerror=reject});
  document.head.append(css);
  const img=new Image();img.src=EXW.ignis.img;
  return Promise.all([import('./ignis-fold.js?'+version),img.decode(),style]).then(([mod])=>
   mod.createFold(img,EXW.ignis,exWallOpen,exPhoneUI,busy));
 }
 function disable(e){
  failed=true;view?.dispose();view=null;
  console.warn('[Ignis] Restored 2D',e);
 }
 exFrame=function(now){
  // Remap mouse steering for one tick. Keep pointer coordinates intact for taps and release.
  const mouse=view?.folded&&EXP&&!EXP.stick?EXP:null;
  const pos=mouse&&[mouse.cx,mouse.cy];
  if(mouse)try{view.steer(mouse,EXST)}catch(e){disable(e)}
  try{frame2D(now)}finally{if(mouse)[mouse.cx,mouse.cy]=pos}
  if(failed)return;
  const root=active();
  if(!root){if(view){view.dispose();view=null;loading=null;mount=null}return}
  if(!loading)loading=load().then(scene=>{view=scene}).catch(disable);
  if(!view)return;
  try{
   if(mount!==root){mount=root;view.mount(root)}
   view.tick(now,S.run.ex,EXST);
  }catch(e){disable(e)}
 };
 addEventListener('keydown',e=>{
  if(e.key!=='Shift'||e.repeat||e.ctrlKey||e.metaKey||e.altKey||!active()||busy()||
    e.target?.closest?.('input,textarea,select,[contenteditable]'))return;
  view?.toggle();
 });
}
