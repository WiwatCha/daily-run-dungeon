/* 3D HD-2D PLANET EXPLORE trial (TUM 21 Dec 2026, thread "Prototype 3D HD-2D explore on Ignis").
   Built into lib/ex3d.min.js (sh tools/three/build-ex3d.sh), loaded by js/src/39x-explore3d.js only with ?ex3d=1. Exposes window.EX3D.mount(host, opts).
   The gameplay stays in 39x-explore.js (same map pixels, same rules); this file only draws it:
   - ground = the painted Ignis map on a real height field (lava channels low, rock plates raised, ridge behind the fortress),
     lava glows and lights the rock next to it (baked glow map, no per-pixel lights), real sun shadows
   - big things are 3D models made in code: fortress, crystal clusters, rock spires, rift portals, the fortress power crystal, chests
   - No.37 flies as a flat sprite a little above the ground (its art is drawn from above) with its real shadow; foes stand up as 2D billboards (HD-2D)
   - camera looks down at ~50 deg, follows, turns a little with sideways flight, kicks FOV on dash.
   Art rules kept: glows are multi-shade gradients, no radial light rays. */
import {RepeatWrapping,Vector4,WebGLRenderer,Scene,PerspectiveCamera,Mesh,Group,PlaneGeometry,BufferGeometry,Float32BufferAttribute,ConeGeometry,CylinderGeometry,BoxGeometry,
 IcosahedronGeometry,LatheGeometry,TorusGeometry,CircleGeometry,SphereGeometry,MeshLambertMaterial,MeshPhongMaterial,MeshToonMaterial,MeshBasicMaterial,ShaderMaterial,
 TextureLoader,CanvasTexture,DataTexture,RedFormat,UnsignedByteType,LinearFilter,SRGBColorSpace,Color,Vector2,Vector3,Fog,HemisphereLight,DirectionalLight,
 PointLight,AmbientLight,Points,PointsMaterial,AdditiveBlending,DoubleSide,PCFShadowMap,Sprite,SpriteMaterial,WebGLRenderTarget,DepthTexture,OrthographicCamera,HalfFloatType,NormalBlending} from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {windWorld,WIND_LOOK} from './ex3d-wind.js';
import {forgeFx} from './ex3d-forge.js';
import {mkSlash,mkHit} from './ex3d-slash.js';
import {terrainFx} from './ex3d-terrain.js';

const TL=new TextureLoader();const TEX={};
function tex(src,cb){if(TEX[src]){if(cb)TEX[src].ready?cb(TEX[src].t):TEX[src].q.push(cb);return TEX[src].t}
 const e=TEX[src]={q:cb?[cb]:[],ready:0};e.t=TL.load(src,t=>{e.ready=1;e.q.forEach(f=>f(t));e.q=[]},undefined,()=>{e.err=1});e.t.colorSpace=SRGBColorSpace;e.t.anisotropy=4;return e.t}
const rnd=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};

/* ---- lava as living liquid (TUM 22 Dec, techniques from the MIT pixel-summer-harbor water study, kept HD, no pixel look):
   1 colour by distance from the shore + two-phase warped Voronoi glow seams, 2 stepped ripples + glints that fade in steps,
   3 fortress/crystal reflections bent by the waves, 4 cooled crust rings along the shore and around the big props,
   6 two-arm wake behind No.37 (an offscreen WakeField pass in map space, sampled once here). ?lava=1 turns it on. */
const LFX_H=`uniform float uFX,uL6,uWipe;uniform vec4 uLA;uniform vec2 uRes;uniform float uMS;uniform sampler2D uLD,uRefl,uWake;uniform vec4 uPosts[12];
 float lhs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float lvn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(lhs(i),lhs(i+vec2(1,0)),f.x),mix(lhs(i+vec2(0,1)),lhs(i+vec2(1,1)),f.x),f.y);}
 float lbl(float x){float u=1.-min(1.,x*x*.0625);u*=u;u*=u;u*=u;return u*u;}
 float lcau(vec2 m,float t){float u=m.x*.03+.28*sin(.042*m.x+.067*m.y+1.23*t)+.18*sin(.093*m.x-.039*m.y-.89*t);
  float v=m.y*.04+.19*sin(m.x*.071-m.y*.023+.93*t)+.21*sin(.11*m.y+.048*m.x+1.4*t);vec2 c=floor(vec2(u,v));float d1=9.,d2=10.;
  for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=c+vec2(i,j);vec2 o=g+.5+.31*vec2(sin(t*1.35+lhs(g)*6.283),cos(t*1.17+lhs(g+17.)*6.283));
   float d=dot(o-vec2(u,v),o-vec2(u,v));d2=min(d2,max(d,d1));d1=min(d1,d);}
  float r=sqrt(d2)-sqrt(d1);return .48*lbl(10.4*r)+.36*lbl(r*4.65);}
`;
const LFX_B=`if(uFX>.5&&lv>.01&&gl_FragCoord.x>=uWipe*uRes.x){
   vec2 mp=vWp.xz+uWS*.5;float sd=texture2D(uLD,vec2(mu.x,1.-mu.y)).r*72.*uMS;float t=uT;
   float h1=lvn(mp*.018+vec2(.32,-.43)*t),h2=lvn(mp*.045+vec2(-.43,.6)*t),h3=lvn(mp*.11+vec2(.17,-1.12)*t);
   float hw=sin(.047*mp.x+.09*mp.y-1.5*t+3.45*h1)+.52*sin(.15*mp.y-.038*mp.x+1.3*t+3.*h2);float rip=.52*hw+.78*(h2-.5)+.6*(h3-.5);
   vec3 L=diffuseColor.rgb;
   if(uLA.x>.5){float dp=smoothstep(3.,38.,sd);vec3 dc=mix(mix(vec3(.62,.1,.03),vec3(1.,.36,.06),smoothstep(0.,.5,dp)),vec3(1.,.6,.16),smoothstep(.5,1.,dp));
    float ca=mix(lcau(mp,t*.6),lcau(mp*1.27+vec2(37.,11.),t*.6+2.7),.5+.5*sin(t*.35));
    L=mix(L,dc*(.82+.3*(h1-.5)),.42)*(.8+.1*dp)+vec3(1.,.62,.18)*ca*(.1+.32*dp);}
   if(uLA.y>.5){float q=floor(rip*2.5+.5)/2.5;L*=1.+q*.13;
    vec2 gc=floor(mp/24.),go=fract(mp/24.)-.5-(vec2(lhs(gc+3.),lhs(gc+7.))-.5)*.5;float hh=lhs(gc);
    float ph=floor((sin(t*1.3+hh*40.)*.5+.5)*4.)/4.;L+=vec3(1.,.95,.72)*(1.-step(.085,length(go)))*ph*step(.7,hh)*smoothstep(4.,14.,sd);}
   if(uLA.z>.5){vec2 su=gl_FragCoord.xy/uRes+vec2(rip*.007,(h3-.5)*.008);vec4 rf=texture2D(uRefl,su);
    L=mix(L,rf.rgb*1.1+L*.3,rf.a*.6*smoothstep(1.,7.,sd));}
   if(uLA.w>.5){float pd=99.;for(int i=0;i<12;i++){vec4 P=uPosts[i];if(P.z>0.)pd=min(pd,length(mp-P.xy)-P.z);}float rad=min(sd,max(pd,0.));
    float fr=rad-1.6-(1.9+1.65*sin(t*2.83+2.2*h1+mp.x*.016))*smoothstep(.18,.7,h2)*2.-(h3-.5)*3.;float m=smoothstep(30.,0.,rad);
    float cr=lbl(fr/2.4)*(.35+.6*h3)+m*max(0.,sin(rad*.46-2.4*t+2.4*h1))*.22;float lap=mod(rad-4.*t,14.)-7.;cr+=lbl(lap/1.5)*m*.45*smoothstep(.2,.77,h2);
    cr=clamp(cr,0.,1.);L=mix(L,vec3(.12,.035,.03)+vec3(.5,.1,.02)*smoothstep(.6,1.,cr),min(1.,cr*1.1));}
   if(uL6>.5){vec4 wk=texture2D(uWake,vec2(mu.x,1.-mu.y));float a=floor(wk.r*5.+.5)/5.;L+=vec3(1.,.72,.32)*a*.95;L=mix(L,vec3(.3,.08,.04),wk.g*.3);}
   diffuseColor.rgb=mix(diffuseColor.rgb,L,lv);}`;

/* shared lava light + fog-of-war, added to Lambert / Toon materials (onBeforeCompile) */
function lavaPatch(mat,U,kind){mat.onBeforeCompile=sh=>{Object.assign(sh.uniforms,U);
 sh.vertexShader='varying vec3 vWp;\n'+sh.vertexShader.replace('#include <worldpos_vertex>','#include <worldpos_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
 if(!sh.vertexShader.includes('vWp=(modelMatrix'))sh.vertexShader=sh.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n vWp=(modelMatrix*vec4(transformed,1.)).xyz;');
 sh.fragmentShader='varying vec3 vWp;uniform sampler2D uHLG,uFOW;uniform vec2 uWS;uniform float uT,uFowOn;uniform vec3 uSt[3];uniform sampler2D uGl;uniform float uGlOn;uniform vec3 uLavaA,uLavaB;uniform sampler2D uRock,uLavaT;uniform float uDet,uUns;\n'+(kind==='ground'?LFX_H:'')+sh.fragmentShader
  .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  vec2 mu=vec2(vWp.x/uWS.x+.5,vWp.z/uWS.y+.5);vec4 hl=texture2D(uHLG,vec2(mu.x,1.-mu.y));float inMap=step(0.,mu.x)*step(mu.x,1.)*step(0.,mu.y)*step(mu.y,1.);
  float glow=hl.b*inMap;${kind==='ground'?`float lv=smoothstep(.25,.8,hl.g)*inMap;
  if(uDet>.5){/* item 10 (TUM 21 Dec): true top-down detail, Z-Image basalt plates + lava tiled in world space, painting kept only as macro tint */
   vec3 pc=diffuseColor.rgb;vec3 rk=texture2D(uRock,vWp.xz/430.).rgb;vec3 rk2=texture2D(uRock,vWp.xz/1170.+.37).rgb;rk=mix(rk,rk2,.35)*1.8;
   float pl=dot(pc,vec3(.3,.5,.2));vec3 rock=rk*mix(vec3(1.),pc/max(pl,.05),.35)*(.75+.5*smoothstep(.05,.35,pl));
   vec2 fu=vWp.xz/360.+vec2(uT*.018,-uT*.011);vec3 lt=texture2D(uLavaT,fu).rgb;lt=mix(lt,texture2D(uLavaT,vWp.xz/610.-vec2(uT*.01,uT*.016)).rgb,.4);
   float lm=smoothstep(.18,.62,hl.g);float crust=smoothstep(.05,.3,hl.g)*(1.-smoothstep(.3,.62,hl.g));
   vec3 g=mix(rock,lt*1.05,lm*inMap);g=mix(g,vec3(.32,.07,.03),crust*.55*inMap);diffuseColor.rgb=mix(pc,g,inMap);lv=lm*inMap;}
  ${LFX_B}
  diffuseColor.rgb*=mix(1.,hl.a*hl.a,.9*inMap);
  float fl=.82+.18*sin(uT*1.7+vWp.x*.045+vWp.z*.03)*sin(uT*1.1-vWp.z*.05);
  totalEmissiveRadiance+=diffuseColor.rgb*lv*1.35*fl+mix(uLavaB,uLavaA,glow)*glow*glow*(1.-lv)*.32;
  if(inMap<.5){/* cliff face below the map edge: layered basalt, lava light from the sea below */float st=.75+.25*sin(vWp.y*.22+sin(vWp.x*.03+vWp.z*.02)*3.);diffuseColor.rgb=vec3(.2,.11,.11)*st;totalEmissiveRadiance+=mix(uLavaB,uLavaA,.4)*smoothstep(-20.,-120.,vWp.y)*.9;}`
  :kind==='actor'?`{vec3 nn=normalize(normal);float rim=pow(1.-clamp(nn.z,0.,1.),2.);/* sprite lit like a solid: lava light from below + warm rim */
   totalEmissiveRadiance+=diffuseColor.rgb*.16+mix(uLavaB,uLavaA,glow)*(.12+glow*.9)*(clamp(-nn.y,0.,1.)*.8+rim*.55)*diffuseColor.rgb*2.2;}`
  :`totalEmissiveRadiance+=mix(uLavaB,uLavaA,glow)*glow*(.18+.42*clamp(-normalize(normal).y*.5+.5,0.,1.))*${kind==='crystal'?'.55':'.75'};`}`)
  .replace('#include <dithering_fragment>',`#include <dithering_fragment>
  {vec2 fu=vec2(vWp.x/uWS.x+.5,vWp.z/uWS.y+.5);
   ${kind==='crystal'?'':`/* scene lights (TUM 23 Dec): fires, crystals, rifts... baked once into one small map, so any number of them costs one texture read. Warm light flickers, cold light breathes */
   if(uGlOn>.5){vec3 gl=texture2D(uGl,vec2(fu.x,1.-fu.y)).rgb*.8;float wm=clamp((gl.r-gl.b)*2.,0.,1.);gl*=mix(.9+.1*sin(uT*1.3+vWp.x*.01),.88+.12*sin(uT*9.+vWp.x*.02)*sin(uT*5.3+vWp.z*.02),wm);
    gl_FragColor.rgb+=(gl_FragColor.rgb*6.+vec3(.1,.085,.1))*gl${kind==='ground'?'*(1.-lv*.85)':'*.8'};}`}
   float seen=mix(1.,texture2D(uFOW,fu).r,uFowOn*step(0.,fu.y)*step(fu.y,1.)*step(0.,fu.x)*step(fu.x,1.));gl_FragColor.rgb*=mix(uUns,1.,seen);
   ${kind==='ground'?`/* each star held drags its own warm pool of light over the rock (gradient, gold middle to rose edge) */
   {vec3 sl=vec3(0.);for(int i=0;i<3;i++){vec2 sd=(vWp.xz-uSt[i].xy)/108.;float k=uSt[i].z*exp(-dot(sd,sd));sl+=k*mix(vec3(.95,.38,.3),vec3(1.,.8,.45),k);}gl_FragColor.rgb+=(gl_FragColor.rgb*3.4+vec3(.055,.036,.02))*sl*.8*(1.-lv*.8);}`:''}}`)};
 mat.customProgramCacheKey=()=>'lava-'+kind;return mat}

/* flame curtain for the zone walls (gradient fire, no solid lines) */
const FIRE_V=`varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FIRE_F=`varying vec2 vU;uniform float uT,uOpen;
 float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*n(p);p*=2.1;a*=.5;}return s;}
 void main(){vec2 p=vec2(vU.x*28.,vU.y*2.2-uT*1.6);float f=fb(p)+fb(p*1.9+vec2(0.,-uT*.9))*.5;
  float top=1.-vU.y*(1.35+uOpen*3.);float k=clamp(f*1.25*top+(.35-vU.y)*.9,0.,1.);k*=smoothstep(0.,.06,vU.x)*smoothstep(1.,.94,vU.x);
  vec3 c=mix(vec3(.45,.02,.03),vec3(1.,.32,.05),smoothstep(.05,.45,k));c=mix(c,vec3(1.,.78,.25),smoothstep(.45,.8,k));c=mix(c,vec3(1.,.97,.8),smoothstep(.82,1.,k));
  float a=smoothstep(.04,.3,k)*(1.-uOpen);gl_FragColor=vec4(c*a*1.3,a);}`;
/* rift portal swirl */
const SWIRL_F=`varying vec2 vU;uniform float uT,uDim;void main(){vec2 p=vU*2.-1.;float r=length(p),a=atan(p.y,p.x);float s=sin(a*3.+r*9.-uT*3.)*.5+.5;
 float s2=sin(a*5.-r*14.+uT*2.2)*.5+.5;vec3 c=mix(vec3(.15,.25,.9),vec3(.35,.85,1.),s);c=mix(c,vec3(.9,1.,1.),pow(1.-r,3.)*.9+s2*.15);
 float al=smoothstep(1.,.86,r);gl_FragColor=vec4(c*mix(1.,.35,uDim),al);}`;
/* falling lava sheet on the fortress */
const LAVAF_F=`varying vec2 vU;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
 void main(){float k=n(vec2(vU.x*6.,vU.y*5.+uT*2.6))*.6+n(vec2(vU.x*14.,vU.y*11.+uT*3.4))*.4;vec3 c=mix(vec3(.85,.18,.03),vec3(1.,.62,.12),k);c=mix(c,vec3(1.,.92,.6),smoothstep(.72,.95,k));
 float a=smoothstep(0.,.25,vU.x)*smoothstep(1.,.75,vU.x);gl_FragColor=vec4(c*1.2,a);}`;

function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;return t}
const BLOB=()=>canvasTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,0,64,64,64);r.addColorStop(0,'rgba(0,0,0,.62)');r.addColorStop(.45,'rgba(0,0,0,.38)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const EMBER=()=>canvasTex(64,64,(g,w,h)=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,250,220,1)');r.addColorStop(.25,'rgba(255,190,80,.9)');r.addColorStop(.6,'rgba(255,80,20,.35)');r.addColorStop(1,'rgba(255,40,0,0)');g.fillStyle=r;g.fillRect(0,0,w,h)});
const BUBBLE=()=>canvasTex(128,128,(g,w,h)=>{let r=g.createRadialGradient(52,46,4,64,64,60);r.addColorStop(0,'rgba(240,255,255,.95)');r.addColorStop(.35,'rgba(150,230,255,.42)');r.addColorStop(.85,'rgba(70,170,255,.28)');r.addColorStop(1,'rgba(120,210,255,0)');
 g.fillStyle=r;g.beginPath();g.arc(64,64,60,0,7);g.fill();g.strokeStyle='rgba(200,245,255,.75)';g.lineWidth=3;g.beginPath();g.arc(64,64,56,0,7);g.stroke();
 g.font='800 34px Kanit,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#e9fbff';g.shadowColor='#036';g.shadowBlur=4;g.fillText('O₂',64,68)});
/* icon bubble (emoji + ring) like the DOM badges */
function iconTex(txt,bg,fg,ring){return canvasTex(160,160,(g,w,h)=>{const r=g.createRadialGradient(64,58,6,80,80,72);r.addColorStop(0,bg[0]);r.addColorStop(1,bg[1]);
 g.fillStyle=r;g.beginPath();g.arc(80,80,64,0,7);g.fill();g.lineWidth=8;g.strokeStyle=ring||'#120a10';g.stroke();g.font='800 74px Kanit,"Noto Color Emoji",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=fg||'#fff';g.fillText(txt,80,86)})}
function labelTex(txt,bg){const c=document.createElement('canvas'),g=c.getContext('2d');g.font='800 44px Kanit,"Noto Color Emoji",sans-serif';const w=Math.ceil(g.measureText(txt).width)+56;c.width=w;c.height=84;
 g.font='800 44px Kanit,"Noto Color Emoji",sans-serif';const gr=g.createLinearGradient(0,0,0,84);gr.addColorStop(0,bg[0]);gr.addColorStop(1,bg[1]);g.fillStyle=gr;g.strokeStyle='#120a10';g.lineWidth=6;
 const r=20;g.beginPath();g.moveTo(r+3,3);g.arcTo(w-3,3,w-3,81,r);g.arcTo(w-3,81,3,81,r);g.arcTo(3,81,3,3,r);g.arcTo(3,3,w-3,3,r);g.closePath();g.fill();g.stroke();
 g.textAlign='center';g.textBaseline='middle';g.fillStyle=bg[2]||'#fff6e0';g.fillText(txt,w/2,46);const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;t.userData={a:w/84};return t}
/* the fight's gold heavy-slash crescent, flat on the ground in front of the hero */
const GLOWT={};const glowTex=c=>GLOWT[c]||(GLOWT[c]=canvasTex(128,128,(g,w,h)=>{const r=g.createRadialGradient(64,64,0,64,64,64);const k=new Color(c),rgb=`${k.r*255|0},${k.g*255|0},${k.b*255|0}`;
 r.addColorStop(0,`rgba(${rgb},.85)`);r.addColorStop(.3,`rgba(${rgb},.38)`);r.addColorStop(.65,`rgba(${rgb},.1)`);r.addColorStop(1,`rgba(${rgb},0)`);g.fillStyle=r;g.fillRect(0,0,w,h)}));
/* UI badges/labels live on layer 1 and are drawn after the blur/bloom, so they stay crisp */
const ui=o=>{o.layers.set(1);return o};
const glow=(c,s)=>{const m=new Sprite(new SpriteMaterial({map:glowTex(c),transparent:true,depthWrite:false,blending:AdditiveBlending}));m.scale.set(s,s,1);return m};
const CRES=()=>canvasTex(256,256,(g)=>{g.translate(128,150);const arc=(R,W,sp,c,o)=>{g.globalAlpha=o;g.fillStyle=c;g.beginPath();const N=30;for(let i=0;i<=N;i++){const t=-sp/2+sp*i/N,a=-Math.PI/2+t;g.lineTo(Math.cos(a)*R,Math.sin(a)*R)}
 for(let i=N;i>=0;i--){const t=-sp/2+sp*i/N,a=-Math.PI/2+t,k=t/(sp/2),w=W*Math.pow(Math.max(0,1-k*k),.85);g.lineTo(Math.cos(a)*(R-w),Math.sin(a)*(R-w))}g.fill()};
 arc(118,16,1.5,'#c98a00',.45);arc(108,30,2.05,'#ffd23d',1);arc(104,20,1.9,'#fff1b0',.95);arc(100,9,1.7,'#ffffff',1)});


/* item 7 (TUM 21 Dec): sprites get a normal map so the scene light shades them like solid bodies. Foe art has none, so one is built from the
   picture: height = rounded "inflated" silhouette (distance to the edge) + a little picture detail; No.37's top sprites use the real maps in c37_top/n/. */
const NMC={};
function nmFromImg(src){if(NMC[src])return NMC[src];const c=document.createElement('canvas'),t=new CanvasTexture(c);NMC[src]=t;const im=new Image();im.crossOrigin='anonymous';
 im.onload=()=>{const k=Math.min(1,256/Math.max(im.width,im.height)),w=c.width=Math.max(2,Math.round(im.width*k)),h=c.height=Math.max(2,Math.round(im.height*k)),g=c.getContext('2d');g.drawImage(im,0,0,w,h);
  let d;try{d=g.getImageData(0,0,w,h)}catch(e){return}const px=d.data,n=w*h,D=new Float32Array(n),BIG=1e9;
  for(let i=0;i<n;i++)D[i]=px[i*4+3]>40?BIG:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(!D[i])continue;let v=D[i];if(x>0)v=Math.min(v,D[i-1]+1);if(y>0)v=Math.min(v,D[i-w]+1);if(x>0&&y>0)v=Math.min(v,D[i-w-1]+1.414);if(x<w-1&&y>0)v=Math.min(v,D[i-w+1]+1.414);D[i]=x===0||y===0||x===w-1||y===h-1?Math.min(v,1):v}
  for(let y=h-1;y>=0;y--)for(let x=w-1;x>=0;x--){const i=y*w+x;if(!D[i])continue;let v=D[i];if(x<w-1)v=Math.min(v,D[i+1]+1);if(y<h-1)v=Math.min(v,D[i+w]+1);if(x<w-1&&y<h-1)v=Math.min(v,D[i+w+1]+1.414);if(x>0&&y<h-1)v=Math.min(v,D[i+w-1]+1.414);D[i]=v}
  const Rr=Math.max(4,Math.min(w,h)*.16),H=new Float32Array(n);for(let i=0;i<n;i++){const q=Math.min(1,D[i]/Rr);const l=(px[i*4]*.3+px[i*4+1]*.55+px[i*4+2]*.15)/255;H[i]=Math.sqrt(q*(2-q))+l*.12*q}
  const o=g.createImageData(w,h),op=o.data,K=Rr*.55;for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x,hl=H[x>0?i-1:i],hr=H[x<w-1?i+1:i],hu=H[y>0?i-w:i],hd=H[y<h-1?i+w:i];
   let nx=-(hr-hl)*K,ny=(hd-hu)*K,nz=1;const L=Math.hypot(nx,ny,nz);op[i*4]=(nx/L*.5+.5)*255;op[i*4+1]=(ny/L*.5+.5)*255;op[i*4+2]=(nz/L*.5+.5)*255;op[i*4+3]=255}
  g.putImageData(o,0,0);t.needsUpdate=true};im.src=src;return t}
const heroNm=src=>{const m=/c37_top\/(fl\d|sl\d)\.webp/.exec(src||'');if(!m)return null;const t=tex(src.replace(m[1]+'.webp','n/'+m[1]+'.webp'));t.colorSpace='';return t};

/* O₂ bubble = a real glass ball: see-through middle, bright cyan rim (fresnel), a hard white highlight and a soft inner glow; the "O₂" mark floats inside */
const BUB_V='varying vec3 vN;varying vec3 vV;void main(){vec4 w=modelMatrix*vec4(position,1.);vN=normalize(mat3(modelMatrix)*normal);vV=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}';
const BUB_F='varying vec3 vN;varying vec3 vV;uniform float uA;void main(){vec3 N=normalize(vN),V=normalize(vV);float f=pow(1.-max(dot(N,V),0.),2.2);vec3 L=normalize(vec3(-.45,.8,.4));float sp=pow(max(dot(reflect(-L,N),V),0.),60.);float sp2=pow(max(dot(reflect(-normalize(vec3(.5,-.3,.6)),N),V),0.),12.)*.25;'+
 'vec3 c=mix(vec3(.35,.75,1.)*.35,vec3(.75,.97,1.),f)+vec3(1.)*sp*1.4+vec3(1.,.6,.3)*sp2;float a=(.1+f*.8+sp+sp2)*uA;gl_FragColor=vec4(c,clamp(a,0.,1.));}';
const O2T=()=>canvasTex(128,128,(g,w,h)=>{g.font='800 60px Kanit,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='rgba(233,251,255,.95)';g.shadowColor='rgba(0,60,120,.9)';g.shadowBlur=6;g.fillText('O₂',64,68)});
export function mount(host,O){
 /* TH = the look of a planet that is not Ignis (Zephyra: ex3d-wind.js); WW = its world (islands, clouds, tower) */const TH=O.th==='wind'?WIND_LOOK:null;let WW=null;
 const phone=!!O.phone,low=!!O.low,WS=[O.w,O.h],MS=O.ms||1/* map scale (22 Dec: Ignis 2x per side) */,HM=O.hmax||150*(MS>1?1.35:1)/* taller relief so a stretched map is not flatter */;
 const R=new WebGLRenderer({antialias:!phone&&!low,powerPreference:'high-performance',alpha:false});
 R.setPixelRatio(Math.min(devicePixelRatio||1,low?1:phone?1.5:1.75));R.shadowMap.enabled=true;R.shadowMap.type=PCFShadowMap;
 R.domElement.className='ex3-cv';host.appendChild(R.domElement);
 const S=new Scene();const BG=new Color(TH?TH.bg:'#2a0c12');S.background=BG;S.fog=new Fog(TH?TH.fog:'#3a1216',900,2600);
 const FOV=phone?34:28;/* round 2 (TUM 21 Dec "too close"): farther camera + longer lens = diorama look, less stretch at the edges */
 const cam=new PerspectiveCamera(FOV,1,40,9000);
 const M=O.models||{};const U={uHLG:{value:null},uFOW:{value:null},uWS:{value:new Vector2(WS[0],WS[1])},uT:{value:0},uFowOn:{value:0},uLavaA:{value:new Color(TH?TH.la:'#ffb040')},uLavaB:{value:new Color(TH?TH.lb:'#ff3a10')},uUns:{value:TH?TH.unseen:.16},uRock:{value:null},uLavaT:{value:null},uDet:{value:0},uGl:{value:null},uGlOn:{value:0},uSt:{value:[0,1,2].map(()=>new Vector3())},
  uFX:{value:0},uL6:{value:1},uWipe:{value:0},uLA:{value:new Vector4(1,1,1,1)},uRes:{value:new Vector2(1,1)},uMS:{value:MS},uLD:{value:null},uRefl:{value:null},uWake:{value:null},uPosts:{value:Array.from({length:12},()=>new Vector4(0,0,0,0))}};
 const LF={on:!!O.lavaFx&&!!O.lavaDist,LY:10,pts:[],acc:0,lx:null,ly:null,keys:null};
 if(O.rock&&O.lava){let n=0;const rep=t=>{t.wrapS=t.wrapT=RepeatWrapping;t.needsUpdate=true;if(++n===2)U.uDet.value=1};U.uRock.value=tex(O.rock,rep);U.uLavaT.value=tex(O.lava,rep)}
 /* fog-of-war texture */
 let fow=null;const setFog=(fw,fh,str)=>{if(!fow||fow.image.width!==fw){fow=new DataTexture(new Uint8Array(fw*fh),fw,fh,RedFormat,UnsignedByteType);fow.unpackAlignment=1;fow.magFilter=LinearFilter;fow.minFilter=LinearFilter;U.uFOW.value=fow;U.uFowOn.value=1}
  const d=fow.image.data;for(let i=0;i<fw*fh;i++)d[i]=str.charCodeAt(i)===49?255:0;fow.needsUpdate=true};
 U.uFOW.value=new DataTexture(new Uint8Array([255]),1,1,RedFormat,UnsignedByteType);U.uFOW.value.needsUpdate=true;
 /* lights: dim rose sky, cool moon key light with shadows, lava glow comes from the baked map */
 const hemi=new HemisphereLight(TH?TH.sky:'#b07a96',TH?TH.gnd:'#2a0808',low?2.2:TH?TH.hemi:1.25),hemi0=hemi.intensity;S.add(hemi);if(TH){U.uHLG.value=new DataTexture(new Uint8Array([0,0,0,255]),1,1);U.uHLG.value.needsUpdate=true}
 const sun=new DirectionalLight(TH?TH.sun:'#ffd2c0',low?1.2:TH?TH.sunI:2.5);sun.castShadow=!low;sun.shadow.mapSize.set(phone?1024:2048,phone?1024:2048);
 const sc=sun.shadow.camera;sc.left=-1000;sc.right=1000;sc.top=1000;sc.bottom=-1000;sc.near=10;sc.far=3600;sun.shadow.bias=-.0008;sun.shadow.normalBias=1.5;S.add(sun);S.add(sun.target);
 const heroLight=new PointLight('#7fe6ff',0,95,1);S.add(heroLight);
 /* sword glow lights No.37 and anything near him like the fight's sword light; the jets light the ground under him */
 const jetLight=new PointLight('#4fb8ff',0,230,1);S.add(jetLight);const swV=new Vector3(),LI=+(new URLSearchParams(location.search).get('ex3li')||1)/* ?ex3li= light strength test */;
 /* ---- ground ---- */
 let hlgData=null,hw=0,hh=0;const hAt=(mx,my)=>{if(WW)return WW.hAt(mx,my);if(!hlgData)return 0;const fx=Math.max(0,Math.min(hw-1.001,mx/WS[0]*hw-.5)),fy=Math.max(0,Math.min(hh-1.001,my/WS[1]*hh-.5)),x0=fx|0,y0=fy|0,ax=fx-x0,ay=fy-y0;
  const v=(x,y)=>hlgData[(y*hw+x)*4]/255;return((v(x0,y0)*(1-ax)+v(x0+1,y0)*ax)*(1-ay)+(v(x0,y0+1)*(1-ax)+v(x0+1,y0+1)*ax)*ay)*HM};
 const glowAt=(mx,my)=>{if(!hlgData)return 0;const i=((Math.max(0,Math.min(hh-1,my/WS[1]*hh|0)))*hw+Math.max(0,Math.min(hw-1,mx/WS[0]*hw|0)))*4;return hlgData[i+2]/255};
 const lavaAt=(mx,my)=>{if(!hlgData)return 0;const i=((Math.max(0,Math.min(hh-1,my/WS[1]*hh|0)))*hw+Math.max(0,Math.min(hw-1,mx/WS[0]*hw|0)))*4;return hlgData[i+1]/255};
 const wx=mx=>mx-WS[0]/2,wz=my=>my-WS[1]/2;
 const gMat=lavaPatch(new MeshLambertMaterial({color:'#ffffff'}),U,'ground');
 const segX=TH?2:Math.round((low?110:phone?160:216)*(MS>1?(phone||low?1.25:1.5):1)),segY=Math.round(segX*WS[1]/WS[0]);
 const PAD=140;/* item 9 (TUM 21 Dec): the map ends in cliffs that drop into a lava sea */
 const gGeo=new PlaneGeometry(WS[0]+PAD*2,WS[1]+PAD*2,segX+Math.round(segX*PAD*2/WS[0]),segY+Math.round(segY*PAD*2/WS[1]));gGeo.rotateX(-Math.PI/2);
 {const uv=gGeo.attributes.uv,p=gGeo.attributes.position;for(let i=0;i<uv.count;i++){uv.setXY(i,(p.getX(i)+WS[0]/2)/WS[0],1-(p.getZ(i)+WS[1]/2)/WS[1])}}
 const ground=new Mesh(gGeo,gMat);ground.receiveShadow=true;if(!TH)S.add(ground);
 /* dark basalt plain around the map so the camera never sees the void */
 const seaT=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#3a0a06';g.fillRect(0,0,w,h);const r=rnd(9);for(let i=0;i<90;i++){const x=r()*w,y=r()*h,rr=10+r()*40,gr=g.createRadialGradient(x,y,0,x,y,rr);gr.addColorStop(0,'rgba(255,190,70,.9)');gr.addColorStop(.4,'rgba(255,90,20,.55)');gr.addColorStop(1,'rgba(120,10,0,0)');g.fillStyle=gr;g.fillRect(x-rr,y-rr,rr*2,rr*2)}
  g.strokeStyle='rgba(20,4,4,.85)';g.lineWidth=5;for(let i=0;i<40;i++){g.beginPath();let x=r()*w,y=r()*h;g.moveTo(x,y);for(let k=0;k<4;k++){x+=(r()-.5)*70;y+=(r()-.5)*70;g.lineTo(x,y)}g.stroke()}});
 seaT.wrapS=seaT.wrapT=1000;seaT.repeat.set(26,26);/* RepeatWrapping */
 const skirt=new Mesh(new PlaneGeometry(9000,9000),new MeshLambertMaterial({color:'#000000',emissive:'#ffffff',emissiveMap:seaT}));skirt.rotation.x=-Math.PI/2;skirt.position.y=-125;if(!TH)S.add(skirt);
 let ready=0;
 const im=new Image();im.crossOrigin='anonymous';im.onerror=()=>O.onFail&&O.onFail('hlg');im.onload=()=>{try{const c=document.createElement('canvas');hw=c.width=im.width;hh=c.height=im.height;const g=c.getContext('2d');g.drawImage(im,0,0);hlgData=g.getImageData(0,0,hw,hh).data;
  const t=new CanvasTexture(c);t.flipY=true;t.premultiplyAlpha=false;U.uHLG.value=t;
  const p=gGeo.attributes.position,cr=rnd(31);for(let i=0;i<p.count;i++){const mx=p.getX(i)+WS[0]/2,my=p.getZ(i)+WS[1]/2,dx=Math.max(0,-mx,mx-WS[0]),dy=Math.max(0,-my,my-WS[1]),d=Math.hypot(dx,dy);
   const h0=hAt(Math.max(0,Math.min(WS[0],mx)),Math.max(0,Math.min(WS[1],my)));p.setY(i,d<=0?h0:h0+(-130-h0)*Math.min(1,Math.pow(d/70,.6))+(d>0&&d<120?(cr()-.5)*26:0))}p.needsUpdate=true;gGeo.computeVertexNormals();
  {let n=0,sum=0;for(let i=0;i<hlgData.length;i+=4)if(hlgData[i+1]>150){sum+=hlgData[i];n++}LF.LY=n?sum/n/255*HM:10}
  props();mkSmoke();lfxSetup();}catch(e){console.warn('ex3d ground',e);return O.onFail&&O.onFail('hlg')}ready++};if(!TH)im.src=O.hlg;
 if(!TH)gMat.map=tex(O.ground,()=>{ready++;gMat.needsUpdate=true});
 /* ---- props ---- */
 const toon=(c,em,kind)=>lavaPatch(new MeshToonMaterial({color:c,emissive:em||'#000000',flatShading:true}),U,kind||'rock');
 const RC=TH?TH.rock:['#4a2a2c','#5a3430','#2c2230','#5a2a2a'],rockM=toon(RC[0]),rockM2=toon(RC[1]),metalM=toon(RC[2]),trimM=toon(RC[3]),winM=new MeshBasicMaterial({color:'#ff4a2a'});
 const crysM={p:toon('#9a62ff','#3a1080','crystal'),o:toon('#ff9a3a','#7a2a00','crystal'),c:TH?toon(...TH.crysC,'crystal'):toon('#d690ff','#7a2ad0','crystal')};
 /* TUM 22 Dec "แสงเงาเหมือนฉากต่อสู้": Phong = the normal map also gets a small shine (like lit.js), not only matte shading */
 const actorMat=(at)=>lavaPatch(new MeshPhongMaterial({transparent:false,alphaTest:at||.3,side:DoubleSide,normalScale:new Vector2(1.15,1.15),specular:new Color('#3a4658'),shininess:38}),U,'actor');
 const props3=new Group(),PR={};/* prop index -> its model, for ex3d-terrain.js */S.add(props3);const anim=[];if(TH)WW=windWorld({S,U,O,WS,low,phone,rnd,tex,lavaPatch,canvasTex,glow,props3});
 function shard(r,h,m){const g=new LatheGeometry([new Vector2(0,0),new Vector2(r,h*.06),new Vector2(r*.92,h*.72),new Vector2(0,h)],6);const s=new Mesh(g,m);s.castShadow=true;return s}
 function crystal(mx,my,sz,col,seed){const r=rnd(seed),G=new Group(),n=3+(r()*4|0);for(let i=0;i<n;i++){const h=sz*(i?(.45+r()*.45):1),s=shard(h*.16,h,crysM[col]);
  s.position.set((r()-.5)*sz*.5,-4,(r()-.5)*sz*.3);s.rotation.set((r()-.5)*.7,r()*6,(r()-.5)*.7);G.add(s)}G.position.set(wx(mx),hAt(mx,my),wz(my));props3.add(G);
  const cm=M['crystal_'+col];if(cm)glb(cm,sc=>{G.clear();const c=sc.clone(),k=sz/100;c.scale.set(k*(.9+r()*.2),k,k*(.9+r()*.2));c.rotation.y=r()*6.28;c.position.y=-k*4;G.add(c)});return G}
 function spire(mx,my,sz,seed){const r=rnd(seed),g=new ConeGeometry(sz*.22,sz,7,3);const p=g.attributes.position;for(let i=0;i<p.count;i++){if(p.getY(i)<sz*.49){p.setX(i,p.getX(i)*(.8+r()*.5));p.setZ(i,p.getZ(i)*(.8+r()*.5))}}g.computeVertexNormals();
  const m=new Mesh(g,r()<.5?rockM:rockM2);m.castShadow=m.receiveShadow=true;const out=mx<0||mx>WS[0]||my<0||my>WS[1];m.position.set(wx(mx),(out?-125:hAt(mx,my))+sz*.42,wz(my));m.rotation.set((r()-.5)*.35,r()*6,(r()-.5)*.35);props3.add(m);
  if(M.spire){const k=sz/100,sx=.9+r()*.3,rz=(r()-.5)*.25;swapIn(props3,m,M.spire,c=>{c.scale.set(k*sx,k,k*sx);c.rotation.set(0,m.rotation.y,rz);c.position.set(m.position.x,(out?-125:hAt(mx,my))-k*3,m.position.z)})}return m}
 /* item 8 (TUM 21 Dec): Blender-made models (.glb, baked colour+AO and lava glow), the code-built shape shows until the file loads */
 const GLL=new GLTFLoader(),GLB={};const glb=(src,cb)=>{let e=GLB[src];if(!e){e=GLB[src]={q:[],sc:null};GLL.load(src,g=>{g.scene.traverse(o=>{if(o.isMesh){const m=o.material;m.metalness=0;m.roughness=.92;m.emissiveIntensity=TH?0:.6;if(TH)m.color.setRGB(2.5,2.55,2.3);/* the Ignis rocks are baked dark: lift them to Zephyra's grey */m.side=0;o.material=lavaPatch(m,U,'rock');o.castShadow=o.receiveShadow=true}});e.sc=g.scene;e.q.forEach(f=>f(g.scene));e.q=[]},undefined,er=>{e.err=1;console.warn('ex3d glb',src,er)})}
  e.sc?cb(e.sc):e.q.push(cb)};
 const swapIn=(host,old,src,fit)=>glb(src,sc=>{const c=sc.clone();fit(c);if(old){host.remove(old);if(old.userData.pi!=null){c.userData.pi=old.userData.pi;PR[c.userData.pi]=c}}host.add(c)});
 function boulder(mx,my,sz,seed){const r=rnd(seed),g=new IcosahedronGeometry(sz/2,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const k=.75+r()*.45;p.setXYZ(i,p.getX(i)*k,p.getY(i)*k*.7,p.getZ(i)*k)}g.computeVertexNormals();
  const m=new Mesh(g,rockM);m.castShadow=m.receiveShadow=true;m.position.set(wx(mx),hAt(mx,my)+sz*.12,wz(my));props3.add(m);
  /* TUM 22 Dec: Poly Haven rocks a-d (CC0, colour matched) mixed so they read as one natural family; falls back to the Blender rock */
   const RK=['rock_a','rock_b','rock_c','rock_d'].filter(k=>M[k]),rk=RK.length?M[RK[Math.floor(r()*RK.length*.999)]]:M.rock;
   if(rk)swapIn(props3,m,rk,c=>{const k=sz/100;c.scale.set(k*(.9+r()*.25),k*(.8+r()*.3),k*(.9+r()*.25));c.rotation.y=r()*6.28;c.position.set(wx(mx),hAt(mx,my)-sz*.08,wz(my))});return m}
 /* the fortress, built from blocks: keep, four spiked towers, battlements, glowing red windows, two lava falls */
 function fortress(mx,my){const G=new Group(),y0=hAt(mx,my);const box=(w,h,d,x,y,z,m)=>{const b=new Mesh(new BoxGeometry(w,h,d),m||metalM);b.position.set(x,y+h/2,z);b.castShadow=b.receiveShadow=true;G.add(b);return b};
  box(300,70,150,0,0,0,trimM);box(240,170,120,0,60,-10);box(150,90,90,0,220,-20);
  for(let i=-5;i<=5;i++)box(16,20,16,i*22,230,-10,trimM);
  for(const [x,z,h] of [[-160,30,260],[160,30,260],[-110,-70,330],[110,-70,330]]){const t=new Mesh(new CylinderGeometry(30,38,h,8),metalM);t.position.set(x,h/2,z);t.castShadow=true;G.add(t);
   const c=new Mesh(new ConeGeometry(40,90,8),trimM);c.position.set(x,h+40,z);c.castShadow=true;G.add(c);
   for(const s of [-1,1]){const sp=new Mesh(new ConeGeometry(9,70,5),trimM);sp.position.set(x+s*36,h-20,z);sp.rotation.z=-s*.9;G.add(sp)}
   const w=new Mesh(new BoxGeometry(10,36,4),winM);w.position.set(x,h*.7,z+33);G.add(w)}
  for(const x of [-60,-20,20,60]){const w=new Mesh(new BoxGeometry(14,48,4),winM);w.position.set(x,130,51);G.add(w)}
  const door=new Mesh(new BoxGeometry(70,90,6),new MeshBasicMaterial({color:'#200608'}));door.position.set(0,45,76);G.add(door);
  const dg=new Mesh(new BoxGeometry(80,98,4),winM);dg.position.set(0,49,74);G.add(dg);
  for(const x of [-90,90]){const lf=new Mesh(new PlaneGeometry(34,120),new ShaderMaterial({uniforms:{uT:U.uT},vertexShader:FIRE_V,fragmentShader:LAVAF_F,transparent:true,depthWrite:false}));lf.position.set(x,60,78);G.add(lf)}
  const gl=glow('#ff4a20',300);gl.position.set(0,70,90);G.add(gl);
  G.position.set(wx(mx),y0-6,wz(my));props3.add(G);
  if(M.fortress)glb(M.fortress,sc=>{const keep=new Set([gl]);G.children.slice().forEach(o=>{if(!keep.has(o))G.remove(o)});const c=sc.clone();c.position.set(0,0,0);G.add(c)});return G}
 function portal(mx,my){const G=new Group(),y0=hAt(mx,my);const ring=new Mesh(new TorusGeometry(70,16,6,14,Math.PI*1.15),rockM2);ring.rotation.z=-Math.PI*.075;ring.position.y=62;ring.castShadow=true;G.add(ring);
  for(const s of [-1,1]){const st=new Mesh(new CylinderGeometry(16,22,70,6),rockM2);st.position.set(s*70,30,0);st.castShadow=true;G.add(st)}
  const disc=new Mesh(new CircleGeometry(62,40),new ShaderMaterial({uniforms:{uT:U.uT,uDim:{value:0}},vertexShader:FIRE_V,fragmentShader:SWIRL_F,transparent:true,depthWrite:false}));disc.position.y=66;G.add(disc);
  const pl=glow('#5ad8ff',260);pl.position.set(0,66,10);G.add(pl);
  G.position.set(wx(mx),y0,wz(my));G.userData={disc,pl};props3.add(G);return G}
 function coreCrystal(mx,my){const G=new Group(),y0=hAt(mx,my);const m=crysM.c;const big=shard(26,170,m);G.add(big);
  for(let i=0;i<5;i++){const a=i/5*6.28,s=shard(10,60+i*10,m);s.position.set(Math.cos(a)*30,-4,Math.sin(a)*30);s.rotation.set(Math.sin(a)*.5,0,-Math.cos(a)*.5);G.add(s)}
  const pl=glow(TH?TH.la:'#d68bff',300);pl.position.y=90;G.add(pl);G.position.set(wx(mx),y0,wz(my));G.userData={pl};props3.add(G);return G}
 function chest(mx,my){const G=new Group(),y0=hAt(mx,my);const b=new Mesh(new BoxGeometry(56,32,38),toon('#7a4a1e'));b.position.y=16;b.castShadow=true;G.add(b);
  const l=new Mesh(new CylinderGeometry(19,19,56,8,1,false,0,Math.PI),toon('#9a5a22'));l.rotation.z=Math.PI/2;l.position.y=32;l.castShadow=true;G.add(l);
  const t=new Mesh(new BoxGeometry(60,6,40),toon('#ffc840','#5a3a00'));t.position.y=20;G.add(t);for(const x of [-26,26]){const b=new Mesh(new BoxGeometry(5,36,40),toon('#ffd466','#5a3a00'));b.position.set(x,18,0);G.add(b);const l2=new Mesh(new CylinderGeometry(19.5,19.5,5,8,1,false,0,Math.PI),toon('#ffd466','#5a3a00'));l2.rotation.z=Math.PI/2;l2.position.set(x,32,0);G.add(l2)}
  const lk=new Mesh(new BoxGeometry(10,12,4),toon('#fff0a0','#8a6a00'));lk.position.set(0,26,20);G.add(lk);const sp=glow('#ffd466',90);sp.position.y=40;G.add(sp);G.position.set(wx(mx),y0,wz(my));props3.add(G);return G}
 /* crew cell (TUM 21 Dec: no flat card picture): stone base, iron bars, roof, a gold glow inside; door swings open once rescued */
 function cage(mx,my){const G=new Group(),y0=hAt(mx,my);const base=new Mesh(new CylinderGeometry(62,70,16,8),rockM2);base.position.y=8;base.castShadow=base.receiveShadow=true;G.add(base);
  const roof=new Mesh(new ConeGeometry(70,40,8),trimM);roof.position.y=136;roof.castShadow=true;G.add(roof);const ring=new Mesh(new TorusGeometry(58,5,5,16),metalM);ring.rotation.x=Math.PI/2;ring.position.y=114;G.add(ring);
  for(let i=0;i<12;i++){if(i===0||i===11)continue;const a=i/12*6.28+Math.PI/2+.26,b=new Mesh(new CylinderGeometry(3.5,3.5,100,5),metalM);b.position.set(Math.cos(a)*58,64,Math.sin(a)*58);b.castShadow=true;G.add(b)}
  const door=new Group();door.position.set(Math.cos(Math.PI/2-.26)*58,0,Math.sin(Math.PI/2-.26)*58);for(let k=0;k<3;k++){const b=new Mesh(new CylinderGeometry(3.5,3.5,100,5),metalM);b.position.set(-k*15,64,k*4);door.add(b)}G.add(door);
  const gl=glow('#ffd466',170);gl.position.y=60;G.add(gl);G.position.set(wx(mx),y0,wz(my));G.userData={door};props3.add(G);return G}
 /* crashed escape pod (TUM 24 Dec 2026: the crew spot called "ยานชูชีพตก" must look like a shipwreck, not a cage): nose dug into the ground at the end of a burnt furrow,
    hull broken in two with ribs and cables showing, one wing torn off, smoke, sparks and a blinking beacon; the hatch opens once rescued */
 let skinT=null,wsmkT=null;const wreckSkin=()=>skinT||(skinT=canvasTex(512,512,(g,w,h)=>{const r=rnd(37);g.fillStyle='#b9c4d2';g.fillRect(0,0,w,h);
  for(let y=0;y<8;y++)for(let x=0;x<8;x++){const k=.8+r()*.32;g.fillStyle=`rgb(${176*k|0},${188*k|0},${204*k|0})`;g.fillRect(x*64,y*64,64,64)}
  g.fillStyle='#ff7a1e';g.fillRect(0,196,w,46);g.fillRect(0,408,w,26);g.fillStyle='#fff3da';g.fillRect(0,246,w,7);
  g.strokeStyle='#39424f';g.lineWidth=4;for(let i=0;i<=8;i++){g.beginPath();g.moveTo(0,i*64);g.lineTo(w,i*64);g.moveTo(i*64,0);g.lineTo(i*64,h);g.stroke()}
  g.fillStyle='#4a5463';for(let y=0;y<8;y++)for(let x=0;x<8;x++)for(const q of [10,54]){g.fillRect(x*64+q-2,y*64+8,5,5);g.fillRect(x*64+q-2,y*64+52,5,5)}
  /* missing plates, long scratches, burnt nose (top of the picture = nose) */
  for(let i=0;i<16;i++){const x=r()*w,y=90+r()*380,c=9+r()*13;g.fillStyle='#1a1418';g.beginPath();for(let k=0;k<8;k++){const t=k/8*6.28,q=c*(.55+r()*.6);g.lineTo(x+Math.cos(t)*q,y+Math.sin(t)*q)}g.closePath();g.fill();g.strokeStyle='#dfe6ef';g.lineWidth=1.5;g.stroke()}
  g.lineWidth=3;for(let i=0;i<46;i++){const x=r()*w,y=r()*h;g.strokeStyle=r()<.5?'rgba(24,16,18,.55)':'rgba(245,250,255,.6)';g.beginPath();g.moveTo(x,y);g.lineTo(x+(r()-.5)*26,y+40+r()*90);g.stroke()}
  const b=g.createLinearGradient(0,0,0,230);b.addColorStop(0,'rgba(20,12,12,.96)');b.addColorStop(.5,'rgba(34,18,14,.75)');b.addColorStop(1,'rgba(40,20,14,0)');g.fillStyle=b;g.fillRect(0,0,w,230);
  for(let i=0;i<14;i++){const x=r()*w,l=130+r()*190,q=g.createLinearGradient(0,0,0,l);q.addColorStop(0,'rgba(16,10,10,.9)');q.addColorStop(1,'rgba(16,10,10,0)');g.fillStyle=q;g.fillRect(x,0,14+r()*26,l)}}));
 const furrowT=()=>canvasTex(256,128,(g,w,h)=>{const r=rnd(5);for(let i=0;i<60;i++){const x=20+r()*216,y=64+(r()-.5)*54*(.45+x/256*.6),c=14+r()*22,q=g.createRadialGradient(x,y,0,x,y,c);q.addColorStop(0,'rgba(14,7,8,.5)');q.addColorStop(1,'rgba(14,7,8,0)');g.fillStyle=q;g.fillRect(x-c,y-c,c*2,c*2)}});
 const smkT=()=>wsmkT||(wsmkT=canvasTex(128,128,(g,w,h)=>{const r=rnd(9);for(let i=0;i<16;i++){const x=64+(r()-.5)*56,y=64+(r()-.5)*56,c=18+r()*20,q=g.createRadialGradient(x,y,0,x,y,c);q.addColorStop(0,'rgba(255,255,255,.34)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,w,h)}}));
 function wreck(mx,my){const G=new Group(),y0=Math.max(hAt(mx,my),hAt(mx+70,my),hAt(mx-70,my),hAt(mx,my+50)),r=rnd(Math.round(mx*3+my)),skin=lavaPatch(new MeshToonMaterial({map:wreckSkin(),side:DoubleSide,color:TH?'#d5dae2':'#7f8896'}),U,'rock'),dark=toon('#241d26'),steel=toon(TH?'#77828f':'#434b57'),pale=toon(TH?'#aab6c4':'#626d7b'),org=toon(TH?'#e8701c':'#a34410'),ember=new MeshBasicMaterial({color:'#ff7a2a'});
  const mk=(geo,mat,par,x,y,z,rx,ry,rz)=>{const m=new Mesh(geo,mat);m.position.set(x||0,y||0,z||0);m.rotation.set(rx||0,ry||0,rz||0);m.castShadow=m.receiveShadow=true;par.add(m);return m};
  /* a tube along +X (nose); v runs from the nose (1) to the tail (0) */
  const tube=(pts,v0,v1)=>{const g=new LatheGeometry(pts.map(p=>new Vector2(p[1],p[0])),16),u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setY(i,v0+(v1-v0)*u.getY(i));g.rotateZ(-Math.PI/2);return g};
  const plate=(q,t)=>{/* flat wing: 4 corners in XZ, thickness t */const P=[],I=[];for(const y of [t/2,-t/2])for(const [x,z] of q)P.push(x,y,z);I.push(0,2,1,0,3,2,4,5,6,4,6,7);for(let i=0;i<4;i++){const j=(i+1)%4;I.push(i,j,4+j,i,4+j,4+i)}const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(P,3));g.setIndex(I);const n=g.toNonIndexed();n.computeVertexNormals();return n};
  /* front half: nose down in the ground */
  const F=new Group();F.position.set(26,30,6);F.rotation.set(.22,0,-.3);G.add(F);
  const fg=tube([[-46,35],[-38,38],[0,40],[34,36],[62,27],[84,13],[92,0]],.42,1),fp=fg.attributes.position;for(let i=0;i<fp.count;i++)if(fp.getX(i)<-45)fp.setX(i,fp.getX(i)+(Math.sin(i*2.3)+Math.sin(i*5.1))*8);fg.computeVertexNormals();mk(fg,skin,F);
  mk(new CylinderGeometry(33,33,4,14),dark,F,-30,0,0,0,0,Math.PI/2);
  const can=mk(new SphereGeometry(23,12,7,0,6.29,0,1.57),toon('#4fd8ff','#0d5f86'),F,36,24,0,0,0,-.28);can.scale.set(1.35,.72,.85);const cr=mk(new TorusGeometry(23,3,5,18),steel,F,36,24,0,Math.PI/2,.28,0);cr.scale.set(1.35,.85,1);for(const a of [-.5,.35])mk(new BoxGeometry(3,3,40),steel,F,36+a*26,38-Math.abs(a)*7,0,0,a*.5,0);
  mk(plate([[34,0],[-26,0],[-52,86],[-26,90]],6),pale,F,0,-4,30,.14,0,0);mk(plate([[-12,0],[-26,0],[-52,86],[-38,88]],7.5),org,F,0,-4,30,.14,0,0);
  mk(plate([[30,0],[-24,0],[-30,-26],[8,-20]],6),pale,F,0,2,-32,-.2,0,0);
  /* hatch on the side that faces the camera: warm light inside = somebody is in there */
  const hx=-8;mk(new CylinderGeometry(17,17,5,8),steel,F,hx,13,36,1.2,0,0);mk(new CylinderGeometry(13,13,6,8),new MeshBasicMaterial({color:'#ffd98a'}),F,hx,13.5,36.8,1.2,0,0);
  const door=new Group();door.position.set(hx-16,13,38);door.rotation.x=1.2;F.add(door);mk(new CylinderGeometry(14.5,14.5,4,8),org,door,16,3,0);mk(new BoxGeometry(20,3,4),steel,door,16,6,0);
  /* tail half: snapped off, tipped up */
  const B=new Group();B.position.set(-62,36,-10);B.rotation.set(-.35,.42,.3);G.add(B);
  const bg=tube([[-52,26],[-46,31],[-20,36],[16,38],[26,37]],0,.4),bp=bg.attributes.position;for(let i=0;i<bp.count;i++)if(bp.getX(i)>25)bp.setX(i,bp.getX(i)+(Math.sin(i*1.7)+Math.sin(i*4.3))*8);bg.computeVertexNormals();mk(bg,skin,B);
  mk(new CylinderGeometry(33,33,4,14),dark,B,8,0,0,0,0,Math.PI/2);mk(new CylinderGeometry(19,28,24,14,1,true),lavaPatch(new MeshToonMaterial({color:TH?'#4c5562':'#333a45',side:DoubleSide}),U,'rock'),B,-60,0,0,0,0,-Math.PI/2);mk(new CylinderGeometry(19,19,3,14),dark,B,-52,0,0,0,0,Math.PI/2);
  for(const [z,t] of [[0,0],[1,1.9],[-1,-1.9]]){const f=new Group();f.rotation.x=t;B.add(f);const w=plate([[-6,0],[-50,0],[-66,46],[-44,48]],5);w.rotateX(-Math.PI/2);mk(w,z?pale:org,f,0,30,0)}
  /* ribs and cables in the gap */
  for(let i=0;i<3;i++){mk(new TorusGeometry(34-i,2.6,5,14,4.4+i*.4),steel,G,-14-i*9,33+i*1.5,0,0,Math.PI/2-.14*i,.9+i*.5)}
  for(let i=0;i<6;i++){const c=mk(new CylinderGeometry(1.6,1.6,34+r()*16,5),i%3?dark:org,G,-24,24+r()*30,(r()-.5)*44,r()*.8-.4,0,1.2+r()*.7)}
  for(let i=0;i<3;i++)mk(new BoxGeometry(5,4,4),ember,G,-28+i*8,26+i*5,14-i*9);
  /* torn wing and scraps along the furrow, earth pushed up at the nose */
  mk(plate([[0,0],[-52,6],[-40,64],[-14,70]],6),pale,G,-96,9,38,.1,.7,.16);mk(plate([[-34,3],[-52,6],[-40,64],[-28,67]],7.5),org,G,-96,9,38,.1,.7,.16);
  for(let i=0;i<9;i++)mk(new BoxGeometry(8+r()*14,3,6+r()*10),i%3?steel:i%2?org:pale,G,-150+r()*150,4+r()*3,(r()<.5?-1:1)*(44+r()*34),r()-.5,r()*6,r()-.5);
  for(let i=0;i<11;i++){const t=-1.5+i/10*3,c=mk(new IcosahedronGeometry(12+r()*11,0),i%2?rockM:rockM2,G,96+Math.cos(t)*20,3,6+Math.sin(t)*44,r()*3,r()*3,0);c.scale.y=.7}
  const fu=new Mesh(new PlaneGeometry(330,150),new MeshBasicMaterial({map:furrowT(),transparent:true,depthWrite:false}));fu.rotation.x=-Math.PI/2;fu.position.set(-44,2.5,6);fu.renderOrder=1;G.add(fu);
  const gl=glow('#ffc766',90);gl.position.set(22,46,52);G.add(gl);const be=glow('#ff5a3a',44);be.position.set(-92,92,-14);G.add(be);const sp=glow('#9fe8ff',50);sp.position.set(-20,40,10);G.add(sp);
  const sm=[];for(let i=0;i<(phone?5:7);i++){const q=new Sprite(new SpriteMaterial({map:smkT(),color:TH?'#6a6468':'#8d7f84',transparent:true,depthWrite:false,opacity:0}));G.add(q);sm.push(q)}
  G.position.set(wx(mx),y0,wz(my));G.rotation.y=-.42;G.scale.setScalar(1.3);G.userData={door,sm,be,sp,wk:1};props3.add(G);return G}
 /* smoke climbs and thins out, beacon blinks, cables spark now and then */
 function wreckTick(G,T,done){const u=G.userData;u.door.rotation.z=done?2.1:0;u.sm.forEach((q,i)=>{const t=(T*.16+i/u.sm.length)%1;q.position.set(-30-t*46+Math.sin(T*.6+i*2)*6,44+t*150,-6);q.scale.setScalar(34+t*92);q.material.rotation=i+t*1.2;q.material.opacity=.85*Math.sin(Math.PI*Math.min(1,t*1.15))*(1-t*.35)});
  u.be.material.opacity=done?0:Math.pow(Math.max(0,Math.sin(T*3.2)),3);const f=Math.sin(T*2.1)*Math.sin(T*5.3+1);u.sp.material.opacity=f>.6?Math.random():0}
 /* ancient ruin (TUM 22 Dec): weathered statue model (Poly Haven gothic_statue, CC0), leaning a little, sunk into the rock */
 function ruin(mx,my,sz,seed){if(!M.ruin)return;const r=rnd(seed),g=new Group();g.position.set(wx(mx),hAt(mx,my)-sz*.05,wz(my));props3.add(g);
  glb(M.ruin,sc=>{const c=sc.clone(),k=sz/100;c.scale.setScalar(k);c.rotation.set((r()-.5)*.16,r()*6.28,(r()-.5)*.16);g.add(c)});return g}
 /* rest camp: stone fire ring, flickering fire, a small survival tent */
 const flameT=canvasTex(64,128,(g,w,h)=>{const gr=g.createRadialGradient(32,96,2,32,80,60);gr.addColorStop(0,'rgba(255,250,210,1)');gr.addColorStop(.25,'rgba(255,200,80,.95)');gr.addColorStop(.55,'rgba(255,90,20,.6)');gr.addColorStop(1,'rgba(160,20,0,0)');g.fillStyle=gr;g.beginPath();g.moveTo(32,4);g.quadraticCurveTo(64,80,32,124);g.quadraticCurveTo(0,80,32,4);g.fill()});
 function camp(mx,my){const G=new Group(),y0=hAt(mx,my),r=rnd(Math.round(mx+my));const ring=new Group();G.add(ring);for(let i=0;i<9;i++){const a=i/9*6.28,st=new Mesh(new IcosahedronGeometry(9,0),rockM2);st.position.set(Math.cos(a)*30,4,Math.sin(a)*30);st.scale.y=.7;st.castShadow=true;ring.add(st)}
  for(let i=0;i<3;i++){const l=new Mesh(new CylinderGeometry(4,4,46,5),toon('#5a3418'));l.rotation.z=Math.PI/2;l.rotation.y=i*1.05;l.position.y=6;ring.add(l)}
  /* TUM 22 Dec: stone fire pit model (Poly Haven, CC0) replaces the code-built ring */if(M.firepit)swapIn(G,ring,M.firepit,c=>{c.scale.setScalar(.85);c.rotation.y=r()*6.28;c.position.y=-1})
  const fl=[];for(let i=0;i<3;i++){const f=new Sprite(new SpriteMaterial({map:flameT,transparent:true,depthWrite:false,blending:AdditiveBlending}));f.position.set((i-1)*8,26,0);G.add(f);fl.push(f)}
  const tent=new Mesh(new ConeGeometry(48,64,4),toon('#6a4232'));tent.position.set(-78,32,-30);tent.rotation.y=.6;tent.castShadow=true;G.add(tent);
  const gl=glow('#ffb040',140);gl.position.y=24;G.add(gl);G.position.set(wx(mx),y0,wz(my));G.userData={fl};props3.add(G);return G}
 function props(){const P=O.props||[];P.forEach((p,i)=>{if(p.k==='crystal')crystal(p.x,p.y,p.s,p.c||'p',i*31+7);else if(p.k==='spire')spire(p.x,p.y,p.s,i*17+3);else if(p.k==='rock')boulder(p.x,p.y,p.s,i*13+5);else if(p.k==='ruin')ruin(p.x,p.y,p.s,i*19+11);
  if(O.wild){const m=props3.children[props3.children.length-1];if(m){m.userData.pi=i;PR[i]=m}}});
  if(WW){WW.build();return}
  if(O.fortress)fortress(O.fortress[0],O.fortress[1]);
  /* far rim: a ring of tall spires behind the map edges */const r=rnd(99);for(let i=0;i<26;i++){const t=i/26,side=i%3;const mx=side===0?-220-r()*240:side===1?WS[0]+220+r()*240:t*WS[0],my=side===2?-220-r()*200:200+t*(WS[1]-200);spire(mx,my,380+r()*320,500+i)}}
 if(WW){let n=0;props();const go=()=>{if(++n===3)ready=2};['grass','cliff','cloud'].forEach(k=>tex('art/maps/zephyra3d/'+k+'.webp',go))}
 /* ---- fire walls ---- */
 const walls=(O.walls||[]).map(wy=>{const m=WW?WW.wall(wy):new Mesh(new PlaneGeometry(WS[0]+240,150,1,1),new ShaderMaterial({uniforms:{uT:U.uT,uOpen:{value:0}},vertexShader:FIRE_V,fragmentShader:FIRE_F,transparent:true,depthWrite:false,blending:AdditiveBlending,side:DoubleSide}));
  if(!WW){m.position.set(0,75+4,wz(wy));S.add(m)}const l=ui(new Sprite(new SpriteMaterial({depthTest:false,transparent:true,sizeAttenuation:false})));/* fixed size on screen: never huge near the camera */l.renderOrder=20;S.add(l);
  return{m,l,wy,op:0,key:''}});

 /* ---- smoke + heat haze rising from the lava (soft sprites, a few dozen) ---- */
 const smokeT=canvasTex(128,128,(g,w,h)=>{for(let i=0;i<14;i++){const x=40+Math.random()*48,y=40+Math.random()*48,r=18+Math.random()*26,gr=g.createRadialGradient(x,y,0,x,y,r);gr.addColorStop(0,'rgba(255,255,255,.22)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h)}});
 const smoke=[];function mkSmoke(){if(low||!hlgData)return;const r=rnd(77);let n=0,tries=0;const N=Math.round((phone?22:40)*MS);while(n<N&&tries<4000){tries++;const mx=r()*WS[0],my=r()*WS[1];if(lavaAt(mx,my)<.8)continue;n++;
   for(let k=0;k<2;k++){const m=new Sprite(new SpriteMaterial({map:smokeT,transparent:true,depthWrite:false,color:k?'#ff8a50':'#5a3438',blending:k?AdditiveBlending:NormalBlending,opacity:0}));m.userData={mx,my,t:r()*6,sp:.12+r()*.1,k};S.add(m);smoke.push(m)}}}
 function stepSmoke(dt){for(const m of smoke){const u=m.userData;u.t+=dt*u.sp;const f=u.t%1;const y=hAt(u.mx,u.my)+10+f*260;m.position.set(wx(u.mx)+Math.sin(u.t*3+u.mx)*20*f,y,wz(u.my));const sc=(u.k?60:90)+f*(u.k?60:200);m.scale.set(sc,sc,1);
   m.material.opacity=(u.k?.35:.5)*Math.sin(f*Math.PI)*(u.k?1-f:1)}}
 /* ---- embers ---- */
 const NE=low||TH?0:phone?140:260,eg=new BufferGeometry(),ep=new Float32Array(NE*3),ev=new Float32Array(NE);const er=rnd(5);for(let i=0;i<NE;i++){ep[i*3]=(er()-.5)*1200;ep[i*3+1]=er()*400;ep[i*3+2]=(er()-.5)*1200;ev[i]=20+er()*45}
 eg.setAttribute('position',new Float32BufferAttribute(ep,3));const embers=new Points(eg,new PointsMaterial({map:EMBER(),size:phone?9:7,transparent:true,depthWrite:false,blending:AdditiveBlending,sizeAttenuation:true,color:'#ffd0a0'}));if(NE)S.add(embers);
 /* ---- actors ---- */
 const blobT=BLOB(),bubT=BUBBLE(),cresT=CRES(),o2T=O2T(),bubGeo=new SphereGeometry(27,28,18);
 const blob=s=>{const m=new Mesh(new PlaneGeometry(s,s*.6),new MeshBasicMaterial({map:blobT,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.renderOrder=2;S.add(m);return m};
 const hero={g:new Group(),src:''};{const m=new Mesh(new PlaneGeometry(215,215),actorMat(.35));m.castShadow=true;hero.m=m;S.add(m);m.rotation.x=-Math.PI/2;
  const cr=new Mesh(new PlaneGeometry(270,270),new MeshBasicMaterial({map:cresT,transparent:true,depthWrite:false,blending:AdditiveBlending,opacity:0}));cr.rotation.x=-Math.PI/2;cr.position.y=-4;hero.cr=cr;hero.g.add(cr);
  hero.blob=blob(120);S.add(hero.g);
  /* TUM 24 Dec: the cut is a real 3D surface now (ex3d-slash.js); ?sl3=0 = the flat gold crescent above */hero.cut=O.slash3===0?null:mkSlash(S,{low,phone});/* cut mark + sparks on the foe */hero.hx=hero.cut&&mkHit(S,{low,phone});
   /* TUM 22 Dec: jetpack plumes like the 2D map (.ex-me .jet): two gradient flames from the nozzles (fl0 216,263 / 276,267 of 512),
      children of the hero plane so they lean with him; longer when flying, longest on a dash; additive, no shadow */
   const jetT=canvasTex(64,256,(g,w,h)=>{/* soft tapered plume: per-row horizontal falloff, white-hot root -> cyan -> blue -> violet tail */
     const col=t=>t<.12?[240+(170-240)*t/.12,254+(246-254)*t/.12,255,1]:t<.34?[170-91*(t-.12)/.22,246-38*(t-.12)/.22,255,1-.1*(t-.12)/.22]:t<.62?[79-19*(t-.34)/.28,208-78*(t-.34)/.28,255,.9-.3*(t-.34)/.28]:[60+70*(t-.62)/.38,130-50*(t-.62)/.38,255,.6*(1-(t-.62)/.38)];
     for(let y=0;y<h;y++){const t=y/h,hw=w*(.07+.36*Math.pow(1-t,.7)*Math.min(1,t*10+.45)),[r,gg,b,a]=col(t),G=g.createLinearGradient(w/2-hw,0,w/2+hw,0);
      const c=k=>`rgba(${r|0},${gg|0},${b|0},${a*k})`;G.addColorStop(0,c(0));G.addColorStop(.3,c(.55));G.addColorStop(.5,c(1));G.addColorStop(.7,c(.55));G.addColorStop(1,c(0));g.fillStyle=G;g.fillRect(w/2-hw,y,hw*2,1)}
     const C=g.createRadialGradient(w/2,h*.04,0,w/2,h*.04,w*.3);C.addColorStop(0,'rgba(255,255,255,.95)');C.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=C;g.fillRect(0,0,w,h*.2)});
   const glowT=canvasTex(64,64,(g,w,h)=>{const C=g.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2);C.addColorStop(0,'rgba(130,235,255,.6)');C.addColorStop(.55,'rgba(80,150,255,.24)');C.addColorStop(1,'rgba(80,150,255,0)');g.fillStyle=C;g.fillRect(0,0,w,h)});
   hero.jets=[[.422,.514,5],[.539,.522,-5]].map(([u,v,r],i)=>{const geo=new PlaneGeometry(1,1);geo.translate(0,-.5,0);const j=new Mesh(geo,new MeshBasicMaterial({map:jetT,transparent:true,depthWrite:false,blending:AdditiveBlending}));
     const gl=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:glowT,transparent:true,depthWrite:false,blending:AdditiveBlending}));gl.position.set(0,-.3,-.01);gl.scale.set(1.7,.55,1);j.add(gl);
     j.position.set((u-.5)*215,(.5-v)*215,.6);j.rotation.z=r*Math.PI/180;j.renderOrder=3;gl.renderOrder=3;j.userData={ph:i*.5,len:72};hero.m.add(j);return j});
   /* TUM 22 Dec "ท่าบินแข็งทื่อ ไม่ smooth เหมือนตอนต่อสู้": the fight's Zero-G flight set (sprZG) ported here: hover loop fl0-3 (95 ms, faster
      when moving), bank fl4/5 left, fl6/7 right by sideways speed, micro-crossfade between poses (second plane), small roll + lift squash,
      cyan afterimages of slash frames 2-5, ion streaks from the nozzles blown against the flight */
   {const mp=new Mesh(hero.m.geometry,new MeshBasicMaterial({transparent:true,depthWrite:false,opacity:0,side:DoubleSide,alphaTest:.02,color:'#8a8c9a'}));mp.renderOrder=2;mp.position.z=.3;hero.m.add(mp);hero.mp=mp;
    hero.ai=[0,1,2,3].map(()=>{const m=new Mesh(hero.m.geometry,new MeshBasicMaterial({transparent:true,depthWrite:false,opacity:0,color:'#5fe8ff',blending:AdditiveBlending,side:DoubleSide}));m.visible=false;m.renderOrder=2;S.add(m);return m});
    const stT=canvasTex(16,64,(g,w,h)=>{const L=g.createLinearGradient(0,0,0,h);L.addColorStop(0,'rgba(255,255,255,1)');L.addColorStop(.3,'rgba(120,240,255,.8)');L.addColorStop(1,'rgba(60,140,255,0)');g.fillStyle=L;g.beginPath();g.ellipse(w/2,h/2,w/2,h/2,0,0,6.29);g.fill()});
    hero.pt=[];for(let i=0;i<(low?0:phone?24:40);i++){const m=new Sprite(new SpriteMaterial({map:stT,transparent:true,depthWrite:false,blending:AdditiveBlending,opacity:0}));m.visible=false;S.add(m);hero.pt.push({m,l:1,mx:0})}
    hero.z={hi:0,ha:0,ck:'',roll:0,sq:0,bl:1,lx:null,vx:0,vy:0,sf:-1,ai:0,acc:0};
    ['fl','sl'].forEach(p=>{for(let i=0;i<8;i++){const sr='art/heroes/c37_top/'+p+i+'.webp';tex(sr);heroNm(sr)}})}
  const yt=labelTex(O.you||'YOU ▼',['#fff6b8','#ffa83a','#120a10']);const you=ui(new Sprite(new SpriteMaterial({map:yt,depthTest:false,transparent:true})));you.scale.set(yt.userData.a*30,30,1);you.renderOrder=30;hero.you=you;hero.youA=yt.userData.a;S.add(you)}
 const STV=O.lights?mkStars():null;
 const act={};/* id -> billboard */
 const ICON={rest:()=>iconTex('✚',['#6ee09a','#1f7a44']),crew:()=>iconTex('?',['#fff0a8','#d6a020'],'#120a10'),chest:null,
  alert:()=>iconTex('!',['#ff8a7a','#c8202e']),lock:()=>iconTex('🔒',['#8a8296','#2d2838'])};const ICT={};const icon=k=>ICT[k]||(ICT[k]=ICON[k]());
 const skT={};const skTex=i=>skT[i]||(skT[i]=iconTex(i,['#fff6d0','#ffd466'],'#120a10','#120a10'));
 /* Red Machine, planet 1 sub-boss (TUM 22 Dec "จัดวาง Boss ใน Map ดาวอิกนิสให้ดูอลังการ"): a fortress-sized robot in the fight's own layers (cannons, body, fists).
    It sleeps sunk in the rock (horns and cannons stick out), rises when st.objs[].rise goes 0 -> 1, tracks No.37 with its cannons, and stays as a smoking wreck once beaten.
    Two rows of fire bowls line the road; they catch fire one pair after the other while it rises */
 const RM_H=510,RM_K=RM_H/939,rmBack=x=>{const c=1.4;x=Math.min(1,Math.max(0,x))-1;return 1+(c+1)*x*x*x+c*x*x},clamp01=x=>Math.min(1,Math.max(0,x));
 function mkMech(o){const G=new Group(),B=new Group(),mats=[],A={G,B,mats,gl:[],bowls:[],dust:[],rock:[],u:0,w:0};S.add(G);G.add(B);B.rotation.x=-.32;const k=RM_K,art='art/foes/red_machine/';
  const part=(n,bx,pv,z)=>{const g=new Group(),[x,y,w,h]=bx,m=new Mesh(new PlaneGeometry(w*k,h*k),actorMat(.62));m.material.map=tex(art+n+'.webp',()=>{m.material.needsUpdate=true});m.material.normalMap=nmFromImg(art+n+'.webp');m.castShadow=true;
   m.position.set((x+w/2-pv[0])*k,(pv[1]-y-h/2)*k,0);g.position.set((pv[0]-518)*k,(975-pv[1])*k,z);g.userData={x:g.position.x,y:g.position.y};g.add(m);B.add(g);mats.push(m.material);return g};
  A.g0=part('g0',[364,60,81,118],[424,165],-7);A.g1=part('g1',[578,60,98,118],[602,165],-7);A.body=part('stand',[200,36,636,954],[518,975],0);A.f0=part('f0',[161,329,167,345],[285,372],7);A.f1=part('f1',[712,330,166,347],[741,372],7);
  /* own light: chest furnace, eyes, shoulder lamps (soft sprites) */
  for(const [x,y,s,c,e] of [[521,310,250,'#ff7a20',0],[521,310,110,'#ffd070',0],[499,151,26,'#ffd860',1],[538,151,26,'#ffd860',1],[334,223,90,'#ff8a30',0],[706,225,90,'#ff8a30',0]]){const m=glow(c,s);m.position.set((x-518)*k,(975-y)*k,14);m.userData={s,e};B.add(m);A.gl.push(m)}
  /* scorched, glowing ground under the feet: gradient only */
  const dT=canvasTex(256,256,(g)=>{const q=g.createRadialGradient(128,128,10,128,128,126);q.addColorStop(0,'rgba(255,190,90,.95)');q.addColorStop(.3,'rgba(255,96,24,.6)');q.addColorStop(.65,'rgba(190,24,10,.24)');q.addColorStop(1,'rgba(120,10,0,0)');g.fillStyle=q;g.fillRect(0,0,256,256)});
  A.disc=new Mesh(new PlaneGeometry(600,330),new MeshBasicMaterial({map:dT,transparent:true,depthWrite:false,blending:AdditiveBlending}));A.disc.rotation.x=-Math.PI/2;A.disc.renderOrder=1;S.add(A.disc);
  A.shade=blob(480);
  /* rubble: hides where the rock swallows it (asleep, wreck); pushed down and aside once it stands */
  A.rub=[];const rr=rnd(21);for(let i=0;i<11;i++){const a=i/10*Math.PI,h=46+rr()*46,m=new Mesh(new IcosahedronGeometry(h,1),rockM),pa=m.geometry.attributes.position;for(let q=0;q<pa.count;q++){const f=.8+.35*Math.abs(Math.sin(pa.getX(q)*.31+pa.getY(q)*.17+i));pa.setXYZ(q,pa.getX(q)*f,pa.getY(q)*f*.75,pa.getZ(q)*f)}m.geometry.computeVertexNormals();m.castShadow=m.receiveShadow=true;m.userData={x:Math.cos(a)*(215+rr()*30),z:22+Math.sin(a)*62,h};m.rotation.y=rr()*6;S.add(m);A.rub.push(m)}
  const tongT=canvasTex(64,96,(g)=>{g.save();g.scale(1,1.5);const q=g.createRadialGradient(32,40,1,32,34,31);q.addColorStop(0,'rgba(255,240,180,.95)');q.addColorStop(.28,'rgba(255,170,60,.75)');q.addColorStop(.6,'rgba(255,80,20,.34)');q.addColorStop(1,'rgba(200,30,0,0)');g.fillStyle=q;g.fillRect(0,0,64,64);g.restore()});
  for(let i=0;i<4;i++)for(const s of [-1,1]){const mx=o.x+s*[285,262,250,240][i],my=o.y+[40,150,255,355][i],b=new Group(),h=[120,104,90,78][i];b.position.set(wx(mx),0,wz(my));b.userData={mx,my,i,h,on:0,fl:[]};
   const col=new Mesh(new CylinderGeometry(15,25,h,6),rockM2);col.position.y=h/2-6;col.castShadow=true;b.add(col);const cup=new Mesh(new CylinderGeometry(30,17,22,8),metalM);cup.position.y=h+2;cup.castShadow=true;b.add(cup);
   for(let j=0;j<4;j++){const f=new Sprite(new SpriteMaterial({map:tongT,transparent:true,depthWrite:false,blending:AdditiveBlending}));f.position.set(0,h+36,4);b.add(f);b.userData.fl.push(f)}
   const gl=glow('#ff9a40',190);gl.position.y=h+26;b.add(gl);b.userData.gl=gl;props3.add(b);A.bowls.push(b)}
  if(!low)for(let i=0;i<(phone?12:20);i++){const m=new Sprite(new SpriteMaterial({map:smokeT,transparent:true,depthWrite:false,opacity:0,color:i%3?'#6a4038':'#ff9a5a'}));m.visible=false;m.userData={l:1,mx:1};S.add(m);A.dust.push(m)}
  if(!low)for(let i=0;i<(phone?8:14);i++){const m=new Mesh(new IcosahedronGeometry(7+(i*7%13),0),rockM);m.visible=false;m.castShadow=true;m.userData={l:9};S.add(m);A.rock.push(m)}
  return A}
 function stepMech(A,o,H,dt){const gy=hAt(o.x,o.y),X=wx(o.x),Z=wz(o.y),r=clamp01(o.rise||0),k=RM_K,dead=!!o.done;
  /* rise: rumble (0-.2), climbs out (.2-.68), throws both fists up (.66-.82), plants them (.82-1) */
  const up=dead?1:rmBack((r-.2)/.48),flex=dead?0:Math.sin(Math.PI*clamp01((r-.62)/.34)),shk=r>.02&&r<.7?Math.sin(T*70)*3:0,br=Math.sin(T*1.5);A.w+=((dead?1:0)-A.w)*(A.u?Math.min(1,dt*3):1);A.u=1;const w=A.w;
  A.G.position.set(X+shk,gy+2,Z);A.B.position.y=-(1-up)*RM_H*.6-w*RM_H*.34;A.B.rotation.z=w*.17;A.B.scale.setScalar(1);
  A.body.scale.y=1+br*.006*r;const aim=Math.max(-.32,Math.min(.32,-(H.x-o.x)/900))*r*(1-w);A.g0.rotation.z=aim+w*.75;A.g1.rotation.z=aim-w*.55;
  const y=br*3*r;A.f0.position.set(A.f0.userData.x-w*70,A.f0.userData.y+y+flex*46*k-w*66,7+w*60);A.f1.position.set(A.f1.userData.x+w*70,A.f1.userData.y+y+flex*46*k-w*175,7+w*60);
  A.f0.rotation.z=-.035*br-flex*2.5-w*1.15;A.f1.rotation.z=.035*br+flex*2.5+w*1.3;
  const c=1-w*.62;A.mats.forEach(m=>m.color.setScalar(c));
  const p=.8+.2*Math.sin(T*2.6),lit=(dead?0:.35+.65*r);A.gl.forEach(m=>{const u=m.userData,q=dead?(u.e?0:Math.max(0,Math.sin(T*7)*Math.sin(T*2.3))*.25):u.e?.75+.25*Math.sin(T*3.1):lit*p;m.material.opacity=q;m.scale.setScalar(u.s*(1+flex*.5)*(.94+.06*p))});
  A.disc.position.set(X,gy+2,Z+20);A.disc.material.opacity=(dead?.12:.16+.3*r)*p+flex*.25;A.disc.scale.setScalar(1+flex*.25);A.shade.position.set(X,gy+3,Z+10);
  {const q=dead?.8:1-clamp01((r-.2)/.3)*.72;for(const m of A.rub){const u=m.userData,s=1+(1-q)*.18;m.position.set(X+u.x*s,hAt(o.x+u.x*s,o.y+u.z*s)+u.h*(q-.72),Z+u.z*s)}}
  for(const b of A.bowls){const u=b.userData;b.position.y=hAt(u.mx,u.my);const tg=dead?.3:r>=1?1:clamp01((r-.1-(3-u.i)*.13)*8);u.on+=(tg-u.on)*Math.min(1,dt*7);u.fl.forEach((f,i)=>{const q=(T*(1.5+i*.13)+i*.29+u.mx*.01)%1;/* tongues that climb, thin out and start again */f.position.set((i-1.5)*9*(1-q)+Math.sin(T*7+i*2+u.mx)*5*q,u.h+16+q*58,4);f.scale.set((52-34*q)*u.on+.01,(74-10*q)*u.on+.01,1);f.material.opacity=Math.sin(Math.PI*Math.min(1,q*1.05+.12))*.85});u.gl.material.opacity=u.on*(.8+.2*Math.sin(T*11+u.mx))}
  /* dust and flung rocks while it climbs out; thin smoke from the wreck, steam now and then when awake */
  A.acc=(A.acc||0)+dt*(r>.03&&r<.72?26:dead?3.5:r>=1?1.6:0);while(A.acc>=1){A.acc--;const m=A.dust.find(q=>q.userData.l>=q.userData.mx);if(!m)break;const g=r<1&&!dead,a=Math.random()*6.28,u=m.userData;u.l=0;u.mx=g?1.1+Math.random()*.7:2.4;
    if(g){m.position.set(X+Math.cos(a)*200,gy+20,Z+60+Math.sin(a)*70);u.v=[Math.cos(a)*170,50+Math.random()*70,Math.abs(Math.sin(a))*90]}else{const s=dead?0:Math.random()<.5?-1:1;m.position.set(X+s*150+(Math.random()-.5)*60,gy+(dead?230:390),Z-(dead?60:110));u.v=[s*26,60,0]}u.g=g?170:90}
  for(const m of A.dust){const u=m.userData;if(u.l>=u.mx){m.visible=false;continue}u.l+=dt;const q=clamp01(u.l/u.mx);m.visible=true;m.position.x+=u.v[0]*dt*(1-q);m.position.y+=u.v[1]*dt;m.position.z+=u.v[2]*dt*(1-q);m.scale.setScalar(u.g*(.5+q*1.3));m.material.opacity=.6*(1-q)*Math.min(1,q*6)}
  if(r>.2&&(A.pr||0)<=.2&&!dead)A.rock.forEach((m,i)=>{const a=i*2.4;m.userData={l:0,v:[Math.cos(a)*(140+i*9),330+(i*53%190),Math.abs(Math.sin(a))*150]};m.position.set(X+Math.cos(a)*150,gy+10,Z+50)});A.pr=r;
  for(const m of A.rock){const u=m.userData;if(u.l>1.6){m.visible=false;continue}u.l+=dt;m.visible=true;u.v[1]-=720*dt;m.position.x+=u.v[0]*dt;m.position.y+=u.v[1]*dt;m.position.z+=u.v[2]*dt;m.rotation.x+=dt*6;m.rotation.y+=dt*4}}
 /* Wind Cutter, planet 2 sub-boss: the fight's own parts (body, arms, four fans of blades). Sleeps under the clouds, comes up with folded wings, throws them open and hovers.
    Beaten: the wings are gone and it lies half sunk in the cloud. Shares o.rise / o.done / the camera with the Red Machine. */
 /* Same painted parts, joints and fan as the fight (js/wc-rig.js): one atlas, planes at the painting's coordinates; the right side is the left one mirrored. */
 const WC_K=.62;
 function mkWing(o){const G=new Group(),B=new Group(),R=window.WCRIG,P=R.D.p,A={wc:1,G,B,mats:[],gl:[],dust:[],u:0,w:0,ws:[],as:[]};S.add(G);G.add(B);B.rotation.x=-.32;
  const mat=actorMat(.62);mat.side=DoubleSide;mat.map=mat.emissiveMap=tex(R.src,()=>{mat.needsUpdate=true});mat.emissive=new Color('#ffffff');mat.emissiveIntensity=.3;/* own light, so the white and emerald stand off the grass */mat.normalMap=nmFromImg(R.src);A.mats.push(mat);
  const at=(par,p,q,z)=>{const g=new Group();g.position.set((p[0]-q[0])*WC_K,(q[1]-p[1])*WC_K,z||0);par.add(g);return g},O=[R.MX,742],/* 742 = the painting's height that sits on the cloud line */
   pl=(g,n,q,mh)=>{const [x,y,w,h0,ox,oy]=P[n],h=mh||h0,geo=new PlaneGeometry(w*WC_K,h*WC_K),uv=geo.attributes.uv,W=R.D.w,H=R.D.h;for(let i=0;i<4;i++)uv.setXY(i,(x+(i&1)*w)/W,1-(y+(i>>1)*h)/H);const m=new Mesh(geo,mat);m.position.set((ox+w/2-q[0])*WC_K,(q[1]-oy-h/2)*WC_K,0);g.add(m);return m};
  for(let i=0;i<4;i++){const k=i&1?'l':'u',J=R.J[k],H=R.H[k],sd=new Group();if(i>1)sd.scale.x=-1;B.add(sd);const g=at(sd,J,O,-9);pl(g,k+'b',J);const f=[2,1,0].map((b,n)=>{const q=at(g,H,J,-4+n);pl(q,k+b,H);q.userData.b=b;return q}),h=at(g,H,J,1.5);pl(h,k+'h',H);g.userData={k,f,h,x:g.position.x,y:g.position.y};A.ws.push(g)}
  for(let i=0;i<2;i++){const sd=new Group();if(i)sd.scale.x=-1;B.add(sd);const u=at(sd,R.SH,O,-3);pl(u,'au',R.SH);const f=at(u,R.EL,R.SH,1);pl(f,'af',R.EL);A.as.push([u,f])}
  pl(at(B,O,O,0),'body',O,535);/* the shins stay in the cloud */
  /* its lower half fades into cloud: soft puffs in front of the hips */
  A.mist=[0,1,2,3,4].map(i=>{const m=new Sprite(new SpriteMaterial({map:smokeT,transparent:true,depthWrite:false,opacity:0,color:i&1?'#a9cccd':'#d3e8e7'}));m.renderOrder=4;m.userData={i};S.add(m);return m});
  /* own light: chest gem, eyes, shoulder lamps, one in each wing root (soft sprites) */
  for(const [x,y,s,c,wi] of [[546,428,210,'#2fe0a0',-1],[546,428,80,'#b8ffd8',-1],[546,298,70,'#7dffc4',-1],[0,0,120,'#4dffb0',0],[0,0,105,'#4dffb0',1],[0,0,120,'#4dffb0',2],[0,0,105,'#4dffb0',3]]){const m=glow(c,s);
   if(wi<0){m.position.set((x-R.MX)*WC_K,(742-y)*WC_K,12);B.add(m)}else{m.position.z=6;A.ws[wi].userData.h.add(m)}m.userData={s,wi};A.gl.push(m)}
  /* the clouds turn round it: two flat spiral sheets, soft edges */
  const sp=canvasTex(512,512,g=>{g.translate(256,256);for(let a=0;a<3;a++)for(let i=0;i<150;i++){const t=i/150,an=a*2.094+t*4.4,r=46+t*200,s=16+t*36,al=Math.sin(Math.PI*Math.min(1,t*1.02))*.075,q=g.createRadialGradient(Math.cos(an)*r,Math.sin(an)*r,0,Math.cos(an)*r,Math.sin(an)*r,s);q.addColorStop(0,`rgba(226,250,246,${al})`);q.addColorStop(1,'rgba(190,232,230,0)');g.fillStyle=q;g.fillRect(-256,-256,512,512)}});
  A.sw=[0,1].map(i=>{const m=new Mesh(new PlaneGeometry(1,1),new MeshBasicMaterial({map:sp,transparent:true,depthWrite:false,opacity:0,side:DoubleSide}));m.rotation.x=-Math.PI/2;m.renderOrder=1+i;S.add(m);return m});
  if(!low)for(let i=0;i<(phone?14:26);i++){const m=new Sprite(new SpriteMaterial({map:smokeT,transparent:true,depthWrite:false,opacity:0,color:i%3?'#cfe6e6':'#8fb9bb'}));m.visible=false;m.userData={l:1,mx:1};S.add(m);A.dust.push(m)}
  return A}
 const R_FAN=(k,b,o)=>window.WCRIG.fan(k,b,o);
 function stepWing(A,o,H,dt){const X=wx(o.x),Z=wz(o.y),r=clamp01(o.rise||0),dead=!!o.done;
  const up=dead?1:rmBack((r-.2)/.46),open=dead?1:rmBack((r-.6)/.2),flex=dead?0:Math.sin(Math.PI*clamp01((r-.6)/.36));A.w+=((dead?1:0)-A.w)*(A.u?Math.min(1,dt*3):1);A.u=1;const w=A.w,bob=Math.sin(T*1.3)*9*r*(1-w),flap=Math.sin(T*1.9)*.055*r*(1-w);
  A.G.visible=dead||r>.02;A.G.position.set(X+(r>.02&&r<.6?Math.sin(T*60)*2.5:0),-22+bob,Z);A.B.position.y=-(1-up)*430-w*150;A.B.rotation.z=w*.3+Math.sin(T*.8)*.012*(1-w);
  /* folded: every fan shut, upper wings straight up, lower ones hanging; then they snap open like a hero robot's entrance. Beaten: half open, hanging */
  A.ws.forEach((g,i)=>{const lo=i&1,f=1-open,u=g.userData,q=dead?.35:open+flex*.55+.07*Math.sin(T*1.9+i*1.3)*r;g.rotation.z=lo?.75*f-flex*.16-flap*.8+w*.5:-.95*f+flex*.14+flap+w*1.1;g.position.set(u.x+w*(lo?24:14),u.y-w*(lo?20:46),g.position.z);g.visible=!dead||i===1||i===2;for(const b of u.f)b.rotation.z=-R_FAN(u.k,b.userData.b,q);u.h.rotation.z-=dt*(dead?0:2+flex*26)});
  A.as.forEach(([u,f],i)=>{const q=(1-open)*(1-w);u.rotation.z=.3*q-flex*.75-Math.sin(T*1.6+i*2)*.05*(1-w)+w*.12;f.rotation.z=.75*q-flex*.35-(.09+.06*Math.sin(T*1.6+i*2+.8))*(1-w)});
  const c=1-w*.6;A.mats.forEach(m=>{m.color.setScalar(c);m.emissiveIntensity=.3*(1-w*.85)});const tw=T*.42%4|0,p=.8+.2*Math.sin(T*2.4);
  A.gl.forEach(m=>{const u=m.userData,ch=u.wi>=0&&u.wi===tw?Math.sin(Math.PI*(T*.42%1)):0,q=dead?Math.max(0,Math.sin(T*7)*Math.sin(T*2.3))*.22:(.25+.75*r)*(u.wi<0?p:.35+.65*ch);m.material.opacity=q;m.scale.setScalar(u.s*(1+flex*.6+ch*.35))});
  A.sw.forEach((m,i)=>{const k=dead?.35:.35+.65*clamp01(r*4);m.position.set(X,(i?14:-34)+Math.sin(T+i)*3,Z+(i?30:0));m.rotation.z=-T*(i?.75:.45)*(r>.02&&r<.9?2.2:1);m.scale.set((i?560:820)*(.8+.2*k+flex*.35),(i?420:620)*(.8+.2*k+flex*.35),1);m.material.opacity=k*(i?.75:.9)});
  A.mist.forEach(m=>{const i=m.userData.i,q=dead?.8:clamp01((r-.12)*4);m.position.set(X+(i-2)*62+Math.sin(T*.5+i*2)*16,22+Math.sin(T*.7+i*1.7)*8+(i&1?14:0),Z+34);m.scale.set(210+(i&1)*50,120+(i&1)*30,1);m.material.rotation=Math.sin(T*.2+i)*.3;m.material.opacity=q*(i===0||i===4?.42:.72)});
  A.acc=(A.acc||0)+dt*(r>.03&&r<.86?34:dead?3:r>=1?2:0);while(A.acc>=1){A.acc--;const m=A.dust.find(q=>q.userData.l>=q.userData.mx);if(!m)break;const g=r<1&&!dead,a=Math.random()*6.28,u=m.userData;u.l=0;u.mx=g?1+Math.random()*.7:2.4;
   if(dead){m.position.set(X+(Math.random()-.5)*80,150,Z);u.v=[14,55,0];u.g=100}else{const R=g?170+Math.random()*90:230;m.position.set(X+Math.cos(a)*R,-10+Math.random()*30,Z+Math.sin(a)*R*.6);const v=g?210:70;u.v=[-Math.sin(a)*v+Math.cos(a)*(r>.6&&g?240:20),g?60+Math.random()*70:16,Math.cos(a)*v*.6];u.g=g?190:120}}
  for(const m of A.dust){const u=m.userData;if(u.l>=u.mx){m.visible=false;continue}u.l+=dt;const q=clamp01(u.l/u.mx);m.visible=true;m.position.x+=u.v[0]*dt*(1-q);m.position.y+=u.v[1]*dt;m.position.z+=u.v[2]*dt*(1-q);m.scale.setScalar(u.g*(.5+q*1.3));m.material.opacity=.42*(1-q)*Math.min(1,q*6)}}
 function mkAct(o){const a={o,g:new Group(),t:o.t};S.add(a.g);if(o.rm){a.mech=WW?mkWing(o):mkMech(o);return a}
  if(['fight','elite','gate'].includes(o.t)){const m=new Mesh(new PlaneGeometry(1,1),actorMat());m.castShadow=true;a.m=m;a.g.add(m);a.blob=blob(o.t==='elite'?170:130);
   a.w=o.t==='elite'?195:155;a.mi=0}
  if(o.t==='bub'){const s=new Group(),b=new Mesh(bubGeo,new ShaderMaterial({uniforms:{uA:{value:1}},vertexShader:BUB_V,fragmentShader:BUB_F,transparent:true,depthWrite:false}));s.add(b);
   const t=new Sprite(new SpriteMaterial({map:o2T,transparent:true,depthWrite:false,opacity:.9}));t.scale.set(30,30,1);s.add(t);a.g.add(s);a.s=s;a.blob=blob(46)}
  if(o.t==='rest'||o.t==='crew'){const s=ui(new Sprite(new SpriteMaterial({map:icon(o.t),transparent:true,depthTest:false})));s.scale.set(64,64,1);a.ic=s;a.g.add(s);if(o.t==='rest'){a.mdl=camp(o.x,o.y)}}
  if(o.t==='chest'){a.mdl=chest(o.x,o.y);a.blob=blob(80)}
  if(o.t==='crew'){a.mdl=o.pod?wreck(o.x,o.y):cage(o.x,o.y);a.blob=blob(o.pod?300:120)}
  if(o.t==='rift'){a.mdl=portal(o.x,o.y)}
  if(o.t==='core'){a.mdl=coreCrystal(o.x,o.y)}
  /* models made before the height map finished loading sat at y=0 (under raised rock): keep their offset and re-seat them every frame (22 Dec) */if(a.mdl)a.mdl.userData.dy=a.mdl.position.y-hAt(o.x,o.y);
  if(o.t==='boss'){const s=ui(new Sprite(new SpriteMaterial({transparent:true,depthTest:false})));s.scale.set(110,110,1);s.renderOrder=25;a.ic=s;a.g.add(s);a.face='';const l=ui(new Sprite(new SpriteMaterial({map:icon('lock'),transparent:true,depthTest:false})));l.scale.set(48,48,1);l.renderOrder=26;l.position.set(42,-38,0);a.lk=l;a.g.add(l)}
  if(['fight','elite','gate'].includes(o.t)){const b=ui(new Sprite(new SpriteMaterial({transparent:true,depthTest:false})));b.scale.set(52,52,1);b.renderOrder=24;a.bd=b;a.g.add(b)}
  return a}
 function faceTex(src,lock){const c=document.createElement('canvas');c.width=c.height=160;const t=new CanvasTexture(c);t.colorSpace=SRGBColorSpace;const im=new Image();im.crossOrigin='anonymous';im.onload=()=>{const g=c.getContext('2d');
  const r=g.createRadialGradient(80,64,8,80,80,76);r.addColorStop(0,'#ffb0a0');r.addColorStop(.55,'#ff6b6b');r.addColorStop(1,'#8a1f3a');g.fillStyle=r;g.beginPath();g.arc(80,80,72,0,7);g.fill();
  g.save();g.beginPath();g.arc(80,80,66,0,7);g.clip();const s=Math.max(132/im.width,132/im.height);g.drawImage(im,80-im.width*s/2,14-(im.height*s-132)*.22,im.width*s,im.height*s);g.restore();
  g.lineWidth=8;g.strokeStyle='#120a10';g.beginPath();g.arc(80,80,72,0,7);g.stroke();t.needsUpdate=true};im.src=src;return t}

 /* ---- post: tilt-shift depth of field (sharp around No.37, soft near + far = the miniature HD-2D look), bloom on lava/crystal glow, grade + vignette.
    Cheap: half-res blur (2 passes) + quarter-res bloom (3 passes) + 1 composite. Off on html.low. */
 const PP={on:!low,focus:1000,zk:1/* camera pulled back = deeper sharp band, same look on screen */,rts:[]};
 if(PP.on){const mk=(d,depth)=>{const t=new WebGLRenderTarget(1,1,{type:HalfFloatType});if(depth){t.depthTexture=new DepthTexture(1,1)}PP.rts.push([t,d]);return t};
  PP.main=mk(1,1);PP.h1=mk(2);PP.h2=mk(2);PP.q1=mk(4);PP.q2=mk(4);
  const oc=new OrthographicCamera(-1,1,1,-1,0,1),qs=new Scene(),quad=new Mesh(new PlaneGeometry(2,2));quad.frustumCulled=false;qs.add(quad);
  const VS='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const blur=new ShaderMaterial({uniforms:{tD:{value:null},uDir:{value:new Vector2()},uThr:{value:0}},vertexShader:VS,depthTest:false,depthWrite:false,
   fragmentShader:'varying vec2 vU;uniform sampler2D tD;uniform vec2 uDir;uniform float uThr;vec3 f(vec2 u){vec3 c=texture2D(tD,u).rgb;if(uThr>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(uThr,uThr+.35,l);}return c;}'+
   'void main(){vec3 c=f(vU)*.227;c+=(f(vU+uDir*1.385)+f(vU-uDir*1.385))*.316;c+=(f(vU+uDir*3.231)+f(vU-uDir*3.231))*.07;gl_FragColor=vec4(c,1.);}'});
  const comp=new ShaderMaterial({uniforms:{tS:{value:PP.main.texture},tDp:{value:PP.main.depthTexture},tB:{value:PP.h2.texture},tG:{value:PP.q2.texture},uN:{value:40},uF:{value:9000},uFoc:{value:1000},uRng:{value:[320,900]},uPh:{value:phone?1:0},uCo:{value:TH?TH.cool:[.92,.88,1.06]},uWa:{value:TH?TH.warm:[1.05,.98,.9]}},vertexShader:VS,depthTest:false,depthWrite:false,
   fragmentShader:`varying vec2 vU;uniform sampler2D tS,tDp,tB,tG;uniform float uN,uF,uFoc,uPh;uniform float uRng[2],uCo[3],uWa[3];
    float lin(float d){float z=d*2.-1.;return 2.*uN*uF/(uF+uN-z*(uF-uN));}
    void main(){vec3 s=texture2D(tS,vU).rgb,b=texture2D(tB,vU).rgb,g=texture2D(tG,vU).rgb;float z=lin(texture2D(tDp,vU).r);
     float dz=z-uFoc;float coc=smoothstep(uRng[0],uRng[1],dz)+smoothstep(uRng[0]*.7,uRng[1]*.55,-dz);/* far blurs slowly, things near the lens blur fast */
     coc=clamp(coc+smoothstep(.62,1.,abs(vU.y-.5)*2.)*.55,0.,1.);/* tilt-shift: top and bottom strips go soft too */
     vec3 c=mix(s,b,coc);c+=g*.6;
     float l=dot(c,vec3(.299,.587,.114));c=mix(vec3(l),c,1.12);/* a little more colour */
     c=mix(c*vec3(uCo[0],uCo[1],uCo[2]),c*vec3(uWa[0],uWa[1],uWa[2]),smoothstep(.1,.6,l));/* cool shadows, warm lights */
     vec2 q=vU-.5;c*=1.-smoothstep(.35,.95,length(q*vec2(1.,1.15)))*.45;
     gl_FragColor=vec4(c,1.);
     #include <colorspace_fragment>
    }`});
  PP.size=(w,h)=>{const pr=R.getPixelRatio();for(const [t,d] of PP.rts)t.setSize(Math.max(1,Math.round(w*pr/d)),Math.max(1,Math.round(h*pr/d)))};
  const pass=(m,to)=>{quad.material=m;R.setRenderTarget(to);R.render(qs,oc)};
  PP.quad=quad;PP.qs=qs;PP.oc=oc;PP.mats=[[blur,PP.h1],[comp,null]];
  PP.render=()=>{R.setRenderTarget(PP.main);R.render(S,cam);const hw=PP.h1.width,hh=PP.h1.height,qw=PP.q1.width,qh=PP.q1.height;
   blur.uniforms.uThr.value=0;blur.uniforms.tD.value=PP.main.texture;blur.uniforms.uDir.value.set(1.6/hw,0);pass(blur,PP.h1);
   blur.uniforms.tD.value=PP.h1.texture;blur.uniforms.uDir.value.set(0,1.6/hh);pass(blur,PP.h2);
   /* bloom reads the half-res blurred copy, not the sharp frame: sparse taps on a thin bright sword made parallel streaks (22 Dec) */blur.uniforms.uThr.value=.86;blur.uniforms.tD.value=PP.h2.texture;blur.uniforms.uDir.value.set(2/qw,0);pass(blur,PP.q1);
   blur.uniforms.uThr.value=0;blur.uniforms.tD.value=PP.q1.texture;blur.uniforms.uDir.value.set(0,2/qh);pass(blur,PP.q2);
   blur.uniforms.tD.value=PP.q2.texture;blur.uniforms.uDir.value.set(3.5/qw,0);pass(blur,PP.q1);blur.uniforms.tD.value=PP.q1.texture;blur.uniforms.uDir.value.set(0,3.5/qh);pass(blur,PP.q2);
   comp.uniforms.uN.value=cam.near;comp.uniforms.uF.value=cam.far;comp.uniforms.uFoc.value=PP.focus;comp.uniforms.uRng.value=[320*PP.zk,900*PP.zk];pass(comp,null)}}
 /* ---- camera rig ---- */
 const PVIEW=420;
 const CAM={yaw:0,vx:0,fov:cam.fov,pitch:phone?.78:.72,dist:phone?1300:1650,ui:1,as:1,fx:0,fz:0,init:0,off:0};
 let fw=1,fh=1;const PR0=R.getPixelRatio();const resize=(w,h)=>{fw=Math.max(1,w);fh=Math.max(1,h);if(O.zoom>1)R.setPixelRatio(Math.max(Math.min(1,PR0),Math.min(PR0,Math.sqrt(3.7e6/(fw*fh)))))/* wide PC view: the bigger picture draws no more pixels than the old one did on a sharp screen */;R.setSize(fw,fh,false);R.domElement.style.width=fw+'px';R.domElement.style.height=fh+'px';cam.aspect=fw/fh;cam.updateProjectionMatrix();if(PP.on)PP.size(fw,fh);
  /* TUM 22 Dec (IMG_3778): on a portrait phone the view was ~385 map px wide, so a foe noticed No.37 (250 px) before it was on screen. Now the camera backs off
     until PVIEW px each side of No.37 are visible (330 px fog reveal + half a foe), whatever the screen shape. Badges and characters get part of the size back (ui / as) */
  const d0=phone?1300:1650;CAM.dist=d0;CAM.ui=CAM.as=PP.zk=1;if(fw>fh&&O.zoom>1){/* TUM 23 Dec: PC sees more of the map; badges and characters get part of the size back */const z=O.zoom;CAM.dist=d0*z;PP.zk=z;CAM.ui=1+(z-1)*.6;CAM.as=1+(z-1)*.2}
  if(fh>fw){const base=d0*1.05,D=Math.max(base,Math.min(3300,PVIEW/(Math.tan(FOV*Math.PI/360)*cam.aspect)));CAM.dist=D;PP.zk=D/base;CAM.ui=1+(D/base-1)*.6;CAM.as=1+(D/base-1)*.2}};
 const v3=new Vector3();
 function project(mx,my,y){v3.set(wx(mx),y,wz(my)).project(cam);return[(v3.x*.5+.5)*fw,(-v3.y*.5+.5)*fh,v3.z<1]}
 function pick(sx,sy){/* screen px (field) -> map px, ray against the ground height at the hero */const nx=sx/fw*2-1,ny=-(sy/fh*2-1);const p=new Vector3(nx,ny,.5).unproject(cam).sub(cam.position).normalize();
  const gy=CAM.gy||0,t=(gy-cam.position.y)/p.y;if(!(t>0))return null;return[cam.position.x+p.x*t+WS[0]/2,cam.position.z+p.z*t+WS[1]/2]}
 /* ---- lava FX passes (?lava=1): mirrored props for reflections (quarter res) + WakeField in map space */
 const LFR={};
 function lfxSetup(){if(!LF.on)return;const t=tex(O.lavaDist);t.colorSpace='';U.uLD.value=t;U.uFX.value=1;
  const posts=[];if(O.fortress){const [fx,fy]=O.fortress;posts.push([fx-95,fy+40,95],[fx+95,fy+40,95],[fx,fy+60,110])}
  (O.props||[]).filter(p=>p.k!=='rock'&&p.s>=80).sort((a,b)=>b.s-a.s).forEach(p=>{if(posts.length<12)posts.push([p.x,p.y,p.s*(p.k==='spire'?.22:.3)])});
  posts.forEach((q,i)=>U.uPosts.value[i].set(q[0],q[1],q[2],0));
  LFR.refl=new WebGLRenderTarget(1,1,{depthBuffer:true});U.uRefl.value=LFR.refl.texture;
  LFR.wake=new WebGLRenderTarget(Math.round(WS[0]/6),Math.round(WS[1]/6),{depthBuffer:false});U.uWake.value=LFR.wake.texture;
  LFR.wm=new ShaderMaterial({uniforms:{uP:{value:Array.from({length:40},()=>new Vector4())},uN:{value:0},uWS:{value:new Vector2(WS[0],WS[1])}},depthTest:false,depthWrite:false,
   vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',
   fragmentShader:`varying vec2 vU;uniform vec4 uP[40];uniform float uN;uniform vec2 uWS;
    float bl(float x){float u=1.-min(1.,x*x*.0625);u*=u;u*=u;u*=u;return u*u;}
    void main(){vec2 q=vec2(vU.x*uWS.x,(1.-vU.y)*uWS.y);float arm=0.,wash=0.;
     for(int i=0;i<40;i++){if(float(i)>=uN)break;vec4 P=uP[i];if(P.w<1.)continue;float d=length(q-P.xy),a=P.z,R=a*P.w*.38+5.;float fd=1.-smoothstep(.15,2.2,a);
      arm=max(arm,bl((d-R)/(4.+a*5.))*fd);wash=max(wash,bl(d/(9.+a*12.))*fd);}
     gl_FragColor=vec4(arm,wash,0.,1.);}`});
  LFR.qs=new Scene();const qm=new Mesh(new PlaneGeometry(2,2),LFR.wm);qm.frustumCulled=false;LFR.qs.add(qm);LFR.oc=new OrthographicCamera(-1,1,1,-1,0,1);
  if(O.lavaDbg){lfxDebug();window.__lfx={LF,LFR,U}}}
 function lfxDebug(){/* test tools: keys 1-6 toggle layers (5 = buoyancy: not used on lava), slider = before/after */
  const box=document.createElement('div');box.style.cssText='position:absolute;left:50%;bottom:8px;transform:translateX(-50%);z-index:50;background:rgba(10,6,12,.82);color:#ffe6b0;font:600 13px Kanit,sans-serif;padding:6px 12px;border-radius:10px;display:flex;gap:10px;align-items:center;pointer-events:auto';
  const lab=document.createElement('span');const sl=document.createElement('input');sl.type='range';sl.min=0;sl.max=100;sl.value=0;sl.style.width='180px';
  const on=[1,1,1,1,0,1],names=['1 สี/ลาย','2 ระลอก','3 เงาสะท้อน','4 ขอบเปลือก','5 -','6 รอยแยก'];
  const draw=()=>{lab.textContent=names.map((n,i)=>(on[i]?'●':'○')+n).join('  ');U.uLA.value.set(on[0],on[1],on[2],on[3]);U.uL6.value=on[5]};draw();
  sl.addEventListener('input',()=>{U.uWipe.value=sl.value/100});
  LF.keys=e=>{const k=+e.key;if(k>=1&&k<=6&&k!==5){on[k-1]^=1;draw()}};window.addEventListener('keydown',LF.keys);
  const t=document.createElement('span');t.textContent='ก่อน|หลัง';box.append(t,sl,lab);host.appendChild(box);LFR.dbg=box}
 function lfxFrame(H,dt){if(!LFR.wm)return;
  /* wake path: one point every 60 ms while moving over lava (speed in map px/s), 40 kept */
  LF.acc+=dt;if(LF.acc>=.06){const sp=LF.lx==null?0:Math.hypot(H.x-LF.lx,H.y-LF.ly)/LF.acc;LF.lx=H.x;LF.ly=H.y;LF.acc=0;
   LF.pts.unshift([H.x,H.y,T,sp>40&&lavaAt(H.x,H.y)>.45?sp:0]);if(LF.pts.length>40)LF.pts.length=40}
  const P=LFR.wm.uniforms.uP.value;let n=0,live=0;for(const q of LF.pts){const a=T-q[2];P[n].set(q[0],q[1],a,q[3]);if(q[3]>0&&a<2.4)live=1;n++}LFR.wm.uniforms.uN.value=n;
  if(live||LF.wl){LF.wl=live;R.setRenderTarget(LFR.wake);R.render(LFR.qs,LFR.oc)}
  /* reflections: props mirrored about the lava level, same camera, quarter res */
  const v=new Vector2();R.getDrawingBufferSize(v);U.uRes.value.copy(v);
  if(U.uLA.value.z>.5){const w=Math.max(1,v.x>>2),h=Math.max(1,v.y>>2);if(LFR.refl.width!==w||LFR.refl.height!==h)LFR.refl.setSize(w,h);
   const hid=[];S.children.forEach(o=>{if(o!==props3&&!o.isLight&&o.visible){o.visible=false;hid.push(o)}});const bg=S.background;S.background=null;
   const cc=new Color();R.getClearColor(cc);const ca=R.getClearAlpha();const su=R.shadowMap.autoUpdate;R.shadowMap.autoUpdate=false;
   props3.scale.y=-1;props3.position.y=2*LF.LY;cam.layers.set(0);R.setRenderTarget(LFR.refl);R.setClearColor(0x000000,0);R.clear();R.render(S,cam);
   props3.scale.y=1;props3.position.y=0;R.setClearColor(cc,ca);R.shadowMap.autoUpdate=su;S.background=bg;hid.forEach(o=>o.visible=true)}
  R.setRenderTarget(null)}

 /* ---- stars carried out of a fight + scene lights (TUM 23 Dec, PR star-light; game side js/src/39z-starlight.js) ---- */
 /* a star is a ball of light, not a drawn star (TUM 23 Dec): white-hot core + slim four-point twinkle (the same shape as the stars in the fight), a breathing gold-to-blue halo, and dust that drifts off it */
 function mkStars(){const haloT=canvasTex(128,128,g=>{const im=g.createImageData(128,128),d=im.data;for(let y=0;y<128;y++)for(let x=0;x<128;x++){const r=Math.hypot(x-63.5,y-63.5)/64,f=Math.max(0,1-r),i=(y*128+x)*4,w=Math.exp(-r*r*14);d[i]=170+85*w;d[i+1]=110+70*w;d[i+2]=190-120*w;d[i+3]=255*f*f*(.75*Math.exp(-r*r*13)+.1*f)}g.putImageData(im,0,0)});
  const coreT=canvasTex(128,128,g=>{const im=g.createImageData(128,128),d=im.data;for(let y=0;y<128;y++)for(let x=0;x<128;x++){const u=Math.abs(x-63.5)/64,v=Math.abs(y-63.5)/64,r=Math.hypot(u,v),fade=Math.max(0,1-r),ball=Math.exp(-r*r*24),tw=Math.exp(-Math.pow(u*v,.5)*11)*fade*fade*.95,k=Math.min(1,ball*1.25+tw),w=Math.min(1,Math.exp(-r*r*70)*1.15),i=(y*128+x)*4;
    d[i]=255;d[i+1]=188+67*w;d[i+2]=78+177*w;d[i+3]=255*k}g.putImageData(im,0,0)});
  const mat=(map,op)=>new SpriteMaterial({map,transparent:true,depthWrite:false,blending:AdditiveBlending,opacity:op}),MH=mat(haloT,.64),MC=[0,1,2,3].map(()=>mat(coreT,1));/* shared: four twinkle phases, all stars share 5 materials */
  const spr=()=>{const g=new Group(),h=new Sprite(MH),c=new Sprite(MC[spr.n=((spr.n||0)+1)%4]);g.add(h,c);g.visible=false;g.userData={h,c,f:Math.random()*6.28};S.add(g);return g};
  const N=phone?90:150,dg=new BufferGeometry(),dp=new Float32Array(N*3).fill(-9999),dc=new Float32Array(N*3);dg.setAttribute('position',new Float32BufferAttribute(dp,3));dg.setAttribute('color',new Float32BufferAttribute(dc,3));
  const dust=new Points(dg,new PointsMaterial({map:haloT,size:phone?17:15,vertexColors:true,transparent:true,depthWrite:false,blending:AdditiveBlending,sizeAttenuation:true}));dust.frustumCulled=false;S.add(dust);const D={g:dg,i:0,p:Array.from({length:N},()=>({l:0}))};
  const L=new PointLight('#ffd08a',0,600,1);if(!phone)S.add(L);/* phones: the pools in the ground shader are enough, one light less for every surface */
  return{L,MC,D,held:Array.from({length:3},spr),hn:0,em:0}}
 /* size + twinkle of one star */
 const lnStar=(m,w)=>{const u=m.userData,tw=.5+.5*Math.sin(T*4.2+u.f),gl=Math.pow(Math.max(0,Math.sin(T*1.15+u.f*2.3)),14);w*=CAM.as;u.h.scale.setScalar(w*(1.8+.35*tw));u.c.scale.setScalar(w*(1.4+.2*tw+.7*gl))};
 const lnDust=(x,y,z,sp,up,life,sz)=>{const D=STV.D,p=D.p[D.i=(D.i+1)%D.p.length],a=Math.random()*6.283,q=sp*(.3+.7*Math.random());p.x=x;p.y=y;p.z=z;p.vx=Math.cos(a)*q;p.vz=Math.sin(a)*q;p.vy=up*(.5+Math.random());p.l=p.L=life*(.6+.4*Math.random());p.b=Math.random()<.35;p.k=sz||1};

 function stepStars(st,H,hy,dt){const V=STV,X=wx(H.x),Z=wz(H.y),ln={n:Math.min(3,st.stars||0)};
  V.L.position.set(X,hy+130,Z);V.L.distance=(190+58*ln.n)*1.5;V.L.intensity=34.4*ln.n;V.MC.forEach((m,i)=>m.rotation=.22*Math.sin(T*.7+i*1.6));V.em+=dt;const puff=V.em>.05;if(puff)V.em=0;
  /* a star gained flies in from above and joins the ring */
  if(ln.n>V.hn)for(let i=V.hn;i<ln.n;i++){const u=V.held[i].userData;u.u=-.09*(i-V.hn);u.sx=X+(Math.random()-.5)*160;u.sz=Z-120;u.sy=hy+420;for(let k=0;k<9;k++)lnDust(u.sx,u.sy,u.sz,120,60,.7,1.4)}V.hn=ln.n;
  V.held.forEach((m,i)=>{m.visible=i<ln.n;if(!m.visible)return;const a=T*1.5+i*6.2832/Math.max(1,ln.n),u=m.userData,ox=X+Math.cos(a)*104,oy=hy+76+Math.sin(T*3+i)*5,oz=Z+Math.sin(a)*92;
   if(u.u<1){u.u+=dt*1.9;const e=Math.max(0,Math.min(1,u.u)),k=e*e*(3-2*e);m.position.set(u.sx+(ox-u.sx)*k,u.sy+(oy-u.sy)*k+Math.sin(k*3.1416)*70,u.sz+(oz-u.sz)*k);lnStar(m,46+26*(1-k));if(u.u>=1)for(let q=0;q<6;q++)lnDust(ox,oy,oz,90,30,.5,1.2)}
   else{m.position.set(ox,oy,oz);lnStar(m,46)}if(puff&&Math.random()<.55)lnDust(m.position.x,m.position.y,m.position.z,10,14,.75)});
  U.uSt.value.forEach((v,i)=>{const m=V.held[i];if(i<ln.n)v.set(m.position.x,m.position.z,.85+.15*Math.sin(T*4.2+m.userData.f));else v.z=0});
  {const P=V.D.g.attributes.position,C=V.D.g.attributes.color;V.D.p.forEach((p,i)=>{if(!(p.l>0)){C.setXYZ(i,0,0,0);return}p.l-=dt;p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vx*=1-1.5*dt;p.vz*=1-1.5*dt;const k=Math.max(0,p.l/p.L)*p.k*(.75+.25*Math.sin(T*22+i));P.setXYZ(i,p.x,p.y,p.z);p.b?C.setXYZ(i,.6*k,.8*k,k):C.setXYZ(i,k,.84*k,.5*k)});P.needsUpdate=C.needsUpdate=true}}

 /* every steady light of the map: [x, y, radius, rgb]. Baked again only when one goes out (fire used, chest opened, wall down) */
 const LGC={rest:[270,'255,150,62'],rift:[250,'70,170,255'],core:[300,'190,110,255'],chest:[130,'255,200,90'],crew:[190,'255,205,110']};let LGT=[],lgKey='',lgCv=null;
 function bakeLights(st){const ob=st.objs.filter(o=>LGC[o.t]&&!o.done),wl=walls.filter((w,i)=>!(st.walls&&st.walls[i]&&st.walls[i].open)),cut=st.tr&&st.tr.gone||{},key=ob.map(o=>o.id).join()+'|'+wl.map(w=>w.wy).join()+'|'+Object.keys(cut).length;if(key===lgKey)return;lgKey=key;
  LGT=ob.map(o=>({x:o.x,y:o.y,r:LGC[o.t][0],c:LGC[o.t][1],k:TH&&o.t==='chest'?.35:1}));(O.props||[]).forEach((p,pi)=>{if(cut[pi]!=null)return;if(p.k==='hut')LGT.push({x:p.x,y:p.y+p.s*.7,r:p.s*1.7,c:'255,176,92',k:.8});if(p.k==='crystal'&&p.s>=60)LGT.push({x:p.x,y:p.y,r:70+p.s*.85,c:p.c==='o'?'255,140,50':'140,84,255',k:Math.min(.85,.4+p.s/500)})});
  if(O.fortress)LGT.push({x:O.fortress[0],y:O.fortress[1]+110,r:430,c:TH?TH.fort:'255,62,30',k:TH?.5:.8});
  const w=320,h=Math.round(w*WS[1]/WS[0]),q=w/WS[0];if(!lgCv){lgCv=document.createElement('canvas');lgCv.width=w;lgCv.height=h;U.uGl.value=new CanvasTexture(lgCv)}const g=lgCv.getContext('2d');g.globalCompositeOperation='source-over';g.fillStyle='#000';g.fillRect(0,0,w,h);g.globalCompositeOperation='lighter';
  const fade=(G,c,k)=>{for(let i=0;i<=8;i++){const t=i/8,a=k*Math.pow(1-t,2)*(1+t*.8);G.addColorStop(t,`rgba(${c},${a.toFixed(3)})`)}};
  for(const l of LGT){const x=l.x*q,y=l.y*q,r=l.r*q,G=g.createRadialGradient(x,y,0,x,y,r);fade(G,l.c,l.k);g.fillStyle=G;g.fillRect(x-r,y-r,r*2,r*2)}
  for(const m of wl)for(const s of [-1,1]){const y=m.wy*q,r=210*q,G=g.createLinearGradient(0,y,0,y+s*r);fade(G,TH?TH.wall:'255,112,38',TH?.3:.75);g.fillStyle=G;g.fillRect(0,s<0?y-r:y,w,r)}
  U.uGl.value.needsUpdate=true;U.uGlOn.value=1}
 /* which light throws this figure's shadow: the stars round No.37 or the strongest steady one. It fades out before it changes sides */
 function castLight(a,o,H,n,vis,dt){let b=null,bk=0;if(vis&&!o.done){if(n&&o!==H){bk=(.45+.15*n)*Math.max(0,Math.min(1,(230+57*n-Math.hypot(o.x-H.x,o.y-H.y))/150));b=H}
   for(const l of LGT){const d=Math.hypot(o.x-l.x,o.y-l.y),k=.85*l.k*Math.max(0,Math.min(1,(l.r*1.15-d)/(l.r*.6)))*Math.min(1,d/40);if(k>bk){bk=k;b=l}}}
  if(a.ls!==b&&!(a.lk>.03)){a.ls=b;a.lk=0}const to=a.ls===b?bk:0;a.lk=(a.lk||0)+(to-(a.lk||0))*Math.min(1,dt*9);ltShadow(a,{x:o.x,y:o.y,sh:a.ls&&a.lk>.02?a.lk:0},a.ls||H,a.ls===H?230+57*n:a.ls?a.ls.r:300)}
 /* the shadow lies on the real ground: a small grid whose points sit on the height map, foot at the figure, away from the light, longer the further the light is */
 const SHN=9;function ltShadow(a,o,H,R1){let m=a.shd;if(!o.sh||WW&&!WW.land(o.x,o.y)){if(m)m.visible=false;return}if(!m){m=a.shd=new Mesh(new PlaneGeometry(1,1,4,SHN-1),new ShaderMaterial({uniforms:{tM:{value:null},uK:{value:0}},transparent:true,depthWrite:false,side:DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,polygonOffsetUnits:-6,
    vertexShader:FIRE_V,fragmentShader:`varying vec2 vU;uniform sampler2D tM;uniform float uK;float al(vec2 o){return texture2D(tM,clamp(vU+o,0.,1.)).a;}
     void main(){float s=.006+.02*vU.y;float a=(al(vec2(s,0.))+al(vec2(-s,0.))+al(vec2(0.,s))+al(vec2(0.,-s))+al(vec2(0.)))*.2;gl_FragColor=vec4(.012,.0,.03,a*.9*uK*(1.-.55*vU.y*vU.y));}`}));m.frustumCulled=false;m.renderOrder=2;S.add(m)}
  const t=a.m.material.map;m.visible=!!t;if(!t)return;m.material.uniforms.tM.value=t;m.material.uniforms.uK.value=o.sh;
  const dx=o.x-H.x,dy=o.y-H.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d,hh=a.hh||a.w,ls=hh*(.8+1.3*Math.min(1.2,d/R1)),p=m.geometry.attributes.position,uv=m.geometry.attributes.uv;
  for(let i=0;i<p.count;i++){const q=uv.getY(i),c=(uv.getX(i)-.5)*a.w*(1+.35*q),mx=o.x+ux*(q*ls-14)-uy*c,my=o.y+uy*(q*ls-14)+ux*c;p.setXYZ(i,wx(mx),hAt(mx,my)+9,wz(my))}p.needsUpdate=true}
 let T=0,FGX=null,TRX=null;
 function frame(st){const dt=Math.min(.05,st.dt||0);T+=dt||.016;U.uT.value=T;
  if(O.wild&&hlgData){if(!TRX)TRX=terrainFx({S,hAt,wx,wz,WS,PR,crysM,rockM,U,smokeT,glowTex,canvasTex,phone,low,kind:i=>O.props[i].k,size:i=>O.props[i].s});if(!TRX.w){TRX.w=1;TRX.warm()}TRX.tick(st.tr,dt,st.hero,st.objs,CAM.as)}
  const H=st.hero;let hy=hAt(H.x,H.y);if(WW){CAM.hy=CAM.hy==null?hy:CAM.hy+(hy-CAM.hy)*Math.min(1,dt*7);hy=CAM.hy;hemi.intensity=hemi0*(1+.45*WW.step(T,dt,H,hy,st))}/* island edges are steps: glide over them */CAM.gy=hy;
  /* hero: flat sprite hovering, faces flight direction, banks when turning */
  {const z=hero.z;if(z.lx==null){z.lx=H.x;z.ly=H.y}const ivx=dt>0?(H.x-z.lx)/dt:0,ivy=dt>0?(H.y-z.ly)/dt:0;z.lx=H.x;z.ly=H.y;z.vx+=(ivx-z.vx)*Math.min(1,dt*8);z.vy+=(ivy-z.vy)*Math.min(1,dt*8);
   const sn=Math.min(1,Math.hypot(z.vx,z.vy)/480),sm=/c37_top\/(sl\d)\.webp/.exec(H.src||'');let key,fade,bank='c';
   if(sm){key=sm[1];fade=32;const f=+key[2];if(f!==z.sf){if(z.sf>=2&&z.sf<=5){const m=hero.ai[z.ai++%4];m.material.map=hero.m.material.map;m.visible=true;m.userData={l:0};m.position.copy(hero.m.position);m.quaternion.copy(hero.m.quaternion);m.position.y+=1}z.sf=f}}
   else{z.sf=-1;z.ha+=dt*1000*(1+sn*.45);if(z.ha>=95){z.ha=0;z.hi=(z.hi+1)%4}let fi=z.hi;const vx=z.vx;if(vx<-330){fi=5;bank='l'}else if(vx<-130){fi=4;bank='l'}else if(vx>330){fi=7;bank='r'}else if(vx>130){fi=6;bank='r'}key='fl'+fi;fade=16}
   if(key!==z.ck){const src='art/heroes/c37_top/'+key+'.webp',t=tex(src);if(TEX[src]&&TEX[src].ready){if(z.ck){hero.mp.material.map=hero.m.material.map;hero.mp.material.needsUpdate=true;z.bl=0}z.ck=key;hero.src=src;hero.m.material.map=t;hero.m.material.normalMap=heroNm(src);hero.m.material.needsUpdate=true}}
   z.bl=Math.min(1,z.bl+dt*fade);hero.mp.material.opacity=1-z.bl;hero.mp.visible=z.bl<1;
   const tr=bank==='c'?Math.max(-.08,Math.min(.08,z.vx*.00025)):Math.max(-.07,Math.min(.07,(z.vx-(bank==='l'?-230:230))*.00012));z.roll+=(tr-z.roll)*Math.min(1,dt*10);
   z.sq+=(Math.max(-.03,Math.min(.055,Math.max(0,-z.vy/600)*.055))-z.sq)*Math.min(1,dt*9);z.sn=sn;z.bank=bank;
   for(const m of hero.ai){if(!m.visible)continue;m.userData.l+=dt;m.material.opacity=.26*(1-m.userData.l/.16);if(m.userData.l>=.16)m.visible=false}}
  const bob=Math.sin(T*3.1)*5,alt=hy+62+bob+(H.dash?10:0)+(TRX?TRX.lift():0);hero.g.position.set(wx(H.x),alt,wz(H.y));
  /* TUM 21 Dec: flying toward the camera looked squashed (sprite lay flat and tipped away). Now the top-down sprite spins in its own plane to the heading
     and the plane always leans toward the camera by the same amount, whatever the heading, so No.37 keeps the same proportions in every direction */
  hero.g.rotation.set(0,-(H.ang||0),0);hero.m.position.copy(hero.g.position);{/* TUM 21 Dec round 2: lying sideways still read as stretched. HD-2D rule: the character stays head-up on screen and only leans into the turn (max ~30deg) */
   const a=H.ang||0,ln=Math.sin(a)*.22;hero.lean=(hero.lean||0)+(ln-(hero.lean||0))*Math.min(1,dt*10);hero.m.rotation.set(-Math.PI/2+(phone?.62:.58),0,-hero.lean-hero.z.roll*2);hero.m.scale.set((1-hero.z.sq*.5)*CAM.as,(1+hero.z.sq)*CAM.as,1)}
  {const tl=H.dash?210:H.mv?135:72,tw=H.dash?30:24;/* TUM 22 Dec: plumes follow the steering like the fight (sprZG): they blow against the flight (angle from the smoothed velocity),
       sit on the nozzles of the current bank pose, and get longer when climbing */
   const z=hero.z,bk=z.bank||'c',ex=-z.vx*.0018+(bk==='l'?.42:bk==='r'?-.42:0),ey=1-z.vy*.001,ja=Math.max(-1.05,Math.min(1.05,Math.atan2(ex,Math.max(.15,ey)))),lift=1+Math.max(0,-z.vy/480)*.5,
     NZ={c:[[0,0],[0,0]],l:[[6.7,-.8],[5,5.9]],r:[[-5,5.9],[-6.7,-.8]]}[bk];
   hero.jets.forEach((j,ji)=>{const u=j.userData;if(u.bx==null){u.bx=j.position.x;u.by=j.position.y;u.r0=j.rotation.z}u.ja=(u.ja||0)+(ja-(u.ja||0))*Math.min(1,dt*9);j.rotation.z=u.r0*(bk==='c'?1:.4)+u.ja;
     const n=NZ[ji];j.position.x+=(u.bx+n[0]-j.position.x)*Math.min(1,dt*14);j.position.y+=(u.by+n[1]-j.position.y)*Math.min(1,dt*14)});
   for(const j of hero.jets){const u=j.userData;u.len+=(tl*lift-u.len)*Math.min(1,dt*11);u.w=(u.w||24)+(tw-(u.w||24))*Math.min(1,dt*11);const f=Math.sin((T+u.ph*.09)*Math.PI/.09);j.scale.set(u.w*(1+.06*f),u.len*(1-.08*f),1);j.material.opacity=.91+.09*f;j.visible=hero.m.visible}}
   {const z=hero.z,rate=(30+z.sn*70+(H.slash>0?40:0))*(H.dash?1.6:1);z.acc+=rate*dt;const vl=Math.hypot(z.vx,z.vy)||1;
    while(z.acc>=1&&hero.pt.length){z.acc--;const p=hero.pt.find(q=>q.l>=q.mx);if(!p)break;const j=hero.jets[(Math.random()*2)|0];j.updateMatrixWorld();swV.set((Math.random()-.5)*6,-10,1);j.localToWorld(swV);
     const sp=180+z.sn*320+Math.random()*120;p.m.position.copy(swV);p.vx=-z.vx/vl*sp*(.3+.7*z.sn)+(Math.random()-.5)*60;p.vz=(-z.vy/vl*sp*(.3+.7*z.sn))+(z.sn<.2?60:0)+(Math.random()-.5)*60;p.vy=-30-Math.random()*40;p.l=0;p.mx=.22+Math.random()*.24+z.sn*.12;p.m.visible=true}
    for(const p of hero.pt){if(p.l>=p.mx){p.m.visible=false;continue}p.l+=dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;const k=1-p.l/p.mx;p.m.material.opacity=.8*k;p.m.scale.set(4+3*k,14+18*z.sn*k,1)}}
   hero.blob.position.set(wx(H.x),hy+1.5,wz(H.y));hero.blob.scale.setScalar(1-.15*Math.sin(T*3.1));
  hero.m.updateMatrixWorld();swV.set(55,40,30);hero.m.localToWorld(swV);heroLight.position.copy(swV);{const b=H.slash>0?110+330*H.slash:H.dash?150:110+10*Math.sin(T*5.3);if(hero.cut){const n=performance.now();hero.rt=Math.min(.05,(n-(hero.rn||n))/1000);hero.rn=n;/* real time: the map clock (dt) stands still from the moment a hit lands */hero.cut.tick(hero.rt,H.slash||0,hero.g.position,H.ang||0,CAM.as)}heroLight.intensity=low?0:(hero.cut?hero.cut.light(heroLight,b):b)*LI}
   swV.set(-4,-70,10);hero.m.localToWorld(swV);jetLight.position.copy(swV);jetLight.intensity=low?0:(H.dash?330:H.mv?240:170)*(.92+.08*Math.sin(T*70))*LI;
  hero.cr.visible=!hero.cut;hero.cr.material.opacity=H.slash>0?Math.min(1,H.slash*3):0;hero.cr.scale.setScalar(.8+.4*(1-H.slash));hero.cr.position.z=-70;
  hero.you.visible=!!H.you;hero.you.scale.set(hero.youA*30*CAM.ui,30*CAM.ui,1);hero.you.position.set(wx(H.x),alt+(phone?118*CAM.as+15*CAM.ui:100)+Math.sin(T*6)*5,wz(H.y)+(phone?-30:20));/* clear of her head */
  if(STV&&ready>=1&&(hlgData||WW)){bakeLights(st);stepStars(st,H,hy,dt);castLight(hero.sh||(hero.sh={m:hero.m,w:150,hh:150}),H,H,0,true,dt)}
  /* actors */const seenIds={};
  for(const o of st.objs){seenIds[o.id]=1;let a=act[o.id];if(!a)a=act[o.id]=mkAct(o);a.o=o;if(a.mech){(a.mech.wc?stepWing:stepMech)(a.mech,o,H,dt);continue}const gy=hAt(o.x,o.y),vis=!o.hide;if(a.mdl&&a.mdl.userData.dy!=null)a.mdl.position.y=gy+a.mdl.userData.dy;a.g.visible=vis;if(a.blob)a.blob.visible=vis&&!o.done;
   if(STV&&a.m&&(hlgData||WW))castLight(a,o,H,Math.min(3,st.stars||0),vis,dt);
   if(a.m){if(a.src!==o.img){a.src=o.img;tex(o.img,t=>{if(a.src!==o.img)return;a.m.material.map=t;a.m.material.normalMap=nmFromImg(o.img);a.m.material.needsUpdate=true;const ar=t.image.height/t.image.width;a.hh=a.w*ar})}
    const hh=(a.hh||a.w)*CAM.as,b=Math.sin(T*2.4+o.id)*6;a.m.position.set(0,hh*.5+8+b,0);a.m.rotation.set(-.32,CAM.yaw,o.dz>0?Math.sin(T*6)*.17:0);a.m.scale.set(a.w*CAM.as*(o.fl?-1:1),hh,1);
    if(hero.hx){if(o.hit>0&&!a.ht)hero.hx.hit(a,o.hit,H.ang||0,CAM.yaw,hero.cut.wait);a.ht=o.hit>0;const f=hero.hx.flash(a),q=hero.hx.push(a)*(o.hit>1?7:13);a.m.material.emissive.setRGB(f*.10,f*.26,f*.46);a.m.position.x+=hero.hx.dir.x*q;a.m.position.y+=hero.hx.dir.y*q}
    else a.m.material.emissive.setScalar(o.hit>0?1:0);a.g.position.set(wx(o.x),gy+(o.lift||0)+(TRX?TRX.waveH(o.x,o.y)*.9:0),wz(o.y));a.blob.position.set(wx(o.x),gy+1.5,wz(o.y));
    if(a.bd){const k=o.al?'alert':o.sl&&o.ic?'sk'+o.ic:o.seal?'lock':'';a.bd.visible=!!k&&vis;if(k&&a.bk!==k){a.bk=k;a.bd.material.map=k==='alert'?icon('alert'):k==='lock'?icon('lock'):skTex(o.ic);a.bd.material.needsUpdate=true}
     a.bd.scale.set(52*CAM.ui,52*CAM.ui,1);a.bd.position.set(0,hh+4+26*CAM.ui+b+(o.al?Math.abs(Math.sin(T*8))*10:0),0)}
    }
   if(a.s){a.s.visible=!o.done;a.g.position.set(wx(o.x),gy+46+Math.sin(T*2+o.id*1.7)*8,wz(o.y));a.s.rotation.y=T*.6+o.id;a.blob.position.set(wx(o.x),gy+1.5,wz(o.y));a.blob.scale.setScalar(.85+.15*Math.sin(T*2+o.id*1.7))}
   if(o.t==='rest'){a.g.position.set(wx(o.x),gy,wz(o.y));a.ic.scale.set(64*CAM.ui,64*CAM.ui,1);a.ic.position.y=110+Math.sin(T*2)*5;a.ic.material.opacity=o.done?.35:1;if(a.mdl){a.mdl.visible=vis;a.mdl.userData.fl.forEach((f,i)=>{const k=o.done?.3:1;f.scale.set(22*k,(40+Math.sin(T*9+i*2)*8)*k,1)})}}
   if(o.t==='crew'){a.g.position.set(wx(o.x),gy,wz(o.y));a.ic.scale.set(64*CAM.ui,64*CAM.ui,1);a.ic.position.y=150+Math.sin(T*2)*5;a.ic.visible=!o.done;if(a.mdl){a.mdl.visible=vis;if(a.mdl.userData.wk){if(vis)wreckTick(a.mdl,T,o.done);a.ic.position.y+=60}else a.mdl.userData.door.rotation.y=o.done?-1.9:0}a.blob.position.set(wx(o.x),gy+1.5,wz(o.y))}
   if(o.t==='chest'&&a.mdl){a.mdl.visible=!o.done&&vis;a.blob.position.set(wx(o.x),gy+1.5,wz(o.y));a.blob.visible=a.mdl.visible}
   if(o.t==='rift'&&a.mdl){a.mdl.userData.disc.material.uniforms.uDim.value=o.done?1:0;a.mdl.userData.pl.material.opacity=o.done?.25:1;a.mdl.visible=vis}
   if(o.t==='core'&&a.mdl){a.mdl.visible=vis;const k=o.done?.45:1+.05*Math.sin(T*3);a.mdl.scale.set(k,o.done?.5:k,k);a.mdl.userData.pl.material.opacity=o.done?0:.75+.25*Math.sin(T*3)}
   if(o.t==='boss'){if(a.face!==o.img){a.face=o.img;a.ic.material.map=faceTex(o.img);a.ic.material.needsUpdate=true}a.g.position.set(wx(o.x),gy+(!WW&&st.objs.some(q=>q.rm)?330:150)+Math.sin(T*1.6)*6,wz(o.y));a.lk.visible=!!o.lock;/* the giant stands in front of the gate: no badge over it */a.g.visible=vis&&(!!WW||!st.objs.some(q=>q.rm&&!q.done))}}
  if(WW){hero.blob.visible=WW.land(H.x,H.y);for(const id in act){const a=act[id];if(a.blob&&a.blob.visible&&!WW.land(a.o.x,a.o.y))a.blob.visible=false}}/* no shadow lies on open sky */
  for(const id in act)if(!seenIds[id])act[id].g.visible=false;if(hero.hx)hero.hx.tick(hero.rt,CAM.as);
  /* walls */walls.forEach((w,i)=>{const open=st.walls&&st.walls[i]&&st.walls[i].open;w.op+=((open?1:0)-w.op)*Math.min(1,dt*1.5);w.m.material.uniforms.uOpen.value=w.op;w.m.visible=w.op<.98;
   if(!WW)w.m.position.y=hAt(H.x,w.wy)*.3+70;
   const lab=st.walls&&st.walls[i]&&st.walls[i].label||'';if(lab!==w.key){w.key=lab;if(lab){const t=labelTex(lab,TH?TH.lab:['#5a1420','#2a0a10']);w.l.material.map=t;w.l.material.needsUpdate=true;{const k=phone?.028:.021;w.l.scale.set(t.userData.a*k,k,1)}}}
   w.l.visible=!!lab&&w.op<.5;w.l.position.set(CAM.fx,150,wz(w.wy))});
  stepSmoke(dt);seaT.offset.set(T*.004,T*.0025);
  /* embers drift up around the hero */if(NE){const p=eg.attributes.position;for(let i=0;i<NE;i++){let y=p.getY(i)+ev[i]*dt;if(y>420)y=0;p.setY(i,y)}p.needsUpdate=true;embers.position.set(wx(H.x),hy,wz(H.y))}
  /* camera: follow with lag, small yaw from sideways speed, FOV kick on dash; phone keeps the hero in the band between the top bar and the bottom sheet */
  /* keep the view inside the painted map (the plain beyond its edges is only for tilted corners) */const ex=fw>fh?Math.max(380,Math.min(WS[0]*.42,CAM.dist*Math.tan(FOV*Math.PI/360)*cam.aspect*.78)):210/* portrait: 330 left No.37 off screen at the map's side edges */,ez=fh>fw?600:430;
  const tx=Math.max(wx(ex),Math.min(wx(WS[0]-ex),wx(H.x))),tz=Math.min(wz(WS[1]-ez),wz(H.y)-(phone?40:70));if(!CAM.init){CAM.fx=tx;CAM.fz=tz;CAM.init=1}
  /* the giant (Red Machine): lift the view a little when near it; during its rise the camera leaves No.37 and backs off until the whole robot fits */
  const mech=st.objs.find(o=>o.rm),cin=st.cine||0;CAM.cn=(CAM.cn||0)+(cin-(CAM.cn||0))*Math.min(1,dt*5.5);const cn=CAM.cn,near=Math.max(mech?Math.max(0,1-Math.hypot(H.x-mech.x,H.y-mech.y)/760):0,WW&&O.fortress?Math.max(0,1-Math.hypot(H.x-O.fortress[0],H.y-O.fortress[1])/820)*.8:0);/* Zephyra: the view lifts to show the whole windmill */let gx=tx,gz=tz-Math.min(1,near*1.8)*(fh>fw?170:365)*(mech&&mech.done?.6:1);if(mech&&cn>.001){gx+=(wx(mech.x)-gx)*cn;gz+=(wz(mech.y)-(fh>fw?250:270)-gz)*cn}
  const k=Math.min(1,dt*5);const pvx=(tx-CAM.fx);CAM.fx+=(gx-CAM.fx)*k;CAM.fz+=(gz-CAM.fz)*k;CAM.vx+=((dt>0?pvx/Math.max(dt,.016):0)-CAM.vx)*Math.min(1,dt*3);
  CAM.yaw+=(Math.max(-.16,Math.min(.16,-CAM.vx*.0009))-CAM.yaw)*Math.min(1,dt*2.5);
  const fovT=FOV+(H.dash?5:0);cam.fov+=(fovT-cam.fov)*Math.min(1,dt*6);
  const D=CAM.dist*(1+.12*cn+(fh>fw?0:.15*Math.min(1,near*1.8)*(1-cn))),pt=CAM.pitch;const sh=st.shake||0,sx=sh*Math.sin(T*61),sy=sh*Math.sin(T*47+1);cam.position.set(CAM.fx+sx+Math.sin(CAM.yaw)*Math.cos(pt)*D,hy+sy+Math.sin(pt)*D,CAM.fz+Math.cos(CAM.yaw)*Math.cos(pt)*D);
  cam.up.set(Math.sin(-CAM.yaw*.25),1,0);cam.lookAt(CAM.fx+sx,hy+20+sy,CAM.fz);
  if(st.safe&&fh>0){const c=(st.safe[0]+st.safe[1])/2,off=(fh*.5-c);CAM.off+=(off-CAM.off)*Math.min(1,dt>0?dt*8:1);cam.setViewOffset(fw,fh,0,CAM.off,fw,fh)}else cam.clearViewOffset();
  cam.updateProjectionMatrix();
  S.fog.near=D*.8;S.fog.far=D*2.3;PP.focus=cam.position.distanceTo(hero.g.position);if(mech&&(cn>.01||near>.2))PP.focus+=(cam.position.distanceTo(act[mech.id].mech.G.position)-60-PP.focus)*Math.min(1,cn+near*.6);
  sun.position.set(CAM.fx-900,hy+780,CAM.fz-380);/* low evening sun = long shadows that show the relief */sun.target.position.set(CAM.fx,hy,CAM.fz-120);
  if(WW&&(st.fg||FGX)){if(!FGX)FGX=forgeFx({S,hAt,wx,wz,noise:WW.noise});FGX(st.fg,dt)}/* map trials (?loop=1, ?under=1) */
  if(WM.s<3&&!warmStep(H,dt))return;/* nothing is drawn until every shader is ready */
  if(LF.on)lfxFrame(H,dt);
  draw()}
 const draw=()=>{if(PP.on){cam.layers.set(0);PP.render();cam.layers.set(1);R.autoClear=false;const bg=S.background;S.background=null;R.render(S,cam);S.background=bg;R.autoClear=true}else{cam.layers.enableAll();R.render(S,cam)}};
 /* ---- shaders ready before the map is shown (26 Dec 2026, iPad stutter) ----
    WebKit builds a shader in 0.2-0.4 s and three.js waits for it at the first draw, so every new kind of surface froze the map, and one more light (the lava wave)
    rebuilt all of them in one 3 s freeze in the middle of play. Now: wait for pictures + models, start all shaders at once without waiting for each one,
    also the set with the wave light on, then draw everything once, and only then lift the cover (ex3-boot). Never longer than WM.max. */
 const WM={s:0,t0:0,max:9000,q:[]},LAMPS=()=>TRX&&TRX.lamp||null;
 const warmList=(objs,rt,layer)=>{const had=new Set(R.info.programs);R.setRenderTarget(rt);if(layer<0)cam.layers.enableAll();else cam.layers.set(layer);R.compile({traverse:f=>objs.forEach(f),traverseVisible(){}},cam,S);R.info.programs.forEach(p=>{if(!had.has(p))WM.q.push(p)})};
 function warmStep(H,dt){const now=performance.now(),late=WM.t0&&now-WM.t0>WM.max;if(!WM.t0)WM.t0=now;
  if(WM.s===0){if(ready<2&&!WW&&!late)return false;const wait=ready<2||Object.values(TEX).some(e=>!e.ready&&!e.err)||Object.values(GLB).some(e=>!e.sc&&!e.err);if(wait&&now-WM.t0<WM.max*.5)return false;if(ready<2)return false;
   /* surfaces that only get their picture or their mesh once something happens */const hm=hero.m.material.map;for(const m of [hero.mp,...hero.ai])if(!m.material.map&&hm){m.material.map=hm;m.material.needsUpdate=true}if(hero.sh&&hm)ltShadow(hero.sh,{x:H.x,y:H.y,sh:.03},{x:H.x-60,y:H.y-60},300);
   const a=[],b=[],L=LAMPS();S.traverse(o=>{if(!(o.isMesh||o.isPoints||o.isLine||o.isSprite))return;(PP.on&&!(o.layers.mask&1)?b:a).push(o)});
   try{for(const on of L?[true,false]:[false]){if(L)L.visible=on;warmList(a,PP.on?PP.main:null,PP.on?0:-1)}
    if(PP.on){warmList(b,null,1);for(const [m,t] of PP.mats){const had=new Set(R.info.programs);PP.quad.material=m;R.setRenderTarget(t);R.compile(PP.qs,PP.oc);R.info.programs.forEach(p=>{if(!had.has(p))WM.q.push(p)})}}
   }catch(e){console.warn('ex3d warm',e);WM.q=[]}
   R.setRenderTarget(null);WM.s=1;return false}
  if(WM.s===1){WM.q=WM.q.filter(p=>!p.isReady());if(WM.q.length&&!late)return false;WM.s=2;return false}
  /* one real picture of everything, hidden things too: the graphics card finishes its own part and the shadow shaders get built */
  const hid=[],cul=[],L=LAMPS();S.traverse(o=>{if(o.isLight||o===S)return;if(!o.visible){o.visible=true;hid.push(o)}if(o.frustumCulled){o.frustumCulled=false;cul.push(o)}});
  try{if(L){L.visible=true;draw();L.visible=false}draw()}catch(e){console.warn('ex3d warm',e)}
  hid.forEach(o=>o.visible=false);cul.forEach(o=>o.frustumCulled=true);WM.s=3;WM.ms=Math.round(now-WM.t0);(O.onReady||(()=>{}))();return true}
 if(O.fog)setFog(O.fog.w,O.fog.h,O.fog.s);
 return{frame,resize,warming:()=>ready>=2&&WM.s<3,warmMs:()=>WM.ms,pick,project,setFog,hAt,land:(x,y)=>WW?WW.land(x,y):true,el:R.domElement,info:()=>R.info,destroy(){if(LF.keys)window.removeEventListener('keydown',LF.keys);if(LFR.dbg)LFR.dbg.remove();try{R.dispose();R.forceContextLoss()}catch(e){}R.domElement.remove()}}}
window.EX3D={mount,ok:(()=>{try{const c=document.createElement('canvas');return!!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})()};
