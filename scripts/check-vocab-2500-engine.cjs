"use strict";

// SYNTHETIC fixtures only. None of these records come from the source book or
// are loaded into the production dataset. Run: node scripts/check-vocab-2500-engine.cjs
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const filename = path.join(__dirname, "..", "dist", "vocab-2500-engine.js");
const context = vm.createContext({}); // No DOM, localStorage, require, or browser globals.
vm.runInContext(fs.readFileSync(filename, "utf8"), context, { filename });
const engine = context.Vocab2500Engine;
const plain = value => JSON.parse(JSON.stringify(value));
const clone = plain;
function seeded(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 0x100000000;
  };
}
function entry(id, word, meanings, reading = word) {
  return { id, sourceNumber: null, word, reading, meanings, meaningOrigin: "original-gloss",
    chapter: "SYNTHETIC ENGINE TEST FIXTURE", pdfPages: [1] };
}
const bank = Array.from({ length: 64 }, (_, i) =>
  entry("synthetic-" + i, "架空語" + i, ["synthetic sense " + i], "かくうご" + i));
function freeze(value) {
  Object.freeze(value);
  for (const item of Object.values(value)) if (item && typeof item === "object") freeze(item);
  return value;
}
freeze(bank);
const normalize = value => value.normalize("NFKC").toLowerCase().replace(/\s+/gu, " ").trim();
let checks = 0;
function test(name, run) {
  run();
  checks++;
  console.log("PASS " + name);
}
function assertMembership(round, entries) {
  const map = new Map(entries.map(item => [item.id, item]));
  assert.equal(new Set(round.questions.map(question => question.entryId)).size, round.questions.length);
  for (const question of round.questions) {
    const target = map.get(question.entryId);
    assert.ok(target);
    assert.equal(question.prompt, round.direction === "ja-en" ? target.word : target.meanings.join("; "));
    assert.equal(question.options.length, 4);
    assert.equal(new Set(question.options.map(option => option.entryId)).size, 4);
    assert.equal(new Set(question.options.map(option => normalize(option.text))).size, 4);
    assert.equal(question.options[question.correctIndex].entryId, question.entryId);
    assert.equal(question.options.filter(option => option.entryId === question.entryId).length, 1);
    for (const option of question.options) {
      const source = map.get(option.entryId);
      assert.ok(source);
      assert.equal(option.text, round.direction === "ja-en" ? source.meanings.join("; ") : source.word);
    }
  }
  assert.equal(engine.validateRound(round, entries), true);
}

test("buildless global API loads without browser/Node dependencies", () => {
  assert.deepEqual(Object.keys(engine).sort(), ["createRound", "gradeRound", "validateRound"]);
  assert.ok(Object.isFrozen(engine));
});

test("both directions: membership, no repeats, all sizes and capped counts", () => {
  for (const direction of ["ja-en", "en-ja"]) {
    for (const size of [1, 10, 25, 50, 100, "all", 1000]) {
      const round = engine.createRound(bank, { direction, size }, seeded(42));
      assert.equal(round.questions.length, size === "all" ? bank.length : Math.min(size, bank.length));
      assertMembership(round, bank);
    }
  }
  assert.equal(engine.createRound(bank, {}, seeded(1)).questions.length, bank.length);
});

test("seeded Fisher–Yates order and choices reproduce, vary and use all answer slots", () => {
  const first = engine.createRound(bank, { size: "all" }, seeded(17));
  assert.deepEqual(plain(first), plain(engine.createRound(bank, { size: "all" }, seeded(17))));
  assert.notDeepEqual(plain(first), plain(engine.createRound(bank, { size: "all" }, seeded(18))));
  assert.notDeepEqual(first.questions.map(q => q.entryId).join(), bank.map(e => e.id).join());
  assert.equal(new Set(first.questions.map(q => q.correctIndex)).size, 4);
  // Constant RNG makes this small exact result calculable, rather than a flaky frequency test.
  const small = engine.createRound(bank.slice(0, 4), { size: "all" }, () => 0);
  assert.deepEqual(plain(small.questions.map(q => q.entryId)), [bank[1].id, bank[2].id, bank[3].id, bank[0].id]);
  assert.equal(small.questions[0].correctIndex, 3);
});

test("retry IDs restrict prompts only, deduplicate, and cap to eligible prompts", () => {
  const ids = [bank[7].id, bank[21].id, bank[7].id];
  for (const direction of ["ja-en", "en-ja"]) {
    const round = engine.createRound(bank, { direction, size: 50, ids }, seeded(11));
    assert.deepEqual(plain(round.questions.map(q => q.entryId).sort()), [bank[21].id, bank[7].id].sort());
    assert.ok(round.questions.every(q => q.options.some(o => !ids.includes(o.entryId))));
    assertMembership(round, bank);
  }
  assert.equal(engine.createRound(bank, { ids: [], size: "all" }).questions.length, 0);
});

test("carried words are additional, unique and shuffled among regular questions", () => {
  const large = Array.from({length: 140}, (_, i) =>
    entry("carry-" + i, "架空復習語" + i, ["synthetic carry sense " + i]));
  const carryIds = freeze([large[0].id, large[1].id, large[2].id, large[0].id]);
  for (const direction of ["ja-en", "en-ja"]) {
    const orders = new Set();
    for (let seed = 0; seed < 5; seed++) {
      const round = engine.createRound(large, {direction, size: 100, carryIds}, seeded(seed));
      const ids = plain(round.questions.map(question => question.entryId));
      assert.equal(ids.length, 103, "100 regular words plus three distinct carried words");
      assert.equal(ids.filter(id => !carryIds.includes(id)).length, 100);
      for (const id of carryIds) assert.equal(ids.filter(value => value === id).length, 1);
      assert.ok(ids.slice(0, 100).some(id => carryIds.includes(id)), "Carried words are not appended as a block");
      assert.ok(ids.slice(100).some(id => !carryIds.includes(id)));
      orders.add(ids.join(","));
      assertMembership(round, large);
      assert.deepEqual(plain(round), plain(engine.createRound(large, {direction, size: 100, carryIds}, seeded(seed))));
    }
    assert.equal(orders.size, 5, "Different seeds shuffle the combined round");
  }
});

test("carry-over caps at the bank and respects prompt restrictions", () => {
  const carryIds = bank.slice(0, 5).map(record => record.id);
  for (const size of [10, 100, "all"]) {
    const round = engine.createRound(bank, {size, carryIds}, seeded(18));
    assert.equal(round.questions.length, size === 10 ? 15 : bank.length);
    assertMembership(round, bank);
  }
  const allCarried = engine.createRound(bank, {size: 10, carryIds: bank.map(record => record.id)}, seeded(19));
  assert.equal(allCarried.questions.length, bank.length);
  assertMembership(allCarried, bank);
  const ids = [bank[0].id, bank[10].id];
  const retry = engine.createRound(bank, {size: "all", ids, carryIds}, seeded(20));
  assert.deepEqual(plain(retry.questions.map(question => question.entryId).sort()), ids.slice().sort());
  assertMembership(retry, bank);
});

const aliases = [
  entry("target", "架空標的／架空別形", ["to gather; assemble", "collect (bring together)"], "かくうひょうてき"),
  entry("same-word", "架空標的", ["separate synthetic sense"]),
  entry("variant-word", "架空別形", ["another synthetic sense"]),
  entry("shared-sense", "架空同義", ["ＧＡＴＨＥＲ", "unrelated extra sense"]),
  entry("semicolon-sense", "架空列挙", ["elsewhere; ASSEMBLE"]),
  entry("parenthetical-sense", "架空括弧", ["  bring   together  "]),
  entry("slash-sense", "架空斜線", ["collect / fictitious other"]),
  entry("or-sense", "架空選言", ["made up or gather"]),
  entry("newline-sense", "架空改行", ["elsewhere\ngather"]),
  ...bank.slice(0, 8)
];
test("shared senses, written variants, normalization and parenthetical aliases are unsafe", () => {
  for (const direction of ["ja-en", "en-ja"]) {
    for (let seed = 0; seed < 25; seed++) {
      const round = engine.createRound(aliases, { direction, ids: ["target"] }, seeded(seed));
      assert.ok(round.questions[0].options.every(o => o.entryId === "target" || o.entryId.startsWith("synthetic-")));
      assertMembership(round, aliases);
    }
    // Valid target entries remain eligible even though some distractors collide.
    const all = engine.createRound(aliases, { direction, size: "all" }, seeded(13));
    assert.equal(all.questions.length, aliases.length);
    assertMembership(all, aliases);
  }
});

test("kana listed variants conflict, while distinct kanji homophones stay usable", () => {
  const entries = [
    entry("kanji", "架空", ["synthetic alpha"], "かくう"),
    entry("kana", "カクウ", ["synthetic beta"], "カクウ"),
    entry("homophone", "仮空", ["synthetic gamma"], "かくう"),
    ...bank.slice(0, 4)
  ];
  for (const direction of ["ja-en", "en-ja"]) {
    const round = engine.createRound(entries, { direction, ids: ["kanji"] }, () => 0);
    assert.ok(round.questions[0].options.some(o => o.entryId === "homophone"));
    assert.ok(round.questions[0].options.every(o => o.entryId !== "kana"));
    assertMembership(round, entries);
  }
});

test("reverse shared meanings and same-headword different senses cannot be distractors", () => {
  const entries = [
    entry("a", "架空一", ["synthetic shared", "unique alpha"]),
    entry("b", "架空二", ["synthetic shared", "unique beta"]),
    entry("c", "架空一", ["unique gamma"]), ...bank.slice(0, 4)
  ];
  for (const direction of ["ja-en", "en-ja"]) {
    const round = engine.createRound(entries, { direction, size: "all" }, seeded(4));
    assertMembership(round, entries);
    const question = round.questions.find(q => q.entryId === "a");
    assert.ok(question.options.every(o => !["b", "c"].includes(o.entryId)));
  }
});

test("canonically equivalent Unicode senses cannot become alternative correct answers", () => {
  const entries = [entry("composed", "架空合成", ["café"]),
    entry("decomposed", "架空分解", ["cafe\u0301"]), ...bank.slice(0, 5)];
  for (const direction of ["ja-en", "en-ja"]) {
    const round = engine.createRound(entries, { direction, size: "all" }, seeded(8));
    const question = round.questions.find(q => q.entryId === "composed");
    assert.ok(question.options.every(o => o.entryId !== "decomposed"));
    assertMembership(round, entries);
  }
});

test("normalized duplicate option displays are skipped without losing target coverage", () => {
  const entries = [
    entry("a", "架空Ａ", ["DUPLICATE sense"]),
    entry("b", "架空A", ["  duplicate   sense  "]), ...bank.slice(0, 8)
  ];
  for (const direction of ["ja-en", "en-ja"]) {
    for (let seed = 0; seed < 15; seed++) {
      const round = engine.createRound(entries, { direction, size: "all" }, seeded(seed));
      assert.equal(round.questions.length, entries.length);
      assertMembership(round, entries);
    }
  }
});

test("insufficient choices report all affected eligible IDs without dropping prompts", () => {
  for (const direction of ["ja-en", "en-ja"]) {
    assert.throws(() => engine.createRound(bank.slice(0, 3), { direction, size: 1 }), error => {
      assert.equal(error.code, "INSUFFICIENT_SAFE_DISTRACTORS");
      assert.equal(error.direction, direction);
      assert.deepEqual(plain(error.entryIds), bank.slice(0, 3).map(e => e.id));
      assert.match(error.message, /synthetic-0/);
      return true;
    });
  }
  const entries = [entry("unsafe", "架空難問", bank.slice(0, 4).map(e => e.meanings[0])), ...bank.slice(0, 6)];
  assert.throws(() => engine.createRound(entries, { size: 1 }, seeded(9)), error =>
    error.entryIds.length === 1 && error.entryIds[0] === "unsafe");
  // An unsafe entry outside the retry set does not block safe prompts.
  assertMembership(engine.createRound(entries, { ids: [bank[4].id] }, seeded(9)), entries);
  const duplicates = [entry("target", "標的", ["target"]),
    ...Array.from({ length: 5 }, (_, i) => entry("duplicate-" + i, "重複", ["duplicate"]))];
  for (const direction of ["ja-en", "en-ja"]) {
    assert.throws(() => engine.createRound(duplicates, { direction, ids: ["target"] }), error =>
      error.code === "INSUFFICIENT_SAFE_DISTRACTORS" && error.entryIds[0] === "target");
  }
});

test("grading distinguishes correct, wrong and unanswered; missed IDs retain prompt order", () => {
  const round = engine.createRound(bank, { size: 4 }, seeded(3));
  const answers = [round.questions[0].correctIndex, (round.questions[1].correctIndex + 1) % 4, null];
  assert.deepEqual(plain(engine.gradeRound(round, answers)), {
    correct: 1, answered: 2, total: 4, missedIds: plain(round.questions.slice(1).map(q => q.entryId))
  });
  assert.deepEqual(plain(engine.gradeRound(round, round.questions.map(q => q.correctIndex))), {
    correct: 4, answered: 4, total: 4, missedIds: []
  });
  assert.equal(engine.gradeRound(round, []).answered, 0);
  for (const bad of [["0"], [-1], [4], [NaN], [false], {}, Array(5).fill(null)]) {
    assert.throws(() => engine.gradeRound(round, bad));
  }
});

test("JSON restoration is validated against the current bank in both directions", () => {
  for (const direction of ["ja-en", "en-ja"]) {
    const round = engine.createRound(bank, { direction }, seeded(8));
    assert.equal(engine.validateRound(clone(round), bank), true);
    const target = round.questions[0].entryId;
    const changed = clone(bank);
    changed.find(e => e.id === target).meanings[0] += " changed";
    assert.equal(engine.validateRound(round, changed), false);
    assert.equal(engine.validateRound(round, bank.filter(e => e.id !== target)), false);
    assert.equal(engine.validateRound(round, null), false);
  }
});

test("malformed/stale/tampered rounds never validate or throw during validation", () => {
  const original = engine.createRound(bank, { size: 4 }, seeded(14));
  const corruptions = [
    r => { r.direction = "wrong"; },
    r => { r.questions = {}; },
    r => { r.questions[0] = null; },
    r => { r.questions[0].entryId = "missing"; },
    r => { r.questions[0].prompt += " altered"; },
    r => { r.questions[0].options.pop(); },
    r => { r.questions[0].options[0] = null; },
    r => { r.questions[0].options[0].entryId = "missing"; },
    r => { r.questions[0].options[0].text += " altered"; },
    r => { r.questions[0].options[1] = r.questions[0].options[0]; },
    r => { r.questions[0].options[1].text = r.questions[0].options[0].text.toUpperCase(); },
    r => { r.questions[0].correctIndex = (r.questions[0].correctIndex + 1) % 4; },
    r => { r.questions[0].correctIndex = "0"; },
    r => { r.questions[0].correctIndex = -1; },
    r => { r.questions.push(r.questions[0]); }
  ];
  for (const corrupt of corruptions) {
    const round = clone(original);
    corrupt(round);
    assert.equal(engine.validateRound(round, bank), false);
  }
  for (const round of [null, undefined, false, [], {}, { direction: "ja-en", questions: [null] }]) {
    assert.equal(engine.validateRound(round, bank), false);
    assert.throws(() => engine.gradeRound(round, []));
  }
  // A forged choice may be valid bank data and still an alternative correct answer.
  for (const direction of ["ja-en", "en-ja"]) {
    const round = clone(engine.createRound(aliases, { direction, ids: ["target"] }, seeded(4)));
    const index = (round.questions[0].correctIndex + 1) % 4;
    const synonym = aliases.find(e => e.id === "shared-sense");
    round.questions[0].options[index] = {
      entryId: synonym.id, text: direction === "ja-en" ? synonym.meanings.join("; ") : synonym.word
    };
    assert.equal(engine.validateRound(round, aliases), false);
  }
});

test("invalid banks/options/RNG fail explicitly and frozen inputs remain untouched", () => {
  for (const entries of [null, {}, [null], Array(4), [{ id: "a" }], [bank[0], bank[0]],
    [{ ...bank[0], meanings: [] }], [{ ...bank[0], meanings: Array(1) }],
    [{ ...bank[0], meanings: [" "] }]]) {
    assert.throws(() => engine.createRound(entries));
  }
  for (const options of [null, [], { direction: "wrong" }, { size: 0 }, { size: -1 },
    { size: 1.5 }, { size: NaN }, { size: "10" }, { size: Infinity },
    { ids: "synthetic-1" }, { ids: ["missing"] }, { ids: [null] }, { ids: Array(1) },
    { carryIds: null }, { carryIds: "synthetic-1" }, { carryIds: ["missing"] },
    { carryIds: [null] }, { carryIds: Array(1) }]) {
    assert.throws(() => engine.createRound(bank, options));
  }
  for (const value of [-0.1, 1, Infinity, NaN, "0", undefined]) {
    assert.throws(() => engine.createRound(bank, {}, () => value), /rng/);
  }
  assert.throws(() => engine.createRound(bank, {}, null), /rng/);
  const before = JSON.stringify(bank);
  const options = freeze({ ids: [bank[2].id, bank[9].id], size: "all", direction: "en-ja" });
  const round = engine.createRound(bank, options, seeded(99));
  engine.gradeRound(round, freeze([null, null]));
  engine.validateRound(round, bank);
  assert.equal(JSON.stringify(bank), before);
  assert.equal(engine.createRound([], { size: "all" }).questions.length, 0);
});

test("2,500-entry synthetic bank retains every prompt in both directions", () => {
  const large = Array.from({ length: 2500 }, (_, i) =>
    entry("scale-" + i, "架空規模語" + i, ["synthetic scale sense " + i], "かくうきぼご" + i));
  for (const direction of ["ja-en", "en-ja"]) {
    const defaultRound = engine.createRound(large, { direction }, seeded(2026));
    assert.equal(defaultRound.questions.length, 100);
    assertMembership(defaultRound, large);
    const started = performance.now();
    const round = engine.createRound(large, { direction, size: "all" }, seeded(2026));
    assert.equal(round.questions.length, 2500);
    assertMembership(round, large);
    console.log("  " + direction + ": all 2,500 prompts generated and validated in " +
      Math.round(performance.now() - started) + " ms");
  }
});

test("source-related entries cannot compete even with differently worded meanings", () => {
  const related = bank.map(record => ({...record}));
  related[0].relatedIds = [related[1].id, related[2].id];
  for (const direction of ["ja-en", "en-ja"]) {
    const round = engine.createRound(related, {direction, size: "all"}, seeded(82));
    for (const question of round.questions) {
      if (question.entryId === related[0].id) {
        assert.ok(question.options.every(option => ![related[1].id, related[2].id].includes(option.entryId)));
      } else if ([related[1].id, related[2].id].includes(question.entryId)) {
        assert.ok(question.options.every(option => option.entryId !== related[0].id));
      }
    }
    assert.ok(engine.validateRound(round, related));
  }
  related[0].relatedIds = ["missing"];
  assert.throws(() => engine.createRound(related), /relatedIds/);
});

console.log("\n" + checks + " deterministic engine checks passed (synthetic data only).");
