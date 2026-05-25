iOS Setup Instructions

1. From the iOS workspace root:
   ```powershell
   cd "C:\work\Ari Studio Pro iOS"
   npm install
   ```
2. Add the iOS Capacitor platform:
   ```powershell
   npx cap add ios
   npx cap sync ios
   ```
3. Add the macOS Capacitor platform:
   ```powershell
   npx cap add macos
   npx cap sync macos
   ```
4. Open the iOS project in Xcode:
   ```powershell
   npx cap open ios
   ```
5. In Xcode:
   - set the app bundle ID and signing team
   - choose the correct provisioning profile
   - set the deployment target for iPhone/iPad
   - build and archive for App Store distribution

6. If you do not have a Mac available, use the GitHub Actions workflow to build on a macOS runner:
   - The workflow file is `.github/workflows/ios-build.yml`
   - It installs dependencies, syncs Capacitor, installs pods, and runs an unsigned iOS Release build
   - The build artifacts are uploaded as GitHub workflow artifacts

7. Test the app on a real iPhone or simulator before publishing.
