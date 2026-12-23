/* Captain Scarlet as a layered 2D rig in the Control Room (TUM 23 Dec 2026).
   Part 1, ScarletRig: 15 layers cut from her original painting (art/heroes/rig/scarlet/), bent as meshes in one
   small WebGL canvas: breathing, weight shift, head turn, eyes, drawn blink, hair / skirt / gun on springs.
   The standing shin and boot (below y 2200) were missing in the painting and are drawn on.
   Coordinates are pixels of the 1664x2496 master picture (1.6233 x scarlet_full.webp + (0.2, 61.2)).
   Part 2, the host: lays that canvas over her <img class="br-mate">, which stays for taps, layout and a soft shadow.
   Off = the still picture with js/mate-jiggle.js, as before: ?rig=0, low graphics, reduced motion, no WebGL,
   a layer that fails to load, or a frame rate that stays low for a few seconds. */
(()=>{
function ScarletRig(cv,A){
const W=1760,H=2950,I=A.info,gl=cv.getContext('webgl',{premultipliedAlpha:true,alpha:true,antialias:true,preserveDrawingBuffer:!!A.keep});if(!gl)throw'no webgl';
const clamp=(v,a,b)=>v<a?a:v>b?b:v,ss=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)},G=(dx,dy,r)=>Math.exp(-(dx*dx+dy*dy)/(r*r));
const VS=`attribute vec2 p;attribute vec2 t;attribute vec2 r;uniform vec4 v;varying vec2 u;varying vec2 w;void main(){u=t;w=r;gl_Position=vec4(p*v.xy+v.zw,0.,1.);}`;
const FS=`precision highp float;varying vec2 u;varying vec2 w;uniform sampler2D s,m;uniform int k;uniform vec4 b;uniform vec2 o;uniform float T,gw,cl,al,br;uniform vec3 L0,L1,L2,L3,L4,L5,L6;
void main(){vec4 c=texture2D(s,u);
 if(k==1){vec2 q=(w-b.xy)/(b.zw-b.xy);if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)discard;c*=texture2D(m,q).a;}
 if(k==1||k==2){float y=-1.;vec3 P[7];P[0]=L0;P[1]=L1;P[2]=L2;P[3]=L3;P[4]=L4;P[5]=L5;P[6]=L6;
  for(int i=0;i<6;i++){if(w.x>=P[i].x&&w.x<=P[i+1].x){float f=(w.x-P[i].x)/max(P[i+1].x-P[i].x,.01);y=mix(mix(P[i].y,P[i+1].y,f),mix(P[i].z,P[i+1].z,f),cl);}}
  if(cl>.02){if(y<0.)c*=1.-smoothstep(.1,.5,cl);else c*=smoothstep(-.8,.8,w.y-y);}}
 if(gw>0.&&c.a>.01){vec3 h=c.rgb/c.a;float f=smoothstep(.30,.62,h.g)*smoothstep(.72,.95,h.r)*(1.-smoothstep(.30,.62,h.b));
  float n=sin(w.y*.012-T*2.1+sin(w.x*.008+T*.7)*1.6)*.5+.5;c.rgb+=c.a*f*gw*(n-.35)*vec3(.34,.17,.03);}
 gl_FragColor=vec4(c.rgb*br,c.a)*al;}`;
const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw gl.getShaderInfoLog(o);return o};
const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);gl.useProgram(pr);
const ul=n=>gl.getUniformLocation(pr,n),U={};['v','s','m','k','b','T','gw','cl','al','br','L0','L1','L2','L3','L4','L5','L6'].forEach(n=>U[n]=ul(n));
const aP=gl.getAttribLocation(pr,'p'),aT=gl.getAttribLocation(pr,'t'),aR=gl.getAttribLocation(pr,'r');[aP,aT,aR].forEach(a=>gl.enableVertexAttribArray(a));
gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
const TM=A.max||2048;
function tex(im){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);const pw=v=>{let n=1;while(n<v)n*=2;return n};
 // power-of-two copy so mipmaps work in WebGL1 (the picture is drawn at 25-100%)
 const w=im.width,h=im.height,c=document.createElement('canvas');c.width=Math.min(TM,pw(w));c.height=Math.min(TM,pw(h));const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
 const ex=gl.getExtension('EXT_texture_filter_anisotropic');if(ex)gl.texParameterf(gl.TEXTURE_2D,ex.TEXTURE_MAX_ANISOTROPY_EXT,4);return t}
// ---- strands: root -> tip, in master pixels
const S=1.664,CH=[
 ['r1',[[690,145],[750,185],[800,178],[815,130]]],['r2',[[735,230],[830,290],[900,330],[945,290],[900,240],[855,250]]],
 ['r3',[[740,330],[850,380],[930,410],[985,450],[990,520]]],['r4',[[760,420],[850,480],[920,560],[975,600],[990,660]]],
 ['r5',[[800,470],[850,600],[880,720],[940,735],[985,690]]],['r6',[[745,560],[765,680],[850,780],[900,830],[955,825]]],
 ['l1',[[510,230],[465,280],[425,285]]],['l2',[[505,330],[455,400],[405,400],[400,350]]],['l3',[[520,420],[410,470],[330,450],[300,420],[350,378]]],
 ['l4',[[500,470],[400,520],[310,500],[262,470]]],['l5',[[480,500],[380,590],[260,620],[190,660],[172,760]]],['l6',[[460,560],[340,640],[265,690],[195,650]]],
 ['t1',[[590,135],[558,110],[580,68],[635,80]]],['t2',[[660,110],[700,100],[690,58]]],['t3',[[700,130],[745,100]]],
 ['bl',[[560,150],[530,220],[560,262],[592,266]],.5],['bL',[[500,190],[482,280],[520,335]],.7],['br',[[650,200],[660,250],[645,285]],.5],['bR',[[720,250],[738,310],[700,335]],.7],
 ['c1',[[690,850],[770,980],[830,1120],[890,1250]],1,1],['c2',[[780,850],[860,1000],[930,1110],[990,1200]],1,1],['c3',[[570,1040],[490,1120],[400,1220],[230,1370]],1,1],['c4',[[600,1050],[555,1140],[520,1235]],1,1]];
const N=[];const chains=CH.map(([id,pts,amp,cloth],ci)=>{const P=pts.map(p=>[p[0]*S,p[1]*S]);let L=0;const seg=[];for(let i=1;i<P.length;i++){const d=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);seg.push(d);L+=d}
 const n=Math.max(3,Math.round(L/62)),a=[];for(let j=0;j<=n;j++){let d=L*j/n,i=0;while(i<seg.length-1&&d>seg[i]){d-=seg[i];i++}const f=clamp(d/seg[i],0,1);
  const x=P[i][0]+(P[i+1][0]-P[i][0])*f,y=P[i][1]+(P[i+1][1]-P[i][1])*f,tx=(P[i+1][0]-P[i][0])/seg[i],ty=(P[i+1][1]-P[i][1])/seg[i];
  const q={x,y,nx:-ty,ny:tx,s:j/n,L:L*j/n,dx:0,dy:0,vx:0,vy:0,bx:0,by:0,cloth:!!cloth};a.push(q);N.push(q)}
 return{id,a,amp:amp||1,cloth:!!cloth,ph:ci*1.7}});
// ---- pose (what the actor wants) and springs (what the body does)
const st={t:0,ex:0,ey:0,hx:0,hy:0,hr:0,bx:0,br:0,blink:0,brow:0,smile:0,squint:0,arm:0};
const sp=(k,z)=>({x:0,v:0,k,z,step(to,dt){this.v+=((to-this.x)*this.k*this.k-2*this.z*this.k*this.v)*dt;this.x+=this.v*dt;return this.x}});
const q={gun:sp(3.4,.4),el:sp(3.2,.3),ex:sp(26,.9),ey:sp(26,.9),hx:sp(6.2,.72),hy:sp(5.8,.72),hr:sp(5,.62),bx:sp(2.6,.75),br:sp(3,.8),brow:sp(13,.6),smile:sp(9,.8),sq:sp(16,.8),arm:sp(4,.35),fl:sp(9,.45)};
const soft=[[835,896,78],[1015,874,90]].map(p=>({x:p[0],y:p[1],r:p[2],dx:0,dy:0,vx:0,vy:0,lx:null,ly:null}));
let look={x:0,y:0,on:0},want={x:0,y:0},sway=0,nextSway=1.5,nextLook=2,nextBlink=1.6,bl=null,react=-1,rk=0;
const B={br:0};
// ---- displacement fields
function bodyF(x,y,o){ // breathing + weight shift, whole figure
 const up=ss(2350,560,y),k=q.bx.x,b=B.br;
 let dx=k*(26*up*up+10*ss(2350,1300,y)*(1-ss(1300,900,y))),dy=Math.abs(k)*3*up;
 const c=ss(1330,820,y);dy-=b*6.5*c;const ch=G((x-1000)/1.25,y-880,230);dx+=(x-1010)*.011*b*ch;dy-=b*2.5*ch;
 const a=q.br.x*.012*ss(1500,700,y);dx+=-(y-1400)*a*.6*ss(1500,700,y);dy+=(x-1000)*a*.35;
 o[0]=dx;o[1]=dy;return o}
const PV=[1080,560];
function headF(x,y,o){bodyF(x,y,o);const a=q.hr.x*.044+q.hx.x*.012+q.fl.x*.03,c=Math.cos(a)-1,s=Math.sin(a),X=x-PV[0],Y=y-PV[1];o[2]=X*c-Y*s+q.hx.x*8;o[3]=X*s+Y*c+q.hy.x*6-q.fl.x*6;return o}
const t4=[0,0,0,0],t2=[0,0,0,0];
function turn(x,y,d){ // 2.5D head turn: near parts slide more than far parts
 const r2=((x-1000)*(x-1000)/(200*200)+(y-430)*(y-430)/(210*210)),n=1/(1+r2*r2*.6);return n*d}
function faceF(x,y,o){headF(x,y,t4);
 // neck: glued to the scarf line, free at the jaw
 const sl=x<1013?580:x<1060?588-(x-1013)*.2:578-(x-1060)*.78,n=x>1000?ss(0,62,sl-y+Math.max(0,1050-x)*.9+(y<470?60:0)):1;
 const z=turn(x,y,1),ns=G(x-968,y-478,34)*4.5+G(x-1005,y-515,60)*2;
 let dx=t4[2]+q.hx.x*(9*z+ns),dy=t4[3]+q.hy.x*(6*z+ns*.8);
 // brows and mouth
 const b1=G(x-1010,y-383,44)*ss(400,372,y-(1010-x)*.42),b2=G(x-925,y-427,30)*ss(436,424,y);dy-=q.brow.x*(b1*7+b2*5);dx+=q.brow.x*(-b1*1.5);
 const mR=G(x-1022,y-510,17),mL=G(x-982,y-522,15);dy-=q.smile.x*(mR*7+mL*3.2);dx+=q.smile.x*(mR*4.5-mL*2.5);
 dy+=q.sq.x*(G(x-1040,y-428,26)+G(x-932,y-478,22))*-2.4;
 o[0]=t4[0]+dx*n;o[1]=t4[1]+dy*n;return o}
function hairBase(x,y,o){headF(x,y,t4);const r=Math.hypot((x-1010),(y-350)*1.05),w=.18+.82*(1-ss(190,620,r)),z=turn(x,y,1);
 const back=ss(260,650,r);o[0]=t4[0]+t4[2]*w+q.hx.x*(11*z-3*back);o[1]=t4[1]+t4[3]*w+q.hy.x*(6.5*z);return o}
// ---- meshes
const clothW=(()=>{const c=document.createElement('canvas');c.width=A.img.cloth.width;c.height=A.img.cloth.height;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(A.img.cloth,0,0);const d=x.getImageData(0,0,c.width,c.height).data;return(X,Y)=>{const i=clamp(X/8-.5,0,c.width-1.01),j=clamp(Y/8-.5,0,c.height-1.01),a=i|0,b=j|0,f=i-a,g=j-b,v=(m,n)=>d[(n*c.width+m)*4]/255;return(v(a,b)*(1-f)+v(a+1,b)*f)*(1-g)+(v(a,b+1)*(1-f)+v(a+1,b+1)*f)*g}})();
const ARM=(x,y)=>{const l=1240+Math.max(0,y-900)*.13;return ss(l-6,l+22,x)*ss(700,1050,y)*(1-ss(1640,1700,y))*(1-ss(1440,1475,x))};
function mesh(n,g,kind,mask){const b=I[n],w=b[2]-b[0],h=b[3]-b[1],c=Math.ceil(w/g),r=Math.ceil(h/g),cv2=document.createElement('canvas');cv2.width=c*3;cv2.height=r*3;const x2=cv2.getContext('2d',{willReadFrequently:true});x2.drawImage(A.img[n],0,0,c*3,r*3);const px=x2.getImageData(0,0,c*3,r*3).data;
 const vm=new Int32Array((c+1)*(r+1)).fill(-1),R=[],T=[],X=[];const occ=(i,j)=>{for(let b=-1;b<4;b++)for(let a=-1;a<4;a++){const p=i*3+a,q=j*3+b;if(p>=0&&q>=0&&p<c*3&&q<r*3&&px[(q*c*3+p)*4+3]>4)return 1}return 0};
 const V=(i,j)=>{const k=j*(c+1)+i;if(vm[k]<0){vm[k]=R.length/2;R.push(b[0]+w*i/c,b[1]+h*j/r);T.push(i/c,j/r)}return vm[k]};
 for(let j=0;j<r;j++)for(let i=0;i<c;i++)if(occ(i,j)){const a=V(i,j),d=V(i+1,j),e=V(i,j+1),f=V(i+1,j+1);(i+j)&1?X.push(a,d,e,d,f,e):X.push(a,d,f,a,f,e)}
 const m={n,kind,R:new Float32Array(R),P:new Float32Array(R),cnt:X.length,nv:R.length/2,t:tex(A.img[n]),mask,b};
 const mk=(d,t)=>{const o=gl.createBuffer();gl.bindBuffer(t,o);gl.bufferData(t,d,gl.STATIC_DRAW);return o};m.bt=mk(new Float32Array(T),gl.ARRAY_BUFFER);m.br=mk(m.R,gl.ARRAY_BUFFER);m.bi=mk(new Uint16Array(X),gl.ELEMENT_ARRAY_BUFFER);m.bp=gl.createBuffer();
 if(kind==='hair'||kind==='body'||kind==='coat'){ // sparse strand weights
  const K=6;m.wi=new Uint16Array(m.nv*K);m.ww=new Float32Array(m.nv*K);m.aw=new Float32Array(m.nv);
  for(let i=0;i<m.nv;i++){const x=m.R[i*2],y=m.R[i*2+1];let gate=1;if(kind==='body'){gate=clothW(x,y);if(gate<.01)continue}
   const l=[];let sum=0;N.forEach((q,j)=>{if(q.cloth===(kind==='hair'))return;const s=q.cloth?95:58,w=G(x-q.x,y-q.y,s);if(w>.002)l.push([j,w])});l.sort((a,b)=>b[1]-a[1]);l.length=Math.min(l.length,K);l.forEach(e=>sum+=e[1]);
   const pin=1;
   l.forEach((e,k)=>{m.wi[i*K+k]=e[0];m.ww[i*K+k]=e[1]/(sum+.12)*gate*pin});if(kind==='hair')m.aw[i]=pin}m.K=K}
 return m}
const M=[mesh('hair',22,'hair'),mesh('coat',24,'coat'),mesh('gun',34,'gun'),mesh('body',30,'body'),mesh('arm',26,'arm'),mesh('face',9,'face'),mesh('whiteR',6,'face'),mesh('irisR',6,'iris','whiteR'),mesh('lashR',5,'lash'),mesh('shutR',6,'shut'),mesh('whiteL',6,'face'),mesh('irisL',6,'iris','whiteL'),mesh('lashL',5,'lash'),mesh('shutL',6,'shut'),mesh('bangs',12,'hair')];
const by={};M.forEach(m=>by[m.n]=m);
// x, open lid line, closed line (rests on the lower lid)
const LID={R:[[1007,413,418],[1016,404,420.5],[1026,398.5,420],[1038,394,418],[1050,391.5,415.5],[1061,391,408.5],[1070,392.5,396]],L:[[912,460,461],[918,452.5,467],[925,448.5,471],[932,446.3,470],[940,445.8,466.5],[949,447.5,461],[956,451.5,453]]};
const lid=(T,x)=>{if(x<=T[0][0])return[T[0][1],T[0][2]];for(let i=0;i<6;i++)if(x<=T[i+1][0]){const f=(x-T[i][0])/(T[i+1][0]-T[i][0]);return[T[i][1]+(T[i+1][1]-T[i][1])*f,T[i][2]+(T[i+1][2]-T[i][2])*f]}return[T[6][1],T[6][2]]};
function deform(m){const R=m.R,P=m.P,n=m.nv,K=m.K,o=t2,side=m.n.slice(-1),cl=st.cl;
 for(let i=0;i<n;i++){const x=R[i*2],y=R[i*2+1];
  if(m.kind==='hair'){hairBase(x,y,o);let dx=o[0]*(.25+.75*m.aw[i]),dy=o[1];for(let k=0;k<K;k++){const w=m.ww[i*K+k];if(!w)break;const q=N[m.wi[i*K+k]];dx+=w*(q.dx);dy+=w*(q.dy)}P[i*2]=x+dx;P[i*2+1]=y+dy}
  else if(m.kind==='arm'){bodyF(x,y,o);const a=q.arm.x*.017,b=q.el.x*.02*ss(1000,1130,y),h=q.el.x*.02*ss(1390,1450,y);let X=x-1285,Y=y-690,dx=o[0]-Y*a-X*a*a*.5,dy=o[1]+X*a;dx-=(y-1065)*b+(y-1420)*h;dy+=(x-1360)*b+(x-1360)*h;P[i*2]=x+dx;P[i*2+1]=y+dy}
  else if(m.kind==='gun'){bodyF(x,y,o);const a=q.gun.x*.0085;P[i*2]=x+o[0]-(y-1130)*a;P[i*2+1]=y+o[1]+(x-850)*a+B.br*2}
  else if(m.kind==='body'||m.kind==='coat'){bodyF(x,y,o);let dx=o[0],dy=o[1];for(let k=0;k<K;k++){const w=m.ww[i*K+k];if(!w)break;const q=N[m.wi[i*K+k]];dx+=w*q.dx;dy+=w*q.dy}
   const a=m.aw[i];if(a){const g=q.arm.x*.011*a;dx+=-(y-760)*g;dy+=(x-1290)*g}
   for(const s of soft){const X=x-s.x,Y=y-s.y,R2=(X*X+Y*Y)/(s.r*s.r*2.9);if(R2<1){const f=(1-R2)*(1-R2);dx+=f*s.dx;dy+=f*s.dy}}
   P[i*2]=x+dx;P[i*2+1]=y+dy}
  else{let X=x,Y=y;
   if(m.kind==='lash'){const l=lid(LID[side],x),e=ss(side==='R'?1004:890,side==='R'?1016:916,x)*(side==='R'?1-.75*ss(1066,1090,x):1-.4*ss(948,960,x));const up=clamp((l[0]-y)/22,0,1);Y=y+(cl*(l[1]-l[0])*e*(1-.12*up)+cl*up*2)*(side==='L'?1-ss(l[0]+3,Math.max(l[1],l[0]+6),y):1)}
   if(m.kind==='shut')Y=y-(1-cl)*13;faceF(X,Y,o);let dx=o[0]+X-x,dy=o[1]+Y-y;if(m.kind==='iris'){dx+=q.ex.x*(side==='R'?5.2:4.6);dy+=q.ey.x*2.6}
   P[i*2]=x+dx;P[i*2+1]=y+dy}}
}
// ---- simulation
function sim(dt){st.t+=dt;const T=st.t;
 // breath: quicker in, slower out, never exactly the same
 const per=3.9+.35*Math.sin(T*.13),ph=(st.bp=((st.bp||0)+dt/per))%1;B.br=(ph<.42?ss(0,.42,ph):1-ss(.42,1,ph));
 if(react<0){if(T>nextSway){sway=sway>0?-(.45+rnd()*.5):.45+rnd()*.5;nextSway=T+4.5+rnd()*3.5}
  if(T>nextLook&&!look.on){const z=rnd();want=z<.45?{x:0,y:0}:{x:(rnd()*2-1)*.8,y:(rnd()*2-1)*.5};nextLook=T+1.6+rnd()*3}}
 const L=look.on?look:want;
 q.ex.step(clamp(L.x*1.05-q.hx.x*.25,-1,1),dt);q.ey.step(clamp(L.y,-1,1),dt);
 let hx=L.x*.8,hy=L.y*.7,hr=L.x*.45-sway*.5,fl=0,brow=0,smile=0,sqz=0;
 if(react>=0){react+=dt;const r=react; // touched: flinch, then a proud smirk
  if(r<.16){fl=1.3;brow=.9;sqz=1}else if(r<.55){fl=.9;brow=1.1;hx+=.5*rk;sqz=.6}else if(r<2.6){smile=1;brow=-.25;hr+=.7*rk;hx+=.25*rk;hy-=.35;sqz=.7}else{react=-1;nextLook=T+1}}
 q.hx.step(hx,dt);q.hy.step(hy+.10*Math.sin(T*.9),dt);q.hr.step(hr+.12*Math.sin(T*.61+1),dt);q.fl.step(fl,dt);
 q.bx.step(sway+.12*Math.sin(T*.47),dt);q.br.step(L.x*.5+sway*.3,dt);q.arm.step(-q.bx.v*1.6-sway*.35+.25*Math.sin(T*.8),dt);
 q.el.step(q.arm.x*1.1-q.arm.v*.12,dt);q.gun.step(sway*.55+q.bx.v*1.1+.35*Math.sin(T*.7+2)+(react>=0?(react<.5?1.6:-.5):0),dt);q.brow.step(brow,dt);q.smile.step(smile,dt);q.sq.step(sqz,dt);
 // blink: 70 ms down, 40 ms hold, 130 ms up; sometimes double
 if(!bl&&T>nextBlink){bl={t:0};nextBlink=T+(rnd()<.18?.32:2.2+rnd()*3.4)}
 let c=0;if(bl){bl.t+=dt;const b=bl.t;c=b<.07?ss(0,.07,b):b<.11?1:1-ss(.11,.25,b);if(b>.25)bl=null}
 if(react>=0){const r=react;c=Math.max(c,r<.42?ss(.02,.09,r)*(1-ss(.30,.42,r)):0,.30*q.smile.x)}st.cl=st.force!=null?st.force:c;
 // strands: every node chases the base pose plus the node before it, softer toward the tip
 const o=t2,wind=1+.5*Math.sin(T*.31)+.35*Math.sin(T*.83+2);
 for(const C of chains){let px=0,py=0;for(const n of C.a){if(C.cloth)bodyF(n.x,n.y,o);else hairBase(n.x,n.y,o);const bx=o[0],by=o[1];if(n.i){}else{n.i=1;n.bx=bx;n.by=by}
   const vx=(bx-n.bx)/dt,vy=(by-n.by)/dt;n.bx=bx;n.by=by;const s=n.s;if(s===0){n.dx=n.dy=0;continue}
   const g=C.amp*(C.cloth?.8:1)*s*Math.sqrt(s)*wind,w=Math.sin(T*1.75-n.L*.0085+C.ph)+.45*Math.sin(T*2.9-n.L*.015+C.ph*2.3),A0=9*g;
   const u=C.cloth?0:.62*(1-.45*s),sd=C.ph0||(C.ph0=C.a[1].nx>0?1:-1),wl=w*(1-u)+(Math.sin(T*1.75-n.L*.0085)+.45*Math.sin(T*2.9-n.L*.015+.8))*u*sd,tx=px*1.05+n.nx*wl*A0+3*g,ty=py*1.05+n.ny*wl*A0-1.5*g,k=11-6.2*s,z=.34;
   // inertia: the base moves, the strand stays behind
   n.vx+=((tx-n.dx)*k*k-2*z*k*n.vx)*dt-vx*0;n.vy+=((ty-n.dy)*k*k-2*z*k*n.vy)*dt;
   const lag=.9*s;n.dx+=(n.vx-vx*lag)*dt;n.dy+=(n.vy-vy*lag)*dt;const m=Math.hypot(n.dx,n.dy),lim=14+46*s;if(m>lim){n.dx*=lim/m;n.dy*=lim/m}
   px=n.dx;py=n.dy}}
 for(const s of soft){bodyF(s.x,s.y,o);if(s.lx===null){s.lx=o[0];s.ly=o[1]}const vx=(o[0]-s.lx)/dt,vy=(o[1]-s.ly)/dt;s.lx=o[0];s.ly=o[1];const k=15,z=.2;
  s.vx+=(-s.dx*k*k-2*z*k*s.vx)*dt;s.vy+=(-s.dy*k*k-2*z*k*s.vy)*dt;s.dx+=(s.vx-vx*.75)*dt;s.dy+=(s.vy-vy*.95)*dt;const m=Math.hypot(s.dx,s.dy),l=s.r*.26;if(m>l){s.dx*=l/m;s.dy*=l/m}}
}
let seed=7;const rnd=()=>{seed=(seed*16807)%2147483647;return seed/2147483647};
let acc=0;
function draw(v){gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
 gl.uniform4f(U.v,2*v.s/cv.width,-2*v.s/cv.height,2*v.x/cv.width-1,1-2*v.y/cv.height);gl.uniform1i(U.s,0);gl.uniform1i(U.m,1);gl.uniform1f(U.T,st.t);gl.uniform1f(U.br,v.br||1);
 for(const m of M){if(api.hide&&api.hide[m.n])continue;const al=m.kind==='lash'?(api.rest?1:1-ss(.58,.7,st.cl)):m.kind==='shut'?(api.rest?0:ss(.56,.68,st.cl)):1;if(al<=0)continue;gl.uniform1f(U.al,al);if(!api.rest)deform(m);else m.P.set(m.R);const e=m.kind==='iris'||m.n.startsWith('white'),sd=m.n.slice(-1);
  gl.uniform1i(U.k,m.kind==='iris'?1:m.n.startsWith('white')?2:0);gl.uniform1f(U.gw,api.rest?0:(m.n==='hair'||m.n==='bangs')?1:m.n==='body'||m.n==='arm'||m.n==='gun'?.8:m.kind==='iris'?1.1:0);
  if(e){const T=LID[sd];gl.uniform1f(U.cl,api.rest?0:st.cl);for(let i=0;i<7;i++)gl.uniform3f(U['L'+i],T[i][0],T[i][1],T[i][2])}
  if(m.kind==='iris'){const w=by[m.mask];gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,w.t);gl.uniform4f(U.b,w.b[0],w.b[1],w.b[2],w.b[3]);
   if(!api.rest)for(let i=0;i<m.nv;i++){m.Q=m.Q||new Float32Array(m.R);m.Q[i*2]=m.R[i*2]+q.ex.x*(sd==='R'?5.2:4.6);m.Q[i*2+1]=m.R[i*2+1]+q.ey.x*2.6}}
  gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,m.t);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.bt);gl.vertexAttribPointer(aT,2,gl.FLOAT,false,0,0);gl.bindBuffer(gl.ARRAY_BUFFER,m.br);if(m.Q&&!api.rest)gl.bufferData(gl.ARRAY_BUFFER,m.Q,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(aR,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ARRAY_BUFFER,m.bp);gl.bufferData(gl.ARRAY_BUFFER,m.P,gl.DYNAMIC_DRAW);gl.vertexAttribPointer(aP,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.bi);gl.drawElements(gl.TRIANGLES,m.cnt,gl.UNSIGNED_SHORT,0)}}
const api={W,H,rest:false,hide:{},st,q,step(dt){acc+=Math.min(dt,.1);while(acc>=1/120){sim(1/120);acc-=1/120}},draw,look(x,y){if(!isFinite(x+y))return;look.x=clamp(x,-1,1);look.y=clamp(y,-1,1);look.on=1},free(){look.on=0;want={x:0,y:0};nextLook=st.t+.6},
 tap(x,y){react=0;rk=x<1000?1:-1;bl=null;for(const s of soft){const d=s.x>=x?1:-1;s.vx+=d*150;s.vy-=420}q.fl.v+=5},verts:M.reduce((a,m)=>a+m.nv,0)};
return api}

// ---------- host ----------
const ID='scarlet',DIR='art/heroes/rig/scarlet/',VQ=((document.currentScript&&document.currentScript.src)||'').split('?')[1]||'',V=VQ?'?'+VQ:'';
const Q=new URLSearchParams(location.search);let sw=Q.get('rig');try{if(sw!=null)sessionStorage.setItem('drf-rig',sw);else sw=sessionStorage.getItem('drf-rig')}catch(e){}
if(sw==='0')return;
const NOGUARD=Q.get('rigfps')==='0',MG=1.6233,MX=.2,MY=61.2,W=1760,H=2950,PAD=70; // PAD: room for hair and skirt that swing past the painting (master px)
const off=()=>window.LOW||document.documentElement.classList.contains('low')||matchMedia('(prefers-reduced-motion: reduce)').matches;
let R=null,cv=null,img=null,load=null,dead=false,raf=0,last=0,seen=0,slow=0,slowT=0,bright=.82,view=null,css='',idle=0;
const stop=why=>{dead=true;drop();console.info('scarlet rig: off ('+why+')')};
const pic=n=>new Promise((ok,no)=>{const i=new Image();i.onload=()=>i.decode?i.decode().then(()=>ok(i),()=>ok(i)):ok(i);i.onerror=()=>no(n);i.src=DIR+n+V});
function start(){load=fetch(DIR+'info.json'+V).then(r=>r.ok?r.json():Promise.reject('info')).then(info=>Promise.all([...Object.keys(info).map(n=>pic(n+'.webp').then(i=>[n,i])),pic('cloth.png').then(i=>['cloth',i])]).then(a=>({info,img:Object.fromEntries(a)})));load.catch(e=>stop('missing '+e))}
let making=false;
function make(){making=true;load.then(A=>{making=false;if(dead||R)return;cv=document.createElement('canvas');cv.className='br-rig';cv.setAttribute('aria-hidden','true');
 try{R=ScarletRig(cv,{...A,max:innerHeight*(devicePixelRatio||1)<1300||window.LITE||innerWidth<700?1024:2048})}catch(e){stop('webgl');return}
 cv.addEventListener('webglcontextlost',()=>{if(R)drop()});R.step(.1);slow=slowT=0;css=''},()=>{})}
function unhook(){if(img)img.classList.remove('rg');img=null;css='';view=null;if(cv&&cv.parentNode)cv.remove()}
function drop(){unhook();if(R){const c=cv;R=null;cv=null;const g=c.getContext('webgl'),x=g&&g.getExtension('WEBGL_lose_context');x&&x.loseContext()}}
function place(e){const h=e.offsetHeight,s=h/1500/MG,k=Math.min(devicePixelRatio||1,window.LITE?1.5:2,1700/h),
  l=e.offsetLeft-(MX+PAD)*s,t=e.offsetTop-(MY+PAD)*s,w=(W+PAD*2)*s,hh=Math.min((H+PAD)*s,e.offsetParent.offsetHeight+16-t), // her boot stands lower than the still: cut just under the stage, behind the menu cards
  z=getComputedStyle(e).zIndex;
 const c=`left:${l.toFixed(1)}px;top:${t.toFixed(1)}px;width:${w.toFixed(1)}px;height:${hh.toFixed(1)}px;z-index:${z==='auto'?1:z}`;
 if(c+k!==css){css=c+k;cv.style.cssText=c;const a=Math.round(w*k),b=Math.round(hh*k);if(cv.width!==a||cv.height!==b){cv.width=a;cv.height=b}view={s:s*k,x:PAD*s*k,y:PAD*s*k,css:s}}}
function frame(now){raf=0;if(dead)return;
 if(off()){drop();setTimeout(wake,1500);return}
 const on=!document.hidden&&document.body.dataset.view==='bridge',e=on&&document.querySelector('#app .br-stage .br-mate[data-id="'+ID+'"]');
 if(!e||!e.offsetWidth||!e.complete){ // other screen: stop drawing; give the WebGL context back after 10 s
  if(img)unhook();last=0;if(R&&now-seen>1e4)drop();setTimeout(wake,on?200:500);return}
 seen=now;if(!load)start();if(!R){if(!making)make();last=0;setTimeout(wake,120);return}
 const dt=last?Math.min(.1,(now-last)/1000):.016;last=now;
 if(img!==e){if(img)img.classList.remove('rg');img=e;css='';slow=slowT=0;e.parentNode.insertBefore(cv,e.nextSibling)}
 place(e);const tb=e.classList.contains('blush')?1.05:.82;bright+=(tb-bright)*Math.min(1,dt*6);
 R.step(dt);R.draw({...view,br:bright});if(!e.classList.contains('rg'))e.classList.add('rg'); // the still turns into her shadow only once the rig has drawn
 // same frame-rate guard as mate-jiggle.js: over 45 ms on average for 4 s in a row = back to the still
 slow=slow*.95+dt*.05;if(slow>.045&&!NOGUARD){slowT+=dt;if(slowT>4){stop('low fps');return}}else slowT=0;
 raf=requestAnimationFrame(frame)}
function wake(){if(!raf&&!dead)raf=requestAnimationFrame(frame)}
const at=ev=>{const r=cv.getBoundingClientRect(),s=view.css;return[(ev.clientX-r.left)/s-PAD,(ev.clientY-r.top)/s-PAD]};
const gaze=(ev,ms)=>{if(!R||!view||!img)return;const[x,y]=at(ev);R.look((x-990)/900,(y-440)/900);clearTimeout(idle);idle=setTimeout(()=>R&&R.free(),ms)};
addEventListener('pointermove',ev=>{if(ev.pointerType==='mouse')gaze(ev,2500)},{passive:true});
addEventListener('pointerdown',ev=>{if(!R||!view||!img)return;gaze(ev,1800);if(ev.target===img){const[x,y]=at(ev);R.tap(x,y)}},{passive:true});
document.addEventListener('visibilitychange',()=>{last=0;wake()});
window.CAPRIG={has:id=>id===ID&&!!img,get rig(){return R},off:()=>stop('asked')};
if(document.readyState==='loading')addEventListener('DOMContentLoaded',wake);else wake();
})();
