// ----- Trial dice board (TUM 17 Dec, mockup v4 /mnt/project-files/dice-board/mock4.html) -----
// The Trial ("บททดสอบดาว") no longer walks 7 fixed rooms: it is a snake board of BD_N cells to the planet boss, every cell visible.
// Each turn rolls 2 dice, the player moves by ONE of them (Q/E). PERFECT parries in fights give gold stars (3 PERFECT = ★1);
// ★ buys a reroll (R) or ±1 on the chosen die (F). "?" cells turn over a card (ambush / lost crew / parry challenge / supply box).
// Every 3rd move the planet's signature move hits the board (same move as in its fights), warned one move ahead.
// Main-game map is untouched: run.bd exists only in a Trial (S.trial, not practice) under HOARD.
const BD_N=(()=>{let v=0;try{v=+new URLSearchParams(location.search).get('bdn')}catch(e){}return v>=10&&v<=50?Math.round(v):25})();/* cells before the boss (25 ≈ 6 fights). TUM may want 35 (≈9): try ?bdn=35, then change the 25 here; layout and cell spread scale with it */
const BD_STORM=3,BD_PF=3;
/* planet signature on the board. k: mark = cells light up (shown while choosing), landing on one = HP −1; gust = blown back 2 after the move */
const BD_SIG={ignis:{k:'mark',n:3,i:'🌋',t:'ลาวาปะทุ',d:'ช่องที่ลุกเป็นไฟ ถ้าเดินไปตก เสีย HP 1'},zephyra:{k:'gust',n:2,i:'🌪',t:'ลมกระโชก',d:'ลมพัด No.37 ถอยหลัง 2 ช่อง'},
 voltis:{k:'mark',n:2,i:'⚡',t:'สายฟ้าล็อกเป้า',d:'ช่องที่โดนล็อกเป้า ถ้าเดินไปตก เสีย HP 1'},terra:{k:'mark',n:3,i:'🪨',t:'หินถล่ม',d:'ช่องที่มีเงาหิน ถ้าเดินไปตก เสีย HP 1'}};
/* "?" cards (Trial has no crew and no O₂, so the lost crew member hands over a Power Up and the box heals) */
const BD_CARDS={amb:{i:'☠',tag:'ซุ่มโจมตี',t:'ซุ่มโจมตี!',d:'หัวหน้าโผล่มา สู้เลย',rw:'ชนะ → เลือก Power Up',c:'var(--tb-rd)'},
 lost:{i:'★',tag:'ลูกเรือหลงทาง',t:'ลูกเรือหลงทาง',d:'ลูกเรือฝาก Power Up ไว้ให้ 1 อัน',rw:'→ Power Up ฟรี',c:'#c79bff'},
 chal:{i:'⚔',tag:'ชาเลนจ์',t:'ชาเลนจ์ปัดป้อง!',d:'สู้ไฟต์นี้ ปัดป้อง PERFECT ให้ครบ 5 ครั้ง',rw:'→ Power Up ฟรี',c:'var(--tb-cy)'},
 box:{i:'🎁',tag:'กล่องเสบียง',t:'กล่องเสบียง',d:'ฟื้นเลือด 30% ทันที',rw:'→ ฟื้นเลือด',c:'var(--tb-gr)'}};
const BD_CW={amb:3,lost:2,chal:3,box:2},BD_CHAL=5,BD_CHALMAX=5;
const bdOn=()=>!!(typeof HOARD!=='undefined'&&HOARD&&S&&S.trial&&!S.prac&&S.run&&S.run.bd);
/* Trial planet: rotates weekly over the planets already open */
function bdPlanet(){const L=PLANETS.map((p,i)=>i).filter(i=>{try{return planetOpen(i)}catch(e){return i===0}});return L.length?L[WEEK%L.length]:0}
function bdInit(pio){const run=S.run,n=BD_N,r=R(S.seed,4242),pi=pio!=null&&PLANETS[pio]&&!PLANETS[pio].lock?pio:bdPlanet(),c=Array(n).fill('fight');c[0]='start';
 const at=f=>Math.max(1,Math.min(n-1,Math.round(n*f)));[.16,.4,.56,.72,.92].forEach(f=>c[at(f)]='luck');[.44,.76,.96].forEach(f=>c[at(f)]='rest');[.32,.52,.84].forEach(f=>c[at(f)]='elite');
 /* each fight cell already knows its foe (shown on the dice card); never the same foe twice in a row along the path */
 const mob=[];let last='';for(let i=0;i<n;i++){if(c[i]!=='fight'&&c[i]!=='elite')continue;const L=c[i]==='elite'?ELITES:MOBS,f=L.filter(m=>m.id!==last),m=pick(r,f.length?f:L);mob[i]=m.id;last=m.id}
 run.pi=pi;run.bd={n,c,mob,pos:0,d:null,sel:0,gold:0,pfc:0,turn:0,mark:[],toast:null,card:null,adj:0,ch:0,mv:0,ban:null,rolls:0}}
const bdMob=(bd,i)=>{const id=bd.mob[i];return MOBS.find(m=>m.id===id)||ELITES.find(m=>m.id===id)||null};
const bdSig=()=>BD_SIG[(PLANETS[S.run.pi||0]||{}).id]||BD_SIG.ignis;
const bdStormNow=bd=>bd.turn%BD_STORM===BD_STORM-1;/* this move is the storm move */
const bdStormIn=bd=>BD_STORM-bd.turn%BD_STORM;
function bdRoll(){const bd=S.run.bd,r=Math.random;bd.d=[1+Math.floor(r()*6),1+Math.floor(r()*6)];bd.sel=bd.d[0]>=bd.d[1]?0:1;bd.adj=0;bd.rolls++;bd.rollT=Date.now();
 if(bdStormNow(bd)&&bdSig().k==='mark'&&!bd.mark.length){/* marks appear while choosing, among the cells the dice can reach */const L=[];for(let k=1;k<=6;k++){const j=bd.pos+k;if(j<bd.n&&bd.c[j]!=='start')L.push(j)}bd.mark=shuffle(r,L).slice(0,bdSig().n).sort((a,b)=>a-b)}}
/* back on the board after a room (nextRoom): count PERFECT into gold stars, roll the next dice */
function bdArrive(){const bd=S.run.bd;bd.card=null;bd.ch=0;if(!bd.d)bdRoll()}
/* called from check() when a Trial board fight is won: gold stars + challenge result. true = this call already routed the screen */
function bdWin(type){const run=S.run,bd=run.bd,F=S.f,pf=((F&&F.hst&&F.hst.pf)|0);
 if(bd.ch){const ok=pf>=BD_CHAL,g=Math.min(BD_CHALMAX,pf);bd.gold+=g;if(bd.hp0!=null)run.hp=Math.max(run.hp,bd.hp0);/* challenge: no HP lost */
  bd.toast=`${TX('ชาเลนจ์')} PERFECT <b>×${pf}</b>${g?` → ${TX('ได้')} <b>★ ${TX('ดาวทอง')} +${g}</b>`:''}${ok?'':` · ${TX('ไม่ครบ 5 ไม่ได้ Power Up')}`}`;bd.ch=0;bd.d=null;
  if(!ok){nextRoom();return true}return false}
 bd.pfc+=pf;const g=Math.floor(bd.pfc/BD_PF);bd.pfc%=BD_PF;bd.gold+=g;bd.d=null;
 bd.toast=pf?`${TX('ไฟต์ที่แล้ว')} PERFECT <b>×${pf}</b> → ${g?`${TX('ได้')} <b>★ ${TX('ดาวทอง')} +${g}</b>`:`${TX('อีก')} ${BD_PF-bd.pfc} ${TX('ครั้งได้ ★')}`}`:null;return false}
/* what landing on cell j gives (dice card + target line) */
function bdCellInfo(bd,j){const t=j>=bd.n?'boss':bd.c[j],pl=PLANETS[S.run.pi||0];
 if(t==='boss')return{t,ic:'⬢',cl:'c-boss',nm:`${TX('บอส')} ${TX(pl.bn).split(' ')[0]}`,rw:TX('ด่านสุดท้าย'),img:bdBossImg(pl)};
 if(t==='fight'||t==='elite'){const m=bdMob(bd,j),nm=m?TX(m.n).split(' ')[0]:'';return{t,ic:t==='elite'?'☠':'⚔',cl:t==='elite'?'c-elite':'c-fight',nm:(t==='elite'?'☠ ':'⚔ ')+nm,rw:TX('เลือก Power Up'),img:m?`art/foes/${m.id}.webp`:''}}
 if(t==='rest')return{t,ic:'✚',cl:'c-rest',nm:'✚ '+TX('จุดพัก'),rw:TX('ฟื้นเลือด')};
 if(t==='luck')return{t,ic:'?',cl:'c-luck',nm:'❓ '+TX('ช่องลุ้น'),rw:TX('เปิดการ์ด!')};
 return{t,ic:'🚀',cl:'c-gate',nm:TX('จุดเริ่ม'),rw:''}}
const bdBossImg=pl=>pl&&pl.bfoe?`art/foes/${pl.bfoe}.webp`:`art/captains/${pl&&pl.boss||'scarlet'}/gotcha.webp`;
const bdBg=pl=>['ignis','zephyra'].includes(pl.id)?`art/maps/${pl.id}.webp`:`art/bg/${pl.el}.webp`;
/* cell centres in % of the board: snake of 5 per row from the bottom, boss on top */
function bdPts(n){const rows=Math.ceil(n/5),xs=[12,31,50,69,88],P=[];for(let i=0;i<n;i++){const r=Math.floor(i/5),c=i%5,y=rows>1?93-r*(68/(rows-1)):60;P.push([r%2?xs[4-c]:xs[c],y])}P.push([50,9]);return P}
const bdTo=(bd,k)=>Math.min(bd.n,bd.pos+k);/* overshoot stops at the boss */
const bdDie=v=>`<div class="tb-face f${v}">${'<i></i>'.repeat(9)}</div>`;
function bdHpSeg(run){const m=Math.max(1,run.max|0),n=m<=14?m:10,h=m<=14?Math.max(0,run.hp):Math.round(Math.max(0,run.hp)/m*10);let s='';for(let i=0;i<n;i++)s+=`<i class="${i<h?'':'x'}"></i>`;return s}
function bdView(){hpPipFix(S.run);const run=S.run,bd=run.bd,pl=PLANETS[run.pi||0],sg=bdSig(),P=bdPts(bd.n),port=bdPort(),hk=s=>`<span class="tb-hk">${s}</span>`;
 if(!bd.d&&!bd.card&&!bd.mv)bdRoll();
 const dv=bd.d?bd.d.map(v=>Math.max(1,Math.min(6,v))):[0,0],adj=bd.adj||0,move=bd.d?bd.d[bd.sel]+adj:0,stNow=bdStormNow(bd);
 const tgt=k=>{const j=bdTo(bd,k),gst=stNow&&sg.k==='gust'&&j<bd.n?Math.max(0,j-2):j,f=bdCellInfo(bd,gst),hit=bd.mark.includes(j);
  return`<div class="tb-tgt"><div class="tb-ic ${f.cl}" ${f.img?`style="background-image:url(${f.img})"`:''}>${f.img?'':f.ic}</div><div class="tb-tx"><b class="${f.cl}">${E(f.nm)}</b><span>${gst!==j?`${sg.i} ${TX('ลมพัดถอย 2')} → `:''}${hit?`<em class="tb-warn">${sg.i} HP −1</em> · `:''}→ <span class="tb-rw">${E(f.rw)}</span></span></div></div>`};
 /* status */
 const stc=stNow?`${sg.i} ${TX(sg.t)} <b>${TX('ตานี้!')}</b>`:`${sg.i} ${TX('ดาวปั่นป่วนในอีก')} <b>${bdStormIn(bd)}</b> ${TX('ตา')}`;
 const st=`<div class="tb-pan tb-st"><div class="tb-row1"><span class="tb-pl">${sg.i} ${E(TX(pl.n))}<small>${E(TX(pl.sub))}</small></span><span class="tb-v">TRIAL${S.trial?' · '+TRULES[S.trial][2]:''}</span></div>
  <div class="tb-hp">HP ${Math.max(0,run.hp)}/${run.max} <span class="tb-seg">${bdHpSeg(run)}</span><span class="tb-fl">${TX('ช่อง')} ${bd.pos} / ${bd.n} → ${TX('บอส')}</span></div>
  <div class="tb-chips"><span class="tb-storm ${stNow?'now':''}">${stc}</span><span class="tb-gold">★ ${TX('ดาวทอง')} <b>${bd.gold}</b></span><button class="tb-quit" data-a="bdquit">${S.bdq?TX('แตะอีกครั้ง'):TX('⏏ ถอย')}</button></div></div>`;
 /* dice panel / card panel */
 let mid='';
 if(bd.card){const C=BD_CARDS[bd.card];mid=`<div class="tb-pan tb-res"><h2>❓ ${TX('ช่องลุ้น! เปิดได้')} ${C.i} ${E(TX(C.tag))}</h2>
  <div class="tb-mg"><div class="tb-mic" style="--c:${C.c}">${C.i}</div><div><b>${E(TX(C.t))}</b><span>${E(TX(C.d))}</span></div></div>
  ${bd.card==='chal'?`<ul class="tb-ul"><li><em>${TX('ครบ 5')}</em>${TX('Power Up ฟรี 1 อัน')}</li><li><em>PERFECT</em>${TX('ทุกครั้ง +★ ดาวทอง (สูงสุด 5)')}</li><li><em>${TX('พลาด')}</em>${TX('ไม่เสียเลือด แค่ไม่ได้รางวัล')}</li></ul>`:''}
  <ul class="tb-dk only-pc"><li class="tb-dim">${TX('การ์ดที่อาจเจอในช่อง ?')}</li>${Object.values(BD_CARDS).map(c=>`<li><i>${c.i}</i>${E(TX(c.t))}: ${E(TX(c.d))}</li>`).join('')}</ul>
  <div class="tb-rr"><button class="tb-btn go" data-a="bdgo">${TX(bd.card==='amb'||bd.card==='chal'?'เริ่มเลย!':'รับเลย!')} ${hk('SPACE')}</button></div></div>`}
 else if(bd.d){mid=`<div class="tb-pan tb-dice"><h2>🎲 ${TX('ทอยได้')} ${dv[0]} ${TX('กับ')} ${dv[1]} · ${TX('เลือกเดิน 1 ลูก')}<em class="only-pc">${TX('ทอยที่')} ${bd.rolls}</em></h2>
  ${bd.toast?`<div class="tb-toast">${bd.toast}</div>`:''}
  <div class="tb-dc">${[0,1].map(i=>{const v=dv[i],on=bd.sel===i,k=v+(on?adj:0);return`<button class="tb-die ${on?'sel':''} ${Date.now()-(bd.rollT||0)<500?'roll':''}" data-a="bdsel" data-i="${i}"><span class="tb-dk1">${i?'E':'Q'}</span>
   <div class="tb-top">${bdDie(v)}<div class="tb-go">${TX('เดิน')} ${k} ${TX('ช่อง')}${on&&adj?` <small>(${adj>0?'+1':'−1'} ★)</small>`:''}</div></div>${tgt(k)}</button>`}).join('')}</div>
  ${bd.adj===9?`<div class="tb-rr"><button class="tb-btn gs" data-a="bdadj" data-v="-1" ${dv[bd.sel]<=1?'disabled':''}>−1 ${hk('←')}</button><button class="tb-btn gs" data-a="bdadj" data-v="1">+1 ${hk('→')}</button><button class="tb-btn" data-a="bdadj" data-v="0">${TX('ยกเลิก')} ${hk('F')}</button></div>`:
  `<div class="tb-rr"><button class="tb-btn gs" data-a="bdrr" ${bd.gold<1||bd.mv?'disabled':''}>★ ${TX('ทอยใหม่')} ${hk('R')}</button><button class="tb-btn gs" data-a="bdpm" ${bd.gold<1||bd.adj||bd.mv?'disabled':''}>★ ±1 ${TX('แต้ม')} ${hk('F')}</button><button class="tb-btn go" data-a="bdmove" ${bd.mv?'disabled':''}>${TX('เดิน')} ${move} ${TX('ช่อง')} ${hk('SPACE')}</button></div>`}
  <div class="tb-note">★ ${TX('ดาวทองได้จาก PERFECT ในไฟต์ (3 ครั้ง = 1 ดวง) · ใช้ทอยใหม่ หรือปรับแต้ม ±1 ให้ตกช่องที่อยากได้')}</div></div>`}
 if(!mid)mid=`<div class="tb-pan tb-dice"><h2>🎲 ${TX('กำลังเดิน...')}</h2></div>`;
 const lg=`<div class="tb-pan tb-lgp only-pc"><div class="tb-lg"><span class="c-fight"><b>⚔</b>${TX('ต่อสู้ → Power Up')}</span><span class="c-elite"><b>☠</b>${TX('หัวหน้า → Power Up')}</span><span class="c-rest"><b>✚</b>${TX('จุดพัก → ฟื้นเลือด')}</span><span class="c-luck"><b>?</b>${TX('ช่องลุ้น → เปิดการ์ด: ซุ่มโจมตี / ลูกเรือ / ชาเลนจ์ / เสบียง')}</span><span class="tb-lst"><b>${sg.i}</b>${TX('ทุก 3 ตา ดาวปั่นป่วน')}: ${E(TX(sg.t))} (${TX('ท่าประจำดาวแบบในไฟต์')})</span><span class="tb-lgd"><b>★</b>${TX('ดาวทอง ← PERFECT ในไฟต์')}</span></div></div>`;
 /* board */
 const pts=a=>a.map(p=>p.join(',')).join(' '),to=bd.d&&!bd.card?bdTo(bd,move):-1,alt=bd.d&&!bd.card?bdTo(bd,dv[1-bd.sel]):-1;
 let svg=`<polyline points="${pts(P)}" fill="none" stroke="rgba(255,255,255,.45)" stroke-width="3" stroke-dasharray="2 6" stroke-linecap="round" vector-effect="non-scaling-stroke"/><polyline points="${pts(P.slice(0,bd.pos+1))}" fill="none" stroke="rgba(56,242,255,.55)" stroke-width="4" vector-effect="non-scaling-stroke"/>`;
 if(to>bd.pos)svg+=`<polyline points="${pts(P.slice(bd.pos,to+1))}" fill="none" stroke="#ffd466" stroke-width="5" stroke-dasharray="8 6" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
 let tiles='';for(let i=0;i<=bd.n;i++){const f=bdCellInfo(bd,i),b=i===bd.n,[x,y]=P[i];
  tiles+=`<div class="tb-tile ${f.cl}${b?' boss':''}${i<bd.pos?' done':''}${i===to?' t5':''}${i===alt&&i!==to?' t2':''}${bd.mark.includes(i)?' hit':''}" style="left:${x}%;top:${y}%;${b?`background-image:url(${f.img})`:''}">${b?'':f.ic}<span class="tb-n">${b?'⬢ '+E(f.nm):i}</span>${bd.mark.includes(i)?`<span class="tb-mk">${sg.i}</span>`:''}</div>`}
 if(bd.d&&!bd.card&&!bd.mv)[[1-bd.sel,0],[bd.sel,1]].forEach(([d,s])=>{const v=d===bd.sel?move:dv[d],j=bdTo(bd,v);if(j===to&&!s)return;const [x,y]=P[j];tiles+=`<div class="tb-dbadge${s?' sel':''}" style="left:${x}%;top:calc(${y}% - var(--tb-bo))">${v}</div>`});
 if(bd.ghost!=null){const [x,y]=P[bd.ghost],[x2,y2]=P[Math.max(0,bd.ghost-1)];tiles+=`<div class="tb-ghost" style="left:${x}%;top:${y}%"></div><div class="tb-gust" style="left:${(x+x2)/2}%;top:${(y+y2)/2}%">‹‹‹</div>`}
 const [tx,ty]=P[Math.min(bd.n,bd.pos)];tiles+=`<div class="tb-tok" style="left:${tx}%;top:${ty}%"></div>`;
 let ov='';if(bd.card){const C=BD_CARDS[bd.card];ov=`<div class="tb-cov"><div class="tb-cst"><div class="tb-cbk" style="transform:rotate(-9deg) translate(-12%,2%)"><span>?</span></div><div class="tb-cbk" style="transform:rotate(8deg) translate(12%,2%)"><span>?</span></div>
  <div class="tb-cfr"><span class="tb-tag">${C.i} ${E(TX(C.tag))}</span><div class="tb-art" style="--c:${C.c}">${C.i}</div><b>${E(TX(C.t))}</b><p>${E(TX(C.d))}</p><span class="tb-rw2">${E(TX(C.rw))}</span></div></div></div>`}
 if(bd.ban)ov+=`<div class="tb-ban ${sg.k}"><b>${sg.i} ${E(TX(sg.t))}${TX('แห่ง')}${E(TX(pl.n).replace(/^ดาว/,''))}!</b><span>${E(bd.ban)}</span></div>`;
 const tut=!(P_tips().tbd)?`<div class="tb-tut"><div class="tb-pan tb-tutb"><h2>🎲 ${TX('บททดสอบดาว: กระดานทอยเต๋า')}</h2><ul>
  <li><b>🎲</b>${TX('ทอย 2 ลูก เลือกเดิน 1 ลูก (Q/E) ไปให้ถึงบอสที่ช่องบนสุด')}</li><li><b>⚔</b>${TX('ตกช่องไหนเจอสิ่งนั้น: ต่อสู้/หัวหน้า = เลือก Power Up · ✚ ฟื้นเลือด · ? เปิดการ์ด')}</li>
  <li><b>★</b>${TX('ปัดป้อง PERFECT ในไฟต์ 3 ครั้ง = ดาวทอง 1 ดวง ใช้ทอยใหม่ (R) หรือปรับแต้ม ±1 (F)')}</li><li><b>${sg.i}</b>${TX('ทุก 3 ตา ดาวปั่นป่วน')}: ${E(TX(sg.d))}</li></ul>
  <div class="tb-rr"><button class="tb-btn go" data-a="bdtut">${TX('เข้าใจแล้ว')} ${hk('SPACE')}</button></div></div></div>`:'';
 return`<div class="tbd ${port?'m':''}" id="tbd"><div class="tb-app"><div class="tb-side">${st}${mid}${lg}</div>
  <div class="tb-bwrap"><div class="tb-board" style="background-image:url(${bdBg(pl)})"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${svg}</svg>${tiles}${ov}</div></div></div>${tut}</div>`}
const P_tips=()=>(P.tips=P.tips||{});
const bdPort=()=>typeof innerWidth!=='undefined'&&innerWidth<innerHeight;
/* PC / phone-landscape: the mockup is drawn at a fixed design size and scaled to fit; portrait = the mockup's fluid phone layout */
function bdFit(){const el=typeof document!=='undefined'&&document.getElementById&&document.getElementById('tbd');if(!el)return;const a=el.querySelector('.tb-app');if(!a)return;
 const port=bdPort();el.classList.toggle('m',port);if(port){a.style.transform='';return}const land=innerHeight<560,W=land?900:1440,H=land?560:1000,s=Math.min(innerWidth/W,innerHeight/H,land?1.2:1.12);el.classList.toggle('land',land);a.style.transform=`translate(-50%,-50%) scale(${s.toFixed(4)})`}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('resize',()=>{if(bdOn()&&S.screen==='map'){render()}});
/* move the token one cell at a time, then the storm, then the cell */
function bdMove(){const run=S.run,bd=run.bd;if(!bd.d||bd.mv)return;const k=Math.max(0,bd.d[bd.sel]+(bd.adj&&bd.adj!==9?bd.adj:0)),to=bdTo(bd,k),storm=bdStormNow(bd),sg=bdSig();
 bd.mv=1;bd.toast=null;bd.ban=null;bd.ghost=null;S.bdq=0;const auto=window.__auto;
 const step=()=>{if(S.run!==run)return;if(bd.pos<to){bd.pos++;try{SFX.click&&SFX.click()}catch(e){}render();return auto?step():setTimeout(step,140)}after()};
 const after=()=>{bd.turn++;let land=bd.pos;
  if(storm){if(sg.k==='gust'&&land<bd.n){bd.ghost=land;land=Math.max(0,land-2);bd.pos=land;bd.ban=TX('ลมพัด No.37 ถอยหลัง 2 ช่อง · ท่าเดียวกับในไฟต์ เตือนก่อน 1 ตา');try{SFX.deny&&SFX.deny()}catch(e){}}
   else if(sg.k==='mark'){const hit=bd.mark.includes(land);if(hit){run.hp=Math.max(0,run.hp-1);try{SFX.deny&&SFX.deny()}catch(e){}}bd.ban=hit?`${TX('ตกช่องที่โดน')} · HP −1`:TX('หลบพ้น! ไม่เสียเลือด');bd.mark=[]}}
  bd.d=null;bd.adj=0;render();if(run.hp<=0){bd.mv=0;return finish(false)}
  setTimeout(()=>{if(S.run!==run)return;bd.mv=0;bdLand(land)},auto?0:storm?1300:350)};
 step()}
function bdLand(j){const run=S.run,bd=run.bd,pl=PLANETS[run.pi||0];S.rescued=null;
 if(j>=bd.n){bd.ghost=null;return enterRoom('boss',{face:pl.boss,name:TX(pl.bn),pre:pl.pre})}
 const t=bd.c[j];
 if(t==='fight'||t==='elite'){const m=bdMob(bd,j);bd.ghost=null;return enterRoom(t,m?{mob:m}:{})}
 if(t==='rest'){bd.ghost=null;return enterRoom('rest')}
 if(t==='luck'){const r=R(S.seed,777+j+31*bd.turn),L=[];for(const k in BD_CW)for(let q=0;q<BD_CW[k];q++)L.push(k);bd.card=pick(r,L);try{SFX.rare&&SFX.rare()}catch(e){}return render()}
 bdRoll();render()}
function bdCardGo(){const run=S.run,bd=run.bd,k=bd.card;if(!k)return;bd.ghost=null;bd.ban=null;
 if(k==='amb'){const r=R(S.seed,991+bd.turn);bd.card=null;return enterRoom('elite',{mob:pick(r,ELITES)})}
 if(k==='chal'){const r=R(S.seed,993+bd.turn),m=pick(r,MOBS);bd.card=null;bd.ch=1;bd.hp0=run.hp;return enterRoom('fight',{mob:m})}
 if(k==='lost'){bd.card=null;S.hres=null;S.gateOk=null;S.rrN=0;S.free=true;S.hch=hChipOpts();S.screen='hchip';try{SFX.rare()}catch(e){}return render()}
 if(k==='box'){const h=Math.max(1,Math.round(run.max*.3));run.hp=Math.min(run.max,run.hp+h);bd.card=null;bd.toast=`🎁 ${TX('ฟื้นเลือด')} <b>+${h}</b>`;try{SFX.heal&&SFX.heal()}catch(e){}bdRoll();return render()}}
function bdAct(a,b){if(!bdOn())return false;const bd=S.run.bd;
 if(a==='bdtut'){P_tips().tbd=1;saveP();render();return true}
 if(bd.mv&&a.startsWith('bd'))return true;
 if(a==='bdsel'){if(bd.adj&&bd.adj!==9)bd.gold++;/* switching die refunds the ±1 */bd.adj=0;bd.sel=+b.i;render();return true}
 if(a==='bdmove'){if(bd.adj===9)return true;bdMove();return true}
 if(a==='bdrr'){if(bd.gold<1){SFX.deny();return true}bd.gold--;bd.d=null;bdRoll();bd.toast=`★ ${TX('ทอยใหม่')} · ${TX('เหลือ')} ${bd.gold}`;render();return true}
 if(a==='bdpm'){if(bd.gold<1||bd.adj){SFX.deny();return true}bd.adj=9;render();return true}
 if(a==='bdadj'){const v=+b.v;if(!v){bd.adj=0;render();return true}const nv=bd.d[bd.sel]+v;if(nv<1)return true;bd.gold--;bd.adj=v;render();return true}
 if(a==='bdgo'){bdCardGo();return true}
 if(a==='bdquit'){if(!S.bdq){S.bdq=1;render();return true}S.bdq=0;run_quit();return true}
 return false}
function run_quit(){const run=S.run;run.hp=0;finish(false)}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.repeat||!bdOn()||S.screen!=='map'||e.target&&/INPUT|TEXTAREA/.test(e.target.tagName))return;const bd=S.run.bd,c=e.code;
 if(!P_tips().tbd){if(c==='Space'||c==='Enter'){e.preventDefault();act('bdtut',{})}return}
 if(bd.card){if(c==='Space'||c==='Enter'){e.preventDefault();act('bdgo',{})}return}
 if(bd.adj===9){if(c==='ArrowLeft'){e.preventDefault();act('bdadj',{v:'-1'})}else if(c==='ArrowRight'){e.preventDefault();act('bdadj',{v:'1'})}else if(c==='KeyF'||c==='Escape'){e.preventDefault();act('bdadj',{v:'0'})}return}
 if(c==='KeyQ')act('bdsel',{i:'0'});else if(c==='KeyE')act('bdsel',{i:'1'});else if(c==='KeyR')act('bdrr',{});else if(c==='KeyF')act('bdpm',{});else if(c==='Space'){e.preventDefault();act('bdmove',{})}});
