# Three.js experiment (TUM 17 Dec 2026)

On by default (TUM 19 Dec). `?three=0` = 2D for the tab, `?three=1` = 3D with no auto fallback. `html.low` (weak phones) never loads it. Under 30 fps for ~2.4 s the scene drops to 2D and the device is remembered (localStorage `drf-3dslow`, cleared by `?three=1`).

- `tools/three/tfx-src.js`: the three scenes (star-map globes, journey flight, warp background). Source of truth.
- `lib/tfx.min.js`: built bundle (Three.js r187, only the parts used, ~560 KB / ~145 KB gzip). Loaded lazily by `js/src/39x-three.js` only when the flag is on.
- Rebuild after editing the source: `sh tools/three/build.sh` (npm three@0.187.0 + esbuild, in a temp folder).
- Screens + rough frame rate: `node tools/three/shots.mjs [--only pc,iphone,land] [--scenes stars,fly,flygate,warp,warpgate] [--fps]`
  -> `tools/three/out/`. Headless Chrome has no GPU (software WebGL), so its 3D fps is far below real hardware: compare on a device with `?three=1&perf=1`.

Hooks in the game: `jr3d` / `jrDraw3` (journey flight, gameplay maths unchanged), `tfxGlobes` (stars screen), `s.t3` in `js/warp.js`.
Heavy noise is baked once into textures (tunnel walls, nebula, planet surfaces); per frame only light, glow pulse and fog run.
