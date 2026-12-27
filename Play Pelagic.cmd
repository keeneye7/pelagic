@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1
if errorlevel 1 (
  echo Install Node.js to serve the game, or open the standalone Pelagic.html edition.
  pause
  exit /b 1
)
node tools/serve.js --play %*
if errorlevel 1 pause
