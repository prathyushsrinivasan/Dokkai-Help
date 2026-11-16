"use strict";

const groups = [
  ["short", "Short passages", "内容理解（短文）", 10],
  ["medium", "Medium passages", "内容理解（中文）", 11],
  ["compare", "Compare two texts", "統合理解", 12],
  ["long", "Long passages", "主張理解（長文）", 13],
  ["lookup", "Information search", "情報検索", 14]
];

const workbook = "新完全マスター";
const practiceGroups = [
  ["structure", "Follow the argument", "文章のしくみ"],
  ["reference", "Find the reference", "指示語・指示内容"],
  ["meaning", "Interpret the wording", "下線部の意味"],
  ["reason", "Find the reason", "理由を問う"],
  ["example", "Read the example", "例を問う"]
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
  current = item;
  collection = collectionOf(item);
  lastRead[collection] = item;
  expanded.add(item.group);
  history.replaceState(null, "", "#" + item.id);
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
  for (const [number, label] of (practiceMode ? [] : [[0, "All tests"], [1, "Test 1"], [2, "Test 2"], [3, "Test 3"]])) {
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
      link.setAttribute("aria-current", String(passage === current));
      const arrow = el("span", "arrow", "›");
      arrow.setAttribute("aria-hidden", "true");
      link.append(el("small", "", practiceMode ? workbookLabel(passage) : "Test " + passage.test), el("span", "", passage.en), arrow);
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
      element.append(document.createTextNode(segment));
    } else {
      const [word, kana, meaning] = segment;
      const mark = el("span", "word", word);
      mark.dataset.kana = kana;
      mark.dataset.meaning = meaning;
      mark.tabIndex = showWords ? 0 : -1;
      element.append(mark);
    }
  }
}

function workbookLabel(passage) {
  return (passage.exerciseKind || "練習") + " " + passage.exercise;
}

function practiceQuestion([prompt, options, answer, explanation]) {
  const exercise = el("section", "practice-question");
  exercise.lang = "ja";
  exercise.append(el("h3", "", "問題"), el("p", "", prompt));
  const choices = el("ol");
  for (const option of options) choices.append(el("li", "", option));
  exercise.append(choices);
  const solution = el("details");
  solution.append(el("summary", "", "答えと解説"), el("p", "", answer + "．" + explanation));
  exercise.append(solution);
  return exercise;
}

function renderPassage() {
  closeGloss();
  const practiceMode = collection !== "mock";
  const category = readingCollections[collection].groups.find(([id]) => id === current.group);
  const head = el("header", "reader-header");
  const crumbs = el("div", "crumbs");
  const collectionLabel = current.question ? "Original practice" : practiceMode ? workbook : "Mock test " + current.test;
  const exerciseLabel = practiceMode ? workbookLabel(current) : "問題 " + category[3] + (current.part ? " (" + current.part + ")" : "");
  crumbs.append(el("span", "", collectionLabel), el("span", "crumb-dot", "·"), el("span", "", category[1]), el("span", "crumb-dot", "·"), el("span", "", exerciseLabel));
  const title = el("h2", "", current.ja);
  title.lang = "ja";
  title.tabIndex = -1;
  head.append(crumbs, title, el("p", "subtitle", current.en));

  const body = el("article", "reading" + (large ? " large" : "") + (showWords ? "" : " plain"));
  body.lang = "ja";
  if (current.missing) {
    const notice = el("div", "missing");
    notice.lang = "en";
    notice.append(el("strong", "", "Passage missing from the PDF"), el("p", "", "Test 2 includes Question 58, but the notice it refers to is missing from the scan. The original scan shows the question."));
    body.append(notice);
  }
  let table;
  for (const [kind, segments] of current.blocks) {
    if (kind === "table") {
      const first = !table;
      if (first) {
        const wrapper = el("div", "table-scroll");
        table = el("table", "rates");
        wrapper.append(table);
        body.append(wrapper);
      }
      const row = table.insertRow();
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
    tokensInto(paragraph, segments);
    body.append(paragraph);
  }

  const scan = el("section", "scan-panel");
  scan.id = "passage-scan";
  scan.hidden = true;
  const source = tool("scan", "Original scan", () => {
    scan.hidden = !scan.hidden;
    source.setAttribute("aria-expanded", String(!scan.hidden));
    if (!scan.hidden) {
      if (!scan.hasChildNodes()) {
        const book = practiceMode ? workbook + " · " : "";
        for (const page of current.pages || [current.page]) {
          scan.append(el("p", "", book + "PDF page " + page + " · Original passage layout"));
          const image = el("img");
          if (collection === "medium") image.src = "scans/medium-practice/" + page + ".jpg";
          else if (current.pages) image.src = "scans/workbook-practice/" + page + ".jpg";
          else if (practiceMode) image.src = "scans/practice/" + current.exercise + ".jpg";
          else image.src = "scans/" + page + ".jpg";
          image.alt = "Original Japanese reading scan on PDF page " + page;
          scan.append(image);
        }
      }
      scan.scrollIntoView({block:"nearest"});
    }
  });
  source.setAttribute("aria-expanded", "false");
  source.setAttribute("aria-controls", scan.id);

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
  if (!current.question) tools.append(source);
  head.append(tools);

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
  if (current.question) body.after(practiceQuestion(current.question));
}

function openGloss(word) {
  if (!showWords) return;
  if (activeWord && activeWord !== word) closeGloss();
  activeWord = word;
  word.classList.add("active");
  word.setAttribute("aria-describedby", gloss.id);
  const reading = el("strong", "", word.dataset.kana);
  reading.lang = "ja";
  gloss.replaceChildren(reading, el("span", "", word.dataset.meaning));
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

reader.addEventListener("pointerover", event => {
  const word = event.target.closest(".word");
  if (event.pointerType === "mouse" && word && !pinned) openGloss(word);
});
reader.addEventListener("pointerout", event => {
  if (event.pointerType === "mouse" && event.target === activeWord && !pinned && document.activeElement !== activeWord) closeGloss();
});
reader.addEventListener("focusin", event => {
  if (event.target.matches(".word") && event.target.matches(":focus-visible")) openGloss(event.target);
});
reader.addEventListener("focusout", event => {
  if (event.target === activeWord && !pinned) closeGloss();
});
document.addEventListener("click", event => {
  const word = event.target.closest(".word");
  if (word && showWords) {
    if (activeWord === word && pinned) closeGloss();
    else {
      openGloss(word);
      pinned = true;
    }
  } else closeGloss();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape") closeGloss();
});
window.addEventListener("resize", positionGloss);
window.addEventListener("scroll", positionGloss, {passive:true});
window.addEventListener("hashchange", () => {
  test = 0;
  select(fromHash() || PASSAGES[0], false);
});

renderCatalog();
renderPassage();
