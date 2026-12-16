/* v83 fight clarity (TUM 8 Dec): every instruction goes to ONE line at the foot of the battle view (#cue), and every result to ONE slot above the foe's head, one at a time (~0.6 s each), so nothing stacks on the fight */
function stRect(){const b=window.FX&&FX.stageBox&&FX.stageBox();return b||{l:0,t:0,r:innerWidth,b:innerHeight}}
let cueHR=null,cueHRW=0;if(typeof addEventListener==='function')addEventListener('resize',()=>{cueHR=null});
function cue(txt,ms){if(window.__auto||typeof document==='undefined'||!document.body||!document.body.appendChild||!txt)return;let el=document.getElementById('cue');if(!el){el=document.createElement('div');el.id='cue';document.body.appendChild(el)}
 el.innerHTML=`<span>${txt}</span>`;
 const apply=(r,hr,hw)=>{el.style.left=(hr?hr.left:r.l+8)+'px';el.style.width=(hr?hw:Math.max(120,r.r-r.l-16))+'px';el.style.top=(hr?hr.top-62:r.b-44-(document.querySelector('#app .v2wm .wild-orb-btn')?44:0))+'px'};
 const place=()=>{const r=stRect();if(HUD3&&window.HUD2&&HUD2()){if(cueHR&&cueHR._el&&cueHR._el.isConnected){apply(r,cueHR,cueHRW);return}
   const hd=document.querySelector('#app .v2hand')||document.querySelector('section.me .hand'),hr=hd&&hd.offsetWidth?hd.getBoundingClientRect():null;let hw=hr?hr.width:0;
   if(hr){const wb=document.querySelector('.fx-l .wild-orb-btn'),wr=wb&&wb.offsetWidth?wb.getBoundingClientRect():null;if(wr&&wr.bottom>hr.top-70&&wr.left<hr.right)hw=Math.max(120,wr.left-8-hr.left);cueHR={left:hr.left,top:hr.top,width:hr.width,_el:hd};cueHRW=hw}
   apply(r,hr,hw);return}
  apply(r,null,0)};
 if(typeof requestAnimationFrame==='function')requestAnimationFrame(place);else place();
 document.body.classList.add('cue-on');reAnim(el,'on');clearTimeout(cue.t);cue.t=setTimeout(()=>{el.classList.remove('on');document.body.classList.remove('cue-on')},ms||1800)}
const RQ=[];let rqBusy=0;
function rq(t,cls){if(window.__auto||typeof document==='undefined'||!document.body||!document.body.appendChild)return;if(RQ.length>3)RQ.shift();RQ.push([t,cls||'gold']);if(!rqBusy)rqNext()}
function rqNext(){const it=RQ.shift();if(!it){rqBusy=0;return}rqBusy=1;let ft=null;try{ft=window.FX&&FX.foeTop&&FX.foeTop()}catch(e){}const r=stRect(),d=document.createElement('div');d.className='bfx rq '+it[1];d.innerHTML=`<b>${it[0]}</b>`;
 const x=ft?Math.min(r.r-80,Math.max(r.l+80,ft.x)):(r.l+r.r)/2,y=ft?Math.max(r.t+64,Math.min(r.b-120,ft.y)):r.t+(r.b-r.t)*.3;d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);setTimeout(()=>d.remove(),950);setTimeout(rqNext,600)}
window.__cue=cue;window.__rq=rq;
/* v83 BORROW THE FUTURE (TUM fb8): tap the Next Card, then "ยืมใช้เลย" = play it now at ×2 energy (2nd borrow in the same turn ×3).
   If it closes a constellation segment the extra is refunded. No debt into the next turn. */
const bwK=F=>F&&F.bwPh===F.phNo&&F.bwN>0?3:2;
const bwCost=F=>{if(!F||!F.p.draw.length)return 0;const id=F.p.draw[F.p.draw.length-1];return ecost(F.p,id)+Math.max(1,ccost(id)*(bwK(F)-1))};
const bwCan=F=>!!(F&&S.f===F&&S.screen==='fight'&&!S.isTut&&!S.les&&!S.busy&&!S.paused&&F.p.draw.length&&inCounter(F)&&F.foe.hp>0&&F.p.hp>0&&(F.p.en||0)>=bwCost(F));
async function borrowPlay(){const F=S.f;S.swapSel=null;if(!bwCan(F)){SFX.deny();if(F&&!window.__auto)FX.bigNum&&FX.bigNum(TX('Energy ไม่พอยืม'),'red');return render()}
 const p=F.p,id=p.draw[p.draw.length-1],k=bwK(F),extra=Math.max(1,ccost(id)*(k-1)),zpk=F.zd?zdPeek(F,id):null;
 if(F.bwPh!==F.phNo){F.bwPh=F.phNo;F.bwN=0}F.bwN++;F.bwT=(F.bwT||0)+1;p.draw.pop();const n0=p.hand.length;p.hand.push(id);if(p.ch)p.ch.push(0);pswp(p)[id]=(pswp(p)[id]||0)+extra;
 S.log.push(`<b>🪙 ${TX('ยืมการ์ด')}</b> ${CARDS[id].n} ×${k}⚡`);
 if(!window.__auto){SFX.link&&SFX.link();rq(`🪙 ${TX('ยืม')} ×${k}`,'gold');if(!(P.tips&&P.tips.bw)){P.tips=P.tips||{};P.tips.bw=1;saveP();cue(TX('ยืมการ์ดอนาคต: จ่าย ×2 · ปิดดาวได้ = คืนส่วนเกิน · ไม่มีหนี้ข้ามเทิร์น'),3200)}else{try{novaSay(TX('ลงทุนคุ้ม!'),1600)}catch(e){}}}
 await playCard(n0);if(p.hand[n0]===id&&p.swp&&p.swp[id]>=extra){/* not played (denied): give it back to the top of the pile */p.hand.splice(n0,1);if(p.ch)p.ch.splice(n0,1);p.swp[id]-=extra;p.draw.push(id);F.bwN--;F.bwT--;return render()}
 p.holes=(p.holes||[]).filter(h=>h<n0);
 if(zpk&&zpk.cp){enAdd(extra);S.log.push(`🪙 ${TX('ปิดดาว · คืน')} ${extra}⚡`);if(!window.__auto)setTimeout(()=>S.f===F&&rq(`+${extra}⚡ ${TX('คืน')}`,'gold'),400)}render()}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-bw]');if(b){e.preventDefault();e.stopPropagation();borrowPlay()}},true);
window.__borrow=borrowPlay;
/* v83 BEAT HITS (TUM idea 1): while the foe is stunned, a shot within ±90 ms of the music beat = ×1.5 damage. A ring on the foe shrinks onto each beat and flashes gold on a beat hit.
   The 20th stun hit, if it lands on a strong beat, is a FINISHER (big crit + hit-stop). No music = a steady 120 BPM clock. */
const BEAT_W=90,BEAT_M=1.5,BEAT_FIN=20;
function beatNow(){let e=null,k=null;try{k=MUS.cur&&MUS.cur();const ps=MUS.pos&&MUS.pos();if(ps&&k)e=ps.e}catch(x){}
 const bm=k&&window.BEATMAP&&BEATMAP[k];if(e!=null&&bm&&bm.b.length>8){const B=bm.b;let i=B.findIndex(x=>x>=e);if(i<0)i=B.length-1;const j=Math.max(0,i-1),nx=B[i],pv=B[j],per=Math.max(200,nx-pv||500),nearI=Math.abs(nx-e)<Math.abs(e-pv)?i:j;return{per,toN:Math.max(0,nx-e),off:Math.abs(B[nearI]-e),strong:!!(bm.a&&bm.a[nearI])}}
 const b=k&&typeof BEATS!=='undefined'&&BEATS[k];if(e!=null&&b){const p=60/b[0],gr=(p<.42?p*2:p)*1000,f=(((e-b[1]*1000)/gr)%1+1)%1,idx=Math.round((e-b[1]*1000)/gr);return{per:gr,toN:(1-f)*gr,off:Math.min(f,1-f)*gr,strong:idx%4===0}}
 const per=500,t=performance.now(),f=(t%per)/per,idx=Math.round(t/per);return{per,toN:(1-f)*per,off:Math.min(f,1-f)*per,strong:idx%4===0}}
/* called by gunShot during stun: returns the damage multiplier */
function beatHit(F){const b=beatNow(),on=b.off<=BEAT_W;F.stH=(F.stH||0)+1;let m=1;
 if(on){m=BEAT_M;F.bhN=(F.bhN||0)+1;beatRingHit()}
 if(F.stH===BEAT_FIN&&on&&b.strong&&!F.bFin){F.bFin=1;m*=3;if(!window.__auto){try{FX.hitStop&&FX.hitStop(180);FX.shakeK&&FX.shakeK(16,260);SFX.crit&&SFX.crit()}catch(e){}rq(TX('บีตปิดท้าย!'),'gold')}}
 return m}
let BR=null;function beatRing(F){if(window.__auto||typeof document==='undefined'||!document.body)return;const on=!!(F&&F.foe.stun&&F.foe.hp>0&&S.screen==='fight');
 if(!on){if(BR){BR.remove();BR=null}return}
 if(!BR){BR=document.createElement('div');BR.id='bring';BR.innerHTML='<i></i><b></b>';document.body.appendChild(BR);if(!(P.tips&&P.tips.beat)){P.tips=P.tips||{};P.tips.beat=1;saveP();cue(TX('ยิงตอนวงหดถึงเป้า = ตรงจังหวะเพลง ×1.5'),3000)}}
 const hid=!!(S.busy||document.getElementById('qx')||document.querySelector('.aiult,.cpburst,.odask'));
 if(BR._h!==hid){BR._h=hid;BR.style.display=hid?'none':''}
 if(hid)return;
 let c=null;try{c=FX.foeMid&&FX.foeMid()}catch(e){}if(!c)return;
 const b=beatNow(),k=(1+Math.min(1,b.toN/b.per)*1.4).toFixed(3),x=Math.round(c.x),y=Math.round(c.y);
 if(BR._x!==x||BR._y!==y){BR._x=x;BR._y=y;BR.style.transform=`translate3d(${x}px,${y}px,0)`}
 if(BR._k!==k){BR._k=k;BR.firstChild.style.transform=`translate(-50%,-50%) scale(${k})`}
 const nr=b.off<=BEAT_W;if(BR._n!==nr){BR._n=nr;BR.classList.toggle('near',nr)}}
function beatRingHit(){if(!BR)return;reAnim(BR,'hit')}
/* v83 MANUAL WEAKPOINT SHATTER (TUM idea 3): the killing blow goes slow-mo and a glowing crack opens on the foe. Swipe along it within 1.5 s = 💠 Stellar Crystal +1.
   A miss (or no swipe) just ends the fight as usual. Not in the tutorial. The bot skips it (no effect on win rate). */
const CRACK_T=1500;
function endCrack(F){if(window.__auto||S.isTut||!F||typeof document==='undefined'||!document.body)return Promise.resolve(false);
 let c=null;try{c=FX.foeMid&&FX.foeMid()}catch(e){}if(!c)return Promise.resolve(false);
 return new Promise(res=>{const a=(Math.random()<.5?-1:1)*(Math.PI/6+Math.random()*Math.PI/5),L=Math.max(150,Math.min(c.w*.8,320)),dx=Math.cos(a)*L/2,dy=Math.sin(a)*L/2,x0=c.x-dx,y0=c.y-dy,x1=c.x+dx,y1=c.y+dy;
  try{FX.slowMo&&FX.slowMo(CRACK_T,.2);FX.hitStop&&FX.hitStop(120)}catch(e){}
  const d=document.createElement('div');d.id='crk83';d.innerHTML=`<svg width="${innerWidth}" height="${innerHeight}">${window.LITE?`<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#7fe9ff" stroke-width="34" stroke-linecap="round" opacity=".28"/><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="cg"/>`:`<defs><filter id="crg"><feGaussianBlur stdDeviation="6"/></filter></defs><line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="cg" filter="url(#crg)"/>`}<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" class="cl"/><circle cx="${x0}" cy="${y0}" r="10" class="cs"/></svg><b style="left:${c.x}px;top:${Math.min(innerHeight-60,c.y+L*.35+40)}px">${TX('ปัดป้องตามรอยร้าว!')} ${GEM}+1</b><i class="ct"><u></u></i>`;document.body.appendChild(d);
  let st=null,done=0;const fin=ok=>{if(done)return;done=1;clearTimeout(t);d.removeEventListener('pointerdown',pd);d.removeEventListener('pointerup',pu);d.classList.add(ok?'ok':'no');
   if(ok){F.crk=1;P.mat.cry=(P.mat.cry||0)+1;saveP();try{FX.flash('#9ff3ff',.5);SFX.crit&&SFX.crit()}catch(e){}rq(GEM+' +1','blue')}setTimeout(()=>{d.remove();res(ok)},ok?380:120)};
  const pd=e=>{st=[e.clientX,e.clientY]},pu=e=>{if(!st)return;const vx=e.clientX-st[0],vy=e.clientY-st[1],l=Math.hypot(vx,vy);if(l<L*.4){st=null;return}const cs=Math.abs((vx*dx+vy*dy)/(l*Math.hypot(dx,dy)));
   /* along the crack (either way) and starting near it */const near=Math.abs((st[0]-c.x)*dy-(st[1]-c.y)*dx)/Math.hypot(dx,dy)<70;fin(cs>.82&&near)};
  d.addEventListener('pointerdown',pd);d.addEventListener('pointerup',pu);const t=setTimeout(()=>fin(false),CRACK_T)})}
window.__beatRing=beatRing;window.__endCrack=endCrack;
