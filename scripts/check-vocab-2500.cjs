"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const vm = require("node:vm");
const {pathToFileURL} = require("node:url");
const {ROOT, assemble, serialize, build} = require("./build-vocab-2500.cjs");
const RESOLVED = "<!-- vocab-2500-audit: resolved -->";

function checkTooling() {
  // Synthetic records live only in this test and a disposable OS-temp directory.
  const entries = Array.from({length: 6}, (_, offset) => ({
    id: "v" + String(offset + 1).padStart(4, "0"), sourceNumber: String(offset + 1),
    word: "合成試験" + offset, reading: "ごうせいしけん", meanings: ["synthetic meaning " + offset],
    meaningOrigin: "original-gloss", chapter: "Synthetic fixture", pdfPages: [offset + 1]
  }));
  const index = {sourceTitle: "SYNTHETIC VALIDATOR FIXTURE", pdfPageCount: 6,
    expectedEntryCount: 6, actualEntryCount: 6,
    entries: entries.map(({id, sourceNumber, chapter, pdfPages}) => ({id, sourceNumber, chapter, pdfPages}))};
  const batches = entries.map(entry => [entry]);
  const audits = entries.map(() => RESOLVED);
  const clone = value => structuredClone(value);
  const rejects = (change, pattern) => {
    const inputs = clone({index, batches, audits});
    change(inputs);
    assert.throws(() => assemble(inputs.index, inputs.batches, inputs.audits), pattern);
  };
  assert.equal(assemble(index, batches, audits).dataset.entries.length, 6);
  rejects(input => { input.batches[1][0] = input.batches[0][0]; }, /Duplicate ID/);
  rejects(input => { input.batches[5] = []; }, /nonempty/);
  rejects(input => {
    input.index.entries.push({id: "v0007", sourceNumber: "7", chapter: "Synthetic fixture", pdfPages: [6]});
    input.index.actualEntryCount = input.index.expectedEntryCount = 7;
  }, /Missing 1 source entries: v0007/);
  rejects(input => { input.batches[0][0].id = "v9999"; }, /unknown ID/);
  rejects(input => { delete input.batches[0][0].reading; }, /missing required/);
  rejects(input => { input.batches[0][0].reading = " "; }, /expected text/);
  rejects(input => { input.batches[0][0].word = "TODO"; }, /placeholder/);
  rejects(input => { input.batches[0][0].reading = "UNKNOWN"; }, /placeholder/);
  rejects(input => { input.batches[0][0].word = "<script>"; }, /HTML/);
  rejects(input => { input.batches[0][0].reading = "\ufffd"; }, /replacement/);
  rejects(input => { input.batches[0][0].meanings = []; }, /missing meanings/);
  rejects(input => { input.batches[0][0].meanings = ["TODO"]; }, /placeholder/);
  const unknownBatches = clone(batches);
  unknownBatches[0][0].meanings = ["unknown"];
  assert.deepEqual(assemble(index, unknownBatches, audits).dataset.entries[0].meanings, ["unknown"],
    "A verified English definition of unknown must not be treated as missing data");
  rejects(input => { input.batches[0][0].meanings = ["日本語だけ"]; }, /English gloss/);
  rejects(input => { input.batches[0][0].meaningOrigin = "outside-bank"; }, /meaningOrigin/);
  rejects(input => { input.batches[0][0].pdfPages = [0]; }, /1-based/);
  rejects(input => { input.batches[0][0].pdfPages = [7]; }, /1-based/);
  rejects(input => { input.batches[0][0].pdfPages = [1, 1]; }, /unique/);
  rejects(input => { input.batches[0][0].pdfPages = [2]; }, /differ from inventory/);
  rejects(input => { input.batches[0][0].chapter = "Wrong"; }, /metadata differs/);
  rejects(input => { input.audits[0] = "Status: awaiting scans"; }, /completed scan review/);
  rejects(input => { input.index.expectedEntryCount = 2500; }, /countDiscrepancyResolution/);
  rejects(input => { input.index.actualEntryCount = 7; }, /inventory length/);
  rejects(input => { input.index.entries[0].id = "v0002"; }, /sequential/);
  rejects(input => { input.batches[0][0].unresolved = "reading unclear"; }, /unknown field/);
  rejects(input => { [input.batches[0], input.batches[1]] = [input.batches[1], input.batches[0]]; }, /boundaries/);
  const duplicateBatches = clone(batches);
  duplicateBatches[1][0].word = duplicateBatches[0][0].word;
  const duplicates = assemble(index, duplicateBatches, audits);
  assert.equal(duplicates.dataset.entries.length, 6, "Separate senses must not be discarded");
  assert.deepEqual(duplicates.duplicates[0].ids, ["v0001", "v0002"]);
  const resolvedIndex = {...index, expectedEntryCount: 2500, countDiscrepancyResolution: "Synthetic count discrepancy resolved for test"};
  assert.equal(assemble(resolvedIndex, batches, audits).dataset.entries.length, 6);
  const context = vm.createContext({});
  const script = serialize(assemble(index, batches, audits).dataset);
  vm.runInContext(script, context);
  assert.equal(context.N2_VOCAB_2500.entries.length, 6, "Bank loads as a plain script without fetch or DOM");

  const temporary = fs.mkdtempSync(path.join(os.tmpdir(), "vocab-2500-check-"));
  try {
    const directory = path.join(temporary, "docs", "vocab-2500");
    fs.mkdirSync(path.join(directory, "batches"), {recursive: true});
    fs.writeFileSync(path.join(directory, "source-index.json"), JSON.stringify(index));
    for (let offset = 0; offset < 6; offset++) {
      const name = String(offset + 1).padStart(2, "0");
      fs.writeFileSync(path.join(directory, "batches", name + ".json"), JSON.stringify(batches[offset]));
      fs.writeFileSync(path.join(directory, "batches", name + "-audit.md"), audits[offset]);
    }
    const output = build({root: temporary}).output;
    assert.equal(fs.readFileSync(output, "utf8"), script);
    build({root: temporary, check: true});
    fs.writeFileSync(path.join(directory, "batches", "01.json"), "[]");
    assert.throws(() => build({root: temporary}), /nonempty/);
    assert.equal(fs.readFileSync(output, "utf8"), script, "A failed build preserves the existing production bank");
    fs.unlinkSync(path.join(directory, "source-index.json"));
    assert.throws(() => build({root: temporary}), /Source inputs are not ready/);
  } finally {
    const resolved = path.resolve(temporary);
    assert.ok(resolved.startsWith(path.resolve(os.tmpdir()) + path.sep) && path.basename(resolved).startsWith("vocab-2500-check-"));
    fs.rmSync(resolved, {recursive: true, force: true});
  }
  console.log("PASS: synthetic validator checks, script loading, duplicate preservation, and failed-build output preservation.");
}

function checkData() {
  const {dataset, duplicates} = build({check: true});
  const html = fs.readFileSync(path.join(ROOT, "dist", "index.html"), "utf8");
  const scripts = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"[^>]*>/gu)];
  let previous = -1;
  for (const file of ["vocab-2500-data.js", "vocab-2500-engine.js", "vocab-2500-quiz.js", "app.js"]) {
    const offset = scripts.findIndex(script => script[1] === file);
    assert.ok(offset > previous, file + " must load after its dependencies");
    assert.match(scripts[offset][0], /\bdefer\b/u, file + " must preserve deferred execution order");
    assert.doesNotMatch(scripts[offset][0], /\basync\b/u, file + " must not race its dependencies");
    previous = offset;
  }
  const context = vm.createContext({});
  for (const file of ["vocab-2500-data.js", "vocab-2500-engine.js"]) {
    const filename = path.join(ROOT, "dist", file);
    assert.ok(fs.existsSync(filename), "Pending dependency: " + file);
    vm.runInContext(fs.readFileSync(filename, "utf8"), context, {filename: file});
  }
  assert.equal(JSON.stringify(context.N2_VOCAB_2500), JSON.stringify(dataset));
  const engine = context.Vocab2500Engine;
  assert.ok(engine && typeof engine.createRound === "function", "Engine API is unavailable");
  for (const direction of ["ja-en", "en-ja"]) {
    const round = engine.createRound(context.N2_VOCAB_2500.entries, {direction, size: "all"});
    assert.equal(round.questions.length, dataset.entries.length, direction + ": every book entry must be usable as a prompt");
    assert.equal(new Set(round.questions.map(question => question.entryId)).size, dataset.entries.length);
    assert.ok(engine.validateRound(round, context.N2_VOCAB_2500.entries));
    assert.equal(engine.gradeRound(round, round.questions.map(question => question.correctIndex)).correct, dataset.entries.length);
  }
  console.log("PASS: current production bank; " + dataset.entries.length + " prompts in each direction; " + duplicates.length + " duplicate headword groups retained.");
}

async function checkBrowser(synthetic = false) {
  const {chromium} = require("playwright-core");
  const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";
  const browser = await chromium.launch({headless: true, executablePath: process.env.BROWSER_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
  try {
    // Also exercise file://: no JSON fetch and no dependence on a local server.
    for (const url of [base.replace(/#.*$/u, "") + "#vocab-2500", pathToFileURL(path.join(ROOT, "dist", "index.html")).href + "#vocab-2500"]) {
      if (synthetic && !fs.existsSync(path.join(ROOT, "dist", "vocab-2500-data.js"))) {
        const pending = await browser.newContext({viewport: {width: 320, height: 800}});
        try {
          const page = await pending.newPage();
          const errors = [];
          const failedAssets = [];
          page.on("pageerror", error => errors.push(error.message));
          page.on("response", response => { if (response.status() >= 400) failedAssets.push(response.url()); });
          await page.goto(url);
          await page.locator("#vocab-2500").waitFor({state: "visible"});
          assert.match(await page.locator(".vocab-2500-summary").textContent(), /not ready/u);
          assert.equal(await page.locator("#vocab-2500 input").count(), 0, "Missing source data cannot start a round");
          assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
          await page.locator("#reading-link").click();
          await page.locator(".workspace").waitFor({state: "visible"});
          assert.deepEqual(errors, [], "Pending-data route must not throw");
          assert.deepEqual(failedAssets, [], "Pending-data route must not load missing assets");
        } finally { await pending.close(); }
      }
      const context = await browser.newContext({viewport: {width: 320, height: 800}});
      try {
        if (synthetic) await context.addInitScript(() => {
          // Test-only injection: this bank never enters a production file.
          const fixture = {schemaVersion: 1, sourceTitle: "SYNTHETIC BROWSER TEST ONLY",
            entries: Array.from({length: 120}, (_, offset) => ({id: "synthetic-" + offset, sourceNumber: null,
              word: "架空試験語" + offset, reading: "かくうしけんご" + offset, meanings: ["synthetic meaning " + offset],
              meaningOrigin: "original-gloss", chapter: "SYNTHETIC", pdfPages: [offset + 1]}))};
          // Keep this mode synthetic even after a production bank is activated.
          Object.defineProperty(globalThis, "N2_VOCAB_2500", {configurable: true, get: () => fixture, set: () => {}});
        });
        const page = await context.newPage();
        const errors = [];
        const failedAssets = [];
        page.on("pageerror", error => errors.push(error.message));
        page.on("response", response => { if (response.status() >= 400) failedAssets.push(response.url()); });
        await page.goto(url);
        const quiz = page.locator("#vocab-2500");
        await quiz.waitFor({state: "visible"});
        if (!synthetic) {
          const count = await page.evaluate(() => N2_VOCAB_2500.entries.length);
          assert.equal(count, build({check: true}).dataset.entries.length);
          assert.match(await quiz.locator(".vocab-2500-summary").textContent(), /book entries/u,
            "The production bank must initialize without a not-ready message");
        }
        assert.equal(await page.locator(".workspace").isVisible(), false);
        assert.equal(await page.locator("#language-practice").isVisible(), false);
        assert.equal(await page.locator("#flashcards").isVisible(), false);
        assert.equal(await page.locator('#vocab-2500-link[aria-current="page"]').count(), 1);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Quiz must fit a 320px viewport");
        assert.deepEqual(await page.evaluate(() => [typeof Vocab2500Quiz.init, typeof Vocab2500Quiz.show, typeof Vocab2500Quiz.hide]), ["function", "function", "function"]);

        const sessionKey = "n2-reading-room.vocab2500.session.v1";
        const progressKey = "n2-reading-room.vocab2500.progress.v1";
        const session = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), sessionKey);
        const savedProgress = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), progressKey);
        const newButton = quiz.getByRole("button", {name: "NEW", exact: true});
        const setupDialog = quiz.getByRole("dialog", {name: "New quiz", exact: true});
        assert.equal(await setupDialog.isVisible(), false, "Setup stays hidden until NEW is clicked");
        assert.equal(await quiz.locator(".vocab-2500-question").count(), 0);
        await newButton.focus();
        await page.keyboard.press("Enter");
        assert.ok(await setupDialog.isVisible());
        assert.equal(await page.evaluate(() => document.activeElement.id), "vocab-2500-direction");
        assert.equal(await quiz.getByLabel("Quiz direction").inputValue(), "ja-en");
        assert.equal(await quiz.getByLabel("Questions per round").inputValue(), "100");
        assert.ok(await setupDialog.evaluate(dialog => dialog.scrollWidth <= dialog.clientWidth + 1), "Setup fits 320px");
        for (let index = 0; index < 6; index++) {
          await page.keyboard.press("Tab");
          assert.ok(await setupDialog.evaluate(dialog => dialog.contains(document.activeElement) || document.activeElement === document.body), "Tab never focuses background controls");
        }
        await quiz.getByLabel("Quiz direction").selectOption("en-ja");
        await quiz.getByLabel("Questions per round").selectOption("25");
        await quiz.getByRole("button", {name: "Cancel", exact: true}).click();
        assert.equal(await setupDialog.isVisible(), false);
        assert.equal(await session(), null, "Cancel does not create a round");
        assert.ok(await newButton.evaluate(button => button === document.activeElement), "Closing restores focus to NEW");
        await newButton.click();
        assert.equal(await quiz.getByLabel("Quiz direction").inputValue(), "ja-en", "Cancelled settings are discarded");
        assert.equal(await quiz.getByLabel("Questions per round").inputValue(), "100");
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        let saved = await session();
        assert.equal(await setupDialog.isVisible(), false, "Starting the quiz closes setup");
        assert.equal(await page.evaluate(() => document.activeElement.id), "vocab-2500-prompt");
        assert.equal(saved.round.questions.length, 100);
        assert.equal(new Set(saved.round.questions.map(question => question.entryId)).size, 100);
        assert.equal(await quiz.locator(".vocab-2500-entry").count(), 0, "No answer details before checking");
        assert.equal(await quiz.getByRole("button", {name: "Check answer", exact: true}).isEnabled(), false);
        const answer = async wrong => {
          const current = await session();
          const question = current.round.questions[current.position];
          const choice = wrong ? (question.correctIndex + 1) % 4 : question.correctIndex;
          const radio = quiz.getByRole("radio").nth(choice);
          await radio.focus();
          await page.keyboard.press("Space");
          const check = quiz.getByRole("button", {name: "Check answer", exact: true});
          await check.focus();
          await page.keyboard.press("Enter");
          await quiz.locator(".vocab-2500-feedback").waitFor({state: "visible"});
          assert.match(await quiz.locator(".vocab-2500-feedback-title").textContent(), wrong ? /Incorrect/u : /Correct!/u);
          assert.ok(await quiz.locator(".vocab-2500-source").isVisible());
          assert.equal(await quiz.getByRole("radio").first().isEnabled(), false);
          assert.equal(await page.evaluate(() => document.activeElement.id), "vocab-2500-feedback-title", "Feedback gets keyboard/screen-reader focus");
        };
        await answer(true);
        const firstMissed = saved.round.questions[0].entryId;
        await quiz.getByRole("button", {name: "Next question", exact: true}).click();
        await answer(false);
        const roundBeforeLeaving = await session();

        await newButton.click();
        await quiz.getByLabel("Quiz direction").selectOption("en-ja");
        await quiz.getByLabel("Questions per round").selectOption("10");
        await setupDialog.locator("h3").click();
        await page.keyboard.press("1");
        await page.keyboard.press("Enter");
        assert.deepEqual(await session(), roundBeforeLeaving, "Setup keyboard input cannot answer the active quiz");
        await quiz.getByRole("button", {name: "Cancel", exact: true}).focus();
        await page.keyboard.press("Tab");
        await page.keyboard.press("1");
        await page.keyboard.press("Enter");
        assert.deepEqual(await session(), roundBeforeLeaving, "Modal setup blocks shortcuts even when browser chrome has focus");
        await page.keyboard.press("Escape");
        assert.equal(await setupDialog.isVisible(), false);
        assert.deepEqual(await session(), roundBeforeLeaving, "Escape preserves the checked round");
        await newButton.click();
        await quiz.getByLabel("Questions per round").selectOption("25");
        await quiz.getByRole("button", {name: "Cancel", exact: true}).click();
        assert.deepEqual(await session(), roundBeforeLeaving, "Cancel preserves the checked round");

        await page.locator("#flashcards-link").click();
        await page.locator("#flashcards").waitFor({state: "visible"});
        assert.equal(await quiz.isVisible(), false);
        assert.equal(await page.locator("#reading-link").getAttribute("href"), "#vocab-2500", "Flashcards retain quiz return destination");
        await page.goBack();
        await quiz.waitFor({state: "visible"});
        assert.notEqual(await page.locator("#reading-link").getAttribute("href"), "#vocab-2500");
        await page.goForward();
        await page.locator("#flashcards").waitFor({state: "visible"});
        await page.locator("#vocab-2500-link").click();
        await quiz.waitFor({state: "visible"});
        await page.locator("#flashcards-link").click();
        await page.locator("#flashcards").waitFor({state: "visible"});
        await page.locator("#reading-link").click();
        await quiz.waitFor({state: "visible"});
        await page.locator("#reading-link").click();
        await page.locator(".workspace").waitFor({state: "visible"});
        assert.equal(await quiz.isVisible(), false, "Practice still leaves the quiz after returning from flashcards");
        await page.locator("#vocab-2500-link").click();
        await quiz.waitFor({state: "visible"});
        await page.reload();
        await quiz.waitFor({state: "visible"});
        assert.deepEqual(await session(), roundBeforeLeaving, "Leaving, history navigation and reload preserve a checked round");
        await quiz.getByRole("button", {name: "Next question", exact: true}).click();
        for (let offset = 2; offset < 100; offset++) {
          await answer(false);
          await quiz.getByRole("button", {name: offset === 99 ? "See results" : "Next question", exact: true}).click();
        }
        assert.equal(await quiz.locator(".vocab-2500-score").textContent(), "99 / 100");
        assert.equal(await quiz.locator(".vocab-2500-review-item").count(), 1);
        assert.equal((await savedProgress()).correctIds.length, 99);
        await quiz.getByRole("button", {name: "Retry missed (1)", exact: true}).click();
        saved = await session();
        assert.deepEqual(saved.round.questions.map(question => question.entryId), [firstMissed]);
        await answer(false);
        await quiz.getByRole("button", {name: "See results", exact: true}).click();
        assert.equal(await quiz.locator(".vocab-2500-score").textContent(), "1 / 1");
        const progressBeforeNew = await savedProgress();
        await newButton.click();
        assert.deepEqual(await savedProgress(), progressBeforeNew, "Opening setup retains cumulative correct entries");
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        assert.equal((await session()).answers.filter(answer => answer !== null).length, 0);
        assert.deepEqual(await savedProgress(), progressBeforeNew, "New round retains cumulative correct entries");
        for (const size of ["10", "25", "50", "100", "all"]) {
          await newButton.click();
          await quiz.getByLabel("Quiz direction").selectOption("en-ja");
          await quiz.getByLabel("Questions per round").selectOption(size);
          await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
          saved = await session();
          const count = await page.evaluate(() => N2_VOCAB_2500.entries.length);
          assert.equal(saved.round.direction, "en-ja");
          assert.equal(saved.round.questions.length, size === "all" ? count : Math.min(Number(size), count));
          assert.equal(new Set(saved.round.questions.map(question => question.entryId)).size, saved.round.questions.length);
          await page.reload();
          await quiz.waitFor({state: "visible"});
          assert.deepEqual(await session(), saved, "Every round size, including existing 10-word rounds, survives reload");
        }
        await answer(false);
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), "Reverse-mode feedback fits 320px");
        await page.locator("#reading-link").click();
        await page.locator(".workspace").waitFor({state: "visible"});
        assert.equal(await quiz.isVisible(), false);
        await page.locator('.study-navigation [data-subject="grammar"]').click();
        await page.locator("#language-practice").waitFor({state: "visible"});
        const practiceHash = await page.evaluate(() => location.hash);
        await page.locator("#vocab-2500-link").click();
        await quiz.waitFor({state: "visible"});
        // LanguagePractice.route() can open a panel without a hashchange event.
        await page.evaluate(hash => { history.replaceState(null, "", hash); LanguagePractice.route(); }, practiceHash);
        await page.locator("#language-practice").waitFor({state: "visible"});
        assert.equal(await quiz.isVisible(), false);
        await page.locator("#flashcards-link").click();
        await page.locator("#reading-link").click();
        await page.locator("#language-practice").waitFor({state: "visible"});
        assert.equal(await quiz.isVisible(), false);
        await page.locator("#vocab-2500-link").click();
        await quiz.waitFor({state: "visible"});
        await page.evaluate(key => {
          const saved = JSON.parse(localStorage.getItem(key));
          saved.datasetSignature = "stale-test-signature";
          localStorage.setItem(key, JSON.stringify(saved));
        }, sessionKey);
        await page.reload();
        await newButton.waitFor({state: "visible"});
        assert.match(await quiz.locator(".vocab-2500-notice").textContent(), /outdated|invalid/u);
        await page.evaluate(key => localStorage.setItem(key, "{invalid"), sessionKey);
        await page.reload();
        await newButton.waitFor({state: "visible"});
        await page.evaluate(() => Vocab2500Quiz.init());
        assert.equal(await page.locator("#vocab-2500").count(), 1, "init is idempotent");
        await page.evaluate(() => {
          Storage.prototype.setItem = function () { throw new Error("Synthetic quota failure"); };
        });
        await newButton.click();
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        await quiz.getByRole("radio").first().check();
        await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
        await quiz.locator(".vocab-2500-feedback").waitFor({state: "visible"});
        assert.match(await quiz.locator(".vocab-2500-notice").textContent(), /storage/u);
        await page.addInitScript(() => {
          Storage.prototype.getItem = function () { throw new Error("Synthetic storage access failure"); };
          Storage.prototype.setItem = function () { throw new Error("Synthetic storage access failure"); };
        });
        await page.reload();
        await newButton.click();
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        await quiz.getByRole("radio").first().check();
        await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
        await quiz.locator(".vocab-2500-feedback").waitFor({state: "visible"});
        assert.match(await quiz.locator(".vocab-2500-notice").textContent(), /storage/u);
        assert.deepEqual(errors, [], "No browser exceptions");
        assert.deepEqual(failedAssets, [], "Quiz dependencies and local assets must load successfully");
      } finally { await context.close(); }
    }
    console.log("PASS: " + (synthetic ? "SYNTHETIC bank; " : "reviewed bank; ") + "HTTP/file routes, both directions, all sizes, keyboard checking, results/retry, progress, reload/history, section transitions, stale/corrupt storage, save failure, and 320px layout.");
  } finally { await browser.close(); }
}

(async () => {
  const args = process.argv.slice(2);
  assert.ok(args.every(arg => ["--tooling-only", "--data-only", "--synthetic-browser"].includes(arg)) && args.length <= 1,
    "Usage: node scripts/check-vocab-2500.cjs [--tooling-only | --data-only | --synthetic-browser]");
  checkTooling();
  if (args.includes("--tooling-only")) return;
  if (args.includes("--synthetic-browser")) return checkBrowser(true);
  checkData();
  if (args.includes("--data-only")) return;
  await checkBrowser();
})().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
