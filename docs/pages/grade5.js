function renderGrade5Workspace() {
  if (S.mode === "formula") {
    const q = S.formulaQuestion;
    const opts = q.options
      .map((o, i) => {
        let cls = "formula-opt";
        if (S.formulaSelected === i) cls += " formula-opt--selected";
        if (S.formulaAnswered && i === q.answer) cls += " formula-opt--right";
        return `<div class="${cls}" data-act="pick-formula" data-v="${i}"><span class="formula-opt-text">${o}</span></div>`;
      })
      .join("");
    return `
      <div class="ws-head"><span class="ws-title">公式速选</span><span class="ws-progress">${S.formulaIndex + 1} / ${S.formulaQuestions.length}</span></div>
      <span class="ws-hint">只看题干，选出该用哪个公式（不用算）</span>
      <div class="stem-box"><span class="stem-text">${q.stem}</span></div>
      <div class="formula-options">${opts}</div>
      ${S.formulaAnswered ? `<div class="feedback-line"><span class="${S.formulaCorrect ? "fb-right" : "fb-wrong"}">${S.formulaFeedback}</span></div>` : ""}
      ${S.formulaAnswered ? `<div class="action-row-g5"><span class="action-btn-g5 action-btn-primary" data-act="next-formula">${S.formulaIndex < S.formulaQuestions.length - 1 ? "下一题" : "完成"}</span></div>` : ""}`;
  }
  if (S.mode === "read") {
    let panel = "";
    if (S.readStep === 0) {
      panel = `<div class="step-panel">
        <span class="step-label">第一步：圈出已知条件（可多选）</span>
        <div class="chip-row">${S.chips.map((c, i) => `<div class="chip ${c.on ? "chip--on" : ""}" data-act="chip" data-v="${i}">${c.text}</div>`).join("")}</div>
        <span class="step-tip">提示：题目里直接告诉你的数字，都是已知条件</span>
      </div>`;
    } else if (S.readStep === 1) {
      panel = `<div class="step-panel">
        <span class="step-label">第二步：这道题先求什么？</span>
        <div class="formula-options">${S.step2Options.map((o) => `<div class="formula-opt" data-act="step2" data-v="${o}"><span class="formula-opt-text">${o}</span></div>`).join("")}</div>
      </div>`;
    } else {
      panel = `<div class="step-panel">
        <span class="step-label">第三步：列式并算出答案</span>
        <div class="formula-opt formula-opt--static"><span class="formula-opt-text">12 − 3 + 5 = ?</span></div>
        <div class="chip-row" style="margin-top:12px">${S.finalOptions.map((o) => `<div class="chip" data-act="final" data-v="${o}">${o}</div>`).join("")}</div>
      </div>`;
    }
    return `
      <div class="ws-head"><span class="ws-title">审题拆题</span><span class="ws-progress">步骤 ${S.readStep + 1} / 3</span></div>
      <span class="ws-hint">把“读题”这个动作拆开，一步一步来</span>
      <div class="stem-box"><span class="stem-text">小明有 12 个苹果，吃了 3 个，妈妈又买回来 5 个。现在小明有几个苹果？</span></div>
      ${panel}
      ${S.readFeedback ? `<div class="feedback-line"><span class="${S.readOk ? "fb-right" : "fb-wrong"}">${S.readFeedback}</span></div>` : ""}
      <div class="action-row-g5">
        ${S.readStep > 0 ? `<span class="action-btn-g5 action-btn-ghost" data-act="prev-step">上一步</span>` : ""}
        ${S.readStep < 2 ? `<span class="action-btn-g5 action-btn-primary" data-act="next-step">下一步</span>` : ""}
      </div>`;
  }
  return `
    <div class="ws-head"><span class="ws-title">今日轮换</span></div>
    <span class="ws-hint">每天固定语文 10 分钟 + 主科轮换</span>
    <div class="rotate-list">${S.rotation.map((r) => `<div class="rotate-row"><span class="rotate-day">${r.day}</span><span class="rotate-fixed">语文 10′</span><span class="rotate-main">${r.main}</span></div>`).join("")}</div>
    <div class="check-note"><span class="check-note-title">强制检查关</span><span class="check-note-text">做完必须验算（代入 / 估算数量级），过了才算完成。把“快而错”改造成“稳而对”。</span></div>`;
}

function renderGrade5() {
  return `<div class="g5-page">${banner}
    <div class="g5-header">
      <div><span class="g5-title">安静模式</span><span class="g5-sub">全屏单任务 · 一次一道 · 无弹窗无音效</span></div>
      <div class="g5-avatar">五</div>
    </div>
    <div class="mode-tabs">${S.modes.map((m) => `<div class="mode-tab ${S.mode === m.key ? "mode-tab--active" : ""}" data-act="switch-mode" data-v="${m.key}">${m.name}</div>`).join("")}</div>
    <div class="workspace">${renderGrade5Workspace()}</div>
    <div class="tip-card"><span class="tip-title">关键：互动是手和脑的互动</span><span class="tip-text">不是花哨动画和音效——后者恰恰破坏她要的安静。答对轻微反馈，答错给提示不报错音，错题自动进本子周末回顾。</span></div>
  </div>`;
}
