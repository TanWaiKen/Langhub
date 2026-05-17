param(
    [switch]$Deploy,
    [string]$FunctionName = "roleplay",
    [string]$Region = "us-east-1"
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$ScriptDir = $PSScriptRoot
$BuildDir  = Join-Path $ScriptDir "build"
$OutputZip = Join-Path $ScriptDir "roleplay_lambda.zip"

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  LangHub - Roleplay Lambda Packaging"  -ForegroundColor Cyan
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
# 3. Install dependencies (skip if none needed beyond boto3)
# --------------------------------------------------
Write-Host "[3/5] Checking Python dependencies..." -ForegroundColor Yellow
Write-Host "      No third-party deps to install (boto3 is built into Lambda runtime)." -ForegroundColor DarkGray

# --------------------------------------------------
# 4. Create ZIP
# --------------------------------------------------
Write-Host "[4/5] Creating deployment ZIP..." -ForegroundColor Yellow

$BuildContents = Join-Path $BuildDir "*"
Compress-Archive -Path $BuildContents -DestinationPath $OutputZip -Force

$ZipSizeMB = [math]::Round((Get-Item $OutputZip).Length / 1MB, 2)
$ZipMsg    = "      Created: roleplay_lambda.zip (" + $ZipSizeMB + " MB)"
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
Write-Host "  Package ready: roleplay_lambda.zip"    -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Lambda configuration:"        -ForegroundColor White
Write-Host "  Handler  : handler.lambda_handler"
Write-Host "  Runtime  : python3.12"
Write-Host "  Timeout  : 30s (recommended)"
Write-Host "  Memory   : 256 MB (recommended)"
Write-Host ""
Write-Host "Required IAM permissions on the execution role:" -ForegroundColor White
Write-Host "  bedrock:InvokeModel"
Write-Host "  Resource: arn:aws:bedrock:*::foundation-model/amazon.nova-pro-v1:0"
Write-Host ""
Write-Host "API Gateway setup:" -ForegroundColor White
Write-Host "  Method : POST"
Write-Host "  Path   : /roleplay"
Write-Host "  Integration: Lambda Proxy"
Write-Host ""
