# Boss theme v2: faster, double-kick, distorted lead melody. Original, rendered offline.
# Original heavy-rock battle loops, rendered offline (no samples used).
import numpy as np, scipy.signal as ss, subprocess, sys
SR=44100; rng=np.random.default_rng(3)
def lp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'high',fs=SR,output='sos'),x)
def bp(x,a,b,o=2): return ss.sosfilt(ss.butter(o,[a,b],'band',fs=SR,output='sos'),x)
def peak(x,f,g,q=1.0):
    b,a=ss.iirpeak(f,q,fs=SR); y=ss.lfilter(b,a,x); return x+(10**(g/20)-1)*y
def ks(freq,dur,damp=.996,bright=.5):
    n=int(SR*dur); N=max(2,int(SR/freq)); buf=rng.uniform(-1,1,N); buf=lp(buf,min(9000,freq*12*bright+800)) if N>20 else buf
    out=np.zeros(n); i=0
    for k in range(n):
        v=buf[i]; out[k]=v; j=(i+1)%N; buf[i]=damp*.5*(v+buf[j]); i=j
    return out
cache={}
def pluck(m,dur,mute):
    key=(m,round(dur,3),mute)
    if key in cache: return cache[key]
    f=440*2**((m-69)/12); damp=.985 if mute else .9975
    x=ks(f,dur,damp,bright=.35 if mute else .6)+ks(f*1.003,dur,damp,.5)*.7
    e=np.ones(len(x)); r=int(.012*SR); e[-r:]=np.linspace(1,0,r)
    if mute: e*=np.exp(-np.arange(len(x))/SR*9)
    cache[key]=x*e; return cache[key]
def dist(x,g=28):
    x=hp(x,120); y=np.tanh(g*x); y=np.tanh(1.6*y)
    y=peak(y,1800,5,1.2); y=lp(y,5200,4); y=hp(y,90); return y
def place(buf,x,t,g=1):
    s=int(t*SR); e=min(len(buf),s+len(x)); buf[s:e]+=x[:e-s]*g
def kick():
    t=np.arange(int(.32*SR))/SR; f=55+110*np.exp(-t*28); ph=2*np.pi*np.cumsum(f)/SR
    return np.sin(ph)*np.exp(-t*9)*1.0+hp(rng.uniform(-1,1,len(t)),3000)*np.exp(-t*300)*.5
def snare():
    t=np.arange(int(.3*SR))/SR; return bp(rng.uniform(-1,1,len(t)),900,7000)*np.exp(-t*16)*.9+np.sin(2*np.pi*190*t)*np.exp(-t*22)*.6
def hat(op=False):
    t=np.arange(int((.25 if op else .05)*SR))/SR; return hp(rng.uniform(-1,1,len(t)),7000)*np.exp(-t*(9 if op else 70))*.35
def crash():
    t=np.arange(int(1.8*SR))/SR; return hp(rng.uniform(-1,1,len(t)),4000)*np.exp(-t*2.2)*.5
def render(name,bpm,root,riff,bars,progr,lead=None):
    st=60/bpm/4; L=int(SR*st*16*bars); gl=np.zeros(L); gr=np.zeros(L); bass=np.zeros(L); dr=np.zeros(L)
    K,SN=kick(),snare()
    for b in range(bars):
        off=progr[b%len(progr)]
        for s in range(16):
            t=(b*16+s)*st; ev=riff[s]
            if ev is not None:
                n,mute,ln=ev; m=root+off+n; d=st*ln
                for buf,det in ((gl,0),(gr,1)):
                    for k in (0,7,12):
                        place(buf,pluck(m+k,d+.02,mute),t+det*.006,.5 if k else .7)
                f=440*2**((m-12-69)/12); tt=np.arange(int(d*SR))/SR
                sq=ss.sawtooth(2*np.pi*f*tt)*np.exp(-tt*(6 if mute else 1.5)); place(bass,lp(sq,600),t,.8)
            # drums: double-kick gallop on boss, backbeat snare
            if s%4==0 or (bpm>160 and (s%2==0 or b%2==1)) or (s in (10,) and b%2): place(dr,K,t,.9)
            if s in (4,12): place(dr,SN,t,1)
            if b%4==3 and s in (13,14,15): place(dr,SN,t,.7)
            place(dr,hat(s%4==2),t,.8 if s%2==0 else .5)
        if b%2==0: place(dr,crash(),b*16*st,1)
    gl=dist(gl);gr=dist(gr)
    ld=np.zeros(L)
    if lead:
        for b in range(bars):
            if b<4: continue
            off=progr[b%len(progr)]
            for s,(n,ln) in lead.get(b%4,{}).items():
                t=(b*16+s)*st; d=st*ln; tt=np.arange(int(d*SR))/SR
                f=440*2**((root+24+off+n-69)/12)*(1+.006*np.sin(2*np.pi*6*tt)*np.minimum(1,tt*6))
                ph=2*np.pi*np.cumsum(f)/SR; x=ss.sawtooth(ph)+.6*ss.sawtooth(ph*1.005)
                e=np.minimum(1,tt*80)*np.minimum(1,(d-tt)*60); place(ld,x*e,t,.5)
        ld=dist(ld*.6,18)*.75
    mixL=gl*.42+bass*.35+dr*.6+ld*.38; mixR=gr*.42+bass*.35+dr*.6+ld*.32
    # wrap tails for a seamless loop
    st2=np.stack([mixL,mixR],1); st2/=np.max(np.abs(st2))*1.05
    import wave
    w=f'/tmp/mus/{name}.wav'
    with wave.open(w,'wb') as f: f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((st2*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-v','error','-i',w,'-af','alimiter=limit=0.9','-b:a','128k',f'/tmp/mus/{name}.mp3'],check=True)
    print(name,L/SR,'s')
_=None
boss=[(0,1,1),(0,1,1),(0,1,1),(1,0,1),(0,1,1),(0,1,1),(3,0,2),_,(0,1,1),(0,1,1),(0,1,1),(1,0,1),(0,1,1),(6,0,1),(5,0,1),(3,0,1)]
lead={0:{0:(12,4),4:(15,2),6:(13,2),8:(12,6),14:(10,2)},1:{0:(12,2),2:(13,2),4:(15,4),8:(17,2),10:(18,2),12:(19,4)},
      2:{0:(24,6),6:(22,2),8:(20,2),10:(19,2),12:(17,4)},3:{0:(15,2),2:(17,2),4:(19,2),6:(20,2),8:(22,4),12:(24,4)}}
render('boss',184,38,boss,16,[0,0,1,0,0,0,3,1,0,0,-2,-4,0,1,3,5],lead)
