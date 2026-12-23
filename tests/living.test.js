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
    assert.equal(poses.length, 6);
    for (const pose of poses) {
      assert.equal(pose.length, 6);
      for (const point of pose) assert.ok(point.every(Number.isFinite));
    }
    for (let stage = 1; stage <= 6; stage++) {
      for (const action of ["", "pat", "feed", "play", "star"]) {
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
  player.update(pet, "evolve", 3);
  assert.deepEqual(Object.keys(pending), [
    "art/growth/evening-2.webp",
    "art/growth/evening-3.webp",
    "art/growth/evening-4.webp",
    "art/growth/evening-5.webp",
    "art/growth/evening-6.webp",
  ]);
  Object.values(pending).forEach((img) => img.onload());
  await new Promise(setImmediate);
  next();
  assert.equal(shown, "art/growth/evening-2.webp");
  now += 2100;
  next();
  assert.equal(shown, "art/growth/evening-3.webp");
  for (let i = 3; i <= 6; i++) {
    now += 2000;
    next();
    assert.equal(shown, "art/growth/evening-" + i + ".webp");
  }
  player.update(pet, "evolve", 3);
  player.update(pet, "pat");
  await new Promise(setImmediate);
  now += 100;
  next();
  assert.equal(shown, "art/growth/evening-6.webp");
  player.stop();
});

test("陪玩留在原位，喂食时主动靠近灵果并归位", () => {
  const rig = require("../docs/portrait");
  for (const { id } of C.pets)
    for (let stage = 1; stage <= 6; stage++) {
      const at = (mode, time) => rig.motion(id, stage, time, mode, time);
      const rest = at("", 0);
      assert.ok(rest.paths[0].length >= 8);
      for (const t of [0.4, 1.1, 2.2, 3.3, 4.4]) {
        const play = at("play", t);
        assert.deepEqual([play.x, play.y, play.heading], [rest.x, rest.y, 1]);
      }
      for (const action of ["play", "feed", "evolve"]) {
        const end = at(action, 4.5);
        assert.deepEqual(
          [end.x, end.y, end.s, end.roll],
          [rest.x, rest.y, rest.s, 0],
        );
      }
      const p = at("feed", 1.45),
        [mx, my] = rig.poses[id][stage - 1][2];
      assert.deepEqual(p.fruit, at("feed", 0.25).fruit);
      assert.ok(p.x - rest.x > 55);
      assert.ok(
        Math.hypot(
          p.x + (mx - p.cx) * p.s - p.fruit[0],
          p.y + (my - p.cy) * p.s - p.fruit[1],
        ) < 6,
      );
    }
});

test("进化中途新旧形态共同绘制，前后只保留对应形态", () => {
  const { layers } = require("../docs/portrait");
  for (const target of [2, 3, 4, 5, 6]) {
    const at = (t) => layers(target, t, { target });
    assert.deepEqual(at(0.5), [[target - 1, 1, -1]]);
    for (const t of [1.5, 1.9, 2, 2.1, 2.5]) {
      const [old, next] = at(t);
      assert.equal(old[0], target - 1);
      assert.equal(next[0], target);
      assert.ok(old[1] > 0 && next[1] > 0);
      assert.equal(old[1] + next[1], 1);
    }
    assert.deepEqual(at(3), [[target, 1, 1]]);
  }
});

test("跑步时前后足交替支撑，双翼在不同相位展开和折回", () => {
  const R = require("../docs/portrait");
  const stroke = (id, n, phase) => {
    const p = R.motion(id, n, 0.81, "feed", 0.81);
    return R.articulate(id, n, { ...p, stride: phase }, "feed");
  };
  for (const { id } of C.pets)
    for (let n = 1; n <= 6; n++) {
      const kind = R.route(id, n);
      const start = stroke(id, n, 0),
        end = stroke(id, n, Math.PI);
      if (kind === "run" || kind === "hop") {
        assert.equal(start.length, 4);
        assert.equal(start.filter((l) => l.back).length, 2);
        const delta = start.map((l, i) => l.angle - end[i].angle);
        assert.ok(delta[0] * delta[1] < 0 && delta[2] * delta[3] < 0);
        // A rabbit pushes off with both hind paws together.
        if (kind === "hop") assert.ok(delta[0] * delta[2] > 0);
        else assert.ok(delta[0] * delta[2] < 0);
        for (let i = 0; i < 4; i++) {
          assert.ok(Math.abs(delta[i]) > 0.4);
          assert.ok(Number.isFinite(start[i].bend));
        }
      }
      if (id === "phoenix" || (id === "tiger" && n >= 5)) {
        const up = stroke(id, n, Math.PI * 1.5),
          down = stroke(id, n, Math.PI * 0.5);
        assert.equal(up.length, 2);
        assert.ok(up[0].angle - down[0].angle > 1);
        assert.ok(down[1].angle - up[1].angle > 1);
        assert.ok(Math.abs(up[0].bend - down[0].bend) > 0.2);
      }
    }
});

test("转向经过正面，灵果随三次咬合缩小，进食后恢复", () => {
  const R = require("../docs/portrait");
  for (const { id } of C.pets)
    for (let n = 1; n <= 6; n++) {
      const at = (a, t) => R.motion(id, n, t, a, t);
      for (const t of [2.305, 3.035]) {
        assert.ok(Math.abs(at("feed", t).heading) < 1e-6);
        assert.ok(
          at("feed", t - 0.15).heading * at("feed", t + 0.15).heading < 0,
        );
      }
      const eat = (t) => at("feed", t);
      const sizes = [1.3, 1.54, 1.87, 2.12].map((t) =>
        Math.round(eat(t).fruitSize * 100),
      );
      assert.deepEqual(sizes, [100, 66, 30, 0]);
      assert.ok(eat(1.35).jaw > eat(1.5).jaw);
      assert.equal(eat(3.3).jaw, 0);
    }
});
test("48 张原画逐阶独立，40 组过渡共享头部锚点且收势复位", () => {
  const R = require("../docs/portrait"),
    images = new Set();
  for (const { id } of C.pets) {
    for (let n = 1; n <= 6; n++) {
      const file = "growth/" + id + "-" + n + ".webp";
      const bytes = fs.readFileSync(path.join(__dirname, "../docs/art", file));
      assert.equal(bytes.toString("ascii", 8, 12), "WEBP");
      images.add(bytes.toString("base64"));
      if (n === 1) continue;
      for (const t of [1.3, 1.7, 2, 2.35, 2.7]) {
        const pts = [n - 1, n].map((stage) => {
          const p = R.transition(id, stage, t, "evolve", t, { target: n });
          const [x, y] = R.poses[id][stage - 1][0];
          return [p.x + (x - p.cx) * p.s, p.y + (y - p.cy) * p.s];
        });
        assert.ok(
          Math.hypot(pts[0][0] - pts[1][0], pts[0][1] - pts[1][1]) < 0.001,
        );
      }
      assert.deepEqual(
        R.transition(id, n, 4, "evolve", 4, { target: n }),
        R.motion(id, n, 4, "", 4),
      );
    }
  }
  assert.equal(images.size, 48);
});
test("八只灵宠六阶头像均保留眼睛和取景边距", () => {
  const R = require("../docs/portrait");
  for (const { id } of C.pets)
    for (let n = 1; n <= 6; n++) {
      const [w, h, l, t] = R.portraitStyle(id, n)
        .match(/-?\d+(?:\.\d+)?/g)
        .map(Number);
      const eyes = R.poses[id][n - 1][3];
      assert.ok(eyes.length >= 3);
      for (let j = 0; j < eyes.length; j += 3) {
        let x = l + (w * eyes[j]) / 400,
          y = t + (h * eyes[j + 1]) / 200;
        assert.ok(
          x > 5 && x < 95 && y > 10 && y < 90,
          id + n + " " + x + "," + y,
        );
      }
    }
});
