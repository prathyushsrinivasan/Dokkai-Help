# Batch 05 audit — Chat 6

<!-- vocab-2500-audit: resolved -->

Status: **Extraction and scan proofreading complete**, 2026-11-17 (Asia/Tokyo). `05.json` contains all **258 revised assigned entries, `v1033`–`v1290`**. No unresolved headword, reading, English gloss transcription, or page-map uncertainty remains. Quiz-wide semantic distractor review belongs to Chats 8/10; relevant overlaps are recorded below.

## Assigned coverage

- Read `QUIZ_2500_WORK_PLAN.md`, `EXTRACTION.md`, and the assigned source-index slots. The earlier missing-handoff dependency is resolved.
- Chat 1 established **1,546 primary numbered entries**. The original `v1681`–`v2100` range is outside that inventory and is superseded by Chat 1's revised assignment 6: printed numbers **1033–1290**, stable IDs **`v1033`–`v1290`**, batch filename `05.json`.
- Verified and transcribed records: **258**, in source order, with no omissions, duplicate IDs, or duplicate headwords within this batch.
- Chapters: `自然・レジャー` — 15 entries (`v1033`–`v1047`); `健康のために` — 114 (`v1048`–`v1161`); `ニュース` — 129 (`v1162`–`v1290`).
- Reviewed **41 distinct 1-based PDF file pages**, spanning 187–232: 187–189, 192–198, 200–210, and 213–232. Pages 190–191, 199, and 211–212 contribute no assigned primary slots. The printed-page offset is not used to infer references.
- Boundary page 187 also contains 1026–1032; those entries belong to batch 04 and are excluded here. The final assigned page 232 ends at primary entry 1290.
- `v1048`–`v1054` appear on repeated scans 192 and 193. Each entry occurs once in the data and retains both page references `[192, 193]` from the index.

## Source checks

Checked on 2026-11-17 (Asia/Tokyo):

- Confirmed the source PDF exists at `C:\Users\3031421\Downloads\日本語\はじめての日本語能力試験 N2単語 2500.pdf`.
- File size: 47,909,128 bytes.
- SHA-256: `8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94`.
- Opened the PDF with Python/PyMuPDF and confirmed 314 file pages. Chat 1's `validate-index ... --pdf ...` passed for the complete 1,546-slot inventory against the source fingerprint.

## Extraction and review

Rendered all 41 assigned file pages at 180 dpi. Transcribed the numbered headword, complete reading, and English gloss from the vocabulary column, then compared the saved draft against every page again. Full-page views were used to inspect primary-entry sense notes; English OCR at 216 dpi and Japanese OCR at 288 dpi were reading aids, not automatically accepted records. Scans, OCR JSON, draft transcription, and proofreading lists remain outside the repository in `%TEMP%\vocab2500-chat6`.

All metadata (`id`, string `sourceNumber`, `chapter`, complete `pdfPages`) comes from the exact index slot. Ruby is expanded into a complete kana reading, including the headword's existing kana; kana-only words have explicit readings and katakana words retain katakana. Source spellings such as `障がい`, `かたよる`, `おとろえる`, `きたえる`, `しっしん`, and `ばく大な` are preserved without substituting kanji. Optional forms remain in word and reading, including `〈する〉`, `〈な／する〉`, `余計［に］`, `あくまで［も］`, `一向に（～ない）`, `（医者に）かかる`, and `～気味`. Layout spaces are removed and Japanese bracket/slash typography is represented consistently in Unicode.

English meanings come from the source English vocabulary glosses. Comma- and slash-separated alternatives are separate strings; identical alternatives within one entry are stored once (for example `v1148`'s repeated `dry`, `v1211`'s `unknown/unknown`, and `v1216`'s `flow/flow`). No separately numbered primary entries are merged. All 258 records have `meaningOrigin: "source"`. No outside vocabulary, placeholder, invented reading, or original English gloss is used. Supplementary words, synonyms/antonyms, example-only vocabulary, and pink これも覚えよう panels are excluded as independent slots.

Source English sense notes were also retained within the same primary records where they clarify a sense missing from the short gloss:

| ID | PDF page | Additional verified source wording |
| --- | ---: | --- |
| `v1098` 視野 | 201 | `a way of thinking` |
| `v1131` 余計［に］ | 206 | `more than before`; `more than normal` |
| `v1176` おどかす | 215 | `surprise` |
| `v1216` 流す | 221 | `make someone listen to things like music` |

## Confirmed source wording and correction

`v1047` (出来事, PDF 189) prints the English typo `occurence`; the data corrects this spelling to `occurrence`, without changing the sense or provenance. This also matches the correctly spelled gloss of `v1195` 発生.

The following awkward or broad English glosses were checked against the scans and retained as source wording, not unresolved OCR guesses: `v1055` 小柄な — `small built`; `v1071` 不調〈な〉 — `fail`, `failing`; `v1075` 大した — `quite`; `v1095` ふらふら〈な／する〉 — `dizzy`, `staggeringly`; `v1100` 詰まる — `stuff`, `pack`; `v1105` ねじる — `sprain`; `v1114` 病む — `ill`; `v1138` 遺伝〈する〉 — `hereditary`; `v1160` 依存〈する〉 — `dependent`; `v1161` 映す — `show`; `v1226` 掲げる — `mention`, `hold up`; `v1243` 実施〈する〉 — `enforcement`. These are source-fidelity decisions; editorial improvements would require separately tracked provenance.

## Integration notes: overlapping senses

Keep every numbered record. The following pairs have a shared exact English gloss within this batch and must not be used as alternative correct answers to one another:

| IDs | Shared gloss |
| --- | --- |
| `v1047`, `v1195` | occurrence |
| `v1065`, `v1139` | overcome |
| `v1071`, `v1213` | fail |
| `v1075`, `v1191` | quite |
| `v1083`, `v1203` | prevention |
| `v1129`, `v1269` | standard |
| `v1142`, `v1143` | care |
| `v1174`, `v1175` | violence |
| `v1176`, `v1273` | surprise |
| `v1179`, `v1211` | unknown |
| `v1188`, `v1209` | whereabouts |
| `v1228`, `v1229` | comment |
| `v1261`, `v1280` | system |
| `v1272`, `v1282` | public |

Also review semantic overlap beyond exact strings: `v1045` めいめい / `v1238` 各々 (`each individual` / `each one`); `v1046` しばしば / `v1108` しきりに (`often` / `frequently`); `v1093` 程度 / `v1269` 水準 (degree/level); `v1163` 続出 / `v1196` 相次ぐ (successive occurrence); `v1166` 対立 / `v1214` もめる / `v1231` 議論 (conflict/argument/debate contexts); `v1170` 関わる / `v1254` 関連 (being related); `v1215` 予期 / `v1266` 予測 (prediction/forecast); `v1224` 治める / `v1249` 支配 (govern/rule); `v1242` 改正 / `v1288` 訂正 (revision/correction); `v1283` マスコミ / `v1284` メディア (mass media/media).

These are distractor-selection considerations, not reasons to discard verified prompts. The final bank also needs cross-batch overlap review by the integrator.

## Verification results and validator handoff

- Chat 1's `validate-index docs/vocab-2500/source-index.json --pdf <source>`: **PASS**, 1,546 inventory slots and source fingerprint validated.
- Independent batch checks: **PASS**, all 258 exact consecutive IDs `v1033`–`v1290`, unique IDs, only the eight agreed fields, nonempty word/reading/English meanings, no HTML/control/replacement characters, valid kana readings, string source numbers, and exact index chapters/page arrays. All 258 records have source English provenance, and meanings within each record are distinct after normalization.
- Repeated-page check: **PASS**, exactly `v1048`–`v1054` retain both 192/193 references; all records cover the expected 41 distinct file pages.
- Shared `validateAudit`: **PASS**, this source review is resolved.
- Shared `validateEntry`: **256 PASS, 2 false-positive failures**. It reports `v1179 meaning: placeholder` and `v1211 meaning: placeholder`. Both scans explicitly print the legitimate English gloss **`unknown`** (見知らぬ on PDF 215; 不明〈な〉 on PDF 220). The validator's case-insensitive `UNKNOWN` placeholder rule is applied to meanings as well as missing-data fields. **Chat 10 must correct that field-insensitive placeholder rejection. Do not rewrite these verified glosses or omit either primary entry to bypass it.** No validator code was changed by Chat 6. Independent schema/metadata checks above passed for both records.
- Batch-only engine smoke checks: **PASS** in both `ja-en` and `en-ja`. `createRound(entries, {direction, size: "all"}, deterministicRng)` includes all 258 unique prompts, `validateRound` returns true, and grading correct option indices returns 258 answered / 258 correct / zero missed. These smoke checks do not certify all possible semantic distractor combinations or cross-batch combinations.
- No production assembly or browser regression was run; those belong to Chat 10 and do not need website changes from this extraction assignment.

## Unresolved items

**None for this batch's source transcription or required metadata.** All 258 assigned records are present and complete. Quiz-wide ambiguity handling and final application checks remain with their assigned owners.

## Handoff

Batch 05's source data is complete and ready for Chat 10. Assembly against the revised 1,546-entry inventory requires the validator correction described above. Chat 6 changed only `docs/vocab-2500/batches/05.json` and this audit in the repository. No website, production vocabulary script, shared inventory, or other chat's outputs were edited.
