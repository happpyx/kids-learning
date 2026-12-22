const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const mem = new Map();
global.wx = {
  getStorageSync: (k) => mem.get(k),
  setStorageSync: (k, v) => mem.set(k, v),
  showToast: ({ title }) => assert.fail(title),
};
const C = require("../miniprogram/utils/companion"),
  D = require("../miniprogram/utils/daily"),
  F = require("../miniprogram/utils/family"),
  H = require("../miniprogram/pages/shelf/han");
const p = "grade3",
  day = D.date(),
  start = (profile = p) => H.session(C, D, F, profile);
test.beforeEach(() => {
  mem.clear();
  F.initBooks(false);
});
test("四册逐课词卡、单元练习与赏析完整，读音文件均有内容", () => {
  let poems = 0,
    gardens = 0,
    writing = 0;
  const ids = new Set(),
    expected = [26, 27, 25, 23];
  for (const child of [p, "grade5"])
    for (const term of ["上册", "下册"]) {
      let texts = 0;
      for (const q of C.list(child, "books", term, "语文", false)) {
        const l = H.lesson(q);
        assert.ok(l, q.topic);
        assert.ok(
          l.tabs.every((t) => t.kind === "words" || t.blocks.length),
          q.topic,
        );
        if (q.topic.startsWith("语文园地")) {
          gardens++;
          assert.equal(H.guide(q).split("|").length, 5);
        }
        if (q.topic.startsWith("习作：")) {
          writing++;
          assert.equal(l.tabs.length, 3);
          assert.equal(H.guide(q).split("|").length, 5);
        }
        if (q.topic.startsWith("古诗")) {
          assert.equal(l.tabs[0].blocks.length, 3);
          poems += 3;
        }
        if (!l.words.length) continue;
        texts++;
        assert.equal(new Set(l.words.map((x) => x.w)).size, 6);
        const tip = l.tabs.find((t) => t.kind === "words").blocks[0];
        assert.ok(l.words.some((x) => tip.label.endsWith(x.w)));
        for (const x of l.words) {
          assert.equal(x.py.split(" ").length, x.letters.length);
          assert.ok(x.letters.every((a) => a.radical && a.count > 0));
          ids.add(x.sound);
        }
      }
      assert.equal(texts, expected.shift());
    }
  assert.deepEqual([poems, gardens, writing], [24, 27, 30]);
  const d = require("../docs/han-data");
  for (const [py, id] of Object.values(d.wordbook)) {
    assert.ok(py);
    assert.ok(fs.statSync("docs/speech/han-" + id + ".mp3").size > 1000);
  }
  assert.ok(ids.size > 500);
  for (const name of ["han", "han-data"])
    assert.deepEqual(
      fs.readFileSync("docs/" + name + ".js"),
      fs.readFileSync("miniprogram/pages/shelf/" + name + ".js"),
    );
});
test("听写分册续写，未听不能核对，错词重练与奖励分离", () => {
  const a = start();
  assert.throws(() => a.record());
  assert.throws(() => a.act("show"));
  a.act("mode", true);
  a.act("heard");
  assert.throws(() => a.act("show"));
  const first = a.state().focus;
  a.act("input", "错字");
  a.act("select", 26);
  assert.equal(a.state().input, "");
  assert.match(a.state().title, /下册/);
  a.act("select", 0);
  const r = start();
  assert.equal(r.state().input, "错字");
  assert.equal(start("grade5").state().input, "");
  for (let i = 0; i < 6; i++) {
    r.act("heard");
    if (i) r.act("input", r.state().focus.w);
    r.act("show");
    r.act("yes");
  }
  assert.deepEqual(r.state().missed, [first.w]);
  assert.equal(C.entries(p)[0].sound, first.sound);
  const rec = r.record();
  r.act("submitted");
  assert.throws(() => r.record());
  const m = D.summary(day, p, [rec, { ...rec, id: "dup" }]);
  assert.equal(m.count, 1);
  assert.equal(m.pet.balance, 10);
  assert.equal(D.taskBook(m).entries.length, 8);
  r.act("retry");
  assert.equal(r.state().total, 1);
  r.act("mode", false);
  r.act("heard");
  r.act("show");
  r.act("yes");
  assert.equal(C.entries(p)[0].stage, 1);
  assert.throws(() => r.record());
});
test("启用前历史与幼儿园无新增任务，旧版课文也可听写", () => {
  assert.equal(D.summary(D.shift(day, -1), p, []).total, 7);
  assert.ok(!D.choices("preschool", day).some((x) => x.id === "hanzi"));
  mem.clear();
  F.initBooks(true);
  for (const profile of [p, "grade5"])
    for (const term of ["上册", "下册"])
      for (const q of C.list(profile, "books", term, "语文", false).filter(
        (x) => !x.clip.startsWith("extra"),
      ))
        assert.equal(H.lesson(q)?.words.length, 6, q.topic);
});
test("微信听写页面能播放、提交和刷新记录", () => {
  let page;
  global.Page = (o) =>
    (page = {
      ...o,
      setData(delta, cb) {
        Object.assign(this.data, delta);
        cb?.();
      },
    });
  wx.createInnerAudioContext = () => ({
    onError() {},
    onPlay(fn) {
      this.fn = fn;
    },
    play() {
      assert.match(this.src, /han-[0-9a-f]{10}\.mp3$/);
      this.fn();
    },
    destroy() {},
  });
  require("../miniprogram/pages/shelf/dictate");
  page.onLoad({ profile: p });
  const click = (action) =>
    page.tap({ currentTarget: { dataset: { action } } });
  for (let i = 0; i < 6; i++) {
    click("slow");
    click("show");
    click("yes");
  }
  click("submit");
  assert.ok(page.data.v.submitted && page.data.log);
  assert.equal(mem.get("daily-records-v1")[0].type, "hanzi");
});
