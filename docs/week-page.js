async function mathPanel(host, url, child, date) {
  host.innerHTML =
    '<div class="math-check"><b>本机检查 · 印刷体口算</b><p>正在识别…</p><textarea aria-label="核对算式" rows="4" placeholder="每行一道，如 12+8=21"></textarea><button type="button">确认算式并检查</button><div role="status"></div></div>';
  const field = host.querySelector("textarea"),
    hint = host.querySelector("p"),
    result = host.querySelector("[role=status]");
  host.querySelector("button").onclick = () => {
    try {
      result.textContent = PrintedMath.collect(
        Companion,
        child,
        date,
        field.value,
      );
    } catch (e) {
      result.textContent = e.message;
    }
  };
  const img = new Image();
  try {
    img.src = url;
    await img.decode();
    const canvas = document.createElement("canvas"),
      scale = Math.min(1, 1800 / Math.max(img.width, img.height));
    canvas.width = img.width * scale;
    canvas.height = img.height * scale;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const lines = PrintedMath.read(
      ctx.getImageData(0, 0, canvas.width, canvas.height),
    );
    if (!field.value) field.value = lines.join("\n");
    hint.textContent = lines.length
      ? "识别到 " +
        lines.length +
        " 道。请对照照片补全、改正后确认，错题将收进错题本。"
      : "没有读到完整算式，可手动补充整数四则算式。";
  } catch {
    hint.textContent = "识别失败，可手动输入。";
  }
}
function mountWeek(parent, type, anchor) {
  const child = profile;
  const box = document.createElement("section");
  box.className = "week-log";
  parent.append(box);
  let range = Daily.week(anchor),
    ticket = 0;
  async function draw() {
    const turn = ++ticket,
      current = range;
    const database = await db;
    const rows = await new Promise((ok, fail) => {
      const q = database
        .transaction("entries")
        .objectStore("entries")
        .index("ledger")
        .getAll(
          IDBKeyRange.bound(
            [child, current.start, ""],
            [child, current.end, "\uffff"],
          ),
        );
      q.onsuccess = () => ok(Daily.weekRows(q.result, child, type, current));
      q.onerror = () => fail(q.error);
    });
    if (turn !== ticket || !box.isConnected) return;
    const practiceDays =
      type === "study" ? Companion.weeklyPractice(child, current) : [];
    box.innerHTML = `<div class="log-title"><b>${type === "study" ? "每周学习" : "打卡记录"}</b><button data-week="today">本周</button></div>
     <div class="week-switch"><button data-week="prev" aria-label="上一周">‹</button><span>${current.caption}</span><button data-week="next" aria-label="下一周" ${current.last ? "disabled" : ""}>›</button></div>
     ${practiceDays.map((d) => `<div class="log-entry"><b>${d.day} · 答题记录</b>${d.lines.map((x) => `<div class="log-copy">${escapeHTML(x)}</div>`).join("")}</div>`).join("")}
     ${
       rows
         .map(
           (r, i) => `<div class="log-entry" data-index="${i}">
       <div class="log-meta">${r.day}　${escapeHTML(r.time || "")}　${escapeHTML(r.score || "")} ${escapeHTML(r.label || "")}</div>
       <b>${escapeHTML(r.title)}${r.minutes ? " · " + Number(r.minutes) + " 分钟" : ""}</b>
       ${r.body ? `<div class="log-copy">${escapeHTML(r.body)}</div>` : ""}
       ${r.source ? "<p>出处 · " + escapeHTML(r.source) + "</p>" : ""}
       ${r.photo ? `<button class="log-photo" aria-label="查看照片"><img alt="打卡照片"></button>` : ""}
       ${r.note ? "<p>" + escapeHTML(r.note) + "</p>" : ""}
       ${r.comment ? '<p class="feedback">家长点评 · ' + escapeHTML(r.comment) + "</p>" : ""}
       <div class="log-actions">
       ${r.math ? '<button data-week="math">检查算式</button>' : ""}
       ${r.writing ? '<button data-week="comment">家长点评</button>' : ""}
       ${r.status === "returned" ? '<button data-week="edit">修改</button>' : ""}
       <button data-week="delete">${r.status === "pending" ? "撤回" : "删除"}</button></div>
       <div class="log-edit"></div></div>`,
         )
         .join("") ||
       (practiceDays.length
         ? ""
         : `<div class="empty-work">这周还没有${type === "study" ? "学习" : "打卡"}记录</div>`)
     }`;
    for (const row of box.querySelectorAll(".log-entry")) {
      const img = row.querySelector("img");
      if (img) img.src = rows[row.dataset.index].photo;
    }
    box.onclick = async (e) => {
      const button = e.target.closest("button");
      if (!button || busy) return;
      if (button.matches(".log-photo"))
        return button.classList.toggle("expanded");
      const action = button.dataset.week;
      if (!action) return;
      if (["prev", "next", "today"].includes(action)) {
        range =
          action === "today"
            ? Daily.week(Daily.date())
            : Daily.week(current.start, action === "prev" ? -1 : 1);
        return draw();
      }
      const row = button.closest(".log-entry"),
        r = rows[row.dataset.index],
        edit = row.querySelector(".log-edit");
      if (action === "edit") {
        sheet.cleanup?.();
        sheet.cleanup = null;
        return editor(type, false, r);
      }
      if (action === "math") return mathPanel(edit, r.photo, child, r.day);
      const comment = action === "comment",
        pin = comment || r.status === "approved";
      if (pin && !Family.read().pin) {
        edit.textContent = "请先到家长中心设置家长码";
        return;
      }
      edit.innerHTML = `<form class="feedback-form">${comment ? '<textarea required maxlength="500" placeholder="写下鼓励或建议"></textarea>' : "<p>确认移除这条记录和所附照片？</p>"}
       ${pin ? '<input type="password" name="pin" maxlength="6" required inputmode="numeric" placeholder="六位家长码">' : ""}
       <div role="alert"></div><button>${comment ? "保存点评" : "确认移除"}</button><button type="button">取消</button></form>`;
      const form = edit.querySelector("form");
      if (comment) form.querySelector("textarea").value = r.comment || "";
      form.querySelector("[type=button]").onclick = () =>
        edit.replaceChildren();
      form.onsubmit = async (ev) => {
        ev.preventDefault();
        if (busy) return;
        busy = true;
        try {
          if (pin) Family.verify(form.elements.pin.value);
          if (comment) {
            const text = form.querySelector("textarea").value.trim();
            if (!text) throw Error("请输入点评");
            await storage({ comment: { id: r.id, text } });
          } else await storage({ remove: r, confirmed: pin });
          if (!practice) await home();
          await draw();
        } catch (err) {
          form.querySelector("[role=alert]").textContent = err.message;
        } finally {
          busy = false;
        }
      };
    };
  }
  draw().catch(() => (box.textContent = "本周记录读取失败，请重新进入"));
}
