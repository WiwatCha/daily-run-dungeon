/* Captain soft-body (chest) jiggle on the Control Room stage.
   Draws the captain's _full.webp in a small WebGL canvas laid exactly over the <img>, and bends the
   pixels around marked chest points with a spring per point (same spring model and presets as
   Lumen Rig Studio's soft parts: chest_low / chest_mid / chest_high).
   The spring anchors ride on whatever the <img> is doing (CSS breathe, the shy shake), so the body's
   own motion drives the bounce; a tap, a captain switch and a small idle weight shift add a kick.
   Off (plain <img>, as before) on the low graphics tier, reduced motion, no WebGL, ?jg=0, or when the
   frame rate stays low for a few seconds. ?jgdbg=1 draws the marked circles. */
(()=>{
const Q=new URLSearchParams(location.search);if(Q.get('jg')==='0')return;
const DBG=Q.get('jgdbg')==='1',NOGUARD=Q.get('jgfps')==='0';
// Points in the source image, as fractions of its width (x, r) and height (y). r = chest radius.
// amp = how far the flesh may travel, as a fraction of r. Mark more captains here.
const CFG={
 scarlet:{ph:'chest_mid',amp:.42,pts:[[.502,.343,.046],[.610,.334,.054]]},
 tempest:{ph:'chest_mid',amp:.42,pts:[[.543,.345,.052],[.652,.362,.058]]},
 linda:{ph:'chest_mid',amp:.42,pts:[[.470,.250,.060],[.630,.250,.064]]},
 granite:{ph:'chest_low',amp:.36,pts:[[.535,.245,.052],[.650,.240,.055]]},
 riptide:{ph:'chest_mid',amp:.42,pts:[[.630,.280,.052],[.750,.280,.050]]},
 // solaris: left out on purpose, her rifle and arms cross the chest, a warp there would bend the gun
 vesper:{ph:'chest_mid',amp:.42,pts:[[.410,.235,.058],[.550,.235,.060]]},
};
// Rig Studio presets: [bounce, damp, weight, wind, swing] (0-100)
const PRE={chest_low:[62,52,30,0,35],chest_mid:[52,40,42,0,55],chest_high:[44,30,55,0,75]};
const off=()=>document.documentElement.classList.contains('low')||window.LOW||(matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
if(off())return;

const VS=`attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}`;
// Inverse warp per pixel: sample the source at (pixel - displacement). Displacement per point follows
// Rig Studio's soft deform: falloff (1-r^2)^2 over 1.7 r, offset + stretch along the offset + a small roll.
const FS=`precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 asp;uniform float br;
uniform vec4 c[3];uniform vec4 o[3];uniform int n;uniform float dbg;
void main(){vec2 q=v*asp;vec2 d=vec2(0.);float ring=0.;
 for(int i=0;i<3;i++){if(i>=n)break;vec2 r=q-c[i].xy;float R=c[i].z*1.7;float r2=dot(r,r)/(R*R);
  if(dbg>0.){float e=abs(length(r)-c[i].z);ring=max(ring,1.-smoothstep(0.,.004,e));}
  if(r2<1.){float f=(1.-r2)*(1.-r2);vec2 off=o[i].xy;float om=length(off);vec2 u=om>1e-5?off/om:vec2(0.,1.);
   float sq=clamp(om/c[i].z,0.,.5)*.35;float al=dot(r,u);vec2 pp=r-al*u;vec2 nn=al*(1.+sq)*u+pp/(1.+sq);
   float cr=cos(o[i].z),sr=sin(o[i].z);nn=vec2(nn.x*cr-nn.y*sr,nn.x*sr+nn.y*cr);d+=f*(off+nn-r);}}
 vec4 col=texture2D(t,(q-d)/asp);col.rgb*=br;
 if(dbg>0.)col=mix(col,vec4(0.,1.,1.,1.),ring);
 gl_FragColor=col;}`;

const pool={};let raf=0,last=0,slow=0,slowT=0,dead=false;
function mk(id,img){
 const cv=document.createElement('canvas');cv.className='br-jg';cv.setAttribute('aria-hidden','true');
 const gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:false,preserveDrawingBuffer:false});
 if(!gl)return null;
 const sh=(ty,src)=>{const s=gl.createShader(ty);gl.shaderSource(s,src);gl.compileShader(s);return s};
 const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);
 if(!gl.getProgramParameter(pr,gl.LINK_STATUS))return null;
 gl.useProgram(pr);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
 const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
 const tx=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tx);
 [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
 const U={};['t','asp','br','c','o','n','dbg'].forEach(k=>U[k]=gl.getUniformLocation(pr,k));
 const cf=CFG[id],P=PRE[cf.ph]||PRE.chest_mid,f={b:P[0]/100,d:P[1]/100,w:P[2]/100,sw:P[4]/100};
 const k=(60+1300*f.b*f.b)/(1+3*f.w),c=2*Math.sqrt(k)*(.05+.85*f.d),carry=.55-.4*f.w;
 const sp=cf.pts.map(()=>({x:0,y:0,vx:0,vy:0,ax:null,ay:null,ox:0,oy:0,roll:0}));
 const J={id,cv,gl,U,tx,cf,k,c,carry,sp,sz:'',bright:.82,img:null,next:performance.now()+2500+Math.random()*3000,born:performance.now()};
 gl.uniform1i(U.t,0);gl.uniform1i(U.n,cf.pts.length);gl.uniform1f(U.dbg,DBG?1:0);
 cv.addEventListener('webglcontextlost',e=>{e.preventDefault();kill(J)});
 return J;
}
function kill(J){if(J.cv.parentNode)J.cv.remove();if(J.img){J.img.classList.remove('jg')}delete pool[J.id];J.gone=true}
// Upload the source pre-scaled to the canvas pixel size (no mipmaps in WebGL1, so a 1500px texture drawn
// at 500px would shimmer). Redone only when the drawn size changes.
function upload(J,W,H){const s=document.createElement('canvas');s.width=W;s.height=H;const x=s.getContext('2d');x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';x.drawImage(J.img,0,0,W,H);
 const gl=J.gl;gl.bindTexture(gl.TEXTURE_2D,J.tx);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,s)}
function kick(J,vx,vy){J.sp.forEach((s,i)=>{const r=J.cf.pts[i][2];s.vx+=vx*r*(1+Math.random()*.15);s.vy+=vy*r*(1+Math.random()*.15)})}
function step(J,dt,now){
 const img=J.img,cv=J.cv,st=img.parentNode;
 const w=img.offsetWidth,h=img.offsetHeight;if(!w||!h||img.style.display==='none'||!img.naturalWidth){if(J.css!=='none'){cv.style.cssText='display:none';J.css='none'}return}
 const dpr=Math.min(window.devicePixelRatio||1,window.GFX==='high'?2:1.5),W=Math.round(w*dpr),H=Math.round(h*dpr),sz=W+'x'+H;
 if(J.sz!==sz){cv.width=W;cv.height=H;J.gl.viewport(0,0,W,H);upload(J,W,H);J.sz=sz}
 const cs=getComputedStyle(img),tf=cs.transform;
 const css=`display:block;left:${img.offsetLeft}px;top:${img.offsetTop}px;width:${w}px;height:${h}px;transform:${tf==='none'?'':tf};transform-origin:${cs.transformOrigin}`;if(J.css!==css){cv.style.cssText=css;J.css=css}
 // body matrix in image units (1 = image width)
 let a=1,b=0,cc=0,d=1,e=0,f=0;const m=tf&&tf!=='none'&&tf.match(/matrix\(([^)]+)\)/);
 if(m){const v=m[1].split(',').map(Number);[a,b,cc,d,e,f]=v}
 const to=cs.transformOrigin.split(' ').map(parseFloat),ox=(to[0]||0)/w,oy=(to[1]||0)/w,ex=e/w,ey=f/w,asp=h/w;
 // idle weight shift and the welcome bounce on a fresh captain
 if(now>J.next){J.next=now+3500+Math.random()*4500;kick(J,(Math.random()-.5)*2.2,-2.6-Math.random()*1.6)}
 const kk=J.k,c=J.c;
 J.sp.forEach((s,i)=>{const p=J.cf.pts[i],px=p[0],py=p[1]*asp,r=p[2];
  const X=px-ox,Y=py-oy,ax=a*X+cc*Y+ox+ex,ay=b*X+d*Y+oy+ey;
  if(s.ax===null){s.ax=ax;s.ay=ay;s.x=ax;s.y=ay-r*.5;s.vy=0}
  const avx=(ax-s.ax)/dt,avy=(ay-s.ay)/dt;s.x+=(ax-s.ax)*J.carry;s.y+=(ay-s.ay)*J.carry;s.ax=ax;s.ay=ay;
  s.vx+=(-kk*(s.x-ax)-c*(s.vx-avx))*dt;s.vy+=(-kk*(s.y-ay)-c*(s.vy-avy))*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;
  let dx=s.x-ax,dy=s.y-ay;const dd=Math.hypot(dx,dy),lim=r*J.cf.amp;
  if(dd>lim){dx*=lim/dd;dy*=lim/dd;s.x=ax+dx;s.y=ay+dy;s.vx+=(avx-s.vx)*.6;s.vy+=(avy-s.vy)*.6}
  // offset back into image space (inverse of the 2x2 part of the body matrix)
  const det=a*d-b*cc||1;s.ox=(d*dx-cc*dy)/det;s.oy=(-b*dx+a*dy)/det;
  const rt=Math.max(-.1,Math.min(.1,(s.vx-avx)*.9/(r*30)));s.roll+=(rt-s.roll)*Math.min(1,dt*12)});
 const tb=img.classList.contains('blush')?1.05:.82;J.bright+=(tb-J.bright)*Math.min(1,dt*6);
 const gl=J.gl,U=J.U,C=new Float32Array(12),O=new Float32Array(12);
 J.sp.forEach((s,i)=>{const p=J.cf.pts[i];C.set([p[0],p[1]*asp,p[2],0],i*4);O.set([s.ox,s.oy,s.roll,0],i*4)});
 gl.uniform2f(U.asp,1,asp);gl.uniform1f(U.br,J.bright);gl.uniform4fv(U.c,C);gl.uniform4fv(U.o,O);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
}
function frame(now){
 raf=0;if(dead)return;
 if(off()){stopAll();return}
 const dt=Math.min(.05,Math.max(.001,(now-(last||now))/1000))||.016;last=now;
 // frame-rate guard: >45 ms average for 4 s in a row on the bridge = give the phone a rest
 slow=slow*.95+dt*.05;if(slow>.045&&!NOGUARD){slowT+=dt;if(slowT>4){stopAll();dead=true;console.info('jiggle: off (low fps)');return}}else slowT=0;
 const on=document.body&&document.body.dataset.view==='bridge'&&!document.hidden;
 const imgs=on?[...document.querySelectorAll('#app .br-stage .br-mate')].filter(e=>CFG[e.dataset.id]):[];
 const seen=new Set();
 imgs.forEach(img=>{const id=img.dataset.id;let J=pool[id];
  if(!J){J=pool[id]=mk(id,img);if(!J){CFG[id]=null;delete pool[id];return}}
  if(J.img!==img){J.img=img;J.sz='';J.css='';img.classList.add('jg');img.parentNode.insertBefore(J.cv,img.nextSibling);J.sp.forEach(s=>s.ax=null);if(!img.complete)return}
  else if(J.cv.parentNode!==img.parentNode)img.parentNode.insertBefore(J.cv,img.nextSibling);
  seen.add(id);step(J,dt,now)});
 Object.values(pool).forEach(J=>{if(!seen.has(J.id)&&J.cv.parentNode){J.cv.remove();J.img=null}});
 if(imgs.length||on)raf=requestAnimationFrame(frame);else{last=0;setTimeout(wake,700)}
}
function stopAll(){Object.values(pool).forEach(kill)}
function wake(){if(!raf&&!dead)raf=requestAnimationFrame(frame)}
// tap on a captain: push the flesh away from the tap point
addEventListener('pointerdown',ev=>{const img=ev.target&&ev.target.closest&&ev.target.closest('.br-mate.jg');if(!img)return;const J=pool[img.dataset.id];if(!J)return;
 const R=img.getBoundingClientRect(),u=(ev.clientX-R.left)/R.width;J.sp.forEach((s,i)=>{const p=J.cf.pts[i],dx=p[0]-u,sgn=dx>=0?1:-1;s.vx+=sgn*p[2]*3.2;s.vy+=-p[2]*(6+Math.random()*2)})},{passive:true});
document.addEventListener('visibilitychange',wake);
window.JIGGLE={cfg:CFG,pool,kick:(id,x,y)=>{const J=pool[id];J&&kick(J,x||0,y==null?-5:y)},off:()=>{dead=true;stopAll()}};
const go=()=>wake();if(document.readyState==='loading')addEventListener('DOMContentLoaded',go);else go();
})();
