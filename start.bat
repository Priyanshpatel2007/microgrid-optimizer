@echo off
echo =====================================================================
echo  Starting Microgrid Energy Mix Optimizer Platform
echo =====================================================================
echo.

set PROJECT_ROOT=%~dp0
cd /d "%PROJECT_ROOT%"

REM Check Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    set PATH=C:\Users\%USERNAME%\nodejs\node-v22.14.0-win-x64;%PATH%
)

echo [1/2] Starting FastAPI Backend on http://localhost:8000 ...
start "Microgrid Backend (FastAPI)" cmd /k "cd /d "%PROJECT_ROOT%backend" && set PYTHONPATH=%PROJECT_ROOT%backend && .venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

timeout /t 3 /nobreak >nul

echo [2/2] Starting React Control Center Frontend on http://localhost:5173 ...
start "Microgrid Frontend (Vite)" cmd /k "cd /d "%PROJECT_ROOT%frontend" && npm run dev"

echo.
echo =====================================================================
echo  Microgrid Platform is booting!
echo  - Frontend: http://localhost:5173
echo  - Backend API: http://localhost:8000/docs
echo =====================================================================
