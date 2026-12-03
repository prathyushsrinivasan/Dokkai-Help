"use strict";

const groups = [
  ["short", "Short passages", "内容理解（短文）", 10],
  ["medium", "Medium passages", "内容理解（中文）", 11],
  ["compare", "Compare two texts", "統合理解", 12],
  ["long", "Long passages", "主張理解（長文）", 13],
  ["lookup", "Information search", "情報検索", 14],
  ["grammar", "Grammar in context", "文章の文法", 9]
];

const mockTests = [[1, "Test 1"], [2, "Test 2"], [3, "Test 3"], [4, "2026-07"], [5, "2026-07 Real"]];
const testLabel = number => mockTests.find(([id]) => id === number)[1];

const workbook = "新完全マスター";
const practiceGroups = [
  ["structure", "Follow the argument", "文章のしくみ"],
  ["reference", "Find the reference", "指示語・指示内容"],
  ["subject", "Identify who or what", "「だれが」「何が」「何を」などを問う"],
  ["meaning", "Interpret the wording", "下線部の意味"],
  ["reason", "Find the reason", "理由を問う"],
  ["example", "Read the example", "例を問う"],
  ["workbook-mock", "Workbook mock exam", "模擬試験"]
];

function workbookCollection(key, label, title, japanese) {
  return {
    label, title,
    items: REMAINING_PRACTICE.filter(item => item.collection === key),
    groups: [
      ["book-" + key, "Shin Kanzen Master", japanese],
      ["original-" + key, "Original practice", "追加練習"]
    ]
  };
}

const readingCollections = {
  mock: {label: "Mock Tests", title: "Passages", items: PASSAGES, groups},
  short: {label: "Short Practice", title: "Short passages", items: PRACTICE, groups: practiceGroups},
  medium: {
    label: "Medium Practice",
    title: "Medium passages",
    items: MEDIUM_PRACTICE,
    groups: [
      ["workbook-medium", "Medium comprehension", "内容理解（中文）"],
      ["workbook-mock", "Workbook mock exam", "模擬試験"],
      ["workbook-drills", "Reading skills", "読解の練習"]
    ]
  },
  compare: workbookCollection("compare", "Compare Two Texts", "Compare two texts", "統合理解"),
  long: workbookCollection("long", "Long Practice", "Long passages", "主張理解（長文）"),
  lookup: workbookCollection("lookup", "Information Search", "Information search", "情報検索")
};

const collections = document.querySelector("#collections");
const catalogTitle = document.querySelector("#catalog-title");
const reader = document.querySelector("#reader");
const filters = document.querySelector("#filters");
const categories = document.querySelector("#categories");
const gloss = document.querySelector("#gloss");
const count = document.querySelector("#catalog-count");
const labels = {
  text: '<path d="M2 11 6 3l4 8M3.5 8h5M11 8h5m-2.5-2.5v5"/>',
  words: '<path d="M2 12h12M5 9l3-6 3 6M6 7h4"/>',
  scan: '<rect x="3" y="2.5" width="10" height="11" rx="1.5"/><path d="M6 6h4M6 9h4"/>'
};

let test = 0;
let current = fromHash() || PASSAGES[0];
let collection = collectionOf(current);
const lastRead = Object.fromEntries(Object.entries(readingCollections).map(([key, value]) => [key, value.items[0]]));
lastRead[collection] = current;
let expanded = new Set([current.group]);
let showWords = true;
let large = false;
let activeWord;
let pinned = false;

const progressStorageKey = "n2-reading-room.progress.v1";
const correctQuestions = new Set();
const progressQuestionKey = (passage, question, index) => passage.id + ":" + (question.number || index + 1);
try {
  const saved = JSON.parse(localStorage.getItem(progressStorageKey) || "[]");
  const validKeys = new Set(Object.values(readingCollections).flatMap(({items}) => items.flatMap(passage =>
    (STUDY_QUESTIONS[passage.id] || passage.examQuestions || []).flatMap((question, index) =>
      question.answer ? [progressQuestionKey(passage, question, index)] : []))));
  if (Array.isArray(saved)) for (const key of saved) if (validKeys.has(key)) correctQuestions.add(key);
} catch {
  // Progress remains available in this tab when browser storage is unavailable.
}

function updatePassageCompletion(link, passage) {
  const questions = STUDY_QUESTIONS[passage.id] || passage.examQuestions || [];
  const complete = !passage.missing && questions.length > 0 && questions.every((question, index) =>
    question.answer && correctQuestions.has(progressQuestionKey(passage, question, index)));
  link.classList.toggle("is-complete", complete);
  if (complete) link.setAttribute("aria-description", "All questions answered correctly");
  else link.removeAttribute("aria-description");
}

function recordCorrectAnswer(passage, question, index) {
  const key = progressQuestionKey(passage, question, index);
  if (correctQuestions.has(key)) return;
  correctQuestions.add(key);
  try {
    localStorage.setItem(progressStorageKey, JSON.stringify([...correctQuestions]));
  } catch {
    // Keep the current tab's progress even if it cannot be saved.
  }
  const link = [...categories.querySelectorAll(".passage-link")].find(link => link.dataset.passageId === passage.id);
  if (link) updatePassageCompletion(link, passage);
}

function el(tag, className, value) {
  const item = document.createElement(tag);
  if (className) item.className = className;
  if (value !== undefined) item.textContent = value;
  return item;
}

function button(className, value, handler) {
  const item = el("button", className, value);
  item.type = "button";
  item.addEventListener("click", handler);
  return item;
}

function collectionOf(item) {
  return item.collection || (item.exercise ? "short" : "mock");
}

function fromHash() {
  const collection = Object.keys(readingCollections).find(key => location.hash === "#" + key + "-practice");
  if (collection) return readingCollections[collection].items[0];
  for (const {items} of Object.values(readingCollections)) {
    const match = items.find(item => "#" + item.id === location.hash);
    if (match) return match;
  }
}

function visible() {
  if (collection !== "mock") return readingCollections[collection].items;
  return PASSAGES.filter(item => test === 0 || item.test === test);
}

function select(item, scroll = true, keepFocus = false) {
  closeGloss();
  PassageVocabQuiz.hide();
  KanjiQuiz.hide();
  Vocab2500Quiz.hide();
  Flashcards.hide();
  LanguagePractice.hide();
  current = item;
  collection = collectionOf(item);
  lastRead[collection] = item;
  expanded.add(item.group);
  history.replaceState(null, "", "#" + item.id);
  document.querySelector('.study-navigation [data-subject="reading"]').href = "#" + item.id;
  document.querySelector("#reading-link").href = "#" + item.id;
  renderCatalog();
  renderPassage();
  if (scroll && matchMedia("(max-width:720px)").matches) {
    reader.scrollIntoView({block: "start", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
  }
  if (keepFocus) reader.querySelector("h2").focus({preventScroll: matchMedia("(max-width:720px)").matches});
}

function renderCatalog() {
  const shown = visible();
  const practiceMode = collection !== "mock";
  const activeCollection = readingCollections[collection];
  catalogTitle.textContent = activeCollection.title;
  count.textContent = shown.filter(item => !item.missing).length + " available";
  collections.replaceChildren();
  for (const [key, {label}] of Object.entries(readingCollections)) {
    const tab = button("", label, () => {
      if (key === collection) return;
      select(lastRead[key], false);
      collections.querySelector('[aria-current="true"]').focus({preventScroll:true});
    });
    tab.setAttribute("aria-current", String(key === collection));
    collections.append(tab);
  }
  filters.hidden = practiceMode;
  filters.replaceChildren();
  for (const [number, label] of (practiceMode ? [] : [[0, "All tests"], ...mockTests])) {
    const filter = button("", label, () => {
      test = number;
      const next = visible();
      if (!next.includes(current)) select(next.find(item => item.group === current.group) || next[0], false);
      else {
        renderCatalog();
        renderPassage();
      }
      filters.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
    });
    filter.setAttribute("aria-pressed", String(test === number));
    filters.append(filter);
  }
  categories.replaceChildren();
  for (const [id, name, japanese] of activeCollection.groups) {
    const entries = shown.filter(item => item.group === id);
    if (!entries.length) continue;
    const section = el("details", "category");
    section.open = expanded.has(id);
    section.addEventListener("toggle", () => {
      if (!section.isConnected) return;
      if (section.open) expanded.add(id);
      else expanded.delete(id);
    });
    const summary = el("summary");
    const title = el("span", "category-name");
    const jp = el("small", "", japanese);
    jp.lang = "ja";
    title.append(el("b", "", name), jp);
    const meta = el("span", "category-meta", entries.length);
    const chevron = el("span", "chevron");
    chevron.setAttribute("aria-hidden", "true");
    meta.append(chevron);
    summary.append(title, meta);
    const list = el("div", "passage-list" + (practiceMode ? " workbook-list" : ""));
    for (const passage of entries) {
      const link = button("passage-link", "", () => select(passage, true, true));
      link.dataset.passageId = passage.id;
      link.setAttribute("aria-current", String(passage === current));
      updatePassageCompletion(link, passage);
      const arrow = el("span", "arrow", "›");
      arrow.setAttribute("aria-hidden", "true");
      link.append(el("small", "", practiceMode ? workbookLabel(passage) : testLabel(passage.test)), el("span", "", passage.en), arrow);
      if (passage.missing) link.classList.add("missing-link");
      list.append(link);
    }
    section.append(summary, list);
    categories.append(section);
    if (section.open && current.group === id) {
      const selected = list.querySelector('[aria-current="true"]');
      if (selected && selected.offsetTop + selected.offsetHeight > list.clientHeight) {
        list.scrollTop = selected.offsetTop - list.clientHeight + selected.offsetHeight + 10;
      }
    }
  }
}

function tool(icon, label, handler, pressed) {
  const item = button("tool", "", handler);
  item.innerHTML = '<svg viewBox="0 0 18 16" aria-hidden="true">' + labels[icon] + '</svg>';
  item.append(document.createTextNode(label));
  if (pressed !== undefined) item.setAttribute("aria-pressed", String(pressed));
  return item;
}

function tokensInto(element, segments) {
  for (const segment of segments) {
    if (typeof segment === "string") {
      Flashcards.appendText(element, segment);
    } else {
      const [word, kana, meaning] = segment;
      const mark = el("span", "word", word);
      mark.dataset.kana = kana;
      mark.dataset.meaning = meaning;
      Flashcards.markSaved(mark);
      mark.tabIndex = showWords ? 0 : -1;
      element.append(mark);
    }
  }
}

function workbookLabel(passage) {
  return (passage.exerciseKind || "練習") + " " + passage.exercise;
}

function passageQuestions(passage, references, evidence) {
  const questions = STUDY_QUESTIONS[passage.id] || passage.examQuestions || [];
  const section = el("section", "practice-question exam-questions");
  section.setAttribute("aria-label", "Questions, answers, and explanations");
  section.append(el("h3", "question-section-title", "Questions & explanations"));
  section.append(el("p", "question-intro", "Choose an answer, then check the reasoning and the supporting text."));
  for (const [index, question] of questions.entries()) {
    const card = el("form", "question-card");
    const fieldset = el("fieldset");
    const legend = el("legend", "", "問" + (question.number || index + 1));
    legend.lang = "ja";
    const prompt = el("p", "question-prompt", question.prompt);
    prompt.lang = "ja";
    fieldset.append(legend, prompt);
    const referenceEntries = references.get(question.number || index + 1);
    if (referenceEntries) fieldset.append(QuestionReferences.links(referenceEntries));
    if (question.origin === "supplementary") fieldset.append(el("p", "question-note", "Additional practice question"));
    if (question.table) {
      const wrapper = el("div", "table-scroll");
      const table = el("table", "rates");
      table.lang = "ja";
      question.table.forEach((cells, i) => {
        const row = table.insertRow();
        for (const text of cells) {
          const cell = el(i === 0 ? "th" : "td", "", text);
          if (i === 0) cell.scope = "col";
          row.append(cell);
        }
      });
      wrapper.append(table);
      fieldset.append(wrapper);
    }
    const choices = el("ol", "answer-options");
    question.options.forEach((option, i) => {
      const item = el("li");
      const label = el("label", "answer-option");
      label.lang = "ja";
      const input = el("input");
      input.type = "radio";
      input.name = "answer-" + passage.id + "-" + index;
      input.value = i + 1;
      label.append(input, el("span", "option-number", i + 1), el("span", "", option));
      item.append(label);
      choices.append(item);
    });
    fieldset.append(choices);
    const feedback = el("p", "answer-feedback");
    feedback.setAttribute("role", "status");
    const solution = el("details", "answer-solution");
    const summary = el("summary", "", "Show answer & reasoning / 答えと解説");
    solution.append(summary);
    if (evidence) solution.addEventListener("toggle", () => evidence.setRevealed(index, solution.open));
    const solutionBody = el("div", "solution-body");
    if (question.answer) {
      solutionBody.append(el("strong", "correct-answer", "Answer: " + question.answer));
      const answerText = el("p", "answer-text", question.options[question.answer - 1]);
      answerText.lang = "ja";
      solutionBody.append(answerText);
    } else solutionBody.append(el("strong", "correct-answer", "Answer cannot be established from the available source"));
    solutionBody.append(el("h4", "", question.answer ? "Why this answer fits" : "Why the answer is unavailable"), el("p", "", question.explanation));
    if (question.evidence) {
      solutionBody.append(el("h4", "", "Supporting text"));
      const target = evidence?.targets.get(index);
      if (target) {
        const link = button("answer-evidence-link", "View supporting text in passage ↑", () => {
          evidence.setRevealed(index, true);
          target.focus({preventScroll: true});
          target.scrollIntoView({block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
        });
        link.setAttribute("aria-controls", target.id);
        solutionBody.append(link);
      }
      const quotes = Array.isArray(question.evidence) ? question.evidence : [question.evidence];
      for (const text of quotes) {
        const quote = el("blockquote", "", text);
        quote.lang = "ja";
        solutionBody.append(quote);
      }
    }
    if (question.optionReasons) {
      solutionBody.append(el("h4", "", "Check every option"));
      const reasons = el("ol", "option-reasons");
      question.optionReasons.forEach((reason, i) => {
        const item = el("li");
        if (question.answer === i + 1) item.append(el("strong", "", "Correct. "));
        item.append(document.createTextNode(reason));
        reasons.append(item);
      });
      solutionBody.append(reasons);
    }
    if (question.note) solutionBody.append(el("p", "question-note", question.note));
    solution.append(solutionBody);
    const check = el("button", "check-answer", "Check answer");
    check.type = "submit";
    card.addEventListener("submit", event => {
      event.preventDefault();
      const selected = card.querySelector("input:checked");
      if (!selected) {
        feedback.textContent = "Choose an option first.";
        choices.querySelector("input").focus();
        return;
      }
      const correct = Number(selected.value) === question.answer;
      if (correct) recordCorrectAnswer(passage, question, index);
      feedback.textContent = question.answer ? (correct ? "Correct — option " : "The answer is option ") + question.answer + ". Read the explanation below." : "The source is incomplete, so this answer cannot be verified. See the explanation below.";
      feedback.dataset.result = question.answer ? (correct ? "correct" : "incorrect") : "unavailable";
      solution.open = true;
      evidence?.setRevealed(index, true);
      choices.querySelectorAll("label").forEach((label, i) => {
        label.classList.toggle("is-correct", i + 1 === question.answer);
        label.classList.toggle("is-incorrect", label.contains(selected) && !correct && !!question.answer);
      });
    });
    card.addEventListener("change", () => {
      feedback.textContent = "";
      delete feedback.dataset.result;
      choices.querySelectorAll("label").forEach(label => label.classList.remove("is-correct", "is-incorrect"));
    });
    card.append(fieldset, check, feedback, solution);
    QuizKeyboard.attach(card);
    section.append(card);
  }
  section.append(el("p", "question-note", "Worked solutions explain the supplied text. They are study notes rather than a publisher's answer key."));
  return section;
}

function renderPassage() {
  ReadingTours.dispose();
  closeGloss();
  const practiceMode = collection !== "mock";
  const category = readingCollections[collection].groups.find(([id]) => id === current.group);
  const head = el("header", "reader-header");
  const crumbs = el("div", "crumbs");
  const collectionLabel = current.question ? "Original practice" : practiceMode ? workbook : testLabel(current.test);
  const exerciseLabel = practiceMode ? workbookLabel(current) : "問題 " + category[3] + (current.part ? " (" + current.part + ")" : "");
  crumbs.append(el("span", "", collectionLabel), el("span", "crumb-dot", "·"), el("span", "", category[1]), el("span", "crumb-dot", "·"), el("span", "", exerciseLabel));
  const title = el("h2", "", current.ja);
  title.lang = "ja";
  title.tabIndex = -1;
  head.append(crumbs, title, el("p", "subtitle", current.en));

  const body = el("article", "reading" + (large ? " large" : "") + (showWords ? "" : " plain"));
  body.lang = "ja";
  let table;
  for (const [blockIndex, [kind, segments]] of current.blocks.entries()) {
    if (kind === "table") {
      const first = !table;
      if (first) {
        const wrapper = el("div", "table-scroll");
        table = el("table", "rates");
        wrapper.append(table);
        body.append(wrapper);
      }
      const row = table.insertRow();
      row.dataset.readingBlock = blockIndex;
      for (const segment of segments) {
        const cell = el(first ? "th" : "td");
        if (first) cell.scope = "col";
        tokensInto(cell, segment);
        row.append(cell);
      }
      continue;
    }
    table = undefined;
    const paragraph = el(kind === "heading" || kind === "split" ? "h3" : "p", kind);
    paragraph.dataset.readingBlock = blockIndex;
    tokensInto(paragraph, segments);
    body.append(paragraph);
  }

  const references = QuestionReferences.annotate(body, current);
  const evidence = AnswerEvidence.annotate(body, STUDY_QUESTIONS[current.id] || current.examQuestions || []);
  const scan = el("section", "scan-panel");
  scan.id = "passage-scan";
  scan.hidden = true;
  const source = tool("scan", "Original scan", () => {
    scan.hidden = !scan.hidden;
    source.setAttribute("aria-expanded", String(!scan.hidden));
    if (!scan.hidden) {
      if (!scan.hasChildNodes()) {
        const book = practiceMode ? workbook + " · " : "";
        const pages = SOURCE_SCAN_PAGES[current.id] || (current.pages || [current.page]).map(page => {
          let path;
          if (collection === "medium") path = "scans/medium-practice/" + page + ".jpg";
          else if (current.pages) path = "scans/workbook-practice/" + page + ".jpg";
          else if (practiceMode) path = "scans/practice/" + current.exercise + ".jpg";
          else path = "scans/" + page + ".jpg";
          return [path, page];
        });
        for (const [path, page] of pages) {
          scan.append(el("p", "", book + "PDF page " + page + " · Original passage layout"));
          const image = el("img");
          image.src = path;
          image.alt = "Original Japanese reading scan on PDF page " + page;
          scan.append(image);
        }
      }
      scan.scrollIntoView({block:"nearest"});
    }
  });
  source.setAttribute("aria-expanded", "false");
  source.setAttribute("aria-controls", scan.id);

  const documentSource = current.sourceDocument ? el("a", "tool", "Original Word document ↓") : null;
  if (documentSource) {
    documentSource.href = current.sourceDocument;
    documentSource.download = current.sourceDocument.split("/").pop();
  }

  const tools = el("div", "tools");
  const hints = tool("words", "Vocabulary hints", () => {
    showWords = !showWords;
    hints.setAttribute("aria-pressed", String(showWords));
    body.classList.toggle("plain", !showWords);
    body.querySelectorAll(".word").forEach(word => word.tabIndex = showWords ? 0 : -1);
    closeGloss();
  }, showWords);
  const size = tool("text", "Larger text", () => {
    large = !large;
    body.classList.toggle("large", large);
    size.setAttribute("aria-pressed", String(large));
    closeGloss();
  }, large);
  if (!current.missing) tools.append(hints, size);
  if (documentSource) tools.append(documentSource);
  else if (!current.question) tools.append(source);
  head.append(tools);
  if (references.size) head.append(el("p", "question-reference-guide", "Highlighted phrases are referenced in the questions below. Repeated matches are numbered."));
  if (evidence) head.append(el("p", "answer-evidence-guide", "Reveal an answer below to highlight its supporting text in green. Close the answer to hide its highlights."));

  const nav = el("nav", "reader-nav");
  nav.setAttribute("aria-label", "Adjacent passages");
  const items = visible();
  const i = items.indexOf(current);
  const previous = button("", "← Previous passage", () => select(items[i - 1], true, true));
  previous.disabled = i < 1;
  const next = button("", "Next passage →", () => select(items[i + 1], true, true));
  next.disabled = i === items.length - 1;
  nav.append(previous, next);
  reader.replaceChildren(head, body, scan, nav);
  const questionSection = passageQuestions(current, references, evidence);
  body.after(questionSection);
  ReadingTours.attach({reader, body, section: questionSection, tools, passage: current,
    questions: STUDY_QUESTIONS[current.id] || current.examQuestions || [], evidence});
  PassageVocabQuiz.attach({passage: current, body, tools,
    passages: Object.values(readingCollections).flatMap(({items}) => items),
    onOpen: () => { closeGloss(); ReadingTours.pause(); }});
}

function openGloss(word, pin = false) {
  if (!showWords && word.closest("#reader")) return;
  if (activeWord && activeWord !== word) closeGloss();
  activeWord = word;
  pinned = pin;
  word.classList.add("active");
  word.setAttribute("aria-describedby", gloss.id);
  const reading = el("strong", "", word.dataset.kana);
  reading.lang = "ja";
  gloss.replaceChildren(reading, el("span", "", word.dataset.meaning));
  gloss.setAttribute("role", pin ? "dialog" : "tooltip");
  if (pin) {
    gloss.setAttribute("aria-label", "Vocabulary: " + word.textContent);
    const saved = word.classList.contains("saved-word");
    const save = button("gloss-save", saved ? "Saved to flashcards" : "Add to flashcards", event => {
      event.stopPropagation();
      Flashcards.save(word);
      closeGloss();
      word.focus({preventScroll:true});
    });
    save.disabled = saved;
    gloss.append(save);
  } else gloss.removeAttribute("aria-label");
  gloss.hidden = false;
  positionGloss();
}

function positionGloss() {
  if (!activeWord || gloss.hidden) return;
  const anchor = activeWord.getBoundingClientRect();
  if (anchor.bottom < 0 || anchor.top > innerHeight) {
    closeGloss();
    return;
  }
  const preferredTop = anchor.top > gloss.offsetHeight + 18 ? anchor.top - gloss.offsetHeight - 9 : anchor.bottom + 9;
  const top = Math.min(innerHeight - gloss.offsetHeight - 10, Math.max(10, preferredTop));
  const left = Math.min(innerWidth - gloss.offsetWidth - 10, Math.max(10, anchor.left + (anchor.width - gloss.offsetWidth) / 2));
  gloss.style.top = top + "px";
  gloss.style.left = left + "px";
}

function closeGloss() {
  if (activeWord) {
    activeWord.classList.remove("active");
    activeWord.removeAttribute("aria-describedby");
  }
  activeWord = undefined;
  pinned = false;
  gloss.hidden = true;
}

for (const vocabularyRoot of [reader, document.querySelector("#language-practice")]) {
  vocabularyRoot.addEventListener("pointerover", event => {
    const word = event.target.closest(".word");
    if (event.pointerType === "mouse" && word && !pinned) openGloss(word);
  });
  vocabularyRoot.addEventListener("pointerout", event => {
    if (event.pointerType === "mouse" && event.target === activeWord && !pinned && document.activeElement !== activeWord) closeGloss();
  });
  vocabularyRoot.addEventListener("focusin", event => {
    if (event.target.matches(".word") && event.target.matches(":focus-visible")) openGloss(event.target);
  });
  vocabularyRoot.addEventListener("focusout", event => {
    if (event.target === activeWord && !pinned) closeGloss();
  });
}

document.addEventListener("click", event => {
  if (event.defaultPrevented) return;
  if (event.target.closest("#gloss")) return;
  const word = event.target.closest("#reader .word, #language-practice .word");
  if (word && (showWords || word.closest("#language-practice"))) {
    // Opening a hint inside an answer label must not select that answer.
    event.preventDefault();
    if (activeWord === word && pinned) closeGloss();
    else openGloss(word, true);
  } else closeGloss();
});
document.addEventListener("keydown", event => {
  if (event.defaultPrevented) return;
  if (event.key === "Escape") {
    const word = activeWord;
    const restoreFocus = gloss.contains(document.activeElement);
    closeGloss();
    if (restoreFocus && word) word.focus({preventScroll:true});
  }
  if (!event.altKey && (event.key === "Enter" || event.key === " ") &&
      event.target.matches("#reader .word, #language-practice .word")) {
    event.preventDefault();
    openGloss(event.target, true);
    gloss.querySelector("button")?.focus({preventScroll:true});
  }
});
window.addEventListener("resize", positionGloss);
window.addEventListener("scroll", positionGloss, {passive:true});
let vocab2500ReturnHash = "#" + current.id;
let kanjiReturnHash = "#" + current.id;
let passageVocabReturnHash = "#" + current.id;
function showAllPassageVocab() {
  closeGloss();
  ReadingTours.pause();
  const practiceLink = document.querySelector("#reading-link");
  const previousDestination = practiceLink.getAttribute("href");
  if (previousDestination && previousDestination !== "#all-passage-vocab-quiz") passageVocabReturnHash = previousDestination;
  Flashcards.hide();
  LanguagePractice.hide();
  KanjiQuiz.hide();
  Vocab2500Quiz.hide();
  PassageVocabQuiz.show();
  practiceLink.setAttribute("href", passageVocabReturnHash);
}
function showVocab2500() {
  closeGloss();
  PassageVocabQuiz.hide();
  KanjiQuiz.hide();
  const practiceLink = document.querySelector("#reading-link");
  const previousDestination = practiceLink.getAttribute("href");
  if (previousDestination && previousDestination !== "#vocab-2500") vocab2500ReturnHash = previousDestination;
  // Flashcards.hide restores the reader panels; finish those calls before the
  // quiz hides them. Preserve the last practice return-link destination.
  Flashcards.hide();
  LanguagePractice.hide();
  Vocab2500Quiz.show();
  // Flashcards can temporarily use Practice as a return-to-quiz link. Restore
  // the prior study destination so that link can leave the quiz again.
  practiceLink.setAttribute("href", vocab2500ReturnHash);
}
window.addEventListener("hashchange", () => {
  if (location.hash === "#all-passage-vocab-quiz") {
    showAllPassageVocab();
    return;
  }
  if (location.hash === "#kanji-quiz") {
    showKanjiQuiz();
    return;
  }
  if (location.hash === "#vocab-2500") {
    showVocab2500();
    return;
  }
  if (location.hash === "#flashcards") {
    closeGloss();
    Flashcards.show();
    return;
  }
  Vocab2500Quiz.hide();
  KanjiQuiz.hide();
  PassageVocabQuiz.hide();
  if (LanguagePractice.route()) return;
  test = 0;
  select(fromHash() || PASSAGES[0], false);
});

renderCatalog();
PassageVocabQuiz.init(Object.values(readingCollections).flatMap(({items}) => items));
renderPassage();
Flashcards.init(() => current, Object.values(readingCollections).flatMap(value => value.items));
document.querySelector('.study-navigation [data-subject="reading"]').href = "#" + current.id;
Vocab2500Quiz.init();
KanjiQuiz.init();
LanguagePractice.init();
if (location.hash === "#flashcards") Flashcards.show();
else if (location.hash === "#all-passage-vocab-quiz") showAllPassageVocab();
else if (location.hash === "#vocab-2500") showVocab2500();
else if (location.hash === "#kanji-quiz") showKanjiQuiz();

function showKanjiQuiz() {
  closeGloss();
  PassageVocabQuiz.hide();
  const practiceLink = document.querySelector("#reading-link");
  const previousDestination = practiceLink.getAttribute("href");
  if (previousDestination && previousDestination !== "#kanji-quiz") kanjiReturnHash = previousDestination;
  Flashcards.hide();
  LanguagePractice.hide();
  Vocab2500Quiz.hide();
  KanjiQuiz.show();
  practiceLink.setAttribute("href", kanjiReturnHash);
}
