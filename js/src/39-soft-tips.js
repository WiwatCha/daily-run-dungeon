// v63 (TUM mockup OK): soft tips. The first time a system appears, a one-line chip sits next to it (plus a ghost hand for the
// first star) and the game keeps running. Missing the same thing twice in a fight turns the chip amber with an ⓘ button (key I)
// that opens the full picture cards; a third miss opens them once by itself. Every lesson stays in 📖 สอนเล่น.
const SOFT={
 zd1:{t:()=>{const w=S.f&&zdWant(S.f),c=w&&ZROLE_C[w],EN=typeof LANG!=='undefined'&&LANG!=='th',R={atk:['Red','attack'],def:['Blue','defense'],sup:['Green','support'],buf:['Purple','any']}[w];if(S.f&&firstFight(S.f))return TX('ลงการ์ดสีเดียวกับดาวที่กะพริบ');if(!w||!R)return'ดาวที่กะพริบ = การ์ดใบต่อไป';return EN?`<b style="color:${c}">${R[0]}</b> star blinking → play <b style="color:${c}">${R[1]}</b>`:`ดาว<b style="color:${c}">${ZROLE_S[w]}</b>กะพริบ → ลงการ์ด<b style="color:${c}">${ZROLE_N[w]}</b>`},dyn:1,k:'NOVA · ต่อดาวครบ = ดาวระเบิด',at:()=>sStar(),ghost:1},
 zds:{t:()=>'ดาว 1 ดวง = 1 สี · ใบที่ปิดช่วงได้ Mult ×2',k:'เก็บการ์ดแรงไว้ปิดช่วง',at:()=>sStar()},
 dark:{t:()=>'ดาวโดนล็อก! <b>แตะดาวสีเทา</b>เพื่อยิงปลด',k:'ใช้กระสุน 1 นัด',at:()=>sStar()},
 ewc:{t:()=>'✦ ดาวแทน: ลงผิดดาวได้ 1 ครั้ง ไม่เสียคอมโบ',k:'ได้จาก PERFECT',at:()=>sEl('#zdx .zew')||sStar()},
 parry:{t:()=>'อาวุธ<b>แดง</b> = ปัดป้องตาม<b>เส้น</b> ตอนปลายอาวุธ<b>วิ้ง ✦</b>',k:'ปัดป้องได้ = ลดดาเมจที่โดน',at:()=>sStage(.22)},
 ltr:{t:()=>'ท่า<b>ตัวอักษร</b>! กดค้างที่ <b>①</b> ลากย้อนตามเส้น ผ่าน <b>✦ ทุกมุม</b>',k:'ศัตรูแต่ละตัวมีท่าประจำ',at:()=>sStage(.22)},
 slow:{t:()=>'ระดับ Normal: เกมช้าลงตอนปัดป้องดาบ',k:'ปรับได้ในตั้งค่า',at:()=>sStage(.22)},
 echoI:{t:()=>'ปัดป้อง <b>PERFECT</b> ติดกัน = วงทองกว้างขึ้น',k:'ครบทุกฮิต = เบิ้ลฟรี!',at:()=>sStage(.22)},
 swap:{t:()=>'⇄ แตะ<b>การ์ดถัดไป</b> แล้วแตะการ์ดในมือ = สลับ',k:'ใบที่สลับเข้า +1⚡ · ไฟต์ละ 2 ครั้ง',at:()=>sEl('[data-a="nxpeek"]')},
 lethal:{t:()=>'☠ ท่านี้<b>แรงพอจะล้มทีม</b> · ปัดป้องให้ทัน หรือลงโล่ก่อน',k:'ตัวเลข = ดาเมจจริงถ้าปัดป้องพลาด',at:()=>sEl('#app .bubble.lethal')||sStage(.2)},
 lstand:{t:()=>'รอดหวุดหวิด! เริ่มตาศัตรูด้วย HP ≥80% = <b>รอดที่ 1 HP</b>',k:'ตีอีกครั้งตายจริง · รีบฮีลหรือลงโล่',at:()=>sStage(.3)},
 ffc:{t:()=>'แตะการ์ดเพื่อลง ใช้ ⚡ ตามมุมการ์ด',k:'NOVA · ไฟต์แรก',at:()=>sUp('#app .v2hand')||sUp('section.me .hand')||sUp('#app .hand')},
 ffn:{t:()=>'ต่อครบรูป ดาวระเบิด! จบไฟต์นี้ได้เลย',k:'NOVA · ไฟต์แรก',at:()=>sStar()},
 ffe:{t:()=>'ไฟต์นี้ทีมกันให้ครึ่งหนึ่งเอง',k:'ตาศัตรู',at:()=>sStage(.3)},
 o2:{t:()=>'🫧 ก้าวละ −13 · ถึงบอสต้องเติม O₂ ระหว่างทาง',k:'O₂ หมด = เสีย HP แทน',at:()=>sEl('#app .o2bar')}};
const SMISS={zd1:'ผิดดาว',parry:'ปัดป้องพลาด'};
const sEl=q=>{const e=document.querySelector(q);if(!e)return null;const b=e.getBoundingClientRect();return b.width?b:null};
const sStar=()=>{const z=S.f&&S.f.zd;return z?sEl(`#zdx .zst[data-i="${z.i}"] .zcore`)||sEl(`#zdx .zst[data-i="${z.i}"]`)||sEl('#zdx'):null};
const sUp=q=>{const b=sEl(q);return b?{left:b.left,top:b.top,width:b.width,height:b.height,right:b.right,bottom:b.bottom,up:1}:null};
const sStage=f=>{const b=sEl('#app .stagewrap');return b?{left:b.left+b.width*.5,top:b.top+b.height*f,width:0,height:0,right:b.left+b.width*.5,bottom:b.top+b.height*f,mid:1}:null};
const softOn=()=>!(window.__auto||P.skipTut||typeof document==='undefined'||!document.body||!document.body.appendChild);
/* TUM 12 Dec: in the FIRST fight only, the first time each of these tips appears the fight clock stops (F.tipH, see tick)
   until the player does what it says (softDone) or closes it. Later fights keep running. */
const FFHOLD={ffc:1,zd1:1,ffn:1,ffe:1};
const ffHoldOk=k=>!!(FFHOLD[k]&&S.f&&!S.isTut&&firstFight(S.f));
function softRel(k){const F=S.f;if(F&&F.tipH&&(k==null||F.tipH===k)){F.tipH=null;F.dirty=1}}
function softTip(k,amber){if(nvSelf()){novaTip(k,!!amber);return}if(!softOn()||!SOFT[k])return;const T=SOFT[k];document.querySelectorAll('.stip').forEach(n=>{if(n.classList.contains('hold'))softRel(n.dataset.k);n.remove()});
 const hold=!amber&&ffHoldOk(k);if(hold)S.f.tipH=k;
 const d=document.createElement('div');d.className='stip'+(amber?' amber':'')+(hold?' hold':'');d.dataset.k=k;const mood=amber?'worried':'friendly';
 d.innerHTML=`<img src="art/nova/${mood}.webp" alt=""><div><small>${amber?`${TX(SMISS[k]||'พลาด')} ×${amber}`:TX(T.k)}</small><span>${T.dyn?T.t():TX(T.t())}</span></div><button class="sinfo" title="I">ⓘ ${TX('ดูวิธี')}${typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches?' · I':''}</button>${hold?`<button class="sx" aria-label="${TX('ปิด')}">✕</button>`:''}`;
 if(hold)d.querySelector('.sx').onclick=e=>{e.stopPropagation();softRel(k);d.classList.add('out');setTimeout(()=>d.remove(),300)};
 d.querySelector('.sinfo').onclick=e=>{e.stopPropagation();softFull(k)};document.body.appendChild(d);softPlace(d);
 const iv=setInterval(()=>{if(!d.isConnected){clearInterval(iv);return}softPlace(d)},250);
 if(!hold)setTimeout(()=>{d.classList.add('out');setTimeout(()=>d.remove(),400)},amber?9000:7000);
 if(T.ghost&&!amber)setTimeout(()=>softGhost(),500)}
function softPlace(d){const T=SOFT[d.dataset.k],a=T&&T.at();if(!a){d.style.visibility='hidden';return}d.style.visibility='';
 const sw=sEl('#app .stagewrap'),W=sw&&S.screen==='fight'?Math.min(innerWidth,sw.right):innerWidth,H=innerHeight,w=d.offsetWidth,h=d.offsetHeight;let x,y;
 if(a.mid){x=a.left-w/2;y=a.top-h/2}else if(a.up){x=a.left+a.width/2-w/2;y=a.top-h-10}else{x=a.right+10;y=a.top+a.height/2-h/2;if(x+w>W-6){/* HUD3 (TUM 10 Dec): the tip sits LEFT of the enemy-move box, between it and the enrage tag, never over the constellation */if(HUD3&&window.HUD2&&HUD2()){const tl=sEl('#app .tlim'),hx=sEl('#app .hx.hx1'),lo=Math.max(tl?tl.right:0,hx?hx.right:0)+8,room=a.left-10-lo;if(room>150){d.style.maxWidth=Math.round(room)+'px';const w2=d.offsetWidth,h2=d.offsetHeight;x=a.left-w2-10;y=a.top+Math.max(0,(a.height-h2)/2);if(y<a.top)y=a.top}else{x=a.right-w;y=a.bottom+8}}else x=a.left-w-10}if(x<6){x=Math.max(6,a.left+a.width/2-w/2);y=a.bottom+8}}
 d.style.left=Math.round(Math.max(6,Math.min(W-w-6,x)))+'px';d.style.top=Math.round(Math.max(6,Math.min(H-h-6,y)))+'px'}
// ghost hand: from the card the hint points at to the blinking star, once
function softGhost(){if(!softOn()||!S.f)return;const c=document.querySelector('#app .hand .hintme')||document.querySelector('#app .hand .zon'),s=sStar();if(!c||!s)return;
 const b=c.getBoundingClientRect(),g=document.createElement('i');g.className='sghost';g.textContent='👆';document.body.appendChild(g);
 const x0=b.left+b.width/2,y0=b.top+b.height*.35,x1=s.left+s.width/2,y1=s.top+s.height/2;
 const an=g.animate([{transform:`translate(${x0}px,${y0}px) scale(1)`,opacity:0},{transform:`translate(${x0}px,${y0}px) scale(.9)`,opacity:1,offset:.15},{transform:`translate(${x1}px,${y1}px) scale(.9)`,opacity:1,offset:.75},{transform:`translate(${x1}px,${y1}px) scale(1.2)`,opacity:0}],{duration:1600,easing:'ease-in-out'});an.onfinish=()=>g.remove()}
function softFull(k){document.querySelectorAll('.stip').forEach(n=>n.remove());const pg=TCARD[k]||(TUTX[k]?[[TUTX[k][0],`<div class="tpi">${(TUTX[k][0].match(/^\S+/)||[''])[0]}</div>`,TUTX[k][1]]]:null);if(pg)tutCards(pg)}
function softDone(k){const held=!!(S.f&&S.f.tipH===k);softRel(k);document.querySelectorAll(`.stip[data-k="${k}"]:not(.amber)`).forEach(n=>{n.classList.add('out');setTimeout(()=>n.remove(),300)});
 /* first fight order (wording doc): play a card -> blinking star -> finish the shape -> enemy turn (shown when it starts) */
 const F=S.f;if(!held||!F||window.__auto||!firstFight(F))return;
 const after=fn=>{const go=()=>{if(S.f!==F)return;if(S.busy){setTimeout(go,200);return}fn()};setTimeout(go,500)};/* wait until the card has resolved */
 if(k==='ffc')after(()=>{const z=F.zd;if(z&&z.i<z.roles.length)tutShow('zd1')});
 else if(k==='zd1')after(()=>{const z=F.zd;if(z&&z.i>0&&z.i<z.roles.length)tutShow('ffn')})}
// mistakes per fight: 2 = amber chip with ⓘ, 3 = full cards once (per lesson, ever)
function softMiss(k){const F=S.f;if(!F||S.isTut)return;if(nvSelf()){F.sm=F.sm||{};const n=F.sm[k]=(F.sm[k]||0)+1;if(n===2)setTimeout(()=>S.f===F&&novaTip(k,1),700);return}if(!softOn())return;F.sm=F.sm||{};const n=F.sm[k]=(F.sm[k]||0)+1;P.tips=P.tips||{};
 if(n===2)setTimeout(()=>S.f===F&&softTip(k,n),700);else if(n>=3&&!P.tips['f_'+k]){P.tips['f_'+k]=1;saveP();setTimeout(()=>S.f===F&&softFull(k),900)}}
// result screen: one tip from what was missed most this fight
function softTipLine(F){const m=F&&F.sm;if(!m)return'';const k=Object.keys(m).sort((a,b)=>m[b]-m[a])[0];if(!k||m[k]<2||!SOFT[k])return'';
 return`<div class="stipline">💡 ${TX('เคล็ดลับ')}: ${SOFT[k].dyn?SOFT[k].t():TX(SOFT[k].t())} <button class="btn sm" data-a="softfull" data-k="${k}">ⓘ ${TX('ดูวิธี')}</button></div>`}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if((e.key==='i'||e.key==='I')&&!e.repeat){const c=document.querySelector('.stip');if(c){e.preventDefault();softFull(c.dataset.k)}}});

// v65: lethal-move warning + last stand lessons (also listed in 📖)
Object.assign(TUTX,{lethal:['☠ ท่าอันตราย','ป้ายแดงบนท่าต่อไปของศัตรู = ถ้าปัดป้องพลาดทั้งหมด <b>ทีมจะล้ม</b><br>ตัวเลขคือดาเมจจริงที่โดนเมื่อปัดป้องพลาด · ปัดป้องให้ทัน หรือลงการ์ดโล่ก่อนตาศัตรู'],lstand:['💢 รอดหวุดหวิด','ถ้าเริ่มตาศัตรูด้วย HP ตั้งแต่ 80% ขึ้นไป แล้วโดนตีจนล้ม <b>ทีมจะรอดที่ 1 HP</b><br>ใช้ได้ตาละครั้ง · ตีอีกครั้งตายจริง รีบฮีลหรือลงโล่']});
// TUM 12 Dec (wording doc): first-fight tips, also listed for ⓘ
Object.assign(TUTX,{ffc:['👆 ลงการ์ด','แตะการ์ดเพื่อลง ใช้ <b>⚡</b> ตามมุมการ์ด'],ffn:['★ ดาวระเบิด','ต่อครบรูป <b>ดาวระเบิด!</b> จบไฟต์นี้ได้เลย'],ffe:['🛡 ตาศัตรู','ไฟต์นี้ทีมกันให้ครึ่งหนึ่งเอง']});
