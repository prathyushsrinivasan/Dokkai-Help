"use strict";

// Development-only browser checks; use the same setup as check-flashcards.cjs.
const assert = require("node:assert/strict");
const {pathToFileURL} = require("node:url");
const path = require("node:path");
const {chromium} = require("playwright-core");
const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";
const normalize = text => text.replace(/\s/g, "");

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true
  });
  try {
    const page = await browser.newPage({reducedMotion: "reduce"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base + "/#test-2-q10-1");
    assert.equal(await page.locator(".answer-evidence.is-revealed").count(), 0, "Evidence stays hidden before revealing");
    await page.locator(".check-answer").click();
    assert.equal(await page.locator(".answer-evidence.is-revealed").count(), 0, "A selection is required to check");
    await page.locator(".answer-solution summary").click();
    await page.waitForFunction(() => document.querySelector(".answer-evidence.is-revealed"));
    const link = page.locator(".answer-evidence-link");
    await link.click();
    assert.equal(await page.evaluate(() => document.activeElement.id), await link.getAttribute("aria-controls"), "Jump button focuses the evidence");
    assert.equal(await page.evaluate(() => location.hash), "#test-2-q10-1");
    await page.locator(".answer-solution summary").click();
    await page.waitForFunction(() => !document.querySelector(".answer-evidence.is-revealed"));
    await page.locator('.answer-options input[value="1"]').check();
    await page.locator(".check-answer").click();
    assert.ok(await page.locator(".answer-evidence.is-revealed").count(), "Checking a wrong answer also reveals its evidence");

    const audit = await page.evaluate(async () => {
      const failures = [];
      let passages = 0, questions = 0;
      const normalize = text => text.replace(/\s/g, "");
      const setOpen = (solution, open) => new Promise(resolve => {
        solution.addEventListener("toggle", resolve, {once: true});
        solution.open = open;
      });
      for (const passage of Object.values(readingCollections).flatMap(value => value.items)) {
        select(passage, false);
        const body = document.querySelector(".reading");
        passages++;
        const original = body.textContent;
        const words = () => JSON.stringify([...body.querySelectorAll(".word, .capture-word")].map(word =>
          [word.textContent, word.dataset.kana, word.dataset.meaning, word.classList.contains("saved-word")]));
        const originalWords = words();
        const plain = normalize(original);
        for (const [index, question] of STUDY_QUESTIONS[passage.id].entries()) {
          const label = passage.id + " question " + question.number;
          questions++;
          const solution = document.querySelectorAll(".answer-solution")[index];
          const link = solution.querySelector(".answer-evidence-link");
          if (!link || !body.contains(document.getElementById(link.getAttribute("aria-controls")))) failures.push(label + ": missing jump target");
          await setOpen(solution, true);
          const quotes = Array.isArray(question.evidence) ? question.evidence : [question.evidence];
          const selected = new Set();
          for (const quote of quotes) {
            const text = normalize(quote);
            let matches = 0;
            for (let start = plain.indexOf(text); start !== -1; start = plain.indexOf(text, start + 1)) {
              matches++;
              for (let i = start; i < start + text.length; i++) selected.add(i);
            }
            if (!matches) failures.push(label + ": quotation not found");
          }
          const expected = plain.split("").filter((_, i) => selected.has(i)).join("");
          const actual = normalize([...body.querySelectorAll(".answer-evidence.is-revealed")].map(mark => mark.textContent).join(""));
          if (actual !== expected) failures.push(label + ": wrong highlighted text");
          if (body.textContent !== original || words() !== originalWords) failures.push(label + ": passage or vocabulary changed");
          await setOpen(solution, false);
          if (body.querySelector(".answer-evidence.is-revealed")) failures.push(label + ": closing retained highlights");
        }
      }
      return {failures, passages, questions};
    });
    assert.deepEqual(audit.failures, []);
    assert.equal(audit.passages, 179);
    assert.equal(audit.questions, 276);

    await page.goto(base + "/#test-2-q11-1");
    const summaries = page.locator(".answer-solution summary");
    await summaries.nth(1).click();
    await summaries.nth(2).click();
    await summaries.nth(1).click();
    await page.waitForFunction(() => ![...document.querySelectorAll(".answer-evidence.is-revealed")].some(mark => mark.title.includes("61")));
    const remaining = normalize((await page.locator(".answer-evidence.is-revealed").allTextContents()).join(""));
    assert.ok(remaining.includes(normalize("ルールというのは、「これさえ守ればあとは自由」というように、「自由」とワンセットになっているのです。")), "Shared evidence remains highlighted for the other open answer");
    await page.getByRole("button", {name: "Vocabulary hints"}).click();
    assert.ok(await page.locator(".answer-evidence.is-revealed").count(), "Evidence remains visible without vocabulary hints");
    await page.getByRole("button", {name: "Larger text"}).click();
    assert.ok(await page.locator(".answer-evidence.is-revealed").count());
    const word = page.locator(".reading .word").filter({has: page.locator(".answer-evidence.is-revealed")}).first();
    const captured = await word.textContent();
    await word.click({modifiers: ["Alt"]});
    const cards = await page.evaluate(() => JSON.parse(localStorage.getItem("n2-reading-room.flashcards.v1")));
    assert.equal(cards[0].word, captured, "Highlights preserve whole-word flashcard capture");

    await page.setViewportSize({width: 390, height: 844});
    await page.goto(base + "/#test-2-q14");
    await page.locator(".answer-solution summary").nth(1).click();
    await page.locator(".answer-evidence-link").nth(1).click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "Highlights and jump links fit mobile screens");
    await page.reload();
    assert.equal(await page.locator(".answer-evidence.is-revealed").count(), 0, "Reload starts with answers concealed");

    await page.goto(pathToFileURL(path.join(__dirname, "..", "dist", "index.html")).href + "#test-2-q10-1");
    await page.locator(".answer-solution summary").click();
    await page.waitForFunction(() => document.querySelector(".answer-evidence.is-revealed"));
    assert.deepEqual(errors, []);
    console.log("Passed: all " + audit.questions + " reading questions across " + audit.passages + " passages; exact evidence, reveal/check/close, overlaps, navigation, flashcards, mobile, and file://.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
