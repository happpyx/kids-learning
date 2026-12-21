const test = require("node:test"),
  assert = require("node:assert/strict");
const E = require("../docs/eba"),
  D = require("../docs/daily");
const data = new Map(),
  day = D.date();
global.wx = {
  getStorageSync: (k) => data.get(k),
  setStorageSync: (k, v) => data.set(k, v),
};
test("只保存官方域名课程链接", () => {
  const url = "https://m.eyyb.vip/example";
  assert.equal(E.config({ words: url }).words, url);
  for (const words of [
    "javascript:alert(1)",
    "https://dinoenglish.com.example.com/x",
    "https://eyyb.vip@evil.test/y",
    "https://eyyb.vip/x?token=abc",
  ])
    assert.throws(() => E.config({ words }));
});
test("三个档案开始不计分，返回时确认，单词记录同时计学习和打卡", () => {
  for (const p of Object.keys(D.profiles)) {
    const c = E.course(p, {}, "words");
    E.begin(p, day, c);
    assert.equal(E.pending(p, D.shift(day, 1)), null);
    assert.throws(() => E.complete(D, p, day, "words", " "));
    assert.throws(() => E.complete(D, p, day, "lesson", "Unit 1"));
    const r = E.complete(D, p, day, "words", "Unit 1");
    const m = D.summary(day, p, [r]);
    assert.equal(m.pet.balance, 10);
    assert.equal(m.completed, 1);
    assert.equal(m.count, 1);
    assert.equal(D.summary(day, p, [r], "study").records.length, 1);
    E.pending(p, day, null);
    assert.throws(() => E.complete(D, p, day, "words", "Unit 1"));
  }
});
test("小程序学习后只记录一次，其他档案无法使用未完成的学习", () => {
  let page;
  global.Page = (obj) =>
    (page = {
      ...obj,
      setData(data) {
        Object.assign(this.data, data);
      },
    });
  wx.setNavigationBarTitle = () => {};
  wx.navigateBack = () => {};
  require("../miniprogram/pages/english/english");
  page.onLoad({ profile: "grade5", mode: "ear" });
  page.start();
  assert.equal(E.pending("grade3", day), null);
  const event = { detail: { value: { topic: "听课文" } } };
  page.submit(event);
  page.submit(event);
  assert.equal(data.get("daily-records-v1").length, 1);
  assert.equal(data.get("daily-records-v1")[0].type, "study");
});
