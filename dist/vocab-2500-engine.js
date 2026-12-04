/* Buildless, data-only quiz engine. Load before vocab-2500-quiz.js.
 * No book data, DOM access, storage, or external dependencies belong here.
 *
 * createRound throws on bad input. If any eligible prompt cannot have four
 * safe choices, it throws an Error with code INSUFFICIENT_SAFE_DISTRACTORS,
 * direction, and entryIds (all affected eligible IDs). No prompts are silently
 * dropped. ids restricts prompts only; the full bank supplies distractors.
 * carryIds adds eligible words on top of size, without duplicates. The complete
 * question list is shuffled so carried words are mixed into the round.
 *
 * Ambiguity checks use the supplied written forms, kana variants, and English
 * senses (including delimited/parenthesized alternatives). They cannot infer
 * synonyms not expressed in the bank; those still require source review.
 * validateRound verifies the answer key/text against the CURRENT bank. The UI
 * must also verify its dataset signature for reading/source-only changes.
 */
(function (root) {
  "use strict";

  const DIRECTIONS = new Set(["ja-en", "en-ja"]);
  const nonempty = value => typeof value === "string" && value.trim().length > 0;
  const normalize = value => value.normalize("NFKC").toLowerCase()
    .replace(/[‘’]/gu, "'").replace(/[“”]/gu, '"')
    .replace(/\s+/gu, " ").trim();
  const kana = value => normalize(value).replace(/[ァ-ヶ]/gu,
    character => String.fromCharCode(character.charCodeAt(0) - 0x60));
  const overlaps = (left, right) => [...left].some(value => right.has(value));

  function alternatives(value, english) {
    const result = new Set();
    function add(text) {
      let key = normalize(text).replace(/^[\s.,;:!?、。・|/]+|[\s.,;:!?、。・|/]+$/gu, "");
      if (english) key = key.replace(/^(?:to|an?|the)\s+/u, "");
      if (key) result.add(english ? key : kana(key).replace(/\s/gu, ""));
    }
    // Preserve line breaks until alternatives have been split.
    const text = value.normalize("NFKC").toLowerCase();
    add(text);
    // Keep both the expanded and bare form: "take (a photo)" and "get (obtain)".
    add(text.replace(/[()\[\]{}]/gu, " "));
    const bare = text.replace(/\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\}/gu, " ");
    const parts = [bare, ...[...text.matchAll(/\(([^()]*)\)|\[([^\[\]]*)\]|\{([^{}]*)\}/gu)]
      .map(match => match[1] || match[2] || match[3])];
    const separator = english ? /[;,/|、\n]+|\s+or\s+/u : /[、,;／/|・\n]+|\s+or\s+/u;
    for (const part of parts) for (const piece of part.split(separator)) add(piece);
    return result;
  }

  function prepare(entries) {
    if (!Array.isArray(entries)) throw new TypeError("entries must be an array.");
    const byId = new Map();
    const records = Array.from(entries, entry => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry) || !nonempty(entry.id) ||
          !nonempty(entry.word) || !nonempty(entry.reading) ||
          !Array.isArray(entry.meanings) || !entry.meanings.length ||
          !Array.from(entry.meanings).every(nonempty)) {
        throw new TypeError("Each entry needs an id, word, reading, and nonempty meanings.");
      }
      if (byId.has(entry.id)) throw new TypeError("Duplicate entry ID: " + entry.id);
      const words = alternatives(entry.word, false);
      const readings = alternatives(entry.reading, false);
      const meanings = new Set(entry.meanings.flatMap(meaning => [...alternatives(meaning, true)]));
      const kanaWords = new Set([...words].filter(word => /^[\p{Script=Hiragana}ー]+$/u.test(word)));
      const english = entry.meanings.join("; ");
      const record = { entry, words, readings, meanings, kanaWords, english,
        wordKey: normalize(entry.word), englishKey: normalize(english) };
      byId.set(entry.id, record);
      return record;
    });
    // Inverted indexes avoid comparing every pair of senses in a 2,500-word bank.
    const indexes = {};
    for (const field of ["words", "readings", "meanings", "kanaWords"]) {
      const index = new Map();
      for (const record of records) for (const key of record[field]) {
        if (!index.has(key)) index.set(key, new Set());
        index.get(key).add(record);
      }
      indexes[field] = index;
    }
    indexes.related = new Map();
    for (const record of records) {
      if (record.entry.relatedIds === undefined) continue;
      if (!Array.isArray(record.entry.relatedIds) || record.entry.relatedIds.some(id => !byId.has(id))) {
        throw new TypeError("relatedIds must reference entries in the supplied bank.");
      }
      for (const id of record.entry.relatedIds) {
        if (!indexes.related.has(record.entry.id)) indexes.related.set(record.entry.id, new Set());
        if (!indexes.related.has(id)) indexes.related.set(id, new Set());
        indexes.related.get(record.entry.id).add(byId.get(id));
        indexes.related.get(id).add(record);
      }
    }
    return { records, byId, indexes };
  }

  function ambiguous(a, b) {
    return a.entry.relatedIds?.includes(b.entry.id) || b.entry.relatedIds?.includes(a.entry.id) ||
      overlaps(a.words, b.words) || overlaps(a.meanings, b.meanings) ||
      overlaps(a.kanaWords, b.readings) || overlaps(b.kanaWords, a.readings);
  }

  function display(record, direction, prompt) {
    return (direction === "ja-en") === prompt ? record.entry.word : record.english;
  }

  function randomIndex(length, rng) {
    const value = rng();
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0 || value >= 1) {
      throw new RangeError("rng must return a finite number in [0, 1).");
    }
    return Math.floor(value * length);
  }

  function shuffle(values, rng) {
    const result = values.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = randomIndex(i + 1, rng);
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }

  function conflicts(target, indexes) {
    const blocked = new Set([target]);
    for (const record of indexes.related.get(target.entry.id) || []) blocked.add(record);
    for (const [field, indexField] of [["words", "words"], ["meanings", "meanings"],
      ["kanaWords", "readings"], ["readings", "kanaWords"]]) {
      for (const key of target[field]) {
        const matches = indexes[indexField].get(key);
        if (matches) for (const record of matches) blocked.add(record);
      }
    }
    return blocked;
  }

  function createRound(entries, options = {}, rng = Math.random) {
    const { records, byId, indexes } = prepare(entries);
    if (!options || typeof options !== "object" || Array.isArray(options)) {
      throw new TypeError("Round options must be an object.");
    }
    const { direction = "ja-en", size = 100, ids, carryIds = [] } = options;
    if (!DIRECTIONS.has(direction)) throw new TypeError("Unknown quiz direction.");
    if (size !== "all" && (!Number.isSafeInteger(size) || size <= 0)) {
      throw new RangeError("size must be a positive integer or 'all'.");
    }
    if (typeof rng !== "function") throw new TypeError("rng must be a function.");
    if (ids !== undefined && (!Array.isArray(ids) || Array.from(ids).some(id => !byId.has(id)))) {
      throw new TypeError("ids must be an array of IDs from the supplied entries.");
    }
    if (!Array.isArray(carryIds) || Array.from(carryIds).some(id => !byId.has(id))) {
      throw new TypeError("carryIds must be an array of IDs from the supplied entries.");
    }
    const requested = ids === undefined ? null : new Set(ids);
    const carriedIds = new Set(carryIds);
    const eligible = records.filter(record => !requested || requested.has(record.entry.id));
    const answerKey = direction === "ja-en" ? "englishKey" : "wordKey";
    const insufficient = [];
    // Check EVERY eligible prompt, even for a small round, to expose coverage gaps.
    for (const target of eligible) {
      const blocked = conflicts(target, indexes);
      const distinct = new Set([target[answerKey]]);
      for (const record of records) {
        if (!blocked.has(record)) distinct.add(record[answerKey]);
        if (distinct.size === 4) break;
      }
      if (distinct.size < 4) insufficient.push(target.entry.id);
    }
    if (insufficient.length) {
      const error = new Error("Cannot form four unambiguous choices (" + direction + ") for: " +
        insufficient.join(", "));
      error.code = "INSUFFICIENT_SAFE_DISTRACTORS";
      error.direction = direction;
      error.entryIds = insufficient;
      throw error;
    }
    const carried = eligible.filter(record => carriedIds.has(record.entry.id));
    let targets = shuffle(eligible.filter(record => !carriedIds.has(record.entry.id)), rng)
      .slice(0, size === "all" ? eligible.length : size);
    if (carried.length) targets = shuffle([...targets, ...carried], rng);
    const questions = targets.map(target => {
      const blocked = conflicts(target, indexes);
      const pool = records.filter(record => !blocked.has(record) && record[answerKey] !== target[answerKey]);
      const choices = [target];
      const displayed = new Set([target[answerKey]]);
      // Partial Fisher–Yates: sample only as far as three distinct displays,
      // rather than shuffling the whole distractor bank for every question.
      for (let i = 0; i < pool.length; i++) {
        const j = i + randomIndex(pool.length - i, rng);
        [pool[i], pool[j]] = [pool[j], pool[i]];
        const record = pool[i];
        if (displayed.has(record[answerKey])) continue;
        choices.push(record);
        displayed.add(record[answerKey]);
        if (choices.length === 4) break;
      }
      const options = shuffle(choices, rng).map(record => ({
        entryId: record.entry.id, text: display(record, direction, false)
      }));
      return { entryId: target.entry.id, prompt: display(target, direction, true), options,
        correctIndex: options.findIndex(option => option.entryId === target.entry.id) };
    });
    return { direction, questions };
  }

  function wellFormed(round) {
    if (!round || typeof round !== "object" || Array.isArray(round) || !DIRECTIONS.has(round.direction) ||
        !Array.isArray(round.questions)) return false;
    const prompts = new Set();
    for (const question of round.questions) {
      if (!question || typeof question !== "object" || Array.isArray(question) || !nonempty(question.entryId) ||
          prompts.has(question.entryId) || !nonempty(question.prompt) ||
          !Number.isInteger(question.correctIndex) || question.correctIndex < 0 ||
          question.correctIndex > 3 || !Array.isArray(question.options) ||
          question.options.length !== 4) return false;
      prompts.add(question.entryId);
      const optionIds = new Set();
      const texts = new Set();
      for (const option of question.options) {
        if (!option || typeof option !== "object" || Array.isArray(option) || !nonempty(option.entryId) ||
            !nonempty(option.text) || optionIds.has(option.entryId) ||
            texts.has(normalize(option.text))) return false;
        optionIds.add(option.entryId);
        texts.add(normalize(option.text));
      }
      if (question.options[question.correctIndex].entryId !== question.entryId) return false;
    }
    return true;
  }

  function gradeRound(round, answers) {
    if (!wellFormed(round)) throw new TypeError("Malformed quiz round.");
    if (!Array.isArray(answers) || answers.length > round.questions.length) {
      throw new TypeError("answers must be an array no longer than the round.");
    }
    let correct = 0;
    let answered = 0;
    const missedIds = [];
    round.questions.forEach((question, index) => {
      // Short arrays and holes represent unanswered prompts, just like null.
      const answer = answers[index];
      if (answer !== null && answer !== undefined &&
          (!Number.isInteger(answer) || answer < 0 || answer > 3)) {
        throw new TypeError("Answers must be option indices 0–3 or null.");
      }
      if (answer !== null && answer !== undefined) answered++;
      if (answer === question.correctIndex) correct++;
      else missedIds.push(question.entryId);
    });
    return { correct, answered, total: round.questions.length, missedIds };
  }

  function validateRound(round, entries) {
    try {
      if (!wellFormed(round)) return false;
      const { byId } = prepare(entries);
      for (const question of round.questions) {
        const target = byId.get(question.entryId);
        if (!target || question.prompt !== display(target, round.direction, true)) return false;
        for (const option of question.options) {
          const record = byId.get(option.entryId);
          if (!record || option.text !== display(record, round.direction, false) ||
              (record !== target && ambiguous(target, record))) return false;
        }
      }
      return true;
    } catch (_) {
      return false;
    }
  }

  root.Vocab2500Engine = Object.freeze({ createRound, gradeRound, validateRound });
})(globalThis);
