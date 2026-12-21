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
// Use index keys for the ledger. Only fetch full photos for the open day.
const db = new Promise((resolve, reject) => {
  const request = indexedDB.open("kids-learning-diary", 2);
  request.onupgradeneeded = (e) => {
    const entries =
      e.oldVersion === 0
        ? request.result.createObjectStore("entries", { keyPath: "id" })
        : request.transaction.objectStore("entries");
    if (e.oldVersion === 0) entries.createIndex("byDay", ["profile", "day"]);
    entries.createIndex("ledger", ["profile", "day", "type"]);
  };
  request.onblocked = () => {
    root.textContent = "请关闭其他已打开的旧版成长日记页面，即可继续。";
  };
  request.onsuccess = () => {
    request.result.onversionchange = () => request.result.close();
    resolve(request.result);
  };
  request.onerror = () => reject(request.error);
});
async function storage(op) {
  const database = await db;
  const child = profile,
    selected = day,
    panel = tab;
  return new Promise((resolve, reject) => {
    const tx = database.transaction("entries", op ? "readwrite" : "readonly");
    const store = tx.objectStore("entries");
    const all = [];
    if (!op || op.care) {
      const range = IDBKeyRange.bound([child], [child, []]);
      const read = store.index("ledger").openKeyCursor(range);
      read.onsuccess = () => {
        const cursor = read.result;
        if (cursor) {
          const [, date, type] = cursor.key;
          if (
            op ||
            date !== selected ||
            panel === "pet" ||
            (panel === "study") !== (type === "study")
          )
            all.push({
              profile: child,
              day: date,
              type,
              id: cursor.primaryKey,
            });
          cursor.continue();
        } else if (op) {
          try {
            store.add(Daily.spend(all, child, op.care));
          } catch (err) {
            reject(err);
            tx.abort();
          }
        }
      };
      if (!op && panel !== "pet") {
        const q =
          panel === "study"
            ? store.index("ledger").getAll([child, selected, "study"])
            : store.index("byDay").getAll([child, selected]);
        q.onsuccess = () =>
          all.push(
            ...q.result.filter((r) => panel === "study" || r.type !== "study"),
          );
      }
    } else if (typeof op === "string") store.delete(op);
    else store.add(op);
    tx.oncomplete = () => resolve(all.sort((a, b) => a.id.localeCompare(b.id)));
    tx.onabort = () => reject(Error("保存失败，请检查本机存储空间"));
  });
}
const task = (id) => Daily.tasks.find((t) => t.id === id);
function icon(id) {
  return '<img class="badge" alt="" src="art/' + id + '.svg">';
}
let tab = "daily",
  notice = "";
function deck(m) {
  const p = m.pet;
  if (tab === "pet")
    return `
 <section class="land companion ${p.fed ? "fed" : ""}"><div>青丘 · 九尾狐</div><strong>小九</strong><span>Lv.${p.level} · ${p.mood}</span></section>
 <h2>灵宠小筑 <small>成长值 ${p.xp} / 30</small></h2>
 <div class="list nest">
 <progress max="30" value="${p.xp}"></progress>
 <p aria-live="polite">${notice || "喂过 " + p.feeds + " 次灵果，陪玩 " + p.plays + " 次"}</p>
 <div class="care">${p.care.map((a) => `<button class="primary" data-do="care" data-id="${a.id}" ${p.balance < a.cost ? "disabled" : ""}>${a.name} · ${a.cost} 积分</button>`).join("")}</div>
 <small>每花 1 积分增长 1 点，满 30 点升一级。</small></div>
 <h2>积分明细</h2><div class="list">
 <b>累计获得 ${p.earned}　已用 ${p.spent}</b>
 <p>每天每类任务首次打卡 +10，学习首次记录 +10。删除最后一条会扣回奖励。${p.balance < 0 ? "已用积分待补回 " + -p.balance + " 分。" : ""}</p>
 ${p.ledger.map((r) => `<article><div>${r.name}<small>${r.day}</small></div><b>${r.delta}</b></article>`).join("") || "<p>完成第一项任务，给小九换颗灵果吧</p>"}</div>`;
  const study = tab === "study";
  return `
 <section class="land ${study ? "academy" : "mission"}">
 <div class="where">${study ? "昆仑书院" : m.count === m.total ? "全部点亮" : "青丘探险"}</div>
 <strong>${study ? m.completed : m.count} <small>${study ? "条学习记录" : "/ " + m.total + " 项"}</small></strong>
 ${study ? "" : `<div class="stars" aria-hidden="true">${m.rows.map((_, i) => '<span class="' + (i < m.count ? "lit" : "") + '">★</span>').join("")}</div>`}
 </section>
 <h2 class="map-label">${study ? "分龄练习" : m.today ? "今日任务" : "打卡回顾"}<small>${study ? "每日首次记录 +10" : "每项首次 +10"}</small>${!m.today ? '<button data-do="today">回到今天</button>' : ""}</h2>
 <div class="journey ${study ? "books" : "trail"}">
 ${study ? "" : `<img class="map-paint" alt="青丘山路穿过书院、鼓楼、茅屋和石桥" src="art/qingqiu-trail.jpg"><span aria-hidden="true" class="fireflies"></span>${m.total === 3 ? '<span class="guide">小九邀你去探险</span>' : ""}`}
 ${(study ? m.lessons : m.rows)
   .map(
     (t, i) => `
 <button class="slot-${4 - (study ? m.lessons.length : m.total) + i} ${t.done || t.count ? "sealed" : ""}" data-do="${study ? "lesson" : "new"}" data-id="${t.id}" ${m.today ? "" : "disabled"}>
 ${study ? "<i>卷" + "一二三四"[i] + "</i>" : '<i class="pin">' + (t.count ? "✓" : i + 1) + "</i>"}
 <div><b>${t.name}</b><small>${escapeHTML(study ? t.hint : t.detail)}</small></div>
 <em class="${t.done || t.count ? "checked" : ""}">${t.done ? (m.today ? "再练" : "已记录") : t.count ? "已打卡" : !m.today ? "未完成" : study ? "进入 ›" : "去打卡"}</em></button>`,
   )
   .join("")}</div>
 ${study && m.today ? '<button class="lesson extra" data-do="new" data-id="study">＋ 记录阅读或自主学习</button>' : ""}
 <h2>${study ? "学习" : "打卡"}记录 <small>${records.length} 条</small><button data-do="date">查看历史 ›</button></h2>
 <div class="list">${records.map((r, i) => `<article>${r.photo ? `<button data-do="photo" data-id="${i}"><img class="thumb" alt="查看作业" src="${r.photo}"></button>` : icon(r.type)}<div><b>${escapeHTML(r.title)}${r.minutes ? " · " + r.minutes + " 分钟" : ""}</b><small>${task(r.type).name} · ${r.time}</small></div><button data-do="delete" data-id="${i}">删除</button></article>`).join("") || "<p>还没有记录</p>"}</div>`;
}
async function home() {
  practice = false;
  const ticket = ++reading;
  try {
    const data = await storage();
    if (ticket !== reading) return;
    const m = Daily.summary(day, profile, data.reverse(), tab);
    records = m.records;
    root.innerHTML = `
 <header class="skyline"><b>山海成长记</b><button class="coin" data-do="tab" data-id="pet">✦ ${Math.max(0, m.pet.balance)} 积分</button></header>
 <nav class="profiles">${m.profiles.map((p) => `<button data-do="child" data-id="${p.id}" aria-pressed="${p.id === profile}">${p.name}</button>`).join("")}</nav>
 ${tab === "pet" ? "" : `<button class="when" data-do="date">${m.today ? m.label : day} ▾</button>`}
 ${deck(m)}
 <footer>照片和记录仅保存在本机，清除数据后将丢失</footer>
 <div class="dock">${m.menus.map((t) => `<button data-do="tab" data-id="${t.id}" aria-pressed="${tab === t.id}">${icon(t.id)}${t.name}</button>`).join("")}</div>`;
  } catch (err) {
    console.error(err);
    root.textContent = "无法读取记录，请允许浏览器使用本地存储并刷新。";
  }
}
function lesson() {
  reading++;
  practice = true;
  root.innerHTML =
    '<header><button data-do="home">‹ 返回书院</button><b>' +
    Daily.profiles[profile] +
    '</b><button class="primary" data-do="finish">记录学习</button></header>' +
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
  const fixed = type === "system";
  popup(
    t.name,
    `
 <form><label>${fixed ? "小九布置的今日任务" : "记录内容"}<input name="title" maxlength="60" ${fixed ? "readonly" : ""} value="${fixed ? Daily.mission(day) : finished || t.options[0]}" required></label>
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
    if (act === "close-game" && profile === "preschool") return home();
    handle(act, v);
    const done = Daily.completion(profile, S, act);
    if (done) {
      day = Daily.date();

      lesson();
      return editor("study", Daily.course(profile, done)[1]);
    }
    lesson();
    return;
  }
  switch (action) {
    case "tab":
      notice = "";
      tab = id;
      day = Daily.date();
      window.scrollTo(0, 0);
      break;
    case "care":
      busy = true;
      try {
        await storage({ care: id });
        notice = Daily.care.find((a) => a.id === id).message;
      } catch (err) {
        notice = err.message;
      } finally {
        busy = false;
      }
      break;
    case "child":
      notice = "";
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
      Daily.start(profile, id, S, handle);
      window.scrollTo(0, 0);
      return lesson();
    case "game-done":
      day = Daily.date();
      return editor("study", S.gameTitle);
    case "finish":
      day = Daily.date();
      return editor("study", "分龄练习");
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
