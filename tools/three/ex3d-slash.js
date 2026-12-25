/* 3D SWORD SLASH on the planet map (TUM 24 Dec 2026: the old gold crescent looked flat and glued on). ?sl3=0 = old crescent.
   Method learned from slashfx (github.com/KanghyuckMoon/slashfx, MIT; no code copied): the effect is the surface the blade really sweeps, not a picture.
   A flipbook from that tool shows one direction from one camera; No.37 turns every way here, so the surface is built live in the scene instead:
   - body  = curved strip round No.37 on a tilted plane (next slash tilts the other way): it passes in front of and behind him by real depth, has a lit
             top, a dark underside and a raised outer lip; it grows behind the blade, then frays from the tail
   - light = No.37's own sword light rides on the blade, so the rock and the foes it passes light up (no extra light)
   - bits  = sparks thrown off along the blade's path, they fall and stretch with their speed
   Clock (seconds) follows the painted swing sl0-sl7 (39x-strike.js, 0.32 s): the blade is drawn back until T0 and is through at T0+TS. */
import {Group,Mesh,BufferGeometry,Float32BufferAttribute,ShaderMaterial,DoubleSide,CustomBlending,AddEquation,OneFactor,OneMinusSrcAlphaFactor,PlaneGeometry,Color,Vector2,Vector3,Vector4,Quaternion} from 'three';
const T0=.05,TS=.14,LIFE=.70,A0=1.95,A1=-1.75,R=158,ROLL=.34;
/* shared: where the blade is, when it passed u, height and radius of the strip */
const COM=`uniform float uT;const float T0=${T0},TS=${TS},A0=${A0},A1=${A1},R=${R.toFixed(1)};
 float headAt(float t){return 1.-pow(1.-clamp((t-T0)/TS,0.,1.),1.5);}
 float passAt(float u){return T0+TS*(1.-pow(1.-clamp(u,0.,1.),.6667));}
 float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}`;
const BODY_V=COM+`attribute vec2 aP;uniform float uOff;uniform vec4 uE;/* strip: radius, width, delay (s), 1 = thin wisp */
 varying vec2 vP;varying float vH;varying vec3 vN,vW;
 vec3 at(float u,float v,float h){float a=mix(A0,A1,u),q=clamp(u/max(h,.001),0.,1.);
  float tip=mix(1.,smoothstep(0.,.42,1.-u),smoothstep(T0+TS*.75,T0+TS*1.7,uT-uE.z));
  float w=(.05+.53*pow(q,.75))*tip*uE.y,grow=1.+.10*smoothstep(T0+TS,T0+TS+.34,uT-uE.z);
  float r=R*uE.x*grow*(1.-w*(1.-v)),y=R*(.17*v*v*w*1.7+.10*sin(u*3.1416));
  return vec3(sin(a)*r,y,-cos(a)*r);}
 void main(){float h=headAt(uT-uE.z),u=aP.x*h;vP=vec2(u,aP.y);vH=h;vec3 p=at(u,aP.y,h),du=at(u+.012,aP.y,h)-at(u-.012,aP.y,h),dv=at(u,min(1.,aP.y+.05),h)-at(u,max(0.,aP.y-.05),h);
  vec3 n=normalize(cross(du,dv)+vec3(0.,1e-5,0.));if(n.y<0.)n=-n;p-=n*uOff;vN=normalize(mat3(modelMatrix)*n);vec4 w=modelMatrix*vec4(p,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
const BODY_F=COM+`uniform vec3 uC[5];uniform float uOff;uniform vec4 uE;varying vec2 vP;varying float vH;varying vec3 vN,vW;
 void main(){float t=uT-uE.z,u=vP.x,v=vP.y,age=t-passAt(u);if(age<0.)discard;
  /* streaks run along the cut; two sizes so it never looks like stripes, plus fine hairs that part at the inner side */
  float s=ns(vec2(u*5.-t*2.,v*9.+u*2.))*.62+ns(vec2(u*11.-t*4.,v*26.))*.38,hair=ns(vec2(u*3.5+7.,v*44.+u*5.));
  float die=smoothstep(.04,.50,age+(1.-u)*.05);/* frays from the tail and the inner side, the outer edge lives longest */
  float split=mix(s,hair,.35+.5*smoothstep(.05,.3,age));
  float body=smoothstep(die*1.25-.12,die*1.25+.16,split*.55+v*.62+.02);
  float inner=smoothstep(0.,.5,v+(hair-.5)*.55+s*.16-.04),rim=smoothstep(1.,.95,v);
  float fr=vH-u-.15*pow(1.-v,1.4)*(1.-smoothstep(T0+TS*.8,T0+TS*1.6,t)*.6)-.05*hair*(1.-v);/* the tip leads, the front is a point and not a cut end */
  float a=body*inner*mix(.22,1.,v)*(.66+.6*s)*rim*smoothstep(0.,.035,fr);
  vec3 V=normalize(cameraPosition-vW),N=normalize(vN);float top=step(0.,dot(N,V));
  float lit=.66+.5*max(0.,dot(N,normalize(vec3(-.35,.8,.45))))+.45*pow(1.-abs(dot(N,V)),2.);
  float heat=clamp(v*.72+(s-.5)*1.05+.12-age*1.35,0.,1.);
  /* violet root -> deep blue -> sword cyan -> white, like the painted blade */
  vec3 c=mix(uC[0],uC[1],smoothstep(0.,.34,heat));c=mix(c,uC[2],smoothstep(.30,.68,heat));c=mix(c,uC[3],smoothstep(.70,1.,heat));
  c*=lit;c=mix(uC[0]*.7,c,mix(.42,1.,top));
  c+=uC[4]*smoothstep(.62,.8,hair)*smoothstep(.15,.5,v)*(1.-smoothstep(.02,.22,age))*.35;/* bright hairs while it is fresh */
  float edge=smoothstep(.84,.95,v)*(1.-smoothstep(.05,.34,age));c=mix(c,uC[3]*1.25,edge*.9);
  float blade=smoothstep(.08,0.,fr)*smoothstep(.2,.8,v)*(1.-smoothstep(T0+TS*.9,T0+TS*1.5,t));c=mix(c,uC[3]*1.5,blade*.8);
  if(uE.w>.5){a=smoothstep(0.,.5,v)*smoothstep(1.,.5,v)*smoothstep(0.,.25,u)*(1.-smoothstep(.02,.30,age))*smoothstep(0.,.24,vH-u)*(.35+.65*s);c=mix(uC[1],uC[4],v*(.5+.5*s))*1.15;}
  if(uOff>0.){c=uC[0]*.45;a*=.7;}
  a=min(a,1.);gl_FragColor=vec4(c*a,a*mix(.86,.4,smoothstep(.08,.45,age))*(uE.w>.5?.35:1.));}`;
const BIT_V=COM+`attribute vec4 aQ;attribute vec2 aP;varying vec2 vP;varying float vK;uniform float uS;
 vec3 pos(float t){float a=mix(A0,A1,aQ.x),r=R*(.82+.2*aQ.z);vec3 e=vec3(sin(a),0.,-cos(a)),g=vec3(-cos(a),0.,-sin(a));
  return e*r+vec3(0.,R*.2,0.)+(e*(70.+150.*aQ.z)+g*(150.+210.*aQ.w)+vec3(0.,60.+190.*aQ.y,0.))*(1.-exp(-t*3.4))/3.4-vec3(0.,430.*t*t,0.);}
 void main(){float age=uT-passAt(aQ.x),L=.2+.26*aQ.y;vK=age<0.?0.:clamp(1.-age/L,0.,1.);vP=aP;age=max(0.,age);
  vec4 p=viewMatrix*modelMatrix*vec4(pos(age),1.),b=viewMatrix*modelMatrix*vec4(pos(max(0.,age-.028)),1.);
  vec2 d=p.xy-b.xy;float l=length(d);d=l>.01?d/l:vec2(0.,1.);float w=(2.2+3.*aQ.w)*uS*sqrt(vK);
  p.xy+=d*aP.y*(l*.5+w)-d*l*.5+vec2(-d.y,d.x)*aP.x*w;gl_Position=projectionMatrix*(vK<=0.?vec4(0.,0.,1e6,1.):p);}`;
const BIT_F=`uniform vec3 uC[5];varying vec2 vP;varying float vK;void main(){float d=length(vP),g=exp(-d*d*4.)*smoothstep(1.,.7,d);vec3 c=mix(uC[1],uC[3],g*vK);gl_FragColor=vec4(c*g*1.3,g*.25);}`;
const grid=(nu,nv)=>{const p=[],q=[],ix=[];for(let i=0;i<=nu;i++)for(let j=0;j<=nv;j++){p.push(0,0,0);q.push(i/nu,j/nv)}
 for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+nv+1;ix.push(a,b,a+1,b,b+1,a+1)}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('aP',new Float32BufferAttribute(q,2));g.setIndex(ix);return g};
export function mkSlash(S,{low,phone}){
 const U={uT:{value:9},uS:{value:1},uC:{value:['#2a1a9a','#1668f0','#3fd4ff','#f2fdff','#8fefff'].map(c=>new Color(c))}};
 const mat=(vs,fs,o)=>new ShaderMaterial(Object.assign({uniforms:Object.assign({uOff:{value:0},uE:{value:new Vector4(1,1,0,0)}},U),vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:DoubleSide,blending:CustomBlending,blendEquation:AddEquation,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor},o));
 const G=new Group(),P=new Group();G.add(P);S.add(G);const add=(g,m,ro)=>{const x=new Mesh(g,m);x.frustumCulled=false;x.renderOrder=ro;P.add(x);return x};
 const bg=grid(phone?44:64,8);if(!low){const m=mat(BODY_V,BODY_F);m.uniforms.uOff={value:9};add(bg,m,5)}/* underside, a little lower = thickness */add(bg,mat(BODY_V,BODY_F),6);
 /* thin wisps of air round the cut, each on its own tilt, radius and delay: layers at different depths */
 if(!low)[[1.13,.20,.030,.13,.06],[.80,.22,.045,-.16,-.05],[1.05,.13,.075,-.10,.12]].slice(0,phone?2:3).forEach(([k,w,d,rx,rz])=>{const m=mat(BODY_V,BODY_F);m.uniforms.uE={value:new Vector4(k,w,d,1)};const x=add(bg,m,6);x.rotation.set(rx,0,rz)});
 if(!low){const n=phone?16:28,a=[],q=[],ix=[],p=[];let z=11;const r=()=>(z=(z*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const s=[.12+.86*(i+r())/n,r(),r(),r()];[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(c=>{a.push(...c);q.push(...s);p.push(0,0,0)});const b=i*4;ix.push(b,b+1,b+2,b,b+2,b+3)}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('aP',new Float32BufferAttribute(a,2));g.setAttribute('aQ',new Float32BufferAttribute(q,4));g.setIndex(ix);add(g,mat(BIT_V,BIT_F),7)}
 G.visible=false;let t=9,side=1,last=0;const tip=new Vector3(),cSw=new Color('#7fe6ff'),cCut=new Color('#46b8ff');
 /* never seen edge-on: when the tilted cut would show the camera only its rim, its plane turns towards the camera until FACE of it shows */
 const FACE=.64,VD=new Vector3(0,.66,.75),n=new Vector3(),ax=new Vector3(),Q=new Quaternion(),Y=new Vector3(0,1,0);
 const face=ang=>{n.set(0,1,0).applyQuaternion(P.quaternion).applyAxisAngle(Y,-ang);const d=n.dot(VD);if(d>=FACE)return;ax.crossVectors(n,VD).normalize().applyAxisAngle(Y,ang);P.quaternion.premultiply(Q.setFromAxisAngle(ax,Math.acos(d)-Math.acos(FACE)))};
 return{get wait(){return Math.max(0,HD-t)},
  /* sl = H.slash (1 -> 0 while a slash is on); at = hero position in the scene; light = No.37's sword light, carried by the blade while it cuts */
  tick(dt,sl,at,ang,k){
   if(sl>last+.25||sl>0&&last<=0){t=(1-sl)*.42;side=-side;G.position.copy(at);G.rotation.set(0,-ang,0);G.scale.setScalar(k);P.rotation.set(.10,0,ROLL*side);face(ang);U.uS.value=k;}
   else t+=dt;last=sl;const on=t<LIFE;G.visible=on;U.uT.value=t;if(!on)return;
   /* the cut hangs on No.37 while the blade moves, then stays behind in the air */if(t<T0+TS)G.position.copy(at);else G.position.lerp(at,Math.min(1,dt*2.5))},
  light(L,base){const x=(t-T0)/TS;if(x<0||x>1.9||low){L.color.copy(cSw);L.distance=95;return base}
   const u=1-Math.pow(1-Math.min(1,x),1.5),a=A0+(A1-A0)*u;tip.set(Math.sin(a)*R*.8,R*.12,-Math.cos(a)*R*.8);P.updateWorldMatrix(true,false);P.localToWorld(tip);L.position.copy(tip);L.color.copy(cCut);L.distance=300;return 650*Math.min(1,x*5)*Math.min(1,(1.9-x)*1.4)}}}
/* CUT MARK + SPARKS on the foe that is hit (TUM 25 Dec: a foe only blinked white). The mark is drawn ON the painted foe: a plane that copies the foe's own plane and
   picture, so the wound follows its outline and lights the paint next to it. It runs the way the blade really crossed the foe on screen.
   kind 1 = the foe was off guard: a long wound opens, glows blue-white, closes. kind 2 = it blocked ("เคร้ง!"): short glancing scratch, sparks from one point.
   Look only: the hit itself still counts at the moment of the key press. No red (age rating), no rays round the foe. */
const HD=.075/* the blade reaches the foe this long after the key press */,HL=.62,PAD=1.5;
const HIT_V=`varying vec2 vQ;void main(){vQ=(uv-.5)*${PAD.toFixed(1)};gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const HIT_F=`uniform sampler2D uM;uniform float uA,uK,uFl;uniform vec2 uZ,uD,uP;uniform vec3 uC[5];varying vec2 vQ;
 float hs(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}
 float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1.,0.)),f.x),mix(hs(i+vec2(0.,1.)),hs(i+vec2(1.,1.)),f.x),f.y);}
 void main(){vec2 m=vQ+.5,q=vec2(vQ.x*uFl,vQ.y)*uZ-uP;/* q = scene units on the foe's plane, as seen on screen */
  vec4 px=texture2D(uM,m);float body=step(0.,m.x)*step(m.x,1.)*step(0.,m.y)*step(m.y,1.)*smoothstep(.2,.45,px.a);
  float cl=step(1.5,uK),L=(.5*abs(uD.x)*uZ.x+.5*abs(uD.y)*uZ.y)*mix(1.06,.42,cl);
  float s=dot(q,uD)/L,n=dot(q,vec2(-uD.y,uD.x));n+=L*.10*(1.-s*s);if(abs(s)>=1.)discard;
  float head=mix(-1.,1.05,1.-pow(1.-clamp(uA/.055,0.,1.),1.6)),in_=smoothstep(head+.02,head-.12,s);
  float tp=pow(max(0.,1.-s*s),.8)*mix(.75,1.,smoothstep(-1.,.4,s));
  float op=smoothstep(0.,.06,uA)*(1.-smoothstep(.16,${HL.toFixed(2)},uA));/* opens fast, closes slowly */
  float W=mix(9.5,4.5,cl)*tp*(.35+.65*op),j=(ns(vec2(s*9.,3.))-.5)*W*.7,d=abs(n+j);
  float age=smoothstep(.02,.42,uA+(1.-abs(s))*-.03),fade=1.-smoothstep(.22,${HL.toFixed(2)},uA+.10*abs(s));
  float core=smoothstep(W*.55,W*.12,d),rim=smoothstep(W*1.15,W*.65,d),glow=exp(-d/(W*1.5+3.)),wide=exp(-d/30.)*tp;
  /* the wound: white-hot at first, then a dark violet split with bright lips */
  vec3 hot=mix(uC[3]*1.35,uC[2],age),split=mix(hot,uC[0]*.35,core*smoothstep(.07,.2,uA)*(1.-cl));
  vec3 c=split*rim;float a=rim;
  vec3 g=mix(uC[2],uC[1],smoothstep(0.,1.,d/(W*2.2+4.)))*glow*tp*1.1*(1.-rim);c+=g;a+=glow*tp*.25*(1.-rim);
  c+=px.rgb*mix(uC[4],uC[1],age)*wide*2.2*(1.-rim);/* its light falls on the paint around it */
  float k=in_*fade;float off=(1.-smoothstep(.0,.10,uA-.03))*.8;/* past the outline only the passing flash shows */
  k*=mix(off,1.,body);gl_FragColor=vec4(c*k,min(1.,a*k));}`;
const SPK_V=`attribute vec4 aQ;attribute vec2 aP;uniform float uA,uL,uK,uS;uniform vec2 uD;varying vec2 vP;varying float vK;
 vec3 pos(float t){float cl=step(1.5,uK);vec2 n=vec2(-uD.y,uD.x);float s=(aQ.x*2.-1.)*(1.-cl);
  vec2 v=uD*mix(130.+480.*aQ.y,-120.+760.*aQ.y,cl)+n*(aQ.z-.5)*mix(420.,760.,cl)+vec2(0.,90.+110.*aQ.w);
  return vec3(uD*s*uL*.8+v*(1.-exp(-t*4.2))/4.2-vec2(0.,330.*t*t),6.+90.*aQ.w*t);}
 void main(){float born=aQ.x*.045*(2.-min(uK,2.)),t=uA-born,L=.20+.36*aQ.w;vK=t<0.?0.:clamp(1.-t/L,0.,1.);vP=aP;t=max(t,0.);
  vec4 p=modelViewMatrix*vec4(pos(t),1.),b=modelViewMatrix*vec4(pos(max(0.,t-.03)),1.);vec2 d=p.xy-b.xy;float l=length(d);d=l>.01?d/l:vec2(0.,1.);
  float w=(4.5+5.*aQ.y*aQ.z)*uS*sqrt(vK);p.xy+=d*aP.y*(l*.5+w)-d*l*.5+vec2(-d.y,d.x)*aP.x*w;gl_Position=projectionMatrix*(vK<=0.?vec4(0.,0.,1e6,1.):p);}`;
const quads=(n,seed)=>{const a=[],q=[],ix=[],p=[];let z=seed;const r=()=>(z=(z*16807)%2147483647)/2147483647;for(let i=0;i<n;i++){const s=[(i+r())/n,r(),r(),r()];[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(c=>{a.push(...c);q.push(...s);p.push(0,0,0)});const b=i*4;ix.push(b,b+1,b+2,b,b+2,b+3)}
 const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('aP',new Float32BufferAttribute(a,2));g.setAttribute('aQ',new Float32BufferAttribute(q,4));g.setIndex(ix);return g};
export function mkHit(S,{low,phone}){
 const V2=()=>new Vector2(),U={uA:{value:9},uK:{value:1},uD:{value:V2()},uC:{value:['#2a1a9a','#1668f0','#3fd4ff','#f2fdff','#8fefff'].map(c=>new Color(c))}};
 const mat=(vs,fs,u)=>new ShaderMaterial({uniforms:Object.assign(u,U),vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:DoubleSide,blending:CustomBlending,blendEquation:AddEquation,blendSrc:OneFactor,blendDst:OneMinusSrcAlphaFactor});
 const Q=new Group(),mk=new Mesh(new PlaneGeometry(PAD,PAD),mat(HIT_V,HIT_F,{uM:{value:null},uZ:{value:V2()},uP:{value:V2()},uFl:{value:1}})),mu=mk.material.uniforms;Q.add(mk);
 mk.material.polygonOffset=true;mk.material.polygonOffsetFactor=-4;mk.material.polygonOffsetUnits=-40;mk.renderOrder=7;S.add(Q);
 let sp=null,su=null;if(!low){sp=new Mesh(quads(phone?18:34,23),mat(SPK_V,BIT_F,{uL:{value:80},uS:{value:1}}));sp.renderOrder=8;sp.frustumCulled=false;su=sp.material.uniforms;Q.add(sp)}
 Q.visible=false;let A=null,t=9,side=1,px=0,py=0;const nz=new Vector3();
 return{
  /* a = the foe on the map, kind 1 cut / 2 blocked, ang = where No.37 faces, wait = s until the blade is there */
  hit(a,kind,ang,yaw,wait){A=a;t=-Math.max(0,wait);side=-side;U.uK.value=kind;
   /* the blade goes from his right to his left; on screen depth is squeezed. Always tilted a little so it never reads as a flat bar */
   const b=ang+yaw,x=-Math.cos(b),y=Math.sin(b)*.7,th=Math.atan2(y,x)+side*(kind===2?.55:.42);U.uD.value.set(Math.cos(th),Math.sin(th));
   px=kind===2?-Math.sin(b)*.20:0;py=kind===2?-Math.cos(b)*.10:.02},
  /* foe a: how much of the blue-white flash is on (0-1) and how far it is thrown along the cut */
  flash(a){return a===A&&t>=0&&t<.16?Math.pow(1-t/.16,1.5):0},push(a){return a===A&&t>=0&&t<.26?Math.sin(Math.min(1,t/.05)*1.57)*Math.pow(1-t/.26,1.5):0},dir:U.uD.value,
  tick(dt,k){if(!A)return;t+=dt;const m=A.m;if(t>HL+.05||!m.material.map||!A.g.visible){Q.visible=false;if(t>HL+.05)A=null;return}
   Q.visible=t>=0;if(t<0)return;U.uA.value=t;Q.position.copy(A.g.position).add(m.position);Q.rotation.copy(m.rotation);const w=Math.abs(m.scale.x),h=m.scale.y;
   nz.set(0,0,3).applyEuler(m.rotation);Q.position.add(nz);mk.scale.set(m.scale.x,h,1);mu.uM.value=m.material.map;mu.uZ.value.set(w,h);mu.uFl.value=Math.sign(m.scale.x)||1;mu.uP.value.set(px*w,py*h);
   if(sp){sp.position.set(px*w,py*h,0);su.uL.value=(.5*Math.abs(U.uD.value.x)*w+.5*Math.abs(U.uD.value.y)*h)*.8;su.uS.value=k}}}}
