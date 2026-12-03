// v55 Zodiac overlay (left side of the battle stage), cause→effect beams, and picture-card tutorials.
// The overlay lives on <body> (outside #app) so render() never restarts its glow animations.
const ZSTAR=(r)=>{let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.45:r;d+=(k?'L':'M')+(Math.cos(a)*q).toFixed(2)+' '+(Math.sin(a)*q).toFixed(2)}return d+'Z'};
function zdSVG(z,mini){const sz=i=>z.ck.includes(i)?8.5:6,P=z.pts,bg=mini?'':Array.from({length:14},(_,k)=>{const h=zHash(z.key+k);return`<circle cx="${(h%110)-5}" cy="${((h>>7)%110)-5}" r="${.4+(h%3)*.3}" fill="#cfe3ff" opacity="${.25+(h%5)*.08}"/>`}).join('');
 return`<svg viewBox="-12 -12 124 124" class="zsvg">${bg}${P.slice(1).map((p,j)=>`<line class="zl" data-j="${j}" x1="${P[j][0]}" y1="${P[j][1]}" x2="${p[0]}" y2="${p[1]}"/>`).join('')}
 ${P.map((p,i)=>`<g class="zst ${z.ck.includes(i)?'ck':''}" data-i="${i}" transform="translate(${p[0]} ${p[1]})" style="--zc:${ZROLE_C[z.roles[i]]}"><circle class="zau" r="${sz(i)*1.9}"/><path class="zsp" d="${ZSTAR(sz(i))}"/><text class="znum" x="${sz(i)*.95+1}" y="${sz(i)+5}">${i+1}</text></g>`).join('')}</svg>`}
function zdState(el,z,F){el.querySelectorAll('.zst').forEach(g=>{const i=+g.dataset.i;g.classList.toggle('on',i<z.i);g.classList.toggle('nx',i===z.i&&!F.foe.stun);g.classList.toggle('sv',i<z.base)});
 el.querySelectorAll('.zl').forEach(l=>l.classList.toggle('on',+l.dataset.j<z.i-1))}
function zdUI(){const F=S.f;let el=document.getElementById('zdx');const ok=F&&F.zd&&S.screen==='fight'&&!S.isTut&&F.foe.hp>0;
 if(!ok){if(el)el.remove();return}const sw=document.querySelector('#app .stagewrap');if(!sw)return;
 if(!el){el=document.createElement('div');el.id='zdx';document.body.appendChild(el)}const z=F.zd,r=sw.getBoundingClientRect(),land=r.width>r.height*1.4,
  h=Math.max(110,r.height*(land?.9:.58)),w=Math.min(r.width*(land?.3:.4),h*1.1);
 Object.assign(el.style,{left:Math.round(r.left+r.width*.015)+'px',top:Math.round(r.top+r.height*(land?.04:.15))+'px',width:Math.round(w)+'px',height:Math.round(h)+'px'});
 if(el.dataset.v!==String(z.v)){el.dataset.v=z.v;el.innerHTML=`<div class="zcap">${typeof LANG==='undefined'||LANG==='th'?`<b>${TX('ราศี')}${E(z.th)}</b><small>${z.en}</small>`:`<b>${z.en}</b>`}</div>${zdSVG(z)}<div class="zft"><span class="zprog"></span><span class="zew"></span></div>`;el.dataset.i=''}
 const key=z.i+'|'+(F.ew||0)+'|'+(F.foe.stun?1:0);if(el.dataset.i!==key){el.dataset.i=key;zdState(el,z,F);el.querySelector('.zprog').textContent=`★ ${z.i}/${z.roles.length}`;
  el.querySelector('.zew').innerHTML=echoLocked()?'':`✦ ${Array.from({length:ECHO_MAX},(_,j)=>`<i class="${j<(F.ew||0)?'on':''}"></i>`).join('')}`}}
const zdStarAt=i=>{const g=document.querySelector(`#zdx .zst[data-i="${i}"]`);if(!g)return null;const b=g.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]};
function zdBeam(from,col,big){const sw=document.querySelector('#app .stagewrap');if(!from||!sw)return;const r=sw.getBoundingClientRect(),tx=r.left+r.width*.55,ty=r.top+r.height*.42,dx=tx-from[0],dy=ty-from[1],L=Math.hypot(dx,dy);
 const b=document.createElement('i');b.className='zbeam'+(big?' big':'');Object.assign(b.style,{left:from[0]+'px',top:from[1]+'px',width:L+'px','--zc':col,transform:`rotate(${Math.atan2(dy,dx)}rad)`});document.body.appendChild(b);setTimeout(()=>b.remove(),700)}
function zdRows(){['.hxarm','#app .foeinfo .ehp','.hxbrk'].forEach((q,k)=>setTimeout(()=>{const e=document.querySelector(q);if(e){e.classList.remove('zhit');void e.offsetWidth;e.classList.add('zhit');setTimeout(()=>e.classList.remove('zhit'),700)}},200+k*120))}
function zdFx(F,at,cp){if(window.__auto)return;zdUI();const g=document.querySelector(`#zdx .zst[data-i="${at}"]`);if(g){g.classList.remove('pop');void g.getBBox();g.classList.add('pop')}
 tone(660+at*90,.09,'sine',.07);if(cp){const p=zdStarAt(at);setTimeout(()=>{zdBeam(p,ZROLE_C[F.zd.roles[at]],0);zdRows()},120)}}
function zdNovaFx(F){const el=document.getElementById('zdx');if(!el)return;el.classList.add('nova');F.zd.pts.forEach((_,i)=>setTimeout(()=>zdBeam(zdStarAt(i),'#ffffff',1),i*60));zdRows();setTimeout(()=>el.classList.remove('nova'),1300)}
function zdBreakFx(){const el=document.getElementById('zdx');if(!el)return;el.classList.remove('brk');void el.offsetWidth;el.classList.add('brk');setTimeout(()=>el.classList.remove('brk'),600)}
// hand cards: star-coloured glow (hint tier 2) or a small dot (tier 1) on cards that match the lit star
function zdCard(b,F,id){const m=F&&F.zd&&zdMatch(F,id),lv=hintLv();b.classList.toggle('zon',!!m&&lv>=2);b.classList.toggle('zdot',!!m&&lv===1);if(m)b.style.setProperty('--zc',ZROLE_C[zdWant(F)])}
// ---------- picture-card tutorial pages (no paid art: small live pictures built from the game's own UI pieces) ----------
const zPic=(roles,lit,o)=>{o=o||{};const P=[[12,70],[38,40],[62,62],[86,30],[100,60]].slice(0,roles.length).map(([x,y])=>[x*.9,y]),z={key:'pic',pts:P,roles,ck:o.ck||[roles.length-1],i:lit,base:0};
 return`<div class="tpz ${o.nova?'nova':''}">${zdSVG(z,1).replace('<svg ','<svg data-pic="1" ').replace(/class="zst([^"]*)" data-i="(\d+)"/g,(m,c,i)=>`class="zst${c}${+i<lit?' on':+i===lit&&!o.nova?' nx':''}" data-i="${i}"`).replace(/class="zl" data-j="(\d+)"/g,(m,j)=>`class="zl${+j<lit-1?' on':''}" data-j="${j}"`)}${o.cap||''}</div>`};
const zCard=(role,glow)=>`<span class="tpc ${glow?'g':''}" style="--zc:${ZROLE_C[role]}"><i>${ICO[role]}</i><b>${TX(ROLE[role].n)}</b></span>`;
const zFoe=()=>`<div class="tpf"><div class="hxarm"><span>🛡 ${TX('เกราะแสง')}</span><i class="on"></i><i class="on"></i><i></i></div><div class="tpbar hp"><i style="width:70%"></i><em>HP</em></div><div class="brk hxbrk"><span>BREAK</span>${'<i class="f"></i>'.repeat(4)}${'<i></i>'.repeat(4)}</div></div>`;
const TCARD={
 zd1:[['ต่อดาว = ชนะ',zPic(['atk','def','sup'],1),'ศัตรูทุกตัวมี<b>กลุ่มดาวราศี</b>ทางซ้ายของฉาก<br><b>ดาวที่กะพริบ = การ์ดใบต่อไป</b> ตัวเลขบอกลำดับ'],
  ['สีดาว = บทบาทการ์ด',`<div class="tprow">${zCard('atk',1)}${zCard('def')}${zCard('sup')}</div>`,'<b style="color:#ff4d5e">แดง</b> = โจมตี · <b style="color:#3db9ff">ฟ้า</b> = ป้องกัน · <b style="color:#4fe08f">เขียว</b> = สนับสนุน<br>การ์ดที่ตรงกับดาวจะเรืองสีเดียวกัน'],
  ['ครบทุกดวง = SUPERNOVA',zPic(['atk','def','sup'],3,{nova:1}),'ต่อดาวครบรูป = <b>SUPERNOVA</b> ดาเมจก้อนใหญ่<br>การ์ดที่ไม่ตรงดาวตีเบามาก (เลขเทา "อ่อน")']],
 zdB:[['ช่วงดาวแบบใหม่',zPic(['def','atk','sup'],0),'ลำดับสีเปลี่ยนได้ เช่น <b style="color:#3db9ff">ฟ้า</b> → <b style="color:#ff4d5e">แดง</b> → <b style="color:#4fe08f">เขียว</b><br>ดูดาวที่กะพริบเสมอ ไม่ต้องจำสูตร'],
  ['ปิดทุก 3 ดวง = ท่าพิเศษ',zPic(['atk','def','sup'],3),'ทุก 3 ดวงที่ต่อครบจะปล่อยท่าพิเศษ<br><b>STARFALL</b> ระเบิด · <b>ECHO GUARD</b> โล่ · <b>LUMEN SURGE</b> ⚡']],
 zd5:[['ดาวใหญ่ = จุดเซฟ',zPic(['atk','def','sup','atk','def'],3,{ck:[2,4]}),'กลุ่มดาวยาวขึ้น ดาวดวงใหญ่คือ<b>จุดเซฟ</b><br>ลงผิดดาว = เส้นแตก ย้อนไปดาวใหญ่ล่าสุด และศัตรูบุก +1 ฮิต']],
 parry:[['ปัดดาบ',`<div class="tpq"><i class="r1"></i><i class="r2"></i><b>→</b></div>`,'ลูกศรขึ้นก่อน จำทิศไว้<br>รอ<b>วงแดงหดเข้าวงทอง</b> แล้วปัดตามลูกศร<br>ปัดได้ = ลดดาเมจที่โดน (ไม่ทำดาเมจศัตรู)'],
  ['จังหวะประจำศัตรู',`<div class="tpq b"><i class="r1"></i><i class="r2"></i><b>↻</b></div>`,'ศัตรูแต่ละตัวมี<b>จังหวะเดิมเสมอ</b> เร็ว/ช้า/วงขยายแล้วหด<br>จำไว้ เจอครั้งหน้าจะปัดง่ายขึ้น']],
 ewc:[['✦ Echo',`<div class="tpe">✦ <i class="on"></i><i></i></div>`,'ปัด/หลบ <b>PERFECT</b> หรือยิงสกัดสำเร็จ = ได้ <b>✦ Echo</b> (เก็บได้ 2)<br>ลงการ์ดผิดดาว Echo จะ<b>ต่อดาวแทนให้ 1 ดวง</b>']],
 boss1:[['แผงศัตรู',zFoe(),'บนลงล่าง: <b>เกราะแสง 🛡</b> → <b>HP</b> → <b>BREAK</b>'],
  ['เกราะแสง 🛡',zFoe(),'มีเกราะ = การ์ดตีได้<b>ครึ่งเดียว</b><br>ต่อดาว / ปิดช่วงดาว ทุบเกราะทีละแผ่น · <b>SUPERNOVA ทุบหมด</b>'],
  ['BREAK',zFoe(),'ต่อดาว การ์ดโจมตี ยิงจุดอ่อน = เติม BREAK<br><b>BREAK เต็ม = ศัตรูมึน (FEVER)</b> ตีแรงขึ้น ข้ามรอบบุก']]};
const TLIB=['zd1','zdB','zd5','parry','ewc','boss1'];
function tutCards(pages,o){o=o||{};return new Promise(ok=>{if(!pages||!pages.length)return ok();const pz=S.paused;if(S.screen==='fight')S.paused=true;let i=0;const d=document.createElement('div');d.className='tutpop tcard';
 const draw=()=>{const [t,pic,txt]=pages[i],last=i===pages.length-1;d.innerHTML=`<div class="tch"><b>${TX('สอนเล่น')}</b>${o.lib?'':`<button class="tcskip">${TX('ข้ามทั้งหมด')} ⏭</button>`}<button class="tcx" aria-label="close">✕</button></div>
  <div class="tcpic">${pic||''}</div><div class="tcbar"><button class="tcl" ${i?'':'disabled'}>◀</button><h3>${TX(t)}</h3><button class="tcr" ${last?'disabled':''}>▶</button></div><p>${TX(txt)}</p>
  <div class="tcdots">${pages.map((_,k)=>`<i class="${k===i?'on':''}"></i>`).join('')}</div><button class="btn gold tcok">${last?TX('เข้าใจแล้ว!'):TX('ถัดไป ▶')}</button>`;
  const close=()=>{d.remove();S.paused=pz;SFX.click&&SFX.click();ok()};d.querySelector('.tcx').onclick=close;d.querySelector('.tcl').onclick=()=>{if(i>0){i--;draw()}};d.querySelector('.tcr').onclick=()=>{if(i<pages.length-1){i++;draw()}};
  d.querySelector('.tcok').onclick=()=>{if(last)close();else{i++;draw()}};const sk=d.querySelector('.tcskip');if(sk)sk.onclick=()=>{P.skipTut=1;saveP();close()}};
 draw();document.body.appendChild(d)})}
function tutLib(){const pg=[];TLIB.forEach(k=>TCARD[k].forEach(x=>pg.push(x)));return tutCards(pg,{lib:1})}
