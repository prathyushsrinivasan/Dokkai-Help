# Batch 02 — Chat 3 scan audit

Completed 2026-11-17 (Asia/Tokyo). **258 verified records, v0259–v0516**, following the revised boundaries in `../EXTRACTION.md`. The original v0421–v0840 assignment was superseded by the prepared primary-entry inventory: the book has 1,546 numbered primary entries, not 2,500 numbered prompts. This batch is complete for its revised range.

<!-- vocab-2500-audit: resolved -->

## Source and coverage

- Source: `はじめての日本語能力試験 N2単語 2500.pdf`, 314 file pages; SHA-256 `8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94`.
- Reviewed primary-entry scans: PDF pages **55–56, 59–78, 81–99, 101–103** (44 file pages). These are 1-based PDF references, not printed page numbers. Only entry 516 is included from page 103; entries 517 onward belong to the next batch.
- Chapter coverage: 暮らし 259–267 (9); 家で 268–384 (117); 町 385–501 (117); 学校で 502–516 (15).
- Repeated scans: entries 363–369 retain `[73, 74]`; entries 382–384 retain `[77, 78]`. Both scan pairs were viewed. Each source number appears once in the JSON.
- All IDs, string source numbers, chapter names, and complete page arrays come directly from the matching inventory slots. No supplementary word, index duplicate, example-only word, placeholder, or outside vocabulary list was added.

## Review method and resolved details

Rendered the supplied PDF locally at 144 dpi using Chat 1's extraction helper. Transcribed the pink numbered headwords, complete kana readings, and English glosses directly from the scans. Performed a second visual pass over the vocabulary columns for every distinct primary page; enlarged selected source regions at 360 dpi to distinguish small ruby and spelling. OCR output was not used as approved transcription. Temporary scans and transcription drafts remain outside the repository, under the system TEMP directory.

- Preserved optional source forms such as `〈する〉`, `〈な〉`, `〈な／する〉`, `[と]`, the `～` suffix marker, and negative-pattern parentheses. Readings expand kanji ruby while retaining the headword's kana and optional forms. Kana-only katakana words retain their katakana readings.
- **v0301, PDF 63, English gloss — resolved source error:** the headword is 調節〈する〉 (ちょうせつ〈する〉). The printed English reads “save, economise,” but the Japanese example adjusts an air conditioner's temperature, the Chinese gloss is 调节, and the Vietnamese is sự điều chỉnh. Recorded the concise original glosses `adjustment` and `regulation`, with `meaningOrigin: "original-gloss"`. The inconsistent printed English was not used as the answer meaning. This is the batch's only original-gloss record.
- **v0450, PDF 92; v0452 and v0454, PDF 93, readings — resolved:** enlarged ruby shows both い／ゆ for 行. Preserved `いきき／ゆきき〈する〉`, `いきさき／ゆきさき`, and `いきかえり／ゆきかえり`.
- **v0447, PDF 91, reading — resolved:** primary ruby is えがく; the same entry's note also supplies かく. Recorded `えがく／かく` for 描く.
- Retained additional senses described by the same primary entry's English notes: v0277 `all` (noun); v0335 `griping about it` (adverb); v0380 `just, at that moment`; and v0383 the information-seeking sense of アンテナ. For v0437 (アクセス), v0449 (Uターン), and v0515 (ステップ), used the source's explanatory English notes to distinguish the two senses where the short gloss merely repeats the same English word.
- Accepted spellings noted outside the pink headword are **中味** for v0377 中身 (PDF 76) and **交代する** for v0425 交替〈する〉 (PDF 87). The JSON preserves the primary printed headword; these notes do not create extra records or new numbered headwords.
- Source wording is retained where English grammar or spelling is awkward but the sense remains recoverable: examples include v0269 `uprise`, v0308 `quality of sleep`, v0327 `smell` for 臭い, v0337 `automatically`, v0421 `rennovation`, and v0478 `cautiously`. These are source glosses, not OCR guesses. The Japanese adjective/verb forms remain explicit in `word` and `reading`.
- Handwritten marks near numbers on pages 59–63 and incidental English annotations on pages 64–65 were excluded. Supplementary synonym/antonym rows and the pink extra-vocabulary panels were excluded throughout.

## Integrator notes

No duplicate primary headword occurs within this batch. Shared English senses must remain separate entries and must not become competing correct choices:

| Shared gloss | IDs |
| --- | --- |
| gap | v0280, v0376 |
| postpone | v0298, v0464 |
| smell | v0307, v0327 |
| quickly | v0338, v0378 |
| hometown | v0432, v0433 |
| improvement | v0438, v0490 |
| smooth | v0471, v0473 |
| consideration | v0492, v0494 |

This is a list of exact shared glosses within batch 02, not a certification of semantic distractor safety across the final bank. The engine/integrator still owns cross-batch ambiguity checks. Preserve every primary target and exclude ambiguous distractors.

## Validation

- Source-index validation against the fingerprinted PDF passed using `scripts/vocab-2500-extract.py validate-index`.
- UTF-8 JSON parsing, exact 258-record count, continuous source order v0259–v0516, unique IDs, and exact inventory metadata/page matching passed.
- Required fields and types, nonempty kana readings and English meanings, permitted meaning origins, valid page bounds, and absence of placeholders, replacement characters, HTML, or executable strings passed.
- Chat 10's exported `validateEntry` accepted all 258 records; `validateAudit` accepted this completed audit. These checks do not write production data.
- No browser or website changes belong to this extraction assignment. Full-bank assembly, source count presentation, and engine/browser acceptance remain with Chat 10.

## Unresolved source items

**None.** All assigned records have verified headwords, readings, English meanings, and page references. The source-error correction and source wording decisions above are explicit, resolved handoff notes.
