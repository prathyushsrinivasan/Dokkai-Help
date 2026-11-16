"use strict";

// Development-only browser checks; use the same setup as check-flashcards.cjs.
const assert = require("node:assert/strict");
const {chromium} = require("playwright-core");
const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true
  });
  try {
    const page = await browser.newPage({reducedMotion: "reduce"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(base);
    const word = page.locator(".reading .word").first();
    const cursor = locator => locator.evaluate(element => getComputedStyle(element).cursor);
    await word.hover();
    assert.equal(await cursor(word), "help");
    await page.keyboard.down("Alt");
    assert.equal(await cursor(word), "copy", "Alt changes the cursor without moving the mouse");
    const unannotated = page.locator(".reading .capture-word").first();
    await unannotated.hover();
    assert.equal(await cursor(unannotated), "copy", "Unannotated Japanese has the capture cursor too");
    await page.keyboard.up("Alt");
    assert.equal(await cursor(word), "help");
    await page.getByRole("button", {name: "Vocabulary hints"}).click();
    await word.hover();
    await page.keyboard.down("Alt");
    assert.equal(await cursor(word), "copy", "Capture cursor works with hints off");
    await page.keyboard.up("Alt");
    assert.equal(await cursor(word), "text");
    await page.keyboard.down("Alt");
    await page.evaluate(() => window.dispatchEvent(new Event("blur")));
    assert.equal(await cursor(word), "text", "Losing window focus clears the cursor mode");
    await page.keyboard.up("Alt");
    await page.getByRole("button", {name: "Vocabulary hints"}).click();

    const audit = await page.evaluate(() => {
      const failures = [];
      let passages = 0;
      let references = 0;
      for (const passage of Object.values(readingCollections).flatMap(value => value.items)) {
        select(passage, false);
        passages++;
        const segments = passage.blocks.flatMap(([kind, items]) => kind === "table" ? items.flat() : items);
        const expectedText = segments.map(segment => typeof segment === "string" ? segment : segment[0]).join("");
        const body = document.querySelector(".reading");
        if (!passage.missing && body.textContent !== expectedText) failures.push(passage.id + ": passage text changed");
        const expectedWords = segments.filter(Array.isArray).map(segment => [segment[0], segment[1], segment[2]]);
        const actualWords = [...body.querySelectorAll(".word")].map(word => [word.textContent, word.dataset.kana, word.dataset.meaning]);
        if (JSON.stringify(actualWords) !== JSON.stringify(expectedWords)) failures.push(passage.id + ": vocabulary changed");
        const marks = [...body.querySelectorAll(".question-reference")];
        references += marks.length;
        if (new Set(marks.map(mark => mark.id)).size !== marks.length) failures.push(passage.id + ": duplicate reference IDs");
        const links = [...document.querySelectorAll(".question-reference-link")];
        for (const link of links) {
          if (!body.contains(document.getElementById(link.getAttribute("aria-controls")))) failures.push(passage.id + ": broken reference link");
        }
        for (const number of Object.keys(QuestionReferences.targets[passage.id] || {})) {
          if (!marks.some(mark => mark.id.startsWith("question-reference-" + passage.id + "-" + number + "-"))) {
            failures.push(passage.id + " question " + number + ": missing reference");
          }
        }
        if (links.length !== marks.length) failures.push(passage.id + ": reference/link count differs");
      }
      return {failures, passages, references};
    });
    assert.deepEqual(audit.failures, []);

    await page.goto(base + "/#test-1-q11-1");
    assert.deepEqual(await page.locator('.question-reference[id*="-60-"]').evaluateAll(marks => marks.map(mark => mark.dataset.label)), ["①·1", "①·2"]);
    const link = page.locator('.question-reference-link[aria-controls$="-60-2"]');
    await link.click();
    const target = page.locator("#" + await link.getAttribute("aria-controls"));
    assert.equal(await target.evaluate(mark => document.activeElement === mark), true, "Reference link moves focus to the occurrence");
    assert.equal(await page.evaluate(() => location.hash), "#test-1-q11-1", "Reference links retain the passage route");
    const highlightedWord = target.locator(".word").first();
    await highlightedWord.hover();
    assert.equal(await page.locator("#gloss").isVisible(), true);
    const captured = await highlightedWord.textContent();
    await highlightedWord.click({modifiers: ["Alt"]});
    const cards = await page.evaluate(() => JSON.parse(localStorage.getItem("n2-reading-room.flashcards.v1")));
    assert.equal(cards[0].word, captured, "Reference badges do not become part of saved words");
    assert.ok(!cards[0].context.includes("①·2"), "Reference badges do not become part of saved contexts");
    await page.getByRole("button", {name: "Vocabulary hints"}).click();
    assert.equal(await target.isVisible(), true, "Question highlights stay visible without vocabulary hints");

    await page.goto(base + "/#test-4-q13");
    const sourceTarget = page.locator('[id="question-reference-test-4-q13-38-1"]');
    assert.equal(await page.locator('.question-reference[id*="-38-"]').count(), 1, "Existing source number disambiguates repeated pronouns");
    assert.equal(await sourceTarget.textContent(), "②これ");
    assert.equal(await sourceTarget.locator("[hidden]").textContent(), "②", "Original source number is preserved without a duplicate visual badge");
    await page.goto(base + "/#lookup-practice-44");
    assert.equal(await page.locator(".question-reference-placeholder").textContent(), "①");
    assert.equal(await page.locator(".question-reference-placeholder").evaluate(mark => getComputedStyle(mark, "::before").content), "none", "A numbered blank does not duplicate its source label");
    await page.goto(base + "/#medium-practice-28");
    assert.ok((await page.locator('.question-reference[id*="-1-"]').allTextContents()).every(text => text === "彼"), "Pronoun matches exclude 彼女");

    await page.setViewportSize({width: 390, height: 844});
    await page.goto(base + "/#short-practice-33");
    await page.locator(".question-reference-link").click();
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true, "Long references wrap on mobile");
    assert.deepEqual(errors, []);
    console.log("Passed: Alt cursor states, " + audit.passages + " passages, " + audit.references + " reference markers, question navigation, vocabulary capture, and mobile wrapping.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
