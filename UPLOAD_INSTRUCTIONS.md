Play Console Upload Instructions

Manual upload (recommended if you prefer GUI):

1. Sign in to Google Play Console (https://play.google.com/console) with a Google Play Developer account.
2. Create a new application: All apps → Create app → choose app name, default language, and app type (Paid/Free).
3. Complete the required setup pages (App access, Content ratings, Target audience, etc.) — you can do these later but some are required before publishing.
4. On the left menu, go to "Release" → "Production" → "Create new release".
5. Under "App bundles and APKs", upload:
   - Preferred: `android/app/build/outputs/bundle/release/app-release.aab`
   - Or: `android/app/build/outputs/apk/release/app-release.apk` (for direct APK uploads)
6. Fill release notes and choose rollout options (internal testing → closed → production). Use internal testing for verification first.
7. Review the "App integrity"/"App signing" page. Google Play App Signing is recommended — if you opt in, Play will manage the signing keys and you become the upload key owner.
8. Complete the Data safety form and Privacy Policy URL field.
9. Complete the Store listing with screenshots, icons, and graphics (see PLAYSTORE_LISTING.md and PLAYSTORE_CHECKLIST.md in the project root).
10. Roll out to internal test or production.

Automated upload (fastlane supply) — requires service account JSON and `fastlane` installed:

1. Install fastlane (macOS/Linux/WSL/Ruby): `gem install fastlane` or use Bundler.
2. Create a Google Cloud service account with the following Play Console role: "Release Manager" or the scoped permissions for supply. Download the JSON key file.
3. Place the JSON file in the project at `fastlane/service_account.json` (DO NOT commit this file).
4. Create `fastlane/Appfile` (sample provided) and `fastlane/Fastfile` (sample provided).
5. Run from project `android` folder:

```powershell
Set-Location 'C:\work\Ari Studio Pro Android\android'
cd fastlane
fastlane supply --package_name com.ari.studio --aab ../app/build/outputs/bundle/release/app-release.aab --json_key service_account.json
```

Notes and security:
- Never share the service account JSON publicly.
- If you want me to perform the automated upload, either:
  - Add a user to your Play Console account with an email I can use (recommended), or
  - Place the service account JSON at `fastlane/service_account.json` in the workspace and tell me to run the fastlane command (I will NOT request the JSON directly in chat).

Support files created in this repo:
- `PLAYSTORE_CHECKLIST.md` — checklist for assets and steps.
- `PLAYSTORE_LISTING.md` — draft store listing copy.
- `PRIVACY_POLICY.md` — draft privacy policy.

If you want me to upload automatically, either add a Play Console user with `Release Manager` role and tell me the email, or upload the service account JSON to `fastlane/service_account.json` and I'll run the fastlane command to publish to an internal test track.