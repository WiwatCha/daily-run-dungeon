/* THREE.JS EXPERIMENT (TUM 17 Dec 2026, thread "Try Three.js for flight and map"). Built into lib/tfx.min.js, loaded only with ?three=1.
   Rebuild: see tools/three/README.md. Exposes window.TFX:
     TFX.flight(host, opts)     -> 3D lava tunnel, rocks, O₂ bubbles and rift gates for the planet journey flight (39w-journey.js)
     TFX.warpBg(host, opts)     -> 3D space behind the Starlight Warp minigame (js/warp.js): stars, nebula, planets, warp tunnel
   Every scene is drawn with small custom shaders (no lights, no shadows maps, no post-processing) to stay cheap on phones.
   Art rules kept: glows/rims are multi-shade gradients, no radial light rays, O₂ = light-blue translucent bubbles,
   gates are soft glowing rifts (no door frame). */
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import {TorusGeometry,Vector2,WebGLRenderer,Scene,PerspectiveCamera,OrthographicCamera,Mesh,Group,SphereGeometry,IcosahedronGeometry,CylinderGeometry,PlaneGeometry,CircleGeometry,
 BufferGeometry,BufferAttribute,Points,ShaderMaterial,MeshBasicMaterial,TextureLoader,CanvasTexture,Color,Vector3,AdditiveBlending,NormalBlending,BackSide,DoubleSide,SRGBColorSpace,Sprite,SpriteMaterial,WebGLRenderTarget,RepeatWrapping,MirroredRepeatWrapping,LinearMipmapLinearFilter,LinearFilter} from 'three';

/* ---------- shared GLSL: 3D simplex noise (Ashima / Stefan Gustavson, MIT) + fbm ---------- */
const NOISE=`
vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}vec4 m289(vec4 x){return x-floor(x*(1./289.))*289.;}
vec4 perm(vec4 x){return m289(((x*34.)+1.)*x);}vec4 tis(vec4 r){return 1.79284291400159-.85373472095314*r;}
float snoise(vec3 v){const vec2 C=vec2(1./6.,1./3.);const vec4 D=vec4(0.,.5,1.,2.);vec3 i=floor(v+dot(v,C.yyy));vec3 x0=v-i+dot(i,C.xxx);
 vec3 g=step(x0.yzx,x0.xyz);vec3 l=1.-g;vec3 i1=min(g.xyz,l.zxy);vec3 i2=max(g.xyz,l.zxy);vec3 x1=x0-i1+C.xxx;vec3 x2=x0-i2+C.yyy;vec3 x3=x0-D.yyy;i=m289(i);
 vec4 p=perm(perm(perm(i.z+vec4(0.,i1.z,i2.z,1.))+i.y+vec4(0.,i1.y,i2.y,1.))+i.x+vec4(0.,i1.x,i2.x,1.));float n_=.142857142857;vec3 ns=n_*D.wyz-D.xzx;
 vec4 j=p-49.*floor(p*ns.z*ns.z);vec4 x_=floor(j*ns.z);vec4 y_=floor(j-7.*x_);vec4 x=x_*ns.x+ns.yyyy;vec4 y=y_*ns.x+ns.yyyy;vec4 h=1.-abs(x)-abs(y);
 vec4 b0=vec4(x.xy,y.xy);vec4 b1=vec4(x.zw,y.zw);vec4 s0=floor(b0)*2.+1.;vec4 s1=floor(b1)*2.+1.;vec4 sh=-step(h,vec4(0.));
 vec4 a0=b0.xzyw+s0.xzyw*sh.xxyy;vec4 a1=b1.xzyw+s1.xzyw*sh.zzww;vec3 p0=vec3(a0.xy,h.x);vec3 p1=vec3(a0.zw,h.y);vec3 p2=vec3(a1.xy,h.z);vec3 p3=vec3(a1.zw,h.w);
 vec4 nr=tis(vec4(dot(p0,p0),dot(p1,p1),dot(p2,p2),dot(p3,p3)));p0*=nr.x;p1*=nr.y;p2*=nr.z;p3*=nr.w;
 vec4 m=max(.6-vec4(dot(x0,x0),dot(x1,x1),dot(x2,x2),dot(x3,x3)),0.);m=m*m;return 42.*dot(m*m,vec4(dot(p0,x0),dot(p1,x1),dot(p2,x2),dot(p3,x3)));}
float fbm(vec3 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*snoise(p);p=p*2.03+vec3(1.7,9.2,3.1);a*=.5;}return s;}
float ridge(vec3 p){return 1.-abs(snoise(p));}
`;

/* ---------- planet looks per element (colours chosen to match the painted star map) ---------- */
/* c0..c3 = surface ramp (low -> high), em = glowing parts (lava, lightning, rifts), cl = clouds, at = atmosphere [inner, outer] */
const LOOK={
 fire:   {c:['#1a0604','#4a120a','#8a2a10','#c8501c'],em:'#ffb43a',em2:'#ff4a14',emA:1.25,cl:'#ff9a5a',clA:.0,fq:2.2,band:0,at:['#ff7a2b','#ff2e3e'],vein:1},
 wind:   {c:['#5a6a78','#9aaab8','#d6e2ea','#f4fbff'],em:'#9ff4ff',em2:'#5ad8ff',emA:0,cl:'#ffffff',clA:.55,fq:1.6,band:3.2,at:['#bff3ff','#5ad8ff'],vein:0},
 thunder:{c:['#2a3a1e','#4e5a2a','#7a6a3a','#a89060'],em:'#fff07a',em2:'#a07aff',emA:.0,cl:'#e8f0ff',clA:.35,fq:2.0,band:0,at:['#9adfff','#5a7aff'],vein:0,storm:1},
 earth:  {c:['#6a6e78','#9aa0aa','#c9ced6','#eef1f5'],em:'#ffffff',em2:'#a0c0ff',emA:0,cl:'#ffffff',clA:.15,fq:3.0,band:0,at:['#dfe8ff','#8aa8ff'],vein:0,crater:1},
 water:  {c:['#062a5a','#0a4f8a','#1f8a7a','#5fa04a'],em:'#9ff4ff',em2:'#38f2ff',emA:0,cl:'#ffffff',clA:.5,fq:1.8,band:0,at:['#7fe0ff','#2a7aff'],vein:0,ocean:1},
 light:  {c:['#ffb23a','#ffd466','#fff0b0','#fffbe8'],em:'#fff3c0',em2:'#ffb23a',emA:.9,cl:'#ffffff',clA:0,fq:2.6,band:0,at:['#ffe08a','#ff9a3a'],vein:0,star:1},
 dark:   {c:['#0a0614','#1e0f34','#3a1a5a','#5a2a80'],em:'#d68bff',em2:'#8a4dff',emA:1.0,cl:'#a07aff',clA:0,fq:2.4,band:0,at:['#b27aff','#5a2aff'],vein:1}
};
const col=h=>new Color(h);
/* surface is baked once per planet into an equirect texture (rgb = ground + clouds, a = glow mask); only light, glow pulse and rim run per frame */
const PL_BAKE=NOISE+`uniform float uSeed,clA,fq,band,vein,crater,ocean,star;uniform vec3 c0,c1,c2,c3,cl;varying vec2 vU;
 void main(){float lon=(vU.x-.5)*6.2832,lat=(vU.y-.5)*3.1416;vec3 p=vec3(cos(lat)*cos(lon),sin(lat),cos(lat)*sin(lon));vec3 q=p*fq+uSeed;float n=fbm(q)*.5+.5;
  if(band>0.){n=mix(n,.5+.5*sin(p.y*band*3.1416+fbm(q*1.3)*2.2),.6);}
  vec3 c=n<.33?mix(c0,c1,n/.33):n<.66?mix(c1,c2,(n-.33)/.33):mix(c2,c3,(n-.66)/.34);
  if(ocean>.5){float land=smoothstep(.52,.56,n);c=mix(mix(c0,c1,smoothstep(.2,.52,n)),mix(c2,c3,smoothstep(.56,.8,n)),land);}
  if(crater>.5){float cr=smoothstep(.55,.85,ridge(p*5.+uSeed));c*=.75+.35*cr;}
  float g=0.;if(vein>.5){float r=ridge(p*fq*1.6+uSeed);g=smoothstep(.86,.97,r);c*=1.-.6*g;}
  if(star>.5){g=.5+.5*snoise(p*4.+uSeed);}
  if(clA>0.){float cloud=smoothstep(.5,.78,fbm(p*3.2+uSeed)*.5+.5)*clA;c=mix(c,cl,cloud);}
  gl_FragColor=vec4(c,g);}`;
const PLC=new WeakMap();/* baked planet textures, per renderer (a texture belongs to one WebGL context) */
function planetTex(R,el,seed){let PL_CACHE=PLC.get(R);if(!PL_CACHE)PLC.set(R,PL_CACHE={});const k=el+'|'+seed;if(PL_CACHE[k])return PL_CACHE[k].tex;const L=LOOK[el]||LOOK.fire;
  const b=bakeU(R,PL_BAKE,{uSeed:{value:seed||0},clA:{value:L.clA},fq:{value:L.fq},band:{value:L.band},vein:{value:L.vein},crater:{value:L.crater||0},ocean:{value:L.ocean||0},star:{value:L.star||0},
  c0:{value:col(L.c[0])},c1:{value:col(L.c[1])},c2:{value:col(L.c[2])},c3:{value:col(L.c[3])},cl:{value:col(L.cl)}},512,256);b.tex.generateMipmaps=false;b.tex.minFilter=LinearFilter;b.tex.wrapT=MirroredRepeatWrapping;PL_CACHE[k]=b;return b.tex}
function planetMat(el,seed,R){const L=LOOK[el]||LOOK.fire;return new ShaderMaterial({
 uniforms:{uT:{value:0},uTex:{value:planetTex(R,el,seed)},uSeed:{value:seed||0},uL:{value:new Vector3(-.55,.5,.67).normalize()},uDim:{value:1},em:{value:col(L.em)},em2:{value:col(L.em2)},emA:{value:L.emA},
  cl:{value:col(L.cl)},clA:{value:L.clA},vein:{value:L.vein},storm:{value:L.storm||0},ocean:{value:L.ocean||0},star:{value:L.star||0},uFlash:{value:0}},
 vertexShader:`varying vec3 vO;varying vec3 vN;varying vec3 vV;varying vec3 vT;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vT=normalize(mat3(modelMatrix)*vec3(-position.z,0.,position.x)+1e-4);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uT,uSeed,uDim,emA,clA,vein,storm,ocean,star,uFlash;uniform vec3 uL,em,em2,cl;uniform sampler2D uTex;varying vec3 vO;varying vec3 vN;varying vec3 vV;varying vec3 vT;
 float lum(vec2 q){vec3 t=texture2D(uTex,q).rgb;return dot(t,vec3(.3,.55,.15));}
 void main(){vec3 p=normalize(vO);vec2 uv=vec2(atan(p.z,p.x)/6.2832+.5,asin(clamp(p.y,-1.,1.))/3.1416+.5);vec4 k=texture2D(uTex,uv);vec3 c=k.rgb;
  vec3 E=vec3(0.);if(vein>.5){float v=k.a*(.75+.25*sin(uT*2.+uv.x*40.+uv.y*25.));E=mix(em2,em,v)*v*emA*1.6;}
  if(star>.5){float g=k.a*(.85+.15*sin(uT*1.5+uv.x*30.));E=mix(em2,em,g)*emA;}
  if(storm>.5){E+=mix(em2,em,.5)*uFlash*smoothstep(.55,.75,k.r+k.g*.5)*1.5;}
  vec3 N0=normalize(vN),T=normalize(vT-N0*dot(vT,N0)),B=cross(N0,T);float h0=lum(uv),hx=lum(uv+vec2(1./512.,0.)),hy=lum(uv+vec2(0.,1./256.));
  vec3 N=normalize(N0-(T*(hx-h0)+B*(hy-h0))*(star>.5?0.:5.));/* surface relief from the baked map */
  float d=dot(N,uL),d0=dot(N0,uL);float lit=clamp(d*1.05+.04,0.,1.)*smoothstep(-.12,.12,d0);float ndv=max(dot(N0,vV),0.);
  vec3 sh=c*(.018+1.15*lit)*mix(.7,1.,pow(ndv,.35));/* night side near black, limb darkening */
  sh+=c*vec3(1.,.45,.25)*exp(-d0*d0*28.)*.35;/* warm scattering along the terminator */
  sh+=pow(max(dot(reflect(-uL,N),vV),0.),28.)*.3*lit*(ocean>.5?1.:.25);
  if(star>.5)sh=c*1.1;
  float fr=pow(1.-ndv,3.);sh+=fr*.55*smoothstep(-.25,.5,d0)*mix(cl,vec3(.75,.85,1.),.35)*(clA>0.?1.:.5);
  gl_FragColor=vec4((sh+E)*uDim,1.);}`})}
function atmoMat(el){const L=LOOK[el]||LOOK.fire;return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:BackSide,
 uniforms:{a0:{value:col(L.at[0])},a1:{value:col(L.at[1])},uL:{value:new Vector3(-.55,.5,.67).normalize()},uDim:{value:1},uStar:{value:L.star?1:0}},
 vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 a0,a1,uL;uniform float uDim,uStar;varying vec3 vN;varying vec3 vV;void main(){vec3 N=-normalize(vN);float cs=abs(dot(N,vV));float d=1.3*sqrt(max(0.,1.-cs*cs));/* closest distance of the view ray to the planet centre, in planet radii */
  float h=max(d-1.,0.);float k=exp(-h*11.)*smoothstep(.97,1.01,d);float inner=exp(-h*30.);/* thin glow hugging the limb, fading outward (real atmosphere) */
  float lit=mix(.12,1.,smoothstep(-.3,.6,dot(-N,uL)));lit=mix(lit,1.,uStar);vec3 c=mix(a1,a0,inner);float a=(k*.5+inner*.45)*lit*uDim;gl_FragColor=vec4(c*a,a);}`})}

function mkRenderer(cv,alpha){const r=new WebGLRenderer({canvas:cv,antialias:(devicePixelRatio||1)<2,alpha:!!alpha,powerPreference:'high-performance',premultipliedAlpha:true});
 r.outputColorSpace=SRGBColorSpace;r.setClearColor(0,0);return r}
const DPR=k=>Math.min(k||1.5,devicePixelRatio||1);
function bakeU(R,frag,uniforms,w,h){const rt=new WebGLRenderTarget(w,h,{depthBuffer:false});const t=rt.texture;t.wrapS=RepeatWrapping;
 const sc=new Scene(),m=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({uniforms,depthTest:false,depthWrite:false,vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:frag}));m.frustumCulled=false;sc.add(m);
 const prev=R.getRenderTarget();R.setRenderTarget(rt);R.render(sc,new OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(prev);m.geometry.dispose();m.material.dispose();return{tex:t,rt}}
/* bake a procedural shader once into a texture (phones: the noise runs once, not every pixel every frame) */
function bake(R,frag,w,h,wrapT){const rt=new WebGLRenderTarget(w,h,{depthBuffer:false});const t=rt.texture;t.wrapS=RepeatWrapping;t.wrapT=wrapT||MirroredRepeatWrapping;t.generateMipmaps=true;t.minFilter=LinearMipmapLinearFilter;t.magFilter=LinearFilter;
 const sc=new Scene(),m=new Mesh(new PlaneGeometry(2,2),new ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:frag}));m.frustumCulled=false;sc.add(m);
 const prev=R.getRenderTarget();R.setRenderTarget(rt);R.render(sc,new OrthographicCamera(-1,1,1,-1,0,1));R.setRenderTarget(prev);m.geometry.dispose();m.material.dispose();return{tex:t,rt}}

function bubbleMat(){return new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uFog:{value:col('#0c0302')},uFogN:{value:26},uFogF:{value:60}},
 vertexShader:FOGV+`varying vec3 vN;varying vec3 vV;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:FOGF+`varying vec3 vN;varying vec3 vV;void main(){vec3 N=normalize(vN);float fr=1.-max(dot(N,vV),0.);
  vec3 c=mix(vec3(.47,.84,1.),vec3(.88,.97,1.),pow(fr,2.));float a=.32+.6*pow(fr,2.5);/* light-blue translucent, brighter rim gradient */
  float hl=pow(max(dot(reflect(-normalize(vec3(-.5,.8,.6)),N),vV),0.),30.);c+=hl;a=min(1.,a+hl);
  float f=smoothstep(uFogN,uFogF,vFog);gl_FragColor=vec4(c,a*(1.-f));}`})}
function riftMat(c1,c2,c3){return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide,
 uniforms:{uT:{value:0},c1:{value:col(c1)},c2:{value:col(c2)},c3:{value:col(c3)},uA:{value:1}},
 vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NOISE+`uniform float uT,uA;uniform vec3 c1,c2,c3;varying vec2 vU;void main(){float r=length(vU),a=atan(vU.y,vU.x);
  float w=snoise(vec3(cos(a)*1.6,sin(a)*1.6,uT*.8))*.07+snoise(vec3(cos(a)*4.,sin(a)*4.,uT*1.6))*.03;float d=r-(.72+w);
  float band=exp(-d*d*120.);float halo=exp(-max(d,0.)*9.)*step(0.,d)*.55;float inner=exp(-max(-d,0.)*7.)*step(d,0.)*.45;
  float wisp=smoothstep(.55,1.,snoise(vec3(a*3.,r*6.-uT*2.,uT*.5)))*exp(-abs(d)*6.)*.8;
  vec3 c=mix(c1,c3,smoothstep(-.06,.06,d));c=mix(c,c2,band*.6);c=mix(c,vec3(1.),pow(band,4.)*.6);/* multi-shade rim: c1 -> c2 -> white core -> c3 halo */
  float A=(band+halo+inner+wisp)*uA;gl_FragColor=vec4(c*A,A);}`})}
function swirlMat(c1,c2){return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:BackSide,uniforms:{uT:{value:0},c1:{value:col(c1)},c2:{value:col(c2)},uA:{value:1}},
 vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NOISE+`uniform float uT,uA;uniform vec3 c1,c2;varying vec2 vU;void main(){float a=vU.x*6.2832;float n=snoise(vec3(cos(a)*1.5,sin(a)*1.5,vU.y*3.-uT*2.2))*.5+.5;
  float s=smoothstep(.45,.95,n);vec3 c=mix(c1,c2,n);float A=(.15+.85*s)*(1.-vU.y)*uA;gl_FragColor=vec4(c*A,A);}`})}
function o2Tex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.font='700 56px Kanit,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#1d8fd6';g.shadowBlur=10;g.fillText('O₂',64,68);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
/* =====================================================================================
   1) PLANET JOURNEY FLIGHT (Ignis): lava tunnel with light and shadow, flowing lava river, glowing cracks,
      3D rocks rushing at the camera, O₂ bubbles, fire eruptions from the floor, rift gates with depth.
      Game logic stays in 39w-journey.js (lane x 0..1, times, hits); this only draws it. No.37, pops and gate labels stay 2D on top.
   ===================================================================================== */
const VZ=9;/* world units per second towards the camera */
const FOGV=`varying float vFog;`,FOGF=`uniform vec3 uFog;uniform float uFogN,uFogF;varying float vFog;`;
function rockGeo(seed){const g=new IcosahedronGeometry(1,3),p=g.attributes.position,v=new Vector3();
 const h=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719+seed*9.1)*43758.5453;return s-Math.floor(s)};
 const map=new Map();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.x.toFixed(3)+','+v.y.toFixed(3)+','+v.z.toFixed(3);let f=map.get(k);
  if(f==null){f=.8+.22*h(Math.round(v.x*3),Math.round(v.y*3),Math.round(v.z*3))+.1*h(v.x,v.y,v.z)+.12*Math.sin(v.x*3+seed)*Math.cos(v.y*2.6+seed);map.set(k,f)}
  v.multiplyScalar(f);v.y*=.86;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
/* point lights shared by tunnel + rocks: 0 = No.37's chest lamp (cool), 1 = far tunnel glow, 2..5 = the nearest fire eruptions */
const NLT=6;
const LIGHT_GLSL=`uniform vec3 uLP[${NLT}];uniform vec3 uLC[${NLT}];
vec3 lightAt(vec3 P,vec3 N){vec3 s=vec3(0.);for(int i=0;i<${NLT};i++){vec3 L=uLP[i]-P;float d2=dot(L,L);float df=max(dot(N,L*inversesqrt(d2)),0.)*.85+.15;s+=uLC[i]*df/(1.+d2*.05);}return s;}`;
const mkLU=()=>({uLP:{value:Array.from({length:NLT},()=>new Vector3(0,-99,0))},uLC:{value:Array.from({length:NLT},()=>new Color(0,0,0))}});
function rockMat(LU){return new ShaderMaterial({uniforms:Object.assign({uT:{value:0},uFog:{value:col('#0c0302')},uFogN:{value:26},uFogF:{value:60}},LU),
 vertexShader:FOGV+`varying vec3 vO;varying vec3 vN;varying vec3 vW;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:NOISE+FOGF+LIGHT_GLSL+`uniform float uT;varying vec3 vO;varying vec3 vN;varying vec3 vW;void main(){vec3 N=normalize(vN);
  float n=fbm(vO*2.1)*.5+.5;float d=snoise(vO*7.)*.5+.5;vec3 alb=mix(vec3(.05,.035,.03),vec3(.24,.15,.11),n)*(.75+.5*d);
  float r=ridge(vO*2.4+vec3(0.,uT*.35,0.));float v=smoothstep(.93,.99,r)*smoothstep(.25,.55,n);/* glowing lava veins inside the rock */
  vec3 V=normalize(cameraPosition-vW);vec3 Lsum=lightAt(vW,N);
  vec3 under=vec3(1.,.32,.07)*max(-N.y,0.)*.55;/* lava river below lights the underside */
  vec3 c=alb*(Lsum+under+.05)+pow(1.-max(dot(N,V),0.),3.)*vec3(.9,.3,.08)*.35;
  vec3 Lh=normalize(uLP[0]-vW);c+=pow(max(dot(reflect(-Lh,N),V),0.),24.)*uLC[0]*.25*d;
  c+=mix(vec3(.9,.15,.02),vec3(1.,.72,.25),v)*v*(1.5+.5*sin(uT*4.+n*20.));
  float f=smoothstep(uFogN,uFogF,vFog);gl_FragColor=vec4(mix(c,uFog,f),1.);}`})}
/* medic kit (TUM 22:56): real 3D case, glossy white plastic + embossed red cross + steel latch/handle, lit by the tunnel lights, soft green healing glow (multi-shade) */
function kitMat(LU,base,gloss,heal){return new ShaderMaterial({uniforms:Object.assign({uB:{value:col(base)},uG:{value:gloss},uH:{value:heal},uT:{value:0},uFog:{value:col('#0c0302')},uFogN:{value:26},uFogF:{value:60}},LU),
 vertexShader:FOGV+`varying vec3 vN;varying vec3 vW;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:FOGF+LIGHT_GLSL+`uniform vec3 uB;uniform float uG,uH,uT;varying vec3 vN;varying vec3 vW;void main(){vec3 N=normalize(vN);vec3 V=normalize(cameraPosition-vW);
  vec3 Lsum=lightAt(vW,N);vec3 hemi=mix(vec3(.75,.22,.06),vec3(.32,.3,.34),N.y*.5+.5)*.55;/* warm bounce from the lava below, cool from above */
  vec3 key=vec3(.85,.88,.95)*(max(dot(N,normalize(vec3(-.4,.8,.5))),0.)*.7);
  vec3 c=uB*(Lsum*.7+hemi+key+.06);
  vec3 H=normalize(normalize(vec3(-.4,.8,.5))+V);c+=pow(max(dot(N,H),0.),12.+uG*90.)*uG*vec3(1.,.97,.9);/* glossy highlight */
  vec3 Lh=normalize(uLP[0]-vW);c+=pow(max(dot(reflect(-Lh,N),V),0.),40.)*uLC[0]*.4*uG;
  float fr=pow(1.-max(dot(N,V),0.),2.5);c+=mix(vec3(.15,.9,.5),vec3(.7,1.,.8),fr)*fr*uH*(.6+.25*sin(uT*5.));/* green healing rim */
  float f=smoothstep(uFogN,uFogF,vFog);gl_FragColor=vec4(mix(c,uFog,f),1.);}`})}
function kitGlowTex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');const r=g.createRadialGradient(64,64,0,64,64,64);
 r.addColorStop(0,'rgba(190,255,215,.8)');r.addColorStop(.3,'rgba(90,240,150,.5)');r.addColorStop(.6,'rgba(30,190,110,.2)');r.addColorStop(1,'rgba(10,120,70,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
function makeKit(LU,glT){const k=new Group();const W=kitMat(LU,'#d9dde2',.9,1),R=kitMat(LU,'#d4202a',.7,0),M=kitMat(LU,'#7d8590',1,0),D=kitMat(LU,'#2b2f36',.4,0);
 const body=new Mesh(new RoundedBoxGeometry(1.3,.9,.56,4,.14),W);k.add(body);
 const seam=new Mesh(new RoundedBoxGeometry(1.33,.07,.59,2,.03),D);seam.position.y=.12;k.add(seam);
 [.29,-.29].forEach(zz=>{const a=new Mesh(new RoundedBoxGeometry(.5,.15,.06,2,.03),R),b=new Mesh(new RoundedBoxGeometry(.15,.5,.06,2,.03),R);a.position.z=b.position.z=zz;a.position.y=b.position.y=-.06;k.add(a,b)});
 const h=new Mesh(new TorusGeometry(.2,.045,10,20,Math.PI),M);h.position.y=.45;k.add(h);
 [-.42,.42].forEach(xx=>{const l=new Mesh(new RoundedBoxGeometry(.12,.16,.06,2,.02),M);l.position.set(xx,.12,.3);k.add(l)});
 const gl=new Sprite(new SpriteMaterial({map:glT,transparent:true,depthWrite:false,blending:AdditiveBlending}));gl.scale.setScalar(2.6);gl.renderOrder=-1;k.add(gl);
 k.userData.mats=[W,R,M,D];return k}
const TUN_SPAN=12.;/* noise units baked along the tunnel (mirrored after that) */
/* baked once: r = height, g = crack mask, b = lava-pool mask, a = fine detail */
const TUN_BAKE=NOISE+`varying vec2 vU;void main(){float a=(vU.x-.5)*6.2832;vec3 p=vec3(cos(a)*2.,sin(a)*2.,vU.y*${TUN_SPAN.toFixed(1)});
  float h=fbm(p*1.4)*.5+.5;float d=fbm(p*6.+3.)*.5+.5;float r=ridge(p*2.4);float crack=smoothstep(.94,.995,r)*smoothstep(.3,.6,h);
  float pool=smoothstep(.88,.99,ridge(p*1.1+7.));gl_FragColor=vec4(h,crack,pool,d);}`;
function tunnelMat(tex,LU){return new ShaderMaterial({side:BackSide,uniforms:Object.assign({uT:{value:0},uS:{value:0},uSp:{value:0},uRes:{value:[1,1]},uTex:{value:tex},uFog:{value:col('#0c0302')},uFogN:{value:22},uFogF:{value:82}},LU),
 vertexShader:FOGV+`varying vec3 vO;varying vec3 vW;varying vec3 vN;void main(){vO=position;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vN=normalize(mat3(modelMatrix)*vec3(-position.x,0.,-position.z));vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:FOGF+LIGHT_GLSL+`uniform float uT,uS,uSp;uniform vec2 uRes;uniform sampler2D uTex;varying vec3 vO;varying vec3 vW;varying vec3 vN;
 float H(vec2 uv){vec4 k=texture2D(uTex,uv);return k.r*.65+k.a*.35-k.g*.5;}
 void main(){float a=atan(vO.x,vO.z);vec2 uv=vec2(a/6.2832+.5,(vO.y*.12-uS*.12)/${TUN_SPAN.toFixed(1)});
  /* racing-style speed blur (TUM 17 Dec): only the screen edges are smeared along the flight direction, the centre where the hero flies stays sharp */
  vec2 sq=gl_FragCoord.xy/uRes-.5;float eK=smoothstep(.3,.66,length(sq*vec2(1.,.9)));float bl=eK*(.006+.016*uSp),mb=eK*2.2;
  vec4 k=vec4(0.);for(int i=0;i<7;i++){float f=float(i)-2.;k+=texture2D(uTex,uv+vec2(0.,bl*f),mb)*(1./7.);}
  vec3 N=normalize(vN);vec3 B=vec3(0.,0.,1.);vec3 T=normalize(cross(B,N));
  float h0=H(uv),hx=H(uv+vec2(1./1024.,0.)),hy=H(uv+vec2(0.,1./512.));vec3 Np=normalize(N-(T*(hx-h0)+B*(hy-h0))*26.*(1.-eK*.65));/* bumpy basalt from the baked height */
  float floorK=smoothstep(.5,.9,N.y);vec3 V=normalize(cameraPosition-vW);
  vec3 alb=mix(vec3(.03,.022,.02),vec3(.2,.13,.1),k.r)*(.7+.6*k.a);
  vec3 Lsum=lightAt(vW,Np);vec3 under=vec3(.9,.22,.04)*(1.-smoothstep(-.9,.1,Np.y))*.5;/* ceiling lit by the lava river */
  vec3 c=alb*(Lsum+under+.03);
  vec3 Lh=normalize(uLP[0]-vW);c+=pow(max(dot(reflect(-Lh,Np),V),0.),30.)*uLC[0]*.3*k.a;/* glassy obsidian glints from No.37's lamp */
  float flow=texture2D(uTex,uv*vec2(2.,1.3)-vec2(0.,uT*.04)).a;float cr=k.g*(.55+.7*flow)*(.85+.15*sin(uT*2.5+uv.y*60.));
  c+=mix(vec3(.75,.08,.01),vec3(1.,.62,.18),cr)*cr*1.1;
  c+=vec3(.55,.09,.01)*k.b*(.35+.25*flow);
  /* molten river along the floor: bright flowing lava with dark crust plates */
  float riv=smoothstep(.55,.85,N.y+(k.r-.5)*.45);vec4 f=texture2D(uTex,vec2(uv.x*1.15,uv.y*.55-uT*.05),1.2);float heat=f.r*.55+f.a*.45;
  float crust=smoothstep(.4,.62,heat);vec3 lava=mix(vec3(1.,.74,.36),vec3(.95,.3,.04),smoothstep(.2,.5,heat));lava=mix(lava,vec3(.16,.055,.03)+vec3(.35,.07,.01)*f.g,crust);
  c=mix(c,lava*.82,riv);
  /* speed streaks: long soft warm lines rushing past on the walls, gradient (ember -> pale gold), edges only, stronger on dash */
  float sk=texture2D(uTex,vec2(uv.x*2.,uv.y*.05-uS*.02)).g*.6+texture2D(uTex,vec2(uv.x*5.,uv.y*.09-uS*.035)).r*.4;
  float sl=smoothstep(.5,.8,sk)*eK*(1.-floorK*.7)*(.5+.6*uSp);c+=mix(vec3(.7,.16,.03),vec3(1.,.78,.45),smoothstep(.6,.9,sk))*sl*.7;
  vec3 fogC=mix(uFog,vec3(.3,.07,.015),floorK*.6);float fg=smoothstep(uFogN,uFogF,vFog);c=mix(c,fogC,fg);c=c*1.35/(1.+c*.75);gl_FragColor=vec4(c,1.);}`})}
/* fire eruption: glowing vent on the floor (warning) + a flame column that bursts up */
function ventMat(){return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uT:{value:0},uW:{value:0},uE:{value:0}},
 vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NOISE+`uniform float uT,uW,uE;varying vec2 vU;void main(){float r=length(vU);float n=snoise(vec3(vU*3.,uT*.7))*.5+.5;
  float pulse=uW*(.55+.45*sin(uT*(5.+uW*12.)));float g=exp(-r*r*3.2)*(pulse+uE*1.6);
  float cr=smoothstep(.7,.98,1.-abs(snoise(vec3(vU*4.5,2.))))*(1.-smoothstep(.25,1.,r));
  vec3 c=mix(vec3(.55,.05,.01),vec3(1.,.5,.12),clamp(g,0.,1.));c=mix(c,vec3(1.,.9,.65),clamp(g*g*.35,0.,1.));
  float A=(g*(.7+.3*n)+cr*(pulse+uE)*.9)*(1.-smoothstep(.55,1.,r));gl_FragColor=vec4(c*A,A);}`})}
function flameMat(seed){return new ShaderMaterial({transparent:true,depthWrite:false,side:DoubleSide,uniforms:{uT:{value:0},uE:{value:0},uSeed:{value:seed}},
 vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NOISE+`uniform float uT,uE,uSeed;varying vec2 vU;void main(){float x=(vU.x-.5)*2.,y=vU.y;
  float n=fbm(vec3(x*1.6,y*2.4-uT*3.6,uSeed+uT*.4))*.5+.5;float n2=snoise(vec3(x*6.,y*9.-uT*8.,uSeed))*.5+.5;
  float sway=(n-.5)*.45*y;float w=mix(.8,.18,pow(y,.8))*(.8+.45*n);float d=abs(x+sway)/w;
  float shape=(1.-smoothstep(.55,1.,d))*smoothstep(0.,.04,y)*(1.-smoothstep(.7,1.,y));
  float heat=clamp((1.-d)*1.25*(1.-y*.75)*(.7+.5*n2),0.,1.);
  float spark=step(.94,n2)*(1.-smoothstep(.2,.9,abs(x)))*smoothstep(.15,.5,y)*(1.-smoothstep(.7,1.,y));
  /* dark smoky rim -> deep red -> orange -> white-hot core, so the column reads against the bright lava floor */
  vec3 c=heat<.25?mix(vec3(.12,.03,.02),vec3(.6,.06,.01),heat/.25):heat<.55?mix(vec3(.6,.06,.01),vec3(1.,.42,.06),(heat-.25)/.3):mix(vec3(1.,.42,.06),vec3(1.,.95,.8),min(1.,(heat-.55)/.45));
  c+=spark*vec3(1.,.8,.4);float A=clamp(shape*(.55+heat*.9)+spark,0.,1.)*uE;gl_FragColor=vec4(c*(1.+heat*.8),A);}`})}
function emberPts(n,R,len,c1,c2,big){const g=new BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=R*(.2+.8*Math.sqrt(Math.random()));p[i*3]=Math.cos(a)*r;p[i*3+1]=Math.sin(a)*r*.7;p[i*3+2]=-Math.random()*len;s[i]=.4+Math.random()*1.1}
 g.setAttribute('position',new BufferAttribute(p,3));g.setAttribute('sz',new BufferAttribute(s,1));
 const m=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uPx:{value:1},uT:{value:0},uC1:{value:col(c1||'#ffd27a')},uC2:{value:col(c2||'#ff3a0a')}},
  vertexShader:`attribute float sz;uniform float uPx,uT;varying float vA;varying float vK;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sz*uPx*${(big||40).toFixed(1)}/max(1.,-mv.z),9.*uPx);
   vK=fract(sz*7.31);vA=(1.-smoothstep(12.,70.,-mv.z))*smoothstep(0.,3.,-mv.z)*(.6+.4*sin(uT*(3.+vK*6.)+sz*20.));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uC1,uC2;varying float vA;varying float vK;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;float a=(1.-smoothstep(0.,1.,r));vec3 c=mix(uC2,uC1,a*a*(.4+.6*vK));gl_FragColor=vec4(c*a*vA,a*vA);}`});
 const pts=new Points(g,m);pts.frustumCulled=false;return pts}

function flight(host,o){/* o:{gates:[{fx,src,c:[c1,c2,c3]}]} */
 const cv=document.createElement('canvas');cv.className='tfx-fly';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';host.insertBefore(cv,host.firstChild);
 const R=mkRenderer(cv,false);R.setClearColor(col('#0c0302'),1);const S=new Scene(),cam=new PerspectiveCamera(62,1,.1,200);const loader=new TextureLoader();
 const LU=mkLU();
 const tunB=bake(R,TUN_BAKE,1024,1024);const tun=new Mesh(new CylinderGeometry(1,1,120,64,1,true),tunnelMat(tunB.tex,LU));tun.rotation.x=Math.PI/2;tun.position.z=-48;S.add(tun);
 /* far end of the tunnel: soft warm glow (multi-shade radial gradient, no rays) */
 const endG=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({depthWrite:false,transparent:true,blending:AdditiveBlending,uniforms:{uT:{value:0}},vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;varying vec2 vU;void main(){float r=length(vU);float a=exp(-r*r*5.)*(.9+.1*sin(uT*2.));vec3 c=mix(vec3(.55,.08,.02),vec3(1.,.55,.18),exp(-r*r*16.));c=mix(c,vec3(1.,.9,.7),exp(-r*r*60.)*.6);gl_FragColor=vec4(c*a*.8,a);}`}));
 endG.position.z=-100;S.add(endG);
 /* the exit: the 2D fight painting of where you are heading, seen at the far end of the tunnel (TUM 17 Dec 22:14) */
 const endP=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({depthWrite:false,transparent:true,uniforms:{uTex:{value:null},uK:{value:0},uT:{value:0}},vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D uTex;uniform float uK,uT;varying vec2 vU;void main(){vec2 d=vU*2.-1.;float r=length(d*vec2(1.,1.25));float m=1.-smoothstep(.55,1.,r);
   vec3 c=texture2D(uTex,vec2(vU.x,.3+vU.y*.62)).rgb;c=mix(c,vec3(1.,.75,.45),.12+.08*sin(uT*1.5));gl_FragColor=vec4(c*1.1,m*uK);}`}));
 endP.position.z=-101;endP.visible=false;S.add(endP);
 if(o.bg)loader.load(o.bg,t=>{if(dead)return;t.colorSpace=SRGBColorSpace;endP.material.uniforms.uTex.value=t;endP.material.uniforms.uK.value=1;endP.visible=true});
 const rG=[0,1,2].map(rockGeo),rM=rockMat(LU),rocks=new Map();
 const bG=new SphereGeometry(1,24,16),bM=bubbleMat(),oT=o2Tex(),bubs=new Map();const kGT=kitGlowTex(),kits=new Map();
 const small=innerWidth<700;const emb=emberPts(small?140:240,9,70);S.add(emb);
 /* rock shatter (TUM 17 Dec 22:43 "สมจริงสุดๆ"): real lit 3D chunks of the same basalt (lava veins) flying out with gravity + floor bounce,
    a fireball that cools into dark smoke, a burst of sparks and a short orange point light */
 const FR=[],PF=[],BL=[];const NB=small?120:220,bg=new BufferGeometry(),bp=new Float32Array(NB*3).fill(-999),bs=new Float32Array(NB),bv=new Float32Array(NB*3),bl=new Float32Array(NB);for(let i=0;i<NB;i++)bs[i]=.5+Math.random()*1.2;
 bg.setAttribute('position',new BufferAttribute(bp,3));bg.setAttribute('sz',new BufferAttribute(bs,1));const bpt=new Points(bg,emberPts(1,1,1,'#fff1b0','#ff6a1a',70).material);bpt.frustumCulled=false;S.add(bpt);let bi=0;
 const puffMat=()=>new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uK:{value:0},uA:{value:1},uS:{value:Math.random()*9}},vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:NOISE+`uniform float uK,uA,uS;varying vec2 vU;void main(){float n=fbm(vec3(vU*2.2,uS+uK*1.5));float r=length(vU)+n*.35;float m=1.-smoothstep(.35,1.,r);
   vec3 fire=mix(vec3(1.,.95,.75),vec3(1.,.42,.08),smoothstep(0.,.6,r+uK*.8));vec3 smoke=mix(vec3(.16,.12,.1),vec3(.06,.05,.05),n*.5+.5);float fk=smoothstep(.05,.45,uK);vec3 c=mix(fire*(1.6-uK),smoke,fk);
   float a=m*uA*mix(1.,.75,fk);gl_FragColor=vec4(c*a,a*mix(.9,1.,fk));}`,blending:NormalBlending});
 const v3=new Vector3();
 function burst(x,y,z,sc,bat){/* x,y,z world, sc = rock world radius */const n=bat?0:(small?10:16);
  for(let i=0;i<n;i++){let f=FR.find(o=>o.l<=0);if(!f){if(FR.length>=64)break;const m=new Mesh(rG[FR.length%3],rM);S.add(m);f={m,v:new Vector3(),w:new Vector3(),l:0};FR.push(f)}
   const a=Math.random()*6.283,u=Math.random()*.9+.1,sp=(2.5+Math.random()*5)*Math.max(.6,sc);f.v.set(Math.cos(a)*sp*u,(1.5+Math.random()*4.5)*Math.max(.7,sc),Math.sin(a)*sp*.7+1.5);
   f.w.set((Math.random()-.5)*14,(Math.random()-.5)*14,(Math.random()-.5)*14);const k=sc*(.16+Math.random()*.3);f.m.scale.set(k*(.7+Math.random()*.6),k*(.45+Math.random()*.4),k*(.6+Math.random()*.6));
   f.m.position.set(x+(Math.random()-.5)*sc*.6,y+(Math.random()-.5)*sc*.6,z+(Math.random()-.5)*sc*.4);f.m.rotation.set(Math.random()*6,Math.random()*6,Math.random()*6);f.s0=f.m.scale.clone();f.l=f.L=.9+Math.random()*.5;f.m.visible=true}
  for(let i=0;i<(bat?2:3);i++){let p=PF.find(o=>o.l<=0);if(!p){if(PF.length>=18)break;const m=new Mesh(new PlaneGeometry(1,1),puffMat());S.add(m);p={m,l:0};PF.push(p)}
   p.m.position.set(x+(Math.random()-.5)*sc*.5,y+sc*(.1+i*.25),z+.2*i);p.s=sc*(1.4+i*.5);p.l=p.L=.75+i*.25;p.vy=sc*(.8+i*.6);p.m.material.uniforms.uS.value=Math.random()*9;p.m.visible=true}
  const ne=bat?26:40;for(let i=0;i<ne;i++){const j=bi=(bi+1)%NB;bp[j*3]=x;bp[j*3+1]=y;bp[j*3+2]=z;const a=Math.random()*6.283,sp=3+Math.random()*9;bv[j*3]=Math.cos(a)*sp;bv[j*3+1]=2+Math.random()*7;bv[j*3+2]=Math.sin(a)*sp*.6+2;bl[j]=.5+Math.random()*.6}
  BL.push({x,y:y+sc*.4,z,l:.32})}
 function fxStep(dt,floorY,LP,LC,li){const fz=VZ*dt;
  FR.forEach(f=>{if(f.l<=0)return;f.l-=dt;const m=f.m;f.v.y-=18*dt;m.position.x+=f.v.x*dt;m.position.y+=f.v.y*dt;m.position.z+=f.v.z*dt+fz;
   const lo=floorY+m.scale.y*.6;if(m.position.y<lo){m.position.y=lo;f.v.y*=-.32;f.v.x*=.6;f.v.z*=.6;f.w.multiplyScalar(.6)}m.rotation.x+=f.w.x*dt;m.rotation.y+=f.w.y*dt;m.rotation.z+=f.w.z*dt;
   const k=f.l<.25?Math.max(0,f.l/.25):1;m.scale.copy(f.s0).multiplyScalar(k);if(f.l<=0||m.position.z>14)m.visible=false,f.l=0});
  PF.forEach(p=>{if(p.l<=0)return;p.l-=dt;const k=1-p.l/p.L;p.m.position.z+=fz;p.m.position.y+=p.vy*dt;p.vy*=.96;p.m.scale.setScalar(p.s*(.55+1.3*k));p.m.lookAt(cam.position);
   const u=p.m.material.uniforms;u.uK.value=k;u.uA.value=Math.min(1,k*8)*(1-k);if(p.l<=0)p.m.visible=false});
  for(let i=0;i<NB;i++){if(bl[i]<=0){if(bp[i*3+1]>-900)bp[i*3+1]=-999;continue}bl[i]-=dt;bv[i*3+1]-=12*dt;bp[i*3]+=bv[i*3]*dt;bp[i*3+1]+=bv[i*3+1]*dt;bp[i*3+2]+=bv[i*3+2]*dt+fz;if(bp[i*3+1]<floorY){bp[i*3+1]=floorY;bv[i*3+1]*=-.3}if(bl[i]<=0)bp[i*3+1]=-999}
  bg.attributes.position.needsUpdate=true;bpt.material.uniforms.uPx.value=R.getPixelRatio()*(H/800);bpt.material.uniforms.uT.value=performance.now()/1000;
  for(let i=BL.length-1;i>=0;i--){const b=BL[i];b.l-=dt;b.z+=fz;if(b.l<=0){BL.splice(i,1);continue}if(li<NLT){LP[li].set(b.x,b.y,b.z);LC[li].setRGB(1.,.55,.2).multiplyScalar(14*b.l/.32);li++}}}
 /* fire eruptions: pool of vent + flame meshes */
 const fires=new Map(),vG=new PlaneGeometry(1,1),fG=new PlaneGeometry(1,1);fG.translate(0,.5,0);
 const getFire=i=>{let f=fires.get(i);if(!f){const vent=new Mesh(vG,ventMat());vent.rotation.x=-Math.PI/2;const fl=new Mesh(fG,flameMat(i*3.7+1.3));const fl2=new Mesh(fG,flameMat(i*5.1+9.2));S.add(vent,fl,fl2);f={vent,fl,fl2};fires.set(i,f)}return f};
 const gates=o.gates.map(g=>{const grp=new Group(),tex=loader.load(g.src);tex.colorSpace=SRGBColorSpace;
  const tube=new Mesh(new CylinderGeometry(1,.55,3.2,40,1,true),swirlMat(g.c[0],g.c[2]));tube.rotation.x=Math.PI/2;tube.position.z=-1.6;/* depth: the rift is a tunnel you can see into */
  const disc=new Mesh(new CircleGeometry(.56,40),new MeshBasicMaterial({map:tex,fog:false,transparent:true}));disc.position.z=-3.15;
  const rim=new Mesh(new PlaneGeometry(2.9,2.9),riftMat(g.c[0],g.c[1],g.c[2]));rim.position.z=.02;
  const mouth=new Mesh(new CircleGeometry(.98,40),new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:1}},vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uA;varying vec2 vU;void main(){float r=length(vU);gl_FragColor=vec4(0.04,0.,.08,smoothstep(.2,1.,r)*.55*uA);}`}));
  grp.add(tube,disc,mouth,rim);S.add(grp);return{g,grp,tube,disc,rim,mouth}});
 let W=1,H=1,L=3,dead=false;const tmp=new Vector3();
 const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(DPR(W<700?1.5:1));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
 const proj=(x,y,z)=>{tmp.set(x,y,z).project(cam);return{x:(tmp.x+1)/2*W,y:(1-tmp.y)/2*H,z:tmp.z}};
 const easeBack=k=>{const c1=1.9,c3=c1+1;return 1+c3*Math.pow(k-1,3)+c1*Math.pow(k-1,2)};
 let spd=0,spLt=0;const DB=new Vector2();
 const api={frame(st,g,dur,gts){if(dead)return null;
  const port=g.port,t=st.t;cam.fov=port?52:40;const CZ=port?13:11;cam.position.set(Math.sin(t*.7)*.12,(port?4.2:3.4)+Math.sin(t*1.1)*.08,CZ);cam.lookAt(0,port?-.4:-.2,-16);
  if(st.shake>0){cam.position.x+=(Math.random()-.5)*.25*st.shake;cam.position.y+=(Math.random()-.5)*.25*st.shake}
  cam.rotation.z+=-Math.max(-.3,Math.min(.3,st.vx*.12))*(port?.5:1)*.25;
  const w=st.warp;if(w!=null){const k=Math.min(1,w/1.1),e=k*k,gw=st.wg;const gx=(gw.fx-.5)*2*L;cam.position.x+=(gx-cam.position.x)*e;cam.position.y+=(0-cam.position.y)*e;cam.position.z=CZ-e*(CZ+3)}
  const spT=st.dash>0?1:Math.min(.6,(st.hvf||0)*1.4);spd+=(spT-spd)*Math.min(1,Math.max(0,t-spLt)*(spT>spd?14:4));spLt=t;cam.fov+=spd*5;/* racing FOV kick on dash */
  cam.updateMatrixWorld();cam.updateProjectionMatrix();
  /* lane half-width: lane edges at z=0 land on the 2D lane edges (pointer + collision maths stay the same) */
  const e0=proj(1,0,0),c0=proj(0,0,0);L=Math.max(.5,(g.lw/2)/Math.max(1,(e0.x-c0.x)));if(w!=null)L=api._L||L;else api._L=L;
  const X=x=>(x-.5)*2*L,TR=Math.max(7,L*1.7),floorY=TR*.8*.35-TR*.8+.15;tun.scale.set(TR,1,TR*.8);tun.position.y=TR*.8*.35;endG.position.y=tun.position.y;endG.scale.setScalar(TR*2.2);endG.material.uniforms.uT.value=t;endP.position.y=tun.position.y;endP.scale.set(TR*1.45,TR*1.25,1);endP.material.uniforms.uT.value=t;
  tun.material.uniforms.uT.value=t;tun.material.uniforms.uS.value=t*VZ*(w!=null?1+w*3:1);tun.material.uniforms.uSp.value=Math.max(spd,w!=null?Math.min(1,w):0);R.getDrawingBufferSize(DB);tun.material.uniforms.uRes.value=[DB.x,DB.y];rM.uniforms.uT.value=t;
  /* lights */const LP=LU.uLP.value,LC=LU.uLC.value;const hx=X(st.x);LP[0].set(hx,.7,.6);LC[0].setRGB(.55,.85,1.).multiplyScalar(2.2);
  LP[1].set(0,tun.position.y,-70);LC[1].setRGB(1.,.4,.1).multiplyScalar(60);for(let i=2;i<NLT;i++){LP[i].set(0,-99,0);LC[i].setRGB(0,0,0)}
  /* fire eruptions */let li=2;(st.fires||[]).forEach((f,i)=>{const dt=f.t-t,z=-dt*VZ;const F=getFire(i);const vis=z>-48&&dt>-.5;F.vent.visible=F.fl.visible=F.fl2.visible=vis;if(!vis)return;
   const warn=Math.max(0,Math.min(1,(3.2-dt)/2.2)),ek=Math.max(0,Math.min(1,(1.15-dt)/.28)),er=ek>0?Math.max(0,easeBack(ek)):0,fade=dt<-.1?Math.max(0,1+(dt+.1)*3):1;
   const x=X(f.x),vw=1.5*L;F.vent.position.set(x,floorY+.03,z);F.vent.scale.set(vw,vw,1);const vu=F.vent.material.uniforms;vu.uT.value=t+f.ph;vu.uW.value=warn*fade;vu.uE.value=ek*fade;
   const hgt=(0-floorY+1.7)*er,fw=.8*L*(1+.12*Math.sin(t*9+f.ph));[F.fl,F.fl2].forEach((m,j)=>{m.visible=vis&&er>.01;m.position.set(x+(j?.05:-.05),floorY,z+(j?.12:-.12));m.scale.set(fw*(j?.8:1.1),Math.max(.01,hgt*(j?1.05:.92)),1);
    m.rotation.set(0,Math.atan2(cam.position.x-m.position.x,cam.position.z-m.position.z),0);m.material.uniforms.uT.value=t+f.ph+j;m.material.uniforms.uE.value=fade*Math.min(1,ek*1.2)});
   if(li<NLT&&z>-40&&z<6){LP[li].set(x,floorY+1.6*er+.4,z);LC[li].setRGB(1.,.42,.1).multiplyScalar(warn*1.2+ek*7*fade);li++}});
  /* breaks queued by the game (heavy slash) -> 3D shatter */(st.brk3||[]).splice(0).forEach(q=>{const s=.054*(q.s||1)*2*L*1.25;burst(X(q.x),q.bat?1.1:s*.15+s*.3,-q.dtt*VZ,q.bat?s*.7:s,q.bat)});fxStep(st._rdt||.016,floorY,LP,LC,li);
  /* rocks: z from the time until they reach the hero row; visible ~2.6 s ahead instead of 0.9 s in 2D */
  st.rocks.forEach((r,i)=>{const dt=r.t-t,z=-dt*VZ;if(z<-46||z>3){const m=rocks.get(i);if(m)m.visible=false;return}let m=rocks.get(i);
   if(!m){m=new Mesh(rG[i%3],rM);S.add(m);rocks.set(i,m)}m.visible=!r.brk&&!(r.hit&&Math.floor(t*14)%2);const s=.054*(r.s||1)*2*L*1.25;m.scale.setScalar(s);m.position.set(X(r.x),s*.15,z);
   m.rotation.set(r.r+t*1.1,r.r*1.7+t*.8,0)});
  (st.meds||[]).forEach((o,i)=>{const z=-(o.t-t)*VZ;let m=kits.get(i);if(o.got||z<-46||z>3){if(m)m.visible=false;return}
   if(!m){m=makeKit(LU,kGT);S.add(m);kits.set(i,m)}m.visible=true;const s=.13*L*1.5;m.scale.setScalar(s);m.position.set(X(o.x),s*.75+Math.sin(t*3+i)*s*.12,z);m.rotation.set(.18,Math.sin(t*1.3+i)*.6+.25,Math.sin(t*2.1)*.06);m.userData.mats.forEach(q=>q.uniforms.uT.value=t)});
  st.bubs.forEach((b,i)=>{const dt=b.t-t,z=-dt*VZ;let m=bubs.get(i);if(b.got||z<-46||z>2){if(m)m.visible=false;return}
   if(!m){m=new Group();const s=new Mesh(bG,bM);const sp=new Sprite(new SpriteMaterial({map:oT,transparent:true,depthWrite:false}));sp.scale.setScalar(1.3);m.add(s,sp);S.add(m);bubs.set(i,m)}
   m.visible=true;const s=.0485*2*L;m.scale.setScalar(s);m.position.set(X(b.x),s*.4+Math.sin(t*4+b.x*9)*.06,z)});
  /* gates: arrive at the hero row exactly when the flight ends (jrGateHit at t=dur) */
  const gz=-(dur-t)*VZ,rx=Math.min(2*L/(gts.length+1)*.42,L*.36);const out=[];
  gates.forEach((G,i)=>{G.grp.visible=gz>-70;G.grp.position.set(X(gts[i].fx),rx*.55,Math.min(gz,1));G.grp.scale.setScalar(rx);
   const fa=Math.min(1,Math.max(0,(gz+70)/16));G.rim.material.uniforms.uT.value=t+i;G.rim.material.uniforms.uA.value=fa*(w!=null?Math.max(0,1-w/.5):1);/* TUM 19 Dec: rings melt away in the warp (blur + flash take over) */const fo=w==null?1:gts[i]!==st.wg?Math.max(0,1-w/.4):Math.max(0,1-Math.max(0,w-.3)/.3);/* in the warp the other gates fade at once, the chosen one hands over to the soft 2D opening + blur (jrWarpFx) */G.disc.material.opacity=fo;if(fo<=0)G.grp.visible=false;G.tube.material.uniforms.uT.value=t;G.tube.material.uniforms.uA.value=fa*fo;G.mouth.material.uniforms.uA.value=fa*fo;
   G.rim.lookAt(cam.position.x,G.grp.position.y,cam.position.z+10);
   const b=proj(G.grp.position.x,G.grp.position.y-rx*1.02,G.grp.position.z),tp=proj(G.grp.position.x,G.grp.position.y+rx,G.grp.position.z);out.push({x:b.x,y:b.y,ry:Math.abs(b.y-tp.y)/2,vis:gz>-40&&b.z<1})});
  /* embers stream past and rise */const pa=emb.geometry.attributes.position,arr=pa.array,dt=(st._dt||.016),adv=(VZ*.9)*dt*(w!=null?3:1);
  for(let i=0;i<arr.length;i+=3){arr[i+2]+=adv;arr[i+1]+=dt*(.4+(i%7)*.08);if(arr[i+2]>CZ||arr[i+1]>TR*.7){arr[i+2]-=66+CZ;arr[i+1]=floorY+Math.random()*2;arr[i]=(Math.random()-.5)*TR*1.6}}
  pa.needsUpdate=true;emb.material.uniforms.uPx.value=R.getPixelRatio()*(H/800);emb.material.uniforms.uT.value=t;
  R.render(S,cam);
  const hp=proj(X(st.x),0,0);
  return{hero:hp,gates:out,pop:x=>proj(X(x),0,0),rock:(x,d)=>proj(X(x),.1,-d*VZ),
   at:(x,d,w)=>{const z=-d*VZ;if(z<-46||z>3)return null;const a=proj(X(x),.35,z),b=proj(X(x)+w*2*L,.35,z);return{x:a.x,y:a.y,s:Math.abs(b.x-a.x)}}}},
  dispose(){if(dead)return;dead=true;removeEventListener('resize',size);S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&(o.material.map&&o.material.map.dispose(),o.material.dispose())});tunB.rt.dispose();{const t=endP.material.uniforms.uTex.value;t&&t.dispose()}R.dispose();cv.remove()}};
 return api}

/* =====================================================================================
   2) STARLIGHT WARP BACKGROUND, themed by the planet you fly to (fire, wind, thunder, earth, water, light, dark):
      layered nebula that cross-fades from the departure theme to the destination theme, a themed star (sun) that lights
      both planets and the asteroids, theme particles (embers / wind ribbons / lightning / asteroid belt / ice / motes),
      then a swirling warp tunnel + rift for the gate sprint. The 2D minigame draws on a transparent canvas above.
   ===================================================================================== */
/* neb: [bright, second, deep]; sun colour; dust kind; motes [c1,c2] */
const WTH={
 fire:   {neb:['#ff6a1a','#ff2e5a','#3a0812'],sun:'#ffb060',dust:'ember',mote:['#ffd27a','#ff3a0a']},
 wind:   {neb:['#5fffd2','#7ab8ff','#05283a'],sun:'#d8fff6',dust:'wind', mote:['#e8fffb','#5fffd2']},
 thunder:{neb:['#ffe14a','#a07aff','#170a38'],sun:'#e8e0ff',dust:'storm',mote:['#fff6a0','#a07aff']},
 earth:  {neb:['#e0a860','#7aa05a','#1a120a'],sun:'#fff0d0',dust:'rocks',mote:['#ffe8c0','#a07850']},
 water:  {neb:['#4fd8ff','#3a6aff','#021430'],sun:'#d8f6ff',dust:'ice',  mote:['#ffffff','#4fd8ff']},
 light:  {neb:['#ffe08a','#fff0c0','#2a1a06'],sun:'#fff6d8',dust:'glow', mote:['#fffbe8','#ffc23d']},
 dark:   {neb:['#b27aff','#ff4ad0','#0a0418'],sun:'#e0c8ff',dust:'void', mote:['#e6c8ff','#7a3aff']}};
const v3s=h=>{const c=col(h);return`vec3(${c.r.toFixed(3)},${c.g.toFixed(3)},${c.b.toFixed(3)})`};
const nebBake=(th,seed)=>NOISE+`varying vec2 vU;void main(){vec3 A=${v3s(th.neb[0])},Bc=${v3s(th.neb[1])},D=${v3s(th.neb[2])};
  vec3 p=vec3(vU*vec2(2.6,1.7),${seed.toFixed(2)});vec3 q=vec3(fbm(p),fbm(p+vec3(5.2,1.3,2.)),0.);
  float n=fbm(p+q*1.7)*.5+.5;float m=fbm(p*2.2+q*2.2+4.)*.5+.5;float dust=smoothstep(.5,.72,fbm(p*3.1+q*3.+9.)*.5+.5);
  vec3 c=vec3(.006,.008,.02)+D*smoothstep(.2,.8,n)*1.8;c+=A*smoothstep(.35,.85,n)*.22;c+=A*pow(smoothstep(.5,.92,n),2.)*1.5;c+=Bc*pow(smoothstep(.52,.95,m),2.)*1.15;
  c+=mix(A,vec3(1.),.45)*pow(smoothstep(.76,1.,n),3.)*.7;c*=1.-dust*.6;
  vec2 g=floor(vU*vec2(1600.,800.));vec3 h3=fract(vec3(g.xyx)*.1031);h3+=dot(h3,h3.yzx+33.33);float s=fract((h3.x+h3.y)*h3.z);c+=pow(s,600.)*vec3(.9,.95,1.)*2.;c+=pow(s,90.)*.12;/* sin-free hash: the sin() one made dotted columns on Apple GPUs (TUM 21 Dec) */
  gl_FragColor=vec4(c,1.);}`;
function astMat(LU){return new ShaderMaterial({uniforms:Object.assign({uL:{value:new Vector3(-.5,.5,.6)},uSun:{value:col('#ffffff')},uTint:{value:col('#ffffff')},uRim:{value:col('#ffffff')}},LU||{}),
 vertexShader:`varying vec3 vO;varying vec3 vN;varying vec3 vW;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:NOISE+`uniform vec3 uL,uSun,uTint,uRim;varying vec3 vO;varying vec3 vN;varying vec3 vW;void main(){vec3 N=normalize(vN);float n=fbm(vO*2.)*.5+.5;float d=snoise(vO*8.)*.5+.5;
  vec3 alb=mix(vec3(.08,.07,.065),vec3(.42,.38,.34),n)*(.7+.5*d)*uTint;float df=max(dot(N,normalize(uL)),0.);vec3 V=normalize(cameraPosition-vW);
  vec3 c=alb*(uSun*df*1.4+uRim*.16+.05)+pow(1.-max(dot(N,V),0.),2.5)*uRim*.7*(.5+df);gl_FragColor=vec4(c,1.);}`})}
function boltMat(c1,c2){return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uT:{value:0},uA:{value:0},uSeed:{value:0},c1:{value:col(c1)},c2:{value:col(c2)}},
 vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NOISE+`uniform float uT,uA,uSeed;uniform vec3 c1,c2;varying vec2 vU;void main(){float y=vU.y;
  float x=(vU.x-.5)*2.-(snoise(vec3(y*3.,uSeed,0.))*.35+snoise(vec3(y*11.,uSeed+4.,0.))*.12);
  float br=(vU.x-.5)*2.-(.35*(y-.45)*step(.45,y)*sign(sin(uSeed))+snoise(vec3(y*9.,uSeed+9.,0.))*.1);
  float core=exp(-x*x*900.)+exp(-br*br*1400.)*step(.45,y)*.7;float glow=exp(-x*x*40.)*.35;
  vec3 c=mix(c2,c1,core)+vec3(core*.6);float A=(core+glow)*uA*smoothstep(0.,.08,y)*(1.-smoothstep(.9,1.,y));gl_FragColor=vec4(c*A,A);}`})}
function windMat(c1,c2){return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:BackSide,uniforms:{uT:{value:0},uA:{value:1},c1:{value:col(c1)},c2:{value:col(c2)}},
 vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:NOISE+`uniform float uT,uA;uniform vec3 c1,c2;varying vec2 vU;void main(){float a=vU.x*6.2832;
  float n=snoise(vec3(cos(a)*2.,sin(a)*2.,vU.y*6.-uT*1.6))*.5+.5;float s=smoothstep(.62,.95,n)*smoothstep(.0,.3,vU.y)*(1.-smoothstep(.6,1.,vU.y));
  float streak=smoothstep(.7,1.,snoise(vec3(cos(a)*9.,sin(a)*9.,vU.y*1.5-uT*2.5))*.5+.5);vec3 c=mix(c2,c1,n);float A=(s*.7+streak*s*1.)*uA;gl_FragColor=vec4(c*A,A);}`})}
function sunMat(c){return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uT:{value:0},uC:{value:col(c)},uA:{value:1}},
 vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float uT,uA;uniform vec3 uC;varying vec2 vU;void main(){float r=length(vU);
  float core=(1.-smoothstep(.05,.09,r));float g1=exp(-r*r*40.);float g2=exp(-r*r*7.)*.45;float g3=exp(-r*2.6)*.22;/* multi-shade soft halo, no rays */
  vec3 c=vec3(1.)*core+mix(uC,vec3(1.),.6)*g1+uC*g2+uC*vec3(1.,.8,.7)*g3;float A=clamp(core+g1+g2+g3,0.,1.)*uA*(.96+.04*sin(uT*3.));gl_FragColor=vec4(c*A,A);}`})}
function warpBg(host,o){/* o:{from:'fire',to:'wind'} */
 const cv=document.createElement('canvas');cv.className='tfx-warp';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';host.insertBefore(cv,host.firstChild);
 const R=mkRenderer(cv,false);R.setClearColor(col('#02030a'),1);const S=new Scene(),cam=new PerspectiveCamera(62,1,.1,800);
 const TA=WTH[o.from]||WTH.fire,TB=WTH[o.to]||WTH.wind,small=innerWidth<700;
 /* nebula: departure + destination themes baked once, cross-faded by progress; a nearer wisp layer for parallax */
 const nA=bake(R,nebBake(TA,1.3),1024,512,MirroredRepeatWrapping),nB=bake(R,nebBake(TB,7.7),1024,512,MirroredRepeatWrapping);nA.tex.wrapS=nB.tex.wrapS=MirroredRepeatWrapping;
 /* backdrop = the 2D version's painted planet art (art/bg/<el>.webp) put through a "deep space" filter (TUM 17 Dec 22:15):
    darkened mid-tones, partly desaturated, cool shadows, vignette + fine stars; the baked nebula only adds a faint haze on top */
 const ldr=new TextureLoader(),bgT=[null,null],bgK=[0,0];
 const neb=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({depthWrite:false,uniforms:{uT:{value:0},uK:{value:0},uA:{value:nA.tex},uB:{value:nB.tex},uIA:{value:null},uIB:{value:null},uIK:{value:new Vector3(0,0,0)},uSc:{value:new Vector3(1,1,0)},uFlash:{value:0},uFP:{value:new Vector3(.5,.5,0)},uFC:{value:col(TB.neb[1])}},
  vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT,uK,uFlash;uniform vec3 uSc;uniform vec3 uFP,uFC,uIK;uniform sampler2D uA,uB,uIA,uIB;varying vec2 vU;
   vec3 space(sampler2D t,vec2 q,vec3 n){q=vec2(q.x,.42+q.y*.58)+(n.rg-n.b)*.09;vec3 c=texture2D(t,q,3.2).rgb*.7+texture2D(t,q*1.03,1.).rgb*.3;/* sky part only, swirled by the nebula + soft-focused = painted gas clouds, not scenery */
    float l=dot(c,vec3(.3,.55,.15));c=mix(vec3(l),c,.8);c=pow(c,vec3(2.3))*.7;c/=1.+l*1.6;/* bright skies roll off into dark space */
    c*=mix(vec3(1.),vec3(.8,.85,1.15),.35);c+=vec3(.003,.006,.016);return c;}
   void main(){vec2 uv=vU*.9+vec2(.05,.05+uT*.0007);vec3 n=mix(texture2D(uA,uv).rgb,texture2D(uB,uv).rgb,uK);
    float z=1.-uK*.06;vec2 q=(vU-.5)*z;q*=uSc.xy;q=q+.5+vec2(0.,uT*.0012);/* cover-fit the portrait art, slow drift + push-in */
    vec3 ia=uIK.x>0.?space(uIA,q,n):n,ib=uIK.y>0.?space(uIB,q,n):n;vec3 c=mix(ia,ib,uK);
    c+=n*.1;/* faint nebula haze only */
    /* fine stars (TUM 21 Dec: "vertical dotted lines" on the Mac). The old sin() hash lost precision on Apple/mobile GPUs and lit whole
       columns of cells; this sin-free hash is even on every GPU. Fewer stars (~1 in 1600 cells), soft size, slow twinkle. */
    vec2 g=floor(vU*vec2(1400.,900.));vec3 p3=fract(vec3(g.xyx)*.1031);p3+=dot(p3,p3.yzx+33.33);float st=fract((p3.x+p3.y)*p3.z),tw=fract((p3.y+p3.z)*p3.x);
    c+=smoothstep(.99935,1.,st)*(.55+.45*sin(uT*1.3+tw*6.283))*vec3(.9,.95,1.)*1.5;
    vec2 vd=(vU-.5)*vec2(1.,1.2);c*=1.-smoothstep(.25,.75,length(vd))*.55;/* vignette */
    float d=length((vU-uFP.xy)*vec2(1.6,1.));c+=uFC*uFlash*exp(-d*d*9.)*(.5+c*3.);gl_FragColor=vec4(c,1.);}`}));
 [o.from,o.to].forEach((el,i)=>el&&ldr.load(`art/bg/${el}.webp`,t=>{if(dead){t.dispose();return}t.colorSpace=SRGBColorSpace;t.wrapS=t.wrapT=MirroredRepeatWrapping;bgT[i]=t;
  neb.material.uniforms[i?'uIB':'uIA'].value=t;const k=neb.material.uniforms.uIK.value;i?k.y=1:k.x=1}));
 neb.position.set(0,0,-600);S.add(neb);
 const wisp=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({depthWrite:false,transparent:true,blending:AdditiveBlending,uniforms:{uT:{value:0},uK:{value:0},uA:{value:nA.tex},uB:{value:nB.tex}},
  vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT,uK;uniform sampler2D uA,uB;varying vec2 vU;void main(){vec2 uv=vU*1.7+vec2(.3,uT*.004);vec3 c=mix(texture2D(uA,uv).rgb,texture2D(uB,uv).rgb,uK);
   float l=max(c.r,max(c.g,c.b));float a=smoothstep(.1,.45,l)*.16*smoothstep(0.,.2,vU.x)*(1.-smoothstep(.8,1.,vU.x))*smoothstep(0.,.25,vU.y)*(1.-smoothstep(.7,1.,vU.y));gl_FragColor=vec4(c*a,a);}`}));
 wisp.position.set(0,0,-260);S.add(wisp);
 /* star stream */
 const N=small?500:900,sg=new BufferGeometry(),sp=new Float32Array(N*3),ss=new Float32Array(N);const rs=i=>{const a=Math.random()*6.283,r=6+Math.random()*90;sp[i*3]=Math.cos(a)*r;sp[i*3+1]=Math.sin(a)*r*.8}
 for(let i=0;i<N;i++){rs(i);sp[i*3+2]=-Math.random()*400;ss[i]=.4+Math.random()}
 sg.setAttribute('position',new BufferAttribute(sp,3));sg.setAttribute('sz',new BufferAttribute(ss,1));
 const sm=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uPx:{value:1},uC:{value:col(TB.mote[0])}},
  vertexShader:`attribute float sz;uniform float uPx;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sz*uPx*110./max(1.,-mv.z),7.*uPx);vA=(1.-smoothstep(60.,400.,-mv.z));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uC;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float a=(1.-smoothstep(0.,.5,length(d)));vec3 c=mix(mix(uC,vec3(.85,.92,1.),.6),vec3(1.),a);gl_FragColor=vec4(c*a*vA,a*vA);}`});
 const stars=new Points(sg,sm);stars.frustumCulled=false;S.add(stars);
 /* themed sun: lights the planets and asteroids */
 const sun=new Mesh(new PlaneGeometry(1,1),sunMat(TB.sun));sun.position.set(-190,58,-560);sun.scale.setScalar(300);S.add(sun);
 const sunDir=new Vector3(),tmpV=new Vector3();
 const mkPl=(el,seed)=>{const g=new Group(),m=new Mesh(new SphereGeometry(1,64,40),planetMat(el,seed,R)),a=new Mesh(new SphereGeometry(1.3,48,28),atmoMat(el));g.add(m,a);S.add(g);return{g,m,a}};
 const A=mkPl(o.from||'fire',3.1),B=mkPl(o.to||'wind',8.7);B.m.material.uniforms.uDim.value=.85;
 /* theme particles */
 const motes=emberPts(small?120:200,70,300,TB.mote[0],TB.mote[1],TB.dust==='ember'?260:180);S.add(motes);
 const sp2=motes.geometry.attributes.position.array;
 let ribbon=null,bolt=null,asts=[];
 if(TB.dust==='wind'){ribbon=new Mesh(new CylinderGeometry(40,40,500,48,1,true),windMat(TB.neb[0],TB.neb[1]));ribbon.rotation.x=Math.PI/2;ribbon.position.z=-240;S.add(ribbon)}
 if(TB.dust==='storm'){bolt=new Mesh(new PlaneGeometry(1,1),boltMat('#ffffff',TB.neb[1]));bolt.visible=false;S.add(bolt)}
 if(TB.dust==='rocks'||TB.dust==='ice'||TB.dust==='void'){const am=astMat();am.uniforms.uTint.value=col(TB.dust==='ice'?'#c8ecff':TB.dust==='void'?'#8a7aa0':'#ffe8d0');am.uniforms.uRim.value=col(TB.neb[0]);
  const geos=[0,1,2].map(rockGeo);const n=TB.dust==='rocks'?(small?18:30):(small?8:14);for(let i=0;i<n;i++){const m=new Mesh(geos[i%3],am);const side=i%2?1:-1;
   m.userData={x:side*(22+Math.random()*45),y:(Math.random()-.5)*60,z:-Math.random()*420,s:1.2+Math.random()*(TB.dust==='rocks'?4.5:2.5),r:Math.random()*6,rv:(Math.random()-.5)*.8};S.add(m);asts.push(m)}}
 const tunnel=new Mesh(new CylinderGeometry(22,22,420,48,1,true),swirlMat(TB.neb[0],TB.neb[1]));tunnel.rotation.x=Math.PI/2;tunnel.position.z=-200;tunnel.material.uniforms.uA.value=0;S.add(tunnel);
 const rift=new Mesh(new PlaneGeometry(1,1),riftMat(TB.neb[0],TB.neb[1],'#ffffff'));rift.position.z=-260;rift.visible=false;S.add(rift);
 let back=false,W=1,H=1,dead=false;/* vanishing point at 22% from the top: forward = up the screen, like the 2D minigame */
 const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(DPR(W<700?1.5:1));R.setSize(W,H,false);cam.aspect=W/(H*1.56);cam.fov=W<H?78:62;cam.setViewOffset(W,H*1.56,0,H*(back?.36:.56),W,H);cam.updateProjectionMatrix();
  const h=2*600*Math.tan(cam.fov*Math.PI/360);neb.scale.set(h*cam.aspect*1.25,h*1.15,1);{const pa=(h*cam.aspect*1.25)/(h*1.15),ia=.667;neb.material.uniforms.uSc.value.set(pa>ia?1:pa/ia,pa>ia?ia/pa:1,0)}neb.position.y=-h*.12;const h2=2*260*Math.tan(cam.fov*Math.PI/360);wisp.scale.set(h2*cam.aspect*1.4,h2*1.3,1);wisp.position.y=-h2*.12};size();addEventListener('resize',size);
 let last=0,nextBolt=2,boltT=0;const api={render(s,cfg){if(dead)return;/* REAR WATCH (js/warp-tail.js): look back from the tail = vanishing point at 42%, space streams away, the planet you left hangs behind */
  const bk=!!(s.tl&&s.tl.view);if(bk!==back){back=bk;cam.setViewOffset(W,H*1.56,0,H*(bk?.36:.56),W,H);cam.updateProjectionMatrix();sun.position.set(bk?-330:-190,bk?90:58,-560)}const t=s.t,dt=Math.max(0,Math.min(.05,t-last));last=t;const pr=Math.min(1,t/cfg.dur),od=s.ship&&s.ship.od>0,sprint=t>=cfg.p3||s.state==='done'||s.state==='warping',run=s.state==='idle'?.25:1;
  const sx=bk?Math.sin(t*.6)*.12:s.ship&&s.W?(s.ship.x/s.W-.5):0;cam.position.set(sx*3,0,0);cam.rotation.set(0,0,-sx*.04);
  const k=Math.min(1,Math.max(0,(pr-.15)/.55));neb.material.uniforms.uK.value=k*k*(3-2*k);wisp.material.uniforms.uK.value=neb.material.uniforms.uK.value;neb.material.uniforms.uT.value=t;wisp.material.uniforms.uT.value=t;
  const v=(sprint?240:od?150:55)*run*(bk?-1.6:1);const arr=sg.attributes.position.array;for(let i=0;i<N;i++){arr[i*3+2]+=v*dt;if(arr[i*3+2]>2){arr[i*3+2]-=400;rs(i)}else if(arr[i*3+2]<-400){arr[i*3+2]+=400;rs(i)}}
  sg.attributes.position.needsUpdate=true;sm.uniforms.uPx.value=R.getPixelRatio()*(H/800)*(sprint?1.6:1);
  /* motes drift past (embers rise, ice sparkles, motes float) */const mv=(TB.dust==='wind'?110:45)*run*(sprint?3:1)*(bk?-1:1);
  for(let i=0;i<sp2.length;i+=3){sp2[i+2]+=mv*dt;if(TB.dust==='ember')sp2[i+1]+=dt*3;if(TB.dust==='wind')sp2[i]+=dt*12;if(sp2[i+2]>2||sp2[i+2]<-300){sp2[i+2]+=sp2[i+2]>2?-300:300;const a=Math.random()*6.283,r=8+Math.random()*60;sp2[i]=Math.cos(a)*r;sp2[i+1]=Math.sin(a)*r*.8}}
  motes.geometry.attributes.position.needsUpdate=true;motes.material.uniforms.uPx.value=R.getPixelRatio()*(H/800);motes.material.uniforms.uT.value=t;
  sun.material.uniforms.uT.value=t;sun.lookAt(cam.position);
  /* the planet you leave slides out past the bottom-left; the destination rises from the vanishing point on the right and grows */
  const ea=Math.min(1,t/16);A.g.position.set(-38-ea*30,-30-ea*40,-90+ea*70);A.g.scale.setScalar(30);A.m.rotation.y=t*.05;A.m.material.uniforms.uT.value=t;A.g.visible=ea<1;if(bk){W>H?A.g.position.set(-185,4,-330):A.g.position.set(48,74,-330);A.g.scale.setScalar(W>H?26:15);A.g.visible=true}
  const eb=pr*pr;B.g.position.set(40+eb*30,14+eb*8,-420+eb*230);B.g.scale.setScalar(14+eb*18);B.m.rotation.y=t*.06;B.m.material.uniforms.uT.value=t;
  [A,B].forEach(P=>{sunDir.copy(sun.position).sub(P.g.position).normalize().add(tmpV.copy(cam.position).sub(P.g.position).normalize().multiplyScalar(.85)).normalize();/* 3/4 lit from the viewer's side */P.m.material.uniforms.uL.value.copy(sunDir);P.a.material.uniforms.uL.value.copy(sunDir)});
  asts.forEach(m=>{const u=m.userData;u.z+=v*.55*dt;if(u.z<-415)u.z+=420;if(u.z>6){u.z-=420;u.y=(Math.random()-.5)*60}m.position.set(u.x,u.y,u.z);m.scale.setScalar(u.s);m.rotation.set(u.r+t*u.rv,u.r*1.3+t*u.rv*.7,0);
   sunDir.copy(sun.position).sub(m.position).normalize();m.material.uniforms.uL.value.copy(sunDir)});if(asts[0])asts[0].material.uniforms.uSun.value=col(TB.sun);
  if(ribbon){ribbon.material.uniforms.uT.value=t*(sprint?3:1);ribbon.material.uniforms.uA.value=.9*run}
  if(bolt){if(t>nextBolt&&s.state!=='idle'){nextBolt=t+2.5+Math.random()*4;boltT=.38;const bx=(Math.random()-.5)*160,by=20+Math.random()*50;bolt.position.set(bx,by,-380);bolt.scale.set(40,120,1);bolt.material.uniforms.uSeed.value=Math.random()*100;
    neb.material.uniforms.uFP.value.set(.5+bx/400,.62+by/300,0)}
   boltT=Math.max(0,boltT-dt);const fl=boltT>0?(Math.floor(boltT*30)%3?1:.3)*Math.min(1,boltT/.1):0;bolt.visible=fl>0;bolt.material.uniforms.uA.value=fl;bolt.lookAt(cam.position);neb.material.uniforms.uFlash.value=fl*.8}
  const ta=sprint?Math.min(1,(t-cfg.p3)/3):0;tunnel.material.uniforms.uA.value=ta*1.3;tunnel.material.uniforms.uT.value=t*(1+ta);B.g.visible=ta<1&&!bk;if(ribbon)ribbon.visible=ta<1;
  rift.visible=sprint;rift.material.uniforms.uT.value=t;const rk=(s.state==='done'||s.state==='warping'?1.9:1)*(.94+.05*Math.sin(t*8));rift.scale.setScalar(70*rk*Math.min(1,.4+ta));
  R.render(S,cam)},
  dispose(){if(dead)return;dead=true;removeEventListener('resize',size);S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});nA.rt.dispose();nB.rt.dispose();bgT.forEach(t=>t&&t.dispose());{const c=PLC.get(R)||{};for(const k in c)c[k].rt.dispose();PLC.delete(R)}R.dispose();cv.remove()}};
 return api}

window.TFX={flight,warpBg,LOOK,ok:(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})()};
try{window.dispatchEvent(new Event('tfx-ready'))}catch(e){}
