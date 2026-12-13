@echo off
cd /d "%~dp0"
where py >nul 2>nul
if errorlevel 1 (
 python director.py
) else (
 py -3 director.py
)
pause
