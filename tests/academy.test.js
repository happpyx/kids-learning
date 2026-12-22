const test = require("node:test"),
  assert = require("node:assert/strict");
const storage = new Map();
global.wx = {
  getStorageSync: (k) => storage.get(k),
  setStorageSync: (k, v) => storage.set(k, v),
};
const C = require("../miniprogram/utils/companion"),
  D = require("../miniprogram/utils/daily");
const day = D.date();
function desk(profile, subject, rows = []) {
  C.selectField(profile, subject);
  return C.desk(D.summary(day, profile, rows, "study"));
}
test("三个年龄段各学科有可进入的推荐和四列入口", () => {
  for (const profile of ["preschool", "grade3", "grade5"])
    for (const subject of C.subjects) {
      const a = desk(profile, subject);
      assert.ok(a.links.length > 0 && a.links.length <= 8);
      assert.ok(a.next.title);
      if (profile !== "preschool")
        assert.equal(
          a.next.id,
          C.list(profile, "books", "上册", subject, false)[0].clip,
        );
      for (const l of a.links)
        for (const file of [
          "docs/art/" + l.icon + ".svg",
          "miniprogram/art/" + l.icon + ".png",
        ])
          assert.ok(require("node:fs").existsSync(file), file);
    }
});
test("下册微课按孩子和学科记忆，跳播不计完成，记录成功后推荐下一课", () => {
  const p = "grade5",
    subject = "数学",
    rows = C.list(p, "books", "下册", subject, false);
  const q = rows[1],
    w = C.openClip(p, p, q);
  for (let i = 0; i <= 4; i++) C.tickClip(p, p, q, w, i, 10);
  assert.equal(desk(p, subject).next.percent, 40);
  assert.equal(desk(p, subject).next.id, q.clip);
  assert.equal(desk("grade3", subject).next.percent, 0);
  assert.equal(desk(p, "英语").next.percent, 0);
  const resumed = C.openClip(p, p, q);
  assert.equal(resumed.position, 4);
  assert.equal(C.tickClip(p, p, q, resumed, 10, 10), false);
  for (let i = 4; i <= 10; i++) C.tickClip(p, p, q, resumed, i, 10);
  assert.ok(resumed.watched);
  C.markClip(p, p, q, resumed, true);
  assert.equal(desk(p, subject).next.id, rows[2].clip);
});
test("幼儿园推荐未完成游戏，学习周记合并听写且隔离孩子与日期", () => {
  const p = "preschool",
    lesson = D.courseRecord(p, day, "pinyin", "拼音拼一拼");
  const english = D.englishRecord(p, day, {
    type: "dictation",
    title: "听音选图",
  });
  const rows = [
    lesson,
    english,
    { ...lesson, profile: "grade5" },
    { ...lesson, day: D.shift(day, -7) },
    { ...lesson, type: "sport" },
  ];
  assert.equal(desk(p, "语文", rows).next.id, "literacy");
  assert.equal(D.weekRows(rows, p, "study", D.week(day)).length, 2);
});
