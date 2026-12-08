// Hewie: the Paw-Shop shopkeeper (space-helmet puppy). Self-contained like c37.js.
// The game only writes <div class="hwslot"></div> where he should stand; one persistent node is moved there after each render,
// so his idle loop never restarts. The game calls HEWIE.react('buy'|'up'|'deny'|'deal') after shop actions.
// Art (art/hewie): base = kiosk with the dog painted out; body/tail/heads are layers placed on that frame (438x696).
(()=>{
 const A='art/hewie/',HEADS=['happy','excited','wow','confused','sad','angry','shock','scared','blink','smug'];
 HEADS.concat(['base','body','tail']).forEach(n=>{const i=new Image();i.src=A+n+'.webp'});
 const T=s=>typeof TX==='function'?TX(s):s,pick=a=>a[Math.floor(Math.random()*a.length)];
 const L={
  hi:['สวัสดี คุณเข้าใจที่ฉันพูดเพราะชุดอวกาศที่ฉันสวมใส่มีเครื่องแปลภาษา'],
  free:['ไปเถอะ! เธอเป็นอิสระแล้วงับ!','ไถ่ตัวสำเร็จ! ...ฮิวอี้จะคิดถึงนะ ฮือ','จริงๆ คนนี้ไม่ได้ถูกจับหรอก แค่ไม่ยอมไปจากฮิวอี้ อิอิ','ขอบคุณงับ! เงินนี้ฮิวอี้จะเอาไปไถ่ตัวคนต่อไป!'],
  greet:['โฮ่ง! ยินดีต้อนรับสู่ Paw-Shop งับ!','มาแล้วเหรอ! ฮิวอี้คิดถึงจะแย่!','ผู้บัญชาการ~ วันนี้จะช้อปอะไรดีงับ'],
  idle:['โฮ่ง! สินค้าดีราคาพิเศษ!','ซื้อเลยงับ ไม่ซื้อเดี๋ยวฮิวอี้งับขาเลยนะ!','ของดีขนาดนี้ หางฮิวอี้กระดิกเองเลยอะ','Galaxy Coinเยอะขนาดนั้น เก็บไว้ทำไมงับ~ มาช้อปกัน!','ฮิวอี้ไม่ได้ตื๊อนะ... แค่มองตาปริบๆ เฉยๆ','ลดราคาให้เพราะหน้าตาดีหรอกนะ อย่าบอกใครล่ะ!','อยากได้อะไรบอกฮิวอี้ได้เลยงับ'],
  tap:['อย่าจิ้มหัวสิ! ...จิ้มอีกทีก็ได้ อิอิ','หมวกนี้กันรังสี ไม่ได้กันความน่ารักนะ','ลูบหัวฟรี แต่ของในร้านไม่ฟรีน้า~','โฮ่ง! ตกใจหมด นึกว่ามาซื้อของ','จิ้มครบร้อยครั้ง... ก็ไม่ได้ส่วนลดหรอกงับ แบร่~'],
  buy:['โฮ่งงง! ลูกค้าคนโปรดของฮิวอี้!','ตาถึงมาก! ขอเลียมือหนึ่งที~','ขอบคุณงับ! เงินนี้เอาไปซื้อกระดูกอวกาศ!','ซื้ออีกสิ หางฮิวอี้ยังกระดิกไม่สุดเลย!'],
  up:['ยานแข็งแรงขึ้นแล้ว! ฮิวอี้ภูมิใจแทนนะ','เท่ขึ้นอีกระดับ! ...แต่ยังเท่ไม่เท่าฮิวอี้นะ','อัปเกรดเสร็จ! ฟิ้วว~ โฮ่ง!'],
  deny:['เอ๊ะ... เงินไม่พอนี่งับ ไปเก็บGalaxy Coinมาก่อนน้า','ฮิวอี้ใจดีนะ แต่ไม่ให้เชื่องับ!','กระเป๋าแบนแต๋เลย... ฮิวอี้รอได้งับ'],
  deal:['ได้ราคาครึ่งเดียว! วันนี้ฮิวอี้ขาดทุนแต่ไม่เป็นไรงับ~'],
  sleep:['ฮ้าว... ไม่มีใครซื้อ ฮิวอี้งีบแป๊บนะ... Zzz'],
  wake:['หา! ไม่ได้หลับนะ! แค่พักสายตางับ!']};
 const MOOD={greet:'happy',idle:['happy','smug','excited'],tap:['smug','excited','wow','shock'],buy:'excited',free:['excited','wow'],hi:'happy',up:'wow',deny:['sad','confused'],deal:'excited',sleep:'blink',wake:'shock'};
 let barkT=0,seen,el,head,say,txt,fx,mood='happy',busy=0,sleep=0,last=Date.now(),sayT,moodT,lineT;
 const setHead=n=>{if(head&&head.dataset.n!==n){head.dataset.n=n;head.src=A+n+'.webp'}};
 function build(){el=document.createElement('div');el.className='hw';el.setAttribute('role','button');el.setAttribute('aria-label','Hewie');
  el.innerHTML=`<img class="hwbase" src="${A}base.webp" alt="" draggable="false"><div class="hwd"><img class="hwt" src="${A}tail.webp" alt="" draggable="false"><img class="hwbody" src="${A}body.webp" alt="" draggable="false"><img class="hwh" src="${A}happy.webp" data-n="happy" alt="" draggable="false"></div><div class="hwfx"></div>`;
  head=el.querySelector('.hwh');fx=el.querySelector('.hwfx');
  say=document.createElement('div');say.className='hwsay';say.innerHTML='<b>Hewie</b><span></span>';txt=say.querySelector('span');
  el.addEventListener('click',ev=>{ev.stopPropagation();poke()})}
 function speak(kind,hold){const line=T(pick(L[kind]));txt.textContent=line;say.classList.remove('on');void say.offsetWidth;say.classList.add('on');
  clearTimeout(sayT);sayT=setTimeout(()=>say.classList.remove('on'),hold||4200)}
 function feel(kind,ms){const m=MOOD[kind];mood=Array.isArray(m)?pick(m):m;setHead(mood);el.dataset.m=kind;clearTimeout(moodT);
  if(ms)moodT=setTimeout(()=>{mood='happy';setHead('happy');el.dataset.m='';busy=0},ms)}
 function burst(word){fx.innerHTML=`<b class="woof">${word||'Woof!'}</b>`+[0,1,2,3,4].map(i=>`<i class="paw" style="--x:${(i-2)*26+Math.random()*10}px;--d:${i*60}ms">🐾</i>`).join('');fx.classList.remove('on');void fx.offsetWidth;fx.classList.add('on')}
 function react(kind){if(!el)return;last=Date.now();if(sleep){sleep=0;el.classList.remove('zz')}busy=1;
  el.classList.remove('hop','shake');void el.offsetWidth;el.classList.add(kind==='deny'?'shake':'hop');
  feel(kind,kind==='deny'?2600:2200);speak(kind);if(kind!=='deny')burst()}
 function poke(){last=Date.now();if(sleep){sleep=0;el.classList.remove('zz');busy=1;feel('wake',2000);speak('wake');el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');return}
  busy=1;el.classList.remove('hop');void el.offsetWidth;el.classList.add('hop');feel('tap',1800);speak('tap');if(Math.random()<.5){burst();if(window.hwBark)hwBark()}}
 // idle life: blink, chatter, nap after a while
 function blink(){if(el&&el.isConnected&&!busy&&!sleep&&mood==='happy'){setHead('blink');setTimeout(()=>{if(!sleep&&head.dataset.n==='blink')setHead(mood)},150)}setTimeout(blink,2200+Math.random()*3200)}
 function tick(){if(el&&el.isConnected&&!busy){const idle=Date.now()-last;
   if(!sleep&&idle>45000){sleep=1;el.classList.add('zz');setHead('blink');speak('sleep',5000)}
   else if(!sleep&&!say.classList.contains('on')&&Math.random()<.5){feel('idle',2400);speak('idle',3800)}}
  lineT=setTimeout(tick,9000+Math.random()*7000)}
 const app=document.getElementById('app');
 function mount(){const slot=document.querySelector&&document.querySelector('#app .hwslot');if(!slot){seen=null;return}if(!el)build();
  if(el.parentNode!==slot){slot.appendChild(el);const bub=document.querySelector('#app .hwbub');if(bub)bub.appendChild(say);
   const v=app.dataset.view;if(v!==seen){seen=v;last=Date.now();if(sleep){sleep=0;el.classList.remove('zz');setHead('happy')}if(!busy){let hi=0;try{hi=!localStorage.getItem('hw-hi');if(hi)localStorage.setItem('hw-hi','1')}catch(e){}feel('greet',2000);if(hi){txt.textContent=T(L.hi[0]);say.classList.remove('on');void say.offsetWidth;say.classList.add('on');clearTimeout(sayT);sayT=setTimeout(()=>say.classList.remove('on'),7000)}else speak('greet',3600)}
    if(Date.now()-barkT>15000){barkT=Date.now();setTimeout(()=>{if(window.hwBark)hwBark();burst()},250)}}}
  else{const bub=document.querySelector('#app .hwbub');if(bub&&say.parentNode!==bub)bub.appendChild(say)}}
 if(app&&typeof MutationObserver==='function'){new MutationObserver(mount).observe(app,{childList:true});mount()}
 setTimeout(blink,2500);setTimeout(tick,8000);
 window.HEWIE={react,mount,LINES:L};
})();
