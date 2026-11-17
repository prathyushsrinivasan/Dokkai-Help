"use strict";

// Original study notes: pattern, four [reason, usage, Japanese, English] choices,
// and (for sentence-order questions) the complete source sentence and slot order.
// Examples of real or corrected forms never teach an invented distractor as a word.
const TEST1_STUDY_NOTES = {
  1: ["正直＝しょうじき: honest or truthful. Learn the whole word; 正 is しょう and 直 is じき in this compound.", [
    ["せいちょく uses possible readings of the individual characters, but it is not the established reading of 正直.","正 is せい in 正確（せいかく）, meaning accurate.","正確な情報が必要です。","We need accurate information."],
    ["せいじき gets the second half right, but 正 must be しょう in 正直.","Use 正直に with a verb when asking someone to speak honestly.","正直に答えてください。","Please answer honestly."],
    ["しょうじき is correct. The request not to lie calls for speaking honestly.","Use 正直な＋noun or 正直に＋verb for honesty in character or action.","彼は正直な人です。","He is an honest person."],
    ["しょうちょく has the correct first half, but 直 is じき in this particular word.","直 is ちょく in 直接（ちょくせつ）, meaning directly.","先生に直接聞きました。","I asked the teacher directly."]
  ]],
  2: ["独特＝どくとく: distinctive or characteristic. Pattern: 場所・人＋独特の＋noun, a feature peculiar to that place or person.", [
    ["とくど reverses the sounds and does not read 独特. 独 comes first and is どく.","独 is also どく in 独立（どくりつ）, independence.","兄は独立して店を開きました。","My older brother set up on his own and opened a shop."],
    ["どくとく is correct. The food is characteristic of the region visited.","Use 独特の for a distinctive flavor, style, atmosphere, or custom.","この料理には独特の香りがあります。","This dish has a distinctive aroma."],
    ["とくどく swaps the two characters' readings. 独 is どく and 特 is とく.","特 is とく in 特別（とくべつ）, meaning special.","今日は特別な日です。","Today is a special day."],
    ["とくとく incorrectly removes the voicing from the first syllable of 独特.","Compare 独特（どくとく）with 特徴（とくちょう）, a characteristic.","この町の特徴を説明します。","I will explain the characteristics of this town."]
  ]],
  3: ["合図＝あいず: a signal. Memorize the voiced ず; 合図をする means to give a signal, and 合図で means on a signal.", [
    ["あいず is correct. Someone will signal when the participants should start.","Use 合図をする for signaling and 合図を待つ for waiting for a signal.","先生の合図で走り始めました。","We started running at the teacher's signal."],
    ["こうず is not the reading of 合図. こうず is the reading of 構図, composition.","Use 構図 for the arrangement of elements in a picture or photograph.","写真の構図を考えます。","I think about the composition of the photograph."],
    ["あいと has the correct opening but replaces the required voiced ず with と.","図 is ず in 地図（ちず）too; learn the complete compound 合図.","地図で駅を探しました。","I looked for the station on a map."],
    ["ごうと is not 合図's reading; neither part fits this established compound.","合 can be ごう in 合計（ごうけい）, the total.","合計で千円です。","The total is one thousand yen."]
  ]],
  4: ["努める＝つとめる: make an effort. Vる＋ように努める expresses a deliberate effort to develop or maintain a behavior.", [
    ["おさめて can read 収めて or 納めて, but does not read 努めて.","Use 税金を納める for paying taxes; keep it separate from making an effort.","期限までに税金を納めます。","I pay my taxes by the deadline."],
    ["すすめて reads 勧めて or 進めて, rather than 努めて.","Use 勧める to recommend something and 進める to move something forward.","友達にこの本を勧めました。","I recommended this book to a friend."],
    ["ひろめて is 広めて, to spread something; it does not read 努めて.","Use 知識を広める for spreading knowledge to other people.","地域の歴史を広めたいです。","I want to spread knowledge of the area's history."],
    ["つとめて is correct. The speaker makes an effort to get up early.","Distinguish 努める, make an effort, from 勤める, work for an organization.","健康のために歩くように努めています。","I make an effort to walk for my health."]
  ]],
  5: ["家屋＝かおく: a house or building as a structure. The two on-readings are か＋おく; 屋 does not have its familiar や reading here.", [
    ["かや is not 家屋. かや can name a mosquito net, 蚊帳, which is a different word.","屋 is や in 本屋（ほんや）, a bookstore, but おく in 家屋.","駅前の本屋に行きます。","I am going to the bookstore in front of the station."],
    ["かおく is correct. Old Japanese houses are lined up in the hometown.","Use 家屋 for buildings in descriptions of streets, construction, or damage.","台風で多くの家屋が被害を受けました。","Many houses were damaged by the typhoon."],
    ["いえや combines familiar kun-readings, but they do not form the word 家屋.","家 alone can be いえ, meaning a house or home.","新しい家に引っ越しました。","I moved to a new house."],
    ["いえおく mixes readings in a way that does not produce 家屋's reading.","Learn 家屋（かおく）with 屋上（おくじょう）to remember 屋's おく reading.","屋上から町が見えます。","You can see the town from the rooftop."]
  ]],
  6: ["辞める＝leave a job or position. The planned career change identifies resignation, so use 辞 rather than 止, which usually marks stopping an activity.", [
    ["退めて is not the standard spelling of やめて in this sentence about resigning.","A standard word using 退 is 退職（たいしょく）, leaving employment.","父は来月退職します。","My father will retire next month."],
    ["引めて does not spell やめて. 引 is associated with pulling or withdrawing.","Use 引く（ひく）for pulling; it cannot substitute for 辞める here.","ドアを手前に引いてください。","Please pull the door toward you."],
    ["止めて can spell やめて when stopping an activity, but resigning from a company requires 辞めて here.","Use 止める for stopping an action or habit, such as smoking.","たばこをやめました。","I stopped smoking."],
    ["辞めて is correct: 山田 plans to leave the company and change jobs.","Use 会社を辞める or 仕事を辞める for leaving employment.","会社を辞めて留学しました。","I left my company and went abroad to study."]
  ]],
  7: ["述べる＝のべる: state or express. 意見を述べる and 理由を述べる are useful combinations; the other characters belong to different verbs.", [
    ["述べる is correct. The speaker finds expressing personal opinions difficult.","Use 内容を述べる for stating an opinion, reason, or account in words.","会議で自分の意見を述べました。","I expressed my opinion at the meeting."],
    ["込べる is not the spelling of のべる. 込 is used in verbs about entering or putting something in.","A real verb is 込める（こめる）, to put a feeling or effort into something.","心を込めて手紙を書きました。","I put my heart into writing the letter."],
    ["迷べる is not a standard verb. 迷 belongs in 迷う, meaning to be lost or unsure.","Use 道に迷う for losing your way and 選択に迷う for indecision.","駅までの道に迷いました。","I lost my way to the station."],
    ["迎べる does not spell のべる. The actual verb with 迎 is 迎える.","Use 迎える（むかえる）for welcoming someone or going to meet them.","空港で友達を迎えます。","I will meet my friend at the airport."]
  ]],
  8: ["保険＝ほけん: insurance. 健康保険 is health insurance; 保 relates to protection and 険 is the required second character.", [
    ["補件 is not the spelling of insurance. 補 means supplement; 件 refers to a matter or case.","Use 補足（ほそく）for supplementary information or an additional explanation.","説明を少し補足します。","I will add a little to the explanation."],
    ["補健 is tempting beside 健康, but does not spell 保険 meaning insurance.","保健（ほけん）is a different real word about maintaining health; notice 保 rather than 補.","保健室で休みました。","I rested in the school nurse's office."],
    ["保険 is correct. 健康保険に入る means to enroll in health insurance.","Use 保険に入る for taking out insurance and 保険料 for premiums.","旅行の前に保険に入りました。","I took out insurance before the trip."],
    ["保倹 has the correct first character but uses 倹 instead of 険.","倹 appears in 倹約（けんやく）, meaning economizing or thrift.","旅行のために倹約しています。","I am economizing to save for a trip."]
  ]],
  9: ["省略＝しょうりゃく: omission. 省略する means leave something out, often a detail that is unnecessary or understood from context.", [
    ["少約 does not spell しょうりゃく. 少 means few, and 約 does not supply りゃく.","Use 少量（しょうりょう）for a small amount; it is unrelated to omitting text.","塩を少量加えます。","I add a small amount of salt."],
    ["省略 is correct. The speaker proposes omitting unimportant information.","Use 説明を省略する or 主語を省略する for leaving out an explanation or subject.","時間がないので説明を省略します。","I will omit the explanation because there is no time."],
    ["小約 uses neither of the characters required in 省略.","小 is しょう in 小説（しょうせつ）, a novel.","日本語の小説を読んでいます。","I am reading a novel in Japanese."],
    ["削略 resembles words about removing things, but is not the standard spelling of しょうりゃく.","Use 削除（さくじょ）for deleting a file or piece of text.","古いファイルを削除しました。","I deleted the old file."]
  ]],
  10: ["報道＝ほうどう: news reporting. 報道陣 collectively describes the reporters covering an event; 報 gives the sense of reporting information.", [
    ["放道 is not the spelling of news reporting. 放 belongs to words about releasing or broadcasting.","Use 放送（ほうそう）for a radio or television broadcast.","試合はテレビで放送されます。","The match will be broadcast on television."],
    ["放導 uses characters associated with releasing and guiding, not the required word 報道.","導 is used in 指導（しどう）, instruction or guidance.","先生の指導を受けています。","I am receiving guidance from the teacher."],
    ["報道 is correct. The winning athlete was surrounded by members of the press.","Use 報道する for reporting news and 報道陣 for the gathered reporters.","新聞は事故について報道しました。","The newspaper reported on the accident."],
    ["報導 has a related appearance but is not the standard spelling required for 報道陣 in this question.","Remember 報道 with 道; 報告（ほうこく）is another useful reporting word.","上司に結果を報告しました。","I reported the results to my supervisor."]
  ]],
  11: ["副＋noun marks a secondary or accompanying function. 副作用＝ふくさよう is a medicine's side effect, separate from its intended effect.", [
    ["次 means next in sequence, but 次作用 is not the word for a side effect.","Use 次回（じかい）for the next occasion or installment.","次回は金曜日に集まります。","We will meet on Friday next time."],
    ["副 is correct. 副作用 describes an accompanying, potentially unwanted effect of medicine.","副 also appears in 副社長, a vice-president, indicating a secondary role.","この薬には副作用があります。","This medicine has side effects."],
    ["後 means after or behind, but 後作用 is not the intended compound 副作用.","Use 後半（こうはん）for the latter half of an event or period.","試合の後半に点が入りました。","A point was scored in the second half of the match."],
    ["伴 suggests accompanying, but cannot replace 副 in the fixed word 副作用.","Use 伴う（ともなう）for something that accompanies or entails something else.","この仕事には危険が伴います。","This work involves danger."]
  ]],
  12: ["時間帯＝じかんたい: a time period or slot. ～帯 groups a range; here it is the stretch from around 7:30 to 9:00.", [
    ["内 means within, but 時間内 refers to a time limit rather than a recurring period of the day.","Use 時間内に for completing an action within the allowed time.","時間内に問題を解きました。","I solved the problems within the time limit."],
    ["幅 means width. 時間の幅 can describe a span, but 時間幅 is not the intended expression here.","Use 幅（はば）for physical width or a range of variation.","この道は幅が広いです。","This road is wide."],
    ["中 means during or inside, but 時間中 does not name the commuting time slot here.","Use 授業中（じゅぎょうちゅう）for during a lesson.","授業中は静かにしてください。","Please be quiet during the lesson."],
    ["帯 is correct. 時間帯 names the period when the trains are crowded.","Use この時間帯 or 朝の時間帯 when discussing schedules and busy periods.","この時間帯は電車が混みます。","The trains are crowded at this time of day."]
  ]],
  13: ["取引先＝とりひきさき: a business client or partner. ～先 often identifies the destination or other party in a professional relationship.", [
    ["屋 identifies a shop or someone in a trade, but 取引屋 is not the neutral word for a business client.","Use 本屋 or 花屋 for a shop selling a particular kind of goods.","花屋で花を買いました。","I bought flowers at a flower shop."],
    ["者 identifies a person, but 取引者 is not the customary business expression used for this visit.","Use 担当者（たんとうしゃ）for the person responsible for a matter.","担当者に連絡してください。","Please contact the person in charge."],
    ["先 is correct. The samples were taken to a business partner or client.","Compare 取引先 with 勤務先, your workplace, and 就職先, a new employer.","取引先にメールを送りました。","I sent an email to a business client."],
    ["手 can identify a person in some words, but 取引手 is not the required client expression.","Use 取引相手 when explicitly referring to the other party in a transaction.","取引相手と条件を確認します。","I will confirm the terms with the other party."]
  ]],
  14: ["不器用＝ぶきよう: clumsy or lacking manual skill. Learn the fixed prefix 不; it explains difficulty with knitting and sewing.", [
    ["不 is correct. 不器用 describes the lack of the skill 器用.","Use 不器用な人 for a clumsy person and 手先が不器用 for poor manual dexterity.","私は手先が不器用です。","I am not good with my hands."],
    ["非 is a negative prefix, but 非器用 is not the established opposite of 器用.","非 appears in 非公式（ひこうしき）, unofficial.","これは非公式な会議です。","This is an unofficial meeting."],
    ["否 means negation or refusal, but 否器用 is not a standard word.","Use 否定（ひてい）for denial or negating a claim.","彼はそのうわさを否定しました。","He denied the rumor."],
    ["反 means opposition, but 反器用 does not express being clumsy.","Use 反対（はんたい）for opposition or the opposite direction.","その意見には反対です。","I disagree with that opinion."]
  ]],
  15: ["期待外れ＝きたいはずれ: disappointing or below expectations. ～外れ can describe something that misses what was expected.", [
    ["破れ means a tear or being defeated, but 期待破れ is not the fixed expression for disappointment.","Use 夢が破れる for a dream being dashed.","優勝する夢が破れました。","The dream of winning the championship was dashed."],
    ["崩れ means collapse or loss of shape, but 期待崩れ is not the required compound.","Use 天気が崩れる for the weather turning bad.","午後から天気が崩れました。","The weather turned bad in the afternoon."],
    ["外れ is correct. The new employee did not live up to the initially high expectations.","Use 期待外れだった for something that proved disappointing.","楽しみにしていた映画は期待外れでした。","The film I had been looking forward to was disappointing."],
    ["離れ means separation, but 期待離れ is not the standard expression here.","Use 親離れ（おやばなれ）for becoming independent of one's parents.","子どもが少しずつ親離れしています。","The child is gradually becoming independent of their parents."]
  ]],
  16: ["寄付＝きふ: a donation. 寄付を集める means to collect voluntary contributions for a person, organization, or cause.", [
    ["預金 is money deposited in a bank, rather than voluntary contributions for disaster victims.","Use 銀行に預金する for depositing money in a bank.","銀行に預金しました。","I deposited money in the bank."],
    ["寄付 is correct. The people outside the station are collecting donations for earthquake victims.","Use 寄付をする for donating and 寄付を集める for collecting donations.","被災地のために寄付を集めています。","We are collecting donations for the disaster area."],
    ["会費 is a membership or participation fee. No club membership or event fee is being collected here.","Use 会費を払う for paying the dues of a group you belong to.","毎月、会費を払っています。","I pay membership dues every month."],
    ["費用 means expenses or costs. It does not specifically identify charitable contributions.","Use 費用がかかる for an activity costing money.","修理には費用がかかります。","The repairs will cost money."]
  ]],
  17: ["さっぱり＋negative＝not at all. The lecture was too difficult to understand, so the negative わからなかった is the main clue.", [
    ["きっぱり means firmly or decisively. It usually describes a clear decision, refusal, or statement.","Use きっぱり断る for refusing without hesitation.","その申し出をきっぱり断りました。","I firmly declined the offer."],
    ["すっきり means refreshed, clear, or free of clutter. It does not express complete incomprehension here.","Use 頭がすっきりする for feeling mentally refreshed.","少し寝たら頭がすっきりしました。","My head felt clear after a short sleep."],
    ["さっぱり is correct. さっぱりわからない means to understand nothing at all.","With a negative verb, さっぱり emphasizes the complete absence of understanding or results.","この問題はさっぱりわかりません。","I do not understand this problem at all."],
    ["すっかり means completely, often with a change of state. It does not form the usual emphatic negative expression here.","Use すっかり忘れる for completely forgetting something.","約束をすっかり忘れていました。","I had completely forgotten the appointment."]
  ]],
  18: ["条件に当てはまる＝meet the conditions. ～に marks the criteria that a person or case fits; the notice addresses eligible scholarship applicants.", [
    ["当てはまる is correct. The applicants must meet the listed requirements.","Use 規則・条件・例に当てはまる when something fits a rule, condition, or example.","この条件に当てはまる人を探しています。","We are looking for someone who meets this condition."],
    ["突き当たる means reach the end of a path or encounter an obstacle, rather than meet eligibility criteria.","Use 壁に突き当たる for encountering a wall, literally or figuratively.","研究で大きな壁に突き当たりました。","I encountered a major obstacle in my research."],
    ["取りあげる means take up, address, or confiscate something. It does not mean fit a condition.","Use 問題を取り上げる for bringing an issue into discussion.","授業で環境問題を取り上げました。","We discussed environmental issues in class."],
    ["はまり込む means become deeply stuck or engrossed. It does not describe qualifying for a scholarship.","Use 穴にはまり込む for getting stuck in a hole.","タイヤが穴にはまり込んでしまいました。","The tire got stuck in a hole."]
  ]],
  19: ["～をターゲットとする＝target a group. Identify the intended customers: 中高年層 means middle-aged and older people.", [
    ["タイムリー means timely or well-timed. It cannot identify the people a product is aimed at.","Use タイムリーな情報 for information provided at a useful moment.","タイムリーな情報をありがとうございます。","Thank you for the timely information."],
    ["ターミナル is a terminal or transport hub, rather than a target audience.","Use バスターミナル for a bus terminal.","空港のターミナルで待っています。","I am waiting in the airport terminal."],
    ["タブレット is a tablet device or a tablet-shaped product, not a target market.","Use タブレットで読む for reading on a tablet device.","タブレットで新聞を読んでいます。","I am reading the newspaper on a tablet."],
    ["ターゲット is correct. The new products target middle-aged and older customers.","Use 人・層をターゲットとした商品 for products aimed at a particular group.","若者をターゲットとした商品です。","This product is aimed at young people."]
  ]],
  20: ["～に興味がある＝be interested in something. The desire to study old Japanese culture points to intellectual interest.", [
    ["興味 is correct. 文化に興味がある explains wanting to study that culture.","Use 興味を持つ for developing an interest and 興味がある for being interested.","日本の歴史に興味があります。","I am interested in Japanese history."],
    ["趣味 means hobby or personal taste. 文化に趣味がある is not the ordinary pattern for interest.","Use 趣味は＋activity＋です to state a hobby.","私の趣味は写真を撮ることです。","My hobby is taking photographs."],
    ["好物 means a favorite food. It cannot describe an interest in culture.","Use 人の好物 for a food that person especially likes.","すしは母の好物です。","Sushi is my mother's favorite food."],
    ["傾向 means tendency or trend. It does not describe the speaker's interest in a field.","Use Vる傾向がある for a recurring tendency to do something.","冬は運動不足になる傾向があります。","I tend to get too little exercise in winter."]
  ]],
  21: ["有効期限＝ゆうこうきげん: expiration date or validity period. 有効 means valid; the credit card is past the period when it can be used.", [
    ["効果 is an effect or result. 効果期限 is not the usual word for a card's expiration date.","Use 効果がある for something having an effect.","この方法には効果があります。","This method is effective."],
    ["有効 is correct. 有効期限が過ぎる means the validity period has expired.","Use 有効期限を確認する when checking a card, ticket, or document's expiry.","切符の有効期限を確認しました。","I checked the ticket's expiration date."],
    ["効力 means force or efficacy, often of a rule or agreement. It does not form the standard card term here.","Use 効力を失う for something ceasing to be effective or binding.","その契約は効力を失いました。","That contract ceased to have effect."],
    ["効用 means usefulness or utility. 効用期限 is not the fixed expression for expiry.","Use 効用 for a benefit or useful effect, such as that of reading.","読書の効用について話しました。","We talked about the benefits of reading."]
  ]],
  22: ["Vなくてもすむ＝avoid having to do something. Starting early prevents あわてる, panicking at the last minute.", [
    ["ころぶ means fall over. Starting to study early does not specifically prevent a physical fall.","Use 道で転ぶ for falling on a road or path.","凍った道で転びました。","I fell on the icy road."],
    ["はしる means run. The problem describes last-minute studying, rather than needing to run somewhere.","Use 走らなくてもすむ when there is enough time to travel without running.","早く出れば走らなくてもすみます。","If we leave early, we will not have to run."],
    ["あわてる is correct. Early preparation avoids a last-minute panic.","Use あわてなくてもすむ for avoiding the need to rush or panic.","準備しておけば、当日あわてなくてもすみます。","If you prepare, you will not have to rush on the day."],
    ["おいつく means catch up. Not catching up is not the unwanted action that early study avoids.","Use 人に追いつく for reaching someone ahead of you.","急いで友達に追いつきました。","I hurried and caught up with my friend."]
  ]],
  23: ["快適な＝comfortable or pleasant. Choose a description of how a life feels, rather than how busy or unrestricted it is.", [
    ["忙しい means busy. A comfortable life may be busy or quiet, so the meanings are different.","Use 忙しい for a person or period with much to do.","今週は仕事が忙しいです。","I am busy with work this week."],
    ["自由な means free or unrestricted. Freedom can contribute to comfort, but is not its meaning.","Use 自由な時間 for time you can spend as you choose.","週末は自由な時間があります。","I have free time on the weekend."],
    ["気持ちのいい is correct. It describes the pleasant, comfortable quality expressed by 快適な.","Use 気持ちのいい for pleasant weather, sensations, or surroundings.","気持ちのいい風が吹いています。","A pleasant breeze is blowing."],
    ["不自由な means inconvenient or restricted, which works against the meaning of 快適な.","Use 不自由な生活 for life with restrictions or practical difficulties.","交通が不便で不自由な生活です。","Life is inconvenient because transport is poor."]
  ]],
  24: ["迷惑＝trouble or inconvenience caused to someone. 迷惑です describes an unwelcome effect, so 困ります is the closest paraphrase.", [
    ["困ります is correct. The arrival would cause difficulty or inconvenience for the speaker.","Use 困る when something leaves you troubled or unsure what to do.","急に予定を変えられると困ります。","It causes me trouble when plans are changed suddenly."],
    ["嬉しいです means I am happy. That reverses the negative reaction expressed by 迷惑です.","Use 嬉しい for happiness about news, gifts, or welcome events.","来てくれて嬉しいです。","I am happy that you came."],
    ["心配です means I am worried. Worry about someone differs from being inconvenienced by their visit.","Use 人のことが心配 for concern about that person's welfare.","一人で暮らす母のことが心配です。","I am worried about my mother living alone."],
    ["楽しいです means enjoyable or fun. It does not express the trouble described here.","Use 楽しい for an activity or experience you enjoy.","友達と話すのは楽しいです。","Talking with friends is fun."]
  ]],
  25: ["たびたび＝frequently or repeatedly. It describes many occasions without specifying a fixed daily schedule.", [
    ["毎日 means every day. たびたび does not guarantee that the visits happen daily.","Use 毎日 for a regular action on each day.","毎日、日本語を勉強しています。","I study Japanese every day."],
    ["時々 means sometimes. Its frequency is lower than the repeated visits implied by たびたび.","Use 時々 for something that happens occasionally.","時々、映画を見に行きます。","I sometimes go to the cinema."],
    ["たまに means occasionally or once in a while, rather than frequently.","Use たまに for an action that happens relatively rarely.","たまに外食します。","I eat out once in a while."],
    ["よく is correct. Here it means often, matching the repeated visits expressed by たびたび.","Use よく＋verb for frequent actions; in other contexts よく can mean well.","母はよく祖母に電話します。","My mother often calls my grandmother."]
  ]],
  26: ["あきらめる＝give up. The plan is abandoned because it seems unachievable; postponing it keeps open the intention to do it.", [
    ["決定した means decided. It does not say the climbing plan was given up.","Use 日程を決定する for deciding on a schedule.","旅行の日程を決定しました。","We decided on the travel dates."],
    ["あとに延ばした means postponed. A postponed plan may still happen later.","Use 延期する or あとに延ばす for moving an event to a later time.","雨で試合をあとに延ばしました。","We postponed the match because of rain."],
    ["約束した means promised. It expresses a commitment rather than abandoning one.","Use Vると約束する for promising to do something.","また会うと約束しました。","We promised to meet again."],
    ["無理だと思ってやめた is correct. It explicitly describes abandoning the plan as impossible.","Use 目標をあきらめる for giving up a goal; あきらめない means keep trying.","夢をあきらめないでください。","Please do not give up on your dream."]
  ]],
  27: ["かしこい＝intelligent or wise. It praises thinking ability; it does not inherently imply unkindness or dishonest cleverness.", [
    ["頭のいい is correct. It directly describes intelligence, the meaning of かしこい.","Use 頭がいい in a statement and 頭のいい before a noun.","イルカは頭のいい動物です。","Dolphins are intelligent animals."],
    ["ずるい means sly or unfair. Clever behavior can be unfair, but かしこい does not imply that.","Use ずるい for behavior that unfairly gains an advantage.","順番を守らないのはずるいです。","It is unfair not to wait your turn."],
    ["いじわるな means mean or unkind. It describes treatment of others rather than intelligence.","Use 意地悪をする for deliberately being unkind to someone.","友達に意地悪をしてはいけません。","You must not be mean to your friends."],
    ["らんぼうな means rough or violent. It does not describe the crow's intelligence.","Use 乱暴な運転 for rough or dangerous driving.","乱暴な運転は危険です。","Reckless driving is dangerous."]
  ]],
  28: ["さっそく＝promptly acting on new information or an opportunity. It describes the immediate response, rather than a naturally quick change or short duration.", [
    ["The workbook sentence predicts rapid improvement. すぐに fits that result better than さっそく, which highlights acting on an opportunity.","Use すぐに for an event happening soon; use さっそく for getting started promptly.","教わった方法をさっそく試しました。","I immediately tried the method I had been taught."],
    ["This is correct: the restaurant recommendation is the opportunity, and visiting is the prompt response.","Use information received＋ので、さっそく＋action to connect the trigger and response.","住所を聞いたので、さっそく訪ねました。","After getting the address, I went to visit right away."],
    ["The sun setting is a natural event, rather than someone's prompt action in response to an opportunity.","Use 早く for an early sunset, or すぐに for a change happening quickly.","冬は日が早く沈みます。","The sun sets early in winter."],
    ["An unexpectedly short meeting calls for あっさり or すぐに, rather than the response-to-opportunity meaning of さっそく.","Use あっさり終わる for something ending with little difficulty or fuss.","話し合いはあっさり終わりました。","The discussion ended with little fuss."]
  ]],
  29: ["支持する＝endorse or back a person, policy, or opinion. Distinguish political support from 支える, supporting someone practically or emotionally.", [
    ["Mutual support in family life is normally 支え合う. 支持する would suggest endorsing positions rather than sustaining one another.","Use 家族で支え合う for family members helping each other through life.","家族で支え合って暮らしています。","We live supporting one another as a family."],
    ["A forecast is believed or trusted, not endorsed as a political position. 信じる fits the intended meaning.","Use 天気予報を信じる for relying on a forecast.","天気予報を信じて傘を持ってきました。","I trusted the weather forecast and brought an umbrella."],
    ["Helping a struggling shop recover is 支援する or 支える in this context. 支持する chiefly expresses backing a stance or leader.","Use 店を支援する for providing help that sustains a business.","地域の人が店を支援しました。","Local people helped the shop."],
    ["This is correct: 支持する naturally expresses political support for the current mayor.","Use 政策を支持する or 候補者を支持する for backing a policy or candidate.","私はその候補者を支持しています。","I support that candidate."]
  ]],
  30: ["気軽に＝without hesitation, worry, or formality. It concerns your attitude toward an action, rather than the physical ease of a task or lightness of your body.", [
    ["The spice makes cooking easy, which calls for 簡単に or 手軽に. 気軽に does not describe the recipe's difficulty.","Use 手軽に作れる for something that can be made with little effort.","この料理は手軽に作れます。","This dish is easy to make."],
    ["Recovery can make you 気が楽になる, relieved. 気軽になった is not the usual expression for that change.","Use 気が楽になる for feeling relieved of worry.","結果を聞いて気が楽になりました。","I felt relieved after hearing the result."],
    ["This is correct: the invitation asks people to join without hesitation or feeling formal.","Use 気軽に相談する・参加する・連絡する for approachable, low-pressure actions.","困ったら気軽に相談してください。","Please feel free to ask for advice if you have trouble."],
    ["Losing weight makes your body lighter, 身軽になる, rather than 気軽になる.","Use 体が軽くなる or 身軽になる for physical lightness.","運動を続けて体が軽くなりました。","My body feels lighter after exercising regularly."]
  ]],
  31: ["ごく＝extremely or very, especially with a narrow range or small degree: ごく少数, ごく一部, ごく限られた.", [
    ["ごく多く is not the natural combination in this neutral tourist sentence. 非常に多く or とても多く fits better.","Use 非常に多くの＋noun to describe a very large number.","非常に多くの観光客が訪れます。","A very large number of tourists visit."],
    ["This is correct. ごく限られた emphasizes that only a very restricted set of people could live comfortably.","Use ごく一部 or ごく限られた人 for a very small part or restricted group.","その事実を知るのはごく一部の人です。","Only a very small number of people know that fact."],
    ["ごく一生懸命 is not a natural degree combination here. とても一生懸命 or simply 一生懸命 is appropriate.","Use 一生懸命勉強する for studying as hard as you can.","試験のために一生懸命勉強しました。","I studied very hard for the exam."],
    ["ごく楽しい is not the ordinary expression for a very enjoyable occasion. とても楽しい is natural.","Use とても楽しい時間 for a very enjoyable time.","友達ととても楽しい時間を過ごしました。","I had a very enjoyable time with my friends."]
  ]],
  32: ["提供する＝provide something for others to use. It commonly takes 情報, サービス, 場所, or 資料; match the verb to the situation and register.", [
    ["A mother's ordinary preparation of dinner is normally 作ってもらう. 提供 sounds institutional in this family setting.","Use 食事を作ってもらう for having someone cook a meal for you.","母に夕食を作ってもらいました。","My mother cooked dinner for me."],
    ["Collecting a copy of admissions guidelines is usually もらう or 受け取る. 提供 is possible for formally supplied material, but is less natural here.","Use 入試要項をもらう when obtaining a copy from a university.","大学で入試要項をもらいました。","I obtained the admissions guidelines at the university."],
    ["A report that must be handed in by a deadline is 提出する, not 提供する.","Use レポートを提出する for submitting assigned work.","金曜日までにレポートを提出します。","I will submit the report by Friday."],
    ["This is correct: the police ask residents to provide information for an investigation.","Use 人・組織に情報を提供する for supplying useful information.","目撃者が警察に情報を提供しました。","A witness provided information to the police."]
  ]],
  33: ["Vた＋上で＝after doing something as a basis for the next decision. Here inspecting the actual item must precede deciding whether to buy it.", [
    ["上から normally concerns a position above something; 見た上から does not express the intended sequence.","Use 上から見る for looking at something from above.","山の上から町を見ました。","I looked at the town from the mountaintop."],
    ["上は means now that or since one has committed to something. It usually leads to a determination or duty.","Use Vた上は with a resolve to carry out the resulting responsibility.","約束した上は、必ず守ります。","Now that I have promised, I will certainly keep my word."],
    ["上で is correct. The decision will be based on first handling and inspecting the product.","Use Vた上で for a considered action taken after checking or preparing.","説明を読んだ上で申し込んでください。","Please apply after reading the explanation."],
    ["上に adds another fact, meaning in addition to. It does not establish the required prior inspection.","Use clause＋上に to add a further feature or circumstance.","この店は安い上に、おいしいです。","This restaurant is inexpensive, and the food is good too."]
  ]],
  34: ["わざわざ＝go out of one's way. The special train trip to buy fruit shows extra effort for a particular purpose.", [
    ["わざと means intentionally, often when doing something troublesome. It does not highlight the special effort of the journey.","Use わざと for a deliberate action rather than an accident.","彼はわざと間違えました。","He made the mistake on purpose."],
    ["わざわざ is correct. The speaker made a special trip by train to buy the fruit.","Use わざわざ来る・行く for taking extra trouble to visit somewhere.","遠くからわざわざ来てくれました。","They went out of their way to come from far away."],
    ["せっかく emphasizes a valuable opportunity or effort, but does not as directly describe making this special trip.","Use せっかく with a wish to make use of an opportunity or regret that it was wasted.","せっかく来たので、見学しましょう。","Since we have come all this way, let us have a look around."],
    ["いよいよ means finally or at last as an anticipated stage approaches. No such buildup is described here.","Use いよいよ for the imminent arrival of an important occasion.","いよいよ明日が試験です。","The exam is finally tomorrow."]
  ]],
  35: ["Nとして＝in the role or capacity of N. The company explains its responsibility in its capacity as a food producer.", [
    ["ながら can mean while or although. It would not identify the role grounding the safety responsibility here.","Use Nながら for a contrast such as being a child yet unusually capable.","彼は子どもながら、よく理解しています。","Although he is a child, he understands well."],
    ["ならでは means unique to, but normally needs の＋noun or a fuller construction here.","Use Nならではの魅力 for an attraction distinctive to that person or place.","京都ならではの景色を楽しみました。","I enjoyed scenery unique to Kyoto."],
    ["として is correct. The obligation to protect food safety follows from being a food company.","Use role＋として before describing a responsibility or action in that role.","教師として学生を支えたいです。","I want to support students as a teacher."],
    ["にとって means from someone's perspective or for someone. It evaluates importance rather than directly identifying a role.","Use Nにとって大切だ when saying something is important to that person or group.","私にとって家族が一番大切です。","My family is most important to me."]
  ]],
  36: ["な-adjective＋こと forms a noun phrase: 基本的なこと＝a basic matter or practice. The sentence defines reporting as a basic work practice.", [
    ["わけ introduces a reason or logical explanation. 基本的なわけだ does not give the intended definition.","Use clause＋わけだ when explaining why a known result makes sense.","毎日練習したんですね。上手なわけです。","You practiced every day. That explains why you are good."],
    ["はず expresses an expectation. It does not naturally name the basic practice being defined.","Use clause＋はずだ for an expectation based on reasons or knowledge.","電車はもう着くはずです。","The train should arrive soon."],
    ["の can nominalize a description, but 基本的なのだ would change the construction into an explanatory assertion.","Use adjective＋の when identifying an item by its quality.","赤いのをください。","Please give me the red one."],
    ["こと is correct. 基本的なこと refers to reporting appropriately as a fundamental practice.","Use adjective＋こと to refer to a matter, fact, or action with that quality.","時間を守るのは大切なことです。","Being punctual is important."]
  ]],
  37: ["Vなくてもいい＝do not have to. For an observed impression, いい becomes よさそう: 残業しなくてもよさそう＝it looks as if overtime will be unnecessary.", [
    ["いいそう reports what someone has said. The speaker is judging the current progress rather than relaying a report.","Use plain clause＋そうだ for hearsay from another source.","明日は休んでもいいそうです。","I hear that we may take tomorrow off."],
    ["しなくてもよさそう is correct. The work is nearly finished, so overtime appears unnecessary.","Use よさそう for something that looks good; いい has the irregular stem よさ here.","今日は傘を持たなくてもよさそうです。","It looks as though I will not need to bring an umbrella today."],
    ["しないほうがいいそう reports advice not to work overtime. Neither hearsay nor advice is the point here.","Use Vないほうがいい for advice against doing something.","今日は無理をしないほうがいいです。","You should not push yourself today."],
    ["しないほうがよさそう expresses an impression that avoiding overtime would be better. The intended point is that it is unnecessary.","Use Vないほうがよさそう when circumstances suggest an action is best avoided.","この道は通らないほうがよさそうです。","It looks better to avoid this road."]
  ]],
  38: ["AもいればBもいる lists varied members of a group: some are A, and others are B. The ば form is used for parallel examples here.", [
    ["いたら is a conditional, but does not form this established parallel listing pattern.","Use Vたら for a condition or something that happens after another event.","駅に着いたら電話してください。","Please call when you arrive at the station."],
    ["いると normally introduces a predictable result or discovery. The next clause instead adds another age group.","Use Vると for a regular consequence.","春になると花が咲きます。","Flowers bloom when spring comes."],
    ["いれば is correct. 若者もいれば高齢者もいる describes the class's range of ages.","Use AもあればBもある for varied things, and AもいればBもいる for people.","賛成する人もいれば、反対する人もいます。","Some people agree, and others disagree."],
    ["いるなら takes a situation as a premise. It does not simply list contrasting class members.","Use Nなら or clause＋なら when giving advice based on a stated premise.","東京に行くなら、この店がおすすめです。","If you are going to Tokyo, I recommend this shop."]
  ]],
  39: ["Vてからにする＝choose to do something after V. 来てからにしている describes the usual arrangement of waiting for the manager to arrive.", [
    ["来てからに is correct. With している, it describes the usual decision to begin after the manager arrives.","Use Vてからにする when postponing a decision or action until a prior event occurs.","返事は説明を聞いてからにします。","I will wait until I hear the explanation before replying."],
    ["来たからに starts a reason based on a past arrival, but does not form ～てからにする.","Use 来たから for the reason that someone came; use 来てから for after they arrive.","友達が来たから、お茶を入れました。","I made tea because my friend came."],
    ["来てからで cannot connect with している to express the chosen meeting arrangement.","Use Vてからでいい when saying it is all right to wait until after an action.","支払いは確認してからでいいです。","It is all right to pay after checking."],
    ["来たからで mixes a causal clause with で and does not produce the required postponement expression.","Contrast causal Vたから with sequential Vてから.","食事をしてから出かけます。","I will go out after eating."]
  ]],
  40: ["N／verb stem＋がち＝prone to, often undesirably. 病気がち describes frequently being ill, contrasting with good health in adulthood.", [
    ["きり can mean only or since an event with no further change. 病気きり does not mean often ill.","Use 二人きり for just two people, with nobody else present.","二人きりで話しました。","We talked with just the two of us present."],
    ["なり has several linking uses, but 病気なり does not express the intended tendency.","Use Nなりに for doing something in a way suited to that person's circumstances.","子どもは子どもなりに考えています。","Children think things through in their own way."],
    ["がち is correct. 病気がちだった means the speaker tended to be ill in childhood.","Use 忘れがち or 遅れがち for tendencies to forget or fall behind.","忙しいと運動不足になりがちです。","When busy, I tend to get too little exercise."],
    ["むき, usually 向き, describes suitability or orientation. It does not mean prone to illness.","Use 初心者向き for something suitable for beginners.","これは初心者向きの本です。","This is a book suitable for beginners."]
  ]],
  41: ["AからといってB＝just because A, it does not follow that B. The warning rejects using deliciousness to justify eating only sweets.", [
    ["からには means now that or since, and typically introduces a commitment or responsibility.","Use Vるからには with the determination to do what the situation requires.","参加するからには、最後まで頑張ります。","Since I am participating, I will do my best to the end."],
    ["からこそ emphasizes precisely because. It would strengthen the reason rather than challenge its sufficiency.","Use clause＋からこそ to identify the decisive reason for something.","友達だからこそ、本当のことを言います。","I tell you the truth precisely because we are friends."],
    ["からして means judging from or even starting with. It does not reject the justification as required here.","Use Nからして to point to an initial sign supporting an assessment.","名前からして難しそうです。","Judging from the name alone, it seems difficult."],
    ["からといって is correct. Being tasty does not make an unbalanced diet acceptable.","Use Aからといって with a negative judgment about what A supposedly permits or proves.","安いからといって、買いすぎてはいけません。","You must not buy too much just because it is cheap."]
  ]],
  42: ["Vずにはいられない＝cannot help doing. 言う becomes 言わず; the speaker feels an irresistible urge to say something to the inattentive parents.", [
    ["言わないわけではない means it is not that I do not say anything. It is a qualified affirmation, not an irresistible urge.","Use ～ないわけではない to concede that something is possible or sometimes true.","食べられないわけではありません。","It is not that I cannot eat it."],
    ["言わずにはいられない is correct. The speaker cannot resist speaking up about the behavior.","Use Vずにはいられない for a spontaneous feeling or action that is hard to suppress.","その話を聞くと笑わずにはいられません。","I cannot help laughing when I hear that story."],
    ["言おうとしないでもない weakly suggests an attempt is not entirely absent. It does not express the strong compulsion here.","Use volitional＋とする for trying or being about to act.","彼は何か言おうとしています。","He is trying to say something."],
    ["言わなくてもかまわない means it is acceptable not to speak. That differs from being unable to stay silent.","Use Vなくてもかまわない for permission to leave an action undone.","名前は書かなくてもかまいません。","You do not have to write your name."]
  ]],
  43: ["やっとく＝やっておく, a casual promise to take care of something. Identify who will act: the son replies to his mother's request to tidy his room.", [
    ["やっちゃって contracts やってしまって and can sound like an instruction. It does not give the son's intended promise.","Use ～ちゃう as the casual form of ～てしまう.","宿題はもうやっちゃいました。","I have already finished my homework."],
    ["やっといて contracts やっておいて, normally asking another person to take care of it. The son should accept the job himself.","Use Vといて as a casual request to do something in preparation.","先に予約しといてください。","Please make a reservation beforehand."],
    ["やっとく is correct. The son says that he will take care of tidying the room.","Use Vとく as a casual contraction of Vておく when preparing or arranging something.","明日までに調べとくね。","I will look it up by tomorrow."],
    ["やったら can suggest a condition or advice such as why not do it. It is not a promise to act.","Use Vたらどう for a suggestion to someone else.","少し休んだらどうですか。","Why do you not take a short break?"]
  ]],
  44: ["ご覧いただく＝have someone respectfully look at something. The teacher will do the looking; the student has an item they want the teacher to see.", [
    ["ご覧いただきたい is correct. It respectfully asks the teacher to look at the student's item.","Use ご覧になる to honor the viewer, and ご覧いただく when receiving their viewing as a favor.","先生にこの写真をご覧いただきたいです。","I would like the teacher to look at this photograph."],
    ["お目にかかりたい means I would like to meet you. It cannot describe the object the teacher is asked to look at.","Use お目にかかる as a humble expression for meeting someone respected.","先生にお目にかかれて光栄です。","It is an honor to meet you, Professor."],
    ["お見えになりたい uses the respectful expression for coming or being present, rather than looking at an object.","Use お見えになる when a respected visitor arrives.","社長がお見えになりました。","The company president has arrived."],
    ["拝見していただきたい incorrectly assigns the humble 拝見する to the teacher's action of looking.","Use 拝見する for your own looking when being humble toward the other person.","先生の論文を拝見しました。","I read your paper, Professor."]
  ]],
  45: ["Vてまで＝go so far as to do V; volitional＋とは思わない＝would not consider doing. The speaker rejects paying 2,000 yen just to eat ramen.", [
    ["とは belongs in slot 4, joining 食べよう to 思わない. It closes the quoted thought rather than occupying ★.","Use volitional＋とは思わない to reject considering an action.","そこまでして買おうとは思いません。","I would not go that far to buy it."],
    ["まで belongs in slot 2 after 払って. It marks the excessive step of paying that much.","Use Vてまで for an action taken to an extreme to achieve something.","借金してまで買いたくありません。","I do not want to go into debt to buy it."],
    ["食べよう is the ★ answer in slot 3. The volitional is followed by とは思わない.","Use volitional＋と思う for an intention, and consider the scope of a following negative.","今日は早く寝ようと思います。","I intend to go to bed early today."],
    ["払って belongs in slot 1 after 2,000円も, establishing what excessive action まで refers to.","Use 金額を払う for paying an amount; も emphasizes how large the amount is here.","昼食に二千円も払いました。","I paid as much as two thousand yen for lunch."]
  ], {"order":[4,2,3,1],"star":3,"sentence":"いくらおいしいラーメンでも、2,000円も払ってまで食べようとは思わない。"}],
  46: ["Recipient＋への＋sender＋からの＋message. Keep both modifying phrases attached to メッセージ: a message from the coach to the players.", [
    ["の is the ★ answer in slot 3. It joins コーチから to メッセージ, identifying the sender.","Use Nからの＋noun for something that comes from that person or source.","これは母からの手紙です。","This is a letter from my mother."],
    ["への belongs in slot 1 after 選手たち. It makes the recipients modify the message.","Use Nへの＋noun to express a destination or intended recipient.","学生へのお知らせを読みました。","I read the notice for students."],
    ["コーチから belongs in slot 2, followed by の. It identifies who sent the message.","Use sender＋からのメッセージ for a message from someone.","コーチからの助言を覚えています。","I remember the advice from the coach."],
    ["メッセージ belongs in slot 4, the noun modified by both 選手たちへの and コーチからの.","Use 人へのメッセージ for a message addressed to that person.","卒業生へのメッセージを書きました。","I wrote a message for the graduates."]
  ], {"order":[2,3,1,4],"star":3,"sentence":"「練習でがんばれば、試合ではがんばるな」というのが、選手たちへのコーチからのメッセージだった。"}],
  47: ["Clause＋ことこそが emphasizes the very fact that caused something. The lack of education itself led to studying hard; こそ belongs before が.", [
    ["こと belongs in slot 1, nominalizing 自分が十分な教育を受けていない as the fact being emphasized.","Use plain clause＋こと when an action or fact needs to function as a noun.","毎日歩くことは大切です。","Walking every day is important."],
    ["一生懸命勉強すること belongs in slot 4 before につながり, identifying what the lack of education led to.","Use Nにつながる for leading or contributing to a result.","毎日の練習が上達につながります。","Daily practice leads to improvement."],
    ["が is the ★ answer in slot 3, after ことこそ. It marks the emphasized fact as the subject of つながり.","Use Nこそが to emphasize that N in particular is responsible or important.","努力こそが成功の鍵です。","Effort is the very key to success."],
    ["こそ belongs in slot 2 between こと and が. It emphasizes the cause, not the destination before に.","Use Nこそ for emphasis on the particular person, thing, or fact.","今こそ行動する時です。","Now is precisely the time to act."]
  ], {"order":[1,4,3,2],"star":3,"sentence":"M電器の創業者M氏は、自分が十分な教育を受けていないことこそが一生懸命勉強することにつながり、ビジネスを成功に導いたと言っている。"}],
  48: ["AのはBからだ explains why A happens. The source then adds から to use that entire explanation as the basis for the advice about sleeping.", [
    ["からだ belongs in slot 4, completing the explanation 疲れているからだ. The source's following から connects it to the advice.","Use AのはBからだ to explain the reason for A.","眠いのは、昨夜寝なかったからです。","I am sleepy because I did not sleep last night."],
    ["怒りっぽくなる belongs in slot 1 after 人間が. It is the change whose cause will be explained.","Use verb stem＋っぽい for a tendency, as in 怒りっぽい, easily angered.","疲れると怒りっぽくなります。","I become irritable when I am tired."],
    ["のは belongs in slot 2, turning the preceding event into the topic of the reason clause.","Use clause＋のは before explaining why that event occurs.","遅れたのは電車が止まったからです。","I was late because the train stopped."],
    ["疲れている is the ★ answer in slot 3. It gives the reason for becoming irritable.","Use 疲れている for the state of being tired, and 疲れを取る for recovering.","今日はとても疲れています。","I am very tired today."]
  ], {"order":[2,3,4,1],"star":3,"sentence":"人間が怒りっぽくなるのは疲れているからだから、十分睡眠をとることで怒りを取り除くことができる。"}],
  49: ["人とさえ＋話そうとはしない＝will not even try to talk with those people. さえ attaches to 人と; the ★ is the following volitional 話そう.", [
    ["話そう is the ★ answer in slot 2. It follows 人とさえ and starts the volitional＋とはしない construction.","Use volitional＋とする for trying to act; ～とはしない denies willingness to try.","彼は理由を説明しようとはしません。","He makes no attempt to explain the reason."],
    ["と belongs in slot 3 after 話そう. It introduces the intended action before はしない.","Use volitional＋とする as a unit; this と is different from the 人と marking a conversation partner.","赤ちゃんが立とうとしています。","The baby is trying to stand up."],
    ["さえ belongs in slot 1 after 人と. It emphasizes even talking with someone whose ideas differ.","Use N＋particle＋さえ to emphasize an extreme example.","親にさえ話していません。","I have not told even my parents."],
    ["は belongs in slot 4 before しない, completing 話そうとはしない.","Use ～とはしない for a marked denial of an attempt or intention.","彼女はあきらめようとはしません。","She shows no intention of giving up."]
  ], {"order":[3,1,2,4],"star":2,"sentence":"自分と考え方が違う人とさえ話そうとはしない、そんな人が増えているような気がする。"}],
  50: ["Track the beginning of a change: ～ときから marks the occasion since which the writer has felt Japan's community spirit more strongly.", [
    ["参加したときから is correct. Joining the festival marks the starting point of the change in awareness.","Use Vたときから for a state or feeling that begins at that occasion.","初めて会ったときから友達です。","We have been friends since we first met."],
    ["参加したときさえ means even when participating. It does not identify when the new awareness began.","Use Nさえ for even an extreme case; it highlights inclusion rather than a starting point.","休みの日さえ忙しいです。","I am busy even on my days off."],
    ["参加したことまで means even the fact of participating. It does not connect naturally to the onset of the feeling.","Use clause＋ことまで when an additional fact is included to an unexpected extent.","子どものころのことまで覚えています。","I remember even things from my childhood."],
    ["参加したことなら sets up participation as a topic or condition, rather than the beginning of this change.","Use Nなら when taking a topic or premise as the basis for a response.","祭りのことなら、田中さんに聞いてください。","If it is about the festival, please ask Tanaka."]
  ]],
  51: ["Vてくれる describes another person's action as a benefit to the writer. The neighborhood chair bought yakisoba for the visiting writer.", [
    ["買ってもらった would make the chair the person receiving someone else's purchasing favor in this modifying clause.","Use 私は人にVてもらう when I receive a favor from that person.","会長に焼きそばを買ってもらいました。","I had the chair buy yakisoba for me."],
    ["買ってくれた is correct. The chair performed the helpful action for the writer.","Use 人がVてくれる when that person's action benefits the speaker or their group.","友達がお弁当を買ってくれました。","My friend bought a boxed lunch for me."],
    ["買ってあげた views the favor as going outward to someone else. It does not match the narrator as recipient here.","Use 私が人にVてあげる when describing a favor I do for someone else.","妹に本を買ってあげました。","I bought a book for my younger sister."],
    ["買ってやった also sends the favor outward and can sound condescending when referring to a person.","Use Vてやる cautiously; it commonly describes care given to animals or plants.","庭の花に水をやりました。","I watered the flowers in the garden."]
  ]],
  52: ["Clause＋ことで states the means or cause. The writer says a community functions through all its members sharing this spirit.", [
    ["必要と考えていなくても says the spirit need not be considered necessary. It does not state the shared basis of community.","Use Vなくても for even if not or without needing to do something.","予約しなくても入れます。","You can enter without making a reservation."],
    ["なくしていることで makes losing the spirit the cause of success, contradicting the writer's argument.","Use なくす for losing something one had; identify whether the result should be positive or negative.","大切な手紙をなくしました。","I lost an important letter."],
    ["持っていてもいなくても means whether people have the spirit or not. The passage says that sharing it matters.","Use VてもVなくても for a result that does not depend on whether the action occurs.","雨が降っても降らなくても出かけます。","I will go out whether it rains or not."],
    ["持っていることで is correct. Having the spirit is the basis for the community functioning well.","Use plain clause＋ことで to explain a means or contributing cause.","毎日話すことで日本語に慣れました。","I became accustomed to Japanese by speaking it every day."]
  ]],
  53: ["そして adds a related point. The spirit remains strong in Japan, and the writer further observes that local shops and residents carry it on.", [
    ["しかし marks a contrast. Passing on the spirit supports its continued presence rather than contradicting it.","Use しかし when the next statement runs against the preceding one.","安いです。しかし、あまり丈夫ではありません。","It is cheap. However, it is not very durable."],
    ["それでは often introduces a next step or conditional result. This sentence adds another observation instead.","Use それでは to move on after acknowledging the preceding situation.","それでは、授業を始めましょう。","Well then, let us begin the lesson."],
    ["そして is correct. It adds that the surviving spirit is being inherited locally.","Use そして for related additions or successive events.","この町は静かです。そして、自然が豊かです。","This town is quiet, and it is rich in nature."],
    ["それとも introduces an alternative, often in a question. There is no choice between alternatives here.","Use Aですか、それともBですか when asking which alternative applies.","電車で行きますか。それともバスですか。","Will you go by train, or by bus?"]
  ]],
  54: ["～からこそなのではないだろうか tentatively proposes a reason: might the behavior be precisely because community spirit remains in daily life?", [
    ["なのではない gives a negative assertion here, rather than the writer's tentative concluding question.","Use ～のではない in a declarative sentence to deny a proposed explanation.","値段だけで選んだのではありません。","I did not choose it on price alone."],
    ["なのではないが ends with が and leaves a contrast unfinished. The passage needs a complete conclusion.","Use clause＋が when another contrasting clause follows.","高くはありませんが、買う予定はありません。","It is not expensive, but I do not plan to buy it."],
    ["なのではないだろう lacks the final か that makes this the conventional tentative proposal of an explanation.","Use だろう for a supposition; ではないだろうか invites consideration of a possibility.","明日は晴れるだろうと思います。","I think it will probably be sunny tomorrow."],
    ["なのではないだろうか is correct. It gently proposes the surviving community spirit as the reason.","Use ～のではないだろうか for a tentative conclusion, rather than reading it as a simple denial.","これは大切な経験なのではないだろうか。","Might this be an important experience?"]
  ]]
};
