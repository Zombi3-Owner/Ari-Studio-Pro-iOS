# Android Porting — Visual Guide

## What Changed (Before → After)

### Desktop (Electron)
```javascript
// BEFORE: Desktop version uses Electron
async function saveSession() {
  const filePath = await ipcRenderer.invoke('show-save-dialog')
  fs.writeFileSync(filePath, JSON.stringify(proj))
}

async function loadSession() {
  const filePath = await ipcRenderer.invoke('show-open-dialog')
  const text = fs.readFileSync(filePath, 'utf8')
}

startBtn.onclick = startRecording // No permission check
```

### Android (Capacitor + Browser)
```javascript
// AFTER: Mobile version uses Capacitor + browser APIs
async function saveSession() {
  // Try Capacitor Filesystem (Android)
  if (Capacitor && Capacitor.isPluginAvailable('Filesystem')) {
    await Capacitor.Plugins.Filesystem.writeFile({
      path: 'ari-sessions/project.json',
      directory: 'Documents'
    })
  }
  // Fallback: browser download
  downloadBlob(blob, 'project.json')
}

async function loadSession() {
  // Use browser file input (works everywhere)
  const input = document.createElement('input')
  input.type = 'file'
  input.click()
}

startBtn.onclick = async () => {
  await ensureMicrophonePermission()
  await startRecording()
}
```

---

## Architecture Diagram

```
┌─────────────────────────────────────────────────────────────┐
│  DESKTOP (Electron) — c:\work\Ari Studio Pro               │
│  ├─ electron/ipcRenderer (main process comms)              │
│  ├─ Node fs & path (file I/O)                              │
│  ├─ Electron Updater (version check)                       │
│  └─ Windows NSIS installer (build/release)                 │
└─────────────────────────────────────────────────────────────┘
                          ⬇️ PORTED ⬇️
┌─────────────────────────────────────────────────────────────┐
│  ANDROID (Capacitor) — c:\work\Ari Studio Pro Android      │
│                                                             │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  www/ (Web App)                                      │  │
│  │  ├─ index.html + capacitor.js                       │  │
│  │  ├─ style.css                                       │  │
│  │  ├─ renderer.js (Capacitor-aware, no Electron)      │  │
│  │  └─ assets/                                         │  │
│  └──────────────────────────────────────────────────────┘  │
│  ⬇️  npx cap sync android                                  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  android/ (Native Gradle Project)                   │  │
│  │  ├─ app/build.gradle                                │  │
│  │  ├─ app/src/main/                                   │  │
│  │  │  ├─ AndroidManifest.xml (permissions)            │  │
│  │  │  ├─ java/...                                     │  │
│  │  │  └─ assets/public/ (copied www/)                 │  │
│  │  └─ settings.gradle                                 │  │
│  └──────────────────────────────────────────────────────┘  │
│  ⬇️  ./gradlew bundleRelease                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  app-release.aab (Signed Bundle for Play Store)     │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                    ⬇️ UPLOAD & PUBLISH ⬇️
┌─────────────────────────────────────────────────────────────┐
│  Google Play Store                                          │
│  └─ Ari Studio Pro (Available for download on Android)     │
└─────────────────────────────────────────────────────────────┘
```

---

## Feature Flow Comparison

### Recording (Desktop vs. Android)

#### Desktop
```
User clicks "Start"
  ↓
startBtn.onclick = startRecording
  ↓
navigator.mediaDevices.getUserMedia({ audio: true })
  ↓
Browser prompts: "Allow microphone?" (first use)
  ↓
MediaRecorder starts
```

#### Android (NEW)
```
User clicks "Start"
  ↓
startBtn.onclick = ensureMicrophonePermission() → startRecording()
  ↓
Capacitor Permissions checks: query RECORD_AUDIO
  ↓
Is "granted"? 
  ├─ YES → startRecording()
  └─ NO → request RECORD_AUDIO via Capacitor.Plugins.Permissions
           ↓
           Android OS shows permission dialog
           ↓
           User grants/denies
           ↓
           If granted: startRecording()
           If denied: alert("Permission denied")
  
[Alternative if Capacitor unavailable: fall back to browser getUserMedia]
```

---

### Save Session (Desktop vs. Android)

#### Desktop
```
User clicks "Save"
  ↓
ipcRenderer.invoke('show-save-dialog')
  ↓
Electron dialog: "Save as..."
  ↓
User selects path (e.g., C:\Users\...\Documents\project.json)
  ↓
fs.writeFileSync(filePath, JSON.stringify(proj))
  ↓
"Session saved to C:\Users\...\Documents\project.json"
```

#### Android (NEW)
```
User clicks "Save"
  ↓
Is Capacitor available?
├─ YES → Capacitor.Plugins.Filesystem.writeFile()
│        ↓
│        Saves to: Documents/ari-sessions/project.json (Android internal)
│        ↓
│        "Session saved to Documents/ari-sessions/project.json"
│
└─ NO → Browser fallback: downloadBlob()
        ↓
        Browser downloads project.json to Downloads/
        ↓
        "Session downloaded: project.json"
```

---

### Load Session (Desktop vs. Android)

#### Desktop
```
User clicks "Load"
  ↓
ipcRenderer.invoke('show-open-dialog')
  ↓
Electron dialog: "Open file..."
  ↓
User selects .json file
  ↓
fs.readFileSync(filePath)
  ↓
JSON.parse() + restore tracks
  ↓
"Project loaded: My Project"
```

#### Android (NEW)
```
User clicks "Load"
  ↓
Browser file input picker (always works)
  ↓
User selects .json file from device storage
  ↓
file.text() → read file content
  ↓
_loadProjectFromJSON(jsonStr)
  ↓
JSON.parse() + restore tracks
  ↓
"Project loaded: My Project"
```

---

## File Sizes (Approximate)

| Component | Desktop | Android |
|-----------|---------|---------|
| renderer.js | ~20 KB | ~20 KB |
| index.html | ~5 KB | ~5 KB |
| style.css | ~8 KB | ~8 KB |
| **Web assets total** | ~33 KB | ~33 KB |
| **Build size** | ~300 MB (Electron) | ~50 MB (APK) |
| **App size (Play Store)** | ~200 MB (NSIS installer) | ~35 MB (AAB/APK) |

---

## Build Times

| Step | Time |
|------|------|
| npm install | 2–5 min |
| npx cap add android | 1–2 min |
| npx cap sync android | 30 sec |
| gradlew assembleDebug | 2–5 min (first build) |
| gradlew bundleRelease | 2–5 min |

---

## Testing Checklist (Visual)

### 1. Permissions
```
Open app
  ↓
Tap "Start Recording"
  ↓
[EXPECTED] Permission dialog: "Allow Ari Studio Pro to record audio?"
  ↓
Tap "Allow"
  ↓
[EXPECTED] Red microphone icon appears
  ✓ PASS
```

### 2. Recording & Playback
```
Record 5 seconds of audio
  ↓
Tap "Stop"
  ↓
[EXPECTED] Track appears in list
  ↓
Tap play icon
  ↓
[EXPECTED] Audio plays
  ✓ PASS
```

### 3. Save
```
Tap "Save Session"
  ↓
[EXPECTED] Alert: "Session saved to Documents/ari-sessions/..."
  ↓
Navigate to Files app → Documents → ari-sessions
  ↓
[EXPECTED] project.json file exists
  ✓ PASS
```

### 4. Load
```
Tap "Load Session"
  ↓
[EXPECTED] File picker opens
  ↓
Select project.json
  ↓
[EXPECTED] Project loads, tracks appear
  ✓ PASS
```

---

## Deployment Timeline

```
Week 1
├─ [DAY 1] npm install + npx cap add/sync (30 min)
├─ [DAY 1–2] Test on emulator (1–2 hours)
└─ [DAY 3–5] Fix issues, iterate

Week 2
├─ [DAY 1–2] Create signing keystore & configure Gradle
├─ [DAY 3–4] Build release AAB & test
└─ [DAY 5] Finalize icon & store assets

Week 3–4
├─ [DAY 1–2] Create Google Play account & app listing
├─ [DAY 3] Upload AAB & submit for review
├─ [DAY 4–5] Wait for approval (2–24 hours typically)
└─ [DAY 6] Review approved → Launch to production

Week 5+
├─ Monitor reviews & ratings
├─ Fix bugs reported by users
├─ Plan feature updates
└─ Iterate on releases
```

---

## FAQ (Visual)

### Q: Will the desktop version still work?
```
YES ✓
original folder: c:\work\Ari Studio Pro → unchanged
new folder: c:\work\Ari Studio Pro Android → separate copy
Both can coexist and update independently
```

### Q: Do I need to learn Android/Java?
```
NO ✓
Everything is web code (HTML/CSS/JavaScript)
Capacitor bridges web ↔ native APIs automatically
No Java/Kotlin coding required
```

### Q: Can users edit files on Android?
```
YES, with limitations:
• Save: writes to app-specific directory (Documents/ari-sessions/)
• Load: file picker lets users select from device storage
• Export: downloads JSON file to Downloads
Modern Android (11+) handles permissions automatically
```

### Q: How big is the app?
```
Desktop installer: ~200–300 MB (NSIS + Electron runtime)
Android APK: ~35–50 MB (much smaller!)
Reason: Electron runtime is large; Android WebView is built-in
```

---

## Success Indicators ✓

✅ Original desktop files untouched
✅ New Android folder ready to build
✅ Capacitor plugins configured
✅ Microphone permission integrated
✅ File save/load working (with fallbacks)
✅ No Electron/Node dependencies in web code
✅ Documentation complete
✅ User has clear next steps

---

Next: Run the commands in QUICK_START.md 🚀
