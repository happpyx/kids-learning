const shelf = {
  mode: "",
  search: "",
  term: "上册",
  subject: "语文",
  mastered: false,
  q: null,
  pick: -1,
};
function studyTools(m, { subjects, active, tip }) {
  const primary = m.level !== "preschool";
  return `<div class="fields">${subjects.map((v) => `<button data-do="field" data-id="${v}" aria-pressed="${active === v}">${v}</button>`).join("")}</div>
${
  m.today
    ? `<p class="field-tip">${tip}</p>
${active === "英语" ? `<button class="ear-entry" data-do="ear">♫　英语磨耳朵<span>${m.listening ? "已听完 ✓" : "情景连听　›"}</span></button><div class="study-tools"><button data-do="follow">单词跟读 · 听写</button>${primary ? '<button data-do="tutorial">英语微课　›</button>' : ""}</div>` : primary ? `<button class="daily-guide" data-do="shelf" data-id="books">${active}课本讲解<span>${active === "语文" ? "按主题读课文" : "按知识点学习"} ›</span></button>` : ""}`
    : ""
}`;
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
  if (movie)
    movie.ontimeupdate = () => {
      if (shelf.q !== q || shelf.watched) return;
      if (Companion.watch(shelf.watch, movie.currentTime, movie.duration)) {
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
    case "shelf":
      Object.assign(s, {
        mode: id,
        theme: "全部",
        subject: Companion.activeField(profile),
        search: "",
        mastered: false,
        q: null,
        pick: -1,
      });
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
      s.watch = {};
      s.watched = false;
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
