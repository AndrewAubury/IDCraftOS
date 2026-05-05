@echo off
echo ==========================================
echo    IDCraftOS - Setup Script
echo ==========================================
echo.

:: Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed!
    echo Please install Node.js 18+ from https://nodejs.org/
    pause
    exit /b 1
)

echo [OK] Node.js is installed
echo.

:: Install dependencies
echo Installing dependencies...
call npm install
if errorlevel 1 (
    echo [ERROR] Failed to install dependencies!
    pause
    exit /b 1
)

echo [OK] Dependencies installed successfully
echo.

:: Install better-sqlite3 (native module)
echo Installing native modules...
call npm rebuild better-sqlite3
if errorlevel 1 (
    echo [WARNING] Failed to rebuild better-sqlite3
    echo The app may still work if prebuilt binaries are available
)

echo.
echo ==========================================
echo    Setup Complete!
echo ==========================================
echo.
echo To start the application in development mode:
echo   npm run dev
echo.
echo To build for production:
echo   npm run build
echo.
pause
