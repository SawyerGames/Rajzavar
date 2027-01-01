@echo off
setlocal
cd /d "%~dp0"
where.exe node.exe >nul 2>nul
if errorlevel 1 (
  echo A helyi probahoz Node.js 20 vagy ujabb szukseges.
  echo https://nodejs.org/
  pause
  exit /b 1
)
node.exe src\local.js
if errorlevel 1 pause
