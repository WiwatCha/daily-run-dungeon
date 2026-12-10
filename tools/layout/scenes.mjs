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
