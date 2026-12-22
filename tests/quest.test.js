const test = require("node:test"),
  assert = require("node:assert/strict");
const D = require("../docs/daily"),
  day = D.date(),
  profile = "grade3";
const make = (type, status = "") => ({
  id: type,
  type,
  title: type,
  profile,
  day,
  status,
  minutes: 0,
});
const tasks = [
  "house",
  "sport",
  "system",
  "dictation",
  "diary",
  "quote",
  "hanzi",
  "homework",
].map((t) => make(t));
function check(rows, p = profile, d = day) {
  return D.quest(D.summary(d, p, rows), rows);
}
test("多页作业、重复任务和待审核打卡按有效任务数计算", () => {
  const rows = [...tasks, make("sport"), make("homework", "pending")];
  assert.equal(check(rows).steps, 7);
  assert.equal(check(rows).box.prize, 8);
  rows.at(-1).status = "approved";
  assert.equal(check(rows).steps, 8);
  assert.equal(check(rows).days.find((d) => d.today).mark, "flower");
  assert.equal(check(rows, "preschool").steps, 0);
});
test("宝箱分三档发放，重领、撤回后重交和跨日不重复计分", () => {
  let rows = tasks.slice(0, 4);
  const prize = D.claim(rows, profile, day);
  assert.equal(D.reward(prize), 3);
  rows.push(...prize);
  assert.deepEqual(D.claim(rows, profile, day), []);
  assert.equal(D.summary(day, profile, rows).pet.balance, 43);
  assert.equal(check(rows).steps, 4);
  rows = [...tasks, ...prize];
  const rest = D.claim(rows, profile, day);
  assert.equal(D.reward(rest), 15);
  rows.push(...rest, ...prize);
  assert.equal(D.summary(day, profile, rows).pet.balance, 98);
  assert.equal(D.summary(day, profile, rows).records.length, 8);
  assert.equal(check(rows).box.state, "taken");
  assert.equal(D.claim(rows, profile, D.shift(day, -1)).length, 0);
});
test("幼儿园按四项解锁，跨周重置，历史可补领，未来不可领", () => {
  const past = D.shift(D.week(day).start, -1);
  const rows = tasks
    .slice(0, 2)
    .map((r) => ({ ...r, profile: "preschool", day: past }));
  assert.equal(check(rows, "preschool").steps, 0);
  assert.equal(check(rows, "preschool", past).box.prize, 3);
  const tomorrow = D.shift(day, 1);
  assert.equal(
    D.claim(
      rows.map((r) => ({ ...r, day: tomorrow })),
      "preschool",
      tomorrow,
    ).length,
    0,
  );
});
test("探索终点可达到，进度不超过路线长度", () => {
  const rows = Array.from({ length: 7 }, (_, i) =>
    tasks.map((r) => ({ ...r, day: D.shift(D.week(day).start, i - 7) })),
  ).flat();
  const q = check(rows, profile, D.shift(day, -7));
  assert.equal(q.progress, 100);
  assert.equal(q.index, 4);
  assert.equal(q.steps, 56);
});
test("微信首页切换日期、查看故事和领取宝箱", () => {
  let page;
  const data = new Map([["daily-records-v1", tasks]]);
  global.wx = {
    getFileSystemManager: () => ({}),
    pageScrollTo() {},
    getStorageSync: (k) => data.get(k),
    setStorageSync: (k, v) => data.set(k, v),
    showToast: ({ title }) => assert.fail(title),
  };
  global.Page = (options) =>
    (page = {
      ...options,
      setData(o) {
        for (const [k, v] of Object.entries(o)) {
          if (k.includes(".")) this.data.reaction[k.split(".")[1]] = v;
          else this.data[k] = v;
        }
      },
    });
  require("../miniprogram/pages/index/index");
  page.onLoad();
  page.setData({ profile });
  page.refresh();
  assert.equal(page.data.quest.box.prize, 18);
  page.gift();
  page.gift();
  assert.equal(page.data.pet.balance, 98);
  assert.equal(page.data.quest.steps, 8);
  page.node({ currentTarget: { dataset: { index: 0 } } });
  assert.ok(page.data.story);
  page.weekday({ currentTarget: { dataset: { day: D.shift(day, -1) } } });
  assert.equal(page.data.count, 0);
  page.stopScene();
});
