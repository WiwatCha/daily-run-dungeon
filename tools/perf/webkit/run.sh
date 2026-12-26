#!/bin/sh
# Mac only: real frame rates in WebKit (Safari's engine) in an iPad Pro 11" sized window. Usage: sh tools/perf/webkit/run.sh [name-filter] [cap60]
cd "$(dirname "$0")" || exit 1
swiftc -O wkbench.swift -o /tmp/wkbench || exit 1
python3 mk.py "$1" || exit 1
(cd ../../.. && exec python3 -m http.server 8799 --bind 127.0.0.1 >/dev/null 2>&1) & S=$!
sleep 1; caffeinate -d -u -t 900 & C=$!
/tmp/wkbench cases.json http://127.0.0.1:8799/ $2 | tee results.txt
kill $C; pkill -f 'http.server 8799'
