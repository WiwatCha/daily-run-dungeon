// Hit-cue audit (TUM 11 Dec: "some attacks show no counter-slash, I just take damage").
// Plays real fights headless, never touches the controls, and checks EVERY enemy hit on the team:
//   - it must come right after a QTE the player could see (#qx on screen with visible cue shapes), or
//   - on planet 1 floor 1 (cards-only floor) after the "team guards by itself" cue (#cue).
// Any hit with no visible cue in the 0.8 s before it = FAIL (exit 1). Also fails on page errors.
//
//   node tools/playtest/hit-cue-audit.mjs                       # pc + iphone, floors 1-3 of planet 1, fight/elite/boss, 70 s each
//   node tools/playtest/hit-cue-audit.mjs --sizes pc --secs 120 --types boss --floors 2
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
import {toFight} from '../layout/scenes.mjs';
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),A=process.argv.slice(2),arg=(k,d)=>{const i=A.indexOf(k);return i<0?d:A[i+1]};
const SIZES={pc:{w:1366,h:768},iphone:{w:390,h:844,m:1},land:{w:844,h:390,m:1}},sizes=arg('--sizes','pc,iphone').split(','),types=arg('--types','fight,elite,boss').split(','),floors=arg('--floors','0,1,2').split(',').map(Number),secs=+arg('--secs',70);
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.webm':'video/webm'};
// the game runs in one block scope: the test server adds a tiny eval hook at its end so the audit can wrap doQTE / FX.me
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
 s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});if(u==='/js/game.js'){const t=fs.readFileSync(f,'utf8'),i=t.lastIndexOf('}');return s.end(t.slice(0,i)+';window.__ev=s=>eval(s);'+t.slice(i))}fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const URL_=`http://127.0.0.1:${srv.address().port}/index.html?hud=3`;
const browser=await pw.chromium.launch({headless:true,args:['--mute-audio']});
const HOOK=`(()=>{const L=window.__QL=[];let cur=null,lastSeen=0;
 const d0=doQTE;doQTE=function(kind,o){o=o||{};const rec={kind,ltr:o.ltr||'',mv:(curMv(S.f.foe)||{}).nm||'',t0:performance.now(),seen:0};cur=rec;L.push(rec);return d0.apply(this,arguments).then(r=>{rec.res=r;rec.t1=performance.now();cur=null;return r})};
 const me0=FX.me;FX.me=function(k,n){if(k==='d')L.push({dmg:n,t:performance.now(),since:Math.round(performance.now()-lastSeen),floor:runFloor(),type:S.f.type,log:S.log.slice(-2).join(' | ').replace(/<[^>]+>/g,'').slice(0,140)});return me0.apply(this,arguments)};
 const vis=e=>{if(!e)return false;const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return r.width>2&&r.height>2&&r.right>0&&r.bottom>0&&r.left<innerWidth&&r.top<innerHeight&&cs.visibility!=='hidden'&&cs.display!=='none'&&+cs.opacity>.05};
 const smp=()=>{const q=document.getElementById('qx');let on=false;if(q){for(const g of q.querySelectorAll('.qxsvg g,.qxsvg path,.qxsvg circle,.qxsvg line'))if(g.getAttribute('opacity')!=='0'&&vis(g)){on=true;break}}
  if(!on){const c=document.getElementById('cue');if(c&&vis(c)&&/🛡/.test(c.textContent))on=true}if(on){lastSeen=performance.now();if(cur)cur.seen=1}requestAnimationFrame(smp)};requestAnimationFrame(smp);
 setInterval(()=>{const F=S.f;if(F&&F.p){F.p.hp=F.p.max;F.foe.hp=Math.max(F.foe.hp,F.foe.max*.6)}},400)})()`;
let bad=0;
for(const sk of sizes)for(const fl of floors)for(const ty of types){const S_=SIZES[sk];
 const ctx=await browser.newContext({viewport:{width:S_.w,height:S_.h},isMobile:!!S_.m,hasTouch:!!S_.m,locale:'th-TH'}),page=await ctx.newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
 try{await toFight(page,URL_);await page.waitForTimeout(800);
  await page.evaluate(j=>window.__ev(j),`(()=>{P.camp.clear=[];S.run.at[0]=${fl};S.f.type='${ty}';render()})()`);await page.evaluate(j=>window.__ev(j),HOOK);
  const end=Date.now()+secs*1000;while(Date.now()<end){await page.waitForTimeout(600);await page.evaluate(()=>{const bs=[...document.querySelectorAll('[data-a]')];for(const a of ['tutnext','lesnext','tutok','tclose','snext']){const x=bs.find(b=>b.dataset.a===a&&!b.disabled);if(x){x.click();return}}})}
  const L=await page.evaluate(()=>window.__QL),hits=L.filter(x=>x.dmg!=null),qs=L.filter(x=>x.kind),blind=hits.filter(h=>h.since>800),unseen=qs.filter(q=>q.res&&!q.seen);
  const ok=!blind.length&&!unseen.length&&!errs.length;if(!ok)bad++;
  console.log(`${ok?'ok  ':'FAIL'} ${sk.padEnd(6)} floor ${fl+1} ${ty.padEnd(5)} ${qs.length} QTEs (${[...new Set(qs.map(q=>q.kind+(q.ltr?':'+q.ltr:'')))].join(' ')}), ${hits.length} hits`);
  for(const h of blind)console.log(`   - hit ${h.dmg} with no visible cue for ${h.since} ms: ${h.log}`);for(const q of unseen)console.log(`   - ${q.kind} "${q.mv}" resolved ${q.res} without any visible cue`);for(const e of errs.slice(0,3))console.log('   - pageerror: '+e)}
 catch(e){bad++;console.log(`FAIL ${sk} floor ${fl+1} ${ty}: ${e.message}`)}await ctx.close()}
await browser.close();srv.close();console.log(bad?`\n${bad} case(s) failed`:'\nEvery enemy hit had a visible cue.');process.exit(bad?1:0);
