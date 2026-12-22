// Small shared dashboard for the home page and the parental gate.
const Fortnight = (() => {
  const phases = [
    "基础摸底",
    ...Array(4).fill("前半册巩固"),
    ...Array(4).fill("后半册巩固"),
    "薄弱点突破",
    "易错题强化",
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
    const start = settings.start || today;
    const elapsed = Math.floor(
      (Date.parse(today) - Date.parse(start)) / 86400000,
    );
    const day = Math.min(15, Math.max(1, elapsed + 1));
    const days = phases.map((phase, i) => ({
      n: i + 1,
      phase,
      count: C.subjects.filter((s) => history[i + 1]?.[s]).length,
    }));
    const stats = C.subjects.map((s) => {
      const rounds = days.map((x) => history[x.n]?.[s]).filter(Boolean);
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
              " 题正确 · " +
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
          (focus ? "　多练 " + focus : ""),
      };
    });
    const label = settings.start
      ? "第 " +
        day +
        " 天 · " +
        days[day - 1].phase +
        " · " +
        days[day - 1].count +
        "/3"
      : "三科摸底 · 开始复习";
    const pending = C.subjects.filter((s) => !history[day]?.[s]);
    const todo = settings.start
      ? pending.length
        ? "今日待练 · " + pending.join("、")
        : "今天三科已完成"
      : "";
    return {
      todo,
      today,
      level,
      key,
      id,
      settings,
      history,
      start,
      day,
      days,
      stats,
      label,
      end: D.shift(start, 14),
      left: Math.max(0, 14 - elapsed),
    };
  }
  return { plan };
})();
if (typeof module !== "undefined") module.exports = Fortnight;
