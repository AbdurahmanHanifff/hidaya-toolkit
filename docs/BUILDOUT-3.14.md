# 3.14 hardening and Android rendering pass

This is a development branch, not a production release approval.

## Repository baseline

- The current main branch at the start of this pass was `fc9bbc80a6ee980a351df101b87d1caa6d721d8a` (v3.14 test build 40).
- An existing draft PR #2 already contained a dynamic theme-to-system-bar bridge. That work was retained and hardened rather than overwritten.
- The app is a native Android WebView shell around the bundled `public/` application.
- The public repository intentionally contains a fixed test signing key. It is not suitable for production or Play distribution.

## Findings fixed in this pass

1. **Edge-to-edge configuration was implicit.** The shell relied on Android 15's enforced edge-to-edge behaviour and did not explicitly opt in on Android 11–14. It now calls `setDecorFitsSystemWindows(false)` on API 30+, uses transparent system bars, and applies status/navigation/cutout/IME insets to the root content view.
2. **Native and WebView surfaces could disagree.** The root began green while the page's dark surface was near-black; the native bridge now applies the computed page surface to the decor, root frame and WebView, and uses the modern `WindowInsetsController` appearance API on Android 11+.
3. **Legacy and modern icon handling was mixed.** System icon contrast is now handled with `WindowInsetsController` on API 30+ and the legacy view flags only on older Android versions.
4. **Android asset MIME handling was too broad.** PNGs, web manifests and text files could be served as fonts. The allowlist now covers every file in `public/`, and MIME types are selected by extension.
5. **Native WebView attempted browser service-worker registration.** The service worker now registers only in ordinary browsers; the Android shell already serves its bundled files locally.
6. **APK verification could report success while assets were missing.** Strict mode now fails on differing, missing or unexpected APK assets.
7. **APK updater input and status handling needed hardening.** It validates the exact HTTPS GitHub release URL shape, checks the final redirect host and HTTP status, caps downloads at 200 MiB, JSON-escapes installer messages, and abandons uncommitted installer sessions after failures.
8. **Regression coverage was incomplete.** Added static Android/theme/asset/updater tests and a Playwright CI job for browser, offline, accessibility, migration, feature and performance regressions.

## Verification

GitHub Actions must pass both jobs:
- `test-and-build`: repository-wide JavaScript syntax checks, Node unit/static tests, Android debug compilation, Android Lint, APK signature and complete asset verification.
- `browser-regression`: Chromium end-to-end, offline, migration, accessibility, location, updater, Hajj, Safar, share and sources tests.

All GitHub Actions are pinned to immutable commit SHAs. The main-branch test-release workflow now runs JavaScript checks, unit tests, Android compilation, Lint and strict APK verification before it is allowed to create a GitHub test release.

A successful CI run verifies reproducible code/build checks. It does **not** prove the black bar is visually fixed on the user's exact tablet.

## Physical-device checks still required

Install the generated test APK on the affected tablet and check:
- status bar in light, dark and automatic themes;
- Android 15/16, portrait/landscape, gesture and three-button navigation;
- cutouts, keyboard open/closed, rotation and activity resume;
- prayer reminders, reboot restoration, Qibla sensor, external WebView navigation, audio and in-app updates.

## Release and content safeguards

- No production signing key is added, replaced or changed.
- The public test key must never be used for Play distribution.
- Play Protect warnings cannot be conclusively diagnosed or cleared by source edits alone; private owner-controlled signing and developer verification remain separate requirements.
- Word-by-word Quran translation, tafsir editions and offline recitation packs remain gated on confirmed redistribution rights and verified sources. No licence or religious content is invented.
- Inheritance calculations remain marked as not scholar-reviewed; the app must not present generated rulings as fatwas.
- The main branch and published releases are not changed by this branch.
