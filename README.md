# 儿童学习小程序

[在线体验](https://happpyx.github.io/kids-learning/)

根据「儿童学习小程序-界面预览.html」整理，两个版本可独立使用，均无需安装 npm 依赖。

## 微信小程序

在微信开发者工具中导入 miniprogram 文件夹，选用测试号或填写自己的 AppID，点击编译。配置文件中的 touristappid 为游客占位值。首页选择档案，使用微信导航栏返回首页。

- pages 下的 index、preschool、grade3、grade5 分别对应首页、小班、三年级、五年级。各页包含 WXML 模板、JS 事件和 JSON 配置。
- app.wxss 管理公共样式及各年级样式，主要单位为 rpx。
- utils/learning.js 包含题库、初始状态与交互逻辑。

## 网页版

解压后保留 docs 目录结构，用浏览器打开 docs/index.html。也可在 docs 目录中执行 python -m http.server 8000 后访问 http://localhost:8000 。

- pages 目录分页面渲染，styles.css 管理样式，app.js 处理导航和点击。
- data.js 管理示例题库和状态，actions.js 处理选项、判题、积分和进度。答案索引从 0 开始，题目内容应来自可信的本地数据。

## 内容与范围

小班有拼音、识字翻卡、数苹果和看图选英文单词。三年级有数学、语文、英语各 5 道题。五年级有 4 道公式题、一道分步应用题和轮换表。

两个版本各自维护数据。切换科目或重新开始时清空本轮进度，保留会话总积分。刷新网页或重启小程序后恢复样例数据。打卡记录为示例，登录、家长 PIN、时长管理、错题存储、语音播放和后端服务均未接入。

## GitHub Pages

网站从 gh-pages 分支根目录发布。更新 main 分支的 docs 后，将 docs 内的文件同步到 gh-pages 根目录并推送即可重新发布。
