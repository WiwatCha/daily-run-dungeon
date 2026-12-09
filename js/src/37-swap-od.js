// ===== v58c Set C: SWAP 1:1 (hand card <-> Next Card) + Rhythm Ultimate OVERDRIVE CHAIN + CAPTAIN BURST =====
// SWAP: tap the Next Card (or press S), then tap a hand card (or 1-4 / QWER). The Next Card takes that slot at its normal cost +1⚡,
// the swapped-out card goes to the BOTTOM of the draw pile (not lost). 2 swaps per fight. Never pauses the clock.
const SWAP_MAX=2,SWAP_TAX=1;
const pswp=p=>p.swp||(p.swp={});
const swapLeft=F=>F?Math.max(0,SWAP_MAX-(F.swU||0)):0;
const swapCan=F=>!!(F&&S.f===F&&S.screen==='fight'&&!S.isTut&&!S.les&&!S.busy&&!S.paused&&F.p.draw.length&&swapLeft(F)>0&&F.foe.hp>0&&F.p.hp>0);
function swapToggle(on){const F=S.f;if(on==null)on=!S.swapSel;if(on&&!swapCan(F)&&!bwCan(F)){SFX.deny();if(!window.__auto&&F&&!swapLeft(F))FX.bigNum&&FX.bigNum(TX('สลับครบ 2 ครั้งแล้ว'),'red');return render()}
 S.swapSel=on?F:null;SFX.click();render()}
function swapDo(k){const F=S.f;S.swapSel=null;if(!swapCan(F))return SFX.deny();const p=F.p,out=p.hand[k];if(!out)return SFX.deny();
 const inn=p.draw.pop();p.hand[k]=inn;p.draw.unshift(out);delete pswp(p)[out];delete pmod(p)[out];delete pjam(p)[out];pswp(p)[inn]=SWAP_TAX;F.swU=(F.swU||0)+1;S.swapIn=k;
 S.log.push(`<b>⇄ SWAP</b> ${CARDS[inn].n} ⇄ ${CARDS[out].n} (${TX('ไปท้ายกอง')}) · +${SWAP_TAX}⚡`);
 if(!window.__auto){SFX.link&&SFX.link();FX.bigNum&&FX.bigNum(`⇄ SWAP · ${TX('เหลือ')} ${swapLeft(F)}`,'blue')}render()}
// bot helper: swap when nothing in hand fits the Zodiac but the Next Card does
function swapBest(p){const F=S.f;if(!swapCan(F)||F.foe.stun||!F.zd)return -1;const nx=p.draw[p.draw.length-1],v=zdVal(F,p,nx);if(v<=0)return -1;
 if(p.hand.some(id=>zdVal(F,p,id)>0))return -1;if((p.en||0)<ecost(p,nx)+SWAP_TAX)return -1;let w=-1,ws=9;p.hand.forEach((id,k)=>{const s=zdVal(F,p,id);if(s<ws){ws=s;w=k}});if(w>=0)swapDo(w);return w}
// marks the Next Card as a SWAP button and lights the hand while choosing. Runs after every render (outside the HUD templates).
function swapUI(){if(typeof document==='undefined'||!document.body||!document.body.classList)return;const F=S.f,fight=S.screen==='fight'&&F&&!S.isTut;
 if(S.swapSel&&(S.swapSel!==F||!swapCan(F)))S.swapSel=null;document.body.classList.toggle('swapmode',!!S.swapSel);if(!fight)return;
 const left=swapLeft(F),can=swapCan(F);
 document.querySelectorAll('#app .sx-nc:not(.n2),#app .nxl .nxc:first-child,#app .nxm .nxmc:first-child,#app .nqc:not(.n2)').forEach(e=>{e.dataset.a='swap';e.classList.add('swnx');e.classList.toggle('swoff',!can);e.classList.toggle('swon',!!S.swapSel);e.setAttribute('role','button');e.setAttribute('aria-label',TX('สลับการ์ด'));
  let b=e.querySelector('.swb');if(!b){b=document.createElement('b');b.className='swb';e.appendChild(b)}b.textContent=`⇄${left}`;let g=e.querySelector('.bwb');if(!g){g=document.createElement('b');g.className='bwb';e.appendChild(g)}g.textContent=`🪙 ${TX('ยืม')} ×${bwK(F)}`;g.classList.toggle('off',!bwCan(F))});
 if(S.swapSel&&swapCan(F))document.querySelectorAll('#app .hand [data-a="play"]').forEach(b=>{b.disabled=false;b.classList.add('swpick');if(!b.querySelector('.swi')){const i=document.createElement('i');i.className='swi';i.textContent='⇄';b.appendChild(i)}});
 if(S.swapIn!=null){const b=document.querySelector(`#app .hand [data-a="play"][data-i="${S.swapIn}"]`);S.swapIn=null;if(b){b.classList.remove('swin');void b.offsetWidth;b.classList.add('swin')}}
 if(S.swapSel){let h=document.getElementById('swhint');if(!h){h=document.createElement('div');h.id='swhint';document.body.appendChild(h)}h.innerHTML=`${swapCan(F)?`⇄ <b>${TX('แตะการ์ดในมือที่จะสลับ')}</b> · +${SWAP_TAX}⚡`:''}${bwCan(F)?` <button class="bwgo" data-bw="1">🪙 ${TX('ยืมใช้เลย')} ×${bwK(F)} <small>${bwCost(F)}⚡</small></button>`:''} <u data-x>✕</u>`}else{const h=document.getElementById('swhint');if(h)h.remove()}
 if(!window.__auto&&F.ph==='counter'&&!F.foe.stun&&!S.busy&&S.run&&((S.run.room||0)>=2||(S.run.at&&S.run.at[0]>=2))&&!(P.tips&&P.tips.n_swap))tutShow('swap')}
if(typeof window!=='undefined'){window.__swapBest=swapBest;window.__od={ask:odAsk,burst:capBurst}}
if(typeof document!=='undefined'&&document.addEventListener){
 document.addEventListener('keydown',e=>{if(S.screen!=='fight'||e.repeat)return;if(e.code==='KeyS'){e.preventDefault();swapToggle()}else if(e.code==='Escape'&&S.swapSel){e.stopPropagation();swapToggle(false)}},true);
 document.addEventListener('click',e=>{if(S.swapSel&&e.target.closest&&e.target.closest('#swhint'))swapToggle(false)});}

// OVERDRIVE CHAIN: after a clean Ultimate (every arrow hit) choose FINISH (bank it) or GO (another, faster round).
// Each cleared round: +25% (+10% more if all PERFECT). Up to 2 extra rounds. A miss in an extra round loses ONLY the chain bonus.
// CAPTAIN BURST: all PERFECT in the first round = full-screen captain + line, damage ×1.15.
const OD={max:2,step:.25,pf:.1,speed:.8,minPer:620,ask:3.2,burst:1.15,r3:.85,r3min:540};/* v83b (TUM): OD round 3 (the 2nd extra round) is a further 15% faster, floor 540 ms */
function odPer(base,k){let t=k>=2?Math.max(OD.r3min,base*Math.pow(OD.speed,k)*OD.r3):Math.max(OD.minPer,base*Math.pow(OD.speed,k));const g=MUS.grid&&MUS.grid();if(g){const h=g*500;t=Math.max(Math.ceil((k>=2?OD.r3min:OD.minPer)/h),Math.round(t/h))*h}return Math.round(t)}
function odAsk(F,k,bonus){if(window.__auto){const od=BOT('od');return Promise.resolve(od==='always'?true:od==='never'?false:F._odLast==='perfect')}
 return new Promise(async res=>{if(!(P.tips&&P.tips.n_od))await tutShow('od');
  const d=document.createElement('div');d.className='odask';const nb=bonus+OD.step;
  d.innerHTML=`<div class="odp"><b class="odt">${TX('ท่าไม้ตายต่อเนื่อง')} ${k}/${OD.max}</b><small>${TX('โบนัสตอนนี้')} <em>+${Math.round(bonus*100)}%</em></small>
  <div class="odb"><button class="odx" data-o="0"><b>${TX('จบ')}</b><small>${TX('รับดาเมจ')}${bonus?` +${Math.round(bonus*100)}%`:''}</small></button>
  <button class="odg" data-o="1"><b>${TX('ต่อ!')} ▶▶</b><small>${TX('บีตเร็วขึ้น')} · ${TX('ถึง')} +${Math.round(nb*100)}%${OD.pf?`/${Math.round((nb+OD.pf)*100)}%`:''}</small></button></div>
  <i class="odbar"><u style="animation-duration:${OD.ask}s"></u></i><small class="odw">⚠ ${TX('ทุกรอบเร็วขึ้น = เสี่ยงขึ้น แต่ได้มากขึ้น · จะไปต่อไหม?')}<br>${TX('พลาดในรอบต่อ = เสียแค่โบนัส ดาเมจพื้นฐานยังได้')}</small></div>`;
  let done=0;const fin=v=>{if(done)return;done=1;clearTimeout(t);document.removeEventListener('keydown',kd,true);d.remove();(v?SFX.link:SFX.click)&&(v?SFX.link:SFX.click)();res(v)};
  const kd=e=>{const c=e.code;if(c==='ArrowRight'||c==='Space'||c==='Enter'||c==='KeyU'||c==='Digit2'){e.preventDefault();e.stopPropagation();fin(1)}else if(c==='ArrowLeft'||c==='Escape'||c==='Digit1'){e.preventDefault();e.stopPropagation();fin(0)}};
  d.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-o]');if(b){e.preventDefault();fin(b.dataset.o==='1')}});document.addEventListener('keydown',kd,true);
  document.body.appendChild(d);const t=setTimeout(()=>fin(0),OD.ask*1000)})}
async function odChain(F,o){const allPf=o.res==='perfect'&&o.uh>=o.n&&(o.pf==null||o.pf>=o.n);let bonus=0,broke=0,k=0;F._odLast=o.res;
 if(o.uh>=o.n&&!S.isTut)for(k=1;k<=OD.max;k++){if(!(await odAsk(F,k,bonus))){k--;break}
  let h=0,pf=null;const per=odPer(o.per,k);document.body.classList.add('odon');ULT.riser(.76,k);
  const r=await doQTE('ultimate',{n:o.n,per,df:1+.25*k,/* v85: bots hit faster OD rounds less often */lead:760+(MUS.beatIn?MUS.beatIn(760):0),label:`${TX('ท่าไม้ตายต่อเนื่อง')} ${k}/${OD.max} · ${TX('บีตเร็วขึ้น!')}`,color:'#ff5ad8',onJudge:(i,r)=>{if(r!=='miss')ULT.hit(r==='perfect')},onHit:()=>{if(!ULT.on())SFX.card()},onCount:(x,p)=>{h=x;if(p!=null)pf=p}});
  document.body.classList.remove('odon');F._odLast=r;
  if(h<o.n){broke=1;bonus=0;if(!window.__auto){SFX.deny&&SFX.deny();bigText(TX('ต่อเนื่องขาด!'),'red',TX('โบนัสหาย · ดาเมจพื้นฐานยังได้'))}break}
  bonus+=OD.step+(r==='perfect'&&(pf==null||pf>=o.n)?OD.pf:0);F.odMax=Math.max(F.odMax||0,k);
  if(!window.__auto){SFX.echo&&SFX.echo(2+k);bigText(`${TX('ท่าไม้ตายต่อเนื่อง')} ×${(1+bonus).toFixed(2)}`,'gold',`${k}/${OD.max} ${TX('รอบ')}`);await sleep(450)}}
 ULT.end();let m=1+bonus;if(allPf){m*=OD.burst;F.burst=(F.burst||0)+1;await capBurst(F)}
 if(S.run){S.run.odN=(S.run.odN||0)+(k>0&&!broke?1:0)}
 return{m,bonus,rounds:broke?0:Math.max(0,Math.min(k,OD.max)),broke,burst:allPf}}
// CAPTAIN BURST: full-screen captain art + their line (tap to skip, ~1.6s)
function capBurst(F){if(window.__auto||typeof document==='undefined'||!document.body.appendChild)return Promise.resolve();
 const id=(UNL().cap&&capId())||F.p.lastHero||'mercury',c=CARDS[id]||{n:'',q:''},rm=typeof matchMedia==='function'&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 SFX.ur&&SFX.ur();return new Promise(res=>{const d=document.createElement('div');d.className='cpburst'+(rm?' rm':'');
  d.innerHTML=`<i class="cpb-r"></i><img class="cpb-i" src="${heroSrc(id,{px:1024,nobg:1})}" alt=""><div class="cpb-t"><small>ALL PERFECT</small><b>CAPTAIN BURST!</b><em>×${OD.burst} ${TX('ดาเมจ')}</em></div><div class="cpb-q"><b>${E(c.n)}</b><span>“${E(c.q||TX('ทีมเรา ลุย!'))}”</span></div>`;
  let done=0;const fin=()=>{if(done)return;done=1;d.classList.add('out');setTimeout(()=>{d.remove();res()},260)};d.addEventListener('pointerdown',fin);document.body.appendChild(d);setTimeout(fin,rm?900:1650)})}

// picture-card tutorials (shown once): swap on first fight from floor 3 / room 3, overdrive at the first choice
TCARD.swap=[
 ['⇄ SWAP 1:1',`<div class="tpsw"><span class="tpc" style="--zc:#3db9ff"><i>⛨</i><b>${TX('ถัดไป')}</b></span><b class="tpsa">⇄</b><span class="tpc g" style="--zc:#ff5a6e"><i>⚔</i><b>${TX('ในมือ')}</b></span></div>`,`${TX('มือไม่ตรงดาว? <b>แตะการ์ดถัดไป</b> แล้วแตะการ์ดในมือ = <b>สลับกัน</b>')}<br>${TX('PC: กด <b>S</b> แล้ว 1–4')}`],
 [TX('ราคาของการสลับ'),`<div class="tpsw"><span class="tpc g" style="--zc:#3db9ff"><i>⛨</i><b>⚡+1</b></span><span class="tpsd">⤵ ${TX('ท้ายกอง')}</span><b class="tpsn">⇄2</b></div>`,`${TX('ใบที่สลับเข้ามา <b>ใช้ ⚡ +1</b> จากราคาปกติ')}<br>${TX('ใบที่สลับออก<b>ไปอยู่ท้ายกอง</b> ไม่หาย')}<br>${TX('ใช้ได้ <b>ไฟต์ละ 2 ครั้ง</b> (ตัวเลขบนการ์ดถัดไป)')}`]];
TCARD.od=[
 ['▶▶ ท่าไม้ตายต่อเนื่อง',`<div class="tpod"><span class="odx"><b>${TX('จบ')}</b></span><span class="odg"><b>${TX('ต่อ!')} ▶▶</b></span></div>`,`${TX('ปัดครบทุกลูกแล้ว เลือก <b>จบ</b> = รับดาเมจเลย')}<br>${TX('หรือ <b>ต่อ</b> = อีกรอบ บีตเร็วขึ้น ได้ <b>+25%</b> (PERFECT ครบ +35%) สูงสุด 2 รอบ')}`],
 [TX('เสี่ยงแค่โบนัส'),`<div class="tpod"><span class="odg"><b>+50%</b></span><b class="tpsa">✕</b><span class="odx"><b>+0%</b></span></div>`,`${TX('พลาดในรอบต่อ = <b>เสียแค่โบนัสที่สะสม</b> ดาเมจพื้นฐานยังได้ครบ')}<br>${TX('ไม่เลือกใน 3 วิ = จบให้อัตโนมัติ')}<br>${TX('★ PERFECT ครบรอบแรก = <b>CAPTAIN BURST</b> ×1.15')}`]];
if(typeof document!=='undefined'&&document.head&&document.createElement){const st=document.createElement('style');st.id='swodcss';st.textContent=`
.swnx{cursor:pointer;touch-action:manipulation;transition:transform .12s}.swnx:active{transform:scale(.94)}
.swnx .swb{position:absolute;right:-6px;top:-8px;z-index:3;min-width:24px;height:20px;padding:0 4px;border-radius:10px;background:#3db9ff;color:#061024;font:900 12px/20px system-ui,sans-serif;text-align:center;box-shadow:0 0 8px #3db9ffaa;pointer-events:none}
.swnx.swoff .swb{background:#4a5170;color:#aab;box-shadow:none}.swnx.swoff{filter:saturate(.6)}
.swnx.swon{outline:3px solid #3db9ff;outline-offset:2px;animation:swpulse .6s ease-in-out infinite alternate}
body.swapmode #app .hand .card.swpick{box-shadow:0 0 0 3px #3db9ff,0 0 18px #3db9ffcc!important;animation:swpulse .6s ease-in-out infinite alternate}
#app .hand .card .swi{display:none}body.swapmode #app .hand .card.swpick .swi{display:block;position:absolute;left:50%;top:38%;transform:translate(-50%,-50%);z-index:6;width:44px;height:44px;border-radius:50%;background:#3db9ffee;color:#061024;font:900 26px/44px system-ui,sans-serif;text-align:center;box-shadow:0 0 14px #3db9ff;pointer-events:none}
@keyframes swpulse{from{box-shadow:0 0 4px #3db9ff66}to{box-shadow:0 0 18px #3db9ffdd}}
#app .hand .card.swin{animation:swin .45s cubic-bezier(.2,1.4,.4,1)}@keyframes swin{0%{transform:translateY(-40px) scale(.7);filter:brightness(2.4)}100%{transform:none;filter:none}}
#swhint{position:fixed;left:50%;width:max-content;top:calc(var(--sat,0px) + 34dvh);transform:translateX(-50%);z-index:44;max-width:calc(100% - 20px);padding:8px 14px;border-radius:12px;background:#08122cee;border:2px solid #3db9ff;color:#dff3ff;font:600 14px/1.35 system-ui,sans-serif;text-align:center;pointer-events:auto}
#swhint u{display:inline-block;margin-left:8px;min-width:32px;min-height:32px;line-height:32px;border-radius:50%;background:#1c2c55;text-decoration:none;cursor:pointer}
.odask{position:fixed;inset:0;z-index:95;display:grid;place-items:center;background:radial-gradient(circle,#2a0b3dcc,#05081599);padding:12px}
.odp{width:min(520px,100%);text-align:center;color:#fff;font-family:system-ui,sans-serif}
.odt{display:block;font:900 clamp(28px,8vw,48px)/1.05 system-ui,sans-serif;letter-spacing:.04em;background:linear-gradient(90deg,#ffd166,#ff5ad8);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 0 10px #ff5ad888)}
.odp>small{display:block;margin:4px 0 14px;color:#cfd6ff}.odp em{font-style:normal;color:#ffd166;font-weight:900}
.odb{display:grid;grid-template-columns:1fr 1.25fr;gap:12px}
.odb button,.tpod span{min-height:96px;border-radius:16px;border:3px solid;display:grid;place-content:center;gap:4px;font-family:inherit;color:#fff;cursor:pointer;touch-action:manipulation}
.odb b,.tpod b{font-size:clamp(22px,6vw,30px);font-weight:900}.odb small{font-size:13px;opacity:.9}
.odx{background:#16203f;border-color:#7d8bc4}.odg{background:linear-gradient(160deg,#7a1f8a,#ff5ad8);border-color:#ffd166;box-shadow:0 0 22px #ff5ad8aa;animation:swpulse .5s ease-in-out infinite alternate}
.odbar{display:block;height:6px;margin:14px 0 6px;border-radius:3px;background:#ffffff22;overflow:hidden}.odbar u{display:block;height:100%;background:#ffd166;transform-origin:left;animation:odt linear forwards}
@keyframes odt{from{transform:scaleX(1)}to{transform:scaleX(0)}}.odw{color:#aab3dd;font-size:12px}
body.odon #qte{background:radial-gradient(circle,#3a0b4acc,#050815aa)}
.cpburst{position:fixed;inset:0;z-index:96;overflow:hidden;background:linear-gradient(115deg,#05081500 30%,#ffd16633 50%,#05081500 70%),#050815d9;animation:cpbin .25s ease-out;cursor:pointer}
.cpburst.out{opacity:0;transition:opacity .25s}.cpb-r{position:absolute;inset:-50%;background:repeating-conic-gradient(#ffd16622 0 6deg,#0000 6deg 18deg);animation:cpbspin 6s linear infinite}
.cpb-i{position:absolute;right:-4%;bottom:0;height:min(92dvh,120vw);max-width:none;filter:drop-shadow(0 0 24px #ffd166aa);animation:cpbslide .45s cubic-bezier(.2,1.2,.4,1)}
.cpb-t{position:absolute;left:5%;top:12%;color:#fff;font-family:system-ui,sans-serif;text-shadow:0 2px 0 #000}.cpb-t small{display:block;color:#ffd166;font-weight:900;letter-spacing:.2em}
.cpb-t b{display:block;font:900 clamp(34px,10vw,72px)/1 system-ui,sans-serif;font-style:italic;color:#ffd166;-webkit-text-stroke:2px #000}.cpb-t em{font-style:normal;font-weight:900;font-size:clamp(18px,5vw,28px)}
.cpb-q{position:absolute;left:4%;right:4%;bottom:8%;max-width:560px;padding:12px 16px;border-radius:14px;background:#0b1430ee;border:2px solid #ffd166;color:#fff;font:600 clamp(15px,4.2vw,20px)/1.35 system-ui,sans-serif}.cpb-q b{display:block;color:#ffd166;font-size:.85em}
.cpburst.rm .cpb-r,.cpburst.rm .cpb-i{animation:none}
@keyframes cpbin{from{opacity:0}}@keyframes cpbspin{to{transform:rotate(1turn)}}@keyframes cpbslide{from{transform:translateX(40%);opacity:0}}
.tpsw,.tpod{display:flex;gap:10px;align-items:center;justify-content:center;padding:10px 0}.tpod span{min-height:64px;min-width:110px;cursor:default}.tpsa{font-size:30px;color:#3db9ff}.tpsd{color:#aab3dd;font-weight:700}.tpsn{padding:2px 8px;border-radius:10px;background:#3db9ff;color:#061024}
.bfx.red b{color:#ffb3c0;-webkit-text-stroke:2px #4a0412;text-shadow:0 0 26px #ff2d55}.bfx.red .bsl{background:linear-gradient(90deg,transparent,#fff 40%,#ff2d55 60%,transparent);box-shadow:0 0 30px #ff2d55}
@media (prefers-reduced-motion:reduce){.swnx.swon,body.swapmode #app .hand .card.swpick,.odg{animation:none}}
`;document.head.appendChild(st)}
