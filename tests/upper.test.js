const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const C = require("../miniprogram/utils/companion"),
  D = require("../miniprogram/utils/daily"),
  F = require("../miniprogram/utils/family"),
  R = require("../miniprogram/pages/shelf/revision"),
  P = require("../miniprogram/utils/fortnight");
const mem = new Map();
global.wx = {
  getStorageSync: (k) => mem.get(k),
  setStorageSync: (k, v) => mem.set(k, v),
};
test("两版各年级上册三科十五天均可出题", () => {
  for (const legacy of [false, true]) {
    mem.clear();
    F.initBooks(legacy);
    for (const p of ["grade3", "grade5"]) {
      const plan = P.plan(C, D, p);
      for (let n = 1; n <= 15; n++)
        for (const s of C.subjects) {
          const r = R.build(C, D, p, plan, n, s);
          assert.ok(r.questions.length >= 5, r.title);
          for (const q of r.questions) {
            assert.equal(q.term, "上册");
            assert.ok(q.options.length >= 2);
            assert.ok(
              q.stem && q.why && q.options[q.answer],
              JSON.stringify(q),
            );
            if (q.sound)
              assert.ok(
                fs.existsSync("docs/speech/" + q.sound + ".mp3"),
                q.sound,
              );
          }
        }
    }
  }
});
test("摸底续答、错题间隔、学科记录和分档进度", () => {
  mem.clear();
  F.initBooks(false);
  const p = "grade3",
    day = D.date();
  let r = R.session(C, D, p);
  r.start("语文");
  assert.throws(() => r.result());
  r.answer((r.state().q.answer + 1) % r.state().q.options.length);
  r = R.session(C, D, p);
  r.start("语文");
  assert.ok(r.state().answered);
  r.next();
  while (!r.state().done) {
    r.answer(r.state().q.answer);
    r.next();
  }
  assert.equal(r.result().score.ok, 5);
  r.finish();
  assert.equal(r.state().days[0].count, 1);
  assert.equal(R.session(C, D, "grade5").state().days[0].count, 0);
  let e = C.entries(p)[0];
  assert.equal(e.next, D.shift(day, 1));
  for (const i of [3, 7]) {
    C.retry(p, e, e.answer, e.next);
    e = C.entries(p)[0];
    assert.equal(e.next, D.shift(day, i));
  }
  assert.throws(() => R.session(C, D, "preschool"));
});
test("微信端减量、数字题批改与学习记录", () => {
  mem.clear();
  F.initBooks(false);
  const p = "grade5";
  C.save(P.plan(C, D, p).key + "-settings", { light: true });
  let page;
  global.Page = (o) =>
    (page = {
      ...o,
      data: {},
      setData(v) {
        Object.assign(this.data, v);
      },
    });
  wx.pageScrollTo = () => {};
  require("../miniprogram/pages/shelf/upper");
  page.onLoad({ profile: p });
  const tap = (act, id) =>
    page.tap({ currentTarget: { dataset: { act, id } } });
  tap("day", 4);
  tap("start", "数学");
  assert.equal(page.data.v.round.questions.length, 5);
  let typed = 0;
  while (page.data.v.q) {
    const q = page.data.v.q;
    if (q.numeric) {
      typed++;
      page.input({ detail: { value: "99999" } });
      tap("number");
      assert.equal(page.data.v.round.correct, false);
    } else tap("pick", q.answer);
    tap("next");
  }
  assert.ok(typed > 0);
  tap("finish");
  assert.equal(mem.get("daily-records-v1")[0].courseId, "upper-4-数学");
  assert.equal(page.data.v.days[3].count, 1);
});
