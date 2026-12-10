/* v87 (TUM fb): build stamp on the title screen. It is read back from the ?v= of the game.js tag the browser really loaded
   (tools/build.mjs bumps that stamp on every build), so the number on screen is the build being played.
   The title also asks the live index.html (no cache) for its stamp; if it is newer, a "new version, tap to reload" chip shows. */
const BUILD_V=(()=>{try{const t=document.querySelector('script[src*="js/game.js"]'),m=t&&t.getAttribute('src').match(/[?&]v=(\d{8}[a-z]*)/);return m?m[1]:''}catch(e){return''}})();
const verDate=v=>{const m=/^(\d{4})(\d\d)(\d\d)/.exec(v||'');if(!m)return'';const TH=['ม.ค.','ก.พ.','มี.ค.','เม.ย.','พ.ค.','มิ.ย.','ก.ค.','ส.ค.','ก.ย.','ต.ค.','พ.ย.','ธ.ค.'],EN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];const th=!window.LANG||LANG==='th';return `${+m[3]} ${(th?TH:EN)[+m[2]-1]} ${m[1]}`};
let verLive=null;
function verCheck(){if(verCheck.t||window.__auto||typeof fetch!=='function'||location.protocol==='file:')return;verCheck.t=1;
 fetch(location.pathname+'?nc='+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.text():'').then(h=>{const m=h.match(/js\/game\.js\?v=(\d{8}[a-z]*)/);
  if(m&&BUILD_V&&verNewer(m[1],BUILD_V)){verLive=m[1];const el=document.querySelector('.ttl-ver');if(el)el.outerHTML=verTag()}}).catch(()=>{})}
const verNewer=(a,b)=>a.slice(0,8)!==b.slice(0,8)?a.slice(0,8)>b.slice(0,8):(a.length-8)!==(b.length-8)?a.length>b.length:a>b;
function verTag(){setTimeout(verCheck,600);if(!BUILD_V)return'';
 return `<div class="ttl-ver"><b>v${BUILD_V}</b><small>${verDate(BUILD_V)}</small>${verLive?`<button class="ttl-vnew" data-a="verreload">${TX('มีเวอร์ชันใหม่')} v${verLive} · ${TX('แตะเพื่อโหลด')}</button>`:''}</div>`}
