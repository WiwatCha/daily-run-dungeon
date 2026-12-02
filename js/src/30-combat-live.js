function cardFly(c,o){try{if(window.__auto||!document.body||!document.body.animate)return;const card=document.querySelector('#app .hand .card.go');const tgt=c.role==='atk'?document.getElementById('slot'):document.querySelector('#app .php');if(!card||!tgt)return;
 const a=card.getBoundingClientRect(),b=tgt.getBoundingClientRect(),g=card.cloneNode(true);card.style.visibility='hidden';g.classList.add('cfly');g.classList.remove('go');g.removeAttribute('data-a');g.disabled=true;
 Object.assign(g.style,{position:'fixed',left:a.left+'px',top:a.top+'px',width:a.width+'px',height:a.height+'px',margin:0,zIndex:80,pointerEvents:'none'});
 const stp=document.createElement('b');stp.className='cstamp';stp.textContent=TX('ใช้แล้ว!');g.appendChild(stp);document.body.appendChild(g);
 const dx=b.left+b.width/2-(a.left+a.width/2),dy=(c.role==='atk'?b.top+b.height*.45:b.top+b.height/2)-(a.top+a.height/2);
 g.animate([{transform:'translate(0,0) scale(1)',filter:'brightness(1)',opacity:1},{transform:'translate(0,-34px) scale(1.18)',filter:'brightness(1.6)',opacity:1,offset:.35},{transform:`translate(${dx}px,${dy}px) scale(.2) rotate(${c.role==='atk'?14:-10}deg)`,filter:'brightness(3)',opacity:.1}],{duration:700,easing:'cubic-bezier(.55,0,.7,.2)'}).onfinish=()=>{g.remove();if(c.role!=='atk')meHit(c.role,o)}}catch(e){}}
function meHit(role,o){const el=document.querySelector('#app .php');if(!el)return;const r=el.getBoundingClientRect(),def=role==='def',col=def?'#3db9ff':(o.heal?'#4fe08f':'#ffd166');
 const ov=document.createElement('div');ov.className='mefx '+(def?'def':'sup');Object.assign(ov.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px','--mc':col});
 ov.innerHTML=`<i class="mering"></i><b class="metx">${def?`🛡 +${o.blk||0} ${TX('โล่ทีมเรา!')}`:o.heal?`✚ +${o.heal} HP ${TX('ทีมเรา!')}`:o.aux==='buff'?TX('⬆ ทีมเราแรงขึ้น!'):TX('✦ ทีมเราได้บัฟ!')}</b>`+Array.from({length:10},(_,k)=>`<i class="mep" style="--x:${Math.random()*100}%;--d:${k*45}ms">${def?'◆':'✚'}</i>`).join('');
 document.body.appendChild(ov);setTimeout(()=>ov.remove(),1300)}
const dScroll=()=>setTimeout(()=>{const h=document.getElementById('dcoll');if(h&&h.scrollIntoView)h.scrollIntoView({block:'start',behavior:'smooth'})},60),dTop=()=>setTimeout(()=>{const t=document.querySelector('#app .tteam');if(t&&t.scrollIntoView)t.scrollIntoView({block:'start',behavior:'smooth'})},60);
function discardCard(idx){const F=S.f;if(!F||S.isTut||S.busy||S.screen!=='fight')return;const {p}=F,id=p.hand[idx];if(!id)return;if((F.dcd||0)>F.time){SFX.deny();return}F.dcd=F.time+3;p.hand.splice(idx,1);p.ch.splice(idx,1);delete pmod(p)[id];delete pjam(p)[id];p.disc.push(id);enAdd(.5);F.refill=Math.max(F.refill,.25);SFX.click();if(!window.__auto)FX.bigNum('DISCARD +0.5⚡','blue');render()}
async function playCard(idx){const F=S.f,{p,foe,r}=F,id=p.hand[idx],ts=tutStep();if(!id)return;const c=CARDS[id];
 if(ts&&ts.need!=='free'&&ts.need!==id){SFX.deny();return}if(!inCounter(F)||(p.en||0)<ecost(p,id)){SFX.deny();return}const md=pmod(p)[id];p.en-=ecost(p,id);if(1){const add=c.role==='atk'?(CAMMO.atk+(CK().ammo||0)):0,m0=GUN.ammo;GUN.ammo=Math.min(gunMag(),GUN.ammo+add);if(!window.__auto&&GUN.ammo>m0)setTimeout(()=>S.f===F&&FX.bigNum(`+${GUN.ammo-m0} AMMO`,'gold'),120)}if(c.role==='atk'&&!S.isTut){const was=F.exp>0;F.exp=3.5;if(!was&&!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum('EXPOSED ×2.5','gold'),550)}
 S.busy=true;S.playing=idx;render();if(c.r>=1&&!window.__auto){SFX.banner();await FX.skillBanner('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,c.sk,ROLE[c.role].h)}
 const res=md==='over'?'perfect':'good',m=md==='over'?1.5:1;// v42: no QTE on card play (Counter phase); OVERCHARGED = x1.5 + perfect crit
 if(c.role==='atk')p.lastHero=id;p.hand.splice(idx,1);p.ch.splice(idx,1);const cs=csOf(id);p.critC=CRIT.base+(res==='perfect'?CRIT.perfect:0)+cs.crc;p.critD=CRIT.dmg+cs.crd;const o=applyCard(p,foe,id,r,m*styM());delete pmod(p)[id];delete pjam(p)[id];p.critC=0;if(c.role==='atk')F.mom=Math.min(5,(F.mom||0)+1);if(c.role==='sup'&&F.sty&&F.sty.k==='tactician'){const tb=F.sty.t>1?3:2;F.lim+=tb;enAdd(.3);S.log.push(`TACTICIAN +${tb} ${TX("วิ")}`)}p.disc.push(id);
 if(c.role==='sup'&&capFx('sup'))addSync(capFx('sup'));if(CK().ovc){F.ovc=(F.ovc||0)+1;if(F.ovc>=3){F.ovc=0;enAdd(1);S.log.push('<b>OVERCLOCK!</b> Energy +1');if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum('OVERCLOCK!','gold'),300)}}if(o.link){F.chain=(F.chain||0)+1;addSync(Math.round((10+8*(F.chain-1))*(1+cs.lnk)));dprog('link')}else F.chain=0;
 const boost=(o.link&&c.lk.e.en||0);if(boost)enAdd(boost);
 if(foe.hp>0)addBreak((c.role==='atk'?(o.link?2:1)+(CK().brk||0)+(res==='perfect'?1:0):o.link?1:0));
 S.log.push(`<b>${c.n}</b>${res==='perfect'?' PERFECT':''}${o.link?` LINK ×${F.chain}!`:''}${o.dealt?` ${TX("โจมตี")} ${o.dealt}`:''}${o.blk?` ${TX("โล่")} ${o.blk}`:''}${o.heal?` ${TX("ฟื้น")} ${o.heal}`:''}${boost?TX(' เร่งชาร์จทีม'):''}${c.e.buff?TX(' ทีมแรงขึ้น'):''}`);
 cardFly(c,o);const hits=(c.e.hits||1)+(o.link&&c.lk.e.hits?c.lk.e.hits:0);FX.roleFx(c.role,{dealt:o.dealt,blk:o.blk,heal:o.heal,hits,list:o.hl,adv:o.em>1,perfect:res==='perfect',aux:c.e.buff?'buff':c.e.en?'en':c.e.draw?'draw':null});
 if(c.role==='atk'){SFX.swish();o.hl.forEach((h,i)=>setTimeout(h[1]?SFX.crit:i===o.hl.length-1&&res==='perfect'?SFX.impact:SFX.big,110+i*110))}if(o.crits)S.log.push(`CRITICAL ×${o.crits}!`);else if(c.role==='def'){SFX.shield();if(o.dealt)setTimeout(SFX.big,300)}else{SFX.magic();if(o.heal)SFX.heal()}
 if(o.link){setTimeout(SFX.link,90);S.linkPop=F.chain}if(o.em>1){S.elPop=EL.adv(c.el,foe.el);S.log.push(`${ELEM[c.el].i} ${TX("ธาตุชนะทาง! ดาเมจ")} ${S.elPop}`)}if(res==='perfect'&&Math.random()<.35)bark(id,c.q);
 F.idle=0;F.refill=Math.max(F.refill,.45);if(ts)tutAdvance();S.busy=false;S.playing=null;barkCheck();check()||render()}
async function syncStrike(){const F=S.f,{p,foe}=F;if(S.run.sync<100||S.busy)return;{const t=tutStep();if(t&&t.need!=='sync'){SFX.deny();return}if(t)tutAdvance()}S.busy=true;render();const id=(UNL().cap&&capId())||p.lastHero||p.hand.find(k=>CARDS[k].role==='atk')||'mercury',c=CARDS[id];SFX.sync();
 await FX.cutIn('cut'+id,heroSrc(id,{px:512,nobg:1}),c.n,'ULTIMATE!');bark(id,c.q);
 const res=await doQTE('slash',{dir:'dr',any:1,label:TX('ปลดพลัง! ปัดทิศไหนก็ได้'),color:'#ffd166'});
 FX.ultimate&&FX.ultimate();SFX.finish();bigText('ULTIMATE!','gold',c.sk);let tot=0;const em=EL.mul(c.el,foe.el)*EL.field(c.el)*(csOf(id).s5?1.1:1)*(1+csOf(id).atk),pct=(F.type==='boss'?.28:F.type==='fight'?.5:.4)*(1+.006*(lvl(id)-1)),per=Math.max(1,Math.round(foe.max*pct*QM[res]*em/5.5));if(em>1)S.elPop=EL.adv(c.el,foe.el)||'+10%';
 for(let k=0;k<5;k++){await sleep(k?120:380);const last=k===4,d=hit(p,foe,last?Math.round(per*CRIT.dmg):per);tot+=d;FX.hitFoe(d,'p','atk',{crit:last,dx:last?0:(k-1.5)*40});(last?SFX.crit:SFX.big)();hpUI();if(foe.hp<=0)break}
 if(foe.hp>0)addBreak(Math.ceil((foe.bmax||0)/2));S.run.sync=0;F.chain=0;S.log.push(`<b>ULTIMATE</b> ${TX("ของ")}${c.n} ${TX("รวม")} ${tot} ${TX("ดาเมจ!")}`);F.idle=0;S.busy=false;barkCheck();check()||render()}
const hpUI=()=>{const F=S.f,fi=document.querySelector&&document.querySelector('#app .foeinfo');if(!F||!fi)return;const i=fi.querySelector('.ehp'),n=fi.querySelector('.hpn');if(i)i.outerHTML=ehp(F.foe,F.type);ehpLag();if(n)n.textContent=dHP(F.foe.hp)+' / '+dHP(F.foe.max)};
function bigText(t,cls,sub){if(window.__auto||typeof document==='undefined'||!document.body.appendChild)return;const d=document.createElement('div');d.className='bfx '+cls;d.innerHTML=`<i class="bsl"></i><b>${t}</b>${sub?`<small>${E(sub)}</small>`:''}`;document.body.appendChild(d);setTimeout(()=>d.remove(),1200);
 if(cls!=='blue'){const a=document.getElementById('app');if(a&&a.classList){a.classList.remove('shk');void a.offsetWidth;a.classList.add('shk')}}}
function bark(id,txt,mood){if(window.__auto||!id||!(CARDS[id]||AVM[id])||typeof document==='undefined')return;const el=document.getElementById('bark');if(!el||!el.classList)return;const av=mood&&avSrc(id,mood);el.innerHTML=`<i class="bav ${av?'avm':''}">${av?`<img class="artimg" src="${av}" alt="" draggable="false">`:heroArt(id)}</i><div class="bb"><b>${id==='c37'?TX('หมายเลข 37'):CARDS[id].n}</b><span>${E(TX(txt))}</span></div>`;const fm=document.querySelector('.stage .hpm,.hpm');if(fm&&fm.getBoundingClientRect){const r=fm.getBoundingClientRect();el.style.top=Math.max(8,Math.round(r.bottom+6))+'px'}el.classList.remove('on');void el.offsetWidth;el.classList.add('on');clearTimeout(bark.t);bark.t=setTimeout(()=>el.classList.remove('on'),2800)}
// v21 comedy barks with expression avatars: No.37 or the active captain heroine, picked by event, throttled
function gag(ev,ch){const F=S.f;if(!F||S.isTut||window.__auto)return;const now=Date.now();if(ev!=='low'&&ev!=='win'&&now-(gag.t||0)<7000)return;if(Math.random()>(ch??1))return;const c=capId(),cap=c&&AVM[c]&&c!=='c37'?c:null,who=cap&&Math.random()<.6?cap:'c37',L=GAG[who==='c37'?'c37':'cap'][ev];if(!L)return;gag.t=now;const [m,t]=pickL(L);setTimeout(()=>bark(who,t,m),ev==='win'?300:0)}
const deckHero=()=>{if(!S.f||!S.f.p)return 'mercury';const d=S.f.p.deck.filter((v,i,a)=>a.indexOf(v)===i);return d[Math.floor(Math.random()*d.length)]};
const pickL=a=>a[Math.floor(Math.random()*a.length)];
function barkCheck(){const F=S.f;if(!F||S.isTut)return;const {p,foe}=F;if(!F.bh&&foe.hp>0&&foe.hp<foe.max*.5){F.bh=1;bark(deckHero(),pickL(BARK.half))}else if(!F.bl&&p.hp>0&&p.hp<p.max*.3){F.bl=1;if(Math.random()<.6)gag('low');else bark(deckHero(),pickL(BARK.low))}}
// ----- real-time clock: energy refills, enemy acts when its bar fills -----
const heavyNext=F=>{const f=F.foe;if(S.isTut||f.stun||!willAttack(f))return false;if(f.charged)return true;if(f.mvs)return!!curMv(f).hv;const ev=F.type==='boss'&&f.hp<f.max*.5?2:3;return((F.atkN||0)%ev)===ev-1};
const tGrade=()=>{const F=S.f;if(!F||!isFinite(F.lim))return['',0];if(F.od)return['C',0];const q=(F.lim-F.time)/F.lim;return q>.5?['S',150]:q>.25?['A',75]:['B',25]};
const nextT=foe=>{const b=foe.base||6;if(foe.pat){const x=curMv(foe);return x.a?b:x.d?b*.75:b*.65}return b};
function initClock(){const F=S.f;if(!F||F.clock)return;F.clock=1;F.time=0;F.rage=55;F.sty=null;F.lim=S.isTut?Infinity:F.opt&&F.opt.lim||TLIM[F.type]||60;F.mom=0;F.cc=0;F.atkN=0;F.od=0;F.idle=0;F.refill=0;F.foeLock=0;F.foe.t=0;F.foe.T=WIND;F.phN=0;F.p.mod={};F.p.jam={};startCounter(F)}
const aNum=F=>(F.type==='fight'?1:2)+(Math.random()<.5?1:0);// enemy combo length for the next ASSAULT (shown as intent during COUNTER)
function startCounter(F){if(!F)return;F.ph='counter';F.phT=S.isTut&&S.tut!=null?Infinity:CTR_T+(CK().ctrT||0);F.nextN=S.isTut?1:aNum(F);const g=CTR_EN+(F.carry||0);F.carry=0;enAdd(g);
 if(!window.__auto&&F.phN++)bigText('COUNTER!','gold',`+${g}⚡ · ${TX('เล่นการ์ดได้ทันที ไม่ต้องกด QTE')}`);F.dirty=1}
function startAssault(F,n){if(!F)return;F.ph='assault';F.aN=n||F.nextN||1;F.p.jam={};F.foe.t=0;F.foe.T=WIND;F.dirty=1;if(!window.__auto)bigText(TX('ศัตรูบุก!'),'red',`×${F.aN} · ${TX('ปัดป้องตามจังหวะ')}`)}
function deckFx(F,res){const p=F.p;if(!res||res==='good'||!p.hand.length||S.isTut&&res==='miss')return;const md=pmod(p),jm=pjam(p);
 if(res==='perfect'){const c=p.hand.filter(id=>!md[id]);if(!c.length)return;const id=pick(Math.random,c),k=pick(Math.random,Object.keys(GILD));md[id]=k;S.log.push(`<b>PARRY → ${GILD[k].n}</b> ${E(CARDS[id].n)}`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum(`✦ ${GILD[k].n}`,'gold'),450)}
 else{const c=p.hand.filter(id=>!jm[id]);if(!c.length)return;const id=pick(Math.random,c);jm[id]=1;S.log.push(`<b>JAMMED</b> ${E(CARDS[id].n)} +1⚡`);if(!window.__auto)setTimeout(()=>S.f===F&&FX.bigNum('JAMMED +1⚡','red'),450)}}
function tick(dt){const F=S.f;if(!F||S.screen!=='fight'||S.busy||S.paused||S.les||S.done||S.help||!F.clock)return;if(S.cHold)dt*=.5;const {p,foe}=F;if(p.hp<=0||foe.hp<=0)return;
 const ts=tutStep(),frz=ts&&ts.freeze;F.idle+=dt;if(ts&&ts.need==='shoot'&&GUN.ammo<=0){tutAdvance();F.dirty=1}if(ts&&ts.need==='fever'&&!foe.stun){tutAdvance();F.dirty=1}if(S.isTut&&S.tut!=null&&foe.hp<5)foe.hp=5;
 {if(!frz&&(S.isTut||foe.stun))enAdd(dt/enT()*(foe.stun?2:1)*(1+(CK().allChg||0)+capFx('atk')*.5));const ic=inCounter(F);for(let k=0;k<p.hand.length;k++){const v=p.ch[k]||0,cc=ecost(p,p.hand[k]),nv=!ic?0:cc?Math.min(1,(p.en||0)/cc):1;if(v<1&&nv>=1)tone(880+k*90,.07,'sine',.05);p.ch[k]=nv}}
 if(p.hand.length<HAND){F.refill-=dt;if(F.refill<=0){drawN(p,1,F.r);F.refill=.4;F.dirty=1}}
 if(!frz){F.time+=dt;
  if(foe.stun){foe.stunT-=dt;if(foe.stunT<=0){foe.stun=0;foe.inc=1;FX.setStun(false);startCounter(F)}}// FEVER skips the next ASSAULT
  else if(F.ph==='assault'){foe.t+=dt;if(foe.t>=foe.T){foe.t=0;foeAction();return}}
  else{if(!isFinite(F.phT)&&S.tut==null)F.phT=CTR_T;F.phT-=dt*(S.cHold?2:1);if(F.phT<=0)startAssault(F)}
  if(!F.od&&F.time>=F.lim){F.od=1;foe.base*=.55;foe.T=Math.min(foe.T,nextT(foe));S.log.push(`<b>OVERDRIVE!</b> ${TX("หมดเวลา")} ${E(foe.name)} ${TX("คลั่ง ตีแรง ×1.5 และถี่ขึ้น")}`);bigText('OVERDRIVE!','red',TX('หมดเวลา! ศัตรูคลั่ง'));F.dirty=1}
  if(window.__auto&&!S.isTut&&inCounter(F)){const m=window.__auto==='miss'?.5:1;F.gat=(F.gat||0)+dt*.9;while(F.gat>=1){F.gat--;const w=!foe.stun&&Math.random()<.25;foe.hp-=gunBase(F)*(foe.stun?2:w?3:1)*m*(foe.inc||1);if(w)enAdd(.2)}if(foe.hp<=0){foe.hp=0;check()||render();return}}
  if(foe.stun&&window.__auto){F.at=(F.at||0)+dt*6;while(F.at>=1&&foe.hp>0&&S.screen==='fight'){F.at--;feverTap()}if(foe.hp<=0||S.screen!=='fight')return}}
 if(F.dirty){F.dirty=0;render()}else tickUI()}
// ===== v16 commander gun: hold to fire, weak points, core interrupt, overcharge =====
const GUN={hold:false,pid:null,x:0,y:0,acc:0,ammo:10,rl:0,idle:0,n:0,touch:false,t:0};
const GUNUP={pw:[()=>TX('ความแรง'),lv=>TX('ดาเมจกระสุน +18% ต่อเลเวล')+` (+${lv*18}%)`,10],mg:[()=>TX('แม็กกาซีน'),lv=>TX('เก็บกระสุนได้มากขึ้น +2 ต่อเลเวล')+` (${8+2*lv})`,5],
 sp:[()=>TX('กระสุนพิเศษ'),lv=>[TX('ถัดไป: กระสุนเจาะเกราะ ยิงจุดอ่อนเติม BREAK มากขึ้น'),TX('มี: เจาะเกราะ · ถัดไป: กระสุนพลาสมา ดาเมจ +30%'),TX('มี: เจาะเกราะ + พลาสมา · ถัดไป: กระสุนระเบิด ทุกนัดที่ 6 แรง ×3'),TX('มีครบ: เจาะเกราะ + พลาสมา + ระเบิด')][lv],3]};
const gunCost=k=>{const lv=gunP()[k];if(lv>=GUNUP[k][2])return null;return k==='pw'?Math.round(30*Math.pow(lv+1,1.45)):k==='mg'?50*(lv+1):[120,260,450][lv]};
const gunP=()=>P.gun||(P.gun={pw:0,mg:0,sp:0}),gunMag=()=>8+2*gunP().mg,CAMMO={atk:2,def:0,sup:0},gunLv=()=>{const g=gunP();return Math.min(4,(g.pw+g.mg*1.4+g.sp*2.2)/4)},gunTot=()=>{const g=gunP();return 1+g.pw+g.mg+g.sp};
const gunTF=F=>({fight:1,elite:.8,ghost:.8,boss:.6}[F.type]||1),gunBase=F=>F.foe.max*.0009*gunTF(F)*(F.exp>0?2.5:1)*(1+.18*gunP().pw)*(gunP().sp>=2?1.3:1)*(1+(CK().gun||0));
const gunOK=()=>{const F=S.f;if(!F||S.screen!=='fight'||(S.isTut&&!['shoot','fever',undefined].includes((tutStep()||{}).need)&&S.tut!=null)||S.paused||S.done||S.help||qteOn||!F.clock||F.p.hp<=0||F.foe.hp<=0)return false;if(!F.core&&!inCounter(F))return false;return !S.busy||!!F.core};
const gunPos=ev=>{GUN.x=ev.clientX;GUN.y=ev.clientY-(GUN.touch?46:0)};
function gunDown(ev){GUN.hold=true;GUN.pid=ev.pointerId;GUN.touch=ev.pointerType==='touch';gunPos(ev);GUN.acc=1;if(ev.cancelable)ev.preventDefault()}
function hintAmmo(){gag('dry');if(!(P.tips&&P.tips.am)){P.tips=P.tips||{};P.tips.am=1;saveP()}bigText(TX('กระสุนหมด!'),'blue',TX('การ์ดโจมตี = กระสุน +2 · ปืนรีโหลดเองช้าๆ'))}
function gunUp(){if(!GUN.hold)return;GUN.hold=false;GUN.pid=null;FX.aim(0,0,false)}
function gunReset(){GUN.ammo=0;GUN.rl=0;GUN.acc=0;GUN.cd=0;GUN.idle=0;gunUp();const F=S.f;if(F){const h=hsh(String(F.foe.name||'x'));F.spot={nx:((h%7)-3)*.035,ny:-.2+((h>>>3)%5)*.05};F.wp=null;F.wpPh=-.6;F.oc=0;F.core=null;F.wpK=''}FX.wp(false);ammoUI(GUN.ammo,gunMag(),0,false)}
const rnx=()=>(Math.random()-.5)*.5,rny=()=>-.3+Math.random()*.55;
function gunStep(dt){const F=S.f;if(!F||S.screen!=='fight'){if(GUN.hold)gunUp();return}const foe=F.foe,mag=gunMag();
 if(!gunOK()){FX.aim(0,0,false);if(S.isTut)ammoUI(foe.stun?mag:GUN.ammo,mag,0,!!foe.stun);if(F.wpK&&(S.done||foe.hp<=0)){F.wpK='';FX.wp(false)}return}
 if(F.oc>0)F.oc-=dt;if(F.exp>0)F.exp-=dt;
 const sp=F.spot||{nx:0,ny:-.1};F.wpPh=(F.wpPh||0)+dt;if(F.wpPh>2.6)F.wpPh-=2.6;F.wp=F.exp>0||(F.wpPh>=0&&F.wpPh<1.1);
 const want=F.core?['core',sp.nx,sp.ny]:foe.stun?['fever',sp.nx,sp.ny]:F.wp?['weak',sp.nx,sp.ny]:null,key=want?want.join():'';if(key!==F.wpK){F.wpK=key;want?FX.wp(true,want[1],want[2],want[0]):FX.wp(false)}
 const free=F.oc>0;
 GUN.cd=Math.max(-.01,(GUN.cd||0)-dt);GUN.rl=0;if(!free&&GUN.ammo<mag&&!S.isTut){GUN.rel=(GUN.rel||0)+dt;if(GUN.rel>=.8){GUN.rel=0;GUN.ammo++}}else GUN.rel=0;
 if(GUN.hold){GUN.idle=0;const sl=document.getElementById('slot');if(sl){const r=sl.getBoundingClientRect();FX.aim(GUN.x-r.left,GUN.y-r.top,true)}
  if(GUN.cd<=0&&S.f===F&&foe.hp>0){if(!free&&GUN.ammo<=0){GUN.cd=.6;tone(260,.05,'square',.04);if(!GUN.dry||Date.now()-GUN.dry>2500){GUN.dry=Date.now();const sl=document.getElementById('slot');if(sl){const r=sl.getBoundingClientRect();FX.gunNum(GUN.x-r.left,GUN.y-r.top,'NO AMMO','core')}hintAmmo()}}else{GUN.lr=null;gunShot();GUN.cd=free||foe.stun?.26:.45;if(!free&&!(CK().deye&&(GUN.lr==='weak'||GUN.lr==='core')))GUN.ammo--}}}
 ammoUI(free?mag:GUN.ammo,mag,0,free)}
function gunShot(){const F=S.f,{p,foe}=F,sl=document.getElementById('slot');if(!sl)return;const r=sl.getBoundingClientRect(),px=GUN.x-r.left,py=GUN.y-r.top,g=gunP(),oc=F.oc>0;
 const res=FX.shoot(px,py,gunLv(),oc);GUN.lr=res;GUN.n++;if(!smp('pew',res==='weak'||res==='core'?.5:.32,res==='weak'||res==='core'?1.12:1))tone(res==='weak'||res==='core'?1500:res==='body'?880:520,.035,res?'square':'triangle',res==='body'?.025:.04);if(!res)return;
 let a=gunBase(F),kind=res;if(res!=='body'||oc||foe.stun){a*=3;if(res==='body')kind='oc'}if(F.exp>0&&kind==='body')kind='oc';
 if(g.sp>=3&&GUN.n%6===0){a*=3;kind=kind==='body'?'oc':kind;FX.flash('#ffd166',.08)}a*=foe.inc||1;
 const st0=foe.stun,b0=Math.floor(foe.brk||0);foe.hp-=a;F.gunD=(F.gunD||0)+a;
 if(res==='weak'){addSync(.5+(CK().wsync||0));addBreak(g.sp>=1?.35:.25);enAdd(.1)}else if(res==='core'&&F.core){F.core.h++;addBreak(.15)}
 if(foe.stun&&st0)feverTap(true);
 FX.gunNum(px,py,dDmg(a),kind);if(res==='core'&&F.core)FX.gunNum(px,py-30,`${F.core.h}/${F.core.need}`,'core');
 if(foe.hp<=0){foe.hp=0;gunUp();if(!S.busy)check()||render();return}hpUI();if((!st0&&foe.stun)||Math.floor(foe.brk||0)!==b0){if(S.busy)brkUI();else F.dirty=1}}
function brkUI(){const F=S.f,b=document.querySelector&&document.querySelector('#app .foeinfo .brk');if(!F||!b)return;const foe=F.foe;b.className='brk '+(foe.stun?'on':'');b.innerHTML=`<span>BREAK</span>${foe.stun?TX('<b>มึนงง!</b>'):Array.from({length:foe.bmax},(_,k)=>`<i class="${k<foe.brk?'f':''}"></i>`).join('')}`}
// ----- v16d: DANGER alarm + HP bar cracks -----
window.__danger=(s)=>danger(s);window.__GUN=GUN;
function danger(sub){if(window.__auto)return;FX.flash('#ff1a40',.35);try{const a=ac();if(a&&!P.mute){for(let i=0;i<3;i++){tone(1046,.17,'sawtooth',.07,980,i*.38);tone(698,.17,'sawtooth',.07,660,i*.38+.19)}tone(62,.9,'sine',.22,36)}}catch(e){}
 const o=document.createElement('div');o.className='danger';o.innerHTML=`<i class="dz t"></i><i class="dz b"></i><div class="dgc"><span>${sub||''}</span><b data-t="DANGER">⚠ DANGER</b></div>`;document.body.appendChild(o);setTimeout(()=>o.remove(),1900)}
const CRK=['M50 50 L22 18 L12 30 M50 50 L78 12 M50 50 L88 62 L96 54 M50 50 L60 92 M50 50 L8 70 L4 86 M30 26 L36 6','M50 50 L18 40 L4 20 M50 50 L70 6 M50 50 L94 44 M50 50 L72 90 L80 98 M50 50 L26 88 M74 30 L90 22','M50 50 L36 8 M50 50 L6 46 L14 62 M50 50 L92 26 L98 10 M50 50 L84 82 M50 50 L44 94 L30 98'];
function crackBar(el,big){if(!el||!el.getBoundingClientRect||window.__auto)return;const r=el.getBoundingClientRect();if(r.width<10)return;const d=document.createElement('div'),x=Math.round(20+Math.random()*60);d.className='crk'+(big?' big':'');
 const hh=r.height+14,cx=r.left+r.width*x/100;d.style.cssText=`left:${cx-hh*1.3}px;top:${r.top-7}px;width:${hh*2.6}px;height:${hh}px`;d.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="${CRK[Math.floor(Math.random()*CRK.length)]}"/></svg><i style="left:50%"></i>`;document.body.appendChild(d);
 el.classList.remove('shk');void el.offsetWidth;el.classList.add('shk');setTimeout(()=>d.remove(),760)}
const crkW={f:null,p:null,t:0};if(!window.__auto){const ct=setInterval(()=>{const F=S.f;if(!F||S.screen!=='fight'){crkW.f=crkW.p=null;return}const now=Date.now(),fh=F.foe.hp,ph=F.p.hp;
 if(crkW.f!=null&&crkW.f-fh>F.foe.max*.012&&now-(crkW.tf||0)>160){crkW.tf=now;crackBar(document.querySelector('#app .foeinfo .ehp'),crkW.f-fh>F.foe.max*.06)}
 if(crkW.p!=null&&ph<crkW.p&&now-(crkW.tp||0)>160){crkW.tp=now;crackBar(document.querySelector('#app .ehp.me'),crkW.p-ph>F.p.max*.12)}crkW.f=fh;crkW.p=ph},90);if(ct&&ct.unref)ct.unref()}
async function coreCut(F){if(S.isTut)return false;const foe=F.foe,need={fight:3,elite:4,ghost:4,boss:5}[F.type]||3;
 if(window.__auto){const ok=Math.random()<(window.__auto==='miss'?.1:.35);if(ok)coreWin(F);return ok}
 F.core={need,h:0};FX.mood('angry');danger(`${TX('ยิงจุดสีแดงให้โดน')} ${need} ${TX('นัด เพื่อตัดท่า!')}`);
 const T0=Date.now(),dur=F.type==='boss'?2700:3000;while(Date.now()-T0<dur&&F.core.h<need&&foe.hp>0&&S.screen==='fight'&&S.f===F)await sleep(50);
 const ok=!!F.core&&F.core.h>=need;F.core=null;F.wpK='';FX.wp(false);if(foe.hp<=0)return true;if(ok)coreWin(F);return ok}
function coreWin(F){const {p,foe}=F,d=hit(p,foe,Math.round(foe.max*.04));addBreak(3);S.log.push(`<b>${TX('ตัดท่า!')}</b> ${TX('ขัดจังหวะท่าหนัก')} ${dDmg(d)}`);
 if(!window.__auto){bigText(TX('ตัดท่า!'),'gold',`${TX('ขัดจังหวะท่าหนัก')} · ${dDmg(d)}`);FX.hitFoe(d,'p','atk',{crit:1});SFX.crit();FX.flash('#ffffff',.4);FX.mood('dazed',1500)}}
const dodgeNext=F=>{if(window.__forceUB){window.__forceUB=0;F.lastUb=1;return true}if(S.isTut||(F.atkN||0)<2||F.lastUb){F.lastUb=0;return false}const ok=Math.random()<({fight:.22,elite:.3,ghost:.28,boss:.32}[F.type]||.22);F.lastUb=ok?1:0;return ok};
async function foeAction(){const F=S.f,{p,foe,r}=F,log=s=>S.log.push(E(s)),hp0=p.hp;S.busy=true;F.nsh=0;F.psh=0;
 if(!S.isTut&&!foe.ph2&&(foe.mvs&&foe.mvs.p2||F.type==='boss')&&foe.hp<foe.max*.5){foe.ph2=1;if(foe.mvs)foe.q=[];S.log.push(`<b>PHASE 2</b> ${E(foe.name)} ${TX("เปลี่ยนรูปแบบการโจมตี!")}`);bigText('PHASE 2','red',`${foe.name} ${TX("เอาจริงแล้ว!")}`);FX.flash('#ff1a40',.4);await sleep(900)}
 render();let res=null;
 if(willAttack(foe)){const at=foe.pat?(foe.m.at||ATKTYPE[foe.m.k]||'melee'):'melee';scrollStage();FX.foeWindup(at);FX.foeMove(mvOf(foe),foe.mvs&&foe.mvs.c);SFX.charge();await sleep(320);
  const hv=window.__forceHV?(window.__forceHV=0,1):heavyNext(F);F.atkN=(F.atkN||0)+1;F.hv=hv?1:0;const ub=!hv&&dodgeNext(F);F.ub=ub?1:0;
  if(hv&&await coreCut(F)){res=null;F.hv=0;p.inc=0}
  else if(ub){const first=!(P.tips&&P.tips.dg),n={fight:1,elite:2,ghost:2,boss:3}[F.type]||1;let hh=0;FX.mood('angry');danger(TX('บล็อกไม่ได้! เตรียมปัดหลบตามลูกศรสีเขียว'));
   if(!window.__auto)await sleep(first?1500:650);setSlow(true);res=await doQTE('dodge',{n,label:TX('หลบ!'),slow:first?1.45:1,T:F.type==='boss'?700:760,onCount:a=>{hh=a}});setSlow(false);
   if(window.__auto||P.assist||!window.QX)hh=res==='miss'?0:n;if(first){P.tips=P.tips||{};P.tips.dg=1;saveP()}
   F.ubh=hh;F.ubn=n;p.blk=0;p.inc=(hh>=n?0:((n-hh)/n)*1.5)*incM();if(res==='miss')FX.mood('sneer',1200)}
  else if(hv){let n={fight:3,elite:4,ghost:4,boss:5}[F.type]+(F.type==='boss'&&foe.hp<foe.max*.5?1:0);let h=0;FX.mood('angry');setSlow(true);const sig=F.type==='boss'&&!!window.QX;if(sig)n=Math.max(2,n-2);danger(sig?TX('ท่าพิเศษบอส! ลากตัดผนึกในวงแดงตามรูป ก่อนวงทองหมด'):TX('ฟันสวนตามเส้นให้ครบ ลดดาเมจครั้งละ 20%'));FX.flash('#ff1a40',.3);if(window.__auto)await sleep(600);else{await FX.foeCharge(foe.mvs&&foe.mvs.c);await FX.foeLunge(foe.mvs&&foe.mvs.c)}
   res=await doQTE(sig?'sigil':'slashes',{n,label:sig?TX('ตัดผนึก!'):TX('ฟันสวนท่าหนัก!'),slow:(F.sty&&F.sty.k==='bastion'?1.3:1),onCount:x=>{h=x}});setSlow(false);FX.parryResult(res,at);SFX.swish();
   FX.lungeEnd(h>=n?'perfect':h>=n/2?'good':'miss');FX.mood(h>=n?'dazed':h<n/2?'sneer':'',1300);F.hvh=h;F.hvn=n;p.inc=(h>=n?0:Math.max(0,1-(sig?.8/n:.2)*h))*(foe.charged?1:F.type==='boss'&&S.camp?2:1.4)*incM()}
  else if(mvOf(foe)==='missile'&&window.QX){const n={fight:3,elite:4,ghost:4,boss:5}[F.type]||3;let hh=0;FX.parryResult('cancel');danger(TX('มิสไซล์มา! แตะยิงสกัดให้หมดก่อนถึงตัว'));if(!window.__auto)await sleep(450);
   res=await doQTE('shoot',{n,label:TX('ยิงสกัด!'),T:S.isTut?2300:1700,onCount:a=>{hh=a}});if(window.__auto||P.assist)hh=res==='miss'?0:n;p.inc=((n-hh)/n)*1.2*incM();if(res==='miss'){FX.mood('sneer',1200);gag('hurt',.5)}else if(res==='perfect')FX.mood('dazed',1000)}
  else{res=await doQTE('parry',{label:at==='ranged'?TX('ปัดกระสุน!'):TX('ปัดดาบ!'),dir:pick(Math.random,['l','r','dl','dr','u']),ranged:at==='ranged',T:S.isTut?1100:900});
  FX.parryResult(res,at);(at==='ranged'?SFX.laser:SFX.swish)();if(res==='miss'){FX.mood('sneer',1200);gag('hurt',.5)}F.nsh=0;F.psh=0;p.inc=(res==='perfect'?0:res==='good'?.5:1)*incM()}}
 else if(!S.isTut){FX.foeMove(mvOf(foe),foe.mvs&&foe.mvs.c);await sleep(420)}
 deckFx(F,res);const blk0=p.blk;if(foe.pat)enemyAct(foe,p,log);else{ghostExec(foe,p,r,log);ghostPrep(foe,r)}const absorbed=Math.max(0,blk0-p.blk);if(CK().refl&&absorbed>0&&foe.hp>0){const rd=Math.max(1,Math.round(absorbed*CK().refl));foe.hp-=rd;S.log.push(`<b>${TX('ภูผาสะท้อน!')}</b> ${rd}`);if(!window.__auto)setTimeout(()=>{FX.hitFoe(rd,'d','def');SFX.impact()},380)}
 const last=(F.aN||1)<=1;p.inc=1;if(last)p.blk=0;F.psh=0;p.buff=0;endTurn(foe);foe.t=0;if(!foe.stun){F.aN=(F.aN||1)-1;if(F.aN<=0)startCounter(F);else foe.T=F.od?BEAT*.75:BEAT}
 if(F.ub){F.ub=0;const n=F.ubn,hh=F.ubh;if(hh>=n){const perf=res==='perfect',d=hit(p,foe,Math.round(foe.max*(perf?.05:.02)));addBreak(perf?2:1);GUN.ammo=gunMag();GUN.rl=0;if(perf){F.oc=5+(CK().oc||0);F.ubp=1}
   S.log.push(`<b>${perf?'PERFECT DODGE!':TX('หลบได้!')}</b> ${TX('สวนกลับ')} ${dDmg(d)}`);if(!window.__auto){bigText(perf?'PERFECT DODGE!':TX('หลบได้!'),perf?'gold':'blue',`${TX('สวนกลับ')} ${dDmg(d)}${perf?TX(' · ปืนโอเวอร์ชาร์จ 5 วิ!'):''}`);setTimeout(()=>{FX.hitFoe(d,'p','atk',{crit:perf});SFX.impact()},200);if(perf){FX.flash('#ffffff',.45);SFX.crit()}}}
  else if(!window.__auto)bigText(TX('โดนเต็มๆ!'),'red',TX('ท่านี้บล็อกไม่ได้ ต้องหลบเท่านั้น'));res=null}
 {const gp=res==='perfect'||F.ubp;F.ubp=0;if(gp&&CK().gale){enAdd(1);GUN.ammo=Math.min(gunMag(),GUN.ammo+2);S.log.push(`<b>${TX('ก้าวพายุ!')}</b>`)}}if(res==='perfect'&&F.nsh&&!F.hv&&!F.ub){F.nsh=0;p.st.perf++;SFX.guard();S.log.push('PARRY -40%');bigText('PARRY -40%','blue','🛡 → COUNTER');res=null}
 if(res==='perfect'){F.nsh=0;p.st.perf++;dprog('perf');gag('perfect',.4);const bm=F.sty&&F.sty.k==='bastion'?1+.5*(F.cc||0):1;F.cc=0;const d=hit(p,foe,Math.round((2+Math.floor(F.time/60))*bm*(F.hv?2:1)));S.log.push(`<b>${F.hv?TX('ฟันสวนท่าหนักครบ!'):'PERFECT PARRY!'}</b> COUNTER ${d}${bm>1?` (Counter Charge ×${bm})`:''}`);FX.parry();SFX.parry();setTimeout(()=>{FX.hitFoe(d,'d','def');SFX.impact()},260);bigText('PERFECT!','gold',TX('ไม่โดนเลย · การ์ดในมือเรืองทอง!'));addBreak(F.hv?2:1);if(Math.random()<.5)bark(deckHero(),pickL(BARK.counter))}
 else if(res==='good'){const ns=F.nsh;F.nsh=0;SFX.guard();if(F.sty&&F.sty.k==='bastion'&&(F.cc||0)<3){F.cc=(F.cc||0)+1}const gt=F.hv?`${TX("ฟันได้")} ${F.hvh}/${F.hvn} ${TX("ลดดาเมจ")} ${F.hvh*20}%`:ns?TX('ลดดาเมจ 40%').replace('40','20'):TX('ลดดาเมจ 40%');S.log.push('GUARD! '+gt);bigText('GUARD!','blue',absorbed?`${TX("โล่กันได้")} ${absorbed}`:gt)}
 else if(absorbed){SFX.shield();bigText('BLOCK!','blue',`${TX("โล่กันได้")} ${absorbed}`)}
 if(p.hp<hp0){FX.me('d',hp0-p.hp);setTimeout(SFX.hurt,60);F.mom=0}F.idle=0;F.hv=0;
 const ts=tutStep();if(ts&&ts.need==='parry')tutAdvance();S.busy=false;barkCheck();check()||render()}
function feverTap(q){const F=S.f;if(!F||S.screen!=='fight'||S.paused||S.busy||S.help)return;const {p,foe}=F;if(!foe.stun||foe.hp<=0||F.taps>=FVCAP)return;F.taps++;foe.hp-=q?0:1;addSync(1);
 if(!window.__auto&&!q){FX.hitFoe(1,'x','atk',{small:1,dx:(Math.random()-.5)*170,dy:(Math.random()-.5)*90});tone(420+Math.min(F.taps,30)*28,.05,'square',.05);const c=document.getElementById('fvc');if(c)c.textContent=F.taps}
 if(F.taps===FVMAX&&!F.fmax){F.fmax=1;foe.stunT+=1;const d=hit(p,foe,4+S.run.room);if(!window.__auto){bigText('FEVER MAX!','gold',`${TX("+2 วิ · ระเบิด").replace('2','1')} ${dDmg(d)}`);FX.hitFoe(d,'p','atk',{crit:1});SFX.crit()}}
 hpUI();if(foe.hp<=0){foe.hp=0;check()||render()}}
function tutAdvance(){S.tut++;if(S.tut>=TUT.length){S.tut=null;return}const ts=TUT[S.tut],F=S.f,foe=F&&F.foe;if(ts.need==='sync')S.run.sync=100;if(ts.need==='shoot'&&GUN.ammo<3)GUN.ammo=3;if(ts.need==='fever'&&foe){foe.stun=0;foe.brk=0;addBreak(foe.bmax||3)}if(ts.need==='parry'&&foe){startAssault(F,1);foe.T=2.6}if(F&&CARDS[ts.need]){let k=F.p.hand.indexOf(ts.need);if(k<0){F.p.hand.push(ts.need);F.p.ch.push(1)}else F.p.ch[k]=1}}
const cardDis=(p,k,ts)=>S.busy||(S.isTut&&(p.ch[k]||0)<1)||!!(ts&&ts.need!=='free'&&ts.need!==p.hand[k]);
const bestCard=p=>{let b=-1,bs=-9;const foe=S.f.foe,soon=willAttack(foe)&&!foe.stun&&foe.T-foe.t<2.5;p.hand.forEach((id,k)=>{const c=CARDS[id];if((p.ch[k]||0)<1)return;let sc=(c.role==='atk'?1:c.role==='def'?(!p.blk&&(S.f.phT<2.5||soon)?2:.3):p.hp<p.max*.5?1.5:.6)+(linkReady(p,id)?1:0)+(pmod(p)[id]?.5:0);if(sc>bs){bs=sc;b=k}});return b};
function tickUI(){const F=S.f;if(!F||S.screen!=='fight')return;const {p,foe}=F,q=id=>document.getElementById(id);

 const fb=q('ftb');if(fb){const as=F.ph==='assault',f=foe.stun?foe.stunT/STUN:as?foe.t/foe.T:isFinite(F.phT)?1-F.phT/CTR_T:0;fb.style.width=(Math.min(1,Math.max(0,f))*100)+'%';fb.parentNode.classList.toggle('hot',!foe.stun&&(as?foe.T-foe.t<.8:F.phT<1.5));q('ftt').textContent=foe.stun?`${TX("มึนงงอีก")} ${Math.max(0,foe.stunT).toFixed(1)} ${TX("วิ")}`:as?`${TX('ศัตรูบุก')} ×${F.aN} · ${Math.max(0,foe.T-foe.t).toFixed(1)} ${TX("วิ")}`:isFinite(F.phT)?`${TX('สวนกลับ!')} ${Math.max(0,F.phT).toFixed(1)} ${TX("วิ")} · ${TX('ต่อไป: ศัตรูบุก')} ×${F.nextN}`:TX('สวนกลับ!')}
 const tb=q('tlb');if(tb&&isFinite(F.lim)){const rem=Math.max(0,F.lim-F.time);tb.style.width=(rem/F.lim*100)+'%';q('tlt').textContent=F.od?'OVERDRIVE':Math.ceil(rem)+TX(' วิ');tb.parentNode.classList.toggle('warn',!F.od&&rem<10);tb.parentNode.classList.toggle('od',!!F.od)}
 const ts=tutStep(),hi=!ts&&F.idle>5&&!S.busy?bestCard(p):-1;
 document.querySelectorAll('#app .hand [data-a="play"]').forEach(b=>{const k=+b.dataset.i,id=p.hand[k];if(!id)return;const dis=cardDis(p,k,ts),full=(p.ch[k]||0)>=1;if(b.disabled!==dis)b.disabled=dis;b.classList.toggle('full',full);b.classList.toggle('nen',!full);{const lr=linkReady(p,id);b.classList.toggle('ready',lr&&!dis);b.classList.toggle('lsoon',lr&&dis)}b.classList.toggle('hintme',k===hi);const cg=b.querySelector('.chg');if(cg)cg.style.setProperty('--ch',(p.ch[k]||0).toFixed(3))});
 {const eb=q('enb');if(eb){eb.style.setProperty('--en',((p.en||0)/EN_MAX).toFixed(3));const et=q('ent');if(et)et.textContent=Math.floor(p.en||0)}}
 const sb=document.querySelector('#app [data-a="sync"]');if(sb)sb.disabled=!(S.run.sync>=100&&!S.busy)}
let clockLast=0;const clockT=setInterval(()=>{const t=Date.now(),dt=Math.min(.25,(t-(clockLast||t))/1000);clockLast=t;if(window.__auto||!pageOn)return;try{tick(dt)}catch(e){console.warn('tick',e)}},100);if(clockT&&clockT.unref)clockT.unref();
function check(){const {p,foe,type}=S.f,run=S.run;
 if(p.hp<=0){if(S.isTut){p.hp=p.max;S.log.push(TX('บทเรียน: ฟื้นเลือดให้ ลองใหม่!'));return false}if(CK().rev&&!S.f.rv){S.f.rv=1;p.hp=Math.max(1,Math.round(p.max*CK().rev));S.log.push(`<b>${TX('รุ่งอรุณคืนชีพ!')}</b>`);if(!window.__auto){bigText(TX('รุ่งอรุณคืนชีพ!'),'gold',`${TX('ฟื้นเลือด')} ${p.hp}`);FX.flash('#fff3c0',.5);SFX.heal&&SFX.heal()}return false}run.hp=0;merge(p);SFX.lose();if(window.__auto)finish(false);else{S.busy=true;render();setTimeout(()=>{S.busy=false;finish(false)},600)}return true}
 if(foe.hp<=0){if(!S.isTut&&!window.__auto)P.fw=(P.fw||0)+1;const tg=tGrade();gag('win');try{window.MPL&&window.MPL.won()}catch(e){}if(!window.__auto&&tg[0])setTimeout(()=>bigText('CLEAR '+tg[0],'gold',tg[0]==='C'?TX('หมดเวลา'):`${TX("เหลือเวลา")} ${Math.ceil(S.f.lim-S.f.time)} ${TX("วิ")}`),450);if(window.__auto)FX.foeDie();else{FX.finish();SFX.finish();setTimeout(()=>{FX.foeDie();SFX.win()},420)}const after=()=>{if(S.isTut){P.tut=1;P.tutP=Math.max(P.tutP||0,1);saveP();S.screen='tutdone';render();return}
   merge(p);run.hp=p.hp;dprog('win');addScore(`${TX("ชนะ")} ${foe.name}`,{fight:100,elite:250,ghost:300,boss:600}[type]);if(tg[0]){if(tg[1])addScore(`${TX("เวลา")} ${tg[0]}`,tg[1]);S.log.push(`${TX("เคลียร์เกรด")} ${tg[0]}`)}
   if(S.camp)campWin(type);if(type==='boss'){run.room++;finish(true)}else{S.screen='reward';S.rew=rewardOpts(type);S.rewPerm=!!(S.camp&&!S.run.train&&(type==='elite'));if(S.rew.some(k=>CARDS[k].r===3)){setTimeout(SFX.ur,450);setTimeout(()=>FX.flash('#ff6bd5',.35),450)}else if(S.rew.some(k=>CARDS[k].r===2))setTimeout(SFX.rare,500);render()}};
  if(window.__auto)after();else{S.busy=true;render();setTimeout(()=>{S.busy=false;after()},1500)}return true}return false}
const merge=p=>{for(const k in p.st)S.run.st[k]+=p.st[k];for(const k in p.plays)S.run.plays[k]=(S.run.plays[k]||0)+p.plays[k]};
function rewardOpts(type){const r=R(S.seed,700+S.run.room),o=[];
 for(let n=0;o.length<3&&n<200;n++){const v=r(),rar=type==='chest'?(v<.62?1:v<.93?2:3):type==='fight'?(v<.58?0:v<.9?1:v<.985?2:3):(v<.25?0:v<.68?1:v<.93?2:3);const bi=PLANETS.map(p=>p.boss),pool=IDS.filter(k=>CARDS[k].r===rar&&(!bi.includes(k)||P.own[k]));if(!pool.length)continue;const id=pick(r,pool);if(!o.includes(id))o.push(id)}return o}
function habits(st){const a=st.atk+st.def?st.atk/(st.atk+st.def):.5,pl=st.atk+st.def+st.sup||1;return{aggr:+a.toFixed(2),linky:+Math.min(1,st.link/pl*1.6).toFixed(2)}}
function finish(alive){if(S.camp)return campFinish(alive);const run=S.run;if(S.done)return;S.done=true;EL.cur=null;
 if(alive)addScore(TX('เลือดเหลือ ×3'),run.hp*3);if(run.st.link)addScore(`LINK ${run.st.link} ${TX("ครั้ง ×15")}`,run.st.link*15);if(run.st.perf)addScore(`PERFECT ${run.st.perf} ${TX("ครั้ง ×10")}`,run.st.perf*10);
 const me={n:TX('ผีของคุณ'),h:habits(run.st),deck:run.deck.slice()};S.me=me;const r=R(S.seed,900);
 S.report=GP.map(g=>({n:g.n,win:autoBattle(me,{n:g.n,h:g.h,deck:ghostDeck(r,g.h,11,.3)},r)}));
 const cleared=Math.min(run.room,7),wins0=S.report.filter(x=>x.win).length;S.crG=[[TX('ผ่านห้อง ')+cleared+TX(' ห้อง ×20'),cleared*20],...(alive?[[TX('เคลียร์ภารกิจ'),100]]:[]),[TX('โบนัสคะแนน'),Math.round(run.score/25)],[TX('เงาของคุณชนะ ')+wins0+TX(' ครั้ง ×35'),wins0*35]];if(S.practice)S.crG=S.crG.map(([l,v])=>[l+TX(' (ซ้อม ÷2)'),Math.floor(v/2)]);P.mat.scrap=(P.mat.scrap||0)+S.crG.reduce((a,x)=>a+x[1],0);P.runs++;S.growth=[...new Set(run.deck)].map(id=>{const before=lvl(id),gain=cleared*4+(run.plays[id]||0)*2;P.xp[id]=(P.xp[id]||0)+gain;return{id,gain,before,after:lvl(id)}});saveP();
 if(!S.practice){LS.set('ddr3-run-'+S.seed,{score:run.score});LS.set('ddr3-ghost',me)}
 S.alive=alive;story(S.rift?[]:alive?ep().win:ep().lose,()=>{S.screen='end';if(S.growth.some(g=>g.after>g.before))setTimeout(SFX.lvup,300);render()})}
