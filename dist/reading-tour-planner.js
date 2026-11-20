"use strict";

// Plans use source structure, the actual question wording, and the existing
// worked solutions. No generated passage summaries or extra answer keys.
const ReadingTourPlanner = (() => {
  const normalize = text => text.normalize("NFKC").replace(/\s/g, "");
  const plain = segments => segments.map(segment => typeof segment === "string" ? segment : segment[0]).join("");
  const unique = items => [...new Set(items)];
  const clip = (text, length = 32) => text.length > length ? text.slice(0, length) + "…" : text;
  const signals = [
    ["しかし", "しかし marks a contrast; I need the following claim before deciding what the writer accepts."],
    ["ただし", "ただし introduces a restriction or exception. I need to attach it to the rule it qualifies."],
    ["つまり", "つまり introduces a reformulation. I will compare it with the preceding explanation instead of treating it as an unrelated fact."],
    ["たとえば", "たとえば introduces an example. I will track the point it illustrates rather than memorize the example in isolation."],
    ["例えば", "例えば introduces an example. I will keep the example separate from the broader claim it supports."],
    ["そのため", "そのため links a result to its cause. I need to keep the direction of that link straight."],
    ["一方", "一方 may introduce the other side of a comparison. I will check what is being contrasted."],
    ["ではなく", "ではなく rejects one description in favor of another; simply spotting a repeated noun is not enough."],
    ["わけではない", "わけではない limits a claim. I will preserve that limitation in my working interpretation."],
    ["わけではありません", "わけではありません limits a claim. I must not turn it into an unrestricted assertion."],
    ["なければならない", "なければならない expresses a requirement; I will distinguish it from something merely possible."],
    ["かねない", "かねない warns of a possible undesirable result. The ending changes how I should interpret the preceding action."],
    ["なお", "なお adds supplementary information. I will check whether it changes a condition relevant to the question."],
    ["だから", "だから connects a conclusion or consequence to earlier information. I will check both sides of that connection."]
  ];
  function hasSignal(text, signal) {
    if (signal === "なお") return /(?:^|[。！？\n])\s*なお[、，]/.test(text);
    if (signal === "一方") return /(?:^|[。！？\n])\s*一方(?:で|[、，])/.test(text);
    return text.includes(signal);
  }
  function kindOf(passage) {
    const category = passage.collection || passage.group;
    if (/lookup/.test(category) || passage.group === "lookup") return "lookup";
    if (/compare/.test(category) || passage.group === "compare") return "compare";
    if (passage.group === "grammar") return "grammar";
    if (/long/.test(category)) return "long";
    if (passage.collection === "short" || (passage.exercise && !passage.collection)) return "short";
    if (/medium/.test(category) || passage.blocks.length > 7) return "medium";
    return "short";
  }
  const methods = {
    short: {
      opening: "I will read the question first, then give this short passage one complete pass. I need to identify who is speaking, what changes, and what the question actually asks before looking for a matching choice.",
      reading: "I am keeping the speaker, main action, and sentence endings together. In a short passage, the last qualification can change the interpretation of the whole message.",
      stop: "I have read this section once. I will use the question to decide what needs a closer second look, rather than translate every word again."
    },
    medium: {
      opening: "I will skim the question prompts, then map the passage in small sections. I am looking for a change of position, an explanation, and a conclusion before doing question-specific rereads.",
      reading: "I am reading one section at a time and noting its job in the argument. I will not assume that an opening opinion or a quoted view is the writer's final position.",
      stop: "I can now leave this section with a rough map of its role. I will return to a smaller reading area when a question requires detail."
    },
    long: {
      opening: "I will inspect the questions before committing to a full word-by-word reading. My first pass will follow the argument in sections; later I will return to the specific example, reference, or claim each question asks about.",
      reading: "I am tracking how this section develops or qualifies the earlier discussion. I need a provisional map, not a memorized translation of every sentence.",
      stop: "I have enough of this section's role to continue. When I return, I will reread the relevant claim and its context instead of restarting the entire long passage."
    },
    compare: {
      opening: "I will skim the questions, then read the two accounts separately. I need to keep who says what distinct, and distinguish a shared topic from a genuinely shared opinion.",
      reading: "I am keeping this account's purpose and position separate from the other writer's. Similar vocabulary does not by itself establish agreement.",
      stop: "I will retain this account as its own position. The comparison comes after I have checked the other account on the same question."
    },
    lookup: {
      opening: "I will extract the question's requirements before searching this document. I will inspect headings and table labels first, then check the applicable rows, costs, dates, and exceptions rather than read every entry in order.",
      reading: "I am mapping where the rules and fields are. A table label tells me what a number measures; an adjacent note can restrict who may use that rate or service.",
      stop: "I know where to search. I will now match the question's requirements against the relevant entries and check any exception before comparing choices."
    },
    grammar: {
      opening: "I will identify the blanks in the questions, then read the surrounding passage once. A locally grammatical phrase still has to fit the reference, logical connection, and sentence ending.",
      reading: "I am following the sentence before and after each blank. I will preserve subjects, tense, negation, and the relation between clauses while keeping less important vocabulary approximate.",
      stop: "I have a rough map of the passage. I will return to each blank with both its immediate grammar and its connection to the surrounding sentences."
    }
  };
  function questionKind(passageKind, prompt) {
    if (passageKind === "grammar") return "grammar";
    if (/共通|AとB|ＡとＢ|A、B|両方|それぞれ/.test(prompt) && passageKind === "compare") return "compare";
    if (/いくら|最も安|安い|費用|何円|合計|料金/.test(prompt)) return "cost";
    if (passageKind === "lookup") return "conditions";
    if (/なぜ|理由|どうして/.test(prompt)) return "reason";
    if (/誰|だれ|何を指|何のこと|それとは|これとは|私のよう|というのは/.test(prompt)) return "reference";
    if (/何を言うため|何のため|例.*挙|例.*あげ|取り上げ/.test(prompt)) return "purpose";
    if (/筆者|言いたい|主張|考え.*合|題|タイトル/.test(prompt)) return "claim";
    if (/どういう|どのような意味|意味|とは/.test(prompt)) return "meaning";
    return "detail";
  }
  const questionMethods = {
    grammar: "I will read across the blank, checking what comes before and after it. Then I will compare the options for both the required form and the connection the surrounding passage needs.",
    compare: "I will check each account on the exact same issue. A statement supported by only one writer does not establish a shared view, and a proposed change is different from a description of the current situation.",
    cost: "I will identify the applicable category and eligibility rules before doing arithmetic. I need to include required extras and compare complete totals, not just the largest or smallest visible number.",
    conditions: "I will turn the request into separate conditions, then check the relevant rule or row for each one. A candidate has to satisfy all the required conditions; a footnote can rule out an otherwise attractive entry.",
    reason: "I will distinguish the event being explained from the reason for it. I need a cause that supports this specific result, not simply another true statement from the passage.",
    reference: "I will start at the referenced wording and read its surrounding sentences. I will try substituting a candidate referent, checking who or what it denotes and whether the following statement still makes sense.",
    purpose: "I will distinguish what the example describes from why the writer uses it. A correct description of an example can still miss the larger point it supports.",
    claim: "I will separate the writer's own evaluation from background, quoted opinions, and examples. I will check the conclusion and any qualification before treating a broad-sounding choice as the main message.",
    meaning: "I will paraphrase the wording in its local context before comparing choices. A familiar dictionary meaning alone may not explain what this expression does in this passage.",
    detail: "I will compare the question with the relevant statement and its neighboring context. I need to preserve who does what, the direction of the relationship, and any limit or negation."
  };
  function build(passages, bank, references = {}) {
    const frequency = new Map();
    for (const passage of passages) for (const [kind, segments] of passage.blocks) {
      for (const segment of kind === "table" ? segments.flat() : segments) if (Array.isArray(segment)) frequency.set(segment[0], (frequency.get(segment[0]) || 0) + 1);
    }
    return Object.fromEntries(passages.map(passage => {
      const questions = bank[passage.id] || passage.examQuestions || [];
      const kind = kindOf(passage);
      const method = methods[kind];
      const blocks = passage.blocks.map(([type, segments], index) => ({
        index, type, text: type === "table" ? segments.map(plain).join("") : plain(segments),
        vocabulary: (type === "table" ? segments.flat() : segments).filter(Array.isArray)
      }));
      const readable = blocks.filter(block => block.type !== "note" && block.text.trim());
      const sectionFor = index => {
        const heading = blocks.slice(0, index + 1).reverse().find(block => ["heading", "split"].includes(block.type));
        return heading ? "«" + clip(heading.text, 28) + "»" : "the passage";
      };
      const allText = blocks.map(block => normalize(block.text)).join("");
      const starts = [];
      let offset = 0;
      for (const block of blocks) { starts.push(offset); offset += normalize(block.text).length; }
      function proofBlocks(question) {
        const result = [];
        for (const quote of Array.isArray(question.evidence) ? question.evidence : [question.evidence]) {
          const text = normalize(quote || "");
          if (!text) continue;
          for (let at = allText.indexOf(text); at !== -1; at = allText.indexOf(text, at + text.length)) {
            for (const block of readable) if (starts[block.index] < at + text.length && starts[block.index] + normalize(block.text).length > at) result.push(block.index);
          }
        }
        return unique(result);
      }
      function similarity(block, text) {
        const target = normalize(text);
        let score = 0;
        for (const [word] of block.vocabulary) if (word.length > 1 && target.includes(normalize(word))) score += Math.min(word.length, 6) / Math.sqrt(frequency.get(word) || 1);
        const terms = unique(target.match(/[\p{Script=Han}]{2,}|[\p{Script=Katakana}ー]{3,}|\d+[年月日時分円歳人%]/gu) || []);
        for (const term of terms) if (normalize(block.text).includes(term)) score += Math.min(term.length, 6);
        return score;
      }
      function uncertainty(indices) {
        const words = indices.flatMap(index => blocks[index].vocabulary).filter(([word, kana, meaning]) =>
          word.length >= 2 && kana && meaning && !/proper name|surname|place name|person's name/i.test(meaning));
        words.sort((a, b) => (frequency.get(a[0]) || 1) - (frequency.get(b[0]) || 1) || b[0].length - a[0].length);
        if (words.length) {
          const [word, kana, meaning] = words[0];
          const note = blocks.find(block => block.type === "note" && /注/.test(block.text) && block.text.includes(word));
          return [word, note ? "Use the printed note" : "Check a vocabulary hint",
            "I am not certain about «" + word + "». The passage's vocabulary hint gives «" + kana + "» — " + meaning + ". I will use this as a working meaning, then return to the sentence and check its ending instead of looking up every unfamiliar expression."];
        }
        const text = indices.map(index => blocks[index].text).join("");
        const found = signals.find(([signal]) => hasSignal(text, signal));
        if (found) return [found[0], "Resolve the connection", found[1] + " I can keep less central wording approximate while I check that relationship."];
        const word = text.match(/[\p{Script=Han}]{2,6}|[\p{Script=Katakana}ー]{3,}/u)?.[0];
        return word ? [word, "Keep a provisional meaning", "I am not resolving every use of «" + word + "» immediately. I will follow the surrounding action and sentence ending, then return if a choice depends on its exact meaning. I am not treating a guess as a confirmed definition."] : null;
      }
      let firstPass = readable;
      if (kind === "lookup") {
        firstPass = readable.filter((block, i) => i === 0 || ["heading", "split"].includes(block.type) ||
          (block.text.length <= 70 && /^[①-⑳]|^【|^〈/.test(block.text)) ||
          (block.type === "table" && blocks[block.index - 1]?.type !== "table"));
        if (!firstPass.length) firstPass = readable.slice(0, 1);
      }
      const chunks = [];
      let chunk = [], size = 0;
      for (const block of firstPass) {
        if (chunk.length && (size + block.text.length > (kind === "short" ? 650 : 420) || ["heading", "split"].includes(block.type))) {
          chunks.push(chunk); chunk = []; size = 0;
        }
        chunk.push(block.index); size += block.text.length;
      }
      if (chunk.length) chunks.push(chunk);
      const reads = chunks.map((indices, i) => {
        const text = indices.map(index => blocks[index].text).join("");
        const links = signals.filter(([signal]) => hasSignal(text, signal)).slice(0, 2).map(([, explanation]) => explanation);
        const anchor = clip(blocks[indices[0]].text, 22);
        const location = kind === "compare" ? sectionFor(indices[0]) : kind === "lookup" ? "the document layout" : "section " + (i + 1);
        return {
          title: (kind === "lookup" ? "Map " : "Read ") + location + " · «" + anchor + "»",
          seconds: Math.max(15, Math.round(text.length / 4.5)), blocks: indices,
          read: "I am reading " + location + ", beginning «" + anchor + "», and stopping at this section's boundary before moving on.",
          think: method.reading + " " + (links.join(" ") || "This section begins «" + anchor + "». I will use the question to decide which details need a later close reading."),
          unknown: uncertainty(indices), decision: method.stop
        };
      });
      const plans = questions.map(question => {
        const type = questionKind(kind, question.prompt);
        const reference = references[passage.id]?.[question.number];
        const explicit = reference ? readable.filter(block => normalize(block.text).includes(normalize(reference))).map(block => block.index) : [];
        const blank = kind === "grammar" ? question.prompt.match(/[【［\[]\s*\d+\s*[】］\]]/)?.[0] : null;
        const blankBlocks = blank ? readable.filter(block => normalize(block.text).includes(normalize(blank))).map(block => block.index) : [];
        const scored = readable.map(block => ({index: block.index, score: similarity(block, question.prompt + " " + question.options.join(" "))})).filter(item => item.score > 0).sort((a, b) => b.score - a.score);
        const proof = proofBlocks(question);
        let targets = unique([...explicit, ...blankBlocks, ...scored.slice(0, kind === "lookup" ? 3 : 1).map(item => item.index), ...proof]);
        if (!targets.length) targets = readable.slice(-2).map(block => block.index);
        // Keep the named expression/blank connected to its surrounding claim.
        if (["reference", "meaning", "reason", "grammar"].includes(type)) {
          const anchors = [...explicit, ...blankBlocks];
          for (const index of anchors) {
            const position = readable.findIndex(block => block.index === index);
            if (position > 0) targets.push(readable[position - 1].index);
            if (position + 1 < readable.length) targets.push(readable[position + 1].index);
          }
        }
        if (kind === "compare") {
          // Read both voices on the issue, even if an existing short evidence
          // quote only names one half of the comparison.
          for (const section of unique(readable.map(block => sectionFor(block.index)))) {
            const candidates = readable.filter(block => sectionFor(block.index) === section);
            const heading = candidates.find(block => ["heading", "split"].includes(block.type));
            const best = candidates.filter(block => !["heading", "split"].includes(block.type)).sort((a, b) =>
              (similarity(b, question.prompt + " " + question.options.join(" ")) + (proof.includes(b.index) ? 10 : 0)) -
              (similarity(a, question.prompt + " " + question.options.join(" ")) + (proof.includes(a.index) ? 10 : 0)))[0];
            if (heading) targets.push(heading.index);
            if (best) targets.push(best.index);
          }
        }
        if (kind === "lookup") {
          const tableRows = readable.filter(block => block.type === "table");
          const optionTerms = unique(question.options.flatMap(option => normalize(option).match(/[\p{Script=Han}]{2,}|[\p{Script=Katakana}ー]{3,}|[A-Za-z][A-Za-z-]{2,}/gu) || []));
          targets.push(...tableRows.filter(block => question.options.some(option => normalize(option).length >= 2 && normalize(block.text).includes(normalize(option))) ||
            optionTerms.some(term => normalize(block.text).includes(term) && tableRows.filter(row => normalize(row.text).includes(term)).length <= Math.max(1, tableRows.length / 2))).map(block => block.index));
          if (question.table) {
            // Candidate facts cannot be evaluated from a single short evidence
            // quote: read the source eligibility/requirements sections too.
            for (const heading of readable.filter(block => ["heading", "split"].includes(block.type) && /条件|資格|対象/.test(block.text))) {
              targets.push(heading.index);
              for (let index = heading.index + 1; index < blocks.length && !["heading", "split"].includes(blocks[index].type); index++) {
                if (blocks[index].type !== "note") targets.push(index);
              }
            }
          }
          if (type === "cost") targets.push(...readable.filter(block => block.type === "table" || /円|料金|費用|未満|以下|以上|歳|割引|無料/.test(block.text)).map(block => block.index));
          for (const index of [...targets]) if (blocks[index].type === "table") {
            let header = index;
            while (header > 0 && blocks[header - 1].type === "table") header--;
            targets.push(header);
          }
        }
        targets = unique(targets);
        if (kind === "compare") targets.sort((a, b) => a - b);
        const area = targets.map(index => blocks[index].text).join("");
        const nearbySignal = signals.find(([signal]) => hasSignal(area, signal));
        return {
          number: question.number, type, blocks: targets,
          seconds: Math.max(20, Math.round(area.length / (kind === "lookup" ? 7 : 8))),
          read: "I am returning to " + (reference ? "«" + reference + "» and its context" : blank ? "«" + blank + "» and the surrounding sentences" : sectionFor(targets[0])) + ". My question is «" + question.prompt + "».",
          think: questionMethods[type] + (nearbySignal ? " " + nearbySignal[1] : ""),
          decision: kind === "lookup" ? "I will compare the complete set of requirements with each candidate, including the table labels and applicable notes. I will explain the actual rejection or selection as I inspect each option." : "I will now compare all four choices with this reading area, preserving the speaker, scope, and sentence ending. I will state the reason for keeping or rejecting each option.",
          review: "Option " + question.answer + " fits. " + question.explanation
        };
      });
      const route = kind === "lookup" ? "Question requirements → document headings and table labels → matching entries and exceptions → four choices → selected answer and evidence." :
        kind === "compare" ? "Question prompts → each account separately → both positions on the same issue → four choices → selected answer and evidence." :
        kind === "grammar" ? "Blank prompts → passage context → sentences around each blank → forms and logical connections → selected answer and evidence." :
        "Question prompts → passage sections in order → targeted rereads → four choices → selected answer and evidence.";
      return [passage.id, {
        strategy: kind, opening: method.opening, route, reads, questions: plans,
        recap: "For «" + passage.ja + "», I first " + (kind === "lookup" ? "mapped the document's headings and fields" : kind === "compare" ? "kept the two accounts separate" : "read the passage in manageable sections") +
          ", then returned to the reading areas needed by " + questions.map(question => "question " + question.number).join(", ") + ". " +
          (kind === "lookup" ? "The decisive work was matching conditions and checking the complete row or rule before comparing candidates. " : kind === "compare" ? "The decisive work was checking the same issue against both writers, rather than merging similar vocabulary into an assumed agreement. " : "The decisive work was relating each choice to a specific statement and its context, rather than choosing by a familiar word alone. ") +
          "I used a provisional meaning or a supplied hint where needed. The final choices and explanations were demonstrated by the simulation; watching has not recorded answers as your own."
      }];
    }));
  }
  return {build};
})();
