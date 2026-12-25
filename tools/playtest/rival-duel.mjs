// The rival of a planet must ALWAYS open its long sword duel (TUM 23 + 25 Dec 2026), however you meet it and however bad the connection is.
// It broke twice without anybody noticing: on 23 Dec walking into it gave a plain fight, on 25 Dec one late picture dropped the duel in silence.
// Real page, real map, real touch / slash; pictures are held back or refused on purpose. Exit 1 if any case is wrong. About a minute.
//
//   node tools/playtest/rival-duel.mjs              # all cases
//   node tools/playtest/rival-duel.mjs --only stuck # cases whose name contains "stuck"
import {toExplore} from '../layout/scenes.mjs';
import os from 'node:os';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
let pw;try{pw=req('playwright')}catch(e){try{pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}catch(e2){console.error('Playwright not found: npm i -g playwright');process.exit(2)}}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),A=process.argv,only=A.includes('--only')?A[A.indexOf('--only')+1]:'';
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2'};
const srv=http.createServer((q,s)=>{let f=path.join(ROOT,decodeURIComponent(q.url.split('?')[0]));if(f.startsWith(ROOT)&&fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!f.startsWith(ROOT)||!fs.existsSync(f)){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL_=`http://127.0.0.1:${srv.address().port}/index.html?lang=th&ex3d=0`;
// how: walk = fly into it, slash = F next to it, dash = SPACE into it. sl = it is slacking, al = it is chasing. pi = planet, n = meetings before
// hang / miss = pictures that never answer / answer 404. want: duel | back = No.37 steps back on the map and the second try opens the fight
const FOE='(angry|lunge|dazed)\\.webp',PROPS='art/ui/duel/',POSES='c37_duel/(?!guard)',BG='art/bg/(story|fight)/',GUARD='c37_duel/guard';
const CASES=[
 {k:'walk into it',how:'walk'},{k:'slash',how:'slash'},{k:'dash',how:'dash'},{k:'walk, it slacks',how:'walk',sl:1},{k:'slash, it slacks',how:'slash',sl:1},{k:'walk, it chases',how:'walk',al:1},
 {k:'4th meeting',how:'walk',n:3},{k:'planet 2',how:'slash',pi:1},{k:'planet 3',how:'walk',pi:2},{k:'planet 4',how:'slash',pi:3},
 {k:'stuck: one foe picture',how:'walk',hang:'angry\\.webp'},{k:'stuck: every picture that has a stand-in',how:'slash',hang:[FOE,PROPS,POSES,BG].join('|')},{k:'missing: every picture that has a stand-in',how:'walk',miss:[FOE,PROPS,POSES,BG].join('|')},
 {k:'stuck: first request of the guard pose',how:'walk',hang:GUARD+'\\.webp$'},{k:'no guard pose at all',how:'walk',miss:GUARD,want:'back'}].filter(c=>c.k.includes(only));
const b=await pw.chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});let bad=0;
const rival=(p,c)=>p.evaluate(c=>{const x=window.__S().run.ex,o=x.o.find(q=>q.rv);if(!o)throw new Error('no rival on the map');window.__o=o;o.sl=c.sl?1:0;o.al=c.al?1:0;o.slT=99;x.gr=0;x.p=c.how==='walk'?[o.x,o.y+20]:c.how==='dash'?[o.x-150,o.y]:[o.x-80,o.y+60]},c);
const state=p=>p.evaluate(()=>({duel:window.__op||null,ph:window.__d&&window.__d.state.ph,fight:!!document.getElementById('hoardfr')||!!document.querySelector('.exk,.ex-tr'),done:!!window.__o.done,n:window.__o.dm|0}));
const until=async(p,f,ms)=>{const t=Date.now();let s;do{s=await state(p);if(f(s))return s;await p.waitForTimeout(100)}while(Date.now()-t<ms);return s};
async function run(c){const ctx=await b.newContext({viewport:{width:960,height:540},serviceWorkers:'block'/* sw.js would answer before the routes below */}),p=await ctx.newPage(),errs=[];if(process.env.SLOW){/* SLOW=6: how a weak machine sees it */const q=await ctx.newCDPSession(p);await q.send('Emulation.setCPUThrottlingRate',{rate:+process.env.SLOW})}p.on('pageerror',e=>errs.push(e.message));let why='';const t0=Date.now();
 try{let armed=0;if(c.hang)await p.route(new RegExp(c.hang),r=>{if(!armed)r.abort()/* while the page boots a hanging picture would hold back its load event */});if(c.miss)await p.route(new RegExp(c.miss),r=>r.fulfill({status:404,body:''}));
  await toExplore(p,URL_);armed=1;
  await p.evaluate(c=>{const P=window.__P;P.hles=2;const id=['ignis','zephyra','voltis','terra'][c.pi||0];if(c.n)P.exRv={[id]:{id:'raven',n:c.n,win:c.n,lose:0,cuts:['left','right','down'],last:'down',lost:0}};if(c.pi||c.n)window.__act('devstar',{p:String(c.pi||0)});
   const X=window.XDuel;window.XDuel=(h,o,d)=>{const r=X(h,o,d);window.__op={one:!!o.one,rival:!!o.rival};window.__d=r;return r};window.XDuel.wounded=X.wounded},c);
  for(let i=0;i<20;i++){const ok=await p.evaluate(()=>{const s=document.querySelector('#app [data-a=sskip]');if(s)s.click();return window.__S().screen==='cmap'&&!!document.getElementById('exv')});if(ok)break;await p.waitForTimeout(250)}
  await p.waitForTimeout(c.hang||c.miss?1500:500);const hit=()=>p.evaluate(()=>!!document.querySelector(`.ex-o.xhit[data-o="${window.__o.id}"]`)||!!window.__d),go=async()=>{await rival(p,c);if(c.how==='walk')return;if(c.how==='dash'){/* a slow machine runs the map in slow motion: keep flying, dash again when it is ready */await p.keyboard.down('KeyD');for(let i=0;i<12&&!await hit();i++){await p.keyboard.press('Space');await p.waitForTimeout(500)}return p.keyboard.up('KeyD')}
   const t0=await p.evaluate(()=>window.__S().run.ex.t);await p.waitForFunction(t=>window.__S().run.ex.t>t+.05,t0,{timeout:20000}).catch(()=>{});/* we were put here, not flown: the fog lifts on the next frames, and a foe in the fog cannot be cut */for(let i=0;i<12;i++){await p.keyboard.press('KeyF');await p.waitForTimeout(400);if(await hit())break}};
  await go();let s;
  if(c.want==='back'){s=await until(p,s=>s.n||s.fight||s.duel,30000);if(s.fight||s.done||s.duel||!s.n)why='expected: back on the map, rival still there. got '+JSON.stringify(s);
   else{await p.waitForTimeout(2800);await go();s=await until(p,s=>s.fight,30000);if(!s.fight)why='second try did not open the fight: '+JSON.stringify(s)}}
  else{s=await until(p,s=>s.fight||s.duel,30000);
   /* opened: run its own clock through the opening, so a slow machine (GitHub) gives the same answer */if(s.duel&&!s.fight){await p.evaluate(()=>{for(let i=0;i<120&&window.__d.state.ph==='intro';i++)window.__d.step(.05,i%10)});s=await state(p)}
   if(!s.duel||s.duel.one||!s.duel.rival||s.ph!=='stand')why='the long duel did not open: '+JSON.stringify(s);
   else if(c.miss||c.hang){/* stand-ins must also survive being drawn */await p.waitForTimeout(1500)}}
  if(!why&&errs.length)why='page error: '+errs[0]}catch(e){why=String(e.message).split('\n')[0]}
 if(why)bad++;console.log(`${why?'FAIL':'ok  '} ${c.k} (${((Date.now()-t0)/1000).toFixed(1)} s)${why?'  '+why:''}`);await ctx.close()}
const Q=CASES.slice();await Promise.all((os.cpus().length>3?[0,1,2]:[0,1]).map(async()=>{while(Q.length)await run(Q.shift())}));await b.close();srv.close();
if(!CASES.length||bad){console.log(CASES.length?`rival duel: ${bad} of ${CASES.length} cases FAILED`:'no such case');process.exit(1)}console.log(`rival duel: all ${CASES.length} cases ok`);
