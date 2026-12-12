// Beat audit (TUM 12 Dec: "I never feel the parries are on the music beat").
// Plays real fights headless with music on, never touches the controls, and measures every QTE strike moment
// (js/qte.js reports each planned strike = centre of its PERFECT window through window.__qxStrike)
// against the music: distance to the nearest beat of js/beats.js. PASS = median |offset| <= 30 ms and 90% <= 60 ms.
//   node tools/playtest/beat-audit.mjs [--root <repo dir>] [--secs 70] [--types fight,elite,boss]
//   --synth : pause the fight and fire each QTE kind straight at js/qte.js many times (parry / ranged / lane dodge / flurry, normal + slow-mo) = more samples, fast
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const A=process.argv.slice(2),arg=(k,d)=>{const i=A.indexOf(k);return i<0?d:A[i+1]};
const ROOT=path.resolve(arg('--root',path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'))),secs=+arg('--secs',70),SYN=A.includes('--synth'),types=arg('--types','fight,elite,boss').split(',');
const {toFight}=await import(path.join(ROOT,'tools/layout/scenes.mjs'));
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
 s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});if(u==='/js/game.js'){const t=fs.readFileSync(f,'utf8'),i=t.lastIndexOf('}');return s.end(t.slice(0,i)+';window.__ev=s=>eval(s);'+t.slice(i))}fs.createReadStream(f).pipe(s)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const browser=await pw.chromium.launch({headless:true,args:['--autoplay-policy=no-user-gesture-required']});
const HOOK=`(()=>{const R=window.__BR=[];
 /* js/qte.js reports each strike moment (performance.now time) when it plans it; map it onto the music timeline and measure the distance to the nearest beat */
 const near=(k,e)=>{const bm=window.BEATMAP&&BEATMAP[k];if(bm&&bm.b.length>8){let b=1e9;for(const x of bm.b){const d=e-x;if(Math.abs(d)<Math.abs(b))b=d}return b}const B=BEATS[k];if(!B)return null;const g=60000/B[0],f=((e-B[1]*1000)%g+g)%g;return f>g/2?f-g:f};
 window.__qxStrike=(kind,at)=>{const p=MUS.pos&&MUS.pos();if(!p)return;const lp=MLOOP[p.k];let e=p.e+(at-performance.now());if(lp&&e>=lp[1]*1000)e=lp[0]*1000+(e-lp[1]*1000)%((lp[1]-lp[0])*1000);const o=near(p.k,e);if(o==null)return;const q=document.getElementById('qx');try{R.push({k:kind,off:Math.round(kind.endsWith('-ranged')?((o%(window.BEAT.beat()/2))+window.BEAT.beat()*.75)%(window.BEAT.beat()/2)-window.BEAT.beat()/4:o)})}catch(e){R.push({k:"ERR "+e.message,off:0})}/* ranged volleys fire on the half beat */};
 setInterval(()=>{const F=S.f;if(F&&F.p){F.p.hp=F.p.max;F.foe.hp=Math.max(F.foe.hp,F.foe.max*.6)}},400)})()`;
const all=[];
for(const ty of types){const ctx=await browser.newContext({viewport:{width:1366,height:768},locale:'th-TH'}),page=await ctx.newPage();
 try{await toFight(page,`http://127.0.0.1:${srv.address().port}/index.html?hud=3`);await page.waitForTimeout(800);await page.mouse.click(683,40);await page.waitForTimeout(1500);
  await page.evaluate(j=>window.__ev(j),`(()=>{gestured=true;P.music=true;P.mute=false;S.f.type='${ty}';MUS.start(musKind());render()})()`);await page.waitForTimeout(2500);
  await page.evaluate(j=>window.__ev(j),HOOK);const end=Date.now()+secs*1000;
  if(SYN){await page.evaluate(j=>window.__ev(j),`(()=>{S.paused=true;window.__synth=(async()=>{const K=[['parry',{wave:1,blade:1,pred:1,lv:0,n:2}],['parry',{wave:1,blade:1,pred:1,lv:0,n:2,slow:1.6}],['parry',{wave:1,ranged:1,lv:0,n:3}],['dodge',{wave:1,lv:0,n:2,el:0}],['dodge',{wave:1,lv:0,n:1,el:0,slow:1.45}],['ultimate',{flurry:1,n:4,per:MUS.beatPer(700),lead:1100}],['ultimate',{flurry:1,n:4,per:MUS.beatPer(700),lead:1100,slow:1.6}],['ultimate',{flurry:1,mix:1,n:5,per:MUS.beatPer(700),lead:1100}],['ultimate',{dchain:1,n:4,per:MUS.beatPer(700),lead:1200}]];
   for(let r=0;r<${Math.max(1,Math.round(secs/20))};r++)for(const [k,o] of K){await new Promise(z=>setTimeout(z,150+Math.random()*700));await QX.run(k,Object.assign({},o));await new Promise(z=>setTimeout(z,400))}window.__synthDone=1})()})()`);
   await page.waitForFunction(()=>window.__synthDone,null,{timeout:secs*4000})}
  else   while(!SYN&&Date.now()<end){await page.waitForTimeout(600);await page.evaluate(()=>{const bs=[...document.querySelectorAll('[data-a]')];for(const a of ['tutnext','lesnext','tutok','tclose','snext']){const x=bs.find(b=>b.dataset.a===a&&!b.disabled);if(x){x.click();return}}})}
  const r=await page.evaluate(()=>window.__BR),mk=await page.evaluate(j=>window.__ev(j),'MUS.cur&&MUS.cur()');console.log(`${ty.padEnd(5)} music=${mk} strikes=${r.length}`);all.push(...r)}
 catch(e){console.log(`FAIL ${ty}: ${e.message}`)}await ctx.close()}
await browser.close();srv.close();
const by={};for(const r of all)(by[r.k]=by[r.k]||[]).push(Math.abs(r.off));
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1]},p90=a=>{const b=[...a].sort((x,y)=>x-y);return b[Math.floor(b.length*.9)]};
for(const [k,a] of Object.entries(by))console.log(`${k.padEnd(22)} n=${String(a.length).padStart(3)}  median |off| ${String(med(a)).padStart(4)} ms  p90 ${String(p90(a)).padStart(4)} ms`);
const v=all.map(r=>Math.abs(r.off));/* ranged = distance to the nearest half beat */const ok=v.length>0&&med(v)<=30&&p90(v)<=60;console.log(v.length?`\nall n=${v.length} median ${med(v)} ms p90 ${p90(v)} ms -> ${ok?'ON THE BEAT':'OFF THE BEAT'}`:'no strikes measured');process.exit(ok?0:1);
