"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {build, OUTPUT} = require("./build-offline.cjs");

build({check: true});
const html = fs.readFileSync(OUTPUT, "utf8");
const original = fs.readFileSync(path.join(__dirname, "../dist/index.html"), "utf8");
assert.doesNotMatch(html, /<script\b[^>]*\bsrc=|<link\b[^>]*rel="stylesheet"/u);
assert.deepEqual([...html.matchAll(/<script data-source="([^"]+)"/gu)].map(match => match[1]),
  [...original.matchAll(/<script src="([^"]+)"/gu)].map(match => match[1]), "Keep the app's dependency order");
assert.equal([...html.matchAll(/url\("data:font\/woff2;base64,/gu)].length, 5);
assert.match(html, /SIL OPEN FONT LICENSE/u);
assert.doesNotMatch(html, /url\("fonts\//u);
console.log("PASS: current offline export, embedded CSS/scripts/fonts, dependency order and font licenses.");

async function browserChecks() {
  const {chromium} = require("playwright-core");
  const browser = await chromium.launch({headless: true,
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
  // Copy JUST the HTML to a new directory so sibling assets cannot hide failures.
  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "n2-offline-check-"));
  const moved = path.join(temporary, "index.html");
  fs.copyFileSync(OUTPUT, moved);
  try {
    for (const [width, height] of [[320, 740], [375, 812], [390, 844], [430, 932], [768, 1024], [812, 375], [1024, 768], [1440, 900]]) {
      const mobile = width < 900;
      const context = await browser.newContext({viewport: {width, height}, isMobile: mobile, hasTouch: mobile});
      await context.setOffline(true);
      const page = await context.newPage();
      const errors = [], requests = [], failures = [];
      page.on("pageerror", error => errors.push(error.message));
      page.on("request", request => requests.push(request.url()));
      page.on("requestfailed", request => failures.push(request.url()));
      await page.goto(pathToFileURL(moved).href + "#vocab-2500");
      await page.evaluate(() => document.fonts.ready);
      const quiz = page.locator("#vocab-2500");
      await quiz.waitFor({state: "visible"});
      assert.equal(await page.evaluate(() => N2_VOCAB_2500.entries.length), 2530);
      assert.equal(await quiz.evaluate(element => getComputedStyle(element).backgroundColor), "rgb(255, 252, 245)");
      assert.ok(await page.evaluate(() => document.fonts.check('16px "DM Sans"') && document.fonts.check('16px "Noto Serif JP"')));
      const fits = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1);
      assert.ok(await fits(), "Initial quiz fits " + width);
      await quiz.getByRole("button", {name: "NEW", exact: true}).click();
      const dialog = quiz.getByRole("dialog");
      await dialog.waitFor({state: "visible"});
      const bounds = await dialog.boundingBox();
      assert.ok(bounds.x >= 0 && bounds.y >= 0 && bounds.x + bounds.width <= width + 1 && bounds.y + bounds.height <= height + 1,
        "Setup fits " + width + "×" + height);
      await quiz.getByLabel("Quiz direction").selectOption("ja-kana");
      await quiz.getByLabel("Questions per round").selectOption("10");
      await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
      // Force a real kana-only question; test feedback and a saved checked answer.
      await page.evaluate(() => {
        const key = "n2-reading-room.vocab2500.session.v1";
        const saved = JSON.parse(localStorage.getItem(key));
        saved.round = Vocab2500Engine.createRound(N2_VOCAB_2500.entries, {direction: "ja-kana", size: "all", ids: ["v0021"]});
        saved.position = 0; saved.selected = null; saved.answers = [null];
        localStorage.setItem(key, JSON.stringify(saved));
      });
      await page.reload();
      assert.equal(await quiz.locator("#vocab-2500-prompt").textContent(), "ホームヘルパー");
      assert.deepEqual(await quiz.locator(".vocab-2500-option-text").evaluateAll(items => items.map(item => item.lang)), Array(4).fill("en"));
      assert.match(await quiz.locator(".vocab-2500-eyebrow").last().textContent(), /Japanese → English · Kana-only word/u);
      if (mobile) assert.equal(await quiz.locator(".quiz-keyboard-help").isVisible(), false, "Touch devices omit the keyboard hint");
      for (const button of await quiz.locator("button:visible").all()) {
        assert.ok((await button.boundingBox()).height >= 44, "Quiz buttons have a 44px touch target");
      }
      const correct = await page.evaluate(() => JSON.parse(localStorage.getItem("n2-reading-room.vocab2500.session.v1")).round.questions[0].correctIndex);
      await quiz.locator('input[name="vocab-2500-answer"]').nth(correct).check();
      await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
      assert.match(await quiz.locator("#vocab-2500-feedback-title").textContent(), /Correct!/u);
      assert.ok(await fits(), "Feedback fits " + width);
      await page.reload();
      await quiz.locator(".vocab-2500-feedback").waitFor();
      await quiz.getByRole("button", {name: "See results", exact: true}).click();
      assert.match(await quiz.locator(".vocab-2500-score").textContent(), /1\s*\/\s*1/u);
      assert.ok(await fits(), "Results fit " + width);
      await page.locator("#reading-link").click();
      await page.locator(".reading").waitFor({state: "visible"});
      assert.ok(await fits(), "Reading view fits " + width);
      await page.locator("#kanji-quiz-link").click();
      await page.locator("#kanji-quiz").waitFor({state: "visible"});
      await page.locator("#flashcards-link").click();
      await page.locator(".flashcards-page").waitFor({state: "visible"});
      assert.deepEqual(errors, [], "No JavaScript errors at " + width);
      assert.deepEqual(failures, [], "No failed requests at " + width);
      assert.ok(requests.every(url => url.startsWith("data:") || url.split("#")[0] === pathToFileURL(moved).href),
        "The copied file makes no external asset requests");
      await context.close();
    }
    console.log("PASS: isolated HTML, network offline, fonts, kana-only English choices, touch controls, reload, results and app navigation at 320–1440px and phone landscape.");
  } finally {
    await browser.close();
    assert.ok(path.resolve(temporary).startsWith(path.resolve(os.tmpdir()) + path.sep) && path.basename(temporary).startsWith("n2-offline-check-"));
    fs.rmSync(temporary, {recursive: true, force: true});
  }
}

if (process.argv.includes("--browser")) browserChecks().catch(error => { console.error(error); process.exitCode = 1; });
