"use strict";

// Share answer shortcuts without taking over text entry, IME, or native controls.
globalThis.QuizKeyboard = (() => {
  const visible = element => element && !element.closest("[hidden], [inert]") && element.getClientRects().length > 0;
  const radios = form => [...form.querySelectorAll('input[type="radio"]')].filter(input => input.matches(":enabled") && visible(input));
  function attach(form, {scope = form, priority = 0} = {}) {
    form.dataset.quizKeyboard = "";
    scope.dataset.quizKeyboardScope = String(priority);
    const help = document.createElement("p");
    help.className = "quiz-keyboard-help";
    help.textContent = "Press 1–4 to choose an answer, then Enter to check.";
    form.prepend(help);
  }
  function currentForm(target) {
    const focused = target.closest("form[data-quiz-keyboard]");
    if (visible(focused)) return focused;
    // A result screen or an open vocabulary quiz keeps its own keyboard scope,
    // so digits cannot change a reading question underneath it.
    const scope = target.closest("[data-quiz-keyboard-scope]");
    if (scope && visible(scope)) return [...scope.querySelectorAll("form[data-quiz-keyboard]")].find(visible) || null;
    const forms = [...document.querySelectorAll("form[data-quiz-keyboard]")].filter(visible);
    forms.sort((first, second) => {
      const priority = form => Number(form.closest("[data-quiz-keyboard-scope]").dataset.quizKeyboardScope);
      const distance = form => {
        const bounds = (form.querySelector("fieldset") || form).getBoundingClientRect();
        return bounds.bottom <= 0 ? innerHeight - bounds.bottom : Math.abs(bounds.top);
      };
      return priority(second) - priority(first) || distance(first) - distance(second);
    });
    return forms[0] || null;
  }
  document.addEventListener("keydown", event => {
    if (document.querySelector("dialog[open]") || event.defaultPrevented || event.repeat || event.isComposing || event.keyCode === 229 ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey || !/^[1-4]$|^Enter$/.test(event.key)) return;
    const target = event.target;
    if (!(target instanceof Element) || target.isContentEditable ||
        target.closest('textarea, select, input:not([type="radio"]):not([type="submit"]):not([type="button"]), [role="textbox"], [role="dialog"]')) return;
    if (event.key === "Enter" && target.closest("button, input[type=submit], input[type=button], a, summary, .word, .capture-word, [role=button]")) return;
    const form = currentForm(target);
    if (!form) return;
    const choices = radios(form);
    if (/^[1-4]$/.test(event.key)) {
      const choice = choices[Number(event.key) - 1];
      if (!choice) return;
      event.preventDefault();
      choice.focus();
      choice.click(); // Native input/change events also update saved selections.
      return;
    }
    if (!choices.length) {
      const scope = form.closest("[data-quiz-keyboard-scope]");
      const next = scope.querySelector("[data-quiz-next]");
      if (visible(next) && !next.disabled) { event.preventDefault(); next.click(); }
      return;
    }
    const submit = [...form.querySelectorAll('button[type="submit"], input[type="submit"]')].find(button => visible(button) && !button.disabled);
    if (submit) { event.preventDefault(); form.requestSubmit(submit); }
  });
  return {attach};
})();
