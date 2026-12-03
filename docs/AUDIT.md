# Audit of calculators and religious references

Scope: what each calculator does, where its numbers come from, and what it does not cover. The app gives **no rulings of its own**. Rulings are only linked from IslamQA.org (opened via a Google `site:islamqa.org/<madhab>` search for the selected madhab, Hanafi by default). Values below were checked against the code in `public/index.html`.

| Area | Values in the code | Source / basis | Limitations |
|---|---|---|---|
| Zakat Nisab | 87.48 g gold / 612.36 g silver (traditional); 85 g / 595 g (common). Silver default for Hanafi, gold for others | Traditional weights of 20 dinar / 200 dirham; two standards offered so the user chooses | Metal prices must be typed or come from a user-set value (price APIs are not reachable offline). Personal jewellery treatment is the user's own choice; the app does not state a ruling. Not a substitute for a scholar for mixed or business assets |
| Travel distance | 77 km (Hanafi setting), 81 km (others) | Madhab calculation defaults, labelled "not rulings" in the UI | Distance conversions of historical units differ between scholars |
| Asr time | 2x shadow (Hanafi), 1x (others) | Standard juristic settings used by prayer-time libraries | Shadow rule only; high-latitude cases need a chosen method |
| Prayer times | Moonsighting Committee method | Standard published method | Not verified on a real device; the user's mosque times can override (Mosque card) |
| Mosque times | User-entered adhan and jama'ah (jama'ah may be "+N" minutes) | User's own mosque | Only as accurate as what the user enters |
| Qibla | Great-circle bearing to the Kaaba | Spherical maths | Compass accuracy depends on the phone sensor; calibrate and cross-check |
| Qada | Counter of missed prayers | User-entered | Counting only |
| Inheritance (faraid) | Fixed shares and residuary rules in `faraid.js` | Classical rules | **Not scholar-reviewed.** Complex cases (awl, radd, grandfathers, disputes) must go to a qualified scholar |
| Hijri | Calculated calendar | Arithmetic | May differ by a day from local moon sighting |
| Hadith | HadeethEnc; Authentic / Hasan grades only shown with collection and reference | HadeethEnc | Grades are HadeethEnc's; a few rows carry "Good hadith" (treated as Hasan) |
| Quran | Pickthall translation, Hafs text, 6 further riwayat (KFGQPC, CC BY 4.0) | quran-ws/quran-text | In non-Hafs mode, audio, tajweed colours, mushaf pages and tafsir links stay Hafs |
| Tajweed lessons | App's own plain-language summaries | Standard tajweed terminology | **Own summaries, not a textbook.** Learn from a qualified teacher |
| Hajj and Umrah | Reading list of 27 graded hadith in `hajj.js`; grouping is the app's | HadeethEnc | A reading list, not a manual. Follow an accredited guide and a scholar for the rites |
| Manzil | Traditional compilation (listed in `manzil.js`) | Quran verses plus Sahih hadith ids | Lists differ between teachers; colours show topic only |

## Not built, with reasons
- **Word-by-word translation / tafsir**: no licensed, verified dataset has been found. Not built rather than guessed.
- **Offline recitation packs**: licensing of recitation audio must be confirmed per reciter.
- **Hajj/Umrah step-by-step manual, other languages, extra adhkar**: no verified source supplied yet.

## Verification tooling
- `npm test` — unit tests (data grades, bundling, Ask, vault, mosque, Manzil, Android static guards, size budgets, no secrets).
- `node tests/e2e.js`, `node tests/e2e2.js` — browser tests (offline, migration, accessibility at 360/820/1180 px, performance).
- `node tools/verify-apk.js <apk> --keystore android/app/islam-all-in-one-test.keystore --public public` — recomputes the v2 signing digest, verifies the signature, checks the certificate against the keystore and that bundled files match.
