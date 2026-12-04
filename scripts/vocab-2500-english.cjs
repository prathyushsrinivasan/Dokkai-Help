"use strict";

// Editorial quiz choices are separate from the book's transcribed answer glosses.
function attachEnglishChoices(dataset, source, contexts = "", answers = "") {
  const fail = message => { throw new Error("English distractors: " + message); };
  const clean = value => typeof value === "string" && value.trim() === value && value.length > 0 &&
    !/[<>\u0000-\u001f\u007f\ufffd]/u.test(value);
  const key = value => value.normalize("NFKC").toLowerCase().replace(/^(?:to|an?|the)\s+/u, "").trim();
  const byId = new Map(dataset.entries.map(entry => [entry.id, entry]));
  const choices = new Map(), examples = new Map(), glosses = new Map();
  function rows(text, consume) {
    for (const [offset, line] of text.replace(/^\uFEFF/u, "").split(/\r?\n/u).entries()) {
      if (!line.trim() || line.startsWith("#")) continue;
      const fields = line.split("|");
      if (!fields.every(clean)) fail("invalid text on line " + (offset + 1));
      const [id, word] = fields;
      if (!byId.has(id) || byId.get(id).word !== word) fail("unknown or mismatched entry " + id);
      consume(fields, byId.get(id));
    }
  }
  rows(source, ([id, , ...values], entry) => {
    if (choices.has(id)) fail("duplicate entry " + id);
    if (values.length !== 3 || values.some(value => !/[A-Za-z]/u.test(value)) ||
        new Set(values.map(key)).size !== 3) fail(id + " needs three distinct English choices");
    const senses = new Set(entry.meanings.flatMap(value => [value, ...value.split(/[;,/]|\s+or\s+/u)]).map(key));
    if (values.some(value => senses.has(key(value)))) fail(id + " repeats an answer sense");
    choices.set(id, values);
  });
  const missing = dataset.entries.filter(entry => !choices.has(entry.id));
  if (missing.length) fail("missing entries: " + missing.map(entry => entry.id).join(", "));
  rows(contexts, ([id, , example, ...extra]) => {
    if (examples.has(id) || extra.length || !clean(example) || !/[\p{Script=Han}\p{Script=Hiragana}]/u.test(example)) {
      fail("invalid or duplicate context for " + id);
    }
    examples.set(id, example);
  });
  rows(answers, ([id, , gloss, ...extra]) => {
    if (glosses.has(id) || extra.length || !clean(gloss) || !/[A-Za-z]/u.test(gloss)) fail("invalid quiz gloss for " + id);
    const senses = new Set(gloss.split(/[;,/]|\s+or\s+/u).map(key));
    if (choices.get(id).some(value => senses.has(key(value)))) fail(id + " repeats a clarified answer sense");
    glosses.set(id, gloss);
  });
  return {...dataset, englishChoiceVersion: 1, entries: dataset.entries.map(entry => ({...entry,
    englishDistractors: choices.get(entry.id), ...(examples.has(entry.id) ? {englishContext: examples.get(entry.id)} : {}),
    ...(glosses.has(entry.id) ? {englishAnswer: glosses.get(entry.id)} : {})}))};
}

module.exports = {attachEnglishChoices};
