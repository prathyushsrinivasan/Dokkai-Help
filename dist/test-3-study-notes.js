"use strict";

// Original study notes: pattern, four [reason, usage, Japanese, English] choices,
// and (for sentence-order questions) the complete source sentence and slot order.
// Examples of real or corrected forms never teach an invented distractor as a word.
const TEST3_STUDY_NOTES = {
  1: ["処置＝しょち: treatment or measures taken. 応急処置 means first aid. Neither syllable is voiced, and しょ has no long vowel.", [
    ["しょうち adds a long vowel that is not in 処置. It can read 承知, a different word.","Use 承知しました for a polite acknowledgment that you understand.","集合時間の変更を承知しました。","I understand the change in meeting time."],
    ["しょうじ both lengthens しょ and voices ち. It does not read 処置.","しょうじ is the reading of 障子, a traditional sliding paper screen.","障子を開けると庭が見えました。","When I opened the sliding screen, I could see the garden."],
    ["しょち is correct. 応急処置 is the treatment given before going to hospital.","Use 処置をする for taking appropriate measures or administering treatment.","けがをした人に応急処置をしました。","We gave first aid to the injured person."],
    ["しょじ has the right vowel length but incorrectly voices the second syllable.","しょじ reads 所持, possession; it is different from 処置.","身分証明書を所持しています。","I have identification with me."]
  ]],
  2: ["余る＝あまる: be left over or exceed what is needed. 余った＋noun describes the remaining surplus.", [
    ["うつった reads 移った or related verbs, not 余った. It concerns moving or transmission.","Use 新しい家に移る for moving to a new home.","先月、新しい家に移りました。","I moved to a new house last month."],
    ["のこった reads 残った. It is related in meaning, but the question asks for 余った's reading.","Use 残る for remaining; 余る particularly suggests more than is needed.","机の上に本が残っています。","A book remains on the desk."],
    ["まわった reads 回った, meaning went around or turned. It is not the reading of 余った.","Use 町を回る for going around a town.","自転車で町を回りました。","I went around the town by bicycle."],
    ["あまった is correct. The sweets left over were shared among everyone.","Use 時間・お金・食べ物が余る for a surplus of time, money, or food.","時間が余ったので散歩しました。","I went for a walk because I had time left over."]
  ]],
  3: ["流域＝りゅういき: a river basin. Keep the long vowel in りゅう and the reading いき for 域.", [
    ["りゅういき is correct. Ancient civilizations arose in the basins of major rivers.","Use 川の流域 for the area drained by a river and its tributaries.","この川の流域には多くの町があります。","There are many towns in this river basin."],
    ["りゅいき shortens 流 incorrectly. The first part must be りゅう.","流 also has the long reading りゅう in 流行（りゅうこう）.","今年の流行を調べました。","I looked into this year's trends."],
    ["りゅうえき changes 域 from いき to えき, so it does not read 流域.","Compare 地域（ちいき）, region, where 域 also has the reading いき.","この地域は雨が多いです。","This region gets a lot of rain."],
    ["りゅえき has both the wrong vowel length and the wrong reading of 域.","Learn 流域 as りゅう＋いき; keep it distinct from 液（えき）.","液体を別の容器に入れました。","I put the liquid into another container."]
  ]],
  4: ["手先＝てさき: the fingers or skill with one's hands. 手先が器用 means manually dexterous, a quality needed by surgeons and dentists.", [
    ["しゅさき mixes an on-reading of 手 with さき. 手先 uses the kun-reading て.","手 is しゅ in 手術（しゅじゅつ）, an operation.","来週、手術を受けます。","I will have an operation next week."],
    ["しゅせん uses on-readings that do not form the established word 手先.","Learn the complete compound; 先 can be せん in 先生（せんせい）.","先生に質問しました。","I asked the teacher a question."],
    ["てさき is correct. The sentence describes fine manual skill.","Use 手先が器用／不器用 for good or poor dexterity.","姉は手先が器用で、服を作れます。","My older sister is good with her hands and can make clothes."],
    ["てせん begins correctly, but 先 must be さき in 手先.","先 alone can also be さき, meaning the tip, end, or point ahead.","鉛筆の先が折れました。","The tip of the pencil broke."]
  ]],
  5: ["実現＝じつげん: realization. 夢を実現させる means make a dream come true; keep じつ and the voiced げん.", [
    ["じつげん is correct. The effort is aimed at making the dream a reality.","Use 実現する for becoming real and 実現させる for bringing something about.","長年の夢が実現しました。","My long-held dream came true."],
    ["じっげん incorrectly turns つ into a small stop. 実現 keeps the full つ sound.","Compare 実験（じっけん）, where the sound does change before けん.","理科の授業で実験しました。","We did an experiment in science class."],
    ["じつけん fails to voice 現. The required second half is げん.","現 is also げん in 現実（げんじつ）, reality.","現実をよく見てください。","Please take a good look at reality."],
    ["しつけん removes voicing from both parts and does not read 実現.","Memorize 実現（じつげん）beside 実際（じっさい）, actually.","実際に使ってみました。","I tried using it in practice."]
  ]],
  6: ["豊か＝ゆたか: abundant, rich, or plentiful. 豊かな自然 describes rich natural surroundings; the ending is かな after 豊.", [
    ["富かな is not the spelling of ゆたかな. 富 belongs in 富む, meaning to be rich in something.","Use 変化に富む for something rich in variety.","変化に富んだ景色を楽しみました。","I enjoyed the varied scenery."],
    ["豊かな is correct. The hometown still has abundant natural surroundings.","Use 豊かな＋noun for abundance, such as 豊かな自然 or 豊かな生活.","この島には豊かな自然があります。","This island has abundant natural beauty."],
    ["基かな does not spell ゆたかな. 基 concerns a basis or foundation.","Use 基本（きほん）for the basics of a subject or skill.","まず基本を覚えましょう。","Let us learn the basics first."],
    ["恵かな is not the required spelling. 恵 appears in 恵まれる, to be blessed with something.","Use 自然に恵まれた for a place blessed with natural surroundings.","自然に恵まれた町で育ちました。","I grew up in a town blessed with nature."]
  ]],
  7: ["汚染＝おせん: pollution or contamination. 汚 means dirty and 染 relates to staining; 環境汚染 is environmental pollution.", [
    ["氾染 uses 氾 rather than 汚, so it does not spell pollution.","氾 appears in 氾濫（はんらん）, a river overflowing.","大雨で川が氾濫しました。","The river overflowed because of heavy rain."],
    ["氾泉 has neither of the characters needed for 汚染.","泉（いずみ）means a spring; it does not mean contamination.","山の中に小さな泉があります。","There is a small spring in the mountains."],
    ["汚染 is correct. Environmental pollution is the problem being discussed.","Use 水質汚染 or 大気汚染 for water or air pollution.","川の汚染を防ぐ必要があります。","We need to prevent pollution of the river."],
    ["汚泉 starts correctly but replaces 染 with 泉. The word needs the staining-related character 染.","染 appears in 染める（そめる）, to dye something.","布を青く染めました。","I dyed the cloth blue."]
  ]],
  8: ["断る＝ことわる: refuse or decline. お断りします politely states that something, here entry without an invitation, will be refused.", [
    ["断り is correct. 入場をお断りします is a formal refusal of entry.","Use お＋verb stem＋します for polite or humble phrasing in appropriate contexts.","招待を丁寧にお断りしました。","I politely declined the invitation."],
    ["頼り is たより, not ことわり. It refers to reliance, the opposite direction of meaning from refusing.","Use 人を頼りにする for depending on someone.","困ったときは姉を頼りにしています。","I rely on my older sister when I have trouble."],
    ["誤り is あやまり, an error. It does not spell the refusal expression.","Use 誤りを直す for correcting an error.","文章の誤りを直しました。","I corrected the errors in the text."],
    ["絶り is not the standard spelling of ことわり. 絶 is used in verbs about cutting off or ceasing.","Use 関係を絶つ（たつ）for cutting off a relationship.","その会社との関係を絶ちました。","We cut ties with that company."]
  ]],
  9: ["改札＝かいさつ: ticket inspection. 改札口 is the ticket gate at a station, a common meeting point.", [
    ["開札 is not the spelling of a station ticket gate. 開 belongs to words about opening.","Use 開く（ひらく）or 開ける（あける）for opening something.","店のドアを開けました。","I opened the shop door."],
    ["回札 does not spell 改札. 回 concerns turning or occurrences rather than ticket inspection.","Use 一回（いっかい）for one occurrence or one time.","この映画を一回見ました。","I have seen this film once."],
    ["改札 is correct. 改札口で待ち合わせる means to meet at the ticket gate.","Remember 改札口 as a station word and 改札を通る for passing through a gate.","駅の改札口で会いましょう。","Let us meet at the station ticket gate."],
    ["解札 is not the required spelling. 解 is used in words about solving or explaining.","Use 解答（かいとう）for an answer to a question or problem.","解答を確認しました。","I checked the answers."]
  ]],
  10: ["保存＝ほぞん: preservation or saving. データを保存する means save data; 保 and 存 together express keeping something in existence.", [
    ["伴在 does not spell 保存. 伴 has to do with accompanying something.","Use 伴う（ともなう）for something that goes with or entails something else.","責任を伴う仕事です。","It is work that carries responsibility."],
    ["捕在 does not spell saving data. 捕 relates to catching, and 在 is not 存.","Use 捕まえる（つかまえる）for catching a person or animal.","猫を優しく捕まえました。","I gently caught the cat."],
    ["補存 has the correct second character but 補 means supplement; 保存 needs 保.","Use 補う（おぎなう）for making up for a shortage.","不足している知識を補います。","I will make up for the gaps in my knowledge."],
    ["保存 is correct. The data is being saved to a USB memory device.","Use 上書き保存 for saving over a file and 保存先 for the save location.","作業が終わったらデータを保存します。","I save the data when I finish working."]
  ]],
  11: ["次世代＝じせだい: the next generation. 次 marks the next group in sequence, whose young people will shape the country's future.", [
    ["後 means after or later, but 後世代 is not the usual word for the next generation here.","Use 後世（こうせい）for later generations or posterity.","この文化を後世に伝えたいです。","I want to pass this culture on to future generations."],
    ["末 means the end or final part. 末世代 does not form the intended next-generation expression.","Use 月末（げつまつ）for the end of the month.","月末までに支払います。","I will pay by the end of the month."],
    ["来 marks coming in words such as 来年, but 来世代 is not the fixed expression here.","Use 来年度（らいねんど）for the next fiscal or academic year.","来年度の計画を立てています。","We are making plans for next year."],
    ["次 is correct. 次世代の若者 are the young people of the coming generation.","Use 次世代 for people or technology succeeding the current generation.","次世代のリーダーを育てます。","We will train the next generation of leaders."]
  ]],
  12: ["超＋noun＝beyond the ordinary level. 超高層ビル means a skyscraper, emphasizing height beyond an ordinary high-rise building.", [
    ["激 means intense in some compounds, but 激高層 is not the standard building description.","Use 激増（げきぞう）for a sharp increase.","利用者が激増しました。","The number of users increased sharply."],
    ["超 is correct. 超高層 is the established expression for exceptionally tall buildings.","Use 超高層ビル for skyscrapers and 超満員 for being packed beyond normal capacity.","駅前に超高層ビルが建ちました。","A skyscraper was built in front of the station."],
    ["特 means special, but 特高層 does not form the normal compound for skyscrapers.","Use 特別（とくべつ）for something special or exceptional.","特別な許可が必要です。","Special permission is required."],
    ["越 means cross or exceed as a verb, but 越高層 is not the required prefix construction.","Use 越える（こえる）for going beyond a boundary or level.","気温が三十度を越えました。","The temperature exceeded thirty degrees."]
  ]],
  13: ["危険性＝きけんせい: a risk or possibility of danger. ～性 forms a noun for a property or potential; 危険性がある means there is a risk.", [
    ["性 is correct. The sentence describes the risk that wild boars may harm people.","Use 可能性 or 危険性 for a possibility or risk.","大雨で川があふれる危険性があります。","There is a risk that the river will overflow in heavy rain."],
    ["的 forms adjectives in many words, but 危険的 is not the usual form and cannot name the risk here.","Use 危険な＋noun; 危険 is already a な-adjective.","ここは危険な場所です。","This is a dangerous place."],
    ["事 means a matter or event, but 危険事 is not the standard noun required in this sentence.","Use 出来事（できごと）for an event or occurrence.","今日の出来事を日記に書きました。","I wrote about today's events in my diary."],
    ["味 can express a flavor or quality, but 危険味 is not the established expression for a risk.","Use 興味（きょうみ）for interest and 苦味（にがみ）for bitterness.","この野菜には少し苦味があります。","This vegetable has a slightly bitter taste."]
  ]],
  14: ["N沿い＝along N, following its side or course. 川沿いの道 means a road running alongside a river; 沿い becomes ぞい in the compound.", [
    ["合い can form compounds about interaction, but 川合い does not mean along the river.","Use 話し合い for discussion between people.","話し合いで問題を解決しました。","We resolved the problem through discussion."],
    ["付き means attached or included. 川付き would not describe the road's course alongside a river.","Use 朝食付き for accommodation with breakfast included.","朝食付きの部屋を予約しました。","I booked a room with breakfast included."],
    ["流れ means a flow, but 川流れの道 is not the normal expression for a riverside road.","Use 川の流れ for the flow of a river.","川の流れが速いです。","The river's current is fast."],
    ["沿い is correct. The road follows the river toward the town.","Use 川沿い, 海沿い, or 道路沿い for locations along a river, coast, or road.","川沿いを散歩しました。","I took a walk along the river."]
  ]],
  15: ["機能的＝きのうてき: functional or practical. The ending じゃない needs an adjectival predicate, and 的 turns 機能 into the required な-adjective.", [
    ["的 is correct. 機能的じゃない means not functional, despite the good design.","Use 機能的な＋noun to praise practical, usable design.","機能的な家具を選びました。","I chose functional furniture."],
    ["性 makes 機能性, functionality, a noun. 機能性じゃない would mean not functionality rather than not functional.","Use 機能性が高い or 機能性がない to evaluate functionality.","このかばんは機能性が高いです。","This bag is highly functional."],
    ["力 means ability or power. 機能力 is not the intended adjective for a practical product.","Use 能力（のうりょく）for a person's ability.","仕事で能力を発揮しました。","I demonstrated my ability at work."],
    ["体 can identify a body or form, but 機能体 does not describe something as functional here.","Use 全体（ぜんたい）for a whole or entirety.","全体の形を確認しました。","I checked the overall shape."]
  ]],
  16: ["知識を吸収する＝absorb knowledge. Choose the word for taking new learning in, rather than accommodating people, collecting scattered things, or breathing.", [
    ["収容 means accommodate or hold people or objects in a facility. It does not normally take 知識 as its object.","Use 人を収容する for accommodating people in a building or shelter.","この会場は千人を収容できます。","This venue can accommodate one thousand people."],
    ["収拾 means gather up scattered things or bring disorder under control, rather than learn new knowledge.","Use 混乱を収拾する for bringing confusion under control.","担当者が混乱を収拾しました。","The person in charge brought the confusion under control."],
    ["吸収 is correct. It figuratively describes taking in knowledge while young.","Use 知識を吸収する for learning; the same verb describes a sponge absorbing water.","新しい知識をどんどん吸収しています。","I am absorbing more and more new knowledge."],
    ["呼吸 means breathing. 知識を呼吸する is not the natural expression for learning.","Use 深く呼吸する or 深呼吸する for taking a deep breath.","緊張したので深く呼吸しました。","I took a deep breath because I was nervous."]
  ]],
  17: ["用心する＝take precautions or be on guard. The goal is to prevent a burglar entering while the home is unoccupied.", [
    ["用心 is correct. It describes taking care to avoid the danger of burglary.","Use Nに用心する for guarding against a particular risk.","留守中の盗難に用心してください。","Please take precautions against theft while you are away."],
    ["注目 means attention to something noteworthy. It does not itself mean take preventive precautions.","Use 人・物に注目する for paying particular attention to them.","新しい選手に注目しています。","I am paying attention to the new player."],
    ["目印 is a landmark or identifying mark. 目印しましょう is not the needed preventive action.","Use Nを目印にする for using something as a landmark.","赤い看板を目印にしてください。","Please use the red sign as a landmark."],
    ["閉鎖 means closing a facility or route. It is not the usual expression for securing your home while away.","Use 入口を閉鎖する for closing off an entrance.","工事のため入口を閉鎖しています。","The entrance is closed for construction."]
  ]],
  18: ["時間をつぶす＝pass time while waiting. The early arrival leaves spare time, which the speaker spends browsing in a bookshop.", [
    ["やぶる means tear or break a rule. 時間をやぶる is not the expression for passing spare time.","Use 約束を破る for breaking a promise.","約束を破ってはいけません。","You must not break your promise."],
    ["くずす means break down, disturb, or change into smaller units. 時間をくずす does not mean pass time.","Use 予定を崩す for disrupting plans or 体調を崩す for falling ill.","忙しくて体調を崩しました。","I became unwell because I was so busy."],
    ["ころす resembles English 'kill time,' but 時間をころす is not the standard Japanese idiom required here.","Use 時間をつぶす as a whole expression rather than translating an English idiom literally.","駅で時間をつぶしました。","I passed some time at the station."],
    ["つぶす is correct. A bookshop is a natural place to pass time before an appointment.","Use 待ち時間をつぶす or 時間をつぶす for occupying otherwise spare time.","喫茶店で一時間つぶしました。","I passed an hour at a cafe."]
  ]],
  19: ["検索＝けんさく: search for information in an organized collection, especially online or in a database. The internet is the decisive clue.", [
    ["検査 means inspect or test the condition of something, rather than look up information online.","Use 機械を検査する or 健康の検査 for equipment or health checks.","出発前に車を検査しました。","We inspected the car before departure."],
    ["検索 is correct. インターネットで検索する means search for information online.","Use 言葉を検索する for entering a word as a search term.","知らない言葉をネットで検索しました。","I searched online for a word I did not know."],
    ["探索 means exploration or searching out something unknown. It is less specific than 検索 for an ordinary online lookup.","Use 周辺を探索する for exploring the surrounding area.","研究者が洞窟を探索しました。","The researchers explored the cave."],
    ["捜索 means a search for a missing person or object, often conducted by authorities.","Use 行方不明者を捜索する for searching for a missing person.","警察が行方不明者を捜索しています。","The police are searching for the missing person."]
  ]],
  20: ["Nに差し支える＝interfere with or adversely affect N. Drinking becomes a problem if it impairs work.", [
    ["差しせまる means become imminent or pressing. It does not describe alcohol interfering with work.","Use 期限が差し迫る when a deadline is approaching urgently.","提出の期限が差し迫っています。","The submission deadline is fast approaching."],
    ["差し入れる means put something in or deliver a gift or refreshments. It does not mean impair something.","Use お菓子を差し入れる for bringing snacks to support people working.","友達に飲み物を差し入れました。","I brought my friends some drinks."],
    ["差し支える is correct. The concern is drinking to an extent that interferes with work.","Use 生活・仕事・予定に差し支える for causing practical interference.","明日の仕事に差し支えるので早く寝ます。","I will go to bed early so it does not affect tomorrow's work."],
    ["差し込む means insert something, or shine in for light. It does not express adverse effects on work.","Use カードを差し込む for inserting a card into a machine.","機械にカードを差し込みました。","I inserted the card into the machine."]
  ]],
  21: ["Nに面している＝face or overlook N. It describes a room or building's fixed orientation; facing the tracks explains the train noise.", [
    ["当たっている means hit, touch, or be correct depending on context. It does not naturally describe a room facing railway tracks.","Use 日が当たる for a place receiving sunlight.","この部屋はよく日が当たります。","This room gets plenty of sunlight."],
    ["向かっている can describe moving or pointing toward something. 面している is the natural architectural description here.","Use 駅に向かっている when someone is on their way to the station.","今、駅に向かっています。","I am on my way to the station now."],
    ["つき当たっている means reach or run into an endpoint. A room does not terminate at the tracks in the intended description.","Use 道が壁に突き当たる for a road ending at a wall.","この道は川に突き当たっています。","This road ends at the river."],
    ["面している is correct. The room directly faces the railway, explaining the loud noise.","Use 海・道路・公園に面した部屋 for a room facing the sea, road, or park.","海に面した部屋を予約しました。","I booked a room facing the sea."]
  ]],
  22: ["うとうとする＝doze. Lack of sleep leads to light, unintended sleep on the train; the other expressions describe different states or behavior.", [
    ["くたくた means exhausted or worn out. It is usually くたくただ, rather than くたくたする in this construction.","Use くたくたになる for becoming completely tired.","一日歩いてくたくたになりました。","I was exhausted after walking all day."],
    ["うとうと is correct. It describes briefly falling into light sleep.","Use うとうとする for dozing, often while sitting or listening.","授業中にうとうとしてしまいました。","I accidentally dozed off during class."],
    ["くどくど means repetitively or long-windedly. It normally modifies speaking or explaining, not sleeping.","Use くどくど説明する for giving an unnecessarily repetitive explanation.","同じことをくどくど言わないでください。","Please do not keep going on about the same thing."],
    ["うろうろ means wander around without a clear purpose. It does not describe a sleepy passenger dozing.","Use うろうろする for walking around aimlessly or indecisively.","道に迷って駅の周りをうろうろしました。","I got lost and wandered around the station."]
  ]],
  23: ["支度＝したく: preparation or getting ready. It can concern clothing, meals, or leaving home; it is broader than cooking or cleaning alone.", [
    ["掃除 means cleaning. Cleaning can be part of preparation, but is not the meaning of 支度 itself.","Use 部屋を掃除する for cleaning a room.","朝、部屋を掃除しました。","I cleaned my room in the morning."],
    ["準備 is correct. It is the broad equivalent of 支度, getting ready for something.","Use 準備をする and 支度をする for preparing; 支度 is common in everyday routines.","出かける準備をしています。","I am getting ready to go out."],
    ["料理 means cooking. 食事の支度 can involve cooking, but no meal is specified in the prompt.","Use 料理をする for the particular activity of preparing food.","週末は家で料理をします。","I cook at home on weekends."],
    ["後片付け means tidying up afterward. 支度 generally prepares for what is about to happen.","Use 食事の後片付け for clearing up after a meal.","食事の後片付けを手伝いました。","I helped clear up after the meal."]
  ]],
  24: ["評判の店＝a much-talked-about shop, often with a good reputation. 評判 concerns what people say; it does not necessarily specify sales or opening date.", [
    ["よく売れている means selling well. Good sales may accompany a reputation, but are not the meaning of 評判.","Use よく売れる for a product that sells in large numbers.","この本はよく売れています。","This book is selling well."],
    ["新しくできた means newly opened or built. A shop can be well known regardless of its age.","Use 新しくできた店 for a shop that has recently opened.","駅前に新しくできた店に行きました。","I went to the shop that recently opened by the station."],
    ["よく話題になる is correct. It captures a shop being widely discussed.","Use 話題になる for attracting attention and becoming a topic of conversation.","その映画はよく話題になります。","That film often comes up in conversation."],
    ["問題がある means has problems. 評判 alone in this expression does not mean a bad reputation.","Use 評判が悪い to explicitly describe a poor reputation.","あの店はサービスの評判が悪いです。","That shop has a poor reputation for service."]
  ]],
  25: ["原価＝げんか: the cost of producing or acquiring an item. The closest loanword is コスト; it is different from the price charged to a customer.", [
    ["マスト can mean a mast or, in some usage, a must. It does not mean production cost.","Use 必須（ひっす）for something that is required.","この授業は必須です。","This class is required."],
    ["コスト is correct. It describes the cost involved in making or obtaining the product.","Use コストを下げる for reducing costs and コストがかかる for incurring them.","材料を変えてコストを下げました。","We reduced costs by changing the materials."],
    ["リスト means a list. It does not describe the amount spent to produce a product.","Use リストを作る for preparing a list of items.","必要な物のリストを作りました。","I made a list of the things I need."],
    ["ポスト can mean a mailbox or a position. Neither meaning is equivalent to 原価.","Use ポストに入れる for putting a letter into a mailbox.","手紙をポストに入れました。","I put the letter in the mailbox."]
  ]],
  26: ["着実に＝steadily and reliably. In a study context, こつこつと captures persistent effort accumulating little by little.", [
    ["ばたばたと describes flurrying movement, noise, or being rushed. It does not convey steady progress.","Use ばたばたする for hurrying around with many things to do.","出発前はばたばたしていました。","I was rushing around before departure."],
    ["いきいきと means vividly or energetically. Liveliness differs from reliable, gradual progress.","Use いきいきと話す for speaking with animation and enthusiasm.","子どもが旅行の話をいきいきと話しました。","The child talked enthusiastically about the trip."],
    ["そろそろと can describe slow, cautious movement. It does not describe persistent study effort.","Use そろそろ歩く for walking cautiously, distinct from the time-related そろそろ.","暗い階段をそろそろと下りました。","I went cautiously down the dark stairs."],
    ["こつこつと is correct. It describes regular, patient effort that builds ability over time.","Use こつこつ勉強する・貯金する for steady study or saving.","毎日こつこつ漢字を覚えています。","I learn kanji steadily every day."]
  ]],
  27: ["かえって＝contrary to expectation, conversely. Traveling independently turns out to be more enjoyable than the tour option one might have expected to prefer.", [
    ["やっぱり means as expected or after all. It tends to confirm an expectation rather than reverse it.","Use やっぱり for a result that confirms what you thought.","やっぱりこの店はおいしいです。","As expected, the food at this restaurant is good."],
    ["逆に is correct. It expresses the reversal of the expected comparison.","Use 逆に for the opposite direction, effect, or perspective.","急いだら、逆に時間がかかりました。","When I hurried, it actually took longer."],
    ["ずっと means much or continuously. It can strengthen a comparison but does not express the reversal.","Use ずっと＋comparative adjective for a large difference.","今日は昨日よりずっと暖かいです。","Today is much warmer than yesterday."],
    ["どうも can express uncertainty or a general impression. It does not mean contrary to expectation.","Use どうも～らしい for an impression based on what you have noticed.","どうも電車が遅れているらしいです。","It seems that the train is delayed."]
  ]],
  28: ["取材＝gather material for reporting, often by visiting a place or interviewing people. Distinguish firsthand reporting from searching, recruitment interviews, and book research.", [
    ["Looking up a quiz answer online is 調べる or 検索する. It does not usually count as 取材 in this context.","Use ネットで調べる for an ordinary online lookup.","クイズの答えをネットで調べました。","I looked up the quiz answer online."],
    ["Assessing job applicants is 面接する. 取材 would make the interaction about gathering reporting material.","Use 応募者と面接する for interviewing a job applicant.","採用担当者が応募者と面接しました。","The recruiter interviewed the applicant."],
    ["Researching a thesis using library books is normally 文献を調べる. No reporting visit or interview is described.","Use 文献調査をする for research based on written sources.","卒論のために文献を調べました。","I researched written sources for my graduation thesis."],
    ["This is correct. Visiting the scene to gather information for an article is a typical use of 取材.","Use 現場を取材する or 人に取材する for reporting at a scene or interviewing someone.","記者が被災地を取材しました。","A reporter gathered information in the disaster area."]
  ]],
  29: ["権力＝political or institutional power. 権利 is a right you hold; 権威 is recognized authority or expertise.", [
    ["The right to vote is 権利, not 権力. The sentence concerns an entitlement rather than control over others.","Use 投票する権利 for the right to vote; use 権利を持つ for having a right.","有権者には投票する権利があります。","Eligible voters have the right to vote."],
    ["This is correct. 政治の権力を握る describes holding political power.","Use 権力を握る・持つ・失う for gaining, holding, or losing power.","長い間、一人の指導者が権力を握っていました。","One leader held power for a long time."],
    ["A professor recognized as a leading expert is 権威. 権力 would describe institutional control rather than expertise.","Use 分野の権威 for a recognized authority in that field.","田中先生は言語学の権威です。","Professor Tanaka is an authority on linguistics."],
    ["An entitlement to take leave is 権利. It does not mean wielding power over other people.","Use 休暇を取る権利 for the right to take leave.","社員には休暇を取る権利があります。","Employees have the right to take leave."]
  ]],
  30: ["きっかけ＝an event that prompts a decision or starts something new. Identify a triggering experience, rather than a goal, direct physical cause, or accumulated effort.", [
    ["This is correct. The childhood injury prompted the decision to become a doctor.","Use Nがきっかけで or Nをきっかけに for an event that leads to a new direction.","旅行がきっかけで日本語を学び始めました。","A trip prompted me to start learning Japanese."],
    ["Becoming an athlete is the goal of practice here, not a preceding event that triggered it.","Use Vるために for an action done to achieve a goal.","選手になるために毎日練習しました。","I practiced every day to become an athlete."],
    ["The rain directly caused the overflow. 原因で or ために is more natural than a prompt to a new activity.","Use 大雨のために for a direct consequence of heavy rain.","大雨のために川があふれました。","The river overflowed because of heavy rain."],
    ["Studying hard is the sustained cause of success. The sentence needs おかげで or 結果, rather than a single triggering event.","Use Vたおかげで when crediting a helpful cause for a favorable result.","よく勉強したおかげで合格しました。","I passed thanks to studying hard."]
  ]],
  31: ["たっぷり＝plenty or amply enough. It describes an abundant amount of time, liquid, or another resource; it is not the normal word for a crowd or a full stomach.", [
    ["A venue full of spectators is 観客でいっぱい. 観客がたっぷり is not the natural crowd description.","Use 人でいっぱい for a place crowded with people.","会場は観客でいっぱいでした。","The venue was full of spectators."],
    ["A full stomach is おなかがいっぱい, not おなかがたっぷり.","Use おなかがいっぱい for being unable to eat any more.","もうおなかがいっぱいです。","I am full already."],
    ["This is correct. 時間がたっぷりある means there is ample time to think calmly.","Use Nがたっぷりある for an abundant amount of a resource.","出発まで時間がたっぷりあります。","There is plenty of time before departure."],
    ["The sentence sets a maximum of about three days, which calls for 多くても or せいぜい rather than plenty.","Use 多くても＋number for an upper limit.","休みは多くても三日です。","The holiday is three days at most."]
  ]],
  32: ["取り替える＝replace one item with another. It fits a concrete old appliance being exchanged for a new one; other kinds of change use different verbs.", [
    ["The historical shift from ships to planes is usually 変わる or 取って代わる, rather than swapping one item.","Use AからBに変わる for a change in the method used.","移動手段が船から飛行機に変わりました。","The means of travel changed from ships to airplanes."],
    ["This is correct. The old air conditioner is removed and replaced with a new unit.","Use 古い物を新しい物に取り替える for replacing a physical item.","切れた電球を新しいのに取り替えました。","I replaced the burned-out light bulb with a new one."],
    ["Replacing a company president is normally 社長が交代する or 社長を交代させる. 取り替える sounds like treating the person as an object.","Use 社長が交代する for a change in who holds the position.","先月、社長が交代しました。","The company president changed last month."],
    ["Moving the contents into another bag is 移す or 移し替える. The contents are transferred rather than replaced.","Use 中身を別の容器に移す for moving contents to another container.","荷物を別のバッグに移しました。","I moved my belongings into another bag."]
  ]],
  33: ["Vてもいないんだから emphasizes not even having done something and presents it as a reason. The mother says good marks are unrealistic without proper study.", [
    ["してはいけないのに means although studying is prohibited. There is no prohibition on studying here.","Use Vてはいけない for a rule forbidding an action.","ここで写真を撮ってはいけません。","You must not take photographs here."],
    ["していないからこそ emphasizes precisely because the studying was not done. That emphasis does not fit the mother's reproach as naturally here.","Use からこそ to highlight a decisive reason, often one with special significance.","難しいからこそ、挑戦したいです。","I want to try precisely because it is difficult."],
    ["してもいないんだから is correct. It reproaches the student for expecting results without even studying.","Use Vてもいない to emphasize an action has not even been attempted or completed.","読んでもいない本を批判しないでください。","Please do not criticize a book you have not even read."],
    ["しようとしていながら means although trying to study. It contradicts the mother's point that the necessary effort was absent.","Use volitional＋としている for an attempt or an action just about to happen.","今、出かけようとしているところです。","I am just about to go out."]
  ]],
  34: ["Clause＋のはなぜか＝why it is that something happens. の makes the event a noun phrase; は sets up the event whose reason is being investigated.", [
    ["のは is correct. 甘くなるのはなぜか asks why onions become sweet when fried.","Use Vるのはなぜか as an embedded question before 調べる or 考える.","空が青いのはなぜか調べました。","I looked into why the sky is blue."],
    ["のが nominalizes and marks a subject, but the natural framing of the question here is のはなぜか.","Use のが with predicates such as 好きだ or 難しい to identify their subject.","漢字を覚えるのが難しいです。","Memorizing kanji is difficult."],
    ["は alone cannot directly turn the preceding finite clause 甘くなる into the topic required here.","Use の before は when turning an event expressed by a clause into a topic.","早く起きるのは大変です。","Getting up early is difficult."],
    ["が alone also lacks the nominalizer connecting 甘くなる to the following question.","Use clause＋のが when the nominalized event is a grammatical subject.","彼が来るのが楽しみです。","I look forward to his coming."]
  ]],
  35: ["Vてもらえそうもない＝it looks unlikely that I can get someone to do V. Potential もらえる reflects whether the favor can be obtained.", [
    ["もらいそう would predict receiving help, but そうもない here needs the potential もらえ to express the lack of prospect.","Use Vてもらう for receiving a favor; change it to もらえる for being able to obtain it.","友達に手伝ってもらいました。","My friend helped me."],
    ["もらえそう is correct. With もない, it says there seems no prospect of getting Hong's help.","Use potential stem＋そうもない for an action that appears impossible or very unlikely.","今日は早く帰れそうもありません。","It looks as though I will not be able to go home early today."],
    ["もらうそう is a hearsay construction, but もらうそうもない does not form the required negative prospect expression.","Use plain clause＋そうだ for something heard from another person.","明日は友達に手伝ってもらうそうです。","I hear that they will have a friend help tomorrow."],
    ["くれそう makes Hong the giver of help, but ホンさんには does not fit that subject relation in this sentence.","Use 人が手伝ってくれそう when the other person is the subject offering help.","兄が手伝ってくれそうです。","It looks as though my older brother will help me."]
  ]],
  36: ["Vないわけにはいかない＝cannot avoid doing V. The medical certificate is necessary, so taking the examination cannot be avoided despite reluctance.", [
    ["ばかりではない means not only. It does not express the necessity of taking the examination.","Use AばかりではなくBも for adding another item beyond A.","彼は英語ばかりではなく日本語も話せます。","He can speak not only English but also Japanese."],
    ["はずがない means there is no reason to expect something. It concerns an expectation rather than an unavoidable duty.","Use clause＋はずがない for a conclusion that something cannot reasonably be true.","彼が約束を忘れるはずがありません。","He cannot possibly have forgotten the promise."],
    ["わけがない means there is no possibility or reason. It does not directly state the external obligation here.","Use clause＋わけがない to strongly reject a possibility.","一日で全部覚えられるわけがありません。","There is no way I can memorize everything in one day."],
    ["わけにはいかない is correct. After 受けない, it means not taking the examination is not an acceptable option.","Contrast Vるわけにはいかない, cannot do, with Vないわけにはいかない, must do.","大切な会議なので、出席しないわけにはいきません。","It is an important meeting, so I cannot avoid attending."]
  ]],
  37: ["Plain clause＋に違いない＝must surely be. The desired job provides grounds for a strong inference that Tao is delighted.", [
    ["に違いない is correct. It attaches directly to 喜んでいる and expresses confident inference.","Use Vる・Vた・adjective＋に違いない when evidence supports a strong conclusion.","電気がついているので、家にいるに違いありません。","The lights are on, so they must be at home."],
    ["に違わない is not the fixed inference expression. The required ending is 違いない.","Use 違わない for literal lack of difference, rather than substituting it into に違いない.","二つの答えはほとんど違いません。","The two answers hardly differ."],
    ["のに違いない unnecessarily inserts の after the complete verb clause 喜んでいる in this construction.","Attach に違いない directly to a plain verb clause; do not add の here.","彼はこの知らせを聞いたに違いありません。","He must have heard this news."],
    ["のに違わない combines an unnecessary の with the wrong form of the fixed inference expression.","Memorize the full ending に違いない for certainty based on evidence.","これは彼のかばんに違いありません。","This must be his bag."]
  ]],
  38: ["場所を後にする＝leave a place behind. 成田を後にして describes departing Narita and heading toward Bangkok.", [
    ["を前にして means with something before one, often an impending event. It does not express leaving Narita.","Use 試験を前にして for the period just before an exam.","試験を前にして緊張しています。","I am nervous with the exam approaching."],
    ["を先にして does not form the standard expression for departing from a place.","Use Nを先にする for prioritizing something before another task.","難しい仕事を先にします。","I will do the difficult work first."],
    ["を後にして is correct. The plane leaves Narita behind as it heads for Bangkok.","Use 故郷を後にする or 町を後にする for departing from a place.","朝早く故郷を後にしました。","I left my hometown early in the morning."],
    ["を後ろにして describes physical positioning rather than the idiomatic act of departure.","Use Nを後ろにして when placing something behind you in a spatial description.","海を後ろにして写真を撮りました。","I took a photograph with the sea behind me."]
  ]],
  39: ["Nとして＝in the capacity of N. The speaker gives advice in the role of someone with more life experience.", [
    ["として is correct. 人生の先輩として identifies the role from which the advice is offered.","Use 役割＋として before an action or responsibility associated with that role.","親として子どもを守りたいです。","I want to protect my children as a parent."],
    ["にとって means for someone or from their perspective. It evaluates relevance or importance rather than identifying a role.","Use 人にとって大切だ for what matters to a person.","学生にとって、この経験は大切です。","This experience is important for students."],
    ["にわたって describes a span of time, space, or range. It cannot attach to this personal role with the intended meaning.","Use 期間にわたって for something continuing throughout a period.","三日間にわたって会議が開かれました。","The conference was held over three days."],
    ["において marks a place, time, or setting in formal writing. It does not mean as a more experienced person.","Use 場所において for a formal statement of where something occurs.","式典は大ホールにおいて行われます。","The ceremony will take place in the main hall."]
  ]],
  40: ["Vるところがない＝there is no part to V. 完璧 says the report is perfect, so there is nothing in it that needs correction.", [
    ["ようがない requires the verb stem: 直しようがない, not 直すようがない. It also normally means there is no way to fix it.","Use verb stem＋ようがない when no method of doing something is available.","連絡先が分からず、知らせようがありません。","I do not know their contact details, so I have no way to let them know."],
    ["ものがない means there is no thing to act on. ところ is the natural word for parts of this existing report needing correction.","Use Vるものがない for lacking an item such as food to eat or clothing to wear.","冷蔵庫に食べるものがありません。","There is nothing to eat in the refrigerator."],
    ["ところがない is correct. It says there are no points or passages that need correcting.","Use Vるところ for a part or point on which the action is performed.","この文章は直すところがありません。","There is nothing to correct in this text."],
    ["どころじゃない means it is no time or situation for something. It would imply other pressing circumstances, not perfection.","Use Vるどころではない when circumstances prevent even considering an activity.","忙しくて旅行するどころではありません。","I am too busy to even think about traveling."]
  ]],
  41: ["Plain clause＋限り＝as long as that condition holds. The continued presence of the parents is the condition for the child's safety.", [
    ["限って does not follow いる to form the required as-long-as condition. Nに限って has a different meaning.","Use Nに限って for on this particular occasion or of all people, often with an unexpected result.","急いでいる日に限って電車が遅れます。","The train gets delayed on the very days when I am in a hurry."],
    ["限り is correct. 両親がそばにいる限り means as long as the parents are nearby.","Use Vる・Vている＋限り for a condition throughout whose duration the result applies.","元気でいる限り、働きたいです。","I want to work as long as I remain healthy."],
    ["に限って normally attaches to a noun and means this case in particular. It does not follow the finite verb いる here.","Use 今日に限って when emphasizing an unusual event happening today of all days.","今日に限って財布を忘れました。","Today of all days, I forgot my wallet."],
    ["に限り restricts eligibility or scope and usually follows a noun, rather than this complete verb clause.","Use Nに限り for a formal restriction to a group, day, or occasion.","本日に限り、入場は無料です。","Admission is free today only."]
  ]],
  42: ["Verb stem＋きる＝finish completely; potential negative ～きれない＝cannot finish it all. The host served more food than could be eaten.", [
    ["食べだせない means cannot start eating, focusing on onset rather than the excessive quantity.","Use verb stem＋出す for an action beginning, often suddenly.","子どもが急に泣き出しました。","The child suddenly started crying."],
    ["食べきれ is correct. With the following ない, it means being unable to eat everything served.","Use Vきれない when the amount exceeds one's capacity to finish.","料理が多すぎて食べきれません。","There is too much food for me to finish."],
    ["食べかけ means partly eaten or starting to eat. It does not form the needed inability-to-finish expression here.","Use Vかけの＋noun for something left partway through an action.","食べかけのパンを皿に置きました。","I put the half-eaten bread on the plate."],
    ["食べかねない would mean may well eat, often with concern about an undesirable outcome. It does not mean unable to finish.","Distinguish Vかねない, may unfortunately do, from Vかねる, cannot readily do.","急ぐと失敗しかねません。","If you rush, you may well make a mistake."]
  ]],
  43: ["Nだっけ＝was it N, again? Use the copula だ after 来週 when checking remembered information; the reply confirms the birthday is next week.", [
    ["っぽい means seems like or has a tendency. It does not express the intended check of a forgotten detail.","Use Nっぽい or verb stem＋っぽい for resemblance or a tendency.","彼は忘れっぽいです。","He is forgetful."],
    ["だったら means if it were or if it is. It sets a condition rather than asking for confirmation.","Use Nだったら for advice or a result based on that condition.","来週だったら参加できます。","If it is next week, I can participate."],
    ["だっけ is correct. 来週だっけ asks whether next week is the remembered date.","Use だっけ after a noun to check something you knew but cannot quite recall.","会議は明日だっけ。","Was the meeting tomorrow, again?"],
    ["っけ lacks the copula needed for the standard noun construction here. The source key selects 来週だっけ.","Use っけ after a suitable predicate, such as Vたっけ; after this noun use だっけ.","この映画、前に見たっけ。","Have I seen this film before, again?"]
  ]],
  44: ["お＋verb stem＋する is a humble form for one's own action benefiting someone respected. The waiter will bring the customer's water.", [
    ["お持ちし is correct. The following ます makes お持ちします, respectfully describing the waiter's own action.","Use お持ちします when bringing or carrying something for a customer or guest.","すぐにお茶をお持ちします。","I will bring your tea right away."],
    ["お持ちになり forms the respectful お持ちになります, which honors the actor. The waiter should not honor their own action this way.","Use お持ちになる for a respected person's carrying or possessing something.","先生は資料をお持ちになりました。","The teacher brought the materials."],
    ["いただけ would make いただけます, can receive. The waiter is promising to bring water, not to receive it.","Use いただく as a humble expression for receiving or consuming something.","先生から本をいただきました。","I received a book from the teacher."],
    ["持って行かれ would make a passive or respectful form, rather than the humble promise needed for the waiter's action.","Use 持って行く for taking something somewhere; use お持ちする for a humble service expression.","会議に資料を持って行きます。","I will take the materials to the meeting."]
  ]],
  45: ["Vてからでないと～できない＝cannot do something until V has happened. Passing the document screening is a prerequisite for taking the interview.", [
    ["面接を受ける belongs in slot 4 before ことはできない. It is the action unavailable until the prerequisite is met.","Use 面接を受ける for undergoing an interview, with the applicant as the subject.","来週、会社の面接を受けます。","I will have a job interview next week."],
    ["から belongs in slot 2 after 合格して. It forms てから, after doing something.","Use Vてから when one event must follow another in time.","申し込んでから面接を受けます。","I will take the interview after applying."],
    ["でないと is the ★ answer in slot 3. It makes the preceding completed step a necessary condition.","Use Vてからでないと with a negative main clause to state a prerequisite.","説明を聞いてからでないと決められません。","I cannot decide until I have heard the explanation."],
    ["合格して belongs in slot 1 after 書類審査に. It is the required earlier action.","Use 試験・審査に合格する for passing an exam or screening.","書類審査に合格しました。","I passed the document screening."]
  ], {"order":[4,2,3,1],"star":3,"sentence":"A社の入社試験では、書類審査に合格してからでないと面接を受けることはできない。"}],
  46: ["A conditional and its result modify the following noun: ［バッテリーが減ってきたら自分で電源のところに行く］掃除ロボット.", [
    ["掃除ロボットが belongs in slot 4. The preceding description modifies the robot, and が marks what is already on sale.","Use modifying clause＋noun＋が to make a described object the sentence's subject.","自動で動くロボットが売られています。","Robots that move automatically are being sold."],
    ["電源のところに行く belongs in slot 3. It describes the robot's action when the battery runs low.","Use 場所に行く for going to a destination; the whole verb phrase can modify a following noun.","充電器のところに行くロボットを見ました。","I saw a robot that goes to its charger."],
    ["自分で is the ★ answer in slot 2. It explains that the robot moves to the power source on its own.","Use 自分で for doing something independently rather than with another person's help.","子どもが自分で服を着ました。","The child got dressed without help."],
    ["バッテリーが減ってきたら belongs in slot 1, setting the condition for the robot's autonomous action.","Use Vてきたら for when a developing change reaches a relevant point.","暗くなってきたら電気をつけてください。","Please turn on the light when it starts getting dark."]
  ], {"order":[4,3,2,1],"star":2,"sentence":"バッテリーが減ってきたら自分で電源のところに行く掃除ロボットがすでに販売されている。"}],
  47: ["AからBを選び出す＝select B from A. 必要なものだけ limits the object to only what is needed among surrounding sounds and voices.", [
    ["を is the ★ answer in slot 3. It marks 必要なものだけ as the object of 選び出して.","Use 必要なものだけを for selecting only the items that are needed.","必要なものだけを買いました。","I bought only what I needed."],
    ["から belongs in slot 1 after 音や声. It identifies the larger set from which something is selected.","Use 集合から選ぶ for choosing from a group or collection.","三つの案から一つを選びます。","I will choose one of the three proposals."],
    ["選び出して belongs in slot 4. The て form connects selecting the sound to hearing it distinctly.","Use 選び出す for picking a particular item out from among many.","写真の中から一枚を選び出しました。","I picked one photograph out from the collection."],
    ["必要なものだけ belongs in slot 2, identifying what the ears select before the object particle を.","Use adjective＋もの for something with that quality, and だけ to restrict it.","大切なものだけ持ってきてください。","Please bring only the important things."]
  ], {"order":[2,4,1,3],"star":3,"sentence":"人間の耳は非常に優秀で、周囲のさまざまな音や声から必要なものだけを選び出して聞き取ることができる。"}],
  48: ["Two よう forms have different jobs: 人間のような心＝a humanlike mind; 作れるようになる＝become able to make. Keep the final ように before なっている.", [
    ["ような belongs in slot 1 after 人間の. It modifies 心, describing a mind like a human's.","Use Nのような＋noun for a noun resembling N.","雪のような白い花です。","It is a white flower like snow."],
    ["ロボットが作れる is the ★ answer in slot 3. It is followed by ようになっている to describe a future capability.","Use potential verb＋ようになる for gaining the ability to do something.","日本語の新聞が読めるようになりました。","I have become able to read Japanese newspapers."],
    ["心を持った belongs in slot 2. It modifies ロボット, saying that the robot has the humanlike mind.","Use Nを持った＋noun to describe something possessing that feature.","大きな夢を持った学生です。","They are a student with a big dream."],
    ["ように belongs in slot 4 directly before なっている. It completes the capability-change expression.","Use Vる・potential＋ようになる for a change in ability or habitual behavior.","毎朝歩くようになりました。","I have started walking every morning."]
  ], {"order":[1,3,2,4],"star":3,"sentence":"数十年後には、人間のような心を持ったロボットが作れるようになっているだろうと考える研究者もいる。"}],
  49: ["Clause＋ため gives a reason. Here glucose serves as energy for brain cells, and for that reason wakes the brain quickly in the source's explanation.", [
    ["早く脳を belongs in slot 4 before 目覚めさせる. 早く modifies the waking and を marks its object.","Use 人・器官を目覚めさせる for causing someone or something to wake up.","朝の光が私を目覚めさせました。","The morning light woke me up."],
    ["ブドウ糖が belongs in slot 1 after 含まれている. It identifies the glucose contained in the banana as the subject.","Use Nが含まれている for a substance being contained in something.","果物には糖分が含まれています。","Fruit contains sugar."],
    ["ため is the ★ answer in slot 3, following エネルギーとなる. It introduces the causal link to waking the brain.","Use plain clause＋ため for a reason or cause in an explanatory sentence.","雨が降っているため、試合は中止です。","The match is canceled because it is raining."],
    ["脳細胞のエネルギーとなる belongs in slot 2. It explains the glucose's role before the causal ため.","Use Nとなる for becoming or serving as N in a formal description.","この経験は将来の力となります。","This experience will become a source of strength in the future."]
  ], {"order":[2,4,3,1],"star":3,"sentence":"朝バナナを食べるといいと言われる理由は、バナナに含まれているブドウ糖が脳細胞のエネルギーとなるため早く脳を目覚めさせるからだ。"}],
  50: ["Look beyond the beautiful wrapping: the next sentence denies that wrapping was what felt characteristically Japanese. The connection is contrast.", [
    ["だから means therefore. It would make the denial a result of beautiful wrapping instead of a contrast with that description.","Use だから for a conclusion or result based on the preceding reason.","明日は早いです。だから、もう寝ます。","I have an early start tomorrow, so I am going to bed now."],
    ["そこで introduces an action taken in response to a situation. The writer instead corrects the reader's likely interpretation.","Use そこで when a situation prompts the next step.","道に迷いました。そこで、人に聞きました。","I got lost, so I asked someone for directions."],
    ["しかし is correct. It contrasts the beauty just described with what actually struck the writer as Japanese.","Use しかし for a statement that qualifies or opposes the previous one.","包装はきれいでした。しかし、大切なのは中身です。","The wrapping was beautiful. However, what matters is the contents."],
    ["なるほど expresses understanding or acknowledgment. It does not mark the required turn away from the apparent explanation.","Use なるほど when something you have heard makes sense.","なるほど、それなら分かります。","I see; in that case, I understand."]
  ]],
  51: ["Identify the gift recipient: the writer gives a present, and the Japanese friend receives it before opening the ribbon. 受け取る describes receiving an item.", [
    ["くれる means give toward the speaker. Here the friend receives the writer's present, so the direction is reversed.","Use 人が私にくれる when someone gives a gift to me.","友達が私に花をくれました。","My friend gave me flowers."],
    ["わたす means hand over. The friend is not passing the gift on before opening it.","Use 人に物を渡す for handing an item to someone.","友達にプレゼントを渡しました。","I handed my friend a present."],
    ["引き取る means take charge of, take back, or collect something. It is not the neutral verb for accepting this gift.","Use 荷物を引き取る for collecting or taking responsibility for luggage.","空港で荷物を引き取りました。","I collected my luggage at the airport."],
    ["受け取る is correct. The friend receives the present and then starts untying the ribbon.","Use 人から物を受け取る for receiving an object from someone.","先生から手紙を受け取りました。","I received a letter from the teacher."]
  ]],
  52: ["そのように＝in that way. It points back to the described action of noisily tearing the paper as a display of happiness in the writer's country.", [
    ["それでも means even so. It would suggest a concession rather than identifying tearing paper as the way joy is shown.","Use それでも when the following result holds despite the preceding circumstance.","雨でした。それでも出かけました。","It was raining. Even so, I went out."],
    ["そのように is correct. It connects the preceding opening behavior with the expression of joy.","Use そのように for a manner or method already described.","そのように説明すれば、よく伝わります。","If you explain it that way, it will be understood clearly."],
    ["そうではなく means not so, but rather. The writer is not rejecting the preceding description of the home-country custom.","Use そうではなく to correct a previous interpretation before offering another.","そうではなく、こちらを使ってください。","Rather than that, please use this one."],
    ["そのうちに means before long or eventually. It does not refer to a manner of opening presents.","Use そのうちに for a change expected to happen with time.","そのうちに日本の生活に慣れます。","You will get used to life in Japan before long."]
  ]],
  53: ["Verb stem＋方＝how to do something. The passage focuses on receiving and opening gifts, so the missing etiquette is プレゼントのもらい方.", [
    ["もらい方 is correct. It names the recipient's manner of accepting and opening a present.","Use Vます stem＋方 for a method, as in 使い方 or 書き方.","日本でのプレゼントのもらい方を学びました。","I learned how to receive presents in Japan."],
    ["あげ方 means how to give. The writer's discovery concerns what the recipient does after receiving the gift.","Use 人にあげる for giving something to another person.","妹にプレゼントをあげました。","I gave my younger sister a present."],
    ["選び方 means how to choose. Choosing a gift is mentioned but is not the custom being contrasted.","Use Nの選び方 for guidance on selecting that kind of thing.","店員に靴の選び方を聞きました。","I asked the shop assistant how to choose shoes."],
    ["包み方 means how to wrap. The writer explicitly says the wrapping itself was not the key impression.","Use Nの包み方 for the technique of wrapping an item.","店でプレゼントの包み方を教わりました。","I learned how to wrap presents at the shop."]
  ]],
  54: ["Vないといいなあ＝I hope someone does not do V. The writer hopes Japanese observers will not be offended by a foreign recipient tearing gift paper.", [
    ["マナーを守る would make the hope about Japanese observers following manners. The concern is their reaction to a foreign custom.","Use マナーを守る for observing social etiquette.","公共の場所ではマナーを守りましょう。","Let us follow good manners in public places."],
    ["包むのはやめる asks them to stop wrapping gifts. The writer does not ask for that practice to be abandoned.","Use Vるのをやめる for stopping an activity.","寝る前にスマホを見るのをやめました。","I stopped looking at my phone before bed."],
    ["怒らない is correct. It expresses the hope that Japanese people will not become angry at the different custom.","Use Vないといい for hoping an undesirable action or event will not occur.","明日は雨が降らないといいですね。","I hope it does not rain tomorrow."],
    ["喜ぶ means be pleased. The writer hopes for understanding rather than asking observers to feel joy at the torn wrapping.","Use 喜ぶ for a happy reaction to a welcome event or gift.","友達はプレゼントを喜んでくれました。","My friend was pleased with the present."]
  ]]
};
