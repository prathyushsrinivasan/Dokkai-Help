# N2 Study Room

A static JLPT N2 study app with top-level 漢字, 語彙, 文法, and 読解 navigation. The three ベスト模試 tests each include all 54 language-knowledge questions: 10 kanji, 22 vocabulary, and 22 grammar questions, including the complete grammar-in-context passages. The full-width practice panel has test and question-type selectors, numbered question navigation, answer checking, explanations, and saved progress. Original question scans and the printed answer keys are available below each question; answers follow the printed keys rather than handwritten marks. Explanations are original study notes.

All 162 language questions across Tests 1–3 include a pattern to remember and notes on each of the four choices: why it fits or does not fit, how the expression or a corrected form is used, and a short Japanese example with an English translation. Sentence-order questions show the complete sentence and each phrase's slot, including ★. Context-dependent alternatives are distinguished from grammatical errors. These notes appear under **Show answer & explanation** and open after checking an answer; `dist/test-1-study-notes.js`, `dist/test-2-study-notes.js`, and `dist/test-3-study-notes.js` store the 648 choice notes and example pairs.

The reading library includes five tests and five practice collections in a full-width, collapsible passage browser. All 179 reading entries have questions, interactive answer checking, and worked explanations with supporting Japanese text and notes on all four options. Hover over or tap underlined reading vocabulary to see kana readings and English meanings. The 2026-07 and 2026-07 Real tests include all 26 supplied passages and downloadable original Word documents. Older passages link to source scans, including recovered question continuation pages.

There are 438 questions: 162 language questions and 276 reading questions. Reading solutions are study notes based on the supplied passages, rather than a publisher's answer key. The two July documents supply reading material only; the three new language sections are available for Tests 1–3.

The Shin Kanzen Master workbook is complete: all 33 worked examples, 70 practice exercises, and 11 mock-exam passages are included. They appear in the matching short, medium, long, comparison, or information-search collection, in source order. Short Practice includes a subgroup for identifying omitted subjects and objects and one for the workbook mock exam. The PDF repeats exercise 61 on pages 149–150 and 151–152; it appears once in the reader. [Workbook coverage](docs/workbook-coverage.json) records every exercise's category, passage ID, and PDF pages.

## Run locally

From the repository root, run:

```sh
python3 -m http.server 8000 --directory dist
```

Open [http://localhost:8000](http://localhost:8000). You can also open `dist/index.html` directly in a browser. The app has no build step or external runtime dependencies.

For a **single file to copy to your phone**, use [dist/offline/index.html](dist/offline/index.html), or **Download offline app** in the website footer. Open the saved HTML in a browser that supports local HTML and JavaScript. It embeds all styles, five fonts, scripts, and study data, so quizzes and reading practice work without the surrounding folder or a connection. Original source scans and Word downloads link to the repository and require internet. Browser progress stays local to that copy; it does not transfer from the hosted app. The regular `dist/index.html` needs its companion files.

After changing HTML, CSS, JavaScript, fonts, or study data, refresh the checked-in portable copy:

```sh
node scripts/build-offline.cjs
node scripts/build-offline.cjs --check
node scripts/check-offline.cjs
node scripts/check-offline.cjs --browser
```

The browser check copies only the exported HTML to a temporary folder, disables networking, and checks quiz controls, saved answers, fonts, navigation, and layouts from 320px to 1440px, including phone landscape. It uses the browser-check setup below. The normal app still needs no build step.

Open a language section directly with a URL such as `#test-2-vocabulary` or `#test-3-grammar-q50`. Each exercise retains its original question number. Correct-answer progress and selected answers persist across reloads using browser-local storage; storage failures leave practice available in the current tab. Returning from flashcards restores the selected practice section.

## Keyboard quiz controls

In every multiple-choice quiz, press **1**, **2**, **3**, or **4** to select the corresponding option, then **Enter** to check it. The shortcuts work in reading questions, mock-test kanji/vocabulary/grammar practice, Kanji Quiz, 2500 Word Quiz, and passage vocabulary quizzes. Reading questions use the focused question, or the question nearest the visible reading area when none has focus. In the Kanji Quiz, 2500 Word Quiz, and passage vocabulary quizzes, press **Enter** again after checking to continue. Text fields, dropdowns, Japanese IME composition, and vocabulary-hint controls keep their normal keyboard behavior.

Run `node scripts/check-quiz-keyboard.cjs` with the browser-check setup below to verify shortcuts, question targeting, saved selections, text entry, and IME behavior over HTTP and direct file access.

## Passage vocabulary quizzes

Each passage has a **Vocabulary quiz** button in its toolbar. The quiz stays hidden until clicked and includes every distinct highlighted word in that passage, including tables and notes. Choose **Kanji → kana · Kana → English** for reading practice or **Japanese → English** for meanings. Every question has four options. Kana distractors use close sound variations and preserve printed kana endings; English distractors come from the passage glossary, favoring the same grammatical type and related topics while excluding overlapping meanings. Check an answer to reveal its reading and meaning, then continue to the score or retry missed words. Closing and reopening keeps the current quiz; changing passages starts with the quiz hidden. Vocabulary scores do not change passage-completion progress.

Each quiz word has a **star** and **trash** icon. Star a word to add it once to the separate **All passage vocab quiz** section in the header (`#all-passage-vocab-quiz`). That section supports both quiz modes, scoring, missed-word retry, and a saved-word list with the same controls. Unstarring removes a word from the saved collection while keeping it in its passage quizzes. Trash permanently excludes that word and reading from every passage vocab quiz, removes it from the saved collection and current rounds, and updates the word counts. The passage text and vocabulary hints remain available.

Stars and removals persist across reloads in the same browser and origin using `n2-reading-room.passage-vocab.v1`; they do not sync across devices or between hosted and local copies. Storage failures display a notice and keep changes available in the current tab.

Run `node scripts/check-passage-vocab.cjs` to validate both modes across every passage, or add `--browser` with the browser-check setup below to check the interface and mobile layouts. Run `node scripts/check-passage-vocab-library.cjs` for saved-word quizzes, permanent removals, reloads, navigation, and storage failures over HTTP and direct file access. `dist/passage-vocab-engine.js`, `dist/passage-vocab-quiz.js`, and `dist/passage-vocab-quiz.css` contain this feature.

## Personal flashcards

Underlined vocabulary in kanji, vocabulary, and grammar questions—including choices, grammar context passages, and study notes—shows kana readings and English meanings on hover or tap, just like reading passages. Tap an underlined word and choose **Add to flashcards**, or Alt + left-click a Japanese word to save it (Option + click on Mac). Saved words are highlighted; repeated clicks do not create duplicate cards. With a vocabulary word focused, Enter opens its hint and save button; Alt + Enter saves it directly. Capturing words in answer choices does not select an answer. Cards retain their sentence and link back to the exact source question or passage. Open **Flashcards** in the header to study Japanese → English, English → Japanese, or Japanese ↔ simple Japanese. Reveal answers, reverse the Japanese sides, shuffle, and move between cards with the arrow buttons. Space reveals an answer and the arrow keys navigate when focus is outside a control.

Readings and English meanings come from the shared passage glossary and additional language-question vocabulary in `dist/language-vocabulary.js`. All 2,556 words from the passage glossary also have premade simple Japanese explanations, ready for study in either direction. Previously saved words with blank Japanese meanings receive these explanations automatically; custom explanations are preserved. Open a saved word to edit its reading or meanings, add explanations for unannotated words, remove it, or revisit its original source. Each mode includes only cards with the required meaning. Unannotated Japanese text uses the browser's `Intl.Segmenter` word boundaries where supported; older browsers can still capture all underlined vocabulary.

Cards use local browser storage and persist across reloads in the same browser and origin. They do not sync across devices, browsers, ports, or between a local file and a hosted copy. The app reports storage failures and keeps unsaved changes in the current tab.

## Sou Matome Kanji Quiz

Open **Kanji Quiz** in the header or **漢字** in the study-area navigation to practice `#kanji-quiz`. It includes 1,221 selected vocabulary entries from the supplied *Nihongo SouMatome N2 Kanji.pdf*, spanning all eight weeks and all 48 regular study days. Choose a week/day, reading or kanji-writing practice, **multiple choice or typed answers**, and 10/25/50/all-word rounds. Readings accept hiragana or katakana, normalize full-width forms, and ignore spaces while preserving small kana and long vowels. Typed kanji answers include okurigana and support Japanese IME input.

Answers, dictionary meanings, and original source scan links appear after checking. The quiz includes scores, skipped-answer reveal, results, missed-word retry, and separate cumulative reading/writing progress. The current round, input draft, and checked answers survive navigation and reloads in the same browser. Storage failures leave practice usable in the current tab. Existing kanji mock tests remain available through **Practice mock-test kanji**.

This is a selected source-word quiz, not every workbook exercise or all of its approximately 2,200 words. [Content provenance and extraction](docs/kanji/README.md) explains the bank, exclusions, dictionary attribution, page mapping, and rebuild commands. Run `node scripts/build-kanji.cjs --check` and `node scripts/check-kanji.cjs` to validate source data and quiz behavior.

## 2500 Word Quiz

The header's **2500 Word Quiz** link opens `#vocab-2500`, separate from personal flashcards and mock-test vocabulary. It loads **2,530 entries: 1,546 numbered entries plus 984 supplementary words and expressions**. The additions cover supplementary index vocabulary, all 31 affix panels, and the verb-expression appendix. Repeated references reuse existing words. “2500” is the book title; the displayed count is the actual bank size, including the appendix's individual expressions.

The original six batches and their IDs remain unchanged. Supplementary words, kana readings, original English glosses, and source references are maintained in `docs/vocab-2500/supplementary.tsv`, with source provenance and review details in [SUPPLEMENTARY.md](docs/vocab-2500/SUPPLEMENTARY.md). Source-related synonyms are excluded as competing choices even when their English glosses differ. The expansion preserves saved correct-entry progress from the original bank and restores an old active round if it remains valid under the expanded choice safeguards.

Click **NEW** to open the quiz setup, choose **Quiz direction** and **Questions per round**, then click **Start quiz**. **Cancel** or Escape closes setup and keeps the current round. The interface supports Japanese → English, English → Japanese, and Japanese → Kana, 100-entry rounds by default (with 10/25/50/all also available), shuffled questions and choices, checking with readings and source pages, scores, missed-word review/retry, and cumulative local progress. It preserves a round when leaving or reloading and keeps practice usable if saving fails. Quiz storage uses `n2-reading-room.vocab2500.session.v1` and `n2-reading-room.vocab2500.progress.v1`.

Japanese → Kana uses close reading distractors: alternative on’yomi, voicing/handakuten, long vowels, small kana, and similar consonants. Written kana endings and grammatical suffixes stay fixed across choices. Known source and dictionary alternatives are excluded from wrong answers. [Kana quiz details](docs/vocab-2500/KANA.md) describe the reading guards and rebuild process.

Words written entirely in hiragana or katakana (including optional kana and grammatical annotations) use **English meanings** in Japanese → Kana rounds. These questions show **Japanese → English · Kana-only word**, with English language tags and the same tailored choices and example sentences as meaning practice. The round keeps the selected Japanese → Kana setting; scoring, difficult-word carry-over, reloads, and retries include both question types. Older saved rounds containing kana-only reading choices are reset; cumulative progress and difficult marks are preserved.

Japanese → English has **three tailored distractors for every entry: 7,590 choices across all 2,530 words**. They use component-kanji meanings, familiar compounds sharing a kanji, related concepts, and literal/figurative contrasts. Original Japanese examples clarify the intended sense for 235 ambiguous words and expressions. Twenty-eight quiz glosses are clarified separately from the unchanged source transcripts. New rounds use these choices; saved progress and 難 marks remain compatible. [English choice details](docs/vocab-2500/ENGLISH-CHOICES.md) describe the source files, examples, and validation.

Use **難** on a question or in the missed-word review to carry that word into every new round until you unmark it. Difficult words are extra: three marked words make a normal 100-word round contain 103 distinct questions, capped at the full bank. All questions are shuffled together, so difficult words can appear anywhere. Correct answers keep the mark. Expand **難 words** to see and unmark saved words at any time. Changing a mark preserves the current round; the change applies when starting another round. **Retry missed** includes all missed words from the completed round, including rounds larger than 100. Marks persist in the same browser and origin using `n2-reading-room.vocab2500.difficult.v1`; storage failures leave marks usable in the current tab.

From the repository root:

```sh
node scripts/build-vocab-2500.cjs          # validate all source inputs and generate the bank
node scripts/build-vocab-2500.cjs --check  # check inputs and detect a stale generated bank
node scripts/check-vocab-2500-engine.cjs   # deterministic engine checks with synthetic data
node scripts/check-vocab-2500-english.cjs  # all tailored sets, source/progress preservation and validation
node scripts/check-vocab-2500-english.cjs --browser # English contexts, choices, feedback and reload over HTTP/file
node scripts/check-vocab-2500-kana.cjs     # kana distractors and all 2,530 prompts
node scripts/check-vocab-2500-kana.cjs --browser # kana setup, keyboard, reload and retry over HTTP/file
node scripts/check-vocab-2500-supplementary.cjs # source inventory, stable IDs and original-bank preservation
node scripts/check-vocab-2500-supplementary.cjs --browser # original-bank progress/round migration over HTTP and file://
node scripts/check-vocab-2500.cjs --tooling-only
node scripts/check-vocab-2500.cjs --synthetic-browser
node scripts/check-vocab-2500.cjs --data-only
node scripts/check-vocab-2500.cjs          # production data plus HTTP/file browser checks
node scripts/check-vocab-2500-difficult.cjs # difficult-word carry-over and saved marks over HTTP/file
```

Browser commands use the same `READING_ROOM_URL`, `BROWSER_PATH`, and `NODE_PATH` settings as the existing checks. `--synthetic-browser` injects fabricated records into isolated browser contexts only; it does not create a production bank. The default and `--data-only` checks validate the production bank and its loading order. `dist/index.html` loads data → engine → quiz UI → app with deferred scripts, as described in [the integration handoff](docs/vocab-2500/INTEGRATION.md). There is no runtime JSON fetch or application build step; regenerate the data script after changing source batches.

Each completed batch audit must contain `<!-- vocab-2500-audit: resolved -->` on its own line after scan proofreading and resolution of every uncertainty. If the inventory count differs from its expected count, the index must include a nonempty `countDiscrepancyResolution`. These are validation handoff conventions; neither marker proves source accuracy by itself. Duplicate headwords remain separate entries and are reported for human review.

Run `node scripts/check-content.cjs` to check question coverage, answer structure, source quotations, source tables, question references, and local assets. With `playwright-core` and Microsoft Edge available, `node scripts/check-reading-interactions.cjs` checks cursor states, passage markers, vocabulary capture, and mobile wrapping; `node scripts/check-reading-progress.cjs` checks completion and saved progress; `node scripts/check-flashcards.cjs` checks flashcard practice.

`node scripts/check-language-practice.cjs` checks all 162 language questions, all 648 detailed choice notes and translated examples, the 15 assembled sentences against their source prompts and ★ answers, source assets, answer checking, progress persistence, subject/test navigation, grammar passages, flashcard return navigation, and layouts from 320px to 1440px. It also checks behavior with corrupt or unavailable browser storage. Browser checks accept `READING_ROOM_URL`, `BROWSER_PATH`, and `NODE_PATH` for an existing local setup.

`node scripts/check-language-vocabulary.cjs` checks hints and preserved source wording across all 162 language questions, word capture from choices, keyboard and touch controls, exact-question source links, saved-state persistence, and fallback hints without `Intl.Segmenter`.

Holding Alt (Option on Mac) changes the cursor over capturable Japanese words. Questions about specific wording have amber highlights in the passage and matching **Find in passage** buttons. Repeated matches are numbered in reading order; existing source numbers identify the intended occurrence. Question highlights remain visible with vocabulary hints turned off.

All 179 reading passages highlight supporting evidence in green when an answer is revealed or checked, covering all 276 questions across the five tests and every practice collection. **View supporting text in passage** jumps to the evidence. Closing an answer hides its highlights; shared evidence stays highlighted while another answer using it is open. Highlights remain available with vocabulary hints off and preserve word capture for flashcards. Run `node scripts/check-answer-evidence.cjs` with the browser-check setup above to verify coverage and behavior.

All 179 reading passages offer **Watch reading simulation** in the passage toolbar, covering all 276 questions across every test and practice collection. One click starts a complete automatic first-read demonstration. The simulated reader skims prompts, reads sentences and clauses, visits unfamiliar wording or a printed note, jumps backward to relevant paragraphs, evaluates each option, chooses an answer, and returns to its supporting evidence. The page scrolls automatically and highlights the exact text currently being read. A sidebar shows the current thought, reading decision, and simulated elapsed time. On smaller screens, the reasoning stays at the top while the reading moves beneath it.

Routes follow the passage type: short texts receive a complete first pass; medium and long texts are read in sections; comparison tasks keep the two voices separate; information-search tasks map headings and table labels before checking relevant entries and conditions; grammar-in-context tasks return to the blank and its surrounding sentences. Tables are read cell by cell, including facts supplied with a question, and scroll horizontally to keep the current cell in view. `dist/reading-tour-planner.js` derives routes from source structure, question wording, vocabulary hints, and the existing worked solutions. The four original Test 2 demonstrations remain as hand-authored routes in `dist/reading-tour-data.js`.

Playback provides pause/play, replay, a timeline, and 0.5×–8× speed. The clock follows the scripted reading timeline, including at faster speeds; it is an illustrative simulation, not a measurement of the viewer or an exam time limit. Playback pauses when the tab is hidden or another study area opens. It never asks the viewer to answer or advance steps, and simulated choices do not record correct-answer progress. Closing restores the original selections, feedback, and open explanations. `node scripts/check-reading-tours.cjs` validates all routes and completion through every question, checks state restoration and unchanged progress for every passage, and runs detailed timed playback across each reading format. Reloading or changing passages ends the simulation.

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
- `dist/language-tests.js` contains the three complete language question sets, grammar passages, and printed-key answers. `dist/language-practice.js` contains the full-width study panel and its local progress storage; `dist/scans/language/` contains the 36 source question pages and three printed keys.
- `dist/flashcards.js` contains word capture, the local word bank, and flashcard practice.
- `dist/japanese-meanings.js` contains premade Japanese explanations for all annotated passage vocabulary.
- `dist/question-references.js` maps question wording to passage highlights and matching navigation buttons.
- `dist/passages.js`, `dist/practice.js`, `dist/medium-practice.js`, and `dist/remaining-practice.js` contain the passage collections. `dist/workbook-additions.js` completes the workbook with the remaining 59 passages, 61 questions, and source scan references.
- `dist/july-tests.js` contains the two July 2026 tests; `dist/sources/` contains their original Word documents.
- `dist/questions.js` contains the complete question bank, worked answers, explanations, evidence, and additional source scan references.
- `dist/scans/` and `dist/fonts/` contain the source scans and local fonts.
