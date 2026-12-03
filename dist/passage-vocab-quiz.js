"use strict";

const PassageVocabQuiz = (() => {
  const storageKey = "n2-reading-room.passage-vocab.v1";
  const starred = new Set();
  const removed = new Set();
  const controllers = new Set();
  let bank, library, libraryQuiz;
  let storageFailed = false;
  let restored = false;
  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }
  function button(text, handler, className = "tool") {
    const item = node("button", className, text);
    item.type = "button";
    item.addEventListener("click", handler);
    return item;
  }
  function restore() {
    if (restored) return;
    restored = true;
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || "null");
      if (!saved) return;
      if (saved.schemaVersion !== 1 || !Array.isArray(saved.starred) || !Array.isArray(saved.removed) ||
          ![...saved.starred, ...saved.removed].every(key => typeof key === "string")) throw new Error("Invalid saved vocabulary");
      saved.removed.forEach(key => removed.add(key));
      saved.starred.filter(key => !removed.has(key)).forEach(key => starred.add(key));
    } catch {
      storageFailed = true;
    }
  }
  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({schemaVersion: 1, starred: [...starred], removed: [...removed]}));
      storageFailed = false;
    } catch {
      storageFailed = true;
    }
  }
  function savedEntries() {
    return [...starred].flatMap(key => bank.byKey.has(key) && !removed.has(key) ? [bank.byKey.get(key)] : []);
  }
  function updateNotice(panel) {
    const notice = panel.querySelector(".passage-vocab-notice");
    notice.hidden = !storageFailed;
    notice.textContent = storageFailed ? "Browser storage could not be read or saved. Changes work in this tab but may not survive a reload." : "";
  }
  function refresh() {
    for (const controller of controllers) {
      if (!controller.panel.isConnected) controllers.delete(controller);
      else controller.refresh();
    }
  }
  function updateStars(panel) {
    panel.querySelectorAll(".passage-vocab-star").forEach(star => {
      const selected = starred.has(star.dataset.wordKey);
      const word = bank.byKey.get(star.dataset.wordKey).word;
      star.setAttribute("aria-pressed", String(selected));
      star.setAttribute("aria-label", (selected ? "Unstar " : "Star ") + word);
      star.title = selected ? "Remove from All passage vocab quiz" : "Add to All passage vocab quiz";
    });
  }
  function wordActions(entry) {
    const actions = node("div", "passage-vocab-word-actions");
    const star = button("", () => {
      if (starred.has(entry.key)) starred.delete(entry.key);
      else starred.add(entry.key);
      persist();
      refresh();
    }, "tool passage-vocab-star");
    star.dataset.wordKey = entry.key;
    star.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9Z"/></svg>';
    const trash = button("", () => {
      removed.add(entry.key);
      starred.delete(entry.key);
      persist();
      refresh();
    }, "tool passage-vocab-trash");
    trash.setAttribute("aria-label", "Permanently remove " + entry.word + " from passage vocab quizzes");
    trash.title = "Permanently remove from all passage vocab quizzes";
    trash.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/></svg>';
    actions.append(star, trash);
    updateStars(actions);
    return actions;
  }
  function createQuiz({panel, passage, getEntries, onClose, onCount, isLibrary = false}) {
    let mode = "reading";
    let round = [];
    let index = 0;
    let started = false;
    let poolKeys = new Set();
    const focusPrompt = () => panel.querySelector("legend, .passage-vocab-summary, .passage-vocab-empty").focus({preventScroll: true});
    function start(words = getEntries()) {
      round = PassageVocabEngine.createRound(passage || {blocks: []}, bank, mode, Math.random, words)
        .map(question => ({...question, selected: null, correct: null}));
      index = 0;
      poolKeys = new Set(getEntries().map(entry => entry.key));
      started = true;
      render();
    }
    function savedList() {
      const list = panel.querySelector(".passage-vocab-saved-list");
      list.replaceChildren();
      const entries = savedEntries();
      panel.querySelector(".passage-vocab-saved-title").textContent = "Saved words · " + entries.length;
      for (const entry of entries) {
        const item = node("li", "passage-vocab-saved-word");
        const text = node("div");
        const word = node("strong", "", entry.word + " 【" + entry.kana + "】");
        word.lang = "ja";
        text.append(word, node("p", "", entry.english));
        item.append(text, wordActions(entry));
        list.append(item);
      }
    }
    function render() {
      const savedOpen = panel.querySelector(".passage-vocab-saved")?.open || false;
      const header = node("div", "passage-vocab-header");
      const heading = node(isLibrary ? "h2" : "h3", "", isLibrary ? "All passage vocab quiz" : "Passage vocabulary quiz");
      heading.id = isLibrary ? "all-passage-vocab-title" : "passage-vocab-title";
      heading.tabIndex = -1;
      header.append(heading);
      if (onClose) header.append(button("Close quiz", onClose));
      const settings = node("label", "passage-vocab-mode", "Quiz mode ");
      const select = node("select");
      for (const [value, text] of [["reading", "Kanji → kana · Kana → English"], ["english", "Japanese → English"]]) {
        const option = node("option", "", text);
        option.value = value;
        select.append(option);
      }
      select.value = mode;
      select.addEventListener("change", () => {
        mode = select.value;
        start();
        panel.querySelector("select").focus({preventScroll: true});
      });
      settings.append(select);
      const guide = node("p", "passage-vocab-guide", isLibrary
        ? "Practice the words you star in any passage quiz. Unstar a word to keep it only in its passage quizzes."
        : "Every remaining highlighted word in this passage, once. Changing mode starts a new quiz.");
      const help = node("p", "passage-vocab-guide", "★ saves a word to All passage vocab quiz. The trash icon permanently removes it from all passage vocab quizzes and your starred words. Changes are saved in this browser.");
      const notice = node("p", "passage-vocab-notice");
      notice.setAttribute("role", "status");
      const score = round.filter(question => question.correct === true).length;
      panel.replaceChildren(header, settings, guide, help, notice);
      updateNotice(panel);
      if (isLibrary) {
        const details = node("details", "passage-vocab-saved");
        details.open = savedOpen;
        details.append(node("summary", "passage-vocab-saved-title"), node("ul", "passage-vocab-saved-list"));
        panel.append(details);
        savedList();
      } else {
        const link = node("a", "passage-vocab-library-link", "All passage vocab quiz →");
        link.href = "#all-passage-vocab-quiz";
        panel.append(link);
      }
      if (!round.length) {
        const empty = node("p", "passage-vocab-empty", isLibrary
          ? "No starred words yet. Open a passage’s vocabulary quiz and select the star beside a word to add it here."
          : "No words left in this passage quiz. Removed words stay excluded when you reopen or reload.");
        empty.tabIndex = -1;
        panel.append(empty);
        return;
      }
      if (index === round.length) {
        const summary = node("p", "passage-vocab-summary", score + " / " + round.length + " correct");
        summary.tabIndex = -1;
        panel.append(summary, node("p", "", score === round.length ? "All words correct. Well done!" : "Review the missed words or try all words again."));
        const actions = node("div", "passage-vocab-actions");
        if (score < round.length) actions.append(button("Retry missed words", () => {
          start(round.filter(question => question.correct === false).map(question => question.entry));
          focusPrompt();
        }, "check-answer"));
        actions.append(button("Quiz all " + getEntries().length + " words again", () => { start(); focusPrompt(); }, "tool passage-vocab-restart"));
        panel.append(actions);
        return;
      }
      panel.append(node("p", "passage-vocab-progress", "Word " + (index + 1) + " of " + round.length + " · " + score + " correct"));
      const question = round[index];
      const form = node("form", "passage-vocab-question");
      const fieldset = node("fieldset");
      const legend = node("legend", "passage-vocab-prompt", question.entry.word);
      legend.lang = "ja";
      legend.tabIndex = -1;
      const instruction = node("p", "passage-vocab-instruction", question.type === "reading" ? "Choose the kana reading." : "Choose the English meaning.");
      const choices = node("ol", "answer-options");
      question.options.forEach((option, optionIndex) => {
        const item = node("li");
        const label = node("label", "answer-option");
        label.lang = question.type === "reading" ? "ja" : "en";
        const input = node("input");
        input.type = "radio";
        input.name = "passage-vocab-answer";
        input.value = optionIndex;
        input.checked = question.selected === optionIndex;
        input.addEventListener("change", () => { question.selected = optionIndex; });
        label.append(input, node("span", "option-number", optionIndex + 1), node("span", "", option));
        item.append(label);
        choices.append(item);
      });
      fieldset.append(legend, instruction, choices);
      const feedback = node("p", "answer-feedback");
      feedback.setAttribute("role", "status");
      const explanation = node("p", "passage-vocab-explanation");
      explanation.hidden = true;
      const check = node("button", "check-answer", "Check answer");
      check.type = "submit";
      const next = button(index + 1 === round.length ? "See results" : "Next word", () => {
        index++;
        render();
        focusPrompt();
      }, "check-answer");
      next.hidden = true;
      next.dataset.quizNext = "";
      function reveal() {
        feedback.textContent = question.correct ? "Correct!" : "The correct answer is option " + (question.correctIndex + 1) + ".";
        feedback.dataset.result = question.correct ? "correct" : "incorrect";
        explanation.textContent = question.entry.word + " 【" + question.entry.kana + "】 — " + question.entry.english;
        explanation.hidden = false;
        choices.querySelectorAll("label").forEach((label, i) => {
          label.classList.toggle("is-correct", i === question.correctIndex);
          label.classList.toggle("is-incorrect", i === question.selected && !question.correct);
          label.querySelector("input").disabled = true;
        });
        check.hidden = true;
        next.hidden = false;
      }
      form.addEventListener("submit", event => {
        event.preventDefault();
        if (question.correct !== null) return;
        const selected = form.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Choose an option first.";
          choices.querySelector("input").focus();
          return;
        }
        question.selected = Number(selected.value);
        question.correct = question.selected === question.correctIndex;
        reveal();
        panel.querySelector(".passage-vocab-progress").textContent = "Word " + (index + 1) + " of " + round.length + " · " + round.filter(question => question.correct === true).length + " correct";
        next.focus({preventScroll: true});
      });
      if (question.correct !== null) reveal();
      form.append(wordActions(question.entry), fieldset, check, feedback, explanation, next);
      QuizKeyboard.attach(form, {scope: panel, priority: 1});
      instruction.after(form.querySelector(".quiz-keyboard-help"));
      panel.append(form);
    }
    const controller = {panel, open() {
      if (!started || (!round.length && getEntries().length)) start();
    }, refresh() {
      const entries = getEntries();
      onCount?.(entries.length);
      const keys = new Set(entries.map(entry => entry.key));
      const remaining = round.filter(question => keys.has(question.entry.key));
      const additions = isLibrary && started ? entries.filter(entry => !poolKeys.has(entry.key)) : [];
      const needsRender = remaining.length !== round.length || additions.length || (!round.length && entries.length && started);
      const hadFocus = panel.contains(document.activeElement);
      if (needsRender) {
        index -= round.slice(0, index).filter(question => !keys.has(question.entry.key)).length;
        round = remaining;
        if (!round.length && entries.length) start();
        else {
          round.push(...PassageVocabEngine.createRound(passage || {blocks: []}, bank, mode, Math.random, additions)
            .map(question => ({...question, selected: null, correct: null})));
          poolKeys = keys;
          render();
        }
        if (hadFocus) focusPrompt();
      } else if (started) {
        // Saving a word must preserve an answer selection and checked feedback.
        updateStars(panel);
        updateNotice(panel);
        const restart = panel.querySelector(".passage-vocab-restart");
        if (restart) restart.textContent = "Quiz all " + entries.length + " words again";
        if (isLibrary) {
          const focusedWord = document.activeElement.closest(".passage-vocab-saved-word");
          const position = focusedWord ? [...panel.querySelectorAll(".passage-vocab-saved-word")].indexOf(focusedWord) : -1;
          savedList();
          if (position >= 0) (panel.querySelectorAll(".passage-vocab-saved .passage-vocab-star")[position] || panel.querySelector(".passage-vocab-saved-title")).focus({preventScroll: true});
        }
      }
      poolKeys = keys;
    }};
    controllers.add(controller);
    return controller;
  }
  function init(passages) {
    if (library) return;
    restore();
    bank = PassageVocabEngine.createBank(passages);
    library = document.querySelector("#all-passage-vocab-quiz");
    libraryQuiz = createQuiz({panel: library, getEntries: savedEntries, isLibrary: true});
  }
  function show() {
    refresh();
    libraryQuiz.open();
    document.querySelectorAll(".intro, .study-navigation, .workspace, #language-practice, #flashcards, #kanji-quiz, #vocab-2500, #gloss, #save-notice").forEach(element => { element.hidden = true; });
    document.querySelectorAll(".page-nav [aria-current], .study-navigation [aria-current]").forEach(link => link.removeAttribute("aria-current"));
    document.querySelector("#all-passage-vocab-link").setAttribute("aria-current", "page");
    library.hidden = false;
    library.querySelector("h2").focus({preventScroll: true});
    window.scrollTo(0, 0);
  }
  function hide() {
    if (library) library.hidden = true;
    document.querySelector("#all-passage-vocab-link").removeAttribute("aria-current");
  }
  function attach({passage, body, tools, passages, onOpen}) {
    init(passages);
    const entries = PassageVocabEngine.extract(passage);
    if (!entries.length) return;
    const panel = node("section", "passage-vocab");
    panel.id = "passage-vocab-quiz";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "passage-vocab-title");
    body.before(panel);
    const getEntries = () => entries.filter(entry => !removed.has(entry.key));
    const launchText = count => "Vocabulary quiz · " + count + " words";
    const launcher = button(launchText(getEntries().length), () => {
      if (!panel.hidden) { close(); return; }
      onOpen();
      quiz.refresh();
      quiz.open();
      panel.hidden = false;
      launcher.setAttribute("aria-expanded", "true");
      panel.querySelector("h3").focus({preventScroll: true});
      panel.scrollIntoView({block: "start", behavior: "instant"});
    });
    launcher.classList.add("passage-vocab-launch");
    launcher.setAttribute("aria-expanded", "false");
    launcher.setAttribute("aria-controls", panel.id);
    tools.append(launcher);
    function close() {
      panel.hidden = true;
      launcher.setAttribute("aria-expanded", "false");
      launcher.focus({preventScroll: true});
    }
    const quiz = createQuiz({panel, passage, getEntries, onClose: close,
      onCount: count => { launcher.textContent = launchText(count); }});
    panel.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
    });
  }
  return {init, attach, show, hide};
})();
