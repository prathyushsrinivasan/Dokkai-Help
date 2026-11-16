"use strict";

// Development-only browser checks; use the same setup as check-flashcards.cjs.
const assert = require("node:assert/strict");
const {chromium} = require("playwright-core");
const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";
const storageKey = "n2-reading-room.progress.v1";

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true
  });
  try {
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    const passageLink = (id, targetPage = page) => targetPage.locator('.passage-link[data-passage-id="' + id + '"]');
    const isComplete = link => link.evaluate(element => element.classList.contains("is-complete"));
    const answer = async (index, correct = true, targetPage = page) => {
      const value = await targetPage.evaluate(({index, correct}) => {
        const answer = STUDY_QUESTIONS[current.id][index].answer;
        return correct ? answer : answer % 4 + 1;
      }, {index, correct});
      const card = targetPage.locator(".question-card").nth(index);
      await card.locator('input[value="' + value + '"]').check();
      await card.locator(".check-answer").click();
    };

    const multi = "test-1-q11-1";
    await page.goto(base + "/#" + multi);
    const initialLabel = await passageLink(multi).textContent();
    const initialColor = await passageLink(multi).evaluate(link => getComputedStyle(link).color);
    assert.equal(await isComplete(passageLink(multi)), false, "Reading a passage does not complete it");
    await page.locator(".check-answer").first().click();
    assert.equal(await isComplete(passageLink(multi)), false, "Checking without a selection does not complete it");
    await page.locator(".answer-solution summary").first().click();
    assert.equal(await isComplete(passageLink(multi)), false, "Revealing the explanation does not complete it");
    const correctValue = await page.evaluate(() => STUDY_QUESTIONS[current.id][0].answer);
    await page.locator('.question-card input[value="' + correctValue + '"]').first().check();
    assert.equal(await isComplete(passageLink(multi)), false, "Choosing the correct option still requires checking");
    await answer(0, false);
    assert.equal(await isComplete(passageLink(multi)), false, "Wrong answers do not complete it");
    await answer(0);
    assert.equal(await isComplete(passageLink(multi)), false, "Every question must be correct");

    await page.reload();
    assert.equal(await isComplete(passageLink(multi)), false, "Partial progress stays incomplete after reload");
    await answer(1);
    assert.equal(await isComplete(passageLink(multi)), false);
    await answer(2);
    assert.equal(await isComplete(passageLink(multi)), true, "Previously correct questions survive reloads");
    assert.equal(await passageLink(multi).textContent(), initialLabel, "Completion adds no visible label");
    assert.notEqual(await passageLink(multi).evaluate(link => getComputedStyle(link).color), initialColor, "Completion changes the passage color");
    assert.equal(await passageLink(multi).getAttribute("aria-description"), "All questions answered correctly");
    assert.equal(await page.locator('.answer-feedback[data-result="correct"]').count(), 2, "The reader is not reset when completion updates");
    await page.getByRole("button", {name: "Next passage", exact: false}).click();
    assert.equal(await isComplete(passageLink(multi)), true, "Completion remains visible after navigation");
    await passageLink(multi).click();
    await answer(0, false);
    assert.equal(await isComplete(passageLink(multi)), true, "Practicing a completed passage preserves completion");
    await page.reload();
    assert.equal(await isComplete(passageLink(multi)), true);

    const practice = "short-practice-21";
    await page.goto(base + "/#" + practice);
    await answer(0);
    assert.equal(await isComplete(passageLink(practice)), true, "Single-question practice passages complete immediately");
    await page.getByRole("button", {name: "Mock Tests", exact: true}).click();
    assert.equal(await isComplete(passageLink(multi)), true, "Progress is retained across collections");
    await page.goto(base + "/#test-2-q10-3");
    assert.equal(await passageLink("test-2-q10-4").count(), 0, "The removed notice is absent from the passage list");
    await page.getByRole("button", {name: "Next passage", exact: false}).click();
    assert.equal(await page.evaluate(() => location.hash), "#test-2-q10-5", "Passage navigation skips the removed notice");

    const stored = await page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
    assert.equal(stored.length, 4, "Only distinct correct answers are recorded");
    assert.ok(stored.includes(practice + ":1"));
    await page.evaluate(key => localStorage.setItem(key, "invalid-json"), storageKey);
    await page.reload();
    assert.equal(await page.locator(".passage-link.is-complete").count(), 0, "Corrupt storage does not break the reader");

    const blockedContext = await browser.newContext();
    await blockedContext.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new Error("storage unavailable"); };
      Storage.prototype.setItem = () => { throw new Error("storage unavailable"); };
    });
    const blockedPage = await blockedContext.newPage();
    blockedPage.on("pageerror", error => errors.push(error.message));
    await blockedPage.goto(base + "/#" + practice);
    await answer(0, true, blockedPage);
    assert.equal(await isComplete(passageLink(practice, blockedPage)), true, "Progress works in the current tab without storage");
    await blockedContext.close();
    assert.deepEqual(errors, []);
    console.log("Passed: correct-answer completion, gray styling without labels, partial progress, persistence, rereading, practice collections, passage navigation, and storage failures.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
