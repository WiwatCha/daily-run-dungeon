/* v88 perf: art + audio served from a local cache (TUM: reward cards showed up 0.5-1 s late after VICTORY).
 GitHub Pages lets the browser keep a file for 10 minutes only; after that every picture is asked for again before it shows.
 Here a picture or sound that was loaded once is answered from Cache Storage at once, and refreshed in the background when the
 copy is older than 10 minutes, so a changed file still arrives (on the next view). Range requests (video) and other origins
 pass through untouched. Turn off for one tab with ?sw=0. */
const CACHE='lumen-media-v2'/* v2 (19 Dec): drops every old cached copy once, e.g. round-1 Tempest strips kept since 15 Dec */,FRESH=10*60*1000;
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==CACHE&&k.startsWith('lumen-media-'))await caches.delete(k);await self.clients.claim()})()));
const media=u=>/\/(art|audio)\//.test(u.pathname)&&/\.(webp|png|jpe?g|mp3|json)$/i.test(u.pathname);
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||r.headers.has('range'))return;let u;try{u=new URL(r.url)}catch(x){return}
 if(u.origin!==self.location.origin||!media(u))return;
 e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(r);
  const net=()=>fetch(r).then(res=>{if(res&&res.status===200&&res.type==='basic'){const cp=res.clone(),h=new Headers(cp.headers);h.set('x-sw-at',String(Date.now()));cp.blob().then(b=>c.put(r,new Response(b,{status:200,statusText:'OK',headers:h}))).catch(()=>{})}return res});
  if(hit){const at=+hit.headers.get('x-sw-at')||0;if(Date.now()-at>FRESH)e.waitUntil(net().catch(()=>{}));return hit}
  try{return await net()}catch(x){return hit||Response.error()}})())});
