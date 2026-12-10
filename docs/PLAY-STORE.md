# Google Play release guide

Status: the repository is prepared for an owner-controlled Play submission, but nothing has been submitted. The upload key must remain private and must never be sent in chat or committed to the repository.

## Build variants

The Android build uses the latest stable Android Gradle Plugin 9.5.0 with Gradle 9.6.0. It compiles and targets API 36, the current stable Android platform and the Google Play minimum for new apps and updates from 31 August 2026. API 37 belongs to Android 17, which remains in beta, so the project deliberately does not target it until stable release.
| Item | Test build (GitHub) | Play build |
|---|---|---|
| Gradle build type | `debug` | `release` |
| Package id | `...hidaya.test` | `io.github.abdurahmanhanifff.hidaya` |
| Signing | Public test key, never for Play | Owner's private upload key from repository secrets |
| In-app self-updater | Enabled | Disabled; updates only through Google Play |
| Package installation permission | Present for sideload updates | Removed |
| Exact prayer alarms | Exact when Android permits | Inexact scheduling, avoiding the restricted `USE_EXACT_ALARM` permission |
| Output | APK | App Bundle (`.aab`) |

The Play variant keeps prayer reminders, but Android may deliver them later than the requested prayer time because the restricted exact-alarm permission is removed. This is a deliberate Play-policy trade-off. The test variant retains exact-alarm behaviour for device testing.

## Build
The manual GitHub Actions workflow **Build Play bundle** requires the four repository secrets:
- `UPLOAD_KEYSTORE_BASE64`
- `UPLOAD_STORE_PASSWORD`
- `UPLOAD_KEY_ALIAS`
- `UPLOAD_KEY_PASSWORD`

It runs JavaScript checks and tests, blocks if any bundled source is still marked for rights review, runs Android release lint, builds the AAB, verifies that the merged Play manifest excludes package-installation and exact-alarm permissions, checks that the bundle is not signed with the public test key, and stores the result as a private workflow artifact. It does not publish a public release. At present the content-rights gate will stop the Play build because the bundled tajweed-colouring dataset is not cleared for redistribution.

## Owner steps
1. Create and verify the Google Play developer account.
2. Generate a private upload key on your own computer, keep a secure backup, and enrol in Play App Signing. Never share the key or passwords with an assistant.
3. Add the four secrets above in GitHub repository settings, then run **Build Play bundle** from the Actions tab.
4. Upload the private AAB artifact to an internal testing track first. Verify reminders, reboot restoration, Qibla, audio, theme rendering and the status bar on a physical device.
5. Complete the Play listing using `store/listing.md` and the graphics in `store/`.
6. Host `docs/PRIVACY.md` at a public URL, replace its contact placeholder with a monitored address, and enter the URL in Play Console.

## Play Console checks
- Review the Data safety form against actual network behaviour. Audio and market-price requests disclose the device IP address to the respective providers.
- Permissions include foreground location, notifications, boot restoration, wallpaper and internet. The Play build does not request package installation or exact alarms.
- Complete content rating, target audience, ads and app-access declarations truthfully.
- Keep the in-app disclaimer: general guidance, not a fatwa. Personal rulings should be referred to qualified scholars.

## Content and scholarly review blockers
1. **Tajweed-colouring dataset:** still requires a clear redistribution right from Quran Foundation, a properly licensed replacement dataset, or removal from the Play build. A permissive licence on a wrapper package does not license the underlying data.
2. **HadeethEnc English:** the publisher's republication terms permit reuse subject to unchanged text, source attribution, version information, correction reporting, keeping the dataset current and no inappropriate ads. The official version check confirms v1.25.0 is current. The app selects only Sahih and Hasan entries; obtain written confirmation that this partial selection complies with the no-deletion condition before Play distribution.
3. The inheritance calculator has not been reviewed by a qualified scholar. Keep it clearly labelled as a calculation aid, not a ruling.
4. The privacy policy contact placeholder must be replaced before submission.
5. The status-bar/edge-to-edge fix and reminder behaviour still need physical-device confirmation. Automated browser tests cannot establish real-device appearance or alarm delivery.

## Versioning
The Android `versionCode` is derived from the GitHub Actions run number. Every Play upload must have a higher version code than the previously uploaded bundle.
