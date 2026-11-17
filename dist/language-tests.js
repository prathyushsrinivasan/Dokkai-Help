"use strict";

// Transcribed from the user-supplied ベスト模試 N2 PDF. Brackets mark source underlines.
// Correct answers follow the printed keys on PDF pages 66, 123, and 181,
// not the handwritten circles/highlights in the question pages.
const LANGUAGE_SECTIONS = [
  {id: "kanji", ja: "漢字", en: "Kanji", description: "Read the characters. Choose the right spelling.", parts: [1, 2]},
  {id: "vocabulary", ja: "語彙", en: "Vocabulary", description: "Build words, find meanings, and use them in context.", parts: [3, 4, 5, 6]},
  {id: "grammar", ja: "文法", en: "Grammar", description: "Choose expressions, build sentences, and complete a text.", parts: [7, 8, 9]}
];
const LANGUAGE_PARTS = {
  1: ["漢字の読み", "Kanji readings", "下線の言葉の読み方として最もよいものを選んでください。"],
  2: ["漢字表記", "Kanji spelling", "下線の言葉を漢字で書くとき、最もよいものを選んでください。"],
  3: ["語形成", "Word formation", "（　）に入れるのに最もよいものを選んでください。"],
  4: ["文脈規定", "Words in context", "（　）に入れるのに最もよいものを選んでください。"],
  5: ["言い換え", "Similar meanings", "下線の言葉に意味が最も近いものを選んでください。"],
  6: ["用法", "Word usage", "この言葉の使い方として最もよい文を選んでください。"],
  7: ["文法形式", "Grammar expressions", "（　）に入れるのに最もよいものを選んでください。"],
  8: ["文の組み立て", "Sentence order", "四つの選択肢を並べ、★に入るものを選んでください。"],
  9: ["文章の文法", "Grammar in context", "文章を読んで、空欄に入れるのに最もよいものを選んでください。"]
};

const LANGUAGE_ANSWER_KEYS = {
  1: [[3,2,1,4,2],[4,1,3,2,3],[2,4,3,1,3],[2,3,1,4,1,2,3],[3,1,4,4,1],[2,4,3,2,4],[3,2,3,4,2,3,1,3,4,2,3,1],[3,1,3,4,1],[1,2,4,3,4]],
  2: [[2,4,1,3,4],[2,3,4,1,4],[3,1,2,1,4],[3,2,3,3,1,2,1],[3,1,4,3,2],[2,4,2,1,4],[3,3,4,3,1,4,1,2,3,3,2,2],[2,1,4,1,4],[1,4,2,2,2]],
  3: [[3,4,1,3,1],[2,3,1,3,4],[4,2,1,4,1],[3,1,4,2,3,4,2],[2,3,2,4,2],[4,2,1,3,2],[3,1,2,4,1,3,1,3,2,2,3,1],[3,3,1,2,3],[3,4,2,1,3]]
};

// Each row: prompt, four source options separated by |, a worked study note.
const LANGUAGE_ROWS = {
  1: [
    [
      ["うそをつかないで、【正直】に話してください。", "せいちょく|せいじき|しょうじき|しょうちょく", "正直（しょうじき）means honest or truthful. 正 has the reading しょう in this word."],
      ["旅行に行って、その地方【独特】の料理をごちそうになった。", "とくど|どくとく|とくどく|とくとく", "独特（どくとく）means distinctive or characteristic. 独 is どく; 特 is とく."],
      ["【合図】をしますから、そうしたらスタートしてください。", "あいず|こうず|あいと|ごうと", "合図（あいず）means a signal. 図 is voiced to ず in this compound."],
      ["朝は早く起きるように【努めて】います。", "おさめて|すすめて|ひろめて|つとめて", "努める（つとめる）means to make an effort. Here the speaker makes an effort to get up early."],
      ["私のふるさとには、古い日本【家屋】が立ち並んでいる。", "かや|かおく|いえや|いえおく", "家屋（かおく）means a house or building. The compound uses the on-readings か and おく."]
    ],
    [
      ["山田さんは会社を【やめて】、転職するつもりのようだ。", "退めて|引めて|止めて|辞めて", "辞める means to resign from a job or position. 止める means to stop an action."],
      ["私は自分の意見を【のべる】のが苦手なんです。", "述べる|込べる|迷べる|迎べる", "述べる means to state or express an opinion. 意見を述べる is a standard combination."],
      ["日本人はみんな健康【ほけん】に入ることになっている。", "補件|補健|保険|保倹", "保険（ほけん）means insurance. 健康保険 is health insurance."],
      ["あまり重要じゃないことは、【しょうりゃく】しましょう。", "少約|省略|小約|削略", "省略（しょうりゃく）means omission: leaving out less important details."],
      ["優勝した選手は、多くの【ほうどう】陣に囲まれていた。", "放道|放導|報道|報導", "報道（ほうどう）means news reporting. 報道陣 refers collectively to reporters and the press."]
    ],
    [
      ["この薬はよく効くが、（　）作用が心配だ。", "次|副|後|伴", "副作用（ふくさよう）means a side effect. 副 marks something secondary or accompanying."],
      ["7時半から9時ごろまでの時間（　）は、電車がとてもこんでいる。", "内|幅|中|帯", "時間帯（じかんたい）means a time slot or period of the day. It describes the busy commuting period."],
      ["取引（　）に新製品のサンプルを持って行った。", "屋|者|先|手", "取引先（とりひきさき）is a business partner or client. 先 identifies the other party in a business relationship."],
      ["私は（　）器用なので、セーターを編んだり洋服を縫ったりすることは苦手です。", "不|非|否|反", "不器用（ぶきよう）means clumsy or not skillful with one's hands. The negative prefix is 不."],
      ["川田さんは新人の中で一番仕事ができそうだったが、期待（　）だった。", "破れ|崩れ|外れ|離れ", "期待外れ（きたいはずれ）means disappointing: falling short of what was expected."]
    ],
    [
      ["大地震で被害にあった人たちのために、駅前に立って（　）を集めた。", "預金|寄付|会費|費用", "寄付 means donations. Money is collected for earthquake victims, rather than deposited or paid as membership fees."],
      ["先生の講義は難しすぎて、（　）わからなかった。", "きっぱり|すっきり|さっぱり|すっかり", "さっぱり＋negative means not at all. さっぱりわからなかった means the lecture was completely incomprehensible."],
      ["奨学金の希望者で、次の条件に（　）方は今週中に申し込んでください。", "当てはまる|突き当たる|取りあげる|はまり込む", "条件に当てはまる means to meet or fit the conditions. The notice is directed at eligible applicants."],
      ["中高年層を（　）とした新製品が次々と開発されている。", "タイムリー|ターミナル|タブレット|ターゲット", "～をターゲットとする means to target a group. These products are aimed at middle-aged and older customers."],
      ["私は日本の古い文化に（　）があるので、その勉強をしたいと思っている。", "興味|趣味|好物|傾向", "文化に興味がある means to be interested in culture. 趣味 is a hobby; 好物 is a favorite food."],
      ["このクレジットカードは、（　）期限が過ぎています。", "効果|有効|効力|効用", "有効期限（ゆうこうきげん）is the period of validity or expiration date, here of a credit card."],
      ["早めに勉強を始めれば、直前になって（　）もすむのに……。", "ころばなくて|はしらなくて|あわてなくて|おいつかなくて", "あわてなくてもすむ means to avoid having to panic. Starting early prevents last-minute anxiety."]
    ],
    [
      ["両親は田舎で【快適な】生活をしています。", "忙しい|自由な|気持ちのいい|不自由な", "快適な means comfortable or pleasant, close to 気持ちのいい. It does not mean busy or unrestricted."],
      ["山田さんが来ると、【めいわくです】。", "困ります|嬉しいです|心配です|楽しいです", "迷惑 means trouble or inconvenience caused to someone. 困ります expresses being troubled by the visit."],
      ["母は、【たびたび】祖母の家に行っています。", "毎日|時々|たまに|よく", "たびたび means frequently or repeatedly, closest to よく. It does not necessarily mean every day."],
      ["富士山に登ることを【あきらめた】。", "決定した|あとに延ばした|約束した|無理だと思ってやめた", "あきらめる means to give up. It is abandoning the plan rather than merely postponing it."],
      ["カラスはとても【かしこい】鳥だと言われています。", "頭のいい|ずるい|いじわるな|らんぼうな", "かしこい means intelligent or wise, equivalent to 頭のいい. Cleverness does not inherently mean being sly or mean."]
    ],
    [
      ["さっそく", "この問題集を使うと、さっそく成績が上がるそうですよ。|おいしいレストランを教えてもらったので、さっそく行ってみた。|秋が深まり、夕方になるとさっそく日が落ちて暗くなる。|今日の会議は主要メンバーが欠席で、さっそく終わってしまった。", "さっそく means promptly taking action after receiving information or an opportunity. Visiting the recommended restaurant fits."],
      ["支持する", "家族は互いに支持して生きていかなければならない。|天気予報を支持してかさを持ってきたのに降らなかった。|経営難だった店をみんなで支持して、立て直した。|今の市長を支持する人はあまり多くないようだ。", "支持する means to endorse a person, policy, or position, such as a mayor. Physical or personal support generally uses 支える."],
      ["気軽に", "カレーはこのスパイスを使うと気軽にできますよ。|長い時間かかったが、病気が治って気軽になった。|みんなで楽しめるイベントです。気軽に参加してください。|ダイエットを続けて、大分気軽になった。", "気軽に means without hesitation or anxiety. It naturally invites people to join an event casually."],
      ["ごく", "季節を問わず、ごく多くの観光客が、京都を訪れる。|昔、豊かな暮らしができたのは、ごく限られた人だけだった。|彼は、ごく一生懸命勉強して、難しい国家試験に合格した。|久しぶりに会った友人たちと、ごく楽しい一時を過ごした。", "ごく means extremely and commonly modifies limited quantities or degrees: ごく限られた means very limited."],
      ["提供", "独身時代は母に夕食を提供してもらっていた。|大学に行って、入試要項を提供してもらった。|レポートは来週中に提供しなければならない。|警察は住民に情報を提供してほしいと呼びかけた。", "情報を提供する means to provide information. Reports are 提出する; everyday meals and documents are usually described with other verbs."]
    ],
    [
      ["実際の物を手に取って見た（　）買うかどうか決めたいから、オンラインより店に行くことが多い。", "上から|上は|上で|上に", "～た上で means after first doing something as a basis for the next step: inspect the item, then decide."],
      ["東南アジアの果物が食べたくて、（　）電車でデパートへ買いに行った。", "わざと|わざわざ|せっかく|いよいよ", "わざわざ means going out of one's way to do something. わざと means intentionally, often for an undesirable action."],
      ["コストを減らすために、品質の悪い材料を使う会社が多いと聞きます。しかしわが社は食品会社（　）、食べ物の安全を守るために材料の質には最大の注意を払っています。", "ながら|ならでは|として|にとって", "食品会社として means in our capacity as a food company. として identifies the role that grounds the responsibility."],
      ["上司に適切に報告するというのは、仕事をする際の基本的な（　）だ。", "わけ|はず|の|こと", "基本的なこと means a basic matter or practice. な directly modifies the noun こと here."],
      ["上木「中井さん、お疲れさま。今日の仕事、大変でしたけど、そろそろ終わりに近づきました。」\n中井「よかった。このぶんだと残業（　）ですね。」\n上木「ええ、そうですね。」", "しなくてもいいそう|しなくてもよさそう|しないほうがいいそう|しないほうがよさそう", "～なくてもよさそう means it looks as if something will not be necessary. The progress suggests overtime can be avoided."],
      ["私が教えているクラスの学生は多種多様で、10代の若者も（　）70歳の高齢者もいる。だから話題が広がって、授業が楽しく進められる。", "いたら|いると|いれば|いるなら", "AもいればBもいる lists contrasting examples: there are both teenagers and people in their seventies."],
      ["いつもは会議を始めるのは課長が（　）しているが、今日は例外で、課長を待たずに始めた。", "来てからに|来たからに|来てからで|来たからで", "～てからにする means to arrange to do something after another event. The usual rule is to wait until the manager arrives."],
      ["私は子どもの時は病気（　）だったが、大人になってとても健康になった。", "きり|なり|がち|むき", "病気がち means prone to illness. ～がち describes a tendency, often an undesirable one."],
      ["おいしい（　）甘い物ばかり食べているのは良くないと注意されてしまった。", "からには|からこそ|からして|からといって", "～からといって rejects the idea that a reason justifies the following action: being tasty does not justify eating only sweets."],
      ["電車の中などで、スマートフォンに夢中で子どもを全然見ていない親がいるが、そういう人には、一言（　）。", "言わないわけではない|言わずにはいられない|言おうとしないでもない|言わなくてもかまわない", "言わずにはいられない means cannot help saying something. The speaker feels compelled to speak to such parents."],
      ["母親「ねえ、ちょっと、部屋、片づけてほしいんだけど。」\n息子「わかったよ。ちゃんと（　）。」", "やっちゃって|やっといて|やっとく|やったら", "やっとく is the casual contraction of やっておく: I'll take care of it. The son promises an action rather than asking his mother to do it."],
      ["学生「先生、ちょっと（　）ものがあるんですが、お時間よろしいでしょうか。」\n先生「え、私に？　何ですか。」", "ご覧いただきたい|お目にかかりたい|お見えになりたい|拝見していただきたい", "ご覧いただきたい respectfully asks the teacher to look at something. お目にかかる means to meet, not to show an object."]
    ],
    [
      ["いくらおいしいラーメンでも、2,000円も　＿＿　＿＿　★　＿＿　思わない。", "とは|まで|食べよう|払って", "Order: 払って → まで → 食べよう → とは. The sentence means I would not pay as much as 2,000 yen to eat it."],
      ["「練習でがんばれば、試合ではがんばるな」というのが、選手たち　＿＿　＿＿　★　＿＿　だった。", "の|への|コーチから|メッセージ", "Order: への → コーチから → の → メッセージ. 選手たちへのコーチからのメッセージ means a message from the coach to the players."],
      ["M電器の創業者M氏は、自分が十分な教育を受けていない　＿＿　＿＿　★　＿＿　につながり、ビジネスを成功に導いたと言っている。", "こと|一生懸命勉強すること|が|こそ", "Order: こと → こそ → が → 一生懸命勉強すること. ことこそが emphasizes the lack of formal education as the very thing that led to studying hard."],
      ["人間が　＿＿　＿＿　★　＿＿　から、十分睡眠をとることで怒りを取り除くことができる。", "からだ|怒りっぽくなる|のは|疲れている", "Order: 怒りっぽくなる → のは → 疲れている → からだ. ～のは～からだ explains that fatigue causes irritability."],
      ["自分と考え方が違う人と　＿＿　★　＿＿　＿＿　しない、そんな人が増えているような気がする。", "話そう|と|さえ|は", "Order: さえ → 話そう → と → は. 人とさえ話そうとはしない means they do not even try to talk with people whose thinking differs from theirs."]
    ]
  ],
  2: [
    [
      ["金メダルを取った選手の【地元】は、歓喜にわいていた。", "ちもと|じもと|ちげん|じげん", "地元（じもと）means a person's hometown or local area. 地 is read じ in this word."],
      ["相手の【立場】を考えて助言しないと、かえってマイナスになってしまう。", "りつじょう|りつば|たちじょう|たちば", "立場（たちば）means a person's position or circumstances. Both characters use their kun-readings."],
      ["先日亡くなった作家は、【数々】の名作を残している。", "かずかず|すうすう|かずがず|すうずう", "数々（かずかず）means numerous or many different examples. The repeated word does not become voiced."],
      ["もう今日は遅くなりましたので、また【改めて】伺います。", "あきらめて|あたためて|あらためて|あてはめて", "改めて（あらためて）means again on another occasion or anew. The speaker will visit another time."],
      ["彼は頑固で、自分の【主張】を変えない。", "しゅつじょう|しゅつちょう|しゅじょう|しゅちょう", "主張（しゅちょう）means an assertion or position. 張 is read ちょう."]
    ],
    [
      ["自分の【とくい】なことを伸ばしたい。", "特意|得意|特位|得位", "得意（とくい）means something one is good at. 得意なこと refers to personal strengths."],
      ["お幸せを【おいのり】します。", "神り|礼り|祈り|祝い", "祈る（いのる）means to pray or wish for something. お祈りします is a polite expression of a wish."],
      ["直前に予定が【へんこう】されることもあります。", "返考|返行|変交|変更", "変更（へんこう）means a change or alteration, here a last-minute change of plans."],
      ["要らないメールを【さくじょ】する。", "削除|割除|省除|掃除", "削除（さくじょ）means deletion. メールを削除する means to delete an email."],
      ["人手が足りないので、【おぎなう】ことにした。", "保う|護う|捕う|補う", "補う（おぎなう）means to make up for a shortage. Here it refers to addressing insufficient staff."]
    ],
    [
      ["会議では、我が社がかかえる（　）問題について話し合った。", "複|皆|諸|雑", "諸問題（しょもんだい）means various issues. 諸 is a prefix meaning various or a number of."],
      ["朝食（　）では、力が出ないので、ちゃんと食べましょう。", "抜き|除き|取り|欠け", "朝食抜き means without breakfast. ～抜き expresses omitting something."],
      ["事故を起こした運転手は、（　）免許運転だったそうだ。", "不|無|否|失", "無免許運転（むめんきょうんてん）means driving without a license. 無 expresses absence."],
      ["うちの工場では、働き（　）が足りなくて困っている。", "手|足|人|口", "働き手（はたらきて）means a worker or breadwinner. The factory lacks workers."],
      ["パスポートをなくしたので、（　）発行してもらわなければならない。", "次|急|新|再", "再発行（さいはっこう）means reissuing a document. 再 marks doing something again."]
    ],
    [
      ["新宿の街は、若者が多く（　）にあふれています。", "元気|発展|活気|活発", "活気にあふれる means to be full of energy or bustle. 活発 is an adjective and does not fit this noun phrase."],
      ["これからは外国、つまり（　）文化との交流がますます増えるだろう。", "ととのった|ことなった|まじわった|さからった", "異なった文化 means different cultures. つまり clarifies what contact with foreign countries involves."],
      ["道が（　）していて、遅くなってしまいました。", "遅刻|満員|渋滞|充実", "道が渋滞している means the road is congested. 満員 applies to a vehicle or venue full of people."],
      ["そんなに緊張しないで、もっと（　）してください。", "リフォーム|リタイア|リラックス|リノベーション", "リラックスする means to relax. It directly contrasts with 緊張する, being tense."],
      ["もうすぐ試験だというのに、そんなに（　）していて大丈夫なの？", "のんびり|すんなり|そっくり|しっかり", "のんびりしている means taking things easy. The speaker worries about this relaxed attitude before an exam."],
      ["このブランドのバッグ、（　）偽物ですよ。マークが少し違っています。", "ほがらかに|あきらかに|さわやかに|なごやかに", "明らかに means clearly or obviously. The different logo is evidence that the bag is fake."],
      ["この車は、友達から30万円で（　）もらったものです。", "ゆずって|つかんで|とどいて|わたして", "譲ってもらう means to have someone transfer or sell an item to you. Here a friend sold the car for 300,000 yen."]
    ],
    [
      ["この問題は、ずいぶん【ややこしい】ですね。", "簡単|困難|複雑|単純", "ややこしい means complicated or confusing, closest to 複雑. 困難 means difficult but does not specify complexity."],
      ["必要な物は、【あらかじめ】用意します。", "前もって|最初に|後で|必ず", "あらかじめ means beforehand, equivalent to 前もって. It refers to preparation before something happens."],
      ["うちの会社は、【リゾート】の開発をしています。", "牧草地|住宅地|遊園地|保養地", "リゾート is a holiday or leisure destination, close to 保養地 rather than specifically an amusement park."],
      ["彼らは【陽気な】人たちです。", "おしゃべりな|落ち着いた|明るく楽しい|少し変わった", "陽気な means cheerful and lively. Being talkative or unusual is a different characteristic."],
      ["明日の会議のこと、【了解しました】。", "聞きました|わかりました|伝えました|知らせました", "了解しました means understood or acknowledged. It confirms understanding rather than merely hearing or passing on a message."]
    ],
    [
      ["たちまち", "太郎君は、家に帰るとたちまち宿題をやり始めた。|新商品は、売り出されるとたちまち売り切れてしまった。|救急車は、病人をたちまち病院に連れて行ってくれた。|信号が青になり、多くの人がたちまち道を渡り始めた。", "たちまち describes a rapid change or result: the new product sold out in no time. It is not generally used just to mean promptly starting an action."],
      ["会談", "いっしょに旅行に行く友達と会談した。|実家をどうするかについて、兄や姉と会談した。|母親たちが子供を遊ばせながら公園で会談している。|A国の大統領とB国の首相が会談した。", "会談 is a formal meeting between leaders or representatives. Everyday conversations or family discussions are usually 話し合い or 会話."],
      ["深刻", "朝起きて、深刻に呼吸をすると気持ちがいい。|地球の温暖化はますます深刻になっている。|博君と洋子さんは、深刻に付き合っている。|今日は事故で電車が遅れて、深刻な遅刻をした。", "深刻 means serious or grave, especially for problems such as global warming. Deep breathing is 深呼吸."],
      ["抱える", "小さい子供を3人抱えて、母親は大変そうだ。|ピーナッツを一つぶずつ抱えながらお酒を飲んだ。|庭の木がハチの巣を抱えているので、近づけない。|みんな、ワイングラスを片手に抱えて、乾杯した。", "抱える can mean bearing responsibilities, such as supporting three small children. Small objects held in one hand normally use 持つ."],
      ["一気に", "テストの問題を一気に考えたけれど、わからなかった。|高速道路を走っていると、富士山が一気に見えてきた。|二つの仕事を同時にするより、一気に集中したほうがいい。|今日買った本は面白くて、一気に読んでしまった。", "一気に means in one uninterrupted burst. Reading an interesting book in one sitting is a natural use."]
    ],
    [
      ["プレゼントをもらった祖母は、少女に戻った（　）喜んだ。", "ほど|らしく|かのように|そうに", "～かのように means as if. The grandmother was delighted as if she had become a girl again."],
      ["カナダから来た友人は、日本の物を何でも（　）、あれこれ質問している。", "めずらしくて|めずらしくして|めずらしがって|めずらしいので", "～がる describes another person's apparent feelings. 珍しがって means showing that they find things novel or unusual."],
      ["マスコミ（　）得た情報には、正確でないものも多くある。", "にとって|にわたって|を込めて|を通じて", "～を通じて means through or via. The media are the channel by which the information was obtained."],
      ["（社内メールで）\n今日家を出るとき急いでいた（　）ですから、書類を忘れてきてしまいました。すみませんが、明日でもよろしいでしょうか。", "の|こと|もの|ため", "～ものですから gives an explanation or excuse. The speaker explains forgetting the documents because of being in a hurry."],
      ["高木「このコピー、カラー（　）ダメ？」\n橋本「そうなの。カラーでって、部長に言われたの。」", "じゃなきゃ|じゃなくて|だって|なんて", "じゃなきゃ is the casual contraction of でなければ. カラーじゃなきゃダメ asks whether it has to be in color."],
      ["カバンに入れた（　）のカギが見つからず、あちこち探し回った。", "こと|わけ|べき|はず", "～たはずの describes something one is sure happened: the key that should have been put in the bag."],
      ["同僚の山中さんはとても足が速い。大学時代、短距離の選手だった（　）。", "だけのことはある|ぐらいのことだ|わけにはいかない|というものだ", "～だけのことはある means as expected of someone with that background. His speed lives up to his history as a sprinter."],
      ["日本人に、今100万円の自由になるお金が手元にある（　）どんなことをしたいか、という質問をすると、ほとんどの人が「貯金」と答えるそうだ。", "からには|として|ものの|には", "～として introduces a hypothetical assumption. Here the question asks what someone would do assuming they had 1,000,000 yen available."],
      ["先日小学校を訪問したら、校内の壁に「海をきれいにしよう」とか「ゴミを減らそう」というポスターが貼ってあった。子供たちにも自然を守ろうという意識が（　）のを感じた。", "広まるしかない|広まりかねない|広まりつつある|広まってばかりいる", "～つつある describes a change in progress. The speaker notices that environmental awareness is spreading among children."],
      ["近所に新しいレストランができたので行ってみたが、高い（　）味は今一つだった。もう二度と行くことはないだろう。", "ながら|あげく|わりに|たびに", "～わりに contrasts a result with what would be expected: the taste was disappointing for such high prices."],
      ["（ホテルで）\n従業員「お客様、雨が降っていますから、この傘をお持ち（　）。」\n客「ありがとうございます。」", "しましょう|ください|になります|してください", "お＋verb stem＋ください politely asks a guest to do something. お持ちください means please take this umbrella."],
      ["安い値段で物を売るビジネスがはやっている。しかし私は、労働者にきちんとした給料を支払っているかどうかという点で、安すぎるのは問題（　）と思っている。", "なんじゃない|なんじゃないか|じゃない|だろうか", "問題なんじゃないか expresses a tentative concern: might prices that are too low be a problem? か keeps the thought as a question."]
    ],
    [
      ["その上着、＿＿　★　＿＿　＿＿　にください。", "私|くらい|捨てる|なら", "Order: 捨てる → くらい → なら → 私. 捨てるくらいなら私にください means give it to me rather than throw it away."],
      ["山田氏は、事故で大けがを　＿＿　＿＿　★　＿＿　に違いない。", "今ごろ|して|いなければ|総理大臣になっていた", "Order: して → いなければ → 今ごろ → 総理大臣になっていた. It describes what would have happened by now if he had not been injured."],
      ["お国のお母さんがどんなに　＿＿　★　＿＿　＿＿　考えたことがありますか。", "心配している|あなたのこと|か|を", "Order: あなたのこと → を → 心配している → か. The star is を; ～か forms the embedded question."],
      ["性別や国籍　＿＿　★　＿＿　＿＿　活躍できる会社に就職したいと思っています。", "かかわらず|に|でも|だれ", "Order: に → かかわらず → だれ → でも. 性別や国籍にかかわらず、だれでも means anyone, regardless of gender or nationality."],
      ["ナイフのような　＿＿　＿＿　★　＿＿　積極的に使わせるほうがいい。", "子供に理解させる|使わせないようにするより|道具の危険性を|には", "Order: 道具の危険性を → 子供に理解させる → には → 使わせないようにするより. ～には states the purpose; ～より compares the methods."]
    ]
  ],
  3: [
    [
      ["事故でケガをした時は、応急【処置】をしてもらって病院へ行った。", "しょうち|しょうじ|しょち|しょじ", "処置（しょち）means treatment or measures taken. 応急処置 is first aid; 処 is しょ, without a long vowel."],
      ["【余った】お菓子は、みんなで分けました。", "うつった|のこった|まわった|あまった", "余る（あまる）means to be left over or in excess. The leftover sweets were shared."],
      ["古代文明は、大きな川の【流域】に起こった。", "りゅういき|りゅいき|りゅうえき|りゅえき", "流域（りゅういき）means a river basin. 流 is りゅう; 域 is いき."],
      ["【手先】が器用でないと、外科医や歯科医はつとまらない。", "しゅさき|しゅせん|てさき|てせん", "手先（てさき）means the fingers or manual dexterity. Both characters use their kun-readings."],
      ["夢を【実現】させるように努力する。", "じつげん|じっげん|じつけん|しつけん", "実現（じつげん）means realization or making something happen. 実 is じつ and 現 is げん."]
    ],
    [
      ["私のふるさとには、【ゆたかな】自然が残っています。", "富かな|豊かな|基かな|恵かな", "豊か（ゆたか）means abundant or rich. 豊かな自然 describes an area rich in natural surroundings."],
      ["環境【おせん】が大きな問題となっている。", "氾染|氾泉|汚染|汚泉", "汚染（おせん）means pollution or contamination. 環境汚染 is environmental pollution."],
      ["招待券をお持ちでないお客さまは入場を【おことわり】します。", "断り|頼り|誤り|絶り", "断る（ことわる）means to refuse or decline. 入場をお断りします politely states that entry is refused."],
      ["駅の【かいさつ】口で待ち合わせをしましょう。", "開札|回札|改札|解札", "改札（かいさつ）means ticket inspection; 改札口 is a station ticket gate."],
      ["データをUSBメモリに【ほぞん】します。", "伴在|捕在|補存|保存", "保存（ほぞん）means preservation or saving. データを保存する means to save data."]
    ],
    [
      ["国の未来は、（　）世代の若者たちにかかっている。", "後|末|来|次", "次世代（じせだい）means the next generation. 次 indicates the next group in sequence."],
      ["西新宿には、（　）高層ビルが建ち並んでいる。", "激|超|特|越", "超高層ビル（ちょうこうそうビル）means a skyscraper. 超 emphasizes a height beyond ordinary high-rise buildings."],
      ["人里に現れるイノシシは、人間に害を加える危険（　）がある。", "性|的|事|味", "危険性（きけんせい）means risk or potential danger. 性 forms a noun expressing a property or possibility."],
      ["川（　）の道をずっと行くと、街が見えてきます。", "合い|付き|流れ|沿い", "川沿い（かわぞい）means along a river. ～沿い describes following the side or course of something."],
      ["デザインは良くても機能（　）じゃないものは、売れないでしょう。", "的|性|力|体", "機能的（きのうてき）means functional or practical. 的 forms a な-adjective here, matching じゃない."]
    ],
    [
      ["若いうちに、知識をたくさん（　）したい。", "収容|収拾|吸収|呼吸", "知識を吸収する means to absorb knowledge. 収容 is accommodation; 呼吸 is breathing."],
      ["留守中に泥棒が入らないように、（　）しましょう。", "用心|注目|目印|閉鎖", "用心する means to take precautions. The purpose is to prevent a burglary while away."],
      ["早く着いてしまったので、本屋で時間を（　）。", "やぶった|くずした|ころした|つぶした", "時間をつぶす means to pass time while waiting. It is the natural expression for spending spare time in a bookshop."],
      ["インターネットで（　）すれば、すぐ分かるでしょう。", "検査|検索|探索|捜索", "検索する means to search for information, particularly online or in a database."],
      ["お酒を飲むのはいいけれど、仕事に（　）ようでは困ります。", "差しせまる|差し入れる|差し支える|差し込む", "仕事に差し支える means to interfere with work. The concern is that drinking may impair work."],
      ["私の部屋は線路に（　）ので、電車の音がうるさいです。", "当たっている|向かっている|つき当たっている|面している", "～に面している means facing or overlooking something. The room faces the railway tracks."],
      ["睡眠不足で、電車の中で（　）してしまった。", "くたくた|うとうと|くどくど|うろうろ", "うとうとする means to doze. くたくた means exhausted; うろうろ means wandering around."]
    ],
    [
      ["今、【支度】をしています。", "掃除|準備|料理|後片付け", "支度（したく）means preparation or getting ready, equivalent to 準備."],
      ["今、【評判】の店に行ってみました。", "よく売れている|新しくできた|よく話題になる|問題がある", "評判の店 is a shop people are talking about, usually favorably. It does not necessarily mean newly opened."],
      ["この商品、【原価】はいくらですか。", "マスト|コスト|リスト|ポスト", "原価（げんか）means the cost of producing or acquiring a product, closest to コスト."],
      ["彼女は、【着実に】勉強して力をつけています。", "ばたばたと|いきいきと|そろそろと|こつこつと", "着実に means steadily and reliably. こつこつと describes persistent, step-by-step effort."],
      ["いろいろ考えると、今度の旅行は、ツアーより個人旅行のほうが【かえって】楽しめると思った。", "やっぱり|逆に|ずっと|どうも", "かえって means conversely or contrary to expectation, closest to 逆に rather than simply confirming an expectation."]
    ],
    [
      ["取材", "クイズの答えが分からなかったので、ネットで取材した。|就職希望者を面接で取材して、内定者を決定した。|卒論を書くために、図書館の本で取材した。|事件の現場を取材して、記事を書いた。", "取材 means gathering material for reporting, by visiting a scene or interviewing people. Reporting at a crime scene fits."],
      ["権力", "18歳になると、選挙で投票する権力ができる。|A国では、B氏がずっと政治の権力を握っている。|田中教授は、言語学の権力と言われている。|最近は育児休暇をとる権力を男性も持つようになった。", "権力 means political or institutional power. Voting and taking leave are 権利; an academic authority is 権威."],
      ["きっかけ", "子供のころのケガがきっかけで、医者になろうと思った。|スポーツ選手になるのがきっかけで、よく練習した。|大雨がきっかけで川があふれ、大きな被害が出た。|よく勉強したのがきっかけで、一流の大学に入った。", "きっかけ is an event that prompts a decision or new activity. A childhood injury prompted the decision to become a doctor."],
      ["たっぷり", "コンサートは、観客がたっぷりで大いに盛り上がった。|もうおなかがたっぷりです。これ以上食べられません。|時間はたっぷりあるので、落ち着いて考えてください。|休みはたっぷり取れるとしても3日ぐらいです。", "たっぷり means plenty or amply sufficient, as in 時間はたっぷりある. It does not mean at most or a full stomach."],
      ["取り替える", "昔は船で海外に行ったが、飛行機に取り替えられた。|古いエアコンを新しいのに取り替えてもらった。|新しい社長に取り替えて、業績が上がり始めた。|バッグの中身を別のバッグに取り替えた。", "取り替える means replacing an item with another. Replacing an old air conditioner with a new one is natural; transferring contents is 移す."]
    ],
    [
      ["試験の点が悪かったことを母に伝えると、「ちゃんと勉強（　）、良い点をとろうなんて無理でしょう。」と言われてしまった。", "してはいけないのに|していないからこそ|してもいないんだから|しようとしていながら", "～てもいないんだから emphasizes not even having done something and gives a reason: you cannot expect good marks without studying."],
      ["タマネギをいためると甘くなる（　）なぜか、不思議に思って調べてみた。", "のは|のが|は|が", "～のはなぜか forms an embedded question asking why something happens. の nominalizes the event; は marks what is being explained."],
      ["隣の席のホンさんにデータ整理を手伝ってもらおうと思ったが、さっきから電話をしていて忙しそうだ。ホンさんには手伝って（　）もないから、他の人に頼もう。", "もらいそう|もらえそう|もらうそう|くれそう", "手伝ってもらえそうもない means it looks unlikely that I can get their help. The potential もらえる is needed."],
      ["私は病院があまり好きではなく、行くのは気が進まない。しかし診断書が必要なので、健康診断を受けない（　）。", "ばかりではない|はずがない|わけがない|わけにはいかない", "～ないわけにはいかない means cannot avoid doing something. A required medical certificate makes the examination unavoidable."],
      ["希望の会社に就職できて、タオさんはとても喜んでいる（　）。", "に違いない|に違わない|のに違いない|のに違わない", "～に違いない expresses a strong inference: Tao must be very happy. It attaches directly to the plain form."],
      ["飛行機は、成田（　）バンコクに向かった。", "を前にして|を先にして|を後にして|を後ろにして", "～を後にして means leaving a place behind. The plane departed Narita for Bangkok."],
      ["これから社会に出るなら気をつけないといけないことがたくさんある。人生の先輩（　）、若い人には一言言っておきたい。", "として|にとって|にわたって|において", "人生の先輩として means in the capacity of someone with more life experience. として identifies the speaker's role."],
      ["このレポートは完璧にできていて、直す（　）。", "ようがない|ものがない|ところがない|どころじゃない", "直すところがない means there is no part that needs correcting, consistent with 完璧. 直しようがない would suggest no way to fix it."],
      ["両親がそばにいる（　）、子どもは安全に生活できるはずだ。", "限って|限り|に限って|に限り", "～限り means as long as a condition holds. The parents' presence is the condition for the child's safety."],
      ["友人の家に食事に招待されて行ったら、（　）ないほどの料理が出された。", "食べだせ|食べきれ|食べかけ|食べかね", "食べきれない means unable to eat it all. ～きる expresses completing an action, here finishing all the food."],
      ["A「トムさんの誕生日、来週（　）？」\nB「そう、水曜日だよ。」", "っぽい|だったら|だっけ|っけ", "～っけ is used to check or recall information one has forgotten. After the noun 来週, だっけ retains the copula だ. The reply confirms the birthday is next week."],
      ["（レストランで）\n客「すみません、お水もらえますか。」\nウェイター「はい、ただいま（　）ます。」", "お持ちし|お持ちになり|いただけ|持って行かれ", "お持ちします is the humble form of 持って行きます. The waiter respectfully describes their own action for the customer."]
    ],
    [
      ["A社の入社試験では、書類審査に　＿＿　＿＿　★　＿＿　ことはできない。", "面接を受ける|から|でないと|合格して", "Order: 合格して → から → でないと → 面接を受ける. ～てからでないと～できない means an earlier requirement must be fulfilled first."],
      ["＿＿　★　＿＿　＿＿　すでに販売されている。", "掃除ロボットが|電源のところに行く|自分で|バッテリーが減ってきたら", "Order: バッテリーが減ってきたら → 自分で → 電源のところに行く → 掃除ロボットが. 自分で describes how the robot returns to its power source."],
      ["人間の耳は非常に優秀で、周囲のさまざまな音や声　＿＿　＿＿　★　＿＿　聞き取ることができる。", "を|から|選び出して|必要なものだけ", "Order: から → 必要なものだけ → を → 選び出して. The ears select only what is needed from surrounding sounds."],
      ["数十年後には、人間の　＿＿　＿＿　★　＿＿　なっているだろうと考える研究者もいる。", "ような|ロボットが作れる|心を持った|ように", "Order: ような → 心を持った → ロボットが作れる → ように. 人間のような心を持ったロボット means a robot with a humanlike mind; ～ようになっている describes a future capability."],
      ["朝バナナを食べるといいと言われる理由は、バナナに含まれている　＿＿　＿＿　★　＿＿　目覚めさせるからだ。", "早く脳を|ブドウ糖が|ため|脳細胞のエネルギーとなる", "Order: ブドウ糖が → 脳細胞のエネルギーとなる → ため → 早く脳を. ～ため gives the reason glucose helps wake up the brain."]
    ]
  ]
};

const LANGUAGE_TEXTS = {
  1: {
    title: "日本のコミュニティ", note: "以下は、日本に10年住んでいるヨーロッパ人が書いた文章である。",
    paragraphs: [
      "日本には「コミュニティ」が存在すると思う。",
      "ビジネスマンも、家庭の主婦も、酒屋のおじさんや八百屋のおばさんも、みんな一緒に楽しむ町内会の小さなお祭り。その祭りにたまたま［50］、私は、日本におけるコミュニティの存在を強く感じるようになった。私を踊りの輪の中に招き入れて一緒に踊った女子高校生のグループ。「これ、うまいよ。食べてみて」と言って焼きそばを［51］町内会の会長。みな、にこやかで礼儀正しい。祭りは、私には考えられないほど整然と始まり、平和に終わった。誰一人、このような環境を特別なものと考えていない。誰も何も無理をせず、自然で当たり前なのだ。",
      "コミュニティと呼ばれる集合体は、そこに所属するみんながこのような精神を［52］うまく機能する。私の知っている限りではヨーロッパやアメリカではすでに失われたこの精神が、日本ではまだ強く残っている。［53］、地元の店や住民にしっかりと受け継がれていると感じる。",
      "東日本大震災で世界でも近年最大といえる被害にあいながら、マナーを守って整然と過ごし助け合って生きていく日本人の姿には世界中が感動したものだが、その行動は、こうしたコミュニティに息づく精神が普段の生活に残っているからこそ［54］。"
    ],
    rows: [
      ["空欄［50］", "参加したときから|参加したときさえ|参加したことまで|参加したことなら", "～ときから marks the point when a change began. Since joining the festival, the writer has strongly felt the presence of community."],
      ["空欄［51］", "買ってもらった|買ってくれた|買ってあげた|買ってやった", "買ってくれた describes someone buying something for the writer's benefit. The neighborhood chair bought yakisoba for the visitor."],
      ["空欄［52］", "必要と考えていなくても|なくしていることで|持っていてもいなくても|持っていることで", "～ことで states the means or reason: a community works well through everyone sharing this spirit."],
      ["空欄［53］", "しかし|それでは|そして|それとも", "そして adds a related observation: the spirit remains strong and is being passed on to local shops and residents."],
      ["空欄［54］", "なのではない|なのではないが|なのではないだろう|なのではないだろうか", "～からこそなのではないだろうか proposes an explanation tentatively: might this behavior be precisely because that community spirit remains?"]
    ]
  },
  2: {
    title: "「ペラペラですね」", note: "以下は、日本の日本語学校で教えている教師が書いたエッセイである。",
    paragraphs: [
      "外国人、特に欧米の国からの学習者が口をそろえて言うのは、彼らが日本語を話すと日本人に例外なくほめられる、ということである。彼らの国だったら、例えば日本人が少しぐらい英語を話してもほめられることは絶対ない。［50］、「何言ってるかわからない」という顔をされてしまうだろう。",
      "ある学習者は、一言話しただけでほめられるのは、逆に困る、と本気で言っていた。",
      "彼女は、初めて日本人にほめられた時のことをはっきりと覚えている。話し相手の日本人が言った「ペラペラですね」という言葉が、［51］のだ。あとで辞書で調べて「ペラペラ」は「流暢に」つまり「上手に話す」という意味だとわかり、一人で大笑いしたそうだ。",
      "「［52］本人が、その日本語が全然わからないんだから、本当に笑っちゃいました。」と彼女。「上手だって［53］から、わかるように話してほしい」と真顔になって付け加えた。",
      "この話は、日本語教師としての私に多くのことを教えてくれた。まず、私たちは、日本で日常的にどんな言葉が使われているかよく［54］のではないか、そして初級からそういう言葉を教えたほうがいい、ということだ。もちろん、「上手ですね」とすぐ言ってしまうのをやめようとも思った次第である。"
    ],
    rows: [
      ["空欄［50］", "それどころか|それにしても|そうはいっても|それにもかかわらず", "それどころか means far from that or on the contrary. Instead of being praised, a learner might be met with incomprehension."],
      ["空欄［51］", "とてもうれしかった|全然うれしくなかった|よくわかった|全然わからなかった", "The learner later looked ペラペラ up in a dictionary. She therefore initially did not understand the compliment at all."],
      ["空欄［52］", "ほめている|ほめられている|ほめていない|ほめられていない", "ほめられている is passive: the person being praised could not understand the Japanese used in that praise."],
      ["空欄［53］", "言ってもらいたいと思う|言ってくれなくてもいい|言われたことがない|しょっちゅう言われている", "言ってくれなくてもいい means you do not need to say it. She prefers understandable speech to being told that her Japanese is good."],
      ["空欄［54］", "考えることはない|考えないといけない|考えようとしている|考えてはいけない", "考えないといけない means must consider. The teacher concludes that teachers need to consider everyday vocabulary and teach it early."]
    ]
  },
  3: {
    title: "プレゼントのもらい方", note: "以下は、日本で10年以上暮らしている外国人のエッセイである。",
    paragraphs: [
      "日本に来て最初に、ああこれが日本なんだなあと思ったのは、日本人の友人とプレゼントの交換をした時だ。私がもらったのは美しい箸と箸置きのセットだったが、それ以上に美しかったのが、ほどくのも惜しいほど完璧な包装紙とリボンだった。［50］実は、私が日本らしさを感じたのは、包装のすばらしさではない。",
      "私は銀のアクセサリーをプレゼントに選び、紙で包みリボンをかけておいた。友人はそれを［51］と、うれしそうにリボンをほどき始めた。",
      "日本だなあ、と思ったのはその時である。",
      "彼女は細心の注意を払ってゆっくりとリボンをほどき、包み紙を少しも破らずとめてあったテープをツメで取って紙を開くと、テーブルの上にきちんとたたみ、さらにその上にリボンを手で伸ばすようにしてたたんで置いたのだ。",
      "ああ、これが日本なのだった。",
      "私の国では、プレゼントをもらったら、すぐに包装紙をビリビリとできるだけ大きい音をたてて破る。紙はもちろんめちゃくちゃに破れて、その辺に捨てられていて誰も気にしない。［52］喜びを表すのが、プレゼントをもらう側の礼儀なのだ。日本でそんなことをしたら完全にマナー違反である。",
      "日本のマナーについて書いた本は読んだが、プレゼントの［53］はどこにも書いてなかった。日本の人たちが、外国人が乱暴に包装紙を破るのを見ても、［54］といいなあと心から思う。"
    ],
    rows: [
      ["空欄［50］", "だから|そこで|しかし|なるほど", "しかし introduces a contrast. The wrapping was beautiful, but the writer's sense of Japan came from something else."],
      ["空欄［51］", "くれる|わたす|引き取る|受け取る", "受け取る means to receive. The friend received the writer's gift and then began undoing its ribbon."],
      ["空欄［52］", "それでも|そのように|そうではなく|そのうちに", "そのように refers back to noisily tearing the paper. Showing delight in that way is polite in the writer's country."],
      ["空欄［53］", "もらい方|あげ方|選び方|包み方", "もらい方 means how to receive something. The passage concerns the recipient's manner of opening a present."],
      ["空欄［54］", "マナーを守る|包むのはやめる|怒らない|喜ぶ", "怒らない means not becoming angry. The writer hopes Japanese people will not take offense when foreigners tear wrapping paper."]
    ]
  }
};
for (const test of [1, 2, 3]) LANGUAGE_ROWS[test].push(LANGUAGE_TEXTS[test].rows);

const LANGUAGE_TESTS = Object.fromEntries([1, 2, 3].map(test => {
  let number = 0;
  const questions = LANGUAGE_ROWS[test].flatMap((rows, index) => rows.map(([prompt, options, explanation], rowIndex) => {
    const part = index + 1;
    number++;
    const base = 13 + (test - 1) * 57;
    const offset = part <= 6 ? part - 1 : part === 7 ? (number < (test === 3 ? 40 : 39) ? 7 : 8) : part === 8 ? (number < 48 ? 9 : 10) : number <= (test === 1 ? 50 : 51) ? 11 : 12;
    return {
      id: "language-" + test + "-" + number, number, part,
      subject: part <= 2 ? "kanji" : part <= 6 ? "vocabulary" : "grammar",
      prompt, options: options.split("|"), explanation,
      answer: LANGUAGE_ANSWER_KEYS[test][index][rowIndex],
      page: base + offset
    };
  }));
  return [test, {test, keyPage: test === 3 ? 181 : 66 + (test - 1) * 57, questions}];
}));
