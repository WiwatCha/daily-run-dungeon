/* GameAnalytics (TUM 20 Dec 2026): measure where new players quit before the first real fight ends (go/no-go rule: more than 20% quit).
   Privacy: nothing is sent and the SDK (lib/gameanalytics.min.js, npm "gameanalytics" 5.1.0, MIT) is not even loaded until the player
   presses "ส่งข้อมูลได้" on the consent pop-up (UI Guideline B, TUM OK mockup 20 Dec 21:41). "ไม่ส่ง" = never loaded. Settings can change it.
   Funnel = design events "funnel:NN_name", each sent once per device (ddr3-gaf), so the dashboard's step counts are players, not repeats.
   GA_KEY / GA_SEC: from TUM's GameAnalytics game (Game Settings). The secret only lets someone post events to this game; it opens nothing else.
   Keys set 20 Dec 2026 (TUM's game "Echoes of Lumen : Starlight Counter", Browser/JavaScript). No keys = no pop-up and no events (?gaask=1 forces the pop-up). */
const GA_KEY='b39f5a916a0610ea43f9f90dec74dd78',GA_SEC='7d2840dbe746e48c7f78545db709bdab063a1e59',GA_CK='ddr3-ga',GA_FK='ddr3-gaf';
let gaQ=[],gaOn=0,gaLd=0;
function gaOk(){try{return localStorage.getItem(GA_CK)}catch(e){return null}}/* '1' yes · '0' no · null = not asked yet */
const gaHasKey=()=>!!(GA_KEY&&GA_SEC);
function gaLoad(){if(gaLd||gaOk()!=='1'||!gaHasKey()||typeof document==='undefined'||!document.head)return;gaLd=1;
 const s=document.createElement('script');s.src='lib/gameanalytics.min.js?v='+(BUILD_V||'0');s.async=true;
 s.onload=()=>{try{const G=window.gameanalytics.GameAnalytics;G.setEnabledInfoLog(false);G.configureBuild(BUILD_V||'dev');G.initialize(GA_KEY,GA_SEC);gaOn=1;gaQ.splice(0).forEach(f=>{try{f(G)}catch(e){}})}catch(e){}};
 document.head.appendChild(s)}
function gaDo(f){if(gaOk()!=='1'||!gaHasKey())return;if(gaOn){try{f(window.gameanalytics.GameAnalytics)}catch(e){}return}if(gaQ.length<200)gaQ.push(f);gaLoad()}
function gaSent(){try{return JSON.parse(localStorage.getItem(GA_FK)||'{}')||{}}catch(e){return{}}}
/* one funnel step, once per device; steps are recorded even before consent is known only if the player said yes (no local tracking otherwise) */
function gaStep(id){if(gaOk()!=='1')return;const d=gaSent();if(d[id])return;d[id]=1;try{localStorage.setItem(GA_FK,JSON.stringify(d))}catch(e){}gaDo(G=>G.addDesignEvent('funnel:'+id))}
const gaHas=id=>!!gaSent()[id];
/* first real fight (not the dummy lesson): progression Start / Complete / Fail, plus the funnel step */
function gaFight1(st,win){if(gaHas('11_fight1_end'))return;if(st==='start'){gaStep('10_fight1_start');gaDo(G=>G.addProgressionEvent(gameanalytics.EGAProgressionStatus.Start,'FirstFight'));return}
 gaStep(win?'11_fight1_win':'11_fight1_lose');gaStep('11_fight1_end');gaDo(G=>G.addProgressionEvent(win?gameanalytics.EGAProgressionStatus.Complete:gameanalytics.EGAProgressionStatus.Fail,'FirstFight'))}
/* page closed or hidden before the first fight ended: which screen they left from (best effort: the SDK may not finish sending) */
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('pagehide',()=>{if(gaOk()!=='1'||gaHas('11_fight1_end')||typeof S==='undefined')return;
 const v=S.isTut?'tutorial':S.screen||'?';gaDo(G=>G.addDesignEvent('quit:'+String(v).replace(/[^a-z0-9_]/gi,'')));try{gaOn&&window.gameanalytics.GameAnalytics.onStop()}catch(e){}});
function gaSet(v){try{localStorage.setItem(GA_CK,v?'1':'0')}catch(e){}if(gaLd&&gaOn){try{window.gameanalytics.GameAnalytics.setEnabledEventSubmission(!!v)}catch(e){}}if(v){gaLoad();gaStep('01_boot')}}
/* consent pop-up (style B): shown on the title screen until the player answers */
function gaAsk(view){if(typeof document==='undefined'||!document.body||!document.body.appendChild)return;if(view!=='title'){const o=document.querySelector('.gac');if(o)o.remove();return}/* left the title some other way (load, dev jump): ask again next time */const force=/[?&]gaask=1/.test(location.search||'');
 if(typeof S==='undefined'||S.screen!=='title'||(gaOk()!==null&&!force)||(!gaHasKey()&&!force)||document.querySelector('.gac'))return;
 const w=document.createElement('div');w.className='gac';w.setAttribute('role','dialog');w.setAttribute('aria-modal','true');w.setAttribute('aria-labelledby','gac-t');
 w.innerHTML=`<div class="gac-card"><div class="gac-hd"><span class="gac-nv"><img src="art/nova/friendly.webp" alt="" draggable="false"></span><div class="gac-hx"><h2 id="gac-t">${TX('ช่วยเราทำเกมให้ดีขึ้นไหม?')}</h2><p class="gac-bub"><small>NOVA</small>${TX('ข้อมูลนี้บอกเราว่าตรงไหนยากไป จะได้แก้ถูกจุด!')}</p></div></div>
<ul class="gac-ls"><li><i>📍</i><span>${TX('ส่งแค่<b>ข้อมูลการเล่น</b> เช่น เล่นถึงไหน ชนะหรือแพ้ เลิกเล่นตรงไหน')}</span></li><li><i>🔒</i><span>${TX('<b>ไม่มีชื่อ อีเมล หรือบัญชี</b> ใช้รหัสสุ่มของเครื่องแทน')}</span></li><li><i>⚙</i><span>${TX('ส่งไปที่ GameAnalytics · <b>เปลี่ยนใจได้ทุกเมื่อ</b>ในหน้าตั้งค่า')}</span></li></ul>
<div class="gac-bt"><button class="gac-yes" data-v="1">${TX('ส่งข้อมูลได้')}</button><button class="gac-no" data-v="0">${TX('ไม่ส่ง')}</button></div>
<p class="gac-ft"><a href="https://gameanalytics.com/privacy" target="_blank" rel="noopener">${TX('นโยบายความเป็นส่วนตัว')}</a></p></div>`;
 /* the title's ENTER / SPACE = NEW GAME must not fire behind the pop-up (a focused pop-up button still gets its own key) */
 const key=e=>{if(!document.body.contains(w))return removeEventListener('keydown',key,true);if(!w.contains(e.target))e.stopImmediatePropagation()};addEventListener('keydown',key,true);
 w.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button[data-v]');if(!b)return;try{SFX.ui&&SFX.ui('ttlopt')}catch(x){}gaSet(b.dataset.v==='1');w.remove();removeEventListener('keydown',key,true)});
 document.body.appendChild(w)}
/* settings row (UI Guideline B: selected = white outline via .gold in group3-b.css) */
function gaSetRow(){if(!gaHasKey()&&!/[?&]gaask=1/.test(location.search||''))return'';const v=gaOk();
 return`<h2>${TX('ส่งข้อมูลการเล่น')}</h2><div class="row"><button class="btn ${v==='1'?'gold':''}" data-a="gaset" data-o="1">📊 ${TX('ส่งข้อมูลได้')}</button><button class="btn ${v!=='1'?'gold':''}" data-a="gaset" data-o="0">${TX('ไม่ส่ง')}</button></div><p class="sub" style="margin:.2em 0 .6em">${TX('ส่งแค่ว่าเล่นถึงไหน ชนะหรือแพ้ ไม่มีชื่อหรืออีเมล (GameAnalytics)')}</p>`}
if(typeof window!=='undefined'&&gaOk()==='1')setTimeout(gaLoad,0);
