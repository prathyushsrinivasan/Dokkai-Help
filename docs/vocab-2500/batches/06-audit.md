# Batch 06 audit — Chat 7

<!-- vocab-2500-audit: resolved -->

Status: **Complete for the revised primary-entry assignment.** All 256 records have been transcribed and proofread against the supplied scans. No missing required fields or unresolved source readings remain.

## Coverage

- Output: `docs/vocab-2500/batches/06.json`, a UTF-8 JSON array.
- Delivered IDs: **`v1291`–`v1546`**, inclusive; printed source numbers **1291–1546**, stored as strings.
- Adopted Chat 1's revised assignment table in `EXTRACTION.md`. Its inventory establishes **1,546 primary numbered entries**. The original `v2101`–`v2500` range does not exist and has not been fabricated.
- Every ID, source number, chapter, and complete page array matches `source-index.json`.
- Source: `C:\Users\3031421\Downloads\日本語\はじめての日本語能力試験 N2単語 2500.pdf`.
- The 314-page PDF passed source-index validation, including SHA-256 `8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94`.
- Work and checks performed on 2026-11-17 (Asia/Tokyo).

| Chapter | Delivered IDs | Records | Reviewed 1-based PDF pages |
| --- | --- | ---: | --- |
| ニュース | v1291–v1326 | 36 | 233–237 |
| 様子・イメージ | v1327–v1434 | 108 | 241–258 |
| 間違えやすい表現 | v1435–v1546 | 112 | 261–277 |
| Total | v1291–v1546 | **256** | **40 distinct file pages** |

Pages 255 and 256 repeat entries 1415–1420. Both scans were inspected; each entry is stored once with both page references. There are 262 source appearances across the 256 records. Divider pages 238–240 and 259–260 are outside the assigned entry-page arrays. Supplemental panels, example-sentence vocabulary, and the kana index were excluded.

## Proofreading

Used Chat 1's local extraction tooling. Rendered all 40 assigned pages at 216 dpi, inspected the numbered headword/gloss columns, and reviewed them again in page-labelled proof sheets. English Windows OCR at 144 dpi and Japanese cropped OCR at 288 dpi supplied draft cross-checks; OCR output was never accepted automatically. Enlarged views resolved small readings and spelling checks. Scans, OCR drafts, and proof sheets remain under %TEMP%/vocab2500-chat7, outside production files.

Read the pink primary headwords and ruby directly, expanding ruby into complete kana readings, including kana already present in the headword. Kana-only entries have explicit readings. Retained source spellings such as おく病〈な〉, ねばり強い, 大ざっぱな, 謙そん〈する〉, ゆううつ〈な〉, and みにくい. Retained optional 〈する〉 / 〈な〉 forms, [と] / [が] particles, and negative-context notation such as 何とも（～ない）.

All 256 records use meaningOrigin: "source". English glosses come from the left-column glosses, with the source's English explanatory note used to distinguish the two tragedy senses. No external vocabulary list or dictionary was used. Removed English line wrapping and layout spaces; separated distinct slash-delimited glosses into array elements. Comma-delimited source wording is retained.

## Resolved source-print and representation issues

| ID | PDF page | Resolution |
| --- | ---: | --- |
| v1311 | 235 | Source repeats tragedy/tragedy for two senses. Preserved both using its English note: tragedy (an incident of misery); tragedy (a play with a sad ending). |
| v1348 | 244 | Stored the identical short-tempered/short-tempered gloss once. |
| v1405 | 253 | Corrected printed English finess to finesse. Headword 洗練〈する〉, reading せんれん〈する〉; the source example also uses this noun for refined sentences. |
| v1409 | 253 | Stored repeated definitely/definitely once. |
| v1415–v1420 | 255, 256 | Six records retain both page references, without duplicate records. |
| v1418 | 255, 256 | Stored repeated troublesome/troublesome once. |
| v1433 | 258 | Preserved 凸凹, explicitly introduced by the source's “also written” note, in でこぼこ〈な／する〉（凸凹）. Reading: でこぼこ〈な／する〉. One numbered record. |
| v1438 | 261 | Corrected printed thoughtfuls to thoughtful. |
| v1446 | 262 | Corrected printed undertand each other to understand each other. |
| v1468 | 265 | Corrected printed be concious of to be conscious of, retaining be aware. |
| v1502 | 270 | Corrected printed go futher to to go further to. |

These are explicit spelling or representation corrections, not added outside meanings. Other source wording, including less idiomatic English such as be to the point, persistently, tenaciously, and do more, is retained.

## Checks and results

- Source-index validation against the supplied PDF: **passed**, 1,546 slots and source fingerprint confirmed.
- Finished UTF-8 JSON parse and exact ordered equality with all revised assigned inventory IDs: **passed**, 256 records; no missing, extra, or repeated IDs.
- Applied the integrator's exported validateEntry from scripts/build-vocab-2500.cjs to every record against its inventory slot: **passed**. Required fields, allowed keys, English glosses, unique meanings within each record, source metadata, and exact page arrays are valid.
- Additional reading check for kana plus retained source notation: **passed** for all 256 records. An initial shell-piped test mangled Unicode literals in the test regex; rerunning with Unicode escapes passed. The dataset was unaffected.
- Existing engine with a deterministic RNG, an all-entry round in each direction: **passed**, 256 distinct prompts, validated persisted-round structure, and 256/256 grading when selecting each correct index.
- Full-bank assembly and website/browser regressions belong to Chat 10 and require all six batches. The batch-only engine check does not certify full-bank semantic distractor safety.

## Intrinsic ambiguity notes for Chat 10

Preserve separately numbered records even where their source glosses overlap:

| Exact shared gloss | IDs |
| --- | --- |
| indeed | v1312, v1520 |
| stubborn | v1333, v1456 |
| humble | v1336, v1401 |
| comfortable | v1356, v1358 |
| calm | v1361, v1399 |
| happy | v1365, v1367 |
| miserable | v1375, v1423 |
| pitiful | v1392, v1427 |
| ugly | v1424, v1425 |
| notice | v1439, v1466 |
| worry about | v1442, v1444 |
| or | v1542, v1543 |

Also review semantically close adverb/conjunction distractors across the complete bank: v1528 (furthermore), v1530 (moreover), v1541 (in addition, additionally), and v1531 (and); v1508 (somehow) and v1512 (somehow, in some way); v1509 (at any rate), v1514 (anyway), and v1516 (in any case). Equal-string checks alone do not establish that differently worded translations are safe alternatives. Keep source meanings and exclude ambiguous distractor pairings at integration.

Unresolved **source/data** items in batch 06: **none**. Cross-bank distractor review remains the integrator's responsibility. Only 06.json and this audit were changed in the repository. No website, shared inventory, engine, or other batch files were edited.
