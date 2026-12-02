"use strict";

const assert = require("node:assert/strict");
const {chromium} = require("playwright-core");
const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";
const key = "n2-reading-room.flashcards.v1";

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true
  });
  try {
    const page = await browser.newPage({viewport: {width: 1280, height: 1000}});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base + "/#test-1-kanji-q1");
    const audit = await page.evaluate(() => {
      const failures = [];
      let checked = 0;
      for (const test of Object.values(LANGUAGE_TESTS)) for (const question of test.questions) {
        history.replaceState(null, "", "#test-" + test.test + "-" + question.subject + "-q" + question.number);
        LanguagePractice.route();
        const area = document.querySelector(".language-question-area");
        const prompt = area.querySelector(".question-prompt");
        if (prompt.textContent !== question.prompt.replace(/【([^】]+)】/g, "$1")) failures.push(question.id + ": changed prompt");
        const options = [...area.querySelectorAll(".option-text")].map(element => element.textContent);
        if (JSON.stringify(options) !== JSON.stringify(question.options)) failures.push(question.id + ": changed options");
        if (!area.querySelector(".word")) failures.push(question.id + ": no vocabulary hints");
        for (const word of area.querySelectorAll(".word")) {
          if (!word.dataset.kana || !word.dataset.meaning || word.tabIndex !== 0) failures.push(question.id + ": incomplete hint");
        }
        if (question.prompt.includes("【") && !prompt.querySelector(".exam-target .word")) failures.push(question.id + ": target has no hint");
        checked++;
      }
      return {checked, failures};
    });
    assert.equal(audit.checked, 162);
    assert.deepEqual(audit.failures, []);

    await page.goto(base + "/#test-1-kanji-q1");
    const word = page.locator(".exam-target .word");
    await word.hover();
    await page.locator("#gloss").waitFor({state: "visible"});
    assert.equal(await page.locator("#gloss strong").textContent(), "しょうじき");
    assert.match(await page.locator("#gloss span").textContent(), /honest/);
    await page.keyboard.down("Alt");
    assert.equal(await word.evaluate(element => getComputedStyle(element).cursor), "copy");
    await page.keyboard.up("Alt");
    await word.click();
    await page.getByRole("button", {name: "Add to flashcards", exact: true}).click();
    let cards = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(cards.length, 1);
    assert.equal(cards[0].word, "正直");
    assert.equal(cards[0].kana, "しょうじき");
    assert.equal(cards[0].sourceId, "test-1-kanji-q1");
    assert.equal(cards[0].context, "うそをつかないで、正直に話してください。");
    assert.equal(await word.evaluate(element => element.classList.contains("saved-word")), true);
    await word.click({modifiers: ["Alt"]});
    assert.equal(await page.locator("#flashcard-count").textContent(), "1", "No duplicates");

    await page.goto(base + "/#test-2-vocabulary-q28");
    const option = page.locator(".option-text .word").first();
    const optionText = await option.textContent();
    await option.click();
    assert.equal(await page.locator(".language-question input:checked").count(), 0, "Opening a hint must not select an answer");
    await page.getByRole("button", {name: "Add to flashcards", exact: true}).click();
    assert.equal(await page.locator(".language-question input:checked").count(), 0, "Saving must not select an answer");
    cards = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    const savedOption = cards.find(card => card.word === optionText);
    assert.equal(savedOption.sourceId, "test-2-vocabulary-q28");
    assert.ok(savedOption.context.includes(optionText));
    await page.locator('.language-question input[value="2"]').check();
    await page.locator(".language-question .check-answer").click();
    assert.equal(await page.locator(".language-question .answer-feedback").getAttribute("data-result"), "correct");

    await page.goto(base + "/#test-3-grammar-q50");
    const contextWord = page.locator(".language-context .word").filter({hasText: /^包装紙$/}).first();
    await contextWord.focus();
    await page.keyboard.press("Alt+Enter");
    cards = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
    assert.equal(cards.find(card => card.word === "包装紙").sourceId, "test-3-grammar-q50");
    await contextWord.focus();
    await page.keyboard.press("Enter");
    assert.equal(await page.locator("#gloss").getAttribute("role"), "dialog");
    await page.keyboard.press("Escape");
    await page.locator("#flashcards-link").click();
    await page.locator(".flip-answer").click();
    await page.getByRole("link", {name: "Read in context ↗", exact: true}).click();
    await page.locator("#language-practice").waitFor({state: "visible"});
    assert.equal(await page.evaluate(() => location.hash), "#test-1-kanji-q1");
    await page.reload();
    assert.equal(await page.locator(".exam-target .saved-word").count(), 1);

    // Turning passage hints off does not disable hints in other sections.
    await page.locator('.study-navigation [data-subject="reading"]').click();
    await page.getByRole("button", {name: "Vocabulary hints", exact: true}).click();
    await page.locator('.study-navigation [data-subject="kanji"]').click();
    await page.getByRole("link", {name: "Practice mock-test kanji", exact: true}).click();
    await page.locator(".exam-target .word").hover();
    assert.equal(await page.locator("#gloss").isVisible(), true);
    assert.deepEqual(errors, []);

    const mobile = await browser.newContext({viewport: {width: 320, height: 740}, isMobile: true, hasTouch: true});
    const mobilePage = await mobile.newPage();
    await mobilePage.goto(base + "/#test-1-kanji-q1");
    await mobilePage.locator(".exam-target .word").tap();
    await mobilePage.getByRole("button", {name: "Add to flashcards", exact: true}).tap();
    assert.equal(await mobilePage.locator("#flashcard-count").textContent(), "1");
    assert.ok(await mobilePage.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
    const fallback = await browser.newContext();
    await fallback.addInitScript(() => {Intl.Segmenter = undefined;});
    const fallbackPage = await fallback.newPage();
    await fallbackPage.goto(base + "/#test-1-kanji-q1");
    assert.equal(await fallbackPage.locator(".exam-target .word").textContent(), "正直");
    console.log("Passed: vocabulary across all 162 questions; source text and exam targets; hover/tap; option capture without answer selection; keyboard; duplicates; exact-question links; persistence; independent reading hints; mobile; no-Segmenter fallback.");
  } finally {
    await browser.close();
  }
})().catch(error => {console.error(error); process.exitCode = 1;});
