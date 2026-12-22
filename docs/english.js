const English = (() => {
  const library = {};
  function bank(profile, rows) {
    library[profile] = (library[profile] || []).concat(
      rows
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
        }),
    );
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
一起做家务|parent/父亲或母亲 kitchen/厨房 sweep/扫地 floor/地板 wash/清洗 dish/盘子|How can I help in the kitchen?/我能在厨房帮什么忙？|Please wash this dish first./请先洗这个盘子。|Then I'll sweep the floor./然后我来扫地。|Every parent needs a little help sometimes./每位家长有时都需要一点帮助。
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
  bank(
    "grade3",
    `
上册 U1 · 问好|hello/你好 good/好的 morning/早晨 friend/朋友 goodbye/再见|Hello, my friend!/你好，我的朋友！|Good morning, Ben!/早上好，本！|Goodbye, see you soon!/再见，回头见！
上册 U2 · 自我介绍|name/名字 my/我的 your/你的 what/什么 nice/高兴的|What is your name?/你叫什么名字？|My name is May./我叫梅。|Nice to meet you!/很高兴见到你！
上册 U3 · 年龄|how/怎样 old/年纪大的 eight/八 nine/九 years/年|How old are you?/你几岁了？|I am eight years old./我八岁。|My friend is nine./我的朋友九岁。
上册 U4 · 衣物|shirt/衬衫 coat/外套 dress/连衣裙 look/看 blue/蓝色|Look at my blue shirt./看我的蓝衬衫。|Is this your coat?/这是你的外套吗？|I like that dress./我喜欢那条连衣裙。
上册 U5 · 家人|family/家庭 father/爸爸 mother/妈妈 sister/姐妹 brother/兄弟|This is my family./这是我的家人。|My father and mother are here./爸爸妈妈在这儿。|I have a sister and a brother./我有一个姐妹和一个兄弟。
上册 U6 · 他是谁|who/谁 he/他 she/她 uncle/叔叔 aunt/阿姨|Who is he?/他是谁？|He is my uncle./他是我叔叔。|Is she your aunt?/她是你阿姨吗？
上册 U7 · 动物|dog/狗 cat/猫 duck/鸭子 cow/奶牛 pig/猪|Is it a dog or a cat?/它是狗还是猫？|A duck can swim./鸭子会游泳。|I see a cow and a pig./我看见一头奶牛和一头猪。
上册 U8 · 身边物品|this/这个 that/那个 book/书 pen/钢笔 bag/包|What is this?/这是什么？|That is a book./那是一本书。|My pen is in my bag./钢笔在包里。
上册 U9 · 五官|mouth/嘴 eye/眼睛 ear/耳朵 nose/鼻子 face/脸|Draw a face with a big mouth./画一张有大嘴巴的脸。|Draw one eye and one ear./画一只眼睛和一只耳朵。|Where is the nose?/鼻子在哪里？
上册 U10 · 听指令|touch/触摸 head/头 hand/手 foot/脚 leg/腿|Touch your head./摸摸你的头。|Show me your hand./把手伸给我看。|Lift your leg and point to your foot./抬腿并指向你的脚。
上册 U11 · 表达喜欢|like/喜欢 bird/小鸟 fish/鱼 rabbit/兔子 monkey/猴子|I like the little bird./我喜欢那只小鸟。|Can you see the fish?/你能看见鱼吗？|The rabbit and the monkey are friends./兔子和猴子是朋友。
上册 U12 · 生日|happy/快乐的 birthday/生日 cake/蛋糕 gift/礼物 thank/感谢|Happy birthday, Tom!/汤姆，生日快乐！|Here is your cake./这是你的蛋糕。|Thank you for the gift./谢谢你的礼物。
下册 U1 · 问候|fine/很好 thanks/谢谢 you/你 are/是（与you搭配） today/今天|How are you today?/你今天好吗？|I am fine, thanks./我很好，谢谢。|And you?/你呢？
下册 U2 · 确认身份|yes/是 no/不 girl/女孩 boy/男孩 new/新的|Are you the new girl?/你是新来的女孩吗？|Yes, I am./是的，我是。|No, that boy is not Tom./不，那个男孩不是汤姆。
下册 U3 · 气球颜色|colour/颜色 balloon/气球 red/红色 green/绿色 yellow/黄色|What colour is the balloon?/气球是什么颜色？|It is red and yellow./它是红黄相间的。|I want a green one./我想要绿色的。
下册 U4 · 大小长短|big/大的 small/小的 long/长的 short/短的 elephant/大象|The elephant is big./大象很大。|It has a long nose./它有长长的鼻子。|The mouse is small with short legs./老鼠很小，腿很短。
下册 U5 · 数文具|many/许多 pens/钢笔（复数） two/二 three/三 five/五|How many pens are there?/有多少支钢笔？|Two here and three there./这里两支，那里三支。|That makes five./一共五支。
下册 U6 · 拥有|have/有 kite/风筝 ball/球 bike/自行车 toy/玩具|Do you have a kite?/你有风筝吗？|I have a toy bike./我有一辆玩具自行车。|Here is a ball for you./送你一个球。
下册 U7 · 时间|time/时间 clock/钟 seven/七 lunch/午饭 bed/床|What time is it by the clock?/钟上显示几点？|It is seven in the morning./现在是早上七点。|After lunch I go to bed for a nap./午饭后我上床午睡。
下册 U8 · 晴天|sunny/晴朗的 day/天 warm/温暖的 park/公园 play/玩|I like a sunny day./我喜欢晴天。|It is warm outside./外面很暖和。|Let us play in the park./我们去公园玩吧。
下册 U9 · 天气|weather/天气 rainy/下雨的 windy/有风的 cold/寒冷的 cloudy/多云的|What is the weather like?/天气怎么样？|It is cold and windy./天冷，风也大。|It is cloudy now and may be rainy later./现在多云，稍后可能有雨。
下册 U10 · 农场|farmer/农民 farm/农场 teacher/老师 doctor/医生 nurse/护士|Is he a farmer on this farm?/他是这个农场的农民吗？|No, he is a teacher./不，他是老师。|A doctor and a nurse are here./一名医生和一名护士在这里。
下册 U11 · 职业|driver/司机 cook/厨师 pupil/小学生 worker/工人 job/工作|What is his job?/他的工作是什么？|He is a driver and she is a cook./他是司机，她是厨师。|The worker helps the pupil./工人帮助了小学生。
下册 U12 · 出行|school/学校 bus/公交车 car/汽车 train/火车 walk/步行|I go to school by bus./我乘公交车上学。|Do you travel by car or by train?/你乘汽车还是火车旅行？|We often walk home./我们常步行回家。
`,
  );
  bank(
    "grade5",
    `
上册 U1 · 人物外貌|tall/高的 short/短的 hair/头发 curly/卷曲的 straight/直的 young/年轻的|The young woman is tall./那位年轻女士个子高。|She has short curly hair./她留着短卷发。|My hair is straight./我的头发是直的。
上册 U2 · 点餐|hamburger/汉堡 sandwich/三明治 juice/果汁 milk/牛奶 please/请 hungry/饥饿的|I am hungry after school./放学后我饿了。|A hamburger and a sandwich, please./请给我一个汉堡和一个三明治。|Would you like milk or juice?/你想喝牛奶还是果汁？
上册 U3 · 餐桌问答|rice/米饭 soup/汤 vegetables/蔬菜 chicken/鸡肉 want/想要 some/一些|Do you want some rice?/你想要些米饭吗？|I would like chicken and vegetables./我想吃鸡肉和蔬菜。|The soup is hot./汤很烫。
上册 U4 · 借用物品|use/使用 pencil/铅笔 ruler/尺子 eraser/橡皮 borrow/借入 sure/当然|Can I use your pencil and ruler?/我可以用你的铅笔和尺子吗？|May I borrow an eraser too?/我还可以借块橡皮吗？|Sure, here you are./当然，给你。
上册 U5 · 养宠物|pet/宠物 rabbit/兔子 cage/笼子 feed/喂养 water/水 clean/打扫|Can I have a pet rabbit?/我能养只宠物兔吗？|I will feed it and give it water./我会喂它并给它水。|I will clean the cage every day./我会每天清理笼子。
上册 U6 · 挑选物品|which/哪一个 one/一个 thick/厚的 thin/薄的 cheap/便宜的 expensive/昂贵的|Which one do you want?/你想要哪一个？|The thick book is expensive./厚的那本书很贵。|The thin one is cheap./薄的那本便宜。
上册 U7 · 作息|early/早 breakfast/早餐 usually/通常 wake/醒来 brush/刷 teeth/牙齿|I usually wake up early./我通常醒得早。|I brush my teeth at seven./我七点刷牙。|Then I have breakfast./然后我吃早餐。
上册 U8 · 家务|parents/父母 help/帮助 wash/洗 clothes/衣服 sweep/扫地 floor/地板|I help my parents at home./我在家帮助父母。|I wash my clothes./我自己洗衣服。|I also sweep the floor./我也扫地。
上册 U9 · 爱好|hobby/爱好 reading/阅读 drawing/画画 collecting/收集 stamps/邮票 swimming/游泳|My hobby is reading./我的爱好是阅读。|I like drawing and swimming too./我也喜欢画画和游泳。|My brother likes collecting stamps./我的弟弟喜欢集邮。
上册 U10 · 公共标志|sign/标志 mean/意思是 quiet/安静的 noise/噪声 library/图书馆 rule/规则|What does this sign mean?/这个标志是什么意思？|Keep quiet in the library./在图书馆要保持安静。|The rule is simple. Make no noise./规则很简单，不要制造噪声。
上册 U11 · 道歉|sorry/对不起 late/迟到的 angry/生气的 sad/难过的 mistake/错误 again/再次|I am sorry I am late./对不起，我迟到了。|Are you angry or sad?/你生气了还是难过了？|I will not make that mistake again./我不会再犯那个错误了。
上册 U12 · 春节|spring/春天 festival/节日 lantern/灯笼 dinner/晚餐 family/家人 together/一起|We love the Spring Festival./我们喜欢春节。|Our family has dinner together./我们一家人一起吃晚饭。|I made a red lantern./我做了一个红灯笼。
下册 U1 · 制订计划|going/将要 read/读 stories/故事 listen/听 write/写 tomorrow/明天|We are going to read stories tomorrow./我们明天打算读故事。|Please listen to the story./请听这个故事。|Then write a new ending./然后写一个新结局。
下册 U2 · 研究调查|research/研究 plan/计划 group/小组 information/信息 report/报告 find/找到|Our group has a research plan./我们小组有个研究计划。|We will find information about trees./我们会查找有关树木的信息。|Then we will write a report./接着我们会写报告。
下册 U3 · 制作风筝|kite/风筝 paper/纸 cut/剪 draw/画 string/细绳 glue/胶水|Draw a kite on the paper./在纸上画一个风筝。|Cut it out and use some glue./把它剪下来，再用些胶水。|Tie a strong string to it./给它系一根结实的线。
下册 U4 · 公共规则|talk/交谈 here/这里 eat/吃 drink/喝 throw/扔 rubbish/垃圾|Please do not talk here./这里请勿交谈。|Do not eat or drink on the bus./公交车上请勿饮食。|Never throw rubbish on the ground./不要乱扔垃圾。
下册 U5 · 生日日期|birthday/生日 when/什么时候 date/日期 month/月 May/五月 June/六月|When is your birthday?/你的生日是什么时候？|The date is the first of May./日期是五月一日。|June is the next month./六月是下一个月。
下册 U6 · 制作贺卡|card/卡片 beautiful/美丽的 mother/妈妈 flower/花 smile/微笑 make/制作|I will make a beautiful card for my mother./我会为妈妈做一张漂亮的卡片。|I will draw a flower on it./我会在上面画一朵花。|It will make her smile./这会让她微笑。
下册 U7 · 附近地点|near/在附近 post/邮政 office/办公室 school/学校 bank/银行 shop/商店|There is a post office near my school./学校附近有一家邮局。|The bank is on the left./银行在左边。|A small shop is on the right./一家小店在右边。
下册 U8 · 指路|way/路 left/左边 right/右边 turn/转弯 straight/笔直地 cross/穿过|Can you show me the way?/你能给我指路吗？|Go straight and turn left./直走然后左转。|Cross the street and turn right./过街后右转。
下册 U9 · 人物性格|kind/友善的 children/孩子们 friendly/友好的 smart/聪明的 active/活跃的 helpful/乐于助人的|She is kind to children./她对孩子们很友善。|They are friendly and helpful./他们友好又乐于助人。|The boys are smart and active./男孩们聪明又活跃。
下册 U10 · 昨天在哪里|where/在哪里 yesterday/昨天 was/曾是 were/过去在 home/家 cinema/电影院|Where were you yesterday?/你昨天在哪里？|I was at home in the morning./我早上在家。|We were at the cinema later./后来我们在电影院。
下册 U11 · 比赛名次|first/第一 second/第二 third/第三 race/比赛 fast/快的 winner/获胜者|Who was first in the race?/谁在比赛中得了第一？|The winner was very fast./获胜者跑得很快。|Ben was second and May was third./本第二，梅第三。
下册 U12 · 旅行|went/去了 saw/看见 visited/参观了 museum/博物馆 took/拍了 photos/照片|We went to a museum./我们去了一家博物馆。|We visited the old town and saw a bridge./我们参观了古镇，看见一座桥。|We took many photos./我们拍了许多照片。
`,
  );
  // Original theme practice, separate from the publisher's word list.
  bank(
    "practice",
    `
物品归属|pen/钢笔 pencil/铅笔 your/你的 mine/我的 yes/是的|Is this your pen?/这是你的钢笔吗？|Yes, it is mine./是的，这是我的。|Here is a pencil./这里有一支铅笔。
水果喜好|apples/苹果 oranges/橙子 like/喜欢 fruit/水果 sweet/甜的|I like apples./我喜欢苹果。|These oranges are sweet./这些橙子很甜。|What fruit do you like?/你喜欢什么水果？
数风筝|many/许多 kites/风筝 three/三 five/五 sky/天空|How many kites are there?/有多少只风筝？|I see three in the sky./我看见天上有三只。|Now there are five./现在有五只了。
发现食物|egg/鸡蛋 here/这里 there/那里 tomato/西红柿 basket/篮子|There is an egg here./这里有一个鸡蛋。|A tomato is in the basket./篮子里有一个西红柿。|Look over there./看那边。
洗手习惯|wash/清洗 hands/双手 water/水 clean/干净的 soap/肥皂|Wash your hands./洗洗你的手。|Use soap and water./用肥皂和水。|My hands are clean./我的手洗干净了。
儿童节|children/孩子们 day/日子 sing/唱歌 dance/跳舞 happy/高兴的|The children are happy./孩子们很高兴。|We sing and dance./我们唱歌跳舞。|What a lovely day!/多美好的一天！
电脑通信|computer/电脑 email/发送邮件 friends/朋友 buy/买 write/写 send/发送|I can email my friends with the computer./我会用电脑给朋友发邮件。|I write a message and send it./我写好一条消息并发送。|We can buy books online./我们可以在网上买书。
餐厅点餐|sandwich/三明治 beef/牛肉 juice/果汁 milk/牛奶 please/请 hungry/饥饿的|I am hungry./我饿了。|I'd like a beef sandwich, please./请给我一个牛肉三明治。|Would you like milk or juice?/你想喝牛奶还是果汁？
家务分工|chores/家务 home/家 sweep/扫 floor/地板 wash/洗 clothes/衣服|What chores do you do at home?/你在家做什么家务？|I sweep the floor./我扫地。|I wash my clothes./我洗衣服。
`,
  );
  const practice = library.practice;
  delete library.practice;
  const revised = {};
  for (const level of ["grade3", "grade5"]) {
    const old = library[level],
      seq =
        level === "grade3"
          ? [
              1, 2, 3, 5, -1, 10, 15, 8, -2, 12, 13, 19, 21, 4, -3, -4, -5, -6,
              24, 23,
            ]
          : [
              1, -8, -7, 4, 5, 6, -9, 9, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20,
              21, 22, 23, 24,
            ];
    revised[level] = old.slice(0, 14).concat(
      seq.map((n, i) => {
        const t = n < 0 ? practice[-n - 1] : old[13 + n];
        return {
          ...t,
          title:
            (i < 10 ? "上册 U" : "下册 U") +
            (i < 10 ? i + 1 : i - 9) +
            " · " +
            t.title.split(" · ").pop(),
        };
      }),
    );
  }
  function today(profile, day) {
    const days = Math.floor(Date.parse(day + "T00:00:00Z") / 86400000);
    // Fourteen free topics remain available alongside the school units.
    return ((days % 14) + 14) % 14;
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
    const course = mode === "course" && stage !== "preschool";
    if (mode === "course") mode = "read";
    const D = typeof module === "undefined" ? Daily : require("./daily");
    const memory = typeof module === "undefined" ? Recall : require("./recall");
    const current = journal?.usesEdition?.(profile, "英语", day);
    const topics = current ? revised[stage] : library[stage];
    if (stage !== "preschool" && journal && initial == null)
      initial = journal.unitIndex(profile, stage, day);
    const schedule =
      stage !== "preschool" && mode === "read" && journal?.usesEdition
        ? memory.create(journal, D, profile, "英语", day)
        : null;
    const ids = topics.map((_, i) => i).filter((i) => i >= 14);
    const selection = [
      "dict-choice",
      profile,
      stage,
      current ? "26" : "classic",
    ].join("-");
    if (course && !ids.includes(initial)) initial = ids[0];
    if (course && schedule) {
      const sprint = memory.active(journal, D, profile);
      const choices = sprint
        ? ids.filter((i) => topics[i].title.startsWith("上册"))
        : ids;
      const prev = journal.read(selection, null);
      initial =
        prev?.day === day && ids.includes(prev.index)
          ? prev.index
          : schedule.suggest(choices, sprint ? choices[0] : initial);
    }
    const s = {
      course,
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
      if (course) {
        s.titles = (
          schedule ? schedule.labels(ids) : ids.map(() => "新课")
        ).map((m, j) => topics[ids[j]].title + " · " + m);
        s.picker = ids.indexOf(i);
        journal?.save(selection, { day, index: i });
      }
      s.memory = schedule && i >= 14 ? schedule.summary(i).text : "";
      s.rule = s.memory ? memory.rule : "";
      s.answers = [];
      s.mistakes = [];
      s.score = 0;
      s.result = null;
      s.typed = "";
      s.pos = 0;
      s.heardLines = [];
      s.heard = false;
      s.done = s.finished.length > 0;
      s.error = "";
      order = s.topic.words.slice();
    }
    setTopic(s.index);
    const prefix =
      "speech-draft-" +
      profile +
      "-" +
      stage +
      "-" +
      mode +
      "-" +
      (current ? "26-" : "");
    const draftKey = () => prefix + (stage === "preschool" ? "daily" : s.index);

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
    restore();
    function restore() {
      const draft = journal?.read(draftKey(), null);
      if (
        draft &&
        topics[draft.index] &&
        (draft.day === day || (!course && initial != null))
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
    }
    function checkpoint() {
      if (!journal || committed || !active) return;
      const state = { day, index: s.index, order: order.map((x) => x.word) };
      for (const k of fields) state[k] = s[k];
      journal.save(draftKey(), state);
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
        setTopic(
          course
            ? ids[(s.picker + Number(v) + ids.length) % ids.length]
            : (s.index + Number(v) + topics.length) % topics.length,
        );
        if (stage !== "preschool") {
          journal?.chooseUnit(profile, stage, day, s.index);
          restore();
        }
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
        if (stage !== "preschool") {
          journal?.chooseUnit(profile, stage, day, s.index);
          restore();
        }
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
        const stem =
          schedule && s.index >= 14
            ? s.topic.title + " · 听音复习 · " + w.zh
            : "听音复习 · " + w.zh;
        if (ok) {
          s.score++;
          if (schedule && s.index >= 14)
            journal.retry(
              profile,
              { subject: "英语", stem, answer: 0 },
              0,
              day,
            );
        } else {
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
              stem,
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
      if (schedule && day !== D.date())
        throw Error("日期已变化，请回到今天重新听写");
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
        if (
          schedule &&
          s.index >= 14 &&
          s.mode === "summary" &&
          s.done &&
          s.answers.length === s.topic.words.length
        )
          schedule.complete(s.index, s.mistakes.length);
        committed = true;
        journal?.save(draftKey(), null);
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
  function related(q) {
    if (q.subject !== "英语" || !q.clip) return null;
    if (q.revised)
      return q.unit == null
        ? null
        : { index: q.unit, title: revised[q.profile][q.unit].title };
    const id = /^[35]([ab])e(\d+)$/.exec(q.clip);
    const i = id
      ? 14 + (id[1] === "b" ? 12 : 0) + Number(id[2]) - 1
      : {
          extra9: 0,
          extra10: 2,
          extra11: 3,
          extra12: 1,
          extra21: 0,
          extra22: 1,
          extra23: 14 + 12,
          extra24: 14 + 16,
        }[q.clip];
    const t = library[q.profile]?.[i];
    return t ? { index: i, title: t.title } : null;
  }
  return { library, revised, practice, today, lesson, related };
})();
if (typeof module !== "undefined") module.exports = English;
