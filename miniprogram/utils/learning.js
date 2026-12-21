function mixOptions(q) {
  const order = q.options.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }
  return {
    ...q,
    options: order.map((i) => q.options[i]),
    answer: order.indexOf(q.answer),
  };
}
function chapter(rows) {
  return rows.map(([topic, guide, stem, options, answer, why]) => ({
    topic,
    guide,
    stem,
    options: options.split("|"),
    answer,
    why,
  }));
}
const BANK = {
  math: chapter([
    [
      "正方形的周长",
      "用绳子围一圈，绳长就是周长。正方形四条边一样长。",
      "正方形边长 6 厘米，周长是多少？",
      "24 厘米|36 厘米|12 厘米",
      0,
      "沿边走一圈，要走 4 个 6 厘米。6 × 4 = 24（厘米）。6 × 6 算的是面积。",
    ],
    [
      "两步计算",
      "每份的价钱乘份数得到总价，再从付的钱里减去总价。",
      "带了 15 元，买 3 支笔，每支 4 元，剩多少元？",
      "11 元|3 元|12 元",
      1,
      "三支笔一共花 4 × 3 = 12（元）。还剩 15 − 12 = 3（元）。",
    ],
    [
      "分数初步认识",
      "把一个月饼平均切成 4 块，每块是它的四分之一。",
      "一张纸平均分成 8 份，涂了 3 份。涂色部分占整张纸的几分之几？",
      "3/5|8/3|3/8",
      2,
      "分母 8 表示平均分成的总份数，分子 3 表示涂色份数。5 是没涂的份数。",
    ],
    [
      "长方形的面积",
      "用边长 1 厘米的小方格铺满纸面，数一数铺了几行，每行几个。",
      "长 8 厘米、宽 5 厘米的长方形，面积是多少？",
      "26 平方厘米|40 平方厘米|13 平方厘米",
      1,
      "每行 8 格，一共 5 行，8 × 5 = 40（平方厘米）。周长才是两组长与宽的和。",
    ],
    [
      "整十数除法",
      "把 240 看成 24 个十。分成 6 份，每份是 4 个十。",
      "360 ÷ 9 = ?",
      "40|36|45",
      0,
      "36 个十平均分成 9 份，每份 4 个十，也就是 40。验算 40 × 9 = 360。",
    ],
  ]),
  chinese: chapter([
    [
      "多音字",
      "先读整个词再选读音。“行走”说的是走路，读 xíng。",
      "“银行”的“行”读什么？",
      "xíng|háng|hàng",
      1,
      "银行是办理存钱、取钱等业务的机构，读 yín háng。和“行业”的“行”读音一样。",
    ],
    [
      "成语中的故事",
      "画竹子前先在心里想好竹子的样子，就叫胸有成竹。",
      "小青上台前已经胸有成竹。她怎么样？",
      "心里有了把握|带着竹子|身体很健康",
      0,
      "竹子的样子早在心里了。用在上台前，说明她准备充分，知道怎么做。",
    ],
    [
      "比喻",
      "比喻把两种有相似点的事物联系起来。读一读“弯月像小船”。",
      "“荷叶像一把把绿伞。”这句话用了什么修辞？",
      "拟人|排比|比喻",
      2,
      "把荷叶比作绿伞，写出了荷叶圆圆的、能遮雨的样子。拟人会让荷叶像人一样说话或做事。",
    ],
    [
      "汉字结构",
      "看各部分的位置。“林”有两个木，左边一个，右边一个。",
      "哪个字是左右结构？",
      "思|河|花",
      1,
      "河的左边是三点水，右边是可。思和花的两个部分都上下排列。",
    ],
    [
      "联系上下文",
      "先找句子里的线索，再把猜到的意思放回原句读一读。",
      "雨停了，原本喧闹的街道变得寂静。“寂静”是什么意思？",
      "安静|热闹|明亮",
      0,
      "“原本”和“变得”说明街道有了变化。与喧闹相反，寂静就是很安静。",
    ],
  ]),
  english: chapter([
    [
      "见面问好",
      "早上说 Good morning. 下午说 Good afternoon.",
      "早上遇到老师，你可以说什么？",
      "Good night.|Good morning.|Goodbye.",
      1,
      "morning 是早上。Good night 用来道晚安，Goodbye 用来告别。",
    ],
    [
      "介绍自己",
      "I am Tom. 也可以缩写为 I’m Tom.",
      "I ____ Lily.",
      "is|are|am",
      2,
      "介绍自己时，I 和 am 是好搭档。整句是“我是莉莉”。",
    ],
    [
      "颜色",
      "red 是红色，blue 是蓝色，green 是绿色。",
      "Which word means 绿色？",
      "green|red|blue",
      0,
      "green 是绿色。试着说 a green leaf，一片绿叶。",
    ],
    [
      "数一数",
      "问可数物品的数量用 How many，后面接名词复数。",
      "How many ____? 有几支笔？",
      "pen|pens|a pen",
      1,
      "pen 是一支笔，复数要加 s。可以回答 Three pens. 三支笔。",
    ],
    [
      "礼貌用语",
      "别人帮助你时可以说 Thank you. 收到感谢时要礼貌回应。",
      "同桌说 Thank you! 你怎么回答？",
      "Goodbye.|I am Tom.|You’re welcome.",
      2,
      "You’re welcome. 表示“不客气”。Goodbye 是告别用语。",
    ],
  ]),
  math5: chapter([
    [
      "小数乘法",
      "先当整数相乘，再看两个因数总共有几位小数。",
      "2.4 × 0.3 的积是多少？",
      "7.2|0.72|0.072",
      1,
      "24 × 3 = 72。两个因数各有一位小数，积从右边数出两位，得到 0.72。",
    ],
    [
      "小数除法",
      "被除数和除数同时乘同一个非零数，商不变。",
      "4.8 ÷ 0.6 = ?",
      "0.8|80|8",
      2,
      "两个数同时乘 10，变成 48 ÷ 6 = 8。只移动除数的小数点会改变商。",
    ],
    [
      "简易方程",
      "把等式想成平衡的天平，两边同时减去相同的数，仍然平衡。",
      "3x + 5 = 20，x 等于多少？",
      "5|15|3",
      0,
      "两边减 5，得到 3x = 15。再同时除以 3，得到 x = 5。代回 3 × 5 + 5 = 20。",
    ],
    [
      "异分母分数相加",
      "先通分，让每一份大小相同，再把份数相加。",
      "1/2 + 1/3 = ?",
      "2/5|5/6|2/6",
      1,
      "把同一张纸分成 6 份。一半占 3 份，三分之一占 2 份，合起来占 5 份。",
    ],
    [
      "因数与倍数",
      "用乘法配对找因数。例如 6 = 1 × 6 = 2 × 3。",
      "12 和 18 的最大公因数是多少？",
      "3|9|6",
      2,
      "12 的因数有 1、2、3、4、6、12，其中也能整除 18 的是 1、2、3、6。最大的就是 6。",
    ],
  ]),
  chinese5: chapter([
    [
      "借物抒情",
      "读写物的文章时，留心作者反复写到的物品和它牵出的回忆。",
      "“每次撑开那把旧伞，我都想起奶奶雨中等我的身影。”作者借伞表达什么？",
      "喜欢下雨|思念奶奶|嫌弃旧伞",
      1,
      "“每次”和“都想起”说明伞总能唤起回忆。伞连着奶奶的关爱。",
    ],
    [
      "人物描写",
      "抓住一连串动词，想想动作表现了人物怎样的心情。",
      "“他搓着手，在门前来回踱步。”主要用了哪种描写？",
      "动作描写|语言描写|外貌描写",
      0,
      "“搓”和“踱”写出人物的动作，让人感受到他内心的焦急。",
    ],
    [
      "说明方法",
      "列数字让大小、速度、数量更准确，作比较则把两种事物放在一起看。",
      "“这座塔高约 45 米。”主要用了什么说明方法？",
      "举例子|打比方|列数字",
      2,
      "“45 米”用具体数字说明塔的高度，比只说“很高”更准确。",
    ],
    [
      "古诗中的静景",
      "诗人有时写细微的声音，反衬四周的安静。",
      "“月出惊山鸟，时鸣春涧中。”鸟叫突出了什么？",
      "山林热闹|春夜幽静|风雨猛烈",
      1,
      "“时鸣”指不时传来叫声。偶尔的鸟鸣清晰可闻，更显山涧幽静。",
    ],
    [
      "缩写故事",
      "保留主要人物、起因、经过和结果，可以省去次要描写。",
      "缩写小九救雏鸟的故事，哪一句最该保留？",
      "小九把落地的雏鸟送回了巢。|树叶绿得发亮。|云朵像棉花。",
      0,
      "第一句交代谁做了什么和结果。后两句是环境描写，删掉也能读懂故事。",
    ],
  ]),
  english5: chapter([
    [
      "日常作息",
      "问具体时刻用 When，回答几点常用 at 加时刻。",
      "I get up ____ seven o’clock.",
      "on|in|at",
      2,
      "at seven o’clock 表示在七点。on 常接具体某一天，in 可以接月份。",
    ],
    [
      "最喜欢的季节",
      "Which season do you like best? 用来询问最喜欢的季节。",
      "Which season do you like best?",
      "Spring.|Monday.|In the park.",
      0,
      "Spring 是春天。Monday 是星期一，in the park 表示地点。",
    ],
    [
      "现在进行时",
      "描述正在做的事，用 am、is 或 are 加上动词的 -ing 形式。",
      "Look! The rabbits ____ jumping.",
      "is|are|am",
      1,
      "rabbits 是复数，搭配 are。整句意思是“看！兔子们正在跳”。",
    ],
    [
      "表达能力",
      "can 后面接动词原形。I can swim. 我会游泳。",
      "She can ____ English songs.",
      "sings|singing|sing",
      2,
      "即使主语是 she，can 后仍用原形 sing。她会唱英文歌。",
    ],
    [
      "方位介词",
      "between A and B 表示在 A 和 B 之间。",
      "The dog is ____ the two trees. 小狗在两棵树之间。",
      "between|under|behind",
      0,
      "between 表示在两者之间。under 表示在下面，behind 表示在后面。",
    ],
  ]),
};
const SUBJECTS = [
  { key: "math", name: "数学" },
  { key: "chinese", name: "语文" },
  { key: "english", name: "英语" },
];
const LETTERS = ["A", "B", "C"];
const KNOWN_PINYIN = {
  ba: ["八", "bā", 0],
  ma: ["妈", "mā", 1],
  ha: ["哈", "hā", 2],
  da: ["大", "dà", 3],
  bo: ["波", "bō", 4],
  mo: ["摸", "mō", 5],
  bi: ["笔", "bǐ", 6],
  mi: ["米", "mǐ", 7],
  di: ["低", "dī", 8],
  he: ["喝", "hē", 9],
  de: ["的", "de", 10],
  me: ["么", "me", 11],
};
const pictureWords = [
  ["🍎", "apple", "苹果", "an apple"],
  ["🍌", "banana", "香蕉", "a banana"],
  ["🍊", "orange", "橙子", "an orange"],
  ["🐱", "cat", "猫", "a cat"],
  ["🐶", "dog", "狗", "a dog"],
  ["🐟", "fish", "鱼", "a fish"],
].map(([pic, word, cn, phrase], i) => ({
  pic,
  word,
  cn,
  phrase,
  sound: i + 22,
}));
const S = {
  page: "index",
  // 小班
  stars: 0,
  currentGame: "",
  gameTitle: "",
  shengmu: ["b", "m", "h", "d"],
  yunmu: ["a", "o", "i", "e"],
  pickedShengmu: "",
  pickedYunmu: "",
  pinyinResult: "",
  pinyinChar: "",
  pinyinFeedback: "",
  pinyinFeedbackType: "",
  cards: [
    ["山", "shān", "⛰️", "高山", "三座山峰，一座高，两座低。"],
    ["水", "shuǐ", "💧", "水滴", "小水滴汇在一起，变成小河。"],
    ["日", "rì", "☀️", "日出", "太阳从山后升起来了。"],
    ["月", "yuè", "🌙", "月亮", "弯弯的月亮像小船。"],
    ["火", "huǒ", "🔥", "火苗", "中间的火苗高，两边的火苗小。"],
    ["口", "kǒu", "👄", "开口", "张开嘴巴，像一个小方框。"],
    ["田", "tián", "🌾", "稻田", "田里有小路，把大方块分成四块。"],
    ["人", "rén", "🚶", "行人", "一撇一捺，像两条腿在走。"],
    ["手", "shǒu", "✋", "小手", "拍拍小手，数数有几根手指。"],
    ["目", "mù", "👁️", "目光", "目是眼睛，方框里有两横。"],
  ].map(([char, pinyin, pic, word, line], i) => ({
    char,
    pinyin,
    pic,
    word,
    line,
    sound: i + 12,
  })),
  fruit: pictureWords[0],
  fruitIndex: 0,
  sound: null,
  cardIndex: 0,
  cardFlipped: false,
  apples: [1, 2, 3, 4],
  countOptions: [3, 4, 5],
  countAnswer: 4,
  countFeedback: "",
  countFeedbackType: "",
  englishOptions: ["apple", "banana", "orange"],
  englishAnswer: "apple",
  englishFeedback: "",
  englishFeedbackType: "",
  // 三年级

  doneCount: 0,
  activeSubject: "math",
  questions: BANK.math.map(mixOptions),
  currentIndex: 0,
  selected: -1,
  answered: false,
  isCorrect: false,
  feedbackText: "",
  correctCount: 0,
  earned: 0,
  progressPercent: 0,
  taskFinished: false,
  modes: [
    { key: "formula", name: "公式速选" },
    { key: "read", name: "审题拆题" },
    { key: "rotate", name: "今日轮换" },
  ],
  mode: "formula",
  formulaQuestions: [
    {
      stem: "一个三角形，底 6 厘米，高 4 厘米，求它的面积。",
      options: ["底 × 高", "底 × 高 ÷ 2", "（上底+下底）× 高 ÷ 2"],
      answer: 1,
      why: "两个相同的三角形能拼成平行四边形，所以取一半。6 × 4 ÷ 2 = 12（平方厘米）。",
      tip: "别忘了除以 2",
    },
    {
      stem: "一个梯形，上底 3、下底 5、高 4，求面积。",
      options: ["底 × 高", "底 × 高 ÷ 2", "（上底+下底）× 高 ÷ 2"],
      answer: 2,
      why: "两个相同的梯形能拼成平行四边形，底是两个底的和。面积为（3 + 5）× 4 ÷ 2 = 16（平方单位）。",
      tip: "梯形要上下底相加再乘高除以 2",
    },
    {
      stem: "一个长方体，长 5、宽 3、高 2，求它占多大空间。",
      options: ["表面积公式", "体积公式", "周长公式"],
      answer: 1,
      why: "每层铺 5 × 3 个单位小方块，共 2 层。体积为 5 × 3 × 2 = 30（立方单位）。",
      tip: "“占多大空间”是体积",
    },
    {
      stem: "一个长方体，求它 6 个面的面积总和。",
      options: ["表面积公式", "体积公式", "周长公式"],
      answer: 0,
      why: "把盒子展开，相对的两个面大小一样。表面积等于（长 × 宽 + 长 × 高 + 宽 × 高）× 2。",
      tip: "“面的面积总和”是表面积",
    },
  ],
  formulaIndex: 0,
  formulaSelected: -1,
  formulaAnswered: false,
  formulaCorrect: false,
  formulaFeedback: "",
  readStep: 0,
  chips: [
    { text: "12 个苹果", on: false },
    { text: "吃了 3 个", on: false },
    { text: "买回来 5 个", on: false },
    { text: "小明喜欢苹果", on: false },
  ],
  step2Options: ["先算吃了几个", "先算还剩几个", "直接算总数"],
  finalOptions: ["14", "17", "20"],
  readFeedback: "",
  readOk: false,
  readStep2Picked: "",
  rotation: [
    { day: "周一", main: "数学" },
    { day: "周二", main: "英语" },
    { day: "周三", main: "数学" },
    { day: "周四", main: "英语" },
    { day: "周五", main: "数学" },
    { day: "周末", main: "错题回顾" },
  ],
};
S.formulaQuestions = S.formulaQuestions.map(mixOptions);
S.formulaQuestion = S.formulaQuestions[0];
S.currentQuestion = S.questions[0];

function tryPinyin(sm, ym) {
  if (!sm) {
    S.pickedYunmu = ym;
    S.pinyinFeedback = "先选一个声母";
    S.pinyinFeedbackType = "feedback--hint";
    return;
  }
  if (!ym) {
    S.pickedShengmu = sm;
    S.pinyinFeedback = "再选一个韵母";
    S.pinyinFeedbackType = "feedback--hint";
    return;
  }
  const result = sm + ym;
  const [char, tone, sound] = KNOWN_PINYIN[result] || ["", "", null];
  S.sound = sound;
  const ok = !!char;
  S.pickedShengmu = sm;
  S.pickedYunmu = ym;
  S.pinyinResult = result;
  S.pinyinChar = char;
  S.pinyinFeedback = ok
    ? sm +
      " 和 " +
      ym +
      " 拼成 " +
      result +
      "，跟读 " +
      tone +
      "（" +
      (result === "de" ? "好的" : result === "me" ? "什么" : char) +
      "）。"
    : sm + " 和 " + ym + " 不能这样拼。试试 " + sm + " 和 a。";
  S.pinyinFeedbackType = ok ? "feedback--right" : "feedback--hint";
  S.stars = ok ? S.stars + 1 : S.stars;
}

function handle(act, v) {
  switch (act) {
    case "open-child":
      S.page = v;
      break;
    case "open-game": {
      const titles = {
        pinyin: "拼音拼一拼",
        literacy: "识字翻翻卡",
        count: "数苹果",
        english: "英语看图选词",
      };
      S.pickedShengmu = "";
      S.pickedYunmu = "";
      S.currentGame = v;
      S.cardIndex = 0;
      S.fruitIndex = 0;
      S.seenCards = [];
      S.seenWords = [];
      S.gameReady = false;
      if (v === "english") {
        S.fruit = pictureWords[0];
        S.englishAnswer = S.fruit.word;
        S.englishOptions = pictureWords.slice(0, 3).map((t) => t.word);
      }
      S.sound = null;
      S.gameTitle = titles[v];
      S.pinyinFeedback = "";
      S.pinyinResult = "";
      S.pinyinChar = "";
      S.countFeedback = "";
      S.countFeedbackType = "";
      S.englishFeedback = "";
      S.englishFeedbackType = "";
      S.cardFlipped = false;
      break;
    }
    case "close-game":
      S.currentGame = "";
      break;
    case "pick-sm":
      tryPinyin(v, S.pickedYunmu);
      break;
    case "pick-ym":
      tryPinyin(S.pickedShengmu, v);
      break;
    case "flip-card":
      S.cardFlipped = !S.cardFlipped;
      if (!S.seenCards.includes(S.cardIndex)) S.seenCards.push(S.cardIndex);
      break;
    case "next-card":
      S.cardIndex = (S.cardIndex + 1) % S.cards.length;
      S.cardFlipped = false;
      break;
    case "pick-count": {
      const num = Number(v);
      const ok = num === S.countAnswer;
      S.countFeedback =
        (ok ? "对啦！" : "再数一次。") +
        "从左到右点着数，1、2、3、4。最后数到 4，就有 4 个苹果。";
      S.countFeedbackType = ok ? "feedback--right" : "feedback--hint";
      S.stars = ok ? S.stars + 1 : S.stars;
      break;
    }
    case "next-word":
      S.fruitIndex = (S.fruitIndex + 1) % pictureWords.length;
      S.fruit = pictureWords[S.fruitIndex];
      S.englishAnswer = S.fruit.word;
      S.englishOptions = pictureWords
        .slice(S.fruitIndex < 3 ? 0 : 3, S.fruitIndex < 3 ? 3 : 6)
        .map((f) => f.word);
      S.englishFeedback = S.englishFeedbackType = "";
      break;
    case "pick-eng": {
      const ok = v === S.englishAnswer;
      if (ok && !S.seenWords.includes(v)) S.seenWords.push(v);
      S.englishFeedback =
        (ok
          ? "答对啦！"
          : v + " 是" + pictureWords.find((f) => f.word === v).cn + "。") +
        "图中是" +
        S.fruit.cn +
        "，跟读 " +
        S.fruit.word +
        "。试着说 I see " +
        S.fruit.phrase +
        ".";
      S.englishFeedbackType = ok ? "feedback--right" : "feedback--hint";
      S.stars = ok ? S.stars + 1 : S.stars;
      break;
    }
    case "switch-sub":
      S.doneCount = 0;
      S.earned = 0;
      S.activeSubject = v;
      S.questions = BANK[v].map(mixOptions);
      S.currentIndex = 0;
      S.currentQuestion = S.questions[0];
      S.selected = -1;
      S.answered = false;
      S.feedbackText = "";
      S.correctCount = 0;
      S.taskFinished = false;
      S.progressPercent = 0;
      break;
    case "answer": {
      if (S.answered) break;
      const i = Number(v);
      const correct = i === S.currentQuestion.answer;
      S.selected = i;
      S.answered = true;
      S.isCorrect = correct;
      S.feedbackText = correct
        ? "答对了 +10 分！"
        : "正确答案是 " + LETTERS[S.currentQuestion.answer];
      if (correct) {
        S.correctCount++;
        S.earned += 10;
      }
      S.doneCount++;
      S.progressPercent = Math.round((100 * S.doneCount) / S.questions.length);
      break;
    }
    case "next-q": {
      if (!S.answered || S.taskFinished) return;
      const next = S.currentIndex + 1;
      if (next >= S.questions.length) {
        S.taskFinished = true;
        break;
      }
      S.currentIndex = next;
      S.currentQuestion = S.questions[next];
      S.selected = -1;
      S.answered = false;
      S.feedbackText = "";
      S.progressPercent = Math.round((next / S.questions.length) * 100);
      break;
    }
    case "restart":
      S.doneCount = 0;
      S.currentIndex = 0;
      S.currentQuestion = S.questions[0];
      S.selected = -1;
      S.answered = false;
      S.feedbackText = "";
      S.correctCount = 0;
      S.earned = 0;
      S.progressPercent = 0;
      S.taskFinished = false;
      break;
    case "switch-mode":
      S.mode = v;
      break;
    case "pick-formula": {
      if (S.formulaAnswered) break;
      const i = Number(v);
      const correct = i === S.formulaQuestion.answer;
      S.formulaSelected = i;
      S.formulaAnswered = true;
      S.formulaCorrect = correct;
      S.formulaFeedback = correct
        ? "选对了，公式记牢了 ⭐"
        : "再想想～" + S.formulaQuestion.tip;
      break;
    }
    case "next-formula": {
      S.formulaComplete = false;
      if (!S.formulaAnswered) return;
      const next = S.formulaIndex + 1;
      if (next >= S.formulaQuestions.length) {
        S.formulaComplete = true;
        S.formulaIndex = 0;
        S.formulaQuestions = S.formulaQuestions.map(mixOptions);
        S.formulaQuestion = S.formulaQuestions[0];
      } else {
        S.formulaIndex = next;
        S.formulaQuestion = S.formulaQuestions[next];
      }
      S.formulaSelected = -1;
      S.formulaAnswered = false;
      S.formulaFeedback = "";
      break;
    }
    case "chip": {
      const i = Number(v);
      S.chips = S.chips.map((c, idx) =>
        idx === i ? { text: c.text, on: !c.on } : c,
      );
      S.readFeedback = "";
      S.readOk = false;
      break;
    }
    case "step2": {
      const ok = v === "先算还剩几个";
      S.readStep2Picked = v;
      S.readFeedback = ok
        ? "解析 · 先减去吃掉的，12 − 3 = 9（个），再加上买回来的。"
        : "解析 · 已经知道吃掉 3 个。先从原来的数量中减去 3，求还剩几个。";
      S.readOk = ok;
      break;
    }
    case "final": {
      const ok = v === "14";
      S.readFeedback = ok
        ? "解析 · 12 − 3 = 9，9 + 5 = 14。倒过来验算，14 − 5 + 3 = 12。"
        : "解析 · 吃掉后剩 9 个，买回 5 个，一共 9 + 5 = 14 个。再选一次吧。";
      S.readOk = ok;
      break;
    }
    case "next-step":
      if (S.readStep === 0 && !S.readOk) {
        S.readOk = S.chips.every((c, i) => c.on === i < 3);
        S.readFeedback = S.readOk
          ? "解析 · 12 是原有的数量，吃掉 3 个要减，买回 5 个要加。"
          : "解析 · 选出原有、吃掉、买回的数量。“喜欢苹果”不会改变个数。";
        break;
      }
      if (!S.readOk) {
        S.readFeedback = "先选出吃完后需要求的数量。";
        break;
      }
      S.readStep = Math.min(S.readStep + 1, 2);
      S.readFeedback = "";
      S.readOk = false;
      break;
    case "prev-step":
      S.readStep = Math.max(S.readStep - 1, 0);
      S.readFeedback = "";
      S.readOk = false;
      break;
  }

  if (S.currentGame) {
    const game = S.currentGame;
    const n =
      game === "english"
        ? S.seenWords.length
        : game === "literacy"
          ? S.seenCards.length
          : 0;
    S.gameReady =
      game === "english"
        ? n === pictureWords.length
        : game === "literacy"
          ? n === S.cards.length
          : game === "pinyin"
            ? !!S.pinyinChar
            : S.countFeedbackType === "feedback--right";
    S.gameHint =
      game === "english"
        ? "已认 " + n + "/" + pictureWords.length + " 词"
        : game === "literacy"
          ? "已翻 " + n + "/" + S.cards.length + " 张"
          : game === "pinyin"
            ? "先拼出一个音节"
            : "先答对这道题";
  }
}

module.exports = { S, SUBJECTS, LETTERS, handle };
