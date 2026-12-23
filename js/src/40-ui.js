// ----- render -----
const BRI={shop:'<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6z"/><path d="M18 7v6M15 10h6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',home:'<path d="M12 3l9 7v11h-6v-6H9v6H3V10z"/>',stars:'<circle cx="6" cy="17" r="3"/><circle cx="17" cy="7" r="4"/><path d="M8 15l6-6" stroke="currentColor" stroke-width="2" stroke-dasharray="2 2" fill="none"/>',deck:'<path d="M4 5h9v14H4zM15 7h5v12h-5z"/>',ark:'<path d="M12 2l4 8v8l-4 4-4-4v-8zM6 14l-3 5h4zM18 14l3 5h-4z"/>',riftv:'<path d="M12 2a10 10 0 100 20 10 10 0 000-20zm0 4l2 6-2 6-2-6z"/>',crewv:'<path fill-rule="evenodd" d="M5 3h11a3 3 0 013 3v15H8a3 3 0 01-3-3zm3 4v2h8V7zm0 4v2h6v-2z"/>',clogv:'<path fill-rule="evenodd" d="M7 3h10v2h3v3a4 4 0 01-4 4h-.3A5 5 0 0113 14.9V18h3v3H8v-3h3v-3.1A5 5 0 018.3 12H8a4 4 0 01-4-4V5h3zM6 7v1a2 2 0 001 1.7V7zm12 0v2.7A2 2 0 0019 8V7z"/>',gear:'<path d="M19.4 13a7.6 7.6 0 000-2l2.1-1.6-2-3.4-2.5 1a7.3 7.3 0 00-1.7-1L15 3h-4l-.4 2.6a7.3 7.3 0 00-1.7 1l-2.5-1-2 3.4L6.6 11a7.6 7.6 0 000 2l-2.1 1.6 2 3.4 2.5-1c.5.4 1.1.8 1.7 1L11 21h4l.4-2.6c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.4zM13 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z"/>',scrap:'<image href="art/ui_coin.webp" x="-1" y="-1" width="26" height="26"/>',cry:'<image href="art/ui_gem.svg" x="-1" y="0" width="26" height="23.5"/>',go:'<path fill="currentColor" d="M5 4l9 8-9 8V4zm8 0l9 8-9 8V4z"/>',exit:'<path d="M12 4l8 9H4zM4 16h16v3H4z"/>'};
const GCI='<img class="gci" src="art/ui_coin.webp" alt="">';
const bsvg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${BRI[k]}</svg>`;
const backBar=t=>`<div class="bkbar"><button class="btn sm" data-a="${S.from==='title'?'title':'home'}">${S.from==='title'?TX('← กลับ'):TX('← ห้องควบคุม')}</button><b>${E(t)}</b>${S.screen==='settings'?'':`<button class="btn sm bkgear" data-a="settings" aria-label="${TX('ตั้งค่า')}">${bsvg('gear')}</button>`}</div>`;
const tile=(id,o={})=>{const c=CARDS[id],own=P.own[id]||0;return`<button class="tile r${c.r} ${own?'':'lock'} ${o.cls||''}" style="--rc:${RAR[c.r][1]};--c:${ROLE[c.role].h}${o.sq&&typeof HSQ!=='undefined'?`;--sqc:${HSQ[hSq(id)][0]}`:''}" ${o.attr||''} ${o.dis?'disabled':''}>${heroArt(id)}${EL.badge(c.el,'ont')}${own?starsHTML(id)+armChip(id):''}${own&&!o.noi?`<span class="tinfo" data-a="card" data-id="${id}">i</span>`:''}<span class="tr">${RAR[c.r][0]}</span><span class="tn">${c.n}</span>${o.sq&&typeof hEmb!=='undefined'?`${hEmb(hSq(id),'tsq')}<span class="ts tsqn" style="color:${HSQ[hSq(id)][0]}">${E(TX(HSQ[hSq(id)][1]))}</span>`:''}<span class="ts ${o.sq?'tsq0':''}">${own?`Lv${lvl(id)} · ${ROLE[c.role].n}${o.cnt!=null?` · ${o.cnt}`:''}`:TX('ยังไม่มี')}</span></button>`};
// Captain heroines hang out on the bridge next to No.37 and get flustered now and then
const brMates=()=>{const own=CPT_IDS.filter(k=>P.own[k]&&AVM[k]),c=capId();own.sort((a,b)=>(b===c)-(a===c));return own.slice(0,2)};
const SHY=['ห-หันมามองทำไมคะ...','อย่าจ้องนานสิ ผู้บัญชาการ!','...วันนี้ดูดีนะ (พูดเบาๆ)','ไม่ได้เขินนะ! แค่ห้องมันร้อน','ร่างใหม่นี่... ก็ไม่เลวนะ','ถ้าตายอีกรอบ ฉันโกรธจริงนะ!'];
/* TUM 15 Dec: the line is placed by brSay (39u-br-say.js) so it never covers a face, a body or a menu panel; one bubble at a time */
function mateShy(id,force){const el=document.querySelector(`#app .br-mate[data-id="${id}"]`);if(!el||!CARDS[id]||!el.offsetWidth)return;brSay(id,TX(SHY[Math.floor(Math.random()*SHY.length)]),{force,mood:['fluster','flirt','kiss','shy'][Math.floor(Math.random()*4)],ms:3600})}
setInterval(()=>{if(S.screen!=='home'||!document.body||document.body.dataset.view!=='bridge'||document.hidden)return;const m=[...document.querySelectorAll('#app .br-mate')].filter(e=>e.offsetWidth);if(!m.length||Math.random()<.35||brSayBusy())return;mateShy(m[Math.floor(Math.random()*m.length)].dataset.id)},9000);
// Bridge line-up: No.37 + captains at one shared height, side by side (no overlap), below the top panels. Portrait: 1 captain, wide: 2.
function layoutMates(){const st=document.querySelector('#app .br-stage'),c=st&&st.querySelector('.br-c37');if(!st||!c)return;
 const ms=[...st.querySelectorAll('.br-mate')];[c,...ms].forEach(e=>e.style.cssText='');if(!c.offsetWidth)return;
 const B=st.getBoundingClientRect(),cl=st.parentNode.querySelector('.br-colL'),wide=!!cl&&getComputedStyle(cl).display!=='contents';
 const vis=ms.slice(0,wide?2:1);ms.forEach(m=>{m.style.display=vis.includes(m)?'block':'none'});
 /* UI-18 PC: 3-layer key visual. No.37 (c37_half) big in front, captain mid-right, second crew mate back-left */
 if(wide){const H=B.height,W=B.width,A=e=>e.naturalWidth?e.naturalWidth/e.naturalHeight:(e===c?.778:.6),put=(e,h,cx,bt,z)=>{const w=A(e)*h;e.style.cssText=`display:block;left:${(e===c?cx:cx-w/2).toFixed(0)}px;right:auto;bottom:${bt}px;height:${h.toFixed(0)}px;width:auto;max-width:none;z-index:${z}`;if(!e.complete)e.onload=layoutMates};
  /* TUM 23 Dec: phone sideways, the menu covered half of the captain. All three stand in the free space left of it (navL = its left edge). */
  const nv=H<=600&&document.querySelector('#app .bb-nav');if(nv&&nv.offsetWidth){const L=nv.getBoundingClientRect().left-B.left;put(c,H*.97,L*.37,-Math.round(H*.03),3);if(vis[0])put(vis[0],H*.88,L-A(vis[0])*H*.44+4,0,2);if(vis[1])put(vis[1],H*.88,Math.min(L*.17,A(vis[1])*H*.42),0,1);return}
  /* UI Guideline 19 Dec mockup: stage = whole screen; No.37 half-body front-left, captain right of him, 2nd mate back-left *//* c37 is centred by its own translateX(-50%) (breathing anim), mates by cx-w/2: left edges 15% / 37% / 2% like the mockup */put(c,H*.97,W*.15+A(c)*H*.97/2,-Math.round(H*.03),3);if(vis[0])put(vis[0],H*.88,W*.37+A(vis[0])*H*.44,0,2);if(vis[1])put(vis[1],H*.88,W*.02+A(vis[1])*H*.44,0,1);return}
 const x0=B.left+(wide?8:4),x1=B.right-(wide?8:4),ar=e=>e.naturalWidth?e.naturalWidth/e.naturalHeight:(e===c?.537:.72),
 row=vis.length===2?[vis[1],c,vis[0]]:[c,...vis],K=B.height>B.width*.8?.66:.84,sumA=row.reduce((t,e)=>t+ar(e)*K,0),
 h=Math.max(60,Math.min((x1-x0)/sumA,B.height)),gap=Math.max(0,(x1-x0-sumA*h)/(row.length+1));
 let x=x0+gap;row.forEach(e=>{const w=ar(e)*h,cx=x+w*K/2;x+=w*K+gap;
  e.style.cssText=`display:block;left:${(e===c?cx-B.left:cx-w/2-B.left).toFixed(0)}px;right:auto;bottom:0;height:${h.toFixed(0)}px;width:auto;max-width:none`;if(!e.complete)e.onload=layoutMates})}
(()=>{let t;const go=()=>{if(S.screen!=='home')return;clearTimeout(t);t=setTimeout(layoutMates,60)};addEventListener('resize',go);addEventListener('orientationchange',go);const a=document.getElementById('app');if(a&&window.MutationObserver)new MutationObserver(go).observe(a,{childList:true,subtree:true});else setInterval(layoutMates,1500)})();
// v53 Echo card = 5th slot at the right of the hand (cyan Lumen glow, key T); faint dashed slot while not earned
// v58 (TUM #3): ENCORE frame shows its state at a glance: empty / charging (PERFECT x/y while the enemy attacks) / ready.
// true = the star gauge also charges ENCORE (waiting on TUM)


/* v81 phone portrait (TUM mockup 8 Dec): one row of thumb buttons replaces the PC key hints (css/mobile-portrait.css shows it, hides .enrow) */






// v58 (TUM #7): oxygen status box (phone: strip under the header · PC: compact box top-right)

const qsCan=()=>!!(S.camp&&S.run&&!S.run.train&&S.qsNode&&S.screen==='fight');
/* UI-18 (Gemini v2, TUM 16 Dec): Control Room menu icons (SVG, stroke = currentColor) */


/* 4 hero blades + 2×2 prism shards; colour per item = mockup UI-18 */
function brDisc(){const i=window.MPL&&MPL.info?MPL.info():{n:0,N:0,t:'',on:false};return`<button class="br-disc br-mus k-chamfer ${i.on?'on':''}" data-a="mplayer" aria-label="${TX('เครื่องเล่นเพลง')}" title="${TX('เครื่องเล่นแผ่นเพลง')} [M]"><span class="dv" aria-hidden="true"><i></i></span><span class="da" aria-hidden="true"></span><span class="deq"><i></i><i></i><i></i></span><span class="di"><small>♫ DISC DECK · ${i.n}/${i.N}</small><b>${i.t?E(i.t):TX('ยังไม่มีเพลง')}</b></span><em class="dn">♫ ${i.n}/${i.N}</em><kbd>M</kbd></button>`}
/* M = open / close the disc deck on the Control Room */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if((e.key!=='m'&&e.key!=='M')||e.repeat||e.ctrlKey||e.metaKey||e.altKey||S.screen!=='home'||!document.body||document.body.dataset.view!=='bridge')return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName))return;e.preventDefault();window.MPL&&MPL.toggle()});

const BB_IC={home:['linear-gradient(150deg,#ffd27a,#ff9a1f)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="12" rx="2"/><path d="M7 20h10M12 16v4"/><path d="M7 12l3-3 2 2 4-4"/></svg>'],stars:['linear-gradient(150deg,#9ff6ff,#27b6e8)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="12" r="6"/><path d="M5.6 15.2C2.6 17 1.6 18.6 2.4 19.4c1.4 1.4 7.4-1 13.3-5.6S23.9 4.6 22.5 3.2c-.8-.8-2.6-.1-5 1.6"/><path d="M8.5 9.5a3.5 3.5 0 0 1 3-1.6"/></svg>'],deck:['linear-gradient(150deg,#dfe4ff,#8f9ce8)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.9.2 5 2.6 5 5.8"/></svg>'],gun:['linear-gradient(150deg,#8ff8ff,#1fa6c8)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 3.5l-9.5 9.5M20 3.5v4l-8 8M20 3.5h-4l-8 8"/><path d="M6 14l4 4M4.5 19.5l3-3"/></svg>'],shop:['linear-gradient(150deg,#7dffd2,#12c98a)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="11" width="13" height="10" rx="2"/><path d="M7.5 11V7.5a4 4 0 0 1 7.6-1.8"/><circle cx="10.5" cy="16" r="1.4" fill="currentColor"/><path d="M18.5 4l2-1.5M19.5 8h2.5M18 6.2l2.3.6"/></svg>'],crewv:['linear-gradient(150deg,#c9f0ff,#5aa8e0)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M9 8h7M9 11.5h5"/></svg>'],clogv:['linear-gradient(150deg,#fff0a0,#f2b51e)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8.5 21h7M9.5 17h5v4h-5z"/></svg>'],ark:['linear-gradient(150deg,#ffe48a,#f0a81c)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2.5c3 2.6 4.5 6 4.5 10v4h-9v-4c0-4 1.5-7.4 4.5-10z"/><circle cx="12" cy="10" r="1.8"/><path d="M7.5 13.5l-3 3v3l3-1.5M16.5 13.5l3 3v3l-3-1.5M10 20.5h4"/></svg>'],riftv:['linear-gradient(150deg,#d8b0ff,#8a4ae0)','<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="3.5" width="17" height="17" rx="4" transform="rotate(8 12 12)"/><circle cx="8.6" cy="8.6" r="1.2" fill="currentColor"/><circle cx="12" cy="12" r="1.2" fill="currentColor"/><circle cx="15.4" cy="15.4" r="1.2" fill="currentColor"/></svg>']};
function bridge(){const C=P.camp,cap=capId()||'mercury',cc=CARDS[cap],rift=C.clear.length>0,done=LS.get('ddr3-run-'+TODAY);
 let ni=PLANETS.findIndex((pl,i)=>planetOpen(i)&&!C.clear.includes(pl.id));if(ni<0){ni=0;PLANETS.forEach((pl,i)=>{if(planetOpen(i))ni=i})}
 const pl=PLANETS[ni],ec=ELEM[pl.el],dm=difMax(ni),full=heroImg(cap,{full:1})||heroSrc(cap,{full:1}),crew=ALLIDS.filter(id=>P.own[id]).length;
 const nc=C.clear.length,bst=nc<2?'dmg':nc<5?'mid':'ok',sn=shNew(),cr=clogReady(),bk=typeof bldCur==='function'?bldCur():'',gl=gunTot(),dn=deckOk(P.deck)?8:(P.deck||[]).length;
 // UI v2 (TUM-approved Gemini mockup 03-control-room.html). One menu list:
 // [key, PC rail label, phone bar label ('' = not in the phone bar), glyph, badge, rail colour]. PC = right rail, phone = bottom bar (+ small chips row).
 const lkOf=k=>(k==='ark'&&!UNL().ark)||(k==='riftv'&&!rift);
 const nav=[['home','',TX('สะพาน'),'⌂',''],['stars',TX('แผนที่ดาว'),TX('แผนที่'),'✦',E(TX(pl.n))],['deck',TX('จัดทีม & กัปตัน'),TX('จัดทีม'),'▤',hTeam().length+' / '+HTEAM_N],['gun',TX('อัปเกรดดาบ / Body Suit'),TX('ดาบ/ชุด'),'⚔','LV.'+hSw().reduce((x,y)=>x+y,0)],
  ['crewv',TX('บันทึกลูกเรือ'),TX('บันทึก'),'◈',sn?'◆ '+sn:crew+' / 37','v'],['clogv',TX('ความสำเร็จกัปตัน'),'','★',cr?TX('รับ')+' '+GEM+' '+cr:''],['shop',TX('ไถ่ตัวลูกเรือ'),TX('ไถ่ตัว'),'✚',''],
  ['ark',TX('ยาน ARK-0'),'','⟁',''],['riftv',TX('บททดสอบดาว'),'','⧗',rift?weekRules().map(k=>TRULES[k][2]).join(' '):'','v']];
 const lkd=nav.filter(([k])=>lkOf(k)).map(n=>n[1]),more=nav.filter(([k,,m])=>!m&&k!=='home'&&!lkOf(k));
 const nova=S.msg?E(S.msg):`${E(TX(pl.n))} ${TX('พร้อมลงจอดแล้วค่ะผู้บัญชาการ เช็กทีมกับดาบแล้วออกลุยกันเลย!')}`;
 // Layout: every panel is a grid area of .br-ui (css/control-room.css). Check with: node tools/layout/check.mjs
 // UI Guideline 19 Dec (TUM OK 20:43, mockup /mnt/project-files/ui-guideline-v2/mock-4/v2): one 9-button menu (PC 2 columns, phone 3x3), line icons,
 // rainbow aura = the button under the mouse/finger, white outline = this page. Bottom left keeps the original NOVA + COMMANDER panels on a stacked plate.
 const bbN=[['home',TX('ห้องควบคุม'),TX('ห้องควบคุม'),TX('คุณอยู่ที่นี่'),''],['stars',TX('แผนที่ดาว'),TX('แผนที่ดาว'),TX('เลือกดาวต่อไป'),''],
  ['deck',TX('จัดทีม'),TX('จัดทีม'),TX('เลือกลูกเรือออกรบ'),(hTeam().length+'/'+HTEAM_N)],
  ['gun',TX('อัปเกรดดาบ/ชุด'),TX('ดาบ/ชุด'),TX('ดาบ + Body Suit'),'LV.'+(hSw().reduce((x,y)=>x+y,0))],
  ['shop',TX('ไถ่ตัวลูกเรือ'),TX('ไถ่ตัว'),TX('ช่วยลูกเรือที่ถูกจับ'),''],['crewv',TX('บันทึกลูกเรือ'),TX('บันทึก'),`${crew} / 37 ${TX('คน')}`,sn?'◆ '+sn:''],
  ['clogv',TX('ความสำเร็จกัปตัน'),TX('ความสำเร็จ'),TX('ภารกิจของกัปตัน'),cr?TX('รับ')+' ◆'+cr:''],['ark',TX('อัปเกรดยาน'),TX('อัปเกรดยาน'),TX('ยาน ARK LUMEN'),''],
  ['riftv','Trial','Trial',TX('กระดานท้าทาย'),rift?weekRules().map(k=>TRULES[k][2]).join(' '):'']];
 const bbSt=bst==='dmg'?TX('⚠ ตัวยานเสียหาย'):bst==='mid'?TX('🔧 กำลังซ่อมยาน'):TX('✓ ยานพร้อมรบ');
 return`<div class="bridge bb st-${bst}" style="--ec:${ec.c}"><div class="br-bg" style="background-image:url(art/bridge/${bst}.webp)"></div>${bst==='dmg'?'<div class="br-alarm"></div>':''}<div class="bb-veil"></div>
 <div class="br-stage">${brMates().map((id,k)=>`<img class="br-mate m${k}" src="art/heroes/${id}_full.webp" alt="${E(CARDS[id].n)}" draggable="false" data-a="mateshy" data-id="${id}">`).join('')}<img class="br-hero br-c37" src="art/heroes/c37_half.webp" data-still alt="" draggable="false"></div>
 <div class="bb-say" aria-hidden="true">${TX('พร้อมเมื่อไหร่ก็ไปกันเลย')}</div>
 <header class="bb-hd" data-box><h1 class="bb-h1">${TX('ห้องควบคุม')}</h1><span class="bb-st">${bbSt} · ${TX('ลูกเรือ')} ${crew}/37</span></header>
 <div class="bb-tools" data-box><span class="bb-chip" title="${TX('Galaxy Coin')}"><i class="bb-ic" style="background:#ffd466">${bsvg('scrap')}</i>${(P.mat.scrap||0).toLocaleString()}</span><span class="bb-chip" title="${TX('Stellar Crystal')}"><i class="bb-ic" style="background:#7fe9ff">◆</i>${P.mat.cry||0}</span>${brDisc()}<button class="bb-chip bb-sq" data-a="settings" aria-label="${TX('ตั้งค่า')}">⚙</button><button class="bb-chip bb-sq" data-a="title" aria-label="${TX('เมนูหลัก')}">⏏</button></div>
 <nav class="bb-nav" data-box>${bbN.map(([k,l,s,sm,bd])=>{const lk=lkOf(k);return`<button class="bb-b ${k==='home'?'on':''} ${k==='riftv'?'wide':''} ${lk?'lk':''}" data-a="${k==='home'||lk?'locked':k}" data-k="${k}"><span class="bb-i" style="background:${BB_IC[k][0]}">${BB_IC[k][1]}</span><span class="bb-t"><em class="l">${lk?'🔒 ':''}${l}</em><em class="s">${lk?'🔒':''}${s}</em><small>${lk?TX('ปลดล็อกหลังผ่านดาวอิกนิส'):sm}</small></span>${bd&&!lk?`<i class="bb-bd ${k==='clogv'?'g':k==='riftv'?'v':''}" data-spill-ok>${bd}</i>`:''}</button>`}).join('')}</nav>
 ${autoRun()?`<button class="bb-resume" data-a="resume" data-box><b>▶ ${TX('เล่นต่อรัน')}</b><span>${E(autoLabel(autoRun()))}</span></button>`:''}
 <div class="br-colL bb-bl">
 <div class="br-toast br-nova k-chamfer msg" data-box data-cut><i class="br-av"><img src="art/nova/happy.webp" alt="" draggable="false"></i><span><small>NOVA · AI NAVIGATOR</small><b>${nova}</b></span></div>
 <section class="br-cap k-chamfer" data-box data-cut><div class="cl"><span class="k">COMMANDER UNIT<i> · CLONE V${VER()}</i></span><span class="n">NO.37</span>${capHp()}</div><div class="br-load"><button class="br-gun" data-a="gun">${`⚔ ${TX('ดาบ')} LV.${hSw().reduce((x,y)=>x+y,0)}`}</button>${UNL().cap?`<button class="br-capt" data-a="deck">★ ${E(cc.n)}</button>`:''}</div></section></div>
 <div class="br-sortie bb-mis ${C.clear.length?'':'first'}" data-box><span class="bb-orb"></span><span class="bb-mt"><span class="k">${TX('ภารกิจต่อไป')}</span><b>${E(TX(pl.n))}</b><small>${E(TX(pl.sub))}</small></span><button class="go bb-go" data-a="planet" data-p="${ni}">${TX('ออกเดินทาง!')}<kbd>ENTER</kbd></button></div>
 </div>`}
// Echo + star thread look (?echo=1, kept per tab; the fight reads the same switch): HP as green stars on the No.37 card
function echoOn(){try{const q=new URLSearchParams(location.search).get('echo');if(q!=null)sessionStorage.setItem('echo',q);return sessionStorage.getItem('echo')!=='0'}catch(e){return true}}
/* echo copies of No.37 in fights: the same switch as in the fight's own options (localStorage hopt.ec, default on) */
function hopt(){try{return JSON.parse(localStorage.getItem('hopt')||'{}')||{}}catch(e){return{}}}
/* TUM 22 Dec 2026: two separate language settings. Voice changes at once; menu + subtitles reload the page (js/i18n.js) */
function langSetRows(){const row=(a,cur,soon)=>`<div class="row">${Object.keys(LANGS).map(c=>`<button class="btn ${c===cur?'gold':''}" data-a="${a}" data-l="${c}" aria-pressed="${c===cur}">${LANGS[c]}${soon&&!voHas(c)?` <small class="soon">${TX('เร็วๆ นี้')}</small>`:''}</button>`).join('')}</div>`;
 return`<h2>${TX('🎙 ภาษาเสียงพากย์')}</h2>${row('setvo',VOLANG,1)}${voHas(VOLANG)?'':`<p class="sub" style="margin:.2em 0 .6em">${TX('ภาษานี้ยังไม่มีเสียงพากย์ ตอนนี้เล่นเสียงอังกฤษแทน')}</p>`}<h2>${TX('🌐 ภาษาเมนูและคำบรรยาย')}</h2>${row('setlng',LANG)}`}
function echoSetRow(){if(!echoOn())return'';const on=hopt().ec!==0;return`<h2>${TX('👥 เงาสะท้อน')}</h2><div class="row">${[[1,TX('เปิด')],[0,TX('ปิดสวิตช์').replace('สวิตช์','')]].map(([o,t])=>`<button class="btn ${on===!!o?'gold':''}" data-a="setecho" data-o="${o}">${t}</button>`).join('')}</div><p class="sub" style="margin:.2em 0 .6em">${TX('เงาซ้อนของ No.37 ในไฟต์ ตอนพุ่งและ PERFECT · ลายตาให้ปิด')}</p>`}
function capHp(){if(!echoOn())return'';const n=hPmax();return`<span class="chp" role="img" aria-label="HP ${n}/${n}">${'<i></i>'.repeat(n)}<b>HP ${n}/${n}</b></span>`}
// UI v2: Enter launches the Next Mission from the Control Room (badge on the button). Ignored while typing or when a button has focus.
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if((e.key!=='Enter'&&e.key!=='Escape')||e.repeat||S.screen!=='stars'||window.__opOn||window.__mpOn)return;const a=document.activeElement;if(a&&a!==document.body&&/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName))return;const b=document.querySelector(e.key==='Escape'?'#app .smb-back':'#app .smb-go');if(b){e.preventDefault();b.click()}});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.repeat||S.screen!=='home'||!document.body||document.body.dataset.view!=='bridge')return;const a=document.activeElement;if(a&&a!==document.body&&/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName))return;const b=document.querySelector('#app .br-sortie .go');if(b){e.preventDefault();b.click()}});
// defeat screen: Enter = retry ("ล้างตาเดี๋ยวนี้!")
/* UI-16 title: Enter / Space = the gold primary (CONTINUE or NEW GAME) */
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if((e.key!=='Enter'&&e.code!=='Space')||e.repeat||S.screen!=='title')return;const a=document.activeElement;if(a&&a!==document.body&&/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName))return;const b=document.querySelector('#app .ttl-mi.main');if(b){e.preventDefault();b.click()}});
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.repeat||S.screen!=='cend'||S.alive)return;const a=document.activeElement;if(a&&a!==document.body&&/^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(a.tagName))return;const b=document.querySelector('#app .dx-go');if(b){e.preventDefault();b.click()}});
// Control-room menu: ransom-note style letters (uneven size/tilt/colour), split by grapheme so Thai marks stay attached

// v20261202k: big NEXT 2 panel beside the short HP/Energy bars. Shows each coming card, its LINK←role, and whether your hand can set that LINK up


// v47 HUD: split HP bar (enemy left red / team right blue) + status zone (rainbow Ultimate, slanted Energy, turn timer | next 2 cards)




// Card outcome chips: what pressing this card does, in big numbers (damage / shield / heal / utility)
const outChips=e=>{const t=[];if(e.dmg)t.push(`<i class="o-atk"><s>⚔</s>${fmtC(e.dmg*DK)}${e.hits?'<u>×'+e.hits+'</u>':''}</i>`);if(e.blk)t.push(`<i class="o-def"><s>🛡</s>+${e.blk}</i>`);if(e.heal)t.push(`<i class="o-hp"><s>❤</s>+${e.heal}</i>`);if(e.weak)t.push(`<i class="o-ut">${TX('ศัตรูอ่อนแรง')}</i>`);if(e.buff)t.push(`<i class="o-ut">💪 ${TX('ทีม')} +${e.buff}</i>`);if(e.en)t.push(`<i class="o-ut">⚡ ${TX('เร่งชาร์จ')}</i>`);if(e.draw)t.push(`<i class="o-ut">🃏 ${TX('จั่ว')} ${e.draw}</i>`);return t.join('')};
// v43 cost orb: lightning arcs (SVG, animated by CSS transform/opacity only)
const COSTZ='<svg class="ezap" viewBox="0 0 100 100" aria-hidden="true"><g class="ez1"><ellipse cx="50" cy="50" rx="47" ry="20" transform="rotate(-25 50 50)"/></g><g class="ez2"><ellipse cx="50" cy="50" rx="46" ry="24" transform="rotate(35 50 50)"/></g><path class="ez3" d="M8 40 L18 44 L14 50 L24 55 M80 18 L76 28 L84 30 L78 40 M70 88 L74 78 L66 76 L70 68"/><path class="ez4" d="M88 60 L80 64 L86 70 L78 76 M20 14 L26 22 L18 26 L24 34 M34 92 L40 84 L32 82"/></svg>';
function cardHTML(id,attr,o={}){const c=CARDS[id],ro=ROLE[c.role],lv=lvl(id),e=cardVal(id,lv),adv=o.foeEl&&c.role==='atk'?EL.adv(c.el,o.foeEl):'',fb=o.field&&o.field===c.el;return`<button class="card r${c.r} ${stars(id)>=10?'aw':stars(id)>=5?'s5':''} ${adv?'eadv':''} ${fb?'efield':''} ${o.ready||o.star?'ready':o.lsoon?'lsoon':''} ${o.full?'full':''} ${o.tut?'tutpick':''} ${o.go?'go':''} ${o.mod?'gild':''} ${o.jam?'jam':''} ${o.zm?'zm':''}" style="--c:${ro.h};--rc:${RAR[c.r][1]}" ${attr} ${o.dis?'disabled':''} aria-label="${c.n} ${ro.n}">
 <span class="art">${heroArt(id)}</span>${o.pop&&heroImg(id,{full:1})?`<span class="popw" aria-hidden="true"><img class="pop" src="${heroImg(id,{full:1})}" alt="" draggable="false" loading="lazy"></span>`:''}${EL.badge(c.el,'onc')}${starsHTML(id)}${armChip(id)}${adv?`<span class="advl" style="--ec:${ELEM[c.el].c}">${TX("ชนะทาง")} ${adv}</span>`:fb?`<span class="advl fl" style="--ec:${ELEM[c.el].c}">${TX("สนาม +10%")}</span>`:''}<span class="ecost" title="Energy">${COSTZ}<b>${o.cost??ccost(id)}</b><i class="ebolt">⚡</i></span>${o.mod?`<b class="gbadge" title="${GILD[o.mod].n}">✦ ${GILD[o.mod].i}</b>`:''}${o.jam?'<b class="jbadge">JAM +1</b>':''}${o.rcp&&o.rcp.length?`<b class="rcpb" title="${TX('ปิดสูตร LINK')}">${o.rcp.map(k=>RCPI[k].i).join('')}</b>`:''}${o.star?'<b class="rcpb star">✦</b>':''}${o.zm?`<b class="h3mt">★ ${TX('ตรงดาว')}</b>`:''}${o.chg!=null?`<span class="chg" style="--ch:${o.chg.toFixed(3)}"></span>`:''}<span class="role">${ICO[c.role]}${ro.n}</span>${o.lka?`<span class="lka" style="--lc:${ROLE[c.lk.after].h}" title="${TX('LINK เมื่อเล่นต่อจาก')} ${ROLE[c.lk.after].n}">LINK←${ICO[c.lk.after]}</span>`:''}<span class="rar">${RAR[c.r][0]}</span>${''}<span class="frm"></span>${o.tag||''}
 <span class="bd"><span class="nm">${c.n}${NOMETA?'':`<small>Lv${lv}</small>`}</span><span class="tx oc">${c.bf?`<i class="o-bf">${TX(c.bt[0])}</i>`:outChips(e)}</span>${c.bf?`<span class="lk bfl">${TX(c.bt[1])}</span><span class="lks bfl" style="--lc:#b46cff"><b>${TX(c.bt[1])}</b></span>`:`<span class="lk"><b style="color:var(--gold)">${TX('ตรงดาว')}</b> ${linkText(c.lk.e)}</span><span class="lks" style="--lc:var(--gold)">🔗 ${TX('ตรงดาว')} <b>${linkText(c.lk.e)||''}</b></span>`}</span></button>`}



const WAVE=(()=>{let d='M0 20';for(let x=0;x<=200;x+=2){const k=x%100,amp=k>40&&k<60?(k===50?17:k===48||k===52?11:6):k>20&&k<30||k>70&&k<80?3:1.2;d+=` L${x} ${(20+(x%4?-amp:amp)).toFixed(1)}`}return d})();





const bar=(v,m,cls)=>`<div class="bar ${cls||''}"><i style="width:${Math.max(0,Math.min(1,v/m))*100}%"></i></div>`;


// v50 #8: live Combo Rank (S/A/B/C from LINK, recipes, PERFECT, hits taken) + the 3 LINK recipe trackers



const NODE={fight:[TX('ปกติ'),'atk','n'],elite:[TX('หัวหน้า'),'skull','e'],rest:[TX('พัก'),'rest','r'],chest:[TX('ซองฟรี'),'chest','c'],ghost:[TX('มินิบอส'),'ghost','m'],boss:[TX('บอส'),'crown','b']};
const track=mini=>{if(S.camp)return campHead();if(S.run&&S.run.bd&&S.trial)return'';const run=S.run,cur=run.room,left=6-cur;return`<section class="miles ${mini?'mini':''}"><div class="mhead"><b>${E(ep().t)}</b><span class="sub">${TX("ภารกิจ:")} ${E(ep().goal||'')}</span><span class="sp"></span><span class="mprog">${TX("ห้อง")} ${Math.min(cur+1,7)}/7</span></div>
 <div class="mtrack"><div class="mline"><i style="width:${Math.min(1,cur/6)*100}%"></i></div>${run.path.map((t,i)=>{const fixed=i===0||i===3||i===6,n=t?NODE[t]:null,st=i<cur?'done':i===cur?'on':'next';
  const fe=run.field&&run.field[i];return`<div class="mn ${st} k-${n?n[2]:'q'}"><span class="mc">${n?ICO[n[1]]:'?'}</span>${fe?`<i class="mfe" style="--ec:${ELEM[fe].c}" title="${TX("สนาม")}${ELEM[fe].f}">${ELEM[fe].i}</i>`:''}<small>${n?(S.trial&&t==='chest'?'Power Up':n[0]):TX('เลือกทาง')}</small></div>`}).join('')}</div>
 <div class="mfoot">${left>0?`${TX("อีก")} <b>${left}</b> ${TX("ห้องถึง")} <b class="bossw">${TX("บอส")}</b>`:`<b class="bossw">${TX("ห้องบอส!")}</b> ${TX("สู้ให้สุด")}`} ${TX("· ห้อง 4 คือ")} <b class="minw">${TX("มินิบอส (เอคโค่)")}</b></div></section>`};


/* How to play (TUM 12 Dec, wording doc "หน้าวิธีเล่น"; numbers from the code constants). Gun, Locked ✦ stars and Boost stars are taught when they unlock, not here. */

// ----- meta: gacha, deck, daily missions, login -----
function grant(id){const had=P.own[id]||0;let note;
 if(NOMETA&&had){P.own[id]=had+1;P.mat.scrap+=20;note='Galaxy Coin +20'}else if(had>=STARMAX+1){P.xp[id]=(P.xp[id]||0)+30;note='Galaxy Coin +20';P.mat.scrap+=20}else{P.own[id]=had+1;if(!had)note=TX('เข้าร่วมทีมแล้ว!');else{const a=syncRolls(id),x=a[a.length-1],n=stars(id);note=x.k==='s5'?`★${n} ${TX("กรอบทอง! ท่าไม้ตาย +10%")}`:x.k==='s10'?`${TX("★10 ตื่นรู้! พลังโจมตี +10%")}`:`★${n} ${STN[x.k]} +${x.v}%`}}return{id,note,isNew:!had}}
// ===== v41 recruit guide: strengths/weaknesses derived from card data + what the current deck lacks =====




// ===== v20 recruit terminal (replaces gacha): pick exactly who you want, pay scrap =====
const SHOPC=[100,250,500,1000],shopCost=id=>(300)*((P.own[id]||0)?.6:1)*(dealOn(id)?.5:1)|0;
// Paw-Shop daily deal: one SR+ recruit at -50%, once per day (P.deal = day it was used)
const dealId=()=>{const pool=IDS.filter(id=>shopOK(id)&&!(NOMETA&&P.own[id]));return pool.length?pool[hsh('deal'+TODAY)%pool.length]:null},dealOn=id=>id===dealId()&&P.deal!==TODAY;
const shopOK=id=>{const c=CARDS[id];if(!c||c.cpt)return false;const bossIds=PLANETS.map(p=>p.boss);return!bossIds.includes(id)||!!P.own[id]};
function buy(id){if(!shopOK(id)||(NOMETA&&P.own[id])||(P.own[id]||0)>=STARMAX+1){SFX.deny();return}const c=shopCost(id);if((P.mat.scrap||0)<c){SFX.deny();S.msg=TX('Galaxy Coinไม่พอ · ออกภารกิจบนดาวเพื่อเก็บเพิ่ม');render();return hw('deny')}
 const dl=dealOn(id);P.mat.scrap-=c;if(dl)P.deal=TODAY;const g=grant(id);if(g.isNew)g.note=TX('เป็นอิสระแล้ว! กลับมาร่วมทีม');saveP();S.shopRes=g;S.msg=null;(CARDS[id].r>=2?SFX.rare:SFX.card)();render();hw(dl?'deal':'free')}
// v49 Captain's Log: achievements that pay Stellar Crystals (replaces the 7-day login + daily quests; nothing to do daily)
const CLOG=[['fw1','ชนะการต่อสู้ครั้งแรก',()=>P.fw||0,1,1],['fw10','ชนะการต่อสู้ 10 ครั้ง',()=>P.fw||0,10,2],['fw50','ชนะการต่อสู้ 50 ครั้ง',()=>P.fw||0,50,3],
 ['pf10','ปัดป้อง PERFECT 10 ครั้ง',()=>(P.lg||{}).perf||0,10,1],['pf100','ปัดป้อง PERFECT 100 ครั้ง',()=>(P.lg||{}).perf||0,100,2],['pf500','ปัดป้อง PERFECT 500 ครั้ง',()=>(P.lg||{}).perf||0,500,3],
 ...([['sn20','ปล่อย SUPERNOVA 20 ครั้ง',()=>(P.lg||{}).nova||0,20,1],['sn200','ปล่อย SUPERNOVA 200 ครั้ง',()=>(P.lg||{}).nova||0,200,2]]),
 ['pl1','เคลียร์ดาวดวงแรก',()=>P.camp.clear.length,1,2],['pl3','เคลียร์ดาว 3 ดวง',()=>P.camp.clear.length,3,3],['pl7','เคลียร์ดาวครบ 7 ดวง',()=>P.camp.clear.length,7,5],
 ['tr1','ผ่าน Trial ครั้งแรก',()=>trClrN(),1,1],['tr5','ผ่าน Trial 5 กฎ',()=>trClrN(),5,2],
 ['cr12','มีลูกเรือ 12 คน',()=>IDS.filter(id=>P.own[id]).length,12,2],['cr20','มีลูกเรือ 20 คน',()=>IDS.filter(id=>P.own[id]).length,20,3]];
const clogReady=()=>CLOG.filter(([k,,v,g])=>!(P.clog||{})[k]&&v()>=g).length;
function clogAll(){const rd=CLOG.filter(([k,,v,g])=>!(P.clog||{})[k]&&v()>=g);if(!rd.length)return SFX.deny&&SFX.deny();P.clog=P.clog||{};let n=0;rd.forEach(x=>{P.clog[x[0]]=1;n+=x[4]});P.mat.cry=(P.mat.cry||0)+n;saveP();SFX.rare();try{FX.bigNum(`+💎${n}`,'gold')}catch(e){}render()}
function clogClaim(k){const x=CLOG.find(c=>c[0]===k);if(!x)return;P.clog=P.clog||{};if(P.clog[k]||x[2]()<x[3])return SFX.deny&&SFX.deny();P.clog[k]=1;P.mat.cry=(P.mat.cry||0)+x[4];saveP();SFX.rare();render()}
// v69 crew log: squads + truth shards (data in js/story.js: SQUAD, GREET, SHARDS, SHARD_TIER)
function syncLog(){const C=P.camp;if(!C)return[];C.log=C.log||[];for(const id in SQUAD)if(P.own[id]&&!C.log.includes(id))C.log.push(id);return C.log}
const shOpen=()=>{const n=((P.camp&&P.camp.clear)||[]).length;let o=0;SHARD_TIER.forEach(([m,need])=>{if(n>=need)o=m});return o};
const allAboard=()=>ALLIDS.every(id=>P.own[id]);
const shCount=()=>Math.min(syncLog().length,shOpen())+(allAboard()?1:0);
const shNew=()=>Math.max(0,shCount()-((P.camp&&P.camp.shSeen)||0));
const cvImg=id=>`style="background-image:url(art/heroes/${id}_card.webp)"`;
function crewView(){const C=P.camp,log=syncLog(),open=shOpen(),tab=S.ctab||'shards';
 if(S.cvFrom==null){S.cvFrom=C.shSeen||0;C.shSeen=shCount();saveP()}
 const crew=ALLIDS.filter(id=>P.own[id]).length,caps=[...new Set(Object.values(SQUAD))];
 const team=caps.map(cp=>{const h=!!P.own[cp],m=Object.keys(SQUAD).filter(id=>SQUAD[id]===cp),g=m.filter(id=>P.own[id]).length;
  return`<div class="cv-sq ${h?'':'off'}" style="--c:${ELEM[CARDS[cp].el]?ELEM[CARDS[cp].el].c:'#59f0ff'}"><div class="cv-cap"><i ${cvImg(cp)}></i></div><div class="cv-sqn">${E(CARDS[cp].n)}${h?'':`<em>${TX('ยังไม่พบ')}</em>`}<small>${g}/${m.length}</small></div>${m.map(id=>P.own[id]?`<div class="cv-mem" ${cvImg(id)}><i>${E(CARDS[id].n)}</i></div>`:`<div class="cv-mem miss"><i>???</i></div>`).join('')}</div>`}).join('');
 const row=(i,id,txt,who)=>`<div class="cv-sh ${i>=S.cvFrom?'new':''}"><div class="no">${i+1}</div><div class="pf" ${id?cvImg(id):''}></div><p><b>${E(who)}</b>${E(TX(txt))}${i>=S.cvFrom?`<em>${TX('ใหม่')}</em>`:''}</p></div>`;
 let lo=0,sh='';
 SHARD_TIER.forEach(([m,need],t)=>{const size=m-lo;
  if(open>=m){const got=Math.max(0,Math.min(log.length,m)-lo);sh+=`<div class="cv-th">${TX('ช่วง')} ${t+1} · ${TX('เปิดแล้ว')}<span>${got}/${size}</span></div>`;
   for(let i=lo;i<m;i++)sh+=i<log.length?row(i,log[i],SHARDS[i],CARDS[log[i]].n):`<div class="cv-sh next"><div class="no">${i+1}</div><div class="pf"></div><p>${TX('ช่วยลูกเรือคนถัดไปเพื่อฟังชิ้นนี้')}</p></div>`}
  else{const pend=Math.max(0,Math.min(log.length,m)-lo);sh+=`<div class="cv-lock"><b>⛓ ${TX('ช่วง')} ${t+1} · ${TX('ชิ้น')} ${lo+1}-${m}</b><p>${TX('เปิดหลังชนะดาวดวงที่')} ${need}</p>${pend?`<span class="pend">${TX('ลูกเรือนึกบางอย่างออกแล้ว รอเปิดช่วงนี้')}: ${pend}</span>`:''}</div>`}
  lo=m});
 sh+=allAboard()?row(21,'nova',SHARDS[21],TX('ทุกคน')):`<div class="cv-last"><b>${TX('ชิ้นที่')} 22</b>${TX('ช่วยลูกเรือให้ครบ 37 คน')}</div>`;
 return`${backBar('CREW LOG')}<section class="crewlog t-${tab}"><div class="cv-kpi"><div><small>${TX('ลูกเรือ')}</small>${crew}<span>/37</span></div><div class="pu"><small>${TX('เศษความจริง')}</small><b>${shCount()}</b><span>/22</span></div></div>
 <div class="cv-tabs"><button class="${tab==='team'?'on':''}" data-a="crewtab" data-t="team">${TX('ทีมกัปตัน')}</button><button class="${tab==='shards'?'on':''}" data-a="crewtab" data-t="shards">${TX('เศษความจริง')}</button></div>
 <div class="cv-wrap"><section class="cv-pan cv-team"><h2>${TX('ทีมกัปตัน')} · 7</h2><div class="cv-sqs">${team}</div></section><section class="cv-pan cv-shards"><h2>${TX('เศษความจริง')}</h2>${sh}</section></div></section>`}
/* TUM 11 Dec: achievements made dead simple: one-line rule, big 💎 (same gem as the victory screen's reroll), what 💎 buys as 3 icon chips, a "รับทั้งหมด" button */
const CLGEM='<img class="gem clgem" src="art/ui_gem.svg" alt="" draggable="false">';
const clogView=()=>{const rd=CLOG.filter(([k,,v,g])=>!(P.clog||{})[k]&&v()>=g),sum=rd.reduce((a,x)=>a+x[4],0);
 return`${backBar("Captain Achievements")}<section class="glass clog clog2"><div class="clhead"><h2>🏆 ${TX('ภารกิจกัปตัน')}</h2><div class="clhave2">${CLGEM}<b>${P.mat.cry||0}</b><small>${TX('มีอยู่')}</small></div></div>
 <div class="clhelp2"><p class="clrule">${TX('ทำภารกิจครบ')} <span class="clarr">→</span> ${TX('กดรับ')} ${CLGEM}<small>${TX('(รับได้ครั้งเดียว)')}</small></p>
 <div class="cluse"><span class="cluse-t">${CLGEM} ${TX('ใช้ทำอะไร?')}</span><span class="clu"><i>❤</i>${TX('ชุบชีวิตทีมตอนแพ้')}<b>${CLGEM}3</b></span><span class="clu">${`<i>✦</i>${TX('สุ่ม Power Up ใหม่')}`}<b>${CLGEM}1</b></span><span class="clu"><i>🏕</i>${TX('สุ่มของที่จุดพักใหม่')}<b>${CLGEM}1</b></span></div>
 <button class="btn gold clall" data-a="clogall" ${rd.length?'':'disabled'}>${rd.length?`${TX('รับทั้งหมด')} <b>+${CLGEM}${sum}</b>`:TX('ยังไม่มีรางวัลให้รับ')}</button></div>
 <div class="clg">${CLOG.map(([k,n,v,g,r])=>{const c=Math.min(g,v()),got=(P.clog||{})[k],ok=c>=g;return`<div class="clr ${got?'got':ok?'ok':''}"><div><b>${TX(n)}</b>${bar(c,g,'gold')}<small class="sub">${c} / ${g}</small></div>${got?`<span class="clgot">✓ ${TX('รับแล้ว')}</span>`:`<button class="btn ${ok?'gold':''} clbtn" data-a="clog" data-k="${k}" ${ok?'':'disabled'}>${ok?`<small>${TX('รับ')}</small>`:''}${CLGEM}<b>${r}</b></button>`}</div>`}).join('')}</div></section>`};
const statLine=(id,a,b)=>{const x=cardVal(id,a),y=cardVal(id,b),t=[];for(const [k,n] of [['dmg',TX('ดาเมจ')],['blk',TX('โล่')],['heal',TX('ฟื้น')]])if(x[k]!==y[k])t.push(`${n} ${x[k]} → <b>${y[k]}</b>`);return t.join(' · ')};

// ----- ARK screen (Paw-Shop layout): ship hotspots, Upgrade Lineup + Upgrade Hub, Hewie's kiosk -----
const ARKHS={o2:[35,30.6,35,38.8,50],med:[72,26,72,34.2,55],trn:[94,53.4,87.3,61.9,100],slv:[73.2,81,73.2,89.3,55]};// label x,y / icon x,y (% of ship art) / label anchor %
const BRIc=k=>`<svg class="bri" viewBox="0 0 24 24">${BRI[k]}</svg>`;
const curPill=()=>`<div class="curp"><span>${BRIc('scrap')}<em><small>${TX("Galaxy Coin")}</small><b>${(P.mat.scrap||0).toLocaleString()}</b></em></span><span>${BRIc('cry')}<em><small>${TX("Stellar Crystal")}</small><b>${P.mat.cry||0}</b></em></span></div>`;
function hubHTML(id,sk){const g=P.gear[id]||{a:0,c:0},fa=ARMS[favArm(id)],lv=k=>g[k]||0;
 const SEC={a:['🛡',TX('เกราะ'),TX('HP ทีม +2 ต่อขั้น'),'#3de0c8'],c:['🔋',TX('แกนพลังงาน'),TX('ชาร์จเร็ว +2% · โบนัสต่อดาว +3% ต่อขั้น'),'#3d8bff'],w:[fa.i,TX('อาวุธ'),`${fa.n} · ${STN[fa.k]}`,'#ff4d8d']};
 const arc=(a0,a1,r0,r1)=>{const p=(a,r)=>[150+r*Math.cos(a*Math.PI/180),112+r*Math.sin(a*Math.PI/180)].map(v=>v.toFixed(1)).join(' ');return`M${p(a0,r1)}A${r1} ${r1} 0 0 1 ${p(a1,r1)}L${p(a1,r0)}A${r0} ${r0} 0 0 0 ${p(a0,r0)}Z`};
 const segs={w:[-28,48],c:[52,128],a:[132,208]},mid=k=>(segs[k][0]+segs[k][1])/2,lp=(k,r)=>[150+r*Math.cos(mid(k)*Math.PI/180),112+r*Math.sin(mid(k)*Math.PI/180)];
 const n=lv(sk),mx=n>=GEARMAX,c=mx?null:gearCost(n);
 return`<div class="hub"><div class="hubt">Upgrade Hub</div><div class="hubw"><svg viewBox="0 0 300 212" class="wheel"><path d="${arc(236,304,84,98)}" class="wtop"/>${Object.keys(segs).map(k=>{const[x,y]=lp(k,76);return`<g class="wsec ${k===sk?'on':''}" data-a="hsec" data-k="${k}" style="--sc:${SEC[k][3]}"><path d="${arc(segs[k][0],segs[k][1],48,100)}"/><text x="${x.toFixed(0)}" y="${(y-4).toFixed(0)}">${SEC[k][0]}</text><text class="wl" x="${x.toFixed(0)}" y="${(y+13).toFixed(0)}">${SEC[k][1]} +${lv(k)}</text></g>`}).join('')}<circle cx="150" cy="112" r="42" class="wcore"/><text x="150" y="108" class="wci">${SEC[sk][0]}</text><text x="150" y="128" class="wcl">+${n}/${GEARMAX}</text></svg></div>
 <div class="hubi"><b>${E(CARDS[id].n)}</b> <span class="chip">Lv ${lvl(id)}</span>${bar(xpBar(id),1,'gold')}<div class="hubd"><span style="color:${SEC[sk][3]}">${SEC[sk][0]} ${SEC[sk][1]}</span> ${SEC[sk][2]}</div>
 ${mx?`<button class="btn hubup" disabled>MAX</button>`:`<button class="btn hubup ${canPay(c)?'main':'poor'}" data-a="gearup" data-id="${id}" data-s="${sk}">Upgrade · ${GCI}${c.scrap}${c.cry?` ${GEM}${c.cry}`:''}</button>`}<small class="sub">${TX("ทุก 10 เลเวลได้โอกาสคริ +3%")}</small></div></div>`}
function pawShop(){const d=dealId(),on=d&&P.deal!==TODAY,c=d&&CARDS[d],full=d?SHOPC[c.r]*((P.own[d]||0)?.6:1)|0:0;
 return`<div class="paw"><div class="pawh"><b>Paw-Shop</b><small>${TX("ร้านค้าพ่อค้าหมาอวกาศ")}</small></div><div class="pawtag">Paw-Shop · Rare Interstellar Goods</div><div class="pawrow"><div class="pawl"><div class="hwbub"></div>
 ${d?`<button class="deal ${on?'':'used'}" data-a="${S.screen==='shop'?'noop':'pawdeal'}" ${S.screen==='shop'?'':`data-k="1"`}><span class="dtag">${on?'-50% OFF':TX('ใช้สิทธิ์แล้ว')}</span><span class="dart">${heroArt(d)}</span><span class="dtx"><small>${TX("โปรประจำวัน")}</small><b>${E(c.n)}</b><em>${on?`<s>${GCI}${full.toLocaleString()}</s> ${GCI}${(full*.5|0).toLocaleString()}`:TX('พรุ่งนี้มีดีลใหม่')}</em></span></button>`:''}</div>
 <div class="pawk"><div class="hwslot"></div></div></div></div>`}
const VIEWS={
// v16 title screen: cover art with the menu baked in; buttons are hotspots over it (CONTINUE is drawn when a save exists)
title(){const cont=!!(P.camp&&P.camp.open);// v68: text-free cover art + logo and menu in HTML (rename / translate without new art)
 return`<section class="ttl"><div class="ttl-box"><img class="ttl-bg" src="art/title/cover.webp?v=20261207b" alt="" draggable="false">
 <h1 class="ttl-logo" aria-label="Echoes of Lumen: Starlight Counter"><span class="tl-a">ECHOES</span><span class="tl-of">OF</span><span class="tl-b">LUMEN</span><span class="tl-sub"><i></i>STARLIGHT COUNTER<i></i></span><i class="tl-cut"></i><i class="tl-sp s1"></i><i class="tl-sp s2"></i><i class="tl-sp s3"></i></h1>
 <div class="ttl-nova" aria-hidden="true"><img src="art/nova/friendly.webp" alt="" draggable="false"><div class="ttl-bub"><small>NOVA</small>${TX('ตื่นแล้วเหรอ No.37! ยานรอเราอยู่นะ')}</div></div>
 <nav class="ttl-menu">${cont?`<button class="ttl-mi main" data-a="ttlcont"><span>CONTINUE</span><kbd>ENTER</kbd></button>`:''}<button class="ttl-mi ${cont?'':'main'}" data-a="newgame"><span>NEW GAME</span>${cont?'':'<kbd>ENTER</kbd>'}</button><button class="ttl-mi" data-a="sv_open" data-from="title" data-m="load">LOAD GAME</button><button class="ttl-mi" data-a="ttlopt">OPTION</button><button class="ttl-mi dim" data-a="exitgame">EXIT GAME</button></nav>${verTag()}</div></section>`},
bye(){return`<section class="ttl bye"><div class="byebox"><b>${TX('ปิดเกมแล้ว')}</b><p>${TX('บันทึกความคืบหน้าแล้ว · เบราว์เซอร์ไม่อนุญาตให้เกมปิดแท็บเอง กด Ctrl+W (Mac: ⌘+W) หรือปิดแท็บนี้')}</p><button class="btn main" data-a="title">${TX('← กลับเมนูหลัก')}</button></div></section>`},
intro(){return`<section class="intro"><video id="introv" src="art/title/intro.mp4" playsinline preload="auto"></video><button class="btn intro-snd" data-a="introsnd" hidden>${TX('🔊 แตะเพื่อเปิดเสียง')}</button><button class="btn cr-skip" data-a="introend">${TX('ข้าม ⏭')}</button></section>`},
home(){const C=P.camp,done=LS.get('ddr3-run-'+TODAY),g=LS.get('ddr3-ghost'),rift=C.clear.length>0;
 if(!C.open)return`<section class="hero"><div class="three">${['neptune','uranus','pluto'].map((i,k)=>`<div class="hp${k}">${heroArt(i)}</div>`).join('')}</div>
 <div class="ep"><small>ARK LUMEN · 2099</small><b>ECHOES OF LUMEN</b><span class="sub">${TX("ยาน ARK LUMEN หายไปในหลุมดำ ลูกเรือ 29 คนกระจายอยู่บนดาว 7 ดวง")}</span>
 <div class="row cta"><button class="btn main big" data-a="opening">${TX("▶ เริ่มการเดินทาง")}</button>${P.tut?'':`<button class="btn" data-a="tut">${TX("บทเรียน Part 1 (1 นาที)")}</button>`}</div></div></section>`;
 return bridge()},
stars(){const C=P.camp;
 // Star map in UI Guideline style B (TUM OK 19 Dec 2026): full-bleed map, UI only top-left + bottom-right, dark sci-fi navy panels.
 // Tap a planet = select it (card bottom-right), ออกเดินทาง! = the old data-a="planet" route (warp check etc. unchanged).
 // [planet x,y,diameter, label x,y] in % of art/maps/starmap.webp (2000x1055)
 const SPOS=[[23.5,60.9,7,23.9,71.4],[36.9,45.3,6.6,37.1,55.1],[52.3,40.8,7,53.3,51.5],[57.9,20.7,5.3,57.4,10.2],[66.7,32.2,6,67.8,41.7],[73.3,17.8,4.9,73.6,25.2],[79.4,7,5.3,80.6,15.2]];
 const nxt=(()=>{let n=-1;PLANETS.forEach((pl,i)=>{if(n<0&&planetOpen(i)&&!C.clear.includes(pl.id))n=i});if(n<0)PLANETS.forEach((pl,i)=>{if(planetOpen(i))n=i});return Math.max(0,n)})();
 if(S.sel==null||!PLANETS[S.sel]||!planetOpen(S.sel))S.sel=nxt;const si=S.sel;
 const st=i=>{const pl=PLANETS[i],open=planetOpen(i),ok=C.clear.includes(pl.id);return{pl,open,ok,cls:`${ok?'done':''} ${open?'open':'lock'} ${open&&!ok&&i===nxt?'next':''} ${i===si?'sel':''}`}};
 const btn=(xy,i)=>{if(!PLANETS[i])return'';const{pl,open,ok,cls}=st(i),prv=PLANETS[i-1];
  return`<button class="smb-pl ${cls}" style="left:${xy[0]}%;top:${xy[1]}%;width:${xy[2]}%" data-a="${open?'smsel':'noop'}" data-p="${i}" ${open?'':'disabled'} aria-label="${E(TX(pl.n))}"></button>
  <span class="smb-tag ${cls}" style="left:${xy[3]}%;top:${xy[4]}%;--r:${[-1.5,1.2,-1,1,-1.5,1.4,-1][i]||0}deg"><b>${E(TX(pl.n))}</b><small>${ok?'✓ '+TX('เคลียร์แล้ว'):open?E(TX(pl.sub)):'🔒 '+(pl.lock?TX('เร็วๆ นี้'):prv?TX('เคลียร์')+E(TX(prv.n)).replace(TX('ดาว'),'')+TX('ก่อน'):'')}</small>${ok?'<i class="st">✓</i>':open&&i===nxt?`<i class="st">${TX('ถัดไป!')}</i>`:''}</span>`};
 const{pl,ok}=st(si),ec=ELEM[pl.el]||{n:'',i:'',c:'#7fe9ff'},bs=CARDS[pl.boss],bimg=bs&&heroImg(pl.boss),bon=Math.min(2,Math.floor(Math.max(0,VER()-1)/5));
 const mis=typeof EXW!=='undefined'&&EXW[pl.id]?TX('สำรวจดาว ปลดผนึก 3 จุด แล้วบุกบอส'):TX('เลือกเส้นทางขึ้นไปหาบอส');
 if(S.smScroll!==si){S.smScroll=si;setTimeout(()=>{const m=document.querySelector('#app .smb-map');if(m&&m.scrollWidth>m.clientWidth+4)m.scrollLeft=m.scrollWidth*SPOS[si][0]/100-m.clientWidth/2},0)}
 return`<section class="smb">${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}<div class="smb-map"><div class="smb-in">${SPOS.map(btn).join('')}</div></div>
 <div class="smb-tl"><div class="r1"><button class="smb-back dk" data-a="${S.from==='title'?'title':'home'}">${S.from==='title'?TX('← กลับ'):TX('← ห้องควบคุม')} <kbd>ESC</kbd></button><h1>${TX('แผนที่ดวงดาว')}</h1></div>
 <div class="r2"><span class="pill dk">${TX('หมายเลข 37')} · Version <b>${VER()}</b></span><span class="pill dk">${`❤ ${TX('เลือดโบนัส')} <b>+${bon}</b>`}</span></div>
 <div class="nv"><img src="art/nova/friendly.webp" alt="" draggable="false"><p class="bx dk"><small>NOVA</small>${TX('ช่วยลูกเรือแล้ว')} ${ALLIDS.filter(id=>P.own[id]).length}/37 ${TX('คน')} · ${TX('ตายแล้วกลับมาเป็น Version ถัดไป ทุก 5 ร่าง ช่องเลือด +1 (สูงสุด +2)')}</p></div></div>
 <aside class="smb-br dk" style="--ec:${ec.c};${(()=>{const[x,y,d]=SPOS[si],dy=d*2000/1055;return`--ob:url(${new URL("art/maps/starmap.webp",location.href).href}) ${((x-d/2)/(100-d)*100).toFixed(2)}% ${((y-dy/2)/(100-dy)*100).toFixed(2)}%/${(10000/d).toFixed(1)}% ${(10000/dy).toFixed(1)}%`})()}"><span class="tag2">★ ${TX('ดาวที่')} ${si+1} · ${TX('ธาตุ')}${E(TX(ec.n))} ${ec.i||''}</span>
 <div class="top2"><i class="orb"></i><div><h2>${E(TX(pl.n))}</h2><p>${ok?'✓ '+TX('เคลียร์แล้ว · เล่นซ้ำได้'):E(TX(pl.sub))}</p></div></div>
 <div class="rws">${bs?`<div class="rw2">${bimg?`<img src="${bimg}" alt="" draggable="false">`:'<span class="ic">☠</span>'}<div><small>${TX('บอสของดาว')}</small>${E(TX(bs.n))}</div></div>`:''}${typeof PLMAP!=='undefined'&&PLMAP[pl.id]?`<div class="rw2"><span class="ic">🎵</span><div><small>${TX('ผ่านแล้วได้')}</small>${TX('แผ่นเพลงใหม่')}</div></div>`:''}<div class="rw2 w"><span class="ic">🗺</span><div><small>${TX('ภารกิจ')}</small>${mis}</div></div></div>
 <button class="btn main smb-go" data-a="planet" data-p="${si}">${TX('ออกเดินทาง!')} <kbd>ENTER</kbd></button></aside></section>`},
riftv(){return trialView()},
clogv(){return clogView()},
crewv(){return crewView()},
settings(){/* 20 Dec 2026 (TUM): the rhythm-assist and slow-mo-parry toggles were removed: they only changed the card-fight QTE */
 return`${backBar(TX('ตัวเลือกเกม'))}<section class="glass setl"><div class="row"><button class="btn" data-a="fwd" data-t="mus">${P.music&&!P.mute?TX('🎵 เพลง: เปิด'):TX('🎵 เพลง: ปิด')}</button><button class="btn" data-a="fwd" data-t="snd">${P.mute?TX('🔇 เสียง: ปิด'):TX('🔊 เสียง: เปิด')}</button></div>${''}<h2>${TX('บันทึกเกม')}</h2><div class="row"><button class="btn main" data-a="sv_open" data-m="save">💾 ${TX('บันทึกเกม')}</button><button class="btn svld" data-a="sv_open" data-m="load">📂 ${TX('โหลดเกม')}</button>${SVCK?`<button class="btn gold" data-a="sv_resume">▶ ${TX('กลับไปเล่นภารกิจต่อ')}</button>`:''}</div><h2>${TX('การแสดงผล')}</h2><div class="row">${[['auto',TX('อัตโนมัติ')],['portrait',TX('📱 แนวตั้ง (มือถือ)')],['landscape',TX('🖥 แนวนอน (คอม 16:9)')]].map(([o,t])=>`<button class="btn ${(localStorage.getItem('ddr3-orient')||window.__oriDef||'auto')===o?'gold':''}" data-a="setori" data-o="${o}">${t}</button>`).join('')}</div><h2>${TX('คุณภาพกราฟิก')}</h2><div class="row">${[['auto',TX('อัตโนมัติ')],['high',TX('✨ สูง (PC)')],['lite',TX('🔋 ประหยัดแบต')],['low',TX('🐢 ลื่นสุด (เครื่องสเปกต่ำ)')]].map(([o,t])=>`<button class="btn ${(localStorage.getItem('ddr3-gfx')||'auto')===o?'gold':''}" data-a="setgfx" data-o="${o}">${t}</button>`).join('')}</div><p class="sub" style="margin:.2em 0 .6em">${TX('ตอนนี้ใช้')}: ${({high:TX('✨ สูง (PC)'),lite:TX('🔋 ประหยัดแบต'),low:TX('🐢 ลื่นสุด (เครื่องสเปกต่ำ)')})[window.GFX]||''} · ${TX('ลื่นสุด = 30fps ลดความละเอียดและเอฟเฟกต์ เหมาะกับมือถือที่กระตุก')}</p>${echoSetRow()}${langSetRows()}<h2>${TX('วิธีสอนเล่น')}</h2><div class="row">${[['guide',TX('📘 สอนทีละขั้น')],['self',TX('💡 Hint จาก Nova')],['off',TX('🔕 ปิดทั้งหมด')]].map(([o,t])=>`<button class="btn ${tutModeOf()===o?'gold':''}" data-a="tutmode" data-o="${o}">${t}</button>`).join('')}</div><p class="sub" style="margin:.2em 0 .6em">${TX('ทีละขั้น = หยุดเกมสอนเมื่อเจอระบบใหม่ · Hint = เกมไม่หยุด Nova กระซิบสั้นๆ ที่มุมซ้ายล่าง · บทเรียนทุกบทอยู่ใน 📖 สอนเล่น')}</p>${gaSetRow()}<h2>${TX('อื่นๆ')}</h2><div class="row"><button class="btn" data-a="fwd" data-t="hlp">${TX('วิธีเล่น')}</button><button class="btn" data-a="tutlib">${TX('📖 สอนเล่น')}${tutNew()?`<i class="tlnew">${tutNew()}</i>`:''}</button><button class="btn" data-a="tut">${TX('ทวนบทเรียน')}</button><button class="btn" data-a="opening">${TX('ดูบทนำอีกครั้ง')}</button></div>${devStarRow()}<h2>New Game</h2><div class="row"><button class="btn ${S.wipeAsk?'main':''}" style="${S.wipeAsk?'background:#ff2d55;color:#fff':''}" data-a="wipe">${S.wipeAsk?'⚠ '+TX('ยืนยัน: ลบเซฟทั้งหมดและเริ่มใหม่?'):'🗑 New Game / '+TX('ลบเซฟทั้งหมด')}</button>${S.wipeAsk?`<button class="btn" data-a="wipeno">${TX('ยกเลิก')}</button>`:''}</div></section>`},
cmap(){const run=S.run,G=run.G,RH=WIDE2&&innerWidth>=1200&&innerWidth>innerHeight*1.3?Math.max(52,Math.min(76,Math.floor((innerHeight-56)/G.length))):76/* P1 wide map: all 10 floors in one screen */,H=G.length*RH,a=run.at,tr=run.trail.map(x=>x.join(':'));const Y=k=>(G.length-1-k)*RH+RH/2;
 const lines=[];G.forEach((row,k)=>row.forEach((n,j)=>n.nx.forEach(m=>{const on=tr.includes(k+':'+j)&&tr.includes((k+1)+':'+m),go=a&&a[0]===k&&a[1]===j;lines.push(`<line x1="${n.x*100}" y1="${Y(k)}" x2="${G[k+1][m].x*100}" y2="${Y(k+1)}" class="${on?'on':go?'go':''} ${k+2===G.length?'bs':''}"/>`)})));
 return campHead()+`${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}<p class="sub center">${run.train?TX('เขตฝึก 4 ชั้น · จบที่หัวหน้า · ตายในเขตฝึกไม่เสียร่าง'):TX('เลือกเส้นทางขึ้นไปหาบอส')+' · '+o2StepTxt(run)}</p>${run.train?'':o2Fore(run)}${WIDE2?hMapSide(run):''}
 <div class="cmap pbg${jrOn(run)?' jr':''}" style="height:${H}px;--pbg:url(${new URL((['ignis','zephyra'].includes(PLANETS[run.pi].id)?'art/maps/'+PLANETS[run.pi].id:'art/bg/'+PLANETS[run.pi].el)+'.webp',location.href).href})" data-pl="${PLANETS[run.pi].id}"><i class="cmgrid" aria-hidden="true"></i><svg viewBox="0 0 100 ${H}" preserveAspectRatio="none">${lines.join('')}</svg>${G.map((row,k)=>row.map((n,j)=>{const c=canGo(k,j),d=tr.includes(k+':'+j),cur=a&&a[0]===k&&a[1]===j,ic=NICO[n.t];
  return`<button class="cn t-${n.t} ${c?'can':''} ${d?'done':''} ${cur?'cur':''}" style="left:${n.x*100}%;top:${Y(k)}px" data-a="${c?'cnode':'noop'}" data-k="${k}" data-j="${j}" ${c?'':'disabled'} title="${TX(ic[1])}${c&&!run.train?' · '+o2StepTxt(run):''}"><span>${n.t==='crew'&&!d?'?':ic[0]}</span><small>${run.jr&&n.nm?E(TX(n.nm)):TX(ic[1])}</small>${!d&&!run.train&&O2GAIN[n.t]&&o2Tier(run)!=='ok'?`<em class="o2tip">🫧+${O2GAIN[n.t]}</em>`:''}</button>`}).join('')).join('')}</div>${jrSide(run)}
 <div class="row"><button class="btn sm" data-a="cquit">${run.train?TX('ออกจากเขตฝึก'):TX('ยอมแพ้ภารกิจ (นับเป็นการตาย)')}</button></div>`},
cend(){const run=S.run,pl=PLANETS[run.pi],fl=Math.min(run.trail.length,run.G.length),tot=run.G.length||1,first=S.alive&&S.firstClear&&!run.train;
 if(!S.alive)return cendFail(run,pl,fl,tot);
 if((!run.train)&&typeof pclView==='function')return pclView(run,pl,fl,tot,first);/* UI-04 dark debrief */
 const rows=[['🪐',TX(pl.n),''],['🧭',TX('ชั้นที่ผ่าน'),`${fl}/${tot}`]];
 if(first&&!CARDS[pl.boss].cpt)rows.push(['🤝',`${TX("ลูกเรือกลับมา")} ${CARDS[pl.boss].n}`,'+1']);if(first&&S.newCap)rows.push(['👑',`${TX('กัปตันเข้าร่วมทีม!')} ${CARDS[S.newCap].n}`,'CPT']);if(S.unlMain)rows.push(['🔓',TX('ปลดล็อกระบบใหม่!'),'NEW']);
 if(!S.alive)rows.push(['🧬',TX("ร่างถัดไป"),'Version '+VER()],['❤',TX("ข้อมูลโคลน"),String(P.camp.frag)],['❤️',`HP ${TX("สูงสุด")}`,`${hPmax()} ${TX('ช่อง')}`]);
 const ttl=run.train?(S.alive?'TRAINING CLEAR!':'TRAINING FAILED'):S.alive?'PLANET CLEAR!':'MISSION FAILED';let nxp=S.alive&&!run.train?PLANETS.findIndex((p2,i)=>i>run.pi&&planetOpen(i)&&!P.camp.clear.includes(p2.id)):-1;if(S.alive&&!run.train&&nxp<0&&planetOpen(run.pi+1))nxp=run.pi+1;
 return`${first&&S.newCap&&!S.capShown?capReveal(S.newCap):''}<div class="mcl-wrap ${S.alive?'':'fail'}"><div class="mc-top">${E(TX(pl.n))} · ${TX('ชั้น')} ${fl}/${tot}${astTag()}</div><h2 class="mc-title">${ttl}</h2><div class="mc-grid"><div class="mc-left">
 <section class="mcpan"><h3>${TX("สรุปภารกิจ")}</h3><ul class="mcrows">${rows.map(([i,l,v])=>`<li><span class="mi">${i}</span><span class="ml">${E(l)}</span><b>${E(v)}</b></li>`).join('')}</ul>
 <div class="mcprog"><i style="width:${fl/tot*100}%"></i><img src="art/nova/${S.alive?'happy':'crying'}.webp" alt="" style="left:${fl/tot*100}%"><span>${TX('ชั้น')} ${fl}/${tot}</span></div></section>
 <section class="mcpan"><h3>${TX("ของที่ได้")}</h3><ul class="mcrows sm"><li><span class="mi">🏆</span><span class="ml">SCORE</span><b>${(run.score||0).toLocaleString()}</b></li><li><span class="mi">${GCI}</span><span class="ml">${TX("Galaxy Coin")}</span><b>+${(run.loot.scrap||0).toLocaleString()}</b></li><li><span class="mi">${GEM}</span><span class="ml">${TX("คริสตัล")}</span><b>+${(run.loot.cry||0).toLocaleString()}</b></li></ul><p class="mcnote">${TX("ใช้อัปเกรดชุดเกราะ แกนพลังงาน และยาน ARK")}</p></section></div>
 <div class="mc-right">${S.growth.length?`<section class="mcpan"><h3>${TX("การเติบโตของหน่วย")}</h3><div class="mccards">${S.growth.map(mcCard).join('')}</div></section>`:''}
 ${nxp>=0?`<button class="mcnext mcgo" data-a="planet" data-p="${nxp}">🚀 ${TX("ไปลุยดาวถัดไป")} <small>${E(TX(PLANETS[nxp].n))}</small></button>`:''}<button class="mcnext ${nxp>=0?'mcsub':''}" data-a="home">▶ ${TX("กลับแผนที่ดวงดาว")}</button><div class="mcalt"><button class="btn" data-a="camp" data-p="${run.pi}" data-d="${run.dif||0}" data-tr="${run.train||''}">${S.alive?TX('เล่นอีกรอบ'):TX('ลองใหม่')}</button><button class="btn gold" data-a="ark">${TX("🚀 ไปอัปเกรด")}</button></div></div></div></div>`},
planet(){const pi=S.pi,pl=PLANETS[pi],ec=ELEM[pl.el],dm=difMax(pi),dk=deckOk(P.deck)?P.deck:DEF_DECK,bpn=deckBP(dk),ok=P.camp.clear.includes(pl.id),cap=capId()||dk[0],crew=[...new Set(dk)].filter(id=>id!==cap),cq=CPT_IDS.find(k=>CARDS[k].pl===pl.id),r0=recBP(pi,0);
 const lockS='<svg viewBox="0 0 24 24"><path fill="currentColor" d="M12 2a5 5 0 0 0-5 5v3H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8a2 2 0 0 0-2-2h-1V7a5 5 0 0 0-5-5zm-3 8V7a3 3 0 0 1 6 0v3zm3 4a2 2 0 0 1 1 3.7V20h-2v-2.3A2 2 0 0 1 12 14z"/></svg>';
 return`<div class="msn" style="--ec:${ec.c}"><div class="msn-bg" style="background-image:url(art/bg/${pl.el}.webp)"></div>
 <header class="msn-top"><div class="msn-ttl"><b>${TX("ภารกิจ:")} ${E(TX(pl.n))}</b><small>${E(TX(pl.sub))}</small></div>
 <div class="msn-hud"><div class="msn-ico"><button data-a="home" aria-label="${TX('← ห้องควบคุม')}">${bsvg('home')}</button><button data-a="ark" aria-label="${TX('ยาน ARK')}">${bsvg('ark')}</button><button data-a="settings" aria-label="${TX('ตั้งค่า')}">${bsvg('gear')}</button></div>
 <div class="msn-st">${NOMETA?'':`<i class="msn-bar"><i style="width:${Math.min(100,bpn/r0*100).toFixed(0)}%"></i></i>`}<span>${NOMETA?'':`<b class="goldt">BP ${bpn.toLocaleString()}</b> • `}HP ${teamHP(dk)} • O₂ ${100+10*P.ship.o2}</span></div></div></header>
 ${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}
 <div class="msn-body"><section class="msn-team"><h3>${TX("ทีมปัจจุบัน")}</h3>
 ${cq?`<div class="msn-cpt ${P.own[cq]?'got':''}"><span class="capri">${heroArt(cq)}</span><div><b>${E(CARDS[cq].n)}</b> <span class="chip">CPT</span><div class="sub">${P.own[cq]?TX('อยู่ในทีมแล้ว'):TX('เคลียร์ดาวนี้ครั้งแรก กัปตันจะเข้าร่วมทีม')}</div></div></div>`:''}
 <div class="msn-stage"><button class="msn-holo" data-a="deck" aria-label="${E(CARDS[cap].n)}"><span class="msn-beam"></span><span class="msn-fig">${heroArt(cap,{full:1})}</span><span class="msn-ped"></span><small>CAPTAIN · ${E(CARDS[cap].n)}</small></button>
 <div class="msn-crew">${crew.map(id=>`<button class="msn-pt" data-a="deck" style="--rc:${RAR[CARDS[id].r][1]}" title="${E(CARDS[id].n)}">${heroArt(id)}</button>`).join('')}</div></div></section>
 <section class="msn-dif"><h3>HEAT 🔥</h3><p class="sub">${ok?TX('เปิดกฎเพิ่มความท้าทาย · ทุกข้อ ศัตรูแกร่ง +12% ของดรอป +30%'):TX('เคลียร์ดาวนี้ก่อน แล้วจะเปิด HEAT ได้')}</p>${(()=>{const hs=heatSel(pi),h=hs.length,rb=Math.round(recBP(pi,0)*(1+HEAT_E*h)/100)*100;return`<div class="heatg">${HEAT_K.map(k=>`<button class="heatc ${hs.includes(k)?'on':''} ${ok?'':'lock'}" data-a="${ok?'heat':'noop'}" data-k="${k}" data-p="${pi}" ${ok?'':'disabled'}><i>${TRULES[k][2]}</i><b>${TX(TRULES[k][0])}</b><small>${TX(TRULES[k][1])}</small></button>`).join('')}</div>
 <button class="mdif heatgo" style="--dc:${h?'#ff7a3d':'#38e07b'}" data-a="camp" data-p="${pi}" data-d="0"><span class="core"></span><b>${h?`🔥 HEAT ${h}`:'Normal'}</b>${NOMETA?'':`<small>${TX("BP แนะนำ")} ${rb.toLocaleString()} ${bpn<rb?'<em class="warn">⚠</em>':'<em class="okk">✓</em>'}</small>`}<small>${TX("ศัตรูแกร่ง")} ×${(1+HEAT_E*h).toFixed(2)}, ${TX("ของดรอป")} ×${(1+HEAT_L*h).toFixed(1)}</small></button>`})()}</section></div>
 <section class="msn-dock"><h3>${TX("เขตฝึก (เล่นซ้ำได้)")}</h3><div class="msn-frame"><div class="msn-grid">
 <button class="mbtn hot" data-a="${ok?'camp':'noop'}" data-p="${pi}" data-tr="mat" ${ok?'':'disabled'}>${ok?'':'🔒 '}${GCI}${TX("ฟาร์มวัตถุดิบ ×2")}</button>
 <button class="mbtn" data-a="ark">${TX("ยาน ARK (อัปเกรด)")}</button><button class="mbtn" data-a="stars">${TX("กลับแผนที่ดวงดาว")}</button></div>
 <p class="sub center">${ok?TX("ด่านสั้น 4 ชั้น ไม่มีบอส ตายแล้วไม่เสียร่าง"):TX("ปลดล็อกเมื่อเคลียร์ดาวนี้")}</p></div></section></div>`},
ark(){const own=ALLIDS.filter(id=>P.own[id]).sort((a,b)=>(P.deck||[]).includes(b)-(P.deck||[]).includes(a)||lvl(b)-lvl(a));
 const mk=SHIP[S.arkm]?S.arkm:'o2',n=P.ship[mk]||0,[mnm,md]=SHIP[mk],mmax=n>=SHIPMAX,mc=SHIPC[n];
 const sel=own.includes(S.lsel)?S.lsel:own[0],sk=['a','c','w'].includes(S.hsec)?S.hsec:'a';
 return`${backBar(TX('ยาน ARK'))}${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}${NOMETA?'':`<h2 class="arkttl">${TX("ลูกเรือ: เลเวลและอุปกรณ์")}</h2>`}
 <div class="arkx"><section class="glass arkship"><div class="arkh"><h2>${TX("ยาน ARK LUMEN")}</h2>${curPill()}</div>
 <div class="shipv"><img class="shipimg" src="art/ark/ship.webp" alt="" draggable="false">${Object.keys(SHIP).map(k=>{const q=ARKHS[k],lv=P.ship[k]||0;return`<button class="hs ${k===mk?'on':''}" style="left:${q[2]}%;top:${q[3]}%" data-a="arkm" data-k="${k}" aria-label="${E(TX(SHIP[k][0]))}"><i>${lv}</i></button><span class="hsl ${k===mk?'on':''}" style="left:${q[0]}%;top:${q[1]}%;--ax:-${q[4]}%">${TX(SHIP[k][0])}</span>`}).join('')}
 <div class="mpop"><div class="mlv">Level ${n}/${SHIPMAX}</div><div class="mbar"><i style="width:${n/SHIPMAX*100}%"></i></div><div class="mdesc"><b>${TX(mnm)}</b><br>${TX(md)}</div></div></div>
 <div class="mpay">${mmax?`<button class="btn" disabled>MAX</button>`:`<button class="btn mbuy ${P.mat.scrap>=mc?'main':'poor'}" data-a="shipup" data-k="${mk}">${BRIc('scrap')} ${TX("Galaxy Coin")} <b>${mc}</b></button>`}<small>${TX("Galaxy Coinได้จากทุกการต่อสู้ Stellar Crystalได้จากหัวหน้า ลูกเรือที่ถูกควบคุม และบอส")}</small></div></section>
 <section class="glass pawv">${pawShop()}</section></div>
 ${NOMETA?'':`<section class="glass lineup"><h2 class="upttl">${TX("Upgrade ลูกเรือ")}</h2><div class="lnbox"><div class="lnhd">Upgrade Lineup</div>
 <div class="pedrow">${own.map(id=>`<button class="ped ${id===sel?'on':''}" data-a="lsel" data-id="${id}" style="--rc:${RAR[CARDS[id].r][1]}"><span class="pnm">${E(CARDS[id].n)}</span><span class="pfig">${heroArt(id,{full:1})}</span><span class="pbase"></span><small>Lv ${lvl(id)}${(P.deck||[]).includes(id)?' · ★':''}</small></button>`).join('')||`<p class="sub">${TX("ยังไม่มีลูกเรือ")}</p>`}</div>
 ${sel?hubHTML(sel,sk):''}</div></section>`}`},
crawl(){const C=CRAWL,T=x=>E(cRep(TX(x)));return`<section class="crawl" aria-label="${TX('ภาค XXXVII')}"><div class="cr-stars"></div><div class="cr-stars b"></div><p class="cr-intro">${T(C.intro)}</p>
 <div class="cr-tilt"><div class="cr-text"><p class="cr-ep">${T(C.ep)}</p><h2 class="cr-title">${T(C.title)}<small>${T(C.sub)}</small></h2>${C.paras.map(x=>`<p>${T(x)}</p>`).join('')}<ul>${C.goals.map(x=>`<li>${T(x)}</li>`).join('')}</ul><p>${T(C.last)}</p><p class="cr-end">${T(C.end)}<small>${T(C.end2)}</small></p></div></div>
 <button class="btn cr-skip" data-a="crawlend">${TX('ข้าม ⏭')}</button></section>`},
story(){const s=S.story,[who,txt]=s.lines[s.i];if(s.voI!==s.i){s.voI=s.i;voPlay(txt)}return hsView(s,who,txt)},
map(){const run=S.run,i=run.room,opts=run.opts[i]||[run.path[i]];return track()+`
 <div class="stats"><span>${TX("เลือด")} <b>${run.hp}/${run.max}</b></span><span>${TX("หน่วย")} <b>${run.deck.length}</b> ${TX("ใบ")}</span><span>SYNC <b>${run.sync}%</b></span><span>${TX("คะแนน")} <b class="goldt">${run.score}</b></span></div>
 <h2>${TX("ห้องที่")} ${i+1}: ${opts.length>1?TX('เลือกเส้นทาง'):TX('ประตูเดียว')}</h2>${run.field&&run.field[i]?(fe=>`<div class="fieldnote" style="--ec:${ELEM[fe].c}"><b>${ELEM[fe].i} ${TX("สนาม")}${ELEM[fe].f}</b> ${TX("ตัวละครธาตุ")}${ELEM[fe].n}${TX("แรงขึ้น 10% · ในเด็คคุณมี")} ${run.deck.filter(k=>CARDS[k].el===fe).length} ${TX("ใบ")}</div>`)(run.field[i]):''}<div class="doors">${opts.map(t=>`<button class="door d-${t}" data-a="enter" data-t="${t}"><span class="dico">${ICO[DOORICO[t]]}</span><b>${TY[t][0]}</b><span class="sub">${TY[t][1]}</span></button>`).join('')}</div>`},
reward(){/* UI v2 (TUM-approved Gemini mockup 02-victory-reward.html): left = MVP stage (watermark, quote above the stat ribbon), right = pick 1 of 3 k-cards.
 Hotkeys 1/2/3, S skip, R reroll. Cards size with container queries (css/victory-v2.css), so nothing is measured in JS. */
 const perm=S.rewPerm,rr=S.camp&&!S.free,run=S.run,F=S.f,p=F&&F.p,pl=S.camp&&run&&PLANETS[run.pi];
 const side=(S.rescued?rescueBox(S.rescued):'')+(S.armDrop?`<div class="rescue arm"><span class="aico">${ARMS[S.armDrop.t].i}</span><div><b>${TX("ได้อาวุธจากหัวหน้า!")}</b> ${ARMS[S.armDrop.t].n} ${'★'.repeat(S.armDrop.r+1)} <span class="sub">${S.armDrop.note}</span></div></div>`:'')+(S.gateOk!=null?`<p class="center rwGate"><b>${TX(S.gateOk?'ผ่านประตูเวลา! O₂ +25':'ไม่ทันเวลา · O₂ +10')}</b></p>`:'');
 // top telemetry
 const hp=p?Math.max(0,p.hp):run?run.hp:0,hm=p?p.max:run?run.max:1,hsn=(hm<=14)?hm:10,seg=(hm<=14)?hp:Math.round(Math.min(1,hp/Math.max(1,hm))*10);
 const top=S.free||!run?'':`<header class="k-glass vx-top"><div class="vx-tl"><span class="vx-dia" style="color:${pl?ELEM[pl.el].c:'#ff6a2a'}">◆</span><span>${pl?E(String(pl.id).toUpperCase()):E(ep().t)} · ${TX('ชั้น')} ${run.at?run.at[0]+1:Math.min((run.room||0)+1,7)}/${run.G?run.G.length:7}</span><small>${TX('โคลน')} No.37 V${VER()} · ${run.train?TX('เขตฝึกวัตถุดิบ'):(d=>d?TX(d):runD(run).n)({Normal:'ระดับปกติ',Hard:'ระดับยาก',Nightmare:'ระดับฝันร้าย'}[runD(run).n])}</small></div>
  <div class="vx-tr">${S.camp?`<span>O₂ <b class="em">${Math.min(100,Math.round(run.o2/(run.o2max||100)*100))}%</b>${o2Over(run)?`<em class="o2ov">+${o2Over(run)}</em>`:''}</span>`:''}<div class="vx-hp"><span>${TX('HP ทีม')}</span><div class="k-segs k-segs--em vx-segs">${Array.from({length:hsn},(_,i)=>`<i class="${i<seg?'on':''}"></i>`).join('')}</div><b class="hpn">${hp}/${hm}</b></div>${''}</div></header>`;
 // left: MVP stage
 const cap=UNL().cap&&capId(),mvp=(p&&p.lastHero)||cap||'mercury',mc=CARDS[mvp]||{},msrc=heroImg(mvp,{full:1}),st=(p&&p.st)||{};
 const L=S.free?'':`<section class="k-glass k-glass--gold vx-mvp"><div class="vx-wm" aria-hidden="true">VICTORY</div><div class="vx-mh"><div><div class="vx-k">COMBAT CLEARED</div><div class="vx-title">VICTORY</div></div><span class="vx-pill">★ MVP</span></div>
  ${msrc?`<img class="vx-hero" src="${msrc}" alt="" draggable="false">`:`<span class="vx-hero vx-art">${heroArt(mvp)}</span>`}
  <div class="vx-bottom">${side?`<div class="vx-side">${side}</div>`:''}${mc.q?`<div class="vx-quote">“${E(TX(mc.q))}”<small>— ${E(rwName(mvp).toUpperCase())}</small></div>`:''}
  <div class="k-glass vx-rib">${S.isTut?'':`<div class="vx-cell"><small>RANK</small><b class="gd">${formRank(F)}</b></div>`}${''}<div class="vx-cell"><small>TIME</small><b>${F&&(F.time||F.hT)?Math.round(F.time||F.hT)+'s':'-'}</b></div>${S.camp&&S.loot?`<div class="vx-cell"><small>LOOT</small><b class="gd">${GCI}+${S.loot.sc}</b></div>`:''}</div></div></section>`;
 // right: pick
 {return hRewardView(L,top,side,pl);}},

rest(){const run=S.run,bo=RBOON[S.rb==null?0:S.rb];{return hRestView(run,bo);}},
tutdone(){return`<section class="glass tdone"><h2 class="shout clear">${TX('ฝึกเสร็จแล้ว!')}</h2><p class="sub">${TX('สรุปสั้นๆ จำแค่นี้พอ')}</p><ol class="tsum"><li>${TX('🟢 <b>สวนกลับ</b>: ลงการ์ด และกดค้างที่ศัตรูเพื่อยิง')}</li><li>${TX('🔴 <b>ศัตรูบุก</b>: รอวงแดงเข้าวงทอง แล้วปัดป้องตามลูกศร')}</li><li>${TX('<b class="rc-atk">โจมตี</b> = ดาเมจ + กระสุน · <b class="rc-def">ป้องกัน</b> = โล่ · <b class="rc-sup">สนับสนุน</b> = ฮีล/บัฟ')}</li><li>${TX('🔗 <b>ต่อดาว</b>: ลงการ์ดตามสีดาวที่กะพริบ จะสอนตอนเล่นจริง')}</li></ol><p class="sub">${TX('Part 2 (ต่อดาว · ท่าไม้ตาย) และ Part 3 (ศัตรูมึน · หลบ · ท่าพิเศษบอส) จะสอนสั้นๆ ระหว่างภารกิจ เมื่อคุณชนะไปเรื่อยๆ')}</p><div class="row"><button class="btn main big" data-a="tutgo">${TX('ไปห้องควบคุม ▶')}</button></div></section>`},
end(){const run=S.run;if(typeof trialEndView==='function')return trialEndView(run);/* TUM 16 Dec: Trial result = PLANET CLEAR look */
 const wins=S.report.filter(x=>x.win).length,cleared=S.alive?7:Math.min(7,run.room),crT=S.crG.reduce((a,x)=>a+x[1],0);
 const ico=l=>l.startsWith(TX('ชนะ'))?'⚔️':l.startsWith(TX('เวลา'))?'⏱️':l.startsWith('LINK')?'🔗':l.startsWith('PERFECT')?'✨':l.startsWith(TX('เลือดเหลือ'))?'❤️':'⭐';

 return`<div class="mcl-wrap ${S.alive?'':'fail'}"><div class="mc-top">${S.prac?TX('ฝึกซ้อม'):'TRIAL'}${S.trial?' · '+trName(S.trial):''}${S.prac?'':` · ${TX("ห้อง")} ${cleared}/7`}</div><h2 class="mc-title">${S.alive?'MISSION CLEAR!':`${TX("ถอยทัพที่ห้อง")} ${run.room+1}`}</h2><div class="mc-grid"><div class="mc-left">
 <section class="mcpan"><h3>${TX("การให้คะแนน")}</h3><ul class="mcrows">${run.parts.map(([l,v])=>`<li><span class="mi">${ico(l)}</span><span class="ml">${E(l)}</span><b>+${v.toLocaleString()}</b></li>`).join('')}</ul>
 <div class="mcprog"><i style="width:${cleared/7*100}%"></i><img src="art/nova/${S.alive?'happy':'crying'}.webp" alt="" style="left:${cleared/7*100}%"><span>${TX("ห้อง")} ${cleared}/7</span></div>
 <div class="mctot"><span>${TX("รวม")}</span><b>⭐ ${run.score.toLocaleString()}</b></div>${S.trCry?`<div class="mctot sm"><span>${TX('ผ่านกฎนี้ครั้งแรก')}</span><b>${GEM} +${S.trCry}</b></div>`:''}</section>
 <section class="mcpan"><h3>${TX("รางวัลภารกิจ")}</h3><ul class="mcrows sm">${S.crG.map(([l,v])=>`<li><span class="mi">${GCI}</span><span class="ml">${E(l)}</span><b>${GCI} +${v}</b></li>`).join('')}</ul><div class="mctot sm"><span>${TX("รวม")} <small>(${TX("มีอยู่")} ${(P.mat.scrap||0).toLocaleString()})</small></span><b>${GCI} +${crT.toLocaleString()}</b></div></section></div>
 <div class="mc-right">${S.growth.length?`<section class="mcpan"><h3>${TX("การเติบโตของหน่วย")}</h3><div class="mccards">${S.growth.map(mcCard).join('')}</div></section>`:''}
 <button class="mcnext" data-a="home">▶ ${TX("ภารกิจต่อไป")}</button></div></div>
 </div>`},
card(){const id=S.cid,c=CARDS[id],st=cardStats(id),n=stars(id),rl=P.rolls[id]||[],fav=favArm(id),cur=P.eq[id],keys=Object.keys(P.arms).sort((a,b)=>armVal(b,id)-armVal(a,id));
 return`<div class="row"><button class="btn sm" data-a="${S.back||'deck'}">${TX("← กลับ")}</button><h2>${c.n}</h2>${NOMETA?'':`<span class="bpchip">BP <b>${bp(id).toLocaleString()}</b></span>`}</div>
 <section class="glass cdet"><div class="cdl">${cardHTML(id,'')}</div><div class="cdr">${NOMETA?`<p class="sub">${effText(cardVal(id,1))}</p>`:`<div class="starrow">${Array.from({length:10},(_,k)=>`<i class="${k<n?'on':''} ${k===4||k===9?'big':''}">★</i>`).join('')}</div><p class="sub">${TX("ดาว")} ${n}${TX("/10 · ได้การ์ดซ้ำอีก")} ${Math.max(0,10-n)} ${TX("ใบจะเต็ม · ทุกดาวพลังโจมตี +4% · ดาว 5 กรอบทองและท่าไม้ตาย +10% · ดาว 10 ตื่นรู้ พลังโจมตี +10%")}</p>
 <table class="stt">${Array.from({length:n},(_,k)=>({k:k===4?'s5':k===9?'s10':'atk',v:4})).map((x,k)=>`<tr><td>★${k+1}</td><td>${x.k==='s5'?TX('กรอบทอง · ท่าไม้ตาย +10%'):x.k==='s10'?TX('ตื่นรู้ · พลังโจมตี +10%'):`${STN[x.k]} +${x.v}%`}</td></tr>`).join('')||TX('<tr><td colspan=2 class="sub">ยังไม่มีดาว</td></tr>')}</table>
 <h3>${TX("ค่าพลังรวม")}</h3><div class="sttags">${['atk','crc','crd','chg','lnk'].map(k=>`<span class="chip">${STN[k]} +${Math.round(st[k]*1000)/10}%</span>`).join('')}</div>`}</div></section>
 ${NOMETA?'':`<section class="glass"><h2>${TX("อุปกรณ์")}</h2><p class="sub">${TX("อาวุธ เกราะ และแกนพลังงานอัปเกรดได้ที่ยาน ARK")} · ${ARMS[fav].i} ${ARMS[fav].n} +${(P.gear[id]||{}).w||0}</p>${UNL().ark?`<button class="btn gold" data-a="ark">${TX("ไปยาน ARK")}</button>`:''}</section>`}`},
/* Paw-Shop: redeem crew (live: Control Room menu 'ไถ่ตัว' and the ARK daily deal) */
shop(){const f=S.sf||'all',r=S.shopRes,ids=IDS.filter(id=>shopOK(id)&&(f==='all'||(f==='new'?!P.own[id]:CARDS[id].role===f))).sort((a,b)=>dealOn(b)-dealOn(a)||(P.own[a]?1:0)-(P.own[b]?1:0)||CARDS[a].r-CARDS[b].r||shopCost(a)-shopCost(b));
 const fb=(k,t)=>`<button class="btn sm ${f===k?'on':''}" data-a="sfilt" data-f="${k}">${t}</button>`;
 return`${backBar(TX('ไถ่ตัวลูกเรือ'))}<section class="glass pawv pawtop">${pawShop()}</section><section class="glass shopv"><div class="row"><h2>${TX('ไถ่ตัวลูกเรือ')}</h2><span class="sp"></span><span class="chip gold">${GCI} ${(P.mat.scrap||0).toLocaleString()}</span></div>
 <p class="sub">${TX('ลูกเรือของเราถูกโจรอวกาศจับไปขายเป็นทาส ใช้Galaxy Coinไถ่ตัวให้เป็นอิสระ แล้วเธอจะกลับมาร่วมทีม · บางคนไม่ได้ถูกจับหรอก แค่หลงความน่ารักของ Hewie จนไม่ยอมกลับยาน · ลูกเรือระดับบอสต้องช่วยบนดาวก่อน · กัปตัน CPT ได้จากการเคลียร์ดาวเท่านั้น')}</p>
 <div class="row sfil">${fb('all',TX('ทั้งหมด'))}${fb('new',TX('ยังไม่มี'))}</div>
 ${r?`<div class="shopres"><div class="srart">${heroArt(r.id)}</div><div><b>${E(CARDS[r.id].n)}</b> <span class="chip gold">${E(r.note)}</span></div></div>`:''}
 <div class="shopg">${ids.map(id=>{const c=shopCost(id),mx=NOMETA?!!P.own[id]:(P.own[id]||0)>=STARMAX+1,can=(P.mat.scrap||0)>=c&&!mx;return`<div class="shopi ${dealOn(id)?'deal':''}">${dealOn(id)?'<span class="dribbon">-50%</span>':''}${tile(id,{sq:1})}${(()=>{const p=hPow(id);return p?`<div class="rguide hsk">${hPowTag(p)}<small>${E(p.d)}</small></div>`:''})()}<button class="btn sm ${can?'main':''}" data-a="buy" data-id="${id}" ${can?'':'disabled'}>${mx?(NOMETA?TX('อยู่ในทีมแล้ว ✓'):TX('ดาวเต็ม')):`${P.own[id]?'★+1':TX('ไถ่ตัว')} · ${GCI}${c.toLocaleString()}`}</button></div>`}).join('')}</div></section>`},
help(){{return hHelpView();}}};
// ----- v16 intro video: NEW GAME's click is the gesture that lets it play with sound; if the browser still blocks it, play muted + offer a tap -----
function introRun(){try{if(!P.mute&&!introRun.vo){introRun.vo=new Audio(voFile('crawl','audio/vo/crawl_en.mp3')+'?v=20261207c');introRun.vo.preload='auto';introRun.vo.load()}}catch(e){}/* warm the crawl voice while the intro video plays */const v=document.querySelector&&document.querySelector('#introv');if(!v)return act('introend');
 v.muted=!!P.mute;v.onended=v.onerror=()=>act('introend');const p=v.play();if(p&&p.catch)p.catch(()=>{v.muted=true;v.play().catch(()=>act('introend'));const b=document.querySelector('#app .intro-snd');if(b&&!P.mute)b.hidden=false})}
function introStop(){const v=document.querySelector&&document.querySelector('#introv');if(v){v.onended=v.onerror=null;v.pause();v.removeAttribute('src');v.load()}}
// ----- v15 opening crawl: size the scroll to the text, then hand over to the story -----
function fadeAu(a,step){if(!a)return;let v=auGet(a);const t=setInterval(()=>{v-=step||.05;if(v<=0){clearInterval(t);try{a.pause()}catch(e){}}else try{auLvl(a,v)}catch(e){clearInterval(t)}},50)}
function crawlStop(){clearTimeout(crawlRun.t);try{const au=crawlRun.au;if(au){crawlRun.au=null;au.onloadedmetadata=au.onerror=null;au.pause();au.removeAttribute('src');au.load()}const bg=crawlRun.bg;if(bg){crawlRun.bg=null;fadeAu(bg,.02)}}catch(e){}}
function crawlRun(){crawlStop();crawlRun.on=1;const el=document.querySelector&&document.querySelector('#app .cr-text');if(!el){crawlRun.t=setTimeout(()=>act('crawlend'),0);return}
 const rm=window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches,h=el.offsetHeight,vh=innerHeight,dist=h+vh*1.35,endD=h+vh*.45;
 // #1 tighter ending: cut to NOVA as soon as the last line reaches the upper screen; the English NOVA voiceover sets the pace when sound is on
 const go=voDur=>{const sp=voDur?endD/Math.max(20,voDur-5.4):34,dur=Math.max(30,dist/sp),endT=voDur?voDur+.8:5+endD/sp+1.2;el.style.setProperty('--cr-d',(-dist)+'px');el.style.animationDuration=dur+'s';clearTimeout(crawlRun.t);crawlRun.t=setTimeout(()=>{const c=document.querySelector('#app .crawl');if(c)c.classList.add('out');setTimeout(()=>act('crawlend'),600)},rm?60000:endT*1000)};
 if(rm){el.classList.add('still')}
 if(!P.mute&&P.music){try{alertBgm.prime();const bg=crawlRun.bg=new Audio('audio/music/crawl_bgm.mp3');auLvl(bg,.14);const p=bg.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}if(P.mute||rm){go(0);return}try{const au=crawlRun.au=new Audio(voFile('crawl','audio/vo/crawl_en.mp3')+'?v=20261207c');au.volume=.95;let done=0;const fb=setTimeout(()=>{if(!done){done=1;go(0)}},1500);au.onloadedmetadata=()=>{if(crawlRun.au!==au||S.screen!=='crawl')return;clearTimeout(fb);if(!done){done=1;go(au.duration)}else{/* voice arrived after the 1.5 s fallback (cold CDN after a deploy): keep the scroll where it is, re-time the rest to the voice instead of dropping it */let an=null;try{an=el.getAnimations&&el.getAnimations()[0]}catch(e){}const fr=an&&an.effect&&an.effect.getComputedTiming().progress||0;go(au.duration);try{const a2=el.getAnimations&&el.getAnimations()[0];if(a2&&a2.effect)a2.currentTime=fr*a2.effect.getComputedTiming().duration}catch(e){}}const p=au.play();if(p&&p.catch)p.catch(()=>{})};au.onerror=()=>{if(!done){done=1;clearTimeout(fb);go(0)}};au.load()}catch(e){go(0)}}
// ----- v15 ambient space music for every screen outside battle (WebAudio synth, no files) -----
const AMB=(()=>{let bus=null,lp=null,dl=null,lfo=null,timer=null,nextC=0,nextB=0,ci=0;const mf=n=>440*Math.pow(2,(n-69)/12);
 const CH=[[38,[0,7,15,22,26]],[34,[0,7,16,21,26]],[36,[0,7,14,19,27]],[33,[0,7,15,22,24]]],BL=[74,77,79,81,84,86,89,91];
 function pad(t,root,v){const a=AC;for(const k of v){for(const det of[-7,7]){const o=a.createOscillator(),g=a.createGain();o.type=k<10?'triangle':'sawtooth';o.frequency.value=mf(root+12+k);o.detune.value=det;
   g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(k<10?.05:.022,t+3.2);g.gain.setValueAtTime(k<10?.05:.022,t+7);g.gain.linearRampToValueAtTime(0,t+11);o.connect(g);g.connect(lp);o.start(t);o.stop(t+11.1)}}
  const s=a.createOscillator(),sg=a.createGain();s.type='sine';s.frequency.value=mf(root);sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(.09,t+2.5);sg.gain.linearRampToValueAtTime(0,t+10.5);s.connect(sg);sg.connect(bus);s.start(t);s.stop(t+10.6)}
 function bell(t){const a=AC,n=BL[Math.floor(Math.random()*BL.length)],o=a.createOscillator(),o2=a.createOscillator(),g=a.createGain();o.type='sine';o2.type='sine';o.frequency.value=mf(n);o2.frequency.value=mf(n)*2.76;
  const v=.025+Math.random()*.03;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.01);g.gain.exponentialRampToValueAtTime(.0005,t+3.2);o.connect(g);o2.connect(g);g.connect(dl);g.connect(bus);o.start(t);o2.start(t);o.stop(t+3.3);o2.stop(t+3.3)}
 function tick(){if(!AC||!bus)return;const t=AC.currentTime;while(nextC<t+1.2){const[r,v]=CH[ci++%4];pad(nextC,r,v);nextC+=8}
  while(nextB<t+1.2){bell(nextB);nextB+=1.6+Math.random()*3.4}}
 const want=()=>(gestured&&pageOn&&P.music&&!P.mute&&S.screen!=='fight'&&S.screen!=='intro'&&S.screen!=='crawl'&&!window.__vicOn&&!window.__opOn&&!window.__mpOn&&!window.__alertOn);
 return{playing:()=>!!timer,start(){if(timer||!want())return;const a=ac();if(!a)return;
   bus=a.createGain();bus.gain.value=0;bus.gain.linearRampToValueAtTime(.5,a.currentTime+3);bus.connect(a.destination);
   lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=900;lp.Q.value=4;lp.connect(bus);
   lfo=a.createOscillator();const lg=a.createGain();lfo.frequency.value=.06;lg.gain.value=450;lfo.connect(lg);lg.connect(lp.frequency);lfo.start();
   dl=a.createDelay(2);dl.delayTime.value=.47;const fb=a.createGain();fb.gain.value=.5;const dlp=a.createBiquadFilter();dlp.type='lowpass';dlp.frequency.value=2400;dl.connect(dlp);dlp.connect(fb);fb.connect(dl);dlp.connect(bus);
   nextC=a.currentTime+.05;nextB=a.currentTime+1.5;ci=Math.floor(Math.random()*4);tick();timer=setInterval(tick,400)},
  stop(){if(!timer)return;clearInterval(timer);timer=null;const b=bus,l=lfo;bus=null;try{const t=AC.currentTime;b.gain.cancelScheduledValues(t);b.gain.setValueAtTime(b.gain.value,t);b.gain.linearRampToValueAtTime(0,t+1.2);setTimeout(()=>{try{b.disconnect();l.stop()}catch(e){}},1400)}catch(e){}},
  sync(){want()?this.start():this.stop()}}})();
/* TUM 15 Dec: Auto Dialog = story lines move on by themselves once the text is fully typed and the voice line (if any) has ended,
   after a short read pause that grows with the line length. Choice lines ('?') always wait for the player. Saved in P.autoDlg. */
function sAutoT(){if((!P.autoDlg)||S.screen!=='story'||!S.story){sAutoT.k='';return}const s=S.story,ln=s.lines[s.i];if(!ln||ln[0]==='?'){sAutoT.k='';return}
 const au=voPlay.au,talking=au&&!au.ended&&!au.paused;if(typeOn.busy||talking){sAutoT.k='';return}
 const k=s.i+'|'+s.lines.length;if(sAutoT.k!==k){sAutoT.k=k;/* TUM 15 Dec: voiced lines flow on almost at once (0.35 s); silent lines get a short read pause */sAutoT.at=performance.now()+(au&&au.ended?350:Math.min(1600,450+String(TX(ln[1])).length*14));return}
 if(performance.now()>=sAutoT.at){sAutoT.k='';act('snext',{})}}
if(typeof setInterval!=='undefined')setInterval(sAutoT,150);
// ----- typewriter story text with retro blips -----
function typeOn(){clearInterval(typeOn.t);typeOn.busy=false;if((typeof document==='undefined')||!document.querySelector)return;const el=document.querySelector('#app .vnbox p');if(!el)return;
 const full=el.textContent,seg=typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(full)].map(x=>x.segment):[...full];
 const who=S.story&&S.story.lines[S.story.i]&&S.story.lines[S.story.i][0],pf=who===SYS?330:who==='nex'?160:who===NOVA?1250:620+((hsh(String(who))%5)*55),wf=who==='nex'?'sawtooth':who===SYS?'triangle':'square';
 let k=0;el.textContent='';el.classList.add('typing');typeOn.busy=true;
 typeOn.finish=()=>{clearInterval(typeOn.t);el.textContent=full;el.classList.remove('typing');typeOn.busy=false};
 typeOn.t=setInterval(()=>{if(!el.isConnected){clearInterval(typeOn.t);typeOn.busy=false;return}k++;el.textContent=seg.slice(0,k).join('');const ch=seg[k-1]||'';if(k%2===1&&/\S/.test(ch)&&!/[.,!?…·]/.test(ch))tone(pf*(1+((k*7)%3)*.04),.035,wf,.035);if(k>=seg.length)typeOn.finish()},32)}
/* TUM 15 Dec: rescue box on the victory screen. The captain's line types on with the same blips as unvoiced story dialogue,
   the Truth Shard "decodes" from scrambled glyphs with a soft scan sound, then NOVA's hint fades in. Tap the box to show it all.
   Only on the first paint of a rescue (.rs-in); stops by itself when the box leaves the screen (card picked). */
function rsType(){clearInterval(rsType.t);const box=typeof document!=='undefined'&&document.querySelector&&document.querySelector('#app .rescue.rs-in');if(!box)return;
 if(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const segs=t=>typeof Intl!=='undefined'&&Intl.Segmenter?[...new Intl.Segmenter(undefined,{granularity:'grapheme'}).segment(t)].map(x=>x.segment):[...t];
 const rows=[...box.querySelectorAll(':scope>div>div')];if(!rows.length)return;
 const cp=SQUAD[S.rescued],pf=620+((hsh(String(cp||S.rescued))%5)*55),GL='▓▒░<>/\\#*+=01';
 const jobs=rows.map(r=>{const tn=r.lastChild&&r.lastChild.nodeType===3?r.lastChild:null,kind=r.classList.contains('rs-nova')?'fade':r.classList.contains('rs-shard')&&!r.classList.contains('dim')?'dec':'type';let gh=null;if(tn&&kind==='type'){gh=document.createElement('span');gh.className='rs-gh';r.appendChild(gh)}return{r,tn,gh,kind,full:tn?tn.nodeValue:'',seg:tn?segs(tn.nodeValue):[]}});
 box.classList.add('rs-tw');jobs.forEach(j=>{if(j.gh)j.gh.textContent=j.full;if(j.tn&&j.kind==='type')j.tn.nodeValue='';if(j.kind==='dec')j.tn.nodeValue=j.seg.map(c=>/\s/.test(c)?' ':GL[(Math.random()*GL.length)|0]).join('')});/* the ghost span keeps the full text's space so the box never grows while typing */
 let ji=-1,k=0,wait=Math.round(250/32);
 const done=()=>{clearInterval(rsType.t);jobs.forEach(j=>{j.r.classList.add('on');if(j.tn)j.tn.nodeValue=j.full;if(j.gh)j.gh.remove()});box.classList.add('rs-done')};
 box.addEventListener('pointerdown',done,{once:true});
 rsType.t=setInterval(()=>{if(!box.isConnected){clearInterval(rsType.t);return}if(wait>0){wait--;return}
  const j=jobs[ji];
  if(!j||k>=j.seg.length){ji++;k=0;const n=jobs[ji];if(!n)return done();n.r.classList.add('on');if(n.kind==='fade'){tone(1250,.12,'sine',.04);tone(1660,.14,'sine',.03,null,.07);wait=8}else if(n.kind==='dec'){tone(260,.28,'sine',.04,1100);wait=4}else wait=3;if(!n.tn)wait+=6;return}
  if(j.kind==='type'){k=Math.min(j.seg.length,k+2);/* 2 graphemes a tick (TUM 16 Dec: the box looked empty for too long) */j.tn.nodeValue=j.seg.slice(0,k).join('');const ch=j.seg[k-1]||'';if(k%4<2&&/\S/.test(ch)&&!/[.,!?…·"]/.test(ch))tone(pf*(1+((k*7)%3)*.04),.035,'square',.035);j.gh.textContent=j.seg.slice(k).join('');if(k>=j.seg.length){wait=6;j.gh.textContent=''}}
  else if(j.kind==='dec'){k=Math.min(j.seg.length,k+2);let t=j.seg.slice(0,k).join('');for(let i=k;i<j.seg.length;i++)t+=/\s/.test(j.seg[i])?' ':GL[(Math.random()*GL.length)|0];j.tn.nodeValue=t;if(k%6===0)tone(1700+Math.random()*700,.018,'triangle',.018);if(k>=j.seg.length)wait=6}
  else k=1e9},32)}
// ===== v21 save slots: 5 separate saves (localStorage ddr3-slot-1..5), each exportable/importable as its own .json file.
// A mid-run save keeps the run as it was on the last map/path screen (start of the current room), so a fight in progress restarts from its door.
const SLOTN=5,slotK=i=>'ddr3-slot-'+i;let SVCK=null;
function ckRun(){const s=S.screen;if(EXBUSY&&s==='cmap')return;/* a fight is opening on the planet map: its foe is already marked done, a save now would skip the fight */if(S.run&&!S.isTut&&(s==='map'||s==='cmap')){try{SVCK=JSON.stringify(S)}catch(e){SVCK=null}if(s==='cmap'&&SVCK&&SVCK!==AUTOK){AUTOK=SVCK;try{localStorage.setItem(AUTOSV,SVCK)}catch(e){}}}else if((!S.run&&s!=='settings'&&s!=='slots')||['cend','end','tutdone'].includes(s))SVCK=null;if(s==='cend'||(S.camp&&S.done)){AUTOK=null;try{localStorage.removeItem(AUTOSV)}catch(e){}}if(s==='cend')pendSave();else if(s!=='story')pendClear()}
// v57 guard: a finished planet's result (incl. NEW CAPTAIN reveal) is kept until the player leaves the result screen, so a page reload mid-story/result reopens it instead of dropping to the title
const PENDK='ddr3-pend';
function pendSave(){try{const o=Object.assign({},S,{story:null,screen:'cend',busy:false});localStorage.setItem(PENDK,JSON.stringify(o))}catch(e){}}
function pendClear(){try{localStorage.removeItem(PENDK)}catch(e){}}
function pendBoot(){try{const t=localStorage.getItem(PENDK);if(!t)return false;const o=JSON.parse(t);if(!o||!o.run||!o.camp){pendClear();return false}S=o;S.screen='cend';S.vicPlayed=0;S.capSfx=0;/* v58e: after an iOS tab reload the jingle plays on the first tap */return true}catch(e){pendClear();return false}}
// v49 auto-save: every planet-map node snapshot goes to localStorage; Continue Run restores it
const AUTOSV='ddr3-autorun';let AUTOK=null;
const autoRun=()=>{try{const t=localStorage.getItem(AUTOSV);if(!t)return null;const s=JSON.parse(t);return s&&s.run&&s.camp?s:null}catch(e){return null}};
const autoLabel=s=>`${TX(PLANETS[s.run.pi].n)} · ${TX('ชั้น')} ${s.run.at?s.run.at[0]+1:0}/${s.run.G.length}`;
function resumeRun(){const s=autoRun();if(!s)return false;S=s;S.screen='cmap';AUTOK=null;SFX.rare&&SFX.rare();render();return true}
const curBP=()=>{try{return deckBP(deckOk(P.deck||[])?P.deck:DEF_DECK)}catch(e){return 0}};
function slotData(){return{v:1,t:Date.now(),bp:curBP(),P:JSON.parse(JSON.stringify(P)),S:SVCK?JSON.parse(SVCK):autoRun()}}
function slotInfo(d){const p=d.P||{},c=p.camp||{},s=d.S,bpn=d.bp||0;
 const where=s&&s.run?(s.camp&&PLANETS[s.run.pi]?`${TX(PLANETS[s.run.pi].n)} · ${TX('ชั้น')} ${s.run.at?s.run.at[0]+1:0}/${s.run.G.length}`:`${TX('ฝึกซ้อม')} · ${TX('ห้อง')} ${Math.min((s.run.room||0)+1,7)}/7`):`${TX('ที่ห้องควบคุม')} · ${TX('เคลียร์ดาว')} ${(c.clear||[]).length}/${PLANETS.length}`;
 const pl=s&&s.run&&s.camp&&PLANETS[s.run.pi],img=pl?`art/maps/${pl.id}.webp`:s&&s.run?'art/bridge/mid.webp':'art/bridge/ok.webp',m=p.mat||{},cp=p.cap&&CARDS[p.cap];
 return{date:new Date(d.t).toLocaleString(),where,run:c.clone||1,bp:bpn,img,scrap:m.scrap||0,cry:m.cry||0,cap:cp?cp.n:''}}
function slotMigrate(){try{if(localStorage.getItem('ddr3-slots-mig'))return;localStorage.setItem('ddr3-slots-mig','1');let any=0;for(let i=1;i<=SLOTN;i++)if(localStorage.getItem(slotK(i)))any=1;if(!any&&P.camp&&P.camp.open)LS.set(slotK(1),{v:1,t:Date.now(),bp:curBP(),P:JSON.parse(JSON.stringify(P)),S:null})}catch(e){}}
slotMigrate();
function slotOk(d){return d&&typeof d==='object'&&d.P&&typeof d.P==='object'&&d.P.camp}
function slotLoad(d){Object.keys(P).forEach(k=>delete P[k]);Object.assign(P,JSON.parse(JSON.stringify(d.P)));saveP();SVCK=d.S?JSON.stringify(d.S):null;S=d.S?JSON.parse(SVCK):{screen:'home'};SFX.rare&&SFX.rare();render();window.scrollTo&&window.scrollTo({top:0})}
function slotAct(a,b){const i=b.i==='q'?'q':b.i==='a'?'a':+b.i||0,cur=i?LS.get(slotK(i)):null;
 if(a==='sv_open'){S={screen:'slots',from:b.from||S.from||null,svmode:b.m==='save'||b.m==='load'?b.m:null};return render()}/* TUM 20 Dec: save and load are separate buttons */
 if(a==='sv_back'){S={screen:'settings',from:S.from};return render()}
 if(a==='sv_resume'){if(!SVCK)return;S=JSON.parse(SVCK);return render()}
 if(a==='sv_no'){S.svq=null;return render()}
 if(a==='sv_menu'){S.svm=S.svm===i?null:i;S.svq=null;return render()}
 if(a==='sv_auto'){if(!(S.svq&&S.svq.i==='a')){S.svq={i:'a',k:'auto'};return render()}const d=LS.get('ddr3-prof');if(!slotOk({P:d}))return;S.svq=null;return slotLoad({P:d,S:SVCK?JSON.parse(SVCK):autoRun()})}
 if(a==='sv_save'){if(cur&&i!=='q'&&!(S.svq&&S.svq.i===i&&S.svq.k==='save')){S.svq={i,k:'save'};return render()}LS.set(slotK(i),slotData());S.svq=null;S.msg=i==='q'?TX('Quick Save แล้ว'):`${TX('บันทึกลง Slot')} ${i} ${TX('แล้ว')}`;S.svm=null;SFX.rare&&SFX.rare();return render()}
 if(a==='sv_load'){if(!slotOk(cur))return;if(!(S.svq&&S.svq.i===i&&S.svq.k==='load')){S.svq={i,k:'load'};return render()}return slotLoad(cur)}
 if(a==='sv_del'){if(!cur)return;if(!(S.svq&&S.svq.i===i&&S.svq.k==='del')){S.svq={i,k:'del'};return render()}try{localStorage.removeItem(slotK(i))}catch(e){}S.svq=null;return render()}
 if(a==='sv_exp'){if(!cur)return;const u=URL.createObjectURL(new Blob([JSON.stringify(cur)],{type:'application/json'})),l=document.createElement('a');const dt=new Date(cur.t),pd=n=>String(n).padStart(2,'0');l.href=u;l.download=`driftrun-slot${i}-${dt.getFullYear()}${pd(dt.getMonth()+1)}${pd(dt.getDate())}-${pd(dt.getHours())}${pd(dt.getMinutes())}.json`;document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);return}
 if(a==='sv_imp'){if(S.svq&&S.svq.i===i&&S.svq.k==='imp'&&S.svq.d){LS.set(slotK(i),S.svq.d);S.svq=null;S.msg=`${TX('นำเข้าไฟล์ลง Slot')} ${i} ${TX('แล้ว')}`;return render()}
  const f=document.createElement('input');f.type='file';f.accept='.json,application/json';f.onchange=()=>{const x=f.files&&f.files[0];if(!x)return;const rd=new FileReader();rd.onload=()=>{let d=null;try{d=JSON.parse(rd.result)}catch(e){}if(!slotOk(d)){S.msg=TX('ไฟล์เซฟไม่ถูกต้อง');SFX.deny&&SFX.deny();return render()}if(!d.t)d.t=Date.now();if(LS.get(slotK(i))){S.svq={i,k:'imp',d};return render()}LS.set(slotK(i),d);S.msg=`${TX('นำเข้าไฟล์ลง Slot')} ${i} ${TX('แล้ว')}`;render()};rd.readAsText(x)};f.click();return}}
VIEWS.slots=function(){const q=S.svq,m=S.svm,AT=LS.get('ddr3-autot'),md=S.svmode,SV=md!=='load',LD=md!=='save';
 const askT={save:TX('เขียนทับเซฟเดิมใน Slot นี้?'),load:TX('โหลดเซฟนี้? ความคืบหน้าที่ยังไม่ได้เซฟจะหายไป'),del:TX('ลบเซฟใน Slot นี้?'),imp:TX('เขียนทับ Slot นี้ด้วยไฟล์ที่นำเข้า?'),auto:TX('โหลดออโต้เซฟ? จะกลับไปที่จุดเซฟอัตโนมัติล่าสุด')};
 const ask=(i,k)=>`<div class="svq"><span>${askT[k]}</span><button class="btn main sm" data-a="sv_${k}" data-i="${i}">${TX('ยืนยัน')}</button><button class="btn sm" data-a="sv_no">${TX('ยกเลิก')}</button></div>`;
 const thumb=inf=>`<div class="svt"><img src="${inf.img}" alt="" draggable="false" onerror="this.onerror=null;this.src='art/bridge/ok.webp'"></div>`;
 const autoD={t:AT||Date.now(),P,S:SVCK?JSON.parse(SVCK):autoRun()},ai=slotInfo(autoD),qd=LS.get(slotK('q')),qok=slotOk(qd),qi=qok?slotInfo(qd):null;
 const top=`${LD?`<div class="svbig sva"><div class="svl1"><b>AUTO-SAVE</b><span class="svpill">${TX('ออโต้เซฟ')}</span><small>${E(ai.date)}</small></div>${thumb(ai)}<div class="svr"><button class="svload" data-a="sv_auto" data-i="a">LOAD</button></div>${q&&q.i==='a'?ask('a','auto'):''}</div>`:''}
 ${SV||qok?`<div class="svbig svqk"><div class="svl1"><b>QUICK SAVE</b>${SV?`<button class="svpill" data-a="sv_save" data-i="q">QUICK SAVE</button>`:''}<small>${qok?E(qi.date):TX('ยังไม่มีเซฟด่วน · กดปุ่มด้านบนเพื่อเซฟ')}</small></div>${qok?thumb(qi):'<div class="svt none"></div>'}<div class="svr">${qok&&LD?`<button class="svload" data-a="sv_load" data-i="q">LOAD</button>`:''}</div>${q&&q.i==='q'?ask('q',q.k):''}</div>`:''}`;
 const rows=[];for(let i=1;i<=SLOTN;i++){const d=LS.get(slotK(i)),ok=slotOk(d),inf=ok?slotInfo(d):null,k=q&&q.i===i?q.k:null;
  if(!ok){rows.push(`<div class="svs empty"><div class="svh"><b>SLOT ${i}</b><span>+ EMPTY</span></div>${k?ask(i,k):`<div class="svc">${SV?`<button class="svcreate" data-a="sv_save" data-i="${i}">＋ CREATE SAVE</button>`:''}<button class="svimp" data-a="sv_imp" data-i="${i}">⬆ ${TX('นำเข้าไฟล์')}</button></div>`}</div>`);continue}
  rows.push(`<div class="svs"><div class="svh"><b>SLOT ${i}</b><span>${E(inf.date)}</span></div><div class="svb">${thumb(inf)}<div class="svi"><p>${E(inf.where)} · ${TX('รอบที่')} #${inf.run}</p><p class="svm2"><span>${GCI} ${inf.scrap.toLocaleString()}</span><span>${GEM} ${inf.cry.toLocaleString()}</span>${inf.cap?`<span>★ ${E(inf.cap)}</span>`:''}</p><p class="svm2">🕒 ${E(inf.date)}</p></div>
  <div class="svr">${LD?`<button class="svload" data-a="sv_load" data-i="${i}" title="CLICK TO LOAD">LOAD</button>`:`<button class="svload svsave" data-a="sv_save" data-i="${i}">SAVE</button>`}<button class="svgear" data-a="sv_menu" data-i="${i}" aria-label="${TX('ตัวเลือก')}">${bsvg('gear')}</button></div></div>
  ${k?ask(i,k):m===i?`<div class="svmenu">${SV&&LD?`<button class="btn sm main" data-a="sv_save" data-i="${i}">💾 ${TX('บันทึกทับ')}</button>`:''}<button class="btn sm" data-a="sv_exp" data-i="${i}">⬇ ${TX('ส่งออกไฟล์')}</button><button class="btn sm" data-a="sv_imp" data-i="${i}">⬆ ${TX('นำเข้าไฟล์')}</button><button class="btn sm" data-a="sv_del" data-i="${i}">🗑 ${TX('ลบ')}</button></div>`:''}</div>`)}
 return`<div class="bkbar svbar"><button class="btn sm" data-a="sv_back">${TX('← กลับ')}</button><b>${md==='save'?TX('บันทึกเกม'):md==='load'?TX('โหลดเกม'):TX('บันทึก / โหลดเกม')}</b></div><section class="svl">${S.msg?`<div class="toastm">${E(S.msg)}</div>`:''}${top}<h3 class="svh3">MANUAL SAVES</h3>${rows.join('')}<p class="sub">${SVCK?TX('กำลังอยู่ในภารกิจ: เซฟจะเก็บจุดเริ่มห้องปัจจุบัน · '):''}${TX('แต่ละ Slot เก็บแยกกันในเบราว์เซอร์นี้ · กดเฟืองเพื่อส่งออกเป็นไฟล์ .json')}</p></section>`};
// #4 tutorial: draw a glowing arrow from NOVA's box to the highlighted thing, with a "tap here" tag, kept in place every frame

// v58e Victory jingle: plays through Web Audio (already unlocked by the first tap) so iOS Safari cannot block it when the
// result screen appears without a fresh tap, and it never fights other <audio> elements. Fallback: <audio>; if that is
// refused it retries on the next tap. A watchdog always clears __vicOn so the menu music can never stay silent.
let VICB=null;function vicLoad(){const a=AC;if(VICB||vicLoad.on||!a||typeof fetch!=='function')return;vicLoad.on=1;fetch('audio/music/victory.mp3?v=58e').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{VICB=buf}).catch(()=>{vicLoad.on=0})}
function vicJingle(){if(P.mute||!P.music)return;const view=S.help?'help':S.screen;let fin=0;const h={v:view,stop:null};
 const done=()=>{if(fin)return;fin=1;clearTimeout(h.wd);if(vicJingle.au!==h)return;vicJingle.au=null;window.__vicOn=0;AMB.sync()};
 const arm=ms=>{clearTimeout(h.wd);h.wd=setTimeout(done,ms)};
 window.__vicOn=1;AMB.stop();vicJingle.au=h;vicJingle.v=view;arm(9000);
 const viaWA=()=>{const a=ac();if(!a||a.state!=='running'||!VICB)return false;try{const g=a.createGain(),src=a.createBufferSource();g.gain.value=.75;src.buffer=VICB;src.connect(g).connect(a.destination);src.onended=done;src.start();
  h.stop=()=>{const n=a.currentTime;try{g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.linearRampToValueAtTime(0,n+.8);src.onended=null;setTimeout(()=>{try{src.stop()}catch(e){}},900)}catch(e){}};arm(VICB.duration*1000+800);return true}catch(e){return false}};
 if(viaWA())return;
 try{const au=new Audio('audio/music/victory.mp3');auLvl(au,.75);h.stop=()=>{au.onended=au.onpause=null;fadeAu(au,.04)};au.onended=au.onerror=done;au.onplaying=()=>arm(((au.duration||8)+1)*1000);
  const retry=()=>{document.removeEventListener('pointerdown',retry,true);if(fin||vicJingle.au!==h)return;if(!viaWA()){const p2=au.play();if(p2&&p2.catch)p2.catch(done)}};
  const p=au.play();if(p&&p.catch)p.catch(()=>{arm(15000);document.addEventListener('pointerdown',retry,true)})}catch(e){done()}}
vicJingle.stop=()=>{const h=vicJingle.au;if(!h)return;vicJingle.au=null;clearTimeout(h.wd);try{h.stop&&h.stop()}catch(e){}window.__vicOn=0;setTimeout(()=>AMB.sync(),1000)};
// Exit: desktop wrappers (Electron/NW.js/Tauri, e.g. a Steam build) really quit; a normal browser tab cannot be closed by a page it did not open, so we try, then show a 'game closed' screen
function quitGame(){try{saveP()}catch(e){}const w=window;try{if(w.electronAPI&&w.electronAPI.quit)return w.electronAPI.quit();if(w.nw&&w.nw.App)return w.nw.App.quit();if(w.__TAURI__){const t=w.__TAURI__;return(t.process&&t.process.exit?t.process.exit(0):t.window&&t.window.getCurrent().close())}}catch(e){}
 try{w.close()}catch(e){}try{w.open('','_self');w.close()}catch(e){}try{if(w.top!==w)w.top.close()}catch(e){}setTimeout(()=>{if(w.closed)return;S={screen:'bye'};render()},300)}
// Battle backdrop per environment: planet.bg overrides, else art/bg/<planet element>.webp; daily run uses the field element
/* v84c: the stage's element (planet element, else the daily field element): the dodge danger zone floods in as it */

// v58f UI polish: result screens rise in one piece at a time (50ms apart), only when the screen is first entered (CSS .sgi in css/ui-motion.css)
const SGSEL={cend:'.mf-in>*,.mf-nova,.mc-top,.mc-title,.mcpan,.mcrows li,.mcprog,.mctot,.mcnext,.mcalt,.dx-clone,.dx-deb>*',reward:'.vx-top,.vx-mvp,.vx-ph,.vx-col,.vx-foot'};SGSEL.end=SGSEL.cend;
function uiEnter(view){if(view===uiEnter.lv)return;uiEnter.lv=view;const q=SGSEL[view];if(!q)return;try{app.querySelectorAll(q).forEach((e,i)=>{e.style.setProperty('--sd',Math.min(i,12));e.classList.add('sgi')});app.classList.add('sgon');clearTimeout(uiEnter.t);uiEnter.t=setTimeout(()=>app.classList.remove('sgon'),1500)}catch(e){}}
/* Motion & Juice: numbers marked data-cu count up over 380ms when a view opens (LOW: shown at once) */
function kCountUp(){const els=[...document.querySelectorAll('#app [data-cu]')];if(!els.length)return;const D=380,t0=performance.now(),it=els.map(e=>{const s=e.textContent,m=s.match(/\d[\d,]*/);return m?{e,s,m:m[0],v:+m[0].replace(/,/g,'')}:null}).filter(x=>x&&x.v>0);const f=now=>{const k=Math.max(0,Math.min(1,(now-t0)/D))/* the first rAF time can be before t0: a negative k gave negative numbers for one frame */,q=1-Math.pow(1-k,3);for(const x of it)if(x.e.isConnected)x.e.textContent=x.s.replace(x.m,Math.round(x.v*q).toLocaleString());if(k<1)requestAnimationFrame(f)};requestAnimationFrame(f)}
/* TUM 16 Dec: alert BGM in the opening (picked "Rift Boss" = audio/music/boss.mp3). Starts on the first voiced line (OPENING[2], NOVA; was the radar
   line, so TUM heard the menu theme first and thought the song was wrong), louder under voice (was 7%: lost under the voice).
   iPhone: the story can open from a timer (crawl ends by itself), so the element is primed (muted play + pause) on the crawl's start tap.
   Runs through The Seed swallowing the ship (OPENING[6], no voice: louder), stops when NOVA reboots after the crash (OPENING[7]).
   Lines are matched by identity, so any slice of OPENING works. */
const ALERT_A=2,ALERT_B=6,ALERT_VO=.16,ALERT_LOUD=.32;
alertBgm.prime=()=>{if(alertBgm.au||alertBgm.pre||P.mute||!P.music)return;try{const a=alertBgm.pre=new Audio('audio/music/boss.mp3');a.loop=true;a.preload='auto';a.muted=true;const p=a.play();const un=()=>{if(alertBgm.au===a)return;try{a.pause();a.currentTime=0}catch(e){}a.muted=false};if(p&&p.then)p.then(un,()=>{a.muted=false});else un()}catch(e){}};
function alertBgm(){const s=S.story,ix=S.screen==='story'&&s&&s.lines&&!S.help?OPENING.indexOf(s.lines[s.i]):-1,on=(ix>=ALERT_A&&ix<=ALERT_B&&P.music&&!P.mute);
 let a=alertBgm.au;if(!on){if(a){alertBgm.au=null;window.__alertOn=0;const t0=Date.now(),v0=a.__v||0;const f=()=>{const k=1-(Date.now()-t0)/700;if(k<=0){try{a.pause()}catch(e){}return}auLvl(a,v0*k);setTimeout(f,50)};f()}return}
 window.__alertOn=1;if(!a){if(alertBgm.pre){a=alertBgm.au=alertBgm.pre;alertBgm.pre=null;a.muted=false}else try{a=alertBgm.au=new Audio('audio/music/boss.mp3');a.loop=true;a.preload='auto'}catch(e){return}}
 auLvl(a,a.__v=ix===ALERT_B?ALERT_LOUD:ALERT_VO);if(a.paused){const p=a.play();if(p&&p.catch)p.catch(()=>{})}}
function render(){ckRun();const run=S.run;EL.off=true;document.getElementById('hdr').textContent=S.isTut?TX('บทเรียน'):S.camp?`${TX(PLANETS[run.pi].n)} · ${TX("ชั้น")} ${run.at?run.at[0]+1:0}/${run.G.length}`:!run?'ECHOES OF LUMEN':`${TX("ด่าน #")}${S.seed||TODAY}${S.practice?TX(' · โหมดซ้อม'):''}${run&&S.screen!=='home'?` ${TX("· ห้อง")} ${Math.min(run.room+1,7)}/7`:''}`;
 const sb=document.getElementById('snd');sb.textContent=P.mute?TX('🔇 เสียง: ปิด'):TX('🔊 เสียง: เปิด');sb.setAttribute('aria-pressed',String(!P.mute));const mb=document.getElementById('mus');if(mb){mb.textContent=P.music&&!P.mute?TX('🎵 เพลง: เปิด'):TX('🎵 เพลง: ปิด');mb.setAttribute('aria-pressed',String(P.music&&!P.mute));mb.classList.toggle('off',!P.music||P.mute)}sb.classList.toggle('off',P.mute);if(S.screen!=='fight'||S.help||window.__hoard)MUS.stop();else{loadMus();if(!MUS.playing())MUS.start(musKind())}alertBgm();AMB.sync();const view=S.help?'help':S.screen;/* Motion & Juice: 240ms enter only when the view changes (not on in-place repaints) */if(render.vw!==view&&view!=='fight'&&!(document.documentElement.classList.contains('low'))){app.classList.remove('vin');void app.offsetWidth;app.classList.add('vin');clearTimeout(render.vt);render.vt=setTimeout(()=>app.classList.remove('vin'),420);setTimeout(kCountUp,0)}render.vw=view;app.dataset.view=view;if(document.body&&document.body.dataset)document.body.dataset.view=view==='home'&&P.camp.open?'bridge':view;{app.innerHTML=VIEWS[view]();render.lv=view}uiEnter(view);barkHandoff(view);{const w=app.querySelector('.tsw');if(w&&w.scrollWidth>w.clientWidth)w.scrollLeft=(w.scrollWidth-w.clientWidth)/2}{const ho=app.querySelector&&app.querySelector('.holo');if(ho&&ho.scrollWidth>ho.clientWidth+4){const n=ho.querySelector('.hpl.next');if(n)ho.scrollLeft=parseFloat(n.style.left)/100*ho.scrollWidth-ho.clientWidth/2}}S.linkPop=0;S.elPop=0;
 if(view==='story')typeOn();rsType();if(view==='crawl')crawlRun();else if(crawlRun.on){crawlRun.on=0;crawlStop()}if(vicJingle.au&&view!==vicJingle.v)vicJingle.stop();if(view==='intro')introRun();
 if((view==='end'||view==='cend')&&S.alive&&!S.vicPlayed){S.vicPlayed=1;vicJingle()}if(view==='cend'&&S.newCap&&S.firstClear&&!S.capShown&&!S.capSfx){S.capSfx=1;try{SFX.ur()}catch(e){}}
 if(FX.ok&&FX.sleep)FX.sleep();/* the main page's Pixi stage only served the card fight; the Star Hoard fight draws in its own frame */if(view==='reward')rwFit();
 gaAsk(view);if(view==='map')bdFit();if(view==='riftv')tcFit();o2Fx(view);if((view==='cmap')&&typeof setTimeout==='function')setTimeout(()=>{const el=document.querySelector&&document.querySelector('.cn.can');if(el&&el.scrollIntoView)el.scrollIntoView({block:'center',behavior:'smooth'})},60)}
// v86 reward screen: zoom the 3 cards to fill the right panel (PC/landscape), size the 1/2/3 bars to match, hotkeys 1/2/3, S, R
function rwFit(){}/* UI v2: reward cards size with CSS container queries (css/victory-v2.css) */
// UI v2 reward card texts (TUM 10 Dec): pill above the card + ★ line under the value, built from the card's own effects
// TUM 10 Dec (mockup 02): result cards show the English hero name and the mockup's role words
const rwName=id=>{const n=CARDS[id].n;;return(window.I18N&&I18N.en&&I18N.en[n])||n};

// UI v2 defeat screen (TUM-approved Gemini mockup 04-defeat.html): clone capsule on the left, debrief on the right.
// The taunt box shows one of 4 lines at random (Star Hoard lines talk about the ปัดป้อง! parry and losing stars; TUM 15 Dec: no shields in the new gameplay); the pills under it switch lines.
/* TUM 16 Dec (Hangover Hook): the closest real upgrade on the defeat screen. Coins are kept after a loss, so the number is true:
   cheapest sword line / Body Suit level still missing, the shortfall, and roughly how many normal fights pay for it (campWin: 15 x difficulty x salvager).
   No timer, no pressure: it only points at the upgrade page. Hidden when everything is maxed. */
/* cheapest sword/suit upgrade and the coins still missing (Mission Failed style B) */
function dxNeed(){const sc=P.mat.scrap||0,o=[];[0,1,2].forEach(k=>{const c=hSwCost(k);if(c!=null)o.push(c)});{const lv=hSuit();if(lv<SHIPMAX)o.push(SHIPC[lv])}if(!o.length)return null;return{need:Math.min(...o)-sc}}

function cendFail(run,pl,fl,tot){/* playtest 19 Dec: explore mode has no floors (it showed "ชั้น 0/10") = count seals instead: 3 seals, the boss fight = 4/4 */const EXM=typeof exOn==='function'&&exOn(run);if(EXM){const bs=S.f&&S.f.type==='boss';fl=bs?4:exSeals(run.ex);tot=4}
 const C=P.camp,v=VER(),hpN=hPmax(),up=false,F=S.f,foe=F&&F.foe,fn=foe&&foe.name?E(foe.name):TX('ศัตรู'),ft=F&&F.type,
 fa=foe?(()=>{try{return foeArt(foe)[1]}catch(e){return null}})():null,pn=E(TX(pl.n)),pct=Math.round(fl/tot*100),seg=Math.max(fl?1:0,Math.round(fl/tot*10));
 const T=[{img:'art/nova/scheming.webp',who:TX('NOVA · แซวผู้บัญชาการ'),pill:EXM?(fl>=4?TX('แพ้ที่บอส'):`${TX('ผนึก')} ${fl}/3`):`${TX('แพ้ชั้น')} ${fl||1}`,q:EXM?`${TX(fl>=4?'ไปถึงบอสแล้วนะผู้บัญชาการ! เดี๋ยวปลุกร่าง':'ยังไม่ทันถึงบอสเลยนะผู้บัญชาการ… เดี๋ยวปลุกร่าง')} <b>V${v}</b> ${TX('ให้ก็ได้ แต่รอบนี้อย่าเผลอหลับตอนศัตรูง้างมือล่ะ')} 😏`:fl<=1?`${TX('แพ้ตั้งแต่ชั้น 1 เลยเหรอผู้บัญชาการ? ไม่เป็นไร… เดี๋ยวปลุกร่าง')} <b>V${v}</b> ${TX('ให้ก็ได้ แต่รอบนี้อย่าเผลอหลับตอนศัตรูง้างมือล่ะ')} 😏`:`${TX('ไปได้ถึงชั้น')} ${fl} ${TX('เองเหรอผู้บัญชาการ? ไม่เป็นไร… เดี๋ยวปลุกร่าง')} <b>V${v}</b> ${TX('ให้ก็ได้ แต่รอบนี้อย่าเผลอหลับตอนศัตรูง้างมือล่ะ')} 😏`},
  {img:fa||'art/nova/shocked.webp',who:`${fn.toUpperCase()} · ${TX('สัญญาณเยาะเย้ยจากศัตรู')}`,pill:`${fn} ${TX('เยาะเย้ย')}`,q:`${TX('[BZZT] ตรวจพบความเร็วปัดป้องดาบระดับเต่าคลาน… ส่งโคลน')} <b>No.37</b> ${TX('ตัวถัดไปลงมาให้ฟันเล่นอีกสิ!')}`},
  {img:'art/nova/annoyed.webp',who:TX('NOVA · โหมดบ่นจริงจัง'),pill:TX('ปัดป้องไม่ทัน'),q:`${TX('ศัตรูพุ่งเข้ามาทีไรต้องกด ปัดป้อง! ตอนวงแดงหดถึงวงทองนะ! โคลน')} <b>V${Math.max(1,v-1)}</b> ${TX('โดนฟันจนดาวร่วงหมดเพราะความห้าวแท้ๆ เลยนะเนี่ย!')}`},
  {img:'art/captains/c37/gah.webp',who:`${TX('COMMANDER NO.37 · ร่างโคลน')} V${v} ${TX('ตื่นแล้ว')}`,pill:TX('No.37 ฮึดเอาคืน'),q:`${TX('ชิ… เมื่อกี๊แค่อุ่นเครื่อง ร่าง')} <b>V${v}</b> ${TX('พร้อมเต็มร้อยแล้ว ส่งฉันลงไปเอาคืนเดี๋ยวนี้!')}`}];
 if(S.tnt==null)S.tnt=Math.floor(Math.random()*(foe?4:3));if(!foe&&S.tnt===1)S.tnt=3;/* TUM 10 Dec: the taunt is picked at random, no visible dice button */const t=T[S.tnt%4];
 const tip=ft==='boss'||ft==='elite'?TX('อัปเกรดดาบลำแสงหรือ Body Suit แล้วจับจังหวะปัดป้องดาบให้ PERFECT'):TX('อัปเกรดดาบลำแสงหรือ Body Suit แล้วเก็บดาวให้มากก่อนปล่อย');
 {/* TUM OK 19 Dec 22:23 (playtest: screen too busy): style B MISSION FAILED, info on top, one big Retry, two small buttons */
  const nd=dxNeed(),tch=typeof matchMedia==='function'&&matchMedia('(pointer:coarse)').matches,ti=TX(tch?'วงแดงหดถึงวงทอง = กด ฟัน ตอนนั้น':'วงแดงหดถึงวงทอง = คลิกซ้าย ตอนนั้น');
  return`<div class="mf"><img class="mf-hero" src="art/heroes/c37_full.webp" alt="" draggable="false"><div class="mf-nova"><img src="${t.img}" alt="" draggable="false" onerror="this.src='art/nova/scheming.webp'"><div class="mf-bub">${t.q}</div></div>
  <main class="mf-in"><span class="mf-tag">MISSION FAILED</span><div><h1>${TX('ภารกิจล้มเหลว')}</h1><p class="mf-sub">${pn} · ${TX('ร่างโคลน')} ${v>1?`V${v-1} → `:''}V${v}</p></div><div class="mf-sp"></div>
  <div class="mf-tiles"><div class="mf-tile"><small>${TX(EXM?'ทำลายผนึก':'ไปถึงชั้น')}</small><b>${EXM?(fl>=4?TX('ถึงบอส'):fl+' / 3'):fl+' / '+tot}</b></div><div class="mf-tile"><small>${TX('HP ร่างใหม่')}</small><b class="em">${hpN} ${TX('ช่อง')}</b></div></div>
  <div class="mf-tip"><b class="mf-tk">TIP</b><span>${ti}</span></div>
  <div class="mf-act"><button class="mf-go dx-go" data-a="retry" data-p="${run.pi}" data-d="${run.dif||0}" data-tr="${run.train||''}">${TX('ลงสนามใหม่')} ▸▸ <kbd>ENTER</kbd></button>
  <div class="mf-row"><button class="mf-sec" data-a="gun">⚔ ${TX('อัปเกรดดาบ')}${nd?` <em>${nd.need<=0?TX('พร้อมอัปเกรด!'):TX('ขาด')+' '+nd.need+' '+bsvg('scrap')}</em>`:''}</button><button class="mf-sec ghost" data-a="home">← ${TX('แผนที่ดาว')}</button></div></div></main></div>`}}
// recommended pick: a heal card when team HP is under half, otherwise the highest rarity (first one on a tie)

if(typeof window!=='undefined'&&window.addEventListener){window.addEventListener('resize',()=>{if(S.screen==='reward')rwFit()});
 window.addEventListener('keydown',e=>{if(S.screen!=='reward'||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const t=e.target;if(t&&/INPUT|TEXTAREA|SELECT/.test(t.tagName))return;let b=null;
  if(/^Digit[1-3]$|^Numpad[1-3]$/.test(e.code))b=app.querySelector(`.vx-cta[data-k="${e.code.slice(-1)}"]`);else if(e.code==='KeyS')b=app.querySelector('.vx-foot [data-a="skip"]');else if(e.code==='KeyR')b=app.querySelector('.vx-foot [data-a="reroll"]:not([disabled])');
  if(b){e.preventDefault();b.click()}})}
// iPhone/iPad only allow tilt (parallax) after the player agrees, asked once from a tap
function askTilt(){try{const D=window.DeviceOrientationEvent;if(askTilt.done||!D||typeof D.requestPermission!=='function')return;askTilt.done=1;D.requestPermission().catch(()=>{})}catch(e){}}
const REVC=3;
// v49 rest stop: a random 3rd choice that can be rerolled for 1 Stellar Crystal
const RBOON=[{k:'mhp',i:'❤',t:'HP สูงสุด +6 (รอบนี้)'},{k:'sync',i:'⚡',t:'เกจทีม +50%'},{k:'o2',i:'🫧',t:'O₂ +25',camp:1},{k:'coin',i:'🪙',t:'Galaxy Coin +40',camp:1}];
const rbPick=cur=>{const ok=RBOON.map((b,i)=>i).filter(i=>i!==cur&&(!RBOON[i].camp||S.camp)&&!(RBOON[i].k==='sync'));return ok[Math.floor(Math.random()*ok.length)]};
const UI_NOSND=['play','sync','echo','introsnd','assist','lesnext'];
async function act(a,b){ac();if(!UI_NOSND.includes(a))SFX.ui(a,b);if(trialAct(a,b))return;if(hoardAct(a,b))return;
 if(a==='rreroll'){if((P.mat.cry||0)<1)return SFX.deny&&SFX.deny();P.mat.cry--;S.rb=rbPick(S.rb);saveP();SFX.rare();render();return}
 if(a==='boon'){const run=S.run,bo=RBOON[S.rb||0];if(bo.k==='mhp'){run.max+=HPU(6*HX);run.hp+=HPU(6*HX)}else if(bo.k==='sync')run.sync=Math.min(100,(run.sync||0)+50);else if(bo.k==='o2')run.o2=Math.min(run.o2max||100,(run.o2||0)+25);else if(bo.k==='coin'){P.mat.scrap=(P.mat.scrap||0)+40;saveP()}SFX.heal&&SFX.heal();nextRoom();return}
 if(a==='revive'||a==='giveup'){if(!S.revAsk||!S.f)return;S.revAsk=false;const p=S.f.p;/* v83 (TUM fb2): the box closes on the tap itself; the save, re-render and result screen load a frame later */const bx=document.querySelector('.revbox');if(bx)bx.remove();
  if(a==='revive'&&P.mat.cry>=REVC){P.mat.cry-=REVC;S.run.revUsed=1;p.hp=Math.round(p.max*.5);SFX.heal&&SFX.heal();if(S.f.hd){saveP();return hoardFight()}requestAnimationFrame(()=>{render();FX.flash&&FX.flash('#9ff3ff',.5);setTimeout(saveP,250)});return}
  S.busy=true;SFX.lose();setTimeout(()=>{S.run.hp=0;merge(p);render();setTimeout(()=>{S.busy=false;finish(false)},400)},30);return}
 
 if(a==='reroll'){if(!S.rew||(P.mat.cry||0)<1)return SFX.deny&&SFX.deny();P.mat.cry--;S.rrN=(S.rrN||0)+1;S.rew=rewardOpts(S.rewType||'fight');saveP();SFX.rare();render();return}
 if(a==='pzhome'||a==='pzquit'){if(!S.paused)return;const sv=qsCan();if(!sv){if(a==='pzhome'&&!S.pzq){S.pzq=1;SFX.click();return render()}if(a==='pzquit'&&!S.pzx){S.pzx=1;SFX.click();return render()}}if(sv)QS.save();try{MUS.stop(true)}catch(e){}try{FX.reset&&FX.reset()}catch(e){}saveP();S={screen:'home',msg:sv?TX('บันทึกแล้ว · กด "เล่นต่อรัน" เพื่อกลับไปที่ไฟต์นี้'):null};SFX.click();if(a==='pzquit')return quitGame();return render()}if(a==='pzsave'){if(!S.paused||!qsCan())return;S.qsOk=QS.save()?1:0;(S.qsOk?SFX.good:SFX.deny)();return render()}/* pause menu: quit to main menu (escape hatch) */if(a==='pause'){if(S.busy||tutBusy())return;S.paused=!S.paused;S.pzq=0;S.pzx=0;S.qsOk=0;try{MUS.muffle&&MUS.muffle(S.paused)}catch(e){}SFX.click();return render()}SFX.click();
 if(['start','practice','random','tut','camp','rift','opening','newgame'].includes(a))askTilt();
 if(a==='start'||a==='rift')newRun(TODAY,false);else if(a==='camp')campStart(+b.p,{dif:+b.d||0,train:b.tr||null});else if(a==='retry')campStart(+b.p,{dif:+b.d||0,train:b.tr||null,quick:1});else if(a==='devdr'){devDrawer(true)}else if(a==='devstar'){if(devStarOk(+b.p))campStart(+b.p,{dev:1})}else if(a==='planet'){S={screen:'planet',pi:+b.p};render()}else if(a==='ark'){S={screen:'ark'};render()}else if(a==='gearup')gearUp(b.id,b.s);else if(a==='arkm'){S.arkm=b.k;render()}else if(a==='lsel'){S.lsel=b.id;render()}else if(a==='hsec'){S.hsec=b.k;render()} else if(a==='shipup')shipUp(b.k);else if(a==='cnode')enterNode(+b.k,+b.j);else if(a==='noop')return;else if(a==='verreload'){location.reload();return}
 else if(a==='opening'){S={screen:'crawl'};render()}
 else if(a==='newgame'){gaStep('02_newgame');S={screen:'intro'};render()}else if(a==='introend'){if(S.screen!=='intro')return;gaStep('03_intro_end');introStop();S={screen:'crawl'};render()}
 else if(a==='introsnd'){const v=document.querySelector('#introv');if(v){v.muted=false;v.play().catch(()=>{})}const b=document.querySelector('#app .intro-snd');if(b)b.hidden=true}
 else if(a.startsWith('sv_'))return slotAct(a,b);else if(a==='ttlcont'){if(!resumeRun()){S={screen:'home'};render()}}else if(a==='resume'){resumeRun()}else if(a==='ttlopt'){S={screen:'settings',from:'title'};render()}else if(a==='title'){S={screen:'title'};render()}else if(a==='exitgame'){try{MUS.stop()}catch(e){}try{document.fullscreenElement&&document.exitFullscreen()}catch(e){}/* TUM 15 Dec: let the Success sound be heard before the window closes */setTimeout(quitGame,700)}
 else if(a==='crawlend'){if(S.screen!=='crawl')return;gaStep('04_crawl_end');crawlRun.on=0;crawlStop();const first0=!P.camp.open&&!P.tut&&!P.skipTut;if(first0){P.camp.op2=1;saveP()}story(first0?OPENING.slice(2,12):OPENING.slice(2),()=>{gaStep('05_story_end');const first=!P.camp.open;P.camp.open=1;saveP();if(first&&!P.tut&&!P.skipTut){tutPick(m=>{gaStep('06_pick_'+(m==='guide'?'guide':'play'));P.tut=1;/* TUM 16 Dec: in Star Hoard the step-by-step pick plays the 4-step dummy lesson first, then the first mission */if(m==='guide'){P.tutCamp=1;saveP();startTutorial();return}saveP();campStart(0,{dif:0})})}else{S={screen:'home'};render()}});}
 else if(a==='cquit'){S.done=false;campFinish(false)}else if(a==='practice')newRun(TODAY,true);else if(a==='random')newRun(Math.floor(Math.random()*1e8),true);else if(a==='tut')startTutorial();else if(a==='tutlib'){tutLib();return}else if(a==='softfull'){softFull(b.k);return}else if(a==='skiptut'){P.skipTut=P.skipTut?0:1;if(!P.skipTut)P.tips={};saveP();render();return}else if(a==='tutmode'){setTutMode(b.o);render();return} else if(a==='heat'){const k=b.k;P.heatSel=(P.heatSel||[]).includes(k)?P.heatSel.filter(x=>x!==k):[...(P.heatSel||[]),k];saveP();render();return}else if(a==='setaura'){const v=b.o;P.aura=v==='on'?true:v==='off'?false:null;saveP();render();return} else if(a==='wipe'){if(!S.wipeAsk){S.wipeAsk=1;return render()}try{const ks=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k!=='drf-lang'&&k!=='ddr3-orient')ks.push(k)}ks.forEach(k=>localStorage.removeItem(k));sessionStorage&&sessionStorage.clear()}catch(e){}window.__wiped=1;location.reload();return}
 else if(a==='wipeno'){S.wipeAsk=0;return render()}
 else if(a==='gaset'){gaSet(b.o==='1');return render()}
 else if(a==='setecho'){try{localStorage.setItem('hopt',JSON.stringify({...hopt(),ec:+b.o}))}catch(e){}return render()}
 else if(a==='setgfx'){try{localStorage.setItem('ddr3-gfx',b.o);localStorage.removeItem('ddr3-lite');if(b.o==='auto')localStorage.removeItem('ddr3-gfx-auto')}catch(e){}try{(/[?&]emb=1/.test(location.search)?parent:window).location.reload()}catch(e){location.reload()}return}else if(a==='setori'){try{localStorage.setItem('ddr3-orient',b.o)}catch(e){}try{(/[?&]emb=1/.test(location.search)?parent:window).location.reload()}catch(e){location.reload()}return}
 else if(a==='mplayer'){window.MPL&&window.MPL.toggle()}
 else if(a==='smsel'){S.sel=+b.p;render()}else if(a==='stars'||a==='riftv'||a==='settings'||a==='gun'||a==='clogv'||a==='crewv'){S={screen:a};render()}
 else if(a==='crewtab'){S.ctab=b.t;render()} else if(a==='locked'){if(b&&b.k==='home')return;SFX.deny();S.msg=b.k==='ark'?TX('ยาน ARK ปลดล็อกเมื่อเคลียร์ดาวอิกนิส'):TX('รอยแยกปลดล็อกเมื่อเคลียร์ดาวอิกนิส');render()}
 else if(a==='fwd'){const el=document.getElementById(b.t);if(el)el.click();return}
 else if(a==='setvo'){voStop();setVoLang(b.l);if(voHas(VOLANG)&&!P.mute){try{const au=new Audio(voFile('ready','audio/vo/ready.mp3'));au.volume=.9;const p=au.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}}return render()}/* short sample of the picked voice */
 else if(a==='setlng'){if(typeof setLang==='function')setLang(b.l);return}
 else if(a==='choose'){const s=S.story,o=s.lines[s.i][2][+b.k],run=S.run,cp=!!S.camp,x=o[1];if(cp){const hp=v=>{run.hp=Math.max(1,Math.min(run.max,run.hp+v))},o2=v=>{run.o2=Math.max(0,Math.min(run.o2max||100,run.o2+v))};
  if(x==='atk'){run.atk=(run.atk||0)+1;o2(-10)}else if(x==='sync'){hp(-HPU(5*HX));run.sync=Math.min(100,run.sync+40)}else if(x==='frag'){P.camp.frag++;saveP();if(/HP -/.test(o[2]))hp(-HPU(8*HX))}else if(x==='o2')o2(15);else if(x==='o2b')o2(30);else if(x==='heal')hp(Math.round(run.max*.3));else if(x==='arm'){P.mat.scrap+=40;saveP();hp(-HPU(6*HX));S.msg=`${TX('ได้Galaxy Coin')} +40`}}
  else if(x==='atk')run.atk=1;else if(x==='def'){run.max+=HPU(10*HX);run.hp+=HPU(10*HX)}else if(x==='sync')run.sync=40;s.lines.splice(s.i+1,0,[o[3],o[4]]);s.i++;SFX.link();render()} else if(a==='mateshy'){mateShy(b.id,1);return}
 else if(a==='capset'){if(P.own[b.id]){P.cap=b.id;saveP();SFX.rare()}S.capShown=1;render()}
 else if(a==='capclose'){S.capShown=1;SFX.click();render()} else if(a==='gacha'||a==='shop'){S={screen:'shop',sf:S.sf||'all'};}else if(a==='pawdeal'){S={screen:'shop',sf:'all'};render();window.scrollTo&&window.scrollTo({top:0})} else if(a==='sfilt'){S.sf=b.f;S.shopRes=null;render();return}
 else if(a==='buy'){return buy(b.id)}
 else if(a==='card'){const back=S.screen==='card'?S.back:S.screen;S.dkKeep=S.dk;S={...S,screen:'card',cid:b.id,back:back==='shop'?'shop':'deck'};render();return}
 else if(a==='equip'){for(const k in P.eq)if(P.eq[k]===b.k)delete P.eq[k];P.eq[b.id]=b.k;saveP();SFX.shield();render();return}else if(a==='unequip'){delete P.eq[b.id];saveP();SFX.click();render();return} else if(a==='clog'){return clogClaim(b.k)}else if(a==='clogall'){return clogAll()}
 else if(a==='snext'){if(typeOn.busy){typeOn.finish();return}S.story.i++;if(S.story.i>=S.story.lines.length){voStop();S.story.then()}else render()}else if(a==='sskip'){voStop();S.story.then()}else if(a==='sauto'){P.autoDlg=!P.autoDlg;saveP();sAutoT.k='';/* TUM 15 Dec: no full re-render here (it re-typed the current line); just flip the button */const bt=document.querySelector('#app [data-a="sauto"]');if(bt){bt.classList.toggle('on',!!P.autoDlg);bt.setAttribute('aria-pressed',P.autoDlg?'true':'false');bt.textContent='Auto Dialog '+(P.autoDlg?'✓':'▶')}else render()}
 else if(a==='tutgo'){if(P.tutCamp){P.tutCamp=0;saveP();campStart(0,{dif:0});return}S={screen:'home',msg:P.camp.clear.length?null:TX('กดปุ่ม ออกเดินทาง ด้านล่าง เพื่อเริ่มภารกิจแรก')};render()} else if(a==='enter')enterRoom(b.t);else if(a==='rinfo'){hRwInfo(b)}else if(a==='take'){hTake(b.id);nextRoom()}else if(a==='take'){S.run.deck.push(b.id);if(S.rewPerm&&!CARDS[b.id].bf){grant(b.id);saveP();S.rewPerm=false}if(CARDS[b.id].r>=2)(CARDS[b.id].r===3?SFX.ur:SFX.rare)();nextRoom()}else if(a==='skip')nextRoom();
 else if(a==='heal'){S.run.hp=Math.min(S.run.max,S.run.hp+Math.round(S.run.max*.3));SFX.heal();nextRoom()} else if(a==='home'){S={screen:'home'};saveP();render()}else if(a==='closehelp'){S.help=false;render()}
 if(['deck','gacha','shop'].includes(a))render();if(window.scrollTo&&['planet','ark','rift','cnode','opening','start','practice','random','tut','enter','home','take','skip','heal','remove','deck','gacha','shop'].includes(a))window.scrollTo({top:0})}
/* v58e battery: the 30Hz gun loop only runs on the battle screen */
/* v86: revive / give up answer on pointerdown, so the tap works at once */app.addEventListener('pointerdown',ev=>{const b=ev.target.closest&&ev.target.closest('.revbox [data-a]');if(!b||(ev.pointerType==='mouse'&&ev.button!==0))return;ev.preventDefault();ev.stopPropagation();act(b.dataset.a,b.dataset)},true);
app.addEventListener('click',ev=>{const b=ev.target.closest('[data-a]');if(!b||b.disabled)return;return act(b.dataset.a,b.dataset)});
document.getElementById('snd').addEventListener('click',()=>{P.mute=!P.mute;saveP();if(!P.mute){ac();SFX.click();if(S.screen==='fight')MUS.start(musKind())}else MUS.stop(true);render()});
const mbtn=document.getElementById('mus');if(mbtn)mbtn.addEventListener('click',()=>{P.music=!P.music;saveP();ac();if(P.music&&S.screen==='fight')MUS.start(musKind());else MUS.stop(true);render()});
document.getElementById('hlp').addEventListener('click',()=>{S.help=!S.help;ac();SFX.click();render();window.scrollTo&&window.scrollTo({top:0})});
// ----- failsafe: if the game stays locked for 10s (no QTE waiting), clear effects and hand control back -----
let busyMs=0;const wdT=setInterval(()=>{if(!S.busy){busyMs=0;return}busyMs+=500;if(busyMs>=10000){busyMs=0;recover()}},500);if(wdT&&wdT.unref)wdT.unref();
function recover(){console.warn('watchdog: recovering from a stuck state');try{FX.reset&&FX.reset()}catch(e){}S.busy=false;S.playing=null;
 if(S.screen==='fight'&&S.f){const {p,foe}=S.f;if(foe.hp<=0||p.hp<=0){if(check())return}}render()}
// ----- battle music: synth loops for normal fights (random variant), heavy-rock sample loop for bosses -----
// v20 planet tracks (ImagineArt): loop points in seconds, intro plays once then loops [ls,le]. menu_late = late-game menu theme (4+ planets cleared)
const MLOOP={ignis_battle:[5.4567,69.4512],ignis_boss:[10.2864,77.4883],zephyra_battle:[11.1224,75.1186],zephyra_boss:[11.4474,85.4372],menu_late:[9.7292,67.3340],menu_early:[2.3452,170.3781],team:[20.9676,125.3195]};
/* explore/run BGM per planet = audio/music/<id>_map.mp3 (TUM 19 Dec: Suno songs Ember Worlds / Windswept Planet / Electric Storm Planet / Cavern of the First Star; whole song loops, autoLoop trims padding). New planet song: add the file + its id here */
const PLMAP={ignis:1,zephyra:1,voltis:1,terra:1};
/* song titles for the control-room disc deck (unlocked when that planet is cleared) */
const PLMAP_T={ignis:'Ember Worlds',zephyra:'Windswept Planet',voltis:'Electric Storm Planet',terra:'Cavern of the First Star'};
const PLMUS={ignis:1,zephyra:1};
// v21 battle songs from the composer, in audio/music/bgm/ named <element>_<battle|boss>_<Title>.mp3 (title shown in the control-room player)
const BGM_FILES=['wind_battle_Shonen_Shuffle','wind_boss_Whirlwind_of_Brass','thunder_battle_Voltage_Surge','thunder_boss_High_Voltage_Showdown','earth_battle_Shonen_Groove','earth_boss_Heavens_Wrath','light_battle_Sparkling_Justice','light_boss_Heavenly_Fanfare','dark_battle_Midnight_Gambit','dark_boss_The_Organist','final_boss_The_Last_Final_Movement'];
const LEGACY_TR=[/* TUM 16 Dec: planet-1 titles */['ignis_battle','Ignite','fire'],['ignis_boss','Go my fire!!','fire'],['zephyra_battle','Zephyra Battle','wind'],['zephyra_boss','Zephyra Boss','wind'],['boss','Rift Boss','rift']];
const elK=(el,b)=>{const f=BGM_FILES.find(n=>n.startsWith(el+(b?'_boss_':'_battle_')));return f?'bgm/'+f:null};
const plKey=(pl,b)=>elK(pl.el,b)||(PLMUS[pl.id]?pl.id+(b?'_boss':'_battle'):null);
const MUSB={},MUSQ=[];let musL=null;
/* v88 perf (TUM: stutters): decode only the tracks this fight can play (the planet's battle + boss track), not all 16 (~800 MB of PCM).
 Called on the first sound gesture and on every fight render; tracks no longer wanted are dropped (a playing source keeps its own buffer). */
function musWant(){const pl=S.run&&S.run.pi!=null&&PLANETS[S.run.pi];if(pl){const wantBoss=!!(S.f&&S.f.type==='boss')||(typeof runFloor==='function'&&runFloor()>=(pl.floors||8)-2);return[plKey(pl,0),wantBoss?plKey(pl,1):null].filter(Boolean)}if(S.f&&S.screen==='fight'){musKind();return S.f.trk?[S.f.trk]:[]}return[]}
function loadMus(){const a=AC;if(!a||typeof fetch!=='function')return;loadMus.done=1;const w=musWant(),cur=MUS.cur&&MUS.cur();
 for(const k of Object.keys(MUSB))if(!w.includes(k)&&k!==cur)delete MUSB[k];
 for(let i=MUSQ.length-1;i>=0;i--)if(!w.includes(MUSQ[i]))MUSQ.splice(i,1);
 for(const k of w)if(!MUSB[k]&&musL!==k&&!MUSQ.includes(k))MUSQ.push(k);musPump()}
function musPump(){const a=AC;if(musL||!a||!MUSQ.length)return;if(S.busy){setTimeout(musPump,400);return}const n=musL=MUSQ.shift();
 fetch('audio/music/'+n+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{MUSB[n]=buf;autoLoop(n,buf);if(MUS.synthOn&&S.screen==='fight'&&!S.help&&(MUS.synthOn()||(MUS.cur&&MUS.cur()!==musKind()))){MUS.stop(true);setTimeout(()=>MUS.start(musKind()),200)}}).catch(()=>{}).then(()=>{musL=null;musPump()})}
// mp3 files have encoder padding (silence) at both ends: a plain loop then gaps/stutters every lap. For tracks without MLOOP, loop only the audible part.
function autoLoop(n,buf){if(MLOOP[n])return;const c=buf.getChannelData(0),sr=buf.sampleRate,lim=Math.floor(sr*.2);let i=0,j=c.length-1;while(i<lim&&Math.abs(c[i])<1e-4)i++;while(c.length-1-j<lim&&Math.abs(c[j])<1e-4)j--;if(j>i)MLOOP[n]=[i/sr,(j+1)/sr]}
// v45 beat sync: [BPM, first-beat offset s] per track, measured from the audio files (tools: onset comb search)
const BEATS={"bgm/dark_battle_Midnight_Gambit":[159.205,0.1],"bgm/dark_boss_The_Organist":[95,0.484],"bgm/earth_battle_Shonen_Groove":[150,0.227],"bgm/earth_boss_Heavens_Wrath":[160,0.084],"bgm/final_boss_The_Last_Final_Movement":[150,0.277],"bgm/light_battle_Sparkling_Justice":[155,0.256],"bgm/light_boss_Heavenly_Fanfare":[89,0.558],"bgm/thunder_battle_Voltage_Surge":[170,0.145],"bgm/thunder_boss_High_Voltage_Showdown":[99,0.199],"bgm/wind_battle_Shonen_Shuffle":[140.91,0.299],"bgm/wind_boss_Whirlwind_of_Brass":[150.335,0.189],"boss":[92,0.363],"ignis_battle":[150,0.052],"ignis_boss":[100,0.028],"zephyra_battle":[120,0.049],"zephyra_boss":[120,0.049]};
{const o={start:MUS.start.bind(MUS),stop:MUS.stop.bind(MUS),playing:MUS.playing.bind(MUS)};let src=null,g=null,kk=null,t0=0,mf=null;
 // ms to add so that something happening in `ms` lands on the music grid (ph=0 on the beat, .5 = off-beat). Grid = 1 beat, or 2 beats when the beat is under 0.42 s
 MUS.grid=()=>{const b=src&&kk&&BEATS[kk];if(!b||!AC)return 0;const p=60/b[0];return p<.42?p*2:p};
 MUS.beatIn=(ms,ph)=>{const b=src&&kk&&BEATS[kk];if(!b||!AC)return 0;const p=60/b[0],gr=p<.42?p*2:p,lp=MLOOP[kk],lat=(AC.outputLatency||AC.baseLatency||0);let e=AC.currentTime-t0-lat+ms/1000;
  if(lp&&e>=lp[1])e=lp[0]+(e-lp[1])%(lp[1]-lp[0]);const bm=window.BEATMAP&&BEATMAP[kk];if(bm&&bm.b.length>8){/* librosa beat map: land on the next real beat, prefer a strong hit (kick/snare) within ~1 grid */const em=e*1000,B=bm.b;let i=B.findIndex(x=>x>=em-15);if(i>=0){if(ph){const j=i+1<B.length?i+1:i;return Math.max(0,Math.round((B[i]+(B[j]-B[i])*ph)-em))}let k=i;for(let q=i;q<B.length&&B[q]-B[i]<=gr*1000*1.05;q++)if(bm.a[q]){k=q;break}return Math.max(0,Math.round(B[k]-em))}}const f=(((e-b[1])/gr-(ph||0))%1+1)%1;return Math.round((f<.02?0:(1-f))*gr*1000)};
 MUS.pos=()=>{if(!src||!kk||!AC)return null;const lp=MLOOP[kk];let e=AC.currentTime-t0-(AC.outputLatency||AC.baseLatency||0);if(lp&&e>=lp[1])e=lp[0]+(e-lp[1])%(lp[1]-lp[0]);return{e:e*1000,k:kk}};// v51 Lumen pulse (js/lumen.js)
 MUS.beatPer=ms=>{const gr=MUS.grid();if(!gr)return ms;const k=Math.max(1,Math.round(ms/1000/gr));return Math.round(k*gr*1000)};
 MUS.synthOn=()=>o.playing();MUS.cur=()=>kk;
 /* TUM 12 Dec (fb 6): one beat clock for every QTE in js/qte.js. beat = one music beat in ms, grid = the snap grid (1 or 2 beats), at(ms) = ms to add so a moment `ms` from now lands on a beat. 0 = no music (muted / bot) */
 window.BEAT={beat:()=>{if(!src||!kk||!AC)return 0;const bm=window.BEATMAP&&BEATMAP[kk],b=BEATS[kk];return bm&&bm.bpm?Math.round(60000/bm.bpm):b?Math.round(60000/b[0]):0},grid:()=>Math.round((MUS.grid()||0)*1000),at:(ms,ph)=>MUS.beatIn?MUS.beatIn(ms,ph):0};
 /* TUM 14 Dec: one music owner. While the Star Hoard fight iframe is open (window.__hoard), the iframe plays the fight BGM; the main game must never start its own (a late track decode, tab refocus or sound button used to start a 2nd track under it) */
 MUS.start=k=>{if(window.__hoard)return;if(!gestured||!pageOn||P.mute||!P.music||S.screen!=='fight')return;const a=ac();if(!a)return;if(!MUSB[k]){if(!MLOOP[k])return o.start(k);const fb=k.endsWith('_boss')?'boss':'battle';if(!MUSB[fb])return o.start('battle');k=fb}if(src&&kk===k)return;MUS.stop(true);kk=k;
  g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.3,a.currentTime+.8);g.connect(duckOut(a));src=a.createBufferSource();src.buffer=MUSB[k];src.loop=true;const lp=MLOOP[k];if(lp&&lp[1]<=MUSB[k].duration){src.loopStart=lp[0];src.loopEnd=lp[1]}mf=a.createBiquadFilter();mf.type='lowpass';mf.frequency.value=20000;src.connect(mf);mf.connect(g);src.start();t0=a.currentTime};
 MUS.muffle=on=>{if(!mf||!AC)return;const n=AC.currentTime;mf.frequency.cancelScheduledValues(n);mf.frequency.setValueAtTime(mf.frequency.value,n);mf.frequency.exponentialRampToValueAtTime(on?650:20000,n+(on?.15:.35))};
 /* v53: QTE slow-mo = music LOUDER (excitement); muffle is now used for Pause only */MUS.boost=on=>{if(!g||!AC)return;const n=AC.currentTime;g.gain.cancelScheduledValues(n);g.gain.setValueAtTime(g.gain.value,n);g.gain.linearRampToValueAtTime(on?.5:.3,n+(on?.12:.4))};
 MUS.stop=fast=>{o.stop(fast);if(src&&AC){const s0=src,g0=g,n=AC.currentTime;g0.gain.cancelScheduledValues(n);g0.gain.setValueAtTime(g0.gain.value,n);g0.gain.linearRampToValueAtTime(0,n+(fast?.15:.9));setTimeout(()=>{try{s0.stop();g0.disconnect()}catch(e){}},1100)}src=null;g=null;kk=null};
 MUS.playing=()=>!!src||o.playing()}
// ----- music only after the player interacts, and paused whenever the game is not on screen -----
// v20 menu themes (replace synth ambience): menu_early.mp3 (Suno, lonely) until 4+ planets cleared, then menu_late.mp3; team.mp3 on deck/card screens; <planet>_map.mp3 on that planet's path-select/run screens; synth only while loading/fallback
{const o={start:AMB.start.bind(AMB),stop:AMB.stop.bind(AMB),playing:AMB.playing.bind(AMB)};let src=null,g=null;
 const late=()=>!!(P.camp&&P.camp.clear&&P.camp.clear.length>=4),mk=()=>{if(S.screen==='deck'||S.screen==='card')return 'team';const pl=S.camp&&S.run&&S.run.pi!=null&&PLANETS[S.run.pi];if(pl&&PLMAP[pl.id]&&!['story','cend','crawl'].includes(S.screen))return pl.id+'_map';return late()?'menu_late':'menu_early'},want=()=>(gestured&&pageOn&&P.music&&!P.mute&&S.screen!=='fight'&&S.screen!=='intro'&&S.screen!=='crawl'&&!window.__vicOn&&!window.__opOn&&!window.__mpOn&&!window.__alertOn);
 const ld={};function loadMenu(a,k){if(ld[k]||typeof fetch!=='function')return;/* keep one decoded menu/map song besides the one playing (a 3 min song is ~60 MB of PCM) */for(const x of Object.keys(ld))if(x!==k&&x!==sk){delete ld[x];delete MUSB[x]}ld[k]=1;fetch('audio/music/'+k+'.mp3').then(r=>r.arrayBuffer()).then(b=>new Promise((ok,no)=>a.decodeAudioData(b,ok,no))).then(buf=>{MUSB[k]=buf;autoLoop(k,buf);if((o.playing()||src)&&mk()===k){o.stop();AMB.start()}}).catch(()=>{})}
 let sk=null;AMB.start=()=>{if(!want())return;const k=mk();if(src&&sk===k)return;const a=ac();if(!a)return;loadMenu(a,k);const buf=MUSB[k];if(!buf){if(!src)o.start();return}if(src)AMB.stop();o.stop();sk=k;
  g=a.createGain();g.gain.value=0;g.gain.linearRampToValueAtTime(.3,a.currentTime+2);g.connect(a.destination);src=a.createBufferSource();src.buffer=buf;src.loop=true;const lp=MLOOP[k];if(lp[1]<=buf.duration){src.loopStart=lp[0];src.loopEnd=lp[1]}src.connect(g);src.start()};
 AMB.stop=()=>{o.stop();if(src&&AC){const s0=src,g0=g,n=AC.currentTime;g0.gain.cancelScheduledValues(n);g0.gain.setValueAtTime(g0.gain.value,n);g0.gain.linearRampToValueAtTime(0,n+1.2);setTimeout(()=>{try{s0.stop();g0.disconnect()}catch(e){}},1400)}src=null;g=null;sk=null};
 AMB.playing=()=>!!src||o.playing()}
// Daily Rift / non-planet fights: a random track per fight. To add a new song, drop audio/music/<name>.mp3 and add <name> to a list below (optional loop points in MLOOP)
const BATTLE_TRACKS=['ignis_battle','zephyra_battle',...PLANETS.map(p=>elK(p.el,0)).filter(Boolean)],BOSS_TRACKS=['boss','ignis_boss','zephyra_boss',...PLANETS.map(p=>elK(p.el,1)).filter(Boolean)];
const musKind=()=>{const boss=S.f&&S.f.type==='boss',pl=S.run&&S.run.pi!=null&&PLANETS[S.run.pi];const pk=pl&&plKey(pl,boss);if(pk){const k=pk;if(MUSB[k]||!loadMus.done)return k}
 if(!pl&&S.f){const L=boss?BOSS_TRACKS:BATTLE_TRACKS;if(!S.f.trk||!L.includes(S.f.trk)){const ok=L.filter(k=>MUSB[k]);const pool=ok.length?ok:L;let k=pool[Math.floor(Math.random()*pool.length)];if(pool.length>1&&k===musKind.last)k=pool[(pool.indexOf(k)+1)%pool.length];S.f.trk=k;musKind.last=k}if(MUSB[S.f.trk]||!loadMus.done)return S.f.trk}return boss?'boss':(S.f&&S.f.mv)||'battle'};
function setPage(on){if(on===pageOn)return;pageOn=on;
 if(!on){try{AC&&AC.state==='running'&&AC.suspend()}catch(e){}}
 else{try{AC&&AC.state==='suspended'&&AC.resume()}catch(e){}if(S.screen==='fight'&&!S.help)MUS.start(musKind());AMB.sync()}}
const onGesture=()=>{if(!gestured){gestured=true;setTimeout(()=>AMB.sync(),0)}};['pointerdown','keydown','touchstart'].forEach(ev=>document.addEventListener(ev,onGesture,{capture:true,passive:true}));
/* v58e battery: no endless rAF heartbeat (it kept the page drawing every frame on static screens); ping one frame per check instead */let lastRaf=Date.now(),rafAsk=0;const rafPing=()=>{if(rafAsk||typeof requestAnimationFrame!=='function')return;rafAsk=1;requestAnimationFrame(()=>{rafAsk=0;lastRaf=Date.now()})};rafPing();
let inView=true;if(typeof IntersectionObserver==='function'){try{new IntersectionObserver(es=>{inView=es[es.length-1].isIntersecting;pageCheck()}).observe(document.body)}catch(e){}}
const pageCheck=()=>setPage(!document.hidden&&inView&&(typeof requestAnimationFrame!=='function'||Date.now()-lastRaf<4000));
document.addEventListener('visibilitychange',pageCheck);window.addEventListener('pagehide',()=>setPage(false));window.addEventListener('pageshow',pageCheck);
const pgT=setInterval(()=>{rafPing();pageCheck()},500);if(pgT&&pgT.unref)pgT.unref();
// ----- v21 Control-room music player: replay battle BGM the player has won with. Glass card UI, playlist, favourites, repeat. -----
// To add a song: drop audio/music/bgm/<element>_<battle|boss>_<Song_Title>.mp3 and add its file name (no .mp3) to BGM_FILES. The title shown comes from the file name.
// Planets whose element has a bgm file use it in battle automatically; tracks unlock in the player when the player wins a fight with them.
window.MPL=(()=>{const sub=(e,b)=>{const el=ELEM[e],pl=PLANETS.find(x=>x.el===e);return(el?el.i+' '+(pl?TX(pl.n):el.n):e==='final'?'👑 FINAL':'PRACTICE')+' · '+(b?'BOSS':'BATTLE')};
 /* TUM 16 Dec: the Starlight Warp minigame song joins the deck as "Twinkle Starlight"; unlocked by flying the warp once (P.warpSeen) */
 const TR=[{k:'warp_starlight_flight',t:'Twinkle Starlight',e:'warp',b:false,s:'🚀 STARLIGHT WARP · MINIGAME',lk:'บินวาร์ปข้ามดาวเพื่อปลดล็อก'},...PLANETS.filter(pl=>PLMAP[pl.id]&&PLMAP_T[pl.id]).map(pl=>({k:pl.id+'_map',t:PLMAP_T[pl.id],e:pl.el,b:false,x:1,pl:pl.id,s:(ELEM[pl.el]?ELEM[pl.el].i+' ':'')+TX(pl.n)+' · EXPLORE'})),...LEGACY_TR.map(([k,t,e])=>({k,t,e,b:k.endsWith('boss'),s:sub(e,k.endsWith('boss'))})),...BGM_FILES.map(n=>{const m=n.match(/^([a-z]+)_(battle|boss)_(.+)$/)||[0,'',n.includes('boss')?'boss':'battle',n];return{k:'bgm/'+n,t:m[3].replace(/_/g,' '),e:m[1],b:m[2]==='boss',s:sub(m[1],m[2]==='boss')}})];
 /* UI-17: the planet whose clear unlocks a track (null = unlocked by winning a fight with it, e.g. Rift boss / final) */
 const plOf=t=>PLANETS.find(pl=>t.pl===pl.id||plKey(pl,0)===t.k||plKey(pl,1)===t.k)||null;
 /* the deck list: planet order (battle then boss), then fight-only tracks; old tracks no planet uses any more stay hidden until owned */
 const pIx=t=>{if(t.e==='warp')return 2.5;const pl=plOf(t);return pl?PLANETS.indexOf(pl)*3+(t.x?0:t.b?2:1):999},TRV=()=>TR.filter(t=>M.lib[t.k]||plOf(t)||!PLANETS.some(pl=>pl.el===t.e)).sort((a,b)=>pIx(a)-pIx(b));
 const M=P.mp=Object.assign({fav:{},rep:'all',vol:.8,fo:0,lib:{},shf:0,dur:{}},P.mp||{});M.dur=M.dur||{};
 /* UI-17: deck settings also live in localStorage 'lumen_cr_bgm' (last track, repeat, shuffle, volume) */
 try{const j=JSON.parse(localStorage.getItem('lumen_cr_bgm')||'null');if(j){if(j.k)M.last=j.k;if(j.rep)M.rep=j.rep;M.shf=j.shf?1:0;if(isFinite(j.vol))M.vol=Math.max(0,Math.min(1,+j.vol))}}catch(e){}
 const keep=()=>{try{localStorage.setItem('lumen_cr_bgm',JSON.stringify({k:cur,rep:M.rep,shf:M.shf,vol:M.vol}))}catch(e){}saveP()};
 const lib=()=>{if(P.warpSeen)M.lib.warp_starlight_flight=1;(P.camp.clear||[]).forEach(id=>{const pl=PLANETS.find(x=>x.id===id);if(pl){[0,1].forEach(b=>{const k=plKey(pl,b);if(k)M.lib[k]=1});if(PLMAP[pl.id]&&PLMAP_T[pl.id])M.lib[pl.id+'_map']=1}});return TR.filter(t=>M.lib[t.k])};
 const list=()=>{const L=lib();return M.fo?L.filter(t=>M.fav[t.k]):L};
 const ic={play:'<path d="M7 4.5v15l13-7.5z"/>',pause:'<path d="M6 4h4.5v16H6zM13.5 4H18v16h-4.5z"/>',prev:'<path d="M11.5 6v12L3 12zM21 6v12l-8.5-6z"/>',next:'<path d="M12.5 6v12L21 12zM3 6v12l8.5-6z"/>',
  heart:'<path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z" fill="none" stroke="currentColor" stroke-width="1.8"/>',
  heartf:'<path d="M12 20.5s-7.5-4.6-9.2-9.4C1.6 7.6 4 4.5 7.3 4.5c2 0 3.6 1.1 4.7 2.8 1.1-1.7 2.7-2.8 4.7-2.8 3.3 0 5.7 3.1 4.5 6.6-1.7 4.8-9.2 9.4-9.2 9.4z"/>',
  vol:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  mute:'<path d="M3 9h4l5-4v14l-5-4H3z"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/>',
  rep:'<path d="M4 11V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>'};
 const sv=(k,x)=>`<svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}${x||''}</svg>`,fmt=s=>!isFinite(s)?'0:00':Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
 let au=null,cur=M.last||null,open=0,vol=0,showL=0,el=null,resume=0;
 const live=()=>!!(au&&!au.paused),mute=()=>P.mute||!M.vol;
 const setOn=()=>{const on=open||live();if(!!window.__mpOn!==on){window.__mpOn=on?1:0;if(on)AMB.stop();else AMB.sync()}const b=document.querySelector('.br-mus');if(b)b.classList.toggle('on',live())};
 function A(){if(!au){au=new Audio();au.preload='metadata';au.addEventListener('timeupdate',tick);au.addEventListener('loadedmetadata',tick);au.addEventListener('ended',()=>{if(M.rep==='one'){au.currentTime=0;au.play().catch(()=>{})}else step(1)});au.addEventListener('play',()=>{setOn();draw()});au.addEventListener('pause',()=>{setOn();draw()})}auLvl(au,P.mute?0:M.vol);return au}
 function play(k){const t=TR.find(x=>x.k===k);if(!t||!M.lib[k])return;const a=A();if(cur!==k||!a.src){cur=k;M.last=k;keep();a.src='audio/music/'+k+'.mp3?v=1'}window.__mpOn=1;AMB.stop();const p=a.play();if(p&&p.catch)p.catch(()=>{});draw()}
 function step(d){const L=list();if(!L.length)return;let i=L.findIndex(t=>t.k===cur);if(d<0&&au&&au.currentTime>3){au.currentTime=0;return}
  if(M.shf&&L.length>1&&d>0){let r;do{r=Math.floor(Math.random()*L.length)}while(r===i);i=r}else i=i<0?0:(i+d+L.length)%L.length;play(L[i].k)}
 function tick(){if(!el||!au)return;const d=au.duration||0,c=au.currentTime||0;if(cur&&d&&isFinite(d)&&!M.dur[cur]){M.dur[cur]=Math.round(d);const r=el.querySelector(`.dk-row[data-k="${cur}"] .dk-r`);if(r&&!r.dataset.on)r.textContent=fmt(d)}
  const q=s=>el.querySelector(s);q('.mp-cur').textContent=fmt(c);q('.mp-dur').textContent=fmt(d||M.dur[cur]||0);const b=q('.mp-bar');if(!b.dragging){b.value=d?Math.round(c/d*1000):0}b.style.setProperty('--p',(b.value/10)+'%')}
 /* durations for the list: read each unlocked track's metadata once (no audio is decoded), kept in P.mp.dur */
 let probing=0;function probe(){if(probing)return;const t=lib().find(x=>!M.dur[x.k]);if(!t)return;probing=1;const a=new Audio();a.preload='metadata';
  const done=()=>{probing=0;a.removeAttribute('src');if(open&&el){const r=el.querySelector(`.dk-row[data-k="${t.k}"] .dk-r`);if(r&&!r.dataset.on&&M.dur[t.k])r.textContent=fmt(M.dur[t.k]);setTimeout(probe,120)}};
  a.addEventListener('loadedmetadata',()=>{if(isFinite(a.duration))M.dur[t.k]=Math.round(a.duration);else M.dur[t.k]=-1;done()});a.addEventListener('error',()=>{M.dur[t.k]=-1;done()});a.src='audio/music/'+t.k+'.mp3?v=1'}
 const plName=pl=>pl?TX(pl.n):'',ecol=e=>(ELEM[e]&&ELEM[e].c)||(e==='final'?'#ffd466':e==='warp'?'#7fd8ff':'#b975ff');
 function draw(){if(!open)return;if(!el){el=document.createElement('div');el.id='mpl';el.className='mpl dk';document.body.appendChild(el);el.addEventListener('click',onClick);el.addEventListener('input',onInput);el.addEventListener('change',e=>{if(e.target.classList.contains('mp-bar'))e.target.dragging=0})}
  const L=lib(),t=TR.find(x=>x.k===cur&&M.lib[x.k])||L[0];if(t&&!cur)cur=t.k;const on=live(),pl=t&&plOf(t),ac=t?ecol(t.e):'#ff5638',mob=innerWidth<640&&innerHeight>innerWidth;
  const ico={shf:'<path d="M3 7h3.5c2 0 3.2 1 4.3 2.6l2.4 4.8C14.3 16 15.5 17 17.5 17H21M17.5 14 21 17l-3.5 3M3 17h3.5c1.4 0 2.4-.5 3.2-1.4M13.6 8.4c.9-.9 2-1.4 3.9-1.4H21M17.5 4 21 7l-3.5 3"/>',rep:'<path d="M4 11V9a3 3 0 0 1 3-3h11M15 3l3 3-3 3M20 13v2a3 3 0 0 1-3 3H6M9 21l-3-3 3-3"/>'},
   li=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ico[k]}</svg>`;
  const TV=TRV(),rows=TV.map((x,i)=>{const u=!!M.lib[x.k],p2=plOf(x),me=x.k===cur&&u,d=M.dur[x.k];
   return`<button class="dk-row k-chamfer ${me?'cur':''} ${u?'':'lk'}" ${u?`data-m="pick" data-k="${x.k}"`:'disabled'} style="--dc:${u?ecol(x.e):'#3a4256'}"><i class="dk-dot">${u?String(i+1).padStart(2,'0'):'🔒'}</i><span class="dk-tx"><b>${u?E(x.t)+(p2?' · '+E(plName(p2)):''):'??? '+(p2?'· '+E(plName(p2)):'')}</b><small>${u?(p2?TX('ปลดล็อกจากการผ่าน')+E(plName(p2))+' ✓':E(x.s)):(p2?TX('ผ่าน')+E(plName(p2))+TX('เพื่อปลดล็อก'):x.lk?TX(x.lk):TX('ชนะฉากต่อสู้เพื่อปลดล็อก'))}</small></span><em class="dk-r" ${me&&on?'data-on="1"':''}>${me&&on?'▶ '+(mob?TX('เล่นอยู่'):TX('กำลังเล่น')):u?(d>0?fmt(d):''):'LOCKED'}</em></button>`}).join('');
  el.innerHTML=`<div class="dk-veil" data-m="close"></div><section class="dkd k-chamfer" role="dialog" aria-label="${TX('เครื่องเล่นแผ่นเพลงห้องควบคุม')}">
  <header class="dk-hd">${mob?`<button class="dk-x k-chamfer" data-m="close">‹ ${TX('ซ่อน')}</button><b class="dk-k">ARK-0 DISC DECK</b><em class="dk-n">♫ ${L.length}/${TV.length}</em>`:`<span class="dk-tt"><b class="dk-k"><i></i>ARK-0 SOUND DECK · ${on?'NOW PLAYING':'STANDBY'}</b><span class="dk-h">${TX('เครื่องเล่นแผ่นเพลงห้องควบคุม')}</span></span><button class="dk-x k-chamfer" data-m="close">✕ ${TX('ซ่อน')} [M]</button>`}</header>
  <div class="dk-disc ${on?'on':''}" style="--da:${ac}"><i class="dk-ring"></i><div class="dk-vinyl"><div class="dk-lbl"><small>${t?E(String(pl?pl.id:t.e||'').toUpperCase()):''}</small><i></i><small>${t?(t.e==='warp'?'MINIGAME':t.x?'EXPLORE':t.b?'BOSS':'BATTLE'):''}</small></div></div><div class="dk-arm ${on?'':'up'}"><i class="dk-pv"></i><i class="dk-rod"></i><i class="dk-head"></i></div></div>
  <div class="dk-meta"><b>${t?E(t.t)+(pl?` (${E(plName(pl))})`:''):TX('ยังไม่มีเพลง')}</b><span>${t?`${pl?`<em>PLANET ${String(PLANETS.indexOf(pl)+1).padStart(2,'0')}${mob?'':' · UNLOCKED'}</em>`:''}${E(t.s)}`:TX('ชนะฉากต่อสู้เพื่อปลดล็อกเพลง')}</span></div>
  <div class="dk-seek"><input class="mp-bar" type="range" min="0" max="1000" value="0" aria-label="${TX('ตำแหน่งเพลง')}"><div class="mp-tm"><span class="mp-cur">0:00</span><span class="mp-dur">${fmt(t&&M.dur[t.k]>0?M.dur[t.k]:0)}</span></div></div>
  <div class="dk-ct"><button class="dk-b k-chamfer ${M.shf?'on':''}" data-m="shf" aria-label="${TX('สุ่มเพลง')}" title="${TX('สุ่มเพลง')}">${li('shf')}</button><button class="dk-b k-chamfer" data-m="prev" aria-label="${TX('เพลงก่อนหน้า')}">${sv('prev')}</button><button class="dk-b dk-pp k-chamfer" data-m="pp" aria-label="${on?TX('หยุด'):TX('เล่น')}">${sv(on?'pause':'play')}</button><button class="dk-b k-chamfer" data-m="next" aria-label="${TX('เพลงถัดไป')}">${sv('next')}</button><button class="dk-b k-chamfer ${M.rep==='one'?'on':''}" data-m="rep" aria-label="${TX('เล่นซ้ำ')}" title="${M.rep==='one'?TX('เล่นซ้ำเพลงเดียว'):TX('เล่นวนทั้งรายการ')}">${li('rep')}${M.rep==='one'?'<sup>1</sup>':''}</button></div>
  <div class="dk-vol">${sv(mute()?'mute':'vol')}<span>BGM</span><input class="mp-vr" type="range" min="0" max="100" value="${Math.round(M.vol*100)}" aria-label="${TX('ระดับเสียง')}" style="--p:${Math.round(M.vol*100)}%"><b>${Math.round(M.vol*100)}%</b>${P.mute?`<small>${TX('เสียงเกมปิดอยู่')}</small>`:''}</div>
  <div class="dk-lh"><span>${mob?TX('แผ่นเพลงตามดาวที่ผ่าน'):'PLANET SOUNDTRACK ARCHIVE'}</span><span>${TX('ปลดล็อกแล้ว')} <b>${L.length} / ${TV.length}</b>${mob?'':' '+TX('แผ่น')}</span></div>
  <div class="dk-list">${rows}</div></section>`;
  el.querySelector('.mp-bar').style.setProperty('--p','0%');if(au)tick();probe()}
 function onClick(e){const b=e.target.closest('[data-m]');if(!b)return;const m=b.dataset.m;ac();
  if(m==='close'){open=0;el&&el.remove();el=null;setOn();return}
  if(m==='pp'){if(live())au.pause();else if(cur&&M.lib[cur])play(cur);else step(1);return}
  if(m==='next')return step(1);if(m==='prev')return step(-1);if(m==='pick')return play(b.dataset.k);
  if(m==='fav'&&cur){if(M.fav[cur])delete M.fav[cur];else M.fav[cur]=1;saveP()}
  if(m==='rep'){M.rep=M.rep==='one'?'all':'one';keep()}if(m==='shf'){M.shf=M.shf?0:1;keep()}if(m==='list')showL=!showL;if(m==='vol')vol=!vol;if(m==='fo'){M.fo=M.fo?0:1;saveP()}draw()}
 function onInput(e){const t=e.target;if(t.classList.contains('mp-bar')){t.dragging=1;t.style.setProperty('--p',(t.value/10)+'%');if(au&&au.duration)au.currentTime=t.value/1000*au.duration}
  if(t.classList.contains('mp-vr')){M.vol=t.value/100;t.style.setProperty('--p',t.value+'%');const n=t.nextElementSibling;if(n)n.textContent=t.value+'%';if(au)auLvl(au,P.mute?0:M.vol);clearTimeout(onInput.s);onInput.s=setTimeout(keep,400)}}
 // in fights, cutscenes and when the tab is hidden the player pauses; it keeps playing on other menu screens
 function sync(){const away=['fight','intro','crawl','story'].includes(S.screen)||window.__opOn;if(au){auLvl(au,P.mute?0:M.vol);if(away&&live())au.pause()}const br=document.body&&document.body.dataset.view==='bridge';if(open&&!br){open=0;el&&el.remove();el=null}setOn()}
 document.addEventListener('visibilitychange',()=>{if(!au)return;if(document.hidden){resume=live();if(resume)au.pause()}else if(resume){resume=0;au.play().catch(()=>{})}});
 return{toggle(){open=!open;if(open)draw();else{el&&el.remove();el=null}setOn()},sync,on:live,info(){const L=lib(),t=TR.find(x=>x.k===cur&&M.lib[x.k])||L[0];return{n:L.length,N:TRV().length,t:t?t.t:'',on:live()}},
  won(){const k=MUS.cur&&MUS.cur();if(k&&TR.some(t=>t.k===k)&&!M.lib[k]){M.lib[k]=1;saveP()}}}})();
{const r0=render;render=function(){r0.apply(this,arguments);try{MPL.sync()}catch(e){}}}
window.__recover=recover;window.__render=render;window.__tutShow=tutShow;window.__audioHold=on=>{window.__opOn=on?1:0;try{if(on){AMB.stop();if(MUS.playing&&MUS.playing())MUS.stop(true)}else AMB.sync()}catch(e){}};window.__check=()=>check();window.__page=()=>({pageOn,gestured,mus:MUS.playing(),amb:AMB.playing(),ac:AC&&AC.state});window.__act=act;window.__P=P;window.__S=()=>S;
// v57 crash trail: last error + last screen, read on the next boot (window.__lastCrash) to tell a JS error from an iOS tab reload
{const k='ddr3-lasterr';try{const prev=LS.get(k),cr=LS.get('ddr3-crumb');window.__lastCrash={err:prev,crumb:cr};if(cr&&cr.s&&cr.s!=='title')console.warn('last session ended on',cr.s,prev||'(no JS error: likely the browser reloaded the tab)')}catch(e){}
 addEventListener('error',e=>{LS.set(k,{m:String(e.message||e.error||'?').slice(0,300),s:S&&S.screen,t:Date.now()})});addEventListener('unhandledrejection',e=>{LS.set(k,{m:'promise: '+String(e.reason&&e.reason.message||e.reason).slice(0,300),s:S&&S.screen,t:Date.now()})});
 const r1=render;render=function(){const out=r1.apply(this,arguments);try{localStorage.setItem('ddr3-crumb',JSON.stringify({s:S.screen,t:Date.now()}))}catch(e){}return out}}
{{const cm=VIEWS.map;VIEWS.map=()=>S.run&&S.run.bd&&S.trial?bdView():cm()}/* Trial dice board */{const cc=VIEWS.cmap;VIEWS.cmap=()=>S.run&&exOn(S.run)?exView():cc()}/* planet explore (18 Dec) */VIEWS.hteam=hTeamView;VIEWS.hchip=hChipView;VIEWS.hsword=hSwordView;VIEWS.tutdone=hTutDone;VIEWS.fight=hFightView}/* Star Hoard screens (39s-hoard.js) */
pendBoot();render();if(FX.ready)FX.ready.then(()=>{if(S.screen==='fight')startFight();else render()});
}
