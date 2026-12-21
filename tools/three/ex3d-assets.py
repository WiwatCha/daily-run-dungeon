# Builds art/maps/ignis3d/ground.webp (painting with tall props inpainted) + hlg.png (R height, G lava, B lava glow) for the 3D explore trial.
# Inputs: art/maps/ignis.webp + the 21 Dec HD-2D mockup cut-outs and depth map (project files hd2d-explore/bplus/). pip: opencv-python-headless pillow numpy
import cv2,json,numpy as np
from PIL import Image
B='/mnt/project-files/hd2d-explore/bplus/'
src=cv2.cvtColor(np.array(Image.open('/home/user/daily-run-dungeon/art/maps/ignis.webp').convert('RGB')),cv2.COLOR_RGB2BGR)
H,W=src.shape[:2]
cuts=json.load(open(B+'cuts.json'))
mask=np.zeros((H,W),np.uint8)
for c in cuts:
  a=np.array(Image.open(B+c['f']).convert('RGBA'))[:,:,3]
  h,w=a.shape;y,x=c['y'],c['x']
  mask[y:y+h,x:x+w]=np.maximum(mask[y:y+h,x:x+w],(a>40).astype(np.uint8)*255)
mask=cv2.dilate(mask,np.ones((9,9),np.uint8))
hsv=cv2.cvtColor(src,cv2.COLOR_BGR2HSV).astype(np.float32)
hh,ss,vv=hsv[...,0],hsv[...,1]/255,hsv[...,2]/255
lava=((hh<=28)&(ss>.45)&(vv>.62)).astype(np.float32)
lava=cv2.morphologyEx(lava,cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats((lava>0).astype(np.uint8),8)
keep=np.zeros(n,bool);keep[1:]=st[1:,cv2.CC_STAT_AREA]>=80
lava=keep[lab].astype(np.float32)
lava=cv2.GaussianBlur(lava,(0,0),1.5)
lava[mask>0]=0
# inpaint at half res then paste back for speed
sm=cv2.resize(src,(W//2,H//2));mm=cv2.resize(mask,(W//2,H//2),interpolation=cv2.INTER_NEAREST)
ip=cv2.inpaint(sm,mm,7,cv2.INPAINT_TELEA);ip=cv2.resize(ip,(W,H))
g=src.copy();m3=cv2.GaussianBlur(mask,(0,0),2)[...,None]/255.
g=(src*(1-m3)+ip*m3).astype(np.uint8)
# darken the inpainted patches a little so they read as rock
g=(g*(1-0.25*m3)).astype(np.uint8)
cv2.imwrite('/tmp/ex3/ground.png',g)
Image.fromarray(cv2.cvtColor(g,cv2.COLOR_BGR2RGB)).save('/tmp/ex3/ground.webp',quality=86,method=6)
# height
lv=(lava>.35).astype(np.uint8)
dist=cv2.distanceTransform(1-lv,cv2.DIST_L2,5)
rock=np.clip(dist/16.,0,1);rock=rock*rock*(3-2*rock)
dep=np.array(Image.open(B+'ignis_height.png').convert('L')).astype(np.float32)/255
hp=dep-cv2.GaussianBlur(dep,(0,0),40);hp[mask>0]=0;hp=cv2.GaussianBlur(hp,(0,0),3)
# plate texture from the painting luminance (cracks dark = low)
lum=cv2.cvtColor(src,cv2.COLOR_BGR2GRAY).astype(np.float32)/255
cr=cv2.GaussianBlur(lum,(0,0),1.2)-cv2.GaussianBlur(lum,(0,0),8)
# rock plates: cracks between plates = dark thin lines on the rock; each plate domes up from its cracks (round-2 relief, TUM 21 Dec "looks flat")
crk=((cv2.GaussianBlur(lum,(0,0),1.0)-cv2.GaussianBlur(lum,(0,0),6))<-.035).astype(np.uint8)
crk=cv2.morphologyEx(crk,cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
n,lab,st,_=cv2.connectedComponentsWithStats(crk,8);keep=np.zeros(n,bool);keep[1:]=st[1:,cv2.CC_STAT_AREA]>=60;crk=keep[lab].astype(np.uint8)|lv  # dots (embers, specks) are not cracks
dc=cv2.distanceTransform(1-crk,cv2.DIST_L2,5);dome=np.clip(dc/14.,0,1);dome=np.sqrt(dome)
h=0.55*rock+0.32*dome*rock+1.2*np.clip(hp,-.25,.25)
yy=np.arange(H)[:,None].astype(np.float32)
h+=np.clip((260-yy)/260,0,1)**1.5*1.6   # back ridge behind the fortress
h=cv2.GaussianBlur(h,(0,0),1.6)
h=(h-(-0.3))/(2.6+0.3);h=np.clip(h,0,1)
print('lava frac',lv.mean(),'h range',h.min(),h.max())
glow=cv2.GaussianBlur(lava,(0,0),22);glow=np.clip(glow/ max(glow.max()*.55,1e-3),0,1)
# cavity / ambient occlusion: darker where the ground sits lower than its surroundings (cracks, plate edges, foot of cliffs)
ao=np.clip(1-(cv2.GaussianBlur(h,(0,0),10)-h)*9,0,1)*np.clip(1-(cv2.GaussianBlur(h,(0,0),3)-h)*14,0,1);ao=np.clip(ao,.25,1);ao[lava>.4]=1
o=np.dstack([h,np.clip(lava,0,1),glow,ao])
o=cv2.resize(o,(W//2,H//2),interpolation=cv2.INTER_AREA)
Image.fromarray((o*255).astype(np.uint8)).save('/tmp/ex3/hlg.png')
# preview
pv=np.hstack([cv2.resize(g,(360,645)),cv2.resize((np.dstack([o[...,0]]*3)*255).astype(np.uint8),(360,645)),cv2.resize((np.dstack([o[...,3]]*3)*255).astype(np.uint8),(360,645))])
cv2.imwrite('/tmp/ex3/pv.jpg',pv)
