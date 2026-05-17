param(
    [switch]$Deploy,
    [string]$FunctionName = "polly-tts",
    [string]$Region = "us-east-1"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = $PSScriptRoot
$BuildDir  = Join-Path $ScriptDir "build"
$OutputZip = Join-Path $ScriptDir "polly_tts_lambda.zip"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LangHub - Polly TTS Lambda Packaging" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# 1. Clean
Write-Host "[1/4] Cleaning build directory..." -ForegroundColor Yellow
if (Test-Path $BuildDir) { Remove-Item -Recurse -Force $BuildDir }
New-Item -ItemType Directory -Path $BuildDir | Out-Null
if (Test-Path $OutputZip) { Remove-Item -Force $OutputZip }
Write-Host "      Done." -ForegroundColor Green

# 2. Copy source
Write-Host "[2/4] Copying source files..." -ForegroundColor Yellow
Copy-Item (Join-Path $ScriptDir "handler.py") $BuildDir
Copy-Item -Recurse (Join-Path $ScriptDir "config") (Join-Path $BuildDir "config")
Write-Host "      Done." -ForegroundColor Green

# 3. Create ZIP
Write-Host "[3/4] Creating deployment ZIP..." -ForegroundColor Yellow
Compress-Archive -Path (Join-Path $BuildDir "*") -DestinationPath $OutputZip -Force
$ZipSizeMB = [math]::Round((Get-Item $OutputZip).Length / 1MB, 2)
Write-Host "      Created: polly_tts_lambda.zip ($ZipSizeMB MB)" -ForegroundColor Green

# 4. Deploy (optional)
if ($Deploy) {
    Write-Host "[4/4] Deploying to AWS Lambda: $FunctionName" -ForegroundColor Yellow
    if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
        Write-Error "AWS CLI not found."
        exit 1
    }
    aws lambda update-function-code --function-name $FunctionName --zip-file "fileb://$OutputZip" --region $Region --output json
    if ($LASTEXITCODE -ne 0) { Write-Error "Deployment failed."; exit 1 }
    Write-Host "      Deployed successfully." -ForegroundColor Green
} else {
    Write-Host "[4/4] Skipping deployment (pass -Deploy to upload)." -ForegroundColor DarkGray
}

Write-Host ""
Write-Host "Lambda configuration:" -ForegroundColor White
Write-Host "  Handler  : handler.lambda_handler"
Write-Host "  Runtime  : python3.12"
Write-Host "  Timeout  : 10s"
Write-Host "  Memory   : 128 MB"
Write-Host ""
Write-Host "Required IAM permission:" -ForegroundColor White
Write-Host "  polly:SynthesizeSpeech"
Write-Host ""
