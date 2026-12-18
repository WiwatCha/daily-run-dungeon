#!/bin/sh
# Rebuild lib/tfx.min.js (Three.js r187 tree-shaken + tools/three/tfx-src.js) into one minified file.
set -e
D=$(mktemp -d);cp "$(dirname "$0")/tfx-src.js" "$D/";cd "$D";npm i --silent three@0.187.0 esbuild@0.25 >/dev/null
npx esbuild tfx-src.js --bundle --minify --format=iife --target=es2019 --legal-comments=eof --outfile="$OLDPWD/$(dirname "$0")/../../lib/tfx.min.js"
