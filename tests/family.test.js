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
  assert.equal(D.summary(day, "grade5", []).total, 7);
  assert.equal(D.summary(D.shift(day, 1), p, []).total, 6);
  assert.equal(D.summary(D.shift(day, -1), p, []).total, 7);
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
