@echo off
cd /d "%~dp0"
if not exist "node_modules" (
  echo Installing dependencies...
  call npm install --no-audit --no-fund
)
echo Starting Swell Proxy interactive website at http://localhost:4321 ...
call npx vite --port 4321 --open
