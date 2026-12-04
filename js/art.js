// ===== Original placeholder art (SVG). Final game art should be commissioned. =====
const shade=(hex,a)=>{const n=parseInt(hex.slice(1),16);let r=n>>16,g=n>>8&255,b=n&255;const t=a<0?0:255,p=Math.abs(a);r=Math.round((t-r)*p+r);g=Math.round((t-g)*p+g);b=Math.round((t-b)*p+b);return'#'+((1<<24)+(r<<16)+(g<<8)+b).toString(16).slice(1)};
const MIR=s=>`${s}<g transform="translate(200 0) scale(-1 1)">${s}</g>`;
function sysSVG(px){return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${px?` width="${px}" height="${px}"`:''}><defs><radialGradient id="sy" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#ff3d5c" stop-opacity=".5"/><stop offset="1" stop-color="#0a0f1f"/></radialGradient></defs><rect width="200" height="200" fill="url(#sy)"/>
<g fill="none" stroke="#ff4d6d" stroke-width="4"><circle cx="100" cy="100" r="62" stroke-dasharray="14 8"/><circle cx="100" cy="100" r="40"/><path d="M20 100h40M140 100h40M100 20v40M100 140v40"/></g><circle cx="100" cy="100" r="18" fill="#ff4d6d"/><circle cx="94" cy="94" r="6" fill="#fff" opacity=".7"/></svg>`}
// v59 Buff card art (tactic chip, no crew portrait): purple holo chip + one glyph per buff
function bfSVG(id,px){const k=(CARDS[id]||{}).bf,G={atk:'<path d="M100 52L136 104H114V146H86V104H64Z" fill="#fff"/>',mul:'<path d="M68 64L132 136M132 64L68 136" stroke="#fff" stroke-width="20" stroke-linecap="round"/>',crit:'<g fill="none" stroke="#fff" stroke-width="9"><circle cx="100" cy="100" r="34"/><path d="M100 46V74M100 126V154M46 100H74M126 100H154"/></g><circle cx="100" cy="100" r="9" fill="#fff"/>'}[k]||'';
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${px?` width="${px}" height="${px}"`:''}><defs><radialGradient id="bfg${k}" cx=".5" cy=".45" r=".65"><stop offset="0" stop-color="#c58bff"/><stop offset=".55" stop-color="#4a1d8a"/><stop offset="1" stop-color="#0d0820"/></radialGradient></defs><rect width="200" height="200" fill="url(#bfg${k})"/>
<g fill="none" stroke="#e2c6ff" opacity=".35"><path d="M0 40H200M0 80H200M0 120H200M0 160H200M40 0V200M80 0V200M120 0V200M160 0V200"/></g>
<path d="M100 18L118 70L172 72L129 104L146 156L100 125L54 156L71 104L28 72L82 70Z" fill="#b46cff" opacity=".55" stroke="#f1e2ff" stroke-width="3"/>
<circle cx="100" cy="100" r="78" fill="none" stroke="#e2c6ff" stroke-width="2" stroke-dasharray="6 8"/>${G}</svg>`}
function heroSVG(id,o={}){if(id===SYS)return sysSVG(o.px);if(CARDS[id]&&CARDS[id].bf)return bfSVG(id,o.px);if(id==='nex')return nexSVG(o.px);const c=CARDS[id],L=c.L,rc=ROLE[c.role].h,u=id+(o.tint?'T':'')+(o.px||''),h=L.h,hl=shade(h,.45),hd=shade(h,-.35),ln=shade(h,-.72),ey=L.eye,ol=L.o;
 const back={long:`<path d="M50 92Q44 34 100 30Q156 34 150 92L164 200L36 200Z"/>`,
  twin:`<path d="M56 94Q50 38 100 34Q150 38 144 94Z"/><path d="M60 66Q8 104 24 196Q40 150 66 114Z"/><path d="M140 66Q192 104 176 196Q160 150 134 114Z"/>`,
  pony:`<path d="M56 94Q50 38 100 34Q150 38 144 94Z"/><path d="M134 46Q200 66 182 186Q168 132 140 100Z"/>`,
  bob:`<path d="M50 104Q44 36 100 32Q156 36 150 104L154 132Q136 140 132 120L68 120Q64 140 46 132Z"/>`}[L.s];
 const ties=L.s==='twin'?`<circle cx="60" cy="70" r="7" fill="${rc}"/><circle cx="140" cy="70" r="7" fill="${rc}"/><circle cx="58" cy="68" r="2.5" fill="#fff" opacity=".8"/><circle cx="138" cy="68" r="2.5" fill="#fff" opacity=".8"/>`:'';
 const ears=L.a==='ears'?MIR(`<path d="M60 58L62 12L96 44Z" fill="url(#hr${u})"/><path d="M66 50L67 24L88 44Z" fill="${rc}" opacity=".9"/><path d="M68 44L69 30L82 43Z" fill="#fff" opacity=".5"/>`):'';
 const eye=x=>`<ellipse cx="${x}" cy="100" rx="10.5" ry="12" fill="#fff"/><ellipse cx="${x}" cy="101.5" rx="8" ry="10.5" fill="url(#ir${u})"/><ellipse cx="${x}" cy="101.5" rx="8" ry="10.5" fill="none" stroke="${shade(ey,-.7)}" stroke-width="1.2"/><path d="M${x-6} 96Q${x} 92 ${x+6} 96" stroke="${shade(ey,-.6)}" stroke-width="2.5" opacity=".5" fill="none"/><ellipse cx="${x}" cy="103" rx="3.8" ry="5.6" fill="${shade(ey,-.6)}"/>
  <ellipse cx="${x}" cy="107" rx="5.5" ry="3" fill="${shade(ey,.6)}" opacity=".6"/><ellipse cx="${x-3.2}" cy="96" rx="3.2" ry="4" fill="#fff"/><circle cx="${x+3.4}" cy="106" r="1.6" fill="#fff"/><path d="M${x+4} 93l1 2 2 1-2 1-1 2-1-2-2-1 2-1z" fill="#fff" opacity=".9"/>
  <path d="M${x-13} 97Q${x-2} 84 ${x+13} 92L${x+14} 95.5Q${x-1} 88.5 ${x-12} 100Z" fill="#2a1530"/><path d="M${x+12} 93l5-2.5" stroke="#2a1530" stroke-width="1.8" stroke-linecap="round"/>
  <path d="M${x-8} 112Q${x} 115 ${x+8} 112" stroke="#2a1530" stroke-width="1" fill="none" opacity=".55"/><path d="M${x-8} 79Q${x} 75 ${x+9} 77" stroke="${hd}" stroke-width="1.8" fill="none" stroke-linecap="round" opacity=".85"/>`;
 const acc={headset:`<path d="M58 96Q100 14 142 96" stroke="#1d2235" stroke-width="7" fill="none"/><path d="M58 96Q100 14 142 96" stroke="${rc}" stroke-width="1.5" fill="none" opacity=".8"/>`+MIR(`<rect x="46" y="84" width="18" height="30" rx="7" fill="#2a3150"/><rect x="49" y="88" width="12" height="22" rx="5" fill="#8a96b8"/><circle cx="55" cy="99" r="5" fill="${rc}"/><circle cx="55" cy="99" r="9" fill="${rc}" opacity=".25"/>`)+`<path d="M54 112Q60 132 80 134" stroke="#2a3150" stroke-width="2.5" fill="none"/><circle cx="82" cy="134" r="3.5" fill="${rc}"/>`,
  beret:`<ellipse cx="112" cy="44" rx="44" ry="15" fill="${ol}"/><ellipse cx="112" cy="40" rx="40" ry="11" fill="${shade(ol,.18)}"/><path d="M118 32l4 6 7 1-5 5 1 7-7-3-6 3 1-7-5-5 7-1z" fill="${rc}"/>`,
  visor:`<path d="M62 76L138 76L132 90L68 90Z" fill="${rc}" opacity=".32" stroke="${rc}" stroke-width="2"/><path d="M72 82h22M106 82h22" stroke="#fff" stroke-width="1.4" opacity=".7"/><circle cx="132" cy="80" r="2.5" fill="#fff"/>`,
  ribbon:`<path d="M134 56L156 42L158 70ZM134 56L114 42L112 70Z" fill="${rc}"/><path d="M134 56L150 48L151 62Z" fill="#fff" opacity=".3"/><circle cx="134" cy="56" r="5" fill="#fff"/>`,ears:''}[L.a];
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${o.px?` width="${o.px}" height="${o.px}"`:''} preserveAspectRatio="xMidYMin slice" aria-hidden="true"><defs>
 <radialGradient id="bg${u}" cx=".5" cy=".38" r=".75"><stop offset="0" stop-color="${rc}" stop-opacity=".85"/><stop offset=".55" stop-color="#1a2348"/><stop offset="1" stop-color="#0a0f1f"/></radialGradient>
 <linearGradient id="hr${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${hl}"/><stop offset=".55" stop-color="${h}"/><stop offset="1" stop-color="${hd}"/></linearGradient>
 <linearGradient id="sk${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff3ea"/><stop offset="1" stop-color="#ffd6c4"/></linearGradient>
 <linearGradient id="ir${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(ey,-.45)}"/><stop offset=".55" stop-color="${ey}"/><stop offset="1" stop-color="${shade(ey,.5)}"/></linearGradient>
 <linearGradient id="su${u}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(ol,.12)}"/><stop offset="1" stop-color="${shade(ol,-.5)}"/></linearGradient>
 <linearGradient id="me${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset=".5" stop-color="#aab4d0"/><stop offset="1" stop-color="#5d6789"/></linearGradient>
 <pattern id="hx${u}" width="20" height="17.3" patternUnits="userSpaceOnUse"><path d="M5 0h10l5 8.66-5 8.66H5L0 8.66z" fill="none" stroke="#fff" stroke-width=".8"/></pattern>
 <linearGradient id="ur${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6bd5"/><stop offset=".25" stop-color="#ffd166"/><stop offset=".5" stop-color="#6bffb8"/><stop offset=".75" stop-color="#3de0ff"/><stop offset="1" stop-color="#b86bff"/></linearGradient><clipPath id="fc${u}"><path d="M68 88Q68 124 100 143Q132 124 132 88Q132 56 100 54Q68 56 68 88Z"/></clipPath><filter id="gl${u}" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="9"/></filter></defs>
 ${o.nobg?'':`<rect width="200" height="200" fill="url(#bg${u})"/><rect width="200" height="200" fill="url(#hx${u})" opacity=".1"/><circle cx="100" cy="88" r="62" fill="${rc}" opacity=".35" filter="url(#gl${u})"/>
 <path d="M0 160L200 60" stroke="#fff" stroke-opacity=".06" stroke-width="18"/>`}
 ${c.r===3?`<circle cx="100" cy="90" r="76" fill="none" stroke="url(#ur${u})" stroke-width="3" opacity=".9"/><circle cx="100" cy="90" r="84" fill="none" stroke="url(#ur${u})" stroke-width="1" stroke-dasharray="2 6" opacity=".8"/>${[[30,40],[168,52],[24,128],[176,140],[46,20],[152,18]].map(([x,y])=>`<path d="M${x} ${y-6}L${x+1.6} ${y-1.6}L${x+6} ${y}L${x+1.6} ${y+1.6}L${x} ${y+6}L${x-1.6} ${y+1.6}L${x-6} ${y}L${x-1.6} ${y-1.6}Z" fill="#fff" opacity=".9"/>`).join('')}`:''}
 ${ears}<g fill="url(#hr${u})" stroke="${ln}" stroke-width="2.2" stroke-linejoin="round">${back}</g><g fill="#000" opacity=".18">${back}</g>${ties}
 <rect x="88" y="128" width="24" height="26" fill="url(#sk${u})"/><path d="M88 134Q100 148 112 134V128H88Z" fill="#e3a993" opacity=".55"/>
 <path d="M28 200Q32 160 70 150L86 146Q100 158 114 146L130 150Q168 160 172 200Z" fill="url(#su${u})" stroke="${shade(ol,-.78)}" stroke-width="2" stroke-linejoin="round"/><path d="M50 172Q60 162 76 160M150 172Q140 162 124 160" stroke="#fff" stroke-width="1.2" opacity=".35" fill="none"/>
 <path d="M80 147L100 168L120 147L115 139L100 155L85 139Z" fill="${shade(ol,-.6)}"/>
 ${MIR(`<path d="M28 200Q28 164 62 154L76 170Q50 178 46 200Z" fill="url(#me${u})"/><path d="M34 196Q36 172 60 162" stroke="#fff" stroke-width="1.5" fill="none" opacity=".6"/><path d="M70 162L86 186V200" stroke="${rc}" stroke-width="3" fill="none"/><path d="M70 162L86 186V200" stroke="${rc}" stroke-width="8" fill="none" opacity=".25"/>`)}
 <path d="M100 172L109 183L100 194L91 183Z" fill="${rc}"/><circle cx="100" cy="183" r="12" fill="${rc}" opacity=".3"/><path d="M100 176L104 183L100 188Z" fill="#fff" opacity=".7"/>
 <path d="M68 88Q68 124 100 143Q132 124 132 88Q132 56 100 54Q68 56 68 88Z" fill="url(#sk${u})" stroke="#8a4a46" stroke-width="1.6"/><g clip-path="url(#fc${u})"><path d="M60 50H140V84L131 83L124 97L116 81L107 95L99 79L90 96L82 81L72 95L62 88Z" fill="#eaa08f" opacity=".55"/><path d="M118 90Q134 112 110 142H140V90Z" fill="#eaa08f" opacity=".3"/></g>
 ${MIR(`<path d="M66 70Q56 112 66 146Q74 120 78 92Z" fill="url(#hr${u})" stroke="${ln}" stroke-width="1.6" stroke-linejoin="round"/>`)}
 ${MIR(eye(116))}
 <path d="M100 113L98.6 117.5L101 117.8" stroke="#d4917f" stroke-width="1.2" fill="none" stroke-linecap="round"/>
 <path d="M93 125Q100 131 107 125Q100 128 93 125Z" fill="#c4506a"/><path d="M96 126.6Q100 129.4 104 126.6" fill="#ff8fa3"/>
 ${MIR(`<ellipse cx="77" cy="116" rx="8" ry="3.6" fill="#ff8fa3" opacity=".45"/><path d="M73 117l2-3M77 117l2-3M81 117l2-3" stroke="#fff" stroke-width=".9" opacity=".7"/>`)}
 <path d="M63 94Q60 44 100 42Q140 44 137 94L131 76L124 90L116 74L107 88L99 72L90 89L82 74L72 88Z" fill="url(#hr${u})" stroke="${ln}" stroke-width="2" stroke-linejoin="round"/><path d="M86 52Q82 66 80 80M104 50Q103 62 100 74M122 56Q124 66 122 80M72 62Q70 72 70 84" stroke="${hl}" stroke-width="1.3" opacity=".75" fill="none" stroke-linecap="round"/><path d="M92 58Q88 70 88 84M114 56Q114 68 114 80" stroke="${ln}" stroke-width="1" opacity=".45" fill="none"/>
 <path d="M99 60L95 80M116 62L113 78M82 64L78 80" stroke="${hd}" stroke-width="1.2" opacity=".35"/>
 <path d="M72 62Q100 50 128 62" stroke="#fff" stroke-width="3.5" fill="none" opacity=".45" stroke-linecap="round"/><path d="M80 58Q100 52 118 57" stroke="#fff" stroke-width="1.5" fill="none" opacity=".5"/>
 ${L.ahoge?`<path d="M100 43Q106 18 122 22Q108 28 105 44Z" fill="url(#hr${u})"/>`:''}${acc}${c.r===3?`<ellipse cx="100" cy="26" rx="30" ry="7" fill="none" stroke="url(#ur${u})" stroke-width="4"/><ellipse cx="100" cy="26" rx="30" ry="7" fill="none" stroke="#fff" stroke-width="1.2" opacity=".8"/>`:''}
 ${o.tint?`<rect width="200" height="200" fill="#7c3aed" opacity=".38"/><path d="${Array.from({length:25},(_,i)=>`M0 ${i*8}h200`).join('')}" stroke="#000" stroke-width="2" opacity=".18"/><text x="100" y="190" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="900" fill="#fff" letter-spacing="6">ECHO</text>`:''}</svg>`}
// ----- enemies: dark armor, sharp silhouettes, glowing eyes -----
function botSVG(m,px){const c=m.col,u='b'+(m.id||m.k)+c.slice(1),cl=shade(c,.55),O='#04050a';
 const A=`fill="url(#ar${u})" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"`,D=`fill="url(#dk${u})" stroke="${O}" stroke-width="2.2" stroke-linejoin="round"`,B=`fill="url(#bl${u})" stroke="${O}" stroke-width="2" stroke-linejoin="round"`;
 const gl=(d,w)=>`<path d="${d}" stroke="${c}" stroke-width="${(w||2)*3.5}" opacity=".55" filter="url(#g1${u})" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${cl}" stroke-width="${w||2}" fill="none" stroke-linecap="round"/>`;
 const eye=(x,y,r)=>`<circle cx="${x}" cy="${y}" r="${r*3.2}" fill="${c}" opacity=".55" filter="url(#g2${u})"/><circle cx="${x}" cy="${y}" r="${r}" fill="url(#ey${u})"/><circle cx="${x}" cy="${y}" r="${r*.35}" fill="#fff"/>`;
 const sc=(d)=>`<path d="${d}" stroke="#fff" stroke-width=".9" opacity=".28" fill="none"/>`;
 let p='';
 if(m.k==='drone')p=`${MIR(`<path d="M24 62L84 96L78 108L18 72Z" ${D}/><ellipse cx="22" cy="64" rx="28" ry="6" fill="${c}" opacity=".3" filter="url(#g1${u})"/><ellipse cx="22" cy="64" rx="26" ry="4" fill="none" stroke="${cl}" stroke-width="1" opacity=".8"/><path d="M0 62L44 66" stroke="#cfd6e6" stroke-width="1.6" opacity=".55"/><circle cx="22" cy="64" r="5" ${A}/>
   <path d="M76 122L50 150L58 158L88 130Z" ${A}/><path d="M48 146L36 178L46 184L60 154Z" ${D}/><circle cx="40" cy="182" r="9" fill="${c}" opacity=".6" filter="url(#g2${u})"/><circle cx="40" cy="182" r="3.2" fill="#fff"/>
   <path d="M90 62L82 26L100 54Z" ${B}/>`)}
  <path d="M100 52L140 78L146 114L120 146H80L54 114L60 78Z" ${A}/><path d="M100 52L140 78L100 92L60 78Z" fill="#fff" opacity=".1"/><path d="M60 78L100 92L140 78M100 92V146M54 114L80 120M146 114L120 120" stroke="${O}" stroke-width="1.6" opacity=".8" fill="none"/>
  ${gl('M68 124L82 138H118L132 124',2)}${sc('M66 84L92 94M120 66L134 76')}
  <circle cx="100" cy="106" r="22" fill="#07080d" stroke="#2c3346" stroke-width="3"/><circle cx="100" cy="106" r="17" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="5 3"/>${eye(100,106,10)}<ellipse cx="100" cy="106" rx="2.2" ry="8" fill="#2a0008"/>
  <path d="M84 146Q80 164 88 176M116 146Q120 164 112 176" stroke="#1a1e2b" stroke-width="2.5" fill="none"/><circle cx="88" cy="177" r="2.5" fill="${c}"/><circle cx="112" cy="177" r="2.5" fill="${c}"/>`;
 if(m.k==='bug')p=`<ellipse cx="100" cy="146" rx="46" ry="32" ${D}/><path d="M60 140Q100 124 140 140M62 154Q100 140 138 154M70 166Q100 156 130 166" stroke="${O}" stroke-width="1.6" fill="none"/>
  <ellipse cx="86" cy="150" rx="6" ry="4" fill="${c}" opacity=".85" filter="url(#g1${u})"/><ellipse cx="114" cy="150" rx="6" ry="4" fill="${c}" opacity=".85" filter="url(#g1${u})"/><ellipse cx="100" cy="162" rx="5" ry="3" fill="${c}" opacity=".85" filter="url(#g1${u})"/>
  ${MIR(`<path d="M80 128L42 108L16 172" stroke="${O}" stroke-width="11" fill="none" stroke-linejoin="round"/><path d="M80 128L42 108L16 172" stroke="url(#ar${u})" stroke-width="7" fill="none" stroke-linejoin="round"/><path d="M16 172L10 190L22 174Z" ${B}/>
   <path d="M84 140L50 148L36 192" stroke="${O}" stroke-width="10" fill="none" stroke-linejoin="round"/><path d="M84 140L50 148L36 192" stroke="url(#dk${u})" stroke-width="6" fill="none" stroke-linejoin="round"/>
   <path d="M80 98L46 56" stroke="${O}" stroke-width="12" stroke-linecap="round"/><path d="M80 98L46 56" stroke="url(#ar${u})" stroke-width="8" stroke-linecap="round"/><circle cx="46" cy="56" r="6" ${A}/>
   <path d="M46 52Q12 66 26 116Q32 84 58 66Z" ${B}/><path d="M44 56Q20 72 28 108" stroke="${cl}" stroke-width="1.4" fill="none"/><path d="M44 56Q20 72 28 108" stroke="${c}" stroke-width="5" opacity=".45" filter="url(#g1${u})" fill="none"/>
   <path d="M86 80L78 58L94 74Z" ${B}/><path d="M90 116L82 140L95 128Z" ${B}/>`)}
  <path d="M68 102Q100 64 132 102L122 126H78Z" ${A}/><path d="M76 96Q100 76 124 96" stroke="#fff" stroke-width="1.2" opacity=".25" fill="none"/>${gl('M80 120H120',1.6)}
  ${eye(88,100,5.5)}${eye(112,100,5.5)}${eye(79,92,2.8)}${eye(121,92,2.8)}${eye(94,88,2.4)}${eye(106,88,2.4)}`;
 if(m.k==='bot')p=`${MIR(`<path d="M74 148L66 196H92L96 150Z" ${D}/><path d="M68 170L94 168" stroke="${O}" stroke-width="2"/><path d="M70 172L92 170L90 182L72 182Z" ${A}/>
   <path d="M36 110L28 150L46 154L54 114Z" ${A}/><path d="M22 146H54L52 180H26Z" ${D}/><rect x="30" y="178" width="16" height="16" rx="2" fill="#0b0d14" stroke="${O}" stroke-width="2"/><circle cx="38" cy="194" r="9" fill="${c}" opacity=".55" filter="url(#g2${u})"/><circle cx="38" cy="192" r="3" fill="#fff"/>${gl('M28 158H50',1.4)}
   <path d="M62 80Q32 74 24 100L36 120L66 108Z" ${A}/><path d="M36 82L22 58L50 78Z" ${B}/><path d="M28 96L8 86L30 104Z" ${B}/>${sc('M30 98Q38 84 58 84')}`)}
  <path d="M56 84H144L136 132L112 154H88L64 132Z" ${A}/><path d="M64 92H136L130 110H70Z" fill="#fff" opacity=".07"/><path d="M100 92V154M70 112L100 124L130 112" stroke="${O}" stroke-width="1.6" fill="none"/>
  <circle cx="100" cy="124" r="11" fill="#07080d" stroke="#2c3346" stroke-width="2"/>${eye(100,124,6)}${gl('M74 138L88 148M126 138L112 148',1.4)}
  <path d="M88 76H112V86H88Z" fill="#11141d" stroke="${O}" stroke-width="2"/>
  <path d="M80 46L120 46L126 70L112 84H88L74 70Z" ${A}/><path d="M100 48L92 22L100 32L108 22Z" ${B}/><path d="M80 48L120 48L122 58L78 58Z" fill="#fff" opacity=".1"/>
  <path d="M80 62H120L116 70H84Z" fill="#07080d"/>${gl('M84 66H116',2.4)}${gl('M100 66V78',2)}`;
 if(m.k==='titan')p=`${MIR(`<path d="M70 156L60 198H96L94 158Z" ${D}/><path d="M62 186H96" stroke="${O}" stroke-width="2"/>
   <path d="M24 116L12 162L40 170L50 122Z" ${A}/><path d="M6 160H46L44 184H10Z" ${D}/><path d="M8 182L2 198L14 188ZM20 184L18 200L28 188ZM32 184L36 198L40 184Z" ${B}/>${gl('M12 172H40',1.4)}
   <path d="M54 76Q18 58 6 94L14 126L58 112Z" ${A}/><path d="M24 70L12 40L38 64Z" ${B}/><path d="M40 64L36 32L54 60Z" ${B}/><path d="M12 92L0 78L16 100Z" ${B}/>${sc('M16 92Q26 70 50 74')}
   <path d="M86 66Q66 52 68 26Q76 48 92 58Z" ${B}/>`)}
  <path d="M40 84Q100 60 160 84L148 156Q100 174 52 156Z" ${A}/><path d="M50 88Q100 70 150 88L146 104Q100 90 54 104Z" fill="#fff" opacity=".08"/>
  <rect x="72" y="110" width="56" height="32" rx="5" fill="#07080d" stroke="${O}" stroke-width="2"/><rect x="76" y="114" width="48" height="24" rx="3" fill="${c}" opacity=".9" filter="url(#g1${u})"/><rect x="80" y="117" width="40" height="18" rx="2" fill="url(#ey${u})"/>
  <path d="M84 114V138M92 114V138M100 114V138M108 114V138M116 114V138" stroke="#07080d" stroke-width="3"/>${sc('M58 150L74 130M140 98L128 116')}
  <path d="M80 58L120 58L126 82L100 96L74 82Z" ${A}/><path d="M80 72L100 84L120 72L118 78L100 90L82 78Z" fill="#07080d"/>${gl('M84 75L100 85L116 75',2.4)}`;
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${px?` width="${px}" height="${px}"`:''} aria-hidden="true"><defs>
 <linearGradient id="ar${u}" x1="0" y1="0" x2=".35" y2="1"><stop offset="0" stop-color="#7c869c"/><stop offset=".3" stop-color="#3a4256"/><stop offset=".75" stop-color="#1a1e2b"/><stop offset="1" stop-color="#0c0e15"/></linearGradient>
 <linearGradient id="dk${u}" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#3b4256"/><stop offset="1" stop-color="#0a0c12"/></linearGradient>
 <linearGradient id="bl${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4f7ff"/><stop offset=".5" stop-color="#9aa4bd"/><stop offset="1" stop-color="#3d4458"/></linearGradient>
 <radialGradient id="ey${u}" cx=".45" cy=".4" r=".6"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="${cl}"/><stop offset=".75" stop-color="${c}"/><stop offset="1" stop-color="${shade(c,-.5)}"/></radialGradient>
 <filter id="g1${u}" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="2.5"/></filter><filter id="g2${u}" x="-100%" y="-100%" width="300%" height="300%"><feGaussianBlur stdDeviation="6"/></filter></defs>
 <ellipse cx="100" cy="112" rx="80" ry="70" fill="${c}" opacity=".12" filter="url(#g2${u})"/>${p}</svg>`}
// ----- villain portrait -----
function nexSVG(px){const c='#ff2448',cl='#ff8fa3',O='#04050a',gl=d=>`<path d="${d}" stroke="${c}" stroke-width="7" opacity=".55" filter="url(#ng1)" fill="none"/><path d="${d}" stroke="${cl}" stroke-width="2" fill="none"/>`;
 return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"${px?` width="${px}" height="${px}"`:''} aria-hidden="true"><defs>
 <radialGradient id="nbg" cx=".5" cy=".42" r=".7"><stop offset="0" stop-color="#5a0618"/><stop offset=".6" stop-color="#16040c"/><stop offset="1" stop-color="#050208"/></radialGradient>
 <linearGradient id="nar" x1="0" y1="0" x2=".3" y2="1"><stop offset="0" stop-color="#e6e9f2"/><stop offset=".35" stop-color="#8c93a8"/><stop offset="1" stop-color="#1a1c26"/></linearGradient>
 <linearGradient id="ndk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a2f3e"/><stop offset="1" stop-color="#07080d"/></linearGradient>
 <filter id="ng1" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="3"/></filter><filter id="ng2" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10"/></filter></defs>
 <rect width="200" height="200" fill="url(#nbg)"/><circle cx="100" cy="92" r="78" fill="none" stroke="${c}" stroke-width="1.5" stroke-dasharray="3 6" opacity=".7"/><circle cx="100" cy="92" r="64" fill="none" stroke="${c}" stroke-width="3" stroke-dasharray="40 10 6 10" opacity=".5"/>
 <circle cx="100" cy="92" r="50" fill="${c}" opacity=".25" filter="url(#ng2)"/>
 ${MIR(`<path d="M66 60L30 20L48 92L64 108Z" fill="url(#ndk)" stroke="${O}" stroke-width="2"/><path d="M36 28L52 86" stroke="${c}" stroke-width="1.2" opacity=".7"/><path d="M26 200Q30 150 66 140L84 152L80 200Z" fill="url(#ndk)" stroke="${O}" stroke-width="2"/>`)}
 <path d="M100 34L138 62L134 118L100 160L66 118L62 62Z" fill="url(#nar)" stroke="${O}" stroke-width="2.4" stroke-linejoin="round"/><path d="M100 34L138 62L100 74L62 62Z" fill="#fff" opacity=".18"/>
 <path d="M66 118L100 132L134 118M100 74V160" stroke="${O}" stroke-width="1.4" opacity=".6" fill="none"/>
 ${MIR(`<path d="M70 88L94 96L92 102L70 96Z" fill="#07080d"/>`)}${gl('M72 92L92 99')}${gl('M128 92L108 99')}
 <path d="M100 48L106 58L100 68L94 58Z" fill="${c}"/><circle cx="100" cy="58" r="12" fill="${c}" opacity=".6" filter="url(#ng1)"/>
 ${gl('M100 104V124L90 134M100 124L110 134')}<path d="M90 140H110" stroke="${O}" stroke-width="2"/>
 <path d="M84 152L100 200L116 152L100 164Z" fill="url(#ndk)" stroke="${O}" stroke-width="2"/></svg>`}
// ----- swappable art slots (see art/README.md). Real illustrations override the code-drawn SVG. -----
const heroImg=(id,o={})=>{const s=(window.ART_SLOTS||{}).hero?.[id];return!s?null:typeof s==='string'?s:(o.nobg||o.full||o.tint?s.full||s.cut||s.card:s.card||s.full||s.cut)};
function heroArt(id,o={}){const s=heroImg(id,o);return s?`<img class="artimg" src="${s}" alt="" draggable="false">`:heroSVG(id,o)}
function heroSrc(id,o={}){return heroImg(id,o)||heroSVG(id,o)}
const foeImg=m=>(window.ART_SLOTS||{}).foe?.[m.id]||null;
function foeArtHTML(m){const s=foeImg(m);return s?`<img class="artimg" src="${s}" alt="">`:botSVG(m)}
function foeSrc(m){return foeImg(m)||botSVG(m,512)}
