"use strict";

// Loading order: vocab-2500-data.js, vocab-2500-engine.js, this file, then
// the app/router. Call init() once, show() on entry, and hide() on exit.
// This module owns no global navigation listeners and never changes the hash.
globalThis.Vocab2500Quiz = (() => {
  const SESSION_KEY = "n2-reading-room.vocab2500.session.v1";
  const PROGRESS_KEY = "n2-reading-room.vocab2500.progress.v1";
  const DIFFICULT_KEY = "n2-reading-room.vocab2500.difficult.v1";
  const sizes = [10, 25, 50, 100, "all"];
  const directions = {"ja-en": "Japanese → English", "en-ja": "English → Japanese", "ja-kana": "Japanese → Kana"};
  let page, content, notice, summary, engine, entries, byId, signature;
  let compatibleSignatures = [];
  let state = {settings: {direction: "ja-en", size: 100}, round: null};
  let correctIds = new Set();
  let difficultIds = new Set();
  let difficultList, difficultSummary;
  let initialized = false;
  let ready = false;
  let storageFailed = false;
  let restoreNotice = "";
  let roundError = "";

  function node(tag, name, text) {
    const element = document.createElement(tag);
    if (name) element.className = "vocab-2500-" + name;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function button(text, handler, secondary = false) {
    const element = node("button", secondary ? "button-secondary" : "button", text);
    element.type = "button";
    element.addEventListener("click", handler);
    return element;
  }
  function focus(element) {
    element.tabIndex = -1;
    element.focus({preventScroll: true});
  }
  function validSettings(settings) {
    return settings && Object.hasOwn(directions, settings.direction) && sizes.includes(settings.size);
  }
  function validDataset(data) {
    if (!data || data.schemaVersion !== 1 || typeof data.sourceTitle !== "string" || !Array.isArray(data.entries) || !data.entries.length) return false;
    const ids = new Set();
    return data.entries.every(entry => {
      if (!entry || typeof entry.id !== "string" || !entry.id.trim() || ids.has(entry.id)) return false;
      ids.add(entry.id);
      return ["word", "reading"].every(key => typeof entry[key] === "string" && entry[key].trim()) &&
        Array.isArray(entry.meanings) && entry.meanings.length > 0 && entry.meanings.every(value => typeof value === "string" && value.trim()) &&
        ["source", "original-gloss"].includes(entry.meaningOrigin) && typeof entry.chapter === "string" &&
        (entry.sourceNumber === null || typeof entry.sourceNumber === "string") &&
        Array.isArray(entry.pdfPages) && entry.pdfPages.length > 0 && entry.pdfPages.every(value => Number.isSafeInteger(value) && value > 0);
    });
  }
  function datasetSignature(data) {
    // Book identity and source fields preserve existing progress and 難 marks.
    // validateRound separately checks current editorial answers and choices.
    // Two independent 32-bit hashes keep this synchronous for file:// use.
    const text = JSON.stringify([data.schemaVersion, data.sourceTitle, data.entries.map(entry =>
      [entry.id, entry.sourceNumber, entry.word, entry.reading, entry.meanings, entry.meaningOrigin, entry.chapter, entry.pdfPages])]);
    let first = 2166136261, second = 5381;
    for (let i = 0; i < text.length; i++) {
      first = Math.imul(first ^ text.charCodeAt(i), 16777619);
      second = Math.imul(second, 33) ^ text.charCodeAt(i);
    }
    return "v1:" + data.entries.length + ":" + (first >>> 0).toString(16) + ":" + (second >>> 0).toString(16);
  }
  function validSession(saved) {
    if (!saved || saved.schemaVersion !== 1 || !compatibleSignature(saved.datasetSignature) || !validSettings(saved.settings)) return false;
    if (saved.round === null) return true;
    const {round, answers, position, selected} = saved;
    if (!engine.validateRound(round, entries) || round.direction !== saved.settings.direction || !round.questions.length ||
        !Array.isArray(answers) || answers.length !== round.questions.length ||
        !Number.isInteger(position) || position < 0 || position > answers.length ||
        !(selected === null || (Number.isInteger(selected) && selected >= 0 && selected < 4))) return false;
    if (new Set(round.questions.map(question => question.entryId)).size !== round.questions.length) return false;
    if (!answers.every((answer, i) => (answer === null || (Number.isInteger(answer) && answer >= 0 && answer < 4)) &&
        (i < position ? answer !== null : i > position ? answer === null : true))) return false;
    if (position === answers.length) return selected === null;
    return answers[position] === null || selected === answers[position];
  }
  function read(key) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? null : JSON.parse(raw);
    } catch {
      // Corrupt JSON and unavailable storage both leave in-memory practice usable.
      storageFailed = true;
      return null;
    }
  }
  function compatibleSignature(value) {
    return value === signature || compatibleSignatures.includes(value);
  }
  function restore() {
    const difficult = read(DIFFICULT_KEY);
    if (difficult !== null) {
      if (difficult && difficult.schemaVersion === 1 && compatibleSignature(difficult.datasetSignature) &&
          Array.isArray(difficult.difficultIds) && difficult.difficultIds.length <= entries.length &&
          difficult.difficultIds.every(id => typeof id === "string" && byId.has(id)) &&
          new Set(difficult.difficultIds).size === difficult.difficultIds.length) difficultIds = new Set(difficult.difficultIds);
      else restoreNotice = "Saved difficult words do not match this word bank and were reset.";
    }
    const progress = read(PROGRESS_KEY);
    if (progress !== null) {
      if (progress && progress.schemaVersion === 1 && compatibleSignature(progress.datasetSignature) &&
          Array.isArray(progress.correctIds) && progress.correctIds.length <= entries.length &&
          progress.correctIds.every(id => typeof id === "string" && byId.has(id)) &&
          new Set(progress.correctIds).size === progress.correctIds.length) correctIds = new Set(progress.correctIds);
      else restoreNotice = "Saved progress does not match this word bank and was reset.";
    }
    const saved = read(SESSION_KEY);
    if (saved !== null) {
      try {
        if (!validSession(saved)) throw new Error("Invalid session");
        state = saved.round === null ? {settings: {...saved.settings}, round: null} : {
          settings: {...saved.settings}, round: saved.round, answers: saved.answers.slice(), position: saved.position, selected: saved.selected
        };
        // Recover the progress write if the browser closed between the two saves.
        if (state.round) state.answers.forEach((answer, i) => {
          if (answer === state.round.questions[i].correctIndex) correctIds.add(state.round.questions[i].entryId);
        });
      } catch {
        restoreNotice = "The saved round is outdated or invalid. Start a new round.";
      }
    }
  }
  function updateNotice() {
    const messages = [];
    if (storageFailed) messages.push("Browser storage could not be read or saved. You can keep studying in this tab; changes may not survive a reload.");
    if (restoreNotice) messages.push(restoreNotice);
    notice.textContent = messages.join(" ");
    notice.hidden = !messages.length;
  }
  function persist() {
    // Attempt each key separately so one failed write cannot prevent the others.
    for (const [key, value] of [[SESSION_KEY, {...state, schemaVersion: 1, datasetSignature: signature}],
      [PROGRESS_KEY, {schemaVersion: 1, datasetSignature: signature, correctIds: [...correctIds]}],
      [DIFFICULT_KEY, {schemaVersion: 1, datasetSignature: signature, difficultIds: [...difficultIds]}]]) {
      try { localStorage.setItem(key, JSON.stringify(value)); }
      catch { storageFailed = true; }
    }
    updateNotice();
  }
  function updateSummary() {
    summary.textContent = entries.length.toLocaleString() + " book entries · " + correctIds.size.toLocaleString() +
      " answered correctly across rounds · " + difficultIds.size.toLocaleString() + " marked 難";
  }
  function toggleDifficult(id) {
    const active = document.activeElement;
    if (difficultIds.has(id)) difficultIds.delete(id);
    else difficultIds.add(id);
    persist();
    updateSummary();
    updateDifficultWords();
    content.querySelectorAll(".vocab-2500-difficult-toggle").forEach(control => {
      const marked = difficultIds.has(control.dataset.entryId);
      control.setAttribute("aria-pressed", String(marked));
    });
    if (active && !active.isConnected) focus(difficultSummary);
  }
  function difficultToggle(id) {
    const marked = difficultIds.has(id);
    const control = button("難", () => toggleDifficult(id), true);
    control.classList.add("vocab-2500-difficult-toggle");
    control.dataset.entryId = id;
    control.setAttribute("aria-label", "Difficult word");
    control.setAttribute("aria-pressed", String(marked));
    control.title = "Keep this word in every new round until you unmark it";
    return control;
  }
  function updateDifficultWords() {
    if (!difficultList) return;
    difficultSummary.textContent = "難 words (" + difficultIds.size + ")";
    difficultList.replaceChildren();
    for (const id of difficultIds) {
      const entry = byId.get(id);
      const item = node("li", "difficult-item");
      const word = node("span", "difficult-word", entry.word + " · " + entry.reading);
      word.lang = "ja";
      const remove = button("Unmark 難", () => toggleDifficult(id), true);
      remove.setAttribute("aria-label", "Unmark 難: " + entry.word);
      remove.dataset.entryId = id;
      item.append(word, remove);
      difficultList.append(item);
    }
    if (!difficultIds.size) difficultList.append(node("li", "hint", "No difficult words marked yet."));
  }
  function difficultWordsView() {
    const details = node("details", "difficult-library");
    difficultSummary = node("summary", "difficult-summary");
    difficultList = node("ul", "difficult-list");
    details.append(difficultSummary, node("p", "hint", "These words stay in every new round, even after a correct answer. Unmark a word when you no longer want to carry it over."), difficultList);
    updateDifficultWords();
    return details;
  }
  function startRound(ids) {
    roundError = "";
    try {
      const round = engine.createRound(entries, {...state.settings,
        ...(ids ? {ids, size: "all"} : {carryIds: [...difficultIds]})});
      if (!round || !Array.isArray(round.questions) || !round.questions.length || !engine.validateRound(round, entries)) {
        throw new Error("The engine did not return a valid round.");
      }
      const next = {...state, round, answers: round.questions.map(() => null), position: 0, selected: null};
      if (!validSession({...next, schemaVersion: 1, datasetSignature: signature})) throw new Error("The engine returned an incompatible round.");
      state = next;
      restoreNotice = "";
      persist();
      render("question");
    } catch (error) {
      roundError = "A round could not be created. " + (error instanceof Error ? error.message : "Please check the word bank and quiz engine.");
      render("error");
    }
  }
  function setup() {
    const wrapper = node("div", "settings");
    const dialog = node("dialog", "setup-dialog");
    dialog.id = "vocab-2500-setup";
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-labelledby", "vocab-2500-setup-title");
    const title = node("h3", "setup-title", "New quiz");
    title.id = "vocab-2500-setup-title";
    const open = button("NEW", () => {
      direction.value = state.settings.direction;
      size.value = String(state.settings.size);
      dialog.showModal();
    });
    open.setAttribute("aria-haspopup", "dialog");
    open.setAttribute("aria-controls", dialog.id);
    const form = node("form", "setup");
    const directionLabel = node("label", "label", "Quiz direction");
    const direction = node("select", "select");
    direction.id = "vocab-2500-direction";
    direction.autofocus = true;
    directionLabel.htmlFor = direction.id;
    for (const [value, text] of Object.entries(directions)) {
      const option = node("option", "", text);
      option.value = value;
      direction.append(option);
    }
    direction.value = state.settings.direction;
    const sizeLabel = node("label", "label", "Questions per round");
    const size = node("select", "select");
    size.id = "vocab-2500-size";
    sizeLabel.htmlFor = size.id;
    for (const value of sizes) {
      const option = node("option", "", value === "all" ? "All entries" : String(value));
      option.value = String(value);
      size.append(option);
    }
    size.value = String(state.settings.size);
    const directionField = node("div", "field");
    const sizeField = node("div", "field");
    directionField.append(directionLabel, direction);
    sizeField.append(sizeLabel, size);
    const submit = node("button", "button", "Start quiz");
    submit.type = "submit";
    const actions = node("div", "setup-actions");
    actions.append(submit, button("Cancel", () => dialog.close(), true));
    form.append(directionField, sizeField, actions);
    form.addEventListener("submit", event => {
      event.preventDefault();
      const settings = {direction: direction.value, size: size.value === "all" ? "all" : Number(size.value)};
      if (!validSettings(settings)) return;
      // Commit settings only with a successfully created round. A failed attempt
      // must leave the current round and its persisted settings valid.
      const previous = state.settings;
      state.settings = settings;
      dialog.close();
      startRound();
      if (roundError) { state.settings = previous; render("error"); }
    });
    dialog.append(title, form,
      node("p", "hint", "Japanese → Kana uses English meanings for words written entirely in hiragana or katakana."),
      node("p", "hint", "Mark a word 難 to carry it into every new round until you unmark it. Difficult words are added on top of your round size, up to the full bank. All questions and choices are shuffled, with no duplicate entries."));
    wrapper.append(open, dialog);
    return wrapper;
  }
  function entryDetails(entry) {
    const details = node("div", "entry");
    const word = node("p", "word", entry.word);
    word.lang = "ja";
    const reading = node("p", "reading", entry.reading);
    reading.lang = "ja";
    const meaning = node("p", "meanings", entry.englishAnswer || entry.meanings.join("; "));
    meaning.lang = "en";
    const source = node("p", "source", "PDF page" + (entry.pdfPages.length > 1 ? "s " : " ") + entry.pdfPages.join(", ") +
      (entry.chapter ? " · " + entry.chapter : ""));
    details.append(word, reading, meaning, source);
    if (entry.englishAnswer || entry.meaningOrigin === "original-gloss") details.append(node("p", "hint", "English: study gloss based on the source."));
    return details;
  }
  function questionView() {
    const question = state.round.questions[state.position];
    const direction = question.direction ?? state.round.direction;
    const checked = state.answers[state.position] !== null;
    const section = node("div", "question");
    const meta = node("p", "eyebrow", "Question " + (state.position + 1) + " of " + state.round.questions.length + " · " +
      directions[direction] + (direction !== state.round.direction ? " · Kana-only word" : ""));
    const progress = node("progress", "round-progress");
    progress.max = state.round.questions.length;
    progress.value = state.position + Number(checked);
    progress.setAttribute("aria-label", "Questions checked");
    const form = node("form", "answer-form");
    const fieldset = node("fieldset", "choices");
    const legend = node("legend", "prompt", question.prompt);
    legend.id = "vocab-2500-prompt";
    legend.lang = direction === "en-ja" ? "en" : "ja";
    fieldset.append(legend);
    const context = direction === "ja-en" && byId.get(question.entryId).englishContext;
    if (context) {
      const example = node("p", "context", context);
      example.id = "vocab-2500-context";
      example.lang = "ja";
      fieldset.append(node("p", "hint", "Choose the meaning in this sentence."), example);
      fieldset.setAttribute("aria-describedby", example.id);
    }
    fieldset.disabled = checked;
    question.options.forEach((option, index) => {
      const label = node("label", "option");
      const input = node("input", "radio");
      input.type = "radio";
      input.name = "vocab-2500-answer";
      input.value = String(index);
      input.checked = state.selected === index;
      const text = node("span", "option-text", option.text);
      text.lang = direction === "ja-en" ? "en" : "ja";
      label.append(input, node("span", "option-number", String(index + 1)), text);
      if (checked && index === question.correctIndex) {
        label.classList.add("vocab-2500-option-correct");
        label.append(node("span", "option-mark", "Correct answer"));
      } else if (checked && index === state.selected) {
        label.classList.add("vocab-2500-option-incorrect");
        label.append(node("span", "option-mark", "Your answer"));
      }
      input.addEventListener("change", () => {
        if (state.answers[state.position] !== null) return;
        state.selected = index;
        check.disabled = false;
        persist();
      });
      fieldset.append(label);
    });
    const check = node("button", "button", "Check answer");
    check.type = "submit";
    check.disabled = state.selected === null;
    form.append(fieldset);
    if (!checked) form.append(check);
    form.addEventListener("submit", event => {
      event.preventDefault();
      if (state.selected === null || state.answers[state.position] !== null) return;
      state.answers[state.position] = state.selected;
      if (state.selected === question.correctIndex) correctIds.add(question.entryId);
      persist();
      render("feedback");
    });
    QuizKeyboard.attach(form, {scope: section});
    section.append(meta, progress, difficultToggle(question.entryId), form);
    if (checked) {
      const feedback = node("div", "feedback");
      const correct = state.selected === question.correctIndex;
      const title = node("h3", "feedback-title", correct ? "Correct!" : "Incorrect — review the correct answer");
      title.id = "vocab-2500-feedback-title";
      feedback.append(title, entryDetails(byId.get(question.entryId)));
      const next = button(state.position === state.round.questions.length - 1 ? "See results" : "Next question", () => {
        state.position++;
        state.selected = null;
        persist();
        render(state.position === state.round.questions.length ? "results" : "question");
      });
      next.dataset.quizNext = "";
      section.append(feedback, next);
    }
    return section;
  }
  function resultsView() {
    const grade = engine.gradeRound(state.round, state.answers);
    const result = node("div", "results");
    const title = node("h3", "result-title", "Round complete");
    title.id = "vocab-2500-results-title";
    result.append(title, node("p", "score", grade.correct + " / " + grade.total),
      node("p", "hint", "Correct answers · " + Math.round(100 * grade.correct / grade.total) + "%"));
    const actions = node("div", "actions");
    if (grade.missedIds.length) actions.append(button("Retry missed (" + grade.missedIds.length + ")", () => startRound(grade.missedIds)));
    if (actions.childElementCount) result.append(actions);
    if (grade.missedIds.length) {
      result.append(node("h4", "review-title", "Words to review"));
      const review = node("ul", "review");
      for (const id of grade.missedIds) {
        const item = node("li", "review-item");
        const questionIndex = state.round.questions.findIndex(question => question.entryId === id);
        const question = state.round.questions[questionIndex];
        item.append(entryDetails(byId.get(id)), node("p", "chosen", "Your answer: " + question.options[state.answers[questionIndex]].text), difficultToggle(id));
        review.append(item);
      }
      result.append(review);
    } else result.append(node("p", "perfect", "Every answer correct. Ready for another round?"));
    return result;
  }
  function render(target) {
    if (!ready) return;
    updateNotice();
    updateSummary();
    content.replaceChildren(setup());
    if (roundError) {
      const error = node("p", "error", roundError);
      error.id = "vocab-2500-error";
      content.append(error);
    }
    if (state.round) content.append(state.position === state.round.questions.length ? resultsView() : questionView());
    else content.append(node("p", "welcome", "Click NEW to choose a quiz direction and round size. Readings, meanings, and source pages appear after you check an answer."));
    content.append(difficultWordsView());
    const selectors = {question: "#vocab-2500-prompt", feedback: "#vocab-2500-feedback-title", results: "#vocab-2500-results-title", error: "#vocab-2500-error"};
    if (target && !page.hidden) {
      const element = content.querySelector(selectors[target]);
      if (element) focus(element);
    }
  }
  function init() {
    if (initialized) return;
    const main = document.querySelector("main");
    if (!main) return;
    initialized = true;
    page = document.getElementById("vocab-2500");
    if (!page) {
      page = node("section", "panel");
      page.id = "vocab-2500";
      const footer = [...main.children].find(child => child.tagName === "FOOTER");
      main.insertBefore(page, footer || null);
    }
    page.classList.add("vocab-2500-panel");
    page.hidden = true;
    page.setAttribute("aria-labelledby", "vocab-2500-title");
    const header = node("header", "header");
    const title = node("h2", "title", "2500 Word Quiz");
    title.id = "vocab-2500-title";
    summary = node("p", "summary");
    header.append(node("p", "eyebrow", "BOOK VOCABULARY PRACTICE"), title, summary);
    notice = node("p", "notice");
    notice.setAttribute("role", "status");
    notice.hidden = true;
    content = node("div", "content");
    page.replaceChildren(header, notice, content);
    const data = globalThis.N2_VOCAB_2500;
    engine = globalThis.Vocab2500Engine;
    if (!validDataset(data) || !engine || !["createRound", "gradeRound", "validateRound"].every(key => typeof engine[key] === "function")) {
      summary.textContent = "This quiz is not ready yet.";
      content.append(node("p", "error", "The verified book data and quiz engine must be loaded before initializing the quiz. Please return once they are available."));
      return;
    }
    entries = data.entries;
    byId = new Map(entries.map(entry => [entry.id, entry]));
    signature = datasetSignature(data);
    compatibleSignatures = Array.isArray(data.compatibleProgressSignatures) ?
      data.compatibleProgressSignatures.filter(value => typeof value === "string") : [];
    if (data.coverage && Number.isInteger(data.coverage.primary) && Number.isInteger(data.coverage.supplementary)) {
      header.append(node("p", "coverage", data.coverage.primary.toLocaleString() + " numbered entries + " +
        data.coverage.supplementary.toLocaleString() + " supplementary words and expressions."));
    }
    restore();
    ready = true;
    render();
  }
  function quizLinks() {
    return document.querySelectorAll('a[href="#vocab-2500"]');
  }
  function show() {
    init();
    if (!page) return;
    // Do not call Flashcards.hide(): it restores panels the router may hide.
    document.querySelectorAll(".intro, .study-navigation, .workspace, #language-practice, #flashcards, #gloss, #save-notice").forEach(element => { element.hidden = true; });
    document.querySelectorAll('.page-nav a[aria-current], .study-navigation a[aria-current]').forEach(element => element.removeAttribute("aria-current"));
    quizLinks().forEach(link => link.setAttribute("aria-current", "page"));
    page.hidden = false;
    render();
    focus(page.querySelector("#vocab-2500-title"));
  }
  function hide() {
    const dialog = page && page.querySelector(".vocab-2500-setup-dialog[open]");
    if (dialog) dialog.close();
    if (page) page.hidden = true;
    quizLinks().forEach(link => link.removeAttribute("aria-current"));
    // Destination visibility is the caller/router's responsibility.
  }
  return {init, show, hide};
})();
