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
