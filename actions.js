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
