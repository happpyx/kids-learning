# 2026 年教材目录核对说明

核对范围为六三制小学三、五年级的统编语文（人教）、人教版数学、湘少版英语。2026 按日历年区分春季下册与秋季上册，不代表 12 本书都在 2026 年初版。五年级下册使用 2026 春季沿用的目录，未推定 2027 春季目录。当地学校实书优先。

|册次|语文|数学|英语|
|---|---|---|---|
|三上|49 项，含《犟龟》《读不完的大书》|9 项，以《观察物体》开篇|10 个单元、3 个评价，U4 为家庭|
|三下|46 项，含《会摇尾巴的狼》《石蜂》|8 项，以《生活中的运动现象》开篇|10 个单元，从问候到职业。未取得评价页顺序，未另加评价|
|五上|46 项，以《桂花雨》开篇，《白鹭》在第七单元|9 项，含用字母表示数和数量关系、有趣的密铺|10 个单元、3 个评价，U3 为电脑通信|
|五下|46 项，第三单元包含汉字综合性学习|11 项，含探索图形、怎样通知最快|12 个单元、4 个评价|

语文按课文、园地、习作、口语交际及其他栏目计数，数学按单元与实践活动计数，英语按单元及有来源的评价栏目计数。276 项中 130 项关联原有微课，146 项为文字导读与练习。导读和练习为应用原创，部分园地、口语和写作栏目共用方法提示。英语练习为每单元精选词和原创例句，不能代替教材必背词表。未逐页比对当地印次、教材全文、词表或视频内容。

## 核对依据

- [人民教育出版社换版安排](https://www.pep.com.cn/rjdt/rjdt/202408/t20240827_1994406.shtml)与[2026 年培训信息](https://www.pep.com.cn/xw/zt/hd/sktbjc/jcsy/202607/t20260715_2007168.html)用于判断语文换版时间。该安排不能用于推断数学、英语的实际选版。
- 目录名称与顺序参照卷知 2026 年 11 月公开的[语文](https://github.com/xm-works/juanzhi/blob/5b40f51d88384741b93b49c0b1e3b63f67782c93/src/main/seed/textbook-catalog/chinese-tongbian.json)、[数学](https://github.com/xm-works/juanzhi/blob/5b40f51d88384741b93b49c0b1e3b63f67782c93/src/main/seed/textbook-catalog/math-renjiao.json)、[英语](https://github.com/xm-works/juanzhi/blob/5b40f51d88384741b93b49c0b1e3b63f67782c93/src/main/seed/textbook-catalog/english-xiangshao.json)索引，提取课名、册次与单元等书目信息。这些属于第三方目录，未获得出版社逐项认证。
- 语文主要课名和数学单元参照[2026 秋季教学目录](https://github.com/jerryatas7-jpg/ke-jian-sheng-cheng-qi/blob/HEAD/index.html)交叉比对。三上两组古诗的分篇名来自补充索引，待核实书。五上诗题及篇序另查[桂花书岛](https://github.com/Zyc009234/yu5)。五上数学新旧资料存在差异，按[川观新闻刊发的新教材解读](https://cbgc.scol.com.cn/news/7940241)和秋季目录采用新顺序。三上数学搭配问题未另列单元。
- 湘少英语参照[三上点读目录](https://github.com/wildfirelh/xiangshao-english-reader/tree/HEAD/assets/textbooks/xiangshao_3_1)、[三下朗读索引](https://yyld.51jiaoxi.com/sanxia/xsb/)及[公开词表的单元分组](https://github.com/fangbb-coder/CN-Primary-School-Word-Bank/tree/HEAD/by-textbook)复核单元数量与主题。音频使用本项目的合成语音。
- 未能读取国家中小学智慧教育平台全部 12 册的原书目录页。具体选用结果可参考[教育部教材选用办法](https://www.moe.gov.cn/srcsite/A26/moe_714/202303/t20230320_1437577.html)。

## 数据维护

docs/editions.js 中每一行依次为单元编号、目录标题及关联视频。0 表示综合实践或评价。已发布的导读条目绑定课目标识，调整顺序时保留原标识。跨册复用视频时分开存储进度。原有课程仍使用 docs/catalog.js 的标识。

家长切换版本时，同一册同一课的视频沿用进度。不同版本的英语听写、单元练习、选课及书签分别保存。切换后如果原课不在新目录，起点回到自动接续，可手动选择。跨版本错题保留，只有当前目录仍有该课时才显示回课入口。
