# Android Deployment Checklist — Remaining Manual Tasks

## Completed Automated Work ✓
- [x] Copied desktop web app to `www/`
- [x] Ported `renderer.js`: removed Electron/Node APIs
- [x] Integrated Capacitor Filesystem (save/load with browser fallback)
- [x] Integrated Capacitor Permissions (microphone permission flow)
- [x] Added microphone permission check before recording starts
- [x] Updated `package.json` with Capacitor plugin dependencies
- [x] Updated `index.html` to load Capacitor bridge
- [x] Created `capacitor.config.json`

---

## Manual Tasks (Must Run Locally)

### Phase 1: Initial Capacitor & Android Setup
**Location:** Run in `c:\work\Ari Studio Pro Android` folder

#### Task 1.1: Install npm dependencies
```bash
npm install
```
**Outcome:** `node_modules/` folder created with all Capacitor plugins

#### Task 1.2: Create native Android project
```bash
npx cap add android
```
**Outcome:** `android/` folder created with Gradle project structure

#### Task 1.3: Sync web assets to native
```bash
npx cap sync android
```
**Outcome:** Web app copied to `android/app/src/main/assets/public/`; Capacitor bridge injected

---

### Phase 2: Android Configuration & Permissions

#### Task 2.1: Verify microphone permission in AndroidManifest.xml
**File:** `android/app/src/main/AndroidManifest.xml`

Check that this line exists in the `<manifest>` section:
```xml
<uses-permission android:name="android.permission.RECORD_AUDIO" />
```

If missing, add it. (Capacitor Permissions may auto-add it, but verify.)

**Related:** Ensure app targets Android 31+ and declares required permissions for runtime permission handling.

#### Task 2.2: Add file storage permissions (optional, for external project storage)
**File:** `android/app/src/main/AndroidManifest.xml`

Add these if you want projects saved to external Documents folder:
```xml
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />
```

**Note:** For Android 11+, consider using scoped storage or App-Specific Directories. Capacitor Filesystem handles most of this automatically.

#### Task 2.3: Ensure internet permission
**File:** `android/app/src/main/AndroidManifest.xml`

Verify this is present (required for Web Audio API and any cloud features):
```xml
<uses-permission android:name="android.permission.INTERNET" />
```

---

### Phase 3: Icons & Branding

#### Task 3.1: Replace app launcher icon
**Current:** Default Capacitor icon (white circle with "C")

**Replace with:**
1. Create a **512×512 PNG** icon for your app (transparent background recommended)
2. Save as: `www/icon.png`
3. Update `capacitor.config.json` if path differs:
   ```json
   "plugins": {
     "SplashScreen": {
       "launchAutoHide": true,
       "showSpinner": false,
       "androidScaleType": "centerCrop"
     }
   }
   ```
4. Run `npx cap sync android` to propagate to native project

**Or manually:** Replace `android/app/src/main/res/mipmap-*/ic_launcher.png` files (all resolutions)

#### Task 3.2: Create adaptive icons (Android 8+, recommended)
**Approach:** Use Android Studio's Asset Studio

1. Right-click `android/app/src/main/res/` → **New → Image Asset**
2. Select **Icon Type: Adaptive and Legacy**
3. Upload your foreground image (512×512 PNG)
4. Choose background color or pattern
5. Generate — studio creates all required icon densities

**Result:** 
- `ic_launcher.png` (legacy, all resolutions)
- `ic_launcher_foreground.png` (adaptive foreground)
- `ic_launcher_background.xml` / `ic_launcher_background.png` (adaptive background)
- `ic_launcher.xml` (composite, Android 8+)

#### Task 3.3: Add app branding (optional)
- **App name:** Edit `android/app/src/main/AndroidManifest.xml`:
  ```xml
  <application
    android:label="@string/app_name"
    ...>
  ```
  Then update `android/app/src/main/res/values/strings.xml`:
  ```xml
  <string name="app_name">Ari Studio Pro</string>
  ```

- **App color theme:** Edit `android/app/src/main/res/values/styles.xml` or `colors.xml`

---

### Phase 4: Build & Testing

#### Task 4.1: Build debug APK for testing
**Command:** (in `android/` folder)
```bash
./gradlew assembleDebug
```

**Output:** `android/app/build/outputs/apk/debug/app-debug.apk`

**Deploy to device:**
```bash
adb install android/app/build/outputs/apk/debug/app-debug.apk
```

#### Task 4.2: Test on emulator/device
**Using Android Studio:**
1. Open `android/` folder in Android Studio
2. Connect device (USB debugging on) or start emulator
3. Click **Run** (green play button)
4. Select target device

**Test these features:**
- ✓ Tap "Start Recording" → permission prompt appears
- ✓ Grant permission → mic icon activates
- ✓ Record audio → stops correctly
- ✓ Play back recording
- ✓ Save project → file saved to Documents/ari-sessions/
- ✓ Load project → file picker opens, project loads
- ✓ Add tracks, effects, export
- ✓ No crashes in logs

#### Task 4.3: Fix runtime issues
**Logcat (Android Studio):** `View → Tool Windows → Logcat`

Look for:
- `FATAL EXCEPTION` → app crash; fix code or plugin config
- `SecurityException` → permission missing in AndroidManifest.xml
- `PluginNotInstalledException` → run `npx cap sync android`
- `FileNotFoundException` → Capacitor Filesystem path error

---

### Phase 5: Release Build & Play Store Submission

#### Task 5.1: Create signing keystore (one time)
**Command:**
```bash
keytool -genkey -v -keystore my-release-key.keystore -keyalg RSA -keysize 2048 -validity 10000 -alias my-key-alias
```

**Prompts:** Fill in your organization info
**Output:** `my-release-key.keystore` file (KEEP SAFE — needed for all future releases!)

**Best Practice:** Store in a secure location outside the project folder.

#### Task 5.2: Configure Gradle signing
**File:** `android/app/build.gradle`

Add/update signing config:
```gradle
signingConfigs {
    release {
        storeFile file('../path/to/my-release-key.keystore')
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

**Warning:** Never commit passwords or keystore to version control. Use environment variables for CI/CD.

#### Task 5.3: Update version code & name
**File:** `android/app/build.gradle`

```gradle
defaultConfig {
    applicationId "com.aristudiopro"
    minSdk 21
    targetSdk 34
    versionCode 1          // Increment for each release (integers only)
    versionName "1.0.0"    // User-visible version (x.y.z format)
}
```

#### Task 5.4: Build release APK
**Command:** (in `android/` folder)
```bash
./gradlew assembleRelease
```

**Output:** `android/app/build/outputs/apk/release/app-release.apk` (signed & optimized)

#### Task 5.5: Build release AAB (preferred for Play Store)
**Command:** (in `android/` folder)
```bash
./gradlew bundleRelease
```

**Output:** `android/app/build/outputs/bundle/release/app-release.aab` (signed & dynamic)

**Advantage:** Play Store uses AAB to generate optimized APKs per device (smaller downloads).

---

### Phase 6: Google Play Console Setup

#### Task 6.1: Create Google Play Developer account
- Visit [Google Play Console](https://play.google.com/console)
- Sign in with Google account; register as developer ($25 one-time fee)
- Accept agreements

#### Task 6.2: Create new app
1. Click **Create app**
2. Enter app name: "Ari Studio Pro"
3. Select category: **Music & Audio**
4. Add app icon (512×512 PNG) and feature graphic (1024×500 PNG)

#### Task 6.3: Fill in store listing
**Tab: Store Listing**

Fill in:
- **Title:** Ari Studio Pro (max 50 chars)
- **Short description** (max 80 chars)
- **Full description** (up to 4,000 chars) — include features, permissions, support email
- **Screenshots** (min 2, max 8) — show recording, playback, save/load UI
  - Format: 1080×1920 (portrait) or 1920×1080 (landscape) recommended
- **Feature graphic** (1024×500 PNG) — banner for Play Store listings
- **Video preview** (optional YouTube link)
- **Category:** Music & Audio
- **Content rating:** Take questionnaire → get age rating (3+, 7+, 12+, 16+, 18+)
- **Privacy policy:** Add URL or upload text (required!)
- **Contact email:** Your support email

#### Task 6.4: Set up content rating
**Tab: Content Rating**

1. Click **Questionnaire**
2. Answer ~30 questions about app content (violence, ads, personal info, etc.)
3. Submit → get rating (usually 3+ or 7+ for audio apps)

#### Task 6.5: Set target audience
**Tab: Target Audience**

- **Intended users:** Teens, Adults (or General if all ages)
- **Families:** Select if safe for kids (no inappropriate audio, ads, or tracking)

#### Task 6.6: Set up pricing
**Tab: Pricing & Distribution**

- **Countries:** Select regions where app is available
- **Price:** Free or paid (for free, select "Free")
- **Consent:** Confirm content policies

#### Task 6.7: Upload APK or AAB
**Tab: Release → Production (or Internal Testing)**

1. Click **Create new release**
2. Upload `app-release.aab` (or APK if AAB not available)
3. Fill in **Release notes:** "Initial release" or changelog
4. Review app details
5. Submit for review (takes 2–24 hours typically)

**Alternative:** Use **Internal Testing** or **Closed Testing** first to verify before production release.

#### Task 6.8: Monitor review & launch
- **Review status:** Check "Release overview" dashboard
- **Rejected?** Fix issues listed in Play Console and resubmit
- **Approved?** Click **Review release** → **Release to Production**
- **Go live:** App appears on Play Store search within hours

---

## Remaining Manual Tasks Summary

| Task | Effort | Priority |
|------|--------|----------|
| npm install & npx cap add/sync | 5 min | **Critical** |
| Verify permissions in AndroidManifest | 5 min | **Critical** |
| Replace app icon | 10 min | High |
| Create adaptive icons | 15 min | High |
| Test debug APK on device | 20 min | **Critical** |
| Create signing keystore | 5 min | **Critical** (before release) |
| Configure Gradle signing | 10 min | **Critical** (before release) |
| Build release AAB | 5 min | **Critical** (before release) |
| Create Google Play account & app | 30 min | High (before launch) |
| Fill store listing & upload AAB | 1–2 hours | High (before launch) |
| Content rating questionnaire | 15 min | High (before launch) |
| Monitor review & launch | (ongoing) | High (before launch) |

---

## Recommended Sequence

1. **This week:** npm install, npx cap add/sync, test debug APK (Phase 1–4)
2. **Before release:** Signing keystore, build release AAB (Phase 5)
3. **Launch prep:** Google Play account, store listing, upload (Phase 6)
4. **Launch:** Submit for review, monitor, go live

---

## Support & Documentation

- **Capacitor Docs:** https://capacitorjs.com
- **Android Docs:** https://developer.android.com
- **Google Play Docs:** https://support.google.com/googleplay/android-developer
- **This project:** See `ANDROID_SETUP.md` for quick commands

Good luck! 🚀
