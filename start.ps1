param(
    [ValidateRange(1, 65535)]
    [int]$Port,
    [switch]$NoBrowser,
    [switch]$Foreground,
    [switch]$Build
)

$ErrorActionPreference = 'Stop'
Push-Location -LiteralPath $PSScriptRoot
try {
    if (!$Port) {
        $portConfig = Select-String -LiteralPath '.env' -Pattern '^\s*YOULIAO_PORT\s*=\s*(\d+)\s*$' -ErrorAction SilentlyContinue | Select-Object -First 1
        $Port = if ($env:YOULIAO_PORT) { [int]$env:YOULIAO_PORT } elseif ($portConfig) { [int]$portConfig.Matches[0].Groups[1].Value } else { 8765 }
    }
    if ($Port -lt 1 -or $Port -gt 65535) { throw 'YOULIAO_PORT must be between 1 and 65535.' }
    $appUrl = "http://127.0.0.1:$Port"
    $pythonPath = Join-Path $PSScriptRoot '.venv\Scripts\python.exe'
    $runningApp = $null
    try { $runningApp = Invoke-RestMethod "$appUrl/api/health" -TimeoutSec 2 } catch {}
    if ($runningApp.app -eq 'you-liao' -and !$Foreground -and !$Build) {
        Write-Host "YouLiao is already running: $appUrl"
        if (!$NoBrowser) { Start-Process $appUrl }
        return
    }
    if (!(Test-Path -LiteralPath $pythonPath)) {
        if (Get-Command uv -ErrorAction SilentlyContinue) {
            & uv venv --python 3.12
        } elseif (Get-Command py -ErrorAction SilentlyContinue) {
            & py -m venv .venv
        } else {
            throw 'Python 3.12 or uv is required.'
        }
        if ($LASTEXITCODE) { throw 'The Python virtual environment could not be created.' }
    }
    & $pythonPath -c "from importlib.util import find_spec; raise SystemExit(not all(find_spec(m) for m in ('fastapi', 'httpx', 'uvicorn', 'dotenv')))"
    if ($LASTEXITCODE) {
        if (Get-Command uv -ErrorAction SilentlyContinue) {
            & uv pip install --python $pythonPath -r requirements.txt
        } else {
            & $pythonPath -m pip install -r requirements.txt
        }
        if ($LASTEXITCODE) { throw 'Installation of Python dependencies failed.' }
    }
    if ($Build -or !(Test-Path -LiteralPath 'dist\index.html')) {
        if (!(Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
            throw 'Node.js is required to build the TypeScript frontend.'
        }
        if (!(Test-Path -LiteralPath 'node_modules\.bin')) {
            & npm.cmd ci --no-audit --no-fund
            if ($LASTEXITCODE) { throw 'Installation of frontend dependencies failed.' }
        }
        & npm.cmd run build
        if ($LASTEXITCODE -or !(Test-Path -LiteralPath 'dist\index.html')) {
            throw 'TypeScript frontend build failed.'
        }
    }
    if ($runningApp.app -eq 'you-liao') {
        Write-Host "Updated the frontend at $appUrl"
        if (!$NoBrowser) { Start-Process $appUrl }
        return
    }
    if ($Foreground) {
        & $pythonPath -m scripts.serve --port $Port
        if ($LASTEXITCODE) { throw 'The local server exited with an error.' }
        return
    }
    $logDir = Join-Path $PSScriptRoot 'data\logs'
    New-Item -Path $logDir -ItemType Directory -Force | Out-Null
    $server = Start-Process -FilePath $pythonPath -ArgumentList @('-m', 'scripts.serve', '--port', "$Port") `
        -WorkingDirectory $PSScriptRoot -WindowStyle Hidden -PassThru `
        -RedirectStandardOutput (Join-Path $logDir "server-$Port.out.log") `
        -RedirectStandardError (Join-Path $logDir "server-$Port.err.log")
    $healthy = $false
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        $server.Refresh()
        if ($server.HasExited) { break }
        try {
            $check = Invoke-RestMethod "$appUrl/api/health" -TimeoutSec 1
            if ($check.app -eq 'you-liao') { $healthy = $true; break }
        } catch {}
        Start-Sleep -Milliseconds 400
    }
    if (!$healthy) { throw "Local startup failed. See data\logs\server-$Port.err.log." }
    $liveSocket = Get-NetTCPConnection -LocalPort $Port -LocalAddress '127.0.0.1' -State Listen -ErrorAction SilentlyContinue | Select-Object -First 1
    $serverId = if ($liveSocket) { $liveSocket.OwningProcess } else { $server.Id }
    Write-Host "YouLiao is running: $appUrl (PID $serverId)"
    if (!$NoBrowser) { Start-Process $appUrl }
} finally {
    Pop-Location
}
