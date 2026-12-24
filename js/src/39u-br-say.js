/* Control Room speech (captain shy lines + No.37 lines): one line at a time in the cream bubble beside the speaker's hair (TUM 24 Dec 2026, mockup OK; layoutMates() in 40-ui.js
   gives the spot, css/bridge-b.css draws it), gone by itself. brSay(id,text,{ms,force}) -> false when another line is still showing and force is not set, or a sub-menu is open. */
const BRSAY={el:null,t:0,w:0,until:0,anchor:null};
function brSayBusy(){return!!BRSAY.el&&Date.now()<BRSAY.until}
function brSayHide(){const b=BRSAY.el;if(!b)return;clearTimeout(BRSAY.t);clearInterval(BRSAY.w);BRSAY.el=null;BRSAY.until=0;b.hidden=true;if(BRSAY.anchor)BRSAY.anchor.classList.remove('blush');BRSAY.anchor=null}
function brSay(id,text,o={}){if(typeof document==='undefined'||!document.body||document.body.dataset.view!=='bridge'||document.hidden)return false;
 if(brSayBusy()&&!o.force)return false;brSayHide();
 const root=document.querySelector('#app .bridge'),box=root&&root.querySelector('.bb-say');if(!box||root.dataset.open)return false;
 const c37=id==='c37',ms=o.ms||3400;box.dataset.who=c37?'c37':'cap';box.classList.toggle('solo',!root.querySelector('.br-mate'));box.textContent=text;box.hidden=false;reAnim(box,'in');BRSAY.el=box;BRSAY.until=Date.now()+ms;
 const an=c37?null:root.querySelector(`.br-mate[data-id="${id}"]`);if(an){an.classList.add('blush');BRSAY.anchor=an}
 BRSAY.t=setTimeout(brSayHide,ms);
 /* leave the bridge, or the screen is redrawn -> state cleared at once (never carried to another screen) */
 BRSAY.w=setInterval(()=>{if(document.body.dataset.view!=='bridge'||!box.isConnected)brSayHide()},200);
 return true}
if(typeof window!=='undefined'){window.brSay=brSay;window.brSayBusy=brSayBusy;
 let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>brSayHide(),50)})}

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
