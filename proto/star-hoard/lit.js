/* LIT prototype (TUM 20 Dec 2026): real-time light on No.37 from his sword, the hoarded stars, his thrusters and enemy shots.
   Normal maps (art/heroes/c37_top/n/*.webp, one per flight/slash frame) were made with the method of Sprite Fusion Sprite Normals
   (MIT, github.com/Hugo-Dz/spritefusion-sprite-normals) with settings tuned for HD art; lit.json = sword light position per frame.
   OFF by default. ?lit=1 turns it on (kept for the tab in sessionStorage drf-lit, also read from the main game's URL), ?lit=0 off.
   ?liti=<n> scales light strength (default 1). Never on low graphics (html.low / parent.LOW) or without WebGL.
   How: one small WebGL canvas lights the current sprite frame (colour * (ambient + sum of N.L lights) + a little shine),
   copies it to a 2D canvas, and the fight draws that canvas where it drew the plain frame. Frames without a normal map stay plain. */
(function(){
const QS=new URLSearchParams(location.search);let PQ=null;try{if(parent!==window)PQ=new URLSearchParams(parent.location.search)}catch(e){}
const arg=k=>QS.has(k)?QS.get(k):PQ&&PQ.has(k)?PQ.get(k):null;
let want=arg('lit');try{if(want!=null)sessionStorage.setItem('drf-lit',want);else want=sessionStorage.getItem('drf-lit')}catch(e){}
const OFF={on:false,begin(){},add(){},sprite(){return null}};window.LIT=OFF;
if(want!=='1')return;
let low=document.documentElement.classList.contains('low');try{low=low||!!(parent&&parent.LOW)}catch(e){}
if(low)return;
const cv=document.createElement('canvas');cv.width=cv.height=256;
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true});
if(!gl)return;
const GH=/\/proto\//.test(location.pathname),ROOT=GH?'../../art/heroes/c37_top/n/':'c37_top/n/';
const AMB=parseFloat(arg('lita'))||.8,MAXL=8,GAIN=Math.max(0,parseFloat(arg('liti'))||1);
let META=null;fetch(ROOT+'lit.json').then(r=>r.json()).then(j=>{META=j}).catch(()=>{});
const NM={};
for(const k of['fl0','fl1','fl2','fl3','fl4','fl5','fl6','fl7','sl0','sl1','sl2','sl3','sl4','sl5','sl6','sl7']){const i=new Image();i.crossOrigin='anonymous';i.decoding='async';i.src=ROOT+k+'.webp';NM[k]=i}
const ok=i=>i&&i.complete&&i.naturalWidth>0;
/* shader */
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision mediump float;varying vec2 v;uniform sampler2D C,N;uniform vec4 LP[${MAXL}];uniform vec3 LC[${MAXL}];uniform float amb,spc;
void main(){vec4 c=texture2D(C,v);if(c.a<.004){gl_FragColor=vec4(0.);return;}
 vec3 n=texture2D(N,v).rgb*2.-1.;n.y=-n.y;n=normalize(n);vec3 acc=vec3(amb),sp=vec3(0.);
 for(int i=0;i<${MAXL};i++){vec4 L=LP[i];if(L.w<=0.)continue;vec3 d=vec3(L.xy-v,L.z);float r=length(d.xy);vec3 l=normalize(d);
  float f=clamp(1.-r/L.w,0.,1.);f*=f;float nl=max(dot(n,l),0.);acc+=LC[i]*nl*f;
  vec3 h=normalize(l+vec3(0.,0.,1.));sp+=LC[i]*pow(max(dot(n,h),0.),24.)*f;}
 vec3 o=min(c.rgb*acc+sp*spc*c.a,1.);gl_FragColor=vec4(o*c.a,c.a);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
let pr;try{pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw new Error('link')}catch(e){console.warn('LIT off',e);return}
gl.useProgram(pr);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
const U={};for(const n of['C','N','LP','LC','amb','spc'])U[n]=gl.getUniformLocation(pr,n);gl.uniform1i(U.C,0);gl.uniform1i(U.N,1);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.disable(gl.BLEND);
const TX=new Map();/* image -> texture (made once) */
function tex(im){let t=TX.get(im);if(t)return t;t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)}catch(e){gl.deleteTexture(t);return null}TX.set(im,t);return t}
/* two 2D output canvases so the cross-fade (previous + current frame) can both be lit */
const OUT=[0,1].map(()=>{const c=document.createElement('canvas');c.width=c.height=256;return c});let oi=0;
/* lights for this frame, in fight (world) units: {x,y,z (height above the picture, px),r (reach, px),c:[r,g,b] 0..1} */
let LS=[],M0=null;
const LIT={on:true,
 /* called once per hero draw, with the canvas transform at the fight's world origin */
 begin(g){LS=[];try{M0=g.getTransform()}catch(e){M0=null}},
 add(x,y,z,r,c,i){if(!isFinite(x)||!isFinite(y))return;LS.push({x,y,z,r,c,i:(i==null?1:i)*GAIN})},
 /* im = plain frame, key = its name, g = context already moved to the sprite (drawn at -w/2,-w/2,w,w), sw = sword light [x,y,strength] */
 sprite(g,im,key,w,sw){const nm=NM[key];if(!ok(nm)||!ok(im)||!M0)return null;
  let M;try{M=g.getTransform()}catch(e){return null}
  const dpx=Math.min(512,Math.max(64,Math.ceil(Math.hypot(M.a,M.b)*w/64)*64));if(cv.width!==dpx){cv.width=cv.height=dpx}
  const inv=M.inverse().multiply(M0),lp=new Float32Array(MAXL*4),lc=new Float32Array(MAXL*3);
  /* the sword: light in the picture's own space */
  let n=0;const sv=META&&META.sw&&META.sw[key];
  if(sv&&sw){lp.set([sv[0],sv[1],.06,.62],0);lc.set([.3*sw*GAIN,.85*sw*GAIN,1*sw*GAIN],0);n=1}
  /* world lights -> picture space (uv 0..1 over w) */
  const sc=Math.hypot(inv.a,inv.b);
  const L2=LS.map(l=>{const q=inv.transformPoint(new DOMPoint(l.x,l.y));return{u:q.x/w+.5,v:q.y/w+.5,z:l.z*sc/w,r:l.r*sc/w,c:l.c,i:l.i}})
   .filter(l=>l.u>-l.r&&l.u<1+l.r&&l.v>-l.r&&l.v<1+l.r).sort((a,b)=>Math.hypot(a.u-.5,a.v-.5)-Math.hypot(b.u-.5,b.v-.5));
  for(const l of L2){if(n>=MAXL)break;lp.set([l.u,l.v,l.z,l.r],n*4);lc.set([l.c[0]*l.i,l.c[1]*l.i,l.c[2]*l.i],n*3);n++}
  const tc=tex(im),tn=tex(nm);if(!tc||!tn)return null;
  gl.viewport(0,0,cv.width,cv.height);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tc);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tn);
  gl.uniform4fv(U.LP,lp);gl.uniform3fv(U.LC,lc);gl.uniform1f(U.amb,AMB);gl.uniform1f(U.spc,.5);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
  const o=OUT[oi^=1];if(o.width!==cv.width){o.width=o.height=cv.width}const x=o.getContext('2d');x.clearRect(0,0,o.width,o.height);x.drawImage(cv,0,0);return o},
 _ls:()=>LS};
window.LIT=LIT;
})();
