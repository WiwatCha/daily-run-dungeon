/* Backdrops for the ink cut scenes (second half of this file). One look for all, so the game is recognised at a glance:
   1. one torn cream sheet behind the actors; its torn edge takes the shape of the place (peak, bubbles, stairs, clouds...)
   2. one colour per scene: warm (gold to pink) when we strike first, red to violet when we are ambushed
   3. one backdrop joke per scene, printed tone on tone. Ink black, ink outlines and turquoise belong to the actors only
   4. ink ground
   XBG.list[scene] = { col:[light,main,deep], edge(q,S) = height of the sheet above its base line, pix, prop(S,t), front(S,t) }. */
(function () {
'use strict';
const T = s => typeof TX === 'function' ? TX(s) : s;
const TAU = Math.PI * 2, INK = '#110912', CREAM = '#fff6e0', FONT = 'Kanit, sans-serif';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const scallop = (q, n) => Math.abs(Math.sin(q * Math.PI * n));
const blob = (c, x, y, r, f) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fillStyle = f; c.fill(); };
const ln = (c, w, col, ...p) => { c.beginPath(); p.forEach(q => c.lineTo(q[0], q[1])); c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = col; c.stroke(); };
const txt = (c, s, x, y, size, f, o) => { o = o || {}; c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); c.font = `${o.w || 900} ${size}px ${FONT}`; c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.fillStyle = f; c.fillText(T(s), 0, 0); c.restore(); };
/* the one face the backdrop has: dead-pan, or shocked when the joke lands */
const face = (c, x, y, s, m, col) => { c.save(); c.translate(x, y); c.scale(s, s); c.fillStyle = c.strokeStyle = col; c.lineCap = 'round'; c.lineWidth = .12; for (const d of [-.42, .42]) { c.beginPath(); if (m === 'wow') { c.arc(d, -.1, .17, 0, TAU); c.stroke(); } else if (m === 'sleep') { c.arc(d, -.1, .16, 0, Math.PI); c.stroke(); } else if (m === 'happy') { c.arc(d, 0, .16, Math.PI, 0); c.stroke(); } else { c.arc(d, -.06, .11, 0, TAU); c.fill(); } } c.beginPath(); if (m === 'wow') { c.ellipse(0, .36, .12, .18, 0, 0, TAU); c.fill(); } else if (m === 'happy') { c.arc(0, .14, .24, .2, Math.PI - .2); c.stroke(); } else { c.moveTo(-.13, .3); c.lineTo(.13, .3); c.stroke(); } c.restore(); };
/* where the one prop sits: PC = beside the title, phone = the open space between title and heads */
const spot = (S, px, py, hx, hy) => S.pt ? [S.vw * hx, S.top * hy] : [S.vw * px, S.vh * py];

const BG = {
  /* fair: one ferris wheel */
  rush: { col: ['#ffd75a', '#ffb81f', '#f08a12'], edge: q => 190 * (q - .5), prop(S, t) { const { c, k } = S, [x, y] = spot(S, .86, .3, .74, .72), r = S.pt ? 215 : 235; c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = 15; c.strokeStyle = k[2]; c.stroke(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .7, X = x + Math.cos(a) * r, Y = y + Math.sin(a) * r; ln(c, 6, k[2], [x, y], [X, Y]); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU + t * .7; c.beginPath(); c.roundRect(x + Math.cos(a) * r - 28, y + Math.sin(a) * r - 6, 56, 44, 14); c.fillStyle = k[0]; c.fill(); } blob(c, x, y, 30, k[2]); } },
  /* hot spring: the sheet itself is a mountain that wakes up */
  geyser: { col: ['#ff9d78', '#ff6f4a', '#dc4327'], edge: (q, S) => { const d = Math.abs(q - (S.pt ? .72 : .25)) / (S.pt ? .5 : .24); return -40 + (S.pt ? 330 : 270) * Math.max(0, 1 - Math.max(.16, d)); }, prop(S, t) { S.onSheet = c => { const x = S.vw * (S.pt ? .72 : .25), y = S.gy - S.H * (S.pt ? 1.0 : .74); face(c, x, y, S.pt ? 92 : 112, t > .8 ? 'wow' : 'sleep', '#f0b48e'); }; } },
  /* ball park: one row of chicks behind the wall */
  homerun: { col: ['#ffb851', '#ff8f1c', '#e0650c'], edge: q => -50 + 90 * Math.pow(q * 2 - 1, 2), prop(S, t) { const { c, k } = S, n = S.pt ? 5 : 9, wow = t > .34; for (let i = 0; i < n; i++) { const q = (i + .5) / n, x = S.vw * q, y = S.edgeY(q) - 34 - (wow ? Math.abs(Math.sin(t * 9 - i * .7)) * 44 : 0); c.fillStyle = k[2]; c.beginPath(); c.ellipse(x, y + 62, 66, 70, 0, 0, TAU); c.fill(); blob(c, x, y, 50, k[2]); for (const d of [-17, 17]) blob(c, x + d, y - 6, wow ? 8 : 6, k[0]); c.beginPath(); c.ellipse(x, y + 13, 16, wow ? 13 : 7, 0, 0, TAU); c.fillStyle = k[0]; c.fill(); } } },
  /* bathroom: foam edge, a few big bubbles */
  duck: { col: ['#ffb3cb', '#ff86ab', '#e6588a'], edge: (q, S) => -46 + 92 * scallop(q, S.pt ? 4 : 7), prop(S, t) { const { c, k } = S; [[.07, .5, 62], [.3, .95, 34], [.46, .3, 24], [.9, .55, 84], [.8, .12, 30]].forEach(([q, p, r], i) => { const x = S.vw * q + Math.sin(t * 1.6 + i) * 16, y = S.top * p - t * 26; c.beginPath(); c.arc(x, y, r, 0, TAU); c.lineWidth = 9; c.strokeStyle = k[0]; c.stroke(); c.beginPath(); c.arc(x, y, r * .62, 3.5, 4.6); c.stroke(); }); } },
  /* folk opera: two curtains, nothing else */
  longname: { col: ['#ff8a5c', '#ef5130', '#b92d18'], edge: q => -10 - 70 * Math.sin(q * Math.PI), prop(S, t) { const { c, k } = S, w = S.pt ? 92 : 205; for (const d of [0, 1]) { c.save(); if (d) { c.translate(S.vw, 0); c.scale(-1, 1); } c.globalAlpha = 1; for (let i = 3; i >= 0; i--) { const e = w * (i + 1) / 4, s = Math.sin(t * 1.5 + i) * 4; c.beginPath(); c.moveTo(-40, -30); c.lineTo(e + 26, -30); c.quadraticCurveTo(e + 34 + s, S.gy * .38, e * .42, S.gy * .56); c.quadraticCurveTo(e * .8 + s, S.gy * .8, e * .9, S.gy + 30); c.lineTo(-40, S.gy + 30); c.closePath(); c.fillStyle = i % 2 ? k[2] : '#d43c20'; c.fill(); } c.beginPath(); c.roundRect(-20, S.gy * .56 - 14, w * .5 + 24, 28, 14); c.fillStyle = k[0]; c.fill(); c.restore(); } }, over: true },
  /* the family-chat greeting: a sunrise circle and the words */
  selfie: { col: ['#ffe884', '#ffd23a', '#f3a91c'], edge: (q, S) => { const R = S.pt ? 560 : 530, x = (q - .5) * S.vw, y = Math.sqrt(Math.max(0, R * R - x * x)); return Math.max(-S.H * .62, y * (S.pt ? 1.2 : 1) - S.H * .86); }, prop(S, t) { const { c, k } = S, w = 1 + Math.sin(t * 3) * .02, D = DAY[new Date().getDay()]; c.save(); if (S.pt) { c.translate(S.sm ? S.vw * .69 : S.cx, S.vh * (S.sm ? .054 : .105)); c.scale(S.sm ? w * .68 : w, S.sm ? w * .68 : w); txt(c, T('สวัสดี') + T(D), 0, 0, 88, k[2], { rot: -.03 }); } else { c.translate(S.vw * .115, S.vh * .33); c.scale(w, w); txt(c, 'สวัสดี', 0, -34, 74, k[2], { rot: -.06 }); txt(c, D, 0, 38, 54, k[2], { rot: -.06 }); } c.restore(); } },
  /* arcade: the edge is stairs, one pixel sun */
  combo99: { col: ['#ff5f6d', '#e2213f', '#a80f2e'], pix: 1, edge: q => 40 * Math.round((95 * (q - .5) + 50 * Math.sin(q * 9)) / 40), prop(S, t) { const { c, k } = S, [x, y] = spot(S, .85, .3, .5, .72), P = S.pt ? 22 : 20, R = 10; for (let j = -R; j < R; j++) { const w = Math.round(Math.sqrt(R * R - (j + .5) * (j + .5))); if (j > 1 && j % 3 === (t * 5 | 0) % 3) continue; c.fillStyle = j < -2 ? k[0] : '#f03e54'; c.fillRect(x - w * P, y + j * P, w * 2 * P, P + 1); } } },
  /* garden: two hills and a sun that loses its cool */
  sprinkler: { col: ['#ff7dba', '#e83e92', '#b01f6c'], edge: (q, S) => -10 + 74 * Math.sin(q * (S.pt ? 7 : 9) + .6), prop(S, t) { const { c, k } = S, [x, y] = spot(S, .86, .15, .7, .62), r = S.pt ? 150 : 104, s = sg(t, .5, .7) * 40; c.fillStyle = k[0]; c.beginPath(); for (let i = 0; i <= 72; i++) { const a = i / 72 * TAU, q = r + Math.sin(a * 9 + t * 4) * 11; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fill(); face(c, x, y + 14, r * .62, s ? 'wow' : 'happy', k[2]); c.save(); c.translate(x, y - 6 + s * 1.5); c.rotate(s * .005); c.fillStyle = k[2]; for (const d of [-1, 1]) { c.beginPath(); c.roundRect(d * 42 - 34, -20, 68, 42, 13); c.fill(); } c.fillRect(-14, -14, 28, 9); c.restore(); } },
  /* line-up wall: one witness */
  crime: { col: ['#6a3fb0', '#43217f', '#2a1158'], sheet: ['#efe0ff', '#fff0e4'], edge: () => -26, prop(S, t) { const { c, k } = S; S.onSheet = c => { for (let i = 0; i < 5; i++) { const y = S.gy - S.H * .86 + i * S.H * .17; c.fillStyle = 'rgba(106,63,176,.2)'; c.fillRect(0, y, S.vw, 5); txt(c, String(180 - i * 20), S.pt ? 44 : 52, y - 18, 30, 'rgba(106,63,176,.5)'); } }; const q = S.pt ? .2 : .95, x = S.vw * q, y = S.edgeY(q) - 52, bl = (t * 1.4 % 1) > .92, l = t > .5 ? (S.pt ? 7 : -7) : 0; c.fillStyle = k[0]; c.beginPath(); c.ellipse(x, y + 56, 58, 74, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(x, y - 18, 58, 48, 0, 0, TAU); c.fill(); for (const d of [-1, 1]) { c.beginPath(); c.moveTo(x + d * 56, y - 26); c.lineTo(x + d * 50, y - 92); c.lineTo(x + d * 12, y - 58); c.fill(); if (!bl) { c.fillStyle = CREAM; c.beginPath(); c.ellipse(x + d * 23, y - 20, 14, 17, 0, 0, TAU); c.fill(); c.fillStyle = k[2]; c.beginPath(); c.ellipse(x + d * 23 + l, y - 20, 5, 13, 0, 0, TAU); c.fill(); } c.fillStyle = k[0]; } } },
  /* heaven: a cloud bank and a closed sign */
  almost: { col: ['#c6a2ff', '#9c6be6', '#6c3dbb'], sheet: ['#fffaff', '#f4e2ff'], edge: (q, S) => -70 + 96 * scallop(q + .06, S.pt ? 3 : 5), prop(S, t) { const { c, k } = S, x = S.pt ? S.vw * .5 : S.cx + 110, y = S.pt ? S.top * (S.sm ? .29 : .86) : S.gy - 330, a = Math.sin(t * 4) * .06; S.onSheet = S.pt ? 0 : c => sign(c); const sign = c => { c.save(); c.translate(x, y - 40); c.rotate(a); ln(c, 6, S.pt ? k[2] : k[1], [-86, 44], [0, -30], [86, 44]); c.beginPath(); c.roundRect(-140, 40, 280, 82, 16); c.fillStyle = S.pt ? k[2] : k[1]; c.fill(); c.font = `900 46px ${FONT}`; txt(c, 'ปิดพักเที่ยง', 0, 83, Math.min(46, 46 * 250 / c.measureText(T('ปิดพักเที่ยง')).width), CREAM); c.restore(); }; if (S.pt) sign(c); } },
  /* noodle universe: the edge is broth, one fish-cake moon */
  think: { col: ['#ff7a52', '#d93a2b', '#9c1d1d'], edge: q => 24 + 34 * Math.sin(q * 13) + 60 * (q - .5), prop(S, t) { const { c, k } = S; for (let j = 1; j < 4; j++) { c.beginPath(); for (let i = 0; i <= 60; i++) c.lineTo(S.vw * i / 60, S.edgeY(i / 60) - 22 - j * 34 + Math.sin(i * .5 + j + t * 1.5) * 7); c.lineWidth = 15; c.lineCap = 'round'; c.strokeStyle = j % 2 ? k[0] : '#ec5a3c'; c.stroke(); } const [x, y] = spot(S, .6, .16, .28, .46), r = S.pt ? 118 : 92; c.beginPath(); for (let i = 0; i <= 80; i++) { const a = i / 80 * TAU + t * .4, q = r + Math.sin((a - t * .4) * 11) * 9; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.fillStyle = k[0]; c.fill(); c.beginPath(); for (let i = 0; i < 50; i++) { const a = i * .26 + t * .4, q = i / 50 * r * .7; c.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } c.lineWidth = 15; c.strokeStyle = k[2]; c.stroke(); } },
  /* weather report: the sheet is a TV screen, the ticker tells the joke */
  umbrella: { col: ['#9a62ff', '#6a2fd8', '#451a9c'], edge: (q, S) => { const m = Math.min(q, 1 - q) * S.vw, r = 90; return m < r ? 10 - (r - Math.sqrt(Math.max(0, r * r - (r - m) * (r - m)))) : 10; }, prop(S, t) { const { c, k } = S, x = S.vw * (S.pt ? .3 : .82), y = S.edgeY(.5); for (const d of [-1, 1]) { const X = x + d * (S.pt ? 100 : 120), Y = y - (S.pt ? 190 : 170) + Math.sin(t * 5 + d) * 5; ln(c, 13, k[0], [x, y], [X, Y]); blob(c, X, Y, 19, k[0]); } },
    front(S, t) { const { c, k } = S; c.fillStyle = k[1]; c.fillRect(-20, S.gy + 14, S.vw + 40, 50); const L = T('ด่วน: No.37 ยืนยันแค่ถลอก   ★   ร่มขายหมดทั้งดาว   ★   '); c.font = `700 32px ${FONT}`; const w = c.measureText(L).width; for (let x = 20 - (t * 150) % w; x < S.vw; x += w) txt(c, L, x, S.gy + 40, 32, CREAM, { al: 'left', w: 700 }); } },
};
const DAY = ['วันอาทิตย์', 'วันจันทร์', 'วันอังคาร', 'วันพุธ', 'วันพฤหัส', 'วันศุกร์', 'วันเสาร์'];

const layer = (S, scale, h) => { const cv = document.createElement('canvas'); cv.width = Math.ceil(S.vw * scale); cv.height = Math.ceil(h * scale); const c = cv.getContext('2d'); c.scale(scale, scale); return [cv, c]; };
window.XBG = { list: BG,
  /* colour field, drawn once; the sheet is a second picture so a prop can stand between the two */
  make(key, S, scale) { const B = BG[key], k = S.k = B.col, base = S.gy - S.H * (S.pt ? 1.1 : 1.04); const jag = i => B.pix ? 0 : Math.sin(i * 2.3 + 1) * 6 + Math.sin(i * 5.1) * 5; S.edgeY = q => base - B.edge(q, S);
    const [cv, c] = layer(S, scale, S.vh), g = c.createLinearGradient(0, 0, S.vw * .3, S.gy); g.addColorStop(0, k[0]); g.addColorStop(.45, k[1]); g.addColorStop(1, k[1]); c.fillStyle = g; c.fillRect(0, 0, S.vw, S.vh);
    /* print dots only in the top right corner */ c.fillStyle = k[2]; c.globalAlpha = .4; c.beginPath(); for (let y = 0, j = 0; y < S.gy; y += 23, j++) for (let x = (j % 2) * 13; x < S.vw; x += 26) { const r = clamp((x / S.vw) * .8 - y / S.gy * 1.3 - .12, 0, 1) * 15; if (r > 1) { c.moveTo(x + r, y); c.arc(x, y, r, 0, TAU); } } c.fill(); c.globalAlpha = 1;
    const [sv, s] = layer(S, scale, S.vh), n = B.pix ? Math.ceil(S.vw / 40) : 90, path = up => { s.beginPath(); s.moveTo(-30, S.gy + 30); if (B.pix) for (let i = 0; i < n; i++) { const y = S.edgeY((i + .5) / n) - up; s.lineTo(i * 40, y); s.lineTo((i + 1) * 40, y); } else for (let i = 0; i <= n; i++) s.lineTo(S.vw * i / n + (i ? i === n ? 30 : 0 : -30), S.edgeY(i / n) - up + jag(i + (up ? 3 : 0))); s.lineTo(S.vw + 30, S.gy + 30); s.closePath(); };
    path(20); s.fillStyle = INK; s.fill(); path(0); const f = s.createLinearGradient(0, base - 100, 0, S.gy); (B.sheet || ['#fffaea', '#fff0cc']).forEach((x, i) => f.addColorStop(i, x)); s.fillStyle = f; s.fill(); S.sheet = sv; return cv; },
  live(key, S, c, t, front) { S.c = c; const B = BG[key]; c.save(); if (front) { if (B.front) B.front(S, t); } else { S.onSheet = 0; if (!B.over) B.prop(S, t); c.drawImage(S.sheet, -30, 0, S.vw + 60, S.vh) /* wider than the screen: camera shake must not show its side */; if (B.over) B.prop(S, t); if (S.onSheet) S.onSheet(c); } c.restore(); },
  ground(key, S, scale) { const k = BG[key].col, H = S.vh - S.gy + 30, [cv, c] = layer(S, scale, H); let sd = 77; const r = () => { sd = (sd * 16807) % 2147483647; return (sd & 0xfffffff) / 0x10000000; }; c.translate(0, 20 - S.gy); c.beginPath(); c.moveTo(-9, S.vh + 20); for (let i = 0; i <= 60; i++) c.lineTo(S.vw * i / 60, S.gy + Math.sin(i * 1.7) * 5 + Math.sin(i * 4.9) * 4); c.lineTo(S.vw + 9, S.vh + 20); c.closePath(); c.fillStyle = INK; c.fill(); c.strokeStyle = k[2]; c.globalAlpha = .55; c.lineCap = 'round'; for (let i = 0; i < 18; i++) { c.lineWidth = 2 + r() * 3; const x = r() * S.vw, y = S.gy + 26 + r() * (S.vh - S.gy - 26); c.beginPath(); c.moveTo(x, y); c.lineTo(x + 60 + r() * 200, y + r() * 4 - 2); c.stroke(); } return cv; } };
})();

/* Ink cut scenes: the 2-second joke between the explore map and the fight (first strike / ambush).
   XCut(host, opt, done) draws on its own canvas above everything and never stops the game underneath:
     opt.kind   'fs' (we hit first, foe HP -20%) | 'amb' (we got hit, HP -1)
     opt.scene  a key of SCENES[kind]; left out = shuffle bag, so nothing repeats until every scene was seen
     opt.art    { ink:{pose/foe: image}, duck, bowl }   opt.foe  foe id
     opt.from   { hero:[x,y,h], foe:[x,y,h] }  where both stand on the map, in screen px (the ink grows out of them)
     opt.covered()  called once the paper hides the screen: swap the map for the fight here
     opt.ready()    optional: the paper only tears once this is true (fight art still loading = hold on the last picture)
     opt.reveal()   called when the paper starts to tear: the fight is live from this moment
   Returns { step(dt), skip(), t } so tests can drive the clock (opt.manual = no own loop). */
(function () {
'use strict';
const T = s => typeof TX === 'function' ? TX(s) : s;
const TAU = Math.PI * 2, clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1), out3 = t => 1 - Math.pow(1 - t, 3), in3 = t => t * t * t;
const back = t => { const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const R = (a, b) => a + Math.random() * (b - a);
const INK = '#110912', CREAM = '#fff3d6', PAPER = '#f8e8cc', RED = '#ff3a4e', /* what gushes out: turquoise star ink, never red, so no scene reads as blood */ SPL = '#12c4d4', SPL_D = '#0a2468', SPL_H = '#8ff6f0', CY = '#3df0ff', VI = '#9b5cff';
const FONT = 'Kanit, sans-serif';
const T_IN = .16, T_OUT = .34;
/* eyes: centre of the face in each picture (0..1), size against picture height; one = a single big eye */
const EYE = { guard: [.46, .17], crouch: [.775, .19], dash: [.585, .23, 1.25], eat: [.285, .15], phone: [.25, .14], cool: [.2, .14], up: [.43, .265, .9], down: [.47, .155], kneel: [.35, .19],
  goliath: [.505, .165, 1.1], orcus: [.485, .1], hornet: [.5, .49, 2.1, 1], reaper: [.5, .43, 1.9], mars: [.41, .1, .95], x9: [.49, .145, 1], raven: [.5, .53, 2.1, 1], gonggong: [.45, .1, .95], varuna: [.56, .115, .9], crab: [.5, .43, 2.1, 1] };
const HOVER = { hornet: 1, raven: 1 }, SIZE = { hornet: .86, raven: .86, reaper: .84, goliath: 1.04, x9: 1.08, crab: .8 };
const BAG = {};
function bag(k, list) { let b = BAG[k]; if (!b || !b.l.length) { const l = list.slice(); for (let i = l.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [l[i], l[j]] = [l[j], l[i]]; } if (b && l[l.length - 1] === b.last) l.unshift(l.pop()); b = BAG[k] = { l }; } return b.last = b.l.pop(); }

/* =============== the scenes ===============
   Each: { nm, d: seconds, f(t, C) }. C = the stage (see make()). C.once(key, time, fn) fires one time. */
/* human V-sign hand, palm to the viewer, drawn once: cream skin, ink line, one hard shadow. Wrist joint at (0,0), about 340 high */
let vhand = 0; const vHand = () => vhand || (vhand = (() => {
  const L = '#fff3dc', D = '#e9b98d', K = '#110912', cv = document.createElement('canvas'); cv.width = 560; cv.height = 880; const c = cv.getContext('2d'); c.scale(2, 2); c.translate(140, 372); c.lineJoin = c.lineCap = 'round';
  const smooth = (p, close) => { const P = new Path2D(), n = p.length, m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; if (close) { const s = m(p[n - 1], p[0]); P.moveTo(...s); for (let i = 0; i < n; i++) P.quadraticCurveTo(...p[i], ...m(p[i], p[(i + 1) % n])); P.closePath(); } else { P.moveTo(...p[0]); for (let i = 1; i < n - 1; i++) { const e = i === n - 2 ? p[n - 1] : m(p[i], p[i + 1]); P.quadraticCurveTo(...p[i], ...e); } } return P; };
  const line = (w, ...p) => { c.lineWidth = w; c.strokeStyle = K; c.stroke(smooth(p)); };
  const fill = (P, sx, sy, open) => { c.fillStyle = D; c.fill(P); c.save(); c.clip(P); c.translate(sx, sy); c.fillStyle = L; c.fill(P); c.restore(); c.lineWidth = 6; c.strokeStyle = K; c.stroke(open || P); };
  /* finger along (0,0)->(0,-len), soft joints, rounded tip */
  const finger = (x, y, rot, len, w, bend) => { c.save(); c.translate(x, y); c.rotate(rot); const S = [[0, 1.04], [.2, .97], [.4, 1.03], [.5, .99], [.62, .9], [.73, .95], [.86, .86], [.95, .68], [1, .34]], b = q => bend * q * q, l = [], r = []; for (const [q, k] of S) { l.push([b(q) - w * k, -len * q]); r.unshift([b(q) + w * k, -len * q]); } fill(smooth([[-w, 24], ...l, ...r, [w, 24]], 1), -5, -1, smooth([...l, ...r])); for (const [q, a] of [[.41, .62], [.72, .55]]) { line(3.2, [b(q) - w * a, -len * q + 1], [b(q), -len * q + 5], [b(q) + w * a * .8, -len * q]); } line(2.4, [b(.45) - w * .3, -len * .455], [b(.45), -len * .445], [b(.45) + w * .35, -len * .46]); c.restore(); };
  /* palm + wrist */ fill(smooth([[-27, 40], [-29, 6], [-37, -28], [-53, -66], [-60, -108], [-56, -146], [-34, -158], [-8, -160], [20, -160], [43, -152], [50, -122], [56, -92], [52, -58], [37, -24], [29, 4], [29, 40]], 1), -7, -2);
  /* index, then middle in front */ finger(25, -150, .2, 168, 18.5, 7); finger(-10, -152, -.17, 186, 19.5, -5);
  /* ring + little finger, folded into the palm: knuckle on top, nail side hidden, pad on the palm */
  const fold = (x, y, w, h, r) => { c.save(); c.translate(x, y); c.rotate(r); fill(smooth([[-w, -h * .34], [-w * .82, -h * .54], [0, -h * .62], [w * .82, -h * .54], [w, -h * .34], [w * .95, h * .1], [w * .86, h * .36], [0, h * .54], [-w * .86, h * .36], [-w * .95, h * .1]], 1), -5, -3); line(3, [-w * .55, -h * .12], [0, -h * .06], [w * .5, -h * .13]); c.restore(); };
  fold(-47, -118, 17, 66, -.1); fold(-16, -120, 18.5, 74, -.02);
  /* thumb across the ring finger, with its nail */
  const T = smooth([[50, -36], [58, -62], [55, -90], [36, -106], [10, -115], [-12, -118], [-27, -111], [-29, -97], [-17, -86], [4, -82], [18, -74], [23, -56], [28, -40], [40, -30]], 1); fill(T, -2, -6, smooth([[54, -44], [58, -62], [55, -90], [36, -106], [10, -115], [-12, -118], [-27, -111], [-29, -97], [-17, -86], [4, -82], [18, -74], [23, -58]]));
  line(6, [54, -44], [48, -22], [37, -2]);
  c.fillStyle = '#fffdf6'; const N = smooth([[-25, -109], [-10, -112], [-3, -105], [-5, -97], [-18, -96], [-26, -101]], 1); c.fill(N); c.lineWidth = 3; c.stroke(N); line(3, [14, -108], [17, -101], [15, -93]); line(2.4, [20, -107], [23, -101], [21, -94]);
  /* palm lines, wrist folds */ line(3.4, [23, -58], [12, -48], [3, -32], [0, -16]); line(3, [-50, -72], [-34, -66], [-18, -68]); line(3, [-20, -3], [0, 2], [19, -3]); line(2.4, [-13, 7], [2, 10], [14, 7]);
  return cv; })());
const SCENES = { fs: {
  rush: { nm: 'ชนะแล้ว (ยัง)', d: 2.05, r: 0.5, f(t, C) {
    const fx = C.cx + (C.pt ? 0 : 40), hits = 6;
    if (t < .98) {
      C.foe({ x: fx + Math.sin(t * 90) * 12, rot: Math.sin(t * 60) * .06, eye: 'shock' });
      for (let i = 0; i < hits; i++) { const t0 = .04 + i * .14, u = seg(t, t0, t0 + .2), d = i % 2 ? -1 : 1; if (u <= 0 || u >= 1) continue;
        const y = C.gy - [40, 150, 0, 210, 90, 20][i], X = q => fx + d * lerp(-C.vw * .62, C.vw * .62, q);
        for (let e = 3; e >= 0; e--) C.spr({ k: 'dash', x: X(u - e * .07), y, h: C.H * .82, flip: d < 0, rot: d * [-.3, .25, 0, .5, -.15, .1][i], tint: e ? [0, CY, '#6aa0ff', VI][e] : 0, a: e ? .75 - e * .16 : 1 });
        C.once('h' + i, t0 + .09, () => { C.arc(fx, C.gy - C.H * .5, C.H * .62, R(-1, 1) + (d < 0 ? Math.PI : 0)); C.spurt(fx, C.gy - C.H * R(.35, .75), d > 0 ? -.5 : Math.PI + .5, 1.1, 1150, 15); C.shake(13); C.s('swordhit', .5, .9 + i * .09); }); }
      C.puffs(fx, C.gy, t);
    } else {
      const k = out3(seg(t, .98, 1.14)), px = C.pt ? C.cx + 130 : C.cx + 320, py = C.gy - (C.pt ? 60 : 30);
      C.foe({ x: px, y: py, s: .72, eye: 'dead', rot: .07 });
      C.jet('a', px + 20, py - C.FH * .6, -Math.PI / 2 - .25, .5, 980, 85);
      C.spr({ k: 'eat', x: lerp(-300, C.pt ? C.cx - 170 : C.cx - 270, k), y: C.pt ? C.gy + C.H * .72 : C.vh + C.H * .74, h: C.H * (C.pt ? 1.5 : 1.75), eye: 'happy', prop: 'rice', ol: 7 });
      C.once('t', .98, () => { C.clear(); C.shake(20); C.flash(.8); C.s('slcrit', .8); C.s('pup3', .5); });
      C.big('ชนะแล้ว!!', C.pt ? C.cx : C.cx + 170, C.vh * (C.pt ? .19 : .14), 170, { u: seg(t, 1, 1.13), rot: -.05 });
      C.sticker('เดี๋ยว! มันเพิ่งเจ็บไป 20% เอง', C.pt ? C.cx + 60 : C.cx + 330, C.vh * (C.pt ? .285 : .285), 46, { u: seg(t, 1.42, 1.52), rot: .03 });
      C.once('q', 1.42, () => C.s('squeak', .5));
    } } },
  geyser: { nm: 'หมึกกี่ลิตร', d: 2.2, r: 0.82, f(t, C) {
    const fx = C.pt ? C.cx - 40 : C.fx, cut = .8, up = C.gy - C.FH * .46, up1 = C.vh < 1750 ? 420 : 560;
    if (t < .16) { const u = seg(t, 0, .16); C.foe({ x: fx, eye: 'flat' }); for (let e = 3; e >= 0; e--) C.spr({ k: 'dash', x: lerp(C.hx, fx + C.gap * .75, u - e * .1), y: C.gy - 40, h: C.H * .8, tint: e ? [0, CY, '#6aa0ff', VI][e] : 0, a: e ? .7 - e * .15 : 1 });
      C.once('sw', .08, () => { C.arc(fx, up, C.H * .7, .1); C.s('eswish', .8, 1.2); }); return; }
    const hx = fx + C.gap * (C.pt ? .5 : .62), rise = t < cut ? 0 : out3(seg(t, cut, 1.5)) * (C.pt ? up1 : 400) + Math.sin(t * 13) * 12;
    if (t >= cut) { C.column(fx, up + 10, up - rise, 54); C.jet('g', fx, up - rise + 10, -Math.PI / 2, 1.5, 620, 120); }
    C.foe({ x: fx, half: 'bot' });
    C.foe({ x: fx + Math.sin(t * 9) * (rise ? 10 : 0), y: C.gy - rise, half: 'top', rot: rise ? Math.sin(t * 7) * .09 : 0, eye: t < .62 ? 'smug' : t < cut ? 'dot' : 'shock' });
    if (t > .6 && t < cut) { C.ctx.save(); const g = C.ctx.createLinearGradient(fx - 190, 0, fx + 190, 0); g.addColorStop(0, 'rgba(120,240,255,0)'); g.addColorStop(.5, '#eaffff'); g.addColorStop(1, 'rgba(120,240,255,0)'); C.ctx.fillStyle = g; C.ctx.fillRect(fx - 190, up - 3, 380, 6); C.ctx.restore(); }
    C.spr({ k: 'kneel', x: hx, y: C.gy + 24, h: C.H * .74, flip: 1, eye: 'closed' });
    C.once('b', cut, () => { C.shake(26); C.s('ekill', .8); C.s('gush', .6); C.spurt(fx, up, -Math.PI / 2, 2.6, 1500, 46); });
    if (t > cut + .1 && t < 1.7) C.big('ฉูดดดด!', fx + (C.pt ? 190 : 270), up - 150, C.pt ? 84 : 92, { u: seg(t, cut + .1, cut + .2), rot: -.16 + Math.sin(t * 30) * .03, fill: '#8ff6f0' });
    if (t < .62) C.bubble('ฮึ! พลาดเป้านี่หว่า', fx - (C.pt ? 90 : 40), C.gy - C.FH - 80, seg(t, .2, .28), 42);
    else if (t > 1.2) C.bubble('ข้ากินน้ำไปกี่ลิตรเนี่ย', C.pt ? C.cx - 60 : fx - 440, C.pt ? C.gy - C.FH - up1 - 90 : C.vh * .25, seg(t, 1.2, 1.3), 46, C.pt ? .7 : 1);
  } },
  homerun: { nm: 'โฮมรัน', d: 2.35, r: 0.38, f(t, C) {
    const hit = .34, hx = C.cx - (C.pt ? 190 : 330), px = hx + C.gap * .55;
    const sw = t < hit ? 'guard' : t < 1.95 ? 'up' : 'cool';
    if (t < hit) { const u = seg(t, 0, hit); C.foe({ x: lerp(C.vw + 160, px, in3(u) * .4 + u * .6), y: C.gy - 30 - Math.sin(u * 3) * 90, rot: -u * 5, s: .72, eye: 'shock' }); }
    C.once('h', hit, () => { C.flash(1); C.shake(30); C.s('swordhit', 1, .8); C.s('boom', .5, 1.3); C.arc(px, C.gy - C.H * .55, C.H * .85, -.6); C.spurt(px, C.gy - C.H * .5, -.7, .9, 1700, 40); C.s('whistle', .4); });
    if (t > hit && t < 1.12) { const u = seg(t, hit, 1.02), x = lerp(px, C.vw * .84, u), y = lerp(C.gy - C.H * .4, C.vh * (C.pt ? .3 : .17), out3(u)); C.foe({ x, y, rot: u * 17, s: lerp(.72, .03, Math.pow(u, .55)), eye: 'shock' }); if (u < .85) C.spurt(x, y - 40 * (1 - u), Math.PI * .8, .8, 300, 1, .5); }
    if (t > 1.0 && t < 1.5) { C.twinkle(C.vw * .84, C.vh * (C.pt ? .28 : .15), seg(t, 1, 1.45)); C.once('tw', 1.02, () => C.s('ting', .5)); }
    C.spr({ k: sw, x: hx, y: C.gy, h: C.H, eye: t > 1.95 ? 'closed' : 'angry', rot: t < hit ? -.12 * seg(t, 0, hit) : t < 1.2 ? .1 * (1 - seg(t, hit, .8)) : 0 });
    if (t < 1.8) C.big('โฮมรัน!!', C.pt ? C.cx : C.cx - 60, C.vh * (C.pt ? .18 : .14), C.pt ? 170 : 160, { u: seg(t, .46, .6), rot: -.06 });
    if (t < 1.8) C.sticker('ระยะ 37 กิโลเมตร', C.pt ? C.cx + 40 : C.cx + 70, C.vh * (C.pt ? .265 : .275), 44, { u: seg(t, .8, .9), rot: .04 });
    if (t > 1.55) { const u = seg(t, 1.55, 1.78), q = seg(t, 1.78, 2); C.foe({ x: C.fx + 40, y: lerp(-200, C.gy, in3(u)), s: .95, sy: t > 1.78 ? lerp(.3, .62, back(q)) : 1.15, sx: t > 1.78 ? lerp(1.6, 1.2, q) : .9, eye: 'dead' });
      C.once('ld', 1.78, () => { C.shake(26); C.s('boom', .8); C.spurt(C.fx + 40, C.gy - 30, -Math.PI / 2, 2.8, 900, 30); });
      if (t > 1.86) C.bubble('กลับมาก่อน ยังไม่ได้สู้กันเลย', C.pt ? C.cx - 40 : C.cx - 150, C.gy - C.H - (C.pt ? 90 : 70), seg(t, 1.86, 1.93), 40, .3); }
  } },
  duck: { nm: 'เป็ดยางคมมาก', d: 2.05, r: 0.92, f(t, C) {
    const hit = .46, fx = C.fx, dh = C.H * .95, top = C.gy - C.FH;
    const q = t < hit ? 0 : seg(t, hit, hit + .1), rb = t > .86 ? back(seg(t, .86, 1.02)) : 0, sy = lerp(lerp(1, .22, q), .5, rb);
    C.foe({ x: fx, sy, sx: lerp(lerp(1, 1.7, q), 1.3, rb), eye: t < .24 ? 'dot' : t < hit ? 'up' : 'dead' });
    const dy = t < hit ? lerp(-dh, top + 40, in3(seg(t, .1, hit))) : C.gy - C.FH * sy * .9, ds = t < hit ? 1.08 : lerp(.62, 1, back(seg(t, hit + .02, hit + .3)));
    const D = C.art.duck, dw = dh * D.width / D.height; C.ctx.save(); C.ctx.translate(fx, dy); C.ctx.scale(2 - ds, ds); C.ctx.drawImage(D, -dw / 2, -dh, dw, dh); C.ctx.restore();
    C.spr({ k: 'cool', x: C.hx - 10, y: C.gy, h: C.H, eye: t > 1.1 ? 'closed' : 'flat' });
    C.once('h', hit, () => { C.shake(16); C.s('squeak', .9); });
    C.once('g', .9, () => { C.shake(30); C.s('ekill', .8); C.s('gush', .7); for (const d of [-1, 1]) C.spurt(fx + d * 130, C.gy - 50, -Math.PI / 2 + d * .8, .9, 1500, 34); });
    if (t > .9) { C.jet('l', fx - 150, C.gy - 50, -Math.PI / 2 - .6, .35, 1250, 110); C.jet('r', fx + 150, C.gy - 50, -Math.PI / 2 + .6, .35, 1250, 110); }
    if (t > .98 && t < 1.75) C.big('ฟู่ววว!', C.pt ? C.cx - 90 : fx + 330, C.pt ? C.gy - C.H * 1.3 : C.gy - C.H * .95, 80, { u: seg(t, .98, 1.06), rot: .12 + Math.sin(t * 30) * .03, fill: '#8ff6f0' });
    if (t > hit && t < .92) C.big('ปี๊บ~', C.pt ? C.cx - 60 : fx - 330, C.vh * (C.pt ? .22 : .26), 130, { u: seg(t, hit, .54), rot: -.12, fill: '#ffe27a' });
    else if (t > 1) { C.big('เป็ดยาง', C.pt ? C.cx : C.cx - 180, C.vh * (C.pt ? .17 : .15), 160, { u: seg(t, 1, 1.12), rot: -.05 }); C.sticker('(คมมาก)', C.pt ? C.cx + 150 : C.cx - 20, C.vh * (C.pt ? .245 : .29), 50, { u: seg(t, 1.34, 1.42), rot: .06 }); C.once('k', 1.34, () => C.s('squeak', .4)); }
  } },
  longname: { nm: 'ชื่อท่ายาวไป', d: 2.6, r: 1.98, f(t, C) {
    const S = T('วิชาดาบเงาสะท้อนดารา กระบวนท่าที่สามสิบเจ็ด ฟันลมผ่าเมฆาทะลุจักรวาล กลับบ้านทันมื้อเย็น ภาคพิเศษ ไม่ตัดโฆษณา'), n = Math.floor(seg(t, .05, 1.35) * S.length), pk = 1.62;
    C.wall(S, n, C.pt ? { x: 40, y: C.vh * .125, w: C.vw - 80, h: C.vh * .36, size: 74, a: t < pk ? 1 : .3 } : { x: 60, y: 188, w: C.vw - 120, h: 165, size: 58, a: t < pk ? 1 : .3 });
    if (t < 1.35) { C.tick = (C.tick || 0) + 1; if (C.tick % 4 === 0) C.s('type', .18); }
    const l = t > 1.46 && t < pk + .3 ? 1 : 0;
    C.foe({ x: C.fx, eye: t < .5 ? 'dot' : t < 1.5 ? 'sleep' : t < 1.95 ? 'dot' : 'shock', rot: t < 1.5 ? Math.sin(t * 3) * .04 : 0 });
    if (t > .55 && t < 1.5) C.bubble('จบยัง...', C.fx + (C.pt ? -40 : 210), C.gy - C.FH - (C.pt ? 60 : -20), seg(t, .55, .63), 38, .3);
    C.spr({ k: l ? 'down' : 'guard', x: C.hx + (l ? (C.pt ? 90 : 170) * out3(seg(t, 1.46, pk)) : 0), y: C.gy, h: C.H, eye: t < 1.4 ? 'angry' : 'flat' });
    C.once('p', pk, () => C.s('poke', .7));
    if (t > pk && t < 1.98) C.sticker('จึ้ก', C.fx - (C.pt ? 110 : 150), C.gy - C.FH * .62, 40, { u: seg(t, pk, pk + .06), rot: -.1 });
    C.once('g', 1.95, () => { C.flash(.7); C.shake(32); C.s('ekill', .9); C.s('gush', .8); C.spurt(C.fx, C.gy - C.FH * .5, -Math.PI / 2, 5, 1700, 60); });
    if (t > 1.95) { C.jet('a', C.fx - 40, C.gy - C.FH * .5, -2.5, .3, 1300, 110); C.jet('b', C.fx + 40, C.gy - C.FH * .5, -.7, .3, 1300, 110); C.jet('c', C.fx, C.gy - C.FH * .7, -1.6, .3, 1500, 110); C.big('ฉูดดดด!', C.pt ? C.cx : C.fx + 300, C.gy - C.H * (C.pt ? 1.35 : 1.05), 110, { u: seg(t, 2, 2.1), rot: .1 + Math.sin(t * 30) * .03, fill: '#8ff6f0' }); }
  } },
  selfie: { nm: 'เซลฟี่คู่', d: 2.35, r: 0.3, f(t, C) {
    const sh = .62, hx = C.cx - (C.pt ? 130 : 150), fx = C.cx + (C.pt ? 190 : 230);
    const duo = () => { if (t > .35) C.vsign(C.cx + (C.pt ? 10 : 20), C.gy - C.H * .96, fx - 70, C.gy - C.H * .55, seg(t, .35, .47), .58); C.jet('j', fx + 10, C.gy - C.FH * .92, -Math.PI / 2 + .15, .4, 900, 90); C.foe({ x: fx, eye: t > .35 ? 'happy' : 'shock', rot: t > .35 ? -.05 : 0 }); C.spr({ k: 'phone', x: hx, y: C.gy, h: C.H, eye: 'flat', prop: 'phone' }); };
    if (t < .06) { C.arc(fx, C.gy - C.H * .5, C.H * .7, .2); }
    C.once('h', .03, () => { C.s('swordhit', .9); C.shake(18); C.spurt(fx, C.gy - C.FH * .6, -.6, 1.2, 1200, 24); });
    if (t < sh) { duo(); C.viewfinder(seg(t, .12, .2)); C.sticker('หนึ่ง สอง...', C.cx, C.vh * (C.pt ? .16 : .13), 46, { u: seg(t, .16, .24), rot: -.03 }); }
    else { C.once('f', sh, () => { C.flash(1.3); C.s('shutter', .8); });
      const u = back(seg(t, sh + .04, sh + .26)), W = C.pt ? 760 : 900, H = C.pt ? 800 : 640, c = C.ctx;
      c.save(); c.translate(C.cx, C.vh * (C.pt ? .44 : .47)); c.rotate(-.06 * u); c.scale(lerp(1.35, 1, u), lerp(1.35, 1, u));
      c.fillStyle = 'rgba(17,9,18,.4)'; c.fillRect(-W / 2 + 18, -H / 2 + 20, W, H); c.fillStyle = '#fffaf0'; c.fillRect(-W / 2, -H / 2, W, H); c.lineWidth = 6; c.strokeStyle = INK; c.strokeRect(-W / 2, -H / 2, W, H);
      const iw = W - 60, ih = H - 180; c.beginPath(); c.rect(-iw / 2, -H / 2 + 30, iw, ih); c.save(); c.clip(); const g = c.createLinearGradient(0, -H / 2, 0, ih / 2); g.addColorStop(0, '#ff9d3a'); g.addColorStop(1, '#ffd76a'); c.fillStyle = g; c.fillRect(-iw / 2, -H / 2 + 30, iw, ih);
      /* framed from the fingertips down, so the hand is never cropped */ const z = C.pt ? .96 : .9; c.scale(z, z); c.translate(-C.cx - 30, (-H / 2 + 56) / z - (C.gy - C.H * .96 - 372 * .58)); duo(); C.drops(1); c.restore(); c.stroke();
      C.txt('เพื่อนใหม่ ♥ ก่อนโดนฟัน 1 วิ', 0, H / 2 - 78, 54, { fill: INK, w: 700, max: W - 80 }); c.restore();
      if (t > 1.25) C.sticker('1 คนถูกใจ (No.37 กดเอง)', C.pt ? C.cx + 90 : C.cx + 640, C.vh * (C.pt ? .73 : .82), 42, { u: seg(t, 1.25, 1.35), rot: .07 }); C.once('l', 1.25, () => C.s('ting', .35)); C.noDrops = 1; }
  } } },
amb: {
  combo99: { nm: 'คอมโบ 99', d: 2.2, r: 0.4, f(t, C) {
    const end = 1.05, n = Math.min(99, Math.ceil(99 * Math.pow(seg(t, .02, end), 1.4))), on = t < end, j = on ? Math.sin(t * 95) : 0;
    const hx = C.cx - (C.pt ? 130 : 160), fx = C.cx + (C.pt ? 180 : 260);
    if (on) for (let e = 3; e > 0; e--) C.foe({ x: fx - 60 * e + R(-60, 60), y: C.gy - R(0, 90), rot: R(-.4, .4), a: .3, tint: '#8a3ae0' });
    C.foe({ x: fx + (on ? j * 70 - 60 : 0), rot: on ? j * .22 : 0, eye: on ? 'angry' : t < 1.5 ? 'smug' : 'shock' });
    C.spr({ k: 'guard', x: hx + (on ? R(-16, 16) : 0), y: C.gy - (on ? R(0, 24) : 0), h: C.H, rot: on ? R(-.16, .12) : 0, sx: on ? R(.88, 1.12) : 1, eye: on ? 'shock' : 'flat' });
    if (on) { C.tk = (C.tk || 0) + C.dt; if (C.tk > .075) { C.tk = 0; C.star(hx + R(-90, 90), C.gy - R(90, C.H * .9), R(50, 95)); C.spurt(hx, C.gy - R(120, 380), Math.PI + R(-.9, .9), .7, 1000, 5); C.s('poke', .5, R(.8, 1.4)); C.shake(9); } }
    C.big(n + ' HITS!', C.pt ? C.cx : C.cx - 30, C.vh * (C.pt ? .16 : .14), C.pt ? 170 : 160, { u: 1, rot: -.05 + (on ? R(-.02, .02) : 0), sc: on ? 1 + R(0, .08) : 1 });
    C.once('e', end, () => { C.flash(.7); C.s('sfdmg', .8); C.shake(24); });
    C.sticker('ดาเมจรวมทั้งหมด: 1', C.pt ? C.cx + 20 : C.cx + 60, C.vh * (C.pt ? .25 : .275), 52, { u: seg(t, 1.3, 1.4), rot: .03 }); C.once('w', 1.3, () => C.s('womp', .5));
    if (t > 1.6) C.bubble('แค่นี้เหรอครับ', hx - (C.pt ? 60 : 260), C.gy - C.H + (C.pt ? -50 : 50), seg(t, 1.6, 1.68), 42, .8);
  } },
  sprinkler: { nm: 'รดน้ำต้นไม้', d: 2.3, r: 0.3, f(t, C) {
    const hx = C.cx - (C.pt ? 60 : 110), sp = t < .1 ? 0 : 26 * (1 - .75 * seg(t, 1.3, 2)), a = C.spin = (C.spin || 0) + sp * C.dt, c = Math.cos(a);
    const G = C.pt ? [70, 190, 330, 600, 760, 850] : [150, 300, 470, 930, 1290, 1450]; G.forEach((x, i) => C.flower(x, C.gy + 22 + (i % 2) * 16, seg(t, .45 + i * .1, 1.35 + i * .1), i));
    C.foe({ x: C.cx + (C.pt ? 270 : 400), eye: t < 1 ? 'dot' : 'happy', flipT: 1 });
    C.once('h', .05, () => { C.arc(hx, C.gy - C.H * .55, C.H * .75, Math.PI + .3); C.shake(24); C.s('sfdmg', .9); C.s('whirl', .5); C.flash(.6); });
    C.spr({ k: 'guard', x: hx, y: C.gy, h: C.H, sx: t < .1 ? 1 : Math.abs(c) < .16 ? .16 : Math.abs(c), flip: c < 0, eye: 'swirl', rot: Math.sin(a * .5) * .06 });
    if (t > .1) { const r = C.gy - C.H * .72; for (const q of [0, Math.PI]) { const k = Math.cos(a + q); C.jet('s' + q, hx + k * 60, r, k > 0 ? -.55 : Math.PI + .55, .15, 500 + Math.abs(k) * 900, 95); } }
    if (t > .7) C.bubble('รดน้ำต้นไม้อยู่ครับ', C.pt ? C.cx - 90 : hx - 270, C.pt ? C.gy - C.H - 70 : C.gy - C.H + 10, seg(t, .7, .78), 44, .7);
    if (t > 1.35) { C.big('เขียวชอุ่ม', C.pt ? C.cx : C.cx + 60, C.vh * (C.pt ? .16 : .15), 130, { u: seg(t, 1.35, 1.47), rot: -.04, fill: '#c8ff8a' }); C.once('b', 1.35, () => C.s('ting', .5)); }
  } },
  crime: { nm: 'ที่เกิดเหตุ', d: 2.4, r: 0.45, f(t, C) {
    const x = C.cx - (C.pt ? 40 : 150), y = C.gy + (C.pt ? 10 : 30), fall = seg(t, 0, .2);
    C.once('h', .02, () => { C.s('sfdmg', .9); C.shake(20); C.flash(.7); });
    if (t < .2) { C.foe({ x: C.fx, eye: 'angry' }); C.spr({ k: 'guard', x: lerp(C.hx, x, fall), y: C.gy, h: C.H, rot: -1.5 * in3(fall), eye: 'shock' }); C.jet('j', lerp(C.hx, x, fall), C.gy - C.H * .6, -1.8, .5, 900, 120); return; }
    C.once('th', .2, () => { C.shake(22); C.s('boom', .6); C.flash(.5); });
    const pool = out3(seg(t, .22, 1.3)), c = C.ctx, k = { k: 'guard', x, y, h: C.H, rot: -Math.PI / 2 };
    c.save(); c.translate(x - 60, y - C.H * .5 + 40); C.pool(330 * pool, 120 * pool); c.restore();
    for (let i = 0; i < 12; i++) C.spr(Object.assign({}, k, { x: x + Math.cos(i / 12 * TAU) * 15, y: y + Math.sin(i / 12 * TAU) * 15, tint: '#fffdf2' })); for (let i = 0; i < 10; i++) C.spr(Object.assign({}, k, { x: x + Math.cos(i / 10 * TAU) * 7, y: y + Math.sin(i / 10 * TAU) * 7, tint: '#3a2036' }));
    C.spr(Object.assign({ eye: 'dead' }, k));
    C.foe({ x: C.cx + (C.pt ? 250 : 470), y: C.gy - (C.pt ? 270 : 20), s: C.pt ? .72 : .95, eye: t > 1.5 ? 'dot' : 'side', rot: Math.sin(t * 5) * .03 });
    if (t > .5 && t < 1.75) C.bubble('♪ ไม่รู้ ไม่เห็น~', C.cx + (C.pt ? 90 : 330), C.pt ? C.gy - 270 - C.FH * .72 - 70 : C.gy - C.FH - 70, seg(t, .5, .58), 40, .7);
    C.tag(x + (C.pt ? 190 : 260), y - (C.pt ? 10 : 40), seg(t, .42, .52)); C.once('tg', .42, () => C.s('tick', .6));
    const M = T('คนร้ายคือไอ้ตัวข้างๆ'), n = Math.floor(seg(t, .75, 1.5) * M.length); C.txt(M.slice(0, n), C.pt ? 60 : C.cx - 690, C.gy + (C.pt ? 120 : 95), C.fit(M, C.pt ? 72 : 60, C.pt ? C.vw - 130 : 560), { fill: '#5ff0ec', al: 'left', rot: -.02, w: 900, stroke: '#0a1450', sw: 12 });
    C.once('w', .75, () => C.s('type', .3)); C.once('ha', 1.55, () => { C.s('alert', .6); });
    if (t > 1.75) C.bubble('เฮ้ย!! ลบเดี๋ยวนี้!', C.cx + (C.pt ? 60 : 300), C.pt ? C.gy - 270 - C.FH * .72 - 70 : C.gy - C.FH - 70, seg(t, 1.75, 1.82), 46, .7);
    C.tape(seg(t, .26, .42));
  } },
  almost: { nm: 'ตายแล้ว (เกือบ)', d: 2.35, r: 0.3, f(t, C) {
    const k = seg(t, .12, .55), c = C.ctx;
    C.once('h', .02, () => { C.s('sfdmg', .9); C.shake(24); C.flash(.8); C.spurt(C.cx, C.gy - C.H * .7, -1.6, 2, 1300, 40); });
    C.foe({ x: C.cx + (C.pt ? 260 : 460), eye: t < 1.4 ? 'happy' : 'shock', a: 1 - .5 * k * (t < 1.4 ? 1 : 0) });
    C.jet('f', C.cx - (C.pt ? 90 : 200), C.gy - C.H * (t < 1.35 ? .72 : .98), -Math.PI / 2, .35, 760, 80);
    if (t < 1.35) C.spr({ k: 'kneel', x: C.cx - (C.pt ? 90 : 200), y: C.gy + 20, h: C.H * .78, eye: 'closed', rot: .05 }); else C.spr({ k: 'cool', x: C.cx - (C.pt ? 130 : 240), y: C.gy, h: C.H, eye: 'flat' });
    const y = C.vh * (C.pt ? .33 : .235), bh = 210, a = k; c.save(); c.globalAlpha = a; const g = c.createLinearGradient(0, y - bh / 2, 0, y + bh / 2); g.addColorStop(0, 'rgba(8,2,8,0)'); g.addColorStop(.25, 'rgba(8,2,8,.94)'); g.addColorStop(.75, 'rgba(8,2,8,.94)'); g.addColorStop(1, 'rgba(8,2,8,0)'); c.fillStyle = g; c.fillRect(-60, y - bh / 2, C.vw + 120, bh); c.restore();
    C.once('d', .2, () => C.s('doom', .8));
    C.txt('ตายแล้ว', C.cx + (t > 1.35 ? (C.pt ? 185 : 150) : 0), y, (C.pt ? 128 : 140) * (1 + .05 * seg(t, .12, 1.35)), { fill: ['#ff5a5a', '#8e0a1e'], a: k, w: 700 });
    if (t > 1.35) { C.once('s', 1.35, () => { C.shake(20); C.s('stamp', .9); C.s('sparry', .5); }); C.big('เกือบ', C.cx - (C.pt ? 285 : 330), y - 8, C.pt ? 120 : 135, { u: seg(t, 1.35, 1.44), rot: -.12, fill: '#ffe27a' }); }
    if (t > 1.62) C.bubble('ขอโทษครับ พูดไม่ครบ', C.pt ? C.cx - 20 : C.cx - 760, C.pt ? C.vh * .2 : C.gy - C.H + 140, seg(t, 1.62, 1.7), C.pt ? 42 : 38, C.pt ? .3 : .85);
  } },
  think: { nm: 'คิดนานไป', d: 2.6, r: 1.68, f(t, C) {
    const hit = 1.62, hx = C.cx - (C.pt ? 150 : 210), stop = t < hit, L = ['หลบซ้ายก็ได้...', 'หลบขวาก็ได้...', 'เย็นนี้กินอะไรดี'];
    const fx = stop ? hx + C.gap * (C.pt ? .62 : .66) + 3 * Math.sin(t * 2) : hx + C.gap * lerp(.5, .85, seg(t, hit, hit + .2));
    C.foe({ x: fx, rot: stop ? -.24 : -.05, y: C.gy - (stop ? 40 : 0), eye: stop ? 'angry' : 'smug' });
    const f = stop ? 0 : out3(seg(t, hit, hit + .35));
    C.spr({ k: 'guard', x: hx - f * (C.pt ? 40 : 120), y: C.gy, h: C.H, rot: -f * .34, eye: stop ? 'flat' : t < 2.05 ? 'shock' : 'closed' });
    if (stop) { const i = Math.min(2, (t / .5) | 0), tt = t - i * .5; C.thought(L[i], C.pt ? C.cx - 60 : hx - 260, C.pt ? C.gy - C.H - 210 : C.gy - C.H - 60, seg(tt, 0, .1), hx - 40, C.gy - C.H + 30, i === 2 ? C.art.bowl : 0); C.clock(C.pt ? C.vw - 150 : C.vw - 240, C.pt ? C.vh * .17 : C.vh * .22, t); if (!C['q' + i]) { C['q' + i] = 1; C.s('tick', .7, 1 - i * .1); } }
    C.once('h', hit, () => { C.flash(1); C.shake(34); C.s('sfdmg', 1); C.s('boom', .5); C.arc(hx + 40, C.gy - C.H * .6, C.H * .85, Math.PI + .4); C.spurt(hx, C.gy - C.H * .75, -2.2, 1.1, 1600, 56); });
    if (!stop) { C.jet('j', hx - f * 150, C.gy - C.H * .84, -2.1, .4, 1000, 90); C.big('ช้าไป!!', C.pt ? C.cx : C.cx + 60, C.vh * (C.pt ? .17 : .14), 170, { u: seg(t, hit, hit + .12), rot: -.07 }); C.sticker('คิดนานเกินไป 0.1 วิ', C.pt ? C.cx + 60 : C.cx + 200, C.vh * (C.pt ? .255 : .28), 46, { u: seg(t, 1.95, 2.05), rot: .05 }); }
  } },
  umbrella: { nm: 'แผลถลอก', d: 2.4, r: 0.3, f(t, C) {
    const hx = C.cx - (C.pt ? 190 : 250), fx = C.cx + (C.pt ? 210 : 260), o = back(seg(t, .72, .9)), top = C.gy - C.FH - 60;
    C.once('h', .03, () => { C.arc(hx, C.gy - C.H * .6, C.H * .8, Math.PI + .3); C.shake(24); C.s('sfdmg', .9); C.flash(.6); });
    C.umb = t > .82 ? { x: fx, y: top - 10, r: C.pt ? 235 : 270 } : 0;
    C.foe({ x: fx, eye: t < .5 ? 'smug' : t < .72 ? 'up' : 'flat' });
    C.spr({ k: 'cool', x: hx + 40, y: C.gy, h: C.H, eye: 'flat' });
    if (t > .3) { const p = seg(t, .3, .9); C.jet('w', hx - C.H * .13 + 40, C.gy - C.H * .99, -Math.PI / 2 + .3, .28, 620 + 700 * p, 60 + 130 * p); C.once('g', .5, () => C.s('gush', .7)); }
    if (t > .68) { C.umbrella(fx, top, C.pt ? 235 : 270, o); C.once('u', .72, () => C.s('eswish', .6, .7)); }
    if (t > 1.0 && (C.pt || t < 1.62)) C.bubble('แผลถลอกครับ', C.pt ? C.cx - 170 : hx - 250, C.pt ? C.gy - C.H - 60 : C.gy - C.H + 40, seg(t, 1.05, 1.13), 46, .62);
    if (t > 1.62) { C.big('ฝนตก', C.pt ? C.cx - 90 : C.cx - 530, C.vh * (C.pt ? .15 : .28), 140, { u: seg(t, 1.62, 1.72), rot: -.06 }); C.sticker('(หมึกล้วน ไม่ทราบที่มา)', C.pt ? C.cx + 40 : C.cx - 510, C.vh * (C.pt ? .225 : .42), 40, { u: seg(t, 1.8, 1.88), rot: .03 }); }
  } } } };

/* =============== sound: game samples through opt.smp, small jokes made in code =============== */
function Synth(ac, mute) {
  const N = (d, v, f, type, at, f2) => { const a = ac(); if (!a) return; const t = a.currentTime + (at || 0), b = a.createBuffer(1, a.sampleRate * d | 0, a.sampleRate), c = b.getChannelData(0); for (let i = 0; i < c.length; i++) c[i] = Math.random() * 2 - 1; const s = a.createBufferSource(), g = a.createGain(), q = a.createBiquadFilter(); s.buffer = b; q.type = type || 'bandpass'; q.frequency.setValueAtTime(f, t); if (f2) q.frequency.exponentialRampToValueAtTime(f2, t + d); q.Q.value = 1.2; g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + d); s.connect(q).connect(g).connect(a.destination); s.start(t); };
  const O = (f, f2, d, v, ty, at) => { const a = ac(); if (!a) return; const t = a.currentTime + (at || 0), o = a.createOscillator(), g = a.createGain(); o.type = ty || 'sine'; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2 || f, t + d); g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(v, t + .01); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g).connect(a.destination); o.start(t); o.stop(t + d + .02); };
  const S = { squeak: v => { O(1250, 2300, .09, v * .2, 'square'); O(2100, 1100, .16, v * .2, 'square', .11); }, gush: v => { N(.9, v * .5, 700, 'bandpass', 0, 2600); O(120, 60, .5, v * .3); }, whistle: v => O(700, 2600, .62, v * .3), ting: v => { O(2093, 2093, .5, v * .3, 'triangle'); O(3136, 3136, .6, v * .25, 'triangle', .07); },
    type: v => N(.03, v, 2600), poke: (v, r) => O(300 * (r || 1), 90, .07, v * .5, 'triangle'), shutter: v => { N(.04, v * .7, 3200); N(.06, v * .6, 1800, 'bandpass', .07); }, womp: v => { O(330, 300, .2, v * .3, 'sawtooth'); O(247, 160, .5, v * .3, 'sawtooth', .2); }, whirl: v => { for (let i = 0; i < 8; i++) N(.09, v * .4, 900 + i * 60, 'bandpass', i * .13); },
    tick: (v, r) => { O(1500 * (r || 1), 900, .04, v * .4, 'square'); }, doom: v => { O(65, 62, 1.1, v * .6); O(98, 97, 1.1, v * .3, 'triangle'); }, stamp: v => { O(110, 45, .2, v * .8); N(.08, v * .6, 900); }, rip: v => N(.3, v * .7, 1600, 'highpass', 0, 5200), splash: v => N(.18, v * .5, 500, 'lowpass', 0, 200) };
  return (n, v, r) => { if (!mute() && S[n]) try { S[n](v, r); } catch (e) {} return !!S[n]; };
}

/* =============== the stage =============== */
function XCut(host, opt, done) {
  const cv = document.createElement('canvas'), ctx = cv.getContext('2d'), kind = opt.kind, sceneKey = opt.scene || bag(kind, Object.keys(SCENES[kind])), SC = SCENES[kind][sceneKey], art = opt.art;
  cv.className = 'xcut'; cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;z-index:50;touch-action:none'; host.appendChild(cv);
  const W = host.clientWidth, H = host.clientHeight, dpr = Math.min(opt.dpr || 1.5, devicePixelRatio || 1); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const pt = W < H * 1.05, u = pt ? Math.min(W / 900, H / 1500) : Math.min(W / 1500, H / 900), vw = W / u, vh = H / u;
  const smp = opt.smp || (() => 0), syn = Synth(opt.ac || (() => 0), opt.mute || (() => 0));
  const C = { ctx, art, pt, vw, vh, cx: vw / 2, H: pt ? 540 : 400, gy: pt ? vh - 370 : vh * .8, dt: 0 };
  C.FH = C.H * (SIZE[opt.foe] || 1); C.gap = pt ? 420 : 560; C.hx = C.cx - C.gap / 2 - (pt ? 10 : 20); C.fx = C.cx + C.gap / 2;
  let t = 0, phase = 'in', shake = 0, flash = 0, doneOnce = {}, drops = [], arcs = [], stars = [], jets = {}, dead = 0, raf = 0, last = 0, snap = null, tOut = 0, want = 0;
  const decal = document.createElement('canvas'); decal.width = Math.ceil(vw); decal.height = 260; const dc = decal.getContext('2d');
  const tints = opt.tints || (opt.tints = {});
  const tinted = (k, col) => { const id = k + col; if (tints[id]) return tints[id]; const im = art.ink[k], c = document.createElement('canvas'); c.width = im.width >> 1; c.height = im.height >> 1; const x = c.getContext('2d'); x.drawImage(im, 0, 0, c.width, c.height); x.globalCompositeOperation = 'source-in'; x.fillStyle = col; x.fillRect(0, 0, c.width, c.height); return tints[id] = c; };
  C.s = (n, v, r) => { if (!syn(n, v, r)) smp(n, v, r || 1); };
  C.once = (k, at, fn) => { if (!doneOnce[k] && C.t >= at) { doneOnce[k] = 1; fn(); } };
  C.shake = n => { shake = Math.max(shake, opt.calm ? n * .25 : n); }; C.flash = n => { flash = Math.max(flash, opt.calm ? n * .4 : n); };

  /* ---- figures ---- */
  function eyes(k, ty, w, h) { const E = EYE[k]; if (!E) return; const x = (E[0] - .5) * w, y = (E[1] - .5) * h, s = h * .021 * (E[2] || 1), one = E[3], c = ctx; c.save(); c.translate(x, y); c.lineCap = 'round'; c.lineJoin = 'round';
    const P = one ? [[0, 1.9]] : [[-1.25, 1], [1.25, 1]];
    if (one) { c.fillStyle = INK; c.beginPath(); c.arc(0, 0, s * 2.35, 0, TAU); c.fill(); }
    for (const [ox, m] of P) { const r = s * m; c.save(); c.translate(ox * s, 0); c.fillStyle = '#fffdf2'; c.strokeStyle = '#fffdf2'; c.lineWidth = Math.max(2, r * .5);
      const ball = (rr, px, py, pr) => { c.beginPath(); c.arc(0, 0, rr, 0, TAU); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(px, py, pr, 0, TAU); c.fill(); }, ln = (...q) => { c.beginPath(); q.forEach((p, i) => i ? c.lineTo(p[0] * r, p[1] * r) : c.moveTo(p[0] * r, p[1] * r)); c.stroke(); };
      if (ty === 'shock') ball(r * 1.35, R(-.12, .12) * r, R(-.12, .12) * r, r * .28); else if (ty === 'dot') ball(r * .95, 0, 0, r * .4); else if (ty === 'up') ball(r * 1.05, 0, -r * .55, r * .38); else if (ty === 'side') ball(r * 1.05, r * .55, -r * .2, r * .4);
      else if (ty === 'dead') { ln([-.8, -.8], [.8, .8]); ln([.8, -.8], [-.8, .8]); } else if (ty === 'happy') ln([-.9, .4], [0, -.6], [.9, .4]); else if (ty === 'closed') ln([-.9, -.1], [0, .35], [.9, -.1]); else if (ty === 'sleep') ln([-.9, .1], [.9, .1]);
      else if (ty === 'flat') { c.beginPath(); c.arc(0, 0, r, 0, Math.PI); c.closePath(); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(0, r * .3, r * .32, 0, TAU); c.fill(); }
      else if (ty === 'smug') { c.beginPath(); c.arc(0, 0, r, .1, Math.PI + .1); c.closePath(); c.fill(); c.fillStyle = INK; c.beginPath(); c.arc(-r * .3, r * .35, r * .3, 0, TAU); c.fill(); }
      else if (ty === 'angry' && one) { c.beginPath(); c.arc(0, 0, r, -.15, Math.PI + .15); c.closePath(); c.fill(); c.fillStyle = RED; c.beginPath(); c.arc(0, r * .32, r * .34, 0, TAU); c.fill(); } else if (ty === 'angry') { const d = one ? 0 : ox < 0 ? 1 : -1; c.beginPath(); c.moveTo(-r * 1.1, -r * .55 * d); c.lineTo(r * 1.1, r * .55 * d); c.lineTo(r * .7, r * .95); c.lineTo(-r * .7, r * .95); c.closePath(); c.fill(); }
      else if (ty === 'swirl') { c.beginPath(); for (let i = 0; i < 26; i++) { const a = i * .5 + t * 14, q = i / 26 * r * 1.35; i ? c.lineTo(Math.cos(a) * q, Math.sin(a) * q) : c.moveTo(0, 0); } c.lineWidth = r * .3; c.stroke(); }
      c.restore(); }
    c.restore(); }
  C.spr = o => { const im = o.tint ? tinted(o.k, o.tint) : art.ink[o.k]; if (!im) return; const h = o.h, w = h * im.width / im.height, c = ctx, sy = o.sy || 1; c.save(); if (o.a != null) c.globalAlpha *= clamp(o.a, 0, 1); c.translate(o.x, o.y - h * sy / 2); if (o.rot) c.rotate(o.rot); c.scale((o.sx || 1) * (o.flip ? -1 : 1), sy);
    if (o.half) { c.beginPath(); const y = h * .04; if (o.half === 'top') { c.moveTo(-w, -h); c.lineTo(w, -h); c.lineTo(w, y - 22); c.lineTo(-w, y + 22); } else { c.moveTo(-w, y + 22); c.lineTo(w, y - 22); c.lineTo(w, h); c.lineTo(-w, h); } c.clip(); }
    if (o.ol) { const L = tinted(o.k, PAPER); for (let i = 0; i < 10; i++) c.drawImage(L, -w / 2 + Math.cos(i * .6283) * o.ol, -h / 2 + Math.sin(i * .6283) * o.ol, w, h); }
    c.drawImage(im, -w / 2, -h / 2, w, h); if (o.eye && o.half !== 'bot') eyes(o.k, o.eye, w, h);
    if (o.prop === 'rice') { const s = h * .043; c.translate((.335 - .5) * w, (.205 - .5) * h); c.rotate(.15); c.beginPath(); c.moveTo(0, -s); c.quadraticCurveTo(s * 1.3, s * .5, s * .8, s * .85); c.lineTo(-s * .8, s * .85); c.quadraticCurveTo(-s * 1.3, s * .5, 0, -s); c.fillStyle = '#fffdf2'; c.fill(); c.lineWidth = s * .14; c.strokeStyle = INK; c.stroke(); c.fillStyle = INK; c.fillRect(-s * .38, s * .1, s * .76, s * .75); }
    if (o.prop === 'phone') { const s = h * .045; c.translate((.375 - .5) * w, (.262 - .5) * h); c.rotate(.3); c.fillStyle = INK; c.fillRect(-s * .7, -s * 1.1, s * 1.4, s * 2.2); const g = c.createLinearGradient(0, -s, 0, s); g.addColorStop(0, '#eaffff'); g.addColorStop(1, '#5fe6ff'); c.fillStyle = g; c.fillRect(-s * .55, -s * .92, s * 1.1, s * 1.8); }
    c.restore(); };
  C.foe = o => { const h = C.FH * (o.s || 1), hv = HOVER[opt.foe] ? h * .12 + Math.sin(t * 6) * 8 : 0; C.spr(Object.assign({ k: opt.foe, h }, o, { y: (o.y == null ? C.gy : o.y) - (o.sy && o.sy < .8 ? 0 : hv) })); };

  /* ---- ink blood: outline pass, colour pass, wet highlight; big drops leave stains on the ground ---- */
  C.spurt = (x, y, a, sp, v, n, sz) => { n = opt.calm ? Math.ceil(n * .5) : n; for (let i = 0; i < n && drops.length < 340; i++) { const q = a + R(-.5, .5) * sp, w = v * R(.35, 1.05); drops.push({ x: x + R(-8, 8), y: y + R(-8, 8), vx: Math.cos(q) * w, vy: Math.sin(q) * w, r: (Math.random() < .12 ? R(11, 19) : R(2.5, 8)) * (sz || 1) }); } };
  C.jet = (k, x, y, a, sp, v, rate) => { jets[k] = (jets[k] || 0) + rate * .8 * C.dt * (opt.calm ? .5 : 1); const pulse = .82 + .18 * Math.sin(t * 24); while (jets[k] >= 1) { jets[k]--; if (drops.length > 340) break; const q = a + (Math.sin(t * 11) * .28 + R(-.03, .03)) * sp, w = v * R(.985, 1.01) * pulse; drops.push({ x, y, vx: Math.cos(q) * w, vy: Math.sin(q) * w, r: R(9, 13), j: k, age: 0, br: sp }); } };
  function stain(x, r) { const y = 40 + R(0, 130); dc.fillStyle = Math.random() < .3 ? SPL_H : SPL; dc.globalAlpha = .95; dc.beginPath(); dc.ellipse(x, y, r * R(1.4, 2.6), r * R(.35, .6), 0, 0, TAU); dc.fill(); }
  function moveDrops(dt) { const G = 2300; for (let i = drops.length - 1; i >= 0; i--) { const d = drops[i]; d.age = (d.age || 0) + dt; if (d.j && d.age > .15) { /* the stream breaks up into drops */ const v = Math.hypot(d.vx, d.vy) * (.12 + d.br * .28); d.j = 0; d.vx += R(-v, v); d.vy += R(-v, v) * .7; d.r = Math.random() < .16 ? R(10, 16) : R(3, 9); if (drops.length < 330) drops.push({ x: d.x, y: d.y, vx: d.vx + R(-v, v), vy: d.vy + R(-v, v), r: R(2, 5) }); } d.vy += G * dt; d.x += d.vx * dt; d.y += d.vy * dt; const U = C.umb; if (U && d.vy > 0) { const q = (d.x - U.x) / U.r; if (Math.abs(q) < 1 && d.y > U.y - Math.sqrt(1 - q * q) * U.r * .62 && d.y < U.y + 60) { d.vy = -R(120, 330); d.vx = q * 420 + R(-60, 60); d.r *= .7; } }
    if (d.y > C.gy + 8 && d.vy > 0) { stain(d.x, d.r); drops.splice(i, 1); } else if (d.x < -200 || d.x > vw + 200 || d.r < 2) drops.splice(i, 1); } }
  C.clear = () => { drops.length = 0; };
  /* liquid look: drops of one jet that are still close together join into a ribbon; free drops are tapered teardrops */
  C.drops = () => { const c = ctx; c.lineCap = 'round'; const last = {}, seg2 = []; for (const d of drops) { if (!d.j) continue; const p = last[d.j]; last[d.j] = d; if (p) { const m = Math.hypot(d.x - p.x, d.y - p.y); if (m < 130) seg2.push([p, d, Math.min(p.r, d.r) * 1.55]); } }
    for (const [col, g] of [[SPL_D, 4], [SPL, 0]]) { c.fillStyle = c.strokeStyle = col; for (const [p, d, w] of seg2) { c.lineWidth = w * 1.3 + g * 2; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(d.x, d.y); c.stroke(); }
      c.beginPath(); for (const d of drops) { const v = Math.hypot(d.vx, d.vy) || 1, ux = d.vx / v, uy = d.vy / v, r = d.r + g * .8, l = Math.min(r * 4.2, r + v * .03), a = Math.atan2(uy, ux); c.moveTo(d.x - ux * l, d.y - uy * l); c.arc(d.x, d.y, r, a - 1.9, a + 1.9); c.closePath(); } c.fill(); }
    /* wet highlight, and every few drops a little star: this is star ink */ c.fillStyle = '#e8fffb'; c.beginPath(); for (const d of drops) if (!d.j && d.r > 6) { c.moveTo(d.x + d.r * .1, d.y - d.r * .3); c.arc(d.x - d.r * .3, d.y - d.r * .3, d.r * .3, 0, TAU); } c.fill();
    for (let i = 0; i < drops.length; i += 16) { const d = drops[i]; if (d.j) continue; const z = 11 + d.r; c.beginPath(); for (let j = 0; j < 10; j++) { const a = j / 10 * TAU + t * 8 + d.r, q = j % 2 ? z * .45 : z; c.lineTo(d.x + Math.cos(a) * q, d.y + Math.sin(a) * q); } c.closePath(); c.fillStyle = '#fff7a0'; c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke(); }
    c.strokeStyle = '#e8fffb'; c.lineWidth = 5; for (const [p, d] of seg2) { c.beginPath(); c.moveTo(p.x - 4, p.y); c.lineTo(d.x - 4, d.y); c.stroke(); } };
  C.column = (x, y0, y1, w) => { const c = ctx, n = 16, side = (s, g) => { const P = []; for (let i = 0; i <= n; i++) { const q = i / n, y = lerp(y0, y1, q); P.push([x + s * (w * (.62 + .38 * Math.abs(q - .5) * 2) + g + Math.sin(q * 15 + t * 30 + s) * 7), y]); } return P; };
    for (const [col, g] of [[SPL_D, 7], [0, 0]]) { const L = side(-1, g), Q = side(1, g).reverse(); if (col) c.fillStyle = col; else { const G = c.createLinearGradient(x - w, 0, x + w, 0); G.addColorStop(0, '#2a58d8'); G.addColorStop(.35, '#b8fff6'); G.addColorStop(.6, SPL); G.addColorStop(1, '#2a58d8'); c.fillStyle = G; } c.beginPath(); [...L, ...Q].forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); }
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineCap = 'round'; for (let i = 0; i < 4; i++) { const q = (t * 2.2 + i * .27) % 1, y = lerp(y0, y1, q); c.lineWidth = 6; c.beginPath(); c.moveTo(x + Math.sin(i * 5) * w * .5, y); c.lineTo(x + Math.sin(i * 5) * w * .5, y + 46); c.stroke(); } };
  C.pool = (a, b) => { if (a < 4) return; const c = ctx; for (const [col, g] of [[SPL_D, 8], [SPL, 0]]) { c.fillStyle = col; c.beginPath(); for (let i = 0; i <= 120; i++) { const q = i / 120 * TAU, m = 1 + .13 * Math.sin(q * 5 + 1) + .07 * Math.sin(q * 9); c.lineTo(Math.cos(q) * (a * m + g), Math.sin(q) * (b * m + g)); } c.fill(); } c.strokeStyle = 'rgba(235,255,252,.85)'; c.lineWidth = 7; c.lineCap = 'round'; c.beginPath(); c.ellipse(0, 0, a * .8, b * .75, 0, 3.5, 4.5); c.stroke(); };

  /* ---- lettering, stickers, bubbles ---- */
  const font = (s, w) => `${w || 900} ${s}px ${FONT}`;
  C.txt = (s, x, y, size, o) => { s = T(s); o = o || {}; const c = ctx; c.save(); c.globalAlpha *= o.a == null ? 1 : o.a; c.translate(x, y); if (o.rot) c.rotate(o.rot); c.textAlign = o.al || 'center'; c.textBaseline = 'middle'; c.font = font(size, o.w); if (o.max) { const m = c.measureText(s).width; if (m > o.max) c.font = font(size * o.max / m, o.w); } if (o.stroke) { c.lineJoin = 'round'; c.lineWidth = o.sw; c.strokeStyle = o.stroke; c.strokeText(s, 0, 0); } if (Array.isArray(o.fill)) { const g = c.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, o.fill[0]); g.addColorStop(1, o.fill[1]); c.fillStyle = g; } else c.fillStyle = o.fill || CREAM; c.fillText(s, 0, 0); c.restore(); };
  /* big word: thick ink edge + the game's double echo (violet, cyan) */
  const over = [], later = f => (...a) => { if (C.direct) return f(...a); over.push(() => f(...a)); };
  C.big = later((s, x, y, size, o) => { s = T(s); const q = o.u; if (q <= 0) return; const c = ctx, k = lerp(2.3, 1, out3(q)) * (o.sc || 1); c.save(); c.font = font(size); let m = c.measureText(s).width; const mx = vw - 70; if (m > mx) { size *= mx / m; m = mx; } x = clamp(x, m / 2 + (pt || y > 190 ? 30 : 370), vw - m / 2 - 30); c.translate(x, y); c.rotate(o.rot || 0); c.scale(k, k); c.globalAlpha *= clamp(q * 2, 0, 1); c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round';
    c.lineWidth = size * .17; for (const [d, col] of [[.12, VI], [.065, CY]]) { c.strokeStyle = c.fillStyle = col; c.strokeText(s, d * size, d * size); } c.strokeStyle = INK; c.strokeText(s, 0, 0); const g = c.createLinearGradient(0, -size * .5, 0, size * .5); g.addColorStop(0, '#fffdf2'); g.addColorStop(.55, o.fill || (kind === 'fs' ? '#ffe27a' : '#ffd0c0')); g.addColorStop(1, o.fill || (kind === 'fs' ? '#ffab1f' : '#ff7a6a')); c.fillStyle = g; c.fillText(s, 0, 0); c.restore(); });
  C.sticker = later((s, x, y, size, o) => { s = T(s); const q = o.u; if (q <= 0) return; const c = ctx, k = lerp(1.7, 1, back(q)); c.save(); c.font = font(size, 700); const w = Math.min(vw - 40, c.measureText(s).width + size * 1.1), h = size * 1.75; x = clamp(x, w / 2 + 20, vw - w / 2 - 20); c.translate(x, y); c.rotate(o.rot || 0); c.scale(k, k); c.fillStyle = INK; box(-w / 2 + 9, -h / 2 + 10, w, h); c.fill(); c.fillStyle = CREAM; box(-w / 2, -h / 2, w, h); c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); C.txt(s, 0, 2, size, { fill: INK, w: 700, max: w - size * .6 }); c.restore(); });
  function box(x, y, w, h) { const j = h * .09; ctx.beginPath(); ctx.moveTo(x + j, y); ctx.lineTo(x + w, y + j * .6); ctx.lineTo(x + w - j, y + h); ctx.lineTo(x, y + h - j * .6); ctx.closePath(); }
  /* tail = where the tail leaves the bubble (0 left .. 1 right) */
  C.bubble = later((s, x, y, q, size, tail) => { if (q <= 0) return; s = T(s); const c = ctx, k = back(q); tail = tail == null ? .5 : tail; c.save(); c.font = font(size, 700); const w = Math.min(vw - 50, c.measureText(s).width + size * 1.5), h = size * 1.95; x = clamp(x, w / 2 + 24, vw - w / 2 - 24); y = Math.max(y, h / 2 + (pt ? 150 : 20)); c.translate(x, y); c.scale(k, k); const X = -w / 2, Y = -h / 2, r = h * .46, tx = X + w * tail;
    const p = () => { c.beginPath(); c.moveTo(X + r, Y); c.lineTo(X + w - r, Y); c.arcTo(X + w, Y, X + w, 0, r); c.arcTo(X + w, Y + h, X + w - r, Y + h, r); c.lineTo(tx + 26, Y + h); c.lineTo(tx + 6 + (tail - .5) * 50, Y + h + 40); c.lineTo(tx - 20, Y + h); c.lineTo(X + r, Y + h); c.arcTo(X, Y + h, X, 0, r); c.arcTo(X, Y, X + r, Y, r); c.closePath(); };
    c.save(); c.translate(8, 9); p(); c.fillStyle = INK; c.fill(); c.restore(); p(); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 6; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); C.txt(s, 0, 2, size, { fill: INK, w: 700, max: w - size }); c.restore(); });
  C.thought = (s, x, y, q, hx, hy, im) => { if (q <= 0) return; const c = ctx, k = back(q), w = 450, h = im ? 240 : 170; x = clamp(x, w / 2 + 40, vw - w / 2 - 40); y = Math.max(y, h / 2 + 40); for (let i = 1; i < 4; i++) { const a = i / 4.2; c.beginPath(); c.arc(lerp(hx, x, a), lerp(hy, y + h * .4, a), 6 + i * 6, 0, TAU); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); }
    c.save(); c.translate(x, y); c.scale(k, k); const B = 15, pts = []; for (let i = 0; i < B; i++) { const a = i / B * TAU; pts.push([Math.cos(a) * w * .43, Math.sin(a) * h * .4]); } c.strokeStyle = INK; c.lineWidth = 12; for (const p of pts) { c.beginPath(); c.arc(p[0], p[1], 48, 0, TAU); c.stroke(); } c.fillStyle = '#fffaf0'; for (const p of pts) { c.beginPath(); c.arc(p[0], p[1], 48, 0, TAU); c.fill(); } c.beginPath(); c.ellipse(0, 0, w * .45, h * .45, 0, 0, TAU); c.fill(); if (im) { const bh = 150, bw = bh * im.width / im.height; c.drawImage(im, -bw / 2, -h / 2 - 8, bw, bh); } C.txt(s, 0, im ? h * .3 : 0, 46, { fill: INK, w: 700, max: w }); c.restore(); };
  /* the size at which s fits in max (other languages are longer than Thai) */
  C.fit = (s, size, max) => { ctx.save(); ctx.font = font(size); const m = ctx.measureText(s).width; ctx.restore(); return m > max ? size * max / m : size; };
  C.wall = (s, n, o) => { const c = ctx, W = s.split(' '); c.save(); c.globalAlpha *= o.a; let size = o.size, lh, L, y = o.y, cnt = 0;
    for (; ; size *= .93) { c.font = font(size); lh = size * 1.34; L = []; let line = '', wide = 0; for (const wd of W) { wide = Math.max(wide, c.measureText(wd).width); const nx = line ? line + ' ' + wd : wd; if (c.measureText(nx).width > o.w && line) { L.push(line); line = wd; } else line = nx; } L.push(line); if (size < 34 || L.length * lh <= o.h && wide <= o.w) break; } c.restore();
    for (const l of L) { const m = clamp(n - cnt, 0, l.length); if (m > 0) { let k = m; while (k < l.length && /[\u0E31\u0E34-\u0E3A\u0E47-\u0E4E]/.test(l[k])) k++; const a = l.slice(0, k); C.txt(a, o.x + 6, y + 7, size, { al: 'left', fill: INK, a: o.a }); C.txt(a, o.x, y, size, { al: 'left', fill: ['#fffaf0', '#ffd98a'], a: o.a, stroke: '#110912', sw: 12 }); } cnt += l.length + 1; y += lh; } };

  /* ---- props ---- */
  C.arc = (x, y, r, a) => arcs.push({ x, y, r, a, t: 0 });
  C.star = (x, y, r) => stars.push({ x, y, r, t: 0, a: R(0, 6) });
  function fxDraw(dt) { const c = ctx; for (let i = arcs.length - 1; i >= 0; i--) { const A = arcs[i]; A.t += dt; const q = A.t / .24; if (q >= 1) { arcs.splice(i, 1); continue; } const s = out3(Math.min(1, q * 1.7)), w = A.r * .3 * (1 - q * q); c.save(); c.translate(A.x, A.y); c.rotate(A.a); const g = c.createLinearGradient(-A.r, 0, A.r, 0); g.addColorStop(0, '#9b5cff'); g.addColorStop(.3, '#3df0ff'); g.addColorStop(.62, '#fffdf0'); g.addColorStop(1, '#fff'); for (const [k, f] of [[1.32, INK], [1, g]]) { c.beginPath(); const N = 22, a0 = -1.35, a1 = lerp(a0, 1.35, s), rr = A.r; for (let j = 0; j <= N; j++) { const th = lerp(a0, a1, j / N); c.lineTo(Math.sin(th) * rr * 1.25, -Math.cos(th) * rr * .55 + rr * .4); } for (let j = N; j >= 0; j--) { const th = lerp(a0, a1, j / N), e = Math.sin(j / N * Math.PI) * w * k; c.lineTo(Math.sin(th) * (rr * 1.25 - e * .4), -Math.cos(th) * rr * .55 + rr * .4 + e); } c.closePath(); c.fillStyle = f; c.fill(); } c.restore(); }
    for (let i = stars.length - 1; i >= 0; i--) { const S = stars[i]; S.t += dt; if (S.t > .13) { stars.splice(i, 1); continue; } c.save(); c.translate(S.x, S.y); c.rotate(S.a); c.beginPath(); for (let j = 0; j < 16; j++) { const q = j / 16 * TAU, r = S.r * (j % 2 ? .45 : R(.85, 1.1)); c.lineTo(Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); const g = c.createRadialGradient(0, 0, 0, 0, 0, S.r); g.addColorStop(0, '#fff'); g.addColorStop(1, '#ffd24a'); c.fillStyle = g; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.restore(); } }
  /* scuffle cloud: hatched puffs, elbows and swords sticking out */
  const PF = Array.from({ length: 13 }, (_, i) => [Math.cos(i / 13 * TAU) * R(.55, .9), Math.sin(i / 13 * TAU) * R(.4, .62), R(.28, .44), R(0, 6)]);
  C.puffs = (x, y, t) => { const s = 250 * back(seg(t, .16, .4)), c = ctx; if (t < .16) return; c.save(); c.translate(x, y - s * .42); const pos = PF.map(p => [p[0] * s + Math.sin(t * 40 + p[3]) * 9, p[1] * s + Math.cos(t * 34 + p[3]) * 9, p[2] * s]);
    c.fillStyle = INK; for (const p of pos) { c.beginPath(); c.arc(p[0], p[1], p[2] + 7, 0, TAU); c.fill(); } const g = c.createLinearGradient(0, -s, 0, s * .7); g.addColorStop(0, '#fffaf0'); g.addColorStop(.7, '#f3d9b0'); g.addColorStop(1, '#d9a768'); c.fillStyle = g; for (const p of pos) { c.beginPath(); c.arc(p[0], p[1], p[2], 0, TAU); c.fill(); } c.beginPath(); c.ellipse(0, 0, s * .7, s * .5, 0, 0, TAU); c.fill();
    c.strokeStyle = INK; c.lineWidth = 5; c.lineCap = 'round'; for (const p of pos) { c.beginPath(); c.arc(p[0], p[1], p[2] * .62, p[3] + t * 5, p[3] + t * 5 + 1.7); c.stroke(); } c.restore();
    for (const [i, k, f] of [[0, 'guard', 0], [1, opt.foe, 0], [2, 'cool', 1]]) { const a = Math.floor(t * 14 + i * 2.1) * 2.4 + i * 2; c.save(); c.beginPath(); c.rect(x - 900, y - 900, 1800, 1000); c.translate(x + Math.cos(a) * s * .62, y - s * .4 + Math.sin(a) * s * .3); c.beginPath(); c.arc(0, 0, s * .5, 0, TAU); c.clip(); C.spr({ k, x: 0, y: C.H * .32, h: C.H * .7, rot: a, flip: f, eye: i === 1 ? 'shock' : 'angry' }); c.restore(); } };
  C.twinkle = (x, y, q) => { const c = ctx, s = 120 * Math.sin(q * Math.PI); c.save(); c.translate(x, y); c.rotate(q); for (const [k, f] of [[1.18, INK], [1, 0]]) { c.beginPath(); for (let j = 0; j < 8; j++) { const a = j / 8 * TAU, r = j % 2 ? s * .2 : s; c.lineTo(Math.cos(a) * r * k + 0, Math.sin(a) * r * k); } c.closePath(); if (f) c.fillStyle = f; else { const g = c.createRadialGradient(0, 0, 0, 0, 0, s + 1); g.addColorStop(0, '#fff'); g.addColorStop(1, '#7ff0ff'); c.fillStyle = g; } c.fill(); } c.restore(); };
  /* raised arm with the V-sign: drawn BEFORE the actors, so it never covers a face. (x,y) = wrist, (sx,sy) = shoulder */
  C.vsign = (x, y, sx, sy, q, s) => { const c = ctx, k = back(q), wy = lerp(sy, y, k), wx = lerp(sx, x, k), H = vHand(); c.save(); c.lineCap = 'round'; for (const [col, g] of [[PAPER, 14], [INK, 0]]) { c.strokeStyle = c.fillStyle = col; c.beginPath(); c.moveTo(wx - 34 * s - g / 2, wy - 4 - g / 2); c.lineTo(wx + 34 * s + g / 2, wy - 4 - g / 2); c.lineTo(sx + 58 * s + g / 2, sy); c.lineTo(sx - 58 * s - g / 2, sy); c.fill(); }
    c.translate(wx, wy); c.rotate(Math.sin(t * 9) * .05); c.scale(s, s); c.drawImage(H, -140, -372, 280, 440); c.fillStyle = INK; c.beginPath(); c.roundRect(-42, -6, 84, 60, 10); c.fill(); c.strokeStyle = PAPER; c.lineWidth = 5; c.beginPath(); c.moveTo(-32, 12); c.lineTo(32, 12); c.stroke(); c.restore(); };
  C.viewfinder = q => { if (q <= 0) return; const c = ctx, m = pt ? 60 : 90, x0 = m, y0 = pt ? vh * .21 : 150, x1 = vw - m, y1 = C.gy + 60, l = 90; c.save(); c.globalAlpha *= q; c.lineWidth = 14; c.strokeStyle = INK; for (const w of [14, 6]) { c.lineWidth = w; c.strokeStyle = w > 10 ? INK : '#fffdf2'; for (const [x, y, dx, dy] of [[x0, y0, 1, 1], [x1, y0, -1, 1], [x0, y1, 1, -1], [x1, y1, -1, -1]]) { c.beginPath(); c.moveTo(x + dx * l, y); c.lineTo(x, y); c.lineTo(x, y + dy * l); c.stroke(); } } c.restore(); };
  C.flower = (x, y, q, i) => { if (q <= 0) return; const c = ctx, h = (150 + (i * 47) % 90) * out3(seg(q, 0, .7)), b = back(seg(q, .55, 1)), sw = Math.sin(t * 4 + i) * 8; c.save(); c.translate(x, y); c.lineCap = 'round'; for (const [col, w] of [[INK, 17], ['#3f9a3a', 9]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(sw * 2, -h * .5, sw, -h); c.stroke(); }
    for (const d of [-1, 1]) { const k = out3(seg(q, .3, .7)); c.save(); c.translate(sw * .8, -h * (d < 0 ? .35 : .5)); c.scale(d * k, k); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(26, -40, 72, -30); c.quadraticCurveTo(50, 6, 0, 0); c.fillStyle = '#62c34a'; c.fill(); c.lineWidth = 5; c.strokeStyle = INK; c.stroke(); c.beginPath(); c.moveTo(6, -4); c.lineTo(52, -24); c.lineWidth = 3; c.stroke(); c.restore(); }
    if (b > 0) { c.translate(sw, -h); c.scale(b, b); const col = ['#ffd23d', '#ff9ac8', '#ffb347'][i % 3]; for (const g of [7, 0]) for (let j = 0; j < 11; j++) { c.save(); c.rotate(j / 11 * TAU + .1); c.beginPath(); c.ellipse(0, -44, 13 + g * .6, 25 + g * .8, 0, 0, TAU); c.fillStyle = g ? INK : j % 2 ? col : '#fff0b0'; c.fill(); c.restore(); } c.beginPath(); c.arc(0, 0, 27, 0, TAU); c.fillStyle = '#6b3a1c'; c.fill(); c.lineWidth = 6; c.strokeStyle = INK; c.stroke(); c.fillStyle = '#fffdf2'; for (const d of [-9, 9]) { c.beginPath(); c.arc(d, -3, 4.5, 0, TAU); c.fill(); } c.strokeStyle = '#fffdf2'; c.lineWidth = 3.5; c.beginPath(); c.arc(0, 4, 8, .3, 2.84); c.stroke(); } c.restore(); };
  C.tag = (x, y, q) => { if (q <= 0) return; const c = ctx, k = back(q); c.save(); c.translate(x, y); c.scale(k, k); c.beginPath(); c.moveTo(-58, 0); c.lineTo(-34, -118); c.lineTo(34, -118); c.lineTo(58, 0); c.closePath(); const g = c.createLinearGradient(0, -118, 0, 0); g.addColorStop(0, '#fff07a'); g.addColorStop(1, '#ffb71f'); c.fillStyle = INK; c.save(); c.translate(9, 8); c.fill(); c.restore(); c.fillStyle = g; c.fill(); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); C.txt('−1', 0, -54, 68, { fill: INK }); c.restore(); };
  C.tape = q => { if (q <= 0) return; const c = ctx; for (const [y0, rot, d] of pt ? [[vh * .245, -.09, 1]] : [[vh * .2, -.05, 1]]) { c.save(); c.translate(C.cx, y0); c.rotate(rot); const w = vw * 1.3, x0 = d > 0 ? -w / 2 : w / 2 - w * out3(q); c.beginPath(); c.rect(x0, -40, w * out3(q), 80); c.clip(); const g = c.createLinearGradient(0, -36, 0, 36); g.addColorStop(0, '#fff07a'); g.addColorStop(1, '#ffc21f'); c.fillStyle = INK; c.fillRect(-w / 2, -40, w, 80); c.fillStyle = g; c.fillRect(-w / 2, -34, w, 68); for (let x = -w / 2, i = 0; x < w / 2; x += 430, i++) { c.fillStyle = INK; for (let j = 0; j < 3; j++) { c.beginPath(); c.moveTo(x + j * 40, 34); c.lineTo(x + j * 40 + 34, -34); c.lineTo(x + j * 40 + 54, -34); c.lineTo(x + j * 40 + 20, 34); c.fill(); } C.txt(i % 2 ? 'ที่เกิดเหตุ' : 'ห้ามเหยียบ', x + 285, 2, 46, { fill: INK }); } c.restore(); } };
  C.umbrella = (x, y, r, o) => { const c = ctx, k = clamp(o, .06, 1.15); c.save(); c.translate(x, y); c.lineCap = 'round'; for (const [col, w] of [[INK, 18], ['#c98a4a', 8]]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, -r * .55); c.lineTo(0, 170); c.quadraticCurveTo(0, 208, 30, 204); c.stroke(); } c.scale(k, 1); const n = 6; for (let i = 0; i < n; i++) { const a0 = -Math.PI + i / n * Math.PI, a1 = a0 + Math.PI / n, X = a => -Math.cos(a + Math.PI) * r, x0 = -r + 2 * r * i / n, x1 = -r + 2 * r * (i + 1) / n, e = z => Math.sign(z) * Math.pow(Math.abs(z / r), .8) * r; const p = e(x0), s = e(x1); c.beginPath(); c.moveTo(0, -r * .62); c.quadraticCurveTo(p * .85, -r * .55, p, 10); c.quadraticCurveTo((p + s) / 2, -34, s, 10); c.quadraticCurveTo(s * .85, -r * .55, 0, -r * .62); c.closePath(); const g = c.createLinearGradient(0, -r * .6, 0, 20); g.addColorStop(0, i % 2 ? '#fffaf0' : '#7a2aa8'); g.addColorStop(1, i % 2 ? '#e8c890' : '#3a1250'); c.fillStyle = g; c.fill(); c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); } c.fillStyle = INK; c.fillRect(-6, -r * .72, 12, 34); c.restore(); };
  C.clock = (x, y, t) => { const c = ctx; c.save(); c.translate(x, y); c.rotate(.08); c.beginPath(); c.arc(8, 10, 92, 0, TAU); c.fillStyle = INK; c.fill(); c.beginPath(); c.arc(0, 0, 88, 0, TAU); c.fillStyle = '#fffaf0'; c.fill(); c.lineWidth = 10; c.strokeStyle = INK; c.stroke(); for (let i = 0; i < 12; i++) { c.save(); c.rotate(i / 12 * TAU); c.fillStyle = INK; c.fillRect(-3, -76, 6, i % 3 ? 10 : 18); c.restore(); } c.lineCap = 'round'; c.lineWidth = 9; c.beginPath(); c.moveTo(0, 0); c.lineTo(28, -30); c.stroke(); c.save(); c.rotate(Math.sin(t * 40) * .05 - .3); c.strokeStyle = RED; c.lineWidth = 6; c.beginPath(); c.moveTo(0, 14); c.lineTo(0, -66); c.stroke(); c.restore(); c.restore(); C.sticker('เวลาหยุด', x, y + 118, 34, { u: 1, rot: -.04 }); };

  /* ---- backdrop: a place of its own for every joke (bg.js); the still part is drawn once ---- */
  const BS = { vw, vh, sm: pt && vh < 1750, /* short phone: less sky, fewer extras */ gy: C.gy, cx: C.cx, pt, H: C.H, top: C.gy - C.H * 1.12, art }, bk = Math.min(1, u * dpr), paper = window.XBG.make(sceneKey, BS, bk), ground = window.XBG.ground(sceneKey, BS, bk);
  C.back = tt => { ctx.drawImage(paper, -30, -20, vw + 60, vh + 40); window.XBG.live(sceneKey, BS, ctx, tt); ctx.drawImage(ground, -30, C.gy - 20, vw + 60, vh - C.gy + 50); window.XBG.live(sceneKey, BS, ctx, tt, 1); };
  function ribbon() { const s = T(kind === 'fs' ? 'โจมตีก่อน!' : 'โดนซุ่ม!'), q = seg(t, .04, .14), c = ctx, sz = pt ? 50 : 46; c.save(); c.font = font(sz); const w = c.measureText(s).width + 90; c.translate(lerp(-w - 40, 0, out3(q)), pt ? 44 : 40); c.beginPath(); c.moveTo(-60, 0); c.lineTo(w, 0); c.lineTo(w - 34, 84); c.lineTo(-60, 84); c.closePath(); const rg = c.createLinearGradient(0, 0, w, 0); (kind === 'fs' ? ['#fff3b0', '#ffb020'] : ['#ff7a5a', '#d0143c']).forEach((x, i) => rg.addColorStop(i, x)); c.fillStyle = rg; c.fill(); c.lineWidth = 8; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); C.txt(s, 28, 42, sz, { al: 'left', fill: kind === 'fs' ? INK : '#fff6e0' }); c.restore(); }
  /* the result stays in one place and one look in every scene: the player always finds it at once */
  function result() { const at = SC.r, q = seg(t, at, at + .1); if (q <= 0) return; const s = T(kind === 'fs' ? 'ศัตรู HP −20%' : opt.safe ? 'รอดหวุดหวิด!' : 'HP −1'), c = ctx, sz = pt ? 66 : 58, k = lerp(2.2, 1, out3(q)); c.save(); c.font = font(sz); const w = c.measureText(s).width + 80, h = sz * 1.5; c.translate(C.cx, vh - h * .5 - (pt ? 70 : 30)); c.rotate(-.025); c.scale(k, k); c.globalAlpha *= clamp(q * 2, 0, 1); for (const [d, col] of [[14, VI], [8, CY], [0, 0]]) { box(-w / 2 + d, -h / 2 + d, w, h); if (col) c.fillStyle = col; else { const g = c.createLinearGradient(-w / 2, 0, w / 2, 0); (kind === 'fs' ? ['#fffbe8', '#ffe066', '#ffb020'] : ['#ff8a5a', '#ff3d4e', '#b0142c']).forEach((x, i) => g.addColorStop(i / 2, x)); c.fillStyle = g; } c.fill(); } c.lineWidth = 7; c.lineJoin = 'round'; c.strokeStyle = INK; c.stroke(); C.txt(s, 0, 3, sz, { fill: kind === 'fs' ? INK : '#fff3d6' }); c.restore(); }

  function scene(dt) { C.t = t; C.dt = dt; C.noDrops = 0; const c = ctx; c.save(); if (shake > .4) c.translate(R(-shake, shake), R(-shake, shake) * .7); shake *= Math.pow(.0008, dt); C.back(t); c.drawImage(decal, 0, C.gy - 10); SC.f(t, C); if (!C.noDrops) C.drops(); moveDrops(dt); for (const f of over) f(); over.length = 0; fxDraw(dt); c.restore(); ribbon(); result(); if (flash > .02) { c.fillStyle = `rgba(255,250,235,${Math.min(1, flash)})`; c.fillRect(-9, -9, vw + 18, vh + 18); flash *= Math.pow(.00001, dt); } }
  const tearPath = (c, side) => { const n = 26, x0 = W * (pt ? .12 : .3), x1 = W * (pt ? .88 : .7); c.beginPath(); for (let i = 0; i <= n; i++) { const q = i / n; c.lineTo(lerp(x0, x1, q) + Math.sin(i * 2.7) * 9 + Math.sin(i * 6.1) * 6, lerp(H + 20, -20, q)); } if (!side) return; c.lineTo(side < 0 ? -W : W * 2, -20); c.lineTo(side < 0 ? -W : W * 2, H + 20); c.closePath(); };
  let g = 0;
  function step(dt) { if (dead) return; g += dt; const c = ctx; c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (phase === 'in') { /* the slash itself opens the paper: ink spreads from the point of contact, both figures turn to ink where they stand */
      const q = Math.min(1, g / T_IN), F = opt.from || { hero: [W * .4, H * .7, H * .2], foe: [W * .6, H * .5, H * .2] }, X = (F.hero[0] + F.foe[0]) / 2, Y = (F.hero[1] + F.foe[1]) / 2, r = Math.hypot(W, H) * 1.15 * Math.pow(q, 1.5) + 30; c.clearRect(0, 0, W, H); c.save(); for (const [k, f] of [[1.13, INK], [1, 0]]) { c.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, z = r * k * (i % 2 ? 1 : .8 + .12 * Math.sin(i * 7)); c.lineTo(X + Math.cos(a) * z, Y + Math.sin(a) * z); } c.closePath(); if (f) { c.fillStyle = f; c.fill(); } } c.clip(); c.save(); c.scale(u, u); C.back(0); c.restore(); c.restore();
      c.scale(u, u); const e = out3(q), L = (p, x, y, h) => [lerp(p[0] / u, x, e), lerp(p[1] / u, y, e), lerp(p[2] / u, h, e)], a = L(F.hero, C.hx, C.gy, C.H), b = L(F.foe, C.fx, C.gy, C.FH); C.spr({ k: opt.foe, x: b[0], y: b[1], h: b[2], eye: kind === 'fs' ? 'dot' : 'angry' }); C.spr({ k: kind === 'fs' ? 'dash' : 'guard', x: a[0], y: a[1], h: a[2] * (kind === 'fs' ? .8 : 1), eye: kind === 'fs' ? 'angry' : 'dot' });
      if (q >= 1) { phase = 'play'; g = 0; opt.covered && opt.covered(); } return; }
    if (phase === 'play') { t += dt; c.scale(u, u); scene(dt); if (t >= SC.d) t = SC.d, want = 1; if (want && (!opt.ready || opt.ready())) out(); return; }
    /* out: the picture is cut in two and slides off; the fight under it is already running */
    tOut += dt; const q = tOut / T_OUT; c.clearRect(0, 0, W, H); if (q >= 1) return end(); const e = in3(q) * .75 + q * .25; for (const s of [-1, 1]) { c.save(); c.translate(s * W * .78 * e, s * H * .3 * e); c.rotate(s * .1 * e); tearPath(c, s); c.save(); c.clip(); c.drawImage(snap, 0, 0, W, H); c.restore(); tearPath(c, 0); c.lineWidth = 9; c.strokeStyle = '#fff6e4'; c.lineJoin = 'round'; c.stroke(); c.restore(); }
    if (q < .45) { const w = 34 * (1 - q / .45), x0 = W * (pt ? .12 : .3), x1 = W * (pt ? .88 : .7); c.beginPath(); c.moveTo(x0, H + 20); c.lineTo((x0 + x1) / 2 - w, H / 2); c.lineTo(x1, -20); c.lineTo((x0 + x1) / 2 + w, H / 2); const G = c.createLinearGradient(x0, H, x1, 0); G.addColorStop(0, 'rgba(120,240,255,0)'); G.addColorStop(.5, '#fff'); G.addColorStop(1, 'rgba(170,110,255,0)'); c.fillStyle = G; c.fill(); } }
  function out() { if (phase !== 'play') return; phase = 'out'; snap = document.createElement('canvas'); snap.width = cv.width; snap.height = cv.height; snap.getContext('2d').drawImage(cv, 0, 0); C.s('rip', .6); C.s('eswish', .5, 1.2); cv.style.pointerEvents = 'none'; reveal(); }
  /* the game waits for this call to start the fight: exactly once, also when the last picture could not be drawn */
  let shown = 0; const reveal = () => { if (shown) return; shown = 1; opt.reveal && opt.reveal(); };
  function end() { if (dead) return; dead = 1; cancelAnimationFrame(raf); cv.remove(); done && done(sceneKey); }
  const api = { step, skip() { if (phase === 'play') want = 1; }, cv, get phase() { return phase; }, get t() { return t; }, scene: sceneKey, kill() { dead = 1; cancelAnimationFrame(raf); cv.remove(); } };
  if (!opt.manual) { last = performance.now(); const loop = n => { if (dead) return; const dt = clamp((n - last) / 1000, 0, .05); /* the first frame's stamp can be older than 'last' */ last = Math.max(last, n); raf = requestAnimationFrame(loop); try { step(dt); } catch (e) { console.error(e); /* a drawing error never traps the player under the paper */ if (phase === 'in') { phase = 'play'; opt.covered && opt.covered(); } want = 1; if (phase === 'out' || !opt.ready || opt.ready()) { phase = 'out'; reveal(); end(); } } }; raf = requestAnimationFrame(loop); }
  return api;
}
/* the way back: the screen starts as ink and a torn hole opens around (x, y) = where No.37 stands on the map.
   opt.ready() = the map is drawn; the hole waits for it (2.5 s at most) */
XCut.open = function (host, opt) {
  const cv = document.createElement('canvas'), W = host.clientWidth, H = host.clientHeight, dpr = Math.min(1.5, devicePixelRatio || 1), c = cv.getContext('2d'), D = .42; let t = 0, wait = 0, last = performance.now();
  cv.className = 'xcut'; cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'; host.appendChild(cv); c.scale(dpr, dpr); c.fillStyle = INK; c.fillRect(0, 0, W, H);
  const hole = (x, y, r) => { c.beginPath(); for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, z = r * (i % 2 ? 1 : .8 + .12 * Math.sin(i * 7)); c.lineTo(x + Math.cos(a) * z, y + Math.sin(a) * z); } c.closePath(); };
  const step = n => { const dt = clamp((n - last) / 1000, 0, .05); last = Math.max(last, n); if (!t && opt.ready && !opt.ready() && (wait += dt) < 2.5) return requestAnimationFrame(step);
    t += dt; if (t >= D) { cv.remove(); return opt.done && opt.done(); }
    const [x, y] = opt.at ? opt.at() : [W / 2, H / 2], r = 20 + Math.hypot(W, H) * 1.25 * Math.pow(t / D, 1.7); c.globalCompositeOperation = 'source-over'; c.fillStyle = INK; c.fillRect(0, 0, W, H); c.fillStyle = PAPER; hole(x, y, r * 1.1 + 10); c.fill(); c.globalCompositeOperation = 'destination-out'; hole(x, y, r); c.fill(); requestAnimationFrame(step); };
  requestAnimationFrame(step); return cv;
};
XCut.list = Object.fromEntries(Object.entries(SCENES).map(([k, v]) => [k, Object.entries(v).map(([id, s]) => ({ id, nm: s.nm, d: s.d }))]));
window.XCut = XCut;
})();
