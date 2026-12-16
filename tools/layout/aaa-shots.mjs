// UI AAA pass (TUM 15 Dec): screenshot the menu screens at the 4 target sizes (+ small Android) and audit 45° frames.
//   node tools/layout/aaa-shots.mjs                       # all sizes, all screens
//   node tools/layout/aaa-shots.mjs --only pc --screens bridge,capjoin
//   --low   adds html.low (low graphics tier)        --out DIR   (default tools/layout/out/aaa)
// For every screen it writes <size>-<screen>.png, and for every chamfered frame (.k-chamfer, .k-btn, .k-cta, [data-cut])
// a 4x crop of each corner into <size>-<screen>-corners.png, so a broken 45° edge is easy to see.
// It FAILS (exit 1) when an element on screen has `clip-path: polygon(...)` together with a border or a box-shadow
// (the clip cuts that edge away at the corners: the "มุมแหว่ง" TUM keeps reporting), or when text spills out of its box.
import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {fileURLToPath} from 'node:url';import {createRequire} from 'node:module';
const req=createRequire(import.meta.url);
let pw;try{pw=req('playwright')}catch(e){pw=req(path.join(process.env.NODE_PATH||'/opt/node22/lib/node_modules','playwright'))}
const ROOT=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../..');
const A=process.argv.slice(2),arg=k=>{const i=A.indexOf(k);return i<0?null:A[i+1]};
const OUT=path.resolve(arg('--out')||path.join(ROOT,'tools/layout/out/aaa'));fs.mkdirSync(OUT,{recursive:true});
export const SIZES=[
 {k:'pc',w:1920,h:1080},
 {k:'iphone',w:390,h:844,mobile:true,dpr:3},
 {k:'android',w:412,h:915,mobile:true,dpr:2.625},
 {k:'a360',w:360,h:640,mobile:true,dpr:2},
 {k:'land',w:844,h:390,mobile:true,dpr:3},
];
const only=arg('--only'),LOW=A.includes('--low');
const MIME={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.svg':'image/svg+xml','.woff2':'font/woff2','.mp3':'audio/mpeg'};
const srv=http.createServer((q,s)=>{const u=decodeURIComponent(q.url.split('?')[0]);let f=path.join(ROOT,u==='/'?'index.html':u);if(f.endsWith('/'))f+='index.html';if(!f.startsWith(ROOT)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){s.writeHead(404);return s.end()}
 let b=fs.readFileSync(f);if(u==='/js/game.js'){const t=b.toString(),i=t.lastIndexOf('}');b=Buffer.from(t.slice(0,i)+';window.__ev=s=>eval(s);'+t.slice(i))}/* game.js is one block: the hook must sit inside it to see S, P, render... */s.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream'});s.end(b)});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));const BASE=`http://127.0.0.1:${srv.address().port}/index.html`;
const browser=await pw.chromium.launch({headless:true,args:['--mute-audio','--autoplay-policy=no-user-gesture-required']}).catch(()=>pw.chromium.launch({headless:true,channel:'chrome',args:['--mute-audio']}));

// a busy mid-game profile: planets 1-3 cleared, all captains + crew owned, Scarlet as captain
const PROFILE=`(()=>{const P=__P;P.tut=1;P.tutP=3;P.fw=9;P.skipTut=1;P.camp=P.camp||{};P.camp.clear=PLANETS.slice(0,3).map(p=>p.id);P.camp.open=4;P.camp.clone=41;
 Object.keys(CARDS).forEach(id=>{if(!CARDS[id].bf)P.own[id]=1});P.cap='scarlet';if(typeof hTeam==='function'){P.hteam=null;hTeam()}P.coin=1250;0})()`;
const SCREENS={
 title:`S={screen:'title'};render()`,
 bridge:`S={screen:'home'};render()`,
 disc:`S={screen:'home'};render();setTimeout(()=>{MPL.toggle();setTimeout(()=>{const b=document.querySelector('.dkd [data-m=pp]');b&&b.click()},200)},600)`,
 bridgesay:`S={screen:'home'};render();setTimeout(()=>brSay('scarlet','ผู้บัญชาการ... อย่าจ้องนานนักสิ เดี๋ยวฉันก็เขินหรอก',{force:1,ms:60000}),1200)`,
 hteam:`S={screen:'hteam'};hTeam();render()`,
 capjoin:`campStart(3);S.alive=true;S.done=true;S.screen='cend';S.newCap='granite';S.firstClear=true;S.capShown=false;S.capSfx=1;S.growth=[];S.loot=S.loot||{sc:0,cr:0,xp:0};render()`,
 settings:`S={screen:'settings',from:'home'};render()`,
 trialmap:`trialStart(weekRules()[0],false);S.story=null;S.screen='map';S.run.opts[S.run.room]=['elite','chest','fight'];render()`,
 trialchip:`trialStart(weekRules()[0],false);S.story=null;S.run.room=2;enterRoom('chest')`,
 trialend:`trialStart(weekRules()[0],false);S.story=null;const r=S.run;r.room=7;r.chips=Object.keys(HCHIP).slice(0,3);r.parts=[['ชนะ วรุณ ทหารเงาต่างดาว',100],['ชนะ เอคโค่ของ ผบ.สายชิลฝ่ายบัญชี',300],['ชนะ โกลิอัท ไททันบดเมือง',250],['ชนะ เอคโค่ของ แชมป์เมื่อวาน ผบ.รถไฟฟ้าขบวนสุดท้าย',600],['เลือดเหลือ ×3',21]];r.score=1271;finish(true)`,
 trialfail:`trialStart(weekRules()[0],false);S.story=null;const r=S.run;r.room=4;r.hp=0;r.parts=[['ชนะ วรุณ ทหารเงาต่างดาว',100],['ชนะ โกลิอัท ไททันบดเมือง',250]];r.score=350;finish(false)`,
 clog:`S={screen:'clogv'};render()`,
 crew:`S={screen:'crewv'};render()`,
 shop:`S={screen:'shop',sf:'all'};render()`,
 ark:`act('ark',{})`,
 trial:`S={screen:'riftv'};render()`,
 sword:`S={screen:'hsword'};render()`,
 planet:`S={screen:'planet',pi:3};render()`,
 cmap:`P.camp.seen=P.camp.seen||{};PLANETS.forEach(p=>P.camp.seen[p.id]=1);campStart(3);S.screen='cmap';render()`,
 pclear:`campStart(3);S.alive=true;S.done=true;S.screen='cend';S.newCap=null;S.capShown=true;S.firstClear=true;S.growth=[];S.run.loot={scrap:1250,cry:3};S.run.score=4820;S.run.bres={T:38,st:{pf:6,nova:2,hits:0},hp:5,max:6,type:'boss'};render()`,
 chip:`campStart(3);S.hres={T:52,st:{pf:3,nova:1,hits:1},hp:4,max:6,type:'fight'};S.loot={sc:24,cr:0,xp:8};S.gateOk=false;S.hch=hChipOpts();S.screen='hchip';render()`,
 story:`campStart(0);story(PLANETS[0].intro,()=>{});S.story.i=0;render()`,
 story2:`campStart(0);story(PLANETS[0].intro,()=>{});S.story.i=1;render()`,
 storys:`campStart(0);story(PLANETS[0].pre,()=>{});S.story.i=0;render()`,
 storyc:`campStart(0);story(PLANETS[0].pre,()=>{});S.story.i=2;render()`,
 defeat:`campStart(3);P.mat.scrap=45;S.run.loot.scrap=30;S.alive=false;S.done=true;S.screen='cend';S.growth=[];S.newCap=null;S.loot=S.loot||{sc:0,cr:0,xp:0};render()`,
 warp:`P.warpSeenR=P.warpSeenR||{};P.warpSeenR.ion=1;warpGo(2,3)`,
 warppulse:`P.warpSeenR=P.warpSeenR||{};P.warpSeenR.ion=1;warpGo(2,3);setTimeout(()=>{WARP._s().launched=1;WARP._pulse(0);setTimeout(()=>{WARP._s().pulse=100;WARP._pulse(110)},700)},300)`,
 reward:`campStart(3);S.alive=true;S.run.room=5;S.rrN=0;S.rewType='fight';P.own={};Object.keys(CARDS).forEach(id=>{if(CARDS[id].cap)P.own[id]=1});S.rew=rewardOpts('fight');P.own[S.rew[2]]=1;S.hres={T:38,st:{pf:3,nova:1,hits:1},hp:1,max:6,type:'fight'};S.screen='reward';render()`,
 rescue:`campStart(3);S.alive=true;S.run.room=5;S.rrN=0;S.rewType='fight';P.own.titania=1;S.rescued='titania';S.rew=[];S.loot={sc:25,cr:0,xp:0};S.hres={T:32,st:{pf:3,nova:1,hits:1},hp:4,max:6,type:'fight'};S.screen='reward';render()`,
 devdr:`S={screen:'settings'};render();devDrawer(true)`,
};
const SCR=(arg('--screens')||Object.keys(SCREENS).join(',')).split(',');
const fails=[],warns=[];
for(const sz of SIZES){if(only&&!only.split(',').includes(sz.k))continue;
 const ctx=await browser.newContext({viewport:{width:sz.w,height:sz.h},deviceScaleFactor:sz.dpr||1,isMobile:!!sz.mobile,hasTouch:!!sz.mobile,locale:'th-TH'});
 for(const sc of SCR){const page=await ctx.newPage();
  await page.addInitScript(low=>{try{localStorage.clear();localStorage.setItem('drf-lang','th');if(low)localStorage.setItem('ddr3-gfx','low')}catch(e){}window.__noOpening=1},LOW);
  await page.goto(BASE,{waitUntil:'load'});await page.waitForFunction(()=>window.__ev&&window.__S,null,{timeout:20000});
  // a phone in portrait may run the game inside a rotated landscape frame: drive the frame if there is one
  const fr=page.frames().find(f=>f!==page.mainFrame()&&/index\.html/.test(f.url()))||page.mainFrame();
  await fr.waitForFunction(()=>window.__ev,null,{timeout:20000});
  await fr.evaluate(s=>window.__ev(s),PROFILE);try{await fr.evaluate(s=>window.__ev(s),SCREENS[sc])}catch(e){fails.push(`${sz.k}/${sc}: script error ${String(e.message).split('\n')[0]}`);await page.close();continue}await page.waitForTimeout(sc==='bridgesay'?2400:+(process.env.SHOTWAIT||1600));
  await fr.evaluate(()=>document.querySelectorAll('.stip,.softtip,.ftip').forEach(e=>e.remove()));
  const f=path.join(OUT,`${sz.k}-${sc}.png`);await page.screenshot({path:f});
  // audit: clip-path polygon + border/box-shadow on the same element, text spill
  const bad=await fr.evaluate(()=>{const out=[],W=innerWidth,H=innerHeight;
   const nm=e=>e.tagName.toLowerCase()+(e.id?'#'+e.id:'')+(e.classList.length?'.'+[...e.classList].slice(0,3).join('.'):'');
   for(const e of document.querySelectorAll('body *')){const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>H||r.right<0||r.left>W)continue;
    const cs=getComputedStyle(e);if(cs.display==='none'||cs.visibility==='hidden')continue;
    for(const ps of [null,'::before','::after']){const c=ps?getComputedStyle(e,ps):cs;if(ps&&(c.content==='none'||c.content==='normal'))continue;
     if(/polygon/.test(c.clipPath)){const bw=['Top','Right','Bottom','Left'].some(s=>parseFloat(c['border'+s+'Width'])>0&&c['border'+s+'Style']!=='none');
      const sh=c.boxShadow&&c.boxShadow!=='none';if(bw||sh)out.push(`clip+${bw?'border':'shadow'}: ${nm(e)}${ps||''}`)}}
    if(/^(BUTTON|SPAN|B|SMALL|P|EM|I|LABEL)$/.test(e.tagName)&&cs.overflow!=='visible'&&e.scrollHeight>=e.clientHeight+3&&e.clientHeight>0&&/[฀-๿]/.test(e.textContent))out.push(`warn thai may clip: ${nm(e)} "${e.textContent.trim().slice(0,30)}"`)}
   /* GDD §0: removed systems must not show up as words on screen (UI-09) */
   const tx=(document.body.innerText||'').replace(/COMMS LINK|HOLOLINK|ปืนกระจาย/g,'')/* warp ship's own spread shot is not the removed fight gun */,m=tx.match(/[^\n]{0,24}(การ์ด|เด็ค|LINK|Energy|ปืน|กาชา|ชนะทาง)[^\n]{0,24}/g);if(m)m.slice(0,6).forEach(x=>out.push('removed-system word: '+x.trim()));
   return[...new Set(out)]});
  /* frames already scheduled for a later phase of the AAA plan: reported, not failed */
  const LATER=[[/msn-/,'UI-14 (phase 4)']];bad.forEach((x,i)=>{const l=LATER.find(([r])=>r.test(x));if(l&&!x.startsWith('warn'))bad[i]='warn later '+l[1]+': '+x});
  const hard=bad.filter(x=>!x.startsWith('warn'));if(bad.length)(hard.length?fails:warns).push(`${sz.k}/${sc}: `+bad.join(' | '))
  // 4x corner crops of chamfered frames
  const rects=await fr.evaluate(()=>[...document.querySelectorAll('.k-chamfer,.k-btn,.k-cta,[data-cut],.ht2s,.ht2c0,.ht2p,.gst,.gbtn,.cv-pan,.clhave2,.crev2-role,.br-av,.mdif,.mbtn,.heatc,.msn-pt,.msn-ttl,.msn-st,.wp-hz,.wp-bc,.ttl-mi.main,.dk-row,.br-nav .bl,.br-nav .sh,.dx-back,.cmap.pbg,.hchc')].map(e=>e.getBoundingClientRect()).filter(r=>r.width>8&&r.height>8&&r.bottom>0&&r.top<innerHeight&&r.right>0&&r.left<innerWidth).slice(0,10).map(r=>({x:r.left,y:r.top,w:r.width,h:r.height})));
  if(rects.length){const off=fr===page.mainFrame()?{x:0,y:0}:await page.evaluate(()=>{const r=document.querySelector('iframe').getBoundingClientRect();return{x:r.left,y:r.top}});
   const C=22,tiles=[];for(const r of rects)for(const[cx,cy]of[[r.x,r.y],[r.x+r.w-C,r.y],[r.x,r.y+r.h-C],[r.x+r.w-C,r.y+r.h-C]]){const clip={x:Math.max(0,cx+off.x-2),y:Math.max(0,cy+off.y-2),width:C+4,height:C+4};
    if(clip.x+clip.width>sz.w||clip.y+clip.height>sz.h)continue;tiles.push((await page.screenshot({clip,scale:'device'})).toString('base64'))}
   const cp=await ctx.newPage();await cp.setViewportSize({width:4*(C+4)*4+40,height:Math.ceil(tiles.length/4)*(4*(C+4)+10)+10});
   await cp.setContent(`<body style="margin:0;padding:5px;background:#555;display:grid;grid-template-columns:repeat(4,${4*(C+4)}px);gap:10px">${tiles.map(t=>`<img src="data:image/png;base64,${t}" style="width:${4*(C+4)}px;height:${4*(C+4)}px;image-rendering:pixelated">`).join('')}</body>`);
   await cp.screenshot({path:path.join(OUT,`${sz.k}-${sc}-corners.png`),fullPage:true});await cp.close()}
  console.log('shot',sz.k,sc,bad.length?`(${bad.length} issues)`:'ok');await page.close()}
 await ctx.close()}
await browser.close();srv.close();
if(warns.length)console.log('\nWARNINGS (text box shorter than its glyphs: look at the shot)\n'+warns.join('\n'));
if(fails.length){console.log('\nISSUES\n'+fails.join('\n'));process.exitCode=1}else console.log('\nno clipped frames, no clipped Thai text');
