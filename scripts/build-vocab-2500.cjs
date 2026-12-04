"use strict";

// Offline assembly only. The browser loads the resulting script, including on file://.
const fs = require("node:fs");
const path = require("node:path");
const {supplementaryBank} = require("./vocab-2500-supplementary.cjs");
const {attachEnglishChoices} = require("./vocab-2500-english.cjs");

const ROOT = path.resolve(__dirname, "..");
const FIELDS = ["id", "sourceNumber", "word", "reading", "meanings", "meaningOrigin", "chapter", "pdfPages"];
const normalize = text => text.normalize("NFKC").trim().replace(/\s+/gu, " ").toLowerCase();

function requireThat(condition, message) {
  if (!condition) throw new Error(message);
}

function text(value, label, {allowEmpty = false, allowUnknown = false} = {}) {
  requireThat(typeof value === "string" && (allowEmpty || value.trim()), label + ": expected text");
  requireThat(!/[<>\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\ufffd]/u.test(value), label + ": HTML, control character, or replacement character");
  requireThat(!/(?:javascript|vbscript)\s*:|data\s*:\s*text\/html/iu.test(value), label + ": executable text");
  requireThat(!/^(?:TODO|TBD|PLACEHOLDER|SOURCE_HEADWORD|SOURCE_KANA_READING|\?+)$/iu.test(value.trim()) &&
    (allowUnknown || !/^UNKNOWN$/iu.test(value.trim())), label + ": placeholder");
}

function pages(value, pageCount, label) {
  requireThat(Array.isArray(value) && value.length > 0, label + ": missing pages");
  requireThat(value.every((page, index) => Number.isInteger(page) && page >= 1 && page <= pageCount &&
    (index === 0 || page > value[index - 1])), label + ": pages must be unique, increasing, 1-based PDF pages within the source");
}

function validateIndex(index) {
  requireThat(index && typeof index === "object" && !Array.isArray(index), "Source index must be an object");
  text(index.sourceTitle, "sourceTitle");
  requireThat(Number.isInteger(index.pdfPageCount) && index.pdfPageCount > 0, "Invalid pdfPageCount");
  requireThat(Number.isInteger(index.expectedEntryCount) && index.expectedEntryCount > 0, "Invalid expectedEntryCount");
  requireThat(Number.isInteger(index.actualEntryCount) && index.actualEntryCount > 0, "Invalid actualEntryCount");
  requireThat(Array.isArray(index.entries) && index.entries.length === index.actualEntryCount, "Source inventory length must equal actualEntryCount");
  // The plan permits a different actual count, but requires an explicit resolution.
  // Chat 1 can supply this optional field without changing the entry-slot schema.
  if (index.expectedEntryCount !== index.actualEntryCount) {
    text(index.countDiscrepancyResolution, "countDiscrepancyResolution (required when counts differ)");
  }
  let previousPage = 0;
  index.entries.forEach((entry, offset) => {
    requireThat(entry && typeof entry === "object", "Invalid inventory slot " + offset);
    const id = "v" + String(offset + 1).padStart(4, "0");
    requireThat(entry.id === id, "Source inventory must use sequential source-order IDs; expected " + id);
    requireThat(entry.sourceNumber === null || typeof entry.sourceNumber === "string", id + ": invalid sourceNumber");
    if (entry.sourceNumber !== null) text(entry.sourceNumber, id + " sourceNumber");
    text(entry.chapter, id + " chapter", {allowEmpty: true});
    pages(entry.pdfPages, index.pdfPageCount, id);
    requireThat(entry.pdfPages[0] >= previousPage, id + ": source pages go backwards");
    previousPage = entry.pdfPages[0];
  });
  return index;
}

function validateEntry(entry, slot, pageCount) {
  const label = slot.id;
  requireThat(entry && typeof entry === "object" && !Array.isArray(entry), label + ": invalid entry");
  requireThat(FIELDS.every(field => Object.hasOwn(entry, field)), label + ": missing required field");
  requireThat(Object.keys(entry).every(field => FIELDS.includes(field)), label + ": unknown field");
  requireThat(entry.id === slot.id, label + ": mismatched ID");
  for (const field of ["word", "reading", "chapter"]) text(entry[field], label + " " + field, {allowEmpty: field === "chapter"});
  requireThat(entry.sourceNumber === slot.sourceNumber && entry.chapter === slot.chapter, label + ": source metadata differs from inventory");
  pages(entry.pdfPages, pageCount, label);
  requireThat(JSON.stringify(entry.pdfPages) === JSON.stringify(slot.pdfPages), label + ": pages differ from inventory");
  requireThat(["source", "original-gloss"].includes(entry.meaningOrigin), label + ": invalid meaningOrigin");
  requireThat(Array.isArray(entry.meanings) && entry.meanings.length > 0, label + ": missing meanings");
  entry.meanings.forEach(meaning => {
    // "unknown" is the verified English gloss for 見知らぬ and 不明, not a gap.
    text(meaning, label + " meaning", {allowUnknown: true});
    requireThat(/[A-Za-z]/u.test(meaning), label + ": expected an English gloss");
  });
  requireThat(new Set(entry.meanings.map(normalize)).size === entry.meanings.length, label + ": duplicate meanings");
  // These checks reject gaps; only the batch owner's scan review can verify accuracy.
  return entry;
}

function validateAudit(audit, name) {
  requireThat(typeof audit === "string" && audit.trim(), name + ": missing proofreading audit");
  // Explicit attestation avoids guessing whether free-form Markdown resolves a gap.
  // Put this exact marker in an audit only after all source uncertainties are resolved.
  requireThat(/^<!-- vocab-2500-audit: resolved -->\s*$/mu.test(audit),
    name + ": needs a completed scan review and the marker <!-- vocab-2500-audit: resolved -->; do not mark pending source work resolved");
}

function assemble(index, batches, audits, supplementary) {
  validateIndex(index);
  requireThat(Array.isArray(batches) && batches.length === 6, "Exactly six batches are required");
  requireThat(Array.isArray(audits) && audits.length === 6, "Exactly six audits are required");
  const slots = new Map(index.entries.map(entry => [entry.id, entry]));
  const seen = new Map();
  batches.forEach((batch, offset) => {
    const name = String(offset + 1).padStart(2, "0");
    requireThat(Array.isArray(batch) && batch.length > 0, "Batch " + name + " must be a nonempty JSON array");
    validateAudit(audits[offset], "Batch " + name);
    let previous = 0;
    for (const entry of batch) {
      requireThat(entry && slots.has(entry.id), "Batch " + name + ": unknown ID " + entry?.id);
      requireThat(!seen.has(entry.id), "Duplicate ID " + entry.id);
      const ordinal = Number(entry.id.slice(1));
      requireThat(ordinal > previous, "Batch " + name + ": entries are not in source order");
      previous = ordinal;
      validateEntry(entry, slots.get(entry.id), index.pdfPageCount);
      seen.set(entry.id, entry);
    }
  });
  const missing = index.entries.filter(slot => !seen.has(slot.id)).map(slot => slot.id);
  requireThat(!missing.length, "Missing " + missing.length + " source entries: " + missing.slice(0, 20).join(", "));
  // Also require disjoint source-order ranges across the six handoffs. Boundaries
  // come from the actual inventory rather than assuming the title proves 2,500.
  const handedOff = batches.flat().map(entry => entry.id);
  requireThat(handedOff.every((id, offset) => id === index.entries[offset].id), "Batch boundaries do not follow the source inventory order");
  const entries = index.entries.map(slot => seen.get(slot.id));
  const words = new Map();
  for (const entry of entries) {
    const key = normalize(entry.word);
    if (!words.has(key)) words.set(key, []);
    words.get(key).push(entry.id);
  }
  const duplicates = [...words].filter(([, ids]) => ids.length > 1).map(([word, ids]) => ({word, ids}));
  const primary = {schemaVersion: 1, sourceTitle: index.sourceTitle, entries};
  if (supplementary) {
    const result = supplementaryBank(primary, supplementary.source, supplementary.metadata);
    return {...result, duplicates};
  }
  return {dataset: primary, duplicates};
}

function serialize(dataset) {
  return "// Generated by scripts/build-vocab-2500.cjs from source vocabulary and editorial quiz choices.\n" +
    "globalThis.N2_VOCAB_2500 = " + JSON.stringify(dataset, null, 2)
      .replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029") + ";\n";
}

function readInputs(root = ROOT) {
  const directory = path.join(root, "docs", "vocab-2500");
  const files = ["source-index.json", ...Array.from({length: 6}, (_, offset) =>
    "batches/" + String(offset + 1).padStart(2, "0") + ".json"), ...Array.from({length: 6}, (_, offset) =>
    "batches/" + String(offset + 1).padStart(2, "0") + "-audit.md")];
  const missing = files.filter(file => !fs.existsSync(path.join(directory, file)));
  requireThat(!missing.length, "Source inputs are not ready:\n" + missing.map(file => "  docs/vocab-2500/" + file).join("\n"));
  const read = file => fs.readFileSync(path.join(directory, file), "utf8").replace(/^\uFEFF/u, "");
  const json = file => {
    try { return JSON.parse(read(file)); }
    catch (error) { throw new Error(file + ": " + error.message); }
  };
  const supplementaryFile = "supplementary.tsv";
  if (root === ROOT || fs.existsSync(path.join(directory, "supplementary-source.json"))) {
    requireThat(fs.existsSync(path.join(directory, supplementaryFile)) &&
      fs.existsSync(path.join(directory, "supplementary-source.json")), "Supplementary source inputs are missing");
  }
  const supplementary = fs.existsSync(path.join(directory, supplementaryFile)) ? {
    source: read(supplementaryFile), metadata: json("supplementary-source.json")
  } : undefined;
  const english = fs.existsSync(path.join(directory, "english-distractors.tsv")) ? {
    source: read("english-distractors.tsv"), contexts: read("english-contexts.tsv"), answers: read("english-answers.tsv")
  } : undefined;
  requireThat(root !== ROOT || english, "English distractor source is missing");
  return {index: json(files[0]), batches: files.slice(1, 7).map(json), audits: files.slice(7).map(read), supplementary, english};
}

function build({root = ROOT, check = false} = {}) {
  const {index, batches, audits, supplementary, english} = readInputs(root);
  const result = assemble(index, batches, audits, supplementary);
  if (english) result.dataset = attachEnglishChoices(result.dataset, english.source, english.contexts, english.answers);
  const variantsFile = path.join(root, "docs", "vocab-2500", "reading-variants.json");
  if (root === ROOT || fs.existsSync(variantsFile)) {
    const source = JSON.parse(fs.readFileSync(variantsFile, "utf8"));
    requireThat(source.schemaVersion === 1 && source.variants && typeof source.variants === "object" &&
      !Array.isArray(source.variants), "Invalid accepted-reading source");
    const words = new Set(result.dataset.entries.map(entry => entry.word));
    for (const [word, readings] of Object.entries(source.variants)) {
      requireThat(words.has(word) && Array.isArray(readings) && readings.length &&
        readings.every(reading => typeof reading === "string" && /^[\p{Script=Hiragana}ー]+$/u.test(reading)),
      "Invalid accepted readings for " + word);
    }
    result.dataset.entries = result.dataset.entries.map(entry => Object.hasOwn(source.variants, entry.word) ?
      {...entry, readingVariants: source.variants[entry.word]} : entry);
  }
  const script = serialize(result.dataset);
  const output = path.join(root, "dist", "vocab-2500-data.js");
  if (check) {
    requireThat(fs.existsSync(output) && fs.readFileSync(output, "utf8").replace(/\r\n/gu, "\n") === script,
      "Production bank is missing or stale. Run node scripts/build-vocab-2500.cjs");
  } else {
    // Finish every validation before touching the production output. Atomic rename
    // preserves any existing bank if validation or the temporary write fails.
    fs.mkdirSync(path.dirname(output), {recursive: true});
    const temporary = output + "." + process.pid + ".tmp";
    try {
      fs.writeFileSync(temporary, script, {encoding: "utf8", flag: "wx"});
      fs.renameSync(temporary, output);
    } finally {
      if (fs.existsSync(temporary)) fs.unlinkSync(temporary);
    }
  }
  return {...result, output};
}

if (require.main === module) {
  try {
    requireThat(process.argv.slice(2).every(arg => arg === "--check"), "Usage: node scripts/build-vocab-2500.cjs [--check]");
    const result = build({check: process.argv.includes("--check")});
    console.log("Validated " + result.dataset.entries.length + " source entries; " + result.duplicates.length + " duplicate headword groups retained for review.");
    for (const duplicate of result.duplicates) console.log("Review headword " + duplicate.word + ": " + duplicate.ids.join(", "));
    console.log((process.argv.includes("--check") ? "Current: " : "Wrote: ") + result.output);
  } catch (error) {
    console.error("Vocabulary build failed: " + error.message);
    process.exitCode = 1;
  }
}

module.exports = {ROOT, validateIndex, validateEntry, validateAudit, assemble, serialize, readInputs, build};
