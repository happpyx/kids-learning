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
 ${m.today && m.level !== "preschool" ? `<button class="upper-door" data-do="revise-upper"><img src="art/learn-reading.svg" alt=""><span>上册 · 15 天复习</span><small>${Fortnight.plan(Companion, Daily, m.profile).label} ›</small></button>` : ""}
 <div class="study-fields">${school.subjects.map((v) => `<button class="field-tab ${v === active ? "current" : ""}" data-do="field" data-id="${v}" aria-pressed="${v === active}">${v}${school.flags[v] ? `<span class="study-flag">${school.flags[v]}</span>` : ""}</button>`).join("")}</div>
 ${m.today && next ? `<button class="continue-card" ${attrs(next)}><span class="course-info"><span class="course-meta">${escapeHTML(next.meta)}</span><b class="course-name">${escapeHTML(next.title)}</b>${next.percent ? `<span class="watch-track" aria-label="进度 ${Math.round(next.percent)}%"><span class="watch-fill" style="width:${next.percent}%"></span></span>` : ""}</span><span class="begin-course">${next.cta} ›</span></button>` : ""}
 ${m.today && school.unitTitle ? `<label class="unit-note">跟读 · 听写 · 磨耳朵<select aria-label="同步英语单元" id="unit-picker">${school.unitTitles.map((t, i) => `<option value="${i}" ${i === school.unitIndex ? "selected" : ""}>${safe(t)}</option>`).join("")}</select></label>` : ""}
 <div class="task-squares">${links.map((t) => `<button class="square-entry kind-${t.kind} ${t.done ? "is-done" : ""}" ${attrs(t)} ${m.today ? "" : "disabled"} aria-label="${t.name}${t.done ? "，已完成" : ""}"><span class="square-icon">${icon(t.icon)}${t.done ? '<span class="status-dot"></span>' : ""}</span>${t.name}</button>`).join("")}</div>
 <div class="desk-row"><b>学习足迹</b><button data-do="studyLog">学习记录　›</button></div>
 <div class="desk-links">${m.today ? `<button data-do="shelf" data-id="errors">错题本${pending ? ` <strong>复习 ${pending} 题</strong>` : ""}</button>${m.level === "grade5" ? '<button data-do="lesson" data-id="rotate">本周安排</button>' : ""}<button data-do="new" data-id="study">自主学习</button>` : '<button data-do="today">回到今天 ›</button>'}</div>${school.accuracy ? `<div class="study-stats">${safe(school.accuracy)}</div>` : ""}</section>`;
}
const safe = (v) => escapeHTML(v);
function shelfRows() {
  const s = shelf;
  return Companion.list(profile, s.mode, s.term, s.subject, s.mastered);
}
function showShelf() {
  if (shelf.blob) {
    URL.revokeObjectURL(shelf.blob);
    shelf.blob = null;
  }
  practice = true;
  reading++;
  const s = shelf,
    errors = s.mode === "errors",
    kids = s.mode === "buds" || s.mode.startsWith("lab-"),
    day = Daily.date(),
    p = profile;
  const title = errors
    ? "错题本"
    : kids
      ? Companion.labs[s.mode.slice(4)]?.[0] || Workshop.kidsName(s.subject)
      : "课本讲解";
  const header = `<header class="reader-head"><button data-do="shelf-back">‹ ${s.run && !kids ? "目录" : "书院"}</button><b>${safe(Daily.label(p))} · ${title}</b></header>`;
  root.innerHTML = `<section class="shelf reader">${header}<div class="reader-body"></div></section>`;
  const body = root.querySelector(".reader-body");
  window.scrollTo(0, 0);
  if (s.run) {
    if (!kids && !errors) {
      const q = s.base;
      if (q.reading)
        body.innerHTML = `<div class="r-meta">${safe(q.edition)} · ${q.section} · 导读练习</div><h2 class="r-title">${safe(q.topic)}</h2><div class="r-note" style="white-space:pre-line">${safe(s.run.state().q.guide)}</div>${q.unit != null ? `<button class="r-link" data-do="follow" data-id="${q.unit}">单词跟读 ›</button>` : ""}`;
      else film(body, q);
      if (q.subject === "语文") mountHan(body, q, p);
    }
    body.insertAdjacentHTML("beforeend", '<div class="challenge"></div>');
    renderAnswer();
    if (s.watch?.watched && !body.querySelector(".han"))
      body.querySelector(".challenge").scrollIntoView({ block: "nearest" });
    return;
  }
  const rows = shelfRows(),
    due = Companion.due(p, day);
  const filter = (key, values, current) =>
    `<div class="r-filter ${key}">${values.map((v) => `<button data-do="${key}" data-id="${safe(v)}" class="chip ${v === current ? "on" : ""}" aria-pressed="${v === current}">${safe(v)}</button>`).join("")}</div>`;
  if (errors) {
    body.innerHTML =
      filter("status", ["待复习", "已掌握"], s.mastered ? "已掌握" : "待复习") +
      (due && !s.mastered
        ? `<button class="today-review" data-do="due">今天复习 ${due} 题 <span>开始订正 ›</span></button>`
        : "") +
      `<div class="r-list">${rows.map((q, i) => `<button class="entry-card" data-do="chapter" data-id="${i}"><span class="r-copy"><span class="r-meta">${safe(q.subject)} · 错 ${q.times} 次 · ${safe(Companion.progress(q, day))}</span><b>${safe(q.stem)}</b></span><span>›</span></button>`).join("") || '<p class="r-empty">' + (s.mastered ? "订正后，再完成 5 次间隔复习。" : "暂时没有错题，去书院学新知识吧！") + "</p>"}</div>`;
    return;
  }
  const items = Workshop.catalog(Companion, p, Daily.level(p), rows);
  const topics = [...new Set(items.map((x) => x.theme).filter(Boolean))];
  body.innerHTML =
    filter("subject", Companion.subjects, s.subject) +
    `<div class="r-line">${filter("term", ["上册", "下册"], s.term)}<span class="r-meta">${safe(items[0].edition)}</span></div>
 <p class="r-meta">${items[0].revised ? "2026 在用参考目录 · 以学校课本为准" : "原有课程 · 家长中心可切换 2026 目录"}</p>
 <input class="findlesson" type="search" placeholder="搜索课名或知识点" aria-label="搜索课名或知识点" value="${safe(s.search)}">
 ${topics.length ? filter("theme", ["全部", ...topics], s.theme) : ""}
 <div class="r-line r-meta"><span>共 <b class="hits"></b> 讲</span><span>本册已学 ${items.filter((r) => r.status === "已学完").length} / ${items.length}</span></div>
 <div class="r-list">${items.map((r, i) => `<button class="entry-card" data-do="chapter" data-id="${i}"><span class="r-number ${r.status ? "on" : ""}">${r.status === "已学完" ? "✓" : String(i + 1).padStart(2, "0")}</span><span class="r-copy"><b>${safe(r.topic)}</b><span class="r-meta">${r.theme ? safe(r.theme) + " · " : ""}${r.reading ? "" : "▶ "}${r.duration}</span></span><span class="r-label">${r.status || "›"}</span></button>`).join("")}</div>
 <p class="nomatch r-empty" hidden>换个关键词，或选择其他主题试试。</p>${s.subject === "英语" ? "" : `<a class="source" target="_blank" rel="noopener noreferrer" href="${Companion.platform}">国家中小学智慧教育平台 · 同步课堂 ↗</a>`}`;
  const input = body.querySelector("input");
  input.oninput = () => {
    s.search = input.value;
    let count = 0;
    body.querySelectorAll(".entry-card").forEach((el, i) => {
      const r = items[i];
      el.hidden =
        (s.theme !== "全部" && s.theme !== r.theme) ||
        !(r.theme + r.topic + r.guide + r.example)
          .toLowerCase()
          .includes(s.search.trim().toLowerCase());
      if (!el.hidden) count++;
    });
    body.querySelector(".hits").textContent = count;
    body.querySelector(".nomatch").hidden = !!count;
  };
  input.oninput();
  body
    .querySelector(".theme .on")
    ?.scrollIntoView({ inline: "nearest", block: "nearest" });
  if (s.scroll) window.scrollTo(0, s.scroll);
}
function film(body, q) {
  const s = shelf,
    w = s.watch,
    steps = Workshop.sections(q),
    player = English.related(q);
  body.innerHTML = `<div class="r-meta">${q.edition} · ${q.subject}${q.term}</div><h2 class="r-title">${safe(q.topic)}</h2>
 <video class="micro" controls playsinline preload="metadata" aria-label="${safe(q.topic)}讲解" src="clips/${q.media || q.clip}.mp4"></video>
 <div class="r-line"><span class="r-meta" id="seen"></span><button class="r-link" data-do="replay-film">从头看</button><button class="r-link" data-do="speed">1× 倍速</button></div>
 <div class="r-filter cue">${steps.map((x, i) => `<button class="chip" data-do="seek" data-id="${i}">${x.name} <span>${x.stamp}</span></button>`).join("")}</div>
 <div class="r-note" id="narration"></div>
 ${q.subject === "英语" ? `<div class="r-line"><button class="r-link" data-do="model" data-id="1">▶ 例句跟读</button><button class="r-link" data-do="model" data-id="0.75">慢速 0.75×</button>${player ? `<button class="r-link" data-do="follow" data-id="${player.index}">单词跟读 ›</button>` : ""}</div>` : ""}
 <div class="r-fail" hidden>视频未能加载。<button class="r-link" data-do="reload-film">重新加载</button></div>`;
  const video = body.querySelector("video"),
    buttons = body.querySelectorAll(".cue .chip");
  function update(t) {
    const i = Workshop.segment(q.media || q.clip, t);
    buttons.forEach((b, k) => b.classList.toggle("on", i === k));
    body.querySelector("#narration").textContent = steps[i].body;
    body.querySelector("#seen").textContent = w.watched
      ? "已看完 ✓"
      : "已看 " +
        (w.duration
          ? Math.min(100, Math.floor((w.seen.size * 25) / w.duration))
          : 0) +
        "%";
  }
  update(w.position);
  // Some static hosts ignore Range requests. A local object URL restores seeking.
  let target = w.position,
    playAfterLoad = false,
    loading = false;
  function seek() {
    if (!video.isConnected || !video.readyState || loading) return;
    if (
      target > 0 &&
      !s.blob &&
      location.protocol !== "file:" &&
      (!video.seekable.length || !video.seekable.end(0))
    ) {
      loading = true;
      fetch(video.src)
        .then((res) => {
          if (!res.ok) throw Error();
          return res.blob();
        })
        .then((data) => {
          if (!video.isConnected) return;
          video.src = s.blob = URL.createObjectURL(data);
          loading = false;
        })
        .catch(() => {
          loading = false;
          body.querySelector(".r-fail").hidden = false;
        });
      return;
    }
    video.currentTime = target < video.duration - 0.4 ? target : 0;
    if (playAfterLoad) video.play().catch(() => {});
  }
  video.jump = (second) => {
    target = second;
    playAfterLoad = true;
    seek();
  };
  video.onloadedmetadata = () => {
    if (target || playAfterLoad) seek();
  };
  video.onerror = () => (body.querySelector(".r-fail").hidden = false);
  video.onplay = () => voice?.pause();
  video.ontimeupdate = () => {
    if (!video.isConnected || s.watch !== w) return;
    const was = w.watched;
    Companion.tickClip(
      profile,
      Daily.level(profile),
      q,
      w,
      video.currentTime,
      video.duration,
    );
    update(video.currentTime);
    if (w.watched && !was) renderAnswer();
  };
}
function renderAnswer() {
  const s = shelf,
    { q, typed, pick, note, correct, pos, total, label, ready, last } =
      s.run.state();
  const errors = s.mode === "errors",
    kids = s.mode === "buds" || s.mode.startsWith("lab-"),
    host = root.querySelector(".challenge");
  const canReturn =
    errors &&
    q.clip &&
    q.profile === Daily.level(profile) &&
    Companion.list(profile, "books", q.term, q.subject, false).some(
      (x) => x.clip === q.clip,
    );
  host.classList.toggle("buds", !!q.pic);
  host.innerHTML = `<div class="r-line"><b>${errors ? "再试一次" : kids ? q.topic : "随堂练习"}</b><span class="r-meta">${errors ? Companion.progress(q, Daily.date()) : pos + 1 + " / " + total}</span></div>
 ${s.mode.startsWith("lab-") ? `<div class="lab-track"><div style="width:${(100 * (pos + Number(correct))) / total}%"></div></div>` : ""}
 ${q.pic ? `<div class="r-pic">${safe(q.pic)}</div>` : ""}
 ${q.material || (q.pic && q.guide) ? `<div class="lab-text">${safe(q.material || q.guide)}</div>` : ""}
 <div class="worked">${safe(!errors && !kids ? q.stem.replace(q.topic + " · ", "") : q.stem)}</div>
 ${Number.isInteger(q.audio) ? `<button class="r-link" data-do="listen" data-id="${q.audio}">▶ 听一听</button>` : ""}
 ${q.sound ? `<button class="r-link" data-do="wordReplay" data-id="${safe(q.sound)}">▶ 听一听</button>` : ""}
 ${q.numeric ? `<form class="lab-calc"><div class="lab-value"><input inputmode="decimal" aria-label="填写答案" placeholder="填写答案" maxlength="12" value="${safe(typed)}" ${pick >= 0 ? "disabled" : ""}><span>${safe(q.unit || "")}</span></div>${pick < 0 ? '<button class="r-main" type="submit">核对答案</button>' : ""}</form>` : q.options.map((o, i) => `<button class="bookopt ${pick < 0 ? "" : i === q.answer ? "right" : i === pick ? "wrong" : ""}" data-do="attempt" data-id="${i}" ${pick < 0 ? "" : "disabled"}><span class="r-letter">${pick >= 0 && i === q.answer ? "✓" : i === pick ? "×" : "ABCD"[i]}</span>${safe(o)}</button>`).join("")}
 ${
   pick < 0
     ? ""
     : `<div class="explain ${correct ? "good" : ""}" role="status"><b>${safe(note)} · ${safe(q.options[q.answer])}</b>${safe(q.why)}</div>
 ${correct && last && !ready && !errors ? '<button class="r-main" data-do="back-video">继续看微课 · 看满 90% 即可记录</button>' : `<button class="r-main" data-do="${ready ? "save-book" : "advance"}">${label}</button>`}`
 }
 ${canReturn ? '<button class="r-link" data-do="source-clip">回看这节微课 ›</button>' : ""}`;
  const form = host.querySelector(".lab-calc");
  if (form && pick < 0) {
    const input = form.querySelector("input");
    input.oninput = () => {
      input.setCustomValidity("");
      s.run.type(input.value);
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      s.run.type(input.value);
      if (!s.run.check()) {
        input.setCustomValidity("请填写数字，例如 12 或 0.5");
        input.reportValidity();
        return;
      }
      renderAnswer();
      root.querySelector(".r-main")?.scrollIntoView({ block: "nearest" });
    };
  }
}
function startSession(q) {
  const s = shelf;
  s.base = s.q = q;
  s.run = Workshop.session(
    Companion,
    Daily,
    profile,
    s.mode,
    s.subject,
    q,
    s.reviewSubject,
  );
  s.watch = s.run.watch;
  showShelf();
}
function shelfAction(action, id) {
  const s = shelf,
    movie = root.querySelector("video.micro");
  voice?.pause();
  switch (action) {
    case "resume":
    case "shelf": {
      const subject = Companion.activeField(profile);
      Object.assign(s, {
        subject,
        mode: action === "resume" ? "books" : id,
        search: "",
        mastered: false,
        theme: "全部",
        scroll: 0,
        q: null,
        run: null,
        watch: null,
        term: Companion.lessonTerm(
          profile,
          Daily.level(profile),
          subject,
          Daily.date(),
          action === "resume" ? id : null,
        ),
      });
      s.reviewSubject = "";
      if (s.mode === "due") {
        s.mode = "errors";
        s.reviewSubject = subject;
        return shelfAction("due");
      }
      if (s.mode === "buds" || s.mode.startsWith("lab-"))
        return startSession(null);
      if (action === "resume") {
        const q = shelfRows().find((r) => r.clip === id);
        if (q) return startSession(q);
      }
      break;
    }
    case "shelf-back":
      if (!s.run || s.mode === "buds" || s.mode.startsWith("lab-"))
        return home();
      s.reviewSubject = "";
      s.run = s.q = s.watch = null;
      if (s.mode === "errors") s.scroll = 0;
      break;
    case "term":
    case "subject":
    case "theme":
      s.scroll = 0;
      s.search = "";
      if (action !== "theme") s.theme = "全部";
      if (action === "subject") Companion.selectField(profile, id);
      s[action] = id;
      break;
    case "status":
      s.mastered = id === "已掌握";
      s.scroll = 0;
      break;
    case "chapter":
      s.scroll = scrollY;
      return startSession(shelfRows()[Number(id)]);
    case "due": {
      const q = Workshop.dueList(
        Companion,
        profile,
        Daily.date(),
        s.reviewSubject,
      )[0];
      if (q) return startSession(q);
      return shelfAction("shelf", "errors");
    }
    case "source-clip": {
      const { term, subject, clip } = s.q;
      Object.assign(s, {
        term,
        subject,
        mode: "books",
        theme: "全部",
        mastered: false,
        search: "",
        scroll: 0,
      });
      Companion.selectField(profile, subject);
      return startSession(shelfRows().find((r) => r.clip === clip));
    }
    case "attempt":
      movie?.pause();
      s.run.answerAt(Number(id));
      renderAnswer();
      root.querySelector(".r-main")?.scrollIntoView({ block: "nearest" });
      return;
    case "advance":
      if (s.mode === "errors" && s.run.state().correct)
        return shelfAction(s.run.state().remaining ? "due" : "shelf-back");
      s.run.advance();
      renderAnswer();
      root.querySelector(".challenge").scrollIntoView({ block: "nearest" });
      return;
    case "save-book": {
      const r = s.run.record();
      if (r) return saveCourse(r.id, r.course);
      return;
    }
    case "back-video":
      movie.scrollIntoView({ block: "center" });
      if (movie.ended) movie.currentTime = 0;
      movie.play().catch(() => {});
      return;
    case "seek":
    case "replay-film": {
      movie.jump(action === "seek" ? Workshop.sections(s.q)[Number(id)].at : 0);
      return;
    }
    case "reload-film":
      return showShelf();
    case "speed": {
      const rate = movie.playbackRate;
      movie.playbackRate =
        rate === 1 ? 1.25 : rate === 1.25 ? 1.5 : rate === 1.5 ? 0.75 : 1;
      root.querySelector('[data-do="speed"]').textContent =
        movie.playbackRate + "× 倍速";
      return;
    }
  }
  showShelf();
}
