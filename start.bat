@echo off
title WeaveYourAD Launcher
echo ========================================================
echo               Starting WeaveYourAD Project               
echo ========================================================
echo.

:: Detect if we are inside the inner folder or the outer folder
if exist "%~dp0client\package.json" (
    set "PROJECT_DIR=%~dp0"
) else if exist "%~dp0AI-ads-generator-editor- copy\client\package.json" (
    set "PROJECT_DIR=%~dp0AI-ads-generator-editor- copy"
) else if exist "%~dp0AI-ADS~1\client\package.json" (
    set "PROJECT_DIR=%~dp0AI-ADS~1"
) else (
    echo [ERROR] Could not find client or server directories!
    pause
    exit /b 1
)

set "CLIENT_DIR=%PROJECT_DIR%\client"
set "SERVER_DIR=%PROJECT_DIR%\server"

:: Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed or not in PATH!
    echo Please install Node.js from https://nodejs.org/ and restart this file.
    pause
    exit /b 1
)

echo Project directory located at: %PROJECT_DIR%
echo.
echo [1/3] Starting Backend Server on http://localhost:5001 ...
start "WeaveYourAD Backend Server (Port 5001)" cmd /k "cd /d "%SERVER_DIR%" && npm start"

echo [2/3] Starting Frontend Client on http://localhost:5173 ...
start "WeaveYourAD Frontend Client (Port 5173)" cmd /k "cd /d "%CLIENT_DIR%" && npm run dev"

echo [3/3] Waiting for servers to initialize...
timeout /t 5 /nobreak >nul

echo Opening browser at http://localhost:5173 ...
start http://localhost:5173

echo.
echo ========================================================
echo  All services started successfully!
echo.
echo  - Frontend Web UI:  http://localhost:5173
echo  - Backend API:      http://localhost:5001
echo.
echo  Keep the opened terminal windows running to keep the app active.
echo  To stop the application, simply close those terminal windows.
echo ========================================================
echo.
pause
