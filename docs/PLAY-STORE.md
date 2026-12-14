# Google Play release guide

Status: the repository has a Play build configuration, but nothing has been submitted. Steps marked OWNER require your Google account, private upload key or decision. Never commit signing material or share it in chat.

## Build variants
| Item | GitHub test APK | Google Play build |
|---|---|---|
| Gradle build type | `debug` | `release` |
| Package id | `...hidaya.test` | `io.github.abdurahmanhanifff.hidaya` |
| Signing | Public test key; never use for Play | Owner's private upload key, supplied only through CI secrets |
| Self-updater | Enabled for test builds | Disabled; updates only through Google Play |
| Installer permission | Present for test APK self-updates | Removed from merged release manifest |
| Exact alarms | Test build behaviour | Restricted `USE_EXACT_ALARM` removed; user-granted `SCHEDULE_EXACT_ALARM` retained, with inexact fallback |
| Output | APK | App Bundle (`.aab`) |

The Play build must be created with the manual **Build Play bundle** workflow. It fails if the final AAB contains `REQUEST_INSTALL_PACKAGES` or `USE_EXACT_ALARM`, or lacks `SCHEDULE_EXACT_ALARM`.

## Exact-alarm behaviour
Prayer reminders use exact alarms only when Android reports that the app has special access through `canScheduleExactAlarms()`. Otherwise the app schedules an inexact alarm. Inexact reminders may arrive later than the displayed prayer time. This avoids declaring the restricted `USE_EXACT_ALARM` permission as a Play app permission. Confirm the current Play Console declaration requirements before submission.

## Owner steps
1. Create and verify the Google Play developer account.
2. Create a private upload key on your own computer and back it up securely. Do not use the public test keystore.
3. Add GitHub repository secrets: `UPLOAD_KEYSTORE_BASE64`, `UPLOAD_STORE_PASSWORD`, `UPLOAD_KEY_ALIAS`, and `UPLOAD_KEY_PASSWORD`.
4. Run **Build Play bundle** in GitHub Actions. The signed AAB is stored as a private workflow artifact, not a public GitHub release.
5. Create the app in Play Console and upload the AAB to internal testing first.
6. Complete the store listing, Data safety, content rating, target-audience, privacy-policy and developer-verification forms based on the actual app behaviour.

## Other release blockers
- **Tajweed data:** the bundled Quran.com tajweed dataset still needs explicit redistribution permission or replacement with a dataset whose licence clearly permits bundling. Do not submit the store build until resolved.
- **Hadith attribution:** retain the HadeethEnc attribution and unaltered text; keep evidence of the reuse terms and seek written confirmation if uncertain.
- **Inheritance calculator:** not scholar-reviewed; keep its limitation clearly visible and do not present it as a fatwa.
- **Physical-device testing:** CI cannot verify reminders, Qibla sensors, location prompts, or system-bar rendering on the owner's tablet. Test an internal Play build on real devices.

## Play Protect limitation
Removing the self-updater and restricted exact-alarm permission from the Play release is a policy-hardening change, not a guarantee of a clean Play Protect verdict. Play Protect reputation and malware decisions are made by Google. If an APK is still flagged, submit the exact package/version and Play Protect detection details to Google for review.
