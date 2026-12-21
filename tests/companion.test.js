const test = require("node:test"),
  assert = require("node:assert/strict");
const C = require("../miniprogram/utils/companion");
const cache = new Map();
global.wx = {
  getStorageSync: (k) => cache.get(k),
  setStorageSync: (k, v) => cache.set(k, v),
};
const g = "grade5",
  other = "grade3",
  day = "2026-09-01";
test("两年级上下册三科各有两讲，题目与解析完整", () => {
  let n = 0;
  for (const p of [g, other])
    for (const term of ["上册", "下册"])
      for (const subject of C.subjects) {
        const rows = C.list(p, "books", term, subject);
        assert.equal(rows.length, 2);
        for (const q of rows) {
          assert.ok(q.guide && q.example && q.options[q.answer] && q.why);
          assert.equal(q.edition.includes("湘少"), subject === "英语");
          n++;
        }
      }
  assert.equal(n, 24);
});
test("复习按档案去重、再错回到待复习", () => {
  const q = C.list(g, "books", "上册", "数学")[0];
  C.miss(g, q, "3", day);
  C.miss(g, q, "300", day);
  assert.equal(C.entries(g).length, 1);
  assert.equal(C.entries(g)[0].times, 2);
  assert.equal(C.entries(other).length, 0);
  C.retry(g, q, q.answer, day);
  assert.equal(C.list(g, "errors", "", "", true).length, 1);
  C.retry(g, q, 0, day);
  assert.equal(C.list(g, "errors", "", "", false)[0].times, 3);
});
test("宠物选择按档案保存，不修改账本", () => {
  C.choose(other, "dragon");
  C.choose(g, "deer");
  assert.equal(C.pet(g).id, "deer");
  assert.equal(C.pet(other).id, "dragon");
  assert.equal(C.pet("preschool").id, "evening");
  assert.equal(cache.has("daily-records-v1"), false);
});
test("错误答案才进错题本，答过的题不重复计错", () => {
  const s = {
    currentQuestion: { stem: "test", options: ["A", "B"], answer: 0 },
    activeSubject: "math",
  };
  C.capture(other, s, "answer", "0", day);
  assert.equal(C.entries(other).length, 0);
  C.capture(other, s, "answer", "1", day);
  s.answered = true;
  C.capture(other, s, "answer", "1", day);
  assert.equal(C.entries(other)[0].times, 1);
});
