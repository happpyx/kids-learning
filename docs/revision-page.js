function upperPage() {
  let run = Revision.session(Companion, Daily, profile);
  openPage("上册 · 15 天复习", '<div class="uf"></div>');
  const el = sheet.querySelector(".uf");
  let audio,
    posting = false;
  const rollover = setInterval(() => {
    const v = run.state();
    if (v.today !== Daily.date() && !v.round) {
      run = Revision.session(Companion, Daily, profile);
      draw();
    }
  }, 30000);
  sheet.cleanup = () => {
    clearInterval(rollover);
    audio?.pause();
  };
  const b = (act, label, id = "", cls = "") =>
    `<button class="uf-btn ${cls}" ${act === "start" && run.state().upcoming ? "disabled" : ""} data-uf="${act}" data-val="${id}">${label}</button>`;
  function draw() {
    const {
      n,
      s,
      round: r,
      q,
      answered,
      days,
      tasks,
      phase,
      childName,
      selectedDate,
      upcoming,
      ended,
      range,
      preview,
      settings,

      day: todayIndex,
      stats,
    } = run.state();
    let html = "";
    if (!r) {
      html = `<section class="uf-top"><div class="uf-meta">${safe(childName)} · 上册　${settings.light ? "轻量练习" : "基础巩固"}</div>
 <div class="uf-title">${upcoming ? "预览 · " : ""}第 ${n} 天 · ${phase}</div>
 <div class="uf-meta">${range}<br>${upcoming ? preview : ended ? "计划已结束 · 可补练" : "今天第 " + todayIndex + " 天"}</div>
 <div class="uf-grid">${days.map((x) => b("day", x.count === 3 ? "✓ " + x.n : x.n, x.n, (x.n === n ? "chosen " : "") + (x.count ? "marked" : ""))).join("")}</div></section>
 <div class="uf-caption">${selectedDate || "三科安排"} · ${n === 13 ? "交卷后统一解析" : "答错后隔 1、3、7 天复习"}</div>
 ${tasks.map((t, i) => b("start", `<img src="art/${["learn-writing", "learn-oral", "dictation"][i]}.svg" alt=""><b>${t.subject}</b><span>${upcoming ? "尚未开始" : t.saved ? "接着做" : t.score ? t.score.ok + "/" + t.score.total + " 正确 · 再练" : "开始练习"}${upcoming ? "" : "　›"}</span>`, t.subject, "uf-task")).join("")}
 <section class="uf-card"><b>复习足迹 · 各天最佳成绩</b>${stats.map((t) => `<div class="uf-meta">${safe(t.line)}</div>`).join("")}</section>`;
    } else {
      html =
        b("back", "‹ 复习计划", "", "uf-back") +
        `<div class="uf-meta">${s} · 第 ${n} 天 · ${safe(r.title)}</div>`;
      if (q) {
        if (r.hint && r.pos === 0)
          html += `<div class="uf-note">温习一下　${safe(r.hint)}</div>`;
        html += `<section class="uf-card"><div class="uf-meta">${r.pos + 1} / ${r.questions.length}　${safe(q.topic)}</div>
 <div class="uf-title">${safe(q.stem)}</div>
 ${q.sound ? b("sound", "▶ 听一听") : ""}
 ${q.numeric ? (answered ? "我的答案　" + safe(r.pick) : '<input type="text" inputmode="decimal" aria-label="填写答案" placeholder="填写数字" maxlength="14">' + b("number", "确认答案", "", "chosen")) : q.options.map((o, i) => b("pick", safe(o), i, answered && r.pick === o ? "chosen" : "")).join("")}
 ${answered ? (n === 13 ? "已作答" : `<div class="uf-note"><b>${r.correct ? "答对啦" : "再看一遍 · " + safe(q.options[q.answer])}</b><div>${safe(q.why)}</div></div>`) + b("next", r.pos + 1 === r.questions.length ? "查看结果" : "下一题", "", "chosen") : ""}</section>`;
      } else
        html += `<div class="uf-card"><div class="uf-title">答对 ${r.ok} / ${r.questions.length} 题</div>${b("finish", "保存成绩 · 返回计划", "", "chosen")}${r.answers.map((a) => `<div class="uf-note">${a.ok ? "✓" : "订正"}　${safe(a.stem)}<div>答案　${safe(a.right)}</div>${safe(a.why)}</div>`).join("")}</div>`;
    }
    el.innerHTML = html + '<div role="alert"></div>';
  }
  el.onclick = async (e) => {
    const button = e.target.closest("[data-uf]");
    if (!button || posting) return;
    const { uf, val } = button.dataset;
    const v = run.state();
    audio?.pause();
    try {
      if (uf === "day" || uf === "back") run.choose(val || v.n);
      if (uf === "start") run.start(val);
      if (uf === "pick") run.answer(+val);
      if (uf === "number") run.answer(el.querySelector("input").value);
      if (uf === "next") run.next();
      if (uf === "sound") {
        if (!/^[a-z0-9-]+$/i.test(v.q.sound)) throw Error("音频不可用");
        audio = new Audio("speech/" + v.q.sound + ".mp3");
        await audio.play();
        return;
      }
      if (uf === "finish") {
        posting = true;
        await storage(run.result().record);
        run.finish();
        await home();
      }
      draw();
      if (!["pick", "number"].includes(uf)) window.scrollTo(0, 0);
      else
        el.querySelector("[data-uf=next]")?.scrollIntoView({
          block: "nearest",
        });
    } catch (err) {
      el.querySelector("[role=alert]").textContent = err.message;
    } finally {
      posting = false;
    }
  };
  draw();
}
