/* THREE.JS EXPERIMENT (TUM 17 Dec 2026, thread "Try Three.js for flight and map"). Built into lib/tfx.min.js, loaded only with ?three=1.
   Rebuild: see tools/three/README.md. Exposes window.TFX:
     TFX.globes(host, planets)  -> rotating lit planets on the star map (Star map screen)
     TFX.flight(host, opts)     -> 3D lava tunnel, rocks, O₂ bubbles and rift gates for the planet journey flight (39w-journey.js)
     TFX.warpBg(host, opts)     -> 3D space behind the Starlight Warp minigame (js/warp.js): stars, nebula, planets, warp tunnel
   Every scene is drawn with small custom shaders (no lights, no shadows maps, no post-processing) to stay cheap on phones.
   Art rules kept: glows/rims are multi-shade gradients, no radial light rays, O₂ = light-blue translucent bubbles,
   gates are soft glowing rifts (no door frame). */
import {WebGLRenderer,Scene,PerspectiveCamera,OrthographicCamera,Mesh,Group,SphereGeometry,IcosahedronGeometry,CylinderGeometry,PlaneGeometry,CircleGeometry,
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
 vertexShader:`varying vec3 vO;varying vec3 vN;varying vec3 vV;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform float uT,uSeed,uDim,emA,clA,vein,storm,ocean,star,uFlash;uniform vec3 uL,em,em2,cl;uniform sampler2D uTex;varying vec3 vO;varying vec3 vN;varying vec3 vV;
 void main(){vec3 p=normalize(vO);vec2 uv=vec2(atan(p.z,p.x)/6.2832+.5,asin(clamp(p.y,-1.,1.))/3.1416+.5);vec4 k=texture2D(uTex,uv);vec3 c=k.rgb;
  vec3 E=vec3(0.);if(vein>.5){float v=k.a*(.75+.25*sin(uT*2.+uv.x*40.+uv.y*25.));E=mix(em2,em,v)*v*emA*1.6;}
  if(star>.5){float g=k.a*(.85+.15*sin(uT*1.5+uv.x*30.));E=mix(em2,em,g)*emA;}
  if(storm>.5){E+=mix(em2,em,.5)*uFlash*smoothstep(.55,.75,k.r+k.g*.5)*1.5;}
  vec3 N=normalize(vN);float d=dot(N,uL);float lit=smoothstep(-.15,.6,d);/* soft terminator: light side / dark side */
  vec3 sh=c*(.06+1.05*lit)+pow(max(dot(reflect(-uL,N),vV),0.),24.)*.25*lit*(ocean>.5?1.:.3);
  if(star>.5)sh=c*1.1;
  float fr=pow(1.-max(dot(N,vV),0.),3.);sh+=fr*.35*lit*cl*(clA>0.?1.:.4);
  gl_FragColor=vec4((sh+E)*uDim,1.);}`})}
function atmoMat(el){const L=LOOK[el]||LOOK.fire;return new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,side:BackSide,
 uniforms:{a0:{value:col(L.at[0])},a1:{value:col(L.at[1])},uL:{value:new Vector3(-.55,.5,.67).normalize()},uDim:{value:1},uStar:{value:L.star?1:0}},
 vertexShader:`varying vec3 vN;varying vec3 vV;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,
 fragmentShader:`uniform vec3 a0,a1,uL;uniform float uDim,uStar;varying vec3 vN;varying vec3 vV;void main(){vec3 N=-normalize(vN);float f=1.-abs(dot(N,vV));
  float k=pow(smoothstep(0.,1.,f),1.6);float inner=pow(k,4.);/* two-shade halo: bright inner band -> outer colour -> fade (no hard line) */
  float lit=mix(.25,1.,smoothstep(-.4,.7,dot(-N,uL)));lit=mix(lit,1.,uStar);vec3 c=mix(a1,a0,inner);float a=(k*.55+inner*.6)*(1.-smoothstep(.92,1.,f))*lit*uDim;gl_FragColor=vec4(c*a,a);}`})}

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

/* =====================================================================================
   1) STAR MAP GLOBES: one transparent canvas over the painted holo table, a lit rotating planet on top of each painted one
   ===================================================================================== */
function globes(host,list){const cv=document.createElement('canvas');cv.className='tfx-globes';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:0';
 host.insertBefore(cv,host.firstChild);const R=mkRenderer(cv,true),S=new Scene(),cam=new OrthographicCamera(0,1,0,-1,-2000,2000);cam.position.z=1000;
 const items=list.map((p,i)=>{const g=new Group(),m=new Mesh(new SphereGeometry(1,48,32),planetMat(p.el,i*7.3+1.1,R)),a=new Mesh(new SphereGeometry(1.32,40,24),atmoMat(p.el));
  m.rotation.z=.32*(i%2?1:-1);g.add(a,m);S.add(g);const dim=p.lock?.38:1;m.material.uniforms.uDim.value=dim;a.material.uniforms.uDim.value=p.lock?.25:1;return{p,g,m,a,hov:0,sp:.12+.05*(i%3)}});
 let W=1,H=1,dead=false,raf=0,last=performance.now(),t=0;
 const size=()=>{const b=host.getBoundingClientRect();W=Math.max(1,b.width);H=Math.max(1,b.height);R.setPixelRatio(DPR(1.75));R.setSize(W,H,false);cam.left=0;cam.right=W;cam.top=0;cam.bottom=-H;cam.updateProjectionMatrix();
  items.forEach(it=>{const r=it.p.d/100*W/2*it.p.k;it.g.position.set(it.p.x/100*W,-it.p.y/100*H,0);it.g.scale.setScalar(r)})};
 const ro=new ResizeObserver(size);ro.observe(host);size();
 host.querySelectorAll('.hpl').forEach(b=>{const it=items[+b.dataset.p];if(!it)return;b.addEventListener('pointerenter',()=>it.hov=1);b.addEventListener('pointerleave',()=>it.hov=0)});
 const tick=now=>{if(dead)return;if(!cv.isConnected){api.dispose();return}raf=requestAnimationFrame(tick);const dt=Math.min(.05,(now-last)/1000);last=now;t+=dt;
  items.forEach(it=>{it.m.rotation.y+=dt*it.sp*(1+it.hov*2.5);it.m.material.uniforms.uT.value=t;it.m.material.uniforms.uFlash.value=(Math.sin(t*1.3+it.p.i)>.985||Math.sin(t*2.9+it.p.i*2)>.99)?1:0;const s=1+.08*it.hov;it.hs=(it.hs||1)+(s-(it.hs||1))*Math.min(1,dt*10);it.g.children.forEach(c=>c.scale.setScalar(it.hs))});
  R.render(S,cam)};raf=requestAnimationFrame(tick);
 const api={dispose(){if(dead)return;dead=true;cancelAnimationFrame(raf);ro.disconnect();S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});{const c=PLC.get(R)||{};for(const k in c)c[k].rt.dispose();PLC.delete(R)}R.dispose();cv.remove()}};return api}

/* =====================================================================================
   2) PLANET JOURNEY FLIGHT: lava tunnel, 3D rocks rushing at the camera, O₂ bubbles, rift gates with depth
      Game logic stays in 39w-journey.js (lane x 0..1, times); this only draws it. hero/labels/pops stay 2D on the canvas above.
   ===================================================================================== */
const VZ=9;/* world units per second towards the camera */
function rockGeo(seed){const g=new IcosahedronGeometry(1,2),p=g.attributes.position,v=new Vector3();
 const h=(x,y,z)=>{const s=Math.sin(x*12.9898+y*78.233+z*37.719+seed*9.1)*43758.5453;return s-Math.floor(s)};
 const map=new Map();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i);const k=v.x.toFixed(3)+','+v.y.toFixed(3)+','+v.z.toFixed(3);let f=map.get(k);if(f==null){f=.78+.32*h(v.x,v.y,v.z)+.12*Math.sin(v.x*3+seed)*Math.cos(v.y*2.6);map.set(k,f)}
  v.multiplyScalar(f);v.y*=.86;p.setXYZ(i,v.x,v.y,v.z)}g.computeVertexNormals();return g}
const FOGV=`varying float vFog;`,FOGF=`uniform vec3 uFog;uniform float uFogN,uFogF;varying float vFog;`;
function rockMat(){return new ShaderMaterial({uniforms:{uT:{value:0},uFog:{value:col('#0c0302')},uFogN:{value:26},uFogF:{value:60},uHit:{value:0}},
 vertexShader:FOGV+`varying vec3 vO;varying vec3 vN;varying vec3 vW;void main(){vO=position;vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;vec4 mv=viewMatrix*w;vFog=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:NOISE+FOGF+`uniform float uT,uHit;varying vec3 vO;varying vec3 vN;varying vec3 vW;void main(){vec3 N=normalize(vN);
  float n=fbm(vO*1.8)*.5+.5;vec3 c=mix(vec3(.07,.035,.03),vec3(.26,.14,.1),n);
  float r=ridge(vO*2.2+vec3(0.,uT*.4,0.));float v=smoothstep(.94,.99,r);vec3 E=mix(vec3(1.,.25,.05),vec3(1.,.75,.25),v)*v*1.5;/* glowing lava veins */
  float key=max(dot(N,normalize(vec3(-.4,.8,.5))),0.);float under=max(dot(N,vec3(0.,-1.,.2)),0.);/* warm lava light from below */
  vec3 lc=c*(.12+.9*key)+vec3(1.,.35,.08)*under*.45+E;lc=mix(lc,vec3(1.),uHit*.5);
  float f=smoothstep(uFogN,uFogF,vFog);gl_FragColor=vec4(mix(lc,uFog,f),1.);}`})}
const TUN_SPAN=12.;/* noise units baked along the tunnel (mirrored after that) */
const TUN_BAKE=NOISE+`varying vec2 vU;void main(){float a=(vU.x-.5)*6.2832;vec3 p=vec3(cos(a)*2.,sin(a)*2.,vU.y*${TUN_SPAN.toFixed(1)});
  float n=fbm(p*1.4)*.5+.5;float n2=snoise(p*6.)*.5+.5;vec3 c=mix(vec3(.022,.01,.008),vec3(.16,.075,.05),n*.8+n2*.2);
  float r=ridge(p*2.4);float v=smoothstep(.95,.995,r)*smoothstep(.35,.6,n);/* thin glowing cracks, not a net */
  float r2=ridge(p*1.1+7.);float pool=smoothstep(.9,.99,r2)*.5;gl_FragColor=vec4(c+vec3(.5,.08,.01)*pool,v);}`;
function tunnelMat(tex){return new ShaderMaterial({side:BackSide,uniforms:{uT:{value:0},uS:{value:0},uTex:{value:tex},uFog:{value:col('#0c0302')},uFogN:{value:22},uFogF:{value:80}},
 vertexShader:FOGV+`varying vec3 vO;void main(){vO=position;vec4 mv=modelViewMatrix*vec4(position,1.);vFog=-mv.z;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:FOGF+`uniform float uT,uS;uniform sampler2D uTex;varying vec3 vO;void main(){float a=atan(vO.x,vO.z);vec2 uv=vec2(a/6.2832+.5,(vO.y*.12+uS*.12)/${TUN_SPAN.toFixed(1)});
  vec4 k=texture2D(uTex,uv);float v=k.a*(.75+.25*sin(uT*3.+uv.y*40.+uv.x*20.));vec3 E=mix(vec3(.8,.12,.02),vec3(1.,.62,.2),v)*v*1.25;
  float floorGlow=smoothstep(.3,-1.,cos(a))*.25;/* lava sea below = warmer floor */
  vec3 lc=k.rgb*(.6+floorGlow*2.2)+E+vec3(.35,.08,.02)*floorGlow;float f=smoothstep(uFogN,uFogF,vFog);gl_FragColor=vec4(mix(lc,uFog,f),1.);}`})}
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
function emberPts(n,R,len){const g=new BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){const a=Math.random()*6.283,r=R*(.25+.75*Math.sqrt(Math.random()));p[i*3]=Math.cos(a)*r;p[i*3+1]=Math.sin(a)*r*.7;p[i*3+2]=-Math.random()*len;s[i]=.5+Math.random()}
 g.setAttribute('position',new BufferAttribute(p,3));g.setAttribute('sz',new BufferAttribute(s,1));
 const m=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uPx:{value:1},uC1:{value:col('#ffcf6a')},uC2:{value:col('#ff4a14')}},
  vertexShader:`attribute float sz;uniform float uPx;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sz*uPx*40./max(1.,-mv.z),9.*uPx);vA=smoothstep(60.,10.,-mv.z)*smoothstep(0.,3.,-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 uC1,uC2;varying float vA;void main(){vec2 d=gl_PointCoord-.5;float r=length(d)*2.;float a=smoothstep(1.,0.,r);gl_FragColor=vec4(mix(uC2,uC1,a*a)*a*vA,a*vA);}`});
 const pts=new Points(g,m);pts.frustumCulled=false;return pts}
function o2Tex(){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.fillStyle='#fff';g.font='700 56px Kanit,sans-serif';g.textAlign='center';g.textBaseline='middle';g.shadowColor='#1d8fd6';g.shadowBlur=10;g.fillText('O₂',64,68);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}

function flight(host,o){/* o:{gates:[{fx,src,c:[c1,c2,c3]}],dur} */
 const cv=document.createElement('canvas');cv.className='tfx-fly';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';host.insertBefore(cv,host.firstChild);
 const R=mkRenderer(cv,false);R.setClearColor(col('#0c0302'),1);const S=new Scene(),cam=new PerspectiveCamera(62,1,.1,200);const loader=new TextureLoader();
 const tunB=bake(R,TUN_BAKE,1024,1024);const tun=new Mesh(new CylinderGeometry(1,1,120,48,1,true),tunnelMat(tunB.tex));tun.rotation.x=Math.PI/2;tun.position.z=-48;S.add(tun);
 /* far end of the tunnel: soft warm glow (multi-shade radial gradient, no rays) = where we are heading */
 const endG=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({depthWrite:false,transparent:true,blending:AdditiveBlending,uniforms:{uT:{value:0}},vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;varying vec2 vU;void main(){float r=length(vU);float a=exp(-r*r*5.)*(.9+.1*sin(uT*2.));vec3 c=mix(vec3(.55,.08,.02),vec3(1.,.55,.18),exp(-r*r*16.));c=mix(c,vec3(1.,.9,.7),exp(-r*r*60.)*.6);gl_FragColor=vec4(c*a*.8,a);}`}));
 endG.position.z=-100;S.add(endG);
 const rG=[0,1,2].map(rockGeo),rM=rockMat(),rocks=new Map();
 const bG=new SphereGeometry(1,24,16),bM=bubbleMat(),oT=o2Tex(),bubs=new Map();
 const emb=emberPts(innerWidth<700?90:160,9,60);S.add(emb);
 const gates=o.gates.map(g=>{const grp=new Group(),tex=loader.load(g.src);tex.colorSpace=SRGBColorSpace;
  const tube=new Mesh(new CylinderGeometry(1,.55,3.2,40,1,true),swirlMat(g.c[0],g.c[2]));tube.rotation.x=Math.PI/2;tube.position.z=-1.6;/* depth: the rift is a tunnel you can see into */
  const disc=new Mesh(new CircleGeometry(.56,40),new MeshBasicMaterial({map:tex,fog:false}));disc.position.z=-3.15;
  const rim=new Mesh(new PlaneGeometry(2.9,2.9),riftMat(g.c[0],g.c[1],g.c[2]));rim.position.z=.02;
  const mouth=new Mesh(new CircleGeometry(.98,40),new ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uA:{value:1}},vertexShader:`varying vec2 vU;void main(){vU=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
   fragmentShader:`uniform float uA;varying vec2 vU;void main(){float r=length(vU);gl_FragColor=vec4(0.04,0.,.08,smoothstep(.2,1.,r)*.55*uA);}`}));
  grp.add(tube,disc,mouth,rim);S.add(grp);return{g,grp,tube,disc,rim,mouth}});
 let W=1,H=1,L=3,dead=false;const HERO=new Vector3(),tmp=new Vector3();
 const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(DPR(W<700?1.5:1));R.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()};size();addEventListener('resize',size);
 const proj=(x,y,z)=>{tmp.set(x,y,z).project(cam);return{x:(tmp.x+1)/2*W,y:(1-tmp.y)/2*H,z:tmp.z}};
 /* frame(st, lane, dur): returns screen positions for the 2D layer */
 const api={frame(st,g,dur,gts){if(dead)return null;
  const port=g.port;cam.fov=port?52:40;const CZ=port?13:11;cam.position.set(0,port?4.2:3.4,CZ);cam.lookAt(0,port?-.4:-.2,-16);
  if(st.shake>0){cam.position.x+=(Math.random()-.5)*.25*st.shake;cam.position.y+=(Math.random()-.5)*.25*st.shake}
  cam.rotation.z+=-Math.max(-.3,Math.min(.3,st.vx*.12))*(port?.5:1)*.25;
  const w=st.warp;if(w!=null){const k=Math.min(1,w/1.1),e=k*k,gw=st.wg;const gx=(gw.fx-.5)*2*L;cam.position.x+=(gx-cam.position.x)*e;cam.position.y+=(0-cam.position.y)*e;cam.position.z=CZ-e*(CZ+3)}
  cam.updateMatrixWorld();cam.updateProjectionMatrix();
  /* lane half-width: lane edges at z=0 land on the 2D lane edges (pointer + collision maths stay the same) */
  const e=proj(1,0,0),c=proj(0,0,0);L=Math.max(.5,(g.lw/2)/Math.max(1,(e.x-c.x)));if(w!=null)L=api._L||L;else api._L=L;
  const X=x=>(x-.5)*2*L,TR=Math.max(7,L*1.7);tun.scale.set(TR,1,TR*.8);tun.position.y=TR*.8*.35;endG.position.y=tun.position.y;endG.scale.setScalar(TR*2.2);endG.material.uniforms.uT.value=st.t;
  const t=st.t;tun.material.uniforms.uT.value=t;tun.material.uniforms.uS.value=t*VZ*(w!=null?1+w*3:1);rM.uniforms.uT.value=t;
  /* rocks: z from the time until they reach the hero row; visible ~2.6 s ahead instead of 0.9 s in 2D */
  const seen=new Set();st.rocks.forEach((r,i)=>{const dt=r.t-t,z=-dt*VZ;if(z<-46||z>3){const m=rocks.get(i);if(m)m.visible=false;return}let m=rocks.get(i);
   if(!m){m=new Mesh(rG[i%3],rM.clone());S.add(m);rocks.set(i,m)}m.visible=true;const s=.054*(r.s||1)*2*L*1.25;m.scale.setScalar(s);m.position.set(X(r.x),s*.15,z);
   m.rotation.set(r.r+t*1.1,r.r*1.7+t*.8,0);m.material.uniforms.uT.value=t;m.material.uniforms.uHit.value=r.hit?.6:0;seen.add(i)});
  st.bubs.forEach((b,i)=>{const dt=b.t-t,z=-dt*VZ;let m=bubs.get(i);if(b.got||z<-46||z>2){if(m)m.visible=false;return}
   if(!m){m=new Group();const s=new Mesh(bG,bM);const sp=new Sprite(new SpriteMaterial({map:oT,transparent:true,depthWrite:false}));sp.scale.setScalar(1.3);m.add(s,sp);S.add(m);bubs.set(i,m)}
   m.visible=true;const s=.0485*2*L;m.scale.setScalar(s);m.position.set(X(b.x),s*.4+Math.sin(t*4+b.x*9)*.06,z)});
  /* gates: arrive at the hero row exactly when the flight ends (jrGateHit at t=dur) */
  const gz=-(dur-t)*VZ,rx=Math.min(2*L/(gts.length+1)*.42,L*.36);const out=[];
  gates.forEach((G,i)=>{G.grp.visible=gz>-70;G.grp.position.set(X(gts[i].fx),rx*.55,Math.min(gz,1));G.grp.scale.setScalar(rx);
   const fa=Math.min(1,Math.max(0,(gz+70)/16));G.rim.material.uniforms.uT.value=t+i;G.rim.material.uniforms.uA.value=fa;G.tube.material.uniforms.uT.value=t;G.tube.material.uniforms.uA.value=fa;G.mouth.material.uniforms.uA.value=fa;
   G.rim.lookAt(cam.position.x,G.grp.position.y,cam.position.z+10);
   const b=proj(G.grp.position.x,G.grp.position.y-rx*1.02,G.grp.position.z),tp=proj(G.grp.position.x,G.grp.position.y+rx,G.grp.position.z);out.push({x:b.x,y:b.y,ry:Math.abs(b.y-tp.y)/2,vis:gz>-40&&b.z<1})});
  /* embers stream past */const pa=emb.geometry.attributes.position,arr=pa.array,adv=(VZ*.9)*(st._dt||.016)*(w!=null?3:1);for(let i=2;i<arr.length;i+=3){arr[i]+=adv;if(arr[i]>CZ)arr[i]-=66+CZ}pa.needsUpdate=true;emb.material.uniforms.uPx.value=R.getPixelRatio()*(H/800);
  R.render(S,cam);
  const hp=proj(X(st.x),0,0),hp2=proj(X(st.x)+.5,0,0);
  const pop=(x)=>proj(X(x),0,0);
  return{hero:hp,pxPerUnit:Math.abs(hp2.x-hp.x)*2,gates:out,pop}},
  dispose(){if(dead)return;dead=true;removeEventListener('resize',size);S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&(o.material.map&&o.material.map.dispose(),o.material.dispose())});tunB.rt.dispose();R.dispose();cv.remove()}};
 return api}

/* =====================================================================================
   3) STARLIGHT WARP BACKGROUND: nebula, star streams, the planet you leave (bottom) and the one you fly to (top, growing),
      then a swirling warp tunnel + rift for the gate sprint. The 2D minigame draws on a transparent canvas above.
   ===================================================================================== */
const ROUTE_COL={ember:['#ff7a2b','#ff2e3e','#3a0a20'],cyclone:['#5fffd2','#2a8aff','#06203a'],ion:['#ffe14a','#a07aff','#140a3a']};
function warpBg(host,o){/* o:{from:'fire',to:'wind',route:'ember'} */
 const cv=document.createElement('canvas');cv.className='tfx-warp';cv.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none';host.insertBefore(cv,host.firstChild);
 const R=mkRenderer(cv,false);R.setClearColor(col('#040712'),1);const S=new Scene(),cam=new PerspectiveCamera(62,1,.1,700);
 const rc=ROUTE_COL[o.route]||ROUTE_COL.ember;
 const nebB=bake(R,NOISE+`uniform float uT;varying vec2 vU;void main(){vec3 a=vec3(${col(rc[0]).toArray().map(x=>x.toFixed(3))}),b=vec3(${col(rc[1]).toArray().map(x=>x.toFixed(3))}),d=vec3(${col(rc[2]).toArray().map(x=>x.toFixed(3))});
   vec3 p=vec3(vU*vec2(3.,2.),0.);float n=fbm(p)*.5+.5;float m=fbm(p*2.+4.)*.5+.5;
   vec3 c=mix(vec3(.01,.015,.04),d,smoothstep(.35,.75,n));c=mix(c,a*.45,smoothstep(.62,.9,n)*.6);c=mix(c,b*.4,smoothstep(.6,.95,m)*.45);gl_FragColor=vec4(c,1.);}`,1024,512);
 const neb=new Mesh(new PlaneGeometry(1,1),new ShaderMaterial({depthWrite:false,uniforms:{uT:{value:0},uTex:{value:nebB.tex}},
  vertexShader:`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float uT;uniform sampler2D uTex;varying vec2 vU;void main(){gl_FragColor=vec4(texture2D(uTex,vU*.92+vec2(.04,.04+uT*.0006)).rgb,1.);}`}));
 neb.position.set(0,0,-500);S.add(neb);
 const N=innerWidth<700?500:900,sg=new BufferGeometry(),sp=new Float32Array(N*3),ss=new Float32Array(N);const rs=i=>{const a=Math.random()*6.283,r=6+Math.random()*90;sp[i*3]=Math.cos(a)*r;sp[i*3+1]=Math.sin(a)*r*.8}
 for(let i=0;i<N;i++){rs(i);sp[i*3+2]=-Math.random()*400;ss[i]=.4+Math.random()}
 sg.setAttribute('position',new BufferAttribute(sp,3));sg.setAttribute('sz',new BufferAttribute(ss,1));
 const sm=new ShaderMaterial({transparent:true,depthWrite:false,blending:AdditiveBlending,uniforms:{uPx:{value:1}},
  vertexShader:`attribute float sz;uniform float uPx;varying float vA;void main(){vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=min(sz*uPx*110./max(1.,-mv.z),7.*uPx);vA=smoothstep(400.,60.,-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vA;void main(){vec2 d=gl_PointCoord-.5;float a=smoothstep(.5,0.,length(d));vec3 c=mix(vec3(.75,.88,1.),vec3(1.),a);gl_FragColor=vec4(c*a*vA,a*vA);}`});
 const stars=new Points(sg,sm);stars.frustumCulled=false;S.add(stars);
 const mkPl=(el,seed)=>{const g=new Group(),m=new Mesh(new SphereGeometry(1,64,40),planetMat(el,seed,R)),a=new Mesh(new SphereGeometry(1.3,48,28),atmoMat(el));g.add(m,a);S.add(g);return{g,m,a}};
 const A=mkPl(o.from||'fire',3.1),B=mkPl(o.to||'wind',8.7);B.m.material.uniforms.uDim.value=.8;
 const tunnel=new Mesh(new CylinderGeometry(22,22,420,48,1,true),swirlMat(rc[0],'#b27aff'));tunnel.rotation.x=Math.PI/2;tunnel.position.z=-200;tunnel.material.uniforms.uA.value=0;S.add(tunnel);
 const rift=new Mesh(new PlaneGeometry(1,1),riftMat('#38f2ff','#b27aff','#e6c8ff'));rift.position.z=-260;rift.visible=false;S.add(rift);
 let W=1,H=1,dead=false;/* vanishing point at 22% from the top: forward = up the screen, like the 2D minigame */
 const size=()=>{W=innerWidth;H=innerHeight;R.setPixelRatio(DPR(W<700?1.5:1));R.setSize(W,H,false);cam.aspect=W/(H*1.56);cam.fov=W<H?78:62;cam.setViewOffset(W,H*1.56,0,H*.56,W,H);cam.updateProjectionMatrix();
  const h=2*500*Math.tan(cam.fov*Math.PI/360);neb.scale.set(h*cam.aspect*1.2,h*1.1,1);neb.position.y=-h*.12};size();addEventListener('resize',size);
 let last=0;const api={render(s,cfg){if(dead)return;const t=s.t,dt=Math.max(0,Math.min(.05,t-last));last=t;const pr=Math.min(1,t/cfg.dur),od=s.ship&&s.ship.od>0,sprint=t>=cfg.p3||s.state==='done'||s.state==='warping';
  const sx=s.ship&&s.W?(s.ship.x/s.W-.5):0;cam.position.set(sx*3,0,0);cam.rotation.set(0,0,-sx*.04);
  const v=(sprint?240:od?150:55)*(s.state==='idle'?.25:1);const arr=sg.attributes.position.array;for(let i=0;i<N;i++){arr[i*3+2]+=v*dt;if(arr[i*3+2]>2){arr[i*3+2]-=400;rs(i)}}
  sg.attributes.position.needsUpdate=true;sm.uniforms.uPx.value=R.getPixelRatio()*(H/800)*(sprint?1.6:1);neb.material.uniforms.uT.value=t;
  /* the planet you leave slides out past the bottom-left; the destination rises from the vanishing point on the right and grows */
  const ea=Math.min(1,t/16);A.g.position.set(-38-ea*30,-30-ea*40,-90+ea*70);A.g.scale.setScalar(30);A.m.rotation.y=t*.05;A.m.material.uniforms.uT.value=t;A.g.visible=ea<1;
  const eb=pr*pr;B.g.position.set(40+eb*30,14+eb*8,-420+eb*230);B.g.scale.setScalar(14+eb*18);B.m.rotation.y=t*.06;B.m.material.uniforms.uT.value=t;
  const ta=sprint?Math.min(1,(t-cfg.p3)/3):0;tunnel.material.uniforms.uA.value=ta*1.3;tunnel.material.uniforms.uT.value=t*(1+ta);B.g.visible=ta<1;
  rift.visible=sprint;rift.material.uniforms.uT.value=t;const rk=(s.state==='done'||s.state==='warping'?1.9:1)*(.94+.05*Math.sin(t*8));rift.scale.setScalar(70*rk*Math.min(1,.4+ta));
  R.render(S,cam)},
  dispose(){if(dead)return;dead=true;removeEventListener('resize',size);S.traverse(o=>{o.geometry&&o.geometry.dispose();o.material&&o.material.dispose()});nebB.rt.dispose();{const c=PLC.get(R)||{};for(const k in c)c[k].rt.dispose();PLC.delete(R)}R.dispose();cv.remove()}};
 return api}

window.TFX={globes,flight,warpBg,LOOK,ok:(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})()};
try{window.dispatchEvent(new Event('tfx-ready'))}catch(e){}
