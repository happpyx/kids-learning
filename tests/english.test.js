const test = require("node:test"),
  assert = require("node:assert/strict"),
  fs = require("node:fs");
const E = require("../docs/english"),
  D = require("../docs/daily");
const today = D.date();
function room(p, mode) {
  let end, fail;
  const misses = [];
  const session = E.lesson(
    p,
    today,
    mode,
    () => {},
    {
      stop() {},
      play(sound, speed, done, error) {
        end = done;
        fail = error;
      },
    },
    (q) => misses.push(q),
  );
  session.update();
  return { ...session, end: () => end(), fail: () => fail(), misses };
}
test("三个年龄段分别轮换两周，带读与听力音频齐全", () => {
  assert.deepEqual(require("../miniprogram/utils/english").library, E.library);
  for (const [profile, n] of Object.entries({
    preschool: 3,
    grade3: 5,
    grade5: 6,
  })) {
    const set = new Set();
    for (let i = 0; i < 14; i++) {
      const day = D.shift(today, i),
        index = E.today(profile, day);
      set.add(index);
      const { words, lines } = E.library[profile][index];
      assert.equal(words.length, n);
      assert.equal(lines.length, 4);
      for (const item of [...words, ...lines])
        assert.ok(
          fs.statSync(__dirname + "/../docs/speech/" + item.sound + ".mp3")
            .size > 1200,
        );
    }
    assert.equal(set.size, 14);
  }
});
test("必须听完才可进入听写，错词入本，重复打卡只加一次分", () => {
  for (const profile of Object.keys(E.library)) {
    const { act, s, record, end, fail, misses } = room(profile, "read");
    act("next");
    assert.equal(s.pos, 0);
    act("play");
    fail();
    assert.equal(s.heard, false);
    assert.ok(s.error);
    act("play");
    while (s.mode === "read") {
      end();
      act("next");
    }
    assert.equal(record(), null);
    while (s.mode === "test") {
      end();
      act("answer", s.pos ? " " + s.item.word.toUpperCase() + " " : "zzz");
      act("answer", "extra");
      act("next");
    }
    assert.equal(s.score, s.total - 1);
    assert.equal(misses.length, 1);
    assert.ok(misses[0].sound);
    const rec = record(),
      entry = D.record(profile, today, rec.type, rec.title);
    const m = D.summary(today, profile, [entry, entry]);
    assert.equal(m.pet.balance, 10);
    assert.equal(m.count, 1);
  }
});
test("听完四句才可记录，切换主题保留已完成记录，停止后迟到的回调无效", () => {
  const { s, act, end, record, destroy } = room("grade3", "ear");
  const title = s.topic.title;
  act("speed");
  assert.equal(s.rate, 0.75);
  act("line", 3);
  end();
  assert.equal(record(), null);
  for (let i = 0; i < 3; i++) {
    act("line", i);
    end();
  }
  act("track", 1);
  assert.notEqual(s.topic.title, title);
  assert.equal(record().title, "英语磨耳朵 · " + title);
  destroy();
  end();
  assert.equal(s.heardLines.length, 0);
});
test("全部连播会进入下一主题", async () => {
  const { s, act, end, destroy } = room("preschool", "ear");
  const first = s.index;
  act("repeat");
  act("repeat");
  act("line", 3);
  end();
  await new Promise((r) => setTimeout(r, 720));
  assert.equal(s.index, (first + 1) % 14);
  assert.equal(s.pos, 0);
  destroy();
});
