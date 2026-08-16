@echo off
echo ====================================================
echo   M S MOTORS BD - WINDOWS 24/7 AUTOSTART SETUP
echo ====================================================
echo Adding silent background startup task to Windows...

set SCRIPT_PATH=c:\website\start_silent_background.vbs
set STARTUP_DIR=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup
set SHORTCUT_PATH=%STARTUP_DIR%\MSMotors247.vbs

copy "%SCRIPT_PATH%" "%SHORTCUT_PATH%" /Y

echo.
echo [SUCCESS] M S Motors BD has been configured to auto-start 
echo in the background whenever Windows boots up!
echo.
echo It will run 24/7 silently and keep the website online forever.
echo ====================================================
pause
