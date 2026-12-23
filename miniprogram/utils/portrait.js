// Portrait coordinates in a 400 × 200 reference frame. Each pose has its own
// head and ribcage volumes, muzzle, eye centres, and two root-to-tip bones.
const Portrait = (() => {
  // Camera landmarks on the 200 x 100 proof sheet, individually registered.
  // Eye, head radius, mouth, hip/paw, shoulder/paw, tail tip, optional far eye.
  // prettier-ignore
  const landmarks={
evening:[
[113,49,25,126,52,104,79,105,92,121,75,123,92,59,45,132,42],
[131,41,21,151,46,106,66,96,86,135,61,145,85,48,73,146,34],
[145,36,18,161,40,99,62,83,88,139,59,161,79,45,67,157,31],
[153,29,16,168,32,105,58,94,87,145,56,168,89,44,48],
[148,26,13,159,28,106,60,78,85,145,47,171,59,33,60],
[147,25,13,159,28,107,61,92,88,144,56,157,88,41,54]],
dragon:[
[113,48,27,129,53,87,78,82,90,118,79,121,91,58,38,136,40],
[142,37,19,163,42,96,69,74,85,131,65,161,70,36,40,162,29],
[149,36,16,166,41,102,70,97,86,143,76,164,87,38,52,164,31],
[150,34,15,165,40,91,72,62,83,149,71,179,79,33,42],
[148,30,11,159,35,105,63,86,82,137,65,165,72,38,39],
[145,30,11,156,35,98,66,85,78,141,65,162,80,42,35]],
deer:[
[113,49,24,129,54,83,77,109,93,128,74,132,88,63,71,135,42],
[121,37,18,136,42,80,61,61,86,113,60,118,88,65,42,136,33],
[124,30,13,137,34,84,53,61,87,118,54,139,87,69,42,136,26],
[129,31,12,141,36,84,62,51,87,119,56,150,83,66,47,139,28],
[135,23,10,141,29,95,52,63,90,132,51,151,54,53,56],
[138,22,10,146,25,102,53,84,91,137,50,155,57,45,62]],
phoenix:[
[103,41,23,118,45,96,75,97,92,121,74,120,90,56,71,125,34],
[126,38,20,143,42,93,68,88,87,126,64,133,86,56,54,143,31],
[142,31,16,157,35,104,63,96,89,130,58,126,77,29,69,155,27],
[151,26,11,161,30,109,66,100,86,132,56,128,74,20,62],
[132,23,10,142,25,112,55,103,68,129,47,131,60,42,77],
[133,27,10,143,29,110,59,103,69,134,53,133,61,39,75]],
tiger:[
[110,52,30,127,63,64,63,57,82,103,72,108,90,65,15,133,46],
[134,33,23,147,42,76,60,62,83,121,63,124,87,57,23,148,26],
[139,38,22,153,46,82,57,59,79,121,63,150,85,29,32,153,30],
[158,28,17,170,32,80,58,42,83,141,55,178,87,22,46,165,24],
[142,34,15,151,40,82,65,52,89,133,62,161,86,37,57],
[139,30,14,148,34,90,65,60,89,130,64,161,87,40,69]],
rabbit:[
[107,44,31,131,51,75,71,80,88,111,72,114,90,57,80,138,32],
[101,31,20,118,37,87,68,99,87,114,56,129,81,63,51,122,24],
[121,41,15,136,45,79,65,59,89,114,59,132,72,89,12,133,35],
[128,41,15,139,46,76,63,55,89,117,58,147,82,90,13,138,35],
[137,30,12,148,31,86,62,43,88,130,52,162,59,60,21],
[146,25,11,158,29,104,58,77,87,145,47,168,72,52,23]],
turtle:[
[117,35,29,138,41,73,49,48,67,104,61,60,88,53,44,148,25],
[118,31,21,139,39,74,56,41,75,116,52,62,81,39,45,140,22],
[148,22,17,163,30,85,57,41,76,115,54,73,87,42,50],
[147,18,16,162,23,81,52,40,75,119,52,62,88,43,55],
[148,20,12,156,25,81,51,44,67,119,54,76,88,51,50],
[154,19,12,163,24,78,51,44,73,119,54,75,88,49,55]],
lion:[
[108,42,27,127,52,65,71,59,86,96,73,106,91,58,28,134,35],
[119,48,23,138,57,77,67,61,84,117,69,127,86,63,43,141,36],
[125,36,20,140,41,78,62,62,85,116,60,124,87,63,33,139,30],
[137,31,18,151,39,82,63,64,86,132,63,142,86,48,41,149,27],
[140,31,15,154,36,83,65,50,87,130,56,166,69,40,50],
[145,29,14,157,34,91,62,70,87,137,58,160,87,41,39]]
};
  // Wing roots and tips. Young birds initially hold the wings against the body.
  const wings = {
    phoenix: [
      [103, 64, 66, 41, 127, 64, 146, 42],
      [114, 60, 85, 51, 133, 59, 145, 61],
      [124, 61, 54, 18, 142, 59, 180, 44],
      [126, 59, 40, 17, 142, 57, 184, 34],
      [119, 54, 69, 15, 136, 50, 158, 13],
      [121, 56, 60, 12, 143, 53, 163, 13],
    ],
    tiger: [
      null,
      null,
      null,
      [123, 54, 96, 26, 135, 50, 132, 32],
      [114, 55, 53, 15, 131, 51, 110, 13],
      [111, 55, 42, 13, 138, 54, 164, 14],
    ],
  };
  const limits = {
    evening: [
      [52, 5, 149, 95],
      [41, 7, 160, 92],
      [34, 9, 167, 92],
      [27, 8, 173, 92],
      [25, 8, 175, 92],
      [32, 8, 168, 93],
    ],
    dragon: [
      [47, 5, 154, 95],
      [27, 9, 174, 92],
      [26, 9, 174, 92],
      [19, 9, 182, 92],
      [31, 8, 169, 93],
      [33, 7, 167, 93],
    ],
    deer: [
      [56, 5, 144, 95],
      [57, 8, 143, 92],
      [58, 9, 142, 92],
      [47, 8, 153, 92],
      [46, 8, 153, 93],
      [42, 7, 158, 93],
    ],
    phoenix: [
      [50, 5, 150, 95],
      [50, 9, 150, 92],
      [19, 9, 182, 92],
      [13, 9, 187, 91],
      [38, 7, 162, 93],
      [33, 7, 167, 93],
    ],
    tiger: [
      [46, 5, 155, 95],
      [41, 7, 160, 92],
      [21, 9, 180, 92],
      [14, 9, 187, 91],
      [30, 8, 170, 93],
      [32, 7, 168, 93],
    ],
    rabbit: [
      [34, 5, 166, 95],
      [56, 9, 144, 92],
      [56, 8, 144, 92],
      [48, 8, 152, 92],
      [35, 8, 166, 92],
      [28, 8, 172, 93],
    ],
    turtle: [
      [36, 5, 164, 95],
      [27, 9, 174, 92],
      [29, 9, 171, 92],
      [23, 8, 177, 92],
      [39, 8, 161, 93],
      [29, 7, 171, 93],
    ],
    lion: [
      [45, 5, 155, 95],
      [46, 9, 155, 92],
      [49, 9, 152, 92],
      [38, 8, 162, 92],
      [25, 8, 175, 92],
      [32, 7, 169, 93],
    ],
  };
  const poses = {},
    contours = {},
    soles = {},
    joints = {};
  const ease = (a, b, t) => {
    const x = Math.min(1, Math.max(0, (t - a) / (b - a)));
    return x * x * (3 - 2 * x);
  };
  const bounds = {};
  function route(id, stage) {
    if (id === "turtle") return "swim";
    if (
      id === "dragon" ||
      id === "phoenix" ||
      (stage >= 5 && ["tiger", "deer", "rabbit"].includes(id))
    )
      return "fly";
    return id === "rabbit" ? "hop" : "run";
  }
  function joint(x, y, u, v, r, wing = false) {
    const dx = u - x,
      dy = v - y,
      len = Math.max(1, Math.hypot(dx, dy));
    const X = (dy * r) / len,
      Y = (-dx * r) / len;
    const path = [];
    for (const [along, side] of [
      [-0.08, -0.6],
      [0.3, -1],
      [1.28, -1],
      [1.28, 1],
      [0.38, 1],
      [-0.08, 0.55],
    ]) {
      path.push(x + dx * along + X * side, y + dy * along + Y * side);
    }
    return {
      hip: [x, y],
      knee: [x + dx * 0.54 + (wing ? 0 : 4), y + dy * 0.54],
      path,
    };
  }
  for (const [id, list] of Object.entries(landmarks)) {
    poses[id] = [];
    contours[id] = [];
    joints[id] = [];
    soles[id] = [];
    list.forEach((row, i) => {
      const [
        ex,
        ey,
        r,
        mx,
        my,
        hx,
        hy,
        ax,
        ay,
        sx,
        sy,
        bx,
        by,
        tx,
        ty,
        fx,
        fy,
      ] = row.map((v) => v * 2);
      const [l, t, right, bottom] = limits[id][i].map((v) => v * 2);
      const cx = (l + right) / 2,
        cy = (t + bottom) / 2;
      bounds[id + (i + 1)] = { cx, cy, w: right - l, h: bottom - t };
      contours[id].push([[l, t, right, t, right, bottom, l, bottom]]);
      const wing =
        id === "tiger" && i === 3 ? null : wings[id]?.[i]?.map((v) => v * 2);
      const eyes = [ex, ey, r * 0.245];
      if (fx) eyes.push(fx, fy, r * (i === 0 ? 0.2 : 0.165));
      const face = [
          fx ? (ex + fx) * 0.5 : ex,
          fy ? (ey + fy) * 0.5 : ey,
          r,
          r * 0.94,
        ],
        chest = [
          (hx + sx) / 2,
          (hy + sy) / 2 - 12,
          Math.max(30, (sx - hx) * 0.76),
          38,
        ];
      const bones = wing
        ? [
            [...wing.slice(0, 4), 29],
            [...wing.slice(4), 20],
          ]
        : [
            [hx, hy, tx, ty, 38],
            [sx, sy, bx, by, 19],
          ];
      if (i === 0 && (id === "evening" || id === "lion"))
        bones[1] =
          id === "evening"
            ? [238, 143, 282, 114, 22]
            : [249, 141, 280, 121, 26];
      if (id === "turtle") {
        bones[0] = [sx, sy, bx, by, 31];
        bones[1] = [sx, sy, Math.min(380, mx + 15), by - 15, 24];
      }
      if (id === "rabbit") {
        bones[0] = [ex, ey - 8, tx, ty, 21];
        bones[1] = [hx, hy, l, cy, 25];
      }
      poses[id].push([face, chest, [mx, my], eyes, ...bones]);
      soles[id].push([ax, ay, bx, by]);
      let parts;
      if (wing) {
        parts = [
          joint(...wing.slice(0, 4), i < 2 ? 16 : 31, true),
          joint(...wing.slice(4), i < 2 ? 10 : 16, true),
        ];
      } else if (id !== "dragon" && id !== "turtle") {
        const radius = id === "deer" && i > 0 ? 8 : i < 2 ? 19 : 14;
        parts = [joint(hx, hy, ax, ay, radius), joint(sx, sy, bx, by, radius)];
      }
      joints[id].push(
        parts ? { parts, wing: !!wing, cut: parts.map((p) => p.path) } : null,
      );
    });
  }
  const skeleton = (id, n) => joints[id][n - 1];

  function articulate(id, n, p, action) {
    const rig = skeleton(id, n);
    if (!rig || !p.drive || (action === "evolve" && !rig.wing)) return [];
    const weight = Math.min(1, p.drive * 1.55);
    const { sin, cos, PI } = Math;
    if (rig.wing)
      return rig.parts.map((part, i) => {
        const side = i ? 1 : -1,
          a = p.stride,
          down = 0.5 + 0.5 * sin(a);
        const sweep = n === 1 ? 1.1 : 1.06;
        return {
          part,
          channel: i + 2,
          angle: side * (n === 1 ? down - 1 : down - 0.19) * sweep * weight,
          bend: side * weight * (0.42 * sin(a - 0.98) - 0.15),
          pitch: weight * (0.32 + 0.46 * cos(a)),
          scale: 1,
          dx: 0,
          dy: 0,
          back: true,
          weight,
        };
      });
    return [0, 1, 2, 3].map((i) => {
      const front = i % 2,
        back = i < 2,
        part = rig.parts[front];
      const [x, y] = part.hip,
        [kx, ky] = part.knee;
      const phase =
        p.stride +
        PI * (front + Number(back)) +
        (id === "rabbit" && back ? -0.78 * PI : 0);
      const recover = Math.max(0, sin(phase));
      // Solve the two link chain towards a ground contact. During support
      // the sole travels backwards; the returning paw curls under the chest.
      const [ax, ay] = soles[id][n - 1].slice(front * 2);
      const upper = Math.hypot(kx - x, ky - y),
        lower = Math.hypot(ax - kx, ay - ky);
      const length = upper + lower;
      const step = Math.min(31, length * 0.52);
      const targetX = -step * cos(phase);
      // The wingless sky deer gallops in flight, without reaching for the floor.
      const contact = p.air
        ? length * 0.85
        : p.cy + (p.ground - p.y) / p.s - y - (back ? 6 : 1);
      const targetY =
        Math.min(length * 1.02, contact) - recover * 0.33 * length;
      const reach = Math.hypot(targetX, targetY);
      const scale = Math.min(1.19, Math.max(0.85, reach / (length * 0.97)));
      const flex = Math.acos(
        Math.max(
          -1,
          Math.min(
            1,
            ((reach * reach) / (scale * scale) -
              upper * upper -
              lower * lower) /
              (2 * upper * lower),
          ),
        ),
      );
      const elbow = (front ? -1 : 1) * Math.min(1.45, flex);
      const initial = Math.atan2(ky - y, kx - x);
      const offset = Math.atan2(lower * sin(elbow), upper + lower * cos(elbow));
      const angle = Math.atan2(targetY, targetX) - offset - initial;
      const bend = elbow + initial - Math.atan2(ay - ky, ax - kx);
      const dx = (back ? (front ? 14 : -10) : 0) + (front ? 4 : -2);
      return {
        part,
        channel: front + 2,
        back,
        weight,
        angle: weight * angle,
        bend: bend * weight,
        pitch: weight * (back ? -0.21 : 0.14) * sin(phase),
        scale: 1 + (scale - 1) * weight,
        dx: dx * weight,
        dy: (back ? -2 : 0) * weight,
      };
    });
  }

  function paintChannels(id, n) {
    const count = 800 * 400,
      rig = skeleton(id, n);
    const pixels = new Uint8Array(count * 4);
    const parts = rig
      ? [coverage(rig.cut), ...rig.parts.map((l) => coverage([l.path]))]
      : [];
    for (let i = 0; i < count; i++) {
      pixels[i * 4] = 255;
      for (let c = 0; c < parts.length; c++)
        pixels[i * 4 + 1 + c] = parts[c][i];
    }
    return pixels;
  }
  function motion(id, stage, t, action, age) {
    const key = id + stage,
      paths = contours[id][stage - 1];
    const { cx, cy, w, h } = bounds[key],
      [, , mouth] = poses[id][stage - 1];
    const type = route(id, stage),
      flying = type === "fly",
      swim = type === "swim",
      air = flying || swim;
    const base = Math.min(1.12, (140 + stage * 5) / h, (238 + stage * 12) / w),
      floor = air ? 98 + (h * base) / 2 : 184;
    const { sin, cos, PI } = Math;
    let heading = 1,
      jaw = 0,
      fruitSize = 0,
      ground = floor,
      s = base,
      x = 200,
      y = floor - (h * s) / 2,
      roll = 0,
      stride = 0,
      drive = 0,
      bite = 0,
      fruit = null;
    if (action === "feed" && age < 3.2) {
      const near = ease(0.32, 1.3, age) - ease(2.16, 3.2, age);
      const size = Math.min(base * 1.09, 248 / w, 145 / h);
      const dest = Math.min(395 - (w * size) / 2, 389 - (mouth[0] - cx) * size);
      fruit = [
        dest + (mouth[0] - cx) * size,
        floor + (mouth[1] - cy - h / 2) * size + 12,
      ];
      x += (dest - 200) * near - 23 * Math.sin(PI * ease(0, 0.68, age));
      s += (size - base) * near;
      heading = cos(PI * (ease(2.1, 2.51, age) - ease(2.87, 3.2, age)));
      stride = PI * (air ? 5 : 3.5) * (age < 2.16 ? near : 2 - near);
      jaw =
        (ease(1.14, 1.36, age) - ease(1.94, 2.14, age)) *
        (0.5 + 0.5 * cos((age - 1.33) * 20));
      drive = near > 0 && near < 1 ? sin(PI * near) : 0;
      fruitSize =
        ease(0, 0.22, age) -
        0.34 * ease(1.36, 1.51, age) -
        0.36 * ease(1.66, 1.82, age) -
        0.3 * ease(1.93, 2.08, age);

      bite =
        (ease(1.22, 1.43, age) - ease(1.96, 2.18, age)) *
        (0.82 + 0.18 * cos((age - 1.45) * 20));
      y =
        floor -
        (h * s) / 2 -
        drive * (air ? 21 : 7) * Math.abs(sin(stride * 0.5)) +
        9 * bite;
      roll = 0.012 * bite + 0.09 * drive * sin(stride);
    } else if (action === "evolve" && age < 4) {
      const lift = ease(0.32, 1.55, age) - ease(2.63, 3.9, age);
      const gather = ease(0.8, 1.96, age) - ease(2, 3.28, age);
      const crouch =
        sin(PI * ease(0, 0.55, age)) + sin(PI * ease(3.55, 4, age));
      drive = lift;
      stride = age * 9;
      s = base * (1 + 0.035 * gather - 0.07 * crouch);
      y = (floor - (h * s) / 2) * (1 - lift) + lift * (93 - 2 * gather);
      roll = lift * (0.022 * sin(stride * 0.65) + 0.035 * sin((age - 2) * 3));
    }
    return {
      heading,
      jaw,
      fruitSize: Math.max(0, fruitSize),
      ground,
      radius: w * s * 0.43,
      x,
      y: Math.max(4 + (h * s) / 2, Math.min(196 - (h * s) / 2, y)),
      cx,
      cy,
      s,
      dir: heading < 0 ? -1 : 1,
      roll,
      drive,
      stride,
      air,
      bite,
      fruit,
      paths,
    };
  }
  // Rasterize the joint masks. The artwork supplies the silhouette and fine hair alpha.
  function coverage(paths) {
    const data = new Uint8Array(800 * 400);
    for (const p of paths)
      for (let row = 0; row < 400; row++) {
        const y = (row + 0.5) / 2,
          xs = [];
        for (let i = 0, j = p.length - 2; i < p.length; j = i, i += 2) {
          const a = p[i + 1],
            b = p[j + 1];
          if (a > y !== b > y)
            xs.push(2 * (p[i] + ((y - a) * (p[j] - p[i])) / (b - a)));
        }
        xs.sort((a, b) => a - b);
        for (let i = 0; i < xs.length; i += 2)
          data.fill(
            255,
            800 * row + Math.round(xs[i]),
            800 * row + Math.round(xs[i + 1]),
          );
      }
    return data;
  }
  // Register each pair on the eyes and shoulder. Both rigs follow one moving
  // head anchor; their bodies grow from the shoulder instead of shrinking away.
  function transition(id, n, t, action, age, pair) {
    const p = motion(id, n, t, action, age);
    if (!pair || age <= 0.72 || age >= 3.32) return p;
    const other = n === pair.target ? n - 1 : n + 1;
    const q = motion(id, other, t, action, age);
    const u = ease(0.72, 3.32, age),
      weight = n === pair.target ? 1 - u : u;
    const [head, body] = poses[id][n - 1],
      [next, torso] = poses[id][other - 1];
    const x = p.x + (head[0] - p.cx) * p.s,
      y = p.y + (head[1] - p.cy) * p.s;
    const tx = q.x + (next[0] - q.cx) * q.s,
      ty = q.y + (next[1] - q.cy) * q.s;
    const k = Math.min(1.22, Math.max(0.82, (next[2] * q.s) / (head[2] * p.s)));
    p.s *= 1 + (k - 1) * weight;
    p.x = x + (tx - x) * weight - (head[0] - p.cx) * p.s;
    p.y = y + (ty - y) * weight - (head[1] - p.cy) * p.s;
    p.growth = [0, 1].map((j) =>
      Math.max(
        -28,
        Math.min(
          28,
          (((torso[j] - next[j]) * q.s) / p.s - (body[j] - head[j])) * weight,
        ),
      ),
    );
    return p;
  }
  function layers(stage, age, pair) {
    if (!pair) return [[stage, 1, 0]];
    const f = ease(1.17, 2.83, age);
    return [
      [pair.target - 1, 1 - f, -1],
      [pair.target, f, 1],
    ].filter(([, opacity]) => opacity > 0);
  }
  // Canvas fallback uses the same cut lines, hinge locations and gait clock.
  // The effects canvas composites behind existing particles, nearest limb first.
  function paintFallback(ctx, image, id, n, p, action, alpha) {
    const rig = skeleton(id, n),
      parts = articulate(id, n, p, action),
      weight = parts[0]?.weight || 0;
    const path = (points) => {
      ctx.moveTo(points[0], points[1]);
      for (let i = 2; i < points.length; i += 2)
        ctx.lineTo(points[i], points[i + 1]);
      ctx.closePath();
    };
    const paint = () => {
      ctx.drawImage(image, 0, 0, 400, 200);
    };
    function limb(segment) {
      const { part, angle, bend, pitch, scale, dx, dy } = segment;
      const [x, y] = part.hip,
        [kx, ky] = part.knee;
      const axis = Math.atan2(ky - y, kx - x);
      for (const distal of [false, true]) {
        ctx.save();
        ctx.globalAlpha = alpha * weight;
        ctx.translate(x + dx, y + dy);
        ctx.rotate(angle);
        ctx.scale(scale, scale * Math.cos(pitch));
        ctx.translate(kx - x, ky - y);
        if (distal) ctx.rotate(bend);
        ctx.rotate(axis);
        ctx.beginPath();
        ctx.rect(distal ? -4 : -400, -400, 404, 800);
        ctx.clip();
        ctx.rotate(-axis);
        ctx.translate(-kx, -ky);
        ctx.beginPath();
        path(part.path);
        ctx.clip();
        paint();
        ctx.restore();
      }
    }
    for (const part of parts) if (!part.back) limb(part);
    ctx.save();
    ctx.globalAlpha = alpha;
    if (weight) {
      ctx.beginPath();
      ctx.rect(0, 0, 400, 200);
      rig.cut.forEach(path);
      ctx.clip("evenodd");
    }
    paint();
    ctx.restore();
    if (weight && weight < 1) {
      ctx.save();
      ctx.globalAlpha = alpha * (1 - weight);
      paint();
      ctx.restore();
    }
    for (const part of parts) if (part.back) limb(part);
  }
  function fallback(
    ctx,
    width,
    height,
    frames,
    id,
    stage,
    t,
    action,
    age,
    pair,
  ) {
    for (const [n, alpha] of layers(stage, age, pair)) {
      const rig = n,
        p = transition(id, n, t, action, age, pair);
      if (!frames[n - 1]) continue;
      ctx.save();
      ctx.scale(width / 400, height / 200);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.roll);
      ctx.scale(p.dir * p.s * (0.73 + 0.27 * Math.abs(p.heading)), p.s);
      ctx.translate(-p.cx, -p.cy);
      paintFallback(ctx, frames[n - 1], id, rig, p, action, alpha);
      ctx.restore();
    }
  }
  // Back-project the reference pose onto rounded volumes, rotate joints in
  // camera space and project again. The landscape sits behind this transparent surface.
  const vertex = `
attribute vec2 uv;
varying vec2 tex;
varying mediump float lateral;
uniform mediump vec4 shade;
uniform vec4 origin,travel,gait,growth;
uniform mediump vec4 piece;
uniform vec4 sockets,rotation,windowUV;
uniform vec4 head,chest,eye1,eye2,bone1,bone2,pose,move,flex;
uniform vec3 mouth,limbs;
float volume(vec2 p,vec4 b){
 float d=length((p-b.xy)/b.zw);
 return 1.-smoothstep(.56,1.26,d);
}
float bone(vec2 p,vec4 b,float r){
 vec2 axis=b.zw-b.xy;
 float f=clamp(dot(p-b.xy,axis)/dot(axis,axis),0.,1.);
 return (1.-smoothstep(.48,1.46,length(p-b.xy-f*axis)/r))*smoothstep(.0,.53,f);
}
vec3 turn(vec3 p,vec3 a){
 float x=cos(a.x),y=cos(a.y),z=cos(a.z);
 p.yz=mat2(x,sin(a.x),-sin(a.x),x)*p.yz;
 p.xz=mat2(y,sin(a.y),-sin(a.y),y)*p.xz;
 p.xy=mat2(z,sin(a.z),-sin(a.z),z)*p.xy;
 return p;
}
vec3 joint(vec3 p,vec2 pivot,vec3 a){
 vec3 q=vec3(pivot,0.);
 return turn(p-q,a)-(p-q);
}
void main(){
 tex=uv; lateral=0.;
 if(shade.w>0.){
 vec2 screen=shade.xy+(uv-.5)*vec2(shade.z*2.,shade.z*.3);
 gl_Position=vec4(screen/vec2(200.,-100.)+vec2(-1.,1.),.9,1.);
 return;
 }
 tex=windowUV.xy+uv*windowUV.zw;
 vec2 p=tex*vec2(400.,200.);
 float h=volume(p,head),b=volume(p,chest);
 float l=bone(p,bone1,limbs.x),r=bone(p,bone2,limbs.y);
 float body=max(h,max(b,max(l,r)));

 vec2 hd=(p-head.xy)/head.zw;
 float depth=limbs.z*sqrt(max(0.,1.-dot(hd,hd)))*h+14.*b;
 vec3 q=vec3(p,depth);
 vec3 d=joint(q,vec2(head.x,head.y+head.w*.57),pose.xyz)*h;
 d+=joint(q,bone1.xy,vec3(flex.x,0.,flex.y))*l*(1.-h);
 d+=joint(q,bone2.xy,vec3(flex.z,0.,flex.w))*r*(1.-h);
 d.y-=b*(1.-h)*move.w;
 d.xy+=move.xy*body;
 d.z+=move.z*body;
 // Blink each eye about its own lid line; leave catchlights intact at rest.
 d.y-=pose.w*((p.y-eye1.y)*volume(p,eye1)+(p.y-eye2.y)*volume(p,eye2));
 float jaw=smoothstep(-3.,5.,p.y-mouth.y);
 d.y+=mouth.z*(jaw-.23)*volume(p,vec4(mouth.xy,17.,13.));
 d.x-=mouth.z*.22*jaw*volume(p,vec4(mouth.xy,16.,10.));
 vec3 rest=vec3((p-vec2(200.,100.))*(1.-depth/620.),depth);
 // The lower jaw hinges under the muzzle. The throat follows the swallow.
 d.y+=gait.z*h+gait.w*volume(p,vec4(chest.x,chest.y-9.,25.,26.));
 d.xy+=growth.xy*(1.-h)*max(b,max(l,r));
 vec3 world=rest+d;
 if(piece.x>1.){
   vec2 span=sockets.zw-sockets.xy;
   float distal=smoothstep(.68,1.23,dot(p-sockets.xy,span)/dot(span,span));
   vec3 limb=vec3(p-sockets.xy,0.);
   limb+=joint(limb,span,vec3(0.,0.,rotation.y))*distal;
   limb=turn(limb,vec3(rotation.z,0.,rotation.x))*rotation.w;
   vec2 root=sockets.xy+gait.xy-vec2(200.,100.);
   world=vec3(root+limb.xy,limb.z);
 }
 float distanceScale=1.-world.z/620.;
 vec2 rel=world.xy-(origin.xy-vec2(200.,100.))*distanceScale;
 // Bank around the chest. Head and chest lead the trailing tail in depth.
 float yaw=travel.w;
 float face=piece.x>1.?0.:h;
 float middle=eye2.x<0.?eye1.x+eye1.z*1.15:(eye1.x+eye2.x)*.5;
 float axis=mix(chest.x,middle,face);
 rel.x-=yaw*(axis-origin.x)*distanceScale;
 rel.x-=yaw*face*(mouth.x-middle)*volume(p,vec4(mouth.xy,18.,12.))*.48;
 lateral=rel.x;
 float depthShift=rel.x*yaw*.54;
 rel.x*=1.-yaw*(.43-.37*face);
 world.z+=depthShift;
 distanceScale=1.-world.z/620.;
 float c=cos(travel.z),s=sin(travel.z);
 world.xy=(origin.zw-vec2(200.,100.))*distanceScale+mat2(c,s,-s,c)*(rel*travel.xy);
 gl_Position=vec4(world.xy/vec2(200.,-100.),-world.z/620.,distanceScale);
}`;
  const fragment = `precision mediump float;
varying vec2 tex;
varying mediump float lateral;
uniform sampler2D art,matte;
uniform vec4 reveal,shade,piece;
void main(){
 if(shade.w>0.){
 float v=shade.w*(1.-smoothstep(.05,.5,length(tex-.5)));
 gl_FragColor=vec4(vec3(.11,.06,.15)*v,v);
 return;
 }
 vec2 px=vec2(.00125,.0025);
 vec4 m=texture2D(matte,tex)*.4+.15*(texture2D(matte,tex+px)+texture2D(matte,tex-px)+
 texture2D(matte,tex+vec2(px.x,-px.y))+texture2D(matte,tex+vec2(-px.x,px.y)));
 float a=piece.x>1.?(piece.x>2.5?m.a:m.b)*piece.y:m.r-m.g*piece.y;
 // Both sides meet at the sagittal plane during the bank.
 if(piece.w<1.)a*=1.-smoothstep(-5.,5.,lateral-piece.w*240.);
 if(a<.01) discard;
 vec4 pigment=texture2D(art,tex);
 a*=pigment.a;
 // Warm key light on the wisps at the top, cool occlusion at the base.
 float upper=1.-texture2D(art,tex-vec2(.002,.006)).a;
 float lower=1.-texture2D(art,tex+vec2(.002,.006)).a;
 vec3 col=pigment.rgb;
 col=mix(col,vec3(1.,.90,.66),upper*.24);
 col=mix(col,vec3(.30,.13,.22),lower*.20)*piece.z;
 if(reveal.y!=0.){
 float u=reveal.y>0.?reveal.x:1.-reveal.x;
 float front=smoothstep(.18,.82,u+.12*(tex.y-.5));
 a*=reveal.y>0.?front:1.-smoothstep(.55,.9,u);
 }
 gl_FragColor=vec4(col*a,a);
}`;
  function create(canvas) {
    const gl = canvas.getContext("webgl", {
      alpha: true,
      antialias: false,
      preserveDrawingBuffer: true,
    });
    if (!gl) return null;
    const program = gl.createProgram();
    for (const [kind, src] of [
      [gl.VERTEX_SHADER, vertex],
      [gl.FRAGMENT_SHADER, fragment],
    ]) {
      const sh = gl.createShader(kind);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS))
        throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program, sh);
      gl.deleteShader(sh);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS))
      throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const cols = 160,
      rows = 80,
      verts = [],
      indices = [];
    for (let y = 0; y <= rows; y++)
      for (let x = 0; x <= cols; x++) {
        verts.push(x / cols, y / rows);
        const i = y * (cols + 1) + x,
          j = i + cols + 1;
        if (x < cols && y < rows) indices.push(i, i + 1, j, j, i + 1, j + 1);
      }
    const fullCount = indices.length;
    // Reduced grid for each cropped limb. All passes share the same buffers.
    for (let y = 0; y < rows; y += 4)
      for (let x = 0; x < cols; x += 4) {
        const i = y * (cols + 1) + x,
          j = i + 4 * (cols + 1);
        indices.push(i, i + 4, j, j, i + 4, j + 4);
      }
    const buffers = [gl.createBuffer(), gl.createBuffer()];
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[0]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
    const a = gl.getAttribLocation(program, "uv");
    gl.enableVertexAttribArray(a);
    gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers[1]);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW,
    );
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.enable(gl.DEPTH_TEST);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.uniform1i(gl.getUniformLocation(program, "matte"), 1);
    const uni = {};
    for (const key of "shade piece windowUV rotation sockets origin travel gait growth reveal head chest eye1 eye2 bone1 bone2 pose move flex mouth limbs".split(
      " ",
    ))
      uni[key] = gl.getUniformLocation(program, key);
    const set = (key, values) => gl.uniform4f(uni[key], ...values);
    const textures = new Map();
    function art(img) {
      if (!textures.has(img)) {
        const texture = gl.createTexture();
        textures.set(img, texture);
        gl.bindTexture(gl.TEXTURE_2D, texture);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          img,
        );
      } else gl.bindTexture(gl.TEXTURE_2D, textures.get(img));
    }
    function draw(img, id, stage, t, action, age, pair) {
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      for (const [n, alpha, sign] of layers(stage, age, pair)) {
        const source = pair ? pair.frames[n - 1] : img;
        if (source) layer(source, id, n, t, action, age, alpha, sign, pair);
      }
    }
    function layer(img, id, stage, t, action, age, alpha, sign, pair) {
      const p = transition(id, stage, t, action, age, pair);
      set("growth", [...(p.growth || [0, 0]), 0, 0]);
      set("origin", [p.cx, p.cy, p.x, p.y]);
      const segments = articulate(id, stage, p, action);
      const weight = segments[0]?.weight || 0;
      set("reveal", [alpha, sign, p.cx / 400, p.cy / 200]);
      gl.activeTexture(gl.TEXTURE1);
      if (!textures.has(p.paths)) {
        const mask = gl.createTexture();
        textures.set(p.paths, mask);
        gl.bindTexture(gl.TEXTURE_2D, mask);
        for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
          gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          800,
          400,
          0,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          paintChannels(id, stage),
        );
      } else gl.bindTexture(gl.TEXTURE_2D, textures.get(p.paths));
      gl.activeTexture(gl.TEXTURE0);

      const [head, chest, mouth, eyes, left, right] = poses[id][stage - 1];
      const { sin, cos, PI } = Math,
        u = Math.min(1, age / 1.9),
        envelope = sin(u * PI);
      const pat = action === "pat" ? envelope : 0,
        feed = p.bite;
      const performing = ["play", "star", "start"].includes(action);
      const rise = action === "evolve" && age < 4 ? sin((age * PI) / 4) : 0;
      const power = performing ? envelope : rise;
      const phase =
          age * PI * (action === "evolve" ? 2 : Math.min(4, stage + 1)),
        wave = power * sin(phase),
        breath = sin(t * 2.65),
        flutter = sin(t * 3.3);
      const [amplitude, roll, first, second] = {
        evening: [2, 0.078, 0.15, -0.085],
        dragon: [6, 0.07, 0.21, -0.19],
        deer: [4, 0.11, 0.12, -0.13],
        phoenix: [5, 0.055, 0.15, -0.15],
        tiger: [6, 0.04, 0.16, 0.12],
        rabbit: [7, 0.085, -0.16, 0.16],
        turtle: [4, 0.06, -0.2, 0.19],
        lion: [4, 0.104, 0.2, 0.14],
      }[id];
      const flap = !!skeleton(id, stage)?.wing;
      const sniff = action === "feed" ? sin(PI * ease(0.04, 0.38, age)) : 0;
      const nod = feed + pat * 0.72 - 0.62 * sniff;
      const blink = ease(
        0,
        0.94,
        Math.max(0, 1 - Math.abs((t % 3.95) - 2) * 7.2),
      );
      const rest = !action || age > 4;
      const curiosity = rest
        ? sin(t * 1.42) * Math.pow(Math.max(0, sin(t * 0.9)), 2)
        : 0;
      const greeting =
        stage === 1 && ["evening", "lion"].includes(id)
          ? (pat + 0.5 * curiosity) * sin(t * 11) * 0.2
          : 0;
      const hop = power * (0.5 - 0.5 * cos(phase));
      const tip =
        (1 - weight * (flap ? 1 : 0.6)) *
        (p.drive * Math.sin(p.stride) * (flap ? 1.75 : 1.15) +
          (1 - p.drive) * wave +
          flutter * 0.18 +
          pat * 0.52);
      const eye = (x = -50, y = -50, r = 1) => [x, y, r * 1.56, r * 1.47];
      art(img);
      set("head", head);
      set("chest", chest);
      set("eye1", eye(...eyes));
      set("eye2", eye(...eyes.slice(3)));
      set("bone1", left.slice(0, 4));
      set("bone2", right.slice(0, 4));
      gl.uniform3f(uni.limbs, left[4], right[4], head[3] * 0.43);
      gl.uniform3f(uni.mouth, ...mouth, (4.5 + head[3] * 0.063) * p.jaw);
      set("pose", [
        -0.024 * breath - 0.21 * nod + 0.05 * wave,
        0.035 * flutter +
          0.12 * wave +
          0.16 * p.heading * (1 - Math.abs(p.heading)) -
          0.07 * feed,
        curiosity * 0.085 +
          0.015 * flutter +
          roll * wave +
          0.076 * pat +
          0.056 * feed,
        Math.max(0.65 * blink, 0.52 * pat, feed * 0.45 * (1 - p.jaw)),
      ]);
      set("move", [
        power * sin(phase * 0.5) * (id === "turtle" ? 8 : 3),
        1.45 * breath - amplitude * hop * (1 - weight) + 2 * nod,
        2 * breath + power * (id === "tiger" ? 24 : 9) + pat * 9,
        1.45 * breath + 7 * feed,
      ]);
      set("flex", [
        flap ? tip * 0.56 : tip * 0.15,
        first * tip + (id === "evening" && stage === 1 ? 0.32 * weight : 0),
        flap ? tip * 0.56 : -tip * 0.12,
        greeting + second * (flap ? tip : tip + 0.19 * cos(t * 3)),
      ]);
      set("shade", [
        p.x,
        p.ground - 2,
        p.radius,
        alpha * (p.air ? 0.14 : 0.38) * (1 - p.drive * 0.5),
      ]);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.drawElements(
        gl.TRIANGLES,
        indices.length - fullCount,
        gl.UNSIGNED_SHORT,
        fullCount * 2,
      );
      set("shade", [0, 0, 0, 0]);
      const yaw = 1 - Math.abs(p.heading);
      const swallow =
        action === "feed" ? Math.sin(PI * ease(1.92, 2.22, age)) * 4 : 0;
      const pass = (seg, cutPlane) => {
        gl.clear(gl.DEPTH_BUFFER_BIT);
        if (!seg) {
          set("piece", [0, weight, 1, cutPlane]);
          set("windowUV", [0, 0, 1, 1]);
          set("gait", [0, 0, -4 * feed - 2 * p.jaw, swallow]);
          gl.drawElements(gl.TRIANGLES, fullCount, gl.UNSIGNED_SHORT, 0);
          return;
        }
        const { part, channel, back, angle, bend, pitch, scale, dx, dy } = seg;
        if (!part.box) {
          const xs = part.path.filter((_, i) => i % 2 === 0),
            ys = part.path.filter((_, i) => i % 2);
          const left = Math.min(...xs) - 2,
            top = Math.min(...ys) - 2;
          part.box = [
            left / 400,
            top / 200,
            (Math.max(...xs) - left + 2) / 400,
            (Math.max(...ys) - top + 2) / 200,
          ];
        }
        set("windowUV", part.box);
        set("piece", [channel, weight, back && !flap ? 0.77 : 1, cutPlane]);
        set("sockets", [...part.hip, ...part.knee]);
        set("rotation", [angle, bend, pitch, scale]);
        set("gait", [dx, dy, 0, 0]);
        gl.drawElements(
          gl.TRIANGLES,
          indices.length - fullCount,
          gl.UNSIGNED_SHORT,
          fullCount * 2,
        );
      };
      const view = (direction, cutPlane) => {
        set("travel", [p.s * direction, p.s, p.roll, yaw]);
        for (const seg of segments) if (seg.back) pass(seg, cutPlane);
        pass(null, cutPlane);
        for (const seg of segments) if (!seg.back) pass(seg, cutPlane);
      };
      const side = Math.min(1, Math.max(-1, p.heading * 2.3));
      if (side > -1) view(1, side);
      if (side < 1) view(-1, -side);
    }
    return {
      draw,
      dispose() {
        for (const texture of textures.values()) gl.deleteTexture(texture);
        for (const b of buffers) gl.deleteBuffer(b);
        gl.deleteProgram(program);
      },
    };
  }
  // Frame each avatar around the eye line. Adult antlers, plumes and tails
  // consume more of the wide sprite than the little faces do.
  function portraitStyle(id, n) {
    const [head, , , eyes] = poses[id][n - 1];
    const scale = Math.max(1.32, Math.min(2.95, 72 / head[2]));
    const x = (head[0] * 0.8 + 200 * 0.2) / 400;
    const y = (eyes.length > 3 ? (eyes[1] + eyes[4]) / 2 : eyes[1]) / 200;
    return (
      "width:" +
      scale * 166.667 +
      "%;height:" +
      scale * 100 +
      "%;left:" +
      (50 - x * scale * 166.667) +
      "%;top:" +
      (53 - y * scale * 100) +
      "%;"
    );
  }
  return {
    portraitStyle,
    create,
    poses,
    transition,
    motion,
    fallback,
    layers,
    route,
    articulate,
    paintFallback,
  };
})();
if (typeof module !== "undefined") module.exports = Portrait;
