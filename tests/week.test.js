const test = require("node:test"),
  assert = require("node:assert/strict");
const Daily = require("../docs/daily"),
  math = require("../docs/arithmetic");
test("跨年按周查阅只返回该孩子该任务的打卡", () => {
  const week = Daily.week("2026-01-04");
  assert.equal(week.start, "2025-12-29");
  assert.equal(week.end, "2026-01-04");
  const row = {
    day: week.start,
    type: "quote",
    profile: "grade3",
    time: "08:00",
  };
  assert.equal(
    Daily.weekRows(
      [
        row,
        { ...row, profile: "grade5" },
        { ...row, type: "diary" },
        { ...row, day: "2026-01-05" },
      ],
      "grade3",
      "quote",
      week,
    ).length,
    1,
  );
});
test("无效算式不收录，同一错题重复核对不重复记入", () => {
  const items = [],
    C = {
      entries: () => items,
      miss: (child, q, choice, day) => items.push({ ...q, child, choice, day }),
    };
  for (const bad of ["1÷0=0", "3÷2=1", "2+2", "一加一", "1+2=3+4"])
    assert.throws(() => math.check(bad));
  for (let i = 0; i < 2; i++)
    math.collect(C, "grade5", "2026-01-01", "12+8=21\n2-5=-3\n6×9=54\n36/4=8");
  assert.deepEqual(
    items.map((x) => x.options[x.answer]),
    ["20", "9"],
  );
});
test("微信草稿隔离，提交失败保留持久照片，重试成功清稿", () => {
  let page,
    fail = true;
  const data = new Map(),
    files = new Set();
  global.Page = (p) =>
    (page = {
      ...p,
      setData(v) {
        Object.assign(this.data, v);
      },
    });
  global.wx = {
    env: { USER_DATA_PATH: "local" },
    getFileSystemManager: () => ({
      copyFileSync: (src, dst) => files.add(dst),
      unlink: ({ filePath }) => files.delete(filePath),
    }),
    getStorageSync: (k) => structuredClone(data.get(k)),
    setStorageSync(k, v) {
      if (fail && k === "daily-records-v1") throw Error();
      data.set(k, structuredClone(v));
    },
    removeStorageSync: (k) => data.delete(k),
    showToast() {},
    navigateBack() {},
  };
  require("../miniprogram/pages/entry/entry");
  const open = (profile = "grade3", day = Daily.date()) => {
    page.setData({ profile, day });
    page.edit("homework");
  };
  open();
  page.updatePhotos(0, ["a", "b"]);
  page.selectSubject({ currentTarget: { dataset: { index: 1 } } });
  page.nameWork({ detail: { value: "口算" } });
  page.updatePhotos(1, ["c"]);
  open("grade5");
  assert.equal(page.data.photoCount, 0);
  open("grade3", "2020-11-11");
  assert.equal(page.data.photoCount, 0);
  open();
  assert.equal(page.data.photoCount, 3);
  assert.equal(page.data.work.subjects[1].suffix, "口算");
  page.save();
  open();
  assert.equal(page.data.photoCount, 3);
  fail = false;
  page.save();
  open();
  assert.equal(page.data.photoCount, 0);
  assert.equal(files.size, 3);
  assert.ok(data.get("daily-records-v1").every((r) => files.has(r.photo)));
});
