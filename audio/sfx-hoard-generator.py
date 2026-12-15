# Star Hoard fight SFX (TUM 15 Dec 2026): star pickup, player hit, enemy explode.
# python3 audio/sfx-hoard-generator.py  -> audio/sfx/{star,phit,ekill}.mp3  (needs numpy, scipy, ffmpeg)
import numpy as np, scipy.signal as ss, subprocess, wave, os
SR=44100; rng=np.random.default_rng(15)
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'sfx')
def t(d): return np.arange(int(SR*d))/SR
def noise(d): return rng.uniform(-1,1,int(SR*d))
def bp(x,lo,hi,o=2): return ss.sosfilt(ss.butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'low',fs=SR,output='sos'),x)
def hp(x,f,o=2): return ss.sosfilt(ss.butter(o,f,'high',fs=SR,output='sos'),x)
def ex(d,k,a=.002):
    x=t(d); e=np.exp(-k*x); n=max(1,int(SR*a)); e[:n]*=np.linspace(0,1,n); return e
def sweep(f0,f1,d):
    x=t(d); f=f0*(f1/f0)**(x/d); return np.sin(2*np.pi*np.cumsum(f)/SR)
def bell(f,d,k,parts=((1,1),(2.76,.45),(5.4,.25),(8.93,.12))):
    x=t(d); y=np.zeros_like(x)
    for m,a in parts: y+=a*np.sin(2*np.pi*f*m*x)*np.exp(-k*(1+m*.4)*x)
    n=int(SR*.001); y[:n]*=np.linspace(0,1,n); return y
def mix(*parts):
    n=max(len(p)+int(SR*o) for p,o,g in parts); y=np.zeros(n)
    for p,o,g in parts: s=int(SR*o); y[s:s+len(p)]+=p*g
    return y
def sat(x,k=2.5): return np.tanh(k*x)/np.tanh(k)
def save(name,x,peak=.95):
    x=x/np.max(np.abs(x))*peak; w=f'/tmp/{name}.wav'
    with wave.open(w,'wb') as f: f.setnchannels(1);f.setsampwidth(2);f.setframerate(SR);f.writeframes((x*32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',w,'-ac','1','-b:a','112k',os.path.join(OUT,name+'.mp3')],check=True)

# 1) star: bright crystal "ting-ting" (two quick bell notes, a fifth apart) + tiny sparkle hiss. Cuts above the music (2-6 kHz).
f0=1975.5  # B6
star=mix((bell(f0,.32,14),0,.8),(bell(f0*1.5,.42,10),.045,.9),(hp(noise(.09),6000)*ex(.09,45),0,.25))
save('star',star)

# 2) phit: player is hit. Sharp crack + low body thud + glassy scatter of stars flying out (descending tinkles).
crack=sat(hp(noise(.08),1800)*ex(.08,60)*2.5)
thud=sweep(180,45,.35)*ex(.35,10)
grit=bp(noise(.3),400,2500)*ex(.3,16)
sc=[mix((bell(f,.22,20,((1,1),(2.76,.35))),o,.5)) for f,o in [(2637,.03),(2217,.07),(1865,.11),(1568,.16),(1319,.21)]]
n=max(len(s) for s in sc); scat=np.zeros(n)
for s in sc: scat[:len(s)]+=s
phit=mix((crack,0,1),(thud,0,1.1),(grit,0,.45),(scat,.02,.55))
save('phit',sat(phit/np.max(np.abs(phit)),1.6))

# 3) ekill: enemy explodes. Crack, deep sub boom, roaring body, then 3 secondary pops and falling debris crackle.
d=1.8
sub=sweep(95,28,1.2)*ex(1.2,3.2)
body=lp(noise(1.4),900)*ex(1.4,3.0,.004)
crk=hp(noise(.12),2500)*ex(.12,35)
pops=[(lp(noise(.35),1400)*ex(.35,9)+.6*sweep(140,40,.35)*ex(.35,9)) for _ in range(3)]
deb=hp(noise(1.2),3000)*(rng.random(int(SR*1.2))<.004)*ex(1.2,2.5)*6
deb=lp(deb,9000)
up=sweep(600,2400,.25)*ex(.25,8)  # bright "energy release" zap on top
ek=mix((crk,0,.9),(sub,0,1.3),(body,0,1.0),(up,0,.25),(pops[0],.22,.7),(pops[1],.41,.55),(pops[2],.63,.45),(deb,.15,.35))
save('ekill',sat(ek/np.max(np.abs(ek)),2.2))
# 4) scrit: critical slash on a stunned enemy (TUM 15 Dec: heavier, more satisfying). Metal clang + slice hiss + sub punch + bass drop + bright ring tail.
clang=bell(523,.9,5.5,((1,1),(2.41,.7),(3.87,.5),(5.93,.35),(8.1,.2)))
slice=hp(noise(.18),3500)*ex(.18,22)*np.linspace(.3,1,int(SR*.18))**2
punch=sweep(150,38,.45)*ex(.45,7)
kick=sat(sweep(90,30,.25)*ex(.25,12),3)
body=lp(noise(.35),1200)*ex(.35,14)
ring=bell(2093,1.0,4,((1,1),(1.5,.6),(2.0,.35)))
sc=mix((slice,0,.55),(clang,.06,.75),(punch,.06,1.4),(kick,.06,1.1),(body,.06,.7),(ring,.1,.28))
save('scrit',sat(sc/np.max(np.abs(sc)),2.0))
print('ok')
