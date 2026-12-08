<#
.SYNOPSIS
    Builds ERP.Client and replaces ERP/ERP.Api/wwwroot with the build output.

.DESCRIPTION
    Runs `npm run build` (type-check + Vite build) in ERP.Client, then clears
    ERP.Api/wwwroot and copies ERP.Client/dist into it. wwwroot is treated as
    pure build output: anything else placed there is deleted.

.PARAMETER Install
    Run `npm ci` before building (use after pulling dependency changes).

.PARAMETER Test
    Run lint and tests before building; abort if they fail.

.EXAMPLE
    ./build-client.ps1
    ./build-client.ps1 -Install -Test
#>
[CmdletBinding()]
param(
    [switch]$Install,
    [switch]$Test
)

$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$clientDir = Join-Path $root 'ERP.Client'
$distDir = Join-Path $clientDir 'dist'
$wwwrootDir = Join-Path $root 'ERP\ERP.Api\wwwroot'

function Invoke-Npm {
    param([string[]]$NpmArgs)
    Write-Host "> npm $($NpmArgs -join ' ')" -ForegroundColor Cyan
    & npm @NpmArgs
    if ($LASTEXITCODE -ne 0) {
        throw "npm $($NpmArgs -join ' ') failed with exit code $LASTEXITCODE."
    }
}

Push-Location $clientDir
try {
    if ($Install) { Invoke-Npm @('ci') }
    if ($Test) {
        Invoke-Npm @('run', 'lint')
        Invoke-Npm @('test')
    }
    Invoke-Npm @('run', 'build')
}
finally {
    Pop-Location
}

if (-not (Test-Path (Join-Path $distDir 'index.html'))) {
    throw "Build output not found at $distDir; wwwroot left unchanged."
}

Write-Host "Replacing $wwwrootDir" -ForegroundColor Cyan
if (Test-Path $wwwrootDir) {
    Get-ChildItem -LiteralPath $wwwrootDir -Force |
        Remove-Item -Recurse -Force -Confirm:$false
}
else {
    New-Item -ItemType Directory -Path $wwwrootDir | Out-Null
}

Copy-Item -Path (Join-Path $distDir '*') -Destination $wwwrootDir -Recurse -Force

$count = (Get-ChildItem -LiteralPath $wwwrootDir -Recurse -File).Count
Write-Host "Done: copied $count files to wwwroot." -ForegroundColor Green
