/* Phantom Scar sword duel (TUM 22 Dec 2026). One canvas plus one Skip button. Opened by exDuel() in js/src/39x-strike.js.
   All text goes through tx() (= TX of js/i18n.js), so this file loads after i18n.js and the lang files.
   XDuel(host, opt, done): done(win, stats) keeps the contract of exDuel(o, done): win = first strike, lose = ambush. No damage is dealt here.
   opt.decided(win): called once, as soon as the closing joke (or the defeat) is on screen, so the game can build the fight under it. With it, the last picture
   also stays up after done(): the caller takes api.cv and calls api.destroy() when the fight is ready.
   opt: { foe:{id,name,style:'feint'|'lock'|'volley',flip,noLunge}, art:{hero:{},foe:{},bg,bgTall,smirk}, first, fast, sk, seen, calm, mute, smp(name,vol,rate),
          keys: show keyboard badges (PC), keyHint: also show the small "or use arrows" line, dpr: resolution cap, force:{} (tests) } */
(function () {
'use strict';
const tx = s => typeof TX === 'function' ? TX(s) : s, txAll = o => { for (const k in o) { if (typeof o[k] === 'string') o[k] = tx(o[k]); else txAll(o[k]); } return o; };
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), R = (a, b) => a + Math.random() * (b - a), pick = a => a[Math.floor(Math.random() * a.length)];
const angDiff = (a, b) => Math.abs(((a - b + Math.PI * 3) % TAU) - Math.PI);
/* shuffle bag: nothing repeats until every entry of the list has been used, also across duels */
const BAGS = {};
function bag(key, list) { let b = BAGS[key]; if (!b || !b.left.length) { const l = list.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } if (b && l.length > 1 && l[l.length - 1] === b.last) l.unshift(l.pop()); BAGS[key] = b = { left: l, last: b && b.last }; } return b.last = b.left.pop(); }

/* ---------- words ---------- */
const T = {
  alias: ['ไม่เคยแพ้ใคร (เคยสองครั้ง)', 'ฝึกดาบมา 300 ปี (นับรวมวันหยุด)', 'เงาสังหารแห่งทุ่งร้าง (เพิ่งย้ายมา)', 'ผู้ไร้พ่ายประจำซอย', 'ดาบมือหนึ่ง (มือสองส่งซ่อม)'],
  cc: ['[ลมพัดอย่างมีงบ]', '[ดนตรีตึงเครียด (ฮัมเอง ลิขสิทธิ์แพง)]', '[ทั้งคู่ลืมว่าใครต้องเริ่มก่อน]', '[เสียงท้องร้อง ไม่ทราบฝ่าย]', '[ความเงียบที่จ่ายเงินซื้อมา]'],
  chat: {
    start: ['มาแล้วววว', 'ภาพขาวดำ = จริงจัง', 'เงียบ... เขาจะฟันกัน', 'ป๊อปคอร์นพร้อม'],
    pf: ['55555', 'เป๊ะเว่อร์', 'ปัดยังไงเนี่ย', 'โปรหรือเปล่า!?', 'เสียงโคตรฟิน', 'คลิปนี้ต้องแชร์'],
    good: ['ผ่าน!', 'เกือบไปนะ', 'ใจหายหมด'],
    miss: ['อ้าว', 'แม่ดูอยู่นะ', 'เน็ตหลุดใช่ไหม', 'ไม่เป็นไร เอาใหม่'],
    phone: ['ตอบแชตกลางดวล!?', 'แฟนทักมาแน่ๆ', 'แบต 3% ยังเล่นอยู่'],
    onigiri: ['กินก่อนเดี๋ยวเย็น', 'ขอคำนึง', 'ไส้อะไรครับพี่'],
    nolook: ['ไม่มองก็ได้เหรอ', 'เท่จนน่าหมั่นไส้', 'คอเคล็ดหรือเปล่า'],
    flip: ['ตีลังกาทำไมก่อน', 'ไม่จำเป็นแต่เท่', 'กรรมการให้ 10'],
    lock: ['ดันนน!', 'อึ๊บบบ', 'ใครแพ้เลี้ยงข้าว'],
    fooled: ['โดนหลอก 5555', 'ใจร้อนไปนะ'],
    od: ['มาแล้วโหมดบ้า', 'เปิดเพลงดังๆ', 'ไฟลุกก'],
    win: ['จบ! กลับบ้าน', 'หันหลังให้ด้วย เท่', 'ปรบมือออ', '10/10 ดูซ้ำ'],
    lose: ['RIP', 'นอนเท่ดี', 'กดเล่นใหม่เถอะ']
  },
  hero: {
    phone: ['อ่านแล้ว ✓✓', 'แป๊บ ส่งสติกเกอร์อยู่', 'โปรจะหมดแล้วครับ'], onigiri: ['ไส้แซลมอนอร่อยดีครับ', 'เคี้ยวอยู่ แป๊บนะครับ', 'มื้อเที่ยงสำคัญกว่า'],
    nolook: ['ไม่ต้องหันก็รู้', 'เบาไปครับ', 'อ๋อ ยิงแล้วเหรอ'], flip: ['ชิลล์ๆ', 'ยืดเส้นครับ', 'เห็นพื้นชัดดีครับ']
  },
  foeHit: ['เป็นไปไม่ได้!', 'เมื่อกี้ไม่นับ!', 'ข้าแค่วอร์ม!', 'กระสุนแพงนะเฮ้ย!', 'หยุดกินก่อน!!'],
  foeMiss: ['ฮ่าๆ เสร็จข้า!', 'ช้าเหมือนเน็ตบ้าน!', 'ตื่นหรือยัง!?'],
  think: ['มันปัดได้... ไม่สิ มันอ่านใจข้า... หรือมันรู้เรื่องเป็ด!? ไม่... ไม่มีใครรู้เรื่องเป็ด...', 'ท่านั้นมัน... วิชาลับที่สาบสูญ!? หรือแค่เมื่อย!? ข้าอ่านมันไม่ออก!!', 'ใจเย็น... หายใจเข้า... ข้ามีปอดไหมนะ!?'],
  think37: ['(เย็นนี้กินอะไรดี)', '(ลืมปิดแก๊สหรือเปล่านะ)', '(ใครหาวเมื่อกี้)'],
  tech: {
    phone: ['ตอบแชตไม่ทันแต่ฟันทัน', 'อ่านแล้วไม่ตอบ ตอบด้วยดาบ'], onigiri: ['ข้าวปั้นไม่ตกพื้นสักเม็ด', 'เคี้ยวให้ละเอียดก่อนฟัน'],
    nolook: ['ไม่ได้มองเพราะแดดเข้าตา', 'หันหน้าหนีความรับผิดชอบ'], flip: ['ตีลังกาเพราะพื้นร้อน', 'หัวทิ่มอย่างมีศักดิ์ศรี'], plain: ['ตั้งใจฟันผิดปกติ', 'ฟันตามคู่มือหน้า 37']
  },
  techFin: { right: 'ทะลุร่างแบบรีบกลับบ้าน', down: 'ผ่าฟ้าแต่ลืมวิธีลง', left: 'รุมหกต่อหนึ่ง (มาคนเดียว)' },
  gag: {
    noodle: ['เฮ้ย! บะหมี่มื้อดึกข้ากลายเป็นสลัดไปแล้ว!!', 'หั่นเต๋าให้แล้วครับ'], duck: ['ม—ไม่ใช่เป็ดของข้านะ!! ข้าเก็บได้!!', 'น่ารักดีครับ'],
    sleep: ['ฮ่า! ไม่โดนสักแผล— อ้าว ใบเสร็จอะไรเนี่ย!!', 'เก็บเงินปลายทางครับ'], cut: ['คัต! ถ่ายใหม่ได้ไหม เมื่อกี้ข้ากะพริบตา!', 'ฟิล์มหมดแล้วครับ'],
    timer: ['ดวลเสร็จเร็วขนาดนี้ เจ้ารีบไปไหน!?', 'ครบ 3 นาทีพอดี เส้นกำลังดีครับ'], freeze: ['ใช่ครับ นี่ข้าเอง คุณคงสงสัยว่าข้ามาถึงจุดนี้ได้ยังไง', 'ไม่ได้สงสัยครับ'],
    review: ['ข้าจะให้ดาวเดียว!! ดาบคมเกินไป!!', 'ขอบคุณสำหรับรีวิวครับ']
  }
};
const KATA = { line: 'ลากดาบตามรอยหมึก', feint: 'เส้นประ = หลอก รอเส้นทึบค่อยฟัน!', volley: 'ลากเส้นเดียวผ่านครบ 3 ลูก', lock: 'ถูซ้ายขวารัวๆ ดันมันกลับ!' };
const FEAT = { feint: 'จอมหลอก', lock: 'จอมแรง', volley: 'จอมรัว' };
txAll(T); txAll(KATA); txAll(FEAT);

/* ---------- sound: steel + plucked string; every PERFECT gets an echo; each good parry plays the next note of one tune ---------- */
function Sound(opt) {
  let a = null, out, rev, wind = null, master = null;
  const on = () => { if (opt.mute && opt.mute()) return null; if (!a) { a = opt.ac ? opt.ac() : new (window.AudioContext || window.webkitAudioContext)(); if (!a) return null; out = a.createDynamicsCompressor(); out.threshold.value = -14; out.ratio.value = 5; { /* soft ceiling: loud hits round off instead of crackling */ const pre = a.createGain(), sc = a.createWaveShaper(), cu = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = (i / 1024 - 1) * 3; cu[i] = Math.abs(x) < .6 ? x : Math.sign(x) * (.6 + .35 * Math.tanh((Math.abs(x) - .6) / .35)); } sc.curve = cu; pre.gain.value = 1 / 3; master = pre; out.connect(pre); pre.connect(sc); sc.connect(a.destination); } rev = a.createDelay(.5); rev.delayTime.value = .11; const fb = a.createGain(), rg = a.createGain(); fb.gain.value = .34; rg.gain.value = .4; rev.connect(fb).connect(rev); rev.connect(rg).connect(out); } if (a.state === 'suspended') a.resume(); return a; };
  const syn = (f, d, ty, v, f2, at, wet) => { if (!on()) return; const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(Math.max(20, f2), t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + Math.min(.012, d / 4)); g.gain.exponentialRampToValueAtTime(.0005, t + d); o.connect(g).connect(out); if (wet) { const w = a.createGain(); w.gain.value = wet; g.connect(w).connect(rev); } o.start(t); o.stop(t + d + .05); };
  let nb = null;
  const nz = (d, v, at, hp, wet) => { if (!on()) return; if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } const t = a.currentTime + (at || 0), s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(); s.buffer = nb; f.type = 'highpass'; f.frequency.value = hp || 20; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0006, t + d); s.connect(f).connect(g).connect(out); if (wet) { const w = a.createGain(); w.gain.value = wet; g.connect(w).connect(rev); } s.start(t, Math.random() * .4, d + .02); };
  const steel = (f, d, v, at) => [[1, 1], [1.53, .55], [2.27, .35], [3.31, .22]].forEach(([m, k]) => syn(f * m, d, 'triangle', v * k, f * m * .95, at, .6));
  const plk = {};
  const pluck = (f, v, at) => { if (!on()) return; const k = Math.round(f); if (!plk[k]) { const n = Math.floor(a.sampleRate * .9), b = a.createBuffer(1, n, a.sampleRate), c = b.getChannelData(0), N = Math.max(2, Math.round(a.sampleRate / f)); for (let i = 0; i < N; i++) c[i] = Math.random() * 2 - 1; for (let i = N; i < n; i++) c[i] = (c[i - N] + c[Math.max(0, i - N - 1)]) * .4965; plk[k] = b; } const s = a.createBufferSource(), g = a.createGain(); s.buffer = plk[k]; g.gain.value = v; s.connect(g).connect(out); const w = a.createGain(); w.gain.value = .5; g.connect(w).connect(rev); s.start(a.currentTime + (at || 0)); };
  const smp = (n, v, r) => !!(opt.smp && on() && opt.smp(n, v, r, a, out));
  /* louder, wider bus for the finisher: drive, a real room tail, and stereo */
  let cb = null, amp = null;
  const cine = () => {
    if (!on()) return null; if (cb) return cb;
    const bus = a.createGain(), ws = a.createWaveShaper(), cur = new Float32Array(1025), cv = a.createConvolver(), wg = a.createGain(), n = Math.floor(a.sampleRate * 1.9), ir = a.createBuffer(2, n, a.sampleRate);
    for (let i = 0; i < 1025; i++) { const x = i / 512 - 1; cur[i] = Math.tanh(x * 1.7) / Math.tanh(1.7); } ws.curve = cur; for (let k = 0; k < 2; k++) { const d = ir.getChannelData(k); let l = 0; for (let i = 0; i < n; i++) { const e = Math.pow(1 - i / n, 3.4); l += ((Math.random() * 2 - 1) - l) * (.75 - .6 * i / n); d[i] = l * e * (i < a.sampleRate * .012 ? .2 : 1); } }
    cv.buffer = ir; bus.gain.value = .4; wg.gain.value = .3; bus.connect(ws); ws.connect(out); bus.connect(cv); cv.connect(wg); wg.connect(out);
    const env = (g, t, d, v, m) => { g.gain.setValueAtTime(.0001, t); if (m === 'swell') { g.gain.exponentialRampToValueAtTime(v, t + d * .94); g.gain.linearRampToValueAtTime(0, t + d); } else if (m === 'swell2') { g.gain.linearRampToValueAtTime(v, t + d * .3); g.gain.linearRampToValueAtTime(0, t + d); } else { g.gain.linearRampToValueAtTime(v, t + .002); g.gain.exponentialRampToValueAtTime(.0004, t + d); } };
    const pan = (node, t, d, m) => { if (m === 'pan' && a.createStereoPanner) { const p = a.createStereoPanner(); p.pan.setValueAtTime(-.8, t); p.pan.linearRampToValueAtTime(.8, t + d * .5); node.connect(p); p.connect(bus); } else node.connect(bus); };
    const nbuf = () => { if (!nb) { nb = a.createBuffer(1, a.sampleRate, a.sampleRate); const c = nb.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; } return nb; };
    const b = {
      tone(t, d, f, f2, v, m, ty) { const o = a.createOscillator(), g = a.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + d * (m ? 1 : .45)); env(g, t, d, v, m); o.connect(g); pan(g, t, d, m); o.start(t); o.stop(t + d + .02); },
      noise(t, d, v, f, f2, q, m) { const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = nbuf(); s.loop = true; l.type = 'bandpass'; l.Q.value = q; l.frequency.setValueAtTime(f, t); l.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, d, v, m); s.connect(l); l.connect(g); pan(g, t, d, m); s.start(t, Math.random() * .8); s.stop(t + d + .02); },
      /* steel: frequency-modulated, inharmonic, slowly falling */
      fm(t, d, f, f2, v, m) { const o = a.createOscillator(), k = a.createOscillator(), kg = a.createGain(), g = a.createGain(); o.frequency.setValueAtTime(f, t); o.frequency.linearRampToValueAtTime(f2, t + d); k.frequency.value = f * 1.414; kg.gain.setValueAtTime(f * 1.3, t); kg.gain.exponentialRampToValueAtTime(f * .08, t + d); k.connect(kg); kg.connect(o.frequency); env(g, t, d, v, m); o.connect(g); pan(g, t, d, m); o.start(t); k.start(t); o.stop(t + d + .02); k.stop(t + d + .02); },
      /* cloth and paper ripping: noise broken into hundreds of random fibres, rising as the tear runs */
      rip(t, d, v) { if (!amp) { const sr = a.sampleRate, n = Math.floor(sr * .5); amp = a.createBuffer(2, n, sr); for (let k = 0; k < 2; k++) { const c = amp.getChannelData(k); let e = 0, x = 0; for (let i = 0; i < n; i++) { if (Math.random() < .011) e = .35 + Math.random() * .65; e *= .9935; const w = Math.random() * 2 - 1; c[i] = (w - x * .55) * e; x = w; } } } const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = amp; s.playbackRate.setValueAtTime(.62, t); s.playbackRate.linearRampToValueAtTime(1.35, t + d); l.type = 'peaking'; l.frequency.setValueAtTime(900, t); l.frequency.exponentialRampToValueAtTime(3800, t + d); l.gain.value = 11; l.Q.value = .8; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .006); g.gain.setValueAtTime(v, t + d * .7); g.gain.linearRampToValueAtTime(0, t + d); s.connect(l); l.connect(g); g.connect(bus); s.start(t, Math.random() * .04); s.stop(t + d + .01); },
      taiko(t, v, k) { k = k || 1; b.tone(t, .5, 175 * k, 62 * k, .85 * v); b.tone(t, .12, 320 * k, 120 * k, .3 * v, 0, 'triangle'); b.noise(t, .035, .35 * v, 1400, 700, .7); },
      gong(t, v) { [1, 1.48, 2.09, 2.71, 3.63].forEach((m, i) => b.tone(t, 2.3 - i * .3, 131 * m, 130 * m, v / (1 + i * .7))); },
      /* shamisen: plucked string with a hard plectrum slap, bent in pitch */
      string(t, f, v, bend) { const k = 's' + f; if (!plk[k]) { const sr = a.sampleRate, n = Math.floor(sr * .8), bf = a.createBuffer(1, n, sr), c = bf.getChannelData(0), N = Math.max(2, Math.round(sr / f)); for (let i = 0; i < N; i++) c[i] = (i < N * .13 ? 1 : -.15) + (Math.random() - .5) * .9; for (let i = N; i < n; i++) c[i] = (c[i - N] * .62 + c[Math.max(0, i - N - 1)] * .38) * .991; plk[k] = bf; } const s = a.createBufferSource(), l = a.createBiquadFilter(), g = a.createGain(); s.buffer = plk[k]; s.playbackRate.setValueAtTime(1 + (bend || 0) * .35, t); s.playbackRate.exponentialRampToValueAtTime(1, t + .09); l.type = 'peaking'; l.frequency.value = 2300; l.gain.value = 8; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + .75); s.connect(l); l.connect(g); g.connect(bus); s.start(t); s.stop(t + .78); b.noise(t, .012, v * .4, 3200, 3200, .8); }
    };
    return cb = b;
  };
  const TUNES = { feint: [294, 311, 392, 440, 466, 587, 622], lock: [220, 262, 294, 330, 392, 440, 523], volley: [330, 392, 440, 494, 587, 659, 784] };
  return { steel,
    wake: on, syn, nz, pluck,
    wind(v) { if (!on()) return; if (!wind) { const b = a.createBuffer(1, a.sampleRate * 2, a.sampleRate), c = b.getChannelData(0); let l = 0; for (let i = 0; i < c.length; i++) { l = l * .985 + (Math.random() * 2 - 1) * .06; c[i] = l; } const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain(), lfo = a.createOscillator(), lg = a.createGain(); s.buffer = b; s.loop = true; f.type = 'bandpass'; f.frequency.value = 520; f.Q.value = .8; lfo.frequency.value = .37; lg.gain.value = 260; lfo.connect(lg).connect(f.frequency); g.gain.value = 0; s.connect(f).connect(g).connect(out); s.start(); lfo.start(); wind = { g, s, lfo }; } wind.g.gain.setTargetAtTime(v, a.currentTime, .06); },
    hush() { if (master && a) { const t = a.currentTime; master.gain.cancelScheduledValues(t); master.gain.setValueAtTime(master.gain.value, t); master.gain.linearRampToValueAtTime(0, t + .18); } },
    stop() { if (wind) { try { wind.s.stop(); wind.lfo.stop(); } catch (e) {} wind = null; } },
    drum(od, n) { syn(n % 4 ? 78 : 96, od ? .15 : .22, 'sine', n % 4 ? .15 : .26, 36); if (n % 2) nz(.03, od ? .07 : .04, 0, 5200); },
    fire() { syn(900, .14, 'sawtooth', .04, 190); nz(.08, .07, 0, 1900); },
    swing() { smp('eswish', .4, 1.15) || nz(.11, .16, 0, 1500, .2); },
    parry(n, pf, st) { const k = Math.pow(2, n / 24), tune = TUNES[st] || TUNES.volley; if (!smp('sparry', pf ? .85 : .68, (pf ? 1.04 : 1) * k)) steel(1120 * k, .24, .07); syn(150, .16, 'sine', .24, 38); pluck(tune[n % tune.length], .5, .03); if (pf) { pluck(tune[n % tune.length] * 2, .3, .15); steel(1500 * k, .3, .035, .13); } },
    miss() { syn(220, .3, 'sawtooth', .06, 90); smp('swordhit', .5, .8) || nz(.2, .14, 0, 600); },
    fooled() { syn(330, .12, 'square', .05, 300); syn(247, .3, 'square', .05, 200, .14); },
    snap() { steel(2100, .12, .05); nz(.03, .12, 0, 4000); },
    ping() { syn(1760, .07, 'sine', .07, 0, 0, .5); syn(2349, .18, 'sine', .06, 0, .08, .5); },
    bite() { nz(.04, .18, .02, 2200); nz(.04, .14, .14, 2100); },
    squeak() { syn(1480, .09, 'square', .04, 2320); syn(1980, .13, 'sine', .06, 1300, .09); },
    boom() { syn(76, .8, 'sine', .45, 24); syn(170, .3, 'triangle', .16, 38); nz(.32, .26, 0, 900, .4); },
    dun(i) { syn([98, 92, 73][i], .5, 'sawtooth', .13, [96, 90, 70][i]); syn([196, 185, 147][i], .5, 'triangle', .13); nz(.1, .16, 0, 300); },
    click() { nz(.022, .22, 0, 5600, .4); steel(3200, .26, .05, .012); },
    scar(i, st) { const t = TUNES[st] || TUNES.volley; pluck(t[i % t.length] * 2, .45); steel(1350 + i * 140, .14, .045); nz(.05, .13, 0, 3800); },
    shatter() { syn(68, .8, 'sine', .4, 22); nz(.4, .22, 0, 4800, .5); [1046, 1318, 1568, 2093, 2637].forEach((f, i) => syn(f, .9, 'sine', .035, 0, .04 + i * .035, .8)); },
    od() { syn(160, .6, 'sawtooth', .05, 1500); nz(.5, .11, 0, 1800); syn(95, .4, 'sine', .26, 36, .5); },
    scratch() { syn(300, .1, 'sawtooth', .08, 1400); syn(1400, .16, 'sawtooth', .08, 160, .1); nz(.24, .14, 0, 1500); },
    /* finisher: breath in, silence, the cut, the rip, the sheath, the drop */
    draw() { const b = cine(); if (!b) return; const t = a.currentTime; b.noise(t, .25, .34, 500, 7000, 1.2, 'swell'); b.fm(t, .24, 900, 2900, .07, 'swell'); b.tone(t, .24, 52, 96, .3, 'swell'); },
    /* the main cut = the same samples and levels as a sword hit in the fight (proto/star-hoard: normal hit + strong hit), only a low thump underneath */
    slash(k) { const b = cine(); if (!b) return; const t = a.currentTime; smp('eswish', .45, 1.1); smp('swordhit', .9, .95); if (k !== 'left') smp('slcrit', 1, 1); b.tone(t, .7, 110, 30, .55); },
    slashMore(last) { smp('swordhit', .9, .95); if (last) smp('slcrit', 1, 1); },
    open() { const b = cine(); if (!b) return; const t = a.currentTime; b.tone(t, .8, 49, 46, .34, 'swell2'); },
    sheath() { const b = cine(); if (!b) return; const t = a.currentTime; b.noise(t, .07, .1, 2400, 6000, 2, 'swell'); b.noise(t + .075, .006, .8, 5000, 5000, .5); b.fm(t + .075, 1.5, 3960, 3950, .12); b.tone(t + .075, .05, 900, 260, .28, 0, 'triangle'); },
    tear(i, st) { const b = cine(); if (!b) return; const t = a.currentTime, q = TUNES[st] || TUNES.volley; b.rip(t, .1, .5); b.taiko(t, .42 + i * .05, 1 + i * .09); b.string(t, q[i % q.length], .5, .03); b.fm(t, .22, 2400 + i * 260, 2300 + i * 260, .05); },
    drop(pf) { const b = cine(); if (!b) return; const t = a.currentTime, B = .15; b.noise(t, .55, .55, 7000, 1200, .5); b.noise(t, .012, 1, 3000, 3000, .4); b.tone(t, 1.15, 98, 31, 1.1); b.rip(t, .36, .8); smp('sparry', .6, .62); b.gong(t, .3); [0, 2, 3, 5].forEach((n, i) => b.taiko(t + n * B, i ? .75 : 1.1, i === 3 ? .8 : 1)); b.tone(t + 5 * B, .75, 73, 34, .8);
      const riff = pf ? [[0, 294], [0, 440], [1, 587], [2, 622], [3, 587], [4, 440], [5, 294], [5, 587], [5, 880]] : [[0, 294], [0, 440], [2, 392], [3, 440], [5, 294], [5, 587]]; riff.forEach(([n, f]) => b.string(t + n * B, f, .52, n === 5 ? -.14 : .05)); for (let n = 0; n < 6; n++) b.noise(t + n * B, .03, n % 2 ? .1 : .16, 8000, 8000, .8); },
    kazoo(at) { [[523, .1], [523, .1], [784, .4]].reduce((t, [f, d]) => { syn(f, d, 'sawtooth', .05, 0, (at || 0) + t); return t + d + .03; }, 0); },
    ding() { syn(2637, .7, 'sine', .08, 0, 0, .6); syn(2637, .7, 'sine', .08, 0, .22, .6); },
    sad() { [[392, .28], [370, .28], [349, .28], [330, .8]].reduce((t, [f, d]) => { syn(f, d, 'sawtooth', .07, f * .97, t); return t + d + .03; }, 0); }
  };
}

/* ---------- baked sprite versions (once per image, no per-frame filters) ---------- */
function bake(img, kind, maxH) {
  const k = Math.min(1, (maxH || 9999) / img.height), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(img.width * k)); c.height = Math.max(1, Math.round(img.height * k));
  const x = c.getContext('2d', { willReadFrequently: kind !== 'col' }); x.drawImage(img, 0, 0, c.width, c.height); if (kind === 'col') return c;
  if (kind === 'echo' || kind === 'black' || kind === 'pale') { x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 0, c.height); if (kind === 'echo') { g.addColorStop(0, 'rgba(56,242,255,.78)'); g.addColorStop(1, 'rgba(154,92,255,.85)'); } else if (kind === 'pale') { g.addColorStop(0, '#ffffff'); g.addColorStop(1, '#e9e2d2'); } else { g.addColorStop(0, '#0b0a10'); g.addColorStop(1, '#1d1822'); } x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); return c; }
  const im = x.getImageData(0, 0, c.width, c.height), d = im.data;
  for (let i = 0; i < d.length; i += 4) { if (!d[i + 3]) continue; const r = d[i], g = d[i + 1], b = d[i + 2], mx = Math.max(r, g, b), mn = Math.min(r, g, b), sat = mx ? (mx - mn) / mx : 0; let l = (r * .34 + g * .52 + b * .14) / 255;
    if (kind === 'inkHero' && sat > .2 && mx > 180 && b > r * 1.22) continue;           /* the blade stays cyan */
    if (kind === 'inkFace') { const px = (i / 4) % c.width / c.width, py = Math.floor(i / 4 / c.width) / c.height; if (py > .37 && py < .46 && ((px > .32 && px < .395) || (px > .5 && px < .585)) && sat > .22 && b > r * 1.2) { d[i] = r * .7; d[i + 1] = Math.min(255, g * 1.35); d[i + 2] = Math.min(255, b * 1.4); continue; } }
    if (kind === 'inkFoe' && sat > .62 && mx > 165 && r > g * 1.9 && r > b * 1.5) continue; /* its eyes and glow stay red */
    if (kind === 'inkBg') { l = Math.pow(l, .62); l = clamp((l - .16) * 1.3, 0, 1); l = .1 + l * .82; } else { l = clamp((l - .08) * 1.35, 0, 1); l = l * .7 + (Math.round(l * 5) / 5) * .3; }
    d[i] = l * 252; d[i + 1] = l * 249; d[i + 2] = l * 242; }
  x.putImageData(im, 0, 0); return c;
}

/* brush stroke outline along points: thin entry, fat belly, dry split tail */
function brush(pts, w, seed) {
  const n = pts.length, up = [], dn = []; if (n < 2) return null; const nz = i => Math.sin(i * 12.9898 + seed * 78.233) * .5;
  for (let i = 0; i < n; i++) { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L, t = i / (n - 1), pr = Math.pow(Math.sin(Math.PI * Math.pow(t, .62)), .75) * (1 + nz(i) * .2), h = w * .5 * pr; up.push([pts[i][0] + nx * h, pts[i][1] + ny * h]); dn.push([pts[i][0] - nx * h * (.72 + nz(i + 40) * .3), pts[i][1] - ny * h * (.72 + nz(i + 40) * .3)]); }
  const p = new Path2D(); p.moveTo(up[0][0], up[0][1]); for (let i = 1; i < n; i++) p.lineTo(up[i][0], up[i][1]); for (let i = n - 1; i >= 0; i--) p.lineTo(dn[i][0], dn[i][1]); p.closePath(); return p;
}
const linePts = (x0, y0, x1, y1, bend, n) => { const o = [], mx = (x0 + x1) / 2 - (y1 - y0) * (bend || 0), my = (y0 + y1) / 2 + (x1 - x0) * (bend || 0); n = n || 22; for (let i = 0; i <= n; i++) { const t = i / n, u = 1 - t; o.push([u * u * x0 + 2 * u * t * mx + t * t * x1, u * u * y0 + 2 * u * t * my + t * t * y1]); } return o; };
const segDist = (px, py, ax, ay, bx, by) => { const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy, t = L ? clamp(((px - ax) * dx + (py - ay) * dy) / L, 0, 1) : 0; return Math.hypot(px - ax - dx * t, py - ay - dy * t); };

window.XDuel = function (host, opt, done) {
  const foe = opt.foe, art = opt.art, F = opt.force || {}, seen = opt.seen || {}, calm = !!opt.calm, style = foe.style || 'volley';
  const cv = document.createElement('canvas'); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none;cursor:crosshair'; host.appendChild(cv);
  const c = cv.getContext('2d'), S = Sound(opt);
  let W = 0, H = 0, u = 1, tall = false, L = {}, raf = 0, last = 0, dead = false;

  /* sprites */
  const HS = {}, FS = {}; const hs = (k, v) => { const id = k + v; return HS[id] || (HS[id] = bake(art.hero[k], v, 640)); }, fs = (k, v) => { k = art.foe[k] ? k : 'base'; const id = k + v; return FS[id] || (FS[id] = bake(art.foe[k], v, 640)); };
  const BG = {}; const bg = v => { const k = (tall ? 't' : 'w') + v; return BG[k] || (BG[k] = bake(tall ? art.bgTall : art.bg, v, 1200)); };
  
  for (const k in art.hero) { hs(k, 'col'); hs(k, 'echo'); } ['guard', 'iaiCrouch', 'postCrouch', 'dash', 'flip', 'parryUp'].forEach(k => { hs(k, 'inkHero'); hs(k, 'black'); }); for (const k in art.foe) { fs(k, 'col'); fs(k, 'inkFoe'); } fs('base', 'black'); fs('base', 'pale'); ['dash', 'flip'].forEach(k => hs(k, 'pale'));
  const grain = document.createElement('canvas'); grain.width = grain.height = 160; { const g = grain.getContext('2d'), im = g.createImageData(160, 160); for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 34; } g.putImageData(im, 0, 0); }

  /* Skip: shown while an animation plays out (cutaway, finisher and joke, defeat). Sits in the bottom letterbox, never over the picture. */
  const sk = document.createElement('button'); sk.type = 'button'; sk.className = 'xskip'; sk.tabIndex = -1; sk.hidden = true; { const b = document.createElement('b'); b.textContent = tx('ข้าม') + ' »'; sk.appendChild(b); if (opt.keys) { const k = document.createElement('kbd'); k.textContent = 'Enter'; sk.appendChild(k); } } host.appendChild(sk);
  const canSkip = () => !ended && (ph === 'mid' || ph === 'fin' || ph === 'lose');
  function skip() { if (dead || !canSkip()) return; if (ph === 'mid') { S.click(); endMid(); } else { S.hush(); finish(ph === 'fin'); } }
  sk.addEventListener('pointerdown', e => e.stopPropagation()); sk.addEventListener('click', e => { e.stopPropagation(); S.wake(); skip(); });

  function size() {
    const r = host.getBoundingClientRect(); W = Math.max(280, r.width); H = Math.max(240, r.height); tall = H > W * 1.05;
    const dpr = Math.min(opt.dpr || 2, window.devicePixelRatio || 1, Math.sqrt(2.8e6 / (W * H))); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); size.dpr = dpr; u = tall ? W / 390 : Math.min(W / 960, H / 540);
    L = tall ? { top: H * .1, bot: H * .9, hx: .25 * W, hy: .835 * H, hh: Math.min(.26 * H, W * .6), fx: .62 * W, fy: .465 * H, fh: Math.min(.27 * H, W * .56), gx: .64 * W, gy: .605 * H, gl: .21 * W, pfx: .35 * W, phx: .7 * W, phy: .8 * H, lane: .118 * H }
      : { top: H * .11, bot: H * .9, hx: .22 * W, hy: .845 * H, hh: .53 * H, fx: .78 * W, fy: .845 * H, fh: .52 * H, gx: .5 * W, gy: .5 * H, gl: Math.min(.13 * W, .22 * H), pfx: .3 * W, phx: .74 * W, phy: .86 * H, lane: .15 * H };
  }
  const px = n => Math.max(12, n * u), font = (n, w, num) => `${w || 600} ${px(n)}px ${num ? "'Chakra Petch'," : ''}Kanit,sans-serif`;

  /* state */
  let ph = 'intro', t = 0, clock = 0, stop = 0, bw = 1, wipe = null, trauma = 0, zoom = 1, zx = .5, zy = .5, flash = 0, impact = 0, redT = 0;
  let life = 3, beat = -1, scars = [], pips = [], pf = 0, od = false, heroP = 'guard', heroT = 0, heroK = 0, foeP = 'angry', foeT = 0, foeK = 0, q = null, chain = null, midDone = false, mid = null, so = null, fin = null, res = null, lose = null, over = false, ended = false;
  let trail = [], drag = false, lull = null, used = [], drumT = 0, drumN = 0, say = null, hBub = null, fBub = null, later = [], hint = '', echoes = [];
  let sparks = [], shards = [], cuts = [], slashes = [], chat = [], pops = [], props = [], beams = [], motes = [];
  const N = 5, planet = opt.planet || 'ignis', foeName = foe.name || '';
  for (let i = 0; i < (calm ? 16 : 34); i++) motes.push({ x: Math.random(), y: Math.random(), s: R(.5, 1.6), p: R(0, TAU) });
  const after = (s, f) => later.push({ t: s, f });
  const setBw = (v, ang) => { if (bw === v) return; wipe = { from: bw, t: 0, ang: ang == null ? -.35 : ang }; bw = v; };
  const shout = (s, col, big) => say = { s, col, t: 0, d: .75, big };
  const heroSay = s => hBub = { s, t: 0, d: 1.05 }, foeSay = s => fBub = { s, t: 0, d: 1.1 };
  const chatter = (k, n) => { for (let i = 0; i < (n || 1); i++) { const s = bag('chat-' + k, T.chat[k]); if (chat.some(m => m.s === s)) continue; c.font = font(17, 700); const w = c.measureText(s).width + 26 * u; let x = 1e9, lane = 0; for (const l of tall ? [0] : [0, 1]) { const e = Math.max(W + 8, ...chat.filter(m => m.lane === l).map(m => m.x + m.w)); if (e < x) { x = e; lane = l; } } if (x < W * 1.5) chat.push({ s, x, w, lane, v: (lane ? .25 : .29) * (tall ? 1.5 : 1), hot: k === 'pf' || k === 'win' }); } };
  const spark = (x, y, a, n, gold, sp) => { for (let i = 0; i < n && sparks.length < 60; i++) { const b = a + R(-1.1, 1.1), v = R(120, 560) * u * (sp || 1); sparks.push({ x, y, vx: Math.cos(b) * v, vy: Math.sin(b) * v, l: R(.5, 1), gold: gold || i % 3 === 0 }); } };
  const shake = v => trauma = Math.min(1, trauma + (calm ? v * .35 : v));

  /* foe swing order: the first is always the plain cut, then its own habit and one surprise; the two OVERDRIVE cuts chain into one V */
  const own = style, others = ['feint', 'volley', 'lock'].filter(k => k !== own);
  const deck = F.kata ? [F.kata, F.kata, F.kata, 'line', 'line'] : opt.first ? ['line', own, 'line', 'line', 'line'] : pick([[own, 'line', pick(others)], ['line', own, pick(others)], [pick(others), own, 'line']]).concat(['line', 'line']);
  const DIRS = [-45, 45, 0, 90, -90, 135, -135, 180].map(d => d * Math.PI / 180);
  const introLine = `${FEAT[style]} · ${bag('alias', T.alias)}`;

  function go(p) { ph = p; t = 0; }
  function startStand() { go('stand'); heroP = 'iaiCrouch'; foeP = 'base'; so = { hold: false, h: 0, cc: bag('cc', T.cc), fakes: [], fi: 0, at: R(.8, 1.3), hot: -1 }; const n = opt.first ? 1 : Math.random() < .3 ? 0 : Math.random() < .75 ? 1 : 2; for (let i = 0; i < n; i++) so.fakes.push(F.fake || bag('fake', ['sneeze', 'duck', 'phone', 'cramp'])); S.wind(.55); chatter('start', 1); }
  function endStand(kind) { /* 'pf' | 'ok' | 'early' | 'late' | 'idle' */
    S.wind(.12); const x = L.gx, y = L.gy; setBw(0, -.2); foeK = 30; props = props.filter(p => p.k !== 'duckwalk');
    if (kind === 'pf' || kind === 'ok') { const n = kind === 'pf' ? 2 : 1; heroP = 'parryDown'; heroT = .45; heroK = 40; S.boom(); S.parry(0, true, style); stop = .11; shake(.7); bigCut(L.fx, L.fy - L.fh * .5, -.5, L.fh * 1.5, true); for (let i = 0; i < n; i++) addScar(-.5 + i * 1.1, true); pips.push('g'); pf++; spark(L.fx, L.fy - L.fh * .5, -.5, 20, true); shout(kind === 'pf' ? tx('ดาบแรก! ×2 รอย') : tx('ดาบแรก!'), '#ffd466', 1); foeSay(tx('ยังไม่ทันนับสามเลย!')); chatter('pf', 2); if (kind === 'pf') { beat = 0; pips.push('g'); pf++; } }
    else { pips.push('x'); foeP = 'lunge'; foeT = .4; S.snap(); shout({ early: tx('ใจร้อน!'), late: tx('ช้าไปนิด!'), idle: tx('ดวลเลยละกัน!') }[kind], '#dfe9f2'); foeSay(kind === 'early' ? tx('ข้ายังไม่ได้ขยับ!') : kind === 'late' ? tx('ยืนเท่เกินไปไหม!?') : tx('กดค้างสิ! กดค้าง!')); chatter('miss', 1); }
    go('gap'); after(kind === 'pf' || kind === 'ok' ? .75 : .85, next);
  }
  function addScar(ang, gold, pts) { let p; if (pts && pts.length > 3) { let cx = 0, cy = 0; pts.forEach(q => { cx += q[0]; cy += q[1]; }); cx /= pts.length; cy /= pts.length; let m = 1; pts.forEach(q => m = Math.max(m, Math.hypot(q[0] - cx, q[1] - cy))); p = pts.map(q => [(q[0] - cx) / m * .36, (q[1] - cy) / m * .36]); } else p = linePts(-Math.cos(ang) * .36, -Math.sin(ang) * .36, Math.cos(ang) * .36, Math.sin(ang) * .36, .1, 14); scars.push({ p, ox: (scars.length % 3 - 1) * .15 + R(-.04, .04), oy: (scars.length % 2 ? .13 : -.1) + R(-.04, .04), gold, a: ang, b: 1, seed: Math.random() * 9 }); }
  function bigCut(x, y, a, len, gold, late) { slashes.push({ x, y, a, len, gold, l: 1, seed: Math.random() * 9, late: late || 0, bend: R(-.16, .16) }); }

  function next() {
    if (over) return; beat++; lull = lull || { a: 9, until: 0 };
    if (beat === 3 && !midDone) { midDone = true; startMid(); return; }
    if (beat >= N) { startFinWait(); return; }
    if (beat >= 3 && !od) { od = true; S.od(); shout('OVERDRIVE!', '#e6b8ff', 1); chatter('od', 2); go('gap'); after(.7, () => spawn('line')); return; }
    spawn(deck[beat]);
  }
  function spawn(k) {
    go('play'); const first = !seen[k]; let len = Math.max(660, (opt.fast ? 1250 : 1420) - beat * 95 - (od ? 190 : 0)) / 1000 * (opt.first ? 1.25 : 1);
    if (k === 'feint') len += .65; if (k === 'volley') len += .55; if (k === 'lock') len = 2.5; if (first) len *= k === 'lock' ? 1.2 : 1.45; seen[k] = 1; if (opt.onSeen) opt.onSeen(k);
    q = { k, len, first, f: 0, seed: Math.random() * 9, hits: [0, 0, 0], strokes: 0 };
    const D = () => { let a; do a = pick(DIRS); while (q0.a != null && angDiff(a, q0.a) < .2); q0.a = a; return a; };
    if (k === 'line') { q.a = chain != null ? chain : D(); chain = null; if (od && beat === 3) { chain = q.a + Math.PI + pick([-1, 1]) * Math.PI / 4; } }
    if (k === 'feint') { q.fake = D(); q.a = q.fake + Math.PI + pick([-.5, 0, .5]) * Math.PI; q.snap = R(.4, .55); }
    if (k === 'volley') { const a = D(), b = pick([-1, 1]) * .32; q.a = a; const g = L.gl * 1.15; q.pts = linePts(L.gx - Math.cos(a) * g, L.gy - Math.sin(a) * g, L.gx + Math.cos(a) * g, L.gy + Math.sin(a) * g, b, 24); q.tg = [q.pts[3], q.pts[12], q.pts[21]]; }
    if (k === 'lock') { q.p = .36; q.rev = 0; heroP = pick(['phone', 'onigiri', 'nolook']); heroT = 9; heroSay(bag('h-' + heroP, T.hero[heroP])); foeP = 'lunge'; foeT = 9; chatter('lock', 1); S.parry(beat, false, style); shake(.4); } else { foeP = 'lunge'; foeT = .3; S.fire(); }
    hint = KATA[k];
    if (first) shout(KATA[k], '#ffffff');
  }
  const q0 = {};
  const gate = a => [L.gx - Math.cos(a) * L.gl, L.gy - Math.sin(a) * L.gl, L.gx + Math.cos(a) * L.gl, L.gy + Math.sin(a) * L.gl];

  function win1(perfect, ang, pts) {
    const k = q.k; ph = 'gap'; hint = ''; if (perfect) pf++; pips.push(perfect ? 'g' : 'c'); const x = L.gx, y = L.gy;
    stop = calm ? .03 : perfect ? .085 : .05; shake(perfect ? .6 : .38); zoom = perfect ? 1.08 : 1.04; zx = .5; zy = .5; flash = calm ? 0 : perfect ? .3 : .12;
    if (k !== 'lock') { const silly = beat > 0 && (od || Math.random() < .72); heroP = silly ? bag('pose', ['phone', 'onigiri', 'nolook', 'flip']) : Math.sin(ang) > .3 ? 'parryDown' : 'parryUp'; }
    heroT = heroP === 'flip' ? .62 : .7; heroK = 18; heroK0 = heroT; if (T.hero[heroP]) { used.push(heroP); if (k !== 'lock') heroSay(bag('h-' + heroP, T.hero[heroP])); chatter(heroP, 1); if (heroP === 'phone') S.ping(); if (heroP === 'onigiri') S.bite(); }
    foeP = 'angry'; foeT = 0; foeK = perfect ? 34 : 22; if (Math.random() < .4) foeSay(bag('foeHit', T.foeHit));
    bigCut(x, y, ang, L.gl * (tall ? 3.3 : 3.6), perfect); if (perfect) after(.11, () => { bigCut(x + 14 * u, y - 10 * u, ang + .16, L.gl * 3, false, 1); });
    (k === 'volley' ? q.tg : [[x, y]]).forEach(p => { for (const s of [-1, 1]) cuts.push({ x: p[0], y: p[1], a: ang, s, vx: Math.cos(ang + s * 1.57) * 230 * u + Math.cos(ang) * 90 * u, vy: Math.sin(ang + s * 1.57) * 230 * u, r: 0, l: 1 }); });
    spark(x, y, ang, perfect ? 24 : 14, perfect); beams.push({ x, y, l: 1, gold: perfect, b: R(-.16, .16) }); addScar(ang, perfect, pts); S.parry(pips.length, perfect, style);
    shout(k === 'lock' ? tx('ดันกลับ!') : perfect ? tx('เป๊ะ! ผ่ากระสุน!') : tx('ปัดกระสุน!'), perfect ? '#ffd466' : '#8ff4ff'); chatter(perfect ? 'pf' : 'good', perfect ? 2 : 1);
    if (perfect && Math.random() < .5) pops.push({ s: tx('ดาเมจ 0 · เจ็บใจ 9,999'), x: L.fx, y: L.fy - L.fh - 4 * u, l: 1.2 });
    q = null; after(od ? (chain != null ? .2 : .42) : .5, next);
  }
  let heroK0 = .7;
  function miss(why) {
    ph = 'gap'; hint = ''; life--; pips.push('x'); q = null; chain = null; stop = .08; shake(.8); redT = 1; heroP = 'guard'; heroT = 0; heroK = -46; foeP = 'angry'; S.miss(); if (why === 'fooled') S.fooled();
    shout({ dir: tx('ผิดทาง!'), late: tx('ช้าไป!'), fooled: tx('โดนหลอก!'), lock: tx('โดนดันกลับ!') }[why], '#ff6b80'); foeSay(bag('foeMiss', T.foeMiss)); chatter(why === 'fooled' ? 'fooled' : 'miss', 1);
    after(.7, life <= 0 ? startLose : next);
  }

  /* one meme cutaway per duel, just before OVERDRIVE. Tap to skip. */
  function startMid() { mid = { k: F.mid || bag('mid', ['zoom', 'load', 'think']), n: -1 }; go('mid'); hBub = fBub = say = null; pops = []; foeP = 'angry'; if (mid.k === 'think') { mid.s = bag('think', T.think); mid.h = bag('think37', T.think37); setBw(1); S.wind(.4); } if (mid.k === 'load') { S.scratch(); setBw(1); S.syn(392, .16, 'square', .05); S.syn(311, .3, 'square', .05, 0, .17); after(1.62, () => { if (ph === 'mid') S.syn(1700, .03, 'square', .07, 900); }); after(1.9, () => { if (ph === 'mid') S.squeak(); }); } }
  function endMid() { setBw(0); zoom = 1; zx = zy = .5; S.wind(.1); mid = null; beat = 2; go('gap'); after(.12, next); }

  function startFinWait() { go('fwait'); heroP = 'iaiCrouch'; heroT = 9; hint = tx('เลือกท่าปิดฉาก: ลาก → ↓ หรือ ←'); S.syn(420, .2, 'sine', .05, 1900, 0, .5); }
  function startFin(k) { fin = { k: F.fin || k, i: 0 }; go('fin'); hint = ''; heroT = 99; S.wind(0); }
  function startLose() { over = true; lose = { }; go('lose'); hint = ''; setBw(1); S.sad(); chatter('lose', 2); }
  let told = false; function tell(w) { if (told) return; told = true; if (opt.decided) opt.decided(w); }
  function finish(w) { if (ended) return; ended = true; if (opt.decided) { tell(w); sk.hidden = true; S.hush(); } else destroy(); done(w, { perfect: pf, total: pips.length, tech: res && res.tech }); }

  /* ---------- input ---------- */
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  function down(x, y) { S.wake(); drag = true; trail = [{ x, y, t: performance.now() }]; lull = null; if (q) q.strokes++; if (ph === 'intro' && t > .3) { startStand(); so.hold = true; } else if (ph === 'stand') so.hold = true; else if (ph === 'mid' && t > .35) endMid(); else if (ph === 'fin' && fin.gagOn && t > fin.gagAt + .6) finish(true); else if (ph === 'lose' && t > .9) finish(false); }
  function move(x, y) {
    if (!drag) return; const now = performance.now(), l = trail[trail.length - 1]; trail.push({ x, y, t: now }); if (trail.length > 40) trail.shift();
    if (ph === 'play' && q && q.k === 'lock') { const d = Math.hypot(x - l.x, y - l.y), s = Math.sign(x - l.x); q.p += Math.min(d, L.gl * .8) / (L.gl * 9); if (s && s !== q.sg) { q.sg = s; if (++q.rev % 2) { S.snap(); spark(L.gx, L.gy, s > 0 ? 0 : 3.14, 5, true, .7); shake(.1); } } return; }
    if (ph === 'play' && q && q.k === 'volley') { q.tg.forEach((p, i) => { if (!q.hits[i] && q.f > .08 && segDist(p[0], p[1], l.x, l.y, x, y) < L.gl * (tall ? .42 : .3)) { q.hits[i] = q.strokes || 1; S.snap(); S.pluck(330 + i * 110, .35); spark(p[0], p[1], Math.atan2(y - l.y, x - l.x), 7, true, .6); } }); if (q.hits.every(Boolean)) win1(q.hits.every(h => h === q.hits[0]), Math.atan2(y - trail[0].y, x - trail[0].x), trail.map(p => [p.x, p.y])); return; }
    let i = trail.length - 1; while (i > 0 && now - trail[i - 1].t < 190) i--; const a = trail[i], dx = x - a.x, dy = y - a.y, len = Math.hypot(dx, dy), dt = Math.max(8, now - a.t), v = len / dt, thr = W * (tall ? .0007 : .00036), ang = Math.atan2(dy, dx);
    if (lull) { if (v < thr * .7 || angDiff(ang, lull.a) > 1.1) { lull = null; trail = [{ x, y, t: now }]; } return; }
    if (len < L.gl * .85 || v < thr) return; stroke(ang, a.x, a.y, x, y, trail.slice(i).map(p => [p.x, p.y]));
  }
  function up() { drag = false; lull = null; if (ph === 'stand' && so.hold) { so.hold = false; if (so.hot >= 0) endStand(t - so.hot < .3 ? 'pf' : 'ok'); else if (so.h > .25) endStand('early'); else so.h = 0; } }
  function stroke(ang, ax, ay, bx, by, pts) {
    if (ph === 'fwait' && t > .15) { const k = Math.cos(ang) > .7 ? 'right' : Math.cos(ang) < -.7 ? 'left' : Math.sin(ang) > .7 ? 'down' : null; if (k) { lull = { a: ang }; S.swing(); startFin(k); } return; }
    if (ph !== 'play' || !q || q.f < .1) return; if (pts && segDist(L.gx, L.gy, ax, ay, bx, by) > L.gl * 1.25) return;
    lull = { a: ang }; S.swing();
    if (q.k === 'feint' && q.f < q.snap) return miss('fooled');
    if (q.k === 'line' || q.k === 'feint') { const lf = q.k === 'feint' ? (q.f - q.snap) / (1 - q.snap) : q.f; if (angDiff(ang, q.a) < .72) win1(lf > .62, ang, pts); else miss('dir'); }
  }
  /* keyboard fallback: arrows / WASD swing in that direction, SPACE = hold and release */
  const KD = { ArrowRight: 0, KeyD: 0, ArrowDown: Math.PI / 2, KeyS: Math.PI / 2, ArrowLeft: Math.PI, KeyA: Math.PI, ArrowUp: -Math.PI / 2, KeyW: -Math.PI / 2 };
  const kd = e => { if (['Enter', 'NumpadEnter', 'Escape'].includes(e.code)) { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) skip(); return; } if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) down(L.gx, L.gy); return; } if (!(e.code in KD)) return; e.preventDefault(); e.stopImmediatePropagation(); if (e.repeat) return; S.wake(); const a = KD[e.code]; if (ph === 'play' && q && q.k === 'lock') { const s = Math.cos(a) > .5 ? 1 : Math.cos(a) < -.5 ? -1 : 0; if (s && s !== q.sg) { q.sg = s; q.p += .12; S.snap(); spark(L.gx, L.gy, 0, 5, true, .7); } return; } if (ph === 'play' && q && q.k === 'volley') { if (q.f > .1) angDiff(a, q.a) < .85 || angDiff(a, q.a) > TAU / 2 - .85 ? win1(q.f > .62, q.a) : miss('dir'); return; } /* 45 degree cuts accept either neighbour arrow */ if (q && ph === 'play' && !(q.k === 'feint' && q.f < q.snap) && angDiff(a, q.a) < .85) return stroke(q.a); stroke(a); };
  const ku = e => { if (e.code === 'Space') { e.preventDefault(); e.stopImmediatePropagation(); up(); } };
  const pd = e => { if (e.button) return; e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {} down(...pos(e)); }, pm = e => { (e.getCoalescedEvents ? e.getCoalescedEvents() : [e]).forEach(k => move(...pos(k))); }, pu = () => up();
  cv.addEventListener('pointerdown', pd); cv.addEventListener('pointermove', pm); cv.addEventListener('pointerup', pu); cv.addEventListener('pointercancel', pu); addEventListener('keydown', kd, true); addEventListener('keyup', ku, true); addEventListener('resize', size);
  function destroy() { dead = true; cancelAnimationFrame(raf); S.stop(); removeEventListener('keydown', kd, true); removeEventListener('keyup', ku, true); removeEventListener('resize', size); cv.remove(); sk.remove(); }

  /* ---------- update ---------- */
  function update(dt) {
    clock += dt; if (stop > 0) { stop -= dt; return; }
    t += dt; const slow = ph === 'fin' && t > 1.12 && t < 1.5 ? .2 : 1;
    trauma = Math.max(0, trauma - dt * 2.4); flash = Math.max(0, flash - dt * 2.8); impact = Math.max(0, impact - dt); redT = Math.max(0, redT - dt * 2); if (ph !== 'mid') zoom += ((od && ph === 'play' ? 1.03 : 1) - zoom) * Math.min(1, dt * 9);
    if (wipe) { wipe.t += dt / .24; if (wipe.t >= 1) wipe = null; } heroK *= Math.pow(.01, dt); foeK *= Math.pow(.03, dt);
    if (heroT > 0 && (heroT -= dt) <= 0) heroP = 'guard'; if (foeT > 0 && (foeT -= dt) <= 0) foeP = 'angry';
    for (const b of [say, hBub, fBub]) if (b) b.t += dt; if (say && say.t > say.d) say = null; if (hBub && hBub.t > hBub.d) hBub = null; if (fBub && fBub.t > fBub.d) fBub = null;
    const run = later; later = []; run.forEach(l => { l.t -= dt; if (l.t > 0) later.push(l); else if (!dead) l.f(); });
    if (ph === 'play' || ph === 'gap') { if (beat >= 0) { drumT -= dt; if (drumT <= 0) { drumT += od ? .23 : .4; S.drum(od, drumN++); } } }
    if (ph === 'intro' && t > (opt.first ? 1.4 : .85)) startStand();
    if (ph === 'stand') { if (!so.hold) { if (t > 6) endStand('idle'); } else { so.h += dt; if (so.hot < 0) { if (so.h > so.at) { const k = so.fakes[so.fi++]; if (k) { so.at += R(.8, 1.2); fake(k); } else { so.hot = t; foeP = 'lunge'; foeT = 9; S.snap(); S.syn(880, .14, 'square', .06, 1320); foeK = -26; } } } else if (t - so.hot > (opt.first ? .95 : .72)) { so.hold = false; endStand('late'); } } }
    if (ph === 'play' && q) { q.f += dt / q.len; if (q.k === 'feint' && !q.sn && q.f >= q.snap) { q.sn = 1; S.snap(); foeP = 'lunge'; foeT = .3; }
      if (q.k === 'lock') { q.p -= dt * .16; if (Math.random() < dt * 14) spark(L.gx, L.gy, R(0, 6), 2, true, .5); if (q.p >= 1) win1(q.f < .6, -.2); else if (q.f >= 1 || q.p <= 0) q.p > .7 ? win1(false, -.2) : miss('lock'); }
      else if (q.f >= 1.04) { if (q.k === 'volley' && q.hits.filter(Boolean).length === 2) win1(false, q.a); else miss('late'); } }
    if (ph === 'mid') { if (mid.k === 'zoom') { const n = Math.min(2, Math.floor(t / .3)); if (n !== mid.n) { mid.n = n; S.dun(n); shake(.35); setBwNow(n % 2); } zoom = [1.35, 1.9, 2.7][n]; } if (t > { zoom: 1.75, load: 2.7, think: 3.1 }[mid.k]) endMid(); }
    if (ph === 'fwait' && t > (opt.first ? 3 : 2.1)) { life--; S.miss(); redT = 1; shake(.6); heroK = -40; shout(tx('ช้าไป!'), '#ff6b80'); if (life <= 0) startLose(); else t = 0; }
    if (ph === 'fin') updFin(dt);
    if (ph === 'lose') { if (t > .5) tell(false); if (t > 2.6) finish(false); }
    sparks = sparks.filter(s => { s.x += s.vx * dt * slow; s.y += s.vy * dt * slow; s.vx *= .93; s.vy = s.vy * .93 + 9 * u; return (s.l -= dt * 2.3 * slow) > 0; });
    shards = shards.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * u * dt; s.r += s.w * dt; return (s.l -= dt * 1.2) > 0; });
    cuts = cuts.filter(s => { s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 420 * u * dt; s.r += s.s * 8 * dt; return (s.l -= dt * 1.9) > 0; });
    slashes = slashes.filter(s => (s.l -= dt * (s.wide ? 1.7 : 2.7) * slow) > 0); beams = beams.filter(s => (s.l -= dt * 4) > 0); scars.forEach(s => s.b = Math.max(0, s.b - dt * 4)); pops = pops.filter(p => { p.y -= 6 * u * dt; return (p.l -= dt) > 0; });
    chat = chat.filter(m => (m.x -= m.v * W * dt) > -W * .6); const now = performance.now(); if (!drag) trail = trail.filter(p => now - p.t < 200);
    motes.forEach(m => { const s = slow * (od ? 2.2 : 1) * (ph === 'stand' ? .7 : 1); if (planet === 'voltis') { m.y += dt * 2.1 * m.s * s; m.x -= dt * .25 * s; } else if (planet === 'ignis') { m.y -= dt * .09 * m.s * s; m.x -= dt * .07 * s; } else { m.x -= dt * .2 * m.s * s; m.y += dt * (.05 + .05 * Math.sin(clock * 2 + m.p)) * s; } if (m.x < -.03) m.x = 1.03; if (m.y > 1.03) { m.y = -.03; m.x = R(0, 1.2); } if (m.y < -.03) m.y = 1.03; });
    props = props.filter(p => { p.t = (p.t || 0) + dt; p.x += p.vx * dt; p.y += p.vy * dt; p.r = (p.r || 0) + (p.w || 0) * dt; if (p.g) { p.vy += p.g * u * dt; if (p.y > p.floor) { p.y = p.floor; p.vy *= -.45; p.vx *= .7; p.w *= .4; if (p.k === 'duck' && Math.abs(p.vy) > 40 * u) S.squeak(); } } if (p.k === 'duckwalk' && Math.floor(p.t / .5) !== p.n) { p.n = Math.floor(p.t / .5); S.squeak(); } return p.x > -80 && p.x < W + 80; });
  }
  const setBwNow = v => { bw = v; wipe = null; };
  function fake(k) { const fx = L.fx, fy = L.fy - L.fh; if (k === 'sneeze') { foeK = -14; shake(.15); S.nz(.16, .25, 0, 900); foeSay(tx('ฮัดเช้ย!')); } if (k === 'cramp') { foeK = 12; S.syn(300, .2, 'triangle', .08, 500); foeSay(tx('แป๊บ ตะคริวกิน')); } if (k === 'phone') { S.ping(); heroSay(tx('ติ๊ง! (ขอโทษครับ ลืมปิดเสียง)')); } if (k === 'duck') { props.push({ k: 'duckwalk', x: tall ? W * .98 : W * .66, y: tall ? L.gy + 40 * u : L.fy, vx: -W * (tall ? .42 : .2), vy: 0 }); } }
  function gagStart() {
    const k = F.gag || (opt.sk && Math.random() < .45 ? opt.sk : bag('gag', ['noodle', 'duck', 'sleep', 'cut', 'timer', 'freeze', 'review'])), x = L.pfx, y = L.fy - L.fh * .45, fl = L.fy; fin.gag = k; fin.lines = T.gag[k];
if (k === 'noodle') { S.syn(320, .4, 'sine', .07, 900); cue(.56, () => S.steel(1760, .5, .07)); cue(CUT, () => { S.nz(.1, .3, 0, 2600); foeK = -10; }); cue(CUT + .3, () => { S.syn(190, .16, 'triangle', .2, 70); S.syn(1250, .16, 'sine', .06, 900); shake(.3); }); cue(CUT + .56, () => { S.syn(1500, .1, 'sine', .06, 1100); S.nz(.12, .16, 0, 700); }); [.74, .9].forEach(d => cue(CUT + d, () => { S.syn(240, .07, 'square', .07, 120); S.nz(.04, .2, 0, 1800); })); for (let i = 0; i < 5; i++) cue(CUT + 1.02 + i * .13, () => S.syn(420 + i * 90, .07, 'triangle', .12, 300 + i * 80)); cue(CUT + 1.12, () => { S.syn(700, .12, 'sine', .12, 180); foeK = -8; }); cue(CUT + 1.75, () => S.kazoo()); }
    if (k === 'duck') { S.syn(300, .4, 'sine', .07, 760); [.5, .84, 1.08].forEach(d => cue(d, () => S.squeak())); for (let i = 0; i < 7; i++) cue(1.2 + i * .19, () => S.syn(1500 + (i % 2) * 240, .05, 'square', .018, 1900)); cue(2.55, () => S.squeak()); }
    if (k === 'sleep') { for (let i = 0; i < 9; i++) cue(i * .075, () => S.nz(.045, .13, 0, 2400)); cue(.75, () => S.syn(210, .12, 'triangle', .12, 90)); cue(1.72, () => { S.syn(150, .2, 'triangle', .3, 48); S.nz(.06, .25, 0, 500); shake(.4); foeK = -12; }); cue(2, () => S.ding()); }
    if (k === 'cut') { S.scratch(); cue(.52, () => { S.nz(.05, .5, 0, 1300); S.syn(900, .05, 'square', .1, 400); shake(.25); }); cue(1.28, () => { S.syn(260, .14, 'sine', .2, 110); foeK = -14; }); }
    if (k === 'timer') { S.syn(260, .1, 'triangle', .12, 120); for (let i = 0; i < 15; i++) cue(.3 + i * .083, () => S.syn(i % 2 ? 2350 : 1980, .07, 'triangle', .07)); cue(1.75, () => { S.syn(1100, .05, 'triangle', .12, 800); S.nz(.03, .14, 0, 2000); }); cue(1.9, () => S.ding()); }
    if (k === 'freeze') { S.scratch(); setBwNow(1); cue(.18, () => S.nz(.5, .05, 0, 3200)); cue(.72, () => S.nz(.24, .06, 0, 3200)); cue(.7, () => S.syn(520, .1, 'square', .05, 780)); cue(2.3, () => { S.scratch(); setBw(0); }); }
    if (k === 'review') { S.syn(260, .3, 'sine', .07, 620); for (let i = 0; i < 5; i++) cue(.4 + i * .09, () => S.syn(780 + i * 130, .09, 'triangle', .1)); for (let i = 0; i < 4; i++) cue(1.05 + i * .1, () => S.syn(900 - i * 170, .09, 'square', .045, 500 - i * 80)); cue(1.75, () => S.ping()); }
  }
  /* ---------- the finisher tears the screen itself ----------
     The black-and-white picture (letterbox included) is a sheet of paper. Every cut splits it along a line;
     the colour world is underneath. All cuts run right through, so neighbours always share the same ragged edge. */
  let tear = null, sheet = null, SMV = null; const SW = () => fin.k === 'right' ? .64 : .5; /* when both have passed each other */
  const HIT = .18, jag = (l, i) => { const h = n => { const v = Math.sin(n * 127.1 + l.seed * 311.7) * 43758.5; return v - Math.floor(v) - .5; }, j = i / 5, f = Math.floor(j), k = j - f; return (h(i) * 7 + lerp(h(f + 900), h(f + 901), k) * 26) * u; };
  function rip(x, y, a, main) {
    if (!tear) tear = { lines: [], P: [{ v: [[0, 0, -1], [W, 0, -1], [W, H, -1], [0, H, -1]], s: [] }], fly: -1, splat: [] };
    const l = { x, y, a, tx: Math.cos(a), ty: Math.sin(a), nx: -Math.sin(a), ny: Math.cos(a), t: 0, main, seed: Math.random() * 9 }, k = tear.lines.push(l) - 1, out = [];
    tear.P.forEach(p => { const d = p.v.map(q => (q[0] - x) * l.nx + (q[1] - y) * l.ny); [1, -1].forEach(sg => { const v = []; p.v.forEach((q, i) => { const j = (i + 1) % p.v.length, z = p.v[j], A = d[i] * sg, B = d[j] * sg; if (A >= 0) v.push(q); if ((A >= 0) !== (B >= 0)) { const f = A / (A - B); v.push([lerp(q[0], z[0], f), lerp(q[1], z[1], f), A >= 0 ? k : q[2]]); } }); if (v.length > 2) out.push({ v, s: p.s.concat(sg) }); }); });
    tear.P = out; out.forEach(p => { p.path = edge(p, 0); p.rim = edge(p, 1); let cx = 0, cy = 0; p.v.forEach(q => { cx += q[0]; cy += q[1]; }); p.cx = cx / p.v.length; p.cy = cy / p.v.length; p.w = R(-1, 1); }); return l;
  }
  function edge(p, rim) {
    const o = new Path2D(); let first = true; const go2 = (x, y) => { first ? o.moveTo(x, y) : o.lineTo(x, y); first = false; };
    p.v.forEach((q, i) => { const z = p.v[(i + 1) % p.v.length]; go2(q[0], q[1]); if (q[2] < 0) return; const l = tear.lines[q[2]], sg = p.s[q[2]], st = 7 * u, pa = (q[0] - l.x) * l.tx + (q[1] - l.y) * l.ty, pb = (z[0] - l.x) * l.tx + (z[1] - l.y) * l.ty, dir = pb > pa ? 1 : -1;
      for (let n = dir > 0 ? Math.ceil(pa / st) : Math.floor(pa / st); (pb - n * st) * dir > 0; n += dir) { const e = n * st, tp = Math.min(1, Math.min(Math.abs(e - pa), Math.abs(e - pb)) / (26 * u)), j = jag(l, n) * tp - (rim ? sg * (3.5 + 5 * Math.abs(jag(l, n * 3 + 77)) / (13 * u)) * u * tp : 0); go2(l.x + l.tx * e + l.nx * j, l.y + l.ty * e + l.ny * j); } });
    o.closePath(); return o;
  }
  /* how far each cut has opened: a violent pop, then the main one is forced wide for the smirk */
  const gapOf = l => { const e = 1 - Math.pow(1 - clamp(l.t / .13, 0, 1), 3), sn = 1 + Math.exp(-l.t * 9) * Math.sin(l.t * 34) * .5, face = l.main === 2 ? ease(clamp((t - .56) / .12, 0, 1)) * clamp((1.34 - t) / .1, 0, 1) : 0, full = l.main === 2 ? (tall ? (Math.abs(l.nx) > .5 ? .32 * W : .085 * H) : (Math.abs(l.nx) > .5 ? .25 : .215) * H) : 0; return { open: (l.main ? 15 : 7) * u * e * sn * (calm ? .7 : 1) + face * full, slip: (l.main ? 20 : 8) * u * e * sn * (calm ? .4 : 1), face }; };
  function inkSplat(l) { for (let i = 0; i < 34; i++) { const e = R(-.55, .55) * Math.hypot(W, H), sg = i % 2 ? 1 : -1; if (Math.hypot(l.x + l.tx * e - L.phx, l.y + l.ty * e - L.phy + L.hh * .5) < L.hh * .75 + 40 * u) continue; tear.splat.push({ x: l.x + l.tx * e, y: l.y + l.ty * e, a: l.a + sg * R(.12, .75) + (Math.random() < .3 ? Math.PI : 0), len: Math.pow(Math.random(), 2.4) * 120 * u + 12 * u, r: R(2, 9) * u, s: R(0, 9) }); } }

  function updFin(dt) {
    if (fin.pre == null) { fin.pre = 0; fin.n = scars.length; S.draw(); chat = []; } if (fin.pre < (calm ? .16 : .34)) { fin.pre += dt; t = 0; zoom = 1 + .05 * ease(fin.pre / .34); heroP = 'iaiCrouch'; return; }
    const k = fin.k, fy = L.fy - L.fh * .5; heroP = t < HIT ? 'iaiCrouch' : t < SW() ? (k === 'right' ? 'dash' : k === 'down' ? 'flip' : 'iaiCrouch') : 'postCrouch'; if (tear) tear.lines.forEach(l => l.t += dt);
    if (!fin.hit && t >= HIT) { fin.hit = 1; S.slash(k); impact = calm ? 0 : .15; shake(1); setBwNow(1); zoom = 1;
      const D = Math.hypot(W, H) * 1.1; let l;
      if (k === 'right') { l = rip(W * .5, tall ? fy : H * .52, tall ? -.2 : -.13, 2); mega(l, D); }
      if (k === 'down') { l = rip(tall ? W * .47 : W * .42, H * .5, Math.PI / 2 + (tall ? .1 : .16), 2); mega(l, D); }
      if (k === 'left') { const a = -.92, g = tall ? .3 * W : .2 * W, cx = W * (tall ? .5 : .42); l = rip(cx, H * .47, a, 2); mega(l, D); [-1, 1].forEach((m, i) => after(.085 * (i + 1), () => { if (!tear) return; S.slashMore(i === 1); const z = rip(cx - Math.sin(a) * g * m, H * .47 + Math.cos(a) * g * m, a + m * .07, 1); mega(z, D); inkSplat(z); shake(.7); }));
        used.concat(['parryUp', 'flip', 'nolook', 'phone', 'dash', 'onigiri']).slice(0, 6).forEach((p, i) => { const a = -Math.PI * .92 + i * Math.PI * .84 / 5 * 1.18; echoes.push({ p, x: L.pfx + Math.cos(a) * L.fh * (tall ? .62 : .95), y: L.fy + (tall ? .1 : 0) * L.fh - Math.max(0, -Math.sin(a)) * L.fh * .34, t: -.03 * i }); }); }
      inkSplat(l); }
    echoes.forEach(e => e.t += dt);
    if (!fin.op && t >= .56) { fin.op = 1; S.open(); shake(.45); }
    if (!fin.clk && t >= 1.38) { fin.clk = 1; S.sheath(); chat = []; }
    /* each scar the player drew now rips the sheet once more, then the whole sheet bursts */
    const T0 = 1.6, GAP = .085; while (fin.i < scars.length && t >= T0 + fin.i * GAP) { const s = scars[fin.i], i = fin.i++; s.on = 1; S.tear(i, style); shake(.42); const x = L.pfx + s.ox * L.fh, y = fy + s.oy * L.fh; bigCut(x, y, s.a, L.fh * 1.5, true); spark(x, y, s.a, 8, true, 1); if (i < 5) { const g = (i % 2 ? 1 : -1) * (.1 + .07 * i) * Math.min(W, H); rip(lerp(L.pfx, W * .5, .55) - Math.sin(s.a) * g, lerp(fy, H * .5, .5) + Math.cos(s.a) * g, s.a + R(-.12, .12), 0); } }
    if (!fin.bang && t >= T0 + .06 + fin.n * GAP) { fin.bang = 1; fin.gagAt = t + (opt.first ? 1.25 : 1.15); scars = []; setBwNow(0); foeP = 'dazed'; foeT = 0; foeK = -50; if (tear) tear.fly = 0; const perf = pf >= N; S.drop(perf); shake(1); flash = calm ? 0 : .5; for (let i = 0; i < 22; i++) { const a = R(0, TAU), v = R(120, 480) * u; shards.push({ x: L.pfx, y: fy, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 80 * u, r: R(0, 6), w: R(-12, 12), z: R(5, 13) * u, l: 1.2, gold: i % 2 }); } spark(L.pfx, fy, 0, 30, true); shout(perf ? 'PERFECT FINISH!' : 'FINISH!', '#ffd466', 1); chatter('win', 3);
      const pose = used.length ? used[used.length - 1] : 'plain'; res = { tech: `${tx('กระบวนท่าที่')} ${pick([37, 37, 37, 374, 3.7])}`, sub: `${bag('tech-' + pose, T.tech[pose])} ${T.techFin[k]}` }; }
    if (tear && tear.fly >= 0) { tear.fly += dt; if (tear.fly > .85) tear = null; }
    if (fin.bang && !fin.gagOn && t >= fin.gagAt) { fin.gagOn = 1; gagStart(); } if (fin.gagOn && t > fin.gagAt + .12) tell(true); if (fin.gagOn && t > fin.gagAt + (opt.first ? 4.3 : 3.8)) finish(true);
  }
  function mega(l, len) { slashes.push({ x: l.x, y: l.y, a: l.a, len, l: 1, seed: l.seed, mega: 1, bend: 0 }); }

  /* ---------- draw ---------- */
  function spr(im, x, by, h, o) { o = o || {}; const w = h * im.width / im.height; c.save(); c.translate(x, by); if (o.r) { c.translate(0, -h / 2); c.rotate(o.r); c.translate(0, h / 2); } if (o.fx) c.scale(-1, 1); if (o.sq) c.scale(1 + o.sq, 1 - o.sq); if (o.a != null) c.globalAlpha = o.a; c.drawImage(im, -w / 2, -h, w, h); c.restore(); }
  function cover(im, ox) { const k = Math.max(W / im.width, H / im.height) * 1.05, w = im.width * k, h = im.height * k; c.drawImage(im, (W - w) / 2 + ox, (H - h) * (tall ? .5 : .62), w, h); }
  /* drawn heights: the sprites have different crops, these keep the head about the same size */
  const HK = { guard: 1, parryUp: 1.1, parryDown: .97, phone: 1.06, onigiri: 1.04, nolook: 1.04, flip: .92, iaiCrouch: .9, dash: .8, postCrouch: .82 };
  function world(b) {
    const past = (ph === 'fin' && t >= SW()) || (ph === 'fin' && fin.k !== 'right' && t >= .18), fx = past ? L.pfx : L.fx, lock = ph === 'play' && q && q.k === 'lock', hv = b ? 'inkHero' : 'col', fv = b ? 'inkFoe' : 'col';
    cover(bg(b ? 'inkBg' : 'col'), Math.sin(clock * .25) * 6 * u);
    if (!b) { const g = c.createLinearGradient(0, 0, 0, H); g.addColorStop(0, od ? 'rgba(40,8,70,.55)' : 'rgba(6,10,26,.3)'); g.addColorStop(.5, od ? 'rgba(90,20,90,.18)' : 'rgba(255,240,220,.1)'); g.addColorStop(1, od ? 'rgba(20,4,36,.6)' : 'rgba(6,8,20,.4)'); c.fillStyle = g; c.fillRect(-40, -40, W + 80, H + 80); }
    /* pale mist behind both fighters: dark suit and dark foes stay readable on dark planets */
    const mist = (x, y, w, h, a) => { c.save(); c.translate(x, y); c.scale(w, h); const g = c.createRadialGradient(0, 0, 0, 0, 0, 1), k = b ? '244,241,232' : od ? '226,190,255' : '255,238,214'; g.addColorStop(0, `rgba(${k},${a})`); g.addColorStop(.6, `rgba(${k},${a * .45})`); g.addColorStop(1, `rgba(${k},0)`); c.fillStyle = g; c.fillRect(-1, -1, 2, 2); c.restore(); };
    const hx0 = past && ph === 'fin' ? L.phx : L.hx, hy0 = past ? L.phy : L.hy; mist(hx0, hy0 - L.hh * .5, L.hh * .62, L.hh * .66, b ? .75 : .42); mist(fx, L.fy - L.fh * .5, L.fh * .78, L.fh * .66, b ? .75 : .42);
    if (od && ph !== 'fin' || (ph === 'fin' && t > .18 && t < .5)) for (let i = 0; i < 12; i++) { const y = (i * 61 + clock * 130) % H, x = ((i * 197 - clock * 900 * (1 + i % 3 * .3)) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * .3, g = c.createLinearGradient(x, 0, x + W * .3, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, b ? 'rgba(20,18,22,.4)' : i % 3 ? 'rgba(214,160,255,.4)' : 'rgba(255,212,102,.36)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(x, y, W * .3, (i % 3 ? 1.6 : 3) * u); }
    motes.forEach(m => { const x = m.x * W, y = m.y * H, s = m.s * u; c.globalAlpha = .75; if (planet === 'voltis') { const g = c.createLinearGradient(x, y, x + 3 * s, y - 26 * s); g.addColorStop(0, b ? 'rgba(30,30,36,.6)' : 'rgba(210,225,255,.7)'); g.addColorStop(1, 'rgba(210,225,255,0)'); c.strokeStyle = g; c.lineWidth = 1.3 * u; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 3 * s, y - 26 * s); c.stroke(); } else { c.save(); c.translate(x, y); c.rotate(m.p + clock * (planet === 'ignis' ? .6 : 1.7)); c.fillStyle = b ? '#1c191d' : planet === 'ignis' ? (m.s > 1 ? '#ffb05a' : '#ff6a2e') : planet === 'zephyra' ? '#f2fff0' : '#ffe3a0'; c.beginPath(); c.ellipse(0, 0, (planet === 'ignis' ? 2 : 4.6) * s, (planet === 'ignis' ? 1.6 : 1.9) * s, 0, 0, TAU); c.fill(); c.restore(); } }); c.globalAlpha = 1;
    /* shadows */
    const sh = (x, y, w) => { const g = c.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, 'rgba(8,6,14,0)'); g.addColorStop(.5, 'rgba(8,6,14,.62)'); g.addColorStop(1, 'rgba(8,6,14,0)'); c.fillStyle = g; c.beginPath(); c.ellipse(x, y - 2, w, 8 * u, 0, 0, TAU); c.fill(); };
    /* foe */
    let X = fx + foeK * u, Y = L.fy, r = Math.sin(clock * 3.2) * .018, hh = L.fh, st = foeP === 'lunge' && foe.noLunge ? 'angry' : foeP; if (foeP === 'lunge') { X -= 16 * u; hh *= foe.noLunge ? 1.1 : 1.05; } if (lock) { X = tall ? lerp(L.fx, L.gx, .25) : lerp(L.fx, L.gx, .42); X += (q.p - .5) * L.gl * .6 + Math.sin(clock * 60) * 1.6; if (tall) Y += L.fh * .12; }
    if (foeP === 'dazed') r = -.1 + Math.sin(clock * 6) * .05; if (ph === 'stand' && so.hot < 0) r = Math.sin(clock * 1.4) * .008; sh(X, Y, hh * .5); if (ph === 'lose') { hh *= 1.06; r = Math.sin(clock * 9) * .05; }
    spr(fs(st, fv), X, Y, hh, { r, fx: foe.flip });
    if (scars.length) { c.save(); c.translate(X, Y - hh * .5); scars.forEach((s, i) => { const k = hh * (s.on ? 1.15 : 1), P = brush(s.p.map(q => [(q[0] + s.ox) * k, (q[1] + s.oy) * k]), (s.on ? 24 : 8 + s.b * 16) * u, s.seed); if (!P) return; const a = s.p[0], z = s.p[s.p.length - 1], g = c.createLinearGradient(a[0] * k, a[1] * k, z[0] * k, z[1] * k), col = s.gold ? ['#ff9a2a', '#ffe58a', '#fff'] : ['#3a8dff', '#5af0ff', '#fff']; g.addColorStop(0, col[0]); g.addColorStop(.4, col[2]); g.addColorStop(.7, col[1]); g.addColorStop(1, col[0]); c.save(); c.translate(3 * u, 3 * u); c.fillStyle = 'rgba(10,6,16,.6)'; c.fill(P); c.restore(); c.fillStyle = g; c.globalAlpha = od ? .85 + .15 * Math.sin(clock * 40 + i) : 1; c.fill(P); c.globalAlpha = 1; }); c.restore(); }
    /* hero */
    let hx = L.hx + heroK * u, hy = L.hy, h = L.hh * (HK[heroP] || 1), hr = 0, fxf = false, al = 1;
    if (lock) { hx = tall ? lerp(L.hx, L.gx, .32) : lerp(L.hx, L.gx, .5); hx += (q.p - .5) * L.gl * .6; if (tall) hy -= L.hh * .12; }
    if (ph === 'fin' && t >= .18) { if (t < SW()) { const p = clamp((t - .18) / .2, 0, 1); if (fin.k === 'right') { hx = lerp(L.hx, W * 1.15, p); hy = lerp(L.hy, L.fy, tall ? p : 0); } if (fin.k === 'down') { hx = L.pfx; hy = lerp(-L.hh * .1, L.fy - L.fh * .3, ease(p)); } if (fin.k === 'left') { hx = L.phx; hy = L.phy; al = 0; } } else { hx = L.phx + Math.max(0, 1 - (t - SW()) * 4) * 26 * u; hy = L.phy; fxf = true; } }
    if (heroP === 'flip' && ph !== 'fin') { const p = 1 - heroT / heroK0; hy -= Math.sin(clamp(p, 0, 1) * Math.PI) * L.hh * .3; hr = (p - .5) * .6; }
    if (ph === 'lose') { hr = -Math.PI / 2 * ease((t - .15) / .35); hy = L.hy + L.hh * .3 * ease((t - .15) / .35); heroP = 'guard'; }
    if (al && !(heroP === 'flip' && ph !== 'fin')) sh(hx, hy, h * .32);
    /* echo clones: the game's signature look */
    const moving = heroP === 'dash' || heroP === 'flip' || (heroT > heroK0 - .22 && heroT < 5); if (moving && !b && al) for (let k = 3; k >= 1; k--) spr(hs(heroP, 'echo'), hx - k * (heroP === 'dash' ? 46 : 17) * u, hy + (heroP === 'flip' ? k * 9 * u : 0), h, { a: .5 - k * .12, r: hr, fx: fxf });
    if (heroP === 'dash' && b) for (let k = 4; k >= 1; k--) spr(hs(heroP, 'black'), hx - k * 60 * u, hy, h, { a: .45 - k * .08 });
    if (al) spr(hs(heroP, hv), hx, hy + (heroT > 0 || ph === 'fin' ? 0 : Math.sin(clock * 3) * 1.5 * u), h, { r: hr, fx: fxf });
    echoes.forEach(e => { if (e.t < 0 || t > 1.42) return; spr(hs(e.p, 'echo'), e.x, e.y, L.hh * .62 * (HK[e.p] || 1), { a: Math.min(.9, e.t * 9) * (t > 1.2 ? clamp((1.42 - t) / .2, 0, 1) : 1), fx: e.x > L.pfx }); });
  }

  /* the finishing cut: split dry-brush blade, cyan to violet, with two torn echoes behind it */
  function drawMega(s) {
    const a = clamp(s.l, 0, 1), g0 = ease((1 - a) * 9 + .45), hl = s.len / 2; c.save(); c.translate(s.x, s.y); c.rotate(s.a); c.globalAlpha = Math.min(1, a * 1.5); const g = c.createLinearGradient(-hl, 0, hl, 0); [[0, 'rgba(154,92,255,0)'], [.2, '#9a5cff'], [.48, '#38f2ff'], [.62, '#ffffff'], [.8, '#38f2ff'], [1, 'rgba(154,92,255,.1)']].forEach(q => g.addColorStop(q[0], q[1]));
    const w = 120 * u * Math.pow(a, 1.5), end = -hl + s.len * g0, st = (y, k, z, f, al) => { const P = brush(linePts(-hl, y, end, y * .3, 0, 40), Math.max(.5, w * k), s.seed + z); if (P) { c.globalAlpha = al * Math.min(1, a * 1.5); c.fillStyle = f; c.fill(P); } };
    st(20 * u * (1 - a) + 11 * u, 1.1, 1, 'rgba(12,8,20,.9)', .85); st(-34 * u * (1.3 - a), .42, 5, g, .5); st(38 * u * (1.3 - a), .34, 7, g, .5); st(0, .9, 2, g, 1); st(0, .34, 3, '#fff', 1); for (let i = 0; i < 7; i++) st((i - 3) * 19 * u * (1.4 - a), .05 + (i % 3) * .03, 11 + i, i % 2 ? '#fff' : g, .9); c.restore();
  }
  function drawSheet() {
    const T0 = tear, fly = T0.fly; if (!sheet || sheet.width !== cv.width || sheet.height !== cv.height) { sheet = document.createElement('canvas'); sheet.width = cv.width; sheet.height = cv.height; T0.ok = 0; }
    if (!T0.ok && fly < 0) { const d = size.dpr; c.save(); c.setTransform(d, 0, 0, d, 0, 0); world(1); T0.splat.forEach(q => { const e = ease(T0.lines[0].t / .16), P = brush(linePts(q.x, q.y, q.x + Math.cos(q.a) * q.len * e, q.y + Math.sin(q.a) * q.len * e, .06, 10).reverse(), q.r * 1.9, q.s); c.fillStyle = '#131015'; if (P) c.fill(P); c.beginPath(); c.arc(q.x + Math.cos(q.a) * q.len * 1.18 * e, q.y + Math.sin(q.a) * q.len * 1.18 * e, q.r * .42, 0, TAU); c.fill(); }); c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, W, H); hud(); c.restore(); const x = sheet.getContext('2d'); x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0); if (t > .92) T0.ok = 1; }
    c.fillStyle = '#07060d'; c.fillRect(-W, -H, W * 3, H * 3); world(0); const G = T0.lines.map(gapOf), m = T0.lines[0], face = fly < 0 ? G[0].face : 0;
    if (face > .01) { /* what waits behind the torn picture: the smirk, in colour */ const im = art.smirk, vert = Math.abs(m.nx) > .6, gp = G[0].open * 2, k = vert ? Math.max(gp * 2.75, H * (tall ? .9 : 1.62)) / im.width : Math.max(gp * 2.1 / im.height, W * .62 / im.width), iw = im.width * k, ih = im.height * k, x = m.x - iw * (vert ? .45 : .5) - (t - .56) * 26 * u, y = m.y - ih * .535, bg2 = c.createLinearGradient(0, 0, W, H); bg2.addColorStop(0, '#04101c'); bg2.addColorStop(.5, '#0a2836'); bg2.addColorStop(1, '#051420'); c.fillStyle = bg2; c.fillRect(-60, -60, W + 120, H + 120); /* the picture can be smaller than the rip: melt its edges into the dark */ if (!SMV) { SMV = document.createElement('canvas'); SMV.width = 900; SMV.height = Math.round(900 * im.height / im.width); const v = SMV.getContext('2d'), mg = v.createLinearGradient(0, 0, 0, SMV.height); v.drawImage(im, 0, 0, SMV.width, SMV.height); mg.addColorStop(0, 'rgba(0,0,0,0)'); mg.addColorStop(.26, '#000'); mg.addColorStop(.8, '#000'); mg.addColorStop(1, 'rgba(0,0,0,0)'); v.globalCompositeOperation = 'destination-in'; v.fillStyle = mg; v.fillRect(0, 0, SMV.width, SMV.height); const mh = v.createLinearGradient(0, 0, SMV.width, 0); mh.addColorStop(0, 'rgba(0,0,0,0)'); mh.addColorStop(.15, '#000'); mh.addColorStop(.86, '#000'); mh.addColorStop(1, 'rgba(0,0,0,0)'); v.fillStyle = mh; v.fillRect(0, 0, SMV.width, SMV.height); } c.drawImage(SMV, x, y, iw, ih); const gx = lerp(-W * .3, W * 1.3, (t - .78) / .4), g = c.createLinearGradient(gx - 90 * u, 0, gx + 90 * u, 0); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, W, H); }
    /* the cut still burns inside the gap */
    if (fly < 0) T0.lines.forEach((l, i) => { const a = clamp(1 - l.t / (l.main ? .5 : .35), 0, 1) * (1 - face); if (a <= 0) return; const D = Math.hypot(W, H), g = c.createLinearGradient(l.x - l.tx * D / 2, l.y - l.ty * D / 2, l.x + l.tx * D / 2, l.y + l.ty * D / 2); (l.main ? ['#9a5cff', '#38f2ff', '#ffffff', '#ff4fd0'] : ['#ff9a2a', '#ffe58a', '#ffffff', '#ff9a2a']).forEach((q, j) => g.addColorStop(j / 3, q)); c.save(); c.globalAlpha = a; c.strokeStyle = g; c.lineWidth = G[i].open * 2.6 + 12 * u; c.beginPath(); c.moveTo(l.x - l.tx * D, l.y - l.ty * D); c.lineTo(l.x + l.tx * D, l.y + l.ty * D); c.stroke(); c.restore(); });
    const cream = c.createLinearGradient(0, 0, W, H); cream.addColorStop(0, '#fffdf4'); cream.addColorStop(1, '#d9cfbb');
    T0.P.forEach(p => { let x = 0, y = 0, r = 0, z = 1, al = 1; p.s.forEach((sg, i) => { const l = T0.lines[i], g = G[i]; x += sg * (l.nx * g.open + l.tx * g.slip); y += sg * (l.ny * g.open + l.ty * g.slip); r += sg * (l.main ? .006 : .004) * Math.min(1, l.t * 9); });
      if (fly >= 0) { if (calm) al = clamp(1 - fly / .4, 0, 1); else { const f = fly; x += ((p.cx - L.pfx) * 2.6 + p.w * 260 * u) * f * (1 + 2.2 * f); y += ((p.cy - (L.fy - L.fh * .5)) * 2.4 - 420 * u) * f * (1 + 1.5 * f) + 2300 * u * f * f; r += p.w * 5 * f; z = 1 + f * .9; al = clamp((.85 - f) / .2, 0, 1); } } if (al <= 0) return;
      c.save(); c.globalAlpha = al; c.translate(x + p.cx, y + p.cy); c.rotate(r); c.scale(z, z); c.translate(-p.cx, -p.cy); c.save(); c.translate(6 * u, 9 * u); c.fillStyle = 'rgba(6,4,14,.5)'; c.fill(p.rim); c.restore(); c.fillStyle = cream; c.fill(p.rim); c.clip(p.path); c.drawImage(sheet, 0, 0, W, H); c.restore(); });
  }

  function drawSlash(s) { if (s.mega) return drawMega(s); const a = clamp(s.l, 0, 1), grow = ease((1 - a) * 5 + .35), dx = Math.cos(s.a) * s.len / 2, dy = Math.sin(s.a) * s.len / 2, pts = linePts(s.x - dx, s.y - dy, s.x - dx + 2 * dx * grow, s.y - dy + 2 * dy * grow, s.bend, 26), w = (s.wide ? 74 : s.late ? 20 : 40) * u * Math.pow(a, .7), P = brush(pts, w, s.seed), I = brush(pts, w * .36, s.seed + 2); if (!P) return; c.save(); c.globalAlpha = Math.min(1, a * 1.6); c.save(); c.translate(6 * u, 7 * u); c.fillStyle = 'rgba(14,8,22,.75)'; c.fill(P); c.restore(); const g = c.createLinearGradient(pts[0][0], pts[0][1], pts[26][0], pts[26][1]), k = s.late ? ['rgba(130,80,255,0)', '#9a5cff', '#c9a6ff', '#38f2ff'] : s.gold ? ['rgba(255,140,40,0)', '#ff9a2a', '#ffe58a', '#fff4d0'] : ['rgba(60,140,255,0)', '#2f9dff', '#6ff3ff', '#e8feff']; g.addColorStop(0, k[0]); g.addColorStop(.25, k[1]); g.addColorStop(.65, k[2]); g.addColorStop(1, k[3]); c.fillStyle = g; c.fill(P); c.fillStyle = '#fff'; c.fill(I); c.restore(); }
  function bullet(x, y, a, r) { c.save(); c.translate(x, y); c.rotate(a); const l = r * 6, g = c.createLinearGradient(r, 0, -l, 0); g.addColorStop(0, '#fff'); g.addColorStop(.18, '#ff8a4a'); g.addColorStop(.55, 'rgba(255,40,80,.8)'); g.addColorStop(1, 'rgba(255,40,80,0)'); const P = brush(linePts(-l, 0, r * 1.2, 0, 0, 14).reverse(), r * 2.3, 1); c.fillStyle = g; c.fill(P); const k = c.createLinearGradient(-r, -r, r, r); k.addColorStop(0, '#ff3858'); k.addColorStop(.75, '#ff8a6a'); k.addColorStop(1, '#fff'); c.fillStyle = '#1a0610'; c.beginPath(); c.arc(0, 0, r * 1.08, 0, TAU); c.fill(); c.fillStyle = k; c.beginPath(); c.arc(0, 0, r * .86, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(r * .22, -r * .18, r * .34, 0, TAU); c.fill(); c.restore(); }
  function guide(pts, f, hot, dash) { const n = pts.length, a = pts[n - 4], z = pts[n - 1], P = brush(pts, 34 * u, q.seed), an = Math.atan2(z[1] - a[1], z[0] - a[0]); c.save(); if (dash) { c.setLineDash([9 * u, 8 * u]); c.lineWidth = 3 * u; const g = c.createLinearGradient(pts[0][0], pts[0][1], z[0], z[1]); g.addColorStop(0, 'rgba(255,255,255,.5)'); g.addColorStop(1, '#ffb3c0'); c.strokeStyle = 'rgba(12,8,20,.7)'; c.lineWidth = 6 * u; c.stroke(P); c.strokeStyle = g; c.lineWidth = 2.6 * u; c.stroke(P); c.setLineDash([]); } else { c.fillStyle = 'rgba(12,8,20,.62)'; c.save(); c.translate(3 * u, 4 * u); c.fill(P); c.restore(); c.fillStyle = 'rgba(240,250,255,.34)'; c.fill(P); const g = c.createLinearGradient(pts[0][0], pts[0][1], z[0], z[1]); g.addColorStop(0, hot ? '#ffae2b' : '#2f9dff'); g.addColorStop(.6, hot ? '#ffe58a' : '#5af0ff'); g.addColorStop(1, '#fff'); c.save(); c.clip(P); c.fillStyle = g; const x0 = pts[0][0], y0 = pts[0][1]; c.translate(x0, y0); c.rotate(Math.atan2(z[1] - y0, z[0] - x0)); c.setTransform(c.getTransform()); const len = Math.hypot(z[0] - x0, z[1] - y0); const g2 = c.createLinearGradient(0, 0, len, 0); g2.addColorStop(0, hot ? '#ffae2b' : '#2f9dff'); g2.addColorStop(.6, hot ? '#ffe58a' : '#5af0ff'); g2.addColorStop(1, '#fff'); c.fillStyle = g2; c.fillRect(-20 * u, -90 * u, (len + 30 * u) * clamp(f, 0, 1) + 20 * u, 180 * u); c.restore(); }
    /* arrow head at the end, start dot, and a blade glint that runs the way to swing */
    const ah = 17 * u; c.translate(z[0], z[1]); c.rotate(an); c.beginPath(); c.moveTo(ah * 1.25, 0); c.lineTo(-ah * .7, -ah); c.lineTo(-ah * .15, 0); c.lineTo(-ah * .7, ah); c.closePath(); c.lineJoin = 'round'; c.strokeStyle = '#0c0814'; c.lineWidth = 5 * u; c.stroke(); const ag = c.createLinearGradient(-ah, 0, ah, 0); ag.addColorStop(0, dash ? '#ffc2cc' : hot ? '#ffb53a' : '#5af0ff'); ag.addColorStop(1, '#fff'); c.fillStyle = ag; c.fill(); c.restore();
    if (!dash) { const i = Math.floor(((clock * 1.5) % 1) * (n - 1)), p = pts[i]; c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.ellipse(p[0], p[1], 5 * u, 5 * u, 0, 0, TAU); c.fill(); } }
  /* what the duel earned, in the place of the old first-strike / ambush scene (TUM 23 Dec: straight into the fight). It takes over the spot of the six pips */
  const resT = () => ph === 'lose' ? t - .5 : fin && fin.gagOn ? t - fin.gagAt - .25 : ended ? 1 : -1;
  function stampRes(rt, y) {
    const win = ph !== 'lose', s = tx(win ? 'ศัตรู HP −20%' : opt.safe ? 'รอดหวุดหวิด!' : 'HP −1'), k = 1 + .9 * Math.pow(1 - clamp(rt / .14, 0, 1), 3);
    c.save(); c.globalAlpha = clamp(rt / .08, 0, 1); c.translate(W / 2, y); c.scale(k, k); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = font(tall ? 22 : 32, 800); const w = c.measureText(s).width * .5 + 34 * u, h = (tall ? 17 : 24) * u;
    const g = c.createLinearGradient(-w, 0, w, 0), a = win ? '150,96,10' : '150,24,52'; g.addColorStop(0, `rgba(${a},0)`); g.addColorStop(.25, `rgba(${a},.6)`); g.addColorStop(.75, `rgba(${a},.6)`); g.addColorStop(1, `rgba(${a},0)`); c.fillStyle = g; c.beginPath(); c.moveTo(-w + h * .5, -h); c.lineTo(w + h * .5, -h); c.lineTo(w - h * .5, h); c.lineTo(-w - h * .5, h); c.closePath(); c.fill();
    outline(s, 0, u, win ? '#ffe08a' : '#ffb3bf', 5 * u); c.restore();
  }
  function outline(s, x, y, col, lw) { c.lineJoin = 'round'; c.strokeStyle = '#0c0814'; c.lineWidth = lw || 5 * u; c.strokeText(s, x, y, W * .96); c.fillStyle = col; c.fillText(s, x, y, W * .96); }
  function wrap(s, max) { const words = s.includes(' ') ? s.split(/( )/) : [s], o = []; let l = ''; const push = w => { if (c.measureText(l + w).width > max && l) { o.push(l.trim()); l = ''; } l += w; }; words.forEach(w => { if (c.measureText(w).width > max && window.Intl && Intl.Segmenter) for (const g of new Intl.Segmenter('th', { granularity: 'word' }).segment(w)) push(g.segment); else push(w); }); if (l.trim()) o.push(l.trim()); return o; }
  /* bubble: cream with a hard shadow; (x, y) = where its tail points; dir -1 = box above, 1 = below */
  function bubble(s, x, y, side, dir, b) { if (!s) return; c.font = font(15, 600); const k = b ? ease(b.t / .12) * (b.d ? clamp((b.d - b.t) / .12, 0, 1) : 1) : 1; if (k <= .02) return; const ls = wrap(s, Math.min(W * (tall ? .86 : .34), 360 * u)), lh = px(15) * 1.32, w = Math.max(...ls.map(l => c.measureText(l).width)) + 22 * u, h = ls.length * lh + 9 * u, bx = clamp(x - w / 2, 8 * u, W - w - 12 * u), by = clamp(dir < 0 ? y - h - 9 * u : y + 9 * u, L.top + 4, L.bot - h - 6 * u); c.save(); c.globalAlpha = k; const box = d => { c.beginPath(); c.moveTo(bx + 7 * u + d, by + d); c.lineTo(bx + w + d, by + d); c.lineTo(bx + w - 7 * u + d, by + h + d); c.lineTo(bx + d, by + h + d); c.closePath(); }; box(5 * u); c.fillStyle = side ? '#8c2a44' : '#2a7f9a'; c.fill(); box(0); c.fillStyle = '#fff4dc'; c.fill(); c.strokeStyle = '#0c0814'; c.lineWidth = 2.5 * u; c.lineJoin = 'round'; c.stroke(); const tx = clamp(x, bx + 18 * u, bx + w - 18 * u), ty = dir < 0 ? by + h : by; c.beginPath(); c.moveTo(tx - 7 * u, ty - dir * -1.5 * u); c.lineTo(tx, ty + (dir < 0 ? 9 : -9) * u); c.lineTo(tx + 7 * u, ty - dir * -1.5 * u); c.fillStyle = '#fff4dc'; c.fill(); c.stroke(); c.fillStyle = '#141022'; c.textAlign = 'center'; c.textBaseline = 'middle'; ls.forEach((l, i) => c.fillText(l, bx + w / 2, by + 4.5 * u + lh * (i + .52))); c.restore(); }

  function drawProp(p) { gq = u * .36; shade(p.x, p.y, 70 * gq, .4); prp('duckhat', p.x, p.y - Math.abs(Math.sin(p.t * 9)) * 14 * gq, { r: Math.sin(p.t * 9) * .12 }); }

  /* ---------- end gags: small stage shows. Every pose is worked out from g (seconds since the gag began), so nothing piles up in memory. ---------- */
  const PR = art.props || {}, bz = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x); }, back = x => { x = clamp(x, 0, 1) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; };
  let gq = 1; /* pixels per art unit on the gag stage */
  function stage(units, frac) { const mid2 = (L.pfx + L.phx) / 2; gq = tall ? W * .4 * (frac || 1) / units : Math.min(L.fh * .66, (L.phx - L.pfx) * .44) * (frac || 1) / units; return { x: tall ? W * .775 : mid2, y: L.fy + (tall ? 12 : 10) * u }; }
  function prp(n, x, y, o) { const im = PR[n]; if (!im || !im.width) return; o = o || {}; const w = im.width / 2 * gq * (o.s || 1), h = im.height / 2 * gq * (o.s || 1), ax = o.ax == null ? .5 : o.ax, ay = o.ay == null ? 1 : o.ay; c.save(); c.translate(x, y); if (o.r) c.rotate(o.r); c.scale((o.flip ? -1 : 1) * (o.sx || 1), o.sy || 1); if (o.a != null) c.globalAlpha *= clamp(o.a, 0, 1); if (o.clip) o.clip(w, h, ax, ay); c.drawImage(im, -w * ax, -h * ay, w, h); if (o.over) o.over(w, h, ax, ay); c.restore(); }
  function shade(x, y, w, a) { c.save(); c.translate(x, y); c.scale(1, .2); const g = c.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, `rgba(14,6,18,${a})`); g.addColorStop(.6, `rgba(14,6,18,${a * .7})`); g.addColorStop(1, 'rgba(14,6,18,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, w, 0, TAU); c.fill(); c.restore(); }
  /* thrown thing: leaves (x0,y0) at time 0, touches the floor at time T in (x1,y1), then hops twice; r0 -> r1 is the turn it makes in the air */
  function toss(g, T, x0, y0, x1, y1, up, r0, r1) { if (g < T) { const k = Math.max(0, g / T); return { x: lerp(x0, x1, k), y: lerp(y0, y1, k) - 4 * up * k * (1 - k), r: lerp(r0, r1, k), on: 0 }; } const b = g - T, h1 = .2, h2 = .12; let y = y1, r = r1; if (b < h1) { const k = b / h1; y -= up * .32 * k * (1 - k); r += Math.sin(k * Math.PI) * .12; } else if (b < h1 + h2) { const k = (b - h1) / h2; y -= up * .1 * k * (1 - k); } return { x: x1, y, r, on: 1, b }; }
  const squash = b => b == null ? [1, 1] : (k => [1 + k, 1 - k])(Math.exp(-b * 11) * Math.cos(b * 34) * .2);
  function steam(x, y, h, a, seed) { c.save(); c.lineCap = 'round'; for (let i = 0; i < 3; i++) { const p = (clock * .55 + i / 3 + (seed || 0)) % 1, xx = x + (i - 1) * 26 * gq, yy = y - p * h; c.globalAlpha = a * Math.sin(p * Math.PI) * .75; const g = c.createLinearGradient(0, yy - 40 * gq, 0, yy + 40 * gq); g.addColorStop(0, 'rgba(255,250,240,0)'); g.addColorStop(.5, 'rgba(255,250,240,.9)'); g.addColorStop(1, 'rgba(255,250,240,0)'); c.strokeStyle = g; c.lineWidth = (7 + 7 * p) * gq; c.beginPath(); for (let j = 0; j <= 8; j++) { const q2 = j / 8; c.lineTo(xx + Math.sin(q2 * 5 + clock * 3 + i * 2) * 9 * gq * (1 + p), yy + (q2 - .5) * 84 * gq); } c.stroke(); } c.restore(); }
  function ink(path, fill, lw) { c.lineJoin = 'round'; c.beginPath(); path(); c.closePath(); c.fillStyle = fill; c.fill(); c.strokeStyle = '#17101a'; c.lineWidth = lw; c.stroke(); }
  function dust(x, y, g, n, w, col) { if (g < 0 || g > .5) return; const k = g / .5; for (let i = 0; i < n; i++) { const a = Math.PI + i / (n - 1) * Math.PI, d = w * (1 - Math.pow(1 - k, 3)), r = (12 + (i * 7 % 5) * 3) * gq * (1 - k); c.fillStyle = col || '#ffe9c9'; c.globalAlpha = .9; c.beginPath(); c.arc(x + Math.cos(a) * d, y + Math.sin(a) * d * .35, Math.max(0, r), 0, TAU); c.fill(); } c.globalAlpha = 1; }
  function sweat(g, dx) { if (g < 0) return; const x = L.pfx + (dx || .2) * L.fh, y = L.fy - L.fh * .86 + Math.min(1, g / 1.1) * L.fh * .16, r = L.fh * .045 * back(g / .16); if (r <= 0) return; const gr = c.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, '#e6fbff'); gr.addColorStop(.5, '#7fd6ff'); gr.addColorStop(1, '#2f8fd6'); ink(() => { c.moveTo(x, y - r * 2.1); c.bezierCurveTo(x + r * .4, y - r, x + r, y - r * .5, x + r, y + r * .2); c.bezierCurveTo(x + r, y + r * 1.4, x - r, y + r * 1.4, x - r, y + r * .2); c.bezierCurveTo(x - r, y - r * .5, x - r * .4, y - r, x, y - r * 2.1); }, gr, 2.6 * u); c.strokeStyle = '#fff'; c.lineWidth = 2 * u; c.lineCap = 'round'; c.beginPath(); c.arc(x, y + r * .2, r * .55, 2.4, 3.6); c.stroke(); }
  function gloom(a) { if (a <= 0) return; const w = L.fh * .42, y = L.fy - L.fh * 1.04; c.save(); for (let i = 0; i < 9; i++) { const x = L.pfx - w / 2 + i * w / 8, h = L.fh * (.2 + (i * 5 % 4) * .05) * a, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(50,40,110,.85)'); g.addColorStop(1, 'rgba(50,40,110,0)'); c.fillStyle = g; c.fillRect(x, y, (i % 3 ? 2 : 3.4) * u, h); } c.restore(); }
  const cue = (s, f) => after(s, () => { if (fin && !dead) f(); }), CUT = .86;

  /* the cut line runs through the middle of the bowl, in the bowl's own box */
  function half(side) { return (w, h, ax, ay) => { const x0 = -w * ax, y0 = -h * ay; c.beginPath(); c.moveTo(x0 - w, y0 + h * .98); c.lineTo(x0 + w * 2, y0 + h * .17); c.lineTo(x0 + w * 2, side ? y0 + h * 2 : y0 - h); c.lineTo(x0 - w, side ? y0 + h * 2 : y0 - h); c.closePath(); c.clip(); }; }
  const HEAD = { goliath: [-.06, .1], x9: [.1, .02], reaper: [0, .24], hornet: [0, .1], raven: [0, .14], mars: [.01, 0], gonggong: [.04, .02] }; /* where a dazed foe's crown sits, in foe heights */
  function gNoodle(g) {
    const st = stage(tall ? 410 : 384), sp = tall ? .56 : 1, X = d => st.x - W * (tall ? .03 : .042) + d * gq * sp, G = st.y, T = g - CUT, hd = HEAD[foe.id] || [0, 0], hx = L.pfx + hd[0] * L.fh, hy = L.fy - L.fh * (.95 - hd[1]);
    if (T < 0) { /* the bowl flies out of the foe's hands and hangs there, whole and steaming */
      const k = bz(0, .5, g), y = lerp(L.fy - L.fh * .5, G - 150 * gq, k) - Math.sin(k * Math.PI) * 90 * gq + Math.sin(g * 9) * 3 * gq, x = lerp(L.pfx + L.fh * .2, X(0), k), r = (1 - k) * -.7 + Math.sin(g * 7) * .03; shade(X(0), G, 130 * gq, .45 * k); steam(x, y - 250 * gq, 120 * gq, k); prp('bowl', x, y, { r, s: .5 + .5 * k });
      if (g > .56) { const p = clamp((g - .56) / .13, 0, 1), a = 1 - clamp((g - .72) / .14, 0, 1), an = -Math.atan2(308 * .27, 360), cx = x, cy = y - 130 * gq, len = 330 * gq; c.save(); c.translate(cx, cy); c.rotate(an); const gr = c.createLinearGradient(-len, 0, len, 0); gr.addColorStop(0, 'rgba(120,240,255,0)'); gr.addColorStop(.5, '#fff'); gr.addColorStop(1, 'rgba(255,214,102,0)'); c.fillStyle = gr; c.globalAlpha = a; c.beginPath(); c.moveTo(-len, 0); c.quadraticCurveTo(0, -7 * gq, -len + 2 * len * p, 0); c.quadraticCurveTo(0, 7 * gq, -len, 0); c.fill(); c.restore(); } return; }
    const pud = bz(.42, 1.2, T); shade(X(0), G, 190 * gq, .5); if (pud > 0) prp('puddle', X(-20), G + 24 * gq, { sx: (.4 + pud) * (tall ? .9 : 1.25), sy: .5 + .6 * pud, a: pud * 3 });
    const wh = (p, n, o) => { const q2 = squash(p.on ? p.b : null); prp(n, p.x, p.y, Object.assign({ r: p.r, sx: q2[0], sy: q2[1] }, o)); };
    /* back row */
    const nf = clamp((T - .1) / 1.35, 0, 1); { const y = lerp(G - 300 * gq, G - 4 * gq, bz(0, 1, nf)); prp('nori', X(-120) + Math.sin(nf * 9) * 42 * gq * (1 - nf), y, { r: Math.sin(nf * 9 + 1) * .7 * (1 - nf) + 1.35 * nf, s: .8, ay: .5 }); }
    const lo = toss(T, .3, X(0), G - 150 * gq, X(6), G, 0, 0, .03), up = toss(T, .56, X(0), G - 150 * gq, X(tall ? 150 : 138), G + 4 * gq, 120 * gq, 0, tall ? .75 : .62);
    wh(up, 'bowlcut', { clip: half(0) }); wh(lo, 'bowlcut', { clip: half(1) }); dust(X(6), G, T - .3, 9, 170 * gq); dust(X(150), G, T - .56, 7, 110 * gq);
    /* the noodles come down last and drape over what is left */
    const cl = toss(T, .52, X(0), G - 250 * gq, X(-14), G - 96 * gq, 90 * gq, -.4, -.1); wh(cl, 'clump', { s: 1.02 });
    const cl2 = toss(T, .62, X(-20), G - 230 * gq, X(-150), G + 14 * gq, 150 * gq, 1.4, .06); wh(cl2, 'clump', { s: .74 });
    const eg = toss(T, .6, X(-40), G - 240 * gq, X(-205), G + 16 * gq, 190 * gq, -5, -.12); wh(eg, 'egg', { s: .82 });
    for (let i = 0; i < 12; i++) { const a = Math.sin(i * 12.9) * .5, life2 = .62; if (T > life2) break; const k = T / life2, x = X(0) + a * 620 * gq * k * sp, y = G - 200 * gq - Math.abs(Math.cos(i * 5.3)) * 260 * gq * k + 520 * gq * k * k, r = (5 + i % 4 * 3) * gq * (1 - k * .5); ink(() => c.ellipse(x, y, r, r * 1.25, a, 0, TAU), i % 3 ? '#f0a23c' : '#ffd27a', 2.4 * gq); }
    /* chopsticks land like two swords */
    [[-252, .74, -.13], [-226, .9, .1]].forEach(([d, at, r]) => { const k = T - at; if (k < -.16) return; const y = G + 34 * gq - (k < 0 ? -k / .16 * 330 * gq : 0), wob = k > 0 ? Math.exp(-k * 7) * Math.sin(k * 60) * .16 : 0; c.save(); c.beginPath(); c.rect(0, 0, W, G + 8 * gq); c.clip(); prp('stick', X(d), y, { r: r + wob, s: .92 }); c.restore(); dust(X(d), G + 6 * gq, k, 5, 44 * gq); });
    /* "diced it for you": the pork stacks itself in a perfect little pyramid */
    [[-27, 0, 0], [27, 0, 0], [-13, 16, 0], [40, 16, 0], [7, 8, 1]].forEach(([dx, dy, up2], i) => { const at = 1.02 + i * .13, k = T - at; if (k < -.14) return; const q2 = squash(k > 0 ? k : null); prp('dice', X(tall ? 150 : 232) + dx * gq, G + 12 * gq + dy * gq - up2 * 40 * gq - (k < 0 ? -k / .14 * 220 * gq : 0), { sx: q2[0], sy: q2[1], s: .86 }); });
    /* the fish cake picks its own landing spot */
    const nk = toss(T, 1.12, X(20), G - 260 * gq, hx, hy + 14 * gq, 250 * gq, -9, -.16); if (nk.on) { prp('strand', hx - 34 * gq, hy + 26 * gq, { r: 1.2, s: .8, ay: .2 }); prp('strand', hx + 36 * gq, hy + 30 * gq, { r: 1.75, s: .7, ay: .2 }); } wh(nk, 'naruto', { s: .92 }); gloom(bz(1.2, 1.6, T)); sweat(T - 1.45, .24); if (T > .3) steam(X(10), G - 130 * gq, 90 * gq, bz(.4, 1, T) * .7);
  }
  function gDuck(g) {
    const st = stage(330), sp = tall ? .62 : 1, X = d => st.x + d * gq * sp, G = st.y, big = tall ? .74 : 1;
    const hops = [[0, .5, L.pfx, L.fy - L.fh * .45, X(70), G, 150], [.5, .34, X(70), G, X(100), G, 74], [.84, .24, X(100), G, X(112), G, 28]]; let x = X(112), y = G, on = g - 1.08, r = 0; for (const [a, d, x0, y0, x1, y1, h] of hops) if (g >= a && g < a + d) { const k = (g - a) / d; x = lerp(x0, x1, k); y = lerp(y0, y1, k) - 4 * h * gq * k * (1 - k); r = a ? 0 : (1 - k) * 6.28; on = g - a < .12 && a ? g - a : null; }
    const q2 = squash(on != null && on >= 0 ? on : null), blink = g > 1.3 ? Math.sin(g * 7) * .025 : 0;
    /* a family comes marching out from behind the owner */
    const end = [tall ? -46 : -70, tall ? -122 : -150, tall ? -200 : -238]; [2, 1, 0].forEach(i => { const at = 1.05 + i * .2, k = clamp((g - at) / .95, 0, 1); if (g < at) return; const hat = i === 2, xx = lerp(L.pfx + L.fh * .1, X(end[i]), k), step = k < 1 ? Math.abs(Math.sin((g - at) * 15)) : 0, turn = g > 2.55 + i * .07, s = hat ? .5 : .44; shade(xx, G + 4 * gq, 46 * gq, .4); prp(hat ? 'duckhat' : 'duck', xx, G + 6 * gq - step * 15 * gq, { flip: !turn, s, r: k < 1 ? Math.sin((g - at) * 15) * .13 : 0, sx: turn ? squash(g - 2.55 - i * .07)[0] : 1, a: k * 8 }); });
    shade(x, G, lerp(90, 60, clamp((G - y) / (150 * gq), 0, 1)) * gq, .5); prp('duck', x, y, { r: r + blink, s: big, sx: q2[0], sy: q2[1], ay: r ? .55 : 1 }); dust(X(70), G, g - .5, 8, 100 * gq); dust(X(100), G, g - .84, 6, 70 * gq);
    if (on != null && on >= 0 && on < .2) { c.save(); c.font = font(tall ? 15 : 20, 800); c.textAlign = 'center'; c.translate(x + 60 * gq, y - 190 * gq * big); c.rotate(.12); outline(tx('ปี๊บ!'), 0, 0, '#ffe45c', 5 * u); c.restore(); } sweat(g - 1.7, .22);
  }
  const CUP = tx('บะหมี่') === 'บะหมี่' ? 'cup' : 'cup_en'; /* the label is part of the picture */
  const TXT = (s, z, x, y, w, col, al, mw) => { c.font = `${w || 600} ${z}px Kanit,sans-serif`; c.textAlign = al || 'left'; c.fillStyle = col || '#1c1624'; mw ? c.fillText(s, x, y, mw) : c.fillText(s, x, y); };
  /* the bill: a long strip that unrolls from above and keeps going along the floor */
  const BILL = [[tx('ค่าฟัน ×6'), '600'], [tx('ค่าฉีกจอ'), '37,000'], [tx('ค่าย่อตัวเท่ๆ'), '50,000'], [tx('ค่ายิ้มมุมปาก'), '12,399']];
  function gBill(g) {
    const st = stage(tall ? 200 : 262), G = st.y, k = back(bz(0, .75, g)), topY = L.top - 4, y1 = lerp(topY, G, clamp(k, 0, 1)), w = 196 * gq, x0 = st.x - w / 2, sway = Math.sin(g * 4) * 5 * gq * Math.exp(-g * .8); shade(st.x + 20 * gq, G, 150 * gq * clamp(k, 0, 1), .45);
    c.save(); c.beginPath(); c.rect(0, L.top, W, H - L.top); c.clip();
    const strip = d => { c.beginPath(); c.moveTo(x0 + d, topY); c.bezierCurveTo(x0 + d + sway, lerp(topY, y1, .35), x0 + d - sway, lerp(topY, y1, .7), x0 + d, y1); c.lineTo(x0 + w + d, y1); c.bezierCurveTo(x0 + w + d - sway, lerp(topY, y1, .7), x0 + w + d + sway, lerp(topY, y1, .35), x0 + w + d, topY); c.closePath(); };
    c.save(); c.translate(7 * gq, 7 * gq); strip(0); c.fillStyle = 'rgba(14,6,18,.45)'; c.fill(); c.restore(); strip(0); const pg = c.createLinearGradient(x0, 0, x0 + w, 0); pg.addColorStop(0, '#fffdf6'); pg.addColorStop(.72, '#f7f0e2'); pg.addColorStop(.73, '#e6dac8'); pg.addColorStop(1, '#ddcfbb'); c.fillStyle = pg; c.fill(); c.save(); c.clip();
    /* the print is fixed to the paper, so it slides down with it */
    const off = y1 - G; c.translate(st.x, G + off); c.scale(gq, gq); c.textBaseline = 'middle'; const R2 = 84;
    for (let i = 0; i < 16; i++) { TXT(BILL[i % 4][0], 14, -R2, -352 - i * 22, 500, 'rgba(28,22,36,.38)'); TXT(BILL[i % 4][1], 14, R2, -352 - i * 22, 600, 'rgba(28,22,36,.38)', 'right'); }
    c.fillStyle = '#1c1624'; c.fillRect(-R2, -338, R2 * 2, 2.4); TXT(tx('ร้านดาบ No.37'), 21, 0, -316, 800, 0, 'center'); TXT(tx('ฟันก่อน จ่ายทีหลัง'), 14, 0, -293, 500, '#5a4d60', 'center'); c.setLineDash([6, 5]); c.strokeStyle = '#1c1624'; c.lineWidth = 2; c.beginPath(); c.moveTo(-R2, -277); c.lineTo(R2, -277); c.moveTo(-R2, -160); c.lineTo(R2, -160); c.stroke(); c.setLineDash([]);
    BILL.forEach(([a, b], i) => { TXT(a, 16, -R2, -258 + i * 26, 600); TXT(b, 16, R2, -258 + i * 26, 700, 0, 'right'); }); TXT(tx('รวม'), 20, -R2, -138, 800); TXT('99,999 G', 24, R2, -138, 800, '#c4163a', 'right');
    for (let i = 0, x = -72; x < 70; i++) { const bw2 = 1.5 + (i * 7 % 4) * 1.4; c.fillStyle = '#1c1624'; c.fillRect(x, -112, bw2, 40); x += bw2 + 2 + (i * 5 % 3); } TXT(tx('ขอบคุณที่ใช้บริการ'), 14, 0, -58, 500, '#5a4d60', 'center');
    if (g > 1.72) { const s = clamp((g - 1.72) / .06, 0, 1); c.save(); c.translate(14, -196); c.rotate(-.2); c.fillStyle = 'rgba(255,248,236,.86)'; c.fillRect(-74, -25, 148, 50); c.globalAlpha = .9 * s; c.strokeStyle = '#d8183c'; c.lineWidth = 5; c.strokeRect(-74, -25, 148, 50); c.lineWidth = 1.8; c.strokeRect(-67, -18, 134, 36); TXT(tx('ค้างชำระ'), 28, 0, 2, 800, '#d8183c', 'center'); c.restore(); }
    c.restore(); strip(0); c.strokeStyle = '#17101a'; c.lineWidth = 3.4 * gq; c.stroke();
    /* the roll at the bottom gets thinner, then the end runs along the floor */
    const roll = lerp(34, 17, clamp(g / 1.3, 0, 1)) * gq, run = bz(.6, 1.35, g) * (tall ? 8 : 74) * gq; ink(() => { c.moveTo(x0, y1 - 3); c.lineTo(x0 + w, y1 - 3); c.lineTo(x0 + w + run * .55, y1 + 9 * gq); c.lineTo(x0 + run * .55, y1 + 9 * gq); }, '#efe5d3', 3.2 * gq); const rx = x0 + run * .55; const rg = c.createLinearGradient(0, y1 - roll, 0, y1 + roll); rg.addColorStop(0, '#fffaf0'); rg.addColorStop(.55, '#e9dcc8'); rg.addColorStop(1, '#b9a48c'); ink(() => { c.moveTo(rx, y1 + 9 * gq - roll); c.lineTo(rx + w, y1 + 9 * gq - roll); c.arc(rx + w, y1 + 9 * gq, roll, -Math.PI / 2, Math.PI / 2); c.lineTo(rx, y1 + 9 * gq + roll); c.arc(rx, y1 + 9 * gq, roll, Math.PI / 2, Math.PI * 1.5); }, rg, 3.6 * gq); c.strokeStyle = '#17101a'; c.lineWidth = 2.2 * gq; c.beginPath(); for (let a = 0; a < 11; a += .4) c.lineTo(rx + w + Math.cos(a) * roll * .07 * a, y1 + 9 * gq + Math.sin(a) * roll * .08 * a); c.stroke();
    if (g > 1.5 && g < 2.35) { const y = g < 1.72 ? lerp(-420, -178, bz(1.5, 1.72, g)) : lerp(-178, -470, bz(1.9, 2.35, g)); prp('stamp', st.x + 14 * gq, G + y * gq, { r: -.2, s: 1.12 }); } c.restore(); gloom(bz(1.75, 2.1, g)); sweat(g - 1.95, .22);
  }
  function gCut(g) {
    const st = stage(tall ? 304 : 322), G = st.y + (tall ? 18 * u : 0), k = back(g / .28), x = st.x, y = G - 30 * gq + (1 - k) * 330 * gq, op = g < .52 ? .5 * bz(.2, .4, g) : 0, hit = g - .52, jolt = hit > 0 ? Math.exp(-hit * 9) * Math.sin(hit * 60) * .035 : 0;
    /* the microphone nobody was meant to see */
    const mk = back(clamp((g - .95) / .35, 0, 1)), q0 = gq; gq = L.fh / (tall ? 330 : 390); const by = lerp(L.top - 30 * gq, L.fy - L.fh * .86, mk) + Math.sin(g * 5) * 4 * gq; c.save(); c.beginPath(); c.rect(0, L.top, W, H); c.clip(); const bx = L.pfx - L.fh * .1; c.strokeStyle = '#17101a'; c.lineWidth = 13 * gq; c.beginPath(); c.moveTo(bx - 30 * gq, L.top - 9); c.lineTo(bx, by - 170 * gq); c.stroke(); c.strokeStyle = '#4a5066'; c.lineWidth = 7 * gq; c.stroke(); if (g > .95) prp('boom', bx, by, { r: Math.sin(g * 5) * .05 + (g > 1.28 ? Math.exp(-(g - 1.28) * 6) * Math.sin((g - 1.28) * 40) * .14 : 0) }); c.restore(); gq = q0;
    c.save(); c.translate(x, y); c.rotate(-.05 + jolt); const w = 300 * gq, h = 236 * gq; c.fillStyle = 'rgba(14,6,18,.45)'; c.fillRect(-w / 2 + 9 * gq, -h + 16 * gq, w, h - 6 * gq); prp('clap', 0, 0); prp('clapstick', -w / 2 + 22 * gq, -h + 6 * gq, { r: -op, ax: .073, ay: .6 });
    c.save(); c.scale(gq, gq); c.textBaseline = 'middle'; const chalk = (s, z, xx, yy, al) => { c.save(); c.globalAlpha = .93; TXT(s, z, xx, yy, 700, '#f3f7f2', al); c.globalAlpha = .28; TXT(s, z, xx + 1.4, yy + 1.2, 700, '#fff', al); c.restore(); }; const tk = Math.min(37, 34 + Math.floor(g / .12)); chalk(tx('เรื่อง'), 17, -126, -168); chalk(tx('ดวลไม่ทันตั้งตัว'), 23, -78, -168); chalk(tx('ฉาก'), 17, -126, -106); chalk(tx('จบเท่'), 25, -88, -105); chalk(tx('เทค'), 17, 10, -106); chalk(String(tk), 38, 90, -104, 'center'); chalk(tx('กำกับ'), 17, -126, -46); chalk(tx('เป็ดยาง'), 23, -74, -46); c.restore(); c.restore();
    if (hit > 0 && hit < .45) { const p = hit / .45; for (let i = 0; i < 9; i++) { const a = -Math.PI * (.1 + .8 * i / 8), d = (60 + 90 * (1 - Math.pow(1 - p, 2)) + i % 3 * 12) * gq; c.globalAlpha = .75 * (1 - p); c.fillStyle = '#eef3ee'; c.beginPath(); c.arc(x + Math.cos(a) * d * 1.5, y - 225 * gq + Math.sin(a) * d * .6, (16 - 6 * p) * gq, 0, TAU); c.fill(); } c.globalAlpha = 1; c.save(); c.font = font(tall ? 17 : 24, 800); c.textAlign = 'center'; c.translate(x + 70 * gq, y - 275 * gq); c.rotate(.09); outline(tx('ฉับ!'), 0, 0, '#ffe45c', 5 * u); c.restore(); }
    /* viewfinder */
    c.save(); c.globalAlpha = .85 * bz(.1, .3, g); c.strokeStyle = '#fff4dc'; c.lineWidth = 2.6 * u; const m = 14 * u, a = 26 * u, yb = L.bot - m, yt = L.top + m; [[m, yt, 1, 1], [W - m, yt, -1, 1], [m, yb, 1, -1], [W - m, yb, -1, -1]].forEach(([px2, py2, sx, sy]) => { c.beginPath(); c.moveTo(px2 + a * sx, py2); c.lineTo(px2, py2); c.lineTo(px2, py2 + a * sy); c.stroke(); }); if (Math.floor(g * 2.4) % 2 === 0) { c.fillStyle = '#ff3858'; c.beginPath(); c.arc(m + 14 * u, yb - 15 * u, 5 * u, 0, TAU); c.fill(); } c.font = font(12, 700); c.textAlign = 'left'; outline('REC', m + 25 * u, yb - 14 * u, '#fff4dc', 3 * u); c.restore(); sweat(g - 1.45, .22);
  }
  function gTimer(g) {
    const st = stage(tall ? 420 : 335), G = st.y, X = d => st.x + d * gq, ring = g > .3 && g < 1.55, k = back(g / .3), j = ring ? Math.sin(g * 95) : 0, hop = ring ? Math.abs(Math.sin(g * 19)) * 10 * gq : 0;
    shade(X(-82), G, 110 * gq, .5); shade(X(108), G, 100 * gq, .5); prp(CUP, X(-82) - (1 - back(g / .24)) * 260 * gq, G + 6 * gq, { r: (1 - back(g / .24)) * -.3, s: .96 }); steam(X(-70), G - 200 * gq, 130 * gq, bz(.3, .7, g)); 
    { const l = g - 1.75; if (l > -.2) { const y = G - 168 * gq - (l < 0 ? -l / .2 * 200 * gq : 0) - (l > 0 ? Math.abs(Math.sin(l * 20)) * Math.exp(-l * 9) * 24 * gq : 0); prp('stick', X(-84), y - 6 * gq, { r: 1.5, ay: .5, s: .94 }); prp('stick', X(-82), y + 10 * gq, { r: 1.63, ay: .5, s: .94 }); } }
    prp('timer', X(108) + j * 3 * gq, G + 6 * gq - hop - (1 - k) * 300 * gq, { r: j * .06, s: .92 });
    if (ring) { c.save(); c.translate(X(108), G - 105 * gq - hop); c.lineCap = 'round'; for (let i = 0; i < 7; i++) { const a = -Math.PI * (.12 + .76 * i / 6), r0 = (112 + (i % 2) * 9 + (Math.floor(g * 16) % 2) * 7) * gq, r1 = r0 + 24 * gq; [['#17101a', 11], ['#ffe45c', 5.5]].forEach(([col, lw]) => { c.strokeStyle = col; c.lineWidth = lw * gq; c.beginPath(); c.moveTo(Math.cos(a - .06) * r0, Math.sin(a - .06) * r0); c.lineTo(Math.cos(a + .06) * r1, Math.sin(a + .06) * r1); c.stroke(); }); } c.restore(); c.save(); c.font = font(tall ? 16 : 22, 800); c.textAlign = 'center'; c.translate(X(150), G - 262 * gq); c.rotate(.1 + j * .03); outline(tx('กริ๊งงง!'), 0, 0, '#fff', 5 * u); c.restore(); }
    if (g > 1.85) { c.save(); const p = back((g - 1.85) / .2); c.translate(X(-82), G - 322 * gq); c.rotate(-.07); c.scale(p, p); c.font = font(tall ? 15 : 21, 800); c.textAlign = 'center'; outline(tx('ได้ที่พอดี!'), 0, 0, '#ffe45c', 5 * u); c.restore(); } sweat(g - 1.1, .22);
  }
  function face(im, x, y, r, fx, fy, z, bgc) { c.save(); c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = bgc; c.fill(); c.save(); c.clip(); if (im && im.width) { const h = r * 2 * z, w = h * im.width / im.height; c.drawImage(im, x - w * fx, y - h * fy, w, h); } c.restore(); c.strokeStyle = '#17101a'; c.lineWidth = 3; c.stroke(); c.restore(); }
  function star(x, y, r, on, pop) { ink(() => { for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q2 = r * (i % 2 ? .47 : 1) * pop; c.lineTo(x + Math.cos(a) * q2, y + Math.sin(a) * q2); } }, on ? '#ffc21f' : '#d9cfc0', 3); if (on) { c.fillStyle = '#fff0a8'; c.beginPath(); c.arc(x - r * .22, y - r * .22, r * .17, 0, TAU); c.fill(); } }
  function gReview(g) {
    const st = stage(tall ? 262 : 262, tall ? 1 : .86); const G = st.y + (tall ? 34 * u : 4 * u), k = back(g / .34), n = g < .4 ? 0 : g < .95 ? Math.min(5, 1 + Math.floor((g - .4) / .09)) : Math.max(1, 5 - Math.floor((g - .95) / .1));
    c.save(); c.beginPath(); c.rect(0, 0, W, tall ? H : L.bot); c.clip(); c.translate(st.x, G + (1 - k) * 440 * gq); c.rotate(.05 + (1 - k) * .3); c.save(); c.translate(10 * gq, 12 * gq); c.globalAlpha = .45; c.fillStyle = '#0e0612'; c.beginPath(); const w = 262 * gq, h = 424 * gq; c.roundRect ? c.roundRect(-w / 2 + 6 * gq, -h + 6 * gq, w - 14 * gq, h - 10 * gq, 24 * gq) : c.rect(-w / 2, -h, w, h); c.fill(); c.restore(); prp('phone', 0, 0);
    c.scale(gq, gq); c.translate(-131, -424); c.beginPath(); c.rect(23, 40, 210, 360); c.clip(); c.textBaseline = 'middle'; c.fillStyle = '#e8413c'; c.fillRect(20, 40, 216, 42); c.fillStyle = '#b3222e'; c.fillRect(20, 78, 216, 4); TXT(tx('‹  รีวิวดาบ'), 20, 34, 61, 700, '#fff6e2'); TXT('4.9', 17, 224, 61, 700, '#ffe45c', 'right');
    foeFace(54, 116, 23); TXT(foeName.split(/[ ,，、]/)[0], 20, 86, 107, 700); TXT(tx('ซื้อแล้ว (ด้วยร่างกาย)'), 13, 86, 128, 500, '#7a6b78'); for (let i = 0; i < 5; i++) star(46 + i * 40, 162, 16, i < n, 1 + (g > .4 && i === n - 1 ? .22 * Math.exp(-((g * 10) % 1) * 5) : 0));
    const s1 = tx('คมเกินไป'), s2 = tx('โดนทีเดียวเข้าใจชีวิต'), m = Math.max(0, Math.floor((g - 1.15) * 34)); TXT(s1.slice(0, m), 21, 32, 200, 700); TXT(s2.slice(0, Math.max(0, m - s1.length)), 18, 32, 226, 500);
    c.save(); c.beginPath(); c.rect(32, 244, 88, 62); c.fillStyle = '#5b2740'; c.fill(); c.save(); c.clip(); const di = art.foe.dazed || art.foe.base; if (di && di.width) { const hh = 92, ww = hh * di.width / di.height; c.drawImage(di, 76 - ww / 2, 246, ww, hh); } c.restore(); c.strokeStyle = '#17101a'; c.lineWidth = 3; c.stroke(); c.restore(); TXT(tx('รูปก่อนใช้'), 14, 130, 258, 600, '#7a6b78'); TXT(tx('ไม่ทันถ่าย'), 14, 130, 280, 600, '#7a6b78');
    const lk = Math.floor(lerp(0, 37, bz(1.4, 2.3, g))); ink(() => c.rect(32, 318, 134, 30), g > 1.4 ? '#ffd23c' : '#efe3d0', 2.6); TXT(`${tx('มีประโยชน์')} ${lk}`, 15, 99, 334, 700, 0, 'center'); if (g > 1.75) { const p = back((g - 1.75) / .2); c.save(); c.translate(128, 376); c.scale(p, p); ink(() => c.rect(-98, -17, 196, 34), '#bfeef5', 2.6); heroFace(-78, 0, 14); TXT(tx('แล้วพบกันใหม่ครับ'), 15, -58, 1, 600); c.restore(); } c.restore(); sweat(g - 1.2, .22);
  }
  function gFreeze(g) {
    const x = L.pfx, y = L.fy - L.fh * .5, rx = L.fh * (tall ? .47 : .5), ry = L.fh * .565, on = clamp(1 - (g - 2.3) / .25, 0, 1); if (on <= 0) return; c.save(); c.globalAlpha = on;
    /* worn tape */
    for (let i = 0; i < 3; i++) { const yy = L.top + ((clock * (.23 + i * .11) + i * .37) % 1) * (L.bot - L.top), hh = (5 + i * 5) * u, gr = c.createLinearGradient(0, yy - hh, 0, yy + hh); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,.2)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = gr; c.fillRect(0, yy - hh, W, hh * 2); }
    const pen = (pts, p, w) => { const n = Math.max(2, Math.floor(pts.length * clamp(p, 0, 1))); if (p <= 0) return; c.lineCap = c.lineJoin = 'round'; [['rgba(23,16,26,.9)', w + 4 * u], ['#ffe45c', w]].forEach(([col, lw]) => { c.strokeStyle = col; for (let i = 1; i < n; i++) { c.lineWidth = lw * (.75 + .35 * Math.sin(i * .19)); c.beginPath(); c.moveTo(...pts[i - 1]); c.lineTo(...pts[i]); c.stroke(); } }); };
    const ring = []; for (let i = 0; i <= 100; i++) { const a = -2.2 + i / 100 * 13.2, w = 1 + .035 * Math.sin(a * 2.3 + 1) + (a > 4 ? .05 : 0); ring.push([x + Math.cos(a) * rx * w, y + Math.sin(a) * ry * w]); } pen(ring, (g - .18) / .5, 5 * u);
    const ex = x + rx * 1.1, ey = y - ry * .2, sx = tall ? W * .8 : (L.pfx + L.phx) / 2 + 20 * u, sy = tall ? y + ry * .28 : y + ry * .1, ar = []; for (let i = 0; i <= 30; i++) { const k = i / 30, mx = (sx + ex) / 2, my = Math.max(sy, ey) + (tall ? 30 : 58) * u; ar.push([(1 - k) * (1 - k) * sx + 2 * k * (1 - k) * mx + k * k * ex, (1 - k) * (1 - k) * sy + 2 * k * (1 - k) * my + k * k * ey]); } pen(ar, (g - .72) / .24, 5 * u); if (g > .94) { const a = Math.atan2(ar[30][1] - ar[27][1], ar[30][0] - ar[27][0]), hl = 20 * u; pen([[ex - Math.cos(a - .55) * hl, ey - Math.sin(a - .55) * hl], [ex, ey], [ex - Math.cos(a + .55) * hl, ey - Math.sin(a + .55) * hl]], 1, 5 * u); }
    if (g > .7) { c.save(); c.translate(sx, sy - (tall ? 38 : 56) * u); c.rotate(-.07); const p = back((g - .7) / .18); c.scale(p, p); c.textAlign = 'center'; c.font = font(tall ? 21 : 34, 800); outline(tx('ข้าเอง'), 0, 0, '#ffe45c', 7 * u); c.font = font(tall ? 13 : 16, 700); outline(tx('(ก่อนโดนฟัน 0.3 วิ)'), 0, (tall ? 21 : 29) * u, '#fff4dc', 4 * u); c.restore(); }
    /* pause mark */
    const px2 = tall ? W - 44 * u : 30 * u, py2 = tall ? L.bot - 46 * u : L.bot - 54 * u; [0, 14].forEach(d => ink(() => c.rect(px2 + d * u, py2, 8 * u, 26 * u), '#fff4dc', 3 * u)); c.restore();
  }
  const EYE = { reaper: [.5, .42, .5], raven: [.52, .53, .62], goliath: [.44, .25, .4], orcus: [.51, .09, .22], x9: [.6, .15, .27], hornet: [.5, .5, .62], mars: [.41, .07, .2], gonggong: [.42, .08, .22], varuna: [.54, .11, .22], crab: [.5, .43, .5] }[foe.id] || [.5, .15, .4];
  const foeFace = (x, y, r) => face(art.foe.dazed || art.foe.base, x, y, r, EYE[0], EYE[1], 1 / EYE[2], '#8d3a55'), heroFace = (x, y, r) => face(art.hero.guard, x, y, r, .47, .14, 4.2, '#2a7f9a');
  /* the foe has crashed: an old desktop window, a duck pushing the progress bar, and somebody kindly clicks "wait" */
  function mLoad() {
    const g = t, z = tall ? W * .9 / 400 : Math.min(W * .4, H * .72) / 400, x = tall ? W / 2 : W * .5, y = tall ? L.fy + 14 * u : H * .5, p = back(g / .22), pc = g < 1.9 ? Math.min(36, Math.floor(g * 30)) : 37; c.save(); c.translate(x, y); c.scale(z * p, z * p); if (p < .02) { c.restore(); return; } c.textBaseline = 'middle';
    for (let i = 3; i > 0; i--) { c.globalAlpha = .3; ink(() => c.rect(-200 + i * 13, -98 + i * 13, 400, 196), '#d9cfc0', 3); } c.globalAlpha = 1; c.fillStyle = '#0c0814'; c.fillRect(-191, -89, 400, 196); ink(() => c.rect(-200, -98, 400, 196), '#fff4dc', 5); ink(() => c.rect(-200, -98, 400, 34), '#241f3c', 5); c.fillStyle = '#4b3f7a'; c.fillRect(-196, -95, 392, 8); TXT(foeName.split(/[ ,，、]/)[0] + tx('.exe (ไม่ตอบสนอง)'), 18, -186, -78, 700, '#fff4dc'); [['×', '#ff5a5a', 178], ['–', '#ffd23c', 150]].forEach(([s, col, xx]) => { ink(() => c.rect(xx - 11, -92, 22, 22), col, 2.6); TXT(s, 20, xx, -80, 800, '#17101a', 'center'); });
    foeFace(-150, -14, 36); if (Math.floor(g * 3) % 2) { c.fillStyle = '#ff3858'; c.beginPath(); c.arc(-122, 12, 12, 0, TAU); c.fill(); c.strokeStyle = '#17101a'; c.lineWidth = 3; c.stroke(); TXT('!', 18, -122, 13, 800, '#fff', 'center'); } TXT(tx('กำลังทำความเข้าใจ') + '.'.repeat(1 + Math.floor(g * 4) % 3), 22, -98, -42, 700);
    ink(() => c.rect(-98, 16, 226, 18), '#d9cfc0', 3); c.save(); c.beginPath(); c.rect(-96, 18, 222 * pc / 100, 14); c.clip(); const gr = c.createLinearGradient(-98, 0, 0, 0); gr.addColorStop(0, '#ffd23c'); gr.addColorStop(1, '#ff8a2a'); c.fillStyle = gr; c.fillRect(-98, 16, 226, 18); c.fillStyle = 'rgba(255,255,255,.4)'; for (let i = -2; i < 16; i++) { const xx = -98 + i * 18 + clock * 40 % 18; c.beginPath(); c.moveTo(xx, 34); c.lineTo(xx + 9, 16); c.lineTo(xx + 16, 16); c.lineTo(xx + 7, 34); c.fill(); } c.restore(); { const q0 = gq; gq = .24; prp('duck', -94 + 222 * pc / 100 + 6, 17, { flip: 1, r: Math.sin(g * 16) * (pc < 36 ? .12 : .03), ay: .93 }); gq = q0; } TXT(pc + '%', 18, 166, 25, 800, '#c4163a', 'center');
    const hot = g > 1.45, dn = g > 1.62 && g < 1.78 ? 3 : 0; [[tx('รอต่อไป'), -98, hot ? '#ffd23c' : '#fff'], [tx('ยอมแพ้'), 24, '#fff']].forEach(([s, xx, col], i) => { const d = i ? 0 : dn; c.fillStyle = '#0c0814'; c.fillRect(xx + 4, 54, 104, 32); ink(() => c.rect(xx + d, 50 + d, 104, 32), col, 3); TXT(s, 18, xx + 52 + d, 67 + d, 700, 0, 'center'); });
    { const k = bz(.75, 1.4, g), cx = lerp(150, -40, k), cy = lerp(130, 72, k) + dn; ink(() => { [[0, 0], [0, 26], [6.5, 20], [11, 30], [16, 27.6], [11.5, 18], [20, 18]].forEach(([a, b2]) => c.lineTo(cx + a, cy + b2)); }, '#fff', 3); } c.restore();
    if (g > 1.8) tall ? bubble(tx('รอได้ครับ'), L.hx, L.hy + 2 * u, 0, 1, { t: g - 1.8 }) : bubble(tx('รอได้ครับ'), L.hx, L.hy - L.hh + 8 * u, 0, -1, { t: g - 1.8 });
  }
  /* inner voice: two ink panels, eyes first, then the other side of the story */
  function mThink() {
    const g = t, out = 1 - bz(2.95, 3.1, g), band = (y, h, dir, at, sk, f) => { const k = bz(at, at + .16, g) * out; if (k <= 0) return; c.save(); c.translate(dir * (1 - k) * W * 1.1, 0); const pth = d => { c.beginPath(); c.moveTo(-20, y + sk + d); c.lineTo(W + 20, y - sk + d); c.lineTo(W + 20, y + h - sk * .4 + d); c.lineTo(-20, y + h + sk * .4 + d); c.closePath(); }; pth(9 * u); c.fillStyle = 'rgba(8,4,12,.6)'; c.fill(); pth(0); c.fillStyle = '#120d18'; c.fill(); c.save(); c.clip(); f(y, h); c.restore(); pth(0); c.strokeStyle = '#17101a'; c.lineWidth = 9 * u; c.stroke(); c.strokeStyle = '#fff4dc'; c.lineWidth = 3.4 * u; c.stroke(); c.restore(); };
    const hatch = (y, h, x0, x1, col) => { c.strokeStyle = col; for (let i = 0; i < 26; i++) { const yy = y + h * ((i * .618) % 1), l = (x1 - x0) * (.35 + (i * 37 % 60) / 100); c.lineWidth = (1 + i % 3) * u; c.beginPath(); c.moveTo(x0, yy); c.lineTo(x0 + l, yy); c.stroke(); } };
    band(tall ? L.top + 40 * u : L.top + 26 * u, tall ? H * .27 : H * .4, 1, 0, 10 * u, (y, h) => { const im = art.foe.eyes, zz = 1.05 + g * .035; if (im && im.width) { const E = foeFs('eyes'), k = Math.max(h * 1.12 / E.height, W * (tall ? 1.02 : .62) / E.width) * zz, w = E.width * k, hh = E.height * k; const bgk = c.createLinearGradient(0, y, 0, y + h); bgk.addColorStop(0, '#8b8490'); bgk.addColorStop(1, '#3a3440'); c.fillStyle = bgk; c.fillRect(0, y - 20 * u, W, h + 40 * u); hatch(y, h, W, tall ? W * .5 : W * .35, 'rgba(18,13,24,.55)'); c.drawImage(E, (tall ? W * .5 : W * .66) - w / 2 + Math.sin(g * 40) * 1.2 * u, y + h * (tall ? .36 : .46) - hh / 2, w, hh); }
      const sh = tall ? c.createLinearGradient(0, y + h * .4, 0, y + h * .75) : c.createLinearGradient(W * .3, 0, W * .62, 0); sh.addColorStop(tall ? 0 : 1, 'rgba(12,8,18,0)'); sh.addColorStop(tall ? 1 : 0, 'rgba(12,8,18,.94)'); c.fillStyle = sh; c.fillRect(-20, y - 20 * u, W + 40, h + 40 * u);
      const n = Math.floor(mid.s.length * clamp((g - .2) / 1.25, 0, 1)); c.font = font(tall ? 19 : 26, 700); const mw = tall ? W * .86 : W * .4, ls = wrap(mid.s, mw), lh = px(tall ? 19 : 26) * 1.4; let k = 0; c.textAlign = 'left'; ls.forEach((l, i) => { outline(l.slice(0, Math.max(0, n - k)), tall ? W * .07 : W * .05, y + h * (tall ? .76 : .5) + (i - (ls.length - 1) / 2) * lh, '#ffe3e8', 5 * u); k += l.length; }); });
    band(tall ? H * .53 : H * .6, tall ? H * .13 : H * .2, -1, 1.7, -8 * u, (y, h) => { const b2 = c.createLinearGradient(0, 0, W, 0); b2.addColorStop(0, '#1f6f8a'); b2.addColorStop(1, '#38c6d8'); c.fillStyle = b2; c.fillRect(-20, y - 20 * u, W + 40, h + 40 * u); hatch(y, h, 0, W * .5, 'rgba(255,255,255,.22)'); const im = art.hero.guard, hh = h * 5.4, w = hh * im.width / im.height, x = tall ? W * .2 : W * .2; c.save(); if (tall) { c.beginPath(); c.rect(0, y - h, W * .4, h * 3); c.clip(); } c.drawImage(im, x - w * .47, y + h * .56 - hh * .15, w, hh); c.restore(); c.font = font(tall ? 21 : 30, 800); c.textAlign = 'center'; outline(mid.h, tall ? W * .66 : W * .6, y + h * .5, '#fff', 6 * u); });
  }
  const foeFs = k => fs(k, 'inkFoe');
  const GAGS = { noodle: gNoodle, duck: gDuck, sleep: gBill, cut: gCut, timer: gTimer, review: gReview, freeze: gFreeze };

  function heart(x, y, r, on) { c.save(); c.translate(x, y); c.scale(r / 10, r / 10); c.beginPath(); c.moveTo(0, 9); c.bezierCurveTo(-14, -1, -8, -12, 0, -5); c.bezierCurveTo(8, -12, 14, -1, 0, 9); const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, on ? '#ff8fa0' : '#2b3346'); g.addColorStop(1, on ? '#ff3858' : '#1b2233'); c.fillStyle = g; c.fill(); c.strokeStyle = on ? '#ffd3da' : '#4a5670'; c.lineWidth = 1.4; c.stroke(); c.restore(); }
  function hud() {
    c.fillStyle = '#05070f'; c.fillRect(0, 0, W, L.top); c.fillRect(0, L.bot, W, H - L.bot); const lg = c.createLinearGradient(0, 0, W, 0); lg.addColorStop(0, 'rgba(56,242,255,.1)'); lg.addColorStop(.5, od ? 'rgba(200,130,255,.8)' : 'rgba(56,242,255,.7)'); lg.addColorStop(1, 'rgba(255,212,102,.2)'); c.fillStyle = lg; c.fillRect(0, L.top - 1.5, W, 1.5); c.fillRect(0, L.bot, W, 1.5);
    const safe = tall ? Math.max(0, L.top - 58 * u) : 0, y1 = tall ? safe + 18 * u : L.top / 2, y2 = tall ? safe + 42 * u : L.top / 2, pad = 14 * u; c.textBaseline = 'middle'; c.font = font(16, 700); const w = c.measureText(tx('ดวลดาบ!')).width + 28 * u, bh = 13 * u; c.beginPath(); c.moveTo(pad + 9 * u, y1 - bh); c.lineTo(pad + w, y1 - bh); c.lineTo(pad + w - 9 * u, y1 + bh); c.lineTo(pad, y1 + bh); c.closePath(); c.save(); c.translate(4 * u, 4 * u); c.fillStyle = '#12606b'; c.fill(); c.restore(); c.fillStyle = '#0b1628'; c.fill(); c.strokeStyle = od ? '#c98dff' : '#38f2ff'; c.lineWidth = 1.6 * u; c.stroke(); c.textAlign = 'center'; c.fillStyle = '#ffd466'; c.fillText(tx('ดวลดาบ!'), pad + w / 2, y1 + 1);
    if (resT() > 0) stampRes(resT(), tall ? y2 - 5 * u : L.top / 2); else for (let i = 0; i < 6; i++) { const k = pips[i], s = 6.4 * u, x = W * .5 + (i - 2.5) * 22 * u; c.save(); c.translate(x, y2); c.rotate(Math.PI / 4); const g = c.createLinearGradient(-s, -s, s, s); g.addColorStop(0, '#fff'); g.addColorStop(1, k === 'g' ? '#ffae2b' : '#38c6ff'); c.fillStyle = k && k !== 'x' ? g : 'rgba(110,140,170,.22)'; c.fillRect(-s, -s, s * 2, s * 2); c.strokeStyle = k === 'x' ? '#ff5a70' : 'rgba(170,220,240,.7)'; c.lineWidth = 1.3 * u; c.strokeRect(-s, -s, s * 2, s * 2); c.restore(); }
    for (let i = 0; i < 3; i++) heart(W - pad - (2 - i) * 25 * u - 10 * u, y1, 10.5 * u, i < life);
    if (!tall) { c.textAlign = 'right'; c.font = font(12, 500); c.fillStyle = '#9fb3c8'; c.fillText(foeName, W - pad - 88 * u, y1 + 1); }
    /* bottom: slanted timer and the one-line hint */
    const cy = L.bot + (H - L.bot) * (tall ? .24 : .3), bw2 = W * (tall ? .8 : .42), x0 = (W - bw2) / 2, th = 4 * u, rem = q ? clamp(1 - q.f, 0, 1) : ph === 'fwait' ? clamp(1 - t / (opt.first ? 3 : 2.1), 0, 1) : 0; if (ph === 'play' || ph === 'fwait') { const bar = (k, f) => { c.beginPath(); c.moveTo(x0 + th * 2, cy - th); c.lineTo(x0 + bw2 * k, cy - th); c.lineTo(x0 + bw2 * k - th * 2, cy + th); c.lineTo(x0, cy + th); c.closePath(); c.fillStyle = f; c.fill(); }; bar(1, 'rgba(255,255,255,.12)'); const g = c.createLinearGradient(x0, 0, x0 + bw2, 0); g.addColorStop(0, '#ff3858'); g.addColorStop(.5, '#ffd466'); g.addColorStop(1, od ? '#d896ff' : '#38f2ff'); if (rem > .04) bar(rem, g); }
    if (res && ph === 'fin' && fin.gagOn && t > fin.gagAt + .35) { const h = H - L.bot, room = sk.offsetWidth + 22 * u, w = tall ? W - room - 14 * u : W - room * 2, x = tall ? 14 * u : W / 2; c.globalAlpha = ease((t - fin.gagAt - .35) / .2); c.textAlign = tall ? 'left' : 'center'; c.fillStyle = '#ffd466'; c.font = font(14, 700); c.fillText(`${res.tech} · ${tx('เป๊ะ')} ${Math.min(pf, 6)}/6`, x, L.bot + h * (tall ? .2 : .28), w); c.fillStyle = '#fff'; c.font = font(tall ? 14 : 18, 700); const ls = wrap(res.sub, tall ? w : 1e6); ls.forEach((l, i) => c.fillText(l, x, L.bot + h * (tall ? (ls.length > 2 ? .42 : .48) : .7) + i * 19 * u, w)); c.globalAlpha = 1; }
    let s = hint; if (ph === 'stand') s = so.hot >= 0 ? tx('ปล่อย!!') : so.hold ? tx('ค้างไว้... ปล่อยตอนมันพุ่ง') : (tall ? tx('แตะจอค้างไว้') : tx('กดเมาส์ค้างไว้')) + tx(' แล้วปล่อยตอนมันพุ่ง'); if (ph === 'intro') s = tall ? introLine : tx('แตะเพื่อข้าม'); if (ph === 'mid' || ph === 'fin' || ph === 'lose') s = ''; c.textAlign = 'center'; c.font = font(tall ? 15 : 16, 600); c.fillStyle = ph === 'stand' && so.hot >= 0 ? '#ff6b80' : '#dff3ff'; if (s) c.fillText(s, W / 2, L.bot + (H - L.bot) * (ph === 'play' || ph === 'fwait' ? (tall ? .58 : .7) : .46), W * .94);
    /* keyboard fallback: one small line in the corner, only on PC and only for the first duels */
    if (opt.keyHint && !tall) { const k = ph === 'stand' && so.hot < 0 ? tx('หรือกด Space ค้าง') : ph === 'play' || ph === 'fwait' ? tx('หรือใช้ลูกศร / WASD') : ''; if (k) { c.textAlign = 'left'; c.font = font(12, 500); c.fillStyle = '#9fb3c8'; c.fillText(k, 14 * u, (L.bot + H) / 2, W * .26); } }
  }

  function draw() {
    const show = canSkip(); if (sk.hidden === show) sk.hidden = !show;
    const d = size.dpr; c.setTransform(d, 0, 0, d, 0, 0); c.save(); const tr = trauma * trauma; c.translate(W / 2, H / 2); c.scale(zoom, zoom); c.rotate((Math.sin(clock * 47) * .012) * tr); let ox = 0, oy = 0; if (ph === 'mid' && mid.k === 'zoom') { const k = clamp((zoom - 1) / 1.2, 0, 1); ox = (W / 2 - L.fx) * k; oy = (H / 2 - (L.fy - L.fh * .62)) * k; } c.translate(-W / 2 + ox + Math.sin(clock * 61) * 14 * u * tr, -H / 2 + oy + Math.cos(clock * 53) * 11 * u * tr);
    if (impact > 0 && fin) { /* two-tone impact frames: ink on paper, then paper on ink */ const A = impact > .075, v = A ? 'black' : 'pale'; c.fillStyle = A ? '#f6f1e4' : '#0a090d'; c.fillRect(-60, -60, W + 120, H + 120); spr(fs('base', v), fin.k !== 'right' ? L.pfx : L.fx, L.fy, L.fh * 1.08, { fx: foe.flip }); if (fin.k !== 'left') spr(hs(fin.k === 'down' ? 'flip' : 'dash', v), fin.k === 'down' ? L.pfx : W * .45, fin.k === 'down' ? L.fy - L.fh * .75 : L.fy, L.hh * .9);
      tear.lines.forEach(l => { const D = Math.hypot(W, H) * .62, x = l.tx * D, y = l.ty * D, g = c.createLinearGradient(l.x - x, l.y - y, l.x + x, l.y + y); g.addColorStop(0, A ? '#8f1030' : '#9a5cff'); g.addColorStop(.6, A ? '#ff3858' : '#e8feff'); g.addColorStop(1, A ? '#5a0a20' : '#38f2ff'); for (const [o, w, z] of [[0, 92, 1], [-46, 20, 4], [40, 30, 6], [74, 9, 8]]) { const P = brush(linePts(l.x - x + l.nx * o * u, l.y - y + l.ny * o * u, l.x + x + l.nx * o * .2 * u, l.y + y + l.ny * o * .2 * u, 0, 40), w * u, l.seed + z); c.fillStyle = g; c.fill(P); } }); c.restore(); return; }
    if (tear) { drawSheet(); }
    else if (wipe) { world(wipe.from); const p = ease(wipe.t), a = wipe.ang, D = Math.hypot(W, H) * 1.2; c.save(); c.translate(W / 2, H / 2); c.rotate(a); c.beginPath(); const e = -D / 2 + D * p; c.moveTo(-D, -D); for (let i = 0; i <= 24; i++) c.lineTo(e + Math.sin(i * 2.7) * 16 * u + (i % 3) * 14 * u, -D / 2 + D * i / 24); c.lineTo(-D, D); c.closePath(); c.rotate(-a); c.translate(-W / 2, -H / 2); c.clip(); world(bw); c.restore(); } else world(bw);
    if (ph === 'fin' && fin.pre != null && t < HIT) { /* breath in: everything goes dark but the swordsman and the line the blade will take */ const k = ease(clamp(fin.pre / .26, 0, 1)); c.fillStyle = `rgba(4,4,12,${.8 * k})`; c.fillRect(-60, -60, W + 120, H + 120); spr(hs('iaiCrouch', 'col'), L.hx + heroK * u, L.hy, L.hh * HK.iaiCrouch); const x1 = lerp(L.hx, W * 1.05, ease(clamp((fin.pre - .1) / .22, 0, 1))), y = L.hy - L.hh * .4, g = c.createLinearGradient(L.hx, 0, x1 + 1, 0); g.addColorStop(0, 'rgba(56,242,255,0)'); g.addColorStop(.7, 'rgba(56,242,255,.75)'); g.addColorStop(1, '#fff'); if (x1 > L.hx + 9) { const P = brush(linePts(L.hx, y, x1, y - (x1 - L.hx) * .06, 0, 20), 5 * u, 2); c.fillStyle = g; if (P) c.fill(P); } }
    if (bw && !tear) { c.save(); c.translate(-R(0, 150), -R(0, 150)); c.fillStyle = c.createPattern(grain, 'repeat'); c.fillRect(0, 0, W + 200, H + 200); c.restore(); if (Math.random() < .3) { c.fillStyle = 'rgba(20,18,22,.35)'; c.fillRect(R(0, W), 0, 1.2, H); } }
    /* bullets + guides */
    if (ph === 'play' && q) { const sx = L.fx - L.fh * .3, sy = L.fy - L.fh * .55; if (q.k === 'line' || (q.k === 'feint' && q.f >= q.snap)) { const lf = q.k === 'feint' ? (q.f - q.snap) / (1 - q.snap) : q.f, g = gate(q.a); if (tall || true) guide(linePts(g[0], g[1], g[2], g[3], .07, 22), lf / .98, lf > .62); if (od && chain != null) { const n = gate(chain); c.globalAlpha = .35; c.fillStyle = '#e6ccff'; c.fill(brush(linePts(n[0], n[1], n[2], n[3], .07, 22), 20 * u, 2)); c.globalAlpha = 1; } } if (q.k === 'feint' && q.f < q.snap) { const g = gate(q.fake); guide(linePts(g[0], g[1], g[2], g[3], .07, 22), 0, 0, true); c.font = font(18, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; outline(tx('หลอก?'), L.gx, L.gy - (Math.abs(Math.sin(q.fake)) > .8 ? 0 : 34 * u), '#ffc2cc'); }
      if (q.k === 'volley') { guide(q.pts, q.f / .98, q.f > .62); q.tg.forEach((p, i) => { if (q.hits[i]) return; const e = ease(q.f * 1.5 - i * .08), x = lerp(sx, p[0], e), y = lerp(sy, p[1], e); bullet(x, y, Math.atan2(p[1] - sy, p[0] - sx), 9.5 * u); }); }
      if (q.k === 'line' || q.k === 'feint') { const e = q.k === 'feint' ? (q.f < q.snap ? .28 * q.f / q.snap : lerp(.28, 1, (q.f - q.snap) / (1 - q.snap))) : q.f; bullet(lerp(sx, L.gx, e), lerp(sy, L.gy, e), Math.atan2(L.gy - sy, L.gx - sx), 11 * u); }
      if (q.k === 'lock') { const y = L.gy - L.gl * .95 + 32 * u, w = L.gl * 1.5; c.fillStyle = 'rgba(12,8,20,.72)'; c.fillRect(L.gx - w / 2 - 3 * u, y - 9 * u, w + 6 * u, 18 * u); const g = c.createLinearGradient(L.gx - w / 2, 0, L.gx + w / 2, 0); g.addColorStop(0, '#2f9dff'); g.addColorStop(1, '#8ff4ff'); c.fillStyle = g; c.fillRect(L.gx - w / 2, y - 6 * u, w * clamp(q.p, 0, 1), 12 * u); const g2 = c.createLinearGradient(L.gx - w / 2, 0, L.gx + w / 2, 0); g2.addColorStop(0, '#8f1030'); g2.addColorStop(1, '#ff3858'); c.fillStyle = g2; c.fillRect(L.gx - w / 2 + w * clamp(q.p, 0, 1), y - 6 * u, w * (1 - clamp(q.p, 0, 1)), 12 * u); const m = Math.sin(clock * 11) * L.gl * .5; for (const s of [-1, 1]) { c.save(); c.translate(L.gx + s * L.gl * .62 + m * .25, L.gy - L.gl * .95); c.scale(s, 1); c.beginPath(); c.moveTo(22 * u, 0); c.lineTo(-6 * u, -15 * u); c.lineTo(0, 0); c.lineTo(-6 * u, 15 * u); c.closePath(); c.strokeStyle = '#0c0814'; c.lineWidth = 5 * u; c.lineJoin = 'round'; c.stroke(); const ag = c.createLinearGradient(-6 * u, 0, 22 * u, 0); ag.addColorStop(0, '#5af0ff'); ag.addColorStop(1, '#fff'); c.fillStyle = ag; c.fill(); c.restore(); } c.font = font(20, 800); c.textAlign = 'center'; c.textBaseline = 'middle'; outline(tx('ถู!'), L.gx + m * .25, L.gy - L.gl * .95, '#fff'); } }
    if (ph === 'fwait') { const o = tall ? .98 : 1.02, y = L.gy - (tall ? 0 : 14 * u); [[0, tx('ทะลุร่าง')], [Math.PI / 2, tx('ผ่าฟ้า')], [Math.PI, tx('เงารุม')]].forEach(([a, s], i) => { const g0 = 20 * u, g1 = L.gl * o * (1 + .06 * Math.sin(clock * 8 + i)), dx = Math.cos(a), dy = Math.sin(a); q = { seed: i + 1 }; guide(linePts(L.gx + dx * g0, y + dy * g0, L.gx + dx * g1, y + dy * g1, 0, 22), 1, 1); q = null; c.font = font(17, 700); c.textAlign = 'center'; c.textBaseline = 'middle'; outline(s, L.gx + dx * L.gl * .66, y + dy * (L.gl + 36 * u) - (Math.abs(dy) > .5 ? 0 : 34 * u), '#fff4dc'); }); }
    beams.forEach(b => { const x = L.fx, y = L.fy - L.fh * .5, P = brush(linePts(b.x, b.y, x, y, b.b, 18), 16 * u * b.l, 2), g = c.createLinearGradient(b.x, b.y, x, y); g.addColorStop(0, '#fff'); g.addColorStop(1, b.gold ? '#ffae2b' : '#38c6ff'); c.fillStyle = g; c.globalAlpha = b.l; c.fill(P); c.globalAlpha = 1; });
    cuts.forEach(h => { c.save(); c.globalAlpha = Math.min(1, h.l * 1.4); c.translate(h.x, h.y); c.rotate(h.a + h.r); const r = 12 * u, g = c.createLinearGradient(-r, 0, r, 0); g.addColorStop(0, '#ff2448'); g.addColorStop(1, '#ffb05a'); c.fillStyle = g; c.beginPath(); h.s > 0 ? c.arc(0, 0, r, 0, Math.PI) : c.arc(0, 0, r, Math.PI, TAU); c.closePath(); c.fill(); c.strokeStyle = '#1a0610'; c.lineWidth = 2 * u; c.stroke(); c.restore(); });
    slashes.forEach(drawSlash); props.forEach(drawProp);
    if (trail.length > 2 && drag) { const now = performance.now(), pts = trail.filter(p => now - p.t < 230).map(p => [p.x, p.y]); if (pts.length > 2) { const P = brush(pts, 20 * u, 4), I = brush(pts, 7 * u, 4), a = pts[0], z = pts[pts.length - 1], g = c.createLinearGradient(a[0], a[1], z[0] + .1, z[1]); g.addColorStop(0, 'rgba(154,92,255,.2)'); g.addColorStop(.6, '#38f2ff'); g.addColorStop(1, '#fff'); c.fillStyle = 'rgba(12,8,20,.55)'; c.save(); c.translate(3 * u, 4 * u); c.fill(P); c.restore(); c.fillStyle = g; c.fill(P); c.fillStyle = '#fff'; c.fill(I); } }
    sparks.forEach(s => { const g = c.createLinearGradient(s.x, s.y, s.x - s.vx * .05, s.y - s.vy * .05); g.addColorStop(0, '#fff'); g.addColorStop(1, s.gold ? 'rgba(255,160,40,0)' : 'rgba(56,242,255,0)'); c.globalAlpha = clamp(s.l, 0, 1); c.strokeStyle = g; c.lineWidth = 2.8 * u; c.beginPath(); c.moveTo(s.x, s.y); c.lineTo(s.x - s.vx * .05, s.y - s.vy * .05); c.stroke(); }); c.globalAlpha = 1;
    shards.forEach(s => { c.save(); c.globalAlpha = clamp(s.l, 0, 1); c.translate(s.x, s.y); c.rotate(s.r); const g = c.createLinearGradient(-s.z, -s.z, s.z, s.z); g.addColorStop(0, '#fff'); g.addColorStop(1, s.gold ? '#ffae2b' : '#38c6ff'); c.fillStyle = g; c.beginPath(); c.moveTo(0, -s.z); c.lineTo(s.z * .55, 0); c.lineTo(0, s.z); c.lineTo(-s.z * .55, 0); c.closePath(); c.fill(); c.restore(); });
    if (flash > .01) { c.fillStyle = `rgba(255,248,228,${flash})`; c.fillRect(-60, -60, W + 120, H + 120); }
    if (redT > 0) for (const s of [0, 1]) { const g = c.createLinearGradient(s ? W : 0, 0, s ? W * .72 : W * .28, 0); g.addColorStop(0, `rgba(255,40,80,${redT * .6})`); g.addColorStop(1, 'rgba(255,40,80,0)'); c.fillStyle = g; c.fillRect(-20, 0, W + 40, H); }
    c.restore(); if (tear && tear.fly >= 0) { c.save(); c.globalAlpha = clamp(tear.fly / .3, 0, 1); hud(); c.restore(); overlay(); } else if (tear) overlay(); else { overlay(); hud(); }
  }

  /* text and cutaways: not shaken, not zoomed */
  function overlay() {
    c.textBaseline = 'middle'; const ft = L.fy - L.fh, ht = L.hy - L.hh;
    if (ph === 'intro') { const p = ease(t / .25); c.save(); c.globalAlpha = p; const big = px(tall ? 34 : 46); c.textAlign = 'center'; c.font = font(tall ? 34 : 46, 800); const y = tall ? L.fy + 27 * u : H * .43; outline(tx('ดวลดาบ!'), W / 2, y, '#fff', 8 * u); c.font = font(18, 600); outline(foeName, W / 2, y + big * .85, '#ff8a9a'); c.font = font(14, 500); if (!tall) outline(introLine, W / 2, y + big * .85 + 25 * u, '#f4efe2'); c.restore(); }
    if (ph === 'stand') { c.textAlign = 'center'; c.font = font(15, 500); if (so.hot < 0) outline(so.cc, W / 2, tall ? L.fy + 40 * u : L.bot - 20 * u, '#f4efe2', 4 * u); else { c.font = font(tall ? 46 : 60, 800); outline(tx('ปล่อย!!'), tall ? W * .62 : W / 2, L.gy, '#ff3858', 9 * u); } if (so.hold && so.hot < 0) { const x = tall ? L.hx + W * .3 : L.hx, y = tall ? L.hy - L.hh * .2 : ht - 10 * u; for (let i = 0; i < 3; i++) { c.fillStyle = `rgba(20,16,26,${.35 + .6 * ((clock * 1.6 + 1 - i * .3) % 1)})`; c.beginPath(); c.arc(x + (i - 1) * 15 * u, y, 4 * u, 0, TAU); c.fill(); } } }
    if (ph !== 'mid' && !(ph === 'fin' && (!fin.bang || fin.gagOn))) chat.forEach(m => { c.font = font(m.hot ? 17 : 15, m.hot ? 700 : 500); c.textAlign = 'left'; c.globalAlpha = .92; outline(m.s, m.x, L.lane + m.lane * (tall ? 20 : 24) * u, m.hot ? '#ffe9a8' : '#f4fbff', 3.5 * u); c.globalAlpha = 1; });
    pops.forEach(p => { c.globalAlpha = clamp(p.l * 2, 0, 1); c.font = font(14, 700); c.textAlign = 'center'; if (!fBub) outline(p.s, clamp(p.x, 90 * u, W - 95 * u), p.y, '#ffb8c4', 4 * u); c.globalAlpha = 1; });
    if (hBub) tall ? bubble(hBub.s, L.hx, L.hy + 2 * u, 0, 1, hBub) : bubble(hBub.s, L.hx, ht + 8 * u, 0, -1, hBub); if (fBub) bubble(fBub.s, L.fx, ft + 6 * u, 1, -1, fBub);
    if (say) { const k = ease(say.t / .1), z = say.big ? (tall ? 32 : 46) : (tall ? 22 : 28); c.save(); c.globalAlpha = clamp((say.d - say.t) / .15, 0, 1); let x = tall ? W * .66 : W / 2, y = tall ? L.hy - L.hh * .18 : L.bot - 34 * u; if (say.big && (ph === 'fin' || od)) { x = W / 2; if (ph === 'fin') y = tall ? H * .56 : H * .5; } c.font = font(z, 800); let w = c.measureText(say.s).width; const fit = tall && !say.big ? Math.min(1, W * .6 / w) : Math.min(1, W * .9 / w); w *= fit * 1.08; x = clamp(x, w / 2 + 12 * u, W - w / 2 - 12 * u); c.translate(x, y); c.rotate(-.05); c.scale((1.25 - .25 * k) * fit, (1.25 - .25 * k) * fit); c.textAlign = 'center'; /* echo lettering */ if (say.big) { c.fillStyle = 'rgba(154,92,255,.75)'; c.fillText(say.s, 9 * u, 8 * u); c.fillStyle = 'rgba(56,242,255,.8)'; c.fillText(say.s, 5 * u, 4 * u); } outline(say.s, 0, 0, say.col, 7 * u); c.restore(); }
    if (ph === 'mid') { if (mid.k === 'zoom' && t > .92) { c.font = font(tall ? 20 : 28, 800); c.textAlign = 'center'; wrap(tx('มันปัดได้... ทั้งที่ไม่ได้ตั้งใจเลยสักนิด!?'), W * .86).forEach((l, i) => outline(l, W / 2, L.bot - (tall ? 90 : 52) * u + i * 34 * u, '#fff', 7 * u)); }
      if (mid.k === 'load') mLoad(); if (mid.k === 'think') mThink(); }
    if (ph === 'fin') { 
      if (t > 1.38 && t < 1.62) { const p = 1 - Math.abs(t - 1.46) / .16, x = L.phx, y = L.phy - L.hh * .42; if (p > 0) { c.save(); c.translate(x, y); const g = c.createLinearGradient(-50 * u, 0, 50 * u, 0); g.addColorStop(0, '#38f2ff'); g.addColorStop(.5, '#fff'); g.addColorStop(1, '#ffd466'); c.fillStyle = g; c.scale(p, p); c.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, r = (i % 2 ? 7 : i % 4 ? 30 : 54) * u; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); c.restore(); } c.font = font(22, 700); c.textAlign = 'center'; outline(tx('กริ๊ก'), tall ? W * .4 : L.phx - L.hh * .55, L.phy - L.hh * .42, '#fff'); }
      if (fin.gagOn && fin.lines) { const g = t - fin.gagAt, x = L.pfx, y = L.fy - L.fh, t1 = { noodle: 1.15, cut: .6, sleep: 1.85, freeze: .5, review: 1, duck: 1.15, timer: .5 }[fin.gag], t2 = { freeze: 1.6, sleep: 2.55 }[fin.gag] || 2.2; c.save(); GAGS[fin.gag](g); c.restore(); c.textBaseline = 'middle'; if (g > t1) bubble(fin.lines[0], x, y - ({ noodle: 26, cut: 74, sleep: tall ? 50 : -4 }[fin.gag] || -4) * u, 1, -1, { t: g - t1 }); if (g > t2) tall ? bubble(fin.lines[1], L.phx, L.phy + 2 * u, 0, 1, { t: g - t2 }) : bubble(fin.lines[1], L.phx, L.phy - L.hh * .84, 0, -1, { t: g - t2 }); } }
    if (ph === 'lose') { c.textAlign = 'center'; c.font = font(tall ? 34 : 48, 800); outline(tx('แพ้อย่างมีสไตล์'), W / 2, tall ? L.gy - 10 * u : H * .44, '#fff', 8 * u); c.font = font(15, 500); outline(tx('[ดนตรีเศร้า ราคาประหยัด]'), W / 2, L.bot - 20 * u, '#f4efe2', 4 * u); if (t > .7) tall ? bubble(tx('ขอนอนพักแป๊บครับ'), L.hx + 40 * u, L.hy - L.hh * .3, 0, -1, { t: t - .7 }) : bubble(tx('ขอนอนพักแป๊บครับ'), L.hx, L.hy - L.hh * .32, 0, -1, { t: t - .7 }); }
  }

  /* self-playing showcase (demo page and tests) */
  let au = 0; function auto() { if (!opt.auto) return; if (ph === 'stand') { if (!so.hold && t > .3) so.hold = true; if (so.hot >= 0 && t - so.hot > .2) { drag = true; up(); } } if (ph === 'play' && q) { const lf = q.k === 'feint' ? (q.f - q.snap) / (1 - q.snap) : q.f; if (q.k === 'lock') q.p += .014; else if (q.k === 'volley' ? q.f > .7 : lf > .72) { const g = q.k === 'volley' ? q.pts : linePts(...gate(q.a), .07, 22); win1(true, q.a, g); } } if (ph === 'fwait' && t > .7) startFin(bag('autofin', ['right', 'left', 'down'])); }

  function frame(now) { if (dead) return; const dt = Math.min(.05, (now - last) / 1000 || 0); last = now; if (!api.manual) try { auto(); update(dt); if (!dead) draw(); } catch (e) { console.error(e); /* a drawing error never traps the player in the duel, and never costs a heart */ if (ended) return; return finish(ph !== 'lose'); } if (!dead) raf = requestAnimationFrame(frame); }
  const api = { destroy, cv, manual: false, step(dt, skip) { auto(); update(dt); if (!dead && !skip) draw(); }, get state() { return { g: fin && fin.gagOn ? t - fin.gagAt : null, ph, t, beat, life, pips: pips.slice(), od, bw, k: q && q.k, f: q && q.f, a: q && q.a, snap: q && q.snap, hot: so && so.hot, L, W, H, pf, tg: q && q.tg, chain, mid: mid && mid.k, gag: fin && fin.gag }; } };
  size(); last = performance.now(); raf = requestAnimationFrame(frame); return api;
};
})();
