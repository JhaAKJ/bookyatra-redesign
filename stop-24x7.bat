@echo off
setlocal
set "STARTUP_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\BookYatraLocalServer.vbs"

if exist "%STARTUP_VBS%" del /F /Q "%STARTUP_VBS%"
powershell -NoProfile -Command "Get-CimInstance Win32_Process | Where-Object { $_.CommandLine -like '*bookyatra-redesign*server.py*' } | ForEach-Object { Stop-Process -Id $_.ProcessId -Force }" >nul 2>&1
echo Book Yatra 24x7 localhost server stopped and Startup entry removed.
