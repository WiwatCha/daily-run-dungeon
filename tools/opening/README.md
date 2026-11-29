# Opening "Die Again" (Remotion)

- `src/Opening.tsx` timeline (bars at 147 BPM), shots, lyrics. `public/` needs the art + `song.wav` (90s TV cut).
- Head framing: `scripts/anchors.py` reads each transparent character image and writes `src/anchors.json`
  (head top/centre). `frameFig()` keeps every head inside the safe zone (top >= 4%, bottom <= 48% of frame),
  so zoom/pan never cuts a head. Re-run the script after adding new art.
- Full-frame pictures and AI clips zoom from the top edge (max 1.15x) for the same reason.
- Song cut: 6.65s -> 61.49s (intro, verse 1, pre-chorus, first part of chorus 1), 80 ms crossfade into the final
  chorus at 132.53s (spectral match), ends 168.3s.
- Render: `npx remotion render src/index.ts Opening out.mp4`
