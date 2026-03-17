Write-Host "SmartPatch System Test" -ForegroundColor Cyan
Write-Host "=====================" -ForegroundColor Cyan

$allGood = $true

# Test 1: Check backend files
Write-Host "`n[1/6] Checking backend files..." -ForegroundColor Yellow
$backendFiles = @(
    "backend\main.py",
    "backend\api\routes.py",
    "backend\api\models.py",
    "backend\analyzer\slither_runner.py",
    "backend\llm\patch_generator.py",
    "backend\.env"
)
foreach ($file in $backendFiles) {
    if (Test-Path $file) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $allGood = $false
    }
}

# Test 2: Check frontend files
Write-Host "`n[2/6] Checking frontend files..." -ForegroundColor Yellow
$frontendFiles = @(
    "frontend\src\App.jsx",
    "frontend\src\components\CodeEditor.jsx",
    "frontend\src\components\AttackSimulator.jsx",
    "frontend\src\components\ExploitViewer.jsx",
    "frontend\src\utils\pdfGenerator.js",
    "frontend\package.json"
)
foreach ($file in $frontendFiles) {
    if (Test-Path $file) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $allGood = $false
    }
}

# Test 3: Check demo contracts
Write-Host "`n[3/6] Checking demo contracts..." -ForegroundColor Yellow
$demoFiles = @(
    "demo_contracts\reentrancy_vulnerable.sol",
    "demo_contracts\overflow_vulnerable.sol",
    "demo_contracts\txorigin_vulnerable.sol"
)
foreach ($file in $demoFiles) {
    if (Test-Path $file) {
        Write-Host "  ✓ $file" -ForegroundColor Green
    } else {
        Write-Host "  ✗ $file MISSING" -ForegroundColor Red
        $allGood = $false
    }
}

# Test 4: Check Python venv
Write-Host "`n[4/6] Checking Python environment..." -ForegroundColor Yellow
if (Test-Path "backend\.venv313\Scripts\python.exe") {
    Write-Host "  ✓ Python venv exists" -ForegroundColor Green
    
    # Check if slither is installed
    $slitherPath = "backend\.venv313\Scripts\slither.exe"
    if (Test-Path $slitherPath) {
        Write-Host "  ✓ Slither installed" -ForegroundColor Green
    } else {
        Write-Host "  ✗ Slither NOT installed" -ForegroundColor Red
        Write-Host "    Run: cd backend && pip install -r requirements.txt" -ForegroundColor Yellow
        $allGood = $false
    }
} else {
    Write-Host "  ✗ Python venv NOT found" -ForegroundColor Red
    $allGood = $false
}

# Test 5: Check API key
Write-Host "`n[5/6] Checking API key..." -ForegroundColor Yellow
$envContent = Get-Content "backend\.env" -Raw
if ($envContent -match "ANTHROPIC_API_KEY=sk-ant-" -or $envContent -match "OPENAI_API_KEY=sk-") {
    Write-Host "  ✓ API key appears to be set" -ForegroundColor Green
} elseif ($envContent -match "your_key_here") {
    Write-Host "  ⚠ API key NOT set (still placeholder)" -ForegroundColor Yellow
    Write-Host "    Edit backend\.env and add your API key" -ForegroundColor Yellow
    $allGood = $false
} else {
    Write-Host "  ? Could not verify API key" -ForegroundColor Yellow
}

# Test 6: Check node_modules
Write-Host "`n[6/6] Checking frontend dependencies..." -ForegroundColor Yellow
if (Test-Path "frontend\node_modules") {
    Write-Host "  ✓ node_modules exists" -ForegroundColor Green
} else {
    Write-Host "  ✗ node_modules NOT found" -ForegroundColor Red
    Write-Host "    Run: cd frontend && npm install" -ForegroundColor Yellow
    $allGood = $false
}

# Final result
Write-Host "`n" -NoNewline
Write-Host "================================" -ForegroundColor Cyan
if ($allGood) {
    Write-Host "✅ ALL TESTS PASSED!" -ForegroundColor Green
    Write-Host "================================" -ForegroundColor Cyan
    Write-Host "`nYou're ready to start the demo!" -ForegroundColor Green
    Write-Host "Run: .\start.ps1" -ForegroundColor Cyan
} else {
    Write-Host "❌ SOME TESTS FAILED" -ForegroundColor Red
    Write-Host "================================" -ForegroundColor Cyan
    Write-Host "`nFix the issues above, then run this test again." -ForegroundColor Yellow
}

Write-Host ""
