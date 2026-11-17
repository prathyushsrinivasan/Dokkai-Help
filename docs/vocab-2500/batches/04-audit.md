# Batch 04 audit — Chat 5

<!-- vocab-2500-audit: resolved -->

Status: **source extraction and proofreading complete**, 2026-11-17. All **258 assigned primary entries**, `v0775`–`v1032`, are present in `04.json`. No unresolved source readings, headwords, gloss transcription, or page mappings remain. Quiz-wide semantic distractor review remains the responsibility of Chats 8/10; the notes below identify relevant pairs.

## Revised assignment and source

Chat 1's completed inventory establishes **1,546 primary numbered entries**, rather than 2,500 primary records. Following the revised six-batch handoff in `EXTRACTION.md`, Chat 5 covers printed entry numbers **775–1032**, with stable IDs `v0775`–`v1032`. The original planned `v1261`–`v1680` range is superseded. The earlier missing-handoff blocker has been resolved.

- Source: `C:\Users\3031421\Downloads\日本語\はじめての日本語能力試験 N2単語 2500.pdf`.
- Source SHA-256: `8911b7f0191faed5595e8aed77ae76c4f62117d3de407abba1662754ad008a94`.
- PDF file pages: 314; this batch reviews **40 distinct file pages**, spanning 143–187. All references are 1-based PDF file pages, not printed page numbers.
- `会社で`: 3 entries (`v0775`–`v0777`).
- `お気に入り`: 134 entries (`v0778`–`v0911`).
- `自然・レジャー`: 121 entries (`v0912`–`v1032`).
- Boundary page 143 also contains entry 774, and page 187 also contains entry 1033. Neither neighboring entry is included. Divider pages 145–146 and 168, and supplementary-only page 163, contribute no assigned primary entries.

## Method and preservation decisions

Read the work plan, extraction guide, and full assigned index slots. Validated the index against the supplied PDF fingerprint. Rendered all assigned source pages at 216 dpi using Chat 1's tooling, inspected the numbered vocabulary columns, transcribed the fields, then compared the saved records with the scans in a second page-by-page pass. Used full-width page views for the sense explanations and unusual English glosses. English OCR was a reading aid, not approved vocabulary data. Draft images and Japanese OCR remain outside the repository under TEMP/vocab2500-chat5; no OCR drafts or image fixtures are production records.

Each record's `id`, string `sourceNumber`, `chapter`, and complete `pdfPages` array were copied from its exact source-index slot. Readings expand printed ruby into complete kana forms, and kana-only headwords have explicit readings. Katakana words retain their printed katakana. Source optional endings and variants remain in both word and reading, including `〈する〉`, `〈な〉`, `［に］`, `［と］`, `足元（足下）`, `（ボタンが）取れる`, `し［い］んと〈する〉`, and `［お］墓`. Layout spaces are omitted; bracket and slash typography is represented consistently as Unicode Japanese punctuation. The open noun modifier `ありふれた～` retains its trailing wave mark.

English meanings come from the left-column source glosses. Comma-, slash-, or semicolon-separated alternatives are stored as separate meaning strings; exact repeated glosses within a single numbered entry are stored once. This does not merge numbered records. All 258 records have `meaningOrigin: "source"`; no outside word list or dictionary, invented headword, placeholder, or original gloss was used. Supplementary synonyms, antonyms, related words, example-sentence vocabulary, and the pink これも覚えよう panels are excluded as independent entries.

The English explanatory notes for two numbered primary entries explicitly distinguish senses not fully captured by their short left-column gloss. These verified source explanations were retained in the same records, without introducing additional vocabulary slots:

| ID | PDF page | Verified decision |
| --- | ---: | --- |
| `v0983` | 179 | Keep `fly around` and the source sense-note wording `run around busily`. |
| `v0993` | 181 | Keep `snoring (sound)` plus the source sense-note wording `sleeping soundly` and `sound emitted when hungry`. |

## Confirmed source wording

The following unusual or broad English glosses were rechecked against the scans and retained as printed. These are **confirmed source wording**, not unresolved OCR guesses. Source fidelity does not make these ideal isolated English teaching definitions; any editorial rewrite should be tracked separately with accurate provenance.

| ID | PDF page | Headword | Retained source gloss |
| --- | ---: | --- | --- |
| `v0786` | 148 | 敗れる | defeated |
| `v0799` | 150 | トレーナー | trainer; sweat shirt |
| `v0820` | 153 | 統一〈する〉 | unified |
| `v0842` | 156 | 鑑賞〈する〉 | observe; watch |
| `v0890` | 165 | 多彩な | varying |
| `v0922` | 170 | にわかな | before we know it |
| `v0932` | 171 | いっそう | yet (the source sentence is about rain becoming stronger) |
| `v0934` | 172 | 急速な | suddenly |
| `v0981` | 179 | 日陰 | shadow |
| `v1007` | 183 | 見渡す | glance |
| `v1020` | 186 | 巡る | go around; surrounding |

## Integration notes: overlapping senses

Retain all numbered entries. These same-gloss pairs within this batch must not become alternative correct answers to one another:

| IDs | Shared source sense |
| --- | --- |
| `v0776`, `v0807` | belongings |
| `v0778`, `v0829` | event |
| `v0783`, `v0907` | win |
| `v0842`, `v0946` | observe |
| `v0931`, `v0979` | sunlight |
| `v0934`, `v0994` | suddenly |
| `v0973`, `v0974` | creature |
| `v1007`, `v1008` | glance |

Semantic similarity also needs review beyond exact string matching. In particular, avoid treating these as safe distractor pairs without considering their overlapping senses:

- `v0784` 破る / `v0785` やっつける: defeat / beat; also review `v0783` 勝利 and `v0782` 勝敗 for the victory sense.
- `v0806` 格好 / `v0815` 見た目: appearance / looks.
- `v0837` 主役 / `v0863` 主人公: main role / protagonist.
- `v0860` 著者 / `v0861` 書き手: author / writer.
- `v0887` 凝る / `v0888` 熱中: being absorbed in a pursuit.
- `v0891` 素人 / `v0892` 初心者: novice / beginner.
- `v0922` にわかな / `v0934` 急速な / `v0994` どっと: overlapping sudden-change wording in the source.
- `v0929` 陽気 / `v0930` 日和: weather / weather condition (陽気 also has the distinct cheerful sense).
- `v0932` いっそう / `v0933` 一段と: the source examples both concern an increase in degree despite different short English glosses.
- `v0955` 及ぶ / `v0962` 達する: extend to / reach.
- `v0969` 岸 / `v0970` 海辺: shore / seashore.
- `v0986` 休息 / `v0990` のびのび / `v0991` くつろぐ: rest / feel relaxed / relax.
- `v0805` 今に / `v1032` 間もなく: before long / soon.

This list flags within-batch examples, not an exhaustive cross-book ambiguity certification. The engine smoke check below verifies its current structural rules, not all semantic synonyms. Chat 10 must review overlaps against the complete six-batch bank and coordinate any engine exclusions with Chat 8.

## Validation results

- `python scripts/vocab-2500-extract.py validate-index docs/vocab-2500/source-index.json --pdf <supplied PDF>`: passed, 1,546 slots against the exact source fingerprint.
- `python scripts/vocab-2500-extract.py probe`: passed; Windows recognizers `ja` and `en-US` are installed.
- UTF-8 JSON readback and exact expected range comparison: passed, **258/258** IDs, in source order, with no missing, repeated, or out-of-range ID.
- Chat 10's exported `validateEntry` applied to every record against its index slot: passed. All required fields, English gloss arrays, source numbers, chapters, and PDF page arrays match the contract.
- Kana-reading check: passed; no kanji, question-mark placeholder, or replacement character in any reading.
- Duplicate headword check within batch: **0 duplicate headwords**; legitimate shared meanings listed above are retained.
- Deterministic batch-only engine smoke check (seed 20261117), `size: "all"`: passed in both `ja-en` and `en-ja`. Each direction included **all 258 prompts exactly once**, with four distinct displayed choices per question; `validateRound` accepted each round and grading the correct indices returned **258/258**. No insufficient-safe-distractor error occurred under the engine's current rules.
- No full six-batch assembly, browser regression, deployment, or website modification was performed by Chat 5. Those remain with Chat 10; passing this batch's checks is not a claim that the complete quiz is integrated.

## Page coverage

| PDF file page | Included IDs | Count |
| ---: | --- | ---: |
| 143 | `v0775`–`v0777` | 3 |
| 147 | `v0778`–`v0784` | 7 |
| 148 | `v0785`–`v0792` | 8 |
| 149 | `v0793`–`v0798` | 6 |
| 150 | `v0799`–`v0805` | 7 |
| 151 | `v0806`–`v0811` | 6 |
| 152 | `v0812`–`v0819` | 8 |
| 153 | `v0820`–`v0827` | 8 |
| 154 | `v0828`–`v0828` | 1 |
| 155 | `v0829`–`v0836` | 8 |
| 156 | `v0837`–`v0842` | 6 |
| 157 | `v0843`–`v0850` | 8 |
| 158 | `v0851`–`v0856` | 6 |
| 159 | `v0857`–`v0862` | 6 |
| 160 | `v0863`–`v0869` | 7 |
| 161 | `v0870`–`v0875` | 6 |
| 162 | `v0876`–`v0883` | 8 |
| 164 | `v0884`–`v0889` | 6 |
| 165 | `v0890`–`v0897` | 8 |
| 166 | `v0898`–`v0904` | 7 |
| 167 | `v0905`–`v0911` | 7 |
| 169 | `v0912`–`v0916` | 5 |
| 170 | `v0917`–`v0925` | 9 |
| 171 | `v0926`–`v0932` | 7 |
| 172 | `v0933`–`v0940` | 8 |
| 173 | `v0941`–`v0947` | 7 |
| 174 | `v0948`–`v0954` | 7 |
| 175 | `v0955`–`v0962` | 8 |
| 176 | `v0963`–`v0963` | 1 |
| 177 | `v0964`–`v0971` | 8 |
| 178 | `v0972`–`v0979` | 8 |
| 179 | `v0980`–`v0985` | 6 |
| 180 | `v0986`–`v0992` | 7 |
| 181 | `v0993`–`v0998` | 6 |
| 182 | `v0999`–`v1004` | 6 |
| 183 | `v1005`–`v1011` | 7 |
| 184 | `v1012`–`v1013` | 2 |
| 185 | `v1014`–`v1019` | 6 |
| 186 | `v1020`–`v1025` | 6 |
| 187 | `v1026`–`v1032` | 7 |

## Final handoff

Files changed: `docs/vocab-2500/batches/04.json` and `docs/vocab-2500/batches/04-audit.md` only (plus temporary scan/OCR cache outside the repository). Verified source coverage: **258/258 assigned entries**. Missing assigned entries: **0**. Unresolved source transcription items: **none**. This batch is ready for Chat 10's data assembly, with the source-gloss and distractor-review notes above carried forward.

Batch JSON SHA-256: `d7c23c67e2e634def6c4e65efb145e6508e85c65e19876cbbc53706f5166a846`.
