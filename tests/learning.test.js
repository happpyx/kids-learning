const test = require("node:test");
const assert = require("node:assert/strict");
const { S, handle } = require("../miniprogram/utils/learning");
const D = require("../miniprogram/utils/daily");
const fs = require("node:fs");
test("两端题库与答题逻辑一致", () => {
  const load = (name) =>
    fs.readFileSync(require.resolve("../docs/" + name), "utf8");
  assert.equal(
    fs.readFileSync(require.resolve("../miniprogram/utils/learning"), "utf8"),
    load("data") +
      "\n" +
      load("actions") +
      "\nmodule.exports = { S, SUBJECTS, LETTERS, handle };\n",
  );
});
test("六门课程逐题讲解，读完最后一题才完成", () => {
  for (const g of ["grade3", "grade5"]) {
    for (const id of ["math", "chinese", "english"]) {
      const key = id + (g === "grade5" ? "5" : "");
      D.start(g, key, S, handle);
      assert.equal(S.questions.length, 5);
      for (const [i, q] of S.questions.entries()) {
        assert.ok(q.topic && q.guide && q.why && q.options[q.answer]);
        handle("answer", (q.answer + (i % 2)) % 3);
        assert.equal(S.isCorrect, i % 2 === 0);
        assert.equal(D.completion(g, S, "answer"), "");
        handle("next-q");
        assert.equal(D.completion(g, S, "next-q"), i === 4 ? key : "");
      }
    }
  }
});
test("审题先检查条件，最后保留解析直到主动确认", () => {
  handle("next-step");
  assert.equal(S.readStep, 0);
  for (const i of [0, 1, 2]) handle("chip", i);
  handle("next-step");
  assert.ok(S.readOk);
  handle("next-step");
  handle("step2", "先算还剩几个");
  handle("next-step");
  handle("final", "14");
  assert.match(S.readFeedback, /解析/);
  assert.equal(D.completion("grade5", S, "final"), "");
  assert.equal(D.completion("grade5", S, "finish-read"), "read");
});
test("拼音与幼儿听读材料", () => {
  handle("open-game", "pinyin");
  handle("pick-sm", "h");
  handle("pick-ym", "o");
  assert.equal(S.pinyinChar, "");
  handle("pick-ym", "e");
  assert.equal(S.pinyinChar, "喝");
  for (let i = 0; i < 28; i++)
    assert.ok(
      fs
        .readFileSync(__dirname + "/../docs/audio/" + i + ".mp3")
        .equals(
          fs.readFileSync(__dirname + "/../miniprogram/audio/" + i + ".mp3"),
        ),
    );
});
