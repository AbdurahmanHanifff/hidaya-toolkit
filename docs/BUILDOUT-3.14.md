# 3.14 development buildout

This document records the first isolated development pass. It is not a production release approval.

## Baseline inspected

- Base: `main` at `544c6d4d2372751250802fd7de6680df518d4fda` (the v3.13 test-build source).
- Latest published test release at audit time: `v3.13-test.39`.
- Work branch: `hidaya-3.14-dev`.
- The Android wrapper is a WebView shell loading the bundled `public/index.html`; app assets are explicitly allowlisted in `MainActivity.BUNDLED`.
- Existing automated unit tests cover source grading, Quran references, backup encryption, Ask safeguards, mosque-time parsing, Manzil, tajweed lessons, riwayat mapping, history calculations, and Android packaging guards.

## Changes in this pass

1. Android system-bar styling now explicitly uses the app's dark green chrome and white status-bar icons. Contrast enforcement is disabled on Android 10+; the root view already paints the same colour behind enforced edge-to-edge system bars on Android 15+.
2. Added regression tests for system-bar configuration and for the development build workflow.
3. Expanded `npm test` to run all `tests/*.test.js` files.
4. Added a development-only GitHub Actions workflow. It runs Node tests, compiles the debug APK, and uploads the APK as a short-lived Actions artifact. It does not create or publish a GitHub release.

## Verification still required

- GitHub Actions must complete the test and Android compile jobs; a successful file write is not proof of a successful build.
- Install and test the resulting APK on physical Android devices, including Android 15/16, for status-bar contrast, edge-to-edge insets, alarms, reboot restoration, Qibla sensor behaviour, WebView navigation, audio and updates.
- Compare the built APK's bundled assets with the source using `tools/verify-apk.js` before distributing a test build.
- Google Play Protect cannot be conclusively diagnosed from source alone. The current debug APK is signed with a public test keystore committed in this public repository. Do not use that key for production. A private owner-controlled signing key and Play Console/developer verification are separate owner-controlled decisions; this branch does not change signing.

## Features intentionally not fabricated

The repository's source registry and audit identify missing redistribution permissions or verified datasets for English word-by-word Quran translation, tafsir, and offline recitation packs. This branch does not copy copyrighted content, invent licences, add unverified hadith, or generate religious rulings. A step-by-step Hajj/Umrah guide also remains gated on a named, reviewed scholarly source. These features can be implemented when an authorised dataset or source is supplied and checked.

## Release safety

- All changes are confined to `hidaya-3.14-dev`.
- `main`, production signing, and published releases are unchanged.
- The existing release workflow is attached to pushes on `main`; do not merge this branch until its checks and physical-device review are satisfactory.
