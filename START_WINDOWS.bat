@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo A Node.js nincs telepitve. Telepitsd a Node.js 22 vagy ujabb verziot: https://nodejs.org/
  pause
  exit /b 1
)
echo Festomuhely szerver: http://localhost:8080
echo A leallitashoz nyomj Ctrl+C-t.
start "" http://localhost:8080
node src/server.js
pause
