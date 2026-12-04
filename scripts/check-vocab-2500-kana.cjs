"use strict";

const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const {pathToFileURL} = require("node:url");
const {build, ROOT} = require("./build-vocab-2500.cjs");
const context = vm.createContext({});
vm.runInContext(fs.readFileSync(path.join(ROOT, "dist/vocab-2500-engine.js"), "utf8"), context);
const engine = context.Vocab2500Engine;
const clone = value => JSON.parse(JSON.stringify(value));
const seeded = initial => {
  let seed = initial;
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 0x100000000);
};
const entry = (id, word, reading, extra = {}) => ({id, word, reading, meanings: [id], ...extra});
const fixture = [
  entry("production", "生産〈する〉", "せいさん〈する〉"),
  entry("carry", "持ち帰る", "もちかえる"),
  entry("inherit", "継ぐ", "つぐ"),
  entry("draw", "描く", "えがく／かく"),
  entry("reliance", "依存〈する〉", "いぞん〈する〉", {readingVariants: ["いそんする"]}),
  entry("voice", "作家", "さっか"),
  entry("help", "手伝う", "てつだう"),
  entry("help-variant", "手伝う", "てつたう"),
  entry("see", "見る", "みる"),
  entry("kana", "からかう", "からかう"),
  entry("loanword", "ホームヘルパー", "ホームヘルパー", {
    englishAnswer: "home care worker", englishDistractors: ["office receptionist", "hospital surgeon", "childcare teacher"]
  }),
  entry("length", "方法", "ほうほう"),
  entry("kana-suffix", "おじぎ〈する〉", "おじぎ〈する〉"),
  entry("halfwidth", "ﾊﾟｰﾄ", "パート"),
  entry("mixed", "片づける", "かたづける"),
  entry("context", "（ボタンが）取れる", "（ボタンが）とれる"),
  entry("negative", "一切（～ない）", "いっさい（～ない）")
];
const round = (entries, options = {}, seed = 42) => engine.createRound(entries,
  {direction: "ja-kana", size: "all", ...options}, seeded(seed));
let sawOn = false, sawVoicing = false, sawHandakuten = false, sawLength = false, sawSmallKana = false;
for (let seed = 0; seed < 40; seed++) {
  const value = round(fixture, {}, seed);
  assert.ok(engine.validateRound(clone(value), fixture));
  for (const question of value.questions) {
    assert.equal(new Set(question.options.map(option => option.text)).size, 4);
    assert.equal(question.options.filter(option => option.entryId === question.entryId).length, 1);
    assert.equal(question.options[question.correctIndex].entryId, question.entryId);
    if (question.direction === "ja-en") {
      const source = fixture.find(item => item.id === question.entryId);
      assert.equal(question.options[question.correctIndex].text, source.englishAnswer || source.meanings.join("; "));
      assert.ok(question.options.every(option => /[a-z]/iu.test(option.text)), "Kana-only questions use English choices");
      if (source.englishDistractors) assert.deepEqual(clone(question.options.map(option => option.text).sort()),
        [source.englishAnswer, ...source.englishDistractors].sort());
      continue;
    }
    for (const [index, option] of question.options.entries()) if (index !== question.correctIndex) assert.equal(option.entryId, null);
    const texts = question.options.map(option => option.text);
    if (question.entryId === "production") {
      assert.ok(texts.every(text => text.endsWith("する")));
      assert.ok(texts.includes("しょうさんする"), "A different on'yomi of 生 must be available");
      sawOn = true;
    }
    if (question.entryId === "carry") assert.ok(texts.every(text => /^.+ち.+る$/u.test(text)), "Internal and trailing written kana are fixed");
    if (question.entryId === "inherit") assert.ok(texts.every(text => text.endsWith("ぐ")));
    if (question.entryId === "draw") assert.ok(!texts.includes("かく"), "A source alternative cannot be wrong");
    if (question.entryId === "reliance") assert.ok(!texts.includes("いそんする"), "A dictionary alternative cannot be wrong");
    if (question.entryId === "help") assert.ok(!texts.includes("てつたう"), "Other entries for the same word also protect readings");
    if (question.entryId === "see") assert.ok(texts.every(text => text.endsWith("る")));
    if (question.entryId === "context") assert.ok(texts.every(text => /^\(ぼたんが\).+れる$/u.test(text)));
    if (question.entryId === "negative") assert.ok(texts.every(text => text.endsWith("(~ない)")));
    if (question.entryId === "voice") sawVoicing ||= texts.includes("ざっか");
    if (question.entryId === "length") {
      sawHandakuten ||= texts.includes("ぽうほう");
      sawLength ||= texts.includes("ほほう");
    }
  }
}
assert.ok(sawOn && sawVoicing && sawHandakuten && sawLength);
const palatal = [entry("small", "習慣", "しゅうかん")];
for (let seed = 0; seed < 12; seed++) sawSmallKana ||= round(palatal, {}, seed).questions[0].options.some(option => option.text === "しょうかん");
assert.ok(sawSmallKana);
assert.deepEqual(clone(round(fixture)), clone(round(fixture)));
assert.notDeepEqual(clone(round(fixture, {}, 42)), clone(round(fixture, {}, 43)));
const restricted = round(fixture, {size: 1, ids: ["draw", "inherit"], carryIds: ["inherit"]});
assert.deepEqual(clone(restricted.questions.map(question => question.entryId).sort()), ["draw", "inherit"]);
const graded = round(fixture, {ids: ["draw", "see"]});
assert.equal(engine.gradeRound(graded, graded.questions.map(question => question.correctIndex)).correct, 2);
assert.equal(engine.gradeRound(graded, []).missedIds.length, 2);
assert.equal(engine.gradeRound(graded, graded.questions.map(question => (question.correctIndex + 1) % 4)).correct, 0);
const mixed = round(fixture, {ids: ["kana", "loanword", "kana-suffix", "halfwidth", "mixed"]});
assert.equal(mixed.direction, "ja-kana", "The selected round direction stays unchanged");
assert.equal(mixed.questions.filter(question => question.direction === "ja-en").length, 4);
assert.equal(engine.gradeRound(mixed, mixed.questions.map(question => question.correctIndex)).correct, 5);
const retryKana = round(fixture, {ids: ["loanword"], carryIds: ["loanword"]});
assert.equal(retryKana.questions.length, 1);
assert.equal(retryKana.questions[0].direction, "ja-en");
for (const corrupt of [
  value => { delete value.questions[0].direction; },
  value => { value.questions[0].direction = "en-ja"; },
  value => { const q = value.questions[0]; q.options[q.correctIndex].text = "ほーむへるぱー"; },
  value => { const q = value.questions[0]; q.options[(q.correctIndex + 1) % 4].text = "another answer"; }
]) {
  const value = clone(retryKana);
  corrupt(value);
  assert.equal(engine.validateRound(value, fixture), false, "Saved fallback choices and direction must be valid");
}
const oldBank = fixture.map(item => item.id === "kana" ? {...item, word: "空"} : item);
const oldKana = round(oldBank, {ids: ["kana"]});
oldKana.questions[0].prompt = "からかう";
assert.equal(engine.validateRound(oldKana, fixture), false, "Old kana-only reading questions are outdated");

const original = round(fixture, {ids: ["reliance"]});
for (const corrupt of [
  value => { value.questions[0].options[value.questions[0].correctIndex].text = "いそんする"; },
  value => { const q = value.questions[0]; q.options[(q.correctIndex + 1) % 4].text = "いそんする"; },
  value => { const q = value.questions[0]; q.options[(q.correctIndex + 1) % 4].entryId = "draw"; },
  value => { const q = value.questions[0]; q.correctIndex = (q.correctIndex + 1) % 4; },
  value => { const q = value.questions[0]; q.options[(q.correctIndex + 1) % 4].text = "random answer"; }
]) {
  const value = clone(original);
  corrupt(value);
  assert.equal(engine.validateRound(value, fixture), false);
}
const stale = clone(fixture);
stale.find(value => value.id === "reliance").reading = "いそん〈する〉";
assert.equal(engine.validateRound(original, stale), false);
const expanded = clone(fixture);
expanded.find(value => value.id === "reliance").readingVariants.push(
  original.questions[0].options.find(option => option.entryId === null).text);
assert.equal(engine.validateRound(original, expanded), false, "Newly accepted alternatives invalidate an old wrong choice");
assert.throws(() => round([entry("no-stem", "る", "る")]), error => error.code === "INSUFFICIENT_SAFE_DISTRACTORS");
assert.throws(() => round([entry("invalid", "語", "ご", {readingVariants: "ご"})]), /readingVariants/u);
console.log("PASS: kana distractor phonology, on'yomi, fixed endings, source/dictionary alternatives, carry/retry, shuffle, grading and tamper rejection.");

const {dataset} = build({check: true});
for (let seed = 0; seed < 3; seed++) {
  const value = round(dataset.entries, {}, seed);
  assert.equal(value.questions.length, 2530);
  assert.ok(engine.validateRound(clone(value), dataset.entries));
  assert.equal(engine.gradeRound(value, value.questions.map(question => question.correctIndex)).correct, 2530);
  const byId = new Map(dataset.entries.map(item => [item.id, item]));
  assert.equal(value.questions.filter(question => question.direction === "ja-en").length, 487);
  for (const question of value.questions) {
    const source = byId.get(question.entryId);
    if (question.direction === "ja-en") {
      assert.deepEqual(clone(question.options.map(option => option.text).sort()),
        [source.englishAnswer || source.meanings.join("; "), ...source.englishDistractors].sort());
      continue;
    }
    const suffix = /[^\p{Script=Han}々]+$/u.exec(source.word)?.[0];
    if (suffix && /^[ぁ-ゖ]+$/u.test(suffix) && source.reading.endsWith(suffix) && /\p{Script=Han}/u.test(source.word)) {
      assert.ok(question.options.every(option => option.text.endsWith(suffix)), source.word + " must preserve " + suffix);
    }
    assert.ok(!question.options.some(option => option.entryId === null && source.readingVariants?.includes(option.text)));
  }
}
console.log("PASS: all 2,530 production prompts in Japanese → Kana, three seeds, written endings and accepted-reading guards.");

async function browserChecks() {
  const {chromium} = require("playwright-core");
  const browser = await chromium.launch({headless: true, executablePath: process.env.BROWSER_PATH || "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"});
  try {
    for (const url of [(process.env.READING_ROOM_URL || "http://127.0.0.1:8000") + "/#vocab-2500",
      pathToFileURL(path.join(ROOT, "dist/index.html")).href + "#vocab-2500"]) {
      const page = await browser.newPage({viewport: {width: 320, height: 800}});
      const errors = [];
      page.on("pageerror", error => errors.push(error.message));
      await page.goto(url);
      const quiz = page.locator("#vocab-2500");
      await quiz.waitFor({state: "visible"});
      const newQuiz = quiz.getByRole("button", {name: "NEW", exact: true});
      async function setup() {
        if (await newQuiz.count()) await newQuiz.click();
        else {
          const details = quiz.locator("details.vocab-2500-settings");
          if (await details.count()) await details.evaluate(element => { element.open = true; });
        }
      }
      await setup();
      await quiz.getByLabel("Quiz direction").selectOption("ja-kana");
      await quiz.getByLabel("Questions per round").selectOption("10");
      await quiz.getByRole("button", {name: /^(Start quiz|Start new round)$/u}).click();
      const sessionKey = "n2-reading-room.vocab2500.session.v1";
      const session = () => page.evaluate(key => JSON.parse(localStorage.getItem(key)), sessionKey);
      const saved = await session();
      const first = saved.round.questions[0];
      assert.match(await quiz.locator(".vocab-2500-eyebrow").last().textContent(),
        first.direction === "ja-en" ? /Japanese → English · Kana-only word/u : /Japanese → Kana/u);
      assert.equal(await quiz.locator("#vocab-2500-prompt").getAttribute("lang"), "ja");
      assert.deepEqual(await quiz.locator(".vocab-2500-option-text").evaluateAll(items => items.map(item => item.lang)),
        Array(4).fill(first.direction === "ja-en" ? "en" : "ja"));
      assert.equal(await quiz.locator(".vocab-2500-feedback, .vocab-2500-reading, .vocab-2500-meanings").count(), 0);
      assert.equal(saved.settings.direction, "ja-kana");
      await page.keyboard.press(String(first.correctIndex + 1));
      await page.keyboard.press("Enter");
      await quiz.locator(".vocab-2500-feedback").waitFor();
      assert.match(await quiz.locator("#vocab-2500-feedback-title").textContent(), /Correct!/u);
      await page.reload();
      await quiz.locator(".vocab-2500-feedback").waitFor();
      assert.equal(await quiz.locator("#vocab-2500-prompt").textContent(), first.prompt);
      assert.equal((await session()).settings.direction, "ja-kana");
      await quiz.getByRole("button", {name: "Next question", exact: true}).click();
      let missedId;
      for (let index = 1; index < 10; index++) {
        const question = (await session()).round.questions[index];
        const selection = index === 1 ? (question.correctIndex + 1) % 4 : question.correctIndex;
        if (index === 1) missedId = question.entryId;
        await quiz.locator('input[name="vocab-2500-answer"]').nth(selection).check();
        await quiz.getByRole("button", {name: "Check answer", exact: true}).click();
        await quiz.getByRole("button", {name: index === 9 ? "See results" : "Next question", exact: true}).click();
      }
      await quiz.getByRole("button", {name: "Retry missed (1)", exact: true}).click();
      const retry = await session();
      assert.equal(retry.round.direction, "ja-kana");
      assert.deepEqual(retry.round.questions.map(question => question.entryId), [missedId]);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      await page.locator("#reading-link").click();
      await page.locator("#vocab-2500-link").click();
      assert.equal((await session()).round.direction, "ja-kana");
      await setup();
      assert.equal(await quiz.getByLabel("Quiz direction").inputValue(), "ja-kana");
      await page.keyboard.press("Escape");
      await page.evaluate(key => {
        const saved = JSON.parse(localStorage.getItem(key));
        saved.round = Vocab2500Engine.createRound(N2_VOCAB_2500.entries, {direction: "ja-kana", ids: ["v0002", "v0021", "v0001", "v0283"], size: "all"});
        saved.answers = saved.round.questions.map(() => null);
        saved.position = 0;
        saved.selected = null;
        localStorage.setItem(key, JSON.stringify(saved));
      }, sessionKey);
      await page.reload();
      for (let index = 0; index < 4; index++) {
        const question = (await session()).round.questions[index];
        const english = question.direction === "ja-en";
        assert.deepEqual(await quiz.locator(".vocab-2500-option-text").allTextContents(), question.options.map(option => option.text));
        assert.deepEqual(await quiz.locator(".vocab-2500-option-text").evaluateAll(items => items.map(item => item.lang)), Array(4).fill(english ? "en" : "ja"));
        assert.match(await quiz.locator(".vocab-2500-eyebrow").last().textContent(), english ? /Kana-only word/u : /Japanese → Kana/u);
        if (question.entryId === "v0283") {
          assert.equal(await quiz.locator(".vocab-2500-context").textContent(), "食事のあとで散歩する。");
          assert.equal(await quiz.locator("fieldset").getAttribute("aria-describedby"), "vocab-2500-context");
        }
        await page.keyboard.press(String(question.correctIndex + 1));
        await page.keyboard.press("Enter");
        await quiz.locator(".vocab-2500-feedback").waitFor();
        await page.reload();
        await quiz.locator(".vocab-2500-feedback").waitFor();
        await page.keyboard.press("Enter");
      }
      assert.match(await quiz.locator(".vocab-2500-score").textContent(), /4\s*\/\s*4/u);
      assert.deepEqual(errors, []);
      await page.close();
    }
    console.log("PASS: Japanese → Kana setup, language tags, keyboard answers, feedback, reload, grading, retry, navigation and 320px layout over HTTP/file.");
  } finally { await browser.close(); }
}
if (process.argv.includes("--browser")) browserChecks().catch(error => { console.error(error); process.exitCode = 1; });
