/* v87 (TUM fb 10 Dec): show WHICH star ✦ will light, and the สายบุก progress next to the captain chip.
   - the star the ✦ tap would light wears a blinking rainbow ring (only while ✦ can be used right now)
   - PC (mouse, landscape): a dashed rainbow line runs from the ✦ button to that star
   - touch: a small "✦ จุดได้" tag sits beside the star instead, so no line crosses the enemy
   Drawn on its own fixed layer (#wildaim, no pointer events); re-placed at most once a frame and only when something moved. */
let waK='';
function wildAim(){if(!WILD2||window.__auto||typeof requestAnimationFrame!=='function'||wildAim.q)return;wildAim.q=1;requestAnimationFrame(()=>{wildAim.q=0;try{wildAimDo()}catch(e){}})}
function wildAimDo(){const F=S.f,z=F&&F.zd,zx=document.getElementById('zdx');let ov=document.getElementById('wildaim');
 const on=!!(z&&zx&&S.screen==='fight'&&(F.ew||0)>0&&!wildWhy(F)&&!document.getElementById('qx'));
 zx&&zx.querySelectorAll('.zst.wt').forEach(g=>{if(!on||+g.dataset.i!==z.i)g.classList.remove('wt')});
 const g=on&&zx.querySelector(`.zst[data-i="${z.i}"]`);if(!g){if(ov)ov.remove();waK='';return}g.classList.add('wt');
 const b=document.querySelector('#app .wildb,#app .wild-orb-btn'),pc=!!(typeof matchMedia==='function'&&matchMedia('(pointer:fine)').matches&&innerWidth>innerHeight),
  sp=g.querySelector('.zsp')||g,gr=sp.getBoundingClientRect(),br=b&&b.offsetWidth?b.getBoundingClientRect():null;
 const cx=gr.left+gr.width/2,cy=gr.top+gr.height/2,R=Math.round(Math.max(24,Math.min(44,gr.width*1.25)));
 const key=[z.i,cx|0,cy|0,R,br?br.left|0:'',br?br.top|0:'',pc,innerWidth,innerHeight].join();if(ov&&waK===key)return;waK=key;
 if(!ov){ov=document.createElement('div');ov.id='wildaim';ov.setAttribute('aria-hidden','true');document.body.appendChild(ov)}
 let h=`<i class="wa-r" style="left:${(cx-R).toFixed(0)}px;top:${(cy-R).toFixed(0)}px;width:${2*R}px;height:${2*R}px"></i>`;
 if(pc&&br){const bx=br.left+br.width*.5,by=br.top,dx=cx-bx,dy=cy-by,d=Math.hypot(dx,dy)||1,ex=cx-dx/d*(R+4),ey=cy-dy/d*(R+4);
  h+=`<svg class="wa-s" width="${innerWidth}" height="${innerHeight}"><defs><linearGradient id="wag" gradientUnits="userSpaceOnUse" x1="${bx.toFixed(0)}" y1="${by.toFixed(0)}" x2="${ex.toFixed(0)}" y2="${ey.toFixed(0)}"><stop offset="0" stop-color="#ffe38a"/><stop offset=".35" stop-color="#5cffb0"/><stop offset=".7" stop-color="#5cc8ff"/><stop offset="1" stop-color="#c45cff"/></linearGradient></defs><line class="wa-l" x1="${bx.toFixed(0)}" y1="${by.toFixed(0)}" x2="${ex.toFixed(0)}" y2="${ey.toFixed(0)}" stroke="url(#wag)"/><circle class="wa-d" cx="${bx.toFixed(0)}" cy="${by.toFixed(0)}" r="4"/></svg>`}
 else{const left=cx>innerWidth*.6;h+=`<b class="wa-t ${left?'lf':''}" style="${left?`right:${(innerWidth-cx+R+4).toFixed(0)}px`:`left:${(cx+R+4).toFixed(0)}px`};top:${(cy-11).toFixed(0)}px">✦ ${TX('จุดได้')}</b>`}
 ov.innerHTML=h}
if(WILD2&&typeof window!=='undefined'&&window.addEventListener)window.addEventListener('resize',()=>{waK='';wildAim()});
/* สายบุก chip beside the captain chip: 3 card icons fill per attack card, then "อีก N ใบ ✦" */
function bldChipP(F){const k=bldOf(F);if(k!=='blitz')return bldChip(F);const n=F.bN||0,left=BLD.atkN-n;
 return`<span class="chip sty bldc bldp" style="--sc:${BUILD.blitz.c}">⚔ ${TX('สายบุก')}<span class="bcs">${Array.from({length:BLD.atkN},(_,j)=>`<i class="${j<n?'on':''}"></i>`).join('')}</span><b>${TX('อีก')} ${left} ${TX('ใบ')} ✦</b></span>`}
