"use strict";
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const crypto = require("node:crypto");
const root = path.join(__dirname, "..");
const source = JSON.parse(fs.readFileSync(path.join(root, "docs/kanji/bank.json"), "utf8"));
assert.equal(source.schemaVersion, 1);
assert.ok(source.entries.length > 0);
const ids = new Set(), words = new Set();
for (const entry of source.entries) {
  assert.match(entry.id, /^sk-[a-f0-9]{12}$/);
  assert.ok(!ids.has(entry.id) && !words.has(entry.word), "Duplicate source word");
  ids.add(entry.id); words.add(entry.word);
  assert.match(entry.word, /\p{Script=Han}/u);
  assert.ok(entry.readings.length && entry.readings.every(r => /^[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u.test(r)), entry.word);
  assert.ok(entry.meanings.length && entry.meanings.every(m => typeof m === "string" && m.trim()));
  for (const [key, min, max] of [["pages", 12, 138], ["indexPages", 140, 160]]) {
    assert.ok(entry[key].length && entry[key].every(p => Number.isInteger(p) && p >= min && p <= max), entry.word);
    for (const p of entry[key]) {
      const page = key === "pages" ? p + 1 : p;
      assert.ok(fs.existsSync(path.join(root, "dist/scans/kanji/p" + String(page).padStart(3, "0") + ".jpg")), "Missing source scan: " + page);
    }
  }
}
const data = {...source, version:crypto.createHash("sha256").update(JSON.stringify(source)).digest("hex").slice(0,16),
  weeks:["みる①", "つかう①", "よむ①", "かく", "つかう②", "みる②", "よむ②", "しる"]};
const output = "// Generated from docs/kanji/bank.json by scripts/build-kanji.cjs.\n" +
  "globalThis.N2_KANJI = " + JSON.stringify(data) + ";\n";
const target = path.join(root, "dist/kanji-data.js");
if (process.argv.includes("--check")) assert.equal(fs.readFileSync(target, "utf8"), output, "Generated kanji data is stale");
else fs.writeFileSync(target, output);
console.log("Kanji bank: " + source.entries.length + " unique words; readings, source scans, and generated data verified.");
