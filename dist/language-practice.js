"use strict";

const LanguagePractice = (() => {
  const storageKey = "n2-reading-room.language.v1";
  const all = Object.values(LANGUAGE_TESTS).flatMap(test => test.questions);
  const bank = new Map(all.map(question => [question.id, question]));
  const correct = new Set();
  const responses = new Map();
  const lastQuestion = new Map();
  let selectedTest = 1;
  let active = null;
  let storageFailed = false;
  const node = (tag, className, text) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  };
  const action = (className, text, handler) => {
    const element = node("button", className, text);
    element.type = "button";
    element.addEventListener("click", handler);
    return element;
  };
  const page = () => document.querySelector("#language-practice");
  const address = (test, subject, number) => "#test-" + test + "-" + subject + (number ? "-q" + number : "");
  const questionsFor = (test, subject) => LANGUAGE_TESTS[test].questions.filter(question => question.subject === subject);
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
    if (saved && Array.isArray(saved.correct)) {
      for (const id of saved.correct) if (bank.has(id)) correct.add(id);
      for (const [id, response] of Object.entries(saved.responses || {})) {
        if (bank.has(id) && response && Number.isInteger(response.choice) && response.choice >= 1 && response.choice <= 4) {
          responses.set(id, {choice: response.choice, checked: response.checked === true});
        }
      }
    }
  } catch {
    // Malformed or unavailable storage never prevents practice.
  }
  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({correct: [...correct], responses: Object.fromEntries(responses)}));
    } catch {
      storageFailed = true;
      const warning = page().querySelector(".language-storage-note");
      if (warning) warning.hidden = false;
    }
  }
  function markSubject(subject) {
    document.querySelectorAll(".study-navigation a").forEach(link => {
      if (link.dataset.subject === subject) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    });
  }
  function hide() {
    page().hidden = true;
    active = null;
    markSubject("reading");
  }
  function annotated(element, text) {
    for (const part of text.split(/(【[^】]+】)/)) {
      element.append(part.startsWith("【") ? node("mark", "exam-target", part.slice(1, -1)) : document.createTextNode(part));
    }
  }
  function sourceDisclosure(question) {
    const details = node("details", "language-source");
    details.append(node("summary", "", "View original question & printed answer key"));
    details.addEventListener("toggle", () => {
      if (!details.open || details.querySelector("img")) return;
      const sourcePages = question.part === 9 ? [24 + (active.test - 1) * 57, 25 + (active.test - 1) * 57] : [question.page];
      for (const number of [...sourcePages, LANGUAGE_TESTS[active.test].keyPage]) {
        const figure = node("figure");
        figure.append(node("figcaption", "", (number === LANGUAGE_TESTS[active.test].keyPage ? "Printed answer key" : "Original question") + " · PDF page " + number));
        const image = node("img");
        image.src = "scans/language/" + number + ".jpg";
        image.alt = "Test " + active.test + (number === LANGUAGE_TESTS[active.test].keyPage ? " printed answer key" : " original question page") + ", PDF page " + number;
        image.loading = "lazy";
        figure.append(image);
        details.append(figure);
      }
    });
    return details;
  }
  function detailedNotes(question) {
    const notesByTest = {1: TEST1_STUDY_NOTES, 2: TEST2_STUDY_NOTES, 3: TEST3_STUDY_NOTES};
    const notes = notesByTest[active.test]?.[question.number];
    if (!notes) return null;
    const [pattern, choices, assembly] = notes;
    const section = node("section", "detailed-study-notes");
    section.setAttribute("aria-label", "Detailed study notes for question " + question.number);
    section.append(node("h4", "", "Pattern to remember"), node("p", "study-pattern", pattern));
    if (assembly) {
      section.append(node("h4", "", "Complete sentence"));
      const sentence = node("blockquote", "assembled-sentence", assembly.sentence);
      sentence.lang = "ja";
      const order = node("ol", "sentence-order");
      order.setAttribute("aria-label", "Correct phrase order");
      assembly.order.forEach((option, index) => {
        const slot = node("li", index + 1 === assembly.star ? "star-slot" : "");
        slot.append(node("small", "", "Slot " + (index + 1) + (index + 1 === assembly.star ? " · ★" : "")));
        const phrase = node("span", "", option + ". " + question.options[option - 1]);
        phrase.lang = "ja";
        slot.append(phrase);
        order.append(slot);
      });
      section.append(sentence, order);
    }
    section.append(node("h4", "", "Understand every choice"));
    const list = node("ol", "study-choices");
    choices.forEach(([reason, usage, japanese, english], index) => {
      const isAnswer = index + 1 === question.answer;
      const item = node("li", "study-choice" + (isAnswer ? " study-choice-correct" : ""));
      const heading = node("h5", "study-choice-heading");
      heading.append(node("span", "study-choice-number", index + 1));
      const phrase = node("span", "", question.options[index]);
      phrase.lang = "ja";
      heading.append(phrase, node("small", "study-choice-result", isAnswer ? (assembly ? "★ answer" : "Correct") : (assembly ? "Different slot" : "Other choice")));
      const use = node("p", "study-usage");
      use.append(node("strong", "", "Use / comparison: "), document.createTextNode(usage));
      const example = node("figure", "study-example");
      const jp = node("p", "", japanese);
      jp.lang = "ja";
      example.append(jp, node("figcaption", "", english));
      item.append(heading, node("p", "study-choice-reason", reason), use, example);
      list.append(item);
    });
    section.append(list);
    const references = active.test === 2 ? TEST2_NOTE_REFERENCES[question.number] : null;
    if (references) {
      const links = node("p", "question-note study-references");
      links.append(document.createTextNode("Further reading: "));
      references.forEach(([label, url], index) => {
        if (index) links.append(document.createTextNode(" · "));
        const link = node("a", "", label);
        link.href = url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        links.append(link);
      });
      section.append(links);
    }
    return section;
  }
  function renderQuestion(question) {
    const container = node("div", "language-question-area");
    const part = LANGUAGE_PARTS[question.part];
    const heading = node("div", "language-question-heading");
    heading.append(node("span", "part-label", "問題 " + question.part + " · " + part[1]), node("span", "question-position", "Question " + question.number + " / 54"));
    container.append(heading);
    const instruction = node("p", "language-instruction", part[2]);
    instruction.lang = "ja";
    container.append(instruction);
    if (question.part === 9) {
      const text = LANGUAGE_TEXTS[active.test];
      const context = node("article", "language-context");
      context.lang = "ja";
      context.append(node("h3", "", text.title), node("p", "question-note", text.note));
      for (const paragraph of text.paragraphs) {
        const p = node("p");
        for (const segment of paragraph.split(/(［\d+］)/)) {
          const match = segment.match(/^［(\d+)］$/);
          if (!match) p.append(document.createTextNode(segment));
          else {
            const blank = action("context-blank", segment, () => open(active.test, "grammar", Number(match[1]), true));
            blank.setAttribute("aria-label", "Go to question " + match[1]);
            if (Number(match[1]) === question.number) blank.setAttribute("aria-current", "true");
            p.append(blank);
          }
        }
        context.append(p);
      }
      container.append(context);
    }
    const form = node("form", "language-question question-card");
    const fieldset = node("fieldset");
    const legend = node("legend", "", "問" + question.number);
    legend.lang = "ja";
    const prompt = node("p", "question-prompt");
    prompt.lang = "ja";
    prompt.id = "language-question-prompt";
    prompt.tabIndex = -1;
    annotated(prompt, question.prompt);
    fieldset.append(legend, prompt);
    const options = node("ol", "answer-options");
    const response = responses.get(question.id) || {choice: null, checked: false};
    question.options.forEach((text, index) => {
      const item = node("li");
      const label = node("label", "answer-option");
      label.lang = "ja";
      const input = node("input");
      input.type = "radio";
      input.name = question.id;
      input.value = index + 1;
      input.checked = response.choice === index + 1;
      label.append(input, node("span", "option-number", index + 1), node("span", "option-text", text));
      item.append(label);
      options.append(item);
    });
    fieldset.append(options);
    const check = node("button", "check-answer", "Check answer");
    check.type = "submit";
    const feedback = node("p", "answer-feedback");
    feedback.setAttribute("role", "status");
    const solution = node("details", "answer-solution");
    solution.append(node("summary", "", "Show answer & explanation / 答えと解説"));
    const reasoning = node("div", "solution-body");
    reasoning.append(node("strong", "correct-answer", "Answer " + question.answer + " · " + question.options[question.answer - 1]), node("p", "", question.explanation));
    const notes = detailedNotes(question);
    if (notes) reasoning.append(notes);
    reasoning.append(node("p", "question-note", "Answer verified against the printed key · PDF page " + LANGUAGE_TESTS[active.test].keyPage + ". Explanations and additional examples are study notes."));
    solution.append(reasoning);
    const showResult = () => {
      const isCorrect = response.choice === question.answer;
      feedback.textContent = response.checked ? (isCorrect ? "Correct. " : "The answer is option " + question.answer + ". ") + "Read the explanation below." : "";
      if (response.checked) feedback.dataset.result = isCorrect ? "correct" : "incorrect";
      else delete feedback.dataset.result;
      options.querySelectorAll("label").forEach((label, i) => {
        label.classList.toggle("is-correct", response.checked && question.answer === i + 1);
        label.classList.toggle("is-incorrect", response.checked && !isCorrect && response.choice === i + 1);
      });
    };
    form.addEventListener("change", () => {
      response.choice = Number(form.querySelector("input:checked").value);
      response.checked = false;
      responses.set(question.id, response);
      solution.open = false;
      showResult();
      persist();
    });
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (!response.choice) {
        feedback.textContent = "Choose an option first.";
        options.querySelector("input").focus();
        return;
      }
      response.checked = true;
      responses.set(question.id, response);
      if (response.choice === question.answer) correct.add(question.id);
      persist();
      showResult();
      solution.open = true;
      updateProgress();
    });
    solution.open = response.checked;
    showResult();
    form.append(fieldset, check, feedback, solution);
    QuizKeyboard.attach(form, {scope: container});
    container.append(form, sourceDisclosure(question));
    const questions = questionsFor(active.test, active.subject);
    const index = questions.indexOf(question);
    const navigation = node("nav", "language-adjacent");
    navigation.setAttribute("aria-label", "Adjacent questions");
    const previous = action("tool", "← Previous", () => open(active.test, active.subject, questions[index - 1].number, true));
    previous.disabled = index === 0;
    const next = action("check-answer", index === questions.length - 1 ? "End of section" : "Next question →", () => open(active.test, active.subject, questions[index + 1].number, true));
    next.disabled = index === questions.length - 1;
    navigation.append(previous, node("span", "question-position", (index + 1) + " of " + questions.length), next);
    container.append(navigation);
    Flashcards.annotate(container);
    return container;
  }
  function updateProgress() {
    if (!active) return;
    const questions = questionsFor(active.test, active.subject);
    const completed = questions.filter(question => correct.has(question.id)).length;
    page().querySelector(".language-progress-label").textContent = completed + " / " + questions.length + " answered correctly";
    const progress = page().querySelector("progress");
    progress.value = completed;
    progress.max = questions.length;
    page().querySelectorAll(".question-jump").forEach(button => {
      const complete = correct.has(button.dataset.questionId);
      button.classList.toggle("is-complete", complete);
      button.setAttribute("aria-label", "Question " + button.textContent + (complete ? ", answered correctly" : ""));
    });
  }
  function render() {
    const subject = LANGUAGE_SECTIONS.find(section => section.id === active.subject);
    const questions = questionsFor(active.test, active.subject);
    const question = questions.find(question => question.number === active.number);
    const top = node("header", "language-header");
    const title = node("div");
    title.append(node("p", "kicker", "ベスト模試 N2 · LANGUAGE PRACTICE"));
    const heading = node("h2", "language-title");
    const japanese = node("span", "", subject.ja);
    japanese.lang = "ja";
    heading.append(japanese, node("span", "", subject.en));
    title.append(heading, node("p", "language-description", subject.description),
      node("p", "vocabulary-guide", "Hover or tap underlined words for readings and meanings. Tap a word to add it to flashcards, or Alt + click (Option + click on Mac). Keyboard: Enter opens a word; Alt + Enter saves it."));
    const tests = node("nav", "language-tests");
    tests.setAttribute("aria-label", "Choose mock test");
    for (const test of [1, 2, 3]) {
      const tab = action("", "Test " + test, () => open(test, active.subject));
      tab.setAttribute("aria-pressed", String(test === active.test));
      tests.append(tab);
    }
    top.append(title, tests);
    const status = node("div", "language-progress");
    const progress = node("progress");
    progress.setAttribute("aria-label", "Questions answered correctly in this section");
    const label = node("span", "language-progress-label");
    label.setAttribute("role", "status");
    status.append(label, progress);
    const parts = node("nav", "language-parts");
    parts.setAttribute("aria-label", "Question types");
    for (const part of subject.parts) {
      const tab = action("", LANGUAGE_PARTS[part][0], () => open(active.test, active.subject, questions.find(question => question.part === part).number));
      tab.setAttribute("aria-pressed", String(part === question.part));
      tab.append(node("small", "", "問題 " + part));
      parts.append(tab);
    }
    const jumps = node("nav", "question-jumps");
    jumps.setAttribute("aria-label", "Jump to question");
    for (const item of questions) {
      const jump = action("question-jump", item.number, () => open(active.test, active.subject, item.number));
      jump.dataset.questionId = item.id;
      if (item === question) jump.setAttribute("aria-current", "true");
      jumps.append(jump);
    }
    const warning = node("p", "language-storage-note storage-warning", "Browser storage is unavailable. Your progress will stay in this tab until it closes.");
    warning.setAttribute("role", "status");
    warning.hidden = !storageFailed;
    page().replaceChildren(top, status, parts, jumps, warning, renderQuestion(question));
    updateProgress();
  }
  function open(test, subject, number, focus = false) {
    closeGloss();
    PassageVocabQuiz.hide();
    KanjiQuiz.hide();
    Vocab2500Quiz.hide();
    Flashcards.hide();
    const questions = questionsFor(test, subject);
    const selected = questions.find(question => question.number === (number || lastQuestion.get(test + subject))) || questions[0];
    active = {test, subject, number: selected.number};
    selectedTest = test;
    lastQuestion.set(test + subject, selected.number);
    history.replaceState(null, "", address(test, subject, selected.number));
    document.querySelector(".workspace").hidden = true;
    page().hidden = false;
    markSubject(subject);
    document.querySelectorAll(".study-navigation a[data-subject]:not([data-subject=reading])").forEach(link => {
      link.href = link.dataset.subject === "kanji" ? "#kanji-quiz" : address(test, link.dataset.subject, lastQuestion.get(test + link.dataset.subject));
    });
    document.querySelector("#reading-link").href = location.hash;
    render();
    if (focus) {
      const prompt = page().querySelector("#language-question-prompt");
      prompt.focus({preventScroll:true});
      page().querySelector(".language-question-heading").scrollIntoView({block: "start"});
    }
  }
  function route() {
    const match = location.hash.match(/^#test-([1-3])-(kanji|vocabulary|grammar)(?:-q(\d+))?$/);
    if (!match) return false;
    open(Number(match[1]), match[2], Number(match[3]) || undefined);
    return true;
  }
  function init() {
    document.querySelector(".study-navigation").addEventListener("click", event => {
      const link = event.target.closest("a[data-subject]");
      if (!link || link.dataset.subject === "reading" || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      if (link.dataset.subject === "kanji") return;
      event.preventDefault();
      open(selectedTest, link.dataset.subject);
    });
    route();
  }
  function currentSource() {
    const subject = LANGUAGE_SECTIONS.find(section => section.id === active.subject);
    return {id: address(active.test, active.subject, active.number).slice(1),
      en: "Test " + active.test + " · " + subject.en + " · Question " + active.number};
  }
  return {init, route, hide, currentSource, activeHash: () => active ? address(active.test, active.subject, active.number) : null};
})();
