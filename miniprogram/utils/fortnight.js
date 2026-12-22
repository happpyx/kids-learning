// Small shared dashboard for the home page and the parental gate.
const Fortnight = (() => {
  const phases = [
    "基础摸底",
    ...Array(4).fill("前半册巩固"),
    ...Array(4).fill("后半册巩固"),
    "字词计算与英语巩固",
    "阅读应用与英语巩固",
    "综合应用",
    "基础模拟",
    "查漏补缺",
    "考前回顾",
  ];
  function plan(C, D, p) {
    const today = D.date(),
      level = D.level(p),
      key = "upper15-" + p + "-" + level;
    const settings = C.read(key + "-settings", {});
    const version = C.subjects.map((s) => +C.usesEdition(p, s)).join("");
    const id = key + "-" + version;
    const history = C.read(id, {});
    // Legacy settings.start was first use, never a parent-selected date.
    const start = valid(D, settings.scheduled) ? settings.scheduled : "";
    const end = start ? D.shift(start, 14) : "";
    const upcoming = !start || today < start,
      ended = !!start && today > end;
    const elapsed = start
      ? Math.floor((Date.parse(today) - Date.parse(start)) / 86400000)
      : -1;
    const day = Math.min(15, Math.max(0, elapsed + 1));
    const days = phases.map((phase, i) => ({
      n: i + 1,
      date: start ? D.shift(start, i) : "",
      phase,
      count: C.subjects.filter((s) => history[i + 1]?.[s]).length,
    }));
    const stats = C.subjects.map((s) => {
      const rounds = days
        .map((x) => history[x.n]?.[s])
        .filter(Boolean)
        .map((r) => r.first || r);
      const log = history.tracking?.[s];
      const coverage = log?.goals
        ? Object.keys(log.points).filter((id) => log.goals.includes(id)).length
        : 0;
      const backlog = C.entries(p).filter(
        (q) =>
          q.subject === s &&
          !q.mastered &&
          q.editionKey === id &&
          q.next <= today,
      ).length;
      const total = rounds.reduce((n, r) => n + r.total, 0),
        ok = rounds.reduce((n, r) => n + r.ok, 0);
      const rate = total ? Math.round((100 * ok) / total) : null;
      const weak = {};
      for (const r of rounds)
        for (const t of r.errors) weak[t] = (weak[t] || 0) + 1;
      const focus = Object.keys(weak).sort((a, b) => weak[b] - weak[a])[0];
      return {
        subject: s,
        rate,
        focus,
        line:
          s +
          " · " +
          (total
            ? ok +
              "/" +
              total +
              " 首轮答对 · " +
              rate +
              "% · " +
              (rate >= 90
                ? "基本掌握"
                : rate >= 80
                  ? "需要巩固"
                  : rate >= 60
                    ? "比较薄弱"
                    : "重点突破")
            : "待检测") +
          (log?.goals ? " · 覆盖 " + coverage + "/" + log.goals.length : "") +
          (log?.reviewed
            ? " · 专项订正 " + log.corrected + "/" + log.reviewed
            : "") +
          (backlog ? " · 到期 " + backlog + " 题" : "") +
          (focus ? "　多练 " + focus : ""),
      };
    });
    const label = upcoming
      ? start
        ? Number(start.slice(5, 7)) +
          " 月 " +
          Number(start.slice(8)) +
          " 日开始"
        : "开始日期待定"
      : ended
        ? "计划已结束 · 回顾"
        : "第 " +
          day +
          " 天 · " +
          days[day - 1].phase +
          " · " +
          days[day - 1].count +
          "/3";
    const pending = C.subjects.filter((s) => !history[day]?.[s]);
    const todo =
      !upcoming && !ended
        ? pending.length
          ? "今日待练 · " + pending.join("、")
          : "今天三科已完成"
        : "";
    return {
      todo,
      upcoming,
      ended,
      range: start ? start + " 至 " + end : "开始日期待定",
      preview: start ? "开始前仅可预览" : "请家长在家长中心设置开始日期",
      today,
      level,
      key,
      id,
      settings,
      history,
      tracking: history.tracking || {},
      start,
      day,
      days,
      stats,
      label,
      end,
      left: Math.min(15, Math.max(0, 14 - elapsed)),
    };
  }
  function valid(D, date) {
    return (
      typeof date === "string" &&
      /^\d{4}-\d{2}-\d{2}$/.test(date) &&
      D.shift(date, 0) === date &&
      D.shift(date, 14).length === 10
    );
  }
  function update(C, D, p, patch) {
    const v = plan(C, D, p);
    if (v.level === "preschool") throw Error("请先选择小学档案");
    const next = {
      scheduled: v.start,
      light: !!v.settings.light,
      boost: !!v.settings.boost,
    };
    if (patch.scheduled !== undefined) {
      const date = patch.scheduled;
      if (date !== "" && (!valid(D, date) || date < v.today))
        throw Error("请选择今天或之后的日期");
      next.scheduled = date;
    }
    if (typeof patch.light === "boolean") {
      next.light = patch.light;
      if (next.light) next.boost = false;
    }
    if (typeof patch.boost === "boolean") {
      next.boost = patch.boost;
      if (next.boost) next.light = false;
    }
    if (!C.save(v.key + "-settings", next))
      throw Error("设置未保存，请检查存储空间");
    return plan(C, D, p);
  }
  return { plan, update };
})();
if (typeof module !== "undefined") module.exports = Fortnight;
