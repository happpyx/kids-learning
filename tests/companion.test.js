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
test("两年级上下册三科均有配音微课，题目与解析完整", () => {
  let n = 0;
  for (const p of [g, other])
    for (const term of ["上册", "下册"])
      for (const subject of C.subjects) {
        const rows = C.list(p, "books", term, subject);
        assert.ok(rows.length >= 10);
        for (const q of rows) {
          assert.ok(q.guide && q.example && q.options[q.answer] && q.why);
          assert.equal(q.edition.includes("湘少"), subject === "英语");
          assert.ok(
            q.task &&
              require("node:fs").existsSync(
                __dirname + "/../docs/clips/" + q.clip + ".mp4",
              ),
          );
          n++;
        }
      }
  assert.equal(n, 215);
});
test("复习按档案去重、再错回到待复习", () => {
  const q = C.list(g, "books", "上册", "数学")[0];
  C.miss(g, q, "3", day);
  C.miss(g, q, "300", day);
  assert.equal(C.entries(g).length, 1);
  assert.equal(C.entries(g)[0].times, 2);
  assert.equal(C.entries(other).length, 0);
  C.retry(g, q, q.answer, day);
  C.retry(g, q, q.answer, day);
  assert.equal(C.entries(g)[0].stage, 1);
  assert.equal(C.due(g, day), 0);
  for (const n of [1, 3, 7, 14, 30])
    C.retry(
      g,
      q,
      q.answer,
      require("../miniprogram/utils/daily").shift(day, n),
    );
  assert.equal(C.list(g, "errors", "", "", true).length, 1);
  C.retry(g, q, (q.answer + 1) % q.options.length, "2026-10-02");
  assert.equal(C.list(g, "errors", "", "", false)[0].times, 3);
});
test("宠物选择按档案保存，不修改账本", () => {
  cache.set("pet-" + other, JSON.stringify("evening"));
  assert.equal(C.bound(other), undefined);
  assert.equal(C.choose(other, "dragon"), true);
  assert.equal(C.choose(other, "deer"), false);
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

test("八只灵宠可选，确认凤凰后不可重复认领", () => {
  const p = "preschool";
  assert.equal(new Set(C.pets.map((x) => x.id)).size, 8);
  assert.ok(C.choose(p, "phoenix"));
  assert.equal(C.choose(p, "dragon"), false);
  assert.equal(C.bound(p).id, "phoenix");
});
test("三科入口独立记忆，练习无遗漏，周安排独立展示", () => {
  const D = require("../miniprogram/utils/daily");
  for (const profile of ["preschool", other, g]) {
    const m = D.summary(D.date(), profile, [], "study");
    const ids = [];
    for (const subject of C.subjects) {
      C.selectField(profile, subject);
      const a = C.academy(m);
      assert.equal(a.active, subject);
      assert.ok(a.items.length);
      ids.push(...a.items.map((x) => x.id));
    }
    assert.deepEqual(
      ids.sort(),
      m.lessons
        .map((x) => x.id)
        .filter((x) => x !== "rotate")
        .sort(),
    );
  }
  C.selectField(other, "数学");
  assert.equal(C.activeField(g), "英语");
  assert.equal(C.activeField(other), "数学");
});
test("语数上下册主题覆盖全部 159 讲，拓展课与其他版次单列", () => {
  let count = 0;
  for (const p of [g, other])
    for (const t of ["上册", "下册"])
      for (const s of ["语文", "数学"]) {
        for (const q of C.list(p, "books", t, s)) {
          assert.ok(C.theme(q), q.clip);
          if (q.extra) assert.equal(C.theme(q), "拓展练习");
          if (q.variant) assert.equal(C.theme(q), "其他版次");
          count++;
        }
      }
  assert.equal(count, 159);
});
test("八款主题可预览，互动不扣分，正式绑定后不能再预览更换", () => {
  const p = "sample";
  const before = cache.size;
  for (const b of C.pets) {
    C.preview(p, b.id);
    assert.equal(C.look(p), b);
    assert.match(b.style, /--tone:#[0-9a-f]{6}/);
    assert.equal(C.response(b, "pat").text, b.hello);
    let r = C.response(b, "start");
    for (let i = 1; i <= 3; i++) {
      r = C.response(b, "star", r);
      assert.equal(r.stars, i);
    }
    assert.match(r.text, /集齐/);
  }
  assert.equal(cache.size, before);
  assert.ok(C.choose(p, "tiger"));
  C.preview(p, "rabbit");
  assert.equal(C.look(p).id, "tiger");
  assert.equal(C.choose(p, "lion"), false);
});
test("家长更换只替换一个档案的当前灵宠，拒绝失效确认和无效选择", () => {
  const D = require("../miniprogram/utils/daily"),
    p = "grade3";
  cache.set("adopted-v1-" + p, JSON.stringify("lion"));
  const before = new Map(cache);
  const records = Array.from({ length: 4 }, (_, i) => ({
    id: String(i),
    profile: p,
    day: "2026-09-0" + (i + 1),
    type: "study",
  }));
  for (let i = 0; i < 3; i++) records.unshift(D.spend(records, p, "feed"));
  const old = D.wallet(records, p);
  assert.ok(old.level > 1);
  assert.equal(C.replacePet(p, "lion", "lion"), false);
  assert.equal(C.replacePet(p, "lion", "fake"), false);
  assert.equal(C.replacePet("unbound", "lion", "rabbit"), false);
  assert.equal(C.replacePet(p, "lion", "rabbit"), true);
  assert.equal(C.replacePet(p, "lion", "deer"), false);
  assert.equal(C.choose(p, "tiger"), false);
  assert.equal(C.look(p).id, "rabbit");
  before.set("adopted-v1-" + p, JSON.stringify("rabbit,lion"));
  assert.deepEqual(cache, before);
  assert.deepEqual(D.wallet(records, p), old);
});

test("八只灵宠的形态、动作与双端图片完整，升级和换宠沿用原账本", () => {
  const fs = require("node:fs"),
    path = require("node:path"),
    D = require("../miniprogram/utils/daily");
  const names = new Set(),
    moves = new Set();
  for (const b of C.pets) {
    for (const [spent, stage, remaining] of [
      [0, 1, 30],
      [30, 2, 30],
      [55, 2, 5],
      [60, 3, 30],
      [90, 4, 30],
      [120, 5, 30],
      [145, 5, 5],
      [150, 6, 0],
      [310, 6, 0],
    ]) {
      const ledger = Array.from({ length: spent / 5 }, () => ({
        type: "play",
        profile: "grade3",
        day: "2026-01-01",
      }));
      const w = D.wallet(ledger, "grade3");
      const pet = C.evolve(b, w);
      assert.equal(pet.form.stage, stage);
      assert.equal(pet.remaining, remaining);
      assert.equal(pet.forms.filter((f) => f.unlocked).length, stage);
      assert.ok(C.response(pet, "play").text.includes(pet.form.move));
      assert.ok(C.response(pet, "evolve").text.includes(pet.form.name));
      names.add(pet.form.name);
      moves.add(pet.form.move);
      for (const dir of ["docs", "miniprogram"])
        assert.ok(
          fs.existsSync(
            path.join(__dirname, "..", dir, "art", pet.form.image + ".webp"),
          ),
        );
    }
  }
  assert.equal(names.size, 48);
  assert.equal(moves.size, 48);
});
test("旧伙伴保留，逐只领养、换陪伴、重载后保留且各档案独立", () => {
  const p = "preschool",
    backup = cache.get("adopted-v1-grade5");
  cache.set("adopted-v1-" + p, JSON.stringify("evening"));
  assert.deepEqual(
    C.pack(p).map((b) => b.id),
    ["evening"],
  );
  assert.equal(C.accompany(p, "evening", "lion", false), false);
  for (const b of C.pets.slice(1))
    assert.ok(C.accompany(p, C.bound(p).id, b.id, true));
  assert.equal(C.accompany(p, "lion", "evening", true), false);
  assert.ok(C.accompany(p, "lion", "evening", false));
  assert.equal(C.accompany(p, "lion", "dragon", false), false);
  assert.equal(C.roster(p).filter((x) => x.owned).length, 8);
  assert.deepEqual(
    C.roster(p)
      .filter((x) => x.active)
      .map((x) => x.id),
    ["evening"],
  );
  assert.equal(cache.get("adopted-v1-grade5"), backup);
  assert.equal(C.evolve(C.pet(p), { level: 12, xp: 5 }).stars, 6);
});
