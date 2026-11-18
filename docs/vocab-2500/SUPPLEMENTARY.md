# Supplementary vocabulary expansion

The quiz now contains **2,530 entries: 1,546 original numbered entries and 984 additional words and expressions**. The request to finish the remaining vocabulary expands the earlier work plan's primary-only scope. The original six JSON batches and primary inventory are retained unchanged.

## Source and transcription

The supplied local PDF was found at `C:\Users\prath\OneDrive\Documents\はじめての日本語能力試験 N2単語 2500.pdf`. It has 314 file pages and SHA-256 `2cfa386934b3721a3e2c17d14e3e65c60cbeaa1e435d52eeee53e376177ac3a3`. This file's byte hash differs from the earlier primary-extraction source; it is recorded separately rather than claiming it is the original byte-identical PDF. No PDF or OCR cache is shipped with the site.

`supplementary.tsv` records 1,019 reviewed source rows. It includes supplementary headwords/readings checked in the scanned kana index, every vocabulary row from the 31 numbered affix panels, and expressions from the three-page verb appendix. English meanings for additions are concise original glosses, explicitly labeled `original-gloss`; they are not represented as verbatim book translations. The source contains some older or awkward English wording; original glosses express the Japanese sense.

The TSV uses `|` delimiters:

```text
@index 281
30|愛称|あいしょう|nickname; affectionate name
@page 26
3|好印象|こういんしょう|good impression
```

After `@index`, the first column is the book's numbered parent-entry cross-reference. After `@page`, it is the affix-panel number, with `32` reserved for the unnumbered verb appendix. Page numbers always mean **1-based PDF file pages**. The generated record includes the directly reviewed index/panel page, so an index citation is not misrepresented as a reviewed vocabulary-body scan. `sourceNumber` is null for additional records: a parent cross-reference is not a new printed vocabulary number. Panel/index occurrences of the same word share one prompt and retain multiple page references. Alternative index readings such as `ありうる／ありえる` remain together.

All panels are covered at PDF pages:

| Panels | PDF pages |
| --- | --- |
| 1–10 | 14, 21, 26, 32, 42, 47, 57, 72, 77, 79 |
| 11–20 | 84, 88, 92, 104, 112, 119, 139, 144, 154, 163 |
| 21–31 | 176, 184, 190, 199, 211, 222, 227, 238, 245, 248, 254 |
| Verb appendix | 278–280 |

The index was reviewed across PDF pages 281–314; repeated scans do not become extra words. OCR drafts were used as navigation aids, with the page images used to correct headwords, readings and cross-reference numbers. Raw OCR is not production data. In the appendix, parallel abbreviated expressions are expanded into standalone prompts, e.g. the house-entry sense is `家に上げる`.

## Counts and identity

The 1,019 reviewed rows produce 984 additional prompts after repeated references and words already present are reused. The printed title is not used to pad or truncate the bank to 2,500. The total also includes distinct appendix expressions, so its counting unit differs from the title's advertised vocabulary total.

The original `v0001`–`v1546` records keep every displayed field. Additional IDs use a deterministic `s` plus a hash of the normalized written form. Editorial comments and unrelated additions therefore do not renumber saved words. Normalization combines optional grammatical labels and duplicate references; separately numbered primary senses are always preserved.

`supplementary-source.json` freezes reviewed row and additional-entry counts. Assembly fails for incomplete rows, invalid kana/gloss/page references, unknown parent numbers, missing source files or count mismatches. `supplementaryBank(...).audit` exposes every retained/reused source reference for inspection.

## Choices and persistence

All words referenced beside the same original numbered entry form a source family. Generated `relatedIds` prevent these words from competing with each other in either direction, including synonyms with differently worded English glosses. Existing written-form and shared-sense safeguards also apply. These checks do not constitute a general semantic dictionary; differently worded synonyms outside documented source families can still require editorial refinement.

The builder embeds the exact original-bank fingerprint as a compatible legacy signature. Correct IDs saved against that bank are retained. Legacy rounds must also pass current engine validation, so a newly detected ambiguous option causes that round to be discarded while cumulative correct-entry progress survives. Arbitrary stale bank signatures remain invalid. A later action saves the migrated state against the new bank signature.

## Verification

```sh
node scripts/build-vocab-2500.cjs --check
node scripts/check-vocab-2500-supplementary.cjs
node scripts/check-vocab-2500-engine.cjs
node scripts/check-vocab-2500.cjs --data-only
node scripts/check-vocab-2500.cjs
node scripts/check-vocab-2500-supplementary.cjs --browser
```

Browser commands use `NODE_PATH`, `READING_ROOM_URL` and `BROWSER_PATH` as documented in the README. The supplementary browser check explicitly seeds a legacy active round and correct-word progress, reloads the expanded bank, verifies migration, rejects an unrelated signature, and checks 320px layout over HTTP and direct `file://`.

Verified locally on 2026-11-17: all six commands above passed. Every actual-bank entry generated and graded successfully in both directions; the engine's 16 deterministic checks passed. The full browser suite passed over HTTP and `file://`, including all round sizes, results/retry, storage failures, reload/history, section transitions and 320px layouts. Legacy progress/active-round migration passed separately in both environments. `node scripts/check-content.cjs` passed for all 179 passages and 276 reading questions; `git diff --check` was clean. The rendered expanded setup was also visually inspected. No changes were committed, pushed or published.
