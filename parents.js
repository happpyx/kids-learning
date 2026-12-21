function parentGate() {
  const setup = !Family.read().pin;
  popup(
    "家长中心",
    `<form><label>${setup ? "首次使用，请设置六位家长码" : "输入六位家长码"}<input name="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></label>
 ${setup ? '<label>再次输入<input name="repeat" type="password" inputmode="numeric" maxlength="6" autocomplete="off" required></label><small>开启后，学校作业、家务和自定义任务默认需家长审核。请记好家长码，仅用于本机防误操作，无法找回。</small>' : ""}
 <p role="alert"></p><button class="primary">进入家长中心</button></form>`,
  );
  const f = sheet.querySelector("form");
  f.onsubmit = async (e) => {
    e.preventDefault();
    try {
      Family.unlock(f.elements.pin.value, f.elements.repeat?.value);
      const rows = await storage({ manage: true });
      if (sheet.open && f.isConnected) parentPanel(profile, rows);
    } catch (err) {
      f.querySelector("p").textContent = err.message;
    }
  };
}
function parentPanel(child, rows) {
  const { tasks, reviews, reports, pending, plan, text, schedules } =
    Family.dashboard(Daily, Companion, child, rows);
  const esc = escapeHTML;
  const checks = (arr, n) =>
    arr
      .map(
        (t) =>
          `<label><input type="checkbox" name="${n}" value="${t.id}" ${t.on ? "checked" : ""}>${t.name}</label>`,
      )
      .join("");
  popup(
    "家长中心",
    `<section class="family">
 <small>本机家庭概览 · 选择孩子调整任务</small>
 ${reports.map((r) => `<button class="report" data-profile="${r.id}" aria-pressed="${child === r.id}"><b>${esc(r.name)} · ${Daily.profiles[r.id]}</b><strong>${r.today}</strong><small>${r.week}</small><small>${esc(r.studied)}</small><small>${esc(r.weak)}</small></button>`).join("")}
 <h3>待审核 · ${pending.length}</h3>
 ${
   pending
     .map(
       (
         r,
         i,
       ) => `<form class="audit" data-index="${i}"><small>${esc(r.child)} · ${r.day} · ${r.category}</small><b>${esc(r.title)} ${r.minutes ? r.minutes + " 分钟" : ""}</b>
 <div class="written">${esc(r.body || "")} ${esc(r.source || "")}</div>
 ${r.photo ? `<img class="full" alt="打卡照片" src="${r.photo}">` : ""}
 <input name="note" maxlength="120" placeholder="鼓励或修改建议（退回必填）"><div class="options"><button type="submit" value="back">退回修改</button><button type="submit" value="yes">通过打卡</button></div></form>`,
     )
     .join("") || "<small>暂无需要审核的记录</small>"
 }
 <form class="plan"><h3>${Daily.profiles[child]} · 今日起生效</h3>
 <label>昵称<input name="nickname" maxlength="6" placeholder="${Daily.profiles[child]}" value="${esc(plan.name)}"></label>
 <label>每日学习目标（次）<input name="goal" type="number" min="1" max="10" required value="${plan.goal}"></label>
 <b>每日打卡项目</b><div class="checks">${checks(tasks, "visible")}</div>
 <label>自定义任务<textarea name="extra" maxlength="185" placeholder="每行一个，最多 6 个。删除对应行即可取消任务。">${esc(text)}</textarea></label>
 <label>自定义任务重复方式<select name="schedule">${schedules.map((s, i) => `<option value="${i}" ${i === plan.schedule ? "selected" : ""}>${s}</option>`).join("")}</select></label>
 <b>E英语宝 · 当前课程</b>
 <small>按孩子设置。仅填写官方课程分享链接，不要填账号或登录链接。留空时手动进入 App 选课。</small>
 <label>学习内容<input name="unit" maxlength="35" placeholder="例如 三上 Unit 1" value="${esc(plan.eba?.unit || "")}"></label>
 ${Eba.modes.map((m) => `<label>${m.name}<input name="${m.id}" maxlength="1600" placeholder="https://" value="${esc(plan.eba?.[m.id] || "")}"></label>`).join("")}
 <b>需要家长审核</b><div class="checks">${checks(reviews, "review")}</div>
 <small>仅影响接下来的提交，已保存的记录保留。日记和摘抄默认由孩子直接完成。</small>
 <button class="primary">保存计划</button></form></section>`,
  );
  sheet.scrollTop = 0;
  sheet.querySelectorAll(".report").forEach(
    (b) =>
      (b.onclick = () => {
        parentPanel(b.dataset.profile, rows);
        sheet.querySelector(".plan").scrollIntoView();
      }),
  );
  sheet.querySelector(".plan").onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    try {
      Family.configure(child, Daily.date(), {
        eba: Object.fromEntries(
          ["unit", "words", "ear", "lesson"].map((k) => [k, data.get(k)]),
        ),
        name: data.get("nickname"),
        goal: data.get("goal"),
        text: data.get("extra"),
        schedule: data.get("schedule"),
        hidden: tasks
          .filter((t) => !data.getAll("visible").includes(t.id))
          .map((t) => t.id),
        review: data.getAll("review"),
      });
      home();
      parentPanel(child, rows);
      sheet.querySelector(".dialog-title b").textContent =
        "计划已保存 · " + Daily.profiles[child];
    } catch (err) {
      alert(err.message);
    }
  };
  sheet.querySelectorAll(".audit").forEach(
    (f) =>
      (f.onsubmit = async (e) => {
        e.preventDefault();
        if (busy) return;
        busy = true;
        try {
          const r = pending[f.dataset.index];
          const entry = Family.decide(
            r,
            e.submitter.value === "yes",
            f.elements.note.value,
          );
          await storage({ replace: entry, expected: "pending" });
          Object.assign(
            rows.find((x) => x.id === entry.id),
            entry,
          );
          home();
          if (sheet.open && f.isConnected) parentPanel(child, rows);
        } catch (err) {
          alert(err.message);
        } finally {
          busy = false;
        }
      }),
  );
}
