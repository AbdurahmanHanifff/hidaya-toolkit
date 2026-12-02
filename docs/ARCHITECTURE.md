# Architecture

- `public/index.html`: the app shell and the older screens (single file, being split gradually).
- `public/js/adhkar.js`: Adhkar categories as lists of hadith ids and Quran references only.
- `public/js/assistant.js`: offline keyword search with citations; pure functions, unit tested in Node.
- `public/js/vault.js`: encrypted backup (Web Crypto). Pure functions, unit tested in Node.
- `public/quran.js`, `hadith.js`, `books/*.js`, `tajweed.js`, `faraid.js`: data, loaded on demand.
- `public/sw.js`: network-first service worker (bump the cache name each release).
- `server.js`: dependency-free static server with a file whitelist; every new file must be added there, to `sw.js`, and to `BUNDLED` in `MainActivity.java` (a unit test checks this).
- `android/`: WebView wrapper serving the bundled files; `PriceJob` refreshes metal prices daily; `Updater` installs updates from GitHub Releases.

## Tests
- `npm test`: unit tests (data grades, adhkar references, assistant, encryption, removed features, bundling).
- `PORT=3999 node server.js &` then `node tests/e2e.js`: browser tests at phone, tablet and landscape sizes (needs `playwright`).

## Rules for content
Hadith: Sahih or Hasan only, with collection and number. Rulings: IslamQA.org only, opened from the app, never copied in bulk. Do not add text from memory: add an id from `hadith.js` or a verse reference.

## Security
No network calls with user data. Backups are encrypted only if the user sets a passphrase. Never commit secrets: the repository is public. The signing key in the repository is a public test key.
