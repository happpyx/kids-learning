function openEnglish(mode) {
  const p = profile,
    today = Daily.date();
  const plan = Family.plan(p, today);
  const c = Eba.course(p, plan, mode);
  const pending = Eba.pending(p, today);
  const ready = pending?.mode === c.id;
  const text = escapeHTML;
  popup(
    "E英语宝 · " + c.name,
    `<div class="eb">
 <small>${c.grade} · 完成后回到本页记录</small>
 <div class="filters">${Eba.modes.map((m) => `<button data-mode="${m.id}" aria-pressed="${m.id === c.id}">${m.name}</button>`).join("")}</div>
 <section><b>${text(c.unit || "选择当前学习内容")}</b><p>${c.path}</p>
 ${c.url ? `<a class="primary" target="_blank" rel="noopener noreferrer" href="${text(c.url)}">打开家长设置的课程 ↗</a>` : `<small>尚未配置课程链接。请自行打开 E英语宝 App，按上方提示选课。<a href="${c.home}" target="_blank" rel="noopener noreferrer">官网与下载 ↗</a></small><button class="primary begin">开始学习，稍后回来记录</button>`}
 </section>
 <form ${ready ? "" : "hidden"}><label>已完成的单元或内容<input name="topic" maxlength="35" required placeholder="例如 Unit 1 · 跟读 6 个词" value="${text(ready ? pending.unit : c.unit)}"></label><small>手动确认，不会自动读取成绩。</small>
 <button class="primary">我已完成，保存${mode === "words" && !plan.hidden.includes("dictation") ? "打卡" : "学习记录"}</button></form>
 <button class="cancel-eba" ${ready ? "" : "hidden"}>取消本次学习</button>
 <p role="alert"></p></div>`,
  );
  const f = sheet.querySelector("form"),
    error = sheet.querySelector("[role=alert]");
  const cancel = sheet.querySelector(".cancel-eba");
  cancel.onclick = () => {
    Eba.pending(p, today, null);
    sheet.close();
    home();
  };
  sheet
    .querySelectorAll("[data-mode]")
    .forEach((b) => (b.onclick = () => openEnglish(b.dataset.mode)));
  sheet.querySelector(".eb .primary").onclick = (e) => {
    try {
      if (
        pending &&
        !ready &&
        !confirm("已有未记录的" + pending.name + "，要改为当前任务吗？")
      ) {
        e.preventDefault();
        return;
      }
      Eba.begin(p, today, c);
      f.hidden = false;
      cancel.hidden = false;
      f.scrollIntoView({ block: "nearest" });
    } catch (err) {
      e.preventDefault();
      error.textContent = err.message;
    }
  };
  f.onsubmit = async (e) => {
    e.preventDefault();
    if (busy) return;
    busy = true;
    try {
      const r = Eba.complete(Daily, p, today, c.id, f.elements.topic.value);
      await storage(r);
      Eba.pending(p, today, null);
      sheet.close();
      day = today;
      tab = r.type === "study" ? "study" : "daily";
      await home();
      window.scrollTo(0, 0);
    } catch (err) {
      error.textContent = err.message;
    } finally {
      busy = false;
    }
  };
}
