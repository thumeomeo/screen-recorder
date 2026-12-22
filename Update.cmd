@echo off
rem Double-click to get the latest version. Close Screen Recorder first.
cd /d "%~dp0"
git pull --ff-only
if errorlevel 1 goto failed
call npm install --no-audit --no-fund
if errorlevel 1 goto failed
echo Updated. Open the app with Start.cmd. / Da cap nhat.
pause
exit /b 0
:failed
echo Update failed. / Cap nhat loi.
pause
exit /b 1
