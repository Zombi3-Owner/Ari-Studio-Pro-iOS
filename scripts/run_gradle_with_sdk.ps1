param(
    [Parameter(Mandatory=$true)][string]$SdkPath
)

$env:ANDROID_SDK_ROOT = $SdkPath
$env:ANDROID_HOME = $SdkPath
Set-StrictMode -Version Latest
Set-Location (Join-Path (Split-Path -Parent $MyInvocation.MyCommand.Definition) '..\android')
Write-Output "ANDROID_SDK_ROOT set to: $env:ANDROID_SDK_ROOT"
& .\gradlew assembleDebug --no-daemon
exit $LASTEXITCODE
