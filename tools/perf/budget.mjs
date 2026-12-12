// Performance budget (plan step 1, TUM 12 Dec: "phone gets hot and stutters; make sure it never comes back").
// Plays a real fight headless on a phone-sized page with the CPU slowed down (default 4x, close to a mid-range phone),
// taps a playable card now and then, keeps both sides alive, and records for --secs seconds:
//   frame times (p50 / p95 / long frames > 50 ms) from the in-game meter (?perf=1, js/src/39m-perf-meter.js),
//   running CSS / Web animations, DOM nodes, and Chrome's own counters per second (style recalcs, layouts, script and task time).
// Prints a table and exits 1 when a number is over BUDGET (only with --enforce, so the first runs just record the baseline).
//
//   node tools/perf/budget.mjs                         # iphone + pc, 30 s each, 4x CPU slowdown
//   node tools/perf/budget.mjs --sizes iphone --secs 60 --cpu 6 --enforce --json tools/perf/out/base.json
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
import {toFight} from '../layout/scenes.mjs';
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),A=process.argv.slice(2),arg=(k,d)=>{const i=A.indexOf(k);return i<0?d:A[i+1]};
const UA={iphone:'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.0 Mobile/15E148 Safari/604.1',android:'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Mobile Safari/537.36'};
// phones get a phone user agent so the game picks the same graphics tier as on a real phone ('lite')
const SIZES={pc:{w:1366,h:768},iphone:{w:390,h:844,m:1,dpr:3,ua:UA.iphone},android:{w:412,h:915,m:1,dpr:2.625,ua:UA.android}};
const sizes=arg('--sizes','iphone,pc').split(','),secs=+arg('--secs',30),cpu=+arg('--cpu',4),hud=arg('--hud','3'),enforce=A.includes('--enforce'),json=arg('--json',''),strip=arg('--strip','');
// --strip anim|filter|pixi|all: experiment switch, turns one cost off to see how much of the frame it takes (diagnosis only)
const STRIP={anim:'*,*::before,*::after{animation:none!important;transition:none!important}',filter:'*,*::before,*::after{filter:none!important;backdrop-filter:none!important;box-shadow:none!important;text-shadow:none!important}',pixi:'canvas{display:none!important}'};
// first budget; tighten after the baseline is known (plan doc: p95 <= 16.7 ms, <= 2 long frames / 30 s, <= 12 animations, <= 600 nodes)
const BUDGET={p95:16.7,longPer30s:2,anims:12,nodes:600};
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.webm':'video/webm','.mp3':'audio/mpeg','.ogg':'audio/ogg','.json':'application/json'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);
 if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL_=`http://127.0.0.1:${srv.address().port}/index.html?hud=${hud}&perf=1`;
const browser=await pw.chromium.launch({headless:true,args:['--mute-audio','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']});
const rows=[];let over=0;
for(const sk of sizes){const S_=SIZES[sk];if(!S_){console.log('unknown size '+sk);continue}
 const ctx=await browser.newContext({viewport:{width:S_.w,height:S_.h},deviceScaleFactor:S_.dpr||1,isMobile:!!S_.m,hasTouch:!!S_.m,locale:'th-TH',...(S_.ua?{userAgent:S_.ua}:{})}),page=await ctx.newPage(),errs=[];
 page.on('pageerror',e=>errs.push(e.message));
 try{await toFight(page,URL_);await page.waitForTimeout(1500);
  for(const k of (strip==='all'?Object.keys(STRIP):strip?strip.split(','):[]))await page.addStyleTag({content:STRIP[k]});
  const cdp=await ctx.newCDPSession(page);await cdp.send('Performance.enable');await cdp.send('Emulation.setCPUThrottlingRate',{rate:cpu});
  const met=async()=>Object.fromEntries((await cdp.send('Performance.getMetrics')).metrics.map(m=>[m.name,m.value]));
  // reset the meter, then play
  await page.evaluate(()=>{const p=window.__perf;p.dts=[];p.long=0;p.frames=0;p.last=0;window.__keep=setInterval(()=>{const F=window.__S().f;if(F&&F.p){F.p.hp=F.p.max;(F.foes||[F.foe]).forEach(f=>f.hp=Math.max(f.hp,f.max*.6))}},400)});
  const m0=await met(),t0=Date.now(),samp={anims:[],nodes:[]},all=[];
  while(Date.now()-t0<secs*1000){await page.waitForTimeout(700);
   const r=await page.evaluate(()=>{const p=window.__perf,out={anims:p.anims,nodes:p.nodes,dts:p.dts.splice(0)};
    for(const a of ['tutnext','lesnext','tutok','tclose','snext'])document.querySelectorAll(`[data-a="${a}"]`).forEach(b=>b.click());
    const c=[...document.querySelectorAll('[data-a="play"]')].find(b=>!b.disabled&&!b.classList.contains('dis')&&!b.classList.contains('no'));if(c&&Math.random()<.6)window.__act('play',{...c.dataset});return out});
   samp.anims.push(r.anims);samp.nodes.push(r.nodes);all.push(...r.dts)}
  const m1=await met(),el=(Date.now()-t0)/1000,d=k=>(m1[k]||0)-(m0[k]||0);
  const s=[...all].sort((a,b)=>a-b),q=p=>s.length?s[Math.min(s.length-1,Math.floor(s.length*p))]:0,longN=all.filter(x=>x>50).length,max=a=>a.length?Math.max(...a):0;
  const row={size:sk+(strip?' -'+strip:''),cpu,secs:Math.round(el),frames:all.length,fps:Math.round(all.length/el),p50:+q(.5).toFixed(1),p95:+q(.95).toFixed(1),long:longN,longPer30s:+(longN*30/el).toFixed(1),
   anims:max(samp.anims),nodes:max(samp.nodes),recalcPerS:+(d('RecalcStyleCount')/el).toFixed(1),layoutPerS:+(d('LayoutCount')/el).toFixed(1),
   scriptMsPerS:Math.round(d('ScriptDuration')*1000/el),taskMsPerS:Math.round(d('TaskDuration')*1000/el),styleMsPerS:Math.round(d('RecalcStyleDuration')*1000/el),layoutMsPerS:Math.round(d('LayoutDuration')*1000/el),errors:errs.length,gfx:await page.evaluate(()=>window.LOW?'low':window.LITE?'lite':'high')};
  const bad=Object.entries(BUDGET).filter(([k,v])=>row[k]>v).map(([k])=>k);row.over=bad;if(bad.length)over++;rows.push(row);
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:1})}
 catch(e){over++;console.log(`FAIL ${sk}: ${e.message}`)}
 await ctx.close()}
await browser.close();srv.close();
console.log(`\nPerformance budget · CPU slowdown ${cpu}x · hud=${hud}${strip?' · strip '+strip:''}\n`);
console.table(rows.map(r=>({size:r.size,gfx:r.gfx,fps:r.fps,'p50 ms':r.p50,'p95 ms':r.p95,'long/30s':r.longPer30s,anims:r.anims,nodes:r.nodes,'style ms/s':r.styleMsPerS,'layout ms/s':r.layoutMsPerS,'script ms/s':r.scriptMsPerS,'task ms/s':r.taskMsPerS,over:r.over.join(' ')||'-'})));
console.log('budget:',JSON.stringify(BUDGET));
if(json){fs.mkdirSync(path.dirname(path.resolve(json)),{recursive:true});fs.writeFileSync(json,JSON.stringify({at:new Date().toISOString(),cpu,hud,budget:BUDGET,rows},null,1))}
if(enforce&&over){console.log(`\n${over} size(s) over budget`);process.exit(1)}
