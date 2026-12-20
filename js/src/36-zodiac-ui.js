// v55 Zodiac overlay (left side of the battle stage), cause→effect beams, and picture-card tutorials.
// The overlay lives on <body> (outside #app) so render() never restarts its glow animations.

// v57 (TUM): no round aura (it blurred stars together). The star's own EDGE blinks its colour; a fork star alternates its 2 colours.
// Dark star = grey star wrapped in chains + red rotating crosshair -> "shoot the chains".


// v61 (TUM): Zodiac = cosmic nebula orb. Dark nebula core that fades into the scene (no hard rim), 4-point flare stars in role
// colours (upcoming = dim, lit = full flare, next = 1.2× + pulse ring), energy guide line from the last lit star to the next,
// purple ★ Buff star with a dotted orbit, chained star = black eclipse + chains + red crosshair. No SVG filters (GPU/heat).
const ZFL=(R,r)=>`M0 ${-R}L${r} ${-r}L${R} 0L${r} ${r}L0 ${R}L${-r} ${r}L${-R} 0L${-r} ${-r}Z`.replace(/(\d+\.\d{2})\d+/g,'$1');
// fit the PLAYABLE stars to the orb's dark core: centre their box, scale up to 2× (small shapes get big, readable stars)
const zFit=P=>{const xs=P.map(p=>p[0]),ys=P.map(p=>p[1]),x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys),k=Math.min(2,136/Math.max(x1-x0,y1-y0,1)),cx=(x0+x1)/2,cy=(y0+y1)/2;
 return p=>[+(100+(p[0]-cx)*k).toFixed(1),+(100+(p[1]-cy)*k).toFixed(1)]};
let zdSeq=0;
function zdStar(z,i,q){const s=z.ck.includes(i)?5.6:4.2,f=s.toFixed(1),spk=Array.from({length:8},(_,a)=>{const t=a*Math.PI/4+.3,r=s*(3+(a%3));return`<path transform="translate(${(Math.cos(t)*r).toFixed(1)} ${(Math.sin(t)*r).toFixed(1)}) rotate(${a*45})" d="${ZFL(3.2,.9)}"/>`}).join('');
 return`<g class="zst ${z.ck.includes(i)?'ck':''} ${zdBs(z,i)?'bf':''}" data-i="${i}" data-x="${q[0]}" data-y="${q[1]}" transform="translate(${q[0]} ${q[1]})" style="${zcol(z,i)}"><circle class="zhit" r="${(s*3).toFixed(1)}"/>`
 +`<g class="zsi"><circle class="zglow" r="${(s*2.6).toFixed(1)}"/><circle class="zhalo" r="${(s*3).toFixed(1)}"/><path class="zfl" d="${ZFL(s*3,s*.4)}"/><path class="zfw" d="${ZFL(s*1.8,s*.25)}"/><circle class="zcore" r="${(s*.95).toFixed(1)}"/><circle class="zctr" r="${(s*.45).toFixed(1)}"/>`
 +`<circle class="zckr" r="${(s*2).toFixed(1)}"/><circle class="zorb" r="${(s*2.7).toFixed(1)}"/><g class="zspk">${spk}</g></g>`
 +`<g class="zecl"><circle class="zesm" r="15"/><circle class="zerg" r="11"/><circle class="zedk" r="8.5"/><path class="zecr" d="M-6.5 -3.5A8 8 0 0 1 2 -7.6A9 9 0 0 0 -6.5 -3.5Z"/><path class="zech" d="M-10 -10L10 10M10 -10L-10 10"/></g>`
 +`<g class="zxr"><circle r="15.5"/><path d="M0 -19V-14M0 14V19M-19 0H-14M14 0H19"/></g><text class="znum" x="${(s+3.5).toFixed(1)}" y="${(-s-2).toFixed(1)}">${i+1}</text></g>`}
function zdSVG(z,mini){const zQ=zFit(z.pts),P=z.pts.map(zQ),n=P.length,Zs=!mini&&typeof ZSIGN!=='undefined'?ZSIGN[z.key]:null,ALL=Zs?Zs[2].map(zQ):P,u='zv'+(++zdSeq),
  dust=mini?'':Array.from({length:40},(_,k)=>{let h=Math.imul(zHash(z.key+'d'+k)^0x9e3779b9,0x85ebca6b);h=(h^(h>>>13))>>>0;/* mixed: the raw hash put the dots in rows */x=h%200,y=(h>>8)%200;return Math.hypot(x-100,y-100)>96?'':`<circle cx="${x}" cy="${y}" r="${(.35+(h%3)*.3).toFixed(2)}" opacity="${(.25+(h%5)*.1).toFixed(2)}"/>`}).join(''),
  neb=mini?'':`<g class="zneb"><circle cx="100" cy="100" r="112" fill="url(#${u}b)"/><g class="zblob"><ellipse cx="72" cy="82" rx="66" ry="42" fill="url(#${u}v)" transform="rotate(-25 72 82)"/><ellipse cx="132" cy="126" rx="56" ry="36" fill="url(#${u}a)" transform="rotate(20 132 126)"/></g><g class="zdust">${dust}</g></g><circle class="zrim" cx="100" cy="100" r="98"/><circle class="zrnova" cx="100" cy="100" r="94" stroke="url(#${u}r)"/><circle class="zred" cx="100" cy="100" r="100"/>`,
  defs=mini?'':`<defs><radialGradient id="${u}b"><stop offset="0" stop-color="#1d1348" stop-opacity=".9"/><stop offset=".55" stop-color="#140c36" stop-opacity=".78"/><stop offset=".8" stop-color="#0e0928" stop-opacity=".38"/><stop offset="1" stop-color="#0a081e" stop-opacity="0"/></radialGradient><radialGradient id="${u}v"><stop offset="0" stop-color="#8a3cff" stop-opacity=".45"/><stop offset="1" stop-color="#8a3cff" stop-opacity="0"/></radialGradient><radialGradient id="${u}a"><stop offset="0" stop-color="#2de0ff" stop-opacity=".28"/><stop offset="1" stop-color="#2de0ff" stop-opacity="0"/></radialGradient><linearGradient id="${u}r" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff5c8a"/><stop offset=".25" stop-color="#ffd25c"/><stop offset=".5" stop-color="#5cffb0"/><stop offset=".75" stop-color="#5cc8ff"/><stop offset="1" stop-color="#c45cff"/></linearGradient><radialGradient id="${u}n"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ffe9a8" stop-opacity=".9"/><stop offset="1" stop-color="#ffb84d" stop-opacity="0"/></radialGradient></defs>`,
  lines=Zs?Zs[3].map(([a,b])=>{const A=ALL[a],B=ALL[b];return a<n&&b<n?`<line class="zl" data-a="${a}" data-b="${b}" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`:(Math.hypot(A[0]-100,A[1]-100)>104||Math.hypot(B[0]-100,B[1]-100)>104?'':`<line class="zl zdec" x1="${A[0]}" y1="${A[1]}" x2="${B[0]}" y2="${B[1]}"/>`)}).join('')
   :P.slice(1).map((p,j)=>`<line class="zl" data-j="${j}" x1="${P[j][0]}" y1="${P[j][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join(''),
  deco=Zs?ALL.slice(n).filter(p=>Math.hypot(p[0]-100,p[1]-100)<104).map(p=>`<circle class="zdo" cx="${p[0]}" cy="${p[1]}" r="1.6"/>`).join(''):'',
  burst=mini?'':`<g class="zburst"><circle cx="100" cy="100" r="30" fill="url(#${u}n)"/><path transform="translate(100 100)" d="${ZFL(40,3)}"/></g>`;
 return`<svg viewBox="-6 -6 212 212" class="zsvg zv2">${defs}${neb}${lines}${deco}<line class="zgd" x1="0" y1="0" x2="0" y2="0"/>${P.map((q,i)=>zdStar(z,i,q)).join('')}${burst}</svg>`}
// star colour: its role; a fork star shows both colours; a star whose recipe is not picked yet is pale
const zFork=(z,i)=>z.segs&&i%3===0&&i>=z.i&&!z.segs[Math.floor(i/3)].k?z.segs[Math.floor(i/3)].o:null;

function zcol(z,i){if(zdBs(z,i))return`--zc:${ZROLE_C.buf}`;const f=zFork(z,i);if(f)return`--zc:${ZROLE_C[RCP[f[0]][0]]};--zc2:${ZROLE_C[RCP[f[1]||f[0]][0]]}`;return`--zc:${z.roles[i]?ZROLE_C[z.roles[i]]:'#cfd8ee'}`}


/* v88 perf: the board is placed over its slot at the top of the next frame, not right after render() rebuilt the HUD (reading the slot's
   rect there forced a second full layout per repaint, ~10 ms each in the star-burst profile). Same frame on screen: rAF runs before paint. */



// v66 (TUM): a chained star must be impossible to miss: blinking red rings + a "shoot" badge on the star (tap = shoot)









// hand cards: star-coloured glow (hint tier 2) or a small dot (tier 1) on cards that match the lit star

// ---------- picture-card tutorial pages (no paid art: small live pictures built from the game's own UI pieces) ----------
const zPic=(roles,lit,o)=>{o=o||{};const P=[[12,70],[38,40],[62,62],[86,30],[100,60]].slice(0,roles.length).map(([x,y])=>[x*.9,y]),z={key:'pic',pts:P,roles:o.fork?roles.map(()=>null):roles,ck:o.ck||[roles.length-1],i:lit,base:0,segs:o.fork?[{k:null,o:o.fork}]:null,bs:o.bs||null};
 return`<div class="tpz ${o.nova?'nova':''}">${zdSVG(z,1).replace('<svg ','<svg data-pic="1" ').replace(/class="zst([^"]*)" data-i="(\d+)"/g,(m,c,i)=>`class="zst${c}${+i<lit?' on':+i===lit&&!o.nova&&!o.dark?' nx':''}${o.fork&&+i===0?' fk':''}${o.fork&&+i>0?' uk':''}${o.dark&&+i===lit?' dk':''}" data-i="${i}"`).replace(/class="zl" data-j="(\d+)"/g,(m,j)=>`class="zl${+j<lit-1?' on':''}" data-j="${j}"`)}${o.cap||''}</div>`};
const zCard=(role,glow)=>`<span class="tpc ${glow?'g':''}" style="--zc:${ZROLE_C[role]}"><i>${ICO[role]}</i><b>${TX(ROLE[role].n)}</b></span>`;
const zFoe=()=>`<div class="tpf"><div class="hxarm"><span>🛡 ${TX('เกราะ')}</span><i class="on"></i><i class="on"></i><i></i></div><div class="tpbar hp"><i style="width:70%"></i><em>HP</em></div><div class="brk hxbrk"><span>${TX('มึน')}</span>${'<i class="f"></i>'.repeat(4)}${'<i></i>'.repeat(4)}</div></div>`;
const TCARD={
 o2:[['🫧 ออกซิเจน = ระยะทาง',`<div class="tpo2"><div class="o2t"><i style="width:100%"></i><b>100</b></div><div class="o2s"><span>👣</span><b>-${O2STEP}</b><span>👣</span><b>-${O2STEP}</b><span>⬢</span></div></div>`,`ทุกก้าวบนแผนที่ใช้ <b>O₂ ${O2STEP}</b><br>10 ชั้น = <b>${O2STEP*10}</b> แต่ถังมีแค่ 100 → <b>ต้องเติมระหว่างทาง</b>`],
  ['หมดถัง = เสีย HP',`<div class="tpo2 bad"><div class="o2t"><i style="width:4%"></i><b>0</b></div><div class="o2h">❤ <b>-${O2HURT}</b> / ${TX('ก้าว')}</div></div>`,`O₂ ไม่พอ ก้าวนั้นจะ<b>เสีย HP ${O2HURT}</b> แทน<br>แถบ O₂ เปลี่ยนสี <b>เหลือง → ส้ม → แดง</b> ขอบจอจะเตือน`],
  ['เติม O₂',`<div class="tpo2"><div class="o2g"><span>⏱<b>+20</b><small>${TX('ประตูเวลา')}</small></span><span>✚<b>+15</b><small>${TX('จุดพัก')}</small></span><span>⚡<b>+</b><small>${TX('ชนะเร็ว')}</small></span><span>✉<b>?</b><small>${TX('เหตุการณ์')}</small></span></div></div>`,`ผ่าน<b>ประตูเวลา</b>ทัน +20 · <b>จุดพัก</b> +15 · <b>ชนะเร็ว</b> ทุก 6 วิที่เหลือ +1<br>ดูแถบ <b>"ถึงบอสใช้ O₂"</b> ใต้หัวจอ ถ้าแดง = เลือกทางที่มี 🫧`]],
 zd1:[['ต่อดาว = ชนะ',zPic(['atk','def','sup'],1),'ศัตรูทุกตัวมี<b>กลุ่มดาว</b>ทางซ้ายของฉาก<br><b>ดาวที่กะพริบ = การ์ดใบต่อไป</b> ตัวเลขบอกลำดับ'],
  ['สีดาว = บทบาทการ์ด',`<div class="tprow">${zCard('atk',1)}${zCard('def')}${zCard('sup')}</div>`,'<b style="color:#ff4d5e">แดง</b> = โจมตี · <b style="color:#3db9ff">ฟ้า</b> = ป้องกัน · <b style="color:#4fe08f">เขียว</b> = สนับสนุน<br>การ์ดที่ตรงกับดาวจะเรืองสีเดียวกัน'],
  ['ครบทุกดวง = ดาวระเบิด!',zPic(['atk','def','sup'],3,{nova:1}),'ต่อดาวครบรูป = <b>ดาวระเบิด!</b> ดาเมจก้อนใหญ่<br>ลงผิดดาว = เส้นแตก ย้อนไปดาวแรกของช่วง']],
 zds:[['ดาว 1 ดวง = 1 สี',zPic(['def','atk','sup'],0),'ดาวทุกดวง<b>มีสีเดียว</b> เห็นครบตั้งแต่ต้น<br>ดูดาวที่กะพริบ แล้วลงการ์ดสีนั้น · มือไม่มีสีที่ต้องการ? <b>ทิ้งการ์ด</b>หรือใช้ <b>✦ ดาวแทน</b>'],
  ['Mult ×',zPic(['atk','def','sup'],2,{cap:'<b class="tpm">×1.65</b>'}),'ทุกใบที่ตรงดาวเพิ่ม <b>Mult</b> ตามความหายาก<br>N +0.15 · SR +0.25 · SSR +0.4 · UR +0.6 · <b>ใบปิดช่วงได้ ×2</b><br>ปิดช่วง = ท่าพิเศษ × Mult → <b>เก็บใบแรงไว้ปิดท้าย</b>']],
 zbf:[['ดาวเสริมพลัง ★',zPic(['atk','buf','sup'],1,{bs:[1]}),'ดาวเสริมพลัง ★ <b>ลงการ์ดใบไหนก็ต่อได้</b><br>ถ้าลง<b>การ์ดเสริม ★</b> ตรงดาวนี้ = <b>พลังเต็ม</b>'],
  ['การ์ดเสริม ★',`<div class="tprow">${zCard('buf',1)}</div>`,'การ์ดเสริม ★ ไม่ใช่ลูกเรือ ได้ 1 ใบตอนเริ่มรัน และจากรางวัล<br>ลงที่อื่น = เอฟเฟกต์ปกติ และ<b>ไม่ทำให้ดาวแตก</b> · <b>เก็บไว้รอดาวเสริมพลัง</b> ได้พลังแรงกว่ามาก<br>⚔ โอเวอร์ไดรฟ์ ทีมตีแรง · × แอมป์คอมโบ Mult · ◎ เลนส์คริ']],
 zd5:[['ดาวใหญ่ = จุดเซฟ',zPic(['atk','def','sup','sup','atk'],3,{ck:[2]}),'กลุ่มดาวมีหลายช่วง ดาวใหญ่คือ<b>จุดเซฟ</b><br>ลงผิดดาว = ย้อนไปดาวแรกของช่วงนั้น Mult หาย และศัตรูบุก +1 ฮิต']],
 fever:[['⭐ ศัตรูมึน!',zFoe(),'⭐ <b>เกจมึน</b>เต็ม = <b>ศัตรูมึน 4 วิ</b><br>รับดาเมจ ×1.5 ใช้การ์ดแรงตอนนี้!'],
  ['ปัดหลบ',`<div class="tpq"><i class="r1"></i><i class="r2"></i><b style="color:#3bd67a">→</b></div>`,'<b style="color:#3bd67a">ลูกศรสีเขียว</b> = บล็อกไม่ได้!<br>รอวงแดงเข้าวงทอง แล้ว<b>ปัดหลบ</b>'],
  ['ท่าหนัก',`<div class="tpi">⚔</div>`,'<b>ท่าหนัก</b> (จอแดง): ฟันตามเส้นสีทองให้ครบทุกเส้น'],
  ['ท่าพิเศษบอส',zPic(['atk','def','sup'],0),'<b>ท่าพิเศษบอส</b>: ลากผ่านดาว 1→2→3 ตามรูป ก่อนวงทองหมด']],
 dark:[['ดาวโดนล็อก ⛓',zPic(['atk','def','sup'],1,{dark:1}),'ปัดป้องดาบ <b>MISS</b> = ศัตรู<b>ล็อก</b>ดาวถัดไป (ดาวเป็นสีเทา มีเป้าแดงหมุนรอบ)<br><b>ใช้ปืน: แตะดาวที่โดนล็อกเพื่อยิงปลดล็อก</b> (1 นัด) แล้วต่อดาวต่อ']],
 parry:[['ปัดป้องดาบ',`<div class="tpq"><i class="r1"></i><i class="r2"></i><b>→</b></div>`,'ลูกศรขึ้นก่อน จำทิศไว้<br>รอ<b>วงแดงหดเข้าวงทอง</b> แล้วปัดป้องตามลูกศร<br>ปัดป้องได้ = ลดดาเมจที่โดน (ไม่ทำดาเมจศัตรู)'],
  ['จังหวะประจำศัตรู',`<div class="tpq b"><i class="r1"></i><i class="r2"></i><b>↻</b></div>`,'ศัตรูแต่ละตัวมี<b>จังหวะเดิมเสมอ</b> เร็ว/ช้า/วงขยายแล้วหด<br>จำไว้ เจอครั้งหน้าจะปัดป้องง่ายขึ้น']],
 ewc:[['✦ ดาวแทน',`<div class="tpe">✦ <i class="on"></i><i></i></div>`,'ปัดป้อง/หลบ <b>PERFECT</b> หรือยิงสกัดสำเร็จ = ได้ <b>✦ ดาวแทน</b> (เก็บได้ 2)<br>ลงการ์ดผิดดาว ดาวแทนจะ<b>ต่อดาวให้ 1 ดวง</b>']],
 boss1:[['แผงศัตรู',zFoe(),'บนลงล่าง: <b>เกราะ 🛡</b> → <b>HP</b> → <b>เกจมึน</b>'],
  ['เกราะ 🛡',zFoe(),'มีเกราะ = การ์ดตีได้<b>ครึ่งเดียว</b><br>ต่อดาว / ปิดช่วงดาว ทุบเกราะทีละแผ่น · <b>ดาวระเบิดทุบหมด</b>'],
  ['เกจมึน',zFoe(),'ต่อดาว การ์ดโจมตี ยิงจุดอ่อน = เติมเกจมึน<br><b>เกจเต็ม = ศัตรูมึน!</b> ตีแรงขึ้น ข้ามตาศัตรู']]};
const TLIB=['o2','zd1','zds','zbf','zd5','parry','dark','ewc','boss1','fever'];
// v56: one tutorial card at a time; the fight is frozen (clock, enemy, QTE start, gun) while any card is open
const TUTQ={n:0,pz:false,w:[]};const tutBusy=()=>TUTQ.n>0;
const tutIdle=()=>TUTQ.n>0?new Promise(r=>TUTQ.w.push(r)):Promise.resolve();
const tutSafe=()=>true;
function tutOpen(){if(TUTQ.n++===0){TUTQ.pz=!!S.paused;try{MUS.muffle&&MUS.muffle(true)}catch(e){}}}
function tutClose(){if(--TUTQ.n>0)return;TUTQ.n=0;if(!S.paused)try{MUS.muffle&&MUS.muffle(false)}catch(e){}const w=TUTQ.w;TUTQ.w=[];w.forEach(r=>r());if(S.screen==='fight')try{render()}catch(e){}}
function tutCards(pages,o){o=o||{};return new Promise(ok=>{if(!pages||!pages.length)return ok();
 const go=()=>{if(TUTQ.n>0)return tutIdle().then(go);if(!o.lib&&!tutSafe())return setTimeout(go,250);tutOpen();let i=0;const d=document.createElement('div');d.className='tutpop tcard';
 const draw=()=>{const [t,pic,txt]=pages[i],last=i===pages.length-1;d.innerHTML=`<div class="tch"><b>${TX('สอนเล่น')}</b>${o.lib?'':`<button class="tcskip">${TX('ข้ามบทนี้')} ⏭</button>`}<button class="tcx" aria-label="close">✕</button></div>
  <div class="tcpic">${pic||''}</div><div class="tcbar"><button class="tcl" ${i?'':'disabled'}>◀</button><h3>${TX(t)}</h3><button class="tcr" ${last?'disabled':''}>▶</button></div><p>${TX(txt)}</p>
  <div class="tcdots">${pages.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><button class="btn gold tcok">${last?TX('เข้าใจแล้ว!'):TX('ถัดไป ▶')}</button>`;
  const close=()=>{d.remove();tutClose();SFX.click&&SFX.click();ok()};d.querySelector('.tcx').onclick=close;d.querySelector('.tcl').onclick=()=>{if(i>0){i--;draw()}};d.querySelector('.tcr').onclick=()=>{if(i<pages.length-1){i++;draw()}};
  d.querySelector('.tcok').onclick=()=>{if(last)close();else{i++;draw()}};const sk=d.querySelector('.tcskip');if(sk)sk.onclick=close};// v63: skip = this lesson only (it stays in 📖 with a red dot), not every future lesson
 draw();document.body.appendChild(d)};go()})}
const tutNew=()=>TLIB.filter(k=>P.tips&&P.tips['n_'+k]&&!(P.libSeen||{})[k]).length;
function tutLib(){P.libSeen=P.libSeen||{};TLIB.forEach(k=>{if(P.tips&&P.tips['n_'+k])P.libSeen[k]=1});saveP();try{document.querySelectorAll('.tlnew').forEach(n=>n.remove())}catch(e){}const pg=[];TLIB.forEach(k=>TCARD[k].forEach(x=>pg.push(x)));return tutCards(pg,{lib:1})}
