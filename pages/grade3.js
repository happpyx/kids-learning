function renderGrade3() {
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
        return `<div class="${cls}" data-act="answer" data-v="${i}"><span class="opt-label">${LETTERS[i]}</span><span class="opt-text">${o}</span></div>`;
      })
      .join("");
    taskHtml = `
      <div class="subject-tabs">${SUBJECTS.map((s) => `<div class="subject-tab ${S.activeSubject === s.key ? "subject-tab--active" : ""}" data-act="switch-sub" data-v="${s.key}">${s.name}</div>`).join("")}</div>
      <div class="progress-bar"><div class="progress-fill" style="width:${S.progressPercent}%"></div></div>
      <span class="progress-text">第 ${S.currentIndex + 1} / ${S.questions.length} 题</span>
      <div class="question-box"><span class="question-text">${q.stem}</span><div class="answer-options">${opts}</div></div>
      ${S.answered ? `<div class="feedback-line"><span class="${S.isCorrect ? "fb-right" : "fb-wrong"}">${S.feedbackText}</span></div>` : ""}
      ${S.answered ? `<div class="action-row"><span class="action-btn action-btn--primary" data-act="next-q">${S.currentIndex < S.questions.length - 1 ? "下一题" : "完成"}</span></div>` : ""}`;
  } else {
    taskHtml = `
      <div class="finish-card">
        <span class="finish-emoji">🎉</span>
        <span class="finish-title">本轮练习完成！</span>
        <span class="finish-desc">答对 ${S.correctCount} / ${S.questions.length} 题，获得 ${S.earned} 积分</span>
        <span class="action-btn action-btn--primary" data-act="restart">再来一轮</span>
      </div>`;
  }
  return `<div class="g3-page">
    <div class="g3-header">
      <div><span class="g3-title">今天也要加油鸭</span><span class="g3-sub">本次练习积分 ${S.points}</span></div>
      <div class="g3-avatar">三</div>
    </div>
    <div class="stats-row">
      <div class="stat-card"><span class="stat-num">${S.correctCount}</span><span class="stat-label">答对题数</span></div>
      <div class="stat-card"><span class="stat-num">${S.points}</span><span class="stat-label">练习积分</span></div>
      <div class="stat-card"><span class="stat-num">${S.doneCount}/5</span><span class="stat-label">本轮练习</span></div>
    </div>
    <div class="section-head"><span class="section-head-title">本轮练习</span><span class="section-head-note">一次连着做完 5 道</span></div>
    <div class="task-card">${taskHtml}</div>


  </div>`;
}
