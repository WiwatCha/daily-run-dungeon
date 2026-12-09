// Headless playtest bot for Echoes of Lumen.
// Plays whole campaign runs in Chrome with window.__auto set (QTEs auto-resolve, animations skipped,
// the game clock is driven by the bot), then reports JS errors, softlocks and win/loss stats.
//
//   node tools/playtest/bot.mjs                      # 5 runs on planet 0, QTE skill = mix
//   node tools/playtest/bot.mjs --runs 20 --planet 2 --skill perfect
//   options: --runs N  --planet N (0-based; earlier planets are marked cleared)  --dif 0|1|2
//            --skill mix|perfect|good|miss  --cards best|first|random (first/random = ignores LINK/card choice)  --json out.json  --headed  --verbose
//            --build blitz|bastion  pick a build and auto-deck for it (needs --q 'build=1')
//            --q 'star=1'  URL query, to measure a feature that sits behind a URL switch
//            --batch N  run N fight steps per browser round-trip (faster)
//            --boss [0.7]  boss-only runs (planet map skipped, team starts at 70% HP) to measure boss win rate quickly
//            --bal '{"h":{"boss":2},"d":{"boss":.7}}'   override BAL (foe HP/damage multipliers per room type) for tuning
// Exit code 1 if any run had a JS error or a softlock.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
let pw;try{pw=req('playwright')}catch(e){try{pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}catch(e2){console.error('Playwright not found: npm i -D playwright (or npm i -g playwright)');process.exit(2)}}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const A=process.argv.slice(2),opt=k=>{const i=A.indexOf('--'+k);return i<0?null:(A[i+1]&&!A[i+1].startsWith('--')?A[i+1]:true)};
const RUNS=+(opt('runs')||5),PLANET=+(opt('planet')||0),DIF=+(opt('dif')||0),SKILL=opt('skill')||'mix',CARDS=opt('cards')||'best',VERB=!!opt('verbose');
const BATCH=Math.max(1,+(opt('batch')||1));// fight steps per browser round-trip (faster, same sim)
const BOSS=opt('boss')?(opt('boss')===true?.7:+opt('boss')):0;// --boss [hpFrac]: skip the map, fight only the planet boss starting at that HP share (default 70%)
const MAXSTEPS=+(opt('steps')||60000),FIGHT_LIMIT=+(opt('fightlimit')||900);// sim seconds before a fight counts as stuck

// --- tiny static server ---
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.mp4':'video/mp4','.wav':'audio/wav'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL_=`http://127.0.0.1:${srv.address().port}/index.html${opt('q')&&opt('q')!==true?'?'+opt('q'):''}`;// --q 'hud=3&star=1': URL switches to test

const launch={headless:!opt('headed'),args:['--autoplay-policy=no-user-gesture-required','--mute-audio']};
let browser;try{browser=await pw.chromium.launch(launch)}catch(e){browser=await pw.chromium.launch({...launch,channel:'chrome'})}

// One bot step, run inside the page. Returns a small state snapshot.
const STEP=async({skill,cards})=>{
 const S=window.__S(),out=()=>{const s=window.__S(),F=s.f;return{scr:s.screen,busy:!!s.busy,room:s.run&&s.run.room,ft:F&&F.time,php:F&&F.p.hp,fhp:F&&F.foe.hp,fmax:F&&F.foe.max,ftype:F&&F.type,foe:F&&F.foe.name,en:F&&F.p.en,hand:F&&F.p.hand.join(','),done:!!s.done,camp:!!s.camp,x:F?{swU:F.swU||0,odMax:F.odMax||0,burst:F.burst||0,rN:F.rN||0,nova:F.zd?F.zd.n:0,dkN:F.dkN||0,dkS:F.dkS||0,zm:F.zd?F.zd.mult:0,rcpD:Math.round(F.rcpD||0),novaD:Math.round(F.novaD||0),ewG:F.ewG||0,ewU:F.ewU||0,od:F.od||0,brkN:F.brkN||0,ds:window.__ds||{},pl:F.p.st.atk+F.p.st.def+F.p.st.sup,lk:F.p.st.link}:null,clone:window.__P.camp.clone,clr:window.__P.camp.clear.length}};
 window.__auto=skill;
 if(S.screen==='fight'&&S.f){
  if(S.les){await window.__act('lesnext',{});return out()}
  if(S.paused){S.paused=false}
  if(!S.busy){const p=S.f.p;if(S.run&&S.run.sync>=100)await window.__act('sync',{});if(cards==='best'&&window.__swapBest&&!S.busy)window.__swapBest(p);
   const ok=p.hand.map((id,k)=>k).filter(k=>(p.ch[k]||0)>=1),i=cards==='first'?(ok.length?ok[0]:-1):cards==='random'?(ok.length?ok[Math.floor(Math.random()*ok.length)]:-1):window.__best(p);if(i>=0&&(p.en||0)>=0)await window.__act('play',{i:String(i)});}
  window.__tick(0.1);window.__check&&0;return out()}
 const vis=el=>!el.disabled&&el.offsetParent!==null;
 const btns=[...document.querySelectorAll('#app [data-a],#app ~ * [data-a]')].filter(vis);
 const pr=['sskip','snext','tutnext','tutgo','lesnext','capclose','choose','take','heal','cnode','enter','skip','remove','sv_no','closehelp','home'];
 for(const a of pr){const c=btns.filter(b=>b.dataset.a===a);if(!c.length)continue;const b=c[Math.floor(Math.random()*c.length)];await window.__act(a,{...b.dataset});return{...out(),click:a}}
 return{...out(),click:null,btns:btns.map(b=>b.dataset.a).slice(0,20)}};

async function oneRun(n){
 const ctx=await browser.newContext({viewport:{width:1280,height:720}}),page=await ctx.newPage(),errs=[];
 page.on('pageerror',e=>errs.push('pageerror: '+(e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 page.on('console',m=>{if(m.type()==='error'){const t=m.text();if(!/Failed to load resource|net::ERR|play\(\)|NotAllowedError|AudioContext/i.test(t))errs.push('console.error: '+t)}else if(m.type()==='warning'&&/^(tick|gun)\b/.test(m.text()))errs.push('caught: '+m.text())});
 await page.addInitScript(([sk,bal])=>{if(bal)window.__BAL=JSON.parse(bal);window.__auto=sk;try{localStorage.clear();localStorage.setItem('ddr3-prof',JSON.stringify({tut:1,tutP:3,fw:9,tips:{gun:1,am:1,dg:1}}))}catch(e){}},[SKILL,opt('bal')||'']);
 await page.goto(URL_,{waitUntil:'load'});await page.waitForFunction(()=>window.__S&&window.__act,null,{timeout:20000});
 const start=await page.evaluate(({pl,dif,boss,bld})=>{const P=window.__P,ids=(typeof PLANETS!=='undefined'?PLANETS:[]).map(p=>p.id);for(let i=0;i<pl;i++)if(ids[i]&&!P.camp.clear.includes(ids[i]))P.camp.clear.push(ids[i]);P.camp.open=1;if(bld&&window.__autoDeck){P.build=bld;P.deck=window.__autoDeck(bld==='blitz'?'atk':bld==='bastion'?'def':'bal')}window.__act('camp',{p:String(pl),d:String(dif)});const R=window.__S().run;if(boss&&R&&R.G){R.G=[R.G[R.G.length-1]];R.hp=Math.round(R.max*boss)}return{planet:ids[pl]||pl,ok:window.__S().screen!=='title'}},{bld:opt('build')&&opt('build')!==true?opt('build'):'',pl:PLANET,dif:DIF,boss:BOSS});
 if(!start.ok){console.error('planet '+PLANET+' could not start (locked: coming soon, or out of range)');process.exit(2)}
 const R={run:n,planet:start.planet,fights:[],result:null,errors:errs,softlock:null,steps:0};
 let last='',same=0,cur=null;
 for(let i=0;i<MAXSTEPS;i++){
  let st;try{st=await page.evaluate(async([src,a,n])=>{const f=eval('('+src+')');let r=await f(a);for(let k=1;k<n&&r.scr==='fight'&&!r.busy&&r.php>0&&r.fhp>0;k++){const q=await f(a);if(q.scr!=='fight'||q.foe!==r.foe||q.room!==r.room){r=q;break}r=q}return r},[STEP.toString(),{skill:SKILL,cards:CARDS},BATCH])}catch(e){errs.push('bot: '+e.message.split('\n')[0]);break}
  R.steps=i;
  if(i===0){R.clone0=st.clone;R.clr0=st.clr}
  if(st.scr==='fight'){if(!cur||cur.foe!==st.foe||cur.room!==st.room){if(cur)cur.win=true;cur={foe:st.foe,type:st.ftype,room:st.room,t:0,win:null};R.fights.push(cur)}cur.t=st.ft;cur.php=st.php;cur.fhp=st.fhp;if(st.x)cur.x=st.x;cur.fmax=st.fmax;
   if(st.ft>FIGHT_LIMIT){R.softlock=`fight vs ${st.foe} past ${FIGHT_LIMIT}s (foe ${Math.round(st.fhp)}/${st.fmax}, you ${st.php})`;break}}
  if(st.clr>R.clr0){R.result='win';break}if(st.clone>R.clone0){R.result='lose';break}
  const sig=JSON.stringify([st.scr,st.busy,st.room,st.ft,st.php,st.fhp,st.hand,st.click]);
  if(sig===last){if(++same>(st.scr==='fight'?50:30)){R.softlock=`stuck on '${st.scr}' busy=${st.busy} buttons=[${(st.btns||[]).join(',')}]`;break}}else{same=0;last=sig}
  if(VERB&&i%200===0)console.log(n,i,JSON.stringify(st));
 }
 if(!R.result&&!R.softlock)R.softlock='step limit reached';
 if(cur&&cur.win===null)cur.win=R.result==='win';
 await ctx.close();return R}

const all=[];for(let n=1;n<=RUNS;n++){const r=await oneRun(n);all.push(r);
 const w=r.fights.filter(f=>f.win).length;console.log(`run ${n}: ${r.softlock?'SOFTLOCK':r.result} · fights won ${w}/${r.fights.length} · errors ${r.errors.length}${r.softlock?' · '+r.softlock:''}`);r.errors.slice(0,3).forEach(e=>console.log('   ',e.slice(0,300)))}
await browser.close();srv.close();
// --- summary ---
const by={};for(const r of all)for(const f of r.fights){const k=f.type+' · '+f.foe;const b=by[k]||(by[k]={n:0,w:0,t:0,hp:0});b.n++;b.w+=f.win?1:0;b.t+=f.t||0;b.hp+=f.win?f.php:0}
console.log(`\n=== ${RUNS} runs · planet ${PLANET} · dif ${DIF} · skill ${SKILL} ===`);
console.log(`runs won ${all.filter(r=>r.result==='win').length}/${RUNS} · softlocks ${all.filter(r=>r.softlock).length} · runs with JS errors ${all.filter(r=>r.errors.length).length}`);
console.log('fight                                   n   win%   avg sec   avg HP left on win');
for(const [k,b] of Object.entries(by).sort())console.log(k.padEnd(38).slice(0,38),String(b.n).padStart(3),String(Math.round(b.w/b.n*100)).padStart(6),String(Math.round(b.t/b.n)).padStart(9),String(b.w?Math.round(b.hp/b.w):'-').padStart(10));
const errs=[...new Set(all.flatMap(r=>r.errors))];if(errs.length){console.log('\nUnique errors:');errs.forEach(e=>console.log(' -',e.slice(0,400)))}
const j=opt('json');if(j)fs.writeFileSync(j,JSON.stringify(all,null,1));
process.exit(all.some(r=>r.softlock||r.errors.length)?1:0);
