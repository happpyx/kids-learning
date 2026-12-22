const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const Living = require("../docs/living");
const C = require("../miniprogram/utils/companion");
test("八种灵宠双端场景完整，互动与进化的每一帧坐标有效，回放恢复当前阶段", () => {
  const source = (name) =>
    fs.readFileSync(path.resolve(__dirname, "..", name), "utf8");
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
    for (const dir of ["docs", "miniprogram"])
      assert.ok(
        fs.existsSync(
          path.join(__dirname, "..", dir, "art", "realm-" + b.id + ".jpg"),
        ),
      );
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
