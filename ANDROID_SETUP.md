# Ari Studio Pro — Android Setup & Deployment Guide

## Overview
This folder contains a Capacitor-wrapped Android version of Ari Studio Pro. The web app (in `www/`) has been ported from the Electron desktop version to run on Android with native Capacitor plugins for file storage and microphone permissions.

---

## Quick Start (Local Machine)

### 1. Install Dependencies
Run this command in the `c:\work\Ari Studio Pro Android` folder:

```bash
npm install
```

This installs:
- `@capacitor/core`, `@capacitor/cli`
- `@capacitor/android` (for Android native bridge)
- `@capacitor/filesystem` (for saving/loading projects)
- `@capacitor/permissions` (for microphone access requests)

### 2. Create Android Native Project
After npm install, run:

```bash
npx cap add android
```

This creates an `android/` subfolder with the native Android project structure. If you already have an `android/` folder, use:

```bash
npx cap add android --web-dir www
```

### 3. Sync Web Assets to Native
After any changes to web files (HTML, CSS, JS), sync them to the Android project:

```bash
npx cap sync android
```

---

## Development & Testing

### Using Android Studio (Recommended)
1. Open Android Studio
2. Go to **File → Open** and select the `android/` folder
3. Android Studio will load the Gradle project
4. Connect an Android device (USB debugging enabled) or start an emulator
5. Click **Run** (green play button) to build and deploy

### Using CLI
```bash
npx cap run android
```

This will attempt to build, deploy, and launch the app on a connected device.

---

## Manual Android Configuration (If Needed)

### Add Microphone Permission
Open `android/app/src/main/AndroidManifest.xml` and ensure this permission is present:

```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

The Capacitor Permissions plugin may auto-add this, but verify it's there.

### Add File Storage Permissions (Optional)
If you want to access external storage for project files:

```xml
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

### Add Internet Permission (Required)
```xml
<uses-permission android:name="android.permission.INTERNET" />
```

---

## App Features & Behavior

### Microphone Access
- When you tap **Start Recording**, the app requests RECORD_AUDIO permission via Capacitor
- On first use, Android shows a permission prompt
- If denied, a fallback browser prompt is shown
- Recording uses the Web Audio API and MediaRecorder

### Save/Load Sessions
- **Save**: Projects are saved to `Documents/ari-sessions/` via Capacitor Filesystem
  - Fallback: if Capacitor is unavailable, saves to Downloads folder as a JSON file
- **Load**: Tap Load and select a `.json` project file from your device

### Export
- Projects are exported as `.json` files (containing encoded WAV data and metadata)
- Tap **Export Project** to download the file

### No Update Checks
- The desktop "Check for Updates" feature is disabled on Android
- Use Google Play or manual APK installation for app updates

---

## Build for Google Play Release

### 1. Generate a Signing Keystore (One Time)
Create a keystore to sign the APK for Play Store:

```bash
keytool -genkey -v -keystore my-release-key.keystore -keyalg RSA -keysize 2048 -validity 10000 -alias my-key-alias
```

Save this keystore securely; you'll need it for all future releases.

### 2. Configure Gradle Signing
Edit `android/app/build.gradle` and add (or modify) the signing config:

```gradle
signingConfigs {
    release {
        storeFile file('path/to/my-release-key.keystore')
        storePassword 'your-keystore-password'
        keyAlias 'my-key-alias'
        keyPassword 'your-key-password'
    }
}

buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled false
        proguardFiles getDefaultProguardFile('proguard-android-optimize.txt'), 'proguard-rules.pro'
    }
}
```

### 3. Update Version Code & Name
In `android/app/build.gradle`:

```gradle
defaultConfig {
    applicationId "com.aristudiopro.android"
    minSdk 21
    targetSdk 34
    versionCode 1
    versionName "1.0.0"
}
```

Increment `versionCode` for each release; `versionName` is the user-visible version.

### 4. Build Release APK
```bash
cd android
./gradlew assembleRelease
```

The signed APK will be output to `android/app/build/outputs/apk/release/app-release.apk`.

### 5. Build Release AAB (Google Play Preferred)
```bash
cd android
./gradlew bundleRelease
```

The signed Android App Bundle will be in `android/app/build/outputs/bundle/release/app-release.aab`.

---

## Icon & Branding (Android)

### App Icon
Place your 512×512 PNG icon in `www/icon.png` (or update the reference in `capacitor.config.json`).

### Adaptive Icons (Android 8+)
For modern Android devices, create adaptive icons in `android/app/src/main/res/`:
- `mipmap-xxxhdpi/ic_launcher_foreground.png` (108×108)
- `mipmap-xxxhdpi/ic_launcher_background.png` (solid color or pattern)

The system will compose these into the adaptive icon shape.

---

## Google Play Store Submission Checklist

- [ ] App icon (512×512 PNG, transparent background)
- [ ] Screenshots (2–8 per orientation, max 3840×2160, 24MB each)
- [ ] App description (4,000 characters)
- [ ] Privacy Policy (URL or full text)
- [ ] Content rating (questionnaire)
- [ ] Target audience (kids/general)
- [ ] Signing keystore created and backed up
- [ ] Version code/name set correctly
- [ ] App tested on emulator and real device
- [ ] No obvious crashes or permission errors
- [ ] AAB bundle built and ready for upload

---

## Troubleshooting

### App crashes on startup
- Check Logcat in Android Studio: `View → Tool Windows → Logcat`
- Look for "Uncaught Exception" or "FATAL EXCEPTION"
- Verify Capacitor plugins are properly installed: `npm install && npx cap sync android`

### Microphone not working
- Verify RECORD_AUDIO permission is in AndroidManifest.xml
- Check Android device settings: Settings → Apps → Ari Studio Pro → Permissions → Microphone
- Grant the permission and try again

### Files not saving
- Check if `Documents/ari-sessions/` directory exists; create it if needed
- Verify WRITE_EXTERNAL_STORAGE permission if using external storage
- Check app logs for Capacitor Filesystem errors

### Build fails
- Run `./gradlew clean` to clear caches
- Ensure Android SDK 34 is installed in Android Studio
- Check gradle-wrapper.properties for correct Gradle version

---

## Project Structure

```
c:\work\Ari Studio Pro Android\
├── www/                       # Web app (HTML, CSS, JS, assets)
│   ├── index.html
│   ├── style.css
│   ├── renderer.js           # Ported desktop logic (Capacitor-aware)
│   └── [images, audio, etc.]
├── android/                  # Native Android project (created by `cap add`)
│   ├── app/
│   │   ├── build.gradle
│   │   └── src/
│   │       ├── main/
│   │       │   ├── AndroidManifest.xml
│   │       │   ├── java/...
│   │       │   └── res/...
│   │       └── test/...
│   ├── build.gradle
│   └── settings.gradle
├── capacitor.config.json     # Capacitor config (app ID, webDir, plugins)
├── package.json              # npm dependencies & scripts
├── ANDROID_SETUP.md          # This file
└── README.md                 # General project info
```

---

## Next Steps

1. Run `npm install` and `npx cap add android` locally
2. Open the Android project in Android Studio
3. Test recording, saving, and loading projects on a device
4. Customize the app icon and branding
5. Add privacy policy and other store assets
6. Build signed release APK/AAB and submit to Google Play Console

For more info, see [Capacitor Docs](https://capacitorjs.com) and [Android Developer Docs](https://developer.android.com).
