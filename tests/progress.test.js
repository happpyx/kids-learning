const test = require("node:test"),
  assert = require("node:assert/strict");
const D = require("../miniprogram/utils/daily"),
  C = require("../miniprogram/utils/companion"),
  F = require("../miniprogram/utils/family"),
  { S, handle } = require("../miniprogram/utils/learning");
const p = "grade3",
  day = D.date(),
  mem = new Map();
global.wx = {
  getStorageSync: (k) => mem.get(k),
  setStorageSync: (k, v) => mem.set(k, v),
};
F.unlock("100123", "100123");
test("学科未作答不能跳题；同一练习重做保留记录只计一次", () => {
  handle("switch-sub", "math");
  for (let i = 0; i < 5; i++) handle("next-q");
  assert.equal(S.currentIndex, 0);
  assert.equal(D.completion(p, S, "next-q"), "");
  const r = D.courseRecord(p, day, "math", "数学");
  const request = D.manual(D.record(p, day, "study", "英语", 0, ""));
  const m = D.summary(day, p, [r, { ...r, id: "2" }, request], "study");
  assert.equal(m.records.length, 3);
  assert.equal(m.completed, 1);
  assert.equal(m.lessons[2].done, false);
  assert.equal(D.studyCount([F.decide(request, true, ""), r]), 2);
  assert.throws(() => F.verify("123456"));
  assert.doesNotThrow(() => F.verify("100123"));
});
test("幼儿园翻卡、选词需实际参与", () => {
  handle("open-game", "literacy");
  for (let i = 0; i < 10; i++) handle("next-card");
  assert.equal(S.gameReady, false);
  for (let i = 0; i < 10; i++) {
    handle("flip-card");
    handle("next-card");
  }
  assert.equal(S.gameReady, true);
  handle("open-game", "english");
  assert.equal(S.gameReady, false);
  for (let i = 0; i < 6; i++) {
    handle("pick-eng", S.englishAnswer);
    handle("next-word");
  }
  assert.equal(S.gameReady, true);
});
test("作业须覆盖当日全部科目且逐页过审，撤回或退回后重算", () => {
  F.configure(p, day, {
    goal: 2,
    text: "",
    name: "",
    schedule: 0,
    hidden: [],
    homework: ["语文", "数学"],
    review: ["homework"],
  });
  const pages = ["语文", "数学", "数学"].map((t) =>
    D.record(p, day, "homework", t, 0, "image"),
  );
  const approved = pages.map((r) => F.decide(r, true, ""));
  for (const rows of [
    approved.slice(0, 1),
    [...approved.slice(0, 2), pages[2]],
    [...approved.slice(0, 2), F.decide(pages[2], false, "重拍")],
  ]) {
    const m = D.summary(day, p, rows);
    assert.equal(m.count, 0);
    assert.equal(m.pet.balance, 0);
  }
  assert.equal(D.wallet(approved, p).balance, 10);
  assert.equal(D.summary(day, p, approved).count, 1);
  assert.deepEqual(F.plan(p, D.shift(day, 1)).homework, []);
});
test("听力、听写和英语练习各自计进度", () => {
  const rows = ["study", "dictation"].map((type) =>
    D.englishRecord(p, day, { title: "主题", type }),
  );
  const m = D.summary(day, p, rows, "study");
  assert.equal(m.listening, true);
  assert.equal(m.completed, 2);
  assert.equal(m.lessons[2].done, false);
  rows.push(D.courseRecord(p, day, "english", "英语"));
  const n = D.summary(day, p, rows, "study");
  assert.equal(n.completed, 3);
  assert.equal(n.lessons[2].done, true);
});
test("题目重排不改变答案和原题；拉进度条无法完成视频", () => {
  for (const profile of ["grade3", "grade5"])
    for (const term of ["上册", "下册"])
      for (const subject of C.subjects)
        for (const q of C.list(profile, "books", term, subject)) {
          const text = q.options[q.answer],
            b = C.shuffle(q);
          assert.equal(b.options[b.answer], text);
          assert.notEqual(q.options, b.options);
        }
  const a = {};
  assert.equal(C.watch(a, 29, 30), false);
  for (let i = 0; i <= 26; i++) assert.equal(C.watch(a, i, 30), false);
  assert.equal(C.watch(a, 27, 30), true);
});
