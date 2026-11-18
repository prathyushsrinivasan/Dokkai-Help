"use strict";

const crypto = require("node:crypto");

// Same fingerprint as the browser. Compatible legacy signatures are generated
// from the unchanged primary bank, never accepted just because IDs still exist.
function datasetSignature(data) {
  const value = JSON.stringify([data.schemaVersion, data.sourceTitle, data.entries.map(entry =>
    [entry.id, entry.sourceNumber, entry.word, entry.reading, entry.meanings, entry.meaningOrigin, entry.chapter, entry.pdfPages])]);
  let first = 2166136261, second = 5381;
  for (let i = 0; i < value.length; i++) {
    first = Math.imul(first ^ value.charCodeAt(i), 16777619);
    second = Math.imul(second, 33) ^ value.charCodeAt(i);
  }
  return "v1:" + data.entries.length + ":" + (first >>> 0).toString(16) + ":" + (second >>> 0).toString(16);
}

function lexicalKey(word) {
  return word.normalize("NFKC").replace(/〈(?:な|する|な[／/]する)〉/gu, "")
    .replace(/[［\[（(]([^］\]）)]*)[］\]）)]/gu, "$1")
    .replace(/[\s～~]/gu, "").replace(/な$/u, "");
}

function supplementaryBank(primary, source, metadata) {
  const ensure = (condition, message) => { if (!condition) throw new Error("Supplementary vocabulary: " + message); };
  ensure(metadata && metadata.schemaVersion === 1 && metadata.pdfPageCount === 314 &&
    /^[a-f0-9]{64}$/u.test(metadata.sourceSha256), "missing source provenance");
  const parents = new Map(primary.entries.map(entry => [Number(entry.sourceNumber), entry]));
  const existing = new Map(primary.entries.map(entry => [lexicalKey(entry.word), entry]));
  const added = new Map(), references = [], reused = [];
  let location = null, rowCount = 0;
  for (const [offset, raw] of source.replace(/^\uFEFF/u, "").split(/\r?\n/u).entries()) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("@")) {
      const match = /^@(index|page) (\d+)$/u.exec(line);
      ensure(match, "invalid location on line " + (offset + 1));
      location = {type: match[1], page: Number(match[2])};
      ensure(location.page >= 1 && location.page <= metadata.pdfPageCount &&
        (location.type !== "index" || location.page >= 281), "invalid PDF page");
      continue;
    }
    const fields = line.split("|");
    ensure(location && fields.length === 4 && fields.every(field => field.trim()), "incomplete row on line " + (offset + 1));
    const [number, word, reading, gloss] = fields;
    ensure(/^\d+$/u.test(number), "invalid source reference");
    const parent = location.type === "index" ? parents.get(Number(number)) : null;
    ensure(location.type !== "index" || parent, "unknown parent entry " + number);
    ensure(!/[<>\u0000-\u001f\ufffd]/u.test(word + reading + gloss) &&
      /^[\p{Script=Hiragana}\p{Script=Katakana}ー／・\s]+$/u.test(reading) && /[A-Za-z]/u.test(gloss),
      "invalid word, kana reading, or English gloss on line " + (offset + 1));
    const key = lexicalKey(word);
    const reference = {word, reading, pdfPage: location.page,
      ...(parent ? {parentId: parent.id} : {panel: Number(number)})};
    rowCount++;
    if (existing.has(key)) {
      reused.push({...reference, entryId: existing.get(key).id});
      continue;
    }
    const found = added.get(key);
    if (found) {
      // Repeated scans, alternate index readings, and panel/index cross-references
      // describe one lexical entry. Keep every source location in the audit.
      references.push({...reference, entryId: found.id});
      found.pdfPages = [...new Set([...found.pdfPages, location.page])].sort((a, b) => a - b);
      continue;
    }
    const id = "s" + crypto.createHash("sha256").update(key, "utf8").digest("hex").slice(0, 12);
    ensure(![...added.values()].some(entry => entry.id === id), "ID collision");
    const nearest = primary.entries.findLast(entry => entry.pdfPages[0] <= location.page);
    const entry = {id, sourceNumber: null, word, reading, meanings: gloss.split(/;\s*/u),
      meaningOrigin: "original-gloss", chapter: parent?.chapter || nearest?.chapter || "補足表現",
      pdfPages: [location.page]};
    added.set(key, entry);
    references.push({...reference, entryId: id});
  }
  ensure(rowCount === metadata.reviewedRows, "row count differs from reviewed inventory");
  ensure(added.size === metadata.additionalEntryCount, "additional entry count differs from reviewed inventory");
  const entries = [...added.values()];
  // Entries listed beside the same numbered source word may be synonyms,
  // variants, or opposites. Exclude the entire source family as distractors;
  // this remains safe even when their original English glosses use different wording.
  const families = new Map();
  for (const reference of [...references, ...reused]) {
    if (!reference.parentId) continue;
    if (!families.has(reference.parentId)) families.set(reference.parentId, new Set([reference.parentId]));
    families.get(reference.parentId).add(reference.entryId);
  }
  const relations = new Map();
  for (const family of families.values()) for (const id of family) {
    if (!relations.has(id)) relations.set(id, new Set());
    for (const other of family) if (other !== id) relations.get(id).add(other);
  }
  const combined = [...primary.entries, ...entries].map(entry => relations.has(entry.id) ?
    {...entry, relatedIds: [...relations.get(entry.id)].sort()} : entry);
  return {dataset: {...primary, entries: combined,
    coverage: {primary: primary.entries.length, supplementary: entries.length},
    compatibleProgressSignatures: [datasetSignature(primary)]},
    audit: {reviewedRows: rowCount, additionalEntryCount: entries.length, references, reused}};
}

module.exports = {datasetSignature, lexicalKey, supplementaryBank};
