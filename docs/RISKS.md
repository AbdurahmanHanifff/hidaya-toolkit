# Risks and mitigations

1. **Not run on a real device.** The APK was built and checked statically only. Test prayer notifications, alarms after reboot, Qibla and the WebView on a real phone before relying on them.
2. **Uncompiled Java changes locally** (`Reminders.java`, `MainActivity.java`); CI compiles them. A build failure would block a release, not corrupt existing ones.
3. **Test signing key is public.** It is committed on purpose for testing. It is unsuitable for the Play Store; production signing must use a private key kept outside the repo. The signing set-up is pinned by a unit test and must not be altered without deliberate action.
4. **Every push to main publishes a release.** Work stays on `v3.1-dev` until the owner says "release".
5. **Religious accuracy.** The app gives no rulings; IslamQA is the only ruling source. Inheritance is not scholar-reviewed. Tajweed text is the app's own summary.
6. **Riwayat mode** keeps Hafs numbering for stored data and several features remain Hafs; documented in the UI.
7. **Data size.** About 8 MB hadith, 2 MB Quran, 2 MB tajweed, and about 1.4 MB per extra riwaya (lazy-loaded, only when chosen). Size budgets are enforced by a test.
8. **Secrets.** The repository is public; a test scans for tokens and private keys. Never paste tokens into chat or commit them.
9. **Backups.** AES-256-GCM with PBKDF2-SHA256 (250,000 rounds). A forgotten passphrase cannot be recovered.
10. **Share in.** The Android share target was removed in 3.7 to keep the shell identical to 3.3. Shared results out still carry sources and a note that they are not rulings. The web `?q=` link only fills the search box as plain text.
11. **Play Protect.** Unrecognised-developer and public-key warnings for sideloaded builds can only be removed with a private signing key and store distribution.
12. **Android developer verification.** Google's verification of sideloaded apps began on 30 September 2026 in Brazil, Indonesia, Singapore and Thailand, with global rollout planned from 2027, and a system service is already on most devices. Apps from developers who have not registered, signed with a publicly known key (as this one is), are the most likely to be warned about or refused. The lasting fix is a private signing key plus registering the app in the Android Developer Console (a free limited-distribution account exists for hobbyists). Both are the owner's decision; signing has not been changed.
