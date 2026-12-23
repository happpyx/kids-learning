// Keep personal choices separate from the points ledger and photos.
const Companion = (() => {
  const pets = [
    {
      id: "evening",
      name: "小九",
      kind: "青丘九尾狐",
      alt: "九尾狐在荷塘边追逐蝴蝶",
    },
    { id: "dragon", name: "沐沐", kind: "碧水青龙", alt: "青龙在溪水边嬉戏" },
    { id: "deer", name: "呦呦", kind: "星斑灵鹿", alt: "小鹿在月光下看花" },
    {
      id: "phoenix",
      name: "小羽",
      kind: "丹穴凤凰",
      alt: "小凤凰在晨曦中展开双翼",
    },
    {
      id: "tiger",
      name: "团团",
      kind: "竹林白虎",
      alt: "白虎宝宝在竹林瀑布前晒太阳",
    },
    {
      id: "rabbit",
      name: "月芽",
      kind: "月宫玉兔",
      alt: "玉兔坐在月光下的紫藤花间",
    },
    {
      id: "turtle",
      name: "泡泡",
      kind: "沧海灵龟",
      alt: "灵龟在水晶宫前吐泡泡",
    },
    {
      id: "lion",
      name: "阿焰",
      kind: "赤枫瑞狮",
      alt: "瑞狮在红枫和灯笼下玩耍",
    },
  ];
  // Keep palettes and interactions identical across the web and WeChat clients.
  const realms = {
    evening: [
      "青丘",
      "#a44133",
      "#ffe1cc",
      "#fff7ee",
      "#ffad64",
      "✿",
      "尾巴借你当小被子！",
    ],
    dragon: [
      "碧水",
      "#06685c",
      "#c4f0e6",
      "#effbf8",
      "#55cbb8",
      "❖",
      "一起去溪边踩水吧！",
    ],
    deer: [
      "星林",
      "#405597",
      "#dbe5ff",
      "#f3f5ff",
      "#eeb57c",
      "✧",
      "鹿角上挂了颗星星！",
    ],
    phoenix: [
      "丹穴",
      "#9c490b",
      "#ffe6af",
      "#fff9e9",
      "#ff8852",
      "☀",
      "送你一根暖暖的羽毛！",
    ],
    tiger: [
      "竹林",
      "#346623",
      "#d7f0c3",
      "#f5fbed",
      "#fff7ec",
      "❀",
      "嗷呜！我的爪垫软不软？",
    ],
    rabbit: [
      "月宫",
      "#724090",
      "#eedcff",
      "#faf3ff",
      "#fff3fa",
      "☾",
      "嘘，听见月亮唱歌了吗？",
    ],
    turtle: [
      "沧海",
      "#066187",
      "#c4ecfa",
      "#eefaff",
      "#65d6bd",
      "○",
      "咕噜咕噜，吹个泡泡！",
    ],
    lion: [
      "赤枫",
      "#a12239",
      "#ffd6dc",
      "#fff3f2",
      "#ffa839",
      "✦",
      "摇摇鬃毛，舞个狮！",
    ],
  };
  for (const b of pets) {
    const [realm, tone, mist, sky, fur, symbol, hello] = realms[b.id];
    Object.assign(b, {
      realm,
      tone,
      sky,
      symbol,
      hello,
      style: `--tone:${tone};--mist:${mist};--sky:${sky};--fur:${fur};`,
    });
  }
  const previews = new Map();
  function preview(p, id) {
    if (!bound(p) && pets.some((b) => b.id === id)) previews.set(p, id);
  }
  function look(p) {
    return bound(p) || pets.find((b) => b.id === previews.get(p)) || pet(p);
  }
  const paths = {
    evening: [
      "桃花幼狐 花铃小狐 三尾灵狐 流霞灵狐 星梦天狐 九尾天狐",
      "摇尾撒花 花铃轻跃 旋舞飞花 桃雨穿云 引星追月 九尾花雨",
      "✿",
    ],
    dragon: [
      "溪水幼龙 碧珠小龙 金角蛟龙 乘风蛟龙 云海苍龙 破云苍龙",
      "潜水探头 戏珠跃涧 腾浪入云 穿雾行风 翻云唤雨 御雷巡天",
      "ϟ",
    ],
    deer: [
      "星斑鹿 芽角鹿 花枝灵鹿 月桂灵鹿 逐光神鹿 星河神鹿",
      "轻轻点头 踏露寻芽 鹿角开花 桂影摇风 衔光越溪 踏星许愿",
      "✧",
    ],
    phoenix: [
      "丹穴雏凤 晨曦幼凤 朝霞火凤 流焰火凤 金翎神凰 烈日神凰",
      "扑翅 抖羽迎晨 起舞迎霞 飞焰掠空 金翎舒展 浴火展翼",
      "🔥",
    ],
    tiger: [
      "竹林虎崽 青芽小虎 翠玉白虎 飞泉白虎 云纹神虎 飞翼神虎",
      "伸爪试探 扑萤探草 飞扑竹叶 跨涧听泉 纵跃云间 振翼出击",
      "🐾",
    ],
    rabbit: [
      "软耳玉兔 露珠小兔 捣药灵兔 桂香灵兔 银辉仙兔 月华仙兔",
      "蹦蹦跳 追露摇耳 玉杵捣药 踏桂寻香 携月穿星 跃月飞天",
      "☾",
    ],
    turtle: [
      "浅海幼龟 贝壳小龟 珊瑚灵龟 碧浪灵龟 玄海神龟 负山神龟",
      "吐泡泡 逐贝戏水 潜游珊瑚 拨浪探海 浮岛巡游 驮山逐浪",
      "○",
    ],
    lion: [
      "赤枫幼狮 红缨小狮 绣球瑞狮 流金瑞狮 耀阳神狮 金甲神狮",
      "摇鬃毛 踏枫追影 翻滚戏球 腾跃采青 昂首迎阳 醒狮贺岁",
      "❂",
    ],
  };
  function evolve(b, wallet) {
    const [names, moves, mark] = paths[b.id];
    const stars = Math.max(0, wallet.level - 6);
    const forms = ["初遇", "灵印", "化形", "流光", "觉醒", "神冠"].map(
      (title, i) => {
        const level = i + 1,
          rig = 1 + Math.floor(i / 2);
        return {
          level,
          stage: level,
          title,
          rig,
          name: names.split(" ")[i],
          move: moves.split(" ")[i],
          image: b.id + (rig === 1 ? "" : "-" + rig),
          unlocked: wallet.level >= level,
        };
      },
    );
    const form = forms.filter((f) => f.unlocked).pop(),
      next = forms[form.stage];
    const remaining = next ? (next.level - wallet.level) * 30 - wallet.xp : 0;
    return {
      ...b,
      forms,
      form,
      mark,
      remaining,
      stars,
      goal: next
        ? "再获 " + remaining + " 点成长值，进化为" + next.name
        : "六阶圆满 · 已集 " +
          stars +
          " 颗星辉，再获 " +
          (30 - wallet.xp) +
          " 点亮下一颗",
    };
  }
  function response(b, action, previous = {}) {
    const taps = (previous.taps || 0) + (action === "pat" ? 1 : 0);
    const stars =
      action === "star"
        ? Math.min(3, (previous.stars || 0) + 1)
        : action === "start"
          ? 0
          : -1;
    const special =
      !!b.form &&
      (action === "evolve" ||
        action === "play" ||
        action === "pat" ||
        stars === 3);
    const text =
      action === "evolve"
        ? "进化啦！" + b.form.name
        : action === "play" && b.form
          ? b.name + "使出了" + b.form.move + "！"
          : action === "pat"
            ? [b.hello, "再摸摸我的小脑袋！", "最喜欢和你一起学习啦！"][
                (taps - 1) % 3
              ]
            : action === "feed"
              ? "啊呜，灵果真甜！"
              : action === "play"
                ? "接住啦！真开心！"
                : stars === 3
                  ? "三颗星集齐啦！送给你！"
                  : stars >= 0
                    ? "点亮星星　" + stars + " / 3"
                    : "点点我";
    return {
      taps,
      stars,
      text,
      action,
      special,
      beat: previous.beat === 1 ? 2 : 1,
    };
  }

  const platform = "https://basic.smartedu.cn/syncClassroom";
  const subjects = ["语文", "数学", "英语"];
  function read(key, initial) {
    try {
      const raw =
        typeof wx === "undefined"
          ? localStorage.getItem(key)
          : wx.getStorageSync(key);
      return raw ? JSON.parse(raw) : initial;
    } catch {
      return initial;
    }
  }
  function save(key, data) {
    try {
      const raw = JSON.stringify(data);
      if (typeof wx === "undefined") localStorage.setItem(key, raw);
      else wx.setStorageSync(key, raw);
      return true;
    } catch {
      const title = "本机保存失败，请检查存储空间";
      if (typeof wx === "undefined") pageError(title);
      else wx.showToast({ title, icon: "none" });
      return false;
    }
  }
  // A one-id legacy save is already a valid pack. First id is the companion.
  function pack(p) {
    const raw = read("adopted-v1-" + p, "");
    return typeof raw === "string"
      ? [...new Set(raw.split(","))]
          .map((id) => pets.find((b) => b.id === id))
          .filter(Boolean)
      : [];
  }
  function roster(p) {
    const ids = pack(p).map((b) => b.id);
    return pets.map((b) => ({
      ...b,
      owned: ids.includes(b.id),
      active: ids[0] === b.id,
    }));
  }
  const bound = (p) => pack(p)[0];
  const pet = (p) =>
    bound(p) || pets.find((t) => t.id === read("pet-" + p, "")) || pets[0];
  function accompany(p, expected, id, adopt) {
    const group = pack(p).map((b) => b.id);
    if (
      group[0] !== expected ||
      group[0] === id ||
      !pets.some((b) => b.id === id) ||
      group.includes(id) === adopt
    )
      return false;
    const updated = [id, ...group.filter((old) => old !== id)];
    if (!save("adopted-v1-" + p, updated.join(","))) return false;
    previews.delete(p);
    return true;
  }
  const choose = (p, id) => accompany(p, undefined, id, true);
  function replacePet(p, expected, id) {
    return (
      !!expected &&
      accompany(p, expected, id, !pack(p).some((b) => b.id === id))
    );
  }
  const entries = (p) => read("errors-v1-" + p, []);
  function miss(p, q, choice, day) {
    const rows = entries(p);
    const old = rows.find((r) => r.stem === q.stem && r.subject === q.subject);
    const item = {
      ...q,
      choice: String(choice),
      day,
      times: (old?.times || 0) + 1,
      mastered: false,
      stage: 0,
      next: q.sprint
        ? (typeof module === "undefined" ? Daily : require("./daily")).shift(
            day,
            1,
          )
        : day,
      lastReview: "",
    };
    return save("errors-v1-" + p, [item, ...rows.filter((r) => r !== old)]);
  }
  function retry(p, q, index, day) {
    if (index !== q.answer) return miss(p, q, q.options[index], day);
    const intervals = [1, 2, 4, 7, 16];
    const rows = entries(p);
    const r = rows.find((r) => r.stem === q.stem && r.subject === q.subject);
    if (!r || r.mastered) return "已掌握";
    if ((r.next || r.day) > day) return "答对了 · 下次 " + r.next;
    const stage = r.stage || 0;
    const D = typeof module === "undefined" ? Daily : require("./daily");
    r.lastReview = day;
    r.stage = stage + 1;
    r.mastered = stage === intervals.length;
    r.next = r.mastered
      ? ""
      : D.shift(day, r.sprint ? [2, 4, 7, 14, 16][stage] : intervals[stage]);
    if (!save("errors-v1-" + p, rows)) return "本次进度未保存";
    return r.mastered ? "已掌握" : "答对了 · 下次 " + r.next;
  }
  function due(p, day) {
    return entries(p).filter((r) => !r.mastered && (r.next || r.day) <= day)
      .length;
  }
  function progress(r, day) {
    return r.mastered
      ? "已掌握"
      : ((r.next || r.day) <= day ? "今天复习" : r.next + " 复习") +
          " · " +
          (r.stage || 0) +
          "/6";
  }
  function capture(p, s, act, v, day) {
    let q, choice;
    if (act === "answer" && !s.answered) {
      q = {
        ...s.currentQuestion,
        subject: { math: "数学", english: "英语", chinese: "语文" }[
          s.activeSubject.replace("5", "")
        ],
      };
    } else if (act === "pick-formula" && !s.formulaAnswered) {
      q = { ...s.formulaQuestion, subject: "数学", topic: "公式速选" };
    } else if (act === "pick-count") {
      q = {
        subject: "数学",
        topic: "数数",
        stem: "🍎 🍎 🍎 🍎 一共有几个苹果？",
        options: s.countOptions.map(String),
        answer: s.countOptions.indexOf(s.countAnswer),
        why: "从左到右，一个苹果数一次。1、2、3、4，一共有 4 个。",
      };
      choice = v;
    } else if (act === "pick-eng") {
      q = {
        subject: "英语",
        stem: s.fruit.pic + " 用英语怎么说？",
        options: s.englishOptions,
        answer: s.englishOptions.indexOf(s.englishAnswer),
        why:
          s.fruit.cn +
          " 是 " +
          s.fruit.word +
          "。跟读 I see " +
          s.fruit.phrase +
          ".",
      };
      choice = v;
    } else if (act === "pick-sm" || act === "pick-ym") {
      const sm = act === "pick-sm" ? v : s.pickedShengmu,
        ym = act === "pick-ym" ? v : s.pickedYunmu;
      if (!sm || !ym || !["hi", "ho", "do", "be"].includes(sm + ym)) return;
      q = {
        subject: "语文",
        topic: "拼音",
        stem: "声母 " + sm + " 可以和下面哪个韵母拼读？",
        options: [ym, "a"],
        answer: 1,
        why:
          sm +
          " 和 a 能拼成 " +
          sm +
          "a。试读" +
          { h: "哈", b: "八", d: "大" }[sm] +
          "。",
      };
      choice = ym;
    } else if (
      act === "step2" ||
      act === "final" ||
      (act === "next-step" && s.readStep === 0 && !s.readOk)
    ) {
      const base = "小明有 12 个苹果，吃掉 3 个，又买回 5 个。";
      const first = act === "next-step";
      q = {
        subject: "数学",
        topic: "审题拆题",
        stem:
          base +
          (first
            ? "哪些条件和计算有关？"
            : act === "step2"
              ? "先算什么？"
              : "现在有几个？"),
        options: first
          ? [
              "只有原有和吃掉的数量",
              "原有、吃掉、买回的数量",
              "还要知道喜不喜欢苹果",
            ]
          : act === "step2"
            ? s.step2Options
            : s.finalOptions,
        answer: act === "final" ? 0 : 1,
        why: "原有 12 个，先减去吃掉的 3 个，剩 9 个。再加上买回的 5 个，共 14 个。喜好不影响数量。",
      };
      if (first && s.chips.every((c, i) => c.on === i < 3))
        choice = q.options[q.answer];
      if (choice === undefined)
        choice = first
          ? s.chips
              .filter((c) => c.on)
              .map((c) => c.text)
              .join("、") || "未勾选"
          : v;
    } else return;
    if (
      (act === "pick-eng" && s.englishFeedbackType === "feedback--right") ||
      (act === "pick-count" && s.countFeedbackType === "feedback--right") ||
      (["step2", "final"].includes(act) && s.readOk)
    )
      return;
    const picked = String(choice ?? q.options[Number(v)]);
    const retrying =
      (act === "pick-count" && s.countFeedbackType === "feedback--hint") ||
      (act === "pick-eng" && s.englishFeedbackType === "feedback--hint") ||
      (["step2", "final", "next-step"].includes(act) &&
        s.readFeedback &&
        !s.readOk);
    trace(
      p,
      day,
      q,
      picked === String(q.options[q.answer]),
      retrying ? "订正" : "首次",
    );
    if (picked !== String(q.options[q.answer])) miss(p, q, picked, day);
    else if (
      entries(p).some(
        (x) => !x.mastered && x.subject === q.subject && x.stem === q.stem,
      )
    )
      retry(p, q, q.answer, day);
  }
  const today = () =>
    (typeof module === "undefined" ? Daily : require("./daily")).date();
  function usesEdition(p, subject, day = today()) {
    const plan = familyPlan(p, day);
    return (
      (plan.syllabus?.find((x) => x.subject === subject)?.edition ??
        plan.defaultBooks) === "2026" && (plan.level || p) !== "preschool"
    );
  }
  function catalogFor(p, subject, day) {
    return usesEdition(p, subject, day) ? Editions.rows : Chapters;
  }
  function list(profile, mode, term, subject, mastered, day = today()) {
    const stage = (
      typeof module === "undefined" ? Daily : require("./daily")
    ).level(profile, day);
    return mode === "errors"
      ? entries(profile)
          .filter((q) => q.mastered === mastered)
          .sort((a, b) => (a.next || a.day).localeCompare(b.next || b.day))
      : catalogFor(profile, subject, day).filter(
          (q) =>
            q.profile === stage && q.term === term && q.subject === subject,
        );
  }
  // Catalog clip prefixes identify grade, volume and subject. Each pair starts a reading theme.
  const readingThemes = {
    "3ac": [
      [1, "校园生活"],
      [4, "秋日观察"],
      [8, "童话世界"],
      [12, "预测故事"],
      [15, "细致观察"],
      [17, "祖国山河"],
      [21, "自然之趣"],
      [24, "人物品质"],
    ],
    "3bc": [
      [1, "春日生灵"],
      [5, "寓言道理"],
      [9, "传统文化"],
      [13, "观察发现"],
      [16, "想象世界"],
      [18, "童年记忆"],
      [22, "奇妙自然"],
      [25, "趣味故事"],
    ],
    "5ac": [
      [1, "借物抒情"],
      [5, "提高阅读速度"],
      [9, "民间故事"],
      [12, "家国情怀"],
      [16, "说明方法"],
      [18, "亲情细节"],
      [21, "动静描写"],
      [25, "读书方法"],
    ],
    "5bc": [
      [1, "童年往事"],
      [5, "古典名著"],
      [9, "家国情怀"],
      [13, "人物描写"],
      [15, "思维策略"],
      [18, "异域风情"],
      [21, "语言妙趣"],
    ],
  };
  const mathThemes = {
    "3am":
      "时间与测量 加减法 时间与测量 加减法 倍与乘法 倍与乘法 图形与周长 分数初步 集合 综合复习",
    "3bm":
      "方向与面积 乘除法 数据与搭配 乘除法 方向与面积 时间与日期 小数初步 数据与搭配 综合复习",
    "5am":
      "小数运算 位置与面积 小数运算 可能性 方程 位置与面积 植树问题 综合复习",
    "5bm":
      "空间与图形 因数与倍数 空间与图形 分数运算 空间与图形 分数运算 统计图 推理 综合复习",
  };
  function theme(q) {
    if (!q.clip) return "";
    if (q.section) return q.section;
    if (q.extra) return "拓展练习";
    if (q.variant) return "其他版次";
    const prefix = q.clip.slice(0, 3),
      n = Number(q.clip.slice(3));
    if (q.subject === "英语") {
      const topics = {
        "3ae":
          "见面问候 见面问候 见面问候 身边事物 家人朋友 家人朋友 身边事物 身边事物 身边事物 日常交流 日常交流 日常交流",
        "3be":
          "认识朋友 认识朋友 描述物品 描述物品 描述物品 描述物品 时间天气 时间天气 时间天气 职业出行 职业出行 职业出行",
        "5ae":
          "人物生活 用餐对话 用餐对话 礼貌请求 礼貌请求 礼貌请求 人物生活 人物生活 人物生活 社交文化 社交文化 社交文化",
        "5be":
          "项目计划 项目计划 项目计划 公共场所 日期节日 日期节日 公共场所 公共场所 人物故事 人物故事 人物故事 人物故事",
      };
      return topics[prefix]?.split(" ")[n - 1] || "";
    }
    if (mathThemes[prefix]) return mathThemes[prefix].split(" ")[n - 1];
    const groups = readingThemes[prefix] || [];
    return groups.filter(([start]) => start <= n).pop()?.[1] || "";
  }
  function field(id) {
    if (["math", "math5", "count", "formula", "read"].includes(id))
      return "数学";
    if (["english", "english5"].includes(id)) return "英语";
    if (id === "rotate") return "";
    return "语文";
  }
  function activeField(profile) {
    const subject = read("academy-" + profile, "语文");
    return subjects.includes(subject) ? subject : "语文";
  }
  function academy(m) {
    const active = activeField(m.profile);
    const tips = {
      preschool: [
        "找一个熟悉的字，读出它的音，再用它说一句话。",
        "指着苹果一个一个数，再想想多一个是几个。",
        "先听一遍，再模仿发音，最后看图选词。",
      ],
      grade3: [
        "读一读，圈出关键词，再用自己的话讲一遍。",
        "先画图找数量关系，列式计算后检查单位。",
        "听情景对话，跟读单词，再合上提示试试听写。",
      ],
      grade5: [
        "找出描写细节，说说作者为什么这样写，再仿写一句。",
        "标出已知量和未知量，列式后把结果代回原题。",
        "先听懂大意，再跟读例句，最后听写关键词。",
      ],
    };
    return {
      subjects,
      active,
      tip: tips[m.level][subjects.indexOf(active)],
      items: m.lessons
        .filter((t) => field(t.id) === active)
        .map((t) => ({
          ...t,
          name: subjects.includes(t.name) ? t.name + "闯关" : t.name,
        })),
    };
  }
  const bookmarkKey = (p, level, subject) =>
    "academy-book-v1-" + p + "-" + level + "-" + subject;
  function bookmark(profile, level, subject) {
    const b = read(
      bookmarkKey(profile, level, subject) +
        (usesEdition(profile, subject) ? "-2026" : ""),
      null,
    );
    return b && typeof b.clip === "string" && Array.isArray(b.seen) ? b : null;
  }
  function clipLog(p, level, q) {
    const recent = bookmark(p, level, q.subject);
    return recent?.clip === q.clip
      ? recent
      : read(bookmarkKey(p, level, q.subject) + "-" + q.clip, null);
  }
  function openClip(profile, level, q) {
    if (q.subject === "英语") {
      const E = typeof module === "undefined" ? English : require("./english");
      const D = typeof module === "undefined" ? Daily : require("./daily");
      const link = E.related(q);
      if (link) chooseUnit(profile, level, D.date(), link.index);
    }
    const previous = bookmark(profile, level, q.subject);
    const key = bookmarkKey(profile, level, q.subject);
    if (
      previous &&
      previous.clip !== q.clip &&
      !read(key + "-" + previous.clip, null)
    )
      save(key + "-" + previous.clip, previous);
    const b = clipLog(profile, level, q);
    const prev = b?.clip === q.clip && !b.done ? b : null;
    const state = {
      complete: !!(b?.done || b?.complete),
      draft: prev?.draft || null,
      step: prev?.step || 0,
      seen: new Set(prev?.seen || []),
      last: prev?.position || 0,
      position: prev?.position || 0,
      duration: prev?.duration || 0,
      watched: !!prev?.watched,
    };
    markClip(profile, level, q, state);
    return state;
  }
  function markClip(profile, level, q, state, done = false) {
    const value = {
      complete: done || !!state.complete,
      draft: done ? null : state.draft || null,
      step: state.step || 0,
      term: q.term,
      clip: q.clip,
      done,
      seen: [...state.seen],
      position: state.position || 0,
      duration: state.duration || 0,
      watched: !!state.watched,
    };
    const key = bookmarkKey(profile, level, q.subject);
    save(key + (q.revised ? "-2026" : ""), value);
    save(key + "-" + q.clip, value);
  }
  function tickClip(profile, level, q, state, time, duration) {
    if (!(duration > 0 && Number.isFinite(duration) && Number.isFinite(time)))
      return false;
    state.duration = duration;
    state.position = time;
    if (!state.watched) state.watched = Companion.watch(state, time, duration);
    const slot = Math.floor(time);
    if (slot !== state.saved || state.watched !== state.savedWatch) {
      markClip(profile, level, q, state);
      state.saved = slot;
      state.savedWatch = state.watched;
    }
    return state.watched;
  }
  const roundKey = (p, id) => "quiz-v1-" + p + "-" + id;
  function saveRound(p, s) {
    const key = roundKey(p, s.activeSubject);
    return save(
      key,
      s.taskFinished
        ? null
        : {
            index: s.currentIndex,
            stem: s.currentQuestion.stem,
            total: s.questions.length,
            choice: s.answered ? s.currentQuestion.options[s.selected] : null,
            correct: s.correctCount,
          },
    );
  }
  function resumeRound(p, s) {
    const v = read(roundKey(p, s.activeSubject), null);
    if (
      !v ||
      !Number.isInteger(v.index) ||
      v.index < 0 ||
      v.total !== s.questions.length ||
      !Number.isInteger(v.correct) ||
      v.correct < 0 ||
      v.correct > v.index + Number(v.choice !== null)
    )
      return;
    const q = s.questions[v.index];
    if (!q || q.stem !== v.stem) return;
    const selected = q.options.indexOf(v.choice);
    if (v.choice !== null && selected < 0) return;
    const doneCount = v.index + Number(selected >= 0),
      isCorrect = selected === q.answer;
    Object.assign(s, {
      currentIndex: v.index,
      currentQuestion: q,
      selected,
      answered: selected >= 0,
      isCorrect,
      correctCount: v.correct,
      earned: v.correct * 10,
      doneCount,
      taskFinished: false,
      progressPercent: Math.round((doneCount * 100) / v.total),
    });
  }
  // Persist positions only; question content always comes from the local bank.
  const activityKey = (p, level, id) =>
    "lesson-draft-" +
    p +
    "-" +
    level +
    "-" +
    id +
    (id === "lab-oral" && usesEdition(p, "数学") ? "-26" : "") +
    (id === "lab-unit"
      ? "-" +
        englishKey(p, today()) +
        unitIndex(
          p,
          level,
          (typeof module === "undefined" ? Daily : require("./daily")).date(),
        )
      : "");
  function clearActivity(p, level, id) {
    if (id.startsWith("lab-")) {
      const k = "round-" + p + "-" + level + "-" + id;
      save(k, read(k, 0) + 1);
    }
    if (!id.startsWith("clip-")) save(activityKey(p, level, id), null);
  }
  function saveActivity(p, level, s) {
    let id = level === "preschool" ? s.currentGame : s.mode;
    let draft;
    if (level === "preschool" && id)
      draft = {
        card: s.cardIndex,
        flipped: s.cardFlipped,
        cards: s.seenCards,
        fruit: s.fruitIndex,
        words: s.seenWords,
        sm: s.pickedShengmu,
        ym: s.pickedYunmu,
        count: s.countFeedbackType === "feedback--right",
      };
    else if (level === "grade5" && id === "formula")
      draft = {
        index: s.formulaIndex,
        choice: s.formulaAnswered
          ? s.formulaQuestion.options[s.formulaSelected]
          : null,
      };
    else if (level === "grade5" && id === "read")
      draft = {
        index: s.readStep,
        marked: s.chips.map((c) => c.on),
        ok: s.readOk,
      };
    if (draft) save(activityKey(p, level, id), draft);
  }
  function restoreActivity(p, level, id, s, handle) {
    const d = read(activityKey(p, level, id), null);
    if (!d) return;
    const stars = s.stars;
    if (level === "preschool") {
      if (id === "literacy") {
        s.cardIndex = s.cards[d.card] ? d.card : 0;
        s.seenCards = (d.cards || []).filter((i) => s.cards[i]);
        s.cardFlipped = !!d.flipped;
      }
      if (id === "english") {
        for (let i = 0; i < Math.min(6, d.fruit); i++) handle("next-word");
        s.seenWords = d.words || [];
      }
      if (id === "pinyin") {
        if (s.shengmu.includes(d.sm)) handle("pick-sm", d.sm);
        if (s.yunmu.includes(d.ym)) handle("pick-ym", d.ym);
      }
      if (id === "count" && d.count) handle("pick-count", s.countAnswer);
      handle("refresh-game");
    } else if (id === "formula" && s.formulaQuestions[d.index]) {
      s.formulaQuestion = s.formulaQuestions[d.index];
      s.formulaIndex = d.index;
      s.formulaAnswered = false;
      s.formulaSelected = -1;
      s.formulaComplete = false;
      const choice = s.formulaQuestion.options.indexOf(d.choice);
      if (choice >= 0) handle("pick-formula", choice);
    } else if (id === "read") {
      s.readStep = [0, 1, 2].includes(d.index) ? d.index : 0;
      s.chips = s.chips.map((c, i) => ({ ...c, on: !!d.marked?.[i] }));
      s.readFeedback = "";
      s.readOk = false;
      if (d.ok) {
        if (!d.index) handle("next-step");
        else if (d.index === 1) handle("step2", "先算还剩几个");
        else handle("final", "14");
      }
    }
    s.stars = stars;
  }
  const paces = ["自由学", "每天", "周一至周五", "周末"];
  const versions = ["原有课程", "2026 在用目录"];
  function planEditor(level, items = [], defaultBooks) {
    return subjects.map((subject, i) => {
      const item = items?.[i] || {},
        version = Number(
          (item.edition ?? defaultBooks) === "2026" && level !== "preschool",
        );
      const books = (version ? Editions.rows : Chapters).filter(
        (q) => q.profile === level && q.subject === subject,
      );
      const clips = ["", ...books.map((x) => x.clip)],
        names = ["自动接续", ...books.map((x) => x.term + " · " + x.topic)];
      const index = Math.max(0, clips.indexOf(item.clip));
      const volumes = ["上册", "下册"].map((term) => {
        const rows = books.filter((q) => q.term === term);
        return {
          term,
          edition: rows[0]?.edition || "",
          count: rows.length,
          first: rows[0]?.topic || "",
          index: clips.indexOf(rows[0]?.clip),
        };
      });
      return {
        subject,
        version,
        edition: version ? "2026" : "legacy",
        pace: item.pace || 0,
        index,
        clips,
        names,
        clip: clips[index],
        volumes,
      };
    });
  }
  function switchBook(level, items, i, version) {
    const row = items[i];
    return planEditor(
      level,
      items.map((x) => ({
        ...x,
        clip: x.clips[x.index],
        edition: x === row ? (version ? "2026" : "legacy") : x.edition,
      })),
    )[i];
  }
  const familyPlan = (p, day) =>
    (typeof module === "undefined" ? Family : require("./family")).plan(p, day);
  function anchor(p, level, subject, day) {
    const start = familyPlan(p, day).syllabus?.find(
      (x) => x.subject === subject,
    )?.clip;
    return (
      start &&
      catalogFor(p, subject, day).find(
        (x) => x.clip === start && x.profile === level && x.subject === subject,
      )
    );
  }
  function lessonTerm(p, level, subject, day, clip) {
    return (
      (clip &&
        catalogFor(p, subject, day).find(
          (x) =>
            x.clip === clip && x.profile === level && x.subject === subject,
        )?.term) ||
      anchor(p, level, subject, day)?.term ||
      bookmark(p, level, subject)?.term ||
      "上册"
    );
  }
  function courseState(log) {
    if (log?.complete || log?.done) return "已学完";
    if (log?.draft || log?.watched) return "待练习";
    if (log?.seen?.length && log.duration)
      return "学到 " + Math.floor((log.seen.length * 25) / log.duration) + "%";
    return log?.step || log?.draft ? "学习中" : "";
  }
  function trace(p, day, q, ok, kind) {
    const key = "answers-v1-" + p;
    const days = read(key, {});
    const items = days[day] || (days[day] = []);
    const subject = q.subject || "其他",
      source = q.clip || q.topic || "练习";
    let row = items.find(
      (x) => x.subject === subject && x.source === source && x.kind === kind,
    );
    if (!row) {
      row = { subject, source, kind, total: 0, right: 0 };
      items.push(row);
    }
    row.total++;
    if (ok) row.right++;
    for (const date of Object.keys(days).sort().slice(0, -31))
      delete days[date];
    save(key, days);
  }
  function accuracy(p, day, subject) {
    const D = typeof module === "undefined" ? Daily : require("./daily");
    const days = read("answers-v1-" + p, {});
    const items = Array.from(
      { length: 7 },
      (_, i) => days[D.shift(day, -i)] || [],
    )
      .flat()
      .filter((x) => !subject || x.subject === subject);
    if (!items.length) return "";
    return (
      "近7天 · " +
      ["首次", "订正", "复习"]
        .map((kind) => {
          const rows = items.filter((x) => x.kind === kind),
            n = rows.reduce((a, x) => a + x.total, 0),
            right = rows.reduce((a, x) => a + x.right, 0);
          return (
            kind +
            (n
              ? " " +
                Math.round((right * 100) / n) +
                "%（" +
                right +
                "/" +
                n +
                "）"
              : " —")
          );
        })
        .join("　")
    );
  }
  function weeklyPractice(p, range) {
    const days = read("answers-v1-" + p, {});
    return Object.keys(days)
      .filter((d) => d >= range.start && d <= range.end)
      .sort()
      .reverse()
      .map((day) => {
        const lines = days[day].map((x) => {
          const topic =
            Chapters.find((q) => q.clip === x.source)?.topic ||
            Editions.rows.find((q) => q.clip === x.source)?.topic ||
            x.source;
          return (
            x.subject +
            " · " +
            topic +
            " · " +
            x.kind +
            " " +
            x.right +
            "/" +
            x.total
          );
        });
        return { day, lines };
      });
  }
  function focusPlan(m) {
    if (!m.today || !m.targets?.length) return;
    const todo = m.targets.filter((x) => !x.done);
    const current = activeField(m.profile);
    if (todo.length && !todo.some((x) => x.subject === current))
      selectField(m.profile, todo[0].subject);
  }
  function englishKey(p, day) {
    return usesEdition(p, "英语", day) ? "26-" : "";
  }
  function vocab(p, day) {
    const E = typeof module === "undefined" ? English : require("./english");
    return usesEdition(p, "英语", day) ? E.revised : E.library;
  }
  function chooseUnit(p, level, day, index) {
    save("unit-" + englishKey(p, day) + p + "-" + level, {
      index,
      anchor: anchor(p, level, "英语", day)?.clip || "",
    });
  }
  function unitIndex(p, level, day) {
    const start = anchor(p, level, "英语", day);
    const selected = read("unit-" + englishKey(p, day) + p + "-" + level, null);
    if (
      selected?.anchor === (start?.clip || "") &&
      Number.isInteger(selected.index) &&
      selected.index >= 0 &&
      selected.index < vocab(p, day)[level].length
    )
      return selected.index;
    const last = bookmark(p, level, "英语");
    const q =
      start ||
      catalogFor(p, "英语", day).find(
        (x) => x.profile === level && x.clip === last?.clip,
      );
    const E = typeof module === "undefined" ? English : require("./english");
    return q ? (E.related(q)?.index ?? 14) : 14;
  }
  const labs = {
    words: ["字词积累", "leaf", "house"],
    poetry: ["古诗赏读", "study", "homework"],
    reading: ["阅读理解", "learn-reading", "quote"],
    writing: ["表达训练", "learn-writing", "diary"],
    oral: ["每日口算", "learn-oral", "house"],
    units: ["单位换算", "learn-units", "quote"],
    shape: ["图形天地", "learn-shape", "homework"],
    solve: ["应用题", "learn-solve", "diary"],
    unit: ["单元检测", "learn-unit", "quote"],
    story: ["听故事", "orb", "house"],
    play: ["森林数趣", "leaf", "diary"],
    sounds: ["听音寻宝", "pet", "house"],
  };
  function labList(level, subject) {
    const ids = (
      level === "preschool"
        ? { 语文: ["story"], 数学: ["play"], 英语: ["sounds"] }
        : {
            语文: ["words", "poetry", "reading", "writing"],
            数学: ["oral", "units", "shape", "solve"],
            英语: ["unit"],
          }
    )[subject];
    return ids.map((key) => {
      const [name, icon, kind] = labs[key];
      return { action: "shelf", id: "lab-" + key, name, icon, kind };
    });
  }
  function desk(m) {
    const a = academy(m),
      { profile, level, day } = m,
      subject = a.active;
    const young = level === "preschool",
      english = subject === "英语";
    const links = [];
    if (!young)
      links.push({
        action: "shelf",
        id: "books",
        name: english
          ? usesEdition(profile, subject, day)
            ? "英语课本"
            : "英语微课"
          : "课本讲解",
        icon: "books",
        kind: "quote",
      });
    if (english)
      links.push(
        {
          action: "ear",
          id: "ear",
          name: "磨耳朵",
          kind: "house",
          icon: "dictation",
          done: m.listening,
        },
        {
          action: "follow",
          id: "follow",
          name: young ? "跟读选图" : "跟读听写",
          kind: "homework",
          icon: "orb",
          done: !!m.rows.find((t) => t.id === "dictation")?.count,
        },
      );
    for (const item of a.items) {
      const [icon, kind] = {
        formula: ["apple", "house"],
        read: ["leaf", "homework"],
        pinyin: ["leaf", "system"],
        literacy: ["books", "quote"],
        count: ["apple", "house"],
      }[item.id] || ["system", "system"];
      links.push({
        id: item.id,
        action: "lesson",
        icon,
        kind,
        name: item.id === "english" && young ? "看图选词" : item.name,
        done: item.done,
      });
    }
    if (young)
      links.push({
        id: "buds",
        action: "shelf",
        name: { 语文: "听音认字", 数学: "趣味思维", 英语: "听词找图" }[subject],
        icon: { 语文: "orb", 数学: "books", 英语: "leaf" }[subject],
        kind: "quote",
        done: m.records.some((r) => r.courseId === "buds-" + subject),
      });
    const index = english && !young ? unitIndex(profile, level, day) : "daily";
    const unitTitles =
      english && !young ? vocab(profile, day)[level].map((x) => x.title) : [];
    for (const item of labList(level, subject)) {
      links.push({
        ...item,
        done: m.records.some(
          (r) =>
            r.courseId === item.id &&
            (item.id !== "lab-unit" ||
              r.title.endsWith(" · " + unitTitles[index])),
        ),
      });
    }
    for (const item of links) {
      const id = item.id === "buds" ? "buds-" + subject : item.id;
      item.continuing = !!read(activityKey(profile, level, id), null);
    }
    const pending = due(profile, day);
    let next;
    if (young) {
      const pool = links.filter(
        (l) =>
          l.action === "lesson" ||
          l.action === "ear" ||
          l.id === "buds" ||
          l.id.startsWith("lab-"),
      );
      const item =
        pool.find((l) => l.continuing) || pool.find((l) => !l.done) || pool[0];
      next = {
        ...item,
        title: item.name,
        meta: "幼儿园 · " + subject,
        cta: item.continuing ? "继续练习" : item.done ? "再练一次" : "开始学习",
        percent: (100 * pool.filter((l) => l.done).length) / pool.length,
      };
    } else {
      const b = bookmark(profile, level, subject);
      const start = anchor(profile, level, subject, day);
      const term = lessonTerm(profile, level, subject, day);
      const rows = list(profile, "books", term, subject, false, day);
      const first = Math.max(
        0,
        rows.findIndex((q) => q.clip === start?.clip),
      );
      const candidates = rows
        .slice(first)
        .map((q, k) => ({ q, i: first + k, log: clipLog(profile, level, q) }));
      const open = candidates.filter((x) => courseState(x.log) !== "已学完");
      const last = candidates.find((x) => x.q.clip === b?.clip);
      const current =
        open.find((x) => x === last && courseState(x.log)) ||
        open.find((x) => courseState(x.log)) ||
        (start ? open[0] : open.find((x) => x.i >= (last?.i || 0)) || open[0]);
      if (current) {
        const { q, i, log } = current;
        const status = courseState(log);
        const resume = !!status;
        next = {
          action: "resume",
          id: q.clip,
          title: q.topic,
          term,
          index: i,
          meta:
            (status === "待练习"
              ? "待练习"
              : resume
                ? "接着学"
                : last
                  ? "下一课"
                  : "推荐") +
            " · " +
            (level === "grade3" ? "三" : "五") +
            "年级" +
            term,
          cta:
            status === "待练习" ? "继续练习" : resume ? "继续学习" : "开始学习",
          percent: log?.duration
            ? Math.min(100, Math.floor((log.seen.length * 25) / log.duration))
            : 0,
        };
      } else {
        next = {
          action: "shelf",
          id: "books",
          title: "已完成本册所选课程",
          meta: subject + " · " + term,
          cta: "查看目录",
          percent: 100,
        };
      }
      links[0].done = m.records.some(
        (r) => r.courseId?.startsWith("clip-") && r.title.startsWith(subject),
      );
    }
    if (!young) {
      const item = a.items.find((t) => /^(math|english|chinese)5?$/.test(t.id));
      const extra = links.find((l) => l.continuing);
      if (extra)
        next = {
          ...extra,
          title: extra.name,
          meta: "上次未完成",
          cta: "继续练习",
        };
      const round = item && read(roundKey(profile, item.id), null);
      if (round && round.index >= 0 && round.index < round.total)
        next = {
          action: "lesson",
          id: item.id,
          title: item.name,
          meta: "第 " + (round.index + 1) + " / " + round.total + " 题",
          percent: (100 * round.index) / round.total,
          cta: "继续练习",
        };
    }
    if (english && !young && index >= 14 && next?.action === "resume") {
      const clip = usesEdition(profile, "英语", day)
        ? Editions.rows.find((x) => x.profile === level && x.unit === index)
            ?.clip
        : (level === "grade3" ? "3" : "5") +
          (index >= 26 ? "be" : "ae") +
          (((index - 14) % 12) + 1);
      const q = catalogFor(profile, "英语", day).find((x) => x.clip === clip);
      const log = q && clipLog(profile, level, q);
      if (
        q &&
        !(
          anchor(profile, level, "英语", day)?.clip === next.id &&
          next.title.startsWith("Assessment")
        ) &&
        next.id !== clip &&
        courseState(log) !== "已学完"
      ) {
        next = {
          action: "resume",
          id: clip,
          title: q.topic,
          meta:
            (q.reading ? "同步导读 · " : "同步微课 · ") +
            unitTitles[index].split(" · ")[0],
          cta: courseState(log) ? "继续学习" : "开始学习",
          percent: log?.duration
            ? Math.floor((log.seen.length * 25) / log.duration)
            : 0,
        };
      }
    }
    const speech =
      english &&
      ["read", "ear"]
        .map((mode) =>
          read(
            "speech-draft-" +
              profile +
              "-" +
              level +
              "-" +
              mode +
              "-" +
              englishKey(profile, day) +
              index,
            null,
          ),
        )
        .find(
          (x) =>
            x?.day === day &&
            (x.pos ||
              x.heard ||
              x.heardLines?.length ||
              x.mode === "test" ||
              x.done),
        );
    if (speech) {
      const ear = speech.mode === "ear";
      next = {
        action: ear ? "ear" : "follow",
        id: ear ? "ear" : "follow",
        meta: "英语 · 上次未完成",
        title: ear
          ? "磨耳朵"
          : speech.mode === "read"
            ? "单词跟读"
            : speech.mode === "summary"
              ? "听写结果"
              : "单词听写",
        cta: "继续学习",
      };
    }
    const timed = entries(profile).filter(
      (q) => q.subject === subject && !q.mastered && (q.next || q.day) <= day,
    );
    if (timed.length && next?.cta !== "继续学习" && next?.cta !== "继续练习") {
      next = {
        action: "shelf",
        id: "due",
        title: subject + " · " + timed.length + " 道待复习",
        meta: "今日安排 · 先温习",
        cta: "开始复习",
      };
    }
    return {
      ...a,
      links,
      unitTitles,
      unitIndex: index,
      unitTitle: unitTitles[index] || "",
      flags: Object.fromEntries(
        (m.targets || []).map((x) => [x.subject, x.done ? "✓" : "必学"]),
      ),
      accuracy: accuracy(profile, day, subject),
      next,
      pending,
      speech: !m.today
        ? ""
        : pending
          ? "今天有 " + pending + " 道错题，一起复习吧！"
          : m.targets?.some((t) => !t.done)
            ? "今天还要学" +
              m.targets
                .filter((t) => !t.done)
                .map((t) => t.subject)
                .join("、") +
              "哦！"
            : next?.cta === "继续练习"
              ? "上次的练习，接着做吧！"
              : next?.cta === "继续学习"
                ? "上次的微课，接着看吧！"
                : m.completed >= m.goal
                  ? "今天的学习目标完成啦！"
                  : "一起学" + subject + "吧！",
    };
  }
  function selectField(profile, subject) {
    if (subjects.includes(subject)) save("academy-" + profile, subject);
  }
  return {
    watch(state, time, duration) {
      if (!Number.isFinite(duration) || duration <= 0 || !Number.isFinite(time))
        return false;
      const last = state.last || 0;
      state.last = time;
      if (time >= last && time - last <= 1.5) {
        state.seen = state.seen || new Set();
        for (let i = Math.floor(last * 4); i < Math.floor(time * 4); i++)
          state.seen.add(i);
      }
      return (state.seen?.size || 0) >= duration * 4 * 0.9;
    },
    shuffle(q) {
      return (
        typeof module === "undefined" ? mixOptions : require("./shuffle")
      )(q);
    },
    activityKey,
    labs,
    labList,
    usesEdition,
    versions,
    switchBook,
    vocab,
    unitIndex,
    chooseUnit,
    weeklyPractice,
    focusPlan,
    saveActivity,
    restoreActivity,
    clearActivity,
    paces,
    planEditor,
    lessonTerm,
    courseState,
    trace,
    accuracy,
    read,
    save,
    theme,
    field,
    academy,
    desk,
    saveRound,
    resumeRound,
    clipLog,
    openClip,
    tickClip,
    markClip,
    bookmark,
    activeField,
    selectField,
    preview,
    look,
    evolve,
    response,
    pets,
    pet,
    choose,
    replacePet,
    pack,
    roster,
    accompany,
    bound,
    entries,
    miss,
    retry,
    due,
    progress,
    capture,
    list,
    platform,
    subjects,
  };
})();
if (typeof module !== "undefined") module.exports = Companion;
