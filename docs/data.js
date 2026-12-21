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
  stars: 0,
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

  points: 0,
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
