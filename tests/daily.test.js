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
    showModal: (opts) => opts.success({ confirm: true }),
    showToast() {},
    previewImage: (opts) => (preview = opts.urls[0]),
    chooseMedia: (opts) =>
      opts.success({ tempFiles: [{ tempFilePath: "test.jpg" }] }),
  };
  require("../miniprogram/pages/index/index");
  page.onLoad();
  page.onShow();
  page.onHide();
  const event = (dataset) => ({ currentTarget: { dataset } });
  for (const type of ["house", "house", "study", "sport", "homework"]) {
    page.edit(type);
    if (type === "sport") page.setData({ minutes: 25 });
    if (type === "homework") page.pick();
    page.save();
  }
  assert.equal(page.data.count, 4);
  assert.equal(page.data.records.length, 5);
  assert.equal(page.data.rows[3].detail, "1 条 · 25 分钟");
  page.child(event({ id: "grade5" }));
  assert.equal(page.data.count, 0);
  page.child(event({ id: "preschool" }));
  page.preview(event({ path: page.data.records[0].photo }));
  assert.equal(preview, "saved.jpg");
  page.remove(event({ index: 0 }));
  assert.equal(deleted, "saved.jpg");
  assert.equal(page.data.count, 3);
});
