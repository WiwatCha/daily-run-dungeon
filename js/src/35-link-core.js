// v53 Phase 3: LINK is how you win.
// - QTE/intercept only reduce damage taken (no counter damage). Every PERFECT (parry/slash/missile/dodge) or intercept = +1 ✦ Echo.
// - ✦ Echo (max 2): when a recipe sits at 2/3 and the card you play would not LINK, one Echo fills the last slot and closes it.
// - A card that is not LINKed hits for SOLO_M; recipes deal the real damage (rcpFire) and the foe constellation chain unlocks SUPERNOVA.
// - Foe constellation: each foe shows a chain of recipes (e.g. 🔺→🟢). Close them in that order; a broken combo resets the chain.
const SOLO_M=.2,LINK_M=.5,ECHO_MAX=2,FC_LEN={fight:2,elite:3,ghost:3,boss:3},FC_PCT={fight:.35,elite:.25,ghost:.25,boss:.13},RCP_PCT={fight:.11,elite:.08,ghost:.08,boss:.04};
function echoAdd(F,n){if(!F||S.isTut||!F.fc)return;const v0=F.ew||0,v=Math.min(ECHO_MAX,v0+n);if(v===v0)return;F.ew=v;F.ewG=(F.ewG||0)+(v-v0);if(!window.__auto)setTimeout(()=>S.f===F&&!S.busy&&tutShow('ewc'),1200);S.log.push(`<b>✦ Echo +${v-v0}</b> (${v}/${ECHO_MAX})`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(`✦ Echo ${v}/${ECHO_MAX} · ${TX('ใช้ปิดสูตร')}`,'gold'),420);F.dirty=1}
// recipe key a spent Echo would close for this card, or null (prefers the foe constellation's next recipe)
function echoPick(F,id){const p=F&&F.p;if(!p||!(F.ew>0)||S.isTut||F.foe.stun||!F.fc)return null;if(rcpStep(p,CARDS[id].role,rcpWild(p,id)).link)return null;const rp=p.rp||{},ks=Object.keys(RCP).filter(k=>(rp[k]||0)===2);if(!ks.length)return null;const w=F.fc.seq[F.fc.i];return ks.includes(w)?w:ks[0]}
// best-card helper: does this card move the foe constellation's next recipe forward?
const fcAim=(F,id)=>{const fc=F&&F.fc;if(!fc||F.foe.stun)return 0;const w=fc.seq[fc.i],p=F.p,a=(p.rp||{})[w]||0,b=rcpStep(p,CARDS[id].role,rcpWild(p,id)).nx[w]||0;return rcpDone(p,id).includes(w)?1.5:b>a?1:0};
// 2-card lookahead on recipe progress (used by bestCard: the idle hint and the playtest bot)
function rcpVal(F,p,id){const w=F.fc&&F.fc.seq[F.fc.i],sv=(rp)=>{let v=0;for(const k in RCP)v+=((rp&&rp[k])||0)*(k===w?.6:.35);return v};
 const one=(rp,cid)=>{const q={rp,hmax:p.hmax},s=rcpStep(q,CARDS[cid].role,rcpWild(p,cid));let v=(s.link?1:0)+s.done.length*3+(w&&s.done.includes(w)?2.5:0);if(rp&&Object.values(rp).some(x=>x>0)&&!s.link&&!s.done.length)v-=2;return[v,s.nx]};
 const [v1,nx]=one(p.rp,id);let b2=0;p.hand.forEach(o=>{if(o===id)return;const[v]=one(nx,o);b2=Math.max(b2,v)});return v1+.6*b2+.3*sv(nx)}
function fcNew(F){const n=FC_LEN[F.type]||2,seq=[];for(let j=0;j<n;j++){const c=['A','B','C'].filter(k=>k!==seq[j-1]);seq.push(c[Math.floor(Math.random()*c.length)])}F.fc={seq,i:0,n:(F.fc&&F.fc.n)||0};F.dirty=1}
function fcStep(F,k){const fc=F.fc;if(!fc||S.isTut||F.foe.hp<=0)return;if(fc.seq[fc.i]!==k){if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(`★ ${TX('กลุ่มดาวต้องการ')} ${RCPI[fc.seq[fc.i]].i}`,'blue'),900);return}
 fc.i++;F.dirty=1;if(fc.i>=fc.seq.length){fcNova(F);return}S.log.push(`★ ${TX('กลุ่มดาว')} ${fc.i}/${fc.seq.length}`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(`★ ${TX('กลุ่มดาว')} ${fc.i}/${fc.seq.length} · ${TX('ต่อไป')} ${RCPI[fc.seq[fc.i]].i}`,'gold'),900)}
function fcBreak(F,why){const fc=F&&F.fc;if(!fc||!fc.i||S.isTut)return;fc.i=0;F.dirty=1;S.log.push(`<b>${TX('กลุ่มดาวขาด!')}</b> ${why||''}`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(TX('★ กลุ่มดาวขาด! เริ่มใหม่'),'red'),650)}
function fcNova(F){const {p,foe}=F,fc=F.fc;if(foe.hp<=0)return;if(foe.arm>0)armHit(F,foe.arm);const d=hit(p,foe,Math.round(foe.max*(FC_PCT[F.type]||.25)*(F.cons?1.25:1)));fc.n++;F.novaD=(F.novaD||0)+d;addBreak(Math.ceil((foe.bmax||0)/2));addSync(30);formAdd(F,20);
 S.log.push(`<b>★ SUPERNOVA!</b> ${TX('กลุ่มดาวครบ')} ${dDmg(d)}`);
 if(!window.__auto){setTimeout(()=>{if(S.f!==F)return;bigText('★ SUPERNOVA!','gold',`${TX('กลุ่มดาวศัตรูครบ!')} ${dDmg(d)}`);FX.flash('#ffffff',.55);FX.hitFoe(d,'p','atk',{crit:1});SFX.crit();SFX.big&&setTimeout(SFX.big,160)},700)}
 fcNew(F)}
// v53 hint tiers (Aura): 2 = full (gold aura + best-card nudge + recipe icons), 1 = recipe icons only, 0 = nothing.
// Planet 1: floors 1–4 full, 5–7 icons, from floor 8 off (popup once). Options can force it back on, Normal only.
const runFloor=()=>{const r=S.run;return r&&r.at?r.at[0]:r&&r.room||0};
const hintForced=()=>P.aura===true&&((S.run&&S.run.dif)||0)===0;
function hintLv(){if(S.isTut)return 2;if(hintForced())return 2;if(P.aura===false||P.hintOff)return 0;const r=S.run;if(!r||(r.pi||0)>0)return 0;const fl=runFloor();return fl<4?2:fl<7?1:0}
function hintGate(){if(S.isTut||!S.run)return;const early=(S.run.pi||0)===0&&runFloor()<7;if(hintForced()&&!early)S.run.ast=1;if(P.hintOff||early)return;P.hintOff=1;saveP();if(P.aura==null)setTimeout(()=>S.screen==='fight'&&tutShow('hintoff'),900)}
const astTag=()=>S.run&&S.run.ast?`<b class="asttag" title="${TX('เปิดตัวช่วย LINK ในตัวเลือกเกม')}">Assist</b>`:'';
