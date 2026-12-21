// No child data is appended to an outbound URL.
const Eba = (() => {
  const home = "https://www.dinoenglish.com/";
  const modes = [
    {
      id: "words",
      name: "单词带读与听写",
      path: "巧记英语单词 → 单元词表 → 跟读、听写",
    },
    { id: "ear", name: "英语磨耳朵", path: "课本点读 → 选择单元 → 连听" },
    { id: "lesson", name: "英语教程", path: "课本点读或课文动画 → 选择单元" },
  ];
  function link(value) {
    const s = String(value || "").trim();
    if (
      s &&
      (s.length > 1600 ||
        !/^https:\/\/(?:[a-z0-9-]+\.)*(?:dinoenglish\.com|eyyb\.vip)\/[^\s\\<>"']+$/i.test(
          s,
        ) ||
        /[?&](?:token|access_token|password|sessionid)=/i.test(s))
    )
      throw Error("请使用 E英语宝官方 HTTPS 课程分享链接，不要填写登录凭据");
    return s;
  }
  function config(input) {
    const result = { unit: (input.unit || "").trim().slice(0, 35) };
    for (const m of modes) result[m.id] = link(input[m.id]);
    return result;
  }
  function course(p, plan, id) {
    const m = modes.find((x) => x.id === id) || modes[2];
    const a = plan.eba || {};
    return {
      ...m,
      unit: a.unit || "",
      url: link(a[m.id]),
      home,
      grade:
        p === "preschool"
          ? "幼儿园 · 亲子陪听"
          : p === "grade3"
            ? "湘少版 · 三年级"
            : "湘少版 · 五年级",
      path: p === "preschool" ? "请家长选择适龄内容，陪孩子听音和跟读" : m.path,
    };
  }
  function pending(p, day, change) {
    const key = "eba-journey-" + p;
    if (change !== undefined) {
      const value = JSON.stringify(change);
      if (typeof wx === "undefined") localStorage.setItem(key, value);
      else wx.setStorageSync(key, value);
    }
    const raw =
      typeof wx === "undefined"
        ? localStorage.getItem(key)
        : wx.getStorageSync(key);
    const value = raw && JSON.parse(raw);
    return value && value.day === day ? value : null;
  }
  function begin(p, day, c) {
    return pending(p, day, { day, mode: c.id, unit: c.unit, name: c.name });
  }
  function complete(D, p, day, mode, topic) {
    const current = pending(p, day);
    if (!current || current.mode !== mode || day !== D.date())
      throw Error("请重新开始今天的英语学习");
    if (!topic.trim()) throw Error("请填写完成的单元、单词或内容");
    const type =
      mode === "words" && D.choices(p, day).some((x) => x.id === "dictation")
        ? "dictation"
        : "study";
    const r = D.record(
      p,
      day,
      type,
      "E英语宝 · " + current.name + " · " + topic.trim(),
      0,
      "",
    );
    return { ...r, eba: mode };
  }
  return { modes, config, course, pending, begin, complete };
})();
if (typeof module !== "undefined") module.exports = Eba;
