// A small local glyph classifier. No image pixels leave the device.
const PrintedMath = (() => {
  const weights =
    typeof module === "undefined" ? PrintWeights : require("./print-model");
  const [w, b, v, c] = weights.map((s) =>
    Array.from(s, (x) => (x.charCodeAt(0) - 130) / 48),
  );
  function layer(input, matrix, bias) {
    const out = bias.slice();
    for (let i = 0; i < input.length; i++)
      if (input[i])
        for (let j = 0; j < out.length; j++)
          out[j] += input[i] * matrix[i * out.length + j];
    return out;
  }
  function glyph(mask, stride, x, y, width, height) {
    if (width > height * 2.6) return "-";
    const sample = [];
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 10; i++) {
        let total = 0,
          n = 0;
        const left = Math.round((width * i) / 10),
          top = Math.round((height * j) / 12);
        for (
          let yy = top;
          yy < Math.max(top + 1, Math.round((height * (j + 1)) / 12));
          yy++
        )
          for (
            let xx = left;
            xx < Math.max(left + 1, Math.round((width * (i + 1)) / 10));
            xx++
          ) {
            total +=
              mask[
                (y + Math.min(yy, height - 1)) * stride +
                  x +
                  Math.min(xx, width - 1)
              ];
            n++;
          }
        sample.push(total / n);
      }
    sample.push(Math.min(2, width / height));
    const scores = layer(
      layer(sample, w, b).map((x) => Math.max(0, x)),
      v,
      c,
    );
    const best = Math.max(...scores);
    if (scores.reduce((sum, x) => sum + Math.exp(x - best), 0) > 1.5)
      return "?";
    return "0123456789+-×÷="[scores.indexOf(best)];
  }
  function runs(counts) {
    const spans = [];
    let start = -1;
    for (let i = 0; i <= counts.length; i++) {
      if (counts[i] && start < 0) start = i;
      if (!counts[i] && start >= 0) {
        spans.push([start, i]);
        start = -1;
      }
    }
    return spans;
  }
  function read({ data, width: w, height: h }) {
    const mask = new Uint8Array(w * h),
      sum = new Float64Array((w + 1) * (h + 1)),
      stride = w + 1;
    for (let y = 0; y < h; y++) {
      let line = 0;
      for (let x = 0; x < w; x++) {
        const i = y * w + x;
        mask[i] =
          data[4 * i + 3] < 128
            ? 255
            : (data[4 * i] * 3 + data[4 * i + 1] * 6 + data[4 * i + 2]) / 10;
        line += mask[i];
        sum[(y + 1) * stride + x + 1] = line + sum[y * stride + x + 1];
      }
    }
    const ys = new Uint32Array(h),
      radius = Math.max(12, Math.round(w / 35));
    for (let y = 0; y < h; y++) {
      const a = Math.max(0, y - radius),
        b = Math.min(h, y + radius);
      for (let x = 0; x < w; x++) {
        const l = Math.max(0, x - radius),
          r = Math.min(w, x + radius);
        const avg =
          (sum[b * stride + r] -
            sum[a * stride + r] -
            sum[b * stride + l] +
            sum[a * stride + l]) /
          ((b - a) * (r - l));
        const i = y * w + x;
        mask[i] = mask[i] < avg - 38 ? 1 : 0;
        ys[y] += mask[i];
      }
      if (ys[y] < 2 || ys[y] > w * 0.8) ys[y] = 0;
    }
    const lines = [];
    for (const [top, end] of runs(ys)) {
      const height = end - top;
      if (height < 9 || height > 300) continue;
      const xs = new Uint32Array(w);
      for (let y = top; y < end; y++)
        for (let x = 0; x < w; x++) xs[x] += mask[y * w + x];
      let text = "",
        last = 0;
      for (const [x, right] of runs(xs)) {
        let y0 = end,
          y1 = top;
        for (let y = top; y < end; y++)
          for (let i = x; i < right; i++)
            if (mask[y * w + i]) {
              y0 = Math.min(y0, y);
              y1 = Math.max(y1, y + 1);
            }
        if (x - last > height * 1.3) text += " ";
        last = right;
        text +=
          right - x > height * 1.7 ||
          (y1 - y0 < height * 0.23 && right - x < height * 0.2)
            ? "?"
            : glyph(mask, w, x, y0, right - x, y1 - y0);
      }
      for (const part of text.trim().split(/ +/))
        if (parse(part)) lines.push(part);
    }
    return lines;
  }
  function parse(value) {
    const match = /^(\d{1,6})([+×÷-])(\d{1,6})=(-?\d{1,12})$/.exec(
      value
        .replace(/\s/g, "")
        .replace(/[xX*]/g, "×")
        .replace(/−/g, "-")
        .replace(/\//g, "÷"),
    );
    if (!match) return null;
    const [, left, op, right, given] = match,
      a = Number(left),
      b = Number(right);
    const result = { "+": a + b, "-": a - b, "×": a * b, "÷": a / b }[op];
    if (!Number.isSafeInteger(result)) return null;
    const expr = left + " " + op + " " + right;
    return { expr, result, given, correct: result === Number(given) };
  }
  function check(text) {
    const lines = text.split(/\n/).filter((l) => l.trim());
    const rows = lines.map(parse);
    if (!rows.length || rows.some((x) => !x))
      throw Error("请每行填写一道整数算式，如 12+8=20。除法须整除。");
    return rows;
  }
  function collect(C, child, date, text) {
    const rows = check(text);
    const errors = rows.filter((x) => !x.correct);
    for (const r of errors) {
      const stem = r.expr + " = ?";
      if (
        C.entries(child).some(
          (q) =>
            q.stem === stem &&
            q.subject === "数学" &&
            q.day === date &&
            q.choice === r.given,
        )
      )
        continue;
      const options = [
        ...new Set([
          String(r.result),
          r.given,
          String(r.result + 1),
          String(r.result - 1),
        ]),
      ].slice(0, 3);
      const answer = Math.floor(Math.random() * options.length);
      [options[0], options[answer]] = [options[answer], options[0]];
      if (
        C.miss(
          child,
          {
            stem,
            options,
            answer,
            subject: "数学",
            topic: "学校作业",
            why: r.expr + " = " + r.result + "，请对照原题再算一遍。",
          },
          r.given,
          date,
        ) === false
      )
        throw Error("错题本保存失败，请检查空间");
    }
    return (
      "共 " +
      rows.length +
      " 题，" +
      (errors.length
        ? errors.length +
          " 道错题已收进错题本。" +
          errors.map((r) => r.expr + " = " + r.result).join("；")
        : "核对的算式全部正确。")
    );
  }
  return { read, parse, check, collect };
})();
if (typeof module !== "undefined") module.exports = PrintedMath;
