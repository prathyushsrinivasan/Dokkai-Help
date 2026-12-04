"use strict";

// Extract additional accepted readings; never replace the book's answer text.
// Rebuild with --dictionary <local jmdict-eng JSON>, then rebuild the bank.
const fs = require("node:fs");
const path = require("node:path");
const {ROOT, readInputs, assemble} = require("./build-vocab-2500.cjs");
const {index, batches, audits, supplementary} = readInputs();
const entries = assemble(index, batches, audits, supplementary).dataset.entries;
const args = process.argv.slice(2);
if (args.length !== 2 || args[0] !== "--dictionary") throw new Error("Usage: node scripts/build-vocab-2500-readings.cjs --dictionary <jmdict-eng.json>");
const dictionary = JSON.parse(fs.readFileSync(args[1], "utf8"));
const normalize = value => value.normalize("NFKC");
const kana = value => normalize(value).replace(/[ァ-ヶ]/gu, char => String.fromCharCode(char.charCodeAt(0) - 0x60));
const primaryReading = value => kana(value).replace(/〈([^〉]*)〉/gu, (_, suffix) => suffix.split(/[／/]/u)[0])
  .replace(/[\[\]]/gu, "").split(/[／/、,;|\n]/u)[0].trim().replace(/^(.+)\(\1\)$/u, "$1");
const lookup = new Map();
for (const record of dictionary.words) {
  for (const word of [...record.kanji.map(item => item.text), ...record.kana.map(item => item.text)]) {
    const key = normalize(word);
    if (!lookup.has(key)) lookup.set(key, new Set());
    lookup.get(key).add(record);
  }
}
const variants = {};
for (const entry of entries) {
  const word = normalize(entry.word).replace(/〈[^〉]*〉/gu, "").replace(/[\[\]]/gu, "");
  const answer = primaryReading(entry.reading);
  const suffix = /〈([^〉]*)〉/u.exec(entry.word)?.[1].split(/[／/]/u)[0] || "";
  const forms = [[word, suffix]];
  if (word.endsWith("な")) forms.push([word.slice(0, -1), "な"]);
  const readings = new Set();
  for (const [form, ending] of forms) for (const record of lookup.get(form) || []) {
    const written = record.kanji.some(item => normalize(item.text) === form);
    for (const reading of record.kana) {
      if (written && !reading.appliesToKanji.includes("*") && !reading.appliesToKanji.some(value => normalize(value) === form)) continue;
      const value = kana(reading.text + ending).replace(/[・、\s]/gu, "");
      if (value !== answer) readings.add(value);
    }
  }
  if (readings.size) variants[entry.word] = [...readings].sort();
}
const output = {schemaVersion: 1, source: "JMdict / jmdict-eng " + dictionary.version,
  dictionaryDate: dictionary.dictDate, sourceUrl: "https://www.edrdg.org/jmdict/j_jmdict.html",
  license: "https://creativecommons.org/licenses/by-sa/4.0/", variants};
fs.writeFileSync(path.join(ROOT, "docs/vocab-2500/reading-variants.json"), JSON.stringify(output, null, 2) + "\n");
console.log("Extracted accepted reading variants for " + Object.keys(variants).length + " written forms.");
