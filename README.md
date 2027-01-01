# The Muslim’s Companion

An Islamic app for phones and tablets. No accounts, no ads, no build step.

- Prayer times, Qibla, daily tracker, make-up prayers, Safar
- Quran reader with tajweed colours and recitation, 604-page Mushaf book view (two facing pages on tablets held sideways), search, bookmarks, notes, reading plan
- Seven hadith books offline in Arabic (Sunan and Muwatta filtered to Sahih/Hasan), three more as web links
- Quran study tools: page colours, auto-scroll, recitation speed and verse-group repeat; word-by-word and tafsir are external Quran.com study links, not bundled or available as offline datasets
- Quran quiz and personal goals; web pages open inside the Android app
- Hadith search (entries graded Sahih or Hasan), ruling search on IslamQA.org, and your own saved rulings for offline reading
- Hijri calendar with Ramadan, Hajj and Islamic New Year countdowns, Ramadan page
- Zakat with daily gold and silver prices and several currencies, inheritance estimate
- Islamic wallpapers, backup and restore
- Memoriser (spaced repetition), Seerah timeline, 99 Names of Allah, Islamic basics quiz, verse of the day
- Hadith library offline in English and Arabic with collections and favourites; make-up calculator; bottom menu; in-app updates

Quran text, hadith, calculators, calendar and wallpapers work offline in the Android app. Price updates, ruling searches, maps and audio that has not been downloaded need internet.

## Credits
- Quran Arabic: QuranEnc.com Uthmani text, packaged by risan/quran-json (CC BY-SA 4.0). `public/quran.js` combines it with the translation and is shared under the same licence.
- English: M. M. Pickthall (1930), via fawazahmed0/quran-api.
- Tajweed-coloured text: Quran.com API data, packaged by react-native-quran-tajweed (MIT, see `public/tajweed-LICENSE.txt`).
- Recitation audio: streamed from cdn.islamic.network (Islamic Network).
- Hadith: HadeethEnc.com, English v1.25.0, taken from the unmodified copy at Younes12345698/hadeethenc-mirror. Entries graded Sahih or Hasan only; field text unaltered; see https://hadeethenc.com for the terms.
- Hadith books: Arabic text and grades from fawazahmed0/hadith-api (released under the Unlicense). No English translations from it are included.
- Mushaf page boundaries: quran-meta (MIT).
- Interface fonts: Amiri and Source Sans 3 (SIL Open Font License, `public/fonts/LICENSE.txt`).
- Quran font: Amiri Quran (SIL Open Font License, see `public/quran-font-LICENSE.txt`).

## Run
    npm start
Then open http://localhost:3000.

## Deploy on Railway
New Project → Deploy from GitHub repo → pick this repo, then Settings → Networking → Generate Domain.

## Notes
- Location and Zakat figures are calculated on the device. When online, the app asks gold-api.com and open.er-api.com for current prices and exchange rates. Fonts are bundled.
- Rulings are not copied into the app. Ruling search opens a Google search limited to islamqa.org.
- The inheritance calculator is an estimate that has not been reviewed by a scholar.
- Market metal prices are spot prices converted at a published exchange rate. Local prices can differ.
- Magnetic declination uses the World Magnetic Model 2025 (code from the `geomagnetism` package, Apache-2.0). Update it before late 2029.
- General guidance only, not a fatwa.

## Download for Android
**[Download the APK](https://github.com/AbdurahmanHanifff/hidaya-toolkit/releases/latest/download/islam-all-in-one.apk)** · [All releases](https://github.com/AbdurahmanHanifff/hidaya-toolkit/releases)

This is a test build, not a Play Store release.

## Version 3.0 (phase 1)
Adhkar & Duas centre (graded hadith and Quran only), Ask with sources (offline search, no generated answers, rulings go to IslamQA.org), encrypted backups, modular `public/js/`, automated tests (`npm test`), and docs in `docs/` (see `docs/ROADMAP.md` for what is still to come).


## Version 3.1 (in development)
Mosque times, Manzil, tajweed lessons, seven riwayat, madhab-linked IslamQA, improved Ask, history charts, more tests. See `docs/ROADMAP.md`, `docs/AUDIT.md` and `docs/RISKS.md`. Check an APK with `node tools/verify-apk.js <apk> --keystore android/app/islam-all-in-one-test.keystore --public public`.


## Windows desktop

A Windows x64 desktop edition is being prepared on the `revamp/windows-desktop` branch. It packages the offline-first app in a native desktop window and builds both an NSIS installer and a portable executable. Build instructions and security notes are in [docs/WINDOWS-DESKTOP.md](docs/WINDOWS-DESKTOP.md). CI artifacts are available from the branch's successful Windows workflow run once that workflow is enabled; they are not a signed Microsoft Store release.
