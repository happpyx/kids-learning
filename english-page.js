let englishRoom, returnToFilm;
function openEnglish(mode, initial) {
  if (!history.state?.english)
    history.pushState({ detail: true, english: true }, "", "#english");
  day = Daily.date();
  resetTake();
  voice?.pause();
  returnToFilm =
    !!root.querySelector("video.micro") ||
    !!(root.querySelector(".reader") && shelf.base?.reading);
  root.querySelector("video")?.pause();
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
    initial,
    Companion,
  );
  englishRoom.update();
}
function drawEnglish(s) {
  const btn = (a, label, v = "", cls = "", disabled = false) =>
    `<button type="button" class="${cls}" data-english="${a}" data-value="${v}" ${disabled ? "disabled" : ""}>${label}</button>`;
  const ear = s.mode === "ear",
    test = s.mode === "test",
    summary = s.mode === "summary",
    read = s.mode === "read",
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
  let body = `<header>${btn("leave", "‹ 返回")}<b>${ear ? "英语磨耳朵" : "每日英语"}</b><small>${escapeHTML(Daily.label(s.profile))}</small></header>
 <section class="soundbox"><div class="soundlabel">${ear ? "情景听力" : test ? (s.young ? "听音选图" : "单词听写") : summary ? (s.young ? "选图完成" : "听写完成") : "单词跟读"}　·　${s.pos + 1} / ${s.total}</div><h2>${ear ? "听一听，说一说" : read ? "听音模仿" : test ? "听音挑战" : s.topic.title}</h2>
 ${s.memory ? `<div class="soundlabel">${escapeHTML(s.memory)}${read || summary ? "<br>" + s.rule : ""}</div>` : ""}<progress max="${s.total}" value="${s.progress}"></progress>`;
  if (read || ear)
    body += `<label class="theme-select">${s.course ? "换一课" : "换主题"}<select id="audio-topic">${s.titles.map((title, i) => `<option value="${i}" ${(s.picker ?? s.index) === i ? "selected" : ""}>${i + 1} · ${title}</option>`).join("")}</select></label>`;
  if (ear) {
    body += `<div class="soundline">${s.mask ? "♫  ♪  ♫" : s.line.en}</div><p>${s.translate && !s.mask ? s.line.zh : "听一听，跟着读"}</p>
  <div class="soundbar">${btn("track", "‹ 上一组", -1)}${play}${btn("track", "下一组 ›", 1)}</div></section>
  <div class="soundbar">${speed}${btn("repeat", s.single ? "切换模式" : ["单组播放", "单组循环", "全部连播"][s.repeat])}${btn("translate", s.translate ? "隐藏中文" : "显示中文")}</div>
  <div class="soundbar">${btn("single", s.single ? "✓ 单句循环" : "单句循环")}${btn("mask", s.mask ? "显示字幕" : "无字幕听力")}</div>
  <div class="soundlist">${s.topic.lines.map((line, i) => btn("line", `<b>${s.heardLines.includes(i) ? "✓" : i + 1}</b><span>${s.mask ? "第 " + (i + 1) + " 句" : line.en}${s.translate && !s.mask ? "<small>" + line.zh + "</small>" : ""}</span>`, i, i === s.pos ? "current" : "")).join("")}</div>
  ${btn("save", s.done ? "记录本次学习 · 已听 " + s.finished.length + " 组" : "听完本组后可记录 · " + s.heardLines.length + "/" + s.total, "", "eng-next", !s.done)}
`;
  } else if (summary) {
    body += `<div class="wordbig">答对 ${s.score} / ${s.total}</div><p>${s.mistakes.length ? "错词已收进错题本" : "全部答对了！"}</p></section>
  <div class="soundlist">${s.answers.map((t) => btn("replay", `<b>${t.ok ? "✓" : "再听"}</b><span>▶ ${t.word} · ${t.zh}${t.ok ? "" : "<small>你的回答：" + escapeHTML(t.choice) + "</small>"}</span>`, t.sound)).join("")}</div>
  ${btn("save", "完成英语打卡", "", "eng-next")}`;
  } else {
    body += test
      ? `<div class="wordbig">${r ? w.word : '<span class="waves">▂ ▅ ▇ ▃ ▆ ▂</span>'}</div><p>${s.young ? "听发音，选出对应的图片" : "听发音，写出完整单词"}</p>`
      : `<div class="wordbig">${w.pic} ${w.word}</div><p>${w.zh}　·　听完后大声跟读</p>`;
    body += `<div class="soundbar">${play}${speed}</div></section>`;
    if (read)
      body += `<div class="echo"><b>跟着读一遍</b><div class="soundbar">${btn("mic", take.rec ? "■ 结束录音" : take.url ? "重新录音" : "● 开始录音", "", "mic", !s.heard || take.wait)}${btn("mine", "▶ 听我的声音", "", "", !take.url || !!take.rec)}</div><small>${take.msg || "录音可选，仅本次回听，切换单词即清除。"}</small></div>${s.example ? btn("example", `▶　${s.example.en}<small>${s.example.zh}</small>`, "", "model-line") : ""}`;
    if (test && !r)
      body += s.young
        ? `<div class="picturepick">${s.topic.words.map((t) => btn("answer", t.pic, t.word, "", !s.heard)).join("")}</div>`
        : `<form id="spellform"><input id="spell" aria-label="英文听写" placeholder="在这里输入英文" autocomplete="off" spellcheck="false" autocapitalize="none" autocorrect="off" maxlength="40" value="${escapeHTML(s.typed)}" ${s.heard ? "" : "disabled"}><button class="eng-next" ${s.heard ? "" : "disabled"}>核对答案</button></form>`;
    if (test && !r && !s.young)
      body += btn("skip", "不会拼，先看解析", "", "skip-spelling", !s.heard);
    if (r)
      body += `<div class="explain" role="status"><strong>${r.ok ? "答对啦！" : "你的答案是 " + escapeHTML(r.choice) + "，再听一次吧"}</strong>${w.pic} ${w.word} · ${w.zh}<br>${escapeHTML(r.spelling)}<br>${escapeHTML(r.tip)}</div>`;
    if (!test || r)
      body += btn(
        "next",
        s.last
          ? test
            ? "查看结果"
            : s.young
              ? "开始听音选图"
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
  if (read || summary) mountWeek(root, "dictation", day);
  const form = root.querySelector("#spellform"),
    select = root.querySelector("#audio-topic");
  if (form) {
    form.oninput = () => {
      s.typed = form.elements.spell.value;
      englishRoom.checkpoint();
    };
    form.onsubmit = (e) => {
      e.preventDefault();
      englishRoom.act("answer", s.typed);
    };
  }
  if (select)
    select.onchange = () => {
      resetTake();
      englishRoom.act("track", Number(select.value) - (s.picker ?? s.index));
    };
}
function closeEnglish() {
  if (history.state?.english) history.back();
  resetTake();
  englishRoom?.destroy();
  englishRoom = null;
  voice?.pause();
  window.scrollTo(0, 0);
  if (returnToFilm && shelf.run) {
    returnToFilm = false;
    return showShelf();
  }
  return home();
}
root.addEventListener("click", async (e) => {
  const el = e.target.closest("[data-english]");
  if (!el || busy || !englishRoom) return;
  const { english: a, value: v } = el.dataset;
  if (a === "leave") return closeEnglish();
  if (a === "mic") return captureTake();
  if (a === "mine") {
    englishRoom.pause();
    take.player?.pause();
    take.player = new Audio(take.url);
    return take.player.play().catch(() => {
      take.msg = "回听失败，请重新录音";
      englishRoom?.update();
    });
  }
  if (a === "next") {
    resetTake();
    window.scrollTo(0, 0);
  } else if (take.rec || take.wait) return;
  else take.player?.pause();
  if (a === "save") {
    busy = true;
    try {
      const rec = englishRoom.record();
      if (!rec) return;
      await storage(Daily.englishRecord(profile, day, rec));
      englishRoom.commit();
      focusStudy = true;
      await closeEnglish();
    } catch (err) {
      pageError(err.message || "保存失败，请再试一次");
    } finally {
      busy = false;
    }
    return;
  }
  englishRoom.act(a, v);
});
let take = {};
function resetTake() {
  const old = take;
  take = {};
  old.player?.pause();
  if (old.rec?.state === "recording") old.rec.stop();
  old.stream?.getTracks().forEach((t) => t.stop());
  if (old.url) URL.revokeObjectURL(old.url);
}
async function captureTake() {
  if (take.rec) {
    if (take.rec.state === "recording") take.rec.stop();
    return;
  }
  resetTake();
  const current = take;
  current.wait = true;
  englishRoom.pause();
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (current !== take) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    current.stream = stream;
    const rec = new MediaRecorder(stream),
      parts = [];
    rec.ondataavailable = (e) => {
      if (e.data.size) parts.push(e.data);
    };
    rec.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (current !== take) return;
      current.rec = null;
      if (parts.length)
        current.url = URL.createObjectURL(
          new Blob(parts, { type: rec.mimeType }),
        );
      current.msg = current.url
        ? "听听自己的发音，再与示范对比。"
        : "没有录到声音，请重试。";
      englishRoom?.update();
    };
    rec.start();
    current.rec = rec;
    current.wait = false;
    current.msg = "正在录音 · 最长 8 秒";
    setTimeout(() => {
      if (rec.state === "recording") rec.stop();
    }, 8000);
  } catch {
    current.stream?.getTracks().forEach((t) => t.stop());
    current.wait = false;
    current.msg = "麦克风不可用，可以直接大声跟读。";
  }
  englishRoom?.update();
}
function pauseEnglish() {
  resetTake();
  englishRoom?.pause();
}
window.addEventListener("pagehide", pauseEnglish);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) pauseEnglish();
});
