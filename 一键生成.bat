@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (set PY=py -3) else (set PY=python)
%PY% customize.py
if errorlevel 1 goto :err
%PY% server.py
goto :eof
:err
echo.
echo customize.py failed. Please check the config file.
pause
