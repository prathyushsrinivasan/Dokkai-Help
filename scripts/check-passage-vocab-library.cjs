"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require("playwright-core");
const storageKey = "n2-reading-room.passage-vocab.v1";
const route = "#all-passage-vocab-quiz";

(async () => {
  const browser = await chromium.launch({executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true});
  try {
    for (const base of [process.env.READING_ROOM_URL || "http://127.0.0.1:8000/", pathToFileURL(path.join(__dirname, "../dist/index.html")).href]) {
      const context = await browser.newContext({viewport: {width: 1280, height: 900}, reducedMotion: "reduce"});
      // Keep source order so a repeated word can be exercised in two passages.
      await context.addInitScript(() => { Math.random = () => 0.999999; });
      const page = await context.newPage();
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      const quiz = page.locator("#passage-vocab-quiz");
      const library = page.locator(route);
      const currentStar = panel => panel.locator(".passage-vocab-question > .passage-vocab-word-actions .passage-vocab-star");
      const currentTrash = panel => panel.locator(".passage-vocab-question > .passage-vocab-word-actions .passage-vocab-trash");
      const saved = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
      const go = async hash => {
        await page.evaluate(hash => { location.hash = hash; }, hash);
        await page.waitForFunction(hash => location.hash === hash, hash);
        if (hash === route) await library.waitFor({state: "visible"});
        else await page.locator(".workspace").waitFor({state: "visible"});
      };
      const answer = async (panel, correct) => {
        const right = await panel.locator(".passage-vocab-question").evaluate(form => {
          const panel = form.parentElement;
          const key = form.querySelector(".passage-vocab-star").dataset.wordKey;
          const entry = PassageVocabEngine.createBank(Object.values(readingCollections).flatMap(({items}) => items)).byKey.get(key);
          const expected = panel.querySelector(".passage-vocab-instruction").textContent.includes("kana")
            ? entry.kana.normalize("NFKC").replace(/[ァ-ヶ]/gu, char => String.fromCharCode(char.charCodeAt(0) - 0x60)) : entry.english;
          return [...form.querySelectorAll(".answer-option")].findIndex(label => label.lastElementChild.textContent === expected);
        });
        assert.ok(right >= 0);
        await page.keyboard.press(String((correct ? right : (right + 1) % 4) + 1));
        await page.keyboard.press("Enter");
        assert.equal(await panel.locator(".answer-feedback").getAttribute("data-result"), correct ? "correct" : "incorrect");
      };
      await page.goto(base + route);
      assert.match(await library.locator(".passage-vocab-empty").textContent(), /No starred words/);
      assert.equal(await library.locator("input").count(), 0);
      const sample = await page.evaluate(() => {
        const passages = Object.values(readingCollections).flatMap(({items}) => items);
        const byPassage = passages.map(passage => ({passage, entries: PassageVocabEngine.extract(passage)}));
        for (const first of [...byPassage].sort((a, b) => a.entries.length - b.entries.length)) {
          if (first.entries.length < 2) continue;
          const key = first.entries[0].key;
          const second = byPassage.find(other => other !== first && other.entries.some(entry => entry.key === key));
          if (second) return {source: first.passage.id, other: second.passage.id, key, word: first.entries[0].word, count: first.entries.length, otherCount: second.entries.length};
        }
        throw new Error("No shared word fixture");
      });
      await go("#" + sample.source);
      const progressKeys = ["n2-reading-room.progress.v1", "n2-reading-room.flashcards.v1", "n2-reading-room.language.v1"];
      const progress = await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), progressKeys);
      await page.locator(".passage-vocab-launch").click();
      assert.equal(await quiz.locator("legend").textContent(), sample.word);
      await quiz.locator("input").nth(2).check();
      await currentStar(quiz).focus();
      await page.keyboard.press("Enter");
      assert.equal(await currentStar(quiz).getAttribute("aria-pressed"), "true");
      assert.equal(await quiz.locator("input:checked").inputValue(), "2", "Starring preserves a selected answer");
      assert.deepEqual((await saved()).starred, [sample.key]);
      await page.locator("#all-passage-vocab-link").click();
      assert.equal(await library.locator(".passage-vocab-saved-word").count(), 1);

      // The same lexical entry shares one star across passages.
      await go("#" + sample.other);
      await page.locator(".passage-vocab-launch").click();
      await quiz.locator("select").selectOption("english");
      for (let i = 0; await currentStar(quiz).getAttribute("data-word-key") !== sample.key; i++) {
        assert.ok(i < sample.otherCount);
        await quiz.locator("input").first().check();
        await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
        await quiz.getByRole("button", {name: "Next word", exact: true}).click();
      }
      assert.equal(await currentStar(quiz).getAttribute("aria-pressed"), "true");
      await currentStar(quiz).click();
      await currentStar(quiz).click();
      assert.deepEqual((await saved()).starred, [sample.key], "Repeated stars do not duplicate a saved word");
      await go("#" + sample.source);
      await page.locator(".passage-vocab-launch").click();
      await quiz.locator("input").first().check();
      await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
      const feedback = await quiz.locator(".answer-feedback").textContent();
      await currentStar(quiz).click();
      await currentStar(quiz).click();
      assert.equal(await quiz.locator(".answer-feedback").textContent(), feedback);
      assert.equal(await quiz.locator("input:disabled").count(), 4, "Starring preserves checked feedback");
      await page.locator("#all-passage-vocab-link").click();
      await library.locator("legend").focus();
      await answer(library, false);
      await go("#" + sample.source);
      await page.locator(".passage-vocab-launch").click();
      await quiz.locator("input").first().check();
      await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
      await quiz.getByRole("button", {name: "Next word", exact: true}).click();
      const secondKey = await currentStar(quiz).getAttribute("data-word-key");
      await currentStar(quiz).click();
      await page.locator("#all-passage-vocab-link").click();
      assert.match(await library.locator(".passage-vocab-progress").textContent(), /Word 1 of 2/);
      assert.equal(await library.locator("input:disabled").count(), 4, "Adding a word preserves the current saved quiz answer");
      await page.keyboard.press("Enter");
      await answer(library, true);
      await page.keyboard.press("Enter");
      assert.equal(await library.locator(".passage-vocab-summary").textContent(), "1 / 2 correct");
      await library.getByRole("button", {name: "Retry missed words", exact: true}).click();
      assert.match(await library.locator(".passage-vocab-progress").textContent(), /Word 1 of 1/);
      await library.locator("select").selectOption("english");
      assert.match(await library.locator(".passage-vocab-progress").textContent(), /Word 1 of 2/);
      assert.equal(await library.locator(".passage-vocab-instruction").textContent(), "Choose the English meaning.");
      await library.locator("select").selectOption("reading");

      for (const width of [320, 390, 768, 1440]) {
        await page.setViewportSize({width, height: 900});
        await library.locator("summary").click();
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "No overflow at " + width);
        await library.locator("summary").click();
      }
      await page.setViewportSize({width: 390, height: 844});
      await library.locator("summary").click();
      await page.screenshot({path: path.join(process.env.TEMP || path.join(__dirname, ".."), "passage-vocab-library-mobile.png"), fullPage: true});
      await library.locator("legend").focus();
      await answer(library, true);
      await library.getByRole("button", {name: "Permanently remove " + sample.word + " from passage vocab quizzes", exact: true}).first().click();
      assert.deepEqual((await saved()).starred, [secondKey]);
      assert.deepEqual((await saved()).removed, [sample.key]);
      assert.equal(await library.locator(".passage-vocab-saved-word").count(), 1);
      assert.equal(await currentStar(library).getAttribute("data-word-key"), secondKey);
      assert.match(await library.locator(".passage-vocab-progress").textContent(), /Word 1 of 1 · 0 correct/, "Deleting a checked word also removes its score");
      await page.reload();
      assert.equal(await library.locator(".passage-vocab-saved-word").count(), 1, "Stars and deletion survive reload");
      assert.equal(await currentStar(library).getAttribute("data-word-key"), secondKey);

      await page.locator("#flashcards-link").click();
      assert.equal(await library.isVisible(), false);
      assert.equal(await page.locator("#reading-link").getAttribute("href"), route);
      await page.locator("#reading-link").click();
      assert.equal(await library.isVisible(), true);
      assert.notEqual(await page.locator("#reading-link").getAttribute("href"), route, "Practice can leave the saved quiz after returning from flashcards");
      for (const [hash, selector] of [["#kanji-quiz", "#kanji-quiz"], ["#vocab-2500", "#vocab-2500"], ["#test-1-vocabulary", "#language-practice"]]) {
        await page.evaluate(hash => { location.hash = hash; }, hash);
        await page.locator(selector).waitFor({state: "visible"});
        assert.equal(await library.isVisible(), false);
        await page.locator("#all-passage-vocab-link").click();
      }
      await currentStar(library).click();
      assert.match(await library.locator(".passage-vocab-empty").textContent(), /No starred words/);
      assert.deepEqual((await saved()).starred, []);
      for (const [id, count] of [[sample.source, sample.count], [sample.other, sample.otherCount]]) {
        await go("#" + id);
        assert.equal(await page.locator(".passage-vocab-launch").textContent(), "Vocabulary quiz · " + (count - 1) + " words");
        await page.locator(".passage-vocab-launch").click();
        for (let i = 0; i < count - 1; i++) {
          assert.notEqual(await currentStar(quiz).getAttribute("data-word-key"), sample.key, "Removed word stays out of every round");
          await quiz.locator("input").first().check();
          await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
          await quiz.getByRole("button", {name: i === count - 2 ? "See results" : "Next word", exact: true}).click();
        }
      }
      await go("#" + sample.source);
      await page.locator(".passage-vocab-launch").click();
      for (let i = 1; i < sample.count; i++) await currentTrash(quiz).click();
      assert.match(await quiz.locator(".passage-vocab-empty").textContent(), /No words left/);
      assert.equal(await page.locator(".passage-vocab-launch").textContent(), "Vocabulary quiz · 0 words");
      await page.reload();
      await page.locator(".passage-vocab-launch").click();
      assert.equal(await quiz.locator("input").count(), 0, "Deleting the last word remains safe after reload");
      assert.deepEqual(await page.evaluate(keys => keys.map(key => localStorage.getItem(key)), progressKeys), progress, "Other study data is unchanged");
      assert.deepEqual(errors, []);

      await page.evaluate(key => localStorage.setItem(key, "{broken"), storageKey);
      await page.reload();
      await page.locator(".passage-vocab-launch").click();
      assert.equal(await quiz.locator(".passage-vocab-notice").isVisible(), true);
      await currentStar(quiz).click();
      assert.equal(await quiz.locator(".passage-vocab-notice").isVisible(), false, "A successful write recovers corrupt storage");
      await context.close();

      const blocked = await browser.newContext();
      await blocked.addInitScript(() => {
        for (const method of ["getItem", "setItem"]) Object.defineProperty(Storage.prototype, method, {value() { throw new DOMException("Unavailable", "SecurityError"); }});
      });
      const blockedPage = await blocked.newPage();
      await blockedPage.goto(base);
      await blockedPage.locator(".passage-vocab-launch").click();
      const blockedQuiz = blockedPage.locator("#passage-vocab-quiz");
      await currentStar(blockedQuiz).click();
      assert.equal(await currentStar(blockedQuiz).getAttribute("aria-pressed"), "true");
      assert.equal(await blockedQuiz.locator(".passage-vocab-notice").isVisible(), true);
      await blockedPage.locator("#all-passage-vocab-link").click();
      assert.equal(await blockedPage.locator(".passage-vocab-saved-word").count(), 1);
      await currentTrash(blockedPage.locator(route)).click();
      assert.match(await blockedPage.locator(".passage-vocab-library .passage-vocab-empty").textContent(), /No starred words/);
      await blocked.close();
    }
    console.log("Passed HTTP/file passage vocab library checks: stars, deduplication, both modes, scoring/retry, permanent global deletion, reloads, empty states, keyboard controls, navigation, mobile layouts, corrupt/unavailable storage, and unchanged study data.");
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
