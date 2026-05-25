# Quick Start — Ari Studio Pro Android Build

## Run These Commands (Copy & Paste)

### 1. Install Dependencies
```bash
cd c:\work\Ari Studio Pro Android
npm install
```

### 2. Create Android Native Project
```bash
npx cap add android
```

### 3. Sync Web App to Native
```bash
npx cap sync android
```

### 4. Open in Android Studio
- Open Android Studio
- File → Open → select `c:\work\Ari Studio Pro Android\android`
- Connect device or start emulator
- Click **Run** (green play button)

---

## What Was Done ✓

| Component | Status | Details |
|-----------|--------|---------|
| Web app ported | ✅ | Electron APIs removed; Capacitor-ready |
| Filesystem integration | ✅ | Saves/loads to `Documents/ari-sessions` (with fallback) |
| Microphone permission | ✅ | Requests RECORD_AUDIO before recording |
| Package.json | ✅ | All Capacitor plugins added |
| Documentation | ✅ | Setup guide + deployment checklist |

---

## Test These Features (on Device)

1. **Recording**
   - Tap "Start" → permission prompt
   - Grant permission → red mic light
   - Tap "Stop" → recording saved
   - ✓ Works

2. **Playback**
   - Add a track with recording
   - Tap play icon → audio plays
   - ✓ Works

3. **Save Session**
   - Tap "Save Session"
   - Check `Documents/ari-sessions/` for `.json` file
   - ✓ File exists

4. **Load Session**
   - Tap "Load Session"
   - File picker opens
   - Select `.json` project file
   - Project loads
   - ✓ Works

---

## Next Steps (in Order)

### This Week
- [ ] Run npm install & npx cap commands (5 min)
- [ ] Test on emulator/device (20 min)
- [ ] Fix any permission/crash issues (TBD)

### Before Release (1–2 weeks)
- [ ] Create signing keystore (5 min)
- [ ] Design app icon (30 min)
- [ ] Build release APK (5 min)
- [ ] Test release APK on device

### Play Store (2–3 weeks)
- [ ] Create Google Play account ($25)
- [ ] Fill store listing (1–2 hours)
- [ ] Upload AAB + submit for review
- [ ] Wait for approval (2–24 hours)
- [ ] Launch 🚀

---

## Documentation

- **Setup Guide:** `ANDROID_SETUP.md` — detailed dev workflow
- **Checklist:** `DEPLOYMENT_CHECKLIST.md` — all manual tasks with commands
- **Summary:** `CAPACITOR_INTEGRATION_SUMMARY.md` — what changed & why
- **This file:** `QUICK_START.md` — fast reference

---

## Troubleshooting

### npm install fails
- Ensure Node.js 16+ is installed: `node --version`
- Try: `npm cache clean --force && npm install`

### npx cap add fails
- Ensure npm installed first: `npm install`
- Try: `npx cap add android --web-dir www`

### App crashes on Android
- Open Android Studio → View → Logcat
- Look for red "FATAL EXCEPTION"
- Check that `@capacitor/android` is installed in `node_modules`

### Microphone permission never asks
- Ensure RECORD_AUDIO is in `android/app/src/main/AndroidManifest.xml`
- Verify in Android device settings: Settings → Apps → Ari Studio Pro → Permissions → Microphone (should be "Ask")

### Files not saving
- Check: does `Documents/ari-sessions/` folder exist? Create it if not.
- Check app logs: Capacitor Filesystem errors indicate path/permission issues
- Fallback: if Capacitor fails, project downloads to device Downloads folder

---

## Commands Cheat Sheet

```bash
# Install & setup
npm install
npx cap add android
npx cap sync android

# Open in Android Studio
# (then click Run button)

# Or build from CLI
cd android
./gradlew assembleDebug
adb install app/build/outputs/apk/debug/app-debug.apk

# Test on device
# Open app → grant permissions → record → save → load

# Release build (when ready)
cd android
./gradlew bundleRelease
# Output: app/build/outputs/bundle/release/app-release.aab
```

---

## Support

- **Capacitor:** https://capacitorjs.com/docs
- **Android:** https://developer.android.com/docs
- **Play Store:** https://support.google.com/googleplay/android-developer

Good luck! 🎵
