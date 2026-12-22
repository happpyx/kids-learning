const test = require("node:test"),
  assert = require("node:assert/strict");
const memory = new Map();
global.wx = {
  getStorageSync: (k) => memory.get(k),
  setStorageSync: (k, v) => memory.set(k, v),
};
const F = require("../miniprogram/utils/family"),
  C = require("../miniprogram/utils/companion"),
  D = require("../miniprogram/utils/daily"),
  W = require("../miniprogram/pages/shelf/workshop"),
  E = require("../miniprogram/utils/english"),
  { S, handle } = require("../miniprogram/utils/learning");
const today = D.date(),
  p = "grade5",
  books = C.list(p, "books", "上册", "数学", false);
test.beforeEach(() => memory.clear());
function configure(day, syllabus) {
  F.unlock("123456", "123456");
  F.configure(p, day, {
    name: "",
    hidden: [],
    text: "",
    goal: 1,
    schedule: 0,
    review: [],
    syllabus,
  });
}
test("周末、上学日与教材起点独立，连学数学不能代替英语", () => {
  const monday = D.week(today).start;
  configure(monday, [{ pace: 3 }, { pace: 1, clip: "5bm2" }, { pace: 2 }]);
  const records = books
    .slice(0, 3)
    .map((q) => ({
      ...D.courseRecord(p, today, "clip-" + q.clip, "数学 · " + q.topic),
      day: monday,
    }));
  const day = D.summary(monday, p, records, "study");
  assert.equal(day.completed, 1);
  assert.equal(day.goal, 2);
  assert.equal(day.actual, 3);
  assert.deepEqual(
    day.targets.map((x) => x.subject),
    ["数学", "英语"],
  );
  assert.deepEqual(
    D.summary(D.shift(monday, 6), p, [], "study").targets.map((x) => x.subject),
    ["语文", "数学"],
  );
  C.selectField(p, "数学");
  assert.equal(C.desk(day).next.id, "5bm2");
  assert.equal(D.summary(today, "grade3", [], "study").targets.length, 0);
  records.push({
    ...D.englishRecord(p, today, { title: "英语磨耳朵", type: "study" }),
    day: monday,
  });
  assert.ok(
    D.summary(monday, p, records, "study").targets.every((x) => x.done),
  );
});
test("乱序补课和重看不再推荐已完成课程，待练习与目录一致", () => {
  C.selectField(p, "数学");
  const desk = () => C.desk(D.summary(today, p, [], "study"));
  for (const q of [books[1], books[0]])
    C.markClip(p, p, q, C.openClip(p, p, q), true);
  C.openClip(p, p, books[1]);
  assert.equal(desk().next.id, books[2].clip);
  const w = C.openClip(p, p, books[2]);
  w.watched = true;
  C.markClip(p, p, books[2], w);
  assert.equal(desk().next.cta, "继续练习");
  assert.equal(W.catalog(C, p, p, books)[2].status, "待练习");
});
test("全册反复点击错项仍然答错，退出不丢解析和订正记录", () => {
  let total = 0;
  for (const child of ["grade3", "grade5"])
    for (const subject of C.subjects)
      for (const term of ["上册", "下册"])
        for (const b of C.list(child, "books", term, subject, false)) {
          memory.clear();
          const start = () => W.session(C, D, child, "books", subject, b);
          let r = start();
          for (let j = 0; j < 2; j++) {
            const a = r.state().q.answer,
              wrong = (a + 1) % r.state().q.options.length;
            r.answerAt(wrong);
            r = start();
            assert.equal(r.state().pick, wrong);
            r.advance();
            assert.equal(r.answerAt(wrong).correct, false);
            r.advance();
            assert.equal(r.answerAt(a).correct, true);
            r.advance();
            total++;
          }
          assert.equal(C.due(child, today), 0);
          assert.match(
            C.accuracy(child, today, subject),
            /首次 0%（0\/2）.*订正 50%（2\/4）/,
          );
        }
  assert.equal(total, 430);
});
test("幼儿园续练、翻卡进度按娃保存，成功记录后清理", () => {
  const start = (child = "preschool") =>
    W.session(C, D, child, "buds", "数学", null);
  const s = start();
  s.answerAt(s.state().q.answer);
  s.advance();
  assert.equal(start().state().pos, 1);
  assert.equal(start("grade3").state().pos, 0);
  C.clearActivity("preschool", "preschool", "buds-数学");
  assert.equal(start().state().pos, 0);
  handle("open-game", "literacy");
  handle("flip-card");
  handle("next-card");
  C.saveActivity("preschool", "preschool", S);
  handle("open-game", "literacy");
  C.restoreActivity("preschool", "preschool", "literacy", S, handle);
  assert.equal(S.cardIndex, 1);
  assert.deepEqual(S.seenCards, [0]);
});
test("英语听写恢复乱序、未提交文本和已答反馈，不重记成绩", () => {
  const start = () =>
    E.lesson(
      p,
      today,
      "read",
      () => {},
      {
        stop() {},
        play(a, b, end) {
          end();
        },
      },
      () => {},
      undefined,
      C,
    );
  const s = start();
  s.update();
  s.act("play");
  for (let i = 0; i < 6; i++) s.act("next");
  assert.equal(s.s.mode, "test");
  const first = s.s.item.word;
  s.s.typed = "ab";
  s.checkpoint();
  s.destroy();
  const t = start();
  t.update();
  assert.equal(t.s.typed, "ab");
  assert.equal(t.s.item.word, first);
  t.act("answer", first);
  t.destroy();
  const u = start();
  u.update();
  assert.equal(u.s.result.ok, true);
  assert.equal(u.s.score, 1);
  assert.match(C.accuracy(p, today), /1\/1/);
  u.commit();
  u.pause();
  assert.equal(start().s.mode, "read");
});
test("复习按科目筛选，首次、订正和隔日复习分别记录", () => {
  const q = books[0];
  C.miss(p, q, "x", D.shift(today, -1));
  C.retry(p, q, q.answer, D.shift(today, -1));
  const c = C.list(p, "books", "上册", "语文", false)[0];
  C.miss(p, c, "x", today);
  const r = W.session(
    C,
    D,
    p,
    "errors",
    "数学",
    W.dueList(C, p, today, "数学")[0],
    "数学",
  );
  assert.equal(r.answerAt(r.state().q.answer).remaining, 0);
  assert.equal(C.due(p, today), 1);
  assert.match(
    C.weeklyPractice(p, D.week(today))[0].lines[0],
    /数学.*复习 1\/1/,
  );
});
test("未完成的错题订正退出后可继续，纠正后不重复记录", () => {
  const b = books[0];
  C.miss(p, b, "x", today);
  const start = () => W.session(C, D, p, "errors", "数学", C.entries(p)[0]);
  let r = start();
  const a = r.state().q.answer;
  r.answerAt((a + 1) % b.options.length);
  r = start();
  assert.ok(r.state().pick >= 0);
  r.advance();
  r.answerAt(a);
  assert.equal(C.due(p, today), 0);
  assert.equal(start().state().pick, -1);
});
test("微信家长中心可调整分科频次与下册起点", () => {
  let page;
  global.Page = (x) => (page = x);
  global.wx.showToast = ({ title }) => assert.equal(title, "计划已保存");
  require("../miniprogram/pages/parent/parent");
  page.setData = function (patch) {
    for (const [k, v] of Object.entries(patch)) {
      const m = /syllabus\[(\d+)\]\.(\w+)/.exec(k);
      if (m) this.data.syllabus[m[1]][m[2]] = v;
      else this.data[k] = v;
    }
  };
  F.unlock("123456", "123456");
  page.refresh(p);
  const pick = (field, value) =>
    page.setStudy({
      currentTarget: { dataset: { i: 1, field } },
      detail: { value },
    });
  pick("pace", 1);
  pick("index", page.data.syllabus[1].clips.indexOf("5bm2"));
  page.save({
    detail: {
      value: {
        visible: [],
        homework: [],
        review: [],
        name: "",
        goal: 1,
        text: "",
      },
    },
  });
  assert.equal(F.plan(p, today).syllabus[1].clip, "5bm2");
  assert.equal(F.plan(p, today).syllabus[1].pace, 1);
});
test("五年级公式和审题独立恢复", () => {
  D.start(p, "formula", S, handle);
  handle("pick-formula", S.formulaQuestion.answer);
  handle("next-formula");
  C.saveActivity(p, p, S);
  D.start(p, "read", S, handle);
  for (const i of [0, 1, 2]) if (!S.chips[i].on) handle("chip", i);
  handle("next-step");
  handle("next-step");
  C.saveActivity(p, p, S);
  S.formulaIndex = 0;
  S.readStep = 0;
  C.restoreActivity(p, p, "read", S, handle);
  C.restoreActivity(p, p, "formula", S, handle);
  assert.equal(S.formulaIndex, 1);
  assert.equal(S.readStep, 1);
});
