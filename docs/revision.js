const Revision = (() => {
  const native = typeof module !== "undefined";
  const plan = (native ? require("../../utils/fortnight") : Fortnight).plan;
  const H = native ? require("./han") : Han,
    W = native ? require("./workshop") : Workshop,
    G = native ? require("./guides") : Guides,
    E = native ? require("../../utils/english") : English;
  function mix(a) {
    const b = a.slice();
    for (let i = b.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [b[i], b[j]] = [b[j], b[i]];
    }
    return b;
  }
  function calculation(level, n) {
    const a = 12 + ((n * 17) % 81),
      b = 2 + (n % 8),
      five = level === "grade5";
    const [stem, value, why, topic] = (
      five
        ? [
            [
              a / 10 + " × " + b,
              (a * b) / 10,
              "先算 " + a + " × " + b + "，积再缩小到十分之一。",
              "小数乘法",
            ],
            [
              (a * b) / 10 + " ÷ " + b,
              a / 10,
              "用商乘除数，检查是否等于被除数。",
              "小数除法",
            ],
            [
              "每本 " + a / 10 + " 元，" + b + " 本共多少元？",
              (a * b) / 10,
              "单价 × 数量 = 总价。",
              "小数乘法",
            ],
            [
              "三角形底 " +
                a +
                " 厘米，高 " +
                b +
                " 厘米，面积是多少平方厘米？",
              (a * b) / 2,
              "底乘高再除以 2，别忘了最后一步。",
              "多边形的面积",
            ],
          ]
        : [
            [
              a + " × " + b,
              a * b,
              "先用个位乘，再用十位乘，把两部分相加。",
              "多位数乘一位数",
            ],
            [
              a + " 厘米等于多少毫米？",
              a * 10,
              "1 厘米是 10 毫米。",
              "长度换算",
            ],
            [
              "每盒 " + a + " 支笔，" + b + " 盒一共多少支？",
              a * b,
              "每盒支数 × 盒数 = 总支数。",
              "乘法应用",
            ],
            [
              a + " + " + b + " × 6",
              a + b * 6,
              "先乘后加，先算 " + b + " × 6。",
              "运算顺序",
            ],
          ]
    )[n % 4];
    return {
      stem,
      topic,
      options: [String(value)],
      numeric: true,
      answer: 0,
      why: why + " 答案是 " + value + "。",
    };
  }
  function variant(q, seed) {
    const a = (seed % 7) + 3,
      b = (seed % 4) + 2,
      t = q.topic;
    let data;
    if (/观察/.test(t))
      data = [
        "用小正方体搭成长方体，底层每排 " +
          a +
          " 个，共 " +
          b +
          " 排，搭 2 层。从上面能看到几个小正方形？",
        a * b,
        "从上面看只能看见顶层，每排个数乘排数。",
      ];
    else if (/混合/.test(t))
      data = [
        a + " × (" + b + " + 6) ÷ 2",
        (a * (b + 6)) / 2,
        "先算括号，再从左往右乘除。",
      ];
    else if (/毫米|测量/.test(t))
      data = [
        a + " 分米 " + b + " 厘米合多少毫米？",
        100 * a + b * 10,
        "先把分米和厘米分别换成毫米再相加。",
      ];
    else if (/称象/.test(t))
      data = [
        "船上有 " +
          a +
          " 块各重 100 千克的石头，又搬上 " +
          b +
          " 块各重 50 千克的石头，一共多少千克？",
        a * 100 + b * 50,
        "分别求两批石头的质量，再相加。",
      ];
    else if (/编码/.test(t))
      data = [
        "按年级 1 位、班级 2 位、学号 2 位编码。三年级 " +
          b +
          " 班 " +
          a +
          " 号的编码是什么？",
        30000 + b * 100 + a,
        "班级和学号都要写满两位，不足时在前面补 0。",
      ];
    else if (/线和角/.test(t))
      data = [
        "画 " + a + " 个互不相交的长方形，一共能找到多少个直角？",
        a * 4,
        "一个长方形有四个直角。",
      ];
    else if (/分数/.test(t))
      data = [
        "把一条彩带平均分成 " +
          (a + b) +
          " 段，用掉 " +
          b +
          " 段，剩下占原来的几分之几？分母写 " +
          (a + b) +
          "，填分子。",
        a,
        "总份数作分母，剩下的份数作分子。",
      ];
    else if (/运动|位置/.test(t))
      data = [
        "方格纸上的点在第 " +
          a +
          " 列、第 2 行，向右平移 " +
          b +
          " 格后在第几列？",
        a + b,
        "向右平移列数增加，行数不变。",
      ];
    else if (/字母|方程/.test(t))
      data = [
        b + "x + " + a + " = " + (a + b * a) + "，x 是多少？",
        a,
        "等式两边同时减去 " + a + "，再同时除以 " + b + "。",
      ];
    else if (/密铺/.test(t))
      data = [
        "用长方形砖密铺地面，每行 " +
          a +
          " 块，共 " +
          b +
          " 行，每块面积 2 平方分米。共铺多少平方分米？",
        a * b * 2,
        "密铺没有空隙或重叠，用块数乘每块的面积。",
      ];
    else if (/可能性/.test(t))
      data = [
        "袋中只有 " +
          a +
          " 颗红球和 " +
          (a + b) +
          " 颗白球，大小材质相同。至少再放几颗红球，两种球摸到的可能性才相同？",
        b,
        "数量相等时机会相等，求两种球的数量差。",
      ];
    else if (/倍的认识/.test(t))
      data = [
        "有 " + a * b + " 朵黄花和 " + a + " 朵红花，黄花数是红花的几倍？",
        b,
        "求一个数是另一个数的几倍，用除法。",
      ];
    else if (/集合/.test(t))
      data = [
        "绘画组 " +
          a +
          " 人，足球组 " +
          (a + b) +
          " 人，两个组都参加的有 2 人。共多少人？",
        2 * a + b - 2,
        "把两组人数相加，再减去重复计算的人数。",
      ];
    else if (/周长|长方形/.test(t))
      data = [
        "长方形长 " + a + " 厘米，宽 " + b + " 厘米。周长多少厘米？",
        2 * (a + b),
        "两条长与两条宽相加。",
      ];
    else if (/植树/.test(t))
      data = [
        "一条长 " +
          a * b +
          " 米的小路一侧每隔 " +
          b +
          " 米种一棵树，两端都种，共几棵？",
        a + 1,
        "先用总长除以间距，再给间隔数加一。",
      ];
    else if (/时、分/.test(t))
      data = [
        a + " 分 " + b + " 秒合多少秒？",
        a * 60 + b,
        "每分钟 60 秒，先换算再相加。",
      ];
    else if (/万以内/.test(t))
      data = [
        a * 100 + " − " + (b * 10 + 7) + " = ?",
        a * 100 - b * 10 - 7,
        "从个位减起，不够减时向高一位借一。",
      ];
    else if (/乘一位数|小数乘法|小数除法|面积/.test(t))
      return {
        ...calculation(
          q.profile,
          seed * 4 + (/除法/.test(t) ? 1 : /面积/.test(t) ? 3 : (seed % 2) * 2),
        ),
        clip: q.clip,
        topic: t,
      };
    else return calculation(q.profile, seed);
    return {
      clip: q.clip,
      topic: t,
      stem: data[0],
      options: [String(data[1])],
      answer: 0,
      numeric: true,
      why: data[2] + " 答案是 " + data[1] + "。",
    };
  }
  function units(C, p, s, level) {
    const rows = C.list(p, "books", "上册", s, false).filter(
      (q) =>
        !q.extra &&
        !q.clip.startsWith("extra") &&
        (s !== "英语" || E.related(q)),
    );
    if (s !== "语文") return rows.map((q) => [q]);
    const groups = Array.from({ length: 8 }, () => []);
    const starts =
      level === "grade3"
        ? [1, 4, 8, 12, 15, 17, 21, 24]
        : [1, 4, 9, 12, 16, 18, 21, 25];
    for (const q of rows) {
      const i = q.revised
        ? "一二三四五六七八".indexOf(q.section[1])
        : starts.filter((n) => n <= +q.clip.slice(3)).length - 1;
      if (i >= 0) groups[i].push(q);
    }
    return groups.filter((a) => a.length);
  }
  function bank(q) {
    const { subject, topic, clip } = q;
    const items = [];
    const add = (stem, options, answer, why, sound) =>
      items.push({
        subject,
        topic,
        clip,
        stem,
        options,
        answer,
        why,
        sound: sound || "",
      });
    for (const t of q.reading ? G.get(q) : W.exercises(q))
      if (t.options?.length) add(t.stem, t.options, t.answer, t.why, t.sound);
    if (subject === "语文") {
      const lesson = H.lesson(q);
      for (const w of lesson?.words || []) {
        const other = mix(lesson.words.filter((x) => x.py !== w.py)).slice(
          0,
          2,
        );
        add(
          topic + " · " + w.py + " 对应哪个词？",
          [w, ...other].map((x) => x.w),
          0,
          w.w +
            " · " +
            w.letters
              .map((x) => x.ch + "是" + x.radical + "部，" + x.count + "画")
              .join("，"),
          w.sound,
        );
      }
      if (topic.startsWith("古诗") && lesson) {
        const lines = lesson.tabs[0].blocks;
        for (const x of lines) {
          const [verse, meaning] = x.body.split("\n");
          const [first, last] = verse.split("，");
          if (last && lines.every((t) => t.body.includes("，")))
            add(
              first + "，____",
              [x, ...lines.filter((t) => t !== x)].map(
                (t) => t.body.split("\n")[0].split("，")[1],
              ),
              0,
              x.label + "。" + meaning,
            );
        }
      }
    }
    if (subject === "英语") {
      const u = (q.revised ? E.revised : E.library)[q.profile][
        E.related(q).index
      ];
      for (const x of u.words) {
        const choices = [
          x,
          ...mix(
            u.words.filter((y) => y.zh !== x.zh && y.word !== x.word),
          ).slice(0, 2),
        ];
        add(
          topic + " · " + x.word + " 的意思是？",
          choices.map((y) => y.zh),
          0,
          x.word + " 表示“" + x.zh + "”。",
          x.sound,
        );
        add(
          topic + " · “" + x.zh + "”怎么说？",
          choices.map((y) => y.word),
          0,
          x.zh + " 对应 " + x.word + "。",
        );
      }
      for (const x of u.lines)
        add(
          topic + " · 听句子选意思（" + (u.lines.indexOf(x) + 1) + "）",
          [x, ...u.lines.filter((y) => y !== x)].map((y) => y.zh),
          0,
          x.en + "　" + x.zh,
          x.sound,
        );
    }
    return items;
  }
  function build(C, D, p, v, n, s) {
    const groups = units(C, p, s, v.level);
    const segment = n >= 2 && n <= 9;
    const focus = segment
      ? groups.filter((_, i) => Math.floor((i * 8) / groups.length) === n - 2)
      : groups;
    const picked = focus.length
      ? focus
      : [groups[Math.min(n - 2, groups.length - 1)]];
    const title = segment
      ? s === "语文"
        ? "第 " + (n - 1) + " 单元"
        : picked
            .flat()
            .map((q) => q.topic)
            .join("、")
      : v.days[n - 1].phase;
    const rows = groups.flat();
    const ids = new Set(rows.map((q) => q.clip));
    const history = C.entries(p).filter(
      (q) =>
        q.subject === s &&
        !q.mastered &&
        q.options?.length &&
        ((q.clip && ids.has(q.clip)) ||
          (!q.clip && q.term === "上册" && q.profile === v.level)),
    );
    const due = history
      .filter((q) => (q.next || q.day) <= v.today)
      .sort((a, b) => (a.next || a.day).localeCompare(b.next || b.day));
    const weak = new Set(history.map((q) => q.topic));
    for (const t of v.stats) if (t.subject === s && t.focus) weak.add(t.focus);
    const len =
      n === 15
        ? 5
        : n === 13
          ? 12
          : n === 1
            ? 6
            : v.level === "grade3"
              ? 8
              : 10;
    const count = v.settings.light ? Math.ceil(len / 2) : len;
    const questions = [];
    function append(list, max = count) {
      for (const item of list) {
        if (questions.length >= max) break;
        if (questions.some((t) => t.stem === item.stem)) continue;
        const options = [...new Set(item.options.map(String))];
        // Workshop maps an incorrect typed answer to a non-answer index on review.
        if (item.numeric && options.length === 1)
          options.push(String(Number(options[0]) + 1));
        if (options.length < 2) continue;
        const shuffled = mix(options);
        questions.push({
          ...item,
          options: shuffled,
          answer: shuffled.indexOf(String(item.options[item.answer])),
          subject: s,
          term: "上册",
          profile: v.level,
          sprint: true,
        });
      }
    }
    if (n !== 13) append(due, Math.ceil(count / 3));
    const pool = picked.flat().map((q) => bank(q));
    let hint = "";
    if (segment) {
      const first = picked[0][0];
      if (s === "英语") {
        const u = (first.revised ? E.revised : E.library)[v.level][
          E.related(first).index
        ];
        hint = u.lines[0].en + "　" + u.lines[0].zh;
      } else if (s === "数学")
        hint = first.reading ? G.get(first)[0].guide : first.guide;
      else hint = H.lesson(first)?.tabs[0].blocks[0].body || first.guide;
    }
    const broad = groups.map((a) => a.flatMap(bank));
    if (n >= 10 && n !== 13)
      append(
        mix(broad.flat().filter((q) => weak.has(q.topic))),
        Math.ceil(count / 2),
      );
    if (s === "数学") {
      append(
        mix(pool.flat()),
        Math.min(
          count - 2,
          questions.length + (segment ? 2 : Math.floor(count / 2)),
        ),
      );
      const targets = segment
        ? picked.flat()
        : rows.filter((q) => weak.has(q.topic));
      const seed = Math.floor(Math.random() * 500);
      if (targets.length && n !== 13)
        append(
          Array.from({ length: count }, (_, i) =>
            variant(targets[i % targets.length], seed + i),
          ),
          count - 1,
        );
      append(
        Array.from({ length: count }, (_, i) => calculation(v.level, seed + i)),
      );
    } else {
      for (const a of mix(segment ? pool : broad)) append(mix(a).slice(0, 1));
      append(mix(pool.flat()));
    }
    append(mix(broad.flat()));
    return {
      title,
      hint,
      questions,
      pos: 0,
      pick: null,
      ok: 0,
      errors: [],
      answers: [],
    };
  }
  function session(C, D, p) {
    let v = plan(C, D, p),
      n = v.day || 1,
      s = "",
      round = null,
      key = "";
    if (v.level === "preschool") throw Error("请切换至小学档案");
    function check() {
      const current = plan(C, D, p);
      if (
        v.today !== current.today ||
        v.start !== current.start ||
        v.id !== current.id
      )
        throw Error("日期或教材已变化，请重新进入");
    }
    function save(k, x) {
      if (!C.save(k, x)) throw Error("保存失败，请检查本机空间");
    }
    function refresh() {
      v = plan(C, D, p);
    }
    function state() {
      const done = v.history[n] || {};
      const tasks = C.subjects.map((subject) => ({
        subject,
        score: done[subject],
        saved: !!C.read(v.id + "-" + n + "-" + subject, null),
      }));
      const q = round?.questions[round.pos];
      return {
        childName: D.label(p),
        selectedDate: v.days[n - 1].date,
        ...v,
        n,
        phase: v.days[n - 1].phase,
        tasks,
        s,
        round,
        q: q || null,
        answered: round?.pick != null,
        done: !!round && !q,
      };
    }
    function choose(i) {
      check();
      n = +i;
      round = null;
      s = "";
      refresh();
    }
    function start(subject) {
      check();
      if (!v.start) throw Error(v.preview);
      if (v.upcoming) throw Error("复习将于 " + v.start + " 开始");
      s = subject;
      key = v.id + "-" + n + "-" + s;
      round = C.read(key, null) || build(C, D, p, v, n, s);
      save(key, round);
    }
    function answer(value) {
      check();
      if (round.pick != null) return;
      const q = round.questions[round.pos];
      if (q.numeric && !/^\d+(\.\d+)?$/.test(String(value).trim()))
        throw Error("先填一个数字吧");
      const ok = q.numeric
        ? Number(value) === Number(q.options[q.answer])
        : value === q.answer;
      const pick = q.numeric ? String(value) : q.options[value];
      if (pick == null) return;
      if (!ok && !C.miss(p, q, pick, v.today)) throw Error("错题保存失败");
      if (ok) C.retry(p, q, q.answer, v.today);
      C.trace(p, v.today, q, ok, "上册复习");
      round.pick = pick;
      round.correct = ok;
      round.answers.push({
        stem: q.stem,
        ok,
        pick,
        right: q.options[q.answer],
        why: q.why,
      });
      if (ok) round.ok++;
      else round.errors.push(q.topic);
      save(key, round);
    }
    function next() {
      check();
      if (round.pick == null) return;
      round.pos++;
      round.pick = null;
      save(key, round);
    }
    function result() {
      check();
      if (!state().done) throw Error("请先完成练习");
      const r = {
        ok: round.ok,
        total: round.questions.length,
        errors: round.errors,
      };
      return {
        score: r,
        record: D.courseRecord(
          p,
          v.today,
          "upper-" + n + "-" + s,
          s + " · 上册第 " + n + " 天 · " + r.ok + "/" + r.total,
        ),
      };
    }
    function finish() {
      const { score } = result();
      refresh();
      const d = v.history[n] || (v.history[n] = {});
      if (!d[s] || score.ok / score.total >= d[s].ok / d[s].total) d[s] = score;
      save(v.id, v.history);
      save(key, null);
      choose(n);
    }
    return { state, choose, start, answer, next, result, finish };
  }
  return { session, build };
})();
if (typeof module !== "undefined") module.exports = Revision;
