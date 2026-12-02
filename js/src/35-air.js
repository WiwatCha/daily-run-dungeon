// ===== v2 (8B): Launch / Flurry / Pound — every card gets one move, separate from its role =====
// launch: foe airborne 4s (boss 2.5s), counter timer pauses so the foe can't attack. flurry: while airborne AIR+1 (max 3), +20% per AIR, +1s air.
// pound: while airborne SLAM ×(1.3+.2·AIR), Break +(2+AIR), foe lands. Off-air every card works as normal.
const MV={},MVI={launch:['⤴','Launch','ยกศัตรูลอย'],flurry:['≋','Flurry','ต่อ AIR +20%'],pound:['⤓','Pound','ทุบ SLAM!']};
'neptune sedna makemake titan triton ganymede rhea miranda granite charon quaoar linda'.split(' ').forEach(k=>MV[k]='launch');
'mercury eris vesta pallas io ariel callisto umbriel tempest scarlet haumea ceres europa'.split(' ').forEach(k=>MV[k]='flurry');
'pluto uranus jupiter phobos amalthea riptide vesper hyperion solaris saturn titania enceladus'.split(' ').forEach(k=>MV[k]='pound');
const airUp=F=>!!F&&(F.airT||0)>0&&!F.foe.stun,AIRT=F=>F.type==='boss'?2.5:4,AIRMAX=3;
const mvBadge=id=>{const m=MV[id];return m?`<span class="mvb mv-${m}" title="${MVI[m][1]}: ${TX(MVI[m][2])}">${MVI[m][0]}</span>`:''};
const airBonus=(F,id)=>airUp(F)&&(MV[id]==='flurry'||MV[id]==='pound');
// before applyCard: returns {m:damage mult, brk:extra Break, slam}
function airPre(F,id){const mv=MV[id],o={m:1,brk:0,slam:0};if(!airUp(F))return o;
 if(mv==='flurry'){F.air=Math.min(AIRMAX,(F.air||0)+1);F.airT+=1;o.m=1+.2*F.air;o.fl=F.air}
 else if(mv==='pound'){const a=F.air||0;o.m=1.3+.2*a;o.brk=2+a;o.slam=1;o.air=a;F.airT=0;F.air=0}
 F.dirty=1;return o}
function airPost(F,id,o){const foe=F.foe;
 if(MV[id]==='launch'&&!foe.stun&&foe.hp>0&&inCounter(F)){const was=airUp(F);F.airT=Math.max(F.airT||0,AIRT(F));if(!was)F.air=0;F.dirty=1;S.log.push(`<b>⤴ LAUNCH!</b> ${TX('ศัตรูลอย')} ${AIRT(F)} ${TX('วิ ไม่โจมตี')}`);
  if(!window.__auto){bigText('LAUNCH!','blue',TX('ศัตรูลอย! ลง ≋ Flurry ต่อ AIR แล้วปิดด้วย ⤓ Pound'));try{tone(330,.25,'sine',.08,880)}catch(e){}}}
 else if(o.fl){S.log.push(`<b>≋ AIR ${o.fl}</b> +${o.fl*20}%`);if(!window.__auto)FX.bigNum(`≋ AIR ${o.fl} · +${o.fl*20}%`,'gold')}
 else if(o.slam){S.log.push(`<b>⤓ SLAM!</b> ×${o.m.toFixed(1)} Break +${o.brk}`);if(!window.__auto){bigText('SLAM!','red',`×${o.m.toFixed(1)} · Break +${o.brk}`);FX.flash&&FX.flash('#c86bff',.4);const a=document.getElementById('app');if(a){a.classList.remove('slamq');void a.offsetWidth;a.classList.add('slamq');setTimeout(()=>a.classList.remove('slamq'),520)}try{SFX.crit()}catch(e){}}}}
// called from tick: true = airborne (counter timer paused)
function airTick(F,dt){if(!(F.airT>0))return false;if(F.foe.stun){F.airT=0;F.air=0;F.dirty=1;return false}F.airT-=dt;if(F.airT<=0){F.airT=0;F.air=0;F.dirty=1;if(!window.__auto)FX.bigNum(TX('ศัตรูตกถึงพื้น'),'blue');return false}return true}
function airUI(F){const el=document.getElementById('airb');if(!el)return;const up=airUp(F);el.classList.toggle('on',up);if(!up)return;const i=el.querySelector('i');if(i)i.style.width=Math.min(100,F.airT/(AIRT(F)+AIRMAX)*100)+'%';const t=el.querySelector('em');const s=`${F.airT.toFixed(1)}${TX(' วิ')}`;if(t&&t.textContent!==s)t.textContent=s;const d=el.querySelector('u');const ds='●'.repeat(F.air||0)+'○'.repeat(AIRMAX-(F.air||0));if(d&&d.textContent!==ds)d.textContent=ds;const sl=document.getElementById('slot');if(sl)sl.classList.toggle('air',up)}
const airBar=()=>`<div class="airbar" id="airb"><b>⤴ AIRBORNE</b><span><i></i></span><em></em><u></u></div>`;
