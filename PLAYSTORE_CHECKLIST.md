Play Store Upload Checklist

- App artifact: `android/app/build/outputs/bundle/release/app-release.aab` (preferred)
- Optional: signed release APK: `android/app/build/outputs/apk/release/app-release.apk`
- Create Google Play Developer account and pay the one-time fee
- Prepare Store Listing:
  - App title, short description, full description
  - App category and contact email/website
  - Privacy policy URL
  - Feature graphic, icon (512x512), screenshots (phone/tablet), promo image
- Data safety & content rating: complete forms in Play Console
- App signing: decide on Google Play App Signing (recommended)
- Versioning: increment `versionCode` and `versionName` for new uploads
- Internal testing: upload to internal test track and verify install on devices
- Release rollout: use staged rollout to monitor crash and ANR metrics
- Legal: ensure you have rights to all assets and include third-party licenses
