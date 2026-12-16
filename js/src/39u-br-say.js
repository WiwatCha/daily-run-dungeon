/* Control Room speech (captain shy lines + No.37 lines): one line at a time in the Comms box. brSay(id,text,{ms,force,mood}) -> false when another line is still showing and force is not set. */
const BRSAY={el:null,t:0,w:0,until:0,anchor:null,keep:null};
function brSayBusy(){return!!BRSAY.el&&Date.now()<BRSAY.until}
function brSayHide(now){const b=BRSAY.el;if(!b)return;clearTimeout(BRSAY.t);clearInterval(BRSAY.w);BRSAY.el=null;BRSAY.until=0;
 if(BRSAY.anchor)BRSAY.anchor.classList.remove('blush');BRSAY.anchor=null;const k=BRSAY.keep;BRSAY.keep=null;
 /* the Comms box goes back to NOVA (or hides again on phones when NOVA had nothing to say) */
 if(k&&b.isConnected){b.className=k.cls;delete b.dataset.who;const im=b.querySelector('img'),sm=b.querySelector('small'),tb=b.querySelector('b');if(im&&k.src)im.setAttribute('src',k.src);if(sm&&k.sm!=null)sm.innerHTML=k.sm;if(tb&&k.tb!=null)tb.innerHTML=k.tb}}
/* TUM 15 Dec (UI AAA, UI-07 option A): Control Room lines no longer float near the characters. They play in the one Comms box
   at the bottom left (the NOVA panel): its avatar and name switch to whoever talks (captain / No.37 / NOVA), then it goes back to
   NOVA. PC: bottom left under the stage. Phone portrait: the slim strip above the commander panel. Never over a face. */
function brSay(id,text,o={}){if(typeof document==='undefined'||!document.body||document.body.dataset.view!=='bridge'||document.hidden)return false;
 if(brSayBusy()&&!o.force)return false;brSayHide(true);
 const box=document.querySelector('#app .br-nova');if(!box)return false;
 const c37=id==='c37',nm=c37?TX('หมายเลข 37'):CARDS[id]?CARDS[id].n:id,av=avSrc(id,o.mood||(c37?'smile':'shy')),im=box.querySelector('img'),sm=box.querySelector('small'),tb=box.querySelector('b');
 const keep={cls:box.className,src:im&&im.getAttribute('src'),sm:sm&&sm.innerHTML,tb:tb&&tb.innerHTML};
 box.classList.add('msg','say');box.dataset.who=c37?'c37':'cap';box.setAttribute('role','status');
 if(im&&av)im.setAttribute('src',av);if(sm)sm.innerHTML=c37?'COMMANDER NO.37':`CAPTAIN · <i>${E(nm)}</i>`;if(tb)tb.textContent=text;
 reAnim(box,'in');
 const ms=o.ms||3400;BRSAY.el=box;BRSAY.keep=keep;BRSAY.until=Date.now()+ms;
 const an=c37?document.querySelector('#app .br-c37'):document.querySelector(`#app .br-mate[data-id="${id}"]`);if(an&&!c37){an.classList.add('blush');BRSAY.anchor=an}
 BRSAY.t=setTimeout(()=>brSayHide(),ms);
 /* leave the bridge, or the screen is redrawn -> state cleared at once (never carried to another screen) */
 BRSAY.w=setInterval(()=>{if(document.body.dataset.view!=='bridge'||!box.isConnected)brSayHide(true)},200);
 return true}
if(typeof window!=='undefined'){window.brSay=brSay;window.brSayBusy=brSayBusy;
 let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>brSayHide(true),50)})}

/* TUM 15 Dec (photo: Scarlet's win line over the planet panel on the STARLIGHT CHIP screen): the fight's speaker box #bark is a
   fixed overlay placed for the fight. When the screen is not the fight any more, its line moves into a small bubble placed on
   empty space of that page (anything with text, an image, a button or a painted box counts as taken); no free spot = not shown. */
function pgOcc(G,W,H){const cols=Math.ceil(W/G),rows=Math.ceil(H/G),o=new Uint8Array(cols*rows),app=document.getElementById('app');
 const mark=(r,p)=>{const a=Math.max(0,Math.floor((r.left-p)/G)),b=Math.max(0,Math.floor((r.top-p)/G)),c=Math.min(cols-1,Math.floor((r.right+p)/G)),d=Math.min(rows-1,Math.floor((r.bottom+p)/G));for(let y=b;y<=d;y++)if(a<=c)o.fill(1,y*cols+a,y*cols+c+1)};
 const paint=cs=>(cs.backgroundImage&&cs.backgroundImage!=='none')||(cs.backgroundColor&&!/rgba\(.*,\s*0\)|transparent/.test(cs.backgroundColor))||parseFloat(cs.borderTopWidth)+parseFloat(cs.borderLeftWidth)>0;
 /* TUM 16 Dec (bubble over the planet panel's frame on the chip screen): chamfered frames are drawn by ::before/::after, so their box counts too */
 const pseu=e=>{for(const k of ['::before','::after']){const p=getComputedStyle(e,k);if(p.content&&p.content!=='none'&&paint(p))return true}return false};
 const all=app?[app,...app.querySelectorAll('*')]:[],rg=document.createRange();for(const e of all){if(e===app)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>H||r.right<0||r.left>W)continue;
  if(r.width>=W*.92&&r.height>=H*.6)continue;/* full-page wrappers and backdrops */
  const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.05)continue;
  /* text: only where the glyphs are (a heading's box runs the full width, its words do not) */
  for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){rg.selectNodeContents(n);for(const q of rg.getClientRects())mark(q,G)}
  if(/^(IMG|SVG|CANVAS|BUTTON|INPUT|VIDEO|IFRAME|svg)$/.test(e.tagName)||e.matches('[data-box],.k-glass')||paint(cs)||pseu(e))mark(r,G)}
 return{o,cols,rows}}
function pgSayHide(){const b=pgSay.el;if(!b)return;clearTimeout(pgSay.t);pgSay.el=null;b.classList.add('out');setTimeout(()=>b.remove(),300)}
function pgSay(av,name,text,ms,dark,view){pgSayHide();if(!text)return false;const W=innerWidth,H=innerHeight,G=W>=900?8:6,M=8,b=document.createElement('div');
 b.className='brsay pg'+(dark?' c37':'');b.setAttribute('role','status');b.innerHTML=`${av?`<img src="${av}" alt="">`:''}<div><b>${E(name)}</b><span>${E(text)}</span></div>`;b.style.cssText='left:0;top:0;visibility:hidden';document.body.appendChild(b);
 const{o,cols,rows}=pgOcc(G,W,H),S2=new Int32Array((cols+1)*(rows+1));
 for(let y=0;y<rows;y++){let run=0;for(let x=0;x<cols;x++){run+=o[y*cols+x];S2[(y+1)*(cols+1)+x+1]=S2[y*(cols+1)+x+1]+run}}
 const m=Math.ceil(M/G),sat=Math.ceil((parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sat'))||0)/G);let best=null,mw='';
 /* natural width first, then narrower (more lines) for long lines on phones */
 for(const w of ['',150,124]){b.style.maxWidth=w?w+'px':'';const bw=Math.ceil((b.offsetWidth+4)/G),bh=Math.ceil((b.offsetHeight+4)/G);let bd=1e9;
  for(let y=Math.max(m,sat);y+bh<=rows-m;y++)for(let x=m;x+bw<=cols-m;x++){if(S2[(y+bh)*(cols+1)+x+bw]-S2[y*(cols+1)+x+bw]-S2[(y+bh)*(cols+1)+x]+S2[y*(cols+1)+x])continue;
   const d=y*G+Math.abs((x+bw/2)*G-W*.62)*.35;if(d<bd){bd=d;best=[x*G+2,y*G+2]}}
  if(best){mw=b.style.maxWidth;break}}
 if(!best){b.remove();return false}
 b.style.cssText=`left:${best[0]}px;top:${best[1]}px${mw?';max-width:'+mw:''}`;pgSay.el=b;pgSay.view=view;pgSay.t=setTimeout(pgSayHide,Math.max(1500,ms));return true}
function barkHandoff(view){if(typeof document==='undefined'||!document.getElementById)return;if(pgSay.el&&pgSay.view!==view)pgSayHide();
 const el=document.getElementById('bark');if(!el||!el.classList||!el.classList.contains('on')||view==='fight')return;
 const left=(el.until||0)-Date.now();el.classList.remove('on');clearTimeout(bark.t);if(left<900||document.body.dataset.view==='bridge')return;
 const im=el.querySelector('.bav img'),nm=el.querySelector('.bb b'),tx=el.querySelector('.bb span');
 setTimeout(()=>pgSay(im?im.getAttribute('src'):'',nm?nm.textContent:'',tx?tx.textContent:'',left,el.classList.contains('nv')||/37/.test(nm?nm.textContent:''),view),60)}
if(typeof window!=='undefined')addEventListener('scroll',()=>{if(pgSay.el)pgSayHide()},true);
