// Local parental gate. Device storage remains accessible to the device owner.
const Family = (() => {
  const hash = typeof module === "undefined" ? sha256 : require("./sha256");
  const key = "family-plan-v1";
  function read() {
    if (typeof wx === "undefined" && typeof localStorage === "undefined")
      return { plans: {} };
    const raw =
      typeof wx === "undefined"
        ? localStorage.getItem(key)
        : wx.getStorageSync(key);
    return raw ? JSON.parse(raw) : { plans: {} };
  }
  function write(data) {
    const raw = JSON.stringify(data);
    if (typeof wx === "undefined") localStorage.setItem(key, raw);
    else wx.setStorageSync(key, raw);
  }
  function verify(pin) {
    const data = read();
    if (!data.pin || hash(data.salt + pin) !== data.pin)
      throw Error("家长码不正确");
  }
  function unlock(pin, repeat) {
    const data = read();
    if (!/^\d{6}$/.test(pin)) throw Error("请输入六位数字");
    if (data.salt) {
      if (data.pin !== hash(data.salt + pin)) throw Error("家长码不正确");
    } else {
      if (pin !== repeat) throw Error("两次家长码不一致");
      data.salt = Date.now() + "-" + Math.random();
      data.pin = hash(data.salt + pin);
      write(data);
    }
  }
  // The three legacy storage keys remain stable even when a child changes grade.
  const grades = [
    "幼儿园",
    "一年级",
    "二年级",
    "三年级",
    "四年级",
    "五年级",
    "六年级",
  ];
  const original = { preschool: 0, grade3: 3, grade5: 5 };
  function grade(p, day) {
    return plan(p, day).grade ?? original[p];
  }
  function level(p, day) {
    const current = plan(p, day);
    return current.level || p;
  }
  function initBooks(hasHistory) {
    const data = read();
    if (!data.hanziSince) {
      const now = new Date();
      data.hanziSince = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0"),
      ].join("-");
      write(data);
    }
    if (data.defaultBooks != null) return;
    data.defaultBooks =
      hasHistory || data.pin || Object.keys(data.plans).length
        ? "legacy"
        : "2026";
    write(data);
  }
  function plan(p, day) {
    const data = read();
    const saved = (data.plans[p] || []).filter((a) => a.start <= day).pop();
    return saved && saved.start !== day
      ? {
          ...saved,
          homework: [],
          extra: saved.schedule === 3 ? [] : saved.extra,
        }
      : saved || {
          defaultBooks: data.defaultBooks,
          name: "",
          hidden: p === "preschool" ? ["diary", "quote"] : [],
          review: data.pin ? ["homework", "house", "extra"] : [],
          extra: [],
          schedule: 0,
          goal: 1,
        };
  }
  const schedules = ["每天", "周一至周五", "周末", "仅今天"];
  function configure(p, day, input) {
    const data = read();
    if (!data.pin) throw Error("请先设置家长码");
    const old = plan(p, day);
    const g = Number(input.grade ?? old.grade ?? original[p]);
    if (!grades[g]) throw Error("请选择年级");
    const course =
      g === 0
        ? "preschool"
        : g === 3
          ? "grade3"
          : g === 5
            ? "grade5"
            : input.level === "grade5"
              ? "grade5"
              : "grade3";
    const nickname = input.name.trim().slice(0, 6);
    if (g !== original[p] && !nickname)
      throw Error("调整年级前请给孩子设置昵称");
    if (
      Object.keys(original).some(
        (id) =>
          id !== p &&
          (plan(id, day).name || grades[grade(id, day)]) ===
            (nickname || grades[g]),
      )
    )
      throw Error("请使用不同的昵称区分孩子");
    if (!grade(p, day) && g && !input.review.includes("homework"))
      input.review = [...input.review, "homework"];
    const titles = [
      ...new Set(
        input.text
          .split(/\r?\n/)
          .map((x) => x.trim())
          .filter(Boolean),
      ),
    ];
    if (titles.length > 6 || titles.some((x) => x.length > 30))
      throw Error("最多 6 个任务，每个限 30 字");
    const extra = titles.map(
      (name, i) =>
        old.extra.find((x) => x.name === name) || {
          name,
          id: "extra-" + Date.now() + "-" + i,
          options: [],
          hint: "家长布置",
        },
    );
    const goal = Number(input.goal);
    if (!Number.isInteger(goal) || goal < 1 || goal > 10)
      throw Error("学习目标为 1 至 10 次");
    const versions = (data.plans[p] || []).filter((x) => x.start !== day);
    versions.push({
      start: day,
      grade: g,
      level: course,
      homework: !g
        ? []
        : ["语文", "数学", "英语", "其他作业"].filter((s) =>
            input.homework?.includes(s),
          ),
      name: input.name.trim().slice(0, 6),
      extra,
      goal,
      syllabus: ["语文", "数学", "英语"].map((subject, i) => {
        const item = (input.syllabus ??
          (old.level === course ? old.syllabus : null))?.[i];
        const pace = Number(item?.pace || 0);
        return {
          subject,
          edition:
            course === "preschool"
              ? "legacy"
              : (item?.edition ??
                    old.syllabus?.[i]?.edition ??
                    data.defaultBooks) === "2026"
                ? "2026"
                : "legacy",
          pace: [1, 2, 3].includes(pace) ? pace : 0,
          clip:
            course !== "preschool" && /^[a-z0-9]{1,15}$/.test(item?.clip || "")
              ? item.clip
              : "",
        };
      }),
      schedule: Number(input.schedule),
      hidden: input.hidden,
      review: input.review,
    });
    data.plans[p] = versions.sort((a, b) => a.start.localeCompare(b.start));
    write(data);
  }
  function active(plan, day) {
    const weekend = [0, 6].includes(new Date(day + "T12:00:00").getDay());
    return [true, !weekend, weekend, plan.start === day][plan.schedule]
      ? plan.extra
      : [];
  }
  function kind(id) {
    return id.startsWith("extra-") ? "extra" : id;
  }
  function valid(r) {
    return !r.status || r.status === "approved";
  }
  function decide(r, ok, note) {
    if (r.status !== "pending") throw Error("这条记录已经处理");
    if (!ok && !note.trim()) throw Error("请写下需要修改的地方");
    return {
      ...r,
      status: ok ? "approved" : "returned",
      note: note.trim().slice(0, 120),
    };
  }
  function label(r) {
    return (
      { pending: "待审核", approved: "已通过", returned: "待修改" }[r.status] ||
      ""
    );
  }
  function report(D, C, p, all) {
    const day = D.date(),
      rows = all.filter((x) => x.profile === p);
    const week = rows.filter(
      (x) =>
        valid(x) &&
        x.day >= D.shift(day, -6) &&
        x.day <= day &&
        !x.type.startsWith("chest-") &&
        !["feed", "play"].includes(x.type),
    );
    const errors = C.entries(p),
      left = errors.filter((x) => !x.mastered);
    const subjects = [...new Set(left.map((x) => x.subject))].map(
      (s) => s + " " + left.filter((x) => x.subject === s).length + " 题",
    );
    const m = D.summary(day, p, rows);
    const topics = [
      ...new Set(
        week
          .filter((x) => x.type === "study" || x.eba || x.english)
          .map((x) => x.title)
          .filter(Boolean),
      ),
    ].slice(0, 3);
    return {
      id: p,
      accuracy: C.accuracy?.(p, day) || "",
      studied: topics.length ? "近期学习 · " + topics.join("、") : "",
      name: plan(p, day).name || grades[grade(p, day)],
      grade: grades[grade(p, day)],
      today:
        "打卡 " +
        m.count +
        "/" +
        m.total +
        " · 学习 " +
        m.completed +
        "/" +
        m.goal +
        " 次 · 到期 " +
        C.due(p, day) +
        " 题",
      week:
        "近 7 天记录 " +
        new Set(week.map((x) => x.day)).size +
        " 天 · 学习 " +
        D.studyCount(week) +
        " 次 · 运动 " +
        week.reduce((v, x) => v + (x.minutes || 0), 0) +
        " 分钟 · 写作 " +
        week.filter((x) => ["diary", "quote"].includes(x.type)).length +
        " 篇",
      weak:
        "已掌握 " +
        (errors.length - left.length) +
        " 题 · " +
        (subjects.join("、") || "暂无待复习题"),
    };
  }
  function dashboard(D, C, p, rows) {
    const a = plan(p, D.date());
    const tasks = D.choices(p, D.date(), true).map((t) => ({
      id: t.id,
      name: t.name,
      on: !a.hidden.includes(t.id),
    }));
    const reviews = tasks
      .filter((t) => !["dictation", "hanzi"].includes(t.id))
      .concat({ id: "extra", name: "自定义任务" })
      .map((t) => ({ ...t, on: a.review.includes(t.id) }));
    const reports = Object.keys(D.profiles).map((id) => report(D, C, id, rows));
    const pending = rows
      .filter((r) => r.status === "pending")
      .map((r) => ({
        ...r,
        child: reports.find((x) => x.id === r.profile).name,
        category: D.tasks.find((t) => t.id === r.type)?.name || "家长任务",
      }));
    return {
      homeworkOptions: !grade(p, D.date())
        ? []
        : ["语文", "数学", "英语", "其他作业"].map((name) => ({
            id: name,
            name,
            on: a.homework?.includes(name) || false,
          })),
      tasks,
      reviews,
      reports,
      pending,
      plan: a,
      text: a.extra.map((t) => t.name).join("\n"),
      schedules,
    };
  }
  return {
    initBooks,
    grades,
    grade,
    level,
    dashboard,
    read,
    verify,
    unlock,
    plan,
    configure,
    schedules,
    active,
    kind,
    valid,
    decide,
    label,
    report,
  };
})();
if (typeof module !== "undefined") module.exports = Family;
