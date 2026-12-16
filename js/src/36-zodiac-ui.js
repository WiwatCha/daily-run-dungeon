// v55 Zodiac overlay (left side of the battle stage), cause→effect beams, and picture-card tutorials.
// The overlay lives on <body> (outside #app) so render() never restarts its glow animations.
const ZSTAR=(r)=>{let d='';for(let k=0;k<10;k++){const a=-Math.PI/2+k*Math.PI/5,q=k%2?r*.45:r;d+=(k?'L':'M')+(Math.cos(a)*q).toFixed(2)+' '+(Math.sin(a)*q).toFixed(2)}return d+'Z'};
// v57 (TUM): no round aura (it blurred stars together). The star's own EDGE blinks its colour; a fork star alternates its 2 colours.
// Dark star = grey star wrapped in chains + red rotating crosshair -> "shoot the chains".
const ZCHAIN=r=>{const L=r*.95,n=4;let s='';[[1,1],[1,-1]].forEach(([a,b])=>{for(let k=0;k<n;k++){const f=(k+.5)/n*2-1,x=(f*L*a).toFixed(2),y=(f*L*b).toFixed(2),rot=(a*b>0?45:-45),thin=k%2;s+=`<ellipse class="${thin?'lk2':'lk1'}" cx="${x}" cy="${y}" rx="${(L/n*1.15).toFixed(2)}" ry="${(L/n*(thin?.22:.62)).toFixed(2)}" transform="rotate(${rot} ${x} ${y})"/>`}});return s};
const ZXH=r=>{const R=r*2.25;return`<circle r="${R.toFixed(2)}"/><path d="M0 ${(-R-2.5).toFixed(2)}V${(-R+2.5).toFixed(2)}M0 ${(R-2.5).toFixed(2)}V${(R+2.5).toFixed(2)}M${(-R-2.5).toFixed(2)} 0H${(-R+2.5).toFixed(2)}M${(R-2.5).toFixed(2)} 0H${(R+2.5).toFixed(2)}"/>`};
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
const zfk=(z,i)=>{const f=zFork(z,i);return!!(f&&f.length>1)};
function zcol(z,i){if(zdBs(z,i))return`--zc:${ZROLE_C.buf}`;const f=zFork(z,i);if(f)return`--zc:${ZROLE_C[RCP[f[0]][0]]};--zc2:${ZROLE_C[RCP[f[1]||f[0]][0]]}`;return`--zc:${z.roles[i]?ZROLE_C[z.roles[i]]:'#cfd8ee'}`}
function zdState(el,z,F){el.querySelectorAll('.zst').forEach(g=>{const i=+g.dataset.i,f=zFork(z,i);g.setAttribute('style',zcol(z,i));const fk=!!(f&&f.length>1);g.classList.toggle('fk',fk);g.classList.toggle('bf',zdBs(z,i));g.classList.toggle('uk',!f&&!z.roles[i]);g.classList.toggle('on',i<z.i);g.classList.toggle('nx',i===z.i&&!F.foe.stun&&!(z.dark>0));g.classList.toggle('dk',i===z.i&&z.dark>0);g.classList.toggle('sv',i<z.base)});
 el.querySelectorAll('.zl:not(.zdec)').forEach(l=>l.classList.toggle('on',l.dataset.a!=null?Math.max(+l.dataset.a,+l.dataset.b)<z.i:+l.dataset.j<z.i-1));
 const gd=el.querySelector('.zgd'),ga=el.querySelector(`.zst[data-i="${z.i-1}"]`),gb=el.querySelector(`.zst[data-i="${z.i}"]`),gon=!!(!MULT&&gd&&ga&&gb&&z.i%3!==0/* TUM 12 Dec (fb 3): no guide jumping from a finished recipe to the next one; it only links stars of the same recipe */&&!(z.dark>0)&&!F.foe.stun);
 if(gd){gd.classList.toggle('on',gon);if(gon){gd.setAttribute('x1',ga.dataset.x);gd.setAttribute('y1',ga.dataset.y);gd.setAttribute('x2',gb.dataset.x);gd.setAttribute('y2',gb.dataset.y)}}
 /* TUM 11 Dec (3C): a chained star cuts the combo line: the link into it (or out of it, on the first star) turns red with a ✕ */
 const gx=el.querySelector('.zgx'),kb=z.dark>0&&!F.foe.stun&&gb&&(ga||el.querySelector(`.zst[data-i="${z.i+1}"]`));
 if(gd)gd.classList.toggle('blk',!!kb);if(gx)gx.classList.toggle('on',!!kb);
 if(kb){const o=ga||el.querySelector(`.zst[data-i="${z.i+1}"]`);gd.classList.add('on');gd.setAttribute('x1',o.dataset.x);gd.setAttribute('y1',o.dataset.y);gd.setAttribute('x2',gb.dataset.x);gd.setAttribute('y2',gb.dataset.y);if(gx)gx.setAttribute('transform',`translate(${((+o.dataset.x + +gb.dataset.x)/2).toFixed(1)} ${((+o.dataset.y + +gb.dataset.y)/2).toFixed(1)})`)}}
function zdUI(){const F=S.f;let el=document.getElementById('zdx');const ok=F&&F.zd&&S.screen==='fight'&&!S.isTut&&F.foe.hp>0;
 if(!ok){if(el)el.remove();zdPing(null);if(typeof wildAim==='function')wildAim();return}const sw=document.querySelector('#app .stagewrap');if(!sw)return;
 if(!el){el=document.createElement('div');el.id='zdx';document.body.appendChild(el);el.addEventListener('pointerdown',e=>{if(e.target.closest&&e.target.closest('.zst.dk')){e.preventDefault();zdShoot()}})}{const am=document.getElementById('ammoui');if(am)am.classList.toggle('zdcall',F.zd.dark>0)}const z=F.zd,zar=v2On()?zdV2Lay(z).H/ZV_W:0;if(zar&&document.body.__zar!==zar){document.body.__zar=zar;document.body.style.setProperty('--zar',zar.toFixed(4))}
 /* TUM 11 Dec: a 6-9 star board gets a wider panel (×1.3) so the sign reads; the 3-star learning board keeps the mockup size */{const wk=z.pts.length>3?'1.3':'1';if(document.body.__zwk!==wk){document.body.__zwk=wk;document.body.style.setProperty('--zwk',wk)}}el.classList.add('zv');{const v=v2On();if(el.classList.contains('v2z')!==v){el.classList.toggle('v2z',v);el.dataset.v=''}}
 const needPlace=!el._p||el.dataset.v!==String(z.v);
 if(el.dataset.v!==String(z.v)){el.dataset.v=z.v;el.innerHTML=v2On()?zdV2HTML(z):`${zdSVG(z)}<div class="zplate"><div class="zcap"><i class="zsym">${(ZSIGN[z.key]&&ZSIGN[z.key][4])||'✦'}</i><span>${typeof LANG==='undefined'||LANG==='th'?`<b>${TX('ราศี')}${E(z.th)}</b><small>${z.en}</small>`:`<b>${z.en}</b>`}</span></div><div class="zft"><span class="zprog"></span><span class="zmul"></span><span class="zew"></span></div></div><div class="zdkh"></div>`;el.dataset.i=''}
 if(needPlace)zdPlaceQ();
 const key=[z.i,F.ew||0,F.foe.stun?1:0,z.dark||0,z.mult,z.roles.join()].join('|');if(el.dataset.i!==key){el.dataset.i=key;zdState(el,z,F);if(v2On())zdV2Lab(el,z);el.querySelector('.zprog').textContent=`★ ${z.i}/${z.roles.length}`;
  el.querySelector('.zmul').textContent=z.mult>1?`×${z.mult.toFixed(2)}`:'';el.classList.toggle('dark',z.dark>0);el.querySelector('.zdkh').textContent=z.dark>0?`⛓${z.dark>1?'×'+z.dark+' ':' '}${TX('ยิงโซ่!')}`:'';
  el.querySelector('.zew').innerHTML=MULT||echoLocked()||WILD2?'':`✦ ${Array.from({length:ECHO_MAX},(_,j)=>`<i class="${j<(F.ew||0)?'on':''}"></i>`).join('')}`}
 if(typeof wildAim==='function')wildAim()}
/* v88 perf: the board is placed over its slot at the top of the next frame, not right after render() rebuilt the HUD (reading the slot's
   rect there forced a second full layout per repaint, ~10 ms each in the star-burst profile). Same frame on screen: rAF runs before paint. */
function zdPlaceQ(){if(typeof requestAnimationFrame!=='function'||window.__auto){zdPlace();return}if(zdPlaceQ.q)return;zdPlaceQ.q=1;requestAnimationFrame(()=>{zdPlaceQ.q=0;try{zdPlace()}catch(e){}})}
function zdPlace(){const F=S.f,el=document.getElementById('zdx'),sw=document.querySelector('#app .stagewrap');if(!el||!F||!F.zd||!sw)return;const z=F.zd,zar=v2On()?zdV2Lay(z).H/ZV_W:0;
 const slot=document.querySelector('#app .zdslot'),sr=slot&&slot.offsetWidth?slot.getBoundingClientRect():null;const pc=!!sr;if(el._pc!==pc){el._pc=pc;el.classList.toggle('pc',pc)}
 let l,t,w,h;
 if(sr){l=Math.round(sr.left);t=Math.round(sr.top);w=Math.round(sr.width);h=Math.round(sr.height)}
 else{const r=sw.getBoundingClientRect(),land=r.width>r.height*1.4,
  w0=Math.min(r.width*(land?.36:.5),285,(r.height*(land?.98:.66)-36)/.86);
  w=Math.round(v2On()?Math.min(r.width*(z.pts.length>3?.74:.62),z.pts.length>3?310:270):Math.max(96,w0));h=Math.round(v2On()?w*zar+30:w*.86+40);l=Math.round(r.left-4);t=Math.round(r.top+2)}
 const pk=`${l}|${t}|${w}|${h}`;if(el._p!==pk){el._p=pk;el.style.left=l+'px';el.style.top=t+'px';el.style.width=w+'px';el.style.height=h+'px'}
 zdPing(z)}
if(typeof addEventListener==='function')addEventListener('resize',()=>{const el=document.getElementById('zdx');if(el){el._p='';zdPlaceQ()}});
// v66 (TUM): a chained star must be impossible to miss: blinking red rings + a "shoot" badge on the star (tap = shoot)
function zdPing(z){let pg=document.getElementById('zdkp');const on=!!(z&&z.dark>0&&!(S.f&&S.f.foe.stun)&&S.screen==='fight');
 if(!on){if(pg)pg.remove();return}
 if(pg){zdPingAt(pg,z);return}pg=document.createElement('div');pg.id='zdkp';pg.innerHTML=`<i class="r1"></i><i class="r2"></i><b>🔒 ${TX('ดาวล็อก')} · ${typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches?TX('คลิกยิงปลด'):TX('แตะยิงปลด')}</b>`;pg.addEventListener('pointerdown',e=>{e.preventDefault();zdShoot()});document.body.appendChild(pg);
 /* v88 perf: the board only moves on a repaint/resize, so the ping is placed by zdUI and re-checked 4×/s (was a layout read every frame) */
 const loop=()=>{if(!pg.isConnected)return;const F=S.f,zz=F&&F.zd;if(!zz||!(zz.dark>0)||F.foe.stun||S.screen!=='fight'||!document.getElementById('zdx')){pg.remove();return}
  zdPingAt(pg,zz);setTimeout(loop,250)};loop()}
function zdPingAt(pg,z){const g=document.querySelector(`#zdx .zst[data-i="${z.i}"] .zhit`)||document.querySelector(`#zdx .zst[data-i="${z.i}"]`),b=g&&g.getBoundingClientRect(),at=b&&b.width?[b.left+b.width/2,b.top+b.height/2]:null;if(!at){pg.style.display='none';return}
 const x=Math.round(at[0])+'px',y=Math.round(at[1])+'px';if(pg.style.left!==x)pg.style.left=x;if(pg.style.top!==y)pg.style.top=y;pg.style.display='';
 /* TUM 11 Dec: the "แตะยิงโซ่!" tag sat on the board title when the chained star is on the top row: it goes under the star then */const zr=document.getElementById('zdx'),R=zr&&zr.getBoundingClientRect();pg.classList.toggle('lo',!!(R&&at[1]-R.top<70));/* TUM 11 Dec: the tag was cut off by the screen edge when the chained star sits at the side */pg.classList.toggle('el',at[0]<120);pg.classList.toggle('er',at[0]>innerWidth-120)}
const zdStarAt=i=>{const g=document.querySelector(`#zdx .zst[data-i="${i}"] .zcore`)||document.querySelector(`#zdx .zst[data-i="${i}"]`);if(!g)return null;const b=g.getBoundingClientRect();return[b.left+b.width/2,b.top+b.height/2]};
function zdBeam(from,col,big,r0){const sw=document.querySelector('#app .stagewrap');if(!from||!sw)return;const r=r0||sw.getBoundingClientRect(),tx=r.left+r.width*.55,ty=r.top+r.height*.42,dx=tx-from[0],dy=ty-from[1],L=Math.hypot(dx,dy);
 const b=document.createElement('i');b.className='zbeam'+(big?' big':'');Object.assign(b.style,{left:from[0]+'px',top:from[1]+'px',width:L+'px','--zc':col,transform:`rotate(${Math.atan2(dy,dx)}rad)`});document.body.appendChild(b);setTimeout(()=>b.remove(),700)}
function zdRows(){['.hxarm','#app .foeinfo .ehp,#app .foe-segs','.hxbrk,.v2brk'].forEach((q,k)=>setTimeout(()=>{const e=document.querySelector(q);if(e){reAnim(e,'zhit');setTimeout(()=>e.classList.remove('zhit'),760)}},200+k*120))}
function zdFx(F,at,cp){if(window.__auto)return;zdUI();const g=document.querySelector(`#zdx .zst[data-i="${at}"]`);if(g)reAnim(g,'pop');
 tone(660+at*90,.09,'sine',.07);if(cp){const p=zdStarAt(at);setTimeout(()=>{zdBeam(p,ZROLE_C[F.zd.roles[at]],0);zdRows()},120)}}
function zdChainBreak(i){const p=zdStarAt(i);
 // v58 (TUM): Gun SHOT Chain Break sample, synth chime only as fallback
 try{if(!smp('chainbrk',.9)){noise(.09,.16);[2600,3300,2100,3900].forEach((f,k)=>tone(f,.07,'square',.035,f*.7,.03+k*.045));tone(420,.16,'triangle',.06,180,.02)}}catch(e){}
 if(!p)return;for(let k=0;k<12;k++){const s=document.createElement('i'),a=k/12*Math.PI*2+Math.random()*.4,d=34+Math.random()*30;s.className='zlink';Object.assign(s.style,{left:p[0]+'px',top:p[1]+'px','--dx':Math.cos(a)*d+'px','--dy':(Math.sin(a)*d+18)+'px','--r':(Math.random()*540-270)+'deg'});document.body.appendChild(s);setTimeout(()=>s.remove(),750)}
 const f=document.createElement('i');f.className='zflash';Object.assign(f.style,{left:p[0]+'px',top:p[1]+'px'});document.body.appendChild(f);setTimeout(()=>f.remove(),450)}
function zdNovaFx(F){const el=document.getElementById('zdx');if(!el)return;el.classList.add('nova');/* v88 perf: every star's spot read once, up front (was one forced layout per beam) */const at=F.zd.pts.map((_,i)=>zdStarAt(i)),sw=document.querySelector('#app .stagewrap'),sr=sw&&sw.getBoundingClientRect();at.forEach((p,i)=>setTimeout(()=>zdBeam(p,'#ffffff',1,sr),i*60));zdRows();setTimeout(()=>el.classList.remove('nova'),1300)}
function zdBreakFx(){const el=document.getElementById('zdx');if(!el)return;reAnim(el,'brk');setTimeout(()=>el.classList.remove('brk'),640)}
// hand cards: star-coloured glow (hint tier 2) or a small dot (tier 1) on cards that match the lit star
function zdCard(b,F,id){const m=F&&F.zd&&zdMatch(F,id),lv=hintLv(),on=!!m&&lv>=2,dt=!!m&&lv===1;if(b._zon!==on){b._zon=on;b.classList.toggle('zon',on)}if(b._zdt!==dt){b._zdt=dt;b.classList.toggle('zdot',dt)}if(m){const zc=zdBs(F.zd)?ZROLE_C.buf:ZROLE_C[zdWant(F)];if(b._zc!==zc){b._zc=zc;b.style.setProperty('--zc',zc)}}}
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
const tutSafe=()=>!qteOn&&!(window.QX&&QX.busy&&QX.busy());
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
