import json,re,sys
F="proto/star-hoard/index.html?test=1&embed=1&main=1&wide=1&type=fight&auto=1&bot=.95&spd=1&snd=0&voy=1&echo=1&pfxslow=0&litslow=0&"
KW="setInterval(()=>{for(const k of['KeyW'])dispatchEvent(new KeyboardEvent('keydown',{code:k,key:'w',bubbles:true}))},200)"
KM="(()=>{const K=['KeyA','KeyW','KeyD','KeyS'];let i=0;setInterval(()=>{dispatchEvent(new KeyboardEvent('keyup',{code:K[i%4],bubbles:true}));i++;dispatchEvent(new KeyboardEvent('keydown',{code:K[i%4],bubbles:true}))},700)})()"
c=[]
def f(n,q,**k): c.append(dict(name=n,url=F+q,secs=22,**k))
f("fight-full","pfx=1&lit=1",shot=1)
f("fight-oldpfx","pfx=1&lit=1&pfxg=0")
f("fight-count","pfx=1&lit=1",count=1)
f("fight-nopfx","pfx=0&lit=1")
f("fight-nolit","pfx=1&lit=0")
f("fight-noboth","pfx=0&lit=0")
f("fight-noshadow","pfx=1&lit=1",noShadow=1)
f("fight-noshadow-noboth","pfx=0&lit=0",noShadow=1)
f("fight-dpr1.5","pfx=1&lit=1",dpr=1.5)
f("fight-dpr1","pfx=1&lit=1",dpr=1)
M="index.html?wild=1&"
def m(n,q,**k): c.append(dict(name=n,url=M+q,secs=40,js=KM,jsAt=9000,**k))
m("map-full","",shot=1)
m("map-dpr1","",dpr=1)
m("map-nolava","lava=0")
m("map-cold","wave=14&",trace=1,cold=1)
m("map-wave","wave=14&",trace=1)
m("zeph-cold","",trace=1,cold=1); c[-1]["url"]="index.html?under=1"
f("fight-cold","pfx=1&lit=1",trace=1,cold=1)
m("map-trace","",trace=1,shot=1)
c.append(dict(name="upload",url="tools/perf/webkit/upload.html",secs=35))
r=sys.argv[1] if len(sys.argv)>1 else ""
json.dump([x for x in c if re.search(r,x["name"])],open("cases.json","w"),indent=1)
