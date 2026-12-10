# Google Play release guide

Status: the repository is now **prepared** for Play, but nothing here has been submitted. Steps marked OWNER need your Google account, your private key or your decision. Claude cannot do them for you and must never be given your upload key.

## What was changed in the code
| Item | Test build (GitHub) | Play build |
|---|---|---|
| Gradle build type | `debug` | `release` |
| Package id | `...hidaya.test` | `io.github.abdurahmanhanifff.hidaya` |
| Signing | public test key (never for Play) | your private upload key, supplied by environment variables, never stored in the repo |
| In-app self-updater | yes | removed: `REQUEST_INSTALL_PACKAGES` is stripped from the manifest and the update screen says "updates through Google Play" (Play policy forbids an app updating itself outside Play) |
| Output | APK | App Bundle (`.aab`) |

Build command (on a machine with the Android SDK, or use the GitHub workflow below):
`gradle -p android :app:bundleRelease -PbuildNumber=<n>`
with `HIDAYA_UPLOAD_STORE_FILE`, `HIDAYA_UPLOAD_STORE_PASSWORD`, `HIDAYA_UPLOAD_KEY_ALIAS`, `HIDAYA_UPLOAD_KEY_PASSWORD` set.

## Steps for the owner
1. OWNER: create a Google Play developer account (one-time fee; identity verification). Check Play Console for the current testing requirement for new personal accounts (a closed test with a minimum number of testers for a set period has applied to recent personal accounts).
2. OWNER: create your **upload key** on your own computer and keep it private and backed up:
   `keytool -genkeypair -v -keystore upload.jks -alias upload -keyalg RSA -keysize 4096 -validity 10000`
   Do not use the public test keystore in `android/app/`. Enrol in **Play App Signing** (default) so Google holds the final app-signing key and a lost upload key can be reset.
3. OWNER: add four GitHub repository secrets: `UPLOAD_KEYSTORE_BASE64` (`base64 -w0 upload.jks`), `UPLOAD_STORE_PASSWORD`, `UPLOAD_KEY_ALIAS`, `UPLOAD_KEY_PASSWORD`. Then run the workflow **Build Play bundle** (Actions tab, Run workflow). It produces a signed `.aab` as a private workflow artifact (not a public release).
4. OWNER: create the app in Play Console, upload the `.aab` to an internal or closed testing track first, install from Play on a real phone and run the checklist in `docs/BUILDOUT-3.14.md`.
5. Fill in the store listing from `store/listing.md` using `store/icon-512.png`, `store/feature-graphic-1024x500.png` and `store/screenshots/` (regenerate with `node tools/store-assets.js`).
6. OWNER: host `docs/PRIVACY.md` on a public URL and enter it. Complete the forms below.

## Play Console forms: suggested answers (check each against the current form)
- **Data safety.** No data is shared with third parties for ads or analytics. Location is read on-device only and is not transmitted to the developer, so it is normally declared as not collected. Audio and price requests go to third-party servers and expose the IP address; read the current Data safety definitions and decide whether to disclose that. Data is encrypted in transit (HTTPS only). The app has no account, so no account-deletion URL is needed.
- **Permissions.** `ACCESS_FINE/COARSE_LOCATION` (prayer times, Qibla, Safar), `POST_NOTIFICATIONS`, `RECEIVE_BOOT_COMPLETED` (restore reminders), `SET_WALLPAPER` (optional verse wallpaper), `INTERNET`. Location is requested only in the foreground.
- **Exact alarms: likely review point.** The app declares `USE_EXACT_ALARM` (and `SCHEDULE_EXACT_ALARM` up to Android 12L) so prayer reminders fire on time. Google restricts `USE_EXACT_ALARM` to apps whose core function is an alarm clock or calendar, and asks for a declaration. If Play refuses, the safe fallback is inexact alarms (reminders may be a few minutes late). Decide before submitting; this is the most likely cause of a rejection.
- **Content rating.** Complete the questionnaire (no violence, no user-generated content, no ads, no purchases).
- **Target audience.** 13+/general, not primarily children.
- **Ads:** none. **App access:** all features available without login.
- **Developer verification.** Google is rolling out developer verification for Android; register your developer identity and the package name `io.github.abdurahmanhanifff.hidaya` when Play Console or Android Developer Console asks.

## Content and licensing: resolve before the public release
These are not engineering tasks, so they are listed here rather than fixed:
1. **Tajweed colouring data** and **HadeethEnc** reuse are marked "review" in `docs/SOURCES.md`: confirm the licence terms permit redistribution inside a store app, or remove the feature for the Play build.
2. The **inheritance calculator** has not been reviewed by a scholar. Either have it reviewed or label it clearly (it is currently presented as a tool, with no rulings of its own).
3. Keep the in-app disclaimer: general guidance, not fatwa. Rulings are links to IslamQA.org only.
4. Package id `io.github.abdurahmanhanifff.hidaya` can never change after the first upload. If you own a domain and prefer an id based on it, decide **before** step 4.
5. The app has not been run on a physical device by CI; install the internal-test build and check the status bar, reminders after reboot, Qibla and audio first.

## Versioning
`versionCode` = the workflow run number (always increases). Each Play upload needs a higher versionCode than the previous one.
