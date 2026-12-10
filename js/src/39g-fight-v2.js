/* UI v2 Phase 3 (TUM-approved Gemini mockup ui-mockups/antigravity-v2/01-fight-hud.html), part 1: top telemetry row.
   PC / landscape (body.hud2): the mockup's 3-block top row: [stage chip + pause + O2] [foe bar: name, enrage timer, HP numbers,
   24 HP segments, 8 CORE BREAK cells] [ENEMY NEXT MOVE card]. Markup and class names copy the mockup; CSS lives in css/fight-v2.css.
   Live updaters keep working through the same hooks: .foeinfo .hpn / .foe-segs (hpUI), .brk (brkUI), #tlt #tlb (enrage clock),
   #itm #ftb #ftt (next-move clock). Active with HUD3 (?hud=3) in landscape; portrait keeps its own layout for now. */
const V2=()=>!!(HUD3&&window.HUD2&&HUD2());
/* phone portrait (TUM 10 Dec): only the top row follows the mockup; the enemy HP bar keeps the current style with CORE BREAK beside it */
const V2M=()=>!!(HUD3&&window.HUD2&&!HUD2());
const V2SEG=24;
/* HP: 24 segments of the current HP layer; cells lost in the last hit stay pale for a moment (.lg), like the old lag bar */
function v2Segs(foe,type){const v=ehpVals(foe,type),lag=foe.lag!=null&&foe.lag>foe.hp?foe.lag:foe.hp,lv=ehpVals({hp:lag,max:foe.max},type),
  on=foe.hp<=0?0:Math.max(1,Math.ceil(v.inL*V2SEG-1e-6)),lg=lv.li>v.li?V2SEG:Math.ceil(lv.inL*V2SEG-1e-6);
 return Array.from({length:V2SEG},(_,k)=>`<i class="${k<on?'on':k<lg?'lg':''}"></i>`).join('')+(v.L>1?`<b class="foe-segs__lx tech">×${v.li}</b>`:'')}
function v2SegsUpd(fi,F){const s=fi&&fi.querySelector('.foe-segs');if(!s)return;const h=v2Segs(F.foe,F.type);if(s.__h!==h){s.__h=h;s.innerHTML=h}}
/* CORE BREAK: 8 slanted cells + tag (the game's own Break count, so a 3-cell foe shows 3 cells) */
function v2BrkIn(foe){const m=foe.bmax||0,b=Math.floor((foe.brk||0)+1e-6);
 return`<div class="break-cells" style="grid-template-columns:repeat(${Math.max(1,m)},1fr)">${Array.from({length:m},(_,k)=>`<i class="${foe.stun||k<b?'on':''}"></i>`).join('')}</div><span class="break-tag tech">${foe.stun?TX('ศัตรูมึน!'):`CORE BREAK ${b}/${m}`}</span>`}
/* next move: the same facts as intentOf(), split into the mockup's damage / name / instruction slots */
function v2Intent(F){const e=F.foe,it=intentOf(e);let dmg='',nm='';
 if(e.stun){dmg=TX('มึน!');nm=TX('ศัตรูมึน!')}
 else if(F.fl&&F.ph!=='assault'){dmg='×'+F.fl.n;nm=TX('โจมตีรัว')}
 else if(!e.pat){dmg=String(e.intent.dmg)+(e.intent.blk?` · ${ICO.def}${e.intent.blk}`:'');nm=TX('ท่าชุดถัดไป')}
 else{const x=curMv(e)||{},hv=heavyNext(F);nm=x.nm?E(x.nm):hv?TX('ท่าหนัก'):'';
  if(x.a)dmg=missDmg(e,x.a*(e.charged?2:1))+(x.h>1?'×'+x.h:'');else if(x.d){dmg=ICO.def+x.d;nm=nm||TX('ตั้งโล่')}else{dmg='×2';nm=nm||TX('ชาร์จ')}
  if(x.ub)nm=TX('ท่าผสม')+' · '+nm}
 return{dmg,nm,sub:it.t.replace(/<[^>]+>/g,''),c:it.c}}
const v2Chip=()=>{const run=S.run,pl=S.camp&&run?PLANETS[run.pi]:null;
 return S.isTut?`<span>${TX('บทเรียน')}</span>`:pl?`<span style="color:${ELEM[pl.el].c}">◆</span><span>${E(String(pl.id).toUpperCase())} · ${E(TX(pl.n))}</span><span class="layer tech">${TX('ชั้น')} ${run.at?run.at[0]+1:0}/${run.G.length}</span>`
  :`<span style="color:#ff6a2a">◆</span><span>${E(ep().t)}</span>${run?`<span class="layer tech">${TX('ห้อง')} ${Math.min(run.room+1,7)}/7</span>`:''}`};
const v2O2=()=>{const run=S.run;if(!(S.camp&&run&&!run.train&&!S.isTut))return'';const m=run.o2max||100,p=Math.round(Math.max(0,run.o2||0)/m*100),t=o2Tier(run),bad=t==='crit'||t==='empty';
 return`<div class="k-glass ${bad?'k-glass--danger':'k-glass--em'} o2-card o2-${t}" role="status" aria-label="O2 ${p}%"><span class="o2-card__ico">🫁</span><div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:baseline"><small class="tech">O₂ OXYGEN</small><span class="o2-card__val tech">${p}%</span></div><div class="k-segs ${bad?'k-segs--cr':'k-segs--em'} o2-card__bar">${Array.from({length:10},(_,k)=>`<i class="${k<Math.ceil(p/10)?'on':''}"></i>`).join('')}</div></div></div>`};
const v2Pause=()=>`<button class="k-ghost pause-btn ${S.paused?'on':''}" data-a="pause" aria-label="pause" title="${TX('หยุดพัก')}">${S.paused?'▶':'❚❚'}</button>`;
function v2TimeChip(F){if(!isFinite(F.lim))return'';const rm=Math.max(0,F.lim-F.time);return`<span class="foe-bar__t tech ${F.od?'od':rm<10?'warn':''}"><i id="tlb" hidden></i>⏱ <b id="tlt">${F.od?TX('คลั่ง!'):Math.ceil(rm)+'s'}</b></span>`}
/* phone portrait top row (mockup @media max-width 820px): [stage chip] [pause] [O2] in one line */
const v2TopM=F=>`<header class="v2top v2m"><div class="tl-box"><div class="k-glass stage-chip">${v2Chip()}</div>${v2Pause()}${v2O2()}</div></header>`;
function v2Top(F){const {foe}=F,type=F.type,ec=foe.el&&ELEM[foe.el]?ELEM[foe.el]:null,lth=lethalNext(F);
 const bar=`<section class="k-glass k-glass--danger foe-bar foeinfo" style="--ec:${ec?ec.c:'#ff2d55'}"><div class="foe-bar__head"><span class="foe-bar__ico">${ec?ec.i:'☠'}</span><span class="foe-bar__name">${E(foe.name)}</span>${type==='boss'?'<u class="foe-bar__tag tech">BOSS</u>':type==='elite'||type==='ghost'?'<u class="foe-bar__tag tech">ELITE</u>':''}${v2TimeChip(F)}<span class="foe-bar__hp tech hpn">${dHP(foe.hp)} / ${dHP(foe.max)}</span></div>
  <div class="k-segs k-segs--foe foe-segs">${v2Segs(foe,type)}</div>${foe.bmax?`<div class="v2brk break-row ${brkCls(foe)}">${v2BrkIn(foe)}</div>`:''}${afxRow(foe)}${armRow(foe)}</section>`;
 let nx;if(sqOn(F))nx=`<aside class="k-glass k-glass--danger intent-card sq">${sqOrd(F)}</aside>`;
 else{const v=v2Intent(F);nx=`<aside class="k-glass k-glass--danger intent-card ${lth?'lethal':''}"><div class="intent-card__top tech"><span>ENEMY NEXT MOVE</span>${lth?`<span class="lethal-pill">⚠ ${TX('ท่าปลิดชีพ!')}</span>`:''}</div>
  <div class="intent-card__main"><span class="intent-card__dmg tech">${v.dmg}</span><span class="intent-card__name">${v.nm}</span><span class="intent-card__cd tech" id="itm"></span></div><div class="intent-card__sub">${E(v.sub)}</div><div class="intent-bar ftimer"><i id="ftb"></i></div><span class="ftt" id="ftt" hidden></span></aside>`}
 return`<header class="v2top"><div class="tl-box"><div class="k-glass stage-chip">${v2Chip()}</div><div class="o2-row">${v2Pause()}${v2O2()}</div></div>${bar}${nx}</header>`}
/* next-move clock text: v2 card shows just the seconds ("7.0s"); the old bubble keeps " ×N · 7.0 วิ" */
const v2Itm=(n,t)=>V2()?Math.max(0,t).toFixed(1)+'s':` ×${n} · ${Math.max(0,t).toFixed(1)} ${TX('วิ')}`;
/* rotating the phone/turning the window flips body.hud2: repaint the fight so the right HUD markup is used */
if(typeof addEventListener!=='undefined')addEventListener('resize',()=>{if(!HUD3||typeof S==='undefined'||S.screen!=='fight'||!S.f)return;const h=V2()?2:V2M()?1:0;if(h!==v2Top.h){v2Top.h=h;try{render()}catch(e){}}});
