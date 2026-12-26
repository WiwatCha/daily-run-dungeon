/* BLADE WAVE COMIC (TUM OK 26 Dec 2026): players did not see why their slashes turned into waves after a BREAK. The first time ever, time stops and a 3-panel comic
   tells it: the foe's shields break -> the 5 stars go into the sword -> 1 star = 1 wave. The page stays until the player holds + releases, and that first wave tears it open.
   This file is only the picture. When it opens, the input and the clock are the BW / bw* block in index.html. */
(()=>{
const A='../../art/',INK='#120a18',CR='#fff4dc',RED='#8c2a44',SEA='#2a7f9a',IND='#3d4a8f';
const ART=['fx/wave/shield.webp','fx/wave/shatter.webp','fx/wave/moon.webp','heroes/c37_duel/guard.webp','heroes/c37_duel/smirk.webp','nova/shocked.webp'];
const CSS=`#bwc,.bwt{position:fixed;overflow:hidden;pointer-events:none;z-index:20;font-family:Kanit,sans-serif}#bwc{background:rgba(26,16,40,.94)}
#bwc svg,.bwt svg{position:absolute;display:block}
#bwc .p{transform-box:fill-box;transform-origin:50% 50%;animation:bwin .3s cubic-bezier(.2,1.5,.4,1) both}@keyframes bwin{from{opacity:0;transform:scale(1.18) rotate(1.5deg)}to{opacity:1;transform:none}}
#bwc .f.n{animation:bwno .3s}@keyframes bwno{25%{transform:translateX(-10px)}75%{transform:translateX(10px)}}
.bwt>div{position:absolute;inset:0;transition:transform .55s cubic-bezier(.3,.1,.6,1),opacity .2s .38s}.bwt>div>div{position:absolute;inset:0}
@media (prefers-reduced-motion:reduce){#bwc .p,#bwc .f.n{animation:none}.bwt>div{transition:opacity .25s}}`;
let css=0,el=null,box=null,opt=null;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');
const pts=p=>p.map(q=>q.join(',')).join(' ');
const text=(s,x,y,z,w,c=INK,a='middle',ol=0)=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="800" fill="${c}" text-anchor="${a}" data-w="${w}"${ol?` stroke="${INK}" stroke-width="${ol}" paint-order="stroke" stroke-linejoin="round"`:''}>${esc(s)}</text>`;
const img=(f,x,y,w,h,t='',fit='xMidYMid slice')=>`<image href="${f[0]==='.'?f:A+f}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="${fit}" ${t}/>`;
const star=(x,y,z,r=0)=>`<image href="${A}fx/wave/shield.webp" x="${-z/2}" y="${-z/2}" width="${z}" height="${z}" transform="translate(${x} ${y}) rotate(${r})"/>`;
const bits=(x,y,z,f)=>`<svg x="${x-z/2}" y="${y-z/2}" width="${z}" height="${z}" viewBox="${f%5*112} ${(f/5|0)*112} 112 112"><image href="${A}fx/wave/shatter.webp" width="560" height="224"/></svg>`;
/* speech bubble, its tail ends at (tx,ty): out of the side when that point is beside the box, else out of the bottom */
function bub(pc,x,y,w,h,tx,ty,s,z,sh){const L=s.split('|'),v=pc?15:8,t=pc?18:9,m=y+h/2,r=Math.min(h/2-v-1,pc?34:18),R=x+w,B=y+h,cx=Math.max(x+r+t,Math.min(R-r-t,tx)),side=tx>R?1:tx<x?-1:0;
 const d=`M${x+r},${y}H${R-r}Q${R},${y} ${R},${y+r}${side>0?`V${m-v}L${tx},${ty}L${R},${m+v}`:''}V${B-r}Q${R},${B} ${R-r},${B}${side?'':`H${cx+t}L${tx},${ty}L${cx-t},${B}`}H${x+r}Q${x},${B} ${x},${B-r}${side<0?`V${m+v}L${tx},${ty}L${x},${m-v}`:''}V${y+r}Q${x},${y} ${x+r},${y}Z`;
 const o=pc?6:3,lh=z*1.28,y0=m-(L.length-1)*lh/2+z*.36;return`<path d="${d}" transform="translate(${o} ${o})" fill="${sh}"/><path d="${d}" fill="${CR}" stroke="${INK}" stroke-width="${pc?4:2.5}" stroke-linejoin="round"/>`+L.map((q,i)=>text(q,x+w/2,y0+i*lh,z,w-(pc?30:14))).join('')}
/* o: pc = the wide page (1200 x 900), else the phone page (390 x 548); foe = picture; tall = a standing captain; tx = the words */
function page(o){const pc=o.pc,X=o.tx,W=pc?1200:390,H=pc?900:548;
 const P=pc?{a:[[26,24],[548,24],[486,446],[26,446]],b:[[572,24],[1174,24],[1174,446],[510,446]],c:[[26,470],[1174,470],[1174,752],[26,752]]}
  :{a:[[10,8],[380,8],[380,150],[10,172]],b:[[10,184],[380,162],[380,338],[10,318]],c:[[10,330],[380,350],[380,474],[10,474]]};
 const panel=(id,sh,d,s)=>`<g class="p" style="animation-delay:${d}s"><polygon points="${pts(P[id])}" transform="translate(${pc?'7 7':'3.5 3.5'})" fill="${sh}"/><g clip-path="url(#bw-c${id})"><polygon points="${pts(P[id])}" fill="url(#bw-g${id})"/>${s}</g><polygon points="${pts(P[id])}" fill="none" stroke="${INK}" stroke-width="${pc?6:4}" stroke-linejoin="round"/></g>`;
 const dots=(c,a)=>`<rect width="${W}" height="${H}" fill="url(#bw-d${c})" opacity="${a}"/>`,glow=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="url(#bw-gl)"/>`;
 const nova=(x,y,r)=>`<clipPath id="bw-nv"><circle cx="${x}" cy="${y}" r="${r-1}"/></clipPath><circle cx="${x+r*.09}" cy="${y+r*.09}" r="${r}" fill="${SEA}"/><g clip-path="url(#bw-nv)">${img('nova/shocked.webp',x-r,y-r,r*2,r*2)}</g><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${INK}" stroke-width="${pc?5:3}"/>`;
 let a,b,c,f;
 if(pc){
  a=dots('r',.5)+(o.tall?img(o.foe,60,150,430,1000,'','xMidYMin meet'):img(o.foe,88,150,400,327,'transform="rotate(-9 288 310)"','xMidYMid meet'))+[[92,392,110,3],[180,414,120,2],[292,420,120,3],[392,400,110,2],[452,330,90,4]].map(q=>bits(...q)).join('')+bub(pc,52,52,404,92,262,196,X.foe.replace('|',' '),32,RED);
  b=dots('c',.45)+`<path d="M520,425C640,350 860,345 1118,190" fill="none" stroke="url(#bw-tr)" stroke-width="54" stroke-linecap="round" opacity=".6"/>`+img('heroes/c37_duel/guard.webp',832,48,367,560)+glow(1118,190,92)+star(562,402,58,-20)+star(646,372,66,12)+star(734,346,74,-8)+star(826,318,80,14)+star(1116,192,92)+bub(pc,712,44,282,112,672,104,X.nova,27,SEA)+nova(626,104,55);
  c=img('heroes/c37_duel/smirk.webp',560,352,720,480)+`<rect x="26" y="470" width="760" height="282" fill="url(#bw-fd)"/>`+bub(pc,110,488,420,84,690,540,X.me,40,IND)+star(116,668,112,-8)+text('=',206,690,64,80,'#fff','middle',10)+`<image href="${A}fx/wave/moon.webp" x="246" y="592" width="96" height="152" transform="rotate(-6 294 668)"/>`+text(X.r1,362,664,33,400,'#fff','start',9)+text(X.r2,362,714,31,400,'#ffd466','start',9);
  f=`<rect x="190" y="780" width="820" height="96" rx="20" transform="translate(6 6)" fill="#9a5a10"/><rect x="190" y="780" width="820" height="96" rx="20" fill="#ffae2b" stroke="${INK}" stroke-width="5"/>`
   +(o.touch?'':`<g transform="translate(246 792)"><path d="M0,30Q0,0 28,0Q56,0 56,30V44Q56,72 28,72Q0,72 0,44Z" fill="${CR}" stroke="${INK}" stroke-width="4"/><path d="M0,30Q0,0 28,0V30Z" fill="#12c4dc" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/></g>`)
   +text(X.go,o.touch?500:560,843,42,o.touch?560:450).replace('<text','<text class="g"')+[0,1,2,3,4].map(i=>`<path class="b" d="M${806+i*36},816h22l-8,26h-22z" fill="#d98e18" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/>`).join('');
 }else{
  a=dots('r',.5)+(o.tall?img(o.foe,206,14,170,420,'','xMidYMin meet'):img(o.foe,188,20,180,148,'transform="rotate(-8 278 90)"','xMidYMid meet'))+[[190,140,56,3],[238,146,60,2],[292,142,60,3],[346,132,52,2]].map(q=>bits(...q)).join('')+bub(pc,22,30,164,62,226,72,X.foe,18,RED);
  b=dots('c',.45)+`<path d="M20,306C120,296 220,270 356,284" fill="none" stroke="url(#bw-tr)" stroke-width="28" stroke-linecap="round" opacity=".55"/>`+img('heroes/c37_duel/guard.webp',206,172,190,290)+glow(356,284,42)+star(56,302,30,-20)+star(106,297,34,12)+star(158,290,37,-8)+star(212,281,40,14)+star(356,284,46)+bub(pc,86,192,152,62,70,224,X.nova,15,SEA)+nova(46,222,27);
  c=img('heroes/c37_duel/smirk.webp',176,322,250,170)+`<rect x="10" y="328" width="250" height="150" fill="url(#bw-fd)"/>`+bub(pc,24,352,160,38,214,378,X.me,18,IND)+star(40,428,40,-8)+text(X.r1,66,425,16.5,160,'#fff','start',5)+text(X.r2,66,449,16.5,160,'#ffd466','start',5);
  f=`<rect x="24" y="490" width="342" height="46" rx="12" transform="translate(3.5 3.5)" fill="#9a5a10"/><rect x="24" y="490" width="342" height="46" rx="12" fill="#ffae2b" stroke="${INK}" stroke-width="3.5"/>`+text(X.go,172,514,21,270).replace('<text','<text class="g"')
   +[0,1,2,3,4].map(i=>`<path class="b" d="M${104+i*28},522h20l-4,8h-20z" fill="#d98e18" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`).join('')+`<path d="M338,500v18m-8,-7l8,9l8,-9" fill="none" stroke="${INK}" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`;
 }
 const lg=(id,v,st)=>`<linearGradient id="bw-${id}" ${v}>${st.map(q=>`<stop offset="${q[0]}" stop-color="${q[1]}"${q[2]!=null?` stop-opacity="${q[2]}"`:''}/>`).join('')}</linearGradient>`,z=pc?14:8;
 const dot=(id,k)=>`<pattern id="bw-d${id}" width="${z}" height="${z}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${z/2}" cy="${z/2}" r="${pc?3:1.7}" fill="${k}"/></pattern>`;
 const defs=['a','b','c'].map(i=>`<clipPath id="bw-c${i}"><polygon points="${pts(P[i])}"/></clipPath>`).join('')+lg('ga','x1="0" y1="0" x2=".3" y2="1"',[[0,'#ffd9c9'],[.55,'#f5837f'],[1,'#a8284e']])+lg('gb','x1="0" y1="1" x2="1" y2="0"',[[0,'#174a86'],[.55,'#3fb4d8'],[1,'#d8fbff']])+lg('gc','',[[0,'#2b2a63'],[1,'#0d3350']])
  +lg('fd','',[[0,'#2b2a63'],[.72,'#2b2a63'],[1,'#2b2a63',0]])+lg('tr',`gradientUnits="userSpaceOnUse" x1="${pc?520:20}" y1="0" x2="${pc?1118:356}" y2="0"`,[[0,'#bff6ff',0],[.6,'#8fe9ff',.7],[1,'#fff']])
  +`<radialGradient id="bw-gl"><stop offset="0" stop-color="#fff" stop-opacity=".95"/><stop offset=".4" stop-color="#8fe9ff" stop-opacity=".6"/><stop offset="1" stop-color="#8fe9ff" stop-opacity="0"/></radialGradient>`+dot('r',RED)+dot('c','#1c5c94');
 return{W,H,s:`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${defs}</defs>${panel('a',RED,0,a)}${panel('b',SEA,.45,b)}${panel('c',IND,.9,c)}<g class="p" style="animation-delay:1.3s"><g class="f">${f}</g></g></svg>`}}
/* longer languages: a line that does not fit its bubble gets a smaller font */
function fit(){for(const t of el.querySelectorAll('text[data-w]')){const w=t.getComputedTextLength(),m=+t.dataset.w;if(w>m)t.setAttribute('font-size',(+t.getAttribute('font-size')*m/w).toFixed(1))}}
function place(b){if(!el)return;box=b;const k=Math.min(b[2]/opt.W,b[3]/opt.H),s=el.firstChild;el.style.cssText=`left:${b[0]}px;top:${b[1]}px;width:${b[2]}px;height:${b[3]}px`;s.style.cssText=`width:${opt.W*k}px;height:${opt.H*k}px;left:${(b[2]-opt.W*k)/2}px;top:${(b[3]-opt.H*k)/2}px`}
let nb=-1;
window.BWCOM={
 load(){for(const f of ART){const i=new Image();i.src=A+f}},
 open(o,b){this.kill();if(!css){css=1;const s=document.createElement('style');s.textContent=CSS;document.head.appendChild(s)}opt={...o,...page(o)};nb=-1;el=document.createElement('div');el.id='bwc';el.innerHTML=opt.s;document.body.appendChild(el);place(b);fit()},
 place,
 /* the charge, 0..1 */
 prog(f){if(!el)return;const n=Math.floor(Math.min(1,f)*5+1e-6);if(n===nb)return;nb=n;el.querySelectorAll('.b').forEach((q,i)=>q.setAttribute('fill',i<n?'#12c4dc':'#d98e18'));const t=el.querySelector('.g');t.textContent=n>=5?opt.tx.let:opt.tx.go},
 /* a click that was too short */
 nudge(){const f=el&&el.querySelector('.f');if(!f)return;f.classList.remove('n');void f.getBoundingClientRect();f.classList.add('n')},
 kill(){if(el){el.remove();el=null}document.querySelectorAll('.bwt').forEach(q=>q.remove())},
 /* the first wave rips the page: two halves with a torn paper edge fly apart */
 tear(){if(!el)return;const[x,y,W,H]=box,pic=el.firstChild.outerHTML,n=26,e=[],j=Math.min(W,H)/110;for(let i=0;i<=n;i++){const u=i/n;e.push([W*u,H*(.6-.2*Math.sin(Math.PI*u))+((i*7)%5-2)*j])}
  const p=a=>'polygon('+a.map(q=>q[0].toFixed(1)+'px '+q[1].toFixed(1)+'px').join(',')+')',half=(t,d)=>t?[[0,0],[W,0],...e.slice().reverse().map(q=>[q[0],q[1]+d])]:[...e.map(q=>[q[0],q[1]-d]),[W,H],[0,H]],t=document.createElement('div');t.className='bwt';t.style.cssText=`left:${x}px;top:${y}px;width:${W}px;height:${H}px`;
  t.innerHTML=[1,0].map(q=>`<div><div style="background:linear-gradient(#fff4dc,#d9c9b4);clip-path:${p(half(q,j*1.9))}"></div><div style="background:#1a1028;clip-path:${p(half(q,0))}">${pic}</div></div>`).join('');el.remove();el=null;t.querySelectorAll('.p').forEach(q=>q.style.animation='none');document.body.appendChild(t);void t.offsetWidth;
  t.children[0].style.cssText=`transform:translate(-8%,-85%) rotate(-9deg);opacity:0`;t.children[1].style.cssText=`transform:translate(6%,85%) rotate(8deg);opacity:0`;setTimeout(()=>t.remove(),700)}};
})();
