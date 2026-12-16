// ===== v81 (P0-D): 2-3 foe squads from planet 2 (plans/p0d-multifoe/README.md, mockups OK'd by TUM 8 Dec) =====
// S.f.foes = the whole squad, S.f.tg = the target's index. S.f.foe stays the one "featured" foe that all the old single-foe code
// reads: the target during our turn, the attacker during ASSAULT (each hit picks the next foe in the order panel).
// The big PIXI sprite shows the featured foe; the others stand at the stage sides as DOM sprites with name plates.
const sqOn=F=>!!(F&&F.foes&&F.foes.length>1);
const sqLive=F=>F.foes.filter(f=>f.hp>0);
const sqTgt=F=>{const t=F.foes[F.tg];return t&&t.hp>0?t:sqLive(F)[0]||F.foe};
const SQN=['①','②','③'];
const sqNm=f=>String(f.name).split(/[,\s]+/)[0];
/* how many foes: planet 2 = 35% of normal fights are 2 foes; planet 3 = 15% three foes, 35% two; planet 3 elites bring 1 minion */
function sqCount(type,opt,run,r){if(S.isTut||!S.camp||run.train||opt.mob||opt.pre||window.__noSquad)return 1;const pi=run.pi||0,v=r();
 if(window.__forceSq)return window.__forceSq;if(pi<1)return 1;if(type==='fight')return pi>=2&&v<.15?3:v<(pi>=2?.5:.35)?2:1;if(type==='elite'&&pi>=2)return 2;return 1}
const SQ_HP=1.15;/* v81 bot tuning (TUM 8 Dec): squads +15% total HP. Split 55/45 or 40/30/30 (elite 70 / minion 30), so fights do not get longer */
function sqBuild(type,foe,opt,run,i,sc){rollAfx(type,foe,R(S.seed,900+i));const r=R(S.seed,950+i),n=sqCount(type,opt,run,r);if(n<2)return[foe];
 const L=[foe],used=[foe.m&&foe.m.id],ex=typeof foeNoRep==='function'&&!opt.mob?foeNoRep(run,i):[];for(let k=1;k<n;k++){const PM=typeof plMobs==='function'?plMobs(run):MOBS,p0=PM.filter(m=>!used.includes(m.id)),p1=p0.filter(m=>!ex.includes(m.id)),pool=p1.length?p1:p0/* TUM 15 Dec: squad mates also avoid last fight's foes when they can */,m=pick(r,pool.length?pool:PM);used.push(m.id);const f=mkMob(m,sc,r);f.el=m.el;foeFin(f,'fight',run);rollAfx('fight',f,R(S.seed,960+i*4+k));L.push(f)}
 const tot=foe.max*SQ_HP,sh=type==='elite'?[.7,.3]:n===3?[.4,.3,.3]:[.55,.45];L.forEach((f,k)=>{f.hp=f.max=Math.max(1,Math.round(tot*sh[k]));f.sqi=k});return L}
/* assault order: alive foes from a start index that moves by one each assault; hit k of the assault = order[k % alive] */
function sqOrder(F){const al=F.foes.filter(f=>f.hp>0&&!f.stun);if(!al.length)return[];const s=(F.sqS||0)%al.length;return al.slice(s).concat(al.slice(0,s))}
function sqQueue(F){const o=sqOrder(F),n=Math.max(1,F.ph==='assault'?(F.aT||1):(F.nextN||1)),q=[];for(let k=0;k<n&&o.length;k++)q.push(o[k%o.length]);return q}
function sqShow(F){if(!F||S.f!==F||window.__auto)return;FX.foeK=sqOn(F)?.74:1;Promise.resolve(FX.setFoe(...foeArt(F.foe))).then(()=>FX.setMoods(moodMap()));sqUI(1)}
function sqFeature(F,f,quiet){if(!f||F.foe===f)return false;const o=F.foe;f.t=0;f.T=o.T||WIND;F.foe=f;F.dirty=1;if(!quiet)sqShow(F);return true}
/* called right before each enemy hit: the next foe in the order steps forward */
function sqAtk(F){if(!sqOn(F)||F.ph!=='assault')return false;const q=sqQueue(F),k=Math.max(0,(F.aT||1)-(F.aN||1));return sqFeature(F,q[k%Math.max(1,q.length)])}
/* our turn again: the target comes back to the centre, and the next assault starts with the next foe */
function sqBack(F){if(!sqOn(F))return;if(F.ph==='assault')F.sqS=(F.sqS||0)+1;sqFeature(F,sqTgt(F))}
function sqPick(i){const F=S.f;if(!sqOn(F)||S.screen!=='fight'||S.busy||S.paused||F.ph==='assault'||F.foe.stun||qteOn)return;const L=F.foes;if(!(i>=0))i=(F.tg+1)%L.length;let g=0;while(L[i].hp<=0&&g++<3)i=(i+1)%L.length;if(i===F.tg&&F.foe===L[i])return;F.tg=i;SFX.click&&SFX.click();sqFeature(F,L[i]);render()}
/* a squad member drops: FX burst, target moves to the next living foe. Returns true while foes remain (the fight goes on) */
function sqDown(F){if(!sqOn(F))return false;const d=F.foe;d.hp=0;if(!sqLive(F).length)return false;const st=d.stun;
 if(st){d.stun=0;d.inc=1;FX.setStun(false);conEnd(F)}
 let j=F.foes.indexOf(d);for(let g=0;g<3;g++){j=(j+1)%F.foes.length;if(F.foes[j].hp>0)break}F.tg=j;sqFeature(F,F.foes[j],1);
 S.log.push(`<b>${E(d.name)}</b> ${TX('ล้มแล้ว!')}`);addScore(`${TX('ล้ม')} ${d.name}`,30);
 if(!window.__auto){FX.foeDie();SFX.finish&&SFX.finish();bigText(`${SQN[d.sqi]||''} ${TX('ล้มแล้ว!')}`,'gold',`${TX('เหลือ')} ${sqLive(F).length} ${TX('ตัว · เป้าย้ายไปตัวถัดไป')}`);setTimeout(()=>S.f===F&&sqShow(F),650)}
 if(st&&F.ph!=='assault')startCounter(F);F.dirty=1;return true}
function sqStun(f){const F=S.f;if(sqOn(F)&&F.foes.includes(f))F.tg=F.foes.indexOf(f)}
/* lethal check for the whole order (each queued hit = that foe's own next move) */
function sqThreat(F){const p=F.p;let d=0;for(const e of sqQueue(F)){const x=e.pat&&curMv(e);if(x&&x.a)d+=(x.h||1)*missDmg(e,x.a*(e.charged?2:1))}return Math.max(0,d-(p.blk||0))}
/* ---- HUD ---- */
const sqMini=f=>v2On()?`<i class="sqhp v2sq">${(n=>Array.from({length:8},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join(''))(f.hp>0?Math.max(1,Math.ceil(f.hp/f.max*8-1e-6)):0)}</i>`/* UI v2 (TUM): every foe gets the mockup's segmented HP bar */:`<i class="sqhp"><i style="width:${Math.max(0,f.hp/f.max*100).toFixed(0)}%"></i></i>`;
function sqTabs(F){if(!sqOn(F)||HUD3)return'';const t=sqTgt(F),pc=matchMedia&&matchMedia('(pointer:fine)').matches;
 return`<div class="sqtabs"><b class="sqh">SQUAD · ${sqLive(F).length}</b>${F.foes.map((f,i)=>`<button class="sqt ${f===t?'on':''} ${f===F.foe&&f!==t?'atk':''} ${f.hp<=0?'dead':''}" data-a="tgt" data-i="${i}" ${f.hp<=0?'disabled':''}><b>${i+1}</b><span class="sqnm">${E(sqNm(f))}</span>${sqMini(f)}</button>`).join('')}${pc?'<kbd class="sqk">TAB</kbd>':''}</div>`}
function sqMvTag(e){if(e.stun)return`<span class="sqmv st">${TX('มึน')}</span>`;const x=e.pat&&curMv(e);if(!x)return'';if(x.a){const v=missDmg(e,x.a*(e.charged?2:1));return`<span class="sqmv ${x.hv?'hv':''} ${x.ub?'ub':''}">${x.hv?'⚠':'⚔'}${v}${x.h>1?'×'+x.h:''}</span>`}if(x.d)return`<span class="sqmv df">🛡${x.d}</span>`;if(x.ch)return`<span class="sqmv hv">⚡×2</span>`;return''}
/* ASSAULT ORDER panel (replaces "enemy's next move" bubble for squads) */
function sqOrd(F){const q=sqQueue(F),done=F.ph==='assault'?Math.max(0,(F.aT||1)-(F.aN||1)):0,lth=lethalNext(F);
 if(HUD3){const t=sqTgt(F),pc=matchMedia&&matchMedia('(pointer:fine)').matches;/* HUD3: ONE enemy list = attack order + each foe's HP + who you target (tap a row / TAB) */
  return`<div class="bubble sqord h3 ${lth?'lethal':''}"><span class="blab bl-int">${TX('ลำดับโจมตีของศัตรู')}${lth?' · ☠':''}${pc?'<kbd class="sqk">TAB</kbd>':''}</span>${q.map((e,k)=>`<div class="sqo ${k<done?'done':''} ${F.ph==='assault'&&k===done?'now':''} ${e===t?'tg':''}" data-a="tgt" data-i="${F.foes.indexOf(e)}" role="button"><b>${SQN[e.sqi]}</b><span class="sqnm">${E(sqNm(e))}</span>${sqMini(e)}${e===t?`<u class="sqtg">${TX('เป้า')}</u>`:''}${sqMvTag(e)}</div>`).join('')}${sqLive(F).filter(e=>!q.includes(e)).map(e=>`<div class="sqo wt ${e===t?'tg':''}" data-a="tgt" data-i="${F.foes.indexOf(e)}" role="button"><b>${SQN[e.sqi]}</b><span class="sqnm">${E(sqNm(e))}</span>${sqMini(e)}${e===t?`<u class="sqtg">${TX('เป้า')}</u>`:''}${sqMvTag(e)}</div>`).join('')}<div class="ftimer"><i id="ftb" style="width:0%"></i></div><span class="ftt" id="ftt"></span></div>`}
 return`<div class="bubble sqord ${lth?'lethal':''}"><span class="blab bl-int">ASSAULT ORDER${lth?' · ☠':''}</span>${q.map((e,k)=>`<div class="sqo ${k<done?'done':''} ${F.ph==='assault'&&k===done?'now':''}"><b>${SQN[e.sqi]}</b><span class="sqnm">${E(sqNm(e))}</span>${sqMvTag(e)}</div>`).join('')}<div class="ftimer"><i id="ftb" style="width:0%"></i></div><span class="ftt" id="ftt"></span></div>`}
/* side foes + plates over the stage (same pattern as the zodiac overlay: a fixed layer sized to .stagewrap) */
function sqUI(force){const F=S.f;let el=document.getElementById('sqx');const ok=sqOn(F)&&S.screen==='fight'&&!window.__auto;if(!ok){if(el)el.remove();return}
 const sw=document.querySelector('#app .stagewrap');if(!sw)return;const r=sw.getBoundingClientRect();if(!el){el=document.createElement('div');el.id='sqx';document.body.appendChild(el);el.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('[data-sq]');if(b){e.preventDefault();e.stopPropagation();sqPick(+b.dataset.sq)}})}
 Object.assign(el.style,{left:Math.round(r.left)+'px',top:Math.round(r.top)+'px',width:Math.round(r.width)+'px',height:Math.round(r.height)+'px'});
 const t=sqTgt(F),side=F.foes.filter(f=>f!==F.foe&&f.hp>0),port=r.height>r.width*1.05,h3l=HUD3&&window.HUD2&&HUD2(),slots=h3l?(side.length>1?[.3,.71]:[.3]):side.length>1?[.16,.84]:[.18],as=F.ph==='assault';
 const key=[F.foe.sqi,t.sqi,as?1:0,F.foe.stun?1:0,port?1:0,...F.foes.map(f=>Math.round(f.hp/f.max*40)+'_'+(f.stun?1:0)+'_'+(f.pat&&curMv(f)?JSON.stringify(curMv(f)).length:0))].join(',');if(!force&&el.dataset.k===key)return;el.dataset.k=key;
 const w=Math.round(Math.min(r.width*(port?.34:.22),r.height*.42)),pl=f=>`<div class="sqpl ${f===t?'tg':''}"><b>${SQN[f.sqi]}</b><span class="sqnm">${E(sqNm(f))}</span>${sqMini(f)}${sqMvTag(f)}</div>`;
 el.innerHTML=side.map((f,k)=>`<div class="sqside ${f===t?'tg':''}" data-sq="${f.sqi}" style="left:${(slots[k]*100).toFixed(1)}%;width:${w}px">${pl(f)}<img src="${foeSrc(f.m)}" alt="" draggable="false"></div>`).join('')+
  `<div class="sqmain ${F.foe===t&&!as?'tg':'atk'}">${pl(F.foe)}</div>${F.foe===t&&!as?'<div class="sqbr"><i></i><i></i><i></i><i></i><b>TARGET</b></div>':''}`}
/* first squad ever: a 2-line teaching tip */
function sqIntro(F){FX.foeK=sqOn(F)?.74:1;if(!sqOn(F)||window.__auto)return;setTimeout(()=>{if(S.f!==F)return;bigText(`${TX('ฝูงศัตรู')} ×${F.foes.length}`,'red',`${TX('แตะศัตรู/แท็บเพื่อเปลี่ยนเป้า')} · ${TX('ล้มตัวไหนก่อน ท่าของมันหายจากลำดับ')}`)},1300);
 P.tips=P.tips||{};if(!P.tips.sq){P.tips.sq=1;saveP();setTimeout(()=>S.f===F&&softTip&&softTip('sq',1),4300)}}
SOFT.sq={t:()=>'<b>ฝูงศัตรู</b> · แตะตัวศัตรูหรือแท็บ 1-2-3 เพื่อเปลี่ยนเป้า (PC กด TAB)',k:'ล้มตัวไหนก่อน ท่าของมันหายไปจากลำดับบุก',at:()=>sEl('#app .sqtabs')||sStage(.2)};
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('keydown',e=>{if(e.code!=='Tab'||S.screen!=='fight'||!sqOn(S.f))return;e.preventDefault();sqPick(-1)});
if(typeof document!=='undefined'&&document.head&&document.createElement){const st=document.createElement('style');st.textContent=`
.sqtabs{grid-area:s;display:flex;align-items:center;gap:6px;min-width:0}
.sqtabs .sqh{font:700 11px/1 'Chakra Petch',Kanit,sans-serif;letter-spacing:.14em;color:#ff8b9b;white-space:nowrap}
.sqt{display:flex;align-items:center;gap:5px;min-width:0;flex:1 1 0;padding:3px 8px 3px 4px;background:rgba(60,8,20,.7);border:1px solid rgba(255,58,85,.45);color:#fff;font:700 12px/1 Kanit,sans-serif;clip-path:polygon(7px 0,100% 0,calc(100% - 7px) 100%,0 100%);cursor:pointer}
.sqt>b{flex:none;width:17px;height:17px;border-radius:50%;background:#ff2d55;display:grid;place-items:center;font:800 11px/1 'Chakra Petch',sans-serif}
.sqt>.sqnm{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.sqt .sqhp{flex:1 0 24px}
.sqt.on{background:linear-gradient(90deg,#ff2d55aa,#3a0612);border-color:#ff6b80;box-shadow:0 0 10px #ff2d5588}
.sqt.atk{border-color:#ffb22e}
.sqt.dead{opacity:.3;filter:grayscale(1)}
.sqk{font:700 10px/1 'Chakra Petch',sans-serif;padding:3px 5px;border:1px solid #fff6;border-radius:3px;color:#fff;background:#0008}
.sqhp{display:block;height:5px;background:#2a0a12;transform:skewX(-30deg);overflow:hidden}.sqhp>i{display:block;height:100%;background:linear-gradient(90deg,#c8102e,#ff5a3c)}
.sqmv{flex:none;font:800 12px/1 'Chakra Petch',Kanit,sans-serif;padding:3px 6px;color:#fff;background:#c8102e;clip-path:polygon(5px 0,100% 0,calc(100% - 5px) 100%,0 100%)}
.sqmv.hv{background:repeating-linear-gradient(-45deg,#c8102e 0 6px,#5a0614 6px 12px)}.sqmv.ub{background:#7a1fd6}.sqmv.df{background:#1f6fd6}.sqmv.st{background:#c99a10;color:#000}
.stagewrap .bubble.sqord{display:flex;flex-direction:column;gap:4px;min-width:190px}
.sqo{display:flex;align-items:center;gap:6px;font:700 13px/1.1 Kanit,sans-serif;color:#fff;padding:3px 6px;background:rgba(40,6,14,.6);border-left:3px solid #ff2d55}
.sqo>b{color:#ff6b80;font-family:'Chakra Petch',sans-serif}.sqo>.sqnm{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sqo.done{opacity:.35}.sqo.now{background:rgba(255,45,85,.35);box-shadow:0 0 10px #ff2d5588}
#sqx{position:fixed;z-index:6;pointer-events:none}
.sqside{position:absolute;top:50%;transform:translate(-50%,-18%);pointer-events:auto;cursor:pointer;display:flex;flex-direction:column;align-items:center;filter:brightness(.72) saturate(.85);transition:filter .2s}
.sqside img{width:100%;height:auto;max-height:100%;object-fit:contain;filter:drop-shadow(0 0 10px #ff2d5566);animation:sqbob 2.6s ease-in-out infinite alternate}
.sqside:hover{filter:none}
@keyframes sqbob{to{transform:translateY(-6px)}}
.sqpl{display:flex;align-items:center;gap:4px;padding:3px 6px;background:rgba(20,4,10,.82);border:1px solid #ff2d5588;font:700 11px/1 Kanit,sans-serif;color:#fff;white-space:nowrap;clip-path:polygon(6px 0,100% 0,calc(100% - 6px) 100%,0 100%)}
.sqpl>b{color:#ff6b80;font:800 13px/1 'Chakra Petch',sans-serif}.sqpl .sqhp{width:38px}.sqpl.tg{border-color:#ff6b80;box-shadow:0 0 10px #ff2d55aa}
.sqmain{position:absolute;left:50%;top:22%;transform:translateX(-50%)}
.sqmain.atk .sqpl{border-color:#ffb22e;box-shadow:0 0 10px #ffb22e88}
.sqbr{position:absolute;left:50%;top:29%;width:min(40%,44vh);height:46%;transform:translateX(-50%)}
.sqbr>i{position:absolute;width:22px;height:22px;border:3px solid #ff2d55;filter:drop-shadow(0 0 4px #ff2d55)}
.sqbr>i:nth-child(1){left:0;top:0;border-right:0;border-bottom:0}.sqbr>i:nth-child(2){right:0;top:0;border-left:0;border-bottom:0}.sqbr>i:nth-child(3){left:0;bottom:0;border-right:0;border-top:0}.sqbr>i:nth-child(4){right:0;bottom:0;border-left:0;border-top:0}
.sqbr>b{position:absolute;left:50%;top:0;transform:translate(-50%,-50%);font:800 10px/1 'Chakra Petch',sans-serif;letter-spacing:.2em;color:#fff;background:#ff2d55;padding:3px 8px}
html.low .sqside img{animation:none}
@media (orientation:portrait) and (max-width:560px){.sqside{transform:translate(-50%,-8%)}.sqpl{font-size:10px;padding:2px 4px}.sqpl>.sqnm{display:none}.sqpl .sqhp{width:26px}.sqmv{font-size:10px;padding:2px 4px}
 .stagewrap .bubble.sqord{flex-direction:row;flex-wrap:nowrap;min-width:0;gap:3px;padding:3px 5px!important}.stagewrap .bubble.sqord .blab,.stagewrap .bubble.sqord .ftimer,.stagewrap .bubble.sqord .ftt,.sqo>.sqnm{display:none}.sqo{padding:2px 3px;font-size:11px;border-left-width:2px}
 body[data-view=fight] .hx1 .foeinfo.sq{grid-template-areas:"s s v" "r b a"}.sqk{display:none}body[data-view=fight] .hx1 .foeinfo.sq .hx-l{display:none!important}.sqtabs .sqh,.sqt .sqhp{display:none}.sqt{padding:2px 6px 2px 3px;font-size:11px}.sqt>b{width:15px;height:15px;font-size:10px}.sqbr{width:50%;top:24%;height:56%}.sqmain{top:16%}}
@media (orientation:landscape) and (max-height:500px){.sqmain,.sqbr>b{display:none}.stagewrap .bubble.sqord{min-width:0}.sqo{font-size:11px;padding:2px 4px}}
body.hud2[data-view=fight] .hx1 .foeinfo.sq{grid-template-areas:"l v" "a a" "r r" "b b" "s s"!important}`;document.head.appendChild(st)}
if(typeof I18N!=='undefined'){const A={en:{'ล้มแล้ว!':'Down!','ล้ม':'Downed','เหลือ':'','ตัว · เป้าย้ายไปตัวถัดไป':'left · target moves to the next one','ฝูงศัตรู':'Enemy squad','แตะศัตรู/แท็บเพื่อเปลี่ยนเป้า':'Tap a foe or its tab to switch target','ล้มตัวไหนก่อน ท่าของมันหายจากลำดับ':'Down one first and its moves leave the order','มึน':'Stun','<b>ฝูงศัตรู</b> · แตะตัวศัตรูหรือแท็บ 1-2-3 เพื่อเปลี่ยนเป้า (PC กด TAB)':'<b>Enemy squad</b> · tap a foe or tab 1-2-3 to switch target (PC: TAB)','ล้มตัวไหนก่อน ท่าของมันหายไปจากลำดับบุก':'Down one first and its moves leave the assault order'},
 ja:{'ล้มแล้ว!':'撃破!','ฝูงศัตรู':'敵部隊','มึน':'スタン'},zh:{'ล้มแล้ว!':'击倒!','ฝูงศัตรู':'敌方小队','มึน':'眩晕'}};for(const l in A)I18N[l]=Object.assign(I18N[l]||{},A[l])}
