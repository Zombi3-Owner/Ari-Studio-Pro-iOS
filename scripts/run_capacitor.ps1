# Runs npm install, adds Android native project if missing, and syncs web assets to Android
# Usage: Open PowerShell as Administrator and run: .\scripts\run_capacitor.ps1

Set-StrictMode -Version Latest
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
Set-Location $rootDir

Write-Output "Installing npm dependencies in $rootDir..."
npm install
if ($LASTEXITCODE -ne 0) { Write-Error "npm install failed. Ensure Node.js and npm are installed."; exit 1 }

$androidGradleWrapper = Join-Path "android" "gradlew"
$androidGradleWrapperBat = Join-Path "android" "gradlew.bat"
$androidExists = Test-Path "android"
$androidNeedsClean = $androidExists -and (-Not (Test-Path $androidGradleWrapper -PathType Leaf) -and -Not (Test-Path $androidGradleWrapperBat -PathType Leaf))

if ($androidNeedsClean) {
  $backupPath = "android_old_backup"
  if (Test-Path $backupPath) { Remove-Item $backupPath -Recurse -Force }
  Write-Output "Found existing incomplete android/ folder. Attempting to back it up to $backupPath."
  try {
    Rename-Item "android" $backupPath -Force
  } catch {
    Write-Warning "Rename failed: $_. Attempting to remove the existing android/ folder."
    try {
      Remove-Item "android" -Recurse -Force -ErrorAction Stop
    } catch {
      Write-Warning "Remove-Item also failed: $_"
      Write-Output "The android/ folder may be locked by Android Studio, Gradle, or File Explorer. Close those apps and retry."
      Write-Output "Inspecting android/ attributes to help diagnose the issue:"
      Get-ChildItem "android" -Recurse -Force | Select-Object FullName, Attributes | ForEach-Object { Write-Output $_ }
      Write-Error "Cannot remove or rename existing android/ folder. Run PowerShell as Administrator, then retry or manually delete/rename android/."; exit 1
    }
  }
  $androidExists = Test-Path "android"
}

if (-Not $androidExists) {
  Write-Output "Android native project missing or incomplete. Running npx cap add android..."
  npx cap add android
  if ($LASTEXITCODE -ne 0) {
    Write-Warning "First attempt to add Android failed. Cleaning android/ and retrying."
    if (Test-Path "android") {
      Remove-Item "android" -Recurse -Force -ErrorAction SilentlyContinue
    }
    npx cap add android
    if ($LASTEXITCODE -ne 0) {
      Write-Error "npx cap add android failed again. Please delete or rename the android/ folder manually and rerun this script."
      if (Test-Path "android") {
        Write-Output "Current android/ contents:"
        Get-ChildItem "android" -Recurse | Select-Object FullName | ForEach-Object { Write-Output $_.FullName }
      }
      exit 1
    }
  }
} else {
  Write-Output "Android project exists and appears complete; skipping cap add."
}

Write-Output "Syncing Capacitor plugins and web assets (npx cap sync android)..."
npx cap sync android
if ($LASTEXITCODE -ne 0) { Write-Error "npx cap sync android failed."; exit 1 }

Write-Output "Done. You can now open the Android project with: npx cap open android or open android/ in Android Studio."
