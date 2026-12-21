const BANK = {
  math: [
    {
      stem: "一个正方形的边长是 6 厘米，它的周长是多少？",
      options: ["24 厘米", "36 厘米", "12 厘米"],
      answer: 0,
    },
    {
      stem: "小明有 15 元，买了 3 支笔，每支 4 元，还剩多少元？",
      options: ["3 元", "2 元", "4 元"],
      answer: 0,
    },
    {
      stem: "把 3/4 化成小数是多少？",
      options: ["0.75", "0.34", "0.7"],
      answer: 0,
    },
    {
      stem: "一个三角形的底是 8，高是 5，面积是多少？",
      options: ["20", "40", "13"],
      answer: 0,
    },
    { stem: "360 ÷ 9 = ?", options: ["40", "36", "45"], answer: 0 },
  ],
  chinese: [
    {
      stem: "下列词语中，加点字读音正确的是？",
      options: ["刚正不阿（ā）", "刚正不阿（ē）", "两者都对"],
      answer: 1,
    },
    {
      stem: "“胸有成竹”这个成语比喻什么？",
      options: ["做事前有通盘考虑", "家里种了竹子", "身体很健康"],
      answer: 0,
    },
    {
      stem: "“他跑得像风一样快”用了什么修辞？",
      options: ["比喻", "拟人", "排比"],
      answer: 0,
    },
    { stem: "下面哪个字是左右结构？", options: ["思", "河", "花"], answer: 1 },
    {
      stem: "“改善”的反义词是？",
      options: ["退步", "进步", "前进"],
      answer: 0,
    },
  ],
  english: [
    {
      stem: "I ____ to school every day.",
      options: ["go", "goes", "going"],
      answer: 0,
    },
    {
      stem: "“library” 的意思是？",
      options: ["图书馆", "教室", "操场"],
      answer: 0,
    },
    {
      stem: "选择正确形式：There ____ some milk.",
      options: ["is", "are", "am"],
      answer: 0,
    },
    {
      stem: "What ____ you do last Sunday?",
      options: ["do", "did", "does"],
      answer: 1,
    },
    {
      stem: "“星期三” 的英文是？",
      options: ["Wednesday", "Weekend", "Weather"],
      answer: 0,
    },
  ],
};
const SUBJECTS = [
  { key: "math", name: "数学" },
  { key: "chinese", name: "语文" },
  { key: "english", name: "英语" },
];
const LETTERS = ["A", "B", "C"];
const KNOWN_PINYIN = {
  ba: "八",
  ma: "妈",
  ha: "哈",
  da: "大",
  bo: "波",
  mo: "摸",
  ho: "喝",
  do: "都",
  bi: "笔",
  mi: "米",
  hi: "",
  di: "低",
};

const S = {
  page: "index",
  // 小班
  stars: 12,
  currentGame: "",
  gameTitle: "",
  shengmu: ["b", "m", "h", "d"],
  yunmu: ["a", "o", "i"],
  pickedShengmu: "",
  pickedYunmu: "",
  pinyinResult: "",
  pinyinChar: "",
  pinyinFeedback: "",
  pinyinFeedbackType: "",
  cards: [
    { char: "大", pinyin: "dà" },
    { char: "小", pinyin: "xiǎo" },
    { char: "山", pinyin: "shān" },
    { char: "水", pinyin: "shuǐ" },
  ],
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
  streak: 5,
  points: 128,
  doneCount: 0,
  activeSubject: "math",
  questions: BANK.math,
  currentIndex: 0,
  selected: -1,
  answered: false,
  isCorrect: false,
  feedbackText: "",
  correctCount: 0,
  earned: 0,
  progressPercent: 0,
  taskFinished: false,
  week: [
    { day: "一", done: true },
    { day: "二", done: true },
    { day: "三", done: true },
    { day: "四", done: true },
    { day: "五", done: true },
    { day: "六", done: false },
    { day: "日", done: false },
  ],
  // 五年级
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
      hint: "别忘了除以 2",
    },
    {
      stem: "一个梯形，上底 3、下底 5、高 4，求面积。",
      options: ["底 × 高", "底 × 高 ÷ 2", "（上底+下底）× 高 ÷ 2"],
      answer: 2,
      hint: "梯形要上下底相加再乘高除以 2",
    },
    {
      stem: "一个长方体，长 5、宽 3、高 2，求它占多大空间。",
      options: ["表面积公式", "体积公式", "周长公式"],
      answer: 1,
      hint: "“占多大空间”是体积",
    },
    {
      stem: "一个长方体，求它 6 个面的面积总和。",
      options: ["表面积公式", "体积公式", "周长公式"],
      answer: 0,
      hint: "“面的面积总和”是表面积",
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
  const char = KNOWN_PINYIN[result] || "";
  const ok = !!char;
  S.pickedShengmu = sm;
  S.pickedYunmu = ym;
  S.pinyinResult = result;
  S.pinyinChar = char;
  S.pinyinFeedback = ok ? "太棒了！拼对了 ⭐" : "再换一个试试～";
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
        english: "英语听一听",
      };
      S.pickedShengmu = "";
      S.pickedYunmu = "";
      S.currentGame = v;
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
      break;
    case "next-card":
      S.cardIndex = (S.cardIndex + 1) % S.cards.length;
      S.cardFlipped = false;
      break;
    case "pick-count": {
      const num = Number(v);
      const ok = num === S.countAnswer;
      S.countFeedback = ok ? "对啦！一共 4 个 🍎" : "再数一数哦～";
      S.countFeedbackType = ok ? "feedback--right" : "feedback--hint";
      S.stars = ok ? S.stars + 1 : S.stars;
      break;
    }
    case "pick-eng": {
      const ok = v === S.englishAnswer;
      S.englishFeedback = ok ? "Good! 苹果 apple ⭐" : "再听听看～";
      S.englishFeedbackType = ok ? "feedback--right" : "feedback--hint";
      S.stars = ok ? S.stars + 1 : S.stars;
      break;
    }
    case "switch-sub":
      S.doneCount = 0;
      S.earned = 0;
      S.activeSubject = v;
      S.questions = BANK[v];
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
        : "再想想～正确答案是 " + LETTERS[S.currentQuestion.answer];
      if (correct) {
        S.correctCount++;
        S.earned += 10;
        S.points += 10;
      }
      S.doneCount++;
      S.progressPercent = Math.round((100 * S.doneCount) / S.questions.length);
      break;
    }
    case "next-q": {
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
        : "再想想～" + S.formulaQuestion.hint;
      break;
    }
    case "next-formula": {
      const next = S.formulaIndex + 1;
      if (next >= S.formulaQuestions.length) {
        S.formulaIndex = 0;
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
        ? "对，先算吃完后剩几个 ⭐"
        : "想想：吃了 3 个之后，先知道什么？";
      S.readOk = ok;
      break;
    }
    case "final": {
      const ok = v === "14";
      S.readFeedback = ok
        ? "正确！12−3+5=14，验算过了 ⭐"
        : "算错了，代入题目再验算一遍～";
      S.readOk = ok;
      break;
    }
    case "next-step":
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
}

module.exports = { S, SUBJECTS, LETTERS, handle };
