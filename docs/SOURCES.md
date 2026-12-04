# Source and licence registry

Static reference document (the in-app page was removed on request in 3.8). Checked 2026-12-03. Where a page did not state something it says so.

## Bundled

### Quran Arabic (Hafs, Uthmani)
- Rights holder: Text: QuranEnc.com; packaging: risan/quran-json
- Licence / terms: CC BY-SA 4.0
- Attribution: Credit QuranEnc.com and quran-json; keep the same licence on the combined file.
- Permitted use here: Display, search, offline.
- Evidence: README credits; repository licence file

### Quran English: M. M. Pickthall (1930)
- Rights holder: Translator died 1936; the 1930 edition is in the public domain in most countries
- Licence / terms: Public domain (most jurisdictions)
- Attribution: Credit M. M. Pickthall.
- Permitted use here: Display, search, offline.
- Evidence: README credits (via fawazahmed0/quran-api)

### Quran in six further riwayat (Warsh, Qalun, Duri, Shu‘bah, Bazzi, Susi) and their fonts
- Rights holder: King Fahd Glorious Quran Printing Complex (KFGQPC); packaging: quran-ws/quran-text
- Licence / terms: CC BY 4.0 for the packaging, plus KFGQPC usage terms for text and fonts
- Attribution: Credit KFGQPC and quran-ws/quran-text.
- Permitted use here: Display offline. Not altered.
- Evidence: riwayat file headers; tools/build-riwayat.py

### Hadith books: Arabic text and grades (Bukhari, Muslim, Abu Dawud, Tirmidhi, Nasai, Ibn Majah, Malik)
- Rights holder: fawazahmed0/hadith-api packaging; classical Arabic texts
- Licence / terms: Unlicense for the packaging. The packaging does not state who made each grade
- Attribution: Credit fawazahmed0/hadith-api. No English translation is included.
- Permitted use here: Display, search, offline. Grades are shown as supplied.
- Evidence: README credits

### Mushaf page boundaries (quran-meta)
- Rights holder: quran-meta
- Licence / terms: MIT
- Attribution: Credit quran-meta.
- Permitted use here: Page numbers only.
- Evidence: README credits

### Amiri, Amiri Quran, Source Sans 3
- Rights holder: Their authors
- Licence / terms: SIL Open Font License
- Attribution: Licence files are shipped with the fonts.
- Permitted use here: Interface and Quran text.
- Evidence: public/fonts/LICENSE.txt

## Streamed

### Recitation audio (Islamic Network CDN)
- Rights holder: Recitations remain the copyright of their reciters; service run by Islamic Network
- Licence / terms: Page says: you may stream, embed and download the recitations for personal and educational use; please cache audio on your side; reciters may ask for removal in a commercial product
- Attribution: Credit Islamic Network and name the reciter wherever audio plays.
- Permitted use here: Streaming, and downloads only when the user asks, kept on the user’s own device for personal use.
- Evidence: https://alquran.cloud/terms-and-conditions

## In use, rights to confirm

### Tajweed-coloured Uthmani text
- Rights holder: Quran.com API field text_uthmani_tajweed (Quran Foundation), repackaged by react-native-quran-tajweed
- Licence / terms: Package is MIT. The underlying data comes from Quran Foundation, whose Developer Terms say content may not be redistributed or shipped as a prepackaged dataset
- Attribution: Credit Quran.com and the package author.
- Permitted use here: In use today. RIGHTS NEED CONFIRMING: obtain Quran Foundation permission, or replace with a source whose licence allows bundling.
- Evidence: https://api-docs.quran.foundation/legal/developer-terms/

### HadeethEnc: English hadith (v1.25.0, Sahih and Hasan only)
- Rights holder: HadeethEnc.com
- Licence / terms: Not stated in the copy used; README says see hadeethenc.com for terms. The HadeethEnc site could not be reached from this environment to confirm
- Attribution: Credit HadeethEnc.com; fields shown unaltered with grade and references.
- Permitted use here: Display and search offline. CONFIRM the reuse terms with HadeethEnc before wider distribution.
- Evidence: README credits; hadith.js header

## Pending permission or credentials

### Quran Foundation Content API (word-by-word, translations, audio)
- Rights holder: Quran Foundation
- Licence / terms: Developer Terms: free, non-exclusive, revocable licence to build Applications. Content may not be sold, sublicensed or redistributed, including as a dataset, download or public repository. No caching beyond 1 week, except Content Sync (sync at least every 7 days) and user-requested offline recitation downloads kept on the device. Credit Quran Foundation (and the reciter for audio). No use to train or evaluate AI models
- Attribution: Credit Quran Foundation in the app; credit the reciter on downloads.
- Permitted use here: NOT INTEGRATED. Needs a Developer Console account and credentials from the owner. Credentials must not go in this public repository or the APK, so a small private server would have to hold them. The terms page does not describe token flow, client-side use or rate limits: confirm these with Quran Foundation first.
- Evidence: https://api-docs.quran.foundation/legal/developer-terms/

### Sunnah.com API and English translations
- Rights holder: Sunnah.com; English translators vary and the site says a full translator list is still to be published
- Licence / terms: No licence stated. Rules found: access is by API key requested through the sunnah-com GitHub repository; no scraping or mass reproduction of whole books; cite the verified reference number, collection and canonical link; name the grader of a grade; research and study use, not fatwa
- Attribution: Link to https://sunnah.com/{collection}:{number}; keep collection, numbers and grade scholar.
- Permitted use here: NOT INTEGRATED. Written permission for reusing English translations in an app has not been obtained. A draft request is in docs/SOURCES.md for the owner to send.
- Evidence: https://sunnah.com/developers ; https://sunnah.com/about ; https://sunnah.com/llms.txt

## Checked, not used

### spa5k/tafsir_api (122 tafsir editions)
- Rights holder: Repository: spa5k (MIT). Each edition: its own author or publisher
- Licence / terms: Repository code is MIT. The page gives no licence or copyright for any individual edition. Editions are copied from quran.com, altafsir.com and qul.tarteel.ai; Quran Foundation terms bar redistributing its content, and QUL says each resource has its own licence
- Attribution: Not applicable until an edition is cleared.
- Permitted use here: NOT INTEGRATED. Each English edition (for example Ibn Kathir abridged, Al-Jalalayn, Tanwir al-Miqbas, Tazkirul Quran) must first be traced to its rights holder and written permission or an open licence found. None was verified.
- Evidence: https://github.com/spa5k/tafsir_api ; https://qul.tarteel.ai/faq

### sahih-al-bukhari.com API
- Rights holder: Not established
- Licence / terms: Not stated: the site could not be fetched from this environment and no terms were found
- Attribution: Not established.
- Permitted use here: NOT INTEGRATED. Terms must be read and the owner asked before any use. The app already has the Arabic text and grades of Sahih al-Bukhari from another source.
- Evidence: fetch failed on 2026-12-03

## Next steps that need the owner

1. **Quran Foundation**: register at the Developer Console, read the terms again, and ask them in writing: (a) client-side or mobile use and token flow, (b) rate limits, (c) permission to ship the tajweed-coloured text now bundled in `tajweed.js`. Credentials go on a private server, never in this repository.
2. **Sunnah.com**: request an API key through the form on the sunnah-com GitHub repository. Draft to send:

   > Hello Sunnah.com team. I am building a free, ad-free Islamic app (The Muslim’s Companion, github.com/AbdurahmanHanifff/hidaya-toolkit). I would like an API key, and written permission to show the English translations of hadith from your API inside the app with full attribution (collection, verified reference number, grade and grader, link to the canonical sunnah.com page). I will not scrape or reproduce whole books. Could you tell me which translations may be shown, who holds their rights, and the attribution wording you require?

3. **Tafsir**: pick one English edition, find its rights holder, and ask for written permission or an open licence before it is added.
4. **sahih-al-bukhari.com**: read its terms and contact the owner before any use.
5. **HadeethEnc**: confirm the reuse terms with hadeethenc.com.
