@echo off
echo ========================================
echo   Personal Finance App - Backend Setup
echo ========================================
echo.

cd backend

echo [1/4] Creating virtual environment...
python -m venv venv
if errorlevel 1 (
    echo ERROR: Failed to create virtual environment
    echo Make sure Python is installed and in PATH
    pause
    exit /b 1
)

echo [2/4] Activating virtual environment...
call venv\Scripts\activate

echo [3/4] Installing dependencies...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies
    pause
    exit /b 1
)

echo.
echo ========================================
echo   Backend Setup Complete!
echo ========================================
echo.
echo IMPORTANT: Before running the server:
echo.
echo 1. Create a .env file in the backend directory
echo 2. Add your GROQ_API_KEY to the .env file:
echo    GROQ_API_KEY=your_key_here
echo    DATABASE_URL=sqlite:///./finance.db
echo.
echo Get a free API key at: https://console.groq.com/
echo.
echo To run the server:
echo   cd backend
echo   venv\Scripts\activate
echo   python run.py
echo.
pause

