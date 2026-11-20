# Sou Matome kanji quiz content

`bank.json` contains 1,221 selected vocabulary entries from the supplied **Nihongo SouMatome N2 Kanji.pdf** (177 PDF pages). It covers all eight weeks and each of the 48 regular study days, with additional day-seven review vocabulary where available. This is word-reading and written-word practice, rather than an inventory of every isolated kanji reading or a transcription of every workbook exercise. The book's introductory count of 739 kanji / approximately 2,200 words is not the quiz bank's coverage count.

The local extraction pipeline uses Windows Japanese OCR on the vocabulary index, PDF pages 140–160. Facing-page margins are handled separately. A headword is included only if it exactly matches a JMdict headword and is also found by OCR on at least one lesson page referenced by that index row. Uncorroborated references are discarded, as are standalone characters, unreadable references, and uncertain headwords. Duplicate index appearances merge into one stable, word-derived ID. This automated corroboration reduces OCR errors but is not a claim of manual proofreading of every scan. `ocr-review.json` records excluded rows for future review; it is never loaded by the app.

Readings and English meanings are from the existing local **jmdict-eng 3.6.2** dictionary, dated 2026-10-19; they are not presented as the publisher's English text. Common lexical records/readings take precedence over obscure homographs. Rare, obsolete, search-only, and restricted nonmatching forms are excluded. The app accepts the admitted dictionary readings for a word. Kanji-writing practice requests the source headword, with the reading and dictionary gloss as context. The existing footer credits JMdict / EDRDG and links its CC BY-SA 4.0 license.

`pages` are printed book pages; the corresponding **PDF file page is printed page + 1**. `indexPages` are already PDF file pages. Each record links to local original scans under `dist/scans/kanji/`, visible after checking an answer. The app never needs the original 98 MB PDF at runtime and works over HTTP and `file://`.

Printed lesson pages begin at 12, 28, 44, 60, 76, 92, 108, and 124. Each regular day spans two pages. The final four pages of each week are grouped as day seven (review and extras). When a word has multiple corroborated source references, it can appear in each matching week's/day's pool; an individual round contains it only once.

To rebuild the browser data after editing the source bank:

```powershell
node scripts/build-kanji.cjs
node scripts/build-kanji.cjs --check
node scripts/check-kanji.cjs --data-only
```

`scripts/kanji-extract.py` and `scripts/build-kanji-bank.py` reproduce candidate extraction from a local PDF, dictionary, and temporary lesson OCR. They require PyMuPDF and the installed Windows OCR adapter in `scripts/vocab-2500-extract.py`. Raw scans/OCR caches belong outside the repository. Do not replace source data with unreviewed OCR output. The browser data generator validates required fields, source assets, unique IDs, and kana readings; it does not perform OCR.

Browser verification uses `playwright-core` and Microsoft Edge, following the existing project's `NODE_PATH`, `BROWSER_PATH`, and `READING_ROOM_URL` conventions. `node scripts/check-kanji.cjs` exercises every word's choice ambiguity, filtering, typed grading, IME confirmation, saved drafts/checked answers, navigation, results/retry, unavailable/corrupt storage, HTTP, direct local-file use, and responsive widths.

Progress is stored independently of mock tests, flashcards, and the 2500-word quiz in `n2-reading-room.soumatome-kanji.v1`. Reading and writing progress are tracked separately. The active round retains its own settings; changing setup controls applies to the next round. Correctly retrying a missed word clears it from that direction's missed list while cumulative correct-word progress remains saved.
