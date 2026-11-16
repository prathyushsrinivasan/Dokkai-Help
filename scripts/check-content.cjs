"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

const dist = path.join(__dirname, "..", "dist");
const context = vm.createContext({});
for (const name of ["passages", "july-tests", "practice", "medium-practice", "remaining-practice", "questions", "workbook-additions", "question-references", "japanese-meanings"]) {
  vm.runInContext(fs.readFileSync(path.join(dist, name + ".js"), "utf8"), context, {filename: name + ".js"});
}
const {passages, questions, scans} = JSON.parse(vm.runInContext(
  "JSON.stringify({passages: [...PASSAGES, ...PRACTICE, ...MEDIUM_PRACTICE, ...REMAINING_PRACTICE], questions: STUDY_QUESTIONS, scans: SOURCE_SCAN_PAGES})",
  context
));
const normalize = text => text.replace(/\s/g, "");
const plain = segments => segments.map(segment => typeof segment === "string" ? segment : segment[0]).join("");
const japaneseMeanings = vm.runInContext("JAPANESE_MEANINGS", context);
const vocabulary = new Set();
for (const passage of passages) for (const [kind, segments] of passage.blocks) {
  for (const segment of kind === "table" ? segments.flat() : segments) {
    if (!Array.isArray(segment) || !segment[2]?.trim()) continue;
    const word = segment[0];
    vocabulary.add(word);
    assert.ok(Object.hasOwn(japaneseMeanings, word), "Missing premade Japanese meaning: " + word);
    const meaning = japaneseMeanings[word];
    assert.ok(typeof meaning === "string" && meaning.trim(), "Empty Japanese meaning: " + word);
    assert.match(meaning, /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u, "Expected Japanese explanation: " + word);
    assert.ok(!/[A-Za-z]/.test(meaning), "English in Japanese explanation: " + word);
    assert.ok(meaning !== word && meaning !== segment[1], "Meaning must explain the word: " + word);
  }
}
console.log("Premade Japanese meanings: all " + vocabulary.size + " Japanese–English vocabulary words.");
const ids = new Set();
const referenceTargets = vm.runInContext("QuestionReferences.targets", context);
let count = 0;
let unavailable = 0;
for (const passage of passages) {
  assert.ok(!ids.has(passage.id), "Duplicate passage: " + passage.id);
  ids.add(passage.id);
  const entries = questions[passage.id];
  assert.ok(entries?.length, "Questions missing: " + passage.id);
  const text = normalize(passage.blocks.map(([kind, segments]) =>
    kind === "table" ? segments.map(plain).join("") : plain(segments)).join(""));
  const numbers = new Set();
  for (const question of entries) {
    const label = passage.id + " question " + question.number;
    count++;
    assert.ok(Number.isInteger(question.number) && !numbers.has(question.number), label + ": invalid/repeated number");
    numbers.add(question.number);
    assert.ok(typeof question.prompt === "string" && question.prompt.trim(), label + ": missing prompt");
    if (/[①-⑳]/.test(question.prompt)) assert.ok(referenceTargets[passage.id]?.[question.number], label + ": source reference missing");
    assert.equal(question.options.length, 4, label + ": expected four choices");
    assert.ok(question.options.every(option => typeof option === "string" && option.trim()), label + ": empty choice");
    assert.ok(typeof question.explanation === "string" && question.explanation.length > 40, label + ": missing reasoning");
    assert.equal(question.optionReasons.length, 4, label + ": explain every option");
    assert.ok(question.optionReasons.every(reason => typeof reason === "string" && reason.trim()), label + ": empty option reason");
    if (question.answer === null) {
      unavailable++;
      assert.equal(passage.missing, true, label + ": an unavailable answer must have an incomplete source");
      assert.match(question.explanation, /missing/i, label + ": explain the source gap");
    } else {
      assert.ok(Number.isInteger(question.answer) && question.answer >= 1 && question.answer <= 4, label + ": invalid answer");
      const quotes = Array.isArray(question.evidence) ? question.evidence : [question.evidence];
      assert.ok(quotes.length && quotes.every(Boolean), label + ": missing evidence");
      for (const quote of quotes) assert.ok(text.includes(normalize(quote)), label + ": quotation not in displayed passage");
    }
    if (question.table) {
      const width = question.table[0].length;
      assert.ok(width > 1 && question.table.every(row => row.length === width), label + ": malformed table");
    }
  }
  for (const [number, target] of Object.entries(referenceTargets[passage.id] || {})) {
    assert.ok(numbers.has(Number(number)), passage.id + ": reference has no question " + number);
    const blocks = passage.blocks.filter(([kind]) => kind !== "note");
    assert.ok(blocks.some(([kind, segments]) => normalize(kind === "table" ? segments.map(plain).join("") : plain(segments)).includes(normalize(target))),
      passage.id + " question " + number + ": reference not in passage");
  }
  if (passage.examQuestions) {
    assert.equal(entries.length, passage.examQuestions.length, passage.id + ": lost a source question");
    for (const source of passage.examQuestions) {
      const question = entries.find(item => item.number === source.number);
      assert.ok(question, passage.id + ": source number missing");
      assert.equal(question.prompt, source.prompt, passage.id + ": changed a supplied prompt");
      assert.deepEqual(question.options, source.options, passage.id + ": changed supplied choices");
      if (source.table) assert.deepEqual(question.table, source.table, passage.id + ": changed the source table");
    }
  }
  if (passage.question) {
    const [prompt, options, answer] = passage.question;
    assert.equal(entries[0].prompt, prompt, passage.id + ": changed original prompt");
    assert.deepEqual(entries[0].options, options, passage.id + ": changed original choices");
    assert.equal(entries[0].answer, answer, passage.id + ": changed original answer");
  }
}
assert.deepEqual(Object.keys(questions).filter(id => !ids.has(id)), [], "Orphan question entries");
assert.deepEqual(Object.keys(referenceTargets).filter(id => !ids.has(id)), [], "Orphan question references");
for (const [id, pages] of Object.entries(scans)) {
  assert.ok(ids.has(id), "Orphan scan entry: " + id);
  for (const [filename, page] of pages) {
    assert.ok(fs.existsSync(path.join(dist, filename)), "Missing source scan: " + filename);
    assert.ok(Number.isInteger(page) && page > 0, "Invalid source page: " + id);
  }
}
const html = fs.readFileSync(path.join(dist, "index.html"), "utf8");
for (const match of html.matchAll(/<script src="([^"]+)"/g)) {
  const filename = path.join(dist, match[1]);
  assert.ok(fs.existsSync(filename), "Missing script: " + match[1]);
  new vm.Script(fs.readFileSync(filename, "utf8"), {filename});
}
assert.ok(html.indexOf('src="questions.js"') < html.indexOf('src="app.js"'), "Load questions before the reader");
assert.ok(html.includes('src="japanese-meanings.js"') && html.indexOf('src="japanese-meanings.js"') < html.indexOf('src="flashcards.js"'), "Load Japanese meanings before flashcards");
assert.ok(html.indexOf('src="questions.js"') < html.indexOf('src="workbook-additions.js"') && html.indexOf('src="workbook-additions.js"') < html.indexOf('src="app.js"'), "Load workbook additions after the question bank and before the reader");
const coverage = JSON.parse(fs.readFileSync(path.join(__dirname, "..", "docs", "workbook-coverage.json"), "utf8"));
assert.equal(coverage.total, 114);
assert.equal(coverage.passages.length, coverage.total);
assert.equal(new Set(coverage.passages.map(item => item.id)).size, coverage.total, "Repeated workbook coverage entry");
for (const [kind, total] of [["例題", 33], ["練習", 70], ["問題", 11]]) {
  const numbers = coverage.passages.filter(item => item.kind === kind).map(item => item.exercise).sort((a, b) => a - b);
  assert.deepEqual(numbers, Array.from({length: total}, (_, i) => i + 1), "Workbook exercise coverage: " + kind);
}
for (const item of coverage.passages) {
  const passage = passages.find(passage => passage.id === item.id);
  assert.ok(passage, "Workbook passage not loaded: " + item.id);
  assert.equal(passage.collection || "short", item.collection, "Wrong workbook collection: " + item.id);
  assert.equal(passage.exercise, item.exercise, "Wrong source exercise: " + item.id);
  assert.deepEqual(passage.pages || [passage.page], item.pages, "Wrong source pages: " + item.id);
}
console.log("Workbook coverage: all 33 examples, 70 exercises and 11 mock-exam texts.");
console.log("Passed: " + passages.length + " passages; " + count + " questions; " + (count - unavailable) + " worked answers; " + unavailable + " documented source gap.");

