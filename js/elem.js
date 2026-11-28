// ===== ELEMENTS & FIELDS (v11) =====
// 7 elements. Cycle: fire > wind > earth > thunder > water > fire (+30%).
// Light and dark beat each other (+30%). Light also beats earth, thunder, fire (+10%). Dark also beats wind, water (+10%).
// A field (stage element) gives +10% to the player's characters of that element (enemies get no field bonus).
const ELEM={
 fire:{n:'ไฟ',i:'🔥',c:'#ff5a36',f:'ลานเพลิง'},
 wind:{n:'ลม',i:'🌪️',c:'#4fe0a0',f:'หุบพายุ'},
 earth:{n:'ดิน',i:'⛰️',c:'#d29a55',f:'ซากหินผา'},
 thunder:{n:'สายฟ้า',i:'⚡',c:'#ffd23d',f:'ทุ่งสายฟ้า'},
 water:{n:'น้ำ',i:'💧',c:'#3db9ff',f:'เขตน้ำวน'},
 light:{n:'แสง',i:'☀️',c:'#fff0a0',f:'วิหารแสง'},
 dark:{n:'มืด',i:'🌙',c:'#b48cff',f:'ดินแดนเงา'}};
const ELIDS=Object.keys(ELEM);
const ELBEAT={fire:{wind:1.3},wind:{earth:1.3},earth:{thunder:1.3},thunder:{water:1.3},water:{fire:1.3},
 light:{dark:1.3,earth:1.1,thunder:1.1,fire:1.1},dark:{light:1.3,wind:1.1,water:1.1}};
// defaults only: a card or foe that already has el keeps it
const EL_DEFAULT={mercury:'wind',uranus:'wind',pluto:'dark',eris:'dark',charon:'dark',phobos:'dark',neptune:'water',sedna:'water',europa:'water',triton:'water',
 ceres:'earth',makemake:'earth',haumea:'earth',jupiter:'thunder',quaoar:'thunder',io:'fire',pallas:'fire',vesta:'fire',titan:'light',saturn:'light'};
const EL_FOE={hornet:'wind',reaper:'earth',x9:'fire',varuna:'dark',goliath:'earth',raven:'wind',mars:'fire',gonggong:'water',orcus:'dark'};
for(const id in CARDS){if(!CARDS[id].el)CARDS[id].el=EL_DEFAULT[id]||ELIDS[[...id].reduce((a,ch)=>a+ch.charCodeAt(0),0)%7]}
for(const m of [...MOBS,...ELITES])if(!m.el)m.el=EL_FOE[m.id]||'dark';
const EL={cur:null,
 mul:(a,d)=>!EL.off&&a&&d&&ELBEAT[a]&&ELBEAT[a][d]||1,
 field:e=>e&&EL.cur&&e===EL.cur?1.1:1,
 badge:(e,cls)=>!EL.off&&e&&ELEM[e]?`<span class="elb ${cls||''}" style="--ec:${ELEM[e].c}" title="ธาตุ${ELEM[e].n}">${ELEM[e].i}</span>`:'',
 tag:e=>e&&ELEM[e]?`<span class="eltag" style="--ec:${ELEM[e].c}">${ELEM[e].i} ${ELEM[e].n}</span>`:'',
 // text for advantage of attacker element a against defender d
 adv:(a,d)=>{const m=EL.mul(a,d);return m>1?'+'+Math.round((m-1)*100)+'%':''},
 chart:()=>`<div class="elchart"><div class="elcyc">${['fire','wind','earth','thunder','water'].map(e=>EL.tag(e)).join('<b>›</b>')}<b>›</b>${EL.tag('fire')}</div><div class="sub">ชนะทาง +30% · ${EL.tag('light')} กับ ${EL.tag('dark')} ชนะทางกันเอง +30%</div><div class="sub">${EL.tag('light')} ชนะ ดิน สายฟ้า ไฟ +10% · ${EL.tag('dark')} ชนะ ลม น้ำ +10%</div><div class="sub">สนามธาตุ: ตัวละครฝั่งเราที่ธาตุเดียวกับสนาม แรงขึ้น +10%</div></div>`};
window.ELEM=ELEM;window.EL=EL;
