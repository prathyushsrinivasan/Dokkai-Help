"use strict";

globalThis.KanjiQuiz = (() => {
  const KEY = "n2-reading-room.soumatome-kanji.v1";
  const engine = KanjiEngine;
  const bank = N2_KANJI.entries;
  const byId = new Map(bank.map(entry => [entry.id, entry]));
  const defaults = {week: "all", day: "all", direction: "reading", format: "choice", size: "10"};
  let settings = {...defaults}, round = null, correct = new Set(), missed = new Set();
  let panel, content, notice, storageFailed = false, restoreMessage = "";
  let settingsExpanded = false;
  function node(tag, name, text) {
    const element = document.createElement(tag);
    if (name) element.className = "kanji-" + name;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function button(text, handler, secondary = false) {
    const element = node("button", secondary ? "secondary" : "button", text);
    element.type = "button";
    element.addEventListener("click", handler);
    return element;
  }
  function validSettings(value) {
    return value && ["all", ...Array.from({length:8}, (_, i) => String(i + 1))].includes(value.week) &&
      ["all", "1", "2", "3", "4", "5", "6", "7"].includes(value.day) &&
      ["reading", "writing"].includes(value.direction) && ["choice", "input"].includes(value.format) &&
      ["10", "25", "50", "all"].includes(value.size);
  }
  const progressKey = (id, direction) => direction + ":" + id;
  const validKey = key => typeof key === "string" && /^(reading|writing):sk-[a-f0-9]{12}$/.test(key) && byId.has(key.split(":")[1]);
  function restore() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (!saved) return;
      if (saved.version !== 1 || saved.bankVersion !== N2_KANJI.version || !validSettings(saved.settings)) throw new Error("Outdated session");
      settings = {...saved.settings};
      if (Array.isArray(saved.correct)) correct = new Set(saved.correct.filter(validKey));
      if (Array.isArray(saved.missed)) missed = new Set(saved.missed.filter(validKey));
      if (!saved.round) return;
      const value = saved.round;
      if (!validSettings(value.settings) || !Array.isArray(value.questions) || !value.questions.length || value.questions.length > bank.length ||
        !Number.isInteger(value.position) || value.position < 0 || value.position > value.questions.length ||
        new Set(value.questions.map(q => q.id)).size !== value.questions.length ||
        !Array.isArray(value.answers) || value.answers.length !== value.questions.length ||
        !value.questions.every(q => byId.has(q.id) && (value.settings.format === "input" ||
          (Array.isArray(q.options) && q.options.length === 4 && new Set(q.options).size === 4 &&
            q.options.every(o => typeof o === "string" && o.length < 100) &&
            q.options.filter(o => engine.grade(byId.get(q.id), value.settings.direction, o)).length === 1))) ||
        !value.answers.every((a, i) => i > value.position ? a === null :
          (a === null ? i === value.position : a && typeof a.value === "string" && a.value.length <= 200 && typeof a.skipped === "boolean")) ||
        typeof value.draft !== "string" || value.draft.length > 200) throw new Error("Invalid round");
      // Derive grades from content; never trust a serialized correctness flag.
      value.answers.forEach((answer, i) => {
        if (answer) answer.correct = !answer.skipped && engine.grade(byId.get(value.questions[i].id), value.settings.direction, answer.value);
      });
      round = value;
    } catch {
      restoreMessage = "Your saved round could not be restored. You can start a new round.";
    }
  }
  function updateNotice() {
    notice.textContent = [restoreMessage, storageFailed ? "Browser storage is unavailable. You can keep practicing in this tab; progress may not survive a reload." : ""].filter(Boolean).join(" ");
    notice.hidden = !notice.textContent;
  }
  function persist() {
    try {
      localStorage.setItem(KEY, JSON.stringify({version:1, bankVersion:N2_KANJI.version, settings, round, correct:[...correct], missed:[...missed]}));
    } catch { storageFailed = true; }
    updateNotice();
  }
  function field(label, name, options) {
    const wrapper = node("label", "field");
    const select = node("select");
    select.name = name;
    select.id = "kanji-" + name;
    for (const [value, text] of options) {
      const option = node("option", "", text);
      option.value = value;
      select.append(option);
    }
    select.value = settings[name];
    select.addEventListener("change", () => {
      settings[name] = select.value;
      settingsExpanded = true;
      persist();
      render();
      content.querySelector("#kanji-" + name).focus();
    });
    wrapper.append(node("span", "label", label), select);
    return wrapper;
  }
  function pool(onlyMissed = false) {
    return engine.filter(bank, settings).filter(entry => !onlyMissed || missed.has(progressKey(entry.id, settings.direction)));
  }
  function start(onlyMissed = false, ids = null) {
    const entries = ids ? ids.map(id => byId.get(id)).filter(Boolean) : pool(onlyMissed);
    if (!entries.length) return;
    const count = ids || settings.size === "all" ? entries.length : Math.min(Number(settings.size), entries.length);
    round = {settings:{...settings}, questions:engine.shuffle(entries).slice(0, count).map(entry => ({id:entry.id,
      options:settings.format === "choice" ? engine.choices(entry, bank, settings.direction) : []})),
      answers:Array(count).fill(null), position:0, draft:""};
    restoreMessage = "";
    settingsExpanded = false;
    persist();
    render("prompt");
  }
  function setup() {
    const wrapper = node("details", "settings");
    wrapper.open = !round || settingsExpanded;
    wrapper.addEventListener("toggle", () => { if (wrapper.isConnected) settingsExpanded = wrapper.open; });
    wrapper.append(node("summary", "", round ? "Quiz settings · apply to a new round" : "Choose your practice"));
    const controls = node("div", "controls");
    controls.append(
      field("Workbook week", "week", [["all", "All eight weeks"], ...N2_KANJI.weeks.map((title, i) => [String(i + 1), "Week " + (i + 1) + " · " + title])]),
      field("Workbook day", "day", [["all", "All days"], ...Array.from({length:6}, (_, i) => [String(i + 1), "Day " + (i + 1)]), ["7", "Day 7 · Review & extras"]]),
      field("Practice", "direction", [["reading", "Read kanji · 漢字 → かな"], ["writing", "Write kanji · かな → 漢字"]]),
      field("Answer with", "format", [["choice", "Multiple choice"], ["input", "Type an answer"]]),
      field("Round length", "size", [["10", "10 questions"], ["25", "25 questions"], ["50", "50 questions"], ["all", "All matching words"]]));
    const actions = node("div", "actions");
    const startButton = button(round ? "Start a new round" : "Start quiz", () => start());
    startButton.disabled = !pool().length;
    const retry = button("Practice missed words (" + pool(true).length + ")", () => start(true), true);
    retry.disabled = !pool(true).length;
    actions.append(startButton, retry);
    wrapper.append(controls, node("p", "hint", pool().length + " matching words. Questions and choices are shuffled. Starting a new round replaces the current one."), actions);
    return wrapper;
  }
  function sourceLinks(entry) {
    const details = node("details", "sources");
    details.append(node("summary", "", "See workbook source"));
    const links = node("div", "source-links");
    for (const page of entry.pages) {
      const link = node("a", "", "Book p. " + page + " · PDF p. " + (page + 1));
      link.href = "scans/kanji/p" + String(page + 1).padStart(3, "0") + ".jpg";
      link.target = "_blank";
      link.rel = "noopener";
      links.append(link);
    }
    for (const page of entry.indexPages) {
      const link = node("a", "", "Vocabulary index · PDF p. " + page);
      link.href = "scans/kanji/p" + String(page).padStart(3, "0") + ".jpg";
      link.target = "_blank";
      link.rel = "noopener";
      links.append(link);
    }
    details.append(links);
    return details;
  }
  function check(skip = false) {
    if (!round || round.position >= round.questions.length || round.answers[round.position]) return;
    const form = content.querySelector(".kanji-answer-form");
    const response = round.settings.format === "input" ? form.elements.answer.value : form.querySelector("input:checked")?.value || "";
    if (!skip && !engine.normalize(response)) {
      const validation = content.querySelector(".kanji-validation");
      validation.textContent = round.settings.format === "input" ? "Type your answer before checking." : "Choose an answer before checking.";
      form.querySelector("input")?.focus();
      return;
    }
    const entry = byId.get(round.questions[round.position].id);
    const isCorrect = !skip && engine.grade(entry, round.settings.direction, response);
    round.answers[round.position] = {value:response, correct:isCorrect, skipped:skip};
    const key = progressKey(entry.id, round.settings.direction);
    if (isCorrect) { correct.add(key); missed.delete(key); }
    else missed.add(key);
    persist();
    render("feedback");
  }
  function questionView() {
    const question = round.questions[round.position], entry = byId.get(question.id), answer = round.answers[round.position];
    const view = node("article", "question");
    const top = node("div", "round-meta");
    const score = round.answers.filter(a => a?.correct).length;
    top.append(node("span", "", "Question " + (round.position + 1) + " of " + round.questions.length),
      node("span", "", score + " correct · " + (round.settings.format === "input" ? "Typed answer" : "Multiple choice")));
    const progress = node("progress", "progress");
    progress.max = round.questions.length;
    progress.value = round.answers.filter(Boolean).length;
    progress.setAttribute("aria-label", "Questions checked in this round");
    const prompt = node("h3", "prompt", round.settings.direction === "reading" ? entry.word : entry.readings[0]);
    prompt.id = "kanji-prompt";
    prompt.lang = "ja";
    prompt.tabIndex = -1;
    const instruction = node("p", "instruction", round.settings.direction === "reading" ? "How do you read this word?" : "Write this word in kanji, including any okurigana.");
    view.append(top, progress, instruction, prompt);
    if (round.settings.direction === "writing") view.append(node("p", "meaning", entry.meanings.join("; ")));
    const form = node("form", "answer-form");
    form.setAttribute("aria-labelledby", "kanji-prompt");
    form.addEventListener("submit", event => { event.preventDefault(); check(); });
    if (round.settings.format === "input") {
      const label = node("label", "input-label", round.settings.direction === "reading" ? "Your reading" : "Your kanji answer");
      label.htmlFor = "kanji-answer";
      const input = node("input", "input");
      input.id = "kanji-answer";
      input.name = "answer";
      input.type = "text";
      input.lang = "ja";
      input.autocomplete = "off";
      input.spellcheck = false;
      input.maxLength = 200;
      input.value = answer ? answer.value : round.draft;
      input.disabled = Boolean(answer);
      input.setAttribute("aria-describedby", "kanji-input-help kanji-validation");
      // Enter confirms IME candidates first; a later Enter submits the answer.
      let composing = false;
      input.addEventListener("compositionstart", () => { composing = true; });
      input.addEventListener("compositionend", () => { composing = false; });
      input.addEventListener("keydown", event => { if (event.key === "Enter" && (composing || event.isComposing || event.keyCode === 229)) event.preventDefault(); });
      input.addEventListener("input", () => { round.draft = input.value; persist(); });
      const help = node("p", "hint", round.settings.direction === "reading" ? "Use your Japanese keyboard. Hiragana and katakana are accepted; spaces are ignored." : "Use your Japanese keyboard to convert the reading to kanji. Include the kana ending shown in the word.");
      help.id = "kanji-input-help";
      form.append(label, input, help);
    } else {
      const choices = node("fieldset", "choices");
      choices.append(node("legend", "sr-only", "Choose an answer"));
      question.options.forEach((option, i) => {
        const label = node("label", "option");
        const radio = node("input");
        radio.type = "radio";
        radio.name = "answer";
        radio.value = option;
        radio.checked = option === (answer?.value || round.draft);
        radio.disabled = Boolean(answer);
        radio.addEventListener("change", () => { round.draft = option; persist(); });
        const text = node("span", "", option);
        text.lang = "ja";
        if (answer && engine.grade(entry, round.settings.direction, option)) label.dataset.result = "correct";
        else if (answer && answer.value === option) label.dataset.result = "incorrect";
        label.append(radio, node("span", "option-number", String(i + 1)), text);
        choices.append(label);
      });
      form.append(choices);
    }
    const validation = node("p", "validation");
    validation.id = "kanji-validation";
    validation.setAttribute("role", "status");
    form.append(validation);
    if (!answer) {
      const actions = node("div", "actions");
      const submit = node("button", "button", "Check answer");
      submit.type = "submit";
      actions.append(submit, button("Skip & reveal", () => check(true), true));
      form.append(actions);
    }
    if (round.settings.format === "choice") QuizKeyboard.attach(form, {scope: view});
    view.append(form);
    if (answer) {
      const feedback = node("div", "feedback");
      feedback.dataset.result = answer.correct ? "correct" : "incorrect";
      const title = node("h4", "", answer.correct ? "Correct" : answer.skipped ? "Answer revealed" : "Keep practicing");
      title.id = "kanji-feedback";
      title.tabIndex = -1;
      feedback.append(title, node("p", "solution", entry.word + " · " + entry.readings.join(" / ")),
        node("p", "", entry.meanings.join("; ")));
      if (!answer.correct && !answer.skipped) feedback.append(node("p", "", "Your answer: " + answer.value));
      const next = button(round.position === round.questions.length - 1 ? "See results" : "Next question", () => {
        round.position++;
        round.draft = "";
        persist();
        render(round.position === round.questions.length ? "results" : "prompt");
      });
      next.dataset.quizNext = "";
      feedback.append(sourceLinks(entry), next);
      view.append(feedback);
    }
    return view;
  }
  function resultsView() {
    const view = node("section", "results");
    const score = round.answers.filter(a => a?.correct).length;
    const title = node("h3", "", "Round complete · " + score + " / " + round.questions.length + " correct");
    title.id = "kanji-results";
    title.tabIndex = -1;
    const errors = round.questions.filter((q, i) => !round.answers[i]?.correct);
    view.append(title, node("p", "hint", errors.length ? "Review the words below, then try them again." : "Every word answered correctly. Try another day or switch to typed answers."));
    const actions = node("div", "actions");
    if (errors.length) actions.append(button("Retry these " + errors.length + " words", () => {
      settings = {...round.settings};
      start(false, errors.map(q => q.id));
    }));
    actions.append(button("New round", () => start(), true));
    view.append(actions);
    const list = node("ul", "review-list");
    round.questions.forEach((q, i) => {
      const entry = byId.get(q.id), answer = round.answers[i];
      const item = node("li");
      item.append(node("span", "review-status", answer.correct ? "Correct" : answer.skipped ? "Skipped" : "Missed"),
        node("strong", "", entry.word + " · " + entry.readings.join(" / ")),
        node("span", "", entry.meanings.join("; ")));
      if (!answer.correct && !answer.skipped) item.append(node("span", "hint", "Your answer: " + answer.value));
      list.append(item);
    });
    view.append(list);
    return view;
  }
  function render(target) {
    panel.classList.toggle("has-round", Boolean(round));
    const stats = node("p", "stats", "Words answered correctly · Readings " + [...correct].filter(k => k.startsWith("reading:")).length + " / " + bank.length +
      " · Kanji " + [...correct].filter(k => k.startsWith("writing:")).length + " / " + bank.length + " · Saved in this browser");
    content.replaceChildren(stats, setup());
    if (round) content.append(round.position === round.questions.length ? resultsView() : questionView());
    else content.append(node("p", "welcome", "Choose a week or mix the whole workbook. Start with multiple choice, then test your recall with typed answers. Answers stay hidden until you check."));
    if (target && !panel.hidden) {
      const element = content.querySelector("#kanji-" + target);
      if (element) {
        element.focus({preventScroll:true});
        element.scrollIntoView({block:"nearest", behavior:"instant"});
      }
    }
    updateNotice();
  }
  function init() {
    if (panel) return;
    panel = document.querySelector("#kanji-quiz");
    const header = node("header", "header");
    const heading = node("h2", "title", "Kanji Quiz");
    heading.id = "kanji-title";
    heading.tabIndex = -1;
    header.append(node("p", "eyebrow", "日本語総まとめ N2 · 漢字"), heading,
      node("p", "", bank.length.toLocaleString() + " selected workbook words · Eight weeks · Choice or typed answers"));
    const mock = node("a", "mock-link", "Practice mock-test kanji");
    mock.href = "#test-1-kanji";
    header.append(mock);
    const description = node("p", "description", "Read and write vocabulary from your Sou Matome workbook. Practice selected words from all eight weeks; readings and meanings come from JMdict.");
    notice = node("p", "notice");
    notice.setAttribute("role", "status");
    content = node("div", "content");
    panel.replaceChildren(header, description, notice, content);
    restore();
    render();
  }
  function show() {
    init();
    document.querySelectorAll(".intro, .workspace, #language-practice, #flashcards, #vocab-2500, #gloss, #save-notice").forEach(element => { element.hidden = true; });
    document.querySelector(".study-navigation").hidden = false;
    document.querySelectorAll(".page-nav [aria-current], .study-navigation [aria-current]").forEach(link => link.removeAttribute("aria-current"));
    document.querySelectorAll('a[href="#kanji-quiz"]').forEach(link => link.setAttribute("aria-current", "page"));
    panel.hidden = false;
    render();
    panel.querySelector("h2").focus({preventScroll:true});
  }
  function hide() {
    if (panel) panel.hidden = true;
    document.querySelectorAll('a[href="#kanji-quiz"]').forEach(link => link.removeAttribute("aria-current"));
  }
  return {init, show, hide};
})();
