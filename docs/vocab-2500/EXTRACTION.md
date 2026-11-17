# Source inventory and extraction handoff — Chat 1

## Ready state and count correction

**The primary-entry inventory is complete: 1,546 entries, numbered 1–1546.**
`source-index.json` contains every numbered slot, in source order, with stable IDs
`v0001`–`v1546`, printed source numbers, chapter titles, and 1-based PDF page references.
This is an inventory, not a proofread transcription of the vocabulary fields.

The title's **2500 is not the number of primary numbered records**. The preface
(PDF page 3) describes the book's vocabulary coverage as including supplementary
synonyms, antonyms, and related words. The chapter divider inventories run
continuously from 1 through 1546; the last numbered entry is on PDF page 277.
The alphabetic/kana index then refers back to those entry numbers and also lists
supplementary words. Following the work plan's primary-entry rule, do not create
954 extra slots, transcribe the index as a second word bank, or count words marked
with supplementary symbols as independent entries. The advertised aggregate
2500 vocabulary count has not been independently recounted across supplements.

`expectedEntryCount: 2500` records the plan/title expectation;
`actualEntryCount: 1546` records the checked primary-entry count. Production
coverage validation must require the **actual** inventory length. A complete bank
under this scope will have 1,546 prompts. The existing feature name can remain
"2500 Word Quiz" as a book reference, but it must not claim 2,500 primary prompts.

## Revised assignments for Chats 2–7

**Proposed replacement for the original six 420/400-entry ranges.** Use the
following disjoint ranges for primary-entry extraction. The original Chat 6 and
Chat 7 ranges fall outside the actual inventory and must not be filled from
another list. Coordinate these revised boundaries before transcription begins.
Keep the batch filenames specified in the plan.

| Chat | Batch | IDs / printed numbers | Count | Inclusive PDF file pages |
| --- | --- | --- | ---: | --- |
| 2 | `batches/01.json` | `v0001`–`v0258` / 1–258 | 258 | 11–55 |
| 3 | `batches/02.json` | `v0259`–`v0516` / 259–516 | 258 | 55–103 |
| 4 | `batches/03.json` | `v0517`–`v0774` / 517–774 | 258 | 103–143 |
| 5 | `batches/04.json` | `v0775`–`v1032` / 775–1032 | 258 | 143–187 |
| 6 | `batches/05.json` | `v1033`–`v1290` / 1033–1290 | 258 | 187–232 |
| 7 | `batches/06.json` | `v1291`–`v1546` / 1291–1546 | 256 | 233–277 |

Shared boundary pages are intentional: page 55 contains 257–264, page 103
contains 516–521, page 143 contains 774–777, and page 187 contains 1026–1033.
Extract only your assigned IDs. The index's page arrays override a broad range;
skip chapter dividers and supplementary-only pages within it.

## Confirmed source

- File: `C:\Users\3031421\Downloads\日本語\はじめての日本語能力試験 N2単語 2500.pdf`
- Cover/title: はじめての日本語能力試験 N2単語 2500 / 2500 Essential Vocabulary for the JLPT N2.
- Cover credits: アークアカデミー; ASK Publishing. English, Chinese, and Vietnamese translations.
- File pages: **314**, with repeated scans and non-uniform printed-page offsets.
- SHA-256: `8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94`.
- PDF metadata: PDF 1.5; creator PDFsam Basic v4.0.5; producer iLovePDF;
  modification string `D:20261006124749+09'00'`; no PDF title or author metadata.
- All 314 pages were checked for selectable text. Only pages 64 and 65 contain
  text, respectively the incidental annotations "To picture someone" and
  "Meal plan". They are not vocabulary transcriptions. Use scans/OCR.
- The final primary entry is source number 1546, `それでは`, on PDF page 277.
  PDF pages 278–280 are a supplemental verb-expression collection; pages
  281–314 are the kana index. Neither adds primary slots.
- Some front matter is absent (printed pages 4–5); no gap was found in the
  numbered primary sequence. Do not infer file pages from printed pages.

## Chapters and count cross-check

The `chapter` field is the Japanese chapter title below, without a numeric prefix.
Chapter divider scans independently provide the printed number intervals.

| Chapter | Title | Source numbers | Count | Divider PDF pages | Entry PDF span |
| ---: | --- | --- | ---: | --- | --- |
| 1 | 人と人との関係 | 1–131 | 131 | 9, 10 | 11–31 |
| 2 | 暮らし | 132–267 | 136 | 33 | 34–56 |
| 3 | 家で | 268–384 | 117 | 58 | 59–78 |
| 4 | 町 | 385–501 | 117 | 80 | 81–99 |
| 5 | 学校で | 502–632 | 131 | 100 | 101–119 |
| 6 | 会社で | 633–777 | 145 | 120 | 121–143 |
| 7 | お気に入り | 778–911 | 134 | 145, 146 | 147–167 |
| 8 | 自然・レジャー | 912–1047 | 136 | 168 | 169–189 |
| 9 | 健康のために | 1048–1161 | 114 | 191 | 192–210 |
| 10 | ニュース | 1162–1326 | 165 | 212 | 213–237 |
| 11 | 様子・イメージ | 1327–1434 | 108 | 239, 240 | 241–258 |
| 12 | 間違えやすい表現 | 1435–1546 | 112 | 259, 260 | 261–277 |
| Total | | 1–1546 | **1546** | | |

Number detection used English Windows OCR on all PDF pages 10–278 at 144 dpi,
retaining word positions. The numbered gutter was separated from chapter
inventories, page footers, translations, and supplemental vocabulary. Missing or
corrupted digits were read from rendered gutter images. Source numbers 1–1546
have no gap; chapter intervals provide a second count check. The reproducible,
corrected page:first-last table is `VERIFIED_PAGE_RANGES` in the extraction script.
It is a fixed audited mapping, not an OCR heuristic that silently interpolates
new files. The inventory command requires the exact source SHA-256.

### Repeated primary scans

One slot retains both file-page references. Do not transcribe the repeat twice.

| Source numbers | PDF pages |
| --- | --- |
| 103–110 | 27, 28 |
| 147–153 | 36, 37 |
| 363–369 | 73, 74 |
| 382–384 | 77, 78 |
| 665–671 | 126, 127 |
| 1048–1054 | 192, 193 |
| 1415–1420 | 255, 256 |

These are **45 repeated primary-entry appearances**, not extra entries. The
numbered page ranges contain 1,591 appearances and 1,546 unique primary slots.
Six pairs have identical embedded-image hashes; pages 36–37 show the same
147–153 rows with different scan/annotation images. Also repeated are divider
pages 9–10, 145–146, 239–240, 259–260, and index pages 311–312.

## Tooling and reproduction

Run from the repository root in PowerShell. No OCR installation was needed on
this machine: Windows OCR has **`ja` and `en-US`** recognizers. The script probes
that state and calls WinRT locally through a temporary PowerShell helper.
Tesseract is not on PATH; Python `pytesseract`, `rapidocr`, `easyocr`, and
`paddleocr` were not installed. `onnxruntime` alone is not a Japanese OCR model.

Verified environment: Python 3.14.6, PyMuPDF and Pillow, Windows PowerShell 5.1
with `System.Runtime.WindowsRuntime`. If Python dependencies are missing in a
different environment, install `pymupdf` and `Pillow` into that environment.
Windows recognizers are OS components: run `probe` rather than assuming a
Japanese language pack is present. On another machine, install the Japanese
Windows OCR capability through Windows Language settings if `ja` is absent;
verify it with `probe` before proceeding. This script's OCR backend is Windows
specific; rendering and inventory generation use Python.

```powershell
$pdf = 'C:\Users\3031421\Downloads\日本語\はじめての日本語能力試験 N2単語 2500.pdf'
$cache = Join-Path $env:TEMP 'vocab2500-my-batch'
python scripts/vocab-2500-extract.py probe
python scripts/vocab-2500-extract.py info $pdf
python scripts/vocab-2500-extract.py validate-index docs/vocab-2500/source-index.json --pdf $pdf

# Reproduce the same inventory, preferably to a temporary file for comparison.
python scripts/vocab-2500-extract.py inventory $pdf --out "$cache/index.json"

# Readable scans; 1-based file pages, inclusive ranges and comma lists accepted.
python scripts/vocab-2500-extract.py render $pdf --pages 11-14,16 --dpi 216 --out "$cache/scans"

# Japanese for headwords/readings; English for meanings and source numbers.
python scripts/vocab-2500-extract.py ocr $pdf --pages 11-14 --language ja --out "$cache/ja"
python scripts/vocab-2500-extract.py ocr $pdf --pages 11-14 --language en-US --out "$cache/en"

# Optional crop in PDF points, useful for larger headwords/ruby; inspect first.
python scripts/vocab-2500-extract.py ocr $pdf --pages 11 --language ja --dpi 288 --crop 90 55 255 680 --out "$cache/headwords"
```

Rendering writes `p011.png`; OCR also writes `p011.ja.json` or
`p011.en-US.json` containing text, lines, word rectangles, language, image hash,
PDF page, dpi, and crop. Coordinates are pixels relative to the rendered crop;
full-page 144 dpi coordinates are twice PDF point coordinates. `--gray` can help
with pink backgrounds. Use full-page views first because gutter positions vary
(notably page 166). `--force` reruns OCR; matching image hashes and languages
allow cached OCR to be reused. Keep scans and OCR drafts in TEMP, outside `dist/`
and batch JSON. The tools do not extract finished vocabulary records for you.

Sample OCR was tested against source pages 10–12, 16, and 279 in Japanese and
the full primary-page region in English. **Recognition works, but it is not
reliable enough to auto-approve data**: Japanese recognition inserts spaces
between characters, confuses kanji and ruby, and can turn English letters into
Japanese characters. English recognition handles glosses better but misses
handwritten-over digits. Blue checks, red handwritten marks (e.g. pages 61–62),
furigana, punctuation, and the small Chinese/Vietnamese translations require
visual proofreading. Upscaling helps inspection, not source resolution.

## Extraction and proofreading procedure

1. Read the shared data contract in `QUIZ_2500_WORK_PLAN.md`. Filter the index
   by your revised assigned IDs. Each record's `id`, `sourceNumber`, `chapter`,
   and complete `pdfPages` array must match its index slot exactly.
2. Render the source pages and inspect the scan. A primary entry has a printed
   sequential number next to a pink headword and its row. Ignore checkbox
   handwriting. Supplementary `+`, `−`, synonym/antonym symbols, sublists, pink
   "これも覚えよう！" panels, sentence vocabulary, and kana-index rows are not
   independent primary records.
3. Read the pink headword and small kana reading directly. Preserve the source
   brackets, optional particles, `〈する〉` forms, accepted variants, and separate
   numbered senses. Do not substitute a modernized or outside-list spelling.
   Do not copy character-spacing artifacts from Japanese OCR. Kana-only words
   still need an explicit reading. Expand kanji ruby into a complete kana reading
   that agrees with the printed form, including kana already in the headword.
4. Read the **English gloss below the headword in the left column**, not an
   example-sentence translation or the Chinese/Vietnamese text after `/`.
   A wrapped gloss may continue onto the next line. Some numbered rows have
   multiple senses; preserve each supported English sense in `meanings`, with
   `meaningOrigin: "source"`. The book supplies English; if a particular entry
   genuinely lacks a usable gloss, write a concise faithful original gloss and
   mark `original-gloss`. Do not invent a gloss just to repair uncertain OCR.
5. Check the headword, reading, English meaning(s), number, and PDF page against
   the scan a second time. For repeated scans, compare as useful and keep both
   references. Do not collapse two separately numbered primary records because
   a spelling or English gloss matches; flag ambiguity for engine/integrator review.
6. Save only verified complete records in your assigned UTF-8 JSON array. In your
   separate `NN-audit.md`, record the covered ID range, pages reviewed, corrections,
   and unresolved ID/page/field/reason. A missing record is a coverage failure,
   not a reason to add a placeholder or another N2 word. An explicit unresolved
   audit item means the batch is not ready for production integration.
7. Report verified record count and coverage to Chat 10. Chat 10 must assemble
   all six revised batches against 1,546 actual slots and preserve source numbers
   as strings. No production vocabulary bank, website routing, or UI was changed
   by Chat 1.

No unresolved **entry-slot, chapter, or page-map** uncertainty remains. Headword,
reading, and gloss proofreading belongs to Chats 2–7; their fields are not
certified by this inventory. The separate question of expanding scope to all
supplementary vocabulary is outside the primary-entry contract.

## Chat 1 verification results (2026-11-17)

- Python syntax compilation and page-range parsing passed; zero, out-of-bounds,
  reversed, and malformed ranges were rejected.
- `validate-index ... --pdf ...` passed against the fingerprinted 314-page source.
- Regenerating the index into TEMP produced byte-for-byte identical UTF-8 JSON.
- All 1,546 sequential IDs/source numbers, 12 chapter totals, page mappings, and
  1,591 source appearances checked; no numbered gap remains.
- Negative checks rejected missing slots, non-sequential IDs, wrong chapters,
  omitted duplicate-page references, numeric rather than string source numbers,
  and an unrelated PDF fingerprint.
- Japanese cropped OCR at 288 dpi recognized the first headword; English
  full-page OCR at 144 dpi recognized its gloss. Output provenance and line
  rectangles checked. Repeating the same render/OCR reused the cached result.
- Website files and production data were not edited by this assignment;
  browser regressions are the integration assignment's responsibility.
