"use strict";

// Development-only checks; uses the browser setup from check-flashcards.cjs.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {pathToFileURL} = require("node:url");
const {chromium} = require("playwright-core");
const base = process.env.READING_ROOM_URL || "http://127.0.0.1:8000";
const dist = path.join(__dirname, "..", "dist");
const context = vm.createContext({});
for (const name of ["passages", "july-tests", "practice", "medium-practice", "remaining-practice", "questions", "workbook-additions", "question-references", "reading-tour-planner", "reading-tour-data"]) {
  vm.runInContext(fs.readFileSync(path.join(dist, name + ".js"), "utf8"), context);
}
const data = JSON.parse(vm.runInContext("JSON.stringify({passages: [...PASSAGES, ...PRACTICE, ...MEDIUM_PRACTICE, ...REMAINING_PRACTICE], questions: STUDY_QUESTIONS, tours: READING_TOURS})", context));
const expected = data.passages;
assert.deepEqual(Object.keys(data.tours).sort(), expected.map(passage => passage.id).sort());
let questionCount = 0;
for (const passage of expected) {
  const tour = data.tours[passage.id];
  assert.deepEqual(tour.questions.map(item => item.number), data.questions[passage.id].map(question => question.number));
  for (const step of [...tour.reads, ...tour.questions]) {
    assert.ok(step.read && step.think && step.decision);
    assert.ok(Number.isInteger(step.seconds) && step.seconds > 0);
    assert.ok(step.blocks.length && step.blocks.every(index => passage.blocks[index] && passage.blocks[index][0] !== "note"));
  }
  for (const item of tour.questions) {
    const question = data.questions[passage.id].find(question => question.number === item.number);
    assert.ok(item.review.startsWith("Option " + question.answer + " "));
    questionCount++;
  }
}
assert.equal(expected.length, 179);
assert.equal(questionCount, 276);
const playback = process.argv.includes("--tables") ? expected.filter(passage => passage.blocks.some(([kind]) => kind === "table")) : expected;

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
    headless: true
  });
  try {
    const page = await browser.newPage({viewport: {width: 1440, height: 1000}, reducedMotion: "reduce"});
    const errors = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.clock.install();
    await page.clock.pauseAt(new Date(Date.now() + 1000));
    const panel = page.locator(".reading-tour");
    const timer = panel.locator('[role="timer"]');
    const snapshot = () => page.evaluate(() => ({
      progress: localStorage.getItem("n2-reading-room.progress.v1"),
      correct: [...correctQuestions],
      text: document.querySelector(".reading").textContent,
      words: [...document.querySelectorAll(".reading .word, .reading .capture-word")].map(word => [word.textContent, word.dataset.kana, word.dataset.meaning]),
      forms: [...document.querySelectorAll(".question-card")].map(card => ({
        checked: [...card.querySelectorAll("input")].map(input => [input.checked, input.disabled]),
        checkDisabled: card.querySelector(".check-answer").disabled,
        open: card.querySelector(".answer-solution").open,
        hidden: card.querySelector(".answer-solution").hidden,
        feedback: card.querySelector(".answer-feedback").textContent,
        result: card.querySelector(".answer-feedback").dataset.result,
        classes: [...card.querySelectorAll(".answer-option")].map(label => label.className)
      }))
    }));
    let visitedCues = 0;
    let verified = 0;
    const timedSamples = new Set(["test-1-q10-1", "test-1-q12", "test-2-q11-1", "test-2-q13", "test-3-q14", "test-4-q9", "test-5-q14", "lookup-practice-example-27", "lookup-practice-example-33"].filter(id => playback.some(passage => passage.id === id)));
    let timedVerified = 0;
    await page.goto(base);
    for (const passage of playback) {
      await page.evaluate(id => select(Object.values(readingCollections).flatMap(value => value.items).find(passage => passage.id === id), false), passage.id);
      // Begin with a real user draft and checked feedback to test full restoration.
      const wrong = data.questions[passage.id][0].answer % 4 + 1;
      await page.locator(".question-card").first().locator('input[value="' + wrong + '"]').check();
      await page.locator(".check-answer").first().click();
      await page.clock.runFor(1);
      const original = await snapshot();
      await page.getByRole("button", {name: "Watch reading simulation", exact: true}).click();
      await panel.getByLabel("Playback speed", {exact: true}).selectOption("8");
      assert.equal(await page.locator(".answer-evidence.is-revealed").count(), 0);
      assert.equal(await page.locator(".question-card input:not(:disabled)").count(), 0);
      assert.equal(await panel.getByRole("button", {name: /Next|Skip|Your attempt/}).count(), 0);
      await page.evaluate(() => {
        const panel = document.querySelector(".reading-tour");
        const original = document.querySelector(".reading").textContent;
        const audit = window.simulationAudit = {kinds: [], cues: [], failures: [], scrolls: [], chosen: new Set(), reviewed: new Set(), notes: false, firstQuestionSource: []};
        const observe = () => {
          const kind = panel.dataset.kind;
          const current = panel.dataset.cue;
          audit.kinds.push(kind);
          audit.cues.push(current);
          audit.scrolls.push(window.scrollY);
          if (document.querySelector(".reading").textContent !== original) audit.failures.push("source text changed");
          if (kind !== "recap") {
            const normalize = text => text.replace(/\s/g, "");
            const actual = [...document.querySelectorAll(".tour-current-text")].map(mark => mark.textContent).join("");
            if (normalize(actual) !== normalize(panel.querySelector(".tour-current-quote").textContent)) audit.failures.push("highlight does not match current reading");
            if (document.querySelectorAll(".tour-focus").length !== 1) audit.failures.push("more than one current reading area");
          }
          if (kind === "unknown" && document.querySelector(".reading .note.tour-focus")) audit.notes = true;
          if (!audit.chosen.size && ["locate", "read"].includes(kind) && document.querySelector(".reading .tour-focus")) audit.firstQuestionSource.push(panel.querySelector(".tour-current-quote").textContent);
          if (kind === "choose") audit.chosen.add(panel.querySelector(".tour-step-title").textContent.match(/Question (\d+)/)[1]);
          if (kind === "review") audit.reviewed.add(panel.querySelector(".tour-step-title").textContent.match(/Question (\d+)/)[1]);
        };
        window.auditObserver = new MutationObserver(observe);
        auditObserver.observe(panel, {attributes: true, attributeFilter: ["data-cue"]});
        observe();
      });
      const seconds = Number(await panel.locator(".tour-position").getAttribute("max"));
      // Clock acceleration never asks the viewer to advance/answer. Detailed
      // timer runs cover every reading format; the full-bank sweep additionally
      // checks delayed-tick catch-up, completion, and restoration on every entry.
      const timed = timedSamples.has(passage.id);
      if (timed) {
        await page.clock.runFor(Math.ceil(seconds * 1000 / 8) + 200);
        timedVerified++;
      } else {
        await page.clock.fastForward(Math.ceil(seconds * 1000 / 8 / 3));
        await page.clock.fastForward(Math.ceil(seconds * 1000 / 8) + 200);
      }
      assert.equal(await panel.getAttribute("data-complete"), "true", "Playback finishes without a choice or Next button");
      assert.equal(await panel.getAttribute("data-kind"), "recap");
      const audit = await page.evaluate(() => ({
        ...simulationAudit,
        chosen: [...simulationAudit.chosen],
        reviewed: [...simulationAudit.reviewed]
      }));
      assert.deepEqual(audit.failures, []);
      if (timed) {
        for (const kind of ["preview", "read", "decision", "question", "locate", "compare", "choose", "review", "recap"]) assert.ok(audit.kinds.includes(kind), passage.id + ": missing " + kind);
        if (data.tours[passage.id].reads.some(step => step.unknown)) assert.ok(audit.kinds.includes("unknown"), passage.id + ": unknown-word decision missing");
        if (data.questions[passage.id].some(question => question.table)) assert.ok(audit.kinds.includes("conditions"), passage.id + ": question table not read");
        assert.equal(audit.chosen.length, data.questions[passage.id].length, passage.id);
        assert.equal(audit.reviewed.length, data.questions[passage.id].length, passage.id);
      }
      if (timed) assert.ok(new Set(audit.scrolls.map(value => Math.round(value / 50))).size > 1, passage.id + ": camera hops around the page");
      if (timed && passage.id === "test-2-q13") assert.equal(audit.notes, true, "Simulation visits a printed vocabulary note");
      if (timed && passage.id === "test-5-q14") {
        const read = audit.firstQuestionSource.join("");
        assert.ok(read.includes("30分以内") && read.includes("1,000円以内") && read.includes("2種類以上"), "Eligibility simulation reads all recipe requirements before choosing");
      }
      if (timed && passage.id === "lookup-practice-example-27") {
        const read = audit.firstQuestionSource.join("");
        assert.ok(read.includes("e-Shop") && read.includes("家電のKY") && read.includes("Powerでんき") && read.includes("denkiyasan"), "Shopping simulation checks every named candidate's source row");
      }
      verified++;
      if (verified % 20 === 0 || verified === playback.length) console.log("Verified automatic playback: " + verified + "/" + playback.length + " passages, most recently " + passage.id + ".");
      visitedCues += new Set(audit.cues).size;
      assert.equal(await page.locator(".tour-simulated-choice").count(), data.questions[passage.id].length);
      assert.equal(await page.locator(".tour-simulated-rejected").count(), data.questions[passage.id].length * 3);
      assert.equal(await page.locator(".answer-solution[open]:not([hidden])").count(), data.questions[passage.id].length);
      const after = await snapshot();
      assert.equal(after.progress, original.progress, "Watching never records correct progress");
      assert.deepEqual(after.correct, original.correct);
      assert.equal(after.text, original.text);
      assert.deepEqual(after.words, original.words);
      await page.evaluate(() => auditObserver.disconnect());
      await panel.getByRole("button", {name: "Close simulation", exact: true}).click();
      await page.clock.runFor(1);
      assert.deepEqual(await snapshot(), original, "Closing restores drafts, feedback, open answers, vocabulary, and progress");
      assert.equal(await page.locator(".tour-text, .tour-current-text, .tour-model-result, .tour-layout").count(), 0);
    }

    await page.goto(base + "/#test-2-q11-1");
    await page.getByRole("button", {name: "Watch reading simulation", exact: true}).click();
    await page.clock.runFor(2000);
    assert.equal(await timer.textContent(), "00:02");
    await panel.getByRole("button", {name: "Pause", exact: true}).click();
    const pausedCue = await panel.getAttribute("data-cue");
    await page.clock.runFor(12000);
    assert.equal(await timer.textContent(), "00:02");
    assert.equal(await panel.getAttribute("data-cue"), pausedCue);
    await panel.getByRole("button", {name: "Play", exact: true}).click();
    await panel.getByLabel("Playback speed", {exact: true}).selectOption("2");
    await page.clock.runFor(1000);
    assert.equal(await timer.textContent(), "00:04", "Speed changes simulated time without jumping");
    await panel.getByRole("button", {name: "Replay", exact: true}).click();
    assert.equal(await timer.textContent(), "00:00");
    await panel.getByLabel("Playback speed", {exact: true}).selectOption("1");
    await page.clock.runFor(27000);
    const firstReading = await panel.locator(".tour-current-quote").textContent();
    await page.clock.runFor(15000);
    assert.notEqual(await panel.locator(".tour-current-quote").textContent(), firstReading, "Sentence highlight progresses automatically");
    await panel.getByRole("button", {name: "Pause", exact: true}).click();
    await panel.locator(".tour-position").evaluate(input => { input.value = input.max; input.dispatchEvent(new Event("input", {bubbles: true})); });
    assert.equal(await page.locator(".tour-simulated-choice").count(), 3);
    await panel.locator(".tour-position").evaluate(input => { input.value = 0; input.dispatchEvent(new Event("input", {bubbles: true})); });
    assert.equal(await page.locator(".tour-simulated-choice, .answer-evidence.is-revealed").count(), 0, "Rewinding clears future answers and evidence");
    await panel.getByRole("button", {name: "Play", exact: true}).click();
    await page.locator("#flashcards-link").click();
    assert.equal(await panel.getAttribute("data-paused"), "true", "Leaving the study area pauses playback");
    await page.locator("#reading-link").click();

    const scope = await page.evaluate(() => {
      const failures = [];
      for (const passage of Object.values(readingCollections).flatMap(value => value.items)) {
        select(passage, false);
        if (Boolean(document.querySelector(".reading-tour-start")) !== Boolean(READING_TOURS[passage.id])) failures.push(passage.id);
      }
      return failures;
    });
    assert.deepEqual(scope, []);

    await page.setViewportSize({width: 320, height: 760});
    await page.goto(base + "/#test-2-q13");
    await page.getByRole("button", {name: "Watch reading simulation", exact: true}).click();
    await page.clock.runFor(35000);
    assert.equal(await page.locator(".tour-mobile-controls").isVisible(), true);
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    const visible = await page.evaluate(() => {
      const panel = document.querySelector(".reading-tour").getBoundingClientRect();
      const mark = [...document.querySelectorAll(".tour-current-text")].find(mark => mark.getClientRects().length).getBoundingClientRect();
      const dock = document.querySelector(".tour-mobile-controls").getBoundingClientRect();
      return panel.top >= 0 && mark.top >= panel.bottom && mark.top < dock.top;
    });
    assert.equal(visible, true, "Mobile camera keeps current text below the reasoning panel and above playback controls");
    await page.getByRole("button", {name: "Next passage", exact: false}).click();
    assert.equal(await page.locator(".tour-running").count(), 0);
    assert.equal(await page.locator(".question-card input:disabled, .check-answer:disabled").count(), 0);

    await page.goto(base + "/#lookup-practice-example-27");
    await page.getByRole("button", {name: "Watch reading simulation", exact: true}).click();
    await page.getByLabel("Mobile playback speed", {exact: true}).selectOption("8");
    await page.evaluate(() => {
      window.tableAudit = {horizontal: [], overflow: false};
      new MutationObserver(() => {
        tableAudit.horizontal.push(...[...document.querySelectorAll(".reading .table-scroll")].map(wrapper => wrapper.scrollLeft));
        if (document.documentElement.scrollWidth > innerWidth) tableAudit.overflow = true;
      }).observe(document.querySelector(".reading-tour"), {attributes: true, attributeFilter: ["data-cue"]});
    });
    const tableSeconds = Number(await panel.locator(".tour-position").getAttribute("max"));
    await page.clock.runFor(Math.ceil(tableSeconds * 1000 / 8) + 200);
    const tableAudit = await page.evaluate(() => window.tableAudit);
    assert.equal(tableAudit.overflow, false, "Wide tables remain inside the mobile reader");
    assert.ok(tableAudit.horizontal.some(left => left > 100), "Camera pans horizontally to the active table cell");
    assert.equal(await panel.getAttribute("data-complete"), "true");

    await page.goto(pathToFileURL(path.join(dist, "index.html")).href + "#test-2-q13");
    await page.getByRole("button", {name: "Watch reading simulation", exact: true}).click();
    await page.clock.runFor(30000);
    assert.ok(await page.locator(".reading .tour-current-text").count(), "Automatic playback works via file://");

    const blocked = await browser.newContext();
    await blocked.addInitScript(() => {
      Storage.prototype.getItem = () => { throw new Error("storage unavailable"); };
      Storage.prototype.setItem = () => { throw new Error("storage unavailable"); };
    });
    const blockedPage = await blocked.newPage();
    blockedPage.on("pageerror", error => errors.push(error.message));
    await blockedPage.goto(base + "/#test-2-q11-1");
    await blockedPage.getByRole("button", {name: "Watch reading simulation", exact: true}).click();
    assert.equal(await blockedPage.locator(".reading-tour").getAttribute("data-paused"), "false");
    await blocked.close();
    assert.deepEqual(errors, []);
    assert.equal(timedVerified, timedSamples.size);
    const playedQuestions = playback.reduce((sum, passage) => sum + data.questions[passage.id].length, 0);
    console.log("Passed: all " + expected.length + " routes validated; " + verified + " simulations finish " + playedQuestions + " questions automatically; " + timedVerified + " complete timed demonstrations, " + visitedCues + " observed highlight updates, table conditions/candidates, horizontal camera movement, choices, evidence, playback controls, unchanged progress, restoration, mobile, file://, and unavailable storage.");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
