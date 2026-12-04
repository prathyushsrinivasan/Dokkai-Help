# Japanese → Kana

Select **Japanese → Kana** in the 2500 Word Quiz setup. For words containing kanji, the written word is the prompt; four shuffled hiragana readings are the choices. The source's first full reading supplies the answer. Optional kana are included, and grammatical annotations such as `〈する〉` become `する`. Full source readings and meanings remain in the feedback.

The 487 words written entirely in hiragana or katakana use English meanings instead, including words with optional kana, long vowels, and suffixes such as `〈する〉`. These questions use the existing tailored English distractors, clarified answers, and example sentences. Their label reads **Japanese → English · Kana-only word** and their choices have `lang="en"`. Words mixing kanji and kana keep reading choices. Latin-letter words such as `ICカード` also keep reading choices. The round retains `direction: "ja-kana"`; only kana-only questions carry `direction: "ja-en"`. Validation checks that override against the written word and current English choices. Old kana-only reading questions invalidate a saved round without resetting cumulative progress or difficult marks.

Distractors change the reading near the answer rather than borrowing unrelated words. They use alternative on’yomi at the edges of kanji runs, dakuten and handakuten, long-vowel confusions, small `ゃ／ゅ／ょ` and `っ／つ`, and similar consonants when a short stem needs more choices. The on’yomi pairs follow the Agency for Cultural Affairs’ [常用漢字表音訓索引](https://www.bunka.go.jp/kokugo_nihongo/sisaku/joho/joho/kijun/naikaku/kanji/joyokanjisakuin/index.html).

Kana printed between or after kanji stay fixed, including dictionary-form verb endings and annotated grammatical suffixes. Punctuation and context notes retain their shape. Every prompt must have three distinct distractors; insufficient coverage raises the engine's existing error instead of silently dropping words.

All listed source readings, readings of the same written word elsewhere in the bank, and the additional dictionary readings in `reading-variants.json` are excluded from wrong choices. The dictionary guard includes alternate senses and uncommon readings conservatively because the prompt does not show an English sense. It supplements the source bank without replacing its words, meanings, readings, IDs, or source references. It cannot guarantee coverage of every reading absent from these sources.

`reading-variants.json` is derived from local **JMdict / jmdict-eng 3.6.2**, dated **2026-10-19**, already used by the app's kanji bank. It records its source and [CC BY-SA 4.0 license](https://creativecommons.org/licenses/by-sa/4.0/); the application footer credits JMdict / EDRDG. Dictionary readings restricted to another kanji spelling are excluded. No dictionary download or network request happens during a quiz.

To regenerate the guard from a local dictionary and rebuild the browser bank:

```sh
node scripts/build-vocab-2500-readings.cjs --dictionary /path/to/jmdict-eng.json
node scripts/build-vocab-2500.cjs
node scripts/build-vocab-2500.cjs --check
node scripts/check-vocab-2500-kana.cjs
node scripts/check-vocab-2500-kana.cjs --browser
```

Normal bank builds only need the checked-in reading guard. The original displayed-field dataset signature stays unchanged, preserving progress and existing English-direction rounds. Restored kana choices are regenerated and validated against the current reading guards. Generated wrong choices have `entryId: null`; only the correct choice identifies the source entry. Grading, difficult-word carry-over, retry, and round persistence use the existing question and answer model.
