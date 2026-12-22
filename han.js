// Shared by the reader and the check-in page in both clients.
const Han = (() => {
  const d = typeof module === "undefined" ? HanData : require("./han-data");
  const aliases = { "3ac13": "n3bc27", "3ac26": "n3bc32" };
  function source(q) {
    return (
      d.lessons[aliases[q.clip] || q.clip] ||
      d.lessons[q.topic.split(" · ")[0]] ||
      []
    );
  }
  function card(w) {
    const [py, hash] = d.wordbook[w];
    return {
      w,
      py,
      sound: "han-" + hash,
      letters: [...w].map((ch, i) => ({
        ch,
        py: py.split(" ")[i],
        radical: d.chars[ch][0],
        count: d.chars[ch][1],
      })),
    };
  }
  function unitData(q) {
    const unit = (q.section || d.units[q.clip] || "")[1];
    return (
      (q.revised &&
        d.garden[q.profile + q.term]?.["一二三四五六七八".indexOf(unit)]) ||
      []
    );
  }
  function guide(q) {
    const [skill, tip, demo, ask, yes, no, why] = unitData(q);
    if (!skill) return;
    if (q.topic.startsWith("语文园地"))
      return [
        "把本单元的“" + skill + "”用在下面的小练习里。",
        ask,
        yes,
        no,
        why,
      ].join("|");
    const plan = q.topic.startsWith("习作：") && d.writing[q.topic.slice(3)];
    if (plan)
      return [
        "先列提纲，写好片段后切到「动笔修改」检查。",
        "哪种构思更符合这次习作？",
        plan[0],
        plan[3],
        plan[2] + " " + plan[1],
      ].join("|");
  }
  function lesson(q) {
    if (q?.subject !== "语文") return null;
    const [ws = [], insight, prompt, focus, meaning] = source(q);
    const t = q.topic;
    const [skill, tip, demo] = unitData(q);
    const plan = d.writing[t.replace(/^(习作|综合性学习)：/, "")];
    const poems = t.startsWith("古诗")
      ? d.poems
          .filter((x) => t.includes(x[0]))
          .sort((a, b) => t.indexOf(a[0]) - t.indexOf(b[0]))
      : [];
    const tabs = [];
    const add = (name, blocks, kind = "") =>
      tabs.push({
        name,
        kind,
        blocks: blocks
          .filter((x) => x[1])
          .map(([label, body]) => ({ label, body })),
      });
    if (plan) {
      add("审题构思", [
        ["写作路线", plan[0]],
        [skill, tip],
      ]);
      add("例文细读", [
        ["片段示范", plan[1]],
        ["读一读，再比较", demo],
      ]);
      add("动笔修改", [["对照自查", plan[2]]], "note");
    } else {
      if (poems.length)
        add(
          "古诗赏析",
          poems.map(([title, author, line, meaning]) => [
            title + " · " + author,
            line + "\n" + meaning,
          ]),
        );
      else if (insight || ws.length)
        add("课文精讲", [
          ["读懂课文", insight || q.guide],
          ["细节品读", q.example && !q.reading ? q.example : tip],
        ]);
      else if (skill)
        add(t.includes("园地") ? "语文园地" : "单元方法", [
          [skill, tip],
          ["举个例子", demo],
        ]);
      else return null;
      if (ws.length) add("生字词", [["重点词 · " + focus, meaning]], "words");
      add(
        "小练笔",
        [
          ["试着写一写", prompt || q.task || "照着例子，选自己的经历写两句。"],
          ["再想一步", prompt && q.task && !q.reading ? q.task : ""],
        ],
        "note",
      );
    }
    return { tabs, words: ws.map(card) };
  }
  const noteKey = (profile, q) =>
    ["han-note", profile, q.profile, q.term, q.clip].join("-");
  function session(C, D, F, p) {
    const day = D.date(),
      level = D.level(p, day),
      subject = "语文";
    const rows = ["上册", "下册"]
      .flatMap((t) => C.list(p, "books", t, subject, false, day))
      .filter((q) => source(q)[0]?.length);
    if (!rows.length) throw Error("当前年级暂无生字词听写");
    const key = [
      "han-round",
      p,
      day,
      level,
      rows[0].revised ? "2026" : "legacy",
    ].join("-");
    const memory =
      typeof module === "undefined" ? Recall : require("../../utils/recall");
    const schedule = memory.create(C, D, p, subject, day),
      sprint = memory.active(C, D, p);
    const saved = C.read(key, {});
    const term = C.lessonTerm(p, level, subject, day);
    const recent = C.bookmark(p, level, subject);
    const preferred = [
      saved.clip,
      recent?.term === term ? recent.clip : null,
      F.plan(p, day).syllabus?.find((x) => x.subject === subject)?.clip,
    ];
    const pool = rows.filter((x) => x.term === term);
    const offset = Math.max(
      0,
      Math.floor(
        (Date.parse(day) - Date.parse(F.read().hanziSince || day)) / 86400000,
      ),
    );
    let q =
      preferred.map((id) => rows.find((x) => x.clip === id)).find(Boolean) ||
      pool[offset % pool.length] ||
      rows[0];
    const ids = rows.map((x) => x.clip);
    if (!saved.clip) {
      const candidates = sprint ? rows.filter((x) => x.term === "上册") : rows;
      const chosen = schedule.suggest(
        candidates.map((x) => x.clip),
        sprint ? candidates[0].clip : q.clip,
      );
      q = rows.find((x) => x.clip === chosen) || q;
    }
    let s,
      heard = false;
    function save() {
      C.save(key, { clip: q.clip });
      C.save(key + "-" + q.clip, s);
    }
    function reset(words = source(q)[0], retry = false) {
      const order = words.slice();
      for (let i = order.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [order[i], order[j]] = [order[j], order[i]];
      }
      heard = false;
      s = {
        order,
        results: [],
        retry,
        typed: !!s?.typed,
        input: "",
        shown: false,
        submitted: false,
      };
      save();
    }
    function select(i) {
      q = rows[i];
      heard = false;
      s = C.read(key + "-" + q.clip, null);
      if (
        !s ||
        !Array.isArray(s.order) ||
        !s.order.length ||
        !s.order.every((w) => source(q)[0].includes(w))
      )
        reset();
      else save();
    }
    select(rows.indexOf(q));
    function state() {
      const i = s.results.length,
        total = s.order.length,
        word = s.order[i],
        missed = s.results.filter((x) => !x.ok).map((x) => x.w);
      return {
        index: rows.indexOf(q),
        memory: schedule.summary(q.clip).text,
        rule: memory.rule,
        titles: schedule
          .labels(ids)
          .map(
            (mark, i) => rows[i].term + " · " + rows[i].topic + " · " + mark,
          ),
        title: q.term + " · " + q.topic,
        edition: q.edition,
        i,
        total,
        done: i === total,
        correct: i - missed.length,
        missed,
        heard,
        focus: word ? card(word) : null,
        ...s,
      };
    }
    function question(word) {
      const ws = source(q)[0],
        a = card(word),
        options = [word, ...ws.filter((w) => w !== word).slice(0, 2)];
      const answer = ws.indexOf(word) % 3;
      options[0] = options[answer];
      options[answer] = word;
      return {
        subject,
        profile: level,
        term: q.term,
        topic: q.topic,
        clip: q.clip,
        stem: q.term + " · " + q.topic + " · 听音选词 " + a.py,
        sound: a.sound,
        answer,
        options,
        why:
          word +
          "（" +
          a.py +
          "）" +
          a.letters
            .map((l) => l.ch + " · " + l.radical + "部 " + l.count + "画")
            .join("，"),
      };
    }
    function act(action, value) {
      if (day !== D.date()) throw Error("日期已变化，请回到今天重新打卡");
      const { done, missed, focus } = state();
      if (action === "select") return select(+value);
      if (done) {
        if (action === "submitted" && !s.retry && !s.submitted) {
          schedule.complete(q.clip, missed.length);
          s.submitted = true;
          save();
        }
        if (s.submitted || s.retry) {
          if (action === "again") reset();
          if (action === "retry" && missed.length) reset(missed, true);
        }
        return;
      }
      if (action === "heard") heard = true;
      if (!s.shown) {
        if (action === "mode") s.typed = !!value;
        if (action === "input") s.input = value;
        if (action === "show") {
          if (!heard) throw Error("请先听一遍读音");
          if (s.typed && !s.input.trim()) throw Error("请先写下听到的词");
          s.shown = true;
        }
      } else if (action === "yes" || action === "no") {
        const ok = s.typed ? s.input.trim() === focus.w : action === "yes";
        const test = question(focus.w);
        if (ok) C.retry(p, test, test.answer, day);
        else if (!C.miss(p, test, s.typed ? s.input : "纸笔待订正", day))
          throw Error("错词未能保存");
        C.trace(p, day, test, ok, s.retry ? "订正" : "听写");
        s.results.push({ w: focus.w, py: focus.py, sound: focus.sound, ok });
        s.shown = false;
        s.input = "";
        heard = false;
      }
      save();
    }
    function record() {
      const v = state();
      if (!v.done || v.submitted || v.retry) throw Error("请先完成整课听写");
      return D.record(
        p,
        day,
        "hanzi",
        v.title +
          " · " +
          v.correct +
          "/" +
          v.total +
          (v.missed.length ? " · 订正 " + v.missed.join("、") : ""),
        0,
        "",
      );
    }
    return { act, state, record };
  }
  return { lesson, noteKey, session, guide };
})();
if (typeof module !== "undefined") module.exports = Han;
