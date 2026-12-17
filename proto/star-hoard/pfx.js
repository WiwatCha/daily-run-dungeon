/* PFX (TUM 17 Dec 2026): fight post effects on one WebGL layer drawn over canvas #c (the 2D fight keeps drawing as before).
   1) Bloom only on bright things (sword, stars, bullet cores, PERFECT): bright-pass on the brightest channel, soft glow in 2 sizes.
   2) Colour grade per planet (BGK): warm orange Ignis, cool green wind, violet thunder ... strongest in the shadows, light on bright HUD colours.
   3) Shockwave: the picture bends in a ring on parry success and heavy slash (no drawn ring line).
   Test flag: ?pfx=1 on (kept for the tab, also read from the main game's URL), ?pfx=0 off. Parts: ?bloom=0 ?grade=0 ?shock=0.
   Never on html.low / parent.LOW; turns itself off when frames run slow. Shockwave off with reduced-motion or screen shake off. */
(function(){
const QS=new URLSearchParams(location.search);let PQ=null;try{if(parent!==window)PQ=new URLSearchParams(parent.location.search)}catch(e){}
const arg=k=>QS.has(k)?QS.get(k):PQ&&PQ.has(k)?PQ.get(k):null;
let want=arg('pfx');try{if(want!=null)sessionStorage.setItem('drf-pfx',want);else want=sessionStorage.getItem('drf-pfx')}catch(e){}
const P0={on:false,wave(){},frame(){}};let G={L:{fx:0,fy:0,k:1},dpr:1,S:1,bg:'fire',opt:null};window.PFX=P0;
if(want!=='1')return;
let low=document.documentElement.classList.contains('low');try{low=low||!!(parent&&parent.LOW)||parent.document.documentElement.classList.contains('low')}catch(e){}
if(low)return;
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const USE={bloom:arg('bloom')!=='0',grade:arg('grade')!=='0',shock:arg('shock')!=='0'};
const src=document.getElementById('c');if(!src)return;
const fx=document.createElement('canvas');fx.id='pfx';fx.setAttribute('aria-hidden','true');
fx.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;cursor:default';
const gl=fx.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,premultipliedAlpha:false,preserveDrawingBuffer:false,powerPreference:'high-performance'});
if(!gl)return;
src.after(fx);

/* per-planet grade: lift = colour added to the shadows, gain = highlight tint, sat, contrast, amt = how much */
const GR={
 fire:   {lift:[.024,.006,-.006],gain:[1.04,.98,.92],sat:1.06,con:1.05,amt:.85},
 wind:   {lift:[-.004,.022,.016],gain:[.95,1.04,.99],sat:1.04,con:1.04,amt:.85},
 thunder:{lift:[.014,0,.032],gain:[.97,.96,1.05],sat:1.06,con:1.06,amt:.85},
 earth:  {lift:[.022,.013,0],gain:[1.03,1.0,.92],sat:.96,con:1.04,amt:.85},
 water:  {lift:[-.006,.012,.03],gain:[.95,1.0,1.04],sat:1.04,con:1.04,amt:.85},
 light:  {lift:[.02,.017,.008],gain:[1.03,1.01,.97],sat:.98,con:.98,amt:.8},
 dark:   {lift:[.012,0,.026],gain:[.97,.94,1.03],sat:.94,con:1.07,amt:.85}};

const VS='attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
const H='precision mediump float;varying vec2 v;uniform sampler2D t;uniform vec2 px;';
/* 4 bilinear taps = 4x4 source texels, so thin sword lines are not lost when shrinking 4x */
const F_PRE=H+'uniform float th;vec3 b(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;float m=max(c.r,max(c.g,c.b));return c*smoothstep(th,th+.18,m)*(.35+.65*smoothstep(.15,.6,m-min(c.r,min(c.g,c.b))));}'+
 'void main(){gl_FragColor=vec4((b(vec2(-1.,-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.,1.)))*.25,1.);}';
const F_DOWN=H+'void main(){gl_FragColor=vec4((texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px*vec2(1.,1.)).rgb)*.25,1.);}';
/* 9-tap gaussian in 5 linear taps */
const F_BLUR=H+'uniform vec2 d;void main(){vec2 o1=d*px*1.3846,o2=d*px*3.2308;vec3 c=texture2D(t,v).rgb*.2270+(texture2D(t,v+o1).rgb+texture2D(t,v-o1).rgb)*.3162+(texture2D(t,v+o2).rgb+texture2D(t,v-o2).rgb)*.0703;gl_FragColor=vec4(c,1.);}';
const F_OUT=H+'uniform sampler2D b1,b2;uniform vec2 res;uniform vec4 w[4];uniform float bk;uniform vec4 fr;uniform vec3 lift,gain;uniform float sat,con,amt;'+
 'void main(){vec2 fp=vec2(v.x,1.-v.y)*res;vec2 off=vec2(0.);float rim=0.;'+
 'for(int i=0;i<4;i++){vec4 q=w[i];if(q.w<=0.)continue;float r=q.z;vec2 dd=fp-q.xy;float dl=length(dd);float wd=max(18.,r*.34);float x=(dl-r)/wd;float g=exp(-x*x*2.2);'+
 ' off+=dd/max(dl,1.)*q.w*x*g*2.1;rim+=q.w*g*.0035;}'+
 'vec2 uo=vec2(off.x,-off.y)/res;vec2 uv=v-uo;float ca=length(uo)*.35;'+
 'vec3 c=vec3(texture2D(t,uv-uo*ca).r,texture2D(t,uv).g,texture2D(t,uv+uo*ca).b);'+
 'float fm=step(fr.x,fp.x)*step(fp.x,fr.z)*step(fr.y,fp.y)*step(fp.y,fr.w);float l=dot(c,vec3(.2126,.7152,.0722));vec3 gr=c*gain+lift*(1.-c);gr=mix(vec3(dot(gr,vec3(.2126,.7152,.0722))),gr,sat);gr=(gr-.5)*con+.5;'+
 'float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(c,clamp(gr,0.,1.),fm*amt*(1.-.55*smoothstep(.55,1.,l))*(1.-.6*smoothstep(.35,.8,sa)));'+
 'vec3 bl=(texture2D(b1,v).rgb*.9+texture2D(b2,v).rgb*1.1)*bk*fm;c=c+bl*(1.-c*.85)+c*rim;gl_FragColor=vec4(c,1.);}';

function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw new Error(gl.getShaderInfoLog(o));return o}
function prog(fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);
 if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
 for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace(/\[0\]$/,'');u[nm]=gl.getUniformLocation(p,a.name)}return{p,u}}
let PR;try{PR={pre:prog(F_PRE),down:prog(F_DOWN),blur:prog(F_BLUR),out:prog(F_OUT)}}catch(e){console.warn('pfx',e);fx.remove();return}
const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
function tex(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function rt(w,h){const t=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
const scene=tex();let A,B,C,D,cw=0,ch=0;
function size(){const w=src.width,h=src.height;if(w===cw&&h===ch)return;cw=w;ch=h;fx.width=w;fx.height=h;
 for(const r of[A,B,C,D])if(r){gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f)}
 const w4=Math.max(8,w>>2),h4=Math.max(8,h>>2);A=rt(w4,h4);B=rt(w4,h4);C=rt(Math.max(4,w4>>1),Math.max(4,h4>>1));D=rt(C.w,C.h)}
function pass(P,to,inp,setU){gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:cw,to?to.h:ch);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,inp.t||inp);gl.uniform1i(P.u.t,0);if(P.u.px)gl.uniform2f(P.u.px,1/(inp.w||cw),1/(inp.h||ch));if(setU)setU(P.u);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}

/* shockwaves: x,y in field units (same as P.x/E.x), str 0..1 */
const WV=[];let lastW=0;
const wavesOn=()=>USE.shock&&!RM&&!(G.opt&&G.opt.sh===0);
function wave(x,y,str){if(!wavesOn())return;const now=performance.now();
 if(now-lastW<90&&WV.length){const w=WV[WV.length-1];w.s=Math.max(w.s,str);return}lastW=now;
 if(WV.length>=4)WV.shift();WV.push({x,y,s:str,t0:now})}
const DUR=480;
let on=true,slow=0,fr=0,acc=0,t0=0;const GUARD=arg('pfxslow')!=='0';/* ?pfxslow=0 = keep on even when slow (tests) */
const WU=new Float32Array(16);
function frame(L,dpr,S,bg,opt){if(!on)return;if(L)G={L,dpr,S,bg,opt};try{
 size();const now=performance.now();
 /* slow guard (like the backdrop): after 2 s, if the average frame of the last 90 is over 26 ms, switch off and show the plain canvas */
 if(t0&&GUARD){const dt=now-t0;if(dt<200){acc+=dt;fr++}if(fr>=90){if(acc/fr>26&&++slow>=2){off('slow');return}else if(acc/fr<=26)slow=0;acc=0;fr=0}}t0=now;
 gl.bindTexture(gl.TEXTURE_2D,scene);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,src);
 const sc={t:scene,w:cw,h:ch};
 if(USE.bloom){pass(PR.pre,A,sc,u=>gl.uniform1f(u.th,.78));pass(PR.blur,B,A,u=>gl.uniform2f(u.d,1,0));pass(PR.blur,A,B,u=>gl.uniform2f(u.d,0,1));
  pass(PR.down,C,A);pass(PR.blur,D,C,u=>gl.uniform2f(u.d,1,0));pass(PR.blur,C,D,u=>gl.uniform2f(u.d,0,1))}
 /* waves -> canvas pixels */
 WU.fill(0);const Lk=G.L,dp=G.dpr||1,Sv=G.S||1;
 for(let i=WV.length-1;i>=0;i--)if(now-WV[i].t0>DUR)WV.splice(i,1);
 WV.forEach((w,i)=>{const t=(now-w.t0)/DUR,e=1-Math.pow(1-t,3),R=(150+170*w.s)*Sv*Lk.k*dp;
  WU[i*4]=(Lk.fx+w.x*Lk.k)*dp;WU[i*4+1]=(Lk.fy+w.y*Lk.k)*dp;WU[i*4+2]=12*dp+R*e;WU[i*4+3]=(7+9*w.s)*Lk.k*dp*Math.pow(1-t,1.5)});
 const gd=USE.grade?(GR[G.bg]||GR.fire):null;
 gl.useProgram(PR.out.p);const u=PR.out.u;
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform1i(u.b1,1);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,C.t);gl.uniform1i(u.b2,2);
 pass(PR.out,null,sc,u=>{gl.uniform2f(u.res,cw,ch);gl.uniform4fv(u.w,WU);gl.uniform1f(u.bk,USE.bloom?.9:0);gl.uniform4f(u.fr,Lk.fx*dp,Lk.fy*dp,(Lk.fx+(Lk.fw||cw/dp))*dp,(Lk.fy+(Lk.fh||ch/dp))*dp);
  gl.uniform3fv(u.lift,gd?gd.lift:[0,0,0]);gl.uniform3fv(u.gain,gd?gd.gain:[1,1,1]);gl.uniform1f(u.sat,gd?gd.sat:1);gl.uniform1f(u.con,gd?gd.con:1);gl.uniform1f(u.amt,gd?gd.amt:0)});
}catch(e){console.warn('pfx',e);off('err')}}
function off(why){on=false;P0.on=false;P0.why=why;fx.remove()}
fx.addEventListener('webglcontextlost',e=>{e.preventDefault();off('lost')});
Object.assign(P0,{on:true,wave,frame,use:USE,off,GR});
})();
