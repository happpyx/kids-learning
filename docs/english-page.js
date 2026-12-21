let englishRoom;
function openEnglish(mode) {
  voice?.pause();
  practice = true;
  reading++;
  window.scrollTo(0, 0);
  const player = new Audio();
  const adapter = {
    stop() {
      player.onended = player.onerror = null;
      player.pause();
    },
    play(sound, rate, end, fail) {
      player.src = "speech/" + sound + ".mp3";
      player.playbackRate = rate;
      player.onended = end;
      player.onerror = fail;
      player.play().catch(fail);
    },
  };
  englishRoom = English.lesson(
    profile,
    day,
    mode,
    drawEnglish,
    adapter,
    (q, choice) => Companion.miss(profile, q, choice, day),
  );
  englishRoom.update();
}
function drawEnglish(s) {
  const btn = (a, label, v = "", cls = "", disabled = false) =>
    `<button type="button" class="${cls}" data-english="${a}" data-value="${v}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const ear = s.mode === "ear",
    test = s.mode === "test",
    summary = s.mode === "summary",
    w = s.item,
    r = s.result;
  const play = btn(
    "play",
    s.playing
      ? "Ⅱ 暂停"
      : ear
        ? s.heardLines.length === s.total && s.last
          ? "↻ 再听一遍"
          : "▶ 连续播放"
        : s.heard
          ? "↻ 再听一次"
          : "▶ 播放单词",
    "",
    "sound-main",
  );
  const speed = btn("speed", s.rate === 1 ? "常速 1×" : "慢速 0.75×");
  let body = `<header>${btn("leave", "‹ 返回")}<b>${ear ? "英语磨耳朵" : "每日英语"}</b><small>${Daily.profiles[s.profile]}</small></header>
 <section class="soundbox"><div class="soundlabel">${ear ? "情景听力" : test ? (s.young ? "听音选图" : "单词听写") : summary ? "听写完成" : "单词带读"}　·　${s.pos + 1} / ${s.total}</div><h2>${s.topic.title}</h2>
 <progress max="${s.total}" value="${s.pos + 1}"></progress>`;
  if (ear) {
    body += `<div class="soundline">${s.line.en}</div><p>${s.translate ? s.line.zh : "听一听，跟着读"}</p>
  <div class="soundbar">${btn("track", "‹ 上一组", -1)}${play}${btn("track", "下一组 ›", 1)}</div></section>
  <div class="soundbar">${speed}${btn("repeat", ["单组播放", "单组循环", "全部连播"][s.repeat])}${btn("translate", s.translate ? "隐藏中文" : "显示中文")}</div>
  <div class="soundlist">${s.topic.lines.map((line, i) => btn("line", `<b>${s.heardLines.includes(i) ? "✓" : i + 1}</b><span>${line.en}${s.translate ? "<small>" + line.zh + "</small>" : ""}</span>`, i, i === s.pos ? "current" : "")).join("")}</div>
  ${btn("save", s.done ? "记录本次学习 · 已听 " + s.finished.length + " 组" : "听完本组后可记录 · " + s.heardLines.length + "/" + s.total, "", "eng-next", !s.done)}
  <label class="soundlabel">选择主题<select id="audio-topic">${s.titles.map((title, i) => `<option value="${i}" ${s.index === i ? "selected" : ""}>${i + 1} · ${title}</option>`).join("")}</select></label>`;
  } else if (summary) {
    body += `<div class="wordbig">答对 ${s.score} / ${s.total}</div><p>${s.mistakes.length ? "错词已收进错题本" : "全部答对了！"}</p></section>
  ${s.mistakes.map((t) => `<button class="bookopt" data-do="wordReplay" data-id="${t.sound}">▶　${t.word} · ${t.zh}</button>`).join("")}
  ${btn("save", "完成英语打卡", "", "eng-next")}`;
  } else {
    body += test
      ? `<div class="wordbig">${r ? w.word : "? ? ?"}</div><p>${s.young ? "听发音，选出对应的图片" : "听发音，写出完整单词"}</p>`
      : `<div class="wordbig">${w.pic} ${w.word}</div><p>${w.zh}　·　听完后大声跟读</p>`;
    body += `<div class="soundbar">${play}${speed}</div></section>`;
    if (test && !r)
      body += s.young
        ? `<div class="picturepick">${s.topic.words.map((t) => btn("answer", t.pic, t.word, "", !s.heard)).join("")}</div>`
        : `<form id="spellform"><input id="spell" aria-label="英文听写" placeholder="在这里输入英文" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off" maxlength="40" value="${escapeHTML(s.typed)}" ${s.heard ? "" : "disabled"}><button class="eng-next" ${s.heard ? "" : "disabled"}>核对答案</button></form>`;
    if (r)
      body += `<div class="explain" role="status"><strong>${r.ok ? "答对啦！" : "你的答案是 " + escapeHTML(r.choice) + "，再听一次吧"}</strong>${w.pic} ${w.word} · ${w.zh}<br>${r.spelling}</div>`;
    if (!test || r)
      body += btn(
        "next",
        s.last
          ? test
            ? "查看结果"
            : "开始听写"
          : test
            ? "下一题"
            : "我跟读了，下一词",
        "",
        "eng-next",
        !s.heard,
      );
  }
  root.innerHTML = `<section class="english">${body}<p class="sounderror" role="alert">${s.error}</p></section>`;
  const form = root.querySelector("#spellform"),
    select = root.querySelector("#audio-topic");
  if (form) {
    form.oninput = () => (s.typed = form.elements.spell.value);
    form.onsubmit = (e) => {
      e.preventDefault();
      englishRoom.act("answer", s.typed);
    };
  }
  if (select)
    select.onchange = () =>
      englishRoom.act("track", Number(select.value) - s.index);
}
function closeEnglish() {
  englishRoom?.destroy();
  englishRoom = null;
  voice?.pause();
  window.scrollTo(0, 0);
  return home();
}
root.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-english]");
  if (!el || busy || !englishRoom) return;
  const { english: a, value: v } = el.dataset;
  if (a === "leave") return closeEnglish();
  if (a === "save") {
    const rec = englishRoom.record();
    if (!rec) return;
    busy = true;
    try {
      await storage(Daily.record(profile, day, rec.type, rec.title, 0, ""));
      await closeEnglish();
    } catch (err) {
      alert(err.message || "保存失败，请再试一次");
    } finally {
      busy = false;
    }
    return;
  }
  englishRoom.act(a, v);
});
window.addEventListener("pagehide", () => englishRoom?.pause());
