# Architecture

- `public/index.html`: app shell and older screens (single file, being split gradually).
- `public/js/adhkar.js`: Adhkar categories as lists of hadith IDs and Quran references.
- `public/js/assistant.js`: offline keyword search with citations; pure functions, unit tested in Node.
- `public/js/vault.js`: encrypted backup (Web Crypto); pure functions, unit tested in Node.
- `public/quran.js`, `hadith.js`, `books/*.js`, `tajweed.js`, `faraid.js`: datasets.
- `public/sw.js`: network-first service worker for ordinary browsers. The Android WebView shell skips service-worker registration because its assets are served from the local APK.
- `server.js`: dependency-free static server with an explicit file whitelist.
- `android/`: native WebView wrapper, local asset allowlist, prayer reminders, price refresh and GitHub-release updater.

## Android shell rules

- On API 30+, opt into edge-to-edge explicitly, use transparent system bars and keep decor, root and WebView surfaces synchronized with the web app's computed `--bg`.
- Apply system-bar, display-cutout and IME insets at the native root so web content remains in the safe content region.
- Use `WindowInsetsController` appearance flags on API 30+; use legacy view flags only on older Android.
- Every file under `public/` must be present in `MainActivity.BUNDLED`, have the correct MIME type and be byte-identical in the APK. `tests/android-shell.test.js` and strict `tools/verify-apk.js` enforce this.
- The JavaScript bridge is only exposed to the bundled app origin. External pages opened in the secondary WebView receive no bridge, file access or geolocation.
- The Android test signing key is public. Production signing must use a private key outside this repository.

## Tests

- `npm test`: unit tests, source/data checks, Android static guards, permissions and size budgets.
- `tests/e2e.js` and `tests/e2e2.js`: browser behaviour, offline operation, migration, accessibility and performance.
- Additional Playwright scripts cover location, updates, Hajj, reminders, Safar, share-in/out and source registry.
- GitHub Actions `quality.yml` runs JavaScript syntax checks, Node tests, Android compilation and Lint, APK signature and full asset checks, and the browser regression suite. The main-branch release workflow applies the same critical gates before publishing a GitHub test release. Actions are pinned to immutable commit SHAs.

## Content rules

Hadith: Sahih or Hasan only, with collection and number. Rulings: IslamQA.org only, opened from the app; never copy in bulk. Do not add text from memory: use a verified source ID or Quran reference. Word-by-word, tafsir and recitation additions require confirmed licences and provenance.
