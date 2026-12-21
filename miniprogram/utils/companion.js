// Original guided practice, arranged by common textbook topics, not lesson numbers.
const Chapters = [];
function unit(profile, subject, term, rows) {
  for (const [topic, guide, example, stem, options, answer, why] of rows)
    Chapters.push({
      profile,
      subject,
      term,
      topic,
      guide,
      example,
      stem,
      options: options.split("|"),
      answer,
      why,
      edition:
        subject === "英语"
          ? "湘少版"
          : subject === "语文"
            ? "统编·人教版"
            : "人教版",
    });
}
unit("grade3", "语文", "上册", [
  [
    "《秋天的雨》· 看见颜色",
    "读写景句子时先找颜色，再找颜色落在什么事物上。想想能用什么动作写出景物的变化。",
    "枫叶红了 → 秋风把一枚枚红邮票送到了窗前。颜色和动作让画面活了起来。",
    "哪句既写了颜色，又写了动作？",
    "菊花真好看。|金黄的叶子打着旋儿落下。|院里有一棵树。",
    1,
    "金黄写叶子的颜色，打着旋儿写它落下的样子。试着用同样的方法写一片花瓣。",
  ],
  [
    "读故事 · 预测下文",
    "预测要从前文找依据。读到转折处先停一下，说说接下来可能发生什么，再读下去验证。",
    "屋外响起雷声，小松鼠抱起晾晒的松果。由雷声和收松果可以猜到快下雨了。",
    "小兔看见地上的胡萝卜印一路通向洞口。哪种预测有依据？",
    "洞里可能有胡萝卜。|明天会下雪。|小兔学会了游泳。",
    0,
    "印迹的方向是线索。“可能”保留了别的结果，有线索的猜测才是合理预测。",
  ],
]);
unit("grade3", "语文", "下册", [
  [
    "《荷花》· 按顺序观察",
    "观察植物可以从整体看到局部，再按不同姿态分类。动笔前先说清楚自己站在哪里看。",
    "远看一片绿，走近才看清叶面上的露珠。视线从一片荷叶落到一颗水珠。",
    "哪组顺序是从整体到局部？",
    "花蕊 → 花瓣 → 花园|花园 → 一株花 → 花蕊|花瓣 → 花园 → 一株花",
    1,
    "花园最大，其中有一株花，花蕊又在花朵里面。观察范围逐步缩小。",
  ],
  [
    "《守株待兔》· 寓言里的道理",
    "读寓言要问三次：人物遇到了什么？做了什么选择？结果怎样？再联系生活想一想。",
    "农夫偶然捡到撞树的兔子，便放下农具守着树桩。把一次巧合当成每天都会发生的事，庄稼也耽误了。",
    "哪种做法和农夫相似？",
    "错题重做一遍|天天给花浇水|一次猜对答案，以后只靠猜",
    2,
    "碰巧猜对不代表掌握了方法。把偶然的好运当作固定规律，就像守着树桩等兔子。",
  ],
]);
unit("grade3", "数学", "上册", [
  [
    "时、分、秒",
    "秒针走一小格是 1 秒，一圈是 60 秒。分针走一小格是 1 分。求经过时间，先统一单位。",
    "从 8 时 45 分到 9 时 10 分，先走到 9 时用了 15 分，再走 10 分，共 25 分。",
    "8 时 50 分开始阅读，到 9 时 15 分，读了多久？",
    "15 分|25 分|35 分",
    1,
    "8 时 50 分到 9 时是 10 分，9 时到 9 时 15 分是 15 分。10 + 15 = 25（分）。",
  ],
  [
    "倍的认识",
    "先找到当作一份的数量，再看另一个数量里有几份。求几倍用除法，求几倍是多少用乘法。",
    "白兔 3 只，灰兔 12 只。每 3 只圈一组，正好 4 组，灰兔只数是白兔的 4 倍。",
    "红花 5 朵，黄花是红花的 3 倍。黄花有几朵？",
    "8 朵|2 朵|15 朵",
    2,
    "红花的 5 朵看作一份，黄花有这样的 3 份，5 × 3 = 15（朵）。",
  ],
]);
unit("grade3", "数学", "下册", [
  [
    "两位数乘两位数",
    "把第二个因数拆成整十数和个位数，分别相乘再合起来。写竖式时注意十位上的数字代表几个十。",
    "14 × 12 = 14 × 10 + 14 × 2 = 140 + 28 = 168。",
    "每盒 13 支铅笔，买 12 盒有多少支？",
    "156 支|39 支|136 支",
    0,
    "先算 10 盒有 130 支，再算 2 盒有 26 支，合起来 156 支。",
  ],
  [
    "年、月、日",
    "大月有 31 天，小月有 30 天。二月单独记，平年 28 天，闰年 29 天。跨月数日子要看首尾是否都算。",
    "4 月 29 日到 5 月 2 日，首尾都算。四月算 29、30 两天，五月算 1、2 两天，共 4 天。",
    "6 月 28 日到 7 月 2 日，首尾都算，共几天？",
    "4 天|5 天|6 天",
    1,
    "六月有 30 天，28、29、30 共 3 天。七月再加 2 天，共 5 天。",
  ],
]);
unit("grade3", "英语", "上册", [
  [
    "Hello! · 认识新朋友",
    "初次见面先用 Hello 打招呼。问姓名用 What’s your name? 回答时说自己的名字。",
    "A: Hello! I’m Lin. What’s your name?　B: My name is Ming. 两个人交换角色再读一遍。",
    "What’s your name?",
    "I’m nine.|I’m fine.|I’m Amy.",
    2,
    "name 问的是姓名。I’m Amy. 意思是我叫埃米。nine 回答年龄，fine 表示状态很好。",
  ],
  [
    "My family · 介绍家人",
    "介绍身边的人常用 This is ...。my 表示我的，mother 是妈妈，father 是爸爸。",
    "指着全家福说 This is my mother. 再换成 sister，介绍自己的姐妹。",
    "怎样介绍自己的爸爸？",
    "This is my father.|This is my sister.|This is my mother.",
    0,
    "father 是爸爸。把家人称呼放在 This is my 后面，就能介绍自己的家人。",
  ],
]);
unit("grade3", "英语", "下册", [
  [
    "What colour is it? · 颜色",
    "听到 colour 就找颜色。It’s 是 It is 的缩写。用 It’s 加颜色来回答。",
    "看着一片绿叶问 What colour is it? 回答 It’s green. 再找找身边红色的东西。",
    "What colour is the banana? 香蕉是黄色的。",
    "It’s blue.|It’s yellow.|It’s red.",
    1,
    "yellow 表示黄色，blue 表示蓝色，red 表示红色。",
  ],
  [
    "How many? · 数一数",
    "问有多少个，用 How many 加可数名词复数。回答时先说数字，再说物品。",
    "How many books? Three books. 数量超过一时，book 后面加 s。",
    "How many cats? 🐈 🐈",
    "One cat.|Two cats.|Three cats.",
    1,
    "图里有两只猫，数字是 two。两只要用复数 cats。",
  ],
]);
unit("grade5", "语文", "上册", [
  [
    "《白鹭》· 借物抒情",
    "作者对事物的喜爱常藏在细节里。找一找写外形的词，再想想作者为什么选择这样的画面。",
    "“它轻轻落在水面，连倒影也舍不得碰碎。”用“舍不得”写出了动作轻柔，也传递了欣赏之情。",
    "哪句最能从细节感受到作者的喜爱？",
    "小鸟有两只脚。|枝头有鸟。|它一开嗓，清晨就亮了。",
    2,
    "把鸟鸣和明亮的清晨联系起来，写出了听者的愉悦。前两句只交代事实。",
  ],
  [
    "《太阳》· 说明方法",
    "列数字让信息准确，作比较让差别清楚。两种方法可以出现在同一句中。",
    "“这棵树高 12 米，约是旁边小树的 3 倍。”12 米给出高度，3 倍说明两棵树的差别。",
    "“塔高 60 米，约是教学楼的 4 倍。”用了哪些方法？",
    "列数字和作比较|打比方和举例子|只用了打比方",
    0,
    "60 米给出了具体高度，4 倍把塔和教学楼放在一起比较。",
  ],
]);
unit("grade5", "语文", "下册", [
  [
    "《草船借箭》· 理清因果",
    "读长故事时把事件串成起因、经过、结果，再找出影响结果的关键条件。",
    "诸葛亮算准有雾，借助草船收箭。雾让对方难以看清虚实，是计划能够实行的重要条件。",
    "联系大雾和借箭成功，最能看出诸葛亮什么特点？",
    "急于求成|善于利用天时|只靠运气",
    1,
    "他事先安排船只，选择合适的天气行动，可见计划建立在判断和准备上。",
  ],
  [
    "人物描写 · 用动作写性格",
    "把笼统的评价改成看得见的动作。选取最能表现特点的两三个动作，按先后顺序写。",
    "“她很细心”可以改成“她把书角一一抚平，套好书皮，又把标签贴正”。",
    "哪一处细节最能表现着急？",
    "他慢慢品茶。|他穿着蓝衣服。|他不停看表，踮脚望向路口。",
    2,
    "反复看表和踮脚张望表现出焦急等待。衣服颜色只能说明外表。",
  ],
]);
unit("grade5", "数学", "上册", [
  [
    "小数除法",
    "除数是小数时，把被除数和除数同时乘 10、100 等相同的数，直到除数是整数。",
    "3.6 ÷ 0.12 = 360 ÷ 12 = 30。除数有两位小数，两个数的小数点同时向右移两位。",
    "7.2 ÷ 0.24 等于多少？",
    "3|30|300",
    1,
    "两数同乘 100，得到 720 ÷ 24 = 30。验算 30 × 0.24 = 7.2。",
  ],
  [
    "简易方程",
    "先把未知数设为 x，再把等量关系写成式子。等式两边做同样的运算，保持平衡。",
    "3 本同价的书加 2 元书签共 20 元。3x + 2 = 20，两边减 2，再除以 3，每本 6 元。",
    "4 支同价的笔和 3 元的尺共 23 元。笔的单价是多少？",
    "5 元|6 元|20 元",
    0,
    "4x + 3 = 23，4x = 20，x = 5。代回去，4 × 5 + 3 正好等于 23。",
  ],
]);
unit("grade5", "数学", "下册", [
  [
    "分数的意义 · 通分",
    "把同一个整体分成同样大小的份，才能直接比较份数。分子和分母同时乘同一个非零数，分数大小不变。",
    "比较 2/3 和 3/4，通分成 8/12 和 9/12，后者更大。",
    "5/6 和 3/4 相比，哪一个更大？",
    "一样大|3/4|5/6",
    2,
    "5/6 = 10/12，3/4 = 9/12。每份同样大，10 份比 9 份多。",
  ],
  [
    "长方体的体积",
    "想象用棱长 1 厘米的小正方体填满盒子。先数一层有几个，再乘层数，得到长 × 宽 × 高。",
    "长 4、宽 3、高 2 厘米。一层 12 个，2 层 24 个，体积为 24 立方厘米。",
    "长 6、宽 4、高 3 厘米的长方体，体积是多少？",
    "72 立方厘米|24 平方厘米|13 厘米",
    0,
    "6 × 4 = 24，每层 24 个。3 层有 72 个，体积用立方厘米表示。",
  ],
]);
unit("grade5", "英语", "上册", [
  [
    "What does she look like? · 外貌",
    "问外貌用 What does ... look like? 描述高矮用 is，描述头发等身体特征用 has。",
    "She is tall. She has long hair. 第一句说她个子高，第二句说她有长头发。",
    "She ____ short black hair.",
    "is|has|have",
    1,
    "主语是 she，表示拥有用 has。short black hair 是黑色短发。",
  ],
  [
    "What would you like? · 礼貌点餐",
    "would like 表示想要。回答时可以把 I would 缩写成 I’d，句末加 please 表示礼貌。",
    "What would you like? I’d like some rice, please. 注意 rice 一般用 some 表示一些。",
    "想要一些牛奶，怎样回答？",
    "I’m milk.|I like cats.|I’d like some milk, please.",
    2,
    "I’d like 表达此刻的需求，some milk 是一些牛奶。I like 表示平时喜欢。",
  ],
]);
unit("grade5", "英语", "下册", [
  [
    "We’re going to read stories · 计划",
    "be going to 加动词原形，表示打算做某事。先看主语，I 配 am，he 或 she 配 is，we 配 are。",
    "We are going to read a story. 换成一个人来讲，She is going to read a story.",
    "They ____ going to make a kite.",
    "are|is|am",
    0,
    "They 表示他们，搭配 are。going to 后的 make 保持原形。",
  ],
  [
    "When’s your birthday? · 日期",
    "问生日用 When’s your birthday? 只说月份用 in，说到具体某天用 on。日期中的几号用序数词。",
    "My birthday is in May. 说得更具体，My birthday is on the fifth of May.",
    "My birthday is ____ the first of June.",
    "in|on|at",
    1,
    "the first of June 是六月一日，具体某一天前面用 on。",
  ],
]);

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
  ];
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
      if (typeof wx === "undefined") alert(title);
      else wx.showToast({ title, icon: "none" });
      return false;
    }
  }
  const pet = (p) => pets.find((t) => t.id === read("pet-" + p, "")) || pets[0];
  const choose = (p, id) =>
    pets.some((t) => t.id === id) && save("pet-" + p, id);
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
    };
    save("errors-v1-" + p, [item, ...rows.filter((r) => r !== old)]);
  }
  function retry(p, q, index, day) {
    if (index !== q.answer) return miss(p, q, q.options[index], day);
    save(
      "errors-v1-" + p,
      entries(p).map((r) =>
        r.stem === q.stem && r.subject === q.subject
          ? { ...r, mastered: true }
          : r,
      ),
    );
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
        subject: "数数",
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
        subject: "拼音",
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
      if (first && s.chips.every((c, i) => c.on === i < 3)) return;
      choice = first
        ? s.chips
            .filter((c) => c.on)
            .map((c) => c.text)
            .join("、") || "未勾选"
        : v;
    } else return;
    const picked = String(choice ?? q.options[Number(v)]);
    if (picked !== q.options[q.answer]) miss(p, q, picked, day);
  }
  function list(profile, mode, term, subject, mastered) {
    return mode === "errors"
      ? entries(profile).filter((q) => q.mastered === mastered)
      : Chapters.filter(
          (q) =>
            q.profile === profile && q.term === term && q.subject === subject,
        );
  }
  return {
    pets,
    pet,
    choose,
    entries,
    miss,
    retry,
    capture,
    list,
    platform,
    subjects,
  };
})();
if (typeof module !== "undefined") module.exports = Companion;
