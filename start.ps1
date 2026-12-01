param(
    [int]$BackendPort = 8000,
    [int]$FrontendPort = 3001
)

$ErrorActionPreference = "Stop"
$Root = Split-Path -Parent $MyInvocation.MyCommand.Path

Write-Host "Starting Agent Master OS..." -ForegroundColor Green
Write-Host "  Backend:  http://localhost:$BackendPort" -ForegroundColor Cyan
Write-Host "  Frontend: http://localhost:$FrontendPort" -ForegroundColor Cyan

$backendProc = Start-Process -FilePath "uv" `
    -ArgumentList "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "$BackendPort" `
    -WorkingDirectory (Join-Path $Root "backend") `
    -PassThru -NoNewWindow

$frontendProc = Start-Process -FilePath "npm.cmd" `
    -ArgumentList "run", "dev", "--", "-p", "$FrontendPort" `
    -WorkingDirectory (Join-Path $Root "frontend") `
    -PassThru -NoNewWindow

Write-Host "Both processes running. Press Ctrl+C to stop." -ForegroundColor Yellow

try {
    while (-not $backendProc.HasExited -and -not $frontendProc.HasExited) {
        Start-Sleep -Seconds 1
    }
}
finally {
    Write-Host "`nStopping Agent Master OS..." -ForegroundColor Yellow
    if (-not $backendProc.HasExited) { Stop-Process -Id $backendProc.Id -Force -ErrorAction SilentlyContinue }
    if (-not $frontendProc.HasExited) { Stop-Process -Id $frontendProc.Id -Force -ErrorAction SilentlyContinue }
}
