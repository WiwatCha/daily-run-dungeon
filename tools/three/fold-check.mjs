// Run from repository root with Playwright installed. Screenshots are local/CI artifacts only.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {createRequire} from 'node:module';
import {toExplore} from '../layout/scenes.mjs';
const src=fs.readFileSync('js/ignis-fold.js','utf8');
const {camera,monitor}=await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'));
const sizes=[[1920,1080],[390,844],[360,640],[844,390]];
for(const [w,h] of sizes){
 const ph=w<h,s=ph?.62:w*.58/1080;
 for(let i=0;i<=60;i++){
  const cam=camera(w,h,s,17,83,[540,1200],120,i/60,ph?140:0,ph?h-120:h);
  const [a,b]=cam.project(610,1030,120);
  if(!i){assert.equal(a,610*s-17);assert.ok(Math.abs(b-(1030*s-83))<1e-6)}
  const [x,y]=cam.unproject(a,b);
  assert.ok(Math.abs(x-610)+Math.abs(y-1030)<1e-6);
 }
}
for(const [w,h,top,bottom] of [[1106,1080,0,1080],[390,844,155,724],[360,640,155,520],[414,390,0,390]]){
 for(const x of [40,90,540,990,1040])for(const z of [60,340,430,1260,1830,1895]){
  const c=camera(w,h,1,0,0,[x,z],85,1,top,bottom);
  const [a,b,k]=c.project(x,z,85);
  const r=95*k*.77;
  assert(a>=r&&a+r<w&&b-top>r&&b+r<bottom);
 }
}
const sample=monitor();
for(let i=0;i<600;i++)assert(!sample(1000/30));
sample(0);
for(let i=0;i<40;i++)assert.equal(sample(50),false);
for(let i=0;i<150;i++)assert.equal(sample(20),false);
for(let i=0;i<59;i++)assert.equal(sample(50),false);
assert.equal(sample(50),true);assert.equal(sample(0),false);
console.log('Projection, mouse round trip and sustained FPS guard passed');
if(process.argv.includes('--math'))process.exit();
const {chromium}=createRequire(import.meta.url)('playwright');
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.json':'application/json'};
const srv=http.createServer((req,res)=>{
 const f=path.resolve('.'+decodeURIComponent(req.url.split('?')[0]));
 if(!f.startsWith(process.cwd()+path.sep)||!fs.statSync(f,{throwIfNoEntry:false})?.isFile()){
  res.writeHead(404);return res.end();
 }
 res.setHeader('Content-Type',mime[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res);
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const url='http://127.0.0.1:'+srv.address().port+'/index.html',out='tools/three/out';
fs.mkdirSync(out,{recursive:true});
const browser=await chromium.launch({channel:process.env.CI?'chrome':undefined,args:['--enable-unsafe-swiftshader','--mute-audio']});
try{
 for(const [index,[width,height]] of [[390,844],...sizes].entries()){
  const mobile=width<1000,tag=width+'x'+height;
  // A patrol can start a real encounter during sampling. Retry from a new run
  // only when exploration ended, never on a renderer, movement or HUD failure.
  for(let attempt=1;attempt<=3;attempt++){
  const ctx=await browser.newContext({viewport:{width,height},isMobile:mobile,hasTouch:mobile,locale:'th-TH'});
  const page=await ctx.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('console',m=>{if(/Ignis|GL_INVALID|shader error/i.test(m.text()))console.log(m.text().slice(0,500))});
  const files=[];
  page.on('request',r=>{if(r.url().includes('ignis-fold'))files.push(r.url())});
  const enabled=index>0;
  try{
   await toExplore(page,url+(enabled?'?fold=1':''));
   await page.waitForSelector('#exme');
   if(!enabled){
    await page.keyboard.press('Shift');await page.waitForTimeout(700);
    assert.equal(await page.locator('.ig-toggle,.ig-scene').count(),0);assert.deepEqual(files,[]);
    await page.screenshot({path:out+'/fold-off.png'});break;
   }
   await page.waitForSelector('.ig-toggle',{timeout:10000});
   await page.waitForTimeout(380);
   await page.screenshot({path:out+'/'+tag+'-2d.png'});
   const toggle=()=>mobile?page.tap('.ig-toggle',{timeout:3500}):page.keyboard.press('Shift');
   await page.evaluate(()=>{
    window.foldStart=performance.now();window.foldFrames=[];
    const step=t=>{
     const state=document.querySelector('#exf')?.dataset.fold;
     if(state)window.foldFrames.push([t,state]);
     if(state!=='3d'&&t-window.foldStart<8000)requestAnimationFrame(step);
    };requestAnimationFrame(step);
   });
   await toggle();
   await page.waitForSelector('[data-fold="3d"]',{timeout:10000});
   const fold=await page.evaluate(()=>[foldFrames.length,Math.round(foldFrames.at(-1)[0]-foldFrames[0][0])]);
   const measurement=page.evaluate(async()=>{
    const field=document.querySelector('#exf');
    const hud=[...document.querySelectorAll('.ig-toggle,.ex-slb,.ex-ptop,.ex-psheet.on,.ex-pnova')].map(e=>e.getBoundingClientRect()).filter(r=>r.width);
    const covered=[...document.querySelectorAll('#exme,.ex-fight:not(.fog),.ex-gate:not(.fog),.ex-elite:not(.fog),.ex-boss')].filter(el=>{
     if(getComputedStyle(el).visibility==='hidden'||el.classList.contains('done'))return false;
     const r=el.getBoundingClientRect();
     return hud.some(b=>b.left<r.right&&b.right>r.left&&b.top<r.bottom&&b.bottom>r.top);
    }).map(e=>e.className);
    const frames=[];
    do{frames.push(await new Promise(requestAnimationFrame))}
    while(frames.at(-1)-frames[0]<1600&&field.isConnected&&field.dataset.fold==='3d');
    if(!field.isConnected||field.dataset.fold!=='3d')return null;
    return {covered,fps:+((frames.length-1)*1000/(frames.at(-1)-frames[0])).toFixed(1),frames:frames.length};
   });
   await page.screenshot({path:out+'/'+tag+'-3d.png'});
   const result=await measurement;
   assert.ok(result,'The 3D exploration scene ended before a complete sample');
   assert.deepEqual(result.covered,[]);assert.deepEqual(errors,[]);
   if(!mobile){
    const x=await page.evaluate(()=>window.__S().run.ex.p[0]);
    await page.keyboard.down('KeyD');await page.waitForTimeout(230);await page.keyboard.up('KeyD');
    assert.ok(await page.evaluate(()=>window.__S().run.ex.p[0])>x);
   }
   if(mobile&&result.fps<27){
    // Let the real monitor return to 2D. A tap racing the guard would hit a disabled button.
    await page.waitForSelector('.ig-toggle:disabled',{timeout:5000});
    console.log(tag,'automatic 2D fallback');
   }else await toggle();
   await page.waitForSelector('.ig-on',{state:'detached',timeout:6500});
   console.log(tag,JSON.stringify({fold,...result,errors}));
   if(width===390){
    // Test the manual return separately from the sustained low FPS fallback.
    await toExplore(page,url+'?fold=1');
    await page.waitForSelector('.ig-toggle');
    await toggle();
    await page.waitForSelector('[data-fold="3d"]',{timeout:8000});
    await toggle();
    await page.waitForSelector('.ig-on',{state:'detached',timeout:5000});
    assert.ok(await page.locator('.ig-toggle').isEnabled());
   }
   break;
  }catch(e){
   if(attempt<3&&!errors.length&&await page.evaluate(()=>window.__S?.().screen!=='cmap'||!!document.querySelector('.ex-tr,.exd,#hoardfr'))){
    console.log(tag,'encounter during test, discarding sample',attempt);continue;
   }
   process.exitCode=1;console.error(tag,e.message,errors);await page.screenshot({path:out+'/'+tag+'-error.png'});
  }finally{await ctx.close()}
  }
 }
}finally{await browser.close();srv.close()}
