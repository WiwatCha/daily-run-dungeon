// Runs web pages in WebKit (the engine of Safari on iPad) in an iPad-sized window and logs real frame rates.
// swiftc -O wkbench.swift -o wkbench && ./wkbench cases.json http://127.0.0.1:8765/ [cap60]
import AppKit
import WebKit
let args = CommandLine.arguments
let cases = try! JSONSerialization.jsonObject(with: Data(contentsOf: URL(fileURLWithPath: args[1]))) as! [[String: Any]]
let base = args[2], cap60 = args.contains("cap60")
let common = """
(()=>{const C=__CASE__;
const mm=window.matchMedia.bind(window);window.matchMedia=q=>{if(/pointer: ?coarse/.test(q)&&!/max-|orientation/.test(q))return{matches:true,media:q,addEventListener(){},removeEventListener(){},addListener(){},removeListener(){}};return mm(q)};
Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5});
if(C.dpr)Object.defineProperty(window,'devicePixelRatio',{get:()=>C.dpr});
if(C.noShadow)Object.defineProperty(CanvasRenderingContext2D.prototype,'shadowBlur',{get(){return 0},set(v){}});
if(C.ls)for(const k in C.ls)try{localStorage.setItem(k,C.ls[k])}catch(e){}
if(C.ss)for(const k in C.ss)try{sessionStorage.setItem(k,C.ss[k])}catch(e){}
const post=o=>{o.path=location.pathname.slice(-22);window.webkit.messageHandlers.b.postMessage(JSON.stringify(o))};
addEventListener('error',e=>post({err:String(e.message)}));
let cb=0;const raf=window.requestAnimationFrame.bind(window);
window.requestAnimationFrame=f=>raf(t=>{const a=performance.now();try{f(t)}finally{const x=performance.now()-a;cb+=x;if(C.trace&&x>25)post({slowRaf:(f.name||'?'),ms:Math.round(x),at:Math.round(a)})}});
let sh=0,di=0;const cnt=C.count;if(cnt){const p=CanvasRenderingContext2D.prototype;for(const m of['fill','stroke','fillRect','fillText','strokeText','drawImage','strokeRect']){const o=p[m];p[m]=function(){di++;if(this.shadowBlur>0)sh++;return o.apply(this,arguments)}}}
if(C.cold){const n=(Math.random()*1e6|0)+'.5';for(const G of[WebGLRenderingContext,WebGL2RenderingContext]){const o=G.prototype.shaderSource;G.prototype.shaderSource=function(h,t){const fr=this.getShaderParameter(h,this.SHADER_TYPE)===this.FRAGMENT_SHADER;return o.call(this,h,t.replace(/void\\s+main\\s*\\(\\s*(void)?\\s*\\)\\s*\\{/,m=>m+(fr?'float cb_='+n+';if(cb_<0.)discard;':'float cb_='+n+';if(cb_<0.){gl_Position=vec4(cb_);return;}')))}}}
if(C.trace){const w=(P,nm)=>{for(const m of Object.getOwnPropertyNames(P)){const e=Object.getOwnPropertyDescriptor(P,m);if(!e||typeof e.value!=='function'||m==='constructor')continue;P[m]=function(){const a=performance.now(),r=e.value.apply(this,arguments),x=performance.now()-a;if(x>12)post({slow:nm+'.'+m,ms:Math.round(x),at:Math.round(a),arg:m==='texImage2D'?String((arguments[5]&&(arguments[5].src||arguments[5].width+'x'+arguments[5].height))||arguments[3]+'x'+arguments[4]).slice(-60):undefined,st:(new Error).stack.split('\\n').slice(1,7).map(q=>q.split('@')[0]+q.slice(q.lastIndexOf(':'))).join('<')});return r}}};
 w(WebGL2RenderingContext.prototype,'gl2');w(WebGLRenderingContext.prototype,'gl');w(CanvasRenderingContext2D.prototype,'2d');
}
let last=0,d=[],lg=[],t0=performance.now(),s0=t0;
const tk=t=>{raf(tk);const n=performance.now();if(last){const x=n-last;d.push(x);if(x>34)lg.push([Math.round(n-s0),Math.round(x)])}last=n;
 if(n-t0>=2000){const s=[...d].sort((a,b)=>a-b),k=s.length;post({t:Math.round((n-s0)/1000),fps:+(k*1000/(n-t0)).toFixed(1),med:+s[k>>1].toFixed(1),p95:+s[Math.floor(k*.95)].toFixed(1),max:+s[k-1].toFixed(0),js:+(cb/k).toFixed(2),long:lg.slice(0,14),draws:cnt?Math.round(di/k):undefined,shadow:cnt?Math.round(sh/k):undefined,
  cv:[...document.querySelectorAll('canvas')].filter(c=>c.width>400).map(c=>(c.id||c.className)+':'+c.width+'x'+c.height).join(' '),pfx:window.PFX&&PFX.on,lit:window.LIT&&LIT.on,dpr:devicePixelRatio,iw:innerWidth+'x'+innerHeight});d=[];lg=[];cb=0;di=sh=0;t0=n}};raf(tk);
if(C.js)addEventListener('load',()=>setTimeout(()=>{try{(0,eval)(C.js)}catch(e){post({err:'js '+e.message})}},C.jsAt||1500));
})();
"""
final class H: NSObject, WKScriptMessageHandler {
  var name = ""
  func userContentController(_ u: WKUserContentController, didReceive m: WKScriptMessage) { print("\(name)\t\(m.body)"); fflush(stdout) }
}
let app = NSApplication.shared; app.setActivationPolicy(.regular)
let h = H(); var win: NSWindow?; var i = 0
func next() {
  win?.contentView = nil
  if i >= cases.count { exit(0) }
  let c = cases[i]; i += 1
  h.name = c["name"] as! String
  let cfg = WKWebViewConfiguration(); cfg.websiteDataStore = .nonPersistent(); cfg.mediaTypesRequiringUserActionForPlayback = []
  if !cap60 { let s = Selector(("_features")), t = Selector(("_setEnabled:forFeature:"))
    if let fs = (WKPreferences.self as AnyObject).perform(s)?.takeUnretainedValue() as? [NSObject] {
      for f in fs where (f.value(forKey: "key") as? String) == "PreferPageRenderingUpdatesNear60FPSEnabled" { _ = cfg.preferences.perform(t, with: nil, with: f) } } }
  let js = String(data: try! JSONSerialization.data(withJSONObject: c), encoding: .utf8)!
  cfg.userContentController.add(h, name: "b")
  cfg.userContentController.addUserScript(WKUserScript(source: common.replacingOccurrences(of: "__CASE__", with: js), injectionTime: .atDocumentStart, forMainFrameOnly: false))
  let w = c["w"] as? Double ?? 1210, hh = c["h"] as? Double ?? 834
  let wv = WKWebView(frame: NSRect(x: 0, y: 0, width: w, height: hh), configuration: cfg)
  if win == nil { win = NSWindow(contentRect: NSRect(x: 40, y: 40, width: w, height: hh), styleMask: [.borderless], backing: .buffered, defer: false); win!.level = .floating }
  win!.setContentSize(NSSize(width: w, height: hh)); win!.contentView = wv; win!.orderFrontRegardless()
  wv.load(URLRequest(url: URL(string: base + (c["url"] as! String))!))
  let secs = c["secs"] as? Double ?? 24
  DispatchQueue.main.asyncAfter(deadline: .now() + secs) {
    let done = { next() }
    if c["shot"] != nil { wv.takeSnapshot(with: nil) { im, _ in
      if let im = im, let t = im.tiffRepresentation, let r = NSBitmapImageRep(data: t), let j = r.representation(using: .jpeg, properties: [.compressionFactor: 0.8]) { try? j.write(to: URL(fileURLWithPath: "shot-\(h.name).jpg")) }
      done() } } else { done() }
  }
}
print("scale \(NSScreen.main?.backingScaleFactor ?? 0) maxfps \(NSScreen.main?.maximumFramesPerSecond ?? 0) macOS \(ProcessInfo.processInfo.operatingSystemVersionString)")
DispatchQueue.main.async { next() }
app.run()
