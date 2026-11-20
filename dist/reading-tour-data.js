"use strict";

// Source-grounded routes cover the complete library. The original four
// hand-authored Test 2 demonstrations remain as explicit overrides.
const READING_TOURS = {
  ...ReadingTourPlanner.build([...PASSAGES, ...PRACTICE, ...MEDIUM_PRACTICE, ...REMAINING_PRACTICE], STUDY_QUESTIONS, QuestionReferences.targets),
  "test-2-q11-1": {
    opening: "Three questions, six short paragraphs. I will map the disagreement first, then return to each question. Reading every unfamiliar noun twice would slow me down before I know what matters.",
    route: "Questions → paragraphs 1–2 → paragraphs 3–5 → final example → local questions → main claim.",
    reads: [
      {
        title: "Read the misunderstanding before accepting it", seconds: 50, blocks: [0, 1],
        read: "Read paragraphs 1–2, stopping after むしろ全く逆なのです. Do not go into the final example yet.",
        think: "I see つまり introducing a restatement and 誤解される warning that this is a misunderstanding. In the next paragraph, 私が言いたいことはそういうことではありません rejects that interpretation. I will keep two labels: other people's reading, and the writer's position. I have not found the positive position yet.",
        unknown: ["規範的価値観", "Infer and move on", "I might not know this phrase exactly. コントロール, 管理の強化, and 自由の幅を少なくする give enough context: this cluster is about restriction. The contrast matters more than translating each abstract noun."],
        decision: "Stop at the explicit reversal. Now read forward to find what the writer actually means."
      },
      {
        title: "Find the claim and notice the change of subject", seconds: 45, blocks: [2, 3, 4],
        read: "Read paragraphs 3–5 once. Pay attention to the subject of each statement about rules and freedom.",
        think: "The short paragraph looks important, but I still need its explanation. これさえ守れば uses さえ…ば: if just this condition is met. After 逆にいえば, I will check whether the writer changes the claim or simply restates it from another starting point.",
        unknown: ["保障する", "Check the key word if needed", "This verb sits inside the main claim. If I cannot infer it from 自由 and the next paragraph, I would use a vocabulary hint here. It means to guarantee or safeguard; this lookup is more valuable than resolving every noun in paragraph 1."],
        decision: "Keep a rough relationship between rules and freedom. Do not choose an answer from one repeated word alone."
      },
      {
        title: "Give the example one pass", seconds: 35, blocks: [5],
        read: "Read the last paragraph through its final sentence, once. Skip the source citation.",
        think: "This is a hypothetical case: one powerful person considers only personal gain. I will ask who benefits and who loses. The last sentence should tell me why the writer needed the example; I do not need to memorize all its wording.",
        unknown: ["ことになりかねません", "Resolve the ending", "かねない warns that an undesirable result could happen. Missing that ending could turn a warning into a recommendation. I can leave 総じて as roughly 'generally' and keep reading."],
        decision: "The structure is mapped. Return to the questions instead of restarting the passage."
      }
    ],
    questions: [
      {
        number: 60, blocks: [0, 1], seconds: 25,
        read: "Return only to paragraphs 1–2, around 角度のついた解釈 and the explanation that follows it.",
        think: "This asks what an interpretation means, not what the writer believes. I will use つまり and the next paragraph to paraphrase the interpretation before comparing choices. A choice can sound positive and still answer the wrong question.",
        decision: "Compare the direction of freedom in each choice. Do not confuse the misunderstanding with the writer's correction.",
        review: "Option 1 describes the restrictive interpretation. Option 2 borrows the writer's actual position, which is a tempting switch of viewpoint. I did not need an exact translation of 規範的価値観 to distinguish them."
      },
      {
        number: 61, blocks: [3, 4], seconds: 25,
        read: "Read the sentence before 逆にいえば and the sentence containing it. Two sentences are enough for the first check.",
        think: "A connector alone does not tell me the answer. I will identify what is being explained before and after it, keeping the two directions in order. I do not need the whole powerful-person example again.",
        decision: "Check the before → after sequence against the choices. A reversal of that sequence is easy to overlook.",
        review: "Option 2 keeps the order: rules are explained first, then freedom is explained as requiring rules. The connector changes the explanatory starting point; it does not introduce a new personal-versus-social contrast."
      },
      {
        number: 62, blocks: [2, 3, 5], seconds: 25,
        read: "Return to the short claim in paragraph 3 and its condition in paragraph 4. Use the final example only as a scope check.",
        think: "Now the question does ask for the writer's view. I will compare purpose and scope: who is the rule for, and what does it make possible? A choice about just one person may reuse passage vocabulary while narrowing the claim.",
        decision: "Choose a definition that fits both the main statement and the example, rather than the rejected opening interpretation.",
        review: "Option 3 treats rules as conditions enabling people's freedom. The repeated 多くの人 rules out protecting just one favored individual. The opening moral-control vocabulary belongs to the misunderstanding."
      }
    ],
    recap: "The opening was not the writer's position. We read its rejection before deciding what it meant, used only two sentences for the connector question, and revisited the example only to check scope. The useful lookup was in the main claim; most abstract opening vocabulary could remain approximate."
  },
  "test-2-q11-2": {
    opening: "The questions ask about the past, the brain's function, and the main message. I expect one contrast, one explanatory paragraph, and a conclusion. I will look for those jobs rather than try to learn all the brain vocabulary.",
    route: "Questions → opening contrast → brain paragraph → conclusion → separate fact from interpretation → check each answer.",
    reads: [
      {
        title: "Read both sides of the opening contrast", seconds: 55, blocks: [0, 1],
        read: "Read paragraphs 1–2. Do not stop at the end of paragraph 1: 一方で at the start of paragraph 2 changes the direction.",
        think: "The first paragraph says something cannot be changed. Before assuming that is the whole message, I will check exactly what the noun is. In paragraph 2, I see 認識 instead. I need a working distinction between the event and how someone understands it.",
        unknown: ["認識", "Check the contrast word", "This word is essential to the contrast. If I cannot distinguish it from 事実, I would check a hint: recognition or understanding. I can skip 甘美さ for now; that emotional description is not needed to identify the contrast."],
        decision: "Stop after paragraph 2 with a rough two-part map. Do not settle for 'the past changes' without asking what changes."
      },
      {
        title: "Read the brain paragraph for its action", seconds: 50, blocks: [2],
        read: "Read paragraph 3 through 指令を出すのである. Track what triggers the remembering, rather than every anatomical label.",
        think: "I recognize a comparison with a digital computer. The ending わけではない limits or rejects that comparison. The next sentence begins 重要な出来事が起こると; that condition and the quoted instruction may let me follow the mechanism without knowing the names of all the brain regions.",
        unknown: ["扁桃体・側頭連合野・海馬", "Use notes only if needed", "The printed notes explain these brain structures. For this question I can temporarily label them 'brain part A/B/C' and follow the instruction between them. I would consult a note if a choice depended on a specific structure."],
        decision: "Record trigger → action. Avoid spending the whole reading budget on scientific names."
      },
      {
        title: "Find what the writer wants us to do", seconds: 40, blocks: [3],
        read: "Read the final paragraph, especially the last two sentences. Leave the citation and technical notes unless they resolve a real obstacle.",
        think: "だからこそ links this paragraph to the brain explanation. I will distinguish an explanation about why a memory remains from advice about what to do with that memory now. The final 見直してみればよい sounds like a recommendation.",
        unknown: ["成熟したはずの「目」", "Infer the metaphor", "The preceding 体験を積み重ねた gives me a clue: the 'eyes' refer to a perspective shaped by later experience. I do not need a literal visual explanation."],
        decision: "I have reached a recommendation. Return to the questions, keeping it separate from the facts described earlier."
      }
    ],
    questions: [
      {
        number: 63, blocks: [0, 1], seconds: 25,
        read: "Compare 事実 in paragraph 1 with 認識 in paragraph 2. Read these two parts together.",
        think: "Some choices sound like summaries of just one paragraph. I need a choice that preserves the contrast without claiming that actual historical events are rewritten.",
        decision: "Test the nouns and the negation, not just the repeated verb 変える.",
        review: "Option 1 keeps both halves: facts cannot be changed, but our understanding can. The claim that nothing useful can be done stops too early, before 一方で."
      },
      {
        number: 64, blocks: [2], seconds: 25,
        read: "Return to paragraph 3, from 何でも…わけではない through the quoted instruction.",
        think: "This is a function question. I will compare 'every event', 'important events', and 'sorting events in order'. Those are different operations even if they all mention memory.",
        decision: "If one choice adds an ordering process, check whether the passage actually states it. The brain-region names are still not the deciding detail.",
        review: "Option 3 matches the instruction to remember important events. The text contrasts that selectivity with computer-like storage; it does not say every event is ranked or preserved."
      },
      {
        number: 65, blocks: [3], seconds: 25,
        read: "Reread only the last two sentences of the final paragraph first.",
        think: "This asks for the writer's message, so the recommendation is a better starting point than the technical explanation. I will be suspicious of a choice that reverses a one-way claim: remembering something can suggest value, but does forgetting prove it had none?",
        decision: "Check that the choice concerns revisiting a memory with today's perspective, and does not quietly change the facts themselves.",
        review: "Option 2 matches the closing recommendation. Option 1 makes an unsupported inference about forgotten experiences; option 4 blurs reinterpretation with changing what happened."
      }
    ],
    recap: "We read across 一方で before choosing a summary, followed the brain paragraph's condition and action without mastering its technical names, and started the main-message question at the conclusion. The key vocabulary cost was 認識, not every unfamiliar word."
  },
  "test-2-q11-3": {
    opening: "One question asks me to infer a second type, but the visible passage describes the first. I will not invent missing material. First I need a profile of the described type, then I can compare the proposed contrast.",
    route: "Questions → type description → teacher example → motivation paragraph → return to the inference question → check local evidence.",
    reads: [
      {
        title: "Build a rough profile of the first type", seconds: 50, blocks: [0, 2],
        read: "Read the opening and the first type-description paragraph. The 中略 marker is an omission, not an extra paragraph to reconstruct.",
        think: "I can recognize マルチタスク. The school example may explain the less familiar 満遍なく. I will hold a provisional profile instead of choosing the second type immediately. The final sentence uses 裏を返すと to recast the same trait.",
        unknown: ["満遍なく・内申点", "Infer one; skip one", "全科目 and the English-derived マルチ help me infer 'across the board'. 内申点 has a printed note, but I do not need its exact school-system meaning to see the broad-versus-concentrated contrast."],
        decision: "Keep the second-type question open until I have read the motivation paragraph too."
      },
      {
        title: "Separate a hypothetical teacher from the claimed advantage", seconds: 55, blocks: [3],
        read: "Read the teacher paragraph once, including both the もし sentence and the following からこそ sentence.",
        think: "The writer calls something that sounds negative a 才能. I should not impose my usual belief that concentration is always good. もし…だったら introduces a hypothetical teacher; the following sentence gives the ability the writer is actually praising.",
        unknown: ["集中力がないからこそ", "Resolve the grammar", "からこそ emphasizes a cause: precisely because of that. Ignoring ない would reverse the teacher example. I can leave some of the surrounding wording approximate and still track this contrast."],
        decision: "Stop after understanding the example's job. I do not need to memorize all 40 students or turn this into advice from outside the text."
      },
      {
        title: "Read what makes this type act", seconds: 50, blocks: [4],
        read: "Read the final paragraph through 動きます. Look for its judgment criterion and the practical consequence.",
        think: "損か得か spells out the criterion. しかし recasts disliking waste; ですから introduces the kinds of methods this child likes. I will connect these sentences before deciding what kind of study advice follows.",
        unknown: ["損得・合理化", "Check only if the chain breaks", "損か得か and 無駄 offer context for loss/gain and avoiding waste. If 合理化 is still opaque, the nearby 方法論, やり方, and スケジュール let me keep the provisional idea of making a task efficient."],
        decision: "Now I have enough of the first type to return to the inference question. Do not assume a specific second profile was explicitly stated."
      }
    ],
    questions: [
      {
        number: 66, blocks: [2, 4], seconds: 30,
        read: "Check the first type's broad ability in its description, then its gain-and-methods motivation in the last paragraph.",
        think: "This is inference by contrast. I will first identify choices that merely repeat traits of the first type. The remaining candidate still needs to offer a plausible contrasting profile; it is not a direct quotation from an unseen second section.",
        decision: "Use both paragraphs before choosing. Avoid claiming certainty about omitted text.",
        review: "Option 1 is the best inferred contrast: deep concentration on preferred interests. Broad competence, gain-based motivation, and planning are already attributed to the first type, so options 2–4 do not supply that contrast."
      },
      {
        number: 67, blocks: [3], seconds: 25,
        read: "Return to the もし sentence and the sentence immediately after it in the teacher example.",
        think: "A tempting choice may copy the hypothetical difficulty as though it were the writer's description of the strength. I will check the condition, the negation, and the conclusion separately.",
        decision: "Compare the choices with what the example demonstrates, not with what I normally think makes a good teacher.",
        review: "Option 2 captures the wide awareness attributed to dispersed attention. Option 1 treats the hypothetical narrow focus as the passage's actual point; option 4 confuses attending to many children with concentration on a single object."
      },
      {
        number: 68, blocks: [4], seconds: 25,
        read: "Reread the final paragraph from 無駄が嫌い through the list of methods and the final condition for acting.",
        think: "The question asks how to motivate study, but the passage describes a general preference. I need to apply that preference carefully. Several choices might be useful in real life; only one needs to be supported by this text.",
        decision: "Look for a method that follows the stated preference, rather than adding an attractive but unstated teaching technique.",
        review: "Option 4 applies the stated preference for efficient methods. A progress graph could be helpful in practice, but that is outside the reasoning the passage supplies."
      }
    ],
    recap: "We postponed the inference question until the entire first-type profile was visible. The decisive reread was around もし and からこそ in the teacher example, then the efficiency chain at the end. Unfamiliar school vocabulary could wait; negation and cause could not."
  },
  "test-2-q13": {
    opening: "This is long enough that a word-by-word first pass could eat the whole session. The questions ask why an example is used, what 楽 means for this writer, and what 私のように refers to. I will map the argument, then do short local rereads.",
    route: "Questions → frame and literal glasses → bridge to society → writer's evaluation → closing stance → question-specific rereads.",
    reads: [
      {
        title: "Read the frame and the literal example", seconds: 55, blocks: [0, 2, 3],
        read: "Read the first paragraph, then the two paragraphs introducing the glasses and the experiment. Stop before とくに子どもには.",
        think: "The opening says this is a way of discussing how people see and think. For now, the glasses are literal: they reverse the view, and people can adapt. I will not assume that the experiment itself is the writer's final point.",
        unknown: ["試論・知覚・認知", "Keep a rough category", "I can treat 試論 as an exploratory discussion. 実験道具 and the surrounding sentences tell me the other nouns concern perception. The exact scientific distinction between them is not necessary yet."],
        decision: "Stop when I can state what the example does physically. Now find the bridge from that example to the opening topic."
      },
      {
        title: "Follow the move from glasses to society", seconds: 55, blocks: [4, 5],
        read: "Read the children-and-society paragraph and the next paragraph about wearing glasses. Slow down at でも and そのほうがいい.",
        think: "The vocabulary shifts from a laboratory tool to 社会 and 世の中. A possible view is presented as それでもいいじゃないか, but でも should make me wait before assigning that view to the writer. Then I will look for an explicit evaluation rather than assume adaptation means approval.",
        unknown: ["裸眼", "Use the printed note", "This word is central to a contrast about wearing glasses. The note at the bottom defines eyes without glasses or contact lenses. I would spend a short lookup here instead of guessing through the main evaluation."],
        decision: "Keep the literal example and the social claim separate. Remember where the writer evaluates them; it may help with the 楽 question."
      },
      {
        title: "Read the social point, not every metaphor twice", seconds: 50, blocks: [6, 7],
        read: "Read the paragraphs beginning 偏見 and 多数の意見. The latter is one long sentence; follow it through its final predicate.",
        think: "色メガネ is introduced as a way to describe biased seeing. The next sentence extends the metaphor. In the long 多数の意見 sentence, I will identify the condition before attaching it to the conclusion; stopping halfway would leave me with only a list of phrases.",
        unknown: ["からといって・としたら", "Track the relationship", "からといって here introduces a reason people may rely on; それが当たり前だと思って見ているとしたら asks us to suppose that they treat it as normal. I should not automatically attach the textbook pattern からといって…とは限らない when that ending is not present."],
        decision: "I now have a candidate explanation for why the glasses example was used. Keep it provisional until I have checked the ending."
      },
      {
        title: "Finish the stance and locate the reference", seconds: 50, blocks: [8, 9, 10],
        read: "Read the last three main paragraphs once. Note 楽, the turn at ただ, and 私のように in the final paragraph. Skip the citation.",
        think: "The writer imagines an objection, then says how he has dealt with majority opinion. I will not equate following the majority in practice with approving the present situation. At 私のように, I need to look backward for a specific thought rather than summarize the writer's whole personality.",
        unknown: ["いちおうは・具合が悪い", "Use the nearby contrast", "いちおうは qualifies the writer's conformity. ただ marks a reservation; 具合が悪い here concerns the state of affairs, not a literal illness. That qualification may matter more than an exact translation of the imagined objection."],
        decision: "The first pass is finished. Do not restart from the beginning; each question now has a smaller search area."
      }
    ],
    questions: [
      {
        number: 71, blocks: [0, 4, 6, 7], seconds: 35,
        read: "Check the opening frame, the bridge to society, and the paragraph beginning 多数の意見. Do not reread every detail of the experiment.",
        think: "何を言うために asks the purpose of using the example. A fact about how the glasses work may be true and still not answer that purpose. I will ask which choice explains the move from literal adaptation to social acceptance.",
        decision: "Compare the role of each choice in the argument: setup, supporting detail, or the point those details lead toward.",
        review: "Option 4 explains the social point: majority acceptance can make a distorted situation seem normal. Options 1–3 describe stages of the physical example, rather than why the writer uses it in this argument."
      },
      {
        number: 72, blocks: [8, 5], seconds: 30,
        read: "Start at 楽 near the end. Then return to the earlier paragraph containing そのほうがいい. This is a deliberate backward jump.",
        think: "The immediate sentence does not fully define what this writer finds easier. I will connect it with the earlier explicit preference and its reason. I need the writer's criterion, rather than what the majority might find comfortable.",
        decision: "Check whether each choice describes merely getting accustomed to the glasses or the writer's preferred way of seeing.",
        review: "Option 3 matches the earlier preference for seeing directly with 裸眼, without the device or the distorted perspective. Becoming used to the glasses is something the experiment shows is possible, not the preference expressed here."
      },
      {
        number: 73, blocks: [10, 9], seconds: 25,
        read: "Start with 私のように思っている in the last paragraph, then return one paragraph to the sentence beginning ただ.",
        think: "The nearest preceding statement about conformity is qualified by a later reservation. I will test which thought the final paragraph can sensibly share with readers who found it hard to voice an opinion.",
        decision: "Try substituting a short version of each choice into 私のように思っている. Keep the one that fits the specific reservation and the following sentence.",
        review: "Option 2 refers to feeling that society as it stands is unsatisfactory. The writer's partial conformity is background; the ただ sentence supplies the concern that some readers may share."
      }
    ],
    recap: "We gave the physical example one pass, slowed at the bridge to society, and saved detailed comparison for the questions. Q71 required the argument's purpose; Q72 required a backward jump to an earlier evaluation; Q73 required only a local reference check. The useful lookup was 裸眼. Repeatedly translating the experiment would have added time without answering those three different jobs."
  }
};
