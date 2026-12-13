
// ----- Star Hoard fights inside the main game (switch ?hoard=1, ?hoard=0 turns it off) -----
// The real fight runs in proto/star-hoard/ (iframe, main=1). Story, map, rewards and menus stay in the main game.
// The fight reports back with postMessage {t:'hoard-end',win,hp}: hp is pips out of 7, mapped to the run's HP.
const HOARD=(()=>{try{if(typeof location==='undefined'||window.__auto)return false;const q=new URLSearchParams(location.search).get('hoard');if(q==='1')sessionStorage.setItem('hoard','1');if(q==='0')sessionStorage.removeItem('hoard');return sessionStorage.getItem('hoard')==='1'}catch(e){return false}})();
const HPIPS=7;
function hoardImg(F){const a=foeArt(F.foe),s=a&&a[1];if(typeof s==='string'&&/^art\/.+\.webp$/.test(s))return s;const f=F.foe.face||(F.opt&&F.opt.face);return f?`art/heroes/${f}_full.webp`:'art/foes/hornet.webp'}
function hoardFight(){const F=S.f,p=F.p,run=S.run||{},key=musKind(),BMX=window.BEATMAP||{},mus=BMX[key]?key:F.type==='boss'?'ignis_boss':'ignis_battle';
 const q=new URLSearchParams({embed:'1',main:'1',type:F.type,pi:String(run.pi||0),fl:String(run.room||0),img:hoardImg(F),nm:F.foe.name||'',mus,php:String(Math.max(1,Math.min(HPIPS,Math.round(HPIPS*p.hp/(p.max||1)))))});
 try{MUS.stop(true)}catch(e){}S.screen='fight';window.__hoard=1;render();
 const fr=document.createElement('iframe');fr.id='hoardfr';fr.src='proto/star-hoard/?'+q;fr.allow='autoplay; fullscreen';fr.setAttribute('style','position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000;background:#03060d');document.body.appendChild(fr);
 const on=ev=>{const d=ev.data;if(!d||d.t!=='hoard-end'||ev.source!==fr.contentWindow)return;removeEventListener('message',on);fr.remove();window.__hoard=0;if(S.f!==F)return;
  if(d.win){const ps=Math.max(1,Math.min(HPIPS,d.hp|0));p.hp=Math.max(1,Math.min(p.max,Math.round(p.max*ps/HPIPS)));for(const x of(F.foes||[F.foe]))x.hp=0;F.foe.hp=0}else p.hp=0;
  render();check()};
 addEventListener('message',on)}
