# Chat 10 integration handoff

## Supplementary expansion — 2026-11-17

The current bank has **2,530 entries**, including **984 supplementary words and expressions** added after the primary-only integration described below. See [SUPPLEMENTARY.md](SUPPLEMENTARY.md) for source provenance, counts, the 31 affix panels and appendix, original glosses, duplicate reuse, stable IDs, source-family choice exclusions, and legacy progress migration. The original primary batches and displayed fields are unchanged. The earlier status and tables below document the primary-only integration.

Status on **2026-11-17 (Asia/Tokyo)**: **the production quiz is active locally with all 1,546 verified primary entries**. The six source batches and completed proofreading audits are present; the generated bank loads before the engine, quiz UI, and app. Actual-bank browser checks pass over HTTP and direct `file://`. No site was published or changes committed.

## Availability fix and current verification

The not-ready message was caused by a missing generated bank and a commented-out data-script tag, rather than an engine-loading race. Assembly was blocked by a missing machine-readable count resolution and a validator that treated the legitimate English gloss `unknown` as a placeholder.

- Recorded the documented 1,546-primary-entry count resolution in `source-index.json` and the inventory generator. The book's “2500” title includes supplementary vocabulary outside this quiz's primary-entry scope.
- Allowed `unknown` as an English definition while retaining placeholder rejection for word/reading fields and other placeholder meanings. Regression checks cover both cases. No verified gloss was rewritten to bypass validation.
- Generated `dist/vocab-2500-data.js` and enabled its deferred script before the engine/UI/app. Production checks now also enforce this script order and successful asset loading.
- Kept both separately numbered 一方 records (`v1165`, `v1538`). The engine's identical-written-form safeguard excludes them as competing choices without dropping either prompt.

Checks rerun after activation:

| Check | Result |
| --- | --- |
| `node scripts/build-vocab-2500.cjs --check` | Passed: the generated bank matches all six audited source batches and the 1,546-slot inventory. |
| `node scripts/check-vocab-2500.cjs --data-only` | Passed: validator regression checks, dependency loading order, all 1,546 real prompts in both directions, persisted-round validation, and correct-answer grading. |
| `node scripts/check-vocab-2500.cjs` | Passed over HTTP and `file://` with the actual bank: both directions, all round sizes, keyboard checking, results/retry, progress, reload/history, section transitions, corrupt/stale/unavailable storage, asset loading, and 320px layout. |
| `node scripts/check-vocab-2500-engine.cjs` | Passed: 15 deterministic engine checks, including 2,500 synthetic prompts per direction as a capacity test. |
| `node scripts/check-content.cjs` | Passed: 179 passages, 276 reading questions and worked answers, glossary explanations, and workbook coverage. |

Source transcription provenance remains in the six batch audits. Engine safeguards detect shared written forms and supplied overlapping senses; automated checks do not certify every possible differently worded synonym as a safe distractor.

## Files changed by Chat 10

- `scripts/build-vocab-2500.cjs`: offline source validation and atomic, deterministic bank generation; `--check` validates sources and detects stale output without writing.
- `scripts/check-vocab-2500.cjs`: validator tests; real-bank coverage checks against the engine; browser checks over HTTP and `file://`; isolated synthetic-browser mode while book data is pending.
- `dist/index.html`: quiz stylesheet, deferred data/engine/UI loading before `app.js`, and a header link outside the language subject navigation.
- `dist/app.js`: initial `#vocab-2500` routing, hash routing ahead of reading fallback, stale hint cleanup, round-preserving visibility transitions, and a remembered Practice destination when returning from flashcards.
- `dist/language-practice.js`: hide the quiz when opening practice directly, including transitions without a hashchange event.
- `dist/flashcards.js`: hide the quiz/close hints and preserve a return-to-quiz destination, while retaining existing language-practice return behavior.
- `dist/style.css`: let the expanded header wrap on small screens.
- `README.md`: current availability, behavior, commands, and validation conventions.
- This report.

Chat 8 owns `dist/vocab-2500-engine.js` and `scripts/check-vocab-2500-engine.cjs`. Chat 9 owns `dist/vocab-2500-quiz.js`, `dist/vocab-2500.css`, and its preview fixtures. Their files were consumed, not authored or edited by Chat 10. Existing unrelated modifications and study files were preserved.

## Completed source handoff

- `source-index.json` and `EXTRACTION.md` document all 1,546 sequential primary entries, their chapters, and PDF page references.
- All six batches (`01.json` through `06.json`) have completed source-review audits and cover revised ranges of 258/258/258/258/258/256 records.
- `dist/vocab-2500-data.js` is assembled from those inputs. No synthetic records are shipped in the production bank.

The builder still exits nonzero for missing or invalid inputs and preserves the prior bank on failure. Production coverage follows the actual 1,546-entry inventory.

## Validation handoff conventions

Keep the plan's required source index and record schemas. Two explicit sign-offs make the otherwise free-form review auditable by the builder:

1. Every completed batch audit must contain this exact line after all source uncertainties are resolved:

   ```html
   <!-- vocab-2500-audit: resolved -->
   ```

   This attests that the batch owner reviewed the scans and resolved its gaps. Do not add it to a pending audit. The builder does not claim to verify source accuracy from Markdown.

2. If `actualEntryCount` differs from `expectedEntryCount`, the source index must additionally contain a nonempty `countDiscrepancyResolution` string explaining the confirmed cause and resolution. Confirm revised extraction boundaries before using them. The builder checks the six batches' combined order against the actual complete index, rather than hardcoding 2,500 or padding a discrepancy.

Validation rejects missing/duplicate/unknown IDs, inventory gaps, nonsequential inventory IDs, out-of-order handoffs, incomplete records, unknown record fields, blank/placeholder values, replacement/control characters, HTML/executable strings, missing English glosses, unrecognized gloss origins, and invalid/duplicate/mismatched PDF pages or source metadata. Duplicate normalized headwords are retained and reported with IDs for human sense review. All validation completes before the production bank is touched; failed builds preserve the prior bank.

## Rebuild after source updates

1. Read the finished inventory/extraction guide and all six audits. Resolve source uncertainties and duplicate headword/sense questions before sign-off. Apply the conventions above.
2. Run `node scripts/build-vocab-2500.cjs`. Review its actual count and duplicate-headword report. This writes `dist/vocab-2500-data.js` only if every source input passes.
3. Keep the enabled data script in `dist/index.html`:

   ```html
   <script src="vocab-2500-data.js" defer></script>
   ```

   The fixed order is **data → engine → quiz UI → app**. Keep the stylesheet. No runtime JSON fetch is required; `file://` remains supported. Reload after adding the bank because the UI initializes once.
4. Run `node scripts/build-vocab-2500.cjs --check`, `node scripts/check-vocab-2500-engine.cjs`, `node scripts/check-vocab-2500.cjs --data-only`, and `node scripts/check-vocab-2500.cjs` with a local server. The real-bank check requires every actual entry to be usable as a prompt in both directions; the engine reports IDs with insufficient safe distractors rather than dropping them.
5. Repeat relevant existing browser regressions after any further routing/UI changes. Update the README availability paragraph and this report with verified source coverage and actual-bank results. Do not claim final acceptance before that work passes.

## Earlier integration verification, before source arrival

Browser tooling: existing `playwright-core` at `C:/Users/3031421/.codex/tmp/dokkai-browser/node_modules`, Microsoft Edge at `C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe`. No packages installed for this assignment. A temporary Python HTTP server served `dist` at `http://127.0.0.1:8767` for checks and was stopped afterward.

Commands were run with `NODE_PATH` set to the existing modules directory and `READING_ROOM_URL` set to that URL:

| Check | Result |
| --- | --- |
| `node scripts/check-vocab-2500.cjs --tooling-only` | Passed: valid fixture assembly, missing coverage, duplicate IDs, required fields, page validation, HTML/placeholders, count discrepancies, audit sign-off, duplicate-sense retention, plain-script loading, stale-output check, and failed-build output preservation. Synthetic records only. |
| `node scripts/check-vocab-2500-engine.cjs` | Passed: all 14 deterministic checks, including all 2,500 synthetic prompts in both directions. This is engine capacity testing, not book coverage. |
| `node scripts/check-vocab-2500.cjs --synthetic-browser` | Passed over HTTP and direct `file://`: initial route, header selection, 10/25/50/all, both directions, unique prompts, keyboard answer selection/checking, hidden answer details, correct/incorrect feedback and focus, results, missed review/retry, cumulative progress, new rounds, leave/return/reload, back/forward, quiz/reading/language/flashcard transitions, direct practice routing, practice/quiz return links, stale/corrupt sessions, unavailable storage, and 320px setup/feedback layout. Test records exist only in isolated browser memory/storage. |
| `node scripts/check-content.cjs` | Passed: 179 passages, 276 reading questions and worked answers, 2,556 glossary explanations, workbook coverage, no documented source gaps. |
| `node scripts/check-language-practice.cjs` | Passed: 162 language questions, 648 choice notes/example pairs, 15 sentence orders, all subjects/tests, persistence, source scans, flashcards, 320–1440px layouts, corrupt/blocked storage. |
| `node scripts/check-language-vocabulary.cjs` | Passed: all 162 questions, source wording/targets, hints, capture, keyboard/touch, duplicate prevention, source links, persistence, mobile, no-Segmenter fallback. |
| `node scripts/check-flashcards.cjs` | Passed: capture, study modes, editing, persistence, context return, keyboard, mobile, storage failure, glossary migration and custom meanings. |
| `node scripts/check-reading-interactions.cjs` | Passed: all 179 passages, 136 question-reference markers, capture, cursors, question navigation and mobile wrapping. |
| `node scripts/check-reading-progress.cjs` | Passed: completion/progress, persistence, rereading, practice collections, navigation and storage failures. |
| `node scripts/build-vocab-2500.cjs --check` | Expected nonzero: missing source index, all six batches, and audits 01–02; no bank written. |
| `node scripts/check-vocab-2500.cjs --data-only` | Validator tests passed, then expected nonzero for the same missing source inputs. Actual-bank prompt coverage remains unverified. |

The table above records the earlier synthetic-only handoff. Its expected missing-input failures are superseded by the actual-bank activation results at the top of this report. The broader reading, language, and flashcard checks in this historical table were not rerun as part of the data-loading fix, except `check-content.cjs` as listed above.
