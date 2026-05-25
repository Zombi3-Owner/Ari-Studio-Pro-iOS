# Build the Android debug APK and print the output path.
# Usage: Run from project root: powershell -ExecutionPolicy Bypass -File .\scripts\build_debug.ps1 [-SdkDir <path>]

param(
    [string]$SdkDir
)

Set-StrictMode -Version Latest
$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Definition
$rootDir = Split-Path -Parent $scriptDir
Set-Location $rootDir

$apkPath = Join-Path $rootDir 'android\app\build\outputs\apk\debug\app-debug.apk'
$jdkFallback = Join-Path $env:USERPROFILE '.jdks\jdk-17.0.19+10'
$localPropertiesPath = Join-Path $rootDir 'android\local.properties'

function Write-ErrorAndExit($message, $code = 1) {
    Write-Error $message
    exit $code
}

if (Get-Process java -ErrorAction SilentlyContinue) {
    Write-ErrorAndExit "A Java/Gradle process is already running. Wait for it to finish or stop the process before rerunning this script."
}

if (-Not (Get-Command java -ErrorAction SilentlyContinue)) {
    if (Test-Path $jdkFallback) {
        Write-Output "Using local JDK at $jdkFallback"
        $env:JAVA_HOME = $jdkFallback
        $env:Path = "$jdkFallback\bin;$env:Path"
    } else {
        Write-ErrorAndExit "Java is not available in PATH and no local JDK was found at $jdkFallback. Install a JDK or update JAVA_HOME."
    }
}

$androidSdk = $null
if ($SdkDir) { $androidSdk = $SdkDir }
if (-Not $androidSdk -and $env:ANDROID_SDK_ROOT) { $androidSdk = $env:ANDROID_SDK_ROOT }
if (-Not $androidSdk -and $env:ANDROID_HOME) { $androidSdk = $env:ANDROID_HOME }

$commonSdkPaths = @(
    'C:\Users\lowbu\AppData\Local\Android\Sdk',
    'C:\Android\sdk',
    'C:\Android\Sdk',
    'C:\Program Files\Android\Android Studio\Sdk',
    'C:\Program Files (x86)\Android\android-sdk'
)
foreach ($candidate in $commonSdkPaths) {
    if (-Not $androidSdk -and (Test-Path $candidate)) {
        $androidSdk = $candidate
    }
}

if (-Not $androidSdk -and Test-Path $localPropertiesPath) {
    $lines = Get-Content $localPropertiesPath | Where-Object { $_ -and -not $_.Trim().StartsWith('#') }
    foreach ($line in $lines) {
        if ($line -match '^(sdk\.dir|ndk\.dir)=(.+)$') {
            $androidSdk = $matches[2].Trim()
            break
        }
    }
}

if (-Not $androidSdk) {
    Write-ErrorAndExit "Android SDK location not found. Set ANDROID_SDK_ROOT or ANDROID_HOME, or pass -SdkDir to this script."
}

if (-Not (Test-Path $androidSdk)) {
    Write-ErrorAndExit "The Android SDK path '$androidSdk' does not exist. Verify the path and try again."
}

Write-Output "Using Android SDK at $androidSdk"

# Ensure Gradle sees the SDK path in the current process environment
$env:ANDROID_SDK_ROOT = $androidSdk
$env:ANDROID_HOME = $androidSdk

if (-Not (Test-Path $localPropertiesPath) -or -Not (Select-String -Path $localPropertiesPath -Pattern '^sdk\.dir=' -Quiet)) {
    Write-Output "Writing local.properties to point to the SDK path."
    "sdk.dir=$androidSdk" | Set-Content -Path $localPropertiesPath -Encoding UTF8
}

Write-Output "Building debug APK..."
Push-Location (Join-Path $rootDir 'android')
& .\gradlew assembleDebug
$exitCode = $LASTEXITCODE
Pop-Location

if ($exitCode -ne 0) {
    Write-ErrorAndExit "Gradle debug build failed with exit code $exitCode." $exitCode
}

if (-Not (Test-Path $apkPath)) {
    Write-ErrorAndExit "Build completed but APK was not found at $apkPath."
}

Write-Output "Debug APK built successfully: $apkPath"
Write-Output "Size: $([math]::Round((Get-Item $apkPath).Length / 1MB, 2)) MB"
exit 0
