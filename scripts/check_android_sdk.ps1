$paths = @(
    'C:\Users\lowbu\AppData\Local\Android\Sdk',
    'C:\Android\sdk',
    'C:\Android\Sdk',
    'C:\Program Files\Android\Android Studio\sdk',
    'C:\Program Files (x86)\Android\android-sdk',
    'C:\Users\lowbu\AppData\Local\Programs\Android\Android Studio\Sdk'
)
foreach ($path in $paths) {
    Write-Output "$path => $(Test-Path $path)"
}
$cmd = Get-Command sdkmanager -ErrorAction SilentlyContinue
$sdkPath = @($paths | Where-Object { Test-Path $_ })[0]
if (-not $cmd -and $sdkPath) {
    $candidatePaths = @(
        (Join-Path $sdkPath 'cmdline-tools\latest\bin\sdkmanager.bat'),
        (Join-Path $sdkPath 'cmdline-tools\latest\bin\sdkmanager'),
        (Join-Path $sdkPath 'cmdline-tools\bin\sdkmanager.bat'),
        (Join-Path $sdkPath 'tools\bin\sdkmanager.bat'),
        (Join-Path $sdkPath 'tools\bin\sdkmanager')
    )
    $cmdPath = $candidatePaths | Where-Object { Test-Path $_ } | Select-Object -First 1
    if ($cmdPath) {
        $cmd = [PSCustomObject]@{ Source = $cmdPath }
    }
}
if ($cmd) {
    Write-Output "sdkmanager found: $($cmd.Source)"
    if ($sdkPath) {
        $licenseDir = Join-Path $sdkPath 'licenses'
        if (Test-Path $licenseDir) {
            Write-Output "Android SDK license folder found: $licenseDir"
            Get-ChildItem -Path $licenseDir -File | ForEach-Object { Write-Output "  License: $($_.Name)" }
        } else {
            Write-Output "Warning: Android SDK licenses folder not found. Run 'sdkmanager --licenses' to accept licenses."
        }
    } else {
        Write-Output "Warning: Android SDK installation path was not found, so license status cannot be verified."
    }
} else {
    Write-Output "sdkmanager not found"
}
