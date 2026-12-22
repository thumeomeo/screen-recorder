@echo off
rem Double-click: installs on first run, then opens Screen Recorder.
setlocal
cd /d "%~dp0"

if exist "node_modules\electron\dist\electron.exe" if exist "node_modules\ffmpeg-static\ffmpeg.exe" goto run

where npm >nul 2>&1
if errorlevel 1 (
  echo Node.js is required. Install the LTS version from https://nodejs.org then run Start.cmd again.
  echo Can cai Node.js ban LTS truoc, sau do chay lai Start.cmd.
  pause
  exit /b 1
)

echo First run: downloading Electron and ffmpeg, this takes a few minutes...
echo Lan dau: dang tai Electron va ffmpeg, mat vai phut...
call npm install --no-audit --no-fund
if not exist "node_modules\electron\dist\electron.exe" call node node_modules\electron\install.js
if not exist "node_modules\ffmpeg-static\ffmpeg.exe" call node node_modules\ffmpeg-static\install.js
if not exist "node_modules\electron\dist\electron.exe" goto failed
if not exist "node_modules\ffmpeg-static\ffmpeg.exe" goto failed
powershell -NoProfile -ExecutionPolicy Bypass -File "scripts\create-shortcut.ps1"

:run
start "" "node_modules\electron\dist\electron.exe" "%CD%"
exit /b 0

:failed
echo.
echo Install failed. Check your internet connection and run Start.cmd again.
echo Cai dat loi. Kiem tra mang roi chay lai Start.cmd.
pause
exit /b 1
