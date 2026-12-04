"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const {ROOT, readInputs, assemble} = require("./build-vocab-2500.cjs");
const {lexicalKey, supplementaryBank, datasetSignature} = require("./vocab-2500-supplementary.cjs");
const inputs = readInputs();
const primary = assemble(inputs.index, inputs.batches, inputs.audits).dataset;
const {dataset, audit} = supplementaryBank(primary, inputs.supplementary.source, inputs.supplementary.metadata);
assert.deepEqual(dataset.coverage, {primary: 1546, supplementary: 984});
assert.equal(dataset.entries.length, 2530);
const withoutRelations = entry => {
  const {relatedIds, ...displayed} = entry;
  return displayed;
};
assert.deepEqual(dataset.entries.slice(0, primary.entries.length).map(withoutRelations), primary.entries,
  "Every original ID, reading, meaning and page stays unchanged");
assert.deepEqual(dataset.compatibleProgressSignatures, [datasetSignature(primary)]);
const primaryKeys = new Set(primary.entries.map(entry => lexicalKey(entry.word)));
const additional = dataset.entries.slice(primary.entries.length);
assert.equal(new Set(additional.map(entry => entry.id)).size, additional.length);
assert.equal(new Set(additional.map(entry => lexicalKey(entry.word))).size, additional.length);
assert.ok(additional.every(entry => !primaryKeys.has(lexicalKey(entry.word))));
assert.ok(additional.every(entry => entry.sourceNumber === null && entry.meaningOrigin === "original-gloss"));
const panels = new Set([...audit.references, ...audit.reused].map(ref => ref.panel).filter(Boolean));
assert.deepEqual([...panels].sort((a,b) => a-b), Array.from({length: 32}, (_, i) => i+1),
  "All 31 affix panels and the verb appendix are inventoried");
assert.equal(audit.references.length + audit.reused.length, inputs.supplementary.metadata.reviewedRows);
const ids = new Set(dataset.entries.map(entry => entry.id));
for (const entry of dataset.entries) for (const related of entry.relatedIds || []) {
  assert.ok(ids.has(related) && related !== entry.id);
  assert.ok(dataset.entries.find(other => other.id === related).relatedIds.includes(entry.id), "Source relations are symmetric");
}
const modified = source => supplementaryBank(primary, source, inputs.supplementary.metadata);
assert.throws(() => modified(inputs.supplementary.source.replace("30|愛称", "9999|愛称")), /unknown parent/);
assert.throws(() => modified(inputs.supplementary.source.replace("愛称|あいしょう", "愛称|TODO")), /invalid word/);
assert.throws(() => modified(inputs.supplementary.source.replace("@index 281", "@index 0")), /invalid PDF page/);
assert.throws(() => modified(inputs.supplementary.source.replace("nickname; affectionate name", "")), /incomplete row/);
assert.throws(() => supplementaryBank(primary, inputs.supplementary.source,
  {...inputs.supplementary.metadata, additionalEntryCount: 954}), /count differs/);
const commented = modified("# Additional editorial comment\n" + inputs.supplementary.source);
assert.deepEqual(commented.dataset.entries.map(entry => entry.id), dataset.entries.map(entry => entry.id), "Editorial changes preserve IDs");
console.log("PASS: 984 additional entries, all 31 panels and appendix, source references, stable IDs, duplicate reuse, original-bank preservation, legacy progress signature, related choices and invalid-source rejection.");

async function checkBrowserMigration() {
  const {chromium} = require("playwright-core");
  const {pathToFileURL} = require("node:url");
  const browser = await chromium.launch({headless: true, executablePath: process.env.BROWSER_PATH ||
    "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
  try {
    for (const base of [process.env.READING_ROOM_URL || "http://127.0.0.1:8000",
      pathToFileURL(path.join(ROOT, "dist", "index.html")).href]) {
      const context = await browser.newContext({viewport: {width: 320, height: 800}});
      try {
        const page = await context.newPage();
        await page.goto(base + "#vocab-2500");
        await page.locator("#vocab-2500").getByRole("button", {name: "NEW", exact: true}).waitFor();
        const saved = await page.evaluate(() => {
          const original = N2_VOCAB_2500.entries.filter(entry => entry.id.startsWith("v"));
          const ids = new Set(original.map(entry => entry.id));
          const entries = original.map(entry => ({...entry, relatedIds: (entry.relatedIds || []).filter(id => ids.has(id))}));
          const round = Vocab2500Engine.createRound(entries, {direction: "ja-en", size: 10});
          const signature = N2_VOCAB_2500.compatibleProgressSignatures[0];
          const answers = round.questions.map((question, index) => index ? null : question.correctIndex);
          localStorage.setItem("n2-reading-room.vocab2500.progress.v1", JSON.stringify({schemaVersion: 1,
            datasetSignature: signature, correctIds: ["v0001"]}));
          localStorage.setItem("n2-reading-room.vocab2500.session.v1", JSON.stringify({schemaVersion: 1,
            datasetSignature: signature, settings: {direction: "ja-en", size: 10}, round,
            answers, position: 0, selected: answers[0]}));
          return {signature, prompt: round.questions[0].prompt};
        });
        await page.reload();
        await page.locator(".vocab-2500-feedback").waitFor();
        assert.equal(await page.locator("#vocab-2500-prompt").textContent(), saved.prompt);
        assert.match(await page.locator(".vocab-2500-summary").textContent(), /2,530 book entries/u);
        assert.match(await page.locator(".vocab-2500-coverage").textContent(), /1,546 numbered entries \+ 984 supplementary/u);
        await page.locator("#vocab-2500").getByRole("button", {name: "Next question", exact: true}).click();
        const migrated = await page.evaluate(() => ({
          progress: JSON.parse(localStorage.getItem("n2-reading-room.vocab2500.progress.v1")),
          session: JSON.parse(localStorage.getItem("n2-reading-room.vocab2500.session.v1"))
        }));
        assert.ok(migrated.progress.correctIds.includes("v0001"), "Original cumulative progress survives expansion");
        assert.notEqual(migrated.progress.datasetSignature, saved.signature);
        assert.equal(migrated.session.position, 1, "The active original-bank round survives expansion");
        assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
        await page.evaluate(() => {
          const key = "n2-reading-room.vocab2500.progress.v1";
          const progress = JSON.parse(localStorage.getItem(key));
          progress.datasetSignature = "unrelated-bank";
          localStorage.setItem(key, JSON.stringify(progress));
          localStorage.removeItem("n2-reading-room.vocab2500.session.v1");
        });
        await page.reload();
        assert.match(await page.locator(".vocab-2500-notice").textContent(), /reset/u);
        assert.match(await page.locator(".vocab-2500-summary").textContent(), /0 answered correctly/u);
      } finally { await context.close(); }
    }
    console.log("PASS: HTTP/file legacy progress and active-round migration, unrelated-bank rejection, actual counts and 320px layout.");
  } finally { await browser.close(); }
}
if (process.argv.includes("--browser")) checkBrowserMigration().catch(error => {
  console.error(error.stack || error.message);
  process.exitCode = 1;
});
