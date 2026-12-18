// ----- Trial dice board (TUM 17 Dec; look = mockup v5 /mnt/project-files/dice-board/mock5.html, TUM OK 20:41) -----
// The Trial ("บททดสอบดาว") no longer walks 7 fixed rooms: it is a snake board of BD_N cells to the planet boss, every cell visible.
// Each turn rolls 2 dice, the player moves by ONE of them (Q/E). PERFECT parries in fights give gold stars (3 PERFECT = ★1);
// ★ buys a reroll (R) or ±1 on the chosen die (F). "?" cells turn over a card (ambush / lost crew / parry challenge / supply box).
// Every 3rd move the planet's signature move hits the board (same move as in its fights), warned one move ahead.
// Main-game map is untouched: run.bd exists only in a Trial (S.trial, not practice) under HOARD.
const BD_N=(()=>{let v=0;try{v=+new URLSearchParams(location.search).get('bdn')}catch(e){}return v>=10&&v<=50?Math.round(v):25})();/* cells before the boss (25 ≈ 6 fights). TUM may want 35 (≈9): try ?bdn=35, then change the 25 here; layout and cell spread scale with it */
const BD_STORM=3,BD_PF=3;
/* planet signature on the board. k: mark = cells light up (shown while choosing), landing on one = HP −1; gust = blown back 2 after the move */
const BD_SIG={ignis:{k:'mark',n:3,i:'🌋',t:'ลาวาปะทุ',d:'ช่องที่ลุกเป็นไฟ ถ้าเดินไปตก เสีย HP 1',fx:'fire',big:'ภูเขาไฟระเบิด!',cell:'ช่องลาวา',ci:'🔥',nv:'ว้าย! ภูเขาไฟระเบิดค่ะ!'},zephyra:{k:'gust',n:2,i:'🌪',t:'ลมกระโชก',d:'ลมพัด No.37 ถอยหลัง 2 ช่อง',fx:'wind',big:'ลมกระโชก!',cell:'',ci:'🌪',nv:'ลมแรงมาแล้วค่ะ! จับไว้ให้ดีนะ!'},
 voltis:{k:'mark',n:2,i:'⚡',t:'สายฟ้าล็อกเป้า',d:'ช่องที่โดนล็อกเป้า ถ้าเดินไปตก เสีย HP 1',fx:'zap',big:'สายฟ้าฟาด!',cell:'ช่องสายฟ้า',ci:'⚡',nv:'ฟ้าผ่าลงกระดานค่ะ!'},terra:{k:'mark',n:3,i:'🪨',t:'หินถล่ม',d:'ช่องที่มีเงาหิน ถ้าเดินไปตก เสีย HP 1',fx:'rock',big:'หินถล่ม!',cell:'ช่องหินถล่ม',ci:'🪨',nv:'หินตกลงมาค่ะ! ระวังนะ!'}};
/* "?" cards (Trial has no crew and no O₂, so the lost crew member hands over a Power Up and the box heals) */
const BD_CARDS={amb:{i:'☠',tag:'ซุ่มโจมตี',t:'ซุ่มโจมตี!',d:'หัวหน้าโผล่มา สู้เลย',rw:'ชนะ → เลือก Power Up',c:'var(--tb-rd)'},
 lost:{i:'★',tag:'ลูกเรือหลงทาง',t:'ลูกเรือหลงทาง',d:'ลูกเรือฝาก Power Up ไว้ให้ 1 อัน',rw:'→ Power Up ฟรี',c:'#c79bff'},
 chal:{i:'⚔',tag:'ชาเลนจ์',t:'ชาเลนจ์ปัดป้อง!',d:'สู้ไฟต์นี้ ปัดป้อง PERFECT ให้ครบ 5 ครั้ง',rw:'→ Power Up ฟรี',c:'var(--tb-cy)'},
 box:{i:'🎁',tag:'กล่องเสบียง',t:'กล่องเสบียง',d:'ฟื้นเลือด 30% ทันที',rw:'→ ฟื้นเลือด',c:'var(--tb-gr)'}};
/* the "?" cell is called "Random Event" (TUM 17 Dec) */
const BD_CW={amb:3,lost:2,chal:3,box:2},BD_CHAL=5,BD_CHALMAX=5;
const bdOn=()=>!!(typeof HOARD!=='undefined'&&HOARD&&S&&S.trial&&!S.prac&&S.run&&S.run.bd);
/* Trial planet when none was picked: the furthest open planet that has a board look (TUM 17 Dec: nothing rotates weekly) */
function bdPlanet(){const L=PLANETS.map((p,i)=>i).filter(i=>i<4&&(()=>{try{return planetOpen(i)}catch(e){return i===0}})());return L.length?L[L.length-1]:0}
function bdInit(pio){const run=S.run,n=BD_N,r=R(S.seed,4242),pi=pio!=null&&PLANETS[pio]&&!PLANETS[pio].lock?pio:bdPlanet(),c=Array(n).fill('fight');c[0]='start';
 const at=f=>Math.max(1,Math.min(n-1,Math.round(n*f)));[.16,.4,.56,.72,.92].forEach(f=>c[at(f)]='luck');[.44,.76,.96].forEach(f=>c[at(f)]='rest');[.32,.52,.84].forEach(f=>c[at(f)]='elite');
 /* each fight cell already knows its foe (shown on the dice card); never the same foe twice in a row along the path */
 const mob=[];let last='';for(let i=0;i<n;i++){if(c[i]!=='fight'&&c[i]!=='elite')continue;const L=c[i]==='elite'?ELITES:MOBS,f=L.filter(m=>m.id!==last),m=pick(r,f.length?f:L);mob[i]=m.id;last=m.id}
 run.pi=pi;run.bd={n,c,mob,pos:0,d:null,sel:0,gold:0,pfc:0,turn:0,mark:[],toast:null,card:null,adj:0,ch:0,mv:0,ban:null,rolls:0}}
const bdMob=(bd,i)=>{const id=bd.mob[i];return MOBS.find(m=>m.id===id)||ELITES.find(m=>m.id===id)||null};
const bdSig=()=>BD_SIG[(PLANETS[S.run.pi||0]||{}).id]||BD_SIG.ignis;
const bdStormNow=bd=>bd.turn%BD_STORM===BD_STORM-1;/* this move is the storm move */
const bdStormIn=bd=>BD_STORM-bd.turn%BD_STORM;
function bdRoll(){const bd=S.run.bd,r=Math.random;bd.d=[1+Math.floor(r()*6),1+Math.floor(r()*6)];bd.sel=bd.d[0]>=bd.d[1]?0:1;bd.adj=0;bd.rolls++;bd.rollT=Date.now();if(!window.__auto)bdSnd.roll();
 if(bdStormNow(bd)&&bdSig().k==='mark'&&!bd.mark.length){/* marks appear while choosing, among the cells the dice can reach */const L=[];for(let k=1;k<=6;k++){const j=bd.pos+k;if(j<bd.n&&bd.c[j]!=='start')L.push(j)}bd.mark=shuffle(r,L).slice(0,bdSig().n).sort((a,b)=>a-b);bdStormStart(bd)}}
/* back on the board after a room (nextRoom): count PERFECT into gold stars, roll the next dice */
function bdArrive(){const bd=S.run.bd;bd.card=null;bd.ch=0;bd.ban=null;if(!bd.d)bdRoll()}
/* called from check() when a Trial board fight is won: gold stars + challenge result. true = this call already routed the screen */
function bdWin(type){const run=S.run,bd=run.bd,F=S.f,pf=((F&&F.hst&&F.hst.pf)|0);
 if(bd.ch){const ok=pf>=BD_CHAL,g=Math.min(BD_CHALMAX,pf);bd.gold+=g;if(bd.hp0!=null)run.hp=Math.max(run.hp,bd.hp0);/* challenge: no HP lost */
  bd.toast=`${TX('ชาเลนจ์')} PERFECT <b>×${pf}</b>${g?` → ${TX('ได้')} <b>★ ${TX('ดาวทอง')} +${g}</b>`:''}${ok?'':` · ${TX('ไม่ครบ 5 ไม่ได้ Power Up')}`}`;bd.ch=0;bd.d=null;
  if(!ok){nextRoom();return true}return false}
 bd.pfc+=pf;const g=Math.floor(bd.pfc/BD_PF);bd.pfc%=BD_PF;bd.gold+=g;bd.d=null;
 bd.toast=pf?`${TX('ไฟต์ที่แล้ว')} ${TX('ปัดป้อง')} PERFECT <b>×${pf}</b>${g?'!<br>':' → '}${g?`${TX('ได้')} <b>${BD_STAR}${TX('ดาวทอง')} +${g}</b>`:`${TX('อีก')} ${BD_PF-bd.pfc} ${TX('ครั้งได้ดาวทอง')}`}`:null;return false}
/* what landing on cell j gives (dice card target line) */
function bdCellInfo(bd,j){const t=j>=bd.n?'boss':bd.c[j],pl=PLANETS[S.run.pi||0];
 if(t==='boss')return{t,ic:'⬢',nm:`${TX('บอส')} ${TX(pl.bn).split(' ')[0]}!`,rw:TX('ด่านสุดท้าย'),img:bdBossImg(pl)};
 if(t==='fight'||t==='elite'){const m=bdMob(bd,j),nm=m?TX(m.n).split(' ')[0]:'';return{t,ic:t==='elite'?'☠':'⚔',nm:(t==='elite'?'☠ ':TX('สู้'))+nm+'!',rw:'→ '+TX('ได้ Power Up'),img:m?`art/foes/${m.id}.webp`:''}}
 if(t==='rest')return{t,ic:'✚',nm:TX('จุดพัก!'),rw:'→ '+TX('ฟื้นเลือด')};
 if(t==='luck')return{t,ic:'?',nm:'Random Event',rw:''};
 return{t,ic:'🚀',nm:TX('จุดเริ่ม'),rw:''}}
const bdBossImg=pl=>pl&&pl.bfoe?`art/foes/${pl.bfoe}.webp`:`art/captains/${pl&&pl.boss||'scarlet'}/gotcha.webp`;
const bdBg=pl=>['ignis','zephyra'].includes(pl.id)?`art/maps/${pl.id}.webp`:`art/bg/${pl.el}.webp`;
const bdMode=()=>bdPort()?'m':(typeof innerHeight!=='undefined'&&innerHeight<560?'land':'pc');
/* winding path (TUM rule 2): a serpentine climbing to the boss, cells spread evenly along it. % of the board; asp = board w/h */
function bdPts(n,mode){const M=mode==='m',Y0=M?89:93,Y1=M?(innerHeight<700?30:27):23,AM=M?38:36,boss=M?[38,12]:[50,9];
 const asp=M?(innerWidth-20)/Math.max(220,innerHeight-(innerHeight<700?300:360)):mode==='land'?510/560:700/1000;
 const pts=[],N=500;for(let i=0;i<=N;i++){const t=i/N,y=Y0-t*(Y0-Y1),s=Math.sin(t*Math.PI*4-Math.PI/2),x=50+AM*Math.sign(s)*Math.pow(Math.abs(s),.6);pts.push([x,y])}
 const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+Math.hypot((pts[i][0]-pts[i-1][0])*asp,pts[i][1]-pts[i-1][1]));
 const tot=L[L.length-1],out=[],idx=[];let j=0;for(let k=0;k<n;k++){const w=tot*k/Math.max(1,n-1);while(j<L.length-1&&L[j+1]<w)j++;out.push(pts[j]);idx.push(j)}
 out.push(boss);out.curve=pts;out.idx=idx;return out}
let BD_P=null;/* last drawn cell positions, for the effects canvas */
const bdTo=(bd,k)=>Math.min(bd.n,bd.pos+k);/* overshoot stops at the boss */
const bdDie=v=>`<div class="tb-face f${v}">${'<i></i>'.repeat(9)}</div>`;
function bdHpSeg(run){const m=Math.max(1,run.max|0),n=m<=14?m:10,h=m<=14?Math.max(0,run.hp):Math.round(Math.max(0,run.hp)/m*10);let s='';for(let i=0;i<n;i++)s+=`<i class="${i<h?'':'x'}"></i>`;return s}
/* icons drawn as SVG with ink outline (TUM: gold star for ดาวทอง, element icon in front of the planet name) */
const BD_STAR='<svg class="tb-gm" viewBox="0 0 24 24"><path d="M12 1.8l3 6.4 7 .8-5.2 4.8 1.4 6.9L12 17.2l-6.2 3.5 1.4-6.9L2 9l7-.8z" fill="url(#tbsg)" stroke="#0b0a12" stroke-width="2.2" stroke-linejoin="round"/><path d="M10.6 7.4l1.4-2.8" stroke="#fffbe0" stroke-width="1.6" stroke-linecap="round"/></svg>';
const BD_DEFS='<svg width="0" height="0" style="position:absolute"><defs><linearGradient id="tbsg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3a0"/><stop offset=".45" stop-color="#ffc93c"/><stop offset="1" stop-color="#f08a12"/></linearGradient>'+
 '<linearGradient id="tbfg" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#e8304f"/><stop offset=".45" stop-color="#ff7a2e"/><stop offset="1" stop-color="#ffd23c"/></linearGradient><linearGradient id="tbfi" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#ffb02e"/><stop offset="1" stop-color="#fff6b8"/></linearGradient>'+
 '<linearGradient id="tbwg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8fffb"/><stop offset=".5" stop-color="#3ee6c6"/><stop offset="1" stop-color="#1a9e8a"/></linearGradient><linearGradient id="tbzg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="#9ff3ff"/><stop offset="1" stop-color="#5a7bff"/></linearGradient><linearGradient id="tbrg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3c49a"/><stop offset=".55" stop-color="#a8794a"/><stop offset="1" stop-color="#5a3a22"/></linearGradient></defs></svg>';
const BD_ELIC={ignis:'<svg class="tb-elic" viewBox="0 0 32 40"><path d="M16 2c2 7 10 11 10 21a10 10 0 01-20 0c0-5 3-8 5-10 0 4 2 6 4 6-2-6 0-12 1-17z" fill="url(#tbfg)" stroke="#0b0a12" stroke-width="2.6" stroke-linejoin="round"/><path d="M16 20c1 4 5 5 5 9a5 5 0 01-10 0c0-3 2-4 3-5 0 2 1 2 2 2-1-2-1-4 0-6z" fill="url(#tbfi)"/></svg>',
 zephyra:'<svg class="tb-elic" viewBox="0 0 40 40"><path d="M4 14h20a6 6 0 10-6-6M4 22h28a6 6 0 11-6 6M4 30h12" fill="none" stroke="#0b0a12" stroke-width="7" stroke-linecap="round"/><path d="M4 14h20a6 6 0 10-6-6M4 22h28a6 6 0 11-6 6M4 30h12" fill="none" stroke="url(#tbwg)" stroke-width="3.6" stroke-linecap="round"/></svg>',
 voltis:'<svg class="tb-elic" viewBox="0 0 32 40"><path d="M19 2L5 23h9l-3 15 16-22h-9l4-14z" fill="url(#tbzg)" stroke="#0b0a12" stroke-width="2.6" stroke-linejoin="round"/></svg>',
 terra:'<svg class="tb-elic" viewBox="0 0 40 40"><path d="M6 30l5-14 9-8 10 5 5 12-4 9H10z" fill="url(#tbrg)" stroke="#0b0a12" stroke-width="2.6" stroke-linejoin="round"/><path d="M14 18l6-5 6 3" fill="none" stroke="#f6e2c2" stroke-width="2" stroke-linecap="round"/></svg>'};
const bdElic=pl=>BD_ELIC[pl.id]||BD_ELIC.ignis;
/* storm animation timing: one strike every .4 s, each flies .75 s (bolts .25 s) */
const bdFly=sg=>sg.fx==='zap'?.25:.75;
const bdStormDur=bd=>{const sg=bdSig();return((bd.mark.length-1)*.4+bdFly(sg)+.5)*1000};
const bdStormRun=bd=>!!(bd.stT&&Date.now()-bd.stT<bdStormDur(bd));
const bdHitNow=(bd,j)=>{if(!bd.stT)return true;const k=bd.mark.indexOf(j);return Date.now()-bd.stT>=(k*.4+bdFly(bdSig()))*1000};
function bdStormStart(bd){if(window.__auto)return;bd.stT=Date.now();BDF.mets=bd.mark.map((j,k)=>({j,t0:k*.4,hit:0,snd:0}));BDF.t=0;BDF.mp=[]}
/* NOVA hosts the board (TUM rule 5): one line for PC, a short ask for phone */
function bdNova(bd,sg,dv,move){const pl=PLANETS[S.run.pi||0];let face='happy',nm='NOVA',say,ask;
 const hit=j=>bd.mark.includes(j),to=bd.d?bdTo(bd,move):-1,alt=bd.d?bdTo(bd,dv[1-bd.sel]):-1;
 if(bdStormRun(bd)){face='shocked';nm+=' · '+TX(sg.big);say=`${TX(sg.nv)}<br>${TX('ช่อง')} <b>${bd.mark.join(' · ')}</b> ${TX('กลายเป็น')}${TX(sg.cell).replace(/^ช่อง/,'')}!`;ask=`${TX(sg.cell)} <em>${bd.mark.length}</em> ${TX('ช่อง')}!`}
 else if(bd.ban){face=bd.banHit?'worried':'thumbsup';say=bd.ban;ask=bd.banHit?(sg.k==='gust'?`${TX('ลมพัดถอย')} <em>2</em> ${TX('ช่อง!')}`:`${TX('โดน! เลือด')} <em>−1</em>`):TX('หลบพ้น!')}
 else if(bd.card){face='thinking';nm+=' · Random Event';const C=BD_CARDS[bd.card];say=`${TX('เปิดได้')} <b>${E(TX(C.t))}</b><br>${TX('กดปุ่มแดงไปต่อเลยค่ะ!')}`;ask=E(TX(C.t))}
 else if(bd.adj===9){face='thinking';say=TX('จะเดินบวกหรือลบ 1 ดีคะ? กด ← หรือ →');ask=TX('ปรับแต้ม ← −1 · +1 →')}
 else if(bd.d&&hit(to)){face='worried';nm+=` · ${TX('ช่อง')} ${to} ${TX('เป็น')}${TX(sg.cell).replace(/^ช่อง/,'')}`;say=`${TX('ช่อง')} <b>${to}</b> ${TX('เป็น')}${TX(sg.cell).replace(/^ช่อง/,'')}${TX('แล้ว!')}<br>${!hit(alt)&&alt!==to?`${TX('เดิน')} <b>${dv[1-bd.sel]}</b> ${TX('ช่องปลอดภัยกว่านะคะ!')}`:TX('เหยียบแล้วเลือด −1 นะคะ!')}`;ask=`${TX('เหยียบ')}${TX(sg.cell).replace(/^ช่อง/,'')} ${TX('เลือด')} <em>−1</em>`}
 else if(bd.toast){face='happy';say=bd.toast;ask=null}
 else if(bd.d&&bdStormNow(bd)&&sg.k==='gust'){face='worried';say=`${TX(sg.nv)}<br>${TX('ตานี้เดินเสร็จ ลมจะพัดถอย 2 ช่อง')}`;ask=null}
 else if(bd.d&&bd.n-bd.pos<=6){face='thumbsup';say=`${TX('อีก')} <b>${bd.n-bd.pos}</b> ${TX('ช่องถึงบอสแล้ว! สู้ๆ ค่ะ!')}`;ask=null}
 else if(bd.d&&bd.gold>0){say=`${TX('มี')} ${BD_STAR}<b>${bd.gold}</b> ${TX('ดวง')}<br>${TX('ทอยใหม่หรือปรับ ±1 ได้นะคะ!')}`;ask=null}
 else{say=TX('เลือกลูกเต๋าที่พาไปช่องที่อยากได้เลยค่ะ!');ask=null}
 if(!ask&&bd.d)ask=dv[0]===dv[1]?`${TX('ทอยได้')} <em>${dv[0]}</em> ${TX('ทั้งคู่!')}`:`${TX('เลือกเดิน')} <em>${dv[0]}</em> ${TX('หรือ')} <em>${dv[1]}</em> ${TX('ช่อง!')}`;
 if(!ask)ask=TX('กำลังเดิน...');
 if(bd.toast&&!bdStormRun(bd)&&!bd.ban&&!bd.card&&!bd.mark.length)nm+=' · '+bd.toast.replace(/<br>.*/,'');
 return{face,nm,say,ask}}
function bdView(){hpPipFix(S.run);const run=S.run,bd=run.bd,pl=PLANETS[run.pi||0],sg=bdSig(),mode=bdMode(),M=mode==='m',P=BD_P=bdPts(bd.n,mode),hk=s=>`<span class="tb-hk">${s}</span>`;
 if(!bd.d&&!bd.card&&!bd.mv)bdRoll();
 const dv=bd.d?bd.d.map(v=>Math.max(1,Math.min(6,v))):[0,0],adj=bd.adj&&bd.adj!==9?bd.adj:0,move=bd.d?bd.d[bd.sel]+adj:0,stNow=bdStormNow(bd),srun=bdStormRun(bd);
 const fxc=sg.fx==='fire'?'':sg.fx;
 /* dice card target line */
 const tgt=k=>{const j=bdTo(bd,k),gst=stNow&&sg.k==='gust'&&j<bd.n?Math.max(0,j-2):j,f=bdCellInfo(bd,gst),hit=bd.mark.includes(j)&&bdHitNow(bd,j);
  const ic=`<div class="tb-ic ${f.t}" ${f.img?`style="background-image:url(${f.img})"`:''}>${f.img?'':f.ic}</div>`;
  if(hit)return`<div class="tb-tg warn">${ic}<div class="tb-tgx"><b>${sg.ci} ${TX('เลือด')} −1</b><span>${TX('แล้วค่อย')}${E(f.nm.replace(/!$/,'').replace(/^☠ /,TX('สู้')))}</span></div></div>`;
  return`<div class="tb-tg">${ic}<div class="tb-tgx"><b class="${f.t==='luck'?'rev':''}">${E(f.nm)}</b>${gst!==j?`<span>${sg.i} ${TX('ลมพัดถอย 2 ช่อง')}</span>`:f.rw?`<span>${E(f.rw)}</span>`:''}</div></div>`};
 /* status sticker */
 const markN=bd.mark.filter(j=>bdHitNow(bd,j)).length;
 const stc=srun?`<span class="tb-chip storm now ${fxc}">${sg.i} ${TX('ระเบิด!').replace('ระเบิด',sg.fx==='zap'?'ฟ้าผ่า':sg.fx==='rock'?'หินถล่ม':'ระเบิด')}</span>`:
  markN?`<span class="tb-chip storm now ${fxc}">${sg.ci} ${TX(sg.cell)} <b>${markN}</b></span>`:
  stNow?`<span class="tb-chip storm now ${sg.fx==='wind'?'wind':fxc}">${sg.i} ${TX(sg.t)} <b>${TX('ตานี้!')}</b></span>`:
  `<span class="tb-chip storm">${sg.i} <span class="tb-cl">${TX(sg.t)}</span> ${TX('อีก')} <b>${bdStormIn(bd)}</b> ${TX('ตา')}</span>`;
 const st=`<div class="tb-stk tb-st"><div class="tb-r1"><span class="tb-pl">${bdElic(pl)}${E(TX(pl.n))}</span><span class="tb-pos">${TX('ช่อง')} ${bd.pos}<small> / ${bd.n}</small></span></div>
  <div class="tb-r2"><span class="tb-hearts">${bdHpSeg(run)}</span>${stc}<span class="tb-chip star">${BD_STAR}<b>${bd.gold}</b></span><button class="tb-quit" data-a="bdquit">${S.bdq?TX('แตะอีกครั้ง'):TX('ถอย')}</button></div></div>`;
 /* title (PC) */
 let ttl;if(srun)ttl=`<div class="tb-ttl storm">${TX(sg.big)}<small>${TX(sg.cell)} ${bd.mark.length} ${TX('ช่อง')}</small></div>`;
 else if(bd.card)ttl=`<div class="tb-ttl">Random Event</div>`;
 else if(bd.adj===9)ttl=`<div class="tb-ttl">${TX('ปรับแต้ม')} <em>±1</em><small>${TX('กด ← หรือ →')}</small></div>`;
 else if(markN&&bd.d)ttl=`<div class="tb-ttl storm">${TX('ระวัง')}${TX(sg.cell)}!<small>${TX('เหยียบแล้ว เลือด −1')}</small></div>`;
 else if(bd.d)ttl=`<div class="tb-ttl">${dv[0]===dv[1]?`${TX('ทอยได้')} <em>${dv[0]}</em> ${TX('ทั้งคู่!')}`:`${TX('เลือกเดิน')} <em>${dv[0]}</em> ${TX('หรือ')} <em>${dv[1]}</em> ${TX('ช่อง!')}`}</div>`;
 else ttl=`<div class="tb-ttl">${TX('กำลังเดิน...')}</div>`;
 /* dice cards / Random Event card + buttons */
 let mid='',bt='';
 if(bd.card){const C=BD_CARDS[bd.card];
  mid=`<div class="tb-card" style="--c:${C.c}"><div class="tb-cart">${C.i}</div><div><b>${E(TX(C.t))}</b><p>${E(TX(C.d))}</p><span class="tb-rw">${E(TX(C.rw))}</span></div></div>`+
   (bd.card==='chal'?`<ul class="tb-ul"><li><em>${TX('ครบ 5')}</em>${TX('Power Up ฟรี 1 อัน')}</li><li><em>PERFECT</em>${TX('ทุกครั้ง +ดาวทอง (สูงสุด 5)')}</li><li><em>${TX('พลาด')}</em>${TX('ไม่เสียเลือด แค่ไม่ได้รางวัล')}</li></ul>`:'');
  bt=`<div class="tb-bt"><button class="tb-btn go" data-a="bdgo">${TX(bd.card==='amb'||bd.card==='chal'?'เริ่มเลย!':'รับเลย!')} ${hk('SPACE')}</button></div>`}
 else if(bd.d){mid=`<div class="tb-dc">${[0,1].map(i=>{const v=dv[i],on=bd.sel===i,k=v+(on?adj:0),j=bdTo(bd,k);return`<button class="tb-die ${on?'sel':''} ${bd.mark.includes(j)&&bdHitNow(bd,j)?'warn':''} ${Date.now()-(bd.rollT||0)<500?'roll':''}" data-a="bdsel" data-i="${i}"><span class="tb-key">${i?'E':'Q'}</span>
   <div class="tb-top">${bdDie(v)}<div class="tb-go">${k} ${TX('ช่อง')}${on&&adj?` <small>(${adj>0?'+1':'−1'})</small>`:''}</div></div>${tgt(k)}</button>`}).join('')}</div>`;
  const cost=`<span class="tb-cost">${BD_STAR}1</span>`;
  bt=bd.adj===9?`<div class="tb-bt"><button class="tb-btn" data-a="bdadj" data-v="-1" ${dv[bd.sel]<=1?'disabled':''}>−1 ${hk('←')}</button><button class="tb-btn" data-a="bdadj" data-v="1">+1 ${hk('→')}</button><button class="tb-btn" data-a="bdadj" data-v="0">${TX('ยกเลิก')} ${hk('F')}</button></div>`:
   `<div class="tb-bt"><button class="tb-btn" data-a="bdrr" ${bd.gold<1||bd.mv||srun?'disabled':''}>${TX('ทอยใหม่')} ${cost}${hk('R')}</button><button class="tb-btn" data-a="bdpm" ${bd.gold<1||bd.adj||bd.mv||srun?'disabled':''}>±1 ${cost}${hk('F')}</button><button class="tb-btn go" data-a="bdmove" ${bd.mv||srun?'disabled':''}>${TX('เดิน!')} ${hk('SPACE')}</button></div>`}
 const lg=`<div class="tb-lg tb-only-pc"><span><i style="background:var(--fight)">⚔</i>Power Up</span><span><i style="background:var(--rest)">✚</i>${TX('ฟื้นเลือด')}</span><span><i style="background:var(--luck);color:var(--gold2)">?</i>Random Event</span><span><i style="background:var(--elite)">☠</i>${TX('หัวหน้า')}</span></div>`;
 const nv=bdNova(bd,sg,dv,move),nova=`<div class="tb-nova"><div class="tb-av" style="background-image:url(art/nova/${nv.face}.webp)"></div><div class="tb-bub"><span class="tb-nm">${nv.nm.replace(/^NOVA( · )?/,'NOVA<span class="tb-nmx">$1')+(nv.nm.length>4?'</span>':'')}</span><span class="tb-say">${nv.say}</span><span class="tb-ask">${nv.ask}</span></div></div>`;
 /* board: winding road (ink + cream), walked part teal, chosen move dashed gold */
 const pts=a=>a.map(p=>p.join(',')).join(' '),C=P.curve,I=P.idx,bossP=P[bd.n],to=bd.d&&!bd.card?bdTo(bd,move):-1,alt=bd.d&&!bd.card?bdTo(bd,dv[1-bd.sel]):-1;
 const seg=(a,b)=>pts(C.slice(I[Math.min(a,bd.n-1)],(b>=bd.n?C.length-1:I[b])+1))+(b>=bd.n?' '+bossP.join(','):'');
 const w=M?[13,7,7,4]:[22,12,12,7];
 let svg=`<polyline points="${pts(C)} ${bossP.join(',')}" fill="none" stroke="#0b0a12" stroke-width="${w[0]}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke" opacity=".85"/><polyline points="${pts(C)} ${bossP.join(',')}" fill="none" stroke="#f3d9a6" stroke-width="${w[1]}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
 if(bd.pos>0)svg+=`<polyline points="${seg(0,bd.pos)}" fill="none" stroke="#3ee6c6" stroke-width="${w[2]}" stroke-linecap="round" stroke-linejoin="round" vector-effect="non-scaling-stroke"/>`;
 if(to>bd.pos)svg+=`<polyline points="${seg(bd.pos,to)}" fill="none" stroke="#ffc93c" stroke-width="${w[3]}" stroke-dasharray="2 14" stroke-linecap="round" vector-effect="non-scaling-stroke"/>`;
 let tiles='';for(let i=0;i<bd.n;i++){const f=bdCellInfo(bd,i),[x,y]=P[i],lv=bd.mark.includes(i)&&bdHitNow(bd,i);
  tiles+=`<div class="tb-nd ${f.t}${i<bd.pos?' done':''}${i===to?' tgt':''}${i===alt&&i!==to?' alt':''}${lv?' lava '+fxc:''}" data-j="${i}" style="left:${x}%;top:${y}%">${f.ic}<span class="tb-n">${i}</span></div>`;
  if(lv)tiles+=`<div class="tb-pool ${fxc}" style="left:${x}%;top:${y}%"></div>`}
 const bi=bdCellInfo(bd,bd.n);tiles+=`<div class="tb-boss${to===bd.n?' tgt':''}" style="left:${bossP[0]}%;top:${bossP[1]}%;background-image:url(${bi.img})"><span class="tb-bn">${E(bi.nm.replace(/!$/,''))}</span></div>`;
 if(bd.d&&!bd.card&&!bd.mv&&!srun)[[to,dv[bd.sel]+adj,''],[alt,dv[1-bd.sel],' w']].forEach(([j,v,c],q)=>{if(q&&j===to)return;const [x,y]=P[j];tiles+=`<div class="tb-flag${c}" style="left:${M?`calc(${x}% + 20px)`:x+'%'};top:calc(${y}% - ${M?22:j>=bd.n?70:46}px)">${M?v:`${v} ${TX('ช่อง')}`}</div>`});
 if(bd.ghost!=null){const [x,y]=P[bd.ghost],[x2,y2]=P[Math.max(0,bd.ghost-1)];tiles+=`<div class="tb-ghost" style="left:${x}%;top:${y}%"></div><div class="tb-gust" style="left:${(x+x2)/2}%;top:${(y+y2)/2}%">‹‹‹</div>`}
 const [tx,ty]=P[Math.min(bd.n,bd.pos)];tiles+=`<div class="tb-tok" style="left:${tx}%;top:${ty}%"></div>`;
 const tut=!(P_tips().tbd)?`<div class="tb-tut"><div class="tb-stk tb-tutb"><h2>🎲 ${TX('บททดสอบดาว: กระดานทอยเต๋า')}</h2><ul>
  <li><b>🎲</b>${TX('ทอย 2 ลูก เลือกเดิน 1 ลูก (Q/E) ไปให้ถึงบอสบนยอด')}</li><li><b>⚔</b>${TX('ตกช่องไหนเจอสิ่งนั้น: สู้ = เลือก Power Up · ✚ ฟื้นเลือด · ? Random Event')}</li>
  <li><b>★</b>${TX('ปัดป้อง PERFECT ในไฟต์ 3 ครั้ง = ดาวทอง 1 ดวง ใช้ทอยใหม่ (R) หรือปรับแต้ม ±1 (F)')}</li><li><b>${sg.i}</b>${TX('ทุก 3 ตา ดาวปั่นป่วน')}: ${E(TX(sg.d))}</li></ul>
  <div class="tb-bt"><button class="tb-btn go" data-a="bdtut">${TX('เข้าใจแล้ว')} ${hk('SPACE')}</button></div></div></div>`:'';
 const board=`<div class="tb-bwrap"><div class="tb-board" style="background-image:url(${bdBg(pl)})"><svg viewBox="0 0 100 100" preserveAspectRatio="none">${svg}</svg><div class="tb-veil"></div>${tiles}</div></div>`;
 const side=M?`<div class="tb-side">${st}</div>${board}<div class="tb-mbot tb-only-m">${nova}${mid}${bt}</div>`:`<div class="tb-side">${st}${ttl}${mid}${bt}${lg}${nova}</div>${board}`;
 return`<div class="tbd ${mode==='pc'?'':mode}${srun?' storm':''}" id="tbd">${BD_DEFS}<div class="tb-app">${side}</div>${tut}</div>`}
const P_tips=()=>(P.tips=P.tips||{});
const bdPort=()=>typeof innerWidth!=='undefined'&&innerWidth<innerHeight;
/* PC / phone-landscape: drawn at a fixed design size and scaled to fit; portrait = fluid phone layout */
function bdFit(){const el=typeof document!=='undefined'&&document.getElementById&&document.getElementById('tbd');if(!el)return;const a=el.querySelector('.tb-app');if(!a)return;
 const mode=bdMode();if(mode==='m'){a.style.transform='';bdFxAttach();return}const land=mode==='land',W=land?1140:1480,H=land?660:1040,s=Math.min(innerWidth/W,innerHeight/H,land?1.2:1.3);a.style.transform=`translate(-50%,-50%) scale(${s.toFixed(4)})`;bdFxAttach()}
/* ---------- storm + burning-cell effects (canvas over the board, survives re-renders) ----------
   Fire = the same particle fire as burning foes in the fight (proto/star-hoard burnFx). Fireball = TUM's reference picture:
   falls from the upper-right sky, trail of fire puffs cooling to smoke, embers; impact flash, sparks and ground smoke. */
const BDF={cv:null,g:null,raf:0,mets:[],mp:[],fire:{},t:0,last:0,spr:null};
function bdSpr(){if(BDF.spr)return BDF.spr;const mk=st=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),gr=x.createRadialGradient(32,32,0,32,32,32);st.forEach(q=>gr.addColorStop(q[0],q[1]));x.fillStyle=gr;x.fillRect(0,0,64,64);return c};
 const tear=st=>{const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');try{x.filter='blur(2.5px)'}catch(e){}const gr=x.createRadialGradient(32,96,2,32,84,58);st.forEach(q=>gr.addColorStop(q[0],q[1]));x.fillStyle=gr;x.beginPath();x.moveTo(32,6);x.bezierCurveTo(40,40,58,62,56,92);x.bezierCurveTo(54,114,10,114,8,92);x.bezierCurveTo(6,62,24,40,32,6);x.fill();return c};
 const clump=st=>{const c=document.createElement('canvas');c.width=c.height=96;const x=c.getContext('2d');try{x.filter='blur(3px)'}catch(e){}for(let k=0;k<7;k++){const a=k/7*6.28,r=k?22:0,cx=48+Math.cos(a)*r*.7,cy=48+Math.sin(a)*r*.7,rr=k?24:30,gr=x.createRadialGradient(cx,cy,0,cx,cy,rr);st.forEach(q=>gr.addColorStop(q[0],q[1]));x.fillStyle=gr;x.beginPath();x.arc(cx,cy,rr,0,7);x.fill()}return c};
 const pal={fire:{th:[[0,'rgba(255,253,235,1)'],[.25,'rgba(255,226,120,1)'],[.55,'rgba(255,140,30,.85)'],[1,'rgba(230,50,0,.25)']],tc:[[0,'rgba(255,170,60,.9)'],[.5,'rgba(235,80,15,.7)'],[1,'rgba(150,20,0,.15)']],cool:[[0,'rgba(255,150,40,.85)'],[.45,'rgba(215,58,12,.45)'],[1,'rgba(120,10,0,0)']],
   hot:[[0,'rgba(255,255,225,1)'],[.45,'rgba(255,220,110,.9)'],[1,'rgba(255,120,30,0)']],puff:[[0,'rgba(255,200,90,1)'],[.5,'rgba(255,120,35,.85)'],[1,'rgba(220,60,15,0)']],puff2:[[0,'rgba(240,90,30,.9)'],[.5,'rgba(190,40,15,.7)'],[1,'rgba(120,20,10,0)']],sp:['#fff4c0','#ffa040']},
  zap:{th:[[0,'rgba(250,255,255,1)'],[.3,'rgba(170,240,255,1)'],[.6,'rgba(90,150,255,.8)'],[1,'rgba(60,60,220,.2)']],tc:[[0,'rgba(140,220,255,.9)'],[.5,'rgba(80,120,255,.6)'],[1,'rgba(40,30,160,.1)']],cool:[[0,'rgba(140,220,255,.8)'],[.45,'rgba(80,110,255,.4)'],[1,'rgba(30,20,120,0)']],
   hot:[[0,'rgba(255,255,255,1)'],[.45,'rgba(190,245,255,.9)'],[1,'rgba(90,140,255,0)']],puff:[[0,'rgba(220,250,255,1)'],[.5,'rgba(130,200,255,.8)'],[1,'rgba(60,90,230,0)']],puff2:[[0,'rgba(120,170,255,.8)'],[.5,'rgba(70,90,220,.6)'],[1,'rgba(40,40,150,0)']],sp:['#ffffff','#9ff3ff']},
  rock:{th:[[0,'rgba(240,220,190,.9)'],[.4,'rgba(190,150,110,.7)'],[1,'rgba(110,80,50,.1)']],tc:[[0,'rgba(170,140,110,.7)'],[.5,'rgba(120,95,70,.5)'],[1,'rgba(70,50,35,.05)']],cool:[[0,'rgba(140,100,60,.5)'],[.5,'rgba(90,60,35,.25)'],[1,'rgba(40,25,15,0)']],
   hot:[[0,'rgba(255,240,210,1)'],[.45,'rgba(220,180,130,.85)'],[1,'rgba(150,110,70,0)']],puff:[[0,'rgba(210,180,140,.95)'],[.5,'rgba(150,120,90,.75)'],[1,'rgba(90,70,50,0)']],puff2:[[0,'rgba(130,105,80,.85)'],[.5,'rgba(95,75,55,.6)'],[1,'rgba(60,45,30,0)']],sp:['#f6e2c2','#a8794a']}};
 const smk=mk([[0,'rgba(36,26,24,.55)'],[.6,'rgba(30,22,22,.25)'],[1,'rgba(20,16,16,0)']]),smoke=clump([[0,'rgba(40,32,30,.7)'],[.6,'rgba(34,28,28,.35)'],[1,'rgba(20,16,16,0)']]);
 BDF.spr={};for(const k in pal){const q=pal[k];BDF.spr[k]={th:tear(q.th),tc:tear(q.tc),cool:mk(q.cool),hot:clump(q.hot),puff:clump(q.puff),puff2:clump(q.puff2),sp:q.sp,smk,smoke}}return BDF.spr}
function bdFxAttach(){if(typeof document==='undefined')return;const b=document.querySelector('#tbd .tb-board');if(!b)return;if(!BDF.cv){BDF.cv=document.createElement('canvas');BDF.cv.className='tb-fx';BDF.g=BDF.cv.getContext('2d')}b.appendChild(BDF.cv);bdFxKick()}
function bdFxKick(){if(BDF.raf||!bdOn())return;BDF.last=performance.now();BDF.raf=requestAnimationFrame(bdFxLoop)}
function bdFxLoop(now){BDF.raf=0;if(!bdOn()||S.screen!=='map'||!BDF.cv||!BDF.cv.isConnected){BDF.mp=[];BDF.fire={};return}
 const bd=S.run.bd,sg=bdSig(),fx=sg.fx==='wind'?'fire':sg.fx,SP=bdSpr()[fx],cv=BDF.cv,b=cv.parentNode,W=b.clientWidth,H=b.clientHeight,dpr=Math.min(2,devicePixelRatio||1),g=BDF.g;
 if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr)}
 const dt=Math.min(.05,Math.max(.001,(now-BDF.last)/1000));BDF.last=now;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);
 const P=BD_P||[],nd0=b.querySelector('.tb-nd'),NS=nd0?nd0.offsetWidth:62,SCL=NS/62,pos=j=>[P[j][0]*W/100,P[j][1]*H/100],lo=typeof LOWG==='function'&&LOWG();
 const mt=bd.stT?(Date.now()-bd.stT)/1000:99,FL=bdFly(sg),DX=.62,DY=-1,Lf=(bdMode()==='m'?280:560)*Math.max(.6,SCL),mp=BDF.mp;
 /* strikes */
 for(const m of BDF.mets){const t=mt-m.t0;if(t<0||!P[m.j])continue;const [x,y]=pos(m.j);
  if(!m.snd){m.snd=1;bdSnd.fly(fx)}
  if(t<FL){const u=t/FL,e=u*u*.4+u*.6;m.hx=x+DX*Lf*(1-e);m.hy=y+DY*Lf*(1-e);
   if(fx!=='zap'){for(let k=0;k<(lo?2:3);k++){const q=Math.random();mp.push({k:'f',x:m.hx+DX*14*q*SCL+(Math.random()-.5)*16*SCL,y:m.hy+DY*14*q*SCL+(Math.random()-.5)*16*SCL,vx:(Math.random()-.5)*36*SCL,vy:(-14-26*Math.random())*SCL,t:0,l:.75+.45*Math.random(),r:(20+16*Math.random())*SCL})}
    for(let q=0;q<2;q++)mp.push({k:'e',x:m.hx,y:m.hy,vx:(Math.random()-.5)*160*SCL,vy:(Math.random()-.7)*140*SCL,t:0,l:.5+.6*Math.random(),r:(1.8+1.5*Math.random())*SCL*1.6})}}
  else if(!m.hit){m.hit=1;m.ht=mt;bdSnd.hit(fx);const n=b.querySelector(`.tb-nd[data-j="${m.j}"]`);if(n){n.classList.add('lava');if(fx!=='fire')n.classList.add(fx);const pl=document.createElement('div');pl.className='tb-pool '+(fx!=='fire'?fx:'');pl.style.left=P[m.j][0]+'%';pl.style.top=P[m.j][1]+'%';b.appendChild(pl)}
   const tb=document.getElementById('tbd');if(tb){tb.classList.remove('shake');void tb.offsetWidth;tb.classList.add('shake')}
   for(let k=0;k<(lo?18:36);k++){const a=-Math.PI*Math.random(),v=(60+220*Math.random())*SCL;mp.push({k:'f',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,t:0,l:.4+.5*Math.random(),r:(10+12*Math.random())*SCL})}
   for(let k=0;k<(lo?22:44);k++){const a=-Math.PI*(.05+.9*Math.random()),v=(200+380*Math.random())*SCL;mp.push({k:'e',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.5+.7*Math.random(),r:(2+2*Math.random())*SCL*1.4,gr:1})}
   for(let k=0;k<12;k++){const sd=Math.random()<.5?-1:1;mp.push({k:'s',x:x+sd*(10+30*Math.random())*SCL,y:y+8*SCL,vx:sd*(40+70*Math.random())*SCL,vy:(-10-25*Math.random())*SCL,t:0,l:1+.8*Math.random(),r:(16+12*Math.random())*SCL})}}}
 if(BDF.mets.length&&mt*1000>bdStormDur(bd)){BDF.mets=[];render();return bdFxKick()}
 for(let i=mp.length-1;i>=0;i--){const p=mp[i];p.t+=dt;if(p.t>=p.l){mp.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;if(p.gr)p.vy+=520*SCL*dt;p.vx*=.97;if(p.k==='f')p.vy-=40*SCL*dt;if(p.k!=='e')p.vy*=.97}
 /* burning cells: same fire as a burning foe, flames start at the top edge so the cell icon stays readable */
 const fs=BDF.fire,live=bd.mark.filter(j=>bdHitNow(bd,j)&&P[j]);for(const k in fs)if(!live.includes(+k))delete fs[k];
 const n=3,Sx=.8*SCL;
 for(const j of live){const e=fs[j]||(fs[j]={bp:[],bsp:0}),[ox,oy]=pos(j),EW=NS*1.15,EH=NS*1.1,x0=-EW/2,y0=-EH/2,src=[[.3,.22],[.7,.26],[.5,.12]],bp=e.bp,rate=(fx==='rock'?14:50+26*n)*(lo?.5:1);
  e.bsp+=dt*rate;while(e.bsp>=1&&bp.length<(lo?60:140)){e.bsp--;const sp=src[Math.floor(Math.random()*3)],u=sp[0]+(Math.random()-.5)*.16,v=sp[1]+(Math.random()-.5)*.1,k=.75+.08*n,cx=x0+EW*u,cy=y0+EH*v,q=Math.random();
   if(q<.72)bp.push({k:0,x:cx,y:cy,vx:(Math.random()-.5)*24*Sx,vy:-(90+70*Math.random())*Sx*k,t:0,l:.5+.4*Math.random(),r:(11+11*Math.random())*Sx*k,ph:Math.random()*6});
   else if(q<.9)bp.push({k:1,x:cx,y:cy,vx:(Math.random()-.5)*60*Sx,vy:-(140+120*Math.random())*Sx,t:0,l:.8+.8*Math.random(),r:(1.6+1.4*Math.random())*Sx*1.6,ph:Math.random()*6});
   else bp.push({k:2,x:cx,y:y0+EH*(.05+.25*v),vx:(Math.random()-.5)*20*Sx,vy:-(40+30*Math.random())*Sx,t:0,l:1.1+.6*Math.random(),r:(18+12*Math.random())*Sx*k,ph:0})}
  g.save();g.translate(ox,oy);const T=now/1000,f=.1+.035*n+.05*Math.sin(T*23+ox)*Math.sin(T*7);g.globalCompositeOperation='lighter';g.globalAlpha=Math.max(0,Math.min(.35,f));g.drawImage(SP.cool,x0-EW*.1,y0+EH*.05,EW*1.2,EH*1.05);
  g.globalCompositeOperation='source-over';for(const p of bp)if(p.k===2){const a=p.t/p.l,r=p.r*(1+1.6*a);g.globalAlpha=.5*(1-a)*Math.min(1,a*5);g.drawImage(SP.smk,p.x-r,p.y-r,2*r,2*r)}
  g.globalCompositeOperation='lighter';for(let i=bp.length-1;i>=0;i--){const p=bp[i];p.t+=dt;if(p.t>=p.l){bp.splice(i,1);continue}const a=p.t/p.l;p.x+=(p.vx+Math.sin(T*9+p.ph)*40*Sx*(p.k?1:.6))*dt;p.y+=p.vy*dt;p.vy*=p.k===1?.995:.985;if(p.k===2)continue;
   if(p.k===1){g.globalAlpha=(1-a)*(.6+.4*Math.sin(T*40+p.ph));g.fillStyle=a<.4?SP.sp[0]:SP.sp[1];g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill();continue}
   const gw=p.r*(a<.2?.6+2*a:1-.7*(a-.2)/.8),gh=gw*(2.6+2.2*a),sw=Math.sin(T*9+p.ph)*.25+p.vx/(240*Sx);g.globalAlpha=.85*(a<.1?a/.1:1)*Math.pow(1-a,1.25);g.save();g.translate(p.x,p.y);g.rotate(sw);g.drawImage(a<.4?SP.th:SP.tc,-gw,-gh*.82,2*gw,gh);g.restore()}
  g.restore()}
 if(live.length&&fx==='fire'&&Math.random()<.05*live.length*dt*60/3)bdSnd.crackle();
 /* strike particles on top */
 g.globalCompositeOperation='source-over';for(const p of mp){const a=p.t/p.l;if(p.k==='s'||(p.k==='f'&&a>.35)){const r=(p.k==='s'?p.r*(1+1.2*a):p.r*(1.1+1.3*a));g.globalAlpha=(p.k==='s'?.75:.8*Math.min(1,(a-.35)*4))*(1-a)*(fx==='zap'?.4:1);g.drawImage(SP.smoke,p.x-r,p.y-r,2*r,2*r)}}
 for(const p of mp){const a=p.t/p.l;if(p.k==='f'&&a<.6){const r=p.r*(.7+1.5*a);g.globalAlpha=.95*(1-a/.6);g.drawImage(a<.12?SP.hot:a<.3?SP.puff:SP.puff2,p.x-r,p.y-r,2*r,2*r)}}
 g.globalCompositeOperation='lighter';for(const p of mp)if(p.k==='e'){const a=p.t/p.l;g.globalAlpha=1-a;g.fillStyle=a<.3?SP.sp[0]:SP.sp[1];g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}
 for(const m of BDF.mets){const t=mt-m.t0;if(!P[m.j])continue;const [x,y]=pos(m.j);
  if(t>=0&&t<FL){if(fx==='zap'){/* lightning: jagged bolt from the sky, flickering */g.globalAlpha=.6+.4*Math.random();g.strokeStyle='#e8fbff';g.lineWidth=5*SCL;g.shadowColor='#7fd8ff';g.shadowBlur=24;g.beginPath();let bx=x+DX*Lf,by=y+DY*Lf;g.moveTo(bx,by);for(let s=1;s<=9;s++){const u=s/9;g.lineTo(x+DX*Lf*(1-u)+(s<9?(Math.random()-.5)*40*SCL:0),y+DY*Lf*(1-u))}g.stroke();g.shadowBlur=0}
   else{const r=30*SCL;g.globalAlpha=1;g.drawImage(SP.hot,m.hx-r*1.6,m.hy-r*1.6,r*3.2,r*3.2);g.drawImage(SP.cool,m.hx-r*3,m.hy-r*3,r*6,r*6)}}
  if(m.hit){const d=mt-m.ht;if(d<.45){const k=d/.45,r=(40+120*Math.sqrt(k))*SCL;g.globalAlpha=1-k;g.drawImage(SP.hot,x-r,y-r*.8,2*r,1.6*r);g.drawImage(SP.cool,x-r*1.6,y-r*1.2,3.2*r,2.4*r)}}}
 g.globalCompositeOperation='source-over';g.globalAlpha=1;
 if(BDF.mets.length||mp.length||live.length)BDF.raf=requestAnimationFrame(bdFxLoop)}
/* landing on a marked cell: a burst on the token */
function bdFxBurst(j){const sg=bdSig(),fx=sg.fx==='wind'?'fire':sg.fx;bdSnd.hurt(fx);if(!BD_P||!BDF.cv)return;const b=BDF.cv.parentNode;if(!b)return;const W=b.clientWidth,H=b.clientHeight,x=BD_P[j][0]*W/100,y=BD_P[j][1]*H/100,nd0=b.querySelector('.tb-nd'),SCL=(nd0?nd0.offsetWidth:62)/62;
 for(let k=0;k<24;k++){const a=-Math.PI*Math.random(),v=(60+200*Math.random())*SCL;BDF.mp.push({k:'f',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v*.8,t:0,l:.4+.4*Math.random(),r:(10+10*Math.random())*SCL})}
 for(let k=0;k<26;k++){const a=-Math.PI*(.05+.9*Math.random()),v=(160+300*Math.random())*SCL;BDF.mp.push({k:'e',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.5+.5*Math.random(),r:(2+2*Math.random())*SCL*1.4,gr:1})}
 const tb=document.getElementById('tbd');if(tb){tb.classList.remove('shake');void tb.offsetWidth;tb.classList.add('shake')}bdFxKick()}
/* ---------- board sounds (TUM 17 Dec: SFX that match the animation). Synth via the game's ac(); samples where the game has them ---------- */
const bdSnd={
 sweep(d,f0,f1,v,at,q){const a=ac();if(!a||P.mute)return;try{const t=a.currentTime+(at||0),n=Math.floor(a.sampleRate*d),bf=a.createBuffer(1,n,a.sampleRate),c=bf.getChannelData(0);for(let i=0;i<n;i++)c[i]=Math.random()*2-1;
  const s=a.createBufferSource(),fl=a.createBiquadFilter(),g=a.createGain();s.buffer=bf;fl.type='bandpass';fl.Q.value=q||1.2;fl.frequency.setValueAtTime(f0,t);fl.frequency.exponentialRampToValueAtTime(f1,t+d);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+d*.7);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(fl).connect(g).connect(a.destination);s.start(t);s.stop(t+d+.02)}catch(e){}},
 roll(){for(let i=0;i<6;i++){const at=i*.055+Math.random()*.02;noise(.025,.12,at);tone(900+Math.random()*900,.03,'square',.035,null,at)}tone(520,.08,'triangle',.06,null,.36)},
 sel(){tone(660,.06,'triangle',.07,990)},
 step(){tone(740+Math.random()*80,.05,'triangle',.06,520)},
 flip(){bdSnd.sweep(.22,600,3000,.18);tone(880,.12,'sine',.07,1320,.12)},
 fly(fx){if(fx==='zap'){bdSnd.sweep(.18,5000,1500,.25,0,.7);return}bdSnd.sweep(.75,fx==='rock'?900:2400,fx==='rock'?160:300,fx==='rock'?.35:.3,0,1.4);if(fx==='fire')bdSnd.sweep(.7,500,120,.18,.05,.8)},
 hit(fx){if(fx==='zap'){noise(.3,.3);tone(1400,.25,'sawtooth',.12,90);tone(70,.4,'sine',.3,35);return}if(fx==='rock'){tone(62,.55,'sine',.5,28);noise(.45,.35);noise(.2,.2,.12);return}if(SFX.boom)SFX.boom();bdSnd.sweep(.6,1400,200,.15,.05,.6)},
 crackle(){if(Date.now()-(bdSnd.ct||0)<70)return;bdSnd.ct=Date.now();bdSnd.sweep(.03+.03*Math.random(),3000+2000*Math.random(),1800,.05+.05*Math.random(),0,3)},
 hurt(fx){bdSnd.hit(fx);try{if(!smp('sfdmg',.7))tone(180,.2,'square',.1,90)}catch(e){}},
 gust(){bdSnd.sweep(1.1,300,1600,.3,0,.8);bdSnd.sweep(.9,1800,250,.2,.25,.9)}};
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('resize',()=>{if(bdOn()&&S.screen==='map'){render()}});
/* move the token one cell at a time, then the storm, then the cell */
function bdMove(){const run=S.run,bd=run.bd;if(!bd.d||bd.mv)return;const k=Math.max(0,bd.d[bd.sel]+(bd.adj&&bd.adj!==9?bd.adj:0)),to=bdTo(bd,k),storm=bdStormNow(bd),sg=bdSig();
 bd.mv=1;bd.toast=null;bd.ban=null;bd.ghost=null;S.bdq=0;const auto=window.__auto;
 const step=()=>{if(S.run!==run)return;if(bd.pos<to){bd.pos++;if(!auto)bdSnd.step();render();return auto?step():setTimeout(step,140)}after()};
 const after=()=>{bd.turn++;let land=bd.pos;
  if(storm){if(sg.k==='gust'&&land<bd.n){bd.ghost=land;land=Math.max(0,land-2);bd.pos=land;bd.ban=TX('ลมกระโชก! พัด No.37 ถอยหลัง 2 ช่อง');bd.banHit=1;if(!auto)bdSnd.gust()}
   else if(sg.k==='mark'){const hit=bd.mark.includes(land);if(hit){run.hp=Math.max(0,run.hp-1);if(!auto)bdFxBurst(land)}bd.banHit=hit;bd.ban=hit?`${sg.ci} ${TX('โดน')}${TX(sg.cell).replace(/^ช่อง/,'')}! ${TX('เลือด')} <b>−1</b>`:TX('หลบพ้น! ไม่เสียเลือดค่ะ');bd.mark=[];bd.stT=0}}
  bd.d=null;bd.adj=0;render();if(run.hp<=0){bd.mv=0;return finish(false)}
  setTimeout(()=>{if(S.run!==run)return;bd.mv=0;bdLand(land)},auto?0:storm?1300:350)};
 step()}
function bdLand(j){const run=S.run,bd=run.bd,pl=PLANETS[run.pi||0];S.rescued=null;
 if(j>=bd.n){bd.ghost=null;return enterRoom('boss',{face:pl.boss,name:TX(pl.bn),pre:pl.pre})}
 const t=bd.c[j];
 if(t==='fight'||t==='elite'){const m=bdMob(bd,j);bd.ghost=null;return enterRoom(t,m?{mob:m}:{})}
 if(t==='rest'){bd.ghost=null;return enterRoom('rest')}
 if(t==='luck'){const r=R(S.seed,777+j+31*bd.turn),L=[];for(const k in BD_CW)for(let q=0;q<BD_CW[k];q++)L.push(k);bd.card=pick(r,L);bdSnd.flip();return render()}
 bdRoll();render()}
function bdCardGo(){const run=S.run,bd=run.bd,k=bd.card;if(!k)return;bd.ghost=null;bd.ban=null;
 if(k==='amb'){const r=R(S.seed,991+bd.turn);bd.card=null;return enterRoom('elite',{mob:pick(r,ELITES)})}
 if(k==='chal'){const r=R(S.seed,993+bd.turn),m=pick(r,MOBS);bd.card=null;bd.ch=1;bd.hp0=run.hp;return enterRoom('fight',{mob:m})}
 if(k==='lost'){bd.card=null;S.hres=null;S.gateOk=null;S.rrN=0;S.free=true;S.hch=hChipOpts();S.screen='hchip';try{SFX.rare()}catch(e){}return render()}
 if(k==='box'){const h=Math.max(1,Math.round(run.max*.3));run.hp=Math.min(run.max,run.hp+h);bd.card=null;bd.toast=`🎁 ${TX('ฟื้นเลือด')} <b>+${h}</b>`;try{SFX.heal&&SFX.heal()}catch(e){}bdRoll();return render()}}
function bdAct(a,b){if(!bdOn())return false;const bd=S.run.bd;
 if(a==='bdtut'){P_tips().tbd=1;saveP();render();return true}
 if(bd.mv&&a.startsWith('bd'))return true;
 if(a==='bdsel'){if(+b.i!==bd.sel)bdSnd.sel();if(bd.adj&&bd.adj!==9)bd.gold++;/* switching die refunds the ±1 */bd.adj=0;bd.sel=+b.i;render();return true}
 if((a==='bdmove'||a==='bdrr'||a==='bdpm')&&bdStormRun(bd))return true;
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
