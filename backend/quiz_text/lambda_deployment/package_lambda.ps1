param(
    [switch]$Deploy,
    [string]$FunctionName = "quiz-text-generator",
    [string]$Region = "us-east-1"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = $PSScriptRoot
$BuildDir  = Join-Path $ScriptDir "build"
$OutputZip = Join-Path $ScriptDir "quiz_text_lambda.zip"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LangHub - Quiz Lambda Packaging"       -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# --------------------------------------------------
# 1. Clean build directory
# --------------------------------------------------
Write-Host "[1/5] Cleaning build directory..." -ForegroundColor Yellow

if (Test-Path $BuildDir) {
    Remove-Item -Recurse -Force $BuildDir
}
New-Item -ItemType Directory -Path $BuildDir | Out-Null

if (Test-Path $OutputZip) {
    Remove-Item -Force $OutputZip
}

Write-Host "      Done." -ForegroundColor Green

# --------------------------------------------------
# 2. Copy source files
# --------------------------------------------------
Write-Host "[2/5] Copying source files..." -ForegroundColor Yellow

Copy-Item (Join-Path $ScriptDir "handler.py") $BuildDir

$ServicesSource = Join-Path $ScriptDir "services"
$ServicesDest   = Join-Path $BuildDir  "services"
Copy-Item -Recurse $ServicesSource $ServicesDest

$ConfigSource = Join-Path $ScriptDir "config"
$ConfigDest   = Join-Path $BuildDir  "config"
Copy-Item -Recurse $ConfigSource $ConfigDest

Write-Host "      Done." -ForegroundColor Green

# --------------------------------------------------
# 3. Install dependencies (skip if none)
# --------------------------------------------------
Write-Host "[3/5] Installing Python dependencies..." -ForegroundColor Yellow

$ReqFile = Join-Path $ScriptDir "requirements.txt"
$Deps    = @()

if (Test-Path $ReqFile) {
    $Deps = @(Get-Content $ReqFile | Where-Object { $_ -match "^\s*[^#\s]" })
}

if ($Deps.Count -lt 1) {
    Write-Host "      No third-party deps to install (boto3 is built into Lambda runtime)." -ForegroundColor DarkGray
} else {
    pip install --requirement $ReqFile --target $BuildDir --upgrade --no-cache-dir --quiet
    if ($LASTEXITCODE -ne 0) {
        Write-Error "pip install failed. Aborting."
        exit 1
    }
    Write-Host "      Done." -ForegroundColor Green
}

# --------------------------------------------------
# 4. Create ZIP
# --------------------------------------------------
Write-Host "[4/5] Creating deployment ZIP..." -ForegroundColor Yellow

$BuildContents = Join-Path $BuildDir "*"
Compress-Archive -Path $BuildContents -DestinationPath $OutputZip -Force

$ZipSizeMB = [math]::Round((Get-Item $OutputZip).Length / 1MB, 2)
$ZipMsg    = "      Created: quiz_text_lambda.zip (" + $ZipSizeMB + " MB)"
Write-Host $ZipMsg -ForegroundColor Green

# --------------------------------------------------
# 5. Deploy (optional)
# --------------------------------------------------
if ($Deploy) {
    $DeployMsg = "[5/5] Deploying to AWS Lambda: " + $FunctionName
    Write-Host $DeployMsg -ForegroundColor Yellow

    if (-not (Get-Command aws -ErrorAction SilentlyContinue)) {
        Write-Error "AWS CLI not found. Install it from https://aws.amazon.com/cli/ and try again."
        exit 1
    }

    $ZipArg = "fileb://" + $OutputZip
    aws lambda update-function-code `
        --function-name $FunctionName `
        --zip-file $ZipArg `
        --region $Region `
        --output json

    if ($LASTEXITCODE -ne 0) {
        Write-Error "Lambda deployment failed."
        exit 1
    }

    Write-Host "      Deployed successfully." -ForegroundColor Green
} else {
    Write-Host "[5/5] Skipping deployment (pass -Deploy to upload)." -ForegroundColor DarkGray
}

# --------------------------------------------------
# Summary
# --------------------------------------------------
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Package ready: quiz_text_lambda.zip"   -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Lambda configuration:"   -ForegroundColor White
Write-Host "  Handler  : handler.lambda_handler"
Write-Host "  Runtime  : python3.12"
Write-Host "  Timeout  : 60s (recommended - quiz generation is slower)"
Write-Host "  Memory   : 256 MB (recommended)"
Write-Host ""
Write-Host "Required IAM permission on the execution role:"
Write-Host "  bedrock:InvokeModel"
Write-Host "  Resource: arn:aws:bedrock:*::foundation-model/amazon.nova-pro-v1:0"
Write-Host ""
Write-Host "Optional Lambda environment variables:"
Write-Host "  AWS_REGION        default: us-east-1"
Write-Host "  BEDROCK_MODEL_ID  default: amazon.nova-pro-v1:0"
Write-Host "  MAX_TOKENS        default: 4096"
Write-Host "  TEMPERATURE       default: 0.5"
Write-Host "  NUM_QUESTIONS     default: 3"
Write-Host ""
