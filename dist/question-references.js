"use strict";

const QuestionReferences = (() => {
  // Exact wording from the passage, keyed by its question number. Keep these
  // separate from answer evidence: locating a question must not reveal its answer.
  const targets = {
    "test-1-q10-5": {59: "その直後"},
    "test-1-q11-1": {60: "「物語」", 61: "からだった", 62: "大きな間違いである"},
    "test-1-q11-2": {63: "学歴社会", 65: "意識"},
    "test-1-q11-3": {66: "「日本語がまったく分からない」", 67: "これ"},
    "test-1-q13": {71: "しかたがない", 72: "正しくはない"},
    "test-2-q10-1": {55: "そうだ"},
    "test-2-q10-5": {59: "大人になる"},
    "test-2-q11-1": {60: "角度のついた解釈", 61: "逆にいえば"},
    "test-2-q11-2": {63: "昔のこと", 64: "人間の脳"},
    "test-2-q11-3": {66: "1つ目のタイプ", 67: "学校の先生"},
    "test-2-q13": {71: "逆さメガネ", 72: "楽", 73: "私のように思っている"},
    "test-3-q11-1": {60: "そうした経験", 61: "違和感", 62: "リスクを回避"},
    "test-3-q11-2": {63: "質問をしました", 64: "問題を教えなかった", 65: "難しいことだった"},
    "test-3-q11-3": {66: "文化", 67: "見返り(利益や直接の効能)を求めない"},
    "test-3-q13": {71: "官僚や公務員", 72: "既存知識とのバッティング"},
    "test-4-q9": {18: "【48】", 19: "【49】", 20: "【50】", 21: "【51】"},
    "test-4-q11-4": {33: "個別性"},
    "test-4-q13": {37: "「分かる」とは「分ける」こと", 38: "これ"},
    "test-5-q9": {18: "【48】", 19: "【49】", 20: "【50】", 21: "【51】"},
    "test-5-q11-1": {27: "そんなこと"},
    "test-5-q11-4": {34: "おすすめ"},
    "test-5-q13": {38: "自分の前に置くのではなく、横に置く"},
    "short-practice-example-9": {1: "そんなこと"},
    "short-practice-example-10": {1: "そういう感覚"},
    "short-practice-21": {1: "それ"},
    "short-practice-22": {1: "そういう面"},
    "short-practice-23": {1: "そんな損得勘定"},
    "short-practice-24": {1: "そういうこと"},
    "short-practice-example-11": {1: "次の準備をする"},
    "short-practice-example-12": {1: "いまは違う"},
    "short-practice-25": {1: "なかなか気づかない"},
    "short-practice-26": {1: "ある"},
    "short-practice-27": {1: "もっとある"},
    "short-practice-example-13": {1: "よくない結果"},
    "short-practice-28": {1: "それは映画の作り方に似ている"},
    "short-practice-29": {1: "行間を読む"},
    "short-practice-30": {1: "「いいな」と思う写真"},
    "short-practice-32": {1: "救われているのは決して彼らだけではない"},
    "short-practice-example-14": {1: "そんなに気にしなくてもいい"},
    "short-practice-example-15": {1: "己に勝つ"},
    "short-practice-33": {1: "今の子どものほうが、夢や希望を持ちにくくなっているといえるかもしれません"},
    "short-practice-34": {1: "居心地の悪い、新しい空間に身を投じてみる"},
    "short-practice-example-16": {1: "明日、明後日の「こうしよう」を一足先に、体感として身につけてしまっている"},
    "short-practice-40": {1: "ことほぐ"},
    "short-practice-41": {1: "そうした発想から解放されなければならない"},
    "short-practice-mock-5": {1: "①"},
    "medium-practice-31": {1: "肩肘張った目的"},
    "medium-practice-36": {1: "学校で勉強していることが会社や社会で働くことを勉強していることになる"},
    "medium-practice-38": {1: "入れ歯が合う人"},
    "medium-practice-28": {1: "彼", 2: "こんなはずじゃなかった"},
    "medium-practice-53": {1: "振り返っていた", 2: "毎日本当に食べて寝て遊んでばかりいられても困るといえば困る"},
    "medium-practice-54": {1: "今は違う", 2: "その活動に入っていった"},
    "medium-practice-55": {1: "あまり意識していない", 2: "これ", 3: "20℃の空気の中にいればそれほど寒くも暖かくも感じない"},
    "medium-practice-56": {1: "これはとてももったいないこと", 2: "反省すべき点は多々ある"},
    "medium-practice-6": {6: "出席者からはなんの反応もありません", 7: "はっきりした句点がない"},
    "medium-practice-7": {9: "それでその母親はこう切り返す", 10: "私は彼女のこの受け答えに感心しました", 11: "こうはいかない"},
    "medium-practice-8": {12: "その中", 13: "遠い鏡"},
    "lookup-practice-example-18": {1: "①"},
    "lookup-practice-44": {1: "①"},
    "lookup-practice-45": {1: "半額金券セール"},
    "long-practice-29": {1: "こんな「本質的」事件", 2: "妙な態度"},
    "long-practice-57": {1: "それはそれでいいんじゃないでしょうか", 2: "それ"},
    "long-practice-58": {1: "それでも", 2: "「いま電車」という言葉を何度耳にしたことか"},
    "long-practice-59": {1: "「心の準備」", 2: "相手の体を縛っておいて、「自由に動きなさい」と言うのと同じような「対話」"},
    "long-practice-60": {1: "それ"},
    "long-practice-61": {2: "リラックス出来ない"},
    "compare-practice-62": {1: "朝読"},
    "long-practice-10": {17: "自分とほとんど地続きの人間", 18: "「先生」をやめてくれない"}
  };
  const segmenter = typeof Intl.Segmenter === "function" ? new Intl.Segmenter("ja", {granularity: "word"}) : null;

  function textRange(element, start, end) {
    const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    const range = document.createRange();
    let offset = 0;
    let started = false;
    while (walker.nextNode()) {
      const text = walker.currentNode;
      const next = offset + text.length;
      if (!started && start < next) {
        range.setStart(text, start - offset);
        started = true;
      }
      if (started && end <= next) {
        range.setEnd(text, end - offset);
        break;
      }
      offset = next;
    }
    // Include whole elements at the edges. This preserves vocabulary capture
    // boundaries and avoids cloning a nested reference's ID during extraction.
    const wrappers = ".word, .capture-word, .question-reference";
    if (range.startOffset === 0) {
      let node = range.startContainer;
      while (node.parentElement !== element && node.parentElement.matches(wrappers) &&
          ![...node.parentElement.childNodes].slice(0, [...node.parentElement.childNodes].indexOf(node)).some(sibling => sibling.textContent)) {
        node = node.parentElement;
      }
      range.setStartBefore(node);
    }
    if (range.endContainer.nodeType === Node.TEXT_NODE && range.endOffset === range.endContainer.length &&
        range.endContainer.parentElement.matches(wrappers)) {
      let node = range.endContainer;
      while (node.parentElement !== element && node.parentElement.matches(wrappers) &&
          ![...node.parentElement.childNodes].slice([...node.parentElement.childNodes].indexOf(node) + 1).some(sibling => sibling.textContent)) {
        node = node.parentElement;
      }
      range.setEndAfter(node);
    }
    return range;
  }

  function annotate(body, passage) {
    const references = new Map();
    const questions = STUDY_QUESTIONS[passage.id] || passage.examQuestions || [];
    const blocks = [...body.querySelectorAll(":scope > p:not(.note), :scope > h3, .rates th, .rates td")];
    const plans = [];
    for (const [index, question] of questions.entries()) {
      const number = question.number || index + 1;
      const term = targets[passage.id]?.[number];
      if (!term) continue;
      const sourceLabel = question.prompt.match(/[①-⑳]/)?.[0];
      const label = sourceLabel || "問" + number;
      let matches = [];
      for (const block of blocks) {
        const text = block.textContent;
        // Short pronouns must not match inside a different word, such as 彼女.
        const words = segmenter && term.length <= 2 ? [...segmenter.segment(text)] : null;
        for (let start = text.indexOf(term); start !== -1; start = text.indexOf(term, start + term.length)) {
          const prefix = text.slice(0, start).trimEnd();
          const sourceStart = sourceLabel && term !== sourceLabel && prefix.endsWith(sourceLabel) ? prefix.length - 1 : -1;
          if (sourceStart === -1 && words && (!words.some(word => word.index === start) ||
              !words.some(word => word.index + word.segment.length === start + term.length))) continue;
          matches.push({block, start, end: start + term.length, sourceStart});
        }
      }
      // An existing source marker identifies the exact use of a repeated word.
      if (matches.some(match => match.sourceStart !== -1)) matches = matches.filter(match => match.sourceStart !== -1);
      const entries = matches.map((match, i) => ({
        ...match, term, number,
        id: "question-reference-" + passage.id + "-" + number + "-" + (i + 1),
        label: label + (matches.length > 1 ? "·" + (i + 1) : ""),
        description: "Question " + number + (matches.length > 1 ? ", occurrence " + (i + 1) + " of " + matches.length : "") + ": " + term
      }));
      if (entries.length) references.set(number, entries);
      plans.push(...entries);
    }
    // Work backwards so earlier text offsets remain valid, including when
    // different questions refer to overlapping phrases.
    for (const block of blocks) {
      const entries = plans.filter(plan => plan.block === block).sort((a, b) => b.start - a.start || a.end - b.end);
      for (const entry of entries) {
        const range = textRange(block, entry.sourceStart === -1 ? entry.start : entry.sourceStart, entry.end);
        const mark = document.createElement("mark");
        mark.className = "question-reference" + (entry.term === entry.label ? " question-reference-placeholder" : "");
        mark.id = entry.id;
        mark.tabIndex = -1;
        mark.dataset.label = entry.label;
        mark.title = entry.description;
        mark.setAttribute("aria-label", entry.description);
        mark.append(range.extractContents());
        range.insertNode(mark);
        if (entry.sourceStart !== -1) {
          // Display the source number in the badge without duplicating it or
          // changing the passage's textContent (used by flashcard contexts).
          const sourceRange = textRange(mark, 0, 1);
          const source = document.createElement("span");
          source.hidden = true;
          sourceRange.surroundContents(source);
        }
      }
    }
    return references;
  }

  function links(entries) {
    const row = document.createElement("div");
    row.className = "question-reference-links";
    const caption = document.createElement("span");
    caption.textContent = "Find in passage:";
    row.append(caption);
    for (const entry of entries) {
      const link = document.createElement("button");
      link.type = "button";
      link.className = "question-reference-link";
      link.textContent = entry.label + " ↑";
      link.setAttribute("aria-label", "Find in passage — " + entry.description);
      link.setAttribute("aria-controls", entry.id);
      link.addEventListener("click", () => {
        const mark = document.getElementById(entry.id);
        mark.focus({preventScroll: true});
        mark.scrollIntoView({block: "center", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
      });
      row.append(link);
    }
    return row;
  }
  return {annotate, links, targets};
})();
