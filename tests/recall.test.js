const test = require("node:test"),
  assert = require("node:assert/strict");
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
const A = require("../miniprogram/utils/recall"),
  E = require("../miniprogram/utils/english");
test("分课曲线按实际复习日推进，迟练、错词、提前练与档案隔离", () => {
  mem.clear();
  F.initBooks(false);
  const at = (n, p = "grade3", s = "语文") =>
    A.create(C, D, p, s, D.shift("2026-12-26", n));
  for (const [i, d] of [0, 1, 2, 4, 7, 15, 30].entries()) {
    if (i) assert.equal(at(d).suggest(["b", "a"]), "a");
    at(d).complete("a", 0);
    at(d).complete("a", 1);
    assert.equal(at(d).suggest(["a", "b"]), "b");
  }
  assert.equal(at(31).labels(["a"])[0], "已巩固");
  assert.equal(at(31, "grade5").labels(["a"])[0], "新课");
  assert.equal(at(31, "grade3", "英语").labels(["a"])[0], "新课");
  at(32).complete("a", 2);
  assert.equal(at(33).labels(["a"])[0], "错词复听");
  at(35).complete("a", 0);
  at(36).complete("a", 0);
  at(37).complete("a", 0);
  assert.equal(at(38).labels(["a"])[0], "到期复听");
});
test("英语每日只选课本一课，全课提交才开始安排复听", () => {
  for (const legacy of [true, false])
    for (const p of ["grade3", "grade5"]) {
      mem.clear();
      F.initBooks(legacy);
      const day = D.date();
      P.update(C, D, p, { scheduled: day });
      let end;
      const room = () =>
        E.lesson(
          p,
          D.date(),
          "course",
          () => {},
          {
            stop() {},
            play(x, y, cb) {
              end = cb;
            },
          },
          () => {},
          undefined,
          C,
        );
      const r = room();
      r.update();
      const { s, act } = r;
      assert.equal(s.index, 14);
      act("track", 1);
      assert.equal(s.index, 15);
      assert.equal(room().s.index, 15);
      let max = 20;
      while (s.mode === "read" && max--) {
        end();
        act("next");
      }
      while (s.mode === "test" && max--) {
        end();
        act("answer", s.item.word);
        act("next");
      }
      assert.equal(s.score, s.topic.words.length);
      const next = A.create(C, D, p, "英语", D.shift(day, 1));
      assert.equal(next.status(), "整课听写");
      r.commit();
      assert.deepEqual(next.labels([14, 15]), ["新课", "到期复听"]);
    }
});
test("两年级十五天三档题量及标准档累计覆盖", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 26, 12) });
  for (const p of ["grade3", "grade5"]) {
    mem.clear();
    F.initBooks(false);
    P.update(C, D, p, { scheduled: D.date() });
    const five = p === "grade5";
    for (let i = 1; i <= 15; i++) {
      const r = R.session(C, D, p);
      for (const s of C.subjects) {
        const len =
          i === 1
            ? 6
            : i === 13
              ? five
                ? 18
                : 16
              : i === 15
                ? 5
                : (five ? 14 : 12) + (s === "数学" ? 4 : 0);
        const plan = P.plan(C, D, p);
        for (const settings of [{ light: true }, { boost: true }]) {
          const size = settings.light
            ? [1, 13, 15].includes(i)
              ? Math.ceil(len / 2)
              : five
                ? 5
                : 4
            : len + (i === 15 ? 0 : 4);
          assert.equal(
            R.build(C, D, p, { ...plan, settings }, i, s).questions.length,
            size,
          );
        }
        r.start(s);
        const qs = r.state().round.questions;
        assert.equal(qs.length, len);
        for (const q of qs) {
          r.answer(q.numeric ? q.options[q.answer] : q.answer);
          r.next();
        }
        assert.equal(r.result().score.ok, len);
        r.finish();
      }
      t.mock.timers.tick(86400000);
    }
    for (const x of R.session(C, D, p).state().tasks)
      assert.equal(
        x.covered,
        x.total,
        p +
          x.subject +
          x.points
            .filter((y) => y.status === "待测")
            .map((y) => y.name)
            .join(),
      );
  }
});
test("语文整课草稿、只练错词和次日复听互不混淆", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 26, 12) });
  const H = require("../miniprogram/pages/shelf/han");
  mem.clear();
  F.initBooks(false);
  const p = "grade5";
  P.update(C, D, p, { scheduled: D.date() });
  const open = () => H.session(C, D, F, p);
  let r = open();
  r.act("select", 2);
  const title = r.state().title;
  function word(ok) {
    r.act("heard");
    r.act("show");
    r.act(ok ? "yes" : "no");
  }
  word(false);
  r = open();
  assert.equal(r.state().i, 1);
  for (let i = 1; i < r.state().total; i++) word(true);
  assert.equal(r.state().missed.length, 1);
  r.record();
  r.act("submitted");
  r.act("retry");
  assert.equal(r.state().total, 1);
  word(true);
  assert.throws(() => r.record());
  t.mock.timers.tick(86400000);
  r = open();
  assert.equal(r.state().title, title);
  assert.match(r.state().memory, /错词复听/);
  assert.ok(r.state().total > 1);
});
test("到期错题交卷前退出仍能续做，独立于每日成绩", (t) => {
  t.mock.timers.enable({ apis: ["Date"], now: new Date(2026, 11, 26, 12) });
  mem.clear();
  F.initBooks(false);
  const p = "grade3",
    s = "语文";
  P.update(C, D, p, { scheduled: D.date() });
  let r = R.session(C, D, p);
  r.start(s);
  let q = r.state().q;
  r.answer((q.answer + 1) % q.options.length);
  P.update(C, D, p, { boost: true });
  r = R.session(C, D, p);
  r.start(s);
  assert.equal(r.state().round.questions.length, 6);
  t.mock.timers.tick(86400000);
  r = R.session(C, D, p);
  r.start(s, true);
  r.answer(r.state().q.answer);
  r.next();
  r = R.session(C, D, p);
  assert.ok(r.state().tasks[0].resume);
  r.start(s, true);
  r.finish();
  assert.equal(r.state().days[1].count, 0);
  assert.equal(r.state().tracking[s].corrected, 1);
});
