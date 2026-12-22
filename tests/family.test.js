const test = require("node:test");
const assert = require("node:assert/strict");
const F = require("../docs/family"),
  D = require("../docs/daily"),
  C = require("../docs/companion");
const day = D.date(),
  p = "grade3";
const mem = new Map();
global.wx = {
  getStorageSync: (k) => mem.get(k),
  setStorageSync: (k, v) => mem.set(k, v),
};
test.beforeEach(() => {
  mem.clear();
  F.unlock("123456", "123456");
});
test("家长码、按人计划、日期、重复任务及周末", () => {
  assert.throws(() => F.unlock("111111"));
  assert.doesNotThrow(() => F.unlock("123456"));
  const cfg = {
    text: "读书\n浇花\n读书",
    goal: 2,
    schedule: 3,
    hidden: ["sport"],
    review: ["extra"],
    name: "小月",
  };
  F.configure(p, day, cfg);
  const rows = D.summary(day, p, []);
  assert.equal(rows.goal, 2);
  assert.equal(rows.rows.filter((t) => F.kind(t.id) === "extra").length, 2);
  assert.ok(!rows.rows.find((t) => t.id === "sport"));
  assert.equal(D.summary(day, "grade5", []).total, 8);
  assert.equal(D.summary(D.shift(day, 1), p, []).total, 7);
  assert.equal(D.summary(D.shift(day, -1), p, []).total, 8);
  assert.equal(
    F.active({ ...cfg, schedule: 2, extra: [1] }, "2026-06-07").length,
    1,
  );
  assert.equal(
    F.active({ ...cfg, schedule: 1, extra: [1] }, "2026-06-07").length,
    0,
  );
  const task = rows.rows.at(-1);
  const custom = D.record(p, day, task.id, "", 0, "");
  assert.equal(custom.title, "浇花");
  assert.equal(custom.status, "pending");
  assert.equal(D.wallet([F.decide(custom, true, "")], p).earned, 10);
});
test("写作正文、照片、出处与个人档案", () => {
  assert.throws(() => D.record(p, day, "diary", "标题", 0, ""), /正文/);
  const diary = D.record(p, day, "diary", "", 0, "", "正文".repeat(500));
  const quote = D.record(p, day, "quote", "", 0, "saved.jpg", "", "摘抄出处");
  assert.equal(diary.body.length, 1000);
  assert.equal(quote.source, "摘抄出处");
  assert.equal(D.summary(day, p, [diary, quote]).count, 2);
  assert.equal(D.summary(day, "grade5", [diary]).count, 0);
  assert.throws(
    () => D.record("preschool", day, "homework", "语文", 0, "saved"),
    /任务/,
  );
});
test("审核、隔天修改、原日期计分、不可重复审核", () => {
  const yesterday = D.shift(day, -1);
  const r = {
    ...D.record(p, day, "homework", "语文", 0, "1.jpg"),
    day: yesterday,
  };
  assert.throws(() => F.decide(r, false, " "), /修改/);
  const back = F.decide(r, false, "请拍清楚");
  assert.equal(D.summary(day, p, [back]).revisit, yesterday);
  assert.equal(D.wallet([back], p).balance, 0);
  const retry = D.record(
    p,
    yesterday,
    r.type,
    r.title,
    0,
    "2.jpg",
    "",
    "",
    back,
  );
  assert.equal(retry.id, r.id);
  assert.equal(D.summary(yesterday, p, [retry]).count, 0);
  assert.equal(F.dashboard(D, C, p, [retry]).pending.length, 1);
  const ok = F.decide(retry, true, "完成得很好");
  assert.equal(D.summary(yesterday, p, [ok]).count, 1);
  assert.equal(D.wallet([ok, { ...ok, id: "other" }], p).balance, 10);
  assert.throws(() => F.decide(ok, true, ""));
});
test("小程序家长页设置和审核", () => {
  let page;
  global.Page = (obj) =>
    (page = {
      ...obj,
      setData(patch) {
        Object.assign(this.data, patch);
      },
    });
  wx.showToast = () => {};
  wx.setNavigationBarTitle = () => {};
  require("../miniprogram/pages/parent/parent");
  const key = "daily-records-v1";
  const r = D.record(p, day, "house", "扫地", 0, "");
  mem.set(key, [r]);
  page.onLoad({ profile: p });
  page.unlock({ detail: { value: { pin: "123456" } } });
  assert.equal(page.data.pending.length, 1);
  page.decide({
    currentTarget: { dataset: { id: r.id } },
    detail: { value: { note: "谢谢" }, target: { dataset: { ok: "yes" } } },
  });
  assert.equal(mem.get(key)[0].status, "approved");
  assert.equal(page.data.pending.length, 0);
});

test("任务簿按档案与日期隔离，任务位置固定且刷新不影响计分", () => {
  const rows = ["house", "sport", "house"].map((type) =>
    D.record(
      p,
      day,
      type,
      type === "sport" ? "跑步" : "扫地",
      type === "sport" ? 10 : 0,
      "",
    ),
  );
  rows.forEach((r, i) => {
    if (r.status === "pending") rows[i] = F.decide(r, true, "");
  });
  const m = D.summary(day, p, rows);
  const initial = D.taskBook(m, D.taskBook(D.summary(day, p, [])));
  assert.deepEqual(
    initial.entries.map((t) => t.id),
    [
      "homework",
      "dictation",
      "hanzi",
      "diary",
      "quote",
      "house",
      "sport",
      "system",
    ],
  );
  assert.deepEqual(
    initial.entries.slice(5, 7).map((t) => t.id),
    ["house", "sport"],
  );
  assert.equal(initial.earned, 20);
  assert.equal(initial.gain, 20);
  const open = D.taskBook(m, initial);
  assert.equal(open.gain, 0);
  assert.deepEqual(
    open.entries.slice(5, 7).map((t) => t.mark),
    ["已完成", "已完成"],
  );
  const kid = D.taskBook(D.summary(day, "preschool", rows), open);
  assert.equal(kid.earned, 0);
  assert.ok(!kid.entries.some((t) => t.id === "homework"));
  const past = D.taskBook(D.summary(D.shift(day, -1), p, rows), open);
  assert.ok(past.entries.slice(5, 7).every((t) => t.mark === "未完成"));
  const partial = D.taskBook(D.summary(day, p, rows.slice(0, 1)));
  assert.deepEqual(
    partial.entries.slice(5, 7).map((t) => [t.id, t.mark]),
    [
      ["house", "已完成"],
      ["sport", "未完成"],
    ],
  );
});
test("自定义任务、待审核和退回修改各有入口，不计入已完成", () => {
  F.configure(p, day, {
    text: "读书\n浇花",
    goal: 1,
    schedule: 0,
    hidden: ["sport"],
    review: ["extra"],
    name: "",
  });
  const ids = D.choices(p, day)
    .slice(-2)
    .map((t) => t.id);
  const rows = ids.map((id) => D.record(p, day, id, "", 0, ""));
  rows[1] = F.decide(rows[1], false, "请补充记录");
  const m = D.summary(day, p, rows);
  const book = D.taskBook(m);
  const combined = book.entries.concat(
    D.taskBook(m, { ...book, page: 1 }).entries,
  );
  const extras = combined.filter((t) => ids.includes(t.id));
  assert.deepEqual(
    extras.map((t) => t.mark),
    ["待审核", "待修改"],
  );
  assert.equal(extras[1].revise, 1);
  assert.equal(book.earned, 0);
  assert.equal(book.entries.length, 8);
  assert.equal(combined.length, m.total);
});

test("学校作业保留必交科目详情和待提交状态", () => {
  F.configure(p, day, {
    text: "",
    goal: 1,
    schedule: 0,
    hidden: [],
    review: ["homework"],
    homework: ["语文", "数学", "英语", "其他作业"],
    name: "",
  });
  const m = D.summary(day, p, []);
  const b = D.taskBook(m);
  const learn = b.entries.find((t) => t.id === "homework");
  assert.equal(learn.detail, "待完成 语文、数学、英语、其他作业");
  assert.equal(learn.mark, "待提交");
});

test("两行入口逐页显示，作业优先选择尚未提交的必交科目", () => {
  F.configure(p, day, {
    text: "阅读\n浇花\n跳绳",
    goal: 1,
    schedule: 0,
    hidden: [],
    review: ["homework"],
    homework: ["数学", "英语"],
    name: "",
  });
  const rows = [D.record(p, day, "homework", "数学 练习册", 0, "math.jpg")];
  const m = D.summary(day, p, rows);
  const a = D.taskBook(m),
    b = D.taskBook(m, { ...a, page: 1 });
  assert.equal(a.entries.length, 8);
  assert.equal(
    new Set([...a.entries, ...b.entries].map((t) => t.id)).size,
    m.total,
  );
  const hw = D.schoolwork(p, day, rows);
  assert.equal(hw.subject, "英语");
  assert.equal(hw.subjects[1].status, "待审核");
  assert.equal(D.schoolwork(p, day, rows, rows[0]).suffix, "练习册");
});

test("多科多页统一提交，退回后只替换原页，所有页面通过才计一次分", () => {
  F.configure(p, day, {
    text: "",
    goal: 1,
    schedule: 0,
    hidden: [],
    review: ["homework"],
    homework: ["数学", "英语"],
    name: "",
  });
  const work = D.schoolwork(p, day, []);
  assert.throws(() => D.schoolBatch(p, day, work), /照片|拍照/);
  work.subjects[1].photos.push("math1", "math2");
  work.subjects[1].suffix = "练习册";
  work.subjects[2].photos.push("english1");
  const batch = D.schoolBatch(p, day, work);
  assert.deepEqual(
    batch.map((r) => r.title),
    ["数学 练习册 第1页", "数学 练习册 第2页", "英语"],
  );
  assert.equal(new Set(batch.map((r) => r.id)).size, 3);
  const rows = batch.map((r, i) => F.decide(r, i !== 1, "请重拍"));
  assert.equal(D.wallet(rows, p).earned, 0);
  const revision = D.schoolwork(p, day, rows, rows[1]);
  revision.subjects[1].photos[0] = "better";
  const [updated] = D.schoolBatch(p, day, revision, rows[1]);
  assert.equal(updated.id, rows[1].id);
  assert.equal(updated.photo, "better");
  assert.equal(updated.status, "pending");
  rows[1] = F.decide(updated, true, "");
  assert.equal(D.wallet(rows, p).earned, 10);
});
