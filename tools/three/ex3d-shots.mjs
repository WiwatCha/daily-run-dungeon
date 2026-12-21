// 3D HD-2D explore trial (?ex3d=1): screenshots at a few map spots + rough frame rate, 2D vs 3D.
//   node tools/three/ex3d-shots.mjs [--only pc,iphone] [--fps] [--spots start,mid,fort]
// Writes tools/three/out/ex3d-<size>-<spot>-<2d|3d>.jpg. Headless Chrome = software WebGL, so fps is only a 2D-vs-3D comparison.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
import {toExplore} from '../layout/scenes.mjs';
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');const OUT=path.join(ROOT,'tools/three/out');fs.mkdirSync(OUT,{recursive:true});
const A=process.argv.slice(2),arg=k=>{const i=A.indexOf(k);return i<0?null:A[i+1]};const FPS=A.includes('--fps');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.mp4':'video/mp4'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return}
 s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(fs.readFileSync(f))});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${srv.address().port}/index.html`;
const browser=await pw.chromium.launch({headless:true,args:['--mute-audio','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const SIZES=[{k:'pc',w:1920,h:1080,dpr:1},{k:'iphone',w:390,h:844,mobile:true,dpr:3},{k:'android',w:360,h:800,mobile:true,dpr:3},{k:'land',w:844,h:390,mobile:true,dpr:2}];
const SPOTS={crew:'crew',start:[540,1700],mid:[380,1150],fort:[700,540],rift:[260,900],lava:[170,1550],rocks:[413,1110],rest:'rest',ruin:[922,400]};
const only=(arg('--only')||'pc,iphone').split(','),spots=(arg('--spots')||'start,mid,fort').split(','),modes=(arg('--modes')||'3d,2d').split(',');
for(const S of SIZES.filter(s=>only.includes(s.k)))for(const m of modes){
 const ctx=await browser.newContext({viewport:{width:S.w,height:S.h},deviceScaleFactor:S.dpr,isMobile:!!S.mobile,hasTouch:!!S.mobile});const page=await ctx.newPage();
 page.on('pageerror',e=>console.log('ERR',S.k,m,e.message));page.on('console',c=>{if(/ex3d|tfx|error/i.test(c.text()))console.log('LOG',c.text())});
 await toExplore(page,BASE+(m==='3d'?'?ex3d=1&three=1':'?ex3d=0')+(arg('--q')?'&'+arg('--q'):''));
 if(m==='3d')await page.waitForFunction(()=>!document.querySelector('.ex3-boot')&&document.querySelector('.ex3-cv'),null,{timeout:60000}).catch(()=>console.log('3d not ready',S.k));
 for(const sp of spots){await page.evaluate(p=>{const x=window.__S().run.ex;if(typeof p==='string'){const o=x.o.find(o=>o.t===p);p=[o.x,o.y+170]}else{const k=x.ms||1;p=[p[0]*k,p[1]*k]/* SPOTS are in painting px; the map may be scaled (22 Dec) */}x.p=[p[0],p[1]];x.gr=999;if(p[1]<1250*(x.ms||1))x.o.forEach(o=>{if(o.seal)o.done=1});x.o.forEach(o=>{if(['fight','elite','gate'].includes(o.t)&&Math.hypot(o.x-p[0],o.y-p[1])<300){o.x=o.x<540?o.x-260:o.x+260;o.hx=o.x;o.hy=o.y}});/* reveal fog around */},SPOTS[sp]);if(arg('--key')){await page.waitForTimeout(800);for(const k of arg('--key').split('+'))await page.keyboard.down(k);await page.waitForTimeout(+(arg('--hold')||350));for(const k of arg('--key').split('+'))await page.keyboard.up(k)}await page.waitForTimeout(2500);for(const w of (arg('--wipe')||'').split(',').filter(Boolean)){await page.evaluate(w=>{const r=document.querySelector('.ex3 input[type=range]');if(r){r.value=w;r.dispatchEvent(new Event('input'))}},w);await page.waitForTimeout(400);await page.screenshot({path:path.join(OUT,`ex3d-${S.k}-${sp}-w${w}.jpg`),type:'jpeg',quality:85})}
  await page.screenshot({path:path.join(OUT,`ex3d-${S.k}-${sp}-${m}${arg('--key')?'-'+arg('--key'):''}${arg('--tag')?'-'+arg('--tag'):''}.jpg`),type:'jpeg',quality:82});console.log('shot',S.k,sp,m)}
 if(FPS){const f=await page.evaluate(()=>new Promise(r=>{let n=0;const t0=performance.now();const k=()=>{n++;if(performance.now()-t0<4000)requestAnimationFrame(k);else r(n/((performance.now()-t0)/1000))};requestAnimationFrame(k)}));console.log('FPS',S.k,m,f.toFixed(1))}
 await ctx.close()}
await browser.close();srv.close();
