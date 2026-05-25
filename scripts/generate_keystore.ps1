# Generate Android signing keystore using keytool (Java must be installed and keytool in PATH)
# Usage: .\scripts\generate_keystore.ps1 -KeystorePath .\my-release-key.keystore -Alias my-key-alias
Set-StrictMode -Version Latest
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
Set-Location $rootDir

param(
  [string]$KeystorePath = ".\my-release-key.keystore",
  [string]$Alias = "my-key-alias"
)

if (-Not (Get-Command keytool -ErrorAction SilentlyContinue)) {
  Write-Error "keytool not found. Install JDK and ensure keytool is in PATH."; exit 1
}

$keytoolCmd = "keytool -genkey -v -keystore `"$KeystorePath`" -keyalg RSA -keysize 2048 -validity 10000 -alias `"$Alias`""
Write-Output "Running: $keytoolCmd"
Invoke-Expression $keytoolCmd
if ($LASTEXITCODE -ne 0) { Write-Error "keytool failed."; exit 1 }
Write-Output "Keystore generated at $KeystorePath"