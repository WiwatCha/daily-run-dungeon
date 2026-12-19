// Three.js experiment: screenshots + frame-rate sample of the 3 scenes, 2D (?three=0) vs 3D (?three=1).
//   node tools/three/shots.mjs [--only pc,iphone] [--scenes stars,fly,flygate,warp,warpgate] [--fps] [--modes 3d,2d,def]
//   def = no ?three= (the default: 3D with auto fallback to 2D when slow; flyfb logs whether it fell back)
// Writes tools/three/out/<size>-<scene>-<2d|3d>.png. --fps samples 4 s of requestAnimationFrame per scene (headless = software GPU,
// so absolute numbers are far below a real phone; compare 2D vs 3D only).
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');const OUT=path.join(ROOT,'tools/three/out');fs.mkdirSync(OUT,{recursive:true});
const A=process.argv.slice(2),arg=k=>{const i=A.indexOf(k);return i<0?null:A[i+1]};const FPS=A.includes('--fps');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg','.mp4':'video/mp4'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(ROOT,u==='/'?'index.html':u);if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);s.end();return}
 let b=fs.readFileSync(f);if(u==='/js/game.js'){const t=b.toString(),i=t.lastIndexOf('}');b=Buffer.from(t.slice(0,i)+';window.__ev=s=>eval(s);'+t.slice(i))}s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(b)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${srv.address().port}/index.html`;
const browser=await pw.chromium.launch({headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
const SIZES=[{k:'pc',w:1920,h:1080,dpr:1},{k:'iphone',w:390,h:844,mobile:true,dpr:3},{k:'land',w:844,h:390,mobile:true,dpr:2}];
const PROFILE=`(()=>{const P=__P;P.tut=1;P.tutP=3;P.fw=9;P.skipTut=1;P.camp=P.camp||{};P.camp.clear=PLANETS.slice(0,3).map(p=>p.id);P.camp.open=4;P.camp.clone=41;P.camp.seen=P.camp.seen||{};PLANETS.forEach(p=>P.camp.seen[p.id]=1);
 Object.keys(CARDS).forEach(id=>{if(!CARDS[id].bf)P.own[id]=1});P.cap='scarlet';P.warpDone=Object.assign(P.warpDone||{},{'0>1':1,'1>2':1,'2>3':1});0})()`;
const FLY=`campStart(0);S.story=null;S.screen='cmap';render();setTimeout(()=>jrFly(null),300)`;
const SC={stars:{js:`S={screen:'stars'};render()`,wait:2500},
 fly:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18',after:`JF&&(JF.st.t=Math.max(JF.st.t,(JF.st.fires&&JF.st.fires[1]?JF.st.fires[1].t-.55:4.2)))`},
 flywarn:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18',after:`JF&&(JF.st.t=(JF.st.fires&&JF.st.fires[0]?JF.st.fires[0].t-1.9:3))`},
 flycut:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18',after:`(()=>{const st=JF.st;const o=st.rocks.find(r=>r.t>5);st.t=o.t-.12;st.x=o.x;st.sl=.3;st.hvf=.42;st.scd=.35;return 0})()`,wait2:260},
 flyls:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18',after:`(()=>{const st=JF.st;const o=st.rocks.find(r=>r.t>5&&!r.dx);st.t=o.t-.14;st.x=o.x;jrCutDown(st);jrCutUp(st);st.lsf=.13;st.lsfHold=1;return 0})()`,wait2:1},
 flyfb:{js:FLY,wait:7000,url:'&ex=0&jrcd=0&jrd=30',log:1,after:`({tfxOn:window.TFX_ON,slow:localStorage.getItem('drf-3dslow'),canv3d:document.querySelectorAll('#jrfly canvas').length,t:JF&&JF.st.t})`,wait2:200},
 flywarp:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18',after:`(()=>{JF.st.t=17.97;window.__jrWH=null;return 0})()`,wait2:1500,seq:[.25,.5,.75,.95,1.05]},
 flychg:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18',after:`(()=>{const st=JF.st;st.chgOn=1;st.chg=.4;return 0})()`,wait2:120},
 flymed:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18',after:`(()=>{const st=JF.st;const m=st.meds[0];st.t=m.t-.7;st.x=m.x>.5?m.x-.2:m.x+.2;return 0})()`,wait2:120},
 flycur:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18&jrsp=cur',after:`(()=>{const st=JF.st;st.ob=st.ob.filter(o=>o.k==='cur');if(!st.ob.length){st.ob=[];return 'none'}const o=st.ob[0];st.t=(o.t||o.t0)-(1.4);st.ban=[{t:st.t+1,k:'cur'}];return 0})()`,wait2:900},
 flybld:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18&jrsp=bld',after:`(()=>{const st=JF.st;st.ob=st.ob.filter(o=>o.k==='bld');if(!st.ob.length){st.ob=[];return 'none'}const o=st.ob[0];st.t=(o.t||o.t0)-(.5);st.ban=[{t:st.t+1,k:'bld'}];return 0})()`,wait2:150},
 flysq:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18&jrsp=sq',after:`(()=>{const st=JF.st;st.ob=st.ob.filter(o=>o.k==='sq');if(!st.ob.length){st.ob=[];return 'none'}const o=st.ob[0];st.t=(o.t||o.t0)-(-1.2);st.ban=[{t:st.t+1,k:'sq'}];return 0})()`,wait2:150},
 flymet:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18&jrsp=met',after:`(()=>{const st=JF.st;st.ob=st.ob.filter(o=>o.k==='met');if(!st.ob.length){st.ob=[];return 'none'}const o=st.ob[0];st.t=(o.t||o.t0)-(1.4);st.ban=[{t:st.t+1,k:'met'}];return 0})()`,wait2:900},
 flyheat:{js:FLY,wait:2600,url:'&ex=0&jrcd=0&jrd=18&jrsp=heat',after:`(()=>{const st=JF.st;st.ob=st.ob.filter(o=>o.k==='heat');if(!st.ob.length){st.ob=[];return 'none'}const o=st.ob[0];st.t=(o.t||o.t0)-(-1.2);st.ban=[{t:st.t+1,k:'heat'}];return 0})()`,wait2:150},
 flycd:{js:FLY,wait:1400,url:'&ex=0&jrd=18',log:1,after:`({t:JF.st.t,cd:+JF.st.cd.toFixed(2),n:JF.st.cdn})`,wait2:1},/* 3-2-1 countdown (TUM 19 Dec): t stays 0 while it runs */
 flycdgo:{js:FLY,wait:3350,url:'&ex=0&jrd=18',log:1,after:`({t:+JF.st.t.toFixed(2),cd:JF.st.cd,hits:JF.st.hits,txt:document.querySelector('.jr-cd').textContent})`,wait2:1},
 flygate:{js:FLY,wait:2200,url:'&ex=0&jrcd=0&jrd=18',after:`JF&&(JF.st.t=16.7)`,wait2:900},
 warp:{js:`P.warpSeen=1;P.warpSeenR={ember:1,cyclone:1,ion:1};warpGo(+(new URLSearchParams(location.search).get('wf')||0),+(new URLSearchParams(location.search).get('wt')||1))`,wait:1500,after:`(()=>{const s=WARP._s();s.launched=1;if(s.state==='idle'){s.state='playing';s.root.classList.remove('ui-open');document.querySelector('.wp-start')&&document.querySelector('.wp-start').classList.add('hide')}s.t=48})()`,wait2:1500},
 warpgate:{js:`P.warpSeen=1;P.warpSeenR={ember:1,cyclone:1,ion:1};warpGo(+(new URLSearchParams(location.search).get('wf')||0),+(new URLSearchParams(location.search).get('wt')||1))`,wait:1500,after:`(()=>{const s=WARP._s();s.launched=1;if(s.state==='idle'){s.state='playing';s.root.classList.remove('ui-open');document.querySelector('.wp-start')&&document.querySelector('.wp-start').classList.add('hide')}s.t=110})()`,wait2:1600}};
const WP=arg('--wp')||'0,1';for(const k of ['warp','warpgate'])SC[k].url='&wf='+WP.split(',')[0]+'&wt='+WP.split(',')[1];
const only=arg('--only'),scs=(arg('--scenes')||Object.keys(SC).join(',')).split(',');const res=[];
for(const sz of SIZES){if(only&&!only.split(',').includes(sz.k))continue;
 for(const mode of (arg('--modes')?arg('--modes').split(','):A.includes('--3d')?['3d']:['3d','2d'])){const ctx=await browser.newContext({viewport:{width:sz.w,height:sz.h},deviceScaleFactor:sz.dpr,isMobile:!!sz.mobile,hasTouch:!!sz.mobile,locale:'th-TH'});
  for(const k of scs){const sc=SC[k];const page=await ctx.newPage();page.on('pageerror',e=>console.log('pageerror',sz.k,k,mode,e.message));
   await page.addInitScript(()=>{try{localStorage.clear();sessionStorage.clear();localStorage.setItem('drf-lang','th');localStorage.setItem('ddr3-gfx','high')}catch(e){}window.__noOpening=1});
   await page.goto(BASE+(mode==='def'?'?x=1':'?three='+(mode==='3d'?1:0))+'&dm=off'+(sc.url||''),{waitUntil:'load'});
   const fr=page.frames().find(f=>f!==page.mainFrame()&&/index\.html/.test(f.url()))||page.mainFrame();await fr.waitForFunction(()=>window.__ev,null,{timeout:30000});
   if(mode!=='2d')await fr.waitForFunction(()=>window.TFX,null,{timeout:30000}).catch(()=>console.log('no TFX',sz.k));
   await fr.evaluate(s=>window.__ev(s),PROFILE);await fr.evaluate(s=>window.__ev(s),sc.js);await page.waitForTimeout(sc.wait);
   if(sc.after){const ar=await fr.evaluate(s=>window.__ev(s),sc.after);if(sc.log)console.log('after',sz.k,k,mode,JSON.stringify(ar));await page.waitForTimeout(sc.wait2==null?400:sc.wait2)}
   await fr.evaluate(()=>document.querySelectorAll('.stip,.softtip,.ftip').forEach(e=>e.remove()));
   if(sc.seq){for(const v of sc.seq){await fr.evaluate(v=>{window.__jrWH=v},v);await page.waitForTimeout(mode==='2d'?300:1200);await page.screenshot({path:path.join(OUT,`${sz.k}-${k}-${v}-${mode}.png`)})}await page.close();continue}
   const f=path.join(OUT,`${sz.k}-${k}${k.startsWith('warp')?'-'+WP.replace(',','to'):''}-${mode}.png`);await page.screenshot({path:f});
   if(FPS){const r=await fr.evaluate(()=>new Promise(res=>{let n=0,t0=performance.now(),ts=[],l=t0;const f=t=>{n++;ts.push(t-l);l=t;if(t-t0<4000)requestAnimationFrame(f);else{ts.sort((a,b)=>a-b);res({fps:+(n/((t-t0)/1000)).toFixed(1),p95:+ts[Math.floor(ts.length*.95)].toFixed(1)})}};requestAnimationFrame(f)}));res.push([sz.k,k,mode,r.fps,r.p95]);console.log(sz.k,k,mode,JSON.stringify(r))}
   else console.log('shot',f);await page.close()}
  await ctx.close()}}
if(FPS)fs.writeFileSync(path.join(OUT,'fps.json'),JSON.stringify(res,null,1));
await browser.close();srv.close();
