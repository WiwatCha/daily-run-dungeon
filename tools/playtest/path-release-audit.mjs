// Path-release audit (TUM 15 Dec: "the game freezes mid-fight").
// Cause found: a star following a drawn path could sit exactly on a path point -> 0/0 = NaN speed -> NaN position ->
// the comet tail's createLinearGradient threw inside draw(), and the fight loop stopped for good (picture frozen, music on).
// This audit, for each fight below, releases stars along 200 random drawn paths (some with points that make a star land
// exactly on a point, some with repeated points) at mixed frame rates, steps upd()+draw() itself, and FAILS (exit 1) on:
//   any thrown error, any shot with a non-finite position/speed, any page error.
// It then makes one draw() throw on purpose and FAILS if the real game loop does not keep drawing afterwards.
//
//   node tools/playtest/path-release-audit.mjs              # hornet fight + Tempest boss + Scarlet in 3 phases, 200 releases each
//   node tools/playtest/path-release-audit.mjs --n 500
//   node tools/playtest/path-release-audit.mjs --fight 2     # one fight (0 hornet, 1 Tempest, 2 Scarlet 3 phases): run them side by side on a slow machine
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),A=process.argv.slice(2),arg=(k,d)=>{const i=A.indexOf(k);return i<0?d:A[i+1]};
const N=+arg('--n',200);
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u.endsWith('/')?u+'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
 s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${srv.address().port}/proto/star-hoard/?test=1&embed=1&main=1&les=3&wide=1&pmax=8&php=8`;
const FIGHTS=[['hornet fight','&type=fight&pi=0&fl=2&img=art/foes/hornet.webp&nm=HORNET&bg=fire'],['Tempest boss (storms)','&type=boss&pi=1&img=art/heroes/tempest_full.webp&nm=TEMPEST&cpt=scarlet~Scarlet&bg=wind'],['Scarlet 3 phases','&type=boss&pi=0&sc3=1&img=art/heroes/scarlet_full.webp&nm=SCARLET&bg=fire']].filter((f,i)=>arg('--fight',null)==null||+arg('--fight')===i);// --fight 0|1|2 = one fight only
const browser=await pw.chromium.launch({headless:true,args:['--mute-audio']});let bad=0;
for(const [nm,q] of FIGHTS){const page=await browser.newPage({viewport:{width:1366,height:768}}),errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.goto(BASE+q);await page.waitForFunction(()=>window.__hoardT,null,{timeout:15000});await page.click('#go').catch(()=>{});await page.waitForTimeout(1500);
 const r=await page.evaluate(N=>{const H=window.__hoardT,out={rel:0,thrown:[],nan:0};let seed=7;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647;
  const DTS=[1/144,1/120,1/60,1/45,1/30,.05];
  for(let k=0;k<N;k++){const P=H.P,E=H.E;E.hp=E.max;P.hp=Math.max(P.hp,3);P.inv=9;H.run=true;H.stars.length=0;const ns=3+Math.floor(rnd()*16);for(let i=0;i<ns;i++)H.stars.push({v:rnd()<.3?2:1,a:i*.7});
   const pts=[];let x=Math.round(P.x),y=Math.round(P.y),step=[17,16,18,12,25][k%5];const n=6+Math.floor(rnd()*30);
   for(let i=0;i<n;i++){const a=-Math.PI/2+(rnd()-.5)*2.4;x=Math.round(x+Math.cos(a)*step);y=Math.round(y+Math.sin(a)*step);pts.push([x,y]);if(k%3===0&&rnd()<.2)pts.push([x,y])}
   try{H.release(pts,Math.floor(rnd()*4));out.rel++;const dt=DTS[k%DTS.length];for(let f=0;f<Math.ceil(2.2/dt)&&H.shots.length;f++){H.upd(dt);H.draw();if(H.shots.some(s=>!(isFinite(s.x)&&isFinite(s.y)&&isFinite(s.vx)&&isFinite(s.vy)))){out.nan++;break}}}
   catch(e){out.thrown.push(e.message);if(out.thrown.length>3)break}H.shots.length=0}
  H.run=false;return out},N);
 // the real loop must survive a draw error: make one gradient call throw, then count frames drawn after it
 const alive=await page.evaluate(()=>new Promise(res=>{const C=CanvasRenderingContext2D.prototype,f0=C.fillRect,lg=C.createLinearGradient;let n=0,armed=1;C.fillRect=function(){n++;return f0.apply(this,arguments)};
  C.createLinearGradient=function(){if(armed){armed=0;throw new Error('audit: forced draw error')}return lg.apply(this,arguments)};
  setTimeout(()=>{const a=n;setTimeout(()=>{C.fillRect=f0;C.createLinearGradient=lg;res({before:a,after:n-a,errs:(window.__hoardErr||[]).length})},700)},300)}));
 const ok=r.thrown.length===0&&r.nan===0&&errs.length===0&&alive.after>5;if(!ok)bad++;
 console.log(`${ok?'PASS':'FAIL'}  ${nm}: ${r.rel}/${N} path releases, thrown ${r.thrown.length}${r.thrown.length?' ('+r.thrown[0]+')':''}, NaN shots ${r.nan}, page errors ${errs.length}${errs.length?' ('+errs[0]+')':''}, loop after forced error: ${alive.after} fills in 0.7 s`);
 await page.close()}
await browser.close();srv.close();process.exit(bad?1:0);
