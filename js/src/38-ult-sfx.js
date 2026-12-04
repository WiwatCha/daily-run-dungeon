
// ===== v62 Ultimate synth SFX (Web Audio only, no files) =====
// open: BGM duck + sub-bass drop + crystal chime · hit: +1 semitone per hit (PERFECT bright + sparkle / GOOD dull, low-passed)
// Overdrive round: synth riser + harsher notes (distortion + sub) · finish: 80ms silence gap -> sub-boom + plasma slash + crystal shatter
// Music ducking: every fight BGM (sample + synth fallback) goes through duckOut(); respects mute, bot runs and the lite/low graphics modes (fewer layers).
let DKN=null;
function duckOut(a){if(!DKN||DKN.context!==a){DKN=a.createGain();DKN.gain.value=1;DKN.connect(a.destination)}return DKN}
const ULT=(()=>{let out=null,shp=null,nb=null,step=0;
 const ok=()=>(P.mute||window.__auto)?null:ac(),lite=()=>window.GFX==='low'||window.GFX==='lite';
 const bus=a=>{if(!out||out.context!==a){const c=a.createDynamicsCompressor();c.threshold.value=-12;c.ratio.value=5;c.attack.value=.002;c.release.value=.2;out=a.createGain();out.gain.value=.85;out.connect(c);c.connect(a.destination)}return out};
 const curve=a=>{if(!shp||shp.ctx!==a){const n=1024,c=new Float32Array(n),k=28;for(let i=0;i<n;i++){const x=i*2/n-1;c[i]=(1+k)*x/(1+k*Math.abs(x))}shp={ctx:a,c}}return shp.c};
 const noiseBuf=a=>{if(!nb||nb.sampleRate!==a.sampleRate){nb=a.createBuffer(1,a.sampleRate,a.sampleRate);const d=nb.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}return nb};
 const env=(a,t,atk,d,v,dst)=>{const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+atk);g.gain.exponentialRampToValueAtTime(.0001,t+atk+d);g.connect(dst);return g};
 const osc=(a,dst,type,f,t,d,v,f2,atk,det)=>{const o=a.createOscillator();o.type=type;o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);if(det)o.detune.value=det;o.connect(env(a,t,atk||.004,d,v,dst));o.start(t);o.stop(t+(atk||.004)+d+.05)};
 const nz=(a,dst,t,d,v,ft,f,f2,q,atk)=>{const s=a.createBufferSource();s.buffer=noiseBuf(a);s.loop=true;const fl=a.createBiquadFilter();fl.type=ft;fl.frequency.setValueAtTime(f,t);if(f2)fl.frequency.exponentialRampToValueAtTime(f2,t+d);fl.Q.value=q||1;s.connect(fl);fl.connect(env(a,t,atk||.003,d,v,dst));s.start(t,Math.random()*.5);s.stop(t+(atk||.003)+d+.05)};
 const drive=(a,dst,amt)=>{const w=a.createWaveShaper();w.curve=curve(a);w.oversample=lite()?'none':'2x';const g=a.createGain();g.gain.value=amt||.5;w.connect(g);g.connect(dst);return w};
 // dip the fight music: to `lv` in `at` s, hold `hold` s, back to full over `rel` s
 const duck=(a,lv,at,hold,rel,t0)=>{if(!DKN||DKN.context!==a)return;const n=t0||a.currentTime,g=DKN.gain;g.cancelScheduledValues(n);g.setValueAtTime(Math.max(g.value,.0001),n);g.linearRampToValueAtTime(lv,n+at);g.setValueAtTime(lv,n+at+hold);g.linearRampToValueAtTime(1,n+at+hold+rel)};
 const chime=(a,dst,t,v)=>{[2093,3136,4186,5274,6272].slice(0,lite()?3:5).forEach((f,i)=>{osc(a,dst,'sine',f,t+i*.035,1.3-i*.15,v);if(!lite())osc(a,dst,'sine',f*2.76,t+i*.035,.4,v*.25)})};
 const R={od:0,
  on:()=>!!ok(),
  // 1. Ultimate opens
  open(){const a=ok();if(!a)return;step=0;R.od=0;const t=a.currentTime+.02,d=bus(a);duck(a,.22,.08,.9,.9);
   osc(a,d,'sine',140,t,1.1,.75,32,.01);osc(a,d,'triangle',70,t,.9,.35,30,.01);nz(a,d,t,.35,.18,'lowpass',400,60,.7);
   chime(a,d,t+.12,.06)},
  // 2. each QTE hit: pitch climbs 1 semitone per hit; PERFECT = bright + sparkle, GOOD = dull (low-pass)
  hit(perf){const a=ok();if(!a)return false;const t=a.currentTime,d=bus(a),f=523.25*Math.pow(2,Math.min(step,19)/12),od=R.od;step++;
   if(perf){osc(a,d,'triangle',f,t,.32,.24);osc(a,d,'sine',f*2,t,.22,.1);osc(a,d,'sine',f*4,t+.01,.14,.05);nz(a,d,t,.09,.09,'highpass',7000,0,.7);if(!lite())osc(a,d,'sine',f*6,t+.025,.1,.03)}
   else{const lp=a.createBiquadFilter();lp.type='lowpass';lp.frequency.value=1100;lp.Q.value=.5;lp.connect(d);osc(a,lp,'square',f,t,.24,.1);osc(a,lp,'triangle',f/2,t,.2,.12)}
   if(od){const w=drive(a,d,.32+.08*od);osc(a,w,'sawtooth',f/2,t,.26,.5,0,.003,-8);osc(a,w,'sawtooth',f/2,t,.26,.4,0,.003,8);osc(a,d,'sine',f/4,t,.3,.35,f/5)}
   return true},
  // 3. Overdrive round starts: synth riser over `dur` s (the count-in), then harsher notes for that round
  riser(dur,k){const a=ok();if(!a)return;R.od=k||1;const t=a.currentTime,d=bus(a),D=Math.max(.4,dur||.75);
   const lp=a.createBiquadFilter();lp.type='lowpass';lp.Q.value=6;lp.frequency.setValueAtTime(300,t);lp.frequency.exponentialRampToValueAtTime(7000,t+D);
   const g=a.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.22,t+D);g.gain.exponentialRampToValueAtTime(.0001,t+D+.08);lp.connect(g);g.connect(d);
   [-12,12].forEach(det=>{const o=a.createOscillator();o.type='sawtooth';o.detune.value=det;o.frequency.setValueAtTime(110,t);o.frequency.exponentialRampToValueAtTime(880,t+D);o.connect(lp);o.start(t);o.stop(t+D+.1)});
   const s=a.createBufferSource();s.buffer=noiseBuf(a);s.loop=true;const bp=a.createBiquadFilter();bp.type='bandpass';bp.Q.value=2;bp.frequency.setValueAtTime(500,t);bp.frequency.exponentialRampToValueAtTime(8000,t+D);
   const ng=a.createGain();ng.gain.setValueAtTime(.0001,t);ng.gain.exponentialRampToValueAtTime(.16,t+D);ng.gain.exponentialRampToValueAtTime(.0001,t+D+.06);s.connect(bp);bp.connect(ng);ng.connect(d);s.start(t);s.stop(t+D+.1);
   duck(a,.5,D*.6,D*.4,.5)},
  end(){R.od=0},
  // 4. finisher: 80 ms full silence, then sub-boom + plasma slash + crystal shatter
  finish(){const a=ok();if(!a)return false;R.od=0;const n=a.currentTime,t=n+.08,d=bus(a);
   if(out){out.gain.cancelScheduledValues(n);out.gain.setValueAtTime(.0001,n);out.gain.setValueAtTime(.85,t)}duck(a,.0001,.01,.07,1.4,n);
   const w=drive(a,d,.55);osc(a,w,'sine',95,t,1.3,.9,26,.003);osc(a,d,'sine',48,t,1.5,.6,24,.01);nz(a,d,t,.22,.5,'lowpass',260,50,.8,.002);
   nz(a,d,t+.01,.28,.32,'bandpass',4200,700,3);osc(a,d,'sawtooth',2400,t+.01,.22,.12,180);if(!lite())osc(a,d,'square',1600,t+.02,.18,.05,120);
   const N=lite()?6:14;for(let i=0;i<N;i++){const tt=t+.05+Math.random()*.32,f=2200+Math.random()*5200;osc(a,d,'sine',f,tt,.08+Math.random()*.22,.035+Math.random()*.03)}
   nz(a,d,t+.04,.5,.12,'highpass',5500,9000,.8);chime(a,d,t+.12,.035);return true}};
 return R})();
