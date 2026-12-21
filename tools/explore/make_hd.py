"""HD-2D light look for planet explore (TUM 21 Dec 2026, look A only, no tilted floor).
For every art/maps/<planet>.webp writes art/maps/hd/:
  <planet>-blur.webp   the map at half size, pre-blurred (the far/near out-of-focus floor; no CSS filter at run time)
  <planet>-fg1.webp, <planet>-fg2.webp   two tall pieces (crystal/rock) cut from the painting, pre-blurred and darkened:
                       out-of-focus things right in front of the lens at the bottom corners
Tall pieces are found with Depth Anything V2 small (same model as tools/depth/make_depth.py):
  curl -L -o /tmp/dav2s.onnx https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vits.onnx
  pip install onnxruntime opencv-python-headless pillow numpy
  python3 tools/explore/make_hd.py /tmp/dav2s.onnx [planet ...]"""
import sys,os,numpy as np,cv2,onnxruntime as ort
from PIL import Image
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');mp=os.path.join(root,'art','maps');out=os.path.join(mp,'hd');os.makedirs(out,exist_ok=True)
s=ort.InferenceSession(sys.argv[1],providers=['CPUExecutionProvider']);inp=s.get_inputs()[0].name
for pl in (sys.argv[2:] or ['ignis','zephyra','voltis','terra']):
  im=Image.open(os.path.join(mp,pl+'.webp')).convert('RGB');w,h=im.size;src=np.asarray(im)
  b=cv2.GaussianBlur(np.asarray(im.resize((w//2,h//2),Image.BICUBIC)),(0,0),3.2)
  Image.fromarray(b).save(os.path.join(out,pl+'-blur.webp'),'WEBP',quality=80)
  # local height from depth, in overlapping square tiles (model input is 518x518)
  acc=np.zeros((h,w),np.float32);wt=np.zeros((h,w),np.float32)
  for y0 in sorted({0,(h-w)//2,h-w}):
    c=im.crop((0,y0,w,y0+w)).resize((518,518),Image.BICUBIC)
    a=(np.asarray(c,np.float32)/255-[.485,.456,.406])/[.229,.224,.225]
    d=s.run(None,{inp:a.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
    d=cv2.resize(d.astype(np.float32),(w,w),interpolation=cv2.INTER_CUBIC);d=d-cv2.GaussianBlur(d,(0,0),90);d/=(d.std()+1e-6)
    r=np.minimum(np.arange(w),np.arange(w)[::-1]).astype(np.float32);r=np.clip(r/150,.05,1)[:,None]
    acc[y0:y0+w]+=d*r;wt[y0:y0+w]+=r
  hg=np.clip(acc/wt*.22+.5,0,1)
  m=cv2.morphologyEx((hg>.68).astype(np.uint8),cv2.MORPH_OPEN,np.ones((5,5),np.uint8))
  n,lab,st,_=cv2.connectedComponentsWithStats(m)
  cand=sorted([i for i in range(1,n) if st[i][4]>1500 and st[i][3]>=st[i][2]*.7 and st[i][2]<420 and st[i][1]>160],key=lambda i:-st[i][4])
  blue=lambda i:(lambda c:c[2]>c[0]+25)(src[lab==i].mean(0))  # skip portals / water
  cand=sorted([i for i in cand if not blue(i)][:2],key=lambda i:st[i][0])  # fg1 = the left one (bottom-left corner), fg2 = right
  for k,i in enumerate(cand):
    x,y,cw,ch,_=st[i];mm=cv2.dilate((lab==i).astype(np.uint8),np.ones((9,9),np.uint8))
    x0,y0,x1,y1=max(0,x-30),max(0,y-30),min(w,x+cw+30),min(h,y+ch+30)
    al=cv2.GaussianBlur(mm[y0:y1,x0:x1].astype(np.float32),(0,0),2.2);al=np.clip((al-.25)*1.8,0,1)
    rgb=src[y0:y1,x0:x1].astype(np.float32)*.68
    rgba=np.dstack([rgb*al[...,None],al]);rgba=cv2.GaussianBlur(rgba,(0,0),5)  # premultiplied blur = no dark fringe
    a2=np.clip(rgba[...,3],1e-4,1);rgb2=rgba[...,:3]/a2[...,None]
    Image.fromarray(np.dstack([np.clip(rgb2,0,255),np.clip(rgba[...,3]*255,0,255)]).astype(np.uint8),'RGBA').save(os.path.join(out,f'{pl}-fg{k+1}.webp'),'WEBP',quality=82)
  print(pl,'fg',len(cand),[tuple(st[i][:4]) for i in cand])
