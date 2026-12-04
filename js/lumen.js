// v51 #12 Lumen pulse: the battle screen breathes with the real music beat (librosa BEATMAP in js/beats.js).
// One body attribute flip per beat drives the CSS (card shine, screen aura); FX.beat() drives the Pixi floor grid, foe glow, Echo Trail and LINK stars.
window.LUMEN=(function(){
 const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches),RC={atk:'#ff5a6e',def:'#3db9ff',sup:'#4fe08f'};
 let lastI=-1,lastK=null,flip=0,ch=0,aura=null;const B=document.body;
 function idx(Bt,e){let lo=0,hi=Bt.length-1;if(e<Bt[0])return -1;while(lo<hi){const m=(lo+hi+1)>>1;if(Bt[m]<=e)lo=m;else hi=m-1}return lo}
 function fire(strong){if(window.LITE){if(window.FX&&FX.beat)FX.beat(strong?1:.6);return}flip^=1;B.dataset.beat=flip?'a':'b';B.classList.toggle('bstr',!!strong);if(window.FX&&FX.beat)FX.beat(strong?1:.6)}
 function off(){if(B.dataset.beat){delete B.dataset.beat;B.classList.remove('bstr')}lastI=-1}
 /* v58e battery: per-frame only during a fight; elsewhere a cheap 0.4s check (was an endless 60fps loop on every screen) */
 function tick(){const on=typeof S!=='undefined'&&S.screen==='fight'&&!S.paused&&typeof MUS!=='undefined'&&MUS.pos;if(on&&!document.hidden)requestAnimationFrame(tick);else setTimeout(tick,400);if(document.hidden||RM)return;
  if(!aura&&on){aura=document.createElement('div');aura.className='lbeat';B.appendChild(aura)}
  // LINK chain broke -> constellation fades
  const c=on&&S.f&&S.f.chain||0;if(c<ch&&window.FX&&FX.lstar)FX.lstar(0);ch=c;
  const pos=on&&MUS.pos(),bm=pos&&window.BEATMAP&&BEATMAP[pos.k];if(!bm||!bm.b||bm.b.length<8)return off();
  const i=idx(bm.b,pos.e);if(i<0)return;if(pos.k!==lastK||i!==lastI){lastK=pos.k;lastI=i;if(pos.e-bm.b[i]<90)fire(bm.a&&bm.a[i])}}
 if(B)requestAnimationFrame(tick);
 return{fly(c,r,o){try{if(!window.FX||!FX.lumenCard||!r)return;const F=typeof S!=='undefined'&&S.f,link=!!(o&&o.link);if(c.role!=='atk'&&!link)return;
  FX.lumenCard(r.left+r.width/2,r.top+r.height/2,RC[c.role]||'#ffd166',link,link&&F?F.chain||0:0);if(link&&F)ch=F.chain||0}catch(e){}}}})();
