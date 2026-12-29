@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 goto failed
if not exist node_modules\ganache (
 call npm install --ignore-scripts --no-fund --no-audit
 if errorlevel 1 goto failed
)
set "PY=python"
if exist .venv\Scripts\python.exe set "PY=.venv\Scripts\python.exe"
set "PYTHONPATH=%CD%\..\..\work\runtime"
"%PY%" -c "import cv2,sklearn,requests,fastapi,uvicorn" >nul 2>&1
if errorlevel 1 (
 python -m venv .venv
 .venv\Scripts\python.exe -m pip install -r requirements-desktop.txt
 if errorlevel 1 goto failed
 set "PY=.venv\Scripts\python.exe"
)
"%PY%" launch.py
if errorlevel 1 goto failed
exit /b
:failed
echo See README.md. Check Python, pip, Node and npm.
pause
