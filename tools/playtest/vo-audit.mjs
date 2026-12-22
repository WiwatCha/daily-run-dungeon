// Voice-over audit (TUM 15 Dec: "voice lines go missing from the planet-1 boss on", played on a phone).
// Two parts:
//  1. Static (always): every VO entry in js/story.js must match a real story line word for word and point at a non-empty
//     audio/vo/en/<ID>.mp3; no orphan files. Then a coverage table per scene: V = voiced line, . = not voiced yet
//     (so "not recorded yet" is never confused with "recorded but not playing").
//  2. --live: opens the game in Chromium with the phone-style autoplay rule (sound only right after a tap), taps once,
//     waits, then plays boss scenes with Auto Dialog on, so every line starts WITHOUT a tap (the case that dropped lines).
//     Every voiced line must report ok in voPlay.log, else FAIL.
//
//   node tools/playtest/vo-audit.mjs            # static check + coverage
//   node tools/playtest/vo-audit.mjs --live     # + live playback check (Playwright)
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';import vm from 'node:vm';
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..'),A=process.argv.slice(2);
let bad=0;const fail=m=>{bad++;console.log('FAIL '+m)};

// ---------- 1. static ----------
const src=fs.readFileSync(path.join(ROOT,'js/story.js'),'utf8');
const ctx={window:{},SYS:'sys'};vm.createContext(ctx);
vm.runInContext(src+';this.__o={VO,OPENING,TUTSTORY,PLANETS,EVENTS:typeof EVENTS!=="undefined"?EVENTS:[],DEATH:typeof DEATH!=="undefined"?DEATH:[],WHISPER:typeof WHISPER!=="undefined"?WHISPER:[]}',ctx);
const D=ctx.__o,VO=D.VO,DIR=path.join(ROOT,'audio/vo/en');
const texts=new Set();const walk=v=>{if(typeof v==='string')texts.add(v);else if(Array.isArray(v))v.forEach(walk);else if(v&&typeof v==='object')Object.values(v).forEach(walk)};
walk([D.OPENING,D.TUTSTORY,D.PLANETS,D.EVENTS,D.DEATH,D.WHISPER]);
for(const [k,id] of Object.entries(VO)){
 if(!texts.has(k))fail(`VO ${id}: its Thai key matches no story line (text was edited?): "${k.slice(0,50)}"`);
 const f=path.join(DIR,id+'.mp3');if(!fs.existsSync(f))fail(`VO ${id}: audio/vo/en/${id}.mp3 missing`);else if(fs.statSync(f).size<2000)fail(`VO ${id}: file too small (${fs.statSync(f).size} B)`)}
// other voice languages: the VOREC list in js/i18n.js and the files in audio/vo/<lang>/ must match, and every ID must exist in English
{const im=/const VOREC=(\{[^;]*\});/.exec(fs.readFileSync(path.join(ROOT,'js/i18n.js'),'utf8'));if(!im)fail('VOREC not found in js/i18n.js');
 else for(const [c,ids] of Object.entries(vm.runInNewContext('('+im[1]+')'))){const d=path.join(ROOT,'audio/vo',c),have=fs.existsSync(d)?fs.readdirSync(d).filter(f=>f.endsWith('.mp3')).map(f=>f.slice(0,-4)):[];
  for(const id of ids){if(!have.includes(id))fail(`VOREC ${c}: audio/vo/${c}/${id}.mp3 missing`);if(id!=='crawl'&&!fs.existsSync(path.join(DIR,id+'.mp3'))&&!fs.existsSync(path.join(ROOT,'audio/vo',id+'.mp3')))fail(`VOREC ${c}: ${id} is not a known voice line`)}
  for(const id of have)if(!ids.includes(id))fail(`audio/vo/${c}/${id}.mp3 is not in VOREC (js/i18n.js), so it never plays`);
  console.log(`voice ${c}: ${ids.length} files recorded`)}}
const used=new Set(Object.values(VO));for(const f of fs.readdirSync(DIR))if(f.endsWith('.mp3')&&!used.has(f.slice(0,-4)))console.log(`note: ${f} is not used by any line`);
const spoken=L=>(Array.isArray(L)?L:[]).filter(l=>Array.isArray(l)&&l[0]!=='sys'&&l[0]!=='?'&&typeof l[1]==='string');
const rows=[['opening',D.OPENING]];D.PLANETS.forEach(p=>['pre','win'].forEach(k=>rows.push([p.id+' boss '+k,p[k]])));
let tv=0,tt=0;console.log('\nVoice coverage (V = voiced, . = not voiced yet):');
for(const [n,L] of rows){const s=spoken(L);if(!s.length)continue;const m=s.map(l=>VO[l[1]]?'V':'.').join('');tv+=m.split('V').length-1;tt+=s.length;console.log('  '+n.padEnd(20)+m)}
console.log(`  story scenes: ${tv}/${tt} spoken lines voiced · VO map ${Object.keys(VO).length} entries`);

// ---------- 2. live ----------
if(A.includes('--live')){
 const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
 const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'};
 const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]),f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
  s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});if(u==='/js/game.js'){const t=fs.readFileSync(f,'utf8'),i=t.lastIndexOf('}');return s.end(t.slice(0,i)+';window.__ev=s=>eval(s);'+t.slice(i))}fs.createReadStream(f).pipe(s)});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));
 const browser=await pw.chromium.launch({headless:true,args:['--autoplay-policy=user-gesture-required','--mute-audio']});
 const page=await (await browser.newContext({viewport:{width:1366,height:768},locale:'th-TH'})).newPage(),errs=[];page.on('pageerror',e=>errs.push(e.message));
 await page.goto(`http://127.0.0.1:${srv.address().port}/index.html?sw=0`,{waitUntil:'domcontentloaded'});await page.waitForFunction(()=>window.__ev,null,{timeout:30000});await page.waitForTimeout(1500);
 // the player's first tap wakes the sound (as the title screen does); after that no more taps
 await page.evaluate(()=>document.addEventListener('pointerdown',()=>window.__ev('ac()'),{once:true,capture:true}));await page.mouse.click(5,5);await page.waitForTimeout(6000);
 for(const pi of [0,1,2]){for(const k of ['pre','win']){
  const exp=spoken(D.PLANETS[pi][k]).filter(l=>VO[l[1]]).map(l=>VO[l[1]]);if(!exp.length)continue;
  await page.evaluate(j=>window.__ev(j),`(()=>{voPlay.log=[];P.mute=0;P.autoDlg=1;window.__vd=0;story(PLANETS[${pi}].${k},()=>{window.__vd=1})})()`);
  await page.waitForFunction(()=>window.__ev('window.__vd'),null,{timeout:150000}).catch(()=>{});
  const log=await page.evaluate(()=>window.__voLog()),ok=new Set(log.filter(x=>x.ok).map(x=>x.id)),miss=exp.filter(id=>!ok.has(id));
  const name=`${D.PLANETS[pi].id} boss ${k}`;if(miss.length)fail(`${name}: ${miss.length}/${exp.length} voiced lines did not play: ${miss.map(id=>id+' ('+((log.find(x=>x.id===id)||{}).why||'never tried')+')').join(', ')}`);else console.log(`ok   ${name}: ${exp.length}/${exp.length} voiced lines played with no tap`)}}
 for(const e of errs.slice(0,3))fail('pageerror: '+e);
 await browser.close();srv.close()}
console.log(bad?`\n${bad} problem(s)`:'\nVoice-over OK.');process.exit(bad?1:0);
