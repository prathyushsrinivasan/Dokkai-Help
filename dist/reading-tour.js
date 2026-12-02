"use strict";

const ReadingTours = (() => {
  let cleanup;
  let pausePlayback;
  const clock = milliseconds => {
    const seconds = Math.floor(milliseconds / 1000);
    return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(seconds % 60).padStart(2, "0");
  };
  function node(tag, className, text) {
    const item = document.createElement(tag);
    if (className) item.className = className;
    if (text !== undefined) item.textContent = text;
    return item;
  }
  function action(className, text, handler) {
    const item = node("button", className, text);
    item.type = "button";
    item.addEventListener("click", handler);
    return item;
  }
  // Offsets cross vocabulary/evidence wrappers without changing their boundaries.
  function readingUnits(root) {
    const text = root.textContent;
    const units = [];
    let start = 0;
    for (let i = 0; i < text.length; i++) {
      if (/[。！？?!]/.test(text[i]) || (i - start >= 48 && /[、，,：:；;]/.test(text[i])) || i === text.length - 1) {
        if (text.slice(start, i + 1).trim()) units.push({root, start, end: i + 1});
        start = i + 1;
      }
    }
    return units;
  }
  const splitThought = text => text.match(/[^.!?]+[.!?]+|[^.!?]+$/g)?.map(part => part.trim()) || [text];
  function markText(cues) {
    const fragments = [];
    for (const root of new Set(cues.filter(cue => cue.root).map(cue => cue.root))) {
      const ranges = cues.filter(cue => cue.root === root);
      const texts = [];
      const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
      let offset = 0;
      while (walker.nextNode()) {
        const text = walker.currentNode;
        texts.push({text, start: offset, end: offset + text.length});
        offset += text.length;
      }
      for (const {text, start, end} of texts) {
        const matches = ranges.filter(range => range.start < end && range.end > start);
        if (!matches.length) continue;
        const cuts = [...new Set([start, end, ...matches.flatMap(range => [Math.max(start, range.start), Math.min(end, range.end)])])].sort((a, b) => a - b);
        const replacement = document.createDocumentFragment();
        for (let i = 0; i < cuts.length - 1; i++) {
          const value = text.data.slice(cuts[i] - start, cuts[i + 1] - start);
          const owners = matches.filter(range => range.start <= cuts[i] && range.end >= cuts[i + 1]);
          if (!owners.length) replacement.append(document.createTextNode(value));
          else {
            const mark = node("span", "tour-text", value);
            replacement.append(mark);
            fragments.push({mark, owners: new Set(owners.map(cue => cue.id))});
            for (const cue of owners) if (!cue.anchor && value.trim() && !text.parentElement.closest("[hidden]")) cue.anchor = mark;
          }
        }
        text.replaceWith(replacement);
      }
    }
    return fragments;
  }
  function dispose() { cleanup?.(); cleanup = null; pausePlayback = null; }

  function attach({reader, body, section, tools, passage, questions, evidence}) {
    const tour = READING_TOURS[passage.id];
    if (!tour) return;
    const cards = [...section.querySelectorAll(".question-card")];
    const blocks = passage.blocks.map((_, index) => body.querySelector('[data-reading-block="' + index + '"]'));
    const paragraphs = blocks.filter(block => !block.matches(".note, tr"));
    const expand = roots => roots.flatMap(root => root.matches("tr") ? [...root.cells] : [root]);
    const sourceRoots = expand(blocks);
    function locationOf(root, fallback) {
      if (root.matches("td, th")) {
        const row = root.parentElement;
        const label = row.closest("table").rows[0]?.cells[root.cellIndex]?.textContent || "column " + (root.cellIndex + 1);
        return (body.contains(root) ? "Passage table" : "Question facts") + " · row " + (row.rowIndex + 1) + " · " + label.slice(0, 24);
      }
      return paragraphs.includes(root) ? "Paragraph " + (paragraphs.indexOf(root) + 1) : fallback;
    }
    const cues = [];
    let duration = 0;
    function cue(details, seconds) {
      const item = {...details, id: cues.length, from: duration, to: duration + Math.max(1200, seconds * 1000)};
      cues.push(item);
      duration = item.to;
      return item;
    }
    function readRoots(roots, seconds, details) {
      const units = expand(roots).flatMap(readingUnits);
      const weight = units.reduce((sum, unit) => sum + unit.end - unit.start, 0);
      const thoughts = splitThought(details.think);
      units.forEach((unit, index) => {
        const thought = Math.min(thoughts.length - 1, Math.floor(index / units.length * thoughts.length));
        const thoughtEnd = Math.max(thought + 1, Math.floor((index + 1) / units.length * thoughts.length));
        cue({...details, ...unit, think: thoughts.slice(thought, thoughtEnd).join(" "),
          location: locationOf(unit.root, details.location)},
        seconds * (unit.end - unit.start) / weight);
      });
    }
    questions.forEach((question, questionIndex) => readRoots([cards[questionIndex].querySelector(".question-prompt")], Math.max(8, question.prompt.length / 5), {
      kind: "preview", questionIndex, title: "Skimming question " + question.number,
      think: splitThought(tour.opening)[questionIndex] || tour.opening, decision: "I am identifying the question's job before looking at its choices.", location: "Question " + question.number
    }));
    for (const step of tour.reads) {
      readRoots(step.blocks.map(index => blocks[index]), step.seconds * (step.unknown ? .74 : .94), {
        kind: "read", title: step.title, think: step.think, decision: step.decision, action: step.read
      });
      if (step.unknown) {
        const [term, move, explanation] = step.unknown;
        const words = term.split(/[・／]/);
        const lookupRoot = /note/i.test(move) ? blocks.find(block => block.matches(".note") && block.textContent.includes("注") && words.some(word => block.textContent.includes(word))) : null;
        const root = lookupRoot || expand(step.blocks.map(index => blocks[index])).find(block => words.some(word => block.textContent.includes(word))) || expand([blocks[step.blocks[0]]])[0];
        const word = words.find(word => root.textContent.includes(word));
        const start = lookupRoot ? 0 : word ? root.textContent.indexOf(word) : 0;
        cue({kind: "unknown", title: move + " · " + term, root, start, end: !lookupRoot && word ? start + word.length : root.textContent.length,
          location: locationOf(root, lookupRoot ? "Printed vocabulary note" : "Unfamiliar wording"), think: explanation,
          decision: "I will return to the passage after resolving only what this reading decision needs."}, Math.max(7, step.seconds * .2));
      }
      const last = expand(step.blocks.map(index => blocks[index])).filter(root => root.textContent.trim()).at(-1);
      cue({...readingUnits(last).at(-1), kind: "decision", title: "Deciding where to read next",
        location: locationOf(last, "Back to the passage"),
        think: step.decision, decision: "I have enough for this pass. I am moving on rather than translating the same paragraph again."}, step.seconds * .06);
    }
    for (const item of tour.questions) {
      const questionIndex = questions.findIndex(question => question.number === item.number);
      const question = questions[questionIndex];
      readRoots([cards[questionIndex].querySelector(".question-prompt")], 4, {
        kind: "question", questionIndex, title: "Returning to question " + item.number,
        location: "Question " + item.number, think: item.think, decision: item.read
      });
      if (question.table) {
        const cells = [...cards[questionIndex].querySelectorAll(".rates th, .rates td")];
        readRoots(cells, Math.max(20, cells.reduce((sum, cell) => sum + cell.textContent.length, 0) / 5), {
          kind: "conditions", questionIndex, title: "Question " + item.number + " · Reading the supplied facts",
          location: "Question facts", think: "I am reading the facts supplied with the question before applying the passage's conditions. I need to keep each person's row and each field's meaning together.",
          decision: "I will compare these stated facts with the relevant rules; I must not invent a condition or confuse two candidates' details."
        });
      }
      readRoots(item.blocks.map(index => blocks[index]), item.seconds, {
        kind: "locate", questionIndex, title: "Question " + item.number + " · Targeted reread",
        think: item.think, decision: item.decision, action: item.read
      });
      const options = [...cards[questionIndex].querySelectorAll(".answer-option")];
      options.forEach((root, optionIndex) => cue({kind: "compare", questionIndex, optionIndex, root, start: 0, end: root.textContent.length,
        title: "Question " + item.number + " · Considering option " + (optionIndex + 1), location: "Option " + (optionIndex + 1),
        think: question.optionReasons[optionIndex], decision: optionIndex + 1 === question.answer ? "I will keep this candidate while checking the other choices." : "I can rule this out using the passage, rather than whether it sounds plausible in general."}, 8.75));
      const chosen = options[question.answer - 1];
      cue({kind: "choose", questionIndex, root: chosen, start: 0, end: chosen.textContent.length,
        title: "Question " + item.number + " · Choosing option " + question.answer, location: "Simulated reader's choice",
        think: item.review, decision: "This is the simulated reader's choice. Watching does not count as your own correct answer."}, 5);
      const quotes = Array.isArray(question.evidence) ? question.evidence : [question.evidence];
      const proof = [];
      const source = [];
      let compactSource = "";
      for (const root of sourceRoots) {
        const raw = root.textContent;
        for (let i = 0; i < raw.length; i++) if (!/\s/.test(raw[i])) { compactSource += raw[i]; source.push({root, offset: i}); }
      }
      for (const quote of quotes) {
        const compact = quote.replace(/\s/g, "");
        for (let at = compactSource.indexOf(compact); compact && at !== -1; at = compactSource.indexOf(compact, at + compact.length)) {
          for (let i = at; i < at + compact.length;) {
            const root = source[i].root;
            const start = source[i].offset;
            let end = start + 1;
            while (++i < at + compact.length && source[i].root === root) end = source[i].offset + 1;
            proof.push({root, start, end});
          }
        }
      }
      const targets = proof.length ? proof : expand(item.blocks.map(index => blocks[index])).flatMap(readingUnits);
      targets.forEach(target => cue({...target, kind: "review", questionIndex,
        title: "Question " + item.number + " · Verifying the evidence", location: locationOf(target.root, "Supporting passage text"),
        think: item.review, decision: question.explanation}, 30 / targets.length));
    }
    cue({kind: "recap", title: "Simulation complete · The route we took", location: "Reading route", think: tour.recap, decision: tour.route}, 8);
    const milestones = questions.map((_, questionIndex) => ({
      choose: cues.find(item => item.questionIndex === questionIndex && item.kind === "choose").from,
      review: cues.find(item => item.questionIndex === questionIndex && item.kind === "review").from,
      compare: [0, 1, 2, 3].map(optionIndex => cues.find(item => item.questionIndex === questionIndex && item.optionIndex === optionIndex).from)
    }));

    const launcher = action("tool reading-tour-start", "Watch reading simulation", start);
    tools.append(launcher);
    let active = false, running = false, offset = 0, startedAt = 0, speed = 1, currentCue = -1;
    let interval, observer, controller, layout, panel, dock, title, status, quote, notes, elapsedLabel, progress, position, fragments, snapshot;
    let pauseButtons = [], speedInputs = [];
    let cueMarks = new Map(), currentMarks = [], focusedRoot;
    const revealed = cards.map(() => false);
    const elapsed = () => Math.min(duration, offset + (running ? (performance.now() - startedAt) * speed : 0));

    function scrollToReading(target) {
      const wrapper = target.closest(".table-scroll");
      if (wrapper) {
        const cell = target.closest("td, th") || target;
        const area = wrapper.getBoundingClientRect();
        const box = cell.getBoundingClientRect();
        wrapper.scrollLeft += box.left - area.left - Math.max(0, (wrapper.clientWidth - box.width) / 2);
      }
      const mobile = matchMedia("(max-width:900px)").matches;
      const reserve = mobile ? Math.min(panel.getBoundingClientRect().height, innerHeight * .46) + 26 : 36;
      const top = window.scrollY + target.getBoundingClientRect().top - reserve;
      window.scrollTo({top: Math.max(0, top), behavior: speed >= 2 || matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    }
    function resetMarkers() {
      focusedRoot?.classList.remove("tour-focus");
      focusedRoot = null;
      for (const mark of currentMarks) mark.classList.remove("tour-current-text");
      currentMarks = [];
    }
    function renderAnswers(time) {
      cards.forEach((card, questionIndex) => {
        const question = questions[questionIndex];
        const chosen = milestones[questionIndex].choose <= time;
        const reviewed = milestones[questionIndex].review <= time;
        const solution = card.querySelector(".answer-solution");
        if (solution.hidden === reviewed) solution.hidden = !reviewed;
        if (solution.open !== reviewed) solution.open = reviewed;
        if (revealed[questionIndex] !== reviewed) evidence.setRevealed(questionIndex, reviewed);
        revealed[questionIndex] = reviewed;
        [...card.querySelectorAll(".answer-option")].forEach((label, optionIndex) => {
          const considered = milestones[questionIndex].compare[optionIndex] <= time;
          for (const [className, enabled] of [["tour-simulated-rejected", considered && optionIndex + 1 !== question.answer],
            ["tour-simulated-candidate", considered && !chosen && optionIndex + 1 === question.answer],
            ["tour-simulated-choice", chosen && optionIndex + 1 === question.answer]]) {
            if (label.classList.contains(className) !== enabled) label.classList.toggle(className, enabled);
          }
          const input = label.querySelector("input");
          if (input.checked !== (chosen && optionIndex + 1 === question.answer)) input.checked = chosen && optionIndex + 1 === question.answer;
        });
        const result = card.querySelector(".tour-model-result");
        const text = chosen ? "Simulated reader chooses option " + question.answer + "." : "Simulation is reading and evaluating; your saved progress is unchanged.";
        if (result.textContent !== text) result.textContent = text;
      });
    }
    function addNote(label, text, className = "") {
      const block = node("div", "tour-note " + className);
      block.append(node("h4", "", label), node("p", "", text));
      notes.append(block);
    }
    function showCue(index, time) {
      currentCue = index;
      const item = cues[index];
      panel.dataset.cue = String(index);
      panel.dataset.kind = item.kind;
      title.textContent = item.title;
      status.textContent = item.location + " · " + (index + 1) + " / " + cues.length;
      quote.textContent = item.root ? item.root.textContent.slice(item.start, item.end).trim() : tour.route;
      quote.lang = item.root ? "ja" : "en";
      notes.replaceChildren();
      addNote(item.kind === "recap" ? "What the reader did" : "Reader's thinking", item.think, "tour-thinking");
      addNote(item.kind === "unknown" ? "Lookup decision" : "Why this move?", item.decision, item.kind === "unknown" ? "tour-unknown" : "");
      if (item.action) addNote("Reading plan", item.action);
      notes.scrollTop = 0;
      resetMarkers();
      focusedRoot = item.root;
      if (focusedRoot) focusedRoot.classList.add("tour-focus");
      currentMarks = cueMarks.get(item.id) || [];
      for (const mark of currentMarks) mark.classList.add("tour-current-text");
      renderAnswers(time);
      if (item.anchor || item.root) scrollToReading(item.anchor || item.root);
    }
    function updateControls() {
      if (!active) return;
      const complete = offset >= duration;
      panel.dataset.paused = String(!running && !complete);
      panel.dataset.complete = String(complete);
      for (const button of pauseButtons) {
        button.textContent = running ? "Pause" : complete ? "Finished" : "Play";
        button.disabled = complete;
      }
      for (const input of speedInputs) input.value = String(speed);
    }
    function tick() {
      if (!active) return;
      const time = elapsed();
      const index = Math.max(0, cues.findIndex(item => time < item.to));
      const nextIndex = time >= duration ? cues.length - 1 : index;
      if (nextIndex !== currentCue) showCue(nextIndex, time);
      for (const label of [elapsedLabel, dock.querySelector(".tour-dock-time")]) label.textContent = clock(time);
      progress.value = time;
      position.value = time / 1000;
      if (time >= duration) { offset = duration; running = false; updateControls(); }
    }
    function pause() {
      if (!active || !running) return;
      offset = elapsed();
      running = false;
      tick();
      updateControls();
    }
    function play() {
      if (!active || running || offset >= duration || document.hidden || reader.closest("[hidden]")) return;
      startedAt = performance.now();
      running = true;
      updateControls();
    }
    function seek(time) {
      offset = Math.min(duration, Math.max(0, time));
      startedAt = performance.now();
      currentCue = -1;
      tick();
      updateControls();
    }
    function replay() { running = false; seek(0); play(); }
    function changeSpeed(value) {
      offset = elapsed();
      startedAt = performance.now();
      speed = Number(value);
      updateControls();
    }
    function controls(className) {
      const group = node("div", className);
      const pauseButton = action("tour-primary", "Pause", () => { if (running) pause(); else play(); });
      pauseButtons.push(pauseButton);
      const label = node("label", "tour-speed", "Speed ");
      const select = node("select");
      select.setAttribute("aria-label", className === "tour-controls" ? "Playback speed" : "Mobile playback speed");
      for (const value of [.5, 1, 2, 4, 8]) {
        const option = node("option", "", value + "×");
        option.value = value;
        option.selected = value === speed;
        select.append(option);
      }
      select.addEventListener("change", () => changeSpeed(select.value));
      speedInputs.push(select);
      label.append(select);
      group.append(pauseButton, action("tour-secondary", "Replay", replay), label);
      return group;
    }
    function end(restoreFocus = true) {
      if (!active) return;
      active = false;
      clearInterval(interval);
      observer.disconnect();
      controller.abort();
      resetMarkers();
      for (const {mark} of fragments) mark.replaceWith(...mark.childNodes);
      cards.forEach((card, index) => {
        const saved = snapshot[index];
        const solution = card.querySelector(".answer-solution");
        solution.hidden = saved.hidden;
        solution.open = saved.open;
        evidence.setRevealed(index, saved.open);
        card.querySelector(".check-answer").disabled = saved.checkDisabled;
        card.querySelector(".answer-feedback").textContent = saved.feedback;
        const feedback = card.querySelector(".answer-feedback");
        if (saved.result === undefined) delete feedback.dataset.result;
        else feedback.dataset.result = saved.result;
        card.querySelectorAll(".answer-option").forEach((label, optionIndex) => {
          label.className = saved.labels[optionIndex];
          const input = label.querySelector("input");
          input.checked = saved.inputs[optionIndex].checked;
          input.disabled = saved.inputs[optionIndex].disabled;
        });
        card.querySelector(".tour-model-result").remove();
      });
      layout.before(body, section);
      layout.remove();
      dock.remove();
      reader.classList.remove("tour-running");
      launcher.disabled = false;
      if (restoreFocus) { launcher.focus({preventScroll: true}); launcher.scrollIntoView({block: "center", behavior: "instant"}); }
    }
    function start() {
      if (active) return;
      active = true; offset = 0; currentCue = -1; running = false; speed = 1;
      pauseButtons = []; speedInputs = [];
      controller = new AbortController();
      launcher.disabled = true;
      reader.classList.add("tour-running");
      snapshot = cards.map(card => {
        const solution = card.querySelector(".answer-solution");
        return {open: solution.open, hidden: solution.hidden, checkDisabled: card.querySelector(".check-answer").disabled,
          feedback: card.querySelector(".answer-feedback").textContent, result: card.querySelector(".answer-feedback").dataset.result,
          labels: [...card.querySelectorAll(".answer-option")].map(label => label.className),
          inputs: [...card.querySelectorAll("input")].map(input => ({checked: input.checked, disabled: input.disabled}))};
      });
      cards.forEach((card, index) => {
        const solution = card.querySelector(".answer-solution");
        solution.open = false; solution.hidden = true;
        evidence.setRevealed(index, false);
        card.querySelectorAll("input").forEach(input => { input.checked = false; input.disabled = true; });
        card.querySelectorAll(".answer-option").forEach(label => label.classList.remove("is-correct", "is-incorrect"));
        card.querySelector(".check-answer").disabled = true;
        card.querySelector(".answer-feedback").textContent = "";
        delete card.querySelector(".answer-feedback").dataset.result;
        card.querySelector(".check-answer").after(node("p", "tour-model-result"));
      });
      for (const item of cues) item.anchor = null;
      fragments = markText(cues);
      cueMarks = new Map();
      for (const {mark, owners} of fragments) for (const id of owners) {
        if (!cueMarks.has(id)) cueMarks.set(id, []);
        cueMarks.get(id).push(mark);
      }
      layout = node("div", "tour-layout");
      panel = node("aside", "reading-tour");
      panel.setAttribute("aria-label", "First-read simulation");
      const header = node("div", "tour-header");
      const sourceLabel = passage.test ? ({4: "2026-07", 5: "2026-07 REAL"}[passage.test] || "TEST " + passage.test) : "PRACTICE";
      header.append(node("p", "tour-eyebrow", "FIRST-READ SIMULATION · " + sourceLabel));
      const timer = node("div", "tour-clock");
      elapsedLabel = node("strong", "", "00:00");
      elapsedLabel.setAttribute("role", "timer");
      elapsedLabel.setAttribute("aria-label", "Simulated elapsed time");
      elapsedLabel.setAttribute("aria-live", "off");
      timer.append(node("span", "", "Simulated elapsed"), elapsedLabel);
      header.append(timer, node("p", "tour-estimate", "Scripted reading pace · " + clock(duration) + " total"),
        node("p", "tour-pause-notice", "Playback paused"));
      status = node("p", "tour-status");
      status.setAttribute("role", "status");
      progress = node("progress", "tour-progress");
      progress.max = duration;
      progress.setAttribute("aria-label", "Simulation progress");
      title = node("h3", "tour-step-title");
      const current = node("div", "tour-current");
      current.append(node("h4", "", "Currently reading"));
      quote = node("p", "tour-current-quote");
      current.append(quote);
      notes = node("div", "tour-notes");
      position = node("input", "tour-position");
      position.type = "range"; position.min = "0"; position.max = duration / 1000; position.step = ".1";
      position.setAttribute("aria-label", "Simulation position in seconds");
      position.addEventListener("input", () => seek(Number(position.value) * 1000));
      const footer = node("div", "tour-session-actions");
      footer.append(node("span", "", "Watching does not change your progress."), action("tour-text-button", "Close simulation", () => end()));
      panel.append(header, status, progress, title, current, notes, position, controls("tour-controls"), footer);
      const content = node("div", "tour-reading-content");
      body.before(layout);
      content.append(body, section);
      layout.append(panel, content);
      dock = node("div", "tour-mobile-controls");
      dock.setAttribute("aria-label", "Simulation playback controls");
      const info = node("div", "tour-dock-info");
      info.append(node("span", "", "Simulation"), node("strong", "tour-dock-time", "00:00"), action("tour-text-button", "Close simulation", () => end()));
      dock.append(info, controls("tour-dock-actions"));
      reader.append(dock);
      section.addEventListener("submit", event => { event.preventDefault(); event.stopImmediatePropagation(); }, {capture: true, signal: controller.signal});
      section.addEventListener("toggle", event => {
        const index = cards.findIndex(card => card.contains(event.target));
        if (index !== -1 && !revealed[index] && event.target.open) { event.target.open = false; evidence.setRevealed(index, false); }
      }, {capture: true, signal: controller.signal});
      document.addEventListener("visibilitychange", () => { if (document.hidden) pause(); }, {signal: controller.signal});
      observer = new MutationObserver(() => { if (reader.closest("[hidden]")) pause(); });
      observer.observe(reader.closest(".workspace"), {attributes: true, attributeFilter: ["hidden"]});
      tick();
      play();
      interval = setInterval(tick, 100);
    }
    pausePlayback = pause;
    cleanup = () => end(false);
  }
  return {attach, dispose, pause: () => pausePlayback?.()};
})();
