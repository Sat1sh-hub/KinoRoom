#!/bin/bash
cd "$(dirname "$0")"
if command -v node >/dev/null 2>&1; then
  [ -d node_modules ] || npm install
  (sleep 2; open http://localhost:8787 2>/dev/null || xdg-open http://localhost:8787 2>/dev/null) &
  node server.js
elif command -v python3 >/dev/null 2>&1; then
  echo "Node.js not found - basic mode (YouTube works, other devices cannot join)."
  (sleep 2; open http://localhost:8787/index.html 2>/dev/null || xdg-open http://localhost:8787/index.html 2>/dev/null) &
  python3 -m http.server 8787
else
  echo "Install Node.js from https://nodejs.org and run again."
fi
