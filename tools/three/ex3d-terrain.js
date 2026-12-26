/* Scenery that can be used on Ignis (TUM 25 Dec 2026, ?wild=0 = off). Part of lib/ex3d.min.js; the rules live in js/src/39z-terrain.js, this file only draws them.
   st.tr = {gone:{prop index: 1 = crystal cut off | fall angle of a spire}, rev, fly:[{i,x,y,u,d,a,foe,c,s}], fall:[{i,a,k}], ev:[{k:'cut'|'burst'|'chip'|'slam',...}],
            aim:{L:[[x0,y0,x1,y1,kind]],k}, wave:{y,k,ride,all}, dome:{x,y,r,k,in,p,wy,stop,way}}, everything in map px.
   Flying and falling pieces are the scene's own models (same light, same shadow); splinters are real little crystals; the wave is a mesh with a curling lip, not a flat picture. */
import {SphereGeometry,Mesh,Group,Sprite,SpriteMaterial,LatheGeometry,IcosahedronGeometry,BufferGeometry,PlaneGeometry,Float32BufferAttribute,ShaderMaterial,Vector2,Vector3,Quaternion,
 PointLight,Points,PointsMaterial,AdditiveBlending,NormalBlending,DoubleSide,Color} from 'three';
export function terrainFx(X){
 const {S,hAt,wx,wz,WS,PR,crysM,rockM,U,smokeT,glowTex,canvasTex,phone,low}=X,UP=new Vector3(0,1,0),ax=new Vector3(),q0=new Quaternion(),q1=new Quaternion(),off=new Vector3();let T=0;
 const base=o=>o.userData.trb||(o.userData.trb={p:o.position.clone(),q:o.quaternion.clone(),s:o.scale.clone()});
 /* turn about the axis that tips "up" towards map direction a */
 const tip=(a,ang)=>{ax.set(Math.sin(a),0,-Math.cos(a));return q0.setFromAxisAngle(ax,ang)};
 /* ---- splinters + glow + dust, fixed pools ---- */
 const NS=low?26:phone?44:70,sg=new LatheGeometry([new Vector2(0,-.5),new Vector2(.17,-.22),new Vector2(.15,.2),new Vector2(0,.5)],5),rg=new IcosahedronGeometry(.42,0),SH=[];let si=0;
 for(let i=0;i<NS;i++){const m=new Mesh(sg,crysM.p);m.visible=false;m.castShadow=!low;S.add(m);SH.push({m,l:0,v:new Vector3(),w:new Vector3()})}
 const splinter=(x,y,z,c,s,sp,dx,dz,up)=>{const p=SH[si=(si+1)%NS],r=Math.random,a=r()*6.283,k=sp*(.35+.75*r());p.m.geometry=c==='r'?rg:sg;p.m.material=c==='r'?rockM:crysM[c]||crysM.p;p.m.position.set(x+(r()-.5)*s*.4,y+(r()-.3)*s*.3,z+(r()-.5)*s*.4);
  p.s=s*(.16+.24*r());p.v.set(Math.cos(a)*k+dx*sp*.7,up*(.5+r()),Math.sin(a)*k+dz*sp*.7);p.w.set((r()-.5)*16,(r()-.5)*16,(r()-.5)*16);p.m.rotation.set(r()*6,r()*6,r()*6);p.l=p.L=.75+r()*.6;p.m.visible=true};
 const NG=low?14:30,GL=[];let gi=0;for(let i=0;i<NG;i++){const m=new Sprite(new SpriteMaterial({transparent:true,depthWrite:false}));m.visible=false;S.add(m);GL.push({m,l:0})}
 const puff=(kind,x,y,z,s0,s1,life,op)=>{const g=GL[gi=(gi+1)%NG],M=g.m.material,dust=kind==='d';M.map=dust?smokeT:glowTex(kind==='o'?'#ff9a3a':kind==='w'?'#ffe6c0':'#a070ff');M.blending=dust?NormalBlending:AdditiveBlending;M.color.set(dust?'#8a6a62':'#ffffff');M.rotation=Math.random()*6;M.needsUpdate=true;
  g.m.position.set(x,y,z);g.s0=s0;g.s1=s1;g.l=g.L=life;g.o=op;g.up=dust?26:0;g.m.visible=true};
 function parts(dt){for(const p of SH){if(!(p.l>0))continue;p.l-=dt;const o=p.m;if(p.l<=0){o.visible=false;continue}p.v.y-=900*dt;o.position.addScaledVector(p.v,dt);o.rotation.x+=p.w.x*dt;o.rotation.y+=p.w.y*dt;o.rotation.z+=p.w.z*dt;const g=hAt(o.position.x+WS[0]/2,o.position.z+WS[1]/2)+3;
   if(o.position.y<g){o.position.y=g;p.v.y*=-.36;p.v.x*=.6;p.v.z*=.6;p.w.multiplyScalar(.5)}o.scale.setScalar(p.s*Math.min(1,p.l/p.L*3))}
  for(const g of GL){if(!(g.l>0))continue;g.l-=dt;const k=Math.max(0,g.l/g.L);if(g.l<=0){g.m.visible=false;continue}const s=g.s1+(g.s0-g.s1)*k*k;g.m.scale.set(s,s,1);g.m.position.y+=g.up*dt;g.m.material.opacity=g.o*k*Math.min(1,(1-k)*8+.3)}}
 function event(e){const x=wx(e.x),z=wz(e.y),y=hAt(e.x,e.y)+(e.h||0),c=e.c||'r';
  if(e.k==='cut'){for(let i=0;i<(low?5:11);i++)splinter(x,y+10,z,c,e.s*.5,170,0,0,200);puff(c,x,y+20,z,e.s*1.1,e.s*2.3,.28,.9)}
  else if(e.k==='burst'){for(let i=0;i<(low?9:22);i++)splinter(x,y,z,c,e.s*.8,300,e.dx,e.dy,330);puff(c,x,y,z,e.s*1.4,e.s*3.4,.42,1);puff('w',x,y,z,e.s*.6,e.s*1.5,.18,1);puff('d',x,y,z,e.s*.8,e.s*2.2,.9,.4)}
  else if(e.k==='chip'){for(let i=0;i<(low?5:10);i++)splinter(x,y,z,'r',e.s*.24,150,0,0,190);puff('d',x,y,z,60,170,.8,.45)}
  else if(e.k==='slam'){const n=low?4:8;for(let i=0;i<n;i++){const k=e.s*(.2+.8*i/(n-1)),mx=e.x+Math.cos(e.a)*k,my=e.y+Math.sin(e.a)*k,h=hAt(mx,my);puff('d',wx(mx)+(Math.random()-.5)*50,h+22,wz(my)+(Math.random()-.5)*50,90,250,1+Math.random()*.4,.5);for(let j=0;j<(low?1:3);j++)splinter(wx(mx),h+16,wz(my),'r',e.s*.2,210,0,0,260)}}}
 /* ---- the pieces themselves ---- */
 const ST={};function stub(i,o){if(ST[i]&&ST[i].from===o)return ST[i];if(ST[i])ST[i].m.removeFromParent();const b=base(o),m=o.clone();m.visible=true;m.position.copy(b.p);m.quaternion.copy(b.q);m.scale.set(b.s.x*.8,b.s.y*.17,b.s.z*.8);o.parent.add(m);return ST[i]={m,from:o}}
 let acc=0;function pieces(v,dt){const G=v.gone||{},fly={},fall={};(v.fly||[]).forEach(f=>fly[f.i]=f);(v.fall||[]).forEach(f=>fall[f.i]=f);acc+=dt;const em=acc>.022;if(em)acc=0;
  for(const i in G){const o=PR[i];if(!o)continue;const b=base(o);if(X.kind(i)==='crystal'){stub(i,o);const f=fly[i];o.visible=!!f;if(!f)continue;
    const g0=hAt(f.x,f.y),y=g0+58+Math.sin(f.u*Math.PI)*Math.min(150,f.d*.2)+(f.foe?40*f.u:0);tip(f.a,.35+f.u*Math.max(5.2,f.d/70));o.quaternion.copy(q0).multiply(b.q);off.set(0,f.s*.45,0).applyQuaternion(q0);o.position.set(wx(f.x)-off.x,y-off.y,wz(f.y)-off.z);
    if(em){puff(f.c,wx(f.x),y,wz(f.y),f.s*1.25,f.s*.35,.3,.62);if(!low)splinter(wx(f.x),y,wz(f.y),f.c,f.s*.4,40,-Math.cos(f.a)*2.4,-Math.sin(f.a)*2.4,60)}}
   else{const f=fall[i],a=f?f.a:G[i],k=f?f.k:1;/* lies on the ground, a little sunk, a short bounce of the tip is in the shake */o.quaternion.copy(tip(a,k*1.5)).multiply(b.q);o.position.copy(b.p);o.position.y+=k*X.size(i)*.06}}}
 /* ---- the light on the ground ---- */
 const AF=`varying vec2 vU;uniform float uT,uK,uL,uH;
  void main(){float d=vU.x*uL,v=abs(vU.y-.5)*2.;float c=fract((d+v*20.)/46.-uT*1.9),ch=smoothstep(0.,.18,c)*(1.-smoothstep(.3,.62,c));
   float edge=1.-smoothstep(.35,1.,v),core=1.-smoothstep(0.,.5,v);vec3 a=vec3(.42,.36,1.),b=vec3(.45,.9,1.),g=vec3(1.,.8,.34);vec3 col=mix(a,b,smoothstep(0.,.55,vU.x));col=mix(col,g,smoothstep(.45,1.,vU.x)*uH);
   float al=(ch*edge*.95+core*.16)*smoothstep(0.,.12,vU.x)*(1.-smoothstep(.9,1.,vU.x))*uK;gl_FragColor=vec4(col*(1.05+core*.5),al);
   #include <colorspace_fragment>
  }`,/* depth is taken 55 px nearer to the camera: small bumps of the ground do not cut the light, foes and No.37 still stand in front of it */AV='varying vec2 vU;void main(){vU=uv;vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;v.z+=55.;vec4 n=projectionMatrix*v;gl_Position.z=n.z/n.w*gl_Position.w;}';
 const SEG=18,mkAim=()=>{const m=new Mesh(new PlaneGeometry(1,1,SEG,1),new ShaderMaterial({uniforms:{uT:{value:0},uK:{value:0},uL:{value:1},uH:{value:0}},vertexShader:AV,fragmentShader:AF,transparent:true,depthWrite:false,side:DoubleSide}));m.frustumCulled=false;m.renderOrder=3;m.visible=false;S.add(m);return m};
 const RF=`varying vec2 vU;uniform float uT,uK;
  void main(){vec2 p=(vU-.5)*2.;float r=length(p),a=atan(p.y,p.x);/* where the shot lands: four arcs that turn slowly */
   float s=smoothstep(.1,.35,abs(sin(a*2.+uT*1.4))),b=smoothstep(.66,.74,r)*(1.-smoothstep(.8,.96,r));vec3 c=mix(vec3(1.,.95,.75),vec3(1.,.62,.2),smoothstep(.7,.95,r));float al=b*s+.16*smoothstep(.2,.8,r)*(1.-smoothstep(.8,.96,r));
   gl_FragColor=vec4(c,al*uK);
   #include <colorspace_fragment>
  }`;
 const mkRing=()=>{const g=new PlaneGeometry(2,2,10,10);const m=new Mesh(g,new ShaderMaterial({uniforms:{uT:{value:0},uK:{value:0}},vertexShader:AV,fragmentShader:RF,transparent:true,depthWrite:false,side:DoubleSide}));m.frustumCulled=false;m.renderOrder=3;m.visible=false;S.add(m);return m};
 /* a flat piece laid over the real ground */
 const layRing=(m,x,y,r)=>{const key=x.toFixed(0)+y.toFixed(0)+r.toFixed(0);if(m.userData.k===key)return;m.userData.k=key;let m0=0;for(let i=0;i<9;i++)m0+=hAt(x+(i%3-1)*r*.5,y+((i/3|0)-1)*r*.5)/9;/* nearly flat: on a bumpy slope the ring would look torn */const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){const a=(i%11)/5-1,b=Math.floor(i/11)/5-1;const h=hAt(x+a*r,y+b*r);p.setXYZ(i,wx(x+a*r),m0+(h-m0)*.22+9,wz(y+b*r))}p.needsUpdate=true};
 const AIM=[],HITR=[];let ak=0;
 function aims(v,dt){const A=v.aim,L=A?A.L:[];ak+=((A?A.k:0)-ak)*Math.min(1,dt*14);L.forEach((q,i)=>{const m=AIM[i]||(AIM[i]=mkAim()),u=m.material.uniforms,[x0,y0,x1,y1,kd]=q,l=Math.hypot(x1-x0,y1-y0)||1,nx=-(y1-y0)/l*30,ny=(x1-x0)/l*30,p=m.geometry.attributes.position;
    for(let s=0;s<=SEG;s++){const k=s/SEG;for(let e=0;e<2;e++){const sg=e?-1:1,mx=x0+(x1-x0)*k+nx*sg,my=y0+(y1-y0)*k+ny*sg;p.setXYZ(e*(SEG+1)+s,wx(mx),hAt(x0+(x1-x0)*k,y0+(y1-y0)*k)+9,wz(my))}}p.needsUpdate=true;u.uL.value=l;u.uH.value=kd===2?1:0;
    const r=HITR[i]||(HITR[i]=mkRing());r.visible=kd>0;if(kd>0)layRing(r,x1,y1,kd===2?95:62)});
  AIM.forEach((m,i)=>{if(i>=L.length&&A)m.visible=false;else m.visible=ak>.02&&i<Math.max(L.length,A?0:m.userData.n||0);if(A)m.userData.n=L.length;m.material.uniforms.uK.value=ak;m.material.uniforms.uT.value=T});
  HITR.forEach((m,i)=>{if(!A||i>=L.length)m.visible=false;m.material.uniforms.uK.value=ak;m.material.uniforms.uT.value=T});}
 /* ---- Nova's dome (TUM 25 Dec: "ผู้เล่นดูไม่ออกว่าต้องหลบไปยืนตรงไหน"): red ground = the lava will cover it, ONE dome of light = the only safe place, arrows on the ground lead there ---- */
 let DM=null,DU=null;
 function mkDome(){const N=phone||low?44:72,VB='varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;vN=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(position,1.);vV=-normalize(q.xyz);gl_Position=projectionMatrix*q;}',add=(g,u,vs,fs,ro,bl)=>{const m=new Mesh(g,new ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:DoubleSide,blending:bl||NormalBlending}));m.frustumCulled=false;m.renderOrder=ro;m.visible=false;S.add(m);return m};
  DU={uT:{value:0},uK:{value:0},uP:{value:1},uI:{value:0},uW:{value:0},uE:{value:0},uS:{value:new Vector3()},uC:{value:new Vector2()}};
  const f=add(new PlaneGeometry(2,2,N,N),DU,AV.replace('v.z+=55.','v.z+=30.'),`varying vec2 vU;uniform float uT,uK,uP,uI,uW,uE;uniform vec3 uS;uniform vec2 uC;
   void main(){vec2 m=vU;float d=length(m-uS.xy)/uS.z,w=.5+.5*sin(uT*7.),o=smoothstep(1.02,1.07,d);
    /* red only where the wave will still come: not behind it, not past the place where it dies */float todo=(1.-smoothstep(uW-60.,uW+10.,m.y))*smoothstep(uE-20.,uE+60.,m.y)*(1.-smoothstep(850.,1350.,length(m-uC)));
    float ch=fract((m.y+abs(fract(m.x/260.)-.5)*150.)/190.+uT*.9),st=smoothstep(0.,.03,ch)*(1.-smoothstep(.03,.34,ch));
    vec3 red=mix(vec3(.62,.0,.03),vec3(1.,.13,.07),st);float ra=(.27+.19*st)*(.84+.16*w)*o*todo;
    float rim=smoothstep(.9,.93,d)*(1.-smoothstep(1.,1.03,d)),inn=1.-smoothstep(.9,.93,d);vec3 gr=mix(vec3(.02,.72,.42),vec3(.85,1.,.92),rim);float ga=rim+inn*(.34+.10*w+.12*uI);
    /* the time left: a white ring that closes in */float tr=smoothstep(uP-.035,uP-.01,d)*(1.-smoothstep(uP+.01,uP+.035,d))*step(d,.92)*step(.06,uP);gr=mix(gr,vec3(1.),tr);ga=max(ga,tr);
    gl_FragColor=vec4(mix(red,gr,step(ra,ga)),max(ra,ga)*uK);
    #include <colorspace_fragment>
   }`,2);
  const b=add(new SphereGeometry(1,phone?32:48,phone?14:22,0,6.2832,0,1.5708),{uT:DU.uT,uK:DU.uK,uI:DU.uI},VB,`varying vec2 vU;varying vec3 vN,vV;uniform float uT,uK,uI;void main(){float e=pow(1.-abs(dot(vN,vV)),1.7);vec2 g=vec2(vU.x*28.,vU.y*9.);g.x+=.5*mod(floor(g.y),2.);vec2 f=abs(fract(g)-.5);float ln=smoothstep(.42,.49,max(f.x,f.y)),sw=exp(-pow((fract(uT*.6)-(1.-vU.y))*7.,2.));
    gl_FragColor=vec4(mix(vec3(.12,.8,1.),vec3(.85,1.,1.),e*.7+sw*.3),(.10+e*.75+ln*(.22+.4*sw)+uI*.08)*uK);
    #include <colorspace_fragment>
   }`,8,AdditiveBlending);
  const w=add(new PlaneGeometry(1,1,24,1),{uT:DU.uT,uK:{value:0},uL:{value:1}},AV,`varying vec2 vU;uniform float uT,uL,uK;void main(){float v=abs(vU.y-.5)*2.,c=fract((vU.x*uL+v*34.)/74.-uT*1.6),a=smoothstep(0.,.05,c)*(1.-smoothstep(.5,.56,c))*(1.-smoothstep(.9,.97,v)),bd=.42*(1.-smoothstep(.93,1.,v));gl_FragColor=vec4(mix(vec3(.0,.22,.14),vec3(.75,1.,.86),a),max(a,bd)*uK);
    #include <colorspace_fragment>
   }`,4);return{f,b,w,k:0,key:''}}
 function dome(D,H,dt){if(!D&&!(DM&&DM.k>.02)){if(DM&&DM.f.visible)DM.f.visible=DM.b.visible=DM.w.visible=false;return}if(!DM)DM=mkDome();const M=DM;if(D)M.D=D;const d=M.D;M.k+=((D?D.k:0)-M.k)*Math.min(1,dt*9);
  const key=d.x+'_'+d.y;if(M.key!==key){/* the ground does not move: laid once per dome */M.key=key;M.t0=T;const p=M.f.geometry.attributes.position,uv=M.f.geometry.attributes.uv,n=Math.round(Math.sqrt(p.count)),half=1500,s=phone||low?[[0,0]]:[[0,0],[26,0],[-26,0],[0,26],[0,-26]];for(let i=0;i<p.count;i++){const mx=d.x+((i%n)/(n-1)*2-1)*half,my=d.y-200+(Math.floor(i/n)/(n-1)*2-1)*half;let h=-1e9;for(const[a,b]of s)h=Math.max(h,hAt(mx+a,my+b));p.setXYZ(i,wx(mx),h+(s.length>1?7:13),wz(my));uv.setXY(i,mx,my)}p.needsUpdate=uv.needsUpdate=true}
  const g=Math.min(1,(T-M.t0)/.42),pop=1-Math.pow(1-g,3)+Math.sin(g*Math.PI)*.12;DU.uT.value=T;DU.uK.value=M.k;DU.uP.value=d.p;DU.uI.value+=((d.in?1:0)-DU.uI.value)*Math.min(1,dt*10);DU.uW.value=d.wy;DU.uE.value=d.stop;DU.uS.value.set(d.x,d.y,d.r*Math.max(.05,pop));DU.uC.value.set(H.x,H.y);M.f.visible=M.b.visible=true;
  M.b.position.set(wx(d.x),hAt(d.x,d.y)-8,wz(d.y));M.b.scale.set(d.r*.98*pop,d.r*1.12*pop,d.r*.98*pop);
  const dx=d.x-H.x,dy=d.y-H.y,L=Math.hypot(dx,dy)||1,a=52,b=L-d.r*.98;M.w.visible=!!D&&d.way&&b-a>18;if(M.w.visible){const q=M.w.geometry.attributes.position,nx=-dy/L*46,ny=dx/L*46;for(let i=0;i<=24;i++){const t=(a+(b-a)*i/24)/L,h=hAt(H.x+dx*t,H.y+dy*t)+16;for(let e=0;e<2;e++){const sg=e?-1:1;q.setXYZ(e*25+i,wx(H.x+dx*t+nx*sg),h,wz(H.y+dy*t+ny*sg))}}q.needsUpdate=true;M.w.material.uniforms.uL.value=b-a;M.w.material.uniforms.uK.value=M.k}}
 /* ---- dizzy: three little stars circle the head, one goes out every third of the time ---- */
 const dzT=canvasTex(64,64,g=>{const im=g.createImageData(64,64),d=im.data;for(let y=0;y<64;y++)for(let x=0;x<64;x++){const u=Math.abs(x-31.5)/32,w=Math.abs(y-31.5)/32,r=Math.hypot(u,w),f=Math.max(0,1-r),b=Math.exp(-r*r*18),t=Math.exp(-Math.pow(u*w,.5)*10)*f*f,k=Math.min(1,b*1.2+t),i=(y*64+x)*4;d[i]=255;d[i+1]=205+50*b;d[i+2]=110+130*b;d[i+3]=255*k}g.putImageData(im,0,0)}),DZ=[];
 function dizzy(objs,as){let n=0;for(const o of objs){if(!(o.dz>0)||o.done||o.hide)continue;for(let k=0;k<Math.ceil(o.dz/3.34);k++){const m=DZ[n]||(DZ[n]=new Sprite(new SpriteMaterial({map:dzT,transparent:true,depthWrite:false,blending:AdditiveBlending})),S.add(DZ[n]),DZ[n]);n++;const a=T*4.6+k*2.094,s=(78+20*Math.sin(a))*as;m.visible=true;m.position.set(wx(o.x)+Math.cos(a)*72*as,hAt(o.x,o.y)+185*as+Math.sin(a*2)*7,wz(o.y)+Math.sin(a)*40*as);m.scale.set(s,s,1)}}for(;n<DZ.length;n++)DZ[n].visible=false}
 /* ---- the wave ---- */
 let W=null;const NX=low?56:phone?76:110,WID=WS[0]+900;
 /* cross-section from the thin sheet it leaves behind to the foot in front: [towards the front, height, heat] */
 const PF=[[-900,.015,0],[-700,.03,.05],[-500,.06,.12],[-380,.11,.2],[-290,.19,.26],[-215,.3,.36],[-150,.45,.46],[-98,.63,.6],[-55,.82,.78],[-20,.96,1],[12,1,1.1],[38,.965,1.2],[58,.88,1.25],[66,.78,1.15],[62,.68,.95],[50,.57,.75],[37,.45,.62],[29,.33,.55],[28,.21,.6],[36,.1,.8],[54,.02,1],[70,-.1,1]],NV=PF.length;
 const h1=x=>{const s=Math.sin(x*127.1)*43758.5453;return s-Math.floor(s)},n1=x=>{const i=Math.floor(x),f=x-i,k=f*f*(3-2*f);return h1(i)*(1-k)+h1(i+1)*k};
 const crest=(mx,t)=>.68+.34*n1(mx*.0052+t*.35)+.14*n1(mx*.017-t*.8);
 const lee=(mx,my,all)=>{let k=1;for(const q of all){const d=Math.hypot(q.x-mx,(q.y-my)*.8)/q.r;if(d<1.35)k=Math.min(k,Math.max(0,(d-.72)/.63))}return k*k*(3-2*k)};
 function mkWave(){const g=new BufferGeometry(),n=NX*NV,ix=[];for(let i=0;i<NX-1;i++)for(let j=0;j<NV-1;j++){const a=i*NV+j;ix.push(a,a+NV,a+1,a+1,a+NV,a+NV+1)}
  g.setAttribute('position',new Float32BufferAttribute(new Float32Array(n*3),3));g.setAttribute('normal',new Float32BufferAttribute(new Float32Array(n*3),3));const A=new Float32Array(n*3);for(let i=0;i<NX;i++)for(let j=0;j<NV;j++){const k=(i*NV+j)*3;A[k]=j/(NV-1);A[k+1]=PF[j][2];A[k+2]=1}g.setAttribute('aW',new Float32BufferAttribute(A,3));g.setIndex(ix);
  const m=new Mesh(g,new ShaderMaterial({uniforms:{uT:{value:0},uK:{value:1},uL:U.uLavaT,uD:U.uDet,uY:{value:0}},transparent:true,side:DoubleSide,
   vertexShader:'attribute vec3 aW;varying vec3 vW,vP,vN;void main(){vW=aW;vP=position;vN=normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec3 vW,vP,vN;uniform float uT,uK,uD,uY;uniform sampler2D uL;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float v=vW.x,heat=vW.y,x=vP.x;vec3 N=normalize(vN);float s=v*9.;/* the texture runs up the face and over the lip */
     vec2 q=vec2(x*.0042,s*.32-uT*.42);float a=n(q*vec2(5.,3.)),b=n(q*vec2(13.,5.)+4.),c=n(q*vec2(34.,9.)+9.);float st=a*.5+b*.32+c*.18;
     vec3 tx=mix(vec3(.9,.34,.06),texture2D(uL,vec2(x/360.,s*.22-uT*.3)).rgb*1.15,uD);
     float hot=clamp(heat*.85+(st-.5)*1.15,0.,1.4);vec3 col=mix(vec3(.13,.03,.028),vec3(.62,.1,.02),smoothstep(.12,.42,hot));col=mix(col,vec3(1.,.38,.05),smoothstep(.4,.72,hot));col=mix(col,vec3(1.,.74,.26),smoothstep(.74,1.02,hot));col=mix(col,vec3(1.,.96,.78),smoothstep(1.02,1.3,hot));
     col=mix(col,tx*(.55+hot*.7),.38*(1.-smoothstep(.9,1.2,hot)));
     /* plates of cooled crust ride on the back */vec2 cp=vec2(x*.02,(vP.z-uY)*.011);float cn=n(cp)*.6+n(cp*2.7+3.)*.28+n(cp*7.+9.)*.12,pl=smoothstep(.5,.56,cn)*(1.-smoothstep(.4,.62,v)),rim=smoothstep(.44,.5,cn)*(1.-smoothstep(.5,.56,cn))*(1.-smoothstep(.4,.62,v));col=mix(col,vec3(.075,.02,.014)*(.7+.9*c),pl*.93);col+=vec3(.55,.16,.02)*rim*.5;
     /* form: sky light from above, the hollow under the lip stays dark red and glows at the foot */float sun=clamp(dot(N,normalize(vec3(-.55,.75,-.3))),0.,1.);col*=.74+.42*sun;float under=smoothstep(.62,.7,v)*(1.-smoothstep(.86,.97,v));col*=1.-.42*under;
     float al=smoothstep(0.,.2,v+(st-.5)*.12)*uK;if(al*vW.z<.02)discard;gl_FragColor=vec4(col*1.12,al*smoothstep(0.,.25,vW.z));
     #include <colorspace_fragment>
    }`}));m.frustumCulled=false;m.renderOrder=6;S.add(m);
  const N=low?60:phone?110:200,pg=new BufferGeometry(),pp=new Float32Array(N*3).fill(-9999);pg.setAttribute('position',new Float32BufferAttribute(pp,3));const sp=new Points(pg,new PointsMaterial({map:glowTex('#ffb050'),size:phone?22:19,transparent:true,depthWrite:false,blending:AdditiveBlending,color:'#ffcf90'}));sp.frustumCulled=false;sp.renderOrder=7;S.add(sp);
  const L=new PointLight('#ff7a2c',0,1000,1);if(!low){L.visible=false;S.add(L)}return{m,g,sp,P:Array.from({length:N},()=>({l:0})),L}}
 let lift=0,hw=null;
 function waveH(mx,my){if(!hw)return 0;const f=hw.y-my;/* + = ahead of the crest */if(f>66||f<-500)return 0;let j=1;while(j<12&&PF[j][0]<f)j++;const a=PF[j-1],b=PF[j],k=(f-a[0])/(b[0]-a[0]||1);return(a[1]+(b[1]-a[1])*Math.max(0,Math.min(1,k)))*hw.H*crest(mx,T)*lee(mx,my,hw.all)}
 function wave(w,H,dt){if(!w||!(w.k>.01)){if(W){W.m.visible=W.sp.visible=W.L.visible=false}hw=null;return}if(!W)W=mkWave();const Hh=165*w.k;hw={y:w.y,H:Hh,all:w.all||[]};W.m.visible=W.sp.visible=W.L.visible=true;
  const p=W.g.attributes.position,aw=W.g.attributes.aW;for(let i=0;i<NX;i++){const mx=-450+WID*i/(NX-1),cr=crest(mx,T),wob=46*Math.sin(mx*.0061+T*.9)+20*Math.sin(mx*.017-T*1.4),near=hw.all.filter(q=>Math.abs(q.x-mx)<q.r*1.5);
    for(let j=0;j<NV;j++){const f=PF[j],my=w.y-f[0]*(f[0]>0?.75+cr*.45:1)-wob,gy=hAt(mx,my),lk=near.length?lee(mx,my,near):1,k=i*NV+j;
     /* over the rock the sheet follows the ground, the body stays level: a wave does not copy every bump */p.setXYZ(k,mx-WS[0]/2,gy*(f[1]>.3?.55:.9)+(f[1]>.3?14:4)+f[1]*Hh*cr*lk-(1-lk)*22,wz(my));aw.setZ(k,lk)}}
  p.needsUpdate=aw.needsUpdate=true;W.g.computeVertexNormals();const u=W.m.material.uniforms;u.uT.value=T;u.uK.value=Math.min(1,w.k*1.4);u.uY.value=wz(w.y);
  const P=W.sp.geometry.attributes.position;let em=Math.ceil(dt*(low?60:190)*w.k);W.P.forEach((q,i)=>{if(!(q.l>0)){if(em>0){em--;const mx=H.x+(Math.random()-.5)*1700,lk=lee(mx,w.y,hw.all);q.l=lk>.5?.5+Math.random()*.6:.01;q.x=mx-WS[0]/2;q.y=hAt(mx,w.y)*.55+Hh*crest(mx,T)*lk;q.z=wz(w.y)-40;q.vx=(Math.random()-.5)*150;q.vy=120+Math.random()*260;q.vz=-420-Math.random()*420}else{P.setXYZ(i,0,-9999,0);return}}q.l-=dt;q.vy-=620*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;P.setXYZ(i,q.x,q.l>0?q.y:-9999,q.z)});P.needsUpdate=true;
  W.L.position.set(wx(H.x),hAt(H.x,Math.min(WS[1],w.y))+150,wz(w.y)-150);W.L.intensity=150*w.k*(.92+.08*Math.sin(T*11))}
 /* everything that used to be made in the middle of play, made at the start (ex3d-src.js warmStep builds its shaders); the lamp counts as a light only while a wave runs */
 function warm(){if(!W)W=mkWave();W.m.visible=W.sp.visible=false;if(!DM){DM=mkDome();DM.f.visible=DM.b.visible=DM.w.visible=false}if(!AIM[0]){AIM[0]=mkAim();HITR[0]=mkRing()}GL.forEach(g=>{if(!g.m.material.map){g.m.material.map=smokeT;g.m.material.needsUpdate=true}})}
 return{warm,get lamp(){return W&&!low?W.L:null},lift:()=>lift,waveH,tick(v,dt,H,objs,as){T+=dt;v=v||{};(v.ev||[]).forEach(event);v.ev=[];if(v.gone)pieces(v,dt);parts(dt);aims(v,dt);dome(v.dome,H,dt);dizzy(objs,as);wave(v.wave,H,dt);const to=hw?Math.max(0,waveH(H.x,H.y)):0;lift+=(to-lift)*Math.min(1,dt*(to>lift?16:7))}}}
