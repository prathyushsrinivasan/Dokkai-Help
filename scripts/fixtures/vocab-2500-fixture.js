"use strict";

// SYNTHETIC DEVELOPMENT FIXTURE ONLY. These fabricated labels are not book
// vocabulary. Never copy this bank into dist/vocab-2500-data.js or production.
// Isolate preview saves even if this file and the production app share an
// HTTP origin (or file:// storage). The real UI still uses its contracted keys.
(() => {
  const prefix = "n2-reading-room.synthetic-vocab2500-preview.";
  let storage;
  try { storage = globalThis.localStorage; } catch { /* Adapter preserves failure. */ }
  Object.defineProperty(globalThis, "localStorage", {configurable: true, value: {
    getItem(key) { return storage.getItem(prefix + key); },
    setItem(key, value) { storage.setItem(prefix + key, value); },
    removeItem(key) { storage.removeItem(prefix + key); }
  }});
})();

globalThis.N2_VOCAB_2500 = {
  schemaVersion: 1,
  sourceTitle: "SYNTHETIC UI FIXTURE — not source vocabulary",
  entries: Array.from({length: 60}, (_, index) => ({
    id: "synthetic-" + String(index + 1).padStart(3, "0"),
    sourceNumber: null,
    word: "架空語" + String(index + 1),
    reading: "かくうご" + String(index + 1),
    meanings: ["synthetic meaning " + String(index + 1)],
    meaningOrigin: "original-gloss",
    chapter: "SYNTHETIC — not book data",
    pdfPages: [index + 1]
  }))
};

// The preview's local controls deliberately avoid routing or production files.
document.addEventListener("DOMContentLoaded", () => {
  globalThis.Vocab2500Quiz.init();
  globalThis.Vocab2500Quiz.show();
  document.getElementById("fixture-hide").addEventListener("click", () => globalThis.Vocab2500Quiz.hide());
  document.getElementById("fixture-show").addEventListener("click", () => globalThis.Vocab2500Quiz.show());
});
