
// ----- Star Hoard gameplay inside the main game (on by default; ?hoard=0 = old card fights for this tab, ?hoard=1 back on) -----
// The fight runs in proto/star-hoard/ (iframe, main=1). Story, map, O₂, menus stay in the main game.
// The fight reports back with postMessage {t:'hoard-end',win,hp}: hp is in pips (out of pmax), mapped to the run's HP.
// Crew = up to 3 equipped orbit-star perks (P.hteam), captain = ring ultimate (P.cap), star chips = per-run passives
// picked after normal fights (S.run.chips), sword upgrades = permanent (P.hsw, replaces the ARK-37 gun upgrades).
const HOARD=(()=>{try{if(typeof location==='undefined'||window.__auto)return false;const q=new URLSearchParams(location.search).get('hoard');if(q==='1')sessionStorage.removeItem('hoard');if(q==='0')sessionStorage.setItem('hoard','0');return sessionStorage.getItem('hoard')!=='0'}catch(e){return false}})();
if(HOARD&&typeof document!=='undefined'&&document.body)document.body.classList.add('hoard');
// ?wide=1 / ?wide=0 (kept per tab): P1 widescreen layouts for PC (fight HUD wings, 2-column map and blade page). Mockup stage: off by default until TUM OKs it
const WIDE2=(()=>{try{if(typeof location==='undefined')return false;const q=new URLSearchParams(location.search).get('wide');if(q==='0')sessionStorage.setItem('wide2','0');if(q==='1')sessionStorage.removeItem('wide2');return sessionStorage.getItem('wide2')!=='0'}catch(e){return true}})();/* TUM OK 14 Dec: on by default */
if(WIDE2&&typeof document!=='undefined'&&document.body)document.body.classList.add('wide2');
const HTEAM_N=3;
// crew perk from the card data: role + rarity decide the kind, rarity decides the strength
function hKind(id){const c=CARDS[id];if(!c)return null;const r=Math.min(3,c.r||0),e=c.e||{};
 if(c.role==='atk')return(e.hits||1)>=3?['twin',r>=2?2:1]:e.weak?['stun',20+10*r]:['pow',8+6*r];
 if(c.role==='def')return e.bash?['bash',20+10*r]:['blk',[10,8,7,6][r]];
 return e.heal?['heal',[4,3,3,2][r]]:(e.en||e.draw)?['start',2+r]:['gold',6+3*r]}
const HKTXT={blk:v=>`กันการโจมตีให้ 1 ครั้ง ทุก ${v} วิ`,heal:v=>`PERFECT ครบ ${v} ครั้ง ฟื้นเลือด 1 ช่อง`,twin:v=>`ปล่อยดาวได้ดาวแฝดเพิ่ม ${v} ดวง`,pow:v=>`ดาวที่ปล่อยแรงขึ้น ${v}%`,stun:v=>`ศัตรูมึนนานขึ้น และโดนแรงขึ้น ${v}%`,bash:v=>`ปัดพุ่งฟัน PERFECT สวนดาเมจ ${v}`,start:v=>`เริ่มไฟต์พร้อมดาวทอง ${v} ดวง`,gold:v=>`ช่วง PERFECT กว้างขึ้น +${v}`};
const hKindTxt=id=>{const k=hKind(id);if(!k)return'';const L=typeof LANG!=='undefined'&&HKTXT_L[LANG];return L&&L[k[0]]?L[k[0]](k[1]):HKTXT[k[0]](k[1])};
const HCPT={scarlet:['แนวหน้าเพลิง','6 วิ ดาวที่ปล่อยแรง ×1.5 และฟันประชิดไม่ร้อน'],tempest:['พายุดูดดาว','กระสุนทั้งจอกลายเป็นดาว + ดูดดาวอัตโนมัติ 3 วิ'],linda:['ตาข่ายโดรน','กระสุนช้าลง 5 วิ + ดาวทอง 3 ดวง'],granite:['ป้อมหินผา','อมตะ 4 วิ กระสุนที่ชนกลายเป็นดาว'],riptide:['นัดเดียวจบ','ยิงทันที 60 + 8×ดาวที่ถือ (ไม่ใช้ดาว)'],solaris:['รุ่งอรุณ','ฟื้นเลือด 2 ช่อง + อมตะ 2 วิ'],vesper:['ราตรีกลืน','ศัตรูมึน 3 วิ']};
const isCrew=id=>CARDS[id]&&!CARDS[id].cpt&&!CARDS[id].bf;
function hTeam(){if(!Array.isArray(P.hteam)){P.hteam=[...new Set(P.deck||[])].filter(id=>isCrew(id)&&P.own[id]).slice(0,HTEAM_N)}P.hteam=P.hteam.filter(id=>isCrew(id)&&P.own[id]).slice(0,HTEAM_N);return P.hteam}
const hCap=()=>{const c=UNL().cap&&capId();return c&&HCPT[c]?c:null};
// star chips (picked 1 of 3 after a normal fight, last for the run)
const HCHIP={wide:['🪐','วงเก็บกว้าง','ระยะเก็บดาวกว้างขึ้น +15'],goldrim:['✨','ขอบทอง','ช่วง PERFECT (ดาวทอง) กว้างขึ้น +8'],small:['🔵','วงกระชับ','วงดาวขยายช้าลง โดนยากขึ้น'],refund:['♻','ดาวคืนทุน','ปล่อยดาวแล้วได้ดาวคืน 1 ดวง'],hot:['🔥','ดาบเพลิง','ฟันประชิดแรงขึ้น 30%'],cool:['❄','ระบายความร้อน','ฟันประชิดได้อีก 3 ครั้งก่อนร้อนเกิน'],nova7:['🌟','ซูเปอร์โนวาเร็ว','ครบ 7 ดวงก็เป็น SUPERNOVA'],magnet:['🧲','แม่เหล็กดาว','ดาวที่กระจายเก็บคืนได้นาน 3 วิ'],thick:['🛡','เกราะหนา','อมตะหลังโดนตีนานขึ้น 2.4 วิ'],burst:['💥','ดาวปิดท้าย','ดาวดวงสุดท้ายที่ปล่อยแรง ×2'],counter:['⚔','สวนมึน','ปัดพุ่งฟัน PERFECT ศัตรูมึนนานขึ้น'],snheal:['💚','โนวาเยียวยา','ปล่อย SUPERNOVA ฟื้นเลือด 1 ช่อง']};
function hChipOpts(){const run=S.run,have=run.chips||[],pool=Object.keys(HCHIP).filter(k=>!have.includes(k)),r=R(S.seed,880+run.room+1000*(S.rrN||0));return shuffle(r,pool).slice(0,3)}
// sword upgrades (permanent, replace the gun): [name, text per level, max]
const HSW=[['คมดาบ',lv=>`ฟันประชิดแรงขึ้น +10% ต่อเลเวล (+${lv*10}%)`,5],['วงเก็บดาว',lv=>`ระยะเก็บดาวกว้างขึ้น +6 ต่อเลเวล (+${lv*6})`,5],['ระบายความร้อน',lv=>`ฟันได้ +1 ครั้งก่อนร้อนเกิน ต่อเลเวล (${6+lv} ครั้ง)`,3]];
const hSw=()=>{if(!Array.isArray(P.hsw))P.hsw=[0,0,0];return P.hsw};
const hSwCost=k=>{const lv=hSw()[k];return lv>=HSW[k][2]?null:SHIPC[lv]};
// HP pips: 6 + infirmary level + 1 per 5 deaths (max +2)
const hSuit=()=>{if(P.hsuit==null)P.hsuit=(P.ship&&P.ship.med)||0;return P.hsuit};/* old saves: Body Suit level = the shared level it used to be */
const hPmax=()=>6+hSuit()+Math.min(2,Math.floor(Math.max(0,((P.camp&&P.camp.clone)||37)-37)/5));
const HRULE={chain:'one',tri:'grav2',onesword:'blade',noshield:'noparry',free:'glass',gunner:'auto9',hourglass:'rush'};
if(HOARD){Object.assign(TRULES,{chain:['ดาวเดียว','ถือดาวได้ 5 ดวง แต่ดาวแรง ×2','⭐'],tri:['แรงดึงคู่','แรงดึงดาว 2 เท่า กระสุนเลี้ยวเข้าหาตัวแรงขึ้น','🌀'],onesword:['ดาบเดียว','ปล่อยดาวไม่ได้ ฟันประชิดแรงขึ้นตามดาวที่ถือ','⚔'],noshield:['ไม่มีปัด','ปัดพุ่งฟันไม่ได้ ต้องหลบออกห่าง','🚫'],free:['แก้วเปราะ','เลือด 3 ช่อง แต่ดาเมจ ×2','🎁'],gunner:['ปล่อยอัตโนมัติ','ครบ 9 ดวงปล่อยเอง แต่แรง ×1.5','🔫'],hourglass:['เร่งจังหวะ','ศัตรูยิงทุกบีต แต่ดาวแรง ×1.3','⏳']})}
function hoardImg(foe){const a=foeArt(foe),s=a&&a[1];if(typeof s==='string'&&/^art\/.+\.webp$/.test(s))return s;const f=foe.face;return f?`art/heroes/${f}_full.webp`:'art/foes/hornet.webp'}
function hLes(F){const fw=P.fw||0;return F.type==='fight'?Math.min(2,P.hles||0):9}
function hFrame(q,done){try{MUS.stop(true)}catch(e){}window.__hoard=1;const fr=document.createElement('iframe');fr.id='hoardfr';fr.src='proto/star-hoard/?'+q;fr.allow='autoplay; fullscreen';fr.setAttribute('style','position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000;background:#03060d');document.body.appendChild(fr);
 const on=ev=>{const d=ev.data;if(!d||d.t!=='hoard-end'||ev.source!==fr.contentWindow)return;removeEventListener('message',on);fr.remove();window.__hoard=0;done(d)};addEventListener('message',on)}
function hoardFight(){const F=S.f,p=F.p,run=S.run||{},key=musKind(),BMX=window.BEATMAP||{},mus=BMX[key]?key:F.type==='boss'?'ignis_boss':'ignis_battle',pm=(hpPipFix(run),hpPipFix(p),Math.max(1,Math.min(14,p.max||hPmax())));
 const foes=F.foes&&F.foes.length>1?F.foes:[F.foe],tot=F.type==='fight'?400+120*(run.pi||0)+30*(run.room||0):0,share=foes.length===1?[1]:foes.map((x,i)=>(i?(foes.length>2?.3:.45):(foes.length>2?.4:.55))*1.15);
 const rules=[...new Set([S.trial,...((run.heat)||[])].filter(Boolean))].map(k=>HRULE[k]).filter(Boolean);
 const firstEl=F.type==='elite'&&!P.hel,firstBo=F.type==='boss'&&!P.hbo,les=hLes(F);
 const o={embed:'1',main:'1',type:F.type,pi:String(run.pi||0),fl:String(run.room||0),img:hoardImg(foes[0]),nm:foes[0].name||F.foe.name||'',mus,pmax:String(pm),php:String(Math.max(1,Math.min(pm,p.hp))),les:String(les),ver:String(VER())};
 if(tot)o.hp=String(Math.round(tot*share[0]));if(foes.length>1)o.wav=foes.slice(1).map((x,i)=>`${hoardImg(x)}|${Math.round((tot||800)*share[i+1])}|${(x.name||'').replace(/[|;]/g,' ')}`).join(';');
 const tm=hTeam();if(tm.length)o.crew=tm.map(id=>{const k=hKind(id);return`${id}~${CARDS[id].n}~${k[0]}~${k[1]}`}).join(',');
 const cp=hCap();if(cp)o.cpt=`${cp}~${CARDS[cp].n}`;if(run.chips&&run.chips.length)o.chips=run.chips.join(',');o.sw=hSw().join('.');if(rules.length)o.rule=rules.join(',');if(firstEl||firstBo)o.first='1';o.wide=WIDE2?'1':'0';
 F.hd=1;S.screen='fight';render();
 hFrame(new URLSearchParams(o),d=>{if(S.f!==F)return;
  if(d.win){if(F.type==='fight')P.hles=Math.min(3,(P.hles||0)+1);if(F.type==='elite')P.hel=1;if(F.type==='boss')P.hbo=1;saveP();const ps=Math.max(1,Math.min(pm,d.hp|0));p.hp=Math.max(1,Math.min(p.max,ps));for(const x of foes)x.hp=0;F.foe.hp=0}else p.hp=0;
  hAfter(F)})}
// after the Star Hoard fight: no card-mode FINISH scene (check() skips it when F.hd); a revive (dawn chip or 💠) re-opens the fight
function hAfter(F){if(check())return;if(S.f===F&&F.p.hp>0&&!S.revAsk)return hoardFight();render()}
function hFightView(){return`<section class="hwait">${S.revAsk?`<div class="pausebox revbox"><b>${TX('ทีมล้ม!')}</b><p>${TX('ชุบชีวิต HP 50%')} · ${TX('1 ครั้ง/รัน')}<br><small>${TX('มี')} 💠${P.mat.cry}</small></p><button class="btn main big" data-a="revive">💠${REVC} ${TX('ชุบชีวิต')}</button><button class="btn" data-a="giveup">${TX('ยอมแพ้')}</button></div>`:''}</section>`}
// first-time tutorial: an easy Star Hoard fight instead of the card lesson
function hoardTut(){const F=S.f;F.hd=1;S.screen='fight';render();hFrame(new URLSearchParams({embed:'1',main:'1',tut:'1',type:'fight',pi:'0',fl:'0',img:'art/foes/hornet.webp',nm:TX('หุ่นฝึกซ้อม'),mus:'ignis_battle',pmax:'6',php:'6',les:'0'}),d=>{if(S.f!==F)return;if(d.win){F.foe.hp=0;check()}else hoardTut()})}
// ----- screens -----
const HSL=[[21,80.1,56.2,8.2,1],[34,80.1,56.2,8.2,1],[66,80.1,56.2,8.2,1],[79,80.1,56.2,8.2,1]];
function hTeamView(){const tm=hTeam(),cid=hCap(),RIC={atk:'⚔',def:'⛨',sup:'✚'};
 const cap=(k)=>{const [x,by,ty,w,f]=HSL[k],pos=`left:${x}%;top:${ty}%;width:${w}%;height:${by-ty}%`,tg=`left:${x}%;top:${by+.8}%`;
  if(k===3)return`<div class="tcap empty fr hlock" style="${pos}"><span class="tpl">🔒</span></div><span class="ttag empty fr" style="${tg}">${TX('ติดได้ 3 คน')}</span>`;
  const id=tm[k];if(!id)return`<button class="tcap empty fr ${S.hts===k?'tsel':''}" style="${pos}" data-a="hts" data-i="${k}"><span class="tpl">+</span></button><span class="ttag empty fr" style="${tg}">${TX('ว่าง')}</span>`;
  const c=CARDS[id],src=heroImg(id,{full:1});return`<button class="tcap fr r${c.r} ${S.hts===k?'tsel':''}" style="${pos};--c:${ROLE[c.role].h};--k:${k}" data-a="hts" data-i="${k}">${S.hts===k?'<b class="tselb">🔁</b>':''}${src?`<img src="${src}" alt="" draggable="false">`:heroArt(id)}<i class="tro">${RIC[c.role]}</i></button><span class="ttag fr" style="${tg};--c:${ROLE[c.role].h};--rc:${RAR[c.r][1]}"><b>${E(c.n)}</b><small>${E(hKindTxt(id))}</small><i class="tri">${RIC[c.role]}</i><span class="tinfo" data-a="card" data-id="${id}">i</span></span>`};
 const cs=cid&&heroImg(cid,{full:1}),pick=S.hcp?'cap':S.hts!=null?'crew':null;
 const pool=pick==='cap'?ALLIDS.filter(id=>CARDS[id].cpt&&HCPT[id]):ALLIDS.filter(isCrew);
 return`${backBar(TX('ลูกเรือ'))}<div class="tteam htm"><div class="tsw"><div class="tstage">${[0,1,2,3].map(cap).join('')}
 ${cid?`<button class="tcpt" data-a="hcp"><span class="tcb">⚡ CAPTAIN</span><i class="tcau"></i>${cs?`<img src="${cs}" alt="" draggable="false">`:heroArt(cid)}</button>`:`<div class="tcpt lock"><span class="tcb">${UNL().cap?'👑 '+TX('ยังไม่มีกัปตัน'):'🔒 CAPTAIN'}</span></div>`}</div></div>
 <div class="tui"><div class="thead"><h2>${TX('ทีมติดตัว')} (${tm.length}/${HTEAM_N})</h2><p class="sub">${TX('ลูกเรือแต่ละคนให้พลังพิเศษกับวงดาว 1 อย่าง')}</p></div>
 <div class="tright"><section class="tcmd hcrew">${tm.map(id=>`<p><b>${E(CARDS[id].n)}</b> · ${E(hKindTxt(id))}</p>`).join('')||`<p>${TX('ยังไม่มีลูกเรือติดตัว')}</p>`}</section>
 ${UNL().cap?`<section class="tcmd ${S.hcp?'pick':''}"><div class="tch">Captain Command</div>${cid?`<div class="tsk"><span class="tski">${heroArt(cid)}</span><div><small>${TX('ท่าไม้ตายวงดาว')}</small><b>${E(TX(HCPT[cid][0]))}</b></div></div><p>${E(TX(HCPT[cid][1]))}</p><p class="tcn">${TX('PERFECT ครบ 6 ครั้ง แล้วกด Q หรือปุ่มท่าไม้ตาย')}</p>`:`<p>${TX('ยังไม่ได้เลือกกัปตัน')}</p>`}<button class="btn sm ${S.hcp?'gold':''}" data-a="hcp">${S.hcp?TX('แตะกัปตันด้านล่างเพื่อเลือก'):TX('👑 เปลี่ยนกัปตัน')}</button></section>`:`<p class="sub lockl tcmd">🔒 ${TX('กัปตันปลดล็อกเมื่อเคลียร์ดาวอิกนิส')}</p>`}</div></div></div>
 ${S.msg?`<p class="toastm">${E(S.msg)}</p>`:''}<ol class="dguide"><li class="${pick?'':'on'}">${TX('แตะช่องลูกเรือ (หรือกัปตัน) ที่อยากเปลี่ยน')}</li><li class="${pick?'on':''}">${TX('แตะลูกเรือในคลังด้านล่าง เพื่อใส่แทน')}</li></ol>
 ${S.hts!=null&&tm[S.hts]?`<div class="dbar"><span class="dbi">${heroArt(tm[S.hts])}</span><div><b>🔁 ${TX('กำลังเปลี่ยน')} ${E(CARDS[tm[S.hts]].n)}</b><small>${TX('แตะลูกเรือในคลังด้านล่าง')} ⬇</small></div><button class="btn sm" data-a="htx">${TX('นำออก')}</button><button class="btn sm" data-a="htc">✕</button></div>`:''}
 <h2 id="dcoll">${pick==='cap'?TX('👑 แตะเพื่อตั้งเป็นกัปตัน'):TX('คลังลูกเรือ (แตะเพื่อติดตัว)')}</h2><div class="coll">${pool.slice().sort((a,b)=>(P.own[b]?1:0)-(P.own[a]?1:0)||CARDS[b].r-CARDS[a].r).map(id=>`<div class="htile">${tile(id,{attr:`data-a="hta" data-id="${id}"`,cls:(tm.includes(id)||cid===id?'used ':'')+(P.own[id]?'pk':'dim'),cnt:P.own[id]&&(tm.includes(id)||cid===id)?TX('ติดตัวแล้ว'):null})}<small class="hkt">${pick==='cap'||CARDS[id].cpt?E(TX(HCPT[id][0])):E(hKindTxt(id))}</small></div>`).join('')}</div>`}
function hChipView(){const run=S.run,o=S.hch||[],have=run.chips||[];
 return track()+`<div class="hchip"><div class="hchh"><small>STARLIGHT CHIP</small><h2>${TX('เลือกชิปดาว 1 ชิ้น')}</h2><p class="sub">${TX('ติดตัวตลอดรันนี้')} · ${TX('มีแล้ว')} ${have.length}${have.length?': '+have.map(k=>HCHIP[k][0]+' '+TX(HCHIP[k][1])).join(' · '):''}</p></div>
 <div class="hchl">${o.map((k,i)=>`<button class="hchc" data-a="hcpk" data-k="${k}"><span class="hchi">${HCHIP[k][0]}</span><b>${E(TX(HCHIP[k][1]))}</b><p>${E(TX(HCHIP[k][2]))}</p><span class="hchk">${i+1}</span></button>`).join('')}</div>
 <div class="row"><button class="btn" data-a="skip">${TX('ข้าม')}</button><button class="btn" data-a="hcrr" ${(P.mat.cry||0)>=1?'':'disabled'}>🔄 ${TX('สุ่มใหม่')} 💠1 <small>(${TX('มี')} ${P.mat.cry||0})</small></button></div></div>`}
function hSwordView(){const sc=P.mat.scrap||0,sw=hSw();const NC=['#ff6a2e','#4fe6ff','#9be7ff'],NI=['⚔','🪐','❄'];
 const row=k=>{const [nm,ds,mx]=HSW[k],lv=sw[k],c=hSwCost(k);return`<div class="gup" style="--nc:${NC[k]}"><div class="gi"><b>${TX(nm)} <span class="glv">LV ${lv}/${mx}</span></b><p class="sub">${hSwDs(k,lv)}</p>${c==null?'':`<small class="gnx">${TX('ถัดไป')} ▸ ${hSwDs(k,lv+1)}</small>`}</div><span class="gnode">${NI[k]}</span><div class="gbarw"><span class="glv">LV ${lv} / ${mx}</span><i class="gbar"><i style="width:${lv/mx*100}%"></i></i></div>
 ${c==null?'<span class="gbtn max">MAX</span>':`<button class="gbtn ${sc>=c?'':'poor'}" data-a="hswup" data-k="${k}" ${sc>=c?'':'disabled'}><b>${sc>=c?TX('อัปเกรด'):TX('ขาดอีก')+' '+(c-sc)}</b><span>${bsvg('scrap')} ${c}</span></button>`}</div>`};
 const suit=()=>{const lv=hSuit(),c=lv>=SHIPMAX?null:SHIPC[lv];return`<div class="gup" style="--nc:#5effa8"><div class="gi"><b>Body Suit <span class="glv">LV ${lv}/${SHIPMAX}</span></b><p class="sub">${TX('ช่องเลือดในไฟต์')} ${hPmax()} ${TX('ช่อง')}${c==null?'':` → ${hPmax()+1}`}</p></div><span class="gnode">⛨</span><div class="gbarw"><span class="glv">LV ${lv} / ${SHIPMAX}</span><i class="gbar"><i style="width:${lv/SHIPMAX*100}%"></i></i></div>
 ${c==null?'<span class="gbtn max">MAX</span>':`<button class="gbtn ${sc>=c?'':'poor'}" data-a="hsuit" ${sc>=c?'':'disabled'}><b>${sc>=c?TX('อัปเกรด'):TX('ขาดอีก')+' '+(c-sc)}</b><span>${bsvg('scrap')} ${c}</span></button>`}</div>`};
 return`${backBar(TX('ดาบลำแสง & Body Suit'))}<div class="gunpg"><div class="gtop"><div class="gcap"><div class="gglass"><span class="ggun"><img src="art/heroes/c37_full.webp" alt="" draggable="false"></span></div><span class="msn-ped"></span></div>
 <div class="ginfo"><h2>${TX('ดาบลำแสง No.37')}</h2><p class="sub">${TX('ฟันตอนกระสุนเข้าใกล้ = เก็บดาว · ฟันตอนวงหดถึงวงทอง = ปัด · เข้าวงชมพูแล้วฟัน = ฟันประชิด')}</p>
 <div class="gstats"><div class="gst" style="--sc:#ff7a3a"><b>${TX('ฟันประชิด')}</b><span><em>+${sw[0]*10}%</em></span></div><div class="gst" style="--sc:#4fe6ff"><b>${TX('ระยะเก็บ')}</b><span class="big">+${sw[1]*6}</span></div><div class="gst" style="--sc:#ffc23d"><b>${TX('วัตถุดิบ')}</b><span>${bsvg('scrap')} ${sc.toLocaleString()}</span></div></div></div></div>
 <div class="glist">${[0,1,2].map(row).join('')}${suit()}</div></div>`}
// P1 wide map (?wide=1): left telemetry column = squad, captain and the run's star chips
function hMapSide(run){const tm=hTeam(),cp=hCap(),ch=run.chips||[];
 return`<section class="hmside k-glass" data-box><h3>SQUAD</h3><div class="hmsq">${tm.map(id=>`<span class="hmc">${heroArt(id)}<b>${E(CARDS[id].n)}</b><small>${E(hKindTxt(id))}</small></span>`).join('')||`<p class="sub">${TX('ยังไม่มีลูกเรือติดตัว')}</p>`}${cp?`<span class="hmc cpt">${heroArt(cp)}<b>👑 ${E(CARDS[cp].n)}</b><small>${E(TX(HCPT[cp][0]))} · Q</small></span>`:''}</div>
 <h3>STAR CHIPS <i>${ch.length}</i></h3><div class="hmch">${ch.map(k=>`<span title="${E(TX(HCHIP[k][2]))}">${HCHIP[k][0]} ${E(TX(HCHIP[k][1]))}</span>`).join('')||`<p class="sub">${TX('ชนะไฟต์ทั่วไป = เลือกชิปดาว 1 ชิ้น')}</p>`}</div></section>`}
// returns true when the action was handled here
function hoardAct(a,b){if(!HOARD)return false;
 if(a==='deck'){S={screen:'hteam'};hTeam();render();return true}
 if(a==='gun'){S={screen:'hsword'};render();return true}
 if(a==='hts'){const k=+b.i;S.hts=S.hts===k?null:k;S.hcp=0;S.msg=null;SFX.click();render();return true}
 if(a==='hcp'){S.hcp=S.hcp?0:1;S.hts=null;S.msg=null;SFX.click();render();return true}
 if(a==='htc'){S.hts=null;S.hcp=0;render();return true}
 if(a==='htx'){const tm=hTeam();if(S.hts!=null)tm.splice(S.hts,1);S.hts=null;saveP();render();return true}
 if(a==='hta'){const id=b.id,tm=hTeam();if(!P.own[id]){SFX.deny();return true}
  if(S.hcp){if(CARDS[id].cpt&&HCPT[id]){P.cap=id;S.hcp=0;S.msg=TX('ตั้งกัปตันแล้ว');SFX.rare();saveP()}else SFX.deny();render();return true}
  if(!isCrew(id)){SFX.deny();return true}const at=tm.indexOf(id);if(at>=0){if(S.hts!=null&&S.hts!==at){tm[at]=tm[S.hts];tm[S.hts]=id}}else if(S.hts!=null&&S.hts<tm.length)tm[S.hts]=id;else if(tm.length<HTEAM_N)tm.push(id);else{S.msg=TX('ทีมเต็มแล้ว แตะช่องที่อยากเปลี่ยนก่อน');SFX.deny();render();return true}
  S.hts=null;S.msg=TX('ติดตัวแล้ว: ')+CARDS[id].n;SFX.rare();saveP();render();return true}
 if(a==='hcpk'){const k=b.k;if(!S.run||!HCHIP[k])return true;S.run.chips=(S.run.chips||[]).concat(k);SFX.rare();bigText(HCHIP[k][0]+' '+TX(HCHIP[k][1]),'gold',TX(HCHIP[k][2]));nextRoom();return true}
 if(a==='hcrr'){if((P.mat.cry||0)<1)return true;P.mat.cry--;S.rrN=(S.rrN||0)+1;S.hch=hChipOpts();saveP();render();return true}
 if(a==='hsuit'){const lv=hSuit(),c=lv>=SHIPMAX?null:SHIPC[lv];if(c==null||(P.mat.scrap||0)<c)return true;P.mat.scrap-=c;P.hsuit=lv+1;saveP();SFX.rare&&SFX.rare();render();bigText(TX('อัปเกรด Body Suit แล้ว!'),'gold',`${TX('ช่องเลือด')} ${hPmax()}`);return true}
 if(a==='hswup'){const k=+b.k,c=hSwCost(k);if(c==null||(P.mat.scrap||0)<c)return true;P.mat.scrap-=c;hSw()[k]++;saveP();SFX.rare&&SFX.rare();render();bigText(TX('อัปเกรดดาบแล้ว!'),'gold',TX(HSW[k][0])+' LV '+hSw()[k]);return true}
 return false}
if(HOARD&&typeof TUTSTORY!=='undefined'&&TUTSTORY[2])TUTSTORY[2]=[NOVA,'อ่านวิธีเล่นบนจอ แล้วกด สู้! ได้เลยค่ะ ปัดกระสุนให้กลายเป็นดาว แล้วปล่อยใส่หุ่นฝึก','happy'];
function hTutDone(){return`<section class="glass tdone"><h2 class="shout clear">${TX('ฝึกเสร็จแล้ว!')}</h2><p class="sub">${TX('สรุปสั้นๆ จำแค่นี้พอ')}</p><ol class="tsum"><li>${TX('⭐ <b>เก็บดาว</b>: ฟันตอนกระสุนเข้าใกล้ กระสุนจะกลายเป็นดาววนรอบตัว')}</li><li>${TX('💥 <b>ปล่อยดาว</b>: ยิ่งถือเยอะยิ่งแรง แต่วงใหญ่ขึ้น โดนง่ายขึ้น โดนแล้วดาวกระจาย')}</li><li>${TX('⚔ <b>ศัตรูพุ่งฟัน</b>: ฟันตอนวงแดงหดถึงวงทอง = PERFECT ได้ดาวทอง')}</li><li>${TX('👥 <b>ลูกเรือ 3 คน</b> ให้พลังพิเศษ · <b>กัปตัน</b> ให้ท่าไม้ตาย จัดได้ที่ จัดทีม')}</li></ol><p class="sub">${TX('ลำแสง ฟันประชิด โล่หน้า และวาดทางดาว จะสอนสั้นๆ ตอนเจอครั้งแรกในภารกิจ')}</p><div class="row"><button class="btn main big" data-a="tutgo">${TX('ไปห้องควบคุม ▶')}</button></div></section>`}
// ----- HP in pips everywhere (P0 audit 14 Dec): the run's HP is the fight's Body Suit pips, so map, O₂, rest stop, events and fight show one number -----
if(HOARD)O2HURT=1;
// card-era HP amounts (O₂ 8, events 5/6/8/10, boon 6) become 1 pip each in Star Hoard
function HPU(v){return HOARD?Math.max(1,Math.round(v/(8*HX))):v}
// a run saved before this change still holds card-era HP (50+): convert it once, keeping the same fraction
function hpPipFix(o){if(!HOARD||!o||!(o.max>14))return;const m=hPmax();o.hp=o.hp>0?Math.max(1,Math.round(m*o.hp/o.max)):0;o.max=m}
const hPips=(hp,mx)=>`<i class="hpips ${hp<=Math.max(1,mx*.25)?'low':''}">${Array.from({length:mx},(_,i)=>`<i class="${i<hp?'on':''}"></i>`).join('')}</i>`;
// TUM 14 Dec: event choices with no effect in Star Hoard (clone data +1, team gauge +40, team attack +1) are cut.
// An event left with no choice is never picked for new maps (ev.off); an old saved map that still points at it gets one plain "walk on".
if(HOARD&&typeof EVENTS!=='undefined'){for(const ev of EVENTS){ev.c[2]=ev.c[2].filter(o=>!['frag','sync','atk'].includes(o[1]));for(const o of ev.c[2])o[2]=o[2].replace(/HP -\d+/,'HP -1 '+'ช่อง');if(!ev.c[2].length){ev.off=1;ev.c[2]=[['เดินผ่านไป','none','ไปต่อ','c37','...ไปกันเถอะ']]}}}
if(HOARD&&typeof DEATH!=='undefined'&&DEATH[2])DEATH[2]=[DEATH[2][0],'ข้อมูลโคลนบางส่วนถูกส่งต่อ: ทุก 5 ร่าง ช่องเลือด +1 (สูงสุด +2)',DEATH[2][2]];
// TUM 14 Dec: Med Bay (ARK) no longer equals Body Suit. Lv1+: heal 1 HP pip on reaching floor 5 and on stepping onto the boss (Lv3+: 2 pips)
const hMedHeal=()=>{const lv=(P.ship&&P.ship.med)||0;return lv<1?0:lv>=3?2:1};
function hMedStep(run,k,n){if(!HOARD||!run||run.train)return;const h=hMedHeal();if(!h||run.hp<=0||run.hp>=run.max)return;if(k===4||n.t==='boss'){const g=Math.min(h,run.max-run.hp);run.hp+=g;S.medHeal=g}}
if(HOARD&&typeof SHIP!=='undefined'&&SHIP.med)SHIP.med[1]='ฟื้นเลือด +1 ช่อง ตอนถึงชั้น 5 และก่อนเข้าบอส (เลเวล 3+ = +2 ช่อง)';
// ----- translations for the Star Hoard screens (Thai is the source text) -----
const HKTXT_L={en:{blk:v=>`Blocks 1 hit every ${v}s`,heal:v=>`Every ${v} PERFECTs heal 1 HP pip`,twin:v=>`Releases add ${v} twin star${v>1?'s':''}`,pow:v=>`Released stars hit ${v}% harder`,stun:v=>`Stuns last longer, stunned foes take +${v}%`,bash:v=>`PERFECT lunge parry counters for ${v}`,start:v=>`Start each fight with ${v} gold stars`,gold:v=>`PERFECT window +${v}`},
 ja:{blk:v=>`${v}秒ごとに攻撃を1回防ぐ`,heal:v=>`PERFECT${v}回でHPを1マス回復`,twin:v=>`星の発射時に双子星+${v}`,pow:v=>`発射する星の威力+${v}%`,stun:v=>`スタン延長、スタン中の敵へのダメージ+${v}%`,bash:v=>`突進をPERFECTで弾くと${v}ダメージで反撃`,start:v=>`戦闘開始時に金の星${v}個`,gold:v=>`PERFECTの判定+${v}`},
 zh:{blk:v=>`每${v}秒格挡1次攻击`,heal:v=>`每${v}次PERFECT恢复1格HP`,twin:v=>`释放星星时额外+${v}颗双子星`,pow:v=>`释放的星星伤害+${v}%`,stun:v=>`眩晕更久，眩晕中的敌人受伤+${v}%`,bash:v=>`PERFECT格挡突刺反击${v}伤害`,start:v=>`战斗开始时带${v}颗金星`,gold:v=>`PERFECT判定+${v}`}};
const HSW_L={en:[lv=>`Melee slashes +10% per level (+${lv*10}%)`,lv=>`Star catch range +6 per level (+${lv*6})`,lv=>`+1 slash before overheating per level (${6+lv} slashes)`],
 ja:[lv=>`近接斬り+10%／レベル（+${lv*10}%）`,lv=>`星の回収範囲+6／レベル（+${lv*6}）`,lv=>`オーバーヒートまでの斬撃+1／レベル（${6+lv}回）`],
 zh:[lv=>`近战斩击每级+10%（+${lv*10}%）`,lv=>`收星范围每级+6（+${lv*6}）`,lv=>`每级过热前多斩1次（${6+lv}次）`]};
const hSwDs=(k,lv)=>{const L=typeof LANG!=='undefined'&&HSW_L[LANG];return L?L[k](lv):HSW[k][1](lv)};
if(typeof I18N!=='undefined'){const T={
 'จัดทีม & กัปตัน':['Squad & Captain','編成＆キャプテン','编队与队长'],'อัปเกรดดาบ / Body Suit':['Blade / Body Suit','ブレード／ボディスーツ','光剑／战斗服'],'ดาบ':['Blade','ブレード','光剑'],
 'พร้อมลงจอดแล้วค่ะผู้บัญชาการ เช็กทีมกับดาบแล้วออกลุยกันเลย!':["is ready for landing, Commander. Check your squad and blade, then let's drop!",'着陸準備完了です、司令官。編成とブレードを確認して出撃しましょう！','已准备好着陆，指挥官。检查好队伍和光剑就出发吧！'],
 'ช่อง':['pips','マス','格'],'ช่องเลือด':['HP pips','HPマス','HP格'],'ช่องเลือดในไฟต์':['HP pips in fights','戦闘中のHPマス','战斗中的HP格'],
 'HP -1 ช่อง':['HP -1 pip','HP-1マス','HP-1格'],'เดินผ่านไป':['Walk on','通り過ぎる','直接走过'],'ไปต่อ':['Move on','先へ進む','继续前进'],'❤ ข้อมูลโคลน +1 แต่ HP -1 ช่อง':['❤ Clone Data +1 but HP -1 pip','記憶の欠片+1、ただしHP-1マス','记忆碎片+1，但HP-1格'],'❤ ข้อมูลโคลน +1':['❤ Clone Data +1','記憶の欠片+1','记忆碎片+1'],
 'HP -1 ช่อง แต่เกจทีม +40':['HP -1 pip but team gauge +40','HP-1マス、ただしチームゲージ+40','HP-1格，但队伍槽+40'],'ได้Galaxy Coin +40 แต่ HP -1 ช่อง':['Galaxy Coins +40, but HP -1 pip','ギャラクシーコイン+40、ただしHP-1マス','银河币+40，但HP-1格'],
 'ข้อมูลโคลนบางส่วนถูกส่งต่อ: ทุก 5 ร่าง ช่องเลือด +1 (สูงสุด +2)':['Some clone data was carried over: +1 HP pip every 5 bodies (max +2).','クローンデータの一部を引き継ぎました：5体ごとにHP+1マス（最大+2）','部分克隆数据已继承：每5具身体HP+1格（最多+2）'],
 'ชุบชีวิต HP 50%':['Revive at 50% HP','HP50%で復活','以50% HP复活'],'1 ครั้ง/รัน':['once per run','1ラン1回','每局1次'],'หุ่นฝึกซ้อม':['Training Dummy','訓練用ダミー','训练假人'],
 'ติดได้ 3 คน':['3 slots','3人まで','最多3人'],'ทีมติดตัว':['Active Squad','出撃メンバー','出战队伍'],'ลูกเรือแต่ละคนให้พลังพิเศษกับวงดาว 1 อย่าง':['Each crew member gives your star ring 1 special power','乗組員はそれぞれ星の輪に特殊能力を1つ与える','每名船员为星环提供1种特殊能力'],
 'ยังไม่มีลูกเรือติดตัว':['No crew equipped yet','乗組員が未設定','尚未装备船员'],'ท่าไม้ตายวงดาว':['Star Ring Ultimate','星の輪の必殺技','星环必杀技'],'PERFECT ครบ 6 ครั้ง แล้วกด Q หรือปุ่มท่าไม้ตาย':['After 6 PERFECTs, press Q or the Ultimate button','PERFECT6回でQか必殺技ボタン','6次PERFECT后按Q或必杀技按钮'],
 'แตะกัปตันด้านล่างเพื่อเลือก':['Tap a captain below to choose','下のキャプテンをタップして選択','点击下方队长进行选择'],'กัปตันปลดล็อกเมื่อเคลียร์ดาวอิกนิส':['Captains unlock after clearing Ignis','キャプテンはイグニスクリアで解放','通关伊格尼斯后解锁队长'],
 'แตะช่องลูกเรือ (หรือกัปตัน) ที่อยากเปลี่ยน':['Tap the crew slot (or captain) to change','変更したい枠（またはキャプテン）をタップ','点击要更换的船员栏位（或队长）'],'แตะลูกเรือในคลังด้านล่าง เพื่อใส่แทน':['Tap a crew member below to put them in','下の乗組員をタップして入れ替え','点击下方船员进行替换'],'แตะลูกเรือในคลังด้านล่าง':['Tap a crew member below','下の乗組員をタップ','点击下方船员'],
 'คลังลูกเรือ (แตะเพื่อติดตัว)':['Crew roster (tap to equip)','乗組員一覧（タップで装備）','船员库（点击装备）'],'ติดตัวแล้ว':['Equipped','装備中','已装备'],'ติดตัวแล้ว: ':['Equipped: ','装備：','已装备：'],'ทีมเต็มแล้ว แตะช่องที่อยากเปลี่ยนก่อน':['Squad is full: tap the slot to change first','満員です。先に変更する枠をタップ','队伍已满，请先点击要更换的栏位'],
 'ยังไม่ได้เลือกกัปตัน':['No captain chosen yet','キャプテン未選択','尚未选择队长'],'👑 เปลี่ยนกัปตัน':['👑 Change captain','👑 キャプテン変更','👑 更换队长'],'ตั้งกัปตันแล้ว':['Captain set','キャプテンに設定','已设为队长'],
 'เลือกชิปดาว 1 ชิ้น':['Pick 1 star chip','スターチップを1つ選択','选择1枚星芯片'],'ติดตัวตลอดรันนี้':['lasts for this run','このラン中ずっと有効','本局全程有效'],
 'ดาบลำแสง & Body Suit':['Light Blade & Body Suit','光の剣＆ボディスーツ','光剑与战斗服'],'ดาบลำแสง No.37':["No.37's Light Blade",'No.37の光の剣','No.37的光剑'],
 'ฟันตอนกระสุนเข้าใกล้ = เก็บดาว · ฟันตอนวงหดถึงวงทอง = ปัด · เข้าวงชมพูแล้วฟัน = ฟันประชิด':['Slash as a shot nears = catch a star · slash when the ring hits gold = parry · slash inside the pink ring = melee','弾が近い時に斬る＝星を回収・輪が金に重なる時に斬る＝パリィ・ピンクの輪の中で斬る＝近接','子弹靠近时斩＝收星 · 圈缩到金圈时斩＝格挡 · 在粉圈内斩＝近战'],
 'ฟันประชิด':['Melee','近接','近战'],'ระยะเก็บ':['Catch range','回収範囲','收星范围'],'อัปเกรด Body Suit แล้ว!':['Body Suit upgraded!','ボディスーツ強化！','战斗服已升级！'],'อัปเกรดดาบแล้ว!':['Blade upgraded!','ブレード強化！','光剑已升级！'],
 'คมดาบ':['Blade Edge','刃の鋭さ','剑锋'],'วงเก็บดาว':['Star Catch','星の回収','收星圈'],'ระบายความร้อน':['Heat Vent','放熱','散热'],
 'ถัดไป':['Next','次','下一级'],'ฟื้นเลือด +1 ช่อง ตอนถึงชั้น 5 และก่อนเข้าบอส (เลเวล 3+ = +2 ช่อง)':['Heals 1 HP pip on floor 5 and before the boss (Lv 3+: 2 pips)','5階とボス前にHPを1マス回復（Lv3以上は2マス）','到达第5层和Boss前恢复1格HP（3级以上恢复2格）'],'ห้องพยาบาลฟื้นเลือด':['Med Bay heal','医務室の回復','医疗舱治疗'],'ชนะไฟต์ทั่วไป = เลือกชิปดาว 1 ชิ้น':['Win a normal fight = pick 1 star chip','通常戦に勝つとスターチップを1つ選択','赢得普通战斗＝选择1枚星芯片'],'ขาดอีก':['Need','あと','还差'],'ทีมล้ม!':['Team down!','チーム全滅！','队伍倒下！'],'ชุบชีวิต':['Revive','復活','复活'],'ยอมแพ้':['Give up','あきらめる','放弃'],'ฝึกเสร็จแล้ว!':['Training complete!','訓練完了！','训练完成！'],'ไปห้องควบคุม ▶':['To the Bridge ▶','ブリッジへ ▶','前往舰桥 ▶'],
 '⭐ <b>เก็บดาว</b>: ฟันตอนกระสุนเข้าใกล้ กระสุนจะกลายเป็นดาววนรอบตัว':['⭐ <b>Catch stars</b>: slash as a shot comes close and it becomes a star orbiting you','⭐ <b>星を回収</b>：弾が近づいた時に斬ると、周りを回る星になる','⭐ <b>收星</b>：子弹靠近时斩击，子弹会变成环绕你的星星'],
 '💥 <b>ปล่อยดาว</b>: ยิ่งถือเยอะยิ่งแรง แต่วงใหญ่ขึ้น โดนง่ายขึ้น โดนแล้วดาวกระจาย':['💥 <b>Release stars</b>: more stars hit harder, but the ring grows and is easier to hit; a hit scatters them','💥 <b>星を発射</b>：多いほど強いが輪が大きく当たりやすい。被弾すると星が散る','💥 <b>释放星星</b>：越多越强，但星环变大更容易被击中，被击中星星会散落'],
 '⚔ <b>ศัตรูพุ่งฟัน</b>: ฟันตอนวงแดงหดถึงวงทอง = PERFECT ได้ดาวทอง':['⚔ <b>Enemy lunge</b>: slash when the red ring shrinks to gold = PERFECT, gold stars','⚔ <b>敵の突進</b>：赤い輪が金に縮んだ時に斬る＝PERFECTで金の星','⚔ <b>敌人突刺</b>：红圈缩到金圈时斩击＝PERFECT，获得金星'],
 '👥 <b>ลูกเรือ 3 คน</b> ให้พลังพิเศษ · <b>กัปตัน</b> ให้ท่าไม้ตาย จัดได้ที่ จัดทีม':['👥 <b>3 crew</b> give special powers · the <b>captain</b> gives an Ultimate. Set them in Squad','👥 <b>乗組員3人</b>が特殊能力・<b>キャプテン</b>が必殺技。編成で設定','👥 <b>3名船员</b>提供特殊能力 · <b>队长</b>提供必杀技，在编队中设置'],
 'ลำแสง ฟันประชิด โล่หน้า และวาดทางดาว จะสอนสั้นๆ ตอนเจอครั้งแรกในภารกิจ':['Beams, melee, front shields and star paths get a quick lesson the first time you meet them','ビーム、近接、正面シールド、星の軌道は初めて出会った時に短く説明します','光束、近战、正面护盾和星轨会在首次遇到时简短教学']};
 for(const[i,l]of['en','ja','zh'].entries()){I18N[l]=I18N[l]||{};for(const k in T)if(I18N[l][k]==null)I18N[l][k]=T[k][i]}
 const C={wide:['Wide Catch','広域回収','广域收星','Star catch range +15','星の回収範囲+15','收星范围+15'],goldrim:['Gold Rim','ゴールドリム','金边','PERFECT (gold star) window +8','PERFECT（金の星）判定+8','PERFECT（金星）判定+8'],small:['Tight Ring','タイトリング','紧缩星环','Star ring grows slower, harder to hit','星の輪の拡大が遅く、当たりにくい','星环扩大更慢，更难被击中'],refund:['Star Refund','星リファンド','星星返还','Get 1 star back after each release','発射後に星が1個戻る','释放后返还1颗星'],hot:['Flame Blade','炎の剣','烈焰剑','Melee slashes +30%','近接斬り+30%','近战斩击+30%'],cool:['Heat Vent','放熱','散热','3 more melee slashes before overheating','オーバーヒートまで近接+3回','过热前近战多3次'],nova7:['Quick Nova','クイックノヴァ','快速新星','SUPERNOVA at 7 stars','7個でSUPERNOVA','7颗即SUPERNOVA'],magnet:['Star Magnet','スターマグネット','星磁铁','Scattered stars stay catchable for 3s','散った星を3秒間回収可能','散落的星星3秒内可回收'],thick:['Thick Armor','厚い装甲','厚甲','Invincible 2.4s after a hit','被弾後2.4秒無敵','受击后无敌2.4秒'],burst:['Final Star','ラストスター','压轴之星','Last released star hits ×2','最後に発射した星の威力×2','最后释放的星星伤害×2'],counter:['Stun Counter','スタンカウンター','眩晕反击','PERFECT lunge parry stuns longer','突進のPERFECTパリィでスタン延長','PERFECT格挡突刺眩晕更久'],snheal:['Healing Nova','癒しのノヴァ','治愈新星','SUPERNOVA heals 1 HP pip','SUPERNOVAでHP1マス回復','SUPERNOVA恢复1格HP']};
 for(const k in C){const[th1,,th2]=HCHIP[k],v=C[k];['en','ja','zh'].forEach((l,i)=>{if(I18N[l][th1]==null)I18N[l][th1]=v[i];if(I18N[l][th2]==null)I18N[l][th2]=v[3+i]})}}
