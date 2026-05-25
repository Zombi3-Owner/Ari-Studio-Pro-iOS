iOS Xcode Configuration Instructions

iOS project structure created at: `C:\work\Ari Studio Pro iOS\ios\App\`

Project files:
- `App.xcworkspace` (use this instead of .xcodeproj)
- `App.xcodeproj`
- `Podfile` (CocoaPods configuration)

On Mac: Opening in Xcode

1. Transfer the iOS workspace to a Mac (via cloud sync, Git, USB, or remote access).
2. From the Mac terminal in the iOS project root:
   ```bash
   cd "path/to/Ari Studio Pro iOS"
   npx cap open ios
   ```
   This opens the `ios/App/App.xcworkspace` in Xcode automatically.

3. In Xcode:
   - Select the "App" target
   - Under "Signing & Capabilities":
     - Choose a development team (Apple ID or paid developer account)
     - Set the bundle identifier (default: `com.ari.studio` — can be changed in `capacitor.config.json`)
   - Under "Build Settings":
     - Set minimum deployment target (iOS 13+)
     - Verify architecture settings (arm64 for devices, x86_64 for simulator)
   - Connect a physical iPhone or use the iOS Simulator
   - Press "Run" or "Cmd+R" to build and deploy

4. Test the app on simulator or physical device:
   - Verify all photo editing features work
   - Test permissions (if needed)
   - Check UI responsiveness on different screen sizes

5. For App Store distribution:
   - In Xcode: Product → Archive
   - Use Apple Transporter or App Store Connect to upload the IPA

macOS Support (optional)

If you want to support macOS as well:
1. On the Mac terminal:
   ```bash
   npx cap add macos
   npx cap sync macos
   npx cap open macos
   ```
2. Configure signing and build settings similar to iOS.

Notes:
- Windows does not have Xcode, so you cannot build for iOS from this Windows machine.
- You'll need a Mac to build, sign, and deploy iOS apps.
- Consider using a Mac mini, cloud-based Mac builder (like EAS Build, Transitive Build, or MacStadium), or a remote Mac.
