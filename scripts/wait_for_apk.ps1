# Wait for the Android debug APK to exist and display its final path.
# Usage: Run from project root: powershell -ExecutionPolicy Bypass -File .\scripts\wait_for_apk.ps1

param(
    [int]$TimeoutSeconds = 3600,
    [int]$PollIntervalSeconds = 5
)

Set-StrictMode -Version Latest
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
Set-Location $rootDir

$apkPath = Join-Path $rootDir 'android\app\build\outputs\apk\debug\app-debug.apk'
Write-Output "Waiting for APK: $apkPath"
$startTime = Get-Date

while (-Not (Test-Path $apkPath)) {
    $elapsed = (Get-Date) - $startTime
    if ($elapsed.TotalSeconds -ge $TimeoutSeconds) {
        Write-Error "Timeout reached after $TimeoutSeconds seconds. APK not found."
        exit 1
    }
    Write-Output "Still waiting... ($([math]::Round($elapsed.TotalSeconds))s elapsed)"
    Start-Sleep -Seconds $PollIntervalSeconds
}

Write-Output "APK ready: $apkPath"
Write-Output "File size: $([math]::Round((Get-Item $apkPath).Length / 1MB, 2)) MB"
exit 0
