"use strict";

const assert = require("node:assert/strict");
const path = require("node:path");
const {pathToFileURL} = require("node:url");
const {chromium} = require("playwright-core");
const sessionKey = "n2-reading-room.vocab2500.session.v1";
const progressKey = "n2-reading-room.vocab2500.progress.v1";
const difficultKey = "n2-reading-room.vocab2500.difficult.v1";

(async () => {
  const browser = await chromium.launch({headless: true, executablePath: process.env.BROWSER_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
  try {
    const urls = [(process.env.READING_ROOM_URL || "http://127.0.0.1:8000/").replace(/#.*$/u, ""),
      pathToFileURL(path.join(__dirname, "../dist/index.html")).href];
    for (const base of urls) {
      const context = await browser.newContext({viewport: {width: 320, height: 800}});
      try {
        const page = await context.newPage();
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        const read = key => page.evaluate(key => JSON.parse(localStorage.getItem(key)), key);
        const session = () => read(sessionKey);
        const difficult = async () => (await read(difficultKey)).difficultIds;
        const quiz = page.locator("#vocab-2500");
        const toggle = quiz.locator(".vocab-2500-question .vocab-2500-difficult-toggle");
        const newRound = async (direction = "ja-en", size = "100") => {
          await quiz.getByRole("button", {name: "NEW", exact: true}).click();
          await quiz.getByLabel("Quiz direction").selectOption(direction);
          await quiz.getByLabel("Questions per round").selectOption(size);
          await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
          return session();
        };
        const checkRound = (saved, carried, baseCount = 100) => {
          const ids = saved.round.questions.map(question => question.entryId);
          assert.equal(ids.length, baseCount + carried.length);
          assert.equal(new Set(ids).size, ids.length);
          assert.equal(ids.filter(id => !carried.includes(id)).length, baseCount);
          for (const id of carried) assert.equal(ids.filter(value => value === id).length, 1);
        };
        const answerCorrectly = async () => {
          const saved = await session();
          await quiz.getByRole("radio").nth(saved.round.questions[saved.position].correctIndex).check();
          await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
          await quiz.locator(".vocab-2500-feedback").waitFor({state: "visible"});
        };
        await page.goto(base + "#vocab-2500");
        await quiz.getByRole("button", {name: "NEW", exact: true}).click();
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        const original = await session();
        const first = original.round.questions[0].entryId;
        assert.equal(original.round.questions.length, 100);
        await quiz.getByRole("radio").nth(1).check();
        const selectionBeforeMark = await session();
        await toggle.focus();
        await page.keyboard.press("Enter");
        assert.equal(await toggle.getAttribute("aria-pressed"), "true");
        assert.deepEqual(await session(), selectionBeforeMark, "Marking keeps the round, selection and answers unchanged");
        assert.deepEqual(await difficult(), [first]);
        await answerCorrectly();
        assert.deepEqual(await difficult(), [first], "Correct answers keep the difficult mark");
        const checked = await session();
        await page.reload();
        await quiz.waitFor({state: "visible"});
        assert.deepEqual(await session(), checked);
        assert.deepEqual(await difficult(), [first]);
        assert.equal(await toggle.getAttribute("aria-pressed"), "true");
        await page.locator("#flashcards-link").click();
        await page.locator("#reading-link").click();
        await quiz.waitFor({state: "visible"});
        assert.deepEqual(await session(), checked, "Navigation preserves the checked round and difficult words");
        let saved = await newRound();
        checkRound(saved, [first]);
        if (saved.round.questions[0].entryId === first) {
          await answerCorrectly();
          await quiz.getByRole("button", {name: "Next question", exact: true}).click();
          saved = await session();
        }
        const second = saved.round.questions[saved.position].entryId;
        assert.notEqual(second, first);
        await toggle.click();
        assert.deepEqual(await difficult(), [first, second]);
        for (const direction of ["ja-en", "en-ja"]) {
          saved = await newRound(direction);
          checkRound(saved, [first, second]);
          assert.equal(saved.round.direction, direction);
          await page.reload();
          await quiz.waitFor({state: "visible"});
          assert.deepEqual(await session(), saved, "Expanded rounds retain their order on reload");
          assert.deepEqual(await difficult(), [first, second]);
        }
        saved = await newRound("en-ja", "10");
        checkRound(saved, [first, second], 10);
        saved = await newRound("en-ja", "all");
        assert.equal(saved.round.questions.length, await page.evaluate(() => N2_VOCAB_2500.entries.length));
        assert.equal(new Set(saved.round.questions.map(question => question.entryId)).size, saved.round.questions.length);

        const progressBeforeUnmark = await read(progressKey);
        await quiz.locator(".vocab-2500-difficult-library > summary").click();
        await quiz.locator(".vocab-2500-difficult-item button").filter({hasText: "Unmark 難"}).first().click();
        assert.deepEqual(await difficult(), [second]);
        assert.deepEqual(await read(progressKey), progressBeforeUnmark);
        assert.deepEqual(await session(), saved, "Unmarking does not alter an active round");
        assert.equal(await quiz.locator(".vocab-2500-difficult-library").getAttribute("open"), "");
        assert.equal(await page.evaluate(() => document.activeElement === document.querySelector(".vocab-2500-difficult-library > summary")), true);
        saved = await newRound();
        checkRound(saved, [second]);

        // Resume a completed expanded round with all answers wrong. The retry
        // must include every missed word, even when the count exceeds 100.
        const missedIds = saved.round.questions.map(question => question.entryId);
        const outside = await page.evaluate(ids => N2_VOCAB_2500.entries.find(entry => !ids.includes(entry.id)).id, missedIds);
        await page.evaluate(({sessionKey, difficultKey, outside}) => {
          const saved = JSON.parse(localStorage.getItem(sessionKey));
          saved.answers = saved.round.questions.map(question => (question.correctIndex + 1) % 4);
          saved.position = saved.answers.length;
          saved.selected = null;
          localStorage.setItem(sessionKey, JSON.stringify(saved));
          const difficult = JSON.parse(localStorage.getItem(difficultKey));
          difficult.difficultIds.push(outside);
          localStorage.setItem(difficultKey, JSON.stringify(difficult));
        }, {sessionKey, difficultKey, outside});
        await page.reload();
        await quiz.getByRole("button", {name: "Retry missed (101)", exact: true}).click();
        saved = await session();
        assert.deepEqual(saved.round.questions.map(question => question.entryId).sort(), missedIds.slice().sort(),
          "Retry includes all 101 missed words and does not add unrelated difficult words");
        assert.deepEqual(await difficult(), [second, outside]);

        await page.evaluate(sessionKey => {
          const saved = JSON.parse(localStorage.getItem(sessionKey));
          saved.answers = saved.round.questions.map(question => question.correctIndex);
          saved.position = saved.answers.length;
          saved.selected = null;
          localStorage.setItem(sessionKey, JSON.stringify(saved));
        }, sessionKey);
        await page.reload();
        await newRound();
        checkRound(await session(), [second, outside]);
        assert.deepEqual(await difficult(), [second, outside], "Even a perfect round does not clear marks");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));

        const beforeInvalid = await session();
        const progressBeforeInvalid = await read(progressKey);
        await page.evaluate(key => {
          const saved = JSON.parse(localStorage.getItem(key));
          saved.difficultIds = ["nonexistent-entry"];
          localStorage.setItem(key, JSON.stringify(saved));
        }, difficultKey);
        await page.reload();
        await quiz.waitFor({state: "visible"});
        assert.match(await quiz.locator(".vocab-2500-notice").textContent(), /difficult words.*reset/u);
        assert.deepEqual(await session(), beforeInvalid, "Invalid difficult storage preserves the active round");
        assert.deepEqual(await read(progressKey), progressBeforeInvalid);
        assert.equal(await toggle.getAttribute("aria-pressed"), "false");
        await page.evaluate(key => {
          const setItem = Storage.prototype.setItem;
          Storage.prototype.setItem = function (name, value) {
            if (name === key) throw new Error("Synthetic difficult-word save failure");
            return setItem.call(this, name, value);
          };
        }, difficultKey);
        await toggle.click();
        assert.equal(await toggle.getAttribute("aria-pressed"), "true");
        assert.match(await quiz.locator(".vocab-2500-notice").textContent(), /storage/u);
        const inMemoryId = (await session()).round.questions[0].entryId;
        checkRound(await newRound(), [inMemoryId]);
        assert.deepEqual(errors, []);
      } finally { await context.close(); }

      const unavailable = await browser.newContext({viewport: {width: 320, height: 800}});
      try {
        await unavailable.addInitScript(() => {
          Storage.prototype.getItem = Storage.prototype.setItem = function () { throw new Error("Synthetic unavailable storage"); };
        });
        const page = await unavailable.newPage();
        await page.goto(base + "#vocab-2500");
        const quiz = page.locator("#vocab-2500");
        await quiz.getByRole("button", {name: "NEW", exact: true}).click();
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        await quiz.locator(".vocab-2500-difficult-toggle").click();
        await quiz.getByRole("button", {name: "NEW", exact: true}).click();
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        assert.equal(await quiz.locator(".vocab-2500-round-progress").getAttribute("max"), "101");
        assert.match(await quiz.locator(".vocab-2500-notice").textContent(), /storage/u);
      } finally { await unavailable.close(); }
      console.log("PASS: " + base + " difficult marking, 100 + marked rounds, both directions, all-entry deduplication, reload/navigation, unmarking, expanded retries, and storage failures.");
    }
  } finally { await browser.close(); }
})().catch(error => { console.error(error.stack || error.message); process.exitCode = 1; });
