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
/* ===== Zodiac board, UI v2 (TUM 10 Dec: the mockup's ARIES panel, on the game's own see-through nebula gradient) =====
   Mockup 01 .aries-float: head "♈ ARIES · ★ i/n", stars as role-coloured rings with a dot, the star to play now is big and beats,
   the next stars carry "★1 โจมตี", "2 โล่", "3 ฟื้นฟู" (order from now + role). Same hooks as the old board, so zdState(),
   zdStarAt(), the chain-shot tap and every effect keep working: .zst[data-i|x|y] (.on .nx .dk .uk .fk .bf), .zcore, .zl, .zgd. */
const V2ZN={atk:'โจมตี',def:'โล่',sup:'ฟื้นฟู',buf:'เสริม'};
const v2On=()=>V2()||V2M();
function zdV2SVG(z){const W=240,H=130,inV=p=>p[0]>=10&&p[0]<=W-10&&p[1]>=12&&p[1]<=H-8,Zs=typeof ZSIGN!=='undefined'?ZSIGN[z.key]:null,n=z.pts.length,ALL=Zs?Zs[2]:z.pts,
  xs=z.pts.map(p=>p[0]),ys=z.pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),
  k=Math.min((W-60)/Math.max(1,x1-x0),(H-58)/Math.max(1,y1-y0),3),cx=(x0+x1)/2,cy=(y0+y1)/2,
  Q=p=>[+(W/2+(p[0]-cx)*k).toFixed(1),+(H/2-6+(p[1]-cy)*k).toFixed(1)],A=ALL.map(Q),u='zw'+(++zdSeq);
 const dust=Array.from({length:34},(_,j)=>{const h=zHash(z.key+'d'+j),x=h%W,y=(h>>8)%H;return`<circle cx="${x}" cy="${y}" r="${(.35+(h%3)*.3).toFixed(2)}" opacity="${(.25+(h%5)*.1).toFixed(2)}"/>`}).join('');
 /* the game's nebula: dark violet core fading to fully transparent, a violet and a cyan glow (same colours as the old round board) */
 const neb=`<defs><radialGradient id="${u}b"><stop offset="0" stop-color="#1d1348" stop-opacity=".82"/><stop offset=".55" stop-color="#140c36" stop-opacity=".6"/><stop offset=".82" stop-color="#0e0928" stop-opacity=".22"/><stop offset="1" stop-color="#0a081e" stop-opacity="0"/></radialGradient><radialGradient id="${u}v"><stop offset="0" stop-color="#8a3cff" stop-opacity=".45"/><stop offset="1" stop-color="#8a3cff" stop-opacity="0"/></radialGradient><radialGradient id="${u}a"><stop offset="0" stop-color="#2de0ff" stop-opacity=".28"/><stop offset="1" stop-color="#2de0ff" stop-opacity="0"/></radialGradient></defs>
  <g class="zneb3"><ellipse cx="${W/2}" cy="${H/2}" rx="${W*.6}" ry="${H*.68}" fill="url(#${u}b)"/><ellipse cx="${W*.36}" cy="${H*.42}" rx="${W*.3}" ry="${H*.32}" fill="url(#${u}v)"/><ellipse cx="${W*.66}" cy="${H*.62}" rx="${W*.26}" ry="${H*.28}" fill="url(#${u}a)"/><g class="zdust3">${dust}</g></g>`;
 const lines=Zs?Zs[3].map(([a,b])=>{const P=A[a],B=A[b];return a<n&&b<n?`<line class="zl" data-a="${a}" data-b="${b}" x1="${P[0]}" y1="${P[1]}" x2="${B[0]}" y2="${B[1]}"/>`:!inV(P)||!inV(B)?'':`<line class="zl zdec" x1="${P[0]}" y1="${P[1]}" x2="${B[0]}" y2="${B[1]}"/>`}).join('')
  :A.slice(1,n).map((p,j)=>`<line class="zl" data-j="${j}" x1="${A[j][0]}" y1="${A[j][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('');
 const deco=Zs?A.slice(n).filter(inV).map(p=>`<circle class="zdo3" cx="${p[0]}" cy="${p[1]}" r="1.6"/>`).join(''):'';
 /* caption spot: below, above, right or left of the star, whichever is farthest from the other stars (static per board) */
 const S0=A.slice(0,n),SP=[[0,28,'middle'],[0,-21,'middle'],[19,5,'start'],[-19,5,'end']],lab=q=>{let best=SP[0],bd=-1;SP.forEach(o=>{const c=[q[0]+o[0]+(o[2]==='start'?18:o[2]==='end'?-18:0),q[1]+o[1]-4];if(c[1]<4||c[1]>H-2||c[0]<14||c[0]>W-14)return;const d=Math.min(...S0.filter(p=>p!==q).map(p=>Math.hypot(p[0]-c[0],p[1]-c[1])),99);if(d>bd+6){bd=d;best=o}});return best};
 const stars=S0.map((q,i)=>`<g class="zst" data-i="${i}" data-x="${q[0]}" data-y="${q[1]}" transform="translate(${q[0]} ${q[1]})" style="${zcol(z,i)}"><circle class="zhit" r="19"/><g class="zb3"><circle class="zr3" r="12"/><circle class="zcore" r="4.6"/><path class="za3" d="M0 -15 L3.6 -3.6 L15 0 L3.6 3.6 L0 15 L-3.6 3.6 L-15 0 L-3.6 -3.6 Z"/><circle class="zk3" r="16"/></g>${(o=>`<text class="zt3" x="${o[0]}" y="${o[1]}" text-anchor="${o[2]}"></text>`)(lab(q))}</g>`).join('');
 return`<svg viewBox="0 0 ${W} ${H}" class="zsvg zv3" preserveAspectRatio="xMidYMid meet">${neb}${lines}${deco}<line class="zgd" x1="0" y1="0" x2="0" y2="0"/>${stars}</svg>`}
const zdV2HTML=z=>`<div class="aries-head tech"><i class="zsym">${(ZSIGN[z.key]&&ZSIGN[z.key][4])||'✦'}</i><span class="zen">${E(String(z.en||'').toUpperCase())}</span><span class="zdot">·</span><b class="zprog"></b><span class="zmul"></span><span class="zew"></span></div>${zdV2SVG(z)}<div class="zdkh"></div>`;
/* star captions: the star to play now = "★1 role", the next two = "2 role", "3 role"; a fork star shows both roles */
function zdV2Lab(el,z){el.querySelectorAll('.zst').forEach(g=>{const i=+g.dataset.i,t=g.querySelector('.zt3');if(!t)return;const d=i-z.i;let s='';
 if(d>=0&&d<3){const f=zFork(z,i),r=zdBs(z,i)?'buf':z.roles[i];const nm=f&&f.length>1?f.map(k=>V2ZN[RCP[k][0]]).join('/'):r?V2ZN[r]:'?';s=(d===0?'★1 ':(d+1)+' ')+TX(nm)}
 if(t.textContent!==s)t.textContent=s})}
/* the ✦ button under the board (mockup .wild-orb-btn "✦ จุดดาวอิสระ C"). Same action as wildBtn(); the pips show how many ✦ are held
   (the mockup button has no count, but ✦ is a resource: 0-2). PC key C (D still works). */
function v2Wild(F){if(!WILD2||!F||!F.zd||S.isTut||echoLocked())return'';const n=F.ew||0,why=wildWhy(F),ok=!why,need=ok&&wildNeed(F),pc=typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches;
 return`<button class="k-cta k-cta--cyan wild-orb-btn ${n?'has':'nil'} ${ok?'ok':''} ${need?'need':''}" data-a="wild" aria-label="${TX('จุดดาวอิสระ')} ${n}/${ECHO_MAX}" title="${E(!n?TX('ปัด PERFECT เพื่อรับ'):ok?TX('แตะ = จุดดาวถัดไป'):why==='dark'?TX('ยิงโซ่ก่อน'):TX('ใช้ได้ตอนตาเรา'))}"><span style="color:var(--k-gold)">✦</span><span>${TX('จุดดาวอิสระ')}</span><span class="wo-p">${Array.from({length:ECHO_MAX},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</span>${pc?'<kbd class="k-kbd">C</kbd>':''}</button>`}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('keydown',e=>{if(e.code!=='KeyC'||e.repeat||!WILD2||typeof S==='undefined'||S.screen!=='fight'||S.busy||(window.QX&&QX.busy()))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))return;wildUse()});
