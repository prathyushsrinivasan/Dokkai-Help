"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require("playwright-core");
const keys = {kanji: "n2-reading-room.soumatome-kanji.v1", vocab: "n2-reading-room.vocab2500.session.v1"};

(async () => {
  const browser = await chromium.launch({executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true});
  try {
    const urls = [process.env.READING_ROOM_URL || "http://127.0.0.1:8000/", pathToFileURL(path.join(__dirname, "../dist/index.html")).href];
    for (const base of urls) {
      const context = await browser.newContext({viewport: {width: 1280, height: 900}, reducedMotion: "reduce"});
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      const saved = key => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
      await page.goto(base);
      const reading = page.locator(".exam-questions .question-card").first();
      for (const number of [1, 2, 3, 4]) {
        await page.keyboard.press(String(number));
        assert.equal(await reading.locator("input:checked").inputValue(), String(number));
        assert.equal(await reading.locator(".answer-feedback").textContent(), "", "Numbers select without submitting");
      }
      for (const guard of [{ctrlKey: true}, {altKey: true}, {metaKey: true}, {shiftKey: true}, {isComposing: true}, {repeat: true}]) {
        await reading.locator("input").last().dispatchEvent("keydown", {key: "1", ...guard});
        assert.equal(await reading.locator("input:checked").inputValue(), "4", "Modifiers, composition, and held keys are ignored");
      }
      const answer = await page.evaluate(() => STUDY_QUESTIONS[current.id][0].answer);
      await page.keyboard.press(String(answer));
      await page.keyboard.press("Enter");
      assert.equal(await reading.locator(".answer-feedback").getAttribute("data-result"), "correct");
      const progressBeforeSimulation = await page.evaluate(() => localStorage.getItem("n2-reading-room.progress.v1"));
      await page.locator(".reading-tour-start").click();
      await page.keyboard.press("1");
      await page.keyboard.press("Enter");
      assert.equal(await page.locator(".exam-questions input:checked").count(), 0, "Simulated reading does not accept quiz shortcuts");
      assert.equal(await page.evaluate(() => localStorage.getItem("n2-reading-room.progress.v1")), progressBeforeSimulation);
      await page.getByRole("button", {name: "Close simulation", exact: true}).first().click();
      const coverage = await page.evaluate(() => {
        let reading = 0, language = 0;
        function exercise(form) {
          const first = form.querySelector("input[type=radio]");
          first.dispatchEvent(new KeyboardEvent("keydown", {key: "4", bubbles: true, cancelable: true}));
          if (!form.querySelectorAll("input[type=radio]")[3].checked) throw new Error("Number did not select option four");
          form.querySelector("input:checked").dispatchEvent(new KeyboardEvent("keydown", {key: "Enter", bubbles: true, cancelable: true}));
          if (!form.querySelector(".answer-feedback").dataset.result) throw new Error("Enter did not check answer");
        }
        for (const {items} of Object.values(readingCollections)) for (const passage of items) {
          select(passage, false);
          for (const form of document.querySelectorAll(".exam-questions .question-card")) { exercise(form); reading++; }
        }
        for (const test of Object.values(LANGUAGE_TESTS)) for (const question of test.questions) {
          history.replaceState(null, "", "#test-" + test.test + "-" + question.subject + "-q" + question.number);
          LanguagePractice.route();
          exercise(document.querySelector(".language-question"));
          language++;
        }
        select(PASSAGES.find(passage => STUDY_QUESTIONS[passage.id].length > 1), false);
        return {reading, language};
      });
      assert.deepEqual(coverage, {reading: 276, language: 162});
      const cards = page.locator(".exam-questions .question-card");
      await cards.nth(1).locator("input").first().focus();
      await page.keyboard.press("2");
      assert.equal(await cards.nth(1).locator("input:checked").inputValue(), "2", "Focused reading question receives digits");
      assert.equal(await cards.first().locator("input:checked").count(), 0, "Other questions stay unchanged");
      await page.evaluate(() => {
        document.activeElement.blur();
        document.querySelectorAll(".exam-questions fieldset")[1].scrollIntoView({block: "start"});
      });
      await page.keyboard.press("3");
      assert.equal(await cards.nth(1).locator("input:checked").inputValue(), "3", "Visible reading question receives digits without focus");
      await page.locator(".passage-vocab-launch").click();
      const passageQuiz = page.locator(".passage-vocab");
      await page.keyboard.press("2");
      assert.equal(await passageQuiz.locator("input:checked").inputValue(), "1", "Passage quiz takes priority over reading questions");
      const unchanged = await cards.nth(1).locator("input:checked").inputValue();
      await page.keyboard.press("Enter");
      assert.equal(await passageQuiz.locator("input:disabled").count(), 4);
      await page.keyboard.press("4");
      assert.equal(await cards.nth(1).locator("input:checked").inputValue(), unchanged, "Locked quizzes do not leak digits into reading questions");
      await page.keyboard.press("Enter");
      assert.match(await passageQuiz.locator(".passage-vocab-progress").textContent(), /Word 2 of/);
      assert.equal(await passageQuiz.locator("input:checked").count(), 0, "Enter advances once");
      await passageQuiz.locator("select").focus();
      await passageQuiz.locator("select").dispatchEvent("keydown", {key: "1"});
      assert.equal(await passageQuiz.locator("input:checked").count(), 0, "Dropdown keystrokes do not select answers");

      await page.goto(base + "#kanji-quiz");
      await page.getByRole("button", {name: "Start quiz", exact: true}).click();
      for (const number of [1, 2, 3, 4]) {
        await page.keyboard.press(String(number));
        assert.equal(await page.locator(".kanji-choices input").nth(number - 1).isChecked(), true);
        assert.equal((await saved(keys.kanji)).round.answers[0], null);
      }
      const draft = (await saved(keys.kanji)).round.draft;
      await page.reload();
      assert.equal(await page.locator(".kanji-choices input:checked").inputValue(), draft, "Keyboard selection persists");
      await page.keyboard.press("Enter");
      assert.ok(await page.locator(".kanji-feedback").isVisible());
      await page.keyboard.press("Enter");
      assert.equal((await saved(keys.kanji)).round.position, 1);
      await page.locator(".kanji-settings summary").click();
      await page.locator("#kanji-format").selectOption("input");
      await page.getByRole("button", {name: "Start a new round", exact: true}).click();
      await page.locator("#kanji-answer").focus();
      await page.keyboard.type("1234");
      assert.equal(await page.locator("#kanji-answer").inputValue(), "1234", "Typed answers retain digits");
      await page.locator("#kanji-answer").dispatchEvent("keydown", {key: "Enter", isComposing: true});
      assert.equal((await saved(keys.kanji)).round.answers[0], null, "IME confirmation does not submit");
      const correctReading = await page.evaluate(key => {
        const state = JSON.parse(localStorage.getItem(key));
        return N2_KANJI.entries.find(entry => entry.id === state.round.questions[0].id).readings[0];
      }, keys.kanji);
      await page.locator("#kanji-answer").fill(correctReading);
      await page.keyboard.press("Enter");
      assert.equal(await page.locator(".kanji-feedback").getAttribute("data-result"), "correct", "Typed-answer Enter still works");

      await page.goto(base + "#vocab-2500");
      await page.getByRole("button", {name: "NEW", exact: true}).click();
      await page.getByRole("button", {name: "Start quiz", exact: true}).click();
      assert.deepEqual(await page.locator(".vocab-2500-option-number").allTextContents(), ["1", "2", "3", "4"]);
      for (const number of [1, 2, 3, 4]) {
        await page.keyboard.press(String(number));
        assert.equal((await saved(keys.vocab)).selected, number - 1);
      }
      await page.keyboard.press("Enter");
      assert.ok(await page.locator(".vocab-2500-feedback").isVisible());
      await page.keyboard.press("Enter");
      assert.equal((await saved(keys.vocab)).position, 1);
      await page.keyboard.press("1");
      assert.equal((await saved(keys.vocab)).selected, 0);
      await page.reload();
      assert.equal((await saved(keys.vocab)).selected, 0);
      assert.equal(await page.locator(".vocab-2500-radio").first().isChecked(), true);
      await page.keyboard.press("Enter");
      assert.ok(await page.locator(".vocab-2500-feedback").isVisible());
      await page.locator("#flashcards-link").click();
      await page.locator(".deck-search").fill("");
      await page.keyboard.type("1234");
      assert.equal(await page.locator(".deck-search").inputValue(), "1234", "Search keeps ordinary typing");
      assert.deepEqual(errors, []);
      await context.close();
      console.log("Passed " + (base.startsWith("file:") ? "file://" : "HTTP") + ": all 438 reading/language questions, both word quizzes, passage vocabulary, 1–4 selection, Enter checking/continuation, saved selections, visible/focused question targeting, and text/IME guards.");
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
