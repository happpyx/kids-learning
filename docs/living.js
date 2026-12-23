// Shared 600 × 300 stage. All joints and effects use elapsed seconds.
const Living = (() => {
  const Rig = typeof module === "undefined" ? Portrait : require("./portrait");
  const pi = Math.PI,
    tau = 2 * pi,
    { sin, cos, abs } = Math;
  const palettes = {
    evening: ["#ffb050", "#da502d", "#ffb6d4", "桃花幻境"],
    dragon: ["#73ead8", "#067e89", "#7efffa", "雷鸣云海"],
    deer: ["#ffcb80", "#aa5c2c", "#ffe193", "星河鹿鸣"],
    phoenix: ["#ffac35", "#dc2722", "#ff722a", "浴火重生"],
    tiger: ["#fff9ef", "#817675", "#b7ff97", "竹风破云"],
    rabbit: ["#fffafa", "#d59ccc", "#f0bcff", "月桂流光"],
    turtle: ["#8fe3bd", "#058d94", "#75ebff", "潮汐归海"],
    lion: ["#ffbc53", "#d74022", "#ffad52", "金狮迎福"],
  };
  function frame(
    c,
    w,
    h,
    id,
    level,
    t,
    action = "",
    age = 9,
    target = level,
    formName = "",
    stars = 0,
  ) {
    const fox = id === "evening",
      dragon = id === "dragon",
      deer = id === "deer",
      bird = id === "phoenix",
      cat = id === "tiger",
      bunny = id === "rabbit",
      turtle = id === "turtle",
      lion = id === "lion";
    const [fur, deep, light, title] = palettes[id],
      cream = "#fff4d9",
      gold = "#ffd864",
      ink = "#53272a",
      white = "#fff";
    const scene = action === "evolve" && age < 4,
      stage = scene ? (age < 2 ? target - 1 : target) : level;
    const u = Math.min(1, age / 1.9),
      pulse = u === 1 ? 0 : sin(pi * u),
      pat = action === "pat" ? pulse : 0,
      eat = action === "feed" && age < 3.2;
    const active = ["play", "star", "start"].includes(action) || scene;
    const power = scene ? sin((pi * age) / 4) : active ? pulse : 0,
      beat = scene ? age * 5 : u * tau * (stage === 2 ? 1.5 : 1);

    const group = (x, y, a, draw, sx = 1, sy = 1) => {
      c.save();
      c.translate(x, y);
      c.rotate(a);
      c.scale(sx, sy);
      draw();
      c.restore();
    };
    function paint(fill, line, width = 2) {
      if (fill) {
        c.fillStyle = fill;
        c.fill();
      }
      if (line) {
        c.strokeStyle = line;
        c.lineWidth = width;
        c.stroke();
      }
    }
    function oval(x, y, rx, ry, fill, line, a = 0) {
      c.beginPath();
      c.ellipse(x, y, rx, ry, a, 0, tau);
      paint(fill, line);
    }
    function shape(points, fill, line, width) {
      c.beginPath();
      c.moveTo(...points[0]);
      for (const p of points.slice(1)) {
        if (p.length === 2) c.lineTo(...p);
        else if (p.length === 4) c.quadraticCurveTo(...p);
        else c.bezierCurveTo(...p);
      }
      paint(fill, line, width);
    }
    function grad(y, h, ...colors) {
      let g = c.createLinearGradient(0, y, 0, y + h);
      colors.forEach((color, i) =>
        g.addColorStop(i / (colors.length - 1), color),
      );
      return g;
    }
    function star(x, y, r, color, n = 4) {
      let pts = [];
      for (let j = 0; j < n * 2; j++) {
        let a = (j * pi) / n,
          d = j % 2 ? r * 0.35 : r;
        pts.push([x + sin(a) * d, y - cos(a) * d]);
      }
      shape(pts, color);
    }

    function motif(x, y, r, a) {
      group(x, y, a, () => {
        if (fox || bunny) {
          for (let i = 0; i < 5; i++)
            oval(
              sin((tau * i) / 5) * r * 0.58,
              cos((tau * i) / 5) * r * 0.58,
              r * 0.34,
              r * 0.52,
              light,
              null,
              (-tau * i) / 5,
            );
          oval(0, 0, r * 0.24, r * 0.24, gold);
        } else if (dragon)
          shape(
            [
              [3, -10],
              [-6, 1],
              [0, 1],
              [-3, 10],
              [7, -3],
              [2, -3],
            ],
            white,
            light,
          );
        else if (turtle) {
          oval(0, 0, r, r, "rgba(153,252,255,.3)", light);
          oval(-r * 0.34, -r * 0.45, r * 0.24, r * 0.14, white);
        } else if (cat || bird)
          shape(
            [
              [0, -r],
              [r, 0, r * 0.3, r * 0.9, 0, r],
              [-r, 0, 0, -r],
            ],
            light,
            gold,
            1,
          );
        else if (lion) {
          oval(0, 0, r, r, "#ff4d22", gold);
          star(0, 0, r * 0.8, gold, 5);
        } else star(0, 0, r, white);
      });
    }
    c.clearRect(0, 0, w, h);
    c.save();
    c.translate(w / 2, h / 2);
    const unit = Math.min(w / 600, h / 300);
    c.scale(unit, unit);
    c.translate(-300, -150);
    c.lineCap = "round";
    c.lineJoin = "round";
    for (let i = 0; i < 17; i++)
      star(
        26 + ((i * 79) % 555) + 7 * sin(t + i),
        285 - ((i * 103 + t * 9) % 275),
        2 + 1.8 * sin(t * 2 + i),
        cream,
      );
    if (scene) {
      // Each species leaves a pair of rising trails. Keep the growing silhouette clear.
      c.save();
      for (let j = 0; j < 24; j++) {
        const f = (age * 0.45 + j / 12) % 1,
          side = j < 12 ? -1 : 1;
        const x = 300 + side * (142 + 46 * sin(f * pi) + (j % 4) * 9);
        c.globalAlpha = power * sin(pi * f);
        motif(x, 276 - 252 * f, 5 + (j % 5), age + j);
      }
      c.restore();
    }
    const [face] = Rig.poses[id][stage - 1],
      p = Rig.transition(id, stage, t, action, age, scene ? { target } : null),
      x = 1.5 * (p.x + (face[0] - p.cx) * p.s * p.dir),
      y = 1.5 * (p.y + (face[1] - p.cy) * p.s);
    if (stage === 6 && !scene && stars > 0) {
      const n = 1 + ((stars - 1) % 12);
      for (let i = 0; i < n; i++) {
        const a = t * 0.42 + (i * tau) / n;
        star(
          p.x * 1.5 + p.radius * 1.65 * cos(a),
          p.y * 1.5 + 112 * sin(a),
          5 + sin(i + t),
          [gold, light, cream][Math.floor((stars - 1) / 12) % 3],
        );
      }
    }
    if (eat) {
      const scale = p.fruitSize;
      // Three small bites follow the jaw; crumbs fall away from the contact point.
      for (const bite of [1.43, 1.74, 2.01]) {
        const dt = age - bite;
        if (dt < 0 || dt > 0.28) continue;
        for (let j = 0; j < 4; j++) {
          const vx = (j - 1.5) * 54,
            vy = -105 + (j % 2) * 45;
          const radius = 3.3 * (1 - dt / 0.28);
          oval(
            p.fruit[0] * 1.5 + vx * dt,
            p.fruit[1] * 1.5 + vy * dt + 520 * dt * dt,
            radius,
            radius,
            j % 2 ? gold : cream,
          );
        }
      }
      if (scale > 0)
        group(
          p.fruit[0] * 1.5,
          p.fruit[1] * 1.5,
          0.28 * sin(beat),
          () => {
            oval(0, 0, 17, 17, grad(-16, 32, "#ffac50", "#cc2519"), cream);
            oval(5, -18, 5, 10, "#88c647", cream, 0.68);
            oval(-7, -7, 4, 2, white);
          },
          scale * (1 + 0.09 * p.jaw),
          scale * (1 - 0.18 * p.jaw),
        );
    }
    if (pat > 0.02)
      for (let i = 0; i < 3; i++)
        group(
          x + (i === 1 ? -1 : 1) * (face[2] * 1.45 + 18 + i * 14),
          y + 41 - u * 72 - i * 17,
          0,
          () =>
            shape(
              [
                [0, 12],
                [-35, -8, -9, -23, 0, -10],
                [10, -23, 35, -8, 0, 12],
              ],
              "#ff6385",
              white,
            ),
          pat,
          pat,
        );
    if (!scene && power > 0) {
      const count = 6 + stage * 2;
      for (let i = 0; i < count; i++) {
        let a = (tau * i) / count + beat * (lion ? 0.21 : 0.39),
          r = scene
            ? (0.3 + abs(age - 2) * 0.48) * (135 + 68 * sin(i * 5))
            : 100 + i * 7;
        let px = x + cos(a) * r,
          py = 145 + sin(a) * r * 0.72;
        if (bird || turtle || fox) {
          px = 30 + ((i * 119) % 540);
          py = 300 - ((age * (bird ? 192 : 95) + i * 83) % 315);
        }
        const faceDistance = Math.hypot(px - x, py - y);
        c.globalAlpha = Math.min(
          1,
          Math.max(0.08, (faceDistance - face[2] * 1.3) / 38),
        );
        motif(px, py, Math.max(0.05, power * (6 + 6 * (i % 3))), a);
        c.globalAlpha = 1;
      }
    }
    if (scene) {
      c.globalAlpha = Math.min(1, age * 4, (4 - age) * 4);
      c.fillStyle = "rgba(38,21,54,.76)";
      c.fillRect(0, 260, 600, 40);
      c.fillStyle = cream;
      c.font = "bold 22px sans-serif";
      c.textAlign = "center";
      c.fillText(age < 2.64 ? title : "进化成功 · " + formName, 300, 288);
    }
    c.restore();
  }
  function mount(canvas, env) {
    const ctx = canvas.getContext("2d");
    let model;
    try {
      if (env.surface) model = Rig.create(env.surface);
    } catch (error) {
      console.warn("原画渲染降级", error);
    }
    const images = new Map();
    let stopped = false,
      last = -Infinity,
      start = 0,
      current = "",
      lead = "",
      buddy,
      target,
      handle,
      version = 0;
    function load(name) {
      if (!images.has(name)) {
        const image = env.image();
        const pending = new Promise((resolve) => {
          image.onload = () => resolve(image);
          image.onerror = () => resolve(null);
        });
        images.set(name, pending);
        image.src = env.path + name + ".webp";
      }
      return images.get(name);
    }
    let frames;
    function tick() {
      if (stopped) return;
      if (env.gone()) {
        stop();
        return;
      }
      const now = Date.now() / 1000;
      if (frames && now - last >= 1 / 30 && !env.hidden()) {
        last = now;
        const reduced = env.reduced(),
          elapsed = reduced ? 30 : now - start,
          intro = lead === "feed" ? 3.2 : 0,
          action = elapsed < intro ? lead : current,
          clock = elapsed < intro ? elapsed : elapsed - intro,
          // Watch the selected evolution at full speed, then flow through later
          // unlocked stages at double speed until we catch up with the live pet.
          timeline =
            action === "evolve" && clock > 4 ? 4 + 2 * (clock - 4) : clock,
          step =
            action === "evolve"
              ? Math.min(buddy.form.stage - target, Math.floor(timeline / 4))
              : 0,
          to = target + step,
          age = timeline - step * 4,
          t = reduced ? 0 : now % 3600;
        const level = elapsed < intro ? target - 1 : buddy.form.stage,
          scene = action === "evolve" && age < 4;
        const stage = scene ? (age < 2 ? to - 1 : to) : level;
        const image = frames[stage - 1],
          pair = scene ? { target: to, frames } : null;
        if (model && image) {
          try {
            model.draw(image, buddy.id, stage, t, action, age, pair);
          } catch (error) {
            console.warn(error);
            model.dispose();
            model = null;
            env.surface.width = 1;
          }
        }
        frame(
          ctx,
          canvas.width,
          canvas.height,
          buddy.id,
          level,
          t,
          action,
          age,
          to,
          buddy.forms[to - 1].name,
          buddy.stars,
        );
        if (!model && image) {
          ctx.save();
          ctx.globalCompositeOperation = "destination-over";
          Rig.fallback(
            ctx,
            canvas.width,
            canvas.height,
            frames,
            buddy.id,
            stage,
            t,
            action,
            age,
            pair,
          );
          ctx.restore();
        }
        if (reduced) last = Infinity;
      }
      handle = env.request(tick);
    }
    function stop() {
      if (stopped) return;
      stopped = true;
      env.cancel(handle);
      model?.dispose();
      if (env.gone() && model)
        env.surface
          .getContext("webgl")
          ?.getExtension("WEBGL_lose_context")
          ?.loseContext();
      images.clear();
    }
    tick();
    return {
      update(b, a = "", stage = b.form.stage, before = "") {
        const token = ++version;
        const needed = b.forms.map((f) =>
          f.stage === b.form.stage ||
          (a === "evolve" && f.stage >= stage - 1 && f.unlocked)
            ? load(f.image)
            : null,
        );
        Promise.all(needed).then((loaded) => {
          if (stopped || token !== version) return;
          frames = loaded;
          buddy = b;
          current = a;
          lead = a === "evolve" ? before : "";
          target = stage;
          start = Date.now() / 1000;
          last = -Infinity;
        });
      },
      stop,
    };
  }
  return { frame, mount };
})();
if (typeof module !== "undefined") module.exports = Living;
