/* LIT prototype (TUM 20-21 Dec 2026): real-time light on No.37, enemies and bosses from No.37's sword, the hoarded stars,
   released stars, enemy shots and slash flashes.
   Normal maps were made with the method of Sprite Fusion Sprite Normals (MIT, github.com/Hugo-Dz/spritefusion-sprite-normals)
   with settings tuned for HD art:
     No.37: art/heroes/c37_top/n/*.webp (16 flight/slash frames) + lit.json (sword light position per frame)
     enemies/bosses: art/foes/anim/<id>/n/<anim>.webp, art/heroes/anim/<scarlet|tempest>/n/<anim>.webp (0.6x, same layout as the strip;
       remake them when a strip is redrawn), stills without strips: art/foes/n/(arielboss|ioboss)*.webp, art/heroes/n/linda_full.webp (0.5x),
       crab boss rig: art/foes/rig/n/crab_layers.webp (cells 384), drawn by crabRig() into a second canvas with the same leg moves
   ON by default (TUM 21 Dec 15:22). ?lit=0 turns it off (kept for the tab in sessionStorage drf-lit, also read from the main game's URL);
   Its own switch in the fight options (ตัวเลือก: 💡 แสงเงา, hopt.lt, default on) turns it off/on, also during a fight.
   ?liti=<n> light strength (default 1), ?lita=<n> ambient on No.37 (default .8), ?litea=<n> on foes (default .95). Never on low graphics (html.low / parent.LOW) or without WebGL.
   How: one small WebGL canvas lights the frame (colour * (ambient + sum of N.L lights) + a little shine), copies it to a 2D canvas,
   and the fight draws that canvas where it drew the plain frame. Pictures without a normal map are drawn plain. */
(function(){
const QS=new URLSearchParams(location.search);let PQ=null;try{if(parent!==window)PQ=new URLSearchParams(parent.location.search)}catch(e){}
const arg=k=>QS.has(k)?QS.get(k):PQ&&PQ.has(k)?PQ.get(k):null;
let want=arg('lit');try{if(want!=null)sessionStorage.setItem('drf-lit',want);else want=sessionStorage.getItem('drf-lit')}catch(e){}
const OFF={on:false,begin(){},add(){},sprite(){return null},draw(){return false},enable(){},sw:null};window.LIT=OFF;
if(want==='0')return;
let fx=true;try{fx=JSON.parse(localStorage.getItem('hopt')||'{}').lt!==0}catch(e){}
let low=document.documentElement.classList.contains('low');try{low=low||!!(parent&&parent.LOW)}catch(e){}
if(low)return;
const cv=document.createElement('canvas');cv.width=cv.height=256;
const gl=cv.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,depth:false,stencil:false,preserveDrawingBuffer:true});
if(!gl)return;
const GH=/\/proto\//.test(location.pathname),ROOT=(GH?'../../art/':'')+'heroes/c37_top/n/';
const AMB=parseFloat(arg('lita'))||.8,EAMB=parseFloat(arg('litea'))||.95,MAXL=8,GAIN=Math.max(0,parseFloat(arg('liti'))||1);
let META=null;const NM={};
/* No.37 frames only exist in the fight; the main page also loads this file for the warp minigame ship (js/warp.js, TUM 21 Dec) */
if(GH){fetch(ROOT+'lit.json').then(r=>r.json()).then(j=>{META=j}).catch(()=>{});
 for(const k of['fl0','fl1','fl2','fl3','fl4','fl5','fl6','fl7','sl0','sl1','sl2','sl3','sl4','sl5','sl6','sl7']){const i=new Image();i.crossOrigin='anonymous';i.decoding='async';i.src=ROOT+k+'.webp';NM[k]=i}}
const isCv=im=>typeof HTMLCanvasElement!=='undefined'&&im instanceof HTMLCanvasElement;
const ok=i=>i&&(i.complete&&i.naturalWidth>0||isCv(i)&&i.width>0);
/* normal map for a foe picture, found from its address; loaded the first time it is asked for */
const ENM=new Map();
function nmFor(im){const s=im&&im.src;if(!s)return null;let n=ENM.get(s);if(n!==undefined)return n;
 const u=s.split('?')[0];let m=u.match(/^(.*\/anim\/\w+\/)(?:m\/)?(\w+)\.webp$/),p=null;
 if(m&&m[2]!=='ultimate_cutin')p=m[1]+'n/'+m[2]+'.webp';
 else if((m=u.match(/^(.*\/foes\/)((?:arielboss|ioboss)\w*)\.webp$/)))p=m[1]+'n/'+m[2]+'.webp';
 else if((m=u.match(/^(.*\/heroes\/)(linda_full)\.webp$/)))p=m[1]+'n/'+m[2]+'.webp';
 n=null;if(p){n=new Image();n.crossOrigin='anonymous';n.decoding='async';n.onerror=()=>{n.__err=1};n.src=p}ENM.set(s,n);return n}
/* shader: v = place in the drawn frame (0..1), R = that frame's rectangle in the texture, AS = frame height / width */
const VS='attribute vec2 p;varying vec2 v;void main(){v=vec2(p.x*.5+.5,.5-p.y*.5);gl_Position=vec4(p,0.,1.);}';
const FS=`precision mediump float;varying vec2 v;uniform sampler2D C,N;uniform vec4 R,LP[${MAXL}];uniform vec3 LC[${MAXL}];uniform float amb,spc,AS;
void main(){vec2 t=R.xy+v*R.zw;vec4 c=texture2D(C,t);if(c.a<.004){gl_FragColor=vec4(0.);return;}
 vec3 n=texture2D(N,t).rgb*2.-1.;n.y=-n.y;n=normalize(n);vec3 acc=vec3(amb),sp=vec3(0.);
 for(int i=0;i<${MAXL};i++){vec4 L=LP[i];if(L.w<=0.)continue;vec3 d=vec3(L.x-v.x,(L.y-v.y)*AS,L.z);float r=length(d.xy);vec3 l=normalize(d);
  float f=clamp(1.-r/L.w,0.,1.);f*=f;acc+=LC[i]*max(dot(n,l),0.)*f;
  vec3 h=normalize(l+vec3(0.,0.,1.));sp+=LC[i]*pow(max(dot(n,h),0.),24.)*f;}
 /* bright painted parts (fire hair, glowing blades, jets) keep their own brightness: ambient never dims them */
 float e=smoothstep(.5,.9,max(c.r,max(c.g,c.b)));vec3 o=min(c.rgb*max(acc,vec3(e))+sp*spc*c.a,1.);gl_FragColor=vec4(o*c.a,c.a);}`;
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);const U={},PSC=gl.getExtension('KHR_parallel_shader_compile');let rdy=false,wish=fx;
/* like pfx.js: never wait for the shader (0.18 s frozen in WebKit), the plain pictures are drawn until it is built */
function setup(){if(!gl.getProgramParameter(pr,gl.LINK_STATUS)){console.warn('LIT off',gl.getProgramInfoLog(pr));return}
gl.useProgram(pr);const bf=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bf);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
const ap=gl.getAttribLocation(pr,'p');gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,2,gl.FLOAT,false,0,0);
for(const n of['C','N','R','LP','LC','amb','spc','AS'])U[n]=gl.getUniformLocation(pr,n);gl.uniform1i(U.C,0);gl.uniform1i(U.N,1);
gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.disable(gl.BLEND);rdy=true;LIT.enable(wish)}
const MAXT=gl.getParameter(gl.MAX_TEXTURE_SIZE)||4096;
/* image -> texture, made once; the oldest is dropped past 48 (strips are big) */
const TX=new Map();
function tex(im){let t=TX.get(im);if(t){TX.delete(im);TX.set(im,t);/* a canvas (crab rig) changes every frame: upload it again */if(isCv(im)){gl.bindTexture(gl.TEXTURE_2D,t);try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)}catch(e){return null}}return t}if((im.naturalWidth||im.width)>MAXT||(im.naturalHeight||im.height)>MAXT)return null;t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,im)}catch(e){gl.deleteTexture(t);return null}TX.set(im,t);
 if(TX.size>48){const k=TX.keys().next().value;gl.deleteTexture(TX.get(k));TX.delete(k)}return t}
/* 2D output canvases, used in turn (hero cross-fade + up to two foes per frame) */
const OUT=[0,1,2,3,4,5].map(()=>document.createElement('canvas'));let oi=0;
/* lights for this frame, in fight (world) units: {x,y,z (height above the picture),r (reach),c:[r,g,b] 0..1,i,e (foes only)} */
let LS=[],M0=null;const SG={t:0,a:0,n:0,bad:0},GUARD=arg('litslow')!=='0';
const q32=v=>Math.min(640,Math.max(32,Math.ceil(v/32)*32));
/* light the frame (rect in texture uv) at ow x oh px; lights in frame space {u,v,z,r} (z and r in frame widths) */
function render(im,nm,rect,ow,oh,L,extra,amb){const tc=tex(im),tn=tex(nm);if(!tc||!tn)return null;
 if(cv.width!==ow||cv.height!==oh){cv.width=ow;cv.height=oh}
 const lp=new Float32Array(MAXL*4),lc=new Float32Array(MAXL*3);let n=0;
 if(extra){lp.set(extra.p,0);lc.set(extra.c,0);n=1}
 for(const l of L){if(n>=MAXL)break;lp.set([l.u,l.v,l.z,l.r],n*4);lc.set([l.c[0]*l.i,l.c[1]*l.i,l.c[2]*l.i],n*3);n++}
 gl.viewport(0,0,ow,oh);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tc);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,tn);
 gl.uniform4fv(U.R,rect);gl.uniform1f(U.AS,oh/ow);gl.uniform4fv(U.LP,lp);gl.uniform3fv(U.LC,lc);gl.uniform1f(U.amb,amb);gl.uniform1f(U.spc,.5);
 gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
 const o=OUT[oi=(oi+1)%OUT.length];if(o.width!==ow||o.height!==oh){o.width=ow;o.height=oh}const x=o.getContext('2d');x.clearRect(0,0,ow,oh);x.drawImage(cv,0,0);return o}
/* world lights -> frame space of a picture drawn at (dx,dy,dw,dh) under the current transform */
function local(g,dx,dy,dw,dh,foe){let M;try{M=g.getTransform()}catch(e){return null}const inv=M.inverse().multiply(M0),sc=Math.hypot(inv.a,inv.b),as=dh/dw;
 const L=[];for(const l of LS){if(l.e&&!foe)continue;const q=inv.transformPoint(new DOMPoint(l.x,l.y)),u=(q.x-dx)/dw,v=(q.y-dy)/dh,r=l.r*sc/dw;
  if(u<-r||u>1+r||v*as<-r||v*as>as+r)continue;L.push({u,v,z:l.z*sc/dw,r,c:l.c,i:l.i,dd:Math.hypot(u-.5,(v-.5)*as)})}
 L.sort((a,b)=>a.dd-b.dd);return {L,M}}
const LIT={on:false,sw:null,
 enable(v){wish=!!v;LIT.on=wish&&rdy},
 /* once per frame, before the foes are drawn: the canvas transform at the fight's world origin */
 begin(g){LS=[];try{M0=g.getTransform()}catch(e){M0=null}
  /* slow-machine guard (like pfx.js): if 2 windows of 90 frames in a row average over 28 ms, switch the light off for this fight (?litslow=0 = never) */
  const t=performance.now();if(SG.t){SG.a+=t-SG.t;if(++SG.n>=90){if(SG.a/SG.n>28){if(++SG.bad>=2&&GUARD){LIT.on=false;console.info('LIT off: slow frames')}}else SG.bad=0;SG.a=0;SG.n=0}}SG.t=t},
 add(x,y,z,r,c,i,e){if(!isFinite(x)||!isFinite(y))return;LS.push({x,y,z,r,c,i:(i==null?1:i)*GAIN,e:e?1:0})},
 /* No.37: im = plain frame, key = its name, g already moved to the sprite (drawn at -w/2,-w/2,w,w), sw = sword strength */
 sprite(g,im,key,w,sw){const nm=NM[key];if(!ok(nm)||!ok(im)||!M0)return null;const lo=local(g,-w/2,-w/2,w,w,0);if(!lo)return null;
  const sz=q32(Math.hypot(lo.M.a,lo.M.b)*w),sv=META&&META.sw&&META.sw[key];let ex=null;
  if(sv&&sw){ex={p:[sv[0],sv[1],.06,.62],c:[.3*sw*GAIN,.85*sw*GAIN,1*sw*GAIN]};
   /* remember where the sword is in the world, so it lights the foe next frame */
   try{const q=M0.inverse().transformPoint(lo.M.transformPoint(new DOMPoint(sv[0]*w-w/2,sv[1]*w-w/2)));LIT.sw={x:q.x,y:q.y,k:sw}}catch(e){}}
  return render(im,nm,[0,0,1,1],sz,sz,lo.L,ex,AMB)},
 /* foes: draws the lit picture and returns true, or returns false (no normal map yet) so the caller draws it plain */
 draw(g,im,sx,sy,sw,sh,dx,dy,dw,dh,nmx,amb){if(!M0||!ok(im)||!(dw>0&&dh>0))return false;const nm=nmx||nmFor(im);if(!ok(nm))return false;
  const lo=local(g,dx,dy,dw,dh,1);if(!lo)return false;const k=Math.hypot(lo.M.a,lo.M.b),W=im.naturalWidth||im.width,H=im.naturalHeight||im.height;
  let ow=q32(dw*k),oh=q32(dh*k);const f=Math.min(1,640/Math.max(ow,oh));ow=Math.max(32,Math.round(ow*f));oh=Math.max(32,Math.round(oh*f));
  const o=render(im,nm,[sx/W,sy/H,sw/W,sh/H],ow,oh,lo.L,null,amb||EAMB);if(!o)return false;g.drawImage(o,dx,dy,dw,dh);return true},
 _ls:()=>LS};
window.LIT=LIT;
(function look(){if(PSC&&!gl.getProgramParameter(pr,PSC.COMPLETION_STATUS_KHR)&&!gl.isContextLost()){setTimeout(look,30);return}setup()})();
})();
