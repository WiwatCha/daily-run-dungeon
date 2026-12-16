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
 else if(!e.pat){dmg=String(e.intent.dmg*HX)+(e.intent.blk?` · ${ICO.def}${e.intent.blk}`:'');nm=TX('ท่าชุดถัดไป')}
 else{const x=curMv(e)||{},hv=heavyNext(F);nm=x.nm?E(x.nm):hv?TX('ท่าหนัก'):'';
  if(x.a)dmg=missDmg(e,x.a*(e.charged?2:1))+(x.h>1?'×'+x.h:'');else if(x.d){dmg=ICO.def+x.d;nm=nm||TX('ตั้งโล่')}else{dmg='×2';nm=nm||TX('ชาร์จ')}
  if(x.ub)nm=TX('ท่าผสม')+' · '+nm}
 return{dmg,nm,sub:it.t.replace(/<[^>]+>/g,''),c:it.c}}
const v2Chip=()=>{const run=S.run,pl=S.camp&&run?PLANETS[run.pi]:null;
 return S.isTut?`<span>${TX('บทเรียน')}</span>`:pl?`<span style="color:${ELEM[pl.el].c}">◆</span><span>${E(String(pl.id).toUpperCase())} · ${E(TX(pl.n))}</span><span class="layer tech">${TX('ชั้น')} ${run.at?run.at[0]+1:0}/${run.G.length}</span>`
  :`<span style="color:#ff6a2a">◆</span><span>${E(ep().t)}</span>${run?`<span class="layer tech">${TX('ห้อง')} ${Math.min(run.room+1,7)}/7</span>`:''}`};
const v2O2=()=>{const run=S.run;if(!(S.camp&&run&&!run.train&&!S.isTut))return'';const m=run.o2max||100,p=Math.min(100,Math.round(Math.max(0,run.o2||0)/m*100)),ov=o2Over(run),t=o2Tier(run),bad=t==='crit'||t==='empty';
 return`<div class="k-glass ${bad?'k-glass--danger':'k-glass--em'} o2-card o2-${t}" role="status" aria-label="O2 ${p}%"><span class="o2-card__ico">🫁</span><div style="flex:1"><div style="display:flex;justify-content:space-between;align-items:baseline"><small class="tech">O₂ OXYGEN</small><span class="o2-card__val tech">${p}%${ov?`<em class="o2ov">+${ov}</em>`:''}</span></div><div class="k-segs ${bad?'k-segs--cr':'k-segs--em'} o2-card__bar">${Array.from({length:10},(_,k)=>`<i class="${k<Math.ceil(p/10)?'on':''}"></i>`).join('')}</div></div></div>`};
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
/* board layout (TUM 11 Dec: 6-9 star boards were squeezed into a 240x130 box, so the rings touched and the shape was lost).
   The board keeps the mockup width (240) and the mockup scale (×3 max) but grows taller for tall signs (up to ZV_HMAX),
   then any two stars still closer than ZV_SEP are pushed apart a little, so every star sits on its own and the sign still reads.
   Cached per constellation (z.v) so zdUI can size the panel before the SVG is built. */
const ZV_W=240,ZV_H0=130,ZV_SEP=48,ZV_HMAX=()=>V2M()?178:typeof innerHeight!=='undefined'&&innerHeight<500?130:206;
function zdV2Lay(z){const hm=ZV_HMAX();if(z.__lay&&z.__lay.v===z.v&&z.__lay.hm===hm)return z.__lay;const W=ZV_W,Zs=typeof ZSIGN!=='undefined'?ZSIGN[z.key]:null,n=z.pts.length,ALL=Zs?Zs[2]:z.pts,
  xs=z.pts.map(p=>p[0]),ys=z.pts.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),xr=Math.max(1,x1-x0),yr=Math.max(1,y1-y0),
  k=Math.min((W-(n>3?44:60))/xr,n>3?4:3),H=Math.round(Math.max(ZV_H0,Math.min(hm,yr*k+58))),ky=Math.min(k,(H-58)/yr),cx=(x0+x1)/2,cy=(y0+y1)/2,
  Q=p=>[W/2+(p[0]-cx)*k,H/2-6+(p[1]-cy)*ky],A=ALL.map(Q);
 /* spread: a few passes that push apart any pair closer than ZV_SEP, inside the board (decor stars move with nothing) */
 for(let it=0;it<40;it++){let mv=0;for(let a=0;a<n;a++)for(let b=a+1;b<n;b++){const dx=A[b][0]-A[a][0],dy=A[b][1]-A[a][1],d=Math.hypot(dx,dy)||.01;if(d>=ZV_SEP)continue;const f=(ZV_SEP-d)/2/d;A[a][0]-=dx*f;A[a][1]-=dy*f;A[b][0]+=dx*f;A[b][1]+=dy*f;mv=1}
  for(let a=0;a<n;a++){A[a][0]=Math.max(20,Math.min(W-20,A[a][0]));A[a][1]=Math.max(22,Math.min(H-24,A[a][1]))}if(!mv)break}
 z.__lay={v:z.v,hm,H,A:A.map(p=>[+p[0].toFixed(1),+p[1].toFixed(1)])};return z.__lay}
function zdV2SVG(z){const W=ZV_W,L=zdV2Lay(z),H=L.H,inV=p=>p[0]>=10&&p[0]<=W-10&&p[1]>=12&&p[1]<=H-8,Zs=typeof ZSIGN!=='undefined'?ZSIGN[z.key]:null,n=z.pts.length,A=L.A,u='zw'+(++zdSeq);
 /* TUM 11 Dec: the star dust is gone. zHash of 'key'+'d'+j only differs in the last digit, so the dots lined up in rows of ten
    and read as stray dashes above the board title */
 const dust='';
 /* the game's nebula: dark violet core fading to fully transparent, a violet and a cyan glow (same colours as the old round board) */
 const neb=`<defs><radialGradient id="${u}b"><stop offset="0" stop-color="#1d1348" stop-opacity=".82"/><stop offset=".55" stop-color="#140c36" stop-opacity=".6"/><stop offset=".82" stop-color="#0e0928" stop-opacity=".22"/><stop offset="1" stop-color="#0a081e" stop-opacity="0"/></radialGradient><radialGradient id="${u}v"><stop offset="0" stop-color="#8a3cff" stop-opacity=".45"/><stop offset="1" stop-color="#8a3cff" stop-opacity="0"/></radialGradient><radialGradient id="${u}a"><stop offset="0" stop-color="#2de0ff" stop-opacity=".28"/><stop offset="1" stop-color="#2de0ff" stop-opacity="0"/></radialGradient></defs>
  <g class="zneb3"><ellipse cx="${W/2}" cy="${H/2}" rx="${W*.6}" ry="${H*.68}" fill="url(#${u}b)"/><ellipse cx="${W*.36}" cy="${H*.42}" rx="${W*.3}" ry="${H*.32}" fill="url(#${u}v)"/><ellipse cx="${W*.66}" cy="${H*.62}" rx="${W*.26}" ry="${H*.28}" fill="url(#${u}a)"/><g class="zdust3">${dust}</g></g>`;
 const lines=Zs?Zs[3].map(([a,b])=>{const P=A[a],B=A[b];return a<n&&b<n?`<line class="zl" data-a="${a}" data-b="${b}" x1="${P[0]}" y1="${P[1]}" x2="${B[0]}" y2="${B[1]}"/>`:!inV(P)||!inV(B)?'':`<line class="zl zdec" x1="${P[0]}" y1="${P[1]}" x2="${B[0]}" y2="${B[1]}"/>`}).join('')
  :A.slice(1,n).map((p,j)=>`<line class="zl" data-j="${j}" x1="${A[j][0]}" y1="${A[j][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('');
 const deco=Zs?A.slice(n).filter(inV).map(p=>`<circle class="zdo3" cx="${p[0]}" cy="${p[1]}" r="1.6"/>`).join(''):'';
 /* caption spot: below, above, right or left of the star, whichever is farthest from the other stars (static per board) */
 const S0=A.slice(0,n),SP=[[0,28,'middle'],[0,-21,'middle'],[19,5,'start'],[-19,5,'end']],lab=q=>{let best=SP[0],bd=-1;SP.forEach(o=>{const c=[q[0]+o[0]+(o[2]==='start'?18:o[2]==='end'?-18:0),q[1]+o[1]-4];if(c[1]<4||c[1]>H-2||c[0]<14||c[0]>W-14)return;const d=Math.min(...S0.filter(p=>p!==q).map(p=>Math.hypot(p[0]-c[0],p[1]-c[1])),99);if(d>bd+6){bd=d;best=o}});return best};
 const stars=S0.map((q,i)=>`<g class="zst" data-i="${i}" data-x="${q[0]}" data-y="${q[1]}" transform="translate(${q[0]} ${q[1]})" style="${zcol(z,i)}"><circle class="zhit" r="19"/><g class="zb3"><circle class="zr3" r="12"/><circle class="zcore" r="4.6"/><path class="za3" d="M0 -15 L3.6 -3.6 L15 0 L3.6 3.6 L0 15 L-3.6 3.6 L-15 0 L-3.6 -3.6 Z"/><circle class="zk3" r="16"/></g>${ZCH3}${(o=>`<text class="zt3" x="${o[0]}" y="${o[1]}" text-anchor="${o[2]}"></text>`)(lab(q))}</g>`).join('');
 return`<svg viewBox="0 0 ${W} ${H}" class="zsvg zv3" style="--zar:${(H/W).toFixed(4)}" preserveAspectRatio="xMidYMid meet">${neb}${lines}${deco}<line class="zgd" x1="0" y1="0" x2="0" y2="0"/><g class="zgx"><circle r="7"/><path d="M-3 -3L3 3M3 -3L-3 3"/></g>${stars}</svg>`}
/* TUM 11 Dec (3C): a chained star wears two steel chains crossed over it + a red padlock (shown only on .dk) */
const ZCH3=(()=>{const ln=(x1,y1,x2,y2,n)=>{let o='';const a=(Math.atan2(y2-y1,x2-x1)*180/Math.PI).toFixed(0);for(let i=0;i<=n;i++){const x=(x1+(x2-x1)*i/n).toFixed(1),y=(y1+(y2-y1)*i/n).toFixed(1),f=i%2===0;o+=`<ellipse cx="${x}" cy="${y}" rx="${f?4.6:3.8}" ry="${f?2.6:1.2}" transform="rotate(${a} ${x} ${y})"/>`}return o};
 return`<g class="zch3" aria-hidden="true"><g class="zch3l">${ln(-17,-17,17,17,6)}${ln(17,-17,-17,17,6)}</g><g class="zch3k" transform="translate(15 13)"><path d="M-4.5 -1.5 V-5 A4.5 4.5 0 0 1 4.5 -5 V-1.5"/><rect x="-6.5" y="-2" width="13" height="10" rx="2"/><circle cx="0" cy="2.4" r="1.6"/></g></g>`})();
/* TUM 12 Dec (mockup B): our shield is one thin chamfered glass pane along the top of the dock. Lit width grows from the
   centre in proportion to the shield; a dashed guide shows the full wall. One static SVG (no looping animation, no filter). */
let v2PaneK='',v2PaneS='';
function v2Pane(f,up){const w=Math.round(1600*Math.max(.12,Math.min(1,f))),k=w+'|'+(up?1:0);if(k!==v2PaneK){v2PaneK=k;
 const x0=800-w/2,x1=800+w/2,c=Math.min(18,w/6),pts=`${x0+c},10 ${x1-c},10 ${x1},28 ${x1},64 ${x0},64 ${x0},28`,edge=`M${x0} 28 L${x0+c} 10 H${x1-c} L${x1} 28`;
 v2PaneS=`<div class="v2dome v2pane ${up?'up':''}" aria-hidden="true"><svg viewBox="0 0 1600 64" preserveAspectRatio="none"><defs><linearGradient id="v2pg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9ff1ff" stop-opacity=".42"/><stop offset=".35" stop-color="#3db9ff" stop-opacity=".16"/><stop offset="1" stop-color="#3db9ff" stop-opacity="0"/></linearGradient><pattern id="v2pp" width="14" height="64" patternUnits="userSpaceOnUse" patternTransform="skewX(-45)"><rect width="1.2" height="64" fill="#bff6ff" opacity=".1"/></pattern></defs>
 <path class="pn-off" d="M0 10 H1600"/><g class="pn-g"><polygon points="${pts}" fill="url(#v2pg)"/><polygon points="${pts}" fill="url(#v2pp)"/><path class="pn-gl" d="${edge}"/><path class="pn-ln" d="${edge}"/></g></svg></div>`}return v2PaneS}
/* the shield takes a hit: a flash + cracks where it landed on the pane, and a chip "🛡 โล่กันได้ −N" (+ red "−M ทะลุ" for what got through).
   Drawn in a short-lived fixed layer over the pane so a HUD re-render can't cut it off; removed after ~1.1s. */
function v2WallHit(a,thru,broke){if(window.__auto||typeof document==='undefined')return;const d=document.querySelector('#app .v2bot .v2dome');if(!d)return;const r=d.getBoundingClientRect();if(r.width<10)return;
 const x=r.left+r.width*(.36+Math.random()*.28),y=r.top+Math.min(r.height*.2,12),el=document.createElement('div');el.className='v2wh'+(broke?' broke':'');el.style.left=x+'px';el.style.top=y+'px';
 el.innerHTML=`<i class="wh-fl"></i><i class="wh-bar"></i><svg class="wh-ck" viewBox="-40 -10 80 40" aria-hidden="true"><path d="M0 0 L-14 14 L-24 18 M0 0 L12 12 L26 15 M0 0 L-3 24"/></svg><span class="wh-chip tech"><span class="wh-ab"><svg viewBox="0 0 26 28" aria-hidden="true"><path d="M13 1 L24 5 Q24 19 13 27 Q2 19 2 5Z"/></svg>${broke?TX('โล่แตก!')+' ':''}${TX('โล่กันได้')} <b>−${a}</b></span>${thru>0?`<span class="wh-th">−${thru} <small>${TX('ทะลุ')}</small></span>`:''}</span>`;
 document.body.appendChild(el);setTimeout(()=>el.remove(),1150)}
const zdV2HTML=z=>`<div class="aries-head tech"><i class="zsym">${(ZSIGN[z.key]&&ZSIGN[z.key][4])||'✦'}</i><span class="zen">${E(String(z.en||'').toUpperCase())}</span><span class="zdot">·</span><b class="zprog"></b><span class="zmul"></span><span class="zew"></span></div>${zdV2SVG(z)}<div class="zdkh"></div>`;
/* star captions: the star to play now = "★1 role", the next two = "2 role", "3 role"; a fork star shows both roles */
function zdV2Lab(el,z){el.querySelectorAll('.zst').forEach(g=>{const i=+g.dataset.i,t=g.querySelector('.zt3');if(!t)return;const d=i-z.i;let s='';if(MULT){if(t.textContent)t.textContent='';return}
 if(d>=0&&d<3){const f=zFork(z,i),r=zdBs(z,i)?'buf':z.roles[i];const nm=f&&f.length>1?f.map(k=>V2ZN[RCP[k][0]]).join('/'):r?V2ZN[r]:'?';s=(d===0?'★1 ':(d+1)+' ')+TX(nm)}
 if(t.textContent!==s)t.textContent=s})}
/* the ✦ button under the board (mockup .wild-orb-btn "✦ จุดดาวอิสระ C"). Same action as wildBtn(); the pips show how many ✦ are held
   (the mockup button has no count, but ✦ is a resource: 0-2). PC key C (D still works). */
function v2Wild(F){if(!WILD2||!F||!F.zd||S.isTut||echoLocked())return'';const n=F.ew||0,why=wildWhy(F),ok=!why,need=ok&&wildNeed(F),pc=typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches;
 /* TUM 11 Dec (4A): "ดาวฟรี ×N" in big type + one plain line saying what a tap does; gold twinkle while it can be used */
 const sub=!n?TX('ปัดป้อง PERFECT เพื่อรับ'):ok?TX('กด = จุดดาวที่กระพริบทันที'):why==='dark'?TX('ยิงโซ่ก่อน'):TX('ใช้ได้ตอนตาเรา');
 return`<button class="k-cta k-cta--cyan wild-orb-btn wf ${n?'has':'nil'} ${ok&&n?'ok':''} ${need?'need':''}" data-a="wild" aria-label="${TX('ดาวฟรี')} ${n}/${ECHO_MAX}" title="${E(sub)}"><span class="wf-i">★</span><span class="wf-t"><span class="wf-n">${TX('ดาวฟรี')} <b>×${n}</b></span><small>${sub}</small></span>${pc?'<kbd class="k-kbd">C</kbd>':''}<i class="wf-s s1"></i><i class="wf-s s2"></i></button>`}
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('keydown',e=>{if(e.code!=='KeyC'||e.repeat||!WILD2||typeof S==='undefined'||S.screen!=='fight'||S.busy||(window.QX&&QX.busy()))return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA)$/.test(a.tagName))return;wildUse()});
/* ===== Part 2: bottom command dock (mockup 01 .bot-dock) =====
   [left: ARK-37 gun + TEAM ULT / TEAM HP (ECG) + ENERGY] [centre: 4 hero cards Q W E R (+ the DOUBLE slot, kept)] [right: end turn early F, NEXT 2, turn clock | room for the sword]
   Live hooks kept: #ammoui (ammoUI), [data-a=sync], #ent + #enb (energy), #phs #phl #phb #pht (turn clock), .hand [data-a=play] + .chg (tickUI). */
const V2RC=['#a4b7d9','#c280ff','#ffd466','#38f2ff','#ff8a3d'],V2RO={atk:'#ff4468',def:'#38c0ff',sup:'#2cf5ac',buf:'#b975ff'};
const V2ECG={normal:'M0 18 L48 18 L56 14 L63 18 L74 18 L80 5 L87 27 L94 13 L101 18 L156 18 L164 14 L171 18 L182 18 L188 5 L195 27 L202 13 L209 18 L260 18',
 mid:'M0 18 L28 18 L34 13 L40 18 L48 18 L53 3 L59 29 L65 11 L71 18 L112 18 L118 13 L124 18 L132 18 L137 3 L143 29 L149 11 L155 18 L196 18 L202 13 L208 18 L216 18 L221 3 L227 29 L233 11 L239 18 L260 18',
 low:'M0 18 L16 18 L21 2 L27 30 L33 10 L38 18 L64 18 L69 2 L75 30 L81 10 L86 18 L112 18 L117 2 L123 30 L129 10 L134 18 L160 18 L165 2 L171 30 L177 10 L182 18 L208 18 L213 2 L219 30 L225 10 L230 18 L260 18'};
const v2HpMode=p=>{const fr=Math.max(0,p.hp)/p.max;return fr<=.25?'low':fr<=.5?'mid':'normal'};
const v2Pc=()=>typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches;
/* card face value, from the same numbers as outChips(): the main effect big, the ตรงดาว (LINK) bonus on the star line */
function v2Val(id){const c=CARDS[id],e=cardVal(id,lvl(id));if(MULT)return mcSideTxt(id);if(c.bf)return TX(c.bt[0]);
 if(e.dmg)return`⚔ ${fmtC(e.dmg*DK)}${e.hits?'×'+e.hits:''}`;if(e.blk)return`🛡 +${e.blk} ${TX('โล่')}`;if(e.heal)return`❤ +${e.heal}`;if(e.buff)return`💪 +${e.buff}`;if(e.weak)return TX('ศัตรูอ่อนแรง');if(e.en)return`⚡ ${TX('เร่งชาร์จ')}`;if(e.draw)return`🃏 ${TX('จั่ว')} ${e.draw}`;return''}
function v2Card(F,p,id,k,tut){const c=CARDS[id],foe=F.foe,adv=foe.el&&c.role==='atk'?EL.adv(c.el,foe.el):'',mod=pmod(p)[id],jam=pjam(p)[id],ch=p.ch[k]||0,full=ch>=1,
  zm=h3Match(F,id),star=foe.stun&&F.con&&!F.con.done&&F.con.ro&&F.con.ro[F.con.i]===c.role,dis=cardDis(p,k,tut);
 const lk=MULT?mcLine(id):c.bf?TX(c.bt[1]):`★ ${TX('ตรงดาว')} ${linkText(c.lk.e)||''}`;
 return`<div class="slot ${zm?'on-star':''}" data-keep><span class="star-crown tech">★ ON STAR</span>${v2Pc()?`<kbd class="k-kbd k-kbd--solid slot__key">${'QWER'[k]||''}</kbd>`:''}
 <button class="k-card v2c r${c.r} ${full?'full':'nen'} ${star?'ready':''} ${tut&&tut.need===id?'tutpick':''} ${S.playing===k?'go':''} ${zm?'zon':''}" data-keep data-a="play" data-i="${k}" style="--rar-color:${V2RC[c.r]||'#c280ff'};--role-color:${V2RO[c.role]||'#ff4468'}" ${dis?'disabled':''} aria-label="${E(c.n)} ${RWROLE[c.role]||''}">
  <span class="k-card__art">${heroArt(id)}</span><span class="k-card__scrim"></span><span class="k-card__cost">${ecost(p,id)}</span><span class="k-card__role">${TX(RWROLE[c.role]||'')}</span><span class="k-card__rar">${RAR[c.r][0]}</span>
  ${adv?`<span class="v2c-tag adv">${TX('ชนะทาง')} ${adv}</span>`:''}${mod?`<span class="v2c-tag gild" title="${E(GILD[mod].n)}">✦ ${GILD[mod].i}</span>`:''}${jam?'<span class="v2c-tag jam">JAM +1</span>':''}
  <span class="k-card__body"><span class="k-card__name">${E(rwName(id))}</span>${v2Val(id)?`<span class="k-card__val">${v2Val(id)}</span>`:''}<span class="k-card__star">${lk}</span></span>
  <span class="chg" style="--ch:${ch.toFixed(3)}"></span></button></div>`}
function v2Bot(F,full){const p=F.p,run=S.run,sy=Math.min(100,run.sync||0),lv=Math.floor(sy/25),hm=v2HpMode(p),pc=v2Pc(),tut=tutStep(),foe=F.foe;
 const seg=Math.max(0,Math.ceil(Math.max(0,p.hp)/p.max*12-1e-6)),ce=MULT?F.ph==='counter'&&isFinite(F.phT)&&(!foe.stun||mcAny(F)):F.ph==='counter'&&!foe.stun&&isFinite(F.phT),st=foe.stun?'fev':F.ph==='assault'?'asl':'ctr';
 const left=`<section class="left-dock"><div class="gun-ult">${v2AmmoPlate(F,pc)}
  <button class="k-glass ult-plate ${full?'full':''}" data-a="sync" ${full&&!S.busy?'':'disabled'}><span class="ult-plate__top tech"><span class="ult-rainbow-txt">✦ TEAM ULT · ${full?'MAX':lv+'/4'}</span>${pc?'<kbd class="k-kbd k-kbd--solid">SPACE</kbd>':''}</span><span class="k-segs ult-segs">${[0,1,2,3].map(j=>`<i class="${sy>=(j+1)*25?'on':''}"></i>`).join('')}</span></button></div>
  <div class="vitals"><div class="k-glass ${hm==='low'?'k-glass--danger':'k-glass--em'} hp-plate hp-${hm} ${p.blk?'hasblk':''}"><div class="vital-top"><span class="vital-lbl tech">${hm==='low'?`⚠ ${TX('HP วิกฤต!')}`:hm==='mid'?`TEAM HP · ${TX('ระวัง')}`:'TEAM HP'}</span>${p.blk?`<em class="v2blk2 tech ${S.wallT&&Date.now()-S.wallT<900?'up':''}" title="${TX('โล่ของทีม: กันดาเมจได้เท่านี้')}"><svg viewBox="0 0 26 28" aria-hidden="true"><path d="M13 1 L24 5 Q24 19 13 27 Q2 19 2 5Z"/></svg><b>${p.blk}</b><small>${TX('โล่')}</small></em>`:''}<span class="vital-val tech">${Math.max(0,p.hp)}<small>/${p.max}</small></span></div>
   <div class="ecg-wrap"><span class="ecg-bpm">${hm==='low'?158:hm==='mid'?112:72} BPM</span><svg class="ecg-svg" viewBox="0 0 260 32" preserveAspectRatio="none"><path class="ecg-base" d="${V2ECG[hm]}"/><path class="ecg-live" d="${V2ECG[hm]}"/></svg></div>
   <div class="k-segs ${hm==='low'?'k-segs--cr':hm==='mid'?'k-segs--gold':'k-segs--em'} hp-segs">${Array.from({length:12},(_,j)=>`<i class="${j<seg?'on':''}"></i>`).join('')}</div></div>
  <div class="k-glass k-glass--gold en-plate"><div class="vital-top"><span class="vital-lbl tech">⚡ ENERGY</span><span class="vital-val tech"><b id="ent">${Math.floor(p.en||0)}</b><small>/${EN_MAX}</small></span></div>
   <div class="en-cells" id="enb">${[0,1,2,3,4].map(j=>{const f=Math.max(0,Math.min(1,(p.en||0)-j));return`<b class="pc${f>=1?' on':f>0?' chg':''}" style="--f:${f.toFixed(3)}"><i></i></b>`}).join('')}</div></div></div></section>`;
 const cards=p.hand.map((id,k)=>v2Card(F,p,id,k,tut)).join(''),dbl=echoSlot(F,p);
 const hand=`<section class="hand v2hand ${inCounter(F)?'':'asl'}" style="--n:${p.hand.length+(dbl?1:0)}">${cards}${dbl?`<div class="slot v2dbl">${dbl}</div>`:''}</section>`;
 const nx=p.draw.slice(-2).reverse();
 const right=`<section class="right-dock"><div class="turn-stack"><button class="k-cta k-cta--cyan end-cta" data-a="endctr" ${ce?'':'disabled'}><span>${MULT?TX('ปล่อยพลัง!'):TX('จบเทิร์นไว')+' (+1⚡)'}</span>${pc?'<kbd class="k-kbd">F</kbd>':''}</button>
  <div class="next-turn"><button class="k-glass next-plate" data-a="nxpeek" aria-label="next"><span class="tech next-plate__h">NEXT 2</span><span class="next-thumbs">${nx.map(id=>`<span class="next-thumb" style="--c:${V2RO[CARDS[id].role]}">${heroArt(id)}</span>`).join('')||'—'}</span></button>
  <div class="k-glass turn-plate st-${st}"><div id="phs" class="phstrip ${st}"><span class="turn-plate__lbl" id="phl">${phLabel(F)}</span><div class="turn-plate__time tech" id="pht"></div><div class="turn-bar"><i id="phb"></i></div></div></div></div></div><div class="sword-box" aria-hidden="true"></div></section>`;
 /* our energy shield: a chamfered glass pane along the top of the dock (v2Pane); it sweeps open from the centre when a shield card lands */
 const dome=p.blk>0?v2Pane(Math.min(1,p.blk/Math.max(10,F.blkMax||p.blk)),S.wallT&&Date.now()-S.wallT<900):'';
 return`<footer class="v2bot hp-${hm}">${dome}${hm==='low'?'<div class="v2vig" aria-hidden="true"></div>':''}${V2M()?`<div class="v2wm">${v2Wild(F)}</div>`:''}${left}${hand}${right}</footer>`}
/* TUM 12 Dec: the plate is drawn filled on every HUD render (it used to start empty and only gunStep() filled it during the
   counter phase, so it vanished whenever the HUD re-rendered in assault/QTE). data-k matches ammoUI()'s key so live updates still work. */
function v2AmmoPlate(F,pc){const mag=gunMag(),oc=(F.oc||0)>0,n=oc?mag:Math.max(0,GUN.ammo|0),gd=Math.min(n,GUN.gold||0);
 return`<div class="k-glass gun-plate ${oc?'oc':n<=0?'empty':n<=2?'low':''}" id="ammoui" data-k="${n+'/'+mag+'/'+gd+(oc?'o':'')}" title="${gunHow()}">${v2Ammo(n,mag,oc)}</div>`}
/* ammo plate (mockup .gun-plate): written by ammoUI() into #ammoui */
const v2Ammo=(n,mag,oc)=>`<img src="art/ark/gun_holo.webp" alt="" draggable="false"><span class="gun-plate__txt"><span class="gun-plate__k tech">ARK-37${v2Pc()?' <kbd class="k-kbd">RMB</kbd>':''}</span><span class="gun-plate__ammo tech">${oc?'∞':n}<small>/${mag}</small></span></span>`;
/* ===== Part 3: COMMANDER callout (mockup .callout): the game's own speaker box #bark (hero barks, No.37, NOVA hints) in the mockup frame.
   PC only (the mockup hides it on phones). Sits on the left, 20px above the bottom dock; red frame while TEAM HP is critical. */
let v2BotTop=null;if(typeof addEventListener==='function')addEventListener('resize',()=>{v2BotTop=null});
function v2Callout(el){const bot=V2()&&document.querySelector('#app .v2bot'),on=!!bot;el.classList.toggle('v2co',on);if(!on){['top','bottom'].forEach(k=>el.style.removeProperty(k));return}
 const apply=t=>{el.style.setProperty('top','auto','important');el.style.setProperty('bottom',Math.round(innerHeight-t+20)+'px','important')};
 if(v2BotTop!=null&&bot===v2Callout._b){apply(v2BotTop);return}
 const go=()=>{if(!bot.isConnected)return;const d=bot.getBoundingClientRect();if(d.height>0){v2BotTop=d.top;v2Callout._b=bot;apply(d.top)}};
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(go);else go()}
