// Shared map coordinates in the painting's 800 x 340 reference frame.
const Trail = (() => {
  const rig = typeof module === "undefined" ? Portrait : require("./portrait");
  const stones = [
    [72, 223],
    [109, 234],
    [148, 224],
    [184, 213],
    [222, 207],
    [266, 220],
    [306, 234],
    [353, 224],
    [410, 193],
    [463, 212],
    [511, 224],
    [554, 219],
    [591, 206],
    [632, 216],
    [668, 227],
    [705, 219],
    [732, 199],
  ];
  function point(progress) {
    const n = Math.max(0, Math.min(16, progress * 0.16)),
      i = Math.min(15, Math.floor(n));
    return stones[i].map((a, k) => a + (stones[i + 1][k] - a) * (n - i));
  }
  function journey(q, profile) {
    const key = "walk-v1-" + profile,
      week = q.days[0].day;
    let prev;
    try {
      prev = JSON.parse(
        typeof wx === "undefined"
          ? localStorage.getItem(key)
          : wx.getStorageSync(key) || "null",
      );
    } catch {}
    const current = q.current && prev?.week === week;
    const from =
      current && prev.progress < q.progress ? prev.progress : q.progress;
    const unlock = current && q.index > prev.index;
    return {
      from,
      unlock,
      save() {
        if (!q.current) return;
        const value = JSON.stringify({
          week,
          progress: q.progress,
          index: q.index,
        });
        try {
          if (typeof wx === "undefined") localStorage.setItem(key, value);
          else wx.setStorageSync(key, value);
        } catch {}
      },
    };
  }
  function mount(canvas, buddy, q, profile, env) {
    canvas.width = 800;
    canvas.height = 340;
    const ctx = canvas.getContext("2d"),
      img = env.image(),
      { id, form } = buddy,
      stage = form.rig;
    const p = rig.motion(id, stage, 0, "", 0),
      walk = journey(q, profile);
    const extent = Math.max(...p.paths.flat().filter((_, i) => i % 2)) - p.cy;
    const width = p.radius / (0.43 * p.s);
    const scale = Math.min(44 / extent, 122 / width);
    const duration =
      env.reduced || walk.from === q.progress
        ? 0
        : Math.min(2800, 750 + (q.progress - walk.from) * 32);
    let start,
      frame,
      disposed = false,
      loaded = false,
      arrived = false,
      pulse = -1,
      hit = 0;
    function star(x, y, r, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let j = 0; j < 8; j++) {
        const a = (j * Math.PI) / 4,
          d = j % 2 ? r * 0.32 : r;
        ctx.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
      }
      ctx.closePath();
      ctx.fill();
    }
    function draw() {
      if (disposed || !loaded) return;
      const now = Date.now();
      if (start == null) start = now;
      const elapsed = now - start,
        k = duration ? Math.min(1, elapsed / duration) : 1;
      const progress =
        walk.from + (q.progress - walk.from) * k * k * (3 - 2 * k);
      const [x, y] = point(progress);
      if (k === 1 && !arrived) {
        arrived = true;
        walk.save();
        if (walk.unlock) {
          pulse = now;
          hit = q.index;
          env.arrive(hit);
        }
      }
      const a = env.reduced ? 1 : Math.min(1, (now - pulse) / 1350);
      ctx.clearRect(0, 0, 800, 340);
      ctx.save();
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(...stones[0]);
      for (let i = 1; i <= progress * 0.16; i++) ctx.lineTo(...stones[i]);
      ctx.lineTo(x, y);
      ctx.strokeStyle = "#ff9822bb";
      ctx.lineWidth = 10;
      ctx.stroke();
      ctx.strokeStyle = "#fff3a7";
      ctx.lineWidth = 4;
      ctx.stroke();
      for (let i = 0; i < 5; i++) {
        const [u, v] = point(i * 25);
        if (i * 25 <= progress) {
          ctx.fillStyle = "#ad4c1a";
          ctx.beginPath();
          ctx.arc(u, v, 10, 0, 7);
          ctx.fill();
          star(u, v, 9, "#fff9ad");
        }
      }
      ctx.fillStyle = "#411e1488";
      ctx.beginPath();
      ctx.ellipse(x, y + 1, 34, 7, 0, 0, 7);
      ctx.fill();
      const gait = elapsed * 0.017,
        jump = a < 0.52 ? Math.sin((a / 0.52) * Math.PI) * 26 : 0;
      const lift =
        k < 1
          ? p.air
            ? 24 + 9 * Math.sin(gait)
            : 7 * Math.abs(Math.sin(gait))
          : jump;
      ctx.translate(x, y - lift - extent * scale);
      ctx.rotate(k < 1 ? 0.06 * Math.sin(gait) : jump * 0.004);
      ctx.scale(scale, scale);
      ctx.translate(-p.cx, -p.cy);
      p.drive = k < 1 ? Math.sin(Math.PI * k) : jump / 45;
      p.stride = gait;
      if (!p.drive) {
        ctx.beginPath();
        for (const path of p.paths) {
          ctx.moveTo(path[0], path[1]);
          for (let i = 2; i < path.length; i += 2)
            ctx.lineTo(path[i], path[i + 1]);
          ctx.closePath();
        }
        ctx.lineJoin = "round";
        ctx.shadowColor = "#492d32";
        ctx.shadowBlur = 7;
        ctx.strokeStyle = "#fffbdb";
        ctx.lineWidth = 5 / scale;
        ctx.stroke();
        ctx.shadowBlur = 0;
      }
      rig.paintFallback(ctx, img, id, stage, p, "play", 1);
      if (form.stage % 2 === 0) {
        const [x, y, , h] = rig.poses[id][stage - 1][0];
        ctx.translate(x, y - h * 0.74);
        ctx.beginPath();
        const size = 5 + form.stage;
        ctx.moveTo(-size, -size * 0.6);
        ctx.lineTo(-size * 0.35, 0);
        ctx.lineTo(0, -size * 1.35);
        ctx.lineTo(size * 0.35, 0);
        ctx.lineTo(size, -size * 0.6);
        ctx.lineTo(size * 0.72, size * 0.48);
        ctx.lineTo(-size * 0.72, size * 0.48);
        ctx.closePath();
        ctx.fillStyle = "#ffdf6b";
        ctx.fill();
        ctx.lineWidth = 1.8;
        ctx.strokeStyle = "#965022";
        ctx.stroke();
      }
      ctx.restore();
      if (a < 1) {
        const [u, v] = point(hit * 25);
        ctx.save();
        ctx.globalAlpha = 1 - a;
        ctx.beginPath();
        ctx.arc(u, v - 44, 15 + 92 * a, 0, 7);
        ctx.strokeStyle = "#fff4b3";
        ctx.lineWidth = 6 * (1 - a);
        ctx.stroke();
        for (let j = 0; j < 22; j++) {
          const angle = j * 2.4,
            dist = (50 + (65 * (j % 4)) / 3) * Math.sqrt(a);
          const px = u + Math.cos(angle) * dist,
            py = v - 55 + Math.sin(angle) * dist - 50 * a + 45 * a * a;
          if (hit === 1 && j % 2) {
            ctx.fillStyle = j % 3 ? "#ffb5cd" : "#fff7f0";
            ctx.beginPath();
            ctx.ellipse(px, py - 45 + 85 * a, 10, 5, angle + 6 * a, 0, 7);
            ctx.fill();
          } else if (hit === 2 && j % 2) {
            ctx.strokeStyle = "#c0ffff";
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.arc(px, py - 65 * a, 5 + (j % 6), 0, 7);
            ctx.stroke();
          } else if (hit === 3 && j % 4 === 0) {
            ctx.fillStyle = "#ff8e32";
            ctx.fillRect(px - 8, py - 110 * a, 16, 21);
            ctx.fillStyle = "#ffe897";
            ctx.fillRect(px - 5, py - 110 * a + 3, 10, 12);
          } else
            star(px, py, 5 + (j % 7), ["#fff9c3", "#ffdc65", "#fff6da"][j % 3]);
        }
        ctx.restore();
      }
      frame = k < 1 || a < 1 ? env.request(draw) : null;
    }
    img.onload = () => {
      loaded = true;
      draw();
    };
    img.src = env.path + form.image + ".jpg";
    return {
      tap(i) {
        if (!disposed && q.nodes[i]?.open) {
          pulse = Date.now();
          hit = i;
          if (frame == null) draw();
        }
      },
      stop() {
        disposed = true;
        if (frame != null) env.cancel(frame);
      },
    };
  }
  return { point, journey, mount };
})();
if (typeof module !== "undefined") module.exports = Trail;
