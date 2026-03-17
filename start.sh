#!/bin/bash
set -e

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

cd "$ROOT_DIR/backend"
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
solc-select install 0.8.0
solc-select use 0.8.0

cd "$ROOT_DIR/frontend"
npm install

cd "$ROOT_DIR/backend"
uvicorn main:app --reload --port 8000 &
BACKEND_PID=$!

cd "$ROOT_DIR/frontend"
npm run dev &
FRONTEND_PID=$!

if command -v xdg-open >/dev/null 2>&1; then
  xdg-open http://localhost:5173
elif command -v open >/dev/null 2>&1; then
  open http://localhost:5173
fi

trap "kill $BACKEND_PID $FRONTEND_PID" EXIT
wait
