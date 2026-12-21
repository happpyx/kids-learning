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
let tab = "atlas",
  notice = "";
function atlas(m) {
  return `<section class="atlas" aria-label="山海成长记 · 山海地图">
  <div class="realm">
  <div class="pan"><div class="terrain">
  <img class="landscape" draggable="false" src="art/world.jpg" alt="山海世界全景">
  ${m.places.map((t) => `<button class="place spot-${t.id}" data-do="tab" data-id="${t.id}"><span class="sign">${t.name}</span><span class="stamp">${t.note}</span></button>`).join("")}
  ${Daily.tales.map((t, i) => `<button class="glint star${i}" aria-label="探索${t.title}" data-do="reveal" data-id="${i}"><span class="gem">✦</span></button>`).join("")}
  </div></div>
  <div class="hud">
  <button class="traveller" data-do="profiles" aria-expanded="false">${icon("logo")}${Daily.profiles[profile]} ▾</button>
  <button class="purse" data-do="tab" data-id="pet">✦ ${Math.max(0, m.pet.balance)} 积分</button>
  </div>
  <div class="choices" hidden>${m.profiles.map((p) => `<button class="option" data-do="child" data-id="${p.id}">${p.name}</button>`).join("")}</div>
  <div class="compass"><button data-do="hint" class="whisper" aria-live="polite">点地标出发，找找发光的星星</button><button class="zoom" data-do="zoom" aria-label="放大地图">＋</button></div>
  </div></section>`;
}
function enablePan() {
  const pane = root.querySelector(".pan");
  let drag;
  pane.onpointerdown = (e) => {
    if (e.pointerType === "mouse" && pane.classList.contains("near"))
      drag = {
        x: e.clientX,
        y: e.clientY,
        left: pane.scrollLeft,
        top: pane.scrollTop,
      };
  };
  pane.onpointermove = (e) => {
    if (!drag) return;
    const dx = drag.x - e.clientX,
      dy = drag.y - e.clientY;
    if (Math.abs(dx) + Math.abs(dy) > 5) {
      pane.setPointerCapture(e.pointerId);
      pane.scrollTo(drag.left + dx, drag.top + dy);
    }
  };
  pane.onpointerup =
    pane.onpointercancel =
    pane.onpointerleave =
      () => {
        drag = null;
      };
}
function deck(m) {
  const p = m.pet;
  const study = tab === "study";
  const art = study
    ? "library"
    : tab === "pet"
      ? p.fed
        ? "supper"
        : "evening"
      : "morning";
  const alt = study
    ? "小九在昆仑书院的圆窗旁读书"
    : tab === "pet"
      ? p.fed
        ? "小九正在品尝灵果"
        : "小九在荷塘边追逐发光的蝴蝶"
      : "小九踏过青丘的花海，远处仙鹤飞过群山";
  const scene = `<section class="land ${study ? "academy" : tab === "pet" ? "companion" : "mission"}"><img class="vista" alt="${alt}" src="art/${art}.jpg"></section>`;
  if (tab === "pet")
    return `<div class="expanse">${scene}<section class="contents">
  <div class="headline"><h2>小九 <span>青丘九尾狐</span></h2><b>Lv.${p.level} · ${p.mood}</b></div>
  <div class="growth"><progress max="30" value="${p.xp}" aria-label="成长值"></progress><small>${p.xp} / 30</small></div>
  <div class="nest">
    <p aria-live="polite">${notice || "喂过 " + p.feeds + " 次灵果，陪玩 " + p.plays + " 次"}</p>
    <div class="care">${p.care.map((a) => `<button class="primary" data-do="care" data-id="${a.id}" ${p.balance < a.cost ? "disabled" : ""}>${icon(a.id === "feed" ? "apple" : "orb")}<b>${a.name}</b><small>${a.cost} 积分</small></button>`).join("")}</div>
    <small>每花 1 积分增加 1 点成长值，满 30 点升级。</small>
  </div>
  </section></div>
  <h2>积分明细</h2>
  <div class="list ledger">
    <div class="totals"><b>获得 ${p.earned}</b><b>已用 ${p.spent}</b><b>结余 ${Math.max(0, p.balance)}</b></div>
    <p>每天每类任务首次打卡 +10，学习首次记录 +10。删除最后一条会扣回奖励。${p.balance < 0 ? "待补回 " + -p.balance + " 分。" : ""}</p>
    ${p.ledger.map((r) => `<article><div>${r.name}<small>${r.day}</small></div><b>${r.delta}</b></article>`).join("") || "<p>完成第一项任务，就能给小九换颗灵果。</p>"}</div>`;
  return `<div class="expanse">${scene}
    <section class="contents">
    <div class="headline"><h2>${study ? "昆仑书院" : m.today ? "青丘历练" : "打卡回顾"}</h2>
      ${!m.today ? '<button data-do="today">回到今天</button>' : study ? `<small>今日已记录 ${m.completed} 次</small>` : `<div class="meter">${m.rows.map((_, i) => `<i class="${i < m.count ? "lit" : ""}"></i>`).join("")}<b>${m.count} / ${m.total}</b></div>`}
    </div>
    <p class="hint">${study ? "选择课程，今天首次记录学习得 10 积分" : m.count === m.total ? "任务全部完成，小九为你喝彩！" : m.today ? "今日任务 · 每项首次打卡得 10 积分" : "当天已完成 " + m.count + " / " + m.total + " 项"}</p>
    <div class="journey ${study ? "books" : "trail"}">
    ${(study ? m.lessons : m.rows)
      .map(
        (t, i) => `
      <button class="gate ${t.done || t.count ? "sealed" : ""}" data-do="${study ? "lesson" : "new"}" data-id="${t.id}" ${m.today ? "" : "disabled"}>
      ${icon(study ? ["leaf", "books", "apple", "orb"][i] : t.id)}
      <div><b>${t.name}</b><small>${escapeHTML(study ? t.hint : t.detail)}</small></div>
      <em class="${t.done || t.count ? "checked" : ""}">${t.done ? (m.today ? "再练" : "已记录") : t.count ? "✓ 已打卡" : !m.today ? "未完成" : study ? "↗" : "去打卡"}</em></button>`,
      )
      .join("")}</div>
    ${study && m.today ? '<button class="lesson extra" data-do="new" data-id="study">＋ 记录阅读或自主学习</button>' : ""}
    </section>
  </div>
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
    if (tab === "atlas") {
      root.innerHTML = atlas(m);
      enablePan();
      return;
    }
    root.innerHTML = `
 <div class="world world-${tab}"><header class="skyline"><button class="to-map" data-do="tab" data-id="atlas">‹ 山海地图</button><button class="coin" data-do="tab" data-id="pet">✦ ${Math.max(0, m.pet.balance)} 积分</button></header>
 <div class="switcher"><nav class="profiles">${m.profiles.map((p) => `<button data-do="child" data-id="${p.id}" aria-pressed="${p.id === profile}">${p.name}</button>`).join("")}</nav>
 ${tab === "pet" ? "" : `<button class="when" data-do="date">${m.today ? m.label : day} ▾</button>`}
 </div>
 ${deck(m)}
 <footer>照片和记录仅保存在本机，清除数据后将丢失</footer>
 <div class="dock">${m.menus.map((t) => `<button data-do="tab" data-id="${t.id}" aria-pressed="${tab === t.id}">${icon(t.id)}${t.name}</button>`).join("")}</div></div>`;
  } catch (err) {
    console.error(err);
    root.textContent = "无法读取记录，请允许浏览器使用本地存储并刷新。";
  }
}
function lesson() {
  reading++;
  practice = true;
  root.innerHTML =
    '<header class="practice-top"><button data-do="home">‹ 书院</button><b>' +
    Daily.profiles[profile] +
    '</b><button class="primary" data-do="finish">记录学习</button></header>' +
    { preschool: renderPreschool, grade3: renderGrade3, grade5: renderGrade5 }[
      profile
    ]();
}
function popup(title, body) {
  sheet.innerHTML =
    '<header class="dialog-title"><b>' +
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
 ${type === "homework" ? `<div class="options pick-photo"><label>拍照<input hidden type="file" accept="image/*" capture="environment"></label><label>从相册选择<input hidden type="file" accept="image/*"></label></div><img hidden class="preview" alt="作业预览"><small>每条记录一张照片，请避开姓名和人脸。</small>` : ""}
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
  const choices = root.querySelector(".choices");
  if (choices && el?.dataset.do !== "profiles") {
    choices.hidden = true;
    root.querySelector(".traveller").setAttribute("aria-expanded", "false");
  }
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
    case "profiles":
      choices.hidden = !choices.hidden;
      el.setAttribute("aria-expanded", String(!choices.hidden));
      return;
    case "zoom": {
      const pane = root.querySelector(".pan");
      const near = pane.classList.toggle("near");
      pane.scrollTo(
        (pane.scrollWidth - pane.clientWidth) / 2,
        (pane.scrollHeight - pane.clientHeight) / 2,
      );
      el.textContent = near ? "−" : "＋";
      el.setAttribute("aria-label", near ? "缩小地图" : "放大地图");
      root.querySelector(".whisper").textContent = near
        ? "拖动地图，探索山海"
        : "点地标出发，找找发光的星星";
      return;
    }
    case "hint":
      el.textContent = "点地标出发，找找发光的星星";
      return;
    case "reveal":
      el.classList.add("found");
      root.querySelector(".whisper").textContent = Daily.tales[id].story;
      return;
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
