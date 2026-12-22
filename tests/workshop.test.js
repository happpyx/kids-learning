const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const store = new Map();
global.wx = {
  getStorageSync: (k) => store.get(k),
  setStorageSync: (k, v) => store.set(k, v),
  pageScrollTo() {},
  setNavigationBarTitle() {},
  createVideoContext() {
    return { pause() {} };
  },
};
const C = require("../miniprogram/utils/companion"),
  D = require("../miniprogram/utils/daily"),
  W = require("../miniprogram/pages/shelf/workshop"),
  times = require("../docs/times");
const p = "grade3",
  day = D.date(),
  books = C.list(p, "books", "上册", "数学", false);
test.beforeEach(() => store.clear());
test("12 册共 215 讲，每讲三段视频及两道可区分的题目", () => {
  const keys = new Set();
  for (const profile of ["grade3", "grade5"])
    for (const term of ["上册", "下册"])
      for (const subject of C.subjects) {
        const raw = C.list(profile, "books", term, subject, false);
        assert.ok(raw.length);
        for (const q of W.catalog(C, profile, profile, raw)) {
          assert.ok(q.theme, q.clip);
          assert.ok(fs.existsSync("docs/clips/" + q.clip + ".mp4"));
          const steps = W.sections(q);
          assert.equal(steps.length, 3);
          steps.forEach((x, i) => {
            assert.ok(x.body && x.at < times[q.clip][i + 1]);
            assert.equal(W.segment(q.clip, x.at), i);
          });
          for (const r of W.exercises(q)) {
            const key = profile + subject + r.stem;
            assert.ok(!keys.has(key), key);
            keys.add(key);
            assert.ok(
              r.why &&
                r.options[r.answer] &&
                new Set(r.options).size === r.options.length,
              r.stem,
            );
            assert.equal(C.shuffle(r).options.length, r.options.length);
          }
        }
      }
  assert.equal(keys.size, 430);
  assert.equal(Object.keys(W.bank).length, 215);
});
test("幼儿园每科六题，音频在两端存在，练完才能记录", () => {
  for (const sub of C.subjects) {
    const run = W.session(C, D, "preschool", "buds", sub, null);
    for (let i = 0; i < 6; i++) {
      const { q } = run.state();
      assert.ok(q.guide && q.pic && q.why);
      if (sub !== "数学")
        for (const root of ["docs", "miniprogram"])
          assert.ok(fs.existsSync(root + "/audio/" + q.audio + ".mp3"));
      assert.equal(run.record(), null);
      run.answerAt(q.answer);
      run.advance();
    }
    assert.equal(run.record().id, "buds-" + sub);
  }
});
test("订正保持选项位置、逐课续练，快进不能代替观看，按期复习直至掌握", () => {
  const start = (q) => W.session(C, D, p, "books", "数学", q);
  let s = start(books[0]);
  const a = s.state().q.answer;
  assert.equal(s.answerAt(1 - a).correct, false);
  assert.equal(C.due(p, day), 1);
  assert.equal(s.advance().q.answer, a);
  s.answerAt(s.state().q.answer);
  s.advance();
  assert.equal(C.due(p, day), 0);
  start(books[1]);
  s = start(books[0]);
  assert.equal(s.state().pos, 1);
  s.answerAt(s.state().q.answer);
  C.tickClip(p, p, books[0], s.watch, 32, 33);
  assert.equal(s.record(), null);
  for (let t = 0; t <= 33; t++) C.tickClip(p, p, books[0], s.watch, t, 33);
  assert.equal(s.record().clip.clip, books[0].clip);
  C.markClip(p, p, books[0], s.watch, true);
  start(books[1]);
  assert.equal(W.catalog(C, p, p, books)[0].status, "已学完");
  const q = C.entries(p)[0];
  for (const days of [0, 1, 3, 7, 14, 30]) {
    const d = D.shift(day, days);
    assert.equal(W.dueList(C, p, d).length, days ? 1 : 0);
    W.answer(C, p, q, q.answer, d, true);
    assert.equal(C.due(p, d), 0);
  }
  assert.ok(C.entries(p)[0].mastered);
});
test("微信端错题批量复习、回看对应课文、切换孩子", () => {
  let page;
  global.Page = (x) => (page = x);
  require("../miniprogram/pages/shelf/shelf");
  page.setData = function (data, done) {
    Object.assign(this.data, data);
    done?.();
  };
  for (const q of books.slice(0, 2)) C.miss(p, q, "x", day);
  assert.equal(C.due("grade5", day), 0);
  page.onLoad({ profile: p, mode: "errors" });
  page.due();
  const clip = page.data.q.clip;
  page.attempt({ currentTarget: { dataset: { id: page.data.q.answer } } });
  page.advance();
  assert.notEqual(page.data.q.clip, clip);
  assert.equal(C.due(p, day), 1);
  page.source();
  assert.equal(page.data.mode, "books");
  assert.equal(page.data.steps.length, 3);
});
test("分科闯关换序后恢复选择，完成清理进度", () => {
  const { S, handle } = require("../miniprogram/utils/learning");
  handle("switch-sub", "english");
  handle("answer", 0);
  handle("next-q");
  handle("answer", 1);
  const choice = S.currentQuestion.options[1];
  C.saveRound(p, S);
  handle("switch-sub", "english");
  C.resumeRound(p, S);
  assert.equal(S.currentIndex, 1);
  assert.equal(S.currentQuestion.options[S.selected], choice);
  C.saveRound(p, { activeSubject: "english", taskFinished: true });
  handle("switch-sub", "english");
  C.resumeRound(p, S);
  assert.equal(S.currentIndex, 0);
});
