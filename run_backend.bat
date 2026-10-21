@echo off
cd /d %~dp0backend
echo Starting RouteX Backend API Server on http://127.0.0.1:8000 ...
.\venv\Scripts\python.exe run.py
