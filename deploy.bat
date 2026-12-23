@rem Optional. Puts the page on Firebase Hosting instead of GitHub Pages, and uploads the rules.
@echo off
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is missing. Install the LTS version from https://nodejs.org and run this file again.
  pause
  exit /b 1
)
node config.mjs --need
if errorlevel 1 (
  echo Fill in firebase-config.js first, then run this file again.
  pause
  exit /b 1
)
set /p PROJECT=Firebase project ID: 
call npx -y firebase-tools@latest login
if errorlevel 1 goto failed
call npx -y firebase-tools@latest deploy --only hosting,database --project %PROJECT%
if errorlevel 1 goto failed
echo.
echo Done. Your table is at https://%PROJECT%.web.app
pause
exit /b 0
:failed
echo.
echo Something went wrong. The message above says what.
pause
exit /b 1
