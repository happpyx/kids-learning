// Both clients use local calendar dates, including across daylight saving changes.
const Daily = (() => {
  const F = typeof module === "undefined" ? Family : require("./family");
  const profiles = {
    preschool: "幼儿园",
    grade3: "三年级",
    grade5: "五年级",
  };
  const tasks = [
    { id: "system", name: "系统任务", options: [] },
    {
      id: "study",
      name: "每日学习",
      hint: "分龄练习",
      options: ["自主阅读", "课外学习"],
    },
    {
      id: "homework",
      name: "学校作业",
      hint: "拍照留存",
      options: ["语文", "数学", "英语", "其他作业"],
    },
    {
      id: "house",
      name: "家务劳动",
      hint: "记录小帮忙",
      options: ["整理房间", "洗碗", "扫地", "收玩具"],
    },
    {
      id: "sport",
      name: "运动锻炼",
      hint: "记录运动时长",
      options: ["跳绳", "跑步", "骑车", "球类", "摸高"],
    },
    {
      id: "dictation",
      name: "英语带读与听写",
      hint: "先跟读，再听写",
      options: [],
    },
    {
      id: "hanzi",
      name: "生字词听写",
      hint: "随课听写 · 错词订正",
      options: [],
    },
    {
      id: "diary",
      name: "每日一记",
      hint: "写下今天最难忘的一件事",
      options: [],
      writing: true,
    },
    {
      id: "quote",
      name: "好句摘抄",
      hint: "记下喜欢的句子和出处",
      options: [],
      writing: true,
    },
  ];
  const pad = (n) => String(n).padStart(2, "0");
  function date(d = new Date()) {
    return [d.getFullYear(), pad(d.getMonth() + 1), pad(d.getDate())].join("-");
  }
  function shift(day, n) {
    const d = new Date(day + "T12:00:00");
    d.setDate(d.getDate() + n);
    return date(d);
  }
  function week(anchor, offset = 0) {
    const start = shift(
      anchor,
      offset * 7 - ((new Date(anchor + "T12:00:00").getDay() + 6) % 7),
    );
    const end = shift(start, 6);
    return {
      start,
      end,
      caption: start + " 至 " + end.slice(5),
      last: end >= date(),
    };
  }
  function weekRows(rows, child, type, range) {
    return rows
      .filter(
        (r) =>
          r.profile === child &&
          (r.type === type || (type === "study" && (r.english || r.eba))) &&
          r.day >= range.start &&
          r.day <= range.end,
      )
      .sort((a, b) => (b.day + b.time).localeCompare(a.day + a.time))
      .map((r) => ({
        ...r,
        label: F.label(r),
        writing: ["diary", "quote"].includes(r.type),
        math: r.type === "homework" && r.title.startsWith("数学"),
      }));
  }
  function draftKey(child, day, previous) {
    return "school-v1:" + child + ":" + day + ":" + (previous?.id || "new");
  }
  function restoreWork(work, draft) {
    if (!draft) return work.subject;
    for (const s of work.subjects) {
      const stored = draft.groups[s.name];
      if (stored) {
        s.photos = stored.photos.slice();
        s.suffix = stored.suffix;
      }
    }
    return draft.selected || work.subject;
  }
  function draftData(work, selected) {
    return {
      selected,
      groups: Object.fromEntries(
        work.subjects.map((s) => [
          s.name,
          { photos: s.photos.slice(), suffix: s.suffix },
        ]),
      ),
    };
  }
  const menus = [
    { id: "daily", name: "每日打卡" },
    { id: "study", name: "每日学习" },
    { id: "pet", name: "灵宠与积分" },
  ];
  const courses = {
    preschool: [
      ["pinyin", "拼音拼一拼", "声母和韵母配对"],
      ["literacy", "识字翻翻卡", "看图跟读 10 个字"],
      ["count", "数苹果", "看图数一数"],
      ["english", "英语看图选词", "水果与动物 · 6 个词"],
    ],
    grade3: [
      ["math", "数学", "5 题 · 计算与应用"],
      ["chinese", "语文", "5 题 · 字词与理解"],
      ["english", "英语", "5 题 · 词汇与语法"],
    ],
    grade5: [
      ["math5", "数学", "小数、方程与分数"],
      ["chinese5", "语文", "阅读与表达"],
      ["english5", "英语", "作息、方位与时态"],
      ["formula", "公式速选", "4 道几何题"],
      ["read", "审题拆题", "3 步读懂应用题"],
      ["rotate", "今日轮换", "查看本周学习安排"],
    ],
  };
  const missions = [
    "自己穿好鞋子",
    "饭前认真洗手",
    "和家人说声谢谢",
    "自己收好小书包",
    "观察一片树叶",
    "起床后叠好睡衣",
    "给家人讲一件开心事",
  ];
  const care = [
    {
      id: "feed",
      name: "喂灵果",
      cost: 10,
      xp: 10,
      message: "好甜的果子！小九蹭了蹭你的手。",
    },
    {
      id: "play",
      name: "陪玩",
      cost: 5,
      xp: 5,
      message: "小九追着云朵跑了一圈，开心地摇起尾巴！",
    },
  ];
  function mission(day) {
    return missions[new Date(day + "T12:00:00").getDay()];
  }
  function level(p, day = date()) {
    return F.level(p, day);
  }
  function label(p, day = date()) {
    return F.plan(p, day).name || F.grades[F.grade(p, day)];
  }
  function choices(profile, day, all = false) {
    const stage = level(profile, day);
    const plan = F.plan(profile, day);
    const since = F.read().hanziSince || "";
    return tasks
      .concat(all ? [] : F.active(plan, day))
      .filter((t) => all || !plan.hidden.includes(t.id))
      .filter(
        (t) =>
          t.id !== "study" &&
          (stage !== "preschool" || !["homework", "hanzi"].includes(t.id)) &&
          (t.id !== "hanzi" || day >= since),
      )
      .map((t) =>
        t.id === "system"
          ? { ...t, hint: mission(day) }
          : t.id === "dictation"
            ? {
                ...t,
                name:
                  stage === "preschool" ? "英语跟读与选图" : "英语跟读与听写",
                hint:
                  stage === "preschool"
                    ? "3 词 · 跟读和听音选图"
                    : "每次一课 · 跟读和听写",
              }
            : t,
      );
  }

  function homework(profile, day, items) {
    const required = F.plan(profile, day).homework || [];
    const missing = required.filter(
      (name) => !items.some((r) => F.valid(r) && r.title.startsWith(name)),
    );
    const pending = items.filter((r) => !F.valid(r));
    const todo = pending.find((r) => r.status === "returned") || pending[0];
    const parts = [
      missing.length ? "待完成 " + missing.join("、") : "",
      pending.length ? pending.length + " 页待处理" : "",
      todo?.note || "",
    ].filter(Boolean);
    return {
      done: items.length > 0 && !missing.length && !todo,
      status: todo ? F.label(todo) : missing.length ? "待提交" : "",
      detail: parts.join(" · "),
    };
  }
  function schoolwork(profile, day, records, previous) {
    const required = F.plan(profile, day).homework || [];
    const pages = records.filter(
      (r) => r.profile === profile && r.day === day && r.type === "homework",
    );
    const subjects = tasks
      .find((t) => t.id === "homework")
      .options.map((name) => {
        const matching = pages.filter((r) => r.title.startsWith(name));
        const needed = required.includes(name);
        const status = matching.some((r) => r.status === "returned")
          ? "待修改"
          : matching.some((r) => r.status === "pending")
            ? "待审核"
            : matching.length
              ? matching.length + " 页"
              : needed
                ? "待提交"
                : "选填";
        return { name, status, needed, suffix: "", photos: [] };
      });
    const first =
      subjects.find((s) => s.status === "待提交") ||
      subjects.find((s) => !pages.some((r) => r.title.startsWith(s.name))) ||
      subjects[0];
    const subject =
      subjects.find((s) => previous?.title.startsWith(s.name))?.name ||
      (previous ? "其他作业" : first.name);
    const suffix = previous?.title?.startsWith(subject)
      ? previous.title.slice(subject.length).trim()
      : previous?.title || "";
    const current = subjects.find((s) => s.name === subject);
    current.suffix = suffix;
    if (previous?.photo) current.photos.push(previous.photo);
    return {
      subjects,
      subject,
      suffix,
      count: pages.length,
      required: required.join("、"),
    };
  }
  // Keep the existing per-page format for parent review, rewards and backups.
  function schoolBatch(profile, day, work, previous = null) {
    const entries = [];
    for (const group of work.subjects) {
      const { name, photos, suffix } = group;
      for (const [i, photo] of photos.entries()) {
        const correction =
          previous && name === work.subject && i === 0 ? previous : null;
        const label = [
          name,
          suffix.trim().slice(0, 40),
          photos.length > 1 ? "第" + (i + 1) + "页" : "",
        ]
          .filter(Boolean)
          .join(" ");
        entries.push(
          record(profile, day, "homework", label, 0, photo, "", "", correction),
        );
      }
    }
    if (previous && !entries.some((r) => r.id === previous.id))
      throw Error("请为退回的" + work.subject + "作业补上照片");
    if (!entries.length) throw Error("请先拍照或从相册添加作业");
    return entries;
  }
  function studyCount(rows) {
    return new Set(
      rows
        .filter((r) => F.valid(r) && (r.type === "study" || r.english || r.eba))
        .map((r) => r.day + "|" + (r.activity || r.english || r.eba || r.id)),
    ).size;
  }
  function studySubject(r) {
    if (r.english || r.eba) return "英语";
    const id = r.courseId || "";
    if (
      id.startsWith("upper-") ||
      id.startsWith("clip-") ||
      id.startsWith("buds-") ||
      id.startsWith("lab-")
    )
      return r.title.split(" · ")[0];
    if (["math", "math5", "count", "read", "formula"].includes(id))
      return "数学";
    if (["english", "english5"].includes(id)) return "英语";
    if (["chinese", "chinese5", "pinyin", "literacy"].includes(id))
      return "语文";
    return "";
  }
  function courseRecord(profile, day, id, title, score) {
    return {
      ...record(profile, day, "study", title, 0, ""),
      activity: "course:" + id,
      courseId: id,
      ...(score ? { score } : {}),
    };
  }
  function manual(entry) {
    if (entry.type !== "study") return entry;
    if (!F.read().pin) throw Error("请家长先设置家长码，再提交自主学习");
    return { ...entry, status: "pending", activity: "manual" };
  }
  function wallet(all, profile) {
    const pages = new Map();
    for (const r of all)
      if (r.profile === profile && r.type === "homework") {
        if (!pages.has(r.day)) pages.set(r.day, []);
        pages.get(r.day).push(r);
      }
    const incomplete = new Set(
      [...pages]
        .filter(([day, rows]) => !homework(profile, day, rows).done)
        .map(([day]) => day),
    );
    const seen = new Set(),
      ledger = [];
    let earned = 0,
      spent = 0,
      feeds = 0,
      plays = 0;
    for (const r of all) {
      if (!F.valid(r) || r.profile !== profile) continue;
      const action = care.find((a) => a.id === r.type);
      if (action) {
        spent += action.cost;
        if (r.type === "feed") feeds++;
        else plays++;
        ledger.push({
          name: action.name,
          day: r.day,
          delta: "−" + action.cost,
        });
        continue;
      }
      const key = r.day + r.type;
      if (/^chest-[012]$/.test(r.type)) {
        if (!seen.has(key)) {
          seen.add(key);
          const value = loot[Number(r.type.slice(-1))];
          earned += value;
          ledger.push({ name: "每日宝箱", day: r.day, delta: "+" + value });
        }
        continue;
      }
      const t =
        tasks.find((t) => t.id === r.type) ||
        (F.kind(r.type) === "extra" && { name: r.taskName || "家长任务" });
      if (
        !t ||
        seen.has(key) ||
        (r.type === "homework" &&
          (level(profile, r.day) === "preschool" || incomplete.has(r.day)))
      )
        continue;
      seen.add(key);
      earned += 10;
      ledger.push({ name: t.name, day: r.day, delta: "+10" });
    }
    const balance = earned - spent;
    return {
      earned,
      spent,
      balance,
      feeds,
      plays,
      fed: all.some(
        (r) => r.profile === profile && r.day === date() && r.type === "feed",
      ),
      level: 1 + Math.floor(spent / 30),
      xp: spent % 30,
      mood: ["初遇", "相知", "相伴", "守护"][
        Math.min(3, Math.floor(spent / 30))
      ],
      ledger: ledger.sort((a, b) => b.day.localeCompare(a.day)),
      care,
    };
  }
  function spend(all, profile, type) {
    const action = care.find((a) => a.id === type);
    if (!action || wallet(all, profile).balance < action.cost)
      throw Error("积分不够，先去打卡或学习吧");
    return { ...record(profile, date(), "study", action.name, 0, ""), type };
  }
  function course(profile, id) {
    return courses[level(profile)].find((c) => c[0] === id);
  }
  function isSubject(profile, id) {
    return (
      level(profile) === "grade3" ||
      (level(profile) === "grade5" &&
        ["math5", "chinese5", "english5"].includes(id))
    );
  }
  function start(profile, id, S, handle) {
    if (S.owner !== profile) {
      if (S.owner) {
        handle("switch-sub", "math");
        S.formulaIndex = 0;
        S.formulaQuestion = S.formulaQuestions[0];
        S.formulaAnswered = false;
        S.formulaSelected = -1;
        S.formulaFeedback = "";
        S.readStep = 0;
        S.readFeedback = "";
        S.readOk = false;
        S.readStep2Picked = "";
        S.chips = S.chips.map((c) => ({ ...c, on: false }));
        S.stars = 0;
      }
      S.owner = profile;
    }
    if (level(profile) === "preschool") handle("open-game", id);
    else if (isSubject(profile, id)) {
      if (S.activeSubject !== id || S.taskFinished) handle("switch-sub", id);
    } else {
      if (id === "read" && S.readStep === 2 && S.readOk) {
        S.readStep = 0;
        S.chips = S.chips.map((c) => ({ ...c, on: false }));
        S.readOk = false;
        S.readFeedback = "";
        S.readStep2Picked = "";
      }
      handle("switch-mode", id);
    }
  }
  function completion(profile, S, act) {
    if (
      act === "next-q" &&
      S.taskFinished &&
      S.doneCount === S.questions.length &&
      isSubject(profile, S.activeSubject)
    )
      return S.activeSubject;
    if (level(profile) === "grade5") {
      if (act === "next-formula" && S.formulaIndex === 0 && S.formulaComplete)
        return "formula";
      if (act === "finish-read" && S.readStep === 2 && S.readOk) return "read";
    }
    return "";
  }

  // Share status, ordering and progress rules between the web and WeChat clients.
  const loot = [3, 5, 10];
  const routes = [
    [
      ["青丘山", "小狐狸在桃树下发现一幅卷轴，纸上印着你的第一个脚印。"],
      ["桃花林", "桃花落在水面，拼成了一条小船。快跟我去找泉眼！"],
      ["灵泉谷", "泉水里浮出一把玉钥匙，原来它能打开云端的门。"],
      ["昆仑宫", "推开玉门，白鹤衔来一片金羽，指向山顶。"],
      ["星藏宝阁", "金羽点亮了整片星空！我们一起找到了青丘的星图。"],
    ],
    [
      ["招摇山", "一只白耳小兽递来一颗种子，它说山的另一头有一座花园。"],
      ["扶桑林", "日光穿过树梢，种子伸出两片嫩叶。"],
      ["瑶池", "一滴池水落在叶尖，变成一颗会唱歌的珍珠。"],
      ["白玉楼", "楼里的风铃听见歌声，云雾散开了。"],
      ["云上花园", "嫩叶开出一朵金色小花。这座花园又多了一位守护者！"],
    ],
  ];
  function chest(m, rows) {
    const thresholds = [0.5, 0.75, 1].map((x) => Math.ceil(m.total * x));
    const tiers = thresholds.map((need, i) => ({
      need,
      value: loot[i],
      type: "chest-" + i,
      claimed: rows.some(
        (r) =>
          r.profile === m.profile && r.day === m.day && r.type === "chest-" + i,
      ),
      open: m.total > 0 && m.count >= need && m.day <= date(),
    }));
    const prize = tiers
      .filter((t) => t.open && !t.claimed)
      .reduce((n, t) => n + t.value, 0);
    const next = tiers.find((t) => !t.claimed);
    const hint = !m.total
      ? "当天没有任务"
      : prize
        ? "轻点领取 " + prize + " 积分"
        : next
          ? "再完成 " +
            (next.need - m.count) +
            " 项，解锁 " +
            next.value +
            " 积分"
          : "宝箱奖励已领完";
    return {
      tiers,
      prize,
      hint,
      state: prize ? "ready" : !next ? "taken" : "locked",
    };
  }
  function reward(prizes) {
    return prizes.reduce((sum, r) => sum + loot[Number(r.type.slice(-1))], 0);
  }
  function claim(rows, profile, day) {
    const m = summary(day, profile, rows);
    return chest(m, rows)
      .tiers.filter((t) => t.open && !t.claimed)
      .map((t) => ({
        id: "gift-" + profile + "-" + day + "-" + t.type,
        day,
        profile,
        type: t.type,
        title: "每日宝箱",
        time: "",
        minutes: 0,
      }));
  }
  function quest(m, all) {
    const { day, profile } = m,
      now = date(),
      start = week(day).start;
    const days = Array.from({ length: 7 }, (_, i) => {
      const d = shift(start, i),
        future = d > now;
      const rows = all.filter((r) => r.profile === profile && r.day === d);
      const stats = d === day ? m : summary(d, profile, rows);
      const { count, total } = stats;
      return {
        day: d,
        num: Number(d.slice(-2)),
        label: "一二三四五六日"[i],
        selected: d === day,
        today: d === now,
        future,
        count: future ? 0 : count,
        total,
        mark: future
          ? ""
          : count && count === total
            ? "flower"
            : count
              ? "bud"
              : "",
        gift: !!chest(stats, rows).prize,
      };
    });
    const box = chest(m, all);
    const steps = days.reduce((s, d) => s + d.count, 0);
    const goal = Math.max(
      1,
      Math.ceil(days.reduce((s, d) => s + d.total, 0) * 0.7),
    );
    const route =
      routes[
        Math.abs(Math.floor(Date.parse(start) / 604800000)) % routes.length
      ];
    const nodes = route.map(([name, story], i) => {
      const need = Math.ceil(goal * [0, 0.08, 0.33, 0.66, 1][i]);
      return {
        name,
        need,
        open: steps >= need,
        story:
          steps >= need
            ? story
            : "再完成 " + (need - steps) + " 项打卡，就能抵达" + name + "。",
      };
    });
    const index = nodes.filter((n) => n.open).length - 1;
    const next = nodes[index + 1];
    const tip = next
      ? "还差 " + (next.need - steps) + " 步到" + next.name
      : "全程点亮，点地标重温故事";
    const lines = [
      new Date().getHours() >= 18
        ? "晚上好，一起去找星星吧！"
        : "一起出发，去山里寻宝吧！",
      "又多一个脚印，真棒！",
      "听，山里的风在为你加油！",
      "跟紧我，往下一站出发！",
    ];
    const speech = !m.today
      ? ""
      : m.records.some((r) => r.status === "returned")
        ? "有任务要改一下，我陪你。"
        : box.prize
          ? "宝箱亮啦，快去打开！"
          : m.total && m.count === m.total
            ? "今天的历练全部完成啦！"
            : m.records.some((r) => r.comment)
              ? "家长留了点评，去看看吧！"
              : m.records.some((r) => r.status === "pending")
                ? "已经交好啦，等家长审核哦。"
                : m.count
                  ? lines[1 + ((m.count - 1) % 3)]
                  : lines[0];
    const progress = next
      ? 25 *
        (index + (steps - nodes[index].need) / (next.need - nodes[index].need))
      : 100;
    return {
      days,
      box,
      nodes,
      index,
      tip,
      steps,
      progress,
      speech,
      current: week(day).last,
    };
  }
  function taskBook(m, view = {}, slots = 8) {
    const scope = m.profile + "/" + m.day;
    const prev = view.scope === scope ? view : {};
    const order = [
      "homework",
      "dictation",
      "hanzi",
      "diary",
      "quote",
      "house",
      "sport",
      "system",
      "extra",
    ];
    const rows = m.rows.map((t) => {
      const kind = F.kind(t.id);
      const icon =
        { hanzi: "learn-writing", extra: "orb", diary: "leaf", quote: "books" }[
          kind
        ] || kind;
      const revise = m.records.findIndex(
        (r) => r.type === t.id && r.status === "returned",
      );
      const state = t.count
        ? "done"
        : t.status === "待审核" && revise < 0
          ? "pending"
          : "todo";
      const note = revise >= 0 ? "待修改" : t.status;
      return {
        ...t,
        kind,
        icon,
        state,
        revise,
        note,
        title:
          kind === "dictation"
            ? m.level === "preschool"
              ? "英语选图"
              : "英语听写"
            : kind === "system"
              ? "今日挑战"
              : t.name,
        mark: note || (state === "done" ? "已完成" : "未完成"),
      };
    });
    const entries = order.flatMap((kind) =>
      rows.filter((t) => t.kind === kind),
    );
    const pageCount = Math.max(1, Math.ceil(entries.length / slots));
    const page = Math.min(prev.page || 0, pageCount - 1);
    const earned = m.pet.ledger.reduce(
      (sum, r) =>
        r.day === m.day
          ? sum + (r.delta.startsWith("+") ? Number(r.delta) : 0)
          : sum,
      0,
    );
    const gain =
      m.today && prev.earned != null ? Math.max(0, earned - prev.earned) : 0;
    return {
      scope,
      page,
      pageCount,
      entries: entries.slice(page * slots, page * slots + slots),
      earned,
      gain,
      percent: m.total ? Math.round((m.count * 100) / m.total) : 0,
      finished: m.total > 0 && m.count === m.total,
      empty: "当天没有安排打卡",
    };
  }
  function summary(day, profile, all, tab = "daily") {
    const today = day === date(),
      d = new Date(day + "T12:00:00");
    const daily = all.filter(
      (r) =>
        r.profile === profile &&
        r.day === day &&
        !r.type.startsWith("chest-") &&
        !care.some((a) => a.id === r.type),
    );
    const records = daily.filter((r) =>
      tab === "study"
        ? r.type === "study" || !!r.eba || !!r.english
        : r.type !== "study",
    );
    const rows = choices(profile, day).map((t) => {
      const matches = daily.filter((r) => r.type === t.id);
      const hw = t.id === "homework" ? homework(profile, day, matches) : null;
      const entries = matches.filter(F.valid);
      const todo = matches.find((r) => !F.valid(r));
      const total = entries.reduce((n, r) => n + r.minutes, 0);
      return {
        ...t,
        count: hw && !hw.done ? 0 : entries.length,
        status: hw ? hw.status : todo ? F.label(todo) : "",
        detail: hw?.detail
          ? hw.detail
          : todo
            ? todo.note || todo.title
            : entries.length
              ? entries.length +
                " 条 · " +
                (total ? total + " 分钟" : entries[0].title)
              : t.hint,
      };
    });
    const lessons = courses[level(profile, day)].map(([id, name, hint]) => ({
      id,
      name,
      hint,
      done: daily.some(
        (r) =>
          F.valid(r) &&
          (r.courseId === id ||
            (!r.activity &&
              !r.english &&
              !r.eba &&
              r.type === "study" &&
              r.title === name)),
      ),
    }));
    const plan = F.plan(profile, day);
    const weekend = [0, 6].includes(d.getDay());
    const targets = (plan.syllabus || [])
      .filter((x) => x.pace === 1 || x.pace === (weekend ? 3 : 2))
      .map((x) => ({
        subject: x.subject,
        done: daily.some((r) => F.valid(r) && studySubject(r) === x.subject),
      }));
    const actual = studyCount(daily),
      goal = Math.max(plan.goal, targets.length);
    const left = targets.filter((x) => !x.done).length;
    const completed = targets.length ? Math.min(actual, goal - left) : actual;
    const listening = daily.some(
      (r) => F.valid(r) && (r.english === "study" || r.eba === "ear"),
    );
    const pet = wallet(all, profile);
    pet.todayEarned = pet.ledger.reduce(
      (n, x) =>
        x.day === date()
          ? n + (x.delta.startsWith("+") ? Number(x.delta) : 0)
          : n,
      0,
    );
    return {
      revisit:
        all.find(
          (x) =>
            x.profile === profile && x.status === "returned" && x.day < day,
        )?.day || "",
      goal,
      targets,
      actual,
      tab,
      menus,
      lessons,
      featured:
        lessons[
          Math.floor(
            Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000,
          ) % (level(profile, day) === "preschool" ? 4 : 3)
        ],
      level: level(profile, day),
      completed,
      listening,
      pet,
      total: rows.length,
      profiles: Object.keys(profiles).map((id) => ({
        id,
        name: label(id),
      })),
      profile,
      day,
      today,
      rows,
      records,
      count: rows.filter((t) => t.count).length,
      label:
        d.getMonth() +
        1 +
        "月" +
        d.getDate() +
        "日 · 周" +
        "日一二三四五六"[d.getDay()],
    };
  }
  function record(
    profile,
    day,
    type,
    title,
    minutes,
    photo,
    body = "",
    source = "",
    previous = null,
  ) {
    if (
      previous &&
      (previous.status !== "returned" ||
        previous.profile !== profile ||
        previous.type !== type ||
        previous.day !== day)
    )
      throw Error("请重新选择待修改记录");
    if (!previous && day !== date())
      throw Error("日期已变化，请回到今天重新打卡");
    const t = choices(profile, day).find((t) => t.id === type);
    if (!previous && type !== "study" && !t)
      throw Error("当前档案没有这项任务");
    const kind = F.kind(type),
      writing = ["diary", "quote"].includes(type);
    title = type === "system" ? mission(day) : title.trim();
    if (kind === "extra") title = previous?.taskName || t.name;
    if (writing) {
      if (!body.trim() && !photo) throw Error("请填写正文或拍照上传");
      title =
        title ||
        body.trim().slice(0, 20) ||
        tasks.find((x) => x.id === type).name;
    }
    const review = previous || F.plan(profile, date()).review.includes(kind);
    if (!title) throw Error("请选择或填写打卡内容");
    if (type === "homework" && !photo)
      throw Error("请先拍照或选择一张作业照片");
    const n = type === "sport" ? Number(minutes) : 0;
    if (type === "sport" && (!Number.isInteger(n) || n < 1 || n > 1440))
      throw Error("请填写 1 至 1440 分钟的整数时长");
    return {
      ...(review ? { status: "pending" } : {}),
      ...(writing
        ? {
            body: body.trim().slice(0, 3000),
            source: source.trim().slice(0, 100),
          }
        : {}),
      ...(kind === "extra" ? { taskName: title } : {}),
      id:
        previous?.id || Date.now() + "-" + Math.random().toString(36).slice(2),
      profile,
      day,
      type,
      title: title.slice(0, 60),
      minutes: n,
      photo,
      time: new Date().toTimeString().slice(0, 5),
    };
  }
  return {
    englishRecord(profile, day, rec) {
      const type =
        rec.type === "dictation" &&
        !choices(profile, day).some((t) => t.id === "dictation")
          ? "study"
          : rec.type;
      return {
        ...record(profile, day, type, rec.title, 0, ""),
        english: rec.type,
        activity: "english:" + rec.type,
      };
    },
    level,
    label,
    choices,
    homework,
    schoolwork,
    schoolBatch,
    manual,
    courseRecord,
    studyCount,
    care,
    wallet,
    spend,
    course,
    isSubject,
    start,
    completion,
    mission,
    profiles,
    tasks,
    date,
    shift,
    week,
    weekRows,
    draftKey,
    restoreWork,
    draftData,
    summary,
    taskBook,
    quest,
    claim,
    reward,
    record,
  };
})();
if (typeof module !== "undefined") module.exports = Daily;
