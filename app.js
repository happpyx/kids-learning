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
  Family.initBooks(
    !!saved ||
      !!localStorage.getItem("pet-grade3") ||
      !!localStorage.getItem("pet-grade5"),
  );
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
  const request = indexedDB.open("kids-learning-diary", 4);
  request.onupgradeneeded = (e) => {
    const entries =
      e.oldVersion === 0
        ? request.result.createObjectStore("entries", { keyPath: "id" })
        : request.transaction.objectStore("entries");
    if (e.oldVersion === 0) entries.createIndex("byDay", ["profile", "day"]);
    if (!entries.indexNames.contains("status"))
      entries.createIndex("status", "status");
    request.result.createObjectStore("drafts");
    if (e.oldVersion < 2)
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
    const tx = database.transaction(
      op?.draft ? ["entries", "drafts"] : "entries",
      op ? "readwrite" : "readonly",
    );
    const store = tx.objectStore("entries");
    const all = [];
    let awarded = 0;
    if (!op || op.care || op.gift) {
      const blocked = new Map();
      for (const status of ["pending", "returned"]) {
        const keys = store.index("status").getAllKeys(status);
        keys.onsuccess = () =>
          keys.result.forEach((k) => blocked.set(k, status));
      }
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
            (panel === "study" && !["study", "dictation"].includes(type))
          ) {
            const item = {
              profile: child,
              day: date,
              type,
              id: cursor.primaryKey,
              status: blocked.get(cursor.primaryKey) || "",
            };
            all.push(item);
            if (
              type === "homework" &&
              Family.plan(child, date).homework?.length
            ) {
              const info = store.get(cursor.primaryKey);
              info.onsuccess = () => (item.title = info.result.title);
            }
          }
          cursor.continue();
        } else if (op) {
          try {
            if (op.gift) {
              const prizes = Daily.claim(all, child, selected);
              for (const prize of prizes) store.add(prize);
              awarded = Daily.reward(prizes);
            } else store.add(Daily.spend(all, child, op.care));
          } catch (err) {
            reject(err);
            tx.abort();
          }
        }
      };
      if (!op && panel !== "pet") {
        if (panel === "study") {
          for (const category of ["study", "dictation"]) {
            const q = store.index("ledger").getAll([child, selected, category]);
            q.onsuccess = () => all.push(...q.result);
          }
        } else {
          const q = store.index("byDay").getAll([child, selected]);
          q.onsuccess = () => all.push(...q.result);
        }
      }
    } else if (op.manage) {
      const blocked = new Set();
      for (const status of ["pending", "returned"]) {
        const keys = store.index("status").getAllKeys(status);
        keys.onsuccess = () => keys.result.forEach((k) => blocked.add(k));
        const q = store.index("status").getAll(status);
        q.onsuccess = () => all.push(...q.result);
      }
      const read = store.index("ledger").openKeyCursor();
      const start = Daily.shift(Daily.date(), -6);
      read.onsuccess = () => {
        const c = read.result;
        if (!c) return;
        const [profile, day, type] = c.key;
        if (day >= start && !blocked.has(c.primaryKey)) {
          if (
            type === "sport" ||
            type === "study" ||
            type === "dictation" ||
            type === "homework"
          ) {
            const q = store.get(c.primaryKey);
            q.onsuccess = () => all.push({ ...q.result, photo: "" });
          } else all.push({ profile, day, type, id: c.primaryKey });
        }
        c.continue();
      };
    } else if (op.batch) {
      const write = () => {
        try {
          if (op.draft) tx.objectStore("drafts").delete(op.draft);
          for (const entry of op.batch) {
            if (entry.id === op.revision) store.put(entry);
            else store.add(entry);
          }
        } catch (err) {
          tx.abort();
          reject(err);
        }
      };
      if (op.revision) {
        const request = store.get(op.revision);
        request.onsuccess = () => {
          if (
            request.result?.status !== "returned" ||
            request.result.profile !== child
          ) {
            reject(Error("记录已变化，请刷新后重试"));
            tx.abort();
          } else write();
        };
      } else write();
    } else if (op.remove) {
      const q = store.get(op.remove.id);
      q.onsuccess = () => {
        const r = q.result;
        if (
          !r ||
          r.profile !== child ||
          r.status !== op.remove.status ||
          (r.status === "approved" && !op.confirmed)
        ) {
          reject(Error("记录已变化，请刷新后重试"));
          tx.abort();
          return;
        }
        store.delete(r.id);
      };
    } else if (op.comment) {
      const request = store.get(op.comment.id);
      request.onsuccess = () => {
        const r = request.result;
        if (!r || r.profile !== child || !["diary", "quote"].includes(r.type)) {
          tx.abort();
          return;
        }
        store.put({ ...r, comment: op.comment.text });
      };
    } else if (op.replace) {
      const q = store.get(op.replace.id);
      q.onsuccess = () => {
        if (q.result?.status !== op.expected) {
          reject(Error("记录已变化，请刷新"));
          tx.abort();
          return;
        }
        store.put(op.replace);
      };
    } else store.add(op);
    tx.oncomplete = () =>
      resolve(
        op?.gift ? awarded : all.sort((a, b) => a.id.localeCompare(b.id)),
      );
    tx.onabort = () => reject(Error("保存失败，请检查本机存储空间"));
  });
}
const task = (id) =>
  Daily.tasks.find((t) => t.id === id) ||
  Daily.choices(profile, day).find((t) => t.id === id) || {
    id,
    name: "家长任务",
    options: [],
  };
function icon(id) {
  id =
    { hanzi: "learn-writing", extra: "orb", diary: "leaf", quote: "books" }[
      Family.kind(id)
    ] || id;
  return '<img class="badge" alt="" src="art/' + id + '.svg">';
}
let tab = "daily",
  notice = "";
function scenery(b) {
  return `<section data-stage="${b.form.stage}" class="land habitat ${tab === "pet" ? "companion" : "mission"}">
 <button class="greet" data-do="pat" aria-label="摸摸${b.name}"><img class="vista" alt="" src="art/realm-${b.id}.jpg"><canvas class="living model" aria-hidden="true"></canvas><canvas class="living effects" aria-label="${b.form.name}"></canvas><span class="whisper" aria-live="polite">摸摸我</span></button>
 <button class="star" data-do="star" aria-label="摘一颗星星" hidden>★</button>
 </section>`;
}
function interact(action, sceneTap = false, target, before) {
  const stage = root.querySelector(".habitat");
  if (!stage) return;
  if (
    sceneTap &&
    action === "pat" &&
    stage.reaction?.stars >= 0 &&
    stage.reaction.stars < 3
  )
    return;
  const b = stage.buddy,
    star = stage.querySelector(".star");
  const r = (stage.reaction = Companion.response(b, action, stage.reaction));
  stage.player.update(b, action, target, before);
  const bubble = stage.querySelector(".whisper");
  bubble.textContent =
    action === "evolve" ? (target ? "进化回放" : "进化啦！") : r.text;
  bubble.classList.toggle("talking", !!action);
  clearTimeout(stage.clear);
  stage.clear = setTimeout(
    () => {
      bubble.textContent = "摸摸我";
      bubble.classList.remove("talking");
    },
    action === "evolve" ? (before === "feed" ? 7300 : 4100) : 2300,
  );
  star.hidden = r.stars < 0 || r.stars >= 3;
  star.className = "star spot" + r.stars;
  if (!star.hidden) star.focus({ preventScroll: true });
  else if (action === "star")
    stage.querySelector(".greet").focus({ preventScroll: true });
}
let quest,
  lastSpeech = "",
  rewardMessage = "";
function calendar(q) {
  return `<div class="seven">${q.days.map((d) => `<button class="weekday ${d.selected ? "picked" : ""} ${d.today ? "nowday" : ""}" data-do="weekday" data-id="${d.day}" ${d.future ? "disabled" : ""} aria-pressed="${d.selected}" aria-label="${d.day} ${d.count}/${d.total}${d.gift ? " 有奖励可领" : ""}"><span>${d.label}</span><span class="date-num">${d.num}</span><span class="seal ${d.mark} ${d.gift ? "spark" : ""}">${d.mark === "flower" ? "✿" : d.mark === "bud" ? "♥" : d.today ? "✦" : "·"}</span></button>`).join("")}</div>`;
}
function landscape(q) {
  return `<section class="atlas"><div class="quest-head"><b>${Daily.week(day).last ? "本周" : "当周"}奇遇</b><span>${q.steps} 步 · ${q.tip}</span></div>
 <div class="valley"><img class="quest-land" src="art/quest/shanhai.jpg" alt=""><canvas class="traveller" aria-hidden="true"></canvas>
 ${q.nodes.map((n, i) => `<button data-do="node" data-id="${i}" class="stop ${i === q.index ? "here" : ""} ${n.open ? "lit" : "foggy"}" aria-label="${n.name} ${n.open ? "已点亮，查看故事" : "未解锁"}"><span class="stop-name">${n.name}</span></button>`).join("")}</div><div class="tale" aria-live="polite"></div></section>`;
}
let traveller;
function drawTrail(buddy) {
  traveller?.stop();
  if (!quest) return;
  const map = root.querySelector(".atlas");
  const q = quest,
    child = profile;
  traveller = Trail.mount(map.querySelector("canvas"), buddy, q, child, {
    image: () => new Image(),
    path: "art/",
    request: (f) => requestAnimationFrame(f),
    cancel: (n) => cancelAnimationFrame(n),
    reduced: matchMedia("(prefers-reduced-motion: reduce)").matches,
    arrive(i) {
      if (!map.isConnected) return;
      const button = map.querySelectorAll(".stop")[i];
      button.classList.add("discovered");
      map.querySelector(".tale").textContent =
        "已抵达" + q.nodes[i].name + "，点亮地名，听听这里的故事吧！";
    },
  });
}
function speak(stage, q) {
  const message = rewardMessage || q.speech;
  const key = profile + day + message + q.steps;
  if (!message || (!rewardMessage && key === lastSpeech)) return;
  lastSpeech = key;
  rewardMessage = "";
  const el = stage.querySelector(".whisper");
  el.textContent = message;
  el.classList.add("talking");
  stage.clear = setTimeout(() => {
    el.textContent = "摸摸我";
    el.classList.remove("talking");
  }, 3600);
}
let bookState = {};
function showBook(m) {
  const b = (bookState = Daily.taskBook(m, bookState, 8));
  const box = quest.box;
  return (
    calendar(quest) +
    `<div class="quest-head"><b>${m.today ? "今日历练" : "当日历练"}<span class="fraction">${m.count} / ${m.total}</span></b><button class="box-tip treasure ${box.state}" data-do="gift" aria-label="每日宝箱 ${box.hint}"><img class="gift-art" src="art/quest/4.svg" alt="">${box.hint} ›</button></div><div class="task-volume">${
      b.entries.length
        ? `<div class="task-squares">${b.entries
            .map((t) => {
              const revise = t.revise >= 0;
              return `<button class="square-entry is-${t.state} kind-${t.kind} ${revise ? "needs-edit" : ""}" data-do="${revise ? "revise" : ["hanzi", "dictation"].includes(t.id) ? t.id : "new"}" data-id="${escapeHTML(String(revise ? t.revise : t.id))}" aria-label="${escapeHTML(t.name + " " + t.mark + " " + t.detail)}">
 <span class="square-icon">${icon(t.id)}${t.state !== "todo" || revise ? `<span class="status-dot" aria-hidden="true" title="${escapeHTML(t.mark)}"></span>` : ""}</span>
 <span class="square-copy">${escapeHTML(t.title)}</span>
 </button>`;
            })
            .join("")}</div>`
        : `<div class="task-empty">${b.empty}</div>`
    }${b.pageCount > 1 ? `<div class="book-pager"><button data-do="bookPage" data-id="-1" ${!b.page ? "disabled" : ""}>上一页</button><span>${b.page + 1} / ${b.pageCount}</span><button data-do="bookPage" data-id="1" ${b.page + 1 >= b.pageCount ? "disabled" : ""}>下一页</button></div>` : ""}<div class="gift-detail" role="status"></div></div>` +
    landscape(quest)
  );
}
function deck(m) {
  const p = m.pet,
    buddy = m.buddy;
  document.body.style.cssText = buddy.style;
  const study = tab === "study";

  const scene = scenery(buddy);
  const book = tab === "daily" ? showBook(m) : "";
  const team = Companion.pack(profile);
  if (tab === "pet")
    return `<div class="expanse">${scene}<section class="contents">
  <div class="headline"><h2>${buddy.name} <span>${buddy.kind}</span></h2><b>Lv.${p.level} · ${p.mood}</b></div>
  <div class="growth"><progress max="30" value="${p.xp}" aria-label="成长值"></progress><small>${p.xp} / 30</small></div>
  <div class="evo-line"><b>第${buddy.form.stage}阶 · ${buddy.form.name}</b><button data-do="pack">换伙伴 ›</button><button data-do="forms">进化图鉴 ›</button></div>
  <small class="evo-goal">${buddy.goal}</small>
  <div class="friends"><button class="touch" data-do="pat">摸摸头</button><button class="touch" data-do="start">✦ 摘星星</button></div>
  ${team.length ? "" : `<button class="adoption" data-do="adopt" data-id="${buddy.id}">领养${buddy.name} · ${buddy.kind}</button>`}
  <div class="nest">
    <p aria-live="polite">${notice || "喂过 " + p.feeds + " 次灵果，陪玩 " + p.plays + " 次"}</p>
    <div class="care">${p.care.map((a) => `<button class="primary" data-do="care" data-id="${a.id}" ${!Companion.bound(profile) || p.balance < a.cost ? "disabled" : ""}>${icon(a.id === "feed" ? "apple" : "orb")}<b>${a.name}</b><small>${a.cost} 积分</small></button>`).join("")}</div>
    <small>每花 1 积分增加 1 点成长值，满 30 点升级。</small>
  </div>
  <div class="pack-title"><b>我的灵宠</b><span>${team.length} / ${Companion.pets.length}</span></div>
  <small>${team.length ? "点已领养的伙伴切换陪伴，大家共享等级和积分。" : "点画像预览主题，可以领养多只伙伴。"}</small>
  <div class="pet-pick">${Companion.roster(profile)
    .map(
      (b) =>
        `<button class="pet-item ${b.id === buddy.id ? "chosen" : ""}" aria-pressed="${b.id === buddy.id}" data-do="${!team.length ? "preview" : b.owned ? "partner" : "adopt"}" data-id="${b.id}"><img class="portrait" alt="" src="art/${b.id}.jpg">${b.name}<small class="${b.active ? "with-me" : ""}">${!team.length ? b.kind : b.active ? "陪伴中" : b.owned ? "换陪伴" : "＋ 领养"}</small></button>`,
    )
    .join("")}</div>
  </section></div>
  <h2>积分明细 <small>今日 +${p.todayEarned} 分</small></h2>
  <div class="list ledger">
    <div class="totals"><b>获得 ${p.earned}</b><b>已用 ${p.spent}</b><b>结余 ${Math.max(0, p.balance)}</b></div>
    <p>每天每类任务首次完成 +10，需审核的通过后发放，学习首次记录 +10。删除最后一条会扣回奖励。${p.balance < 0 ? "待补回 " + -p.balance + " 分。" : ""}</p>
    ${p.ledger.map((r) => `<article><div>${escapeHTML(r.name)}<small>${r.day}</small></div><b>${r.delta}</b></article>`).join("") || `<p>完成第一项任务，就能给${buddy.name}换颗灵果。</p>`}</div>`;
  if (study)
    return `<div class="expanse">${scene}${studyTools(m, m.school)}</div>`;
  return `<div class="expanse">${scene}
    <section class="contents">
    ${!m.today ? '<div class="headline"><h2>打卡回顾</h2><button data-do="today">回到今天</button></div>' : ""}
    ${m.today && m.revisit ? `<button class="daily-guide" data-do="revisit" data-id="${m.revisit}">${m.revisit} 有打卡待修改<span>去查看 ›</span></button>` : ""}
    </section>
    <div id="task-book" class="book-paper">${book}</div></div>`;
}
root.addEventListener("change", (e) => {
  if (e.target.id !== "unit-picker") return;
  Companion.chooseUnit(
    profile,
    Daily.level(profile),
    Daily.date(),
    Number(e.target.value),
  );
  home();
});
let focusStudy = false;
async function home() {
  if (shelf.blob) {
    URL.revokeObjectURL(shelf.blob);
    shelf.blob = null;
  }
  practice = false;
  const ticket = ++reading;
  try {
    const data = await storage();
    if (ticket !== reading) return;
    const m = Daily.summary(day, profile, data.reverse(), tab);
    quest = tab === "daily" ? Daily.quest(m, data) : null;
    const previous = root.querySelector(".habitat");
    m.buddy = Companion.evolve(Companion.look(profile), m.pet);
    if (tab === "study" && focusStudy) {
      Companion.focusPlan(m);
      focusStudy = false;
    }
    if (tab === "study") m.school = Companion.desk(m);
    records = m.records;
    root.innerHTML = `
 <div class="world world-${tab} ${tab === "study" ? "world-daily" : ""}"><header class="skyline"><b>${icon("logo")}山海成长记</b><button class="parent-entry" data-do="parent">家长中心</button><button class="coin" data-do="tab" data-id="pet"><span class="balance-chip">✦ ${Math.max(0, m.pet.balance)} 积分</span></button></header>
 <div class="switcher ${m.profiles.some((p) => p.name.length > 4) ? "long-profiles" : ""}"><nav class="profiles" aria-label="切换孩子">${m.profiles.map((p) => `<button data-do="child" data-id="${p.id}" aria-pressed="${p.id === profile}">${escapeHTML(p.name)}</button>`).join("")}</nav>
 ${tab === "pet" ? "" : `<button class="when" data-do="date"><span class="calendar-mark" aria-hidden="true"></span>${m.today ? m.label : day} ▾</button>`}
 </div>
 ${deck(m)}
 ${tab === "study" ? "" : "<footer>照片和记录仅保存在本机，清除数据后将丢失</footer>"}
 <div class="dock" role="navigation" aria-label="主导航">${m.menus.map((t) => `<button data-do="tab" data-id="${t.id}" aria-pressed="${tab === t.id}">${icon(t.id)}${t.name}</button>`).join("")}</div></div>`;
    const habitat = root.querySelector(".habitat"),
      canvas = habitat.querySelector(".effects"),
      surface = habitat.querySelector(".model");
    habitat.buddy = m.buddy;
    drawTrail(m.buddy);
    if (quest) speak(habitat, quest);
    else if (m.school)
      speak(habitat, { speech: m.school.speech, steps: m.school.active });
    else lastSpeech = "";
    // Keep the active painting on screen while a care transaction commits.
    if (previous?.buddy?.id === m.buddy.id && previous.player) {
      clearTimeout(previous.clear);
      surface.replaceWith(previous.querySelector(".model"));
      canvas.replaceWith(previous.querySelector(".effects"));
      habitat.player = previous.player;
      habitat.player.update(m.buddy);
      return;
    }
    surface.width = 1000;
    surface.height = 500;
    canvas.width = 1000;
    canvas.height = 500;
    habitat.player = Living.mount(canvas, {
      surface,
      image: () => new Image(),
      path: "art/",
      gone: () => !canvas.isConnected,
      hidden: () =>
        document.hidden ||
        sheet.open ||
        canvas.getBoundingClientRect().bottom < 0,
      reduced: () => matchMedia("(prefers-reduced-motion: reduce)").matches,
      request: (fn) => requestAnimationFrame(fn),
      cancel: (n) => cancelAnimationFrame(n),
    });
    habitat.player.update(m.buddy);
  } catch (err) {
    console.error(err);
    root.textContent = "无法读取记录，请允许浏览器使用本地存储并刷新。";
  }
}
let subjectLesson = false;
let voice;
function lesson() {
  reading++;
  practice = true;
  root.innerHTML =
    '<header class="practice-top"><button data-do="home">‹ 书院</button><b>' +
    escapeHTML(Daily.label(profile)) +
    "</b><small>完成整组后记录</small></header>" +
    (Daily.level(profile) === "preschool"
      ? renderPreschool()
      : subjectLesson
        ? renderGrade3()
        : renderGrade5());
}
const decision = document.querySelector("#decision");
let returnY = 0,
  resolveDecision;
history.scrollRestoration = "manual";
if (history.state?.detail)
  history.replaceState(null, "", location.pathname + location.search);
function openPage(title, body) {
  if (!sheet.open) {
    returnY = scrollY;
    history.pushState({ detail: true }, "", "#detail");
  }
  sheet.open = true;
  root.hidden = true;
  sheet.hidden = false;
  sheet.innerHTML =
    '<header class="dialog-title"><button aria-label="返回" data-do="close">‹</button><b>' +
    title +
    "</b></header>" +
    body;
  window.scrollTo(0, 0);
  sheet.querySelector("button").focus({ preventScroll: true });
}
function leavePage() {
  sheet.cleanup?.();
  sheet.cleanup = null;
  sheet.open = false;
  sheet.hidden = true;
  sheet.replaceChildren();
  root.hidden = false;
  window.scrollTo(0, returnY);
}
sheet.close = () => {
  if (!sheet.open) return;
  leavePage();
  if (history.state?.detail) history.back();
};
function confirmPage(message) {
  if (resolveDecision) return Promise.resolve(false);
  const parent = sheet.open ? sheet : root,
    y = scrollY;
  parent.hidden = true;
  decision.hidden = false;
  decision.innerHTML =
    '<h2>请确认</h2><p></p><button class="primary">确认</button><button class="cancel">取消</button>';
  decision.querySelector("p").textContent = message;
  history.pushState({ detail: true, decision: true }, "", "#confirm");
  window.scrollTo(0, 0);
  return new Promise((resolve) => {
    resolveDecision = (ok) => {
      resolveDecision = null;
      decision.hidden = true;
      parent.hidden = false;
      window.scrollTo(0, y);
      resolve(ok);
    };
    decision.onclick = (e) => {
      if (!e.target.closest("button")) return;
      decision.accepted = e.target.matches(".primary");
      history.back();
    };
  });
}
addEventListener("popstate", () => {
  if (resolveDecision) {
    resolveDecision(!!decision.accepted);
    decision.accepted = false;
    return;
  }
  if (englishRoom && !history.state?.english) return closeEnglish();
  if (sheet.open) leavePage();
  else if (history.state?.detail)
    history.replaceState(null, "", location.pathname + location.search);
});
function pageError(message) {
  const host = sheet.open ? sheet : root;
  let line = host.querySelector(".page-error");
  if (!line) {
    line = document.createElement("p");
    line.className = "page-error";
    line.setAttribute("role", "alert");
    host.prepend(line);
  }
  line.textContent = message;
  line.scrollIntoView({ block: "nearest" });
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
function editor(type, finished, previous = null) {
  const t = task(type);
  if (type === "homework") return schoolPage(previous);
  const fixed = type === "system" || Family.kind(type) === "extra";
  const preset =
    previous?.title ||
    (type === "system"
      ? Daily.mission(day)
      : fixed
        ? t.name
        : finished || t.options[0] || "");
  const review =
    type === "study" ||
    previous ||
    Family.plan(profile, day).review.includes(Family.kind(type));
  openPage(
    escapeHTML(t.name),
    `
 <form class="check-form">${previous ? "<p>修改建议 · " + escapeHTML(previous.note) + "</p>" : ""}<label>${t.writing ? "标题（选填）" : fixed ? "今日任务" : "记录内容"}<input name="title" maxlength="60" ${fixed ? "readonly" : ""} value="${escapeHTML(preset)}" ${t.writing ? "" : "required"}></label>
 ${t.writing ? `<label>${type === "quote" ? "摘抄原文" : "日记正文"}<textarea name="body" maxlength="3000" placeholder="${type === "quote" ? "哪一句话打动了你？" : "今天发生了什么？当时你有什么感受？"}">${escapeHTML(previous?.body || "")}</textarea></label>${type === "quote" ? `<label>出处（选填）<input name="source" maxlength="100" placeholder="书名、作者或页码" value="${escapeHTML(previous?.source || "")}"></label>` : ""}<small>可输入文字或上传手写照片，同一设备上的使用者可查看。</small>` : ""}
 <div class="options">${t.options.map((s) => `<button type="button" data-do="option" aria-pressed="${preset === s}">${escapeHTML(s)}</button>`).join("")}</div>
 ${type === "sport" ? '<label>运动时长（分钟）<input type="number" name="minutes" min="1" max="1440" value="${previous?.minutes||""}" required placeholder="实际运动了几分钟？"></label>' : ""}
 ${type === "house" || t.writing || Family.kind(type) === "extra" ? `<div class="options pick-photo"><label>拍照<input class="photo-input" type="file" accept="image/*" capture="environment"></label><label>从相册选择<input class="photo-input" type="file" accept="image/*"></label></div><img ${previous?.photo ? `src="${previous.photo}"` : "hidden"} class="preview" alt="作业预览"><small>每条记录一张照片，请避开姓名和人脸。</small>` : ""}
 <p role="alert"></p><button class="primary">${review ? "提交家长审核" : "确认打卡"}</button></form>`,
  );
  if (type !== "study") mountWeek(sheet, type, previous?.day || day);
  const form = sheet.querySelector("form"),
    error = form.querySelector('[role="alert"]'),
    submit = form.querySelector(".primary");
  form.querySelector('[name="title"]').addEventListener("input", (e) => {
    for (const button of form.querySelectorAll('[data-do="option"]'))
      button.setAttribute(
        "aria-pressed",
        button.textContent === e.target.value,
      );
  });
  let photo = previous?.photo || "",
    version = 0;

  form.onchange = async (e) => {
    if (!e.target.files?.length) return;
    const v = ++version;
    const preview = form.querySelector(".preview");
    submit.disabled = true;
    const file = e.target.files[0];
    e.target.value = "";
    error.textContent = "正在处理照片…";
    try {
      const url = await compress(file);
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
      let entry = Daily.record(
        profile,
        previous?.day || day,
        type,
        form.elements.title.value,
        form.elements.minutes?.value,
        photo,
        form.elements.body?.value,
        form.elements.source?.value,
        previous,
      );
      if (type === "study") entry = Daily.manual(entry);
      await storage(
        previous ? { replace: entry, expected: "returned" } : entry,
      );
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
document.addEventListener("click", async (e) => {
  if (busy) return;
  const el = e.target.closest("[data-do],[data-act]");
  if (!el) return;
  const { do: action, id, act, v } = el.dataset;
  if (action === "listen") {
    voice?.pause();
    voice = new Audio("audio/" + id + ".mp3");
    voice.play().catch(() => {
      el.textContent = "点我重听";
    });
    return;
  }
  if (act) {
    if (act === "close-game" && Daily.level(profile) === "preschool")
      return home();
    Companion.capture(profile, S, act, v, Daily.date());
    handle(act, v);
    if (act === "switch-sub") {
      Companion.selectField(profile, Companion.field(v));
      Companion.resumeRound(profile, S);
    }
    if (act === "answer" || (act === "next-q" && !S.taskFinished))
      Companion.saveRound(profile, S);
    const done = Daily.completion(profile, S, act);
    if (!subjectLesson && !done) {
      if (act === "switch-mode")
        Companion.restoreActivity(profile, Daily.level(profile), v, S, handle);
      else Companion.saveActivity(profile, Daily.level(profile), S);
    }
    if (done) {
      day = Daily.date();

      busy = true;
      try {
        await storage(
          Daily.courseRecord(
            profile,
            day,
            done,
            Daily.course(profile, done)[1],
            act === "next-q" ? S.correctCount + "/" + S.questions.length : "",
          ),
        );
        focusStudy = true;
        if (act === "next-q") Companion.saveRound(profile, S);
        else Companion.clearActivity(profile, Daily.level(profile), done);
        await home();
        window.scrollTo(0, 0);
      } catch (err) {
        lesson();
        pageError(err.message);
      } finally {
        busy = false;
      }
      return;
    }
    lesson();
    if (["answer", "pick-formula", "step2", "final", "next-step"].includes(act))
      root
        .querySelector(".action-row,.action-row-g5")
        ?.scrollIntoView({ block: "end" });
    if (["next-q", "next-formula", "switch-sub"].includes(act))
      window.scrollTo(0, 0);
    return;
  }
  switch (action) {
    case "weekday":
      if (id <= Daily.date()) day = id;
      break;
    case "node": {
      const n = quest.nodes[Number(id)],
        t = root.querySelector(".tale");
      traveller?.tap(Number(id));
      el.classList.remove("discovered");
      t.textContent = t.dataset.active === id ? "" : n.name + " · " + n.story;
      t.dataset.active = t.textContent ? id : "";
      if (t.textContent)
        root.querySelector(".atlas").scrollIntoView({ block: "nearest" });
      return;
    }
    case "gift": {
      const detail = root.querySelector(".gift-detail");
      if (!quest.box.prize) {
        detail.textContent = detail.textContent
          ? ""
          : quest.box.tiers
              .map(
                (t) =>
                  t.need +
                  " 项 " +
                  (t.claimed ? "已领" : "+" + t.value + " 分"),
              )
              .join("　");
        if (detail.textContent) detail.scrollIntoView({ block: "nearest" });
        return;
      }
      busy = true;
      try {
        const before = await storage({ gift: true });
        if (!before) {
          await home();
          return;
        }
        rewardMessage = "宝箱打开啦！积分 +" + before;
        await home();
        root.querySelector(".treasure")?.classList.add("opening");
        const tip = root.querySelector(".gift-detail");
        tip.textContent = "✦ 已领取 " + before + " 积分，去给灵宠换颗灵果吧！";
        tip.scrollIntoView({ block: "nearest" });
        setTimeout(() => (tip.textContent = ""), 3600);
      } catch {
        detail.textContent = "领取失败，请刷新后重试";
      } finally {
        busy = false;
      }
      return;
    }
    case "bookPage":
      bookState.page = Math.max(
        0,
        Math.min(bookState.pageCount - 1, bookState.page + Number(id)),
      );
      return home();
    case "tab":
      focusStudy = true;
      notice = "";
      tab = id;
      day = Daily.date();
      window.scrollTo(0, 0);
      break;
    case "replay": {
      const panel = root.querySelector(".habitat"),
        target = Number(id);
      if (target > 1 && panel?.buddy.forms[target - 1]?.unlocked) {
        sheet.close();
        panel.scrollIntoView({ block: "nearest" });
        interact("evolve", false, target);
      }
      return;
    }
    case "pack":
      root.querySelector(".pack-title")?.scrollIntoView({block:"center"})
      return
    case "forms": {
      const b = root.querySelector(".habitat").buddy;
      openPage(
        b.name + "的进化图鉴",
        `<section class="evo-book"><b>已解锁 ${b.form.stage} / 6 阶</b><p>${b.goal}</p>${b.forms.map((f) => `<article class="evo-card ${b.form === f ? "now" : ""}"><div class="stage-art"><img src="art/${f.image}.jpg" alt="${f.name}"><canvas width="400" height="200"></canvas><span>${f.title}</span></div><div><b>Lv.${f.level} · ${f.name}</b><small>${b.form === f ? "当前形态" : f.unlocked ? "已解锁" : "未解锁"} · ${f.move}</small>${f.unlocked && f.stage > 1 ? `<button class="replay" data-do="replay" data-id="${f.stage}">▷ 回放进化</button>` : ""}</div></article>`).join("")}</section>`,
      );
      sheet.querySelectorAll(".stage-art canvas").forEach((canvas, i) => {
        const f = b.forms[i],
          img = canvas.previousElementSibling;
        const render = () => {
          const c = canvas.getContext("2d"),
            frames = [];
          frames[i] = img;
          Living.frame(
            c,
            400,
            200,
            b.id,
            f.stage,
            0,
            "",
            9,
            f.stage,
            f.name,
            b.stars,
          );
          c.save();
          c.globalCompositeOperation = "destination-over";
          Portrait.fallback(c, 400, 200, frames, b.id, f.stage, 0, "", 9, null);
          c.restore();
          img.style.opacity = 0;
        };
        if (img.naturalWidth) render();
        else img.onload = render;
      });
      sheet.scrollTop = 0;
      return;
    }
    case "start":
    case "star":
    case "pat":
      interact(action, el.classList.contains("greet"));
      if (action !== "star" && el.closest(".friends"))
        root.querySelector(".habitat").scrollIntoView({ block: "nearest" });
      return;
    case "preview":
      Companion.preview(profile, id);
      await home();
      window.scrollTo(0, 0);
      return;
    case "partner":
    case "adopt": {
      const owner = profile,
        active = Companion.bound(owner)?.id,
        b = Companion.pets.find((x) => x.id === id);
      if (!b || id === active) return;
      if (
        action === "adopt" &&
        !(await confirmPage(
          Daily.label(owner) +
            " · 领养" +
            b.name +
            "（" +
            b.kind +
            "）并让它陪伴你？已有伙伴都会留下，等级和积分不变。",
        ))
      )
        return;
      if (
        owner !== profile ||
        !Companion.accompany(owner, active, id, action === "adopt")
      )
        return;
      notice = b.name + "来陪你啦！";
      await home();
      window.scrollTo(0, 0);
      return;
    }
    case "studyLog":
      openPage(
        "学习记录",
        "<p class='course-meta'>同一学习项目每天计一次，自主学习需家长审核。</p>",
      );
      return mountWeek(sheet, "study", day);
    case "revise-upper":
      return upperPage();
    case "resume":
      return shelfAction("resume", id);
    case "field":
      Companion.selectField(profile, id);
      break;
    case "theme":
    case "shelf":
    case "shelf-back":
    case "subject":
    case "term":
    case "status":
    case "chapter":
    case "attempt":
    case "due":
    case "advance":
    case "source-clip":
    case "back-video":
    case "seek":
    case "speed":
    case "reload-film":
    case "replay-film":
    case "save-book":
      return shelfAction(action, id);
    case "care":
      if (!Companion.bound(profile)) return;
      busy = true;
      try {
        const before = root.querySelector(".habitat").buddy.form.stage;
        await storage({ care: id });
        notice = "";
        await home();
        const evolved =
          root.querySelector(".habitat")?.buddy.form.stage > before;
        interact(evolved ? "evolve" : id, false, undefined, id);
        root.querySelector(".habitat")?.scrollIntoView({ block: "nearest" });
        return;
      } catch (err) {
        notice = err.message;
      } finally {
        busy = false;
      }
      break;
    case "child":
      focusStudy = true;
      notice = "";
      profile = id;
      try {
        localStorage.setItem("kids-learning-child", id);
      } catch {}
      break;
    case "revisit":
      day = id;
      break;
    case "today":
      day = Daily.date();
      break;
    case "date":
      openPage(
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
    case "parent":
      return parentGate();
    case "revise":
      return editor(records[id].type, false, records[id]);
    case "new":
      if (day !== Daily.date()) {
        openPage(escapeHTML(task(id).name), "");
        return mountWeek(sheet, id, day);
      }
      return editor(id, false);
    case "close":
      return sheet.close();
    case "tutorial":
      shelf.subject = "英语";
      return shelfAction("shelf", "books");
    case "follow":
      return openEnglish("read", id === undefined ? undefined : Number(id));
    case "hanzi":
      if (day !== Daily.date()) {
        openPage("打卡记录", "");
        return mountWeek(sheet, action, day);
      }
      return openHan();
    case "ear":
    case "dictation":
      if (day !== Daily.date()) {
        openPage("打卡记录", "");
        return mountWeek(sheet, action, day);
      }
      return openEnglish(action === "ear" ? "ear" : "course");
    case "model":
      if (shelf.q?.subject !== "英语" || !shelf.q.clip) return;
      root.querySelector("video")?.pause();
      voice?.pause();
      voice = new Audio(
        "speech/lesson-" + (shelf.q.media || shelf.q.clip) + ".mp3",
      );
      voice.playbackRate = Number(id);
      voice.play().catch(() => (el.textContent = "播放失败，点此重试"));
      return;
    case "wordReplay":
      if (
        !/^(w-[A-Za-z]+|s-[a-z0-9]+|han-[a-f0-9]{10}|kid-[a-z0-9]+)$/.test(id)
      )
        return;
      voice?.pause();
      voice = new Audio("speech/" + id + ".mp3");
      voice.play().catch(() => (el.textContent = "播放失败，点此重试"));
      return;
    case "lesson":
      Companion.selectField(profile, Companion.field(id));
      subjectLesson = Daily.isSubject(profile, id);
      tab = "study";
      Daily.start(profile, id, S, handle);
      if (subjectLesson) Companion.resumeRound(profile, S);
      else
        Companion.restoreActivity(profile, Daily.level(profile), id, S, handle);
      window.scrollTo(0, 0);
      return lesson();
    case "game-done":
      if (!S.gameReady) return;
      return saveCourse(S.currentGame, S.gameTitle);
    case "option":
      sheet.querySelector("[name=title]").value = el.textContent;
      sheet.querySelector("[name=title]").dispatchEvent(new Event("input"));
      return;
    case "home":
      day = Daily.date();
      break;
  }
  home();
});
async function saveCourse(id, title) {
  if (busy) return;
  busy = true;
  try {
    day = Daily.date();
    await storage(Daily.courseRecord(profile, day, id, title));
    focusStudy = true;
    Companion.clearActivity(profile, Daily.level(profile), id);
    if (shelf.q?.clip && id === "clip-" + shelf.q.clip)
      Companion.markClip(
        profile,
        Daily.level(profile),
        shelf.q,
        shelf.watch,
        true,
      );
    await home();
    window.scrollTo(0, 0);
  } catch (err) {
    pageError(err.message);
  } finally {
    busy = false;
  }
}
let lastDay = day;
setInterval(() => {
  if (lastDay !== Daily.date() && !practice && !sheet.open) {
    if (day === lastDay) day = Daily.date();
    lastDay = Daily.date();
    home();
  }
}, 10000);
home();
