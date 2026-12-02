"use strict";

const PassageVocabQuiz = (() => {
  let bank;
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
  function attach({passage, body, tools, passages, onOpen}) {
    const entries = PassageVocabEngine.extract(passage);
    if (!entries.length) return;
    const panel = node("section", "passage-vocab");
    panel.id = "passage-vocab-quiz";
    panel.hidden = true;
    panel.setAttribute("aria-labelledby", "passage-vocab-title");
    body.before(panel);
    let mode = "reading";
    let round = [];
    let index = 0;
    let results = [];
    const launcher = button("Vocabulary quiz · " + entries.length + " words", () => {
      if (!panel.hidden) { close(); return; }
      onOpen();
      panel.hidden = false;
      launcher.setAttribute("aria-expanded", "true");
      if (!round.length) start(entries);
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
    function start(words) {
      bank ||= PassageVocabEngine.createBank(passages);
      round = PassageVocabEngine.createRound(passage, bank, mode, Math.random, words);
      index = 0;
      results = [];
      render();
    }
    function render() {
      const header = node("div", "passage-vocab-header");
      const heading = node("h3", "", "Passage vocabulary quiz");
      heading.id = "passage-vocab-title";
      heading.tabIndex = -1;
      header.append(heading, button("Close quiz", close));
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
        start(entries);
        panel.querySelector("select").focus({preventScroll: true});
      });
      settings.append(select);
      const guide = node("p", "passage-vocab-guide", "Every highlighted word in this passage, once. Changing mode starts a new quiz.");
      const score = results.filter(Boolean).length;
      panel.replaceChildren(header, settings, guide);
      if (index === round.length) {
        const summary = node("p", "passage-vocab-summary", score + " / " + round.length + " correct");
        summary.tabIndex = -1;
        panel.append(summary, node("p", "", score === round.length ? "All words correct. Well done!" : "Review the missed words or try the whole passage again."));
        const actions = node("div", "passage-vocab-actions");
        if (score < round.length) actions.append(button("Retry missed words", () => {
          start(round.filter((_, i) => !results[i]).map(question => question.entry));
          panel.querySelector("legend").focus({preventScroll: true});
        }, "check-answer"));
        actions.append(button("Quiz all " + entries.length + " words again", () => {
          start(entries);
          panel.querySelector("legend").focus({preventScroll: true});
        }));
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
        panel.querySelector(index === round.length ? ".passage-vocab-summary" : "legend").focus({preventScroll: true});
      }, "check-answer");
      next.hidden = true;
      next.dataset.quizNext = "";
      form.addEventListener("submit", event => {
        event.preventDefault();
        if (results.length > index) return;
        const selected = form.querySelector("input:checked");
        if (!selected) {
          feedback.textContent = "Choose an option first.";
          choices.querySelector("input").focus();
          return;
        }
        const correct = Number(selected.value) === question.correctIndex;
        results.push(correct);
        feedback.textContent = correct ? "Correct!" : "The correct answer is option " + (question.correctIndex + 1) + ".";
        feedback.dataset.result = correct ? "correct" : "incorrect";
        explanation.textContent = question.entry.word + " 【" + question.entry.kana + "】 — " + question.entry.english;
        explanation.hidden = false;
        choices.querySelectorAll("label").forEach((label, i) => {
          label.classList.toggle("is-correct", i === question.correctIndex);
          label.classList.toggle("is-incorrect", label.contains(selected) && !correct);
          label.querySelector("input").disabled = true;
        });
        panel.querySelector(".passage-vocab-progress").textContent = "Word " + (index + 1) + " of " + round.length + " · " + results.filter(Boolean).length + " correct";
        check.hidden = true;
        next.hidden = false;
        next.focus({preventScroll: true});
      });
      form.append(fieldset, check, feedback, explanation, next);
      QuizKeyboard.attach(form, {scope: panel, priority: 1});
      panel.append(form);
    }
    panel.addEventListener("keydown", event => {
      if (event.key === "Escape") { event.preventDefault(); close(); }
    });
  }
  return {attach};
})();
