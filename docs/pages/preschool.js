function renderPreschoolGame() {
  const g = S.currentGame;
  let body = "";
  const listen = (id) =>
    id == null
      ? ""
      : `<button class="listen" data-do="listen" data-id="${id}">▶ 听一听，跟我读</button>`;
  if (g === "pinyin") {
    body = `
      <span class="q-hint">点一点，把声母和韵母拼起来</span>
      <div class="pinyin-row">${S.shengmu.map((p) => `<div class="pinyin-block" data-act="pick-sm" data-v="${p}">${p}</div>`).join("")}</div>
      <span class="plus-sign">＋</span>
      <div class="pinyin-row">${S.yunmu.map((p) => `<div class="pinyin-block pinyin-block--yunmu" data-act="pick-ym" data-v="${p}">${p}</div>`).join("")}</div>
      <div class="result-box"><span class="result-label">拼出来是：</span><span class="result-value">${S.pinyinResult || "？"}</span><span class="result-char">${S.pinyinChar || ""}</span></div>
      <span class="feedback ${S.pinyinFeedbackType}">${S.pinyinFeedback}</span>${listen(S.sound)}`;
  } else if (g === "literacy") {
    const c = S.cards[S.cardIndex];
    body = `
      <span class="q-hint">看图猜字 · 点卡片揭晓</span>
      <div class="flip-card" data-act="flip-card"><span class="flip-card-text">${S.cardFlipped ? c.char : c.pic}</span></div>
      <span class="flip-pinyin">${S.cardFlipped ? c.pinyin + " · " + c.word : "点我翻卡"}</span>${S.cardFlipped ? `<div class="kidline">${c.line}</div>${listen(c.sound)}` : ""}
      <div class="next-row"><span class="next-btn" data-act="next-card">下一张 →</span></div>`;
  } else if (g === "count") {
    body = `
      <span class="q-hint">数一数，有几个苹果？</span>
      <div class="apple-row">${S.apples.map(() => `<img class="apple" src="art/apple.svg" alt="苹果">`).join("")}</div>
      <div class="option-row">${S.countOptions.map((n) => `<div class="option-btn ${S.countFeedbackType === "feedback--right" && n === S.countAnswer ? "option-btn--right" : ""}" data-act="pick-count" data-v="${n}">${n}</div>`).join("")}</div>
      <span class="feedback ${S.countFeedbackType}">${S.countFeedback}</span>`;
  } else if (g === "english") {
    body = `
      <span class="q-hint">看图，选出正确的单词</span>
      <div class="picture">${S.fruit.pic}</div>${listen(S.fruit.sound)}
      <div class="option-row">${S.englishOptions.map((w) => `<div class="option-btn ${S.englishFeedbackType === "feedback--right" && w === S.englishAnswer ? "option-btn--right" : ""}" data-act="pick-eng" data-v="${w}" style="font-size:13px">${w}</div>`).join("")}</div>
      <span class="feedback ${S.englishFeedbackType}">${S.englishFeedback}</span>${S.englishFeedbackType === "feedback--right" ? '<button class="listen" data-act="next-word">下一个单词 →</button>' : ""}`;
  }
  return `<div class="game-layer"><div class="game-panel">
    <div class="game-panel-head">
          <img class="hall-paint" alt="小九在书院里读书" src="art/library.jpg"><span class="game-panel-title">${S.gameTitle}</span><button aria-label="关闭" class="close-btn" data-act="close-game">×</button></div>
    ${body}
    <button class="primary" data-do="game-done" ${S.gameReady?"":"disabled"}>${S.gameReady?"记录本次学习":S.gameHint}</button>
  </div></div>`;
}

function renderPreschool() {
  return `<div class="pre-page scroll-room">
    <div class="hall">
      <img class="hall-paint" alt="小九在书院里读书" src="art/library.jpg">
      <div class="hall-caption">
        <span class="hall-title">启蒙林</span>
        <span class="hall-sub">收集了 ${S.stars} 颗星星</span>
      </div>
    </div>
    <div class="game-grid">
      <div class="game-card game-card--orange" data-act="open-game" data-v="pinyin"><div class="game-icon">拼</div><span class="game-name">拼音拼一拼</span><span class="game-desc">b + a = ba（八）</span></div>
      <div class="game-card game-card--pink" data-act="open-game" data-v="literacy"><div class="game-icon">字</div><span class="game-name">识字翻翻卡</span><span class="game-desc">翻卡认字</span></div>
      <div class="game-card game-card--green" data-act="open-game" data-v="count"><div class="game-icon">数</div><span class="game-name">数苹果</span><span class="game-desc">看图数一数</span></div>
      <div class="game-card game-card--blue" data-act="open-game" data-v="english"><div class="game-icon">A</div><span class="game-name">英语看图选词</span><span class="game-desc">看图选单词</span></div>
    </div>

    ${S.currentGame ? renderPreschoolGame() : ""}
  </div>`;
}
