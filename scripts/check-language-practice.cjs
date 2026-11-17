"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {chromium} = require("playwright-core");
const dist = path.join(__dirname, "..", "dist");
const data = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(dist, "language-tests.js"), "utf8"), data);
for (const test of [1, 2, 3]) vm.runInContext(fs.readFileSync(path.join(dist, "test-" + test + "-study-notes.js"), "utf8"), data);
const tests = JSON.parse(vm.runInContext("JSON.stringify(LANGUAGE_TESTS)", data));
const notes = JSON.parse(vm.runInContext("JSON.stringify({1: TEST1_STUDY_NOTES, 2: TEST2_STUDY_NOTES, 3: TEST3_STUDY_NOTES})", data));
for (const test of Object.values(tests)) {
  assert.equal(Object.keys(notes[test.test]).length, 54, "Every Test " + test.test + " question needs detailed notes");
  for (const question of test.questions) {
    const [pattern, choices, assembly] = notes[test.test][question.number];
    assert.ok(pattern.length > 40, question.id + ": missing study pattern");
    assert.equal(choices.length, 4, question.id + ": explain every choice");
    for (const [reason, usage, japanese, english] of choices) {
      assert.ok(reason.length > 35 && usage.length > 25, question.id + ": missing reason or usage");
      assert.match(japanese, /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u);
      assert.ok(english.length > 10, question.id + ": missing example translation");
    }
    if (question.part === 8) {
      assert.deepEqual([...assembly.order].sort(), [1, 2, 3, 4]);
      assert.equal(assembly.order[assembly.star - 1], question.answer, question.id + ": incorrect star position");
      for (const option of question.options) assert.ok(assembly.sentence.includes(option), question.id + ": missing phrase");
      const slots = question.prompt.match(/＿＿|★/g);
      assert.equal(assembly.star, slots.indexOf("★") + 1, question.id + ": star differs from source prompt");
      let index = 0;
      const assembled = question.prompt.replace(/＿＿|★/g, () => question.options[assembly.order[index++] - 1]);
      assert.equal(assembly.sentence.replace(/[\s、]/g, ""), assembled.replace(/[\s、]/g, ""), question.id + ": assembled sentence differs from source prompt");
    }
  }
}
const expectedCounts = [5, 5, 5, 7, 5, 5, 12, 5, 5];
for (const test of Object.values(tests)) {
  assert.equal(test.questions.length, 54);
  assert.deepEqual(test.questions.map(question => question.number), Array.from({length:54}, (_, i) => i + 1));
  for (const [index, expected] of expectedCounts.entries()) {
    assert.equal(test.questions.filter(question => question.part === index + 1).length, expected);
  }
  assert.ok(fs.existsSync(path.join(dist, "scans/language/" + test.keyPage + ".jpg")));
  for (const question of test.questions) {
    assert.equal(question.options.length, 4, question.id);
    assert.ok(question.options.every(option => option.trim()), question.id);
    assert.ok(question.explanation.length > 45, question.id);
    assert.ok(Number.isInteger(question.answer) && question.answer >= 1 && question.answer <= 4, question.id);
    assert.ok(fs.existsSync(path.join(dist, "scans/language/" + question.page + ".jpg")), question.id);
    if ([1, 2, 5].includes(question.part)) assert.match(question.prompt, /【.+】/, question.id);
    if (question.part === 8) {
      assert.equal((question.prompt.match(/★/g) || []).length, 1, question.id);
      assert.equal((question.prompt.match(/＿＿/g) || []).length, 3, question.id);
      const orderText = question.explanation.split(". ")[0];
      for (const option of question.options) assert.ok(orderText.includes(option), question.id + ": missing order segment");
    }
  }
}
// Printed-key answers differ from some handwritten marks in the source.
assert.equal(tests[1].questions[0].answer, 3);
assert.equal(tests[1].questions[1].answer, 2);
assert.equal(tests[1].questions[11].answer, 4);
assert.equal(tests[1].questions[41].answer, 2);
assert.equal(tests[3].questions[42].options[2], "だっけ", "Test 3 Q43 follows the source wording");
assert.equal(tests[3].questions[42].answer, 3, "Test 3 Q43 follows the printed key");
assert.equal(tests[3].questions[47].answer, 2, "Test 3 Q48 follows the printed key");
console.log("Language content: all 162 questions, nine question types per test, and original source assets verified.");
console.log("Study notes: all 162 questions, 648 choice explanations with usage and translated examples, and 15 complete sentence orders verified.");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true
  });
  try {
    const context = await browser.newContext({viewport:{width:1440,height:1100}, reducedMotion:"reduce"});
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";
    await page.goto(base + "/#test-1-kanji");
    assert.equal(await page.locator(".workspace").isVisible(), false);
    assert.equal(await page.locator(".study-navigation [aria-current=page]").getAttribute("data-subject"), "kanji");
    await page.locator(".language-question .check-answer").click();
    assert.match(await page.locator(".language-question .answer-feedback").textContent(), /Choose an option/);
    assert.match(await page.locator(".language-progress-label").textContent(), /^0 \/ 10/);
    await page.locator('.language-question input[value="1"]').check();
    await page.locator(".language-question .check-answer").click();
    assert.equal(await page.locator(".language-question .answer-feedback").getAttribute("data-result"), "incorrect");
    assert.match(await page.locator(".language-progress-label").textContent(), /^0 \/ 10/);
    await page.locator('.language-question input[value="3"]').check();
    assert.equal(await page.locator(".language-question .answer-solution").getAttribute("open"), null);
    await page.locator(".language-question .check-answer").click();
    assert.match(await page.locator(".language-progress-label").textContent(), /^1 \/ 10/);
    await page.reload();
    assert.equal(await page.locator('.language-question input[value="3"]').isChecked(), true);
    assert.equal(await page.locator(".language-question .answer-feedback").getAttribute("data-result"), "correct");
    const source = page.locator(".language-source");
    assert.equal(await source.locator("img").count(), 0, "Scans load on request");
    await source.locator("summary").click();
    await source.locator("img").last().scrollIntoViewIfNeeded();
    await page.waitForFunction(() => [...document.querySelectorAll(".language-source img")].every(img => img.complete && img.naturalWidth > 0));
    for (const [test, data] of Object.entries(tests)) {
      for (const subject of ["kanji", "vocabulary", "grammar"]) {
        await page.goto(base + "/#test-" + test + "-" + subject);
        const questions = data.questions.filter(question => question.subject === subject);
        assert.equal(await page.locator(".question-jump").count(), questions.length);
        for (const question of questions) {
          await page.locator('.question-jump[data-question-id="' + question.id + '"]').click();
          assert.equal(await page.locator(".language-question legend").textContent(), "問" + question.number);
          assert.equal(await page.locator(".study-choice").count(), 4, question.id + ": detailed notes coverage");
          assert.equal(await page.locator(".study-example p[lang=ja]").count(), 4);
          assert.equal(await page.locator(".study-example figcaption").count(), 4);
          assert.equal(await page.locator(".study-choice-correct").count(), 1);
          if (question.part === 8) assert.equal(await page.locator(".sentence-order .star-slot").count(), 1);
          await page.locator('.language-question input[value="' + question.answer + '"]').check();
          await page.locator(".language-question .check-answer").click();
          assert.equal(await page.locator(".language-question .answer-feedback").getAttribute("data-result"), "correct", question.id);
          assert.equal(await page.locator(".detailed-study-notes").isVisible(), true, question.id + ": show notes after checking");
        }
        assert.match(await page.locator(".language-progress-label").textContent(), new RegExp("^" + questions.length + " / " + questions.length));
        assert.equal(await page.locator(".language-adjacent button").last().isDisabled(), true);
      }
    }
    await page.goto(base + "/#test-2-grammar-q52");
    assert.equal(await page.locator(".language-context").count(), 1);
    await page.locator('.context-blank[aria-label="Go to question 54"]').click();
    assert.equal(await page.locator(".language-question legend").textContent(), "問54");
    await page.locator("#flashcards-link").click();
    await page.locator("#language-practice").waitFor({state:"hidden"});
    assert.equal(await page.locator("#language-practice").isVisible(), false);
    assert.equal(await page.locator(".study-navigation").isVisible(), false);
    await page.locator("#reading-link").click();
    await page.locator("#language-practice").waitFor({state:"visible"});
    assert.equal(await page.locator(".language-question legend").textContent(), "問54");
    await page.locator('.study-navigation [data-subject="reading"]').click();
    await page.locator(".workspace").waitFor({state:"visible"});
    assert.equal(await page.locator(".workspace").isVisible(), true);
    assert.equal(await page.locator("#language-practice").isVisible(), false);
    await page.locator('.study-navigation [data-subject="vocabulary"]').click();
    assert.equal(await page.locator("#language-practice").isVisible(), true);
    assert.match(await page.evaluate(() => location.hash), /^#test-2-vocabulary/, "Switching through reading retains the selected mock test");
    await page.getByRole("button", {name:"Test 3",exact:true}).click();
    assert.match(await page.evaluate(() => location.hash), /^#test-3-vocabulary/);
    await page.goto(base + "/#test-1-kanji-q999");
    assert.equal(await page.locator(".language-question legend").textContent(), "問1");
    for (const width of [1440, 768, 390, 320]) {
      await page.setViewportSize({width, height:1000});
      for (const hash of ["test-1-kanji", "test-1-grammar-q47", "test-1-grammar-q54", "test-3-vocabulary-q28", "test-3-grammar-q48", "test-3-grammar-q54", "test-2-grammar-q52", "test-2-grammar-q46", "test-2-grammar-q43", "test-1-q10-1"]) {
        await page.goto(base + "/#" + hash);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Overflow at " + width + ": " + hash);
      }
    }
    const blocked = await browser.newContext();
    await blocked.addInitScript(() => {
      Storage.prototype.getItem = () => {throw new Error("blocked");};
      Storage.prototype.setItem = () => {throw new Error("blocked");};
    });
    const blockedPage = await blocked.newPage();
    blockedPage.on("pageerror", error => errors.push(error.message));
    await blockedPage.goto(base + "/#test-1-kanji-q1");
    await blockedPage.locator('.language-question input[value="3"]').check();
    await blockedPage.locator(".language-question .check-answer").click();
    assert.equal(await blockedPage.locator(".language-storage-note").isVisible(), true);
    assert.match(await blockedPage.locator(".language-progress-label").textContent(), /^1 \/ 10/);
    await context.clearCookies();
    await page.evaluate(key => localStorage.setItem(key, "invalid-json"), "n2-reading-room.language.v1");
    await page.goto(base + "/#test-1-kanji");
    await page.reload();
    assert.match(await page.locator(".language-progress-label").textContent(), /^0 \/ 10/);
    assert.deepEqual(errors, []);
    console.log("Browser: all 162 answers; progress persistence; all subjects/tests; context blanks; source scans; flashcards; 320–1440px layouts; blocked/corrupt storage passed.");
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
