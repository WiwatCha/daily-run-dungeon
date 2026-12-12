// Headless playtest bot for Echoes of Lumen.
// Plays whole campaign runs in Chrome with window.__auto set (QTEs auto-resolve, animations skipped,
// the game clock is driven by the bot), then reports JS errors, softlocks and win/loss stats.
//
//   node tools/playtest/bot.mjs                      # 5 runs on planet 0, QTE skill = mix
//   node tools/playtest/bot.mjs --runs 20 --planet 2 --skill perfect
//   node tools/playtest/bot.mjs --quick                                              # v85: the check to run after every balance change (casual + pro, all planets, a few minutes)
//   node tools/playtest/bot.mjs --persona all --device mobile --runs 40 --jobs 4     # v85: human-like players, side by side
//   options: --runs N  --planet N|0,2|all (0-based; earlier planets are marked cleared)  --dif 0|1|2
//            --persona newbie|casual|risky|pro|all (or a,b,c)  human-like player (see PERSONAS below); without it the old --skill bot plays
//            --device pc|mobile  mobile = touch: slower hands, fewer PERFECT (only with --persona)
//            --skill mix|perfect|good|miss  --cards best|first|random (first/random = ignores LINK/card choice)  --json out.json  --headed  --verbose
//            --build blitz|bastion  pick a build and auto-deck for it (needs --q 'build=1')
//            --mult  multiplier combo mode (same as --q 'mult=1')
//            --q 'star=1'  URL query, to measure a feature that sits behind a URL switch
//            --batch N  run N fight steps per browser round-trip (faster)   --jobs N  runs in parallel (default 1)
//            --stop  end a persona early once its fight win% is clearly off target   --paint  draw every frame (slow; --headed implies it)
//            --boss [0.7]  boss-only runs (planet map skipped, team starts at 70% HP) to measure boss win rate quickly
//            --bal '{"h":{"boss":2},"d":{"boss":.7},"ls":.9}'   override BAL (foe HP/damage multipliers per room type; ls = near-death save threshold, 2 = off) for tuning
// Exit code 1 if any run had a JS error or a softlock.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
let pw;try{pw=req('playwright')}catch(e){try{pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}catch(e2){console.error('Playwright not found: npm i -D playwright (or npm i -g playwright)');process.exit(2)}}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const A=process.argv.slice(2),opt=k=>{const i=A.indexOf('--'+k);return i<0?null:(A[i+1]&&!A[i+1].startsWith('--')?A[i+1]:true)};
import os from 'node:os';
const QUICK=!!opt('quick');// v85 --quick: casual + pro, every planet, 60 runs each, all CPU cores, stops a persona early once its fight win% is clearly off target
const RUNS=+(opt('runs')||(QUICK?60:5)),PLS=String(opt('planet')===true||opt('planet')==null?(QUICK?'all':'0'):opt('planet')),DIF=+(opt('dif')||0),SKILL=opt('skill')||'mix',CARDS=opt('cards')||'best',VERB=!!opt('verbose');
const BATCH=Math.max(1,+(opt('batch')||(QUICK?40:1)));// fight steps per browser round-trip (faster, same sim)
const JOBS=Math.max(1,+(opt('jobs')||(QUICK?os.cpus().length:1)));
const TGT={fight:[85,90],boss:[60,70]},STOP=QUICK||!!opt('stop'),STOPMIN=+(opt('stopmin')||20);// --stop: end a persona early when the 95% interval of its fight win% is wholly outside the target (after STOPMIN runs)
const BOSS=opt('boss')?(opt('boss')===true?.7:+opt('boss')):0;// --boss [hpFrac]: skip the map, fight only the planet boss starting at that HP share (default 70%)
let BALJ='';if(opt('bal')){try{BALJ=JSON.stringify(Function('return('+opt('bal')+')')())}catch(e){console.error('--bal is not a valid object: '+e.message);process.exit(2)}}// accepts JS numbers like .7 (plain JSON.parse does not)
const MAXSTEPS=+(opt('steps')||60000),FIGHT_LIMIT=+(opt('fightlimit')||900);// sim seconds before a fight counts as stuck

// ===== v85 personas: how a kind of human plays. All numbers are ASSUMPTIONS until calibrated against real play sessions. =====
// In the game (window.__bot):  q:[P(PERFECT),P(MISS)] on one-shot QTEs (parry/dodge/shoot/flurry beats) · hit: chance per beat (heavy slashes, sigil, ultimate)
//   gun: share of the gun damage a full-time shooter gets · wk: weak-point share · tap: FEVER taps/sec · core: core-interrupt success · od: OVERDRIVE 'never'|'perfect'|'always'
// In the bot:  react: sec to start acting when the counter phase opens · think:[min,max] sec between cards · err: chance of playing a random card instead of the best
//   swap: chance to use the best SWAP when there is one · syncLag: sec the SYNC button sits ready before it is pressed · card:'aggro' = attack card first, shields ignored
//   path: map route 'safe' (rest > event > fight > elite) | 'any' | 'elite' (elite first) · rest: 'heal' | 'boon' | 'smart' (heal under 70% HP)
const PERSONAS={
 newbie:{th:'มือใหม่',q:[.10,.38],hit:.5,gun:.5,wk:.12,tap:3.5,core:.15,od:'never',react:1.5,think:[1.6,3.2],err:.4,swap:0,syncLag:6,path:'safe',rest:'heal'},
 casual:{th:'ทั่วไป',q:[.25,.24],hit:.66,gun:.85,wk:.22,tap:5,core:.3,od:'perfect',react:.8,think:[.9,1.8],err:.15,swap:.5,syncLag:2,path:'any',rest:'smart'},
 risky:{th:'สายเสี่ยง',q:[.35,.26],hit:.7,gun:1,wk:.25,tap:6,core:.35,od:'always',react:.4,think:[.4,.9],err:.1,swap:1,syncLag:0,card:'aggro',path:'elite',rest:'boon'},
 pro:{th:'สายเก่ง',q:[.6,.06],hit:.9,gun:1.2,wk:.35,tap:7,core:.6,od:'perfect',react:.3,think:[.35,.7],err:.02,swap:1,syncLag:0,path:'any',rest:'smart'}};
// touch screen: finger hides the target, no hotkeys → fewer PERFECT, a few more misses, slower card picks, weaker gun aim; tapping itself is as fast
const DEVICE={pc:p=>p,mobile:p=>({...p,q:[p.q[0]*.8,Math.min(.8,p.q[1]+.05)],hit:Math.max(.1,p.hit-.05),gun:p.gun*.85,wk:p.wk*.8,core:p.core*.85,react:p.react+.25,think:[p.think[0]+.25,p.think[1]+.35]})};
const DEV=opt('device')||'pc';if(!DEVICE[DEV]){console.error('--device pc|mobile');process.exit(2)}
const PLIST=opt('persona')?(opt('persona')==='all'?Object.keys(PERSONAS):String(opt('persona')).split(',')):QUICK?['casual','pro']:[null];
for(const k of PLIST)if(k&&!PERSONAS[k]){console.error('unknown persona '+k+' · use '+Object.keys(PERSONAS).join('|')+'|all');process.exit(2)}

// --- tiny static server ---
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.mp3':'audio/mpeg','.mp4':'video/mp4','.wav':'audio/wav'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);const f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const QS=[opt('q')&&opt('q')!==true?opt('q'):'',opt('mult')?'mult=1':''].filter(Boolean).join('&'),URL_=`http://127.0.0.1:${srv.address().port}/index.html${QS?'?'+QS:''}`;// --mult: multiplier combo mode (cards pick by js/src/39r-mult.js mcBest)// --q 'hud=3&star=1': URL switches to test

const launch={headless:!opt('headed'),args:['--autoplay-policy=no-user-gesture-required','--mute-audio']};
let browser;try{browser=await pw.chromium.launch(launch)}catch(e){browser=await pw.chromium.launch({...launch,channel:'chrome'})}

// One bot step, run inside the page. Returns a small state snapshot.
const STEP=async({skill,cards,pz})=>{
 const S=window.__S(),out=()=>{const s=window.__S(),F=s.f;if(F&&!F.__id)F.__id=window.__fid=(window.__fid||0)+1;/* v85: one record per fight object; a squad swaps F.foe every assault, so the foe name is not a fight id */return{fid:F?F.__id:0,scr:s.screen,busy:!!s.busy,room:s.run&&s.run.room,ft:F&&F.time,php:F&&F.p.hp,pmax:F&&F.p.max,fhp:F&&F.foe.hp,fmax:F&&F.foe.max,ftype:F&&F.type,foe:F&&F.foe.name,en:F&&F.p.en,hand:F&&F.p.hand.join(','),done:!!s.done,camp:!!s.camp,x:F?{swU:F.swU||0,odMax:F.odMax||0,burst:F.burst||0,rN:F.rN||0,nova:F.zd?F.zd.n:0,dkN:F.dkN||0,dkS:F.dkS||0,zm:F.zd?F.zd.mult:0,rcpD:Math.round(F.rcpD||0),novaD:Math.round(F.novaD||0),ewG:F.ewG||0,ewU:F.ewU||0,od:F.od||0,brkN:F.brkN||0,ls:F.lsN||0,cn:(window.__bt||{}).n||0,ds:window.__ds||{},pl:F.p.st.atk+F.p.st.def+F.p.st.sup,lk:F.p.st.link,mcMax:F.mcMax||0,mcRel:F.mcRel||0,mcD:Math.round(F.mcD||0),mcPur:F.mcPurN||0}:null,clone:window.__P.camp.clone,clr:window.__P.camp.clear.length}};
 window.__auto=skill;const rnd=(a,b)=>a+Math.random()*(b-a);
 if(S.screen==='fight'&&S.f){
  if(S.les){await window.__act('lesnext',{});return out()}
  if(S.paused){S.paused=false}
  if(!S.busy){const F=S.f,p=F.p;
   // v85: a human needs time to see the phase open, read the hand and reach the card (pz = persona); B is this fight's bot memory
   let B=window.__bt;if(!B||B.F!==F)B=window.__bt={F,next:0,ph:'',n:0,sy:null};
   const ph=F.foe.stun?'fever':F.ph;if(pz&&ph!==B.ph){B.ph=ph;if(ph!=='assault')B.next=Math.max(B.next,F.time+pz.react*rnd(.7,1.3))}
   const sy=S.run&&S.run.sync>=100;if(!sy)B.sy=null;else if(B.sy==null)B.sy=F.time;
   if(sy&&(!pz||F.time-B.sy>=pz.syncLag))await window.__act('sync',{});
   if(!S.busy&&(!pz||F.time>=B.next)){
    if(cards==='best'&&window.__swapBest&&(!pz||Math.random()<pz.swap))window.__swapBest(p);
    const ok=p.hand.map((id,k)=>k).filter(k=>(p.ch[k]||0)>=1);let i=cards==='first'?(ok.length?ok[0]:-1):cards==='random'?(ok.length?ok[Math.floor(Math.random()*ok.length)]:-1):window.__best(p);
    if(pz&&ok.length&&i>=0){if(Math.random()<pz.err)i=ok[Math.floor(Math.random()*ok.length)];
     else if(pz.card==='aggro'&&typeof CARDS!=='undefined'&&CARDS[p.hand[i]].role==='def'){const a=ok.find(k=>CARDS[p.hand[k]].role==='atk');if(a!=null)i=a}}
    if(i>=0&&(p.en||0)>=0){const h0=p.hand.join(),e0=p.en;await window.__act('play',{i:String(i)});if(pz){const played=p.hand.join()!==h0||p.en!==e0;if(played)B.n++;B.next=F.time+(played?rnd(pz.think[0],pz.think[1]):.3)}}}}
  window.__tick(0.1);return out()}
 const vis=el=>!el.disabled&&el.offsetParent!==null;
 const btns=[...document.querySelectorAll('#app [data-a],#app ~ * [data-a]')].filter(vis);
 const pr=['sskip','snext','tutnext','tutgo','lesnext','capclose','choose','take','heal','cnode','enter','skip','remove','sv_no','closehelp','home'];
 if(pz){// v85: rest stop and map route by persona
  const run=S.run,has=a=>btns.find(b=>b.dataset.a===a);
  if(run&&has('heal')&&has('boon')){const a=pz.rest==='boon'||(pz.rest==='smart'&&run.hp>=run.max*.7)?'boon':'heal';await window.__act(a,{...has(a).dataset});return{...out(),click:a}}
  const cn=btns.filter(b=>b.dataset.a==='cnode');
  if(run&&run.G&&cn.length>1&&pz.path!=='any'){const rank=pz.path==='elite'?['elite','crew','fight','gate','event','rest']:['rest','event','gate','crew','fight','elite'];
   const sc=b=>{const n=(run.G[+b.dataset.k]||[])[+b.dataset.j],r=rank.indexOf(n&&n.t);return r<0?9:r};const b=cn.slice().sort((x,y)=>sc(x)-sc(y))[0];await window.__act('cnode',{...b.dataset});return{...out(),click:'cnode'}}}
 for(const a of pr){const c=btns.filter(b=>b.dataset.a===a);if(!c.length)continue;const b=c[Math.floor(Math.random()*c.length)];await window.__act(a,{...b.dataset});return{...out(),click:a}}
 return{...out(),click:null,btns:btns.map(b=>b.dataset.a).slice(0,20)}};

async function oneRun(n,pk,PLANET){
 const pz=pk?DEVICE[DEV](PERSONAS[pk]):null,skill=pz?'mix':SKILL;
 const ctx=await browser.newContext({viewport:opt('headed')?{width:1280,height:720}:{width:480,height:270}})/* v85: a small headless window halves the paint cost; rules do not depend on size */,page=await ctx.newPage(),errs=[];
 page.on('pageerror',e=>errs.push('pageerror: '+(e.stack||e.message).split('\n').slice(0,3).join(' | ')));
 page.on('console',m=>{if(m.type()==='error'){const t=m.text();if(!/Failed to load resource|net::ERR|play\(\)|NotAllowedError|AudioContext/i.test(t))errs.push('console.error: '+t)}else if(m.type()==='warning'&&/^(tick|gun)\b/.test(m.text()))errs.push('caught: '+m.text())});
 await page.addInitScript(([sk,bal,bot,nr])=>{if(bal)window.__BAL=JSON.parse(bal);window.__auto=sk;if(nr){window.__nr=1;window.requestAnimationFrame=()=>0}/* v85 fast mode: no fight repaints and no animation frames (Pixi and FX loops stay idle); --paint or --headed turns it off */if(bot)window.__bot=bot;try{localStorage.clear();localStorage.setItem('ddr3-prof',JSON.stringify({tut:1,tutP:3,fw:9,tips:{gun:1,am:1,dg:1}}))}catch(e){}},[skill,BALJ,pz,!opt('headed')&&!opt('paint')]);
 await page.goto(URL_,{waitUntil:'load'});await page.waitForFunction(()=>window.__S&&window.__act,null,{timeout:20000});
 const start=await page.evaluate(({pl,dif,boss,bld})=>{const P=window.__P,ids=(typeof PLANETS!=='undefined'?PLANETS:[]).map(p=>p.id);for(let i=0;i<pl;i++)if(ids[i]&&!P.camp.clear.includes(ids[i]))P.camp.clear.push(ids[i]);P.camp.open=1;if(bld&&window.__autoDeck){P.build=bld;P.deck=window.__autoDeck(bld==='blitz'?'atk':bld==='bastion'?'def':'bal')}window.__act('camp',{p:String(pl),d:String(dif)});const R=window.__S().run;if(boss&&R&&R.G){R.G=[R.G[R.G.length-1]];R.hp=Math.round(R.max*boss)}return{planet:ids[pl]||pl,ok:window.__S().screen!=='title'}},{bld:opt('build')&&opt('build')!==true?opt('build'):'',pl:PLANET,dif:DIF,boss:BOSS});
 if(!start.ok){console.error('planet '+PLANET+' could not start (locked: coming soon, or out of range)');process.exit(2)}
 const R={run:n,persona:pk,planet:start.planet,fights:[],result:null,errors:errs,softlock:null,steps:0};
 let last='',same=0,cur=null;
 for(let i=0;i<MAXSTEPS;i++){
  let st;try{st=await page.evaluate(async([src,a,n])=>{const f=eval('('+src+')');let r=await f(a);for(let k=1;k<n&&r.scr==='fight'&&!r.busy&&r.php>0&&r.fhp>0;k++){const q=await f(a);if(q.scr!=='fight'||q.fid!==r.fid){r=q;break}r=q}return r},[STEP.toString(),{skill,cards:CARDS,pz},BATCH])}catch(e){errs.push('bot: '+e.message.split('\n')[0]);break}
  R.steps=i;
  if(i===0){R.clone0=st.clone;R.clr0=st.clr}
  if(st.scr==='fight'){if(!cur||cur.fid!==st.fid){if(cur)cur.win=true;cur={fid:st.fid,foe:st.foe,type:st.ftype,room:st.room,t:0,win:null,php0:st.php,pmax:st.pmax};R.fights.push(cur)}cur.t=st.ft;cur.php=st.php;cur.fhp=st.fhp;if(st.x)cur.x=st.x;cur.fmax=st.fmax;
   if(st.ft>FIGHT_LIMIT){R.softlock=`fight vs ${st.foe} past ${FIGHT_LIMIT}s (foe ${Math.round(st.fhp)}/${st.fmax}, you ${st.php})`;break}}
  if(st.clr>R.clr0){R.result='win';break}if(st.clone>R.clone0){R.result='lose';break}
  const sig=JSON.stringify([st.scr,st.busy,st.room,st.ft,st.php,st.fhp,st.hand,st.click]);
  if(sig===last){if(++same>(st.scr==='fight'?50:30)){R.softlock=`stuck on '${st.scr}' busy=${st.busy} buttons=[${(st.btns||[]).join(',')}]`;break}}else{same=0;last=sig}
  if(VERB&&i%200===0)console.log(n,i,JSON.stringify(st));
 }
 if(!R.result&&!R.softlock)R.softlock='step limit reached';
 if(cur&&cur.win===null)cur.win=R.result==='win';
 await ctx.close();return R}

// --- summary helpers ---
const pct=(w,n)=>n?Math.round(w/n*100):0,wil=(w,n)=>{const z=1.96,p=w/n,d=1+z*z/n,c=(p+z*z/(2*n))/d,h=z*Math.sqrt(p*(1-p)/n+z*z/(4*n*n))/d;return[(c-h)*100,(c+h)*100]},ci=(w,n)=>n?wil(w,n).map(Math.round).join('-'):'';// Wilson 95%
const TYPES=['fight','elite','ghost','boss'];
function report(all,title){
 const by={},ty={};for(const r of all)for(const f of r.fights){const k=f.type+' · '+f.foe;for(const [o,kk] of [[by,k],[ty,f.type]]){const b=o[kk]||(o[kk]={n:0,w:0,t:0,hp:0,ls:0,cn:0});b.n++;b.w+=f.win?1:0;b.t+=f.t||0;b.hp+=f.win?f.php/(f.pmax||1):0;b.ls+=f.x&&f.x.ls?1:0;b.cn+=f.x?f.x.cn||0:0}}
 console.log(`\n=== ${title} ===`);
 console.log(`runs won ${all.filter(r=>r.result==='win').length}/${all.length} · softlocks ${all.filter(r=>r.softlock).length} · runs with JS errors ${all.filter(r=>r.errors.length).length}`);
 if(VERB||!PLIST[0]){console.log('fight                                   n   win%   avg sec   avg HP% left on win');
  for(const [k,b] of Object.entries(by).sort())console.log(k.padEnd(38).slice(0,38),String(b.n).padStart(3),String(pct(b.w,b.n)).padStart(6),String(Math.round(b.t/b.n)).padStart(9),String(b.w?Math.round(b.hp/b.w*100):'-').padStart(10))}
 console.log('room type     n   win%  (95% CI)   avg sec   HP% left on win   fights saved by near-death %   cards/fight');
 for(const t of TYPES){const b=ty[t];if(!b)continue;console.log(t.padEnd(10),String(b.n).padStart(4),String(pct(b.w,b.n)).padStart(6),('('+ci(b.w,b.n)+')').padStart(10),String(Math.round(b.t/b.n)).padStart(9),String(b.w?Math.round(b.hp/b.w*100):'-').padStart(12),String(pct(b.ls,b.n)).padStart(22),(b.cn/b.n).toFixed(1).padStart(18))}
 return ty}

async function pool(n,fn,stop){const out=[];let next=1;await Promise.all(Array.from({length:Math.min(JOBS,n)},async()=>{while(next<=n&&!(stop&&stop(out.filter(Boolean)))){const i=next++;out[i-1]=await fn(i)}}));return out.filter(Boolean)}
const offTarget=done=>{if(done.length<STOPMIN||BOSS)return false;let w=0,n=0;for(const r of done)for(const f of r.fights)if(f.type==='fight'){n++;w+=f.win?1:0}if(n<40)return false;const [lo,hi]=wil(w,n);return hi<TGT.fight[0]||lo>TGT.fight[1]};
const everything=[],table={},T0=Date.now();
const NPL=await(async()=>{const c=await browser.newContext(),p=await c.newPage();await p.goto(URL_,{waitUntil:'load'});const n=await p.evaluate(()=>(typeof PLANETS!=='undefined'?PLANETS:[]).filter(x=>!x.lock).length);await c.close();return n})();
const PLANETL=PLS==='all'?Array.from({length:NPL},(_,i)=>i):PLS.split(',').map(Number);
for(const PLANET of PLANETL)for(const pk of PLIST){
 const all=await pool(RUNS,async n=>{const r=await oneRun(n,pk,PLANET);const w=r.fights.filter(f=>f.win).length;if((!PLIST[0]&&PLANETL.length<2)||VERB||r.softlock||r.errors.length){console.log(`${pk?pk+' ':''}run ${n}: ${r.softlock?'SOFTLOCK':r.result} · fights won ${w}/${r.fights.length} · errors ${r.errors.length}${r.softlock?' · '+r.softlock:''}`);r.errors.slice(0,3).forEach(e=>console.log('   ',e.slice(0,300)))}return r},STOP?offTarget:null);
 everything.push(...all);
 table[PLANET+'|'+(pk||SKILL)]={pl:PLANET,pk:pk||SKILL,runs:all,ty:report(all,`${all.length} runs${all.length<RUNS?` (stopped early: fight win% clearly off target)`:''} · planet ${PLANET} · dif ${DIF} · ${pk?`persona ${pk} (${PERSONAS[pk].th}) · ${DEV}`:`skill ${SKILL}`}${BOSS?` · boss only from ${BOSS*100}% HP`:''}`)}}
await browser.close();srv.close();
if(PLIST.length>1||PLANETL.length>1){const mark=(t,b)=>{if(!b||!TGT[t])return'';const [lo,hi]=wil(b.w,b.n),p=Math.round(b.w/b.n*100);return p>=TGT[t][0]&&p<=TGT[t][1]?' ok':hi<TGT[t][0]?' LOW':lo>TGT[t][1]?' HIGH':p<TGT[t][0]?' low?':' high?'};// ok = inside target · LOW/HIGH = interval wholly outside · low?/high? = outside but not sure yet
 console.log(`\n=== win% · ${DEV} · targets: fight ${TGT.fight.join('-')}, boss ${TGT.boss.join('-')} · ${Math.round((Date.now()-T0)/1000)} s ===`);console.log('planet persona     '+TYPES.map(t=>t.padStart(17)).join('')+'   run win%');
 for(const v of Object.values(table))console.log(String(v.pl+1).padEnd(7)+v.pk.padEnd(12)+TYPES.map(t=>(v.ty[t]?`${pct(v.ty[t].w,v.ty[t].n)}% n=${v.ty[t].n}${mark(t,v.ty[t])}`:'-').padStart(17)).join('')+String(pct(v.runs.filter(r=>r.result==='win').length,v.runs.length)).padStart(9)+'%')}
const errs=[...new Set(everything.flatMap(r=>r.errors))];if(errs.length){console.log('\nUnique errors:');errs.forEach(e=>console.log(' -',e.slice(0,400)))}
const j=opt('json');if(j)fs.writeFileSync(j,JSON.stringify(everything,null,1));
process.exit(everything.some(r=>r.softlock||r.errors.length)?1:0);
