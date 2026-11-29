import React from 'react';
import anchors from './anchors.json';
import {delayRender, continueRender, AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate, Easing, random} from 'remotion';

export const FPS = 30;
const BEAT = 60 / 147;
const BAR = BEAT * 4;
const b2f = (bars: number) => Math.round(bars * BAR * FPS);
const beatf = BEAT * FPS;

// ---------- AI clips (set file names when ready; null = use still with camera move)
export const AI: Record<string, string | null> = {
  respawn: 'ai_respawn.mp4',
  scarlet: 'ai_scarlet.mp4',
  team: 'ai_team.mp4',
  clash: 'ai_clash.mp4',
};

const RED = '#ff1f3d';
const font = "'Anton','Bebas Neue','Impact','Arial Black',sans-serif";

// ---------- helpers
const Shake: React.FC<{amt: number; children: React.ReactNode}> = ({amt, children}) => {
  const f = useCurrentFrame();
  const x = (random('x' + f) - 0.5) * amt;
  const y = (random('y' + f) - 0.5) * amt;
  return <AbsoluteFill style={{transform: `translate(${x}px,${y}px)`}}>{children}</AbsoluteFill>;
};

const Flash: React.FC<{color?: string; len?: number}> = ({color = '#fff', len = 5}) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, len], [1, 0], {extrapolateRight: 'clamp'});
  return <AbsoluteFill style={{background: color, opacity: o, mixBlendMode: 'screen'}} />;
};

const SpeedLines: React.FC<{color?: string; opacity?: number; cx?: number; cy?: number}> = ({color = '#fff', opacity = 0.7, cx = 960, cy = 540}) => {
  const f = useCurrentFrame();
  const lines = Array.from({length: 70}, (_, i) => {
    const a = random(`a${i}-${Math.floor(f / 2)}`) * Math.PI * 2;
    const w = 2 + random(`w${i}-${Math.floor(f / 2)}`) * 10;
    const r0 = 380 + random(`r${i}-${Math.floor(f / 2)}`) * 260;
    const r1 = 1500;
    const p = (r: number, d: number) => `${cx + Math.cos(a + d) * r},${cy + Math.sin(a + d) * r}`;
    const d = w / r1;
    return <polygon key={i} points={`${p(r0, 0)} ${p(r1, d)} ${p(r1, -d)}`} fill={color} />;
  });
  return (
    <AbsoluteFill style={{opacity}}>
      <svg width={1920} height={1080}>{lines}</svg>
    </AbsoluteFill>
  );
};

// ---------- Framing: every character image has a head anchor (src/anchors.json, made by scripts/anchors.py).
// Shot keeps the head inside a safe zone (top >= 4% of frame, bottom <= 48%) whatever the zoom/pan, so heads are never cut.
const SAFE_TOP = 0.04 * 1080, SAFE_BOT = 0.48 * 1080, SAFE_X = [0.12 * 1920, 0.88 * 1920];
type Anchor = {w: number; h: number; hx: number; hy: number; hs: number};
const AN = anchors as Record<string, Anchor>;
export const frameFig = (src: string, H: number, cx: number, cy: number, flip?: boolean) => {
  const a = AN[src];
  if (!a) return {left: cx - H / 2, top: cy - H / 2, W: H, H};
  const W = (H * a.w) / a.h, hx = flip ? 1 - a.hx : a.hx;
  let top = cy - H / 2, left = cx - W / 2;
  const headTop = (y: number) => y + (a.hy - a.hs * 0.6) * H, headBot = (y: number) => y + (a.hy + a.hs * 0.5) * H;
  if (headBot(top) > SAFE_BOT) top -= headBot(top) - SAFE_BOT;
  if (headTop(top) < SAFE_TOP) top += SAFE_TOP - headTop(top); // top of head wins over everything
  const headX = left + hx * W;
  if (headX < SAFE_X[0]) left += SAFE_X[0] - headX;
  if (headX > SAFE_X[1]) left -= headX - SAFE_X[1];
  return {left, top, W, H};
};

// Ken-burns still (or AI clip) with beat pulse
const Shot: React.FC<{
  src: string; video?: string | null; dur: number; z0?: number; z1?: number; x0?: number; x1?: number; y0?: number; y1?: number;
  fit?: 'cover' | 'contain'; bg?: string; tint?: string; pulse?: number; flip?: boolean;
}> = ({src, video, dur, z0 = 1.05, z1 = 1.2, x0 = 0, x1 = 0, y0 = 0, y1 = 0, fit = 'cover', bg, tint, pulse = 0.02, flip}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [0, dur], [0, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const ph = (f % beatf) / beatf;
  const pz = 1 + pulse * Math.max(0, 1 - ph * 4);
  const z = (z0 + (z1 - z0) * t) * pz;
  const x = x0 + (x1 - x0) * t;
  const y = y0 + (y1 - y0) * t;
  let media: React.ReactNode;
  const a = AN[src];
  if (!video && a && fit === 'contain') {
    // character art: size by zoom, then let frameFig keep the head in the safe zone
    const H = Math.min(1920 / a.w * a.h, 1080) * z;
    const r = frameFig(src, H, 960 + x, 540 + y, flip);
    media = <Img src={staticFile(src)} style={{position: 'absolute', left: r.left, top: r.top, width: r.W, height: r.H, transform: flip ? 'scaleX(-1)' : undefined}} />;
  } else {
    // full-frame picture or AI clip: zoom from the top edge so heads near the top never leave the frame
    const zz = Math.min(z, 1.15);
    const style: React.CSSProperties = {width: '100%', height: '100%', objectFit: 'cover', objectPosition: '50% 0%', transformOrigin: '50% 0%', transform: `translateX(${x * 0.3}px) scale(${zz}) ${flip ? 'scaleX(-1)' : ''}`};
    media = video ? <OffthreadVideo src={staticFile(video)} muted style={style} /> : <Img src={staticFile(src)} style={style} />;
  }
  return (
    <AbsoluteFill style={{background: '#05040a', overflow: 'hidden'}}>
      {bg && <Img src={staticFile(bg)} style={{width: '100%', height: '100%', objectFit: 'cover', filter: 'brightness(0.55)', transform: `scale(${1.05 + 0.05 * t})`}} />}
      <AbsoluteFill>{media}</AbsoluteFill>
      {tint && <AbsoluteFill style={{background: tint, mixBlendMode: 'multiply'}} />}
    </AbsoluteFill>
  );
};

// Kinetic lyric: words slam in per beat, uneven sizes (P5-ish slabs)
const Lyric: React.FC<{text: string; dur: number; pos?: 'low' | 'mid' | 'top'; big?: boolean}> = ({text, dur, pos = 'low', big}) => {
  const f = useCurrentFrame();
  const words = text.split(' ');
  const step = Math.max(2, Math.min(beatf / 2, (dur * 0.55) / words.length));
  const out = interpolate(f, [dur - 6, dur], [1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const top = pos === 'low' ? 800 : pos === 'mid' ? 420 : 90;
  return (
    <AbsoluteFill style={{opacity: out}}>
      <div style={{position: 'absolute', left: 80, right: 80, top, display: 'flex', flexWrap: 'wrap', gap: '6px 14px', alignItems: 'flex-end', justifyContent: 'center'}}>
        {words.map((w, i) => {
          const lf = f - i * step;
          const s = interpolate(lf, [0, 4], [2.2, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.back(2))});
          const o = lf < 0 ? 0 : 1;
          const r = (random('rot' + text + i) - 0.5) * 10;
          const size = (big ? 110 : 74) * (0.8 + random('sz' + text + i) * 0.5);
          const inv = random('inv' + text + i) > 0.62;
          const red = random('red' + text + i) > 0.8;
          return (
            <span key={i} style={{
              fontFamily: font, fontSize: size, lineHeight: 1, padding: '4px 14px', opacity: o,
              transform: `rotate(${r}deg) scale(${s})`, display: 'inline-block', textTransform: 'uppercase',
              background: inv ? '#fff' : red ? RED : '#000', color: inv ? '#000' : '#fff',
              boxShadow: '6px 6px 0 rgba(0,0,0,.8)', letterSpacing: 1,
            }}>{w}</span>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

// Diagonal captain cut-in with name
const CutIn: React.FC<{img: string; face: string; name: string; color: string; dur: number; side?: 'l' | 'r'}> = ({img, face, name, color, dur, side = 'l'}) => {
  const f = useCurrentFrame();
  const inn = interpolate(f, [0, 6], [1, 0], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  const drift = interpolate(f, [0, dur], [0, 40]);
  const dir = side === 'l' ? -1 : 1;
  return (
    <AbsoluteFill style={{background: '#000', overflow: 'hidden'}}>
      <AbsoluteFill style={{background: color, clipPath: 'polygon(0 18%,100% 0,100% 82%,0 100%)', transform: `translateX(${dir * inn * 1900}px)`}} />
      <SpeedLines color="#000" opacity={0.25} cx={side === 'l' ? 1300 : 600} />
      {(() => {const r = frameFig(img, 1250, side === 'l' ? 1380 + drift : 540 - drift, 560); return <Img src={staticFile(img)} style={{position: 'absolute', left: r.left, top: r.top, width: r.W, height: r.H, transform: `translateX(${-dir * inn * 900}px)`, filter: 'drop-shadow(14px 14px 0 #000)'}} />;})()}
      <div style={{position: 'absolute', [side === 'l' ? 'left' : 'right']: 90, top: 300, transform: `translateX(${dir * inn * 800}px) rotate(-6deg)`} as React.CSSProperties}>
        <div style={{fontFamily: font, fontSize: 60, color: '#000', background: '#fff', padding: '0 18px', display: 'inline-block'}}>CAPTAIN</div><br />
        <div style={{fontFamily: font, fontSize: 190, color: '#fff', WebkitTextStroke: '6px #000', lineHeight: 0.95, textShadow: '10px 10px 0 #000'}}>{name}</div>
        <Img src={staticFile(face)} style={{width: 220, height: 220, border: '8px solid #fff', marginTop: 20, transform: 'rotate(8deg)', boxShadow: '10px 10px 0 #000'}} />
      </div>
      <Flash len={4} />
    </AbsoluteFill>
  );
};

const Title: React.FC<{dur: number; sub?: string}> = ({dur, sub}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 8], [1.6, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.back(1.6))});
  const g = f % 20 < 2 ? (random('g' + f) - 0.5) * 30 : 0;
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'center'}}>
      <div style={{transform: `scale(${s}) translateX(${g}px) rotate(-4deg)`, textAlign: 'center'}}>
        <div style={{fontFamily: font, fontSize: 70, color: '#000', background: '#fff', display: 'inline-block', padding: '0 24px'}}>ECHOES OF</div><br />
        <div style={{fontFamily: font, fontSize: 260, color: '#fff', lineHeight: 0.9, textShadow: `12px 12px 0 ${RED}, 24px 24px 0 #000`}}>LUMEN</div>
        {sub && <div style={{fontFamily: font, fontSize: 64, color: '#fff', background: RED, display: 'inline-block', padding: '0 22px', marginTop: 16, transform: 'rotate(3deg)'}}>{sub}</div>}
      </div>
    </AbsoluteFill>
  );
};

const RedAlarm: React.FC = () => {
  const f = useCurrentFrame();
  const o = 0.25 + 0.25 * Math.sin((f / beatf) * Math.PI);
  return <AbsoluteFill style={{background: `radial-gradient(circle, transparent 35%, ${RED} 120%)`, opacity: o}} />;
};

const Big: React.FC<{text: string; color?: string; size?: number}> = ({text, color = '#fff', size = 300}) => {
  const f = useCurrentFrame();
  const s = interpolate(f, [0, 5], [2.4, 1], {extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic)});
  return (
    <AbsoluteFill style={{alignItems: 'center', justifyContent: 'flex-start', paddingTop: 590 - size * 0.55}}>
      <div style={{fontFamily: font, fontSize: size, color, transform: `scale(${s}) rotate(-7deg)`, WebkitTextStroke: '8px #000', textShadow: '16px 16px 0 #000', whiteSpace: 'nowrap'}}>{text}</div>
    </AbsoluteFill>
  );
};

// ---------- timeline (in bars of the 90s cut). 0 = intro, 4 = verse1, 20 = pre, 28 = final chorus, 53 = outro
type Item = {at: number; len: number; el: (dur: number) => React.ReactNode};

const capt = [
  {img: 'scarlet_full.webp', face: 'cap_scarlet.webp', name: 'SCARLET', color: '#d8122b'},
  {img: 'linda_full.webp', face: 'cap_linda.webp', name: 'LINDA', color: '#2b6cff'},
  {img: 'riptide_full.webp', face: 'cap_riptide.webp', name: 'RIPTIDE', color: '#0aa5c8'},
  {img: 'tempest_full.webp', face: 'cap_tempest.webp', name: 'TEMPEST', color: '#35c96b'},
  {img: 'solaris_full.webp', face: 'cap_solaris.webp', name: 'SOLARIS', color: '#f2b705'},
  {img: 'vesper_full.webp', face: 'cap_vesper.webp', name: 'VESPER', color: '#7b2bd6'},
  {img: 'granite_full.webp', face: 'cap_granite.webp', name: 'GRANITE', color: '#b0622b'},
];

const V: Item[] = [
  // INTRO 0-4
  {at: 0, len: 2, el: (d) => <><Shot src="bg_dark.webp" dur={d} z0={1.3} z1={1.05} tint="#300" /><RedAlarm /><Big text="SYSTEM RELOAD" size={150} color={RED} /></>},
  {at: 2, len: 2, el: (d) => <><Shot src="c37_glow.webp" dur={d} fit="contain" bg="bg_dark.webp" z0={1.6} z1={1.1} y0={300} /><Title dur={d} /><Flash /></>},
  // VERSE 1 4-20 (8 lines, 2 bars each)
  {at: 4, len: 2, el: (d) => <><Shot src="s1_respawn.png" video={AI.respawn} dur={d} z0={1.0} z1={1.15} /><RedAlarm /><Big text="DIED AGAIN!" color={RED} size={240} /><Flash color={RED} /></>},
  {at: 6, len: 2, el: (d) => <><Shot src="c37_half.webp" fit="contain" bg="bg_earth.webp" dur={d} z0={1.4} z1={1.0} y1={60} /></>},
  {at: 8, len: 2, el: (d) => <Shake amt={14}><Shot src="goliath_lunge.webp" fit="contain" bg="bg_fire.webp" dur={d} z0={0.9} z1={1.3} /><Flash /></Shake>},
  {at: 10, len: 2, el: (d) => <><Shot src="c37_blink.webp" fit="contain" bg="bg_dark.webp" dur={d} z0={1.2} z1={1.3} flip /></>},
  {at: 12, len: 1, el: (d) => <><Shot src="reaper_angry.webp" fit="contain" bg="bg_dark.webp" dur={d} z0={1.0} z1={1.25} /><Flash /></>},
  {at: 13, len: 1, el: (d) => <><Shot src="x9_lunge.webp" fit="contain" bg="bg_thunder.webp" dur={d} z0={1.0} z1={1.25} /><Flash /></>},
  {at: 14, len: 2, el: (d) => <><Shot src="c37_full.webp" fit="contain" bg="bg_dark.webp" dur={d} z0={1.0} z1={1.5} y1={250} /><RedAlarm /><Big text="RESPAWN #37" size={170} /></>},
  {at: 16, len: 2, el: (d) => <Shake amt={8}><Shot src="arielboss_lunge.webp" fit="contain" bg="bg_wind.webp" dur={d} z0={0.95} z1={1.2} /><RedAlarm /><Flash color={RED} /></Shake>},
  {at: 18, len: 2, el: (d) => <><Shot src="c37_glow.webp" fit="contain" bg="bg_light.webp" dur={d} z0={1.7} z1={2.2} y0={500} y1={600} /><Flash /></>},
  // PRE-CHORUS 20-28: faster cuts + speed lines
  {at: 20, len: 2, el: (d) => <><Shot src="c37_half.webp" fit="contain" bg="bg_fire.webp" dur={d} z0={1.0} z1={1.6} y1={150} /><SpeedLines opacity={0.5} /></>},
  {at: 22, len: 1, el: (d) => <Shake amt={16}><Shot src="ioboss_angry.webp" fit="contain" bg="bg_water.webp" dur={d} z0={1.0} z1={1.3} /><Flash /></Shake>},
  {at: 23, len: 1, el: (d) => <Shake amt={16}><Shot src="raven_angry.webp" fit="contain" bg="bg_wind.webp" dur={d} z0={1.0} z1={1.3} /><Flash /></Shake>},
  {at: 24, len: 2, el: (d) => <><Shot src="s4_clash.png" video={AI.clash} dur={d} z0={1.0} z1={1.12} /><SpeedLines opacity={0.35} /><Big text="FIGHTO!" size={260} color={RED} /></>},
  {at: 26, len: 1, el: (d) => <><Shot src="bg_team_bridge.webp" dur={d} z0={1.0} z1={1.2} /><SpeedLines opacity={0.6} /><Big text="FIGHTO!" size={300} /></>},
  {at: 27, len: 1, el: (d) => <><Shot src="c37_glow.webp" fit="contain" bg="bg_dark.webp" dur={d} z0={2.6} z1={3.4} y0={900} y1={1100} /><SpeedLines color={RED} opacity={0.7} /><Flash /></>},
  // FINAL CHORUS 28-53
  {at: 28, len: 2, el: (d) => <Shake amt={10}><Shot src="s3_team.png" video={AI.team} dur={d} z0={1.25} z1={1.0} /><Flash /><Big text="SHOUT IT OUT!" size={200} color={RED} /></Shake>},
  ...capt.slice(0, 4).map((c, i) => ({at: 30 + i, len: 1, el: (d: number) => <CutIn {...c} dur={d} side={i % 2 ? 'r' : 'l'} />})),
  {at: 34, len: 2, el: (d) => <><Shot src="s2_scarlet.png" video={AI.scarlet} dur={d} z0={1.0} z1={1.15} /><SpeedLines opacity={0.25} /></>},
  {at: 36, len: 2, el: (d) => <Shake amt={12}><Shot src="s4_clash.png" video="ai_clash2.mp4" dur={d} z0={1.05} z1={1.2} /><SpeedLines opacity={0.6} /><Big text="BREAK THE WALL" size={170} /><Flash /></Shake>},
  {at: 38, len: 2, el: (d) => <><Shot src="c37_full.webp" fit="contain" bg="bg_light.webp" dur={d} z0={1.0} z1={1.15} /><Big text="Nº 37" size={330} color={RED} /></>},
  ...capt.slice(4, 7).map((c, i) => ({at: 40 + i, len: 1, el: (d: number) => <CutIn {...c} dur={d} side={i % 2 ? 'l' : 'r'} />})),
  {at: 43, len: 1, el: (d) => <><Shot src="nova_full.webp" fit="contain" bg="bg_water.webp" dur={d} z0={1.1} z1={1.3} /><Flash /></>},
  {at: 44, len: 2, el: (d) => <><Shot src="bg_team_bridge.webp" dur={d} z0={1.0} z1={1.1} />{['cap_scarlet.webp', 'cap_linda.webp', 'cap_riptide.webp', 'cap_vesper.webp'].map((s, i) => (
      <Img key={s} src={staticFile(s)} style={{position: 'absolute', width: 330, height: 330, left: 120 + i * 430, top: 160 + (i % 2) * 60, border: '10px solid #fff', boxShadow: '12px 12px 0 #000', transform: `rotate(${(i % 2 ? 6 : -6)}deg)`}} />))}
      <Big text='"SENPAI, DON&#39;T DIE!"' size={120} color="#ff7ab8" /></>},
  {at: 46, len: 2, el: (d) => <Shake amt={14}><Shot src="goliath_lunge.webp" fit="contain" bg="bg_fire.webp" dur={d} z0={1.4} z1={1.0} /><SpeedLines opacity={0.5} /><Flash color={RED} /></Shake>},
  {at: 48, len: 1, el: (d) => <><Shot src="c37_half.webp" fit="contain" bg="bg_thunder.webp" dur={d} z0={1.3} z1={1.6} y1={200} /><SpeedLines opacity={0.6} /><Flash /></>},
  {at: 49, len: 1, el: (d) => <><Shot src="s1_respawn.png" dur={d} z0={1.4} z1={1.8} /><SpeedLines color={RED} opacity={0.6} /><Flash /></>},
  {at: 50, len: 3.49, el: (d) => <Shake amt={6}><Shot src="s3_team.png" dur={d} z0={1.0} z1={1.12} /><SpeedLines opacity={0.25} /><Big text="NO DEFEAT!" size={250} color={RED} /><Flash /></Shake>},
  // OUTRO 53-55
  {at: 53.49, len: 2.0, el: (d) => <><AbsoluteFill style={{background: '#000'}} /><Title dur={d} sub="Nº 37, STANDING BY!" /><Flash /></>},
];

const L: {at: number; len: number; t: string; pos?: 'low' | 'mid' | 'top'; big?: boolean}[] = [
  {at: 4, len: 2, t: 'Died again, died today!'},
  {at: 6, len: 2, t: 'Ash and dust, blown away.'},
  {at: 8, len: 2, t: 'Number 37 crashes down,'},
  {at: 10, len: 2, t: 'Kissing the dirt, hitting the ground!'},
  {at: 12, len: 2, t: 'Another clone, another grave,'},
  {at: 14, len: 2, t: 'Am I a hero? Am I a slave?'},
  {at: 16, len: 2, t: 'System reloads, red lights gleam—'},
  {at: 18, len: 2, t: 'Wake the heck up from this nightmare dream!'},
  {at: 20, len: 2, t: 'Blade in my hand, running out of breath!'},
  {at: 22, len: 2, t: 'Fighting my way through a hundred deaths!'},
  {at: 24, len: 2, t: 'No surrender, rise and fight!'},
  {at: 26, len: 2, t: "Let's burn the night!"},
  {at: 28, len: 3, t: 'Faito! Faito! Here I go again!', big: true},
  {at: 31, len: 3, t: "Die and retry, I'll beat this thing!"},
  {at: 34, len: 3, t: 'Through the dark, break the wall,'},
  {at: 37, len: 3, t: 'Number 37 answers the call!', big: true},
  {at: 40, len: 3, t: 'Even if my legs give way,'},
  {at: 43, len: 3, t: "I'm gonna save the world today!"},
  {at: 46, len: 3, t: "Fighto! Fighto! Don't stop the beat,", big: true},
  {at: 49, len: 4.49, t: 'Clones never know what is a defeat!', big: true},
];

const fontHandle = delayRender('font');
new FontFace('Anton', `url(${staticFile('anton.woff2')})`).load().then((ff) => { (document.fonts as any).add(ff); continueRender(fontHandle); }).catch(() => continueRender(fontHandle));

export const Opening: React.FC = () => {
  return (
    <AbsoluteFill style={{background: '#000'}}>
      <Audio src={staticFile('song.wav')} />
      {V.map((v, i) => {
        const from = b2f(v.at);
        const dur = b2f(v.at + v.len) - from;
        return <Sequence key={'v' + i} from={from} durationInFrames={dur}>{v.el(dur)}</Sequence>;
      })}
      {L.map((l, i) => {
        const from = b2f(l.at);
        const dur = b2f(l.at + l.len) - from;
        return <Sequence key={'l' + i} from={from} durationInFrames={dur}><Lyric text={l.t} dur={dur} pos={l.pos} big={l.big} /></Sequence>;
      })}
      {/* film grain / vignette */}
      <AbsoluteFill style={{background: 'radial-gradient(circle, transparent 55%, rgba(0,0,0,.65) 100%)', pointerEvents: 'none'}} />
    </AbsoluteFill>
  );
};
