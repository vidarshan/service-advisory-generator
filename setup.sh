#!/bin/bash

# Pre-req: node, npm, python3 in PATH, C++ compiler (clang or gcc)
all_good=true

echo "Checking requirements..."

if command -v clang >/dev/null 2>&1 || command -v gcc >/dev/null 2>&1; then
    echo "C++ compiler is ready."
else
    echo "C++ compiler NOT found. Setup could encounter problems if Python version is 3.13+."
fi

if command -v python3 >/dev/null 2>&1; then
    echo "Python is installed."
else
    echo "Python not found."
    all_good=false
fi

if command -v node >/dev/null 2>&1; then
    echo "Node is installed."
else
    echo "Node.js not found."
    all_good=false
fi

if command -v npm >/dev/null 2>&1; then
    echo "NPM is installed."
else
    echo "NPM not found."
    all_good=false
fi

echo

if [ "$all_good" = true ]; then
    cd frontend || exit
    npm install
    npm run build
    cd ..

    cd backend || exit
    pip3 install -r requirements.txt
    pip3 install uvicorn

    cd ..
    python3 -m uvicorn backend.main:app --reload --host 0.0.0.0 --port 8000
else
    echo "Setup aborted, try setting up manually."
fi
