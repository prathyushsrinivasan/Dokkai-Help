"use strict";

globalThis.KanjiEngine = (() => {
  function normalize(value) {
    return String(value).normalize("NFKC").replace(/[\s\u3000]+/gu, "").replace(/[ァ-ヶ]/gu,
      char => String.fromCharCode(char.charCodeAt(0) - 0x60));
  }
  function shuffle(items, random = Math.random) {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function lessons(entry) {
    return entry.pages.map(page => ({week: Math.floor((page - 12) / 16) + 1,
      day: Math.min(7, Math.floor(((page - 12) % 16) / 2) + 1)}));
  }
  function filter(entries, settings) {
    return entries.filter(entry => lessons(entry).some(lesson =>
      (settings.week === "all" || lesson.week === Number(settings.week)) &&
      (settings.day === "all" || lesson.day === Number(settings.day))));
  }
  function grade(entry, direction, value) {
    const expected = direction === "reading" ? entry.readings : [entry.word];
    return expected.some(answer => normalize(value) === normalize(answer));
  }
  function choices(entry, entries, direction, random = Math.random) {
    const readingSet = new Set(entry.readings.map(normalize));
    const seen = new Set([normalize(direction === "reading" ? entry.readings[0] : entry.word)]);
    const distractors = [];
    for (const candidate of shuffle(entries, random)) {
      if (candidate.word === entry.word || candidate.readings.some(reading => readingSet.has(normalize(reading)))) continue;
      const value = direction === "reading" ? candidate.readings[0] : candidate.word;
      if (seen.has(normalize(value))) continue;
      seen.add(normalize(value));
      distractors.push(value);
      if (distractors.length === 3) break;
    }
    if (distractors.length !== 3) throw new Error("This bank needs more distinct answers for multiple choice.");
    return shuffle([direction === "reading" ? entry.readings[0] : entry.word, ...distractors], random);
  }
  return {normalize, shuffle, lessons, filter, grade, choices};
})();
