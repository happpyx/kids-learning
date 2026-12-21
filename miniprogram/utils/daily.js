// Both clients use local calendar dates, including across daylight saving changes.
const Daily = (() => {
  const profiles = {
    preschool: "幼儿园小班",
    grade3: "三年级",
    grade5: "五年级",
  };
  const tasks = [
    {
      id: "study",
      name: "每日学习",
      hint: "分龄练习",
      options: ["自主阅读", "课外学习", "分龄练习"],
    },
    {
      id: "homework",
      name: "学校作业",
      hint: "拍照留存",
      options: ["语文", "数学", "英语", "其他作业"],
    },
    {
      id: "house",
      name: "家务劳动",
      hint: "记录小帮忙",
      options: ["整理房间", "洗碗", "扫地", "收玩具"],
    },
    {
      id: "sport",
      name: "运动锻炼",
      hint: "记录运动时长",
      options: ["跳绳", "跑步", "骑车", "球类"],
    },
  ];
  const pad = (n) => String(n).padStart(2, "0");
  function date(d = new Date()) {
    return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
  }
  function shift(day, n) {
    const d = new Date(day + "T12:00:00");
    d.setDate(d.getDate() + n);
    return date(d);
  }
  function summary(day, profile, records) {
    const d = new Date(day + "T12:00:00");
    const today = day === date();
    const rows = tasks.map((t) => {
      const entries = records.filter((r) => r.type === t.id);
      const total = entries.reduce((n, r) => n + r.minutes, 0);
      return {
        ...t,
        count: entries.length,
        detail: entries.length
          ? entries.length +
            " 条 · " +
            (total ? total + " 分钟" : entries[0].title)
          : t.id === "study"
            ? {
                preschool: "拼音与识字",
                grade3: "语数英练习",
                grade5: "公式与审题",
              }[profile]
            : t.hint,
      };
    });
    return {
      profiles: Object.keys(profiles).map((id) => ({ id, name: profiles[id] })),
      profile,
      day,
      today,
      rows,
      records,
      count: rows.filter((t) => t.count).length,
      label:
        d.getMonth() +
        1 +
        "月" +
        d.getDate() +
        "日 · 周" +
        "日一二三四五六"[d.getDay()],
    };
  }
  function record(profile, day, type, title, minutes, photo) {
    if (day !== date()) throw Error("日期已变化，请回到今天重新打卡");
    title = title.trim();
    if (!title) throw Error("请选择或填写打卡内容");
    if (type === "homework" && !photo)
      throw Error("请先拍照或选择一张作业照片");
    const n = type === "sport" ? Number(minutes) : 0;
    if (type === "sport" && (!Number.isInteger(n) || n < 1 || n > 1440))
      throw Error("请填写 1 至 1440 分钟的整数时长");
    return {
      id: Date.now() + "-" + Math.random().toString(36).slice(2),
      profile,
      day,
      type,
      title: title.slice(0, 60),
      minutes: n,
      photo,
      time: new Date().toTimeString().slice(0, 5),
    };
  }
  return { profiles, tasks, date, shift, summary, record };
})();
if (typeof module !== "undefined") module.exports = Daily;
