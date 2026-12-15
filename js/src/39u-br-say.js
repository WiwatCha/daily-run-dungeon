/* TUM 15 Dec: Control Room speech (captain shy lines + No.37 lines) must never cover a character or a menu panel.
   One small bubble at a time. Placement: an occupancy grid of the screen (character pixels from their own alpha,
   every UI box) and the free spot nearest the speaker's head wins. No free spot (cramped phones): the bubble
   becomes one slim line laid over the status line under the logo (tertiary info, back after ~3 s).
   brSay(id,text,{ms,force,mood}) -> false when another line is still showing and force is not set. */
const BRSAY={el:null,t:0,w:0,until:0,anchor:null};
function brSayBusy(){return!!BRSAY.el&&Date.now()<BRSAY.until}
function brSayHide(now){const b=BRSAY.el;if(!b)return;clearTimeout(BRSAY.t);clearInterval(BRSAY.w);BRSAY.el=null;BRSAY.until=0;
 if(BRSAY.anchor)BRSAY.anchor.classList.remove('blush');BRSAY.anchor=null;if(now){b.remove();return}b.classList.add('out');setTimeout(()=>b.remove(),300)}
/* character pixels -> grid cells (G px), padded by one cell */
function brOcc(G,W,H,skip){const cols=Math.ceil(W/G),rows=Math.ceil(H/G),o=new Uint8Array(cols*rows),heads={};
 const mark=(x0,y0,x1,y1)=>{const a=Math.max(0,Math.floor(x0/G)),b=Math.max(0,Math.floor(y0/G)),c=Math.min(cols-1,Math.floor(x1/G)),d=Math.min(rows-1,Math.floor(y1/G));for(let y=b;y<=d;y++)o.fill(1,y*cols+a,y*cols+c+1)};
 const vis=e=>{if(!e.offsetWidth)return false;const cs=getComputedStyle(e);return cs.display!=='none'&&cs.visibility!=='hidden'&&+cs.opacity>.05};
 const cv=document.createElement('canvas'),cx=cv.getContext('2d',{willReadFrequently:true});
 document.querySelectorAll('#app .br-stage img').forEach(im=>{if(!vis(im)||!im.naturalWidth)return;const r=im.getBoundingClientRect(),cw=Math.max(1,Math.ceil(r.width/G)),ch=Math.max(1,Math.ceil(r.height/G));
  let d=null;try{cv.width=cw;cv.height=ch;cx.clearRect(0,0,cw,ch);cx.drawImage(im,0,0,cw,ch);d=cx.getImageData(0,0,cw,ch).data}catch(e){}
  const key=im.dataset.id||(im.classList.contains('br-c37')?'c37':'');let top=-1,sx=0,n=0;
  for(let y=0;y<ch;y++)for(let x=0;x<cw;x++){if(d&&d[(y*cw+x)*4+3]<40)continue;const px=r.left+x*G,py=r.top+y*G;mark(px-2*G,py-2*G,px+3*G,py+3*G);
   if(top<0)top=y;if(y<=top+Math.max(2,ch*.07)){sx+=x;n++}}
  if(key)heads[key]={x:r.left+(n?sx/n:cw/2)*G,y:r.top+Math.max(0,top)*G+r.height*.07,r}});
 document.querySelectorAll('#app .br-ui button,#app .br-ui [data-box],#app .br-nav').forEach(e=>{if(e.closest('.br-stage')||e===skip||!vis(e))return;const r=e.getBoundingClientRect();if(r.width>1&&r.height>1)mark(r.left-G,r.top-G,r.right+G,r.bottom+G)});
 return{o,cols,rows,heads}}
function brSayPlace(b,id){const W=innerWidth,H=innerHeight,G=W>=900?8:6,M=8,{o,cols,rows,heads}=brOcc(G,W,H),hd=heads[id];
 b.classList.remove('dock');b.style.cssText='left:0;top:0;visibility:hidden';const bw=Math.ceil((b.offsetWidth+4)/G),bh=Math.ceil((b.offsetHeight+4)/G);
 /* summed-area table: a candidate is free when its cell sum is 0 */
 const S=new Int32Array((cols+1)*(rows+1));for(let y=0;y<rows;y++){let run=0;for(let x=0;x<cols;x++){run+=o[y*cols+x];S[(y+1)*(cols+1)+x+1]=S[y*(cols+1)+x+1]+run}}
 const sum=(x,y)=>S[(y+bh)*(cols+1)+x+bw]-S[y*(cols+1)+x+bw]-S[(y+bh)*(cols+1)+x]+S[y*(cols+1)+x];
 const hx=hd?hd.x:W/2,hy=hd?hd.y:H*.3,m=Math.ceil(M/G);let best=null,bd=1e9;
 for(let y=m;y+bh<=rows-m;y++)for(let x=m;x+bw<=cols-m;x++){if(sum(x,y))continue;
  const l=x*G,t=y*G,r=l+bw*G,btm=t+bh*G,dx=hx<l?l-hx:hx>r?hx-r:0,dy=hy<t?t-hy:hy>btm?hy-btm:0,d=Math.hypot(dx,dy*1.3)+(t>hy+60?120:0);if(d<bd){bd=d;best=[l,t,r,btm]}}
 if(best&&bd<Math.max(260,W*.28)){const[l,t,r,btm]=best;b.style.cssText=`left:${l+2}px;top:${t+2}px`;
  /* tail on the side that faces the head */
  const s=hx<l?'l':hx>r?'r':hy<t?'t':'b';b.dataset.tail=s;b.style.setProperty('--ty',Math.max(10,Math.min(btm-t-14,hy-t))+'px');b.style.setProperty('--tx',Math.max(12,Math.min(r-l-16,hx-l))+'px');return}
 /* no free spot: slim line over the status line */
 const tk=document.querySelector('#app .br-tick'),tr=tk&&tk.offsetWidth?tk.getBoundingClientRect():null;b.classList.add('dock');delete b.dataset.tail;
 const w=Math.min(tr?Math.max(tr.width,280):W-2*M,W-2*M);b.style.cssText=`left:${tr?Math.max(M,Math.min(tr.left,W-M-w)):M}px;width:${w}px;top:0;visibility:hidden`;
 const h=b.offsetHeight,top=tr?tr.top+tr.height/2-h/2:M+60;b.style.top=Math.max(M,top)+'px';b.style.visibility=''}
function brSay(id,text,o={}){if(typeof document==='undefined'||!document.body||document.body.dataset.view!=='bridge'||document.hidden)return false;
 if(brSayBusy()&&!o.force)return false;brSayHide(true);
 const c37=id==='c37',nm=c37?TX('หมายเลข 37'):CARDS[id]?CARDS[id].n:id,av=avSrc(id,o.mood||(c37?'smile':'shy')),b=document.createElement('div');
 b.className='brsay'+(c37?' c37':'');b.setAttribute('role','status');b.innerHTML=`${av?`<img src="${av}" alt="">`:''}<div><b>${E(nm)}</b><span>${E(text)}</span></div>`;
 document.body.appendChild(b);brSayPlace(b,id);b.style.visibility='';
 const ms=o.ms||3400;BRSAY.el=b;BRSAY.until=Date.now()+ms;
 const an=c37?document.querySelector('#app .br-c37'):document.querySelector(`#app .br-mate[data-id="${id}"]`);if(an&&!c37){an.classList.add('blush');BRSAY.anchor=an}
 BRSAY.t=setTimeout(()=>brSayHide(),ms);
 /* leave the bridge (or the speaker disappears) -> gone at once, never left over another screen */
 BRSAY.w=setInterval(()=>{if(document.body.dataset.view!=='bridge'||!an||!an.isConnected||!an.offsetWidth)brSayHide(true)},200);
 return true}
if(typeof window!=='undefined'){window.brSay=brSay;window.brSayBusy=brSayBusy;
 let rz;addEventListener('resize',()=>{clearTimeout(rz);rz=setTimeout(()=>brSayHide(true),50)})}

/* TUM 15 Dec (photo: Scarlet's win line over the planet panel on the STARLIGHT CHIP screen): the fight's speaker box #bark is a
   fixed overlay placed for the fight. When the screen is not the fight any more, its line moves into a small bubble placed on
   empty space of that page (anything with text, an image, a button or a painted box counts as taken); no free spot = not shown. */
function pgOcc(G,W,H){const cols=Math.ceil(W/G),rows=Math.ceil(H/G),o=new Uint8Array(cols*rows),app=document.getElementById('app');
 const mark=(r,p)=>{const a=Math.max(0,Math.floor((r.left-p)/G)),b=Math.max(0,Math.floor((r.top-p)/G)),c=Math.min(cols-1,Math.floor((r.right+p)/G)),d=Math.min(rows-1,Math.floor((r.bottom+p)/G));for(let y=b;y<=d;y++)if(a<=c)o.fill(1,y*cols+a,y*cols+c+1)};
 const paint=cs=>(cs.backgroundImage&&cs.backgroundImage!=='none')||(cs.backgroundColor&&!/rgba\(.*,\s*0\)|transparent/.test(cs.backgroundColor))||parseFloat(cs.borderTopWidth)+parseFloat(cs.borderLeftWidth)>0;
 const all=app?[app,...app.querySelectorAll('*')]:[],rg=document.createRange();for(const e of all){if(e===app)continue;const r=e.getBoundingClientRect();if(r.width<2||r.height<2||r.bottom<0||r.top>H||r.right<0||r.left>W)continue;
  if(r.width>=W*.92&&r.height>=H*.6)continue;/* full-page wrappers and backdrops */
  const cs=getComputedStyle(e);if(cs.visibility==='hidden'||+cs.opacity<.05)continue;
  /* text: only where the glyphs are (a heading's box runs the full width, its words do not) */
  for(const n of e.childNodes)if(n.nodeType===3&&n.textContent.trim()){rg.selectNodeContents(n);for(const q of rg.getClientRects())mark(q,G)}
  if(/^(IMG|SVG|CANVAS|BUTTON|INPUT|VIDEO|IFRAME|svg)$/.test(e.tagName)||e.matches('[data-box],.k-glass')||paint(cs))mark(r,G)}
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
