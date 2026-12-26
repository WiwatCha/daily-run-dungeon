/* TUM 19 Dec 2026: backdrops with depth from the same painting (no 3D models).
   Each painted backdrop has a small grey depth map (art/bg/depth/<same path>.webp, white = near, made by tools/depth/make_depth.py).
   A WebGL shader moves near parts of the picture more than far parts when the camera moves, so the flat painting looks 3D.
   Light: one full-screen pass, 4 depth reads + 1 colour read per pixel, drawn at most at 1x CSS pixels.
   Used by: the Star Hoard fight backdrop (proto/star-hoard/index.html bgDraw) and story scenes (.vnscene.sbg .vnbg, below).
   Off: html.low / window.LOW, ?depth=0 (sessionStorage drf-depth), fight options "เอฟเฟกต์" off (hopt.fx=0), reduced-motion (story),
   WebGL missing or an image fails -> the old flat picture stays. */
(function(){
 'use strict';
 /* GLWAIT(gl, programs, name, cb): cb once the shaders are built, without freezing the picture (26 Dec 2026, also used by the fight's pfx.js and lit.js).
    WebKit (every iPhone / iPad browser, Safari) builds a shader in ~0.2 s in the background, but ANY question about it, also "are you done?", waits until it is.
    So the first time on a device nothing is asked for 1.5 s; the plain picture shows meanwhile. Later the browser has it stored (drf-shd) and it is ready at once. */
 window.GLWAIT=(gl,ps,name,cb)=>{const X=gl.getExtension('KHR_parallel_shader_compile'),wk=/apple/i.test(navigator.vendor||'');let seen={};try{seen=JSON.parse(localStorage.getItem('drf-shd')||'{}')||{}}catch(e){}
  const end=()=>{const t=performance.now();cb();const cold=performance.now()-t>60;/* the browser lost its stored copy: wait again next time */if(wk&&!!seen[name]===cold){try{const o=JSON.parse(localStorage.getItem('drf-shd')||'{}')||{};if(cold)delete o[name];else o[name]=1;localStorage.setItem('drf-shd',JSON.stringify(o))}catch(e){}}};
  const look=()=>{if(X&&!wk&&!gl.isContextLost()&&ps.some(p=>!gl.getProgramParameter(p,X.COMPLETION_STATUS_KHR)))return void setTimeout(look,30);end()};
  if(wk&&!seen[name])setTimeout(look,1500);else look()};
 const Q=new URLSearchParams(location.search);let par=null;try{par=parent&&parent!==window?parent:null;if(par)void par.document}catch(e){par=null}
 if(Q.get('depth')){try{sessionStorage.setItem('drf-depth',Q.get('depth')==='0'?'0':'1')}catch(e){}}
 const isLow=()=>{const h=document.documentElement.classList;if(window.LOW||h.contains('low'))return true;try{if(par&&(par.LOW||par.document.documentElement.classList.contains('low')))return true}catch(e){}return false};
 const userOff=()=>{try{if(sessionStorage.getItem('drf-depth')==='0')return true}catch(e){}try{if(par&&par.sessionStorage.getItem('drf-depth')==='0')return true}catch(e){}try{return JSON.parse(localStorage.getItem('hopt')||'{}').fx===0}catch(e){return false}};
 const VS='attribute vec2 a;varying vec2 v;void main(){v=vec2(a.x*.5+.5,.5-a.y*.5);gl_Position=vec4(a,0.,1.);}';
 /* p = where on the painting this screen pixel looks. Fixed-point search: a pixel shows the surface whose own shift lands on it,
    so near things slide over far things instead of smearing (3 rounds is enough for small moves). */
 const FS='precision mediump float;varying vec2 v;uniform sampler2D C,D;uniform vec4 F;uniform vec2 K;uniform vec2 G;'+
  'void main(){vec2 b=v*F.xy+F.zw;vec2 p=b;for(int i=0;i<3;i++){float d=texture2D(D,clamp(p,0.,1.)).r;p=b-K*(G.x+G.y*d);}'+
  'gl_FragColor=texture2D(C,clamp(p,.001,.999));}';
 function sh(gl,t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
 /* make(): one renderer = one canvas + one WebGL context. set(colourSrc, depthSrc) loads both; render(w,h,o) draws a frame.
    o: {cx,cy} camera move in picture units (0.01 = 1% of the width), far/near = how much far (depth 0) and near (depth 1) follow it,
    zoom = overscan so edges never show, cover = fit like CSS background-size:cover (else stretch like drawImage). */
 function make(){
  const cv=document.createElement('canvas');let gl=null;
  try{gl=cv.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'low-power'})}catch(e){}
  if(!gl)return null;
  let pg,uF,uK,uG,tc,td,ready=false,iw=1,ih=1,key='',dead=false;
  pg=gl.createProgram();gl.attachShader(pg,sh(gl,gl.VERTEX_SHADER,VS));gl.attachShader(pg,sh(gl,gl.FRAGMENT_SHADER,FS));gl.linkProgram(pg);
  const built=new Promise(ok=>GLWAIT(gl,[pg],'depth1',()=>{try{if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw new Error('link '+gl.getProgramInfoLog(pg));
   gl.useProgram(pg);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);const la=gl.getAttribLocation(pg,'a');gl.enableVertexAttribArray(la);gl.vertexAttribPointer(la,2,gl.FLOAT,false,0,0);
   uF=gl.getUniformLocation(pg,'F');uK=gl.getUniformLocation(pg,'K');uG=gl.getUniformLocation(pg,'G');gl.uniform1i(gl.getUniformLocation(pg,'C'),0);gl.uniform1i(gl.getUniformLocation(pg,'D'),1);
   const tx=u=>{const t=gl.createTexture();gl.activeTexture(gl.TEXTURE0+u);gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t};tc=tx(0);td=tx(1);ok()}
   catch(e){console.warn('depthbg: off',e);dead=true}}));
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();dead=true;ready=false});
  const R={canvas:cv,get ready(){return ready&&!dead},get dead(){return dead},key:()=>key,
   set(src,dsrc,cb){if(dead)return;const k=src+'|'+dsrc;if(k===key){cb&&cb(ready);return}key=k;ready=false;let n=0,bad=false;const ims=[new Image(),new Image()];
    const done=()=>{if(k!==key)return;if(bad){cb&&cb(false);return}if(++n<2)return;built.then(()=>{if(k!==key||dead)return;try{gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tc);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,ims[0]);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,td);gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,gl.LUMINANCE,gl.UNSIGNED_BYTE,ims[1]);iw=ims[0].naturalWidth;ih=ims[0].naturalHeight;ready=true}catch(e){console.warn('depthbg: texture',e);bad=true}cb&&cb(ready)})};
    ims.forEach((im,i)=>{im.crossOrigin='anonymous';im.onload=done;im.onerror=()=>{bad=true;done()};im.src=i?dsrc:src})},
   render(w,h,o){if(!ready||dead)return false;const W=Math.max(1,Math.round(w)),H=Math.max(1,Math.round(h));if(cv.width!==W||cv.height!==H){cv.width=W;cv.height=H}
    gl.viewport(0,0,W,H);const z=o.zoom||1.06;let sx=1/z,sy=1/z;if(o.cover){const ra=(W/H)/(iw/ih);if(ra>1)sy/=ra;else sx*=ra}
    gl.uniform4f(uF,sx,sy,(1-sx)/2,(1-sy)/2);gl.uniform2f(uK,o.cx||0,o.cy||0);const fa=o.far==null?.3:o.far,ne=o.near==null?1:o.near;gl.uniform2f(uG,fa,ne-fa);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);return true}};
  return R}
 /* depth map path for a backdrop path: art/bg/fight/x.webp -> art/bg/depth/fight/x.webp */
 const dpath=src=>{const m=String(src).match(/^(.*?\/?bg\/)(.+\.webp)(\?.*)?$/);return m?m[1]+'depth/'+m[2]:null};
 /* strength test (TUM 19 Dec "ไม่รู้สึกถึงความแตกต่าง"): ?dps=1|2|3, kept in sessionStorage drf-dps. far < 0 = the far scene moves the other way, so near and far split more */
 if(/^[123]$/.test(Q.get('dps')||'')){try{sessionStorage.setItem('drf-dps',Q.get('dps'))}catch(e){}}
 const lv=()=>{let v=null;try{v=sessionStorage.getItem('drf-dps')||(par&&par.sessionStorage.getItem('drf-dps'))}catch(e){}return /^[123]$/.test(v||'')?+v:2};
 const LV={fight:[null,{far:.55,near:1.3,zoom:1.12},{far:-.3,near:1.5,zoom:1.14},{far:-.6,near:1.9,zoom:1.18}],story:[null,{far:.15,near:1,zoom:1.07},{far:-.3,near:1.4,zoom:1.1},{far:-.5,near:1.8,zoom:1.14}]};
 window.DEPTHBG={make,dpath,off:()=>isLow()||userOff(),lv,set:k=>LV[k][lv()]};

 /* ---- story scenes (main game): the scene div is rebuilt on every line, so one canvas is moved into the new div each time.
    Camera: slow drift in a loop + follows the mouse a little on PC. The flat CSS picture stays underneath until the first frame. */
 if(!document.getElementById('app')||/\/proto\//.test(location.pathname))return;
 const RM=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
 let R=null,raf=0,host=null,mx=0,my=0,sx=0,sy=0,t0=0,slow=0,fr=0,acc=0,lt=0,gone=false;
 addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5},{passive:true});
 function loop(now){raf=0;if(!host||!host.isConnected||gone){if(R)R.canvas.classList.remove('on');host=null;return}
  if(lt){const d=now-lt;if(d<200){acc+=d;fr++}if(fr>=120){if(acc/fr>28&&++slow>=2){gone=true;R.canvas.remove();return}acc=0;fr=0}}lt=now;
  if(!document.hidden&&R.ready){const t=(now-t0)/1000,r=host.getBoundingClientRect(),dp=Math.min(window.devicePixelRatio||1,1,1280/Math.max(1,r.width));/* never more pixels than the painting (1344 wide) */
   sx+=(mx-sx)*.04;sy+=(my-sy)*.04;/* drift: a slow figure-8, ~22 s per loop; mouse adds up to the same again */
   const cx=Math.sin(t*.28)*.012+sx*.022,cy=Math.sin(t*.19+1)*.006+sy*.012;
   if(R.render(r.width*dp,r.height*dp,Object.assign({cx,cy,cover:1},window.DEPTHBG.set('story'))))R.canvas.classList.add('on')}
  raf=requestAnimationFrame(loop)}
 function attach(){if(gone||RM||window.DEPTHBG.off())return;const bg=document.querySelector('#app .vnscene.sbg .vnbg');if(!bg){host=null;return}
  const m=(bg.style.backgroundImage||'').match(/url\(["']?([^"')]+)["']?\)/);if(!m)return;const src=m[1],ds=dpath(src);if(!ds)return;
  if(!R){R=make();if(!R){gone=true;return}R.canvas.className='dpbg';t0=performance.now()}
  if(R.canvas.parentNode!==bg){const was=R.key()===src+'|'+ds&&R.ready;R.canvas.classList.toggle('on',was);bg.appendChild(R.canvas)}host=bg;
  R.set(src,ds,ok=>{if(!ok&&host===bg)R.canvas.classList.remove('on')});lt=0;if(!raf)raf=requestAnimationFrame(loop)}
 const go=()=>{const app=document.getElementById('app');new MutationObserver(attach).observe(app,{childList:true});attach()};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',go);else go();
})();
