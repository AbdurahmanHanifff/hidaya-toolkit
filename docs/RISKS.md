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
10. **Share target.** The app accepts text/plain from any app and only puts it (cut to 300 characters) in the Ask box as plain text; it is never run as HTML. AI apps can be wrong, so shared results carry sources and a note that they are not rulings.
11. **Play Protect.** Unrecognised-developer and public-key warnings for sideloaded builds can only be removed with a private signing key and store distribution.
