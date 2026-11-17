# Batch 01 audit — Chat 2

<!-- vocab-2500-audit: resolved -->

Status: **258 complete records; scan transcription and second proofreading pass complete.**
Reviewed on 2026-11-17 (Asia/Tokyo).

## Coverage and source

- Output: `docs/vocab-2500/batches/01.json`, UTF-8 JSON array, `v0001`–`v0258` inclusive; printed source numbers `"1"`–`"258"`.
- Uses Chat 1's revised assignment in `EXTRACTION.md`: 258 records, replacing the original 420-record range. The complete primary inventory has 1,546 entries; the book title does not establish 2,500 numbered primary entries.
- Chapters: `人と人との関係` (131 entries), `暮らし` (127 entries).
- Source: `C:\Users\3031421\Downloads\日本語\はじめての日本語能力試験 N2単語 2500.pdf`.
- SHA-256: `8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94`; 314 PDF pages. The extraction script's fingerprinted inventory validation passed.
- Reviewed all assigned primary rows on PDF pages **11–25, 27–31, and 34–55**: 42 file pages, including repeat scans. On page 55 only entries 257–258 belong to this batch; 259 onward belongs to Chat 3.
- Repeated scans 27/28 (103–110) and 36/37 (147–153) were compared. Both references remain in each affected record; there are 258 unique entries and 273 mapped appearances.
- All `id`, `sourceNumber`, `chapter`, and `pdfPages` values match the corresponding source-index slot exactly.

## Method and conventions

Used the supplied extraction script to render pages locally at 216 dpi, then inspected full pages and readable left-column crops. Transcribed the pink numbered headwords, their ruby, and the English part of the gloss below each headword. Re-read the source crops against the transcription in a second pass, reopening full pages/detail crops for the issues below. Scans and working transcription stayed under `%TEMP%\vocab2500-chat2`; they are outside the repository and production data.

No outside vocabulary list, machine-translated substitute, or unreviewed OCR output was used. Supplementary plus/equal/antonym words, affix collections, example-sentence words, and index duplicates did not become records. English notes explaining a numbered primary entry's second sense were used where the main gloss alone did not cover that sense.

Layout spaces between Japanese characters were removed. Source optional forms are retained with `〈する〉`, `〈な〉`, and `［…］`; readings expand kanji ruby into the complete form and retain those optional markers. Kana-only and katakana headwords have explicit readings. `買い換（替）える` retains its parenthesized spelling variant; both spellings have the reading `かいかえる`.

English alternatives separated by commas/slashes are stored as separate meanings, except unified phrases such as `lend or borrow` and `likes and dislikes`. Only the English segment before the Chinese/Vietnamese translations was transcribed. All 258 entries use `meaningOrigin: "source"`; the small grammar/spelling repairs below retain the source meaning.

## Resolved source and transcription issues

| ID | PDF page(s) | Field | Resolution |
| --- | --- | --- | --- |
| `v0019` | 13 | Reading | Printed ruby under 放 is `ほう`; expanded reading is `ほうっておく`. |
| `v0032` | 15 | English | Source prints `to blessed with`; supplied the missing `be`: `to be blessed with`. |
| `v0047` | 17 | English | Source visibly prints `to be appalled/to surge`. Kept `to be appalled`. Omitted the stray `to surge`, which repeats the preceding 盛り上がる gloss and conflicts with this row's あきれる, other translations, and example. |
| `v0070` | 20 | Second sense | Included the source's English usage-note sense `be the cause of an unfavorable result`, alongside `invite`. |
| `v0082` | 22 | English | Source's `so to speak, as like ~` was rendered as `so to speak` and `like ~`, removing the redundant `as`. |
| `v0086` | 23 | English | Source prints `peak`; corrected the spelling to `peek`, consistent with ちらっと and its looking/glancing example. |
| `v0103`–`v0110` | 27, 28 | Repeated scan | One record per printed number, retaining both page references. |
| `v0132` | 34 | Reading | Checked the small voiced ruby on 住: `ひとりずまい`. |
| `v0138` | 34 | Reading | Checked 一戸建て as `いっこだて`. |
| `v0147`–`v0153` | 36, 37 | Repeated scan | Compared the two scan variants; screenshot controls on page 37 do not change the primary entries. |
| `v0181` | 41, continuation 42 | English/page convention | 返済〈する〉 begins at the bottom of page 41; its English `repayment` continues at the top of page 42. Verified both. `pdfPages` remains `[41]` to match the required source-index metadata; see the integration note below. |
| `v0188` | 43 | Second sense | Included `eat or drink little by little` from this primary row's numbered English usage note, alongside `a bite`. |
| `v0192` | 44 | Second sense | Included `can drink alcohol` from the primary row's English usage note, alongside `good at`. |
| `v0209` | 47 | Second sense | Included the source's `not treating something properly and being careless`, alongside `miserable` and `shabby`. |
| `v0214` | 48 | Second sense | Included `giving a special discount` from the primary row's English usage note, alongside `extra`. |
| `v0227` | 50 | Headword variant | Preserved `買い換（替）える`; no separate variant record was invented. |
| `v0240` | 52 | English | Source's fragmentary `grain of, bead of, sand of` was rendered as `grain`, `bead`, and `grain of sand`. |
| `v0247` | 53 | Reading | 今日 is printed `こんにち`, not the other common reading きょう. |
| `v0254`–`v0257` | 54–55 | Readings | Some headword ruby is covered by white annotations. The source's example-sentence ruby resolves 今=`いま`, 先=`さき`, 近々=`ちかぢか`, 後日=`ごじつ`; complete readings were checked from those same-page examples. |

## Integration notes

The page arrays follow Chat 1's headword-slot inventory. **For `v0181`, inspecting the complete row also requires PDF page 42.** If final integration adopts a policy of listing every continuation page, update the shared source index and this batch's `v0181.pdfPages` together to `[41, 42]`; changing only the batch would violate the metadata contract. This is a known continuation location, not an unreadable or missing gloss.

Source translations are sometimes broad. For example, the source explicitly gives `colleague` for 同期 (`v0073`), `main dish` for 主食 (`v0205`), and `repayment` for 返金 (`v0216`). Those readable source glosses are retained rather than silently replacing them with an outside translation. The tray entry is headed トレイ (`v0201`); its usage note also permits トレー. No extra primary entry was created for that spelling note.

No duplicate written headwords occur within this batch. These separately numbered records share at least one exact English gloss and must remain separate prompts while being excluded as competing correct choices:

| Shared gloss | IDs |
| --- | --- |
| fate | `v0029`, `v0098` |
| very | `v0075`, `v0160` |
| each other | `v0078`, `v0079` |
| excuse | `v0090`, `v0107` |
| house | `v0138`, `v0141` |
| my home | `v0139`, `v0140` |
| space | `v0146`, `v0241` |
| repayment | `v0181`, `v0216` |

The engine must also account for close meanings beyond literal equality, such as `pay`/`payment`/`make payment`, `bite`/`a bite`, and `raw`/`raw food`. This audit does not certify full-bank distractor generation or either quiz direction; those checks belong to the engine/integration assignments.

## Checks and remaining items

- Passed `python scripts/vocab-2500-extract.py validate-index docs/vocab-2500/source-index.json --pdf <confirmed source>`: 1,546 slots, exact PDF fingerprint and page count.
- Passed JSON decoding, exact 258-record source-order coverage, unique IDs and source numbers, required-field/schema checks, nonempty words/readings/English meanings, valid source-page arrays, and exact metadata equality with slots 1–258.
- Passed the integration script's exported `validateEntry` on every record, and `validateAudit` on this completed audit.
- Checked repeated-scan preservation, the shared boundary page, and identical-gloss groups without deleting legitimate entries.
- **Unresolved lexical/source-reading items: none. Missing assigned entries: none.**
- Only `01.json` and `01-audit.md` were created in the repository by Chat 2. No website, shared inventory, other batch, or production-bank file was edited. Full assembly/browser regressions were not run for this data-only assignment.
