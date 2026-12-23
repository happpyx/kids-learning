const test = require("node:test");
const assert = require("node:assert/strict");
const Trail = require("../docs/trail");
const C = require("../miniprogram/utils/companion");
const fs = require("node:fs");
test("地图路线依次经过五个地标，双端使用同一份坐标", () => {
  assert.equal(
    fs.readFileSync("docs/trail.js", "utf8"),
    fs.readFileSync("miniprogram/utils/trail.js", "utf8"),
  );
  assert.deepEqual([0, 25, 50, 75, 100].map(Trail.point), [
    [72, 223],
    [222, 207],
    [410, 193],
    [591, 206],
    [732, 199],
  ]);
  for (let i = 1; i <= 100; i++)
    assert.ok(Trail.point(i)[0] > Trail.point(i - 1)[0]);
});
test("跨周、查看历史和切换档案不会串用抵达动画，刷新不重复播放", () => {
  const store = new Map();
  global.wx = {
    getStorageSync: (k) => store.get(k),
    setStorageSync: (k, v) => store.set(k, v),
  };
  const q = {
    days: [{ day: "2026-01-05" }],
    index: 0,
    current: true,
    progress: 10,
  };
  Trail.journey(q, "grade3").save();
  const next = { ...q, index: 1, progress: 25 };
  assert.equal(Trail.journey(next, "grade5").unlock, false);
  Trail.journey({ ...q, current: false, progress: 70 }, "grade3").save();
  const j = Trail.journey(next, "grade3");
  assert.equal(j.from, 10);
  assert.equal(j.unlock, true);
  j.save();
  assert.equal(Trail.journey(next, "grade3").unlock, false);
  assert.equal(
    Trail.journey(
      { ...next, index: 2, days: [{ day: "2026-01-12" }] },
      "grade3",
    ).unlock,
    false,
  );
  delete global.wx;
});
test("八只灵宠六阶形态均使用原画，地图退出后停止绘制", () => {
  const ctx = new Proxy({}, { get: (o, k) => o[k] || (() => {}) });
  for (const b of C.pets)
    for (const level of [1,2,3,4,5,6]) {
      const buddy = C.evolve(b, { level, xp: 0 }),
        img = {};
      let draws = 0;
      ctx.drawImage = (i) => {
        assert.equal(i, img);
        draws++;
      };
      const map = Trail.mount(
        { getContext: () => ctx },
        buddy,
        {
          current: false,
          days: [{ day: "2026-01-05" }],
          nodes: [{ open: true }],
          progress: 0,
          index: 0,
        },
        "grade3",
        { path: "docs/art/", image: () => img, reduced: true },
      );
      assert.equal(img.src, "docs/art/" + buddy.form.image + ".webp");
      assert.ok(fs.existsSync(img.src));
      img.onload();
      assert.equal(draws, 1);
      map.tap(0);
      assert.equal(draws, 2);
      map.stop();
      map.tap(0);
      assert.equal(draws, 2);
    }
});
