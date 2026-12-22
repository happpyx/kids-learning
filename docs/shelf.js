const shelf = {
  mode: "",
  search: "",
  term: "上册",
  subject: "语文",
  mastered: false,
  q: null,
  pick: -1,
};
function studyTools(m, school) {
  const { active, next, links, pending } = school;
  const attrs = (t) =>
    `data-do="${t.action}" ${t.action === "follow" ? "" : 'data-id="' + t.id + '"'}`;
  return `<section class="campus">
 <div class="desk-row"><b>昆仑书院</b><span>${m.today ? "今日学习" : "当日学习"}　<strong>${m.completed} / ${m.goal}</strong></span></div>
 <div class="study-fields">${school.subjects.map((v) => `<button class="field-tab ${v === active ? "current" : ""}" data-do="field" data-id="${v}" aria-pressed="${v === active}">${v}</button>`).join("")}</div>
 ${m.today && next ? `<button class="continue-card" ${attrs(next)}><span class="course-info"><span class="course-meta">${escapeHTML(next.meta)}</span><b class="course-name">${escapeHTML(next.title)}</b>${next.percent ? `<span class="watch-track" aria-label="进度 ${Math.round(next.percent)}%"><span class="watch-fill" style="width:${next.percent}%"></span></span>` : ""}</span><span class="begin-course">${next.cta} ›</span></button>` : ""}
 <div class="task-squares">${links.map((t) => `<button class="square-entry kind-${t.kind} ${t.done ? "is-done" : ""}" ${attrs(t)} ${m.today ? "" : "disabled"} aria-label="${t.name}${t.done ? "，已完成" : ""}"><span class="square-icon">${icon(t.icon)}${t.done ? '<span class="status-dot"></span>' : ""}</span>${t.name}</button>`).join("")}</div>
 <div class="desk-row"><b>学习足迹</b><button data-do="studyLog">学习记录　›</button></div>
 <div class="desk-links">${m.today ? `<button data-do="shelf" data-id="errors">错题本${pending ? ` <strong>复习 ${pending} 题</strong>` : ""}</button>${m.level === "grade5" ? '<button data-do="lesson" data-id="rotate">本周安排</button>' : ""}<button data-do="new" data-id="study">自主学习</button>` : '<button data-do="today">回到今天 ›</button>'}</div></section>`;
}
function showShelf() {
  practice = true;
  reading++;
  const { mode, term, subject, mastered, q, pick } = shelf;
  const errors = mode === "errors";
  const rows = Companion.list(profile, mode, term, subject, mastered);
  const themes = errors
    ? []
    : [...new Set(rows.map(Companion.theme).filter(Boolean))];
  const filters = (name, values, active) =>
    `<div class="filters ${name}">${values.map((v) => `<button data-do="${name}" data-id="${v}" aria-pressed="${active === v}">${v}</button>`).join("")}</div>`;
  const text = escapeHTML;
  let html = `<header><button data-do="shelf-back">‹ ${q ? "目录" : "书院"}</button><b>${text(Daily.label(profile))} · ${errors ? "错题本" : "课本讲解"}</b></header>`;
  if (!q) {
    html += errors
      ? filters("status", ["待复习", "已掌握"], mastered ? "已掌握" : "待复习")
      : filters("term", ["上册", "下册"], term) +
        filters("subject", Companion.subjects, subject) +
        (themes.length
          ? filters("theme", ["全部", ...themes], shelf.theme)
          : "") +
        `<p class="booknote">${rows[0].edition} · 共 <span class="hits">${rows.length}</span> 讲 · 配音微课</p><input type="search" class="findlesson" placeholder="搜索当前范围内的课名或知识点" aria-label="搜索本册课名或知识点" value="${text(shelf.search)}"><p hidden class="nomatch">没有找到，试试更短的关键词。</p>`;
    html +=
      rows
        .map(
          (r, i) =>
            `<button class="entry-card" data-do="chapter" data-id="${i}"><small>${errors ? text(r.subject) + " · " + text(r.day) + " · 错 " + r.times + " 次 · " + Companion.progress(r, Daily.date()) : r.extra ? "拓展练习" : r.variant ? "其他版次选文" : "第 " + (i + 1) + " 讲" + (Companion.theme(r) ? " · " + Companion.theme(r) : "")}</small><strong>${text(errors ? r.stem : r.topic)}　›</strong></button>`,
        )
        .join("") ||
      `<p class="guide">${mastered ? "订正后再完成 5 次间隔复习，就能掌握这道题。" : "暂无待复习的错题，去书院练一练吧。"}</p>`;
    if (!errors && subject !== "英语")
      html += `<a class="source" href="${Companion.platform}" target="_blank" rel="noopener noreferrer">国家中小学智慧教育平台 · 同步课堂 ↗</a>`;
  } else {
    if (!errors)
      html += `<small>${q.edition} · ${q.subject}${q.term}</small><h2>${q.topic}</h2><video class="micro" aria-label="${q.topic}讲解" controls playsinline preload="metadata" src="clips/${q.clip}.mp4"></video><small>原创配音微课 · 配合手边课本阅读</small><div class="guide"><strong>抓住重点</strong>${q.guide}</div><div class="worked"><strong>一起读例子</strong>${q.example}${q.subject === "英语" ? `<div class="soundbar"><button class="sound-main" data-do="model" data-id="1">▶ 例句跟读</button><button data-do="model" data-id="0.75">慢速 0.75×</button></div>` : ""}</div><div class="guide"><strong>动手练一练</strong>${q.task}</div>`;
    const link = English.related(q);
    if (!errors && link)
      html += `<button class="daily-guide" data-do="follow" data-id="${link.index}">相关跟读 · ${link.title}<span>去练习 ›</span></button>`;
    html += `<div class="worked"><strong>${errors ? "再试一次" : "随堂练习"}</strong>${text(q.stem)}${q.sound ? `<button class="listen" data-do="wordReplay" data-id="${text(q.sound)}">▶ 再听单词</button>` : ""}
  ${q.options.map((o, i) => `<button class="bookopt ${pick < 0 ? "" : i === q.answer ? "right" : i === pick ? "wrong" : ""}" data-do="attempt" data-id="${i}" ${pick < 0 ? "" : "disabled"}>${text(String(o))}</button>`).join("")}</div>`;
    if (pick >= 0)
      html += `<div class="explain" role="status"><strong>${pick === q.answer ? (errors ? shelf.feedback : "答对了") : "已收进错题本"} · ${text(String(q.options[q.answer]))}</strong>${errors ? "上次选了 " + text(q.choice) + "。" : ""}${text(q.why)}</div><button class="bookopt right" data-do="${errors ? "shelf-back" : "save-book"}" ${!errors && !shelf.watched ? "disabled" : ""}>${errors ? "返回错题本" : shelf.watched ? "记录本次学习" : "请先看完微课（至少 90%）"}</button>`;
  }
  const playing = pick >= 0 && root.querySelector("video.micro");
  if (playing) playing.pause();
  root.innerHTML = '<section class="shelf">' + html + "</section>";
  const input = root.querySelector(".findlesson");
  if (input) {
    input.oninput = () => {
      shelf.search = input.value;
      const key = input.value.trim().toLowerCase();
      let hits = 0;
      root.querySelectorAll(".entry-card").forEach((el, i) => {
        const r = rows[i];
        el.hidden =
          (shelf.theme !== "全部" && Companion.theme(r) !== shelf.theme) ||
          !(Companion.theme(r) + r.topic + r.guide + r.example)
            .toLowerCase()
            .includes(key);
        if (!el.hidden) hits++;
      });
      root.querySelector(".hits").textContent = String(hits);
      root.querySelector(".nomatch").hidden = hits > 0;
    };
    input.oninput();
  }
  if (playing && root.querySelector("video.micro"))
    root.querySelector("video.micro").replaceWith(playing);
  const movie = root.querySelector("video.micro");
  if (movie && !playing && shelf.watch.position > 0) {
    const at = shelf.watch.position;
    movie.onloadedmetadata = () => {
      if (at < movie.duration - 0.4) movie.currentTime = at;
    };
  }
  if (movie)
    movie.ontimeupdate = () => {
      if (shelf.q !== q || !movie.isConnected) return;
      if (
        Companion.tickClip(
          profile,
          Daily.level(profile),
          q,
          shelf.watch,
          movie.currentTime,
          movie.duration,
        ) &&
        !shelf.watched
      ) {
        shelf.watched = true;
        const save = root.querySelector('[data-do="save-book"]');
        if (save) {
          save.disabled = false;
          save.textContent = "记录本次学习";
        }
      }
    };
  if (movie) movie.onplay = () => voice?.pause();
  if (pick >= 0)
    root
      .querySelector(".shelf")
      .lastElementChild.scrollIntoView({ block: "nearest" });
  else window.scrollTo(0, 0);
}
function shelfAction(action, id) {
  const s = shelf;
  voice?.pause();
  switch (action) {
    case "resume":
    case "shelf":
      Object.assign(s, {
        mode: action === "resume" ? "books" : id,
        term:
          Companion.bookmark(
            profile,
            Daily.level(profile),
            Companion.activeField(profile),
          )?.term || "上册",
        theme: "全部",
        subject: Companion.activeField(profile),
        search: "",
        mastered: false,
        q: null,
        pick: -1,
      });
      if (action === "resume") {
        const index = Companion.list(
          profile,
          "books",
          s.term,
          s.subject,
          false,
        ).findIndex((q) => q.clip === id);
        if (index >= 0) return shelfAction("chapter", String(index));
      }
      break;
    case "shelf-back":
      if (!s.q) return home();
      s.q = null;
      s.pick = -1;
      break;
    case "theme":
    case "term":
    case "subject":
      s.search = "";
      if (action !== "theme") s.theme = "全部";
      if (action === "subject") Companion.selectField(profile, id);
      s[action] = id;
      break;
    case "status":
      s.mastered = id === "已掌握";
      break;
    case "chapter":
      s.q = Companion.shuffle(
        Companion.list(profile, s.mode, s.term, s.subject, s.mastered)[
          Number(id)
        ],
      );
      s.watch =
        s.mode === "errors"
          ? {}
          : Companion.openClip(profile, Daily.level(profile), s.q);
      s.watched = !!s.watch.watched;
      s.pick = -1;
      break;
    case "attempt":
      if (s.pick !== -1) return;
      s.pick = Number(id);
      if (s.mode === "errors")
        shelf.feedback = Companion.retry(profile, s.q, s.pick, Daily.date());
      else if (s.pick !== s.q.answer)
        Companion.miss(profile, s.q, s.q.options[s.pick], Daily.date());
      break;
    case "save-book":
      if (s.pick < 0 || !s.watched) return;
      return saveCourse("clip-" + s.q.clip, s.q.subject + " · " + s.q.topic);
  }
  showShelf();
}
