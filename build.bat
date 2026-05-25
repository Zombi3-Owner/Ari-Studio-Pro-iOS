@echo off
setlocal enabledelayedexpansion
set "ANDROID_SDK_ROOT=C:\Users\lowbu\AppData\Local\Android\Sdk"
set "ANDROID_HOME=C:\Users\lowbu\AppData\Local\Android\Sdk"
cd /d "C:\work\Ari Studio Pro Android\android"
echo ANDROID_SDK_ROOT=%ANDROID_SDK_ROOT%
echo ANDROID_HOME=%ANDROID_HOME%
call gradlew.bat assembleDebug --no-daemon
exit /b %ERRORLEVEL%
