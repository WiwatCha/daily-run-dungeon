// ===== v80 (P0-D, playtest #1 "fights repeat"): the same foe plays differently every fight =====
// 1) rhythm bag: QTE tempo is drawn from a shuffled bag per fight (was a fixed loop per foe name), with tempo combos (slow→fast ...)
// 2) move combos: from planet 2 a foe can chain two of its move chains; the 2nd part opens with an unblockable (parry → dodge)
// 3) affixes: random tags on a foe (normal fights from planet 2, elites always 1-2) that change how it plays
// The bot (window.__auto='mix') reads the tempo through doQTE's df: faster/trickier = more misses, so balance runs see it.
const AFX={
 swift:{i:'⚡',n:'เร็ว',c:'#ffd23d',t:'ออกท่าเร็วขึ้น · วงปัดป้องหดไวกว่าปกติ',w:1},
 thorns:{i:'✷',n:'เกราะหนาม',c:'#ff8a3d',t:'การ์ดโจมตีโดนหนามสะท้อน 12% · ปืนไม่โดน',w:1},
 berserk:{i:'🔥',n:'คลั่ง',c:'#ff2d55',t:'HP ต่ำกว่าครึ่ง ดาเมจ ×1.3 · ปิดไฟต์ให้ไว',w:1},
 regen:{i:'✚',n:'ฟื้นตัว',c:'#3dff9a',t:'ฟื้น HP 3% ทุกท่า · มึน (BREAK) = หยุดฟื้น',w:1},
 trick:{i:'🎭',n:'ท่าหลอก',c:'#c08cff',t:'ง้างหลอกบ่อย · รอวงหดจริงก่อนปัดป้อง',w:.8},
 bulwark:{i:'⬢',n:'กระดองหนา',c:'#3db9ff',t:'ท่าตั้งรับได้โล่ ×1.6',w:.8}};
const AFXN=['swift','thorns','berserk','regen','trick','bulwark'];
const afx=(e,k)=>!!(e&&e.afx&&e.afx.includes(k));
const vPi=()=>(S.camp&&S.run&&S.run.pi)||0;
/* how many affixes: fight 20% on planet 1 (from floor 4), then 45% / 60% for 1 · elite 1, 2 from planet 3 · ghost/boss none (they have their own kits) */
function rollAfx(type,foe,r){if(HOARD||S.isTut||/* Star Hoard fights have no affixes: never show tags that do nothing */!S.camp||(S.run&&S.run.train)||!foe.mvs)return;const pi=vPi();let n=0;
 if(type==='fight')n=pi<1&&((S.run&&S.run.room)||0)<3?0:r()<[.2,.45,.6][Math.min(pi,2)]?1:0;else if(type==='elite')n=pi<2?1:r()<.5?2:1;
 const L=AFXN.slice();foe.afx=[];while(n-->0&&L.length){const k=wpick(r,L,x=>AFX[x].w);L.splice(L.indexOf(k),1);foe.afx.push(k)}if(!foe.afx.length)delete foe.afx}
/* rhythm bag: n normal, f fast (×.72), s slow (×1.35), b breathe (×1.6), h feint. Phrases are shuffled so a combo stays together */
function qBag(F){const big=F.type!=='fight',pi=vPi(),tr=afx(F.foe,'trick'),P=['n','n','f','s'];
 if(big)P.push('b','h','f');else if(pi>=1)P.push('b');
 if(pi>=1)P.push('sf',big?'bf':'nf');if(pi>=2)P.push(big?'bhf':'fs','hf');if(tr)P.push('h','hf','nh');
 for(let i=P.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[P[i],P[j]]=[P[j],P[i]]}return P.join('')}
function qPat(F){if(!F.qb||!F.qb.length)F.qb=qBag(F).split('');let k=F.qb.shift();
 /* no 3 of the same tempo in a row */if(F.ql===k&&F.ql2===k){const j=F.qb.findIndex(x=>x!==k);if(j>=0){const x=F.qb[j];F.qb[j]=k;k=x}}
 if(k==='h'&&F.type==='fight'&&vPi()<2&&!afx(F.foe,'trick'))k='n';F.ql2=F.ql;F.ql=k;F.qpi=(F.qpi||0)+1;return k}
const QDF={n:.9,f:1.15,s:.8,b:1,h:1.1};/* averages ~1 over the old fixed patterns, so only real extra difficulty (combos, Swift) moves the bot */
const qDf=(F,k)=>(QDF[k]||1)*(afx(F.foe,'swift')?1.2:1);
const qSpd=F=>afx(F.foe,'swift')?.82:1;
/* UI v2 Phase 4 (TUM: "เอาแบบ A แต่อยากได้เอกลักษณ์ของ B"): each foe has a SIGNATURE letter slash (V N Z S W M X) for the parry cinema,
   unlocked by planet: planet 1 V N Z (elite/ghost/boss only), planet 2 adds S W M (normal fights now and then), planet 3+ adds X.
   Elites/bosses take their letter from the newest letters of their planet, so each planet's big foes feel new. The balance bot (a persona) gets them too since 11 Dec. */
const LTR_U=['VNZ','VNZSWM','VNZSWMX'],LTR_P={fight:[0,.25,.35],elite:[.45,.5,.55],ghost:[.45,.5,.55],boss:[.5,.55,.6]};
/* TUM 11 Dec (bosses too easy for the bot): the balance bot now meets the letter slashes too, at the same odds as a HUD v3 player
   (window.__auto with a persona = the bot; ?hud=3 is not needed there). A letter is a longer path through corners: LTR_DF makes the bot's
   PERFECT rarer and MISS likelier on it, like any harder QTE (doQTE o.df). */
const LTR_DF=1.35;
function foeLtr(F){if(S.isTut||!F||!F.foe)return '';const bot=!!(window.__auto&&window.__bot);if(window.__auto&&!bot)return '';if(!bot&&(typeof document==='undefined'||!document.body||!document.body.classList.contains('hud3')))return '';
 const pi=Math.min(vPi(),2),L=LTR_U[pi];if(Math.random()>=(LTR_P[F.type]||LTR_P.fight)[pi])return '';
 if(!F.foe.sig){let h=7;for(const c of String(F.foe.name||''))h=(h*31+c.charCodeAt(0))>>>0;const pool=F.type==='fight'||!pi?L:L.slice(LTR_U[pi-1].length);F.foe.sig=pool[h%pool.length]}
 return F.foe.sig}
/* move chains: never the same chain twice in a row; from planet 2 two chains can join into a combo */
function pickChain(e){const L=e.ph2&&e.mvs.p2?e.mvs.p2:e.mvs.ch,pi=vPi();let i=Math.floor(Math.random()*L.length);if(L.length>1&&i===e.lci)i=(i+1)%L.length;e.lci=i;
 let q=L[i].map(x=>({...x}));const cp=pi<1?.15:(pi<2?.3:.45)+(e.m&&ELITES.includes(e.m)?.12:0);
 if(L.length>1&&Math.random()<cp){const j=(i+1+Math.floor(Math.random()*(L.length-1)))%L.length,B=L[j].map(x=>({...x,cb:1}));const fa=B.find(x=>x.a&&!x.hv);if(fa)fa.ub=1;q=q.concat(B);e.lci=j}
 return q}
/* affix effects on numbers: called from hit / missDmg / scaleMv / enemyAct */
const afxDm=e=>afx(e,'berserk')&&e.hp<e.max*.5?1.3:1;
function afxThorns(src,tgt,dealt){if(!S.f||src!==S.f.p||tgt!==S.f.foe||!afx(tgt,'thorns')||dealt<=0)return;const d=Math.min(6*HX,Math.max(1,Math.round(dealt*.12*(MULT?HX/MC_K:1))));src.hp=Math.max(1,src.hp-d);S.log.push(`✷ ${TX('หนามสะท้อน')} ${d}`);if(!window.__auto){try{FX.hurt()}catch(e){}afxPop(TX('หนาม')+' −'+d,'#ff8a3d')}}
function afxRegen(e){if(!afx(e,'regen')||e.stun||e.hp<=0||e.hp>=e.max)return;const h=Math.max(1,Math.round(e.max*.03));e.hp=Math.min(e.max,e.hp+h);S.log.push(`✚ ${E(e.name)} ${TX('ฟื้นตัว')} ${h}`);if(!window.__auto)afxPop('+'+h,'#3dff9a')}
function afxPop(t,c){if(typeof document==='undefined')return;const s=document.querySelector('#app .stagewrap');if(!s)return;const d=document.createElement('div');d.className='afxpop';d.style.color=c;d.textContent=t;s.appendChild(d);setTimeout(()=>d.remove(),1200)}
/* HUD: tags under the enemy name. Berserk glows once it is active */
const afxRow=foe=>foe&&foe.afx?`<div class="afxrow">${foe.afx.map(k=>{const A=AFX[k],on=k==='berserk'&&foe.hp<foe.max*.5;return`<span class="afx ${on?'on':''}" style="--ac:${A.c}" title="${TX(A.t)}"><i>${A.i}</i>${TX(A.n)}</span>`}).join('')}</div>`:'';
/* fight start: name the tags, first time ever also explain them */
function afxIntro(F){const f=F.foe;if(!f.afx||window.__auto)return;setTimeout(()=>{if(S.f!==F)return;bigText(f.afx.map(k=>AFX[k].i+' '+TX(AFX[k].n)).join(' · '),'red',f.afx.map(k=>TX(AFX[k].t)).join('<br>'))},1200);
 P.tips=P.tips||{};if(!P.tips.afx){P.tips.afx=1;saveP();setTimeout(()=>S.f===F&&softTip&&softTip('afx',1),4200)}}
SOFT.afx={t:()=>'ป้ายบนชื่อศัตรู = <b>ความสามารถพิเศษ</b> · แตะค้างดูรายละเอียด',k:'ตัวเดิมแต่เล่นต่างกันทุกไฟต์',at:()=>sEl('#app .afxrow')||sStage(.2)};
/* styles live here so the HUD css files stay untouched */
if(typeof document!=='undefined'&&document.head&&document.createElement){const st=document.createElement('style');st.textContent=`
.afxrow{display:flex;gap:4px;flex-wrap:wrap;margin:2px 0 1px}
.afx{display:inline-flex;align-items:center;gap:3px;font:700 11px/1 'Chakra Petch',Kanit,sans-serif;padding:3px 8px 3px 6px;color:#fff;background:linear-gradient(90deg,color-mix(in srgb,var(--ac) 38%,#1a0610),#1a0610cc);border:1px solid var(--ac);clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%);text-shadow:0 0 6px var(--ac);letter-spacing:.02em}
.afx i{font-style:normal;color:var(--ac)}
.afx.on{animation:afxp .7s ease-in-out infinite alternate;box-shadow:0 0 10px var(--ac)}
@keyframes afxp{to{filter:brightness(1.5)}}
html.low .afx.on{animation:none}
.afxpop{position:absolute;left:50%;top:30%;transform:translateX(-50%);font:800 22px 'Chakra Petch',sans-serif;text-shadow:0 0 8px #000,0 0 14px currentColor;pointer-events:none;animation:afxu 1.2s ease-out forwards;z-index:30}
@keyframes afxu{from{opacity:0;transform:translate(-50%,10px)}15%{opacity:1}to{opacity:0;transform:translate(-50%,-40px)}}`;document.head.appendChild(st)}
if(typeof I18N!=='undefined'){const A={en:{'เร็ว':'Swift','ออกท่าเร็วขึ้น · วงปัดป้องหดไวกว่าปกติ':'Attacks faster · the parry ring closes sooner','เกราะหนาม':'Thorns','การ์ดโจมตีโดนหนามสะท้อน 12% · ปืนไม่โดน':'Attack cards take 12% back · the gun is safe','คลั่ง':'Berserk','HP ต่ำกว่าครึ่ง ดาเมจ ×1.3 · ปิดไฟต์ให้ไว':'Below half HP: damage ×1.3 · finish it fast','ฟื้นตัว':'Regen','ฟื้น HP 3% ทุกท่า · มึน (BREAK) = หยุดฟื้น':'Heals 3% HP each move · BREAK stops it','ท่าหลอก':'Trickster','ง้างหลอกบ่อย · รอวงหดจริงก่อนปัดป้อง':'Feints often · wait for the real swing','กระดองหนา':'Bulwark','ท่าตั้งรับได้โล่ ×1.6':'Guard moves give ×1.6 shield','หนามสะท้อน':'Thorns','หนาม':'Thorns','ท่าผสม':'Combo','ท่าผสม! ต่อด้วยท่าหลบ':'Combo! A dodge comes next'},
 ja:{'เร็ว':'迅速','เกราะหนาม':'棘の鎧','คลั่ง':'狂暴','ฟื้นตัว':'再生','ท่าหลอก':'フェイント','กระดองหนา':'重装甲','ท่าผสม':'コンボ'},
 zh:{'เร็ว':'迅捷','เกราะหนาม':'荆棘甲','คลั่ง':'狂暴','ฟื้นตัว':'再生','ท่าหลอก':'佯攻','กระดองหนา':'重甲','ท่าผสม':'连招'}};for(const l in A)I18N[l]=Object.assign(I18N[l]||{},A[l])}
