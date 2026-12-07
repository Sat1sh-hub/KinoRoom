@echo off
cd /d "%~dp0"
where node >nul 2>nul
if %errorlevel%==0 (
  if not exist node_modules call npm install
  start "" cmd /c "timeout /t 2 >nul & start http://localhost:8787"
  node server.js
) else (
  where python >nul 2>nul
  if %errorlevel%==0 (
    echo Node.js not found - starting basic mode (YouTube works, friends on other devices cannot join).
    start "" cmd /c "timeout /t 2 >nul & start http://localhost:8787/index.html"
    python -m http.server 8787
  ) else (
    echo Please install Node.js from https://nodejs.org and run this file again.
    pause
  )
)
