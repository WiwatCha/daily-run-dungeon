// Ignis only. TFX exposes flight/warp scenes, not Three constructors. Use two WebGL2
// passes so this needs neither a second Three bundle nor a TFX rebuild.
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
const ease=t=>t*t*(3-2*t);
const canvas=()=>document.createElement('canvas');

// x,z = painted pixel coordinates. At k=0 this matches the DOM camera exactly.
export function camera(w,h,s,cx,cy,[x,z],ground,k,top,bottom){
 const pitch=1.02*k, sin=Math.sin(pitch),cos=Math.cos(pitch);
 const zoom=mix(s,Math.min(w/800,(bottom-top)/580,1.55),k);
 const perspective=k/1050;
 const ax=mix(x*s-cx,w*.5,k),ay=mix(z*s-cy,top+(bottom-top)*.61,k);
 function project(X,Z,H){
  const d=Z-z,u=(H-ground)*k,depth=d*sin+u*cos;
  const scale=zoom/Math.max(.05,1-depth*perspective);
  return [ax+(X-x)*scale,ay+(d*cos-u*sin)*scale,scale,depth];
 }
 function unproject(X,Y){
  const dy=Y-ay,d=dy/Math.max(.08,zoom*cos+dy*sin*perspective);
  return [x+(X-ax)*(1-d*sin*perspective)/zoom,z+d];
 }
 return {project,unproject,uniforms:[[x,z,ground,k],[ax,ay,zoom,perspective],[w,h,sin,cos]]};
}

// Three consecutive one-second samples, excluding pauses and the fold itself.
export function monitor(){
 let frames=0,ms=0,bad=0;
 return dt=>{
  if(dt<=0){frames=ms=bad=0;return false}
  frames++;ms+=dt;
  if(ms<1000)return false;
  // Round the measured window to 1 ms so 30 × (1000/30) does not trip the guard.
  bad=frames*1000<30*Math.round(ms)?bad+1:0;frames=ms=0;
  return bad>=3;
 };
}

function terrain(img,W){
 const nx=120,nz=215,c=canvas();c.width=nx+1;c.height=nz+1;
 const ctx=c.getContext('2d');ctx.imageSmoothingQuality='high';
 ctx.drawImage(img,0,0,c.width,c.height);
 const pixels=ctx.getImageData(0,0,c.width,c.height).data;
 const relief=new Float32Array(c.width*c.height),heat=relief.slice();
 const index=(i,j)=>clamp(j,0,nz)*c.width+clamp(i,0,nx);
 for(let n=0;n<heat.length;n++){
  const r=pixels[n*4],g=pixels[n*4+1],b=pixels[n*4+2];
  heat[n]=ease(clamp((r-b-60)/115))*clamp((r-110)/90);
  relief[n]=clamp((r+g+b-95)/150);
 }
 const blur=(a,i,j)=>(a[index(i,j)]*4+a[index(i-1,j)]+a[index(i+1,j)]+a[index(i,j-1)]+a[index(i,j+1)])/8;
 const heights=relief.slice();
 for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){
  const n=index(i,j),x=i*W.w/nx,z=j*W.h/nz;
  const hill=13*Math.sin(x/96+z/120)+9*Math.cos(z/55-x/140);
  const rim=clamp((Math.abs(x-540)-350)/180);
  const rock=34+hill+rim*42+blur(relief,i,j)*21+62*clamp((685-z)/180);
  heights[n]=mix(rock,-8,ease(clamp(blur(heat,i,j)*1.65)));
 }
 function height(x,z){
  const u=x*nx/W.w,v=z*nz/W.h,i=Math.floor(u),j=Math.floor(v);
  const row=y=>mix(heights[index(i,y)],heights[index(i+1,y)],u-i);
  return mix(row(j),row(j+1),v-j);
 }
 const vertices=[],indices=[];
 // position (x,height,z), material, local height, lava bounce, baked soft shadow
 const add=(x,y,z,m,t,bounce=0,shade=0)=>vertices.push(x,y,z,m,t,bounce,shade);
 const shadows=[];
 function spire(x,z,r,h,material,rings,lean=0,sides=6,base=height(x,z)-12){
  const start=vertices.length/7;
  let light=.16;
  for(let a=0;a<8;a++){
   const i=Math.round((x+Math.cos(a*.785)*r*1.4)*nx/W.w);
   const j=Math.round((z+Math.sin(a*.785)*r*1.4)*nz/W.h);
   light+=blur(heat,i,j)*.23;
  }
  for(const [y,radius] of rings)for(let s=0;s<sides;s++){
   const a=(s+.25)*Math.PI*2/sides;
   add(x+lean*y+Math.cos(a)*radius*r,base+y*h,z+Math.sin(a)*radius*r,material,y,light);
  }
  for(let j=1;j<rings.length;j++)for(let i=0;i<sides;i++){
   const a=start+(j-1)*sides+i,b=start+(j-1)*sides+(i+1)%sides;
   indices.push(a,b,a+sides,b,b+sides,a+sides);
  }
  if(material<4)shadows.push([x-h*.12,z+10,r*1.9,r*1.28]);
 }
 const basalt=[[-.35,1.15],[.25,1],[.84,.71],[1,.42],[1,0]];
 const gem=[[-.25,1],[.14,1],[.74,.75],[1,0]];
 for(const [x,z,r,h] of [[122,1720,62,90],[938,1610,55,96],[276,1430,32,48],
  [714,1490,36,48],[730,1140,50,76],[195,952,44,72],[786,638,55,104],
  [281,592,87,139],[458,619,65,101],[636,573,73,94],[88,408,74,107],[971,449,79,104]]){
  spire(x,z,r,h,1,basalt,-r*.27,7);
  spire(x+r*.8,z+18,r*.56,h*.59,1,basalt,r*.18);
 }
 for(const [x,z,h] of [[67,1420,204],[1000,1447,218],[939,884,222],[1022,326,117],[234,1627,79],[847,1750,96]]){
  for(let j=-1;j<=1;j++)spire(x+j*h*.17,z+Math.abs(j)*21,h*(j?.13:.18),
   h*(j?.64:1),j===1?3:2,gem,(j-.18)*h*.27,5);
 }
 // Scarlette's fortress. Stepped dark towers with molten bands, bevels and spires.
 const tower=[[-.55,1.14],[.14,1],[.17,.83],[.62,.82],[.66,1.04],[.73,1.04],[.76,.68],[.82,.68],[1,0]];
 for(const [x,z,r,h] of [[540,291,92,330],[428,323,53,235],[652,323,53,235],
   [376,400,43,150],[704,400,43,150],[540,393,74,163],[465,430,32,113],[615,430,32,113]])
  spire(x,z,r,h,4,tower,0,8,86);
 shadows.push([540,388,275,170]);
 W.walls.forEach((z,j)=>{
  for(let i=0;i<=54;i++)spire(20*i,z+6*Math.cos(i*1.6),17,86+37*Math.sin(i*7.3),
   5+j,gem,12*Math.sin(i*3),5,height(i*20,z)-18);
 });
 // A sloping apron beyond the playable edge fills the foreground at the landing site.
 // Only the inside of the map participates in navigation and height queries.
 const start=vertices.length/7,margin=15;
 const border=(i,n)=>clamp(i,0,n)*W.w/n+(i-clamp(i,0,n))*52;
 for(let j=0;j<=nz+margin;j++)for(let i=-margin;i<=nx+margin;i++){
  const x=border(i,nx),z=j<=nz?j*W.h/nz:W.h+(j-nz)*52;
  const edge=Math.max(0,-x,x-W.w,z-W.h);
  let shade=0;
  for(const [u,v,a,b] of shadows){
   if(Math.abs(x-u)>a||Math.abs(z-v)>b)continue;
   shade=Math.max(shade,clamp(1-((x-u)/a)**2-((z-v)/b)**2)**2);
  }
  const y=mix(heights[index(i,j)],-92+22*Math.sin(x*.02+z*.03),ease(clamp(edge/170)));
  add(x,y,z,0,edge,blur(heat,i,j),shade);
  if(i<nx+margin&&j<nz+margin){
   const stride=c.width+margin*2,a=start+j*stride+i+margin,b=a+stride;
   indices.push(a,b,a+1,b,b+1,a+1);
  }
 }
 return {vertices:new Float32Array(vertices),indices:new Uint32Array(indices),height};
}

const vertex=`#version 300 es
precision highp float;
layout(location=0) in vec3 point;
layout(location=1) in vec4 surface;
uniform vec4 focus,eye,viewport;
uniform float seconds;
out vec3 world;
out vec4 info;
out float depth;
void main(){
 world=point;
 info=surface;
 float k=focus.w;
 if(surface.x>4.5){
  world.y+=surface.y*(16.*sin(seconds*5.+point.x*.06)+8.*cos(seconds*8.+point.x*.15));
 }
 float h=(world.y-focus.z)*k,d=world.z-focus.y;
 depth=d*viewport.z+h*viewport.w;
 float w=1.-depth*eye.w;
 vec2 offset=vec2(world.x-focus.x,d*viewport.w-h*viewport.z);
 vec2 pos=eye.xy*w+offset*eye.z;
 gl_Position=vec4((pos/viewport.xy*2.-w)*vec2(1.,-1.),-depth/3200.,w);
}`;

const fragment=`#version 300 es
precision highp float;
in vec3 world;
in vec4 info;
in float depth;
uniform sampler2D painting,veil;
uniform vec4 focus;
uniform vec2 closed;
uniform float seconds;
out vec4 frag;
void main(){
 vec2 uv=world.xz/vec2(1080.,1935.);
 vec3 art=texture(painting,uv).rgb;
 vec3 n=normalize(cross(dFdx(world),dFdy(world)));
 if(n.y<0.)n=-n;
 float k=focus.w,m=info.x,t=info.y;
 float light=dot(n,normalize(vec3(-.45,.82,.37)));
 float face=.25+.31*smoothstep(-.1,.02,light)+.33*smoothstep(.55,.63,light)+.11*light;
 float pulse=.85+.15*sin(seconds*2.+world.z*.026+sin(world.x*.037));
 vec3 lava=mix(vec3(1.,.19,.035),vec3(1.,.82,.25),smoothstep(.18,.64,art.g));
 float hot=smoothstep(.34,.72,art.r-art.b)*smoothstep(.46,.91,art.r);
 vec3 color=art*(.56+.61*face)*(1.-info.w*.66);
 color+=vec3(1.,.22,.04)*info.z*.19+lava*hot*pulse*.33;
 if(m>.5){
  if(k<.015)discard;
  vec3 low=vec3(.105,.052,.104),high=vec3(.39,.23,.27);
  if(m>1.5&&m<3.5){
   low=m<2.5?vec3(.14,.05,.28):vec3(.42,.08,.12);
   high=m<2.5?vec3(.81,.56,1.):vec3(1.,.68,.29);
   high+=.24*smoothstep(.70,1.,t);
  }
  color=mix(low,high,clamp((face*.76+t*.49-.22),0.,1.));
  color+=vec3(1.,.24,.05)*(.17+info.z)*pow(max(0.,1.-t),2.)*(.44+.38*n.x)*pulse;
  if(m>3.5&&m<4.5){
   float slit=abs(sin(atan(n.z,n.x)*4.+world.x*.103+world.z*.037));
   float windows=(1.-smoothstep(.12,.24,slit))*smoothstep(.23,.32,t)*(1.-smoothstep(.51,.59,t));
   color*=.68;
   color+=vec3(1.,.25,.04)*(windows+smoothstep(.64,.67,t)*(1.-smoothstep(.7,.72,t)))*pulse;
  }
  if(m>4.5){
   if((m<5.5?closed.x:closed.y)<.5)discard;
   color=mix(vec3(1.,.96,.53),vec3(.96,.08,.02),smoothstep(.08,.91,t))*(.77+face*.38);
  }
  color=mix(art,color,smoothstep(.0,.62,k));
 }
 if(m<.5&&t>0.){
  float edge=smoothstep(0.,340.,t);
  color=mix(color,vec3(.115,.027,.064),edge*.84);
  color*=1.-.43*smoothstep(0.,120.,t);
  color=mix(vec3(.07,.025,.065),color,smoothstep(.0,.34,k));
 }
 color=mix(art,color,(m<.5&&t>0.)?1.:k);
 float fog=texture(veil,uv).a;
 color=mix(color,vec3(.054,.019,.058),fog*(1.-.48*k));
 color=mix(color,vec3(.31,.098,.115),smoothstep(260.,1350.,-depth)*k*.79);
 frag=vec4(color,.5+depth/3000.);
}`;

const quad=`#version 300 es
out vec2 uv;
void main(){
 uv=vec2(float((gl_VertexID<<1)&2),float(gl_VertexID&2));
 gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const lens=`#version 300 es
precision highp float;
uniform sampler2D scene,painting;
uniform float fold;
in vec2 uv;
out vec4 frag;
void main(){
 vec4 center=texture(scene,uv);
 float blur=smoothstep(.065,.23,abs(center.a-.5))*fold;
 vec3 color=center.rgb;
 if(blur>.02){
  vec2 d=vec2(2.8*blur)/vec2(textureSize(scene,0));
  color=(color*2.+texture(scene,uv+d).rgb+texture(scene,uv-d).rgb
       +texture(scene,uv+vec2(-d.x,d.y)).rgb+texture(scene,uv+vec2(d.x,-d.y)).rgb)/6.;
 }
 // At the cliffs, fade into the ash below the floating plateau.
 if(center.a<.01){
  vec2 skyUV=vec2(.04+.33*uv.x,.01+.13*(1.-uv.y));
  vec3 sky=textureLod(painting,skyUV,2.5).rgb;
  color=mix(vec3(.07,.025,.065),sky*.84+vec3(.1,.025,.02),uv.y*fold);
 }
 frag=vec4(color,1.);
}`;

function renderer(cv,img,mesh){
 const gl=cv.getContext('webgl2',{alpha:false,antialias:false});
 if(!gl)throw Error('WebGL 2 unavailable');
 const resources=[];
 function alloc(kind){
  const obj=gl['create'+kind]();
  resources.push(()=>gl['delete'+kind](obj));return obj;
 }
 function link(vs,fs){
  const p=alloc('Program');
  for(const [type,source] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
   const s=gl.createShader(type);
   gl.shaderSource(s,source);gl.compileShader(s);
   if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
   gl.attachShader(p,s);gl.deleteShader(s);
  }
  gl.linkProgram(p);
  if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(p));
  gl.useProgram(p);return name=>gl.getUniformLocation(p,name);
 }
 const landscape=link(vertex,fragment),main=gl.getParameter(gl.CURRENT_PROGRAM);
 gl.uniform1i(landscape('veil'),1);
 const params=['focus','eye','viewport','seconds','closed'].map(landscape);
 const post=link(quad,lens),effect=gl.getParameter(gl.CURRENT_PROGRAM),amount=post('fold');
 gl.uniform1i(post('scene'),2);
 const vao=alloc('VertexArray');gl.bindVertexArray(vao);
 gl.bindBuffer(gl.ARRAY_BUFFER,alloc('Buffer'));
 gl.bufferData(gl.ARRAY_BUFFER,mesh.vertices,gl.STATIC_DRAW);
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,alloc('Buffer'));
 gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.indices,gl.STATIC_DRAW);
 gl.enableVertexAttribArray(0);gl.enableVertexAttribArray(1);
 gl.vertexAttribPointer(0,3,gl.FLOAT,false,28,0);
 gl.vertexAttribPointer(1,4,gl.FLOAT,false,28,12);
 const tex=gl.TEXTURE_2D,fb=gl.FRAMEBUFFER,rb=gl.RENDERBUFFER;
 for(let i=0;i<3;i++){
  gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(tex,alloc('Texture'));
  gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,i?gl.LINEAR:gl.LINEAR_MIPMAP_LINEAR);
  for(const edge of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,edge,i?gl.CLAMP_TO_EDGE:gl.MIRRORED_REPEAT);
  if(!i){gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);gl.generateMipmap(tex)}
 }
 const color=gl.getParameter(gl.TEXTURE_BINDING_2D),target=alloc('Framebuffer'),depth=alloc('Renderbuffer');
 let fogVersion=null,lastFog=null,size='';
 function draw(cam,now,fog,x,walls,phone,reduced){
  const [[,,,k],,[w,h]]=cam.uniforms;
  // Scale the backdrop alone on slow renderers. DOM sprites stay at native resolution.
  const budget=reduced?(phone?145000:380000):1350000;
  const dpr=Math.min(devicePixelRatio,phone?1.15:1.35,Math.sqrt(budget/(w*h)));
  gl.bindFramebuffer(fb,target);
  if(size!==[w,h,dpr].join()){
   size=[w,h,dpr].join();cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);
   gl.activeTexture(gl.TEXTURE2);
   gl.texImage2D(tex,0,gl.RGBA,cv.width,cv.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
   gl.framebufferTexture2D(fb,gl.COLOR_ATTACHMENT0,tex,color,0);
   gl.bindRenderbuffer(rb,depth);
   gl.renderbufferStorage(rb,gl.DEPTH_COMPONENT24,cv.width,cv.height);
   gl.framebufferRenderbuffer(fb,gl.DEPTH_ATTACHMENT,rb,depth);
   if(gl.checkFramebufferStatus(fb)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete fold buffer');
  }
  if(lastFog!==fog||fogVersion!==x.fogv){
   lastFog=fog;fogVersion=x.fogv;gl.activeTexture(gl.TEXTURE1);
   gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,fog);
  }
  gl.viewport(0,0,cv.width,cv.height);gl.enable(gl.DEPTH_TEST);
  gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.useProgram(main);gl.bindVertexArray(vao);
  cam.uniforms.forEach((v,i)=>gl.uniform4fv(params[i],v));
  gl.uniform1f(params[3],now/1000);gl.uniform2fv(params[4],walls);
  gl.drawElements(gl.TRIANGLES,mesh.indices.length,gl.UNSIGNED_INT,0);
  gl.bindFramebuffer(fb,null);gl.disable(gl.DEPTH_TEST);
  gl.bindVertexArray(null);gl.useProgram(effect);gl.uniform1f(amount,k);
  gl.drawArrays(gl.TRIANGLES,0,3);
 }
 return {draw,dispose:()=>resources.reverse().forEach(release=>release())};
}

export function createFold(img,W,wallOpen,phone,busy){
 let root,field,world,actors,fog,cam,mesh,gpu,button,portrait;
 let k=0,target=0,previous=0,slow=false,altitude,late=0,reduced=false;
 const cv=canvas(),sample=monitor();
 cv.className='ig-scene';cv.setAttribute('aria-hidden','true');
 cv.addEventListener('webglcontextlost',()=>{slow=true;target=k=0;reset();label()});
 function label(){
  button.textContent=slow?'2D · FPS':(phone()?'':'Shift  ')+(target?'↗ 2D':'↘ 3D');
  button.disabled=slow;
  button.setAttribute('aria-pressed',String(!!target));
  button.title=slow?'Low FPS · 2D':'Shift · 2D ⇄ 3D';
 }
 function place(ph){
  portrait=ph;
  const host=root.querySelector(ph?'.ex-ptop':'.ex-wing.l');
  host.prepend(button);label();
 }
 function mount(v){
  root=v;field=v.querySelector('#exf');world=v.querySelector('#exw');fog=v.querySelector('#exfog');
  actors=[v.querySelector('#exme'),...world.querySelectorAll('.ex-o')];
  button=document.createElement('button');button.type='button';button.className='ig-toggle';
  button.setAttribute('aria-label','2D ⇄ 3D');button.setAttribute('aria-keyshortcuts','Shift');
  button.onclick=()=>{button.blur();toggle()};
  place(innerWidth<innerHeight*1.05);field.prepend(cv);
  previous=0;sample(0);
 }
 function toggle(){
  if(!root?.isConnected||busy()||slow)return;
  target=1-target;label();sample(0);
 }
 function reset(){
  field.classList.remove('ig-on');delete field.dataset.fold;cam=null;
  for(const el of actors){
   el.style.removeProperty('transform');el.style.removeProperty('visibility');
  }
  for(const wall of world.querySelectorAll('.ex-wall')){
   wall.style.removeProperty('transform');wall.style.removeProperty('transform-origin');
  }
  for(const el of world.querySelectorAll('.ex-pop'))el.style.removeProperty('translate');
 }
 function steer(mouse,st){
  if(!cam||!field.isConnected)return;
  const r=field.getBoundingClientRect(),s=portrait?.62:field.clientWidth/W.w;
  const [x,z]=cam.unproject(mouse.cx-r.left,mouse.cy-r.top);
  mouse.cx=r.left+x*s-st.cx;mouse.cy=r.top+z*s-st.cy;
 }
 function tick(now,x,st){
  const ph=innerWidth<innerHeight*1.05;
  if(ph!==portrait)place(ph);
  const elapsed=previous?now-previous:0;
  previous=now;
  if(!k&&!target&&(gpu||slow))return;
  if(busy()){sample(0);previous=0;return}
  // Prime shaders in the opt-in top-down view, before the first timed camera move.
  const warm=!gpu;
  if(warm){mesh=terrain(img,W);gpu=renderer(cv,img,mesh)}
  if(k>0&&!reduced){
   late=elapsed>38?late+1:0;
   if(late>=3)reduced=true;
  }
  k=clamp(k+(target?1:-1)*elapsed/600);
  if(!k&&!warm){
   reset();
   if(slow){gpu.dispose();gpu=null;mesh=null}
   return;
  }
  if(k===1&&phone()&&sample(elapsed)){
   slow=true;target=0;label();
  }
  const f=ease(k),w=field.clientWidth,h=field.clientHeight,s=ph?.62:w/W.w;
  if(!w||!h)return;
  const pt=root.querySelector('.ex-ptop');
  const sheet=root.querySelector('.ex-psheet.on')||root.querySelector('.ex-pnova');
  // Also respect the phone slash control when the batch includes the new HUD.
  const slash=ph&&root.querySelector('.ex-slb');
  const top=ph?pt.offsetTop+pt.offsetHeight+10:0;
  const bottom=ph?Math.min(sheet.offsetTop,slash?.offsetHeight?slash.offsetTop:h)-10:h;
  const [mx,mz]=x.p;
  const surface=(mesh.height(mx-22,mz)+mesh.height(mx+22,mz)+mesh.height(mx,mz-22)+mesh.height(mx,mz+22))*.25;
  altitude=mix(altitude??surface,surface,1-Math.exp(-elapsed/135));
  const ground=altitude+56;
  cam=camera(w,h,s,st.cx,st.cy,x.p,ground,f,top,bottom);
  gpu.draw(cam,now,fog,x,W.walls.map((_,i)=>wallOpen(x,i)?0:1),phone(),reduced);
  if(!k){cam=null;return}
  field.classList.add('ig-on');
  field.dataset.fold=k===1?'3d':target?'down':'up';
  field.style.setProperty('--ig-fade',String(1-f));
  for(const wall of world.querySelectorAll('.ex-wall')){
   const z=parseFloat(wall.style.top);
   wall.style.transformOrigin='0 0';
   wall.style.transform='translate('+(-st.cx)+'px,'+(z*(s-1)-st.cy)+'px) scale('+s+')';
  }
  // DOM billboards are composited after the lens pass. Keep the original nodes
  // for the slash flipbook, behaviour indicators, pickups and encounter zoom.
  const occupied=[];
  for(const el of actors){
   const hero=el.id==='exme',o=hero?null:x.o[+el.dataset.o];
   if(o&&(o.done&&o.t!=='core'||el.classList.contains('fog')))continue;
   const foe=hero||['fight','gate','elite','boss'].includes(o.t);
   const [u,v]=hero?x.p:[o.x,o.y];
   const size=(hero&&ph)||o?.t==='elite'?190:150;
   const [px,py,scale,depth]=cam.project(u,v,hero?ground:mesh.height(u,v)+(foe?62:32));
   const zoom=mix(scale,clamp(scale*.77,s*.50,s*1.03),f);
   const r=(foe?size*.51:36)*zoom;
   if(!hero&&(depth>690||px<-r||px>w+r||py<top-r||py>bottom+r)){
    el.style.visibility='hidden';continue;
   }
   el.style.removeProperty('visibility');
   let X=px,Y=py;
   if(foe){
    // Separate nearby silhouettes in projection without moving hitboxes.
    const pad=o?.sl||o?.seal||o?.al?zoom*46:0;
    for(const [a,b,r0] of occupied){
     const dx=X-a,dy=Y-b,d=Math.hypot(dx,dy),gap=r+r0-d;
     if(gap>0){X+=gap*(d?dx/d:1)*f;Y+=gap*(d?dy/d:0)*f}
    }
    X=mix(px,clamp(X,r,w-r),f);
    Y=mix(py,clamp(Y,top+r+pad,bottom-r),f);
    occupied.push([X,Y,r]);
   }
   el.style.transform='translate(-50%,-50%) translate('+(X-u)+'px,'+(Y-v)+'px) scale('+zoom+')';
  }
  for(const pop of world.querySelectorAll('.ex-pop')){
   const u=parseFloat(pop.style.left),v=parseFloat(pop.style.top);
   const [a,b]=cam.project(u,v,mesh.height(u,v)+95);
   pop.style.translate=(a-u)+'px '+(b-v)+'px';
  }
 }
 return {mount,tick,steer,toggle,get folded(){return !!cam},dispose(){
  if(field)reset();gpu?.dispose();cv.remove();button?.remove();
 }};
}
