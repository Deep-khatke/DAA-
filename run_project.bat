@echo off
echo ========================================================
echo Starting RouteX Platform (Backend + Frontend)...
echo ========================================================

start "RouteX Backend (FastAPI)" cmd /k "cd /d %~dp0backend && .\venv\Scripts\python.exe run.py"
start "RouteX Frontend (Vite)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo.
echo RouteX services launched!
echo   Frontend Web App:  http://localhost:5173
echo   Backend REST API:  http://127.0.0.1:8000/docs
echo.
echo Press any key to exit this launcher window...
pause >nul
