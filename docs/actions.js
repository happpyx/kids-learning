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
