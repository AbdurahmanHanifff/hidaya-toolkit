# Hidaya Toolkit

A daily prayer screen, prayer times, Qibla, Zakat, Safar (travel status), Hijri calendar and a make-up tracker. One page, no accounts, no build step.

## Credits
- Quran Arabic: QuranEnc.com Uthmani text, packaged by risan/quran-json (CC BY-SA 4.0). `public/quran.js` combines it with the translation and is shared under the same licence.
- English: M. M. Pickthall (1930), via fawazahmed0/quran-api.
- Tajweed-coloured text: Quran.com API data, packaged by react-native-quran-tajweed (MIT, see `public/tajweed-LICENSE.txt`).
- Recitation audio: streamed from cdn.islamic.network (Islamic Network).
- Quran font: Amiri Quran (SIL Open Font License, see `public/quran-font-LICENSE.txt`).

## Run
    npm start
Then open http://localhost:3000.

## Deploy on Railway
New Project → Deploy from GitHub repo → pick this repo, then Settings → Networking → Generate Domain.

## Notes
- Location and Zakat figures are calculated in the browser. The optional price button contacts gold-api.com and open.er-api.com; fonts load from Google Fonts.
- Market metal prices are spot prices converted at a published exchange rate. Local prices can differ.
- Magnetic declination uses the World Magnetic Model 2025 (code from the `geomagnetism` package, Apache-2.0). Update it before late 2029.
- General guidance only, not a fatwa.

## Download for Android
**[Download the APK](https://github.com/AbdurahmanHanifff/hidaya-toolkit/releases/latest/download/hidaya-toolkit.apk)** · [All releases](https://github.com/AbdurahmanHanifff/hidaya-toolkit/releases)

This is a test build, not a Play Store release.
