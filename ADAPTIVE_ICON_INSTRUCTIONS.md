Adaptive icon instructions (recommended)

Preferred: Use Android Studio Asset Studio to generate adaptive icons automatically:

1. Open Android Studio → open the `android/` project
2. Right-click `app/src/main/res` → New → Image Asset
3. Select **Icon Type**: Adaptive and Legacy
4. For **Foreground Layer**, upload your icon PNG (recommended 512×512)
5. For **Background Layer**, select a solid color or an image
6. Click **Next** → **Finish**. Android Studio will generate all required mipmap resources.

Manual templates (if you want to copy files yourself)

Create these files under `android/app/src/main/res/`:

1) `mipmap-anydpi-v26/ic_launcher.xml` (adaptive icon XML):

```xml
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
  <background android:drawable="@mipmap/ic_launcher_background"/>
  <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
```

2) Place your `ic_launcher_foreground.png` and `ic_launcher_background.png` into the appropriate `mipmap-<density>/` folders (e.g., `mipmap-xxxhdpi/`, `mipmap-xxhdpi/`, `mipmap-xhdpi/`, etc.).

Quick copy tip: generate a single 512×512 `icon.png` in `www/` and use Android Studio "Image Asset" to create all densities from that source.

After adding icons, run:

```bash
npx cap sync android
```

Then open Android Studio and verify `android/app/src/main/res/mipmap-*/` contains the new icons.
