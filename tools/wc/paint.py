"""Wind Cutter colours (TUM 23 Dec 2026: emerald + black, with enough white to stand off the grass). The layers were painted in lime; this step turns
   every lime pixel emerald and turns chosen panels white, keeping the painted shading and the black line work."""
import numpy as np
from scipy import ndimage as nd
def ramp(v,st):
    x=[s[0] for s in st];return np.dstack([np.interp(v,x,[s[1][i] for s in st]) for i in range(3)])
def paint(im,white=None,pearl=None):
    """white / pearl: 0..1 masks. white = dark neutral panels become white armour, pearl = green panels become white too."""
    a=im.astype(np.float32);r,g,b=a[...,0],a[...,1],a[...,2];mx=a[...,:3].max(2);mn=a[...,:3].min(2);sat=(mx-mn)/np.maximum(mx,1)
    k=np.clip((g-b)/np.maximum(mx,1)/.35,0,1)*(g>=r-6)                 # how green-yellow the pixel is
    hot=np.clip((mn-90)/110,0,1)                                      # pale core of a light
    em=ramp(mx,[(0,(2,6,6)),(60,(2,40,30)),(120,(0,92,62)),(190,(6,158,100)),(225,(28,192,124)),(255,(120,240,180))])
    em=em*(1-hot[...,None])+np.array([205,255,228],np.float32)*hot[...,None]
    o=a[...,:3]*(1-k[...,None])+em*k[...,None]
    def mix(o,m,c):return o*(1-m[...,None])+c*m[...,None]
    if white is not None:
        lum=nd.gaussian_filter(nd.median_filter(a[...,:3].mean(2),3),.6);c=ramp(lum,[(0,(8,12,16)),(14,(20,26,32)),(34,(176,190,202)),(62,(214,223,231)),(95,(236,242,246)),(150,(250,252,253)),(255,(255,255,255))]);o=mix(o,white*np.clip(1-sat*1.6+.35,0,1)*(1-k),c)
    if pearl is not None:
        c=ramp(mx,[(0,(8,12,16)),(50,(30,40,44)),(120,(150,168,176)),(175,(212,224,228)),(215,(240,246,247)),(255,(255,255,255))]);o=mix(o,pearl*k*(1-hot*.0),c)
    q=im.copy();q[...,:3]=np.clip(o,0,255).astype(np.uint8);return q
