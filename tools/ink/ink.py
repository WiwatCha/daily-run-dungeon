"""Ink silhouettes for the first-strike / ambush cut scenes (js/inkcut.js): art/ui/ink/<name>.webp from the game's own pictures.
   python3 tools/ink/ink.py            all of them
   python3 tools/ink/ink.py varuna     only these
A foe picture was redrawn = run it for that foe. A new foe also needs its eye position in EYE (js/inkcut.js)."""
import os,sys
from PIL import Image,ImageFilter
import numpy as np
A=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','art')
HERO=dict(guard='guard',crouch='iai_crouch',dash='iai_dash',eat='parry_onigiri',phone='parry_phone',cool='parry_nolook',up='parry_up',down='parry_down',kneel='post_crouch')
FOES='goliath orcus hornet reaper mars x9 raven gonggong varuna crab'.split()
TRIM={'crab'}  # drawn with a wide empty margin: cut it off so the foe stands on the ground line
DARK={'varuna':(170,235)}  # pale foe: keep only the brightest highlights
def ink(src,out,hero,h=560,lo=120,hi=185,line=(248,232,204)):
    m=Image.open(os.path.join(A,src)).convert('RGBA')
    if out in TRIM: m=m.crop(m.getchannel('A').point(lambda v:255 if v>60 else 0).getbbox())
    m=m.resize((round(m.width*h/m.height),h),Image.LANCZOS); a=np.asarray(m).astype(np.float32)
    mx=a[...,:3].max(-1); g=np.asarray(Image.fromarray(mx.astype('uint8')).filter(ImageFilter.GaussianBlur(11))).astype(np.float32)
    d=np.clip((mx*.55+(mx-g)*1.6-lo)/(hi-lo),0,1); al=np.clip((a[...,3]-90)*2.2,0,255)
    d*=np.asarray(Image.fromarray(al.astype('uint8')).filter(ImageFilter.MinFilter(5))).astype(np.float32)/255
    if hero:  # face and hands go fully dark: only the eyes drawn by the scene stay
        r,gr,b=a[...,0],a[...,1],a[...,2]; sk=((r>gr+6)&(r>b+4)&(r>120)).astype('uint8')*255
        d*=1-np.asarray(Image.fromarray(sk).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(13)).filter(ImageFilter.GaussianBlur(2))).astype(np.float32)/255
    o=np.zeros_like(a)
    for i in range(3): o[...,i]=np.array((17,9,18))[i]*(1-d)+line[i]*d
    o[...,3]=al; Image.fromarray(o.astype('uint8')).save(os.path.join(A,'ui/ink',out+'.webp'),quality=86,method=5)
only=sys.argv[1:]
for k,p,h in [(k,'heroes/c37_duel/'+v+'.webp',1) for k,v in HERO.items()]+[(f,'foes/'+f+'.webp',0) for f in FOES]:
    if not only or k in only: ink(p,k,h,*(560,*DARK[k]) if k in DARK else ())
