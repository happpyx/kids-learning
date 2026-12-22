const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const mem = new Map();
global.wx = {
  getStorageSync: (k) => mem.get(k),
  setStorageSync: (k, v) => mem.set(k, structuredClone(v)),
  pageScrollTo() {},
  setNavigationBarTitle() {},
  showToast({ title }) {
    assert.equal(title, "计划已保存");
  },
};
const C = require("../miniprogram/utils/companion"),
  W = require("../miniprogram/pages/shelf/workshop"),
  D = require("../miniprogram/utils/daily"),
  F = require("../miniprogram/utils/family"),
  E = require("../miniprogram/utils/english");
const day = D.date(),
  p = "grade3",
  g = "grade5";
test.beforeEach(() => {
  mem.clear();
  F.initBooks(false);
});
const books = (p, t, s) => C.list(p, "books", t, s, false);
const save = (profile, syllabus) => {
  F.unlock("123456", "123456");
  F.configure(profile, day, {
    name: "",
    goal: 1,
    hidden: [],
    review: [],
    text: "",
    schedule: 0,
    syllabus,
  });
};
test("2026 目录逐册检查、媒体、导读及练习可完成，英语各单元同序", () => {
  const ids = new Set(),
    lengths = [49, 9, 13, 46, 8, 10, 46, 9, 13, 46, 11, 16];
  let films = 0,
    units = 0;
  for (let profile of [p, g])
    for (let term of ["上册", "下册"])
      for (let subject of C.subjects) {
        const rows = books(profile, term, subject);
        assert.equal(rows.length, lengths.shift());
        for (let q of W.catalog(C, profile, profile, rows)) {
          assert.ok(q.revised && q.section && q.duration);
          assert.ok(!ids.has(q.clip), q.clip);
          ids.add(q.clip);
          let run = W.session(C, D, profile, "books", subject, q);
          if (q.reading) {
            for (let i = 0; i < run.state().total; i++) {
              const x = run.state().q;
              assert.ok(
                x.guide && x.why && x.stem && x.options[x.answer],
                q.topic,
              );
              assert.equal(new Set(x.options).size, x.options.length);
              run.answerAt(x.answer);
              run.advance();
            }
            assert.equal(run.record().id, "clip-" + q.clip);
          } else {
            films++;
            assert.ok(fs.existsSync("docs/clips/" + q.media + ".mp4"));
            assert.equal(W.exercises(q).length, 2);
            assert.equal(run.record(), null);
          }
          if (q.unit != null) {
            units++;
            assert.equal(C.unitIndex(profile, profile, day), q.unit);
            const t = E.revised[profile][q.unit];
            assert.ok(
              t.title.startsWith(term + " U" + q.topic.split(" ")[1] + " ·"),
            );
            for (const x of [...t.words, ...t.lines])
              assert.ok(
                fs.statSync("docs/speech/" + x.sound + ".mp3").size > 500,
              );
            const r = W.session(C, D, profile, "lab-unit", subject);
            assert.equal(r.state().q.topic, t.title);
          }
        }
      }
  assert.deepEqual([ids.size, films, units], [276, 130, 42]);
});
test("版本按孩子和科目生效，同号英语单元不串草稿，保留原版书签", () => {
  mem.clear();
  F.initBooks(true);
  F.initBooks(false);
  const old = books(p, "上册", "英语")[3];
  assert.equal(old.clip, "3ae4");
  C.openClip(p, p, old);
  const key = C.activityKey(p, p, "lab-unit");
  const lesson = () =>
    E.lesson(p, day, "read", () => {}, null, null, undefined, C);
  const prev = lesson();
  prev.s.pos = 2;
  prev.checkpoint();
  save(p, [
    { edition: "2026" },
    { edition: "legacy" },
    { edition: "2026", clip: "3ae5" },
  ]);
  assert.equal(C.usesEdition(g, "英语"), false);
  assert.equal(C.usesEdition(p, "数学"), false);
  assert.equal(lesson().s.pos, 0);
  assert.match(lesson().s.topic.title, /家人/);
  assert.notEqual(C.activityKey(p, p, "lab-unit"), key);
  assert.equal(C.bookmark(p, p, "英语"), null);
  C.openClip(p, p, books(p, "上册", "英语")[0]);
  save(p, [{ edition: "2026" }, { edition: "legacy" }, { edition: "legacy" }]);
  assert.equal(C.bookmark(p, p, "英语").clip, "3ae4");
  assert.equal(lesson().s.pos, 2);
  assert.match(lesson().s.topic.title, /衣物/);
});
test("新五上用字母表示数量，旧版仍可复习解方程，课目起点与旧版隔离", () => {
  assert.ok(!books(g, "上册", "数学").some((q) => q.topic === "简易方程"));
  const topics = () => {
    let r = W.session(C, D, g, "lab-oral", "数学"),
      all = [];
    for (let i = 0; i < 10; i++) {
      const q = r.state().q;
      all.push(q.topic);
      r.type(q.options[q.answer]);
      r.check();
      r.advance();
    }
    return all;
  };
  assert.ok(topics().includes("字母代入求值"));
  save(g, [{}, { edition: "legacy", clip: "5am5" }, {}]);
  assert.ok(topics().includes("解方程"));
  const old = C.planEditor(g, F.plan(g, day).syllabus);
  assert.equal(C.switchBook(g, old, 1, 1).index, 0);
});
test("微信家长端换册、下册推荐、导读错题和订正", () => {
  let page;
  global.Page = (x) => (page = x);
  function setup() {
    page.setData = function (patch, done) {
      for (let [k, v] of Object.entries(patch)) {
        let m = /syllabus\[(\d+)\]\.(\w+)/.exec(k);
        if (m) this.data.syllabus[m[1]][m[2]] = v;
        else this.data[k] = v;
      }
      done?.();
    };
  }
  F.unlock("123456", "123456");
  require("../miniprogram/pages/parent/parent");
  setup();
  page.refresh(p);
  for (let value of [0, 1])
    page.setEdition({
      currentTarget: { dataset: { i: 1 } },
      detail: { value },
    });
  page.jumpVolume({
    currentTarget: {
      dataset: { i: 1, jump: page.data.syllabus[1].volumes[1].index },
    },
  });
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
  C.selectField(p, "数学");
  const q = C.desk(D.summary(day, p, [], "study")).next;
  assert.equal(q.title, "生活中的运动现象");
  require("../miniprogram/pages/shelf/shelf");
  setup();
  page.onLoad({ profile: p, mode: "books", clip: q.id });
  assert.equal(page.data.showFilm, false);
  assert.ok(page.data.q.guide);
  const tap = (id) => page.attempt({ currentTarget: { dataset: { id } } });
  tap(1 - page.data.q.answer);
  assert.equal(C.due(p, day), 1);
  page.advance();
  tap(page.data.q.answer);
  assert.ok(page.run.record());
  assert.equal(C.due(p, day), 0);
});
