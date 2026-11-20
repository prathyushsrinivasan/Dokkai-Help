"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {pathToFileURL} = require("node:url");
const root = path.join(__dirname, "..");
const sandbox = vm.createContext({});
for (const file of ["kanji-data.js", "kanji-engine.js"]) vm.runInContext(fs.readFileSync(path.join(root, "dist", file), "utf8"), sandbox);
const engine = sandbox.KanjiEngine, bank = sandbox.N2_KANJI.entries;
assert.equal(engine.normalize(" ｶﾞｯｺｳ　"), "がっこう");
assert.notEqual(engine.normalize("びよういん"), engine.normalize("びょういん"), "Small kana must matter");
assert.notEqual(engine.normalize("こうこ"), engine.normalize("こうこう"), "Long vowels must matter");
assert.ok(engine.grade({word:"学校",readings:["がっこう"]}, "reading", " ガッコウ "));
assert.ok(!engine.grade({word:"学校",readings:["がっこう"]}, "writing", "がっこう"));
for (let week = 1; week <= 8; week++) {
  for (let day = 1; day <= 6; day++) assert.ok(engine.filter(bank, {week:String(week),day:String(day)}).length, "Missing week " + week + " day " + day);
}
for (const entry of bank) {
  for (const direction of ["reading", "writing"]) {
    const options = engine.choices(entry, bank, direction, () => 0.37);
    assert.equal(options.length, 4);
    assert.equal(new Set(options.map(engine.normalize)).size, 4);
    assert.equal(options.filter(o => engine.grade(entry, direction, o)).length, 1, "Ambiguous choices for " + entry.word);
  }
}
console.log("Engine: all eight weeks, 48 study days, strict kana grading, and every word's choices verified.");
if (process.argv.includes("--data-only")) process.exit(0);
const {chromium} = require("playwright-core");
const storageKey = "n2-reading-room.soumatome-kanji.v1";
(async () => {
  const browser = await chromium.launch({executablePath:process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",headless:true});
  try {
    for (const base of [process.env.READING_ROOM_URL || "http://127.0.0.1:8000/", pathToFileURL(path.join(root,"dist/index.html")).href]) {
      const context = await browser.newContext({viewport:{width:1280,height:1000}});
      const page = await context.newPage(), errors = [];
      page.on("pageerror", e => errors.push(e.message));
      await page.goto(base + "#kanji-quiz");
      await page.locator("#kanji-quiz").waitFor({state:"visible"});
      assert.equal(await page.locator(".workspace").isVisible(), false);
      assert.equal(await page.locator("#kanji-quiz-link").getAttribute("aria-current"), "page");
      await page.getByRole("button",{name:"Start quiz",exact:true}).click();
      await page.getByRole("button",{name:"Check answer",exact:true}).click();
      assert.match(await page.locator("#kanji-validation").textContent(), /Choose an answer/);
      const state = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), storageKey);
      const current = await state();
      const entry = bank.find(e => e.id === current.round.questions[0].id);
      const wrong = current.round.questions[0].options.find(o => !engine.grade(entry,"reading",o));
      await page.locator(".kanji-choices input").filter({visible:true}).evaluateAll((inputs, value) => inputs.find(i => i.value === value).click(), wrong);
      await page.getByRole("button",{name:"Check answer",exact:true}).click();
      assert.equal(await page.locator(".kanji-feedback").getAttribute("data-result"), "incorrect");
      assert.match(await page.locator(".kanji-solution").textContent(), new RegExp(entry.word));
      await page.reload();
      assert.equal(await page.locator(".kanji-feedback").getAttribute("data-result"), "incorrect");
      await page.getByRole("button",{name:"Next question",exact:true}).click();
      await page.locator(".kanji-settings summary").click();
      await page.locator("#kanji-format").selectOption("input");
      await page.getByRole("button",{name:"Start a new round",exact:true}).click();
      await page.getByRole("button",{name:"Check answer",exact:true}).click();
      assert.match(await page.locator("#kanji-validation").textContent(), /Type your answer/);
      const typed = await state();
      const typedEntry = bank.find(e => e.id === typed.round.questions[0].id);
      const kana = typedEntry.readings[0].replace(/[ぁ-ゖ]/gu,c => String.fromCharCode(c.charCodeAt(0)+0x60));
      await page.locator("#kanji-answer").fill(" " + kana + " ");
      await page.locator("#kanji-answer").dispatchEvent("keydown", {key:"Enter",isComposing:true});
      assert.equal((await state()).round.answers[0], null, "IME confirmation must not grade");
      await page.reload();
      assert.equal(await page.locator("#kanji-answer").inputValue(), " " + kana + " ");
      await page.locator("#kanji-answer").press("Enter");
      assert.equal(await page.locator(".kanji-feedback").getAttribute("data-result"), "correct");
      await page.getByRole("button",{name:"Next question",exact:true}).click();
      await page.locator(".kanji-settings summary").click();
      await page.locator("#kanji-direction").selectOption("writing");
      await page.getByRole("button",{name:"Start a new round",exact:true}).click();
      const written = await state();
      await page.locator("#kanji-answer").fill(bank.find(e => e.id === written.round.questions[0].id).word);
      await page.locator("#kanji-answer").press("Enter");
      assert.equal(await page.locator(".kanji-feedback").getAttribute("data-result"), "correct");
      await page.locator("#flashcards-link").click();
      await page.locator("#flashcards").waitFor({state:"visible"});
      assert.equal(await page.locator("#kanji-quiz").isVisible(), false);
      assert.equal(await page.locator("#reading-link").getAttribute("href"), "#kanji-quiz");
      await page.locator("#reading-link").click();
      await page.locator("#kanji-quiz").waitFor({state:"visible"});
      assert.equal(await page.locator("#kanji-quiz").isVisible(), true);
      assert.notEqual(await page.locator("#reading-link").getAttribute("href"), "#kanji-quiz");
      await page.locator(".kanji-mock-link").click();
      await page.locator("#language-practice").waitFor({state:"visible"});
      assert.equal(await page.locator("#language-practice").isVisible(), true);
      await page.locator('.study-navigation [data-subject="kanji"]').click();
      await page.locator("#kanji-quiz").waitFor({state:"visible"});
      assert.equal(await page.locator("#kanji-quiz").isVisible(), true);
      await page.locator("#vocab-2500-link").click();
      await page.locator("#vocab-2500").waitFor({state:"visible"});
      assert.equal(await page.locator("#kanji-quiz").isVisible(), false);
      await page.locator("#kanji-quiz-link").click();
      await page.locator("#kanji-quiz").waitFor({state:"visible"});
      for (const width of [320,390,768,1440]) {
        await page.setViewportSize({width,height:1000});
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), "Overflow at " + width);
      }
      assert.deepEqual(errors, []);
      await context.close();
      console.log("Browser: " + (base.startsWith("file:") ? "file://" : "HTTP") + " choice/input grading, IME, persistence, navigation, and mobile widths passed.");
    }
    // A one-question persisted round exercises completion/retry without a random long run.
    const context = await browser.newContext();
    const page = await context.newPage();
    const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000/";
    await page.goto(base + "#kanji-quiz");
    await page.getByRole("button",{name:"Start quiz",exact:true}).click();
    await page.evaluate(key => {
      const saved = JSON.parse(localStorage.getItem(key));
      saved.round.questions = saved.round.questions.slice(0,1);
      saved.round.answers = [null];
      localStorage.setItem(key, JSON.stringify(saved));
    }, storageKey);
    await page.reload();
    await page.getByRole("button",{name:"Skip & reveal",exact:true}).click();
    await page.getByRole("button",{name:"See results",exact:true}).click();
    assert.match(await page.locator("#kanji-results").textContent(), /0 \/ 1/);
    await page.getByRole("button",{name:"Retry these 1 words",exact:true}).click();
    assert.match(await page.locator(".kanji-round-meta").textContent(), /Question 1 of 1/);
    await page.evaluate(key => localStorage.setItem(key, "{broken"), storageKey);
    await page.reload();
    await page.getByRole("button",{name:"Start quiz",exact:true}).click();
    await context.close();
    const blocked = await browser.newContext();
    await blocked.addInitScript(() => {
      for (const key of ["getItem", "setItem"]) Storage.prototype[key] = () => {throw new Error("Blocked storage");};
    });
    const blockedPage = await blocked.newPage();
    await blockedPage.goto(base + "#kanji-quiz");
    await blockedPage.getByRole("button",{name:"Start quiz",exact:true}).click();
    await blockedPage.getByRole("button",{name:"Skip & reveal",exact:true}).click();
    assert.match(await blockedPage.locator(".kanji-notice").textContent(), /storage is unavailable/);
    await blocked.close();
    console.log("Browser: results, missed-word retry, corrupt sessions, and unavailable storage passed.");
  } finally { await browser.close(); }
})().catch(error => {console.error(error);process.exitCode=1;});
