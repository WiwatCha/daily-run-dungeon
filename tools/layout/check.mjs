// Layout guard for the screens players really see: Control Room (bridge), the Star Hoard fight (hfight),
// Power Up orbs on the map after a won fight (orbs), the Power Up pick page (hchip: Trial, free supply), crew rescue (reward), PLANET CLEAR (pclear) and Mission Failed (mf).
// Opens the game headless at several screen sizes and fails if any two UI boxes overlap, a box leaves the
// screen, a child sticks out of its box, a tap target is too small, or something is drawn over the fight / a result screen.
// Bridge uses a "busy" save; the other screens go through a real planet-1 run (explore map -> Star Hoard fights).
// Screenshots go to tools/layout/out/<size>-<screen>.png.
//
//   node tools/layout/check.mjs                    # all sizes and screens, exit 1 on any problem
//   node tools/layout/check.mjs --only pc          # one size
//   node tools/layout/check.mjs --screens hfight   # some screens (bridge,hfight,orbs,hchip,reward,pclear,mf)
//
// 20 Dec 2026 (TUM: "ไปแก้หน้าจอ gameplay แบบเก่า"): this check used to open the fight / victory / defeat screens with
// the hoard-off URL flag = the RETIRED card fight. A failure there (#bark on Android) sent a session to fix code players never run (PR 232).
// Never measure a retired screen here: see AGENTS.md "Current game vs retired"; tools/guard/retired.mjs fails a PR that tries.
//
// What counts as a "UI box": every visible <button> inside .br-ui and every element marked data-box.
// The character stage (.br-stage) is decoration and may sit behind boxes.
// RULE for new Control Room UI: put it in a grid area (see /* Control Room v53 */ in index.html),
// mark panels with data-box, and run this before every deploy.
import {toExplore,startHoardFight,winHoardFight,showChipPage,BOOT_PROFILE} from './scenes.mjs';
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
let pw;try{pw=req('playwright')}catch(e){try{pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}catch(e2){console.error('Playwright not found: npm i -g playwright');process.exit(2)}}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),OUT=path.join(ROOT,'tools/layout/out');
const A=process.argv.slice(2),only=(()=>{const i=A.indexOf('--only');return i<0?null:A[i+1]})(),SCREENS0=(()=>{const i=A.indexOf('--screens');return(i<0?'bridge,hfight,orbs,hchip,reward,pclear,mf':A[i+1]).split(',')})();
export const SIZES=[
 {k:'iphone',w:390,h:844,mobile:true},     // iPhone 12-16
 {k:'android',w:360,h:640,mobile:true},    // small Android
 {k:'ipad',w:820,h:1180,mobile:true},      // iPad Air portrait
 {k:'pc',w:1366,h:768},                    // common laptop
 {k:'pc-hd',w:1920,h:1080},
 {k:'phone-land',w:844,h:390,mobile:true}, // phone sideways
 // TUM 12 Dec: real phone heights with the browser toolbars showing; the victory screen must fit with no scrolling
 {k:'iphone-bar',w:390,h:664,mobile:true,only:['reward']},  // iPhone Safari, address bar + bottom toolbar shown
 {k:'android-bar',w:360,h:560,mobile:true,only:['reward']}, // small Android Chrome, address bar shown
];
const MIN_TAP=36,LOCALE=(()=>{const i=A.indexOf('--lang');return i<0?'th-TH':A[i+1]})();// --lang en-US to check English
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(ROOT,u==='/'?'index.html':u);if(f.startsWith(ROOT)&&fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html')/* the Star Hoard fight frame is /proto/star-hoard/ */;if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL_=`http://127.0.0.1:${srv.address().port}/index.html`;
let browser;const L={headless:true,args:['--mute-audio']};try{browser=await pw.chromium.launch(L)}catch(e){browser=await pw.chromium.launch({...L,channel:'chrome'})}
fs.mkdirSync(OUT,{recursive:true});

// Runs in the page: list problems on the current Control Room.
// Runs inside the Star Hoard fight frame: its HTML controls (pause, release, slash/parry, phone stick) must stay on screen,
// big enough to tap and apart. The rest of the fight HUD is drawn on the canvas.
const MEASURE_H=({minTap,mobile})=>{
 const vw=innerWidth,vh=innerHeight,vis=e=>{for(let a=e;a&&a!==document.body;a=a.parentElement){const cs=getComputedStyle(a);if(cs.display==='none'||cs.visibility==='hidden'||+cs.opacity<0.05)return false}const r=e.getBoundingClientRect();return r.width>1&&r.height>1};
 const name=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):'');
 const boxes=[...document.querySelectorAll('button,[data-box]')].filter(vis),R=boxes.map(e=>e.getBoundingClientRect()),err=[],T=1;
 boxes.forEach((e,i)=>{const r=R[i];if(r.left<-T||r.right>vw+T||r.top<-T||r.bottom>vh+T)err.push(`off-screen ${name(e)} [${r.left|0},${r.top|0},${r.right|0},${r.bottom|0}]`);
  if(e.tagName==='BUTTON'&&mobile&&(r.width<minTap||r.height<minTap))err.push(`tap target ${name(e)} ${r.width|0}x${r.height|0} < ${minTap}`);
  for(let j=i+1;j<boxes.length;j++){const f=boxes[j];if(e.contains(f)||f.contains(e))continue;const q=R[j],ox=Math.min(r.right,q.right)-Math.max(r.left,q.left),oy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(ox>T&&oy>T)err.push(`overlap ${name(e)} x ${name(f)} (${ox|0}x${oy|0}px)`)}});
 return{err:[...new Set(err)],n:boxes.length}};
// Runs in the main page while the fight frame is up: nothing of the main game may be drawn over the fight.
const COVER_H=()=>{const fr=document.getElementById('hoardfr');if(!fr)return{err:['no Star Hoard fight frame (#hoardfr)']};const err=[];
 for(let y=.04;y<1;y+=.12)for(let x=.04;x<1;x+=.12){const e=document.elementFromPoint(innerWidth*x,innerHeight*y);if(e&&e!==fr&&!fr.contains(e))err.push(`main-game element ${e.tagName.toLowerCase()}${e.id?'#'+e.id:''}${e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/)[0]:''} is drawn over the fight`)}
 return{err:[...new Set(err)]}};

// Power Up orbs on the explore map: 3 orbs inside the play field, their names not on each other, the list on screen and off the orbs.
const MEASURE_O=()=>{const err=[],q=s=>[...document.querySelectorAll(s)],R=e=>e.getBoundingClientRect(),hit=(a,b)=>a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1;
 const orbs=q('.ex-orb'),L=document.querySelector('.ex-orl'),f=document.getElementById('exf');if(orbs.length!==3||!f)return{err:[`expected 3 Power Up orbs, got ${orbs.length}`]};if(!L)return{err:['no Power Up list next to the orbs']};
 const F=R(f),l=R(L),H=document.querySelector('.ex-ptop'),hb=H&&H.offsetParent?R(H):null,B=document.querySelector('.ex-slb'),sl=B&&B.offsetParent&&+getComputedStyle(B).opacity>.05?R(B):null;if(l.left<-1||l.top<-1||l.right>innerWidth+1||l.bottom>innerHeight+1)err.push(`list off-screen [${l.left|0},${l.top|0},${l.right|0},${l.bottom|0}]`);
 const P=orbs.flatMap(o=>[...o.querySelectorAll('i,b')].map(e=>({n:e.tagName==='I'?'orb':'name '+e.textContent,o,r:R(e)})));
 P.forEach((a,i)=>{if(a.r.left<F.left-1||a.r.right>F.right+1||a.r.top<F.top-1||a.r.bottom>F.bottom+1)err.push(`${a.n} leaves the field [${a.r.left|0},${a.r.top|0},${a.r.right|0},${a.r.bottom|0}]`);if(hit(a.r,l))err.push(`list covers ${a.n}`);if(sl&&hit(a.r,sl))err.push(`slash button covers ${a.n}`);if(hb&&hit(a.r,hb))err.push(`top bar covers ${a.n}`);P.slice(i+1).forEach(b=>{if(b.o!==a.o&&hit(a.r,b.r))err.push(`${a.n} overlaps ${b.n}`)})});
 return{err,n:orbs.length}};

// Runs in the page: list problems on the current screen.
const MEASURE=({minTap,mobile,scr})=>{
 const ROOTS={bridge:['#app .br-ui','#app .bridge'],reward:['#app .vx'],hchip:['#app .hchip'],pclear:['#app .pcb'],mf:['#app .mf']},ui=ROOTS[scr].map(q=>document.querySelector(q)).find(Boolean);if(!ui)return{err:[`no ${scr} screen`]};
 const app=ui.closest('#app')||ui,de=document.scrollingElement,docSc=de&&de.scrollHeight>innerHeight+2/* Star Hoard screens (Power Up) scroll the page itself */,scroll=docSc&&!(app.scrollHeight>app.clientHeight+2)?{scrollHeight:de.scrollHeight,clientHeight:innerHeight}:app,sy=scroll.scrollHeight>scroll.clientHeight+2;// result screens scroll on phones: only the page bottom counts
 const vw=innerWidth,vh=innerHeight,vis=e=>{const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>1&&r.height>1&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>0.05};
 const name=e=>(e.className&&typeof e.className==='string'?'.'+e.className.trim().split(/\s+/).slice(0,2).join('.'):e.tagName.toLowerCase())+(e.dataset.k?`[${e.dataset.k}]`:e.dataset.a?`[${e.dataset.a}]`:'');
 const err0=[];if(scr==='reward'&&mobile&&vh>vw&&sy)err0.push(`reward screen scrolls (${scroll.scrollHeight}>${scroll.clientHeight}): must fit one phone screen`);
 const BOX=scr==='reward'?'button,[data-box],.k-glass,.vx-syn':'button,[data-box]';
 const boxes=[...ui.querySelectorAll(BOX)].filter(e=>!e.closest('.br-stage')&&vis(e));
 const err=err0,R=boxes.map(e=>e.getBoundingClientRect()),T=1;
 boxes.forEach((e,i)=>{const r=R[i];
  const hs=e.parentElement&&getComputedStyle(e.parentElement).overflowX==='auto';/* items in a sideways-swipe row may sit past the edge */
  if(!hs&&(r.left<-T||r.right>vw+T)||r.top<-T||r.bottom>(sy?scroll.scrollHeight:vh)+T)err.push(`off-screen ${name(e)} [${r.left|0},${r.top|0},${r.right|0},${r.bottom|0}]`);
  if(e.tagName==='BUTTON'&&mobile&&(r.width<minTap||r.height<minTap))err.push(`tap target ${name(e)} ${r.width|0}x${r.height|0} < ${minTap}`);
  // children (text, icons) must stay inside their box
  e.querySelectorAll('*').forEach(c=>{if(!vis(c)||c.closest('[aria-hidden=true]')||c.hasAttribute('data-spill-ok')||c.tagName==='IMG'||getComputedStyle(c).position==='fixed'||c.closest(BOX)!==e&&c!==e)return;const q=c.getBoundingClientRect();if(q.left<r.left-2||q.right>r.right+2||q.top<r.top-2||q.bottom>r.bottom+2)err.push(`spills ${name(c)} out of ${name(e)}`)
   /* 19 Dec: a key cap with a fixed height (global kbd{height:22px}) under a bigger font drew "ENTER" cut in half on Mission Failed:
      a key cap whose own text is taller than its fixed box counts as clipped too */
   if(c.tagName==='KBD'&&!c.children.length&&c.textContent.trim()&&c.clientHeight>0&&c.scrollHeight>c.clientHeight+3&&getComputedStyle(c).overflowY==='visible')err.push(`text taller than its box ${name(c)} (${c.scrollHeight}>${c.clientHeight}) in ${name(e)}`)});
  if(!e.matches('.vx-mvp,.dx-clone')/* art panels clip their figure and watermark on purpose */&&e.scrollWidth>e.clientWidth+2&&getComputedStyle(e).overflowX!=='visible')err.push(`clipped text in ${name(e)} (${e.scrollWidth}>${e.clientWidth})`);
  for(let j=i+1;j<boxes.length;j++){const f=boxes[j];if(e.contains(f)||f.contains(e))continue;const q=R[j],ox=Math.min(r.right,q.right)-Math.max(r.left,q.left),oy=Math.min(r.bottom,q.bottom)-Math.max(r.top,q.top);if(ox>T&&oy>T)err.push(`overlap ${name(e)} x ${name(f)} (${ox|0}x${oy|0}px)`)}});
 // result screens: nothing left over from the fight may be drawn on top
 if(scr!=='bridge'){if(window.FX&&FX.cutBusy&&FX.cutBusy())err.push('fight cut-in (FINISH!/letterbox) still on screen');
  for(const q of ['#bark','#cue','#hdr','.hud','.note']){const o=document.querySelector(q);if(o&&vis(o)){const r=o.getBoundingClientRect();if(R.some(b=>Math.min(r.right,b.right)-Math.max(r.left,b.left)>T&&Math.min(r.bottom,b.bottom)-Math.max(r.top,b.top)>T))err.push(`${q} covers the ${scr} screen`)}}}
 return{err:[...new Set(err)],n:boxes.length}};

let fail=0;
const report=(S,scr,m,errs)=>{const all=[...(m.err||[]),...errs];console.log(`${all.length?'FAIL':'ok  '} ${S.k.padEnd(10)} ${scr.padEnd(6)} ${S.w}x${S.h}  ${m.n||0} boxes${all.length?'\n   - '+all.join('\n   - '):''}`);if(all.length)fail++};
for(const S of SIZES.filter(s=>!only||s.k===only)){const SCREENS=S.only?SCREENS0.filter(x=>S.only.includes(x)):SCREENS0;if(!SCREENS.length)continue;
 const mk=async()=>{const ctx=await browser.newContext({viewport:{width:S.w,height:S.h},deviceScaleFactor:1,isMobile:!!S.mobile,hasTouch:!!S.mobile,locale:LOCALE}),page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push('pageerror: '+e.message));return{ctx,page,errs}};
 const shot=(page,scr)=>page.screenshot({path:path.join(OUT,scr==='bridge'?`${S.k}.png`:`${S.k}-${scr}.png`)});
 if(SCREENS.includes('bridge')){const{ctx,page,errs}=await mk();
  await page.addInitScript(()=>{try{localStorage.clear();localStorage.setItem('ddr3-prof',JSON.stringify({tut:1,tutP:3,fw:9,tips:{gun:1,am:1,dg:1}}));localStorage.setItem('ddr3-orient','auto')/* measure each viewport as-is (phones default to the rotated landscape frame) */}catch(e){}window.__noOpening=1});
  await page.goto(URL_,{waitUntil:'load'});await page.waitForFunction(()=>window.__S&&window.__act,null,{timeout:20000});
  // busy save: 1 planet cleared (Trial on), captains owned, so every optional panel shows
  await page.evaluate(()=>{const P=window.__P;try{const ids=PLANETS.map(p=>p.id);if(!P.camp.clear.includes(ids[0]))P.camp.clear.push(ids[0]);P.camp.open=1}catch(e){}try{(typeof CPT_IDS!=='undefined'?CPT_IDS:[]).slice(0,3).forEach(k=>P.own[k]=P.own[k]||1)}catch(e){}window.__act('home',{})});
  await page.waitForSelector('#app .bridge',{timeout:10000}).catch(()=>{});
  await page.waitForTimeout(900);
  report(S,'bridge',await page.evaluate(MEASURE,{minTap:MIN_TAP,mobile:!!S.mobile,scr:'bridge'}),errs);await shot(page,'bridge');await ctx.close()}
 // Star Hoard run on planet 1 (the game players play): fight -> Power Up -> crew rescue -> boss -> PLANET CLEAR
 if(['hfight','orbs','hchip','reward','pclear'].some(x=>SCREENS.includes(x))){const{ctx,page,errs}=await mk();let at='explore';
  try{await toExplore(page,URL_);at='fight';
   let fr=await startHoardFight(page,'fight');
   if(SCREENS.includes('hfight')){const m=await fr.evaluate(MEASURE_H,{minTap:MIN_TAP,mobile:!!S.mobile}),c=await page.evaluate(COVER_H);report(S,'hfight',{err:[...m.err,...c.err],n:m.n},errs);await shot(page,'hfight')}
   at='Power Up';let sc=await winHoardFight(page,fr);
   if(SCREENS.includes('orbs')){await page.waitForTimeout(2600);report(S,'orbs',sc==='cmap'?await page.evaluate(MEASURE_O):{err:[`expected the map with Power Up orbs after a fight, got ${sc}`]},errs);await shot(page,'orbs')}
   await showChipPage(page);
   if(SCREENS.includes('hchip')){await page.waitForTimeout(900);report(S,'hchip',await page.evaluate(MEASURE,{minTap:MIN_TAP,mobile:!!S.mobile,scr:'hchip'}),errs);await shot(page,'hchip')}
   await page.evaluate(()=>{const b=document.querySelector('#app [data-a=skip]');if(b)b.click()});await page.waitForTimeout(900);
   at='crew rescue';fr=await startHoardFight(page,'crew');sc=await winHoardFight(page,fr);
   if(SCREENS.includes('reward')){await page.waitForTimeout(1500);report(S,'reward',sc==='reward'?await page.evaluate(MEASURE,{minTap:MIN_TAP,mobile:!!S.mobile,scr:'reward'}):{err:[`expected crew rescue after a crew fight, got ${sc}`]},errs);await shot(page,'reward')}
   if(SCREENS.includes('pclear')){for(let k=0;k<6&&await page.evaluate(()=>window.__S().screen)!=='cmap';k++){await page.evaluate(()=>{const b=document.querySelector('#app [data-a=skip]');if(b)b.click()});await page.waitForTimeout(700)}
    at='boss';fr=await startHoardFight(page,'boss');sc=await winHoardFight(page,fr);
    for(let k=0;k<8&&await page.evaluate(()=>document.querySelector('#app [data-a=capclose]')&&!document.querySelector('#app .pcb .pcb-b:not([disabled])'));k++){await page.evaluate(()=>{const b=document.querySelector('#app [data-a=capclose]');if(b)b.click()});await page.waitForTimeout(700)}
    await page.waitForTimeout(1500);report(S,'pclear',await page.evaluate(MEASURE,{minTap:MIN_TAP,mobile:!!S.mobile,scr:'pclear'}),errs);await shot(page,'pclear')}
  }catch(e){report(S,'run',{err:[`could not reach ${at}: `+e.message.split('\n')[0]]},errs)}
  await ctx.close()}
 // Star Hoard Mission Failed (style B, css/mission-failed-b.css): the page players really see after dying in a run.
 if(SCREENS.includes('mf')){const{ctx,page,errs}=await mk();
  try{await page.addInitScript(p=>{try{localStorage.clear();localStorage.setItem('ddr3-prof',JSON.stringify(p));localStorage.setItem('ddr3-orient','auto')}catch(e){}window.__noOpening=1},BOOT_PROFILE);
   await page.goto(URL_,{waitUntil:'load'});await page.waitForFunction(()=>window.__S&&window.__act,null,{timeout:20000});
   await page.evaluate(()=>{window.__P.camp.open=1;window.__act('camp',{p:'0',d:'0'})});await page.waitForTimeout(1200);
   await page.evaluate(()=>{const S=window.__S();S.alive=false;S.done=true;S.screen='cend';window.__render()});await page.waitForTimeout(1200);
   report(S,'mf',await page.evaluate(MEASURE,{minTap:MIN_TAP,mobile:!!S.mobile,scr:'mf'}),errs);await shot(page,'mf')}
  catch(e){report(S,'mf',{err:['could not reach Mission Failed: '+e.message]},errs)}
  await ctx.close()}
}
await browser.close();srv.close();
console.log(fail?`\n${fail} check(s) failed. Screenshots: tools/layout/out/`:`\nLayout OK at every size (${SCREENS0.join(', ')}).`);
process.exit(fail?1:0);
