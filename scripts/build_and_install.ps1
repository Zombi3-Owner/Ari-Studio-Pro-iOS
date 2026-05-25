# Build debug APK and install on connected device
# Usage: Run from project root: .\scripts\build_and_install.ps1
Set-StrictMode -Version Latest
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
Set-Location $rootDir

if (-Not (Test-Path "android")) { Write-Error "android/ not found. Run .\scripts\run_capacitor.ps1 first."; exit 1 }

Write-Output "Building debug APK..."
Push-Location android
./gradlew assembleDebug
$code = $LASTEXITCODE
Pop-Location
if ($code -ne 0) { Write-Error "Gradle build failed. Open android/ in Android Studio for details."; exit 1 }

$apk = Join-Path -Path "android/app/build/outputs/apk/debug" -ChildPath "app-debug.apk"
if (-Not (Test-Path $apk)) { Write-Error "APK not found at $apk"; exit 1 }

Write-Output "Installing APK on connected device..."
adb install -r $apk
if ($LASTEXITCODE -ne 0) { Write-Error "adb install failed. Ensure adb is in PATH and a device/emulator is connected."; exit 1 }

Write-Output "Installed $apk to device. Launch app on device to test."