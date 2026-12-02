"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {pathToFileURL} = require("node:url");
const dist = path.join(__dirname, "..", "dist");
const context = vm.createContext({});
for (const name of ["passages", "july-tests", "practice", "medium-practice", "remaining-practice", "questions", "workbook-additions", "passage-vocab-engine"]) {
  vm.runInContext(fs.readFileSync(path.join(dist, name + ".js"), "utf8"), context, {filename: name + ".js"});
}
const engine = context.PassageVocabEngine;
const passages = vm.runInContext("[...PASSAGES, ...PRACTICE, ...MEDIUM_PRACTICE, ...REMAINING_PRACTICE]", context);
const bank = engine.createBank(passages);
const normalizeKana = text => text.normalize("NFKC").replace(/[ァ-ヶ]/gu, char => String.fromCharCode(char.charCodeAt(0) - 0x60));
let seed = 2026;
const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 0x100000000);
let questionCount = 0;
for (const passage of passages) {
  const annotations = passage.blocks.flatMap(([kind, segments]) => (kind === "table" ? segments.flat() : segments).filter(Array.isArray));
  const expected = new Set(annotations.map(([word, kana]) => word + "\t" + kana));
  assert.equal(engine.extract(passage).length, expected.size, passage.id + ": include table cells and notes");
  for (const mode of ["reading", "english"]) {
    const round = engine.createRound(passage, bank, mode, random);
    assert.equal(round.length, expected.size, passage.id + ": no omitted words");
    assert.equal(new Set(round.map(question => question.entry.key)).size, expected.size);
    for (const question of round) {
      questionCount++;
      const label = passage.id + " / " + question.entry.word + " / " + mode;
      assert.equal(question.options.length, 4, label);
      assert.equal(new Set(question.options).size, 4, label + ": distinct choices");
      assert.ok(question.correctIndex >= 0 && question.correctIndex < 4, label + ": one correct answer");
      const hasKanji = /[\p{Script=Han}々]/u.test(question.entry.word);
      assert.equal(question.type, mode === "reading" && hasKanji ? "reading" : "english", label + ": kana words test English");
      const answer = question.options[question.correctIndex];
      if (question.type === "reading") {
        assert.equal(answer, normalizeKana(question.entry.kana), label);
        const suffix = normalizeKana(question.entry.word.match(/[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u)?.[0] || "");
        if (suffix && answer.endsWith(suffix)) assert.ok(question.options.every(option => option.endsWith(suffix)), label + ": preserve okurigana");
        const accepted = bank.readings.get(question.entry.word.normalize("NFKC").toLowerCase());
        assert.ok(question.options.every((option, index) => index === question.correctIndex || !accepted.has(option)), label + ": no alternate correct readings");
      } else {
        assert.equal(answer, question.entry.english, label);
        if (/^to\s/.test(answer)) assert.ok(question.options.every(option => /^to\s/.test(option)), label + ": all verb meanings");
        const targetParts = bank.byKey.get(question.entry.key).parts;
        for (const option of question.options.filter((_, i) => i !== question.correctIndex)) {
          const parts = option.toLowerCase().replace(/\([^)]*\)/g, "").split(/\s*[/;]\s*|\s+or\s+/)
            .map(part => part.replace(/^(?:to|an?|the)\s+/, "").trim()).filter(Boolean);
          assert.ok(parts.every(part => !targetParts.has(part)), label + ": no synonymous glosses");
        }
      }
    }
  }
}
const synthetic = {blocks: [["p", [["逃げる", "にげる", "to escape"], ["先生", "せんせい", "teacher"], ["カタカナ", "かたかな", "katakana"]]]]};
const examples = engine.createRound(synthetic, engine.createBank([...passages, synthetic]), "reading", random);
assert.ok(examples.find(question => question.entry.word === "逃げる").options.every(option => option.endsWith("げる")));
assert.deepEqual([...examples.find(question => question.entry.word === "先生").options].sort(), ["せんせい", "ぜんせい", "せんぜい", "ぜんぜい"].sort());
assert.equal(examples.find(question => question.entry.word === "カタカナ").type, "english");
console.log("Passed: " + passages.length + " passages, " + questionCount + " questions across both modes, complete coverage, unique choices, kana routing, suffixes, and close readings.");

async function browserChecks() {
  const {chromium} = require("playwright-core");
  const browser = await chromium.launch({executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe", headless: true});
  try {
    const page = await browser.newPage({reducedMotion: "reduce"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.goto(process.env.READING_ROOM_URL || "http://127.0.0.1:8000");
    const panel = page.locator(".passage-vocab");
    const launch = page.locator(".passage-vocab-launch");
    assert.equal(await panel.isVisible(), false, "Quiz hidden before clicking");
    const audit = await page.evaluate(() => {
      let count = 0;
      for (const {items} of Object.values(readingCollections)) for (const passage of items) {
        select(passage, false);
        const words = new Set([...document.querySelectorAll(".reading .word")].map(word => word.textContent + "\t" + word.dataset.kana));
        if (words.size !== PassageVocabEngine.extract(passage).length || !document.querySelector(".passage-vocab").hidden ||
            !document.querySelector(".passage-vocab-launch").textContent.includes(words.size + " words")) throw new Error(passage.id + ": integration mismatch");
        const tools = document.querySelector(".reader-header .tools");
        if (!tools.lastElementChild.matches(".passage-vocab-launch") || !tools.lastElementChild.previousElementSibling.matches(".reading-tour-start")) {
          throw new Error(passage.id + ": vocabulary quiz must be the last toolbar button, after the reading simulation");
        }
        count++;
      }
      select(PASSAGES[0], false);
      return count;
    });
    assert.equal(audit, 179);
    const originalProgress = await page.evaluate(() => localStorage.getItem("n2-reading-room.progress.v1"));
    await page.locator(".reading-tour-start").click();
    assert.equal(await page.locator(".reading-tour").getAttribute("data-paused"), "false");
    await launch.click();
    assert.equal(await page.locator(".reading-tour").getAttribute("data-paused"), "true", "Opening a quiz pauses automatic reading and scrolling");
    await panel.getByRole("button", {name: "Close quiz", exact: true}).click();
    await page.getByRole("button", {name: "Close simulation", exact: true}).first().click();
    await page.getByRole("button", {name: "Vocabulary hints", exact: true}).click();
    await launch.click();
    assert.equal(await panel.isVisible(), true, "Available with hints disabled");
    assert.equal(await launch.getAttribute("aria-expanded"), "true");
    await panel.getByRole("button", {name: "Check answer", exact: true}).click();
    assert.match(await panel.locator(".answer-feedback").textContent(), /Choose an option/);
    assert.equal(await panel.locator(".passage-vocab-explanation").isVisible(), false);
    const wordCount = await page.evaluate(() => PassageVocabEngine.extract(current).length);
    async function correctIndex() {
      return page.evaluate(() => {
        const entry = PassageVocabEngine.extract(current).find(entry => entry.word === document.querySelector(".passage-vocab legend").textContent);
        const isReading = document.querySelector(".passage-vocab-instruction").textContent.includes("kana");
        const expected = isReading ? entry.kana.normalize("NFKC").replace(/[ァ-ヶ]/gu, char => String.fromCharCode(char.charCodeAt(0) - 0x60)) : entry.english;
        return [...document.querySelectorAll(".passage-vocab .answer-option")].findIndex(label => label.lastElementChild.textContent === expected);
      });
    }
    for (let index = 0; index < wordCount; index++) {
      let answer = await correctIndex();
      assert.ok(answer >= 0);
      if (index === 0) answer = (answer + 1) % 4;
      await panel.locator("input").nth(answer).check();
      await panel.getByRole("button", {name: "Check answer", exact: true}).click();
      assert.equal(await panel.locator("input:disabled").count(), 4, "Answers lock after checking");
      assert.equal(await panel.locator(".passage-vocab-explanation").isVisible(), true);
      if (index === 0) {
        await panel.getByRole("button", {name: "Close quiz", exact: true}).click();
        assert.equal(await panel.isVisible(), false);
        assert.equal(await launch.evaluate(element => element === document.activeElement), true);
        await launch.click();
        assert.equal(await panel.locator("input:disabled").count(), 4, "Reopening preserves state");
      }
      await panel.getByRole("button", {name: index + 1 === wordCount ? "See results" : "Next word", exact: true}).click();
    }
    assert.equal(await panel.locator(".passage-vocab-summary").textContent(), (wordCount - 1) + " / " + wordCount + " correct");
    await panel.getByRole("button", {name: "Retry missed words", exact: true}).click();
    assert.match(await panel.locator(".passage-vocab-progress").textContent(), /Word 1 of 1/);
    await panel.locator("input").nth(await correctIndex()).check();
    await panel.getByRole("button", {name: "Check answer", exact: true}).click();
    await panel.getByRole("button", {name: "See results", exact: true}).click();
    assert.equal(await panel.locator(".passage-vocab-summary").textContent(), "1 / 1 correct");
    assert.equal(await panel.getByRole("button", {name: "Retry missed words", exact: true}).count(), 0);
    await panel.locator("select").selectOption("english");
    assert.match(await panel.locator(".passage-vocab-progress").textContent(), new RegExp("Word 1 of " + wordCount));
    assert.equal(await panel.locator(".passage-vocab-instruction").textContent(), "Choose the English meaning.");
    assert.equal(await page.evaluate(() => localStorage.getItem("n2-reading-room.progress.v1")), originalProgress, "Reading progress unaffected");
    for (const width of [320, 390, 768, 1440]) {
      await page.setViewportSize({width, height: 900});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "No horizontal overflow at " + width);
    }
    await page.setViewportSize({width: 390, height: 844});
    await panel.scrollIntoViewIfNeeded();
    await page.screenshot({path: path.join(process.env.TEMP || dist, "passage-vocab-mobile.png")});
    await panel.locator("select").focus();
    await page.keyboard.press("Escape");
    assert.equal(await panel.isVisible(), false);
    await page.getByRole("button", {name: "Next passage", exact: false}).click();
    assert.equal(await panel.isVisible(), false, "Changing passages leaves the quiz hidden");
    await launch.click();
    assert.match(await panel.locator(".passage-vocab-progress").textContent(), /Word 1 of/);
    await page.goto(pathToFileURL(path.join(dist, "index.html")).href);
    assert.equal(await panel.isVisible(), false, "Direct file access starts hidden");
    await launch.click();
    assert.equal(await panel.locator("input").count(), 4, "No HTTP server required");
    assert.deepEqual(errors, []);
    console.log("Passed browser checks: all 179 passages, opt-in opening, scoring, retry, modes, keyboard, paused simulation, preserved progress, mobile layout, and file://.");
  } finally { await browser.close(); }
}
if (process.argv.includes("--browser")) browserChecks().catch(error => { console.error(error); process.exitCode = 1; });
