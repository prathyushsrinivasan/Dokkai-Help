# Batch 03 audit — Chat 4

<!-- vocab-2500-audit: resolved -->

Status: **Source extraction and scan proofreading complete**, 2026-11-17 (Asia/Tokyo).

## Coverage and revised assignment

The prepared `EXTRACTION.md` replaces the original six batch ranges after Chat 1's inventory found **1,546 primary numbered entries**. Batch 03 therefore covers **`v0517`–`v0774`**, printed numbers **517–774**, rather than the original `v0841`–`v1260` assignment. The original range must not be used to assess this file's coverage.

- Output: `03.json`, a UTF-8 JSON array with **258 verified complete records** in source order.
- Chapter `学校で`: `v0517`–`v0632`, **116** entries.
- Chapter `会社で`: `v0633`–`v0774`, **142** entries.
- Reviewed file pages: **103–119, 121–138, 140–143**, **39 scans** total. Pages 120 and 139 do not supply assigned primary entries.
- Shared boundary pages: entry 516 on page 103 and entries 775–777 on page 143 were excluded from this batch.
- Entries **665–671** retain **both `[126, 127]`** page references and appear once each in the JSON. Both repeated scans were inspected.
- Every record's `id`, string `sourceNumber`, `chapter`, and complete `pdfPages` array matches its inventory slot exactly.
- All 258 records use `meaningOrigin: "source"`. No original glosses, outside lists, example-sentence words, supplemental primary slots, index duplicates, or placeholder records were added.

## Source and proofreading method

Source: `C:\Users\3031421\Downloads\日本語\はじめての日本語能力試験 N2単語 2500.pdf`, 47,909,128 bytes, 314 PDF file pages.

Source SHA-256: `8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94`.

Read `QUIZ_2500_WORK_PLAN.md`, the prepared `EXTRACTION.md`, and `source-index.json`. Ran the shared extraction script's fingerprinted index validation successfully. Used its Windows OCR backend for English full-page recognition at 216 dpi and Japanese left-column recognition at 288 dpi. These are local OCR drafts, not approved records. Scans, OCR files, and transcription drafts remain under `%TEMP%\vocab2500-chat4`, outside production files.

Visually transcribed the numbered pink headwords, expanded their ruby into full kana readings, and read the English gloss in the left-hand vocabulary column. Then inspected every assigned source column again against the draft. The second inspection included the full column width, which differs between facing pages, so wrapped glosses were checked through their line endings. The numbered primary rows, rather than OCR guesses, determined record membership. No OCR-only record was accepted.

Preserved forms include `取り引き〈する〉` (712), `生かす` (637), `思いつく` (587), `わびる` (744), `こつこつ［と］` (538), `わずか［な／に］` (597), `着々［と］` (758), `可能〈な〉` (548), and `満足〈な／する〉` (761). Optional forms remain in the readings as well. Square/angle/parenthesis forms are transcribed typographically; OCR character-spacing artifacts and layout whitespace are omitted.

## Confirmed source wording and transcription decisions

The following were checked against the scans and retained as printed, including awkward English. They are **resolved transcription observations**, not guesses or missing fields.

| ID | PDF page | Confirmed source wording |
| --- | ---: | --- |
| `v0536` | 106 | 徹夜〈する〉: `all night` |
| `v0542` | 107 | 旺盛な: `heartily` |
| `v0578` | 112 | 確実な: `definitely` |
| `v0597` | 115 | わずか［な／に］: `few`, `only little bit` |
| `v0617` | 117 | 文書: `sentence` |
| `v0622` | 118 | 改行〈する〉: `new sentence` |
| `v0639` | 122 | 御中: `and Company`, `Messrs`, `for the attention of ...`; the last phrase wraps onto a second line |
| `v0648` | 123 | 精一杯: the printed gloss repeats `to the best of my ability`; stored once |
| `v0654` | 124 | 公平〈な〉: the printed gloss repeats `fair`; stored once |
| `v0689` | 130 | 我々: `our` |
| `v0696` | 131 | 認める: `allow`, `acknowledge`, with printed `acknowledge` repeated; stored each distinct gloss once |
| `v0771` | 142 | 見送る: `forego`, `sent off` (including the printed `sent` spelling) |

Distinct English alternatives are separate array elements. Internal explanatory punctuation is retained, for example `shoulder (the blame/responsibility)` for 負う. Repeated identical English text inside one source entry is represented once, without deleting or merging any primary entry.

## Checks and results

- Shared `validate-index ... --pdf ...`: **PASS**, 1,546 sequential source slots against the fingerprinted 314-page PDF.
- Batch count, exact revised interval, unique sequential IDs, exact eight-field schema, and exact inventory metadata/page-array equality: **PASS**, 258/258.
- Required nonempty strings, kana readings, nonempty English meaning arrays, unique meaning strings within each record, valid 1-based pages, and absence of HTML, control characters, and replacement characters: **PASS**.
- UTF-8 JSON parsing and readback: **PASS**.
- Chat 10's exported `validateEntry(entry, slot, pageCount)`: **PASS** for all 258 records.
- Current `Vocab2500Engine` smoke check with this batch as the input bank, deterministic RNG, and size `all`: **PASS** in both `ja-en` and `en-ja`; all 258 distinct prompts generated, `validateRound` accepted each round, and grading every answer-key choice scored 258/258.
- Duplicate headwords inside batch 03: **none**. Separate entries and repeated-scan references were retained.

These engine checks establish compatibility with the current API and its explicit ambiguity rules. They do not certify that every possible pair of differently worded English synonyms is a safe distractor. Browser/UI and whole-book acceptance checks belong to Chat 10.

## Distractor review handoff

These exact shared English senses occur in separately numbered records and must not be alternative answers to each other. Keep all records; exclude unsafe choice combinations.

| Shared sense | IDs |
| --- | --- |
| miss | `v0518`, `v0772` |
| completion | `v0520`, `v0609` |
| realization | `v0522`, `v0549` |
| learning | `v0525`, `v0583` |
| write down | `v0529`, `v0580` |
| take advantage of | `v0552`, `v0637` |
| limit | `v0567`, `v0644` |
| all at once | `v0574`, `v0608` |
| enthusiasm | `v0586`, `v0641` |
| accept | `v0592`, `v0715` |
| argue | `v0599`, `v0743` |
| receive | `v0656`, `v0695` |
| achievement | `v0717`, `v0718` |

Also review semantic overlap that literal string matching cannot establish: 基礎/基本 (`v0543`/`v0544`, basics/fundamentals); 対応/応対 (`v0650`/`v0704`, respond/handling/responding); 望ましい/好ましい (`v0652`/`v0653`, desirable/preferable); 出世/昇進 (`v0677`/`v0678`, climbing the corporate ladder/promotion); お世辞/ごまをする (`v0746`/`v0747`, flattery/flatter); and 首になる/リストラ (`v0755`/`v0756`, be fired/layoff). Completion/finished (`v0520`, `v0575`, `v0609`) and enthusiasm/eagerness (`v0586`, `v0641`, `v0745`) likewise deserve semantic distractor review. This is a review list, not an exhaustive whole-bank synonym map.

At handoff, the shared index records expected 2,500 versus actual 1,546 and `EXTRACTION.md` explains the primary-entry scope. Chat 10's current `validateIndex` additionally requires a `countDiscrepancyResolution` index field when those counts differ; that field was absent at this batch's verification. Coordinate the shared metadata/validator requirement with its owners. Chat 4 did not change the index or validation tooling.

## Unresolved source items

**None.** No uncertain or missing headword, reading, English gloss, source number, chapter, or PDF page remains in batch 03.

Only `docs/vocab-2500/batches/03.json` and `03-audit.md` were written in the repository by Chat 4. No website, shared source inventory, production vocabulary bundle, or other chat's output was modified.
