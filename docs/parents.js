function parentGate() {
  const setup = !Family.read().pin;
  openPage(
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
  const {
    homeworkOptions,
    tasks,
    reviews,
    reports,
    pending,
    plan,
    text,
    schedules,
  } = Family.dashboard(Daily, Companion, child, rows);
  const upper =
    Daily.level(child) !== "preschool" &&
    Fortnight.plan(Companion, Daily, child);
  const esc = escapeHTML;
  const checks = (arr, n) =>
    arr
      .map(
        (t) =>
          `<label><input type="checkbox" name="${n}" value="${t.id}" ${t.on ? "checked" : ""}>${t.name}</label>`,
      )
      .join("");
  openPage(
    "家长中心",
    `<section class="family">
 ${Daily.level(child) !== "preschool" ? `<button type="button" class="daily-guide goto-books"><b>教材管理 · ${esc(Daily.label(child))}</b><span>选版与进度 ›</span></button>` : ""}
 <button type="button" class="daily-guide backup">家庭备份与换机<span>加密文件 ›</span></button>
 <small>本机家庭概览 · 选择孩子管理灵宠和任务</small>
 ${reports.map((r) => `<button class="report" data-profile="${r.id}" aria-pressed="${child === r.id}"><b>${esc(r.name)} · ${r.grade}</b><strong>${r.today}</strong><small>${r.week}</small><small>${esc(r.studied)}</small><small>${esc(r.weak)}</small><small>${esc(r.accuracy)}</small></button>`).join("")}
 ${
   upper
     ? `<div class="report"><b>上册复习 · ${esc(Daily.label(child))}</b><small id="upper-status">${upper.label}　${upper.todo}</small>
 <label for="upper-date">复习开始日期</label>
 <div class="upper-dates"><input type="date" id="upper-date" min="${upper.today}" value="${upper.start}"><button type="button" id="upper-clear">暂不安排</button></div>
 <small id="upper-range" role="status">${upper.range} · 选定即保存，改期保留成绩</small>${upper.stats.map((x) => "<small>" + esc(x.line) + "</small>").join("")}<label><input type="checkbox" id="upper-light" ${upper.settings.light ? "checked" : ""}>轻量 · 平日每科 4～5 题</label><label><input type="checkbox" id="upper-boost" ${upper.settings.boost ? "checked" : ""}>加强 · 每科加 4 题，末日除外</label><small>均关闭为标准。只影响新开的练习。</small></div>`
     : ""
 }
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
 <section class="pet-manager"></section>
 <form class="plan"><h3>${Family.grades[Family.grade(child, Daily.date())]} · 今日起生效</h3>
 <label>昵称<input name="nickname" maxlength="6" placeholder="${Family.grades[Family.grade(child, Daily.date())]}" value="${esc(plan.name)}"></label>
 <label>在读年级<select name="grade">${Family.grades.map((name, i) => `<option value="${i}" ${Family.grade(child, Daily.date()) === i ? "selected" : ""}>${name}</option>`).join("")}</select></label>
 <label class="level-picker">选用练习内容<select name="level"><option value="grade3">三年级</option><option value="grade5" ${Daily.level(child) === "grade5" ? "selected" : ""}>五年级</option></select><small>当前只提供幼儿园、三年级和五年级课程，可选择适合的材料复习。</small></label>
 <small>改年级会保留原档案和积分。幼儿园升入小学后，请再选择今日作业。</small>
 <section class="syllabus"></section>
 <label>每日学习目标（次）<input name="goal" type="number" min="1" max="10" required value="${plan.goal}"></label>
 <b>每日打卡项目</b><div class="checks">${checks(tasks, "visible")}</div>
 <label>自定义任务<textarea name="extra" maxlength="185" placeholder="每行一个，最多 6 个。删除对应行即可取消任务。">${esc(text)}</textarea></label>
 <label>自定义任务重复方式<select name="schedule">${schedules.map((s, i) => `<option value="${i}" ${i === plan.schedule ? "selected" : ""}>${s}</option>`).join("")}</select></label>
 ${homeworkOptions.length ? `<b>今天要交的作业（按科目）</b><div class="checks">${checks(homeworkOptions, "homework")}</div><small>仅今天有效。每科至少一页，全部通过后计分。未勾选时按实际提交的全部页面判断。</small>` : ""}
 <b>需要家长审核</b><div class="checks">${checks(reviews, "review")}</div>
 <small>仅影响接下来的提交，已保存的记录保留。日记和摘抄默认由孩子直接完成。</small>
 <button class="primary">保存计划</button></form></section>`,
  );
  if (upper) {
    const date = sheet.querySelector("#upper-date"),
      light = sheet.querySelector("#upper-light"),
      range = sheet.querySelector("#upper-range");
    const boost = sheet.querySelector("#upper-boost");
    let current = upper;
    function apply(patch) {
      try {
        current = Fortnight.update(Companion, Daily, child, patch);
        sheet.querySelector("#upper-status").textContent =
          current.label + "　" + current.todo;
        range.textContent = "已保存 · " + current.range;
        home();
      } catch (e) {
        range.textContent = e.message;
      }
      date.value = current.start;
      light.checked = !!current.settings.light;
      boost.checked = !!current.settings.boost;
    }
    date.onchange = () => apply({ scheduled: date.value });
    sheet.querySelector("#upper-clear").onclick = () =>
      apply({ scheduled: "" });
    boost.onchange = () => apply({ boost: boost.checked });
    light.onchange = () => apply({ light: light.checked });
  }
  sheet.scrollTop = 0;
  sheet
    .querySelector(".goto-books")
    ?.addEventListener("click", () =>
      sheet.querySelector(".book-head")?.scrollIntoView(),
    );
  sheet.querySelector(".backup").onclick = backupPage;
  sheet.querySelectorAll(".report[data-profile]").forEach(
    (b) =>
      (b.onclick = () => {
        parentPanel(b.dataset.profile, rows);
        sheet.querySelector(".pet-manager").scrollIntoView();
      }),
  );
  const manager = sheet.querySelector(".pet-manager");
  function renderPet(message = "") {
    const current = Companion.bound(child);
    const name = Daily.label(child);
    manager.innerHTML =
      `<h3>${esc(name)}的灵宠</h3>` +
      (current
        ? `
    <div class="pet-current"><img src="art/growth/${current.id}-1.webp" alt=""><b>${current.name}<small>${current.kind}</small></b>
    <button type="button" aria-expanded="false">更换灵宠</button></div>
    <small role="status">${esc(message)}</small>
    <div hidden class="pet-options"><small>选择陪伴的灵宠，原伙伴仍在。等级、成长值和积分全部保留。</small>
    <div class="pet-grid">${Companion.pets
      .filter((b) => b.id !== current.id)
      .map(
        (b) =>
          `<button type="button" data-pet="${b.id}"><img src="art/growth/${b.id}-1.webp" alt="">${b.name}<small>${b.kind}</small></button>`,
      )
      .join("")}</div></div>`
        : "<small>还没有领养灵宠。请先在「灵宠与积分」选择一只。</small>");
    if (!current) return;
    const trigger = manager.querySelector(".pet-current button"),
      options = manager.querySelector(".pet-options");
    trigger.onclick = () => {
      options.hidden = !options.hidden;
      trigger.setAttribute("aria-expanded", String(!options.hidden));
      trigger.textContent = options.hidden ? "更换灵宠" : "收起";
      if (!options.hidden) manager.scrollIntoView({ block: "nearest" });
    };
    options.onclick = async (e) => {
      const button = e.target.closest("[data-pet]");
      if (!button || !manager.isConnected || !sheet.open) return;
      const next = Companion.pets.find((b) => b.id === button.dataset.pet);
      if (
        !(await confirmPage(
          `把${name}的灵宠从${current.name}换成${next.name}（${next.kind}）？原伙伴仍在，未领养的会加入，等级、成长值和积分不变。`,
        ))
      )
        return;
      if (!Companion.replacePet(child, current.id, next.id))
        return renderPet("更换未完成，请核对当前灵宠后重试。");
      renderPet("已更换为" + next.name + "，等级、成长值和积分已保留。");
      if (profile === child) {
        notice = "";
        home();
      }
    };
  }
  renderPet();
  const grades = sheet.querySelector('[name="grade"]');
  const levelSelect = sheet.querySelector('[name="level"]');
  let syllabus = [];
  function loadSyllabus() {
    const level =
      { 0: "preschool", 3: "grade3", 5: "grade5" }[grades.value] ||
      levelSelect.value;
    syllabus = Companion.planEditor(
      level,
      plan.level === level ? plan.syllabus : [],
      plan.defaultBooks ?? Family.read().defaultBooks,
    );
    const choices = (list, index) =>
      list
        .map(
          (x, i) =>
            `<option value="${i}" ${i === index ? "selected" : ""}>${esc(x)}</option>`,
        )
        .join("");
    const box = sheet.querySelector(".syllabus"),
      school = level !== "preschool";
    const panel = (
      x,
      i,
    ) => `<label><b>${x.subject} · ${["统编人教", "人教版", "湘少版"][i]}</b><select data-ver="${i}" aria-label="${x.subject}教材版本">${choices(Companion.versions, x.version)}</select></label>
    <section class="volumes">${x.volumes.map((v) => `<button type="button" data-jump="${v.index}" aria-pressed="${x.index > 0 && x.names[x.index].startsWith(v.term)}"><strong>${v.term} · ${v.count} 项</strong><span>${esc(v.first)}</span></button>`).join("")}</section>
    <select name="start${i}" aria-label="${x.subject}教材起点">${choices(x.names, x.index)}</select>`;
    box.innerHTML = `<h3>分科学习计划</h3><small>每门必学科目完成一项，其余次数自由安排。</small>
    ${syllabus.map((x, i) => `<div><label>${x.subject}<select name="pace${i}">${choices(Companion.paces, x.pace)}</select></label></div>`).join("")}
    ${
      school
        ? `<h3 class="book-head"><img src="art/books.svg" alt="">教材管理 · ${level === "grade3" ? "三年级" : "五年级"}</h3><small>2026 年春季下册、秋季上册。五下沿用原版。参考公开目录，以学校课本为准。</small>
    <button type="button" class="all-books" ${syllabus.every((x) => x.version) ? "hidden" : ""}>三科都用 2026 目录</button>
    ${syllabus.map((x, i) => `<div class="book-setting" data-sub="${i}">${panel(x, i)}</div>`).join("")}
    <small>点册次从首课开始，或选具体课目。切换后无对应课目时自动接续。保存计划后生效，原记录保留。</small><button type="submit" class="primary">保存教材与计划</button>`
        : ""
    }`;
    const all = box.querySelector(".all-books");
    if (all)
      all.onclick = () => {
        box.querySelectorAll("[data-ver]").forEach((s) => {
          if (s.value === "0") {
            s.value = "1";
            s.dispatchEvent(new Event("change", { bubbles: true }));
          }
        });
      };
    box.querySelectorAll(".book-setting").forEach((row, i) => {
      row.onchange = (e) => {
        if (e.target.hasAttribute("data-ver")) {
          syllabus[i] = Companion.switchBook(
            level,
            syllabus,
            i,
            Number(e.target.value),
          );
          row.innerHTML = panel(syllabus[i], i);
          all.hidden = syllabus.every((x) => x.version);
        } else {
          const x = syllabus[i];
          x.index = Number(e.target.value);
          row
            .querySelectorAll("button")
            .forEach((b, k) =>
              b.setAttribute(
                "aria-pressed",
                String(x.names[x.index].startsWith(x.volumes[k].term)),
              ),
            );
        }
      };
      row.onclick = (e) => {
        const b = e.target.closest("button[data-jump]");
        if (!b) return;
        const selected = row.querySelector("[name=start" + i + "]");
        selected.value = b.dataset.jump;
        selected.dispatchEvent(new Event("change", { bubbles: true }));
      };
    });
  }
  levelSelect.onchange = loadSyllabus;
  grades.onchange = () => {
    loadSyllabus();
    sheet.querySelector(".level-picker").style.display = [
      "0",
      "3",
      "5",
    ].includes(grades.value)
      ? "none"
      : "block";
  };
  grades.onchange();
  sheet.querySelector(".plan").onsubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    try {
      Family.configure(child, Daily.date(), {
        name: data.get("nickname"),
        grade: data.get("grade"),
        level: data.get("level"),
        goal: data.get("goal"),
        syllabus: syllabus.map((x, i) => ({
          edition: x.edition,
          pace: Number(data.get("pace" + i)),
          clip: x.clips[Number(data.get("start" + i))],
        })),
        homework: data.getAll("homework"),
        text: data.get("extra"),
        schedule: data.get("schedule"),
        hidden: tasks
          .filter((t) => !data.getAll("visible").includes(t.id))
          .map((t) => t.id),
        review: data.getAll("review"),
      });
      focusStudy = true;
      home();
      parentPanel(child, rows);
      sheet.querySelector(".dialog-title b").textContent =
        "计划已保存 · " + Daily.label(child);
    } catch (err) {
      pageError(err.message);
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
          pageError(err.message);
        } finally {
          busy = false;
        }
      }),
  );
}
