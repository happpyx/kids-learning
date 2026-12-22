const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const db = new Map();
global.wx = {
  getStorageSync: (k) => db.get(k),
  setStorageSync: (k, v) => db.set(k, structuredClone(v)),
  setNavigationBarTitle() {},
  pageScrollTo() {},
};
const C = require("../miniprogram/utils/companion"),
  D = require("../miniprogram/utils/daily"),
  E = require("../miniprogram/utils/english"),
  W = require("../miniprogram/pages/shelf/workshop"),
  P = require("../miniprogram/pages/shelf/pathways");
const grades = ["grade3", "grade5"],
  day = D.date();
test.beforeEach(() => db.clear());
function audio(id) {
  const path = "docs/speech/" + id + ".mp3";
  assert.ok(fs.statSync(path).size > 500, path);
}
function validate(rows) {
  assert.equal(new Set(rows.map((q) => q.stem)).size, rows.length);
  for (const q of rows) {
    assert.ok(q.stem && q.why && q.options[q.answer], q.stem);
    assert.equal(new Set(q.options).size, q.options.length, q.stem);
    if (q.sound) audio(q.sound);
  }
}
test("各年级语文专项轮换与题目完整性", () => {
  for (const level of grades) {
    const pool = ["words", "reading", "poetry", "writing"].flatMap((id) =>
      P.bank(level, id),
    );
    assert.equal(pool.length, 60);
    validate(pool);
    validate(
      Array.from({ length: 4 }, (_, turn) =>
        P.build(level, "words", 372, turn),
      ).flat(),
    );
  }
});
test("上下册英语微课、听写词表、例句与检测同步", () => {
  for (const level of grades) {
    const rows = [];
    for (const term of ["上册", "下册"]) {
      const clips = C.list(level, "books", term, "英语", false);
      assert.equal(clips.length, 14);
      for (const q of clips) {
        const link = E.related(q);
        assert.ok(link, q.clip);
        if (q.clip.startsWith("extra")) continue;
        const unit = E.library[level][link.index];
        assert.ok(unit.title.startsWith(term));
        unit.lines.forEach((l) => audio(l.sound));
        const pool = P.bank(level, "unit", E, link.index);
        assert.equal(pool.length, unit.words.length * 2);
        assert.equal(
          pool.filter((x) => x.stem.includes("_____")).length,
          unit.words.length,
        );
        rows.push(...pool);
      }
    }
    validate(rows);
    assert.equal(rows.length, level === "grade3" ? 240 : 288);
  }
});
test("模拟 800 轮数学题，重进后题目稳定、轮内不重复", () => {
  for (const level of grades)
    for (const id of ["oral", "units", "shape", "solve"])
      for (let seed = 1; seed <= 100; seed++) {
        const rows = P.build(level, id, seed, 1);
        assert.deepEqual(rows, P.build(level, id, seed, 1));
        validate(rows);
        assert.equal(rows.length, id === "oral" ? 10 : 6);
        for (const q of rows)
          assert.ok(q.numeric && Number.isFinite(+q.options[q.answer]));
      }
});
test("幼儿园听故事、听音选图、数感语音可用", () => {
  for (const [id, n] of [
    ["story", 12],
    ["sounds", 42],
  ]) {
    const pool = P.bank("preschool", id, E);
    validate(pool);
    assert.equal(pool.length, n);
  }
  for (let i = 1; i < 60; i++)
    for (const q of P.build("preschool", "play", i, 1)) {
      assert.ok(q.pic);
      audio(q.sound);
      assert.equal(new Set(q.options).size, 3);
    }
});
test("切换单元分别续学，跟读与听力共用所选单元", () => {
  const p = "grade5",
    run = () => W.session(C, D, p, "lab-unit", "英语");
  C.chooseUnit(p, p, day, 27);
  let r = run();
  r.answerAt(r.state().q.answer);
  r.advance();
  C.chooseUnit(p, p, day, 14);
  assert.equal(run().state().pos, 0);
  C.chooseUnit(p, p, day, 27);
  assert.equal(run().state().pos, 1);
  for (const mode of ["read", "ear"])
    assert.equal(
      E.lesson(p, day, mode, () => {}, null, null, undefined, C).s.index,
      27,
    );
  assert.equal(C.unitIndex("grade3", "grade3", day), 14);
});
test("微信端数字填空保存草稿、错答、订正与完成", () => {
  let page;
  global.Page = (x) => (page = x);
  require("../miniprogram/pages/shelf/shelf");
  page.setData = function (data, done) {
    Object.assign(this.data, data);
    done?.();
  };
  const profile = "grade3",
    mode = "lab-oral";
  C.selectField(profile, "数学");
  page.onLoad({ profile, mode });
  page.numberInput({ detail: { value: "99999" } });
  page.onLoad({ profile, mode });
  assert.equal(page.data.typed, "99999");
  page.checkNumber();
  assert.equal(C.entries(profile)[0].choice, "99999");
  page.advance();
  for (let i = 0; i < 10; i++) {
    const q = page.data.q;
    page.numberInput({ detail: { value: q.options[q.answer] } });
    page.checkNumber();
    assert.ok(page.data.correct);
    if (i < 9) page.advance();
  }
  assert.equal(page.run.record().id, mode);
  assert.equal(C.due(profile, day), 0);
});
