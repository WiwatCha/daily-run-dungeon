/* PFX (TUM 17 Dec 2026): fight post effects on one WebGL layer drawn over canvas #c (the 2D fight keeps drawing as before).
   1) Bloom only on bright things (sword, stars, bullet cores, PERFECT): bright-pass on the brightest channel, soft glow in 2 sizes.
   2) Colour grade per planet (BGK): warm orange Ignis, cool green wind, violet thunder ... strongest in the shadows, light on bright HUD colours.
   3) Shockwave: the picture bends in a ring on parry success and heavy slash (no drawn ring line).
   ON by default (TUM 18 Dec). ?pfx=0 off, ?pfx=1 on + small test badge (kept for the tab, also read from the main game's URL). Parts: ?bloom=0 ?grade=0 ?shock=0.
   GLASS mode (26 Dec, iPad Pro stutter): copying the whole 2D canvas into WebGL costs Safari's engine 11-22 ms a frame at iPad Pro size (Mac M1 Max: 36 fps with
   effects, 120 without), whatever the texture options. There the sharp 2D canvas stays on screen by itself and this layer lies over it like tinted glass: it gets
   a half-size copy (3 ms; 1/4 size saves 1 ms more, but thin gold lines lose their glow) and draws only what the effects change. ?pfxg=1 / ?pfxg=0 forces it on / off (tests).
   Never on html.low / parent.LOW; turns itself off when frames run slow. Shockwave off with reduced-motion or screen shake off. */
(function(){
const QS=new URLSearchParams(location.search);let PQ=null;try{if(parent!==window)PQ=new URLSearchParams(parent.location.search)}catch(e){}
const arg=k=>QS.has(k)?QS.get(k):PQ&&PQ.has(k)?PQ.get(k):null;
let want=arg('pfx');try{if(want!=null)sessionStorage.setItem('drf-pfx',want);else want=sessionStorage.getItem('drf-pfx')}catch(e){}
const P0={on:false,wave(){},hit(){},frame(){},enable(){}};let G={L:{fx:0,fy:0,k:1},dpr:1,S:1,bg:'fire',opt:null};window.PFX=P0;
/* TUM 18 Dec 09:49: ON by default in the main game; ?pfx=0 turns it off (kept for the tab) */
const SHOWB=want!=null&&arg('pfx')!=null;if(want==='0')return;
let low=document.documentElement.classList.contains('low');try{low=low||!!(parent&&parent.LOW)||parent.document.documentElement.classList.contains('low')}catch(e){}
if(low)return;
/* tests (tools/pfx shots): window.__pfxNow overrides the clock, window.__pfxCap(kind) is told about each big hit */
const NOW=()=>window.__pfxNow!=null?window.__pfxNow:performance.now();
const RM=!!(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches);
const USE={bloom:arg('bloom')!=='0',grade:arg('grade')!=='0',shock:arg('shock')!=='0'};
const src=document.getElementById('c');if(!src)return;
/* every browser on iPhone / iPad and Safari on Mac = WebKit, vendor "Apple ..." */const GLASS=arg('pfxg')!=null?arg('pfxg')==='1':/apple/i.test(navigator.vendor||'');
const fx=document.createElement('canvas');fx.id='pfx';fx.setAttribute('aria-hidden','true');
fx.style.cssText='position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;cursor:default';
const gl=fx.getContext('webgl',{alpha:GLASS,antialias:false,depth:false,stencil:false,premultipliedAlpha:GLASS,preserveDrawingBuffer:false,powerPreference:'high-performance'});
if(!gl)return;
src.after(fx);
/* test badge (flag only): shows that the effects are on, or why they switched off */
const bd=document.createElement('div');bd.style.cssText='position:fixed;left:8px;bottom:8px;z-index:60;padding:3px 8px;font:600 12px Kanit,sans-serif;color:#1a1200;background:#ffd76a;border-radius:3px;pointer-events:none;opacity:.85';bd.textContent='PFX ON';if(SHOWB)document.body.appendChild(bd);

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
const HP=(()=>{try{const f=gl.getShaderPrecisionFormat(gl.FRAGMENT_SHADER,gl.HIGH_FLOAT);return f&&f.precision>0}catch(e){return false}})();
const H=(HP?'precision highp float;':'precision mediump float;')+'varying vec2 v;uniform sampler2D t;uniform vec2 px;';
/* 4 bilinear taps = 4x4 source texels, so thin sword lines are not lost when shrinking 4x */
const F_PRE=H+'uniform float th;vec3 b(vec2 o){vec3 c=texture2D(t,v+o*px).rgb;float m=max(c.r,max(c.g,c.b));return c*smoothstep(th,th+.18,m)*(.35+.65*smoothstep(.15,.6,m-min(c.r,min(c.g,c.b))));}'+
 'void main(){gl_FragColor=vec4((b(vec2(-1.,-1.))+b(vec2(1.,-1.))+b(vec2(-1.,1.))+b(vec2(1.,1.)))*.25,1.);}';
const F_DOWN=H+'void main(){gl_FragColor=vec4((texture2D(t,v+px*vec2(-1.,-1.)).rgb+texture2D(t,v+px*vec2(1.,-1.)).rgb+texture2D(t,v+px*vec2(-1.,1.)).rgb+texture2D(t,v+px*vec2(1.,1.)).rgb)*.25,1.);}';
/* 9-tap gaussian in 5 linear taps */
const F_BLUR=H+'uniform vec2 d;void main(){vec2 o1=d*px*1.3846,o2=d*px*3.2308;vec3 c=texture2D(t,v).rgb*.2270+(texture2D(t,v+o1).rgb+texture2D(t,v-o1).rgb)*.3162+(texture2D(t,v+o2).rgb+texture2D(t,v-o2).rgb)*.0703;gl_FragColor=vec4(c,1.);}';
const F_OUT=H+'uniform sampler2D b1,b2;uniform vec2 res;uniform vec4 w[4];uniform float bk;uniform vec4 fr;uniform vec3 lift,gain;uniform float sat,con,amt;uniform vec3 zm;uniform vec4 imp;uniform float cab;uniform float glass;'+
 'const vec3 LW=vec3(.2126,.7152,.0722);vec2 U(vec2 p){return vec2(p.x/res.x,1.-p.y/res.y);}'+
 'void main(){vec2 fp=vec2(v.x,1.-v.y)*res;vec2 zp=zm.xy+(fp-zm.xy)/(1.+zm.z);vec2 off=vec2(0.);float rim=0.;'+
 'for(int i=0;i<4;i++){vec4 q=w[i];if(q.w<=0.)continue;float r=q.z;vec2 dd=zp-q.xy;float dl=length(dd);float wd=max(18.,r*.3);float x=(dl-r)/wd;float g=exp(-x*x*2.2);'+
 ' off+=dd/max(dl,1.)*q.w*x*g*2.1;rim+=min(q.w,40.)*g*.004;}'+
 'vec2 sp=zp-off;vec2 rv=sp-zm.xy;float rl=length(rv);vec2 cv=(rl>1.?rv/rl:vec2(0.))*cab*exp(-rl/(res.y*.22))*smoothstep(0.,40.,rl)+off*.22;'+
 'vec3 c=vec3(texture2D(t,U(sp-cv)).r,texture2D(t,U(sp)).g,texture2D(t,U(sp+cv)).b),c0=c;'+
 'float fm=step(fr.x,fp.x)*step(fp.x,fr.z)*step(fr.y,fp.y)*step(fp.y,fr.w);float l=dot(c,LW);vec3 gr=c*gain+lift*(1.-c);gr=mix(vec3(dot(gr,LW)),gr,sat);gr=(gr-.5)*con+.5;'+
 'float sa=max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));c=mix(c,clamp(gr,0.,1.),fm*amt*(1.-.55*smoothstep(.55,1.,l))*(1.-.6*smoothstep(.35,.8,sa)));'+
 'vec2 bu=U(zp);vec3 bl=(texture2D(b1,bu).rgb*.9+texture2D(b2,bu).rgb*1.1)*bk*fm;c=c+bl*(1.-c*.85)+c*rim;'+
 /* impact frame (anime style): frame A = dark ink on warm paper, frame B = gold-white shapes on black, soft warm glow from the hit point (gradient, no rays) */
 'if(imp.w>0.){float l2=dot(c,LW);float ink=smoothstep(.2,.34,l2);float rd=length(fp-imp.xy)/res.y;'+
 ' vec3 pa=mix(vec3(1.,.95,.82),vec3(1.,.86,.62),smoothstep(0.,.7,rd));vec3 A=mix(pa,vec3(.07,.03,.1),ink);'+
 ' vec3 hi=mix(vec3(1.,.74,.28),vec3(1.,.98,.92),smoothstep(.45,.9,l2));vec3 dk=mix(vec3(.16,.06,.02),vec3(.02,.015,.05),smoothstep(0.,.5,rd));vec3 B=mix(dk,hi,ink);'+
 ' c=mix(c,mix(A,B,imp.z),imp.w*fm);}'+
 /* glass: canvas below stays visible, out = below*(1-a) + this. a is the least cover that gives the wanted colour with
    this <= a: a colour brighter than its own alpha is not a legal pixel and Safari wrapped it round to blue / green specks. Where the picture bends or is inked, this layer covers it fully (m = 1) */
 'if(glass>0.){c=clamp(c,0.,1.);vec3 k=min((c0-c)/max(c0,vec3(.02)),.15),j=(c-c0)/max(1.-c0,vec3(.08));k=max(k,j);float a=clamp(max(k.r,max(k.g,k.b)),0.,1.);vec3 d=clamp(c-c0*(1.-a),vec3(0.),vec3(a));'+
 ' float m=max(smoothstep(.4,2.5,(length(sp-fp)+length(cv))*glass),step(.001,imp.w)*fm);gl_FragColor=mix(vec4(d,a),vec4(c,1.),m);return;}'+
 'gl_FragColor=vec4(c,1.);}';
function sh(t,s){const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);return o}
function prog(fs){const p=gl.createProgram();gl.attachShader(p,sh(gl.VERTEX_SHADER,VS));gl.attachShader(p,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(p,0,'p');gl.linkProgram(p);return p}
/* the first question about a shader waits until it is built: 4 x 0.18 s of frozen picture when a fight opened in WebKit (26 Dec). So: start all, look every 30 ms without waiting,
   and until then PFX.on is false, the 2D fight draws its plain effects */
function info(p){if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw new Error(gl.getProgramInfoLog(p));const u={};const n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);
 for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),nm=a.name.replace(/\[0\]$/,'');u[nm]=gl.getUniformLocation(p,a.name)}return{p,u}}
const PR={pre:prog(F_PRE),down:prog(F_DOWN),blur:prog(F_BLUR),out:prog(F_OUT)},PSC=gl.getExtension('KHR_parallel_shader_compile');let rdy=false;
const vb=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
function tex(){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function rt(w,h){const t=tex();gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{t,f,w,h}}
const scene=tex();let A,B,C,D,cw=0,ch=0,ow=0,oh=0/* size of this layer: glass = half the canvas, it only holds soft light or the half-size copy */;
const SM=GLASS?document.createElement('canvas'):null,SX=SM&&SM.getContext('2d',{alpha:false});function small(){SX.drawImage(src,0,0,ow,oh);return SM}
function size(){const w=src.width,h=src.height;if(w===cw&&h===ch)return;cw=w;ch=h;ow=GLASS?w>>1:w;oh=GLASS?h>>1:h;fx.width=ow;fx.height=oh;if(SM){SM.width=ow;SM.height=oh}
 for(const r of[A,B,C,D])if(r){gl.deleteTexture(r.t);gl.deleteFramebuffer(r.f)}
 const w4=Math.max(8,w>>2),h4=Math.max(8,h>>2);A=rt(w4,h4);B=rt(w4,h4);C=rt(Math.max(4,w4>>1),Math.max(4,h4>>1));D=rt(C.w,C.h)}
function pass(P,to,inp,setU){gl.useProgram(P.p);gl.bindFramebuffer(gl.FRAMEBUFFER,to?to.f:null);gl.viewport(0,0,to?to.w:ow,to?to.h:oh);
 gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,inp.t||inp);gl.uniform1i(P.u.t,0);if(P.u.px)gl.uniform2f(P.u.px,1/(inp.w||cw),1/(inp.h||ch));if(setU)setU(P.u);gl.drawArrays(gl.TRIANGLE_STRIP,0,4)}

/* shockwaves: x,y in field units (same as P.x/E.x), str 0..1 */
const WV=[];let lastW=0;
const wavesOn=()=>USE.shock&&!RM&&!(G.opt&&G.opt.sh===0);
function wave(x,y,str,big){if(!wavesOn())return;const now=NOW(),d=big?620:480;
 if(now-lastW<90&&WV.length){const w=WV[WV.length-1];w.s=Math.max(w.s,str);w.b=w.b||big;w.d=Math.max(w.d,d);return}lastW=now;
 if(WV.length>=4)WV.shift();WV.push({x,y,s:str,b:big,d,t0:now})}
/* big moments (TUM 18 Dec "ให้ดู Wow"): kind pf = PERFECT parry (impact frame + 3x wave + colour split), heavy / heavypf = heavy slash (big wave + zoom punch + colour split), parry = plain wave.
   Impact frame follows the PERFECT light switch (OPT.pf) and reduced-motion; zoom and waves follow screen shake. */
const IM={t0:-1e9,x:0,y:0},ZM={t0:-1e9,x:0,y:0,a:0},CA={t0:-1e9,a:0};
function hit(x,y,kind){if(!on)return;if(window.__pfxCap)try{window.__pfxCap(kind)}catch(e){}const now=NOW(),o=G.opt||{},pf=kind==='pf'||kind==='heavypf',hv=kind==='heavy'||kind==='heavypf';
 wave(x,y,pf||hv?1:.55,pf||hv);
 if(pf&&o.pf!==0&&!RM&&now-IM.t0>300){IM.t0=now;IM.x=x;IM.y=y}
 if(hv&&wavesOn()){ZM.t0=now;ZM.x=x;ZM.y=y;ZM.a=pf?.075:.06}
 if((pf||hv)&&wavesOn()){CA.t0=now;CA.a=pf?7:5}}
let dead=false,wish=(()=>{try{return JSON.parse(localStorage.getItem('hopt')||'{}').fx!==0}catch(e){return true}})(),on=false,slow=0,fr=0,acc=0,t0=0;const GUARD=arg('pfxslow')!=='0';/* ?pfxslow=0 = keep on even when slow (tests) */
const WU=new Float32Array(16);
function frame(L,dpr,S,bg,opt){if(!on)return;if(L)G={L,dpr,S,bg,opt};try{
 size();const now=NOW();
 /* slow guard (like the backdrop): after 2 s, if the average frame of the last 90 is over 26 ms, switch off and show the plain canvas */
 if(t0&&GUARD){const dt=now-t0;if(dt<200){acc+=dt;fr++}if(fr>=90){if(acc/fr>26&&++slow>=2){off('slow');return}else if(acc/fr<=26)slow=0;acc=0;fr=0}}t0=now;
 gl.bindTexture(gl.TEXTURE_2D,scene);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true);/* opaque picture: premultiplied = same colours, and Safari then skips a slow conversion */if(GLASS)gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,GLASS?small():src);
 const sc={t:scene,w:cw,h:ch};
 if(USE.bloom){pass(PR.pre,A,sc,u=>gl.uniform1f(u.th,.78));pass(PR.blur,B,A,u=>gl.uniform2f(u.d,1,0));pass(PR.blur,A,B,u=>gl.uniform2f(u.d,0,1));
  pass(PR.down,C,A);pass(PR.blur,D,C,u=>gl.uniform2f(u.d,1,0));pass(PR.blur,C,D,u=>gl.uniform2f(u.d,0,1))}
 /* waves -> canvas pixels */
 WU.fill(0);const Lk=G.L,dp=G.dpr||1,Sv=G.S||1;
 for(let i=WV.length-1;i>=0;i--)if(now-WV[i].t0>WV[i].d)WV.splice(i,1);
 WV.forEach((w,i)=>{const t=(now-w.t0)/w.d,e=1-Math.pow(1-t,3),R=(w.b?400:150+170*w.s)*Sv*Lk.k*dp;
  WU[i*4]=(Lk.fx+w.x*Lk.k)*dp;WU[i*4+1]=(Lk.fy+w.y*Lk.k)*dp;WU[i*4+2]=12*dp+R*e;WU[i*4+3]=(w.b?36:7+9*w.s)*Lk.k*dp*Math.pow(1-t,1.5)});
 const PX=(x,y)=>[(Lk.fx+x*Lk.k)*dp,(Lk.fy+y*Lk.k)*dp];
 /* impact frame: A 0-50 ms, B 50-110 ms, B fades out by 190 ms */
 const it=now-IM.t0,ia=it<110?1:it<190?1-(it-110)/80:0,ip=PX(IM.x,IM.y);
 const zt=(now-ZM.t0)/260,za=zt<1?ZM.a*Math.pow(1-zt,2):0,zp=PX(ZM.x,ZM.y);
 const ct=(now-CA.t0)/300,cab=ct<1?CA.a*Lk.k*dp*Math.pow(1-ct,2):0;
 const gd=USE.grade?(GR[G.bg]||GR.fire):null;
 gl.useProgram(PR.out.p);const u=PR.out.u;
 gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,A.t);gl.uniform1i(u.b1,1);
 gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,C.t);gl.uniform1i(u.b2,2);
 pass(PR.out,null,sc,u=>{gl.uniform2f(u.res,cw,ch);gl.uniform4fv(u.w,WU);gl.uniform1f(u.bk,USE.bloom?.9:0);gl.uniform3f(u.zm,zp[0],zp[1],za);gl.uniform4f(u.imp,ip[0],ip[1],it<50?0:1,ia);gl.uniform1f(u.cab,cab);gl.uniform1f(u.glass,GLASS?1/dp:0);/* grade rect: L.gx/L.gw = PC arena (whole play area left of the HUD column), else the field */gl.uniform4f(u.fr,(Lk.gw?Lk.gx:Lk.fx)*dp,Lk.fy*dp,(Lk.gw?Lk.gx+Lk.gw:Lk.fx+(Lk.fw||cw/dp))*dp,(Lk.fy+(Lk.fh||ch/dp))*dp);
  gl.uniform3fv(u.lift,gd?gd.lift:[0,0,0]);gl.uniform3fv(u.gain,gd?gd.gain:[1,1,1]);gl.uniform1f(u.sat,gd?gd.sat:1);gl.uniform1f(u.con,gd?gd.con:1);gl.uniform1f(u.amt,gd?gd.amt:0)});
}catch(e){console.warn('pfx',e);P0.err=String(e&&e.message||e).slice(0,90);off('err')}}
/* options menu switch (OPT.fx). Pictures loaded while it was off may taint the canvas: then it switches off with the badge reason */
function enable(v){if(dead)return;wish=!!v;on=wish&&rdy;P0.on=on;fx.style.display=on?'':'none';t0=0;fr=0;acc=0;slow=0}
function off(why){dead=true;on=false;P0.on=false;P0.why=why;fx.remove();bd.style.background='#ff8a8a';bd.textContent='PFX OFF: '+({slow:'เครื่องช้า (ลอง &pfxslow=0)',err:'WebGL error: '+(P0.err||''),lost:'WebGL หลุด'}[why]||why)}
fx.addEventListener('webglcontextlost',e=>{e.preventDefault();off('lost')});
Object.assign(P0,{on,glass:GLASS,wave,hit,frame,use:USE,off,enable,GR});fx.style.display=on?'':'none';
(function look(){if(dead)return;if(PSC&&Object.values(PR).some(p=>!gl.getProgramParameter(p,PSC.COMPLETION_STATUS_KHR))&&!gl.isContextLost()){setTimeout(look,30);return}
 try{for(const k in PR)PR[k]=info(PR[k])}catch(e){console.warn('pfx',e);P0.err=String(e);off('err');return}rdy=true;enable(wish)})();
})();
