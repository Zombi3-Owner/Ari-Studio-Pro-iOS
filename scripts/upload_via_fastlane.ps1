# Usage: place your service_account.json at fastlane/service_account.json
# Then run this script from repository root to upload AAB to internal track

Set-Location -LiteralPath 'C:\work\Ari Studio Pro Android\android'
if (-Not (Test-Path '..\fastlane\service_account.json')) {
  Write-Error 'fastlane/service_account.json not found. Place your service account JSON there.'
  exit 1
}

# Ensure fastlane is installed and available in PATH
fastlane supply --aab app\build\outputs\bundle\release\app-release.aab --package_name com.ari.studio --json_key ..\fastlane\service_account.json --track internal
