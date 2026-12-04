# English choices for the 2500 Word Quiz

All **2,530 entries**, including the 984 supplementary words and expressions, have three individually assigned English distractors: **7,590 wrong choices**. Japanese → English rounds use the entry's own set rather than unrelated words sampled from the bank. The correct answer and the three distractors are shuffled together.

The editorial approach follows five relationships: a component kanji's meaning; a familiar compound sharing that kanji; a related concept; a literal reading of a figurative expression; or an abstract interpretation of a concrete word. Kana-only words use related meanings, nearby expressions, or familiar loanword confusions. These are alternatives where appropriate, rather than five extra options per question.

For example, 一家 competes with “a family business,” “a household budget,” and “the head of a household.” They recall 家業, 家計, and 家主 while testing the whole word. 主食 competes with a side dish, a main ingredient, and a set meal. Its clarified answer is “staple food.”

## Literal and figurative senses

An established second meaning must not become an unexplained wrong answer. **235 original Japanese study sentences** constrain the intended sense for ambiguous words, homophones, idioms, and transitive/intransitive expressions. They appear below the Japanese headword with “Choose the meaning in this sentence.” They are editorial examples, not quotations from the book.

For 顔が広い, the example mentions acquaintances everywhere, so “have a broad face” is a literal trap. For ごまをする, the sentence describes flattering a department head, so “grind sesame seeds” is inappropriate in that context. ウエスト appears in a body-measurement sentence to distinguish “waist” from “west.” Context is shown only in Japanese → English practice.

The existing local JMdict snapshot was used as a review aid to detect candidate distractors that were themselves dictionary senses. Exact alias checks do not establish that every differently phrased synonym is safe; semantic and context review still matter when editing these sets.

## Maintained source files

| File | Format and purpose |
| --- | --- |
| `english-distractors.tsv` | `id\|word\|distractor1\|distractor2\|distractor3`; exactly one row for every bank entry. |
| `english-contexts.tsv` | `id\|word\|Japanese context`; optional study examples for ambiguous meanings. |
| `english-answers.tsv` | `id\|word\|clarified quiz gloss`; 28 clarifications, including 文書 “document,” 改行 “line break,” and ねじる “twist.” |

The builder matches stable IDs and exact headwords, rejects missing/duplicate/unknown entries, duplicate choices, repeated answer senses, malformed rows, and invalid text, and attaches `englishDistractors`, optional `englishContext`, and optional `englishAnswer`. It preserves the original word, reading, meanings, meaning origin, source number, chapter, PDF pages, source relationships, and kana-reading alternatives. Clarified quiz glosses appear in answer feedback and English prompts; the original transcribed gloss remains available in the maintained source bank.

`scripts/vocab-2500-english.cjs` handles editorial assembly. `scripts/build-vocab-2500.cjs` writes the resulting `dist/vocab-2500-data.js` atomically after validation. No dictionary, runtime fetch, or extra script tag is required in the browser.

## Rounds and saved work

English traps have IDs scoped to their prompt, such as `v1459:en:0`. They are never added as vocabulary entries or Japanese distractors. English → Japanese continues to use the real bank; Japanese → Kana retains its reading safeguards.

Round validation checks scoped IDs, exact current choice text, and the correct answer. Changed or forged editorial options invalidate an affected saved round. A safe older bank-sampled round can still restore. The existing book fingerprint remains unchanged, preserving correct-entry progress and 難 marks. New rounds, retries, and carried difficult words all use the tailored English choices.

## Checks

```sh
node scripts/build-vocab-2500.cjs
node scripts/build-vocab-2500.cjs --check
node scripts/check-vocab-2500-english.cjs
node scripts/check-vocab-2500-english.cjs --browser
node scripts/check-vocab-2500-engine.cjs
node scripts/check-vocab-2500.cjs
node scripts/check-vocab-2500-difficult.cjs
node scripts/check-vocab-2500-kana.cjs --browser
node scripts/check-vocab-2500-supplementary.cjs --browser
```

The English check covers all 2,530 sets with three deterministic shuffles, grading, reverse choices, carried words, unchanged source fields/progress identity, accepted kana alternatives, safe legacy rounds, stale/forged choices, malformed editorial input, and frozen input preservation. Browser checks cover HTTP and `file://`, exact displayed choices, context descriptions, clarified answer feedback, keyboard checking, reload restoration, and 320px wrapping. Browser setup follows the README's existing `NODE_PATH`, `BROWSER_PATH`, and `READING_ROOM_URL` conventions.
