function renderGrade3() {
  const subjects = SUBJECTS.map((s) => ({
    ...s,
    key: s.key + (Daily.level(profile) === "grade5" ? "5" : ""),
  }));
  const q = S.currentQuestion;
  let taskHtml;
  if (!S.taskFinished) {
    const opts = q.options
      .map((o, i) => {
        let cls = "answer-opt";
        if (S.selected === i) cls += " answer-opt--selected";
        if (S.answered && i === q.answer) cls += " answer-opt--right";
        if (S.answered && S.selected === i && i !== q.answer)
          cls += " answer-opt--wrong";
        return `<button type="button" ${S.answered?"disabled":""} class="${cls}" data-act="answer" data-v="${i}"><span class="opt-label">${LETTERS[i]}</span><span class="opt-text">${o}</span></button>`;
      })
      .join("");
    taskHtml = `
      <div class="subject-tabs">${subjects.map((s) => `<div class="subject-tab ${S.activeSubject === s.key ? "subject-tab--active" : ""}" data-act="switch-sub" data-v="${s.key}">${s.name}</div>`).join("")}</div>
      <div class="progress-bar"><div class="progress-fill" style="width:${S.progressPercent}%"></div></div>
      <span class="progress-text">第 ${S.currentIndex + 1} / ${S.questions.length} 题</span>
      <div class="guide"><strong>跟${Companion.look(profile).name}学 · ${q.topic}</strong>${q.guide}</div><div class="question-box"><span class="question-text">${q.stem}</span><div class="answer-options">${opts}</div></div>
      ${S.answered ? `<div class="feedback-line"><span class="${S.isCorrect ? "fb-right" : "fb-wrong"}">${S.isCorrect?"答对了 · +10 练习分":"再看一遍解析，去错题本订正"}</span></div><div class="explain" role="status"><strong>解析 · ${q.options[q.answer]}</strong>${q.why}</div>` : ""}
      ${S.answered ? `<div class="action-row"><button class="action-btn action-btn--primary" data-act="next-q">${S.currentIndex < S.questions.length - 1 ? "下一题" : "完成"}</button></div>` : ""}`;
  } else {
    taskHtml = `
      <div class="finish-card">
        <span class="finish-emoji">🎉</span>
        <span class="finish-title">本轮练习完成！</span>
        <span class="finish-desc">答对 ${S.correctCount} / ${S.questions.length} 题，获得 ${S.earned} 练习分</span>
        <span class="action-btn action-btn--primary" data-act="restart">再来一轮</span>
      </div>`;
  }
  return `<div class="g3-page scroll-room">
    <div class="hall">
      <img class="hall-paint" alt="小九在书院里读书" src="art/library.jpg">
      <div class="hall-caption">
        <span class="hall-title">问道阁</span>
        <span class="hall-sub">答对 ${S.correctCount} 题　·　${S.earned} 练习分</span>
      </div>
    </div>
    <div class="task-card">${taskHtml}</div>


  </div>`;
}
