# PowerShell startup script for Microgrid Platform
Write-Host "=====================================================================" -ForegroundColor Cyan
Write-Host " Starting Microgrid Energy Mix Optimizer Platform" -ForegroundColor Cyan
Write-Host "=====================================================================" -ForegroundColor Cyan

$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path

# Ensure Node is in PATH if installed in user directory
$nodeDir = "C:\Users\$env:USERNAME\nodejs\node-v22.14.0-win-x64"
if (Test-Path $nodeDir) {
    $env:Path = "$nodeDir;$env:Path"
}

Write-Host "`n[1/2] Launching Backend on http://localhost:8000..." -ForegroundColor Green
$backendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\backend'; `$env:PYTHONPATH = '$projectRoot\backend'; .venv\Scripts\python.exe -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload" -PassThru

Start-Sleep -Seconds 3

Write-Host "[2/2] Launching React Frontend on http://localhost:5173..." -ForegroundColor Green
$frontendJob = Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$projectRoot\frontend'; `$env:Path = '$nodeDir;' + `$env:Path; npm run dev" -PassThru

Write-Host "`n=====================================================================" -ForegroundColor Cyan
Write-Host " Microgrid Control Center is running:" -ForegroundColor Green
Write-Host " -> Frontend:  http://localhost:5173" -ForegroundColor Yellow
Write-Host " -> Swagger:   http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host "=====================================================================" -ForegroundColor Cyan
