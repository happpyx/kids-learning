// Shared 600 × 300 stage. All joints and effects use elapsed seconds.
const Living = (() => {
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
      eat = action === "feed" ? pulse : 0;
    const active =
      ["signature", "play", "star", "start"].includes(action) || scene;
    const power = scene ? sin((pi * age) / 4) : active ? pulse : 0,
      beat = scene ? age * 5 : u * tau * (stage === 2 ? 1.5 : 1);
    const swing = sin(beat * 2) * power,
      motion = power * (0.62 + stage * 0.14),
      bob = sin(t * 2.8);
    const flash = scene ? Math.max(0, 1 - abs(age - 2) * 2.3) : 0;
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
    const both = (fn) => {
      for (const side of [-1, 1]) group(0, 0, 0, () => fn(side), side, 1);
    };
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
      c.fillStyle = "rgba(12,15,57," + 0.65 * power + ")";
      c.fillRect(-300, -300, 1200, 900);
      c.save();
      c.shadowBlur = 14;
      c.shadowColor = light;
      for (let i = 0; i < 3; i++) {
        let r = 120 + 20 * i - 95 * flash;
        c.setLineDash([4 + i * 8, 7]);
        group(300, 150, age * (i % 2 ? 1 : -1), () =>
          oval(0, 0, r, r * 0.75, null, i === 1 ? gold : light),
        );
      }
      c.restore();
      if (lion)
        for (const s of [-1, 1])
          for (let j = 0; j < 3; j++)
            group(
              300 + s * (164 + j * 42),
              260 - ((age * 59 + j * 71) % 250),
              0.14 * sin(beat + j),
              () => {
                oval(0, 0, 20, 26, "#dc4126", gold);
                shape(
                  [
                    [0, 26],
                    [0, 43],
                  ],
                  null,
                  gold,
                  4,
                );
                star(0, 0, 13, gold, 5);
              },
            );
      if (fox)
        for (let i = 0; i < 9; i++) {
          let a = age * 0.8 + (i * tau) / 9;
          shape(
            [
              [300, 151],
              [
                300 + 260 * cos(a),
                145 + 170 * sin(a),
                300 + 200 * cos(a + 0.45),
                150 + 122 * sin(a + 0.45),
              ],
            ],
            null,
            light,
            4,
          );
        }
      if (bird)
        for (let i = 0; i < 12; i++) {
          let h = 70 + 45 * sin(beat + i);
          group(i * 52, 295, 0, () =>
            shape(
              [
                [0, 0],
                [-20, -h * 0.6, 28, -h * 0.6, 32, -h],
                [55, -h * 0.45, 65, -20, 55, 0],
              ],
              grad(-h, h, "#ffdb59", "#f34220"),
              gold,
            ),
          );
        }
      if (bunny) {
        oval(300, 138, 117, 117, "#fff5bf");
        oval(326, 123, 104, 104, "#8d73bc");
      }
      if (dragon) bothSky();
      if (cat)
        for (let i = 0; i < 18; i++) {
          let xx = ((age * 330 + i * 79) % 740) - 70;
          shape(
            [
              [xx, i * 16],
              [xx - 77, i * 16 + 20],
            ],
            null,
            light,
            3,
          );
        }
      if (turtle)
        for (let i = 0; i < 4; i++)
          oval(
            300,
            235,
            130 + 45 * i + 35 * sin(beat),
            20 + i * 10,
            null,
            light,
          );
      if (deer)
        for (let i = 0; i < 7; i++) {
          const xx = 40 + i * 80;
          shape(
            [
              [xx, 55 + 20 * sin(i)],
              [xx + 80, 55 + 20 * sin(i + 1)],
            ],
            null,
            light,
          );
          star(xx, 55 + 20 * sin(i), 8, white);
        }
    }
    function bothSky() {
      for (const s of [-1, 1]) {
        const x = 300 + s * 200;
        shape(
          [
            [x, 0],
            [x - s * 54, 79],
            [x, 66],
            [x - s * 90, 190],
          ],
          null,
          light,
          8,
        );
        shape(
          [
            [x, 0],
            [x - s * 54, 79],
            [x, 66],
            [x - s * 90, 190],
          ],
          null,
          white,
          3,
        );
      }
    }
    const leap = abs(sin(beat * (bunny ? 1.5 : 1))) * motion;
    const x =
      300 +
      (turtle
        ? cos(beat) * 92
        : cat
          ? -90 * sin(beat)
          : dragon
            ? 76 * sin(beat)
            : bunny
              ? 55 * sin(beat)
              : lion
                ? 42 * sin(beat)
                : 17 * sin(beat)) *
        motion;
    const lift =
      (bird || dragon || turtle ? 9 + 5 * bob : 0) +
      (bunny ? 65 : cat ? 48 : bird ? 43 : deer ? 23 : 30) * leap;
    const y = 248 - lift + (scene ? 30 * flash : 0);
    oval(x, 259, 91 - lift * 0.45, 12, "rgba(49,24,42,.21)");
    const base = 0.91 + stage * 0.039;
    const tall = bunny && stage > 1 ? 265 : deer || dragon || lion ? 247 : 230;
    const size = Math.min(base, (y - 6) / tall) * (1 - 0.77 * flash);
    group(
      x,
      y,
      (lion ? 0.22 : turtle ? 0.14 : 0.075) * swing,
      () => {
        const coat = grad(-150, 155, cream, fur, deep),
          face = grad(-62, 113, cream, fur, fur, cream);
        // Articulated plumes, tails and wings, behind the torso.
        if (fox || bird) {
          const count = fox ? [1, 3, 9][stage - 1] : stage * 2 + 1;
          for (let i = 0; i < count; i++) {
            let f = count === 1 ? 1 : (i / (count - 1)) * 2 - 1;
            group(
              0,
              -18,
              f * 1.46 + (0.12 + 0.44 * power) * sin(t * 3 + i * 0.52),
              () => {
                const len = 150 + stage * 8 - abs(f) * 27;
                shape(
                  [
                    [0, 0],
                    [-68, -len * 0.48, 2, -len * 0.73, -24, -len],
                    [46, -len * 0.71, 46, -42, 0, 0],
                  ],
                  grad(-len, len, cream, stage === 3 && fox ? gold : fur, deep),
                  cream,
                  2,
                );
                shape(
                  [
                    [-24, -len],
                    [0, -len * 0.76, -26, -len * 0.72, 0, -len * 0.59],
                    [4, -len * 0.69, 18, -len * 0.61, 20, -len * 0.56],
                    [26, -len * 0.72, -24, -len],
                  ],
                  bird ? "#ff5730" : cream,
                );
              },
            );
          }
        }
        if (dragon || cat || lion) {
          const pts = [];
          for (let i = 0; i <= 80; i++) {
            const k = i / 80;
            pts.push([
              15 + 125 * k + 26 * sin(k * pi),
              -12 - 112 * k * k + sin(6 * k + t * 3) * k * (16 + 30 * power),
            ]);
          }
          for (let i = 80; i >= 0; i--) {
            let [a, b] = pts[i],
              r = (dragon ? 28 : 12) * (1 - i / 132);
            oval(
              a,
              b,
              r,
              r,
              cat && i % 17 < 6 ? ink : dragon && i % 16 === 0 ? gold : fur,
            );
          }
          const end = pts[80];
          if (!cat) oval(...end, 16, 23, deep, gold, 0.35);
        }
        if (turtle) {
          oval(-48, -65, 89, 64, "#187c78", gold);
          for (let j = 0; j < 6; j++)
            oval(
              -109 + (j % 3) * 43,
              -83 + Math.floor(j / 3) * 44,
              22,
              24,
              "#38b8a1",
              gold,
            );
          if (stage > 1)
            group(-94, -119, 0, () => {
              for (const s of [-1, 1])
                shape(
                  [
                    [0, 2],
                    [s * 6, -27],
                    [s * 23, -45],
                  ],
                  null,
                  gold,
                  8,
                );
              if (stage === 3) {
                oval(0, -6, 55, 13, "#519a55");
                for (let j = 0; j < 3; j++) {
                  c.fillStyle = "#e99442";
                  c.fillRect(-17, -22 - j * 15, 34, 15);
                  shape(
                    [
                      [-32 + j * 4, -20 - j * 15],
                      [0, -37 - j * 15],
                      [32 - j * 4, -20 - j * 15],
                    ],
                    "#174f5b",
                    gold,
                  );
                }
              }
            });
        }
        if (bird || (cat && stage === 3))
          both(() =>
            group(
              28,
              -79,
              -0.4 + (0.22 + 0.55 * power) * sin(t * (power ? 12 : 4)),
              () => {
                for (let j = 0; j < 6; j++)
                  oval(
                    69 - j * 5,
                    j * 12 - 20,
                    80 - j * 6,
                    16,
                    grad(-30, 100, white, fur, bird ? deep : "#b7e2ee"),
                    cream,
                    -0.42 + j * 0.12,
                  );
              },
            ),
          );
        if (stage > 1 && bunny)
          both((side) =>
            shape(
              [
                [0, -68],
                [85, -140, 105, -12 + 19 * side * sin(t * 4), 133, -69],
                [95, 14, 72, -89, 0, -54],
              ],
              stage === 3 ? "#ec9cdc" : "#9871e0",
              gold,
            ),
          );
        const neck =
          -127 -
          3 * bob +
          9 * pat +
          eat * (7 + 8 * sin(beat * 3)) +
          (deer ? 13 * swing : 0);
        oval(0, -54, 58, 61 + 2 * bob, coat, cream);
        oval(0, -44, 42, 49, cream);
        both((side) => {
          oval(44, 0, 23, 14, cream, fur, 0.13);
          group(
            36,
            -68,
            -0.14 -
              (pat ? 0.6 : 0) -
              (side === 1 ? power : 0) * (0.95 + 0.6 * sin(beat * 2)) +
              (turtle ? 0.44 * sin(t * 4) : 0),
            () => {
              oval(1, 25, turtle ? 19 : 16, turtle ? 48 : 31, coat, cream);
              oval(1, 48, 16, 14, cream, fur);
              if (cat)
                shape(
                  [
                    [-12, 22],
                    [6, 28],
                    [13, 21],
                  ],
                  null,
                  ink,
                  5,
                );
            },
          );
        });
        if (stage > 1) {
          both(() => {
            shape(
              [
                [0, -70],
                [80, -108, 75, -54],
                [42, -46],
                [22, -17],
                [0, -42],
              ],
              stage === 3 ? deep : "#1daca0",
              gold,
            );
            star(33, -56, 8, gold);
          });
        }
        oval(0, -70, 49, 15, "#087872", gold);
        oval(
          4 * sin(t * 3),
          -53,
          13,
          13,
          grad(-68, 26, white, gold, "#d67b0a"),
          cream,
        );
        oval(3, -49, 3, 4, ink);
        group(
          turtle ? 25 : 0,
          neck,
          pat * 0.22 + 0.04 * sin(t * 1.8) + swing * (lion ? 0.33 : 0.12),
          () => {
            if (lion || dragon)
              for (let i = 0; i < 15; i++) {
                const a = (tau * i) / 15;
                oval(
                  68 * sin(a),
                  51 * cos(a),
                  25,
                  24,
                  grad(-70, 134, fur, deep, deep),
                  gold,
                  a,
                );
              }
            both((side) => {
              const twitch =
                0.075 * sin(t * 3 + side) + 0.22 * swing - 0.3 * pat;
              if (bunny)
                group(39, -29, (stage === 1 ? 1.94 : 0.46) + twitch, () => {
                  oval(0, -40, 22, 57, white, cream);
                  oval(0, -45, 12, 41, "#ffb1bd");
                });
              if (fox || deer || dragon)
                group(45, -28, (deer ? 1.22 : 0.55) + twitch, () => {
                  shape(
                    [
                      [-30, 0],
                      [-28, -40, 0, -67],
                      [31, -30, 24, 2],
                    ],
                    fur,
                    cream,
                  );
                  shape(
                    [
                      [-18, -6],
                      [-16, -33, 0, -53],
                      [17, -23, 13, -7],
                    ],
                    "#ee8f80",
                  );
                });
              if (cat || lion) {
                oval(54, -41, 24, 25, fur, cream);
                oval(54, -40, 14, 16, "#ff948e");
              }
              if (dragon || deer || lion)
                group(32, -46, 0.06 * swing, () => {
                  const l = 29 + stage * 10;
                  shape(
                    [
                      [0, 0],
                      [23, -21, 7, -l],
                    ],
                    null,
                    gold,
                    10,
                  );
                  if (!lion) {
                    shape(
                      [
                        [12, -22],
                        [34, -30],
                        [36, -43],
                      ],
                      null,
                      gold,
                      7,
                    );
                    if (stage > 1) motif(36, -43, 9, t);
                  }
                });
            });
            if (bird)
              for (let i = -1; i < 2; i++)
                oval(i * 13, -62, 10, 23, deep, gold, i * 0.46);
            oval(0, 0, 75, 61, face, cream, 0);
            both(() => {
              oval(29, 26, 43, 27, cream);
              if (cat) {
                for (let i = 0; i < 3; i++)
                  shape(
                    [
                      [66, -21 + i * 14],
                      [48, -13 + i * 12],
                      [70, -12 + i * 14],
                    ],
                    "#564751",
                  );
              }
              oval(46, 20, 13, 7, "#ffa395");
            });
            if (cat)
              shape(
                [
                  [-17, -51],
                  [0, -26],
                  [17, -51],
                  [5, -42],
                  [0, -55],
                  [-5, -42],
                ],
                ink,
              );
            else if (bunny) {
              oval(0, -34, 12, 12, gold);
              oval(4, -39, 10, 10, white);
            } else star(0, -32, stage * 3 + 5, fox ? deep : gold);
            if (stage === 2) {
              both(() => {
                oval(50, -29, 7, 14, light, gold, 0.67);
                star(54, -30, 6, white);
              });
            }
            if (stage === 3) {
              shape(
                [
                  [-35, -52],
                  [-42, -74],
                  [-17, -62],
                  [0, -86],
                  [17, -62],
                  [42, -74],
                  [35, -52],
                  [0, -47, -35, -52],
                ],
                grad(-86, 38, cream, gold, "#e88419"),
                cream,
              );
              oval(0, -64, 6, 10, deep, white);
            }
            const shut = pat > 0.45 || eat > 0.55 || t % 3.7 < 0.13;
            both((s) => {
              if (shut)
                shape(
                  [
                    [18, 8],
                    [30, -5, 42, 8],
                  ],
                  null,
                  ink,
                  5,
                );
              else {
                oval(31, 5, 15, 19, ink);
                oval(
                  31,
                  7,
                  13,
                  15,
                  grad(-6, 28, "#291930", "#502325", "#ffa542"),
                );
                oval(31 - s * 2, 3, 10, 12, "#281827");
                oval(31 - s * 5, -3, 5, 5, white);
                oval(31 + s * 5, 11, 2.6, 2.6, white);
              }
            });
            if (bird)
              shape(
                [
                  [-11, 14],
                  [0, 28],
                  [11, 14],
                  [0, 9, -11, 14],
                ],
                gold,
                deep,
              );
            else {
              oval(0, 14, 7, 5, ink);
              if (power > 0.3 || eat > 0.1 || pat > 0.1)
                oval(0, 25, 9, 6 + 4 * abs(sin(beat * 3)), "#fc7981", ink);
              else
                shape(
                  [
                    [-12, 21],
                    [-7, 28, 0, 20],
                    [7, 28, 12, 21],
                  ],
                  null,
                  ink,
                  2.7,
                );
            }
            if (dragon)
              both(() =>
                shape(
                  [
                    [11, 21],
                    [48, 40, 99, -6, 110, 24 + 8 * bob],
                  ],
                  null,
                  gold,
                  3,
                ),
              );
          },
        );
      },
      size,
      size,
    );
    if (power > 0.02) {
      if (lion && stage === 2)
        motif(
          x + 85 + 24 * cos(beat),
          y - 28 - abs(swing) * 84,
          29 * power,
          beat,
        );
      if (bunny && stage === 2)
        group(
          x + 58,
          y - 44,
          0,
          () => {
            shape(
              [
                [0, 0],
                [20, -49 - 30 * swing],
              ],
              null,
              gold,
              13,
            );
            shape(
              [
                [-28, -13],
                [-19, 26, 21, 26, 28, -13],
              ],
              "#f0b135",
              cream,
            );
          },
          power,
          power,
        );
      if (dragon && stage === 3 && !scene) bothSky();
      if (fox && stage === 3)
        for (let j = 0; j < 6; j++)
          motif(
            x + 155 * cos(t + j),
            y - 75 + 72 * sin(t + j),
            11 * power,
            t + j,
          );
    }
    if (eat > 0.02)
      group(
        x - 125 + 110 * eat,
        y - 75 - 22 * eat,
        beat * 0.25,
        () => {
          oval(0, 0, 21, 20, "#f04e2d", cream);
          oval(6, -21, 6, 12, "#72a638", cream, 0.65);
          oval(-9, -8, 5, 3, white);
        },
        1 - 0.5 * u,
        1 - 0.5 * u,
      );
    if (pat > 0.02)
      for (let i = 0; i < 3; i++)
        group(
          x + sin(2 * i + 1) * 99,
          132 - u * 80 + i * 15,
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
    if (power > 0) {
      const count = scene ? 38 : 6 + stage * 2;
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
        const faceDistance = Math.hypot(px - x, py - (y - 124 * size));
        c.globalAlpha = Math.min(
          1,
          Math.max(0.08, (faceDistance - 56 * size) / 38),
        );
        motif(px, py, Math.max(0.05, power * (6 + 6 * (i % 3))), a);
        c.globalAlpha = 1;
      }
    }
    if (scene) {
      if (flash) {
        c.fillStyle = "rgba(255,249,211," + flash + ")";
        c.fillRect(-300, -300, 1200, 900);
      }
      c.fillStyle = "rgba(38,21,54,.76)";
      c.fillRect(0, 260, 600, 40);
      c.fillStyle = cream;
      c.font = "bold 22px sans-serif";
      c.textAlign = "center";
      c.fillText(age < 2 ? title : "进化成功 · " + formName, 300, 288);
    }
    c.restore();
  }
  function mount(canvas, env) {
    const ctx = canvas.getContext("2d");
    let stopped = false,
      last = -Infinity,
      start = 0,
      action = "",
      buddy,
      target,
      handle;
    function tick() {
      if (stopped || env.gone()) return;
      const now = Date.now() / 1000;
      if (buddy && now - last >= 1 / 32 && !env.hidden()) {
        last = now;
        const reduced = env.reduced();
        const age = reduced ? 9 : now - start;
        frame(
          ctx,
          canvas.width,
          canvas.height,
          buddy.id,
          buddy.form.stage,
          reduced ? 1 : now % 3600,
          action,
          age,
          target,
          buddy.forms[target - 1].name,
        );
        if (reduced) last = now + 0.5;
      }
      handle = env.request(tick);
    }
    tick();
    return {
      update(b, a = "", stage = b.form.stage) {
        buddy = b;
        action = a;
        target = stage;
        start = Date.now() / 1000;
        last = -Infinity;
      },
      stop() {
        stopped = true;
        env.cancel(handle);
      },
    };
  }
  return { frame, mount };
})();
if (typeof module !== "undefined") module.exports = Living;
