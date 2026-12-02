@echo off
setlocal
set "STARTUP_VBS=%APPDATA%\Microsoft\Windows\Start Menu\Programs\Startup\BookYatraLocalServer.vbs"
set "SERVER_PY=%~dp0server.py"

(
  echo Set shell = CreateObject("WScript.Shell"^)
  echo shell.Run "pythonw ""%SERVER_PY%""", 0, False
) > "%STARTUP_VBS%"

wscript.exe "%STARTUP_VBS%"
echo Book Yatra 24x7 localhost server installed to Windows Startup and started at http://localhost:8123
