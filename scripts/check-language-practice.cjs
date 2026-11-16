"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {chromium} = require("playwright-core");
const dist = path.join(__dirname, "..", "dist");
const data = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(dist, "language-tests.js"), "utf8"), data);
const tests = JSON.parse(vm.runInContext("JSON.stringify(LANGUAGE_TESTS)", data));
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
console.log("Language content: all 162 questions, nine question types per test, and original source assets verified.");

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
          await page.locator('.language-question input[value="' + question.answer + '"]').check();
          await page.locator(".language-question .check-answer").click();
          assert.equal(await page.locator(".language-question .answer-feedback").getAttribute("data-result"), "correct", question.id);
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
    assert.equal(await page.locator("#language-practice").isVisible(), false);
    assert.equal(await page.locator(".study-navigation").isVisible(), false);
    await page.locator("#reading-link").click();
    assert.equal(await page.locator(".language-question legend").textContent(), "問54");
    await page.locator('.study-navigation [data-subject="reading"]').click();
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
      for (const hash of ["test-1-kanji", "test-3-vocabulary-q28", "test-2-grammar-q52", "test-1-q10-1"]) {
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
