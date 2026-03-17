@echo off
echo ==========================================
echo   Quick Deploy to Vercel
echo   Late Comer Management System
echo ==========================================
echo.

echo Make sure you have:
echo 1. A GitHub account
echo 2. Pushed your code to GitHub
echo.

echo Starting deployment...
echo.

cd /d "%~dp0"

npx --yes vercel@latest --prod
