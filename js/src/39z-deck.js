/* ===== Explore: ONE CONTROLLER (TUM OK 24 Dec 2026) =====
   The same space game-pad as in the fight (js/deck.js), under the map on phones and in the slim right column on PC, so walking a planet and fighting use one picture.
   Input is unchanged (39x-explore.js): drag anywhere on the left half = fly, tap anywhere on the right half = slash. The pad only shows it.
   Near a boss gate / crew / shortcut the star button turns into the action button (phones); on PC the SPACE bar says it. ?deck=0 (kept per tab) = the HUD before it.
   Not used on phones held sideways and on the two-wing PC layout. */
const EXDK={on:(()=>{let v=EX_Q.get('deck');try{if(v!=null)sessionStorage.setItem('deck',v);else v=sessionStorage.getItem('deck')}catch(e){}return v!=='0'})()&&typeof window!=='undefined'&&!!window.DECK,d:null,root:null,tag:null,act:null,k:'',nk:'',near:null,pr:null};
/* height of the phone's own top bar (?safe=62 = test) */
function exSafT(){const q=EX_Q.get('safe');if(q!=null)return+q||0;if(!EXDK.pr){const d=EXDK.pr=document.createElement('div');d.style.cssText='position:fixed;left:0;top:0;width:0;visibility:hidden;pointer-events:none;padding-top:env(safe-area-inset-top,0px)';document.body.appendChild(d)}return EXDK.pr.offsetHeight||0}
/* what stands ahead, read from the card the map already builds (#exnear / #exps) */
function exDkNear(x,ph){if(EXNEAR<0)return null;const o=x.o[EXNEAR];if(!o||o.done)return null;const c=document.querySelector(ph?'#exps .ex-ps':'#exnear .ex-card');if(!c)return null;const im=c.querySelector('img'),q=s=>{const e=c.querySelector(s);return e?e.textContent.trim():''},ac=['boss','rift','crew'].includes(o.t),lk=o.t==='boss'&&exLock(x);
 return{o,ac,lk,img:im?im.getAttribute('src'):'',ic:(EXI[o.t]||EXI.fight)[0],nm:TX(o.nm||(EXI[o.t]||EXI.fight)[1]),tx:q('small'),
  big:TX({fight:'ศัตรู!',gate:'ศัตรู!',elite:'หัวหน้า!',crew:'ลูกเรือ!',boss:'บอส!',rift:'ทางลัด!',rest:'ค่ายพัก',chest:'หีบ!',core:'จุดอ่อน!'}[o.t]||'ศัตรู!'),act:ac?TX(lk?'ผนึก':{boss:'สู้!',rift:'บินลัด',crew:'ช่วย!'}[o.t])+(lk?` ${exSeals(x)}/3`:''):''}}
function exDeck(v,x,run,W,F,ph){const on=EXDK.on&&(ph||exWideOn());v.classList.toggle('dkm',on);if(!on){if(EXDK.d){EXDK.d.el.remove();EXDK.d=null;EXDK.root=null}if(EXDK.tag){EXDK.tag.remove();EXDK.act.remove();EXDK.tag=null}v.dkh=0;return}
 if(EXDK.root!==v||!EXDK.d||!EXDK.d.el.isConnected||EXDK.ph!==ph){if(EXDK.d)EXDK.d.el.remove();if(EXDK.tag){EXDK.tag.remove();EXDK.act.remove()}EXDK.root=v;EXDK.ph=ph;EXDK.k='';EXDK.d=DECK.make(ph?F:v);
  EXDK.tag=document.createElement('div');EXDK.tag.className='ex-dktag';EXDK.tag.hidden=true;F.appendChild(EXDK.tag);EXDK.act=document.createElement('button');EXDK.act.type='button';EXDK.act.className='ex-dkact';EXDK.act.dataset.a='exgo';EXDK.act.hidden=true;(ph?F:v).appendChild(EXDK.act)}
 const w=innerWidth,h=innerHeight,near=exDkNear(x,ph),carry=run.cst?run.cst.n|0:0,cap=hCap(),nova=EXNV.split('|');let s,D,X,Y,col;
 if(ph){s=Math.min(w/402,.34*h/232,1.5);D=232;X=0;col=w}else{const r=F.getBoundingClientRect();X=Math.round(r.right);col=w-X;s=Math.min(col/480,h*.66/720);D=720}Y=Math.round(h-D*s);
 const k=[w,h,s,X].join();if(EXDK.k!==k){EXDK.k=k;v.style.setProperty('--dks',s.toFixed(4));v.style.setProperty('--dkh',Math.round(D*s)+'px');v.style.setProperty('--dsf',(ph?exSafT():0)+'px');v.dkh=ph?Math.round(D*s):0;EXST.sk=null;
  if(ph){const a=DECK.phone(col/s),b=document.getElementById('exslb'),put=(e,p,d)=>{if(e)Object.assign(e.style,{left:(p[0]-d/2)*s+'px',top:Y+(p[1]-d/2)*s+'px',width:d*s+'px',height:d*s+'px'})};put(b,a.slash,a.slash[2]);put(EXDK.act,a.star,a.star[2]+6)}else{const b=DECK.pc(col/s,0).bar;Object.assign(EXDK.act.style,{left:X+b[0]*s+'px',top:Y+b[1]*s+'px',width:b[2]*s+'px',height:b[3]*s+'px'})}}
 const act=near&&near.ac?near:null,ab=EXDK.act,id=act&&!act.lk?String(act.o.id):'';if(ab.dataset.o!==id){ab.dataset.o=id;ab.hidden=!id;ab.setAttribute('aria-label',act?act.act:'')}
 const lean=EXP&&EXP.stick?[EXP.dx,EXP.dy]:[0,0];
 EXDK.d.draw({pc:ph?0:1,x:X,y:Y,s,W:col/s,map:1,tut:0,hp:run.hp,max:run.max,hurt:0,av:'art/captains/c37/stoic.webp',crew:hTeam().map(i=>({src:heroImg(i),n:TX((CARDS[i]||{}).n||''),pr:1,on:0,sk:''})),n:carry,nmax:3,ult:cap?{src:`art/captains/${cap}/ready.webp`,n:0,of:6,rdy:0}:0,lean,
  near:near?{top:TX('ข้างหน้า'),big:near.big}:null,act:act?{t:act.act,lock:act.lk?1:0}:null,scr:near?{img:near.img,ic:near.img?'':near.ic,a:near.nm,b:near.tx}:nova[1]?{img:`art/nova/${nova[0]}.webp`,nv:1,b:TX(nova.slice(1).join('|'))}:null,
  bar:{on:act&&!act.lk?1:0,t:act?act.lk?act.nm+' · 🔒 '+act.act:act.act.replace('!','')+' · '+act.nm:TX('พุ่งตัว')},
  lab:{move:TX('ขยับ'),moveK:'WASD / '+TX('คลิกค้าง'),carry:TX('ดาวที่พก'),slash:TX('ฟัน'),sl2:TX('ฟันก่อน = ได้เปรียบ'),star:act&&act.lk?'':TX(ph&&act?'แตะปุ่มนี้':'ใช้ตอนสู้')}});
 /* phones: a small sign under the feet of what is ahead, never over its head */
 const T=EXDK.tag,tk=ph&&near?near.o.id+near.nm+near.tx:'';if(EXDK.nk!==tk||T.hidden!==!tk){EXDK.nk=tk;T.hidden=!tk;if(tk){T.className='ex-dktag t-'+near.o.t;T.innerHTML=`<b>${E(near.nm)}</b><small>${E(near.ac&&!near.lk?TX('กดปุ่ม')+' '+near.act:near.tx)}</small>`}}
 if(tk){let px=null,py=0;if(EX3.on&&EX3.sc){const o=near.o,r=EX3.sc.el.getBoundingClientRect(),q=EX3.sc.project(o.x,o.y,EX3.sc.hAt(o.x,o.y));px=r.left+q[0];py=r.top+q[1]+(near.ac?26:14)}else{const e=v.querySelector(`#exw [data-o="${near.o.id}"]`),q=e&&(e.querySelector('img')||e);if(q){const r=q.getBoundingClientRect();px=(r.left+r.right)/2;py=r.bottom+4}}
  if(px!=null){const tw=T.offsetWidth,th=T.offsetHeight;T.style.transform=`translate(${Math.max(8,Math.min(w-tw-8,px-tw/2)).toFixed(1)}px,${Math.max(80*s+(v.dkh?exSafT():0),Math.min(Y-th-10,py)).toFixed(1)}px)`}}}
