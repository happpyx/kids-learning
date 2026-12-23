const test = require("node:test");
const assert = require("node:assert/strict");
const Daily = require("../miniprogram/utils/daily");
const day = Daily.date();
test("两端规则一致", () => {
  assert.equal(
    require("node:fs").readFileSync(require.resolve("../docs/daily"), "utf8"),
    require("node:fs").readFileSync(
      require.resolve("../miniprogram/utils/daily"),
      "utf8",
    ),
  );
});
test("跨年、闰日、日期及必填内容", () => {
  assert.equal(Daily.shift("2026-01-01", -1), "2025-12-31");
  assert.equal(Daily.shift("2024-03-01", -1), "2024-02-29");
  const record = (type, title, minutes) =>
    Daily.record("grade3", day, type, title, minutes, "");
  assert.throws(() => record("homework", "数学"), /照片/);
  assert.throws(() => record("house", " "), /内容/);
  for (const n of ["", "0", 2.5, 1441])
    assert.throws(() => record("sport", "跑步", n), /分钟/);
  assert.throws(
    () => Daily.record("grade3", Daily.shift(day, -1), "study", "阅读"),
    /日期/,
  );
});
test("微信端模拟保存、切换档案、同类多条、预览和删除照片", () => {
  let page, preview, deleted;
  const local = {};
  global.getApp = () => ({});
  global.Page = (p) =>
    (page = {
      ...p,
      setData(update) {
        Object.assign(this.data, update);
      },
    });
  global.wx = {
    getFileSystemManager: () => ({
      saveFile: (opts) => opts.success({ savedFilePath: "saved.jpg" }),
      unlink: (opts) => (deleted = opts.filePath),
    }),
    getStorageSync: (key) => local[key],
    setStorageSync: (key, data) => (local[key] = data),
    setStorage: ({ key, data }) => (local[key] = data),
    navigateTo(opts) {
      if (opts.url.includes("decision"))
        return opts.events.answer({ confirm: true });
      const handlers = {};
      const channel = {
        on: (k, f) => (handlers[k] = f),
        emit: (k, data) => handlers[k](data),
      };
      entry.getOpenerEventChannel = () => channel;
      entry.onLoad();
      opts.success({ eventChannel: channel });
    },
    setNavigationBarTitle() {},
    navigateBack() {
      page.refresh();
    },
    showToast() {},
    previewImage: (opts) => (preview = opts.urls[0]),
    chooseMedia: (opts) =>
      opts.success({ tempFiles: [{ tempFilePath: "test.jpg" }] }),
  };
  require("../miniprogram/pages/entry/entry");
  const entry = page;
  require("../miniprogram/pages/index/index");
  page.onLoad();
  page.onShow();
  page.onHide();
  const event = (dataset) => ({ currentTarget: { dataset } });
  page.child(event({ id: "grade3" }));
  for (const type of ["house", "house", "study", "sport", "homework"]) {
    page.edit(type);
    if (type === "sport") entry.setData({ minutes: 25 });
    if (type === "homework") entry.pick();
    entry.save();
  }
  assert.equal(page.data.count, 3);
  assert.equal(page.data.records.length, 4);
  assert.equal(page.data.rows[3].detail, "1 条 · 25 分钟");
  page.child(event({ id: "grade5" }));
  assert.equal(page.data.count, 0);
  page.child(event({ id: "grade3" }));
  page.preview(event({ path: page.data.records[0].photo }));
  assert.equal(preview, "saved.jpg");
  page.remove(event({ index: 0 }));
  assert.equal(deleted, "saved.jpg");
  assert.equal(page.data.count, 2);
});
test("幼儿园有四项且不含作业；学习独立；每类每天只得一次奖励", () => {
  const child = "preschool";
  const add = (type) => Daily.record(child, day, type, "记录", 0, "");
  assert.throws(() => add("homework"), /任务/);
  const list = [add("study"), add("study"), add("house"), add("system")];
  const daily = Daily.summary(day, child, list);
  assert.deepEqual(
    daily.rows.map((t) => t.id),
    ["system", "house", "sport", "dictation"],
  );
  assert.equal(list[3].title, Daily.mission(day));
  assert.equal(daily.count, 2);
  assert.equal(daily.completed, 2);
  assert.equal(daily.pet.balance, 30);
  assert.equal(Daily.summary(day, "grade3", list).total, 8);
  assert.equal(Daily.wallet(list, "grade3").balance, 0);
  for (let i = 0; i < 3; i++) list.push(Daily.spend(list, child, "feed"));
  assert.equal(Daily.wallet(list, child).level, 2);
  assert.throws(() => Daily.spend(list, child, "play"), /不够/);
  assert.equal(Daily.wallet(list.slice(1), child).balance, 0);
  assert.equal(Daily.wallet(list.slice(2), child).balance, -10);
});
test("喂食和陪玩不影响今日获得的积分和历练进度", () => {
  const p = "grade3";
  const records = ["study", "house", "feed", "play"].map((type) => ({
    profile: p,
    day,
    type,
  }));
  const m = Daily.summary(day, p, records, "daily");
  assert.equal(m.pet.todayEarned, 20);
  assert.equal(m.pet.balance, 5);
  assert.equal(Daily.taskBook(m).earned, 20);
});
