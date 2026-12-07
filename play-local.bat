@echo off
rem Play this folder's version of the game (any branch). The game cannot run from file://, so this starts a local web server.
cd /d "%~dp0"
start "" http://localhost:8765/index.html
python -m http.server 8765 --bind 127.0.0.1 || py -m http.server 8765 --bind 127.0.0.1
