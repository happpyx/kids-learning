const English = (() => {
  const library = {};
  function bank(profile, rows) {
    library[profile] = rows
      .trim()
      .split("\n")
      .map((row) => {
        const [title, words, ...lines] = row.split("|");
        return {
          title,
          words: words.split(" ").map((pair) => {
            const [word, zh, pic] = pair.split("/");
            return { word, zh, pic: pic || "", sound: "w-" + word };
          }),
          lines: lines.map((pair, i) => {
            const [en, zh] = pair.split("/");
            return {
              en,
              zh,
              sound:
                "s-" +
                Array.from(en)
                  .reduce(
                    (h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0,
                    2166136261,
                  )
                  .toString(36),
            };
          }),
        };
      });
  }
  bank(
    "preschool",
    `
水果篮|apple/苹果/🍎 banana/香蕉/🍌 orange/橙子/🍊|An apple for me./给我一个苹果。|A banana for you./给你一根香蕉。|An orange for us./给我们一个橙子。|Let's share!/我们一起分享吧！
小动物|cat/猫/🐱 dog/狗/🐶 rabbit/兔子/🐰|A cat says meow./小猫喵喵叫。|A dog says woof./小狗汪汪叫。|A rabbit can hop./兔子会蹦跳。|Hop with me!/跟我一起跳吧！
彩色气球|red/红色/🔴 blue/蓝色/🔵 yellow/黄色/🟡|Red, red, a red ball./红色，红色，一个红球。|Blue, blue, a blue kite./蓝色，蓝色，一只蓝风筝。|Yellow, yellow, a yellow sun./黄色，黄色，一个黄太阳。|What colour do you like?/你喜欢什么颜色？
五官游戏|eye/眼睛/👁️ ear/耳朵/👂 nose/鼻子/👃|Close one eye./闭上一只眼睛。|Touch your ear./摸摸耳朵。|Point to your nose./指指鼻子。|Now smile!/现在笑一笑！
数星星|one/一/1️⃣ two/二/2️⃣ three/三/3️⃣|One little star./一颗小星星。|Two little stars./两颗小星星。|Three little stars./三颗小星星。|Let's count again!/再数一遍吧！
早餐时间|milk/牛奶/🥛 bread/面包/🍞 egg/鸡蛋/🥚|Good morning!/早上好！|Here is your milk./这是你的牛奶。|Here is some bread./这里有些面包。|Would you like an egg?/你想要一个鸡蛋吗？
玩具屋|ball/球/⚽ bear/熊/🧸 car/汽车/🚗|Roll the ball./滚一滚球。|Hug the bear./抱抱小熊。|Push the car./推推小车。|Well done!/做得好！
天空朋友|sun/太阳/☀️ moon/月亮/🌙 star/星星/⭐|Hello, sun!/太阳好！|Hello, moon!/月亮好！|Hello, little star!/小星星好！|Good night, sky./天空晚安。
池塘边|fish/鱼/🐟 frog/青蛙/🐸 duck/鸭子/🦆|A fish can swim./鱼会游泳。|A frog can jump./青蛙会跳。|A duck can walk./鸭子会走。|Can you jump?/你会跳吗？
穿衣服|hat/帽子/🧢 shoe/鞋/👟 coat/外套/🧥|Where is my hat?/我的帽子在哪里？|Here is my coat./我的外套在这里。|I see one shoe./我看到了一只鞋。|Where is the other one?/另一只在哪里？
小小花园|tree/树/🌳 flower/花/🌸 leaf/叶子/🍃|Look at the tree./看看那棵树。|Look at the flower./看看那朵花。|A leaf is falling./一片叶子落下来了。|Catch it!/接住它！
出发啦|bus/公交车/🚌 train/火车/🚂 bike/自行车/🚲|Here comes the bus./公交车来了。|Here comes the train./火车来了。|I ride my bike./我骑自行车。|Off we go!/我们出发啦！
动物园|lion/狮子/🦁 monkey/猴子/🐵 panda/熊猫/🐼|The lion is big./狮子很大。|The monkey is funny./猴子很有趣。|The panda is cute./熊猫很可爱。|I like them all!/我都喜欢！
甜蜜野餐|cake/蛋糕/🍰 grape/葡萄/🍇 pear/梨/🍐|An ant is on my cake!/我的蛋糕上有只蚂蚁！|It walks to a grape./它朝一颗葡萄走去。|It hides under a pear./它躲在梨下面。|Bye, little ant!/小蚂蚁再见！
`,
  );
  bank(
    "grade3",
    `
初次见面|hello/你好 name/名字 friend/朋友 nice/美好的 meet/见面|Hello, my name is Lily./你好，我叫莉莉。|What is your name?/你叫什么名字？|I'm Ben, and this is my friend Sam./我叫本，这是我的朋友萨姆。|Nice to meet you both!/很高兴见到你们两位！
我的书包|bag/书包 book/书 ruler/尺子 pencil/铅笔 pen/钢笔|Open your bag, please./请打开你的书包。|I have a book and a ruler./我有一本书和一把尺子。|Is this your pencil?/这是你的铅笔吗？|No, I only have a pen./不是，我只有一支钢笔。
家庭相册|family/家庭 father/父亲 mother/母亲 sister/姐妹 brother/兄弟|Look at my family photo./看我的全家福。|My father and mother are here./我爸爸妈妈在这里。|Is this your sister?/这是你姐姐吗？|Yes, and that boy is my brother./是的，那个男孩是我弟弟。
颜色画室|green/绿色 white/白色 black/黑色 pink/粉色 brown/棕色|My little house is pink./我的小房子是粉色的。|The door is brown and the grass is green./门是棕色的，草是绿色的。|I draw a white cloud./我画了一朵白云。|Can you see the black cat?/你能看到那只黑猫吗？
生日派对|four/四 five/五 six/六 seven/七 eight/八|Four friends bring five balloons./四位朋友带来了五个气球。|I put six cups on the table./我在桌上放了六个杯子。|Are you seven today?/你今天七岁了吗？|No, I'm eight today!/不，我今天八岁了！
动物朋友|bird/鸟 elephant/大象 tiger/老虎 tail/尾巴 long/长的|The bird is in a tree./小鸟在树上。|An elephant walks by./一头大象走过。|Look at the tiger!/快看那只老虎！|It has a long tail./它有一条长尾巴。
动一动|head/头 hand/手 foot/脚 mouth/嘴 touch/触摸|Touch your head./摸摸你的头。|Put one hand on your foot./把一只手放在脚上。|Open your mouth and say hello./张开嘴说你好。|Now it's your turn./现在轮到你了。
午餐时间|rice/米饭 meat/肉 water/水 juice/果汁 hungry/饥饿的|I'm hungry. What's for lunch?/我饿了，午饭吃什么？|We have rice and meat./我们有米饭和肉。|Water or juice?/喝水还是果汁？|Some water, please./请给我一些水。
天气预报|sunny/晴朗的 rainy/下雨的 windy/有风的 hot/热的 cold/冷的|Is it sunny and hot today?/今天晴朗又炎热吗？|No, it's rainy and cold./不，今天下雨又冷。|Is it windy, too?/也刮风吗？|Yes, put on your coat./是的，穿上外套吧。
去学校|school/学校 walk/步行 bus/公交车 bike/自行车 home/家|My school is near my home./我的学校离家很近。|I walk to school with May./我和梅走路去上学。|Tom goes by bus./汤姆坐公交车去。|His sister rides a bike./他姐姐骑自行车。
职业猜猜看|teacher/老师 doctor/医生 nurse/护士 farmer/农民 driver/司机|Is your father a teacher?/你爸爸是老师吗？|No, he's a farmer. My uncle is a driver./不，他是农民。我叔叔是司机。|Is your mother a doctor?/你妈妈是医生吗？|She's a nurse at the hospital./她是医院里的护士。
几点啦|time/时间 morning/早晨 night/夜晚 nine/九 ten/十|What time is it in the morning?/现在是早上几点？|It's nine. Let's read./九点了，我们读书吧。|At ten we play outside./十点我们去外面玩。|At night we look at the stars./晚上我们看星星。
放风筝|kite/风筝 sky/天空 fly/飞 play/玩 park/公园|Let's play in the park./我们去公园玩吧。|I have a new kite./我有一只新风筝。|Can it fly high?/它能飞得很高吗？|Look up at the sky!/抬头看看天空！
收拾房间|box/盒子 chair/椅子 desk/书桌 toy/玩具 ball/球|My toy is under the desk./我的玩具在书桌下面。|My ball is on the chair./我的球在椅子上。|Where is the big box?/大盒子在哪里？|Put them in the box, please./请把它们放进盒子里。
`,
  );
  bank(
    "grade5",
    `
新同学|tall/高的 short/短的 straight/直的 curly/卷曲的 hair/头发 friendly/友好的|Our new classmate is tall and friendly./我们的新同学个子高，很友好。|Does she have short, curly hair?/她留着短卷发吗？|No, her hair is long and straight./不是，她留着长直发。|Let's invite her to our game./我们邀请她一起玩吧。
餐厅点餐|hamburger/汉堡 sandwich/三明治 potato/土豆 tomato/西红柿 soup/汤 lunch/午餐|What would you like for lunch?/午餐你想吃什么？|A hamburger and some tomato soup, please./请给我一个汉堡和一些番茄汤。|Would you like a potato sandwich, too?/还想要一份土豆三明治吗？|No, thank you. That's enough./不了，谢谢。这就够了。
借用文具|borrow/借入 dictionary/词典 eraser/橡皮 marker/记号笔 return/归还 lesson/课|May I borrow your dictionary for this lesson?/这节课我可以借你的词典吗？|Sure. Do you need a marker or an eraser?/当然。你需要记号笔或者橡皮吗？|Just the dictionary, thank you./只需要词典，谢谢。|Please return it before lunch./请在午餐前归还。
照顾小宠物|pet/宠物 kitten/小猫 feed/喂养 clean/清洁 cage/笼子 careful/小心的|Can I have a pet kitten?/我可以养一只小猫吗？|Will you feed it and clean its bed?/你会喂它并清理它的小窝吗？|Yes. I'll be careful with it./会的，我会小心照顾它。|A kitten needs space to play, not a small cage./小猫需要玩耍的空间，不能待在小笼子里。
日常作息|early/早的 breakfast/早餐 usually/通常 exercise/锻炼 before/在…之前 after/在…之后|I usually get up early./我通常起得很早。|I exercise before breakfast./我在早餐前锻炼。|What do you do after breakfast?/早餐后你做什么？|I pack my bag and leave for school./我收好书包，出发去学校。
一起做家务|parent/父亲或母亲 kitchen/厨房 sweep/打扫 floor/地板 wash/清洗 dish/盘子|How can I help in the kitchen?/我能在厨房帮什么忙？|Please wash this dish first./请先洗这个盘子。|Then I'll sweep the floor./然后我来扫地。|Every parent needs a little help sometimes./每位家长有时都需要一点帮助。
兴趣小组|hobby/爱好 collect/收集 stamp/邮票 picture/图画 dance/跳舞 music/音乐|What's your favourite hobby?/你最喜欢的爱好是什么？|I collect stamps. Each stamp has a picture./我收集邮票。每张邮票都有一幅图。|I love music and I often dance after school./我喜欢音乐，放学后经常跳舞。|Let's share our hobbies on Friday./我们周五一起分享爱好吧。
图书馆规则|library/图书馆 sign/标志 quiet/安静的 noise/噪声 mean/意思是 rule/规则|What does this sign mean?/这个标志是什么意思？|It means we must keep quiet in the library./它表示我们必须在图书馆保持安静。|Why is that rule important?/这条规则为什么很重要？|Too much noise makes reading difficult./太吵会让人难以阅读。
小小研究员|research/研究 report/报告 group/小组 information/信息 question/问题 plan/计划|Our group has a question about birds./我们小组有一个关于鸟的问题。|What's your research plan?/你们的研究计划是什么？|We'll look for information in books./我们会在书中寻找信息。|Then we'll write a report together./然后我们会一起写一份报告。
制作风筝|paper/纸 string/细绳 first/首先 next/接着 draw/画 finally/最后|First, draw a bird on the paper./首先在纸上画一只鸟。|Next, cut it out with help from an adult./接着请大人帮忙把它剪下来。|Tie a long string to the kite./在风筝上系一根长绳。|Finally, take it outside and try it./最后拿到外面试一试。
生日邀请|birthday/生日 month/月 party/聚会 invitation/邀请 Sunday/星期日 May/五月|My birthday is next month, on the fifth of May./我的生日在下个月，五月五日。|Are you having a party on Sunday?/你要在周日办聚会吗？|Yes, here's your invitation./是的，给你邀请函。|Thank you! I'll bring a card./谢谢！我会带一张贺卡。
街头问路|street/街道 museum/博物馆 straight/笔直地 corner/拐角 beside/在…旁边 right/右边|Excuse me, where is the museum?/打扰一下，博物馆在哪里？|Go straight down this street./沿这条街一直走。|Turn right at the corner./在拐角处右转。|It's beside the bank. You can't miss it./就在银行旁边，你一定能看到。
运动会|race/赛跑 second/第二 third/第三 winner/获胜者 fast/快的 proud/自豪的|Who was the winner of the race?/谁赢得了比赛？|Helen was very fast. She came first./海伦速度很快，她得了第一。|Ben was second and I was third./本第二，我第三。|Our teacher was proud of us all./老师为我们所有人感到自豪。
周末旅行|yesterday/昨天 visited/参观过 village/村庄 mountain/山 river/河流 photo/照片|Yesterday we visited a small village./昨天我们参观了一个小村庄。|There was a river near the mountain./山边有一条河。|I took a photo from the bridge./我在桥上拍了一张照片。|What a wonderful trip it was!/真是一次美好的旅行！
`,
  );
  function today(profile, day) {
    const days = Math.floor(Date.parse(day + "T00:00:00Z") / 86400000);
    return (
      ((days % library[profile].length) + library[profile].length) %
      library[profile].length
    );
  }
  function shuffle(list) {
    const a = list.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[j], a[i]] = [a[i], a[j]];
    }
    return a;
  }
  function lesson(profile, day, mode, render, audio, onMiss, initial, journal) {
    const stage = (
      typeof module === "undefined" ? Daily : require("./daily")
    ).level(profile, day);
    const topics = library[stage];
    const s = {
      mode,
      profile,
      day,
      young: stage === "preschool",
      index: topics[initial] ? Number(initial) : today(stage, day),
      titles: topics.map((t) => t.title),
      pos: 0,
      score: 0,
      rate: 1,
      repeat: 0,
      finished: [],
      translate: true,
      playing: false,
      heard: false,
      result: null,
      error: "",
      done: false,
      typed: "",
      mistakes: [],
      answers: [],
      single: false,
      mask: false,
      heardLines: [],
    };
    let token = 0,
      gap,
      order,
      active = true;
    function setTopic(i) {
      s.index = i;
      s.topic = topics[i];
      s.pos = 0;
      s.heardLines = [];
      s.heard = false;
      s.done = s.finished.length > 0;
      s.error = "";
      order = s.topic.words.slice();
    }
    setTopic(s.index);
    const key =
      "speech-draft-" +
      profile +
      "-" +
      stage +
      "-" +
      mode +
      "-" +
      (initial ?? "daily");
    const draft = journal?.read(key, null);
    const fields = [
      "mode",
      "pos",
      "heard",
      "typed",
      "result",
      "answers",
      "score",
      "mistakes",
      "finished",
      "heardLines",
      "done",
      "rate",
      "repeat",
      "mask",
      "translate",
      "single",
    ];
    let committed = false;
    if (
      draft &&
      topics[draft.index] &&
      (draft.day === day || initial != null)
    ) {
      const topic = topics[draft.index];
      const sorted = draft.order?.map((word) =>
        topic.words.find((w) => w.word === word),
      );
      if (
        sorted?.length === topic.words.length &&
        sorted.every(Boolean) &&
        new Set(sorted).size === sorted.length &&
        Number.isInteger(draft.pos) &&
        draft.pos >= 0 &&
        draft.pos < (mode === "ear" ? topic.lines.length : sorted.length)
      ) {
        setTopic(draft.index);
        order = sorted;
        for (const k of fields) if (k in draft) s[k] = draft[k];
        s.answers = s.answers.map((a, i) => ({ ...a, ...order[i] }));
      }
    }
    function checkpoint() {
      if (!journal || committed || !active) return;
      const state = { day, index: s.index, order: order.map((x) => x.word) };
      for (const k of fields) state[k] = s[k];
      journal.save(key, state);
    }
    function update() {
      s.item = order[s.pos] || null;
      s.line = s.topic.lines[s.pos] || null;
      s.example =
        s.mode === "read"
          ? s.topic.lines.find((l) =>
              l.en
                .toLowerCase()
                .split(/[^a-z]+/)
                .includes(s.item.word.toLowerCase()),
            ) || null
          : null;
      s.progress =
        s.mode === "ear"
          ? s.heardLines.length
          : s.mode === "summary"
            ? order.length
            : s.pos + Number(s.mode === "test" ? !!s.result : s.heard);
      s.total = s.mode === "ear" ? s.topic.lines.length : order.length;
      s.last = s.pos === s.total - 1;
      if (active) {
        checkpoint();
        render(s);
      }
    }
    function stop() {
      token++;
      clearTimeout(gap);
      s.playing = false;
      audio.stop();
    }
    function play() {
      stop();
      const n = token,
        ear = s.mode === "ear";
      s.error = "";
      s.playing = true;
      update();
      audio.play(
        (ear ? s.line : s.item).sound,
        s.rate,
        () => {
          if (n !== token || !active) return;
          if (!ear) {
            s.playing = false;
            s.heard = true;
            update();
            return;
          }
          if (!s.heardLines.includes(s.pos)) s.heardLines.push(s.pos);
          if (
            s.heardLines.length === s.total &&
            !s.finished.includes(s.topic.title)
          )
            s.finished.push(s.topic.title);
          s.done = s.finished.length > 0;
          if (s.last && !s.repeat && !s.single) {
            s.playing = false;
            update();
            return;
          }
          update();
          gap = setTimeout(() => {
            if (n === token) {
              if (s.single) return play();
              if (s.last && s.repeat === 2)
                setTopic((s.index + 1) % topics.length);
              else s.pos = (s.pos + 1) % s.total;
              play();
            }
          }, 650);
        },
        () => {
          if (n === token && active) {
            s.error = "声音加载失败，请检查网络后点播放重试。";
            s.playing = false;
            update();
          }
        },
      );
    }
    function act(a, v) {
      if (!active) return;
      if (
        a === "replay" &&
        s.mode === "summary" &&
        s.answers.some((t) => t.sound === v)
      ) {
        stop();
        const n = token;
        audio.play(
          v,
          s.rate,
          () => {},
          () => {
            if (n === token) {
              s.error = "请检查网络后重试";
              update();
            }
          },
        );
        return;
      }
      if (a === "play") {
        if (s.playing) {
          stop();
          update();
        } else {
          if (
            s.mode === "ear" &&
            !s.single &&
            s.last &&
            s.heardLines.length === s.total
          )
            s.pos = 0;
          play();
        }
        return;
      }
      if (a === "speed") {
        s.rate = s.rate === 1 ? 0.75 : 1;
        if (s.playing) return play();
      }
      if (a === "single") s.single = !s.single;
      if (a === "mask") s.mask = !s.mask;
      if (a === "example" && s.example) {
        stop();
        const n = token;
        s.playing = true;
        update();
        const finish = (error) => {
          if (n !== token || !active) return;
          s.error = error;
          s.playing = false;
          update();
        };
        audio.play(
          s.example.sound,
          s.rate,
          () => finish(""),
          () => finish("请重试例句播放"),
        );
        return;
      }
      if (a === "repeat") {
        s.single = false;
        s.repeat = (s.repeat + 1) % 3;
      }
      if (a === "track" && s.mode === "read") {
        stop();
        setTopic((s.index + Number(v) + topics.length) % topics.length);
        return play();
      }
      if (a === "translate") s.translate = !s.translate;
      if (a === "line" && s.mode === "ear") {
        s.pos = Number(v);
        return play();
      }
      if (a === "track" && s.mode === "ear") {
        stop();
        setTopic((s.index + Number(v) + topics.length) % topics.length);
        return play();
      }
      if (a === "next" && ["test", "read"].includes(s.mode)) {
        if (!s.heard || (s.mode === "test" && !s.result)) return;
        stop();
        s.result = null;
        s.typed = "";
        s.heard = false;
        if (s.last) {
          if (s.mode === "test") {
            s.mode = "summary";
            s.done = true;
            update();
            return;
          }
          order = shuffle(order);
          s.mode = "test";
          s.pos = 0;
        } else s.pos++;
        return play();
      }
      if (a === "skip" && s.mode === "test" && s.heard && !s.result)
        return act("answer", "未作答");
      if (a === "answer" && s.mode === "test" && s.heard && !s.result) {
        const w = s.item,
          pick = String(v || "")
            .trim()
            .toLowerCase();
        if (!pick) {
          s.error = "先写下听到的单词。";
          update();
          return;
        }
        stop();
        s.error = "";
        const ok = pick === w.word.toLowerCase();
        const chosen = order.find((t) => t.word.toLowerCase() === pick);
        s.result = {
          ok,
          choice: s.young && chosen ? chosen.pic : pick,
          spelling: w.word.split("").join(" · "),
        };
        const diff = [...w.word.toLowerCase()].findIndex(
          (c, i) => pick[i] !== c,
        );
        s.result.tip =
          ok || s.young || pick === "未作答"
            ? ""
            : diff === -1
              ? "末尾多写了 " + pick.slice(w.word.length) + "。"
              : "看看第 " +
                (diff + 1) +
                " 个字母，应该是 " +
                w.word[diff] +
                "。";
        s.answers.push({ ...w, ...s.result });
        journal?.trace(
          profile,
          day,
          { subject: "英语", topic: s.topic.title },
          ok,
          "首次",
        );
        if (ok) s.score++;
        else {
          s.mistakes.push(w);
          const options = shuffle([
            w,
            ...shuffle(order.filter((t) => t !== w)).slice(0, 2),
          ]);
          onMiss(
            {
              subject: "英语",
              topic: s.young ? "听音选图" : "单词听写",
              sound: w.sound,
              stem: "听音复习 · " + w.zh,
              options: options.map((t) => (s.young ? t.pic : t.word)),
              answer: options.indexOf(w),
              why:
                w.word +
                " 是“" +
                w.zh +
                "”。拼写顺序为 " +
                s.result.spelling +
                "。",
            },
            s.result.choice,
          );
        }
      }
      update();
    }
    function record() {
      if (!s.done) return null;
      const ear = s.mode === "ear";
      return {
        type: ear ? "study" : "dictation",
        title:
          (ear ? "英语磨耳朵 · " : s.young ? "听音选图 · " : "听写 · ") +
          (ear
            ? s.finished[0] +
              (s.finished.length > 1 ? "等 " + s.finished.length + " 组" : "")
            : s.topic.title) +
          (ear ? "" : " · " + s.score + "/" + s.total),
      };
    }
    return {
      s,
      act,
      update,
      record,
      checkpoint,
      commit() {
        committed = true;
        journal?.save(key, null);
      },
      pause() {
        stop();
        update();
      },
      destroy() {
        active = false;
        stop();
      },
    };
  }
  // Related conversation practice, not a word-for-word textbook recording.
  function related(q) {
    if (q.subject !== "英语" || !q.clip) return null;
    const groups = {
      "3ae": [0, 0, 4, null, 2, 2, 5, 1, null, 6, 5, 4],
      "3be": [0, 0, 3, 5, 1, 12, 11, 8, 8, 10, 10, 9],
      "5ae": [0, 1, 1, 2, 3, null, 4, 5, 6, 7, null, null],
      "5be": [null, 8, 9, 7, 10, null, 11, 11, 0, null, 12, 13],
    };
    const i = groups[q.clip.slice(0, 3)]?.[Number(q.clip.slice(3)) - 1];
    return i == null ? null : { index: i, title: library[q.profile][i].title };
  }
  return { library, today, lesson, related };
})();
if (typeof module !== "undefined") module.exports = English;
