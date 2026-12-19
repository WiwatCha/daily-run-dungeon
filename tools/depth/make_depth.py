"""Depth maps for the painted backdrops (TUM 19 Dec: depth parallax, no 3D models).
Writes art/bg/depth/<same path>.webp (grey, 512 px on the long side) for every art/bg/{fight,story,*}.webp.
Model: Depth Anything V2 small, ONNX export from github.com/fabio-sim/Depth-Anything-ONNX (release v2.0.0):
  curl -L -o /tmp/dav2s.onnx https://github.com/fabio-sim/Depth-Anything-ONNX/releases/download/v2.0.0/depth_anything_v2_vits.onnx
  pip install onnxruntime opencv-python-headless pillow numpy
  python3 tools/depth/make_depth.py /tmp/dav2s.onnx [names...]
Post-process: grow near things a little (max filter) so a foreground edge carries its own rim when the camera moves
(the far scene stretches, never the object), then soften so the shader has no hard steps."""
import sys,os,glob,numpy as np,cv2,onnxruntime as ort
from PIL import Image
root=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..')
bg=os.path.join(root,'art','bg');out=os.path.join(bg,'depth')
s=ort.InferenceSession(sys.argv[1],providers=['CPUExecutionProvider']);inp=s.get_inputs()[0].name
want=set(sys.argv[2:])
files=sorted(glob.glob(bg+'/fight/*.webp')+glob.glob(bg+'/story/*.webp')+[f for f in glob.glob(bg+'/*.webp') if os.path.basename(f)[:-5] in('fire','water','wind','earth','thunder','light','dark')])
for p in files:
  rel=os.path.relpath(p,bg);n=os.path.basename(p)[:-5]
  if want and n not in want:continue
  im=Image.open(p).convert('RGB');w,h=im.size
  a=(np.asarray(im.resize((518,518),Image.BICUBIC),np.float32)/255-[.485,.456,.406])/[.229,.224,.225]
  d=s.run(None,{inp:a.transpose(2,0,1)[None].astype(np.float32)})[0].squeeze()
  d=(d-np.percentile(d,1))/(np.percentile(d,99.5)-np.percentile(d,1)+1e-6);d=np.clip(d,0,1)  # 0 far .. 1 near
  sc=512/max(w,h);tw,th=round(w*sc),round(h*sc)
  d=cv2.resize(d.astype(np.float32),(tw,th),interpolation=cv2.INTER_CUBIC)
  r=max(2,round(tw*.012));d=cv2.dilate(d,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(2*r+1,2*r+1)))
  d=cv2.GaussianBlur(d,(0,0),tw*.006)
  o=os.path.join(out,rel);os.makedirs(os.path.dirname(o),exist_ok=True)
  Image.fromarray((np.clip(d,0,1)*255).astype(np.uint8)).save(o,'WEBP',quality=82)
  print(rel,tw,th,os.path.getsize(o))
