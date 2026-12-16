/* UI-05 (Gemini premium-AAA plan, TUM OK 15 Dec 2026): Cinematic Hologram Story / Comms.
   Replaces the white floating manga bubble (.vnbox.speech) on every story() screen (planet intro, death story, warp brief, events).
   Layout = full-bleed scene: top COMMS LINK plate + LINE i/n, a stage, and a bottom 45° dialogue bar (zero-clip .k-chamfer)
   with the speaker tab on its top edge and ONE nowrap button row [Auto] [ข้าม ESC] [ต่อไป SPACE].
   NOVA talks from an INCOMING HOLOLINK card on the right while No.37 listens (dimmed) on the left;
   anyone else stands on the left, lit, with their mood face in the speaker tab. SYS lines are narration (no actor).
   Kept for the old code: the box is still .vnbox with one <p> (typeOn types into it) and the buttons keep data-a snext/sskip/sauto. */
const HS_ROLE={nova:'AI ประจำยาน ARK-0'};
function hsChap(){const c=S.camp,pl=c&&PLANETS[c.pi];if(pl)return`CHAPTER ${String(c.pi+1).padStart(2,'0')} · ${pl.id.toUpperCase()}`;return S.isTut?'PROLOGUE':'ARK-0'}
function hsName(who){return who===SYS?TX('ระบบ'):who==='nex'?TX('เน็กซ์คอร์'):who===NOVA?'NOVA':who==='c37'?TX('หมายเลข 37'):who==='?'?TX('คำสั่งของคุณ'):CARDS[who]?CARDS[who].n:String(who)}
/* TUM 16 Dec: story characters blink now and then. A character blinks when it has a closed-eye frame drawn on the same canvas as its art (HS_BLINK). */
const HS_BLINK={c37:'art/heroes/c37_half_blink.webp'};/* TUM 16 Dec 17:48: half-body No.37 + blink, the same art as the Control Room */
function hsActSrc(id){if(id==='c37')return'art/heroes/c37_half.webp';const s=heroImg(id,{full:1});return s?String(s).split('#')[0]:null}
function hsActor(id,cls){const src=hsActSrc(id);return`<div class="hs-act ${cls||''}" key="${id}">${src?`<img src="${src}" alt="" draggable="false">${HS_BLINK[id]?`<img class="hs-blink" src="${HS_BLINK[id]}" alt="" draggable="false">`:''}`:heroArt(id,{full:1})}</div>`}
function hsHolo(m){return`<div class="hs-holo k-chamfer k-chamfer--all"><div class="hs-hh"><span>● INCOMING HOLOLINK</span><span>ARK-0 AI</span></div><div class="hs-ring">${novaAv(m)}<i class="hs-scan"></i></div><div class="hs-wave">${[8,18,24,12,22,16,24,10,18,14,20,8].map((h,k)=>`<i style="--h:${h}px;--d:${k*70}ms"></i>`).join('')}</div></div>`}
function hsView(s,who,txt){const ln=s.lines[s.i],mood=ln[2],n=s.lines.length,ch=who==='?',last=s.i>=n-1;
 const face=!ch&&AVM[who]&&mood&&who!==NOVA?`<img class="hs-face" src="${avSrc(who,mood)}" alt="" draggable="false">`:'';
 const role=HS_ROLE[who]?`<span class="hs-role">${E(TX(HS_ROLE[who]))}</span>`:'';
 const stage=ch||who===SYS?'':who===NOVA?hsActor('c37','listen')+hsHolo(mood):hsActor(who,'lit');
 const pd=`<div class="hs-pd">${s.lines.map((_,k)=>`<i class="${k<s.i?'d':k===s.i?'n':''}"></i>`).join('')}</div>`;
 const body=ch?`<p>${E(cRep(TX(txt)))}</p><div class="hs-chs">${ln[2].map((o,k)=>`<button class="k-btn k-btn--secondary hs-chb" data-a="choose" data-k="${k}"><b>${E(TX(o[0]))}</b><span>${E(TX(o[2]))}</span></button>`).join('')}</div>`
  :`<div class="hs-txt"><p>${E(cRep(TX(txt)))}</p></div>${pd}`;
 const btns=ch?'':`<div class="hs-acts"><button class="k-btn k-btn--secondary sauto ${P.autoDlg?'on':''}" data-a="sauto" aria-pressed="${P.autoDlg?'true':'false'}">Auto ${P.autoDlg?'✓':'▶'}</button><button class="k-btn k-btn--secondary" data-a="sskip">${TX('ข้าม')}<span class="k-keycap hs-kl">ESC</span></button><button class="k-btn k-btn--primary" data-a="snext">${last?TX('ไปกันเลย!'):TX('ต่อไป')} ▸<span class="k-keycap">SPACE</span></button></div>`;
 const sbg=ch?'':storyBg(s),tone='hs-t-'+(who==='nex'?'evil':who===SYS||ch?'sys':who===NOVA?'nova':'cast');
 return`<section class="vnscene hstory ${tone} ${ch?'choice':''} ${sbg?'sbg':''}"><div class="vnbg"${sbg?` style="background-image:url(art/bg/story/${sbg}.webp)"`:''}></div><i class="hs-scrim"></i>
 <header class="hs-top"><div class="hs-loc k-chamfer"><i></i><b>COMMS LINK</b> ${E(hsChap())}</div><div class="hs-sig"><span>ENCRYPTED · </span>LINE ${s.i+1} / ${n}</div></header>
 <div class="hs-stage" key="${s.i}">${stage}</div>
 <div class="hs-dock"><div class="hs-tab k-chamfer">${face}<b>${E(hsName(who))}</b>${role}</div><div class="vnbox hs-box k-chamfer"><div class="hs-main">${body}</div>${btns}</div></div></section>`}
/* Space/Enter = next line, Esc = skip (the keycaps on the buttons). Ignored while a button/field has focus (its own click fires). */
if(typeof window!=='undefined'&&window.addEventListener)window.addEventListener('keydown',e=>{if(S.screen!=='story'||!S.story||e.repeat||e.ctrlKey||e.metaKey||e.altKey)return;const a=document.activeElement;if(a&&/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(a.tagName))return;const ln=S.story.lines[S.story.i];if(!ln||ln[0]==='?')return;
 if(e.code==='Space'||e.key==='Enter'){e.preventDefault();act('snext',{})}else if(e.key==='Escape'){e.preventDefault();act('sskip',{})}});
/* blink: closed-eye frame for 130 ms every 2.5-5.5 s, sometimes a double blink (same rhythm as No.37 on the bridge, js/c37.js) */
if(typeof window!=='undefined'&&window.setTimeout&&typeof document!=='undefined')(function hsBlink(){setTimeout(()=>{const a=S.screen==='story'&&!document.hidden&&document.querySelectorAll('#app .hs-act .hs-blink');
 if(a&&a.length){const on=v=>a.forEach(e=>e.parentNode.classList.toggle('bl',v));on(true);setTimeout(()=>on(false),130);if(Math.random()<.2)setTimeout(()=>{on(true);setTimeout(()=>on(false),120)},300)}hsBlink()},2500+Math.random()*3000)})();
