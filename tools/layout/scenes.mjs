// Shared helpers for the layout tools: take a headless page from boot to the victory (reward) or
// defeat (cend) screen through a real fight, optionally swapping in the sample data the approved
// mockups use (ui-mockups/antigravity-v2/02-victory-reward.html, 04-defeat.html), so the game and the
// mockup can be compared side by side with the same names and numbers.
export const BOOT_PROFILE={tut:1,tutP:3,fw:9,tips:{gun:1,am:1,dg:1}};

// boot -> first fight of planet 1 (one planet cleared so every optional panel shows)
export async function toFight(page,url){
 await page.addInitScript(p=>{try{localStorage.clear();localStorage.setItem('ddr3-prof',JSON.stringify(p));localStorage.setItem('ddr3-orient','auto')}catch(e){}window.__noOpening=1},BOOT_PROFILE);
 await page.goto(url,{waitUntil:'load'});await page.waitForFunction(()=>window.__S&&window.__act,null,{timeout:20000});
 await page.evaluate(()=>{const P=window.__P;P.camp.clear.push(PLANETS[0].id);P.camp.open=1;P.skipTut=1;window.__act('camp',{p:'0',d:'0'})});
 for(let i=0;i<14;i++){const sc=await page.evaluate(async()=>{if(window.__S().screen==='fight')return 'fight';const bs=[...document.querySelectorAll('#app [data-a]')];for(const a of ['sskip','snext','tutnext','lesnext','capclose','cnode','enter']){const x=bs.find(b=>b.dataset.a===a&&!b.disabled);if(x){await window.__act(a,{...x.dataset});return a}}return window.__S().screen});if(sc==='fight')break;await page.waitForTimeout(350)}
 await page.waitForTimeout(800);
 await page.evaluate(()=>{document.querySelectorAll('.stip,.softtip,.ftip').forEach(e=>e.remove())});
}

// the fight HUD mockup's sample data (01-fight-hud.html): Hornet 482K/602K, CORE BREAK 5/8, O₂ 87%, enrage 75s, IGNIS floor 1/10
export async function mockFight(page){
 await page.evaluate(()=>{const S=window.__S(),F=S.f,f=F.foe,r=S.run;f.name='Hornet · โดรนนักล่า';f.max=Math.round(602000/7919);f.hp=Math.round(482000/7919);f.lag=f.hp;
  f.bmax=8;f.brk=5;r.pi=0;r.at=[0,0];r.o2max=100;r.o2=87;if(isFinite(F.lim))F.time=Math.max(0,F.lim-75);window.__render()});
 await page.waitForTimeout(400);
}

// win the fight and wait until the FINISH! cut-in has played and the reward screen is up
export async function toReward(page,mock){
 await page.evaluate(()=>{const S=window.__S();(S.f.foes||[S.f.foe]).forEach(f=>f.hp=0);S.f.foe.hp=0;window.__check()});
 await page.waitForFunction(()=>window.__S().screen==='reward',null,{timeout:20000});await page.waitForTimeout(1200);
 if(mock)await page.evaluate(()=>{const S=window.__S(),P=window.__P,r=S.run,F=S.f;
  r.pi=0;r.at=[0,0];r.o2max=100;r.o2=93;r.sync=46;r.dif=0;r.heat=[];P.camp.clone=40;// IGNIS · ชั้น 1/10 · V4 · O₂ 93% · SYNC 46%
  F.p.hp=33;F.p.max=56;F.p.lastHero='phobos';F.p.st=Object.assign({},F.p.st,{link:3});F.time=44;F.form=50;// HP 33/56 · MVP Phobos · RANK B · CHAIN 3 · 44s
  S.loot={sc:15,cr:0,xp:0};S.rew=['titania','mercury','makemake'];S.rewPerm=false;S.free=false;S.rescued=null;S.armDrop=null;S.gateOk=null;P.mat.cry=0;window.__render()});
 await page.waitForTimeout(900);
}

// from the reward screen, switch to the defeat screen of the same run (no second fight needed)
export async function toDefeat(page,mock){
 await page.evaluate(m=>{const S=window.__S(),P=window.__P,r=S.run;S.alive=false;S.done=true;S.growth=[];S.newCap=null;S.firstClear=false;S.screen='cend';
  if(m){r.pi=0;r.trail=[[0,0]];P.camp.clone=39;P.camp.frag=1;S.f.foe.name='Hornet';S.f.type='fight';S.tnt=0}// V2 → V3 · 52 HP · floor 1/10 · Hornet
  else{P.camp.clone=Math.max(P.camp.clone||37,38);P.camp.frag=Math.max(P.camp.frag||0,1)}
  window.__render()},!!mock);
 await page.waitForTimeout(1200);
}

// ===== Star Hoard: the fight players really play (20 Dec 2026) =====
// The card fight above (toFight with ?hoard=0, mockFight, toReward, toDefeat) is RETIRED: players never see it.
// Use the helpers below for any check of the fight or the screens after it. See AGENTS.md "Current game vs retired".
// Flow: planet 1 explore map -> object fights in the Star Hoard iframe (proto/star-hoard/, test=1 hook window.__hoardT).
export async function toExplore(page,url){
 await page.addInitScript(p=>{try{if(!sessionStorage.getItem('lay-init')){sessionStorage.setItem('lay-init','1');localStorage.clear();localStorage.setItem('ddr3-prof',JSON.stringify(p));localStorage.setItem('ddr3-orient','auto')}}catch(e){}window.__noOpening=1;
  /* the fight frame gets test=1 so the check can drive it (window.__hoardT) */
  const ts=URLSearchParams.prototype.toString;URLSearchParams.prototype.toString=function(){let s=ts.call(this);if(/(^|&)embed=1/.test(s)&&/(^|&)main=1/.test(s)&&!/(^|&)test=1/.test(s))s+='&test=1';return s}},BOOT_PROFILE);
 await page.goto(url,{waitUntil:'load'});await page.waitForFunction(()=>window.__S&&window.__act,null,{timeout:20000});
 await page.evaluate(()=>{window.__P.camp.open=1;window.__act('camp',{p:'0',d:'0'})});
 for(let i=0;i<10;i++){if(await page.evaluate(()=>window.__S().screen)==='cmap')return;await page.evaluate(()=>{const b=document.querySelector('#app [data-a=sskip]');if(b)b.click()});await page.waitForTimeout(700)}
 throw new Error('explore map (cmap) not reached');
}
export const hoardFrame=page=>page.frames().find(f=>/\/proto\/star-hoard\//.test(f.url()));
// walk to an explore object by type (fight|crew|boss) and start its Star Hoard fight; returns the fight frame once it runs
export async function startHoardFight(page,type){
 await page.evaluate(t=>{const S=window.__S(),o=S.run.ex.o;if(t==='boss')o.forEach(x=>{if(x.seal||x.guard||x.t==='core')x.done=1});const x=o.find(x=>x.t===t&&!x.done);if(!x)throw new Error('no '+t+' on the map');window.__act('exgo',{o:String(x.id)})},type);
 let fr=null;for(let k=0;k<60&&!(fr=hoardFrame(page));k++){await page.waitForTimeout(250);const s=await page.evaluate(()=>{const b=document.querySelector('#app [data-a=sskip]');if(b)b.click();return window.__S().screen});}
 if(!fr)throw new Error('Star Hoard fight frame did not open');
 await fr.waitForSelector('#go',{timeout:20000});await page.waitForTimeout(400);await fr.click('#go');
 await fr.waitForFunction(()=>window.__hoardT&&window.__hoardT.E,null,{timeout:10000});await page.waitForTimeout(1800);
 return fr;
}
// win the running fight and wait until the main game shows the next screen
export async function winHoardFight(page,fr){
 await fr.evaluate(()=>{const T=window.__hoardT;T.foeHit(Math.ceil(T.E.hp)+50,'#fff')});
 for(let k=0;k<60&&hoardFrame(page);k++){await fr.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/ต่อ|NEXT|CONTINUE|ไปต่อ/i.test(b.textContent));if(b)b.click()}).catch(()=>{});await page.waitForTimeout(400)}
 for(let k=0;k<12;k++){const s=await page.evaluate(()=>{const b=document.querySelector('#app [data-a=sskip]');if(b){b.click();return 'story'}return window.__S().screen});if(s!=='story'&&s!=='fight')return s;await page.waitForTimeout(600)}
 return page.evaluate(()=>window.__S().screen);
}
