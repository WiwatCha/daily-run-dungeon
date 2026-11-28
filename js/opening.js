// Anime opening "Die Again" (90s TV size): plays on the title screen after 25s idle, or from the ▶ OPENING button.
// Tap / key skips. If the browser blocks sound, the first tap turns sound on instead.
(function(){
const SRC='opening/opening.mp4',IDLE=25000;
let ov=null,vid=null,last=Date.now();
const onTitle=()=>{try{return window.__S&&window.__S().screen==='title'}catch(e){return false}};
const hold=on=>{try{window.__audioHold&&window.__audioHold(on)}catch(e){}};
function close(){if(!ov)return;try{vid.pause()}catch(e){}ov.remove();ov=vid=null;hold(false);last=Date.now()}
function play(){if(ov)return;hold(true);
 ov=document.createElement('div');ov.id='opov';
 ov.innerHTML='<video playsinline preload="auto"></video><button class="op-skip">SKIP ▶▶</button><div class="op-snd">🔊 TAP FOR SOUND</div>';
 document.body.appendChild(ov);vid=ov.querySelector('video');vid.src=SRC;
 vid.onended=close;vid.onerror=close;
 ov.querySelector('.op-skip').onclick=e=>{e.stopPropagation();close()};
 ov.addEventListener('click',()=>{if(vid&&vid.muted){vid.muted=false;ov.classList.remove('muted')}else close()});
 vid.play().catch(()=>{if(!vid)return;vid.muted=true;ov.classList.add('muted');vid.play().catch(close)});
}
window.__opening=play;
document.addEventListener('keydown',e=>{if(ov){e.preventDefault();e.stopPropagation();close()}},true);
['pointerdown','keydown','touchstart','wheel'].forEach(ev=>document.addEventListener(ev,()=>{last=Date.now()},{capture:true,passive:true}));
setInterval(()=>{
 if(!onTitle()){last=Math.max(last,Date.now()-IDLE+3000);return}
 const box=document.querySelector('#app .ttl-box');
 if(box&&!box.querySelector('.ttl-op')){const b=document.createElement('button');b.className='ttl-op';b.textContent='▶ OPENING';b.onclick=e=>{e.stopPropagation();play()};box.appendChild(b)}
 if(!ov&&!document.hidden&&Date.now()-last>IDLE)play();
},1000);
const st=document.createElement('style');st.textContent=`
#opov{position:fixed;inset:0;z-index:99999;background:#000;display:flex;align-items:center;justify-content:center;cursor:pointer}
#opov video{width:100%;height:100%;object-fit:contain;background:#000}
#opov .op-skip{position:absolute;right:16px;bottom:16px;font:700 14px/1 sans-serif;letter-spacing:.1em;color:#fff;background:#000a;border:1px solid #fff6;border-radius:4px;padding:10px 14px;cursor:pointer}
#opov .op-snd{display:none;position:absolute;left:50%;top:16px;transform:translateX(-50%);font:700 14px/1 sans-serif;color:#000;background:#fff;padding:8px 14px;border-radius:4px}
#opov.muted .op-snd{display:block}
.ttl-op{position:absolute;left:2.5%;bottom:3%;z-index:3;padding:.55em 1.1em;background:rgba(6,18,30,.72);border:1px solid #ff6b8a;color:#ffd6de;font:600 15px/1 'Chakra Petch',system-ui,sans-serif;letter-spacing:.06em;border-radius:6px;cursor:pointer}
.ttl-op:hover{background:#ff1f3d;color:#fff}`;
document.head.appendChild(st);
})();
