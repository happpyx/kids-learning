const root = document.querySelector("#screen"),
  sheet = document.querySelector("#sheet");
let profile = "preschool",
  day = Daily.date(),
  records = [],
  reading = 0,
  practice = false,
  busy = false;
try {
  const saved = localStorage.getItem("kids-learning-child");
  if (Object.keys(Daily.profiles).includes(saved)) profile = saved;
} catch {}
const escapeHTML = (s) =>
  String(s)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const db = new Promise((resolve, reject) => {
  const request = indexedDB.open("kids-learning-diary", 1);
  request.onupgradeneeded = () =>
    request.result
      .createObjectStore("entries", { keyPath: "id" })
      .createIndex("byDay", ["profile", "day"]);
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});
async function storage(op) {
  const database = await db;
  return new Promise((resolve, reject) => {
    const tx = database.transaction("entries", op ? "readwrite" : "readonly");
    const store = tx.objectStore("entries");
    const req = !op
      ? store.index("byDay").getAll([profile, day])
      : typeof op === "string"
        ? store.delete(op)
        : store.add(op);
    tx.oncomplete = () => resolve(req.result);
    tx.onabort = () => reject(Error("保存失败，请检查本机存储空间"));
  });
}
const task = (id) => Daily.tasks.find((t) => t.id === id);
function icon(id) {
  return '<img class="badge" alt="" src="art/' + id + '.svg">';
}
async function home() {
  practice = false;
  const ticket = ++reading;
  try {
    const data = await storage();
    if (ticket !== reading) return;
    records = data.reverse();
    const m = Daily.summary(day, profile, records);
    root.innerHTML = `
 <header><b><i>✓</i> 成长日记</b><button data-do="date">${m.today ? "今天" : day.slice(0, 4) + "年"} · ${m.label} ▾</button></header>
 <nav>${m.profiles.map((p) => `<button data-do="child" data-id="${p.id}" aria-pressed="${p.id === profile}">${p.name}</button>`).join("")}</nav>
 <section class="land"><div>${m.today ? "今日" : "当日"}进度</div><strong>${m.count} <small>/ 4 类</small></strong><p>${["今天，从一件小事开始吧！", "第一步，做得好！", "已经完成一半啦！", "再来一项就集齐啦！", "四项集齐，今天真棒！"][m.count]}</p>
 <div class="bars">${m.rows.map((_, i) => '<span class="' + (i < m.count ? "filled" : "") + '"></span>').join("")}</div></section>
 <h2>${m.today ? "今日任务" : "打卡回顾"}${!m.today ? '<button data-do="today">回到今天</button>' : ""}</h2>
 <div class="tiles">${m.rows.map((t) => `<button data-do="new" data-id="${t.id}" ${m.today ? "" : "disabled"}>${icon(t.id)}<em class="${t.count ? "checked" : ""}">${t.count ? "✓ 已打卡" : m.today ? "＋" : "未打卡"}</em><b>${t.name}</b><span>${escapeHTML(t.detail)}</span></button>`).join("")}</div>
 <h2>打卡记录 <small>${records.length} 条</small><button data-do="date">查看历史 ›</button></h2>
 <div class="list">${records.map((r, i) => `<article>${r.photo ? `<button data-do="photo" data-id="${i}"><img class="thumb" alt="查看作业" src="${r.photo}"></button>` : icon(r.type)}<div><b>${escapeHTML(r.title)}${r.minutes ? " · " + r.minutes + " 分钟" : ""}</b><small>${task(r.type).name} · ${r.time}</small></div><button data-do="delete" data-id="${i}">删除</button></article>`).join("") || "<p>还没有记录</p>"}</div>
 <footer>照片和打卡仅保存在本机浏览器，清除网站数据后将丢失</footer>`;
  } catch (e) {
    root.textContent = "无法读取记录，请允许浏览器使用本地存储并刷新。";
  }
}
function lesson() {
  reading++;
  practice = true;
  root.innerHTML =
    '<header><button data-do="home">‹ 返回日记</button><b>' +
    Daily.profiles[profile] +
    '</b><button class="primary" data-do="finish">学习打卡</button></header>' +
    { preschool: renderPreschool, grade3: renderGrade3, grade5: renderGrade5 }[
      profile
    ]();
}
function popup(title, body) {
  sheet.innerHTML =
    "<header><b>" +
    title +
    '</b><button aria-label="关闭" data-do="close">✕</button></header>' +
    body;
  sheet.showModal();
}
async function compress(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close();
  return canvas.toDataURL("image/jpeg", 0.82);
}
function editor(type, finished) {
  const t = task(type);
  popup(
    t.name,
    `
 ${type === "study" && !finished ? '<button class="lesson" data-do="lesson">进入' + Daily.profiles[profile] + "练习　›</button>" : ""}
 <form><label>打卡内容<input name="title" maxlength="60" value="${finished ? "分龄练习" : t.options[0]}" required></label>
 <div class="options">${t.options.map((s) => '<button type="button" data-do="option">' + s + "</button>").join("")}</div>
 ${type === "sport" ? '<label>运动时长（分钟）<input type="number" name="minutes" min="1" max="1440" required placeholder="实际运动了几分钟？"></label>' : ""}
 ${type === "homework" ? `<div class="options"><label>拍照<input hidden type="file" accept="image/*" capture="environment"></label><label>从相册选择<input hidden type="file" accept="image/*"></label></div><img hidden class="preview" alt="作业预览"><small>每条记录一张照片，请避开姓名和人脸。</small>` : ""}
 <p role="alert"></p><button class="primary">确认打卡</button></form>`,
  );
  const form = sheet.querySelector("form"),
    error = form.querySelector("p"),
    submit = form.querySelector(".primary");
  let photo = "",
    version = 0;
  form.onchange = async (e) => {
    if (!e.target.files?.length) return;
    const v = ++version;
    const preview = form.querySelector("img");
    submit.disabled = true;
    preview.hidden = true;
    photo = "";
    error.textContent = "正在处理照片…";
    try {
      const url = await compress(e.target.files[0]);
      if (v !== version) return;
      photo = url;
      preview.src = url;
      preview.hidden = false;
      error.textContent = "";
    } catch {
      if (v === version)
        error.textContent = "照片读取失败，请重新选择 JPG 或 PNG";
    } finally {
      if (v === version) submit.disabled = false;
    }
  };
  form.onsubmit = async (e) => {
    e.preventDefault();
    if (busy || submit.disabled) return;
    busy = true;
    try {
      const entry = Daily.record(
        profile,
        day,
        type,
        form.elements.title.value,
        form.elements.minutes?.value,
        photo,
      );
      await storage(entry);
      sheet.close();
      await home();
      window.scrollTo(0, 0);
    } catch (err) {
      error.textContent = err.message;
    } finally {
      busy = false;
    }
  };
}
sheet.onclose = () => {
  if (!sheet.open) sheet.replaceChildren();
};
sheet.oncancel = (e) => {
  if (busy) e.preventDefault();
};
document.addEventListener("click", async (e) => {
  if (busy) return;
  const el = e.target.closest("[data-do],[data-act]");
  if (!el) return;
  const { do: action, id, act, v } = el.dataset;
  if (act) {
    handle(act, v);
    lesson();
    return;
  }
  switch (action) {
    case "child":
      profile = id;
      try {
        localStorage.setItem("kids-learning-child", id);
      } catch {}
      break;
    case "today":
      day = Daily.date();
      break;
    case "date":
      popup(
        "按日期查看",
        '<input aria-label="日期" type="date" value="' +
          day +
          '" max="' +
          Daily.date() +
          '"><div class="options"><button data-do="yesterday">昨天</button><button data-do="now">今天</button></div><button class="primary" data-do="view">查看记录</button>',
      );
      return;
    case "now":
    case "yesterday":
    case "view": {
      const value =
        action === "view"
          ? sheet.querySelector("input").value
          : Daily.shift(Daily.date(), action === "now" ? 0 : -1);
      if (!value || value > Daily.date()) return;
      day = value;
      sheet.close();
      break;
    }
    case "new":
      if (day !== Daily.date()) {
        day = Daily.date();
        break;
      }
      return editor(id, false);
    case "close":
      return sheet.close();
    case "lesson":
      sheet.close();
      window.scrollTo(0, 0);
      return lesson();
    case "finish":
      day = Daily.date();
      return editor("study", true);
    case "option":
      sheet.querySelector("[name=title]").value = el.textContent;
      return;
    case "home":
      day = Daily.date();
      break;
    case "photo":
      return popup(
        "作业照片",
        '<img class="full" alt="作业照片" src="' + records[id].photo + '">',
      );
    case "delete":
      if (!confirm("删除这条记录及所附照片？")) return;
      busy = true;
      try {
        await storage(records[id].id);
      } catch {
        alert("删除失败，请重试");
      } finally {
        busy = false;
      }
      break;
  }
  home();
});
let lastDay = day;
setInterval(() => {
  if (lastDay !== Daily.date() && !practice && !sheet.open) {
    if (day === lastDay) day = Daily.date();
    lastDay = Daily.date();
    home();
  }
}, 10000);
home();
