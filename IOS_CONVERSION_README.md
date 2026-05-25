iOS / macOS Conversion Workspace

This copy of the project is intended for iOS and macOS conversion.

Location:
- `C:\work\Ari Studio Pro iOS`

Current state:
- Project files copied from the Android workspace.
- `package.json` updated for iOS/macOS Capacitor workflows.
- `fastlane` configuration and upload helper copied from the original project.

Next steps:
1. Install dependencies:
   ```powershell
   cd "C:\work\Ari Studio Pro iOS"
   npm install
   ```
2. Prepare iOS platform:
   ```powershell
   npx cap add ios
   npx cap sync ios
   ```
3. Prepare macOS platform:
   ```powershell
   npx cap add macos
   npx cap sync macos
   ```
4. Open in Xcode:
   ```powershell
   npx cap open ios
   ```
5. Configure signing, provisioning, and build settings in Xcode for iPhone / macOS.

Notes:
- This workspace is separate from the original Android project, so your Android files remain unchanged.
- If you want me to continue the conversion later, open this workspace and tell me to start the iOS/macOS build process.
