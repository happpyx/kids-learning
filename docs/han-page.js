function mountHan(body, q, p) {
  const lesson = Han.lesson(q);
  if (!lesson) return;
  const wrap = document.createElement("section");
  wrap.className = "han";
  body.append(wrap);
  const key = Han.noteKey(p, q);
  let tab = 0,
    selected = 0;
  function draw() {
    const section = lesson.tabs[tab],
      word = lesson.words[selected];
    wrap.innerHTML =
      '<div class="han-tabs">' +
      lesson.tabs
        .map(
          (v, i) =>
            `<button class="han-btn ${tab === i ? "active" : ""}" data-tab="${i}" aria-pressed="${tab === i}">${v.name}</button>`,
        )
        .join("") +
      "</div>" +
      section.blocks
        .map(
          (x) =>
            `<div class="han-label">${safe(x.label)}</div><div class="han-copy">${safe(x.body)}</div>`,
        )
        .join("") +
      (section.kind === "words"
        ? `<div class="han-grid">${lesson.words.map((x, i) => `<button class="han-word ${selected === i ? "selected" : ""}" data-word="${i}"><span class="han-py">${x.py}</span>${x.w}</button>`).join("")}</div>
 <div class="han-letters">${word.letters.map((x) => `<div><div class="han-label">${x.py}</div><div class="han-box">${x.ch}</div><div class="han-py">${x.radical}部 · ${x.count}画</div></div>`).join("")}</div>
 <button class="han-btn main" data-word="${selected}">▶ 听读「${word.w}」</button><div class="han-sub">点词听读 · 随课精选词</div>`
        : "") +
      (section.kind === "note"
        ? `<textarea class="han-input" placeholder="把你的想法写在这里…" aria-label="练笔草稿" maxlength="2000"></textarea><div class="han-sub">草稿自动保存在本机</div>`
        : "");
    const field = wrap.querySelector("textarea");
    if (field) {
      field.value = Companion.read(key, "");
      field.oninput = () => {
        field.nextElementSibling.textContent = Companion.save(key, field.value)
          ? "已保存到本机 · " + field.value.length + " 字"
          : "未保存，请检查空间";
      };
    }
  }
  wrap.onclick = (e) => {
    const b = e.target.closest("button");
    if (!b) return;
    if (b.dataset.tab != null) {
      tab = +b.dataset.tab;
      draw();
      return;
    }
    selected = +b.dataset.word;
    draw();
    body.querySelector("video")?.pause();
    voice?.pause();
    voice = new Audio("speech/" + lesson.words[selected].sound + ".mp3");
    voice.play().catch(() => {
      const tip = wrap.querySelector(".han-sub");
      if (tip) tip.textContent = "未能播放，请重试";
    });
  };
  draw();
}
function openHan() {
  const run = Han.session(Companion, Daily, Family, profile);
  openPage("生字词听写", '<section class="han-page"></section>');
  const host = sheet.querySelector(".han-page");
  let audio,
    posting = false;
  function stop() {
    audio?.pause();
    audio = null;
  }
  sheet.cleanup = stop;
  function log() {
    if (!host.isConnected) return;
    sheet.querySelector(".week-log")?.remove();
    mountWeek(sheet, "hanzi", day);
  }
  const btn = (action, text, style = "") =>
    `<button class="han-btn ${style}" data-han="${action}">${text}</button>`;
  function draw() {
    const v = run.state(),
      w = v.focus;
    host.innerHTML = `<div class="han-label">${safe(v.edition)} · 随课精选词</div>
 <div class="han-sub">${safe(v.memory)}<br>${v.rule}</div><select class="han-pick" aria-label="选择课文">${v.titles.map((t, i) => `<option value="${i}" ${v.index === i ? "selected" : ""}>${safe(t)}</option>`).join("")}</select>
 <div class="han">${
   v.done
     ? `<div class="han-score">${v.retry ? "订正完成" : v.submitted ? "已打卡" : "听写完成"} · ${v.correct} / ${v.total}</div>
 <div class="han-grid">${v.results.map((r, i) => `<button class="han-word ${r.ok ? "" : "selected"}" data-say="${i}"><span class="han-py">${r.py}</span>${r.w} ${r.ok ? "✓" : "↺"}</button>`).join("")}</div>
 <div class="han-sub">${v.missed.length ? "↺ 错词已进错题本" : "全部写对啦"} · 点词重听</div>
 ${v.submitted || v.retry ? (v.missed.length ? btn("retry", "只练错词", "main") : "") + btn("again", "整课再练", "wide") : btn("submit", "完成打卡", "main")}`
     : `<div class="han-tabs">${btn("paper", "纸笔自评", !v.typed ? "active" : "")}${btn("type", "键盘输入", v.typed ? "active" : "")}</div>
 <div class="han-sub">${v.retry ? "错词订正" : "听写"} · 第 ${v.i + 1} / ${v.total} 词</div>
 <div class="han-track">${v.order.map((_, i) => `<span class="han-step ${i === v.i ? "here" : i < v.i ? "past" : ""}"></span>`).join("")}</div>
 <div class="han-controls">${btn("play", v.heard ? "▶ 再听" : "▶ 听词", "listen")}${btn("slow", "慢速听")}</div>
 ${v.shown ? `<div class="han-score"><div class="han-py">${w.py}</div>${w.w}</div>` : ""}
 ${v.typed ? `<input class="han-input" placeholder="输入听到的词" aria-label="听写答案" autocomplete="off" maxlength="12" value="${safe(v.input)}" ${v.shown ? "readonly" : ""}>` : ""}
 <div class="han-sub" role="status">${v.shown ? (v.typed ? (v.input.trim() === w.w ? "答对啦" : "看清字形，再写一遍") : "对照纸上的字，检查偏旁和笔画") : v.typed ? "听一听，再输入完整词语" : "准备好纸笔，听完写在纸上"}</div>
 ${!v.shown ? btn("show", "核对答案", "main") : v.typed ? btn("yes", v.i + 1 === v.total ? "查看结果" : "下一词", "main") : `<div class="han-controls">${btn("no", "需要订正")}${btn("yes", "我写对了", "active")}</div>`}`
 }</div><div class="han-msg" role="alert"></div>`;
    host.querySelector("select").onchange = (e) => {
      stop();
      run.act("select", e.target.value);
      draw();
    };
    const input = host.querySelector("input");
    if (input) input.oninput = () => run.act("input", input.value);
  }
  function message(s) {
    host.querySelector(".han-msg").textContent = s;
  }
  host.onclick = async (e) => {
    const b = e.target.closest("button");
    if (!b || posting) return;
    const action = b.dataset.han,
      v = run.state();
    stop();
    message("");
    try {
      if (b.dataset.say != null || action === "play" || action === "slow") {
        const current = (audio = new Audio(
          "speech/" +
            (v.done ? v.results[b.dataset.say] : v.focus).sound +
            ".mp3",
        ));
        current.playbackRate = action === "slow" ? 0.75 : 1;
        try {
          await current.play();
        } catch {
          if (audio === current) message("播放失败，请检查网络后重听");
          return;
        }
        if (current === audio && !v.done) {
          run.act("heard");
          host.querySelector(".listen").textContent = "▶ 再听";
        }
        return;
      }
      if (action === "submit") {
        const record = run.record();
        posting = true;
        host.querySelector("select").disabled = true;
        try {
          await storage(record);
          run.act("submitted");
          await home();
          log();
        } finally {
          posting = false;
          host.querySelector("select").disabled = false;
        }
      } else if (["paper", "type"].includes(action))
        run.act("mode", action === "type");
      else run.act(action);
      draw();
    } catch (err) {
      message(err.message);
    }
  };
  draw();
  log();
}
