# Feature-gap report and roadmap (2026-12-10)

**Provenance caveat.** This maps the eight areas of the Dec 8 gap-analysis request (personal development, Seerah, advanced Quran, hadith research, knowledge academy, dua/dhikr, daily companion, library) against what the app does today. The full original wording was not available when this was written, so any specific item you had in mind that is not named below should be sent again and will be added here.

Rule used for every row: nothing is added unless its source is traceable and its licence allows bundling or streaming. "Blocked" means the content or licence is missing, not that the code is hard.

| Area | Built today | Buildable now (no new content licence) | Blocked / needs a decision |
|---|---|---|---|
| Daily companion | Home clock and next prayer, Safar card, verse of the day, prayer times (Moonsighting), Qibla, Hijri calendar, reminders, travel notice, Today, Plan, qada and prayer log | Weekly prayer-consistency chart from the existing prayer log; streaks | Home-screen widget (native code, needs device testing) |
| Quran (advanced) | Hafs plus six riwayat, tajweed colours and lessons, mushaf view, bookmarks, notes, daily goals, hifz review deck, streamed recitation | Verse-range repeat for hifz; reading-plan presets (30-day, Ramadan) | Tafsir (no cleared English edition), word-by-word (no cleared dataset), offline audio packs (per-reciter licence), other-language translations |
| Hadith research | Seven collections with Arabic and grades, HadeethEnc English (Sahih and Hasan only), full-text Ask search, saved items | Filter by collection and grade; cross-links from a verse to graded hadith already in the dataset | Further collections or Sunnah.com content (no stated licence; API key by request); takhrij tooling |
| Dua and dhikr | Nine adhkar categories, Quran duas, manzil, tasbih | Custom dhikr targets and counters with history | More adhkar wordings that are not in the graded dataset (only after a graded source is found) |
| Seerah | Timeline of the Prophet's life with Quran references and hadith links (paraphrased, flagged as such) | More events using only graded hadith already bundled | A full narrative seerah (needs a licensed or public-domain text with named translator) |
| Knowledge academy | Quiz (Quran and basics), tajweed lessons, Names of Allah, Hajj reading list, Faraid tool, Zakat and Fitr | Short structured courses assembled from existing bundled sources, with progress tracking | Any course content that gives rulings (rulings stay as links to IslamQA.org only); Hajj step-by-step manual (needs a named scholarly reference) |
| Personal development | Goals list, qada tracker, prayer log, Ramadan tools | Habit tracker linked to goals; weekly review screen | Spiritual self-assessment content (needs a scholarly source); the app does not psychoanalyse or issue advice of its own |
| Library | Seven hadith books, Quran, Sources screen, encrypted backup | Reading history and resume | Third-party books (each needs a licence); no scraping |

## Engineering requirements status
- No new permissions were added. Android self-update is removed from the Play build.
- Every religious statement carries a source or is marked as paraphrase or tool output.
- CI runs syntax checks, unit tests, browser regression, Android lint, strict APK verification and an unsigned Play bundle build.

## Licence items resolved or open
- **HadeethEnc:** the publisher's current terms allow republishing translations subject to seven conditions, and the official version check confirms English v1.25.0 remains current on 2026-12-10. The app includes only Sahih and Hasan entries; the terms do not expressly clarify whether this partial selection complies with the no-deletion condition. Obtain written confirmation before Play distribution.
- **Tajweed colour data: still open.** It derives from Quran.com data whose developer terms forbid redistribution. A CC BY 4.0 annotation dataset (cpfair/quran-tajweed, over Tanzil text under Tanzil's terms) is a possible replacement, but swapping it means regenerating the data and re-checking every colour mark, which needs review by someone who knows tajweed. Decide before the Play release: obtain permission from Quran Foundation, replace the data, or remove tajweed colouring from the store build.

## Suggested order
1. Resolve tajweed data (above). 2. Device-test the internal Play build. 3. Prayer-consistency chart, habit tracker and reading history (all offline, no new licences). 4. Tafsir and word-by-word only once a licensed source is cleared.
