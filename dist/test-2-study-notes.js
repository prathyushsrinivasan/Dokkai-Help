"use strict";

// Original study notes. Each choice has a contextual reason, a usage tip,
// and a natural Japanese example with an English translation.
// For invented spellings/readings, examples demonstrate the corrected form
// or a related real word; they never present the distractor as valid Japanese.
const TEST2_STUDY_NOTES = {
  1: ["地元＝じもと. Learn the reading of the whole word: knowing another reading of an individual kanji does not make it fit every compound.", [
    ["ちもと is not the reading of 地元; 地 is じ in this word.", "地 can be ち in other words, such as 地下（ちか, underground）.", "地下に店があります。", "There is a shop in the basement."],
    ["じもと is the correct reading. It identifies the athlete's hometown, whose residents are celebrating.", "Use 地元 for your local area or the place someone comes from: 地元の人, 地元の店.", "地元の店で野菜を買います。", "I buy vegetables at a local shop."],
    ["ちげん incorrectly combines readings for this particular word. 地元 is not read character by character as ち＋げん.", "元 is げん in 元気（げんき）, but もと in 地元.", "祖母はとても元気です。", "My grandmother is very healthy."],
    ["じげん is not 地元. It is a real reading of a different word, 次元, meaning dimension or level.", "Use 次元 for dimensions or the level at which an issue is considered.", "それは別の次元の問題です。", "That is a problem on a different level."]
  ]],
  2: ["立場＝たちば: someone's position, role, or circumstances. Think of where a person 'stands' when considering their feelings or interests.", [
    ["りつじょう is not the reading of 立場. The on-readings cannot simply replace this word's established kun-readings.", "立 is りつ in 独立（どくりつ, independence）.", "兄は去年、独立しました。", "My older brother became independent last year."],
    ["りつば mixes an on-reading of 立 with the correct reading of 場, but does not form 立場's reading.", "Memorize 立場 as たちば; 立つ（たつ）helps you remember the first part.", "相手の立場に立って考えます。", "I think about it from the other person's position."],
    ["たちじょう uses the correct first half but the wrong reading of 場.", "場 is じょう in 会場（かいじょう, venue）, but ば in 立場 and 場所（ばしょ）.", "会場は駅の近くです。", "The venue is near the station."],
    ["たちば is the established reading and fits considering another person's circumstances before advising them.", "Use ～の立場 for a role or perspective: 親の立場, 客の立場.", "親の立場も理解できます。", "I can understand the parents' position too."]
  ]],
  3: ["数々＝かずかず: many different instances. The repetition mark 々 repeats 数, and this word keeps the unvoiced か sound.", [
    ["かずかず is correct. 数々の名作 means numerous great works.", "Use 数々の＋noun, often for achievements, experiences, works, or difficulties.", "数々の困難を乗り越えました。", "We overcame numerous difficulties."],
    ["すうすう is not the reading of 数々, even though 数 can have the reading すう.", "すう appears in 数学（すうがく） and 数字（すうじ）.", "数字を確認してください。", "Please check the numbers."],
    ["かずがず incorrectly voices the second か. Repeated words do not all follow the same voicing pattern.", "Learn かずかず as a unit; do not copy the voicing in 人々（ひとびと）.", "数々の賞を受けました。", "She received numerous awards."],
    ["すうずう uses the wrong base reading and an incorrect voiced repetition for this word.", "すう is valid in 数名（すうめい, several people）, where 数 expresses an approximate small number.", "数名の学生が参加しました。", "Several students participated."]
  ]],
  4: ["改めて＝あらためて: again on a fresh occasion, or anew. 'It is late today, so I will visit another time' supplies the key clue.", [
    ["あきらめて is 諦めて, 'give up,' not 改めて. Giving up conflicts with the promise to visit again.", "Use 諦める when abandoning a goal or accepting that something cannot be done.", "夢を諦めないでください。", "Please do not give up on your dream."],
    ["あたためて is 温めて or 暖めて, 'warm up,' not 改めて.", "Use 温める for warming food or drink; 暖める commonly describes warming a room or the body.", "スープを温めます。", "I will warm up the soup."],
    ["あらためて is correct: the visit will take place on another occasion.", "Use 改めて for doing something again formally or reconsidering it afresh.", "改めてご連絡します。", "I will contact you again."],
    ["あてはめて is 当てはめて, 'apply' or 'fit into,' not 改めて.", "Use ～を～に当てはめる for applying a rule or fitting an item into a category.", "この規則を例に当てはめます。", "I will apply this rule to an example."]
  ]],
  5: ["主張＝しゅちょう: an assertion or position that someone expresses or insists on. Keep both the short しゅ and the long ちょう.", [
    ["しゅつじょう is the reading of 出場, not 主張. It changes both the first syllables and the voicing of 張.", "Use 出場する for taking part in a competition or event.", "全国大会に出場します。", "I will compete in the national tournament."],
    ["しゅつちょう inserts an extra つ. 主 is しゅ in 主張.", "主 has the same しゅ reading in 主役（しゅやく, leading role）.", "彼女が主役を演じます。", "She plays the leading role."],
    ["しゅじょう voices ちょう incorrectly for 主張. It is not this compound's reading.", "Compare 主張（しゅちょう）with 主人（しゅじん）; the second character determines the next sound.", "自分の主張を説明しました。", "I explained my position."],
    ["しゅちょう is correct. A stubborn person refuses to change their assertion or position.", "Use 主張する for stating an opinion firmly, or 主張を変える for changing one's position.", "彼は計画が必要だと主張した。", "He insisted that a plan was necessary."]
  ]],
  6: ["得意（とくい）＝good at something. Pattern: 人は＋分野が＋得意だ. The question asks for the spelling, not merely similar-looking characters.", [
    ["特意 is not the standard spelling of とくい meaning a personal strength. 特 means special, which is a tempting visual distraction.", "A real word with 特 is 特技（とくぎ）, a special skill. Keep 特技 and 得意 distinct.", "私の特技は料理です。", "My special skill is cooking."],
    ["得意 is correct. 得意なこと means something you are good at.", "Use ～が得意 for a skill or subject; 苦手（にがて）is a common opposite.", "私は数学が得意です。", "I am good at mathematics."],
    ["特位 does not spell the adjective とくい meaning skilled. 位 is associated with rank or position, not this word.", "Use 位（い）when giving a rank, such as 一位（いちい）.", "妹は大会で一位になりました。", "My younger sister came first in the competition."],
    ["得位 is not the spelling of 得意. The second character must be 意, not 位.", "意 appears in 意見（いけん, opinion）; learn the full shape of 得意.", "自分の意見を伝えます。", "I will express my opinion."]
  ]],
  7: ["祈る（いのる）＝pray or wish for. お＋祈り＋します politely expresses a wish for someone else's happiness or success.", [
    ["神り does not spell いのり. 神 means a god or deity, but is not the verb 祈る.", "神 is read かみ on its own and じん in 神社（じんじゃ）.", "神社に行きました。", "I went to a Shinto shrine."],
    ["礼り does not spell いのり. 礼 relates to thanks or courtesy, rather than the act of praying.", "Use お礼（おれい）for thanks or a token of appreciation.", "先生にお礼を言いました。", "I thanked my teacher."],
    ["祈り is correct. お幸せをお祈りします means 'I wish you happiness.'",
      "Use ～を祈る for a hoped-for outcome: 成功を祈る, 安全を祈る.", "皆さんの成功をお祈りします。", "I wish you all success."],
    ["祝い is a valid word, but its reading is いわい, not いのり. It means a celebration or congratulatory gift.", "Use 祝う（いわう）to celebrate an event that happens or has happened.", "友達の結婚を祝います。", "We will celebrate our friend's marriage."]
  ]],
  8: ["変更（へんこう）＝change an arrangement. Pattern: 予定を変更する／予定が変更される. Neither 返 nor 交 belongs in this spelling.", [
    ["返考 does not spell へんこう meaning a change. 返 suggests returning something; 考 means thinking.", "Use 返 in 返事（へんじ）, a reply.", "メールに返事をしました。", "I replied to the email."],
    ["返行 is not the required spelling. A return-related character does not express changing a schedule here.", "For returning a borrowed item, use 返す（かえす）.", "明日、本を返します。", "I will return the book tomorrow."],
    ["変交 has the correct first character but the wrong second one. 更 is required for 変更.", "交 is used in 交換（こうかん）, exchange, which is a different action.", "友達と連絡先を交換しました。", "I exchanged contact details with a friend."],
    ["変更 is correct. The passive 変更される says the plans may be changed.", "Use 変更 for modifying plans, dates, reservations, or settings.", "会議の時間を変更します。", "We will change the meeting time."]
  ]],
  9: ["削除（さくじょ）＝delete or remove an entry. 削 contributes 'cut away'; 除 contributes 'remove.'",
    [
      ["削除 is correct for deleting an unwanted email.", "Use 削除する for files, messages, text, or registered data.", "古いファイルを削除しました。", "I deleted the old files."],
      ["割除 is not the spelling of さくじょ. 割 is associated with dividing or allocating.", "A real everyday word using 割 is 割合（わりあい）, a proportion.", "学生の割合が増えました。", "The proportion of students increased."],
      ["省除 is not the standard word for deleting a message. Do not confuse 省 with 削.", "Use 省略（しょうりゃく）for omitting details rather than deleting a stored item.", "詳しい説明は省略します。", "I will omit the detailed explanation."],
      ["掃除 is real, but is read そうじ and means cleaning. It is not the requested reading さくじょ.", "Use 掃除する for cleaning a room or physical space.", "毎朝、部屋を掃除します。", "I clean my room every morning."]
    ]
  ],
  10: ["補う（おぎなう）＝make up a shortfall. A shortage of workers calls for adding what is missing.", [
    ["保う does not spell おぎなう. The normal verb for keeping or maintaining is 保つ（たもつ）.", "Use 保つ to keep a state or level unchanged, rather than fill a gap.", "健康を保つために運動します。", "I exercise to maintain my health."],
    ["護う is not the standard spelling of おぎなう. 護 is associated with protection.", "Use 保護する（ほごする）for protecting someone or something.", "動物を保護しています。", "We are protecting the animals."],
    ["捕う does not spell おぎなう. 捕 relates to catching, not supplying a shortage.", "Use 捕まえる（つかまえる）for catching someone or something.", "警察が犯人を捕まえました。", "The police caught the culprit."],
    ["補う is correct. 人手を補う means to make up for a shortage of workers.", "Use ～を補う for missing staff, knowledge, money, or another insufficient resource.", "足りない知識を本で補います。", "I fill the gaps in my knowledge with books."]
  ]],
  11: ["諸＋noun＝various / a number of. 諸問題 is a set expression for the various issues an organization faces.", [
    ["複 suggests multiplicity, but 複問題 is not the normal compound for 'various issues.'",
      "Use 複数（ふくすう）for more than one; 複数の問題 is a valid alternative with の.", "複数の案を比べます。", "We will compare several proposals."],
    ["皆 means all or everyone, but 皆問題 is not the compound needed here.", "Use 皆（みな）or 皆さん for people collectively; it is not a general 'various' prefix.", "皆さんにお知らせがあります。", "I have an announcement for everyone."],
    ["諸 makes 諸問題（しょもんだい）, various problems, exactly matching the meeting's range of issues.", "諸 is common in formal compounds: 諸事情（しょじじょう）, 諸外国（しょがいこく）.", "諸事情により中止します。", "It will be canceled for various reasons."],
    ["雑 conveys mixture or miscellaneousness, but 雑問題 is not the normal expression for the company's issues.", "雑 appears in 雑用（ざつよう）, miscellaneous chores, and 雑談（ざつだん）, casual chat.", "仕事の後で雑談しました。", "We chatted after work."]
  ]],
  12: ["N＋抜き＝without N / leaving N out. 朝食抜き describes not having breakfast, which explains the lack of energy.", [
    ["抜き correctly forms 朝食抜き, without breakfast.", "Use N抜き or N抜きで when something normally included is omitted.", "今日は朝食抜きで出かけました。", "I went out without breakfast today."],
    ["除き is from 除く, exclude. 朝食除きでは is not the ordinary expression for skipping breakfast.", "Use Nを除いて for 'except N,' rather than treating 除き like the suffix 抜き.", "日曜日を除いて毎日開いています。", "It is open every day except Sunday."],
    ["取り means taking or removing in other constructions; 朝食取りでは does not mean 'without breakfast.'",
      "Use 朝食を取る to say 'have breakfast,' the opposite of skipping it.", "毎朝、朝食を取ります。", "I have breakfast every morning."],
    ["欠け is not the suffix used for intentionally leaving breakfast out. 欠ける means to be missing or deficient.", "Use Nに欠ける for lacking a quality, or ～が欠ける for a part being missing.", "この説明は具体性に欠けます。", "This explanation lacks specificity."]
  ]],
  13: ["無＋noun＝absence of something. 無免許運転 means driving without a license, not merely driving badly.", [
    ["不 is a real negative prefix, but 不免許 is not the conventional compound for having no license.", "不 appears in 不便（ふべん, inconvenient）and 不合格（ふごうかく, failing）.", "この場所は交通が不便です。", "Transport is inconvenient here."],
    ["無 forms 無免許, lacking a license. This gives the established phrase 無免許運転.", "Use 無 in compounds expressing absence: 無料（むりょう）, 無人（むじん）.", "無免許で運転してはいけません。", "You must not drive without a license."],
    ["否 expresses negation or rejection, but 否免許 is not the word for being unlicensed.", "Use 否 in 否定（ひてい, denial）or 可否（かひ, whether something is acceptable）.", "彼はそのうわさを否定しました。", "He denied the rumor."],
    ["失 conveys losing something, but 失免許 is not the expression for driving without a license.", "Use 紛失（ふんしつ）for losing an object, or 免許を失う for losing one's license.", "財布を紛失しました。", "I lost my wallet."]
  ]],
  14: ["働き手＝はたらきて: a person who works or supports a household. Compare 人手, the availability of workers, with 働き口, a job opening.", [
    ["手 makes 働き手, workers. A factory short of people needs 働き手.", "～手 can identify someone who performs an action: 読み手, 話し手, 作り手.", "この町では働き手が足りません。", "This town does not have enough workers."],
    ["足 does not make the established word 働き手. 働き足 is not the intended noun.", "足 is あし as a body part and appears in 人手不足（ひとでぶそく）, staff shortage.", "店は人手不足です。", "The shop is short-staffed."],
    ["働き人 is not the normal everyday expression intended by this question. 働き手 is the established answer.", "Use 働く人 or 労働者（ろうどうしゃ）when explicitly describing people who work.", "工場で働く人が増えました。", "The number of people working at the factory increased."],
    ["働き口 is a real word, but means a job or place to work. The factory lacks workers, not employment opportunities.", "Use 働き口を探す when someone is looking for a job.", "新しい働き口を探しています。", "I am looking for a new job."]
  ]],
  15: ["再＋action noun＝do it again. 再発行（さいはっこう）is issuing a replacement document after loss or another problem.", [
    ["次 means next, but 次発行 is not the standard term for issuing a replacement passport.", "Use 次回（じかい）for the next occasion or 次の＋noun for the next item.", "次回の会議は月曜日です。", "The next meeting is on Monday."],
    ["急 means urgent or sudden, but 急発行 is not the conventional replacement-document term.", "Use 至急（しきゅう）when asking for something urgently.", "至急、連絡してください。", "Please contact me urgently."],
    ["新 suggests new, but 新発行 is not the established term for replacing a lost passport.", "新規発行（しんきはっこう）means issuing something newly; 再発行 emphasizes replacement or repetition.", "カードの新規発行を申し込みました。", "I applied for a newly issued card."],
    ["再 forms 再発行, reissue. The lost passport has already been issued once, so this is a replacement.", "再 also appears in 再確認（さいかくにん, reconfirm）and 再開（さいかい, resume）.", "カードを再発行してもらいました。", "I had my card reissued."]
  ]],
  16: ["活気にあふれる＝be full of energy and bustle. Choose a noun that describes the lively atmosphere of a place.", [
    ["元気 means personal health or energy. It is not the best collocation for the bustle of a city in this sentence.", "Use 元気だ／元気がある for people, or 元気よく for an energetic action.", "子供たちは元気に遊んでいます。", "The children are playing energetically."],
    ["発展 means development or expansion. It does not describe the lively atmosphere expressed by ～にあふれる here.", "Use 発展する for a city, industry, economy, or relationship developing.", "この町は急速に発展しています。", "This town is developing rapidly."],
    ["活気 is the bustle or vitality of a place. 活気にあふれる is the natural combination for a street full of young people.", "Use 活気がある or 活気にあふれる for busy markets, towns, or workplaces.", "市場は活気にあふれています。", "The market is full of life."],
    ["活発 is a な-adjective meaning active or vigorous. 活発にあふれる does not form the intended expression.", "Use 活発な＋noun or 活発に＋verb, especially for discussion, activity, or energetic people.", "活発な議論が続きました。", "A lively discussion continued."]
  ]],
  17: ["異なる（ことなる）＝differ. 異なった文化 means a different culture; it explains what contact with foreign countries involves.", [
    ["ととのった means well-arranged or well-equipped. It does not express the contrast between one's own culture and foreign cultures.", "Use 整った for facilities, conditions, or arrangements that are in good order.", "設備の整った学校です。", "It is a well-equipped school."],
    ["ことなった is correct: 異なった文化 refers to different cultures.", "Use AとBは異なる or Aと異なったN when comparing things.", "異なった意見も聞きましょう。", "Let us listen to different opinions too."],
    ["まじわった means intersected or associated. The point is that the cultures are different, not that they have already intersected.", "Use 交わる for lines crossing or people associating with one another.", "二本の道がここで交わります。", "The two roads intersect here."],
    ["さからった means resisted or went against. A culture is not being described as having resisted something here.", "Use ～に逆らう for opposing instructions, authority, a current, or a trend.", "流れに逆らって泳ぎました。", "I swam against the current."]
  ]],
  18: ["道が渋滞する＝the road is congested. Keep the subject and the kind of 'fullness' or delay in view.", [
    ["遅刻 means a person arriving late. A road cannot be 遅刻している.", "Use 人が～に遅刻する for arriving late for school, work, or an appointment.", "今日は授業に遅刻しました。", "I was late for class today."],
    ["満員 describes a vehicle or place full of people. It does not describe a road blocked by traffic.", "Use 満員だ for a full train, bus, theater, or other venue.", "バスは満員でした。", "The bus was full."],
    ["渋滞 is traffic congestion, which explains why the speaker arrived late.", "Use 道が渋滞する, 渋滞に巻き込まれる, or 渋滞で遅れる.", "事故で道路が渋滞しています。", "The road is congested because of an accident."],
    ["充実 means being substantial, fulfilling, or well-supplied. It does not mean blocked by traffic.", "Use 充実した生活 or 設備が充実している for a fulfilling life or extensive facilities.", "充実した一日でした。", "It was a fulfilling day."]
  ]],
  19: ["緊張する ↔ リラックスする. The request asks the listener to stop being tense, so choose the action with the opposite meaning.", [
    ["リフォーム means remodeling a home or building. It cannot describe relaxing a tense person.", "Use 家をリフォームする for home alterations or refurbishment.", "古い家をリフォームしました。", "We remodeled an old house."],
    ["リタイア means retiring or withdrawing. It does not mean easing one's nervousness.", "Use 仕事をリタイアする or レースをリタイアする for retiring or leaving a race.", "けがでレースをリタイアしました。", "I withdrew from the race because of an injury."],
    ["リラックス means relaxing. It directly answers そんなに緊張しないで.", "Use リラックスする for feeling at ease, before a performance or during a break.", "音楽を聞いてリラックスします。", "I relax by listening to music."],
    ["リノベーション means renovating or substantially updating a property. It is unrelated to someone's tense feelings.", "Use 建物をリノベーションする for renewing a building's design or function.", "倉庫をカフェにリノベーションしました。", "We renovated a warehouse into a cafe."]
  ]],
  20: ["のんびりする＝take things easy. ～というのに signals the speaker's surprise: the exam is close, yet the person is unusually relaxed.", [
    ["のんびり matches the concern that the listener is taking it too easy just before an exam.", "Use のんびり for an unhurried pace; it can be positive on holiday and critical before a deadline.", "休日は家でのんびりします。", "I take it easy at home on my days off."],
    ["すんなり means smoothly or without difficulty. It does not describe a relaxed attitude or lack of preparation.", "Use すんなり＋verb for something proceeding without resistance.", "話し合いはすんなり終わりました。", "The discussion ended smoothly."],
    ["そっくり means looking very similar, or the whole amount. It does not mean taking things easy.", "Use AはBにそっくりだ to describe a striking resemblance.", "弟は父にそっくりです。", "My younger brother looks just like my father."],
    ["しっかり means firmly, properly, or reliably. It does not explain the speaker's criticism of insufficient urgency.", "Use しっかり勉強する or しっかり準備する for conscientious preparation.", "試験の前にしっかり復習します。", "I review thoroughly before the exam."]
  ]],
  21: ["明らかに＝clearly / evidently. The different logo is evidence for a judgment about authenticity, not a description of anyone's mood.", [
    ["ほがらかに means cheerfully or with a bright disposition. It does not mark an evidence-based conclusion that a bag is fake.", "Use 朗らかな人 or 朗らかに笑う to describe a cheerful personality or laugh.", "彼女は朗らかに笑いました。", "She laughed cheerfully."],
    ["あきらかに is correct: the slightly different logo makes the counterfeit evident.", "Use 明らかに＋statement for something visibly or demonstrably true.", "二つの答えは明らかに違います。", "The two answers are clearly different."],
    ["さわやかに means refreshingly or pleasantly. It does not mean 'obviously.'",
      "Use 爽やかな風 or 爽やかに挨拶する for a fresh sensation or pleasant manner.", "爽やかな風が吹いています。", "A refreshing breeze is blowing."],
    ["なごやかに means in a friendly, harmonious atmosphere. It cannot evaluate a product's authenticity.", "Use 和やかな雰囲気 or 和やかに話す for friendly social interactions.", "みんなで和やかに話しました。", "Everyone talked in a friendly atmosphere."]
  ]],
  22: ["人から物を譲ってもらう＝have someone transfer or sell an item to you. The price 30万円 shows that 譲る need not mean giving something for free.", [
    ["ゆずって is correct: the friend transferred ownership of the car for an agreed price.", "Use 譲る for giving or selling something to another person, or yielding a seat or place.", "友達に自転車を譲ってもらいました。", "A friend passed their bicycle on to me."],
    ["つかんで means gripping or grasping. It does not express transferring ownership of a car.", "Use ～をつかむ for taking hold of something, including an opportunity figuratively.", "手すりをつかんでください。", "Please hold on to the handrail."],
    ["とどいて is the intransitive 届く, 'arrive.' It does not make the required transfer-to-me construction here.", "Use 荷物が届く for a parcel arriving; use 届けてもらう when someone delivers it for you.", "今朝、荷物が届きました。", "The parcel arrived this morning."],
    ["わたして means handing something over. It can describe passing an object, but 譲ってもらう is the best match for buying ownership of a car from a friend.", "Use 渡す for physically handing over a document, key, or object.", "受付で書類を渡しました。", "I handed over the documents at reception."]
  ]]
};

Object.assign(TEST2_STUDY_NOTES, {
  23: ["ややこしい＝complicated or confusing. Choose a synonym for complexity, not merely difficulty.", [
    ["簡単 means easy or uncomplicated, the opposite of ややこしい here.", "Use 簡単な for something easy to do or understand.", "簡単な料理を作りました。", "I made a simple dish."],
    ["困難 means difficult. Something can be hard without having tangled details; 複雑 is the closer synonym.", "Use 困難な or ～するのは困難だ for something hard to accomplish.", "一日で終えるのは困難です。", "It is difficult to finish in one day."],
    ["複雑 means complex, matching the confusing details suggested by ややこしい.", "Use 複雑な for procedures, structures, relationships, or situations with many connected parts.", "手続きが複雑です。", "The procedure is complicated."],
    ["単純 means simple in structure, reversing the meaning of ややこしい.", "Use 単純な for an uncomplicated mechanism or explanation.", "原因は単純でした。", "The cause was simple."]
  ]],
  24: ["あらかじめ＝前もって: beforehand. The key is acting before the main event, rather than merely doing something first.", [
    ["前もって is correct: both expressions mean taking action in advance.", "Use 前もって／あらかじめ with 予約する, 調べる, 知らせる, or 用意する.", "前もって時間を知らせてください。", "Please tell me the time in advance."],
    ["最初に means first. A first step can happen after an event starts, so it need not mean beforehand.", "Use 最初に to identify the first action in a sequence.", "最初に名前を書いてください。", "First, please write your name."],
    ["後で means afterward, the opposite time relationship from preparing beforehand.", "Use 後で for something following another event or happening later.", "後で電話します。", "I will call later."],
    ["必ず means certainly or without fail. It expresses certainty or a requirement, not timing.", "Use 必ず when an action must happen or an outcome is certain.", "明日は必ず来てください。", "Please be sure to come tomorrow."]
  ]],
  25: ["リゾート＝a vacation destination, closest here to 保養地（ほようち）. An amusement park can be part of a resort, but is a narrower concept.", [
    ["牧草地 is pasture for grazing animals, not a vacation destination.", "Use 牧草地（ぼくそうち）for land used for grass or grazing livestock.", "牛が牧草地で草を食べています。", "The cows are eating grass in the pasture."],
    ["住宅地 is a residential area, primarily for living rather than holiday recreation.", "Use 住宅地（じゅうたくち）for a district occupied mainly by homes.", "静かな住宅地に住んでいます。", "I live in a quiet residential area."],
    ["遊園地 means amusement park, a specific entertainment facility rather than the broader holiday destination.", "Use 遊園地（ゆうえんち）for a park with rides and other attractions.", "子供と遊園地に行きました。", "I went to an amusement park with my child."],
    ["保養地 is correct: a place for a restful stay or holiday, matching a resort destination.", "Use 保養地 for a holiday or rest destination, often by the sea or in the mountains.", "湖の近くに保養地があります。", "There is a holiday resort near the lake."]
  ]],
  26: ["陽気（ようき）describes a cheerful, lively disposition. It is about mood or personality, not merely how much someone speaks.", [
    ["おしゃべりな means talkative. Someone can be talkative without being cheerful.", "Use おしゃべりな人 for someone who talks a lot; the tone can be affectionate or critical.", "弟はおしゃべりな子です。", "My younger brother is a talkative child."],
    ["落ち着いた means calm or composed, not lively and cheerful.", "Use 落ち着いた for a calm person, voice, manner, or atmosphere.", "落ち着いた声で話してください。", "Please speak in a calm voice."],
    ["明るく楽しい correctly paraphrases 陽気な: cheerful and fun to be around.", "Use 陽気な人, 陽気な性格, or 陽気に笑う.", "彼は陽気な人です。", "He is a cheerful person."],
    ["少し変わった means a little unusual or eccentric, not cheerful.", "Use 変わった＋noun for something unconventional; take care when describing people.", "少し変わった形の花です。", "It is a flower with a slightly unusual shape."]
  ]],
  27: ["了解する＝understand and acknowledge. Distinguish hearing information, understanding it, and passing it on.", [
    ["聞きました means I heard or asked. Hearing about the meeting does not necessarily confirm understanding.", "Use ～を聞く for hearing information or asking a question.", "先生から予定を聞きました。", "I heard the schedule from my teacher."],
    ["わかりました is correct: it acknowledges understanding the information.", "Use わかりました to acknowledge instructions; 承知しました is common in more formal service settings.", "集合時間は九時ですね。わかりました。", "We meet at nine, right? Understood."],
    ["伝えました means I conveyed it, an outward communication rather than acknowledgment.", "Use 人に内容を伝える for delivering a message or explaining information.", "変更を同僚に伝えました。", "I told my colleagues about the change."],
    ["知らせました means I notified someone, rather than confirming my own understanding.", "Use 人に～を知らせる for informing someone of an event or fact.", "家族に無事を知らせました。", "I let my family know I was safe."]
  ]],
  28: ["たちまち emphasizes a rapid result or change, often something striking. The printed key chooses selling out immediately; routine prompt actions often suit すぐ or さっそく better.", [
    ["Starting homework promptly is an ordinary intentional action; すぐに is the more natural choice here. This is a best-fit distinction, not a ban on intentional events with たちまち.", "Use すぐに for doing something promptly after arriving or receiving an instruction.", "帰宅すると、すぐに宿題を始めました。", "As soon as I got home, I started my homework."],
    ["The product selling out in no time is exactly the rapid outcome たちまち highlights.", "Use たちまち with rapid results such as 売り切れる, 広まる, 暗くなる, or 消える.", "うわさはたちまち広まりました。", "The rumor spread in no time."],
    ["The ambulance promptly transporting a patient is better described with すぐに or 急いで; this sentence does not foreground a striking transformation.", "Use すぐに運ぶ for prompt transport or 急いで運ぶ for transporting in a hurry.", "救急車がすぐに病院へ運んでくれました。", "The ambulance took me to the hospital straight away."],
    ["Crossing on a green light is a routine immediate action. すぐに or 一斉に is more natural in this test contrast.", "Use 一斉に when many people do something at the same time.", "人々が一斉に歩き始めました。", "People started walking together."]
  ]],
  29: ["会談（かいだん）is a formal discussion between representatives or important participants. Everyday conversation and family discussions normally use other words.", [
    ["Discussing travel with a friend is normally 相談する or 話し合う, rather than the formal 会談.", "Use 相談する to discuss plans or seek someone's input.", "友達と旅行の予定を相談しました。", "I discussed our travel plans with a friend."],
    ["Siblings discussing the family home normally 話し合う. 会談 is unnecessarily formal for the setting presented.", "Use ～について話し合う for considering a matter together.", "兄弟で実家について話し合いました。", "We siblings discussed the family home."],
    ["Chatting in the park is ordinary conversation, not a formal 会談.", "Use 会話する or おしゃべりする for casual social conversation.", "公園で友達とおしゃべりしました。", "I chatted with a friend in the park."],
    ["A president and prime minister holding formal talks is the standard setting for 会談.", "Use 首脳会談（しゅのうかいだん）or ～と会談する for formal talks between leaders or representatives.", "両国の首脳が会談しました。", "The leaders of the two countries held talks."]
  ]],
  30: ["深刻（しんこく）＝grave or serious, particularly for harmful situations. It is not the general word for physical depth or sincere effort.", [
    ["深刻に呼吸する does not mean breathing deeply. Physical depth calls for 深く or 深呼吸.", "Use 深く息を吸う or 深呼吸する to take a deep breath.", "ゆっくり深く息を吸ってください。", "Please breathe in slowly and deeply."],
    ["Global warming becoming more serious is a natural use of 深刻.", "Use 深刻な問題, 深刻な影響, or 問題が深刻になる.", "水不足は深刻な問題です。", "Water shortages are a serious problem."],
    ["深刻に付き合う does not naturally mean a committed romantic relationship. The intended quality is sincerity, not a grave problem.", "Use 真剣に付き合う for a serious romantic relationship.", "二人は真剣に付き合っています。", "The two are in a serious relationship."],
    ["深刻な遅刻 is not the natural everyday expression intended here. 大幅な遅刻 describes being very late; 深刻 could describe grave consequences of lateness.", "Use 大幅に遅れる for a substantial delay.", "電車が大幅に遅れました。", "The train was substantially delayed."]
  ]],
  31: ["抱える（かかえる）can mean holding in one's arms or bearing ongoing responsibilities. In the answer, three children are dependents to care for.", [
    ["子供を3人抱える naturally means having three children to support or look after.", "Use 抱える for dependents, responsibilities, debts, or problems, as well as armfuls of objects.", "彼は大きな問題を抱えています。", "He has a major problem to deal with."],
    ["A peanut is too small for the ordinary image of holding in one's arms. Use つまむ or 手に取る.", "Use つまむ for picking up a small item with the fingertips.", "ピーナッツを一粒つまみました。", "I picked up a peanut with my fingertips."],
    ["A tree with a nest is not normally described as 抱えている in this practical warning.", "Use ～に巣がある or 巣ができている to locate a nest.", "庭の木にハチの巣ができています。", "There is a wasp nest in the tree in the garden."],
    ["Holding a wineglass in one hand normally uses 持つ. 抱える suggests holding within or against one's arms.", "Use 片手に持つ for holding a small object in one hand.", "グラスを片手に持ちました。", "I held the glass in one hand."]
  ]],
  32: ["一気に（いっきに）＝in one go or in a sustained burst. Look for an action completed without stopping, rather than simply a sudden perception.", [
    ["一気に考えた does not clearly express the sustained completion tested here. 一瞬考えた describes a moment of thought; 一生懸命考えた describes effort.", "Use 一瞬 for a very brief moment.", "一瞬考えましたが、わかりませんでした。", "I thought for a moment, but I did not know."],
    ["Mount Fuji suddenly coming into view is better expressed with 急に or 突然; there is no sustained action being completed.", "Use 急に見えてくる when something suddenly becomes visible.", "山が急に見えてきました。", "The mountain suddenly came into view."],
    ["一気に集中する does not express the intended contrast with doing two jobs at once. 一つの仕事に集中する states that idea.", "Use 集中する for directing attention to a task; 一度に means at one time.", "一つの仕事に集中しましょう。", "Let us concentrate on one task."],
    ["Reading the book in one sitting is a natural use of 一気に. Its interest explains why the reader kept going.", "Use 一気に読む／飲む／仕上げる for completing something in one go.", "小説を一気に読みました。", "I read the novel in one sitting."]
  ]],
  33: ["Plain clause＋かのように＝as if that clause were true. The grandmother did not literally become a girl again; the comparison describes her joy.", [
    ["ほど measures degree, but 少女に戻ったほど喜んだ does not naturally express this imagined manner.", "Use ～ほど for degree, as in 泣きたいほど嬉しい.", "泣きたいほど嬉しかったです。", "I was so happy I wanted to cry."],
    ["らしく does not turn the past clause into the required comparison. 少女らしく would mean girlishly, but requires changing the supplied sentence.", "Use Nらしく for behavior characteristic of N. Clause＋らしい has a separate inference/hearsay use.", "彼は子供らしく笑いました。", "He laughed like a child."],
    ["かのように correctly introduces an imaginary comparison: she rejoiced as if she were a girl again.", "Use plain clause＋かのように＋verb for a figurative or unreal comparison.", "彼は何も知らないかのように話しました。", "He spoke as if he knew nothing."],
    ["そうに cannot directly follow 戻った in the appearance construction. 戻りそう would mean looking about to return, a different meaning.", "Use adjective stem＋そうに for an apparent manner.", "祖母は嬉しそうに笑いました。", "My grandmother smiled happily."]
  ]],
  34: ["い-adjective stem＋がる describes a shown feeling or reaction: 珍しい→珍しがる. The friend's questions show that Japanese objects seem novel to them.", [
    ["珍しくて describes a thing being unusual, but supplies no verb that can take 日本の物を何でも as its object.", "Use 珍しくて for the property of the thing, with an appropriate sentence structure.", "この花は珍しくて、人気があります。", "This flower is unusual and popular."],
    ["珍しくして is not the verb for finding something novel. ～くする instead means making something have a quality.", "Use adjective stem＋くする for changing a state.", "部屋を明るくしました。", "I made the room brighter."],
    ["珍しがって correctly describes the friend's observable reaction and takes the objects found novel with を.", "Use ～を珍しがる for reacting to something as unusual. ～がる often describes observed feelings; it is not absolutely restricted to one grammatical person.", "友人は自動販売機を珍しがっていました。", "My friend found the vending machines novel."],
    ["珍しいので gives a reason, but the existing を phrase lacks a suitable verb. A rewritten 日本の物は何でも珍しいので could express a similar idea.", "Use clause＋ので for a reason, keeping the right particles for its predicate.", "珍しい物が多いので、この店によく行きます。", "I often visit this shop because it has many unusual things."]
  ]],
  35: ["Nを通じて＝through N as a channel or intermediary. The media are how the information was obtained.", [
    ["にとって means from someone's perspective. It does not mark the medium used to obtain information.", "Use Nにとって with an evaluation of what matters or is useful to N.", "これは学生にとって便利です。", "This is convenient for students."],
    ["にわたって marks an extent in time, space, or range, not an information channel.", "Use period／area＋にわたって for something extending across it.", "会議は三日間にわたって続きました。", "The meeting continued for three days."],
    ["を込めて means putting a feeling or intention into an action. マスコミ is not such a feeling.", "Use 感謝／心／気持ち＋を込めて for doing something with gratitude, sincerity, or feeling.", "感謝を込めて手紙を書きました。", "I wrote a letter expressing my gratitude."],
    ["を通じて correctly makes the media the channel through which information was obtained.", "Use Nを通じて for a medium, intermediary, or experience.", "友人を通じて彼を知りました。", "I got to know him through a friend."]
  ]],
  36: ["～ものですから politely gives a personal explanation or excuse. This apologetic email explains forgetting documents while in a hurry, so the key prefers もの.", [
    ["急いでいたのですから is grammatically possible. It gives an explanatory reason, but ものですから more conventionally presents this apologetic personal excuse.", "Use ～のですから to emphasize an explanatory reason or established premise; assess its tone in context.", "大切な書類なのですから、なくさないでください。", "These are important documents, so please do not lose them."],
    ["急いでいたことですから nominalizes the event but does not form the usual personal-excuse expression.", "Use ～ということです to explain or report a fact, rather than replacing もの with こと here.", "つまり、会議は中止ということです。", "In other words, the meeting is canceled."],
    ["もの correctly forms ～ものですから, explaining the personal circumstances behind an unfortunate result.", "Use plain clause＋ものですから; nouns and な-adjectives take なものですから.", "道に迷ったものですから、遅れました。", "I was late because I got lost."],
    ["急いでいたためですから is awkwardly overlayered in this apology. 急いでいたため、… can give a factual cause, but requires removing the supplied ですから.", "Use clause＋ため（に）for a comparatively formal or factual cause.", "雪のため、電車が遅れました。", "The train was delayed because of snow."]
  ]],
  37: ["じゃなきゃ is casual でなければ. Nじゃなきゃダメ？ asks whether N is required: 'Does it have to be in color?'", [
    ["じゃなきゃ correctly asks whether a non-color copy would be unacceptable.", "Use Nじゃなきゃダメ in casual conversation; Nでなければなりません is more formal.", "今日じゃなきゃダメですか。", "Does it have to be today?"],
    ["じゃなくて introduces a correction, not the required conditional 'unless it is color.'",
      "Use AじゃなくてB when correcting A to B.", "青じゃなくて、赤をください。", "Please give me red, not blue."],
    ["だって can mean even N. カラーだってダメ would mean even color is unacceptable, reversing the intended condition.", "Use Nだって for a casual emphatic 'even N.'",
      "子供だってわかります。", "Even a child understands."],
    ["なんて expresses surprise or dismissiveness; it does not state the requirement confirmed in the reply.", "Use Nなんて when reacting strongly to or belittling an idea; it can sound dismissive.", "そんな話なんて信じません。", "I do not believe a story like that."]
  ]],
  38: ["Plain form＋はず＝what one expects or is confident should be true. 入れたはずのカギ is the key the speaker remembers putting in the bag.", [
    ["入れたことのカギ does not form this noun modifier. ～たこと describes an experience or fact, not an expected location.", "Use ～たことがある for past experience.", "京都に行ったことがあります。", "I have been to Kyoto."],
    ["入れたわけのカギ does not form the required modifier. わけ normally explains a reason or logical conclusion.", "Use ～わけだ when one fact explains another.", "十年住んでいたんですね。詳しいわけです。", "You lived there for ten years; that explains why you know it well."],
    ["べき expresses a duty or advisable action. It normally follows the dictionary form, not 入れた, and does not locate the key.", "Use dictionary-form verb＋べき for a duty or recommendation.", "約束は守るべきです。", "You should keep your promises."],
    ["はず correctly expresses a confident expectation based on memory.", "Use ～たはず for something believed to have happened; the belief may turn out to be mistaken.", "鍵は机に置いたはずです。", "I am sure I put the key on the desk."]
  ]],
  39: ["～だけのことはある＝live up to what one expects from someone's background or effort. His speed fits his former sprinting experience.", [
    ["だけのことはある correctly recognizes an ability as expected from that background.", "Use it when a result justifies effort, expense, reputation, or experience.", "毎日練習しただけのことはあります。", "The daily practice has certainly paid off."],
    ["ぐらいのことだ minimizes a matter as only that much. It does not praise the speed as expected from a background.", "Use ～ぐらいのこと for a relatively small matter, depending on context.", "手伝うぐらいのことはできます。", "I can at least do something like helping."],
    ["わけにはいかない expresses a restriction due to circumstances or obligations; it does not evaluate the running ability.", "Use dictionary form＋わけにはいかない when an action is not acceptable under the circumstances.", "今日は休むわけにはいきません。", "I cannot take the day off today."],
    ["というものだ makes an assessment such as 'that is what X is.' It does not specifically link ability to background as expected.", "Use ～というものだ to characterize or judge something, often with an evaluative noun.", "それは無理というものです。", "That is simply asking too much."]
  ]],
  40: ["Plain clause＋として can mean 'assuming that…'. Distinguish this from Nとして identifying a role, as in 教師として.", [
    ["からには treats a premise as accepted and commonly introduces commitment or obligation, rather than this hypothetical survey question.", "Use ～からには for committing to the consequence of a decision or fact.", "引き受けたからには、最後までやります。", "Now that I have accepted it, I will see it through."],
    ["として correctly establishes the assumption that the money is available before asking what the person wants to do.", "Use plain clause＋として for an assumption; と仮定して makes that meaning explicit.", "電車が止まったとして、どう帰りますか。", "Assuming the trains stopped, how would you get home?"],
    ["ものの means although. It contrasts a fact with an unexpected result rather than introducing an imagined premise.", "Use plain clause＋ものの for an outcome that fails to meet an expectation.", "本を買ったものの、まだ読んでいません。", "Although I bought the book, I have not read it yet."],
    ["には does not attach directly to ある here to introduce this assumption. あるにはある is a separate concessive pattern.", "Use dictionary-form verb＋には to discuss what is needed to do something.", "合格するには、練習が必要です。", "Practice is necessary to pass."]
  ]],
  41: ["Verb stem＋つつある＝a change is in progress. The posters show that environmental awareness is gradually spreading.", [
    ["広まるしかない states there is no alternative but to spread, rather than reporting an observed change.", "Use dictionary form＋しかない for having no other option.", "電車がないので、歩くしかありません。", "There are no trains, so we have no choice but to walk."],
    ["広まりかねない describes an unwelcome possibility. The writer observes a welcome development already underway.", "Use verb stem＋かねない for a risk of an undesirable result.", "このままでは事故が起こりかねません。", "If things continue like this, an accident could happen."],
    ["広まりつつある correctly describes awareness in the process of spreading.", "Use verb stem＋つつある for gradual or developing changes, especially in writing.", "町は少しずつ変わりつつあります。", "The town is gradually changing."],
    ["広まってばかりいる emphasizes something happening continually or to the exclusion of other things, not this gradual development.", "Use ～てばかりいる for repeatedly doing one thing, often critically.", "弟はゲームをしてばかりいます。", "My younger brother does nothing but play games."]
  ]],
  42: ["～わりに＝considering / for that degree of…. A high price creates an expectation of good food, but the taste falls short.", [
    ["ながら can express concession, so 高いながら is not simply an impossible form. わりに is the more precise best fit for judging quality relative to price.", "Use ～ながら（も）for contrasting features, often acknowledging a limitation alongside a positive quality.", "狭いながらも快適な部屋です。", "It is a small but comfortable room."],
    ["あげく gives a final result after a process. Bare 高い supplies neither that process nor the usual attachment.", "Use Vた＋あげく or Nの＋あげく after a long effort or sequence, often with an undesirable outcome.", "長く悩んだあげく、断りました。", "After agonizing over it for a long time, I declined."],
    ["わりに correctly compares the actual taste with the higher quality expected at this price.", "Use plain verb／い-adjective＋わりに, Nのわりに, and な-adjective＋なわりに.", "この店は安いわりにおいしいです。", "This restaurant is good for how inexpensive it is."],
    ["たびに means every time. It normally follows a dictionary-form verb or Nの and cannot express this price-quality mismatch after 高い.", "Use Vる＋たびに or Nの＋たびに for repeated occasions and their results.", "この歌を聞くたびに、故郷を思い出します。", "Every time I hear this song, I think of my hometown."]
  ]],
  43: ["お＋verb stem＋ください politely asks the listener to act. The guest is to take the umbrella, rather than the employee offering to carry it personally.", [
    ["お持ちしましょう offers the employee's own action, 'Let me carry it.' This is grammatical humble speech but changes who takes the umbrella.", "Use お持ちします／お持ちしましょう（か）when you carry something for someone else.", "お荷物は私がお持ちしましょう。", "Let me carry your luggage."],
    ["ください correctly forms お持ちください, a respectful request that the guest take or carry the umbrella.", "Use お＋verb stem＋ください for respectful requests, as in お待ちください.", "どうぞ、この傘をお持ちください。", "Please take this umbrella."],
    ["お持ちになります respectfully describes the guest's action, but states it rather than inviting the guest to act.", "Use お＋verb stem＋になる for another person's action; add か to ask about it.", "この資料もお持ちになりますか。", "Will you take these documents too?"],
    ["お持ちしてください mixes the humble お持ちする pattern with a request for the guest to act. The standard respectful request is お持ちください.", "Use 持ってきてください for an ordinary polite request, or お持ちください for a respectful one.", "明日は身分証をお持ちください。", "Please bring identification tomorrow."]
  ]],
  44: ["問題なのではないか→問題なんじゃないか expresses a tentative concern: 'might this be a problem?' The embedded か retains the question before と思っている.", [
    ["なんじゃない lacks the explicit question marker and can read as denying a problem in this quoted thought. With questioning intonation it can mean something else; the key chooses the explicit embedded question.", "Use ～なんじゃない？ as an informal spoken question when context and intonation make that reading clear.", "彼は学生なんじゃない？", "Isn't he a student?"],
    ["なんじゃないか correctly conveys the suspicion that very low prices may conceal a wages problem.", "Use Nなんじゃないかと思う for a tentative explanatory judgment; なのではないか is less conversational.", "それは問題なんじゃないかと思います。", "I think that might be a problem."],
    ["じゃない makes 問題じゃない, 'not a problem,' reversing the concern under the intended declarative reading.", "Use Nじゃない for an informal negative statement; Nではない is more formal.", "これは私のかばんじゃないです。", "This is not my bag."],
    ["問題だろうかと思っている is grammatically possible but expresses a more open wondering question. The key prefers なんじゃないか for the tentative concern supported by the wages issue.", "Use ～だろうか when wondering or deliberating about an uncertainty; it is not bad Japanese in itself.", "この方法で大丈夫だろうか。", "I wonder whether this method will be all right."]
  ]]
});

Object.assign(TEST2_STUDY_NOTES, {
  45: ["Vる＋くらいなら＝rather than doing that. All four choices belong in the finished sentence; only くらい occupies the second slot marked ★.", [
    ["私 is needed, but in slot 4, immediately before the supplied にください. 私に identifies the recipient.", "Use 人に＋giving verb for the recipient: 私にください, 友達にあげる.", "その本を私にください。", "Please give me that book."],
    ["くらい is the ★ answer in slot 2. It follows 捨てる and combines with なら to contrast throwing it away with giving it to the speaker.", "Use Vるくらいなら、～ほうがいい／～てください when preferring an alternative to an undesirable action.", "捨てるくらいなら、誰かにあげましょう。", "Rather than throw it away, let us give it to someone."],
    ["捨てる is needed in slot 1, not the second ★ slot. It must directly precede くらいなら.", "Use 捨てる for throwing something away; its dictionary form can modify くらい in this pattern.", "古い雑誌を捨てます。", "I will throw away the old magazines."],
    ["なら belongs in slot 3, completing 捨てるくらいなら. It cannot replace くらい in the second slot.", "Use ～なら for a condition or a topic taken up from the conversation; here it completes the comparison pattern.", "使わないなら、貸してください。", "If you are not using it, please lend it to me."]
  ], {order: [3, 2, 4, 1], star: 2, sentence: "その上着、捨てるくらいなら私にください。"}],
  46: ["Counterfactual: ～ていなければ、今ごろ～ていたに違いない. The speaker imagines the career he would have had if the injury had not occurred.", [
    ["今ごろ is the ★ answer in slot 3. It sets the imagined present result after the condition していなければ.", "Use 今ごろ for about now; with a counterfactual, it can mean 'by now, if things had been different.'",
      "今ごろ、彼は家にいるでしょう。", "He is probably at home by now."],
    ["して belongs in slot 1 after 大けがを, then joins いなければ. It is not the third ★ slot.", "Use 大けがをする for suffering a serious injury; していなければ negates that past circumstance in this counterfactual.", "事故で大けがをしました。", "I was seriously injured in an accident."],
    ["いなければ belongs in slot 2 after して, completing the condition. It cannot occupy ★ without breaking していなければ.", "Use ～ていなければ for 'if someone had not done / were not doing…,' with the time supplied by context.", "あの時、手伝ってくれていなければ、困ったでしょう。", "If you had not helped me then, I would have been in trouble."],
    ["総理大臣になっていた belongs in slot 4, where に違いない attaches to the imagined result.", "Use plain clause＋に違いない for a strong inference; it expresses confidence, not an official confirmation.", "毎日練習していたに違いありません。", "They must have been practicing every day."]
  ], {order: [2, 3, 1, 4], star: 3, sentence: "山田氏は、事故で大けがをしていなければ今ごろ総理大臣になっていたに違いない。"}],
  47: ["Embedded question: どんなに＋object＋心配している＋か. The entire question becomes the thing someone has considered.", [
    ["心配している belongs in slot 3, after あなたのことを. It is a necessary verb phrase, but ★ is slot 2.", "Use 人のことを心配する to worry about someone, rather than confusing it with the person who worries.", "母は弟のことを心配しています。", "My mother is worried about my younger brother."],
    ["あなたのこと belongs in slot 1, before を. It identifies whom the mother is worried about.", "Use 人のこと for a person as the subject of thoughts, feelings, or concern.", "いつもあなたのことを考えています。", "I am always thinking of you."],
    ["か belongs in slot 4, closing the embedded question before 考えたことがありますか. It is not the second ★ slot.", "Use question word＋clause＋か before verbs such as 知る, 考える, or わかる.", "どこに行くか考えています。", "I am thinking about where to go."],
    ["を is the ★ answer in slot 2. It attaches to あなたのこと and marks the object of 心配している.", "Use ～を心配する for the person or matter that causes concern.", "家族は私の健康を心配しています。", "My family is worried about my health."]
  ], {order: [2, 4, 1, 3], star: 2, sentence: "お国のお母さんがどんなにあなたのことを心配しているか考えたことがありますか。"}],
  48: ["Nにかかわらず＝regardless of N. Follow it with だれでも, 'anyone,' to describe an inclusive workplace.", [
    ["かかわらず is the ★ answer in slot 2, following に. Together they mean 'regardless of gender or nationality.'",
      "Use Nにかかわらず when a condition does not affect the result or eligibility.", "年齢にかかわらず参加できます。", "You can participate regardless of age."],
    ["に belongs in slot 1, directly after 性別や国籍. It is the particle required by にかかわらず.", "Learn にかかわらず as a whole expression; do not separate the particle from its following phrase.", "天候にかかわらず開催します。", "It will be held regardless of the weather."],
    ["でも belongs in slot 4, joining だれ to make だれでも. It cannot occupy ★ because にでも would leave かかわらず misplaced.", "Use question word＋でも for any: だれでも, いつでも, どこでも.", "いつでも連絡してください。", "Please contact me anytime."],
    ["だれ belongs in slot 3, before でも. The combined phrase makes anyone eligible to succeed there.", "Use だれでも for anyone, rather than だれ by itself, which asks who.", "この図書館はだれでも利用できます。", "Anyone can use this library."]
  ], {order: [2, 1, 4, 3], star: 2, sentence: "性別や国籍にかかわらずだれでも活躍できる会社に就職したいと思っています。"}],
  49: ["Purpose: Vる＋には. Comparison: AよりBほうがいい. The sentence recommends practical use as a way for children to understand a tool's danger.", [
    ["子供に理解させる belongs in slot 2, after 道具の危険性を. The causative means getting children to understand, but ★ is slot 3.", "Use 人に内容を理解させる when helping or making someone understand something.", "例を使って子供に意味を理解させます。", "I use examples to help children understand the meaning."],
    ["使わせないようにするより belongs in slot 4, where it supplies the less-preferred approach before the recommendation.", "Use AよりBほうがいい to compare approaches; 使わせない means not letting someone use something.", "禁止するより、理由を説明するほうがいいです。", "It is better to explain the reason than to forbid it."],
    ["道具の危険性を belongs in slot 1, directly after ナイフのような. を marks what the children are to understand.", "Use 危険性（きけんせい）for a risk or potential danger, with を when it is the object of understanding or explaining.", "薬の危険性を説明しました。", "I explained the risks of the medicine."],
    ["には is the ★ answer in slot 3. 理解させるには introduces the goal for which the following method is recommended.", "Use dictionary-form verb＋には to introduce a purpose, followed by a necessary or useful means.", "上達するには、練習が必要です。", "Practice is necessary to improve."]
  ], {order: [3, 1, 4, 2], star: 3, sentence: "ナイフのような道具の危険性を子供に理解させるには、使わせないようにするより積極的に使わせるほうがいい。"}],
  50: ["Track the contrast across sentences: the learner would not be praised; on the contrary, the listener might look puzzled. This calls for a stronger contrary outcome.", [
    ["それどころか is correct. It introduces something further in the opposite direction from the expected compliment: a look of incomprehension.", "Use Aない。それどころかB for 'not A; on the contrary / far from it, B.'",
      "暇ではありません。それどころか、とても忙しいです。", "I am not free. On the contrary, I am very busy."],
    ["それにしても means even so or still, often adding a reaction. It does not make this 'far from praise' progression as clearly.", "Use それにしても when reacting despite what has already been acknowledged.", "夏ですね。それにしても暑いです。", "It is summer, but even so, it is hot."],
    ["そうはいっても concedes a previous statement before qualifying it. Here the next sentence strengthens the lack of praise rather than softening it.", "Use そうはいっても when presenting a reservation about what has just been said.", "便利です。そうはいっても、値段が高いです。", "It is convenient. That said, it is expensive."],
    ["それにもかかわらず means despite that. A puzzled reaction is not an unexpected result despite the absence of praise; it reinforces that negative situation.", "Use それにもかかわらず for an outcome contrary to the expectation created by the previous fact.", "雨でした。それにもかかわらず、大勢来ました。", "It was raining. Nevertheless, many people came."]
  ]],
  51: ["Use the later evidence: she looked ペラペラ up in a dictionary, learned its meaning, and laughed. The blank concerns understanding the word, not just liking the praise.", [
    ["とてもうれしかった says she was delighted. It does not explain why she had to look up the expression or why the situation was funny.", "Use 嬉しかった for a happy response to news, praise, or a gift.", "ほめられて、とてもうれしかったです。", "I was very happy to be praised."],
    ["全然うれしくなかった says she felt no pleasure. Her complaint is related, but the immediate dictionary lookup specifically shows a lack of comprehension.", "Use 全然＋negative for not at all; 嬉しくない negates a feeling, not understanding.", "その知らせは全然うれしくありませんでした。", "I was not at all pleased by that news."],
    ["よくわかった means she understood well, contradicting the later need to find the meaning in a dictionary.", "Use よくわかる when an explanation or meaning is clear.", "説明を聞いて、よくわかりました。", "After hearing the explanation, I understood clearly."],
    ["全然わからなかった is correct: she did not understand the very compliment praising her fluency.", "Use 全然わからない for not understanding at all; the past form reports the earlier confusion.", "初めは意味が全然わかりませんでした。", "At first, I did not understand the meaning at all."]
  ]],
  52: ["Identify who does the praising and who receives it. 本人 is the learner receiving the compliment, so the required form is passive.", [
    ["ほめている means doing the praising. That would make the learner the praiser rather than the person being complimented.", "Use AがBをほめる when A praises B; を marks the recipient in the active sentence.", "先生は学生をほめています。", "The teacher is praising the student."],
    ["ほめられている correctly identifies the learner as the person being praised. Her inability to understand the praise creates the irony.", "Use BがAにほめられる when B is praised by A; に marks the praiser in the passive.", "学生は先生にほめられています。", "The student is being praised by the teacher."],
    ["ほめていない says someone is not doing the praising. It has both the wrong voice and the wrong polarity for the learner's situation.", "Use ～ていない to negate an ongoing action or current state; identify the actor first.", "先生は今、誰もほめていません。", "The teacher is not praising anyone right now."],
    ["ほめられていない is passive, but says the learner is not being praised. The passage explicitly says she was complimented.", "Use passive＋ていない when the person has not received the action.", "今日はまだ誰にもほめられていません。", "I have not been praised by anyone yet today."]
  ]],
  53: ["Follow the learner's request: she does not need empty praise; she wants the listener to use Japanese she can understand. ～なくてもいい means an action is unnecessary.", [
    ["言ってもらいたいと思う means she wants to be told she is good. That misses her request to prioritize understandable speech over praise.", "Use Vて＋もらいたい when you want someone to do something for you.", "もう一度説明してもらいたいです。", "I would like someone to explain it again."],
    ["言ってくれなくてもいい correctly means 'you do not need to tell me that I am good.' This makes her request for clear speech coherent.", "Use Vなくてもいい for 'do not have to'; くれる frames another person's action as directed toward the speaker.", "無理に来てくれなくてもいいですよ。", "You do not have to make a special effort to come."],
    ["言われたことがない means she has never been told that. It contradicts the described compliment and the opening statement about frequent praise.", "Use Vた＋ことがない for never having experienced an action, including passive experiences.", "そんなことを言われたことがありません。", "No one has ever said such a thing to me."],
    ["しょっちゅう言われている says she is told it frequently. That could fit the general topic, but does not express her point that praise is unnecessary compared with clear speech.", "Use しょっちゅう for very frequently, mainly in conversational Japanese.", "彼にはしょっちゅう会います。", "I see him very often."]
  ]],
  54: ["The teacher draws a lesson: we need to consider everyday vocabulary and teach it earlier. 考えないといけない is an obligation; the surrounding のではないか softens the conclusion.", [
    ["考えることはない means there is no need to think about it. That contradicts the teacher's lesson about improving what is taught.", "Use Vる＋ことはない to say there is no need to do something, often reassuringly.", "そんなに心配することはありません。", "There is no need to worry so much."],
    ["考えないといけない correctly states that teachers need to consider the vocabulary used in daily life.", "Use Vない＋といけない for a requirement; it literally says it will not do if the action is not taken.", "明日までに準備しないといけません。", "I have to prepare by tomorrow."],
    ["考えようとしている means trying or intending to think. It describes an attempt, rather than the newly recognized duty to review teaching content.", "Use volitional verb＋とする for attempting or being about to act.", "電車に乗ろうとしていました。", "I was about to get on the train."],
    ["考えてはいけない prohibits thinking about it, the opposite of the teacher's recommendation.", "Use Vて＋はいけない for prohibiting an action.", "ここに車を止めてはいけません。", "You must not park here."]
  ]]
});

const TEST2_NOTE_REFERENCES = {
  34: [["The Japan Foundation: describing observed feelings with がる", "https://www.irodori.jpf.go.jp/assets/data/pre-intermediate/pdf/ZZ_L12.pdf"]],
  36: [["The Japan Foundation: ものだから／ものですから", "https://www.jpf.go.jp/j/project/japanese/teach/tsushin/grammar/201209.html"]],
  40: [["The Japan Foundation: ものの and contrasting expectations", "https://www.jpf.go.jp/j/project/japanese/teach/tsushin/grammar/201209.html"]],
  43: [["Agency for Cultural Affairs: respectful and humble forms", "https://www.bunka.go.jp/seisaku/kokugo_nihongo/kokugo_shisaku/keigo/chapter4/detail.html"]]
};
