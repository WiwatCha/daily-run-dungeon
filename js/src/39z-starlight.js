/* STARS CARRIED OUT OF A FIGHT (TUM 23 Dec 2026: "ดาวหลังจากจบไฟต์ยังคงเก็บได้ ... พกได้ไม่เกิน 3 ดวง", light is only decoration, no rule hangs on it).
   Win with stars still held = up to 3 fly out with No.37, circle him on the planet map and light it, and start the next fight with him as silver stars.
   State: run.cst = {n: stars carried, f: stars taken into the running fight, go: 0 none / 1 entering / 2 in the fight}. 3D look: stepStars / bakeLights in tools/three/ex3d-src.js;
   2D maps (planets 2-4, slow devices): .ex-cst in css/explore.css. The fight reads ?cst= and reports `left`. ?carry=0 turns it all off (STL in 39x-explore.js). */
function stTick(v,x,run,wd,me,dt){const c=run.cst||(run.cst={n:0,f:0,go:0});
 if(!v.querySelector('.ex-cs')){const h=`<div class="ex-cs"><b>${TX('ดาว')}</b><span>${'<i>★</i>'.repeat(STL.max)}</span></div>`,a=v.querySelector('.ex-stat'),b=v.querySelector('.ex-ptop');if(a)a.insertAdjacentHTML('beforeend',h);if(b)b.insertAdjacentHTML('beforeend',h);STL.n=-1;EXST.sk=null}
 if(STL.n!==c.n||STL.me!==me){STL.n=c.n;STL.me=me;v.querySelectorAll('.ex-cs span').forEach(p=>[...p.children].forEach((e,i)=>e.classList.toggle('on',i<c.n)));
  const o=me.querySelector('.ex-cst');if(o)o.remove();if(c.n)me.insertAdjacentHTML('afterbegin',`<span class="ex-cst n${c.n}"><u></u>${'<i></i>'.repeat(c.n)}</span>`)}
 if(dt>0&&c.got){exPop(wd,x.p[0],x.p[1]-170,`★ ${TX('พกดาวมาด้วย')} ${c.got}`,'#ffe28a');try{for(let i=0;i<c.got;i++)setTimeout(()=>smp('star',.55,Math.pow(2,(i*4)/12)),i*130)}catch(e){}c.got=0}
 /* first time only: NOVA says what the stars are for */if(dt>0&&c.n&&!P.cstT&&!(x.orbs||[]).length){STL.tip=(STL.tip||0)+dt;if(STL.tip>9){P.cstT=1;STL.tip=0;saveP()}}}
if(STL.on&&typeof addEventListener!=='undefined'){
 {const n0=exNova;exNova=function(x,run){return stN(run)&&!P.cstT&&!(x.orbs||[]).length?['happy','ดาวที่เหลือใช้ต่อไฟต์หน้าได้ค่ะ พกได้ 3 ดวง']:n0.apply(this,arguments)}}
 {const e0=exEnter;exEnter=function(o){const run=S.run;if(run&&run.cst&&!EXBUSY&&(EXFOE(o)||o.t==='crew'||o.t==='boss'))run.cst.go=1;return e0.apply(this,arguments)}}
 {const h0=hFrame;hFrame=function(q){const c=S.run&&S.run.cst;if(c&&c.go===1){c.go=2;c.f=c.n;if(c.n)q.set('cst',c.n);c.n=0}return h0.apply(this,arguments)}}
 /* registered before the fight's own handler (39s-hoard.js), so the count is in the run when that one saves. A quit fight is not counted: its stars come back */
 addEventListener('message',ev=>{const d=ev.data,c=S.run&&S.run.cst,fr=document.getElementById('hoardfr');if(!d||!c||c.go!==2||!fr||ev.source!==fr.contentWindow)return;
  if(d.t==='hoard-end'){c.go=0;c.n=c.got=d.win?Math.max(0,Math.min(STL.max,d.left|0)):0}else if(d.t==='hoard-quit'){c.go=0;c.n=c.f}})}
