/* Multiplier combo mode, fight logic + UI (switch, scales and card table: 05-mult.js; styles: css/mult.css). Spec v2 rules in one place:
   - a card multiplies the equation of its colour (red ⚔ 100 · blue 🛡 30 · green ✚ 20); side effects (draw, ⚡, weak) and gold ammo act at once
   - "ปล่อยพลัง!" (F / button / turn time out) releases shield → heal → damage, then the equations reset
   - purple: one per turn, joins the biggest equation (tap another colour to move it), has a drawback
   - constellation = meter: each released equation ×4/×8/×16/×32 lights 1/2/3/4 stars, 2+ colours = +1; a full board = NOVA as before
   - red ×4+ breaks 1 armour plate, ×16+ 2, before the damage lands · one release deals at most 30% boss / 45% elite HP (ALL-IN: 50%) */
const MC_COL={atk:'#ff4468',def:'#38c0ff',sup:'#2cf5ac',buf:'#b975ff'},MC_IC={atk:'⚔',def:'🛡',sup:'✚',buf:'★'},MC_K3=['atk','def','sup'];
const mcNew=()=>({eq:{atk:{x:1,n:0,xs:[]},def:{x:1,n:0,xs:[]},sup:{x:1,n:0,xs:[]}},pur:null,bash:0,cnt:0});
const mcSt=F=>F.mc||(F.mc=mcNew());
const mcAny=F=>!!(F&&F.mc&&MC_K3.some(k=>F.mc.eq[k].n>0));
const mcFmt=n=>Math.round(n).toLocaleString('en-US');
/* captain skills in this mode (spec table); other captains keep their CPTK passives that still apply (gun, ammo, guard...) */
function mcCapM(F,k){const c=typeof UNL==='function'&&UNL().cap?capId():null;if(!c||S.isTut)return 1;const E=mcSt(F).eq;
 if(c==='scarlet'&&k==='atk'&&E.atk.n>=2)return 1.25;if(c==='granite'&&k==='def')return 2;if(c==='vesper'&&k==='atk'&&F.foe.hp<F.foe.max*.3)return 1.5;return 1}
/* which equation the purple card sits in: the one the player tapped, else the biggest (ties: red, blue, green) */
function mcPurK(F){const M=mcSt(F),u=M.pur;if(!u)return null;if(u.k&&M.eq[u.k].n>0)return u.k;const live=MC_K3.filter(k=>M.eq[k].n>0);if(!live.length)return null;return live.reduce((a,k)=>M.eq[k].x>M.eq[a].x?k:a,live[0])}
const mcX=(F,k)=>{const M=mcSt(F),e=M.eq[k];if(!e.n)return 0;return e.x*(mcPurK(F)===k?M.pur.x:1)};
const mcCapOf=F=>{const c=MC_CAP[F.type];if(!c)return 0;const M=mcSt(F);return M.pur&&M.pur.id==='bf_all'?Math.max(c,.5):c};
function mcRaw(F,k){const X=mcX(F,k);return X?MC_BASE[k]*X*mcCapM(F,k):0}
function mcVal(F,k){let v=mcRaw(F,k);if(!v)return 0;if(k==='atk'){const cp=mcCapOf(F);if(cp)v=Math.min(v,F.foe.max*cp)}return Math.round(v)}
const mcCapped=F=>{const cp=mcCapOf(F);return!!(cp&&mcRaw(F,'atk')>F.foe.max*cp)};
const mcStarN=X=>X>=32?4:X>=16?3:X>=8?2:X>=4?1:0;
function mcLive(F){return MC_K3.filter(k=>mcSt(F).eq[k].n>0&&!(trOn('chain')&&mcX(F,k)<4))}
function mcStars(F){const L=mcLive(F);let s=L.reduce((a,k)=>a+mcStarN(mcX(F,k)),0);if(L.length>=2)s++;if(bldOf(F)==='blitz'&&mcSt(F).eq.atk.n>=3)s++;return s}
/* card text */
const mcBadge=id=>{const m=mcOf(id),c=CARDS[id];if(!m)return'';return`<b class="mcx ${c.bf?'pur':''}" style="--mc:${MC_COL[c.bf?'buf':c.role]}">×${m.x}</b>`};
function mcSideTxt(id){const c=CARDS[id],m=mcOf(id);if(!m)return'';return`${c.bf?'★':MC_IC[c.role]} ×${m.x}`}
function mcLine(id){const c=CARDS[id];if(c.bf){const u=MC_PUR[id];return u?`<i class="mcrisk">${TX(u.t)}</i>`:''}const e=c.e||{},t=[];if(e.weak)t.push(TX('ศัตรูอ่อนแรง'));if(e.draw)t.push(`${TX('จั่ว')} ${e.draw}`);if(e.en)t.push(`⚡ +${e.en}`);if(e.bash)t.push(TX('โล่เป็นดาเมจ'));if(c.role==='atk')t.push(`${TX('กระสุน')} +${CAMMO.atk}`);return t.join(' · ')}
/* ---- play a card ---- */
async function mcPlay(idx){const F=S.f;if(!F)return;const {p,foe,r}=F,id=p.hand[idx],ts=tutStep();if(!id)return;const c=CARDS[id],m=mcOf(id)||{x:1,c:1},M=mcSt(F);
 if(ts&&ts.need!=='free'&&ts.need!==id){SFX.deny();return}const ec=ecost(p,id);
 if(!inCounter(F)||(p.en||0)<ec||(trOn('noshield')&&c.role==='def')){SFX.deny();if(trOn('noshield')&&c.role==='def'&&!window.__auto)FX.bigNum(TX('กฎ: ไม่มีโล่'),'red');return}
 if(c.bf&&M.pur){SFX.deny();if(!window.__auto)FX.bigNum(TX('การ์ดม่วงลงได้ตาละ 1 ใบ'),'red');return}
 if(trOn('free')&&M.cnt>=3){SFX.deny();if(!window.__auto)FX.bigNum(TX('กฎ: ลงได้ 3 ใบต่อตา'),'red');return}
 const en0=p.en||0;p.en-=ec;enDrain(p,en0,ec);if(!S.isTut)softDone('ffc');if(F.cdisc&&F.echoFree!==id&&!trOn('free'))F.cdisc=0;
 if(c.role==='atk'){const add=CAMMO.atk+(CK().ammo||0);GUN.ammo=Math.min(gunMag(),GUN.ammo+add);GUN.gold=Math.min(GUN.ammo,(GUN.gold||0)+add);if(!window.__auto&&add)setTimeout(()=>S.f===F&&FX.bigNum(`+${add} ${TX('กระสุนทอง · การ์ดโจมตี')}`,'gold'),120)}
 S.busy=true;S.playing=idx;render();if(c.r>=1&&!c.bf&&!window.__auto){SFX.banner();await FX.skillBanner('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,c.sk,ROLE[c.role].h)}
 if(S.f!==F){S.busy=false;S.playing=null;return}
 if(c.role==='atk')p.lastHero=id;handOut(p,idx);const e=cardVal(id,1);M.cnt++;
 if(c.bf){const u=MC_PUR[id]||{};M.pur={id,x:m.x,k:null};if(u.dot){F.mcDot=F.mcDot||[];F.mcDot.push({v:u.dot,n:2})}F.mcPurN=(F.mcPurN||0)+1}
 else{const q=M.eq[c.role];q.x*=m.x;q.n++;q.xs.push(m.x);
  if(e.weak)foe.weak=(foe.weak||0)+e.weak;if(e.draw)drawN(p,e.draw,r);if(e.en)enAdd(e.en);if(e.bash)M.bash=1;
  if(c.role==='atk'){F.mom=Math.min(5,(F.mom||0)+1);if(foe.hp>0)addBreak(1+(CK().brk||0))}
  if(c.role==='sup'&&capFx('sup'))addSync(capFx('sup'))}
 if(foe.stun&&F.con&&!F.con.done&&foe.hp>0)conClose(F,'card',F.con.ro?F.con.ro[F.con.i]:c.role);/* FEVER weak points: any colour closes the lit one */
 delete pmod(p)[id];delete pjam(p)[id];if(p.swp)delete p.swp[id];
 if(F.echoFree===id){F.echoFree=null}else{p.disc.push(id);if(F.echo&&!F.echo.id&&!c.bf){F.echo.id=id;if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(TX('เบิ้ลฟรี พร้อม!'),'gold'),700)}}
 F.ctrN=(F.ctrN||0)+1;p.st[c.role]=(p.st[c.role]||0)+1;
 S.log.push(`<b>${E(c.n)}</b> ${c.bf?'★':MC_IC[c.role]} ×${m.x}`);
 if(!window.__auto){FX.bigNum(`${c.bf?'★':MC_IC[c.role]} ×${m.x}`,c.role==='atk'?'red':'gold');(c.role==='atk'?SFX.swish:c.role==='def'?SFX.shield:SFX.magic)();S.mcPop=Date.now()}
 F.idle=0;F.refill=Math.max(F.refill,.45);if(ts)tutAdvance();S.busy=false;S.playing=null;F.dirty=1;check()||render()}
/* ---- release ---- */
function mcRelease(F,why){const M=F&&F.mc;if(!M||!mcAny(F))return false;softDone('zd1');const {p,foe}=F,L=mcLive(F),X={},out=[];L.forEach(k=>X[k]=mcX(F,k));
 let stars=mcStars(F);const capd=mcCapped(F),pk=mcPurK(F),u=M.pur&&MC_PUR[M.pur.id],arr=[];MC_K3.forEach(k=>{for(let j=0;j<mcStarN(X[k]||0);j++)arr.push(k)});
 if(X.def){const v=mcVal(F,'def');p.blk+=v;F.blkMax=Math.max(F.blkMax||0,p.blk);S.wallT=Date.now();out.push(`🛡 +${mcFmt(v)}`);
  if(M.bash&&foe.hp>0){window.__dk='mc';const d=hit(p,foe,Math.round(v*MC_K/HX));window.__dk=null;F.mcD=(F.mcD||0)+d;out.push(`${TX('โล่เป็นดาเมจ')} ${mcFmt(d)}`)}}
 if(X.sup){const h=Math.max(0,Math.min(p.max-p.hp,mcVal(F,'sup')));p.hp+=h;if(h&&!window.__auto)healFx(h);out.push(`✚ +${mcFmt(h)}`)}
 if(X.atk&&foe.hp>0){const br=X.atk>=16?2:X.atk>=4?1:0;if(br&&foe.arm>0)armHit(F,br);const D=mcVal(F,'atk'),nh=Math.max(1,Math.min(6,M.eq.atk.n)),per=Math.max(1,Math.round(D/nh));let dealt=0;window.__dk='mc';
  for(let k=0;k<nh&&foe.hp>0;k++){const d=hit(p,foe,per);dealt+=d;if(!window.__auto){const last=k===nh-1;setTimeout(()=>{if(S.f!==F)return;FX.hitFoe(d,'p','atk',{crit:last&&X.atk>=16,dx:(k-(nh-1)/2)*36});(last&&X.atk>=8?SFX.crit:SFX.big)()},140+k*110)}}
  window.__dk=null;afxThorns(p,foe,dealt);F.mcD=(F.mcD||0)+dealt;out.unshift(`⚔ ${mcFmt(dealt)}${capd?' MAX!':''}`)}
 const mx=Math.max(0,...L.map(k=>X[k]));F.mcMax=Math.max(F.mcMax||0,mx);F.mcRel=(F.mcRel||0)+1;
 if(u&&pk){if(u.burn){F.mcBurn=1;F.carry=(F.carry||0)-1}if(u.allin){p.hp=1;F.lsUsed=(F.asId||0)+1}}
 F.mc=mcNew();F.dirty=1;
 if(stars>0){if(L.length>=2&&arr.length<stars)arr.push(...Array(stars-arr.length).fill(L[0]));mcLight(F,stars,arr)}
 S.log.push(`<b>${TX('ปล่อยพลัง!')}</b> ${out.join(' · ')}${stars?` · ★+${stars}`:''}`);
 if(!window.__auto){bigText(TX('ปล่อยพลัง!'),X.atk?'red':X.def?'blue':'gold',out.join(' · ')+(stars?` · ★ +${stars}`:''));FX.flash(MC_COL[L[0]]||'#ffffff',.22);SFX.link&&SFX.link();
  if(L.length>=2)mcOnce('mix',TX('ประสานสี! ปล่อย 2 สีขึ้นไป = ดาว +1'));if(stars>0&&!firstFight(F))setTimeout(()=>S.f===F&&tutShow('zds'),1500);if(u&&pk&&u.allin)setTimeout(()=>S.f===F&&FX.bigNum(TX('เดิมพันสุดท้าย! HP เหลือ 1'),'red'),700)}
 return true}
/* light n stars of the board in the colour of the equation that filled them; a full board = NOVA (35-link-core) */
function mcLight(F,n,arr){const z=F.zd;if(!z||S.isTut)return;let k=0;for(;k<n&&z.i<z.roles.length;k++){z.roles[z.i]=arr[k]||arr[0]||'atk';z.i++;zdFx(F,z.i-1,false)}addSync(5*k);F.dirty=1;if(z.i>=z.roles.length)fcNova(F)}
/* start of our turn (also after FEVER): leftovers from FEVER release, purple drawbacks tick */
function mcTurnStart(F){const p=F.p;if(mcAny(F))mcRelease(F,'fever');F.mcBurn=0;F.mc=mcNew();
 if(F.mcDot&&F.mcDot.length){let t=0;F.mcDot.forEach(d=>{t+=Math.round(p.max*d.v);d.n--});F.mcDot=F.mcDot.filter(d=>d.n>0);const v=Math.min(t,Math.max(0,p.hp-1));if(v>0){p.hp-=v;S.log.push(`<b>★ ${TX('ผลเสียการ์ดม่วง')}</b> HP −${v}`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(`★ HP −${v}`,'red'),650)}}}
/* ---- bot / helper: pick the card a careful player would ---- */
function mcBest(p){const F=S.f,M=mcSt(F),foe=F.foe;let b=-1,bs=-1e9;const thr=foe.stun?0:threatOf(F),need=Math.max(0,thr-mcVal(F,'def')),miss=p.max-p.hp-mcVal(F,'sup'),low=p.hp<p.max*.5;
 const big=Math.max(0,...MC_K3.map(k=>mcX(F,k)));
 p.hand.forEach((id,k)=>{if((p.ch[k]||0)<1)return;const c=CARDS[id],m=mcOf(id)||{x:1,c:1},cost=Math.max(1,ecost(p,id));let sc;
  if(c.bf){if(M.pur)return;const u=MC_PUR[id]||{};if(big<4)return;if(u.allin&&(p.hp>p.max*.5||thr>0))return;if(u.dot&&p.hp<p.max*(u.dot*2+.25))return;if(u.burn&&thr*1.5>=p.hp)return;sc=2.5+Math.log2(m.x)/cost}
  else{const g=Math.log2(Math.max(1.05,m.x))/cost,R=c.role;let w=R==='atk'?1.2:R==='def'?(need>0?(need>=p.hp*.5?2.6:1.8):.15):(miss>p.max*.15?(low?2.2:1):.1);if(M.eq[R].n>0)w+=.25;sc=w*g+(id==='quaoar'?2:0)+((c.e||{}).draw?.2:0)}
  if(sc>bs){bs=sc;b=k}});return b}
/* ---- one-time lines + tutorials ---- */
function mcOnce(k,t){P.tips=P.tips||{};if(P.tips['mc_'+k]||window.__auto)return;P.tips['mc_'+k]=1;saveP();if(typeof cue==='function')cue(t,3200);else FX.bigNum(t,'gold')}
if(MULT){try{
 const pc=()=>typeof matchMedia!=='undefined'&&matchMedia('(pointer:fine)').matches;
 SOFT.zd1.t=()=>S.f&&firstFight(S.f)?TX('ลงการ์ดหลายใบ ตัวเลขคูณกัน แล้วกด ปล่อยพลัง!'):TX('ลงการ์ดสีเดียวกัน ตัวเลขคูณกัน · ปล่อยพลัง')+(pc()?' (F)':'');SOFT.zd1.k=TX('ระบบตัวคูณ');SOFT.zd1.at=()=>sEl('#mcq')||sUp('#app .v2hand')||sUp('#app .hand');
 SOFT.zds.t=()=>TX('ปล่อยสมการ ×4 = ดาว 1 ดวง · ×8 = 2 · ×16 = 3 · ปล่อย 2 สี = +1');SOFT.zds.k=TX('ต่อดาวครบรูป = ดาวระเบิด');
 TCARD.zd1=[['ตัวคูณ = ชนะ','<div class="tpi">×</div>','การ์ดแต่ละสีคูณเข้า<b>สมการของสีตัวเอง</b><br>⚔ แดง 100 · 🛡 ฟ้า 30 · ✚ เขียว 20<br>กด <b>ปล่อยพลัง!</b> (F) หรือรอหมดเวลา = ปล่อยทุกสีพร้อมกัน']];
 TCARD.zds=[['ดาวเป็นเกจ','<div class="tpi">★</div>','สมการ <b>×4</b> = ดาว 1 ดวง · <b>×8</b> = 2 · <b>×16</b> = 3 · <b>×32</b> = 4<br>ปล่อย 2 สีขึ้นไปในตาเดียว = <b>+1 ดวง</b><br>ครบรูป = <b>ดาวระเบิด</b>']];
 SOFT.zbf={t:()=>TX('การ์ดม่วง ★ ตัวคูณสูง เข้าสมการที่ใหญ่สุดเอง · ตาละ 1 ใบ · มีผลเสีย'),k:TX('แตะกล่องสีอื่นเพื่อย้าย'),at:()=>sUp('#app .k-card .mcx.pur')||sEl('#mcq')};
 TCARD.zbf=[['การ์ดม่วง ★','<div class="tpi">★</div>','ตัวคูณสูง เข้า<b>สมการที่ใหญ่สุด</b>เอง (แตะกล่องสีอื่นเพื่อย้าย)<br>ลงได้<b>ตาละ 1 ใบ</b> · ทุกใบมี<b>ผลเสีย</b> (บรรทัดสีแดงบนการ์ด)']];
 delete TCARD.zd5;delete TCARD.hintoff;delete TCARD.ewc;
 if(typeof TUTX!=='undefined'){delete TUTX.hintoff;delete TUTX.ewc;delete TUTX.fc;delete TUTX.rcp}
 }catch(e){}
 /* auto deck may take the captain card (spec v2: TUM 12 Dec) */
 const _ad=autoDeck;autoDeck=function(mode){const d=_ad(mode);try{const c=capId();if(c&&CARDS[c]&&CARDS[c].cpt&&P.own[c]&&UNL().cap&&!d.some(x=>CARDS[x]&&CARDS[x].cpt)){let j=-1,lo=99;d.forEach((x,i)=>{const q=CARDS[x];if(q.role===CARDS[c].role&&!q.bf&&(q.r||0)<lo){lo=q.r||0;j=i}});if(j<0)j=d.length-1;d[j]=c;if(typeof AUTOWHY!=='undefined'&&AUTOWHY)AUTOWHY[c]=TX('การ์ดกัปตัน')}}catch(e){}return d};
 const _rd=render;render=function(...a){const v=_rd.apply(this,a);try{mcUI()}catch(e){}return v};
 if(typeof document!=='undefined'){const on=()=>{try{document.body.classList.add('mult')}catch(e){}};if(document.body)on();else addEventListener('DOMContentLoaded',on)}}
const mcBfPool=type=>type==='boss'?['bf_crit','bf_all']:type==='elite'||type==='ghost'?['bf_atk','bf_crit']:type==='chest'?['bf_atk']:['bf_mul'];
/* ---- equation panel (#mcq): sits over the hand, one row per colour, the purple card shows inside its row ---- */
function mcUI(){if(typeof document==='undefined'||window.__nr)return;let el=document.getElementById('mcq');const F=S.f,ok=MULT&&F&&S.screen==='fight'&&!S.isTut&&F.foe&&F.foe.hp>0&&F.p.hp>0;
 if(!ok){if(el)el.remove();return}
 if(!el){el=document.createElement('div');el.id='mcq';document.body.appendChild(el);el.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-mk]');if(!b)return;e.preventDefault();const f=S.f,M=f&&f.mc;if(!M||!M.pur)return;M.pur.k=b.dataset.mk;SFX.click&&SFX.click();render()})}
 const M=mcSt(F),pk=mcPurK(F),live=MC_K3.filter(k=>M.eq[k].n>0),ic=inCounter(F);
 if(F.p.hand.some(id=>CARDS[id]&&CARDS[id].bf))setTimeout(()=>S.f===F&&!S.busy&&tutShow('zbf'),600);
 const row=k=>{const q=M.eq[k],X=mcX(F,k),v=mcVal(F,k),cm=mcCapM(F,k),mv=M.pur&&!!q.n&&pk!==k;
  return`<button class="mcq-r ${q.n?'':'dim'} ${pk===k?'haspur':''} ${mv?'mv':''}" style="--c:${MC_COL[k]}" ${mv?`data-mk="${k}"`:'tabindex="-1"'}><span class="ic">${MC_IC[k]}</span>${q.n?`<span class="b">${MC_BASE[k]}</span>${q.xs.map(x=>`<span class="m">×${x}</span>`).join('')}${pk===k?`<span class="m p">★×${M.pur.x}</span>`:''}${cm>1?`<span class="m c">👑×${cm}</span>`:''}<span class="eq">=</span><span class="t">${mcFmt(v)}</span>${k==='atk'&&mcCapped(F)?'<em class="max">MAX</em>':''}${mcStarN(X)?`<em class="st">★${mcStarN(X)}</em>`:''}`:'<span class="t">—</span>'}</button>`};
 const st=mcStars(F),thr=ic&&!F.foe.stun?threatOf(F):0,sh=mcVal(F,'def'),cov=(F.p.blk||0)+sh;
 const th=thr>0||F.p.blk?`<div class="mcq-th"><span>${TX('ศัตรูจะตี')} <b>${mcFmt(thr+(F.p.blk||0))}</b></span><span class="sh ${cov>=thr+(F.p.blk||0)&&cov>0?'ok':''}">🛡 <b>${mcFmt(cov)}</b>${cov>=thr+(F.p.blk||0)&&cov>0?` ✓ ${TX('กันอยู่!')}`:''}</span></div>`:'';
 const pend=M.pur&&!pk?`<div class="mcq-pp">★ ×${M.pur.x} ${TX('รอใส่สมการ')}</div>`:'';
 const hint=!live.length&&!M.pur?`<div class="mcq-h">${TX('ลงการ์ด ตัวเลขคูณกัน แล้วปล่อยพลัง!')}</div>`:'';
 const html=`${th}<div class="mcq-rows">${MC_K3.map(row).join('')}</div>${pend}${hint}${st?`<div class="mcq-st">${TX('ปล่อยตอนนี้')} ★ +${st}${live.length>=2?` <small>(${TX('ประสานสี')} +1)</small>`:''}</div>`:''}`;
 if(el.__h!==html){el.__h=html;el.innerHTML=html}el.classList.toggle('asl',!ic);el.classList.toggle('pur',!!M.pur);
 mcPlace()}
function mcPlace(){if(mcPlace.q||typeof requestAnimationFrame!=='function')return;mcPlace.q=1;requestAnimationFrame(()=>{mcPlace.q=0;const el=document.getElementById('mcq');if(!el)return;
 const cs=[...document.querySelectorAll('#app [data-a="play"]')].map(c=>c.getBoundingClientRect()).filter(r=>r.width>0);const W=innerWidth,H=innerHeight;
 if(!cs.length){el.style.visibility='hidden';return}el.style.visibility='';const l=Math.min(...cs.map(r=>r.left)),r=Math.max(...cs.map(r=>r.right)),t=Math.min(...cs.map(r=>r.top));
 const w=el.offsetWidth,h=el.offsetHeight,port=H>W;let top=t;if(port)['.hp-plate','.en-plate','.end-cta','.vitals'].forEach(q=>{const e=document.querySelector('#app '+q);if(!e)return;const b=e.getBoundingClientRect();if(b.width&&b.top>H*.5&&b.top<top)top=b.top});const x=port?Math.max(6,Math.min(W-w-6,(l+r)/2-w/2)):Math.max(6,Math.min(W-w-6,(l+r)/2-w/2));
 el.style.transform=`translate(${Math.round(x)}px,${Math.round(Math.max(4,top-h-(port?6:10)))}px)`})}
if(MULT&&typeof window!=='undefined'&&window.addEventListener)window.addEventListener('resize',()=>{try{mcPlace()}catch(e){}});
if(MULT&&typeof window!=='undefined')window.__mc={mcOf,mcVal,mcX,mcStars,mcRelease,mcBest,mcPurK};
