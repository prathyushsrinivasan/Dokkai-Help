"use strict";

const Flashcards = (() => {
  const storageKey = "n2-reading-room.flashcards.v1";
  let storageError = "";
  let cards = [];
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey) || "[]");
    if (!Array.isArray(stored) || !stored.every(card => card && typeof card.word === "string" && card.word.trim() &&
      ["kana", "english", "japanese", "context", "sourceId", "sourceTitle"].every(key => typeof card[key] === "string"))) {
      throw new Error("Invalid saved deck");
    }
    cards = stored.filter((card, index) => stored.findIndex(other => other.word === card.word) === index);
  } catch {
    storageError = "Saved cards could not be loaded. Cards added now will stay in this tab until browser storage is available.";
  }
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("ja", {granularity:"word"}) : null;
  const glossary = new Map();
  let longestEntry = 0;
  let currentPassage;
  let page;
  let noticeTimer;
  let mode = "jp-en";
  let reverse = false;
  let queue = [];
  let index = 0;
  let revealed = false;
  let search = "";
  let practice;
  let list;

  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }
  function action(text, handler, className = "tool") {
    const item = node("button", className, text);
    item.type = "button";
    item.addEventListener("click", handler);
    return item;
  }
  function link(text, href) {
    const item = node("a", "tool", text);
    item.href = href;
    return item;
  }
  function markSaved(word) {
    const saved = cards.some(card => card.word === word.textContent);
    word.classList.toggle("saved-word", saved);
    if (saved) word.setAttribute("aria-label", word.textContent + " — saved to flashcards");
    else word.removeAttribute("aria-label");
  }
  function appendText(element, text) {
    if (!segmenter) {
      // Keep capture available on older browsers, without guessing Japanese boundaries.
      element.append(document.createTextNode(text));
      return;
    }
    for (const part of segmenter.segment(text)) {
      if (part.isWordLike && /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(part.segment)) {
        const word = node("span", "capture-word", part.segment);
        markSaved(word);
        element.append(word);
      } else element.append(document.createTextNode(part.segment));
    }
  }
  function appendVocabulary(element, text) {
    // Match whole browser word segments, preferring compounds to shorter entries.
    // Character boundaries keep known hints available without Intl.Segmenter.
    const parts = segmenter ? [...segmenter.segment(text)].map(part => part.segment) : Array.from(text);
    for (let index = 0; index < parts.length;) {
      let candidate = "";
      let match;
      let end = index;
      for (let next = index; next < parts.length; next++) {
        if (!/^[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}ー々]+$/u.test(parts[next])) break;
        candidate += parts[next];
        if (candidate.length > longestEntry) break;
        if (glossary.has(candidate)) {
          match = glossary.get(candidate);
          end = next + 1;
        }
      }
      if (match) {
        const word = node("span", "word", match[0]);
        word.dataset.kana = match[1];
        word.dataset.meaning = match[2];
        word.tabIndex = 0;
        markSaved(word);
        element.append(word);
        index = end;
      } else {
        appendText(element, parts[index]);
        index++;
      }
    }
  }
  function annotate(root) {
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const texts = [];
    while (walker.nextNode()) {
      const text = walker.currentNode;
      if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text.data) &&
          !text.parentElement.closest(".word, .capture-word, button, input, textarea, select, script, style, summary, a")) texts.push(text);
    }
    for (const text of texts) {
      const fragment = document.createDocumentFragment();
      appendVocabulary(fragment, text.data);
      text.replaceWith(fragment);
    }
  }
  function persist() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(cards));
      storageError = "";
    } catch {
      storageError = "Browser storage is unavailable or full. Your changes are only saved in this tab.";
    }
    document.querySelector("#flashcard-count").textContent = cards.length;
    document.querySelectorAll("#reader .word, #reader .capture-word, #language-practice .word, #language-practice .capture-word").forEach(markSaved);
    return !storageError;
  }
  function notify(message) {
    const notice = document.querySelector("#save-notice");
    notice.querySelector("span").textContent = message;
    notice.hidden = false;
    clearTimeout(noticeTimer);
    noticeTimer = setTimeout(() => { notice.hidden = true; }, 6500);
  }
  function contextFor(word) {
    const container = word.closest("p, h3, h5, td, th, blockquote, .option-text, .correct-answer, .sentence-order li");
    if (!container) return "";
    const text = container.textContent;
    const before = document.createRange();
    before.setStart(container, 0);
    before.setEndBefore(word);
    const offset = before.toString().length;
    const previous = text.slice(0, offset);
    const start = Math.max(...["。", "！", "？", "\n"].map(mark => previous.lastIndexOf(mark))) + 1;
    const endOffset = text.slice(offset + word.textContent.length).search(/[。！？\n]/);
    const end = endOffset < 0 ? text.length : offset + word.textContent.length + endOffset + 1;
    const left = Math.max(start, offset - 75);
    const right = Math.min(end, offset + word.textContent.length + 90);
    return (left > start ? "…" : "") + text.slice(left, right).trim() + (right < end ? "…" : "");
  }
  function save(word) {
    const text = word.textContent.normalize("NFC").trim();
    if (cards.some(card => card.word === text)) {
      notify("「" + text + "」 is already in your flashcards.");
      return;
    }
    const known = glossary.get(text);
    const passage = word.closest("#language-practice") ? LanguagePractice.currentSource() : currentPassage();
    cards.push({
      word: text,
      kana: word.dataset.kana || known?.[1] || "",
      english: word.dataset.meaning || known?.[2] || "",
      japanese: JAPANESE_MEANINGS[text] || "",
      context: contextFor(word),
      sourceId: passage.id,
      sourceTitle: passage.en
    });
    const saved = persist();
    notify("「" + text + "」 saved." + (saved ? "" : " Browser storage is unavailable; kept in this tab only."));
  }
  function resetQueue() {
    queue = cards.filter(card => mode === "jp-jp" ? card.japanese.trim() : card.english.trim()).map(card => card.word);
    index = 0;
    revealed = false;
  }
  function advance(step) {
    if (!queue.length) return;
    index = (index + step + queue.length) % queue.length;
    revealed = false;
    renderPractice();
  }
  function renderPractice() {
    practice.replaceChildren();
    const card = cards.find(item => item.word === queue[index]);
    const missing = cards.length - queue.length;
    if (missing) practice.append(node("p", "deck-note", missing + " card" + (missing === 1 ? " needs" : "s need") +
      (mode === "jp-jp" ? " a simple Japanese meaning" : " an English meaning") + " before studying in this mode. Add it under Saved words."));
    if (!card) {
      practice.append(node("p", "deck-empty", cards.length ? "Add meanings below to start this study mode." : "Your deck is waiting. Alt + left-click Japanese words while reading to add your first card."), link("Go to reading →", "#" + currentPassage().id));
      return;
    }
    const englishFront = mode === "en-jp";
    let front = englishFront ? card.english : card.word;
    let back = mode === "jp-jp" ? card.japanese : englishFront ? card.word : card.english;
    if (mode === "jp-jp" && reverse) [front, back] = [back, front];
    const frontIsWord = !englishFront && !(mode === "jp-jp" && reverse);
    const progress = node("p", "study-progress", "Card " + (index + 1) + " of " + queue.length);
    const surface = node("div", "study-card");
    surface.append(node("p", "study-label", englishFront ? "RECALL THE JAPANESE" : mode === "jp-jp" ? (reverse ? "RECALL THE ORIGINAL WORD" : "EXPLAIN IN SIMPLE JAPANESE") : "RECALL THE ENGLISH"));
    const prompt = node("p", "study-prompt", front);
    prompt.lang = englishFront ? "en" : "ja";
    surface.append(prompt);
    const answer = node("div", "study-answer");
    answer.id = "study-answer";
    answer.hidden = !revealed;
    const answerText = node("p", "study-translation", back);
    answerText.lang = mode === "jp-en" ? "en" : "ja";
    answer.append(answerText);
    if (card.kana) {
      const reading = node("p", "study-kana", card.kana);
      reading.lang = "ja";
      answer.append(reading);
    }
    if (card.context) {
      const context = node("blockquote", "study-context", card.context);
      context.lang = "ja";
      answer.append(context);
    }
    answer.append(link("Read in context ↗", "#" + card.sourceId));
    const flip = action(revealed ? "Hide answer" : "Show answer", () => {
      revealed = !revealed;
      answer.hidden = !revealed;
      flip.textContent = revealed ? "Hide answer" : "Show answer";
      flip.setAttribute("aria-expanded", String(revealed));
    }, "check-answer flip-answer");
    flip.setAttribute("aria-controls", answer.id);
    flip.setAttribute("aria-expanded", String(revealed));
    if (frontIsWord) prompt.classList.add("study-original");
    surface.append(answer, flip);
    const controls = node("div", "study-controls");
    controls.append(action("← Previous", () => advance(-1)), action("Shuffle", () => {
      for (let i = queue.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [queue[i], queue[j]] = [queue[j], queue[i]];
      }
      index = 0;
      revealed = false;
      renderPractice();
    }), action("Next →", () => advance(1)));
    practice.append(progress, surface, controls, node("p", "deck-note", "Space to reveal · ← / → to move between cards"));
  }
  function field(form, labelText, name, value, lang) {
    const label = node("label", "card-field", labelText);
    const input = node(name === "japanese" || name === "english" ? "textarea" : "input");
    input.name = name;
    input.value = value;
    input.maxLength = 2000;
    if (lang) input.lang = lang;
    if (input.tagName === "TEXTAREA") input.rows = 2;
    label.append(input);
    form.append(label);
  }
  function renderList() {
    list.replaceChildren();
    const shown = cards.filter(card => [card.word, card.kana, card.english, card.japanese].some(text => text.toLocaleLowerCase().includes(search.toLocaleLowerCase())));
    if (!shown.length) list.append(node("p", "deck-note", cards.length ? "No matching words." : "Words you mark will appear here."));
    for (const card of [...shown].reverse()) {
      const entry = node("details", "saved-entry");
      const summary = node("summary");
      const word = node("strong", "", card.word);
      word.lang = "ja";
      summary.append(word, node("span", "saved-meaning", card.english || "Add an English meaning"), node("small", "", card.japanese ? "Edit" : "Add JP meaning / edit"));
      const form = node("form", "card-editor");
      field(form, "Reading (かな)", "kana", card.kana, "ja");
      field(form, "English meaning", "english", card.english, "en");
      field(form, "Simple Japanese meaning / easier synonym", "japanese", card.japanese, "ja");
      form.append(node("p", "deck-note", "Use a short explanation that fits this passage. Japanese paraphrases are study aids; check them against the context."));
      if (card.context) {
        const context = node("blockquote", "study-context", card.context);
        context.lang = "ja";
        form.append(context);
      }
      const controls = node("div", "editor-controls");
      const submit = node("button", "check-answer", "Save meanings");
      submit.type = "submit";
      controls.append(submit, link(card.sourceTitle + " ↗", "#" + card.sourceId), action("Remove", () => {
        cards = cards.filter(item => item !== card);
        persist();
        resetQueue();
        renderPractice();
        renderList();
        notify("「" + card.word + "」 removed from flashcards.");
      }, "tool remove-card"));
      form.append(controls);
      form.addEventListener("submit", event => {
        event.preventDefault();
        const values = new FormData(form);
        for (const key of ["kana", "english", "japanese"]) card[key] = values.get(key).trim();
        const saved = persist();
        resetQueue();
        renderPractice();
        renderList();
        notify(saved ? "Meanings saved." : storageError);
      });
      entry.append(summary, form);
      list.append(entry);
    }
  }
  function renderPage() {
    page.replaceChildren();
    const heading = node("header", "deck-header");
    const title = node("h1", "", "Your flashcards");
    title.tabIndex = -1;
    heading.append(node("p", "kicker", "YOUR PERSONAL WORD BANK"), title,
      node("p", "deck-note", "Alt + left-click Japanese words in passages or questions to collect them. You can also tap an underlined word and choose Add to flashcards. Cards are saved in this browser."));
    page.append(heading);
    if (storageError) page.append(node("p", "storage-warning", storageError));
    const modes = node("div", "study-modes");
    modes.setAttribute("role", "group");
    modes.setAttribute("aria-label", "Flashcard study mode");
    for (const [value, label] of [["jp-jp", "JP ↔ JP · Simple Japanese"], ["jp-en", "JP → English"], ["en-jp", "English → JP"]]) {
      const item = action(label, () => {
        mode = value;
        reverse = false;
        resetQueue();
        renderPage();
        page.querySelector('[aria-pressed="true"]').focus({preventScroll:true});
      });
      item.setAttribute("aria-pressed", String(mode === value));
      modes.append(item);
    }
    page.append(modes);
    if (mode === "jp-jp") {
      const swap = action(reverse ? "Direction: simple Japanese → word ⇄" : "Direction: word → simple Japanese ⇄", () => {
        reverse = !reverse;
        revealed = false;
        swap.textContent = reverse ? "Direction: simple Japanese → word ⇄" : "Direction: word → simple Japanese ⇄";
        swap.setAttribute("aria-pressed", String(reverse));
        renderPractice();
      });
      swap.setAttribute("aria-pressed", String(reverse));
      page.append(swap);
    }
    practice = node("section", "flashcard-practice");
    practice.setAttribute("aria-label", "Flashcard practice");
    page.append(practice);
    renderPractice();
    const saved = node("section", "saved-words");
    saved.setAttribute("aria-labelledby", "saved-words-title");
    const savedTitle = node("h2", "", "Saved words");
    savedTitle.id = "saved-words-title";
    const searchLabel = node("label", "search-label", "Find a saved word");
    const input = node("input", "deck-search");
    input.type = "search";
    input.placeholder = "Japanese, reading, or meaning…";
    input.value = search;
    input.addEventListener("input", () => { search = input.value; renderList(); });
    searchLabel.append(input);
    list = node("div", "saved-list");
    saved.append(savedTitle, node("p", "deck-note", "Words with built-in English meanings also include simple Japanese. Open a word to edit its meanings or remove it from your deck."), searchLabel, list);
    page.append(saved);
    renderList();
  }
  function hide() {
    if (!page) return;
    page.hidden = true;
    document.querySelector(".workspace").hidden = false;
    document.querySelector(".intro").hidden = false;
    document.querySelector(".study-navigation").hidden = false;
    document.querySelector("#reading-link").setAttribute("aria-current", "page");
    document.querySelector("#flashcards-link").removeAttribute("aria-current");
  }
  function show() {
    closeGloss();
    const passageQuizActive = document.querySelector("#all-passage-vocab-quiz")?.hidden === false;
    PassageVocabQuiz.hide();
    const kanjiActive = document.querySelector("#kanji-quiz")?.hidden === false;
    KanjiQuiz.hide();
    const quizActive = document.querySelector("#vocab-2500")?.hidden === false;
    Vocab2500Quiz.hide();
    const practiceHash = LanguagePractice.activeHash();
    LanguagePractice.hide();
    document.querySelector(".workspace").hidden = true;
    document.querySelector(".intro").hidden = true;
    document.querySelector(".study-navigation").hidden = true;
    document.querySelector("#reading-link").href = passageQuizActive ? "#all-passage-vocab-quiz" : kanjiActive ? "#kanji-quiz" : quizActive ? "#vocab-2500" : practiceHash || "#" + currentPassage().id;
    document.querySelector("#reading-link").removeAttribute("aria-current");
    document.querySelector("#flashcards-link").setAttribute("aria-current", "page");
    page.hidden = false;
    document.querySelector("#save-notice").hidden = true;
    resetQueue();
    renderPage();
    page.querySelector("h1").focus({preventScroll:true});
    window.scrollTo(0, 0);
  }
  function init(getCurrent, passages) {
    currentPassage = getCurrent;
    const setCaptureCursor = active => document.body.classList.toggle("word-capture-mode", active);
    document.addEventListener("keydown", event => setCaptureCursor(event.altKey));
    document.addEventListener("keyup", event => setCaptureCursor(event.altKey));
    document.addEventListener("pointermove", event => setCaptureCursor(event.altKey), {passive: true});
    window.addEventListener("blur", () => setCaptureCursor(false));
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) setCaptureCursor(false);
    });
    for (const passage of passages) for (const [kind, segments] of passage.blocks) {
      for (const segment of kind === "table" ? segments.flat() : segments) {
        if (Array.isArray(segment) && !glossary.has(segment[0])) glossary.set(segment[0], segment);
      }
    }
    for (const entry of LANGUAGE_VOCABULARY) glossary.set(entry[0], entry);
    longestEntry = Math.max(...[...glossary.keys()].map(word => word.length));
    // Upgrade saved decks when built-in explanations are added. Keep user edits.
    let updated = false;
    for (const card of cards) {
      if (!card.japanese.trim() && JAPANESE_MEANINGS[card.word]) {
        card.japanese = JAPANESE_MEANINGS[card.word];
        updated = true;
      }
    }
    if (updated) persist();
    page = node("section", "flashcards-page");
    page.id = "flashcards";
    page.hidden = true;
    page.setAttribute("aria-label", "Your flashcards");
    document.querySelector(".workspace").after(page);
    document.querySelector("#flashcard-count").textContent = cards.length;
    document.addEventListener("click", event => {
      if (!event.altKey || event.button !== 0) return;
      const word = event.target.closest("#reader .reading .word, #reader .reading .capture-word, #language-practice .word, #language-practice .capture-word");
      if (!word) return;
      event.preventDefault();
      event.stopPropagation();
      save(word);
    }, true);
    document.addEventListener("keydown", event => {
      if (event.altKey && event.key === "Enter" && event.target.matches("#reader .word, #language-practice .word")) {
        event.preventDefault();
        save(event.target);
      }
    });
    document.addEventListener("keydown", event => {
      if (page.hidden || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey ||
        event.target.closest("input, textarea, select, button, a, summary, [contenteditable]")) return;
      if (event.key === " " && queue.length) {
        event.preventDefault();
        page.querySelector(".flip-answer")?.click();
      } else if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
        event.preventDefault();
        advance(event.key === "ArrowRight" ? 1 : -1);
      }
    });
    window.addEventListener("storage", event => {
      if (event.key !== storageKey && event.key !== null) return;
      // Reload only validated records through the normal startup path.
      location.reload();
    });
  }
  return {appendText, annotate, markSaved, save, init, show, hide};
})();
