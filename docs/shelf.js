const shelf = {
  mode: "",
  term: "上册",
  subject: "语文",
  mastered: false,
  q: null,
  pick: -1,
};
function studyTools(p) {
  const n = Companion.entries(p).filter((t) => !t.mastered).length;
  return `<div class="study-tools">${p === "preschool" ? "" : '<button data-do="shelf" data-id="books">课本讲解　›</button>'}<button data-do="shelf" data-id="errors">错题本 · ${n} 题　›</button></div>`;
}
function showShelf() {
  practice = true;
  reading++;
  const { mode, term, subject, mastered, q, pick } = shelf;
  const errors = mode === "errors";
  const rows = Companion.list(profile, mode, term, subject, mastered);
  const filters = (name, values, active) =>
    `<div class="filters">${values.map((v) => `<button data-do="${name}" data-id="${v}" aria-pressed="${active === v}">${v}</button>`).join("")}</div>`;
  const text = escapeHTML;
  let html = `<header><button data-do="shelf-back">‹ ${q ? "目录" : "书院"}</button><b>${Daily.profiles[profile]} · ${errors ? "错题本" : "课本讲解"}</b></header>`;
  if (!q) {
    html += errors
      ? filters("status", ["待复习", "已掌握"], mastered ? "已掌握" : "待复习")
      : filters("term", ["上册", "下册"], term) +
        filters("subject", Companion.subjects, subject) +
        `<p class="booknote">${rows[0].edition} · 常见知识点原创讲练</p>`;
    html +=
      rows
        .map(
          (r, i) =>
            `<button class="entry-card" data-do="chapter" data-id="${i}"><small>${errors ? text(r.subject) + " · " + text(r.day) + " · 错 " + r.times + " 次" : "第 " + (i + 1) + " 讲"}</small><strong>${text(errors ? r.stem : r.topic)}　›</strong></button>`,
        )
        .join("") ||
      `<p class="guide">${mastered ? "重做答对的题会出现在这里。" : "暂无待复习的错题，去书院练一练吧。"}</p>`;
    if (!errors)
      html += `<a class="source" href="${Companion.platform}" target="_blank" rel="noopener noreferrer">国家中小学智慧教育平台 · 同步课堂 ↗</a>`;
  } else {
    if (!errors)
      html += `<small>${q.edition} · ${q.subject}${q.term}</small><h2>${q.topic}</h2><div class="guide">${q.guide}</div><div class="worked"><strong>一起读例子</strong>${q.example}</div>`;
    html += `<div class="worked"><strong>${errors ? "再试一次" : "随堂练习"}</strong>${text(q.stem)}
  ${q.options.map((o, i) => `<button class="bookopt ${pick < 0 ? "" : i === q.answer ? "right" : i === pick ? "wrong" : ""}" data-do="attempt" data-id="${i}" ${pick < 0 ? "" : "disabled"}>${text(String(o))}</button>`).join("")}</div>`;
    if (pick >= 0)
      html += `<div class="explain" role="status"><strong>${pick === q.answer ? (errors ? "已掌握" : "答对了") : "已收进错题本"} · ${text(String(q.options[q.answer]))}</strong>${errors ? "上次选了 " + text(q.choice) + "。" : ""}${text(q.why)}</div><button class="bookopt right" data-do="${errors ? "shelf-back" : "save-book"}">${errors ? "返回错题本" : "记录本次学习"}</button>`;
  }
  root.innerHTML = '<section class="shelf">' + html + "</section>";
  if (pick >= 0)
    root
      .querySelector(".shelf")
      .lastElementChild.scrollIntoView({ block: "nearest" });
  else window.scrollTo(0, 0);
}
function shelfAction(action, id) {
  const s = shelf;
  switch (action) {
    case "shelf":
      Object.assign(s, { mode: id, mastered: false, q: null, pick: -1 });
      break;
    case "shelf-back":
      if (!s.q) return home();
      s.q = null;
      s.pick = -1;
      break;
    case "term":
    case "subject":
      s[action] = id;
      break;
    case "status":
      s.mastered = id === "已掌握";
      break;
    case "chapter":
      s.q = Companion.list(profile, s.mode, s.term, s.subject, s.mastered)[
        Number(id)
      ];
      s.pick = -1;
      break;
    case "attempt":
      if (s.pick !== -1) return;
      s.pick = Number(id);
      if (s.mode === "errors")
        Companion.retry(profile, s.q, s.pick, Daily.date());
      else if (s.pick !== s.q.answer)
        Companion.miss(profile, s.q, s.q.options[s.pick], Daily.date());
      break;
    case "save-book":
      day = Daily.date();
      return editor("study", s.q.subject + " · " + s.q.topic);
  }
  showShelf();
}
