
// ----- Star Hoard gameplay inside the main game (on by default; ?hoard=0 = old card fights for this tab, ?hoard=1 back on) -----
// The fight runs in proto/star-hoard/ (iframe, main=1). Story, map, O₂, menus stay in the main game.
// The fight reports back with postMessage {t:'hoard-end',win,hp}: hp is in pips (out of pmax), mapped to the run's HP.
// Crew = up to 3 equipped orbit-star perks (P.hteam), captain = ring ultimate (P.cap), star chips = per-run passives
// picked after normal fights (S.run.chips), sword upgrades = permanent (P.hsw, replaces the ARK-37 gun upgrades).
const HOARD=(()=>{try{if(typeof location==='undefined'||window.__auto)return false;const q=new URLSearchParams(location.search).get('hoard');if(q==='1')sessionStorage.removeItem('hoard');if(q==='0')sessionStorage.setItem('hoard','0');return sessionStorage.getItem('hoard')!=='0'}catch(e){return false}})();
if(HOARD&&typeof document!=='undefined'&&document.body)document.body.classList.add('hoard');
const HTEAM_N=3;
// crew perk from the card data: role + rarity decide the kind, rarity decides the strength
function hKind(id){const c=CARDS[id];if(!c)return null;const r=Math.min(3,c.r||0),e=c.e||{};
 if(c.role==='atk')return(e.hits||1)>=3?['twin',r>=2?2:1]:e.weak?['stun',20+10*r]:['pow',8+6*r];
 if(c.role==='def')return e.bash?['bash',20+10*r]:['blk',[10,8,7,6][r]];
 return e.heal?['heal',[4,3,3,2][r]]:(e.en||e.draw)?['start',2+r]:['gold',6+3*r]}
const HKTXT={blk:v=>`กันการโจมตีให้ 1 ครั้ง ทุก ${v} วิ`,heal:v=>`PERFECT ครบ ${v} ครั้ง ฟื้นเลือด 1 ช่อง`,twin:v=>`ปล่อยดาวได้ดาวแฝดเพิ่ม ${v} ดวง`,pow:v=>`ดาวที่ปล่อยแรงขึ้น ${v}%`,stun:v=>`ศัตรูมึนนานขึ้น และโดนแรงขึ้น ${v}%`,bash:v=>`ปัดพุ่งฟัน PERFECT สวนดาเมจ ${v}`,start:v=>`เริ่มไฟต์พร้อมดาวทอง ${v} ดวง`,gold:v=>`ช่วง PERFECT กว้างขึ้น +${v}`};
const hKindTxt=id=>{const k=hKind(id);return k?TX(HKTXT[k[0]](k[1])):''};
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
const hPmax=()=>6+((P.ship&&P.ship.med)||0)+Math.min(2,Math.floor(Math.max(0,((P.camp&&P.camp.clone)||37)-37)/5));
const HRULE={chain:'one',tri:'grav2',onesword:'blade',noshield:'noparry',free:'glass',gunner:'auto9',hourglass:'rush'};
if(HOARD){Object.assign(TRULES,{chain:['ดาวเดียว','ถือดาวได้ 5 ดวง แต่ดาวแรง ×2','⭐'],tri:['แรงดึงคู่','แรงดึงดาว 2 เท่า กระสุนเลี้ยวเข้าหาตัวแรงขึ้น','🌀'],onesword:['ดาบเดียว','ปล่อยดาวไม่ได้ ฟันประชิดแรงขึ้นตามดาวที่ถือ','⚔'],noshield:['ไม่มีปัด','ปัดพุ่งฟันไม่ได้ ต้องหลบออกห่าง','🚫'],free:['แก้วเปราะ','เลือด 3 ช่อง แต่ดาเมจ ×2','🎁'],gunner:['ปล่อยอัตโนมัติ','ครบ 9 ดวงปล่อยเอง แต่แรง ×1.5','🔫'],hourglass:['เร่งจังหวะ','ศัตรูยิงทุกบีต แต่ดาวแรง ×1.3','⏳']})}
function hoardImg(foe){const a=foeArt(foe),s=a&&a[1];if(typeof s==='string'&&/^art\/.+\.webp$/.test(s))return s;const f=foe.face;return f?`art/heroes/${f}_full.webp`:'art/foes/hornet.webp'}
function hLes(F){const fw=P.fw||0;return F.type==='fight'?Math.min(2,P.hles||0):9}
function hFrame(q,done){try{MUS.stop(true)}catch(e){}window.__hoard=1;const fr=document.createElement('iframe');fr.id='hoardfr';fr.src='proto/star-hoard/?'+q;fr.allow='autoplay; fullscreen';fr.setAttribute('style','position:fixed;inset:0;width:100%;height:100%;border:0;z-index:9000;background:#03060d');document.body.appendChild(fr);
 const on=ev=>{const d=ev.data;if(!d||d.t!=='hoard-end'||ev.source!==fr.contentWindow)return;removeEventListener('message',on);fr.remove();window.__hoard=0;done(d)};addEventListener('message',on)}
function hoardFight(){const F=S.f,p=F.p,run=S.run||{},key=musKind(),BMX=window.BEATMAP||{},mus=BMX[key]?key:F.type==='boss'?'ignis_boss':'ignis_battle',pm=hPmax();
 const foes=F.foes&&F.foes.length>1?F.foes:[F.foe],tot=F.type==='fight'?400+120*(run.pi||0)+30*(run.room||0):0,share=foes.length===1?[1]:foes.map((x,i)=>(i?(foes.length>2?.3:.45):(foes.length>2?.4:.55))*1.15);
 const rules=[...new Set([S.trial,...((run.heat)||[])].filter(Boolean))].map(k=>HRULE[k]).filter(Boolean);
 const firstEl=F.type==='elite'&&!P.hel,firstBo=F.type==='boss'&&!P.hbo,les=hLes(F);
 const o={embed:'1',main:'1',type:F.type,pi:String(run.pi||0),fl:String(run.room||0),img:hoardImg(foes[0]),nm:foes[0].name||F.foe.name||'',mus,pmax:String(pm),php:String(Math.max(1,Math.min(pm,Math.round(pm*p.hp/(p.max||1))))),les:String(les)};
 if(tot)o.hp=String(Math.round(tot*share[0]));if(foes.length>1)o.wav=foes.slice(1).map((x,i)=>`${hoardImg(x)}|${Math.round((tot||800)*share[i+1])}|${(x.name||'').replace(/[|;]/g,' ')}`).join(';');
 const tm=hTeam();if(tm.length)o.crew=tm.map(id=>{const k=hKind(id);return`${id}~${CARDS[id].n}~${k[0]}~${k[1]}`}).join(',');
 const cp=hCap();if(cp)o.cpt=`${cp}~${CARDS[cp].n}`;if(run.chips&&run.chips.length)o.chips=run.chips.join(',');o.sw=hSw().join('.');if(rules.length)o.rule=rules.join(',');if(firstEl||firstBo)o.first='1';
 F.hd=1;S.screen='fight';render();
 hFrame(new URLSearchParams(o),d=>{if(S.f!==F)return;
  if(d.win){if(F.type==='fight')P.hles=Math.min(3,(P.hles||0)+1);if(F.type==='elite')P.hel=1;if(F.type==='boss')P.hbo=1;saveP();const ps=Math.max(1,Math.min(pm,d.hp|0));p.hp=Math.max(1,Math.min(p.max,Math.round(p.max*ps/pm)));for(const x of foes)x.hp=0;F.foe.hp=0}else p.hp=0;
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
 const row=k=>{const [nm,ds,mx]=HSW[k],lv=sw[k],c=hSwCost(k);return`<div class="gup" style="--nc:${NC[k]}"><div class="gi"><b>${TX(nm)} <span class="glv">LV ${lv}/${mx}</span></b><p class="sub">${TX(ds(lv))}</p></div><span class="gnode">${NI[k]}</span><div class="gbarw"><span class="glv">LV ${lv} / ${mx}</span><i class="gbar"><i style="width:${lv/mx*100}%"></i></i></div>
 ${c==null?'<span class="gbtn max">MAX</span>':`<button class="gbtn ${sc>=c?'':'poor'}" data-a="hswup" data-k="${k}" ${sc>=c?'':'disabled'}><b>${TX('อัปเกรด')}</b><span>${bsvg('scrap')} ${c}</span></button>`}</div>`};
 const suit=()=>{const lv=(P.ship&&P.ship.med)||0,c=lv>=SHIPMAX?null:SHIPC[lv];return`<div class="gup" style="--nc:#5effa8"><div class="gi"><b>Body Suit <span class="glv">LV ${lv}/${SHIPMAX}</span></b><p class="sub">${TX('ช่องเลือดในไฟต์')} ${hPmax()} ${TX('ช่อง')}${c==null?'':` → ${hPmax()+1}`}</p></div><span class="gnode">⛨</span><div class="gbarw"><span class="glv">LV ${lv} / ${SHIPMAX}</span><i class="gbar"><i style="width:${lv/SHIPMAX*100}%"></i></i></div>
 ${c==null?'<span class="gbtn max">MAX</span>':`<button class="gbtn ${sc>=c?'':'poor'}" data-a="hsuit" ${sc>=c?'':'disabled'}><b>${TX('อัปเกรด')}</b><span>${bsvg('scrap')} ${c}</span></button>`}</div>`};
 return`${backBar(TX('ดาบลำแสง & Body Suit'))}<div class="gunpg"><div class="gtop"><div class="gcap"><div class="gglass"><span class="ggun"><img src="art/heroes/c37_full.webp" alt="" draggable="false"></span></div><span class="msn-ped"></span></div>
 <div class="ginfo"><h2>${TX('ดาบลำแสง No.37')}</h2><p class="sub">${TX('ฟันตอนกระสุนเข้าใกล้ = เก็บดาว · ฟันตอนวงหดถึงวงทอง = ปัด · เข้าวงชมพูแล้วฟัน = ฟันประชิด')}</p>
 <div class="gstats"><div class="gst" style="--sc:#ff7a3a"><b>${TX('ฟันประชิด')}</b><span><em>+${sw[0]*10}%</em></span></div><div class="gst" style="--sc:#4fe6ff"><b>${TX('ระยะเก็บ')}</b><span class="big">+${sw[1]*6}</span></div><div class="gst" style="--sc:#ffc23d"><b>${TX('วัตถุดิบ')}</b><span>${bsvg('scrap')} ${sc.toLocaleString()}</span></div></div></div></div>
 <div class="glist">${[0,1,2].map(row).join('')}${suit()}</div></div>`}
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
 if(a==='hsuit'){const lv=P.ship.med||0,c=lv>=SHIPMAX?null:SHIPC[lv];if(c==null||(P.mat.scrap||0)<c)return true;P.mat.scrap-=c;P.ship.med=lv+1;saveP();SFX.rare&&SFX.rare();render();bigText(TX('อัปเกรด Body Suit แล้ว!'),'gold',`${TX('ช่องเลือด')} ${hPmax()}`);return true}
 if(a==='hswup'){const k=+b.k,c=hSwCost(k);if(c==null||(P.mat.scrap||0)<c)return true;P.mat.scrap-=c;hSw()[k]++;saveP();SFX.rare&&SFX.rare();render();bigText(TX('อัปเกรดดาบแล้ว!'),'gold',TX(HSW[k][0])+' LV '+hSw()[k]);return true}
 return false}
if(HOARD&&typeof TUTSTORY!=='undefined'&&TUTSTORY[2])TUTSTORY[2]=[NOVA,'อ่านวิธีเล่นบนจอ แล้วกด สู้! ได้เลยค่ะ ปัดกระสุนให้กลายเป็นดาว แล้วปล่อยใส่หุ่นฝึก','happy'];
function hTutDone(){return`<section class="glass tdone"><h2 class="shout clear">${TX('ฝึกเสร็จแล้ว!')}</h2><p class="sub">${TX('สรุปสั้นๆ จำแค่นี้พอ')}</p><ol class="tsum"><li>${TX('⭐ <b>เก็บดาว</b>: ฟันตอนกระสุนเข้าใกล้ กระสุนจะกลายเป็นดาววนรอบตัว')}</li><li>${TX('💥 <b>ปล่อยดาว</b>: ยิ่งถือเยอะยิ่งแรง แต่วงใหญ่ขึ้น โดนง่ายขึ้น โดนแล้วดาวกระจาย')}</li><li>${TX('⚔ <b>ศัตรูพุ่งฟัน</b>: ฟันตอนวงแดงหดถึงวงทอง = PERFECT ได้ดาวทอง')}</li><li>${TX('👥 <b>ลูกเรือ 3 คน</b> ให้พลังพิเศษ · <b>กัปตัน</b> ให้ท่าไม้ตาย จัดได้ที่ จัดทีม')}</li></ol><p class="sub">${TX('ลำแสง ฟันประชิด โล่หน้า และวาดทางดาว จะสอนสั้นๆ ตอนเจอครั้งแรกในภารกิจ')}</p><div class="row"><button class="btn main big" data-a="tutgo">${TX('ไปห้องควบคุม ▶')}</button></div></section>`}
