Write-Host "Starting SmartPatch - Smart Contract Vulnerability Patcher" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan

# Backend
Write-Host "`nStarting backend server..." -ForegroundColor Yellow
cd backend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; .\.venv313\Scripts\Activate.ps1; python -m uvicorn main:app --reload --port 8000"

Start-Sleep -Seconds 3

# Frontend
Write-Host "Starting frontend server..." -ForegroundColor Yellow
cd ..\frontend
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$PWD'; npm run dev"

Start-Sleep -Seconds 5

Write-Host "`nServers starting..." -ForegroundColor Green
Write-Host "Backend: http://localhost:8000" -ForegroundColor Green
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "`nOpening browser..." -ForegroundColor Green

Start-Sleep -Seconds 3
Start-Process "http://localhost:5173"
