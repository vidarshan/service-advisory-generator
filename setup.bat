
REM pre-req: node, npm, python on path, https://visualstudio.microsoft.com/visual-cpp-build-tools/
@echo off
setlocal ENABLEEXTENSIONS
set "all_good=true"

echo Checking requirements...

where cl >nul 2>&1
if %ERRORLEVEL%==0 (
    echo C++ compiler ready to use.
) else (
    echo C++ compiler NOT ready. Setup could encounter problems if Python version is 3.13.x+'.
)

where python >nul 2>nul
IF ERRORLEVEL 1 (
    echo Python not found
    set "all_good=false"
) ELSE (
    echo Python is intalled
)

where node >nul 2>nul
IF ERRORLEVEL 1 (
    echo Node.js not found
    set "all_good=false"
) ELSE (
    echo Node is intalled
)

where npm >nul 2>nul
IF ERRORLEVEL 1 (
    echo NPM not found
    set "all_good=false"
) ELSE (
    echo NPM is intalled
)

echo.
if "%all_good%"=="true" (
    call cd frontend
    call npm install
    call npm run build
    call cd ..
    call cd backend
    call pip install -r requirements.txt
    call pip install uvicorn
    call cd ..
    call python -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
) ELSE (
    echo "Setup aborted, try setting up manually."
)


