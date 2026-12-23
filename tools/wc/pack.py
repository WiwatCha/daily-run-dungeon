#!/usr/bin/env python3
"""Wind Cutter rig: cuts the painted layers (body / wings / arms, light grey background, 1092x1092) into parts and packs one atlas.
   python3 tools/wc/pack.py <dir with body.png wings.png arms.png> -> art/foes/wind_cutter/{rig,full}.webp + js/wc-rig.js (table only between the markers)
   Left side only: the right side is the same part mirrored. Coordinates = the painting's own pixels."""
import sys,os,json,re
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from cut import cut
from paint import paint
from scipy import ndimage as nd
D=sys.argv[1];R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..');OUT=os.path.join(R,'art/foes/wind_cutter')
N=1092
def poly(*ps):
    m=Image.new('L',(N*3,N*3),0);ImageDraw.Draw(m).polygon([(x*3,y*3) for x,y in ps],fill=255);return np.asarray(m.resize((N,N),Image.LANCZOS)).astype(np.float32)/255
def disc(x,y,r):
    m=Image.new('L',(N*3,N*3),0);ImageDraw.Draw(m).ellipse([(x-r)*3,(y-r)*3,(x+r)*3,(y+r)*3],fill=255);return np.asarray(m.resize((N,N),Image.LANCZOS)).astype(np.float32)/255
B,W,A=[np.asarray(cut(f'{D}/{k}.png').resize((N,N))) for k in('body','wings','arms')]
one0=np.ones((N,N),np.float32)
mir=lambda m:np.maximum(m,np.roll(m[:,::-1],1,1))   # the painting's middle is x=546
SKW=mir(np.maximum(poly((330,310),(466,310),(463,412),(452,414),(414,396),(410,380),(374,372)),poly((462,505),(434,535),(420,590),(384,730),(400,730),(452,612),(472,576),(474,530))))
ARW=mir(poly((387,436),(391,470),(384,482),(378,508),(362,520),(300,560),(300,480)))
WE=paint(W);WP=paint(W,pearl=one0)
def ink(im,m):   # panels that turn white keep a smooth black outline
    d=nd.gaussian_filter(np.minimum(nd.distance_transform_edt(im[...,3]>128),8),1.1);k=np.clip((d-2.1)/1.3,0,1);w=paint(im,white=m)
    q=paint(im);l=np.array([14,18,22],np.float32);t=(l*(1-k[...,None])+w[...,:3]*k[...,None]);q[...,:3]=(q[...,:3]*(1-m[...,None])+t*m[...,None]).astype(np.uint8);return q
B=ink(B,SKW);A=ink(A,ARW)
P={}
def add(n,im,m,keep=1):
    a=im.copy();a[...,3]=(a[...,3]*np.clip(m,0,1)).astype(np.uint8);lb,_=nd.label(a[...,3]>70);k=1+np.argmax(nd.sum(lb>0,lb,range(1,lb.max()+1)));a[...,3]=np.where(nd.binary_dilation(lb==k,iterations=1),a[...,3],0);ys,xs=np.where(a[...,3]>6);x0,x1,y0,y1=xs.min(),xs.max()+1,ys.min(),ys.max()+1;P[n]=(Image.fromarray(a[y0:y1,x0:x1]),int(x0),int(y0))
one=np.ones((N,N),np.float32)
# upper wing: hub 364,259 / lower wing: hub 325.5,535.5
def wing(k,hub,cap,c1,c2,far0,far1,far2,box):
    d=disc(*hub,41.5);inn=disc(*hub,30);bx=poly(*box)
    b0=poly(*cap,*c1[::-1],*far0);b1=poly(*c1,hub,*c2[::-1],*far1);b2=poly(*c2,hub,*far2)
    b1=np.clip(b1-b0,0,1);b2=np.clip(b2-b0-b1,0,1)
    base=np.clip(bx-b0-b1-b2,0,1)
    for n,m in((k+'0',b0),(k+'1',b1),(k+'2',b2),(k+'b',base)):add(n,WP if n[1]=='1' else WE,m*bx*(1-inn))
    add(k+'h',WE,d)
wing('u',(364,259),[(300,140),(309,162),(316,184),(328,198),(339,207),(348,222),(364,259)],[(40,130),(80,155),(231,199),(258,226.5),(292,226.5),(330,243),(364,259)],[(40,270),(120,270),(231,264),(265,278.5),(289,270),(326,270.5),(364,259)],[(20,20)],[],[(364,300),(330,300),(320,345),(100,360),(30,330)],[(0,0),(520,0),(520,400),(0,400)])
wing('l',(325.5,535.5),[(150,560),(228,537),(258,539.5),(275,531.5),(288,531.5),(325.5,535.5)],[(60,740),(130,700),(180,642.5),(218,614.5),(254,603.5),(266,579),(293,554),(325.5,535.5)],[(190,790),(215,730),(263,649.5),(293.5,628),(296.5,602),(314,574),(325.5,535.5)],[(30,700)],[(110,800)],[(345,575),(345,640),(270,770)],[(0,440),(500,440),(500,800),(0,800)])
# arm: shoulder 441,384 / elbow 411,476
up=poly((395,330),(490,330),(490,480),(420,480),(400,474),(398,440));L=poly((0,0),(546,0),(546,N),(0,N))
A[...,3]=(A[...,3]*(1-poly((390,432),(399,432),(400,455),(395,460),(391,470),(389.5,455)))).astype(np.uint8)
add('au',A,up);add('af',A,L*(1-poly((397,330),(490,330),(490,468),(429,468),(428,452),(410,446),(401,460),(397,452))))
# struts that hold the lower wings: from the wing's ball joint (454,488) to the waist, under the body
q=Image.new('RGBA',(N*3,N*3),(0,0,0,0));dr=ImageDraw.Draw(q)
for sx in(1,-1):
    X=lambda x:((x if sx>0 else 1092-x)*3)
    for w,c in((21,(14,18,22,255)),(16,(50,54,58,255)),(6,(92,98,104,255))):dr.line([(X(456),(488 if w>6 else 485)*3),(X(512),(470 if w>6 else 467)*3)],fill=c,width=w*3)
    for r,c in((13,(14,18,22,255)),(10.5,(66,71,76,255)),(6,(14,18,22,255)),(4.5,(110,116,122,255))):dr.ellipse([X(454)-r*3,(488-r)*3,X(454)+r*3,(488+r)*3],fill=c)
q=q.resize((N,N),Image.LANCZOS);q.alpha_composite(Image.fromarray(B));B=np.asarray(q)
add('body',B,one)
# atlas
S=1.0;items=sorted(P.items(),key=lambda q:-q[1][0].height);aw=1024;x=y=h=0;pos={}
for n,(im,ox,oy) in items:
    if x+im.width+4>aw:x=0;y+=h+4;h=0
    pos[n]=(x,y);x+=im.width+4;h=max(h,im.height)
at=Image.new('RGBA',(aw,y+h),(0,0,0,0));T={}
for n,(im,ox,oy) in items:at.paste(im,pos[n]);T[n]=[*pos[n],im.width,im.height,ox,oy]
at.save(OUT+'/rig.webp',quality=90,method=6,exact=False);print(at.size,os.path.getsize(OUT+'/rig.webp')//1024,'KB')
f=Image.new('RGBA',(N,N));side=Image.new('RGBA',(N,N))
def put(n):q=Image.new('RGBA',(N,N));q.paste(P[n][0],P[n][1:]);side.alpha_composite(q)
for k in'ul':
    for n in'210bh':put(k+n)
def flush():
    global side
    m=side.transpose(Image.FLIP_LEFT_RIGHT);q=Image.new('RGBA',(N,N));q.paste(m,(1,0));f.alpha_composite(side);f.alpha_composite(q);side=Image.new('RGBA',(N,N))
flush();put('au');put('af');flush();put('body');f.alpha_composite(side)
f=f.crop(f.getbbox());f.save(D+'/../knight-final.png');f.thumbnail((720,720),Image.LANCZOS);f.save(OUT+'/full.webp',quality=88,method=6);print('full',f.size)
js=os.path.join(R,'js/wc-rig.js');s=open(js).read();s=re.sub(r'/\*TABLE\*/.*?/\*END\*/',lambda m:'/*TABLE*/'+json.dumps({'w':at.size[0],'h':at.size[1],'p':T},separators=(',',':'))+'/*END*/',s,flags=re.S);open(js,'w').write(s)
