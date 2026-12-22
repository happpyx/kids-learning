// One transfer question per film. Rows are keyed by the immutable video id.
const Workshop = (() => {
  const bank = {};
  function group(prefix, first, rows) {
    rows
      .trim()
      .split("\n")
      .forEach((row, i) => {
        const [stem, right, other, why] = row.split("|");
        bank[prefix + (first + i)] = {
          stem,
          options: [right, other],
          answer: 0,
          why,
        };
      });
  }
  group(
    "3am",
    1,
    `
8时48分出发，25分钟后到达，几点到？|9时13分|8时73分|先走12分钟到9时，再走13分钟。满60分要进1时。
借出46本又还回19本，书架比原来少几本？|27|65|还回的抵掉一部分借出的，46−19＝27。
8厘米长的铅笔削掉5毫米，还剩多长？|75毫米|3厘米|先把8厘米换成80毫米，再减5毫米。
一袋糖用去286克，还剩417克，原有多少克？|703克|131克|把两部分合起来。286＋417，个位和十位都要进位。
红珠有6颗，蓝珠是它的4倍，两种共几颗？|30颗|24颗|蓝珠有6×4＝24颗，还要加上6颗红珠。
一盒装108支笔，6盒有多少支？|648支|608支|100×6和8×6分别是600和48，合起来648。
长8米宽5米的菜地一条长边靠墙，其余围几米？|18米|21米|只围一条长和两条宽，8＋5＋5＝18。
一个西瓜平均分成8块，吃了3块，还剩几分之几？|5/8|5/3|还剩5块，每块都是整个西瓜的八分之一。
12人会游泳，9人会跳绳，5人两样都会。至少会一样的有几人？|16人|21人|两组相加重复算了5人，12＋9−5＝16。
一辆车限载600千克，298千克和307千克能一起装吗？|不能|能|接近限重时要精算，298＋307＝605，超出5千克。
`,
  );
  group(
    "3bm",
    1,
    `
面向东站立，向左转90度后面向哪里？|北|南|在上北下南的图上，向右看是东，再向左转就朝上。
84朵花每6朵一束，可以扎几束？|14束|12束|先分60朵得10束，剩24朵再分4束。
甲班借书从18本到25本，乙班从20本到26本。谁增加得多？|甲班|乙班|分别比较两次数据之差，甲增加7本，乙增加6本。
每排14把椅子，21排共有多少把？|294把|280把|20排有280把，再加一排14把。
边长6分米的正方形，面积是多少？|36平方分米|24平方分米|每排6个单位正方形，共6排。24是周长的数值。
2024年2月28日的后一天是？|2月29日|3月1日|2024不是整百年，能被4整除，是闰年。
4元5角和4.2元相差多少？|0.3元|0.7元|4元5角写成4.5元。4.5−4.2＝0.3。
3件不同上衣和2条不同裤子，有几种配法？|6种|5种|每件上衣都有两种选择，3×2＝6。
买三支每支6元的笔，付50元，找回多少？|32元|44元|先求总价6×3＝18，再用50减18。
`,
  );
  group(
    "5am",
    1,
    `
每米丝带2.4元，买0.5米要多少钱？|1.2元|12元|0.5米就是半米，2.4的一半是1.2。
小舟在（3，5），向右移两列，行不变，到了哪里？|（5，5）|（3，7）|数对先列后行，向右只增加第一个数。
3.6升果汁每杯装0.4升，能装满几杯？|9杯|0.9杯|两个数同时乘10，36÷4＝9。
袋中有9颗红球和1颗蓝球，随机摸一颗，能确定是红球吗？|不能确定|一定是红球|红球更多，摸到的可能性更大，但仍有蓝球。
3x＋4＝25，x等于多少？|7|9|先两边减4，再除以3。代回3×7＋4＝25。
三角形底10厘米，对应高6厘米，面积是多少？|30平方厘米|60平方厘米|两个相同三角形拼成底10高6的平行四边形，取面积的一半。
一条长48米的小路单侧每隔6米种树，两端都不种，共种几棵？|7棵|9棵|48÷6＝8个间隔，去掉两端后只有7个内部点。
做一只花篮用0.8米藤条，5米最多能做几只？|6只|7只|5÷0.8＝6.25。剩下的藤条不够再做一只。
`,
  );
  group(
    "5bm",
    1,
    `
把两个小正方体上下叠好，从正上方能看到几个正方形？|1个|2个|上面的正方体正好遮住下面的，俯视图只有一格。
哪个数同时是2、3和5的倍数？|90|50|末位为0保证是2和5的倍数。90各位之和为9，能被3整除。
长5宽4高3厘米的无盖纸盒，至少要多少平方厘米纸板？忽略接缝。|74|94|底面20，两组侧面分别30和24。无盖，不加上面。
把3/5的分母改成20，分子该是多少？|12|18|分母乘4，分子也要乘4，分数大小才不变。
时针从3走到6，绕中心转了多少度？|90度|180度|一圈12格，每大格30度。走3格就是90度。
一段路上午走了1/3，下午走了1/4，共走了全程的几分之几？|7/12|2/7|通分后是4/12和3/12，同单位的份数相加。
连续三天水位为2米、5米、4米，哪段变化幅度更大？|第一天到第二天|第二天到第三天|前段升3米，后段降1米，比较变化量的大小。
9瓶中有一瓶较轻。分3组每组3瓶，先称两组，平衡说明什么？|轻瓶在第三组|没有轻瓶|已称的两组一样重，唯一的轻瓶只能在未称的一组。
两桶水都用去各自的1/2。用去的水一定一样多吗？|不一定|一定|每桶原有水量是各自的单位一，原有水量可能不同。
`,
  );
  group(
    "extra",
    5,
    `
一首歌长2分15秒，共多少秒？|135秒|215秒|2分是120秒，加15秒。
24棵松树是柳树的3倍，有几棵柳树？|8棵|72棵|松树有3份，求1份用24÷3。
每箱装25瓶，12箱有多少瓶？|300瓶|250瓶|10箱250瓶，2箱50瓶。
6月30日过两天是几月几日？|7月2日|7月1日|6月只有30天，过一天是7月1日，再过一天到2日。
`,
  );
  group(
    "extra",
    17,
    `
4.8÷0.06等于多少？|80|8|两数都扩大100倍，480÷6＝80。
2x−6＝18，x是多少？|12|6|先同时加6得2x＝24，再除以2。
2/3和3/4哪个大？|3/4|2/3|都化成十二分之几，9/12大于8/12。
底面积15平方厘米、高4厘米的长方体，体积是多少？|60立方厘米|19立方厘米|体积等于底面积乘高，单位是立方厘米。
`,
  );
  group(
    "3ae",
    1,
    `
初次见面补一句自我介绍。Hello! ___ Bo.|I'm|You're|介绍自己用 I am，缩写为 I'm。
想知道新同学的名字，选哪句？|What's your name?|How old are you?|name 指名字，how old 问年龄。
I'm ten ___ old.|years|year|十岁有十个年头，year 要用复数。
Look ___ the blue T-shirt.|at|on|请别人看某物用 look at。
向朋友介绍妈妈。___ is my mother.|This|These|妈妈是一个人，用 This is。
指着弟弟询问。Who's ___?|he|she|弟弟用 he，妹妹用 she。
Is it a dog? 🐈|No, it isn't.|Yes, it is.|图中是猫，否定回答用 isn't。
指着远处的书包问那是什么。What's ___?|that|this|远处用 that，手边用 this。
This is ___ eye.|an|a|eye 的第一个音是元音，前面用 an。
听到 Touch your ears. 应该摸哪里？|耳朵|眼睛|ears 是耳朵，eyes 是眼睛。
I like birds. 哪个也是鸟？|a duck|a dog|duck 是鸭子，属于鸟类。
朋友祝你生日快乐，怎么道谢？|Thank you!|Good night!|收到祝福要道谢，Good night 是晚安。
`,
  );
  group(
    "3be",
    1,
    `
How are you? 选择回答身体状况的一句。|I'm fine.|I'm nine.|fine 表示状态好，nine 表示数字九。
Are you Tom? 你是 Sam，怎样回答？|No, I'm not.|Yes, I am.|别人用 you 提问，自己用 I 回答。
What colour is the sun in this picture? 🟡|Yellow.|Blue.|yellow 是黄色，blue 是蓝色。
大象有长鼻子。It ___ a long nose.|has|is|表示拥有，用 has。
How many pencils? ✏️✏️✏️✏️|Four.|Five.|一支对应一个数词，第四个是 four。
Do you have a ball? 肯定回答选哪句？|Yes, I do.|Yes, I am.|用 Do 开头问，回答也用 do。
It's eight o'clock. 对应哪个时间？|8:00|8:30|o'clock 表示整点。
It's sunny. 哪张图合适？|☀️|🌧️|sunny 表示阳光明媚。
It is cold and snowy. 选合适的衣服。|a warm coat|a thin T-shirt|cold 表示冷，下雪天适合穿暖和的外套。
Is she a teacher? 肯定回答。|Yes, she is.|Yes, he is.|问题里用 she，答句保持一致。
He helps sick people in a hospital. 他可能是？|a doctor|a farmer|doctor 是医生，hospital 是医院。
I go to school ___ foot.|on|by|步行是固定搭配 on foot。
`,
  );
  group(
    "5ae",
    1,
    `
My aunt ___ short curly hair.|has|is|头发是她拥有的外貌特征，用 has。
I'd like ___ apple, please.|an|a|apple 以元音开头，用 an。
拒绝添饭又要礼貌，选哪句？|No, thank you.|Yes, please.|拒绝时先说 No，再向对方道谢。
同桌问 Can I use your eraser? 你愿意借给他，怎么回答？|Sure. Here you are.|Sorry, I need it now.|Sure 表示同意，Here you are 是把东西递给对方时说的“给你”。
Can I have a rabbit? 表示同意。|Yes, you can.|Yes, I do.|请求者用 I 提问，答复对方时用 you can。
___ bag do you want, the blue one or the green one?|Which|When|给出明确选项时用 Which 询问哪一个。
I get up ___ six thirty.|at|in|具体钟点前用 at。
Tom ___ the dishes every night.|washes|wash|Tom 是第三人称单数，wash 结尾是 sh，加 es。
想知道新同学的爱好，怎么开口？|What’s your hobby?|What’s the time?|Hobby 是爱好。对方可以用 My hobby is reading. 来回答。
看见 No swimming. 应该怎么做？|留在岸上|跳进水里|No 加动词的 ing 形式表示禁止做这件事。
不小心踩到同学的脚，应该先说什么？|I'm sorry.|You're welcome.|做错事要先道歉，You're welcome 用来回答感谢。
We visit ___ grandparents at the festival.|our|we|grandparents 前需要表示所属的 our。
`,
  );
  group(
    "5be",
    1,
    `
They ___ going to fly a kite.|are|is|主语 They 是复数，be 动词用 are。
First, read the story. ___, write a report.|Then|Yesterday|按先后顺序安排计划，用 Then 连接下一步。
表示做风筝的最后一步，选哪个词？|Finally|First|Finally 表示最后，First 表示首先。
___ run in the library.|Don't|Doesn't|否定祈使句用 Don't 加动词原形。
My birthday is ___ June 8th.|on|in|具体到某一天用 on，只有月份才用 in。
I'll ___ flowers for Mum.|buy|bought|I'll 是 I will 的缩写，will 后接动词原形。
There ___ three trees near my home.|are|is|three trees 是复数，用 There are。
Turn right at the shop. 到商店后应怎么走？|向右转|向左转|right 是右，left 是左。
Miss Li is kind to us. 哪个行为最符合？|She helps us.|She laughs at us.|kind 表示友善，主动帮忙体现友善。
We ___ at the park yesterday.|were|was|yesterday 表过去，主语 We 搭配 were。
Ben finished after the winner and before everyone else. Ben was ___.|second|first|第一名之后、其他人之前就是第二名。
Where did you ___ last Sunday?|go|went|did 已经表示过去，后面用动词原形。
`,
  );
  group(
    "extra",
    9,
    `
My ___ is Ming.|name|old|介绍姓名用 My name is。
This is ___ sister.|my|I|sister 前用 my 表示我的。
一片绿叶的颜色怎么说？|green|red|green 是绿色。
Two ___.|books|book|两本书，名词加 s。
`,
  );
  group(
    "extra",
    21,
    `
She ___ tall.|is|has|tall 是形容词，前面用 is。
I'd like some ___.|rice|rices|米饭通常用不可数名词 rice。
He ___ going to swim.|is|are|He 是单数，搭配 is going to。
My birthday is ___ March.|in|on|只有月份时用 in。
`,
  );
  group(
    "3ac",
    1,
    `
哪句话从侧面写出了歌声动听？|连窗边的小鸟也停下来听|她的歌声很动听|侧面描写借听众的反应表现歌声。
哪一句把花当作孩子写？|花儿踮起脚看窗外|花瓣是粉色的|踮脚看是人的动作，赋予花朵这样的动作就是拟人。
没听懂一个词，怎样提问更具体？|这里的“照例”指平时怎样做？|这篇我不懂。|指出词语和不明白的地方，别人才能针对疑问回答。
《山行》中“停车坐爱枫林晚”的“坐”是什么意思？|因为|坐下|因为喜爱这傍晚的枫林，诗人才停下车来。
金色巴掌指哪种特点？|叶子的颜色和形状|叶子落下的声音|金色写颜色，巴掌写外形，两个特点合起来更形象。
哪一句用嗅觉写秋天？|桂花的甜香飘进了窗|银杏叶染成了金黄|香味能闻到，金黄色是眼睛看到的。
哪句能让人听见秋天？|落叶踩上去沙沙响|田野一片金黄|沙沙是模拟声音的词，读起来仿佛听见落叶响。
小女孩看见温暖的火炉，反映现实中她怎样？|很冷|很热|想象中的温暖与现实中的寒冷形成对比。
从种子到大树再到木板，复述时按什么排？|变化的先后|字数的多少|按角色每次变化串起故事，听者更容易听懂。
青头提醒红头利用牛反刍的机会，这表现了什么？|遇事冷静，善用知识|只会着急|青头知道牛会把食物送回嘴里，想到了脱险办法。
队长让最小的蚂蚁吃碎屑，哪种评价更有根据？|能克制自己也关心同伴|只想着自己吃|评价人物要看实际行动，队长没有独占奶酪渣。
又有小动物请求借住，预测老屋会怎么做？|可能再站一阵|一定马上离开|前文反复写它帮助别人，可以据此推测。
一只小鸟想晾尿布，长胡子可能派什么用场？|当晾衣绳|当水杯|预测要利用胡子又细又长的特征。
小狗遇到一只会叫的狗，怎样预测更合理？|可能学会汪汪叫|一定学会游泳|联系它一直在学叫这一目标，推测新的发展。
哪个动词最能写出翠鸟捕鱼的速度？|冲|挪|冲带有迅速向前的意思，挪多指慢慢移动。
要弄清草地一天中为何变色，怎样观察？|同一天分时看花瓣开合|只看一次草地|比较不同时间的颜色与花瓣变化，才能找到联系。
把洞庭山比作青螺，诗人的观察距离更可能是？|远望|贴近岩石|远望时山显得小，像白银盘中一枚青螺。
围绕“海里的鱼种类多”，下一句写什么？|有的满身条纹，有的头顶一簇红缨|沙滩上的贝壳真多|举不同鱼的样子来说明种类多，紧扣中心。
按地点写小城，哪组顺序清楚？|庭院、街道、公园|蓝色、早上、街道|并列地点构成游览路线，读者知道视线移向哪里。
春夏秋冬的顺序适合写什么？|同一片树林一年的变化|小鹿走过的路线|季节顺序能突出景物随时间变化的特点。
“风是音乐家”之后接哪句最合适？|树叶沙沙，为它伴奏|石头又圆又硬|伴奏与音乐家相照应，沙沙写出风吹树叶的声音。
没有看见鸟也能判断林中有鸟，靠的是什么？|观察和经验|随口猜测|父亲会留意叶子和气味等细微线索。
写刺猬偷枣的过程，哪组词更有用？|爬、摇、滚|可爱、有趣、机灵|连续动作能把事情经过写清楚，形容词只给出评价。
“众皆弃去”中的“皆”是什么意思？|都|一个|众是大家，皆表示全部，突出司马光与其他人的不同。
演讲前的掌声，更像在说什么？|别怕，我们相信你|你已经讲完了|联系掌声出现的时间，第一次掌声是在鼓励她上台。
列宁没有直接责问男孩，有什么好处？|给男孩主动改正的机会|让他更害怕|委婉的谈话保护了孩子的自尊，也引导他改正。
写炮声越来越近，有什么作用？|衬托医生在危险中坚守|说明天气变化|环境越危险，越能看出医生坚持手术的勇气。
`,
  );
  group(
    "3bc",
    1,
    `
“春江水暖鸭先知”中，鸭为何能先知道？|常在水里游|飞得高|鸭子直接接触江水，能感到水温变化。
写燕子轻快掠过水面，哪句更生动？|尾尖一点，漾开小圆晕|燕子是一种鸟|细小水纹让人感受到动作轻盈。
哪句话描写了荷花的不同姿态？|有的才露尖，有的已盛开|池塘很大|用有的、有的并列写不同花朵的样子。
做昆虫备忘录，哪条最便于辨认？|背上有七个黑点|它真漂亮|可以核对的形状、颜色和数量能帮助辨认。
哪件事像守株待兔？|捡到过一元钱，天天在原地等|每天练习写字|把偶然发生的好事当成必然，正是故事提醒的错误。
多年后陶罐完好，铁罐消失，说明什么？|各有长处和短处|坚硬就一定耐久|陶罐易碎但耐腐蚀，铁罐坚硬却可能生锈。
鹿逃跑时，哪部分帮助它迅速前进？|细长的腿|美丽的角|腿能快跑，分枝的鹿角反而容易挂在树枝上。
河流一直流动，池子渐渐淤塞，联系学习可以想到什么？|知识要经常运用|学过一次就够|流水不断更新，知识也要通过实践巩固。
“爆竹声中一岁除”写的是什么节日？|春节|重阳节|一岁除表示旧的一年结束，迎来新年。
说蔡伦改进了造纸术，能换成他最早发明纸吗？|不能|能|此前已有纸，改进说的是在原有基础上提高质量。
介绍桥的坚固，哪项材料最合适？|经历千年风雨仍在使用|栏板上的龙很漂亮|长期经受风雨能说明坚固，雕刻更适合说明美观。
画中有挑担的、骑马的、赶车的，突出什么？|街市热闹|道路冷清|列举不同人物和动作，表现来往的人多。
要做花钟，最应该记录什么？|不同花每天开放的时间|花盆的价格|花钟利用花开放时间不同来提示时刻。
给蜜蜂做记号是为了什么？|认出飞回的是实验中的蜜蜂|让蜜蜂飞得更快|标记帮助辨认观察对象，减少误判。
要写小虾受惊，选哪个细节？|猛地向后弹开|缸边有几块石头|受到刺激后的突然动作能表现受惊。
小真说长发能用来钓鱼，想象利用了什么特点？|细长，像钓线|有鱼的气味|想象从事物之间相似的特点出发。
变成树后肚子咕咕叫，这个细节有什么趣味？|树还保留着人的感受|说明树一定会说话|奇特变化里保留熟悉的饥饿感，读来亲切有趣。
哪句最像一幅童年的水墨画？|柳影里，一尾小鱼跳碎了月亮|童年很快乐|把倒影和鱼的动作放在一起，画面可见。
把理得乱七八糟的人叫大师，读来有什么效果？|反差带来幽默|说明技术非常高|称号与真实结果相反，产生诙谐感。
用哪个词写肥皂泡升起更贴切？|轻悠悠|沉甸甸|泡泡轻盈，轻悠悠能写出它慢慢飘动的样子。
答应教同学折纸，临时想去玩，应怎样做？|先按约去教同学|不说一声就走|守信要把承诺落实到行动中。
观察普通水洼，哪个发现更具体？|风停时水面映出整个天空|世界真奇妙|写清条件和景象，读者能跟着发现奇妙之处。
“海底很安静”能否理解为完全没有声音？|不能|能|许多声音很微弱，需要借助工具才能听到。
写云变化快，选哪组连接词？|一会儿、转眼间|去年、今年|短时间词能表现云形瞬息变化。
把慢性子和急性子放在一起有何效果？|两种性格相互衬托|两个人性格变得一样|对同一件衣服，一个想马上穿，一个慢慢做，冲突就出现了。
顾客嫌帽子不舒服，店主可以怎么改？|按头的形状试做圆帽|坚持只做方帽|根据使用者的需要尝试改进，才能解决问题。
老虎和贼都把漏想成怪物，读者却知道什么？|屋顶漏雨|漏是山里的猛兽|人物的误会与读者知道的真相形成笑点。
枣核个头很小却能解难题，说明什么？|不能凭外表判断本领|个子小就没用|把身材和行动对照起来，更能突出机智。
`,
  );
  group(
    "5ac",
    1,
    `
写白鹭像一首精巧的诗，下文哪句最能支撑这个比喻？|色彩与身段配合得恰到好处|白鹭常在水边活动|精巧体现在比例与色彩的和谐，活动地点不能直接说明这一点。
花生埋在地里却有用，哪种行为更接近这种品质？|默默修好教室里松动的椅子|只给工具箱贴漂亮标签|借花生的特点说明做人要有实际贡献。
母亲觉得别处的桂花不及家乡，主要因为什么？|香气连着故乡的记忆|已经精确测过香味浓度|同一种花因回忆不同而有不同感受，这是情感的投射。
小鸟从探头到伏在肩上睡着，哪种写法最能体现信赖增长？|按距离与动作逐步描写|只列出羽毛颜色|距离变近、动作放松，呈现了信赖形成的过程。
哪处细节最适合表现乡亲们互相礼让？|两人同时到溪边，都停步让对方先走|石头露出水面|停步和让行把抽象的礼让变成可见的行动。
蔺相如避让廉颇，联系国家处境，最合理的解释是？|避免内斗削弱赵国|从此不想做官|把个人得失放在国家安危之后，才理解他的选择。
比较两种动物的速度，哪组信息可直接比较？|一秒跑30米和一秒跑25米|跑30米和跑25秒|相同时间内比较距离，才有共同的标准。
介绍地道里的通气孔，怎样写才能讲清设计？|说明位置，再解释怎样通风|只写地道很了不起|把结构特点和实际用途连起来，读者才懂设计的巧妙。
海力布知道说出秘密会变石头，仍然说了。这一情节突出什么？|舍己救人|追求奖赏|先交代代价，再写他的决定，突出他为乡亲承担风险。
把牛郎和老牛相依为命讲具体，可以加什么？|牛郎夜里为老牛添草的动作|与故事无关的比赛规则|补充符合人物关系的生活细节，不改变故事主线。
鹊桥相会的想象寄托了怎样的愿望？|希望亲人团聚|希望河水变深|跨过阻隔相见，表达了人们对美好生活的向往。
“王师北定中原日，家祭无忘告乃翁”中最牵挂什么？|国家统一|家中财产|诗人嘱托孩子在收复失地时告慰自己，写出深沉爱国情。
反复用相近句式写少年与国家的关系，有什么作用？|层层推进，增强气势|让语气越来越迟疑|整齐的排比句形成节奏，朗读时力量不断累积。
写毁灭前的园林之美对主题有什么帮助？|使读者体会损失之巨大|冲淡毁灭造成的损失|越能想象曾经的辉煌，越能理解毁灭带来的痛惜。
岛上蔬菜难得，战士却愿意分享，体现什么？|关爱与珍惜|蔬菜多得吃不完|结合种菜不易的背景，才能体会分享的分量。
“太阳的体积约是地球的130万倍”同时用了哪些方法？|列数字、作比较|打比方、举例子|倍数给出数量，地球提供比较对象，约体现严谨。
哪一句既写松鼠的特点又有画面感？|蓬松的尾巴像一把小伞|松鼠有一条尾巴|蓬松点明质感，比喻让外形更容易想象。
把母亲掏钱的动作写得很慢，有什么表达效果？|突出钱来得不易和母亲的爱|说明作者不会数钱|细写动作让读者停下来体会辛劳与付出。
一条小船在多次回忆里出现，有什么结构作用？|串联不同时期的往事|说明所有事情发生在同一天|反复出现的事物能作线索，把多个场景连成整体。
怎样同时理解赞扬和批评的价值？|鼓励给信心，提醒促改进|只听好听的话|两种声音相互补充，既保护热情也帮助发现不足。
“明月松间照，清泉石上流”哪一处以动衬静？|清泉流动|松树的颜色|山林安静，细微水声更清晰，反而衬出幽静。
围绕黄昏的动态美，哪句更贴切？|归鸟斜斜飞过，渐渐没入暮色|天空有许多颜色|飞过和没入呈现时间中连续的变化。
两次经过大榕树，一静一动，为什么并不矛盾？|观察时间不同，鸟的活动也不同|同一地方只能有一种样子|傍晚与清晨呈现不同景象，合起来才见完整的生机。
月亮从镜中到院里再到水中，变化的是？|孩子们寻找月亮的地点|天空中月亮的数量|以寻找的足迹串起不同倒影，体现探索的快乐。
心到、眼到、口到，哪个行动体现心到？|边读边想作者为什么这样写|嘴上念着却想着别的事|心到强调集中注意并主动思考。
回忆读书经历，按什么线索更容易呈现成长？|按年龄串起书目和感受|只按书的厚薄排列|年龄提示时间，感受变化表现阅读带来的成长。
把书比作长生果，哪件事最能说明阅读滋养写作？|读到细致的描写后学会观察并自己写|把读过的书按颜色排列|阅读方法能迁移到自己的表达中，才体现滋养。
`,
  );
  group(
    "5bc",
    1,
    `
“童孙未解供耕织，也傍桑阴学种瓜”突出孩子的什么特点？|爱模仿劳动|害怕接近田地|未解与学形成对照，孩子虽不懂却愿意尝试。
反复说园中的事物愿意怎样就怎样，传达什么？|自在快乐|处处受限制|写草木自由生长，也寄托孩子自由的感受。
见过许多地方的月亮后仍怀念故乡，这样写运用了什么？|对比衬托|精确测量|其他地方的月色越美，越能衬出故乡在心中的特殊地位。
外祖父珍爱梅花图，梅花在文中还象征什么？|不屈的品格|对温暖气候的偏爱|梅花迎寒开放，作者将花的特点与人的气节联系起来。
借箭时若没有大雾，哪一环最先受到影响？|曹军可能看清船上的布置|造船所需木料会消失|大雾遮蔽视线，使对方难辨虚实，条件与计策相互依赖。
老虎一扑，武松一闪，闪字体现怎样的应对？|灵活避开锋芒|毫无准备地硬冲|闪是迅速躲避，结合接连应对可见机敏。
石猴率先跳进瀑布又回来带路，为什么能赢得信任？|勇敢探路，还履行约定|只因身材高大|看领袖如何行动，比只看外表更能解释众猴的选择。
读到不熟悉的放风筝用语，先怎样理解？|结合前后的手部动作猜意思|跳过整篇故事|动作能提供物品用途和玩法的线索。
“孤城遥望玉门关”中哪个字最能让人感到边地的寂寥？|孤|望|孤写出城的孤峙，配合辽阔背景形成苍凉感。
从父亲和领袖两个身份读人物，能体会怎样的冲突？|亲情的不舍与公事的抉择|天气冷热的变化|身份带来不同的考虑，结合神态与决定读出复杂心情。
写医生手术后的惊讶，主要怎样表现病人的坚强？|通过旁人的反应侧面表现|直接写病人的心理独白|医生的惊讶来自病人超常的忍耐，从侧面突出意志。
搜身时敌人想找到财物却一无所获，这种落差突出什么？|人物生活清廉|人物擅长藏宝|期待和结果对照，显出人物不谋私利的品格。
严监生伸着两个指头，直到挑掉一茎灯草才放下。这个细节说明什么？|临终仍计较灯油|希望再添一盏灯|把手势与灯草的变化对应起来，才看出吝啬。
徒弟先佩服、再怀疑、最后又佩服，有何作用？|让读者跟着悬念认识高超技艺|证明师傅始终失手|观察者心情起伏推动情节，结局揭开白点的真相。
“我的锁谁也打不开，这把钥匙能打开所有锁。”两句话能同时成立吗？|不能|能|用这把钥匙试这把锁，能开和不能开必有一个说法不成立。
三局两胜，怎样理解先放弃一局的策略？|用局部失利换取另两局优势|每一局都不再努力|通过改变对阵顺序重新分配实力，目标是赢得全局。
船长让孩子跳入水中，判断决定是否合理要先看什么？|孩子所处的高度和甲板上的危险|船长穿什么颜色|比较当时不同选择的风险，才能理解紧急命令。
写夜晚小艇停泊后城市安静下来，说明什么？|小艇与城市生活联系紧密|小艇只用于装饰|艇动城闹，艇停城静，用变化表现小艇的重要性。
反复出现“这就是真正的荷兰”，朗读时应体会什么？|对牧场风光的赞美|对路线的不确定|反复咏叹强化了对不同画面的共同感受。
想迅速找到金字塔的高度，优先读哪类材料？|标有尺寸的示意图|抒发感受的散文段落|先明确阅读目的，再选择能快速提供数据的材料。
孩子用孔雀回应杨梅，机智在哪里？|沿用对方把姓氏和事物相联的说法|拒绝回答客人|杨对杨梅，孔对孔雀，顺着对方的逻辑巧妙回应。
把手指写成性格各异的人，属于哪种写法？|拟人|列数字|赋予手指人的性格和行为，能写出分工与趣味。
童年的猜想即使不够严谨，哪种做法仍值得学习？|从好奇出发不断追问|把猜想直接当作定论|发现从问题开始，猜想还需要证据来验证。
`,
  );
  group(
    "extra",
    1,
    `
写银杏叶像扇子，抓住哪个特点？|形状|香味|扇面和叶片的轮廓相似。
天色变暗，雷声响了，接下来更可能怎样？|下起雨来|飘起柳絮|从乌云和雷声中寻找预测的依据。
从整池荷花写到一片花瓣，视线怎样变化？|从整体到局部|从局部到整体|先看全景，再看细节。
想收获粮食，该怎么做？|按时耕种|坐等意外收获|寓言提醒我们靠劳动获得收获。
`,
  );
  group(
    "extra",
    13,
    `
借白鹭表达喜爱，哪一句更含蓄？|我在田边站了很久，舍不得惊动它|我很喜欢白鹭|用停留的动作传达感情，没有直接说喜欢。
写太阳像大火球，用了什么说明方法？|打比方|列数字|借熟悉的火球帮助理解太阳的样子。
为什么事先给船扎上草把子？|让射来的箭留在船上|给船员当食物|草把子能承接箭，和借箭的目的相连。
哪句用动作表现紧张？|她把衣角攥出了褶|她很紧张|攥紧衣角让读者看见了紧张的表现。
`,
  );
  group(
    "variant",
    0,
    `
把大自然比作读不完的书，强调什么？|有无穷的发现|树叶能做纸|观察自然就像阅读，随时能学到新知识。
普通的粗瓷碗为何值得珍藏？|它承载了人物的故事|它是昂贵的瓷器|物品的意义来自背后的经历与精神。
`,
  );
  const times =
    typeof module === "undefined" ? LessonTimes : require("./times");
  const young = {
    语文: [
      [
        "山水朋友",
        "⛰️  山　💧  水",
        "山有高高的峰，水会流动。",
        "听一听，哪个字读 shān？",
        "山",
        "水",
        "山字的三竖像三座山峰。",
        12,
      ],
      [
        "山水朋友",
        "💧 💧 💧",
        "雨点落进小河里。",
        "河里流着什么？",
        "水",
        "山",
        "水会流，小河里的水一路流向大海。",
        13,
      ],
      [
        "太阳月亮",
        "☀️   🌙",
        "日是太阳，月是月亮。",
        "日出时，哪个升起来了？",
        "☀️",
        "🌙",
        "日就是太阳，日出就是太阳升起来。",
        14,
      ],
      [
        "太阳月亮",
        "🌙",
        "弯弯的月亮像小船。",
        "给月亮找到它的字。",
        "月",
        "日",
        "月读 yuè，跟我说月亮。",
        15,
      ],
      [
        "身体小秘密",
        "👁️   👄",
        "目是眼睛，口是嘴巴。",
        "哪个字表示眼睛？",
        "目",
        "口",
        "目字里有两横，眼睛能看见远处。",
        21,
      ],
      [
        "身体小秘密",
        "✋",
        "小手拍拍，小手摆摆。",
        "手字和哪个图是一对？",
        "✋",
        "👄",
        "手可以拍一拍，口可以说一说。",
        20,
      ],
    ],
    数学: [
      [
        "图形侦探",
        "🟠  🟩",
        "圆圆的图形没有尖角。",
        "哪个像小皮球的轮廓？",
        "🟠",
        "🟩",
        "圆形没有角，正方形有四个角。",
      ],
      [
        "图形侦探",
        "🔺  🟦",
        "用手指沿着边走一圈。",
        "谁有三个角？",
        "🔺",
        "🟦",
        "三角形有三条边、三个角。",
      ],
      [
        "水果排队",
        "🍎 🍐 🍎 🍐",
        "两个水果一组，再排一遍。",
        "🍎 🍐 🍎 🍐 后面接什么？",
        "🍎",
        "🍐",
        "每组从苹果开始，梨后面是下一组的苹果。",
      ],
      [
        "水果排队",
        "🍊 🍊 🍌",
        "一一配对，谁多出来了？",
        "橙子比香蕉多几个？",
        "1",
        "2",
        "一个橙子和一根香蕉做朋友，还剩一个橙子。",
      ],
      [
        "小鸟回家",
        "🐦 🐦 ＋ 🐦",
        "把两边的小鸟合起来数。",
        "两只鸟又等来一只，共几只？",
        "3",
        "2",
        "先数到二，再往后数一个就是三。",
      ],
      [
        "小鸟回家",
        "🐦 🐦 🐦 🐦",
        "用四根手指代表小鸟，收起两根。",
        "四只小鸟飞走两只，还剩几只？",
        "2",
        "3",
        "从四往回数两次，三、二，还剩两只。",
      ],
    ],
    英语: [
      [
        "早餐时间",
        "🍎  🍌",
        "听单词，找一找水果。",
        "Listen! 找到 apple。",
        "🍎",
        "🍌",
        "Apple 是苹果，说一说 an apple。",
        22,
      ],
      [
        "早餐时间",
        "🍌  🍊",
        "弯弯的香蕉，圆圆的橙子。",
        "Which is a banana?",
        "🍌",
        "🍊",
        "Banana 是香蕉，试试说 a banana。",
        23,
      ],
      [
        "动物朋友",
        "🐶  🐱",
        "喵喵叫的小猫是 cat。",
        "Find the cat.",
        "🐱",
        "🐶",
        "Cat 是猫，一只猫说 a cat。",
        25,
      ],
      [
        "动物朋友",
        "🐶  🐟",
        "汪汪叫的小狗是 dog。",
        "Find the dog.",
        "🐶",
        "🐟",
        "Dog 是狗，一只小狗说 a dog。",
        26,
      ],
      [
        "海边野餐",
        "🐠  🐱",
        "小鱼会游泳，跟读 fish。",
        "Which one is a fish?",
        "🐠",
        "🐱",
        "Fish 是鱼，小鱼在水里游。",
        27,
      ],
      [
        "海边野餐",
        "🍊  🍎",
        "小橙子是 orange。",
        "Find the orange.",
        "🍊",
        "🍎",
        "Orange 是橙子，也可以表示橙色。",
        24,
      ],
    ],
  };
  function children(subject) {
    return young[subject].map(
      ([topic, pic, guide, stem, right, bad, why, audio], i) => ({
        topic,
        pic,
        guide,
        stem,
        options: [right, bad],
        answer: 0,
        why,
        audio,
        subject,
        profile: "preschool",
        key: "kids-" + subject + "-" + i,
      }),
    );
  }
  function segment(clip, second) {
    const ts = times[clip];
    return second >= ts[2] ? 2 : second >= ts[1] ? 1 : 0;
  }
  function clock(s) {
    return (
      Math.floor(s / 60) + ":" + String(Math.floor(s % 60)).padStart(2, "0")
    );
  }
  function sections(q) {
    return ["重点", "例子", "动手练"].map((name, i) => ({
      name,
      at: times[q.media || q.clip][i],
      stamp: clock(times[q.media || q.clip][i]),
      body: [q.guide, q.example, q.task][i],
    }));
  }
  function exercises(q) {
    const { clip, subject, topic, term, profile } = q;
    const more = bank[q.media || clip];
    return [
      q,
      {
        clip,
        subject,
        topic,
        term,
        profile,
        ...more,
        stem: topic + " · " + more.stem,
      },
    ];
  }
  function catalog(C, p, level, rows) {
    return rows.map((r, i) => {
      const log = C.clipLog(p, level, r);
      const status = C.courseState(log);
      return {
        ...r,
        number: i + 1,
        theme: C.theme(r) || (r.extra ? "拓展练习" : ""),
        duration: r.reading ? "导读练习" : clock(times[r.media || r.clip][3]),
        status,
      };
    });
  }
  function answer(C, p, q, index, day, review, typed) {
    if (!Number.isInteger(index) || index < 0 || index >= q.options.length)
      throw Error("请选择一个答案");
    const correct = index === q.answer;
    let note = correct ? "答对了" : "已收进错题本";
    if (!correct) {
      if (!C.miss(p, q, typed || q.options[index], day))
        note = "保存失败，请检查存储空间";
    } else if (
      review ||
      C.entries(p).some(
        (r) => r.subject === q.subject && r.stem === q.stem && !r.mastered,
      )
    ) {
      note = C.retry(p, q, index, day);
    }
    return { correct, note };
  }
  function dueList(C, p, day, subject) {
    return C.list(p, "errors", "", "", false).filter(
      (r) => (!subject || r.subject === subject) && (r.next || r.day) <= day,
    );
  }
  function session(C, D, p, mode, subject, base, reviewSubject) {
    const errors = mode === "errors",
      lab = mode.startsWith("lab-"),
      kids = mode === "buds" || lab;
    const level = D.level(p);
    const watch = errors || kids ? null : C.openClip(p, level, base);
    const id = lab ? mode : "buds-" + subject;
    const key = C.activityKey(p, level, id);
    const unit = mode === "lab-unit" ? C.unitIndex(p, level, D.date()) : null;
    const draft = kids ? C.read(key, null) : null;
    const prior = lab && draft?.unit !== unit ? null : draft;
    const seed = prior?.seed ?? Math.floor(Math.random() * 4294967296);
    const turn =
      prior?.turn ?? C.read("round-" + p + "-" + level + "-" + id, 0);
    let rows;
    if (lab || (!errors && base?.reading && subject === "英语")) {
      const paths =
        typeof module === "undefined" ? Pathways : require("./pathways");
      const eng = { library: C.vocab(p, D.date()) };
      if (lab)
        rows = paths
          .build(
            level,
            id.slice(4),
            seed,
            turn,
            eng,
            unit,
            C.usesEdition(p, "数学"),
          )
          .map((q) => ({ ...q, subject, profile: level }));
      else {
        const start = base.term === "下册" ? 24 : 14;
        const ranges = {
          "Assessment I": [0, 1, 2],
          "Assessment II": [3, 4, 5],
          "Assessment III": [6, 7, 8, 9],
          "Assessment IV": [9, 10, 11],
        };
        const units =
          base.unit != null
            ? [base.unit]
            : ranges[base.topic]
                .filter(
                  (n) =>
                    n < 9 ||
                    level !== "grade5" ||
                    base.term !== "下册" ||
                    base.topic === "Assessment IV",
                )
                .map((n) => start + n);
        rows = units.flatMap((index) => {
          const topic = eng.library[level][index],
            questions = paths.bank(level, "unit", eng, index);
          return (
            base.unit != null ? [questions[1], questions[2]] : [questions[0]]
          ).map((r) => ({
            ...base,
            ...r,
            topic: base.topic,
            stem: base.topic + " · " + r.stem,
            guide:
              base.unit != null
                ? topic.lines.map((l) => l.en + " " + l.zh).join("\n")
                : "复习前面几个单元。听单词，选出正确拼写。",
          }));
        });
      }
    } else if (!errors && base?.reading) {
      rows = (typeof module === "undefined" ? Guides : require("./guides")).get(
        base,
      );
    } else rows = errors ? [base] : kids ? children(subject) : exercises(base);
    const reviewKey = "review-draft-" + p + "-" + base?.subject;
    const saved = kids
      ? prior
      : errors && !base.stage
        ? C.read(reviewKey, null)
        : watch?.draft;
    let pos = rows[saved?.pos] ? saved.pos : watch?.step === 1 ? 1 : 0;
    let typed = saved?.typed || "",
      question = C.shuffle(rows[pos]),
      pick = -1,
      note = "",
      correct = false,
      retrying = false;
    // Resume the exact option order, without trusting stored answers.
    if (
      saved?.stem === question.stem &&
      Array.isArray(saved.order) &&
      saved.order.length === question.options.length &&
      new Set(saved.order).size === saved.order.length &&
      saved.order.every((o) => question.options.includes(o))
    ) {
      question = {
        ...question,
        options: saved.order,
        answer: saved.order.indexOf(question.options[question.answer]),
      };
      pick =
        Number.isInteger(saved.pick) &&
        saved.pick >= 0 &&
        saved.pick < question.options.length
          ? saved.pick
          : -1;
      correct = pick === question.answer;
      retrying = !!saved.retrying;
      note = pick < 0 ? "" : correct ? "答对了" : "再试一次";
    }
    function checkpoint() {
      const draft = {
        seed,
        turn,
        unit,
        typed,
        pos,
        pick,
        retrying,
        stem: question.stem,
        order: question.options,
      };
      if (kids) C.save(key, draft);
      if (errors) C.save(reviewKey, correct ? null : draft);
      if (watch) {
        watch.step = pos;
        watch.draft = draft;
        C.markClip(p, level, base, watch);
      }
    }
    function state() {
      const last = pos + 1 === rows.length;
      const remaining = errors
        ? dueList(C, p, D.date(), reviewSubject).length
        : 0;
      return {
        q: question,
        typed,
        pos,
        total: rows.length,
        pick,
        note,
        correct,
        last,
        remaining,
        label:
          pick < 0
            ? ""
            : !correct
              ? "再试一次"
              : errors
                ? remaining
                  ? "下一道待复习"
                  : "返回错题本"
                : last
                  ? kids
                    ? "完成练习"
                    : "完成本课"
                  : "下一题",
        ready:
          correct && last && !errors && (kids || base.reading || watch.watched),
      };
    }
    function answerAt(index) {
      if (pick >= 0) return state();
      const result = answer(C, p, question, index, D.date(), errors, typed);
      C.trace(
        p,
        D.date(),
        question,
        result.correct,
        retrying ? "订正" : errors ? (base.stage ? "复习" : "订正") : "首次",
      );
      pick = index;
      note = result.note;
      correct = result.correct;
      checkpoint();
      return state();
    }
    function type(value) {
      if (question.numeric && pick < 0) {
        typed = String(value).slice(0, 12);
        checkpoint();
      }
    }
    function check() {
      if (!question.numeric || pick >= 0) return state();
      const v = typed.trim();
      if (!/^\d+(?:\.\d+)?$/.test(v)) return null;
      return answerAt(
        Number(v) === Number(question.options[question.answer])
          ? question.answer
          : (question.answer + 1) % question.options.length,
      );
    }
    function advance() {
      if (pick < 0 || state().ready) return state();
      if (correct) {
        if (pos === rows.length - 1) return state();
        pos++;
        question = C.shuffle(rows[pos]);
      }
      // Preserve the options on correction. Swapping two choices rewards tapping the same slot.
      typed = "";
      retrying = !correct;
      pick = -1;
      correct = false;
      note = "";
      checkpoint();
      return state();
    }
    function record() {
      if (!state().ready) return null;
      return kids
        ? {
            id,
            course:
              subject +
              " · " +
              (lab
                ? C.labs[id.slice(4)][0] +
                  (unit !== null ? " · " + question.topic : "")
                : kidsName(subject)),
          }
        : {
            id: "clip-" + base.clip,
            course: subject + " · " + base.topic,
            clip: base,
            watch,
          };
    }
    if (lab && !prior) checkpoint();
    return { state, answerAt, advance, record, watch, type, check };
  }
  function kidsName(s) {
    return { 语文: "听音认字", 数学: "趣味思维", 英语: "听词找图" }[s];
  }
  return {
    session,
    kidsName,
    bank,
    children,
    segment,
    sections,
    exercises,
    catalog,
    answer,
    dueList,
  };
})();
if (typeof module !== "undefined") module.exports = Workshop;
