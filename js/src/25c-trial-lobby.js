// ----- Trial Challenge lobby (HOARD). TUM 17 Dec 22:22: no "this week" (felt like a mobile gacha; nothing in the game is new weekly),
// name "Trial Challenge", whole page in the 5 UI rules (ink + hard shadow, tilted stickers, gold = chosen, coral button, NOVA host).
// Mockup /mnt/project-files/trial-challenge/mock.html (TUM OK 22:31). All 7 rules always open; 💎 for the first clear of each rule
// (once ever); the player picks the board planet among the open ones. Practice (one fight) sits behind a small cream button.
/* a rule counts as cleared by the new key (rule id) or by an old weekly key "<week>:<rule>" */
const trClr=k=>!!(P.trw&&(P.trw[k]||Object.keys(P.trw).some(x=>x.endsWith(':'+k))));
const trClrN=()=>TRK.filter(trClr).length;
const TC_PL=4;/* planets that have a board look (BD_SIG) */
const TC_NV={hourglass:'ศัตรูยิงถี่มาก ตั้งใจหลบนะคะ!',noshield:'ไม่มีปัดป้อง ต้องหลบเก่งๆ นะคะ!',free:'เลือดน้อยแต่ตีแรง ระวังตัวด้วยค่ะ!',chain:'ถือดาวได้น้อย ปล่อยบ่อยๆ นะคะ!',
 tri:'ดาวดึงแรง กระสุนก็เลี้ยวตามค่ะ!',onesword:'ฟันประชิดเท่านั้น เข้าใกล้เลยค่ะ!',gunner:'ครบ 9 ดวงยิงเอง เก็บดาวไวๆ ค่ะ!'};
const tcRule=()=>TRK.includes(S.trR)?S.trR:(TRK.find(k=>!trClr(k))||TRK[0]);
const tcPlanet=()=>{const p=S.trP;return p!=null&&p<TC_PL&&planetOpen(p)?p:bdPlanet()};
function tcView(){const M=bdMode(),k=tcRule(),r=TRULES[k],pi=tcPlanet(),pr=!!S.trPr,prR=S.prR||'',prF=S.prF||0,
 foes=[...MOBS.map(m=>({m})),...ELITES.map(m=>({m,elite:1}))],hk=s=>M==='m'?'':`<span class="tc-k">${s}</span>`;
 const rw=x=>trClr(x)?`<span class="tc-rw ok">✓ ${TX('ผ่านแล้ว')}</span>`:`<span class="tc-rw">${TX('ผ่านครั้งแรก')} ${GEM}${TRCRY}</span>`;
 const cards=TRK.map((x,i)=>`<button class="tc-rc tb-stk ${x===k?'sel':''}" data-a="trsel" data-k="${x}">${hk(i+1)}<span class="tc-em">${TRULES[x][2]}</span><b>${TX(TRULES[x][0])}</b><small>${TX(TRULES[x][1])}</small>${rw(x)}</button>`).join('');
 const pls=`<div class="tc-pl">${PLANETS.slice(0,TC_PL).map((p,i)=>{const op=planetOpen(i);return`<button class="tc-pc ${i===pi?'on':''} ${op?'':'lk'}" ${op?`data-a="trpl" data-p="${i}"`:'disabled'}>${op?(BD_ELIC[p.id]||''):'🔒'} ${E(TX(p.n.replace(/^ดาว/,'')))}</button>`}).join('')}</div>`;
 const say=pr?`${TX('ฝึกจังหวะกับศัตรูตัวไหนก็ได้ค่ะ!')}<small>${TX('ไม่เสียอะไรเลย ลองให้คล่องก่อน')}</small>`
  :`${TX(TC_NV[k]||'')}<small>${trClr(k)?TX('ผ่านกฎนี้แล้ว ลองท้าซ้ำได้ค่ะ'):TX('ผ่านครั้งแรกได้')+' '+GEM+TRCRY}</small>`;
 const nova=`<div class="tc-nova"><div class="tb-av" style="background-image:url(art/nova/${pr?'friendly':'happy'}.webp)"></div><div class="tc-bub">${say}</div></div>`;
 const prac=`<div class="tc-prp tb-stk"><h3>🎯 ${TX('ฝึกซ้อม')}</h3><p>${TX('สู้ 1 ไฟต์ เลือกศัตรูเอง ไม่มีรางวัล')}</p>
  <div class="tc-chips"><button class="tc-ch ${prR?'':'on'}" data-a="prsel" data-r="">${TX('ไม่มีกฎ')}</button>${TRK.map(x=>`<button class="tc-ch ${prR===x?'on':''}" data-a="prsel" data-r="${x}">${trName(x)}</button>`).join('')}</div>
  <div class="tc-chips">${foes.map((f,i)=>`<button class="tc-ch ${prF===i?'on':''}" data-a="prsel" data-f="${i}">${f.elite?'☠ ':''}${E(f.m.n.split(' ')[0])}</button>`).join('')}</div>
  <button class="tc-go sm" data-a="prgo">${TX('เริ่มฝึก!')} ${hk('SPACE')}</button></div>
  <button class="tc-prb" data-a="trpr">← ${TX('กลับไปเลือกกฎ')} ${hk('ESC')}</button>`;
 const go=`<button class="tc-go" data-a="trial" data-k="${k}" data-p="${pi}">🎲 Start Challenge ${hk('SPACE')}</button>`,
  prb=`<button class="tc-prb" data-a="trpr">🎯 ${TX('ฝึกซ้อม 1 ไฟต์')} ${M==='m'?'':`<small>${TX('ไม่มีรางวัล')} ${hk('P')}</small>`}</button>`;
 const back=`<button class="tc-back" data-a="${S.from==='title'?'title':'home'}">← ${TX('ห้องควบคุม')} ${hk('ESC')}</button>`,
  ttl=`<span class="tc-ttl">🎲 Trial <em>Challenge</em></span>`;
 if(M==='m')return`<div class="tbd tcz tc-m" id="tcz">${BD_DEFS}<div class="tc-top">${back}${ttl}</div>
  ${pr?prac:`${pls}<div class="tc-h2">${TX('เลือกกฎ 1 ข้อ')}</div><div class="tc-rules">${cards}</div>`}${nova}
  ${pr?'':`<div class="tc-dock">${go}${prb}</div>`}</div>`;
 return`<div class="tbd tcz ${M==='land'?'tc-land':''}" id="tcz">${BD_DEFS}<div class="tc-app"><div class="tc-top">${back}${ttl}<span class="tc-sub">${TX('เลือกกฎ 1 ข้อ แล้วทอยเต๋าไปหาบอส!')}</span></div>
  <div><div class="tc-h2">${TX('เลือกกฎท้าทาย')}</div><div class="tc-rules">${cards}</div></div>
  <div class="tc-side">${pr?prac:`<div class="tc-pick tb-stk"><div class="tc-lb">${TX('กฎที่เลือก')}</div><div class="tc-nm">${r[2]} ${TX(r[0])}</div><div class="tc-ds">${TX(r[1])}</div></div>
  <div><div class="tc-h2 s">${TX('กระดานดาว')}</div>${pls}</div>${go}${prb}`}</div>${nova}</div></div>`}
function tcFit(){const el=typeof document!=='undefined'&&document.getElementById&&document.getElementById('tcz');if(!el)return;const a=el.querySelector('.tc-app');if(!a)return;
 const s=Math.min(innerWidth/1440,innerHeight/900,1.3);a.style.transform=`translate(-50%,-50%) scale(${s.toFixed(4)})`}
function tcAct(a,b){if(a==='trsel'){S.trR=b.k;render();return true}if(a==='trpl'){S.trP=+b.p;render();return true}if(a==='trpr'){S.trPr=!S.trPr;render();return true}return false}
if(typeof document!=='undefined'&&document.addEventListener)document.addEventListener('keydown',e=>{if(e.repeat||!HOARD||S.screen!=='riftv'||e.ctrlKey||e.metaKey||e.altKey||e.target&&/INPUT|TEXTAREA|SELECT/.test(e.target.tagName))return;const ae=document.activeElement;if((e.code==='Space'||e.code==='Enter')&&ae&&ae.tagName==='BUTTON')return;
 const c=e.code,n=+(c.match(/^(?:Digit|Numpad)([1-9])$/)||[])[1];
 if(n&&!S.trPr&&TRK[n-1]){e.preventDefault();act('trsel',{k:TRK[n-1]});return}
 if(c==='Space'||c==='Enter'){e.preventDefault();if(S.trPr)act('prgo',{});else act('trial',{k:tcRule(),p:tcPlanet()});return}
 if(c==='KeyP'&&!S.trPr){e.preventDefault();act('trpr',{});return}
 if(c==='Escape'){e.preventDefault();if(S.trPr)act('trpr',{});else act(S.from==='title'?'title':'home',{})}});
