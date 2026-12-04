// Layout guard for the Control Room (bridge) screen.
// Opens the game headless at several screen sizes, goes to the Control Room with a "busy" save
// (captain, Trial, achievements, resume run) and fails if any two UI boxes overlap, a box leaves the
// screen, a child sticks out of its box, or a tap target is too small. Screenshots go to tools/layout/out/.
//
//   node tools/layout/check.mjs            # all sizes, exit 1 on any problem
//   node tools/layout/check.mjs --only pc  # one size
//
// What counts as a "UI box": every visible <button> inside .br-ui and every element marked data-box.
// The character stage (.br-stage) is decoration and may sit behind boxes.
// RULE for new Control Room UI: put it in a grid area (see /* Control Room v53 */ in index.html),
// mark panels with data-box, and run this before every deploy.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
let pw;try{pw=req('playwright')}catch(e){try{pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}catch(e2){console.error('Playwright not found: npm i -g playwright');process.exit(2)}}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),OUT=path.join(ROOT,'tools/layout/out');
const A=process.argv.slice(2),only=(()=>{const i=A.indexOf('--only');return i<0?null:A[i+1]})();
export const SIZES=[
 {k:'iphone',w:390,h:844,mobile:true},     // iPhone 12-16
 {k:'android',w:360,h:640,mobile:true},    // small Android
 {k:'ipad',w:820,h:1180,mobile:true},      // iPad Air portrait
 {k:'pc',w:1366,h:768},                    // common laptop
 {k:'pc-hd',w:1920,h:1080},
 {k:'phone-land',w:844,h:390,mobile:true}, // phone sideways
];
const MIN_TAP=36,LOCALE=(()=>{const i=A.indexOf('--lang');return i<0?'th-TH':A[i+1]})();// --lang en-US to check English
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL_=`http://127.0.0.1:${srv.address().port}/index.html`;
let browser;const L={headless:true,args:['--mute-audio']};try{browser=await pw.chromium.launch(L)}catch(e){browser=await pw.chromium.launch({...L,channel:'chrome'})}
fs.mkdirSync(OUT,{recursive:true});

// Runs in the page: list problems on the current Control Room.
const MEASURE=({minTap,mobile})=>{
 const ui=document.querySelector('#app .br-ui')||document.querySelector('#app .bridge');if(!ui)return{err:['no Control Room on screen']};
 const vw=innerWidth,vh=innerHeight,vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>1&&r.height>1&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05};
 const name=e=>(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):e.tagName.toLowerCase())+(e.dataset.k?`[${e.dataset.k}]`:e.dataset.a?`[${e.dataset.a}]`:'');
 const boxes=[...ui.querySelectorAll('button,[data-box]')].filter(e=>!e.closest('.br-stage')&&vis(e));
 const err=[],R=boxes.map(e=>e.getBoundingClientRect()),T=1;
 boxes.forEach((e,i)=>{const r=R[i];
  if(r.left<-T||r.top<-T||r.right>vw+T||r.bottom>vh+T)err.push(`off-screen ${name(e)} [${r.left|0},${r.top|0},${r.right|0},${r.bottom|0}]`);
  if(e.tagName==='BUTTON'&&mobile&&(r.width<minTap||r.height<minTap))err.push(`tap target ${name(e)} ${r.width|0}x${r.height|0} < ${minTap}`);
  // children (text, icons) must stay inside their box
  e.querySelectorAll('*').forEach(c=>{if(!vis(c)||c.closest('button,[data-box]')!==e&&c!==e)return;const q=c.getBoundingClientRect();if(q.left<r.left-2||q.right>r.right+2||q.top<r.top-2||q.bottom>r.bottom+2)err.push(`spills ${name(c)} out of ${name(e)}`)});
  if(e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='visible')err.push(`clipped text in ${name(e)} (${e.scrollWidth}>${e.clientWidth})`);
  for(let j=i+1;j<boxes.length;j++){const f=boxes[j];if(e.contains(f)||f.contains(e))continue;const q=R[j],ox=Math.min(r.right,q.right)-Math.max(r.left,q.left),oy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(ox>T&&oy>T)err.push(`overlap ${name(e)} x ${name(f)} (${ox|0}x${oy|0}px)`)}});
 // grid areas must not overlap each other either
 return{err:[...new Set(err)],n:boxes.length}};

let fail=0;
for(const S of SIZES.filter(s=>!only||s.k===only)){
 const ctx=await browser.newContext({viewport:{width:S.w,height:S.h},deviceScaleFactor:1,isMobile:!!S.mobile,hasTouch:!!S.mobile,locale:LOCALE}),page=await ctx.newPage(),errs=[];
 page.on('pageerror',e=>errs.push('pageerror: '+e.message));
 await page.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('ddr3-prof',JSON.stringify({tut:1,tutP:3,fw:9,tips:{gun:1,am:1,dg:1}}));localStorage.setItem('ddr3-orient','auto')/* measure each viewport as-is (phones default to the rotated landscape frame) */}catch(e){}window.__noOpening=1});
 await page.goto(URL_,{waitUntil:'load'});await page.waitForFunction(()=>window.__S&&window.__act,null,{timeout:20000});
 // busy save: 1 planet cleared (Trial on), captains owned, so every optional panel shows
 await page.evaluate(()=>{const P=window.__P;try{const ids=PLANETS.map(p=>p.id);if(!P.camp.clear.includes(ids[0]))P.camp.clear.push(ids[0]);P.camp.open=1}catch(e){}try{(typeof CPT_IDS!=='undefined'?CPT_IDS:[]).slice(0,3).forEach(k=>P.own[k]=P.own[k]||1)}catch(e){}window.__act('home',{})});
 await page.waitForSelector('#app .bridge',{timeout:10000}).catch(()=>{});
 await page.waitForTimeout(900);
 const m=await page.evaluate(MEASURE,{minTap:MIN_TAP,mobile:!!S.mobile});
 await page.screenshot({path:path.join(OUT,`${S.k}.png`)});
 const all=[...(m.err||[]),...errs];
 console.log(`${all.length?'FAIL':'ok  '} ${S.k.padEnd(10)} ${S.w}x${S.h}  ${m.n||0} boxes${all.length?'\n   - '+all.join('\n   - '):''}`);
 if(all.length)fail++;await ctx.close();
}
await browser.close();srv.close();
console.log(fail?`\n${fail} size(s) failed. Screenshots: tools/layout/out/`:'\nControl Room layout OK at every size.');
process.exit(fail?1:0);
