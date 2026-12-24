// Shared helpers for the layout tools: take a headless page from boot to the planet 1 explore map and through
// real Star Hoard fights (the only fight in the game).
export const BOOT_PROFILE={tut:1,tutP:3,fw:9,tips:{gun:1,am:1,dg:1}};

// ===== Star Hoard: the fight players really play (20 Dec 2026) =====
// The old card-fight scene helpers were removed with the card fight on 20 Dec 2026
// (archived on branch archive/card-fight). Use the helpers below for any check of the fight or the screens after it. See AGENTS.md "Current game vs retired".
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
// Power Up pick page (hchip): Trial / free supply use it; a won plain fight on the map hangs orbs instead (run.ex.orbs)
export async function showChipPage(page){await page.evaluate(()=>{const S=window.__S(),x=S.run.ex;S.hch=(x.orbs&&x.orbs[0]?x.orbs[0].k:['hot','thick','cool']).slice();x.orbs=[];x.hold=0;S.screen='hchip';window.__render()})}
export const hoardFrame=page=>page.frames().find(f=>/\/proto\/star-hoard\//.test(f.url()));
// walk to an explore object by type (fight|crew|boss) and start its Star Hoard fight; returns the fight frame once it runs
export async function startHoardFight(page,type){
 await page.evaluate(t=>{const S=window.__S(),o=S.run.ex.o;if(t==='boss')o.forEach(x=>{if(x.seal||x.guard||x.t==='core')x.done=1});const x=o.find(x=>x.t===t&&!x.done);if(!x)throw new Error('no '+t+' on the map');window.__act('exgo',{o:String(x.id)})},type);
 let fr=null;for(let k=0;k<60&&!(fr=hoardFrame(page));k++){await page.waitForTimeout(250);const s=await page.evaluate(()=>{const b=document.querySelector('#app [data-a=sskip]');if(b)b.click();return window.__S().screen});}
 if(!fr)throw new Error('Star Hoard fight frame did not open');
 /* first fight ever and bosses keep the pre-fight page (#go); every other fight starts by itself under the join (js/src/39y-join.js) */
 await fr.waitForFunction(()=>document.getElementById('go')||window.__hoardT&&window.__hoardT.E,null,{timeout:20000});await page.waitForTimeout(400);
 for(let k=0;k<16&&!await fr.evaluate(()=>{const o=document.getElementById('ov'),g=document.getElementById('go');if(o.hidden)return 1;if(g&&g.offsetParent&&!/[?&]auto=1/.test(location.search))g.click();return 0});k++)await page.waitForTimeout(1200);
 await fr.waitForFunction(()=>window.__hoardT&&window.__hoardT.E,null,{timeout:10000});await page.waitForTimeout(1800);
 return fr;
}
// win the running fight and wait until the main game shows the next screen
export async function winHoardFight(page,fr){
 await fr.evaluate(()=>{const T=window.__hoardT;if(T.S3&&T.S3.on){T.S3.ph=3;T.S3.rc=1}/* Scarlet has 3 bars and one duel per bar: go to the last one */if(T.LS)T.LS.done=1;/* a plain foe would go into its last stand instead of falling */T.foeHit(Math.ceil(T.E.hp)+50,'#fff')});
 for(let k=0;k<60&&hoardFrame(page);k++){await fr.evaluate(()=>{const b=[...document.querySelectorAll('button')].find(b=>b.offsetParent&&/ต่อ|NEXT|CONTINUE|ไปต่อ/i.test(b.textContent));if(b)b.click()}).catch(()=>{});await page.waitForTimeout(400)}
 for(let k=0;k<12;k++){const s=await page.evaluate(()=>{const b=document.querySelector('#app [data-a=sskip]');if(b){b.click();return 'story'}return window.__S().screen});if(s!=='story'&&s!=='fight')return s;await page.waitForTimeout(600)}
 return page.evaluate(()=>window.__S().screen);
}
