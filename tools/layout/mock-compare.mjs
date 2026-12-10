// Side-by-side check of a game screen against its approved mockup, with the SAME sample data.
// Left = mockup (ui-mockups/antigravity-v2/*.html), right = the game with the mockup's names and
// numbers swapped in (see scenes.mjs). Output: tools/layout/out/compare/<screen>-<size>.png.
// Use it before handing any UI work to TUM: every difference you can see is either fixed or asked about.
//
//   node tools/layout/mock-compare.mjs                      # victory + defeat, every size
//   node tools/layout/mock-compare.mjs --screens fight      # fight HUD (game side shows the live first fight)
//   node tools/layout/mock-compare.mjs --screens reward --only pc
//
// The mockups live on branch ui_ux_redesign_echoes; if ui-mockups/antigravity-v2 is not checked out,
// the script reads them from that branch with git (nothing is written into the repo).
import {toFight,mockFight,toReward,toDefeat} from './scenes.mjs';
import http from 'node:http';import fs from 'node:fs';import os from 'node:os';import path from 'node:path';import {execSync} from 'node:child_process';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),OUT=path.join(ROOT,'tools/layout/out/compare');
const A=process.argv.slice(2),arg=k=>{const i=A.indexOf(k);return i<0?null:A[i+1]},only=arg('--only'),SCREENS=(arg('--screens')||'reward,cend').split(',');
const SIZES=[{k:'pc-hd',w:1920,h:1080},{k:'pc',w:1366,h:768},{k:'iphone',w:390,h:844,mobile:true},{k:'android',w:360,h:640,mobile:true},{k:'phone-land',w:844,h:390,mobile:true}].filter(s=>!only||s.k===only);
const MOCK={fight:'01-fight-hud.html',reward:'02-victory-reward.html',cend:'04-defeat.html',bridge:'03-control-room.html'};
// mockup files: working tree first, else the mockup branch
let MDIR=path.join(ROOT,'ui-mockups/antigravity-v2');
if(!fs.existsSync(path.join(MDIR,MOCK.reward))){const tmp=fs.mkdtempSync(path.join(os.tmpdir(),'mock-'));
 for(const ref of ['origin/ui_ux_redesign_echoes','ui_ux_redesign_echoes']){try{execSync(`git archive ${ref} ui-mockups/antigravity-v2 | tar -x -C "${tmp}"`,{cwd:ROOT,stdio:'pipe'});break}catch(e){}}
 MDIR=path.join(tmp,'ui-mockups/antigravity-v2');if(!fs.existsSync(path.join(MDIR,MOCK.reward))){console.error('mockups not found: git fetch origin ui_ux_redesign_echoes:refs/remotes/origin/ui_ux_redesign_echoes');process.exit(2)}}
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=u.startsWith('/ui-mockups/antigravity-v2/')?path.join(MDIR,u.slice(27)):path.join(ROOT,u==='/'?'index.html':u);
 if(!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${srv.address().port}`;
let browser;const L={headless:true,args:['--mute-audio']};try{browser=await pw.chromium.launch(L)}catch(e){browser=await pw.chromium.launch({...L,channel:'chrome'})}
fs.mkdirSync(OUT,{recursive:true});
const ctxFor=S=>browser.newContext({viewport:{width:S.w,height:S.h},deviceScaleFactor:1,isMobile:!!S.mobile,hasTouch:!!S.mobile,locale:'th-TH'});
for(const S of SIZES){
 const shots={};
 for(const scr of SCREENS){const c=await ctxFor(S),p=await c.newPage();await p.goto(`${BASE}/ui-mockups/antigravity-v2/${MOCK[scr]}`,{waitUntil:'load'});
  await p.evaluate(()=>document.body.classList.add('clean'));/* body.clean = mockup without its review nav bar (and the 48px it reserves) */await p.waitForTimeout(1600);shots['m'+scr]=await p.screenshot();await c.close()}
 const c=await ctxFor(S),p=await c.newPage();
 await toFight(p,`${BASE}/index.html?hud=3&star=1&build=1`);if(SCREENS.includes('fight')){await p.waitForTimeout(1500);await mockFight(p);shots.gfight=await p.screenshot()}
 if(SCREENS.some(x=>x==='reward'||x==='cend'))await toReward(p,true);if(SCREENS.includes('reward'))shots.greward=await p.screenshot();
 if(SCREENS.includes('cend')){await toDefeat(p,true);shots.gcend=await p.screenshot()}await c.close();
 for(const scr of SCREENS){// compose: mockup | game, labelled
  const c2=await browser.newContext({viewport:{width:S.w*2+30,height:S.h+44},deviceScaleFactor:1}),q=await c2.newPage(),b64=x=>'data:image/png;base64,'+x.toString('base64');
  await q.setContent(`<body style="margin:0;background:#111;color:#fff;font:700 18px sans-serif;display:flex;gap:30px"><div><div style="height:44px;line-height:44px;padding-left:8px;color:#ffd466">MOCKUP · ${MOCK[scr]}</div><img src="${b64(shots['m'+scr])}"></div><div><div style="height:44px;line-height:44px;padding-left:8px;color:#38f2ff">GAME · ${S.k} ${S.w}x${S.h}</div><img src="${b64(shots['g'+scr])}"></div></body>`);
  const f=path.join(OUT,`${scr}-${S.k}.png`);await q.screenshot({path:f});await c2.close();console.log('wrote',path.relative(ROOT,f))}
}
await browser.close();srv.close();
