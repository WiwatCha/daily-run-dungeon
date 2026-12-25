/* v88 perf: art + audio served from a local cache (TUM: reward cards showed up 0.5-1 s late after VICTORY).
 GitHub Pages lets the browser keep a file for 10 minutes only; after that every picture is asked for again before it shows.
 Here a picture or sound that was loaded once is answered from Cache Storage at once, and refreshed in the background when the
 copy is older than 10 minutes, so a changed file still arrives (on the next view). Range requests (video) and other origins
 pass through untouched. Turn off for one tab with ?sw=0. */
const CACHE='lumen-media-v2'/* v2 (19 Dec): drops every old cached copy once, e.g. round-1 Tempest strips kept since 15 Dec */,FRESH=10*60*1000;
/* Trial links (raw.githack.com/<user>/<repo>/<commit>/...) only, never the real site: githack sends every picture on to raw.githubusercontent.com, which
 slows down or refuses a player who asks for many files, and the answer comes from another site, so the code below never kept it (25 Dec: the sword duel
 did not open). Here it is kept (a commit never changes), and a picture that is refused or slower than 2.5 s is taken from the real site instead. */
const TRY=/\.githack\.com$/.test(self.location.hostname),LIVE='https://wiwatcha.github.io/daily-run-dungeon/';
async function tryLink(r,u){const c=await caches.open(CACHE),key=u.origin+u.pathname,hit=await c.match(key);if(hit)return hit;
 const ok=p=>p.then(x=>{if(!x.ok)throw Error(x.status);return x}),get=x=>ok(fetch(x,{mode:'cors',credentials:'omit'}));
 const own=get(key),live=()=>get(LIVE+u.pathname.split('/').slice(4).join('/')+'?v='+u.pathname.split('/')[3].slice(0,8));
 const keep=async x=>{const b=await x.blob(),h={'content-type':x.headers.get('content-type')||''};return new Response(b,{status:200,headers:h})};
 const mine=own.then(keep).then(x=>{c.put(key,x.clone()).catch(()=>{});return x});mine.catch(()=>{});
 let t;const slow=new Promise((_,no)=>{t=setTimeout(no,2500)});
 try{return await Promise.race([mine,slow])}catch(x){try{return await Promise.any([mine,live().then(keep)])}catch(y){return Response.error()}}finally{clearTimeout(t)}}
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE&&k.startsWith('lumen-media-'))await caches.delete(k);await self.clients.claim()})()));
const media=u=>/\/(art|audio)\//.test(u.pathname)&&/\.(webp|png|jpe?g|mp3|json)$/i.test(u.pathname);
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;let u;try{u=new URL(r.url)}catch(x){return}
 if(u.origin!==self.location.origin||!media(u))return;
 if(TRY){e.respondWith(tryLink(r,u));return}
 e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r);
  const net=()=>fetch(r).then(res=>{if(res&&res.status===200&&res.type==='basic'){const cp=res.clone(),h=new Headers(cp.headers);h.set('x-sw-at',String(Date.now()));cp.blob().then(b=>c.put(r,new Response(b,{status:200,statusText:'OK',headers:h}))).catch(()=>{})}return res});
  if(hit){const at=+hit.headers.get('x-sw-at')||0;if(Date.now()-at>FRESH)e.waitUntil(net().catch(()=>{}));return hit}
  try{return await net()}catch(x){return hit||Response.error()}})())});
