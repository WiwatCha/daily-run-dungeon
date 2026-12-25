#!/bin/sh
# Rebuild lib/ex3d.min.js (Three.js r187 tree-shaken + tools/three/ex3d-src.js): the 3D HD-2D explore trial (?ex3d=1).
set -e
D=$(mktemp -d);cp "$(dirname "$0")"/ex3d-src.js "$(dirname "$0")"/ex3d-wind.js "$(dirname "$0")"/ex3d-forge.js "$(dirname "$0")"/ex3d-slash.js "$(dirname "$0")"/ex3d-terrain.js "$D/";cd "$D";npm i --silent three@0.187.0 esbuild@0.25 >/dev/null
npx esbuild ex3d-src.js --bundle --minify --format=iife --target=es2019 --legal-comments=eof --outfile="$OLDPWD/$(dirname "$0")/../../lib/ex3d.min.js"
