@echo off
REM Late Comer Management System - Windows Startup Script

echo ================================================
echo Late Comer Management System - Starting...
echo ================================================

REM Create logs directory if not exists
if not exist "logs" mkdir logs

echo.
echo Starting MySQL Database...
echo (Make sure MySQL is installed and running on localhost:3306)
echo.

REM Check if MySQL is running
mysql -u root -pBha123 -e "SELECT 1" >nul 2>&1
if errorlevel 1 (
    echo WARNING: MySQL may not be running. Please start MySQL first.
    echo Default credentials: root / Bha123
) else (
    echo MySQL is running...
    
    REM Import schema if database exists
    mysql -u root -pBha123 -e "CREATE DATABASE IF NOT EXISTS late_comer_db" 2>nul
    mysql -u root -pBha123 late_comer_db < database\schema.sql 2>nul
    echo Database schema imported...
)

echo.
echo Starting Backend (Spring Boot)...
echo Backend will run at http://localhost:8080
start "LateComer Backend" cmd /k "cd backend && mvn spring-boot:run"

echo.
echo Waiting for backend to start...
timeout /t 15 /nobreak >nul

echo.
echo Starting Frontend...
echo Frontend will run at http://localhost:3000
start "LateComer Frontend" cmd /k "cd frontend && python -m http.server 3000"

echo.
echo ================================================
echo Application Started!
echo.
echo Frontend: http://localhost:3000
echo Backend:   http://localhost:8080
echo.
echo Default Login:
echo   Username: admin
echo   Password: password123
echo ================================================
echo.
echo Press any key to exit this window (services will keep running)...
pause >nul
