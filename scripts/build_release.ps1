# Build a release AAB for Google Play. Requires Android Studio/SDK and a valid signing config in android/app/build.gradle.
# Usage: .\scripts\build_release.ps1

Set-StrictMode -Version Latest
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
Set-Location $rootDir

if (-Not (Test-Path "android\gradlew")) {
  Write-Error "Gradle wrapper not found. Make sure the Android project exists and npx cap add android has completed successfully."; exit 1
}

Write-Output "Building release bundle..."
Push-Location android
./gradlew bundleRelease
if ($LASTEXITCODE -ne 0) {
  Write-Error "Release build failed."; exit 1
}
Pop-Location
Write-Output "Release AAB built at android/app/build/outputs/bundle/release/app-release.aab"
