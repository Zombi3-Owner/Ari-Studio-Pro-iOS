Add the following permission entries to `android/app/src/main/AndroidManifest.xml` inside the `<manifest>` element (after `package="..."`):

```xml
<!-- Microphone permission (required for recording) -->
<uses-permission android:name="android.permission.RECORD_AUDIO" />

<!-- Optional: access external storage if you plan to write to public directories -->
<uses-permission android:name="android.permission.READ_EXTERNAL_STORAGE" />
<uses-permission android:name="android.permission.WRITE_EXTERNAL_STORAGE" />

<!-- Internet permission (recommended) -->
<uses-permission android:name="android.permission.INTERNET" />
```

Notes:
- For Android 11+ prefer scoped storage or app-specific directories. Capacitor Filesystem uses app-specific paths; external storage perms may not be necessary.
- If you add `READ/WRITE_EXTERNAL_STORAGE`, you may also need to request runtime permissions on Android 6+ (Capacitor Permissions handles this).
- After editing, run `npx cap sync android` to propagate web/native changes if you modified plugins.
