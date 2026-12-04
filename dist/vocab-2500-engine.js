/* Buildless, data-only quiz engine. Load before vocab-2500-quiz.js.
 * No book data, DOM access, storage, or external dependencies belong here.
 *
 * createRound throws on bad input. If any eligible prompt cannot have four
 * safe choices, it throws an Error with code INSUFFICIENT_SAFE_DISTRACTORS,
 * direction, and entryIds (all affected eligible IDs). No prompts are silently
 * dropped. ids restricts prompts only; the full bank supplies distractors.
 * carryIds adds eligible words on top of size, without duplicates. The complete
 * question list is shuffled so carried words are mixed into the round.
 * ja-kana generates close readings, preserving written kana and verb endings.
 * Kana-only prompts use ja-en choices and record direction on that question.
 * Its synthetic wrong options have entryId: null; the correct option retains
 * the prompt ID. Optional entry.readingVariants guards dictionary alternatives.
 *
 * Ambiguity checks use the supplied written forms, kana variants, and English
 * senses (including delimited/parenthesized alternatives). They cannot infer
 * synonyms not expressed in the bank; those still require source review.
 * validateRound verifies the answer key/text against the CURRENT bank. The UI
 * must also verify its dataset signature for reading/source-only changes.
 * englishDistractors, when supplied, replace bank sampling for English choices.
 * englishAnswer clarifies a study gloss without changing its source transcript.
 * Scoped option IDs keep editorial traps out of prompts and reverse choices.
 */
(function (root) {
  "use strict";

  const DIRECTIONS = new Set(["ja-en", "en-ja", "ja-kana"]);
  const nonempty = value => typeof value === "string" && value.trim().length > 0;
  const normalize = value => value.normalize("NFKC").toLowerCase()
    .replace(/[‘’]/gu, "'").replace(/[“”]/gu, '"')
    .replace(/\s+/gu, " ").trim();
  const kana = value => normalize(value).replace(/[ァ-ヶ]/gu,
    character => String.fromCharCode(character.charCodeAt(0) - 0x60));
  const overlaps = (left, right) => [...left].some(value => right.has(value));

  // Common alternative on'yomi (Agency for Cultural Affairs' 常用漢字表).
  // Only replace an anchored reading at the edge of its written kanji run.
  const ON_READINGS = {
    生: ["せい", "しょう"], 人: ["じん", "にん"], 日: ["にち", "じつ"],
    月: ["げつ", "がつ"], 大: ["だい", "たい"], 行: ["こう", "ぎょう"],
    上: ["じょう", "しょう"], 下: ["か", "げ"], 重: ["じゅう", "ちょう"],
    正: ["せい", "しょう"], 性: ["せい", "しょう"], 成: ["せい", "じょう"],
    明: ["めい", "みょう"], 神: ["しん", "じん"], 力: ["りょく", "りき"],
    工: ["こう", "く"], 業: ["ぎょう", "ごう"], 楽: ["がく", "らく"],
    悪: ["あく", "お"], 金: ["きん", "こん"], 文: ["ぶん", "もん"],
    外: ["がい", "げ"], 物: ["ぶつ", "もつ"], 心: ["しん"],
    読: ["どく", "とく"], 納: ["のう", "なっ"], 目: ["もく", "ぼく"]
  };
  const VOICING = ["かが", "きぎ", "くぐ", "けげ", "こご", "さざ", "しじ", "すず", "せぜ", "そぞ",
    "ただ", "ちぢ", "つづ", "てで", "とど", "はばぱ", "ひびぴ", "ふぶぷ", "へべぺ", "ほぼぽ"];
  const VOWEL_ROWS = ["あかさたなはまやらわがざだばぱ", "いきしちにひみりぎじぢびぴ",
    "うくすつぬふむゆるぐずづぶぷ", "えけせてねへめれげぜでべぺ", "おこそとのほもよろをごぞどぼぽ"];

  function readingForm(value) {
    return kana(value).replace(/〈([^〉]*)〉/gu, (_, suffix) => suffix.split(/[／/]/u)[0])
      .replace(/[\[\]]/gu, "").split(/[／/、,;|\n]/u)[0].trim()
      .replace(/^(.+)\(\1\)$/u, "$1");
  }

  function readingVariants(value) {
    // Expand optional kana/grammar before splitting complete alternatives.
    const expanded = kana(value).replace(/〈([^〉]*)〉/gu, (_, suffix) => "{" + suffix + "}");
    let forms = [expanded];
    for (let step = 0; step < 8 && forms.some(form => /[\[{]/u.test(form)); step++) {
      forms = forms.flatMap(form => {
        const match = /\[([^\]]*)\]|\{([^}]*)\}/u.exec(form);
        if (!match) return [form];
        return ["", ...(match[1] ?? match[2]).split(/[／/]/u)].map(part =>
          form.slice(0, match.index) + part + form.slice(match.index + match[0].length));
      });
    }
    return new Set(forms.flatMap(form => [...alternatives(form, false), readingForm(form)]));
  }

  function readingSpans(record) {
    const text = readingForm(record.entry.reading);
    const word = readingForm(record.entry.word);
    const tokens = word.match(/[\p{Script=Han}々]+|[^\p{Script=Han}々]+/gu) || [];
    const escape = value => value.replace(/[.*+?^${}()|[\]\\]/gu, "\\$&");
    if (/\p{Script=Han}/u.test(word)) {
      const pattern = tokens.map(token => /\p{Script=Han}/u.test(token) ? "([ぁ-ゖー]+)" : "(" + escape(token) + ")").join("");
      const match = new RegExp("^" + pattern + "$", "u").exec(text);
      if (match) {
        let offset = 0;
        const spans = [];
        tokens.forEach((token, index) => {
          const end = offset + match[index + 1].length;
          if (/\p{Script=Han}/u.test(token)) spans.push({start: offset, end, word: token});
          offset = end;
        });
        return {text, spans};
      }
    }
    // Kana-only words and exceptional spellings still keep their grammatical
    // suffix and dictionary-form verb ending; punctuation is never mutated.
    const grammar = /〈([^〉]*)〉/u.exec(record.entry.word);
    const writtenSuffix = /\p{Script=Han}/u.test(word) ? /[ぁ-ゖー]+$/u.exec(word)?.[0] : "";
    const suffix = grammar ? readingForm(grammar[1]) : writtenSuffix || /[うくぐすつぬぶむる]$/u.exec(word)?.[0] || "";
    const end = suffix && text.endsWith(suffix) ? text.length - suffix.length : text.length;
    return {text, spans: [...text.slice(0, end).matchAll(/[ぁ-ゖー]+/gu)]
      .map(match => ({start: match.index, end: match.index + match[0].length, word: ""}))};
  }

  function kanaPool(target, indexes) {
    const {text, spans} = readingSpans(target);
    const accepted = new Set(readingVariants(target.entry.reading));
    const sameWords = new Set([target]);
    for (const word of target.words) for (const record of indexes.words.get(word) || []) sameWords.add(record);
    for (const record of sameWords) {
      for (const reading of [record.entry.reading, ...(record.entry.readingVariants || [])]) {
        for (const variant of readingVariants(reading)) accepted.add(variant);
      }
    }
    const seen = new Set([text]);
    const pools = {on: [], sound: [], fallback: []};
    function add(start, end, replacement, kind) {
      const candidate = text.slice(0, start) + replacement + text.slice(end);
      if (seen.has(candidate) || accepted.has(candidate) || /^[ゃゅょっー]/u.test(candidate)) return;
      seen.add(candidate);
      pools[kind].push(candidate);
    }
    for (const span of spans) {
      const stem = text.slice(span.start, span.end);
      for (const [character, atStart] of [[span.word[0], true], [span.word.at(-1), false]]) {
        const readings = ON_READINGS[character] || [];
        for (const from of readings) {
          if (!(atStart ? stem.startsWith(from) : stem.endsWith(from))) continue;
          const start = atStart ? span.start : span.end - from.length;
          for (const to of readings) if (to !== from) add(start, start + from.length, to, "on");
        }
      }
      for (let index = span.start; index < span.end; index++) {
        const character = text[index];
        for (const group of VOICING) if (group.includes(character)) {
          for (const to of group) if (to !== character) add(index, index + 1, to, "sound");
        }
        if (/[ゃゅょ]/u.test(character)) {
          for (const to of "ゃゅょ") if (to !== character) add(index, index + 1, to, "sound");
        }
        const previous = text[index - 1];
        const oVowel = /[おこそとのほもよろごぞどぼぽょ]/u.test(previous);
        const eVowel = /[えけせてねへめれげぜでべぺ]/u.test(previous);
        if (index > span.start && ((character === "う" && (oVowel || /[うくすつぬふむゆるぐずづぶぷゅ]/u.test(previous))) ||
            (character === "い" && (eVowel || /[いきしちにひみりぎじぢびぴ]/u.test(previous))) || character === "ー")) {
          add(index, index + 1, "", "sound");
          if (character === "う" && oVowel) add(index, index + 1, "お", "sound");
          if (character === "い" && eVowel) add(index, index + 1, "え", "sound");
        }
        if (character === "っ" && index > span.start) add(index, index + 1, "つ", "sound");
        if (character === "つ" && index > span.start && /[かきくけこさしすせそたちつてとはひふへほぱぴぷぺぽ]/u.test(text[index + 1] || "")) {
          add(index, index + 1, "っ", "sound");
        }
      }
    }
    // Sparse stems (e.g. 見る) need additional close consonant confusions.
    // Change a whole mora's leading kana, keeping small ゃ/ゅ/ょ attached.
    if (pools.on.length + pools.sound.length < 6) for (const span of spans) {
      for (let index = span.start; index < span.end; index++) {
        const row = VOWEL_ROWS.find(row => row.includes(text[index]));
        if (!row) continue;
        for (const to of row) {
          if (/[ゃゅょ]/u.test(text[index + 1] || "") && !/[きしちにひみりぎじびぴ]/u.test(to)) continue;
          if (to !== text[index]) add(index, index + 1, to, "fallback");
        }
      }
    }
    return {text, ...pools};
  }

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
      if (entry.readingVariants !== undefined && (!Array.isArray(entry.readingVariants) ||
          !Array.from(entry.readingVariants).every(nonempty))) {
        throw new TypeError("readingVariants must be an array of nonempty readings.");
      }
      const words = alternatives(entry.word, false);
      const readings = alternatives(entry.reading, false);
      if (entry.englishAnswer !== undefined && !nonempty(entry.englishAnswer)) {
        throw new TypeError("englishAnswer must be nonempty text.");
      }
      const meanings = new Set([...entry.meanings, ...(entry.englishAnswer ? [entry.englishAnswer] : [])]
        .flatMap(meaning => [...alternatives(meaning, true)]));
      const kanaWords = new Set([...words].filter(word => /^[\p{Script=Hiragana}ー]+$/u.test(word)));
      const english = entry.englishAnswer || entry.meanings.join("; ");
      if (entry.englishDistractors !== undefined && (!Array.isArray(entry.englishDistractors) ||
          entry.englishDistractors.length !== 3 || !Array.from(entry.englishDistractors).every(nonempty) ||
          new Set(entry.englishDistractors.map(normalize)).size !== 3 ||
          entry.englishDistractors.some(value => overlaps(alternatives(value, true), meanings)))) {
        throw new TypeError("englishDistractors must contain three distinct, incorrect English choices.");
      }
      if (entry.englishContext !== undefined && !nonempty(entry.englishContext)) {
        throw new TypeError("englishContext must be nonempty text.");
      }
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
    if (direction === "ja-kana") return prompt ? record.entry.word : readingForm(record.entry.reading);
    return (direction === "ja-en") === prompt ? record.entry.word : record.english;
  }

  function questionDirection(record, direction) {
    const word = normalize(record.entry.word);
    const kanaOnly = /[\p{Script=Hiragana}\p{Script=Katakana}]/u.test(word) &&
      /^[\p{Script=Hiragana}\p{Script=Katakana}\p{Punctuation}\p{Separator}ー～~]+$/u.test(word);
    return direction === "ja-kana" && kanaOnly ? "ja-en" : direction;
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
    const kanaPools = new Map();
    const insufficient = [];
    // Check EVERY eligible prompt, even for a small round, to expose coverage gaps.
    for (const target of eligible) {
      const effectiveDirection = questionDirection(target, direction);
      const answerKey = effectiveDirection === "ja-en" ? "englishKey" : "wordKey";
      if (effectiveDirection === "ja-en" && target.entry.englishDistractors) continue;
      if (effectiveDirection === "ja-kana") {
        const pool = kanaPool(target, indexes);
        kanaPools.set(target, pool);
        if (pool.on.length + pool.sound.length + pool.fallback.length < 3) insufficient.push(target.entry.id);
        continue;
      }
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
      const effectiveDirection = questionDirection(target, direction);
      const answerKey = effectiveDirection === "ja-en" ? "englishKey" : "wordKey";
      const override = effectiveDirection === direction ? {} : {direction: effectiveDirection};
      if (effectiveDirection === "ja-en" && target.entry.englishDistractors) {
        const options = shuffle([{entryId: target.entry.id, text: target.english},
          ...target.entry.englishDistractors.map((text, index) => ({
            entryId: target.entry.id + ":en:" + index, text
          }))], rng);
        return {...override, entryId: target.entry.id, prompt: target.entry.word, options,
          correctIndex: options.findIndex(option => option.entryId === target.entry.id)};
      }
      if (effectiveDirection === "ja-kana") {
        const pool = kanaPools.get(target);
        // Include an alternative on'yomi when available, then prioritize close
        // sound changes. Generated distractors have no source-entry identity.
        const on = shuffle(pool.on, rng);
        const sound = shuffle(pool.sound, rng);
        const choices = [...on.slice(0, 1), ...sound, ...on.slice(1), ...shuffle(pool.fallback, rng)].slice(0, 3);
        const options = shuffle([{entryId: target.entry.id, text: pool.text},
          ...choices.map(text => ({entryId: null, text}))], rng);
        return {entryId: target.entry.id, prompt: target.entry.word, options,
          correctIndex: options.findIndex(option => option.entryId === target.entry.id)};
      }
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
        entryId: record.entry.id, text: display(record, effectiveDirection, false)
      }));
      return { ...override, entryId: target.entry.id, prompt: display(target, effectiveDirection, true), options,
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
      const direction = question.direction ?? round.direction;
      if (direction !== round.direction && !(round.direction === "ja-kana" && direction === "ja-en")) return false;
      const optionIds = new Set();
      const texts = new Set();
      for (const option of question.options) {
        if (!option || typeof option !== "object" || Array.isArray(option) ||
            (direction === "ja-kana" ? option.entryId !== null && option.entryId !== question.entryId : !nonempty(option.entryId)) ||
            !nonempty(option.text) || (option.entryId !== null && optionIds.has(option.entryId)) ||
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
      const { byId, indexes } = prepare(entries);
      for (const question of round.questions) {
        const target = byId.get(question.entryId);
        if (!target) return false;
        const direction = questionDirection(target, round.direction);
        if ((question.direction ?? round.direction) !== direction || question.prompt !== display(target, direction, true)) return false;
        if (direction === "ja-kana") {
          if (question.options[question.correctIndex].text !== display(target, direction, false)) return false;
          const pool = kanaPool(target, indexes);
          const allowed = new Set([...pool.on, ...pool.sound, ...pool.fallback]);
          if (question.options.some((option, index) => index !== question.correctIndex &&
              (option.entryId !== null || !allowed.has(option.text)))) return false;
          continue;
        }
        for (const option of question.options) {
          if (direction === "ja-en" && option.entryId !== target.entry.id && target.entry.englishDistractors) {
            const index = target.entry.englishDistractors.findIndex((text, index) =>
              option.entryId === target.entry.id + ":en:" + index && option.text === text);
            if (index >= 0) continue;
          }
          const record = byId.get(option.entryId);
          if (!record || option.text !== display(record, direction, false) ||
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
