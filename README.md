# N2 読解 Reading Room

A static JLPT N2 reading app with five tests and five practice collections. All 179 entries have questions, interactive answer checking, and worked explanations with supporting Japanese text and notes on all four options. Hover over or tap underlined vocabulary to see kana readings and English meanings. The 2026-07 and 2026-07 Real tests include all 26 supplied passages and downloadable original Word documents. Older passages link to source scans, including recovered question continuation pages.

There are 276 questions. Worked solutions are study notes based on the supplied passages, rather than a publisher's answer key.

The Shin Kanzen Master workbook is complete: all 33 worked examples, 70 practice exercises, and 11 mock-exam passages are included. They appear in the matching short, medium, long, comparison, or information-search collection, in source order. Short Practice includes a subgroup for identifying omitted subjects and objects and one for the workbook mock exam. The PDF repeats exercise 61 on pages 149–150 and 151–152; it appears once in the reader. [Workbook coverage](docs/workbook-coverage.json) records every exercise's category, passage ID, and PDF pages.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 8000 --directory dist
```

Open [http://localhost:8000](http://localhost:8000). You can also open `dist/index.html` directly in a browser. The app has no build step or external runtime dependencies.

## Personal flashcards

Alt + left-click a Japanese word in a passage to save it (Option + click on Mac). Saved words are highlighted; repeated clicks do not create duplicate cards. With a vocabulary word focused, Alt + Enter also saves it. Open **Flashcards** in the header to study Japanese → English, English → Japanese, or Japanese ↔ simple Japanese. Reveal answers, reverse the Japanese sides, shuffle, and move between cards with the arrow buttons. Space reveals an answer and the arrow keys navigate when focus is outside a control.

Readings and English meanings come from the existing passage vocabulary. All 2,556 words with built-in English meanings also have premade simple Japanese explanations, ready for study in either direction. Previously saved words with blank Japanese meanings receive these explanations automatically; custom explanations are preserved. Open a saved word to edit its reading or meanings, add explanations for unannotated words, remove it, or revisit its original passage. Each mode includes only cards with the required meaning. Unannotated Japanese text uses the browser's `Intl.Segmenter` word boundaries where supported; older browsers can still capture all underlined vocabulary.

Cards use local browser storage and persist across reloads in the same browser and origin. They do not sync across devices, browsers, ports, or between a local file and a hosted copy. The app reports storage failures and keeps unsaved changes in the current tab.

Run `node scripts/check-content.cjs` to check question coverage, answer structure, source quotations, source tables, question references, and local assets. With `playwright-core` and Microsoft Edge available, `node scripts/check-reading-interactions.cjs` checks cursor states, passage markers, vocabulary capture, and mobile wrapping; `node scripts/check-reading-progress.cjs` checks completion and saved progress; `node scripts/check-flashcards.cjs` checks flashcard practice.

Holding Alt (Option on Mac) changes the cursor over capturable Japanese words. Questions about specific wording have amber highlights in the passage and matching **Find in passage** buttons. Repeated matches are numbered in reading order; existing source numbers identify the intended occurrence. Question highlights remain visible with vocabulary hints turned off.

Passages turn gray in the passage list after every question has been checked with a correct answer. Correct answers accumulate across visits and reloads in the same browser. Completed passages remain available to reread and practice; revisiting them does not clear their completion.

## Put this on GitHub

With [GitHub CLI](https://cli.github.com/) installed, run the following from the extracted `n2-dokkai-reading-room` folder:

```sh
gh auth login
git init -b main
git add README.md dist
git commit -m "Add N2 Reading Room"
gh repo create n2-dokkai-reading-room --private --source=. --remote=origin --push
```

Use a private repository for this copy because it contains transcribed and scanned textbook and mock-exam material. Keep the font license files in `dist/fonts/`. The app credits the JMdict dictionary data and its license in the footer.

## Files

- `dist/index.html`, `dist/style.css`, and `dist/app.js` contain the reader.
- `dist/flashcards.js` contains word capture, the local word bank, and flashcard practice.
- `dist/japanese-meanings.js` contains premade Japanese explanations for all annotated passage vocabulary.
- `dist/question-references.js` maps question wording to passage highlights and matching navigation buttons.
- `dist/passages.js`, `dist/practice.js`, `dist/medium-practice.js`, and `dist/remaining-practice.js` contain the passage collections. `dist/workbook-additions.js` completes the workbook with the remaining 59 passages, 61 questions, and source scan references.
- `dist/july-tests.js` contains the two July 2026 tests; `dist/sources/` contains their original Word documents.
- `dist/questions.js` contains the complete question bank, worked answers, explanations, evidence, and additional source scan references.
- `dist/scans/` and `dist/fonts/` contain the source scans and local fonts.
