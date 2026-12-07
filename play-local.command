#!/bin/sh
# Play this folder's version of the game in the browser (any branch).
# Double-click on a Mac. The game cannot run from file:// (the browser blocks its pictures),
# so this starts a small local web server and opens it. Close this window to stop.
cd "$(dirname "$0")" || exit 1
PORT=8765
( sleep 1; open "http://localhost:$PORT/index.html" 2>/dev/null || xdg-open "http://localhost:$PORT/index.html" ) &
echo "Echoes of Lumen: http://localhost:$PORT/  (close this window to stop)"
exec python3 -m http.server "$PORT" --bind 127.0.0.1
