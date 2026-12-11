# Version 3.0 roadmap

3.0 is delivered in phases. Nothing is marked done until it has tests and has been checked.

## Phase 1 (this release)
- Adhkar and Dua centre: nine categories, every entry a Sahih/Hasan hadith from the bundled HadeethEnc set (grade and source numbers shown), plus Quran verses (Ayat al-Kursi, the last two verses of al-Baqarah, the three Quls).
- Ask, with sources: offline search of the bundled Quran and graded hadith. It does not generate text and does not give rulings; ruling-type questions link to IslamQA.org.
- Encrypted backups: AES-256-GCM, PBKDF2-SHA-256 (250,000 rounds). Old plain backups still restore.
- Modular code under `public/js/` for all new features, automated tests under `tests/`, documentation.
- Tablet landscape layout (2.10).

## Phase 2 (needs data that must be checked first)
- Tafsir: needs a permissively licensed English tafsir. Tafsir Ibn Kathir (abridged) and similar are copyrighted editions, so candidates must be cleared before bundling.
- Word-by-word translation: needs a licensed word-aligned dataset (size about 10 MB or more).
- Per-verse audio is streamed today; offline audio packs need a licence check per reciter.
- Hajj and Umrah: a sourced reading list of graded hadith is built (3.2). A step-by-step manual is not: it needs a named scholarly reference.
- More Adhkar (for example Sayyid al-Istighfar, waking up, Dhun-Nun dua): the exact wordings were not found in the bundled dataset, so they stay out until a graded source is added.

## Phase 3
- Languages: the interface is English only. Translating needs a reviewer for religious terms; Quran translations in other languages need licensed text.
- Prayer notification and Qibla improvements on a real device (needs on-device testing; the APK has not been run on hardware).
- Splitting the remaining ~3,000-line `index.html` into modules, one screen at a time with tests.
- Worship tracking history and charts; Ramadan tools beyond the current timetable.

## Not planned
- Halal food listings (removed on request), tasbih counter and sadaqatul fitr calculator (removed on request).
- Production signing: the repository uses a public test key. Publishing to Google Play needs a private key kept outside the repository.

## Version 3.1 (local branch v3.1-dev, not yet released)
Done, with tests: mosque adhan/jama'ah times and reminders; Manzil with colour-coded groups; tajweed rulings lessons and quiz; seven riwayat (Hafs, Warsh, Qalun, Duri, Shu'bah, Bazzi, Susi) chosen in Settings; IslamQA links tied to the selected madhab; Ask v2 (relevance ranking, Arabic and transliteration, typo tolerance, citations, ruling safeguards); worship-history charts; offline, migration, accessibility and performance tests; Android static guards; APK integrity tool (`tools/verify-apk.js`); audit and risk documents (`docs/AUDIT.md`, `docs/RISKS.md`).
Still not built, with reasons: licensed word-by-word translation, verified tafsir, offline recitation packs (no cleared dataset or licence), Hajj/Umrah guide, other interface languages, extra adhkar (no verified source). On-device testing of prayer notifications and Qibla is still needed.

## Version 3.2
Travel (musafir) notification (removed again in 3.6 at the owner's request: it was suspected of triggering Play Protect), premium design layer, Hajj and Umrah reading list (27 graded hadith with grade and source numbers, grouped by topic; not a manual).

## Version 3.4: sources
Source and licence registry (`docs/SOURCES.md`, in-app Settings page, test). Checked Quran Foundation, tafsir_api, sahih-al-bukhari.com and Sunnah.com: none can be integrated yet (terms, credentials or permission missing); see the registry for exactly what each needs. The bundled tajweed-coloured text is flagged because its Quran.com origin may conflict with Quran Foundation's redistribution terms.

## Version 3.6
Travel notification removed. AI apps: Ask can share its sourced results out, and any app (for example Gemini) can send text in through Android's share sheet (or `?q=` on the web). Plain text only; no API keys, no network.

## Version 3.7
Android shell reset to the exact manifest, build type and native code of 3.3 (the last build Play Protect accepted), after three newer builds were warned. Only the bundled-file list differs. The Android share target added in 3.6 was removed again; sharing results out still works, and on the web `?q=` still opens Ask.

## Version 3.8
Renamed to The Muslim's Companion (display name only; the package id and the update file name are unchanged so updates still install over older copies). The in-app Sources and licences page was removed on request (`docs/SOURCES.md` stays as a static reference). Home screen reworked: quick actions (Quran, Adhkar, Qibla, Ask), softer tiles and clearer section headings.

## Version 3.9
Safar: the page now shows the saved home and current location with times, can update the current location itself (and does so on opening when GPS is already allowed), and saves home with a confirmation. Updates: after one manual update, later versions download automatically while the app is open (Android still asks you to tap Install); a Settings switch turns this off. No native code changed.

## Version 3.10
Inheritance calculator moved from Knowledge to Tools.

## Version 3.11
Zakat and Safar: the result box (do you owe zakat, are you a musafir) is now at the top, above the inputs. Home screen reduced to what is glanceable: the clock, a Safar status card, search, four quick actions and the verse of the day. All other features are reached from the bottom menu.

## Version 3.12
Automatic location: after one successful GPS fix the app refreshes your location by itself on opening, when you return to it, and every 10 minutes while it is open. It never asks for permission by itself and never overrides a city or coordinates you chose. Only while the app is open: background tracking is deliberately not used.

## Version 3.13
Added back on request: Tasbih counter, Zakat al-Fitr calculator, the Sources and licences page, the travel (musafir) notification and the Android text share target. Not added back: halal places (as asked) and the old home menu (the home stays glanceable).

## Version 3.14
Android shell hardening is in development on `codex/hidaya-3.14-hardening`: explicit edge-to-edge layout on API 30+, theme-matched transparent system bars and icon contrast, full public-asset allowlist and MIME handling, safer APK updater validation, strict APK asset verification, and broader Node/Playwright/Android CI. The branch is not a production release. Physical testing on the affected tablet, private production signing and a separate Play Protect/developer-verification review remain outstanding.

- 3.15: published the owner's hardening branch (edge-to-edge/system-bar sync, stricter updater URL validation, backup exclusion, CI lint + strict APK verification). Status-bar fix still needs physical-device confirmation.

- Play prep: release build type (AAB, no self-updater, no install permission, env-only upload key), Build Play bundle workflow, privacy policy draft, listing text, store graphics, docs/PLAY-STORE.md. Nothing submitted; owner steps listed there.

- 3.15 follow-up: docs/GAP-REPORT.md added; HadeethEnc reuse terms confirmed (see docs/SOURCES.md); tajweed data licence still open.

- iOS and Windows prep: Capacitor iOS wrapper (ios-shell, CI compile check), iOS bridge, store screenshots for iPhone/iPad/Windows, PWA manifest hardening, docs/STORES-IOS-WINDOWS.md. Nothing submitted; not run on devices.
