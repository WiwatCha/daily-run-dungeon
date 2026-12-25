/* Two map trials for Zephyra (TUM 24 Dec 2026 "ทำทุกไอเดียมาให้ทดลองเล่นเลยได้ไหม"). Part of lib/ex3d.min.js; the rules live in js/src/39z-forge.js, this file only draws them.
   st.fg = {trail:[[x,y]..], hot, ring:{p:[[x,y]..],k,a}, guide:{p,a}, wake:{x,y,p:[[x,y,age]..],up,hot,a}}, all in map px. Nothing is made until the first st.fg arrives.
   - trail / ring / guide: a flat ribbon of light, gold at the head and teal at the tail, that hangs a little above the ground
   - wake: a V of torn cloud on the top cloud layer plus the hump of whatever swims under it; islands hide it because it is real geometry below them */
import {ShaderMaterial,Mesh,BufferGeometry,Float32BufferAttribute,DoubleSide,AdditiveBlending,NormalBlending,SphereGeometry,Color} from 'three';
export function forgeFx(X){
 const {S,hAt,wx,wz,noise}=X;
 const VS='attribute float aA;varying vec2 vU;varying float vA;varying vec3 vP;void main(){vU=uv;vA=aA;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}';
 /* pts = [{x,y,h,w,a,u}] -> strip */
 function ribbon(N,frag,uni,blend,order){const g=new BufferGeometry(),P=new Float32Array(N*6),U=new Float32Array(N*4),A=new Float32Array(N*2),ix=[];for(let i=0;i<N-1;i++){const a=i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2)}
  g.setAttribute('position',new Float32BufferAttribute(P,3));g.setAttribute('uv',new Float32BufferAttribute(U,2));g.setAttribute('aA',new Float32BufferAttribute(A,1));g.setIndex(ix);
  const m=new Mesh(g,new ShaderMaterial({uniforms:Object.assign({uT:{value:0},uH:{value:0},uK:{value:1},uN:{value:noise}},uni||{}),vertexShader:VS,fragmentShader:frag,transparent:true,depthWrite:false,side:DoubleSide,blending:blend||AdditiveBlending}));
  m.frustumCulled=false;m.renderOrder=order||4;m.visible=false;S.add(m);
  m.set=pts=>{const n=Math.min(N,pts.length);m.visible=n>1;if(n<2)return;const p=g.attributes.position,u=g.attributes.uv,a=g.attributes.aA;
   for(let i=0;i<n;i++){const q=pts[i],b=pts[Math.max(0,i-1)],c=pts[Math.min(n-1,i+1)],dx=c.x-b.x,dy=c.y-b.y,l=Math.hypot(dx,dy)||1,nx=-dy/l*q.w,ny=dx/l*q.w;
    p.setXYZ(i*2,wx(q.x+nx),q.h,wz(q.y+ny));p.setXYZ(i*2+1,wx(q.x-nx),q.h,wz(q.y-ny));u.setXY(i*2,q.u,-1);u.setXY(i*2+1,q.u,1);a.setX(i*2,q.a);a.setX(i*2+1,q.a)}
   p.needsUpdate=u.needsUpdate=a.needsUpdate=true;g.setDrawRange(0,(n-1)*6)};return m}
 const LIGHT=`varying vec2 vU;varying float vA;uniform float uT,uH,uK;uniform sampler2D uN;
  void main(){float v=abs(vU.y),n=texture2D(uN,vec2(vU.x*.0016-uT*.35,vU.y*.18+.3)).r,core=exp(-v*v*42.),halo=exp(-v*v*5.)*(1.-v);
   float run=pow(.5+.5*sin(vU.x*.035-uT*9.),6.);vec3 tail=vec3(.16,.72,.78),head=vec3(1.,.74,.26),c=mix(tail,head,smoothstep(.35,1.,vA+uH));
   vec3 k=c*halo*(.35+.7*n)+mix(c,vec3(1.),.7)*core*(.8+.5*run);float a=smoothstep(0.,.3,vA)*uK;gl_FragColor=vec4(k*a*(1.+uH*.8),1.);
   #include <colorspace_fragment>
  }`;
 let trail,ring,guide,wake,hump,T=0;
 const ground=q=>hAt(q[0],q[1])+44;
 /* heights glide over the island edges instead of stepping */
 const strip=(L,w,af,closed)=>{const h=L.map(ground),n=L.length;let u=0;return L.map((q,i)=>{let s=0,c=0;for(let j=-4;j<=4;j++){const k=closed?(i+j+n)%n:i+j;if(k>=0&&k<n){s+=h[k];c++}}if(i)u+=Math.hypot(q[0]-L[i-1][0],q[1]-L[i-1][1]);return{x:q[0],y:q[1],h:s/c,w,a:af(i/(n-1||1),q),u}})};
 function make(){trail=ribbon(140,LIGHT);ring=ribbon(140,LIGHT,null,null,5);guide=ribbon(100,`varying vec2 vU;varying float vA;uniform float uT,uK;void main(){float v=abs(vU.y),d=smoothstep(.1,.3,sin(vU.x*.05-uT*3.2)),h=exp(-v*v*7.)*(1.-v);gl_FragColor=vec4(mix(vec3(.3,.85,.85),vec3(1.,.86,.5),h)*h*d*uK,1.);
   #include <colorspace_fragment>
  }`);
  wake=ribbon(70,`varying vec2 vU;varying float vA;uniform float uT,uH,uK;uniform sampler2D uN;
   void main(){float v=abs(vU.y),n=texture2D(uN,vec2(vU.x*.0019,vU.y*.3+uT*.02)).r,m=texture2D(uN,vec2(vU.x*.006+.4,vU.y*.8)).g;
    /* two torn crests, a dark trough between them, small ripples that run off to the sides */
    float e=v+(n-.5)*.35,cr=smoothstep(.5,.74,e)*(1.-smoothstep(.78,1.,e)),tr=1.-smoothstep(.2,.62,e),rp=pow(.5+.5*sin(vU.x*.06+v*9.),3.)*smoothstep(.15,.4,v)*(1.-smoothstep(.5,.8,v));
    float foam=cr*(.45+1.1*m)+rp*.4*m;vec3 c=mix(vec3(.08,.17,.2),vec3(.7,.86,.85),clamp(foam*1.1,0.,1.));c=mix(c,vec3(1.,.62,.3),uH*tr*vA*.75);
    float a=clamp(foam*.95+tr*.62,0.,1.)*smoothstep(0.,.5,vA)*uK*(1.-smoothstep(.85,1.,v));gl_FragColor=vec4(c,a);
    #include <colorspace_fragment>
   }`,null,NormalBlending,2);
  hump=new Mesh(new SphereGeometry(1,56,28,0,6.2832,0,1.8),new ShaderMaterial({uniforms:{uT:{value:0},uH:{value:0},uK:{value:1},uN:{value:noise}},transparent:true,depthWrite:false,
   vertexShader:`varying vec3 vN,vP;uniform float uT;void main(){vec3 p=position,n=normal;float a=sin(p.x*5.1+uT*1.7)*cos(p.z*4.3-uT*1.3),b=sin(p.x*9.7-uT*2.3+p.y*6.)*sin(p.z*8.9+uT*1.9);float k=a*.09+b*.05;p*=1.+k;
     n=normalize(n-vec3(cos(p.x*5.1+uT*1.7)*.35,0.,-sin(p.z*4.3-uT*1.3)*.35)-vec3(cos(p.x*9.7-uT*2.3)*.22,0.,cos(p.z*8.9+uT*1.9)*.22));vN=n;vP=p;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
   fragmentShader:`varying vec3 vN,vP;uniform float uT,uH,uK;uniform sampler2D uN;void main(){float n=texture2D(uN,vP.xz*.16+vec2(uT*.03,-uT*.05)).r,m=texture2D(uN,vP.xz*.37+vec2(-uT*.06,vP.y*.2)).g;float l=clamp(dot(normalize(vN),normalize(vec3(-.5,.75,.35))),0.,1.);
     vec3 c=mix(vec3(.1,.19,.22),vec3(.55,.72,.72),smoothstep(.1,.95,l+(n-.5)*.7));c=mix(c,vec3(.78,.9,.88),smoothstep(.55,.8,m)*l*.5);
     /* something lit moves inside just before it leaps */float g=uH*smoothstep(.2,.95,1.-length(vP.xz)*.8)*(.55+.9*(n-.3));c=mix(c,vec3(.95,.3,.06),clamp(g*1.1,0.,.9));c+=vec3(.9,.5,.15)*pow(clamp(g,0.,1.),3.)*.45;
     float a=smoothstep(.02,.5,vP.y+(m-.5)*.45)*uK*.96;gl_FragColor=vec4(c,a);
     #include <colorspace_fragment>
    }`}));hump.renderOrder=3;hump.frustumCulled=false;S.add(hump)}
 return(fg,dt)=>{T+=dt;if(!fg){if(trail)trail.visible=ring.visible=guide.visible=wake.visible=hump.visible=false;return}if(!trail)make();for(const m of [trail,ring,guide,wake,hump])m.material.uniforms.uT.value=T;
  const L=fg.trail||[];if(L.length>1){trail.material.uniforms.uH.value=fg.hot||0;trail.set(strip(L,20+6*(fg.hot||0),i=>i))}else trail.visible=false;
  const R=fg.ring;if(R&&R.p.length>2){const p=R.p.concat([R.p[0]]);ring.material.uniforms.uH.value=1;ring.material.uniforms.uK.value=R.a;ring.set(strip(p,30+26*R.k,()=>1))}else ring.visible=false;
  const G=fg.guide;if(G&&G.a>.01){guide.material.uniforms.uK.value=G.a;guide.set(strip(G.p,17,()=>1,1))}else guide.visible=false;
  const W=fg.wake;if(W&&W.a>.01){let u=0;const P=W.p.map((q,i)=>{if(i)u+=Math.hypot(q[0]-W.p[i-1][0],q[1]-W.p[i-1][1]);return{x:q[0],y:q[1],h:-66+i*.05,w:34+q[2]*62,a:Math.max(0,1-q[2]/2.6),u:q[3]||u}});wake.material.uniforms.uH.value=W.hot;wake.material.uniforms.uK.value=W.a;wake.set(P);
    hump.visible=true;hump.material.uniforms.uH.value=W.hot;hump.material.uniforms.uK.value=W.a;hump.position.set(wx(W.x),-92+W.up*58,wz(W.y));hump.scale.set(64+W.up*14,Math.max(1,26+W.up*78),86+W.up*30);hump.rotation.y=W.d||0;hump.visible=W.up>-.4}else wake.visible=hump.visible=false}}
