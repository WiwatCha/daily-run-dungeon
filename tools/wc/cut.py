import sys,numpy as np
from PIL import Image,ImageFilter
from scipy import ndimage as nd
def cut(src):
    a=np.asarray(Image.open(src).convert('RGB')).astype(np.int16)
    bgc=np.median(np.concatenate([a[:20].reshape(-1,3),a[-20:].reshape(-1,3)]),0)
    d=np.abs(a-bgc).max(2); sat=a.max(2)-a.min(2)
    m=(d<16)&(sat<12)
    lb,n=nd.label(m)
    sz=nd.sum(m,lb,range(n+1)); edge=set(np.unique(np.concatenate([lb[0],lb[-1],lb[:,0],lb[:,-1]])))-{0}
    bg=np.isin(lb,list(edge))
    # enclosed gaps: flat background colour, big enough
    for i in range(1,n+1):
        if i not in edge and sz[i]>120:
            px=a[lb==i]
            if np.abs(px-bgc).max(1).mean()<7: bg|=lb==i
    al=(~nd.binary_dilation(bg,iterations=1)).astype(np.uint8)*255
    al=np.asarray(Image.fromarray(al).filter(ImageFilter.GaussianBlur(.7)))
    return Image.fromarray(np.dstack([a.astype(np.uint8),al]))
if __name__=='__main__':
    cut(sys.argv[1]).save(sys.argv[2])
