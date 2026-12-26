// Run with Node and the same Playwright installation as tools/layout/check.mjs.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
import {fileURLToPath} from 'node:url';
import {resolve, sep} from 'node:path';
import {realpath} from 'node:fs/promises';
import {toExplore, startHoardFight, winHoardFight, hoardFrame} from '../layout/scenes.mjs';

const require = createRequire(import.meta.url);
let pw;
try { pw = require('playwright'); }
catch { pw = require(resolve(process.env.NODE_PATH || '/opt/node22/lib/node_modules','playwright')); }

const root = await realpath(fileURLToPath(new URL('../../', import.meta.url)));
const origin = 'http://127.0.0.1:17337';
const url = origin + '/index.html';
const start = Date.now();
const seconds = t => ((Date.now()-t)/1000).toFixed(1);
const watchdog = setTimeout(() => {
  console.error('FAIL suite exceeded 295s');
  process.exit(1);
}, 295000);

// Virtual localhost: no listening socket, external analytics or player profile.
async function assets(route) {
  const u = new URL(route.request().url());
  if (u.origin !== origin) return route.abort();
  try {
    const path = await realpath(resolve(root, '.' + decodeURIComponent(u.pathname)
      + (u.pathname.endsWith('/') ? 'index.html' : '')));
    if (!path.startsWith(root + sep)) return route.abort();
    await route.fulfill({path});
  } catch {
    await route.fulfill({status:404, body:'missing asset'}).catch(() => {});
  }
}

async function map(page) {
  await page.waitForFunction(() => window.__S?.().screen === 'cmap'
    && window.__S().run?.ex && document.querySelector('#exv'));
  assert.equal(await page.evaluate(() => window.__S().run.pi), 0);
}

async function terminal(page, expected) {
  await page.waitForFunction(screen => {
    if (window.__S().screen === screen) return true;
    document.querySelector('#app [data-a=sskip], #app [data-a=giveup]')?.click();
    return false;
  }, expected, {polling:200});
  await page.waitForSelector('#hoardfr', {state:'detached'});
  assert.ok(!hoardFrame(page), 'fight frame still attached');
}

async function result(page, win) {
  await terminal(page, 'cend');
  await page.locator(win ? '#app .pcb' : '#app .mf').waitFor();
  const s = await page.evaluate(() => {
    const {done,alive,run} = window.__S();
    return {done:!!done,alive:!!alive,hp:run.hp};
  });
  assert.ok(s.done && s.alive === win, JSON.stringify(s));
  if (!win) assert.equal(s.hp, 0);
}

async function power(page) {
  const before = await page.evaluate(() => window.__S().run.chips || []);
  const fr = await startHoardFight(page,'fight');
  await winHoardFight(page,fr);
  await map(page);
  await page.locator('.ex-orb').first().waitFor();
  const key = await page.evaluate(() => {
    const x = window.__S().run.ex;
    if (x.orbs.length !== 1 || !x.orbs[0].k.length) throw Error('missing reward');
    // Move only the avatar. The real map tick must award and persist the chip.
    const {k,p} = x.orbs[0];
    x.p = p[0].slice();
    return k[0];
  });
  await page.waitForFunction(() => window.__S().run.ex.orbs.length === 0);
  await map(page);
  const actual = await page.evaluate(() => [
    window.__S().run.chips, JSON.parse(localStorage.getItem('ddr3-autorun')).run.chips
  ]);
  checkReward(actual,before,key);
}

function checkReward(actual,before,key) {
  for (const chips of actual) assert.deepEqual(chips,[...before,key]);
}

async function defeat(page) {
  const fr = await startHoardFight(page,'fight');
  await fr.evaluate(() => {
    const t = window.__hoardT;
    t.P.hp = 1;
    t.P.inv = 0;
    t.hurt('bullet');
  });
  await result(page,false);
}

async function quit(page) {
  const fr = await startHoardFight(page,'fight');
  await fr.locator('#pzb').click();
  await fr.locator('#pzx').click();
  await fr.locator('#pzx.ask').click();
  await terminal(page,'home');
  await page.locator('#app button:visible').first().waitFor();
}

async function duel(page, win) {
  const hp = await page.evaluate(auto => {
    const run = window.__S().run, x = run.ex;
    const o = x.o.find(e => e.t === 'fight' && !e.done && !e.rm);
    // Put an alert foe in slash range without touching it. Use the game's
    // demo input for the win and no input for the loss, never fake done().
    o.x = x.p[0]+110;
    o.y = x.p[1];
    o.sl = 0;
    o.al = 1;
    window.__P.hles = 1;
    const original = window.XDuel;
    window.XDuel = (host,opts,done) => original(host,{...opts,auto},done);
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyF',key:'f'}));
    return run.hp;
  }, win);
  assert.ok(hp > 1);
  await page.waitForFunction(() => !!document.querySelector('.exd')?._d);
  const phase = await page.evaluate(() => {
    const d = document.querySelector('.exd')._d;
    d.manual = true;
    for (let i=0; i<7200; i++) {
      if (['fin','lose'].includes(d.state.ph)) break;
      d.step(1/120,true);
    }
    d.step(1/120,false);
    return d.state.ph;
  });
  assert.equal(phase,win ? 'fin' : 'lose');
  await page.locator('.exd .xskip').click();
  await page.locator('.exd').waitFor({state:'detached'});
  await page.waitForFunction(() => {
    const w = document.querySelector('#hoardfr')?.contentWindow;
    return w?.__hoardT?.E && w.document.querySelector('#ov')?.hidden && !document.querySelector('.exk');
  });
  const expected = hp - (win ? 0 : 1);
  const frame = hoardFrame(page);
  assert.equal(await page.locator('#hoardfr').count(),1);
  assert.equal(await page.evaluate(() => window.__S().run.hp), expected);
  assert.equal(Number(new URL(frame.url()).searchParams.get('php')), expected);
}

async function legacy(page) {
  const seed = await page.evaluate(() => {
    const p = JSON.parse(localStorage.getItem('ddr3-prof'));
    const s = JSON.parse(localStorage.getItem('ddr3-autorun'));
    delete p.exDuel2;
    delete p.exDuelSeen;
    delete s.run.ex.orbs;
    localStorage.setItem('ddr3-prof',JSON.stringify(p));
    localStorage.setItem('ddr3-autorun',JSON.stringify(s));
    return s.seed;
  });
  await page.reload({waitUntil:'load'});
  await page.waitForFunction(() => !!window.__act);
  await page.evaluate(() => window.__act('resume',{}));
  await map(page);
  assert.equal(await page.evaluate(() => window.__S().seed),seed);
  await power(page);
}

async function boss(page) {
  const fr = await startHoardFight(page,'boss');
  await winHoardFight(page,fr);
  await result(page,true);
}

const cases = [
  ['1 power',power,['win']], ['2 defeat',defeat,['loss']], ['3 quit',quit,['quit']],
  ['4a duel win',p=>duel(p,true),[]], ['4b duel loss',p=>duel(p,false),[]],
  ['5 legacy',legacy,['win']], ['6 boss',boss,['win']]
];

async function runCase(browser,viewport,mobile,[name,test,expected]) {
  const ctx = await browser.newContext({viewport,isMobile:mobile,hasTouch:mobile,
    serviceWorkers:'block',locale:'th-TH'});
  const events = [];
  let timer;
  try {
    await ctx.route('**/*', assets);
    const page = await ctx.newPage();
    page.setDefaultTimeout(15000);
    const failure = new Promise((_,reject) => {
      timer = setTimeout(()=>reject(Error('case stuck > 40s')),40000);
      page.on('pageerror',reject);
      page.on('crash',()=>reject(Error('page crashed')));
    });
    await page.exposeFunction('recordResult',v=>events.push(v));
    await page.addInitScript(() => {
      if (window === top) addEventListener('message',({data}) => {
        if (data?.t === 'hoard-end') window.recordResult(data.win ? 'win' : 'loss');
        if (data?.t === 'hoard-quit') window.recordResult('quit');
      });
    });
    await Promise.race([failure,(async()=>{
      await toExplore(page,url);
      await map(page);
      await test(page);
      await page.waitForTimeout(350);
      assert.deepEqual(events,expected,name+' result messages: '+JSON.stringify(events));
    })()]);
  } finally {
    clearTimeout(timer);
    await ctx.close();
  }
}

let browser;
try {
  browser = await pw.chromium.launch({timeout:15000});
  await Promise.all([[1920,1080,false],[390,844,true]].map(async ([width,height,mobile])=>{
    for (const item of cases) {
      const t = Date.now(), label = (mobile?'iPhone':'PC')+' '+item[0];
      try {
        await runCase(browser,{width,height},mobile,item);
        console.log('PASS',label,seconds(t)+'s');
      } catch (error) {
        process.exitCode = 1;
        console.error('FAIL',label,seconds(t)+'s',error.stack);
      }
    }
  }));
} catch (error) {
  process.exitCode = 1;
  console.error('FAIL infrastructure',error.message);
} finally {
  await browser?.close();
  clearTimeout(watchdog);
  console.log('Total',seconds(start)+'s');
}
