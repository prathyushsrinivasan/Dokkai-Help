"use strict";

const AnswerEvidence = (() => {
  const normalize = text => text.replace(/\s/g, "");

  function annotate(body, questions) {
    const texts = [];
    const positions = [];
    let plain = "";
    let offset = 0;
    const walker = document.createTreeWalker(body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      const node = walker.currentNode;
      texts.push({node, start: offset, end: offset + node.length});
      for (let i = 0; i < node.length; i++) {
        if (/\s/.test(node.data[i])) continue;
        plain += node.data[i];
        positions.push(offset + i);
      }
      offset += node.length;
    }

    // Match the supplied quotations across vocabulary spans, paragraphs, and
    // table cells. Only whitespace is ignored; passage wording stays exact.
    const ranges = [];
    questions.forEach((question, index) => {
      if (!question.answer || !question.evidence) return;
      const quotes = Array.isArray(question.evidence) ? question.evidence : [question.evidence];
      for (const quote of quotes) {
        const text = normalize(quote);
        if (!text) continue;
        for (let start = plain.indexOf(text); start !== -1; start = plain.indexOf(text, start + 1)) {
          ranges.push({index, start: positions[start], end: positions[start + text.length - 1] + 1});
        }
      }
    });

    const fragments = [];
    const targets = new Map();
    for (const {node, start, end} of texts) {
      const matches = ranges.filter(range => range.start < end && range.end > start);
      if (!matches.length) continue;
      const cuts = [...new Set([start, end, ...matches.flatMap(range =>
        [Math.max(start, range.start), Math.min(end, range.end)])])].sort((a, b) => a - b);
      const replacement = document.createDocumentFragment();
      for (let i = 0; i < cuts.length - 1; i++) {
        const text = node.data.slice(cuts[i] - start, cuts[i + 1] - start);
        const owners = [...new Set(matches.filter(range => range.start <= cuts[i] && range.end >= cuts[i + 1])
          .map(range => range.index))];
        if (!owners.length) {
          replacement.append(document.createTextNode(text));
          continue;
        }
        // Split text nodes only, preserving vocabulary elements, saved-word
        // boundaries, and existing question-reference IDs even for overlaps.
        const mark = document.createElement("span");
        mark.className = "answer-evidence";
        mark.id = "answer-evidence-" + fragments.length;
        mark.tabIndex = -1;
        mark.textContent = text;
        fragments.push({mark, owners});
        replacement.append(mark);
        if (text.trim() && !node.parentElement.closest("[hidden]")) {
          for (const index of owners) if (!targets.has(index)) targets.set(index, mark);
        }
      }
      node.replaceWith(replacement);
    }

    const revealed = new Set();
    function setRevealed(index, open) {
      if (open) revealed.add(index);
      else revealed.delete(index);
      for (const {mark, owners} of fragments) {
        const active = owners.filter(owner => revealed.has(owner));
        mark.classList.toggle("is-revealed", active.length > 0);
        if (active.length) {
          const numbers = active.map(owner => questions[owner].number || owner + 1);
          mark.title = "Supporting text for question" + (numbers.length > 1 ? "s " : " ") + numbers.join(", ");
        } else mark.removeAttribute("title");
      }
    }

    return {targets, setRevealed};
  }

  return {annotate};
})();
