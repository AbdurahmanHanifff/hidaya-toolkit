# Apple App Store and Microsoft Store guide

Status: the repo is **prepared** for both, nothing is submitted. Steps marked OWNER need your accounts, your decisions or a real device. Never share signing keys, Apple certificates or passwords with Claude or commit them.

## iPhone and iPad (App Store)

### What exists
- `ios-shell/`: a Capacitor wrapper that packages the same `public/` web app as an iOS app (bundle id `io.github.abdurahmanhanifff.hidaya`, display name "The Muslim's Companion"). The web files are copied in at build time, so there is one code base.
- `public/js/ios-bridge.js`: gives the iOS app the same small interface as Android: prayer reminders (local notifications, the soonest 60 are scheduled because iOS allows 64 pending; they renew each time the app opens), notification permission and share. Unit-tested with a mock.
- Audio streaming uses the direct HTTPS source on iOS (the Android proxy path is skipped).
- Privacy manifest (`PrivacyInfo.xcprivacy`: no tracking, no collected data, UserDefaults reason CA92.1), location usage text, 1024 px icon without alpha.
- CI workflow **iOS build check** compiles an unsigned device build on a Mac runner and checks the bundle. It passed. It does not make an App Store build.

### OWNER steps
1. Join the Apple Developer Program (annual fee) and create the app record in App Store Connect with the bundle id above (permanent once used; change it in `ios-shell/capacitor.config.json` and the Xcode project first if you want another).
2. Create a distribution certificate and an App Store provisioning profile, or enable automatic signing in Xcode on a Mac. Archive and upload from Xcode (Product > Archive > Distribute) or with Transporter. Start with **TestFlight** and install on a real iPhone and iPad.
3. Screenshots are ready: `store/screenshots/ios-iphone-1320x2868/` and `store/screenshots/ios-ipad-2064x2752/` (regenerate with `node tools/store-assets.js`). Listing text: `store/listing.md` (the iOS limits are 30 characters for name, 30 for subtitle, 170 for promotional text, 4000 for description; adapt the Play text).
4. App Privacy answers: nothing is collected by the developer; location is used on the device only. Audio and price requests go to third-party servers (see `docs/PRIVACY.md`); read Apple's current definitions before choosing. Privacy policy URL is required (host `docs/PRIVACY.md`).
5. Export compliance: the encrypted backup uses standard AES-256-GCM through the platform. Answer Apple's encryption questions yourself (standard encryption is normally exempt) and then set `ITSAppUsesNonExemptEncryption` accordingly. This is deliberately not preset.
6. Age rating questionnaire (no objectionable content), category Reference or Lifestyle, support URL, contact details.

### Risks to know about
- **Review guideline 4.2 (minimum functionality).** Apple rejects apps that are just a website in a wrapper. This one bundles all content for offline use and has native notifications and share, which helps, but a rejection is possible. If it happens, reply with those points; adding more native features (a widget, native Qibla compass) is the next step.
- **Not run on a device.** CI proves it compiles. Please check on an iPhone: safe-area spacing at the notch and home bar, the location prompt, reminders firing after the app is closed, share sheet, audio, and landscape on iPad.
- No in-app updater on iOS (updates come through the App Store). Wallpaper and the gold/silver background job are Android-only; prices refresh when the app is open.
- Tajweed colour data licence is still open (see `docs/GAP-REPORT.md`): resolve before any store release.

## Windows (Microsoft Store)

### Chosen route
Package the **hosted web app as a PWA**. Microsoft's PWABuilder turns a live HTTPS address into an MSIX package for the Store, so there is no separate Windows code to maintain and Windows uses Edge's built-in location support. `public/manifest.webmanifest` was filled in for this (id, scope, description, categories, display modes).

### Hosting the app (not hosted yet)
Pick one; both give an HTTPS address at the root, which is what the Store package needs.
- **Netlify (free, simplest):** sign in at netlify.com with GitHub, choose "Import an existing project", pick this repo, leave the build command empty and keep the publish folder `public` (already set in `netlify.toml`). You get an address like `https://your-name.netlify.app`; a custom domain is optional.
- **Railway:** new project, "Deploy from GitHub repo", pick this repo. It runs `npm start` (`server.js`) on its own; then generate a public domain in Settings. Railway's free allowance is limited, so check its current pricing.
After deploying, open the address on a phone and in Edge: the app should load and Edge should offer "Install app". Every push to `main` redeploys it.

### OWNER steps
1. Host the app on the **root** of an HTTPS address, for example by deploying this repo on Railway (`node server.js`) or another host. A project page under a sub-path will not work because the app uses root-relative paths. Check it loads and that "Install app" shows in Edge.
2. Open pwabuilder.com, enter the address, review the report, choose Windows (Microsoft Store) and download the package. You need your **Partner Center** publisher details (publisher id and display name) from your Microsoft developer account (one-time registration fee).
3. Create the app in Partner Center, reserve the name, upload the package, use the desktop screenshots in `store/screenshots/windows-1920x1080/` and the listing text in `store/listing.md`, add the privacy policy URL and complete the age rating.
4. Test the package on a Windows 10/11 PC before submitting.

### Limits
- Prayer reminders and the travel notification are not available on Windows yet (they need the Android or iPhone app); the settings screen says so.
- First launch downloads and caches the whole app (about 54 MB) for offline use.
- Nothing has been run on Windows; the PWA itself is covered by the same browser tests as the web app.
