const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Living = require("../docs/living");
const C = require("../miniprogram/utils/companion");
test("八种灵宠双端场景完整，互动与进化的每一帧坐标有效，回放恢复当前阶段", () => {
  const source = (name) =>
    fs.readFileSync(path.resolve(__dirname, "..", name), "utf8");
  assert.equal(
    source("docs/portrait.js"),
    source("miniprogram/utils/portrait.js"),
  );
  assert.equal(source("docs/living.js"), source("miniprogram/utils/living.js"));
  let depth = 0,
    labels = [],
    positions = [];
  const ctx = new Proxy(
    {
      save() {
        depth++;
      },
      restore() {
        depth--;
      },
      fillText(text) {
        labels.push(text);
      },
      createRadialGradient() {
        return { addColorStop() {} };
      },
      createLinearGradient() {
        return { addColorStop() {} };
      },
      translate(x, y) {
        positions.push([x, y]);
      },
    },
    {
      get(obj, key) {
        return (
          obj[key] ??
          ((...args) => {
            for (const arg of args)
              if (typeof arg === "number" && !Number.isFinite(arg))
                throw Error(key);
          })
        );
      },
    },
  );
  const titles = new Set();
  for (const b of C.pets) {
    const poses = require("../docs/portrait").poses[b.id];
    assert.equal(poses.length, 3);
    for (const pose of poses) {
      assert.equal(pose.length, 6);
      for (const point of pose) assert.ok(point.every(Number.isFinite));
    }
    for (let stage = 1; stage <= 3; stage++) {
      for (const action of ["", "pat", "feed", "play", "signature", "star"]) {
        positions = [];
        Living.frame(ctx, 900, 450, b.id, stage, 1, action, 0.45);
        assert.ok(positions.every((pair) => pair.every(Number.isFinite)));
        assert.equal(depth, 0);
      }
      if (stage === 1) continue;
      const render = (age) => {
        positions = [];
        labels = [];
        Living.frame(ctx, 900, 450, b.id, 3, 1, "evolve", age, stage, "新形态");
        return positions;
      };
      render(1);
      titles.add(labels[0]);
      render(2.7);
      assert.match(labels[0], /新形态/);
      const after = render(4.1);
      assert.deepEqual(labels, []);
      positions = [];
      Living.frame(ctx, 900, 450, b.id, 3, 1);
      assert.deepEqual(after, positions);
    }
  }
  assert.equal(titles.size, 8);
});

test("进化回放只读取原图，切换到新形态后恢复当前灵宠，过期加载不能覆盖新动作", async (t) => {
  let now = 100000,
    next,
    shown;
  const saved = Date.now;
  t.after(() => (Date.now = saved));
  Date.now = () => now;
  const ctx = new Proxy(
    {
      createRadialGradient() {
        return { addColorStop() {} };
      },
      createLinearGradient() {
        return { addColorStop() {} };
      },
      drawImage(img) {
        shown = img.src;
      },
    },
    { get: (o, k) => o[k] ?? (() => {}) },
  );
  const pending = {};
  const player = Living.mount(
    { width: 600, height: 300, getContext: () => ctx },
    {
      request: (fn) => {
        next = fn;
        return 1;
      },
      cancel: () => {},
      hidden: () => false,
      gone: () => false,
      reduced: () => false,
      path: "art/",
      image: () => ({
        set src(url) {
          pending[url] = this;
          this.file = url;
        },
        get src() {
          return this.file;
        },
      }),
    },
  );
  const pet = C.evolve(C.pets[0], { level: 6, xp: 0 });
  player.update(pet, "evolve", 2);
  assert.deepEqual(Object.keys(pending), [
    "art/evening.jpg",
    "art/evening-2.jpg",
    "art/evening-3.jpg",
  ]);
  Object.values(pending).forEach((img) => img.onload());
  await new Promise(setImmediate);
  next();
  assert.equal(shown, "art/evening.jpg");
  now += 2100;
  next();
  assert.equal(shown, "art/evening-2.jpg");
  now += 2000;
  next();
  assert.equal(shown, "art/evening-3.jpg");
  player.update(pet, "evolve", 2);
  player.update(pet, "pat");
  await new Promise(setImmediate);
  now += 100;
  next();
  assert.equal(shown, "art/evening-3.jpg");
  player.stop();
});
