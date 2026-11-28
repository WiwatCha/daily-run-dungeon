import numpy as np, scipy.signal as ss, subprocess, os
SR=44100; rng=np.random.default_rng(7)
def t(d): return np.arange(int(SR*d))/SR
def env(d,a=.002,k=8):
    x=t(d); e=np.exp(-k*x/d); e[:int(SR*a)]*=np.linspace(0,1,int(SR*a)); return e
def noise(d): return rng.uniform(-1,1,int(SR*d))
def bp(x,lo,hi,o=2): return ss.sosfilt(ss.butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'high',fs=SR,output='sos'),x)
def sweep(f0,f1,d,kind='exp'):
    x=t(d); f=f0*(f1/f0)**(x/d) if kind=='exp' else f0+(f1-f0)*x/d; return np.sin(2*np.pi*np.cumsum(f)/SR)
def metal(d,fs,k=5,amps=None):
    x=t(d); out=np.zeros_like(x)
    for i,f in enumerate(fs):
        a=(amps[i] if amps else 1/(i+1)); out+=a*np.sin(2*np.pi*f*x+rng.uniform(0,6))*np.exp(-k*(1+i*.35)*x/d)
    return out
def rev(x,dur=.6,mix=.25):
    ir=noise(dur)*np.exp(-6*t(dur)/dur); ir=lp(ir,6000); w=ss.fftconvolve(x,ir)[:len(x)+int(SR*dur)]
    y=np.zeros(len(w)); y[:len(x)]=x; return y*(1-mix)+w/np.max(np.abs(w)+1e-9)*np.max(np.abs(x))*mix
def pad(x,n): y=np.zeros(max(len(x),n)); y[:len(x)]=x; return y
def mix(*parts):
    n=max(len(p[0])+int(SR*p[1]) for p in parts); y=np.zeros(n)
    for p,o,g in parts: s=int(SR*o); y[s:s+len(p)]+=p*g
    return y
def sat(x,k=2.5): return np.tanh(k*x)/np.tanh(k)
def save(name,x,peak=.92):
    x=x/np.max(np.abs(x))*peak; w=f'/tmp/sfx/{name}.wav'
    import wave; d=(x*32767).astype('<i2')
    with wave.open(w,'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes(d.tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-b:a','96k',f'/tmp/sfx/out/{name}.mp3'],check=True)
os.makedirs('/tmp/sfx/out',exist_ok=True)
# slash whoosh: band-passed noise sweeping up, sharp tail
def slash(d=.2,f0=900,f1=7000):
    n=noise(d); x=t(d); out=np.zeros_like(n); seg=256
    for i in range(0,len(n),seg):
        p=i/len(n); f=f0*(f1/f0)**p; out[i:i+seg]=bp(n[max(0,i-512):i+seg],f*.6,min(f*1.6,20000))[-len(n[i:i+seg]):]
    e=np.sin(np.pi*np.clip(x/d,0,1))**.6*np.exp(-2*x/d); return out*e
S=slash(); save('slash',rev(S,.3,.15))
thump=lambda d,f0,f1,k=6: sweep(f0,f1,d)*env(d,.001,k)
click=lambda: hp(noise(.012),2500)*env(.012,.0005,4)
hit=mix((click(),0,.9),(lp(noise(.18),3000)*env(.18,.001,9),0,.7),(thump(.22,170,60),0,1.0),(bp(noise(.06),1500,5000)*env(.06,.001,5),0,.4))
save('hit',sat(hit,2))
heavy=mix((click(),0,1),(lp(noise(.45),1800)*env(.45,.001,7),0,.9),(thump(.5,120,35,5),0,1.3),(S*.8,0,.5))
save('heavy',rev(sat(heavy,3),.5,.2))
ting=metal(.9,[2350,3710,5120,6930,8400],k=4)
crit=mix((slash(.14,1500,9000),0,.9),(click(),.1,1.2),(sat(lp(noise(.35),2500)*env(.35,.001,7),2),.1,.9),(thump(.55,140,32,4.5),.1,1.4),(ting,.1,.55),(metal(.5,[4400,6600],k=6),.16,.25))
save('crit',rev(sat(crit,2.2),.8,.22))
clang=mix((hp(noise(.03),3000)*env(.03,.0005,4),0,1),(metal(.8,[1180,2790,4430,6120,7400],k=4.5,amps=[1,.8,.6,.45,.3]),0,1),(metal(.8,[1195,2810],k=4.5),0,.6),(thump(.15,300,120),0,.5))
save('parry',rev(clang,.7,.25))
guard=mix((lp(noise(.08),2500)*env(.08,.001,5),0,.8),(metal(.4,[520,1240,2100],k=6),0,.8),(thump(.2,200,90),0,.7))
save('guard',rev(guard,.4,.15))
x=t(.55); shield=np.sin(2*np.pi*np.cumsum(150+500*(x/.55)**.5)/SR)*np.sin(np.pi*x/.55)*.6+bp(noise(.55),2000,6000)*np.sin(np.pi*x/.55)*.15+metal(.55,[960,1920],k=5)*.25
save('shield',rev(shield,.4,.2))
d=1.6; boom=mix((click(),0,1),(sat(lp(noise(d),900)*env(d,.002,5),3),0,1.2),(thump(1.2,90,25,4),0,1.5),(hp(noise(d),3000)*env(d,.01,9)*(rng.uniform(0,1,int(SR*d))>.985),0.05,1.2))
save('boom',rev(boom,1.0,.25))
hurt=mix((click(),0,.8),(sat(bp(noise(.25),300,2500)*env(.25,.001,8),3),0,1),(thump(.25,110,50),0,.9))
save('hurt',hurt)
# arms
gun=np.zeros(1)
for i in range(4): gun=mix((gun,0,1),((hp(noise(.07),800)*env(.07,.0005,7)+thump(.07,200,80)*.6),i*.075,1))
save('gun',rev(sat(gun,2),.3,.15))
arrow=mix((metal(.25,[220,440,660],k=7)*1,0,.6),(slash(.22,2500,6000),.02,.8),(click(),.22,.6),(thump(.1,250,100),.22,.6))
save('arrow',arrow)
x=t(.35); whirr=bp(noise(.35),3000,7000)*(0.6+.4*np.sin(2*np.pi*38*x))*np.sin(np.pi*x/.35)
save('shuriken',mix((whirr,0,1),(metal(.3,[3200,5400],k=6),.3,.6),(click(),.3,.5)))
print(sorted(os.listdir('/tmp/sfx/out')))
