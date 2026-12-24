/* ZEPHYRA in 3D (planet 2, TUM 23 Dec 2026 "ทำดาวที่ 2 ให้เล่นได้ระดับเดียวกับดาวที่ 1"). Part of lib/ex3d.min.js, used by ex3d-src.js when the map has th:'wind'.
   Not a height map like Ignis: every island is its own floating rock (grass top, cliff sides that taper into the mist) above a turning sea of storm cloud.
   - islands come from a list in map px (EX3W.zephyra.isles); hAt() is worked out from the same list, so what you see is what you stand on
   - No.37 and everything else fly at level 0 or on the island top, never down into the clouds
   - windmill tower with turning sails, village huts with warm light, broken temples, prayer flags, rope bridges, grass that leans with the wind
   - wind roads: soft streams that wind between the islands up to the tower; lightning glows inside the clouds and now and then strikes the tower rod
   - st.gust (-1..1) = the planet's gust hazard: grass, flags, dust and sails all answer to it
   One 512 px noise picture drives clouds, mist, streams and storm walls (no fbm in the shaders): cheap on phones. */
import {RepeatWrapping,ShaderMaterial,Mesh,Group,PlaneGeometry,BufferGeometry,Float32BufferAttribute,CylinderGeometry,ConeGeometry,BoxGeometry,IcosahedronGeometry,
 MeshLambertMaterial,MeshBasicMaterial,InstancedMesh,Object3D,Color,Vector3,Vector4,DoubleSide,AdditiveBlending,Points,PointsMaterial,Sprite,SpriteMaterial,CatmullRomCurve3} from 'three';

export const WIND_LOOK={bg:'#33494f',fog:'#4d6c72',sky:'#b6dde0',gnd:'#2c3634',hemi:1.15,sun:'#fff0d2',sunI:2.7,la:'#a8efe6',lb:'#3a8f94',rock:['#5d5a55','#6c675f','#3d4a4e','#4d6065'],win:'#ffc26a',
 lab:['#1d4a52','#0e2329'],rift:'120,190,255',core:'120,245,225',wall:'120,225,215',fort:'120,235,235',crysC:['#8ff3e4','#1c8f8a'],
 cool:[.93,1,1.03],warm:[1.04,1.01,.93],unseen:.3};

export function windWorld(X){
 const {S,U,O,WS,low,phone,rnd,tex,lavaPatch,canvasTex,glow,props3}=X,A='art/maps/zephyra3d/';
 const wx=mx=>mx-WS[0]/2,wz=my=>my-WS[1]/2,ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
 const rep=n=>{const t=tex(A+n+'.webp');t.wrapS=t.wrapT=RepeatWrapping;return t};
 const nT=rep('cloud');nT.colorSpace='';const grassT=rep('grass'),cliffT=rep('cliff'),_=0;
 const V={uN:{value:nT},uC:{value:new Vector3()},uFl:{value:new Vector4(0,0,0,600)},uGust:{value:0},uSway:{value:0}};
 const F=O.fortress||[WS[0]/2,WS[1]*.2];V.uC.value.set(wx(F[0]),0,wz(F[1]));
 let wt=0/* wind time: runs faster in a gust */;

 /* ---- islands: [x, y, rx, ry, level] in map px ---- */
 const mk=(x,y,rx,ry,l,i,o)=>{const r=rnd(i*97+13),p=[r()*6.3,r()*6.3,r()*6.3,r()*6.3,r()*6.3];return{x,y,rx,ry,l,i,p,o,d:Math.max(150,Math.min(470,Math.min(rx,ry)*1.55))}};
 const isl=(O.isles||[]).map((q,i)=>mk(q[0],q[1],q[2],q[3],q[4],i));
 const Rt=(s,a)=>1+.12*Math.sin(2*a+s.p[0])+.08*Math.sin(3*a+s.p[1])+.055*Math.sin(5*a+s.p[2])+.03*Math.sin(11*a+s.p[3]);
 const qOf=(s,x,y)=>{const dx=(x-s.x)/s.rx,dy=(y-s.y)/s.ry,d=Math.hypot(dx,dy);return d<1e-4?0:d/Rt(s,Math.atan2(dy,dx))};
 const bump=(x,y)=>9*Math.sin(x*.017+1.3)*Math.cos(y*.021)+6*Math.sin(x*.041+y*.033)+3*Math.sin(x*.09-y*.07);
 const topY=(s,x,y,q)=>s.l+bump(x,y)*(1-q*q*.6)+10*(1-q)-(q>.86?16*Math.pow((q-.86)/.14,2):0);
 const land=(x,y,m)=>isl.some(s=>qOf(s,x,y)<(m||1));
 /* a place the map generator put over open sky (foes are spread apart, saves differ) gets its own stepping rock */
 (O.pads||[]).forEach((p,i)=>{if(!land(p[0],p[1],.8))isl.push(mk(p[0],p[1],p[2]||150,(p[2]||150)*.8,6+(i*7%16),60+i))});
 const inMap=isl.length;
 {/* scenery beyond the edges */const r=rnd(77);for(let i=0;i<(phone?14:22);i++){const sd=i%2?1:-1,big=r();isl.push(mk(sd<0?-240-r()*700:WS[0]+240+r()*700,-300+r()*(WS[1]+300),90+big*220,80+big*150,-150+r()*230,200+i,1))}
  for(let i=0;i<7;i++)isl.push(mk(r()*WS[0],-260-r()*700,120+r()*200,90+r()*120,-120+r()*260,300+i,1))}
 const hAt=(x,y)=>{let h=0;for(let i=0;i<inMap;i++){const s=isl[i],q=qOf(s,x,y);if(q>=1.3)continue;const v=q<1?topY(s,x,y,q):topY(s,x,y,1)*(1-ss(1,1.3,q));if(v>h)h=v}return h};

 /* top (smooth) + sides (faceted) of all islands in one mesh each */
 const isleMat=side=>{const m=lavaPatch(new MeshLambertMaterial({color:'#ffffff'}),U,'rock'),f=m.onBeforeCompile;
  m.onBeforeCompile=sh=>{f(sh);Object.assign(sh.uniforms,{uG:{value:grassT},uCl:{value:cliffT},uN:V.uN,uMist:{value:new Color('#3f5c62')}});
   /* past the edge of the map the haze goes on instead of ending in a straight line */sh.fragmentShader=sh.fragmentShader.replace('uFowOn*step(0.,fu.y)*step(fu.y,1.)*step(0.,fu.x)*step(fu.x,1.)','uFowOn');
   sh.vertexShader='attribute float aD;varying float vD;varying vec3 vNw;\n'+sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vD=aD;vNw=normal;');
   sh.fragmentShader='uniform sampler2D uG,uCl,uN;uniform vec3 uMist;varying float vD;varying vec3 vNw;\n'+sh.fragmentShader.replace('#include <map_fragment>',side?`
    vec3 an=abs(vNw);vec2 cu=an.x>an.z?vWp.zy:vWp.xy;vec3 ck=texture2D(uCl,cu*vec2(1./330.,1./250.)).rgb;float ln=texture2D(uN,vWp.xz*.0021).r;
    ck*=mix(vec3(1.18,1.12,1.02),vec3(.62,.72,.78),smoothstep(0.,.8,vD));
    /* grass hangs over the edge in uneven tongues, a dark line of shade right under it */
    float lip=texture2D(uN,vec2((vWp.x+vWp.z)*.006,.37)).g*.13+.015;vec3 gk=texture2D(uG,vWp.xz/300.+vWp.y*.004).rgb*.86;
    ck*=mix(.5,1.,smoothstep(lip,lip+.13,vD));diffuseColor.rgb*=mix(gk,ck,smoothstep(lip-.012,lip+.012,vD));`
    :`vec3 g1=texture2D(uG,vWp.xz/420.).rgb,g2=texture2D(uG,vWp.zx/1130.+.31).rgb;vec3 gk=mix(g1,g2,.4);float n1=texture2D(uN,vWp.xz*.0011).r,n2=texture2D(uN,vWp.xz*.0052).g;
    /* bare earth in patches + worn rim, so the top is not one flat green */
    float br=smoothstep(.56,.66,n1*.72+n2*.28);vec3 dk=texture2D(uCl,vWp.xz/380.).rgb*vec3(1.22,1.13,.95);
    gk*=.78+.5*n2;gk=mix(gk,gk*vec3(1.28,1.2,.72),smoothstep(.35,.75,n2)*.6);gk=mix(gk,dk,br*.85);gk=mix(gk,gk*vec3(1.35,1.3,1.05),smoothstep(.82,.97,vD)*.55);diffuseColor.rgb*=gk;`)
    .replace('#include <dithering_fragment>',`#include <dithering_fragment>\n ${side?'gl_FragColor.rgb=mix(gl_FragColor.rgb,uMist,smoothstep(.45,1.,vD)*.8);':''}`)};
  m.customProgramCacheKey=()=>'isle'+side;return m};
 {const tp=[],tq=[],ti=[],sp=[],sq=[],TQ=[0,.22,.44,.64,.78,.88,.95,1],SD=[[1,0],[1.015,.07],[.95,.2],[.86,.36],[.68,.56],[.42,.78],[.1,1]];
  for(const s of isl){const n=s.rx>300?64:s.rx>150?44:30,r=rnd(s.i*31+5),b=tp.length/3,rg=[];for(let i=0;i<n;i++)rg.push(.9+r()*.2);
   for(let j=0;j<TQ.length;j++)for(let i=0;i<n;i++){const a=i/n*6.28318,q=TQ[j],k=Rt(s,a)*q,x=s.x+Math.cos(a)*k*s.rx,y=s.y+Math.sin(a)*k*s.ry;tp.push(wx(x),topY(s,x,y,q),wz(y));tq.push(q);
     if(j){const c=b+j*n+i,d=b+j*n+(i+1)%n;ti.push(c-n,d,c,c-n,d-n,d)}}
   const pt=(j,i)=>{i%=n;const a=i/n*6.28318,[k,d]=SD[j],e=j<2?1:rg[i]*(1+.1*Math.sin(a*7+s.p[4])),R=Rt(s,a)*k*e,x=s.x+Math.cos(a)*R*s.rx,y=s.y+Math.sin(a)*R*s.ry,y0=topY(s,s.x+Math.cos(a)*Rt(s,a)*s.rx,s.y+Math.sin(a)*Rt(s,a)*s.ry,1);
     return[wx(x),y0-d*s.d*(j<2?1:.8+.4*rg[(i*5+j)%n]),wz(y),d]};
   for(let j=1;j<SD.length;j++)for(let i=0;i<n;i++)for(const v of [pt(j-1,i),pt(j-1,i+1),pt(j,i),pt(j,i),pt(j-1,i+1),pt(j,i+1)]){sp.push(v[0],v[1],v[2]);sq.push(v[3])}}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(tp,3));g.setAttribute('aD',new Float32BufferAttribute(tq,1));g.setIndex(ti);g.computeVertexNormals();const m=new Mesh(g,isleMat(0));m.receiveShadow=true;m.frustumCulled=false;S.add(m);
  const h=new BufferGeometry();h.setAttribute('position',new Float32BufferAttribute(sp,3));h.setAttribute('aD',new Float32BufferAttribute(sq,1));h.computeVertexNormals();const n=new Mesh(h,isleMat(1));n.castShadow=n.receiveShadow=true;n.frustumCulled=false;S.add(n)}

 /* ---- cloud sea: slow spiral round the tower. base = solid, two thin mists above it swallow the feet of the islands ---- */
 const VW='varying vec3 vW;varying vec2 vU;void main(){vU=uv;vec4 w=modelMatrix*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}';
 const FOWF=`uniform sampler2D uFOW;uniform vec2 uWS;uniform float uFowOn;float seenAt(vec2 p){return mix(1.,texture2D(uFOW,p/uWS+.5).r,uFowOn);}`;
 const cloud=(y,mist,sc,seed)=>{const m=new Mesh(new PlaneGeometry(9000,9000),new ShaderMaterial({uniforms:{uT:U.uT,uFOW:U.uFOW,uWS:U.uWS,uFowOn:U.uFowOn,...V,uK:{value:new Vector4(mist,sc,seed,0)}},vertexShader:VW,transparent:!!mist,depthWrite:!mist,fragmentShader:`varying vec3 vW;uniform sampler2D uN;uniform vec3 uC;uniform vec4 uFl,uK;uniform float uT;${FOWF}
   float den(vec2 p){vec3 a=texture2D(uN,p*uK.y+uK.z).rgb;vec3 b=texture2D(uN,p*uK.y*2.7-uT*.0016).rgb;return a.b*.34+a.r*.36+b.r*.22+b.g*.08;}
   void main(){vec2 q=vW.xz-uC.xz;float r=length(q),a=uT*.011*(1.+uK.x)+1500./(r+650.);vec2 p=mat2(cos(a),-sin(a),sin(a),cos(a))*q;
    float d=den(p),dl=den(p+mat2(cos(a),-sin(a),sin(a),cos(a))*vec2(-95.,-55.));float li=clamp(.42+(d-dl)*2.6,0.,1.);
    float s=smoothstep(.18,.8,d);vec3 c=mix(vec3(.014,.034,.044),vec3(.08,.16,.178),s);c=mix(c,vec3(.27,.43,.43),li*li*s*.8);
    vec2 fd=(vW.xz-uFl.xy)/uFl.w;c+=vec3(.42,.95,.92)*uFl.z*exp(-dot(fd,fd))*(.25+s)*.9;
    float sn=seenAt(vW.xz);c*=mix(.34,1.,sn);float al=uK.x>0.?smoothstep(.46,.86,d)*uK.x*(1.-smoothstep(2600.,4300.,r)):1.;gl_FragColor=vec4(c,al);
    #include <colorspace_fragment>
   }`}));m.rotation.x=-Math.PI/2;m.position.set(V.uC.value.x,y,V.uC.value.z);m.renderOrder=mist?1:0;S.add(m);return m};
 cloud(-400,0,1/2600,0);if(!low){cloud(-250,.72,1/1900,.37);cloud(-120,.4,1/1500,.71)}

 /* ---- wind roads ---- */
 (low?[]:O.streams||[]).forEach((P,si)=>{const cv=new CatmullRomCurve3(P.map(p=>new Vector3(wx(p[0]),0,wz(p[1])))),N=150,L=cv.getLength();
  for(let k=0;k<(phone?2:3);k++){const pos=[],uv=[],ix=[],w0=[62,26,40][k],ph=si*2+k*2.1;for(let i=0;i<=N;i++){const t=i/N,p=cv.getPointAt(t),d=cv.getTangentAt(t),nx=-d.z,nz=d.x,o=Math.sin(t*L*.0042+ph)*[0,58,44][k],w=w0*(.55+.45*Math.sin(t*L*.006+ph)),y=-26+Math.sin(t*L*.005+ph)*24-k*9;
    for(const s of [-1,1]){pos.push(p.x+nx*(o+s*w),y,p.z+nz*(o+s*w));uv.push(t*L/900,s*.5+.5)}if(i){const b=i*2;ix.push(b-2,b-1,b,b,b-1,b+1)}}
   const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setAttribute('uv',new Float32BufferAttribute(uv,2));g.setIndex(ix);
   const m=new Mesh(g,new ShaderMaterial({uniforms:{uFOW:U.uFOW,uWS:U.uWS,uFowOn:U.uFowOn,...V,uE:{value:L/900},uP:{value:ph}},vertexShader:VW,transparent:true,depthWrite:false,side:DoubleSide,blending:AdditiveBlending,fragmentShader:`varying vec3 vW;varying vec2 vU;uniform sampler2D uN;uniform float uSway,uE,uP;${FOWF}
    void main(){float e=1.-abs(vU.y*2.-1.);float a=texture2D(uN,vec2(vU.x*.55-uSway*.16+uP,vU.y*.09+uP*.3)).r,b=texture2D(uN,vec2(vU.x*1.3-uSway*.34,vU.y*.22+uP)).g;
     float k=pow(e,1.6)*(.3+.9*smoothstep(.35,.8,a*.65+b*.35))+pow(e,7.)*.35;k*=smoothstep(0.,.35,vU.x)*smoothstep(uE,uE-.35,vU.x);
     vec3 c=mix(vec3(.05,.3,.32),vec3(.42,.9,.84),k);gl_FragColor=vec4(c*k*.62*mix(.2,1.,seenAt(vW.xz)),1.);
     #include <colorspace_fragment>
    }`}));m.renderOrder=1;m.frustumCulled=false;S.add(m)}});

 /* ---- materials for things people built ---- */
 const lam=(c,o)=>lavaPatch(new MeshLambertMaterial(Object.assign({color:c},o||{})),U,'rock');
 const texM=(n,c,rx,ry)=>{const m=lam(c);tex(A+n+'.webp',t=>{const q=t.clone();q.wrapS=q.wrapT=RepeatWrapping;q.repeat.set(rx,ry);q.needsUpdate=true;m.map=q;m.needsUpdate=true});return m};
 const stone=texM('wall','#e6e8e2',5,3),stoneS=texM('wall','#d8d4c6',3,1),marble=texM('cliff','#d9ddd2',1,1.6),slate=texM('thatch','#5f7f8c',5,1.4),thatch=texM('thatch','#ffe2ae',5,1),wood=lam('#6d543a'),woodD=lam('#43352a'),dark=new MeshBasicMaterial({color:'#0c1415'}),warm=new MeshBasicMaterial({color:'#ffc777'}),cold=new MeshBasicMaterial({color:'#9ff5ec'});
 const add=(G,g,m,x,y,z,o)=>{const q=new Mesh(g,m);q.position.set(x,y,z);q.castShadow=q.receiveShadow=true;if(o)o(q);G.add(q);return q};
 const put=(mx,my,dy)=>{const G=new Group();G.position.set(wx(mx),hAt(mx,my)+(dy||0),wz(my));props3.add(G);return G};

 /* sail: wooden lattice with torn cloth */
 const sailT=canvasTex(128,384,(g,w,h)=>{const L=g.createLinearGradient(0,0,w,0);L.addColorStop(0,'#c9d2c8');L.addColorStop(.5,'#eef0e2');L.addColorStop(1,'#8fa09c');g.fillStyle=L;g.fillRect(14,8,w-28,h-16);
   g.globalCompositeOperation='destination-out';const r=rnd(8);for(let i=0;i<13;i++){const y=20+r()*(h-40),x=r()<.6?w-16:18,s=8+r()*22;g.beginPath();for(let k=0;k<7;k++){const a=k/7*6.28,q=s*(.5+r()*.7);g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q*1.5)}g.fill()}g.globalCompositeOperation='source-over';
   const W=g.createLinearGradient(0,0,w,h);W.addColorStop(0,'#8a6c4a');W.addColorStop(1,'#4a3826');g.strokeStyle=W;g.lineWidth=9;g.strokeRect(12,8,w-24,h-16);g.lineWidth=6;for(let y=44;y<h-10;y+=42){g.beginPath();g.moveTo(10,y);g.lineTo(w-10,y);g.stroke()}g.beginPath();g.moveTo(w/2,6);g.lineTo(w/2,h-6);g.stroke()});
 let mill=null;
 function windmill(mx,my){const G=put(mx,my,-14);G.scale.setScalar(.84);
  add(G,new CylinderGeometry(128,146,46,8),stone,0,20,0);add(G,new CylinderGeometry(66,108,420,8),stone,0,250,0);
  for(const [y,r] of [[46,124],[182,104],[318,86]])add(G,new CylinderGeometry(r,r+5,14,8),marble,0,y+8,0);
  add(G,new CylinderGeometry(94,72,22,8),marble,0,470,0);add(G,new CylinderGeometry(70,70,70,8),stone,0,512,0);add(G,new ConeGeometry(98,120,8),slate,0,606,0);add(G,new CylinderGeometry(3,5,92,5),woodD,0,708,0);
  for(let i=0;i<8;i++){const a=(i+.5)/8*6.283;add(G,new BoxGeometry(20,22,14),marble,Math.sin(a)*88,490,Math.cos(a)*88,q=>q.rotation.y=a)}
  /* door + slit windows: warm light inside, cold storm light at the top */
  add(G,new BoxGeometry(62,96,20),marble,0,84,104);add(G,new BoxGeometry(44,82,8),dark,0,80,112);add(G,new CylinderGeometry(22,22,8,16),dark,0,121,112,q=>q.rotation.x=Math.PI/2);
  for(const [y,z,m] of [[182,95,warm],[258,86,warm],[340,77,warm],[414,70,warm],[512,68,cold]]){add(G,new BoxGeometry(22,44,8),marble,0,y,z-1);add(G,new BoxGeometry(12,33,8),m,0,y,z+2)}
  const hub=new Group();hub.position.set(0,506,104);G.add(hub);add(G,new CylinderGeometry(15,15,70,8),woodD,0,506,72,q=>q.rotation.x=Math.PI/2);add(hub,new CylinderGeometry(25,25,24,10),woodD,0,0,0,q=>q.rotation.x=Math.PI/2);add(hub,new ConeGeometry(17,30,10),marble,0,0,24,q=>q.rotation.x=Math.PI/2);
  const sm=lam('#ffffff',{map:sailT,alphaTest:.5,side:DoubleSide});for(let i=0;i<4;i++){const b=new Group();b.rotation.z=i*Math.PI/2;hub.add(b);add(b,new BoxGeometry(11,320,9),wood,0,162,0);add(b,new PlaneGeometry(82,236),sm,34,204,5,q=>q.rotation.y=.2)}
  const g1=glow('#8ff5ea',330);g1.position.set(0,752,0);G.add(g1);const g2=glow('#ffc26a',190);g2.position.set(0,90,130);G.add(g2);
  mill={G,hub,g1,v:.7}}
 function hut(mx,my,s,i){const G=put(mx,my,-5),r=rnd(i*7+3),k=s/100;G.scale.setScalar(k);G.rotation.y=(r()-.5)*.7;add(G,new CylinderGeometry(48,52,62,12),stoneS,0,29,0);add(G,new ConeGeometry(76,78,14),thatch,0,96,0);add(G,new ConeGeometry(30,34,12),thatch,0,131,0);
  add(G,new BoxGeometry(32,46,8),wood,0,24,48);add(G,new BoxGeometry(23,38,6),warm,0,22,51);add(G,new BoxGeometry(13,15,5),warm,33,36,36,q=>q.rotation.y=.8);
  const g=glow('#ffb45a',150);g.position.set(0,26,66);G.add(g);if(i%2&&!low)smokes.push({x:wx(mx),y:G.position.y+150*k,z:wz(my)})}
 const smokes=[];
 /* broken temple: a row of columns, some still carrying their beam */
 function temple(mx,my,s,i){const G=put(mx,my,-6),r=rnd(i*11+9),k=s/100;G.scale.setScalar(k);G.rotation.y=(r()-.5)*.5;add(G,new BoxGeometry(210,16,96),marble,0,6,0);add(G,new BoxGeometry(188,12,78),marble,0,18,0);
  const col=(x,z,h)=>{add(G,new CylinderGeometry(10,12.5,h,9),marble,x,24+h/2,z);add(G,new BoxGeometry(30,9,30),marble,x,28,z);if(h>95)add(G,new BoxGeometry(31,10,31),marble,x,24+h,z)};
  [-78,-39,0,39,78].forEach((x,j)=>{const up=j<4;col(x,-26,up?112:30+r()*34);if(j%2===0)col(x,28,28+r()*42)});add(G,new BoxGeometry(150,17,34),marble,-19,146,-26);add(G,new BoxGeometry(112,13,30),marble,-32,160,-26);
  add(G,new CylinderGeometry(11,11,84,9),marble,64,34,54,q=>{q.rotation.z=1.5;q.rotation.y=.5})}
 function menhir(mx,my,s,i){const G=put(mx,my,-8),r=rnd(i*5+2);for(let j=0;j<3;j++){const h=s*(j?.45+r()*.35:1),g=new BoxGeometry(h*.34,h,h*.24,2,3,2),p=g.attributes.position;for(let q=0;q<p.count;q++){const u=p.getY(q)/h+.5;p.setXYZ(q,p.getX(q)*(1.1-.45*u)+Math.sin(q*3.1+i)*h*.025,p.getY(q),p.getZ(q)*(1.1-.35*u))}g.computeVertexNormals();
   add(G,g,marble,(j?(j-1.5)*s*.62:0),h*.45,(j?(r()-.3)*s*.3:0),m=>{m.rotation.set((r()-.5)*.24,r()*3,(r()-.5)*.3)})}}
 /* cloth moved in the vertex shader; it always streams with the wind */
 const cloth=(m,k)=>{const f=m.onBeforeCompile;m.onBeforeCompile=sh=>{f(sh);Object.assign(sh.uniforms,{uSway:V.uSway,uGust:V.uGust});sh.vertexShader='uniform float uSway,uGust;\n'+sh.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>\n ${k}`)};m.customProgramCacheKey=()=>'cloth'+k.length;return m};
 const flagT=canvasTex(128,64,(g)=>{const L=g.createLinearGradient(0,0,128,0);L.addColorStop(0,'#d8fff4');L.addColorStop(.35,'#4fc4b4');L.addColorStop(1,'#1f6f7a');g.fillStyle=L;g.beginPath();g.moveTo(0,4);g.lineTo(126,22);g.lineTo(92,32);g.lineTo(126,44);g.lineTo(0,60);g.fill();g.fillStyle='rgba(240,255,250,.75)';g.beginPath();g.arc(30,32,9,0,7);g.fill()});
 const flagM=cloth(lam('#ffffff',{map:flagT,alphaTest:.4,side:DoubleSide,emissive:new Color('#12332f')}),'float fk=uv.x;transformed.z+=sin(fk*7.-uSway*5.+modelMatrix[3][0])*10.*fk;transformed.y+=sin(fk*4.-uSway*3.6)*5.*fk-6.*fk*(1.-abs(uGust));');
 const flags=[];function flag(mx,my,s){const G=put(mx,my,-4),k=s/100;G.scale.setScalar(k);add(G,new CylinderGeometry(2.6,4,150,6),woodD,0,75,0);for(let j=0;j<3;j++){const g=new PlaneGeometry(j?62:92,j?26:38,10,1);g.translate(j?31:46,0,0);const m=add(G,g,flagM,0,136-j*36,0);flags.push(m)}}
 /* rope bridge between two islands, sagging */
 function bridge(a,b){const A0=new Vector3(wx(a[0]),hAt(a[0],a[1])+2,wz(a[1])),B0=new Vector3(wx(b[0]),hAt(b[0],b[1])+2,wz(b[1])),L=A0.distanceTo(B0),n=Math.max(5,Math.round(L/17)),im=new InstancedMesh(new BoxGeometry(13,4,54),woodI,n+1),o=new Object3D(),yaw=Math.atan2(-(B0.z-A0.z),B0.x-A0.x),at=t=>new Vector3().lerpVectors(A0,B0,t).add(new Vector3(0,-Math.sin(Math.PI*t)*L*.09,0)),r=rnd(L|0);
  for(let i=0;i<=n;i++){const p=at(i/n);o.position.copy(p);o.rotation.set((r()-.5)*.1,yaw+(r()-.5)*.12,(r()-.5)*.1);o.updateMatrix();im.setMatrixAt(i,o.matrix)}im.castShadow=true;props3.add(im);
  const sx=Math.sin(yaw),sz=Math.cos(yaw),pos=[],ix=[];/* two rope rails as thin ribbons + posts */
  for(const s of [-1,1]){const b0=pos.length/3;for(let i=0;i<=16;i++){const p=at(i/16),x=p.x+sx*s*27,z=p.z+sz*s*27,y=p.y+30-Math.sin(Math.PI*i/16)*5;pos.push(x,y-1.8,z,x,y+1.8,z);if(i){const q=b0+i*2;ix.push(q-2,q-1,q,q,q-1,q+1)}}for(const e of [A0,B0])add(props3,new CylinderGeometry(4,5,48,6),woodD,e.x+sx*s*27,e.y+16,e.z+sz*s*27)}
  const g=new BufferGeometry();g.setAttribute('position',new Float32BufferAttribute(pos,3));g.setIndex(ix);g.computeVertexNormals();props3.add(new Mesh(g,ropeM))}
 const ropeM=lam('#b79f74',{side:DoubleSide});
 /* materials shared by instanced meshes need the instance matrix in the fog / light lookup */
 const inst=m=>{const f=m.onBeforeCompile;m.onBeforeCompile=sh=>{f(sh);sh.vertexShader=sh.vertexShader.replaceAll('modelMatrix*vec4(transformed,1.)','modelMatrix*instanceMatrix*vec4(transformed,1.)')};const k=m.customProgramCacheKey();m.customProgramCacheKey=()=>'i-'+k;return m};
 const woodI=inst(lam('#7a5f42'));

 /* ---- grass tufts: crossed blades, lean with the wind ---- */
 function grass(){const N=low?0:phone?420:1100;if(!N)return;const T=canvasTex(128,96,(g,w,h)=>{const r=rnd(4);for(let i=0;i<26;i++){const x=16+r()*96,l=(x-64)*.35+(r()-.5)*26,t=6+r()*44,q=3+r()*3,L=g.createLinearGradient(0,h,0,t);L.addColorStop(0,'#33421c');L.addColorStop(.55,'#7d8c36');L.addColorStop(1,r()<.4?'#dfe39a':'#b4c25c');g.fillStyle=L;g.beginPath();g.moveTo(x-q,h);g.quadraticCurveTo(x-q*.4+l*.3,(h+t)/2,x+l,t);g.quadraticCurveTo(x+q*.6+l*.3,(h+t)/2,x+q,h);g.fill()}});
  const g=new BufferGeometry(),p=[],u=[],n=[],ix=[];[0,1.05,2.1].forEach((a,k)=>{const c=Math.cos(a)*24,s=Math.sin(a)*24,b=k*4;p.push(-c,0,-s,c,0,s,c,36,s,-c,36,-s);u.push(0,0,1,0,1,1,0,1);for(let i=0;i<4;i++)n.push(0,1,0);ix.push(b,b+1,b+2,b,b+2,b+3)});
  g.setAttribute('position',new Float32BufferAttribute(p,3));g.setAttribute('uv',new Float32BufferAttribute(u,2));g.setAttribute('normal',new Float32BufferAttribute(n,3));g.setIndex(ix);
  const m=inst(cloth(lam('#ffffff',{map:T,alphaTest:.45,side:DoubleSide}),'float gw=sin(uSway*3.1+instanceMatrix[3][0]*.013+instanceMatrix[3][2]*.009);transformed.x+=uv.y*uv.y*(5.+gw*6.+uGust*26.);transformed.y-=uv.y*abs(uGust)*9.;'));
  const fg=m.onBeforeCompile;m.onBeforeCompile=sh=>{fg(sh);sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_begin>','vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;')};
  const im=new InstancedMesh(g,m,N),o=new Object3D(),r=rnd(41),inn=isl.slice(0,inMap),ar=inn.map(s=>s.rx*s.ry),tot=ar.reduce((a,b)=>a+b,0);let c=0;
  const near=(x,y)=>(O.props||[]).some(q=>q.k!=='flag'&&Math.hypot(q.x-x,q.y-y)<q.s*.42);
  for(let k=0;k<N*4&&c<N;k++){let t=r()*tot,i=0;while(t>ar[i]&&i<ar.length-1){t-=ar[i];i++}const s=inn[i],a=r()*6.283,rim=r()<.5,q=rim?.84+r()*.13:Math.sqrt(r())*.9,R=Rt(s,a)*q,x=s.x+Math.cos(a)*R*s.rx,y=s.y+Math.sin(a)*R*s.ry;if(near(x,y))continue;const cl=1+(r()*3|0);
   for(let j=0;j<cl&&c<N;j++){const X2=x+(r()-.5)*54,Y2=y+(r()-.5)*40;if(qOf(s,X2,Y2)>.97)continue;o.position.set(wx(X2),topY(s,X2,Y2,qOf(s,X2,Y2))-3,wz(Y2));o.rotation.y=r()*3;o.scale.setScalar(.55+r()*.75);o.updateMatrix();im.setMatrixAt(c++,o.matrix)}}
  im.count=c;im.receiveShadow=true;im.frustumCulled=false;S.add(im)}

 /* ---- loose rocks that hang in the air and bob ---- */
 const bobs=[];function loose(){const r=rnd(19),m=lam('#8b8378');m.flatShading=true;for(let i=0;i<(low?0:phone?16:30);i++){const s=isl[(r()*inMap)|0],a=r()*6.283,q=1.12+r()*.3,sz=9+r()*24,g=new IcosahedronGeometry(sz,1),p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k),f=y<0?1+y/sz*.55:1;p.setXYZ(k,p.getX(k)*f*(.9+.2*Math.sin(p.getZ(k)*.5+i)),y<0?y*1.7:y*.5,p.getZ(k)*f)}g.computeVertexNormals();
   const e=new Mesh(g,m);e.castShadow=true;e.position.set(wx(s.x+Math.cos(a)*q*s.rx*Rt(s,a)),-20-r()*90,wz(s.y+Math.sin(a)*q*s.ry*Rt(s,a)));e.userData={y:e.position.y,p:r()*6.3,v:.4+r()*.6};S.add(e);bobs.push(e)}}

 /* ---- storm wall between the zones: sheets of racing cloud ---- */
 const wall=wy=>{const g=new PlaneGeometry(WS[0]+700,420,1,1);g.translate(0,-10,0);const m=new Mesh(g,new ShaderMaterial({uniforms:{uT:U.uT,uOpen:{value:0},...V},vertexShader:VW,transparent:true,depthWrite:false,side:DoubleSide,fragmentShader:`varying vec3 vW;varying vec2 vU;uniform sampler2D uN;uniform float uSway,uOpen;
   void main(){float y=vU.y,x=vW.x;vec2 w=vec2(x*.00055-uSway*.1,y*.42);float bg=texture2D(uN,w*.6+.2).b,a=texture2D(uN,w+vec2(0.,bg*.12)).r,b=texture2D(uN,vec2(x*.0013-uSway*.23,y*.9+.4+bg*.1)).r,c=texture2D(uN,vec2(x*.0009-uSway*.5,y*2.6)).g;
    float d=a*.42+b*.24+bg*.2+c*.14;float top=1.-smoothstep(.45+d*.35,.62+d*.38,y),bot=smoothstep(0.,.45,y);float al=smoothstep(.16+uOpen*.7,.52+uOpen*.6,d+.1*top)*top*bot*(1.-uOpen);
    vec3 k=mix(vec3(.05,.13,.15),vec3(.2,.42,.43),smoothstep(.25,.62,d));k=mix(k,vec3(.52,.82,.78),smoothstep(.55,.85,d)*.8);gl_FragColor=vec4(k,al*.9);
    #include <colorspace_fragment>
   }`}));m.position.set(0,0,wz(wy));m.renderOrder=3;S.add(m);return m};

 /* ---- lightning: a glow inside the clouds; every few seconds one bolt strikes the rod of the tower ---- */
 const boltT=[1,2,3].map(sd=>canvasTex(128,512,g=>{const r=rnd(sd*77),pts=[[64,0]];for(let i=1;i<=13;i++)pts.push([64+(r()-.5)*70*Math.sin(Math.PI*i/13),i*512/13]);const L=(P,w,c)=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,`rgba(${c},0)`);q.addColorStop(.2,`rgba(${c},.8)`);q.addColorStop(1,`rgba(${c},1)`);g.strokeStyle=q;g.lineWidth=w;g.lineJoin='round';g.beginPath();P.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.stroke()};
   g.globalCompositeOperation='lighter';const br=[pts[5],[pts[5][0]+26,pts[6][1]],[pts[5][0]+22,pts[7][1]],[pts[5][0]+48,pts[8][1]]];for(const [w,c] of [[20,'30,120,130'],[10,'70,200,205'],[3.4,'235,255,252']]){L(pts,w,c);L(br,w*.55,c)}}));
 const bolt=new Sprite(new SpriteMaterial({map:boltT[0],transparent:true,depthWrite:false,blending:AdditiveBlending,opacity:0}));bolt.center.set(.5,0);bolt.scale.set(240,900,1);S.add(bolt);const FL={t:2.5,k:0,r:rnd(3)};

 /* ---- dust and leaves on the wind ---- */
 const ND=low?0:phone?90:190,dg=new BufferGeometry(),dp=new Float32Array(ND*3),dc=new Float32Array(ND*3),dv=new Float32Array(ND);{const r=rnd(6);for(let i=0;i<ND;i++){dp[i*3]=(r()-.5)*1900;dp[i*3+1]=-60+r()*380;dp[i*3+2]=(r()-.5)*1500;dv[i]=60+r()*110;const l=r()<.3;dc.set(l?[.5,.55,.2]:[.45,.72,.7],i*3)}}
 dg.setAttribute('position',new Float32BufferAttribute(dp,3));dg.setAttribute('color',new Float32BufferAttribute(dc,3));
 const dust=new Points(dg,new PointsMaterial({map:canvasTex(32,32,g=>{const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.4,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,32,32)}),size:phone?10:8,vertexColors:true,transparent:true,depthWrite:false,blending:AdditiveBlending}));dust.frustumCulled=false;if(ND)S.add(dust);
 const smT=canvasTex(64,64,g=>{const q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'rgba(200,220,220,.5)');q.addColorStop(.5,'rgba(170,200,200,.22)');q.addColorStop(1,'rgba(150,190,190,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}),puffs=[];

 function build(){(O.props||[]).forEach((p,i)=>{if(p.k==='hut')hut(p.x,p.y,p.s,i);else if(p.k==='temple')temple(p.x,p.y,p.s,i);else if(p.k==='menhir')menhir(p.x,p.y,p.s,i);else if(p.k==='flag')flag(p.x,p.y,p.s)});(O.bridges||[]).forEach(b=>bridge(b[0],b[1]));
  if(O.fortress)windmill(F[0],F[1]);grass();loose();for(const s of smokes)for(let i=0;i<4;i++){const m=new Sprite(new SpriteMaterial({map:smT,transparent:true,depthWrite:false,opacity:0}));m.userData={s,t:i/4};S.add(m);puffs.push(m)}}
 function step(T,dt,H,hy,st){const g=st.gust||0,G=V.uGust;G.value+=(g-G.value)*Math.min(1,dt*(g?5:2));const gg=G.value,sp=1+Math.abs(gg)*2.2;wt+=dt*sp;V.uSway.value=wt;
  if(mill){mill.v+=((.55+Math.abs(gg)*2.4)-mill.v)*Math.min(1,dt*1.2);mill.hub.rotation.z-=mill.v*dt;mill.g1.material.opacity=.35+.15*Math.sin(T*2.1)+FL.k*.9}
  {const y=gg<-.15?Math.PI:0;for(const f of flags){const r=f.rotation.y,d=y-r;f.rotation.y=r+d*Math.min(1,dt*4)+Math.sin(wt*1.3+f.id)*.004}}
  for(const m of bobs){const u=m.userData;m.position.y=u.y+Math.sin(T*u.v+u.p)*9;m.rotation.y+=dt*.08*u.v}
  if(ND){const p=dg.attributes.position;for(let i=0;i<ND;i++){let x=p.getX(i)+(dv[i]+gg*900+(gg<0?-dv[i]*2:0))*dt,y=p.getY(i)+Math.sin(T*1.6+i)*14*dt;if(x>950)x-=1900;if(x<-950)x+=1900;p.setXY(i,x,y)}p.needsUpdate=true;dust.position.set(wx(H.x),hy,wz(H.y))}
  for(const m of puffs){const u=m.userData;u.t=(u.t+dt*.16)%1;const q=u.t;m.position.set(u.s.x+q*q*(120+gg*260),u.s.y+q*130,u.s.z);m.scale.setScalar(26+q*88);m.material.opacity=Math.sin(Math.PI*Math.min(1,q*1.1))*.55}
  /* flash */FL.t-=dt;FL.k=Math.max(0,FL.k-dt*2.6);if(FL.t<=0){FL.t=3.2+FL.r()*4.5;FL.k=1;FL.n=(FL.n||0)+1;const near=mill&&FL.n%2===0&&Math.abs(H.y-F[1])<1500,x=near?wx(F[0]):wx(H.x)+(FL.r()-.5)*1700,z=near?wz(F[1]):wz(H.y)-200-FL.r()*900;V.uFl.value.set(x,z,0,520+FL.r()*380);FL.b=near?1:0;if(near){bolt.material.map=boltT[FL.n/2%3|0];bolt.position.set(x,mill.G.position.y+745*.84,z)}}
  const fk=FL.k*FL.k;V.uFl.value.z=fk;bolt.material.opacity=FL.b?Math.max(0,fk*1.3-.25):0;return fk}
 return{noise:nT,hAt,land:(x,y)=>land(x,y,1.02),build,step,wall}}
