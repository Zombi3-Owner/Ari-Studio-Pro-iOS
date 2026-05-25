# Setup Android SDK local.properties from an existing SDK installation path.
# Usage: Run from project root: powershell -ExecutionPolicy Bypass -File .\scripts\setup_android_sdk.ps1 -SdkDir <path>

param(
    [Parameter(Mandatory=$true)]
    [string]$SdkDir
)

Set-StrictMode -Version Latest
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
Set-Location $rootDir

$androidSdk = Resolve-Path -Path $SdkDir -ErrorAction SilentlyContinue
if (-Not $androidSdk) {
    Write-Error "The specified Android SDK path '$SdkDir' does not exist."
    exit 1
}

$localPropertiesPath = Join-Path $rootDir 'android\local.properties'
Write-Output "Writing local.properties to $localPropertiesPath"
"sdk.dir=$($androidSdk.Path)" | Set-Content -Path $localPropertiesPath -Encoding UTF8
Write-Output "Created local.properties."
exit 0
