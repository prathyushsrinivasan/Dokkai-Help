"use strict";

// Passage annotations are the source of quiz prompts; the shared glossary only
// supplies distractors. This file also runs in Node for content checks.
globalThis.PassageVocabEngine = (() => {
  const normalize = text => String(text).normalize("NFKC").trim().toLowerCase();
  const kana = text => normalize(text).replace(/[ァ-ヶ]/gu, char => String.fromCharCode(char.charCodeAt(0) - 0x60));
  const hasKanji = text => /[\p{Script=Han}々]/u.test(text);
  function shuffle(items, random = Math.random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function extract(passage) {
    const entries = new Map();
    for (const [kind, segments] of passage.blocks) {
      for (const segment of kind === "table" ? segments.flat() : segments) {
        if (!Array.isArray(segment) || !segment.every(value => typeof value === "string") || !segment[2]?.trim()) continue;
        const [word, reading, english] = segment;
        const key = normalize(word) + "\t" + kana(reading);
        if (!entries.has(key)) entries.set(key, {key, word, kana: reading, english, meanings: []});
        const entry = entries.get(key);
        if (!entry.meanings.includes(english)) entry.meanings.push(english);
      }
    }
    return [...entries.values()];
  }
  function meaningParts(entry) {
    return new Set(entry.meanings.flatMap(text => normalize(text).replace(/\([^)]*\)/g, "")
      .split(/\s*[/;]\s*|\s+or\s+/).map(text => text.replace(/^(?:to|an?|the)\s+/, "").trim()).filter(Boolean)));
  }
  function contentWords(entry) {
    return new Set([...meaningParts(entry)].flatMap(text => text.match(/[a-z]+/g) || [])
      .filter(word => !/^(?:a|an|the|of|to|in|on|at|for|with|and|or|be|one|s|something|someone|etc|number|counter|count)$/.test(word)));
  }
  function category(entry) {
    const english = normalize(entry.english);
    if (/^to\s/.test(english)) return "verb";
    if (/counter for|number of|^count of/.test(english)) return "counter";
    if (/^(?:based on|according to|as |in |on |at |by |between |among |of |for |with |without |even |so |not |if |whether )/.test(english)) return "phrase";
    if (/prefecture|place name|city|village|province/.test(english)) return "place";
    if (/\b(person|people|members?|students?|teachers?|workers?|residents?)\b/.test(english)) return "person";
    if (/ly$/.test(english.split(/\s*[/;]\s*|\s+or\s+/)[0])) return "adverb";
    if (/[いイ]$/.test(entry.word) || /^(?:[a-z]+ed|[a-z]+able|[a-z]+ous|[a-z]+ive|[a-z]+ful|[a-z]+less)(?:\s|$)/.test(english)) return "adjective";
    return "noun";
  }
  function createBank(passages) {
    const entries = new Map();
    for (const passage of passages) for (const entry of extract(passage)) {
      if (!entries.has(entry.key)) entries.set(entry.key, {...entry, meanings: [...entry.meanings]});
      else for (const meaning of entry.meanings) if (!entries.get(entry.key).meanings.includes(meaning)) entries.get(entry.key).meanings.push(meaning);
    }
    const domains = [
      /\b(?:school|class|lesson|teach|teacher|student|study|learn|education|exam|university)\b/,
      /\b(?:train|bus|car|bicycle|road|traffic|travel|station|ticket|transport|parking)\b/,
      /\b(?:company|business|work|office|job|employee|employer|salary|employment)\b/,
      /\b(?:day|month|year|week|hour|time|date|period|duration|minute|season)\b/,
      /\b(?:price|cost|fee|money|payment|pay|purchase|buy|sell|sale|discount)\b/,
      /\b(?:food|meal|eat|drink|cook|cooking|taste|rice|vegetable|fruit)\b/,
      /\b(?:feel|feeling|happy|sad|afraid|fear|anxiety|worry|emotion|anger)\b/,
      /\b(?:say|speak|talk|tell|explain|discuss|conversation|speech|word|language)\b/,
      /\b(?:shape|triangle|rectangle|parallelogram|area|formula|calculation|size|length|width)\b/,
      /\b(?:place|prefecture|city|village|town|country|region|district|location)\b/
    ];
    const records = [...entries.values()].map(entry => ({...entry, category: category(entry), parts: meaningParts(entry), words: contentWords(entry),
      wordKey: normalize(entry.word), readingKey: kana(entry.kana), domains: new Set(domains.flatMap((pattern, index) => pattern.test(normalize(entry.english)) ? [index] : []))}));
    const readings = new Map();
    for (const entry of records) {
      const key = normalize(entry.word);
      if (!readings.has(key)) readings.set(key, new Set());
      readings.get(key).add(kana(entry.kana));
    }
    return {records, readings, byKey: new Map(records.map(entry => [entry.key, entry])), englishPools: new Map()};
  }

  const soundGroups = ["かが", "きぎ", "くぐ", "けげ", "こご", "さざ", "しじ", "すず", "せぜ", "そぞ", "ただ", "ちぢ", "つづ", "てで", "とど", "はばぱ", "ひびぴ", "ふぶぷ", "へべぺ", "ほぼぽ"];
  const vowelRows = ["あかがさざただなはばぱまやらわ", "いきぎしじちぢにひびぴみり", "うくぐすずつづぬふぶぷむゆる", "えけげせぜてでねへべぺめれ", "おこごそぞとどのほぼぽもよろを"];
  function readingChoices(entry, bank, random) {
    const answer = kana(entry.kana);
    // Mutate only the kanji's reading. Printed okurigana stay identical in all
    // four choices: 逃げる -> にげる / ねげる / ぬげる / のげる.
    const ending = kana(entry.word.match(/[\p{Script=Hiragana}\p{Script=Katakana}ー]+$/u)?.[0] || "");
    const suffix = ending && answer.endsWith(ending) ? ending : "";
    const stem = suffix ? answer.slice(0, -suffix.length) : answer;
    const accepted = bank.readings.get(normalize(entry.word)) || new Set([answer]);
    const candidates = new Map();
    function add(value, rank) {
      if (!value || !/^[\p{Script=Hiragana}ー]+$/u.test(value) || /^[ゃゅょぁぃぅぇぉっんー]/u.test(value)) return;
      const choice = value + suffix;
      if (!accepted.has(choice) && choice !== answer && !candidates.has(choice)) candidates.set(choice, rank);
    }
    // Voicing confusions are especially useful for familiar kanji compounds.
    const voiced = [];
    for (let index = 0; index < stem.length; index++) {
      for (const group of soundGroups) if (group.includes(stem[index])) {
        for (const sound of group) if (sound !== stem[index]) {
          const value = stem.slice(0, index) + sound + stem.slice(index + 1);
          add(value, 0);
          voiced.push({index, sound});
        }
      }
    }
    for (const first of voiced) for (const second of voiced) if (first.index < second.index) {
      const value = [...stem];
      value[first.index] = first.sound;
      value[second.index] = second.sound;
      add(value.join(""), 1);
    }
    for (let index = 0; index < stem.length; index++) {
      const sound = stem[index];
      const small = {や:"ゃ", ゆ:"ゅ", よ:"ょ", つ:"っ", ゃ:"や", ゅ:"ゆ", ょ:"よ", っ:"つ"}[sound];
      if (small) add(stem.slice(0, index) + small + stem.slice(index + 1), 2);
      for (const group of ["わはば", "をおう", "んむ", "らな"]) if (group.includes(sound)) {
        for (const replacement of group) if (replacement !== sound) add(stem.slice(0, index) + replacement + stem.slice(index + 1), 3);
      }
      if (index > 0 && /[ういー]/u.test(sound)) add(stem.slice(0, index) + stem.slice(index + 1), 3);
      // Change the vowel within the same consonant row (に -> ね / ぬ / の).
      for (const row of ["あいうえお", "かきくけこ", "がぎぐげご", "さしすせそ", "ざじずぜぞ", "たちつてと", "だぢづでど", "なにぬねの", "はひふへほ", "ばびぶべぼ", "ぱぴぷぺぽ", "まみむめも", "やゆよ", "らりるれろ", "わを"]) {
        if (row.includes(sound)) for (const replacement of row) if (replacement !== sound) add(stem.slice(0, index) + replacement + stem.slice(index + 1), 2);
      }
      const vowelIndex = vowelRows.findIndex(row => row.includes(sound));
      if (vowelIndex >= 0) add(stem.slice(0, index + 1) + "あいうえお"[vowelIndex] + stem.slice(index + 1), 3);
    }
    const distractors = shuffle([...candidates], random).sort((a, b) => a[1] - b[1]).slice(0, 3).map(([text]) => text);
    return distractors.length === 3 ? shuffle([answer, ...distractors], random) : null;
  }
  const overlaps = (first, second) => [...first].some(value => second.has(value));
  function englishChoices(entry, bank, passageKeys, random) {
    const target = bank.byKey.get(entry.key) || {...entry, category: category(entry), parts: meaningParts(entry), words: contentWords(entry)};
    if (!bank.englishPools.has(entry.key)) {
      const pool = [];
      const targetWord = normalize(target.word);
      const targetReading = kana(target.kana);
      for (const candidate of bank.records) {
        if (candidate.wordKey === targetWord || candidate.readingKey === targetReading ||
            candidate.category !== target.category || overlaps(candidate.parts, target.parts) || overlaps(candidate.words, target.words)) continue;
        const sharedKanji = [...target.word].filter(char => hasKanji(char) && candidate.word.includes(char)).length;
        const sharedDomain = target.domains && overlaps(candidate.domains, target.domains);
        const lengthGap = Math.abs(candidate.english.length - entry.english.length);
        pool.push({candidate, rank: sharedKanji * 6 + (sharedDomain ? 14 : 0) - Math.min(lengthGap, 60) / 12});
      }
      bank.englishPools.set(entry.key, pool);
    }
    const candidates = bank.englishPools.get(entry.key).map(({candidate, rank}) => ({candidate, rank: rank + (passageKeys.has(candidate.key) ? 10 : 0), tie: random()}));
    candidates.sort((a, b) => b.rank - a.rank || a.tie - b.tie);
    const chosen = [target];
    for (const {candidate} of candidates) {
      if (chosen.some(other => overlaps(candidate.parts, other.parts) || normalize(candidate.english) === normalize(other.english))) continue;
      chosen.push(candidate);
      if (chosen.length === 4) break;
    }
    if (chosen.length !== 4) throw new Error("Not enough distinct English meanings for 「" + entry.word + "」.");
    return shuffle(chosen.map(candidate => candidate === target ? entry.english : candidate.english), random);
  }
  function createRound(passage, bank, mode = "reading", random = Math.random, entries = extract(passage)) {
    const passageKeys = new Set(extract(passage).map(entry => entry.key));
    return shuffle(entries, random).map(entry => {
      let type = mode === "reading" && hasKanji(entry.word) ? "reading" : "english";
      let options = type === "reading" ? readingChoices(entry, bank, random) : null;
      // A malformed or exceptionally short annotation still gets a meaning
      // question, so every highlighted word remains in the round.
      if (!options) { type = "english"; options = englishChoices(entry, bank, passageKeys, random); }
      const answer = type === "reading" ? kana(entry.kana) : entry.english;
      return {entry, type, options, correctIndex: options.indexOf(answer)};
    });
  }
  return {extract, createBank, createRound};
})();
