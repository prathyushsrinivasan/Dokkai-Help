"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {pathToFileURL} = require("node:url");
const {ROOT, readInputs, assemble, build} = require("./build-vocab-2500.cjs");
const {attachEnglishChoices} = require("./vocab-2500-english.cjs");
const {datasetSignature} = require("./vocab-2500-supplementary.cjs");
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(ROOT, "dist/vocab-2500-engine.js"), "utf8"), context);
const engine = context.Vocab2500Engine;
const plain = value => JSON.parse(JSON.stringify(value));
function seeded(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 0x100000000);
}
const input = readInputs();
const original = assemble(input.index, input.batches, input.audits, input.supplementary).dataset;
const {dataset} = build({check: true});
assert.equal(dataset.entries.length, 2530);
assert.equal(datasetSignature(dataset), datasetSignature(original), "Existing progress and 難 marks retain their identity");
assert.deepEqual(dataset.entries.map(({englishDistractors, englishContext, englishAnswer, readingVariants, ...entry}) => entry), original.entries,
  "Every original headword, reading, gloss, ID, source page and source relationship stays intact");
const readingSource = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/vocab-2500/reading-variants.json"), "utf8"));
for (const entry of dataset.entries) assert.deepEqual(entry.readingVariants || [], readingSource.variants[entry.word] || [],
  entry.id + ": preserve the kana quiz's accepted reading alternatives");
assert.equal(dataset.entries.reduce((sum, entry) => sum + entry.englishDistractors.length, 0), 7590);
const byId = new Map(dataset.entries.map(entry => [entry.id, entry]));
for (const seed of [0, 17, 2026]) {
  const round = engine.createRound(dataset.entries, {direction: "ja-en", size: "all"}, seeded(seed));
  assert.equal(round.questions.length, 2530);
  assert.equal(new Set(round.questions.map(question => question.entryId)).size, 2530);
  assert.equal(new Set(round.questions.map(question => question.correctIndex)).size, 4);
  for (const question of round.questions) {
    const entry = byId.get(question.entryId);
    assert.equal(question.prompt, entry.word);
    assert.equal(question.options[question.correctIndex].text, entry.englishAnswer || entry.meanings.join("; "));
    const wrong = question.options.filter(option => option.entryId !== entry.id);
    assert.deepEqual(plain(wrong.map(option => option.text).sort()), entry.englishDistractors.slice().sort());
    assert.ok(wrong.every(option => option.entryId.startsWith(entry.id + ":en:")), "No unrelated random fallback");
  }
  assert.equal(engine.validateRound(plain(round), dataset.entries), true);
  assert.equal(engine.gradeRound(round, round.questions.map(question => question.correctIndex)).correct, 2530);
}
const english = engine.createRound(dataset.entries, {ids: ["v1459"], size: 10}, seeded(7));
assert.ok(byId.get("v1459").englishContext.includes("知り合い"), "Literal broad-face trap has a social context");
for (const change of [
  round => { round.questions[0].options.find(option => option.entryId !== "v1459").text += " altered"; },
  round => { round.questions[0].options.find(option => option.entryId !== "v1459").entryId = "v0001:en:0"; },
  round => { round.questions[0].correctIndex = (round.questions[0].correctIndex + 1) % 4; }
]) {
  const stale = plain(english);
  change(stale);
  assert.equal(engine.validateRound(stale, dataset.entries), false, "Reject stale and forged editorial choices");
}
const legacy = engine.createRound(original.entries, {ids: ["v0001"], size: 10}, () => 0);
assert.equal(engine.validateRound(legacy, dataset.entries), true, "Safe old bank-sampled rounds still restore");
const reverse = engine.createRound(dataset.entries, {direction: "en-ja", size: "all"}, seeded(14));
assert.equal(reverse.questions.length, 2530);
assert.equal(engine.validateRound(reverse, dataset.entries), true);
for (const question of reverse.questions) {
  assert.equal(question.prompt, byId.get(question.entryId).englishAnswer || byId.get(question.entryId).meanings.join("; "));
  assert.ok(question.options.every(option => byId.get(option.entryId)?.word === option.text), "Reverse options remain real Japanese entries");
}
const carried = engine.createRound(dataset.entries, {size: 100, carryIds: ["v1459", "v1470"]}, seeded(22));
assert.equal(carried.questions.length, 102);
assert.ok(["v1459", "v1470"].every(id => carried.questions.some(question => question.entryId === id)));

const fixture = {schemaVersion: 1, sourceTitle: "SYNTHETIC EDITORIAL FIXTURE", entries: [{
  id: "test", word: "架空語", reading: "かくうご", meanings: ["synthetic answer"],
  meaningOrigin: "original-gloss", sourceNumber: null, chapter: "Synthetic", pdfPages: [1]
}]};
const source = "test|架空語|synthetic kanji trap|synthetic compound trap|synthetic related trap";
const examples = "test|架空語|架空の文です。";
const one = attachEnglishChoices(fixture, source, examples);
const snapshot = JSON.stringify(one);
Object.freeze(one.entries[0].englishDistractors);
Object.freeze(one.entries[0]);
Object.freeze(one.entries);
assert.equal(engine.createRound(one.entries).questions.length, 1, "English choices need no unrelated filler entries");
assert.throws(() => engine.createRound(one.entries, {direction: "en-ja"}), /four unambiguous/u);
assert.equal(JSON.stringify(one), snapshot, "Frozen editorial input stays unchanged");
for (const invalid of ["", source + "\n" + source, source.replace("架空語", "別の語"),
  source.replace("test|", "missing|"), source.replace("synthetic kanji trap", "synthetic answer"),
  source.replace("synthetic kanji trap", "synthetic compound trap"), source + "|extra"] ) {
  assert.throws(() => attachEnglishChoices(fixture, invalid), /English distractors/u);
}
assert.throws(() => attachEnglishChoices(fixture, source, examples + "|extra"), /context/u);
assert.throws(() => attachEnglishChoices(fixture, source, examples + "\n" + examples), /context/u);
assert.throws(() => attachEnglishChoices(fixture, source, "", "test|架空語|synthetic kanji trap"), /answer sense/u);
const clarified = attachEnglishChoices(fixture, source, examples, "test|架空語|clarified synthetic answer");
assert.equal(engine.createRound(clarified.entries).questions[0].options.find(option => option.entryId === "test").text,
  "clarified synthetic answer");
for (const invalid of [null, [], ["one", "two"], ["same", "SAME", "different"], ["synthetic answer", "two", "three"]]) {
  assert.throws(() => engine.createRound([{...fixture.entries[0], englishDistractors: invalid}]), /englishDistractors/u);
}
console.log("PASS: all 2,530 tailored sets / 7,590 traps, three shuffle seeds, contexts, clarified glosses, source/progress preservation, legacy restoration, reverse mode, carried words and malformed metadata.");

async function browserChecks() {
  const {chromium} = require("playwright-core");
  const browser = await chromium.launch({headless: true, executablePath: process.env.BROWSER_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
  try {
    for (const base of [process.env.READING_ROOM_URL || "http://127.0.0.1:8000",
      pathToFileURL(path.join(ROOT, "dist/index.html")).href]) {
      const browserContext = await browser.newContext({viewport: {width: 320, height: 800}});
      try {
        const page = await browserContext.newPage();
        const errors = [];
        page.on("pageerror", error => errors.push(error.message));
        await page.goto(base + "#vocab-2500");
        const quiz = page.locator("#vocab-2500");
        await quiz.getByRole("button", {name: "NEW", exact: true}).click();
        await quiz.getByRole("button", {name: "Start quiz", exact: true}).click();
        await page.locator("#vocab-2500-prompt").waitFor();
        for (const id of ["v1459", "v1470", "v0622", "v1105"]) {
          const target = byId.get(id);
          await page.evaluate(id => {
            const key = "n2-reading-room.vocab2500.session.v1";
            const saved = JSON.parse(localStorage.getItem(key));
            saved.round = Vocab2500Engine.createRound(N2_VOCAB_2500.entries, {ids: [id], size: 10});
            saved.settings = {direction: "ja-en", size: 10};
            saved.answers = [null]; saved.position = 0; saved.selected = null;
            localStorage.setItem(key, JSON.stringify(saved));
          }, id);
          await page.reload();
          await page.locator("#vocab-2500-prompt").waitFor();
          assert.equal(await page.locator("#vocab-2500-prompt").textContent(), target.word);
          if (target.englishContext) {
            assert.equal(await page.locator("#vocab-2500-context").textContent(), target.englishContext);
            assert.equal(await quiz.locator("fieldset").getAttribute("aria-describedby"), "vocab-2500-context");
          } else assert.equal(await page.locator("#vocab-2500-context").count(), 0);
          const saved = await page.evaluate(() => JSON.parse(localStorage.getItem("n2-reading-room.vocab2500.session.v1")));
          assert.deepEqual((await quiz.locator(".vocab-2500-option-text").allTextContents()).sort(),
            [target.englishAnswer || target.meanings.join("; "), ...target.englishDistractors].sort());
          await page.keyboard.press(String(saved.round.questions[0].correctIndex + 1));
          await page.keyboard.press("Enter");
          await quiz.locator(".vocab-2500-feedback").waitFor();
          assert.match(await quiz.locator(".vocab-2500-feedback-title").textContent(), /Correct!/u);
          assert.equal(await quiz.locator(".vocab-2500-meanings").textContent(), target.englishAnswer || target.meanings.join("; "));
          await page.reload();
          await quiz.locator(".vocab-2500-feedback").waitFor();
          assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        }
        assert.deepEqual(errors, []);
      } finally { await browserContext.close(); }
    }
    console.log("PASS: HTTP/file context rendering, exact curated choices, clarified answer feedback, keyboard checking, reload restoration and 320px wrapping.");
  } finally { await browser.close(); }
}
if (process.argv.includes("--browser")) browserChecks().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
