/* TUM 12 Dec (wording doc "สรุปจบเทิร์น"): one line, 1.5 s, at the end of each turn, in the cue slot (never over the cards).
     end of our turn:   "ดาเมจ 31,700 · ต่อดาว 2/3 · ⚡ เหลือ 1"
     end of enemy turn: "ปัดป้องได้ 2/3 · PERFECT 2 · โดน 6"   (cards-only first floor: "🛡 ทีมกันให้ · โดน 6")
   startCounter / startAssault / echoHit (30-combat-live) feed it. */
const tsFoeHp=F=>F.foes&&F.foes.length>1?F.foes.reduce((a,x)=>a+Math.max(0,x.hp||0),0):Math.max(0,F.foe.hp||0);
const tsEN=()=>typeof LANG!=='undefined'&&LANG!=='th';
function tsHit(F,res){if(!F||F.ph!=='assault'||res==null)return;F.asR=(F.asR||0)+1;if(res!=='miss')F.asOK=(F.asOK||0)+1;if(res==='perfect')F.asPF=(F.asPF||0)+1}
function tsCtrEnd(F){if(!F||S.isTut||window.__auto||F.ctr0==null)return;const dm=Math.max(0,F.ctr0-tsFoeHp(F)),dk=Math.round(dm*DK).toLocaleString('en-US'),z=F.zd,en=Math.floor(F.p.en||0);F.ctr0=null;if(F.foe.hp<=0)return;
 const st=z&&z.roles?`${Math.min(z.i,z.roles.length)}/${z.roles.length}`:'';
 cue(tsEN()?`${dk} dmg${st?` · stars ${st}`:''} · ${en} ⚡ left`:`ดาเมจ ${dk}${st?` · ต่อดาว ${st}`:''} · ⚡ เหลือ ${en}`,1500)}
function tsAslEnd(F){if(!F||S.isTut||window.__auto)return;const took=Math.max(0,Math.round((F.asHp||0)-F.p.hp)),n=F.asR||0,ok=F.asOK||0,pf=F.asPF||0;F.asR=F.asOK=F.asPF=0;if(F.p.hp<=0||F.foe.hp<=0)return;
 const en=tsEN();let t;if(qteOff(F))t=en?`🛡 Team guarded · took ${took}`:`🛡 ทีมกันให้ · โดน ${took}`;else if(n)t=en?`Parried ${ok}/${n} · ${pf} PERFECT · took ${took}`:`ปัดป้องได้ ${ok}/${n} · PERFECT ${pf} · โดน ${took}`;else t=en?`Took ${took}`:`โดน ${took}`;
 setTimeout(()=>S.f===F&&cue(t,1500),200)}
